import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import "../../styles/mgworks.css";
import { Button, GlassCard, Input } from "../../components/ui";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function onSubmit(e) {
    e.preventDefault();
    toast.info("Signup is routed through your organization admin in this deployment.");
  }

  return (
    <div className="mg-mesh-bg flex min-h-screen items-center justify-center p-6 sm:p-10">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-3 rounded-2xl border border-mg-border px-5 py-2 mg-glass">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 font-display text-xs font-black text-white">
              MG
            </span>
            <div className="text-left">
              <p className="font-display font-bold text-mg-text">MG Works</p>
              <p className="text-xs text-mg-muted">Join the workspace</p>
            </div>
          </span>
          <motion.h1 className="mt-8 font-display text-3xl font-bold text-mg-text">
            Kick off your <span className="mg-gradient-text">employee profile</span>
          </motion.h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-mg-muted">
            This surface mirrors the SaaS onboarding flow Manas Gupta builds across full-stack web apps.
          </p>
        </div>

        <GlassCard className="p-8">
          <form className="space-y-4" onSubmit={onSubmit}>
            <Input label="Full name" name="name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Work email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">
              Request workspace access
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-mg-muted">
            Already invited?{" "}
            <Link className="font-medium text-cyan-700 hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200" to="/login">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
