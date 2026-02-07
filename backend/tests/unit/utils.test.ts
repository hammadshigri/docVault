import { v4 as uuidv4 } from 'uuid';

describe('Utility Functions', () => {
  describe('UUID Generation', () => {
    it('should generate valid UUIDs', () => {
      const uuid = uuidv4();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      
      expect(uuid).toMatch(uuidRegex);
    });

    it('should generate unique UUIDs', () => {
      const uuids = new Set<string>();
      
      for (let i = 0; i < 100; i++) {
        uuids.add(uuidv4());
      }
      
      expect(uuids.size).toBe(100);
    });
  });

  describe('S3 Key Generation', () => {
    const generateKey = (userId: string, filename: string): string => {
      const timestamp = Date.now();
      const uuid = uuidv4();
      const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
      return `${userId}/${timestamp}-${uuid}-${sanitizedFilename}`;
    };

    it('should generate valid S3 keys', () => {
      const userId = 'user-123';
      const filename = 'document.pdf';
      const key = generateKey(userId, filename);
      
      expect(key).toContain(userId);
      expect(key).toContain('document.pdf');
    });

    it('should sanitize filenames', () => {
      const userId = 'user-123';
      const filename = 'file with spaces & special!chars.pdf';
      const key = generateKey(userId, filename);
      
      expect(key).not.toContain(' ');
      expect(key).not.toContain('&');
      expect(key).not.toContain('!');
    });
  });

  describe('File Size Formatting', () => {
    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(500)).toBe('500 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
      expect(formatFileSize(1048576)).toBe('1 MB');
      expect(formatFileSize(1073741824)).toBe('1 GB');
    });
  });

  describe('Date Formatting', () => {
    it('should create valid Date objects', () => {
      const date = new Date();
      
      expect(date instanceof Date).toBe(true);
      expect(isNaN(date.getTime())).toBe(false);
    });

    it('should handle ISO date strings', () => {
      const isoString = '2024-01-15T10:30:00.000Z';
      const date = new Date(isoString);
      
      expect(date.toISOString()).toBe(isoString);
    });
  });

  describe('Environment Variable Parsing', () => {
    const parseExpiresIn = (expiresInEnv: string): number => {
      let expiresIn = 604800;
      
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
      
      return expiresIn;
    };

    it('should parse time expressions correctly', () => {
      expect(parseExpiresIn('7d')).toBe(604800);
      expect(parseExpiresIn('24h')).toBe(86400);
      expect(parseExpiresIn('30m')).toBe(1800);
      expect(parseExpiresIn('3600s')).toBe(3600);
      expect(parseExpiresIn('3600')).toBe(3600);
    });

    it('should return default value for empty input', () => {
      expect(parseExpiresIn('')).toBe(604800);
    });
  });
});
