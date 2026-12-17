# Osu Fitness V8.2 • Awakening

## Upgrade from V7.9 or V8.0

Export a full JSON backup in Settings. Extract the archive and upload all 62 files together to the same publishing directory on GitHub Pages. Keep the existing address, browser and installed app. Open online, allow the cache to refresh and reopen. Verify V8.2 and your history before going offline. Keep your exported backup.

## Where to find the new features

- Routines → Generate workout. Choose Full Body, Upper, Lower, Push, Pull or Legs, then select available equipment and time. The generator favors muscle groups with less logged load over 72 hours. Durations are approximate. Start the proposed sets or save the exercise list as a routine. Body-weight movements can require supports.
- Workout → Swap exercise. Filter alternatives by equipment. Entered sets stay with their original movement. Check the target muscle before swapping. Tap the floating session clock to return to logging.
- Progress → Progress photo vault. Create a passphrase and select photos to compare. Device storage and HTTPS are required. Images are recompressed as JPEG with a longest side of up to 1,800 pixels. Photo dates are visible in device storage. Images are encrypted with AES-GCM using a key derived via PBKDF2. Close or background the vault to lock it.
- Home → Awakening. Peak rank increases the avatar aura, adds orbit rings at Disciple and a crest at Champion. The existing avatar art is retained. Six cosmetic effects unlock across the training, strength and nutrition branches at one and five training days, record gains or nutrition days. Equip one at a time.
- Training settings → Dashboard, sound & effects. Reorder and hide sections, enable rank frames, OLED black and sound, or preview a promotion. Sound starts off. Reduce Motion disables animations. Haptics depend on device support.
- Nutrition → Meal prep. Load a saved recipe or enter the whole batch. Use the cooked weight and each person's meal count and desired calories. Portions scale proportionally to use the whole batch, so actual calories can differ from targets. Save each serving as a food. Missing ingredients or label data can understate totals.
- Nutrition → Heatmap. Compare seven days against personal nutrient goals. Tap a nutrient to edit its goal and a cell for data coverage. Without a goal, shading is relative to the highest day. A dash means unknown.
- Nutrition → Maintenance. See the estimate from the previous 28 complete days or try manual averages. The estimate depends on consistent logging and weight trends. It is approximate. Manual results do not change targets.
- Nutrition → Inventory. Set quantities, units, restock levels and optional use-by dates. Update stock manually. Send shortages to the existing grocery list.

## Backups and privacy

Training, nutrition, inventory and display preferences use the existing replog_data_v1 key. The vault uses separate IndexedDB storage. Export the encrypted vault separately and keep its passphrase somewhere safe. No passphrase reset or cloud copy is available. To restore on a fresh device, create a vault, import the encrypted file and enter the original passphrase. Imports merge photos by ID. Restoring standard JSON leaves photos alone. Clearing all data removes the vault too. Browser storage deletion can erase both stores.

## Verification

JavaScript simulations covered V7.9 migration, planning, swaps, workout logging, calendar views, nutrition entries, batch allocation, maintenance math, stock shortages, dashboard order, backup restore and cache installation. Encryption round-trip and wrong-key rejection were checked separately. Physical iPhone rendering, image picker, IndexedDB persistence, animation, sound, haptics and offline relaunch remain unverified. Barcode lookup and first-time scanner loading may require network access.
