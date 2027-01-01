import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../api";
import { ProjectView } from "../ProjectDetails";

const emptyProject = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  role: "",
  date: "",
  coverImage: "",
  link: "",
  featured: false,
  published: false,
  order: 0,
};

export const ManageProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef(null);

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) return navigate("/admin/login", { replace: true });
      setError(err.message);
    },
    [navigate],
  );

  const load = useCallback(
    () => api("/api/admin/projects").then(setProjects).catch(handleError),
    [handleError],
  );

  useEffect(() => {
    load();
  }, [load]);

  const edit = (project) => {
    setError("");
    setPreview(false);
    setForm({ ...emptyProject, ...project, date: project.date?.slice(0, 10) ?? "" });
  };

  const update = (event) => {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return setError("Image must be 10 MB or smaller.");

    setError("");
    setUploading(true);
    try {
      const { url } = await api("/api/uploads", { method: "POST", body: file });
      setForm((current) => ({ ...current, coverImage: url }));
    } catch (err) {
      handleError(err);
    }
    setUploading(false);
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (form._id) {
        await api(`/api/projects/${form._id}`, { method: "PATCH", body: form });
      } else {
        await api("/api/projects", { method: "POST", body: form });
      }
      setForm(null);
      load();
    } catch (err) {
      handleError(err);
    }
    setSaving(false);
  };

  const togglePublished = (project) =>
    api(`/api/projects/${project._id}`, {
      method: "PATCH",
      body: { published: !project.published },
    })
      .then(load)
      .catch(handleError);

  const remove = (project) => {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    api(`/api/projects/${project._id}`, { method: "DELETE" }).then(load).catch(handleError);
  };

  if (form) {
    return (
      <section>
        <div className="admin-head">
          <h1>{form._id ? "Edit project" : "New project"}</h1>
          <button type="button" onClick={() => setPreview(!preview)}>
            {preview ? "Back to form" : "Preview"}
          </button>
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {preview ? (
          <div className="admin-preview">
            <ProjectView project={form} />
          </div>
        ) : (
          <form className="admin-form" onSubmit={save}>
            <label>
              Title
              <input name="title" value={form.title} onChange={update} required maxLength={150} />
            </label>
            <label>
              Slug <small>URL name. Leave empty to generate it from the title.</small>
              <input name="slug" value={form.slug} onChange={update} />
            </label>
            <label>
              Summary <small>Shown on project cards. Up to 300 characters.</small>
              <textarea name="summary" value={form.summary} onChange={update} required maxLength={300} rows={3} />
            </label>
            <label>
              Description <small>Separate paragraphs with a blank line.</small>
              <textarea name="description" value={form.description} onChange={update} rows={10} />
            </label>
            <div className="admin-row">
              <label>
                Role
                <input name="role" value={form.role} onChange={update} placeholder="e.g. Founder & CEO" />
              </label>
              <label>
                Date
                <input type="date" name="date" value={form.date} onChange={update} />
              </label>
              <label>
                Display order <small>Lower shows first</small>
                <input type="number" name="order" value={form.order} onChange={update} required />
              </label>
            </div>
            <div className="admin-upload">
              <label>
                Cover image <small>Upload a JPEG, PNG or WebP (max 10 MB, resized automatically) or paste a URL.</small>
                <input name="coverImage" value={form.coverImage} onChange={update} placeholder="https://… or /uploads/…" />
              </label>
              <div className="admin-upload-actions">
                {form.coverImage && <img className="admin-thumb" src={form.coverImage} alt="" />}
                <button type="button" onClick={() => fileInput.current.click()} disabled={uploading}>
                  {uploading ? "Uploading…" : "Upload image"}
                </button>
                {form.coverImage && (
                  <button type="button" onClick={() => setForm({ ...form, coverImage: "" })}>
                    Remove
                  </button>
                )}
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} hidden />
              </div>
            </div>
            <label>
              External link
              <input type="url" name="link" value={form.link} onChange={update} placeholder="https://…" />
            </label>
            <label className="check">
              <input type="checkbox" name="featured" checked={form.featured} onChange={update} />
              Feature on homepage
            </label>
            <label className="check">
              <input type="checkbox" name="published" checked={form.published} onChange={update} />
              Published (visible to the public)
            </label>
            <div className="admin-actions">
              <button className="primary" disabled={saving || uploading}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button type="button" onClick={() => setForm(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    );
  }

  return (
    <section>
      <div className="admin-head">
        <h1>Projects</h1>
        <button type="button" className="primary" onClick={() => edit(emptyProject)}>
          New project
        </button>
      </div>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {projects.length === 0 ? (
        <p className="status">No projects yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Order</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project._id}>
                  <td>
                    {project.title}
                    {project.featured && <span className="badge featured">Featured</span>}
                  </td>
                  <td>
                    <span className={`badge ${project.published ? "published" : ""}`}>
                      {project.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>{project.order}</td>
                  <td>
                    <button type="button" onClick={() => edit(project)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => togglePublished(project)}>
                      {project.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" className="danger" onClick={() => remove(project)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
