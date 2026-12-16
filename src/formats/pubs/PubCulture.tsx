// « Pubs » format, culture-test version (README.md, same folder), episode 2 of the quiz series, 2026-12-14.
// Same gallery, gold lettering and app as PubQuiz; the clues are culture, not sight: painter, century, story.
// Opens on a paper cut-out skit (the user's pick, 2026-12-16): « Premier date : il l'emmène au Louvre. », a guy and a girl
// (never named: the famous faces only stand for them), cut-outs from one red-carpet video so they always look the same; he says something silly, « Gênant. », then
// « Et toi, t'as le niveau ? » and the three levels. The app's ad (the Détails reels' scan) and the follow come at the end.
// Voice src/episodes/PubCulture.script.json (Gemini « Achird », one take for the whole script); bed Chopin, a riser on each timer.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import { display, poster, sans } from "../../fonts";
import voice from "../../../public/voice/PubCulture.json";
import luiV from "../../../public/voice/PubCultureLui.json";
import elleV from "../../../public/voice/PubCultureElle.json";
import { spring } from "remotion";
import { Phone as ScanPhone } from "../details/app";
import CANA_REEL from "../details/reels/cana.json";
import type { DetailsReel } from "../details/types";

const inter = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
const bodoni = loadBodoni("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily; // the video's type (F5, magazine); the app's screens keep Inter
loadBodoni("italic", { weights: ["500"], subsets: ["latin"] });
export const FPS = 30, W = 1080, H = 1920;

// The app's theme.ts: hunt.grids[2] (plum) and its accent, the grid's cell colour, ink and paper.
const art = (n: string) => staticFile(`art/culture/${n}.jpg`); // 1400 px copies: the 3D wall aliases the full-size scans
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });


// --- The voice drives the edit.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const seg = (id: string) => voice.segments.find((s) => s.id === id)!;
const dur = (id: string) => seg(id).end - seg(id).start;
const word = (id: string, w: string, loose = false) => {
  const x = voice.words.find((v) => v.segment === id && (loose ? norm(v.text).startsWith(norm(w)) : norm(v.text) === norm(w)));
  return (x ? x.start : seg(id).start) - seg(id).start;
};
const TIMER = 3;
const lines: { id: string; at: number }[] = [];
// The skit, in the action (no narrator): his three French references, her three answers, then the stamp and the hook.
type VJ = typeof luiV;
const vseg = (v: VJ, id: string) => v.segments.find((x) => x.id === id)!;
const vdur = (v: VJ, id: string) => vseg(v, id).end - vseg(v, id).start;
const TALK: { v: VJ; file: string; id: string; at: number; who: "lui" | "elle" }[] = [];
let sk = 0.1;
const say = (who: "lui" | "elle", id: string, after: number) => {
  const v = (who === "lui" ? luiV : elleV) as VJ;
  TALK.push({ v, file: `voice/PubCulture${who === "lui" ? "Lui" : "Elle"}.mp3`, id, at: sk, who });
  const at = sk; sk += vdur(v, id) + after; return at;
};
say("lui", "l1", 0.15);
const E1 = say("elle", "e1", 0.3), L2 = say("lui", "l2", 0.25);
say("elle", "e2", 0.3);
const L3 = say("lui", "l3", 0.55); // the pause before « Oh my god. » is the joke
say("elle", "e3", 0.15);
const STAMP = sk, hookAt = STAMP + 0.75, BANDS = hookAt - 0.1;
lines.push({ id: "hook", at: hookAt });
let t0 = hookAt + dur("hook") + 0.25;
type Slot = { start: number; qAt: number; clue2: number; timer: number; reveal: number; check2: number; dim: number; push: number; aAt: number; aDur: number; end: number };
let CTA_AT = 0, CTA_END = 0;
const SLOTS: Slot[] = [1, 2, 3].map((n) => {
  const start = n === 1 ? BANDS : t0, qAt = t0, q = `q${n}`, a = `a${n}`; // the first room is already there at frame 0
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, check2 = reveal, dim = reveal + 0.25, aAt = reveal + 0.05, push = reveal + 0.45; // the answer fills the screen right away (the user: no dead time)
  // At the reveal, at once: both clues checked on every work (✓/✗), the wrong ones dim and the voice names the answer; then it opens.
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.6;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, check2, dim, push, aAt, aDur: dur(a), end: t0 };
});
CTA_AT = t0; // the app, after the last answer
lines.push({ id: "cta", at: CTA_AT });
CTA_END = CTA_AT + dur("cta") + 0.1; // the follow line comes straight after, no gap (the user)
t0 = CTA_END;
const FIN_AT = t0, ASK_AT = FIN_AT; // « Et pour d'autres quiz comme ça, abonne-toi ! »
lines.push({ id: "end", at: ASK_AT });
const FIN_END = ASK_AT + dur("end") + 0.6; // the button's tap, then the loop
const LOOP = 0.9; // back to the first frame
// Captions for the answers only (the questions, the ad and the end already have their words on screen): clauses cut at
// punctuation, short neighbours joined, long ones halved; each stays until the next one starts.
const CAPS: { at: number; end: number; text: string }[] = [];
for (const id of ["a1", "a2", "a3"]) {
  const at = lines.find((l) => l.id === id)!.at - seg(id).start;
  let ws = voice.words.filter((w) => w.segment === id);
  type Wd = (typeof ws)[number];
  const txt = (g: Wd[]) => g.map((x) => x.text).join(" ");
  const clauses: Wd[][] = [[]];
  ws.forEach((w, n) => { clauses[clauses.length - 1].push(w); if (/[.,:;?!…]$/.test(w.text) && n < ws.length - 1) clauses.push([]); });
  const groups: Wd[][] = [];
  for (const c of clauses) {
    const last = groups[groups.length - 1];
    if (last && txt([...last, ...c]).length <= 28) last.push(...c);
    else if (txt(c).length > 34) { const h = Math.ceil(c.length / 2); groups.push(c.slice(0, h), c.slice(h)); }
    else groups.push([...c]);
  }
  groups.forEach((g, n) => {
    const nx = groups[n + 1];
    CAPS.push({ at: at + g[0].start, end: at + (nx ? nx[0].start : g[g.length - 1].end + 0.4), text: txt(g) });
  });
}

