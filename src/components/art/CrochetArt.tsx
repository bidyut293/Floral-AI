import { hashString } from "@/lib/utils";
import type { ArtKind, ProductArt } from "@/types/catalog";

/**
 * Procedural product illustration.
 *
 * Renders a stylised crochet piece as pure SVG so the catalogue has real,
 * distinct imagery before photography exists. Everything is deterministic —
 * the same `seed` always draws the same flower — so server and client render
 * identically and there is no hydration mismatch.
 *
 * A displacement filter driven by fractal noise gives the shapes a slight
 * hand-worked wobble; without it the geometry reads as clip-art.
 */

interface CrochetArtProps {
  art: ProductArt;
  /** Usually the product slug. Drives the deterministic variation. */
  seed: string;
  className?: string;
  /** Decorative by default; pass a label when the art is the only content. */
  label?: string;
  /**
   * Draws only the wearable part of the piece on a transparent background,
   * for compositing onto a photo in the try-on studio.
   */
  cutout?: boolean;
}

const VIEW_W = 400;
const VIEW_H = 500;

/** Small deterministic PRNG (mulberry32) so art is stable across renders. */
function makeRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Coordinates are rounded to 2dp deliberately.
 *
 * `Math.cos`/`Math.sin` are only required to be within 1 ULP, and the Node
 * build that renders the HTML can disagree with the browser that hydrates it
 * in the last digit. That difference reaches the DOM as a changed attribute
 * string and React reports it as a hydration mismatch, so we quantise here
 * rather than trusting the two engines to agree bit for bit.
 */
function polar(cx: number, cy: number, radius: number, degrees: number) {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return {
    x: Math.round((cx + radius * Math.cos(rad)) * 100) / 100,
    y: Math.round((cy + radius * Math.sin(rad)) * 100) / 100,
  };
}

/** A single rounded petal pointing outwards from (cx, cy) at `angle`. */
function petalPath(cx: number, cy: number, angle: number, length: number, width: number) {
  const tip = polar(cx, cy, length, angle);
  const left = polar(cx, cy, length * 0.55, angle - width);
  const right = polar(cx, cy, length * 0.55, angle + width);
  const baseL = polar(cx, cy, length * 0.12, angle - width * 1.4);
  const baseR = polar(cx, cy, length * 0.12, angle + width * 1.4);

  return [
    `M ${baseL.x.toFixed(1)} ${baseL.y.toFixed(1)}`,
    `Q ${left.x.toFixed(1)} ${left.y.toFixed(1)} ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`,
    `Q ${right.x.toFixed(1)} ${right.y.toFixed(1)} ${baseR.x.toFixed(1)} ${baseR.y.toFixed(1)}`,
    "Z",
  ].join(" ");
}

/** Archimedean spiral — the coiled centre of a rose. */
function spiralPath(cx: number, cy: number, turns: number, maxRadius: number) {
  const points: string[] = [];
  const steps = Math.round(turns * 28);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * 360;
    const radius = t * maxRadius;
    const { x, y } = polar(cx, cy, radius, angle);
    points.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(" ");
}

