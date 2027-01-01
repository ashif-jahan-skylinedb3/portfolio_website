import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { api } from "../api";

export const AdminLayout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    api("/api/auth/me")
      .then(setUser)
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    navigate("/admin/login", { replace: true });
  };

  if (!user) return null;

  return (
    <div className="admin">
      <header className="admin-bar">
        <strong>
          AJ<span className="gold">.</span> Admin
        </strong>
        <nav aria-label="Admin navigation">
          <NavLink to="/admin/projects">Projects</NavLink>
          <NavLink to="/admin/blogs">Articles</NavLink>
          <NavLink to="/admin/settings">Settings</NavLink>
          <Link to="/" target="_blank">
            View site ↗
          </Link>
        </nav>
        <span className="admin-user">{user.name}</span>
        <button type="button" onClick={logout}>
          Log out
        </button>
      </header>
      <main className="admin-main">
        <Outlet context={{ user, setUser }} />
      </main>
    </div>
  );
};
