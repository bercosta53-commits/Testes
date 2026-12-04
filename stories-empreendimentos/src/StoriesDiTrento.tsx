import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Background } from "./Background";
import { LogoEnd } from "./LogoEnd";
import { Opening } from "./Opening";
import { PhotoTour, variantFor } from "./PhotoTour";
import {
  CUTS,
  DURATION,
  FINAL_HIT,
  LOGO_START,
  PHOTOS,
  PHOTOS_START,
} from "./timeline";

// Pico de cada efeito, em frames desde o início do arquivo.
const WHOOSH = {
  a: { file: "audio/whoosh-a.mp3", peak: 21 },
  b: { file: "audio/whoosh-b.mp3", peak: 25 },
  c: { file: "audio/whoosh-c.mp3", peak: 9 },
};

// Volumes dos efeitos, calibrados por loudness (LUFS momentâneo):
// trilha ≈ -18 LUFS na introdução e ≈ -13 LUFS no corpo; cada efeito fica
// de 13 a 15 dB abaixo dela, para ser sentido sem competir com a música.
// Whooshes normalizados com pico de -16 LUFS; shimmer -7; sino -25.
const SFX = {
  whooshTitle: 0.09, // ≈ -37 LUFS, sobre a introdução abafada
  whooshSlide: 0.22, // ≈ -29 LUFS
  whooshZoom: 0.18, // ≈ -31 LUFS
  shimmerOpening: 0.06, // ≈ -32 LUFS
  shimmerLogo: 0.1, // ≈ -27 LUFS
  chime: 0.5, // ≈ -31 LUFS
};

const Sfx: React.FC<{
  file: string;
  at: number;
  peak?: number;
  volume: number;
  name: string;
}> = ({ file, at, peak = 0, volume, name }) => (
  <Sequence from={at - peak} name={name} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

export const StoriesDiTrento: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          opacity: interpolate(frame, [0, 14], [0, 1], {
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.33, 1, 0.68, 1),
          }),
        }}
      >
        <Background />
        <Sequence name="Abertura" durationInFrames={PHOTOS_START + 10}>
          <Opening />
        </Sequence>
        <Sequence
          name="Fotos"
          from={0}
          durationInFrames={LOGO_START + 12}
          layout="absolute-fill"
        >
          <PhotoTour />
        </Sequence>
        <Sequence name="Logo" from={0} layout="absolute-fill">
          <LogoEnd />
        </Sequence>
      </AbsoluteFill>

      {/* Trilha */}
      <Audio
        src={staticFile("audio/trilha.mp3")}
        volume={(f) =>
          interpolate(f, [0, 6, DURATION - 12, DURATION], [0, 0.9, 0.9, 0.6], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Efeitos */}
      <Sfx name="Shimmer abertura" file="audio/shimmer.mp3" at={46} peak={25} volume={SFX.shimmerOpening} />
      <Sfx name="Whoosh saída do título" {...WHOOSH.c} at={PHOTOS_START} volume={SFX.whooshTitle} />
      {PHOTOS.slice(1).map((_, k) => {
        const i = k + 1;
        const v = variantFor(i);
        const w = v === "zoom" ? WHOOSH.c : i % 4 === 1 ? WHOOSH.a : WHOOSH.b;
        return (
          <Sfx
            key={i}
            name={`Whoosh foto ${i + 1}`}
            {...w}
            at={CUTS[i]}
            volume={v === "zoom" ? SFX.whooshZoom : SFX.whooshSlide}
          />
        );
      })}
      <Sfx name="Shimmer logo" file="audio/shimmer.mp3" at={LOGO_START} peak={25} volume={SFX.shimmerLogo} />
      <Sfx name="Sino logo" file="audio/chime.mp3" at={FINAL_HIT} volume={SFX.chime} />
    </AbsoluteFill>
  );
};
