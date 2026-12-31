/**
 * Hero visual (placeholder SVG — replaceable by a real image file).
 * Open laptop at a three-quarter angle showing a dark candlestick chart,
 * large silver 3D $ € £ in front of its lower left, a thick red arrow
 * rising to the upper right, a faint dotted world map behind and a soft
 * red glow below. Pure SVG: crisp at any size, ~0 bytes of raster.
 */
export function HeroVisual() {
  // Deterministic dotted "world map": dot clusters inside rough continent ellipses.
  const dots: { x: number; y: number; r: number }[] = [];
  const continents: [number, number, number, number][] = [
    // cx, cy, rx, ry (viewBox 640x520 units)
    [118, 150, 62, 78],   // North America
    [104, 300, 34, 62],   // South America
    [310, 118, 44, 40],   // Europe
    [330, 250, 48, 92],   // Africa
    [430, 140, 120, 72],  // Asia
    [520, 330, 46, 34],   // SE Asia / Indonesia hint
    [528, 420, 40, 30],   // Australia
  ];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  continents.forEach(([cx, cy, rx, ry]) => {
    const n = Math.floor(rx * ry * 0.028);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd());
      dots.push({
        x: Math.round((cx + Math.cos(a) * rx * d) * 100) / 100,
        y: Math.round((cy + Math.sin(a) * ry * d) * 100) / 100,
        r: Math.round((1.1 + rnd() * 1.1) * 100) / 100,
      });
    }
  });

  // Candles inside the laptop screen (screen-space coords).
  const candles: { x: number; up: boolean; h: number }[] = [
    { x: 0, up: false, h: 26 }, { x: 34, up: false, h: 34 }, { x: 68, up: true, h: 40 },
    { x: 102, up: false, h: 30 }, { x: 136, up: true, h: 52 }, { x: 170, up: true, h: 60 },
    { x: 204, up: false, h: 36 }, { x: 238, up: true, h: 70 }, { x: 272, up: true, h: 84 },
    { x: 306, up: true, h: 96 }, { x: 340, up: false, h: 44 }, { x: 374, up: true, h: 88 },
  ];

  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Laptop showing a forex candlestick chart">
      <defs>
        <radialGradient id="hv-glow" cx="50%" cy="88%" r="55%">
          <stop offset="0%" stopColor="#F20D25" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F20D25" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hv-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B1226" />
          <stop offset="100%" stopColor="#05070D" />
        </linearGradient>
        <linearGradient id="hv-silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8ECF4" />
          <stop offset="45%" stopColor="#AEB6C8" />
          <stop offset="100%" stopColor="#6E7789" />
        </linearGradient>
        <linearGradient id="hv-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#232A3D" />
          <stop offset="100%" stopColor="#11151F" />
        </linearGradient>
        <filter id="hv-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="hv-blur-sm" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* soft red glow below */}
      <ellipse cx="330" cy="490" rx="300" ry="46" fill="url(#hv-glow)" />

      {/* faint dotted world map */}
      <g fill="#8FA3C8" opacity="0.32">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} />
        ))}
      </g>

      {/* laptop shadow */}
      <ellipse cx="350" cy="428" rx="240" ry="20" fill="#000" opacity="0.45" filter="url(#hv-blur)" />

      {/* thick red arrow rising to the upper right */}
      <g>
        <path
          d="M 300 400 C 360 360, 420 320, 500 250"
          fill="none"
          stroke="#F20D25"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.35"
          filter="url(#hv-blur-sm)"
        />
        <path
          d="M 300 400 C 360 360, 420 320, 500 250"
          fill="none"
          stroke="#F20D25"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path d="M 522 226 L 486 236 L 512 262 Z" fill="#F20D25" />
      </g>

      {/* laptop — screen (three-quarter perspective quad) */}
      <g>
        {/* bezel */}
        <polygon points="150,86 566,52 566,318 150,352" fill="#1B2233" />
        {/* screen */}
        <polygon points="162,98 552,66 552,304 162,336" fill="url(#hv-screen)" />
        {/* screen grid */}
        <g stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="1">
          {[110, 150, 190, 230, 270].map((y) => (
            <line key={y} x1="170" y1={y + 60} x2="544" y2={y + 28} />
          ))}
          {[220, 280, 340, 400, 460].map((x) => (
            <line key={x} x1={x} y1={126} x2={x - 8} y2={330} />
          ))}
        </g>
        {/* candlesticks on screen */}
        <g>
          {candles.map((c, i) => {
            const x = 196 + i * 27;
            const yTop = 300 - c.h - (i % 3) * 8;
            const yBot = 300 - (i % 3) * 8;
            const col = c.up ? '#F20D25' : '#7C8AA5';
            return (
              <g key={i}>
                <line x1={x} y1={yTop - 12} x2={x} y2={yBot + 12} stroke={col} strokeWidth="2" />
                <rect x={x - 5} y={yTop} width="10" height={Math.max(8, yBot - yTop)} fill={col} rx="1.5" />
              </g>
            );
          })}
          {/* trend line on screen */}
          <path d="M 196 268 L 300 190 L 420 160 L 540 96" fill="none" stroke="#FF5C66" strokeWidth="3" strokeLinecap="round" />
          <circle cx="540" cy="96" r="5" fill="#F20D25" />
        </g>
        {/* camera dot */}
        <circle cx="356" cy="322" r="2.5" fill="#2A3247" />
      </g>

      {/* laptop base (keyboard deck, perspective) */}
      <polygon points="128,352 588,318 646,368 92,402" fill="url(#hv-body)" />
      <polygon points="128,352 588,318 596,330 136,364" fill="#FFFFFF" opacity="0.06" />
      {/* front lip */}
      <polygon points="92,402 646,368 646,378 92,412" fill="#0B0F18" />

      {/* silver 3D currency symbols — front of lower left */}
      <g fontFamily="var(--font-heading), sans-serif" fontWeight="800">
        <text x="86" y="428" fontSize="86" fill="#3A4256" transform="rotate(-4 86 428)">$</text>
        <text x="82" y="424" fontSize="86" fill="url(#hv-silver)" transform="rotate(-4 82 424)">$</text>
        <text x="196" y="452" fontSize="70" fill="#3A4256" transform="rotate(3 196 452)">€</text>
        <text x="192" y="448" fontSize="70" fill="url(#hv-silver)" transform="rotate(3 192 448)">€</text>
        <text x="128" y="392" fontSize="56" fill="#3A4256" transform="rotate(-8 128 392)">£</text>
        <text x="124" y="388" fontSize="56" fill="url(#hv-silver)" transform="rotate(-8 124 388)">£</text>
      </g>
    </svg>
  );
}
