// « Pubs » format (README.md, same folder): the museum grid, a room that becomes a game. The viewer plays one cell
// in his head. Grid « La main du peintre » from the app's Orsay test pack (../Animart/content/test-pack/orsay.json),
// drawn like the app's grid story (GridStory.tsx): its plum palette (theme hunt.grids[2]), header cards, blurred
// locked cells. Times are in seconds.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const inter = loadFont("normal", { weights: ["400", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const FPS = 30, W = 1080, H = 1920, SECONDS = 20;

// theme.ts: ink, surface, accent; hunt.grids[2] (plum), gridHead, cellGround, cellVeil.
const C = { ink: "#111111", surface: "#F2F0EB", accent: "#C93B25", ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4",
  head: "rgba(255,255,255,0.08)", cell: "#1A1A1A", veil: "rgba(0,0,0,0.35)", mute: "rgba(255,255,255,0.65)", wall: "#E6E0D5" };

const art = (n: string) => staticFile(`art/${n}/${n}.jpg`);
const s2f = (s: number) => s * FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [s2f(a), s2f(b)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

// The grid, row by row, with each painting's width / height.
const ROWS = ["Te regarde dans les yeux", "Regarde ailleurs", "Pas un visage"];
const COLS = ["Lisse comme une photo", "Que des petits points", "De la pâte en relief"];
const WORKS: { k: string; ar: number }[][] = [
  [{ k: "damegant", ar: 0.71 }, { k: "mmefrance", ar: 0.71 }, { k: "autoportrait", ar: 0.82 }],
  [{ k: "coqs", ar: 1.42 }, { k: "cirque", ar: 0.81 }, { k: "arlesienne", ar: 0.79 }],
  [{ k: "labourage", ar: 1.96 }, { k: "bouee", ar: 0.97 }, { k: "rhone", ar: 1.29 }],
];
// Grid layout (px): header cards, then 3 × 3 cells.
const GL = 90, GT = 560, HEAD = 140, GAP = 14, CELL = 232;
const cx = (c: number) => GL + HEAD + GAP + c * (CELL + GAP), cy = (r: number) => GT + HEAD + GAP + r * (CELL + GAP);
// The wall: the nine paintings hung in a row, 560 px high; the camera runs along it.
const WALL_H = 560, WALL_Y = 760, WALL_GAP = 150;
const FLAT = WORKS.flat();
const WALL_X = FLAT.reduce<number[]>((xs, w, i) => [...xs, i ? xs[i - 1] + FLAT[i - 1].ar * WALL_H + WALL_GAP : 200], []);
const WALL_END = WALL_X[8] + FLAT[8].ar * WALL_H + 200;
// Found cells: the answer, then the rest of its column.
const FOUND: Record<string, number> = { cirque: 12.6, mmefrance: 13.3, bouee: 13.9 };
const COL_DONE = 14.3;

/** The platforms' own text style: white boxes, one per line, black bold text. */
const Boxes: React.FC<{ lines: string[]; top: number; size?: number; a: number; b: number }> = ({ lines, top, size = 70, a, b }) => {
  const f = useCurrentFrame();
  if (f < s2f(a) || f > s2f(b) + 6) return null;
  const s = spring({ frame: f - s2f(a), fps: FPS, config: { damping: 12, stiffness: 200 } });
  const out = interpolate(f, [s2f(b), s2f(b) + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center",
      // The first box is there on frame 0: it is the cover.
      opacity: (a === 0 ? 1 : Math.min(1, (f - s2f(a)) / 4)) * out, transform: `scale(${a === 0 ? 1 : 0.6 + 0.4 * s})` }}>
      {lines.map((l, i) => <div key={i} style={{ background: "#fff", color: C.ink, fontWeight: 700, fontSize: size, lineHeight: 1.16,
        letterSpacing: "-0.02em", padding: "12px 34px", borderRadius: 26, marginTop: i ? -12 : 0, whiteSpace: "nowrap" }}>{l}</div>)}
    </div>
  );
};

