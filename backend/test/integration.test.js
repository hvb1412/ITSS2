import assert from 'node:assert/strict';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { demoQuestions } from '../src/database/demo-questions.js';
import { demoClubs, demoReviews } from '../src/database/demo-clubs.js';
import { quizVersion } from '../src/services/quiz-settings.js';

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error('Hãy cấu hình TEST_DATABASE_URL cho database kiểm thử riêng.');

process.env.DATABASE_URL = connectionString;
process.env.FRONTEND_URL = 'http://localhost:5173';
const { default: app } = await import('../src/app.js');
const { default: pool } = await import('../src/database/connection.js');
let server;
let baseUrl;
const testRecords = { reviews: [], reports: [], clubs: [] };

function databaseScript(name) {
  execFileSync(process.execPath, ['src/database/' + name + '.js'], {
    env: { ...process.env }, stdio: 'pipe',
  });
}

async function startApi() {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = 'http://127.0.0.1:' + server.address().port + '/api';
}

async function stopApi() {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
}

async function request(path, { body, status = 200, headers } = {}) {
  const response = await fetch(baseUrl + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const payload = await response.json();
  assert.equal(response.status, status, JSON.stringify(payload));
  assert.equal(payload.success, status < 400);
  return { ...payload, headers: response.headers };
}

async function counts() {
  const { rows: [result] } = await pool.query(`
    SELECT (SELECT COUNT(*)::int FROM clubs WHERE is_demo) AS clubs,
           (SELECT COUNT(*)::int FROM clubs WHERE is_demo AND matching_profile ? 'orientation') AS profiles,
           (SELECT COUNT(*)::int FROM questions WHERE quiz_version = $1) AS questions,
           (SELECT COUNT(*)::int FROM options o JOIN questions q ON q.id = o.question_id WHERE q.quiz_version = $1) AS options,
           (SELECT COUNT(*)::int FROM reviews WHERE is_demo) AS reviews
  `, [quizVersion]);
  return result;
}

before(async () => {
  databaseScript('init');
  databaseScript('init');
  databaseScript('seed');
  await startApi();
});

after(async () => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ANY($1::int[])', [testRecords.reviews]);
    await pool.query('DELETE FROM reports WHERE id = ANY($1::int[])', [testRecords.reports]);
    await pool.query('DELETE FROM clubs WHERE id = ANY($1::int[])', [testRecords.clubs]);
  } finally {
    await stopApi();
    await pool.end();
  }
});

