import { site } from "@/config/site";

const currency = site.currency;

export function formatPrice(value) {
  if (value === null || value === undefined || value === "") return "";

  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-IN")}`;
  }
}

export function formatPriceLabel(value) {
  return formatPrice(value) || "Price on request";
}

function dimension(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function dimensionPart(label, exact, min, max) {
  const single = dimension(exact);
  if (single !== null) return `${label} ${single}`;

  const lower = dimension(min);
  const upper = dimension(max);

  if (lower !== null && upper !== null) {
    return lower === upper ? `${label} ${lower}` : `${label} ${lower}-${upper}`;
  }

  if (lower !== null || upper !== null) {
    return `${label} ${lower ?? upper}`;
  }

  return "";
}

export function formatDimensions(size) {
  if (!size) return "";

  const parts = [
    dimensionPart("L", size.l, size.min?.l, size.max?.l),
    dimensionPart("W", size.w, size.min?.w, size.max?.w),
    dimensionPart("H", size.h, size.min?.h, size.max?.h),
  ].filter(Boolean);

  return parts.length ? `${parts.join(" x ")} mm` : "";
}

export function currencyCode() {
  return currency;
}
