import { evaluateCondition, evaluateExperience, evaluateSchedule } from './matching-conditions.js';
import { groups, traits } from './quiz-settings.js';

const preferences = {
  fields: ['fields', 'Lĩnh vực', 'CLB hoạt động trong lĩnh vực bạn quan tâm: '],
  hobbies: ['hobbies', 'Hoạt động yêu thích', 'Hoạt động gắn với sở thích của bạn: '],
  formats: ['formats', 'Hình thức hoạt động', 'CLB có hình thức bạn muốn trải nghiệm: '],
  goals: ['goals', 'Mục tiêu', 'CLB hỗ trợ mục tiêu bạn chọn: '],
  skills: ['skills', 'Kỹ năng', 'Bạn có thể rèn luyện những kỹ năng đã chọn: '],
  outcomes: ['outcomes', 'Kết quả mong muốn', 'CLB có cơ hội giúp bạn đạt được: '],
  club_role: ['clubRoles', 'Môi trường mong muốn', 'CLB phù hợp với môi trường bạn ưu tiên: '],
  roles: ['roles', 'Vai trò tham gia', 'Bạn có thể thử sức với vai trò: '],
};

function evaluatePreference(available, options, label, prefix, evidence) {
  if (!Array.isArray(available)) {
    return { score: null, missing: label + ': Chưa đủ thông tin để đánh giá.' };
  }
  const distinct = new Map(options.filter(({ matchingTags }) => matchingTags.length)
    .map((option) => [[...new Set(option.matchingTags)].sort().join('|'), option]));
  if (!distinct.size) return null;
  const supported = new Set(available);
  const matches = [];
  const gaps = [];
  for (const option of distinct.values()) {
    const list = option.matchingTags.some((tag) => supported.has(tag)) ? matches : gaps;
    list.push(option.content);
  }

  return {
    score: matches.length / distinct.size * 100,
    reason: matches.length ? prefix + matches.join(', ') + '.' + evidence : undefined,
    consideration: gaps.length ? 'Hồ sơ CLB chưa thể hiện ' + label.toLowerCase() + ' bạn chọn: ' +
      gaps.join(', ') + '.' + (matches.length ? '' : evidence) : undefined,
  };
}

function preferenceEvidence(club, criterion) {
  if (criterion === 'fields' && club.tags?.length) return ' Chủ đề của CLB: ' + club.tags.join(', ') + '.';
  if (criterion === 'formats' && club.activity_format) return ' ' + club.activity_format;
  if (['formats', 'hobbies'].includes(criterion) && club.activities?.length) {
    return ' Hoạt động thường xuyên: ' + club.activities.join(', ') + '.';
  }
  if (criterion === 'goals' && club.benefits?.length) return ' Quyền lợi thành viên: ' + club.benefits.join(', ') + '.';
  if (criterion === 'skills' && club.skills_learned?.length) return ' Kỹ năng trong hồ sơ: ' + club.skills_learned.join(', ') + '.';
  if (criterion === 'club_role' && club.culture) return ' ' + club.culture;
  return '';
}

function evaluateTrait(profile, criterion, value) {
  const label = traits[criterion];
  const clubValue = profile.personality?.[criterion];
  if (!Number.isInteger(clubValue) || clubValue < 1 || clubValue > 5) {
    return { score: null, missing: label + ': Chưa đủ thông tin để đánh giá.' };
  }
  const score = (1 - Math.abs(value - clubValue) / 4) * 100;
  const detail = label + ': bạn chọn ' + value + '/5, mức ghi nhận của CLB là ' + clubValue + '/5.';
  return score >= 75
    ? { score, reason: detail + ' Hai mức khá gần nhau.' }
    : { score, consideration: detail + ' Hai mức chênh lệch rõ.' };
}

function evaluate(club, profile, answer, schedule) {
  const { criterion, type, options } = answer;
  const selected = options.filter(({ value }) => !value?.skip);
  if (!selected.length) return null;
  if (type === 'LIKERT_SCALE') return evaluateTrait(profile, criterion, selected[0].value);
  if (criterion === 'schedule_day' || criterion === 'schedule_period') return schedule.get(criterion);
  if (criterion === 'experience') return evaluateExperience(club, profile, selected[0].value);
  if (answer.group === 'CONDITION') return evaluateCondition(club, criterion, selected[0].value);

  const definition = preferences[criterion];
  if (!definition) return null;
  const [key, label, prefix] = definition;
  let available = profile[key];
  if (criterion === 'fields' && available == null && ['technology', 'language', 'arts', 'sports', 'volunteer'].includes(club.category)) {
    available = [club.category];
  }
  if (criterion === 'roles' && available == null && Array.isArray(club.departments)) {
    available = [...club.departments, ...(profile.extraRoles ?? [])];
    if (club.matching_profile?.orientation) available.push('member');
  }
  return evaluatePreference(available, selected, label, prefix, preferenceEvidence(club, criterion));
}

export function calculateClubScore(club, answers) {
  const distinct = [...new Map(answers.map((answer) => [answer.criterion, answer])).values()];
  const profile = club.matching_profile?.orientation ?? {};
  const schedule = evaluateSchedule(club, profile, new Map(distinct.map(({ criterion, options }) => [criterion, options])));
  const evaluations = distinct.flatMap((answer) => {
    const result = evaluate(club, profile, answer, schedule);
    return result ? [{ ...result, group: answer.group }] : [];
  });

  const scores = {};
  let weightedSum = 0;
  let availableWeight = 0;
  for (const [group, { key, weight }] of Object.entries(groups)) {
    const scored = evaluations.filter((item) => item.group === group && item.score !== null);
    const average = scored.length ? scored.reduce((sum, item) => sum + item.score, 0) / scored.length : null;
    scores[key] = average;
    if (average !== null) {
      weightedSum += average * weight;
      availableWeight += weight;
    }
  }

  const messages = (key) => [...new Set(evaluations.map((item) => item[key]).filter(Boolean))];
  const groupReasons = Object.keys(groups).map((group) => evaluations.find((item) => item.group === group && item.reason)?.reason);
  const warnings = messages('warning');
  const conditions = evaluations.filter(({ constraint }) => constraint);
  const sufficient = conditions.length > 0 && conditions.every(({ score }) => score !== null);

  return {
    clubId: club.id, clubName: club.name, category: club.category, summary: club.summary,
    coverImage: club.cover_image, isDemo: club.is_demo,
    matchScore: availableWeight ? Math.round(weightedSum / availableWeight) : null,
    scores,
    participationStatus: warnings.length ? 'NEEDS_CONSIDERATION' : sufficient ? 'COMPATIBLE' : 'UNKNOWN',
    matchReasons: [...new Set([...groupReasons.filter(Boolean), ...messages('reason')])],
    considerations: messages('consideration'),
    warnings,
    missingInformation: messages('missing'),
  };
}

const statusOrder = { COMPATIBLE: 0, UNKNOWN: 1, NEEDS_CONSIDERATION: 2 };
const priority = (club) => club.matchScore >= 80 && club.participationStatus === 'COMPATIBLE' ? 1 : 0;

export function rankRecommendations(recommendations) {
  return [...recommendations].sort((a, b) =>
    priority(b) - priority(a) ||
    (b.matchScore ?? -1) - (a.matchScore ?? -1) ||
    statusOrder[a.participationStatus] - statusOrder[b.participationStatus] ||
    a.clubId - b.clubId,
  );
}
