export function normaliseIndianMobile(value) {
  if (typeof value !== "string" || value.length > 30) return null;
  const match = value.trim().match(/^(?:\+91\s*)?([6-9]\d{9})$/);
  return match ? `+91${match[1]}` : null;
}

export function normaliseDownloadPhone(value) {
  if (typeof value !== "string" || value.length > 30) return null;
  const compact = value.trim().replace(/[\s().-]/g, "");
  if (/^[6-9]\d{9}$/.test(compact)) return `+91${compact}`;
  if (/^91[6-9]\d{9}$/.test(compact)) return `+${compact}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return null;
}
