# SOUNDWAVE — Project Foundation

A starter monorepo for:
- `mobile/`: Expo React Native app for Android and iPhone
- `admin/`: separate private web dashboard
- `supabase/schema.sql`: initial database schema and row-level security policies

## Important
This is a development foundation, not a production-ready music streaming or distribution service.
It does not yet stream commercial catalogue music, implement a DAW/audio engine, or deliver releases to Spotify/Apple Music. Those require licensed content, audio engineering, and an authorized distribution partner.

## Requirements
- Node.js LTS
- npm
- Expo Go for early mobile preview, or Android Studio/Xcode for native builds
- A Supabase project

## 1. Create Supabase project
Create a project at https://supabase.com.
In the SQL Editor, run `supabase/schema.sql`.
In Authentication settings, enable email/password sign-in.
Copy the project URL and anon/public key.

Never put a Supabase `service_role` key in either client app.

## 2. Mobile app
```bash
cd mobile
npm install
```
Create `.env` from `.env.example`, and fill in the Supabase URL and anon key.
```bash
npx expo start
```

## 3. Admin website
```bash
cd admin
npm install
```
Create `.env` from `.env.example`, and fill in the same Supabase URL and anon key.
```bash
npm run dev
```
Open the local URL shown by Vite.

## 4. Granting administrator access
The initial SQL creates a `profiles` table with a `role` field. New users default to `listener`.
Do not expose role editing to users in the app.

For initial development only, after creating your own account, use the Supabase SQL Editor as the project owner to grant your account founder role:
```sql
update public.profiles
set role = 'founder'
where id = 'YOUR_AUTH_USER_UUID';
```
To authorize a staff member:
```sql
update public.profiles
set role = 'admin'
where id = 'STAFF_AUTH_USER_UUID';
```
Only do this after verifying the account UUID in Supabase Authentication.
The admin website checks the authenticated profile role, and database RLS policies enforce access server-side.

## 5. Production security checklist
Before public launch:
- Enable MFA for founder/admin accounts.
- Use strong unique passwords and restrict admin invitations.
- Add server-side Edge Functions for sensitive actions.
- Add rate limiting, abuse reporting and moderation workflows.
- Review RLS policies with a security professional.
- Add audit events for every privileged action.
- Configure backups, retention, privacy policy and terms.
- Do not store identity documents or payment card details in public tables.
- Use a separate production Supabase project.
