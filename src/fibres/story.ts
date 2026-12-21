import { track } from "./tracks";

/**
 * The scroll story. `t` is story time, counted in screen heights of scrolling: 0 is the top, 1 is one screen down.
 * Every value below is a keyframe track, so scrolling back plays everything in reverse.
 *
 * Each scene sticks to the screen for `hold` screens. Its text arrives during `in` and leaves during `out`
 * (both counted from the start of the scene). When a scene's text is taller than the screen, Stage.tsx
 * stretches the scrolling so the whole text can be read before the story moves on.
 */
type Range = readonly [number, number];
export const order = ["hero", "about", "experience", "ai", "projects", "skills", "contact"] as const;
export type SceneName = (typeof order)[number];

export const scenes: Record<SceneName, { hold: number; in: Range; out: Range }> = {
  hero: { hold: 0.7, in: [-1, 0], out: [0.14, 0.42] },
  about: { hold: 1.5, in: [0.42, 0.7], out: [1.52, 1.85] },
  experience: { hold: 1.5, in: [0.6, 0.88], out: [1.52, 1.78] },
  ai: { hold: 1.5, in: [0.72, 1], out: [1.52, 1.78] },
  projects: { hold: 1.5, in: [0.45, 0.75], out: [1.5, 1.72] },
  skills: { hold: 1.7, in: [0.25, 1.25], out: [1.7, 1.98] },
  contact: { hold: 0.85, in: [0.42, 0.72], out: [8, 9] },
};

/** Story time at which each scene begins. */
export const starts = {} as Record<SceneName, number>;
order.reduce((t, name) => ((starts[name] = t), t + scenes[name].hold), 0);

const { experience: E, ai: H, projects: P, skills: S, contact: C } = starts;

/** Measured from the page, as shares of the screen, so the fibres keep clear of the text. */
export type View = {
  w: number; h: number; 
  /** where the text ends on the right */
  hero: number; about: number;
  /** the point the ray passes through, between the two blocks of experience */
  ray: [number, number];
  /** true when the screen is too short for the ray to pass between them, so it has to dim */
  rayOverText: boolean;
  /** top of the AI heading, and of the four principles under it */
  how: number; principles: number;
  /** left edge of the project list, and bottom of the projects heading */
  list: number; projects: number;
  /** top of the skills card */
  card: number;
  /** half width, half height and centre of the closing text */
  contact: [number, number, number];
};

export type Fan = {
  count: number; sparks: number; seed: number;
  c: [number, number]; spread: number; len: number; width: number; grow: number;
  stem: number; stemA: number; droop: number; amp: number; curl: number; back: number;
  dolly: number; focus: number; dof: number; depth: number;
  wall: number; past: number; calm: [number, number]; alpha: number; glow: number;
};
/** Names match the uniforms in shaders.ts: `ra` is uRa, and so on. */
export type Bundle = {
  count: number; width: number; dof: number; focus: number; dolly: number; alpha: number; grow: number;
  c: [number, number]; l: number; roll: number; tilt: number; ra: number; rb: number;
  twist: number; wrap: number; ray: number; snap: number; zoom: number;
  path: number; knot: number; knotAt: [number, number]; quiet: [number, number];
};
export type Iris = {
  count: number; width: number; alpha: number; c: [number, number];
  r0: number; r1: number; stretch: number; tilt: number; swirl: number;
};
export type Frame = {
  fans: Fan[];
  bundle: Bundle | null;
  iris: Iris | null;
  bokeh: number;
  drift: number;
  node: { at: [number, number]; glow: number };
  scale: number;
};

// 1. The curtain: hero, then pushed aside by About.
const dolly = track([0, 0], [0.25, 0.35], [0.6, 1.7], [0.95, 2.7], [1.6, 3.05], [2.3, 3.15]);
const toAbout = track([0, 0], [0.4, 0.07], [1, 0.76], [2.2, 1]);
const narrowWall = track([0, -0.2], [0.25, -0.1], [0.9, 0.62], [1.5, 0.8], [2.2, 0.84]);
const heroPast = track([0, 0.035], [0.5, 0.0]);
const heroDrop = track([0, 0], [1, 0.3], [1.8, 0.36]);
const heroAmp = track([0, 1], [0.9, 1.9], [2.2, 1.6]);
const heroAlpha = track([0, 0.8], [0.9, 0.72], [1.5, 0.5], [E, 0.42], [E + 0.5, 0]);
const narrowAlpha = track([0, 0.8], [0.6, 0.6], [1.15, 0.28], [E, 0.2], [E + 0.45, 0]);
const discs = track([0, 1], [0.15, 1], [0.8, 0], [C, 0], [C + 0.7, 0.5]);