/** Wired stem with a soft S-curve. */
function Stem({
  x,
  fromY,
  toY,
  color,
  bend = 14,
}: {
  x: number;
  fromY: number;
  toY: number;
  color: string;
  bend?: number;
}) {
  const mid = (fromY + toY) / 2;
  return (
    <path
      d={`M ${x} ${fromY} C ${x + bend} ${mid} ${x - bend} ${mid} ${x} ${toY}`}
      stroke={color}
      strokeWidth={7}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Leaf({
  x,
  y,
  angle,
  size,
  color,
  vein,
}: {
  x: number;
  y: number;
  angle: number;
  size: number;
  color: string;
  vein: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d={`M 0 0 Q ${size * 0.55} ${-size * 0.42} ${size} 0 Q ${size * 0.55} ${size * 0.42} 0 0 Z`}
        fill={color}
      />
      <path
        d={`M ${size * 0.08} 0 L ${size * 0.9} 0`}
        stroke={vein}
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.5}
      />
    </g>
  );
}

/** A full rose head built from three rings of petals around a spiral. */
function RoseHead({
  cx,
  cy,
  radius,
  bloom,
  deep,
  rotation = 0,
}: {
  cx: number;
  cy: number;
  radius: number;
  bloom: string;
  deep: string;
  rotation?: number;
}) {
  // Rose petals are rounded overlapping ovals rather than the pointed petals
  // used for daisies and sunflowers — a rose's outer petals are broad and
  // cupped, and pointed shapes read as a poinsettia instead.
  const rings = [
    { count: 8, distance: 0.56, rx: 0.42, ry: 0.5, fill: deep, offset: 0 },
    { count: 6, distance: 0.4, rx: 0.32, ry: 0.38, fill: bloom, offset: 26 },
    { count: 5, distance: 0.24, rx: 0.23, ry: 0.27, fill: deep, offset: 50 },
  ];

  return (
    <g transform={`rotate(${rotation} ${cx} ${cy})`}>
      {rings.map((ring, ringIndex) =>
        Array.from({ length: ring.count }, (_, i) => {
          const angle = (360 / ring.count) * i + ring.offset;
          const centre = polar(cx, cy, radius * ring.distance, angle);
          return (
            <ellipse
              key={`${ringIndex}-${i}`}
              cx={centre.x}
              cy={centre.y}
              rx={Math.round(radius * ring.rx * 100) / 100}
              ry={Math.round(radius * ring.ry * 100) / 100}
              fill={ring.fill}
              opacity={ringIndex === 1 ? 0.97 : 1}
              transform={`rotate(${angle} ${centre.x} ${centre.y})`}
            />
          );
        }),
      )}
      {/* Coiled centre — the spiral a real crochet rose is wound from. */}
      <path
        d={spiralPath(cx, cy, 2.4, radius * 0.3)}
        stroke={bloom}
        strokeWidth={Math.round(radius * 0.14 * 100) / 100}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Per-kind scenes
// ---------------------------------------------------------------------------

function SceneRoseSingle(bloom: string, deep: string, leaf: string, random: () => number) {
  const tilt = (random() - 0.5) * 12;
  return (
    <g>
      <Stem x={200} fromY={210} toY={460} color={leaf} />
      <Leaf x={200} y={320} angle={150 + tilt} size={78} color={leaf} vein="#ffffff" />
      <Leaf x={200} y={372} angle={30 - tilt} size={66} color={leaf} vein="#ffffff" />
      <RoseHead cx={200} cy={186} radius={96} bloom={bloom} deep={deep} rotation={tilt} />
    </g>
  );
}

function SceneRoseBouquet(
  bloom: string,
  deep: string,
  leaf: string,
  wrap: string,
  random: () => number,
) {
  // Cone wrap, then roses clustered above it.
  const heads = [
    { cx: 130, cy: 168, r: 56 },
    { cx: 200, cy: 130, r: 62 },
    { cx: 272, cy: 172, r: 55 },
    { cx: 164, cy: 232, r: 52 },
    { cx: 240, cy: 234, r: 52 },
    { cx: 200, cy: 192, r: 48 },
  ];

  return (
    <g>
      {/* Wrap. The stroke and the shaded right face matter: cream wraps sit on
          a cream canvas and vanish without an edge to read against. */}
      <path
        d="M 96 236 L 304 236 L 214 452 Q 200 470 186 452 Z"
        fill={wrap}
        stroke="rgba(74,59,49,0.28)"
        strokeWidth={2.5}
      />
      <path
        d="M 200 236 L 304 236 L 214 452 Q 205 466 200 456 Z"
        fill="rgba(74,59,49,0.07)"
      />
      {/* Scalloped collar */}
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} cx={102 + i * 20} cy={238} r={10} fill={leaf} />
      ))}
      {/* Ribbon tie */}
      <path
        d="M 176 372 Q 200 358 224 372"
        stroke="#734d31"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 200 366 L 178 396 M 200 366 L 222 396"
        stroke="#734d31"
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* Greenery peeking out */}
      <Leaf x={110} y={224} angle={200} size={54} color={leaf} vein="#ffffff" />
      <Leaf x={290} y={224} angle={-20} size={54} color={leaf} vein="#ffffff" />

      {heads.map((head, i) => (
        <RoseHead
          key={i}
          cx={head.cx}
          cy={head.cy}
          radius={head.r}
          bloom={bloom}
          deep={deep}
          rotation={random() * 60}
        />
      ))}
    </g>
  );
}

