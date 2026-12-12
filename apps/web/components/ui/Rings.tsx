// The brand motif: concentric hairline rings, optionally with a soft glow.
// Sizes are computed from props, so they are applied as inline styles.
export default function Rings({
  count = 4,
  start = 160,
  step = 90,
  color = "rgba(255,255,255,.12)",
  glow = false,
  x = "50%",
  y = "50%",
}: {
  count?: number;
  start?: number;
  step?: number;
  color?: string;
  glow?: boolean;
  x?: string;
  y?: string;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {glow && (
        <div
          className="absolute blur-[24px]"
          style={{
            left: x,
            top: y,
            width: start * 1.4,
            height: start,
            marginLeft: -start * 0.7,
            marginTop: -start / 2,
            background: "radial-gradient(closest-side, rgba(173,216,230,.45), transparent)",
          }}
        />
      )}
      {Array.from({ length: count }, (_, i) => {
        const d = start + i * step;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: x,
              top: y,
              width: d,
              height: d,
              marginLeft: -d / 2,
              marginTop: -d / 2,
              border: `1px solid ${color}`,
            }}
          />
        );
      })}
    </div>
  );
}
