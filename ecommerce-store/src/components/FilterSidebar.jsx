import { CATEGORIES } from "../constants/categories.js";

const RATINGS = [4, 3, 2, 1];

export default function FilterSidebar({ filters, setFilters, brands, colors, sizes, hideCategory }) {
  function toggleInArray(key, value) {
    setFilters((prev) => {
      const current = prev[key] || [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  }

  return (
    <aside className="w-full shrink-0 space-y-6 lg:w-64">
      {!hideCategory && (
        <FilterGroup title="Category">
          <select
            value={filters.category || ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value || null }))}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FilterGroup>
      )}

      <FilterGroup title="Price">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice ?? ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                minPrice: e.target.value === "" ? null : Number(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
          <span className="text-neutral-400">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                maxPrice: e.target.value === "" ? null : Number(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
      </FilterGroup>

      {brands?.length > 0 && (
        <FilterGroup title="Brand">
          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={(filters.brands || []).includes(brand)}
                  onChange={() => toggleInArray("brands", brand)}
                  className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                />
                {brand}
              </label>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Rating">
        <div className="space-y-1.5">
          {RATINGS.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === r}
                onChange={() => setFilters((prev) => ({ ...prev, minRating: r }))}
                className="h-4 w-4 border-neutral-300 text-brand-600 focus:ring-brand-500"
              />
              {r}+ stars
            </label>
          ))}
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, minRating: null }))}
            className="text-xs text-brand-600 hover:underline dark:text-brand-400"
          >
            Clear rating
          </button>
        </div>
      </FilterGroup>

      {colors?.length > 0 && (
        <FilterGroup title="Color">
          <div className="flex flex-wrap gap-1.5">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => toggleInArray("colors", color)}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  (filters.colors || []).includes(color)
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      {sizes?.length > 0 && (
        <FilterGroup title="Size">
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggleInArray("sizes", size)}
                className={`h-8 min-w-8 rounded-lg border px-2 text-xs transition-colors ${
                  (filters.sizes || []).includes(size)
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Availability">
        <label className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={Boolean(filters.inStockOnly)}
            onChange={(e) => setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))}
            className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
          />
          In stock only
        </label>
        <label className="mt-1.5 flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={Boolean(filters.onSaleOnly)}
            onChange={(e) => setFilters((prev) => ({ ...prev, onSaleOnly: e.target.checked }))}
            className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
          />
          On sale
        </label>
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div className="border-b border-neutral-200 pb-5 last:border-0 dark:border-neutral-800">
      <h4 className="mb-2.5 text-sm font-semibold">{title}</h4>
      {children}
    </div>
  );
}
