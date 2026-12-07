# Admin area: setup and use

The admin area is at `/admin`. It is where Eclipsecare staff read website enquiries and
participants' requests, and see participants' details and documents.

## 1. Set up the database (once)

In the Supabase dashboard open **SQL Editor**, and run these two scripts in this order
(paste the whole file, press **Run**). Both are safe to run again.

1. `supabase/migrations/20261206120000_create_enquiries.sql` adds the table the website's forms
   save to.
2. `supabase/migrations/20261207090000_portal_access_rules.sql` sets who can see what in the
   portal, creates the private storage for uploaded documents, and makes sure admin rights
   cannot be changed from the website.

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
- **Email confirmation** can be on or off. With it on, a new person is told to check their email
  before they can sign in.
- The website needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set where it is built
  (see the README).

## What it does not do

- It does not keep a log of what admins look at or change.
- Admins cannot edit a participant's details or upload a file for them. Participants do that
  themselves, or staff do it in the Supabase dashboard.
- Anyone can create a portal account. An account sees only its own information, and new accounts
  show up under Participants.
- It does not send emails or text messages. Check Website enquiries and Requests regularly.

## If something does not work

- **"Go to admin" does not show.** The account is not an admin yet (step 2), or it needs to sign
  out and in again.
- **A red note on the Overview says something could not be loaded.** A table or rule is missing.
  Run the two scripts in step 1 again.
- **A document will not open or upload.** The storage for documents is missing. Run script 2 in
  step 1 again.
