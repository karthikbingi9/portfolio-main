import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig, useMotionValueEvent, useSpring } from "motion/react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Sun,
  Moon,
  Menu,
  X,
  MapPin,
  FileText,
  Cloud,
  Terminal,
  Server,
  Code2,
  GitBranch,
  Mail,
  Download,
} from "lucide-react";
import { Terrain } from "./Terrain";
import { Contact } from "./Contact";
import { Resume } from "./Resume";
import { Projects } from "./Projects";
import { profile as p, skills, github, experience } from "./data";
import "@fontsource-variable/inter/index.css";
import "./style.css";
const sections = ["Home", "About", "Skills", "Projects", "Education", "Experience", "Resume", "Contact"];
const icons = [Cloud, GitBranch, Terminal, Server, Code2];
function Logo() {
  return (
    <a className="logo" href="#home">
      <img width="43" height="36" src="/bk.svg" alt="BK home" />
    </a>
  );
}
function Social() {
  return (
    <div className="social flex items-center gap-5">
      <a href={github}>
        GitHub <ArrowUpRight />
      </a>
      <a href={p.linkedin}>
        LinkedIn <ArrowUpRight />
      </a>
    </div>
  );
}
function Header() {
  const [active, setActive] = useState("Home"),
    [open, toggle] = useState(false),
    [light, theme] = useState(document.documentElement.classList.contains("light"));
  useEffect(() => {
    function scroll() {
      let current = "Home";
      for (const section of sections) {
        if (
          (document.getElementById(section.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <
          innerHeight * 0.35
        )
          current = section;
      }
      setActive(current);
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        toggle(false);
        document.getElementById("menu")?.focus();
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="glass">
      <Logo />
      <nav className={open ? "open" : ""}>
        {sections.map((s) => (
          <a
            key={s}
            aria-current={active === s ? "location" : undefined}
            href={`#${s.toLowerCase()}`}
            onClick={() => toggle(false)}
          >
            {s}
          </a>
        ))}
      </nav>
      <button
        className="circle"
        type="button"
        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
        onClick={() => {
          theme(!light);
          document.documentElement.classList.toggle("light", !light);
          try {
            localStorage.setItem("theme", light ? "dark" : "light");
          } catch {}
        }}
      >
        {light ? <Moon /> : <Sun />}
      </button>
      <button
        id="menu"
        type="button"
        aria-label="Navigation menu"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Hero() {
  const scene = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 55, damping: 18 });
  useMotionValueEvent(x, "change", (value) => {
    if (scene.current) scene.current.style.transform = `translateX(${value}px)`;
  });
  return (
    <section
      id="home"
      onPointerMove={(e) => {
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          x.set((e.clientX / innerWidth - 0.5) * 20);
      }}
    >
      <div aria-hidden="true" className="scene" ref={scene}>
        <Terrain />
      </div>
      <div className="wrap hero">
        <div className="location">
          <MapPin />
          {p.location}
        </div>
        <h1>{p.name}</h1>
        <h2>{p.role}</h2>
        <p>{p.intro}</p>
        <div className="actions flex flex-wrap gap-3">
          <a className="btn primary" href="#projects">
            View Projects <ArrowUpRight />
          </a>
          <a className="btn" href="/resume/">
            <FileText /> View Resume
          </a>
          <a className="contactLink" href="#contact">
            <Mail />
            Contact Me
          </a>
        </div>
        <div className="heroFoot">
          <Social />
          <a href="#about" className="scroll">
            Scroll to explore <ArrowDown />
          </a>
        </div>
      </div>
    </section>
  );
}
function Portfolio() {
  return (
    <>
      <a className="skip" href="#about">
        Skip introduction
      </a>
      <Header />
      <main>
        <Hero />
        <div className="wrap content">
          <section id="about" className="split">
            <h2>About me</h2>
            <div>
              <p>{p.bio}</p>
              <p>{p.approach}</p>
            </div>
          </section>
          <section id="skills">
            <h2>Technical skills</h2>
            <div className="cards skills">
              {skills.map(([title, practice, learning], i) => {
                const Icon = icons[i];
                return (
                  <details className="glass" key={title}>
                    <summary>
                      <Icon />
                      {title}
                      <ArrowDown />
                    </summary>
                    <small>Hands-on practice</small>
                    <p>{practice}</p>
                    <small>Foundations & learning</small>
                    <p>{learning}</p>
                  </details>
                );
              })}
            </div>
          </section>
          <section id="projects">
            <h2>Selected projects</h2>
            <Projects />
          </section>
          <section id="education" className="split">
            <h2>Education</h2>
            <div className="timeline">
              <article>
                <small>{p.period} · In progress</small>
                <h3>{p.degree}</h3>
                <p>{p.school}</p>
                <p>
                  Coursework includes control systems, digital signal processing and renewable energy.
                </p>
              </article>
            </div>
          </section>
          <section id="experience" className="split">
            <h2>Experience</h2>
            <div className="timeline">
              {experience.map(([type, title, body]) => (
                <article key={title}>
                  <small>{type}</small>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </section>
          <section id="resume" className="split">
            <h2>Resume</h2>
            <div>
              <p>A one-page summary of my education, projects and practical training.</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn primary" href="/resume/">
                  Preview & print <FileText />
                </a>
                <a className="btn" download href="/Bingi-Karthik.pdf">
                  Download PDF <Download />
                </a>
              </div>
            </div>
          </section>
          <section id="contact" className="split">
            <div>
              <h2>Get in touch</h2>
              <p>I’m interested in entry-level cloud support and DevOps opportunities.</p>
              <Social />
            </div>
            <Contact />
          </section>
        </div>
      </main>
      <footer className="wrap">
        <Logo />
        <div>
          © {new Date().getFullYear()} {p.name}
          <br />
          {p.role}
        </div>
        <a href="#projects">Projects</a>
        <a href={github}>GitHub</a>
        <a href="#home">
          Back to top <ArrowUp />
        </a>
      </footer>
    </>
  );
}
try {
  document.documentElement.classList.toggle("light", localStorage.getItem("theme") === "light");
} catch {}
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <MotionConfig reducedMotion="user">
      {location.pathname.startsWith("/resume/") ? <Resume /> : <Portfolio />}
    </MotionConfig>,
  );
