// « Pubs » format, quiz version (README.md, same folder). V5 of 2026-12-13, after V4's « j'aime pas l'animation, le
// texte cache le tableau révélé, les exemples sont pas bons »; the user picked, among three proposals:
// - a walk through a Louvre gallery in 3D (red walls, glass roof, parquet, gilt frames): each case is a room, its three
//   candidates hung one above the other on the end wall, Salon style; the camera walks in while the clues are read;
// - the Louvre grid « Mollien » of the app's test pack (../Animart/content/test-pack/louvre.json): famous paintings,
//   clues you can see in a second;
// - the reveal: the painting in its own box at the top (never under text), the camera goes to each clue in it and
//   circles it, the clue ticks; the title and the fact sit below.
// Voice src/episodes/PubQuiz.script.json (Gemini « Sadachbia », « Animarte » in `say`); bed Chopin's « Minute » waltz;
// the app's fonts (Inter, EB Garamond) and sounds (public/sfx/app).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/EBGaramond";
import voice from "../../../public/voice/PubQuiz.json";

const inter = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const serif = loadSerif("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
export const FPS = 30, W = 1080, H = 1920;

// The app's theme.ts: hunt.grids[2] (plum) and its accent, the grid's cell colour, ink and paper.
const C = { ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4", ink: "#111111", mute: "rgba(255,255,255,0.6)", cell: "#1A1A1A", paper: "#F6F1E7" };
const art = (n: string) => staticFile(`art/${n}/${n}.jpg`);
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: s2f(t - at), fps: FPS, config: { damping: 13, stiffness: 180 } }));

// --- The voice drives the edit.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const seg = (id: string) => voice.segments.find((s) => s.id === id)!;
const dur = (id: string) => seg(id).end - seg(id).start;
const word = (id: string, w: string, loose = false) => {
  const x = voice.words.find((v) => v.segment === id && (loose ? norm(v.text).startsWith(norm(w)) : norm(v.text) === norm(w)));
  return (x ? x.start : seg(id).start) - seg(id).start;
};
const TIMER = 3, WALK_IN = 0.7; // a room's walk starts WALK_IN before its question
const lines: { id: string; at: number }[] = [];
const hookAt = 0.2, ruleAt = hookAt + dur("hook") + 0.3;
lines.push({ id: "hook", at: hookAt }, { id: "rule", at: ruleAt });
let t0 = ruleAt + dur("rule") + 0.3;
const INTRO_END = t0;
const SLOTS = [1, 2, 3].map((n) => {
  const start = n === 1 ? 0 : t0, qAt = n === 1 ? t0 : t0 + WALK_IN, q = `q${n}`, a = `a${n}`;
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, push = reveal + 0.55, aAt = reveal + 0.9;
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.7;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, push, aAt, aDur: dur(a), end: t0 };
});
const CTA_AT = t0;
lines.push({ id: "cta", at: CTA_AT });
const END = CTA_AT + dur("cta") + 1.6;
export const SECONDS = Math.ceil(END);
const lastCase = voice.words.filter((v) => v.segment === "rule" && norm(v.text) === "case").pop();
const R = { clues: word("rule", "indices"), scan: word("rule", "scannes"),
  fill: (lastCase?.start ?? seg("rule").start + 5) - seg("rule").start, go: word("rule", "allez") };

// --- The grid « Mollien » (Louvre) and the three cases played.
const ROWS = ["Bien à l'abri", "La mer à l'horizon", "De la fumée au loin"];
const COLS = ["Un cheval s'est incrusté", "Une femme au premier rang", "Un homme lève le bras"];
type Pt = [number, number];
type Card = { k: string; r: number; why?: string };
type Round = { clues: [string, string]; cards: Card[]; answer: number; at: Pt[]; title: string; artist: string; fact: string;
  left: Card[]; right: Card[] };
