import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CUTS, LANDSCAPE, PHOTOS } from "./timeline";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EXIT = Easing.bezier(0.55, 0, 0.25, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const CARD_W = 900;
export const CARD_H = 1380;
const BORDER = 14;

// Tipo de transição de entrada de cada foto.
export type Variant = "rise" | "right" | "bottom" | "zoom" | "left" | "logo";
export const variantFor = (i: number): Variant => {
  if (i === 0) return "rise";
  if (i >= PHOTOS.length) return "logo";
  return (["right", "zoom", "left", "bottom"] as const)[(i - 1) % 4];
};

// Leve inclinação, como uma foto impressa apoiada na mesa.
const restRotation = (i: number) => [-1.4, 1.1, -0.7, 1.5, -1.1, 0.6][i % 6];

const IN_FROM = -4;
const IN_TO = 12;
const OUT_FROM = -4;
const OUT_TO = 9;

const enterStyle = (v: Variant, p: number, rest: number) => {
  switch (v) {
    case "rise":
      return { x: 0, y: (1 - p) * 700, rot: rest, scale: 0.82 + 0.18 * p, opacity: p, blur: (1 - p) * 10 };
    case "right":
      return { x: (1 - p) * 1150, y: 0, rot: rest + (1 - p) * 9, scale: 1, opacity: 1, blur: 0 };
    case "left":
      return { x: -(1 - p) * 1150, y: 0, rot: rest - (1 - p) * 9, scale: 1, opacity: 1, blur: 0 };
    case "bottom":
      return { x: 0, y: (1 - p) * 1950, rot: rest - (1 - p) * 5, scale: 1, opacity: 1, blur: 0 };
    case "zoom":
      return { x: 0, y: 0, rot: rest, scale: 1.32 - 0.32 * p, opacity: p, blur: (1 - p) * 16 };
    default:
      return { x: 0, y: 0, rot: rest, scale: 1, opacity: 1, blur: 0 };
  }
};

// Saída da foto atual, conforme a transição da próxima.
const exitStyle = (next: Variant, p: number) => {
  switch (next) {
    case "right":
      return { x: -p * 1150, y: 0, rot: -p * 9, scale: 1, opacity: 1, blur: 0 };
    case "left":
      return { x: p * 1150, y: 0, rot: p * 9, scale: 1, opacity: 1, blur: 0 };
    case "bottom":
      return { x: 0, y: -p * 1950, rot: p * 4, scale: 1, opacity: 1, blur: 0 };
    case "zoom":
      return { x: 0, y: 0, rot: 0, scale: 1 - 0.14 * p, opacity: 1 - p, blur: p * 6 };
    case "logo":
      return { x: 0, y: 0, rot: 0, scale: 1 - 0.2 * p, opacity: 1 - p, blur: p * 14 };
    default:
      return { x: 0, y: 0, rot: 0, scale: 1, opacity: 1, blur: 0 };
  }
};

const PhotoCard: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const cut = CUTS[index];
  const next = CUTS[index + 1];
  const rest = restRotation(index);

  const pIn = interpolate(frame, [cut + IN_FROM, cut + IN_TO], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const pOut = interpolate(frame, [next + OUT_FROM, next + OUT_TO], [0, 1], {
    ...clamp,
    easing: EXIT,
  });

  const a = enterStyle(variantFor(index), pIn, rest);
  const b = exitStyle(variantFor(index + 1), pOut);

  const landscape = LANDSCAPE.has(index);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: CARD_W,
          height: CARD_H,
          marginTop: -20,
          padding: BORDER,
          boxSizing: "border-box",
          backgroundColor: "#f6f3ec",
          borderRadius: 6,
          boxShadow:
            "0 50px 90px rgba(0,0,0,0.45), 0 12px 24px rgba(0,0,0,0.25)",
          translate: `${a.x + b.x}px ${a.y + b.y}px`,
          rotate: `${a.rot + b.rot}deg`,
          scale: a.scale * b.scale,
          opacity: a.opacity * b.opacity,
          filter: a.blur + b.blur > 0.05 ? `blur(${a.blur + b.blur}px)` : undefined,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            borderRadius: 2,
            backgroundColor: "#ddd",
          }}
        >
          <Img
            src={staticFile(PHOTOS[index])}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              // Passeio: panorâmica nas fotos deitadas, zoom suave nas em pé.
              objectPosition: landscape
                ? `${interpolate(frame, [cut, next + 8], index % 2 === 0 ? [18, 82] : [82, 18], clamp)}% 50%`
                : "50% 50%",
              scale: interpolate(
                frame,
                [cut + IN_FROM, next + OUT_TO],
                landscape ? [1.04, 1.1] : index % 2 === 0 ? [1.05, 1.17] : [1.17, 1.05],
                clamp,
              ),
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PhotoTour: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {PHOTOS.map((_, i) => {
        const visible =
          frame >= CUTS[i] + IN_FROM && frame <= CUTS[i + 1] + OUT_TO;
        return visible ? <PhotoCard key={i} index={i} /> : null;
      })}
    </AbsoluteFill>
  );
};
