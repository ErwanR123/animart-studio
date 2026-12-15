// « Pubs » format, culture-test version (README.md, same folder), episode 2 of the quiz series, 2026-12-14.
// Same gallery, gold lettering and app as PubQuiz; the clues are culture, not sight: painter, century, story.
// Three levels from easy to expert; the app comes between levels 2 and 3 with an hourglass counting down to level 3.
// Hook: « Test de culture au Louvre : trois niveaux, de facile à difficile. Jusqu'où tu vas ? »
// Voice src/episodes/PubCulture.script.json (Gemini « Sadachbia », one take for the whole script); bed Chopin.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import voice from "../../../public/voice/PubCulture.json";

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
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, check2 = reveal + 0.75, dim = reveal + 1.5, push = reveal + 2.4, aAt = reveal + 3.0;
  // At the reveal the clues are checked one by one on every work (✓/✗), then the wrong ones dim and say why, then the answer opens.
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.6;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, check2, dim, push, aAt, aDur: dur(a), end: t0 };
});
const FIN_AT = t0, ASK_AT = FIN_AT + 0.15; // « T'es allé jusqu'à quel niveau ? Dis-moi en commentaire. »
lines.push({ id: "end", at: ASK_AT });
const FIN_END = ASK_AT + dur("end") + 0.3;
const LOOP = 0.9; // back to the first frame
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

// --- Lettering: the app's type, Inter on black. Things fade in; only the bands and the phone move.
const fade = (t: number, at: number, d = 0.25) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const INK = "#F5F3EF", MUTE = "#A9A6A0", BG = "#151515";
const GOLD = INK; // the hourglass and outlines
const gilt: React.CSSProperties = { fontFamily: bodoni, fontWeight: 700, color: INK };
const label: React.CSSProperties = { fontFamily: bodoni, fontStyle: "italic", fontWeight: 500, color: MUTE };
const shade = "0 4px 28px rgba(0,0,0,0.55)"; // keeps white type legible over a painting
const Gilt: React.FC<{ o: number; top: number; size: number; children: React.ReactNode; italic?: boolean }> = ({ o, top, size, children, italic }) => (
  <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top, textAlign: "center", fontSize: size, lineHeight: 1.08,
    fontWeight: italic ? 500 : 700, fontStyle: italic ? "italic" : "normal", color: italic ? MUTE : INK, opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>{children}</div>
);

