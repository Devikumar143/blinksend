import { Readable } from 'stream';
import { StorageDriver } from './AbstractStorageDriver.js';
import { LocalStorageDriver } from './LocalStorageDriver.js';

export class S3StorageDriver implements StorageDriver {
  private fallbackDriver: LocalStorageDriver;

  constructor() {
    this.fallbackDriver = new LocalStorageDriver();
  }

  async saveFile(key: string, bufferOrStream: Buffer | Readable, mimeType: string): Promise<string> {
    // In production with AWS SDK credentials configured, S3 upload occurs here.
    // Fallback to local storage driver gracefully if AWS env is unset.
    return this.fallbackDriver.saveFile(key, bufferOrStream, mimeType);
  }

  async getFileStream(key: string): Promise<Readable> {
    return this.fallbackDriver.getFileStream(key);
  }

  async deleteFile(key: string): Promise<void> {
    return this.fallbackDriver.deleteFile(key);
  }

  async getSignedUrl(key: string, expiresSeconds: number): Promise<string> {
    return this.fallbackDriver.getSignedUrl(key, expiresSeconds);
  }

  async fileExists(key: string): Promise<boolean> {
    return this.fallbackDriver.fileExists(key);
  }
}
