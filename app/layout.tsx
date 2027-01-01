import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://coutureflow.vercel.app";
const isProduction = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CoutureFlow | Logiciel de gestion pour atelier de couture",
    template: "%s | CoutureFlow",
  },
  description:
    "Organisez votre atelier de couture avec CoutureFlow : gestion des clients, commandes, mensurations, équipe et paiements en FCFA. Un espace indépendant pour chaque atelier.",
  applicationName: "CoutureFlow",
  category: "Business software",
  creator: "CoutureFlow",
  publisher: "CoutureFlow",
  alternates: {
    canonical: "/",
  },
  robots: isProduction
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "CoutureFlow",
    title: "CoutureFlow | Le logiciel de gestion pensé pour les ateliers de couture",
    description:
      "Centralisez clients, commandes, mensurations et suivi financier dans un espace simple et indépendant pour votre atelier.",
    locale: "fr_CM",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "CoutureFlow — Gestion d'atelier de couture" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CoutureFlow | Gestion d'atelier de couture",
    description:
      "Clients, commandes, mensurations et finances : organisez votre atelier de couture avec un seul outil.",
    images: ["/opengraph-image"],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "CoutureFlow" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#173f32",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
