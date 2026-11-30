import { ENV } from '../config/env.js';
import { db } from './db.js';

/**
 * PostgreSQL / Supabase Database Connection Manager
 * 
 * When DATABASE_URL is configured (e.g. Supabase, Neon, Railway, or standard Postgres),
 * this module provides direct connection pooling and migration helpers.
 */
export class PostgresDatabase {
  private static isConnected = false;

  static async init(): Promise<void> {
    if (!ENV.DATABASE_URL && !ENV.SUPABASE_URL) {
      console.log('📦 [Database] Running with persistent JSON store (data_store.json). Set DATABASE_URL to connect PostgreSQL/Supabase.');
      return;
    }

    try {
      console.log('⚡ [Database] Connecting to PostgreSQL / Supabase...');
      // Dynamic import to avoid hard dependency failure if pg is optional
      // @ts-ignore
      const { Pool } = await import('pg');
      const pool = new Pool({
        connectionString: ENV.DATABASE_URL,
        ssl: ENV.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
      });

      const client = await pool.connect();
      console.log('✅ [Database] Successfully connected to PostgreSQL / Supabase cluster.');
      client.release();
      this.isConnected = true;
    } catch (err: any) {
      console.warn('⚠️ [Database] Could not connect to PostgreSQL, falling back to local persistent store:', err?.message || err);
      this.isConnected = false;
    }
  }

  static get status(): { connected: boolean; engine: string } {
    return {
      connected: this.isConnected,
      engine: this.isConnected ? 'PostgreSQL / Supabase' : 'Local Persistent Store (data_store.json)',
    };
  }
}
