'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Decorative pale silver-blue frost cobweb SVG placed behind the home page content.
 * Draws progressively on scroll via CSS `animation-timeline: scroll()`, with an
 * IntersectionObserver fallback for browsers without scroll-driven animations.
 */
export default function FrostWebBackground() {
  const containerRef = useRef(null);
  const [fallbackVisible, setFallbackVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof CSS === 'undefined' ||
      CSS.supports('animation-timeline: scroll()')
    ) {
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setFallbackVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 900"
        preserveAspectRatio="xMidYMin slice"
        className={`frost-web-svg h-full w-full ${
          fallbackVisible ? 'frost-web-visible' : ''
        }`}
        fill="none"
      >
        {/* Radial frost web lines anchored near top-right & top-left corners */}
        <g stroke="#8BA4B8" strokeWidth="1" strokeOpacity="0.28">
          <path className="frost-web-line" d="M1200 0 L840 320" />
          <path className="frost-web-line" d="M1200 0 L920 460" />
          <path className="frost-web-line" d="M1200 0 L720 180" />
          <path className="frost-web-line" d="M1200 0 L1060 560" />
          <path className="frost-web-line" d="M0 0 L280 260" />
          <path className="frost-web-line" d="M0 0 L180 390" />
          <path className="frost-web-line" d="M0 0 L380 140" />
        </g>

        {/* Concentric curved web strands */}
        <g stroke="#8BA4B8" strokeWidth="1" strokeOpacity="0.22">
          <path
            className="frost-web-arc"
            d="M1010 0 Q1035 120 1200 185"
          />
          <path
            className="frost-web-arc"
            d="M870 0 Q915 210 1200 320"
          />
          <path
            className="frost-web-arc"
            d="M730 0 Q800 310 1200 470"
          />
          <path
            className="frost-web-arc"
            d="M160 0 Q145 110 0 175"
          />
          <path
            className="frost-web-arc"
            d="M295 0 Q260 205 0 325"
          />
        </g>

        {/* Tiny snowflake-shaped crystal nodes at intersections */}
        <g
          className="frost-web-node"
          stroke="#8BA4B8"
          strokeWidth="1.1"
          strokeOpacity="0.38"
          strokeLinecap="round"
        >
          <g transform="translate(955 155)">
            <line x1="-5" y1="0" x2="5" y2="0" />
            <line x1="-2.5" y1="-4.3" x2="2.5" y2="4.3" />
            <line x1="2.5" y1="-4.3" x2="-2.5" y2="4.3" />
          </g>
          <g transform="translate(865 295)">
            <line x1="-5" y1="0" x2="5" y2="0" />
            <line x1="-2.5" y1="-4.3" x2="2.5" y2="4.3" />
            <line x1="2.5" y1="-4.3" x2="-2.5" y2="4.3" />
          </g>
          <g transform="translate(185 210)">
            <line x1="-4.5" y1="0" x2="4.5" y2="0" />
            <line x1="-2.2" y1="-3.9" x2="2.2" y2="3.9" />
            <line x1="2.2" y1="-3.9" x2="-2.2" y2="3.9" />
          </g>
        </g>

        {/* Small gold sparkle dots */}
        <g className="frost-web-node" fill="#C9A24A" fillOpacity="0.45">
          <circle cx="1035" cy="95" r="2.2" />
          <circle cx="910" cy="225" r="2.5" />
          <circle cx="1095" cy="340" r="2" />
          <circle cx="135" cy="145" r="2.2" />
          <circle cx="255" cy="280" r="2" />
        </g>
      </svg>
    </div>
  );
}
