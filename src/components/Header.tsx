"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useScrolled } from "@/hooks/useScrolled";

const NAV_LINKS = [
  { label: "Basic", href: "#basic" },
  { label: "Discount", href: "#discount" },
  { label: "Tip & Tax", href: "#tip-tax" },
  { label: "Grade", href: "#grade" },
  { label: "Markup", href: "#markup" },
] as const;

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
        scrolled ? "shadow-md" : "border-b border-slate-100"
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          className="text-xl font-bold text-slate-900 tracking-tight hover:opacity-90 transition-opacity"
          aria-label="Percentage Calculator home"
        >
          <span className="text-blue-600">%</span> Calculator
        </a>

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600
                         hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Mobile hamburger button */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile nav dropdown */}
      {isOpen && (
        <nav
          id="mobile-nav"
          className="md:hidden border-t border-slate-100 bg-white px-4 py-2 flex flex-col"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-3 px-3 rounded-lg text-sm font-medium text-slate-700
                         hover:bg-slate-50 hover:text-blue-600 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
