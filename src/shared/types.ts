export interface UserPrivacy {
  showEmail: boolean;
  showCollege: boolean;
  showBio: boolean;
  showConnections: boolean;
  showProgress: boolean;
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: 'student' | 'admin';
  college: string;
  course: string;
  semester: string;
  avatarUrl: string;
  bio: string;
  teachSkills: string[];
  learnSkills: string[];
  privacy: UserPrivacy;
  profileCompletion: number;
  createdAt: string;
}

export interface SkillListing {
  id: number;
  userId: number;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  teachingExperience: string;
  learningOutcomes: string;
  teachingMethod: string;
  availableDays: string[];
  availableTime: string;
  deliveryMode: 'Online' | 'In-person' | 'Hybrid';
  imageUrl: string;
  status: 'published' | 'draft';
  createdAt: string;
  teacher?: {
    id: number;
    fullName: string;
    college: string;
    course: string;
    avatarUrl: string;
  };
}

export interface LearningRequestItem {
  id: number;
  skillId: number;
  skillTitle: string;
  skillCategory: string;
  skillLevel: string;
  studentId: number;
  studentName?: string;
  studentCollege?: string;
  teacherId: number;
  teacherName?: string;
  teacherCollege?: string;
  message: string;
  preferredSchedule: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Cancelled' | 'Completed';
  progressPercent: number;
  createdAt: string;
}

export interface SkillExchangeMatch {
  partner: UserProfile;
  theyTeachMe: string[];
  iTeachThem: string[];
  matchScore: number;
}

export interface SkillExchangeItem {
  id: number;
  requesterId: number;
  requesterName?: string;
  requesterAvatar?: string;
  partnerId: number;
  partnerName?: string;
  partnerAvatar?: string;
  offeredSkill: string;
  requestedSkill: string;
  matchScore: number;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Completed';
  createdAt: string;
}

export interface ConnectionItem {
  id: number;
  requesterId: number;
  receiverId: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  direction: 'sent' | 'received';
  otherUser?: {
    id: number;
    fullName: string;
    college: string;
    course: string;
    avatarUrl: string;
  };
  createdAt: string;
}

export interface CommunityComment {
  id: number;
  postId: number;
  authorId: number;
  authorName: string;
  authorAvatar: string;
  authorCourse: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  authorId: number;
  authorName: string;
  authorAvatar: string;
  authorCourse: string;
  category: string;
  title: string;
  content: string;
  resourceUrl: string;
  likesCount: number;
  likedByMe: boolean;
  comments: CommunityComment[];
  createdAt: string;
}

export interface ProjectMember {
  id: number;
  projectId: number;
  userId: number;
  fullName: string;
  course: string;
  avatarUrl: string;
  roleLabel: string;
  status: 'Accepted' | 'Pending' | 'Invited' | 'Rejected';
}

export interface ProjectItem {
  id: number;
  creatorId: number;
  creatorName: string;
  title: string;
  description: string;
  category: string;
  requiredSkills: string[];
  teamSize: number;
  deadline: string;
  imageUrl: string;
  status: 'Planning' | 'In Progress' | 'Completed';
  progressPercent: number;
  members: ProjectMember[];
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  linkTab: string;
  isRead: boolean;
  createdAt: string;
}

export interface AchievementItem {
  id: number;
  badgeKey: string;
  badgeName: string;
  description: string;
  earnedAt: string;
}

export interface EditablePlatformStats {
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  stat3Label: string;
  stat3Value: string;
  stat4Label: string;
  stat4Value: string;
  supportEmail: string;
  socialHandle: string;
}
