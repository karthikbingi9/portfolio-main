import { useState, useEffect } from "react";
import { ArrowUpRight, Search, Plus, Boxes, Workflow, Printer, CalendarDays } from "lucide-react";
import { profile, github, projects } from "./data";
type Repo = {
  name: string;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  private: boolean;
};
const icons = [Workflow, Boxes, Printer, CalendarDays];
function useRepos() {
  const [repos, set] = useState<Repo[] | null>(null);
  useEffect(() => {
    const key = `public-${profile.user}`;
    async function load() {
      try {
        const cache = JSON.parse(localStorage.getItem(key) || "null");
        if (cache && Date.now() - cache.at < 900000 && Array.isArray(cache.rows)) {
          set(cache.rows);
          return;
        }
      } catch {}
      try {
        const result = await fetch(
          `https://api.github.com/users/${profile.user}/repos?sort=pushed&per_page=100`,
          { signal: AbortSignal.timeout(6000) },
        );
        if (!result.ok) throw Error();
        const rows: Repo[] = (await result.json()).filter(
          (r: Repo) => r.private === false && !!r.pushed_at,
        );
        set(rows);
        try {
          localStorage.setItem(key, JSON.stringify({ rows, at: Date.now() }));
        } catch {}
      } catch {
        set([]);
      }
    }
    load();
  }, []);
  return repos;
}
export function Projects() {
  const [query, search] = useState(""),
    [filter, select] = useState("All");
  const repos = useRepos();
  const items = projects.filter(
    (p) =>
      (filter === "All" || p.group === filter) &&
      Object.values(p).join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="tools flex flex-wrap items-center gap-2">
        {["All", "DevOps", "Cloud", "Web"].map((f) => (
          <button type="button" key={f} aria-pressed={filter === f} onClick={() => select(f)}>
            {f}
          </button>
        ))}
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="cards">
        {items.map((p) => {
          const Icon = icons[projects.indexOf(p)];
          const repo = repos?.find((r) => r.name === p.repo);
          return (
            <article className="glass" key={p.repo}>
              <div className="flex justify-between items-center">
                <Icon size={27} />
                <small>{p.status}</small>
              </div>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <strong>{p.stack}</strong>
              <details>
                <summary>
                  Project details <Plus />
                </summary>
                <p>{p.detail}</p>
                {repo && (
                  <p>
                    {repo.language} · {repo.stargazers_count} stars · Pushed{" "}
                    {repo.pushed_at.slice(0, 10)}
                  </p>
                )}
                <a href={`${github}/${p.repo}`}>
                  View repository <ArrowUpRight />
                </a>
              </details>
            </article>
          );
        })}
      </div>
      {!items.length && <p role="status">No projects match. Try another keyword or category.</p>}
      <p className="activity" role="status">
        {!repos
          ? "Loading GitHub activity…"
          : repos.length
            ? `Latest public push · ${repos[0].name} · ${repos[0].pushed_at.slice(0, 10)}`
            : "Live activity unavailable. Showing selected projects."}
      </p>
      <a href={`${github}?tab=repositories`}>
        All public repositories <ArrowUpRight />
      </a>
    </>
  );
}
