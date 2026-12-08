# Climate validation week

Owner switched both thermostats to heat/cool at 00:18 CST and asked for validation notices for 5 days, then back to cool.
Forecast (met.no) highs 12-07 to 12-11: 60, 58, 62, 64, 68. Owner screenshot: Sat 70, then 57, 58, 53, so no warm (75+) day.
History check: the rule acted on 12-05 (away cool 78, coming home 74).

## Thermostat validation week (2026-12-07 ~00:40 CST, Pi 5)
1. **Done:** `packages/climate_validation.yaml` (notices only): pass/fail after the away or coming-home action, daily 12:15 report to 12-12. Suite `climate_adaptive` 32/32. Backup `pre-climate-validation`.
2. **Owner decision open:** on cold days (high 60 or less) the live rule sets **heat 68** when both are away, not heat/cool; and nothing switches back to cool while someone is home. Change only on GREEN LIGHT.
3. **Next:** read the first check notices; delete the validation package after 12-12; then Homeframe room boards (below).


Update ~00:45: owner "GREEN LIGHT A" (D106), built and tested.
