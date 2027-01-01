#!/bin/sh
# Runs once, when the database is first created. The same user types Supabase uses, so the website code works unchanged.
set -e
psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
  -v a="$AUTH_DB_PASSWORD" -v s="$STORAGE_DB_PASSWORD" -v r="$REST_DB_PASSWORD" -v n="$ALERT_DB_PASSWORD" <<'SQL'
CREATE ROLE anon NOLOGIN NOINHERIT;
CREATE ROLE authenticated NOLOGIN NOINHERIT;
CREATE ROLE service_role NOLOGIN NOINHERIT BYPASSRLS;
CREATE ROLE authenticator LOGIN NOINHERIT PASSWORD :'r';
GRANT anon, authenticated, service_role TO authenticator;
CREATE ROLE supabase_auth_admin LOGIN NOINHERIT PASSWORD :'a';
CREATE ROLE supabase_storage_admin LOGIN NOINHERIT PASSWORD :'s';
GRANT anon, authenticated, service_role TO supabase_storage_admin;
CREATE ROLE alert_sender LOGIN NOINHERIT PASSWORD :'n';
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
CREATE SCHEMA auth AUTHORIZATION supabase_auth_admin;
CREATE SCHEMA storage AUTHORIZATION supabase_storage_admin;
GRANT USAGE ON SCHEMA auth, storage TO anon, authenticated, service_role;
GRANT CREATE ON DATABASE postgres TO supabase_auth_admin, supabase_storage_admin;
ALTER ROLE supabase_auth_admin SET search_path = auth;
ALTER ROLE supabase_storage_admin SET search_path = storage;
ALTER ROLE anon SET statement_timeout = '5s';
ALTER ROLE authenticated SET statement_timeout = '8s';
CREATE SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated, service_role;
CREATE EXTENSION pgcrypto SCHEMA extensions;
CREATE EXTENSION "uuid-ossp" SCHEMA extensions;
SQL
