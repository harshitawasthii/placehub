/**
 * Notification Controller — list, mark read, broadcast.
 */
const db = require('../config/db');

/**
 * GET /api/notifications — list for current user
 */
async function getAll(req, res) {
  const result = await db.query(
    `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [req.user.id]
  );

  const unreadCount = await db.query(
    `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = FALSE`,
    [req.user.id]
  );

  res.json({
    notifications: result.rows,
    unreadCount: parseInt(unreadCount.rows[0].count),
  });
}

/**
 * PUT /api/notifications/:id/read — mark as read
 */
async function markRead(req, res) {
  const result = await db.query(
    'UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Notification not found.' });
  }

  res.json({ message: 'Marked as read', notification: result.rows[0] });
}

/**
 * POST /api/notifications/broadcast — admin sends to filtered group
 */
async function broadcast(req, res) {
  const { title, message, type, target_role, target_branch, target_year } = req.body;

  // Build target user query
  let userQuery = 'SELECT u.id FROM users u';
  const params = [];
  let paramIndex = 0;

  if (target_role === 'student') {
    userQuery += ' JOIN students s ON u.id = s.user_id WHERE u.role = \'student\'';
    if (target_branch) {
      paramIndex++;
      userQuery += ` AND s.branch = $${paramIndex}`;
      params.push(target_branch);
    }
    if (target_year) {
      paramIndex++;
      userQuery += ` AND s.year = $${paramIndex}`;
      params.push(parseInt(target_year));
    }
  } else if (target_role === 'company') {
    userQuery += ' WHERE u.role = \'company\'';
  } else {
    // All users
    userQuery += ' WHERE 1=1';
  }

  const users = await db.query(userQuery, params);

  // Bulk insert notifications
  if (users.rows.length > 0) {
    const values = users.rows.map((_, i) => {
      const base = i * 4;
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    });

    const insertParams = [];
    for (const user of users.rows) {
      insertParams.push(user.id, title, message, type || 'info');
    }

    await db.query(
      `INSERT INTO notifications (user_id, title, message, type) VALUES ${values.join(',')}`,
      insertParams
    );
  }

  res.json({ message: `Notification sent to ${users.rows.length} users.`, count: users.rows.length });
}

/**
 * PUT /api/notifications/read-all — mark all as read
 */
async function markAllRead(req, res) {
  await db.query(
    'UPDATE notifications SET read = TRUE WHERE user_id = $1 AND read = FALSE',
    [req.user.id]
  );
  res.json({ message: 'All notifications marked as read.' });
}

module.exports = { getAll, markRead, broadcast, markAllRead };
