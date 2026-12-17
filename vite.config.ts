import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const stylesDir = fileURLToPath(new URL('./src/styles', import.meta.url));

// Base « / » partout (local, Azure, bebepoulpette.masquence.fr). BASE_PATH permet de servir le site sous un sous-chemin si besoin.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? '/',
  server: {
    host: true, // écoute 0.0.0.0 → accessible depuis l'hôte quand on tourne en container
    port: 5173,
    strictPort: true,
    // Nom du service Docker Compose, utilisé quand un autre container (ex. Playwright)
    // accède au serveur Vite via le réseau Docker plutôt que via localhost.
    allowedHosts: ['bebepoulpette-dev'],
    watch: {
      // Le bind-mount Docker sur Windows ne propage pas les événements fs natifs → polling.
      usePolling: process.env.VITE_USE_POLLING === 'true',
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // loadPaths permet `@use 'variables' as *;` depuis n'importe quel module SCSS,
        // sans chemins relatifs fragiles (et sans auto-import via additionalData).
        loadPaths: [stylesDir],
      },
    },
  },
});
