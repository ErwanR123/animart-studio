// « Pubs » format, quiz version (README.md, same folder). V4 of 2026-12-13, after V3's « je voulais pas Lorenzo, le
// bruit de foule c'est de la merde, toute l'animation est à changer, de la musique classique, dis Animarte »:
// - the cast is Manet's *Fifer* (Orsay), cut out of his canvas like a paper puppet: he steps out of the painting in
//   Orsay's nave, hops down, then looks for a painting and scans it into the grid;
// - the app's fonts (Inter, EB Garamond for titles) and the app's own sounds (public/sfx/app), no room tone;
// - a relaxed voice (src/episodes/PubQuiz.script.json, Gemini « Sadachbia »; « Animarte » spelled out in `say`);
// - Chopin's « Minute » waltz as the bed (public/music/chopin-minute-waltz.mp3), up during each timer;
// - the call to action: grids to collect in Paris's museums, the waitlist in bio.
// Grid « La main du peintre » of the app's Orsay test pack (../Animart/content/test-pack/orsay.json).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/EBGaramond";
import voice from "../../../public/voice/PubQuiz.json";

const inter = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const serif = loadSerif("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
export const FPS = 30, W = 1080, H = 1920;

// The app's theme.ts: hunt.grids[2] (plum) and its accent, the grid's head and cell colours, ink and paper.
const C = { ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4", ink: "#111111", mute: "rgba(255,255,255,0.6)",
  head: "rgba(255,255,255,0.08)", cell: "#1A1A1A", paper: "#F6F1E7" };
const art = (n: string) => staticFile(`art/${n}/${n}.jpg`);
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: s2f(t - at), fps: FPS, config: { damping: 13, stiffness: 180 } }));

