DESIGN_SPEC.md (v0.1) — Project Habib
Home v2.0 Liquid Glass UI
Architectural Specification, Component Design Grammar, and Persona View Matrix



1. Document Control & Boundaries

1.1 Metadata & Roles
   ●​ Program: Project Habib Home v2.0 (UI Workstream)
   ●​ Author / Design Lead: UX Designs by Gemini (Authoring living specification & QA
      review only; zero direct code edits or production deployments)
   ●​ Client / Product Owner: Waqar Habib
   ●​ Engineering Execution: Claude Code (operating in dedicated UI Git worktree on
       branch ui/liquid-glass-v2, connected via ha-mcp)
   ●​ Document Version: v0.1 (Initial Living Specification, pending Prompt 01 Discovery)
   ●​ Effective Date: December 23, 2026


1.2 Isolation & Coexistence Rules
   ●​ Parallel Operation: Coexistence with Infra by Gemini (v2.4.0 UAT). The existing
       dashboard (HomeDeck) remains the operational daily driver for household occupants
       until formal cutover sign-off.
   ●​ Blast Radius Guardrail: No edits to HomeDeck, active Lovelace configurations,
       production scripts, or the main Git branch are permitted during discovery, token
       development, or component assembly.
   ●​ Architecture Independence: Zero dependency on third-party Lovelace store themes,
       bloated monolithic CSS community themes, or unmaintainable deep card-mod
       overrides. The system is designed as an isolated, modular, component-based UI token
       layer.



2. Liquid Glass Design Grammar & Token System
The Liquid Glass UI adapts translucent material surfaces and optical refraction physics to
responsive Web and Home Assistant viewports, establishing clear visual hierarchy while
preserving rendering performance.
                   2.1 Surface Elevation Hierarchy
                       ●​ Level 1 — Elevated Transient Layer: Modals, confirm dialogs, climate adjustment
                          wheels, and quick-setting bottom sheets. Highest specular reflection, deep backdrop
                          blur, and prominent elevation shadows.
                       ●​ Level 2 — Navigation & Control Layer: Floating glass pill bars, sticky header rails, and
                          persistent contextual dock drawers. Floats above primary content with crisp specular
                          edge boundaries.
                       ●​ Level 3 — Primary Content Layer: Entity cards, room modules, grocery lists, and
                          calendar agendas. Low-alpha fill with high contrast text legibility.
                       ●​ Level 0 — Base Canvas: Ambient canvas with responsive dark/light day-night
                          gradients.


                   2.2 Core Design Tokens

Token Name                      Standard Value (macOS / iOS)        Kiosk Variant (Redmi Pad 2)         Purpose & Usage Notes

--lg-surface-glass              rgba(255, 255, 255,                 rgba(20, 28, 45, 0.88)              Primary content surface; higher
                                0.08) / rgba(15, 23, 42,                                                opacity on kiosk to save GPU
                                0.65)                                                                   rasterization cycles


--lg-surface-nav                rgba(255, 255, 255,                 rgba(15, 23, 42, 0.94)              Floating pill docks and
                                0.16) / rgba(30, 41, 59,                                                navigation bars
                                0.72)

--lg-blur-nav                   backdrop-filter:                    backdrop-filter:                    High-end GPU glass refraction
                                blur(28px) saturate(180%)           blur(8px)                           on Apple hardware; capped on
                                                                                                        kiosk to lock 60 FPS

--lg-blur-card                  backdrop-filter:                    backdrop-filter: none               Disabled blur on wall-mount
                                blur(16px) saturate(140%)                                               tablet to prevent compositor
                                                                                                        thread pipeline drops

--lg-border-specular            1px solid rgba(255, 255,            1px solid rgba(255, 255,            Directional top-lit specular edge
                                255, 0.22)                          255, 0.12)                          simulating incident light
                                                                                                        refraction

--lg-radius-capsule             9999px                              9999px                              Floating tabs, state badges, pill
                                                                                                        actions, and quick chips

--lg-radius-card                20px                                16px                                Interactive entity tiles and
                                                                                                        nested container modules
Token Name                       Standard Value (macOS / iOS)         Kiosk Variant (Redmi Pad 2)      Purpose & Usage Notes

--lg-radius-sheet                28px 28px 0px 0px                    20px                             Elevated bottom sheets and
                                                                                                       modal popups

--lg-text-primary                #F8FAFC (Dark) / #0F172A             #F8FAFC                          Core readable labels, numerical
                                 (Light)                                                               telemetry, and states

--lg-text-secondary              #94A3B8 (Dark) / #475569             #94A3B8                          Subtitles, entity domains,
                                 (Light)                                                               battery percentages, and
                                                                                                       timestamps

