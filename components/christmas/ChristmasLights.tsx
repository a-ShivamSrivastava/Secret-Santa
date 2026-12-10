import React from "react";

const BULB_COLORS = [
  { fill: "#EF4444", glow: "rgba(239, 68, 68, 0.75)" }, // Red
  { fill: "#FBBF24", glow: "rgba(251, 191, 36, 0.75)" }, // Gold
  { fill: "#22C55E", glow: "rgba(34, 197, 94, 0.75)" }, // Green
  { fill: "#FFFDF9", glow: "rgba(255, 253, 249, 0.8)" }, // Snow White
];

export function ChristmasLights() {
  const bulbs = Array.from({ length: 18 }, (_, i) => {
    const color = BULB_COLORS[i % BULB_COLORS.length];
    const x = 28 + i * 56;
    const y = i % 2 === 0 ? 18 : 24;
    return { id: i, x, y, color, delayed: i % 2 === 1 };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none w-full overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1000 44"
        preserveAspectRatio="none"
        className="w-full h-9 sm:h-11"
      >
        <path
          d="M0 8 Q 125 30, 250 10 T 500 12 T 750 10 T 1000 12"
          fill="none"
          stroke="#14532D"
          strokeWidth="3"
        />
        {bulbs.map((bulb) => (
          <g key={bulb.id}>
            <rect
              x={bulb.x - 3}
              y={bulb.y - 8}
              width="6"
              height="6"
              rx="1"
              fill="#1E293B"
            />
            <ellipse
              cx={bulb.x}
              cy={bulb.y + 4}
              rx="6.5"
              ry="9"
              fill={bulb.color.fill}
              style={{
                filter: `drop-shadow(0 0 6px ${bulb.color.glow})`,
              }}
              className={
                bulb.delayed ? "animate-twinkle-delayed" : "animate-twinkle"
              }
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
