# Engineering plan: Habib Home v2.0 Liquid Glass UI

**Status:** v0.1 draft for Gate 2 review (UX Designs by Gemini, then owner). Not v1.0 until "GREEN LIGHT".
**Inputs:** `DESIGN_SPEC.md` v0.1, `ui_inventory.md` (live, 2026-12-24).
**Design method:** `design-superpowers:design` (`/design`) skill. No `DESIGN.md` or `.ds-context.md` exists, so by its detection this is L0; `DESIGN_SPEC.md` is used as the design constraint. Values not in the spec are marked **[provisional]**. No Figma inspection was done.
**No production code is in this document.** The YAML in section 5 is a schema example.

## 1. Recommendation on one page

| Decision | Recommendation |
|---|---|
| Stack | TypeScript + Lit web components, built with Vite into one hashed ES module |
| Serving | `/config/www/ui-v2/`, loaded as **one Lovelace resource**, shown by **one card in a panel view** of a new storage dashboard |
| Config | Entity map lives in the **dashboard config** (authenticated), never in `/local/` |
| Styling | CSS custom properties on the app root; shadow DOM. No `card-mod`, no theme |
| Data | The `hass` object pushed by HA. No polling |
| Build location | GitHub Actions or the Mac. Never on the Pi |
| Rollback | Change one resource URL, or one kiosk select. HomeDeck is never edited |

## 2. Resolve before Gate 2

| # | Question | Why it matters | Recommendation |
|---|---|---|---|
| Q1 | **Which calendar does the family use?** HA has none | Maham's first tab and the kiosk agenda are empty without it | Name it. iCloud means CalDAV with an app-specific password; Google means the Google Calendar integration. Both add credentials (Tier 3) |
| Q2 | Is HA's top bar acceptable on phones and MacBook? | A panel view keeps HA's header; the spec shows its own floating navigation | Accept for Phases 1 to 3. Decide at cutover (section 3.3) |
| Q3 | Guest view: does a guest get an HA login? | Dashboards are not a permission boundary (D18). A logged-in user can control any entity | **No guest login.** Guest view runs on the kiosk or on a family phone handed over |
| Q4 | Guest lock status: `PROMPT_01` shows it, `DESIGN_SPEC` 4.1 hides it | Conflict between inputs | Hide (spec, safer) |
| Q5 | Blur: spec says 28px nav and 16px card; `PROMPT_01` says 24px | Conflict | Use the spec |
| Q6 | Confirm on every Nursery tap (spec 5.1) slows night use | Maham uses it half-asleep, one-handed | Two-tap arm-and-confirm on the tile (section 7), not a modal |
| Q7 | Kiosk cutover loses HomeDeck features the spec never mentions: doorbell pop-up, cameras, media browse, weather | Regression on the wall tablet | Gemini to add them to the spec or accept the loss in writing |
| Q8 | Which account does the tablet sign in as? | Persona routing keys on the user | Expected: the user linked to `person.kiosk_tablet`. Confirm in Phase 1 |
| Q9 | Surface tokens list two values with no dark/light labels, and Level 0 canvas has no values | Cannot finalise contrast | Gemini to supply (section 4.4) |

## 3. Frontend and serving (area a)

### 3.1 Options

| Option | Auth | Restart to install | Chrome | Verdict |
|---|---|---|---|---|
| A. **Lovelace card in a panel view** | HA session, `hass` object provided | none | HA header stays | **Chosen** for build and soak |
| B. Custom panel (`panel_custom`) | same | yes, plus `configuration.yaml` edit (Tier 3) | full-bleed | Optional at cutover |
| C. Standalone PWA under `/local/` | own OAuth and token storage | none | full-bleed | Rejected: separate login, weak Companion app fit, page is public |
| D. React or Svelte on a separate server | own | none on HA | full-bleed | Rejected: second service to run and patch |

The app is one element, `<habib-app>`, behind two thin hosts (card, panel). Moving from A to B changes the host only.

### 3.2 Choice A by outcome

