// The « Pubs » ads as compositions, mounted by src/Root.tsx.
import React from "react";
import { Composition } from "remotion";
import { FPS, H, PubGrille, SECONDS, W } from "./PubGrille";
import { PubSalle, SECONDS as SALLE_SECONDS } from "./PubSalle";
import { PubQuiz, SECONDS as QUIZ_SECONDS } from "./PubQuiz";
import { PubCulture, SECONDS as CULTURE_SECONDS } from "./PubCulture";
import { PubCulture4, SECONDS as CULTURE4_SECONDS } from "./PubCulture4";

export const PubsCompositions: React.FC = () => (
  <>
    <Composition id="PubGrille" component={PubGrille} durationInFrames={SECONDS * FPS} fps={FPS} width={W} height={H} />
    <Composition id="PubSalle" component={PubSalle} durationInFrames={SALLE_SECONDS * FPS} fps={FPS} width={W} height={H} />
    <Composition id="PubCulture" component={PubCulture} durationInFrames={Math.round(CULTURE_SECONDS * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="PubCulture4" component={PubCulture4} durationInFrames={Math.round(CULTURE4_SECONDS * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="PubQuiz" component={PubQuiz} durationInFrames={Math.round(QUIZ_SECONDS * FPS)} fps={FPS} width={W} height={H} />
  </>
);
