import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { useDebounce } from "../hooks/useDebounce.js";
import { getSearchSuggestions } from "../services/productService.js";

function HighlightedText({ text, query }) {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-accent-200 text-inherit dark:bg-accent-500/40">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function SearchBar({ onNavigate, autoFocus = false }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(query, 250);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const suggestions = debounced.trim() ? getSearchSuggestions(debounced) : [];

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function goToSearch(q) {
    const term = q ?? query;
    if (!term.trim()) return;
    navigate(`/search?q=${encodeURIComponent(term)}`);
    setOpen(false);
    onNavigate?.();
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch();
        }}
        className="relative"
      >
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          autoFocus={autoFocus}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands, categories…"
          className="w-full rounded-full border border-neutral-300 bg-neutral-100 py-2.5 pl-10 pr-9 text-sm placeholder:text-neutral-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:focus:bg-neutral-900"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          >
            <X size={14} />
          </button>
        )}
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
          {suggestions.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => goToSearch(product.title)}
              className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <img src={product.images[0]} alt="" className="h-9 w-9 rounded-md object-cover" />
              <span className="line-clamp-1 flex-1">
                <HighlightedText text={product.title} query={debounced} />
              </span>
              <span className="text-xs text-neutral-400">{product.categoryName}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => goToSearch()}
            className="w-full border-t border-neutral-100 px-3.5 py-2.5 text-left text-xs font-medium text-brand-600 hover:bg-neutral-50 dark:border-neutral-800 dark:text-brand-400 dark:hover:bg-neutral-800"
          >
            See all results for “{query}”
          </button>
        </div>
      )}
    </div>
  );
}
