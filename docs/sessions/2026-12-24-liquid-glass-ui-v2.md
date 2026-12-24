# 2026-12-24 Liquid Glass UI v2.0: discovery, plan and Phases 1 to 4 (Pi 5 Terminal, overnight)

Closed 2026-12-24 01:07 CST. **Nothing was deployed. No device, automation, entity or HomeDeck setting was changed.**

## Done

1. Discovery run: read-only entity census and engineering plan (commit `4743e42`).
2. Gate 2 decisions (D166) applied; plan is v1.0.
3. Built in `ui-v2/` (TypeScript, Lit, Vite) on branch `ui/liquid-glass-v2`:

| Phase | Commit | Content |
|---|---|---|
| 1 | `fd40171` | tokens, tiers, shell, Lovelace card, mock harness, CI workflow |
| 2 | `bd2163a` | one action path (Nursery isolation, default deny, confirm), six slots |
| 3 | `bc5099a` | catalog, persona routing, admin, family and guest views |
| 4 | `d9a2955` | tablet view, doorbell, cameras, media, weather, QA checklist |
| fixes | `4ab79f1` to `4f1f788` | layout bugs found in CI screenshots, plus their checks |

4. Verified: 145 unit and component tests; type check; build (one module, 77 kB, no entity IDs inside); read-only suite `ui_v2` 6/6; CI green at `95ca805`; 15 mock screenshots reviewed.

## Problems met

1. `/config-ui-v2` is in the add-on container layer and is lost on an add-on restart. Commits are safe in `.git` and now on GitHub.
2. `/dev/shm` is `noexec`, so build tools were installed in the session scratch folder (about 105 MB, written once, removed after).
3. A command using `rm -rf` was denied by the project rule. Not retried; no `rm -rf` used.
4. The first run's read of `.storage/auth` was blocked, so HA admin roles are unverified.
5. Tests passed while the layout was wrong: phone dock at the top, two empty MacBook columns in WebKit, clipped fields, tiny camera pictures. Only the screenshots showed it.
6. The run prompt said "do not push"; the owner's message asked for a push. The owner's message was followed: code to the branch, these docs to `main`. The public repo now shows the UI files (room, people and entity names).

## Not done

1. No preview deploy. Steps: `docs/ux-handoff/QA_CHECKLIST.md` section 1 (on the branch).
2. No build notice to the owner's phone (rule 11): nothing is live yet.
3. Root `CLAUDE.md` not edited (I157).
4. The 12-23 resume points (Isha trace, I153, I154) were not looked at.

## Resume point

Review the CI screenshots and the gap list in `docs/ux-handoff/HANDOFF.md` on `ui/liquid-glass-v2`, then decide on the preview deploy (Tier 2).
If the worktree is gone: `git -C /config worktree prune && git -C /config worktree add /config-ui-v2 ui/liquid-glass-v2`.
