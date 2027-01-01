import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../api";
import { ImageField } from "../../components/ImageField";
import { RichTextEditor } from "../../components/RichTextEditor";
import { formatDate } from "../../format";
import { BlogView } from "../BlogDetails";

const emptyBlog = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  coverImage: "",
  published: false,
  publishedAt: "",
};

export const ManageBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) return navigate("/admin/login", { replace: true });
      setError(err.message);
    },
    [navigate],
  );

  const load = useCallback(
    () => api("/api/admin/blogs").then(setBlogs).catch(handleError),
    [handleError],
  );

  useEffect(() => {
    load();
  }, [load]);

  const edit = (blog) => {
    setError("");
    setPreview(false);
    setForm({ ...emptyBlog, ...blog, publishedAt: blog.publishedAt?.slice(0, 10) ?? "" });
  };

  const update = (event) => {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (form._id) {
        await api(`/api/blogs/${form._id}`, { method: "PATCH", body: form });
      } else {
        await api("/api/blogs", { method: "POST", body: form });
      }
      setForm(null);
      load();
    } catch (err) {
      handleError(err);
    }
    setSaving(false);
  };

  const togglePublished = (blog) =>
    api(`/api/blogs/${blog._id}`, { method: "PATCH", body: { published: !blog.published } })
      .then(load)
      .catch(handleError);

  const remove = (blog) => {
    if (!confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;
    api(`/api/blogs/${blog._id}`, { method: "DELETE" }).then(load).catch(handleError);
  };

  if (form) {
    return (
      <section>
        <div className="admin-head">
          <h1>{form._id ? "Edit article" : "New article"}</h1>
          <button type="button" onClick={() => setPreview(!preview)}>
            {preview ? "Back to editor" : "Preview"}
          </button>
        </div>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {preview ? (
          <div className="admin-preview">
            <BlogView blog={form} />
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
              Excerpt <small>Shown in article lists and search results. Up to 300 characters.</small>
              <textarea name="excerpt" value={form.excerpt} onChange={update} required maxLength={300} rows={3} />
            </label>
            <ImageField
              label="Cover image"
              value={form.coverImage}
              onChange={(coverImage) => setForm((current) => current && { ...current, coverImage })}
              onError={handleError}
              uploading={uploading}
              setUploading={setUploading}
            />
            <div className="admin-field">
              <span>Article</span>
              <RichTextEditor
                key={form._id ?? "new"}
                value={form.body}
                onChange={(body) => setForm((current) => current && { ...current, body })}
                onError={handleError}
                setUploading={setUploading}
              />
            </div>
            <div className="admin-row">
              <label>
                Publication date <small>Set automatically on first publish. Change it for older articles.</small>
                <input type="date" name="publishedAt" value={form.publishedAt} onChange={update} />
              </label>
            </div>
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
        <h1>Articles</h1>
        <button type="button" className="primary" onClick={() => edit(emptyBlog)}>
          New article
        </button>
      </div>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {blogs.length === 0 ? (
        <p className="status">No articles yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Published</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => (
                <tr key={blog._id}>
                  <td>{blog.title}</td>
                  <td>
                    <span className={`badge ${blog.published ? "published" : ""}`}>
                      {blog.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>{blog.publishedAt ? formatDate(blog.publishedAt) : "—"}</td>
                  <td>
                    <button type="button" onClick={() => edit(blog)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => togglePublished(blog)}>
                      {blog.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" className="danger" onClick={() => remove(blog)}>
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
