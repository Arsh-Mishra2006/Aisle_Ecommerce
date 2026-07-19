import { Link } from "react-router-dom";
import { Globe, Mail, MessageCircle, Rss } from "lucide-react";
import { CATEGORIES } from "../constants/categories.js";

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <span className="font-display text-xl font-bold">Aisle</span>
            <p className="mt-3 max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
              Thoughtfully curated goods for everyday life — shipped fast, backed by
              a 30-day return policy.
            </p>
            <div className="mt-4 flex gap-3 text-neutral-400">
              <Globe size={18} />
              <Mail size={18} />
              <MessageCircle size={18} />
              <Rss size={18} />
            </div>
          </div>

          <FooterColumn
            title="Shop"
            links={CATEGORIES.slice(0, 5).map((c) => ({ label: c.name, to: `/categories/${c.id}` }))}
          />
          <FooterColumn
            title="Support"
            links={[
              { label: "Contact Us", to: "/" },
              { label: "Shipping Info", to: "/" },
              { label: "Returns", to: "/" },
              { label: "FAQ", to: "/" },
            ]}
          />
          <FooterColumn
            title="Company"
            links={[
              { label: "About", to: "/" },
              { label: "Careers", to: "/" },
              { label: "Orders", to: "/orders" },
              { label: "Profile", to: "/profile" },
            ]}
          />
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-neutral-100 pt-6 text-xs text-neutral-400 sm:flex-row dark:border-neutral-900">
          <p>© {new Date().getFullYear()} Aisle. All rights reserved.</p>
          <p>Built with React, Vite &amp; Tailwind CSS — a frontend-only demo project.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
