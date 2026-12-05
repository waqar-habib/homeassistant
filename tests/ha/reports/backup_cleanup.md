# Test report: Backup clean-up (`backup_cleanup`)

Run 2026-12-05 00:08 CST. 6 of 6 passed. Build: Daily backup clean-up: manual backups older than 3 days are deleted at 4:30 AM, newest 3 always kept.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | daily clean-up automation is on | pass | state=on |
| 2 | clean-up command registered | pass | registered |
| 3 | notify script available | pass | registered |
| 4 | no manual backup older than 3 days is left (newest 3 always kept) | pass | {"ok": true, "dry_run": true, "deleted": 0, "freed_gb": 0.0, "would_delete": 0, "remaining": 0, "manual": 10, "automatic": 7, "errors": []} |
| 5 | automatic backups are still there | pass | {"ok": true, "dry_run": true, "deleted": 0, "freed_gb": 0.0, "would_delete": 0, "remaining": 0, "manual": 10, "automatic": 7, "errors": []} |
| 6 | at least 3 manual backups kept | pass | {"ok": true, "dry_run": true, "deleted": 0, "freed_gb": 0.0, "would_delete": 0, "remaining": 0, "manual": 10, "automatic": 7, "errors": []} |
