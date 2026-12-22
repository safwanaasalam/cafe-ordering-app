import { SITE_THEME } from '@/lib/siteConfig';

/**
 * Thin horizontal divider with a small inline-SVG holly sprig accent in Christmas theme.
 */
export default function FestiveDivider() {
  if (SITE_THEME !== 'christmas') {
    return <hr className="my-10 border-[var(--border-warm)]" />;
  }

  return (
    <div aria-hidden="true" className="my-10 flex items-center gap-4">
      <div className="h-px flex-1 bg-[var(--border-warm)]" />
      <svg
        viewBox="0 0 40 20"
        fill="none"
        className="h-5 w-10 shrink-0"
      >
        <path
          d="M20 10 C15 4, 8 4, 4 10 C8 15, 15 15, 20 10 Z"
          fill="#1F4A3A"
        />
        <path
          d="M20 10 C25 4, 32 4, 36 10 C32 15, 25 15, 20 10 Z"
          fill="#1F4A3A"
        />
        <circle cx="20" cy="10" r="2.6" fill="#9B1C2E" />
        <circle cx="17.5" cy="7.2" r="1.6" fill="#C9A24A" />
        <circle cx="22.5" cy="7.2" r="1.6" fill="#C9A24A" />
      </svg>
      <div className="h-px flex-1 bg-[var(--border-warm)]" />
    </div>
  );
}
