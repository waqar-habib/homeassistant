# Test report: Kiosk charging rule (`kiosk_charging`)

Run 2027-01-02 02:24 CST. 11 of 11 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Rule switch exists | pass | state=on |
| 2 | Charging automation exists | pass | state=on |
| 3 | Watch automation is on | pass | state=on |
| 4 | Daily self-test is on | pass | state=on |
| 5 | Failure notice script exists | pass | registered |
| 6 | Plug is available | pass | state=on |
| 7 | Trusted battery reading is a number | pass | state=29 |
| 8 | Trusted reading equals the tablet's own | pass | True |
| 9 | The tablet reported in the last 10 minutes | pass | True |
| 10 | Plug and charging agree (a minute after a change) | pass | True |
| 11 | Stuck, missing and normal readings switch the plug the right way | pass | OK |
