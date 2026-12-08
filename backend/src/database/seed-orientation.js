import { demoQuestions } from './demo-questions.js';
import { orientationClubs } from './orientation-clubs.js';
import { quizVersion } from '../services/quiz-settings.js';

export async function seedOrientation(client, clubIds) {
  const questionRecords = demoQuestions.map((question, index) => ({
    content: question.content, criterion: question.criterion, group_code: question.group,
    question_type: question.type, max_selections: question.maxSelections, display_order: index + 1,
  }));
  const optionRecords = demoQuestions.flatMap(({ criterion, options }) =>
    options.map(({ content, value, matchingTags = [], isExclusive = false }, index) => ({
      criterion, content, value, matching_tags: matchingTags, is_exclusive: isExclusive, display_order: index + 1,
    })),
  );

  await client.query(`
    INSERT INTO questions (quiz_version, criterion, content, group_code, question_type, max_selections, display_order)
    SELECT $1::int, criterion, content, group_code, question_type, max_selections, display_order
    FROM jsonb_to_recordset($2::jsonb) AS q(criterion text, content text, group_code text, question_type text,
      max_selections int, display_order int)
    ON CONFLICT (quiz_version, criterion) DO UPDATE SET
      content = EXCLUDED.content, group_code = EXCLUDED.group_code, question_type = EXCLUDED.question_type,
      max_selections = EXCLUDED.max_selections, display_order = EXCLUDED.display_order
  `, [quizVersion, JSON.stringify(questionRecords)]);

  await client.query(`
    INSERT INTO options (question_id, content, value, display_order, matching_tags, is_exclusive)
    SELECT q.id, o.content, o.value, o.display_order, o.matching_tags, o.is_exclusive
    FROM jsonb_to_recordset($2::jsonb) AS o(criterion text, content text, value jsonb,
      display_order int, matching_tags jsonb, is_exclusive boolean)
    JOIN questions q ON q.quiz_version = $1 AND q.criterion = o.criterion
    ON CONFLICT (question_id, display_order) DO UPDATE SET
      content = EXCLUDED.content, value = EXCLUDED.value,
      matching_tags = EXCLUDED.matching_tags, is_exclusive = EXCLUDED.is_exclusive
  `, [quizVersion, JSON.stringify(optionRecords)]);

  const profiles = [...clubIds].map(([id, shortName]) => ({ id, profile: orientationClubs[shortName] }));
  await client.query(`
    UPDATE clubs c SET matching_profile = jsonb_set(
      COALESCE(c.matching_profile, '{}'::jsonb), '{orientation}', entry.profile
    )
    FROM jsonb_to_recordset($1::jsonb) AS entry(id int, profile jsonb)
    WHERE c.id = entry.id AND c.is_demo
  `, [JSON.stringify(profiles)]);
}
