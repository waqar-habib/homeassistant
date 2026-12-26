# Test report: PG Dash (`pg_dash`)

Run 2026-12-26 00:51 CST. 9 of 9 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings, no missing devices, reviewed version | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | ............ ---------------------------------------------------------------------- Ran 12 tests in 0.007s  OK |
| 3 | PG Dash and Guest pages exist | pass | True True |
| 4 | both card files registered | pass | True True |
| 5 | live pages match the saved files | pass | True True |
| 6 | daily check is on | pass | state=on |
| 7 | check command registered | pass | registered |
| 8 | tablet page helper exists | pass | state=camera.outdoor_front_door_live_view |
| 9 | doorbell on tablet is on | pass | state=on |
