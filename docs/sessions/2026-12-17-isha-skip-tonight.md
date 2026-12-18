# 2026-12-17 Skip tonight's Isha adhan (Pi 5 Terminal)

1. Owner request: skip today's (Thursday 12-17) Isha adhan only; Isha plays as normal from Friday 12-18.
2. Isha today was due 18:44 CST (`sensor.living_room_adhan_isha_prayer`). Checked at 18:25 CST.
3. Action: `script.adhan_pause` with hours 5.5. `timer.adhan_pause` is active and finishes 2026-12-17 23:55:47 CST. The Isha automation's trigger at 18:44 is gated by that timer, so it does nothing. Friday's Fajr and Isha are after the timer ends.
4. No config files changed. No backup or commit needed for this (runtime timer only).
5. Not yet verified: the 18:44 automation trace showing a skip. Check `automation.adhan_isha` traces after 18:44 CST on 12-17.

Resume: confirm the 18:44 trace shows the skip (no playback). Then confirm `timer.adhan_pause` is idle by 23:56 CST on 12-17. Nothing else is pending for this item.
