import pool from '../database/connection.js';
import { HttpError } from '../utils/http.js';
import { calculateClubScore, rankRecommendations } from './matching.js';
import { generateUserProfile } from './quiz-profile.js';
import { questionCount, quizGroups, quizVersion } from './quiz-settings.js';
import { validateAnswers } from './quiz-validation.js';

async function getQuestions() {
  const { rows } = await pool.query(`
    SELECT q.id, q.content, q.criterion, q.group_code AS "group", q.question_type AS type,
      q.display_order AS "displayOrder", q.max_selections AS "maxSelections",
      COALESCE(
        jsonb_agg(jsonb_build_object('id', o.id, 'content', o.content, 'value', o.value,
          'matchingTags', o.matching_tags, 'isExclusive', o.is_exclusive)
          ORDER BY o.display_order) FILTER (WHERE o.id IS NOT NULL), '[]'::jsonb
      ) AS options
    FROM questions q LEFT JOIN options o ON o.question_id = q.id
    WHERE q.quiz_version = $1
    GROUP BY q.id ORDER BY q.display_order
  `, [quizVersion]);
  if (rows.length !== questionCount || rows.some((question) => !question.options.length)) {
    throw new HttpError(503, 'Bộ câu hỏi định hướng chưa sẵn sàng.');
  }
  return rows;
}

export async function listQuestions() {
  const questions = await getQuestions();
  return {
    version: quizVersion,
    groups: quizGroups,
    questions: questions.map(({ criterion, options, ...question }) => ({
      ...question,
      options: options.map(({ id, content, value, isExclusive }) => ({
        id, content, isExclusive,
        ...(question.type === 'LIKERT_SCALE' ? { value } : {}),
      })),
    })),
  };
}

export async function matchClubs(body) {
  const answers = validateAnswers(body, await getQuestions());
  const { rows } = await pool.query(`
    SELECT id, name, category, summary, cover_image, is_demo, tags, activities, activity_format,
      benefits, skills_learned, culture, beginner_requirements, schedule_days, schedule_periods, schedule_description,
      weekly_hours, monthly_fee, commitment_level, departments, matching_profile
    FROM clubs ORDER BY id
  `);
  return {
    version: quizVersion,
    groups: quizGroups,
    profile: generateUserProfile(answers),
    recommendations: rankRecommendations(rows.map((club) => calculateClubScore(club, answers))),
  };
}
