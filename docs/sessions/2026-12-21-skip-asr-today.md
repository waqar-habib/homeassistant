# 2026-12-21: skip Asr adhan for today

**Owner request:** skip the Asr adhan for 12-21.

**Done (15:12 CST, Pi 5 Terminal):**
1. `automation.adhan_asr` turned OFF through ha-mcp (`automation.turn_off`). No YAML change, no reload, no restart.
2. Asr was due 15:16 CST (21:16 UTC). Other prayers (Fajr, Dhuhr, Maghrib, Isha) untouched, still on.
3. `timer.adhan_pause` not used. It would have silenced all prayers.

**Resume point / follow-up:**
- **Re-enable tomorrow (12-22):** turn `automation.adhan_asr` back ON, or the Asr adhan will stay silent on later days. Automation state persists across restarts.
- Not done: a permanent per-prayer skip or date guard in `packages/adhan.yaml`. Only do that on owner GREEN LIGHT (Tier 3).

**Rollback:** `automation.turn_on` on `automation.adhan_asr`.
