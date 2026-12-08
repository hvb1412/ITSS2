import pool from '../database/connection.js';
import { HttpError, toCamelCase } from '../utils/http.js';

export async function getReviews(clubId) {
  const { rows } = await pool.query(`
    SELECT r.id, r.reviewer_name, r.reviewer_role, r.rating, r.comment, r.is_demo, r.created_at,
      ROUND(AVG(r.rating) OVER (), 1)::float AS average_rating, COUNT(r.id) OVER ()::int AS review_count
    FROM clubs c LEFT JOIN reviews r ON r.club_id = c.id
    WHERE c.id = $1 ORDER BY r.created_at DESC, r.id DESC
  `, [clubId]);
  if (!rows.length) throw new HttpError(404, 'Không tìm thấy câu lạc bộ.');
  const { average_rating: averageRating, review_count: reviewCount } = rows[0];
  const reviews = reviewCount ? rows.map(({ average_rating, review_count, ...row }) => toCamelCase(row)) : [];
  return { averageRating, reviewCount, reviews };
}

export async function createReview(clubId, { reviewerName, reviewerRole, rating, comment }) {
  const { rows } = await pool.query(`
    INSERT INTO reviews (club_id, reviewer_name, reviewer_role, rating, comment)
    SELECT id, $2::varchar(100), $3::varchar(30), $4::int, $5::text FROM clubs WHERE id = $1
    RETURNING id, reviewer_name, reviewer_role, rating, comment, is_demo, created_at
  `, [clubId, reviewerName, reviewerRole, rating, comment]);
  if (!rows.length) throw new HttpError(404, 'Không tìm thấy câu lạc bộ.');
  return toCamelCase(rows[0]);
}
