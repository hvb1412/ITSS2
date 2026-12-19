const levels = { low: 1, medium: 2, high: 3 };
const commitmentLabels = ['thấp', 'trung bình', 'cao', 'nòng cốt'];
const number = new Intl.NumberFormat('vi-VN');
const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const weekends = ['saturday', 'sunday'];
const dayLabels = {
  monday: 'thứ Hai', tuesday: 'thứ Ba', wednesday: 'thứ Tư', thursday: 'thứ Năm', friday: 'thứ Sáu',
  saturday: 'thứ Bảy', sunday: 'chủ nhật', weekday: 'ngày thường', weekend: 'cuối tuần', flexible: 'ngày linh hoạt',
};
const periodLabels = { morning: 'buổi sáng', afternoon: 'buổi chiều', evening: 'buổi tối', flexible: 'khung giờ linh hoạt' };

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

function labels(values, names) {
  return [...new Set(values)].map((value) => names[value]).filter(Boolean).join(', ');
}

function broadDayScore(clubDays, choices) {
  const possibleDays = (clubDays ?? []).flatMap((day) => day === 'weekday' ? weekdays : day === 'weekend' ? weekends : []);
  if (!possibleDays.length) return null;
  const score = coverage(possibleDays, choices);
  // Ngày rảnh có giao nhau nhưng hồ sơ chưa ghi ngày cụ thể để xác nhận.
  return score === 0 || score === 100 ? score : null;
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
    const knownDays = sessions.length ? sessions.map(({ day }) => day) : club.schedule_days ?? [];
    const score = flexible ? 100 : sessions.length ? coverage(knownDays, days) : broadDayScore(knownDays, days);
    const schedule = club.schedule_description || labels(knownDays, dayLabels);
    const detail = ' Bạn chọn ' + labels(days, dayLabels) + '. Lịch CLB: ' + schedule.replace(/\.$/, '') + '.';
    results.set('schedule_day', score === null ? missing('Ngày sinh hoạt') : condition(
      score, (flexible ? 'CLB có thể bố trí ngày sinh hoạt linh hoạt.' : 'Ngày rảnh của bạn khớp với ngày sinh hoạt.') + detail,
      (score === 0 ? 'Ngày sinh hoạt của CLB nằm ngoài lịch rảnh.' : 'Bạn chỉ rảnh vào một phần các ngày sinh hoạt của CLB.') + detail,
    ));
  }

  if (periods.size) {
    const sessionsOnAvailableDays = days.size ? sessions.filter(({ day }) => accepts(days, day)) : [];
    const knownPeriods = sessions.length
      ? (sessionsOnAvailableDays.length ? sessionsOnAvailableDays : sessions).map(({ period }) => period)
      : club.schedule_periods;
    const inRange = knownPeriods?.length ? coverage(knownPeriods, periods) : null;
    const score = flexible && inRange > 0 ? 100 : inRange;
    const detail = ' Bạn chọn ' + labels(periods, periodLabels) + '. Khung giờ cần đối chiếu: ' +
      labels(knownPeriods ?? [], periodLabels) + '.';
    results.set('schedule_period', score === null ? missing('Khung giờ sinh hoạt') : condition(
      score, 'Khung giờ sinh hoạt phù hợp với thời gian bạn có thể tham gia.' + detail,
      (score === 0
        ? sessionsOnAvailableDays.length ? 'Các buổi vào ngày bạn rảnh đều nằm ngoài khung giờ bạn chọn.' : 'Khung giờ sinh hoạt của CLB nằm ngoài khung giờ bạn chọn.'
        : 'Bạn chỉ tham gia được một phần các khung giờ sinh hoạt của CLB.') + detail,
    ));
  }
  return results;
}

export function evaluateCondition(club, criterion, value) {
  if (criterion === 'weekly_hours') {
    if (club.weekly_hours == null) return missing('Thời gian mỗi tuần');
    const limit = value.max === null ? 'Bạn có thể linh hoạt về thời lượng.' :
      'Bạn có thể dành ' + (value.inclusive ? 'tối đa ' : 'dưới ') + number.format(value.max) + ' giờ/tuần.';
    const detail = limit + ' CLB cần khoảng ' + number.format(Number(club.weekly_hours)) + ' giờ/tuần';
    return condition(withinLimit(club.weekly_hours, value) ? 100 : 0, detail + '.', detail + ', vượt thời gian bạn có thể dành.');
  }
  if (criterion === 'budget') {
    if (club.monthly_fee == null) return missing('Chi phí hằng tháng');
    const limit = value.max === null ? 'Bạn không đặt giới hạn hội phí.' :
      'Ngân sách bạn chọn là ' + number.format(value.max) + ' đ/tháng.';
    const detail = limit + ' Hội phí của CLB là ' + number.format(club.monthly_fee) + ' đ/tháng';
    return condition(withinLimit(club.monthly_fee, value) ? 100 : 0, detail + '.', detail + ', vượt ngân sách.');
  }
  if (criterion === 'commitment') {
    const expected = levels[club.commitment_level];
    if (!expected) return missing('Mức cam kết');
    const detail = 'Bạn chọn mức cam kết ' + commitmentLabels[value - 1] + '. CLB yêu cầu mức ' + commitmentLabels[expected - 1];
    return condition(value >= expected ? 100 : 0, detail + '.', detail + ', cao hơn mức bạn chọn.');
  }
  return null;
}

export function evaluateExperience(club, profile, value) {
  const detail = club.beginner_requirements ? ' ' + club.beginner_requirements : '';
  if (Number.isInteger(profile.requiredExperienceLevel)) {
    return condition(value >= profile.requiredExperienceLevel ? 100 : 0, 'Kinh nghiệm của bạn đáp ứng yêu cầu của CLB.' + detail,
      'CLB yêu cầu kinh nghiệm hoạt động tập thể cao hơn mức bạn đã có.' + detail);
  }
  if (profile.beginnerFriendly && value === 1) {
    return { score: 100, reason: 'CLB có hoạt động phù hợp với người mới tham gia.' + detail };
  }
  return null;
}
