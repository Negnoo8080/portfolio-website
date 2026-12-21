import { projects } from "@/content";
import { Decode } from "./Decode";
import { Eyebrow } from "./Eyebrow";
import { Scene } from "./Scene";

export function Projects() {
  return (
    <Scene name="projects" id={projects.id}>
      <div className="projects-head">
        <Eyebrow>{projects.nav}</Eyebrow>
        <h2 id="projects-title" className="title">
          <Decode lines={projects.headline} />
        </h2>
        <p className="lead">{projects.intro}</p>
      </div>
      <div className="projects-list">
        <ul>
          {projects.items.map((p) => (
            <li key={p.title}>
              <a href={p.href} target="_blank" rel="noopener noreferrer">
                <h3>
                  {p.title}
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                  </svg>
                  <span className="sr-only"> (opens GitHub in a new tab)</span>
                </h3>
                <p>{p.text}</p>
                <p className="tech">{p.tech}</p>
              </a>
            </li>
          ))}
        </ul>
        <a className="text-link" href={projects.more.href} target="_blank" rel="noopener noreferrer">
          {projects.more.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </Scene>
  );
}
