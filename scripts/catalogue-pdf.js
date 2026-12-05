import { inflateSync } from "node:zlib";

// Reads the classic cross-reference tables used by the supplier PDFs.
export function readCataloguePdf(buffer) {
  const source = buffer.toString("latin1");
  const xref = source.match(/startxref\s+(\d+)\s+%%EOF\s*$/)?.[1];
  if (!xref || !source.startsWith("xref", Number(xref))) {
    throw new Error("This PDF uses an unsupported cross-reference format. Export its photos separately and prepare a reviewed CSV.");
  }

  const offsets = new Map();
  const lines = source.slice(Number(xref)).split(/\r\n|\n|\r/);
  let index = 1;
  while (index < lines.length) {
    const section = lines[index++].trim().match(/^(\d+)\s+(\d+)$/);
    if (!section) break;
    for (let id = Number(section[1]); id < Number(section[1]) + Number(section[2]); id += 1) {
      const [offset, , status] = lines[index++].trim().split(/\s+/);
      if (status === "n") offsets.set(id, Number(offset));
    }
  }

  const trailer = source.slice(Number(xref));
  if (/\/Encrypt\b|\/Prev\b/.test(trailer)) {
    throw new Error("Encrypted and incrementally updated PDFs aren’t supported. Export a fresh PDF or use a reviewed CSV.");
  }

  function header(id) {
    const start = offsets.get(id);
    if (start === undefined) throw new Error(`Missing PDF object ${id}.`);
    return source.slice(start, source.indexOf("endobj", start)).split(/\bstream(?:\r\n|\r|\n)/)[0];
  }

  function bytes(id) {
    const metadata = header(id);
    const length = metadata.match(/\/Length\s+(\d+)(?:\s+(\d+)\s+R)?/);
    if (!length) throw new Error(`Missing stream length for PDF object ${id}.`);
    const size = length[2] ? Number(header(Number(length[1])).match(/obj\s+(\d+)/)?.[1]) : Number(length[1]);
    const streamStart = offsets.get(id) + metadata.length;
    const newline = source.slice(streamStart, streamStart + 8).match(/^stream(?:\r\n|\r|\n)/);
    if (!newline || !Number.isSafeInteger(size)) throw new Error(`Invalid PDF stream ${id}.`);
    const start = streamStart + newline[0].length;
    return buffer.subarray(start, start + size);
  }

  function textStream(id) {
    const value = bytes(id);
    return /\/FlateDecode\b/.test(header(id)) ? inflateSync(value).toString("latin1") : value.toString("latin1");
  }

  function pages(id, visited = new Set()) {
    if (visited.has(id)) throw new Error("Invalid PDF page tree.");
    visited.add(id);
    const value = header(id);
    if (/\/Type\s*\/Page\b/.test(value)) return [id];
    const children = value.match(/\/Kids\s*\[([^\]]+)\]/)?.[1] ?? "";
    return references(children).flatMap((child) => pages(child, visited));
  }

  const fontMaps = new Map();
  function fontMap(id) {
    if (id === undefined) return null;
    if (fontMaps.has(id)) return fontMaps.get(id);
    const mapId = header(id).match(/\/ToUnicode\s+(\d+)/)?.[1];
    const map = mapId ? readUnicodeMap(textStream(Number(mapId))) : null;
    fontMaps.set(id, map);
    return map;
  }

  function pageInfo(id) {
    const metadata = header(id);
    const contentIds = references(metadata.match(/\/Contents\s*(\[[^\]]+\]|\d+\s+\d+\s+R)/)?.[1] ?? "");
    const images = references(metadata.match(/\/XObject\s*<<([^>]+)/)?.[1] ?? "");
    const resources = new Map(
      [...(metadata.match(/\/Font\s*<<([^>]+)/)?.[1] ?? "").matchAll(/\/(\w+)\s+(\d+)\s+\d+\s+R/g)]
        .map(([, name, objectId]) => [name, Number(objectId)])
    );
    const content = contentIds.map(textStream).join("\n");
    const text = [];
    let currentFont;
    for (const [, block] of content.matchAll(/\bBT\s+([\s\S]*?)\bET\b/g)) {
      for (const line of block.split(/\r\n|\r|\n/)) {
        currentFont = line.match(/\/(\w+)\s+[-.\d]+\s+Tf/)?.[1] ?? currentFont;
        const tokens = line.match(/(\[(?:[^\]]|\\\])*\]|<[^>]+>|\((?:[^)\\]|\\.)*\))\s+T[Jj]\b/)?.[1];
        if (!tokens) continue;
        const map = fontMap(resources.get(currentFont));
        const decoded = [...tokens.matchAll(/<([\da-f\s]+)>|\(((?:[^)\\]|\\.)*)\)/gi)]
          .map(([, hex, literal]) => hex ? decodeHex(hex, map) : decodeLiteral(literal))
          .join("");
        if (decoded.trim()) text.push(decoded);
      }
    }
    return {
      text: text.join(" ").replace(/\s+/g, " ").trim(),
      jpegs: [...new Set(images)].filter((image) => /\/Subtype\s*\/Image\b/.test(header(image)) && /\/Filter\s*\/DCTDecode\b/.test(header(image))),
    };
  }

  const root = Number(trailer.match(/\/Root\s+(\d+)/)?.[1]);
  const pageRoot = Number(header(root).match(/\/Pages\s+(\d+)/)?.[1]);
  const ids = pages(pageRoot);
  if (!ids.length) throw new Error("The PDF page tree contains no readable pages.");
  return { pages: ids.map(pageInfo), bytes };
}

