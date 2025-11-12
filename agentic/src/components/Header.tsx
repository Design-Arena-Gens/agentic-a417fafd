"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const navItems = [
  { label: "Generator", href: "#generator" },
  { label: "Shot Library", href: "#shots" },
  { label: "Workflow", href: "#workflow" },
  { label: "FAQ", href: "#faq" },
];

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center bg-black/30 backdrop-blur-xl">
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto flex w-full max-w-6xl items-center justify-between rounded-b-3xl border border-white/10 bg-white/5 px-6 py-4 shadow-[0_0_80px_rgba(76,83,255,0.25)]"
      >
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-medium uppercase tracking-[0.3em] text-white/80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/5 text-xs font-bold text-indigo-200">
            LA
          </span>
          Liminal Atlas
        </Link>
        <div className="hidden items-center gap-8 text-sm text-white/70 md:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#generator"
            className="rounded-full border border-indigo-400/50 bg-indigo-500/20 px-4 py-2 text-sm font-semibold text-indigo-100 backdrop-blur transition hover:bg-indigo-500/40"
          >
            Launch Studio
          </a>
        </div>
      </motion.nav>
    </header>
  );
}
