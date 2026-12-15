// « Pubs » format, culture-test version (README.md, same folder), episode 2 of the quiz series, 2026-12-14.
// Same gallery, gold lettering and app as PubQuiz; the clues are culture, not sight: painter, century, story.
// Three levels from easy to hard; the app (the Détails reels' scan) comes between levels 2 and 3, the end asks to follow.
// Hook: « Trois questions pour tester ta culture de l'art. » then the rule. The answers are captioned for muted viewers.
// Voice src/episodes/PubCulture.script.json (Gemini « Achird », one take for the whole script); bed Chopin, a riser on each timer.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import voice from "../../../public/voice/PubCulture.json";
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
const hookAt = 0.15;
lines.push({ id: "hook", at: hookAt });
let t0 = hookAt + dur("hook") + 0.25;
type Slot = { start: number; qAt: number; clue2: number; timer: number; reveal: number; check2: number; dim: number; push: number; aAt: number; aDur: number; end: number };
let CTA_AT = 0, CTA_END = 0;
const SLOTS: Slot[] = [1, 2, 3].map((n) => {
  if (n === 3) {
    CTA_AT = t0;
    lines.push({ id: "cta", at: CTA_AT });
    CTA_END = CTA_AT + dur("cta") + 1.4; // time to read the waitlist line
    t0 = CTA_END;
  }
  const start = n === 1 ? -100 : t0, qAt = t0, q = `q${n}`, a = `a${n}`; // the first room is already there at frame 0
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, check2 = reveal, dim = reveal + 0.25, aAt = reveal + 0.05, push = reveal + 1.5;
  // At the reveal, at once: both clues checked on every work (✓/✗), the wrong ones dim and the voice names the answer; then it opens.
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.6;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, check2, dim, push, aAt, aDur: dur(a), end: t0 };
});
const FIN_AT = t0, ASK_AT = FIN_AT + 0.15; // « T'es allé jusqu'à quel niveau ? Dis-moi en commentaire. »
lines.push({ id: "end", at: ASK_AT });
const FIN_END = ASK_AT + dur("end") + 0.8; // the button's tap, then the loop
const LOOP = 0.9; // back to the first frame
// Captions for the answers only (the questions, the ad and the end already have their words on screen): clauses cut at
// punctuation, short neighbours joined, long ones halved; each stays until the next one starts.
const CAPS: { at: number; end: number; text: string }[] = [];
for (const id of ["a1", "a2", "a3"]) {
  const at = lines.find((l) => l.id === id)!.at - seg(id).start, ws = voice.words.filter((w) => w.segment === id);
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
const P = { joconde: 1.493, radeau: 0.679, sacre: 0.622, diseuse: 0.756, tricheur: 0.726, dentelliere: 1.253, cana: 0.67,
  arcadie: 0.713, preteur: 1.053, alger: 0.777, eylau: 0.663, jaffa: 0.724, barque: 0.748, croises: 0.811, mortvierge: 1.51, greco: 1.533 };
const POS: Partial<Record<keyof typeof P, string>> = { joconde: "50% 22%", dentelliere: "50% 35%", preteur: "50% 40%", mortvierge: "50% 68%", greco: "50% 12%" };
const c = (k: keyof typeof P, fits: [boolean, boolean], why?: string): Card => ({ k, r: P[k], fits, why, pos: POS[k] });
// Knowledge clues, no dates. Each wrong one fits (or seems to fit) one clue only, so the viewer doubts; harder each level.
const ROUNDS: Round[] = [
  { level: "Niveau 1 : facile", clues: ["Une histoire vraie", "Ça se passe sur l'eau"], answer: 1,
    cards: [c("jaffa", [true, false], "pas sur l'eau"), c("radeau", [true, true]), c("barque", [false, true], "l'Enfer de Dante : inventé")],
    title: "Le Radeau de la Méduse", artist: "Théodore Géricault", focus: { x: 0.45, y: 0.8, z: 2.6, word: "allongé" } },
  { level: "Niveau 2 : moyen", clues: ["Plus de 9 mètres de large", "Une scène de la Bible"], answer: 0,
    cards: [c("cana", [true, true]), c("sacre", [true, false], "pas dans la Bible"), c("greco", [false, true], "1,71 m de large")],
    title: "Les Noces de Cana", artist: "Véronèse" },
  { level: "Niveau 3 : difficile", clues: ["Le peintre a tué un homme", "Quelqu'un se fait voler"], answer: 2,
    cards: [c("mortvierge", [true, false], "Caravage, mais personne ne vole"), c("tricheur", [false, true], "La Tour n'a tué personne"), c("diseuse", [true, true])],
    title: "La Diseuse de bonne aventure", artist: "Caravage", focus: { x: 0.44, y: 0.73, z: 2.6, word: "regarde" } },
];

// --- The hang: three full-width bands under the clues, as in the app (Inter on black, the works edge to edge).
const HEAD = 560, BH = (H - HEAD) / 3; // the clues' band, then one band per candidate
const bandTop = (j: number) => HEAD + j * BH;
// Where the answer sits, whole, on its screen: fitted in W × 1180 around y 800. Its band grows straight into this box.
const fit = (r: number) => { const w = Math.min(W, 1180 / r), h = w * r; return { w, h, left: (W - w) / 2, top: 800 - h / 2 }; };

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
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 262, fontSize: 76, lineHeight: 1.02, opacity: o }}>3 questions pour<br />tester ta culture</div>
      <div style={{ ...label, color: INK, position: "absolute", left: 70, right: 70, top: 430, fontSize: 44, lineHeight: 1.1, opacity: o * fade(t, hookAt + word("hook", "chaque", true) - 0.3, 0.35) }}>
        Un seul tableau colle aux deux indices.</div>
    </div>
  );
};

