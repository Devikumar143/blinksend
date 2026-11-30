import { describe, it, expect } from 'vitest';
import { FileService } from '../src/services/file.service.js';
import { SecurityService } from '../src/services/security.service.js';
import { QRService } from '../src/services/qr.service.js';
import { db } from '../src/database/db.js';

describe('BlinkSend Backend Core Services & Developer API', () => {
  it('should hash and verify passwords securely', async () => {
    const rawPass = 'SecretPass123!';
    const hashed = await SecurityService.hashPassword(rawPass);
    expect(hashed).not.toBe(rawPass);
    const match = await SecurityService.verifyPassword(rawPass, hashed);
    expect(match).toBe(true);
  });

  it('should generate valid QR code data URLs', async () => {
    const dataUrl = await QRService.generateDataURL('https://blinksend.io/share/demo-123');
    expect(dataUrl).toContain('data:image/png;base64');
  });

  it('should compute proper file expiration timestamps', () => {
    const exp1h = FileService.computeExpiration('1h');
    expect(exp1h).not.toBeNull();
    const expTime = new Date(exp1h!).getTime();
    expect(expTime).toBeGreaterThan(Date.now());
  });

  it('should parse user agents correctly for live scan tracking', () => {
    const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)';
    const parsed = SecurityService.parseUserAgent(ua);
    expect(parsed.device).toBe('Mobile');
    expect(parsed.os).toBe('iOS');
  });

  it('should create file records via developer API service layer', async () => {
    const file = await FileService.createFileRecord({
      originalName: 'api_test.txt',
      mimeType: 'text/plain',
      size: 1024,
      buffer: Buffer.from('API Service Test Content'),
      shareMode: 'PUBLIC',
      expirationOption: '24h',
    });

    expect(file.id).toBeDefined();
    expect(file.shareId).toBeDefined();
    expect(file.originalName).toBe('api_test.txt');
  });

  it('should register, lookup, update usage and revoke API keys in database', () => {
    const testKey = 'bs_live_test_key_12345';
    
    // Register
    db.saveApiKey({
      id: 'key-1',
      key: testKey,
      name: 'Test Key',
      rateLimitPer15Min: 500,
      usageCount: 0,
      status: 'ACTIVE',
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      expiresAt: null,
    });

    // Lookup
    const record = db.getApiKey(testKey);
    expect(record).toBeDefined();
    expect(record?.status).toBe('ACTIVE');
    expect(record?.usageCount).toBe(0);

    // Increment Usage
    db.incrementApiKeyUsage(testKey);
    const updated = db.getApiKey(testKey);
    expect(updated?.usageCount).toBe(1);
    expect(updated?.lastUsedAt).not.toBeNull();

    // Revoke
    const revoked = db.revokeApiKey(testKey);
    expect(revoked).toBe(true);
    expect(db.getApiKey(testKey)?.status).toBe('REVOKED');
  });
});
