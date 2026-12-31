# Admin area: setup and use

The admin area is at `/admin`. It is where Eclipsecare staff read website enquiries and
participants' requests, and see participants' details and documents.

## 1. Set up the database (once)

The website uses its own Supabase project, called `eclipsecare`, in the Sydney region.

In the Supabase dashboard open **SQL Editor**, paste the whole of
`supabase/migrations/20261207120000_eclipsecare_database.sql` and press **Run**. It creates every
table the website uses, the rules for who can see what, and the private storage for uploaded
documents. It is safe to run again, and running it again is also how to put the rules back if
one is ever changed by mistake.

## 2. Make an account an admin

1. Create the account on the website at `/signup` with a strong password that is not used
   anywhere else. Confirm the email if asked, then sign in once.
2. In the Supabase **SQL Editor** run this, with the account's email address:

   ```sql
   UPDATE public.profiles
   SET is_admin = true, role = 'admin'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'name@example.com');
   ```

3. Sign out of the website and back in. "Go to admin" now shows in the portal.

Admin rights can only be given this way, from the Supabase dashboard. The website cannot grant
them, to anyone. To take them away, run the same thing with `is_admin = false, role = 'participant'`.

To see who is an admin:

```sql
SELECT p.full_name, u.email
FROM public.profiles p JOIN auth.users u ON u.id = p.id
WHERE p.is_admin;
```

Keep the list short. An admin can read every participant's details, requests and documents.

## 3. What is in the admin area

| Page | What it is for |
| --- | --- |
| Overview | Counts of what is waiting, and the newest items |
| Website enquiries | Messages, referrals and feedback from the website's forms. Mark each one in progress or done |
| Requests | What participants have sent from the portal, urgent first, with their name and phone. Mark in progress or resolved |
| Participants | Everyone with a portal account, and the details they entered. Search by name, NDIS number or phone |
| Documents | Files participants have uploaded. Each opens through a link that works for one minute |
| Agreements | Which of the four agreements and policies each participant has confirmed, and when |
| Website visits | Page views from visitors who allowed counting in the cookie notice |

## 4. Supabase settings the portal relies on

- **Authentication → URL Configuration.** Site URL: `https://eclipsecare.com.au`. Under Redirect
  URLs add `https://eclipsecare.com.au/reset-password` and `https://eclipsecare.com.au/portal`.
  Without the first, the link in a "forgotten password" email will not open the right page.
- **Authentication → Emails → SMTP settings.** Supabase's built-in email sender only delivers to
  the people who can sign in to the Supabase dashboard, and only a couple of messages an hour.
  Until a real sender is connected here (for example the Google Workspace mailbox, or a service
  such as Resend), participants will not receive the "confirm your email" or "reset your
  password" messages, so they cannot finish creating an account.
- **Email confirmation** can be on or off. With it on, a new person is told to check their email
  before they can sign in. Leave it on once a sender is connected.
- The website needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set where it is built
  (see the README).

## What it does not do

- It does not keep a log of what admins look at or change.
- Admins cannot edit a participant's details or upload a file for them. Participants do that
  themselves, or staff do it in the Supabase dashboard.
- Anyone can create a portal account. An account sees only its own information, and new accounts
  show up under Participants.
- It does not reply to people for you. New messages and portal requests email support@eclipsecare.com.au
  without the details, so sign in to read them. Still check both lists regularly in case an alert is missed.

## If something does not work

- **"Go to admin" does not show.** The account is not an admin yet (step 2), or it needs to sign
  out and in again.
- **A red note on the Overview says something could not be loaded.** A table or rule is missing.
  Run the script in step 1 again.
- **A document will not open or upload.** The storage for documents is missing. Run the script
  in step 1 again.
- **Someone says the confirmation or reset email never arrived.** No email sender is connected
  yet (step 4), or the message is in their junk folder.
