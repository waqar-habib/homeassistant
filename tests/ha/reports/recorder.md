# Test report: Recorder storage settings (`recorder`)

Run 2026-12-22 13:47 CST. 3 of 3 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | tablet battery level is a number (its history is kept) | pass | state=49 |
| 2 | sun.sun is not recorded (no rows in the last 10 minutes; before the change it had about 3) | pass | 0 |
| 3 | a recorded light still has history (recorder is running) | pass | 200 15 |