// --- The voice drives the edit: each line is placed on the timeline, the timer's three seconds sit between them.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const seg = (id: string) => voice.segments.find((s) => s.id === id)!;
const dur = (id: string) => seg(id).end - seg(id).start;
/** Seconds from the start of line `id` to its first word equal to `w` (or, loose, starting with it). */
const word = (id: string, w: string, loose = false) => {
  const x = voice.words.find((v) => v.segment === id && (loose ? norm(v.text).startsWith(norm(w)) : norm(v.text) === norm(w)));
  return (x ? x.start : seg(id).start) - seg(id).start;
};
const TIMER = 3;
const lines: { id: string; at: number }[] = [];
const hookAt = 0.25, ruleAt = hookAt + dur("hook") + 0.35;
lines.push({ id: "hook", at: hookAt }, { id: "rule", at: ruleAt });
let t0 = ruleAt + dur("rule") + 0.4;
const INTRO_END = t0;
const SLOTS = [1, 2, 3].map((n) => {
  const start = t0, q = `q${n}`, a = `a${n}`;
  const timer = start + dur(q) + 0.15, reveal = timer + TIMER, aAt = reveal + 0.5;
  const clue2 = start + word(q, "et");
  lines.push({ id: q, at: start }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.4;
  return { start, timer, reveal, full: reveal + 0.6, clue2, end: t0 };
});
const CTA_AT = t0;
lines.push({ id: "cta", at: CTA_AT });
const END = CTA_AT + dur("cta") + 1.6;
export const SECONDS = Math.ceil(END);

// Rule cues (seconds into the rule line); the painting lands on the last « case » (« la case est à toi »).
const lastCase = voice.words.filter((v) => v.segment === "rule" && norm(v.text) === "case").pop();
const R = { clues: word("rule", "indices"), look: word("rule", "cherches"), scan: word("rule", "scannes"),
  fill: (lastCase?.start ?? seg("rule").start + 5) - seg("rule").start };
const GO = word("rule", "allez");

// --- The grid « La main du peintre ».
const ROWS = ["Te regarde dans les yeux", "Regarde ailleurs", "Pas un visage"];
const COLS = ["Lisse comme une photo", "Que des petits points", "De la pâte en relief"];
const GRID = ["damegant", "mmefrance", "autoportrait", "coqs", "cirque", "arlesienne", "labourage", "bouee", "rhone"];

type Round = { clues: [string, string]; cards: { k: string; why?: string }[]; answer: number; title: string; artist: string; fact: string; zoom: { origin: string; pos?: string } };
const ROUNDS: Round[] = [
  { clues: ["Personne ne te regarde", "Que des petits points"], answer: 1,
    cards: [{ k: "mmefrance", why: "elle te regarde" }, { k: "cirque" }, { k: "arlesienne", why: "de la pâte" }],
    title: "Le Cirque", artist: "Georges Seurat", fact: "Il ne mélange jamais ses couleurs : c'est ton œil qui fait le boulot.", zoom: { origin: "47% 86%" } },
  { clues: ["Il te regarde dans les yeux", "Peinture en relief"], answer: 2,
    cards: [{ k: "damegant", why: "trop lisse" }, { k: "arlesienne", why: "regarde ailleurs" }, { k: "autoportrait" }],
    title: "Autoportrait", artist: "Vincent van Gogh", fact: "Il écrase la peinture sur la toile : tu vois chaque coup de pinceau.", zoom: { origin: "22% 30%" } },
  { clues: ["Pas un seul visage", "Lisse comme une photo"], answer: 0,
    cards: [{ k: "labourage" }, { k: "bouee", why: "des points" }, { k: "rhone", why: "de la pâte" }],
    title: "Labourage nivernais", artist: "Rosa Bonheur", fact: "La première artiste femme à recevoir la Légion d'honneur.", zoom: { origin: "50% 52%", pos: "56% 50%" } },
];

// The app's test packs (../Animart/content/test-pack): grids per museum.
const MUSEUMS: [string, number][] = [["Musée du Louvre", 14], ["Petit Palais", 6], ["Musée de l'Orangerie", 5], ["Musée d'Orsay", 3],
  ["Musée Marmottan Monet", 2], ["Musée Jacquemart-André", 2], ["Musée Gustave-Moreau", 2]];

// --- Paper pieces (bible/vox.md: hand-cut, tilted, taped, never glossy).
const Strip: React.FC<{ text: string; top: number; left: number; rot: number; s: number; size?: number; bg?: string; wrap?: number }> = ({ text, top, left, rot, s, size = 70, bg = C.paper, wrap }) => (
  <div style={{ position: "absolute", top, left, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "left center", opacity: Math.min(1, s * 2) }}>
    <div style={{ background: bg, color: C.ink, fontFamily: inter, fontSize: size, fontWeight: 900, letterSpacing: "-0.035em", padding: "10px 26px 14px",
      maxWidth: wrap, whiteSpace: wrap ? "normal" : "nowrap", lineHeight: 1.05, boxShadow: "0 10px 24px rgba(0,0,0,0.35)", clipPath: "polygon(0 4%, 3% 0, 97% 3%, 100% 0, 99% 96%, 96% 100%, 2% 97%, 0 100%)" }}>{text}</div>
    <Img src={staticFile("guide/tape.webp")} style={{ position: "absolute", width: 120, top: -26, left: -30, transform: "rotate(-24deg)", opacity: 0.9 }} />
  </div>
);

/** A photo full bleed, slowly pushed in, with a paper grain. */
const Photo: React.FC<{ k: string; t: number; from: number; to: number; dim?: number; pos?: string }> = ({ k, t, from, to, dim = 0, pos = "50% 50%" }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
      transform: `scale(${interpolate(t, [from, to], [1.0, 1.08], clamp)})` }} />
    <AbsoluteFill style={{ background: `rgba(16,12,20,${dim})` }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("art/paper/crumpled.jpg")})`, backgroundSize: "cover", mixBlendMode: "multiply", opacity: 0.18 }} />
  </AbsoluteFill>
);

// --- The Fifer as a paper puppet: keyframes of where his feet are; between two keys he hops (an arc, a squash on
// landing), a slow sway while he stands, a flip to look the other way.
const FIFER = { w: 661, h: 1380 }; // public/art/fifre/fifre-cut.png
type Key = { at: number; x: number; y: number; flip?: boolean; hop?: number };
const HOP_LEN = 0.38;
const Fifer: React.FC<{ t: number; keys: Key[]; height: number; phone?: number }> = ({ t, keys, height, phone = 0 }) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].at <= t) i++;
  const k = keys[i], next = keys[i + 1];
  // A hop starts HOP_LEN before the next key and lands on it.
  const hopP = next ? interpolate(t, [next.at - HOP_LEN, next.at], [0, 1], clamp) : 0;
  const from = hopP > 0 ? k : keys[Math.max(0, i - 1)], to = hopP > 0 ? next : k;
  const p = hopP > 0 ? Easing.inOut(Easing.quad)(hopP) : 1;
  const x = interpolate(p, [0, 1], [from.x, to.x]), y = interpolate(p, [0, 1], [from.y, to.y]);
  const lift = hopP > 0 && hopP < 1 ? Math.sin(hopP * Math.PI) * (to.hop ?? 90) : 0;
  const landed = hopP > 0 ? next.at : k.at, dt = t - landed;
  const squash = dt >= 0 && dt < 0.5 ? Math.exp(-dt * 10) * Math.cos(dt * 28) * 0.1 : 0;
  const crouch = hopP > 0 && hopP < 0.15 ? Math.sin((hopP / 0.15) * Math.PI) * 0.07 : 0;
  const flip = (hopP > 0.5 ? to : from).flip ?? false;
  const w = (height * FIFER.w) / FIFER.h;
  const sway = Math.sin(t * 2.1) * 1.6;
  return (
    <>
      <div style={{ position: "absolute", left: x - w * 0.45, top: y - 14, width: w * 0.9, height: 30, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(0,0,0,0.5), transparent)", opacity: 1 - Math.min(1, lift / 160) }} />
      <div style={{ position: "absolute", left: x - w / 2, top: y - height - lift, width: w, height, transformOrigin: "50% 100%",
        transform: `rotate(${sway + (hopP > 0 && hopP < 1 ? (to.x > from.x ? 6 : -6) * Math.sin(hopP * Math.PI) : 0)}deg) scale(${(flip ? -1 : 1) * (1 + squash * 0.8 + crouch * 0.6)}, ${1 - squash - crouch})` }}>
        <Img src={staticFile("art/fifre/fifre-cut.png")} style={{ width: "100%", height: "100%" }} />
        {/* The phone he scans with, a paper cut-out held in front of his fife. */}
        {phone > 0 && (
          <div style={{ position: "absolute", left: "8%", top: "13%", width: "26%", height: "19%", transform: `scale(${phone}) rotate(-8deg)`,
            borderRadius: 18, background: "#111", border: "5px solid #fff", boxShadow: "0 8px 20px rgba(0,0,0,0.45)", padding: 7, boxSizing: "border-box" }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 10, background: "linear-gradient(160deg, #3A2F45, #100C14)",
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "62%", height: "56%", border: `4px solid ${C.hint}`, borderRadius: 8 }} />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

/** Shot 1, the hook: Orsay's nave, the Fifer's painting as a print; he steps out of it and hops down. */
const OUT = 0.55, DOWN = 1.35; // seconds into the hook: out of the canvas, down on the floor
const ShotNave: React.FC<{ t: number }> = ({ t }) => {
  const h = t - hookAt;
  const pw = 470, ph = (pw - 28) * (2400 / 1406) + 28, px = (W - pw) / 2 - 40, py = 600; // the print, 14 px cream border
  const cw = pw - 28, chh = ph - 28, k = cw / 900; // fifre-box.png = the canvas at 900 px wide + a 20 px pad
  const outP = ease(h, OUT, OUT + 0.3);
  const empty = interpolate(h, [OUT, OUT + 0.1], [0, 1], clamp);
  const feet = { x: px + 14 + cw * 0.47, y: py + 14 + chh * 0.955 };
  const fh = chh * 0.9 * 1.18;
  return (
    <AbsoluteFill>
      <Photo k="orsay-nef" t={t} from={0} to={ruleAt} pos="50% 40%" dim={0.15} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.4) 100%)" }} />
      {/* The painting as a print: cream border; the canvas empties when he steps out of it. */}
      <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, boxSizing: "border-box", background: C.paper, padding: 14,
        boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
          <Img src={art("fifre")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          <Img src={staticFile("art/fifre/fifre-empty.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: empty }} />
        </div>
        {/* Stepping out: his cut-out, exactly over his painted self, grows and lifts off the canvas. */}
        {h >= OUT && h < OUT + 0.3 && (
          <Img src={staticFile("art/fifre/fifre-box.png")} style={{ position: "absolute", left: 14 - 20 * k, top: 14 - 20 * k, width: 940 * k, height: 1576 * k,
            transformOrigin: "47% 95%", transform: `scale(${1 + 0.18 * outP}) translateY(${-outP * 20}px)`,
            filter: `drop-shadow(0 ${20 * outP}px ${30 * outP}px rgba(0,0,0,0.5))` }} />
        )}
      </div>
      {h >= OUT + 0.3 && (
        <Fifer t={h} height={fh} keys={[
          { at: 0, x: feet.x, y: feet.y - 20 },
          { at: DOWN, x: 780, y: 1580, hop: 170 },
          { at: DOWN + 0.6, x: 780, y: 1580, flip: true },
          { at: DOWN + 1.2, x: 780, y: 1580 },
        ]} />
      )}
      <Strip text="Un jeu caché" top={290} left={90} rot={-3} s={1} size={92} />
      <Strip text="dans le musée d'Orsay" top={420} left={160} rot={2} s={pop(h, word("hook", "caché"))} size={62} bg={C.hint} />
    </AbsoluteFill>
  );
};

/** Shot 2, the rule: in a gallery, the grid; its row and column light up, the Fifer looks, scans, the cell is his. */
const ShotRule: React.FC<{ t: number }> = ({ t }) => {
  const r = t - ruleAt;
  const rowOn = ease(r, R.clues, R.clues + 0.25), colOn = ease(r, R.clues + 0.3, R.clues + 0.55);
  const cellOn = ease(r, R.look + 0.4, R.look + 0.7);
  const flash = interpolate(r, [R.scan + 0.1, R.scan + 0.2, R.scan + 0.6], [0, 1, 0], clamp);
  const panel = pop(r, 0);
  const hw = 196, cw = 222, g = 12, hh = 118, px = (W - (hw + 3 * cw + 3 * g)) / 2, py = 330;
  const cx = px + hw + g, cy = py + hh + g; // the demo cell (row 0, column 0)
  const fh = 500, base = 1680, fx = 240;
  const phoneAt = { x: fx - 70, y: base - fh * 0.78 }; // his hands
  const fly = ease(r, R.scan + 0.35, R.fill);
  const size = interpolate(fly, [0, 1], [60, cw]);
  const flyX = interpolate(fly, [0, 1], [phoneAt.x, cx + cw / 2]), flyY = interpolate(fly, [0, 1], [phoneAt.y, cy + cw / 2]) - Math.sin(fly * Math.PI) * 140;
  const landed = pop(r, R.fill);
  const keys: Key[] = [
    { at: -1, x: -200, y: base }, { at: 0.2, x: fx - 60, y: base, hop: 120 },
    { at: R.look + 0.1, x: fx, y: base, hop: 50 }, { at: R.look + 0.6, x: fx, y: base, flip: true }, { at: R.look + 1.1, x: fx, y: base },
    { at: GO + 0.05, x: fx, y: base, hop: 170 }, { at: GO + 0.5, x: fx + 20, y: base, hop: 110 },
  ];
  const caption = r < R.clues ? null : r < R.scan ? "2 indices = 1 tableau" : r < GO ? "Scanne-le : la case est à toi" : "3 cases · 3 secondes";
  const capAt = r < R.scan ? R.clues : r < GO ? R.scan : GO;
  const on = (v: number) => ({ background: v > 0.5 ? C.hint : C.head, color: v > 0.5 ? C.ink : "#fff" });
  const head: React.CSSProperties = { position: "absolute", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
    textAlign: "center", fontFamily: inter, fontSize: 26, fontWeight: 700, lineHeight: 1.15, padding: 12, boxSizing: "border-box" };
  return (
    <AbsoluteFill>
      <Photo k="orsay-salle" t={t} from={ruleAt} to={INTRO_END} dim={0.55} pos="40% 50%" />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - panel) * 80}px)`, opacity: Math.min(1, panel * 1.5) }}>
        <div style={{ position: "absolute", left: px - 24, top: py - 24, width: hw + 3 * cw + 3 * g + 48, height: hh + 3 * cw + 3 * g + 48,
          borderRadius: 32, background: "rgba(17,17,17,0.88)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }} />
        {COLS.map((c, j) => <div key={c} style={{ ...head, ...on(j === 0 ? colOn : 0), left: cx + j * (cw + g), top: py, width: cw, height: hh }}>{c}</div>)}
        {ROWS.map((row, i) => <div key={row} style={{ ...head, ...on(i === 0 ? rowOn : 0), left: px, top: cy + i * (cw + g), width: hw, height: cw }}>{row}</div>)}
        {GRID.map((k, n) => {
          const i = Math.floor(n / 3), j = n % 3, demo = n === 0;
          return (
            <div key={k} style={{ position: "absolute", left: cx + j * (cw + g), top: cy + i * (cw + g), width: cw, height: cw, borderRadius: 18,
              background: C.cell, overflow: "hidden", outline: demo && cellOn > 0 ? `${6 * cellOn}px solid ${C.hint}` : "none" }}>
              {demo && landed > 0 && <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${0.9 + 0.1 * landed})` }} />}
            </div>
          );
        })}
      </div>
      <Fifer t={r} keys={keys} height={fh} phone={r > R.scan - 0.25 && r < GO ? pop(r, R.scan - 0.25) : 0} />
      {fly > 0 && fly < 1 && (
        <div style={{ position: "absolute", left: flyX - size / 2, top: flyY - size / 2, width: size, height: size, borderRadius: 14, overflow: "hidden",
          boxShadow: "0 12px 30px rgba(0,0,0,0.5)", transform: `rotate(${(1 - fly) * -12}deg)` }}>
          <Img src={art("damegant")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: phoneAt.x - 170, top: phoneAt.y - 170, width: 340, height: 340, borderRadius: "50%",
        background: "radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0))", opacity: flash }} />
      {caption && <Strip key={caption} text={caption} top={1200} left={470} rot={-2} s={pop(r, capAt)} size={46} wrap={560} />}
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ label: string; s: number }> = ({ label, s }) => (
  <div style={{ background: C.hint, color: C.ink, fontSize: 50, fontWeight: 800, letterSpacing: "-0.02em", padding: "14px 36px", borderRadius: 26,
    transform: `scale(${s})`, opacity: Math.min(1, s * 1.5) }}>{label}</div>
);

const RoundView: React.FC<{ r: Round; i: number; t: number }> = ({ r, i, t }) => {
  const S = SLOTS[i];
  const inn = pop(t, S.start);
  const c1 = pop(t, S.start + 0.15), c2 = pop(t, S.clue2);
  const reveal = interpolate(t, [S.reveal, S.reveal + 0.35], [0, 1], clamp);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const timerOn = ease(t, S.timer - 0.2, S.timer);
  const full = ease(t, S.full, S.full + 0.45);
  const tw = 324, th = 560, gap = 20, x0 = (W - 3 * tw - 2 * gap) / 2;
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  return (
    <AbsoluteFill style={{ opacity: ease(t, S.start - 0.05, S.start + 0.25) }}>
      <AbsoluteFill style={{ opacity: 1 - full }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", color: C.mute, fontSize: 38, fontWeight: 700 }}>
          Case {i + 1} sur 3
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 370, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <Chip label={r.clues[0]} s={c1} />
          <div style={{ color: "#fff", fontSize: 44, fontWeight: 800, lineHeight: 1, opacity: c2 }}>+</div>
          <Chip label={r.clues[1]} s={c2} />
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
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", alignItems: "center", justifyContent: "center", gap: 28,
          opacity: timerOn * (1 - reveal) }}>
          <div style={{ width: 520, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 7, background: C.hint }} />
          </div>
          <div style={{ width: 60, color: "#fff", fontSize: 64, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{count}</div>
        </div>
      </AbsoluteFill>
      {full > 0 && (
        <AbsoluteFill style={{ opacity: full, overflow: "hidden" }}>
          <Img src={art(r.cards[r.answer].k)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            objectPosition: r.zoom.pos ?? "50% 50%", transformOrigin: r.zoom.origin,
            transform: `scale(${interpolate(t, [S.full, S.end], [1.05, 2.4], { ...clamp, easing: Easing.in(Easing.quad) })})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.82) 56%, rgba(0,0,0,0.9) 100%)" }} />
          <div style={{ position: "absolute", left: 72, right: 72, top: 1080, opacity: ease(t, S.full + 0.2, S.full + 0.5),
            transform: `translateY(${(1 - ease(t, S.full + 0.2, S.full + 0.5)) * 40}px)` }}>
            <div style={{ fontFamily: serif, color: "#fff", fontSize: 64, fontWeight: 600, lineHeight: 1.05 }}>{r.title}</div>
            <div style={{ color: C.hint, fontSize: 36, fontWeight: 700, marginTop: 8, marginBottom: 22 }}>{r.artist}</div>
            <div style={{ color: "#fff", fontSize: 50, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em" }}>{r.fact}</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** The call to action: the score question, the museums with grids to collect, the app, the waitlist. */
const CTA = {
  list: word("cta", "des"), app: word("cta", "animart", true), soon: word("cta", "bientôt", true), join: word("cta", "inscris", true),
};
const End: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT;
  const app = ease(r, CTA.app - 0.1, CTA.app + 0.25);
  const join = pop(r, CTA.join);
  const rowH = 100, g = 12, top = 420;
  return (
    <AbsoluteFill style={{ opacity: ease(r, 0, 0.3) }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 280, textAlign: "center", color: "#fff", fontSize: 66, fontWeight: 900, letterSpacing: "-0.03em" }}>
        T'as eu combien ?
      </div>
      {MUSEUMS.map(([name, n], i) => {
        const s = pop(r, CTA.list + i * 0.12);
        return (
          <div key={name} style={{ position: "absolute", left: 90, right: 90, top: top + i * (rowH + g), height: rowH, borderRadius: 22, background: C.cell,
            display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", boxSizing: "border-box",
            transform: `translateX(${(1 - s) * 140}px)`, opacity: Math.min(1, s * 1.5) * (1 - 0.35 * app) }}>
            <div style={{ fontFamily: serif, color: "#fff", fontSize: 42, fontWeight: 600 }}>{name}</div>
            <div style={{ color: C.hint, fontSize: 32, fontWeight: 800 }}>{n} grille{n > 1 ? "s" : ""}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, right: 340, top: 1250, textAlign: "center", opacity: app, transform: `translateY(${(1 - app) * 30}px)` }}>
        <div style={{ color: "#fff", fontSize: 96, fontWeight: 900, letterSpacing: "-0.045em", lineHeight: 1 }}>Animart</div>
        <div style={{ marginTop: 10, color: C.mute, fontSize: 38, fontWeight: 600, opacity: ease(r, CTA.soon - 0.1, CTA.soon + 0.2) }}>bientôt sur iPhone</div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 340, top: 1450, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.hint, color: C.ink, fontSize: 42, fontWeight: 800, padding: "18px 40px", borderRadius: 40,
          transform: `scale(${join})`, opacity: Math.min(1, join * 1.5) }}>Waitlist : lien en bio</div>
      </div>
      {/* The Fifer hops in beside the app's name. */}
      <Fifer t={r} height={510} keys={[{ at: -1, x: 1300, y: 1730 }, { at: CTA.app + 0.1, x: 880, y: 1730, hop: 150, flip: true }]} />
    </AbsoluteFill>
  );
};

/** One short sound at `at` seconds. */
const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

// The bed: under the voice, up during each timer, out at the end.
const music = (t: number) => {
  let v = 0.11;
  for (const S of SLOTS) v = Math.max(v, 0.3 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.5)));
  return v * ease(t, 0, 0.6) * (1 - ease(t, END - 1.5, END));
};

export const PubQuiz: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = SLOTS.findIndex((S) => t < S.end);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)`, fontFamily: inter }}>
      {t < ruleAt ? <ShotNave t={t} /> : t < INTRO_END ? (
        <AbsoluteFill style={{ opacity: 1 - ease(t, INTRO_END - 0.3, INTRO_END) }}><ShotRule t={t} /></AbsoluteFill>
      ) : i >= 0 ? <RoundView key={i} r={ROUNDS[i]} i={i} t={t} /> : <End t={t} />}

      {/* Sound: the voice, the bed, the nave's room tone, and the app's own sounds on the events you see. */}
      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubQuiz.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      <Sfx at={hookAt + OUT} file="sfx/sticker/tape-rip.wav" volume={0.4} len={0.6} />
      <Sfx at={hookAt + DOWN} file="sfx/story/hop.wav" volume={0.6} len={0.4} />
      <Sfx at={ruleAt + 0.2} file="sfx/story/hop.wav" volume={0.5} len={0.4} />
      <Sfx at={ruleAt + GO + 0.05} file="sfx/story/hop.wav" volume={0.5} len={0.4} />
      <Sfx at={hookAt + word("hook", "caché")} file="sfx/app/paper-slide.mp3" volume={0.35} len={1} />
      <Sfx at={ruleAt + R.scan + 0.1} file="sfx/app/shutter.mp3" volume={0.5} len={0.7} />
      <Sfx at={ruleAt + R.fill} file="sfx/app/correct.wav" volume={0.5} len={0.7} />
      <Sfx at={ruleAt + GO} file="sfx/app/medal.wav" volume={0.45} len={0.3} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.9} len={0.1} />)}
          <Sfx at={S.reveal} file="sfx/app/correct.wav" volume={0.5} len={0.7} />
          <Sfx at={S.full} file="sfx/app/paper-slide.mp3" volume={0.3} len={1} />
        </React.Fragment>
      ))}
      {MUSEUMS.map((_, k) => <Sfx key={`m${k}`} at={CTA_AT + CTA.list + k * 0.12} file="sfx/app/pop.mp3" volume={0.35} len={0.1} />)}
      <Sfx at={CTA_AT + CTA.app + 0.1} file="sfx/story/hop.wav" volume={0.5} len={0.4} />
      <Sfx at={CTA_AT + CTA.join} file="sfx/app/stamp.wav" volume={0.45} len={0.4} />
    </AbsoluteFill>
  );
};
