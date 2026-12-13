// « Pubs » format, game version (README.md, same folder; 2026-12-13): the video IS a grid the viewer plays, three
// rounds of « which painting ticks both? », big paintings, no phone, no slogan. The app only shows at the end, quietly.
// Rounds and facts from the grid « La main du peintre » of the app's Orsay test pack (../Animart/content/test-pack).
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const inter = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const FPS = 30, W = 1080, H = 1920, SECONDS = 25;

// theme.ts hunt.grids[2] (plum) and its accent.
const C = { ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4", ink: "#111111", mute: "rgba(255,255,255,0.6)", miss: "#E5484D" };
const art = (n: string) => staticFile(`art/${n}/${n}.jpg`);
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [s2f(a), s2f(b)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

type Round = {
  row: string; col: string;
  cards: { k: string; why?: string }[]; answer: number;
  fact: string[]; zoom: { origin: string; pos?: string };
};
const ROUNDS: Round[] = [
  { row: "Regarde ailleurs", col: "Que des petits points", answer: 1,
    cards: [{ k: "mmefrance", why: "elle te regarde" }, { k: "cirque" }, { k: "arlesienne", why: "de la pâte" }],
    fact: ["Seurat pose les couleurs côte à côte, sans les mélanger.", "C'est ton œil qui les mélange."],
    zoom: { origin: "47% 86%" } },
  { row: "Te regarde dans les yeux", col: "De la pâte en relief", answer: 2,
    cards: [{ k: "damegant", why: "lisse" }, { k: "arlesienne", why: "regarde ailleurs" }, { k: "autoportrait" }],
    fact: ["Van Gogh charge sa toile de peinture : on voit chaque coup de pinceau."],
    zoom: { origin: "22% 30%" } },
  { row: "Pas un visage", col: "Lisse comme une photo", answer: 0,
    cards: [{ k: "labourage" }, { k: "bouee", why: "des points" }, { k: "rhone", why: "de la pâte" }],
    fact: ["Au Salon, on admirait le « fini » : aucune trace du pinceau.", "Les impressionnistes ont tout cassé."],
    zoom: { origin: "50% 52%", pos: "56% 50%" } },
];
const LEN = 7.2, END = ROUNDS.length * LEN;
// Inside a round (seconds): the choice, the timer, the reveal, the painting full screen.
const T = { timer: 0.4, reveal: 3.0, full: 3.7, fact: 4.1 };

const Chip: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ background: C.hint, color: C.ink, fontSize: 50, fontWeight: 800, letterSpacing: "-0.02em", padding: "14px 36px", borderRadius: 26 }}>{label}</div>
);

