import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FINAL_HIT, LOGO_START } from "./timeline";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const LOGO_W = 660;
const LOGO_H = Math.round((LOGO_W * 286) / 542);

export const LogoEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const s = LOGO_START;
  const logo = staticFile("logo-di-trento.png");

  // Reflexo de luz que atravessa o logo.
  const sweep = interpolate(frame, [s + 26, s + 56], [-60, 160], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.25, 1),
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "relative",
          width: LOGO_W,
          height: LOGO_H,
          marginTop: -40,
          opacity: interpolate(frame, [s + 2, s + 20], [0, 1], clamp),
          filter: `blur(${interpolate(frame, [s + 2, s + 24], [18, 0], clamp)}px)`,
          scale:
            interpolate(frame, [s + 2, s + 40], [1.12, 1], {
              ...clamp,
              easing: OUT,
            }) *
            interpolate(
              frame,
              [FINAL_HIT - 2, FINAL_HIT + 3, FINAL_HIT + 20],
              [1, 1.025, 1],
              clamp,
            ),
        }}
      >
        <Img src={logo} style={{ width: "100%", height: "100%", opacity: 0.86 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 18}%, rgba(255,255,255,0.95) ${sweep}%, rgba(255,255,255,0) ${sweep + 18}%)`,
            maskImage: `url(${logo})`,
            WebkitMaskImage: `url(${logo})`,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
