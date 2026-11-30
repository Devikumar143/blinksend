export type ShareMode = 'PUBLIC' | 'PRIVATE';

export type ExpirationOption = '1h' | '24h' | '7d' | '30d' | 'never';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'USER' | 'ADMIN';
  storageUsed: number; // in bytes
  storageLimit: number; // in bytes
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface FileItem {
  id: string;
  shareId: string; // Unique URL slug/token
  originalName: string;
  mimeType: string;
  size: number;
  storageKey: string;
  uploaderId?: string; // null for anonymous guests
  shareMode: ShareMode;
  passwordHash?: string;
  isOtpRequired?: boolean;
  accessCode?: string;
  expiresAt: string | null; // ISO date string or null for never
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
  type:
    | 'QR_SCANNED'
    | 'DOWNLOAD_REQUESTED'
    | 'DOWNLOAD_APPROVED'
    | 'DOWNLOAD_DENIED'
    | 'DOWNLOAD_STARTED'
    | 'DOWNLOAD_COMPLETED'
    | 'LINK_EXPIRED'
    | 'PASSWORD_FAILED'
    | 'FILE_DELETED';
  title: string;
  message: string;
  read: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalUploads: number;
  totalDownloads: number;
  totalScans: number;
  activeLinks: number;
  expiredLinks: number;
  storageUsedBytes: number;
  bandwidthUsedBytes: number;
  recentScans: ScanRecord[];
  topFiles: FileItem[];
  scansByDevice: Record<string, number>;
  scansByBrowser: Record<string, number>;
  scansByCountry: Record<string, number>;
}

export interface ApiKeyRecord {
  id: string;
  key: string;
  name: string;
  userId?: string;
  rateLimitPer15Min: number;
  usageCount: number;
  status: 'ACTIVE' | 'REVOKED';
  lastUsedAt: string | null;
  createdAt: string;
  expiresAt: string | null;
}
