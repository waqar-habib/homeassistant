# Test report: Homeframe go-live and watch (`homeframe`)

Run 2026-12-07 20:49 CST. 15 of 15 passed. Build: Homeframe sidebar fix.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Homeframe add-on is started | pass | state: started |
| 2 | Homeframe answers on the home network | pass | on |
| 3 | home address redirects to the Cloudflare login (not open) | pass | {"lan": true, "access": true, "ha": true, "problems": []} |
| 4 | ha address still answers | pass | {"lan": true, "access": true, "ha": true, "problems": []} |
| 5 | self-test reports no problems | pass | {"lan": true, "access": true, "ha": true, "problems": []} |
| 6 | Homeframe up helper is on | pass | state=on |
| 7 | poller automation is on | pass | state=on |
| 8 | LAN probe shell command registered | pass | registered |
| 9 | down automation is on | pass | state=on |
| 10 | recovered automation is on | pass | state=on |
| 11 | daily self-test automation is on | pass | state=on |
| 12 | self-test shell command registered | pass | registered |
| 13 | notify script available | pass | registered |
| 14 | answers to ha.thehabibfam.cc (I117) | pass | 200 |
| 15 | answers to localhost (I117) | pass | 200 |
