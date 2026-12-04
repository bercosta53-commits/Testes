import { Composition } from "remotion";
import { StoriesDiTrento } from "./StoriesDiTrento";
import { DURATION, FPS, HEIGHT, WIDTH } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="StoriesDiTrento"
      component={StoriesDiTrento}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
