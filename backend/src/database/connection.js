import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

if (!process.env.DATABASE_URL) throw new Error('Thiếu biến môi trường DATABASE_URL.');

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

pool.on('error', (error) => {
  console.error('Kết nối PostgreSQL bị gián đoạn.', error.code ?? error.name);
});

export default pool;
