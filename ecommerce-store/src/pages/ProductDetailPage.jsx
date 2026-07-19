import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Heart, ShoppingCart, Truck, RotateCcw, ZoomIn } from "lucide-react";
import StarRating from "../components/StarRating.jsx";
import PriceTag from "../components/PriceTag.jsx";
import QuantitySelector from "../components/QuantitySelector.jsx";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { fetchProductById, fetchRelatedProducts, getRecommendedProducts } from "../services/productService.js";
import { useCartStore } from "../store/cartStore.js";
import { useWishlistStore } from "../store/wishlistStore.js";
import { useRecentlyViewedStore } from "../store/recentlyViewedStore.js";

function sampleReviews(product) {
  if (!product) return [];
  const templates = [
    { name: "Alex P.", text: "Exactly as described, arrived quickly and well packaged." },
    { name: "Sam W.", text: "Good value for the price. Would buy again." },
    { name: "Riley C.", text: "Quality is better than I expected from the photos." },
  ];
  return templates.map((t, i) => ({
    ...t,
    rating: Math.max(3, Math.round(product.rating) - (i === 2 ? 1 : 0)),
    date: new Date(Date.now() - (i + 1) * 6 * 86400000).toISOString(),
  }));
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const isWishlisted = useWishlistStore((s) => (product ? s.items.includes(product.id) : false));
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const addView = useRecentlyViewedStore((s) => s.addView);
  const recentIds = useRecentlyViewedStore((s) => s.ids);
  const wishlistIds = useWishlistStore((s) => s.items);
  const cartItems = useCartStore((s) => s.items);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setActiveImage(0);
    setQuantity(1);

    fetchProductById(id).then(async (data) => {
      if (cancelled) return;
      setProduct(data);
      setColor(data?.colors?.[0] || null);
      setSize(data?.sizes?.[0] || null);
      setLoading(false);
      if (data) {
        addView(data.id);
        const rel = await fetchRelatedProducts(data);
        if (!cancelled) setRelated(rel);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [id, addView]);

  useEffect(() => {
    if (!product) return;
    const recs = getRecommendedProducts(
      { recentlyViewed: recentIds, wishlist: wishlistIds, cart: cartItems },
      8
    ).filter((p) => p.id !== product.id);
    setRecommended(recs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-neutral-400">Loading product…</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <Link to="/products" className="mt-3 inline-block text-brand-600 hover:underline dark:text-brand-400">
          Back to shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    addItem(product, { quantity, color, size });
    toast.success("Added to cart");
  }

  function handleBuyNow() {
    addItem(product, { quantity, color, size });
    navigate("/checkout");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <Breadcrumbs
        trail={[
          { label: product.categoryName, to: `/categories/${product.category}` },
          { label: product.title },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div
            className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900"
            onMouseEnter={() => setZoom(true)}
            onMouseLeave={() => setZoom(false)}
          >
            <img
              src={product.images[activeImage]}
              alt={product.title}
              className={`h-full w-full object-cover transition-transform duration-300 ${zoom ? "scale-125" : "scale-100"}`}
            />
            <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white">
              <ZoomIn size={12} /> Hover to zoom
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((img, i) => (
              <button
                key={img}
                onClick={() => setActiveImage(i)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                  i === activeImage ? "border-brand-600" : "border-transparent"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {product.discountPrice != null && <Badge variant="sale">Sale</Badge>}
            {product.newArrival && <Badge variant="new">New</Badge>}
            {product.bestSeller && <Badge variant="best">Best Seller</Badge>}
          </div>
          <p className="text-sm uppercase tracking-wide text-neutral-400">{product.brand}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.title}</h1>
          <div className="mt-2">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} size={16} />
          </div>

          <div className="mt-4">
            <PriceTag price={product.price} discountPrice={product.discountPrice} size="lg" />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {product.description}
          </p>

          {product.colors.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-medium">Color: {color}</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`rounded-full border px-3 py-1.5 text-xs ${
                      color === c
                        ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-medium">Size: {size}</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`h-9 min-w-9 rounded-lg border px-2 text-xs ${
                      size === s
                        ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <QuantitySelector quantity={quantity} onChange={setQuantity} max={product.stock || 1} />
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {outOfStock ? "Out of stock" : `${product.stock} in stock`}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleAddToCart} disabled={outOfStock} className="flex-1 sm:flex-none">
              <ShoppingCart size={16} /> Add to cart
            </Button>
            <Button variant="secondary" onClick={handleBuyNow} disabled={outOfStock} className="flex-1 sm:flex-none">
              Buy now
            </Button>
            <Button variant="outline" onClick={() => toggleWishlist(product.id)}>
              <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} className={isWishlisted ? "text-red-500" : ""} />
            </Button>
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
            <p className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <Truck size={15} /> {product.shipping}
            </p>
            <p className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
              <RotateCcw size={15} /> {product.returnPolicy}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Specifications</h2>
          <dl className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
            {[
              ["Brand", product.brand],
              ["Category", product.categoryName],
              ["Subcategory", product.subcategory],
              ["Stock", outOfStock ? "Out of stock" : `${product.stock} units`],
              ["Colors", product.colors.join(", ") || "—"],
              ["Sizes", product.sizes.join(", ") || "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between px-4 py-2.5">
                <dt className="text-neutral-500 dark:text-neutral-400">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Reviews</h2>
          <div className="space-y-4">
            {sampleReviews(product).map((review) => (
              <div key={review.name} className="rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-medium">{review.name}</span>
                  <StarRating rating={review.rating} showValue={false} size={12} />
                </div>
                <p className="text-neutral-500 dark:text-neutral-400">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-4 text-lg font-semibold">Related products</h2>
          <ProductGrid products={related} loading={false} />
        </div>
      )}

      {recommended.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-4 text-lg font-semibold">Recommended for you</h2>
          <ProductGrid products={recommended} loading={false} />
        </div>
      )}
    </div>
  );
}
