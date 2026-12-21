import { scenes, type SceneName } from "@/fibres/story";

/** One full-screen moment of the story. The text sits in `.scene-copy`, which Stage.tsx moves in and out. */
export function Scene({ name, id, children, behind }: { name: SceneName; id: string; children: React.ReactNode; behind?: React.ReactNode }) {
  return (
    <section id={id} className="scene" data-scene={name} style={{ "--hold": scenes[name].hold } as React.CSSProperties} aria-labelledby={`${name}-title`}>
      <div className="scene-pin">
        {behind}
        <div className={`scene-copy ${name}-copy`}>{children}</div>
      </div>
    </section>
  );
}
