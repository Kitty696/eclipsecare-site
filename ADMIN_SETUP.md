# Admin area: setup and use

The admin area is at `/admin`. It is where Eclipsecare staff read website enquiries and
participants' requests, and see participants' details and documents.

## 1. Set up the database (once)

The database runs on Evan's own server, in `/docker/eclipsecare-db`. `server/setup.sh` creates it:
every table, the rules for who can see what, and the private storage for uploaded documents. It is
safe to run again, which is also how to put the rules back if one is ever changed by mistake.

To run a database command, sign in to the server and open it with:

```
cd /docker/eclipsecare-db && docker compose exec db psql -U postgres
```

## 2. Make an account an admin

1. Create the account on the website at `/signup` with a strong password that is not used
   anywhere else. Confirm the email if asked, then sign in once.
2. In the database (see step 1) run this, with the account's email address:

   ```sql
   UPDATE public.profiles
   SET is_admin = true, role = 'admin'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'name@example.com');
   ```

3. Sign out of the website and back in. "Go to admin" now shows in the portal.

Admin rights can only be given this way, on the server. The website cannot grant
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

## 4. Sending confirmation and password emails

A new person must confirm their email before they can sign in, and a forgotten password is reset by
email. No mailbox is connected yet, so both show an error instead of sending. To connect one, fill in
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS` in `/docker/eclipsecare-db/.env` on the
server, then run `docker compose up -d auth` there. For a Google Workspace mailbox the host is
`smtp.gmail.com`, the port is `587` and the password is an app password.

## What it does not do

- It does not keep a log of what admins look at or change.
- Admins cannot edit a participant's details or upload a file for them. Participants do that
  themselves, or staff do it in the database.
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
