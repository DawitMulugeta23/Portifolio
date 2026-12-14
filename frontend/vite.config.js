import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const base = process.env.VITE_BASE_PATH || "./";

export default defineConfig({
  plugins: [react()],
  base,
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
      },
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-redux", "@reduxjs/toolkit"],
          "vendor-three": ["three", "@react-three/fiber", "@react-three/drei"],
          "vendor-motion": ["framer-motion", "gsap", "lenis"],
        },
      },
    },
  },
});
