#!/bin/bash
# Brings the data across from Supabase, locked so only this server can open it.
# "move.sh key" makes the lock and prints its public half. "move.sh load FILE" opens FILE and loads it, all or nothing. "move.sh done" removes the lock.
set -euo pipefail; cd "$(dirname "$0")"; umask 077
export GNUPGHOME="$PWD/.move-key"
q() { docker compose exec -T db psql -v ON_ERROR_STOP=1 -XAtq -U postgres "$@"; }
case "$1" in
key)
  mkdir -p "$GNUPGHOME"
  gpg --list-keys move@local >/dev/null 2>&1 || printf '%s\n' %no-protection 'Key-Type: RSA' 'Key-Length: 3072' 'Key-Usage: sign' 'Subkey-Type: RSA' 'Subkey-Length: 3072' 'Subkey-Usage: encrypt' 'Name-Email: move@local' 'Expire-Date: 0' %commit | gpg --batch --quiet --gen-key
  gpg --armor --export move@local ;;
load)
  DATA=$(gpg --batch --quiet --decrypt "$2" | base64 -w0); [ -n "$DATA" ]
  { echo "BEGIN; SET session_replication_role = replica; CREATE TEMP TABLE j (d jsonb) ON COMMIT DROP;"
    printf "INSERT INTO j VALUES (convert_from(decode('"; printf %s "$DATA"; echo "','base64'),'UTF8')::jsonb);"
    cat <<'SQL'
DO $$
DECLARE t text; cols text; n int;
BEGIN
  FOREACH t IN ARRAY ARRAY['auth.users','auth.identities','public.profiles','public.documents','public.support_requests','public.agreement_acceptances','public.enquiries','public.cookie_consents','public.analytics_sessions','public.analytics_page_views','public.analytics_events'] LOOP
    SELECT string_agg(quote_ident(attname), ',') INTO cols FROM pg_attribute
      WHERE attrelid = t::regclass AND attnum > 0 AND NOT attisdropped AND attgenerated = ''
        AND attname IN (SELECT jsonb_object_keys(r) FROM j, jsonb_array_elements(d->t) r);
    IF cols IS NULL THEN RAISE NOTICE '% 0', t; CONTINUE; END IF;
    EXECUTE format('INSERT INTO %s (%s) SELECT %s FROM j, jsonb_populate_recordset(NULL::%s, j.d->%L)', t, cols, cols, t, t);
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n <> (SELECT jsonb_array_length(d->t) FROM j) THEN RAISE EXCEPTION '% did not load fully', t; END IF;
    RAISE NOTICE '% %', t, n;
  END LOOP;
END $$;
COMMIT;
SQL
  } | q ;;
done) rm -rf "$GNUPGHOME"; echo "lock removed" ;;
esac
