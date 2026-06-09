# El Closet de Wendy — BilBildin Store Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully functional, beautifully branded Next.js 15 store for El Closet de Wendy that integrates with BilBildin's Supabase backend, with WhatsApp checkout, talla selection, and animated 2026 aesthetic.

**Architecture:** Single-page Next.js 15 store (App Router) that fetches products and business config from BilBildin's Supabase backend via `NEXT_PUBLIC_BUSINESS_ID`, creates orders through a server-side API route (stock decrement + inventory_movements), and gracefully falls back to demo products when Supabase is not configured. All UI in `app/page.js` + `app/globals.css`, following the LotusBeauty single-file pattern.

**Tech Stack:** Next.js 15 (App Router), React 19, @supabase/supabase-js ^2, CSS (globals.css), Google Fonts (Playfair Display + DM Sans), WhatsApp wa.me API

---

## File Map

| File | Role |
|------|------|
| `package.json` | Next.js 15 + Supabase deps |
| `next.config.mjs` | Standard Next.js config |
| `jsconfig.json` | Path aliases |
| `.env.local.example` | BilBildin env var template |
| `lib/supabase.js` | Browser Supabase client + isConfigured + BUSINESS_ID |
| `app/layout.js` | Metadata, fonts, viewport |
| `app/manifest.js` | PWA manifest |
| `app/globals.css` | Full brand CSS — palette, animations, all components |
| `app/page.js` | Main store — state, Supabase fetch, all UI sections |
| `app/api/orders/route.js` | POST handler — create order + decrement stock |
| `public/logo.jpg` | Brand logo (moved from root) |

---

## Task 1: Project Scaffold

**Files:** `package.json`, `next.config.mjs`, `jsconfig.json`, `.env.local.example`, move `logo.jpg`

- [ ] Write `package.json`
- [ ] Write `next.config.mjs`
- [ ] Write `jsconfig.json`
- [ ] Write `.env.local.example`
- [ ] Copy `logo.jpg` → `public/logo.jpg`
- [ ] Run `npm install`
- [ ] Verify no errors

---

## Task 2: Supabase Client

**Files:** `lib/supabase.js`

- [ ] Write browser Supabase client (anon key)
- [ ] Export `isConfigured` boolean
- [ ] Export `BUSINESS_ID` constant
- [ ] Verify module loads cleanly

---

## Task 3: Layout + Manifest

**Files:** `app/layout.js`, `app/manifest.js`

- [ ] Write layout with Playfair Display + DM Sans fonts
- [ ] Set El Closet de Wendy metadata (title, OG, themeColor #C9506A)
- [ ] Write PWA manifest
- [ ] Verify `npm run dev` starts without errors

---

## Task 4: Brand CSS

**File:** `app/globals.css`

Palette:
- `--rose: #C9506A` (primary CTA)
- `--gold: #B8903C` (logo accent)
- `--cream: #FEFCF8` (background)
- `--blush: #FDF0F4` (alt sections)
- `--dark: #1C1614`

Components to style: body, sparkles, nav (glassmorphism), hero (animated mesh gradient), trust bar, section headers, product grid (bento), product cards, placeholder, badges, product modal, size selector, duo option, cart veil, cart sidebar, checkout overlay, form, payment radio opts, order summary, WhatsApp button, confirmation screen, footer, scroll-fade utility (.sf / .sf.in), skeleton loader, responsive breakpoints (≤768px).

- [ ] Write full CSS
- [ ] Verify no syntax errors (npm run dev)

---

## Task 5: Main Page — Data Layer

**File:** `app/page.js` (top section)

- [ ] Define `DEMO_PRODUCTS` (6 products: Alo ×2, Nike ×2, Lululemon, Coach)
- [ ] Define `DEMO_CONFIG` (name, whatsapp, instagram)
- [ ] Implement `useEffect` → Supabase fetch business + products (falls back to demo)
- [ ] All `useState` variables: products, config, loading, navScrolled, modalProduct, selectedSize, selectedOpt, cart, cartOpen, checkoutOpen, confOpen, orderId, submitting
- [ ] Helper: `fmt(n)` for ₡ colones formatting
- [ ] Helper: `getImg(images)` for base64/URL images
- [ ] Sparkles `useEffect` (rose + gold SVG stars floating up)
- [ ] Nav scroll `useEffect`
- [ ] Scroll reveal `useEffect` (IntersectionObserver on .sf)
- [ ] Body scroll lock `useEffect`

---

## Task 6: Main Page — UI Sections

**File:** `app/page.js` (render section)

- [ ] Sparkles container `<div id="sparkles">`
- [ ] Nav: logo + brand name + cart button with badge
- [ ] Hero: animated bg div, logo in ring, eyebrow, h1, brand list, CTA button, scroll hint
- [ ] Trust bar: 4 items (envíos, original, WhatsApp, SINPE)
- [ ] Products section: section header + bento grid + product cards (featured + regular, with placeholder)
- [ ] Instagram section: eyebrow, handle, follow button
- [ ] Footer: logo, tagline, links, copyright, "Powered by BilBildin"
- [ ] Verify layout renders correctly on dev server

---

## Task 7: Main Page — Cart, Modal, Checkout, Confirmation

**File:** `app/page.js` (overlays)

- [ ] Product modal: overlay + box, image/placeholder, brand, name, price, desc, size selector (pill buttons), duo option (single/2 units), "Añadir al Carrito" button
- [ ] `openModal`, `closeModal`, `addToCart` handlers
- [ ] `getPrice()` helper (single vs duo)
- [ ] Cart sidebar: header, list (image/placeholder + brand/name/talla + price + remove), footer with subtotal + "Proceder al pago"
- [ ] `removeFromCart` handler
- [ ] Checkout overlay: logo, h2, form (name, phone, province/canton, address, payment radios: SINPE/Link/Efectivo, notes), order summary, WhatsApp submit button
- [ ] `submitOrder` handler: POST `/api/orders` → build WhatsApp URL → open → show confirmation
- [ ] Confirmation screen: bloom, order ID, steps, "Seguir comprando"
- [ ] `resetStore` handler

---

## Task 8: Orders API Route

**File:** `app/api/orders/route.js`

- [ ] Accept POST: `{ businessId, customer, items, total }`
- [ ] Create server Supabase client with `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Validate business is `active` (return 403 if not)
- [ ] Insert into `orders` table with all BilBildin-compatible fields
- [ ] For each non-demo item: decrement `products.stock_quantity`, insert `inventory_movements` (type: 'sale')
- [ ] Return `{ orderId, success: true }`
- [ ] Handle errors gracefully (frontend falls back to WhatsApp-only)

---

## Task 9: Git Init + First Run

- [ ] Copy `logo.jpg` to `public/` (if not done in Task 1)
- [ ] Run `npm run dev` — verify store loads at localhost:3000
- [ ] Check hero, products grid, cart open, modal open
- [ ] `git init`
- [ ] Create `.gitignore` (node_modules, .env.local, .next)
- [ ] `git add -A && git commit -m "feat: El Closet de Wendy — BilBildin store v1"`
- [ ] `git remote add origin https://github.com/stevengalocr/elclosetdewendy.git`
- [ ] `git push -u origin main`
