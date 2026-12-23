# loyainiti-FE

Frontend for loyainiti:

- **`web/`** — Vite + React + TypeScript. Browser app for both customers and business owners.
- **`design-system/`** — Canonical CSS tokens, SVG assets, and HTML component previews. `web/` keeps its own copy.

## Setup

```bash
# Web
cd web
npm install
cp .env.example .env
npm run dev                # http://localhost:5173
```

The browser only ever calls `/api` on its own address. In development, Vite forwards those requests to `http://localhost:3000`, so start the backend first.

## Deployment

Hosted on Vercel with `web` as the root directory. `web/vercel.json` forwards `/api` to the backend. Set these environment variables in Vercel:

- `BACKEND_URL`: the backend address, without a trailing slash. Never give it a `VITE_` prefix, which would publish it in the bundle.
- `PROXY_SECRET`: sent to the backend with every API request. Use the same value there, and never give it a `VITE_` prefix.
- `VITE_R2_PUBLIC_BASE_URL`: the public address of uploaded images.

## Stack

| Concern | Web |
| --- | --- |
| Framework | Vite 5 + React 18 + TS strict |
| Routing | React Router 6 |
| Data | TanStack Query 5 |
| Auth | `better-auth/react` (session cookies) |
| Styling | CSS Modules + `tokens.css` |
| Forms | `react-hook-form` + `zod` |
| Icons | `lucide-react` |
| Charts | `recharts` |
| QR scan | manual entry (camera follow-up) |

## Web app walkthrough

Screenshots below are from the **web** app running against the backend with seeded
demo data. Role-based routing decides what each account sees: a customer sees the
customer pages; a `business_owner` / `staff` user sees the business console (plus the
customer pages for any shop they're a member of).

### Authentication

Email + password auth backed by session cookies (`better-auth`). The sign-in screen
links to customer sign-up; business accounts are created by an administrator, who invites the owner by email. Sign-up collects country + city so the explorer
can surface local shops first; passwords require 8+ characters with a letter and a number.

| Sign in | Create account |
| --- | --- |
| ![Sign in](docs/screenshots/sign-in.png) | ![Sign up](docs/screenshots/sign-up.png) |

### Customer experience

**Explore** — the public landing page. A hero, a *Browse by category* grid (10 main
categories, each showing how many shop types it holds), and *All shops on the network*
with a country filter, text search, and an interactive map. Logged-in customers can
favourite any shop straight from the grid.

![Explore](docs/screenshots/explore.png)

**Category** — drilling into a category (e.g. *Food & Drink*) shows a chip row of
sub-types (Cafe, Coffee Shop, Restaurant…) that filters the shop cards. Each card shows
the shop's logo, categories, description, and rating.

![Category](docs/screenshots/category.png)

**Shop view** — a public shop page: cover image, logo, categories, description, address,
weekly opening hours, and a live location map. Customers can favourite the shop and see
its menu and reward path.

![Shop](docs/screenshots/shop.png)

**My QR** — the customer's loyalty card. Any shop in the network scans this QR (or types
the 12-character fallback code) to record a visit and advance rewards. Also shows the
account name, email, and `user_id`.

![My QR](docs/screenshots/my-qr.png)

**Visits & rewards** — a history of every visit plus *Rewards in progress*: a stamp card
per shop showing collected vs. required stamps and the reward you're working toward.

![Visits](docs/screenshots/visits.png)

**Favorites** — every shop you've saved, as cards with a filled heart. Tap the heart to
remove.

![Favorites](docs/screenshots/favorites.png)

**Profile** — edit your public regular profile: avatar, display name, short bio (shops
see this when they look you up), and country/city. Also surfaces account details.

![Profile](docs/screenshots/profile.png)

### Business experience

**Stats dashboard** — headline KPIs (visits, unique customers, new members, redemptions,
average visits per customer) over a selectable date range, a *Visits over time* chart, and
a *Top customers* leaderboard. Weekly / monthly activity can be exported to Excel.

![Stats dashboard](docs/screenshots/stats.png)

**Scan** — record a visit by typing or pasting the customer's QR code id. The panel then shows that customer's reward progress.

![Scan](docs/screenshots/scan.png)

**Menus & Rewards** — curate what customers see: a **public menu** (categories + items
with prices and images), an optional **member menu** for loyalty members, and the
**loyalty programme** itself (name, visits required, reward, optional deadline).

![Menus and rewards](docs/screenshots/menus.png)

**Business profile** — manage the shop's public identity: name, description, address,
logo + cover image, category selection, per-day opening hours, photo gallery, and a
publish toggle that controls visibility in the explorer.

![Business profile](docs/screenshots/business-profile.png)

---

See [`design-system/README.md`](./design-system/README.md) for visual identity, fonts, and component previews.
