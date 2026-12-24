"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Katalog" },
  { href: "/artists", label: "Artis" },
  { href: "/tags", label: "Tag" },
  { href: "/about", label: "Tentang" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<"paper" | "night">("paper");
  const pathname = usePathname();

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "night" || current === "paper") {
      setTheme(current);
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
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = () => {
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
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-5 py-3">
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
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
        <div className="hidden items-center gap-6 md:flex">
          <nav aria-label="Navigasi utama">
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

          <button
            type="button"
            onClick={toggleTheme}
            className="border border-[var(--rule)] px-3 py-1.5 font-sans text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper-hover)]"
            title="Ganti tema (shortcut: T)"
          >
            {theme === "paper" ? "Mode Malam" : "Mode Kertas"}
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="border border-[var(--rule)] px-2.5 py-1 font-sans text-[12px] text-[var(--ink)]"
          >
            {theme === "paper" ? "Malam" : "Kertas"}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            className="border border-[var(--rule)] px-2.5 py-1 font-sans text-[12px] font-medium text-[var(--ink)]"
          >
            {isOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <nav
          aria-label="Navigasi seluler"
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
                    onClick={() => setIsOpen(false)}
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
          </ul>
        </nav>
      )}
    </header>
  );
}
