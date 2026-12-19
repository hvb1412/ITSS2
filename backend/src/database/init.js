import { readFile } from 'node:fs/promises';
import pool from './connection.js';

try {
  const files = ['./schema.sql', './migrations/002-orientation.sql', './migrations/003-club-details.sql'];
  const statements = await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), 'utf8')));
  await pool.query(statements.join('\n'));
  console.log('Đã khởi tạo cơ sở dữ liệu và cập nhật hồ sơ CLB.');
} catch (error) {
  console.error('Khởi tạo schema thất bại.', error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
