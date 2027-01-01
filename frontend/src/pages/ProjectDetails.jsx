import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api";
import { Navbar } from "../components/Navbar";

export const ProjectView = ({ project }) => {
  const meta = [project.role, project.date && new Date(project.date).getUTCFullYear()]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="project-detail">
      {meta && (
        <p className="eyebrow">
          <span /> {meta}
        </p>
      )}
      <h1>{project.title}</h1>
      {project.summary && <p className="lead">{project.summary}</p>}
      {project.coverImage && (
        <div className="project-media project-cover">
          <img src={project.coverImage} alt="" decoding="async" />
        </div>
      )}
      {project.description && (
        <div className="project-body">
          {project.description.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      )}
      {project.link && (
        <a className="primary" href={project.link} target="_blank" rel="noreferrer">
          Visit project <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  );
};

export const ProjectDetails = () => {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api(`/api/projects/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(setProject)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.status === 404 ? "Project not found." : "Project could not be loaded.");
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <main className="page">
      <Navbar />
      <Link className="back-link" to="/projects">
        ← All projects
      </Link>
      {!project && !error && <p className="status">Loading…</p>}
      {error && <p className="status">{error}</p>}
      {project && (
        <>
          <title>{`${project.title} — Ashif Jahan`}</title>
          <meta name="description" content={project.summary} />
          <ProjectView project={project} />
        </>
      )}
    </main>
  );
};
