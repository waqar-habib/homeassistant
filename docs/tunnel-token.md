# Renew the Cloudflare tunnel token

The token lets a machine serve `ha.thehabibfam.cc`. It lives in `secrets.yaml` as `cloudflared_tunnel_token`; the Cloudflared app only refers to it. Renew it when someone else may have seen it. Tier 3.

**Impact:** the public address is down from step 1 until step 3 is done, about 3 minutes. The house network, Home Assistant and all automations keep running.

1. **Cloudflare (owner):** Networking, Tunnels, `ha-pi5`, Overview, card "Tunnel token", **Rotate token**. Tick **Also disconnect existing replicas**, confirm, copy the new token.
2. **Terminal on the Pi 5 (owner):** open a shell in the Claude Terminal app, outside the chat (typing `!` in the chat would put the token in the transcript), and run

   ```
   python3 /config/tools/cloudflare_tunnel_token.py
   ```

   Paste the token at the hidden prompt. Nothing appears while pasting. The script refuses the old token and a token of another tunnel.
3. Wait for "Done: the tunnel is connected with the new token."
4. **Check (Claude):** `python3 tests/ha/run.py tunnel`.

**If it does not connect:** run step 2 again with a fresh copy. The old token cannot come back once it is rotated, so the way out is always another rotation. Until then use Home Assistant at home (`http://192.168.1.36:8123`).

Backups made before the change still contain the old, dead token. Source: Cloudflare's "Tunnel permissions" page and the documentation of the Cloudflared app, read 2026-12-30.
