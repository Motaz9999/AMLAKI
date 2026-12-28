---
name: frontend-ui-system
description: Use for every new AMLAKI frontend page, route, dashboard, form, component or UI state, and when redesigning, styling or reviewing existing UI. Apply the approved landing page’s visual language, responsive patterns, shared components and UI-first architecture.
---

# AMLAKI frontend UI system

Work in `amlaki-platform/frontend/`. All paths below are relative to that directory.

## Start every page here

Use the implemented landing page in `src/pages/Home.tsx` as the visual reference. Before editing, inspect `src/styles/index.css`, the closest existing view and the shared components it uses. Reuse working components and tokens. Keep the visual system consistent while choosing a layout suited to the task.

| Page type | Reference in the frontend | Apply |
| --- | --- | --- |
| Public marketing | `src/pages/Home.tsx`, `src/components/features/LandingNav.tsx` and `LandingSections.tsx` | Sticky navigation, mobile Sheet, concise headline, clear primary action, architectural imagery and relevant product examples. Use tabs for distinct perspectives and accordions for optional details. |
| Dashboards and records | `src/components/features/PortfolioPreview.tsx` and `RentalSamples.tsx` | Clear metric labels, readable charts, compact rows and property context. Build real routes in the authenticated shell. Treat the preview as a presentation example only. |
| Account and operational views | `src/components/features/Layouts.tsx`, `src/pages/Profile.tsx` and `Notifications.tsx` | Keep navigation stable. Lead with a page title and the main task. Group settings with dividers, keep filters near results and show feedback beside the affected action. |
| Authentication and recovery | `src/pages/Auth.tsx` and `src/components/ui/shared.tsx` | Use a focused single-column form with visible labels, validation, a primary submit action and a clear way back. |

Keep promotional heroes, feature grids, sales CTAs and marketing footers on public marketing pages. Preserve the current interactive landing preview unless a task explicitly changes it. Avoid copying its illustrative controls into working screens without implementing their behavior.

## Stack and file ownership

Use React with strict TypeScript and Vite. Style components with Tailwind CSS and build accessible primitives with shadcn/ui. Check for existing components before adding new ones. Use the `@/` alias for `src/` and the shadcn/ui configuration in `components.json`. Use React Hook Form and shared validation rules. Run `npm ci` to install the locked dependencies and `npm run dev` to start Vite.

| Location | Responsibility |
| --- | --- |
| `src/components/ui/` | Reusable primitives, including shadcn/ui components, form controls, dialogs and skeletons |
| `src/components/features/` | Reusable feature sections, navigation and layout wrappers |
| `src/pages/` | Route views that compose feature sections and primitives |
| `src/main.tsx` | React Router routes, providers and lazy route views |
| `src/stores/` | Zustand session and theme state |
| `src/lib/` | Shared utilities and validation rules |
| `src/styles/index.css` | Tailwind CSS v4, semantic tokens, fonts and motion overrides |
| `src/mocks/` | All mock records, fixtures and sample data |
| `src/services/` | Strict TypeScript request and response interfaces and simulated asynchronous API functions |

- Use React Router with separate public/auth and authenticated layout wrappers. Render child routes through an outlet and guard authenticated routes by session and role.
- Allow only `admin`, `owner` and `tenant` account roles. Exclude staff from auth, mock accounts, role selectors, routes and role views.
- Use Zustand for theme, mock auth session and shared UI state. Use TanStack Query for fetching, caching, mutations and invalidation. Keep query data out of Zustand.
- There is no backend yet. Have query functions call typed async services that read fixtures. Keep mock arrays out of JSX and fixture imports out of views. Preserve the service contracts when replacing mocks with real API calls.
- For every view and data component, design loading skeletons, populated content, helpful empty states and recoverable errors. Show validation feedback next to the relevant fields, associate errors with inputs and preserve entered values.

## Workspace rules

- All administrators share the same platform-wide owner directory, subscriptions and permissions. An owner created by any administrator or through signup is visible to every administrator. Never scope owners by the administrator who created them.
- Limit the SaaS admin dashboard and account management to owners, administrators and subscriptions. Exclude tenants and rental data, including property and unit counts. Enforce scope in services as well as navigation.
- Show the first letter of the saved email as the profile image for every role. Omit profile photo uploads.
- Within a property, collect only the unit number. Derive rent and occupancy from the active lease.
- Collect monthly rent on the lease and omit lease attachments. Issue rent invoices automatically on the lease start date and each following calendar month's first day through the lease end. Stop after termination, preserve issued bills and payments, and exclude future bills and manual creation.
- Keep maintenance requests, progress updates and repair history together. Exclude tenant assignments and separate task views.

