# 2026-12-17 Hatch brown noise on/off (Pi 5 Terminal)

1. Owner asked for on/off control of brown noise on the Hatch (the "2" in the Hatch app). Owner GREEN LIGHT given after a question about the baby; baby not in the nursery.
2. Control point: `media_player.nursery_hatch_media_player` (ha_hatch), sound mode `BrownNoise`. The brown noise scene can start but not stop.
3. Built `switch.nursery_hatch_brown_noise` in `packages/nursery_hatch.yaml`. On: select BrownNoise, play, and notify on failure (urgent) if not confirmed in 20 s. Off: stop, same check. Feature commit `73dc9c7`, merged to `main` as `7179f84`.
4. Backup `pre-hatch-brown-noise` (slug 29d70b28) taken before the change. `ha core check` passed. Templates reloaded (no restart).
5. Tested live: on gave the Hatch playing BrownNoise and the switch on; off gave the Hatch idle and the switch off. Suite `nursery_hatch` 5/5, report `tests/ha/reports/nursery_hatch.md`, notice sent.
6. Side effect: the template reload also re-evaluated `sensor.climate_day_type` (now cold, decided by start). Worth a look on the next climate check.
7. Hatch remains excluded from Noor's bedtime (`nursery_bedtime.yaml` unchanged).

Resume: none. Rollback: remove `packages/nursery_hatch.yaml` and reload templates, or restore backup `pre-hatch-brown-noise`.
