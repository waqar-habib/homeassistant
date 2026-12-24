# Test report: Habib Home v2 UI catalog (`ui_v2`)

Run 2026-12-24 00:51 CST. 6 of 6 passed. Build: v2 UI catalog (branch only, not deployed).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | every catalog entity exists in Home Assistant | pass | missing=0 |
| 2 | no never_show entity (804 door, tablet screen) is used in a slot | pass | never_show_used=0 |
| 3 | no floor or house group contains a Nursery or Hatch entity | pass | nursery_in_aggregates=0 |
| 4 | no guest room group contains a Nursery entity | pass | nursery_for_guest=0 |
| 5 | each persona person entity is linked to a user (Q8) | pass | persons_without_user=0 |
| 6 | no calendar has appeared that the catalog does not list | pass | calendars_unlisted=0 |
