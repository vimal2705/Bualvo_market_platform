const Joi = require('joi');

/**
 * Firebase Phone Auth flow:
 *   App → Firebase SDK (sends SMS + verifies OTP) → Firebase issues ID token
 *   App → POST /auth/phone  { firebaseToken, role } → Backend verifies token → JWT
 *
 * Firebase Google Auth flow:
 *   App → Firebase SDK (Google sign-in) → Firebase issues ID token
 *   App → POST /auth/google { firebaseToken, role } → Backend verifies token → JWT
 */

const phoneLoginSchema = Joi.object({
  firebaseToken: Joi.string().required().messages({
    'any.required': 'Firebase ID token is required',
    'string.empty': 'Firebase ID token cannot be empty',
  }),
  role: Joi.string().valid('technician', 'customer').default('customer'),
  fcmToken: Joi.string().optional().allow('', null),
  deviceInfo: Joi.string().max(200).optional().allow('', null),
});

const googleLoginSchema = Joi.object({
  firebaseToken: Joi.string().required().messages({
    'any.required': 'Firebase ID token is required',
    'string.empty': 'Firebase ID token cannot be empty',
  }),
  role: Joi.string().valid('technician', 'customer').default('customer'),
  fcmToken: Joi.string().optional().allow('', null),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const updateFcmTokenSchema = Joi.object({
  fcmToken: Joi.string().required(),
});

module.exports = {
  phoneLoginSchema,
  googleLoginSchema,
  refreshTokenSchema,
  updateFcmTokenSchema,
};
