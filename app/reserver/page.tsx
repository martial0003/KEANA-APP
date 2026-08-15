"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

const SERVICES = [
  { name: "Soin du visage", price: 5000, duration: 60 },
  { name: "Épilation", price: 2000, duration: 30 },
  { name: "Onglerie", price: 3000, duration: 45 },
  { name: "Soin du corps", price: 7000, duration: 90 },
  { name: "Soin regard", price: 8000, duration: 60 },
  { name: "Maquillage", price: 5000, duration: 45 },
];

// Créneaux disponibles du salon (9h-17h sam, 9h-19h mar-ven)
const ALL_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30",
];

function formatFCFA(n: number) {
  return n.toLocaleString("fr-CI") + " FCFA";
}

function getMinDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1); // Pas de réservation le jour même
  return d.toISOString().split("T")[0];
}

function isSalonOpen(dateStr: string) {
  const day = new Date(dateStr).getDay(); // 0=dim, 1=lun
  return day !== 0 && day !== 1; // Fermé dim et lun
}

function getSlotsForDay(dateStr: string) {
  const day = new Date(dateStr).getDay();
  // Samedi : jusqu'à 17h00
  if (day === 6) return ALL_SLOTS.filter((s) => s <= "16:30");
  return ALL_SLOTS; // Mar-Ven : jusqu'à 19h00
}

type Step = "service" | "datetime" | "info" | "paiement";

