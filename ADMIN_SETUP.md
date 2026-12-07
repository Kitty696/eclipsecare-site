# Admin Account Setup Instructions

## Creating the Admin Account

The admin account needs to be created through the Supabase Dashboard and then granted admin privileges.

### Step 1: Create Admin User Account

1. Go to the Supabase Dashboard
2. Navigate to **Authentication** > **Users**
3. Click **Add User** or use the sign-up page at `/signup`
4. Create account with:
   - Email: `support@eclipsecare.com.au`
   - Password: (Set a secure password)
   - Full Name: `Eclipsecare Admin`

### Step 2: Grant Admin Privileges

After creating the account, run this SQL query in the Supabase SQL Editor:

```sql
-- Update the profile to grant admin access
UPDATE profiles
SET
  is_admin = true,
  role = 'admin'
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'support@eclipsecare.com.au'
);
```

### Step 3: Verify Admin Access

1. Log in with `support@eclipsecare.com.au`
2. Navigate to `/portal`
3. You should see an "Admin Portal" button in the sidebar
4. Click it to access `/admin` with full administrative capabilities

## Admin Capabilities

The admin account has the following capabilities:

### Dashboard
- View statistics across all participants
- Monitor system-wide metrics
- Track agreement acceptance rates

### Participant Management
- View all participant profiles
- Access participant details (NDIS numbers, contact info)
- Monitor participant activity

### Agreement Monitoring
- See all agreement acceptances system-wide
- Track which participants have accepted which agreements
- View acceptance timestamps and versions
- Filter agreements by type (Service Agreement, Terms of Service, Privacy Policy, Code of Conduct)

### Document Management
- View all uploaded documents across all participants
- Access document metadata (file names, categories, upload dates)
- Monitor document activity

### Support Request Management
- View all support requests from all participants
- Update request status (Open → In Progress → Resolved)
- Prioritize and manage support tickets
- Track response times

## Security Features

### Row Level Security (RLS)
- All admin access is controlled through RLS policies
- Admins can only access data through explicit policy permissions
- Regular users cannot access admin functions

### Audit Logging
- All admin actions are logged in the `admin_audit_log` table
- Logs include: admin user, action type, target user, timestamp
- Provides full audit trail for compliance

### Access Control
- Admin portal redirects non-admin users to regular portal
- Admin routes are protected at the database level
- is_admin flag must be true to access admin views

## Database Schema

### Profiles Table (Updated)
```sql
profiles:
  - is_admin (boolean, default: false)
  - role (text, default: 'participant')
```

### Admin Audit Log Table
```sql
admin_audit_log:
  - id (uuid)
  - admin_user_id (uuid, references profiles)
  - action (text)
  - target_user_id (uuid, references profiles)
  - details (jsonb)
  - ip_address (text)
  - created_at (timestamptz)
```

### Admin Dashboard Stats View
```sql
admin_dashboard_stats:
  - total_participants
  - total_documents
  - open_requests
  - in_progress_requests
  - total_agreement_acceptances
  - participants_with_agreements
```

## Important Notes

1. **Single Admin Account**: Only `support@eclipsecare.com.au` should be granted admin access
2. **Password Security**: Use a strong, unique password and store it securely
3. **Access Monitoring**: Regularly review audit logs for suspicious activity
4. **Data Privacy**: Admin access includes sensitive participant data - handle responsibly
5. **Compliance**: All admin actions are logged for NDIS compliance requirements

## Troubleshooting

### Admin button not showing
- Verify is_admin flag is set to true in profiles table
- Clear browser cache and reload
- Check console for errors

### Cannot access admin portal
- Verify RLS policies are active
- Ensure user is authenticated
- Check admin_dashboard_stats view exists

### Audit logs not recording
- Verify admin_audit_log table exists
- Check RLS policies allow inserts
- Ensure proper permissions