--lg-accent-lighting             #FBBF24 (Warm Amber Glow)            #FBBF24                          Active light tiles, dimmer track
                                                                                                       indicators

--lg-accent-climate              #38BDF8 (Cool) / #FB7185             #38BDF8 / #FB7185                Nest dual-setpoint tracks, mode
                                 (Heat)                                                                ribbons

--lg-accent-security             #34D399 (Armed/Secure)               #34D399                          Locks, garage doors, barrier
                                                                                                       sensors

--lg-accent-alert                #E11D48 (Critical Danger)            #E11D48                          System warnings, offline critical
                                                                                                       safety items


                    2.3 Accessibility, Contrast & Fallback Matrix
                       ●​ Reduce Transparency Mode: Media query @media (prefers-reduced-
                           transparency) automatically forces --lg-surface-glass to solid #0F172A (dark)
                           or #FFFFFF (light), disabling all backdrop filters.
                       ●​ High-Contrast Accommodations: All critical badges utilize dual-channel indication
                          (distinct iconography + text string), eliminating single-color dependency.
                       ●​ Palette Disambiguation: Tomato red is banned from generic food, grocery, or progress
                           indicators to preserve #E11D48 exclusively for household safety and security breach
                           alerts.



                    3. Component-First Contract (Scalable, Entity-Agnostic)
                    Every UI element is implemented as an entity-agnostic slot pattern. Adding future Zigbee,
                    Matter, or Wi-Fi devices requires only metadata updates rather than custom card layout
                    rewrites.
