# AMLAKI design review · 01

Open [phone motion](phone-motion.mp4) for the 12-second demonstration. Compare the [three phone views](phone-screens.png), [full phone dashboard](phone-dashboard.png) and [desktop dashboard](dashboard.png). These local renders use Lato. The editable Figma design uses Inter. All names, portfolio totals, the reporting date and JOD amounts are illustrative.

## Open the editable draft

1. In Figma Design desktop, open a blank design file. Use **Plugins → Development → Import plugin from manifest…** and select [figma/manifest.json](figma/manifest.json). On Windows you can navigate to this workspace through the Linux entry in File Explorer.
2. Run **AMLAKI · Portfolio design review** once. It uses a blank page or creates a new one if the current page has content. Repeating the run creates additional styles and variables. It requires no account tokens, external assets or network requests.
3. Select the **390 · Start** flow in Present. Open the saved prototype link on a phone and fit it to the screen. Use **820 · Start** and **1440 · Start** for tablet and desktop comparisons.

If your Figma environment requires an assigned plugin ID, use Development → New plugin to create a local Design plugin and copy its generated ID into the supplied manifest in place of the local development identifier. See [Figma’s manifest reference](https://developers.figma.com/docs/plugins/manifest/).

## Review path

- Home → Get started → Sign in with empty fields → Required. Tap a field for the filled demo state, toggle password visibility, then sign in. The prototype uses predefined values. It does not collect credentials.
- Home → View dashboard bypasses sign-in. Review the four totals, overdue installment, eight-month collections, occupancy and five leases. On phones use the menu for navigation and sign-out.
- Search opens a sample match. Tap the query for a no-results example. Clear restores the list. View all opens the sample section. The bell opens notifications. The plus opens a draft dialog.
- The original placeholder destinations share a preview notice. Recovery and creation are illustrative. The broader role-specific workflows in the [audit](../docs/ui-reference-audit.md) still need design work.

## Motion and interaction

The [Arabic Odoo homepage](https://www.odoo.com/ar) informed the emphasized headline, progressive reveals and visual demonstration. Use each effect once on entry. Keep settled financial data still while reading. Use a text label alongside color for payment status.

| Element | Timing | Phone behavior |
| --- | --- | --- |
| Headline and accent | 320 ms ease out | Short rise and underline expansion |
| Content, summaries and rows | 320 ms entrance | Grouped reveal, no hover dependency |
| Charts | 45 ms stagger in the video | Bars rise from their baseline |
| Buttons | 160 ms hover, 120 ms press variants | Tap navigates directly |
| Screen changes | 240 ms Smart Animate | Links, drawer views and dialog states |
| Reduced motion review | Still frames | Open Home, Login or Dashboard directly for a static review |

The video illustrates staggered timing, tap markers and scrolling. Figma uses grouped entrance transitions and manual scrolling. Continuous viewport-based reveals, operating-system motion preferences and live search are implementation requirements after approval. The plugin creates fixed breakpoints with Auto Layout controls and positioned groups for composed screens. It has been exercised against a simulated document API. Verify actual fonts, transitions, scroll behavior and touch targets in Figma before approval.
