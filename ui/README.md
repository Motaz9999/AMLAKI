# AMLAKI — UI (Code + Figma)

Two versions of the same design. They share one design system: obsidian black with champagne gold, Cormorant Garamond / El Messiri / Manrope / IBM Plex Sans Arabic.

## 1) Code version — `ui/web`
Static HTML/CSS/JS with no build step. It is Arabic RTL by default with an English toggle, and supports Dark and Light modes.

```powershell
python -m http.server 5210 --directory ui/web
```
Open http://localhost:5210 and use the Owner / Tenant / Staff / Admin switch in the sidebar to change the role.

| Route | Page |
|---|---|
| `#/` | Landing (gold intro, 3D point-cloud skyline, scroll-scrubbed manifesto, horizontal gallery, pricing) |
| `#/login` `#/signup` `#/forgot` `#/reset` | Auth |
| `#/settings` `#/notifications` `#/404` `#/500` `#/403` | Shared |
| `#/owner` `…/properties` `…/properties/new` `…/properties/:id/edit` `…/units` `…/tenants` `…/tenants/:id` `…/leases` `…/invoices` `…/maintenance` `…/finance` | Owner |
| `#/tenant` `…/lease` `…/invoices` `…/maintenance` `…/maintenance/new` | Tenant |
| `#/staff` `#/staff/ticket/:id` | Staff (technician) |
| `#/admin` `#/admin/users` | Admin |
| `#/kit` | UI Kit (living style guide) |

Structure: `css/tokens.css` (variables) → `css/components.css` (UI Kit) → `css/app.css` (Sidebar/Navbar/layouts) → `css/landing.css` → `css/luxe.css` (motion).
Every component (`.btn`, `.badge`, `.field`, `.table`, `.card`, `.kpi`, `.nav-link`…) maps 1:1 to a React component.

## 2) Figma version — `ui/figma-plugin`
A plugin that builds the full file inside Figma automatically:
1. Open **Figma Desktop**, then create a new empty Design file.
2. Menu → **Plugins → Development → Import plugin from manifest…**, then choose `ui/figma-plugin/manifest.json`.
3. **Plugins → Development → AMLAKI Design System Builder**.

It generates:
- **Variables**: collection `AMLAKI Tokens` with **Dark / Light** modes (colors, spacing, radius)
- **Text Styles**
- **Components with Variants**: Button (5 types × 3 sizes), Badge (21 statuses), Input (Default/Focus/Error), Nav item, Sidebar (4 roles), Navbar, KPI card, Avatar, Notifications dropdown
- **Pages**: Cover · Landing · UI Kit · Auth & Shared · Owner (10 screens + a Light-mode copy) · Tenant · Staff · Admin
- **Everything uses Auto Layout**, so handoff converts straight to Flexbox/Grid.

> Figma Auto Layout does not support RTL, so the Figma screens are in English. The Arabic RTL version is in the code.
