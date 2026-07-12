const crypto = require('crypto');

// In-memory session store: token -> session data
const SESSIONS = new Map();

/**
 * Creates a session for a user.
 * @param {object} user 
 * @returns {string} Session token
 */
function createSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  const sessionData = {
    userId: user.id,
    username: user.username,
    role: user.role,
    employeeId: user.employeeId,
    createdAt: Date.now()
  };
  SESSIONS.set(token, sessionData);
  return token;
}

/**
 * Retrieves session data for a token.
 * @param {string} token 
 * @returns {object|null} Session data or null if not found/expired
 */
function getSession(token) {
  if (!token) return null;
  const session = SESSIONS.get(token);
  if (!session) return null;
  
  // Optional: add session expiration (e.g. 24 hours)
  const ONE_DAY = 24 * 60 * 60 * 1000;
  if (Date.now() - session.createdAt > ONE_DAY) {
    SESSIONS.delete(token);
    return null;
  }
  
  return session;
}

/**
 * Destroys a session.
 * @param {string} token 
 * @returns {boolean} True if destroyed, false otherwise
 */
function destroySession(token) {
  if (!token) return false;
  return SESSIONS.delete(token);
}

module.exports = { createSession, getSession, destroySession };
