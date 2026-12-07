import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configured with relative base path for seamless static export to GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
