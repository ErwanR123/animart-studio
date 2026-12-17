// « Pubs » format, culture quiz, episode 4 (2026-12-17). No skit: the user wants the quiz itself to hook, through an
// animated opening that shows it is a quiz in the first second (README.md, « PubCulture4 »). Works from several museums,
// clues of several kinds (place, technique, story). Same lettering, bands, answer screen and app ad as PubCulture.
// Voice src/episodes/PubCulture4.script.json (Gemini « Achird », one take); bed Vivaldi's Spring, the opening on its beat.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import { sans } from "../../fonts";
import voice from "../../../public/voice/PubCulture4.json";
import { Phone as ScanPhone } from "../details/app";
import CTA_REEL from "../details/reels/joconde.json";
import type { DetailsReel } from "../details/types";

const inter = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
const bodoni = loadBodoni("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
loadBodoni("italic", { weights: ["500", "700"], subsets: ["latin"] });

export const FPS = 30, W = 1080, H = 1920;
const art = (n: string) => staticFile(`art/culture/${n}.jpg`);
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const fade = (t: number, at: number, d = 0.25) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
/** 12 drawings a second, as in the skit: 0 → 1.18 → 0.97 → 1. */
const pop = (t: number, at: number) => {
  if (t < at) return 0;
  return [0.55, 1.18, 0.97][Math.floor((t - at) * 12)] ?? 1;
};

// --- The voice drives the edit.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const seg = (id: string) => voice.segments.find((s) => s.id === id)!;
const dur = (id: string) => seg(id).end - seg(id).start;
const word = (id: string, w: string, loose = false) => {
  const x = voice.words.find((v) => v.segment === id && (loose ? norm(v.text).startsWith(norm(w)) : norm(v.text) === norm(w)));
  return (x ? x.start : seg(id).start) - seg(id).start;
};
const TIMER = 3;
const lines: { id: string; at: number }[] = [{ id: "hook", at: 0 }];
const RULES = dur("hook") + 0.12; // « Deux indices. Un seul tableau colle aux deux. T'as trois secondes. »
lines.push({ id: "rules", at: RULES });
const hw = (w: string) => word("hook", w, true), rw = (w: string) => RULES + word("rules", w, true);
const RULES_END = RULES + dur("rules");
let t0 = RULES_END + 0.2;
type Slot = { start: number; qAt: number; clue2: number; timer: number; reveal: number; dim: number; push: number; aAt: number; end: number };
const SLOTS: Slot[] = [1, 2, 3].map((n) => {
  const start = n === 1 ? RULES_END - 0.1 : t0, qAt = t0, q = `q${n}`, a = `a${n}`; // level 1's works push the rule's demo out
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, dim = reveal + 0.25, aAt = reveal + 0.05, push = reveal + 0.45;
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.6;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, dim, push, aAt, end: t0 };
});
const CTA_AT = t0;
lines.push({ id: "cta", at: CTA_AT });
const CTA_END = CTA_AT + dur("cta") + 0.1;
const FIN_AT = CTA_END; // « Envoie cette vidéo à quelqu'un qui passerait pas les trois niveaux… et abonne-toi pour d'autres quiz ! »
lines.push({ id: "end", at: FIN_AT });
const FIN_END = FIN_AT + dur("end") + 0.6;
const END = FIN_END + 0.9; // back to the first frame
export const SECONDS = Math.ceil(END * FPS) / FPS;