export default function ReserverPage() {
  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<typeof SERVICES[0] | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [form, setForm] = useState({ full_name: "", whatsapp_number: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Charger les créneaux déjà pris pour la date sélectionnée
  useEffect(() => {
    if (!selectedDate) return;
    supabase
      .from("reservations")
      .select("booking_time")
      .eq("booking_date", selectedDate)
      .in("status", ["pending", "confirmed"])
      .then(({ data }) => {
        setTakenSlots(data?.map((r) => r.booking_time) ?? []);
      });
  }, [selectedDate]);

  const handlePay = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    setLoading(true);
    setError("");

    let num = form.whatsapp_number.replace(/\s/g, "");
    if (!num.startsWith("+")) num = "+225" + num;

    // 1. Créer la réservation en base (statut pending)
    const { data: resa, error: resaErr } = await supabase
      .from("reservations")
      .insert({
        full_name: form.full_name.trim(),
        whatsapp_number: num,
        service_name: selectedService.name,
        service_price: selectedService.price,
        booking_date: selectedDate,
        booking_time: selectedSlot,
        status: "pending",
        payment_status: "pending",
      })
      .select()
      .single();

    if (resaErr) {
      if (resaErr.code === "23505") {
        setError("Ce créneau vient d'être pris. Choisissez-en un autre.");
      } else {
        setError("Erreur lors de la réservation. Réessayez.");
      }
      setLoading(false);
      return;
    }

    // 2. Initier le paiement CinetPay
    const res = await fetch("/api/payment/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reservationId: resa.id }),
    });
    const data = await res.json();

    if (data.payment_url) {
      // Rediriger vers la page de paiement CinetPay
      window.location.href = data.payment_url;
    } else {
      setError("Erreur de paiement. Réessayez.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: "#FBF6EE" }}>
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <Link href="/" className="flex items-center gap-3 mb-8">
          <img src="/logo.png" alt="Keana Beauté" className="h-10 w-auto" />
          <span className="font-semibold text-[#14301F]" style={{ fontFamily: "var(--font-fraunces)" }}>
            Keana <em>Beauté</em>
          </span>
        </Link>

        {/* Indicateur d'étapes */}
        <div className="flex items-center gap-2 mb-8">
          {(["service", "datetime", "info", "paiement"] as Step[]).map((s, i) => {
            const labels = ["Soin", "Date", "Infos", "Paiement"];
            const done = ["service", "datetime", "info", "paiement"].indexOf(step) > i;
            const active = step === s;
            return (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      background: done ? "#1B5E3C" : active ? "#14301F" : "#E8E0D5",
                      color: done || active ? "#FBF6EE" : "#41594B",
                    }}
                  >
                    {done ? "✓" : i + 1}
                  </div>
                  <span className="text-xs font-medium text-[#41594B] hidden sm:block">{labels[i]}</span>
                </div>
                {i < 3 && <div className="flex-1 h-px" style={{ background: done ? "#1B5E3C" : "#E8E0D5" }} />}
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl shadow-sm p-8">

          {/* ÉTAPE 1 — Choisir le soin */}
          {step === "service" && (
            <>
              <h1 className="text-2xl text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Choisissez votre soin
              </h1>
              <p className="text-sm text-[#41594B] mb-6">Quel soin souhaitez-vous réserver ?</p>
              <div className="grid grid-cols-1 gap-3">
                {SERVICES.map((s) => (
                  <button
                    key={s.name}
                    onClick={() => { setSelectedService(s); setStep("datetime"); }}
                    className="flex items-center justify-between p-4 rounded-2xl border text-left transition-all hover:-translate-y-0.5"
                    style={{
                      borderColor: "rgba(20,48,31,0.15)",
                      background: "#FFFEFB",
                    }}
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#14301F]">{s.name}</p>
                      <p className="text-xs text-[#41594B]">Durée : {s.duration} min</p>
                    </div>
                    <span className="font-bold text-sm text-[#1B5E3C]">{formatFCFA(s.price)}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ÉTAPE 2 — Choisir date et créneau */}
          {step === "datetime" && selectedService && (
            <>
              <button onClick={() => setStep("service")} className="text-sm text-[#41594B] mb-4 flex items-center gap-1">
                ← Retour
              </button>
              <h1 className="text-2xl text-[#14301F] mb-1" style={{ fontFamily: "var(--font-fraunces)" }}>
                Choisissez la date
              </h1>
              <p className="text-sm text-[#41594B] mb-5">
                Soin : <strong>{selectedService.name}</strong> · {formatFCFA(selectedService.price)}
              </p>

              <div className="mb-6">
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-2">
                  Date
                </label>
                <input
                  type="date"
                  min={getMinDate()}
                  value={selectedDate}
                  onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(""); }}
                  className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                  style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                />
                {selectedDate && !isSalonOpen(selectedDate) && (
                  <p className="text-sm text-red-500 mt-2">
                    ❌ Le salon est fermé ce jour (dimanche ou lundi). Choisissez un autre jour.
                  </p>
                )}
              </div>

              {selectedDate && isSalonOpen(selectedDate) && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-3">
                    Créneaux disponibles
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {getSlotsForDay(selectedDate).map((slot) => {
                      const taken = takenSlots.includes(slot);
                      const selected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          disabled={taken}
                          onClick={() => setSelectedSlot(slot)}
                          className="py-2 rounded-xl text-sm font-medium transition-all"
                          style={{
                            background: taken
                              ? "#F0EDE8"
                              : selected
                              ? "#14301F"
                              : "#FBF6EE",
                            color: taken
                              ? "#BDBDBD"
                              : selected
                              ? "#FBF6EE"
                              : "#14301F",
                            border: taken
                              ? "1px solid #E8E0D5"
                              : selected
                              ? "none"
                              : "1px solid rgba(20,48,31,0.2)",
                            cursor: taken ? "not-allowed" : "pointer",
                            textDecoration: taken ? "line-through" : "none",
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#41594B] mt-3">
                    Les créneaux barrés sont déjà réservés.
                  </p>
                </div>
              )}

              {selectedSlot && (
                <button
                  onClick={() => setStep("info")}
                  className="w-full mt-6 py-3.5 rounded-full font-semibold text-sm text-[#14301F]"
                  style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
                >
                  Continuer →
                </button>
              )}
            </>
          )}

          {/* ÉTAPE 3 — Infos personnelles */}
          {step === "info" && (
            <>
              <button onClick={() => setStep("datetime")} className="text-sm text-[#41594B] mb-4 flex items-center gap-1">
                ← Retour
              </button>
              <h1 className="text-2xl text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Vos informations
              </h1>

              {/* Récapitulatif */}
              <div className="rounded-2xl p-4 mb-6 text-sm" style={{ background: "#F0F6F2" }}>
                <p className="text-[#14301F] font-semibold mb-1">{selectedService?.name}</p>
                <p className="text-[#41594B]">
                  📅 {new Date(selectedDate + "T00:00:00").toLocaleDateString("fr-CI", {
                    weekday: "long", day: "numeric", month: "long", year: "numeric"
                  })} à {selectedSlot}
                </p>
                <p className="font-bold text-[#1B5E3C] mt-1">{formatFCFA(selectedService?.price ?? 0)}</p>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-1.5">
                    Prénom &amp; Nom
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : Adjoua Konan"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-1.5">
                    Numéro WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex : 07 08 11 49 84"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                  <p className="text-xs text-[#41594B] mt-1">Vous recevrez la confirmation sur ce numéro.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!form.full_name.trim() || !form.whatsapp_number.trim()) {
                    setError("Veuillez remplir tous les champs.");
                    return;
                  }
                  setError("");
                  setStep("paiement");
                }}
                className="w-full mt-6 py-3.5 rounded-full font-semibold text-sm text-[#14301F]"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
              >
                Continuer vers le paiement →
              </button>
              {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
            </>
          )}

          {/* ÉTAPE 4 — Paiement */}
          {step === "paiement" && selectedService && (
            <>
              <button onClick={() => setStep("info")} className="text-sm text-[#41594B] mb-4 flex items-center gap-1">
                ← Retour
              </button>
              <h1 className="text-2xl text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Paiement
              </h1>

              {/* Récapitulatif final */}
              <div className="rounded-2xl p-5 mb-6" style={{ background: "#F0F6F2" }}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-3">Récapitulatif</p>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#41594B]">Soin</span>
                    <span className="font-medium text-[#14301F]">{selectedService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#41594B]">Date</span>
                    <span className="font-medium text-[#14301F]">
                      {new Date(selectedDate + "T00:00:00").toLocaleDateString("fr-CI", {
                        day: "numeric", month: "long"
                      })} à {selectedSlot}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#41594B]">Nom</span>
                    <span className="font-medium text-[#14301F]">{form.full_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#41594B]">WhatsApp</span>
                    <span className="font-medium text-[#14301F]">{form.whatsapp_number}</span>
                  </div>
                  <div className="border-t mt-2 pt-2 flex justify-between" style={{ borderColor: "rgba(20,48,31,0.1)" }}>
                    <span className="font-bold text-[#14301F]">Total</span>
                    <span className="font-bold text-[#1B5E3C] text-base">{formatFCFA(selectedService.price)}</span>
                  </div>
                </div>
              </div>

              {/* Moyens de paiement */}
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-3">
                  Moyens de paiement acceptés
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Orange Money", "Wave", "MTN Money", "Moov Money", "Carte bancaire"].map((m) => (
                    <span
                      key={m}
                      className="text-xs px-3 py-1.5 rounded-full font-medium"
                      style={{ background: "#FBF6EE", border: "1px solid rgba(20,48,31,0.15)", color: "#41594B" }}
                    >
                      {m}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#41594B] mt-2">
                  Paiement sécurisé via CinetPay 🔒
                </p>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 mb-4">{error}</p>
              )}

              <button
                onClick={handlePay}
                disabled={loading}
                className="w-full py-4 rounded-full font-bold text-sm text-[#14301F] disabled:opacity-60 transition-opacity"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
              >
                {loading ? "Redirection vers le paiement…" : `💳 Payer ${formatFCFA(selectedService.price)}`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