const RoundView: React.FC<{ r: Round; i: number; t: number }> = ({ r, i, t }) => {
  const f = s2f(t);
  const inn = i === 0 ? 1 : spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const reveal = interpolate(f, [s2f(T.reveal), s2f(T.reveal + 0.35)], [0, 1], clamp);
  const left = 1 - interpolate(f, [s2f(T.timer), s2f(T.reveal)], [0, 1], clamp);
  const full = ease(f, T.full, T.full + 0.45);
  const tw = 324, th = 560, gap = 20, x0 = (W - 3 * tw - 2 * gap) / 2;
  return (
    <AbsoluteFill>
      {/* The question: two criteria, three paintings, three seconds. */}
      <AbsoluteFill style={{ opacity: 1 - full }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", color: C.mute, fontSize: 36, fontWeight: 600 }}>
          Musée d'Orsay · {i + 1}/3
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 18,
          transform: `scale(${0.8 + 0.2 * inn})`, opacity: inn }}>
          <Chip label={r.row} />
          <div style={{ color: "#fff", fontSize: 44, fontWeight: 800, lineHeight: 1 }}>+</div>
          <Chip label={r.col} />
        </div>
        {r.cards.map((c, j) => {
          const right = j === r.answer;
          const s = right ? 1 + 0.1 * reveal : 1 - 0.08 * reveal;
          const y = (1 - inn) * (120 + j * 40);
          return (
            <div key={c.k} style={{ position: "absolute", left: x0 + j * (tw + gap), top: 720, width: tw, transform: `translateY(${y}px) scale(${s})`, opacity: inn }}>
              <div style={{ width: tw, height: th, borderRadius: 24, overflow: "hidden", outline: right && reveal > 0 ? `8px solid ${C.hint}` : "none",
                filter: right ? "none" : `grayscale(${reveal}) brightness(${1 - 0.5 * reveal})` }}>
                <Img src={art(c.k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ marginTop: 24, textAlign: "center", color: "#fff", fontSize: 60, fontWeight: 900 }}>
                {right && reveal > 0.5 ? "✓" : "ABC"[j]}
              </div>
              {c.why && <div style={{ textAlign: "center", color: C.mute, fontSize: 32, fontWeight: 600, opacity: reveal }}>{c.why}</div>}
            </div>
          );
        })}
        {/* Three seconds to choose. */}
        <div style={{ position: "absolute", left: 240, right: 240, top: 1490, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.15)", opacity: 1 - reveal }}>
          <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 6, background: C.hint }} />
        </div>
      </AbsoluteFill>
      {/* The answer full screen, the camera going into the paint, and what it teaches. */}
      {full > 0 && (
        <AbsoluteFill style={{ opacity: full, overflow: "hidden" }}>
          <Img src={art(r.cards[r.answer].k)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            objectPosition: r.zoom.pos ?? "50% 50%", transformOrigin: r.zoom.origin,
            transform: `scale(${interpolate(f, [s2f(T.full), s2f(LEN)], [1.05, 2.6], { ...clamp, easing: Easing.in(Easing.quad) })})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.8) 82%, rgba(0,0,0,0.85) 100%)" }} />
          <div style={{ position: "absolute", left: 72, right: 72, top: 1150, color: "#fff", fontSize: 54, fontWeight: 800, lineHeight: 1.2,
            letterSpacing: "-0.02em", opacity: ease(f, T.fact, T.fact + 0.3), transform: `translateY(${(1 - ease(f, T.fact, T.fact + 0.3)) * 40}px)` }}>
            {r.fact.join(" ")}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** The end: the whole grid the three rounds came from, the question for the comments, the app in one quiet line. */
const End: React.FC<{ t: number }> = ({ t }) => {
  const f = s2f(t);
  const KS = ["damegant", "mmefrance", "autoportrait", "coqs", "cirque", "arlesienne", "labourage", "bouee", "rhone"];
  const cell = 250, g = 16, x0 = (W - 3 * cell - 2 * g) / 2;
  return (
    <AbsoluteFill style={{ opacity: ease(f, 0, 0.3) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", color: "#fff", fontSize: 76, fontWeight: 900, letterSpacing: "-0.03em" }}>
        T'as fait combien ?
      </div>
      {KS.map((k, i) => {
        const s = spring({ frame: f - 3 - i * 2, fps: FPS, config: { damping: 13, stiffness: 180 } });
        return <div key={k} style={{ position: "absolute", left: x0 + (i % 3) * (cell + g), top: 460 + Math.floor(i / 3) * (cell + g), width: cell, height: cell,
          borderRadius: 22, overflow: "hidden", transform: `scale(${s})` }}>
          <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>;
      })}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1310, textAlign: "center", color: C.mute, fontSize: 40, fontWeight: 600, lineHeight: 1.35,
        opacity: ease(f, 0.8, 1.2) }}>
        Cette grille se joue dans les salles d'Orsay,<br />avec <span style={{ color: "#fff", fontWeight: 800 }}>Animart</span>.
      </div>
    </AbsoluteFill>
  );
};

export const PubQuiz: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const i = Math.floor(s / LEN);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)`, fontFamily: inter }}>
      {i < ROUNDS.length ? <RoundView key={i} r={ROUNDS[i]} i={i} t={s - i * LEN} /> : <End t={s - END} />}
    </AbsoluteFill>
  );
};
