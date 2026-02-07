import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { JwtPayload, User } from '../types';
import { ConflictError, UnauthorizedError, BadRequestError } from '../utils/errors';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

class AuthService {
  private generateToken(payload: JwtPayload): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const expiresInEnv = process.env.JWT_EXPIRES_IN;
    let expiresIn: number = 604800;
    
    if (expiresInEnv) {
      const match = expiresInEnv.match(/^(\d+)([dhms]?)$/);
      if (match) {
        const value = parseInt(match[1], 10);
        const unit = match[2] || 's';
        switch (unit) {
          case 'd': expiresIn = value * 86400; break;
          case 'h': expiresIn = value * 3600; break;
          case 'm': expiresIn = value * 60; break;
          default: expiresIn = value;
        }
      }
    }

    return jwt.sign(payload, secret, { expiresIn });
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  private async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  private validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private validatePassword(password: string): { valid: boolean; message?: string } {
    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters long' };
    }
    return { valid: true };
  }

  async register(input: RegisterInput): Promise<AuthResponse> {
    const { email, password, name } = input;

    if (!this.validateEmail(email)) {
      throw new BadRequestError('Invalid email format', 'INVALID_EMAIL');
    }

    const passwordValidation = this.validatePassword(password);
    if (!passwordValidation.valid) {
      throw new BadRequestError(passwordValidation.message!, 'WEAK_PASSWORD');
    }

    if (!name || name.trim().length < 2) {
      throw new BadRequestError('Name must be at least 2 characters long', 'INVALID_NAME');
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictError('User with this email already exists', 'EMAIL_EXISTS');
    }

    const passwordHash = await this.hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name: name.trim(),
        role: 'user',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    logger.info('User registered successfully', { userId: user.id, email: user.email });

    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: user as User,
      token,
    };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const { email, password } = input;

    if (!email || !this.validateEmail(email)) {
      throw new BadRequestError('Invalid email format', 'INVALID_EMAIL');
    }

    if (!password) {
      throw new BadRequestError('Password is required', 'PASSWORD_REQUIRED');
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isPasswordValid = await this.comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    };
  }

  async getUserById(userId: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user as User | null;
  }

  async verifyToken(token: string): Promise<User | null> {
    try {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        throw new Error('JWT_SECRET is not configured');
      }

      const decoded = jwt.verify(token, secret) as JwtPayload;
      return this.getUserById(decoded.userId);
    } catch {
      return null;
    }
  }

  async setUserRole(userId: string, role: string): Promise<User> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user as User;
  }
}

export const authService = new AuthService();
