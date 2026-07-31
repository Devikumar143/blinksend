import { describe, it, expect } from 'vitest';
import { FileService } from '../src/services/file.service.js';
import { SecurityService } from '../src/services/security.service.js';
import { QRService } from '../src/services/qr.service.js';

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
});
