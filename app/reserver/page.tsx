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

// Créneaux disponibles (9h-17h sam, 9h-19h mar-ven)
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
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

function isSalonOpen(dateStr: string) {
  const day = new Date(dateStr).getDay();
  return day !== 0 && day !== 1; // Fermé dimanche et lundi
}

function getSlotsForDay(dateStr: string) {
  const day = new Date(dateStr).getDay();
  if (day === 6) return ALL_SLOTS.filter((s) => s <= "16:30"); // Samedi jusqu'à 17h00
  return ALL_SLOTS;
}

type Step = "service" | "datetime" | "info" | "recap" | "success";

export default function ReserverPage() {
  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<typeof SERVICES[0] | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [form, setForm] = useState({ full_name: "", whatsapp_number: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Récupérer les créneaux déjà réservés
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

  // Validation du numéro international
  const sanitizePhoneNumber = (raw: string) => {
    let cleaned = raw.trim().replace(/[\s\-\(\)]/g, "");
    if (!cleaned.startsWith("+")) {
      // Si 10 chiffres (standard ivoirien sans indicatif), préfixer par +225, sinon conserver
      if (cleaned.length === 10) {
        cleaned = "+225" + cleaned;
      } else {
        cleaned = "+" + cleaned;
      }
    }
    return cleaned;
  };

  const handleConfirm = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    setLoading(true);
    setError("");

    const phoneFormatted = sanitizePhoneNumber(form.whatsapp_number);

    // 1. Insertion en base de données Supabase
    const { error: resaErr } = await supabase
      .from("reservations")
      .insert({
        full_name: form.full_name.trim(),
        whatsapp_number: phoneFormatted,
        service_name: selectedService.name,
        service_price: selectedService.price,
        booking_date: selectedDate,
        booking_time: selectedSlot,
        status: "confirmed",
        payment_status: "pending",
      });

    if (resaErr) {
      if (resaErr.code === "23505") {
        setError("Ce créneau vient d'être réservé à l'instant. Veuillez en choisir un autre.");
      } else {
        setError(`Erreur lors de l'enregistrement : ${resaErr.message || resaErr.code}`);
      }
      setLoading(false);
      return;
    }

    // 2. Déclenchement de l'e-mail de confirmation
    try {
      await fetch("/api/send-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          fullName: form.full_name.trim(),
          whatsappNumber: phoneFormatted,
          serviceName: selectedService.name,
          servicePrice: selectedService.price,
          bookingDate: selectedDate,
          bookingSlot: selectedSlot,
        }),
      });
    } catch (mailErr) {
      console.error("Échec de l'envoi de l'e-mail:", mailErr);
    }

    setLoading(false);
    setStep("success");
  };

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: "#FBF6EE" }}>
      <div className="max-w-xl mx-auto">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 mb-8">
          <img src="/logo.png" alt="Keana Beauté" className="h-10 w-auto" />
          <span className="font-semibold text-[#14301F]" style={{ fontFamily: "var(--font-fraunces)" }}>
            Keana <em>Beauté</em>
          </span>
        </Link>

        {/* Fil d'Ariane */}
        {step !== "success" && (
          <div className="flex items-center gap-2 mb-8">
            {(["service", "datetime", "info", "recap"] as const).map((s, i) => {
              const labels = ["Soin", "Date", "Infos", "Récap"];
              const stepIndex = ["service", "datetime", "info", "recap"].indexOf(step);
              const done = stepIndex > i;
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
        )}

        <div className="bg-white rounded-3xl shadow-sm p-8">

          {/* ÉTAPE 1 — Sélection du soin */}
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

          {/* ÉTAPE 2 — Date et horaire */}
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
                    ❌ Le salon est fermé ce jour (dimanche et lundi). Choisissez une autre date.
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
                            background: taken ? "#F0EDE8" : selected ? "#14301F" : "#FBF6EE",
                            color: taken ? "#BDBDBD" : selected ? "#FBF6EE" : "#14301F",
                            border: taken ? "1px solid #E8E0D5" : selected ? "none" : "1px solid rgba(20,48,31,0.2)",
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

          {/* ÉTAPE 3 — Informations personnelles */}
          {step === "info" && selectedService && (
            <>
              <button onClick={() => setStep("datetime")} className="text-sm text-[#41594B] mb-4 flex items-center gap-1">
                ← Retour
              </button>
              <h1 className="text-2xl text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Vos coordonnées
              </h1>

              <div className="flex flex-col gap-4 mb-6">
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
                    Adresse e-mail (pour confirmation)
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Ex : contact@domaine.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#41594B] mb-1.5">
                    Numéro WhatsApp (avec indicatif pays)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex : +225 07 08 11 49 84 ou +33 6 12 34 56 78"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    className="w-full border rounded-xl px-4 py-3 text-sm outline-none"
                    style={{ borderColor: "rgba(20,48,31,0.2)", background: "#FBF6EE" }}
                  />
                  <p className="text-xs text-[#41594B] mt-1">
                    Précisez votre indicatif (+225, +33, +1, etc.) si hors Côte d'Ivoire.
                  </p>
                </div>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 mb-4">{error}</p>}

              <button
                onClick={() => {
                  if (!form.full_name.trim() || !form.email.trim() || !form.whatsapp_number.trim()) {
                    setError("Veuillez remplir l'ensemble des coordonnées.");
                    return;
                  }
                  setError("");
                  setStep("recap");
                }}
                className="w-full py-3.5 rounded-full font-semibold text-sm text-[#14301F]"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
              >
                Vérifier le récapitulatif →
              </button>
            </>
          )}

          {/* ÉTAPE 4 — Récapitulatif */}
          {step === "recap" && selectedService && (
            <>
              <button onClick={() => setStep("info")} className="text-sm text-[#41594B] mb-4 flex items-center gap-1">
                ← Retour
              </button>
              <h1 className="text-2xl text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Récapitulatif
              </h1>

              <div className="rounded-2xl p-6 mb-6" style={{ background: "#F0F6F2" }}>
                {[
                  ["Soin", selectedService.name],
                  [
                    "Date",
                    new Date(selectedDate + "T00:00:00").toLocaleDateString("fr-CI", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    }),
                  ],
                  ["Heure", selectedSlot],
                  ["Nom", form.full_name],
                  ["E-mail", form.email],
                  ["WhatsApp", sanitizePhoneNumber(form.whatsapp_number)],
                  ["Prix", formatFCFA(selectedService.price)],
                  ["Paiement", "En espèces à l'arrivée 💵"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between py-2 text-sm border-b last:border-0"
                    style={{ borderColor: "rgba(20,48,31,0.08)" }}
                  >
                    <span className="text-[#41594B]">{label}</span>
                    <span className="font-semibold text-[#14301F] text-right max-w-[55%]">{value}</span>
                  </div>
                ))}
              </div>

              {/* Rappel Wave / Orange Money */}
              <div className="rounded-2xl p-4 mb-6 text-sm" style={{ background: "#FFF8EC", border: "1px solid #D4AF6A" }}>
                <p className="font-semibold text-[#14301F] mb-1">💳 Paiement mobile accepté</p>
                <p className="text-[#41594B]">Orange Money · Wave</p>
                <p className="text-[#41594B] font-semibold mt-1">📞 07 08 11 49 84</p>
                <p className="text-xs text-[#41594B] mt-1">Envoyez le montant sur ce numéro avant votre rendez-vous.</p>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3 mb-4">{error}</p>
              )}

              <button
                onClick={handleConfirm}
                disabled={loading}
                className="w-full py-4 rounded-full font-bold text-sm text-[#FBF6EE] disabled:opacity-60 transition-opacity"
                style={{ background: "#14301F" }}
              >
                {loading ? "Confirmation en cours…" : "✅ Confirmer le rendez-vous"}
              </button>

              <p className="text-xs text-center text-[#41594B] mt-4">
                Une confirmation vous sera adressée par e-mail et sur WhatsApp.
              </p>
            </>
          )}

          {/* SUCCÈS FINAL */}
          {step === "success" && (
            <div className="text-center py-4">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-3xl mb-4 text-[#FBF6EE]"
                style={{ background: "#1B5E3C" }}
              >
                ✓
              </div>
              <h2 className="text-2xl font-bold text-[#14301F] mb-2" style={{ fontFamily: "var(--font-fraunces)" }}>
                Rendez-vous confirmé !
              </h2>
              <p className="text-sm text-[#41594B] mb-4">
                Merci <strong>{form.full_name}</strong>. Votre rendez-vous pour le soin <strong>{selectedService?.name}</strong> est bien réservé pour le{" "}
                <strong>
                  {new Date(selectedDate + "T00:00:00").toLocaleDateString("fr-CI", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })} à {selectedSlot}
                </strong>.
              </p>
              <p className="text-xs text-[#41594B] mb-6">
                Un message récapitulatif vient de vous être envoyé à <strong>{form.email}</strong>.
              </p>

              <div className="p-4 rounded-2xl mb-6 text-sm text-[#41594B]" style={{ background: "#F0F6F2" }}>
                Montant à régler sur place : <span className="font-bold text-[#1B5E3C]">{formatFCFA(selectedService?.price ?? 0)}</span>
              </div>

              <Link
                href="/"
                className="inline-block w-full py-3.5 rounded-full font-semibold text-sm text-[#14301F]"
                style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
              >
                Retourner à l'accueil
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}