# 2026-11-29/30 Adhan volume fix (Pi 5, Tier 3, GREEN LIGHT given)

Backup `pre-adhan-volume-fix` (6f2bc794). Branch `fix/adhan-volume-skip`. `ha core check` clean, script and automation reloaded.

## Change (`packages/adhan.yaml`, I85)
1. `adhan_play` skips `volume_set` for a speaker already within `vol_tol` (0.05) of the target; the read-back and restore checks use the same tolerance.
2. `volume_set` and `play_media` have `continue_on_error`, so a failure reaches the script's own outcome step (iPhone notice, `adhan_last_error`).
3. Stop-playback step no longer depends on `volume_touched`.
4. New automation `adhan_error_notice`: any ERROR logged by `automation.adhan_*` or `script.adhan_play` sends an urgent notice to Waqar only.

## Tests (manual trigger of Adhan: Maghrib, owner away)
1. Speakers 0.53: no volume change, both played Adhan, script finished, error empty. Found: Bedroom stayed "playing" after the track (stale state); stop step was gated on volume_touched, fixed (item 3).
2. Speakers 0.23: raised to 0.55, both played, restored to 0.23, script finished, error empty, saved volume 0. Run with the item 3 fix loaded.
3. Not tested live: the failure notice and `adhan_error_notice` (no fault injected). No re-run of the no-change case after item 3.

## Notes
`volume_set` failed with the Apple TV error until about 22:40 CST, then worked again; cause unknown. The fix removes the dependency in the common case. Speakers reset to 0.55 afterwards.

## Resume point
Read the Isha and Fajr traces. Rollback: restore the backup or revert the merge.
