/**
 * Text that resolves from random characters, left to right. CSS only, so it works before any script runs.
 * Screen readers get the plain text once.
 */
const GLYPHS = "ABCDEFGHKLMNPRSTXZabdeghknopqs0123456789<>/{}=+*";

export function Decode({ lines, delay = 0 }: { lines: readonly string[]; delay?: number }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true" className="decode">
        {lines.map((line, l) => (
          <span key={l} className="block">
            {l > 0 && " "}
            {line.split(" ").map((word, w) => (
              <span key={w}>
                {w > 0 && " "}
                <span className="inline-block">
                  {[...word].map((ch, c) => {
                    const i = n++;
                    return (
                      <span key={c} className="ch" data-g={GLYPHS[(i * 17 + ch.charCodeAt(0) * 7) % GLYPHS.length]} style={{ "--d": `${delay + l * 120 + i * 24}ms` } as React.CSSProperties}>
                        {ch}
                      </span>
                    );
                  })}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
