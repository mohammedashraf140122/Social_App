const { registerSchema, loginSchema, verifyEmailSchema } = require('../src/shared/validators/auth.validator');

describe('auth.validator', () => {
  test('valid register payload', () => {
    const { error } = registerSchema.validate({
      username: 'ahmed123',
      email: 'ahmed@test.com',
      password: '123456',
    });
    expect(error).toBeUndefined();
  });

  test('rejects short password', () => {
    const { error } = registerSchema.validate({
      username: 'ahmed',
      email: 'ahmed@test.com',
      password: '123',
    });
    expect(error).toBeDefined();
  });

  test('valid login payload', () => {
    const { error } = loginSchema.validate({ email: 'a@b.com', password: 'secret' });
    expect(error).toBeUndefined();
  });

  test('valid verify email OTP payload', () => {
    const { error } = verifyEmailSchema.validate({ email: 'a@b.com', otp: '123456' });
    expect(error).toBeUndefined();
  });

  test('rejects invalid OTP format', () => {
    const { error } = verifyEmailSchema.validate({ email: 'a@b.com', otp: '12' });
    expect(error).toBeDefined();
  });
});
