const crypto = require('crypto');

const generateSecureToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString('hex');
};

const generateShortToken = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.randomBytes(length);
  let token = '';
  for (let i = 0; i < length; i++) {
    token += chars[bytes[i] % chars.length];
  }
  return token;
};

const hashString = (str, algorithm = 'sha256') => {
  return crypto.createHash(algorithm).update(str).digest('hex');
};

const generateHmac = (data, secret) => {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
};

const verifyHmac = (data, secret, signature) => {
  const expected = generateHmac(data, secret);
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'));
};

module.exports = {
  generateSecureToken,
  generateShortToken,
  hashString,
  generateHmac,
  verifyHmac,
};
