/**
 * Flower mark for Satori-rendered images (OG cards, app icons).
 *
 * Built from rotated divs rather than a "✿" character on purpose: Satori has
 * no glyph for it in the default font and tries to fetch one at render time,
 * which fails in any environment without outbound network access and blanks
 * the mark. Shapes always render.
 */
export function OgFlower({ size = 64, color = "#fdfaf5" }: { size?: number; color?: string }) {
  const petalWidth = size * 0.3;
  const petalHeight = size * 0.46;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {[0, 72, 144, 216, 288].map((angle) => (
        <div
          key={angle}
          style={{
            position: "absolute",
            width: petalWidth,
            height: petalHeight,
            borderRadius: "50%",
            background: color,
            opacity: 0.65,
            // Shift up by half a petal, then spin around the centre.
            transform: `rotate(${angle}deg) translateY(-${petalHeight * 0.42}px)`,
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          width: size * 0.26,
          height: size * 0.26,
          borderRadius: "50%",
          background: color,
        }}
      />
    </div>
  );
}
