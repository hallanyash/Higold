import { realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { catalogues } from "../config/catalogue-downloads.js";

async function findPrivateCatalogueFile(directory, filename) {
  try {
    const storage = await realpath(resolve(directory));
    const publicDirectory = await realpath(resolve("public"));
    const file = await realpath(resolve(storage, filename));
    const fromPublic = relative(publicDirectory, file);
    const fromStorage = relative(storage, file);
    if (!fromPublic || (!isAbsolute(fromPublic) && !fromPublic.startsWith(`..${sep}`))) return null;
    if (!fromStorage || isAbsolute(fromStorage) || fromStorage.startsWith(`..${sep}`)) return null;
    const info = await stat(file);
    return info.isFile() && info.size > 0 ? file : null;
  } catch {
    return null;
  }
}

export async function getCatalogueFile(slug) {
  const catalogue = catalogues.find((item) => item.slug === slug);
  if (!catalogue) return null;

  const directory = process.env.CATALOGUE_DOWNLOAD_DIR;
  if (directory) {
    const configured = await findPrivateCatalogueFile(directory, `${catalogue.slug}.pdf`);
    if (configured) return configured;
  }

  return catalogue.bundledPdf
    ? findPrivateCatalogueFile(".", catalogue.bundledPdf)
    : null;
}

export function normaliseDownloadPhone(value) {
  if (typeof value !== "string" || value.length > 30) return null;
  const compact = value.trim().replace(/[\s().-]/g, "");
  if (/^[6-9]\d{9}$/.test(compact)) return `+91${compact}`;
  if (/^91[6-9]\d{9}$/.test(compact)) return `+${compact}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return null;
}
