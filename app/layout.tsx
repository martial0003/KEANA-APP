import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Keana Beauté — Bien-être & cosmétique | Abidjan",
  description:
    "Institut de beauté à Abidjan. Soins visage, épilation, onglerie, soins du corps, regard, maquillage. Réservez votre soin sur Keana Beauté.",
  keywords: "institut beauté Abidjan, soin visage Côte d'Ivoire, onglerie Abidjan, Keana Beauté",
  openGraph: {
    title: "Keana Beauté — Bien-être & cosmétique",
    description: "Institut de beauté à Abidjan, Côte d'Ivoire.",
    locale: "fr_CI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
