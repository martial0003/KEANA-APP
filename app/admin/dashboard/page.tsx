"use client";

import { useEffect, useState } from "react";
import { supabase, type Promotion, type Client, type Reservation } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const emptyForm = {
  title: "",
  description: "",
  type: "promo" as "promo" | "nouveau",
  cta_label: "J'en profite",
  cta_link: "/#contact",
  starts_at: new Date().toISOString().slice(0, 16),
  ends_at: "",
  is_active: true,
};

export default function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<"promos" | "clients" | "reservations">("reservations");
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [notifStatus, setNotifStatus] = useState<Record<string, string>>({});

  // Vérifier la session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push("/admin");
    });
    fetchPromos();
    fetchClients();
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    const { data } = await supabase
      .from("reservations")
      .select("*")
      .order("booking_date", { ascending: true })
      .order("booking_time", { ascending: true });
    setReservations(data ?? []);
  };

  const updateReservationStatus = async (id: string, status: Reservation["status"]) => {
    await supabase.from("reservations").update({ status }).eq("id", id);
    await fetchReservations();
  };

  const fetchPromos = async () => {
    const { data } = await supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });
    setPromos(data ?? []);
  };

  const fetchClients = async () => {
    const { data } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });
    setClients(data ?? []);
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      ends_at: form.ends_at || null,
    };
    const { error } = await supabase.from("promotions").insert(payload);
    if (!error) {
      setForm(emptyForm);
      await fetchPromos();
    }
    setLoading(false);
  };

  const toggleActive = async (promo: Promotion) => {
    await supabase
      .from("promotions")
      .update({ is_active: !promo.is_active })
      .eq("id", promo.id);
    await fetchPromos();
  };

  const deletePromo = async (id: string) => {
    if (!confirm("Supprimer cette promotion ?")) return;
    await supabase.from("promotions").delete().eq("id", id);
    await fetchPromos();
  };

  const sendWhatsApp = async (promo: Promotion) => {
    setNotifStatus((s) => ({ ...s, [promo.id]: "Envoi…" }));
    const res = await fetch("/api/notify-whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ promoId: promo.id }),
    });
    const data = await res.json();
    setNotifStatus((s) => ({
      ...s,
      [promo.id]: data.ok
        ? `✅ ${data.sent} message(s) envoyé(s)`
        : `❌ Erreur : ${data.error}`,
    }));
    await fetchPromos();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/admin");
  };

  return (
    <div className="min-h-screen" style={{ background: "#FBF6EE" }}>
      {/* Topbar */}
      <div style={{ background: "#14301F" }} className="px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Keana Beauté" className="h-9 w-auto" />
          <span className="text-[#FBF6EE] font-semibold text-sm">Dashboard Admin</span>
        </div>
        <button
          onClick={logout}
          className="text-xs text-[#D4AF6A] hover:underline"
        >
          Déconnexion
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {(["reservations", "promos", "clients"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-6 py-2.5 rounded-full text-sm font-semibold transition-colors"
              style={{
                background: tab === t ? "#14301F" : "white",
                color: tab === t ? "#FBF6EE" : "#41594B",
              }}
            >
              {t === "reservations" && `📅 Réservations (${reservations.length})`}
              {t === "promos" && `📣 Promotions (${promos.length})`}
              {t === "clients" && `👥 Clientes (${clients.length})`}
            </button>
          ))}
        </div>

        {/* ── TAB PROMOS ── */}
        {tab === "promos" && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Formulaire nouvelle promo */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2
                className="text-xl text-[#14301F] mb-6"
                style={{ fontFamily: "var(--font-fraunces)" }}
              >
                Nouvelle promotion
              </h2>
              <form onSubmit={handleCreatePromo} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                    Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as "promo" | "nouveau" })
                    }
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  >
                    <option value="promo">🏷️ Promotion</option>
                    <option value="nouveau">🌿 Nouveauté</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                    Titre
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Ex : -20% soins visage ce week-end"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                    Description (affichée sur le bandeau)
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Ex : -20% sur les soins visage ce week-end"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                      Texte du bouton
                    </label>
                    <input
                      type="text"
                      value={form.cta_label}
                      onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
                      className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                      style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                      Lien du bouton
                    </label>
                    <input
                      type="text"
                      value={form.cta_link}
                      onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
                      className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                      style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                      Début
                    </label>
                    <input
                      type="datetime-local"
                      value={form.starts_at}
                      onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
                      className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                      style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#41594B] mb-1 uppercase tracking-wide">
                      Fin (optionnel)
                    </label>
                    <input
                      type="datetime-local"
                      value={form.ends_at}
                      onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
                      className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                      style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="active"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-green-700"
                  />
                  <label htmlFor="active" className="text-sm text-[#41594B]">
                    Activer immédiatement sur le site
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full font-semibold text-sm text-[#FBF6EE] disabled:opacity-60"
                  style={{ background: "#14301F" }}
                >
                  {loading ? "Publication…" : "Publier la promotion →"}
                </button>
              </form>
            </div>

            {/* Liste des promos existantes */}
            <div className="flex flex-col gap-4">
              <h2
                className="text-xl text-[#14301F]"
                style={{ fontFamily: "var(--font-fraunces)" }}
              >
                Promotions publiées
              </h2>
              {promos.length === 0 && (
                <p className="text-sm text-[#41594B]">Aucune promotion pour l'instant.</p>
              )}
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl p-5 shadow-sm"
                  style={{ opacity: p.is_active ? 1 : 0.6 }}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span
                        className="inline-block text-xs font-bold px-2 py-0.5 rounded-full text-white mb-1"
                        style={{ background: p.type === "nouveau" ? "#6FA98A" : "#1B5E3C" }}
                      >
                        {p.type === "nouveau" ? "Nouveau" : "Promo"}
                      </span>
                      <p className="font-semibold text-sm text-[#14301F]">{p.title}</p>
                      <p className="text-xs text-[#41594B] mt-0.5">{p.description}</p>
                    </div>
                    <span
                      className="shrink-0 text-xs font-semibold px-3 py-1 rounded-full"
                      style={{
                        background: p.is_active ? "#E6F0E9" : "#F5E2D3",
                        color: p.is_active ? "#1B5E3C" : "#A8503F",
                      }}
                    >
                      {p.is_active ? "Actif" : "Inactif"}
                    </span>
                  </div>
                  <p className="text-xs text-[#41594B] mb-3">
                    Du {new Date(p.starts_at).toLocaleDateString("fr-CI")}
                    {p.ends_at
                      ? ` au ${new Date(p.ends_at).toLocaleDateString("fr-CI")}`
                      : " · sans date de fin"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleActive(p)}
                      className="text-xs px-3 py-1.5 rounded-full font-semibold border border-[#14301F]/20 text-[#14301F] hover:bg-[#14301F]/5"
                    >
                      {p.is_active ? "Désactiver" : "Activer"}
                    </button>
                    <button
                      onClick={() => sendWhatsApp(p)}
                      className="text-xs px-3 py-1.5 rounded-full font-semibold text-white"
                      style={{ background: "#25D366" }}
                    >
                      📲 Notifier clientes
                    </button>
                    <button
                      onClick={() => deletePromo(p.id)}
                      className="text-xs px-3 py-1.5 rounded-full font-semibold text-red-600 border border-red-200 hover:bg-red-50"
                    >
                      Supprimer
                    </button>
                  </div>
                  {notifStatus[p.id] && (
                    <p className="text-xs mt-2 text-[#41594B]">{notifStatus[p.id]}</p>
                  )}
                  {p.notified_at && (
                    <p className="text-xs text-[#41594B] mt-1">
                      Dernière notification : {new Date(p.notified_at).toLocaleString("fr-CI")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB CLIENTES ── */}
        {tab === "clients" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-[#14301F]/08 flex items-center justify-between">
              <h2
                className="text-lg text-[#14301F]"
                style={{ fontFamily: "var(--font-fraunces)" }}
              >
                Clientes inscrites — {clients.length} abonnée(s)
              </h2>
            </div>
            {clients.length === 0 ? (
              <p className="px-6 py-8 text-sm text-[#41594B]">
                Aucune cliente inscrite pour l'instant.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "#FBF6EE" }}>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#41594B] uppercase tracking-wide">
                      Nom
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#41594B] uppercase tracking-wide">
                      WhatsApp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-[#41594B] uppercase tracking-wide">
                      Inscrite le
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c, i) => (
                    <tr
                      key={c.id}
                      style={{ background: i % 2 === 0 ? "white" : "#FBF6EE" }}
                    >
                      <td className="px-6 py-3 text-[#14301F] font-medium">{c.full_name}</td>
                      <td className="px-6 py-3 text-[#41594B]">
                        <a
                          href={`https://wa.me/${c.whatsapp_number.replace("+", "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#1B5E3C]"
                        >
                          {c.whatsapp_number}
                        </a>
                      </td>
                      <td className="px-6 py-3 text-[#41594B]">
                        {new Date(c.created_at).toLocaleDateString("fr-CI")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        {/* ── TAB RÉSERVATIONS ── */}
        {tab === "reservations" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: "rgba(20,48,31,0.08)" }}>
              <h2 className="text-lg text-[#14301F]" style={{ fontFamily: "var(--font-fraunces)" }}>
                Réservations — {reservations.length} au total
              </h2>
            </div>
            {reservations.length === 0 ? (
              <p className="px-6 py-8 text-sm text-[#41594B]">Aucune réservation pour l'instant.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: "#FBF6EE" }}>
                      {["Cliente", "Soin", "Date & Heure", "Paiement", "Statut", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#41594B] uppercase tracking-wide whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r, i) => (
                      <tr key={r.id} style={{ background: i % 2 === 0 ? "white" : "#FBF6EE" }}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#14301F]">{r.full_name}</p>
                          <a
                            href={`https://wa.me/${r.whatsapp_number.replace("+", "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#1B5E3C] hover:underline"
                          >
                            {r.whatsapp_number}
                          </a>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[#14301F] font-medium">{r.service_name}</p>
                          <p className="text-xs text-[#41594B]">{r.service_price.toLocaleString("fr-CI")} FCFA</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="text-[#14301F] font-medium">
                            {new Date(r.booking_date + "T00:00:00").toLocaleDateString("fr-CI", {
                              day: "numeric", month: "short", year: "numeric",
                            })}
                          </p>
                          <p className="text-xs text-[#41594B]">🕐 {r.booking_time}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{
                              background: r.payment_status === "paid" ? "#E6F0E9" : r.payment_status === "failed" ? "#FDECEA" : "#FEF9EC",
                              color: r.payment_status === "paid" ? "#1B5E3C" : r.payment_status === "failed" ? "#C62828" : "#A16207",
                            }}
                          >
                            {r.payment_status === "paid" ? "✅ Payé" : r.payment_status === "failed" ? "❌ Échoué" : "⏳ En attente"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{
                              background: r.status === "confirmed" ? "#E6F0E9" : r.status === "cancelled" ? "#FDECEA" : r.status === "done" ? "#E8F4FD" : "#FEF9EC",
                              color: r.status === "confirmed" ? "#1B5E3C" : r.status === "cancelled" ? "#C62828" : r.status === "done" ? "#1565C0" : "#A16207",
                            }}
                          >
                            {r.status === "confirmed" ? "Confirmé" : r.status === "cancelled" ? "Annulé" : r.status === "done" ? "Effectué" : "En attente"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {r.status === "confirmed" && (
                              <button
                                onClick={() => updateReservationStatus(r.id, "done")}
                                className="text-xs px-2.5 py-1 rounded-full font-semibold text-white"
                                style={{ background: "#1565C0" }}
                              >
                                Effectué
                              </button>
                            )}
                            {r.status !== "cancelled" && r.status !== "done" && (
                              <button
                                onClick={() => updateReservationStatus(r.id, "cancelled")}
                                className="text-xs px-2.5 py-1 rounded-full font-semibold text-red-600 border border-red-200"
                              >
                                Annuler
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
