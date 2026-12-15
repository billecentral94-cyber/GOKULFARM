<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (GOKUL FARMS)
- Full architecture, data model, sitemap and phase plan live in `docs/architecture.md`; phase checklist in `roadmap.md`. Why: single source for the 9-phase build.
- Public site sections are components in `src/components/site/`; pages in `src/routes/` only compose them. Why: modular, pages stay thin.
- Business rules are pure functions in `src/lib/*.ts` with a test in `src/test/`. Why: same rule reused by UI and server.
- Unconfirmed business content (prices, varieties, testimonials, contact) stays empty in `src/content/site.ts` and renders an honest empty state; never hard-code invented values. Why: owner rule.
- Logistics providers (Porter etc.) sit behind one provider interface with manual fallback; no provider-specific code in order/shipment modules. Why: avoid coupling to Porter.
- Any example numbers shown to visitors carry a visible "Example only" label. Why: no mock data presented as real.
- Delivery regions (cities, zones, PIN codes, estimates) come from `src/content/delivery.ts` now and the database from Phase 2; never name a city in components or page logic. Why: brand must expand beyond the first market.
- Order journey fields render only recorded values, blank otherwise. Why: no fake tracking.
- The home hero sculpture is a framework-free WebGL2 engine in `src/components/site/sculpture/`; `LivingGrapeSculptureHero` only creates, feeds and destroys it. Why: animation must stay out of React's render cycle.
- `sculpture/logo.ts` redraws the wordmark for the particle morph and must mirror `Wordmark.tsx`. Why: the morph must show the real logo, undistorted.
- Dark green panels use the `surface-deep` / `surface-green` utilities, not `bg-primary*`. Why: `--primary` turns light in the dark theme.
