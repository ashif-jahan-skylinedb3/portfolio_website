import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router";
import { api } from "../../api";

const Message = ({ message }) =>
  message && (
    <p className={message.error ? "admin-error" : "admin-success"} role={message.error ? "alert" : "status"}>
      {message.text}
    </p>
  );

export const Settings = () => {
  const navigate = useNavigate();
  const { user, setUser } = useOutletContext();
  const [accountMessage, setAccountMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const handleError = (err, setMessage) => {
    if (err.status === 401) return navigate("/admin/login", { replace: true });
    setMessage({ text: err.message, error: true });
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    setAccountMessage(null);

    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      setUser(await api("/api/auth/account", { method: "PATCH", body }));
      setAccountMessage({ text: "Account updated." });
    } catch (err) {
      handleError(err, setAccountMessage);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage(null);
    const form = event.currentTarget;
    const { currentPassword, newPassword, confirmPassword } = Object.fromEntries(new FormData(form));
    if (newPassword !== confirmPassword) {
      return setPasswordMessage({ text: "New passwords do not match.", error: true });
    }

    try {
      await api("/api/auth/password", { method: "PATCH", body: { currentPassword, newPassword } });
      form.reset();
      setPasswordMessage({ text: "Password changed. All other sessions have been signed out." });
    } catch (err) {
      handleError(err, setPasswordMessage);
    }
  };

  return (
    <section className="admin-settings">
      <div className="admin-head">
        <h1>Settings</h1>
      </div>

      <form className="admin-form" onSubmit={saveAccount}>
        <h2>Account</h2>
        <Message message={accountMessage} />
        <label>
          Name
          <input name="name" defaultValue={user.name} required maxLength={100} />
        </label>
        <label>
          Email <small>Used to sign in.</small>
          <input type="email" name="email" defaultValue={user.email} autoComplete="username" required />
        </label>
        <div className="admin-actions">
          <button className="primary">Save account</button>
        </div>
      </form>

      <form className="admin-form" onSubmit={changePassword}>
        <h2>Password</h2>
        <Message message={passwordMessage} />
        <label>
          Current password
          <input type="password" name="currentPassword" autoComplete="current-password" required />
        </label>
        <label>
          New password <small>At least 12 characters.</small>
          <input type="password" name="newPassword" autoComplete="new-password" minLength={12} required />
        </label>
        <label>
          Confirm new password
          <input type="password" name="confirmPassword" autoComplete="new-password" minLength={12} required />
        </label>
        <div className="admin-actions">
          <button className="primary">Change password</button>
        </div>
      </form>
    </section>
  );
};
