# Lightforge

Unofficial Destiny 2 desktop buildcrafting companion. Initial preview, not a complete optimizer.

## Run
Install Node.js 22+, then `npm install` and `npm start`. To create a Windows installer run `npm run dist` on Windows. The application uses Electron for initial desktop distribution to simplify packaging. Set `BUNGIE_API_KEY` in the environment if the public manifest endpoint requires it.

## Scope
Searchable manifest equipment, item details, perk pools where exposed, local loadouts and wishlist. Curated acquisition sources, verified god rolls, rankings, OAuth, simulation and automatic updates are future work. Manifest source strings are not verified farming guides. No invented ratings or drop rates.

Not affiliated with Bungie. Destiny artwork and game data belong to their respective owners.

## 0.2 preview
Role-based weapon suggestions use known perk names and manifest socket pools, not verified damage simulations. Build validation detects duplicate slots, mixed classes and excessive exotics. Build JSON export and automatic Windows CI on main are included. Sync again after upgrading to refresh cached definitions.
