import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configured with relative base path for seamless static export to GitHub Pages.
// P0-8: vendor code is split into cacheable chunks (react / motion) so app
// deploys do not invalidate framework bytes; views are React.lazy-split in
// App.tsx. The data JSON stays in the entry chunk — Home needs scenarios,
// characters, and zodiac immediately; splitting it would add a waterfall.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
            },
          ],
        },
      },
    },
  },
})