// 2. The line and brush beside About. They slip away to the right when Experience begins.
const line = track([0.78, 0], [1.06, 1]);
const fall = track([1.06, 0], [1.2, 0.2], [1.5, 0.72], [1.85, 1]);
const nodeGlow = track([1.03, 0], [1.14, 1], [E, 0.75], [E + 0.35, 0]);
const leave = track([E, 0], [E + 0.5, 1]);

// 3. One ray of light crosses the whole screen (Experience), then swings round and
//    widens into an hourglass that fills the screen from side to side (AI & Automation).
const rayGrow = track([E + 0.2, 0], [E + 0.4, 0.4], [E + 0.72, 1]);
const rayDim = track([E + 0.5, 0], [E + 0.75, 0.95], [H, 0.95], [H + 0.25, 0]);
const roll = track([H, 0], [H + 0.3, 0.14], [H + 0.55, 0.52], [H + 0.8, 0.9], [H + 1, 1]);
const widen = track([H + 0.12, 0], [H + 0.5, 0.45], [H + 0.95, 1]);
const twist = track([H + 0.2, 0.3], [H + 0.95, 2.7], [P, 2.8]);
const haze = track([H, 0], [H + 0.5, 4], [H + 0.95, 0]);
// 4. It collapses into a tube that loops beside Projects, then flies past the camera.
const collapse = track([P + 0.02, 0], [P + 0.3, 1]);
const stretch = track([P + 0.15, 0], [P + 0.45, 1]);
const loop = track([P + 0.2, 0], [P + 0.75, 1]);
const push = track([S, 0], [S + 0.18, 0.6], [S + 0.35, 2.6], [S + 0.55, 4.6]);
const toCentre = track([S + 0.04, 0], [S + 0.42, 1]);
const passed = track([S + 0.35, 1], [S + 0.58, 0]);

// 5. The iris behind the skills card, which opens around the closing words.
const irisIn = track([S + 0.28, 0], [S + 0.45, 1]);
const r0 = track([S + 0.28, 0.02], [S + 0.45, 0.05], [S + 0.7, 0.2], [S + 1.2, 0.26]);
const r1 = track([S + 0.28, 0.05], [S + 0.45, 0.2], [S + 0.7, 0.62], [S + 1.2, 0.86]);
const rise = track([S + 0.6, 0], [S + 1.25, 1]);
const open = track([C - 0.05, 0], [C + 0.65, 1]);

