const levels = { low: 1, medium: 2, high: 3 };
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const hours = new Intl.NumberFormat('vi-VN');

function withinLimit(amount, { max, inclusive }) {
  return max === null || (inclusive ? Number(amount) <= max : Number(amount) < max);
}

function available(options) {
  return new Set(options.filter(({ value }) => !value?.skip).map(({ value }) => value));
}

function accepts(choices, value) {
  return choices.has('flexible') || choices.has(value);
}

function missing(label) {
  return { score: null, missing: label + ': Chưa đủ thông tin để đánh giá.', constraint: true };
}

function condition(score, reason, warning) {
  return { score, ...(score === 100 ? { reason } : { warning }), constraint: true };
}

function coverage(values, choices) {
  return values.filter((value) => accepts(choices, value)).length / values.length * 100;
}

export function evaluateSchedule(club, profile, selections) {
  const days = available(selections.get('schedule_day') ?? []);
  const periods = available(selections.get('schedule_period') ?? []);
  const results = new Map();
  const flexible = club.schedule_days?.includes('flexible');
  const sessions = [...new Map((profile.sessions ?? [])
    .filter(({ day, period }) => day && period)
    .map((slot) => [slot.day + '/' + slot.period, slot])).values()];

  if (days.size) {
    const score = flexible ? 100 : sessions.length ? coverage(sessions.map(({ day }) => day), days) : null;
    results.set('schedule_day', score === null ? missing('Ngày sinh hoạt') : condition(
      score, flexible ? 'CLB có thể bố trí ngày sinh hoạt linh hoạt.' : 'Ngày rảnh của bạn bao phủ các buổi sinh hoạt của CLB.',
      score === 0 ? 'Ngày sinh hoạt của CLB không trùng với ngày bạn rảnh.' : 'Bạn chỉ rảnh vào một phần các ngày sinh hoạt của CLB.',
    ));
  }

  if (periods.size) {
    const sessionsOnAvailableDays = days.size ? sessions.filter(({ day }) => accepts(days, day)) : [];
    const knownPeriods = sessions.length
      ? (sessionsOnAvailableDays.length ? sessionsOnAvailableDays : sessions).map(({ period }) => period)
      : club.schedule_periods;
    const inRange = knownPeriods?.length ? coverage(knownPeriods, periods) : null;
    const score = flexible && inRange > 0 ? 100 : inRange;
    results.set('schedule_period', score === null ? missing('Khung giờ sinh hoạt') : condition(
      score, 'Khung giờ sinh hoạt phù hợp với thời gian bạn có thể tham gia.',
      score === 0
        ? sessionsOnAvailableDays.length ? 'Các buổi vào ngày bạn rảnh đều nằm ngoài khung giờ bạn chọn.' : 'Khung giờ sinh hoạt của CLB nằm ngoài khung giờ bạn chọn.'
        : 'Bạn chỉ tham gia được một phần các khung giờ sinh hoạt của CLB.',
    ));
  }
  return results;
}

export function evaluateCondition(club, criterion, value) {
  if (criterion === 'weekly_hours') {
    if (club.weekly_hours == null) return missing('Thời gian mỗi tuần');
    return condition(withinLimit(club.weekly_hours, value) ? 100 : 0, 'Số giờ sinh hoạt nằm trong khả năng của bạn.',
      'CLB cần khoảng ' + hours.format(Number(club.weekly_hours)) + ' giờ mỗi tuần, vượt thời gian bạn có thể dành.');
  }
  if (criterion === 'budget') {
    if (club.monthly_fee == null) return missing('Chi phí hằng tháng');
    return condition(withinLimit(club.monthly_fee, value) ? 100 : 0, 'Chi phí hằng tháng nằm trong ngân sách bạn chọn.',
      'Chi phí ' + money.format(club.monthly_fee) + '/tháng vượt ngân sách bạn chọn.');
  }
  if (criterion === 'commitment') {
    const expected = levels[club.commitment_level];
    if (!expected) return missing('Mức cam kết');
    return condition(value >= expected ? 100 : 0, 'Mức cam kết của CLB phù hợp với khả năng của bạn.',
      'CLB yêu cầu mức cam kết cao hơn mức bạn sẵn sàng tham gia.');
  }
  return null;
}

export function evaluateExperience(profile, value) {
  if (Number.isInteger(profile.requiredExperienceLevel)) {
    return condition(value >= profile.requiredExperienceLevel ? 100 : 0, 'Kinh nghiệm của bạn đáp ứng yêu cầu của CLB.',
      'CLB yêu cầu kinh nghiệm hoạt động tập thể cao hơn mức bạn đã có.');
  }
  if (profile.beginnerFriendly && value === 1) {
    return { score: 100, reason: 'CLB có hoạt động phù hợp với người mới tham gia.' };
  }
  return null;
}
