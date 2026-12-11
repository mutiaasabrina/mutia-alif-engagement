# Mutia & Alif Engagement Invitation

This is a separate React invitation project. Each guest gets a unique random personal link; opening it looks up the guest name and shows “Dear [name]” directly. There is no PIN or device activation. Anyone who has the link can open it, so send each link privately to its guest.

The project uses the same Supabase project and secret environment variables as the wedding invitation, but stores engagement guests in its own `engagement_guest_invitations` table. `.env.local` is local-only and ignored by Git. `guests.json` and `generated-invitations.csv` are private and ignored as well.

Before using the RSVP form, open `supabase/schema.sql`, copy its SQL into the Supabase SQL Editor for the same Supabase project used by the wedding, and run it. It safely creates the separate engagement invitation and RSVP tables; it does not alter the wedding table. If you already ran an earlier version, run the updated SQL again to add the RSVP table.

## Update the event details

Edit `src/engagement-config.js` and replace the date, time, venue, location, map link, and RSVP deadline when they are known.

## Add guests and make their links

Add one entry per invited household/person to `guests.json`:

```json
[
  { "name": "Ayu & Family", "phone": "081234567890" },
  { "name": "Rani", "phone": "+6281234567890" }
]
```

Keep existing entries when adding more people. Close `generated-invitations.csv` in Excel before updating it. Run in PowerShell from this project folder:

```powershell
node --env-file=.env.local scripts/create-invitations.mjs
```

To have the CSV update automatically whenever you save `guests.json`, start the watcher once from this folder and leave its terminal open:

```powershell
npm run guests:watch
```

The watcher also saves each new invitation to Supabase. Press `Ctrl+C` when you are done managing guests. Keep `generated-invitations.csv` closed in Excel while it updates.

The script creates random private links, stores their token hashes in the engagement table, and writes a CSV with guest name, phone, personal link, prefilled message, and WhatsApp URL. There is no PIN in the invitation or guest message. To create public links after deploying, set `INVITATION_BASE_URL` in `.env.local` to the engagement Vercel domain before running the script. If a CSV already exists from before the separate table was created, run the script once to copy those engagement links into the new table without changing their URLs.

To refresh only existing WhatsApp links without creating new invite records:

```powershell
node --env-file=.env.local scripts/create-invitations.mjs --refresh-whatsapp --production-links
```

## Run locally

The API functions use the same environment variables as the existing invitation project. The copied `.env.local` points to the shared Supabase project and uses `http://localhost:3000` as its test link base.

In PowerShell, load the local variables into the current terminal and start Vercel Dev:

```powershell
Get-Content .env.local | ForEach-Object {
  if ($_ -match '^([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1], $matches[2], 'Process')
  }
}
npx vercel dev
```

If Vercel asks which project to link, create a new project for this folder. Do not link this folder to the wedding project.

## Publish on Vercel

Create a new Vercel project for this folder. Add the same `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `INVITATION_PEPPER` values used by the wedding project to the engagement project's Development and Production environments. Set `INVITATION_BASE_URL` to the engagement project's Vercel domain. Redeploy after changing Production variables.

The unique link is the only access check. If a guest forwards it, anyone receiving it can open that invitation.

Keep secret values out of Git and the browser bundle. Personal links are bearer links: anyone who receives or forwards a link can open that guest's invitation.

RSVP submissions are stored in the separate `engagement_rsvps` table. View them in the Supabase Dashboard under **Table Editor → public.engagement_rsvps**. Each invitation has one current response; if the guest changes their answer, the latest reply replaces the previous one.
