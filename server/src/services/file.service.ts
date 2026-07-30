import { v4 as uuidv4 } from 'uuid';
import { db } from '../database/db.js';
import { FileItem, ExpirationOption, ShareMode } from '../types/index.js';
import { LocalStorageDriver } from '../storage/LocalStorageDriver.js';
import { SecurityService } from './security.service.js';

const storage = new LocalStorageDriver();

export class FileService {
  static computeExpiration(option: ExpirationOption): string | null {
    const now = Date.now();
    switch (option) {
      case '1h':
        return new Date(now + 3600 * 1000).toISOString();
      case '24h':
        return new Date(now + 86400 * 1000).toISOString();
      case '7d':
        return new Date(now + 86400 * 7 * 1000).toISOString();
      case '30d':
        return new Date(now + 86400 * 30 * 1000).toISOString();
      case 'never':
      default:
        return null;
    }
  }

  static async createFileRecord(params: {
    originalName: string;
    mimeType: string;
    size: number;
    buffer: Buffer;
    uploaderId?: string;
    shareMode?: ShareMode;
    expirationOption?: ExpirationOption;
    password?: string;
    accessCode?: string;
  }): Promise<FileItem> {
    const shareId = uuidv4().substring(0, 10);
    const fileId = `file_${uuidv4()}`;
    const extension = params.originalName.includes('.') ? params.originalName.split('.').pop() : '';
    const storageKey = `${fileId}${extension ? '.' + extension : ''}`;

    await storage.saveFile(storageKey, params.buffer, params.mimeType);

    let passwordHash: string | undefined;
    if (params.password) {
      passwordHash = await SecurityService.hashPassword(params.password);
    }

    const newFile: FileItem = {
      id: fileId,
      shareId,
      originalName: params.originalName,
      mimeType: params.mimeType,
      size: params.size,
      storageKey,
      uploaderId: params.uploaderId || undefined,
      shareMode: params.shareMode || 'PUBLIC',
      passwordHash,
      accessCode: params.accessCode,
      expiresAt: this.computeExpiration(params.expirationOption || '7d'),
      downloadsCount: 0,
      scansCount: 0,
      isPinned: false,
      isFavorite: false,
      isArchived: false,
      virusScanned: true,
      isClean: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.saveFile(newFile);

    // Update user storage if logged in
    if (params.uploaderId) {
      const user = db.getUserById(params.uploaderId);
      if (user) {
        user.storageUsed += params.size;
        db.saveUser(user);
      }
    }

    return newFile;
  }

  static getFileByShareId(shareId: string): FileItem | undefined {
    const file = db.getFileByShareId(shareId);
    if (!file) return undefined;

    // Check expiration
    if (file.expiresAt && new Date(file.expiresAt).getTime() < Date.now()) {
      return undefined;
    }
    return file;
  }

  static async deleteFile(id: string): Promise<boolean> {
    const file = db.getFileById(id);
    if (!file) return false;

    await storage.deleteFile(file.storageKey);
    return db.deleteFile(id);
  }

  static incrementDownloadCount(fileId: string, bytes: number): FileItem | undefined {
    const file = db.getFileById(fileId);
    if (file) {
      file.downloadsCount += 1;
      file.updatedAt = new Date().toISOString();
      db.saveFile(file);
      db.addBandwidth(bytes);
    }
    return file;
  }

  static incrementScanCount(fileId: string): FileItem | undefined {
    const file = db.getFileById(fileId);
    if (file) {
      file.scansCount += 1;
      file.updatedAt = new Date().toISOString();
      db.saveFile(file);
    }
    return file;
  }
}