// --- The answer, full screen: the whole painting with its title, then a zoom on the detail the anecdote talks about.
const Reveal: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], cd = r.cards[r.answer], f = r.focus;
  const CY = 800, fw = fit(cd.r).w, drift = 1 + 0.06 * interpolate(t, [S.push + 0.9, S.end], [0, 1], clamp);
  const at = f ? S.aAt + word(`a${i + 1}`, f.word, true) - 0.2 : 1e6;
  const k = ease(t, at, at + 1.2); // stays on the detail; the screen fades to the next level
  const z = drift * (1 + ((f?.z ?? 1) - 1) * k);
  const pw = fw * z, ph = fw * cd.r * z;
  // Without zoom the painting is centred; zoomed, the detail comes to the centre.
  const fx = f ? f.x : 0.5, fy = f ? f.y : 0.5;
  const left = 540 - pw / 2 - (fx - 0.5) * pw * k, top = CY - ph / 2 - (fy - 0.5) * ph * k;
  const titles = fade(t, S.aAt, 0.4) * (1 - k);
  return (
    <AbsoluteFill style={{ opacity: ease(t, S.push + 0.55, S.push + 0.9) * (1 - ease(t, S.end - 0.45, S.end)), background: BG }}>
      <Img src={art(cd.k)} style={{ position: "absolute", left, top, width: pw, height: ph }} />
      <div style={{ opacity: titles }}>
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 200, fontSize: 64, lineHeight: 1.05 }}>{r.title}</div>
        <div style={{ position: "absolute", left: 70, right: 70, top: 280, ...label, fontSize: 44 }}>{r.artist}</div>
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
    <AbsoluteFill style={{ background: BG, opacity: ease(r, 0, 0.3) * (1 - ease(t, CTA_END - 0.4, CTA_END)) }}>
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
      <Tracker done={2} on={2} o={fade(r, 0.2, 0.4)} top={150} />
      <div style={{ ...label, color: INK, position: "absolute", left: 70, top: 222, fontSize: 40, opacity: fade(r, 0.4, 0.4) }}>Le plus dur arrive juste après</div>
      {/* Level 3's works peek at the bottom, blurred, rising a little: the video is not over. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660 - 60 * ease(r, CTA_END - CTA_AT - 2, CTA_END - CTA_AT), height: 400, display: "flex", gap: 6, filter: "blur(14px)", opacity: 0.9 }}>
        {ROUNDS[2].cards.map((cd) => <Img key={cd.k} src={art(cd.k)} style={{ flex: 1, minWidth: 0, height: "100%", objectFit: "cover" }} />)}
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
  const tapAt = ASK_AT + word("end", "chaque", true), tapped = t >= tapAt;
  const press = 1 - 0.08 * interpolate(t, [tapAt - 0.12, tapAt, tapAt + 0.12], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      {k > 0 && <><RoomView i={0} t={0} hook /><Hook t={0} /></>}
      <AbsoluteFill style={{ opacity: ease(r, 0, 0.35) * (1 - k), background: BG }}>
        <Tracker done={3} on={-1} />
        {ROUNDS.map((rd, n) => {
          const cd = rd.cards[rd.answer], x = 540 - 1.5 * tw - gap + n * (tw + gap);
          return <Img key={n} src={art(cd.k)} style={{ position: "absolute", left: x, top: 420, width: tw, height: th, objectFit: "cover", opacity: fade(r, 0.05 + n * 0.1, 0.3) }} />;
        })}
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 730, fontSize: 92, lineHeight: 1.02, opacity: fade(t, ASK_AT + word("end", "chaque", true) - 0.1, 0.35) }}>
          Chaque jour, développe ta culture de l'art.</div>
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
      <span style={{ ...gilt, fontSize: 60, lineHeight: 1.3, background: "rgba(15,15,15,0.82)", padding: "4px 20px", borderRadius: 14,
        boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{c.text}</span>
    </div>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

const music = (t: number) => {
  let v = 0.12;
  for (const S of SLOTS) v *= 1 - 0.7 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.4)); // the riser takes over
  return v * ease(t, 0, 0.3) * (1 - ease(t, END - 0.8, END));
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
          {t >= S.push + 0.3 && <Reveal i={i} t={t} />}
          {i === 0 && <Hook t={t} />}
        </>
      ) : inCta ? <Cta t={t} /> : <Fin t={t} />}
      <Caption t={t} />

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubCulture.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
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
