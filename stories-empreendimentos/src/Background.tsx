import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Fundo verde da marca com zoom lento contínuo.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#06231c", overflow: "hidden" }}>
      <Img
        src={staticFile("fundo.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: interpolate(frame, [0, durationInFrames], [1.04, 1.16]),
          translate: interpolate(
            frame,
            [0, durationInFrames],
            ["0px 0px", "-30px -50px"],
          ),
        }}
      />
    </AbsoluteFill>
  );
};
