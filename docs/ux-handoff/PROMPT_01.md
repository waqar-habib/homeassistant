    Prompt 01 — Read-Only UI Architecture
    Discovery
    Project Habib Home v2.0 • Claude Code Protocol


    1. Context & Pre-Flight Checklist
    Before initiating any commands with Claude Code, complete each prerequisite validation. This
    phase establishes the baseline state and guarantees production isolation.


Verification Item                  Specification                      Acceptance Criteria

Worktree Isolation                 Isolated directory targeting       Working directory is ../
                                   branch ui/liquid-glass-v2          homeassistant-ui-v2. Never
                                                                      execute inside /config root or
                                                                      production branch.

ha-mcp Status                      Model Context Protocol             Read-only connection
                                   connector ha-mcp                   confirmed. Live state polling
                                                                      verified without modification
                                                                      privileges.

Production Scope                   Active production services &       HomeDeck dashboard,
                                   dashboards                         automations, scripts, and entity
                                                                      registries must remain
                                                                      completely untouched.

Execution Plan                     Token-optimized two-stage          Part A executed on Haiku
                                   routing                            (inventory), branch committed;
                                                                      fresh session started on Opus
                                                                      for Part B.



    Pre-Flight Commands (Terminal)

      None‎
      # 1. Confirm current working directory is the dedicated worktree
 pwd
 # Expected output ends with: homeassistant-ui-v2


 # 2. Confirm current active branch
 git branch --show-current
 # Expected output: ui/liquid-glass-v2


 # 3. Ensure clean tree before model attachment
 git status --short




2. Part A: Read-Only Inventory Extraction
  ●​ Target Model: Claude Haiku
  ●​ Context Budget Strategy: Fast discovery pass, low latency, raw entity indexing.
  ●​ Instruction: Copy and paste the block below into your active Claude Code session
         inside ../homeassistant-ui-v2.


 None‎
 You are acting as the Lead Systems Auditor for Project Habib Home v2.0.


 OPERATIONAL BOUNDARY:
 - STRICTLY READ-ONLY. No writes to any YAML files outside of `docs/ux-handoff/`.
 - Absolutely NO Home Assistant service calls that alter entity state, reload
 integrations, trigger automations, or reboot the host.
 - Do NOT touch or edit the production HomeDeck dashboard configuration.


 MISSION:
 Perform a full architectural and entity inventory of the Home Assistant instance
 via local repository inspection and read-only `ha-mcp` tool execution. Document
 your findings in `docs/ux-handoff/ui_inventory.json` (or `docs/ux-handoff/
 ui_inventory.md`).


 TASKS:
 1. System Baseline:
       - Identify HA Core, OS, and Frontend versions.
       - Determine whether Lovelace runs in Storage Mode or YAML Mode (`lovelace:` key
 in `configuration.yaml` or `.storage/lovelace*`).
 2. Dashboards & Person Mappings:
    - Enumerate all active dashboards. Locate `HomeDeck` (mark as PROTECTED / DO
 NOT EDIT).
    - Inspect tracking states for: `person.waqar_habib`, `person.maham_habib`,
 `person.820_purmela`.
 3. Lighting Subsystem:
    - Discover all `light.` entities and light groups.
    - Explicitly separate Nursery lighting entities into an isolated list to
 prevent accidental grouped controls.
 4. Productive Family Domains:
    - Query all `calendar.` and `todo.` entities (specifically grocery and family
 task boards for Maham's interface and Kiosk views).
 5. Kiosk Satellite Subsystem:
    - Audit the `820kiosk` ESPHome node (approximately 108 exposed sensors,
 switches, controls).
    - Locate the Meross charging plug controlling Kiosk battery health, motion-wake
 entities, and ambient schedule automations.
 6. Environmental, Security, & Heavy Appliances:
    - Climate: Nest thermostats (`climate.` entities, operation modes, presets).
    - Access: Garage door opener (`cover.general_garage_door_garage_door`), locks
 (`lock.`).
    - Major Appliances: GE SmartHQ / LG ThinQ appliances (washers, dryers,
 dishwashers, refrigerators).
    - Reliability Flags: Identify all currently `unavailable` or `unknown` entities
 that require defensive UI states.
 7. Custom Resource Audit:
    - Check `ui-lovelace.yaml` or `.storage/lovelace_resources` for legacy HACS
 cards or community frontend dependencies. Note them for reference only; we are NOT
 carrying technical debt forward.


 OUTPUT DELIVERABLE:
 Write the complete findings to `docs/ux-handoff/ui_inventory.md` (or `.json`),
 append summary to `docs/ux-handoff/HANDOFF.md`, and create a clean git commit on
 `ui/liquid-glass-v2`:
 `git add docs/ux-handoff/ && git commit -m "docs(inventory): capture ha-mcp read-
 only ui inventory"`




3. Part B: Architecture & Engineering Plan
  ●​ Target Model: Claude Opus
 ●​ Session Strategy: Clear terminal session or restart Claude Code session to ensure
    context purity.
 ●​ Instruction: Copy and paste the block below into the new Claude Code session
        inside ../homeassistant-ui-v2.


None‎
You are acting as the Principal Frontend Architect for Project Habib Home v2.0.


OPERATIONAL BOUNDARY:
- Do NOT generate production dashboard code, templates, or Lovelace cards in this
pass.
- Base all architectural decisions strictly on `DESIGN_SPEC.md` (v0.1) and the
data collected in `docs/ux-handoff/ui_inventory.md`.
- No writes outside of `docs/ux-handoff/ENGINEERING_PLAN.md`.


MISSION:
Draft a production-grade implementation strategy for the Liquid Glass UI
framework. The architecture must be completely standalone, zero-dependency (no
brittle HACS `card-mod` overrides or third-party glass themes), highly responsive,
and robust under resource-constrained hardware.


DRAFT `docs/ux-handoff/ENGINEERING_PLAN.md` COVERING:


1. Frontend Architecture & Serving Strategy:
   - Evaluate options: Custom Web Components (Vite/Lit single-bundle served from
`/local/ui-v2/`), custom Lovelace panel, or decoupled React/Svelte PWA
communicating via HA WebSocket API.
   - Weigh trade-offs: Asset caching on Home Assistant Companion App (iOS/
Android), performance impact on Raspberry Pi 5 MicroSD I/O, cache invalidation
workflows, and Lovelace integration.
2. Rendering Performance & Token Stratification:
   - Define exact CSS design token implementation strategy (surfaces, border
stroke lights, refraction, blur tiers).
   - Hardware tiering:
        * Full Glass tier: MacBook Air 13" / iPhone (backdrop-filter: blur(24px) with
high-spec vibrancy).
        * Low-Power tier: Redmi Pad 2 Kiosk (lightweight semi-transparent RGBA
fallbacks, disable expensive GPU filter passes to preserve frame budget and
thermal envelope).
3. Component Contract & Entity Mapping:
   - Formalize component contracts for cards: Security Glass Tile, Climate
