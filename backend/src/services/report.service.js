import pool from '../database/connection.js';
import { HttpError, toCamelCase } from '../utils/http.js';

export async function createReport(clubId, content) {
  const { rows } = await pool.query(`
    INSERT INTO reports (club_id, content)
    SELECT id, $2 FROM clubs WHERE id = $1
    RETURNING id, club_id, content, created_at
  `, [clubId, content]);
  if (!rows.length) throw new HttpError(404, 'Không tìm thấy câu lạc bộ.');
  return toCamelCase(rows[0]);
}
