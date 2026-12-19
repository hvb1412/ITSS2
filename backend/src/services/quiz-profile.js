const orientations = [
  {
    title: 'Người học hỏi và phát triển',
    description: 'Bạn ưu tiên học hỏi và tích lũy kinh nghiệm. Workshop, nghiên cứu hoặc dự án thực tế có thể giúp bạn phát triển theo mục tiêu này.',
    signals: ['academic', 'technology', 'learning', 'workshop', 'research_competition', 'professional_skills', 'growth',
      'technical', 'problem_solving', 'career', 'competition', 'cv', 'portfolio'],
    trait: 'challenge',
  },
  {
    title: 'Người sáng tạo và đổi mới',
    description: 'Bạn quan tâm đến việc phát triển ý tưởng và biến chúng thành sản phẩm. Hãy tìm hiểu các nhóm có dự án sáng tạo, truyền thông hoặc thiết kế.',
    signals: ['arts', 'content_creation', 'personal_projects', 'project', 'creativity', 'media', 'portfolio'],
    trait: 'creativity',
  },
  {
    title: 'Người kết nối và giao lưu',
    description: 'Bạn coi trọng cơ hội gặp gỡ, trao đổi và xây dựng các mối quan hệ. Hoạt động giao lưu, luyện giao tiếp hoặc sinh hoạt nhóm có thể phù hợp.',
    signals: ['language', 'reading_language', 'socializing', 'networking', 'communication', 'friends', 'confidence', 'belonging', 'hr', 'external'],
    trait: 'social',
  },
  {
    title: 'Người đóng góp cho cộng đồng',
    description: 'Bạn muốn dành thời gian cho các hoạt động có ích với cộng đồng. Bạn có thể tìm hiểu các CLB tình nguyện và dự án phục vụ cộng đồng.',
    signals: ['volunteer', 'community_activity', 'volunteering', 'community', 'impact'],
    trait: 'teamwork',
  },
  {
    title: 'Người năng động và trải nghiệm',
    description: 'Bạn quan tâm tới trải nghiệm, thư giãn và vận động. Những CLB có buổi tập, biểu diễn hoặc hoạt động nhóm giúp bạn có nhiều dịp tham gia thực tế.',
    signals: ['sports', 'exercise', 'practice', 'hobby', 'balance', 'memories', 'relaxation'],
    trait: 'challenge',
  },
  {
    title: 'Người tổ chức và dẫn dắt',
    description: 'Bạn muốn phối hợp với người khác để đưa một ý tưởng thành hoạt động có kế hoạch. Vai trò tổ chức sự kiện, điều phối dự án hoặc lãnh đạo nhóm đáng để tìm hiểu.',
    signals: ['media_events', 'business', 'event', 'leadership', 'management', 'teamwork'],
    trait: 'structure',
  },
];

const explorer = {
  title: 'Người đang khám phá bản thân',
  description: 'Bạn có thể bắt đầu bằng vài buổi trải nghiệm để nhận ra loại hoạt động và môi trường mình thích. Hãy thử xem các lựa chọn gần với điều kiện tham gia của bạn.',
};

const opennessNotes = {
  focus: 'Bạn muốn tập trung vào lĩnh vực mình yêu thích.',
  related: 'Bạn cũng sẵn sàng thử các lĩnh vực liên quan.',
  broad: 'Bạn muốn thử nhiều lĩnh vực mới để mở rộng trải nghiệm.',
  explore: 'Bạn còn muốn thử thêm để xác định rõ sở thích của mình.',
};

export function generateUserProfile(answers) {
  const selected = new Map(answers.map(({ criterion, options }) => [criterion, options]));
  const meaningful = (criterion) => (selected.get(criterion) ?? []).filter(({ value }) => !value?.skip);
  const labels = (criterion) => meaningful(criterion).map(({ content }) => content);
  const value = (criterion) => meaningful(criterion)[0]?.value;
  const firstLabel = (criterion) => labels(criterion)[0] ?? null;
  const personality = Object.fromEntries(answers.filter(({ group }) => group === 'PERSONALITY')
    .map(({ criterion, options }) => [criterion, options[0].value]));
  const signals = new Set(answers.flatMap(({ options }) => options.flatMap(({ matchingTags }) => matchingTags)));
  const ranked = orientations.map((orientation) => ({
    ...orientation,
    evidence: orientation.signals.filter((signal) => signals.has(signal)).length,
  })).map((orientation) => ({
    ...orientation,
    score: orientation.evidence + (orientation.evidence > 0 && personality[orientation.trait] >= 4 ? 1 : 0),
  })).sort((a, b) => b.score - a.score);

  const interests = labels('fields');
  const strongest = ranked[0];
  const primary = strongest.evidence >= (interests.length ? 2 : 3) ? strongest : explorer;
  const variedFormats = selected.get('formats')?.some(({ value }) => value?.explore);
  const description = [
    primary.description, opennessNotes[value('openness')],
    variedFormats && 'Bạn muốn trải nghiệm nhiều hình thức hoạt động.',
  ].filter(Boolean).join(' ');

  return {
    title: primary.title,
    description,
    secondaryTitles: ranked.filter(({ title, evidence }) => title !== primary.title && evidence >= 2)
      .slice(0, 2).map(({ title }) => title),
    interests,
    goals: labels('goals'),
    skills: labels('skills'),
    preferredActivities: [...labels('hobbies'), ...labels('formats')],
    preferredEnvironment: firstLabel('club_role'),
    preferredRoles: labels('roles'),
    personality,
    conditions: {
      availableDays: labels('schedule_day'),
      availableTimeSlots: labels('schedule_period'),
      weeklyHours: firstLabel('weekly_hours'),
      monthlyBudget: firstLabel('budget'),
      commitmentLevel: firstLabel('commitment'),
      experience: firstLabel('experience'),
    },
  };
}
