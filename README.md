# Mutia & Alif Engagement Invitation

Separate Vite + React project for the engagement invitation. Each guest has a unique personal link that displays their name and opens without a PIN. Engagement records and RSVP responses live in the separate Supabase `engagement_guest_invitations` and `engagement_rsvps` tables; the wedding invitation table is not used.

## Start locally

Install dependencies once, then run the Vercel development server from this folder:

```powershell
npm install
Get-Content .env.local | ForEach-Object {
  if ($_ -match '^([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1], $matches[2], 'Process')
  }
}
npx vercel dev
```

Setup, event details, guest links, and Vercel deployment steps are in [INVITATION_SETUP.md](./INVITATION_SETUP.md).
