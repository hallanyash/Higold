export function buildLeadMessage({ name, sku, url }) {
  const lines = [`Hello, I am interested in ${name || "this product"}.`];

  if (sku) lines.push(`SKU: ${sku}`);
  if (url) lines.push(`Page: ${url}`);

  return lines.join("\n");
}

export function buildWhatsAppUrl(number, message) {
  const digits = String(number || "").replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
