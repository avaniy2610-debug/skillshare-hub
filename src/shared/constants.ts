export const SKILL_CATEGORIES = [
  'Web Development',
  'Programming',
  'UI/UX & Graphic Design',
  'Data Science & AI',
  'Photography & Film',
  'Video Editing',
  'Public Speaking & Debate',
  'Digital Marketing',
  'Languages',
  'Music & Audio Production',
  'Writing & Storytelling',
  'Business & Entrepreneurship',
  'Mobile App Development',
  'Academic Research',
  'Culinary & Lifestyle',
];

export const SKILL_LEVELS: Array<'Beginner' | 'Intermediate' | 'Advanced'> = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const DELIVERY_MODES: Array<'Online' | 'In-person' | 'Hybrid'> = ['Online', 'In-person', 'Hybrid'];

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ONBOARDING_SKILLS = [
  'Programming',
  'Web Development',
  'Graphic Design',
  'Photography',
  'Video Editing',
  'Communication',
  'Digital Marketing',
  'Languages',
  'Data Science',
  'Cooking',
];

export const POST_CATEGORIES = [
  'Skill Tips',
  'Learning Questions',
  'Project Showcase',
  'Resource Swap',
  'Study Meetup',
];

export const PROJECT_CATEGORIES = [
  'Web & Mobile Apps',
  'Design & Branding',
  'Data & AI Research',
  'Film & Media',
  'Social Impact',
  'Hackathon Team',
  'Campus Club Tool',
];

export const PROJECT_STATUSES: Array<'Planning' | 'In Progress' | 'Completed'> = [
  'Planning',
  'In Progress',
  'Completed',
];

export const BADGE_CATALOG = [
  {
    key: 'first_skill_shared',
    name: 'First Skill Shared',
    description: 'Published your first peer workshop or mentoring listing.',
  },
  {
    key: 'active_learner',
    name: 'Active Learner',
    description: 'Completed a peer-led learning session.',
  },
  {
    key: 'peer_mentor',
    name: 'Verified Peer Mentor',
    description: 'Mentored a student through a completed learning request.',
  },
  {
    key: 'skill_swapper',
    name: 'Reciprocal Swapper',
    description: 'Accepted or completed a mutual two-way skill exchange.',
  },
  {
    key: 'team_builder',
    name: 'Project Collaborator',
    description: 'Launched or joined a collaborative student project.',
  },
  {
    key: 'community_voice',
    name: 'Community Contributor',
    description: 'Shared tips or resources in the student community feed.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Is SkillShare Hub completely free for university and college students?',
    answer:
      'Yes. SkillShare Hub is designed as an accessible, peer-to-peer student community where knowledge is shared freely or swapped for another skill rather than paid tuition.',
  },
  {
    question: 'How does the Skill Exchange matcher work?',
    answer:
      'Once you add skills under "Skills I Can Teach" and "Skills I Want to Learn" in your profile, the matcher compares overlaps with fellow students and calculates a real compatibility percentage.',
  },
  {
    question: 'Can I be both a teacher and a beginner learner?',
    answer:
      'Absolutely. Everyone brings something valuable—for example, you might teach conversational Spanish or photography basics while learning React, Python, or public speaking from a peer.',
  },
  {
    question: 'How do student project teams work?',
    answer:
      'Any student can create a collaborative project listing with required skills, target deadline, and team size. Connected learning partners can be invited directly, or classmates can request to join.',
  },
  {
    question: 'Who moderates community posts and keeps profiles safe?',
    answer:
      'Students control which profile fields (college, bio, email) are visible to peers, can report inappropriate posts, and dedicated campus administrators review reports from a role-protected console.',
  },
];
