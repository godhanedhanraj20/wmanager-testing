# Release Notes: Phase 2

## Highlights
Phase 2 transforms the Wardrobe Manager from a brittle, string-matching prototype into a deterministic, mathematically-scored recommendation engine. We have overhauled the data ingestion flow, completely eliminating free-text typos, and consolidated our deployment architecture to a single source of truth.

## New Features
*   **State-Driven UI (`/add_v2`)**: Users now add clothing via a guided, multi-step Inline Keyboard flow, drastically reducing cognitive load and data entry errors.
*   **Color Harmony Scoring**: Outfits are now scored using the CIEDE2000 algorithm running against standard Hex color codes.
*   **Wear History Penalty**: The recommendation engine now queries an immutable `WearHistory` log to exponentially penalize recently worn combinations, forcing fair rotation of the wardrobe.
*   **Automated Scheduling**: A new `/cron/daily-reco` endpoint safely orchestrates daily recommendations for all opted-in users via background Heroku Scheduler triggers.

## Architectural Improvements
*   **Heroku Standardization**: All references to mixed deployments (Vercel serverless, custom Docker containers) have been purged. The application runs as a single Heroku `web` dyno.
*   **Additive Schema Evolution**: Core MongoDB interfaces (`IWardrobeItem`) were additively expanded to support Hex codes without breaking Phase 1 documents.
*   **Decoupled Engine**: The logic for generating candidate combinations is now strictly separated from the logic that scores them, allowing for infinite future filters (e.g., Weather).

## Breaking Changes
*   The legacy `/add` command (Phase 1) is formally deprecated and superseded by `/add_v2`.
*   Deployment strategies utilizing Docker or Vercel are no longer supported or documented.

## Migration Notes
*   If migrating from Phase 1, ensure `MONGODB_URI` and `CRON_SECRET` are correctly configured in Heroku Config Vars before deploying.
*   The schema is backward compatible. Phase 1 items missing a `colorHex` will default to `#FFFFFF` during pipeline generation until updated.

## Known Limitations & Technical Debt
*   **APP_URL Auto-Registration**: The `README.md` documents automatic webhook registration using the `APP_URL` variable. The current implementation in `src/server.ts` does not yet perform this logic. Manual webhook configuration via cURL/browser is currently required.
*   **In-Memory Generation**: The Cartesian candidate generation holds all combinations in memory. Users with >500 items may experience slow response times.
*   **Automated Test Suite**: Not currently implemented as part of Phase 2. Validation for this release relied on architecture review, static analysis, TypeScript compilation, manual integration verification, and documentation audits.

## Recommended Next Steps (Phase 3)
*   Resolve the manual Webhook registration technical debt.
*   Implement a robust Automated Test Suite using the native `node:test` runner.
*   Implement BullMQ/Redis for outbound Telegram messages to handle broadcast rate limits safely at scale.
