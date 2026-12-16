# RepLog v2 — iPhone workout tracker

## What's new in v2
- Three themes that preserve the same app layout:
  - Midnight Jade: black and jade green
  - Hunter Association: fan-inspired midnight navy, antique gold and Nen-like accents; original design, no official artwork
  - iOS Light: clean light appearance
- Training split preference (Push/Pull/Legs default)
- Both kg and lb support, with conversion when changing units
- Per-set RIR and notes fields
- Existing workout/routine logging, history, totals, PR-by-exercise, rest timer and JSON backup
- Offline app shell and Home Screen PWA support

## Free publishing
1. Create a free GitHub account and a repository named `replog`.
2. Upload `index.html`, `manifest.json`, `sw.js`, and `icon.svg` to the repository root.
3. Open Settings → Pages. Select Deploy from a branch, `main`, `/ (root)`, then Save.
4. After publishing, open the GitHub Pages URL in Safari.
5. Tap Share → Add to Home Screen. Choose Open as Web App if offered.

## Data & iOS limitations
- Workout data is stored locally in this browser on this device. Export backups regularly.
- Offline caching starts after the first online load.
- No account or cloud sync is included.
- iOS web apps have limited background execution and notification scheduling. The rest timer works while the app is open; background alerts are not guaranteed.
- Theme selection and unit preferences are stored locally.
