// « Pubs » format, culture-test version (README.md, same folder), episode 2 of the quiz series, 2026-12-14.
// Same gallery, gold lettering and app as PubQuiz; the clues are culture, not sight: painter, century, story.
// Three levels from easy to expert; the app comes between levels 2 and 3 with an hourglass counting down to level 3.
// Hook: « Test de culture au Louvre : trois niveaux, de facile à difficile. Jusqu'où tu vas ? »
// Voice src/episodes/PubCulture.script.json (Gemini « Sadachbia », one take for the whole script); bed Chopin.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/EBGaramond";
import voice from "../../../public/voice/PubCulture.json";
import GRIDS from "../../../public/art/grids/grids.json";

const inter = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
const serif = loadSerif("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily;
loadSerif("italic", { weights: ["500"], subsets: ["latin"] });
export const FPS = 30, W = 1080, H = 1920;

// The app's theme.ts: hunt.grids[2] (plum) and its accent, the grid's cell colour, ink and paper.
const C = { wall: "#1B1714", ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4", ink: "#111111", mute: "rgba(255,255,255,0.6)", cell: "#1A1A1A", paper: "#F6F1E7" };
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
type Slot = { start: number; qAt: number; clue2: number; timer: number; reveal: number; push: number; aAt: number; aDur: number; end: number };
let CTA_AT = 0, CTA_END = 0;
const SLOTS: Slot[] = [1, 2, 3].map((n) => {
  if (n === 3) {
    CTA_AT = t0;
    lines.push({ id: "cta", at: CTA_AT });
    CTA_END = CTA_AT + dur("cta") + 0.9;
    t0 = CTA_END;
  }
  const start = n === 1 ? -100 : t0, qAt = t0, q = `q${n}`, a = `a${n}`; // the first room is already there at frame 0
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, push = reveal + 0.3, aAt = reveal + 0.95;
  lines.push({ id: q, at: qAt }, { id: a, at: aAt });
  t0 = aAt + dur(a) + 0.6;
  return { start, qAt, clue2: qAt + word(q, "et"), timer, reveal, push, aAt, aDur: dur(a), end: t0 };
});
const FIN_AT = t0, ASK_AT = FIN_AT + 0.15; // « T'es allé jusqu'à quel niveau ? Dis-moi en commentaire. »
lines.push({ id: "end", at: ASK_AT });
const FIN_END = ASK_AT + dur("end") + 0.3;
const LOOP = 0.9; // back to the first frame
const END = FIN_END + LOOP;
export const SECONDS = Math.ceil(END * FPS) / FPS;

// --- The three levels. Each clue fits two of the three paintings; only the answer fits both. Sources in README.md.
type Card = { k: string; r: number; why?: string; pos?: string }; // pos: the crop on the wall (object-position)
type Round = { level: string; clues: [string, string]; cards: Card[]; answer: number; title: string; artist: string; left: Card[]; right: Card[];
  focus?: { x: number; y: number; z: number; word: string } }; // the anecdote's detail, zoomed on when it is said
const P = { joconde: 1.493, radeau: 0.679, sacre: 0.622, diseuse: 0.756, tricheur: 0.726, dentelliere: 1.253, cana: 0.67,
  arcadie: 0.713, preteur: 1.053, alger: 0.777, eylau: 0.663, jaffa: 0.724, barque: 0.748, croises: 0.811 };
const POS: Partial<Record<keyof typeof P, string>> = { joconde: "50% 22%", dentelliere: "50% 35%", preteur: "50% 40%" };
const c = (k: keyof typeof P, why?: string): Card => ({ k, r: P[k], why, pos: POS[k] });
// Each wrong one must *seem* to fit a clue to an ordinary viewer (what they know or see), so they doubt; harder each level.
const ROUNDS: Round[] = [
  { level: "Niveau 1 : facile", clues: ["Peint par un Italien", "Une seule personne dessus"], answer: 1,
    cards: [c("diseuse", "deux personnes"), c("joconde"), c("dentelliere", "Vermeer, un Hollandais")],
    title: "La Joconde", artist: "Léonard de Vinci", left: [c("croises"), c("alger")], right: [c("eylau"), c("jaffa")] },
  { level: "Niveau 2 : moyen", clues: ["Une histoire vraie", "Peint avant 1810"], answer: 2,
    cards: [c("radeau", "peint en 1819"), c("cana", "un épisode de la Bible"), c("sacre")],
    title: "Le Sacre de Napoléon", artist: "Jacques-Louis David", focus: { x: 0.45, y: 0.5, z: 3.6, word: "mère" },
    left: [c("preteur"), c("arcadie")], right: [c("barque"), c("croises")] },
  { level: "Niveau 3 : difficile", clues: ["Quelqu'un se fait arnaquer", "Peint au XVIe siècle"], answer: 0,
    cards: [c("diseuse"), c("preteur", "personne ne triche"), c("tricheur", "peint vers 1636")],
    title: "La Diseuse de bonne aventure", artist: "Caravage", focus: { x: 0.44, y: 0.73, z: 2.6, word: "regarde" },
    left: [c("jaffa"), c("eylau")], right: [c("arcadie"), c("alger")] },
];

// --- The gallery, in CSS 3D. At the camera's stop, the end wall is seen at scale `s` (world px → screen px).
const PERSP = 1000, HW = 620, CEIL = -1350, FLOOR = 1150, LEN = 3600;
const PW = 700, GAP = 32; // the end wall's hang
const STACK_TOP = 420, STACK_BOT = 1650; // screen band the hang fills when the camera stops, between the clues and the timer
// On the end wall every candidate shows in the same wide frame (cropped): three tall-and-wide mixes left them small.
const DR = 0.56;
const hang = (cards: Card[]) => {
  const hs = cards.map(() => PW * DR), total = hs.reduce((a, b) => a + b, 0) + GAP * (cards.length - 1);
  const s = (STACK_BOT - STACK_TOP) / total;
  const yc = ((STACK_TOP + STACK_BOT) / 2 - H / 2) / s;
  let y = yc - total / 2;
  const ys = hs.map((h) => { const top = y; y += h + GAP; return top; });
  return { s, d: PERSP / s - PERSP, hs, ys }; // CSS perspective: scale = PERSP / (PERSP + distance)
};
const HANGS = ROUNDS.map((r) => hang(r.cards));

const Frame: React.FC<{ k: string; w: number; h: number; style?: React.CSSProperties; dim?: number; pos?: string }> = ({ k, w, h, style, dim = 0, pos }) => (
  <div style={{ position: "absolute", width: w, height: h, padding: 18, boxSizing: "border-box",
    background: "linear-gradient(135deg, #8A6326 0%, #E2C27A 30%, #A87B33 55%, #F0D894 75%, #7A5420 100%)",
    boxShadow: "0 24px 40px rgba(0,0,0,0.35)", ...style }}>
    <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block",
      filter: dim ? `grayscale(${dim}) brightness(${1 - 0.6 * dim})` : undefined }} />
  </div>
);

