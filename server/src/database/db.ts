import fs from 'fs';
import path from 'path';
import { User, FileItem, ScanRecord, AccessRequest, NotificationItem, ApiKeyRecord } from '../types/index.js';

const DB_FILE = path.join(process.cwd(), 'data_store.json');

interface DatabaseSchema {
  users: User[];
  apiKeys: ApiKeyRecord[];
  files: FileItem[];
  scans: ScanRecord[];
  accessRequests: AccessRequest[];
  notifications: NotificationItem[];
  bandwidthUsedBytes: number;
}

const defaultSchema: DatabaseSchema = {
  users: [],
  apiKeys: [],
  files: [],
  scans: [],
  accessRequests: [],
  notifications: [],
  bandwidthUsedBytes: 0,
};

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
          users: parsed.users || [],
          apiKeys: parsed.apiKeys || [],
          files: parsed.files || [],
          scans: parsed.scans || [],
          accessRequests: parsed.accessRequests || [],
          notifications: parsed.notifications || [],
          bandwidthUsedBytes: parsed.bandwidthUsedBytes || 0,
        };
      }
    } catch (err) {
      console.warn('Initializing clean database schema:', err);
    }
    this.saveData(defaultSchema);
    return defaultSchema;
  }

  public clearAllData(): void {
    this.data = {
      users: [],
      apiKeys: [],
      files: [],
      scans: [],
      accessRequests: [],
      notifications: [],
      bandwidthUsedBytes: 0,
    };
    this.saveData();
  }

  private saveData(dataToSave: DatabaseSchema = this.data): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2));
    } catch (err) {
      console.error('Failed to save data store:', err);
    }
  }

  // Users
  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  saveUser(user: User): User {
    const idx = this.data.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      this.data.users[idx] = user;
    } else {
      this.data.users.push(user);
    }
    this.saveData();
    return user;
  }

  // Files
  getFiles(): FileItem[] {
    return this.data.files;
  }

  getFileById(id: string): FileItem | undefined {
    return this.data.files.find((f) => f.id === id);
  }

  getFileByShareId(shareId: string): FileItem | undefined {
    return this.data.files.find((f) => f.shareId === shareId);
  }

  saveFile(file: FileItem): FileItem {
    const idx = this.data.files.findIndex((f) => f.id === file.id);
    if (idx >= 0) {
      this.data.files[idx] = file;
    } else {
      this.data.files.unshift(file);
    }
    this.saveData();
    return file;
  }

  deleteFile(id: string): boolean {
    const initialLen = this.data.files.length;
    this.data.files = this.data.files.filter((f) => f.id !== id);
    this.saveData();
    return this.data.files.length < initialLen;
  }

  // Scans
  getScans(): ScanRecord[] {
    return this.data.scans;
  }

  getScansByShareId(shareId: string): ScanRecord[] {
    return this.data.scans.filter((s) => s.shareId === shareId);
  }

  addScan(scan: ScanRecord): ScanRecord {
    this.data.scans.unshift(scan);
    this.saveData();
    return scan;
  }

  // Access Requests
  getAccessRequests(): AccessRequest[] {
    return this.data.accessRequests;
  }

  addAccessRequest(req: AccessRequest): AccessRequest {
    this.data.accessRequests.unshift(req);
    this.saveData();
    return req;
  }

  updateAccessRequestStatus(id: string, status: 'APPROVED' | 'DENIED'): AccessRequest | undefined {
    const req = this.data.accessRequests.find((r) => r.id === id);
    if (req) {
      req.status = status;
      req.respondedAt = new Date().toISOString();
      this.saveData();
    }
    return req;
  }

  // Notifications
  getNotifications(userId?: string): NotificationItem[] {
    if (!userId) return this.data.notifications;
    return this.data.notifications.filter((n) => !n.userId || n.userId === userId);
  }

  addNotification(notif: NotificationItem): NotificationItem {
    this.data.notifications.unshift(notif);
    this.saveData();
    return notif;
  }

  markNotificationsRead(userId?: string): void {
    this.data.notifications.forEach((n) => {
      if (!userId || n.userId === userId) {
        n.read = true;
      }
    });
    this.saveData();
  }

  // API Keys
  getApiKeys(): ApiKeyRecord[] {
    return this.data.apiKeys || [];
  }

  getApiKey(key: string): ApiKeyRecord | undefined {
    return (this.data.apiKeys || []).find((k) => k.key === key);
  }

  saveApiKey(apiKey: ApiKeyRecord): ApiKeyRecord {
    if (!this.data.apiKeys) this.data.apiKeys = [];
    const idx = this.data.apiKeys.findIndex((k) => k.key === apiKey.key);
    if (idx >= 0) {
      this.data.apiKeys[idx] = apiKey;
    } else {
      this.data.apiKeys.push(apiKey);
    }
    this.saveData();
    return apiKey;
  }

  incrementApiKeyUsage(key: string): ApiKeyRecord | undefined {
    if (!this.data.apiKeys) return undefined;
    const record = this.data.apiKeys.find((k) => k.key === key);
    if (record) {
      record.usageCount = (record.usageCount || 0) + 1;
      record.lastUsedAt = new Date().toISOString();
      this.saveData();
    }
    return record;
  }

  revokeApiKey(key: string): boolean {
    if (!this.data.apiKeys) return false;
    const record = this.data.apiKeys.find((k) => k.key === key);
    if (record) {
      record.status = 'REVOKED';
      this.saveData();
      return true;
    }
    return false;
  }

  // Bandwidth tracking
  addBandwidth(bytes: number): void {
    this.data.bandwidthUsedBytes = (this.data.bandwidthUsedBytes || 0) + bytes;
    this.saveData();
  }

  getBandwidth(): number {
    return this.data.bandwidthUsedBytes || 0;
  }
}

export const db = new Database();

