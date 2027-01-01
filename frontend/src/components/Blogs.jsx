import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api";
import { formatDate } from "../format";

export const Blogs = ({ latest = false }) => {
  const [blogs, setBlogs] = useState(null);
  const [error, setError] = useState("");
  const Heading = latest ? "h2" : "h1";

  useEffect(() => {
    const controller = new AbortController();
    api(`/api/blogs${latest ? "?limit=3" : ""}`, { signal: controller.signal })
      .then(setBlogs)
      .catch((err) => {
        if (err.name !== "AbortError") setError("Articles could not be loaded.");
      });
    return () => controller.abort();
  }, [latest]);

  return (
    <section className="articles" id="articles" aria-labelledby="articles-title">
      <div className="section-head">
        <div>
          <p className="eyebrow">
            <span /> Latest writing
          </p>
          <Heading id="articles-title">Articles</Heading>
        </div>
        {latest && blogs?.length > 0 && (
          <Link className="secondary" to="/blog">
            All articles <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      {!blogs && !error && <p className="status">Loading articles…</p>}
      {error && <p className="status">{error}</p>}
      {blogs?.length === 0 && (
        <p className="status">{latest ? "Articles will be published here soon." : "No articles published yet."}</p>
      )}

      <div className="article-list">
        {blogs?.map((blog) => (
          <Link className="article-item" to={`/blog/${blog.slug}`} key={blog._id}>
            <time dateTime={blog.publishedAt}>{formatDate(blog.publishedAt)}</time>
            <div>
              <h3>{blog.title}</h3>
              <p>{blog.excerpt}</p>
              <span className="article-more">
                Read article <span aria-hidden="true">→</span>
              </span>
            </div>
            {blog.coverImage && (
              <div className="project-media article-thumb">
                <img src={blog.coverImage} alt="" loading="lazy" decoding="async" />
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
};