| Case | What happens |
|---|---|
| Best | No restart at any point. Releases are a resource URL change. Header is acceptable |
| Base | Header is acceptable on phones and Mac; kiosk hides it with `switch.820kiosk_ha_kiosk_mode` (untested) |
| Worst | Header is rejected. Move to B: one restart, one `panel_custom` block, config stays where it is or moves to HA's frontend system data (decide then) |

### 3.3 Header

`switch.820kiosk_ha_kiosk_mode` exists for the tablet. On iPhone and Mac there is no setting in this plan that hides the header without a hack. If the floating dock is required there, choose option B.

### 3.4 Layout in the repo

| Path | Content |
|---|---|
| `ui-v2/` | source, tests, mock harness. Not served by HA |
| `www/ui-v2/habib-ui.<hash>.js` | built bundle. Keep the last 3 |
| dashboard `habib-v2` (HA storage) | catalog, rooms, personas, expected build hash |
| `dashboards/habib-v2/config.json` | exported backup of that dashboard, as HomeDeck's are |

**The worktree is not served by HA.** HA reads `/config` (`main`). Nothing is visible on a device until a reviewed merge puts the bundle in `/config/www/ui-v2/`.
**The worktree path is temporary.** `/config-ui-v2` is in the add-on's container layer and is lost on an add-on restart. Commits survive in `/config/.git`. Recreate with `git -C /config worktree prune && git -C /config worktree add /config-ui-v2 ui/liquid-glass-v2`.

### 3.5 Caching and cache busting

Two caches sit in front of `/local/`:

1. HTTP: `Cache-Control: public, max-age=31 days` (Core 2026.12.3).
2. HA service worker: files outside `/static` and `/frontend_*` use stale-while-revalidate, up to 24 hours (frontend 20261125.7).

Rules that follow:

1. Every release has a new file name (content hash). A `?v=` query would also miss both caches, but hashed names keep earlier builds on disk for rollback, and one name always means one content.
2. Release = update the resource URL through `ha-mcp`. Then reload: iOS app pull-to-refresh, kiosk `button.820kiosk_reload_page` (`_clear_cache` if needed).
3. The dashboard config carries the expected hash. A running older bundle shows "New version. Reload".
4. The kiosk loads through `127.0.0.1:2325`. **Its proxy caching is unknown.** Test in Phase 1.

### 3.6 Raspberry Pi 5 microSD

| Activity | Write load | Control |
|---|---|---|
| Serving the bundle | reads only | |
| `npm install` and builds | thousands of small files | build off the Pi |
| Releases | one file of about 100 to 250 KB **[provisional budget]** | keep 3 |
| Dashboard config saves | one JSON write per change | |
| UI state | browser storage on the device, not on the Pi | |
| Recorder | unchanged; the UI adds no helpers or sensors | |

### 3.7 Public files

`/local/` is served **without login**, and a tunnel hostname is recorded (D39). The bundle must contain no entity IDs, names, user IDs or tokens. All of that goes in the dashboard config.

### 3.8 Data flow

| Data | Method |
|---|---|
| Entity states | `hass` object; re-render only when a referenced state object changes |
| To-do items | to-do list subscription (push) |
| Weather forecast | forecast subscription (push) |
| Calendar events | calendar API, refreshed on entity change **[verify a push option in Phase 1]** |
| History graphs (long-press) | hourly statistics where the sensor has them; else history for one entity, on open only. Recorder keeps 3 days and no media history |
| Countdown text | one timer per page, 30 s, stopped when hidden |

## 4. Tokens and rendering tiers (area b)

### 4.1 Mechanism

All tokens from spec 2.2 are custom properties on the app root. Custom properties pass through shadow DOM, so no component needs overrides. Three tier blocks and two colour modes redefine them. Components use tokens only; a lint rule rejects raw colours, radii and blur values.

### 4.2 Tiers

