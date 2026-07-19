import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { PRODUCT_MAP } from "../data/products.js";
import { useWishlistStore } from "../store/wishlistStore.js";
import { useCartStore } from "../store/cartStore.js";
import EmptyState from "../components/EmptyState.jsx";
import PriceTag from "../components/PriceTag.jsx";
import Button from "../components/Button.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";

export default function WishlistPage() {
  const ids = useWishlistStore((s) => s.items);
  const remove = useWishlistStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);

  const products = ids.map((id) => PRODUCT_MAP[id]).filter(Boolean);

  function moveToCart(product) {
    addItem(product, { quantity: 1, color: product.colors[0] || null, size: product.sizes[0] || null });
    remove(product.id);
    toast.success("Moved to cart");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <Breadcrumbs trail={[{ label: "Wishlist" }]} />
      <h1 className="text-2xl font-bold">Your Wishlist</h1>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any product to save it here for later."
          action={
            <Link to="/products">
              <Button className="mt-2">Browse products</Button>
            </Link>
          }
        />
      ) : (
        <div className="mt-6 divide-y divide-neutral-200 dark:divide-neutral-800">
          {products.map((product) => (
            <div key={product.id} className="flex items-center gap-4 py-4">
              <Link to={`/products/${product.id}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
                <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${product.id}`} className="line-clamp-1 font-medium hover:text-brand-600 dark:hover:text-brand-400">
                  {product.title}
                </Link>
                <p className="text-xs text-neutral-400">{product.brand}</p>
                <div className="mt-1">
                  <PriceTag price={product.price} discountPrice={product.discountPrice} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => moveToCart(product)} disabled={product.stock <= 0}>
                  <ShoppingCart size={14} /> Move to cart
                </Button>
                <button
                  onClick={() => remove(product.id)}
                  aria-label="Remove from wishlist"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-900"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
