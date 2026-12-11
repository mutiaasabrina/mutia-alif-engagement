import { createHmac } from 'node:crypto';

const TABLE = 'engagement_guest_invitations';

function getConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SECRET_KEY;
  const pepper = process.env.INVITATION_PEPPER;
  if (!url || !key || !pepper || pepper.length < 32) throw new Error('Invitation service is not configured.');
  return { url, key, pepper };
}

export function hashValue(kind, value) {
  const { pepper } = getConfig();
  return createHmac('sha256', pepper).update(`${kind}:${value}`).digest('hex');
}

async function databaseRequest(path, options = {}) {
  const { url, key } = getConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    cache: 'no-store',
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Invitation database request failed:', response.status, detail.slice(0, 300));
    throw new Error('Invitation database request failed.');
  }
  if (response.status === 204) return [];
  return response.json();
}

export async function findInvitation(tokenHash) {
  const query = new URLSearchParams({
    token_hash: `eq.${tokenHash}`,
    select: 'id,guest_name',
    limit: '1',
  });
  const rows = await databaseRequest(`${TABLE}?${query}`);
  return rows[0] || null;
}

export async function saveRsvp({ invitationId, guestName, respondentName, attendance }) {
  const query = new URLSearchParams({ on_conflict: 'invitation_id' });
  await databaseRequest(`engagement_rsvps?${query}`, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({
      invitation_id: invitationId,
      guest_name: guestName,
      respondent_name: respondentName,
      attendance,
      responded_at: new Date().toISOString(),
    }),
  });
}

export function getTokenHash(token) {
  return hashValue('token', token);
}

export function setNoCache(res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function requirePost(req, res) {
  setNoCache(res);
  if (req.method === 'POST') return true;
  res.setHeader('Allow', 'POST');
  res.status(405).json({ status: 'method_not_allowed' });
  return false;
}
