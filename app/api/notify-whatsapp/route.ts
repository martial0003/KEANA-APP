import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function POST(req: NextRequest) {
  try {
    const { promoId } = await req.json();
    if (!promoId) {
      return NextResponse.json({ ok: false, error: "promoId manquant" }, { status: 400 });
    }

    // 1. Récupérer la promotion
    const { data: promo, error: promoErr } = await supabaseAdmin
      .from("promotions")
      .select("*")
      .eq("id", promoId)
      .single();

    if (promoErr || !promo) {
      return NextResponse.json({ ok: false, error: "Promotion introuvable" }, { status: 404 });
    }

    // 2. Récupérer les clientes avec email
    const { data: clients, error: clientsErr } = await supabaseAdmin
      .from("clients")
      .select("full_name, email")
      .not("email", "is", null);

    if (clientsErr) {
      return NextResponse.json({ ok: false, error: clientsErr.message }, { status: 500 });
    }

    if (!clients || clients.length === 0) {
      return NextResponse.json({ ok: true, sent: 0, message: "Aucune cliente avec email enregistré." });
    }

    const emoji = promo.type === "nouveau" ? "🌿" : "🏷️";
    const header = promo.type === "nouveau" ? "Nouveauté" : "Promotion";
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://keana-app.vercel.app";
    const ctaLink = promo.cta_link?.startsWith("/") ? promo.cta_link : `/${promo.cta_link || ""}`;

    // 3. Envoyer un email à chaque cliente
    let sent = 0;
    for (const client of clients) {
      if (!client.email) continue;
      try {
        await transporter.sendMail({
          from: `"Keana Beauté" <${process.env.GMAIL_USER}>`,
          to: client.email,
          subject: `${emoji} ${header} — ${promo.title}`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#FBF6EE;padding:32px;border-radius:16px;">

              <div style="text-align:center;margin-bottom:24px;">
                <h1 style="color:#14301F;margin:0;">Keana Beauté</h1>
                <p style="color:#41594B;font-size:13px;margin:4px 0 0;">Bien-être & cosmétique · Abidjan</p>
              </div>

              <div style="background:#ffffff;border-radius:12px;padding:24px;margin-bottom:20px;">
                <h2 style="color:#1B5E3C;margin:0 0 12px;">${emoji} ${header} exclusive !</h2>
                <p style="color:#41594B;margin:0 0 8px;">Bonjour <strong>${client.full_name}</strong>,</p>
                <p style="color:#14301F;font-size:18px;font-weight:700;margin:0 0 8px;">${promo.title}</p>
                <p style="color:#41594B;margin:0 0 20px;">${promo.description}</p>
                <div style="text-align:center;">
                  <a href="${siteUrl}${ctaLink}"
                     style="display:inline-block;background:#14301F;color:#FBF6EE;padding:14px 32px;border-radius:999px;text-decoration:none;font-weight:600;font-size:14px;">
                    ${promo.cta_label} →
                  </a>
                </div>
              </div>

              <div style="background:#FFF8EC;border:1px solid #D4AF6A;border-radius:12px;padding:16px;margin-bottom:20px;">
                <p style="color:#14301F;font-weight:600;margin:0 0 6px;">📅 Réserver votre soin</p>
                <a href="${siteUrl}/reserver"
                   style="color:#1B5E3C;font-size:14px;font-weight:600;">
                  ${siteUrl}/reserver
                </a>
              </div>

              <div style="text-align:center;color:#41594B;font-size:12px;">
                <p style="margin:0;">Keana Beauté · Abidjan, Côte d'Ivoire</p>
                <p style="margin:4px 0 0;">📞 07 08 11 49 84 · 05 74 88 22 65</p>
                <p style="margin:8px 0 0;font-size:11px;color:#888;">
                  Pour ne plus recevoir ces emails, contactez-nous.
                </p>
              </div>

            </div>
          `,
        });
        sent++;
      } catch (e) {
        console.error("Échec email pour", client.email, e);
      }
    }

    // 4. Mettre à jour notified_at sur la promotion
    await supabaseAdmin
      .from("promotions")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", promoId);

    return NextResponse.json({
      ok: true,
      sent,
      total: clients.length,
      failed: clients.length - sent,
    });

  } catch (err: any) {
    console.error("Erreur notification promo:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}