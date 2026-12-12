# Admin Setup

Follow these steps in order. You only need to do this once.

## 1. Create Your Staff Login

In Supabase, open **Authentication → Users** and create a user with your email and a password. Write down the user's **UUID** shown in the user list.

A Supabase login does not get admin access automatically. Add the UUID in **SQL Editor** by running this query. Replace the example text with your UUID, keeping the quote marks:

```sql
insert into public.admin_users (user_id)
values ('PASTE-YOUR-UUID-HERE');
```

## 2. Copy Your Supabase Project Values

In Supabase, open **Project Settings → API** (or **API Keys**). Copy these two values:

- **Project URL**
- **anon/public key** of the vercel


## 3. Add the Values to Vercel

1. Open your website project in Vercel.
2. Open **Settings → Environment Variables**.
3. Add the first variable:
   - Name: `VITE_SUPABASE_URL`
   - Value: paste the Supabase Project URL.
4. Add the second variable:
   - Name: `VITE_SUPABASE_ANON_KEY`
   - Value: paste the Supabase anon/public key.
5. Select **Production** (and Preview too, if you use preview deployments), then save.
6. Open **Deployments** and redeploy the latest deployment. Vercel needs a new deployment to read the new values.

Do not share the key in chat or commit it to your code. The anon/public key is designed to be used by the website; database security comes from the access policies installed by `schema.sql`.

## 4. Open the Admin Page

After the Vercel deployment finishes, open your website address and add `/admin` at the end:

```text
https://your-website.vercel.app/admin
```

Sign in with the email and password you created in step 1. There is no default password.

## Test on Your Computer (Optional)

For local testing, copy `.env.example` to `.env.local`, then put the same URL and anon/public key into that file. In a terminal at the project folder, run:

```sh
npm install
npm run dev
```

Open the local address Vite prints, adding `/admin` to it. Keep `.env.local` private and do not commit it.

## What the Database Setup Does

The SQL file `supabase/schema.sql` creates ten rooms and the booking tables. It also installs database rules so only approved admin users can view or change bookings, and so two active bookings cannot overlap for the same room.

To change room names or mark rooms unavailable, sign in and use the Admin panel's **Rooms** page.

## Existing Supabase Project: Enable the Public Calendar

If you already ran the original schema before the public calendar was added, run this one-time update in Supabase **SQL Editor**. It shares only room IDs, dates, and booking statuses; guest names, contact details, and notes remain private.

```sql
create or replace view public.public_room_availability
with (security_barrier = true)
as
select room_id, check_in, check_out, status
from public.room_bookings
where status in ('confirmed', 'checked_in');

grant select on public.public_room_availability to anon, authenticated;
```

Public visitors can open `/availability` from the website header. Staff manage rooms and bookings in `/admin`; those changes are reflected in the public calendar.

## Customize Rooms
