export const IMAGE_SIZES = {
  thumbnail: 300,
  card: 600,
  detail: 1200,
};

const BUCKETS = [IMAGE_SIZES.thumbnail, IMAGE_SIZES.card, IMAGE_SIZES.detail];

export function nearestImageWidth(width) {
  const requested = Number(width);
  if (!Number.isFinite(requested) || requested <= IMAGE_SIZES.thumbnail) {
    return IMAGE_SIZES.thumbnail;
  }
  if (requested <= IMAGE_SIZES.card) return IMAGE_SIZES.card;
  if (BUCKETS.includes(requested)) return requested;
  return IMAGE_SIZES.detail;
}

export function cloudinaryImage(url, width = IMAGE_SIZES.card) {
  if (!url || typeof url !== "string") return "";

  const bucket = nearestImageWidth(width);
  const marker = "/image/upload/";
  const index = url.indexOf(marker);
  if (index === -1) return url;

  const prefix = url.slice(0, index + marker.length);
  const rest = url.slice(index + marker.length);
  return `${prefix}w_${bucket},f_auto,q_auto/${rest}`;
}
