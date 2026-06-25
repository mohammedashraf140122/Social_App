const crypto = require('crypto');
const env = require('../../config/env');

class PreSigner {
  static sign(payload, expiresInSeconds = 3600) {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const data = JSON.stringify({ ...payload, expiresAt });
    const signature = crypto.createHmac('sha256', env.jwtSecret).update(data).digest('hex');
    return {
      token: Buffer.from(JSON.stringify({ data, signature })).toString('base64url'),
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  static verify(token) {
    const { data, signature } = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
    const expected = crypto.createHmac('sha256', env.jwtSecret).update(data).digest('hex');
    if (signature !== expected) throw new Error('Invalid signature');
    const payload = JSON.parse(data);
    if (Date.now() > payload.expiresAt) throw new Error('Token expired');
    return payload;
  }
}

module.exports = PreSigner;
