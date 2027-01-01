#!/bin/sh
# Every 20 seconds, send waiting alerts to n8n. A failed one is tried again, less and less often, for about two days.
while true; do
  psql -XAtq -F '|' -c "SELECT id, details FROM private.alerts WHERE next_try <= now() ORDER BY id LIMIT 10" 2>/dev/null |
  while IFS='|' read -r id body; do
    if wget -q -T 15 -O /dev/null --header 'Content-Type: application/json' --post-data "$body" "$ALERT_URL" </dev/null 2>/dev/null; then
      psql -Xq -c "DELETE FROM private.alerts WHERE id = $id" </dev/null
    else
      echo "alert $id not sent, will try again"
      psql -Xq -c "UPDATE private.alerts SET tries = tries + 1, next_try = CASE WHEN tries >= 20 THEN 'infinity' ELSE now() + least(tries + 1, 12) * interval '15 minutes' END WHERE id = $id" </dev/null
    fi
  done
  sleep 20
done
