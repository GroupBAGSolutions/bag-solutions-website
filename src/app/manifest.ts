import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} · Software a la medida`,
    short_name: "BAG",
    description: "CRM, ERP, sitios web, ecommerce y automatización de procesos a medida.",
    start_url: "/es",
    scope: "/",
    display: "standalone",
    background_color: "#F2E9FF",
    theme_color: "#6A2FC8",
    lang: "es",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
