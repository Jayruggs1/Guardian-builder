# Lightforge

Choose how you want to play. Get a build, learn why its parts fit, and work toward its armor and weapons.

## Install
[Download the Windows installer](https://github.com/Jayruggs1/Guardian-builder/releases/download/v0.6.0/Lightforge-Setup-0.6.0-x64.exe), or get the portable application from [Releases](https://github.com/Jayruggs1/Guardian-builder/releases).
The installer creates desktop and Start menu shortcuts. Node.js and Git are not needed. Existing users can update in Settings. Builds, notes, farm targets and recorded inventory are preserved.

## Five focused pages
- **Build for me:** choose a class, one of 31 grouped focuses and optionally a second focus. See a checked build, ability icons, stat explanations, weapon perks, play loop and compatible armor target.
- **My builds:** view and edit saved equipment, see actual active set bonuses, record an equip-and-practice checklist, change armor sets and farm missing pieces.
- **Armor sets:** browse all sets in the bundled manifest for your class. Search names, bonuses or activities; compare recommendations; inspect both set effects, all five class pieces and farming routes.
- **Farm list:** track exact missing pieces, grouped by activity or vendor, with routes and instructions for armor.
- **Settings:** updates, optional inventory connection, import/export and backups.

The New Light lesson explains subclasses, Aspects, Fragments, Exotic limits, set thresholds and how to practice a build. Ability tiles open item details. Saving a build does not equip anything in Destiny.

## Armor recommendations
Armor suggestions use curated relationships between the actual set effects and your selected focus. They account for class, the chosen Exotic slot, relevant elements or weapon types, ownership and farming preference. Patrol and matchmade routes are prioritized by default; raids and dungeons can be included under More options.

Two- and four-piece targets reserve real compatible armor pieces in generated builds. The farm list receives those same pieces. Saved builds compute active bonuses from the equipment they actually contain. Changing a set preserves the Exotic, weapons and notes.

These recommendations are qualitative guidance, not measured global rankings or exhaustive stat optimization. Account unlocks, expansion access and exact owned stat distributions still matter.

## Data and farming
Official Bungie equipment, armor sets, perks and subclass socket pools are bundled for offline use. Sync gear refreshes definitions. Key set, Exotic and ability icons are bundled for offline display. Ability descriptions include the visible official perk text when the item's own description is empty.

Farming guidance combines manifest acquisition sources with reviewed Bungie activity and vendor guidance. Vendor offers must be previewed in game. The application does not claim to know today's live offers, this week's featured raids or dungeons, exact encounter drop tables or account-specific unlocks. Collections boilerplate is not used as a farming destination.

Sources:
- https://github.com/Bungie-net/api
- https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0
- https://www.bungie.net/7/en/News/Article/dev_insights_return_of_the_director
- https://www.bungie.net/7/en/News/Article/dev_insights_weapons_artifacts_focusing_preview
- https://help.bungie.net/hc/en-us/articles/49848696022548-Destiny-2-Monument-of-Triumph-and-Update-9-7-0-Support-Guide

Destiny and its artwork belong to Bungie. No third-party proprietary dataset is redistributed.

## Optional inventory
Offline recommendations work without an account. In Settings, use a public Bungie OAuth application to sync your inventory, or import inventory JSON. See the [Bungie OAuth documentation](https://github.com/Bungie-net/api/wiki/OAuth-Documentation).
Keys and tokens are encrypted locally with Windows safeStorage. Public clients require another sign-in after access expires. No equipment transfer or automatic in-game equip is performed.

## Develop
Node 24, Electron 39.8.10.

```text
npm install
npm run check
npm test
npm run icon
npm run sync:data
npm run cache:icons
node scripts/verify-directions.cjs
npm run smoke
npm run dist
```

CI checks all curated profiles and supported focuses against fresh official data, verifies armor plans for every available set and class, and tests development startup, packaged startup, silent installation, shortcuts and uninstall before publishing.
