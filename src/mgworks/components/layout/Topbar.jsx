import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HiMagnifyingGlass,
  HiBell,
  HiMoon,
  HiSun,
  HiArrowRightOnRectangle,
  HiUserCircle,
  HiLockClosed,
  HiCog6Tooth,
  HiChevronDown,
} from "react-icons/hi2";
import { useMGWorksTheme } from "../../hooks/useMGWorksTheme";
import { useAuth } from "../../../context/AuthContext";

export default function Topbar({ title }) {
  const { isDark, toggle } = useMGWorksTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const name = user?.name || sessionStorage.getItem("name") || "Team member";

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  const menuItemClass =
    "mg-focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-mg-text hover:bg-mg-subtle-hover";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-mg-border bg-mg-elevated/40 px-4 backdrop-blur-md sm:px-6">
      <div className="min-w-0 flex-1">
        {title ? (
          <h2 className="truncate font-display text-sm font-semibold text-mg-text sm:text-base">{title}</h2>
        ) : (
          <span className="text-sm text-mg-muted">MG Works workspace</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className="relative hidden max-w-xs flex-1 sm:block">
          <HiMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-muted" />
          <input
            type="search"
            placeholder="Search…"
            className="mg-focus-ring w-full rounded-xl border border-mg-border bg-mg-surface/60 py-2 pl-9 pr-3 text-sm text-mg-text placeholder:text-mg-muted"
            aria-label="Search"
          />
        </div>
        <Link
          to="/workspace/notifications"
          className="mg-focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-mg-muted hover:bg-mg-subtle-hover hover:text-mg-text"
          title="Notifications"
        >
          <HiBell className="h-5 w-5" />
        </Link>
        <button
          type="button"
          onClick={toggle}
          className="mg-focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-mg-muted hover:bg-mg-subtle-hover hover:text-mg-text"
          title={isDark ? "Light mode" : "Dark mode"}
          aria-label="Toggle theme"
        >
          {isDark ? <HiSun className="h-5 w-5" /> : <HiMoon className="h-5 w-5" />}
        </button>
        <div className="mx-1 hidden h-6 w-px bg-mg-border sm:block" />
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="mg-focus-ring flex items-center gap-2 rounded-xl border border-mg-border bg-mg-surface/60 px-2 py-1.5 text-sm font-medium text-mg-text hover:bg-mg-subtle-hover"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <HiUserCircle className="h-5 w-5 text-violet-500" />
            <span className="max-w-[120px] truncate" title={name}>
              {name}
            </span>
            <HiChevronDown className={`h-4 w-4 text-mg-muted transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-full z-50 mt-2 min-w-[200px] rounded-xl border border-mg-border bg-mg-surface p-1.5 shadow-lg"
              role="menu"
            >
              <button type="button" className={menuItemClass} role="menuitem" onClick={() => { setMenuOpen(false); navigate("/profile"); }}>
                <HiUserCircle className="h-4 w-4" /> My profile
              </button>
              <button type="button" className={menuItemClass} role="menuitem" onClick={() => { setMenuOpen(false); navigate("/ResetPassword"); }}>
                <HiLockClosed className="h-4 w-4" /> Change password
              </button>
              <button type="button" className={menuItemClass} role="menuitem" onClick={() => { setMenuOpen(false); navigate("/workspace/settings"); }}>
                <HiCog6Tooth className="h-4 w-4" /> Settings
              </button>
              <div className="my-1 h-px bg-mg-border" />
              <button
                type="button"
                className={`${menuItemClass} text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10`}
                role="menuitem"
                onClick={() => { setMenuOpen(false); logout(); }}
              >
                <HiArrowRightOnRectangle className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="mg-focus-ring flex h-9 items-center gap-1.5 rounded-xl border border-transparent px-2 text-mg-muted hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 sm:px-3"
            title="Sign out"
            aria-label="Sign out"
          >
            <HiArrowRightOnRectangle className="h-5 w-5 shrink-0" />
            <span className="hidden text-sm font-medium sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
