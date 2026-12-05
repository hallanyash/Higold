"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

function SlideImage({ slide, first }) {
  const props = {
    src: slide.imageDesktop.url,
    unoptimized: slide.imageDesktop.url.startsWith("/"),
    alt: slide.altText,
    sizes: "100vw",
    fill: true,
    className: "object-cover",
  };

  if (!slide.imageMobile?.url) {
    return <Image {...props} alt={slide.altText} preload={first} loading={first ? undefined : "lazy"} />;
  }

  const desktop = getImageProps({
    ...props,
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : undefined,
  }).props;
  const mobile = getImageProps({
    ...props,
    src: slide.imageMobile.url,
    unoptimized: slide.imageMobile.url.startsWith("/"),
  }).props;

  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={mobile.srcSet || mobile.src} sizes="100vw" />
      <img {...desktop} alt={slide.altText} />
    </picture>
  );
}

export default function HeroCarousel({ slides }) {
  const count = slides.length;
  const [position, setPosition] = useState({ active: 0, previous: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [canAutoplay, setCanAutoplay] = useState(false);
  const touchStart = useRef(null);
  const suppressClick = useRef(false);
  const active = position.active % count;
  const autoplay = count > 1 && canAutoplay && !hovered && !focused;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCanAutoplay(!reducedMotion.matches && !document.hidden);
    sync();
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => {
      setPosition({ active: (active + 1) % count, previous: active });
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [active, autoplay, count]);

  function select(index) {
    const next = (index + count) % count;
    if (next !== active) setPosition({ active: next, previous: active });
  }

  function handleKeyDown(event) {
    if (count < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    if (event.target.closest('[aria-roledescription="slide"]')) {
      event.currentTarget.focus({ preventScroll: true });
    }
    select(active + (event.key === "ArrowLeft" ? -1 : 1));
  }

  function handlePointerDown(event) {
    suppressClick.current = false;
    if (event.pointerType === "touch" && event.isPrimary) {
      touchStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  }

  function handlePointerUp(event) {
    const start = touchStart.current;
    if (!start || start.id !== event.pointerId) return;
    touchStart.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (count > 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick.current = true;
      select(active + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      tabIndex={count > 1 ? 0 : undefined}
      className="focus-ring relative isolate h-[320px] touch-pan-y overflow-hidden bg-brand-900 md:h-[420px] lg:h-[590px]"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { touchStart.current = null; }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail > 0) {
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {slides.map((slide, index) => {
        const current = index === active;
        const Title = index === 0 ? "h1" : "h2";
        return (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            aria-hidden={current ? undefined : true}
            inert={!current}
            className={`absolute inset-0 transition-opacity duration-[600ms] motion-reduce:transition-none ${
              current ? "z-10 opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {(current || index === position.previous || index === 0) && (
              <SlideImage slide={slide} first={index === 0} />
            )}
            {slide.title && (
              <div className="relative flex h-full items-center bg-gradient-to-r from-black/75 via-black/45 to-black/15 pb-8 text-white md:to-transparent">
                <div className="mx-auto w-full max-w-7xl px-6 md:px-24">
                  <Title className="max-w-2xl text-balance font-display text-[clamp(2rem,5vw,4.5rem)] leading-[1.06] tracking-tight">
                    {slide.title}
                  </Title>
                  {slide.subtitle && <p className="mt-3 max-w-lg text-base md:text-lg">{slide.subtitle}</p>}
                  {slide.ctaLabel && slide.ctaHref && (
                    <a
                      href={slide.ctaHref}
                      className="focus-ring mt-5 inline-flex min-h-11 items-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand-900 hover:bg-accent-100 motion-safe:transition-colors"
                    >
                      {slide.ctaLabel}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {count > 1 && (
        <>
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction < 0 ? "Previous slide" : "Next slide"}
              onClick={() => select(active + direction)}
              className={`focus-ring absolute top-1/2 z-20 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white hover:bg-black/50 md:grid ${
                direction < 0 ? "left-4" : "right-4"
              }`}
            >
              <span aria-hidden="true" className={`h-3 w-3 border-r-2 border-t-2 ${direction < 0 ? "-rotate-[135deg]" : "rotate-45"}`} />
            </button>
          ))}
          <div className="absolute inset-x-0 bottom-2 z-20 flex justify-center">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === active}
                onClick={() => select(index)}
                className="focus-ring grid h-8 w-8 place-items-center rounded-full"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${
                  index === active ? "scale-125 bg-white" : "bg-white/50"
                }`} />
              </button>
            ))}
          </div>
        </>
      )}
      <p aria-live={autoplay ? "off" : "polite"} aria-atomic="true" className="sr-only">
        Slide {active + 1} of {count}{slides[active].title ? `: ${slides[active].title}` : ""}
      </p>
    </section>
  );
}