// Captions for the answers only, clauses cut at punctuation, short neighbours joined.
const CAPS: { at: number; end: number; text: string }[] = [];
for (const id of ["a1", "a2", "a3"]) {
  const at = lines.find((l) => l.id === id)!.at - seg(id).start;
  const all = voice.words.filter((w) => w.segment === id); // numbers said in words are written in figures
  const ws = all.flatMap((w, n) => (w.text === "cent" && all[n + 1]?.text === "trente-cinq" ? [{ ...w, text: "135" }] : w.text === "trente-cinq" && all[n - 1]?.text === "cent" ? [] : [w]));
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

// --- The three levels. Each clue fits two of the three works; only the answer fits both. Sources in README.md.
type Card = { k: string; r: number; fits: [boolean, boolean]; pos?: string };
type Round = { clues: [string, string]; cards: Card[]; answer: number; title: string; artist: string; place: string;
  focus?: { x: number; y: number; z: number; word: string } };
const P = { nuit: 0.791, tournesols: 1.262, delaware: 0.641, jatte: 0.666, puits: 1.506, galette: 0.744, adele: 1.001, baiser: 1.004, astronome: 1.136 };
const POS: Partial<Record<keyof typeof P, string>> = { nuit: "50% 45%", tournesols: "50% 30%", delaware: "50% 62%", jatte: "50% 62%",
  puits: "50% 42%", galette: "50% 45%", adele: "50% 2%", baiser: "50% 2%", astronome: "50% 52%" };
const c = (k: keyof typeof P, fits: [boolean, boolean]): Card => ({ k, r: P[k], fits, pos: POS[k] });
const ROUNDS: Round[] = [
  { clues: ["Il est à New York", "Peint par Van Gogh"], answer: 1,
    cards: [c("tournesols", [false, true]), c("nuit", [true, true]), c("delaware", [true, false])],
    title: "La Nuit étoilée", artist: "Vincent van Gogh", place: "MoMA, New York" },
  { clues: ["Fait que de petits points", "Ça se passe un dimanche"], answer: 2,
    cards: [c("galette", [false, true]), c("puits", [true, false]), c("jatte", [true, true])],
    title: "Un dimanche à la Grande Jatte", artist: "Georges Seurat", place: "Art Institute of Chicago",
    focus: { x: 0.58, y: 0.5, z: 6, word: "points" } },
  { clues: ["Couvert de vraie feuille d'or", "Volé par les nazis"], answer: 0,
    cards: [c("adele", [true, true]), c("baiser", [true, false]), c("astronome", [false, true])],
    title: "Portrait d'Adele Bloch-Bauer I", artist: "Gustav Klimt", place: "Neue Galerie, New York",
    focus: { x: 0.6, y: 0.16, z: 2.6, word: "nièce" } },
];

const HEAD = 560, BH = (H - HEAD) / 3;
const bandTop = (j: number) => HEAD + j * BH;
const fit = (r: number) => { const w = Math.min(1000, 980 / r), h = w * r; return { w, h, left: (W - w) / 2, top: 880 - h / 2 }; };

const INK = "#F5F3EF", MUTE = "#A9A6A0", BG = "#151515", RED = "#E0322B", PAPER = "#F2ECDF", GOLD = "#F2C14E";
const gilt: React.CSSProperties = { fontFamily: bodoni, fontWeight: 700, color: INK };
const label: React.CSSProperties = { fontFamily: bodoni, fontStyle: "italic", fontWeight: 500, color: MUTE };
const shade = "0 4px 28px rgba(0,0,0,0.55)";

/** A crown, drawn: the « Pro » level's mark. */
const Crown: React.FC<{ s: number; style?: React.CSSProperties }> = ({ s, style }) => (
  <svg width={s} height={s * 0.72} viewBox="0 0 100 72" style={style}>
    <path d="M6 64 L10 16 L32 40 L50 6 L68 40 L90 16 L94 64 Z" fill={GOLD} stroke={BG} strokeWidth={6} strokeLinejoin="round" />
    <circle cx="50" cy="6" r="6" fill={GOLD} stroke={BG} strokeWidth={4} />
  </svg>
);

// --- The levels as pills, all video long. Fixed widths so the opening's big pills land exactly on them.
const LV = [{ l: "Facile", w: 176 }, { l: "Moyen", w: 184 }, { l: "Pro", w: 156 }];
const LX = LV.map((_, n) => 70 + LV.slice(0, n).reduce((a, x) => a + x.w + 14, 0));
const PILL_H = 60, TRACK_TOP = 176;
const Pill: React.FC<{ n: number; done?: boolean; on?: boolean; red?: number }> = ({ n, done, on, red = 0 }) => (
  <div style={{ ...label, position: "relative", width: LV[n].w, height: PILL_H, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    fontSize: 34, borderRadius: 30, background: done ? INK : "transparent", color: red > 0.5 || on ? INK : done ? BG : "#8A8780",
    border: `3px solid ${done || on ? INK : "#5A5853"}` }}>
    {red > 0 && <div style={{ position: "absolute", inset: -3, borderRadius: 30, background: RED, opacity: red }} />}
    <span style={{ position: "relative" }}>{LV[n].l}{done ? " ✓" : ""}</span>
    {n === 2 && !done && <Crown s={30} style={{ position: "relative", marginTop: -4 }} />}
  </div>
);
const Tracker: React.FC<{ done: number; on: number; o?: number }> = ({ done, on, o = 1 }) => (
  <div style={{ opacity: o }}>
    {LV.map((_, n) => (
      <div key={n} style={{ position: "absolute", left: LX[n], top: TRACK_TOP }}>
        <Pill n={n} done={n < done} on={n === on} red={n === 2 && on === 2 && done < 3 ? 1 : 0} />
      </div>
    ))}
  </div>
);

const Mark: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={ok ? "#7DDB8A" : "#FF6B5E"} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    {ok ? <path d="M4 12.5l5 5L20 6.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
  </svg>
);
/** The two clues' verdict on a work, as at every reveal (the rule's demo teaches it). */
const Chips: React.FC<{ fits: [boolean, boolean]; k: number; o?: number }> = ({ fits, k, o = 1 }) => (
  <div style={{ position: "absolute", left: 40, top: 186, display: "flex", gap: 16, opacity: o }}>
    {fits.map((ok, n) => (
      <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, height: 76, padding: "0 22px", borderRadius: 38, background: "rgba(10,10,10,0.72)",
        opacity: k, transform: `scale(${0.7 + 0.3 * k})` }}>
        <span style={{ ...label, color: INK, fontSize: 40 }}>{n + 1}</span>
        <Mark ok={ok} />
      </div>
    ))}
  </div>
);

