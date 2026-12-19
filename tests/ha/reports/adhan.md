# Test report: Adhan (`adhan`)

Run 2026-12-19 12:33 CST. 10 of 10 passed. Build: Adhan volume 0.39 for Dhuhr, Asr, Maghrib, Isha (Fajr unchanged).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Fajr automation loaded | pass | on |
| 2 | Dhuhr automation loaded | pass | on |
| 3 | Asr automation loaded | pass | on |
| 4 | Maghrib automation loaded | pass | on |
| 5 | Isha automation loaded | pass | on |
| 6 | Startup restore automation loaded | pass | on |
| 7 | Error notifier automation loaded and on | pass | state=on |
| 8 | Playback script exists | pass | off |
| 9 | Owner switch exists | pass | state=on |
| 10 | No speaker left at an Adhan-level volume (saved-volume helper cleared) | pass | True |
