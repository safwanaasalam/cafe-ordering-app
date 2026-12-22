/**
 * Full-bleed 1950s vintage screen-printed Christmas café illustration (no nested borders or frames).
 * Uses deep burgundy, forest green, warm cream, muted gold, and a subtle printed-paper grain.
 */
export default function VintageChristmasPoster({ alt }) {
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="vintage-paper-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.06 0"
          />
        </filter>
      </defs>

      {/* Full-bleed warm cream & deep burgundy / forest green backdrop */}
      <rect width="800" height="600" fill="#7D1524" />
      <path
        d="M0 0 H800 V240 C660 110, 140 110, 0 240 Z"
        fill="#FBF7F2"
      />
      <path
        d="M80 600 L80 250 C80 120, 720 120, 720 250 L720 600 Z"
        fill="#1F4A3A"
      />

      {/* Muted gold retro starburst rays */}
      <g stroke="#C9A24A" strokeWidth="2.5" strokeOpacity="0.45">
        <line x1="400" y1="295" x2="170" y2="145" />
        <line x1="400" y1="295" x2="295" y2="115" />
        <line x1="400" y1="295" x2="505" y2="115" />
        <line x1="400" y1="295" x2="630" y2="145" />
        <line x1="400" y1="295" x2="120" y2="280" />
        <line x1="400" y1="295" x2="680" y2="280" />
      </g>

      {/* Hanging Christmas ornaments from top */}
      <g>
        <line x1="175" y1="0" x2="175" y2="132" stroke="#C9A24A" strokeWidth="2.5" />
        <circle cx="175" cy="160" r="28" fill="#C9A24A" />
        <path d="M148 160 H202" stroke="#7D1524" strokeWidth="4.5" />
        <rect x="167" y="126" width="16" height="10" rx="2" fill="#7D1524" />

        <line x1="625" y1="0" x2="625" y2="120" stroke="#C9A24A" strokeWidth="2.5" />
        <circle cx="625" cy="148" r="30" fill="#7D1524" stroke="#C9A24A" strokeWidth="3" />
        <circle cx="625" cy="148" r="10" fill="#FBF7F2" opacity="0.88" />
        <rect x="617" y="112" width="16" height="10" rx="2" fill="#C9A24A" />

        <line x1="720" y1="0" x2="720" y2="85" stroke="#C9A24A" strokeWidth="2" />
        <circle cx="720" cy="105" r="20" fill="#C9A24A" />
      </g>

      {/* Striped candy cane */}
      <g transform="translate(195 258) rotate(-18)">
        <path
          d="M0 165 L0 42 C0 10, 46 10, 46 42"
          fill="none"
          stroke="#FBF7F2"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M0 165 L0 42 C0 10, 46 10, 46 42"
          fill="none"
          stroke="#9B1C2E"
          strokeWidth="22"
          strokeDasharray="17 17"
          strokeLinecap="butt"
        />
      </g>

      {/* Retro café counter band */}
      <rect x="0" y="458" width="800" height="142" fill="#2B1B12" />
      <rect x="0" y="458" width="800" height="8" fill="#C9A24A" />

      {/* Flaky golden pastry on plate */}
      <g transform="translate(535 418)">
        <ellipse cx="52" cy="50" rx="72" ry="17" fill="#FBF7F2" />
        <ellipse cx="52" cy="46" rx="58" ry="12" fill="#E8DDD1" />
        <path
          d="M12 40 C20 12, 84 12, 92 40 C76 48, 28 48, 12 40 Z"
          fill="#C9A24A"
          stroke="#7D1524"
          strokeWidth="2.5"
        />
        <path
          d="M32 25 C38 33, 38 39, 34 43 M52 20 C54 29, 54 37, 52 44 M72 25 C68 33, 68 39, 70 43"
          stroke="#7D1524"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Centerpiece: 1950s ceramic coffee cup & saucer */}
      <g transform="translate(260 250)">
        <path
          d="M105 -16 C90 -44, 122 -64, 108 -90"
          fill="none"
          stroke="#FBF7F2"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M144 -24 C128 -54, 162 -74, 146 -104"
          fill="none"
          stroke="#C9A24A"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.95"
        />
        <path
          d="M182 -14 C168 -40, 198 -58, 184 -84"
          fill="none"
          stroke="#FBF7F2"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.9"
        />

        <ellipse cx="144" cy="208" rx="130" ry="27" fill="#FBF7F2" />
        <ellipse cx="144" cy="202" rx="106" ry="19" fill="#E8DDD1" />

        <path
          d="M220 70 H248 C272 70, 272 138, 248 138 H216"
          fill="none"
          stroke="#FBF7F2"
          strokeWidth="19"
          strokeLinecap="round"
        />
        <path
          d="M54 44 H232 L214 172 C209 196, 77 196, 72 172 Z"
          fill="#FBF7F2"
        />
        <path d="M61 94 H225 L221 128 H65 Z" fill="#7D1524" />
        <path
          d="M62 94 H224 M65 128 H221"
          stroke="#C9A24A"
          strokeWidth="3"
        />
        <ellipse cx="143" cy="44" rx="89" ry="17" fill="#2B1B12" />
        <ellipse cx="143" cy="44" rx="74" ry="11.5" fill="#8B5E3C" />
      </g>

      {/* Holly sprigs & berries */}
      <g transform="translate(65 426)">
        <path
          d="M42 32 C16 8, 2 14, 0 36 C14 46, 30 44, 42 32 Z"
          fill="#1F4A3A"
          stroke="#C9A24A"
          strokeWidth="2"
        />
        <path
          d="M42 32 C54 2, 78 4, 84 26 C70 38, 54 38, 42 32 Z"
          fill="#1F4A3A"
          stroke="#C9A24A"
          strokeWidth="2"
        />
        <circle cx="42" cy="32" r="7.5" fill="#9B1C2E" />
        <circle cx="32" cy="24" r="6" fill="#9B1C2E" />
        <circle cx="52" cy="24" r="6" fill="#9B1C2E" />
      </g>

      {/* Subtle vintage snow speckles & gold sparkles */}
      <g fill="#FBF7F2" opacity="0.82">
        <circle cx="72" cy="105" r="4" />
        <circle cx="132" cy="72" r="3.5" />
        <circle cx="290" cy="78" r="4" />
        <circle cx="495" cy="72" r="3.5" />
        <circle cx="685" cy="175" r="4" />
        <circle cx="745" cy="270" r="3.5" />
        <circle cx="55" cy="285" r="3.5" />
        <circle cx="95" cy="370" r="3" />
        <circle cx="715" cy="375" r="4" />
      </g>

      <g fill="#C9A24A">
        <path d="M115 205 L119 215 L129 219 L119 223 L115 233 L111 223 L101 219 L111 215 Z" />
        <path d="M675 230 L678 238 L686 241 L678 244 L675 252 L672 244 L664 241 L672 238 Z" />
        <path d="M405 88 L408 96 L416 99 L408 102 L405 110 L402 102 L394 99 L402 96 Z" />
      </g>

      {/* Aged printed-paper grain overlay */}
      <rect
        width="800"
        height="600"
        filter="url(#vintage-paper-grain)"
        opacity="0.7"
        pointerEvents="none"
      />
    </svg>
  );
}
