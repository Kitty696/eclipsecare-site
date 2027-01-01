#!/bin/bash
# Sets up Eclipsecare's database in this folder. Safe to run again: it keeps existing passwords and data.
set -euo pipefail
cd "$(dirname "$0")"; umask 077
HOST="${1:-eclipsecare.srv2284570.hstgr.cloud}"
if [ ! -f .env ]; then
  [ -n "${ALERT_URL:-}" ] || { echo "Set ALERT_URL first"; exit 1; }
  b64() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
  SECRET=$(openssl rand -hex 32); NOW=$(date +%s); END=$((NOW + 315360000))
  jwt() { local d; d="$(printf '{"alg":"HS256","typ":"JWT"}' | b64).$(printf '{"role":"%s","iss":"supabase","iat":%s,"exp":%s}' "$1" "$NOW" "$END" | b64)"
    printf '%s.%s' "$d" "$(printf %s "$d" | openssl dgst -sha256 -hmac "$SECRET" -binary | b64)"; }
  cat > .env <<ENV
DB_HOSTNAME=$HOST
POSTGRES_PASSWORD=$(openssl rand -hex 24)
AUTH_DB_PASSWORD=$(openssl rand -hex 24)
STORAGE_DB_PASSWORD=$(openssl rand -hex 24)
REST_DB_PASSWORD=$(openssl rand -hex 24)
ALERT_DB_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$SECRET
ANON_KEY=$(jwt anon)
SERVICE_ROLE_KEY=$(jwt service_role)
ALERT_URL=$ALERT_URL
NGINX_IMAGE=${NGINX_IMAGE:-nginx:alpine}
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
ENV
fi
mkdir -p files; chmod 644 gateway.conf send-alerts.sh sql/*; chmod 755 . sql
q() { docker compose exec -T db psql -v ON_ERROR_STOP=1 -XAtq -U postgres "$@"; }
docker compose up -d --wait db
docker compose up -d auth storage
for i in $(seq 60); do
  [ "$(q -c "SELECT to_regclass('auth.identities') IS NOT NULL AND to_regclass('storage.objects') IS NOT NULL AND to_regprocedure('auth.uid()') IS NOT NULL" 2>/dev/null)" = t ] && ok=1 && break; sleep 2
done
[ "${ok:-}" = 1 ] || { echo "Sign-in or file storage did not start"; docker compose logs --tail 20 auth storage; exit 1; }
sleep 5
q < sql/10-eclipsecare.sql > /dev/null
q < sql/20-alerts.sql > /dev/null
docker compose up -d
q -c "NOTIFY pgrst, 'reload schema'"
echo "Set up at https://$(grep ^DB_HOSTNAME= .env | cut -d= -f2)"
