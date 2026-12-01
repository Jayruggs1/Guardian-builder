# Lightforge

Local Windows desktop workbench for Destiny 2. Version 0.4.0 is a preview with explicit evidence labels; it is not the complete advanced product described in the project brief.

## Install
Download the x64 NSIS installer from [Releases](https://github.com/Jayruggs1/Guardian-builder/releases). Run it to install Lightforge, desktop and Start menu shortcuts, and the uninstaller. The portable executable requires no installation. Node.js and Git are not required by end users. No signing certificate is configured, so Windows SmartScreen may warn about an unrecognized publisher.

## Working features
- Official manifest ingestion, version checks, equipment hashes, valid socket pools, stats, acquisition text, subclasses, plug definitions, activities, armor set pieces and official bonuses.
- Bundled definitions for first-run offline use. Background refresh with recoverable cache; saved builds are not deleted by sync.
- Named build editing, duplication, import/export, locks, eight equipment slots, subclass socket selection, armor socket selection, mod energy checks, class/exotic/perk validation.
- Deterministic equipment alternatives with owned-only/preferred constraints, stat-priority instance selection, and optional ability/mod socket filling. Purpose-specific weapon-perk suggestions preserve socket columns and explain role evidence.
- Versioned text-guarded mechanical rules, conditional feedback paths, elemental associations and supported trigger relationships. Actual armor set activation thresholds.
- SQLite local workspace; workspace backup/restore; migration of the original 0.2 browser build/wishlist.
- Wishlist target sockets, tiers, archetypes, priorities, acquired status, source grouping and missing-build-component planning.
- Public Bungie OAuth in the system browser with callback state validation, encrypted credentials/tokens, memberships, characters, real inventory/socket/stat ingestion.
- Vault duplicate review, saved-instance and user protection. No dismantling or in-game mutations.
- Build/item comparison, role-fit lists, data coverage/freshness, and deterministic simulation from user-supplied measured inputs.
- Application update checks, opt-in download and installation from GitHub Releases.

## Bungie configuration
Core bundled encyclopedia and local builds work without credentials. For personal inventory:
1. Register an application at https://www.bungie.net/en/Application with OAuth Client Type **Public** and the read permissions you require.
2. Register an HTTPS redirect URL you control. Lightforge uses a manual callback handoff; no hosted token service or secret is needed.
3. Enter the associated API key, public client ID and exact registered redirect URL in Settings. They are encrypted locally using Electron safeStorage (Windows DPAPI).
4. Select **Sign in in browser**, authorize in your default browser, and paste the entire resulting redirect URL into Lightforge.
5. Complete sign-in, load accounts, then select a membership and character.
Public clients do not receive refresh tokens. Sign in again when access expires. Do not distribute a confidential client secret in this application. The redirect page must not log or expose authorization URLs to third parties.

## Data and evidence
Official definitions/artwork are from Bungie. No third-party proprietary dataset is included. Sources:
- https://github.com/Bungie-net/api
- https://github.com/Bungie-net/api/wiki/OAuth-Documentation
- https://github.com/Bungie-net/api/issues/1981
- https://www.bungie.net/7/en-us/News/Article/destiny_update_9_7_0
Manifest descriptions are official text, not independent measurements. Role-fit rules are heuristics. Generic definitions are not actual armor rolls or final weapon stats. All unknown acquisition availability, hidden multipliers, drop rates and rankings remain unknown.

## Limits
See [LIMITATIONS.md](LIMITATIONS.md). Particularly, the generator proposes equipment, not a proven strongest complete ability/mod build. Encounter loot tables, live rotations, full mechanical-loop optimization, damage databases, artifact budget legality, exotic-subclass rankings and hidden armor roll distributions remain incomplete.

## Develop and release
Node 24 for development, Electron 39.8.10 runtime.
```
npm install
npm run check
npm test
npm run icon
npm run sync:data
npm run smoke
npm run dist
```
Optionally set BUNGIE_API_KEY for the manifest endpoint. The Windows workflow tests live official ingestion, bundles definitions, smoke-tests development and packaged apps, builds x64 NSIS/portable binaries, and publishes a versioned prerelease only on success. Packaging uses --publish never; the workflow publishes explicitly using its scoped GitHub token. Increment package.json before a new release. No private credentials belong in the repository.

Local data is under Electron's per-user Lightforge application-data directory. Back up from Settings. The SQLite database uses WAL transactions; game definitions use separate versioned JSON cache files with a previous copy.

## Build for me
The application opens to a goal-driven recommendation screen. Pick your class and choose Healing, Grenade spam, or Melee spam. Solo/team context, harder content, subclass preference and owned-core-exotic constraints change the recommendations.

The recommended card explains the core exotic/subclass interaction, required abilities, gameplay steps, failure conditions, stat priorities, valid weapon-perk targets and official acquisition text. Create this build saves an eight-slot editable loadout with the core exotic locked. Farm missing gear adds prioritized targets to Farm Planner without overwriting existing goals.

The 15 authored directions are curated choices, not a claim of mathematically best damage or healing. Each direction is gated by the current official exotic description, Guardian class, subclass and required socket membership. Weapon roll suggestions keep one option per column. The live audit generates and validates all 36 class/goal/context combinations. Missing optional fragments and unlock requirements are shown explicitly.

Sources use the live official manifest and linked Bungie patch notes. Recommendations are PvE only. Recorded ownership describes definitions/instances you imported or synced; it is not inferred from browsing the catalog.
