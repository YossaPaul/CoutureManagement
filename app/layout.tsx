import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "CoutureFlow — Gestion d'atelier",
  description: "La gestion simple et professionnelle de votre atelier de couture."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
