import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import ProductGrid from "../components/ProductGrid.jsx";
import FilterSidebar from "../components/FilterSidebar.jsx";
import SortDropdown from "../components/SortDropdown.jsx";
import Pagination from "../components/Pagination.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import Button from "../components/Button.jsx";
import { fetchProducts } from "../services/productService.js";
import { CATEGORY_MAP } from "../constants/categories.js";

const PAGE_SIZE = 12;

export default function ProductsPage() {
  const { category: categoryParam } = useParams();
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const quickFilter = searchParams.get("filter"); // new | sale | featured | best

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: categoryParam || null,
    brands: [],
    minPrice: null,
    maxPrice: null,
    minRating: null,
    inStockOnly: false,
    onSaleOnly: quickFilter === "sale",
    colors: [],
    sizes: [],
    sort: "newest",
  });

  useEffect(() => {
    setLoading(true);
    fetchProducts().then((data) => {
      setAllProducts(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, category: categoryParam || null }));
    setPage(1);
  }, [categoryParam]);

  useEffect(() => {
    setPage(1);
  }, [queryParam, filters]);

  const scoped = useMemo(() => {
    let list = allProducts;
    if (quickFilter === "new") list = list.filter((p) => p.newArrival);
    if (quickFilter === "featured") list = list.filter((p) => p.featured);
    if (quickFilter === "best") list = list.filter((p) => p.bestSeller);
    return list;
  }, [allProducts, quickFilter]);

  const brandOptions = useMemo(() => {
    const source = filters.category ? scoped.filter((p) => p.category === filters.category) : scoped;
    return [...new Set(source.map((p) => p.brand))].sort();
  }, [scoped, filters.category]);

  const colorOptions = useMemo(() => {
    const source = filters.category ? scoped.filter((p) => p.category === filters.category) : scoped;
    return [...new Set(source.flatMap((p) => p.colors))].sort();
  }, [scoped, filters.category]);

  const sizeOptions = useMemo(() => {
    const source = filters.category ? scoped.filter((p) => p.category === filters.category) : scoped;
    const sizes = [...new Set(source.flatMap((p) => p.sizes))];
    const order = ["XS", "S", "M", "L", "XL", "XXL"];
    return sizes.sort((a, b) => {
      const ai = order.indexOf(a);
      const bi = order.indexOf(b);
      if (ai !== -1 && bi !== -1) return ai - bi;
      return Number(a) - Number(b) || a.localeCompare(b);
    });
  }, [scoped, filters.category]);

  const filtered = useMemo(() => {
    let list = [...scoped];
    if (queryParam) {
      const q = queryParam.toLowerCase();
      list = list.filter((p) =>
        [p.title, p.category, p.categoryName, p.brand, p.description, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    if (filters.category) list = list.filter((p) => p.category === filters.category);
    if (filters.brands.length) list = list.filter((p) => filters.brands.includes(p.brand));
    if (filters.minPrice != null) list = list.filter((p) => (p.discountPrice ?? p.price) >= filters.minPrice);
    if (filters.maxPrice != null) list = list.filter((p) => (p.discountPrice ?? p.price) <= filters.maxPrice);
    if (filters.minRating) list = list.filter((p) => p.rating >= filters.minRating);
    if (filters.inStockOnly) list = list.filter((p) => p.stock > 0);
    if (filters.onSaleOnly) list = list.filter((p) => p.discountPrice != null);
    if (filters.colors.length) list = list.filter((p) => p.colors.some((c) => filters.colors.includes(c)));
    if (filters.sizes.length) list = list.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));

    switch (filters.sort) {
      case "price-asc":
        list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
        break;
      case "price-desc":
        list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "popularity":
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case "discount":
        list.sort((a, b) => {
          const da = a.discountPrice ? 1 - a.discountPrice / a.price : 0;
          const db = b.discountPrice ? 1 - b.discountPrice / b.price : 0;
          return db - da;
        });
        break;
      default:
        break;
    }
    return list;
  }, [scoped, queryParam, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categoryInfo = categoryParam ? CATEGORY_MAP[categoryParam] : null;
  const heading = queryParam
    ? `Results for "${queryParam}"`
    : categoryInfo
    ? categoryInfo.name
    : quickFilter
    ? { new: "New Arrivals", sale: "Flash Sale", featured: "Featured Products", best: "Best Sellers" }[quickFilter]
    : "All Products";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Breadcrumbs trail={[{ label: heading }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{heading}</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {loading ? "Loading…" : `${filtered.length} product${filtered.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal size={14} /> Filters
          </Button>
          <SortDropdown value={filters.sort} onChange={(sort) => setFilters((prev) => ({ ...prev, sort }))} />
        </div>
      </div>

      <div className="flex gap-8">
        <div className="hidden lg:block">
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            brands={brandOptions}
            colors={colorOptions}
            sizes={sizeOptions}
            hideCategory={Boolean(categoryParam)}
          />
        </div>

        <div className="min-w-0 flex-1">
          <ProductGrid products={pageItems} loading={loading} />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-5 dark:bg-neutral-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Filters</h3>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X size={20} />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              brands={brandOptions}
              colors={colorOptions}
              sizes={sizeOptions}
              hideCategory={Boolean(categoryParam)}
            />
            <Button className="mt-4 w-full" onClick={() => setMobileFiltersOpen(false)}>
              Show {filtered.length} results
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
