# Test report: Plain-English notices (`plain_notice`)

Run 2026-12-22 10:16 CST. 6 of 7 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | an entity ID becomes its name | pass | [Upstairs is unavailable] |
| 2 | an unknown ID becomes its words | pass | [does not exist x is off] |
| 3 | plain text is unchanged | pass | [Garage Door is opening now.] |
| 4 | times like 7:30 p.m. are unchanged | pass | [Open at 7:30 p.m. today] |
| 5 | a longer ID is not cut by a shorter one | pass | [does not exist and does not exist two] |
| 6 | deployed macro is loaded (live import) | **FAIL** | HTTP 400: {"message":"Error rendering template: TemplateNotFound: plain_notice.jinja"} |
| 7 | notice script available | pass | registered |