function SceneTulip(bloom: string, deep: string, leaf: string) {
  return (
    <g>
      <Stem x={200} fromY={232} toY={462} color={leaf} bend={10} />
      <path
        d={`M 200 456 Q 128 372 146 268 Q 176 316 200 300 Q 224 316 254 268 Q 272 372 200 456 Z`}
        fill={leaf}
        opacity={0.9}
      />
      {/* Cup-shaped bloom */}
      <path
        d="M 138 176 Q 138 108 200 84 Q 262 108 262 176 Q 262 244 200 260 Q 138 244 138 176 Z"
        fill={deep}
      />
      <path d="M 162 168 Q 162 112 200 92 Q 238 112 238 168 Q 238 232 200 246 Q 162 232 162 168 Z" fill={bloom} />
      {/* Ribbing */}
      {[-40, -20, 0, 20, 40].map((offset) => (
        <path
          key={offset}
          d={`M ${200 + offset} 96 Q ${200 + offset * 1.35} 172 ${200 + offset * 0.7} 250`}
          stroke={deep}
          strokeWidth={2.4}
          fill="none"
          opacity={0.42}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function SceneDaisy(bloom: string, centre: string, leaf: string, random: () => number) {
  const petals = 12;
  return (
    <g>
      <Stem x={200} fromY={214} toY={462} color={leaf} />
      <Leaf x={200} y={330} angle={158} size={72} color={leaf} vein="#ffffff" />
      <Leaf x={200} y={382} angle={22} size={62} color={leaf} vein="#ffffff" />
      {Array.from({ length: petals }, (_, i) => (
        <path
          key={i}
          d={petalPath(200, 178, (360 / petals) * i + random() * 4, 104, 15)}
          fill={bloom}
          stroke="rgba(74,59,49,0.1)"
          strokeWidth={1.5}
        />
      ))}
      <circle cx={200} cy={178} r={34} fill={centre} />
      {Array.from({ length: 9 }, (_, i) => {
        const p = polar(200, 178, 18, (360 / 9) * i);
        return <circle key={i} cx={p.x} cy={p.y} r={5} fill={centre} opacity={0.55} />;
      })}
    </g>
  );
}

function SceneSunflower(bloom: string, deep: string, leaf: string, centre: string) {
  return (
    <g>
      <Stem x={200} fromY={244} toY={464} color={leaf} bend={8} />
      <Leaf x={200} y={344} angle={152} size={86} color={leaf} vein="#ffffff" />
      <Leaf x={200} y={400} angle={28} size={74} color={leaf} vein="#ffffff" />
      {/* Back ring of petals, offset for depth */}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={`b${i}`} d={petalPath(200, 176, 36 * i + 18, 128, 19)} fill={deep} />
      ))}
      {/* Front ring — puff stitch, so rounder and shorter */}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={`f${i}`} d={petalPath(200, 176, 36 * i, 112, 22)} fill={bloom} />
      ))}
      <circle cx={200} cy={176} r={50} fill={centre} />
      {/* Bobble texture in the centre */}
      {Array.from({ length: 18 }, (_, i) => {
        const ring = i < 6 ? 16 : i < 12 ? 30 : 42;
        const count = i < 6 ? 6 : i < 12 ? 6 : 6;
        const idx = i % count;
        const p = polar(200, 176, ring, (360 / count) * idx + (i < 6 ? 0 : i < 12 ? 30 : 15));
        return <circle key={i} cx={p.x} cy={p.y} r={6} fill="rgba(255,255,255,0.16)" />;
      })}
    </g>
  );
}

