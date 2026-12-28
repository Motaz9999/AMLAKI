---
name: frontend-ui-system
description: Apply AMLAKI’s frontend stack, design tokens, motion and file conventions whenever designing, building, editing or reviewing UI, pages, layouts, navigation, forms, components, styling, themes, animations or responsive behavior in this repository.
---

# AMLAKI frontend UI system

Work in `amlaki-platform/frontend/`. All paths below are relative to that directory.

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
| Destructive | `#B91C1C` | `#FCA5A5` |

Use crisp typography, aligned controls, consistent spacing and subtle 1px borders. Prefer simple sections and dividers. Reserve cards for distinct content groups. Avoid oversized containers, decorative glows and unnecessary gradients. Use this system directly, independent of archived design drafts.

Check contrast in both themes. Provide visible keyboard focus, accessible names, meaningful labels and text cues for status. Preserve keyboard navigation, Escape dismissal and focus return for overlays.

## Mobile-first layout and motion

- Start at phone width. Verify each page, navbar, modal and dropdown on phones, tablets and desktops. Keep actions reachable by touch, menus inside the viewport and long dialogs scrollable. Avoid page-level horizontal overflow.
- Use Framer Motion only for subtle functional transitions between views or dialogs and brief interaction feedback. Keep headings, charts, cards and lists still. Avoid scroll reveals, staggered entrances and decorative animation.
- Honor `prefers-reduced-motion` in Framer Motion and CSS. Show content immediately and support touch and keyboard independently of hover.

## Definition of done

After frontend changes, run TypeScript type-checking and `npm run build` from `amlaki-platform/frontend/`. Use `npm run typecheck` when defined, otherwise use the local compiler with `npx tsc -b` for project references or `npx tsc --noEmit` for a single project. Fix errors and rerun both checks until they pass with zero errors. Report any blocked checks explicitly.

Run `npm run test:e2e` for the Playwright flows in `tests/` when changing shared views. Use `npx playwright install chromium --only-shell` if the browser is missing. Keep mock auth local to the browser and use sample credentials only.

Verify light and dark themes, theme persistence, keyboard and touch interaction, responsive layouts, reduced motion and all applicable data and form states before declaring the UI complete.
