# Osu Fitness V7.7

## Update from V6.5

1. Export a JSON backup from Settings in the app you currently use.
2. Extract the ZIP and upload all 59 files together to the existing GitHub Pages publishing directory. Keep index.html at the same level as the other files. Keep the same site address and browser or installed app.
3. Launch online and allow the new offline cache to finish. Reopen the app and check for V7.7. Verify your history, food log and appearance before going offline.

This release keeps the replog_data_v1 storage key. Clearing site data can remove both live data and local snapshots. Store an exported backup outside the browser. No cloud sync is included.

## During a workout

The target panel uses the heaviest working set from your most recent session for that exercise, breaking ties by reps. It suggests one extra rep, holds after a failure set or zero reps in reserve, or suggests 2.5 kg or 5 lb more for 10 reps after two sets of at least 12 at the same top weight. Warm-ups are excluded. Adjust targets to your equipment and ability. Use target fills an unchecked row. Mark it complete when finished.

Finish workout lets you review typed but unchecked sets. Untouched automatic copies and suggested targets are excluded. Return to editing to fix partial entries. A workout needs at least one valid set.

## Progress and recovery

Progress shows a front and rear map of estimated training load. Tap any muscle for history. Working sets count once for primary muscles and half for secondary muscles. Each contribution fades to zero over 72 hours. This is a workload estimate and cannot establish readiness or diagnose injury. The separate 28-day mastery rankings are unchanged.

## Backups

Settings includes local recovery. Snapshots are created before the first change of a new day when prior data exists, after workouts, before restoring a backup and around selected history changes. You can also create a snapshot manually. Up to four distinct snapshots are kept as space permits. Restoring replaces current training and nutrition data. Export full backup saves the current data without the snapshot collection.

## Offline use and verification

The app shell and all 40 exercise images are cached together. Barcode lookup needs a connection and scanner libraries may require network access. Reminders run only while the app is open.

Automated JavaScript simulations covered V6.5 migration with a pending workout, nutrition and a saved border, session review, routine starts, next-session targets, load decay, both navigation modes, storage, import, restore and a simulated service worker cache. All 40 WebP exercise files decoded. Real browser layout, offline relaunch, camera, external APIs and physical iPhone behavior still need device verification.
