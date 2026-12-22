# Test report: Plain-English notices (`plain_notice`)

Run 2026-12-22 13:47 CST. 7 of 7 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | an entity ID becomes its name | pass | [Upstairs is unavailable] |
| 2 | an unknown ID becomes its words | pass | [does not exist x is off] |
| 3 | plain text is unchanged | pass | [Garage Door is opening now.] |
| 4 | times like 7:30 p.m. are unchanged | pass | [Open at 7:30 p.m. today] |
| 5 | a longer ID is not cut by a shorter one | pass | [does not exist and does not exist two] |
| 6 | deployed macro is loaded (live import) | pass | [does not exist x] |
| 7 | notice script available | pass | registered |