| Token | `full` (Mac, iPhone) | `lite` (Redmi Pad 2) | `solid` (accessibility) |
|---|---|---|---|
| Card surface | spec standard value | `rgba(20,28,45,0.88)` | `#0F172A` / `#FFFFFF` |
| Nav surface | spec standard value | `rgba(15,23,42,0.94)` | solid |
| Card blur | `blur(16px) saturate(140%)` | **none** | none |
| Nav blur | `blur(28px) saturate(180%)` | `blur(8px)` | none |
| Card radius | 20px | 16px | per device |
| Animation | transitions 150 to 250 ms | 150 ms, no looping effects, no moving background | none |

Both `backdrop-filter` and `-webkit-backdrop-filter` are emitted.

### 4.3 Choosing the tier (first match wins)

1. The viewer's "Reduce transparency" switch in the app (stored on that device).
2. The persona's configured tier (kiosk = `lite`). No user-agent sniffing.
3. `prefers-reduced-transparency: reduce` gives `solid`.
4. No `backdrop-filter` support gives `solid`.
5. Otherwise `full`.

**Step 1 is required, not optional.** Safari and iOS WebView do not support `prefers-reduced-transparency` (MDN browser data). The media query in spec 2.3 does nothing on either iPhone.

Blur budget **[provisional]**: 2 navigation layers and 12 blurred cards on screen. Cards past 12 use the flat fill. Blurred layers are never nested.

### 4.4 Contrast check of the spec tokens (WCAG ratios, computed)

| Case | Result | Change needed |
|---|---|---|
| Primary text on dark glass, any backdrop | 5.3 to 18.3. Pass | |
| Secondary `#94A3B8` on `0.65` navy over a bright backdrop | 2.2. **Fail** | keep Level 0 dark and controlled; no photos behind glass; or raise opacity |
| Accents as text in light mode (amber 1.7, cool 2.1, heat 2.7, secure 1.9) | **Fail** | darker light-mode text variants; keep spec hues for fills only |
| Alert `#E11D48` as text on navy (3.1 to 4.1) or on kiosk glass (2.5) | **Fail** for small text | filled badge with white text (4.7) plus icon and word |

### 4.5 Accessibility floor

1. Touch targets 44x44 px minimum; kiosk 56x56 px **[provisional]**.
2. State is shown by icon and word, never colour alone.
3. Visible focus ring and full keyboard use on the Mac.
4. `prefers-reduced-motion` honoured.
5. Haptics use HA's `haptic` event, which the iOS Companion app handles (`navigator.vibrate` does not work on iOS). Verify on device.
6. Font: system stack **[provisional]**; the spec names none. No web font download.

## 5. Component contracts (area c)

### 5.1 Rules every slot follows

| Rule | Contract |
|---|---|
| Entity-agnostic | A component receives roles and entity IDs from config. Its code contains no entity ID |
| States | `ready`, `pending`, `idle`, `offline`, `error`. Same box size in all five |
| Availability | `unavailable` or missing = offline. `unknown` = offline for lights, locks, covers, climate; normal for buttons, scenes, events; idle for appliance readings |
| Offline | muted tile, "Offline" badge, controls disabled, no layout shift (spec 5.3) |
| Pending | shown from tap until the state changes; after 10 s, "Didn't respond" with retry. No optimistic success for locks or garage |
| Guard | `none`, `confirm`, `isolated` (Nursery) |
| One action path | Components never call services. They ask one `act()` function that applies guards, expands groups, checks the Nursery list, then calls HA with explicit entity IDs |
| Default deny | Nothing appears because it was discovered. Only configured entities are shown |

Adding a device is a config edit. Adding a new *kind* of device needs a new component.

### 5.2 Slots and live mapping

