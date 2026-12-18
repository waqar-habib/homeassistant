# 2026-12-17 Skip tonight's Isha adhan (Pi 5 Terminal)

1. Owner request: skip today's (Thursday 12-17) Isha adhan only; Isha plays as normal from Friday 12-18.
2. Isha today was due 18:44 CST (`sensor.living_room_adhan_isha_prayer`). Checked at 18:25 CST.
3. Action: `script.adhan_pause` with hours 5.5. `timer.adhan_pause` is active and finishes 2026-12-17 23:55:47 CST. The Isha automation's trigger at 18:44 is gated by that timer, so it does nothing. Friday's Fajr and Isha are after the timer ends.
4. No config files changed. No backup or commit needed for this (runtime timer only).
5. VERIFIED 18:44 CST: owner confirmed no adhan. Trace `automation.adhan_isha` run 12ecd2cf shows `failed_conditions` at condition 1 (timer.adhan_pause not idle), so nothing played.

Resume: done. The timer returns to idle at 23:55 CST on 12-17 and Isha plays Friday 12-18 as normal. Nothing pending for this item.
