"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase, type Reservation } from "@/lib/supabase";
import Link from "next/link";
import { Suspense } from "react";

function ConfirmationContent() {
  const params = useSearchParams();
  const id = params.get("id");
  const [resa, setResa] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from("reservations")
        .select("*")
        .eq("id", id)
        .single();
      setResa(data);
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-10 h-10 border-4 border-[#1B5E3C] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#41594B] text-sm">Chargement de votre réservation…</p>
      </div>
    );
  }

  const isConfirmed = resa?.status === "confirmed";

  return (
    <div className="text-center">
      <div className="text-6xl mb-5">{isConfirmed ? "🎉" : "⏳"}</div>
      <h1
        className="text-3xl text-[#14301F] mb-3"
        style={{ fontFamily: "var(--font-fraunces)" }}
      >
        {isConfirmed ? "Réservation confirmée !" : "Réservation en cours…"}
      </h1>

      {isConfirmed && resa ? (
        <>
          <div className="rounded-2xl p-5 mb-6 text-left text-sm" style={{ background: "#F0F6F2" }}>
            <p className="font-semibold text-[#14301F] mb-3">Détails de votre réservation</p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#41594B]">Soin</span>
                <span className="font-medium text-[#14301F]">{resa.service_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41594B]">Date</span>
                <span className="font-medium text-[#14301F]">
                  {new Date(resa.booking_date + "T00:00:00").toLocaleDateString("fr-CI", {
                    weekday: "long", day: "numeric", month: "long",
                  })} à {resa.booking_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41594B]">Montant</span>
                <span className="font-bold text-[#1B5E3C]">
                  {resa.service_price.toLocaleString("fr-CI")} FCFA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41594B]">Paiement</span>
                <span className="font-medium text-[#14301F]">En espèces à l'arrivée 💵</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-4 mb-6 text-sm" style={{ background: "#FFF8EC", border: "1px solid #D4AF6A" }}>
            <p className="font-semibold text-[#14301F] mb-1">💳 Paiement mobile aussi accepté</p>
            <p className="text-[#41594B]">Orange Money · Wave</p>
            <p className="font-semibold text-[#14301F] mt-1">📞 07 08 11 49 84</p>
          </div>

          <p className="text-sm text-[#41594B] mb-6">
            ✅ Un email de confirmation a été envoyé à votre adresse.
          </p>
        </>
      ) : (
        <p className="text-sm text-[#41594B] mb-6">
          Votre réservation est en cours d'enregistrement. Vous recevrez une confirmation par email dans quelques instants.
        </p>
      )}

      <Link
        href="/laisser-un-avis"
        className="inline-block w-full py-3 rounded-full font-semibold text-sm mb-3"
        style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)", color: "#14301F" }}
      >
        ⭐ Laisser un avis
      </Link>

      <Link
        href="/"
        className="inline-block w-full py-3 rounded-full font-semibold text-sm text-[#FBF6EE]"
        style={{ background: "#14301F" }}
      >
        ← Retour à l'accueil
      </Link>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16" style={{ background: "#FBF6EE" }}>
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm p-10">
        <Link href="/" className="flex items-center justify-center gap-3 mb-8">
          <img src="/logo.png" alt="Keana Beauté" className="h-10 w-auto" />
        </Link>
        <Suspense fallback={<div className="text-center text-sm text-[#41594B]">Chargement…</div>}>
          <ConfirmationContent />
        </Suspense>
      </div>
    </div>
  );
}
