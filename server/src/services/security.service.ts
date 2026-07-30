import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export class SecurityService {
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateToken(payload: object, expiresIn: string | number = '24h'): string {
    return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: expiresIn as any });
  }

  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, ENV.JWT_SECRET);
    } catch {
      return null;
    }
  }

  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  static parseUserAgent(ua: string) {
    let browser = 'Unknown Browser';
    let os = 'Unknown OS';
    let device = 'Desktop';

    if (/iphone|ipad|ipod/i.test(ua)) {
      device = 'Mobile';
      os = 'iOS';
    } else if (/android/i.test(ua)) {
      device = 'Mobile';
      os = 'Android';
    } else if (/macintosh|mac os x/i.test(ua)) {
      os = 'macOS';
    } else if (/windows/i.test(ua)) {
      os = 'Windows';
    } else if (/linux/i.test(ua)) {
      os = 'Linux';
    }

    if (/chrome|crios/i.test(ua)) {
      browser = 'Chrome';
    } else if (/firefox|fxios/i.test(ua)) {
      browser = 'Firefox';
    } else if (/safari/i.test(ua) && !/chrome/i.test(ua)) {
      browser = 'Safari';
    } else if (/edg/i.test(ua)) {
      browser = 'Edge';
    }

    return { browser, os, device };
  }

  static parseGeoIp(ip: string) {
    // Determine real local network vs public network location label
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      return { city: 'Local Network', country: 'Wi-Fi Device' };
    }
    return { city: 'Remote Location', country: 'Public Internet' };
  }
}
