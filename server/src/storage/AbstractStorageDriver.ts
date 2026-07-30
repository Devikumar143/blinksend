import { Readable } from 'stream';

export interface StorageDriver {
  saveFile(key: string, bufferOrStream: Buffer | Readable, mimeType: string): Promise<string>;
  getFileStream(key: string): Promise<Readable>;
  deleteFile(key: string): Promise<void>;
  getSignedUrl(key: string, expiresSeconds: number): Promise<string>;
  fileExists(key: string): Promise<boolean>;
}
