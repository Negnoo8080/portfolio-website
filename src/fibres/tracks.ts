/** A keyframe track: [time, value] pairs joined by a smooth curve that never overshoots. */
export type Key = [time: number, value: number];

/** Monotone cubic (Fritsch–Carlson) with flat tangents at both ends. */
export function track(...keys: Key[]): (t: number) => number {
  const n = keys.length;
  const slope = keys.slice(1).map(([t, v], i) => (v - keys[i][1]) / (t - keys[i][0]));
  const tan = keys.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    const h = t1 - t0;
    const x = (t - t0) / h;
    const x2 = x * x;
    const x3 = x2 * x;
    return (
      v0 * (2 * x3 - 3 * x2 + 1) +
      tan[i] * h * (x3 - 2 * x2 + x) +
      v1 * (3 * x2 - 2 * x3) +
      tan[i + 1] * h * (x3 - x2)
    );
  };
}
