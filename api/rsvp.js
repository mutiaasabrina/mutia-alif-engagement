import { findInvitation, getTokenHash, requirePost, saveRsvp } from '../server/invitations.js';

export default async function handler(req, res) {
  if (!requirePost(req, res)) return;
  const { token, respondentName, attendance } = req.body || {};
  const cleanName = typeof respondentName === 'string' ? respondentName.trim() : '';
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,60}$/.test(token)
    || cleanName.length < 1 || cleanName.length > 120
    || !['attending', 'unable'].includes(attendance)) {
    return res.status(400).json({ status: 'invalid_request' });
  }

  try {
    const invitation = await findInvitation(getTokenHash(token));
    if (!invitation) return res.status(404).json({ status: 'invalid_invitation' });
    await saveRsvp({
      invitationId: invitation.id,
      guestName: invitation.guest_name,
      respondentName: cleanName,
      attendance,
    });
    return res.status(200).json({ status: 'saved' });
  } catch (error) {
    console.error('Could not save RSVP:', error.message);
    return res.status(503).json({ status: 'service_unavailable' });
  }
}
