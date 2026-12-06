# 2026-12-06 Claude Remote servers verified (D105, I115)

## Work completed
1. Owner ran `tmux ls` in Claude Terminal and saw no `rc-*` sessions. Claude wrongly reported the servers as not running: the sessions live in the separate Claude Remote container (`local_claude_remote`), not Terminal.
2. Owner ran `tmux ls` in the Remote terminal: all four `rc-*` sessions present since 00:27:28. `tmux attach` fails there with the nesting message because the web terminal is itself tmux `main`; use `tmux capture-pane -p -t rc-<repo>` or `TMUX= tmux attach`.
3. Added `scripts/rc-check.sh` (read only, commits 5be4d87, 3f5a752). It showed three servers stuck on first-run prompts.
4. Owner answered via `tmux send-keys`: trust `y` for hijrah and resume-agent (their settings carry hooks and broad permissions), spawn mode `1` (same-dir) for all four.
5. 01:13 CST: all four show the live Remote Control screen.

## Decisions
- Spawn mode same-dir (default) for all repos. Trust accepted by owner for hijrah and resume-agent.

## Open / resume point
- Owner confirms the four sessions in the Claude app.
- After an add-on restart, rerun `sh scripts/rc-check.sh`. If prompts return, persist trust/spawn answers in `run.sh` (Tier 3, needs GREEN LIGHT).
- Lesson: Terminal cannot see Remote's tmux; verify there.

## Update 01:18 CST
- Owner restarted the Remote add-on to test persistence: all four returned on the live screen with no prompts. No `run.sh` change needed.
- Claude app lists resume-agent, hijrah, budgeter; `homeassistant` not yet seen. Resume point: owner confirms it, then close I115.

## Closed 01:25 CST
- Owner started a new session on local-claude-remote in /data/repos/homeassistant from the app; it replied to a ping. All four servers confirmed, I115 closed. No open items.
