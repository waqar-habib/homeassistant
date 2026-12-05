# 2026-12-05 Glass Home phone dashboard MVP (Mac, owner GREEN LIGHT, D103)

## Owner request
No working phone control for single lights at night (Apple Home retired, "Habib WH next" broken, other dashboards gone). Pick Homeframe or Glass Home 2.0, build an MVP control center, push to main, write a quick start. Owner GREEN LIGHT to deliver without pausing.

## Done
1. Research (both repos read with gh): Glass Home is a Lovelace dashboard (custom cards + YAML), MIT, no paid tier; it runs inside HA, so it works at `ha.thehabibfam.cc` and in the HA app. Homeframe is a separate server; phones use port 8095, so remote use needs a second tunnel hostname plus its own sign-in. Chosen: Glass Home (D103). Owner's assumption (Glass Home needs paid for custom domains) did not hold: neither has a paid tier, and Glass Home is the one that needs no network change.
2. Card code scanned: no eval; external calls only Open-Meteo (unused, weather comes from `weather.forecast_home`).
3. Built (`1a8747d`): Glass Home v2.0.0-beta.1 file install (`www/glasshome/`, `themes/glasshome/`, `glasshome/dashboard.yaml` upstream unchanged, `glasshome/config.yaml` ours); native-cards safety net `dashboards/lights-basic.yaml`; `configuration.yaml` loads the cards through `extra_module_url` and registers both dashboards; suite `tests/ha/suites/glasshome.yaml`.
4. Entity mapping: rooms Master, Nursery, Living Room, Kitchen, Upstairs, Outdoor; favourites = both bedroom lamps, nursery lamp, living floor lamp; outdoor uses the `*_tp` ids (I96); locks, garage, 804, cameras, Hatch and Rain Bird left out.
5. Docs (`0961158`): D103, M23, `docs/glasshome-quickstart.md`, Pi 5 prompt `docs/prompts/pi5/2026-12-05-glasshome-mvp.md`. The prompt was sent to the Pi 5 session over Remote Control (delivery not confirmed).

## Not verified (Mac has no HA access)
`ha core check`, entity ids against live HA, card-mod presence, rendering on a phone. All in the Pi 5 prompt.

## Resume point
1. Pi 5: run the go-live prompt (pull, ids, card-mod, backup, check, restart, verify, tests with --notify).
2. Owner (morning): quick start sections 1 and 2; send round-2 feedback.
