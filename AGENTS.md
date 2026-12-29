# Somali Trade House — Brand Assets

## Logo
- `Somali Trade House Main Global Logo.png` — primary brand logo for all implementations (1536x1024 master).

## Icon set (`somali-trade-house-icons/`)
- `png/` — transparent icons, 16px to 1024px (use for in-app/UI sizing)
- `white-bg/` — icons on white background
- `favicon/` — favicon.ico + 16/32/48px PNGs
- `web/` — apple-touch-icon, android-chrome 192/512, site.webmanifest
- `maskable/` — Android adaptive (maskable) icons

## Brand identity (from site.webmanifest)
- Name: Somali Trade House — tagline: "The House of Somali Traders"
- Short name: STH
- Background: `#FFFFFF`
- Display: standalone

## Design tokens (plan section 10 — source of truth)
| Token | Value | Use |
| --- | --- | --- |
| Navy | #001C53 | Sidebar, headings, footer |
| Blue | #0178D7 | Links, primary actions, charts |
| Gold | #DC8E06 | Accents; navy text on gold buttons |
| Surface | #F6F8FC | Page background |

- Fonts: Plus Jakarta Sans (headings), Inter (body), 16px base
- Light + dark themes, mobile-first from 360px, WCAG AA contrast

## Usage
- Copy `favicon/`, `web/`, `maskable/` into the site's `public/` root and wire with standard `<link>` tags (see `somali-trade-house-icons/README.txt`).
- Git repo currently has no commits; assets are untracked.
