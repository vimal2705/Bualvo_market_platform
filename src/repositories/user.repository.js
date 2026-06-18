const BaseRepository = require('./base.repository');
const User = require('../models/User');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByEmail(email) {
    return this.model.findOne({ email: email.toLowerCase() });
  }

  async findByPhone(phone) {
    return this.model.findOne({ phone });
  }

  async findByGoogleId(googleId) {
    return this.model.findOne({ googleId });
  }

  async findByEmailWithPassword(email) {
    return this.model.findOne({ email: email.toLowerCase() }).select('+password');
  }

  async findByIdWithOtp(id) {
    return this.model.findById(id).select('+otp.code +otp.expiresAt +otp.attempts');
  }

  async findByPhoneWithOtp(phone) {
    return this.model.findOne({ phone }).select('+otp.code +otp.expiresAt +otp.attempts');
  }

  async updateFcmToken(userId, fcmToken) {
    return this.updateById(userId, { fcmToken });
  }

  async addRefreshToken(userId, tokenData) {
    return this.model.findByIdAndUpdate(
      userId,
      { $push: { refreshTokens: tokenData } },
      { new: true }
    );
  }

  async removeRefreshToken(userId, token) {
    return this.model.findByIdAndUpdate(
      userId,
      { $pull: { refreshTokens: { token } } },
      { new: true }
    );
  }

  async cleanAllRefreshTokens(userId) {
    const now = new Date();
    return this.model.findByIdAndUpdate(
      userId,
      { $pull: { refreshTokens: { expiresAt: { $lt: now } } } },
      { new: true }
    );
  }

  async findByRefreshToken(token) {
    return this.model.findOne({
      'refreshTokens.token': token,
      'refreshTokens.expiresAt': { $gt: new Date() },
    });
  }

  async updateLastLogin(userId) {
    return this.model.findByIdAndUpdate(
      userId,
      { lastLogin: new Date(), $inc: { loginCount: 1 } },
      { new: true }
    );
  }

  async findActiveAdmins() {
    return this.model.find({ role: 'admin', isActive: true, fcmToken: { $ne: null } });
  }
}

module.exports = new UserRepository();