Capsule, Quick Actions Slider, Todo/Calendar Stack, Media Glass Strip.
     - Map live entity IDs discovered in `ui_inventory.md` into declarative card
  config schemas (ensuring new sensors require zero core JS modifications).
  4. Multi-Persona Routing & Access Enforcement:
     - Architect routing and visibility engine for target user archetypes:
          * Waqar: Full supervisory view, system health, server telemetry, dev
  switches.
          * Maham: Streamlined UI, auto-pinned to Family Calendar, Grocery List,
  nursery quick controls, ambient lighting.
          * Guest / Baby Sitter: Scoped safe controls (climate offsets, living room
  lights, locks status; zero access to admin, automations, or sensitive settings).
          * Redmi Pad 2 Kiosk: Dedicated wall-mount dashboard strategy, screen timeout/
  wake automation binding via `820kiosk` motion sensors.
  5. Coexistence, Sandboxing, & Zero-Downtime Rollback:
     - Define structure ensuring `HomeDeck` remains 100% operational during
  development.
     - Detail immediate fallback plan if the new frontend bundle fails or throws an
  unhandled runtime exception.
  6. Implementation Slices & Milestones:
     - Phase 1: Foundation (Vite/Lit boilerplate, tokens, static container, CSS test
  harness).
     - Phase 2: Primitive Glass Components (base surface, state badges, button
  contracts).
     - Phase 3: Domain Features & Multi-Persona Views (Waqar, Maham, Guest).
     - Phase 4: Kiosk Hardening, Touch Optimization, and Performance Benchmarks.


  OUTPUT DELIVERABLE:
  Commit the final document:
  `git add docs/ux-handoff/ENGINEERING_PLAN.md && git commit -m "docs(architecture):
  propose standalone liquid glass engineering plan"`
  STOP after committing. Await design review.




4. Critique Gate Reminder
Do not write implementation code or modify dashboard YAML configurations upon completion
of Part B.


  None‎
  [Part A: Haiku Inventory] ---> [Commit ui_inventory]
                                          |
                                         v
[Part B: Opus Architecture] --> [Commit ENGINEERING_PLAN.md]
                                         |
                                         v
                         [GATE: Waqar transfers Plan]
                                         |
                                         v
                        [UX Designs by Gemini Review]
                                         |
                          +------------+------------+
                          |                            |
                  [Changes Required]         [Approved: Phase 1]
                          |                            |
                  Re-run Opus Pass           Authorize Prompt 02



 1.​ Extract docs/ux-handoff/ENGINEERING_PLAN.md.
 2.​ Submit the engineering plan to UX Designs by Gemini for verification against
    DESIGN_SPEC.md (v0.1).
 3.​ Validate hardware rendering allocations, persona accessibility, and rollback safeguards
     before generating Phase 1 build prompts.
