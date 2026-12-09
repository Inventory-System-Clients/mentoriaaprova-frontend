import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // React e o roteador num pacote estável (cache do navegador sobrevive a deploys).
        manualChunks: { react: ["react", "react-dom", "react-router-dom"] },
      },
    },
  },
});