const introGrow = track([0.1, 0], [0.4, 0.26], [0.7, 0.45], [1.1, 0.72], [1.6, 0.9], [2.3, 1]);
const introFill = track([0.3, 0.3], [2, 1]);
const introSparks = track([1, 0], [2.2, 1]);

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function storyAt(t: number, seconds: number, v: View): Frame {
  const narrow = v.w <= 820 || v.w < v.h;
  const asp = v.w / v.h;
  const fans: Fan[] = [];
  const node = Math.min(0.86, Math.max(0.61, v.about + 0.235));
  const heroWall = Math.min(0.7, Math.max(0.49, v.hero + 0.02));
  /** screen shares to world units */
  const wx = (x: number) => (x * 2 - 1) * asp;
  const wy = (y: number) => 1 - y * 2;

  // The curtain bursts from behind the portrait.
  const at: [number, number] = narrow ? [0, 0.3] : [wx(0.69), -0.1];
  const fill = introFill(seconds);
  if (t < E + 0.5) {
    fans.push({
      seed: 0,
      count: Math.round((narrow ? 240 : 340) * fill),
      sparks: narrow ? 140 : 340,
      c: [at[0], at[1] - heroDrop(t) * (narrow ? 0.5 : 1)],
      spread: narrow ? 1.45 : 1.35,
      len: narrow ? 1.5 : asp * 1.4,
      width: narrow ? 1.3 : 1.7,
      grow: introGrow(seconds),
      stem: 0, stemA: 0.4, droop: 0,
      amp: heroAmp(t), curl: 1, back: 0.13,
      dolly: dolly(t), focus: 6 - dolly(t) * 0.9, dof: 3.2, depth: 1.1,
      wall: narrow ? narrowWall(t) : heroWall + (node + 0.025 - heroWall) * toAbout(t),
      past: narrow ? 0.05 : heroPast(t),
      calm: [-1, 1],
      alpha: narrow ? narrowAlpha(t) : heroAlpha(t), glow: introSparks(seconds),
    });
  }

  // The line crosses the spark wall and falls open into a brush beside the About text.
  const k = leave(t);
  const nodeX = (narrow ? 0.66 : node) + k * 0.3;
  const nodeY = narrow ? 0.66 : 0.24;
  const cx = wx(nodeX);
  if (t > 0.78 && t < E + 0.5) {
    const edge = asp * 1.04;
    const stem = Math.max(edge - cx, 0.002);
    const len = narrow ? 0.85 : 1.3;
    fans.push({
      seed: 1,
      count: narrow ? 220 : 380,
      sparks: 0,
      c: [edge, nodeY],
      stem, stemA: 0.02, len,
      spread: (narrow ? 0.95 : 0.85) * (1 - k * 0.5),
      width: narrow ? 1.1 : 1.5,
      grow: (line(t) * stem + fall(t) * len * 1.22) / (stem + len * 1.22),
      droop: narrow ? 2.6 : 3.4,
      amp: 0.75, curl: 1, back: 0,
      dolly: 0, focus: 6 + 2.2 * Math.max(0, 1 - Math.max(0, t - 1) / 0.8), dof: 1.6, depth: 0.9,
      wall: -1, past: 1,
      calm: narrow ? [-1, 1] : [node - 0.19, 0.02],
      alpha: (narrow ? 0.7 : 0.85) * (1 - k), glow: 0,
    });
  }

  let bundle: Bundle | null = null;
  if (t > E + 0.2 && t < S + 0.58) {
    const u = widen(t);
    const z = collapse(t);
    const p = loop(t);
    // The waist sits above the heading. The flares run off both sides, above the four principles.
    const waist = v.how * 0.54;
    const ring = narrow ? (v.how - waist) * 1.9 : (v.principles - waist) * 1.9;
    const top = v.projects;
    const knot = narrow ? Math.min(0.34, asp * 0.72) : Math.min(0.56, (1 - top) * 1.05, v.list * asp * 0.8);
    const tube = narrow ? 0.05 : 0.07;
    const pass = toCentre(t);
    const slope = narrow ? -0.55 : -0.414;
    bundle = {
      count: narrow ? 200 : 288,
      width: (narrow ? 1 : 1.35) * mix(mix(1, 1.5, u), 1.15, z),
      dof: 2.2, focus: 6 + haze(t) - push(t) * 0.55, dolly: push(t),
      alpha: mix(0.36, 0.46, u) * passed(t) * mix(1, 0.2, z) * (v.rayOverText ? 1 - rayDim(t) : 1), grow: rayGrow(t),
      c: [mix(wx(v.ray[0]), 0, u), mix(wy(v.ray[1]), wy(waist), u)],
      l: mix(mix(Math.max(asp, 1.05) * 1.2, asp * 1.1, u), asp * 1.1 + 1, stretch(t)),
      roll: mix(slope, -Math.PI, roll(t)), tilt: 0,
      ra: mix(mix(narrow ? 0.05 : 0.08, ring, u), tube, z),
      rb: mix(mix(0.003, ring, u), tube, z),
      twist: twist(t), wrap: z, ray: 1 - u, snap: u,
      path: p, knot: knot * (1 + pass * 0.5), zoom: 1,
      knotAt: narrow ? [0, wy(top * 0.56)] : [wx(v.list * 0.5) * (1 - pass), wy((top + 1) / 2) * (1 - pass)],
      quiet: narrow ? [2, 1] : [v.list, mix(1, 0.1, p * (1 - pass))],
    };
  }

  let iris: Iris | null = null;
  if (t > S + 0.28) {
    const o = open(t);
    const [a, b, y] = v.contact;
    const ry = b * 2 * (narrow ? 1.12 : 1.5);
    const rx = Math.min(a * 2 * asp * 1.32, asp * (narrow ? 1.15 : 0.86));
    iris = {
      count: narrow ? 420 : 720,
      width: narrow ? 1.1 : 1.5,
      alpha: irisIn(t) * (narrow ? 0.75 : 0.85),
      c: [0, mix(mix(wy(0.4), wy(v.card) - 0.02, rise(t)), wy(y), o)],
      r0: mix(r0(t), ry, o), r1: mix(r1(t) * (narrow ? 0.62 : 1), ry + (narrow ? 1.1 : 1.5), o),
      stretch: mix(1, Math.max(1, rx / ry), o),
      tilt: mix(0.35, 0.1, o), swirl: mix(0.32, 0.16, o),
    };
  }

  return {
    fans, bundle, iris,
    bokeh: discs(t) * introSparks(seconds),
    drift: t < C ? dolly(t) : 0,
    node: { at: [cx, nodeY], glow: nodeGlow(t) },
    scale: narrow ? 0.75 : 1,
  };
}
