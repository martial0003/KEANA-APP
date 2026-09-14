"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

const SERVICES = [
  "Soin du visage",
  "Épilation",
  "Onglerie",
  "Soin du corps",
  "Soin regard",
  "Maquillage",
];

export default function LaisserUnAvisPage() {
  const [form, setForm] = useState({
    full_name: "",
    service_name: "",
    rating: 0,
    comment: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.rating === 0) {
      setError("Veuillez choisir une note.");
      return;
    }
    setStatus("loading");
    setError("");

    const { error: err } = await supabase.from("reviews").insert({
      full_name: form.full_name.trim(),
      service_name: form.service_name || null,
      rating: form.rating,
      comment: form.comment.trim(),
      is_approved: false,
    });

    if (err) {
      setError("Une erreur est survenue. Réessayez.");
      setStatus("error");
    } else {
      setStatus("success");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "#FBF6EE" }}>

      <Link href="/" className="flex items-center gap-3 mb-10">
        <img src="/logo.jpg" alt="Keana Beauté" className="h-12 w-auto" />
        <span className="text-xl font-semibold text-[#14301F]"
          style={{ fontFamily: "var(--font-fraunces)" }}>
          Keana <em>Beauté</em>
        </span>
      </Link>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm p-10"
        style={{ border: "1px solid rgba(20,48,31,0.08)" }}>

        {status === "success" ? (
          <div className="text-center">
            <div className="text-5xl mb-5">⭐</div>
            <h1 className="text-2xl text-[#14301F] mb-3"
              style={{ fontFamily: "var(--font-fraunces)" }}>
              Merci pour votre avis !
            </h1>
            <p className="text-sm text-[#41594B] mb-6">
              Votre témoignage a bien été reçu. Il sera publié sur le site après validation.
            </p>
            <Link href="/"
              className="inline-block px-6 py-3 rounded-full text-sm font-semibold text-[#FBF6EE]"
              style={{ background: "#14301F" }}>
              ← Retour à l&apos;accueil
            </Link>
          </div>
        ) : (
          <>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
              Votre avis
            </span>
            <h1 className="text-2xl text-[#14301F] mt-3 mb-2"
              style={{ fontFamily: "var(--font-fraunces)" }}>
              Partagez votre expérience
            </h1>
            <p className="text-sm text-[#41594B] mb-8">
              Votre avis aide les autres clientes à choisir leur soin en confiance.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">

              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Votre prénom
                </label>
                <input type="text" required placeholder="Ex : Adjoua"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }} />
              </div>

              {/* Soin */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Soin concerné (optionnel)
                </label>
                <select value={form.service_name}
                  onChange={(e) => setForm({ ...form, service_name: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }}>
                  <option value="">-- Choisir un soin --</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-2">
                  Note
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      className="text-3xl transition-transform hover:scale-110"
                      style={{ color: star <= form.rating ? "#B7893F" : "#E8E0D5" }}>
                      ★
                    </button>
                  ))}
                </div>
                {form.rating > 0 && (
                  <p className="text-xs text-[#41594B] mt-1">
                    {["", "Décevant", "Moyen", "Bien", "Très bien", "Excellent !"][form.rating]}
                  </p>
                )}
              </div>

              {/* Commentaire */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Votre commentaire
                </label>
                <textarea required rows={4}
                  placeholder="Décrivez votre expérience chez Keana Beauté…"
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 resize-none"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }} />
              </div>

              {(status === "error" || error) && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</p>
              )}

              <button type="submit" disabled={status === "loading"}
                className="w-full py-3.5 rounded-full font-semibold text-sm text-[#14301F] transition-opacity disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}>
                {status === "loading" ? "Envoi…" : "⭐ Envoyer mon avis"}
              </button>
            </form>
          </>
        )}
      </div>

      <p className="text-xs text-[#41594B] mt-6 text-center max-w-sm">
        Votre avis sera visible sur le site après validation par notre équipe.
      </p>
    </div>
  );
}
