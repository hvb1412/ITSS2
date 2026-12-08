export const quizVersion = 2;
export const questionCount = 20;

export const groups = {
  INTEREST: { key: 'interest', label: 'Sở thích và lĩnh vực quan tâm', weight: 30 },
  GOAL: { key: 'goal', label: 'Mục tiêu và định hướng phát triển', weight: 25 },
  PERSONALITY: { key: 'personality', label: 'Tính cách và phong cách hoạt động', weight: 15 },
  CONDITION: { key: 'condition', label: 'Thời gian và điều kiện cá nhân', weight: 25 },
  EXPERIENCE: { key: 'experience', label: 'Kinh nghiệm và vai trò mong muốn', weight: 5 },
};

export const quizGroups = Object.entries(groups).map(([code, group]) => ({ code, ...group }));

export const traits = {
  social: 'Giao tiếp',
  teamwork: 'Làm việc nhóm',
  challenge: 'Thử thách',
  structure: 'Tổ chức',
  creativity: 'Sáng tạo',
};
