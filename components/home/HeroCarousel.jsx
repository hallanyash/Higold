"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useId, useRef, useState } from "react";

const controlFocus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/50";

function SlideImage({ slide, first }) {
  const props = {
    src: slide.imageDesktop.url,
    unoptimized: slide.imageDesktop.url.startsWith("/"),
    alt: slide.altText,
    sizes: "100vw",
    fill: true,
    className: "block h-full w-full object-cover object-center",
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
    <picture className="absolute inset-0 block h-full w-full">
      <source media="(max-width: 767px)" srcSet={mobile.srcSet || mobile.src} sizes="100vw" />
      <img {...desktop} alt={slide.altText} />
    </picture>
  );
}

export default function HeroCarousel({ slides }) {
  const count = slides.length;
  const carouselId = useId();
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
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [active, autoplay, count]);

  function select(index) {
    const next = (index + count) % count;
    if (next !== active) setPosition({ active: next, previous: active });
  }

  function handleKeyDown(event) {
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const tab = event.target.closest('[role="tab"]');
    if (count < 2 || (!direction && !(tab && ["Home", "End"].includes(event.key)))) return;
    event.preventDefault();
    const next = direction ? (active + direction + count) % count : event.key === "Home" ? 0 : count - 1;

    // Keep focus on the selected pagination tab during keyboard navigation.
    if (tab) {
      tab.parentElement.children[next]?.focus({ preventScroll: true });
    }
    if (event.target.closest('[aria-roledescription="slide"]')) {
      event.currentTarget.focus({ preventScroll: true });
    }
    select(next);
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
      className="focus-ring relative isolate m-0 block h-[70svh] min-h-[360px] touch-pan-y overflow-hidden border-0 bg-brand-900 p-0 md:h-[calc(100svh-73px)] xl:h-[calc(100svh-88px)]"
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
            id={`${carouselId}-slide-${index}`}
            role={count > 1 ? "tabpanel" : "group"}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            aria-hidden={current ? undefined : true}
            inert={!current}
            className={`absolute inset-0 h-full w-full transition-opacity duration-[600ms] motion-reduce:transition-none ${
              current ? "z-10 opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {(current || index === position.previous || index === 0) && (
              <SlideImage slide={slide} first={index === 0} />
            )}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent md:hidden" />
            {slide.title && (
              <div className={`relative flex h-full items-end text-white md:items-center ${count > 1 ? "pb-20 pt-6 md:pb-12" : "py-8"}`}>
                <div className={`mx-auto w-full max-w-7xl px-6 ${count > 1 ? "md:px-24" : ""}`}>
                  <Title className="max-w-2xl text-balance font-display text-[clamp(2rem,7vw,3.5rem)] leading-[1.06] tracking-tight md:text-[clamp(2.5rem,5vw,4.5rem)]">
                    {slide.title}
                  </Title>
                  {slide.subtitle && <p className="mt-3 max-w-lg text-lg md:text-xl">{slide.subtitle}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 empty:hidden">
                    {slide.ctaLabel && slide.ctaHref && (
                      <a
                        href={slide.ctaHref}
                        className="focus-ring inline-flex min-h-11 items-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand-900 hover:bg-accent-100 motion-safe:transition-colors"
                      >
                        {slide.ctaLabel}
                      </a>
                    )}
                    {slide.secondaryCta && (
                      <a href={slide.secondaryCta.href} target="_blank" rel="noopener noreferrer" className={`${controlFocus} inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-white underline underline-offset-4 hover:text-accent-100`}>
                        {slide.secondaryCta.label}
                      </a>
                    )}
                  </div>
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
              className={`${controlFocus} absolute top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-white/[0.15] text-white backdrop-blur-md hover:bg-white/25 motion-safe:transition-colors md:grid ${
                direction < 0 ? "left-4 lg:left-6" : "right-4 lg:right-6"
              }`}
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={direction < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
              </svg>
            </button>
          ))}
          <div role="tablist" aria-label="Choose a featured slide" className="absolute bottom-8 left-1/2 z-20 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center overflow-x-auto rounded-full bg-black/20 px-3 py-2 backdrop-blur">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                role="tab"
                aria-selected={index === active}
                aria-current={index === active ? "true" : undefined}
                aria-controls={`${carouselId}-slide-${index}`}
                tabIndex={index === active ? 0 : -1}
                onClick={() => select(index)}
                className={`${controlFocus} group grid min-h-6 min-w-6 shrink-0 place-items-center rounded-full px-2`}
              >
                <span className={`h-2 rounded-full transition-[width,background-color] duration-300 ease-in-out motion-reduce:transition-none ${
                  index === active ? "w-8 bg-white" : "w-2 bg-white/50 group-hover:bg-white/90"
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
