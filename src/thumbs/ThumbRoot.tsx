import React from "react";
import { Composition } from "remotion";
import { Thumb } from "./Thumb";
import { THUMBS } from "./thumbs";

export const ThumbRoot: React.FC = () => (
  <>
    {THUMBS.map((t) => (
      <Composition key={t.id} id={t.id} component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ spec: t }} />
    ))}
  </>
);
