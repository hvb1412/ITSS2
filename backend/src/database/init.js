import { readFile } from 'node:fs/promises';
import pool from './connection.js';

try {
  const [schema, migration] = await Promise.all([
    readFile(new URL('./schema.sql', import.meta.url), 'utf8'),
    readFile(new URL('./migrations/002-orientation.sql', import.meta.url), 'utf8'),
  ]);
  await pool.query(schema + '\n' + migration);
  console.log('Đã khởi tạo 5 bảng và áp dụng migration bài test định hướng.');
} catch (error) {
  console.error('Khởi tạo schema thất bại.', error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
