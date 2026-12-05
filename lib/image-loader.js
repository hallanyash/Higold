import { nearestImageWidth } from "./images";

export default function cloudinaryLoader({ src, width }) {
  const bucket = nearestImageWidth(width);
  const url = String(src || "");
  const marker = "/image/upload/";
  const index = url.indexOf(marker);

  if (index === -1) return url;

  const prefix = url.slice(0, index + marker.length);
  const rest = url.slice(index + marker.length);
  return `${prefix}w_${bucket},f_auto,q_auto/${rest}`;
}
