/**
 * Pastel placeholder block with an inline SVG cup icon when a menu item has no image.
 */
export default function CupPlaceholder({
  tintClass = 'bg-[var(--tint-peach)]',
  sizeClass = 'h-24 w-24',
}) {
  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} ${tintClass} flex shrink-0 items-center justify-center rounded-2xl border border-[var(--border-warm)]`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-9 w-9 text-[var(--accent-caramel)]"
      >
        <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
        <line x1="6" x2="6" y1="2" y2="4" />
        <line x1="10" x2="10" y1="2" y2="4" />
        <line x1="14" x2="14" y1="2" y2="4" />
      </svg>
    </div>
  );
}
