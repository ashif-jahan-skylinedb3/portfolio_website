import { Link } from "react-router";
import { linkedin } from "./Navbar";

const year = new Date().getFullYear();

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div>
          <Link className="brand" to="/" aria-label="Ashif Jahan home">
            <span>
              AJ<span className="gold">.</span>
            </span>
            <small>ASHIF JAHAN</small>
          </Link>
          <p className="site-footer-title">MBA · Owner &amp; CEO, SkylineDB3</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/blog">Articles</Link>
          <a href={linkedin} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
      <div className="site-footer-bottom">
        <small>© {year} Ashif Jahan. All rights reserved.</small>
        <Link to="/admin/login" rel="nofollow">
          Admin login
        </Link>
      </div>
    </footer>
  );
};