const END = FIN_END + LOOP;
export const SECONDS = Math.ceil(END * FPS) / FPS;

// --- The three levels. Each clue fits two of the three paintings; only the answer fits both. Sources in README.md.
type Card = { k: string; r: number; fits: [boolean, boolean]; why?: string; pos?: string }; // pos: the crop on the wall (object-position)
type Round = { level: string; clues: [string, string]; cards: Card[]; answer: number; title: string; artist: string;
  focus?: { x: number; y: number; z: number; word: string } }; // the anecdote's detail, zoomed on when it is said
const P = { radeau: 0.679, sacre: 0.622, diseuse: 0.756, tricheur: 0.726, preteur: 1.053, cana: 0.67,
  "vg-auto": 1.264, rembrandt: 1.282, chambre: 0.793, titien: 1.241, vigee: 1.242, marie: 1.214, benedicite: 1.3 };
const POS: Partial<Record<keyof typeof P, string>> = { preteur: "50% 80%", "vg-auto": "50% 38%", rembrandt: "50% 40%", chambre: "50% 55%",
  titien: "50% 28%", vigee: "50% 33%", marie: "50% 22%", benedicite: "50% 55%" };
const c = (k: keyof typeof P, fits: [boolean, boolean], why?: string): Card => ({ k, r: P[k], fits, why, pos: POS[k] });
// Episode 3's questions (2026-12-16; episode 2's Radeau / Cana / Diseuse are posted). Each wrong one fits one clue only.
const ROUNDS: Round[] = [
  { level: "Niveau 1 : facile", clues: ["Un autoportrait", "Le peintre s'est coupé l'oreille"], answer: 0,
    cards: [c("vg-auto", [true, true]), c("rembrandt", [true, false], "Rembrandt"), c("chambre", [false, true], "Van Gogh, mais sa chambre")],
    title: "Autoportrait", artist: "Vincent van Gogh" },
  { level: "Niveau 2 : moyen", clues: ["Il y a un miroir", "Il y a de l'argent"], answer: 2,
    cards: [c("titien", [true, false], "pas d'argent"), c("tricheur", [false, true], "pas de miroir"), c("preteur", [true, true])],
    title: "Le Prêteur et sa femme", artist: "Quentin Metsys", focus: { x: 0.565, y: 0.835, z: 5, word: "miroir" } },
  { level: "Niveau 3 : difficile", clues: ["Peint par une femme", "Une mère et son enfant"], answer: 1,
    cards: [c("benedicite", [false, true], "Chardin"), c("vigee", [true, true]), c("marie", [true, false], "Vigée Le Brun, mais pas d'enfant")],
    title: "Madame Vigée Le Brun et sa fille", artist: "Élisabeth Vigée Le Brun", focus: { x: 0.43, y: 0.33, z: 5, word: "sourire" } },
];

// --- The hang: three full-width bands under the clues, as in the app (Inter on black, the works edge to edge).
const HEAD = 560, BH = (H - HEAD) / 3; // the clues' band, then one band per candidate
const bandTop = (j: number) => HEAD + j * BH;
// Where the answer sits, whole, on its screen: fitted in W × 1180 around y 800. Its band grows straight into this box.
// The answer's frame, between the title block (above y 360) and the captions (below y 1440): nothing overlaps.
const fit = (r: number) => { const w = Math.min(1000, 980 / r), h = w * r; return { w, h, left: (W - w) / 2, top: 880 - h / 2 }; };

// --- Lettering: the app's type, Inter on black. Things fade in; only the bands and the phone move.
const fade = (t: number, at: number, d = 0.25) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const INK = "#F5F3EF", MUTE = "#A9A6A0", BG = "#151515";
const gilt: React.CSSProperties = { fontFamily: bodoni, fontWeight: 700, color: INK };
const label: React.CSSProperties = { fontFamily: bodoni, fontStyle: "italic", fontWeight: 500, color: MUTE };
const shade = "0 4px 28px rgba(0,0,0,0.55)"; // keeps white type legible over a painting

// --- Shared pieces of the end screens.
/** The three levels as pills, all video long: done ones filled with a check, the current one outlined. */
const LEVELS = ["Facile", "Moyen", "Difficile"];
const Tracker: React.FC<{ done: number; on: number; o?: number; top?: number }> = ({ done, on, o = 1, top = 176 }) => (
  <div style={{ position: "absolute", left: 70, top, display: "flex", gap: 14, opacity: o }}>
    {LEVELS.map((l, n) => {
      const isDone = n < done, isOn = n === on;
      return (
        <div key={l} style={{ ...label, fontSize: 34, lineHeight: 1, padding: "10px 22px", borderRadius: 30,
          background: isDone ? INK : "transparent", color: isDone ? BG : isOn ? INK : "#8A8780", border: `3px solid ${isDone || isOn ? INK : "#5A5853"}` }}>
          {l}{isDone ? " ✓" : ""}</div>
      );
    })}
  </div>
);


