"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useProductSearch } from "./useProductSearch";

const storageKey = "higold.recentSearches";
const rowClass = "flex min-h-11 w-full items-center gap-3 px-3 py-2 text-sm text-brand-900";

function readRecent() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored)
      ? stored.filter((item) => typeof item === "string" && item.trim() && item.length <= 100).slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

function Highlight({ text, query }) {
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return text;
  const end = start + query.length;
  return <>{text.slice(0, start)}<strong>{text.slice(start, end)}</strong>{text.slice(end)}</>;
}

export default function SearchForm({ query, suggestionProducts }) {
  const router = useRouter();
  const form = useRef(null);
  const input = useRef(null);
  const listId = useId();
  const [draft, setDraft] = useState({ query, value: query });
  const [open, setOpen] = useState(false);
  const [activeKey, setActiveKey] = useState("");
  const [recent, setRecent] = useState([]);
  const [pending, startTransition] = useTransition();

  if (draft.query !== query) {
    setDraft({ query, value: query });
    setOpen(false);
    setActiveKey("");
  }

  const term = draft.value.trim().replace(/\s+/g, " ");
  const { products, categories, loading } = useProductSearch(term, suggestionProducts, open);
  const recentOptions = recent.map((label) => ({ key: "recent:" + label, label, type: "recent" }));
  const clearAll = { key: "clear-recent", label: "Clear all", type: "clear" };
  const groups = !term ? [
    { label: "Recent searches", options: recent.length ? [...recentOptions, clearAll] : [] },
  ] : term.length >= 2 ? [
    { label: "Products", options: products.map((item) => ({ ...item, key: "product:" + item.slug, label: item.name, type: "product" })) },
    { label: "Categories", options: categories.map((item) => ({ ...item, key: "category:" + item.slug, label: item.name, type: "category" })) },
    { options: [{ key: "search", label: term, type: "search" }] },
  ] : [];
  const options = groups.flatMap((group) => group.options);
  const expanded = open && options.length > 0;
  const activeIndex = options.findIndex(({ key }) => key === activeKey);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });

    function focusShortcut(event) {
      if (event.key !== "/" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']"))) return;
      event.preventDefault();
      input.current?.focus();
    }

    function closeOutside(event) {
      if (form.current?.contains(event.target)) return;
      setOpen(false);
      setActiveKey("");
    }

    document.addEventListener("keydown", focusShortcut);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", focusShortcut);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, []);

  useEffect(() => {
    if (expanded && activeIndex >= 0) {
      document.getElementById(listId + "-" + activeIndex)?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, expanded, listId]);

  function saveRecent(next) {
    setRecent(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }

  function close() {
    setOpen(false);
    setActiveKey("");
  }

  function submitSearch(value) {
    const search = value.trim().replace(/\s+/g, " ");
    if (!search) return;
    setDraft({ query, value: search });
    saveRecent([search, ...recent.filter((item) => item.toLowerCase() !== search.toLowerCase())].slice(0, 5));
    close();
    const href = "/search?" + new URLSearchParams({ q: search });
    startTransition(() => router.push(href, { scroll: false }));
  }

  function pick(option) {
    if (option.type === "clear") {
      saveRecent([]);
      close();
    } else if (option.type === "recent" || option.type === "search") {
      submitSearch(option.label);
    } else {
      close();
      const prefix = option.type === "product" ? "/products/" : "/products/category/";
      router.push(prefix + encodeURIComponent(option.slug));
    }
  }

  function removeRecent(label) {
    saveRecent(recent.filter((item) => item !== label));
    setActiveKey("");
  }

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Tab" || (event.key === "Escape" && expanded)) {
      if (event.key === "Escape") event.preventDefault();
      close();
      return;
    }
    if (!options.length) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const first = event.key === "ArrowDown" ? 0 : options.length - 1;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next = !expanded || activeIndex < 0 ? first : (activeIndex + direction + options.length) % options.length;
      setOpen(true);
      setActiveKey(options[next].key);
    } else if (expanded && activeIndex >= 0 && event.key === "Enter") {
      event.preventDefault();
      pick(options[activeIndex]);
    } else if (expanded && options[activeIndex]?.type === "recent" && event.key === "Delete") {
      event.preventDefault();
      removeRecent(options[activeIndex].label);
    }
  }

  return (
    <form ref={form} role="search" aria-busy={pending} action="/search" method="get" onSubmit={(event) => {
      event.preventDefault();
      submitSearch(term);
    }} className="mt-8 flex w-full max-w-6xl">
      <label htmlFor="product-search" className="sr-only">Search products</label>
      <div className="relative min-w-0 flex-1">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-brand-900">
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          id="product-search"
          name="q"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={expanded && activeIndex >= 0 ? listId + "-" + activeIndex : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          inputMode="search"
          enterKeyHint="search"
          maxLength={100}
          value={draft.value}
          onFocus={() => {
            setRecent(readRecent());
            setOpen(true);
          }}
          onBlur={close}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setDraft({ query, value: event.target.value });
            setOpen(true);
            setActiveKey("");
          }}
          placeholder="Search by product, category or material"
          className="showroom-control h-14 w-full rounded-r-none pl-10 pr-[4.5rem] outline-none placeholder:text-stone-600 focus:border-brand-navy focus:ring-2 focus:ring-brand-navy/20 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {loading && <span aria-hidden="true" className="pointer-events-none absolute right-12 top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-brand-200 border-t-brand-900 motion-safe:animate-spin" />}
        {draft.value && (
          <button type="button" aria-label="Clear search" onClick={() => {
            setDraft({ query, value: "" });
            setActiveKey("");
            input.current?.focus({ preventScroll: true });
            setOpen(true);
          }} className="focus-ring absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-md text-xl text-brand-900 hover:bg-brand-50">
            <span aria-hidden="true">&times;</span>
          </button>
        )}

        {expanded && (
          <div id={listId} role="listbox" aria-label="Search suggestions" className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-xl border border-showroom-line bg-white py-1 shadow-lg" onMouseDown={(event) => event.preventDefault()}>
            {loading && <p className="px-3 py-2 text-sm text-stone-600">Finding matches...</p>}
            {groups.filter((group) => group.options.length > 0).map((group) => (
              <div key={group.label || "full-search"} role={group.label ? "group" : "presentation"} aria-label={group.label}>
                {group.label && <p aria-hidden="true" className="px-3 pb-1 pt-2 text-xs font-semibold text-stone-600">{group.label}</p>}
                {group.options.map((option) => {
                  const index = options.indexOf(option);
                  const selected = activeIndex === index;
                  return (
                    <div key={option.key} role="presentation" className="relative">
                      <div id={listId + "-" + index} role="option" aria-selected={selected} onClick={() => pick(option)}
                        className={rowClass + " cursor-pointer hover:bg-brand-50 " + (selected ? "bg-brand-100 " : "") + (option.type === "recent" ? "pr-12" : "")}>
                        {option.type === "product" && (
                          <div className="relative size-10 shrink-0 overflow-hidden rounded bg-card-surface">
                            {option.image && <Image src={option.image} alt="" fill sizes="40px" className="object-contain" />}
                          </div>
                        )}
                        {option.type === "recent" && (
                          <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
                          </svg>
                        )}
                        <span className="min-w-0 break-words">
                          {option.type === "search" ? <>Search for &ldquo;<strong>{term}</strong>&rdquo;</> : <Highlight text={option.label} query={term} />}
                          {option.category && <span className="block text-xs text-stone-600"><Highlight text={option.category} query={term} /></span>}
                        </span>
                      </div>
                      {option.type === "recent" && (
                        <button type="button" tabIndex={-1} aria-label={"Remove " + option.label + " from recent searches"}
                          onClick={() => removeRecent(option.label)}
                          className="focus-ring absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-lg text-brand-900 hover:bg-brand-100">
                          &times;
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
      <button type="submit" aria-label="Search" className="focus-ring showroom-action h-14 shrink-0 rounded-l-none px-4 sm:px-5">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 sm:hidden">
          <circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Search</span>
      </button>
      <span role="status" className="sr-only">{pending ? "Searching products" : loading ? "Loading suggestions" : ""}</span>
    </form>
  );
}
