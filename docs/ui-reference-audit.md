# AMLAKI · UI reference audit

Phase 1 • Source inspection • No Figma frames or implementation approved

## Evidence and scope

The functional reference is `feature/simple-ui` at `108dffe`. Its entire preview is in `ui-simple/` with three HTML documents, inline JavaScript, one shared stylesheet and a README. The README's server command points to a different folder. The separate luxury branch has its own generator and additional routes. It is a different design.

The product baseline comes from the project report on `main` at `6ceda7f` (chapters 3–6), the ten-page graduation specification, all three draw.io diagrams and the platform README. The report's CT-10 identifies the working preview controls. CT-01–09, ST-01–08 and AT-01–06 describe planned behavior. This inventory distinguishes those two scopes.

## Reference interaction map

| Source | Entry or control | Observed behavior |
| --- | --- | --- |
| index.html | Header and footer logos | Return to the landing page. Sticky header links scroll to Features, How it works and Contact. Contact ends at a sign-in panel. There is no contact form. |
| Landing hero | Sign in, Get started, final sign-in action | Each opens login.html. View dashboard bypasses login and opens dashboard.html directly. |
| Landing content | Three summary figures, dashboard illustration, six feature cards, three numbered steps | Informational. The illustration contains three metrics, eight bars and two sample rows. Cards cover properties and units, owners and clients, rental and sale contracts, installments, payments and access. Steps cover adding properties, creating contracts and collecting payments. |
| login.html | Both logos, username and password, eye button | Logos return home. Fields use browser autocomplete. Eye toggles masking without submitting. Remember me starts checked and toggles visually. Its value has no effect on storage. Forgot password links to #. |
| Sign-in submit | Click or Enter | Reject a blank trimmed username or empty password with a shared alert. Password whitespace passes. The alert stays visible while editing. Any accepted pair opens the dashboard. Only the trimmed username is saved in session storage under pms-user. Storage failure does not block navigation. |
| dashboard.html | Direct visit or login | Display stored name or TestUser, first two characters uppercased as avatar, personalized heading and Administrator caption. Brand goes home, Dashboard loads itself, sign-out goes to login without clearing the session. Home breadcrumb is static. |
| Sidebar | Properties, Owners, Clients, Sale Contracts, Rental Contracts, Rental Payments, Users, About | All eight links point to #. Contracts and System are group labels. Mobile menu toggles the sidebar. Clicking outside closes it. |
| Top bar and panels | Search, bell, New contract, both View all links | Every keystroke filters recent contract rows by case-insensitive substring across the entire row, including dates and status. Clearing restores all rows. Zero results leave a blank body. Bell has a dot and no handler. The three links point to #. |
| Dashboard summaries | Four counters and trends | 5,021 properties, 1,893 active rentals, 3,381 active clients, 127 installments due within seven days. Values count up over 1.1 seconds. |
| Dashboard records | Five recent contracts and five installments | Contract ID, client with initials, property, start, end, Active/Upcoming/Completed. Installments show initials, name, due date, amount and Due soon/Overdue. Rows have no detail action. |
| Dashboard charts | Collections and occupancy | Eight bars from January to August, no currency or exact values. Residential 86%, commercial 71%, villas 64%, land 38%. Static, with animated bar entry. |

There is one submitted form and no modal in the reference. The mobile sidebar is the only overlay. Landing and dashboard sections reveal on scroll. Hover feedback appears on buttons, links, feature cards, menu items and table rows. Inputs have focus styling.

### Responsive behavior to check in Figma

| Source breakpoint | Existing layout | Proposed review check |
| --- | --- | --- |
| Above 1100 px | Four metrics, two panel columns, sticky sidebar and top bar, split sign-in | At 1440 px check long names, all six table fields and alignment of monetary values. |
| 1100 px and below | Two metric columns, stacked dashboard panels | Check tablet widths on both sides of the sidebar breakpoint. |
| 900 px and below | Single-column hero, features and steps. Sign-in aside disappears. Landing links and dashboard search disappear. Sidebar becomes a drawer. | Keep anchor navigation and search reachable. Provide visible close, Escape, focus return and an outside-tap target. |
| 560 px and below | One metric column, horizontal table scrolling | At 390 and 320 px verify wrapped actions, full dates and amounts, readable record labels and no page overflow. |

