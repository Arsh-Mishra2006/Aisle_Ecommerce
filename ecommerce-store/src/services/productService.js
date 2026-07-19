import { PRODUCTS, PRODUCT_MAP } from "../data/products.js";
import { delay } from "./api.js";

export async function fetchProducts(filters = {}) {
  await delay();
  return applyFilters(PRODUCTS, filters);
}

export async function fetchProductById(id) {
  await delay(250);
  return PRODUCT_MAP[id] || null;
}

export async function fetchRelatedProducts(product, count = 8) {
  await delay(200);
  if (!product) return [];
  return PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, count);
}

export function applyFilters(list, filters) {
  let result = [...list];
  const {
    query,
    category,
    brands,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    onSaleOnly,
    colors,
    sizes,
    sort,
  } = filters;

  if (query) {
    const q = query.toLowerCase();
    result = result.filter((p) =>
      [p.title, p.category, p.categoryName, p.brand, p.description, ...p.tags]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }

  if (category) {
    result = result.filter((p) => p.category === category);
  }

  if (brands?.length) {
    result = result.filter((p) => brands.includes(p.brand));
  }

  if (typeof minPrice === "number") {
    result = result.filter((p) => (p.discountPrice ?? p.price) >= minPrice);
  }

  if (typeof maxPrice === "number") {
    result = result.filter((p) => (p.discountPrice ?? p.price) <= maxPrice);
  }

  if (minRating) {
    result = result.filter((p) => p.rating >= minRating);
  }

  if (inStockOnly) {
    result = result.filter((p) => p.stock > 0);
  }

  if (onSaleOnly) {
    result = result.filter((p) => p.discountPrice != null);
  }

  if (colors?.length) {
    result = result.filter((p) => p.colors.some((c) => colors.includes(c)));
  }

  if (sizes?.length) {
    result = result.filter((p) => p.sizes.some((s) => sizes.includes(s)));
  }

  switch (sort) {
    case "price-asc":
      result.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      break;
    case "price-desc":
      result.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "popularity":
      result.sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    case "discount":
      result.sort((a, b) => {
        const da = a.discountPrice ? 1 - a.discountPrice / a.price : 0;
        const db = b.discountPrice ? 1 - b.discountPrice / b.price : 0;
        return db - da;
      });
      break;
    case "newest":
    default:
      result.sort((a, b) => (b.newArrival === true) - (a.newArrival === true));
  }

  return result;
}

export function getSearchSuggestions(query, limit = 6) {
  if (!query) return [];
  const q = query.toLowerCase();
  return PRODUCTS.filter((p) =>
    [p.title, p.category, p.categoryName, p.brand, ...p.tags]
      .join(" ")
      .toLowerCase()
      .includes(q)
  ).slice(0, limit);
}

export function getRecommendedProducts({ recentlyViewed = [], wishlist = [], cart = [] }, count = 10) {
  const seedIds = new Set([
    ...recentlyViewed,
    ...wishlist,
    ...cart.map((item) => item.productId),
  ]);

  const seedProducts = [...seedIds].map((id) => PRODUCT_MAP[id]).filter(Boolean);
  const categoryWeight = {};
  seedProducts.forEach((p) => {
    categoryWeight[p.category] = (categoryWeight[p.category] || 0) + 1;
  });

  const excluded = new Set(seedIds);

  const scored = PRODUCTS.filter((p) => !excluded.has(p.id)).map((p) => {
    const catScore = categoryWeight[p.category] || 0;
    const popularityScore = p.reviewCount / 1000;
    const ratingScore = p.rating / 5;
    return { product: p, score: catScore * 3 + popularityScore + ratingScore };
  });

  scored.sort((a, b) => b.score - a.score);

  if (scored.every((s) => s.score < 0.1)) {
    return [...PRODUCTS].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, count);
  }

  return scored.slice(0, count).map((s) => s.product);
}
