import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateClubScore, rankRecommendations } from '../src/services/matching.js';
import { generateUserProfile } from '../src/services/quiz-profile.js';
import { demoQuestions } from '../src/database/demo-questions.js';
import { demoClubs } from '../src/database/demo-clubs.js';
import { demoClubDetails } from '../src/database/demo-club-details.js';
import { orientationClubs } from '../src/database/orientation-clubs.js';

const select = (criterion, ...indices) => {
  const question = demoQuestions.find((item) => item.criterion === criterion);
  return {
    ...question, options: indices.map((index) => ({ matchingTags: [], ...question.options[index] })),
  };
};

const seededClubs = demoClubs.map((club, index) => ({
  id: index + 1, name: club.name, category: club.category, summary: club.summary,
  matching_profile: { orientation: orientationClubs[club.shortName] },
  schedule_days: club.scheduleDays, schedule_periods: club.schedulePeriods, weekly_hours: club.weeklyHours,
  monthly_fee: club.monthlyFee, commitment_level: club.commitmentLevel, departments: club.departments,
  schedule_description: club.scheduleDescription, culture: demoClubDetails[club.shortName]?.culture,
}));

test('Technology, arts, sports, networking and community produce relevant recommendations', () => {
  const scenarios = [
    { id: 1, field: 1, format: 0, goal: 0, skill: 4 },
    { id: 7, field: 4, format: 2, goal: 4, skill: 5 },
    { id: 8, field: 5, format: 4, goal: 6, skill: 1 },
    { id: 4, field: 2, format: 3, goal: 2, skill: 0 },
    { id: 9, field: 6, format: 6, goal: 5, skill: 6 },
  ];
  for (const { id, field, format, goal, skill } of scenarios) {
    const answers = [select('fields', field), select('formats', format), select('goals', goal), select('skills', skill)];
    const ranked = rankRecommendations(seededClubs.map((club) => calculateClubScore(club, answers)));
    const target = ranked.find(({ clubId }) => clubId === id);
    assert.equal(target.scores.interest, 100);
    assert.equal(target.scores.goal, 100);
    assert.ok(ranked.slice(0, 3).includes(target));
    assert.ok(target.matchReasons.length >= 4);
  }
});

test('Multiple selections use per-question coverage and eliminate duplicate tags', () => {
  const club = seededClubs[0];
  const fields = select('fields', 1, 4, 6, 1);
  const results = calculateClubScore(club, [
    fields, fields, select('formats', 0, 2), select('goals', 0), select('social', 2),
  ]);
  assert.ok(Math.abs(results.scores.interest - (100 / 3 + 100) / 2) < 1e-9);
  assert.equal(results.scores.goal, 100);
  assert.equal(results.scores.personality, 100);
  assert.equal(results.scores.condition, null);
  assert.equal(results.matchScore, 86);
  assert.equal(results.matchReasons.filter((reason) => reason.includes('Công nghệ')).length, 1);
});

test('Likert distance uses the full 1–5 scale and skips missing traits', () => {
  const club = { matching_profile: { orientation: { personality: { social: 5, teamwork: 5 } } } };
  const result = calculateClubScore(club, [select('social', 0), select('teamwork', 3), select('creativity', 2)]);
  assert.equal(result.scores.personality, 37.5);
  assert.equal(result.matchScore, 38);
  assert.equal(result.missingInformation.length, 1);
  assert.deepEqual(calculateClubScore(club, [select('social', 0), select('teamwork', 3), select('creativity', 2)]), result);
});

test('Undecided answers, missing fees and missing schedules have no fabricated score or warning', () => {
  const unknown = calculateClubScore({}, [
    select('fields', 8), select('hobbies', 7), select('formats', 8), select('skills', 8),
    select('schedule_day', 5), select('budget', 0), select('experience', 0), select('roles', 7),
  ]);
  assert.equal(unknown.matchScore, null);
  assert.ok(Object.values(unknown.scores).every((score) => score === null));
  assert.equal(unknown.missingInformation.length, 2);
  assert.equal(unknown.participationStatus, 'UNKNOWN');
  assert.deepEqual(unknown.warnings, []);

  const emptyKnown = calculateClubScore({ matching_profile: { orientation: { fields: [] } } }, [select('fields', 0)]);
  assert.equal(emptyKnown.matchScore, 0);
  assert.deepEqual(emptyKnown.missingInformation, []);
});

test('Weekend and full-week availability that cover all sessions get the same score', () => {
  const club = seededClubs[0];
  const period = select('schedule_period', 1);
  const weekend = calculateClubScore(club, [select('schedule_day', 5, 6), period]);
  const fullWeek = calculateClubScore(club, [select('schedule_day', 0, 1, 2, 3, 4, 5, 6), period]);
  assert.equal(weekend.scores.condition, 100);
  assert.equal(fullWeek.scores.condition, 100);
  assert.equal(weekend.participationStatus, 'COMPATIBLE');
  assert.equal(calculateClubScore(seededClubs[8], [select('schedule_day', 1), select('schedule_period', 0)])
    .scores.condition, 100);
});