function SceneLavender(bloom: string, deep: string, leaf: string, random: () => number) {
  const sprigs = [
    { x: 148, top: 132, height: 168, rotate: -8 },
    { x: 200, top: 108, height: 196, rotate: 0 },
    { x: 252, top: 140, height: 162, rotate: 8 },
  ];

  return (
    <g>
      {sprigs.map((sprig, sprigIndex) => {
        const bobbleRows = Math.round(sprig.height / 22);
        return (
          <g key={sprigIndex} transform={`rotate(${sprig.rotate} ${sprig.x} 460)`}>
            <path
              d={`M ${sprig.x} ${sprig.top} L ${sprig.x} 452`}
              stroke={leaf}
              strokeWidth={6}
              strokeLinecap="round"
            />
            {Array.from({ length: bobbleRows }, (_, row) => {
              const y = sprig.top + row * 22;
              const spread = 15 - row * 0.35;
              return (
                <g key={row}>
                  <circle cx={sprig.x - spread} cy={y} r={9} fill={row % 2 ? bloom : deep} />
                  <circle cx={sprig.x + spread} cy={y} r={9} fill={row % 2 ? deep : bloom} />
                  <circle cx={sprig.x} cy={y + 10} r={9.5} fill={bloom} opacity={0.92} />
                </g>
              );
            })}
          </g>
        );
      })}
      {/* Bow at the binding point */}
      <path
        d="M 200 330 Q 152 300 148 336 Q 152 372 200 342 Q 248 372 252 336 Q 248 300 200 330 Z"
        fill={leaf}
      />
      <circle cx={200} cy={336} r={13} fill={leaf} />
      <path
        d={`M 186 350 Q ${178 + random() * 6} 400 190 440`}
        stroke={leaf}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M 214 350 Q ${222 - random() * 6} 400 210 440`}
        stroke={leaf}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function SceneLeafySprig(leafLight: string, leafDark: string, accent: string) {
  return (
    <g>
      <path
        d="M 200 470 Q 186 320 200 90"
        stroke={leafDark}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      {Array.from({ length: 9 }, (_, i) => {
        const y = 128 + i * 38;
        const left = i % 2 === 0;
        return (
          <Leaf
            key={i}
            x={200}
            y={y}
            angle={left ? 196 : -16}
            size={62 - i * 2.4}
            color={i % 3 === 0 ? accent : i % 2 === 0 ? leafLight : leafDark}
            vein="#ffffff"
          />
        );
      })}
    </g>
  );
}

function SceneDoily(base: string, mid: string, edge: string, accent: string) {
  const cx = 200;
  const cy = 250;
  return (
    <g>
      <circle cx={cx} cy={cy} r={182} fill={edge} />
      {/* Scalloped picot border */}
      {Array.from({ length: 30 }, (_, i) => {
        const p = polar(cx, cy, 182, (360 / 30) * i);
        return <circle key={i} cx={p.x} cy={p.y} r={15} fill={edge} />;
      })}
      <circle cx={cx} cy={cy} r={168} fill={base} />
      {/* Radial spokes — the increase lines */}
      {Array.from({ length: 12 }, (_, i) => {
        const outer = polar(cx, cy, 164, (360 / 12) * i);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke={mid}
            strokeWidth={2.4}
            strokeDasharray="7 7"
            opacity={0.75}
          />
        );
      })}
      {/* Concentric rounds */}
      {[46, 82, 118, 152].map((r) => (
        <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={mid} strokeWidth={1.8} opacity={0.55} />
      ))}
      <circle cx={cx} cy={cy} r={9} fill={mid} />
      {/* Roses around the rim */}
      {Array.from({ length: 8 }, (_, i) => {
        const p = polar(cx, cy, 182, (360 / 8) * i + 22);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={23} fill={accent} />
            <path
              d={spiralPath(p.x, p.y, 2, 13)}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth={3.5}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
}

function SceneStripes(dark: string, light: string, mid: string, tint: string) {
  const bands = 10;
  const bandHeight = VIEW_H / bands;
  return (
    <g>
      <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill={tint} />
      {Array.from({ length: bands }, (_, i) => {
        const fill = i % 2 === 0 ? dark : light;
        const y = i * bandHeight;
        return (
          <g key={i}>
            <rect x={44} y={y} width={VIEW_W - 88} height={bandHeight} fill={fill} />
            {/* Ribbing — back-loop-only rows */}
            {Array.from({ length: 5 }, (_, row) => (
              <line
                key={row}
                x1={44}
                y1={y + row * (bandHeight / 5) + 5}
                x2={VIEW_W - 44}
                y2={y + row * (bandHeight / 5) + 5}
                stroke={i % 2 === 0 ? mid : "rgba(74,59,49,0.14)"}
                strokeWidth={2.4}
                opacity={0.6}
              />
            ))}
          </g>
        );
      })}
      {/* Fringe */}
      {Array.from({ length: 14 }, (_, i) => (
        <line
          key={i}
          x1={52 + i * 22}
          y1={VIEW_H - 4}
          x2={52 + i * 22}
          y2={VIEW_H}
          stroke={mid}
          strokeWidth={4}
        />
      ))}
    </g>
  );
}

function SceneGrannySquare(a: string, b: string, c: string, d: string) {
  const rings = [
    { inset: 24, fill: a },
    { inset: 62, fill: b },
    { inset: 100, fill: c },
    { inset: 138, fill: d },
    { inset: 170, fill: a },
  ];
  return (
    <g>
      {rings.map((ring, i) => (
        <rect
          key={i}
          x={ring.inset}
          y={ring.inset + 50}
          width={VIEW_W - ring.inset * 2}
          height={VIEW_W - ring.inset * 2}
          rx={14}
          fill={ring.fill}
          stroke="rgba(74,59,49,0.09)"
          strokeWidth={2}
        />
      ))}
      {/* Corner cluster stitches */}
      {rings.slice(0, 4).map((ring, i) => {
        const x1 = ring.inset + 14;
        const x2 = VIEW_W - ring.inset - 14;
        const y1 = ring.inset + 64;
        const y2 = VIEW_W - ring.inset + 36;
        return (
          <g key={i} opacity={0.3}>
            {[
              [x1, y1],
              [x2, y1],
              [x1, y2],
              [x2, y2],
            ].map(([x, y], j) => (
              <circle key={j} cx={x} cy={y} r={4} fill="#ffffff" />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function ScenePotted(bloom: string, deep: string, leaf: string, pot: string, random: () => number) {
  const heads = [
    { cx: 148, cy: 176, r: 46 },
    { cx: 200, cy: 142, r: 50 },
    { cx: 252, cy: 180, r: 45 },
    { cx: 176, cy: 226, r: 42 },
    { cx: 228, cy: 228, r: 42 },
  ];
  return (
    <g>
      {heads.map((head, i) => (
        <Stem key={`s${i}`} x={head.cx} fromY={head.cy} toY={330} color={leaf} bend={6} />
      ))}
      <Leaf x={150} y={286} angle={200} size={56} color={leaf} vein="#ffffff" />
      <Leaf x={250} y={286} angle={-20} size={56} color={leaf} vein="#ffffff" />
      {heads.map((head, i) => (
        <RoseHead
          key={i}
          cx={head.cx}
          cy={head.cy}
          radius={head.r}
          bloom={bloom}
          deep={deep}
          rotation={random() * 60}
        />
      ))}
      {/* Pot */}
      <path d="M 128 322 L 272 322 L 250 452 Q 246 466 232 466 L 168 466 Q 154 466 150 452 Z" fill={pot} />
      <rect x={120} y={306} width={160} height={26} rx={13} fill={pot} />
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={i}
          x1={136}
          y1={352 + i * 22}
          x2={264}
          y2={352 + i * 22}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={3}
        />
      ))}
    </g>
  );
}

function SceneHeart(bloom: string, deep: string, leaf: string) {
  const heart =
    "M 200 430 C 84 344 56 268 76 208 C 96 148 176 132 200 196 C 224 132 304 148 324 208 C 344 268 316 344 200 430 Z";
  return (
    <g>
      <path d={heart} fill={deep} transform="translate(0 8)" opacity={0.55} />
      <path d={heart} fill={bloom} />
      {/* Hanging loop */}
      <path
        d="M 200 168 Q 200 96 200 62"
        stroke={leaf}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={200} cy={54} r={18} fill="none" stroke={leaf} strokeWidth={6} />
      <RoseHead cx={200} cy={266} radius={62} bloom={deep} deep={bloom} />
      <Leaf x={150} y={300} angle={200} size={52} color={leaf} vein="#ffffff" />
      <Leaf x={250} y={300} angle={-20} size={52} color={leaf} vein="#ffffff" />
    </g>
  );
}

// ---------------------------------------------------------------------------

function renderScene(kind: ArtKind, palette: ProductArt["palette"], random: () => number) {
  const [bloom, deep, leaf, ground] = palette;

  switch (kind) {
    case "rose-bouquet":
      return SceneRoseBouquet(bloom, deep, leaf, ground, random);
    case "rose-single":
      return SceneRoseSingle(bloom, deep, leaf, random);
    case "tulip":
      return SceneTulip(bloom, deep, leaf);
    case "daisy":
      return SceneDaisy(bloom, deep, leaf, random);
    case "sunflower":
      return SceneSunflower(bloom, deep, leaf, "#4a3b31");
    case "lavender":
      return SceneLavender(bloom, deep, leaf, random);
    case "leafy-sprig":
      return SceneLeafySprig(bloom, deep, leaf);
    case "doily":
      return SceneDoily(bloom, deep, leaf, ground);
    case "stripes":
      return SceneStripes(bloom, deep, leaf, ground);
    case "granny-square":
      return SceneGrannySquare(bloom, deep, leaf, ground);
    case "potted":
      return ScenePotted(bloom, deep, leaf, ground, random);
    case "heart":
      return SceneHeart(bloom, deep, leaf);
    default:
      return SceneRoseSingle(bloom, deep, leaf, random);
  }
}

/**
 * "Cutout" scene: just the wearable part of the piece, centred, with no stem,
 * wrap or background.
 *
 * The full scenes are composed for a portrait product card — a rose on a 30cm
 * stem, a bouquet in its cone. Compositing that onto someone's head in the
 * try-on studio looks absurd, so each kind gets a compact version anchored at
 * the centre of the viewBox instead.
 */
function renderCutout(kind: ArtKind, palette: ProductArt["palette"], random: () => number) {
  const [bloom, deep, leaf] = palette;
  const cx = VIEW_W / 2;
  const cy = VIEW_H / 2;

  switch (kind) {
    case "rose-single":
    case "rose-bouquet":
    case "potted":
      return (
        <g>
          <RoseHead cx={cx} cy={cy} radius={150} bloom={bloom} deep={deep} rotation={random() * 40} />
        </g>
      );

    case "sunflower":
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <path key={`b${i}`} d={petalPath(cx, cy, 36 * i + 18, 178, 19)} fill={deep} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <path key={`f${i}`} d={petalPath(cx, cy, 36 * i, 156, 22)} fill={bloom} />
          ))}
          <circle cx={cx} cy={cy} r={70} fill="#4a3b31" />
          {Array.from({ length: 12 }, (_, i) => {
            const p = polar(cx, cy, i < 6 ? 26 : 48, (360 / 6) * (i % 6) + (i < 6 ? 0 : 30));
            return <circle key={i} cx={p.x} cy={p.y} r={8} fill="rgba(255,255,255,0.16)" />;
          })}
        </g>
      );

    case "daisy":
      return (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={petalPath(cx, cy, 30 * i, 165, 15)}
              fill={bloom}
              stroke="rgba(74,59,49,0.12)"
              strokeWidth={1.5}
            />
          ))}
          <circle cx={cx} cy={cy} r={54} fill={deep} />
        </g>
      );

    case "tulip":
      return (
        <g transform={`translate(0 ${cy - 172})`}>
          <path
            d="M 138 176 Q 138 108 200 84 Q 262 108 262 176 Q 262 244 200 260 Q 138 244 138 176 Z"
            fill={deep}
            transform="translate(0 88) scale(1 1.35)"
          />
          <path
            d="M 162 168 Q 162 112 200 92 Q 238 112 238 168 Q 238 232 200 246 Q 162 232 162 168 Z"
            fill={bloom}
            transform="translate(0 88) scale(1 1.35)"
          />
        </g>
      );

    case "lavender":
      // Bag charm: two sprigs and the leaf bow, no long stems.
      return (
        <g transform={`translate(0 ${cy - 250})`}>
          {[170, 230].map((x, sprigIndex) => (
            <g key={x}>
              <path d={`M ${x} 150 L ${x} 330`} stroke={leaf} strokeWidth={7} strokeLinecap="round" />
              {Array.from({ length: 8 }, (_, row) => {
                const y = 160 + row * 22;
                return (
                  <g key={row}>
                    <circle cx={x - 14} cy={y} r={10} fill={row % 2 ? bloom : deep} />
                    <circle cx={x + 14} cy={y} r={10} fill={row % 2 ? deep : bloom} />
                    <circle cx={x} cy={y + 10} r={10.5} fill={sprigIndex ? deep : bloom} />
                  </g>
                );
              })}
            </g>
          ))}
          <path
            d="M 200 130 Q 150 100 146 138 Q 150 176 200 144 Q 250 176 254 138 Q 250 100 200 130 Z"
            fill={leaf}
          />
          <circle cx={200} cy={137} r={14} fill={leaf} />
        </g>
      );

    case "heart":
      return (
        <g transform={`translate(0 ${cy - 240})`}>
          <path
            d="M 200 430 C 84 344 56 268 76 208 C 96 148 176 132 200 196 C 224 132 304 148 324 208 C 344 268 316 344 200 430 Z"
            fill={bloom}
          />
          <RoseHead cx={200} cy={266} radius={62} bloom={deep} deep={bloom} />
        </g>
      );

    case "leafy-sprig":
      return (
        <g>
          {Array.from({ length: 7 }, (_, i) => (
            <Leaf
              key={i}
              x={cx}
              y={cy - 120 + i * 40}
              angle={i % 2 === 0 ? 196 : -16}
              size={70 - i * 3}
              color={i % 2 === 0 ? bloom : deep}
              vein="#ffffff"
            />
          ))}
        </g>
      );

    case "stripes": {
      // Scarf: a soft band that can sit across the neck/shoulders.
      const bands = 6;
      const bandHeight = 26;
      const top = cy - (bands * bandHeight) / 2;
      return (
        <g>
          {Array.from({ length: bands }, (_, i) => (
            <rect
              key={i}
              x={20}
              y={top + i * bandHeight}
              width={VIEW_W - 40}
              height={bandHeight}
              rx={i === 0 || i === bands - 1 ? 12 : 0}
              fill={i % 2 === 0 ? bloom : deep}
            />
          ))}
          {Array.from({ length: bands * 3 }, (_, i) => (
            <line
              key={`r${i}`}
              x1={20}
              y1={top + i * (bandHeight / 3) + 4}
              x2={VIEW_W - 20}
              y2={top + i * (bandHeight / 3) + 4}
              stroke="rgba(74,59,49,0.12)"
              strokeWidth={2}
            />
          ))}
        </g>
      );
    }

    case "granny-square":
    case "doily":
    default:
      return renderScene(kind, palette, random);
  }
}

export function CrochetArt({ art, seed, className, label, cutout = false }: CrochetArtProps) {
  const seedNumber = hashString(seed);
  const random = makeRandom(seedNumber);
  // Unique per instance so multiple illustrations on a page don't share filters.
  const uid = `art-${seedNumber.toString(36)}${cutout ? "-cut" : ""}`;

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        {/* Hand-worked wobble: fractal noise displaces the geometry slightly. */}
        <filter id={`${uid}-wobble`} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.021"
            numOctaves={2}
            seed={seedNumber % 1000}
            result="noise"
          />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Repeating stitch marks laid over everything at low opacity. */}
        <pattern id={`${uid}-stitch`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path
            d="M 2 7 q 5 -6 10 0"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 2 13 q 5 -6 10 0"
            fill="none"
            stroke="rgba(74,59,49,0.28)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </pattern>

        <radialGradient id={`${uid}-vignette`} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
          <stop offset="100%" stopColor="rgba(74,59,49,0.09)" />
        </radialGradient>

        <clipPath id={`${uid}-clip`}>
          <rect x="0" y="0" width={VIEW_W} height={VIEW_H} />
        </clipPath>
      </defs>

      <g clipPath={cutout ? undefined : `url(#${uid}-clip)`}>
        {/* Cutout mode leaves the canvas transparent so the piece can be
            composited onto a photo in the try-on studio. */}
        {!cutout && (
          <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="var(--color-cream-100, #faf4e9)" />
        )}

        <g filter={`url(#${uid}-wobble)`}>
          {cutout
            ? renderCutout(art.kind, art.palette, random)
            : renderScene(art.kind, art.palette, random)}
        </g>
        {/* Stitch texture + soft vignette to tie it together. Both are
            full-bleed rects, so they're skipped in cutout mode — they'd paint
            a visible square over the photo. */}
        {!cutout && (
          <>
            <rect
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              fill={`url(#${uid}-stitch)`}
              opacity={0.26}
              style={{ mixBlendMode: "overlay" }}
            />
            <rect
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              fill={`url(#${uid}-vignette)`}
              style={{ mixBlendMode: "soft-light" }}
            />
          </>
        )}
      </g>
    </svg>
  );
}
