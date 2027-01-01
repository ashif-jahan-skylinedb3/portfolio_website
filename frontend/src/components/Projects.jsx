import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api";

export const Projects = ({ featured = false }) => {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const Heading = featured ? "h2" : "h1";

  useEffect(() => {
    const controller = new AbortController();
    api("/api/projects", { signal: controller.signal })
      .then(setProjects)
      .catch((err) => {
        if (err.name !== "AbortError") setError("Projects could not be loaded.");
      });
    return () => controller.abort();
  }, []);

  // Homepage: featured projects, or the latest three until some are featured
  const highlighted = projects?.filter((project) => project.featured);
  const shown = featured && projects ? (highlighted.length ? highlighted : projects.slice(0, 3)) : projects;

  return (
    <section className="projects" id="projects" aria-labelledby="projects-title">
      <div className="section-head">
        <div>
          <p className="eyebrow">
            <span /> Selected work
          </p>
          <Heading id="projects-title">Projects &amp; ventures</Heading>
        </div>
        {featured && projects?.length > 0 && (
          <Link className="secondary" to="/projects">
            View all projects <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      {!projects && !error && <p className="status">Loading projects…</p>}
      {error && <p className="status">{error}</p>}
      {shown?.length === 0 && (
        <p className="status">{featured ? "Projects will be showcased here soon." : "No projects published yet."}</p>
      )}

      <div className="project-grid">
        {shown?.map((project) => (
          <Link className="project-card" to={`/projects/${project.slug}`} key={project._id}>
            <div className="project-media">
              {project.coverImage ? (
                <img src={project.coverImage} alt="" loading="lazy" decoding="async" />
              ) : (
                <span className="project-monogram" aria-hidden="true">
                  {project.title.charAt(0)}
                </span>
              )}
            </div>
            <div className="project-card-body">
              <p className="project-meta">
                {[project.role, project.date && new Date(project.date).getUTCFullYear()]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
