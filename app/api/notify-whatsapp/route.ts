import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Client avec service_role pour contourner le RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface Promo {
  id: string;
  type: "nouveau" | "promotion" | string;
  title: string;
  description: string;
  cta_label: string;
  cta_link: string;
  notified_at?: string | null;
}

interface Client {
  full_name: string;
  whatsapp_number: string;
}

export async function POST(req: NextRequest) {
  try {
    const { promoId } = await req.json();

    if (!promoId) {
      return NextResponse.json(
        { ok: false, error: "L'identifiant de promotion (promoId) est obligatoire." },
        { status: 400 }
      );
    }

    // Vérification des variables d'environnement Meta WhatsApp
    const token = process.env.WHATSAPP_API_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneNumberId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Configuration WhatsApp Cloud API manquante dans les variables d'environnement.",
        },
        { status: 500 }
      );
    }

    // 1. Récupération des données de la promotion
    const { data: promo, error: promoErr } = await supabaseAdmin
      .from("promotions")
      .select("*")
      .eq("id", promoId)
      .single<Promo>();

    if (promoErr || !promo) {
      return NextResponse.json(
        { ok: false, error: "Promotion introuvable." },
        { status: 404 }
      );
    }

    // 2. Récupération des clientes inscrites ayant un numéro
    const { data: clients, error: clientsErr } = await supabaseAdmin
      .from("clients")
      .select("whatsapp_number, full_name")
      .not("whatsapp_number", "is", null);

    if (clientsErr) {
      return NextResponse.json(
        { ok: false, error: `Erreur Supabase : ${clientsErr.message}` },
        { status: 500 }
      );
    }

    if (!clients || clients.length === 0) {
      return NextResponse.json({
        ok: true,
        sent: 0,
        message: "Aucune cliente éligible dans la base.",
      });
    }

    // 3. Préparation du message
    const emoji = promo.type === "nouveau" ? "🌿" : "🏷️";
    const headerType = promo.type === "nouveau" ? "Nouveauté" : "Promotion";
    const domain = process.env.NEXT_PUBLIC_SITE_URL || "https://keana-app.vercel.app";
    const cleanLink = promo.cta_link?.startsWith("/") ? promo.cta_link : `/${promo.cta_link || ""}`;

    const messageBody =
      `${emoji} *Keana Beauté* — ${headerType}\n\n` +
      `*${promo.title}*\n` +
      `${promo.description}\n\n` +
      `👉 ${promo.cta_label} : ${domain}${cleanLink}\n\n` +
      `_Pour ne plus recevoir ces messages, contactez le salon._`;

    // 4. Envoi des messages via l'API Graph Meta
    const endpoint = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;

    const sendPromises = (clients as Client[]).map(async (client) => {
      // Nettoyer tous les caractères non numériques
      let cleanPhone = client.whatsapp_number.replace(/\D/g, "");

      // Si le numéro fait 10 chiffres (numéro ivoirien sans indicatif), ajouter 225
      if (cleanPhone.length === 10) {
        cleanPhone = `225${cleanPhone}`;
      }

      if (!cleanPhone) return { success: false, error: "Numéro invalide" };

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: cleanPhone,
            type: "text",
            text: {
              preview_url: true,
              body: messageBody,
            },
          }),
        });

        const resData = await response.json();
        return response.ok
          ? { success: true, data: resData }
          : { success: false, error: resData };
      } catch (err) {
        return { success: false, error: err };
      }
    });

    const results = await Promise.allSettled(sendPromises);

    const sentCount = results.filter(
      (r) => r.status === "fulfilled" && r.value.success === true
    ).length;

    // 5. Mettre à jour l'horodatage d'envoi de la promotion
    await supabaseAdmin
      .from("promotions")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", promoId);

    return NextResponse.json({
      ok: true,
      total: clients.length,
      sent: sentCount,
      failed: clients.length - sentCount,
    });
  } catch (err: unknown) {
    console.error("Erreur serveur broadcast WhatsApp :", err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erreur interne serveur",
      },
      { status: 500 }
    );
  }
}