import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api";
import { Navbar } from "../components/Navbar";
import { formatDate } from "../format";

export const BlogView = ({ blog }) => {
  const meta = [blog.publishedAt && formatDate(blog.publishedAt), blog.author?.name && `By ${blog.author.name}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="project-detail">
      {meta && (
        <p className="eyebrow">
          <span /> {meta}
        </p>
      )}
      <h1>{blog.title}</h1>
      {blog.excerpt && <p className="lead">{blog.excerpt}</p>}
      {blog.coverImage && (
        <div className="project-media project-cover">
          <img src={blog.coverImage} alt="" decoding="async" />
        </div>
      )}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: blog.body }} />
    </article>
  );
};

export const BlogDetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api(`/api/blogs/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(setBlog)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.status === 404 ? "Article not found." : "Article could not be loaded.");
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <main className="page">
      <Navbar />
      <Link className="back-link" to="/blog">
        ← All articles
      </Link>
      {!blog && !error && <p className="status">Loading…</p>}
      {error && <p className="status">{error}</p>}
      {blog && (
        <>
          <title>{`${blog.title} — Ashif Jahan`}</title>
          <meta name="description" content={blog.excerpt} />
          <BlogView blog={blog} />
        </>
      )}
    </main>
  );
};
