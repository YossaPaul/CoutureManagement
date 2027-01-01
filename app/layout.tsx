import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoutureFlow — Gestion d'atelier",
  description: "La gestion simple et professionnelle de votre atelier de couture.",
  applicationName: "CoutureFlow",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "CoutureFlow" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" }
};

export const viewport: Viewport = {
  themeColor: "#173f32",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
