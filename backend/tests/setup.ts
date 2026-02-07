import dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });

process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

jest.mock('../src/services/redis.service', () => ({
  redisService: {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
    setex: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    exists: jest.fn().mockResolvedValue(false),
    delByPattern: jest.fn().mockResolvedValue(undefined),
    isConnected: jest.fn().mockReturnValue(true),
  },
}));

jest.mock('../src/services/s3.service', () => ({
  s3Service: {
    uploadFile: jest.fn().mockResolvedValue({ success: true, url: 'https://test-bucket.s3.amazonaws.com/test-key' }),
    deleteFile: jest.fn().mockResolvedValue({ success: true }),
    getPresignedUrl: jest.fn().mockResolvedValue('https://test-bucket.s3.amazonaws.com/test-key?signed'),
    generateKey: jest.fn().mockReturnValue('test-user-id/test-file.pdf'),
  },
}));

afterAll(async () => {
  await new Promise<void>((resolve) => setTimeout(resolve, 500));
});
