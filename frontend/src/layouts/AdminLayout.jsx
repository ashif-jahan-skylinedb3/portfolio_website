import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { api } from "../api";

// Line icons, drawn on a 24px grid
const icons = {
  homepage: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <circle cx="9.5" cy="9.5" r="1.5" />
      <path d="M20 15l-4.5-4.5L6 20" />
    </>
  ),
  projects: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  articles: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  settings: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  site: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
  logout: <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

const Icon = ({ name }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {icons[name]}
  </svg>
);

const menu = [
  {
    heading: "Content",
    items: [
      { to: "/admin/homepage", label: "Homepage", icon: "homepage" },
      { to: "/admin/projects", label: "Projects", icon: "projects" },
      { to: "/admin/blogs", label: "Articles", icon: "articles" },
    ],
  },
  { heading: "Account", items: [{ to: "/admin/settings", label: "Settings", icon: "settings" }] },
];

export const AdminLayout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    api("/api/auth/me")
      .then(setUser)
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  // Escape closes the phone menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    navigate("/admin/login", { replace: true });
  };

  if (!user) return null;

  const closeMenu = () => setMenuOpen(false);
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div className={`admin admin-shell${menuOpen ? " menu-open" : ""}`}>
      <header className="admin-topbar">
        <span className="admin-logo">
          AJ<span className="gold">.</span>
        </span>
        <button
          type="button"
          className="admin-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name="menu" /> Menu
        </button>
      </header>

      <aside className="admin-sidebar" id="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-logo">
            AJ<span className="gold">.</span>
          </span>
          <span>
            <strong>Ashif Jahan</strong>
            <small>Control panel</small>
          </span>
        </div>

        <nav className="admin-menu" aria-label="Admin navigation">
          {menu.map((group) => (
            <div className="admin-menu-group" key={group.heading}>
              <p className="admin-menu-heading">{group.heading}</p>
              {group.items.map((item) => (
                <NavLink className="admin-menu-link" to={item.to} key={item.to} onClick={closeMenu}>
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="admin-menu-group">
            <p className="admin-menu-heading">Website</p>
            <Link className="admin-menu-link" to="/" target="_blank" rel="noreferrer" onClick={closeMenu}>
              <Icon name="site" />
              View site
              <span className="visually-hidden"> (opens in a new tab)</span>
            </Link>
          </div>
        </nav>

        <div className="admin-account">
          <span className="admin-avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="admin-account-text">
            <strong className="admin-user">{user.name}</strong>
            <small>{user.email}</small>
          </span>
          <button type="button" className="admin-logout" onClick={logout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </aside>

      {menuOpen && <button type="button" className="admin-backdrop" aria-label="Close menu" onClick={closeMenu} />}

      <main className="admin-main">
        <Outlet context={{ user, setUser }} />
      </main>
    </div>
  );
};
