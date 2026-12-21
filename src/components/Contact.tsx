import { contact } from "@/content";
import { Action } from "./Action";
import { Decode } from "./Decode";
import { Eyebrow } from "./Eyebrow";
import { Scene } from "./Scene";

export function Contact() {
  return (
    <Scene name="contact" id={contact.id}>
      <div className="contact-text">
        <Eyebrow>{contact.available}</Eyebrow>
        <h2 id="contact-title" className="title">
          <Decode lines={contact.headline} />
        </h2>
        <p className="contact-second">{contact.second}</p>
        <p className="lead">{contact.intro}</p>
        <div className="actions">
          <Action link={contact.primary} kind="light" />
          <Action link={contact.secondary} kind="dark" />
        </div>
        <ul className="contact-links">
          {contact.links.map((l) => (
            <li key={l.label}>
              <a className="text-link" href={l.href} {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                {l.label}
                {l.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Scene>
  );
}
