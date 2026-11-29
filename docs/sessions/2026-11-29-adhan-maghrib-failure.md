# 2026-11-29 Adhan Maghrib failure (Pi 5, Tier 0 and Tier 2 reload)

## Work completed
1. Owner asked why Maghrib did not play at 17:30 CST. Trace: automation fired, conditions passed, `script.adhan_play` failed at its first step (set speakers to target volume) with `Failed to send the command to the Apple TV` (about 5 s after trigger).
2. Same error for Dhuhr (12:20) and Asr (15:11) today, and Asr and Maghrib on 11-28. Fajr and Isha not checked. `adhan_enabled` on, `adhan_pause` idle, `adhan_last_error` empty (badge did not show the failure).
3. Manual trigger 17:35 CST: failed the same way.
4. Reloaded both Apple TV config entries (Living Room, Bedroom), Tier 2. HomePods back idle at 0.55.
5. Manual trigger 17:38 CST with owner GREEN LIGHT: failed the same way. No audio played; both speakers still 0.55. No files or config changed.

## Open
- Which speaker fails is unknown; no `pyatv` errors in the log.
- Failures start after the 2026-11-28 15:05 CST reload or restart (link unproven).
- Owner declined the per-speaker `volume_set` test for now.

## Resume point
Run `media_player.volume_set` 0.55 on each HomePod separately to find the broken one. If it fails, re-pair Apple TV integration from the HomePod (owner). HA restart is Tier 3 (GREEN LIGHT).
