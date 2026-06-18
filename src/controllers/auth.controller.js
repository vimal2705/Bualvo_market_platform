const authService = require('../services/auth.service');
const userRepository = require('../repositories/user.repository');
const { sendSuccess, sendUnauthorized } = require('../utils/response.util');

const phoneLogin = async (req, res, next) => {
  try {
    const result = await authService.phoneLogin({
      firebaseToken: req.body.firebaseToken,
      role: req.body.role,
      fcmToken: req.body.fcmToken,
      deviceInfo: req.body.deviceInfo,
    });

    return sendSuccess(
      res,
      result.isNewUser ? 'Registration successful' : 'Login successful',
      {
        user: result.user,
        technicianProfile: result.technicianProfile,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        isNewUser: result.isNewUser,
      }
    );
  } catch (error) {
    next(error);
  }
};

const googleLogin = async (req, res, next) => {
  try {
    const result = await authService.googleLogin({
      firebaseToken: req.body.firebaseToken,
      role: req.body.role,
      fcmToken: req.body.fcmToken,
    });

    return sendSuccess(
      res,
      result.isNewUser ? 'Registration successful' : 'Login successful',
      {
        user: result.user,
        technicianProfile: result.technicianProfile,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        googleProfile: result.googleProfile,
        isNewUser: result.isNewUser,
      }
    );
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const result = await authService.refreshAccessToken(req.body.refreshToken);
    return sendSuccess(res, 'Token refreshed', {
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.userId, req.body.refreshToken);
    return sendSuccess(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

const logoutAll = async (req, res, next) => {
  try {
    await authService.logoutAll(req.userId);
    return sendSuccess(res, 'Logged out from all devices');
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await userRepository.findById(req.userId);
    if (!user) return sendUnauthorized(res, 'User not found');
    return sendSuccess(res, 'User fetched', user.toPublicJSON());
  } catch (error) {
    next(error);
  }
};

const updateFcmToken = async (req, res, next) => {
  try {
    await userRepository.updateFcmToken(req.userId, req.body.fcmToken);
    return sendSuccess(res, 'FCM token updated');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  phoneLogin,
  googleLogin,
  refreshToken,
  logout,
  logoutAll,
  getMe,
  updateFcmToken,
};
