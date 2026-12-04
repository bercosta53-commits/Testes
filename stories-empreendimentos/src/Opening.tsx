import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { sans, serif } from "./fonts";
import { PHOTOS_START } from "./timeline";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TITLE = "DI TRENTO";
// A saída do texto termina junto com a entrada da primeira foto.
const EXIT_START = PHOTOS_START - 16;
const EXIT_END = PHOTOS_START + 4;

export const Opening: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: interpolate(frame, [EXIT_START, EXIT_END], [1, 0], {
          ...clamp,
          easing: IN,
        }),
        filter: `blur(${interpolate(frame, [EXIT_START, EXIT_END], [0, 14], { ...clamp, easing: IN })}px)`,
        translate: interpolate(
          frame,
          [EXIT_START, EXIT_END],
          ["0px 0px", "0px -90px"],
          { ...clamp, easing: IN },
        ),
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: -60,
          scale: interpolate(frame, [20, EXIT_START], [0.97, 1.03], clamp),
        }}
      >
        {/* Linha superior */}
        <div
          style={{
            height: 2,
            backgroundColor: "rgba(255,255,255,0.7)",
            width: interpolate(frame, [12, 48], [0, 160], {
              ...clamp,
              easing: OUT,
            }),
            marginBottom: 56,
          }}
        />

        {/* LANÇAMENTOS */}
        <div style={{ overflow: "hidden", paddingBottom: 6 }}>
          <div
            style={{
              fontFamily: sans,
              fontWeight: 300,
              fontSize: 50,
              color: "rgba(255,255,255,0.92)",
              letterSpacing: `${interpolate(frame, [18, 70], [0.75, 0.48], { ...clamp, easing: OUT })}em`,
              marginRight: "-0.48em",
              translate: interpolate(frame, [18, 46], ["0px 80px", "0px 0px"], {
                ...clamp,
                easing: OUT,
              }),
              opacity: interpolate(frame, [18, 40], [0, 1], clamp),
            }}
          >
            LANÇAMENTOS
          </div>
        </div>

        {/* DI TRENTO, letra a letra */}
        <div
          style={{
            display: "flex",
            marginTop: 26,
            fontFamily: serif,
            fontWeight: 500,
            fontSize: 132,
            color: "white",
            letterSpacing: "0.06em",
            lineHeight: 1.05,
          }}
        >
          {TITLE.split("").map((ch, i) => {
            const start = 32 + i * 3;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  opacity: interpolate(frame, [start, start + 16], [0, 1], clamp),
                  translate: interpolate(
                    frame,
                    [start, start + 24],
                    ["0px 46px", "0px 0px"],
                    { ...clamp, easing: OUT },
                  ),
                  filter: `blur(${interpolate(frame, [start, start + 18], [12, 0], clamp)}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        {/* Linha inferior */}
        <div
          style={{
            height: 2,
            backgroundColor: "rgba(255,255,255,0.7)",
            width: interpolate(frame, [58, 96], [0, 160], {
              ...clamp,
              easing: OUT,
            }),
            marginTop: 64,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
