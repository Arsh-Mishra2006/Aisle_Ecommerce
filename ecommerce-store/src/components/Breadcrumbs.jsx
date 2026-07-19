import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function Breadcrumbs({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
      <Link to="/" className="hover:text-neutral-900 dark:hover:text-white">
        Home
      </Link>
      {trail.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight size={14} />
          {crumb.to ? (
            <Link to={crumb.to} className="hover:text-neutral-900 dark:hover:text-white">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-neutral-900 dark:text-white">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
