"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLogin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (error) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
    } else {
      router.push("/admin/dashboard");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "#14301F" }}
    >
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center justify-center gap-3 mb-10">
          <img src="/logo.png" alt="Keana Beauté" className="h-12 w-auto" />
        </Link>

        <div className="bg-white rounded-3xl p-10 shadow-2xl">
          <h1
            className="text-2xl text-[#14301F] mb-1"
            style={{ fontFamily: "var(--font-fraunces)" }}
          >
            Espace Admin
          </h1>
          <p className="text-sm text-[#41594B] mb-8">
            Connectez-vous pour gérer les promotions.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#14301F] mb-1.5">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full font-semibold text-sm text-[#FBF6EE] transition-opacity disabled:opacity-60"
              style={{ background: "#14301F" }}
            >
              {loading ? "Connexion…" : "Se connecter →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
