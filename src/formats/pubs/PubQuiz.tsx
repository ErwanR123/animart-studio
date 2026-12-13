// « Pubs » format, quiz version (README.md, same folder). V2 of 2026-12-13, after « on n'explique pas le concept, pas
// de call to action, questions trop abstraites »: a host's voice (src/episodes/PubQuiz.script.json), a suspense bed,
// the grid explained first, three cells to guess in three seconds, then a spoken call to action.
// Grid « La main du peintre » of the app's Orsay test pack (../Animart/content/test-pack/orsay.json).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import voice from "../../../public/voice/PubQuiz.json";

const inter = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const FPS = 30, W = 1080, H = 1920;

// theme.ts hunt.grids[2] (plum), its accent, and the grid's head and cell colours.
const C = { ground: "#3A2F45", deep: "#100C14", hint: "#E8A0B4", ink: "#111111", mute: "rgba(255,255,255,0.6)",
  head: "rgba(255,255,255,0.08)", cell: "#1A1A1A" };
const art = (n: string) => staticFile(`art/${n}/${n}.jpg`);
const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const pop = (t: number, at: number) => spring({ frame: s2f(t - at), fps: FPS, config: { damping: 13, stiffness: 180 } });

// --- The voice drives the edit: each line is placed on the timeline, the timer's three seconds sit between them.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const seg = (id: string) => voice.segments.find((s) => s.id === id)!;
const dur = (id: string) => seg(id).end - seg(id).start;
/** Seconds from the start of line `id` to its first word equal to (or, loose, starting with) `w`. */
const word = (id: string, w: string, loose = false) => {
  const x = voice.words.find((v) => v.segment === id && (loose ? norm(v.text).startsWith(norm(w)) : norm(v.text) === norm(w)));
  return (x ? x.start : seg(id).start) - seg(id).start;
};
const TIMER = 3;
const lines: { id: string; at: number }[] = [];
const hookAt = 0.1, ruleAt = hookAt + dur("hook") + 0.15;
lines.push({ id: "hook", at: hookAt }, { id: "rule", at: ruleAt });
let t0 = ruleAt + dur("rule") + 0.3;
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
const END = CTA_AT + dur("cta") + 1.4;
export const SECONDS = Math.ceil(END);

// --- The intro grid (rows × columns of « La main du peintre »), and the three cells played.
const ROWS = ["Te regarde dans les yeux", "Regarde ailleurs", "Pas un visage"];
const COLS = ["Lisse comme une photo", "Que des petits points", "De la pâte en relief"];
const GRID = ["damegant", "mmefrance", "autoportrait", "coqs", "cirque", "arlesienne", "labourage", "bouee", "rhone"];

type Round = { clues: [string, string]; cards: { k: string; why?: string }[]; answer: number; title: string; fact: string; zoom: { origin: string; pos?: string } };
const ROUNDS: Round[] = [
  { clues: ["Personne ne te regarde", "Que des petits points"], answer: 1,
    cards: [{ k: "mmefrance", why: "elle te regarde" }, { k: "cirque" }, { k: "arlesienne", why: "de la pâte" }],
    title: "Le Cirque · Georges Seurat", fact: "Il ne mélange jamais ses couleurs : c'est ton œil qui le fait.", zoom: { origin: "47% 86%" } },
  { clues: ["Il te regarde dans les yeux", "Peinture en relief"], answer: 2,
    cards: [{ k: "damegant", why: "trop lisse" }, { k: "arlesienne", why: "regarde ailleurs" }, { k: "autoportrait" }],
    title: "Autoportrait · Vincent van Gogh", fact: "Il écrase la peinture sur la toile : chaque coup de pinceau se voit.", zoom: { origin: "22% 30%" } },
  { clues: ["Pas un seul visage", "Lisse comme une photo"], answer: 0,
    cards: [{ k: "labourage" }, { k: "bouee", why: "des points" }, { k: "rhone", why: "de la pâte" }],
    title: "Labourage nivernais · Rosa Bonheur", fact: "Première artiste femme décorée de la Légion d'honneur.", zoom: { origin: "50% 52%", pos: "56% 50%" } },
];