/** 0–6.5 s: the wall the camera runs past, then the nine paintings flying into the grid, which locks. */
const WallToGrid: React.FC = () => {
  const f = useCurrentFrame();
  // The run: fast along the wall, then it stops on two paintings.
  const pan = interpolate(f, [0, s2f(2.3)], [0, WALL_END - W - 700], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const speed = Math.abs(interpolate(f + 1, [0, s2f(2.3)], [0, WALL_END - W - 700], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) }) - pan);
  const fly = (i: number) => ease(f, 4 + i * 0.04, 5.2 + i * 0.04);
  const dark = ease(f, 4, 5);
  const lock = ease(f, 5.8, 6.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.wall }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)`, opacity: dark }} />
      {/* The floor line, gone with the wall. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: WALL_Y + WALL_H + 260, height: 2, background: "rgba(0,0,0,0.12)", opacity: 1 - dark }} />
      {FLAT.map((w, i) => {
        const r = Math.floor(i / 3), c = i % 3, p = fly(i);
        const ww = w.ar * WALL_H, x0 = WALL_X[i] - pan, y0 = WALL_Y;
        const x = x0 + (cx(c) - x0) * p, y = y0 + (cy(r) - y0) * p;
        const wd = ww + (CELL - ww) * p, ht = WALL_H + (CELL - WALL_H) * p;
        const found = FOUND[w.k] !== undefined && f >= s2f(FOUND[w.k]);
        const blur = found ? 0 : lock * 14;
        return (
          <div key={w.k} style={{ position: "absolute", left: x, top: y, width: wd, height: ht, borderRadius: 24 * p,
            border: `${10 * (1 - p)}px solid #B8995A`, boxShadow: `0 ${24 * (1 - p)}px ${60 * (1 - p)}px rgba(0,0,0,${0.25 * (1 - p)})`,
            overflow: "hidden", background: C.cell, filter: `blur(${Math.min(speed / 6, 18)}px)` }}>
            <Img src={art(w.k)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${blur}px)`, transform: `scale(${1 + blur / 120})` }} />
            {!found && <div style={{ position: "absolute", inset: 0, background: C.veil, opacity: lock }} />}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The grid's frame around the cells: title, header cards, the answer cell's ring, the rays and the column. */
const GridChrome: React.FC = () => {
  const f = useCurrentFrame();
  const show = ease(f, 5.2, 5.9);
  const ask = ease(f, 6.5, 6.9) * (1 - ease(f, 7.3, 7.5));
  const head = (label: string, on: boolean, style: React.CSSProperties) => (
    <div style={{ position: "absolute", ...style, borderRadius: 20, background: on ? C.hint : C.head, color: on ? C.ink : "#fff",
      display: "grid", placeItems: "center", textAlign: "center", padding: 12, fontSize: 25, fontWeight: 700, lineHeight: 1.15 }}>{label}</div>
  );
  const pulse = 1 + 0.04 * Math.sin(f / 3);
  const rays = (at: number) => {
    const t = f - s2f(at);
    if (t < 0 || t > 18) return 0;
    return Math.sin((t / 18) * Math.PI);
  };
  const ray = Math.max(...Object.values(FOUND).map(rays));
  const colOn = ease(f, COL_DONE, COL_DONE + 0.3);
  return (
    <AbsoluteFill style={{ opacity: show }}>
      <div style={{ position: "absolute", left: GL, top: GT - 150, color: C.mute, fontSize: 30, fontWeight: 600 }}>Musée d'Orsay</div>
      <div style={{ position: "absolute", left: GL, top: GT - 108, color: "#fff", fontSize: 62, fontWeight: 800, letterSpacing: "-0.03em" }}>La main du peintre</div>
      {COLS.map((l, c) => head(l, (ask > 0.5 && c === 1) || (colOn > 0 && c === 1), { left: cx(c), top: GT, width: CELL, height: HEAD }))}
      {ROWS.map((l, r) => head(l, ask > 0.5 && r === 1, { left: GL, top: cy(r), width: HEAD, height: CELL, fontSize: 25 }))}
      {/* The cell asked about. */}
      {ask > 0 && <div style={{ position: "absolute", left: cx(1) - 8, top: cy(1) - 8, width: CELL + 16, height: CELL + 16, borderRadius: 30,
        border: `8px solid ${C.hint}`, opacity: ask, transform: `scale(${pulse})` }} />}
      {/* A find lights its row and its column. */}
      {ray > 0 && <>
        <div style={{ position: "absolute", left: cx(1) + CELL / 2 - 6, top: cy(0), width: 12, height: 3 * CELL + 2 * GAP, borderRadius: 6, background: C.hint, opacity: 0.55 * ray }} />
      </>}
      {Object.entries(FOUND).map(([k, at]) => {
        const i = FLAT.findIndex(w => w.k === k), r = Math.floor(i / 3), c = i % 3, t = f - s2f(at);
        if (t < 0) return null;
        const s = spring({ frame: t, fps: FPS, config: { damping: 10, stiffness: 180 } });
        return <div key={k} style={{ position: "absolute", left: cx(c) - 4, top: cy(r) - 4, width: CELL + 8, height: CELL + 8, borderRadius: 28,
          border: `8px solid ${C.hint}`, transform: `scale(${1.15 - 0.15 * s})`, opacity: Math.min(1, t / 3) }} />;
      })}
      {colOn > 0 && <div style={{ position: "absolute", left: cx(1) - 22, top: GT - 14, width: CELL + 44, height: HEAD + 3 * (CELL + GAP) + 36, borderRadius: 40,
        border: `10px solid ${C.hint}`, boxShadow: "0 0 0 18px rgba(232,160,180,0.22)", opacity: colOn, transform: `scale(${1.06 - 0.06 * colOn})` }} />}
      {/* The app's pill under the grid. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cy(2) + CELL + 70, display: "flex", justifyContent: "center", opacity: 1 - colOn }}>
        <div style={{ background: "#fff", color: C.ink, fontSize: 36, fontWeight: 700, padding: "26px 64px", borderRadius: 99 }}>Scanner une œuvre</div>
      </div>
    </AbsoluteFill>
  );
};

/** 7.5–10.4 s: the three candidates; the viewer picks; B is right. */
const Choice: React.FC = () => {
  const f = useCurrentFrame();
  const inn = ease(f, 7.5, 7.9), reveal = ease(f, 9.7, 10);
  const out = 1 - ease(f, 10.4, 10.6);
  const C3 = [{ k: "mmefrance", why: "Elle te regarde" }, { k: "cirque", why: "" }, { k: "arlesienne", why: "De la pâte" }];
  const tw = 300, th = 420, x0 = (W - 3 * tw - 2 * 36) / 2;
  const left = 1 - interpolate(f, [s2f(7.9), s2f(9.6)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: inn * out }}>
      <AbsoluteFill style={{ background: "rgba(16,12,20,0.92)" }} />
      {C3.map((c, i) => {
        const right = i === 1;
        const s = right ? 1 + 0.12 * reveal : 1 - 0.06 * reveal;
        return (
          <div key={c.k} style={{ position: "absolute", left: x0 + i * (tw + 36), top: 720, width: tw, transform: `translateY(${(1 - inn) * 80}px) scale(${s})` }}>
            <div style={{ width: tw, height: th, borderRadius: 26, overflow: "hidden", border: `6px solid ${right && reveal > 0 ? C.hint : "transparent"}`,
              opacity: right ? 1 : 1 - 0.55 * reveal }}>
              <Img src={art(c.k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ marginTop: 22, textAlign: "center", color: "#fff", fontSize: 56, fontWeight: 800 }}>{right && reveal > 0.5 ? "✓" : "ABC"[i]}</div>
            {!right && <div style={{ textAlign: "center", color: C.mute, fontSize: 30, fontWeight: 600, opacity: reveal }}>{c.why}</div>}
          </div>
        );
      })}
      {/* The time to answer. */}
      <div style={{ position: "absolute", left: 240, right: 240, top: 1330, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.15)", opacity: 1 - reveal }}>
        <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 5, background: C.hint }} />
      </div>
    </AbsoluteFill>
  );
};

/** The Seurat close up: in at 10.4–12.2 s (« approche-toi »), out at 14.6–17.6 s (the dots become the circus). */
const Macro: React.FC<{ a: number; b: number; zoomIn: boolean }> = ({ a, b, zoomIn }) => {
  const f = useCurrentFrame();
  if (f < s2f(a) - 1 || f > s2f(b) + 8) return null;
  const p = interpolate(f, [s2f(a), s2f(b)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const z = zoomIn ? 1 + 1.8 * p : 2.8 - 1.8 * p;
  const fade = Math.min(ease(f, a - 0.05, a + 0.25), 1 - ease(f, b, b + 0.25));
  return (
    <AbsoluteFill style={{ opacity: fade, background: C.deep, overflow: "hidden" }}>
      <Img src={art("cirque")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
        transformOrigin: "47% 86%", transform: `scale(${z})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

