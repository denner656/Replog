RepLog V4.3 — selectable UI layouts

Settings > Appearance > UI layout. Five independent layouts; Hunter Guild is the default for users without a saved layout. Existing color themes and data key remain unchanged. Blade Dojo uses original CSS wood grain and slash textures. All V4.2 exercise photos retained. Upload all five files to the same repository root. Back up data first.

# RepLog v3 — iPhone workout tracker

## Version 3 additions
- Touch-first exercise library with search and muscle-group filters; no prompt-based exercise selection.
- 40+ built-in exercises with original offline vector muscle-map illustrations.
- Primary and secondary muscle targets for each exercise (for example, chest press: chest primary; triceps and front delts secondary).
- Per-set weight, reps, RIR, notes and completion tracking.
- Per-exercise progression charts for top working weight, estimated 1-rep max (Epley estimate), and session volume.
- Exercise-specific personal records.
- Tap-to-build routine editor plus Push, Pull and Leg quick-start templates.
- Six themes: Midnight Jade, Hunter Association, iOS Light, Phantom Violet, Ember Forge and Deep Ocean.
- Existing local workout storage key (`replog_data_v1`) retained so v2 data is preserved.
- Updated service-worker cache (`replog-v3`) so the browser fetches the new app shell.

## Update the existing GitHub Pages app
1. **Back up first:** open RepLog → Settings → Export workout data.
2. Extract this ZIP on your iPhone using the Files app.
3. In the existing `replog` GitHub repository, replace `index.html`, `manifest.json`, `sw.js`, and `README.md` with the files from this version. Keep the same repository and GitHub Pages settings. `icon.svg` can remain unchanged.
4. Commit the changes to `main`.
5. Wait for the Pages deployment to finish.
6. Close RepLog completely, then reopen it while online. If it still shows the old version, open the GitHub Pages URL in Safari, reload once, then relaunch the Home Screen app.

## Data & limitations
- Existing v2 workout data is retained in the same localStorage key and compatible data structure. The update does not intentionally clear workout history.
- Data is local to the browser/device; there is no cloud sync. Export backups regularly.
- Exercise illustrations are original offline vector muscle maps highlighting the primary target region, not photographic exercise demonstrations or form coaching.
- Estimated 1-rep max uses the Epley formula and is an estimate, not a tested max.
- Offline app shell is cached after first online load. iOS may need a relaunch to activate a new service-worker version.
- Background notifications are not included; rest timer works while the app is open.


## Version 3.1 theme update
Hunter Association (navy and gold) is now the default theme. Existing installations using the previous default Midnight Jade are migrated to Hunter Association on first launch after this update. Other theme selections are preserved. The service-worker cache version was bumped to ensure updated files are fetched.

## V4.1
Month/week calendar, saved-routine scheduling, completed workout indicators, and UI refinements. Existing exercise illustrations retained.

## Release updates
For every minor release, update the visible header version, HTML title and service worker CACHE identifier. Keep the existing local storage key. Navigation checks the network first and falls back to the offline shell.

V4.2: 26 embedded generated exercise photographs; 14 remaining exercises retain illustrations. Images are illustrative, not verified technique instruction.
