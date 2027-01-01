import { Link } from "react-router";
import { Navbar } from "../components/Navbar";

export const NotFoundPage = () => {
  return (
    <main className="page">
      <title>Page not found — Ashif Jahan</title>
      <Navbar />
      <section className="not-found">
        <p className="eyebrow">
          <span /> 404
        </p>
        <h1>
          Page not found<span className="gold">.</span>
        </h1>
        <p className="status">The page you are looking for does not exist or has moved.</p>
        <Link className="secondary" to="/">
          Back to home <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
};
