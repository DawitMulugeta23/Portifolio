import { useState } from "react";
import { ArrowLeft, Lock, Loader2, ShieldAlert } from "lucide-react";
import { authAPI } from "../services/api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authAPI.login({
        username: username.trim(),
        password,
      });

      window.sessionStorage.setItem("token", data.token);
      window.sessionStorage.setItem("username", data.username);
      setPassword("");
      onLogin?.();
    } catch (err) {
      if (err.status) {
        setError(err.message || "Invalid username or password.");
      } else {
        setError("Cannot reach the API server. Please check backend connectivity.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card">
        <a href="#/" className="admin-back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </a>

        <div className="admin-auth-header">
          <div className="admin-auth-emblem">
            <Lock size={22} aria-hidden="true" />
          </div>
          <h1>Admin Console</h1>
          <p>Sign in with your administrator credentials to manage portfolio data.</p>
        </div>

        {error && (
          <div className="admin-alert is-error" role="alert">
            <ShieldAlert size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form className="admin-auth-form" onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Username</span>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              required
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>

          <button type="submit" className="admin-btn-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
