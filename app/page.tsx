import { supabase, type Promotion } from "@/lib/supabase";
import Header from "@/components/Header";
import PromoRibbon from "@/components/PromoRibbon";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import RevealWrapper from "@/components/RevealWrapper";
import Link from "next/link";

export const revalidate = 300;

async function getActivePromos(): Promise<Promotion[]> {
  const { data } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .lte("starts_at", new Date().toISOString())
    .or("ends_at.is.null,ends_at.gte." + new Date().toISOString())
    .order("created_at", { ascending: false });
  return data ?? [];
}

export default async function Home() {
  const promos = await getActivePromos();

  return (
    <>
      <Header />
      {promos.length > 0 && <PromoRibbon promos={promos} />}

      <main>
        {/* HERO */}
        <section className="max-w-6xl mx-auto px-8 py-16 grid md:grid-cols-2 gap-14 items-center">
          <RevealWrapper>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
              Institut de beauté · Abidjan
            </span>
            <h1 className="text-4xl md:text-5xl leading-tight mt-4 mb-5 text-[#14301F]">
              Offrez à votre peau{" "}
              <em className="text-[#1B5E3C] not-italic font-normal" style={{ fontStyle: "italic" }}>
                son sanctuaire
              </em>
              .
            </h1>
            <p className="text-[#41594B] text-lg mb-8 max-w-md">
              Soins du visage, du corps et rituels bien-être dans un cadre pensé
              pour ralentir le temps. Chaque rendez-vous chez Keana Beauté est
              une parenthèse.
            </p>
            <div className="flex flex-wrap gap-4 mb-6">
              {/* ✅ CORRIGÉ : pointe vers /reserver */}
              <Link
                href="/reserver"
                className="px-7 py-4 rounded-full font-semibold text-[#14301F] text-sm"
                style={{
                  background: "linear-gradient(135deg, #D4AF6A, #B7893F)",
                  boxShadow: "0 10px 24px -10px rgba(183,137,63,0.55)",
                }}
              >
                Réserver un soin
              </Link>
              <a
                href="#soins"
                className="px-7 py-4 rounded-full font-semibold text-sm border border-[#41594B] text-[#14301F] hover:bg-[#14301F] hover:text-[#FBF6EE] transition-colors"
              >
                Découvrir nos soins
              </a>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#41594B]">
              <span className="text-[#B7893F]">★★★★★</span>
              <span>4.9 / 5 — notées par nos clientes</span>
            </div>
          </RevealWrapper>

          <RevealWrapper>
            <div className="arch relative" style={{ height: 420 }}>
              <div
                className="w-full h-full"
                style={{
                  background:
                    "radial-gradient(circle at 30% 20%, #E6F0E9 0%, #1B5E3C 55%, #0F3A24 100%)",
                }}
              >
                <svg
                  viewBox="0 0 300 400"
                  preserveAspectRatio="xMidYMid slice"
                  className="w-full h-full opacity-50"
                >
                  <g fill="none" stroke="#FBF6EE" strokeWidth="1.4">
                    <path d="M150 380 C150 280, 90 260, 90 180 C90 130, 130 100, 150 60" />
                    <path d="M150 380 C150 280, 210 260, 210 180 C210 130, 170 100, 150 60" />
                    <circle cx="150" cy="60" r="10" />
                    <path d="M150 220 C120 210, 110 190, 120 170" />
                    <path d="M150 220 C180 210, 190 190, 180 170" />
                  </g>
                </svg>
              </div>
              <div className="absolute left-0 bottom-6 bg-white rounded-2xl px-5 py-4 shadow-xl flex items-center gap-3 max-w-[220px]">
                <span
                  className="text-2xl font-bold"
                  style={{ fontFamily: "var(--font-fraunces)", color: "#1B5E3C" }}
                >
                  8+
                </span>
                <span className="text-xs text-[#41594B] leading-snug">
                  années à révéler la beauté naturelle de nos clientes
                </span>
              </div>
            </div>
          </RevealWrapper>
        </section>

        {/* SERVICES */}
        <Services />

        {/* ABOUT */}
        <section className="max-w-6xl mx-auto px-8 py-20">
          <RevealWrapper className="grid md:grid-cols-2 gap-16 items-center">
            <div
              className="arch"
              style={{
                height: 400,
                background: "linear-gradient(160deg, #6FA98A 0%, #0F3A24 100%)",
              }}
            />
            <div>
              <span className="text-xs font-semibold tracking-widest uppercase text-[#0F3A24]">
                L&apos;institut
              </span>
              <p
                className="text-2xl leading-relaxed mt-4 mb-6 text-[#14301F]"
                style={{ fontFamily: "var(--font-fraunces)", fontStyle: "italic" }}
              >
                « Chez Keana Beauté, chaque rendez-vous est une pause. On y
                vient pour un soin, on en sort apaisée. »
              </p>
              <div className="flex items-center gap-3 text-sm text-[#41594B]">
                <span className="w-9 h-px bg-[#B7893F] inline-block" />
                Fondatrice, Keana Beauté
              </div>
            </div>
          </RevealWrapper>
        </section>

        {/* TÉMOIGNAGES */}
        <Testimonials />

        {/* CTA */}
        <section className="max-w-6xl mx-auto px-8 pb-24">
          <RevealWrapper>
            <div
              className="rounded-3xl px-12 py-16 flex flex-wrap items-center justify-between gap-10"
              style={{ background: "#14301F" }}
            >
              <h2 className="text-3xl text-[#FBF6EE] max-w-md leading-tight">
                Prête à vous offrir une pause ?
              </h2>
              <div className="flex flex-wrap gap-4">
                {/* ✅ CORRIGÉ : pointe vers /reserver */}
                <Link
                  href="/reserver"
                  className="px-7 py-4 rounded-full font-semibold text-[#14301F] text-sm"
                  style={{ background: "linear-gradient(135deg,#D4AF6A,#B7893F)" }}
                >
                  Réserver maintenant
                </Link>
                <a
                  href="https://wa.me/2250708114984"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-4 rounded-full font-semibold text-sm text-[#FBF6EE] border border-[#FBF6EE]/30 hover:bg-[#FBF6EE]/10 transition-colors"
                >
                  📲 Écrire sur WhatsApp
                </a>
              </div>
            </div>
          </RevealWrapper>
        </section>
      </main>

      <Footer />
    </>
  );
}
