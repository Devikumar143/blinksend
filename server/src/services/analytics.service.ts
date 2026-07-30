import { db } from '../database/db.js';
import { AnalyticsSummary } from '../types/index.js';

export class AnalyticsService {
  static getSummary(): AnalyticsSummary {
    const files = db.getFiles();
    const scans = db.getScans();

    const now = Date.now();
    let totalDownloads = 0;
    let totalScans = 0;
    let activeLinks = 0;
    let expiredLinks = 0;
    let storageUsedBytes = 0;

    files.forEach((f) => {
      totalDownloads += f.downloadsCount;
      totalScans += f.scansCount;
      storageUsedBytes += f.size;

      if (f.expiresAt && new Date(f.expiresAt).getTime() < now) {
        expiredLinks++;
      } else {
        activeLinks++;
      }
    });

    const scansByDevice: Record<string, number> = {};
    const scansByBrowser: Record<string, number> = {};
    const scansByCountry: Record<string, number> = {};

    scans.forEach((s) => {
      scansByDevice[s.device] = (scansByDevice[s.device] || 0) + 1;
      scansByBrowser[s.browser] = (scansByBrowser[s.browser] || 0) + 1;
      scansByCountry[s.country] = (scansByCountry[s.country] || 0) + 1;
    });

    return {
      totalUploads: files.length,
      totalDownloads,
      totalScans,
      activeLinks,
      expiredLinks,
      storageUsedBytes,
      bandwidthUsedBytes: db.getBandwidth(),
      recentScans: scans.slice(0, 10),
      topFiles: [...files].sort((a, b) => b.downloadsCount - a.downloadsCount).slice(0, 5),
      scansByDevice,
      scansByBrowser,
      scansByCountry,
    };
  }
}