/** A check or a cross, drawn. */
const Mark: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={ok ? "#7DDB8A" : "#FF6B5E"} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    {ok ? <path d="M4 12.5l5 5L20 6.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
  </svg>
);

// --- A level: the clues on top, the three works in bands, the timer; the wrong ones dim and say why, the answer fills the screen.
const RoomView: React.FC<{ i: number; t: number; hook?: boolean }> = ({ i, t, hook }) => {
  const S = SLOTS[i], r = ROUNDS[i];
  const reveal = ease(t, S.dim, S.dim + 0.5), over = ease(t, S.reveal - 0.2, S.reveal + 0.1);
  const hl = (_n: number) => 1;
  const dims = r.cards.map((_, j) => (j === r.answer ? 0 : reveal));
  const grow = ease(t, S.push, S.push + 0.85); // the answer's band opens to the whole screen
  const ask = 1 - ease(t, S.push, S.push + 0.45);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  const head = hook ? 1 : fade(t, S.qAt - 0.1);
  return (
    <AbsoluteFill style={{ background: BG, isolation: "isolate" }}>
      {r.cards.map((cd, j) => {
        const isA = j === r.answer, inn = ease(t, S.start + j * 0.1, S.start + j * 0.1 + 0.55);
        const to = fit(cd.r), g = isA ? grow : 0;
        const left = to.left * g, top = bandTop(j) + (to.top - bandTop(j)) * g, w = W + (to.w - W) * g, h = BH + (to.h - BH) * g;
        return (
          <div key={cd.k} style={{ position: "absolute", left, width: w, top, height: h, overflow: "hidden", zIndex: isA ? 2 : 1,
            transform: `translateX(${(1 - inn) * W}px)`, opacity: isA ? 1 : 1 - grow, borderTop: `${6 * (1 - g)}px solid ${BG}`, boxSizing: "border-box" }}>
            <Img src={art(cd.k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: cd.pos, display: "block",
              filter: dims[j] ? `grayscale(${dims[j]}) brightness(${1 - 0.65 * dims[j]})` : undefined }} />
            {isA && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 ${12 * ease(t, S.reveal - 0.05, S.reveal + 0.15) * (1 - g)}px #7DDB8A` }} />}
            <div style={{ ...gilt, position: "absolute", left: 44, top: 18, fontSize: 150, lineHeight: 1, textShadow: shade,
              opacity: ease(t, S.timer - 0.5, S.timer) * (1 - 0.6 * dims[j]) * ask }}>{"ABC"[j]}</div>
            <div style={{ position: "absolute", left: 40, top: 186, display: "flex", gap: 16, opacity: ask }}>
              {cd.fits.map((ok, n) => (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, height: 76, padding: "0 22px", borderRadius: 38, background: "rgba(10,10,10,0.72)",
                  opacity: ease(t, S.reveal + j * 0.06, S.reveal + j * 0.06 + 0.25), transform: `scale(${0.7 + 0.3 * ease(t, S.reveal + j * 0.06, S.reveal + j * 0.06 + 0.25)})` }}>
                  <span style={{ ...label, color: INK, fontSize: 40 }}>{n + 1}</span>
                  <Mark ok={ok} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, background: BG, opacity: ask }}>
        <Tracker done={i + (grow > 0.5 ? 1 : 0)} on={i} o={head} />
        <div style={{ ...gilt, position: "absolute", right: 70, top: 168, fontSize: 64, lineHeight: 1, fontVariantNumeric: "tabular-nums",
          opacity: fade(t, S.timer - 0.3, 0.4) * (1 - over) }}>{count}</div>
        <div style={{ position: "absolute", left: 70, right: 70, top: 258, display: "flex", flexDirection: "column", gap: 18 }}>
        {r.clues.map((cl, n) => (
          <div key={n} style={{ opacity: fade(t, n ? S.clue2 : S.qAt + 0.25, 0.4) * hl(n) }}>
            <div style={{ ...label, fontSize: 34 }}>Indice {n + 1} :</div>
            <div style={{ ...gilt, fontSize: 56, lineHeight: 1.05, marginTop: 2 }}>{cl}</div>
          </div>
        ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: HEAD - 10, height: 10, opacity: fade(t, S.timer - 0.3, 0.4) * (1 - over) }}>
          <div style={{ width: `${left * 100}%`, height: "100%", background: INK }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- The hook, in the clues' band over the first level's works: the promise, then the first level takes its place.
// The first frame is the game itself: the levels, the rule, the three works; the clues take the rule's place.
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - ease(t, SLOTS[0].qAt - 0.1, SLOTS[0].qAt + 0.2);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD - 10, background: BG }}>
      <Tracker done={0} on={0} />
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 262, fontSize: 76, lineHeight: 1.02, opacity: o }}>Et toi, t'as<br />le niveau ?</div>
      <div style={{ ...label, color: INK, position: "absolute", left: 70, right: 70, top: 430, fontSize: 44, lineHeight: 1.1, opacity: o * fade(t, hookAt + word("hook", "chaque", true) - 0.3, 0.35) }}>
        Un seul tableau colle aux deux indices.</div>
    </div>
  );
};

// --- The skit, in paper cut-outs (bible/vox.md): photos cut from one red-carpet video, held poses on a 12 fps clock,
// pieces that pop and settle, his line typed on yellow tape word by word, a red stamp on « Gênant. ».
const cel = (n: string) => staticFile(`art/culture/celeb/${n}.png`);
const pop = (t: number, at: number) => { // 12 drawings a second: 0 → 1.18 → 0.97 → 1
  const q = Math.floor((t - at) * 12);
  return q < 0 ? 0 : ([0.35, 0.8, 1.18, 1.06, 0.97][q] ?? 1);
};
/** When a word of his first line starts, from the line's start. */
const lw = (w: string) => luiV.words.find((x) => x.segment === "l1" && norm(x.text).startsWith(norm(w)))!.start;
const Heart: React.FC<{ x: number; y: number; s: number; t: number; at: number; r: number }> = ({ x, y, s, t, at, r }) => {
  const k = pop(t, at), up = Math.floor(Math.max(0, t - at) * 12) / 12 * 18; // floats up in held steps
  return k ? <svg viewBox="-12 -12 124 112" style={{ position: "absolute", left: x - s / 2, top: y - s / 2 - up, width: s, height: s,
    transform: `scale(${k}) rotate(${r}deg)`, overflow: "visible" }}>
    <path d="M50 88 C10 60 0 40 0 24 C0 8 14 0 26 0 C38 0 46 8 50 16 C54 8 62 0 74 0 C86 0 100 8 100 24 C100 40 90 60 50 88 Z"
      fill="#E0322B" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" /></svg> : null;
};
const skitSfx = () => [ // a function: vw is defined further down
  { at: 0.1 + lw("tête") - 0.05, file: "sfx/accents/pencil-2.wav", v: 0.35 }, // the circle drawn round the missing head
  { at: 0.1 + lw("Marie"), file: "sfx/sticker/pop-low.wav", v: 0.35 }, // Marie-Antoinette's portrait
  { at: 0.1 + lw("très") + 0.2, file: "sfx/sticker/pop.wav", v: 0.3 }, // the beret lands
  { at: E1, file: "sfx/sticker/pop.wav", v: 0.3 }, // her hearts
  { at: L2 - 0.12, file: "sfx/accents/swish-1.wav", v: 0.3 },
  { at: vw(2, "Baker"), file: "sfx/sticker/slap.wav", v: 0.4 }, // Joséphine Baker pasted into the Sacre
  { at: vw(3, "couronne") - 0.05, file: "sfx/accents/pencil-3.wav", v: 0.35 }, // the circle round the crown
  { at: vw(4, "Léonard"), file: "sfx/sticker/pop-low.wav", v: 0.35 }, // Léonard's portrait
  { at: vw(4, "Caprio") + 0.2, file: "sfx/sticker/ding.wav", v: 0.3 }, // the sunglasses land
  { at: PAUSE, file: "sfx/accents/swish-2.wav", v: 0.35 }, // the crash zoom on her face
  { at: L3 - 0.12, file: "sfx/accents/swish-3.wav", v: 0.3 },
  { at: STAMP - 0.03, file: "sfx/accents/thud.wav", v: 0.55 }, // a real paper thud (the user: the old stamp sound read as AI)
];
const Cover: React.FC<{ src: string; r: number; z: number }> = ({ src, r, z }) => { // a photo filling the frame (r = w / h)
  const h = Math.max(H, W / r), w = h * r;
  return <Img src={src} style={{ position: "absolute", left: (W - w) / 2, top: (H - h) / 2, width: w, height: h, transform: `scale(${z})` }} />;
};
/** A line of dialogue on tape, word by word as it is said: his on yellow, hers on white (bible/vox.md §7: no lip sync). */
const Tape: React.FC<{ t: number; n: number; style: React.CSSProperties }> = ({ t, n, style }) => {
  const x = TALK[n], sg = vseg(x.v, x.id), ws = x.v.words.filter((w) => w.segment === x.id);
  const shown = ws.filter((w) => t >= x.at + w.start - sg.start - 0.05).map((w) => w.text).join(" ");
  if (!shown) return null;
  const lui = x.who === "lui";
  return (
    <div style={{ position: "absolute", transform: `rotate(${lui ? -2 : 1.5}deg)`, ...style }}>
      <span style={{ fontFamily: lui ? display : sans, fontWeight: lui ? 900 : 800, fontSize: lui ? 60 : 52, lineHeight: 1.4, color: "#141414",
        background: lui ? "#F5D63D" : "#FFFFFF", padding: "4px 16px", boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{shown}</span>
    </div>
  );
};
/** A cut-out walking in from the left in held steps (12 drawings a second, a small hop per step), stopping at x. */
const walkIn = (t: number, from: number, at: number, d: number, x: number) => {
  const q = Math.floor((t - at) * 12) / 12, k = Math.min(1, Math.max(0, q / d));
  return { left: from + (x - from) * k, top: k < 1 ? -Math.abs(Math.sin(q * 12 * Math.PI / 3)) * 14 : 0 };
};
/** The cut-outs: image size and who they are. */
const CUT = {
  "kj-look": { iw: 721, ih: 1342, who: "elle" },
  "kj-side": { iw: 621, ih: 1747, who: "elle" },
  "tc-walk": { iw: 659, ih: 1233, who: "lui" },
  "tc-close": { iw: 474, ih: 835, who: "lui" },
  "tc-proud": { iw: 652, ih: 1180, who: "lui" },
} as const;
/** The talking pose at t: 0 = still, else one of three held poses, changing on a 12 fps clock while a word is said. */
const mouthAt = (t: number, who: "lui" | "elle") => {
  for (const x of TALK) {
    if (x.who !== who) continue;
    const s0 = x.at - vseg(x.v, x.id).start;
    for (const w of x.v.words) if (w.segment === x.id && t >= s0 + w.start - 0.02 && t < s0 + Math.max(w.end, w.start + 0.12)) {
      const q = Math.floor(t * 12); return [2, 3, 1, 2, 1, 3, 2][(q * 5 + w.text.length) % 7];
    }
  }
  return 0;
};
/** A cut-out that bobs in held steps on each word it says (the user found drawn mouths ugly). */
const Cut: React.FC<{ n: keyof typeof CUT; t: number; left: number; top: number; height: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ n, t, left, top, height, style, children }) => {
  const c = CUT[n], s = height / c.ih;
  return (
    <div style={{ position: "absolute", left, top, height, width: c.iw * s, ...style }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%",
        transform: ["none", "none", "translateY(-9px) rotate(-1.2deg)", "translateY(-4px) rotate(0.8deg)"][mouthAt(t, c.who)] }}>
        <Img src={cel(n)} style={{ position: "absolute", left: 0, top: 0, height }} />
        {children}
      </div>
    </div>
  );
};
/** When word w of skit line n is said, in seconds from the start of the video. */
const vw = (n: number, w: string) => {
  const x = TALK[n], ww = x.v.words.find((v) => v.segment === x.id && norm(v.text).startsWith(norm(w)))!;
  return x.at + ww.start - vseg(x.v, x.id).start;
};
const prop = (n: string) => staticFile(`art/culture/props/${n}.png`);
/** A paper prop that pops in at `at` (or drops from above with `drop`), on the 12 fps clock. */
const Prop: React.FC<{ n: string; t: number; at: number; x: number; y: number; w: number; r?: number; drop?: boolean }> = ({ n, t, at, x, y, w, r = 0, drop }) => {
  if (t < at) return null;
  const q = Math.floor((t - at) * 12) / 12, fall = drop ? Math.max(0, 1 - q / 0.25) * 320 : 0;
  const k = drop ? (fall > 0 ? 1 : [1, 1.08, 0.96, 1][Math.floor((q - 0.25) * 12)] ?? 1) : pop(t, at);
  return <Img src={prop(n)} style={{ position: "absolute", left: x, top: y - fall, width: w, transform: `scale(${k}) rotate(${r}deg)` }} />;
};
/** A sweat drop, sliding down in held steps. */
const Drop: React.FC<{ t: number; at: number; x: number; y: number; s: number }> = ({ t, at, x, y, s }) => {
  if (t < at) return null;
  const q = Math.floor((t - at) * 12) / 12;
  return (
    <svg viewBox="0 0 100 140" style={{ position: "absolute", left: x, top: y + q * 26, width: s, height: s * 1.4, transform: `scale(${pop(t, at)})`, overflow: "visible" }}>
      <path d="M50 4 C58 30 92 68 92 96 A42 42 0 0 1 8 96 C8 68 42 30 50 4 Z" fill="#8ED3F2" stroke="#F2ECDF" strokeWidth={8} strokeLinejoin="round" />
      <path d="M30 92 C30 80 36 72 42 66" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" fill="none" />
    </svg>
  );
};
/** A red circle drawn by hand round (x, y), in held steps. */
const Ring: React.FC<{ t: number; at: number; x: number; y: number; rx: number; ry: number }> = ({ t, at, x, y, rx, ry }) => {
  const d = Math.min(1, Math.max(0, Math.floor((t - at) * 12) / 12 / 0.33)), L = 2 * Math.PI * Math.max(rx, ry) * 1.05;
  return d > 0 ? (
    <svg style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "visible" }}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#E0322B" strokeWidth={10} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - d)} transform={`rotate(-10 ${x} ${y})`} /></svg>) : null;
};
const T2 = L2 - 0.12, T3 = L3 - 0.12, SLIDE = 0.25; // the next photo slides in over the last, like paper pushed by hand
const PAUSE = L3 + vdur(luiV as VJ, "l3") + 0.08; // his last word: the crash zoom on her face
const ZOOM = 2.3, FACE = { x: 295, y: 780 }, AIM = { x: 540, y: 860 }; // her face in the gallery shot, and where the zoom puts it
const Shot1: React.FC<{ t: number }> = ({ t }) => { // the Victoire de Samothrace: he walks in and explains it
  const w = walkIn(t, 250, -0.2, 1.1, 470), q = Math.floor(t * 12) / 12;
  const sway = Math.floor(q * 2) % 2 ? 1.2 : -1.2; // she sways on her feet, two drawings a second
  const hop = [-22, -36, -12, 0][Math.floor((t - E1) * 12)] ?? 0; // a little hop on « Wow… »
  const tilt = t >= vw(0, "comme") ? -4 : 0; // he lifts his chin on « Marie-Antoinette »
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Cover src={staticFile("art/culture/bg-victoire.jpg")} r={1920 / 2549} z={1.03 + 0.03 * t / 4} />
      <Ring t={t} at={vw(0, "tête") - 0.05} x={535} y={262} rx={112} ry={92} />
      <Prop n="marie-ant" t={t} at={vw(0, "Marie")} x={770} y={60} w={260} r={6} />
      <Cut n="kj-look" t={t} left={-60} top={bot(1250)} height={1250} style={{
        transform: `translateY(${hop}px) rotate(${sway}deg)`, transformOrigin: "50% 100%" }} />
      <Cut n="tc-walk" t={t} left={w.left} top={bot(1300) + w.top} height={1300} style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}>
        <Prop n="baguette" t={t} at={vw(0, "français")} x={40} y={470} w={460} r={-24} />
        <Prop n="beret" t={t} at={vw(0, "très")} x={250} y={-22} w={210} r={12} drop />
      </Cut>
      <Heart t={t} at={E1} x={95} y={830} s={115} r={-14} />
      <Heart t={t} at={E1 + 0.17} x={450} y={790} s={90} r={12} />
      <Heart t={t} at={E1 + 0.33} x={130} y={705} s={72} r={-4} />
      <Tape t={t} n={0} style={{ left: 60, right: 60, top: 380 }} />
      <Tape t={t} n={1} style={{ left: 60, right: 300, top: 1380 }} />
    </AbsoluteFill>
  );
};
const Shot2: React.FC<{ t: number }> = ({ t }) => { // the Sacre, framed on Napoléon holding the crown over Joséphine so the joke reads
  const z = 1 + 0.04 * (t - L2) / 4, pw = 3600 * z, ph = pw * (870 / 1400), WH = 820;
  return (
    <AbsoluteFill style={{ background: "#2A2622" }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 70, height: WH, overflow: "hidden", border: "12px solid #8C7650", boxSizing: "border-box" }}>
        <Img src={art("sacre")} style={{ position: "absolute", width: pw, height: ph, left: (W - 60) / 2 - 0.53 * pw, top: WH / 2 - 0.64 * ph }} />
        <Prop n="baker" t={t} at={vw(2, "Baker")} x={BAKER.x} y={BAKER.y} w={BAKER.w} r={-4} />
      </div>
      <Ring t={t} at={vw(3, "couronne") - 0.05} x={CROWN.x} y={CROWN.y} rx={95} ry={72} />
      <Cut n="kj-side" t={t} left={-90} top={bot(960)} height={960} />
      <Cut n="tc-close" t={t} left={470} top={bot(820)} height={820} style={{ transformOrigin: "50% 100%", transform: `scale(${pop(t, T2) || 0})` }} />
      <Tape t={t} n={2} style={{ left: 300, right: 40, top: 905 }} />
      <Tape t={t} n={3} style={{ left: 40, right: 420, top: 1500 }} />
    </AbsoluteFill>
  );
};
const BAKER = { x: 250, y: 560, w: 250 }, CROWN = { x: 717, y: 343 };
const Shot3: React.FC<{ t: number }> = ({ t }) => { // the Grande Galerie: Léonard de Caprio, the pause, a crash zoom on her face, « Oh my god. », the stamp
  const zoom = t >= PAUSE ? ZOOM : 1 + 0.03 * (t - L3) / 3;
  const ox = t >= PAUSE ? (ZOOM * FACE.x - AIM.x) / (ZOOM - 1) : 0.62 * W, oy = t >= PAUSE ? (ZOOM * FACE.y - AIM.y) / (ZOOM - 1) : 0.45 * H;
  const stamp = pop(t, STAMP - 0.04);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px` }}>
        <Cover src={staticFile("art/culture/bg-galerie.jpg")} r={1} z={1.02} />
        <Cut n="kj-side" t={t} left={-70} top={bot(1330)} height={1330}>
          <Drop t={t} at={STAMP - 0.04} x={SWEAT.x} y={SWEAT.y} s={52} />
        </Cut>
        <Cut n="tc-proud" t={t} left={400} top={bot(1260)} height={1260} style={{ transformOrigin: "50% 100%", transform: `scale(${pop(t, T3) || 0})` }} />
      </AbsoluteFill>
      {t < PAUSE && <>
        <Prop n="leonard" t={t} at={vw(4, "Léonard")} x={50} y={40} w={300} r={-5} />
        <Prop n="lunettes" t={t} at={vw(4, "Caprio")} x={LEO.x} y={LEO.y} w={180} r={-5} drop />
        <Tape t={t} n={4} style={{ left: 330, right: 50, top: 380 }} />
      </>}
      <Tape t={t} n={5} style={{ left: 60, right: 500, top: 1230 }} />
      {stamp > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 380, textAlign: "center", transform: `scale(${stamp}) rotate(-3deg)` }}>
        <span style={{ fontFamily: poster, fontSize: 130, color: "#fff", background: "#E0322B", padding: "0 30px" }}>GÊNANT.</span></div>}
    </AbsoluteFill>
  );
};
const SWEAT = { x: 345, y: 92 }, LEO = { x: 150, y: 168 };
const bot = (h: number) => 1920 - h;
const Skit: React.FC<{ t: number }> = ({ t }) => {
  const out = 1 - ease(t, BANDS, BANDS + 0.45);
  const slid = (at: number) => { const q = Math.floor((t - at) * 12) / 12; return Math.max(0, 1 - q / SLIDE); };
  const over = (k: number, el: React.ReactNode) => (
    <AbsoluteFill style={{ transform: `translateX(${k * W}px) rotate(${k * 3}deg)`, transformOrigin: "0% 100%", boxShadow: k ? "-16px 0 30px rgba(0,0,0,0.45)" : undefined,
      borderLeft: k ? "8px solid #F2ECDF" : undefined }}>{el}</AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {t < T2 + SLIDE && <Shot1 t={t} />}
      {t >= T2 && t < T3 + SLIDE && over(slid(T2), <Shot2 t={t} />)}
      {t >= T3 && over(slid(T3), <Shot3 t={t} />)}
    </AbsoluteFill>
  );
};


// --- During each timer, the couple peeks in at the bottom: he taps a wrong work with a long paper arm (« c'est ça ! »), she shakes her head.
const WRONG = [2, 0, 2]; // the work he is sure of, a wrong one each time
const SHOULDER = { x: 850, y: 1790 }, HW = 250, HH = HW * 470 / 729; // the hand: a pointing hand with a lace cuff (Met, CC0)
const Duo: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], a = S.timer - 0.15, b = S.reveal;
  if (t < a || t > b + 0.4) return null;
  const q = (x: number) => Math.floor(x * 12) / 12;
  const up = Math.min(1, q(t - a) / 0.25) * (1 - Math.min(1, Math.max(0, q(t - b) / 0.25))); // up from below, down at the reveal
  const ty = bandTop(WRONG[i]) + BH * 0.45, tx = 520;
  const dx = tx - SHOULDER.x, dy = ty - SHOULDER.y, dist = Math.hypot(dx, dy), rot = Math.atan2(dy, dx) * 180 / Math.PI - 180;
  const reach = Math.min(1, Math.max(0, q(t - a - 0.3) / 0.25)), tap = [0, 18, 18, 0][Math.floor((t - a) * 12) % 4];
  const L = Math.max(HW, (dist - 20) * reach + (reach === 1 ? tap : 0));
  const shake = t > a + 0.6 ? [-7, 7][Math.floor((t - a) * 6) % 2] : 0;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - up) * 520}px)`, zIndex: 3 }}>
      <div style={{ position: "absolute", left: SHOULDER.x, top: SHOULDER.y, transform: `rotate(${rot}deg)`, transformOrigin: "0 0" }}>
        <div style={{ position: "absolute", left: -(L - HW * 0.88), top: -34, width: L - HW * 0.88, height: 68, background: "#161316",
          border: "6px solid #F2ECDF", borderRadius: 12, boxSizing: "border-box" }} />
        <Img src={prop("main")} style={{ position: "absolute", left: -L, top: -HH * 0.45, width: HW }} />
      </div>
      <Img src={cel("tc-close")} style={{ position: "absolute", left: 770, top: 1440, height: 700 }} />
      <Img src={cel("kj-look")} style={{ position: "absolute", left: -170, top: 1650, height: 900, transformOrigin: "300px 120px", transform: `rotate(${shake}deg)` }} />
    </AbsoluteFill>
  );
};