// --- The opening (the user: show it is a quiz, with a fine animation, on an upbeat track; every frame counts).
// 1. « Teste ta culture G en art. »: famous works flip in a paper frame on every quaver of the music, the words drop under it.
// 2. « Trois niveaux… »: the three levels drop as a staircase; « la dernière » turns Pro red; « vrai pro »: a crown lands on it.
// 3. The pills fly to their place at the top of the quiz screen; the rule is shown on a demo level, as the real ones look.
const DECK = ["joconde", "radeau", "sacre", "vigee", "dentelliere", "rembrandt", "cana", "greco", "diseuse", "chambre", "titien", "preteur"];
const BEAT = 0.3125, BEAT0 = 0.07; // Vivaldi's Spring, 96 bpm: a quaver
const OUT = RULES - 0.16; // the hook's pieces leave
const STAIR = [{ x: 70, y: 1410 }, { x: 300, y: 1260 }, { x: 540, y: 1110 }], BIG = 2.4;
const DEMO: Card[] = [
  { k: "joconde", r: 1, fits: [true, false], pos: "50% 30%" },
  { k: "radeau", r: 1, fits: [true, true], pos: "50% 40%" },
  { k: "sacre", r: 1, fits: [false, true], pos: "50% 35%" },
];
const Opening: React.FC<{ t: number }> = ({ t }) => {
  const S = SLOTS[0];
  const live = t < S.start; // after that, level 1's screen is underneath and only the demo's bands are left to push out
  const n = Math.max(0, Math.floor((t - BEAT0) / BEAT)), flipAt = BEAT0 + n * BEAT;
  const k = t < BEAT0 ? 1 : ([0.94, 1.035][Math.floor((t - flipAt) * 12)] ?? 1); // a small knock on each flip
  const rot = [-3, 2.5, -1.5, 3, -2.5, 1.5][n % 6];
  const dim = 1 - 0.45 * ease(t, hw("dernière") - 0.1, hw("dernière") + 0.15);
  const deckOut = ease(t, OUT, OUT + 0.3);
  const titleOut = ease(t, hw("trois") - 0.05, hw("trois") + 0.2);
  const tw = (at: number) => ({ display: "inline-block", marginRight: 34, transformOrigin: "0% 85%", // all there at frame 0; each word knocks when said
    transform: `scale(${t < at || at === 0 ? 1 : [1.09, 1.04][Math.floor((t - at) * 12)] ?? 1})` }) as React.CSSProperties;
  const red = ease(t, hw("dernière") - 0.05, hw("dernière") + 0.12);
  const crownAt = hw("vrai"), shake = t >= crownAt + 0.08 && t < crownAt + 0.25 ? [8, -6, 4, -2][Math.floor((t - crownAt - 0.08) * 24)] ?? 0 : 0;
  const fly = ease(t, OUT, OUT + 0.4);
  const r = t - RULES; // the rule's own clock
  const bandsIn = (j: number) => ease(t, RULES + j * 0.08, RULES + j * 0.08 + 0.45);
  const verdict = ease(t, rw("colle"), rw("colle") + 0.25), dimDemo = ease(t, rw("colle") + 0.2, rw("colle") + 0.6);
  const push = (j: number) => ease(t, S.start + j * 0.1, S.start + j * 0.1 + 0.55); // the same pace as level 1's bands coming in
  const clock = ease(t, rw("trois") - 0.1, rw("trois") + 0.15);
  return (
    <AbsoluteFill style={{ background: live ? BG : "transparent", isolation: "isolate", transform: `translate(${shake}px, ${-shake * 0.5}px)` }}>
      {/* 1. the flipping deck */}
      {deckOut < 1 && (
        <div style={{ position: "absolute", left: 220, top: 230, width: 640, height: 800, background: PAPER, padding: 16, boxSizing: "border-box",
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)", transform: `translateY(${-1300 * deckOut}px) rotate(${rot}deg) scale(${k})`, filter: `brightness(${dim})` }}>
          <Img src={art(DECK[n % DECK.length])} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      )}
      {/* the title, word by word */}
      {titleOut < 1 && (
        <div style={{ ...gilt, position: "absolute", left: 70, right: 40, top: 1110, fontSize: 132, lineHeight: 1.0, textShadow: shade,
          opacity: 1 - titleOut, transform: `translateX(${-500 * titleOut}px)` }}>
          <div><span style={tw(0)}>Teste</span><span style={tw(hw("ta"))}>ta</span></div>
          <div style={{ fontStyle: "italic" }}><span style={tw(hw("culture"))}>culture</span><span style={{ ...tw(hw("culture") + 0.1), color: RED }}>G</span></div>
          <div><span style={tw(hw("en"))}>en</span><span style={tw(hw("art"))}>art.</span></div>
        </div>
      )}
      {/* 2. the levels' staircase, then their flight to the quiz's tracker */}
      {live && LV.map((_, j) => {
        const at = hw("trois") + j * 0.14, s = BIG + (1 - BIG) * fly;
        const x = STAIR[j].x + (LX[j] - STAIR[j].x) * fly, y = STAIR[j].y + (TRACK_TOP - STAIR[j].y) * fly;
        const isPro = j === 2, grow = isPro ? 1 + 0.12 * red * (1 - fly) : 1;
        const o = j < 2 ? 1 - 0.55 * red * (1 - fly) : 1;
        return (
          <div key={j} style={{ position: "absolute", left: x, top: y, transformOrigin: "top left", opacity: o,
            transform: `scale(${s * grow * (fly > 0 ? 1 : pop(t, at))})` }}>
            <Pill n={j} on={!isPro} red={isPro ? red * (1 - fly) : 0} />
            {isPro && t >= crownAt && fly < 1 && (
              <Crown s={92} style={{ position: "absolute", left: 50, top: -72 - 420 * Math.max(0, 1 - (t - crownAt) / 0.16), transform: "rotate(14deg)", opacity: 1 - fly }} />
            )}
          </div>
        );
      })}
      {/* 3. the rule on a demo level */}
      {r > -0.05 && (
        <>
          {DEMO.map((cd, j) => {
            const inn = bandsIn(j), isA = j === 1, d = isA ? 0 : dimDemo;
            return (
              <div key={cd.k} style={{ position: "absolute", left: 0, width: W, top: bandTop(j), height: BH, overflow: "hidden", borderTop: `6px solid ${BG}`, boxSizing: "border-box",
                transform: `translateX(${(1 - inn) * W - push(j) * W}px)` }}>
                <Img src={art(cd.k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: cd.pos, display: "block",
                  filter: d ? `grayscale(${d}) brightness(${1 - 0.65 * d})` : undefined }} />
                {isA && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 ${12 * verdict}px #7DDB8A` }} />}
                <div style={{ ...gilt, position: "absolute", left: 44, top: 18, fontSize: 150, lineHeight: 1, textShadow: shade, opacity: inn * (1 - 0.6 * d) }}>{"ABC"[j]}</div>
                <Chips fits={cd.fits} k={ease(t, rw("colle") + j * 0.06, rw("colle") + j * 0.06 + 0.25)} />
              </div>
            );
          })}
          {live && (
            <div style={{ position: "absolute", left: 70, right: 70, top: 258, display: "flex", flexDirection: "column", gap: 18 }}>
              {[0, 1].map((m) => {
                const at = m ? rw("indices") : rw("deux"), o = fade(t, at - 0.05, 0.2);
                return (
                  <div key={m} style={{ opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>
                    <div style={{ ...label, fontSize: 34 }}>Indice {m + 1} :</div>
                    <div style={{ marginTop: 14, height: 46, width: [520, 430][m] * ease(t, at, at + 0.35), borderRadius: 10, background: "#2C2B29" }} />
                  </div>
                );
              })}
            </div>
          )}
          {live && (
            <>
              <div style={{ ...gilt, position: "absolute", right: 70, top: 168, fontSize: 64, lineHeight: 1, opacity: clock, transform: `scale(${pop(t, rw("trois") - 0.05) || 1})` }}>3</div>
              <div style={{ position: "absolute", left: 0, top: HEAD - 10, height: 10, width: W * (1 - 0.25 * ease(t, rw("trois"), RULES_END + 0.3)), background: INK, opacity: clock }} />
            </>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

// --- A level: the clues on top, the three works in bands, the timer; the wrong ones dim, the answer fills the screen.
const RoomView: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i];
  const reveal = ease(t, S.dim, S.dim + 0.5), over = ease(t, S.reveal - 0.2, S.reveal + 0.1);
  const dims = r.cards.map((_, j) => (j === r.answer ? 0 : reveal));
  const grow = ease(t, S.push, S.push + 0.85);
  const ask = 1 - ease(t, S.push, S.push + 0.45);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  const head = i === 0 ? 1 : fade(t, S.qAt - 0.1);
  return (
    <AbsoluteFill style={{ background: BG, isolation: "isolate" }}>
      {r.cards.map((cd, j) => {
        const isA = j === r.answer, inn = ease(t, S.start + j * 0.1, S.start + j * 0.1 + 0.55);
        const to = fit(cd.r), g = isA ? grow : 0;
        const lft = to.left * g, top = bandTop(j) + (to.top - bandTop(j)) * g, w = W + (to.w - W) * g, h = BH + (to.h - BH) * g;
        return (
          <div key={cd.k} style={{ position: "absolute", left: lft, width: w, top, height: h, overflow: "hidden", zIndex: isA ? 2 : 1,
            transform: `translateX(${(1 - inn) * W}px)`, opacity: isA ? 1 : 1 - grow, borderTop: `${6 * (1 - g)}px solid ${BG}`, boxSizing: "border-box" }}>
            <Img src={art(cd.k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: g > 0 ? "50% 50%" : cd.pos, display: "block",
              filter: dims[j] ? `grayscale(${dims[j]}) brightness(${1 - 0.65 * dims[j]})` : undefined }} />
            {isA && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 ${12 * ease(t, S.reveal - 0.05, S.reveal + 0.15) * (1 - g)}px #7DDB8A` }} />}
            <div style={{ ...gilt, position: "absolute", left: 44, top: 18, fontSize: 150, lineHeight: 1, textShadow: shade,
              opacity: (i === 0 ? 1 : ease(t, S.timer - 0.5, S.timer)) * (1 - 0.6 * dims[j]) * ask }}>{"ABC"[j]}</div>
            <Chips fits={cd.fits} k={ease(t, S.reveal + j * 0.06, S.reveal + j * 0.06 + 0.25)} o={ask} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, background: BG, opacity: ask }}>
        <Tracker done={i + (grow > 0.5 ? 1 : 0)} on={i} o={head} />
        <div style={{ ...gilt, position: "absolute", right: 70, top: 168, fontSize: 64, lineHeight: 1, fontVariantNumeric: "tabular-nums",
          opacity: fade(t, S.timer - 0.3, 0.4) * (1 - over) }}>{count}</div>
        <div style={{ position: "absolute", left: 70, right: 70, top: 258, display: "flex", flexDirection: "column", gap: 18 }}>
          {r.clues.map((cl, n) => (
            <div key={n} style={{ opacity: fade(t, n ? S.clue2 : S.qAt + 0.25, 0.4) }}>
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

// --- The answer, full screen: the whole work with its title, then a zoom on the detail the answer talks about.
const Reveal: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], cd = r.cards[r.answer], f = r.focus, box = fit(cd.r);
  const drift = 1 + 0.05 * interpolate(t, [S.push + 0.9, S.end], [0, 1], clamp);
  const at = f ? S.aAt + word(`a${i + 1}`, f.word, true) - 0.2 : 1e6;
  const k = ease(t, at, at + 1.2);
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
        <div style={{ ...label, fontSize: 42, lineHeight: 1.1 }}>{r.artist} · {r.place}</div>
      </div>
    </AbsoluteFill>
  );
};

// --- The app, after the last answer, as in the Détails reels: a phone rises over the Noces de Cana, recognises it.
const CANA = CTA_REEL as unknown as DetailsReel; // the Joconde: the earlier episodes used the Noces de Cana
const CTA = { scan: word("cta", "scannes", true), tell: word("cta", "raconte", true), join: word("cta", "inscris", true) };
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT, f = Math.round(r * FPS);
  const recog = s2f(CTA.scan) + 4, open = s2f(CTA.tell), btn = s2f(CTA.join);
  const inn = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 110 } });
  const buzz = f >= recog && f < recog + 9 ? Math.sin((f - recog) * 2.6) * 7 : 0;
  const cta = spring({ frame: f - btn, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const line1 = interpolate(f, [4, 10, open - 5, open], [0, 1, 1, 0], clamp), line2 = interpolate(f, [open, open + 6], [0, 1], clamp);
  const txt: React.CSSProperties = { ...gilt, position: "absolute", left: 70, right: 70, top: 330, fontSize: 64, lineHeight: 1.05 };
  const iw = H * (CANA.imageSize[0] / CANA.imageSize[1]);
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

// --- The end: « Envoie-la à quelqu'un qui passerait pas les 3 niveaux » over the three answers, the follow button, then back to the first frame.
const Fin: React.FC<{ t: number }> = ({ t }) => {
  const r = t - FIN_AT, k = ease(t, FIN_END, END);
  const tw = 300, th = 300 * 0.8, gap = 24;
  const btn = spring({ frame: Math.round(r * FPS), fps: FPS, config: { damping: 13, stiffness: 150 } });
  const tapAt = FIN_AT + word("end", "abonne", true), tapped = t >= tapAt;
  const press = 1 - 0.08 * interpolate(t, [tapAt - 0.12, tapAt, tapAt + 0.12], [0, 1, 0], clamp);
  const send = 1 - 0.12 * interpolate(t, [FIN_AT + 0.35, FIN_AT + 0.45, FIN_AT + 0.6], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      {k > 0 && <Opening t={0} />}
      <AbsoluteFill style={{ opacity: ease(r, -0.12, 0.05) * (1 - k), background: BG }}>
        <Tracker done={3} on={-1} />
        {ROUNDS.map((rd, n) => {
          const cd = rd.cards[rd.answer], x = 540 - 1.5 * tw - gap + n * (tw + gap);
          return <Img key={n} src={art(cd.k)} style={{ position: "absolute", left: x, top: 420, width: tw, height: th, objectFit: "cover", opacity: fade(r, 0.05 + n * 0.1, 0.3) }} />;
        })}
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 730, fontSize: 84, lineHeight: 1.04, textWrap: "balance", opacity: fade(r, 0.05, 0.3) }}>
          Envoie-la à quelqu'un qui passerait pas les 3 niveaux.</div>
        {/* Instagram's send icon, pressed on « Envoie » */}
        <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round"
          style={{ position: "absolute", right: 90, top: 1100, transform: `scale(${pop(t, FIN_AT + 0.1) * send}) rotate(-8deg)` }}>
          <path d="M22 3 9.2 10.1M22 3l-7 18-3.4-8.6L3 9.1z" />
        </svg>
        <div style={{ position: "absolute", left: 70, top: 1120, opacity: btn, transform: `translateY(${(1 - btn) * 50}px) scale(${press})`, transformOrigin: "left center" }}>
          <div style={{ fontFamily: inter, fontSize: 44, fontWeight: 600, padding: "26px 52px", borderRadius: 999,
            background: tapped ? "transparent" : INK, color: tapped ? INK : BG, border: `3px solid ${INK}` }}>{tapped ? "Abonné ✓" : "+ Abonne-toi"}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const cp = CAPS.find((x) => t >= x.at - 0.05 && t < x.end);
  if (!cp) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 380, textAlign: "center" }}>
      <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 50, lineHeight: 1.45, color: "#141414", background: PAPER, padding: "4px 16px",
        boxShadow: "0 3px 10px rgba(0,0,0,0.35)", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{cp.text}</span>
    </div>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);
// One sound per thing seen: the three pills, the crown, the flight, the demo's verdict, then each level's timer.
const SFX = () => [
  ...[0, 1, 2].map((j) => ({ at: hw("trois") + j * 0.14, file: "sfx/sticker/pop.wav", v: 0.3 })),
  { at: hw("vrai") + 0.08, file: "sfx/app/stamp.wav", v: 0.45 },
  { at: OUT, file: "sfx/accents/swish-2.wav", v: 0.3 },
  { at: RULES, file: "sfx/accents/swish-1.wav", v: 0.25 },
  { at: rw("colle"), file: "sfx/app/correct.wav", v: 0.35 },
  { at: SLOTS[0].start, file: "sfx/accents/swish-3.wav", v: 0.25 },
  { at: CTA_AT, file: "sfx/accents/swish-4.wav", v: 0.35 },
  { at: CTA_AT + (s2f(CTA.scan) + 4) / FPS, file: "sfx/story/scan-ping.wav", v: 0.45 },
  { at: CTA_AT + CTA.join, file: "sfx/story/reel.wav", v: 0.35 },
];

const music = (t: number) => {
  let v = 0.2 - 0.08 * ease(t, SLOTS[0].qAt - 0.3, SLOTS[0].qAt + 0.3); // up front in the opening, then under the voice
  for (const S of SLOTS) v *= 1 - 0.7 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.4));
  return v * (1 - ease(t, END - 0.8, END));
};

export const PubCulture4: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const inCta = t >= CTA_AT && t < CTA_END, fin = t >= FIN_AT;
  const i = inCta || fin ? -1 : SLOTS.findIndex((S) => t < S.end);
  const S = SLOTS[i];
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: inter }}>
      {i >= 0 ? (
        <>
          {t >= S.start && t < S.push + 0.95 && <RoomView i={i} t={t} />}
          {t >= S.push + 0.3 && <Reveal i={i} t={t} />}
          {i === 0 && t < S.start + 0.9 && <Opening t={t} />}
        </>
      ) : inCta ? <Cta t={t} /> : <Fin t={t} />}
      <Caption t={t} />

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubCulture4.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      {SFX().map((x, k) => <Sfx key={`s${k}`} at={x.at} file={x.file} volume={x.v} len={1} />)}
      <Audio src={staticFile("music/vivaldi-spring.mp3")} volume={(f) => music(f / FPS)} />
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
