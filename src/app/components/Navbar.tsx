"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  isSfxEnabled,
  setSfxEnabled,
  subscribeSfx,
  playSfx,
} from "@/lib/sfx";

const NAV_ITEMS = [
  { href: "/", label: "Catalog" },
  { href: "/artists", label: "Artists" },
  { href: "/tags", label: "Tags" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<"paper" | "night">("paper");
  const sfxOn = useSyncExternalStore(subscribeSfx, isSfxEnabled, () => false);
  const pathname = usePathname();

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const current =
      root.getAttribute("data-theme") === "night" ? "night" : "paper";
    const next = current === "paper" ? "night" : "paper";
    root.setAttribute("data-theme", next);
    setTheme(next);
    try {
      localStorage.setItem("roe-theme", next);
    } catch {
      // ignore storage failure
    }
    playSfx("click");
  }, []);

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxEnabled(next);
    if (next) playSfx("snap");
  };

  const triggerPalette = () => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent("roe:open-palette"));
  };

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "night" || current === "paper") {
      queueMicrotask(() => setTheme(current));
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === "t" || e.key === "T") {
        toggleTheme();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [toggleTheme]);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-5 py-3">
        <Link
          href="/"
          onClick={() => {
            setIsOpen(false);
            playSfx("click");
          }}
          className="inline-flex items-center gap-2.5 text-[var(--ink)]"
        >
          <span className="hanko" aria-hidden="true">
            訳
          </span>
          <span className="font-serif text-[18px] font-semibold tracking-[-0.015em]">
            Record of Echoes
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-5 md:flex">
          <nav aria-label="Main navigation">
            <ul className="flex items-center gap-5 font-sans text-[13px]">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => playSfx("click")}
                      className={`pb-0.5 transition-colors ${
                        isActive
                          ? "border-b border-[var(--accent)] font-medium text-[var(--ink)]"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={triggerPalette}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule)] px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
              title="Open catalog index palette (/ or Ctrl+K)"
            >
              <span>Index</span>
              <kbd className="border border-[var(--rule)] px-1 text-[10px]">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxOn}
              className={`cursor-pointer border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] transition-colors ${
                sfxOn
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
              }`}
              title="Toggle tactile Web Audio SFX"
            >
              SFX: {sfxOn ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="cursor-pointer border border-[var(--rule)] px-3 py-1.5 font-sans text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-hover)]"
              title="Toggle theme (shortcut: T)"
            >
              {theme === "paper" ? "Night" : "Paper"}
            </button>
          </div>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={triggerPalette}
            className="cursor-pointer border border-[var(--rule)] px-2 py-1 font-mono text-[11px] text-[var(--ink)]"
            aria-label="Open catalog index"
          >
            /
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="cursor-pointer border border-[var(--rule)] px-2.5 py-1 font-sans text-[12px] text-[var(--ink)]"
          >
            {theme === "paper" ? "Night" : "Paper"}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            className="cursor-pointer border border-[var(--rule)] px-2.5 py-1 font-sans text-[12px] font-medium text-[var(--ink)]"
          >
            {isOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--rule)] bg-[var(--paper)] px-5 py-3 md:hidden"
        >
          <ul className="divide-y divide-[var(--rule)] font-sans text-sm">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      setIsOpen(false);
                      playSfx("click");
                    }}
                    className={`block py-2.5 ${
                      isActive
                        ? "font-medium text-[var(--accent)]"
                        : "text-[var(--ink)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="py-2.5">
              <button
                type="button"
                onClick={toggleSfx}
                aria-pressed={sfxOn}
                className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink-muted)]"
              >
                Tactile SFX: {sfxOn ? "ON" : "OFF"}
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
