"use client";

import { useEffect, useRef, useState } from "react";
import { createTurn } from "./turn";
import { createRenderer } from "@/fibres/engine";
import { order, scenes, starts, storyAt, type SceneName, type View } from "@/fibres/story";

type Scene = { name: SceneName; el: HTMLElement; copy: HTMLElement; card: HTMLElement | null; top: number; tall: boolean; shown: number };

const ease = (x: number) => x * x * (3 - 2 * x);
const span = (t: number, [a, b]: readonly [number, number]) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

/** Position inside a scene. Offsets ignore the moving transforms, so this can be read at any time. */
function box(el: HTMLElement, scene: HTMLElement) {
  let x = 0, y = 0;
  for (let e: HTMLElement | null = el; e && e !== scene && scene.contains(e); e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
    if (e.classList.contains("scene-pin")) return { x: x - e.offsetLeft, y: y - e.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** The fixed background canvas, plus the scroll-driven entrances and exits of the text. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = canvas.current!;
    const root = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const gl = createRenderer(el);
    const nav = document.querySelector<HTMLElement>(".nav")!;
    const portrait = document.querySelector<HTMLElement>(".portrait")!;
    const name = document.querySelector<HTMLElement>(".hero-name")!;
    const head = still.matches ? null : createTurn(portrait, innerWidth <= 820);
    const list: Scene[] = order.flatMap((name) => {
      const section = document.querySelector<HTMLElement>(`[data-scene="${name}"]`);
      const copy = section?.querySelector<HTMLElement>(".scene-copy");
      return section && copy ? [{ name, el: section, copy, card: section.querySelector<HTMLElement>(".card"), top: 0, tall: false, shown: -1 }] : [];
    });

    let unit = 1, w = 1, h = 1, density = 1, quality = 1;
    let view: View = { w, h, hero: 0, about: 0, ray: [0.5, 0.4], rayOverText: false, how: 0.5, principles: 0.7, list: 0.5, projects: 0.4, card: 0.2, contact: [0.3, 0.2, 0.5] };
    let raf = 0, last = 0, clock = 0, smooth = 0, slow = 0, frames = 0, dirty = true, current = "";
    const pointer = [0, 0], aim = [0, 0];

    const measure = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      unit = parseFloat(getComputedStyle(list[0].el.firstElementChild!).minHeight) || innerHeight; // 100svh
      const bounds = (scene: SceneName, selector: string) => {
        const s = list.find((x) => x.name === scene);
        const all = s ? [...s.el.querySelectorAll<HTMLElement>(selector)].map((e) => box(e, s.el)) : [];
        return {
          left: Math.min(...all.map((b) => b.x)) / w,
          right: Math.max(...all.map((b) => b.x + b.w)) / w,
          top: Math.min(...all.map((b) => b.y)) / h,
          bottom: Math.max(...all.map((b) => b.y + b.h)) / h,
        };
      };
      for (const s of list) {
        s.top = s.el.offsetTop / unit;
        s.tall = s.copy.offsetHeight > unit + 1;
      }
      const words = bounds("contact", ".contact-text");
      const low = bounds("experience", ".job-low"), high = bounds("experience", ".job-high");
      const stacked = high.left < low.right;
      const middle = (low.top + high.bottom) / 2;
      const gap = low.top - middle + ((high.left - low.right) / 2) * (w / h) * 0.44;
      view = {
        w, h,
        hero: bounds("hero", ".hero-intro, .hero-tagline span").right,
        about: bounds("about", ".about-text").right,
        ray: stacked ? [0.5, low.top * 0.6] : [(low.right + high.left) / 2, middle],
        rayOverText: !stacked && gap < 0.03,
        how: bounds("ai", ".eyebrow").top,
        principles: bounds("ai", ".principles").top,
        list: bounds("projects", ".projects-list").left,
        projects: bounds("projects", ".projects-head").bottom,
        card: bounds("skills", ".card").top,
        contact: [(words.right - words.left) / 2, (words.bottom - words.top) / 2, (words.bottom + words.top) / 2],
      };
      // On very small screens the hero text needs its dark backing to start higher up.
      root.toggleAttribute("data-tight", list[0].tall);
      density = Math.min(devicePixelRatio || 1, w <= 820 ? 1.5 : 1.6) * quality;
      gl?.resize(w, h, density);
      dirty = true;
    };

    /** Scroll position to story time. They only differ when a scene's text is taller than the screen. */
    const position = () => {
      if (still.matches) return 0;
      const s = scrollY / unit;
      const i = list.findLastIndex((x) => x.top <= s + 0.0001);
      const scene = list[Math.max(0, i)];
      const next = list[i + 1];
      const start = starts[scene.name];
      const settled = Math.min(scenes[scene.name].in[1], scenes[scene.name].hold);
      const into = s - scene.top;
      if (!next || into <= settled) return start + into;
      return start + settled + ((into - settled) * (scenes[scene.name].hold - settled)) / (next.top - scene.top - settled);
    };

    const place = (t: number) => {
      let active = list[0];
      for (const s of list) {
        const from = t - starts[s.name];
        const { in: enter, out: leave } = scenes[s.name];
        const on = still.matches ? 1 : span(from, enter);
        const off = still.matches ? 0 : span(from, leave);
        if (still.matches ? s.el.offsetTop <= scrollY + h * 0.4 : on > 0.5) active = s;
        // Leaving text drifts up more slowly than the page, and is gone before it reaches the menu.
        const drift = still.matches ? 0 : Math.min(1, Math.max(0, from - scenes[s.name].hold)) * unit * 0.6;
        if (s.card) s.card.style.setProperty("--lit", String(still.matches ? 5 : Math.min(1, Math.max(0, (from - 0.95) / 0.6)) * 5));
        const key = on - off * 2 - drift;
        if (key === s.shown) continue;
        s.shown = key;
        s.el.classList.toggle("is-in", on > 0.05);
        s.copy.style.pointerEvents = on < 0.5 || off > 0.5 ? "none" : "";
        if (s.card) {
          s.copy.style.opacity = String(still.matches ? 1 : span(from, [enter[0], enter[0] + 0.2]) * (1 - off));
          const tilt = w <= 820 ? 22 : 44;
          s.copy.style.transform = drift ? `translate3d(0,${drift}px,0)` : "";
          s.card.style.transform = still.matches || on === 1 ? "" : `perspective(1400px) translate3d(0,${(1 - on) * 62}vh,0) rotateX(${(1 - on) * tilt}deg)`;
        } else {
          s.copy.style.opacity = String(on * (1 - off));
          const rise = s.name === "hero" ? -off * 0.45 * unit : (1 - on) * 28 + drift;
          s.copy.style.transform = rise ? `translate3d(0,${rise}px,0)` : "";
        }
      }
      // The head turns first and looks at you for a moment, then the portrait and the name make way for the fibres.
      const go = still.matches ? 0 : t;
      head?.turn(Math.min(1, Math.max(0, (go - 0.02) / 0.4)));
      const away = span(go, [0.5, 0.85]);
      portrait.style.opacity = String(1 - away);
      portrait.style.transform = `translate3d(0,${away * 6}%,0) scale(${1 + span(go, [0, 0.85]) * 0.12})`;
      name.style.opacity = String(1 - span(go, [0.4, 0.7]));
      name.style.transform = `translate3d(0,${-span(go, [0, 0.8]) * 7}svh,0)`;
      nav.toggleAttribute("data-top", active.name === "hero");
      nav.toggleAttribute("data-solid", still.matches || (active.tall && scrollY / unit > active.top + scenes[active.name].hold - 0.02));
      if (active.name !== current) {
        current = active.name;
        nav.querySelectorAll<HTMLAnchorElement>("a[href^='#']").forEach((a) => {
          if (a.hash === `#${active.el.id}` && active.name !== "hero") a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - (last || now), 100);
      last = now;
      const goal = position();
      smooth = still.matches ? goal : goal + (smooth - goal) * Math.exp(-dt / 150);
      if (Math.abs(smooth - goal) < 0.0004) smooth = goal;
      const frozen = still.matches || pausedRef.current;
      if (frozen && smooth === goal && !dirty) return;
      if (!frozen) clock += dt / 1000;
      dirty = smooth !== goal;
      place(smooth);
      if (!gl) return;

      pointer[0] += (aim[0] - pointer[0]) * 0.05;
      pointer[1] += (aim[1] - pointer[1]) * 0.05;
      const shown = frozen ? Math.max(clock, 6) : clock;
      gl.draw(storyAt(smooth, shown, view), shown, [pointer[0], pointer[1]]);

      // If this device can't keep up, draw fewer pixels.
      if (dt > 24) slow++;
      if (++frames === 90) {
        if (slow > 45 && quality > 0.5) {
          quality *= 0.75;
          measure();
        }
        frames = slow = 0;
      }
    };

    const wake = () => { dirty = true; };
    const move = (e: PointerEvent) => {
      aim[0] = (e.clientX / innerWidth) * 2 - 1;
      aim[1] = 1 - (e.clientY / innerHeight) * 2;
    };
    const restored = () => location.reload();
    /** Tabbing to a link: put its scene on screen. The browser can't work this out for pinned scenes, so decide here. */
    const focused = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const s = list.find((x) => x.el.contains(target));
      if (!s || still.matches || !target.matches(":focus-visible")) return;
      const r = target.getBoundingClientRect();
      const seen = Number(getComputedStyle(s.copy).opacity) > 0.9 && r.top > 68 && r.bottom < unit;
      const { hold, in: enter } = scenes[s.name];
      const b = box(target, s.el);
      const below = s.tall ? Math.max(0, b.y + b.h - unit * 0.85) : 0;
      const top = seen ? scrollY : s.name === "hero" ? 0 : s.top * unit + (below ? hold * unit + below : Math.min(hold, enter[1] + 0.1) * unit);
      requestAnimationFrame(() => scrollTo({ top, behavior: "instant" }));
    };

    measure();
    // Opening the page part-way down (a link to #about, or going back) starts at that point in the story.
    smooth = position();
    if (smooth > 0.3) clock = 6;
    place(smooth);
    raf = requestAnimationFrame(frame);

    const watch = new ResizeObserver(measure);
    watch.observe(el);
    list.forEach((s) => watch.observe(s.copy));
    document.fonts.ready.then(measure);
    still.addEventListener("change", wake);
    el.addEventListener("webglcontextrestored", restored);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("focusin", focused);
    if (still.matches) addEventListener("scroll", wake, { passive: true });
    document.addEventListener("fibres:wake", wake);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      still.removeEventListener("change", wake);
      el.removeEventListener("webglcontextrestored", restored);
      removeEventListener("pointermove", move);
      removeEventListener("focusin", focused);
      removeEventListener("scroll", wake);
      document.removeEventListener("fibres:wake", wake);
      head?.destroy();
      gl?.destroy();
    };
  }, []);

  const toggle = () => {
    pausedRef.current = !paused;
    setPaused(!paused);
    document.dispatchEvent(new Event("fibres:wake"));
  };

  return (
    <>
      <div className="stage" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <button type="button" className="motion-toggle" onClick={toggle} aria-label={paused ? "Play background animation" : "Pause background animation"}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
        </svg>
      </button>
    </>
  );
}
