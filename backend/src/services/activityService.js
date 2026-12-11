const ActivityLog = require('../models/ActivityLog');

async function logActivity({
  actorUser,
  action,
  entityType,
  entityId = null,
  description,
  metadata = {},
  organizationId,
}) {
  try {
    await ActivityLog.create({
      actorUserId: actorUser?._id || null,
      actorName: actorUser?.name || 'System',
      actorRole: actorUser?.role || 'system',
      action,
      entityType,
      entityId,
      description,
      metadata,
      organizationId: organizationId || actorUser?.organizationId || 'default-org',
    });
  } catch (err) {
    console.warn(`[ActivityLog Warning] ${err.message}`);
  }
}

module.exports = { logActivity };