const P = { radeau: 0.6794, alger: 0.777, eylau: 0.663, jaffa: 0.724, barque: 0.748, croises: 0.811 };
const ROUNDS: Round[] = [
  { clues: ["La mer à l'horizon", "Un homme lève le bras"], answer: 1, at: [[0.93, 0.37], [0.71, 0.11]],
    cards: [{ k: "barque", r: P.barque, why: "pas de mer" }, { k: "radeau", r: P.radeau }, { k: "jaffa", r: P.jaffa, why: "pas de mer" }],
    title: "Le Radeau de la Méduse", artist: "Théodore Géricault", fact: "Tout au fond, le petit bateau : c'est lui qui finira par les sauver.",
    left: [{ k: "croises", r: P.croises }, { k: "sacre", r: 0.622 }], right: [{ k: "dentelliere", r: 1.253 }, { k: "tricheur", r: 0.726 }] },
  { clues: ["Bien à l'abri", "Une femme au premier rang"], answer: 0, at: [[0.3, 0.18], [0.13, 0.52]],
    cards: [{ k: "alger", r: P.alger }, { k: "croises", r: P.croises, why: "en plein air" }, { k: "radeau", r: P.radeau, why: "en plein air" }],
    title: "Femmes d'Alger dans leur appartement", artist: "Eugène Delacroix", fact: "Il a peint ce qu'il avait vu en vrai, pendant un voyage à Alger.",
    left: [{ k: "diseuse", r: 0.756 }, { k: "arcadie", r: 0.713 }], right: [{ k: "joconde", r: 1.493 }, { k: "cana", r: 0.67 }] },
  { clues: ["De la fumée au loin", "Un cheval s'est incrusté"], answer: 2, at: [[0.53, 0.13], [0.46, 0.46]],
    cards: [{ k: "jaffa", r: P.jaffa, why: "pas de cheval" }, { k: "barque", r: P.barque, why: "pas de cheval" }, { k: "eylau", r: P.eylau }],
    title: "Napoléon sur le champ de bataille d'Eylau", artist: "Antoine-Jean Gros", fact: "Un tableau de propagande : Napoléon y joue le sauveur, au lendemain d'un massacre.",
    left: [{ k: "preteur", r: 1.053 }, { k: "sacre", r: 0.622 }], right: [{ k: "tricheur", r: 0.726 }, { k: "arcadie", r: 0.713 }] },
];
const MUSEUMS: [string, number][] = [["Musée du Louvre", 14], ["Petit Palais", 6], ["Musée de l'Orangerie", 5], ["Musée d'Orsay", 3],
  ["Musée Marmottan Monet", 2], ["Musée Jacquemart-André", 2], ["Musée Gustave-Moreau", 2]];

// --- The gallery, in CSS 3D. At the camera's stop, the end wall is seen at scale `s` (world px → screen px).
const PERSP = 1000, HW = 620, CEIL = -1350, FLOOR = 1150, LEN = 3600;
const PW = 700, GAP = 32; // the end wall's hang
const STACK_TOP = 372, STACK_BOT = 1650; // screen band the hang fills when the camera stops, between the clues and the timer
const hang = (cards: Card[]) => {
  const hs = cards.map((c) => PW * c.r), total = hs.reduce((a, b) => a + b, 0) + GAP * (cards.length - 1);
  const s = (STACK_BOT - STACK_TOP) / total;
  const yc = ((STACK_TOP + STACK_BOT) / 2 - H / 2) / s;
  let y = yc - total / 2;
  const ys = hs.map((h) => { const top = y; y += h + GAP; return top; });
  return { s, d: PERSP / s - PERSP, hs, ys }; // CSS perspective: scale = PERSP / (PERSP + distance)
};
const HANGS = ROUNDS.map((r) => hang(r.cards));

