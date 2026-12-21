import { experience } from "@/content";
import { Eyebrow } from "./Eyebrow";
import { Scene } from "./Scene";

/** One job on each side of the ray of light: the software job under it, the business job above it. */
export function Experience() {
  return (
    <Scene name="experience" id={experience.id}>
      <h2 id="experience-title" className="sr-only">{experience.nav}</h2>
      {experience.jobs.map((job, i) => (
        <div key={job.company} className={i === 0 ? "job-low" : "job-high"}>
          <Eyebrow>{job.label}</Eyebrow>
          <h3>{job.role}</h3>
          <p className="job-where">
            <span>{job.company}</span> <span>{job.when}</span>
          </p>
          <ul>
            {job.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      ))}
    </Scene>
  );
}
