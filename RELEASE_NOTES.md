Lightforge 0.10.1: Fix Exotic picker freezing

Selecting an Exotic in Create a Build no longer calculates the entire class catalog on the interface thread. The picker closes promptly while matching build directions load in a background worker. Exotic inspection and Build around this use the same asynchronous path, with visible loading and retry feedback.

Armor choices resolve only profiles for the selected armor. Weapon choices check eligible pairings before resolving their profiles, avoiding unrelated weapon and Legendary scans. Existing compatibility guards remain in place.

Requests are cached by item, class and activity. Late direction responses do not change a newer selection. A late generated proposal cannot overwrite a draft that was changed, replaced or affected by refreshed definitions.

Regression checks exercise the cold Ashen Wake picker click, continued interface responsiveness, changing Exotics during loading, late results, generation, inspection and saving. The native Windows startup checks also use the actual picker and reject recommendation calculations on the renderer thread.

All 0.10.0 class/subclass builds, crystal synergies, artifacts, farm guidance and saved data are retained. Install this update after closing the old application. Unsaved drafts may need to be recreated.
