/**
 * Scattered 3D-shaded roasted coffee beans framing the homepage hero perimeter.
 * Keeps the center clear at both desktop (1280px) and phone (390px) widths.
 */
const BEANS = [
  // Corner beans (visible on all viewports, tucked to outer edges)
  { top: '-14px', left: '-16px', size: 78, rotate: -38, opacity: 0.95, blur: 0 },
  { top: '-12px', right: '-16px', size: 82, rotate: -20, opacity: 0.95, blur: 0 },
  { bottom: '-16px', left: '-10px', size: 82, rotate: 42, opacity: 0.95, blur: 0 },
  { bottom: '-16px', right: '-12px', size: 80, rotate: -34, opacity: 0.94, blur: 0 },

  // Outer edge beans (desktop/tablet only so mobile center stays 100% clear)
  { top: '12%', left: '3%', size: 54, rotate: 28, opacity: 0.9, blur: 0, mdOnly: true },
  { top: '52%', left: '-12px', size: 68, rotate: -18, opacity: 0.92, blur: 0, mdOnly: true },
  { top: '6%', left: '20%', size: 52, rotate: 22, opacity: 0.88, blur: 0.4, mdOnly: true },
  { bottom: '8%', left: '16%', size: 46, rotate: -55, opacity: 0.85, blur: 0.6, mdOnly: true },
  { top: '4%', right: '22%', size: 48, rotate: 48, opacity: 0.82, blur: 0.8, mdOnly: true },
  { top: '16%', right: '7%', size: 60, rotate: -65, opacity: 0.92, blur: 0, mdOnly: true },
  { top: '46%', right: '3%', size: 56, rotate: 34, opacity: 0.88, blur: 0.4, mdOnly: true },
  { bottom: '18%', right: '9%', size: 64, rotate: 52, opacity: 0.92, blur: 0, mdOnly: true },
  { bottom: '6%', right: '22%', size: 44, rotate: 18, opacity: 0.82, blur: 0.8, mdOnly: true },
];

export default function HeroCoffeeBeans() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {BEANS.map((bean, idx) => (
        <svg
          key={idx}
          viewBox="0 0 100 120"
          className={`absolute drop-shadow-[0_10px_14px_rgba(32,14,6,0.45)] ${
            bean.mdOnly ? 'hidden md:block' : 'scale-75 sm:scale-100'
          }`}
          style={{
            top: bean.top,
            left: bean.left,
            right: bean.right,
            bottom: bean.bottom,
            width: `${bean.size}px`,
            height: `${Math.round(bean.size * 1.2)}px`,
            opacity: bean.opacity,
            transform: `rotate(${bean.rotate}deg)`,
            filter: bean.blur ? `blur(${bean.blur}px)` : undefined,
          }}
        >
          <defs>
            <radialGradient id={`bean-body-${idx}`} cx="36%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#8E5431" />
              <stop offset="42%" stopColor="#5C3118" />
              <stop offset="82%" stopColor="#3B1C0B" />
              <stop offset="100%" stopColor="#240F05" />
            </radialGradient>
            <linearGradient
              id={`bean-sheen-${idx}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#D7A176" stopOpacity="0.5" />
              <stop offset="45%" stopColor="#8E5431" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1E0B03" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          <ellipse
            cx="50"
            cy="60"
            rx="38"
            ry="50"
            fill={`url(#bean-body-${idx})`}
          />
          <ellipse
            cx="50"
            cy="60"
            rx="38"
            ry="50"
            fill={`url(#bean-sheen-${idx})`}
          />
          <path
            d="M24 34 C30 18, 48 13, 62 18"
            fill="none"
            stroke="#E2B28B"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.38"
          />
          <path
            d="M52 13 C42 35, 59 54, 48 76 C43 87, 46 99, 51 107"
            fill="none"
            stroke="#1C0B03"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M54 15 C45 36, 61 55, 50 77 C45 88, 48 99, 53 106"
            fill="none"
            stroke="#9C6540"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      ))}
    </div>
  );
}
