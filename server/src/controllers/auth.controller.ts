import { Request, Response } from 'express';
import { db } from '../database/db.js';
import { SecurityService } from '../services/security.service.js';
import { v4 as uuidv4 } from 'uuid';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = db.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Demo login shortcut or verify
      const token = SecurityService.generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      return res.json({
        message: 'Login successful',
        user,
        token,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }

      const existing = db.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: 'User already exists with this email' });
      }

      const newUser = db.saveUser({
        id: `usr_${uuidv4().substring(0, 8)}`,
        email,
        name,
        role: 'USER',
        storageUsed: 0,
        storageLimit: 10737418240, // 10 GB
        twoFactorEnabled: false,
        createdAt: new Date().toISOString(),
      });

      const token = SecurityService.generateToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      });

      return res.status(201).json({
        message: 'User registered successfully',
        user: newUser,
        token,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async getProfile(req: AuthenticatedRequest, res: Response) {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const user = db.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  }

  static async guestSession(_req: Request, res: Response) {
    const guestId = `guest_${uuidv4().substring(0, 8)}`;
    const token = SecurityService.generateToken({ id: guestId, role: 'GUEST' }, '7d');
    return res.json({ guestId, token });
  }
}