/** 15–17.6 s: what the full column teaches (the column's fact in the pack). */
const Lesson: React.FC = () => {
  const f = useCurrentFrame();
  const inn = ease(f, 15.2, 15.6), out = 1 - ease(f, 17.6, 17.8);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1080, opacity: inn * out, transform: `translateY(${(1 - inn) * 60}px)`,
      background: "#fff", color: C.ink, borderRadius: 40, padding: "44px 52px" }}>
      <div style={{ fontSize: 30, fontWeight: 700, color: C.accent, marginBottom: 14 }}>Colonne complète · tu as appris</div>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
        Seurat et Signac posent les couleurs côte à côte, sans les mélanger. C'est ton œil qui les mélange.
      </div>
    </div>
  );
};

export const PubSalle: React.FC = () => {
  const f = useCurrentFrame();
  const gridOn = f < s2f(7.5) || (f > s2f(12.2) && f < s2f(14.8));
  return (
    <AbsoluteFill style={{ background: C.deep, fontFamily: inter, color: "#fff" }}>
      {gridOn && <><WallToGrid /><GridChrome /></>}
      {/* 0–4 s: the problem */}
      <Boxes a={0} b={2.3} top={300} lines={["Au musée, tu passes", "devant les tableaux…"]} />
      <Boxes a={1.3} b={2.3} top={1440} lines={["…comme ça."]} />
      <Boxes a={2.5} b={3.9} top={300} lines={["Et tu ressors", "sans rien avoir regardé."]} />
      {/* 4–7.5 s: the room becomes a grid */}
      <Boxes a={4.0} b={5.6} top={240} size={66} lines={["Et si chaque salle", "devenait un jeu ?"]} />
      <Boxes a={5.9} b={7.4} top={1440} size={58} lines={["Un tableau coche", "sa ligne ET sa colonne."]} />
      {/* 7.5–10.4 s: the viewer plays */}
      {f >= s2f(7.3) && f < s2f(10.7) && <Choice />}
      <Boxes a={7.6} b={10.3} top={300} size={64} lines={["Regarde ailleurs", "+ que des petits points.", "Lequel ?"]} />
      {/* 10.4–12.2 s: look closely */}
      <Macro a={10.4} b={12.2} zoomIn />
      <Boxes a={10.6} b={12.1} top={300} lines={["Approche-toi :", "que des points."]} />
      {/* 12.2–14.8 s: found, the column fills */}
      <Boxes a={14.3} b={14.8} top={240} size={66} lines={["Colonne complète !"]} />
      {/* 14.8–17.8 s: the dots become a painting; the lesson */}
      <Macro a={14.8} b={17.8} zoomIn={false} />
      <Lesson />
      {/* 17.8–20 s: the waitlist */}
      {f >= s2f(17.8) && (
        <AbsoluteFill style={{ background: C.ink, display: "grid", placeContent: "center", justifyItems: "center", gap: 40, textAlign: "center",
          opacity: ease(f, 17.8, 18.1) }}>
          <div style={{ fontSize: 160, fontWeight: 900, letterSpacing: "-0.06em", lineHeight: 1 }}>Animart</div>
          <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, opacity: 0.8, maxWidth: 820 }}>Chaque salle du musée devient une grille.</div>
          <div style={{ fontSize: 44, fontWeight: 700, padding: "32px 56px", borderRadius: 99, background: C.accent, marginTop: 24 }}>Commente ORSAY pour jouer en premier</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
