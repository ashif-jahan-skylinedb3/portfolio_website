import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../api";

export const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api("/api/auth/me")
      .then(() => navigate("/admin/projects", { replace: true }))
      .catch(() => {});
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      await api("/api/auth/login", { method: "POST", body });
      navigate("/admin/projects", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <main className="admin login">
      <form className="admin-form" onSubmit={handleSubmit}>
        <h1>
          AJ<span className="gold">.</span> Admin
        </h1>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <label>
          Email
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        <button className="primary" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
};
