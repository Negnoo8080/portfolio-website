import { about } from "@/content";
import { Decode } from "./Decode";
import { Eyebrow } from "./Eyebrow";
import { Scene } from "./Scene";

export function About() {
  return (
    <Scene name="about" id={about.id}>
      <Eyebrow>{about.nav}</Eyebrow>
      <h2 id="about-title" className="title">
        <Decode lines={about.headline} />
      </h2>
      <div className="about-text">
        {about.paragraphs.map((p, i) => (
          <p key={p}>
            {p}
            {i === about.paragraphs.length - 1 && <> <a href={about.invite.href}>{about.invite.label}</a></>}
          </p>
        ))}
      </div>
      <dl className="facts">
        {about.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </Scene>
  );
}
