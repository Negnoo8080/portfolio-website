import { hero, portrait } from "@/content";
import { Action } from "./Action";
import { Decode } from "./Decode";
import { Scene } from "./Scene";

/** The name runs across the whole screen, behind the portrait. Stage.tsx turns the head while you scroll. */
export function Hero() {
  const behind = (
    <>
      <h1 id="hero-title" className="hero-name">
        <Decode lines={hero.name} delay={60} />
      </h1>
      <div className="portrait">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={portrait.last} />
          <img src={portrait.first} width={portrait.width} height={portrait.height} alt={portrait.alt} fetchPriority="high" />
        </picture>
        <canvas aria-hidden="true" />
      </div>
    </>
  );
  return (
    <Scene name="hero" id="top" behind={behind}>
      <p className="hero-tagline">
        {hero.tagline.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </p>
      <p className="hero-intro">{hero.intro}</p>
      <div className="actions">
        <Action link={hero.primary} kind="light" />
        <Action link={hero.secondary} kind="dark" />
      </div>
    </Scene>
  );
}