test('DB and health: five tables, keys, checks, repeatable seed and CORS', async () => {
  const health = await request('/health', { headers: { Origin: 'http://localhost:5173' } });
  assert.deepEqual(health.data, { status: 'ok', database: 'connected' });
  assert.equal(health.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const { rows } = await pool.query(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = current_schema() AND table_type = 'BASE TABLE' ORDER BY table_name
  `);
  assert.deepEqual(rows.map(({ table_name }) => table_name), ['clubs', 'options', 'questions', 'reports', 'reviews']);
  const { rows: constraints } = await pool.query(`
    SELECT constraint_type, COUNT(*)::int AS total
    FROM information_schema.table_constraints
    WHERE table_schema = current_schema() AND constraint_type IN ('PRIMARY KEY','FOREIGN KEY')
    GROUP BY constraint_type
  `);
  assert.deepEqual(Object.fromEntries(constraints.map(({ constraint_type, total }) => [constraint_type, total])),
    { 'PRIMARY KEY': 5, 'FOREIGN KEY': 3 });

  const baseline = await counts();
  assert.deepEqual(baseline, { clubs: demoClubs.length, profiles: demoClubs.length, questions: 20,
    options: demoQuestions.reduce((sum, question) => sum + question.options.length, 0), reviews: demoReviews.length });
  databaseScript('seed');
  assert.deepEqual(await counts(), baseline);
  const { data: [club] } = await request('/clubs');
  await assert.rejects(pool.query('INSERT INTO reports (club_id, content) VALUES ($1, $2)', [2147483647, 'Kiểm tra khóa ngoại']), { code: '23503' });
  await assert.rejects(pool.query(
    'INSERT INTO reviews (club_id, reviewer_name, reviewer_role, rating, comment) VALUES ($1, $2, $3, $4, $5)',
    [club.id, 'Kiểm thử', 'current_member', 6, 'Kiểm tra ràng buộc'],
  ), { code: '23514' });
});

test('Catalog: literal case-insensitive search, combined filters, fee boundaries and detail', async (context) => {
  context.after(async () => {
    await pool.query('DELETE FROM clubs WHERE id = ANY($1::int[])', [testRecords.clubs]);
    testRecords.clubs.length = 0;
  });
  const search = (params) => request('/clubs?' + new URLSearchParams(params));
  const upper = await search({ search: 'LẬP TRÌNH' });
  const lower = await search({ search: 'lập trình' });
  assert.deepEqual(upper.data, lower.data);
  assert.ok(upper.data.some(({ name }) => name === 'CLB Lập trình'));
  assert.equal((await search({ search: 'CODELAB' })).data[0].shortName, 'CodeLab');
  assert.equal((await search({ search: 'thử nghiệm robot' })).data[0].shortName, 'RoboLab');
  assert.deepEqual((await search({ search: '%' })).data, []);
  assert.deepEqual((await search({ search: 'không-có-kết-quả-' + randomUUID() })).data, []);

  const { data: filtered } = await search({ category: 'technology', scheduleDay: 'weekend', feeRange: 'under_100k', commitment: 'medium' });
  assert.deepEqual(filtered.map(({ name }) => name), ['CLB Lập trình']);

  const fees = [0, 99999, 100000, 300000, 300001, null];
  const prefix = 'Phí ' + randomUUID();
  for (const fee of fees) {
    const { rows: [club] } = await pool.query(
      'INSERT INTO clubs (name, summary, description, monthly_fee) VALUES ($1, $2, $3, $4) RETURNING id',
      [prefix + ' ' + fee, 'Dữ liệu kiểm thử', 'Dữ liệu kiểm thử', fee],
    );
    testRecords.clubs.push(club.id);
  }
  for (const [feeRange, expected] of Object.entries({
    free: [0], under_100k: [99999], '100k_to_300k': [100000, 300000], over_300k: [300001], unknown: [null],
  })) {
    assert.deepEqual((await search({ feeRange, search: prefix })).data.map(({ monthlyFee }) => monthlyFee), expected);
  }
  assert.deepEqual((await search({ search: prefix, maxMonthlyFee: 100000 })).data.map(({ monthlyFee }) => monthlyFee), [0, 99999, 100000]);
  assert.deepEqual((await search({ search: prefix, maxMonthlyFee: 0 })).data.map(({ monthlyFee }) => monthlyFee), [0]);
  await request('/clubs?maxMonthlyFee=-1', { status: 400 });
  await request('/clubs?maxMonthlyFee=1.5', { status: 400 });
  await request('/clubs?maxMonthlyFee=2147483648', { status: 400 });
  await request('/clubs?category=invalid', { status: 400 });
  await request('/clubs/abc', { status: 400 });
  await request('/clubs/2147483647', { status: 404 });

  const { data: club } = await request('/clubs/' + filtered[0].id);
  assert.equal(club.name, filtered[0].name);
  assert.equal(club.weeklyHours, 3);
  assert.equal(club.lastUpdatedAt, '2026-12-08');
  assert.ok(club.isDemo && club.sourceName && club.activities.length && club.departments.length);
  assert.ok(club.activityFormat && club.culture && club.skillsLearned.length && club.beginnerRequirements);
  assert.equal(club.joiningFee, 0);
  assert.ok(club.extraCosts);
  assert.ok(club.achievements.length && club.images.length && club.videoUrl.endsWith('.mp4'));
  assert.equal(club.fanpageUrl, 'https://www.facebook.com/hvb1412?locale=vi_VN');
  assert.equal(club.sourceUrl, club.fanpageUrl);
  assert.equal(club.applicationUrl, null);
});

test('Integrated flow: questions → ranked results → detail → compare → review and report', async () => {
  const { data: { version, groups, questions } } = await request('/quiz/questions');
  assert.equal(version, quizVersion);
  assert.deepEqual(groups.map(({ weight }) => weight), [30, 25, 15, 25, 5]);
  assert.deepEqual(groups.map(({ code }) => questions.filter(({ group }) => group === code).length), [4, 4, 5, 5, 2]);
  assert.equal(questions.length, 20);
  for (const [index, question] of questions.entries()) {
    assert.equal(question.displayOrder, index + 1);
    if (question.type === 'LIKERT_SCALE') assert.deepEqual(question.options.map(({ value }) => value), [1, 2, 3, 4, 5]);
    else assert.ok(question.options.every((option) => !Object.hasOwn(option, 'value')));
  }
  const optionIndices = [[1], [0, 6], [0, 1, 2], [0], [0, 1, 3], [1, 4, 7], [1, 2], [1],
    3, 4, 4, 4, 3, [5], [1], [1], [2], [1], [0], [0, 6]];
  const answers = questions.map((question, index) => {
    const selection = optionIndices[index];
    return { questionId: question.id, ...(Array.isArray(selection)
      ? { optionIds: selection.map((choice) => question.options[choice].id) }
      : { value: selection }) };
  });
  const changeAnswer = (index, answer) => answers.map((original, position) =>
    position === index ? { questionId: original.questionId, ...answer } : original,
  );
  const match = (answers, status) => request('/quiz/match', { body: { version, answers }, status });
  await match(answers.slice(1), 400);
  await match([answers[1], ...answers.slice(1)], 400);
  await match(changeAnswer(0, { optionIds: answers[1].optionIds }), 400);
  await match(changeAnswer(0, { optionIds: questions[0].options.slice(0, 4).map(({ id }) => id) }), 400);
  await match(changeAnswer(0, { optionIds: [questions[0].options[0].id, questions[0].options.at(-1).id] }), 400);
  await match(changeAnswer(3, { optionIds: questions[3].options.slice(0, 2).map(({ id }) => id) }), 400);
  await match(changeAnswer(8, { value: 6 }), 400);
  await match(changeAnswer(8, { optionIds: [questions[8].options[0].id] }), 400);
  await match(changeAnswer(8, { value: 3, optionIds: [questions[8].options[0].id] }), 400);
  await request('/quiz/match', { body: { version: 1, answers }, status: 400 });

  const { data: result } = await match(answers);
  const { profile, recommendations: results } = result;
  assert.deepEqual(profile.personality, { social: 3, teamwork: 4, challenge: 4, structure: 4, creativity: 3 });
  assert.equal(profile.title, 'Người học hỏi và phát triển');
  assert.equal(profile.preferredEnvironment, 'Khuyến khích học hỏi và phát triển kỹ năng');
  assert.equal(results[0].clubName, 'CLB Lập trình');
  assert.equal(results[0].matchScore, 100);
  assert.equal(results[0].participationStatus, 'COMPATIBLE');
  assert.ok(results.some(({ warnings }) => warnings.length) && results.some(({ considerations }) => considerations.length));
  assert.ok(results.every(({ matchScore }) => matchScore === null || (matchScore >= 0 && matchScore <= 100)));
  assert.deepEqual((await match(changeAnswer(0, { optionIds: [...answers[0].optionIds, ...answers[0].optionIds] }))).data, result);
  const { data: club } = await request('/clubs/' + results[0].clubId);
  const ids = [club.id, results[1].clubId, results[2].clubId];
  for (const idsToCompare of [[ids[1], ids[0]], ids]) {
    const { data: clubs } = await request('/clubs/compare?ids=' + idsToCompare.join(','));
    assert.deepEqual(clubs.map(({ id }) => id), idsToCompare);
    assert.ok(clubs.every(({ sourceName, lastUpdatedAt }) => sourceName && lastUpdatedAt));
  }
  await request('/clubs/compare?ids=' + club.id, { status: 400 });
  await request('/clubs/compare?ids=' + [club.id, club.id], { status: 400 });
  await request('/clubs/compare?ids=' + [...ids, 2147483647], { status: 400 });
  await request('/clubs/compare?ids=' + [club.id, 2147483647], { status: 404 });

  const path = '/clubs/' + club.id;
  const { data: previous } = await request(path + '/reviews');
  const input = { reviewerName: 'Kiểm thử ' + randomUUID(), reviewerRole: 'former_member', rating: 3, comment: 'Đánh giá kiểm thử tích hợp.' };
  for (const invalid of [{ reviewerName: '  ' }, { reviewerRole: '' }, { rating: 6 }, { rating: 2.5 }, { comment: '' }, { comment: 'x'.repeat(501) }]) {
    await request(path + '/reviews', { body: { ...input, ...invalid }, status: 400 });
  }
  const { data: review } = await request(path + '/reviews', { body: { ...input, isDemo: true }, status: 201 });
  testRecords.reviews.push(review.id);
  assert.equal(review.isDemo, false);
  const { data: updated } = await request(path + '/reviews');
  assert.equal(updated.reviewCount, previous.reviewCount + 1);
  const expectedAverage = (previous.reviews.reduce((sum, row) => sum + row.rating, 0) + 3) / updated.reviewCount;
  assert.equal(updated.averageRating, Number(expectedAverage.toFixed(1)));
  assert.equal(updated.reviews[0].id, review.id);
  assert.equal((await request(path)).data.averageRating, updated.averageRating);

  await request(path + '/reports', { body: { content: '   ' }, status: 400 });
  await request(path + '/reports', { body: { content: 'x'.repeat(1001) }, status: 400 });
  await request('/clubs/2147483647/reports', { body: { content: 'Báo cáo kiểm thử' }, status: 404 });
  const { data: report } = await request(path + '/reports', { body: { content: 'Báo cáo kiểm thử tích hợp.' }, status: 201 });
  testRecords.reports.push(report.id);
  assert.equal(report.clubId, club.id);

  databaseScript('init');
  databaseScript('seed');
  await stopApi();
  await startApi();
  assert.ok((await request(path + '/reviews')).data.reviews.some(({ id }) => id === review.id));
  const { rows } = await pool.query('SELECT content, created_at FROM reports WHERE id = $1 AND club_id = $2', [report.id, club.id]);
  assert.equal(rows[0].content, 'Báo cáo kiểm thử tích hợp.');
  assert.ok(rows[0].created_at instanceof Date);
});
