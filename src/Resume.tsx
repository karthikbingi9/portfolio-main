import { Download, Printer, ArrowLeft } from "lucide-react";
import { profile as p, github, experience, projects, skills } from "./data";
export function Actions() {
  return (
    <div className="flex flex-wrap gap-3">
      <a className="btn primary" download href="/Bingi-Karthik.pdf">
        <Download /> Download PDF
      </a>
      <button type="button" onClick={() => window.print()}>
        <Printer /> Print Resume
      </button>
    </div>
  );
}
export function Resume() {
  return (
    <main className="paperWrap">
      <nav>
        <a href="/#resume">
          <ArrowLeft /> Portfolio
        </a>
        <Actions />
      </nav>
      <article className="paper">
        <h1>{p.name}</h1>
        <b>{p.role}</b>
        <div>
          {p.location} · <a href={github}>{github.slice(8)}</a> ·{" "}
          <a href={p.linkedin}>{p.linkedin.slice(12, -1)}</a>
        </div>
        <h2>Summary</h2>
        <p>{p.intro} Seeking an entry-level opportunity in cloud support or DevOps.</p>
        <h2>Education</h2>
        <b>{p.degree}</b>
        <div>
          {p.school} · {p.period} (expected)
        </div>
        <h2>Technical skills</h2>
        {skills.map(([title, practice, learning]) => (
          <div key={title}>
            <b>{title}</b> — {practice}. Learning {learning}.
          </div>
        ))}
        <h2>Selected projects</h2>
        {projects.map((item) => (
          <p key={item.repo}>
            <b>
              <a href={`${github}/${item.repo}`}>{item.title}</a>
            </b>{" "}
            · {item.stack} · {item.status}
            <br />
            {item.detail}
          </p>
        ))}
        <h2>Practical experience</h2>
        {experience.map(([type, title, description]) => (
          <p key={title}>
            <b>{title}</b> · {type}
            <br />
            {description}
          </p>
        ))}
      </article>
    </main>
  );
}