## Theme and visual system

Use the shadcn/ui Zinc palette and shared semantic Tailwind CSS variables. Default to light before first paint. Honor an explicit dark preference using the same `amlaki-theme` localStorage key in Zustand persist and the startup script in `index.html`. Provide a keyboard-accessible toggle.

| Token | Light | Dark |
| --- | --- | --- |
| Background, card, popover | `#FFFFFF` | `#09090B` |
| Foreground | `#09090B` | `#FAFAFA` |
| Muted, secondary, accent | `#F4F4F5` | `#27272A` |
| Border, input | `#E4E4E7` | `#27272A` |
| Primary | `#18181B` | `#FAFAFA` |
| Primary foreground | `#FAFAFA` | `#18181B` |
| Muted foreground | `#52525B` | `#A1A1AA` |
| Focus ring | `#71717A` | `#A1A1AA` |
| Destructive | `#B91C1C` | `#FCA5A5` |

- Use Manrope (`font-display`) for headings and DM Sans (`font-sans`) for text and controls. Default to one clear H1, `text-3xl` for app titles, `text-lg` for group headings and `text-sm` or `text-base` for content. Reserve large editorial headlines for marketing. Use `tabular-nums` for comparable figures and label currencies and dates.
- Use the shared `.wrap` or the existing shell. Follow the 4px spacing scale, typically 20px phone gutters, 32px tablet gutters, 16–24px group gaps and 20–24px panel padding. Use generous whitespace on marketing pages and tighter spacing for workflows.
- Use semantic classes such as `bg-background`, `bg-muted`, `text-foreground` and `text-muted-foreground`. Reuse `.panel`, `.sub`, `.text-link` and the shared button variants. Keep 1px borders, modest radii and restrained shadows. Prefer dividers for related content. Avoid decorative gradients, glows, nested card clutter and floating ornaments.
- Use a single prominent primary action per task. Use outline or ghost variants for secondary actions and consistent Lucide icons. Write short, concrete labels in the language of owners and tenants.
- Use neutral architectural photography where it clarifies a property or introduces the product. Preserve the focal point at each breakpoint, give text its own readable space on phones and provide appropriate alt text. Keep sample records consistent across views and identify demos. Never present sample metrics as real customer results.

Check contrast in both themes. Provide visible keyboard focus, accessible names, meaningful labels and text cues for status. Preserve keyboard navigation, Escape dismissal and focus return for overlays.

## Mobile-first layout and motion

- Start at phone width. Keep mobile touch targets at least 44px high. Stack primary actions when space is limited. Use a Sheet for collapsed navigation, and keep essential data and actions accessible when simplifying wide tables. Verify each page, navbar, modal and dropdown on phones, tablets and desktops. Keep actions reachable by touch, menus inside the viewport and long dialogs scrollable. Avoid page-level horizontal overflow.
- Prefer CSS hover and focus feedback. Limit Framer Motion to short functional transitions or a single subtle marketing hero fade, typically 140–200ms. Keep headings, charts, cards and lists still. Avoid scroll reveals, staggered entrances and decorative animation.
- Honor `prefers-reduced-motion` in Framer Motion and CSS. Show content immediately and support touch and keyboard independently of hover.

## Definition of done

After frontend changes, run TypeScript type-checking and `npm run build` from `amlaki-platform/frontend/`. Use `npm run typecheck` when defined, otherwise use the local compiler with `npx tsc -b` for project references or `npx tsc --noEmit` for a single project. Fix errors and rerun both checks until they pass with zero errors. Report any blocked checks explicitly.

Run `npm run test:e2e` for the Playwright flows in `tests/` when changing shared views. Use `npx playwright install chromium --only-shell` if the browser is missing. Keep mock auth local to the browser and use sample credentials only.

Audit new and changed pages in a browser at 375px, 768px and 1280px. Check hierarchy, alignment, readable contrast, touch target size and zero horizontal page overflow. Exercise the main action, keyboard focus, overlays, both themes, persistence, reduced motion and applicable data and form states. Fix issues and rerun affected checks. Extend Playwright coverage for new user flows.
