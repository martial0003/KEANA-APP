import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Variables d'environnement Supabase manquantes.");
}

// Client avec clé service_role pour bypass les politiques RLS en écriture/lecture
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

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
    const body = await req.json();
    const promoId = body?.promoId;

    if (!promoId) {
      return NextResponse.json(
        { ok: false, error: "L'identifiant de promotion (promoId) est requis." },
        { status: 400 }
      );
    }

    const token = process.env.WHATSAPP_API_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneNumberId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Configuration WhatsApp Cloud API (token ou phone_number_id) absente.",
        },
        { status: 500 }
      );
    }

    // 1. Récupérer la promotion
    const { data: promo, error: promoErr } = await supabaseAdmin
      .from("promotions")
      .select("*")
      .eq("id", promoId)
      .single<Promo>();

    if (promoErr || !promo) {
      return NextResponse.json(
        { ok: false, error: "Promotion introuvable dans la base de données." },
        { status: 404 }
      );
    }

    // 2. Récupérer les clientes
    const { data: clients, error: clientsErr } = await supabaseAdmin
      .from("clients")
      .select("whatsapp_number, full_name")
      .not("whatsapp_number", "is", null);

    if (clientsErr) {
      return NextResponse.json(
        { ok: false, error: `Erreur lecture Supabase : ${clientsErr.message}` },
        { status: 500 }
      );
    }

    if (!clients || clients.length === 0) {
      return NextResponse.json({
        ok: true,
        total: 0,
        sent: 0,
        message: "Aucune cliente enregistrée dans la base.",
      });
    }

    // 3. Formater le message
    const emoji = promo.type === "nouveau" ? "🌿" : "🏷️";
    const header = promo.type === "nouveau" ? "Nouveauté" : "Promotion";
    const domain = (process.env.NEXT_PUBLIC_SITE_URL || "https://keana-app.vercel.app").replace(/\/$/, "");
    const cleanLink = promo.cta_link?.startsWith("/") ? promo.cta_link : `/${promo.cta_link || ""}`;

    const messageBody =
      `${emoji} *Keana Beauté* — ${header}\n\n` +
      `*${promo.title}*\n` +
      `${promo.description}\n\n` +
      `👉 ${promo.cta_label} : ${domain}${cleanLink}\n\n` +
      `_Pour ne plus recevoir nos messages, répondez STOP._`;

    // 4. Envoi via l'API Graph Meta
    const endpoint = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;

    const sendPromises = (clients as Client[]).map(async (client) => {
      // Nettoyage : uniquement les chiffres
      let cleanPhone = client.whatsapp_number.replace(/\D/g, "");

      // Retrait du préfixe international 00 si présent
      if (cleanPhone.startsWith("00")) {
        cleanPhone = cleanPhone.substring(2);
      }

      // Si le numéro a 10 chiffres (standard ivoirien sans indicatif), ajouter 225
      if (cleanPhone.length === 10) {
        cleanPhone = `225${cleanPhone}`;
      }

      if (!cleanPhone || cleanPhone.length < 8) {
        return { success: false, error: `Numéro trop court ou invalide: ${client.whatsapp_number}` };
      }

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

        if (!response.ok) {
          console.error(`Échec envoi WhatsApp vers ${cleanPhone}:`, resData);
          return { success: false, error: resData };
        }

        return { success: true, data: resData };
      } catch (err) {
        console.error(`Erreur réseau vers ${cleanPhone}:`, err);
        return { success: false, error: err };
      }
    });

    const results = await Promise.allSettled(sendPromises);

    const sentCount = results.filter(
      (r) => r.status === "fulfilled" && r.value?.success === true
    ).length;

    // 5. Marquer la date de notification sur la promotion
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
    console.error("Erreur générale broadcast WhatsApp :", err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Erreur interne du serveur.",
      },
      { status: 500 }
    );
  }
}