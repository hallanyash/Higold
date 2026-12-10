"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import logo from "@/app/logo.webp";
import { navItems, utilityItems } from "@/config/navigation";
import { home } from "@/config/home";
import { storefrontProductCategories as fallbackProductCategories } from "@/config/product-categories";
import { site } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ProductMegaMenu from "./ProductMegaMenu";
import ButtonIcon from "./ButtonIcon";

const CLOSE_DELAY = 150;
const VIEWPORT_MARGIN = 16;
const searchItem = utilityItems.find((item) => item.type === "search");
const productsItem = navItems.find((item) => item.href === "/products");

function WhatsAppChatLink({ onClick }) {
  if (!site.whatsappNumber) return null;

  return (
    <a
      href={buildWhatsAppUrl(site.whatsappNumber, home.contact.greeting)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-brand-700 px-3 text-sm font-semibold text-white hover:bg-brand-800 motion-safe:transition-colors sm:px-4"
    >
      <ButtonIcon name="whatsapp" />
      {home.contact.label}
    </a>
  );
}

function menuId(href) {
  const slug = href.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "");
  return slug ? `nav-menu-${slug}` : "nav-menu-home";
}

function isActivePath(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Chevron({ className = "" }) {
  return (
    <span aria-hidden="true" className={`text-[0.55rem] leading-none ${className}`}>
      ▼
    </span>
  );
}

function NavChevron({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3.5 w-3.5 ${className}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function SearchIcon({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}

export default function Header({ categories = [] }) {
  const pathname = usePathname() || "/";
  const [openHref, setOpenHref] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panelOffset, setPanelOffset] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const panelRef = useRef(null);
  const productPanelRef = useRef(null);
  const productTriggerRef = useRef(null);
  const productActivated = useRef(false);
  const closeTimer = useRef(null);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 8);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  const productCategories = Array.isArray(categories)
    ? categories.filter((category) => category?.name && category?.slug)
    : [];
  const hasProductCategories = productCategories.length > 0;
  const desktopProductOpen = openHref === productsItem.href && !mobileOpen;

  function clearCloseTimer() {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function openMenu(href) {
    clearCloseTimer();
    setPanelOffset(0);
    setOpenHref(href);
    if (href === productsItem.href) setMobileOpen(false);
  }

  function scheduleClose() {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      productActivated.current = false;
      setOpenHref(null);
      closeTimer.current = null;
    }, CLOSE_DELAY);
  }

  function scheduleProductClose() {
    if (!productPanelRef.current?.contains(document.activeElement)) scheduleClose();
  }

  function handleProductBlur(event) {
    const next = event.relatedTarget;
    if (
      desktopProductOpen &&
      !productTriggerRef.current?.contains(next) &&
      !productPanelRef.current?.contains(next)
    ) {
      clearCloseTimer();
      productActivated.current = false;
      setOpenHref(null);
    }
  }

  function closeMenus() {
    clearCloseTimer();
    productActivated.current = false;
    setOpenHref(null);
    setMobileOpen(false);
  }

  function handleMenuKeyDown(event) {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;

    const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitem"]'));
    if (!items.length) return;

    const currentIndex = items.indexOf(document.activeElement);
    let nextIndex = 0;

    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = items.length - 1;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
    }

    event.preventDefault();
    items[nextIndex]?.focus();
  }

  function handleChevronKeyDown(event, item) {
    if (event.key !== "ArrowDown") return;

    event.preventDefault();
    openMenu(item.href);

    focusFirstMenuLink(item.href);
  }

  function focusFirstMenuLink(href) {
    window.requestAnimationFrame(() => {
      document.getElementById(menuId(href))?.querySelector('[role="menuitem"]')?.focus();
    });
  }

  function activateProducts(event, isOpen) {
    if (isOpen && productActivated.current) {
      closeMenus();
      return;
    }
    productActivated.current = true;
    openMenu(productsItem.href);
    if (event.detail === 0) focusFirstMenuLink(productsItem.href);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      productActivated.current = false;
      setOpenHref(null);
      setMobileOpen(false);
      if (closeTimer.current) {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        closeMenus();
      }
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      const returnFocus = productPanelRef.current?.contains(document.activeElement);
      closeMenus();
      if (returnFocus) productTriggerRef.current?.querySelector("button")?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!openHref || openHref === productsItem.href) return;

    const panel = panelRef.current;
    if (!panel) return;

    function updatePosition() {
      const trigger = panel.parentElement;
      if (!trigger) return;

      const triggerRect = trigger.getBoundingClientRect();
      const width = panel.offsetWidth;
      let left = triggerRect.left;

      if (left + width > window.innerWidth - VIEWPORT_MARGIN) {
        left = window.innerWidth - VIEWPORT_MARGIN - width;
      }
      if (left < VIEWPORT_MARGIN) {
        left = VIEWPORT_MARGIN;
      }

      setPanelOffset(left - triggerRect.left);
    }

    const frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
    };
  }, [openHref, categories]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  function renderDropdown(item) {
    return (
      <div
        id={menuId(item.href)}
        ref={panelRef}
        role="menu"
        aria-label={item.label}
        onKeyDown={handleMenuKeyDown}
        style={{ transform: `translateX(${panelOffset}px)` }}
        className="absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-brand-100 bg-white p-2 shadow-xl"
      >
        {(item.children || []).map((child) => (
          <Link
            key={child.href}
            role="menuitem"
            href={child.href}
            className="focus-ring block rounded-lg px-3 py-2 text-sm text-stone-600 transition hover:bg-brand-50 hover:text-brand-900"
          >
            {child.label}
          </Link>
        ))}
      </div>
    );
  }

  function renderMobileChildren(item) {
    if (item.href === "/products" && hasProductCategories) {
      return (
        <div className="space-y-3">
          {productCategories.map((category) => (
            <div key={category.slug}>
              <Link
                href={`/products/category/${category.slug}`}
                prefetch={false}
                className="focus-ring block rounded-lg py-1 text-sm font-semibold text-brand-900"
              >
                {category.name}
              </Link>
              {category.children?.length ? (
                <div className="mt-1 space-y-1 border-l border-brand-100 pl-3">
                  {category.children.map((child) => (
                    <Link
                      key={child.slug}
                      href={`/products/category/${child.slug}`}
                      prefetch={false}
                      className="focus-ring block rounded-lg py-1 text-sm text-stone-600"
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          <Link href="/products" prefetch={false} className="focus-ring block rounded-lg py-1 text-sm font-semibold text-brand-700">
            All Products
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-1">
        {(item.children || []).map((child) => (
          <Link
            key={child.href}
            href={child.href}
            className="focus-ring block rounded-lg py-1.5 pl-3 text-sm text-stone-600"
          >
            {child.label}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <>
      {desktopProductOpen && (
        <div aria-hidden="true" onClick={closeMenus} className="fixed inset-0 z-40 hidden bg-black/20 xl:block" />
      )}
    <header ref={headerRef} className={`sticky top-0 z-50 border-b border-nav-border bg-white motion-safe:transition-shadow xl:h-[88px] ${scrolled ? "shadow-sm" : ""}`}>
      <div className="mx-auto grid h-[72px] max-w-7xl grid-cols-[auto_1fr_auto] items-center px-6 xl:h-full">
        <Link href="/" aria-label={`${site.name} home`} className="focus-ring block w-[132px] shrink-0 rounded sm:w-[160px]">
          <Image
            src={logo}
            alt={site.name}
            priority
            sizes="(max-width: 640px) 132px, 160px"
            className="h-10 w-full object-contain object-left sm:h-12"
          />
        </Link>

          <nav aria-label="Main" className="hidden h-full min-w-0 justify-center xl:flex">
            <ul className="flex h-full items-center justify-center gap-6 xl:gap-8">
              {navItems.map((item) => {
                const active = isActivePath(pathname, item.href);
                const hasChildren = Boolean(item.children?.length);
                const isOpen = openHref === item.href;
                const isProducts = item.href === productsItem.href;

                return (
                  <li
                    key={item.href}
                    ref={isProducts ? productTriggerRef : undefined}
                    className="relative flex h-full shrink-0 items-center"
                    onMouseEnter={hasChildren ? () => openMenu(item.href) : undefined}
                    onMouseLeave={hasChildren ? (isProducts ? scheduleProductClose : scheduleClose) : undefined}
                    onBlur={isProducts ? handleProductBlur : undefined}
                  >
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onFocus={hasChildren ? () => openMenu(item.href) : undefined}
                        className={`focus-ring relative flex items-center whitespace-nowrap text-sm font-medium leading-none tracking-normal transition-colors xl:text-[15px] ${
                          active
                            ? "text-nav-active after:absolute after:left-0 after:right-0 after:-bottom-2 after:h-0.5 after:bg-nav-active after:content-['']"
                            : isProducts && desktopProductOpen
                              ? "text-brand-700 hover:text-nav-active"
                              : "text-stone-800 hover:text-brand-900 hover:underline hover:underline-offset-8"
                        }`}
                      >
                        {item.label}
                      </Link>

                      {hasChildren ? (
                        <button
                          type="button"
                          aria-label={`Toggle ${item.label} menu`}
                          aria-haspopup="menu"
                          aria-expanded={isProducts ? desktopProductOpen : isOpen}
                          aria-controls={menuId(item.href)}
                          onClick={(event) => {
                            if (isProducts) {
                              activateProducts(event, desktopProductOpen);
                              return;
                            }
                            clearCloseTimer();
                            setPanelOffset(0);
                            setOpenHref(isOpen ? null : item.href);
                          }}
                          onKeyDown={(event) => handleChevronKeyDown(event, item)}
                          className="focus-ring ml-1.5 flex shrink-0 items-center rounded-sm p-0 text-nav-text transition-colors hover:text-nav-active"
                        >
                          <NavChevron className={`transition-transform duration-150 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                      ) : null}
                    </div>

                    {hasChildren && isOpen && !isProducts ? renderDropdown(item) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden min-w-[160px] items-center justify-end gap-4 xl:flex">
            <span aria-hidden="true" className="h-6 w-px bg-nav-divider" />
            {searchItem ? (
              <Link
                href={searchItem.href}
                aria-label="Search"
                aria-current={isActivePath(pathname, searchItem.href) ? "page" : undefined}
                className="focus-ring inline-grid size-10 shrink-0 place-items-center rounded-md text-stone-800 transition-colors hover:bg-brand-50 hover:text-brand-900 aria-[current=page]:bg-brand-100 aria-[current=page]:text-brand-900"
              >
                <SearchIcon className="h-[18px] w-[18px]" />
              </Link>
            ) : null}
            <WhatsAppChatLink />
          </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => {
            clearCloseTimer();
            setOpenHref(null);
            setMobileOpen((open) => !open);
          }}
          className="focus-ring col-start-3 ml-auto inline-flex size-11 items-center justify-center rounded-full border border-brand-100 text-brand-700 xl:hidden"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {desktopProductOpen && (
        <ProductMegaMenu
          id={menuId(productsItem.href)}
          label={productsItem.label}
          href={productsItem.href}
          categories={hasProductCategories ? productCategories : fallbackProductCategories}
          panelRef={productPanelRef}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleProductClose}
          onBlur={handleProductBlur}
          onKeyDown={handleMenuKeyDown}
        />
      )}

      {mobileOpen ? (
        <div id="mobile-navigation" className="max-h-[65dvh] overflow-y-auto border-t border-brand-100 bg-white xl:hidden">
          <nav aria-label="Mobile" className="mx-auto max-w-8xl px-4 py-4 sm:px-6">
            <ul className="divide-y divide-brand-50">
              {navItems.map((item) => {
                const active = isActivePath(pathname, item.href);
                const hasChildren = Boolean(item.children?.length);
                const isOpen = openHref === item.href;

                return (
                  <li key={item.href} className="py-1">
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`focus-ring flex-1 rounded-lg py-2.5 text-sm font-medium ${
                          active
                            ? "text-brand-900 underline decoration-brand-700 decoration-2 underline-offset-4"
                            : "text-stone-800 hover:text-brand-900 hover:underline hover:underline-offset-4"
                        }`}
                      >
                        {item.label}
                      </Link>

                      {hasChildren ? (
                        <button
                          type="button"
                          aria-label={`Toggle ${item.label} menu`}
                          aria-haspopup="true"
                          aria-expanded={isOpen}
                          aria-controls={`mobile-${menuId(item.href)}`}
                          onClick={() => setOpenHref(isOpen ? null : item.href)}
                          className="focus-ring inline-grid size-11 shrink-0 place-items-center rounded-lg text-muted"
                        >
                          <Chevron className={isOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                        </button>
                      ) : null}
                    </div>

                    {hasChildren && isOpen ? (
                      <div id={`mobile-${menuId(item.href)}`} className="pb-3 pl-3">
                        {renderMobileChildren(item)}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-4 border-t border-brand-100 pt-4">
              {searchItem ? (
                <Link
                  href={searchItem.href}
                  aria-current={isActivePath(pathname, searchItem.href) ? "page" : undefined}
                  className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted aria-[current=page]:text-brand-900 aria-[current=page]:underline"
                >
                  <SearchIcon className="h-4 w-4" />
                  {searchItem.label}
                </Link>
              ) : null}
              <WhatsAppChatLink onClick={closeMenus} />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
    </>
  );
}
