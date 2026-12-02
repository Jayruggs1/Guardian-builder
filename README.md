# Lightforge

Choose how you want to play. Get a build, learn why its parts fit, and work toward its armor and weapons.

## Install
[Download the Windows installer](https://github.com/Jayruggs1/Guardian-builder/releases/download/v0.10.1/Lightforge-Setup-0.10.1-x64.exe), or get the portable application from [Releases](https://github.com/Jayruggs1/Guardian-builder/releases).
The installer creates desktop and Start menu shortcuts. Node.js and Git are not needed. Existing users can update in Settings. Builds, notes, farm targets and recorded inventory are preserved.

## Start with your Guardian
A three-step setup asks how much guidance you want, your class and name, and your preferred playstyle. Skip it or replay it in Settings. New Lights get extra context and an automatic Solar starting direction when a checked matching plan exists. All features remain available at every experience level.

Local Guardian profiles keep an active class, subclass, saved build and preview preferences. Switch them using the portrait in the header. Browsing other classes does not change the active Guardian. Save and explicitly activate a build to link it to a profile. Local switching does not equip anything or switch your in-game character.

The dashboard shows one next step based on your active build, self-reported setup checks and recorded missing gear. The three original class illustrations use six subclass color and effect treatments. They are illustrative portraits, not live character renders.

## Dashboard and build walkthrough
The dashboard is the home screen: one feature card for your active build, followed by Next step, Gear to pursue and Learn your build. It shows up to three unrecorded loadout targets, their purpose and source. Ownership is explicitly unchecked without recorded inventory; acquired targets are excluded. Saved builds are accessible below the dashboard.

The Guardian portrait stays in the upper-right corner. The large Guardian banner is removed from the Build Guide. The header adapts to smaller windows; the desktop minimum width is 900 pixels.

Open a saved build's Walkthrough tab for the core Exotic, essential and flexible abilities, active set effects, stat priorities, gameplay loop and conditional weapon pairings. Preview the same explanations with Why these choices? before creating a build. The Build Guide also shows these Exotic recommendations directly under Supporting weapons, alongside Legendary options, with icons, short reasons, activation conditions and clickable acquisition details. Curated Exotic weapon pairings require matching official effect text and respect weapon-type constraints. Legendary alternatives disclose that listed perks are possible rolls. Pairings are optional and do not replace saved gear. A modified core loadout is flagged and tailored loop claims are suppressed.

## Six main pages
- **Dashboard:** resume your active build, follow one next step and inspect gear targets. Open My builds here to manage saved loadouts.
- **Build Guide:** choose a class, one of 31 grouped focuses and optionally a second focus, with the subclass selector directly beside the class and activity controls. See a checked build, ability icons, stat explanations, weapon perks, play loop and compatible armor target.
- **Create a Build:** start blank or build around any Exotic armor or weapon. Edit equipment, subclass, abilities, perks, mods and artifact choices, then review compatibility before saving.
- **Equipment:** browse armor sets, Exotic armor, weapons and artifacts. Search weapon names, types, elements or available perks; inspect effects and acquisition guidance; track individual items. The Armor sets tab includes all sets in the bundled manifest for your class. Search names, bonuses or activities; compare recommendations; inspect both set effects, all five class pieces and farming routes.
- **Farm Plan:** track exact missing pieces, grouped by activity or vendor, with routes and instructions for armor.
- **Settings:** guidance level, Guardian management, setup replay, updates, optional inventory connection, import/export and backups.

The New Light lesson explains subclasses, Aspects, Fragments, Exotic limits, set thresholds and how to practice a build. Ability tiles open item details. Saving a build does not equip anything in Destiny.

## Responsive Exotic selection
Selecting or inspecting an Exotic loads its matching directions in a background worker. The picker closes immediately and shows loading or retry feedback. Responses are cached by item, class and activity; late responses cannot replace a newer draft or overwrite edits made while a proposal is preparing.

## Build around any Exotic
Every functional Exotic armor and weapon in the bundled catalog has a Build around this action, including older versions. The exact selected item stays in the proposal. Checked curated directions are offered where available; every other Exotic gets a starter proposal based on its published effect and legal class choices. Weapon proposals support all three classes. Exotic class items require Prismatic and a review of the actual owned Spirit roll.

Create a Build supports blank drafts, guided proposals and editing saved builds. Change individual slots, subclass choices, perks and mods. Fill missing slots preserves existing gear. The viability review separates equipment and socket conflicts from conditional triggers, missing information and activity concerns. It does not measure DPS or guarantee endgame performance. Saving a draft does not change the active Guardian.

## Artifacts
All seven current Artifacts 2.0 choices are available in Equipment. Read every published perk effect, compare suggestions against a saved build or the current Build Guide preview, and use a choice in Create a Build. Suggested perks explain their relationship to selected abilities, weapon types, elements and goals. Customize up to seven choices using the actual restricted socket pools; duplicate perks and invalid slots are flagged.

Build Guide previews and generated builds include artifact suggestions. Saved plans retain their artifact and perk selections. Artifact effects are excluded from analysis in competitive Glory and Trials. Ownership and unlocks are not checked, and selections must be equipped in Destiny.

## Class and subclass coverage
Every one of the 18 class/subclass combinations has foundational builds for general playstyles, including Super generation, grenade and melee regeneration, sustain, support, weapon damage and control. Specialized directions take precedence where available. Foundational builds explain their actual armor, ability, weapon and mod conditions; they are not playtested performance rankings.

The guide features Seventh Seraph crystal-detonation builds for Titan, Hunter and Warlock on both Stasis and Prismatic. Each uses four compatible set pieces, an explicit crystal source, Warmind Charge instructions and the Cosmodrome farming route. The Solar detonation does not require a Solar subclass. Stasis Hunter also has a featured Silence and Squall cycle using Star-Eater Scales and Whisper of Bonds orbs.

All 558 class/subclass/focus combinations are audited. If a requested mechanic has no direct checked plan for the selected kit, working alternatives explicitly explain the changed subclass or focus and preserve the chosen class. The app does not claim that every subclass inherently supplies every elemental verb.

## Armor recommendations
Armor suggestions use curated relationships between the actual set effects and your selected focus. Selected abilities, armor intrinsics and chosen weapon perks can provide cross-element matches, so a set is not excluded solely because its usual subclass differs. These matches require both a recognized current effect source and the matching published set effect; an unselected perk in a weapon pool does not count. They account for class, the chosen Exotic slot, relevant elements or weapon types, ownership and farming preference. Patrol and matchmade routes are prioritized by default; raids and dungeons can be included under More options.

The Build Guide shows the full published descriptions of both set bonuses, including their activation conditions. Labels distinguish bonuses included in your target from those needing more matching pieces, so you can compare two pieces with four before saving.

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
node scripts/verify-exotics.cjs
node scripts/verify-coverage.cjs
npm run smoke
npm run dist
```

CI audits proposals for all Exotic families and legacy variants, checks all curated profiles and supported focuses against fresh official data, verifies armor plans for every available set and class, and tests development startup, packaged startup, silent installation, shortcuts and uninstall before publishing.


## Creator and support
The supplied Glass Rook Digital logo appears in the footer and opens https://glassrookdigital.com. See ASSETS.md for the artwork register. Financial support is disabled and hidden. A future Stripe payment link requires a separately reviewed configuration change; no payments or Stripe keys are shipped.

