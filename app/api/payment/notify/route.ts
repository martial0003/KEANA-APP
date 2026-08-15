import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { cpm_trans_id, cpm_result, cpm_amount } = body;

    // CinetPay envoie cpm_result = "00" si paiement réussi
    if (cpm_result !== "00") {
      // Paiement échoué — mettre à jour le statut
      await supabaseAdmin
        .from("reservations")
        .update({ payment_status: "failed", status: "cancelled" })
        .eq("payment_transaction_id", cpm_trans_id);
      return NextResponse.json({ ok: true });
    }

    // Récupérer la réservation via le transaction_id
    const { data: resa } = await supabaseAdmin
      .from("reservations")
      .select("*")
      .eq("payment_transaction_id", cpm_trans_id)
      .single();

    if (!resa) return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });

    // Confirmer la réservation
    await supabaseAdmin
      .from("reservations")
      .update({
        payment_status: "paid",
        status: "confirmed",
      })
      .eq("id", resa.id);

    // Envoyer le WhatsApp de confirmation à la cliente
    await sendWhatsAppConfirmation(resa);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Webhook CinetPay error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

async function sendWhatsAppConfirmation(resa: any) {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return;

  const num = resa.whatsapp_number.replace("+", "");

  const date = new Date(resa.booking_date + "T00:00:00").toLocaleDateString("fr-CI", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const message =
    `✅ *Réservation confirmée — Keana Beauté*\n\n` +
    `Bonjour ${resa.full_name} 🌿\n\n` +
    `Votre réservation est confirmée :\n` +
    `• *Soin :* ${resa.service_name}\n` +
    `• *Date :* ${date}\n` +
    `• *Heure :* ${resa.booking_time}\n` +
    `• *Montant payé :* ${resa.service_price.toLocaleString("fr-CI")} FCFA\n\n` +
    `📍 Adresse : Abidjan, Côte d'Ivoire\n` +
    `📞 Contact : 07 08 11 49 84\n\n` +
    `_Nous vous attendons ! À bientôt chez Keana Beauté 💚_`;

  await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: num,
      type: "text",
      text: { body: message },
    }),
  });
}
