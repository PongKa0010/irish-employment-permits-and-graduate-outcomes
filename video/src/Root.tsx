import { Composition } from "remotion";
import { DURATION, Screencast } from "./Screencast";

export const Root = () => (
  <Composition id="Screencast" component={Screencast} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
);
