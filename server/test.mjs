// Checks who can reach what, using made-up people who are removed at the end. Needs: npm i @supabase/supabase-js
// GW = the web address. A_ID, B_ID, PW = two made-up accounts already added on the server (a@example.com, b@example.com).
import { createClient } from '@supabase/supabase-js';
const { GW, ANON_KEY, A_ID, B_ID, PW } = process.env;
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
const mk = () => createClient(GW, ANON_KEY, { auth: { persistSession: false } });
const anon = mk(), a = mk(), b = mk();
let r = await anon.from('enquiries').insert({ kind: 'enquiry', name: 'TEST database check', services: ['TEST please ignore'], preferred_contact: 'Phone' }); ok('visitor can send enquiry', !r.error, r);
r = await anon.from('enquiries').select('*'); ok('visitor cannot read enquiries', r.status === 401 || r.data?.length === 0, r);
r = await anon.from('profiles').select('*'); ok('visitor cannot read profiles', r.status === 401 || r.data?.length === 0, r);
r = await anon.rpc('start_visit', { p_session_id: 'test-check', p_entry_page: '/', p_referrer: null, p_device_type: 'desktop', p_browser: 'x' }); ok('visit log', !r.error, r);
r = await a.auth.signInWithPassword({ email: 'a@example.com', password: PW }); ok('sign in', !r.error, r.error);
r = await b.auth.signInWithPassword({ email: 'b@example.com', password: PW }); ok('sign in b', !r.error, r.error);
r = await anon.auth.signInWithPassword({ email: 'a@example.com', password: 'wrong' }); ok('wrong password refused', r.error?.status === 400, r);
r = await a.from('profiles').insert({ id: A_ID, full_name: 'TEST A' }); ok('own profile', !r.error, r);
await a.from('profiles').update({ is_admin: true }).eq('id', A_ID); r = await a.from('profiles').select('is_admin').single(); ok('cannot make self admin', r.data?.is_admin === false, r);
const f = A_ID + '/x.pdf', pdf = () => new Blob(['hello'], { type: 'application/pdf' });
r = await a.storage.from('documents').upload(f, pdf(), { contentType: 'application/pdf' }); ok('upload', !r.error, r);
r = await a.storage.from('documents').createSignedUrl(f, 60); const u = r.data?.signedUrl, g = u ? await fetch(u) : {}; ok('signed link opens', g.ok && await g.text() === 'hello', [r, u, g.status]);
r = await b.storage.from('documents').createSignedUrl(f, 60); ok('other person cannot open it', r.error, r);
r = await b.storage.from('documents').upload(A_ID + '/y.pdf', pdf()); ok('other person cannot upload there', r.error, r);
r = await a.from('support_requests').insert({ user_id: A_ID, subject: 'TEST', message: 'TEST' }); ok('portal request', !r.error, r);
r = await b.from('support_requests').select('*'); ok('other person cannot see request', r.data?.length === 0, r);
r = await a.storage.from('documents').remove([f]); ok('delete own file', !r.error && r.data.length === 1, r);
for (const [p, want] of [['/auth/v1/admin/users', 404], ['/auth/v1//admin/users', 404], ['/auth/v1/%61dmin/users', 404], ['/storage/v1/bucket', 404], ['/', 404], ['/auth/v1/health', 200]]) { const q = await fetch(GW + p); ok(p + ' ' + want, q.status === want, q.status); }
for (const [o, want] of [['https://eclipsecare.com.au', true], ['https://evil.com', false]]) { const q = await fetch(GW + '/rest/v1/enquiries', { method: 'OPTIONS', headers: { Origin: o } }); ok('site ' + o + ' allowed: ' + want, (q.headers.get('access-control-allow-origin') === o) === want); }
r = await mk().auth.signUp({ email: 'new@example.com', password: PW }); console.log('note: sign-up without a mailbox says:', r.error?.message ?? 'no error');
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
