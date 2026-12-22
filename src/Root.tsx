// Every composition the engine knows. Add your short here (copy the LastStop line). Remotion ids allow letters, numbers and "-".
import React from "react";
import { Composition } from "remotion";
import { LastStop, LAST_STOP_FRAMES } from "../examples/last-stop/LastStop";
import { DoctorScene } from "./doctor/DoctorScene";

export const Root: React.FC = () => (
  <>
    <Composition id="LastStop" component={LastStop} durationInFrames={LAST_STOP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Doctor" component={DoctorScene} durationInFrames={1} fps={30} width={540} height={960} />
  </>
);
