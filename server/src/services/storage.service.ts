import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { getConfig } from '../config/env';
import { logger } from '../utils/logger';

export interface StoredFile {
  key: string;
  absolutePath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Local filesystem storage abstraction — swap provider for S3/GCS later without changing upload flow.
 */
export class StorageService {
  private async ensureDir(dir: string): Promise<void> {
    await fs.mkdir(dir, { recursive: true });
  }

  async saveResume(
    userId: string,
    buffer: Buffer,
    originalName: string,
    mimeType: string
  ): Promise<StoredFile> {
    const cfg = getConfig();
    if (buffer.length > cfg.maxResumeBytes) {
      throw new Error('File exceeds maximum allowed size');
    }
    if (mimeType !== 'application/pdf') {
      throw new Error('Only PDF files are allowed');
    }

    const safeName = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `${userId}/${Date.now()}-${randomUUID()}-${safeName}`;
    const userDir = path.join(cfg.uploadDir, userId);
    await this.ensureDir(userDir);

    const absolutePath = path.join(cfg.uploadDir, key);
    await fs.writeFile(absolutePath, buffer);

    logger.debug('resume_stored', { userId, key, sizeBytes: buffer.length });

    return {
      key,
      absolutePath,
      originalName: safeName,
      mimeType,
      sizeBytes: buffer.length,
    };
  }

  async deleteByKey(key: string): Promise<void> {
    try {
      const absolutePath = path.join(getConfig().uploadDir, key);
      await fs.unlink(absolutePath);
      logger.debug('resume_deleted', { key });
    } catch {
      /* file may not exist */
    }
  }

  async cleanupUserResumes(userId: string, keepLatest = 3): Promise<void> {
    try {
      const userDir = path.join(getConfig().uploadDir, userId);
      const entries = await fs.readdir(userDir).catch(() => [] as string[]);
      if (entries.length <= keepLatest) return;
      const sorted = entries.sort().reverse();
      const toRemove = sorted.slice(keepLatest);
      await Promise.all(
        toRemove.map((name) => fs.unlink(path.join(userDir, name)).catch(() => undefined))
      );
    } catch {
      /* non-blocking cleanup */
    }
  }
}

export default new StorageService();
