"use client";

import { useState, useEffect } from "react";
import type { Promotion } from "@/lib/supabase";

export default function PromoRibbon({ promos }: { promos: Promotion[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (promos.length <= 1) return;
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % promos.length);
    }, 4500);
    return () => clearInterval(id);
  }, [promos.length]);

  if (!promos.length) return null;

  const p = promos[current];

  return (
    <div
      id="promos"
      className="py-4 border-y"
      style={{ background: "#14301F", borderColor: "#B7893F" }}
    >
      <div className="max-w-6xl mx-auto px-8 flex items-center justify-center gap-3 text-sm">
        <span
          className="text-xs font-bold px-3 py-1 rounded-full text-white uppercase tracking-wider"
          style={{ background: p.type === "nouveau" ? "#6FA98A" : "#1B5E3C" }}
        >
          {p.type === "nouveau" ? "Nouveau" : "Promo"}
        </span>
        <span className="text-[#FBF6EE] font-medium">{p.description}</span>
        <a
          href={p.cta_link}
          className="text-[#D4AF6A] font-semibold border-b border-[#D4AF6A] hover:opacity-80 transition-opacity whitespace-nowrap"
        >
          {p.cta_label} →
        </a>
      </div>
      {/* Dots */}
      {promos.length > 1 && (
        <div className="flex justify-center gap-2 mt-2">
          {promos.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="w-1.5 h-1.5 rounded-full transition-colors"
              style={{ background: i === current ? "#D4AF6A" : "rgba(251,246,238,0.3)" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