| Slot | Props (roles) | Behaviour | Live entities |
|---|---|---|---|
| Light tile | `entity`, `name?`, `icon?` | tap toggles; drawer: brightness, colour temperature if supported; long-press: detail sheet | lamps in inventory 3.2 |
| Room module | `name`, `group`, `lights[]` | header toggles the group; tiles inside | `light.*_lights` room groups |
| Quick actions | `scenes[]`, `buttons[]` | capsule chips | `scene.turn_on_lights`, `scene.turn_off_lights`, `scene.i_m_home`, `scene.i_m_leaving` |
| Security tile | `entity`, `kind: lock or cover`, `door_sensor?`, `battery?` | tap opens a sheet; action needs a second, labelled button; focus starts on Cancel. No stop button for the garage | `lock.living_room_front_door`, `cover.garage_door`, `binary_sensor.garage_door_door_open` |
| Climate capsule | `entity`, `temperature`, `hold_until`, `limits` | one handle in heat or cool, two in heat_cool, none when off; write on release, not while dragging; show "Setting holds until 14:10" only when the time is ahead | `climate.downstairs`, `climate.upstairs`, `input_datetime.climate_hold_until_*` |
| Appliance status | `status`, `remaining?`, `remaining_kind: timestamp or hours`, `active_states[]`, `remote_flag?` | display only. Remaining time and timeline show **only** in an active state; done pill at completion | washer, dryer, dishwasher, oven, microwave, fridge door, litter box |
| Checklist | `todo` | add, check, reorder; push updates; done items folded | `todo.shopping_list` |
| Agenda | `calendars[]`, `days` | scroll-locked list; "No calendar connected" until Q1 | none yet |
| Media strip | `players[]`, `controls` | volume and play/pause; Nursery player excluded | `media_player.living_room_homepod`, `..._master_bedroom_homepod`, `..._living_room_tv_box` |
| Kiosk status pill | `voice`, `charger`, `battery`, `motion` | voice: idle, listening, processing, `responding` shown as "Speaking"; charger "Charging" or "On battery" with the percentage | `assist_satellite.820kiosk_assist_satellite`, `switch.kiosk_charger`, `sensor.kiosk_battery_level`, `binary_sensor.820kiosk_motion` |
| Glance header | `weather`, `next_prayer` | read only **[addition, not in spec]** | `weather.forecast_home`, `sensor.next_prayer` |
| Navigation shell | `tabs[]`, `layout: dock, topbar or rail` | section 6 | |
| Detail sheet (Level 1) | any slot | history, attributes; returns focus on close | |

### 5.3 Appliance traps found in live data

1. Dishwasher reads 4.3 hours remaining while mode is Off. Gate on the mode.
2. LG times are timestamps; GE times are hours. `remaining_kind` is required.
3. The GE and myQ integrations have updates pending. Re-check IDs after them.

### 5.4 Climate "resume automated" (spec 5.4)

No service ends a hold today. Do **not** have the UI write the helper directly. Ship the badge first; add `script.climate_resume_now` as a separate backend change (climate setpoints are Tier 3). The adaptive rule acts only when the house is away or someone is heading home, so the label must not imply a running schedule. Nest schedules live in Google and HA cannot see them.

### 5.5 Config shape (example only)

```yaml
type: custom:habib-app
build: "<expected bundle hash>"
nursery:            # isolation list, see section 7
  areas: [nursery]
  integrations: [ha_hatch]
  entities: [light.nursery_lights, scene.story_time, switch.noor_s_bedtime,
             switch.nursery_hatch_brown_noise, switch.hatch]
never_show: [lock.804_front_door, switch.804_front_door_1_touch_locking,
             switch.804_front_door_keypress_beep, light.820kiosk_screen]
rooms:
  - id: living_room
    name: Living Room
    group: light.living_room_lights
    lights: [light.living_room_floor_lamp, light.living_room_side_table]
personas:
  family:
    users: ["<user id>"]
    tier: auto
    tabs: [calendar, groceries, lights]
```

Rooms are listed in config because HA areas cannot be used: several areas are functional (Appliances, Security, Climate) and most rooms have no floor assigned.

## 6. Personas, routing and layout (area d)

### 6.1 Routing

1. One dashboard, one config, one bundle.
2. Persona = the signed-in HA user ID matched against the config.
3. Unknown user gets the **Guest** view, the narrowest one.
4. Admin users may preview another persona with `?persona=`.
5. Each person sets `habib-v2` as their default dashboard in their own profile, after cutover. Nothing is forced on other users.

**This is a presentation filter, not security** (D18). Maham keeps admin rights, as the spec requires. Kiosk and guest users can still reach other entities through HA itself.

