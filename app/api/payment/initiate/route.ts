import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { reservationId } = await req.json();
    if (!reservationId) {
      return NextResponse.json({ error: "reservationId manquant" }, { status: 400 });
    }

    // Récupérer la réservation
    const { data: resa, error } = await supabaseAdmin
      .from("reservations")
      .select("*")
      .eq("id", reservationId)
      .single();

    if (error || !resa) {
      return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://keana-beauty.vercel.app";
    const transactionId = `KEANA-${Date.now()}-${reservationId.slice(0, 8)}`;

    // Mettre à jour la réservation avec le transaction_id
    await supabaseAdmin
      .from("reservations")
      .update({ payment_transaction_id: transactionId })
      .eq("id", reservationId);

    // Appel API CinetPay
    const cinetpayRes = await fetch("https://api-checkout.cinetpay.com/v2/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apikey: process.env.CINETPAY_API_KEY,
        site_id: process.env.CINETPAY_SITE_ID,
        transaction_id: transactionId,
        amount: resa.service_price,
        currency: "XOF",          // Franc CFA
        description: `Keana Beauté — ${resa.service_name} le ${resa.booking_date} à ${resa.booking_time}`,
        customer_name: resa.full_name,
        customer_phone_number: resa.whatsapp_number,
        notify_url: `${siteUrl}/api/payment/notify`,
        return_url: `${siteUrl}/reservation-confirmee?id=${reservationId}`,
        channels: "ALL",          // Orange Money + Wave + MTN + Carte...
        lang: "fr",
        metadata: reservationId,
      }),
    });

    const cinetpayData = await cinetpayRes.json();

    if (cinetpayData.code === "201" && cinetpayData.data?.payment_url) {
      return NextResponse.json({ payment_url: cinetpayData.data.payment_url });
    }

    console.error("CinetPay error:", cinetpayData);
    return NextResponse.json(
      { error: cinetpayData.message ?? "Erreur CinetPay" },
      { status: 500 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
