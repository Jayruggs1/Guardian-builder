# Lightforge

Choose a build focus, optionally combine it with a second focus, and get a checked direction with gear, abilities, stat priorities, weapon perks and a play loop. Save an editable loadout and track the gear you need.

## Install
Get the Windows x64 installer or portable executable from [Releases](https://github.com/Jayruggs1/Guardian-builder/releases). The installer adds desktop and Start menu shortcuts and an uninstaller. End users do not need Node.js or Git. The unsigned installer may trigger Windows SmartScreen.

Existing installations can update from Settings. Saved builds, notes, farm targets, inventory, protection records and credentials are preserved.

## Four pages
- **Build for me:** class, play context, goal, one recommendation and its play loop. Additional filters and source notes are collapsed. Alternative directions use a selector.
- **My builds:** saved loadouts and gameplay steps. Manual ability, socket and mod changes are under Edit loadout.
- **Farm list:** prioritized acquisition targets, desired weapon rolls and acquired status.
- **Settings:** updates, optional Bungie/inventory connection, backup and restore.

The old dashboard, encyclopedia navigation, simulator, comparison, vault analysis, tier lists and meta tracker have been removed from the interface and renderer. The recommendation and validation engine remains available behind the focused workflow.

## Build focuses
31 grouped choices cover defence and support, ability engines, damage and weapons, elemental effects, and Crucible dueling. All six subclasses are supported. The selector marks choices without a checked plan for the selected class. A secondary focus prioritizes directions supporting both; an unmatched combination is disclosed explicitly. PvP directions stay separate from PvE.

## Data
Official Bungie definitions are bundled for offline browsing and build creation. Sync gear checks the manifest version and refreshes the local cache. Recommendations resolve their exotic, subclass and required abilities against those definitions. Fragment capacity comes from official subclass energy-capacity data. Each weapon recommendation uses its own legal socket pool.

The 60 authored directions are curated choices. They are not measured global power rankings. Current farmability, hidden multipliers, account unlocks and encounter-specific drop tables are not inferred from collectible source text. Source references and limitations are available under Details.

Sources:
- https://github.com/Bungie-net/api
- https://github.com/Bungie-net/api/wiki/OAuth-Documentation
- https://bungie-net.github.io/multi/schema_Destiny-Definitions-Items-DestinyEnergyCapacityEntry.html
- Recipe-specific Bungie patch references are in directions.js.

No third-party proprietary dataset is redistributed. Destiny and its artwork belong to Bungie.

## Optional Bungie inventory
Offline recommendations do not need an account.
1. Register a **Public** OAuth application at https://www.bungie.net/en/Application with an HTTPS redirect URL you control.
2. Open Settings, Use my gear, Bungie connection. Enter the associated API key, client ID and exact redirect URL.
3. Sign in in your system browser and paste the complete redirect URL into Lightforge.
4. Complete sign-in and load your account.

Keys and tokens are encrypted locally using Windows DPAPI through Electron safeStorage. Public clients have no client secret or refresh token; sign in again after expiration. The redirect page must not expose or log authorization URLs. Manual inventory JSON import is also available under Use my gear.

## Develop
Node 24, Electron 39.8.10.
```text
npm install
npm run check
npm test
npm run icon
npm run sync:data
node scripts/verify-directions.cjs
npm run smoke
npm run dist
```

The Windows workflow verifies live ingestion, every supported class/focus plus all 60 build profiles and combined-focus cases, application startup, packaged startup, silent installation, shortcuts and uninstallation before publishing. Packaging and publishing are separate. Increase package.json for each release.

Local builds and goals use SQLite transactions; definitions use a separate recoverable cache. Back up the workspace from Settings.