/** One room: side walls with two paintings each, the glass roof, the parquet, the end wall with the three candidates. */
const Room: React.FC<{ i: number; cam: { y: number; z: number }; dims: number[] }> = ({ i, cam, dims }) => {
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
            <Frame key={c.k} k={c.k} w={PW} h={hg.hs[j]} dim={dims[j]} pos={c.pos}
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
  const push = ease(t, S.push, S.push + 0.85);
  const j = ROUNDS[i].answer, ty = hg.ys[j] + hg.hs[j] / 2;
  // Pushed until the answer's canvas (inside its 18 px frame) is the screen's width, centred: the reveal starts there.
  const SC = W / (PW - 36), zEnd = LEN - PERSP / SC + PERSP;
  return { y: bob + push * ty, z: z + push * (zEnd - z) };
};


// --- Lettering. Every text is painted gold, as on a museum wall; things fade in, only the camera and the phone move.
const fade = (t: number, at: number, d = 0.25) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const GOLD = "#E8C77E";
const gilt: React.CSSProperties = { fontFamily: serif, fontWeight: 500, color: GOLD, textShadow: "0 2px 0 #4A2E0E, 0 0 28px rgba(18,6,4,0.75)" };
const Gilt: React.FC<{ o: number; top: number; size: number; children: React.ReactNode; italic?: boolean }> = ({ o, top, size, children, italic }) => (
  <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top, textAlign: "center", fontSize: size, lineHeight: 1.08, fontStyle: italic ? "italic" : "normal",
    opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>{children}</div>
);

