import pool from '../database/connection.js';
import { HttpError, toCamelCase } from '../utils/http.js';

const ratingJoin = `
  LEFT JOIN LATERAL (
    SELECT ROUND(AVG(rating), 1)::float AS average_rating, COUNT(*)::int AS review_count
    FROM reviews WHERE club_id = c.id
  ) AS rating ON TRUE
`;

const cardFields = `
  c.id, c.name, c.short_name, c.category, c.summary, c.cover_image, c.tags,
  c.schedule_days, c.monthly_fee, c.commitment_level, c.is_demo,
  rating.average_rating, rating.review_count
`;

const fullFields = `c.*, c.last_updated_at::text AS last_updated_at,
  c.weekly_hours::float AS weekly_hours, rating.average_rating, rating.review_count`;

const feeConditions = {
  free: 'c.monthly_fee = 0',
  under_100k: 'c.monthly_fee > 0 AND c.monthly_fee < 100000',
  '100k_to_300k': 'c.monthly_fee BETWEEN 100000 AND 300000',
  over_300k: 'c.monthly_fee > 300000',
  unknown: 'c.monthly_fee IS NULL',
};

const vietnameseUppercase = 'ÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ';

export async function listClubs({ search, category, scheduleDay, feeRange, maxMonthlyFee, commitment }) {
  const conditions = [];
  const values = [];
  if (search) {
    const pattern = '%' + search.normalize().toLowerCase().replace(/[\\%_]/g, '\\$&') + '%';
    values.push(pattern, vietnameseUppercase, vietnameseUppercase.toLowerCase());
    // Vietnamese case folding also works on PostgreSQL databases using the C locale.
    const fields = ['name', 'short_name', 'summary', 'description'];
    conditions.push('(' + fields.map((field) =>
      `translate(normalize(c.${field}), $2, $3) ILIKE $1`).join(' OR ') + ')');
  }
  if (category) conditions.push('c.category = $' + values.push(category));
  if (scheduleDay) conditions.push('c.schedule_days ? $' + values.push(scheduleDay));
  if (feeRange) conditions.push(feeConditions[feeRange]);
  if (maxMonthlyFee != null) conditions.push('c.monthly_fee <= $' + values.push(maxMonthlyFee));
  if (commitment) conditions.push('c.commitment_level = $' + values.push(commitment));
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const { rows } = await pool.query(`
    SELECT ${cardFields} FROM clubs c ${ratingJoin} ${where} ORDER BY c.id
  `, values);
  return rows.map(toCamelCase);
}

export async function getClub(id) {
  const { rows } = await pool.query(`
    SELECT ${fullFields} FROM clubs c ${ratingJoin} WHERE c.id = $1
  `, [id]);
  if (!rows.length) throw new HttpError(404, 'Không tìm thấy câu lạc bộ.');
  return toCamelCase(rows[0]);
}

export async function compareClubs(ids) {
  const { rows } = await pool.query(`
    SELECT ${fullFields} FROM clubs c ${ratingJoin}
    WHERE c.id = ANY($1::int[]) ORDER BY array_position($1::int[], c.id)
  `, [ids]);
  if (rows.length !== ids.length) throw new HttpError(404, 'Có câu lạc bộ không còn trong danh sách.');
  return rows.map(toCamelCase);
}