const Title: React.FC<{ text: string; sub?: string }> = ({ text, sub }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 280, textAlign: "center" }}>
    <div style={{ color: "#fff", fontSize: 62, fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{text}</div>
    {sub && <div style={{ marginTop: 16, color: C.hint, fontSize: 40, fontWeight: 700 }}>{sub}</div>}
  </div>
);

/** 0 → INTRO_END: the grid, one cell explained (its row and column light up, the painting is scanned into it). */
const Intro: React.FC<{ t: number }> = ({ t }) => {
  const r = t - ruleAt, ind = word("rule", "indices");
  const rowOn = ease(r, ind, ind + 0.3), colOn = ease(r, ind + 0.35, ind + 0.65);
  const cellOn = ease(r, word("rule", "coche", true), word("rule", "coche", true) + 0.3);
  const scanAt = word("rule", "scannes", true), fillAt = word("rule", "remplit", true);
  const flash = interpolate(r, [scanAt, scanAt + 0.12, scanAt + 0.5], [0, 0.9, 0], clamp);
  const fill = r > fillAt ? pop(r, fillAt) : 0;
  const out = 1 - ease(t, INTRO_END - 0.35, INTRO_END);
  const sub = r < word("rule", "chaque", true) ? undefined : r < scanAt ? "2 indices = 1 tableau"
    : r < word("rule", "on") ? "Tu le scannes, la case se remplit" : "3 cases · 3 secondes";
  const hw = 230, cw = 250, g = 12, x0 = (W - hw - 3 * cw - 3 * g) / 2, y0 = 540, hh = 150;
  const on = (v: number) => ({ background: v > 0.5 ? C.hint : C.head, color: v > 0.5 ? C.ink : "#fff" });
  const head: React.CSSProperties = { position: "absolute", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center",
    textAlign: "center", fontSize: 29, fontWeight: 800, lineHeight: 1.15, padding: 14, boxSizing: "border-box" };
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Title text="Un jeu caché dans les salles d'Orsay" sub={sub} />
      {COLS.map((c, j) => (
        <div key={c} style={{ ...head, ...on(j === 0 ? colOn : 0), left: x0 + hw + g + j * (cw + g), top: y0, width: cw, height: hh }}>{c}</div>
      ))}
      {ROWS.map((row, i) => (
        <div key={row} style={{ ...head, ...on(i === 0 ? rowOn : 0), left: x0, top: y0 + hh + g + i * (cw + g), width: hw, height: cw }}>{row}</div>
      ))}
      {GRID.map((k, n) => {
        const i = Math.floor(n / 3), j = n % 3, demo = n === 0;
        return (
          <div key={k} style={{ position: "absolute", left: x0 + hw + g + j * (cw + g), top: y0 + hh + g + i * (cw + g), width: cw, height: cw,
            borderRadius: 20, background: C.cell, overflow: "hidden",
            outline: demo && cellOn > 0 ? `${6 * cellOn}px solid ${C.hint}` : "none" }}>
            {demo && fill > 0 && <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${fill})` }} />}
            {demo && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
          </div>
        );
      })}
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
  const c1 = pop(t, S.start + 0.15), c2 = t > S.clue2 ? pop(t, S.clue2) : 0;
  const reveal = interpolate(t, [S.reveal, S.reveal + 0.35], [0, 1], clamp);
  const left = 1 - interpolate(t, [S.timer, S.reveal], [0, 1], clamp);
  const timerOn = ease(t, S.timer - 0.2, S.timer);
  const full = ease(t, S.full, S.full + 0.45);
  const tw = 324, th = 560, gap = 20, x0 = (W - 3 * tw - 2 * gap) / 2;
  const count = Math.max(1, Math.min(3, Math.ceil(S.reveal - t)));
  return (
    <AbsoluteFill style={{ opacity: ease(t, S.start - 0.05, S.start + 0.25) }}>
      {/* The cell: two clues, three paintings, three seconds. */}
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
        {/* Three seconds to choose: the bar empties, the count ticks. */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", alignItems: "center", justifyContent: "center", gap: 28,
          opacity: timerOn * (1 - reveal) }}>
          <div style={{ width: 520, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: `${left * 100}%`, height: "100%", borderRadius: 7, background: C.hint }} />
          </div>
          <div style={{ width: 60, color: "#fff", fontSize: 64, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{count}</div>
        </div>
      </AbsoluteFill>
      {/* The answer full screen, the camera going into the paint, what it teaches. */}
      {full > 0 && (
        <AbsoluteFill style={{ opacity: full, overflow: "hidden" }}>
          <Img src={art(r.cards[r.answer].k)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            objectPosition: r.zoom.pos ?? "50% 50%", transformOrigin: r.zoom.origin,
            transform: `scale(${interpolate(t, [S.full, S.end], [1.05, 2.4], { ...clamp, easing: Easing.in(Easing.quad) })})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.82) 56%, rgba(0,0,0,0.9) 100%)" }} />
          <div style={{ position: "absolute", left: 72, right: 72, top: 1110, opacity: ease(t, S.full + 0.2, S.full + 0.5),
            transform: `translateY(${(1 - ease(t, S.full + 0.2, S.full + 0.5)) * 40}px)` }}>
            <div style={{ color: C.hint, fontSize: 40, fontWeight: 800, marginBottom: 16 }}>{r.title}</div>
            <div style={{ color: "#fff", fontSize: 54, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em" }}>{r.fact}</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** The call to action: the whole grid fills, the score question, then the app and where to sign up. */
const End: React.FC<{ t: number }> = ({ t }) => {
  const r = t - CTA_AT;
  const appAt = word("cta", "animart", true), bioAt = word("cta", "lien", true);
  const app = ease(r, appAt - 0.1, appAt + 0.25);
  const bio = r > bioAt ? pop(r, bioAt) : 0;
  const cell = 232, g = 14, x0 = (W - 3 * cell - 2 * g) / 2;
  return (
    <AbsoluteFill style={{ opacity: ease(r, 0, 0.3) }}>
      <Title text="T'as fait combien ?" />
      {GRID.map((k, n) => (
        <div key={k} style={{ position: "absolute", left: x0 + (n % 3) * (cell + g), top: 420 + Math.floor(n / 3) * (cell + g), width: cell, height: cell,
          borderRadius: 20, overflow: "hidden", transform: `scale(${pop(r, 0.1 + n * 0.07)})` }}>
          <Img src={art(k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", opacity: app, transform: `translateY(${(1 - app) * 30}px)` }}>
        <div style={{ color: C.mute, fontSize: 38, fontWeight: 600 }}>La grille complète se joue dans les salles d'Orsay</div>
        <div style={{ marginTop: 18, color: "#fff", fontSize: 88, fontWeight: 900, letterSpacing: "-0.04em" }}>Animart</div>
        <div style={{ color: C.mute, fontSize: 36, fontWeight: 600 }}>bientôt sur iPhone</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.hint, color: C.ink, fontSize: 42, fontWeight: 800, padding: "18px 40px", borderRadius: 40,
          transform: `scale(${bio})`, opacity: Math.min(1, bio * 1.5) }}>Lien en bio pour jouer en premier</div>
      </div>
    </AbsoluteFill>
  );
};

/** One short sound at `at` seconds. */
const Sfx: React.FC<{ at: number; file: string; volume: number; len?: number }> = ({ at, file, volume, len = 1 }) => (
  <Sequence from={s2f(at)} durationInFrames={s2f(len)} layout="none">
    <Audio src={staticFile(file)} volume={volume} />
  </Sequence>
);

// The bed: low under the voice, up during each timer, out at the end.
const music = (t: number) => {
  let v = 0.09;
  for (const S of SLOTS) v = Math.max(v, 0.26 * ease(t, S.timer - 0.3, S.timer) * (1 - ease(t, S.reveal, S.reveal + 0.5)));
  return v * (1 - ease(t, END - 1.5, END));
};

export const PubQuiz: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = SLOTS.findIndex((S) => t < S.end);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.ground} 0%, ${C.deep} 100%)`, fontFamily: inter }}>
      {t < INTRO_END ? <Intro t={t} /> : i >= 0 ? <RoundView key={i} r={ROUNDS[i]} i={i} t={t} /> : <End t={t} />}

      {/* Sound: the host, the suspense bed, one short sound per visible event. */}
      {lines.map((l) => (
        <Sequence key={l.id} from={s2f(l.at)} durationInFrames={s2f(dur(l.id)) + 6} layout="none">
          <Audio src={staticFile("voice/PubQuiz.mp3")} trimBefore={s2f(seg(l.id).start)} />
        </Sequence>
      ))}
      <Audio src={staticFile("music/investigations.mp3")} volume={(f) => music(f / FPS)} />
      <Sfx at={ruleAt + word("rule", "remplit", true)} file="sfx/story/scan-ping.wav" volume={0.5} />
      {SLOTS.map((S, n) => (
        <React.Fragment key={n}>
          {[0, 1, 2].map((k) => <Sfx key={k} at={S.timer + k} file="sfx/accents/tick.wav" volume={0.35} len={0.3} />)}
          <Sfx at={S.reveal} file="sfx/sticker/ding.wav" volume={0.45} />
        </React.Fragment>
      ))}
      <Sfx at={CTA_AT + word("cta", "lien", true)} file="sfx/sticker/pop.wav" volume={0.4} />
    </AbsoluteFill>
  );
};
