import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import "./LandingPage.css";

const MODULE_PILLS = [
  "Attendance & geo",
  "Leave & shifts",
  "Payroll · PF/ESI",
  "Performance",
  "Recruitment",
  "Onboarding",
  "Helpdesk",
  "Analytics",
  "Documents",
  "Workflows",
];

const BENTO = [
  {
    num: "01",
    title: "People & organization",
    desc: "Directory, org chart, profiles, and role-aware access for every team size.",
    className: "mg-landing__bento-item--wide",
    variant: "",
  },
  {
    num: "02",
    title: "Time that matches reality",
    desc: "Check-in, calendars, regularization, and manager approvals without spreadsheet chaos.",
    className: "mg-landing__bento-item--tall",
    variant: "mg-landing__bento-card--forest",
  },
  {
    num: "03",
    title: "Pay & statutory",
    desc: "Indian compliance built in — PF, ESI, TDS, Form 16, state-wise PT.",
    className: "mg-landing__bento-item--half",
    variant: "mg-landing__bento-card--copper",
  },
  {
    num: "04",
    title: "Hire to retire",
    desc: "ATS, offers, onboarding checklists, and clean offboarding.",
    className: "mg-landing__bento-item--half",
    variant: "",
  },
  {
    num: "05",
    title: "Insight, not noise",
    desc: "Dashboards, workflows, and integrations that help HR act — not just report.",
    className: "mg-landing__bento-item--third",
    variant: "",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Sign in to workspace",
    text: "Use your company credentials. MG Works routes you to the right dashboard by role.",
  },
  {
    n: "02",
    title: "Run HR in one place",
    text: "Leave, payroll, people, and projects share one system — fewer tabs, fewer exports.",
  },
  {
    n: "03",
    title: "Stay compliant",
    text: "Policies, audit trails, and India-specific payroll rules stay aligned as you scale.",
  },
];

const fade = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.5 },
};

export default function LandingPage() {
  return (
    <motion.div
      className="mg-landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="mg-landing__grain"
        aria-hidden
        animate={{ opacity: [0.03, 0.05, 0.03] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <header className="mg-landing__nav">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <motion.div className="mg-landing__logo-mark">MG</motion.div>
          <div>
            <div className="mg-landing__logo-text">MG Works</div>
            <motion.div className="mg-landing__logo-sub">Human resources platform</motion.div>
          </div>
        </motion.div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/careers" className="mg-landing__nav-link hidden sm:inline-flex">
            Careers
          </Link>
          <Link to="/login" className="mg-landing__btn mg-landing__btn--primary">
            Enter workspace
            <ArrowForwardIcon sx={{ fontSize: 18 }} />
          </Link>
        </div>
      </header>

      <section className="mg-landing__hero">
        <div>
          <motion.span
            className="mg-landing__eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            Crafted HRMS · by Manas Gupta
          </motion.span>
          <motion.h1
            className="mg-landing__title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
          >
            HR operations,
            <br />
            <em>designed like product.</em>
          </motion.h1>
          <motion.p
            className="mg-landing__lead"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
          >
            MG Works is a full-stack HR workspace — not a template reskin. One place for people,
            time, pay, and growth, with an interface built for clarity over clutter.
          </motion.p>
          <motion.div
            className="mg-landing__hero-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Link to="/login" className="mg-landing__btn mg-landing__btn--copper">
              Sign in
              <ArrowForwardIcon sx={{ fontSize: 18 }} />
            </Link>
            <Link to="/careers" className="mg-landing__btn mg-landing__btn--ghost">
              Open roles
            </Link>
          </motion.div>
        </div>

        <motion.div
          className="mg-landing__preview"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="mg-landing__preview-stack">
            <div className="mg-landing__preview-card">
              <div className="mg-landing__preview-label">Today · People</div>
              <div className="mg-landing__preview-stat">Team pulse</div>
              <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem", color: "var(--mg-l-muted)" }}>
                3 approvals · 2 onboardings · 1 payroll run scheduled
              </p>
            </div>
            <motion.div
              className="mg-landing__preview-card mg-landing__preview-card--offset mg-landing__preview-card--dark"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="mg-landing__preview-label">MG Works workspace</div>
              <div className="mg-landing__preview-stat" style={{ fontSize: "1.35rem" }}>
                Dashboard · Leave · Pay
              </div>
              <p style={{ margin: "0.5rem 0 0", fontSize: "0.8rem", opacity: 0.75 }}>
                Role-aware navigation · Real modules · No mock shell
              </p>
            </motion.div>
            <div className="mg-landing__preview-card" style={{ marginLeft: "0.75rem" }}>
              <div className="mg-landing__preview-label">Compliance</div>
              <div className="mg-landing__preview-stat" style={{ color: "var(--mg-l-forest)" }}>
                India-ready
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <motion.div className="mg-landing__pill-row" {...fade} aria-label="Module highlights">
        {MODULE_PILLS.map((label) => (
          <span key={label} className="mg-landing__pill">
            {label}
          </span>
        ))}
      </motion.div>

      <section className="mg-landing__section" aria-labelledby="capabilities-heading">
        <div className="mg-landing__section-head">
          <div>
            <h2 id="capabilities-heading" className="mg-landing__section-title">
              What lives inside MG Works
            </h2>
          </div>
          <p className="mg-landing__section-desc">
            A bento of real modules — attendance through analytics — wired to your backend, not
            placeholder cards.
          </p>
        </div>
        <motion.div className="mg-landing__bento">
          {BENTO.map((item, i) => (
            <motion.div
              key={item.num}
              className={`mg-landing__bento-item ${item.className}`}
              {...fade}
              transition={{ delay: i * 0.06, duration: 0.45 }}
            >
              <article className={`mg-landing__bento-card ${item.variant}`}>
                <div className="mg-landing__bento-num">{item.num}</div>
                <h3 className="mg-landing__bento-title">{item.title}</h3>
                <p className="mg-landing__bento-desc">{item.desc}</p>
              </article>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="mg-landing__section" aria-labelledby="how-heading">
        <div className="mg-landing__section-head">
          <h2 id="how-heading" className="mg-landing__section-title">
            How teams use it
          </h2>
        </div>
        <div className="mg-landing__steps">
          {STEPS.map((step, i) => (
            <motion.article
              key={step.n}
              className="mg-landing__step"
              {...fade}
              transition={{ delay: i * 0.08 }}
            >
              <div className="mg-landing__step-num">{step.n}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mg-landing__cta" aria-labelledby="cta-heading">
        <h2 id="cta-heading">Your workspace is one sign-in away</h2>
        <p>
          MG Works — human resources platform built as a serious product. Enter with your company
          account to open the full HRMS.
        </p>
        <div className="mg-landing__cta-actions">
          <Link to="/login" className="mg-landing__btn mg-landing__btn--copper">
            Go to sign in
            <ArrowForwardIcon sx={{ fontSize: 18 }} />
          </Link>
          <Link
            to="/careers"
            className="mg-landing__btn mg-landing__btn--ghost"
            style={{ borderColor: "rgba(243,240,232,0.35)", color: "#f3f0e8" }}
          >
            Careers
          </Link>
        </div>
      </section>

      <footer className="mg-landing__footer">
        <span>© {new Date().getFullYear()} MG Works · Manas Gupta</span>
        <div className="flex gap-4">
          <Link to="/careers">Careers</Link>
          <Link to="/login">Sign in</Link>
        </div>
      </footer>
    </motion.div>
  );
}
