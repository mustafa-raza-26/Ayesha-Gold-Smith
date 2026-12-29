# Ayesha Gold Smith

React 19 + Vite 8, Tailwind CSS 4 (no Bootstrap), Firebase (live data), GSAP. Plain JavaScript.

## Run it
1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Firebase values.
3. Firebase console:
   - Firestore Database: create a database
   - Authentication > Email/Password: enable it, then add ONE user (the owner)
   - Firestore > Rules: paste `firestore.rules`, put the owner's email in it, publish
4. `npm run dev`, open `/admin`, sign in. In Categories then Products press "Import sample ..." (or add real ones).
5. Admin > Settings: add the phone, WhatsApp number, address, hours, map location and Instagram username.

`npm test` runs the checks. `npm run build` makes the production files in `dist`.

## Folders
- `src/components`: Navbar, Marquee, Hero, About, ProductCard, ProductGrid, CategoryBar, ReviewCarousel, Footer, WhatsAppFab, ...
- `src/pages`: Home, Products, Rates, Contact
- `src/admin`: login, tabs (products, categories, gold rates, reviews, settings, inbox)
- `src/store.jsx`: the one live connection to Firestore. Everything reads from it, which is why changes appear on every open page without a refresh.
- `src/lib.js`: helpers, default shop details, SEO helper

## Before launch
- Logo: files are in `public` (`logo.webp` hero, `logo-mark.png` navbar and footer, `favicon.png`, `apple-touch-icon.png`, `og-image.jpg` for link previews). To change the logo, replace them and update the sizes in `src/lib.js`
- Change `https://ayeshagoldsmith.vercel.app/` to the real domain in `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt` and `SITE` in `src/lib.js`
- Put the same phone, address and hours in the JSON-LD block in `index.html`
- Add each category page to `public/sitemap.xml`
- Photos: paste an image link, or fill the two Cloudinary values in `.env` to upload from the phone

Deploy on Vercel or Netlify (rewrite files included). Add the `.env` values in the host's settings.
