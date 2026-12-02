# Scope and unresolved data limitations

Version 0.9.0 provides guided builds, a custom builder and universal Exotic starter proposals. Compatibility checks and recommendations are qualitative; they are not playtested performance ratings.

| Area | Current behavior | Remaining work |
| --- | --- | --- |
| Manifest | Official equipment, sockets, subclass plugs, activities, armor sets/bonuses | Full vendor and collection-tree relationships; account-specific artifact unlocks |
| Weapons | Valid-column purpose suggestions, official stats and descriptions | Curated per-version god rolls, enhanced-roll equivalence, measured frame/RPM/DPS models |
| Armor | Set bonuses, class/slot restrictions, instance stats/tier | Full archetype/tuning distributions and nonlinear modern-stat cooldown rules |
| Generator | Deterministic equipment alternatives; locks, ownership, optional legal-pool ability/mod filling | Exhaustive ability/mod/artifact optimization, exhaustive armor-instance search, objective-weighted measured scores |
| Mechanics | Selected-description keyword associations and a small verified-description trigger rule set | Full structured effects database, stacking/cooldown graphs, proven feedback-loop detection |
| Scores | Qualitative role evidence with explicit heuristic label | Verified measurements for each requested scoring dimension |
| Farming | Official collectible strings, source grouping and priorities | Verified encounter loot tables, weekly rotations, present farmability and drop rates |
| OAuth | Public client, system browser, checked manual HTTPS callback, Windows encrypted tokens | Seamless callback registration; public clients require renewed sign-in on expiry |
| Inventory | Membership/character/profile ingestion, owned stats/sockets | Equipment transfer/equip, full unlock-aware mod/fragment legality, live vault invalidation |
| Vault | Actual instance role matches, duplicate review and protection | Full Pareto roll comparison, verified rarity/availability protection database |
| Simulator | User-input constant-damage firing and effective-health calculations | Authoritative weapon/ability damage and regeneration datasets, automatic buff stacking |
| Meta | Definition coverage and freshness | Live popularity and performance data; no invented meta rankings |
| Validation | Class, equipment slots, exotic count, valid socket membership, armor energy, fragment capacity where published, artifact slot membership and uniqueness | Unlock requirements, all plug insertion rules, account unlocks and exotic class-item combination restrictions |
| Distribution | Unsigned x64 installer, portable executable, update integration | Code signing and interactive install/uninstall testing across multiple Windows versions (CI verifies silent install, startup, shortcuts and uninstall) |

A generator output with empty ability or armor-mod sockets is an equipment candidate, not a complete endgame loadout. Unknown values and unverified conditions are labeled in the interface. No automatic item deletion exists.

Official sources are recorded in README and manifest provenance. Bundled data reflects the build timestamp; use Sync game data to refresh it. Role rules are versioned with the application and can become stale independently of the manifest.

