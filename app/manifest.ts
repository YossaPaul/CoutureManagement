import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CoutureFlow — Gestion d'atelier",
    short_name: "CoutureFlow",
    description: "Gérez vos clients, commandes, mensurations et finances.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8f6",
    theme_color: "#173f32",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }]
  };
}
