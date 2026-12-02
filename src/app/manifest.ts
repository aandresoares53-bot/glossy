import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Glossy – Nail Designer",
    short_name: "Glossy",
    description: "Sistema de agendamento para nail designers",
    start_url: "/",
    display: "standalone",
    background_color: "#FDF8F6",
    theme_color: "#C97B8E",
    orientation: "portrait-primary",
    icons: [
      { src: "/icon-72.png",  sizes: "72x72",   type: "image/png", purpose: "any maskable" },
      { src: "/icon-96.png",  sizes: "96x96",   type: "image/png", purpose: "any maskable" },
      { src: "/icon-128.png", sizes: "128x128", type: "image/png", purpose: "any maskable" },
      { src: "/icon-144.png", sizes: "144x144", type: "image/png", purpose: "any maskable" },
      { src: "/icon-152.png", sizes: "152x152", type: "image/png", purpose: "any maskable" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-384.png", sizes: "384x384", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  };
}
