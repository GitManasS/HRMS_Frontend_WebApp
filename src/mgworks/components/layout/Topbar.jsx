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
  HiBars3,
} from "react-icons/hi2";
import { useMGWorksTheme } from "../../hooks/useMGWorksTheme";
import { useAuth } from "../../../context/AuthContext";

export default function Topbar({ title, onOpenNav }) {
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
    "mg-focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-mg-text hover:bg-mg-subtle-hover";

  return (
    <header className="mg-topbar">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="mg-topbar__menu mg-focus-ring"
          onClick={onOpenNav}
          aria-label="Open navigation menu"
        >
          <HiBars3 className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          {title ? (
            <h2 className="truncate font-display text-sm font-bold sm:text-base">{title}</h2>
          ) : (
            <p className="truncate text-sm text-mg-muted">
              <span className="hidden sm:inline">MG Works · </span>
              Workspace
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="relative hidden max-w-[200px] flex-1 md:block lg:max-w-xs">
          <HiMagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mg-muted"
            aria-hidden
          />
          <input
            type="search"
            placeholder="Search…"
            className="mg-focus-ring w-full rounded-xl border border-mg-border bg-mg-subtle py-2 pl-9 pr-3 text-sm text-mg-text placeholder:text-mg-muted"
            aria-label="Search"
          />
        </div>

        <Link
          to="/workspace/notifications"
          className="mg-focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-mg-border bg-mg-subtle text-mg-muted hover:text-mg-text"
          title="Notifications"
        >
          <HiBell className="h-5 w-5" />
        </Link>

        <button
          type="button"
          onClick={toggle}
          className="mg-focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-mg-border bg-mg-subtle text-mg-muted hover:text-mg-text"
          title={isDark ? "Light mode" : "Dark mode"}
          aria-label="Toggle theme"
        >
          {isDark ? <HiSun className="h-5 w-5" /> : <HiMoon className="h-5 w-5" />}
        </button>

        <div className="relative hidden sm:block" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="mg-focus-ring flex max-w-[160px] items-center gap-2 rounded-xl border border-mg-border bg-mg-subtle px-2 py-1.5 text-sm font-medium lg:max-w-[200px]"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <HiUserCircle className="h-5 w-5 shrink-0 text-mg-accent" />
            <span className="truncate" title={name}>
              {name}
            </span>
            <HiChevronDown
              className={`h-4 w-4 shrink-0 text-mg-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>
          {menuOpen ? (
            <div
              className="absolute right-0 top-full z-50 mt-2 min-w-[210px] rounded-xl border border-mg-border bg-mg-elevated p-1.5 shadow-lg"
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
              <div className="my-1 h-px bg-mg-border" role="separator" />
              <button
                type="button"
                className={`${menuItemClass} text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10`}
                role="menuitem"
                onClick={() => { setMenuOpen(false); logout(); }}
              >
                <HiArrowRightOnRectangle className="h-4 w-4" /> Sign out
              </button>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="mg-focus-ring flex h-9 items-center gap-1 rounded-xl border border-mg-border bg-mg-subtle px-2 text-mg-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 dark:hover:bg-rose-500/10 dark:hover:text-rose-200 sm:px-2.5"
          title="Sign out"
          aria-label="Sign out"
        >
          <HiArrowRightOnRectangle className="h-5 w-5 shrink-0" />
          <span className="hidden text-sm font-medium md:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
