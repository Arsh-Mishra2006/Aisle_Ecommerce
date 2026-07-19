import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { ArrowRight, Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import ProductGrid from "../components/ProductGrid.jsx";
import FlashSaleTimer from "../components/FlashSaleTimer.jsx";
import { CATEGORIES } from "../constants/categories.js";
import { ALL_BRANDS } from "../data/products.js";
import { TESTIMONIALS } from "../data/testimonials.js";
import { fetchProducts } from "../services/productService.js";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((data) => {
      if (!cancelled) {
        setProducts(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const featured = products.filter((p) => p.featured).slice(0, 8);
  const trending = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8);
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 8);
  const newArrivals = products.filter((p) => p.newArrival).slice(0, 8);
  const flashSale = products.filter((p) => p.discountPrice != null).slice(0, 4);

  return (
    <div>
      <Hero />
      <TrustBar />

      <Section
        title="Featured Products"
        subtitle="Hand-picked picks our team is loving right now"
        viewAllTo="/products?filter=featured"
      >
        <ProductGrid products={featured} loading={loading} skeletonCount={8} />
      </Section>

      <FlashSale products={flashSale} loading={loading} />

      <Section title="Trending Now" subtitle="What everyone's adding to cart" viewAllTo="/products?sort=popularity">
        <ProductGrid products={trending} loading={loading} skeletonCount={8} />
      </Section>

      <CategoryStrip />

      <Section title="Best Sellers" subtitle="Proven favorites, order after order" viewAllTo="/products?filter=best">
        <ProductGrid products={bestSellers} loading={loading} skeletonCount={8} />
      </Section>

      <Section title="New Arrivals" subtitle="Fresh in — get there before they sell out" viewAllTo="/products?filter=new">
        <ProductGrid products={newArrivals} loading={loading} skeletonCount={8} />
      </Section>

      <Testimonials />
      <Newsletter />
      <BrandStrip />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(91,87,239,0.35),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(245,165,36,0.25),transparent_40%)]" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-20 lg:px-8 lg:py-28">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium"
        >
          <Sparkles size={13} /> New season, 150+ fresh arrivals
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
        >
          Everyday goods, chosen with care.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-lg text-neutral-300"
        >
          From tech to home to wardrobe — a tightly curated catalog, fast
          shipping, and returns that don't make you fight for it.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap gap-3"
        >
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition-transform hover:scale-105"
          >
            Shop the collection <ArrowRight size={16} />
          </Link>
          <Link
            to="/products?filter=new"
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            See new arrivals
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: Truck, label: "Free shipping over $50" },
    { icon: RotateCcw, label: "30-day free returns" },
    { icon: ShieldCheck, label: "Secure checkout" },
  ];
  return (
    <div className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-4 py-4 text-sm text-neutral-600 sm:grid-cols-3 lg:px-8 dark:text-neutral-300">
        {items.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center justify-center gap-2 sm:justify-start">
            <Icon size={16} className="text-brand-600 dark:text-brand-400" /> {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ title, subtitle, viewAllTo, children }) {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={fadeUp}
      className="mx-auto max-w-7xl px-4 py-12 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>}
        </div>
        {viewAllTo && (
          <Link to={viewAllTo} className="hidden items-center gap-1 text-sm font-medium text-brand-600 hover:underline sm:flex dark:text-brand-400">
            View all <ArrowRight size={14} />
          </Link>
        )}
      </div>
      {children}
    </motion.section>
  );
}

function FlashSale({ products, loading }) {
  if (!loading && !products.length) return null;
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={fadeUp}
      className="bg-neutral-950 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">⚡ Flash Sale</h2>
            <p className="mt-1 text-sm text-neutral-400">Deals refresh at midnight — grab them before they're gone</p>
          </div>
          <FlashSaleTimer />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="group rounded-2xl bg-neutral-900 p-3 transition-colors hover:bg-neutral-800"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-neutral-800">
                <img src={product.images[0]} alt={product.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
              </div>
              <p className="mt-2 line-clamp-1 text-sm">{product.title}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-semibold text-accent-400">${product.discountPrice?.toFixed(2)}</span>
                <span className="text-xs text-neutral-500 line-through">${product.price.toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function CategoryStrip() {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={fadeUp}
      className="mx-auto max-w-7xl px-4 py-12 lg:px-8"
    >
      <h2 className="mb-6 text-xl font-bold sm:text-2xl">Shop by Category</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {CATEGORIES.map((category) => (
          <Link
            key={category.id}
            to={`/categories/${category.id}`}
            className="group relative overflow-hidden rounded-2xl bg-neutral-100 p-4 transition-colors hover:bg-neutral-900 hover:text-white dark:bg-neutral-900 dark:hover:bg-white dark:hover:text-neutral-900"
          >
            <img
              src={`https://picsum.photos/seed/cat-${category.id}/300/300`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity group-hover:opacity-20"
            />
            <span className="relative text-sm font-medium">{category.name}</span>
          </Link>
        ))}
      </div>
    </motion.section>
  );
}

function Testimonials() {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={fadeUp}
      className="bg-neutral-50 py-12 dark:bg-neutral-900"
    >
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <h2 className="mb-6 text-xl font-bold sm:text-2xl">What customers are saying</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-sm text-neutral-600 dark:text-neutral-300">"{t.quote}"</p>
              <div className="mt-4 flex items-center gap-2.5">
                <img src={`https://picsum.photos/seed/${t.avatarSeed}/64/64`} alt="" className="h-8 w-8 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-neutral-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("You're on the list!");
    setEmail("");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <div className="rounded-3xl bg-brand-600 px-6 py-12 text-center text-white sm:px-12">
        <h2 className="text-2xl font-bold">Get 10% off your first order</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-100">
          Sign up for restock alerts, early access to sales, and the occasional
          good recommendation.
        </p>
        <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-md gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-full border-0 px-4 py-2.5 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-white"
          />
          <button type="submit" className="shrink-0 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-800">
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}

function BrandStrip() {
  return (
    <div className="border-t border-neutral-200 py-8 dark:border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-neutral-400">
          Trusted by shoppers who love these brands
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-semibold text-neutral-400">
          {ALL_BRANDS.slice(0, 10).map((brand) => (
            <span key={brand}>{brand}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
