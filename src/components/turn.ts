import { portrait } from "@/content";

/** Draws the portrait's head turn on its canvas. Until the frames have loaded, the still picture stays. */
export function createTurn(root: HTMLElement, small: boolean) {
  const canvas = root.querySelector("canvas")!;
  const still = root.querySelector("img")!;
  const ctx = canvas.getContext("2d");
  // Phones load every second frame.
  const files = [portrait.first, ...portrait.frames.filter((_, i) => !small || i % 2 === 0), portrait.last];
  const frames: (HTMLImageElement | undefined)[] = [];
  let ready = false, stopped = false, drawn = -1, wanted = 0;

  const draw = () => {
    if (!ready || !ctx) return;
    const at = Math.round(wanted * (files.length - 1));
    if (at === drawn) return;
    drawn = at;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frames[at]!, 0, 0, canvas.width, canvas.height);
  };

  const load = async () => {
    await Promise.all(files.map(async (src, i) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      frames[i] = img;
    }));
    if (stopped || !ctx) return;
    canvas.width = small ? 768 : portrait.width;
    canvas.height = (canvas.width * portrait.height) / portrait.width;
    ready = true;
    draw();
    canvas.style.visibility = "visible";
    still.style.visibility = "hidden";
  };
  const begin = () => void load().catch(() => {});
  if (document.readyState === "complete") begin();
  else addEventListener("load", begin, { once: true });

  return {
    /** 0 is turned away, 1 is looking at you */
    turn(amount: number) { wanted = amount; draw(); },
    destroy() {
      stopped = true;
      removeEventListener("load", begin);
      canvas.style.visibility = still.style.visibility = "";
    },
  };
}
