import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OpenLock — 100% Free Deadlock AI Coach",
    short_name: "OpenLock",
    description:
      "Бесплатный open-source AI-тренер и аналитика для Deadlock: разбор матчей, 2D-реплеи, билды, синергии, контр-пики и лидерборды.",
    start_url: "/",
    display: "standalone",
    background_color: "#12100e",
    theme_color: "#f59e0b",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