function references(value) {
  return [...value.matchAll(/(\d+)\s+\d+\s+R/g)].map(([, id]) => Number(id));
}

function readUnicodeMap(source) {
  const map = new Map();
  const fromHex = (value) => Buffer.from(value, "hex").swap16().toString("utf16le");
  for (const [, section] of source.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const [, from, to] of section.matchAll(/<([\da-f]+)>\s+<([\da-f]+)>/gi)) {
      map.set(from.toLowerCase(), fromHex(to));
    }
  }
  for (const [, section] of source.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const [, from, to, start, array] of section.matchAll(/<([\da-f]+)>\s+<([\da-f]+)>\s+(?:<([\da-f]+)>|\[([^\]]+)\])/gi)) {
      const first = Number.parseInt(from, 16);
      const last = Number.parseInt(to, 16);
      const values = array ? [...array.matchAll(/<([\da-f]+)>/gi)].map(([, value]) => fromHex(value)) : [];
      for (let code = first; code <= last; code += 1) {
        const value = start ? String.fromCharCode(Number.parseInt(start, 16) + code - first) : values[code - first];
        map.set(code.toString(16).padStart(from.length, "0"), value);
      }
    }
  }
  return map;
}

function decodeHex(hex, map) {
  const compact = hex.toLowerCase().replace(/\s+/g, "");
  if (!map) return decodeLiteral(Buffer.from(compact, "hex").toString("latin1"));
  const widths = [...new Set([...map.keys()].map((key) => key.length))].sort((a, b) => b - a);
  const text = [];
  let offset = 0;
  while (offset < compact.length) {
    const width = widths.find((length) => map.has(compact.slice(offset, offset + length)));
    text.push(width ? map.get(compact.slice(offset, offset + width)) : "�");
    offset += width ?? widths[0] ?? 2;
  }
  return text.join("");
}

function decodeLiteral(value) {
  const raw = value.replace(/\\([0-7]{1,3}|[nrtbf()\\])/g, (_, token) => (
    /^[0-7]/.test(token) ? String.fromCharCode(Number.parseInt(token, 8))
      : ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" })[token] ?? token
  ));
  return /[\x80-\xff]/.test(raw) ? new TextDecoder("gbk").decode(Buffer.from(raw, "latin1")) : raw;
}
