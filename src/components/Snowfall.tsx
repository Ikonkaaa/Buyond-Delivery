import { type CSSProperties } from "react";

const snowflakes = [
  { x: 4, size: 12, duration: 17, delay: -8, drift: 24, opacity: 0.45 },
  { x: 11, size: 8, duration: 21, delay: -16, drift: -18, opacity: 0.35 },
  { x: 18, size: 15, duration: 24, delay: -4, drift: 34, opacity: 0.4 },
  { x: 26, size: 9, duration: 19, delay: -13, drift: -28, opacity: 0.4 },
  { x: 34, size: 13, duration: 23, delay: -20, drift: 20, opacity: 0.32 },
  { x: 42, size: 7, duration: 18, delay: -6, drift: -16, opacity: 0.42 },
  { x: 50, size: 16, duration: 26, delay: -21, drift: 30, opacity: 0.3 },
  { x: 58, size: 10, duration: 20, delay: -11, drift: -24, opacity: 0.42 },
  { x: 65, size: 8, duration: 22, delay: -2, drift: 18, opacity: 0.36 },
  { x: 72, size: 14, duration: 25, delay: -18, drift: -32, opacity: 0.34 },
  { x: 79, size: 9, duration: 19, delay: -9, drift: 26, opacity: 0.44 },
  { x: 86, size: 12, duration: 23, delay: -14, drift: -20, opacity: 0.38 },
  { x: 93, size: 7, duration: 17, delay: -5, drift: 18, opacity: 0.45 },
  { x: 98, size: 13, duration: 27, delay: -23, drift: -30, opacity: 0.3 },
];

export function Snowfall() {
  return (
    <div
      className="snowfall new-year-only"
      aria-hidden
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      {snowflakes.map((flake, index) => (
        <span
          key={`flake-${index}`} // <--- ОБРАТНЫЕ КАВЫЧКИ (Ё)
          className="snowflake"
          style={{
            "--flake-x": `${flake.x}%`, // <--- ОБРАТНЫЕ КАВЫЧКИ (Ё)
            "--flake-size": `${flake.size}px`, // <--- ОБРАТНЫЕ КАВЫЧКИ (Ё)
            "--flake-duration": `${flake.duration}s`,
            "--flake-delay": `${flake.delay}s`,
            "--flake-drift": `${flake.drift}px`,
            "--flake-opacity": flake.opacity,
          } as CSSProperties}
        >
          ❄️
        </span>
      ))}
    </div>
  );
}