## Product coverage beyond the preview

| Requirements | Screens and flow for design review | Essential alternate states |
| --- | --- | --- |
| FR-ADM-01/02 | Platform overview, plans and limits, plan editor, owner applications and account details, subscription payments | Pending approval, active, inactive, suspended, plan deactivation. Restrict platform analytics to aggregates. |
| FR-OWN-01 | Owner registration and approval, plan selection and upgrade, owner dashboard, property list and details, property and unit forms | Empty portfolio, quota reached, expired plan, vacant, occupied, under maintenance, deactivation blocked by active lease. |
| FR-OWN-02 | Tenant directory and account creation, lease list and details, tenant and unit picker, terms, signed PDF, invoice schedule, activation and termination | Occupied unit conflict, invalid dates, failed upload, review before activation, retained lease history. |
| FR-OWN-03 and FR-TEN-02 | Invoice list and detail, cash entry, transfer receipt upload and review, simulated online payment, owner confirmation | Pending, overdue, submitted for review, paid. Keep receipt submission distinct from payment confirmation. |
| FR-TEN-01 | Mobile tenant home, own unit and landlord details, active and past leases, PDF download, invoice history | No active lease, unavailable attachment, restricted access. |
| FR-TEN-03, FR-OWN-04 and FR-MNT-01 | Tenant photo capture or upload, issue category, priority and description, shared ticket list and detail, owner progress and resolution, private cost entry, cancellation confirmation | New → In progress → Completed. Either party can cancel before completion. Cancelled is terminal and retained. No expense on cancelled work. |
| Financial reporting and FR-SYS-01 | Owner income, expense and net operating income report, notifications for overdue invoices, leases expiring within 30 days and ticket changes | Count confirmed rent less completed repair expenses. Include no activity, unread, read and failed refresh. |

### Decisions to review

- Preserve the direct dashboard preview with clearly labeled sample data. Use an owner identity for rental records. The administrator sees plans, owner accounts and aggregates. The preview mixes these roles.
- Retain the original navigation inventory for comparison. Map clients to tenants, rental contracts to leases and installments to rent invoices. Sale contracts have no corresponding entity or workflow in the report. Keep sales marked as unconfirmed. About and password recovery also lack source screens.
- Use the three roles in the report, architecture, EER and SQL. The PDF includes both direct maintenance and staff assignment. Chapter 6 places staff payouts and vendor work in future scope.
- Keep username entry for demo parity. The user schema uses email. Do not persist passwords. Make demo persistence and sign-out behavior explicit before implementing them.
- The sample installments have identical due dates with conflicting overdue labels. Derive status from a single demo date and unpaid balance. Currency is unspecified. Label mock amounts consistently. Treat landing figures and accuracy claims as unverified.

## Handoff constraints

The checked-out React/Vite and .NET 8 directories are scaffolds. Docker Compose anticipates PostgreSQL 16 and an API. The local origin/main reference at fd97df8 adds initial user and role SQL and pgAdmin. No running API is required for the design.

The schema has 13 entities. User branches into admin, owner and tenant. Owners have tenants and properties. Properties contain units. A lease joins a tenant to a unit and owns rent invoices and maintenance tickets. Invoice payments belong to rent invoices. Subscription plans feed owner subscriptions with separate subscription payments. Keep these two payment streams distinct. The diagrams omit some required data such as plan quotas, contract and receipt files, cancellation details and repair costs. Track those as provisional mock fields.

After approval, keep domain fixtures behind services, isolate demo sessions and role-scoped state from view components, and use the existing portals, routes, context, common components, layout and styles directories. Verify that a single lease activation updates unit occupancy and invoices together, and that payment and maintenance changes agree across the two portals.

For the Figma review, check reusable Auto Layout instances for navigation, actions, fields, checkboxes, cards, badges, tables, alerts, drawers, dialogs, charts and uploads. Cover default, hover, focus, pressed or selected, disabled, loading, error, empty and recovery states where applicable. Include keyboard paths, reduced motion, visible status text, 44 px touch targets and contrast checks. These are review criteria pending design work.
