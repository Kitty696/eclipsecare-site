#!/bin/bash
# Run on the server: "test.sh start" adds two made-up accounts and prints what test.mjs needs. "test.sh clean" removes all test rows.
set -euo pipefail; cd "$(dirname "$0")"; . ./.env
q() { docker compose exec -T db psql -v ON_ERROR_STOP=1 -XAtq -U postgres "$@"; }
if [ "$1" = start ]; then
  PW="Test-$(openssl rand -hex 12)A"
  for n in a b; do
    docker compose exec -T auth wget -qO- --header "Authorization: Bearer $SERVICE_ROLE_KEY" --header 'Content-Type: application/json' \
      --post-data "{\"email\":\"$n@example.com\",\"password\":\"$PW\",\"email_confirm\":true}" http://localhost:9999/admin/users >/dev/null
  done
  echo "export GW=https://$DB_HOSTNAME ANON_KEY=$ANON_KEY PW=$PW A_ID=$(q -c "SELECT id FROM auth.users WHERE email='a@example.com'") B_ID=$(q -c "SELECT id FROM auth.users WHERE email='b@example.com'")"
else
  q -c "DELETE FROM auth.users WHERE email IN ('a@example.com','b@example.com','new@example.com'); DELETE FROM public.enquiries WHERE name='TEST database check'; DELETE FROM public.analytics_sessions WHERE session_id='test-check';"
  echo cleaned
fi
