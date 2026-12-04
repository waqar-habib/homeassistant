# 2026-12-04 Vatra add-on feasibility audit (Pi 5, read only)

## Scope
Tier 0. Cloned `RazvanR1/Vatra` (v2.11.3, commit d3a5c3c) into `/tmp/vatra-audit` and read it all: the add-on (`ha_home_brain/`, ~5,000 lines of Python), the Assist integration (`custom_components/vatra/`) and the tests and CI. Audited the live system through ha-mcp. Nothing was installed and no HA config changed.

## Live system facts used
1. Pi 5 (aarch64, rpi5-64), HAOS 18.5, Core 2026.11.3, Supervisor 2026.12.0. Disk 23.4 / 56.6 GB on the SD card. Add-ons and Core together use about 2.1 GB of 8 GB RAM.
2. Recorder: SQLite, 31.6 MiB, oldest run 2026-11-20 (about 14 days of data).
3. 454 entities: 17 light, 32 switch, 182 sensor, 54 binary_sensor, 2 climate (°F, heat_cool 69/76), 2 lock, 1 cover (garage), 5 media_player, 21 automations (all on), 6 scripts, 5 scenes. 36 entities are unavailable or unknown.
4. No MQTT broker or integration, no Ollama or other LLM server, no Node-RED, no MariaDB or InfluxDB. The only conversation agent is `conversation.home_assistant`.
5. `automations.yaml` is empty and tracked in git. All automations live in `packages/`.

## Code findings (Vatra)
1. **Architecture.** One Python asyncio process. It listens on the event bus over the WebSocket (`state_changed`, `automation_triggered`, `script_started`, `mobile_app_notification_action`); it does not poll. It keeps its own SQLite file (`/data/brain.db`: 60 days of transitions, 120 days of hourly samples). On first start it imports 10 days of logbook and history over the WebSocket. It does not write to HA's recorder database.
2. **Origin tracking.** Each change is labelled with the context it came from: `user_id` means user; a parent or automation context means automation; no context means **device**. Habits are learned from user **and device** changes. So Siri, Apple Home and HomeKit Bridge commands, and Apple Home automations, all count as human actions.
3. **Permissions.** `homeassistant_api: true` gives the add-on a full admin Core token. `hassio_api: true` uses the default role. The guardrails are application code, not a permission boundary. The add-on runs a prebuilt image from ghcr.io, so what runs is not built from the repo by us.
4. **Guardrails.** Unlocking a lock, opening a cover and disarming an alarm need approval. Jarvis, the chat assistant, runs `switch`, `script`, `scene`, `media_player`, `light`, `fan` and `climate` actions **without approval** when the user asks for them. Jarvis's list of entities comes from its own domain allow-list, not from HA's Assist exposure settings.
5. **Defaults that do not fit this home.** The time zone is `Europe/Bucharest` (this overrides the HA time zone). The temperature limits are 16 to 26, so every °F setpoint would be blocked. The costs feature is built for Paperless-ngx and E·ON România. The built-in rules (Frigate cameras, boiler/AC lock, radiator valves) do not apply here.
6. **Writes outside its own DB.** Approved habits are written as UI automations to `automations.yaml` (`home_brain_*`). Approved clean-ups disable entities in the entity registry. The HA entities it offers (`sensor.vatra_*`) are published over MQTT and need a broker.
7. **Maturity.** The repo was created 2026-11-06 (4 weeks ago). It is at v2.11.3 after about 54 commits, with one maintainer, 40 stars and 5 forks. It has pytest tests and CI. Its dependency `aiohttp` is pinned to 3.10.10 (Oct 2024).
8. **LLM.** The agents and Jarvis need Ollama or an OpenAI-compatible server. The Pi 5 has no GPU. With an 8B model on its CPU, a prompt of about 4,000 tokens would take minutes, which is well past Vatra's 120 s timeout. The only working option would be a cloud API key, which sends the house state off the device.

## Verdict
**Skip for now** (owner decision pending). Re-check when (a) the entity map P3 renames are done, (b) an LLM host is decided, and (c) Vatra has had 2 or more months of stable releases. If tested later: sandbox it in shadow mode, with proposals shown in the panel only, clean-up off, agents off, time zone America/Chicago, temperature limits 60 to 85 °F, and persons Waqar and Maham only.

## Alternatives proposed (not built)
1. Claude Code + ha-mcp habit review (Tier 0 read of the recorder, backtest, proposals as packages under the tier rules). Optionally raise the recorder `purge_keep_days` to 30 (Tier 2).
2. Native guard: low-battery blueprint, an unavailable-entities template sensor, and `alert:` for garage, front door and fridge door left open, all sent through `script.notify_household`.
3. Voice: an official LLM conversation integration with "Prefer handling commands locally" in the V1 pipeline. It respects Assist exposure (I95). Free-form speech needs full STT; Speech-to-Phrase only recognises fixed commands.

## Resume point
1. Owner: accept or reject the Skip verdict; pick any of alternatives 1 to 3.
2. Other open items are unchanged (see HANDOFF: sunset trace I96, kiosk, voice V0, entity map decisions, 804 switch I90).