### 6.2 Persona matrix

| Capability | Waqar | Maham | Kiosk | Guest |
|---|---|---|---|---|
| Lights (household) | all | all rooms, one tap | scenes and room groups | living room and kitchen |
| Nursery | isolated section | isolated section inside Lights | hidden **[provisional]**: spec 4.1 does not list it for the kiosk | **hidden** |
| Climate | both | hidden (spec: 3 tabs) | read only **[provisional]** | upstairs, plus or minus 2 °F **[provisional]** |
| Lock and garage | yes, confirm | hidden | status, confirm to act **[provisional, Gemini to decide]** | hidden |
| Appliances | yes | hidden | active ones only | hidden |
| Calendar, groceries | yes | first two tabs | yes | hidden |
| Media volume | yes | hidden | yes | living room HomePod only |
| Diagnostics, automation bypasses (`switch.adhan_pause`, `switch.skip_evening_lights_tonight`; confirm) | yes | hidden | hidden | hidden |
| Tier | full | full | lite | device default |

Guest climate changes the whole upstairs, including Game Room and Study. Label it "Upstairs".

### 6.3 Layouts (`/design` layout composer)

| Persona, device | Pattern | Zones | Navigation |
|---|---|---|---|
| Waqar, iPhone 15 Plus | single column, stacked | glance header; alerts (only when present); quick actions; rooms; climate; security; appliances | floating bottom dock: Home, Rooms, Climate, Security, System |
| Waqar, MacBook Air 13" | card grid, 12 columns, 3 to 4 cards across | same zones side by side; System adds diagnostics | top bar |
| Maham, iPhone | 3 tabs, one job each | Calendar (agenda); Groceries (add field fixed at thumb height, list); Lights (room groups first, tiles below, Nursery section last) | bottom dock, 3 items; opens on Calendar (spec order) |
| Kiosk, 16:10 landscape | fixed rail + 3 columns, no page scroll | rail; lights and scenes; agenda; groceries; status pill and glance header | left rail |
| Guest | single column | living lights; volume; upstairs temperature | none |

Kiosk CSS viewport has not been measured. Phase 1 reads it from the device before any layout is fixed.

### 6.4 Heuristic findings on the proposed structure

| # | Heuristic | Finding | Severity | Adjustment |
|---|---|---|---|---|
| 1 | Error prevention | Area or "all" targeting could reach the Nursery or Hatch | P0 | one action path with the isolation check |
| 2 | Error prevention | Garage and lock on a wall tablet within a child's or guest's reach | P0 | confirm sheet; consider hold-to-confirm on kiosk |
| 3 | Visibility of status | Cloud devices (myQ, LG, GE, AiDot) respond slowly or not at all | P1 | pending and "Didn't respond" states |
| 4 | Honest | Calendar tab with no calendar; climate status with no data | P1 | say "not connected"; omit the status line |
| 5 | Consistency | Two dashboards during soak | P2 | v2 labelled "Preview" in the sidebar |
| 6 | Match real world | Entity friendly names include device jargon | P2 | names set in config |

**Gap detector:** there is no existing component library for this, so every slot in 5.2 is new. The removed Habib Glass cards are in git history and are a reference only.

## 7. Nursery and safety guardrails

1. **Isolation list** = area Nursery, plus everything from `ha_hatch`, plus the explicit entities in 5.5, plus members of `light.nursery_lights`. The area alone is not enough: the Hatch is in Master Bedroom.
2. Aggregates use only `light.indoor_lights`, `light.downstairs_lights`, `light.upstairs_lights` and room groups. Before each call the app expands the group. If any member is on the isolation list, the call is refused and an error is shown. This catches a later group edit.
3. Never `entity_id: all`, never an area or floor target.
4. Nursery tile: first tap arms it ("Tap again to turn off", 4 s); second tap acts. Brightness changes apply on release through the same step. Gemini may require a modal instead (Q6).
5. Lock and garage always confirm. Entities in `never_show` are dropped even if configured elsewhere.
6. Appliance remote start and the Hatch ID in issue I154 are not exposed.

