import {
  BLUR_FS, BUNDLE_FS, BUNDLE_VS, COMPOSITE_FS, DISC_VS, DOT_FS, IRIS_FS, IRIS_VS, QUAD_VS, SPARK_VS, STRAND_FS, STRAND_VS,
} from "./shaders";
import type { Frame } from "./story";

const COLORS = { Hi: "#fbeecb", Body: "#9b62ff", Deep: "#5a24c9", Gold: "#eebf5c" };
const linear = (hex: string) =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2) as [number, number, number];

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Values = Record<string, number | readonly number[]>;
const INTS = new Set(["uSeg", "uKind", "uT", "uS", "uQ", "uE"]);
const SEGMENTS = 72;
const BUNDLE_SEGMENTS = 110;
const IRIS_SEGMENTS = 14;

/** { tilt: 1 } becomes { uTilt: 1 }, the name used in the shaders. */
const uniforms = (from: object): Values =>
  Object.fromEntries(Object.entries(from).map(([k, v]) => [`u${k[0].toUpperCase()}${k.slice(1)}`, v]));

export type Renderer = {
  resize(width: number, height: number, density: number): void;
  draw(frame: Frame, seconds: number, pointer: readonly [number, number]): void;
  destroy(): void;
};

/** Returns null when the browser can't draw the fibres. The text then appears over the plain background. */
export function createRenderer(canvas: HTMLCanvasElement): Renderer | null {
  try {
    return build(canvas);
  } catch (error) {
    console.error(error);
    return null;
  }
}

function build(canvas: HTMLCanvasElement): Renderer | null {
  const ctx = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!ctx) return null;
  const gl = ctx;
  const float = gl.getExtension("EXT_color_buffer_float");

  function program(vs: string, fs: string) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(`Fibre shader failed: ${gl.getProgramInfoLog(p)}`);
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    return (values: Values) => {
      gl.useProgram(p);
      for (const name in values) {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(p, name));
        const at = locations.get(name)!;
        const v = values[name];
        if (typeof v === "number") {
          if (INTS.has(name)) gl.uniform1i(at, v);
          else gl.uniform1f(at, v);
        } else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
        else gl.uniform3f(at, v[0], v[1], v[2]);
      }
    };
  }

  const strands = program(STRAND_VS, STRAND_FS);
  const sparks = program(SPARK_VS, DOT_FS);
  const discs = program(DISC_VS, DOT_FS);
  const bundle = program(BUNDLE_VS, BUNDLE_FS);
  const iris = program(IRIS_VS, IRIS_FS);
  const blur = program(QUAD_VS, BLUR_FS);
  const composite = program(QUAD_VS, COMPOSITE_FS);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const palette = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [`u${k}`, linear(v)]));
  let width = 1, height = 1, dpr = 1;
  let targets: Target[] = [];

  function target(w: number, h: number): Target {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, float ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  }
  function release() {
    for (const t of targets) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
    targets = [];
  }
  function pass(run: (v: Values) => void, from: Target[], to: Target | null, values: Values) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, to ? to.w : width, to ? to.h : height);
    from.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
    });
    run(values);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    resize(w, h, density) {
      dpr = density;
      width = canvas.width = Math.max(1, Math.round(w * dpr));
      height = canvas.height = Math.max(1, Math.round(h * dpr));
      release();
      targets = [1, 4, 4, 8, 8].map((s) => target(Math.max(1, Math.floor(width / s)), Math.max(1, Math.floor(height / s))));
    },

    draw(frame, seconds, pointer) {
      if (!targets.length || gl.isContextLost()) return;
      const [full, q1, q2, e1, e2] = targets;
      gl.bindFramebuffer(gl.FRAMEBUFFER, full.fbo);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      const shared: Values = {
        ...palette, uTime: seconds, uAsp: width / height, uPtr: pointer, uRes: [width, height], uDpr: dpr, uScale: frame.scale,
      };
      for (const f of frame.fans) {
        if (f.alpha <= 0 || f.grow <= 0) continue;
        const values: Values = {
          ...shared, uSeed: f.seed, uC: f.c, uSpread: f.spread, uLen: f.len, uGrow: f.grow, uStem: f.stem, uStemA: f.stemA,
          uDroop: f.droop, uAmp: f.amp, uCurl: f.curl, uBack: f.back, uDolly: f.dolly, uFocus: f.focus, uDof: f.dof * dpr,
          uDepth: f.depth, uWall: f.wall, uPast: f.past, uCalm: f.calm, uAlpha: f.alpha, uW: f.width * dpr, uSeg: SEGMENTS,
        };
        strands(values);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, f.count);
        if (f.sparks && f.glow > 0) {
          sparks({ ...values, uGlow: f.glow * f.alpha, uFlat: 0 });
          gl.drawArraysInstanced(gl.POINTS, 0, 1, f.sparks);
        }
      }
      if (frame.bundle) {
        const { width: w, dof, count, ...rest } = frame.bundle;
        bundle({ ...shared, uSeed: 2, ...uniforms(rest), uW: w * dpr, uDof: dof * dpr, uSeg: BUNDLE_SEGMENTS });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (BUNDLE_SEGMENTS + 1) * 2, count);
      }
      if (frame.iris) {
        const { width: w, count, ...rest } = frame.iris;
        iris({ ...shared, uSeed: 3, uDolly: 0, ...uniforms(rest), uCount: count, uW: w * dpr, uSeg: IRIS_SEGMENTS });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (IRIS_SEGMENTS + 1) * 2, count);
      }
      if (frame.bokeh > 0) {
        discs({ ...shared, uKind: 0, uGlow: frame.bokeh, uFlat: 1, uDolly: frame.drift });
        gl.drawArraysInstanced(gl.POINTS, 0, 1, 18);
      }
      if (frame.node.glow > 0) {
        discs({ ...shared, uKind: 1, uAt: frame.node.at, uGlow: frame.node.glow, uFlat: 0 });
        gl.drawArraysInstanced(gl.POINTS, 0, 1, 2);
      }
      gl.disable(gl.BLEND);

      for (const [src, a, b] of [[full, q1, q2], [q1, e1, e2]]) {
        pass(blur, [src], b, { uT: 0, uD: [1 / a.w, 0] });
        pass(blur, [b], a, { uT: 0, uD: [0, 1 / a.h] });
        pass(blur, [a], b, { uT: 0, uD: [1.6 / a.w, 0] });
        pass(blur, [b], a, { uT: 0, uD: [0, 1.6 / a.h] });
      }
      pass(composite, [full, q1, e1], null, { uS: 0, uQ: 1, uE: 2 });
    },

    destroy() {
      release();
      gl.deleteVertexArray(vao);
    },
  };
}
