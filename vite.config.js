import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Tags every page shares. Each HTML file keeps its own title, description,
// canonical and share tags, and pulls these in with <!--shared-head-->.
const SHARED_HEAD = `
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#02060b" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=TASA+Orbiter:wght@400;500;600&family=Caveat:wght@500&display=swap" rel="stylesheet" />
    <meta property="og:site_name" content="Ramani Arunachalam" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />`

const sharedHead = () => ({
  name: 'shared-head',
  transformIndexHtml: (html) => html.replace('<!--shared-head-->', SHARED_HEAD.trim()),
})

// Four static pages, no client router: /, /capstone, /gravity-cats and the 404 page.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sharedHead()],
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: { main: 'index.html', capstone: 'capstone.html', gravityCats: 'gravity-cats.html', notfound: '404.html' },
    },
  },
})
