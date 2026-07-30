import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { StorageDriver } from './AbstractStorageDriver.js';
import { ENV } from '../config/env.js';

export class LocalStorageDriver implements StorageDriver {
  private uploadDir: string;

  constructor() {
    this.uploadDir = ENV.UPLOAD_DIR;
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(key: string, bufferOrStream: Buffer | Readable, _mimeType: string): Promise<string> {
    const filePath = path.join(this.uploadDir, key);
    
    if (Buffer.isBuffer(bufferOrStream)) {
      await fs.promises.writeFile(filePath, bufferOrStream);
    } else {
      const writeStream = fs.createWriteStream(filePath);
      await new Promise<void>((resolve, reject) => {
        bufferOrStream.pipe(writeStream);
        writeStream.on('finish', () => resolve());
        writeStream.on('error', reject);
      });
    }

    return key;
  }

  async getFileStream(key: string): Promise<Readable> {
    const filePath = path.join(this.uploadDir, key);
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found in storage: ${key}`);
    }
    return fs.createReadStream(filePath);
  }

  async deleteFile(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }

  async getSignedUrl(key: string, _expiresSeconds: number): Promise<string> {
    // Return relative API route for direct download stream
    return `/api/files/download/${key}`;
  }

  async fileExists(key: string): Promise<boolean> {
    const filePath = path.join(this.uploadDir, key);
    return fs.existsSync(filePath);
  }
}
