// « Pubs » format, culture-test version (README.md, same folder), episode 2 of the quiz series, 2026-12-14.
// Same gallery, gold lettering and app as PubQuiz; the clues are culture, not sight: painter, century, story.
// Three levels from easy to expert; the app comes between levels 2 and 3 with an hourglass counting down to level 3.
// Hook: « Test de culture au Louvre : trois niveaux, de facile à difficile. Jusqu'où tu vas ? »
// Voice src/episodes/PubCulture.script.json (Gemini « Sadachbia », one take for the whole script); bed Chopin.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import voice from "../../../public/voice/PubCulture.json";
import GRIDS from "../../../public/art/grids/grids.json";

const inter = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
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
  const timer = qAt + dur(q) + 0.15, reveal = timer + TIMER, push = reveal + 0.75, aAt = reveal + 1.35; // the wrong ones say why for ~1 s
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

// --- The hang: three full-width bands under the clues, as in the app (Inter on black, the works edge to edge).
const HEAD = 560, BH = (H - HEAD) / 3; // the clues' band, then one band per candidate
const bandTop = (j: number) => HEAD + j * BH;

// --- Lettering: the app's type, Inter on black. Things fade in; only the bands and the phone move.
const fade = (t: number, at: number, d = 0.25) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const INK = "#F5F3EF", MUTE = "#A9A6A0", BG = "#151515";
const GOLD = INK; // the hourglass and outlines
const gilt: React.CSSProperties = { fontFamily: inter, fontWeight: 800, color: INK, letterSpacing: -0.5 };
const shade = "0 4px 28px rgba(0,0,0,0.55)"; // keeps white type legible over a painting
const Gilt: React.FC<{ o: number; top: number; size: number; children: React.ReactNode; italic?: boolean }> = ({ o, top, size, children, italic }) => (
  <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top, textAlign: "center", fontSize: size, lineHeight: 1.08,
    fontWeight: italic ? 500 : 800, color: italic ? MUTE : INK, opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>{children}</div>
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


// --- A level: the clues on top, the three works in bands, the timer; the wrong ones dim and say why, the answer fills the screen.
const RoomView: React.FC<{ i: number; t: number; hook?: boolean }> = ({ i, t, hook }) => {
  const S = SLOTS[i], r = ROUNDS[i];
  const reveal = ease(t, S.reveal, S.reveal + 0.5);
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
            {cd.why && <div style={{ ...gilt, position: "absolute", left: 60, right: 60, top: BH / 2 - 36, textAlign: "center", fontSize: 60, textShadow: shade,
              opacity: reveal * ask }}>{cd.why}</div>}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, background: BG, opacity: ask }}>
        <div style={{ position: "absolute", left: 70, top: 186, fontFamily: inter, fontSize: 38, fontWeight: 500, color: MUTE, opacity: head * (1 - choose) }}>{r.level}</div>
        <div style={{ position: "absolute", left: 70, top: 186, fontFamily: inter, fontSize: 38, fontWeight: 600, color: INK, opacity: choose }}>Choisis le bon tableau</div>
        <div style={{ ...gilt, position: "absolute", right: 70, top: 168, fontSize: 64, lineHeight: 1, fontVariantNumeric: "tabular-nums",
          opacity: fade(t, S.timer - 0.3, 0.4) * (1 - reveal) }}>{count}</div>
        {r.clues.map((cl, n) => (
          <div key={n} style={{ position: "absolute", left: 70, right: 70, top: 262 + n * 128, opacity: fade(t, n ? S.clue2 : S.qAt + 0.25, 0.4) }}>
            <div style={{ fontFamily: inter, fontSize: 32, fontWeight: 500, color: MUTE }}>Indice {n + 1} :</div>
            <div style={{ ...gilt, fontSize: 60, lineHeight: 1.1, marginTop: 4 }}>{cl}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: HEAD - 10, height: 10, opacity: fade(t, S.timer - 0.3, 0.4) * (1 - reveal) }}>
          <div style={{ width: `${left * 100}%`, height: "100%", background: INK }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- The hook, in the clues' band over the first level's works: the promise, then the first level takes its place.
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const o = 1 - ease(t, SLOTS[0].qAt - 0.35, SLOTS[0].qAt - 0.05);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD - 10, background: BG, opacity: o }}>
      <div style={{ ...gilt, position: "absolute", left: 70, right: 70, top: 230, fontSize: 84, lineHeight: 1.02 }}>Test de culture au Louvre</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 424, fontFamily: inter, fontSize: 42, fontWeight: 500, color: MUTE,
        opacity: fade(t, hookAt + word("hook", "trois"), 0.3) }}>3 niveaux, de facile à difficile</div>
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
        <div style={{ position: "absolute", left: 70, right: 70, top: 1500, fontFamily: inter, fontSize: 40, fontWeight: 500, color: MUTE }}>{r.artist}</div>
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
        borderRadius: 16, background: "rgba(255,255,255,0.08)", opacity: fade(r, 0.3, 0.4) }}>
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
              <div style={{ marginTop: 12, textAlign: "center", fontFamily: inter, fontSize: 32, fontWeight: 500, color: MUTE }}>{rd.level.split(" : ")[0]}</div>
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
      <Audio src={staticFile("music/chopin-minute-waltz.mp3")} volume={(f) => music(f / FPS)} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/app/tick.mp3" volume={0.5} len={0.1} />)}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