3.1 Reusable UI Primitives
   ●​ Action / Light Tile Slot:
         ○​ Header: Domain icon, localized entity friendly name.
          ○​ State Indicator: Capsule badge displaying state (e.g., On, Off, Unavailable).
         ○​ Quick Tap: Primary bounding box toggles binary power.
         ○​ Drawer Expansion: Integrated slider drawer for brightness and color
            temperature controls without opening full popups.
         ○​ Long-Press: Dispatches Level 1 transient modal with advanced attributes and
            history graphs.
   ●​ Climate / Environment Slot:
         ○​ Configured specifically for Nest thermostat integrations.
         ○​ Displays ambient temperature, dual-setpoint interactive slider (heat/cool
             bands), and operating status (idle, heating, cooling).
          ○​ Explicit 3-hour manual hold badge and quick-resume automation hook.
   ●​ Appliance / Status Slot:
          ○​ Standardized status display for GE SmartHQ (oven, microwave, dishwasher)
               and LG ThinQ (refrigerator, washer, dryer).
          ○​ Remote-enable verification flag, dynamic cycle timeline indicator, remaining run
               duration, and completion pill alert.
   ●​ Utility / List Slot:
          ○​ Two-way interactive checklist for shared household Grocery and Todo lists.
          ○​ Scroll-locked upcoming agenda view for Family Calendar entries.
   ●​ Kiosk / Voice Status Slot:
          ○​ Dedicated pill showing local voice assistant pipeline state (Idle, Listening,
             Processing, Speaking).
         ○​ Real-time tablet charging management badge (Meross smart-plug 30–80%
            battery lifecycle automation status).
         ○​ Ambient motion wake feedback display.
   ●​ Responsive Navigation Shell:
         ○​ Handheld (iPhone 15 Plus / iPhone 18 Pro Max): Floating bottom glass capsule
            dock with tactile haptic feedback.
         ○​ Desktop (MacBook Air 13"): Responsive top utility bar with expandable drawer
            or collapsable sidebar navigation.
         ○​ Kiosk (Redmi Pad 2): Persistent left-hand pinned glass rail optimized for
            landscape touch interaction.
          4. Persona & Device Matrix (Multi-User Views)

           None‎
                               ┌────────────────────────────────────────────────┐
                               │          Liquid Glass UI Navigation Shell            │
                               └───────────────────────┬────────────────────────┘
                                                          │
                    ┌───────────────────────────────┼───────────────────────────────┐
                    ▼                                     ▼                                    ▼
            ┌───────────────┐                    ┌───────────────┐                    ┌───────────────┐
            │ Waqar (Admin) │                    │ Maham (Clean) │                    │ Kiosk (Tablet)│
            │ Full Telemetry│                    │ Focused 3-Tab │                    │ 820kiosk ESP      │
            └───────┬───────┘                    └───────┬───────┘                    └───────┬───────┘
                    │                                     │                                    │
            ┌───────┴───────┐                             │                                    │
            │ iPhone 15 Plus│                             │                                    │
            │ MacBook Air 13│                             │                                    │
            └───────────────┘                             │                                    │
                                                 ┌───────┴───────┐                    ┌───────┴───────┐
                                                 │iPhone 18 Pro M│                    │   Redmi Pad 2     │
                                                 └───────────────┘                    └───────────────┘




          4.1 Persona Access & View Specifications

Persona                 Primary Devices                       View Configuration                   Access Scope & Behavioral Details

Waqar                   iPhone 15 Plus, MacBook Air 13"       Full Administrative Dashboard        Complete infrastructure
                                                                                                   oversight. Dynamic multi-
                                                                                                   column responsive telemetry on
                                                                                                   MacBook Air; stacked thumb-
                                                                                                   zone tiles on iPhone. Full control
                                                                                                   over lighting, climate, locks,
                                                                                                   Door A (garage), appliances,
                                                                                                   developer diagnostics, and
                                                                                                   automation bypasses.

Maham                   iPhone 18 Pro Max                     Simplified 3-Tab View                Retains underlying admin
                                                              (Calendar, Groceries,                privileges for household
                                                              Lights)                              operational convenience, but
                                                                                                   presents an uncluttered, high-
                                                                                                   speed interface with zero
Persona              Primary Devices                     View Configuration                 Access Scope & Behavioral Details

                                                                                            engineering noise. Single-tap
                                                                                            light toggles organized by room
                                                                                            group.

Guest                Personal Visitor Mobile             Safe-Controls Minimal View         Read/toggle access limited to
                                                                                            common living area lights,
                                                                                            media volume, and guest room
                                                                                            climate. Security systems,
                                                                                            garage controls, smart locks,
                                                                                            appliance remotes, and system
                                                                                            metrics are strictly hidden.

Kiosk                Wall-Mounted Redmi Pad 2            Landscape Static Glance &          Integrated via ESPHome
                                                         Control                            820kiosk gateway (108 entities,
                                                                                            person.820_purmela,
                                                                                            device_tracker.kiosk).
                                                                                            Landscape-locked daily driver:
                                                                                            quick light scenes, grocery
                                                                                            checklist, calendar agenda
                                                                                            glance, and voice pipeline
                                                                                            indicators.



          5. Hard Household Constraints & Safety Guardrails

          5.1 Nursery Device Isolation (Mandatory Safety Rule)
            ●​ Nursery lighting, white noise machines, and nursery smart plugs must never be linked
               into aggregate room groups (e.g., "All Downstairs Lights", "Indoor Off", or bulk evening
               shutoff macros).
            ●​ Every Nursery element requires isolated confirmation wrappers and dedicated tile
               boundaries to prevent accidental shutoffs or sudden brightness changes during sleep
               routines.


          5.2 MicroSD Write Lifecycle Hygiene
            ●​ The Home Assistant system runs on a Raspberry Pi 5 (8GB) utilizing a MicroSD card
               prior to project INFRA-SSD-01.
   ●​ The UI layer must strictly avoid high-frequency frontend state polling, recurring CSS
      redraw event loops, or aggressive local log writes.
   ●​ Sensor historical graphs must consume pre-aggregated recorder states rather than
      requesting raw data streams.


5.3 Offline Resilience & Flapping Entity Protection
   ●​ Transient Zigbee, Matter, or AiDot Wi-Fi devices must fail gracefully.
   ●​ An unavailable or unreachable entity state must render an inline muted badge
      (Offline) within its standard layout bounds, without shifting adjacent layout tiles or
      collapsing cards into blank visual artifacts.


5.4 Manual Hold & Human Override Visibility
   ●​ Climate setpoints and schedule overrides must clearly display active hold durations
      (e.g., Hold: 2h 15m remaining).
   ●​ Automated schedules must provide an explicit, visible one-tap bypass to restore
      default automated operations without requiring navigation into deep entity setting
      pages.



6. Review Gates & Next Steps

6.1 Governance & Execution Pipeline
   ●​ Gate 1 — Current Step: Completion of Prompt 01 Discovery via Claude Code.
         ○​ Automated entity census via Haiku inventory pass.
          ○​ Synthesis of concrete technical plan in ENGINEERING_PLAN.md via Opus.
   ●​ Gate 2 — Architectural Sign-Off: UX Designs by Gemini validates
      ENGINEERING_PLAN.md against this design specification, ensuring compliance with
      token structures, slot contracts, and safety isolation guardrails.
   ●​ Gate 3 — Phased Implementation: Execution within worktree branch ui/liquid-
      glass-v2:
          ○​   Phase 3A: Global CSS Glass Token Library & Media Query Engine.
          ○​   Phase 3B: Reusable Component Slot Primitives.
          ○​   Phase 3C: Persona-Specific Dashboard Views (Waqar, Maham, Guest).
          ○​   Phase 3D: Redmi Pad 2 Kiosk Hardware Adaptation & Wall-Mount QA.
   ●​ Gate 4 — Production Cutover: Formal side-by-side validation against HomeDeck prior
      to merge and primary dashboard cutover.
