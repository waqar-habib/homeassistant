# Test report: Garage left open (`garage_left_open`)

Run 2026-12-22 11:03 CST. 27 of 27 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | nobody home: first notice limit is 15 min | pass | 15 |
| 2 | someone home by day: limit is 60 min | pass | 60 |
| 3 | someone home at 22:00: night limit 15 min | pass | 15 |
| 4 | someone home at 04:00: night limit 15 min | pass | 15 |
| 5 | someone home at 05:00: day limit 60 min | pass | 60 |
| 6 | repeat is 30 min when nobody home | pass | 30 |
| 7 | repeat is 120 min when someone home by day | pass | 120 |
| 8 | 2026-12-10 case: open 61 min, someone home, 13:55, first notice is due | pass | [yes] |
| 9 | open 59 min, someone home, day: not yet | pass | [] |
| 10 | open 16 min, nobody home: due | pass | [yes] |
| 11 | open 10 min, nobody home: not yet | pass | [] |
| 12 | nobody home, last notice 20 min ago: no repeat yet | pass | [] |
| 13 | nobody home, last notice 30 min ago: repeat due | pass | [yes] |
| 14 | someone home by day, last notice 100 min ago: no repeat yet | pass | [] |
| 15 | text 25 minutes | pass | 25 minutes |
| 16 | text 1 hour | pass | 1 hour |
| 17 | text 3 hours 33 minutes (2026-12-10 case) | pass | 3 hours 33 minutes |
| 18 | text 1 hour 1 minute | pass | 1 hour 1 minute |
| 19 | left-open notice rule is on | pass | state=on |
| 20 | closed notice rule is on | pass | state=on |
| 21 | daily self-test is on | pass | state=on |
| 22 | last-notice helper exists | pass | state=2000-01-01 00:00:00 |
| 23 | notified flag exists and is off | pass | state=off |
| 24 | garage door reachable | pass | state=closed |
| 25 | household notice script available | pass | registered |
| 26 | open time stored as text still gives minutes open (I151) | pass | True |
| 27 | no arithmetic on the open time as text (guards the I151 fix) | pass | False |