// --- The app, rebuilt from its code at the device's 390×844 pt (Animart repo: features/hunt/screens/WorkUnlocked.tsx,
// ui/story-parts.tsx, theme.ts): the camera on a painting, then the found work's screen telling its story.
const AP = { dark: "#0B0B0C", on: "#FFFFFF", mute: "rgba(255,255,255,0.65)", fill: "rgba(255,255,255,0.12)", line: "rgba(255,255,255,0.12)" };
const ACCENT = "#C98F5A", DEEP = "#2A170B"; // the Radeau's colours
const STORY = [ // its presentation, line by line (sources in README.md)
  "Juillet 1816 : la frégate la Méduse s'échoue au large de l'Afrique.",
  "Cent quarante-sept hommes montent sur un radeau.",
  "Treize jours plus tard, ils ne sont plus que quinze.",
  "Géricault interroge deux survivants,",
];
/** The camera, aimed at the Radeau on a museum wall; the scan's corners close on it with `lock`. */
const CameraScreen: React.FC<{ lock: number; drift: number }> = ({ lock, drift }) => {
  const pw = 330, ph = pw * P.radeau, px = (390 - pw) / 2, py = 300 - ph / 2;
  const m = 34 * (1 - lock); // the corners' margin around the painting
  const corner = (l: boolean, tp: boolean) => (
    <div style={{ position: "absolute", width: 34, height: 34, left: l ? px - m : px + pw + m - 34, top: tp ? py - m : py + ph + m - 34,
      borderColor: AP.on, borderStyle: "solid", borderWidth: 0, [tp ? "borderTopWidth" : "borderBottomWidth"]: 4, [l ? "borderLeftWidth" : "borderRightWidth"]: 4,
      borderRadius: 6 } as React.CSSProperties} />
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: "#3B2A22", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${drift * 6}px, ${drift * -4}px) scale(${1 + 0.02 * drift})` }}>
        <div style={{ position: "absolute", left: px - 10, top: py - 10, width: pw + 20, height: ph + 20, background: "#8A6A3A", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }} />
        <Img src={art("radeau")} style={{ position: "absolute", left: px, top: py, width: pw, height: ph }} />
      </div>
      {corner(true, true)}{corner(false, true)}{corner(true, false)}{corner(false, false)}
      <div style={{ position: "absolute", left: 159, top: 730, width: 72, height: 72, borderRadius: 36, border: `5px solid ${AP.on}`, boxSizing: "border-box" }} />
    </div>
  );
};
/** The found work: the painting, its title, the two tabs, its story said line by line (`line`: the line being said), the player. */
const WorkScreen: React.FC<{ line: number; k: number }> = ({ line, k }) => {
  const aw = 236, ah = aw * P.radeau;
  return (
    <div style={{ position: "absolute", inset: 0, background: AP.dark, color: AP.on, fontFamily: inter }}>
      <Img src={art("radeau")} style={{ position: "absolute", left: (390 - aw) / 2, top: 64, width: aw, height: ah, borderRadius: 4, boxShadow: "0 10px 24px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: 28, right: 28, top: 64 + ah + 20, fontSize: 22, lineHeight: "26px", fontWeight: 600, letterSpacing: -0.4 }}>Le Radeau de la Méduse</div>
      <div style={{ position: "absolute", left: 28, top: 64 + ah + 50, fontSize: 14, color: AP.mute }}>Théodore Géricault · 1819</div>
      <div style={{ position: "absolute", left: 24, top: 64 + ah + 86, display: "flex", gap: 6 }}>
        <div style={{ padding: "7px 14px", borderRadius: 999, background: AP.fill, fontSize: 14, fontWeight: 600 }}>Présentation</div>
        <div style={{ padding: "7px 14px", borderRadius: 999, fontSize: 14, fontWeight: 600, color: AP.mute }}>Anecdotes · 3</div>
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 64 + ah + 140, height: 250, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-Math.max(0, line - 0.6) * 62}px)` }}>
          {STORY.map((tx, n) => (
            <div key={n} style={{ fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: -0.3, marginBottom: 14,
              opacity: Math.abs(n - line) < 0.5 ? 1 : 0.35 }}>{tx}</div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, borderTop: `1px solid ${AP.line}` }} />
      <div style={{ position: "absolute", left: 28, right: 28, top: 718, height: 4, borderRadius: 2, background: AP.fill }}>
        <div style={{ width: `${8 + 30 * k}%`, height: "100%", borderRadius: 2, background: ACCENT }} />
      </div>
      <div style={{ position: "absolute", left: 167, top: 734, width: 56, height: 56, borderRadius: 28, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <div style={{ width: 6, height: 20, borderRadius: 2, background: DEEP }} /><div style={{ width: 6, height: 20, borderRadius: 2, background: DEEP }} />
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, top: 798, height: 40, borderRadius: 20, background: AP.fill, display: "flex", alignItems: "center", paddingLeft: 18, fontSize: 15, color: "rgba(255,255,255,0.62)" }}>Pose ta question au Guide…</div>
    </div>
  );
};

