import Redis from 'ioredis';
import { logger } from '../utils/logger';

class RedisService {
  private client: Redis | null = null;
  private isConnected: boolean = false;

  async connect(): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        retryStrategy: (times) => {
          if (times > 3) return null;
          return Math.min(times * 100, 3000);
        },
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        logger.info('Redis connected successfully');
      });

      this.client.on('error', (error) => {
        this.isConnected = false;
        logger.error('Redis connection error', { error: error.message });
      });

      this.client.on('close', () => {
        this.isConnected = false;
        logger.warn('Redis connection closed');
      });

      await this.client.connect();
    } catch (error) {
      this.isConnected = false;
      logger.error('Failed to connect to Redis', { error: (error as Error).message });
    }
  }

  getClient(): Redis | null {
    return this.client;
  }

  isReady(): boolean {
    return this.isConnected && this.client !== null;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isReady()) {
      logger.debug('Redis not available, skipping cache get', { key });
      return null;
    }

    try {
      const value = await this.client!.get(key);
      if (value) {
        logger.debug('Cache hit', { key });
        return JSON.parse(value) as T;
      }
      logger.debug('Cache miss', { key });
      return null;
    } catch (error) {
      logger.error('Redis GET error', { key, error: (error as Error).message });
      return null;
    }
  }

  async set(key: string, value: unknown): Promise<boolean> {
    if (!this.isReady()) {
      logger.debug('Redis not available, skipping cache set', { key });
      return false;
    }

    try {
      await this.client!.set(key, JSON.stringify(value));
      logger.debug('Cache set', { key });
      return true;
    } catch (error) {
      logger.error('Redis SET error', { key, error: (error as Error).message });
      return false;
    }
  }

  async setex(key: string, ttlSeconds: number, value: unknown): Promise<boolean> {
    if (!this.isReady()) {
      logger.debug('Redis not available, skipping cache setex', { key });
      return false;
    }

    try {
      await this.client!.setex(key, ttlSeconds, JSON.stringify(value));
      logger.debug('Cache setex', { key, ttl: ttlSeconds });
      return true;
    } catch (error) {
      logger.error('Redis SETEX error', { key, error: (error as Error).message });
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    if (!this.isReady()) {
      logger.debug('Redis not available, skipping cache del', { key });
      return false;
    }

    try {
      await this.client!.del(key);
      logger.debug('Cache deleted', { key });
      return true;
    } catch (error) {
      logger.error('Redis DEL error', { key, error: (error as Error).message });
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isReady()) {
      return false;
    }

    try {
      const result = await this.client!.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis EXISTS error', { key, error: (error as Error).message });
      return false;
    }
  }

  async keys(pattern: string): Promise<string[]> {
    if (!this.isReady()) {
      return [];
    }

    try {
      return await this.client!.keys(pattern);
    } catch (error) {
      logger.error('Redis KEYS error', { pattern, error: (error as Error).message });
      return [];
    }
  }

  async delByPattern(pattern: string): Promise<number> {
    if (!this.isReady()) {
      return 0;
    }

    try {
      const keys = await this.keys(pattern);
      if (keys.length === 0) return 0;
      
      const deleted = await this.client!.del(...keys);
      logger.debug('Cache pattern delete', { pattern, deletedCount: deleted });
      return deleted;
    } catch (error) {
      logger.error('Redis pattern delete error', { pattern, error: (error as Error).message });
      return 0;
    }
  }

  async setUserSession(userId: string, sessionData: object, ttlSeconds: number = 86400): Promise<boolean> {
    const key = `session:${userId}`;
    return this.setex(key, ttlSeconds, sessionData);
  }

  async getUserSession<T>(userId: string): Promise<T | null> {
    const key = `session:${userId}`;
    return this.get<T>(key);
  }

  async deleteUserSession(userId: string): Promise<boolean> {
    const key = `session:${userId}`;
    return this.del(key);
  }

  async setUserOnline(userId: string, socketId: string): Promise<boolean> {
    if (!this.isReady()) return false;
    
    try {
      await this.client!.hset('online_users', userId, socketId);
      return true;
    } catch (error) {
      logger.error('Redis setUserOnline error', { userId, error: (error as Error).message });
      return false;
    }
  }

  async setUserOffline(userId: string): Promise<boolean> {
    if (!this.isReady()) return false;
    
    try {
      await this.client!.hdel('online_users', userId);
      return true;
    } catch (error) {
      logger.error('Redis setUserOffline error', { userId, error: (error as Error).message });
      return false;
    }
  }

  async getOnlineUsers(): Promise<Record<string, string>> {
    if (!this.isReady()) return {};
    
    try {
      return await this.client!.hgetall('online_users');
    } catch (error) {
      logger.error('Redis getOnlineUsers error', { error: (error as Error).message });
      return {};
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Redis disconnected');
    }
  }
}

export const redisService = new RedisService();
