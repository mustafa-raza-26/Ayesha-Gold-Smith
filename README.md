# Ayesha Gold Smith

React (Vite) + Firebase + Tailwind CSS + GSAP. Plain JavaScript only. Styling and responsiveness are Tailwind only (no Bootstrap).

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Firebase values.
3. Firebase console:
   - Build > Firestore Database > create database
   - Build > Authentication > Email/Password > enable, then add ONE user (the owner)
   - Firestore > Rules: paste `firestore.rules`, replace the email with the owner's email, publish
4. `npm run dev`, open `/admin`, sign in, then press "Import sample products" and "Import sample reviews" (or add real ones).

Product photos: paste an image link, or create a free Cloudinary account, make an unsigned upload preset and fill the two Cloudinary values in `.env` to upload from the admin panel.

## Pages
`/` home, `/products` and `/products/<category>`, `/rates`, `/contact`, `/admin` (owner only).
Admin tabs: Products, Categories, Gold rates (price per tola, shown on the Rates page and in the marquee), Reviews, Inbox.
In /admin import sample categories first, then products.

## Replace before launch
- Shop details (phone, WhatsApp number, Instagram page link, address, hours, map link) live in ONE place: `src/lib.js` (`config`)
- `public/logo.svg` (real logo), add `public/og-image.jpg` (1200x630 share image)
- Domain `https://www.ayeshagoldsmith.com/` in index.html, robots.txt, sitemap.xml
- The same phone, address and hours in the JSON-LD block in index.html
- Add each category page to public/sitemap.xml

Deploy on Vercel or Netlify (rewrite files included). Add the `.env` values in the host's settings.

## Agentic browsing (Lighthouse category, Chrome 150+)
What the site does for each audit:
- Accessibility for agents: every button, link, input and frame has a name; the mobile menu and carousel use proper ARIA.
- Layout stability: product cards and the rates table reserve space while Firebase data loads.
- llms.txt: `public/llms.txt` (update the domain to the real one).
- WebMCP: the contact form is declared as a tool with `toolname`, `tooldescription` and `toolparamdescription`.
- ard.json: intentionally not included. It is for sites that offer MCP servers or agents; add it only if you really have them.