const Frame: React.FC<{ k: string; w: number; h: number; style?: React.CSSProperties; dim?: number; glow?: number }> = ({ k, w, h, style, dim = 0, glow = 0 }) => (
  <div style={{ position: "absolute", width: w, height: h, padding: 18, boxSizing: "border-box",
    background: "linear-gradient(135deg, #8A6326 0%, #E2C27A 30%, #A87B33 55%, #F0D894 75%, #7A5420 100%)",
    boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px ${C.hint}, 0 30px 60px rgba(0,0,0,0.6)` : "0 30px 60px rgba(0,0,0,0.6)", ...style }}>
    <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block",
      filter: dim ? `grayscale(${dim}) brightness(${1 - 0.6 * dim})` : undefined }} />
  </div>
);

/** One room: side walls with two paintings each, the glass roof, the parquet, the end wall with the three candidates. */
const Room: React.FC<{ i: number; cam: { y: number; z: number }; dims: number[]; glow: number }> = ({ i, cam, dims, glow }) => {
  const r = ROUNDS[i], hg = HANGS[i];
  const plane: React.CSSProperties = { position: "absolute", left: 0, top: 0, transformOrigin: "0 0" };
  // A Louvre red wall: a gilt cornice, the red silk, a picture rail, a dark wainscot with its gilt line.
  const HWALL = FLOOR - CEIL, dado = HWALL - 480;
  const wall = `linear-gradient(180deg, #2A0F0D 0px, #2A0F0D 60px, #C9A45A 60px, #E2C27A 72px, #8A6326 84px, #6E1E1E 84px, #8A2A26 ${dado * 0.6}px, #7A2422 ${dado - 12}px, #C9A45A ${dado - 12}px, #8A6326 ${dado}px, #2E1512 ${dado}px, #1E0D0B ${HWALL}px)`;
  const side = (cards: Card[], isLeft: boolean) => cards.map((c, n) => {
    const w = 640, h = w * Math.min(c.r, 1.2), z = 700 + n * 1150; // distance from the entrance
    return <Frame key={c.k + n} k={c.k} w={w} h={h} style={{ left: isLeft ? z : LEN - z - w, top: -CEIL - 150 - h / 2 }} />;
  });
  return (
    <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: "50% 50%", overflow: "hidden", background: "#1A0A08" }}>
      <div style={{ position: "absolute", left: W / 2, top: H / 2, transformStyle: "preserve-3d", transform: `translate3d(0px, ${-cam.y}px, ${cam.z}px)` }}>
        {/* Floor: parquet. */}
        <div style={{ ...plane, width: HW * 2, height: LEN, transform: `translate3d(${-HW}px, ${FLOOR}px, 0) rotateX(-90deg)`,
          background: "linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.55)), repeating-linear-gradient(90deg, #6B4524 0 88px, #5A3A1E 88px 92px, #7A5130 92px 180px, #5A3A1E 180px 184px)" }} />
        {/* Ceiling: the glass roof. */}
        <div style={{ ...plane, width: HW * 2, height: LEN, transform: `translate3d(${-HW}px, ${CEIL}px, 0) rotateX(-90deg)`,
          background: "repeating-linear-gradient(90deg, #3A332B 0 10px, transparent 10px 240px), repeating-linear-gradient(0deg, #3A332B 0 10px, transparent 10px 300px), linear-gradient(90deg, #CFC6B4, #F2ECDF, #CFC6B4)" }} />
        {/* Left wall (its x runs into the room). */}
        <div style={{ ...plane, width: LEN, height: FLOOR - CEIL, transform: `translate3d(${-HW}px, ${CEIL}px, 0) rotateY(90deg)`, background: wall }}>
          {side(r.left, true)}
        </div>
        {/* Right wall (seen from inside: it starts at the far end). */}
        <div style={{ ...plane, width: LEN, height: FLOOR - CEIL, transform: `translate3d(${HW}px, ${CEIL}px, ${-LEN}px) rotateY(-90deg)`, background: wall }}>
          {side(r.right, false)}
        </div>
        {/* End wall, the Salon hang. */}
        <div style={{ ...plane, width: HW * 2, height: FLOOR - CEIL, transform: `translate3d(${-HW}px, ${CEIL}px, ${-LEN}px)`, background: wall }}>
          {r.cards.map((c, j) => (
            <Frame key={c.k} k={c.k} w={PW} h={hg.hs[j]} dim={dims[j]} glow={j === r.answer ? glow : 0}
              style={{ left: HW - PW / 2, top: hg.ys[j] - CEIL }} />
          ))}
        </div>
      </div>
      {/* Light falls off toward the edges. */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Where the camera is in room `i` at time t: walking in, stopped before the hang, then pushed into the answer. */
const camera = (i: number, t: number) => {
  const S = SLOTS[i], hg = HANGS[i], stop = LEN - hg.d;
  const walk = interpolate(t, [S.start, S.timer], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const bob = walk < 1 ? Math.sin(t * Math.PI * 2.3) * 7 * (1 - walk) : 0;
  const z = interpolate(walk, [0, 1], [i === 0 ? 0 : 900, stop]);
  const push = ease(t, S.push, S.push + 0.55);
  const j = ROUNDS[i].answer, ty = hg.ys[j] + hg.hs[j] / 2;
  // Pushed until the answer (700 + its frame) is about 1000 px wide and centred where the reveal's box sits (y ≈ 610).
  const SC = 1000 / PW, zEnd = LEN - PERSP / SC + PERSP, yEnd = ty + (H / 2 - 610) / SC;
  return { y: bob + push * yEnd, z: z + push * (zEnd - z) };
};

const Chip: React.FC<{ label: string; s: number; on?: boolean; size?: number }> = ({ label, s, on = true, size = 46 }) => (
  <div style={{ background: on ? C.hint : "rgba(17,17,17,0.75)", color: on ? C.ink : "#fff",
    border: `3px solid ${C.hint}`, fontSize: size, fontWeight: 800, letterSpacing: "-0.02em", padding: `10px ${Math.round(size * 0.6)}px`, borderRadius: 26,
    transform: `scale(${s})`, opacity: Math.min(1, s * 1.5), boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>{label}</div>
);

/** The walk and the question for case i: the room, the clues as they are read, A/B/C, the timer, the wrong ones dim. */
const RoomView: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], hg = HANGS[i];
  const reveal = interpolate(t, [S.reveal, S.reveal + 0.35], [0, 1], clamp);
  const dims = r.cards.map((_, j) => (j === r.answer ? 0 : reveal));
  const ask = ease(t, S.qAt - 0.1, S.qAt + 0.2) * (1 - ease(t, S.push, S.push + 0.3));
  const labels = ease(t, S.timer - 0.4, S.timer); // A/B/C appear once the camera stops
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  return (
    <AbsoluteFill>
      <Room i={i} cam={camera(i, t)} dims={dims} glow={reveal} />
      <AbsoluteFill style={{ opacity: ask }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ color: "#fff", fontSize: 34, fontWeight: 700, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>Case {i + 1} sur 3</div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
            <Chip label={r.clues[0]} s={pop(t, S.qAt + 0.25)} size={36} />
            <Chip label={r.clues[1]} s={pop(t, S.clue2)} size={36} />
          </div>
        </div>
        {/* A, B, C beside the hang, and why the wrong ones fail. */}
        {r.cards.map((c, j) => {
          const y = H / 2 + hg.s * (hg.ys[j] + hg.hs[j] / 2);
          const ok = j === r.answer && reveal > 0.5;
          return (
            <React.Fragment key={c.k}>
              <div style={{ position: "absolute", left: 40, top: y - 40, width: 80, height: 80, borderRadius: 40, background: ok ? C.hint : C.paper,
                color: C.ink, fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", opacity: labels,
                boxShadow: "0 6px 18px rgba(0,0,0,0.5)" }}>{ok ? "✓" : "ABC"[j]}</div>
              {c.why && (
                <div style={{ position: "absolute", left: 0, right: 0, top: y - 30, textAlign: "center", opacity: reveal }}>
                  <span style={{ background: "rgba(17,17,17,0.85)", color: "#fff", fontSize: 38, fontWeight: 800, padding: "8px 22px", borderRadius: 20 }}>{c.why}</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1672, display: "flex", alignItems: "center", justifyContent: "center", gap: 24,
          opacity: ease(t, S.timer - 0.2, S.timer) * (1 - reveal) }}>
          <div style={{ width: 460, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.2)" }}>
            <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 7, background: C.hint }} />
          </div>
          <div style={{ width: 56, color: "#fff", fontSize: 60, fontWeight: 900, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>{count}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The answer: the painting in its own box at the top; the camera visits each clue, circles it, ticks it. Text below. */
const Reveal: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], c = r.cards[r.answer];
  const bw = 1000, bh = bw * c.r, bx = 40, by = 270;
  const k1 = S.aAt + 0.3, k2 = S.aAt + S.aDur * 0.5, k3 = S.end - 0.9;
  // Zoom keyframes: whole → clue 1 → clue 2 → whole.
  const ZM = 2.3;
  const z1 = ease(t, k1, k1 + 0.6), z2 = ease(t, k2, k2 + 0.6), z3 = ease(t, k3, k3 + 0.6);
  const zoom = 1 + (ZM - 1) * z1 * (1 - z3);
  const px = interpolate(z2, [0, 1], [r.at[0][0], r.at[1][0]]), py = interpolate(z2, [0, 1], [r.at[0][1], r.at[1][1]]);
  const tx = Math.min(0, Math.max(bw - bw * zoom, bw / 2 - px * bw * zoom)), ty = Math.min(0, Math.max(bh - bh * zoom, bh / 2 - py * bh * zoom));
  const circle = (n: 0 | 1, at: number, until: number) => {
    const d = ease(t, at + 0.45, at + 0.9), out = 1 - ease(t, until, until + 0.25);
    const cx = tx + r.at[n][0] * bw * zoom, cy = ty + r.at[n][1] * bh * zoom, rr = 95;
    const L = 2 * Math.PI * rr * 1.15;
    return d > 0 && out > 0 ? (
      <svg style={{ position: "absolute", left: 0, top: 0, width: bw, height: bh, overflow: "visible", opacity: out }}>
        <ellipse cx={cx} cy={cy} rx={rr * 1.15} ry={rr} fill="none" stroke={C.hint} strokeWidth={10} strokeLinecap="round"
          strokeDasharray={L} strokeDashoffset={L * (1 - d)} transform={`rotate(-8 ${cx} ${cy})`} />
      </svg>
    ) : null;
  };
  const inn = ease(t, S.push + 0.45, S.push + 0.6);
  const textIn = ease(t, S.aAt, S.aAt + 0.35);
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - ease(t, S.end - 0.25, S.end)), background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)` }}>
      <div style={{ position: "absolute", left: bx, top: by, width: bw, height: bh, overflow: "hidden", borderRadius: 20, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
        <Img src={art(c.k)} style={{ position: "absolute", left: 0, top: 0, width: bw, height: bh, transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${zoom})` }} />
        {circle(0, k1, k2 + 0.2)}
        {circle(1, k2, k3)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: by + bh + 28, display: "flex", justifyContent: "center", gap: 16 }}>
        <Chip label={`${t > k1 + 0.9 ? "✓ " : ""}${r.clues[0]}`} s={1} on={t > k1 + 0.9} size={34} />
        <Chip label={`${t > k2 + 0.9 ? "✓ " : ""}${r.clues[1]}`} s={1} on={t > k2 + 0.9} size={34} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: by + bh + 130, opacity: textIn, transform: `translateY(${(1 - textIn) * 30}px)` }}>
        <div style={{ fontFamily: serif, color: "#fff", fontSize: 58, fontWeight: 600, lineHeight: 1.05 }}>{r.title}</div>
        <div style={{ color: C.hint, fontSize: 34, fontWeight: 700, marginTop: 8, marginBottom: 18 }}>{r.artist}</div>
        <div style={{ color: "#fff", fontSize: 44, fontWeight: 800, lineHeight: 1.22, letterSpacing: "-0.02em" }}>{r.fact}</div>
      </div>
    </AbsoluteFill>
  );
};

/** The rule, over the first room's walk: the app's grid, its row and column light up, a painting is scanned into it. */
const GridCard: React.FC<{ t: number }> = ({ t }) => {
  const r = t - ruleAt;
  const card = pop(r, 0) * (1 - ease(t, INTRO_END - 0.4, INTRO_END));
  const rowOn = ease(r, R.clues, R.clues + 0.25), colOn = ease(r, R.clues + 0.3, R.clues + 0.55);
  const flash = interpolate(r, [R.scan + 0.1, R.scan + 0.2, R.scan + 0.6], [0, 1, 0], clamp);
  const fly = ease(r, R.scan + 0.3, R.fill);
  const hw = 180, cw = 196, g = 10, hh = 104, px = (W - (hw + 3 * cw + 3 * g)) / 2, py = 300;
  const cx = px + hw + g, cy = py + hh + g + (cw + g); // the demo cell: « La mer à l'horizon » × « Un cheval »
  const from = { x: 170, y: 1350 }, size = interpolate(fly, [0, 1], [120, cw]);
  const fx = interpolate(fly, [0, 1], [from.x, cx + cw / 2]), fy = interpolate(fly, [0, 1], [from.y, cy + cw / 2]) - Math.sin(fly * Math.PI) * 160;
  const landed = pop(r, R.fill);
  const caption = r < R.clues ? null : r < R.scan ? "2 indices = 1 tableau" : r < R.go ? "Tu le scannes : la case est à toi" : "3 cases · 3 secondes";
  const on = (v: number) => ({ background: v > 0.5 ? C.hint : "rgba(255,255,255,0.1)", color: v > 0.5 ? C.ink : "#fff" });
  const head: React.CSSProperties = { position: "absolute", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center",
    textAlign: "center", fontSize: 24, fontWeight: 700, lineHeight: 1.15, padding: 10, boxSizing: "border-box" };
  if (card <= 0) return null;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - Math.min(1, card)) * 80}px)`, opacity: Math.min(1, card * 1.5) }}>
        <div style={{ position: "absolute", left: px - 22, top: py - 22, width: hw + 3 * cw + 3 * g + 44, height: hh + 3 * cw + 3 * g + 44,
          borderRadius: 30, background: "rgba(17,17,17,0.9)", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }} />
        {COLS.map((c, j) => <div key={c} style={{ ...head, ...on(j === 0 ? colOn : 0), left: cx + j * (cw + g), top: py, width: cw, height: hh }}>{c}</div>)}
        {ROWS.map((row, i) => <div key={row} style={{ ...head, ...on(i === 1 ? rowOn : 0), left: px, top: py + hh + g + i * (cw + g), width: hw, height: cw }}>{row}</div>)}
        {Array.from({ length: 9 }, (_, n) => {
          const i = Math.floor(n / 3), j = n % 3, demo = i === 1 && j === 0;
          return (
            <div key={n} style={{ position: "absolute", left: cx + j * (cw + g), top: py + hh + g + i * (cw + g), width: cw, height: cw, borderRadius: 16,
              background: C.cell, overflow: "hidden", outline: demo && rowOn * colOn > 0.5 ? `6px solid ${C.hint}` : "none" }}>
              {demo && landed > 0 && <Img src={art("croises")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${0.9 + 0.1 * landed})` }} />}
            </div>
          );
        })}
        {caption && (
          <div style={{ position: "absolute", left: 0, right: 0, top: py + hh + 3 * cw + 3 * g + 60, textAlign: "center" }}>
            <span style={{ display: "inline-block", background: C.paper, color: C.ink, fontSize: 48, fontWeight: 900, letterSpacing: "-0.03em",
              padding: "10px 28px", borderRadius: 18, boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>{caption}</span>
          </div>
        )}
      </div>
      {fly > 0 && fly < 1 && (
        <div style={{ position: "absolute", left: fx - size / 2, top: fy - size * 0.4, width: size, height: size * 0.8, borderRadius: 12, overflow: "hidden",
          boxShadow: "0 12px 30px rgba(0,0,0,0.5)", transform: `rotate(${(1 - fly) * -10}deg)` }}>
          <Img src={art("croises")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.6 }} />
    </AbsoluteFill>
  );
};

/** The hook over the first room: « Un jeu caché dans les salles du Louvre ». */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - ease(t, ruleAt - 0.2, ruleAt + 0.1);
  const second = hookAt + word("hook", "caché");
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: o }}>
      <div style={{ display: "inline-block", background: C.paper, color: C.ink, fontSize: 88, fontWeight: 900, letterSpacing: "-0.04em", padding: "10px 34px 16px",
        borderRadius: 20, transform: "rotate(-2deg)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>Un jeu caché</div>
      <div style={{ marginTop: 18 }}>
        <span style={{ display: "inline-block", background: C.hint, color: C.ink, fontSize: 60, fontWeight: 900, letterSpacing: "-0.03em", padding: "8px 28px 12px",
          borderRadius: 18, transform: `rotate(1.5deg) scale(${pop(t, second)})`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>dans les salles du Louvre</span>
      </div>
    </div>
  );
};

/** The call to action: the score question, the museums with grids to collect, the app, the waitlist. */
const CTA = { list: word("cta", "des"), app: word("cta", "animart", true), soon: word("cta", "bientôt", true), join: word("cta", "inscris", true) };
const End: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT;
  const app = ease(r, CTA.app - 0.1, CTA.app + 0.25);
  const join = pop(r, CTA.join);
  const rowH = 100, g = 12, top = 420;
  return (
    <AbsoluteFill style={{ opacity: ease(r, 0, 0.3), background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)` }}>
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
      <div style={{ position: "absolute", left: 60, right: 60, top: 1250, textAlign: "center", opacity: app, transform: `translateY(${(1 - app) * 30}px)` }}>
        <div style={{ color: "#fff", fontSize: 96, fontWeight: 900, letterSpacing: "-0.045em", lineHeight: 1 }}>Animart</div>
        <div style={{ marginTop: 10, color: C.mute, fontSize: 38, fontWeight: 600, opacity: ease(r, CTA.soon - 0.1, CTA.soon + 0.2) }}>bientôt sur iPhone</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.hint, color: C.ink, fontSize: 42, fontWeight: 800, padding: "18px 40px", borderRadius: 40,
          transform: `scale(${join})`, opacity: Math.min(1, join * 1.5) }}>Inscris-toi à la waitlist · lien en bio</div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={Math.max(2, s2f(len))} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

// The bed: under the voice, up during each timer, out at the end.
const music = (t: number) => {
  let v = 0.12;
  for (const S of SLOTS) v = Math.max(v, 0.32 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.5)));
  return v * ease(t, 0, 0.5) * (1 - ease(t, END - 1.5, END));
};

export const PubQuiz: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = SLOTS.findIndex((S) => t < S.end);
  const S = SLOTS[i];
  return (
    <AbsoluteFill style={{ background: C.deep, fontFamily: inter }}>
      {i >= 0 ? (
        <>
          {t < S.push + 0.6 && <RoomView i={i} t={t} />}
          {t >= S.push + 0.3 && <Reveal i={i} t={t} />}
          {i === 0 && <Hook t={t} />}
          {i === 0 && t >= ruleAt && t < INTRO_END && <GridCard t={t} />}
          {/* Between two rooms: a quick fade through the dark. */}
          {i > 0 && <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t, S.start, S.start + 0.3) }} />}
        </>
      ) : <End t={t} />}

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubQuiz.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      <Sfx at={hookAt + word("hook", "caché")} file="sfx/app/paper-slide.mp3" volume={0.3} />
      <Sfx at={ruleAt + R.scan + 0.1} file="sfx/app/shutter.mp3" volume={0.5} len={0.7} />
      <Sfx at={ruleAt + R.fill} file="sfx/app/correct.wav" volume={0.5} len={0.7} />
      <Sfx at={ruleAt + R.go} file="sfx/app/medal.wav" volume={0.45} len={0.3} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.9} len={0.1} />)}
          <Sfx at={S.reveal} file="sfx/app/correct.wav" volume={0.5} len={0.7} />
          <Sfx at={S.push} file="sfx/app/paper-slide.mp3" volume={0.3} />
          <Sfx at={S.aAt + 0.3 + 0.45} file="sfx/app/pencil.mp3" volume={0.35} len={0.5} />
          <Sfx at={S.aAt + S.aDur * 0.5 + 0.45} file="sfx/app/pencil.mp3" volume={0.35} len={0.5} />
        </React.Fragment>
      ))}
      {MUSEUMS.map((_, k) => <Sfx key={`m${k}`} at={CTA_AT + CTA.list + k * 0.12} file="sfx/app/pop.mp3" volume={0.35} len={0.1} />)}
      <Sfx at={CTA_AT + CTA.join} file="sfx/app/stamp.wav" volume={0.45} len={0.4} />
    </AbsoluteFill>
  );
};
