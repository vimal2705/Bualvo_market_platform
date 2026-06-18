const admin = require('firebase-admin');
const userRepository = require('../repositories/user.repository');
const technicianRepository = require('../repositories/technician.repository');
const {
  generateAccessToken,
  generateTokenPair,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} = require('../utils/jwt.util');
const logger = require('../utils/logger.util');

/**
 * Verify any Firebase ID token (phone or Google) using Firebase Admin SDK.
 * Returns the decoded token payload.
 */
const verifyFirebaseToken = async (firebaseToken) => {
  try {
    const decoded = await admin.auth().verifyIdToken(firebaseToken, true); // checkRevoked = true
    return decoded;
  } catch (err) {
    const reason = err.code || err.message;
    if (reason.includes('expired')) throw new Error('Firebase token has expired. Please sign in again.');
    if (reason.includes('revoked')) throw new Error('Firebase token has been revoked. Please sign in again.');
    if (reason.includes('invalid')) throw new Error('Invalid Firebase token.');
    throw new Error('Firebase authentication failed. Please try again.');
  }
};

/**
 * Build the JWT payload stored inside our access/refresh tokens.
 */
const buildTokenPayload = (user) => ({
  userId: user._id.toString(),
  role: user.role,
  email: user.email || null,
  phone: user.phone || null,
});

/**
 * Issue access + refresh token pair and persist the refresh token.
 */
const issueTokens = async (user, deviceInfo = null) => {
  const payload = buildTokenPayload(user);
  const { accessToken, refreshToken } = generateTokenPair(payload);
  const expiresAt = getRefreshTokenExpiry();

  await userRepository.addRefreshToken(user._id, { token: refreshToken, expiresAt, deviceInfo });
  await userRepository.cleanAllRefreshTokens(user._id);
  await userRepository.updateLastLogin(user._id);

  return { accessToken, refreshToken };
};

/**
 * POST /auth/phone
 *
 * The mobile app already completed OTP verification with Firebase.
 * It sends us the resulting Firebase ID token.
 * We verify it server-side, then create/fetch our user and issue JWTs.
 *
 * Decoded token fields we use:
 *   decoded.phone_number  — verified phone
 *   decoded.uid           — Firebase UID (stable identifier)
 *   decoded.firebase.sign_in_provider — should be "phone"
 */
const phoneLogin = async ({ firebaseToken, role, fcmToken, deviceInfo }) => {
  const decoded = await verifyFirebaseToken(firebaseToken);

  const provider = decoded.firebase?.sign_in_provider;
  if (provider !== 'phone') {
    throw new Error(`Expected phone sign-in provider, got: ${provider}`);
  }

  const phone = decoded.phone_number;
  if (!phone) throw new Error('Phone number not found in Firebase token');

  const firebaseUid = decoded.uid;

  let user = await userRepository.findByPhone(phone);

  if (!user) {
    // New user — register
    user = await userRepository.create({
      phone,
      firebaseUid,
      role: role || 'customer',
      isPhoneVerified: true,
      fcmToken: fcmToken || null,
    });
    logger.info(`New user registered via Firebase Phone: ${phone}`);
  } else {
    // Existing user — update fields if needed
    const updates = { isPhoneVerified: true };
    if (!user.firebaseUid) updates.firebaseUid = firebaseUid;
    if (fcmToken) updates.fcmToken = fcmToken;
    await userRepository.updateById(user._id, updates);
    user = await userRepository.findById(user._id);
  }

  if (!user.isActive) throw new Error('Your account has been deactivated. Contact support.');

  const { accessToken, refreshToken } = await issueTokens(user, deviceInfo);

  let technicianProfile = null;
  if (user.role === 'technician') {
    technicianProfile = await technicianRepository.findByUserId(user._id);
  }

  return {
    user: user.toPublicJSON(),
    technicianProfile,
    accessToken,
    refreshToken,
    isNewUser: !user.lastLogin,
  };
};

/**
 * POST /auth/google
 *
 * The mobile app signs in with Google via Firebase SDK and sends us
 * the resulting Firebase ID token.
 * We verify it, then create/fetch our user and issue JWTs.
 *
 * Decoded token fields we use:
 *   decoded.email         — Google email
 *   decoded.name          — display name
 *   decoded.picture       — avatar URL
 *   decoded.uid           — Firebase UID
 *   decoded.firebase.sign_in_provider — should be "google.com"
 */
const googleLogin = async ({ firebaseToken, role, fcmToken }) => {
  const decoded = await verifyFirebaseToken(firebaseToken);

  const provider = decoded.firebase?.sign_in_provider;
  if (!['google.com', 'oidc.google'].includes(provider)) {
    throw new Error(`Expected Google sign-in provider, got: ${provider}`);
  }

  const { uid: firebaseUid, email, name, picture } = decoded;
  if (!email) throw new Error('Email not found in Firebase token');

  const nameParts = (name || '').split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  let user = await userRepository.findByGoogleId(firebaseUid);

  if (!user && email) {
    user = await userRepository.findByEmail(email);
  }

  if (!user) {
    user = await userRepository.create({
      email,
      googleId: firebaseUid,
      firebaseUid,
      role: role || 'customer',
      isEmailVerified: true,
      fcmToken: fcmToken || null,
    });
    logger.info(`New user registered via Firebase Google: ${email}`);
  } else {
    const updates = { isEmailVerified: true };
    if (!user.googleId) updates.googleId = firebaseUid;
    if (!user.firebaseUid) updates.firebaseUid = firebaseUid;
    if (fcmToken) updates.fcmToken = fcmToken;
    await userRepository.updateById(user._id, updates);
    user = await userRepository.findById(user._id);
  }

  if (!user.isActive) throw new Error('Your account has been deactivated. Contact support.');

  const { accessToken, refreshToken } = await issueTokens(user);

  let technicianProfile = null;
  if (user.role === 'technician') {
    technicianProfile = await technicianRepository.findByUserId(user._id);
  }

  return {
    user: user.toPublicJSON(),
    technicianProfile,
    accessToken,
    refreshToken,
    googleProfile: { firstName, lastName, picture },
    isNewUser: !user.lastLogin,
  };
};

/**
 * POST /auth/refresh
 * Issue a new access token using a valid refresh token.
 */
const refreshAccessToken = async (token) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new Error('Invalid or expired refresh token');
  }

  const user = await userRepository.findByRefreshToken(token);
  if (!user) throw new Error('Refresh token not found or has been revoked');

  const accessToken = generateAccessToken(buildTokenPayload(user));
  return { accessToken, user: user.toPublicJSON() };
};

/**
 * POST /auth/logout
 * Remove a specific refresh token (single device logout).
 */
const logout = async (userId, refreshToken) => {
  await userRepository.removeRefreshToken(userId, refreshToken);
  return { message: 'Logged out successfully' };
};

/**
 * POST /auth/logout-all
 * Remove all refresh tokens (all devices logout).
 */
const logoutAll = async (userId) => {
  await userRepository.updateById(userId, { refreshTokens: [] });
  return { message: 'Logged out from all devices' };
};

module.exports = {
  phoneLogin,
  googleLogin,
  refreshAccessToken,
  logout,
  logoutAll,
};
