import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useAuth } from "../../../context/AuthContext";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success("Welcome to MG Works");
      const redirect = params.get("redirect");
      let path = "/EmployeeDashboard";
      if (redirect) {
        try {
          const decoded = decodeURIComponent(redirect);
          if (decoded.startsWith("/")) path = decoded;
        } catch {
          /* ignore */
        }
      }
      navigate(path, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Sign-in failed. Try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      className="mg-login"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <aside className="mg-login__aside" aria-hidden={false}>
        <Link to="/" className="mg-login__brand">
          <span className="mg-login__mark">MG</span>
          <span>
            <div className="mg-login__brand-name">MG Works</div>
            <div className="mg-login__brand-sub">Human resources platform</div>
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <h1 className="mg-login__aside-title">
            Your HR workspace,
            <br />
            <em>one sign-in away.</em>
          </h1>
          <p className="mg-login__aside-text">
            Attendance, leave, payroll, people, and performance — connected in a single product
            built for teams that outgrew spreadsheets.
          </p>
          <div className="mg-login__tags">
            <span className="mg-login__tag mg-login__tag--forest">Secure JWT auth</span>
            <span className="mg-login__tag">Role-based access</span>
            <span className="mg-login__tag">India payroll ready</span>
          </div>
        </motion.div>

        <p className="mg-login__aside-foot">
          © {new Date().getFullYear()} MG Works · Manas Gupta
        </p>
      </aside>

      <div className="mg-login__main">
        <div className="mg-login__mobile-bar">
          <Link to="/" className="mg-login__brand">
            <span className="mg-login__mark">MG</span>
            <span className="mg-login__brand-name" style={{ fontSize: "1rem" }}>
              MG Works
            </span>
          </Link>
          <Link to="/" className="mg-login__back">
            ← Home
          </Link>
        </div>

        <motion.div
          className="mg-login__panel-wrap"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
        >
          <div className="mg-login__panel">
            <header className="mg-login__panel-head">
              <span className="mg-login__eyebrow">Workspace access</span>
              <h2 className="mg-login__panel-title">Sign in</h2>
              <p className="mg-login__panel-sub">Use your company email and password.</p>
            </header>

            <form className="mg-login__form" onSubmit={onSubmit} noValidate>
              <div className="mg-login__field">
                <label htmlFor="mg-login-email">Email</label>
                <input
                  id="mg-login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mg-login__field">
                <label htmlFor="mg-login-password">Password</label>
                <input
                  id="mg-login-password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error ? <p className="mg-login__error" role="alert">{error}</p> : null}
              <button type="submit" className="mg-login__submit" disabled={loading}>
                {loading ? "Signing in…" : "Enter workspace"}
                {!loading ? <ArrowForwardIcon sx={{ fontSize: 18 }} /> : null}
              </button>
            </form>

            <div className="mg-login__links">
              <Link to="/signup">Create account</Link>
              <Link to="/forgot-password">Forgot password</Link>
            </div>

            <p className="mg-login__fine">MG Works HRMS</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
