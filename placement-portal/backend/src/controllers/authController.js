/**
 * Auth Controller — handles user registration, login, token refresh, and logout.
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

/**
 * Generate JWT access token.
 */
function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

/**
 * Generate refresh token and store in DB.
 */
async function generateRefreshToken(userId) {
  const token = uuidv4() + '-' + uuidv4();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  await db.query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
    [userId, token, expiresAt]
  );

  return token;
}

/**
 * POST /api/auth/register
 */
async function register(req, res) {
  const { email, password, role, full_name, roll_no, branch, year, cgpa, company_name, website, sector } = req.body;

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Create user
    const userResult = await client.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, passwordHash, role]
    );
    const user = userResult.rows[0];

    // Create role-specific profile
    if (role === 'student') {
      await client.query(
        `INSERT INTO students (user_id, roll_no, full_name, branch, year, cgpa)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id, roll_no, full_name, branch, year, cgpa || 0]
      );
    } else if (role === 'company') {
      await client.query(
        `INSERT INTO companies (user_id, name, website, sector)
         VALUES ($1, $2, $3, $4)`,
        [user.id, company_name || full_name, website, sector]
      );
    }

    await client.query('COMMIT');

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user.id);

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res) {
  const { email, password } = req.body;

  // Find user
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = result.rows[0];

  // Verify password
  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user.id);

  // Get profile info based on role
  let profile = null;
  if (user.role === 'student') {
    const studentResult = await db.query('SELECT * FROM students WHERE user_id = $1', [user.id]);
    profile = studentResult.rows[0] || null;
  } else if (user.role === 'company') {
    const companyResult = await db.query('SELECT * FROM companies WHERE user_id = $1', [user.id]);
    profile = companyResult.rows[0] || null;
  }

  res.json({
    message: 'Login successful',
    user: { id: user.id, email: user.email, role: user.role },
    profile,
    accessToken,
    refreshToken,
  });
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token required.' });
  }

  // Find valid refresh token
  const result = await db.query(
    'SELECT rt.*, u.role FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id WHERE rt.token = $1 AND rt.expires_at > NOW()',
    [refreshToken]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid or expired refresh token.' });
  }

  const tokenRecord = result.rows[0];

  // Delete the old refresh token (rotation)
  await db.query('DELETE FROM refresh_tokens WHERE id = $1', [tokenRecord.id]);

  // Generate new tokens
  const accessToken = generateAccessToken({ id: tokenRecord.user_id, role: tokenRecord.role });
  const newRefreshToken = await generateRefreshToken(tokenRecord.user_id);

  res.json({ accessToken, refreshToken: newRefreshToken });
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
  }
  res.json({ message: 'Logged out successfully.' });
}

module.exports = { register, login, refresh, logout };
