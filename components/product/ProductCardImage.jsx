"use client";

import Image from "next/image";
import { useState } from "react";

const sizes = "(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw";
const imageClass = "object-contain p-2 sm:p-4 motion-safe:transition-[opacity,transform] motion-safe:duration-300";

function MissingImage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-2 text-center text-xs text-card-meta">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
        <path d="M5 12V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M5 12a2 2 0 1 0-2 2v4h18v-4a2 2 0 1 0-2-2v2H5v-2Zm1 6v2m12-2v2" />
      </svg>
      Image coming soon
    </div>
  );
}

export default function ProductCardImage({ primary, secondary, alt, priority }) {
  const [imageState, setImageState] = useState("loading");
  const [secondaryReady, setSecondaryReady] = useState(false);
  const missing = !primary || imageState === "failed";

  if (missing) return <MissingImage />;

  return (
    <>
      {imageState === "loading" && (
        <span aria-hidden="true" className="absolute inset-0 bg-card-skeleton motion-safe:animate-pulse" />
      )}
      <Image
        src={primary.url}
        alt={alt}
        sizes={sizes}
        fill
        unoptimized
        preload={priority}
        loading={priority ? undefined : "lazy"}
        placeholder={primary.blurDataURL ? "blur" : "empty"}
        blurDataURL={primary.blurDataURL}
        onLoad={() => setImageState("ready")}
        onError={() => setImageState("failed")}
        className={`${imageClass} ${
          secondaryReady ? "[@media(hover:hover)]:md:group-hover/card:opacity-0"
            : secondary ? "" : "[@media(hover:hover)]:md:motion-safe:group-hover/card:scale-[1.04]"
        }`}
      />
      {secondary && (
        <Image
          src={secondary.url}
          alt={`${alt}, alternate view`}
          sizes={sizes}
          fill
          unoptimized
          loading="lazy"
          onLoad={() => setSecondaryReady(true)}
          className={`hidden opacity-0 ${imageClass} [@media(hover:hover)]:md:block ${
            secondaryReady ? "[@media(hover:hover)]:md:group-hover/card:opacity-100" : ""
          }`}
        />
      )}
    </>
  );
}
