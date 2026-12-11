// The « Pubs » ads as compositions, mounted by src/Root.tsx.
import React from "react";
import { Composition } from "remotion";
import { FPS, H, PubGrille, SECONDS, W } from "./PubGrille";
import { PubSalle, SECONDS as SALLE_SECONDS } from "./PubSalle";

export const PubsCompositions: React.FC = () => (
  <>
    <Composition id="PubGrille" component={PubGrille} durationInFrames={SECONDS * FPS} fps={FPS} width={W} height={H} />
    <Composition id="PubSalle" component={PubSalle} durationInFrames={SALLE_SECONDS * FPS} fps={FPS} width={W} height={H} />
  </>
);
