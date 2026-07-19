const VARIANTS = {
  sale: "bg-accent-500 text-white",
  new: "bg-brand-600 text-white",
  best: "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900",
  out: "bg-neutral-500 text-white",
  neutral: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
};

export default function Badge({ variant = "neutral", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