// --- The answer, full screen: the whole painting with its title, then a zoom on the detail the anecdote talks about.
const Reveal: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], cd = r.cards[r.answer], f = r.focus, box = fit(cd.r);
  const drift = 1 + 0.05 * interpolate(t, [S.push + 0.9, S.end], [0, 1], clamp);
  const at = f ? S.aAt + word(`a${i + 1}`, f.word, true) - 0.2 : 1e6;
  const k = ease(t, at, at + 1.2); // the detail, zoomed inside the frame; the title stays
  const z = drift * (1 + ((f?.z ?? 1) - 1) * k), pw = box.w * z, ph = box.h * z;
  const fx = f ? f.x : 0.5, fy = f ? f.y : 0.5;
  const left = Math.min(0, Math.max(box.w - pw, (box.w - pw) / 2 - (fx - 0.5) * pw * k));
  const top = Math.min(0, Math.max(box.h - ph, (box.h - ph) / 2 - (fy - 0.5) * ph * k));
  return (
    <AbsoluteFill style={{ opacity: ease(t, S.push + 0.55, S.push + 0.9) * (1 - ease(t, S.end - 0.45, S.end)), background: BG }}>
      <div style={{ position: "absolute", left: box.left, top: box.top, width: box.w, height: box.h, overflow: "hidden" }}>
        <Img src={art(cd.k)} style={{ position: "absolute", left, top, width: pw, height: ph }} />
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, bottom: H - box.top + 26, display: "flex", flexDirection: "column", gap: 6, opacity: fade(t, S.push + 0.4, 0.3) }}>
        <div style={{ ...gilt, fontSize: 56, lineHeight: 1.05, textWrap: "balance" }}>{r.title}</div>
        <div style={{ ...label, fontSize: 42, lineHeight: 1.1 }}>{r.artist}</div>
      </div>
    </AbsoluteFill>
  );
};

