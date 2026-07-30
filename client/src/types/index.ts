export type ShareMode = 'PUBLIC' | 'PRIVATE';

export type ExpirationOption = '1h' | '24h' | '7d' | '30d' | 'never';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'USER' | 'ADMIN';
  storageUsed: number;
  storageLimit: number;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface FileItem {
  id: string;
  shareId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storageKey: string;
  uploaderId?: string;
  shareMode: ShareMode;
  expiresAt: string | null;
  downloadsCount: number;
  scansCount: number;
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  virusScanned: boolean;
  isClean: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ScanRecord {
  id: string;
  fileId: string;
  shareId: string;
  ip: string;
  userAgent: string;
  browser: string;
  os: string;
  device: string;
  country: string;
  city: string;
  scannedAt: string;
}

export interface AccessRequest {
  id: string;
  fileId: string;
  shareId: string;
  requesterSocketId: string;
  requesterIp: string;
  requesterUserAgent: string;
  browser: string;
  os: string;
  country: string;
  status: 'PENDING' | 'APPROVED' | 'DENIED';
  requestedAt: string;
  respondedAt?: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  fileId?: string;
  shareId?: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  metadata?: any;
  createdAt: string;
}

export interface UploadProgressItem {
  id: string;
  file: File;
  progress: number; // 0 to 100
  speedMbps: number;
  remainingSec: number;
  status: 'QUEUED' | 'UPLOADING' | 'PAUSED' | 'COMPLETED' | 'ERROR' | 'CANCELLED';
  result?: FileItem;
  error?: string;
}