## 8. Coexistence with HomeDeck and rollback (area e)

| Stage | HomeDeck | v2 |
|---|---|---|
| Build | daily driver | not visible in HA |
| Soak | daily driver | extra sidebar entry, opt-in |
| Cutover, per device | stays installed, one tap away | chosen as default |

Rules: no edit to HomeDeck settings, files or its safety check. v2 uses its own dashboard, resource and folder.

| Failure | Fallback | Time |
|---|---|---|
| Bad release | set the resource URL to the previous hash, reload | about 1 minute |
| One component throws | error boundary shows that tile as failed; the rest works | automatic |
| Whole bundle fails to load | HA shows a card error. Use HomeDeck from the sidebar | immediate |
| Kiosk unusable | set `select.820kiosk_dashboard_view` and `_default_dashboard` back to `homedeck` (possible remotely) | about 1 minute |
| Remove v2 | delete the dashboard and resource; `git revert` the bundle merge | minutes |

A kiosk watchdog (app sends no heartbeat, automation switches back to HomeDeck) is possible later. It needs an automation and is not in this plan.

## 9. Phases and acceptance (area f)

Every phase adds cases to `tests/ha/suites/ui_v2.yaml` (read only), runs `tests/ha/run.py ui_v2 --notify`, and ends with a screenshot review where UI changed (`CLAUDE.md` rules 10 to 12).

| Phase | Spec | Scope | Acceptance | Approval |
|---|---|---|---|---|
| 0 Decisions | Gate 2 | Q1 to Q9 | answers recorded | owner, Gemini |
| 1 Foundation | 3A | `ui-v2/` scaffold, tokens, tier engine, shell, mock harness with recorded states, CI build | builds in CI; three tiers render in the harness; contrast table passes; bundle has no entity IDs; kiosk viewport, user and proxy caching measured | Tier 2 for the first test dashboard |
| 2 Primitives | 3B | slots in 5.2, one action path | unit tests: Nursery refused in every aggregate, `never_show` dropped, all five states per slot, no service call outside `act()` | none (harness only) |
| 3 Personas | 3C | Waqar, Maham, Guest | each persona shows only its column in 6.2; config IDs all exist; live checks on lamps only, with the owner present | Tier 2; live device tests need the owner |
| 4 Kiosk | 3D | rail layout, `lite` tier, status pill | 0 blurred cards; scrolling stays smooth under remote DevTools (target p95 frame under 20 ms **[provisional]**); 24 h soak with no reload loop; battery temperature within 3 °C of HomeDeck; no page scroll | kiosk settings per `CLAUDE.md` |
| 5 Cutover | Gate 4 | side-by-side checklist against HomeDeck | owner and Maham sign off; 1 week soak; rollback rehearsed once | **Tier 3, GREEN LIGHT** |

## 10. Risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Calendar not connected | certain today | high | Q1 first |
| R2 | v2 rebuilds what HomeDeck already does (glass look, rooms, security, appliances, doorbell) | certain | high effort | agree the gap list (Q7); stop at Phase 3 review if the value is not clear |
| R3 | Persona view mistaken for access control | medium | high | state it; no guest login |
| R4 | Stale bundle on a device after release | medium | medium | hashed names, build check |
| R5 | Kiosk performance or memory (728 MB free) | medium | medium | `lite` tier, measure in Phase 1 |
| R6 | Cloud integration updates or outages rename or drop entities | medium | medium | config validation suite; offline states |
| R7 | Frontend internals change in a monthly HA release | medium | medium | rely only on `hass`, `setConfig`, `callService`, subscriptions; no HA internal components |
| R8 | Worktree lost on add-on restart | medium | low if committed | commit at each step |

## 11. Deviations from the input prompts

| Input said | What happened |
|---|---|
| Part A on Haiku, Part B in a fresh Opus session | Both ran in one unattended session on one model (Sonnet 5.6) |
| Worktree `../homeassistant-ui-v2` | `/config-ui-v2`, per the run instruction |
| Two separate commits | One commit, per the run instruction |
