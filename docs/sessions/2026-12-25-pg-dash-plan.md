# 2026-12-25 PG Dash (Next) plan (Pi 5 Terminal, evening)

Planning only. No device, config, dashboard, reload or restart.

## Done

1. Read the PG Dash (Next) 3.6.0 docs and source, and the v2.0 UI docs on `ui/liquid-glass-v2`.
2. Pulled live entities, areas, dashboards, resources and Marketplace items (668 entities).
3. Ran PG Dash's room builder on the live data to see what it would show.
4. Wrote `docs/superpowers/plans/2026-12-25-pg-dash-next.md` (draft v0.1) with the dashboard config and the setup wrapper.

## Decisions

D167: Liquid Glass UI on hold, PG Dash (Next) next.

## Problems

1. Kitchen tablet offline since 10:27 (I158). Its Companion battery reading stopped at 76% at 02:08.
2. Three commands were blocked by the permission classifier: a combined read of Update Manager, HomeDeck settings and backups; upstream tests plus a GitHub issue query; a run of the draft config through PG Dash's code. They were not retried. The plan's section 5 and Task 1 cover what is missing.

## Resume point

Owner reads the plan and gives a GREEN LIGHT. Then start at Task 1. The tablet must be online before Task 7.
