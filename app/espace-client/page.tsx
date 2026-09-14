"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function EspaceClientPage() {
  const [form, setForm] = useState({ full_name: "", whatsapp_number: "", email: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    let num = form.whatsapp_number.replace(/\s/g, "");
    if (!num.startsWith("+")) num = "+225" + num;

    const { error } = await supabase.from("clients").insert({
      full_name: form.full_name.trim(),
      whatsapp_number: num,
      email: form.email.trim().toLowerCase(),
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMsg("Ce numéro est déjà inscrit. Vous êtes déjà sur la liste ✅");
      } else {
        setErrorMsg("Une erreur est survenue. Réessayez dans un instant.");
      }
      setStatus("error");
    } else {
      setStatus("success");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "#FBF6EE" }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-3 mb-10">
        <img src="/logo.jpg" alt="Keana Beauté" className="h-12 w-auto" />
        <span
          className="text-xl font-semibold text-[#14301F]"
          style={{ fontFamily: "var(--font-fraunces)" }}
        >
          Keana <em>Beauté</em>
        </span>
      </Link>

      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-sm p-10"
        style={{ border: "1px solid rgba(20,48,31,0.08)" }}
      >
        {status === "success" ? (
          <div className="text-center">
            <div className="text-5xl mb-5">🎉</div>
            <h1
              className="text-2xl text-[#14301F] mb-3"
              style={{ fontFamily: "var(--font-fraunces)" }}
            >
              Vous êtes inscrite !
            </h1>
            <p className="text-[#41594B] text-sm mb-6">
              Dès qu&apos;une promotion est publiée, vous recevrez un email
              en exclusivité.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 rounded-full text-sm font-semibold text-[#FBF6EE]"
              style={{ background: "#14301F" }}
            >
              ← Retour à l&apos;accueil
            </Link>
          </div>
        ) : (
          <>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
              Espace Cliente
            </span>
            <h1
              className="text-2xl text-[#14301F] mt-3 mb-2"
              style={{ fontFamily: "var(--font-fraunces)" }}
            >
              Recevez nos promos en avant-première
            </h1>
            <p className="text-sm text-[#41594B] mb-8">
              Inscrivez-vous gratuitement pour être alertée par email dès
              qu&apos;une promotion ou une nouveauté est disponible.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Votre prénom &amp; nom
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Adjoua Konan"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Adresse email
                </label>
                <input
                  type="email"
                  required
                  placeholder="Ex : adjoua@gmail.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }}
                />
                <p className="text-xs text-[#41594B] mt-1">
                  Les promotions seront envoyées à cette adresse.
                </p>
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                  Numéro WhatsApp (optionnel)
                </label>
                <input
                  type="tel"
                  placeholder="Ex : 07 08 11 49 84"
                  value={form.whatsapp_number}
                  onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE", color: "#14301F" }}
                />
                <p className="text-xs text-[#41594B] mt-1">
                  L&apos;indicatif +225 sera ajouté automatiquement si absent.
                </p>
              </div>

              {status === "error" && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-3.5 rounded-full font-semibold text-sm text-[#14301F] transition-opacity disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
              >
                {status === "loading" ? "Inscription…" : "M'inscrire gratuitement →"}
              </button>
            </form>
          </>
        )}
      </div>

      <p className="text-xs text-[#41594B] mt-6 text-center max-w-sm">
        Aucun spam. Vous recevrez uniquement les promotions publiées par Keana Beauté.
      </p>
    </div>
  );
}
