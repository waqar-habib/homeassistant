# 2026-12-22: Asr adhan back on; permission change not applied

**Done (09:52 CST, Pi 5 Terminal):**
1. `automation.adhan_asr` turned ON through ha-mcp, confirmed state `on`.
2. Owner pasted a command to remove the "ask" prompts for `ha core restart` and `ha_remove_entity` from `.claude/settings.json` (for a v2.0 overnight run). The auto mode classifier blocked it when Claude ran it. Nothing changed, nothing committed.

**Resume:** the owner runs that command themselves if the change is still wanted. No v2.0 overnight run plan was found in HANDOFF, issues, decisions or milestones.

**Update:** the owner ran the command themselves; applied and pushed as `06e8c65`.
