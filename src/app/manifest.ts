import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Villa Arunika Ubud",
    short_name: "Arunika",
    description:
      "Booking langsung boutique villa & retreat di Ubud, Bali. Kalender real-time anti-double booking dan konfirmasi kode reservasi instan tanpa komisi OTA.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f5",
    theme_color: "#14532d",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
