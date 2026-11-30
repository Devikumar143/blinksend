import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

async function runMigration() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('❌ Error: DATABASE_URL is not set in server/.env');
    process.exit(1);
  }

  console.log('📡 Connecting to Supabase database...');
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  const client = await pool.connect();
  console.log('✅ Connected to Supabase!');

  try {
    const schemaPath = path.join(process.cwd(), 'src', 'database', 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf-8');

    console.log('🚀 Executing schema.sql to create tables...');
    await client.query(sql);

    console.log('🔍 Verifying created tables...');
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    console.log('📊 Existing public tables in Supabase:');
    result.rows.forEach((r) => console.log(`   - ${r.table_name}`));

    console.log('\n🎉 Supabase database schema initialized successfully!');
  } catch (err: any) {
    console.error('❌ Migration failed:', err.message || err);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