// --- The app, rebuilt from its code at the device's 390×844 pt (Animart repo: features/hunt/screens/Room.tsx, theme.ts,
// i18n/sections/hunt.ts). The grids and their works come from the app's test pack (public/art/grids/grids.json).
type G = (typeof GRIDS)[number];
const A = { ink: "#111111", surface: "#F2F0EB", outline: "#E1DED7", placeholder: "#E9E6E0", muted: "#6B6862", caption: "rgba(0,0,0,0.6)" };
const gimg = (k: string) => staticFile(`art/grids/${k}.jpg`);
const MOL = GRIDS[0]; // « Le romantisme qui crie », the grid of the quiz
const DEMO = 3, PLAYED = [5, 1, 6]; // croisés (mer × cheval); then Radeau, Alger, Eylau, the cases of the quiz

/** A cell: the work found (picture and title) or still to find (its picture blurred and the « Indices » pill). */
const Cell: React.FC<{ k: string; title: string; w: number; h: number; found: number; ring?: boolean; caption?: boolean }> = ({ k, title, w, h, found, ring, caption = true }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 10, overflow: "hidden", background: A.placeholder, flexShrink: 0,
    outline: ring ? `3px solid ${C.hint}` : "none", outlineOffset: 1 }}>
    <Img src={gimg(k)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(9px)", transform: "scale(1.25)" }} />
    {found < 1 && (
      <div style={{ position: "absolute", right: 6, bottom: 6, height: 22, padding: "0 7px", borderRadius: 11, background: "#fff", display: "flex", alignItems: "center", gap: 3,
        fontSize: 10, fontWeight: 600, color: A.ink, opacity: 1 - found }}>
        <svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke={A.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" /></svg>
        {w >= 80 ? "Indices" : null}
      </div>
    )}
    {found > 0 && (
      <div style={{ position: "absolute", inset: 0, opacity: found, transform: `scale(${1.08 - 0.08 * found})` }}>
        <Img src={gimg(k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {caption && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "3px 7px", background: A.caption, color: "#fff", fontSize: 10, fontWeight: 500,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>}
      </div>
    )}
  </div>
);

/** The room's grid screen (Room.tsx): the pill, the title, the help line, the table, the Scanner button. */
const GridScreen: React.FC<{ found: number[]; litRow?: number; litCol?: number; ring?: number; rings?: number[] }> = ({ found, litRow = -1, litCol = -1, ring = -1, rings = [] }) => {
  const n = MOL.cols.length, label = 74, gap = 6, cw = (390 - 32 - label - n * gap) / n;
  const mark = (on: boolean): React.CSSProperties => on ? { background: C.hint, borderRadius: 5, boxShadow: `0 0 0 3px ${C.hint}` } : {};
  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", color: A.ink, fontFamily: inter }}>
      <div style={{ position: "absolute", left: 28, top: 16, fontSize: 16, fontWeight: 600 }}>9:41</div>
      <div style={{ position: "absolute", left: 16, top: 56, display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: A.surface, display: "grid", placeItems: "center", fontSize: 22 }}>‹</div>
        <div style={{ height: 40, borderRadius: 20, background: A.surface, display: "flex", alignItems: "center", padding: "0 16px", gap: 10, fontSize: 14, fontWeight: 600 }}>
          Salle Mollien<span style={{ width: 1.5, height: 18, background: A.outline }} />Niveau 1</div>
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 118, fontSize: 26, lineHeight: "30px", fontWeight: 600, letterSpacing: "-0.02em" }}>{MOL.title}</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 154, fontSize: 13, lineHeight: "17px", color: A.muted }}>Les cases floues sont à trouver : touche-les pour leurs indices.</div>
      <div style={{ position: "absolute", left: 16, top: 206 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap }}>
          <div style={{ width: label }} />
          {MOL.cols.map((c, j) => <div key={c} style={{ width: cw, fontSize: 12.5, lineHeight: "15px", fontWeight: 600, paddingBottom: 4 }}><span style={mark(j === litCol)}>{c}</span></div>)}
        </div>
        {MOL.rows.map((r, i) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap, marginTop: gap }}>
            <div style={{ width: label, fontSize: 12.5, lineHeight: "15px", fontWeight: 600 }}><span style={mark(i === litRow)}>{r}</span></div>
            {[0, 1, 2].map((j) => { const x = i * 3 + j, c = MOL.cells[x]; return <Cell key={c.k} k={c.k} title={c.title} w={cw} h={cw * 1.15} found={found[x] ?? 0} ring={x === ring || (rings[x] ?? 0) > 0.5} />; })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 34, height: 54, borderRadius: 27, background: A.ink, color: "#fff", display: "flex", alignItems: "center",
        justifyContent: "center", gap: 10, fontSize: 17, fontWeight: 600 }}>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></svg>
        Scanner une œuvre</div>
    </div>
  );
};