/** A phone: the 390×844 screen in a black frame 470 wide, placed by its centre (cx, cy) and scale s. */
const PK = 450 / 390;
const Phone: React.FC<{ cx: number; cy: number; s: number; rot?: number; children: React.ReactNode }> = ({ cx, cy, s, rot = 0, children }) => (
  <div style={{ position: "absolute", left: cx - 235, top: cy - 497, width: 470, height: 994, boxSizing: "border-box", borderRadius: 64, border: "10px solid #0C0B0A",
    overflow: "hidden", background: "#000", transform: `scale(${s}) rotate(${rot}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
    <div style={{ width: 390, height: 844, transform: `scale(${PK})`, transformOrigin: "0 0", position: "relative" }}>{children}</div>
  </div>
);
const mix = (a: { cx: number; cy: number; s: number }, b: { cx: number; cy: number; s: number }, k: number) =>
  ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s: a.s + (b.s - a.s) * k });


// --- Shared pieces of the end screens.
const Blur: React.FC = () => <AbsoluteFill style={{ background: BG }} />;
/** An hourglass in gold: turned over once, then its sand runs out with `k` (0 → 1). */
const Hourglass: React.FC<{ turn: number; k: number }> = ({ turn, k }) => {
  const top = 1 - k; // sand left in the top bulb
  return (
    <svg width={44} height={60} viewBox="0 0 44 60" style={{ transform: `rotate(${180 * (1 - turn)}deg)` }}>
      <clipPath id="hgTop"><rect x={0} y={30 - 22 * top} width={44} height={22 * top} /></clipPath>
      <clipPath id="hgBot"><rect x={0} y={52 - 20 * k} width={44} height={20 * k} /></clipPath>
      <path d="M10 8 L34 8 L22 30 Z" fill={GOLD} opacity={0.9} clipPath="url(#hgTop)" />
      <path d="M22 30 L34 52 L10 52 Z" fill={GOLD} opacity={0.9} clipPath="url(#hgBot)" />
      {k > 0 && k < 1 && <line x1={22} y1={30} x2={22} y2={51} stroke={GOLD} strokeWidth={1.5} />}
      <path d="M9 6 C9 18 20 24 20 30 C20 36 9 42 9 54 M35 6 C35 18 24 24 24 30 C24 36 35 42 35 54" fill="none" stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M5 4 H39 M5 56 H39" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};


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
  const marks = [ease(t, S.reveal, S.reveal + 0.25), ease(t, S.check2, S.check2 + 0.25)];
  const hl = (n: number) => (t < S.reveal ? 1 : t < S.check2 ? (n ? 0.35 : 1) : t < S.dim ? (n ? 1 : 0.35) : 1); // the clue being checked
  const dims = r.cards.map((_, j) => (j === r.answer ? 0 : reveal));
  const grow = ease(t, S.push, S.push + 0.85); // the answer's band opens to the whole screen
  const ask = 1 - ease(t, S.push, S.push + 0.45);
  const choose = ease(t, S.timer - 0.5, S.timer);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  const head = hook ? 1 : fade(t, S.qAt - 0.1);
  return (
    <AbsoluteFill style={{ background: BG }}>
      {r.cards.map((cd, j) => {
        const isA = j === r.answer, inn = ease(t, S.start + j * 0.1, S.start + j * 0.1 + 0.55);
        const top = isA ? bandTop(j) * (1 - grow) : bandTop(j), h = isA ? BH + (H - BH) * grow : BH;
        return (
          <div key={cd.k} style={{ position: "absolute", left: 0, width: W, top, height: h, overflow: "hidden", zIndex: isA ? 2 : 1,
            transform: `translateX(${(1 - inn) * W}px)`, opacity: isA ? 1 : 1 - grow, borderTop: `6px solid ${BG}`, boxSizing: "border-box" }}>
            <Img src={art(cd.k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: cd.pos, display: "block",
              filter: dims[j] ? `grayscale(${dims[j]}) brightness(${1 - 0.65 * dims[j]})` : undefined }} />
            <div style={{ ...gilt, position: "absolute", left: 44, top: 18, fontSize: 150, lineHeight: 1, textShadow: shade,
              opacity: ease(t, S.timer - 0.5, S.timer) * (1 - 0.6 * dims[j]) * ask }}>{"ABC"[j]}</div>
            <div style={{ position: "absolute", left: 40, top: 186, display: "flex", gap: 16, opacity: ask * (1 - 0.6 * dims[j]) }}>
              {cd.fits.map((ok, n) => (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, height: 76, padding: "0 22px", borderRadius: 38, background: "rgba(10,10,10,0.72)",
                  opacity: marks[n], transform: `scale(${0.7 + 0.3 * marks[n]})` }}>
                  <span style={{ ...label, color: INK, fontSize: 40 }}>{n + 1}</span>
                  <Mark ok={ok} />
                </div>
              ))}
            </div>
            {cd.why && <div style={{ ...gilt, position: "absolute", left: 60, right: 60, top: BH / 2 - 36, textAlign: "center", fontSize: 60, textShadow: shade,
              opacity: reveal * ask }}>{cd.why}</div>}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, background: BG, opacity: ask }}>
        <div style={{ position: "absolute", left: 70, top: 186, ...label, fontSize: 40, opacity: head * (1 - choose) }}>{r.level}</div>
        <div style={{ position: "absolute", left: 70, top: 186, ...label, color: INK, fontSize: 40, opacity: choose }}>Choisis le bon tableau</div>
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
const HOOK = { two: word("hook", "deux", true), one: word("hook", "seul", true) };
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - ease(t, SLOTS[0].qAt - 0.35, SLOTS[0].qAt - 0.05);
  if (o <= 0) return null;
  const chip = (n: number) => {
    const k = ease(t, hookAt + HOOK.two + n * 0.15, hookAt + HOOK.two + n * 0.15 + 0.3);
    return (
      <div key={n} style={{ ...label, color: INK, fontSize: 40, padding: "10px 26px", borderRadius: 40, border: `3px solid ${INK}`, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>Indice {n + 1}</div>
    );
  };
  const one = fade(t, hookAt + HOOK.one, 0.35);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD - 10, background: BG, opacity: o }}>
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 180, fontSize: 76, lineHeight: 1.02 }}>Test de culture au Louvre</div>
      <div style={{ position: "absolute", left: 70, top: 300, display: "flex", alignItems: "center", gap: 18 }}>
        {chip(0)}
        <span style={{ ...gilt, fontSize: 48, opacity: ease(t, hookAt + HOOK.two + 0.15, hookAt + HOOK.two + 0.4) }}>+</span>
        {chip(1)}
      </div>
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 410, fontSize: 52, lineHeight: 1.05, opacity: one, transform: `translateY(${(1 - one) * 12}px)` }}>
        = un seul tableau colle aux deux</div>
    </div>
  );
};

// --- The answer, full screen: the whole painting with its title, then a zoom on the detail the anecdote talks about.
const Reveal: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], cd = r.cards[r.answer], f = r.focus;
  const BOX = 1180, CY = 800; // the painting fits W × BOX above the title
  const fw = Math.min(W, BOX / cd.r), drift = 1 + 0.06 * interpolate(t, [S.push + 0.6, S.end], [0, 1], clamp);
  const at = f ? S.aAt + word(`a${i + 1}`, f.word, true) - 0.2 : 1e6;
  const k = ease(t, at, at + 0.9) * (1 - ease(t, S.end - 0.9, S.end - 0.3));
  const z = drift * (1 + ((f?.z ?? 1) - 1) * k);
  const pw = fw * z, ph = fw * cd.r * z;
  // Without zoom the painting is centred; zoomed, the detail comes to the centre.
  const fx = f ? f.x : 0.5, fy = f ? f.y : 0.5;
  const left = 540 - pw / 2 - (fx - 0.5) * pw * k, top = CY - ph / 2 - (fy - 0.5) * ph * k;
  const titles = fade(t, S.aAt, 0.4) * (1 - 0.85 * k);
  return (
    <AbsoluteFill style={{ opacity: ease(t, S.push + 0.55, S.push + 0.9) * (1 - ease(t, S.end - 0.45, S.end)), background: BG }}>
      <Img src={art(cd.k)} style={{ position: "absolute", left, top, width: pw, height: ph }} />
      <div style={{ opacity: titles }}>
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 1420, fontSize: 64, lineHeight: 1.05 }}>{r.title}</div>
        <div style={{ position: "absolute", left: 70, right: 70, top: 1500, ...label, fontSize: 44 }}>{r.artist}</div>
      </div>
    </AbsoluteFill>
  );
};

// --- The app, between levels 2 and 3: the camera scans the Radeau, its screen opens and tells its story; then the waitlist.
const CTA = { scan: word("cta", "scannes", true), listen: word("cta", "écoutes", true), join: word("cta", "inscris", true) };
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT;
  const lock = ease(r, CTA.scan - 0.1, CTA.scan + 0.35), open = ease(r, CTA.scan + 0.35, CTA.scan + 0.6);
  const flash = interpolate(r, [CTA.scan + 0.3, CTA.scan + 0.38, CTA.scan + 0.7], [0, 0.85, 0], clamp);
  const line = interpolate(r, [CTA.listen, CTA_END - CTA_AT], [0, 2.4], clamp);
  const small = ease(r, CTA.join - 0.2, CTA.join + 0.4);
  const Pp = mix({ cx: 540, cy: 960, s: 1.4 }, { cx: 540, cy: 760, s: 0.95 }, small);
  return (
    <AbsoluteFill style={{ background: BG, opacity: ease(r, 0, 0.35) * (1 - ease(t, CTA_END - 0.4, CTA_END)) }}>
      <Phone cx={Pp.cx} cy={Pp.cy} s={Pp.s}>
        <CameraScreen lock={lock} drift={Math.min(1, r / 2)} />
        <div style={{ position: "absolute", inset: 0, opacity: open }}><WorkScreen line={line} k={interpolate(r, [CTA.listen, 8], [0, 1], clamp)} /></div>
        <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />
      </Phone>
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 1300, textAlign: "center", fontSize: 96, opacity: small }}>Animart</div>
      <Gilt o={fade(r, CTA.join, 0.35)} top={1420} size={52} italic>Inscris-toi à la waitlist, lien en bio</Gilt>
      <div style={{ position: "absolute", left: "50%", top: 150, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 18, padding: "12px 26px 12px 20px",
        borderRadius: 16, background: "rgba(255,255,255,0.08)", opacity: fade(r, 0.2, 0.4) }}>
        <Hourglass turn={ease(r, 0.2, 0.8)} k={interpolate(t, [CTA_AT + 0.8, CTA_END], [0, 1], clamp)} />
        <div style={{ ...gilt, fontSize: 44, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
          Niveau 3 dans {Math.max(1, Math.ceil(CTA_END - t))} s</div>
      </div>
    </AbsoluteFill>
  );
};

// --- The end: « t'es allé jusqu'à quel niveau ? » over the three answers, then back to the first frame.
const Fin: React.FC<{ t: number }> = ({ t }) => {
  const r = t - FIN_AT, k = ease(t, FIN_END, END);
  const tw = 300, th = 300 * 0.66, gap = 24; // the three answers in a row
  return (
    <AbsoluteFill>
      {k > 0 && <><RoomView i={0} t={0} hook /><Hook t={0} /></>}
      <AbsoluteFill style={{ opacity: ease(r, 0, 0.35) * (1 - k) }}>
        <Blur />
        <Gilt o={fade(t, ASK_AT, 0.3)} top={300} size={76}>T'es allé jusqu'à</Gilt>
        <Gilt o={fade(t, ASK_AT, 0.3)} top={386} size={76}>quel niveau ?</Gilt>
        <Gilt o={fade(t, ASK_AT + word("end", "dis"), 0.3)} top={490} size={52} italic>Dis-moi en commentaire</Gilt>
        {ROUNDS.map((rd, n) => {
          const cd = rd.cards[rd.answer], x = 540 - 1.5 * tw - gap + n * (tw + gap), y = 700;
          return (
            <div key={n} style={{ position: "absolute", left: x, top: y, width: tw, opacity: fade(r, 0.1 + n * 0.12, 0.35) }}>
              <Img src={art(cd.k)} style={{ width: tw, height: th, objectFit: "cover", display: "block", outline: `3px solid ${GOLD}` }} />
              <div style={{ marginTop: 12, textAlign: "center", ...label, fontSize: 34 }}>{rd.level.split(" : ")[0]}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

const music = (t: number) => {
  let v = 0.12;
  for (const S of SLOTS) v = Math.max(v, 0.32 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.dim, S.dim + 0.5)));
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

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubCulture.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      <Sfx at={hookAt + HOOK.two} file="sfx/app/pop.mp3" volume={0.35} len={0.4} />
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.5} len={0.1} />)}
          <Sfx at={S.reveal} file="sfx/app/pop.mp3" volume={0.4} len={0.4} />
          <Sfx at={S.check2} file="sfx/app/pop.mp3" volume={0.4} len={0.4} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
