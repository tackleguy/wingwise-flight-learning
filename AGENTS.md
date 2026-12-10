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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Pilot account data (ratings, endorsements, hours, focus areas) lives in the Cloud profiles table, read via useAccount() in src/lib/account.ts; local store keeps per-device training progress. Why: accounts sync across devices without rewriting the local progress engine.
- Render the standalone world simulator full-screen through a shared iframe on the home page and legacy world-simulator alias; redirect retired product pages home. Why: only one simulator experience remains accessible.
- Register session replay after crash updates and before camera views; pause the flight model, replay bounded state snapshots, and restore live state and controls on exit. Why: reviewing a flight must not alter the flight model or emit duplicate scoring events.
- Register building collision footprints from the same placed airport boxes and streamed polygons as rendering, and remove them with scenery; sweep airframe samples through an ENU spatial grid during physics steps. Why: visible buildings must be solid without invisible stale obstacles.
- Align aircraft exteriors using their own tyre contact metadata and normalized-origin offsets, with a bounded visual-only wheel clearance correction. Why: runway contact must not be fixed by altering JSBSim altitude.
- Keep paint presets in the aircraft catalog layer and apply them through exterior material shaders; mark representative aircraft variants honestly in the picker. Why: paint changes must preserve controls and aircraft-model limitations must remain visible.
- Validate explicit worldwide spawn coordinates and flight conditions in the shared spawn planner; keep the pre-flight map separate from the flight camera. Why: bad input must not silently relocate aircraft or change a running flight.
- Stream attributed Satlas AI-enhanced imagery over fallback satellite layers without changing terrain or collision data; keep GeoFS as an attributed external companion. Why: generated imagery is not physical truth and third-party simulator ownership remains distinct.
- Use WebMercator tiling for XYZ satellite providers and load global AI imagery from level zero. Why: geographic tiling misplaces imagery and a high minimum level requests unrelated tiles before the visible area loads.
