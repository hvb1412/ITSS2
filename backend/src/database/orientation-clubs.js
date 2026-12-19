import { additionalDemoClubs } from './additional-demo-clubs.js';
import { demoClubDetails } from './demo-club-details.js';

const style = (social, teamwork, challenge, structure, creativity) => ({
  social, teamwork, challenge, structure, creativity,
});

const session = (day, period) => ({ day, period });

// Hồ sơ định hướng minh họa. Các CLB bổ sung lưu hồ sơ cùng dữ liệu hiển thị.
const profiles = {
  CodeLab: {
    fields: ['academic', 'technology'], hobbies: ['learning', 'personal_projects'],
    formats: ['workshop', 'project', 'research_competition'],
    goals: ['professional_skills', 'soft_skills', 'career'],
    skills: ['technical', 'teamwork', 'problem_solving'],
    outcomes: ['portfolio', 'cv'], clubRoles: ['growth', 'career'],
    personality: style(3, 4, 4, 4, 3),
    sessions: [session('saturday', 'afternoon')], beginnerFriendly: true,
  },
  RoboLab: {
    fields: ['technology', 'academic'], hobbies: ['learning', 'personal_projects'],
    formats: ['project', 'research_competition', 'practice'],
    goals: ['professional_skills', 'career', 'hobby'],
    skills: ['technical', 'teamwork', 'problem_solving', 'creativity'],
    outcomes: ['portfolio', 'cv', 'competition'], clubRoles: ['growth', 'career'],
    personality: style(2, 5, 5, 5, 4),
    sessions: [session('sunday', 'morning'), session('sunday', 'afternoon')],
  },
  'Nihongo Circle': {
    fields: ['language'], hobbies: ['reading_language', 'learning', 'socializing'],
    formats: ['networking', 'practice'],
    goals: ['professional_skills', 'networking', 'hobby'],
    skills: ['language', 'communication'],
    outcomes: ['friends', 'confidence', 'memories'], clubRoles: ['growth', 'belonging'],
    personality: style(4, 3, 2, 3, 2),
    sessions: [session('wednesday', 'evening')], beginnerFriendly: true,
  },
  SpeakEasy: {
    fields: ['language'], hobbies: ['reading_language', 'socializing'],
    formats: ['networking', 'practice'],
    goals: ['soft_skills', 'networking', 'balance', 'self_discovery'],
    skills: ['language', 'communication', 'teamwork'],
    outcomes: ['friends', 'confidence', 'memories', 'self_knowledge'], clubRoles: ['growth', 'relaxation', 'belonging', 'exploration'],
    personality: style(5, 4, 2, 2, 3),
    sessions: [session('sunday', 'morning')], beginnerFriendly: true,
  },
  'Campus Media': {
    fields: ['media_events', 'arts'], hobbies: ['content_creation', 'personal_projects', 'socializing'],
    formats: ['project', 'event'], goals: ['soft_skills', 'professional_skills', 'career'],
    skills: ['creativity', 'event', 'teamwork', 'communication', 'leadership'],
    outcomes: ['portfolio', 'cv', 'confidence'], clubRoles: ['growth', 'career'],
    personality: style(4, 5, 4, 4, 5), extraRoles: ['management'],
  },
  'Campus Notes': {
    fields: ['arts'], hobbies: ['content_creation', 'socializing'],
    formats: ['practice', 'networking'], goals: ['hobby', 'networking', 'balance'],
    skills: ['creativity', 'teamwork'], outcomes: ['friends', 'memories'], clubRoles: ['relaxation', 'belonging'],
    personality: style(4, 4, 3, 3, 5),
    sessions: [session('tuesday', 'evening'), session('thursday', 'evening')],
  },
  'Focus Lab': {
    fields: ['arts', 'media_events'], hobbies: ['content_creation', 'personal_projects'],
    formats: ['practice', 'project'], goals: ['hobby', 'professional_skills', 'self_discovery'],
    skills: ['creativity', 'technical'], outcomes: ['portfolio', 'memories', 'self_knowledge'],
    clubRoles: ['relaxation', 'growth', 'exploration'], personality: style(3, 2, 3, 2, 5),
    sessions: [session('saturday', 'afternoon')], beginnerFriendly: true,
  },
  'Campus FC': {
    fields: ['sports'], hobbies: ['exercise', 'socializing'],
    formats: ['practice', 'networking'], goals: ['hobby', 'networking', 'balance'],
    skills: ['teamwork'], outcomes: ['friends', 'memories'], clubRoles: ['relaxation', 'belonging'],
    personality: style(4, 5, 3, 3, 2),
    sessions: [session('sunday', 'afternoon')],
  },
  'Green Hands': {
    fields: ['volunteer'], hobbies: ['community_activity', 'socializing'],
    formats: ['volunteering', 'event', 'project'],
    goals: ['community', 'soft_skills', 'networking', 'self_discovery'],
    skills: ['event', 'teamwork', 'communication', 'leadership'],
    outcomes: ['friends', 'impact', 'memories', 'self_knowledge'], clubRoles: ['belonging', 'growth', 'exploration'],
    personality: style(5, 5, 3, 4, 3), beginnerFriendly: true,
  },
  'Idea Foundry': {
    fields: ['business', 'academic'], hobbies: ['personal_projects', 'learning'],
    formats: ['project', 'workshop', 'networking'],
    goals: ['professional_skills', 'soft_skills', 'career', 'networking'],
    skills: ['communication', 'teamwork', 'creativity', 'leadership', 'problem_solving'],
    outcomes: ['portfolio', 'cv', 'confidence'], clubRoles: ['growth', 'career'],
    personality: style(4, 5, 5, 5, 5), extraRoles: ['management'],
    sessions: [session('monday', 'evening'), session('thursday', 'evening')],
  },
  ...Object.fromEntries(additionalDemoClubs.map(({ shortName, orientation }) => [shortName, orientation])),
};

export const orientationClubs = Object.fromEntries(Object.entries(profiles).map(([shortName, profile]) => {
  const environments = demoClubDetails[shortName]?.environments ?? [];
  return [shortName, {
    ...profile,
    formats: [...new Set([...profile.formats, ...(environments.includes('small_team') ? ['small_group'] : [])])],
    clubRoles: [...profile.clubRoles, ...environments],
  }];
}));
