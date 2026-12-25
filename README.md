# Ramani Arunachalam: portfolio

A static portfolio site built with Vite and React. No client-side router: each
page is its own HTML file.

| URL | File |
| --- | --- |
| `/` | `index.html` |
| `/capstone` | `capstone.html` |
| `/gravity-cats` | `gravity-cats.html` |
| not found | `404.html` |

The home page is the hologram console (`src/App.jsx`). Its sections open as
panels and have deep links such as `/#software`. `/capstone` is the ProofPad
case study and `/gravity-cats` is the Gravity Cats write-up, which can load the
game from GitHub Pages in a frame. Each page has its own entry file in `src/`.

## Develop

```
npm install
npm run dev       # http://localhost:5173, /capstone and /gravity-cats
npm run lint
npm run build     # output in dist/
npm run preview   # serves dist/ at http://localhost:4173
```

## Where things live

- `src/styles/tokens.css`: design tokens (color, type sizes, spacing). Every
  visual value comes from here.
- `src/styles/site.css`: page styles, written against the tokens.
- `src/data/site.js`: shared links.
- `design-handoff/`: the design reference. Not part of the build.
- `vite.config.js`: the page list and the head tags every page shares.
- `src/lib/hologram.js`: the hologram and signal lab drawing engine.
- `public/`: images, favicon, share images, `robots.txt`, `sitemap.xml`.

## Deploy

`./deploy.sh` builds, syncs `dist/` to S3 and invalidates CloudFront. Copy
`deploy.env.example` to `deploy.env` first.

The bucket is private behind CloudFront, so clean URLs need an object with the
same key. The script uploads `capstone.html` and `gravity-cats.html` a second
time without the extension, with an HTML content type, which makes `/capstone`
and `/gravity-cats` work on direct load and refresh.

### One-time CloudFront setting for the 404 page

In the CloudFront console, open the distribution, go to Error pages and create a
custom error response for both 403 and 404:

- Response page path: `/404.html`
- HTTP response code: `404`

A private S3 origin answers 403 for missing objects, which is why both codes
need the rule.

If the site URL changes, update it in `index.html`, `capstone.html`,
`gravity-cats.html`, `public/robots.txt` and `public/sitemap.xml`.
