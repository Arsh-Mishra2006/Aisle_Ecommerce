import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import StarRating from "./StarRating.jsx";
import Badge from "./Badge.jsx";
import PriceTag from "./PriceTag.jsx";
import { useWishlistStore } from "../store/wishlistStore.js";
import { useCartStore } from "../store/cartStore.js";

export default function ProductCard({ product }) {
  const isWishlisted = useWishlistStore((s) => s.items.includes(product.id));
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);

  const outOfStock = product.stock <= 0;

  function handleWishlist(e) {
    e.preventDefault();
    toggleWishlist(product.id);
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  }

  function handleAddToCart(e) {
    e.preventDefault();
    if (outOfStock) return;
    addItem(product, {
      quantity: 1,
      color: product.colors[0] || null,
      size: product.sizes[0] || null,
    });
    toast.success("Added to cart");
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.15 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    >
      <Link to={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-neutral-100 dark:bg-neutral-800">
        <img
          src={product.images[0]}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.discountPrice != null && <Badge variant="sale">Sale</Badge>}
          {product.newArrival && <Badge variant="new">New</Badge>}
          {product.bestSeller && <Badge variant="best">Best Seller</Badge>}
          {outOfStock && <Badge variant="out">Out of stock</Badge>}
        </div>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm backdrop-blur transition-colors hover:text-red-500 dark:bg-neutral-900/90 dark:text-neutral-200"
        >
          <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} className={isWishlisted ? "text-red-500" : ""} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <span className="text-[11px] uppercase tracking-wide text-neutral-400">{product.brand}</span>
        <Link to={`/products/${product.id}`} className="line-clamp-2 text-sm font-medium leading-snug hover:text-brand-600 dark:hover:text-brand-400">
          {product.title}
        </Link>
        <StarRating rating={product.rating} reviewCount={product.reviewCount} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <PriceTag price={product.price} discountPrice={product.discountPrice} />
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock}
            aria-label="Add to cart"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