/** The collection: every museum's grid, full of paintings or still to fill. Laid out once, scrolled by `scroll`. */
const SHELF: { g: number; found: number[] }[] = [
  { g: 0, found: [DEMO, PLAYED[0], PLAYED[1]] }, { g: 3, found: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, { g: 1, found: [0, 1, 2, 3] }, { g: 2, found: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  { g: 5, found: [0, 1, 2, 4, 6, 7] }, { g: 4, found: [0, 1, 2, 3] }, { g: 7, found: [0, 1, 2, 3] }, { g: 6, found: [0, 1] },
];
const CARD = (g: G) => {
  const n = g.cols.length, label = 62, gap = 5, cw = (390 - 32 - 28 - label - n * gap) / n;
  return { n, label, gap, cw, h: 14 + 46 + 8 + 44 + g.rows.length * (cw * 1.05 + gap) + 14 };
};
const SHELF_TOP = 130;
const shelfY = SHELF.map((_, i) => SHELF_TOP + SHELF.slice(0, i).reduce((a, s) => a + CARD(GRIDS[s.g]).h + 14, 0));
const Collection: React.FC<{ scroll: number }> = ({ scroll }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F7F6F3", color: A.ink, fontFamily: inter, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: -scroll }}>
      <div style={{ position: "absolute", left: 24, top: 60, fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em" }}>Mes grilles</div>
      <div style={{ position: "absolute", left: 24, top: 98, fontSize: 13, color: A.muted }}>8 grilles commencées dans 7 musées de Paris</div>
      {SHELF.map((s, i) => {
        const g = GRIDS[s.g], L = CARD(g), done = s.found.length === g.cells.length;
        return (
          <div key={i} style={{ position: "absolute", left: 16, right: 16, top: shelfY[i], height: L.h, boxSizing: "border-box", padding: 14, borderRadius: 18, background: "#fff", border: `1px solid ${A.outline}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", height: 46 }}>
              <div><div style={{ fontSize: 16, fontWeight: 600 }}>{g.museum}</div><div style={{ fontSize: 12.5, color: A.muted, marginTop: 2 }}>{g.title}</div></div>
              <div style={{ height: 24, padding: "0 10px", borderRadius: 12, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center",
                background: done ? A.ink : A.surface, color: done ? "#fff" : A.ink }}>{done ? "Complète" : `${s.found.length}/${g.cells.length}`}</div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: L.gap, marginTop: 8, height: 44 }}>
              <div style={{ width: L.label }} />
              {g.cols.map((c) => <div key={c} style={{ width: L.cw, fontSize: 10.5, lineHeight: "13px", fontWeight: 600, paddingBottom: 3 }}>{c}</div>)}
            </div>
            {g.rows.map((r, ri) => (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: L.gap, marginTop: L.gap }}>
                <div style={{ width: L.label, fontSize: 10.5, lineHeight: "13px", fontWeight: 600 }}>{r}</div>
                {g.cols.map((_, ci) => { const x = ri * L.n + ci, c = g.cells[x]; return <Cell key={c.k} k={c.k} title={c.title} w={L.cw} h={L.cw * 1.05} found={s.found.includes(x) ? 1 : 0} caption={false} />; })}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  </div>
);

/** A phone: the 390×844 screen in a black frame 470 wide, placed by its centre (cx, cy) and scale s. */
const PK = 450 / 390;
const Phone: React.FC<{ cx: number; cy: number; s: number; rot?: number; children: React.ReactNode }> = ({ cx, cy, s, rot = 0, children }) => (
  <div style={{ position: "absolute", left: cx - 235, top: cy - 497, width: 470, height: 994, boxSizing: "border-box", borderRadius: 64, border: "10px solid #0C0B0A",
    overflow: "hidden", background: "#000", transform: `scale(${s}) rotate(${rot}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
    <div style={{ width: 390, height: 844, transform: `scale(${PK})`, transformOrigin: "0 0", position: "relative" }}>{children}</div>
  </div>
);
/** Where the phone must sit, at scale s, for screen point (px, py) to land on video point (vx, vy). */
const aim = (px: number, py: number, s: number, vx: number, vy: number) => ({ cx: vx - (10 + px * PK - 235) * s, cy: vy - (10 + py * PK - 497) * s, s });
const mix = (a: { cx: number; cy: number; s: number }, b: { cx: number; cy: number; s: number }, k: number) =>
  ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s: a.s + (b.s - a.s) * k });


// --- Shared pieces of the end screens.
const Blur: React.FC = () => (
  <Img src={staticFile("art/quiz/gallery.jpg")} style={{ position: "absolute", inset: -40, width: W + 80, height: H + 80, objectFit: "cover", filter: "blur(18px) brightness(0.4)" }} />
);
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


// --- A room: the clues painted above the hang, A/B/C, the timer, the wrong ones dim and say why.
const RoomView: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const S = SLOTS[i], r = ROUNDS[i], hg = HANGS[i];
  const reveal = ease(t, S.reveal, S.reveal + 0.5);
  const dims = r.cards.map((_, j) => (j === r.answer ? 0 : reveal));
  const ask = 1 - ease(t, S.push, S.push + 0.45);
  const labels = ease(t, S.timer - 0.5, S.timer);
  const choose = ease(t, S.timer - 0.5, S.timer);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  return (
    <AbsoluteFill>
      <Room i={i} cam={camera(i, t)} dims={dims} />
      <AbsoluteFill style={{ opacity: ask }}>
        <Gilt o={fade(t, S.qAt - 0.1) * (1 - choose)} top={204} size={40} italic>{r.level}</Gilt>
        <Gilt o={choose} top={204} size={44} italic>Choisis le bon tableau</Gilt>
        <Gilt o={fade(t, S.qAt + 0.25, 0.4)} top={262} size={52}><i style={{ opacity: 0.75 }}>Indice 1 :</i> {r.clues[0]}</Gilt>
        <Gilt o={fade(t, S.clue2, 0.4)} top={330} size={52}><i style={{ opacity: 0.75 }}>Indice 2 :</i> {r.clues[1]}</Gilt>
        {r.cards.map((cd, j) => {
          const y = H / 2 + hg.s * (hg.ys[j] + hg.hs[j] / 2);
          const ok = j === r.answer && reveal > 0.5;
          return (
            <React.Fragment key={cd.k}>
              <div style={{ ...gilt, position: "absolute", left: 0, width: W / 2 - hg.s * PW / 2, top: y - 44, textAlign: "center", fontStyle: "italic", fontSize: 80, lineHeight: "88px",
                color: ok ? "#F6E3B0" : GOLD, opacity: labels * (1 - 0.6 * dims[j]) }}>{"ABC"[j]}</div>
              {cd.why && <div style={{ ...gilt, position: "absolute", left: 60, right: 60, top: y - 30, textAlign: "center", fontStyle: "italic", fontSize: 50, opacity: reveal }}>{cd.why}</div>}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1676, display: "flex", alignItems: "center", justifyContent: "center", gap: 28,
          opacity: fade(t, S.timer - 0.3, 0.4) * (1 - reveal) }}>
          <div style={{ width: 420, height: 4, background: "rgba(232,199,126,0.25)" }}><div style={{ width: `${left * 100}%`, height: "100%", background: GOLD }} /></div>
          <div style={{ ...gilt, width: 40, fontSize: 68, lineHeight: 1 }}>{count}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// --- The hook, over the first room: the promise, then the first level takes its place.
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - ease(t, SLOTS[0].qAt - 0.35, SLOTS[0].qAt - 0.05);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <Gilt o={fade(t, hookAt, 0.3)} top={214} size={70}>Test de culture au Louvre</Gilt>
      <Gilt o={fade(t, hookAt + word("hook", "trois"), 0.3)} top={300} size={46} italic>3 niveaux, de facile à difficile</Gilt>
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
    <AbsoluteFill style={{ opacity: ease(t, S.push + 0.55, S.push + 0.9) * (1 - ease(t, S.end - 0.45, S.end)), background: C.wall }}>
      <Img src={art(cd.k)} style={{ position: "absolute", left, top, width: pw, height: ph }} />
      <div style={{ opacity: titles }}>
        <Gilt o={1} top={1430} size={58}>{r.title}</Gilt>
        <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 1504, textAlign: "center", fontSize: 38, fontStyle: "italic" }}>{r.artist}</div>
      </div>
    </AbsoluteFill>
  );
};

// --- The app, between levels 2 and 3: the grid, every museum's grid, the brand; an hourglass counts down to level 3.
const CTA = { chercher: word("cta", "chercher", true), chaque: word("cta", "chacun", true), histoire: word("cta", "histoire", true),
  app: word("cta", "animart", true), join: word("cta", "waitlist", true) };
const base = { cx: 540, cy: 1010, s: 1.25 };
const LEFT = MOL.cells.map((_, x) => x).filter((x) => x !== DEMO && x !== PLAYED[0] && x !== PLAYED[1]);
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT;
  const toList = fade(r, CTA.chaque - 0.15, 0.5);
  const scroll = interpolate(r, [CTA.chaque + 0.2, CTA.app], [0, shelfY[6] - 160], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const zin = ease(r, CTA.histoire - 0.3, CTA.histoire + 0.4), zout = ease(r, CTA.app - 0.6, CTA.app), brand = ease(r, CTA.app - 0.2, CTA.app + 0.5);
  const close = aim(195, 520, 2.4, 540, 960);
  const small = { cx: 540, cy: 760, s: 0.72 };
  let Pp = mix(base, close, zin * (1 - zout));
  Pp = mix(Pp, small, brand);
  const found = MOL.cells.map((_, x) => (x === DEMO || x === PLAYED[0] || x === PLAYED[1] ? 1 : 0));
  const step = (CTA.chaque - CTA.chercher) / LEFT.length;
  const rings = MOL.cells.map((_, x) => (LEFT.includes(x) ? fade(r, CTA.chercher + LEFT.indexOf(x) * step, 0.05) : 0));
  return (
    <AbsoluteFill style={{ opacity: ease(r, 0, 0.45) * (1 - ease(t, CTA_END - 0.45, CTA_END)) }}>
      <Blur />
      <Phone cx={Pp.cx} cy={Pp.cy} s={Pp.s}>
        <GridScreen found={found} rings={rings} />
        <div style={{ position: "absolute", inset: 0, opacity: toList }}><Collection scroll={scroll} /></div>
      </Phone>
      <Gilt o={brand} top={1250} size={110}>Animart</Gilt>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1386, textAlign: "center", fontFamily: inter, fontSize: 36, fontWeight: 500, color: C.paper, opacity: 0.8 * brand }}>Bientôt sur iPhone</div>
      <Gilt o={fade(r, CTA.join - 0.1)} top={1450} size={52} italic>Inscris-toi à la waitlist, lien en bio</Gilt>
      <div style={{ position: "absolute", left: "50%", top: 190, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 18, padding: "14px 28px 14px 22px",
        borderRadius: 16, background: "rgba(24,14,10,0.82)", opacity: fade(r, 0.3, 0.4) }}>
        <Hourglass turn={ease(r, 0.3, 0.9)} k={interpolate(t, [CTA_AT + 0.9, CTA_END], [0, 1], clamp)} />
        <div style={{ ...gilt, fontSize: 46, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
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
      {k > 0 && <RoomView i={0} t={0} />}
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
              <div style={{ ...gilt, marginTop: 12, textAlign: "center", fontSize: 32, fontStyle: "italic" }}>{rd.level.split(" : ")[0]}</div>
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
  for (const S of SLOTS) v = Math.max(v, 0.32 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.5)));
  return v * ease(t, 0, 0.3) * (1 - ease(t, END - 0.8, END));
};

export const PubCulture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const inCta = t >= CTA_AT && t < CTA_END, fin = t >= FIN_AT;
  const i = inCta || fin ? -1 : SLOTS.findIndex((S) => t < S.end);
  const S = SLOTS[i];
  return (
    <AbsoluteFill style={{ background: C.wall, fontFamily: inter }}>
      {i >= 0 ? (
        <>
          {t < S.push + 0.95 && <RoomView i={i} t={t} />}
          {t >= S.push + 0.3 && <Reveal i={i} t={t} />}
          {i === 0 && <Hook t={t} />}
          {i > 0 && <AbsoluteFill style={{ background: "#000", opacity: 1 - ease(t, S.start, S.start + 0.5) }} />}
        </>
      ) : inCta ? <Cta t={t} /> : <Fin t={t} />}

      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubCulture.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.5} len={0.1} />)}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
