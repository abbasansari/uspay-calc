"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const TOOLS = [
  { href: "/rsu-calculator", label: "RSU & Equity" },
  { href: "/s-corp-calculator", label: "1099 vs W-2 / S-Corp" },
  { href: "/quarterly-tax-calculator", label: "Quarterly Tax" },
  { href: "/hourly-rate-calculator", label: "Hourly Rate" },
  { href: "/relocation-calculator", label: "Relocation" },
];

const SECONDARY = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

const ALL_LINKS = [...TOOLS, ...SECONDARY];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => setOpen(false), [pathname]);
  // Lock body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="glass sticky top-0 z-50 border-b border-hairline">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          <span className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uspaycalc-logo.svg"
              alt="USPayCalc"
              width={280}
              height={64}
              className="h-7 w-auto object-contain sm:h-8 dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uspaycalc-logo-dark.svg"
              alt="USPayCalc"
              width={280}
              height={64}
              className="hidden h-7 w-auto object-contain sm:h-8 dark:block"
            />
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Calculators" className="hidden min-w-0 flex-1 items-center justify-center gap-2 xl:flex">
          {TOOLS.map((tool) => {
            const active = pathname.startsWith(tool.href);
            return (
              <Link
                key={tool.href}
                href={tool.href}
                aria-current={active ? "page" : undefined}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active
                    ? "text-white"
                    : "text-navy-600 hover:bg-navy-100/70 hover:text-navy-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="pointer-events-none absolute inset-0 rounded-full bg-indigo"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tool.label}</span>
              </Link>
            );
          })}
          <span className="mx-3 h-4 w-px shrink-0 bg-hairline" aria-hidden />
          {SECONDARY.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active
                    ? "bg-navy-100 text-navy-900"
                    : "text-navy-500 hover:bg-navy-100/70 hover:text-navy-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <ThemeToggle />
          {/* Hamburger — mobile only */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-card text-navy-700 shadow-sm transition-all duration-200 hover:border-navy-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo xl:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "x" : "menu"}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="flex"
              >
                {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 top-16 z-40 bg-navy-950/40 backdrop-blur-sm xl:hidden"
              aria-hidden
            />
            <motion.nav
              id="mobile-nav"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-x-0 top-full z-50 border-b border-hairline bg-card px-4 pb-4 pt-2 shadow-lg xl:hidden"
            >
              <ul className="space-y-1">
                {ALL_LINKS.map((link, i) => {
                  const active =
                    link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                  const isTool = i < TOOLS.length;
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.03 * i, duration: 0.18 }}
                    >
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[44px] items-center rounded-xl px-4 text-[15px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                          active
                            ? "bg-navy-100 text-navy-900"
                            : "text-navy-700 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-100"
                        }`}
                      >
                        {link.label}
                        {isTool && (
                          <span className="ml-auto text-[11px] font-normal text-navy-400">
                            Calculator
                          </span>
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
