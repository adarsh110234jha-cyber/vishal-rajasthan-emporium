# Vishal Rajasthan Emporium

A curved, editorial 7-page luxury clothing e-commerce website inspired by Royal Rajasthani heritage and modern silhouettes — built with **React**, **Vite**, and a **Vanilla CSS variable design system**.

## Highlights

- **Bordeaux Wine & Warm Sand Aesthetic**: Powered by CSS custom properties (`#531B24` Deep Bordeaux, `#6A2931` Wine Crimson, `#E03C28` Heritage Red accent, `#C6B7A2` Secondary Taupe, `#E7D8C3` Soft Sand divider, `#F3ECE2` Light Cream).
- **Typography**: Editorial serif headings (**Playfair Display** / **Cormorant Garamond**) paired with clean sans-serif UI (**Plus Jakarta Sans**).
- **Brand Identity**: Transparent red line-art seated Rajasthani camel emblem used across header, footer, favicon, About page, and loading spinner.
- **Global Shopping Experience**:
  - Dismissible announcement bar (`VISHAL10` promo code)
  - Floating pill header navigation with predictive Search modal (thumbnails + INR prices)
  - Slide-over Cart Drawer with free-shipping progress bar (`₹2,999`), promo codes (`VISHAL10`, `ROYAL15`, `JAIPUR500`), upsells, and Express Guest Checkout (UPI, Card, Net Banking, COD)
  - Wishlist drawer, Patron Account modal, and floating WhatsApp Concierge button
  - Product Detail Modal with multi-angle hover zoom, swatches, interactive Size Guide (`cm` / `in`), reviews, and inline Bespoke Customization toggle

## The 7 Pages

1. **Home (`/`)** — Curved split hero with SVG wave dividers and interactive `+` lookbook hotspots, **Explore Curated Shapes** pill strip, 4-column **Featured Drops** grid (hover-to-flip, color swatch image swap, quick size pills), scroll-triggered **Shop the Look** pill, and inline **Bespoke Lab / Customization Studio** (fit, monogram badge preview, sleeve/hem `±2cm`, fabric).
2. **Menswear (`/menswear`)** — Curved editorial banner, sub-category pills, collapsible INR filter sidebar, sorting, and Quick Customize trigger.
3. **Womenswear (`/womenswear`)** — Tailored filtering, sub-categories, and paired **Shop the Look: Evening Velvet & Pearl Silk** strip.
4. **Kids (`/kids`)** — `All Kids` | `Boys` | `Girls` tab switcher, age filters (`2–3Y`–`13–14Y`), pure-cotton & easy-care tags, and custom boutique flat-lay illustrations.
5. **About Us (`/about`)** — Brand heritage narrative, Founder's Note, Mission & Vision cards, Craftsmanship standards, timeline milestones, Atelier gallery, custom story blocks, and flagship location map.
6. **Legal, Terms & Conditions (`/legal`)** — Sticky two-column TOC covering Terms, Privacy, Shipping & Delivery, 7-Day Return & Size Exchanges, Custom/Monogrammed Item Disclaimer, and Cookies.
7. **Admin Studio & No-Code Site Builder (`/admin`)** — Demo login (`admin@vishalrajasthan.in` / `royal2026`), KPIs & revenue trend chart, full product catalog CRUD, orders & bespoke queue, promo/announcement editor, concierge log, plus a full **No-Code Site Builder** backed by global `siteConfig` (`localStorage`):
   - **Location & Contact Manager** (address, phone, WhatsApp number, maps embed, hours, socials)
   - **Navigation & Category Manager** (rename, add, reorder, hide, delete, thumbnail uploads)
   - **Frontstore Text & Section Editor** (edit every line, toggle/reorder Home sections)
   - **Full About Us Page Builder** (founder note, mission/vision, timeline, gallery, custom blocks)
   - **Custom Color Palette & Branding Studio** (9 color pickers + hex inputs, Save My Custom Palette, live logo/favicon uploaders)
   - **Save & Publish**, **Live Draft Preview**, and **JSON Export / Import Backup**

## Getting Started Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 19** + **React Router**
- **Vite**
- **Vanilla CSS** (CSS Custom Properties, responsive mobile-first layout)
- **Lucide React** icons
- `localStorage` persistence for cart, wishlist, catalog edits, orders, promos, and `siteConfig`

---

Crafted with care for **Vishal Rajasthan Emporium**.
