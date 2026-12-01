import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'FaceRoutine',
        short_name: 'FaceRoutine',
        description: 'Вода, сон и ежедневный уход',
        lang: 'ru',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        background_color: '#F5F6F8',
        theme_color: '#F5F6F8',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        globIgnores: ['apple-splash-*'], // iOS fetches splash images itself on install
        importScripts: ['push-sw.js'], // push + notification click handlers
      },
    }),
  ],
})
