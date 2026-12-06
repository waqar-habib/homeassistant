#!/bin/sh
# Read-only health check for the Claude Remote always-on servers (D105, I115).
# Run inside the Claude Remote add-on terminal. Does not attach or change anything.
for r in budgeter hijrah homeassistant resume-agent; do
  echo "=== $r"
  if tmux has-session -t "rc-$r" 2>/dev/null; then
    tmux capture-pane -p -t "rc-$r" | grep -v '^[[:space:]]*$' | tail -3 | cut -c1-70
  else
    echo "MISSING: no tmux session rc-$r"
  fi
done
echo "=== processes"
ps aux | grep "[r]emote-control" | wc -l
