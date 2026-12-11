import { findInvitation, getTokenHash, requirePost } from '../server/invitations.js';

export default async function handler(req, res) {
  if (!requirePost(req, res)) return;
  const { token } = req.body || {};
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) return res.status(400).json({ status: 'invalid_request' });

  try {
    const invitation = await findInvitation(getTokenHash(token));
    if (!invitation) return res.status(404).json({ status: 'invalid' });
    return res.status(200).json({ status: 'active', guestName: invitation.guest_name });
  } catch (error) {
    console.error('Could not check invitation:', error.message);
    return res.status(503).json({ status: 'service_unavailable' });
  }
}