test('Paired schedule detects conflicts even when days and time slots separately overlap', () => {
  const club = structuredClone(seededClubs[0]);
  club.matching_profile.orientation.sessions = [
    { day: 'monday', period: 'morning' }, { day: 'sunday', period: 'evening' },
  ];
  const result = calculateClubScore(club, [select('fields', 1), select('schedule_day', 0), select('schedule_period', 2)]);
  assert.equal(result.scores.interest, 100);
  assert.equal(result.scores.condition, 25);
  assert.equal(result.participationStatus, 'NEEDS_CONSIDERATION');
  assert.ok(result.warnings.some((text) => text.includes('khung giờ')));
});

test('A high preference score retains concrete schedule and low-budget warnings', () => {
  const result = calculateClubScore(seededClubs[0], [
    select('fields', 1), select('goals', 0), select('skills', 4), select('schedule_day', 0), select('budget', 0),
  ]);
  assert.equal(result.scores.interest, 100);
  assert.equal(result.scores.goal, 100);
  assert.equal(result.scores.condition, 0);
  assert.equal(result.warnings.length, 2);
  assert.equal(result.participationStatus, 'NEEDS_CONSIDERATION');
});

test('Fees, time and commitment respect the inclusive or exclusive limits', () => {
  const club = { monthly_fee: 100000, weekly_hours: '2.0', commitment_level: 'high' };
  const result = calculateClubScore(club, [select('budget', 2), select('weekly_hours', 0), select('commitment', 1)]);
  assert.equal(result.scores.condition, 100 / 3);
  assert.equal(result.warnings.length, 2);
  const flexible = calculateClubScore(club, [select('budget', 6), select('weekly_hours', 4), select('commitment', 3)]);
  assert.equal(flexible.scores.condition, 100);
  assert.deepEqual(flexible.warnings, []);
});

test('Matching explains the selected environment, real schedule and both sides of a budget mismatch', () => {
  const answers = [select('club_role', 6), select('schedule_day', 0), select('budget', 2)];
  const codeLab = calculateClubScore(seededClubs[0], answers);
  const roboLab = calculateClubScore(seededClubs[1], answers);
  assert.equal(codeLab.scores.goal, 100);
  assert.ok(codeLab.matchReasons.some((text) => text.includes(demoClubDetails.CodeLab.culture)));
  assert.equal(roboLab.scores.goal, 0);
  assert.ok(roboLab.considerations.some((text) => text.includes(demoClubDetails.RoboLab.culture)));
  assert.ok(roboLab.warnings.some((text) => text.includes('thứ Hai') && text.includes('Chủ nhật')));
  assert.ok(roboLab.warnings.some((text) => text.includes('100.000 đ/tháng') && text.includes('150.000 đ/tháng')));
});

test('Beginner experience scores only when supported or explicitly required', () => {
  const beginner = select('experience', 0);
  const neutral = calculateClubScore(seededClubs[1], [beginner]);
  assert.equal(neutral.scores.experience, null);
  assert.deepEqual(neutral.warnings, []);
  assert.equal(calculateClubScore(seededClubs[0], [beginner]).scores.experience, 100);
  const required = { matching_profile: { orientation: { requiredExperienceLevel: 2 } } };
  assert.equal(calculateClubScore(required, [beginner]).participationStatus, 'NEEDS_CONSIDERATION');
  assert.equal(calculateClubScore(required, [select('experience', 2)]).scores.experience, 100);
});

test('The profile uses response labels, optional tendencies and raw quiz ratings', () => {
  const result = generateUserProfile([
    select('fields', 8), select('formats', 8), select('openness', 3), select('roles', 7),
    select('social', 0), select('teamwork', 4), select('schedule_day', 5, 6), select('budget', 2),
  ]);
  assert.equal(result.title, 'Người đang khám phá bản thân');
  assert.deepEqual(result.interests, []);
  assert.deepEqual(result.personality, { social: 1, teamwork: 5 });
  assert.deepEqual(result.conditions.availableDays, ['Thứ Bảy', 'Chủ nhật']);
  assert.equal(result.conditions.monthlyBudget, 'Tối đa 100.000 VNĐ');
  assert.ok(result.description.includes('nhiều hình thức'));

  const technology = generateUserProfile([
    select('fields', 1), select('goals', 0, 3), select('skills', 4),
    select('roles', 0), select('challenge', 4),
  ]);
  assert.equal(technology.title, 'Người học hỏi và phát triển');
  assert.deepEqual(technology.preferredRoles, ['Chuyên môn và nghiên cứu']);
  assert.notEqual(technology.description, result.description);
});

test('Ranking puts high compatible clubs first, resolves ties and keeps unrated clubs last', () => {
  const clubs = [
    { clubId: 3, matchScore: 94, participationStatus: 'NEEDS_CONSIDERATION' },
    { clubId: 4, matchScore: null, participationStatus: 'UNKNOWN' },
    { clubId: 2, matchScore: 83, participationStatus: 'COMPATIBLE' },
    { clubId: 1, matchScore: 83, participationStatus: 'COMPATIBLE' },
  ];
  assert.deepEqual(rankRecommendations(clubs).map(({ clubId }) => clubId), [1, 2, 3, 4]);
});
