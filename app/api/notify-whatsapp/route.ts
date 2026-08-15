import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Client avec service_role pour lire les clientes (RLS bypass)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { promoId } = await req.json();
    if (!promoId) return NextResponse.json({ ok: false, error: "promoId manquant" }, { status: 400 });

    // 1. Récupérer la promotion
    const { data: promo, error: promoErr } = await supabaseAdmin
      .from("promotions")
      .select("*")
      .eq("id", promoId)
      .single();

    if (promoErr || !promo) {
      return NextResponse.json({ ok: false, error: "Promotion introuvable" }, { status: 404 });
    }

    // 2. Récupérer toutes les clientes inscrites
    const { data: clients, error: clientsErr } = await supabaseAdmin
      .from("clients")
      .select("whatsapp_number, full_name");

    if (clientsErr) {
      return NextResponse.json({ ok: false, error: "Erreur lecture clientes" }, { status: 500 });
    }

    if (!clients || clients.length === 0) {
      return NextResponse.json({ ok: true, sent: 0, message: "Aucune cliente inscrite" });
    }

    // 3. Envoyer un message WhatsApp à chaque cliente via Meta Cloud API
    const token = process.env.WHATSAPP_API_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    let sent = 0;

    const emoji = promo.type === "nouveau" ? "🌿" : "🏷️";
    const message =
      `${emoji} *Keana Beauté* — ${promo.type === "nouveau" ? "Nouveauté" : "Promotion"}\n\n` +
      `*${promo.title}*\n${promo.description}\n\n` +
      `👉 ${promo.cta_label} : https://keanabeaute.ci${promo.cta_link}\n\n` +
      `_Pour ne plus recevoir ces messages, contactez-nous._`;

    const sendPromises = clients.map(async (client) => {
      const num = client.whatsapp_number.replace("+", "");
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
        {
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
        }
      );
      if (res.ok) sent++;
    });

    await Promise.allSettled(sendPromises);

    // 4. Mettre à jour notified_at sur la promo
    await supabaseAdmin
      .from("promotions")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", promoId);

    return NextResponse.json({ ok: true, sent });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
