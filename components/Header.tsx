"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(251,246,238,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(10px)" : "none",
        boxShadow: scrolled ? "0 1px 0 rgba(20,48,31,0.08)" : "none",
        padding: scrolled ? "12px 0" : "22px 0",
      }}
    >
      <div className="max-w-6xl mx-auto px-8 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="Keana Beauté" className="h-11 w-auto" />
          <span
            className="text-xl font-semibold text-[#14301F]"
            style={{ fontFamily: "var(--font-fraunces)" }}
          >
            Keana <em>Beauté</em>
          </span>
        </Link>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-8">
          {[
            ["Nos soins", "#soins"],
            ["Promotions", "#promos"],
            ["Avis", "#avis"],
            ["Contact", "#contact"],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-sm font-medium text-[#41594B] hover:text-[#1B5E3C] transition-colors"
            >
              {label}
            </a>
          ))}
          <Link
            href="/reserver"
            className="text-sm font-semibold text-[#14301F] px-5 py-2.5 rounded-full transition-colors"
            style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
          >
            Réserver
          </Link>
          <Link
            href="/espace-client"
            className="text-sm font-semibold text-[#FBF6EE] px-5 py-2.5 rounded-full transition-colors"
            style={{ background: "#14301F" }}
          >
            Mon espace
          </Link>
        </nav>

        {/* Burger mobile */}
        <button
          className="md:hidden text-[#14301F] p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M3 6h18M3 12h18M3 18h18" />
            )}
          </svg>
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden bg-[#FBF6EE] border-t border-[#14301F]/10 px-8 py-4 flex flex-col gap-4">
          {[
            ["Nos soins", "#soins"],
            ["Promotions", "#promos"],
            ["Avis", "#avis"],
            ["Contact", "#contact"],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-sm font-medium text-[#41594B]"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
          <Link
            href="/espace-client"
            className="text-sm font-semibold text-center text-[#FBF6EE] px-5 py-3 rounded-full"
            style={{ background: "#14301F" }}
            onClick={() => setMenuOpen(false)}
          >
            Mon espace
          </Link>
        </div>
      )}
    </header>
  );
}
