import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

class S3Service {
  private client: S3Client;
  private bucket: string;
  private region: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'us-east-1';
    this.bucket = process.env.AWS_S3_BUCKET || '';

    this.client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
  }

  generateKey(userId: string, originalFilename: string): string {
    const ext = originalFilename.split('.').pop()?.toLowerCase() || '';
    const uuid = uuidv4();
    const timestamp = Date.now();
    return `documents/${userId}/${timestamp}-${uuid}.${ext}`;
  }

  getPublicUrl(key: string): string {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }

  async uploadFile(
    buffer: Buffer,
    key: string,
    mimeType: string,
    retries: number = 3
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const command = new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
        });

        await this.client.send(command);
        const url = this.getPublicUrl(key);
        
        logger.info('File uploaded to S3', { key, attempt });
        return { success: true, url };
      } catch (error) {
        logger.error(`S3 upload attempt ${attempt} failed`, {
          key,
          error: (error as Error).message,
        });

        if (attempt === retries) {
          return {
            success: false,
            error: `Failed to upload file after ${retries} attempts: ${(error as Error).message}`,
          };
        }

        await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 100));
      }
    }

    return { success: false, error: 'Upload failed' };
  }

  async deleteFile(key: string): Promise<{ success: boolean; error?: string }> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.client.send(command);
      logger.info('File deleted from S3', { key });
      return { success: true };
    } catch (error) {
      logger.error('S3 delete failed', { key, error: (error as Error).message });
      return {
        success: false,
        error: `Failed to delete file: ${(error as Error).message}`,
      };
    }
  }

  async getPresignedUrl(key: string, expiresIn: number = 3600): Promise<string | null> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.client, command, { expiresIn });
      return url;
    } catch (error) {
      logger.error('Failed to generate presigned URL', {
        key,
        error: (error as Error).message,
      });
      return null;
    }
  }

  isConfigured(): boolean {
    return !!(
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_S3_BUCKET
    );
  }
}

export const s3Service = new S3Service();
