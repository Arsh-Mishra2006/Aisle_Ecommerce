import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Menu,
  X,
  Sun,
  Moon,
  User,
  Package,
  LogOut,
  Settings,
} from "lucide-react";
import SearchBar from "./SearchBar.jsx";
import { useAuthStore } from "../store/authStore.js";
import { useCartStore } from "../store/cartStore.js";
import { useWishlistStore } from "../store/wishlistStore.js";
import { useThemeStore } from "../store/themeStore.js";
import { CATEGORIES } from "../constants/categories.js";

const NAV_LINKS = [
  { to: "/products", label: "Shop" },
  { to: "/products?filter=new", label: "New Arrivals" },
  { to: "/products?filter=sale", label: "Flash Sale" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { theme, toggleTheme } = useThemeStore();

  function handleLogout() {
    logout();
    setProfileOpen(false);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:px-8">
        <button
          className="lg:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="shrink-0 font-display text-xl font-bold tracking-tight">
          Aisle
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-brand-600 dark:hover:text-brand-400 ${
                  isActive ? "text-brand-600 dark:text-brand-400" : "text-neutral-600 dark:text-neutral-300"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden max-w-md flex-1 lg:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <Heart size={18} />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((o) => !o)}
              aria-label="Account menu"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
            >
              {isAuthenticated && user?.avatar ? (
                <img src={user.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <User size={18} />
              )}
            </button>

            {profileOpen && (
              <div
                onMouseLeave={() => setProfileOpen(false)}
                className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
              >
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-neutral-100 px-3.5 py-2.5 dark:border-neutral-800">
                      <p className="truncate text-sm font-medium">{user.firstName} {user.lastName}</p>
                      <p className="truncate text-xs text-neutral-400">{user.email}</p>
                    </div>
                    <DropdownLink to="/profile" icon={Settings} label="Profile" onClick={() => setProfileOpen(false)} />
                    <DropdownLink to="/orders" icon={Package} label="Orders" onClick={() => setProfileOpen(false)} />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-sm text-red-600 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <DropdownLink to="/login" icon={User} label="Login" onClick={() => setProfileOpen(false)} />
                    <DropdownLink to="/signup" icon={User} label="Sign up" onClick={() => setProfileOpen(false)} />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-3 lg:hidden">
        <SearchBar />
      </div>

      {mobileOpen && (
        <div className="border-t border-neutral-200 px-4 py-3 lg:hidden dark:border-neutral-800">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-neutral-100 pt-2 dark:border-neutral-800">
              <p className="px-2 pb-1 text-xs font-semibold uppercase text-neutral-400">Categories</p>
              <div className="grid grid-cols-2 gap-1">
                {CATEGORIES.slice(0, 8).map((c) => (
                  <Link
                    key={c.id}
                    to={`/categories/${c.id}`}
                    onClick={() => setMobileOpen(false)}
                    className="truncate rounded-lg px-2 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function DropdownLink({ to, icon: Icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2 px-3.5 py-2 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800"
    >
      <Icon size={15} /> {label}
    </Link>
  );
}
