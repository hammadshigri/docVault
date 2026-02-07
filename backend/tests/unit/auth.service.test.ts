import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

describe('Auth Service', () => {
  const JWT_SECRET = 'test-secret-key';

  describe('Password Hashing', () => {
    it('should hash a password correctly', async () => {
      const password = 'securePassword123';
      const hash = await bcrypt.hash(password, 12);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
    });

    it('should verify a correct password', async () => {
      const password = 'securePassword123';
      const hash = await bcrypt.hash(password, 12);
      
      const isValid = await bcrypt.compare(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject an incorrect password', async () => {
      const password = 'securePassword123';
      const wrongPassword = 'wrongPassword123';
      const hash = await bcrypt.hash(password, 12);
      
      const isValid = await bcrypt.compare(wrongPassword, hash);
      expect(isValid).toBe(false);
    });
  });

  describe('JWT Token Generation', () => {
    it('should generate a valid JWT token', () => {
      const payload = { userId: 'user-123', email: 'test@example.com', role: 'user' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      
      expect(token).toBeDefined();
      expect(token.split('.').length).toBe(3);
    });

    it('should verify a valid token', () => {
      const payload = { userId: 'user-123', email: 'test@example.com', role: 'user' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.role).toBe(payload.role);
    });

    it('should reject an invalid token', () => {
      const token = 'invalid.token.here';
      
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject a token with wrong secret', () => {
      const payload = { userId: 'user-123', email: 'test@example.com' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      
      expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
    });
  });

  describe('Email Validation', () => {
    const validateEmail = (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    it('should validate correct email formats', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.org')).toBe(true);
      expect(validateEmail('user+tag@example.co.uk')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(validateEmail('')).toBe(false);
      expect(validateEmail('invalid')).toBe(false);
      expect(validateEmail('invalid@')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
      expect(validateEmail('spaces in@email.com')).toBe(false);
    });
  });

  describe('Password Validation', () => {
    const validatePassword = (password: string): { valid: boolean; message?: string } => {
      if (password.length < 8) {
        return { valid: false, message: 'Password must be at least 8 characters long' };
      }
      return { valid: true };
    };

    it('should accept valid passwords', () => {
      expect(validatePassword('password123')).toEqual({ valid: true });
      expect(validatePassword('12345678')).toEqual({ valid: true });
      expect(validatePassword('VeryLongPassword!')).toEqual({ valid: true });
    });

    it('should reject short passwords', () => {
      const result = validatePassword('short');
      expect(result.valid).toBe(false);
      expect(result.message).toContain('8 characters');
    });
  });
});
