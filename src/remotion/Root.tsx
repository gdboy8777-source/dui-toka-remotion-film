import React from "react";
import { Composition, staticFile } from "remotion";
import { Film, FILM_H, FILM_W, TOTAL_FRAMES } from "../film/Film";

import { FPS } from "../film/chapters";

export const Root: React.FC = () => (
  <Composition
    id="Film"
    component={Film}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={FILM_W}
    height={FILM_H}
    defaultProps={{ narrationSrc: staticFile("narration.wav"), sfxSrc: staticFile("sfx.wav") }}
  />
);
