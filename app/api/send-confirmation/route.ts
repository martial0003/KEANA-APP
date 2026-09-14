import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function POST(req: NextRequest) {
  try {
    const { email, fullName, serviceName, servicePrice, bookingDate, bookingSlot } = await req.json();

    const dateFormatted = new Date(bookingDate + "T00:00:00").toLocaleDateString("fr-CI", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });

    await transporter.sendMail({
      from: `"Keana Beauté" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `✅ Réservation confirmée — ${serviceName}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#FBF6EE;padding:32px;border-radius:16px;">
          <div style="text-align:center;margin-bottom:24px;">
            <h1 style="color:#14301F;">Keana Beauté</h1>
            <p style="color:#41594B;font-size:13px;">Bien-être & cosmétique · Abidjan</p>
          </div>
          <div style="background:#fff;border-radius:12px;padding:24px;margin-bottom:20px;">
            <h2 style="color:#1B5E3C;">✅ Rendez-vous confirmé !</h2>
            <p style="color:#41594B;">Bonjour <strong>${fullName}</strong>,</p>
            <p style="color:#41594B;">Voici le récapitulatif de votre réservation :</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px;">
              <tr style="border-bottom:1px solid #F0EDE8;">
                <td style="padding:10px 0;color:#41594B;">Soin</td>
                <td style="padding:10px 0;color:#14301F;font-weight:600;text-align:right;">${serviceName}</td>
              </tr>
              <tr style="border-bottom:1px solid #F0EDE8;">
                <td style="padding:10px 0;color:#41594B;">Date</td>
                <td style="padding:10px 0;color:#14301F;font-weight:600;text-align:right;">${dateFormatted}</td>
              </tr>
              <tr style="border-bottom:1px solid #F0EDE8;">
                <td style="padding:10px 0;color:#41594B;">Heure</td>
                <td style="padding:10px 0;color:#14301F;font-weight:600;text-align:right;">${bookingSlot}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#41594B;">Montant</td>
                <td style="padding:10px 0;color:#1B5E3C;font-weight:700;text-align:right;">${Number(servicePrice).toLocaleString("fr-CI")} FCFA</td>
              </tr>
            </table>
          </div>
          <div style="background:#FFF8EC;border:1px solid #D4AF6A;border-radius:12px;padding:16px;margin-bottom:20px;">
            <p style="color:#14301F;font-weight:600;margin:0 0 6px;">💳 Paiement accepté</p>
            <p style="color:#41594B;font-size:13px;margin:0;">Espèces · Orange Money · Wave</p>
            <p style="color:#14301F;font-weight:600;margin:6px 0 0;">📞 07 08 11 49 84</p>
          </div>
          <div style="text-align:center;color:#41594B;font-size:12px;">
            <p>Keana Beauté · Abidjan, Côte d'Ivoire</p>
            <p>📞 07 08 11 49 84 · 05 74 88 22 65</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Email error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
