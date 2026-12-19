import pool from './connection.js';
import { demoClubs, demoReviews } from './demo-clubs.js';
import { demoClubDetails } from './demo-club-details.js';
import { seedOrientation } from './seed-orientation.js';

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(31012026)');
    const clubIds = new Map();

    for (const club of demoClubs) {
      const { rows: existing } = await client.query(
        'SELECT id FROM clubs WHERE is_demo AND name = $1 ORDER BY id LIMIT 1', [club.name],
      );
      if (existing.length) {
        clubIds.set(club.name, existing[0].id);
        continue;
      }

      const fields = Object.keys(club).map((key) => key.replace(/[A-Z]/g, (letter) => '_' + letter.toLowerCase()));
      const values = Object.values(club).map((value) => typeof value === 'object' ? JSON.stringify(value) : value);
      const placeholders = values.map((_, index) => '$' + (index + 1));
      const { rows } = await client.query(
        'INSERT INTO clubs (' + fields.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING id',
        values,
      );
      clubIds.set(club.name, rows[0].id);
    }

    for (const club of demoClubs) {
      const details = demoClubDetails[club.shortName];
      if (!details) continue;
      await client.query(`
        UPDATE clubs SET activity_format = COALESCE(activity_format, $2),
          joining_fee = COALESCE(joining_fee, $3), extra_costs = COALESCE(extra_costs, $4),
          skills_learned = COALESCE(skills_learned, $5), culture = COALESCE(culture, $6),
          beginner_requirements = COALESCE(beginner_requirements, $7),
          monthly_fee = COALESCE(monthly_fee, $8), achievements = COALESCE(NULLIF(achievements, '[]'::jsonb), $9),
          cover_image = COALESCE(NULLIF(cover_image, ''), $10), images = COALESCE(NULLIF(images, '[]'::jsonb), $11),
          video_url = COALESCE(NULLIF(video_url, ''), $12), fanpage_url = $13, source_url = $13, source_name = $14
        WHERE id = $1 AND is_demo
      `, [clubIds.get(club.name), details.activityFormat, details.joiningFee, details.extraCosts,
        JSON.stringify(details.skillsLearned), details.culture, details.beginnerRequirements, club.monthlyFee,
        JSON.stringify(club.achievements), club.coverImage, JSON.stringify(club.images), club.videoUrl,
        club.fanpageUrl, club.sourceName]);
    }

    await seedOrientation(client, new Map(demoClubs.map((club) => [clubIds.get(club.name), club.shortName])));

    for (const [name, reviewerName, role, rating, comment] of demoReviews) {
      await client.query(
        `INSERT INTO reviews (club_id, reviewer_name, reviewer_role, rating, comment, is_demo)
         SELECT $1::int, $2::varchar(100), $3::varchar(30), $4::int, $5::text, TRUE
         WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE club_id = $1 AND reviewer_name = $2 AND is_demo)`,
        [clubIds.get(name), reviewerName, role, rating, comment],
      );
    }

    await client.query('COMMIT');
    console.log('Dữ liệu mẫu đã sẵn sàng.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

try {
  await seed();
} catch (error) {
  console.error('Seed thất bại.', error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