// --- The app, between levels 2 and 3, as in the Détails reels (details/app.tsx, from the app's code): a phone rises in
// front of the Noces de Cana, recognises it, its story slides up; then the waitlist button. The hourglass counts to level 3.
const CANA = CANA_REEL as unknown as DetailsReel;
const CTA = { scan: word("cta", "scannes", true), tell: word("cta", "raconte", true), join: word("cta", "inscris", true) };
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT, f = Math.round(r * FPS);
  const recog = s2f(CTA.scan) + 4, open = s2f(CTA.tell), btn = s2f(CTA.join);
  const inn = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 110 } });
  const buzz = f >= recog && f < recog + 9 ? Math.sin((f - recog) * 2.6) * 7 : 0;
  const cta = spring({ frame: f - btn, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const line1 = interpolate(f, [4, 10, open - 5, open], [0, 1, 1, 0], clamp), line2 = interpolate(f, [open, open + 6], [0, 1], clamp);
  const txt: React.CSSProperties = { ...gilt, position: "absolute", left: 70, right: 70, top: 330, fontSize: 64, lineHeight: 1.05 };
  const iw = H * (CANA.imageSize[0] / CANA.imageSize[1]); // the painting full height, behind
  return (
    <AbsoluteFill style={{ background: BG, opacity: ease(r, 0, 0.3) * (1 - ease(t, CTA_END - 0.12, CTA_END + 0.05)) }}>
      <Img src={staticFile(CANA.image)} style={{ position: "absolute", top: 0, height: H, width: iw, left: (W - iw) / 2, transform: `scale(${1.05 + 0.03 * r / 6})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.75) 100%)" }} />
      <div style={{ ...txt, opacity: line1 }}>Au musée, scanne un tableau…</div>
      <div style={{ ...txt, opacity: line2 }}>…et Animart te raconte son histoire.</div>
      <div style={{ position: "absolute", left: (W - 470 * 0.86) / 2, top: 560, transformOrigin: "top left",
        transform: `translate(${buzz}px, ${(1 - inn) * 1400}px) scale(0.86) rotate(${(1 - inn) * 8 - 1.5}deg)` }}>
        <ScanPhone r={CANA} img={staticFile(CANA.image)} f={f} recog={recog} open={open} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, display: "flex", justifyContent: "center", opacity: cta, transform: `translateY(${(1 - cta) * 60}px)` }}>
        <div style={{ background: "#fff", color: "#111", fontFamily: inter, fontSize: 38, fontWeight: 600, padding: "26px 52px", borderRadius: 999, letterSpacing: "-0.015em" }}>Rejoins la waitlist · lien en bio</div>
      </div>
    </AbsoluteFill>
  );
};
// The ad's sounds, as in the Détails reels: the phone's swish, the scanner's ping, the button.
const CTA_SFX = () => [
  { at: CTA_AT, file: "sfx/accents/swish-4.wav", v: 0.35 },
  { at: CTA_AT + (s2f(CTA.scan) + 4) / FPS, file: "sfx/story/scan-ping.wav", v: 0.45 },
  { at: CTA_AT + word("cta", "inscris", true), file: "sfx/story/reel.wav", v: 0.35 },
];

// --- The end: « t'es allé jusqu'à quel niveau ? » over the three answers, then back to the first frame.
const Fin: React.FC<{ t: number }> = ({ t }) => {
  const r = t - FIN_AT, k = ease(t, FIN_END, END);
  const tw = 300, th = 300 * 0.66, gap = 24; // the three answers in a row
  const btn = spring({ frame: Math.round((t - ASK_AT) * FPS), fps: FPS, config: { damping: 13, stiffness: 150 } });
  const tapAt = ASK_AT + word("end", "abonne", true), tapped = t >= tapAt;
  const press = 1 - 0.08 * interpolate(t, [tapAt - 0.12, tapAt, tapAt + 0.12], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      {k > 0 && <Skit t={0} />}
      <AbsoluteFill style={{ opacity: ease(r, -0.12, 0.05) * (1 - k), background: BG }}>
        <Tracker done={3} on={-1} />
        {ROUNDS.map((rd, n) => {
          const cd = rd.cards[rd.answer], x = 540 - 1.5 * tw - gap + n * (tw + gap);
          return <Img key={n} src={art(cd.k)} style={{ position: "absolute", left: x, top: 420, width: tw, height: th, objectFit: "cover", opacity: fade(r, 0.05 + n * 0.1, 0.3) }} />;
        })}
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 730, fontSize: 92, lineHeight: 1.02, opacity: fade(r, 0.05, 0.3) }}>
          D'autres quiz comme ça ?</div>
        <div style={{ position: "absolute", left: 70, top: 1070, opacity: btn, transform: `translateY(${(1 - btn) * 50}px) scale(${press})`, transformOrigin: "left center" }}>
          <div style={{ fontFamily: inter, fontSize: 44, fontWeight: 600, padding: "26px 52px", borderRadius: 999,
            background: tapped ? "transparent" : INK, color: tapped ? INK : BG, border: `3px solid ${INK}` }}>{tapped ? "Abonné ✓" : "+ Abonne-toi"}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The answer's words, low on the screen, just above the account name. */
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.at - 0.05 && t < x.end);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 380, textAlign: "center" }}>
      <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 50, lineHeight: 1.45, color: "#141414", background: "#F2ECDF", padding: "4px 16px",
        boxShadow: "0 3px 10px rgba(0,0,0,0.35)", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{c.text}</span>
    </div>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

const music = (t: number) => {
  let v = 0.12 * (1 - 0.55 * (1 - ease(t, BANDS - 0.2, BANDS + 0.3))); // softer under the skit's voices
  v *= 1 - ease(t, L3 + vdur(luiV as VJ, "l3"), L3 + vdur(luiV as VJ, "l3") + 0.08) * (1 - ease(t, STAMP, STAMP + 0.3)); // cut for the awkward pause
  for (const S of SLOTS) v *= 1 - 0.7 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.4)); // the riser takes over
  return v * ease(t, 0, 0.2) * (1 - ease(t, END - 0.8, END));
};

export const PubCulture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const inCta = t >= CTA_AT && t < CTA_END, fin = t >= FIN_AT;
  const i = inCta || fin ? -1 : SLOTS.findIndex((S) => t < S.end);
  const S = SLOTS[i];
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: inter }}>
      {i >= 0 ? (
        <>
          {t < S.push + 0.95 && <RoomView i={i} t={t} hook={i === 0 && t < S.qAt} />}
          <Duo i={i} t={t} />
          {t >= S.push + 0.3 && <Reveal i={i} t={t} />}
          {i === 0 && <Hook t={t} />}
          {i === 0 && t < BANDS + 0.5 && <Skit t={t} />}
        </>
      ) : inCta ? <Cta t={t} /> : <Fin t={t} />}
      <Caption t={t} />

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubCulture.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      {TALK.map((x, k) => (
        <Sequence key={`t${k}`} from={s2f(x.at)} durationInFrames={s2f(vdur(x.v, x.id)) + 6} layout="none">
          <Audio src={staticFile(x.file)} trimBefore={s2f(vseg(x.v, x.id).start)} />
        </Sequence>
      ))}
      {skitSfx().map((x, k) => <Sfx key={`s${k}`} at={x.at} file={x.file} volume={x.v} len={0.8} />)}
      {CTA_SFX().map((x, k) => <Sfx key={`c${k}`} at={x.at} file={x.file} volume={x.v} len={1} />)}
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.5} len={0.1} />)}
          <Sfx at={S.timer} file="sfx/app/suspense.wav" volume={0.35} len={TIMER} />
          <Sfx at={S.reveal} file="sfx/app/correct.wav" volume={0.5} len={0.6} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
