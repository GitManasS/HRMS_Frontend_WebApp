import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { useAuth } from "../../../context/AuthContext";
import "../../styles/mgworks.css";
import { Button, Input } from "../../components/ui";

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
    <div className="flex min-h-screen items-stretch bg-mg-bg">
      <div className="mg-login-hero hidden w-1/2 flex-col justify-between p-12 text-mg-text lg:flex">
        <div>
          <div className="inline-flex items-center gap-3 rounded-2xl border border-mg-border bg-mg-surface px-4 py-2 shadow-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 font-display text-xs font-black text-white">
              MG
            </span>
            <div>
              <p className="font-display text-lg font-bold">MG Works</p>
              <p className="text-xs text-mg-muted">Full-stack craftsmanship</p>
            </div>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <h1 className="font-display text-4xl font-bold leading-tight">
            Built by a <span className="mg-gradient-text">full-stack developer</span> who ships product.
          </h1>
          <p className="max-w-lg text-lg text-mg-muted">
            MG Works blends opinionated UX, pragmatic architecture, and an HR workspace that respects how real teams operate.
          </p>
          <div className="flex flex-wrap gap-2 pt-4">
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-500/15 dark:text-violet-200">React · Node</span>
            <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-medium text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-100">Secure HRMS</span>
            <span className="rounded-full bg-mg-subtle px-3 py-1 text-xs text-mg-muted">HRMS toolkit</span>
          </div>
        </motion.div>
        <p className="text-xs text-mg-muted">
          Designed & built by{" "}
          <span className="text-mg-text font-semibold">Manas Gupta</span>
        </p>
      </div>

      <div className="flex w-full flex-1 items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="rounded-2xl border border-mg-border bg-mg-surface p-8 shadow-lg">
            <div className="mb-8 text-center lg:text-left">
              <p className="font-display text-xl font-bold text-mg-text">Sign in</p>
              <p className="mt-1 text-sm text-mg-muted">Access your MG Works workspace</p>
            </div>
            <form className="space-y-4" onSubmit={onSubmit}>
              <Input
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error ? <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing in…" : "Continue"}
              </Button>
            </form>
            <div className="mt-8 flex justify-between text-xs text-mg-muted">
              <Link className="font-medium text-violet-700 hover:text-violet-900 dark:text-violet-300 dark:hover:text-violet-200" to="/signup">
                Create account
              </Link>
              <Link className="font-medium text-cyan-700 hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200" to="/forgot-password">
                Forgot password
              </Link>
            </div>
          </div>

          <p className="mt-6 px-4 text-center text-[10px] uppercase tracking-[0.2em] text-mg-muted">
            MG Works — HRMS
          </p>
        </motion.div>
      </div>
    </div>
  );
}
