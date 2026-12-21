import { ai } from "@/content";
import { Decode } from "./Decode";
import { Eyebrow } from "./Eyebrow";
import { Scene } from "./Scene";

export function AiAutomation() {
  return (
    <Scene name="ai" id={ai.id}>
      <Eyebrow>{ai.nav}</Eyebrow>
      <h2 id="ai-title" className="title">
        <Decode lines={ai.headline} />
      </h2>
      <ul className="principles">
        {ai.principles.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ul>
      <p className="practice">
        <span>{ai.practice.label}:</span> {ai.practice.text}
      </p>
    </Scene>
  );
}
