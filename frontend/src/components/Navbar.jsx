import { Link, NavLink } from "react-router";

export const linkedin = "https://www.linkedin.com/in/ashif-jahan-mba-ab18b111/";

export const Navbar = () => {
  return (
    <header className="nav">
      <Link className="brand" to="/" aria-label="Ashif Jahan home">
        <span>
          AJ<span className="gold">.</span>
        </span>
        <small>ASHIF JAHAN</small>
      </Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/blog">Articles</NavLink>
        <a href={linkedin} target="_blank" rel="noreferrer">
          Connect <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  );
};
