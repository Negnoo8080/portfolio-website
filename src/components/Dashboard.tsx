import { dashboard, site } from "@/content";
import { Icon, type IconName } from "./Icon";
import { Scene } from "./Scene";

const outside = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** The card that rises out of the iris. All words and links come from content.ts. */
export function Dashboard() {
  const { links, numbers, status, next, flow, education, skills } = dashboard;
  return (
    <Scene name="skills" id={dashboard.id}>
      <div className="card">
        <div className="dash-side">
          <p className="dash-name">
            <svg viewBox="0 0 22 16" width="22" height="16" fill="currentColor" aria-hidden="true">
              <path d="M4 0h4L4 16H0zM11 0h4l-4 16H7zM18 0h4l-4 16h-4z" />
            </svg>
            {site.name}
          </p>
          <ul>
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} download={l.download || undefined} {...outside(l.href)}>
                  <Icon name={l.icon as IconName} />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="dash-main">
          <h2 id="skills-title" className="sr-only">{dashboard.title}</h2>
          <div className="dash-top">
            <dl>
              {numbers.map((n) => (
                <div key={n.label}>
                  <dt>{n.label}</dt>
                  <dd>{n.value} <span>{n.unit}</span></dd>
                </div>
              ))}
            </dl>
            <p className="dash-status">{status}</p>
          </div>

          <div className="dash-next">
            <Icon name="calendar" />
            <p>{next.label}<span>{next.detail}</span></p>
            <p className="dash-term">{next.value}</p>
            <a href={next.action.href}>{next.action.label} <span aria-hidden="true">→</span></a>
          </div>

          <section className="dash-box" aria-labelledby="flow-title">
            <h3 id="flow-title">{flow.title}</h3>
            <p className="dash-note">{flow.note}</p>
            <ol className="steps">
              {flow.steps.map((step, i) => (
                <li key={step.name} style={{ "--i": i } as React.CSSProperties}>
                  <span className="step-plot"><span className="step">{step.name}</span></span>
                  <span className="step-tools">
                    {step.tools.map((tool) => <span key={tool}>{tool} </span>)}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="dash-box" aria-labelledby="education-title">
            <h3 id="education-title">{education.title}</h3>
            <ul className="dash-list">
              {education.items.map((e) => (
                <li key={e.name}>
                  <p>{e.name}</p>
                  <p>{e.by}</p>
                  <span>{e.when}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="dash-skills" aria-labelledby="groups-title">
            <h3 id="groups-title">{skills.title}</h3>
            <dl>
              {skills.groups.map((g) => (
                <div key={g.label}>
                  <dt><Icon name={g.icon as IconName} />{g.label}</dt>
                  <dd>{g.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </Scene>
  );
}
