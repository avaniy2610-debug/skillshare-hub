import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { BADGE_CATALOG, SKILL_CATEGORIES } from './src/shared/constants.ts';
import type {
  AchievementItem,
  CommunityComment,
  CommunityPost,
  EditablePlatformStats,
  ProjectItem,
  ProjectMember,
  SkillListing,
  UserPrivacy,
  UserProfile,
} from './src/shared/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update('skillshare-hub-studio-secret').digest('hex');

const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'skillshare-hub-data')
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new DatabaseSync(path.join(dataDir, 'skillshare.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

// ---------------- Schema ----------------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    college TEXT NOT NULL,
    course TEXT NOT NULL,
    semester TEXT NOT NULL,
    avatarUrl TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    teachSkillsJson TEXT NOT NULL DEFAULT '[]',
    learnSkillsJson TEXT NOT NULL DEFAULT '[]',
    privacyJson TEXT NOT NULL DEFAULT '{"showEmail":false,"showCollege":true,"showBio":true,"showConnections":true,"showProgress":true}',
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    level TEXT NOT NULL,
    description TEXT NOT NULL,
    teachingExperience TEXT NOT NULL DEFAULT '',
    learningOutcomes TEXT NOT NULL DEFAULT '',
    teachingMethod TEXT NOT NULL DEFAULT '',
    availableDaysJson TEXT NOT NULL DEFAULT '[]',
    availableTime TEXT NOT NULL DEFAULT '',
    deliveryMode TEXT NOT NULL DEFAULT 'Online',
    imageUrl TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS learning_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    skillId INTEGER NOT NULL,
    studentId INTEGER NOT NULL,
    teacherId INTEGER NOT NULL,
    message TEXT NOT NULL,
    preferredSchedule TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending',
    progressPercent INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (skillId) REFERENCES skills(id) ON DELETE CASCADE,
    FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (teacherId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS skill_exchanges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requesterId INTEGER NOT NULL,
    partnerId INTEGER NOT NULL,
    offeredSkill TEXT NOT NULL,
    requestedSkill TEXT NOT NULL,
    matchScore INTEGER NOT NULL DEFAULT 80,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (requesterId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (partnerId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS connections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requesterId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (requesterId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiverId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS community_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    authorId INTEGER NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    resourceUrl TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS post_likes (
    postId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    PRIMARY KEY (postId, userId),
    FOREIGN KEY (postId) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS post_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER NOT NULL,
    authorId INTEGER NOT NULL,
    content TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (postId) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creatorId INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    requiredSkillsJson TEXT NOT NULL DEFAULT '[]',
    teamSize INTEGER NOT NULL DEFAULT 4,
    deadline TEXT NOT NULL DEFAULT 'Flexible',
    imageUrl TEXT NOT NULL DEFAULT 'motif:project',
    status TEXT NOT NULL DEFAULT 'Planning',
    progressPercent INTEGER NOT NULL DEFAULT 15,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (creatorId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS project_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    roleLabel TEXT NOT NULL DEFAULT 'Collaborator',
    status TEXT NOT NULL DEFAULT 'Pending',
    UNIQUE(projectId, userId),
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    linkTab TEXT NOT NULL DEFAULT 'overview',
    isRead INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    badgeKey TEXT NOT NULL,
    badgeName TEXT NOT NULL,
    description TEXT NOT NULL,
    earnedAt TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(userId, badgeKey),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reporterId INTEGER NOT NULL,
    targetType TEXT NOT NULL,
    targetId INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (reporterId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS platform_settings (
    key TEXT PRIMARY KEY,
    valueJson TEXT NOT NULL
  );
`);

// ---------------- Helpers ----------------
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(userId: number, role: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId, role, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString(
    'base64url'
  );
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { uid: number; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: number;
      role: string;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return { uid: parsed.uid, role: parsed.role };
  } catch {
    return null;
  }
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function computeCompletion(row: {
  fullName: string;
  college: string;
  course: string;
  semester: string;
  bio: string;
  teachSkills: string[];
  learnSkills: string[];
}): number {
  let score = 40;
  if (row.college && row.course && row.semester) score += 15;
  if (row.bio && row.bio.trim().length > 10) score += 15;
  if (row.teachSkills.length > 0) score += 15;
  if (row.learnSkills.length > 0) score += 15;
  return Math.min(100, score);
}

interface RawUserRow {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  college: string;
  course: string;
  semester: string;
  avatarUrl: string;
  bio: string;
  teachSkillsJson: string;
  learnSkillsJson: string;
  privacyJson: string;
  createdAt: string;
}

function serializeUser(row: RawUserRow): UserProfile {
  const teachSkills = safeParseJson<string[]>(row.teachSkillsJson, []);
  const learnSkills = safeParseJson<string[]>(row.learnSkillsJson, []);
  const privacy = safeParseJson<UserPrivacy>(row.privacyJson, {
    showEmail: false,
    showCollege: true,
    showBio: true,
    showConnections: true,
    showProgress: true,
  });

  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    role: row.role,
    college: row.college,
    course: row.course,
    semester: row.semester,
    avatarUrl: row.avatarUrl,
    bio: row.bio,
    teachSkills,
    learnSkills,
    privacy,
    profileCompletion: computeCompletion({
      fullName: row.fullName,
      college: row.college,
      course: row.course,
      semester: row.semester,
      bio: row.bio,
      teachSkills,
      learnSkills,
    }),
    createdAt: row.createdAt,
  };
}

function getUserById(id: number): UserProfile | null {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as RawUserRow | undefined;
  return row ? serializeUser(row) : null;
}

function createNotification(userId: number, type: string, title: string, message: string, linkTab = 'overview') {
  db.prepare('INSERT INTO notifications (userId, type, title, message, linkTab) VALUES (?, ?, ?, ?, ?)').run(
    userId,
    type,
    title,
    message,
    linkTab
  );
}

function awardBadge(userId: number, badgeKey: string) {
  const def = BADGE_CATALOG.find((b) => b.key === badgeKey);
  if (!def) return;
  db.prepare(
    'INSERT OR IGNORE INTO achievements (userId, badgeKey, badgeName, description) VALUES (?, ?, ?, ?)'
  ).run(userId, def.key, def.name, def.description);
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

interface AuthedRequest extends Request {
  currentUser?: UserProfile | null;
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  let token = '';
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    token = auth.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies.sh_token || '';
  }

  if (token) {
    const verified = verifyToken(token);
    if (verified) {
      req.currentUser = getUserById(verified.uid);
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.currentUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.currentUser || req.currentUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator permission required.' });
    return;
  }
  next();
}

function setSessionCookie(res: Response, token: string) {
  res.cookie('sh_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(process.env.VERCEL),
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// ---------------- Seed Initial Realistic Data ----------------
function seedDatabase() {
  const statsExists = db.prepare('SELECT key FROM platform_settings WHERE key = ?').get('editable_stats');
  if (!statsExists) {
    const defaultStats: EditablePlatformStats = {
      stat1Label: 'Peer Workshops Listed',
      stat1Value: '12+',
      stat2Label: 'Campus Categories',
      stat2Value: '15',
      stat3Label: 'Active Student Teams',
      stat3Value: '4',
      stat4Label: 'Student-to-Student Fee',
      stat4Value: '$0',
      supportEmail: 'hello@skillsharehub.edu',
      socialHandle: '@skillsharehub',
    };
    db.prepare('INSERT INTO platform_settings (key, valueJson) VALUES (?, ?)').run(
      'editable_stats',
      JSON.stringify(defaultStats)
    );
  }

  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  if (userCount > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (fullName, email, passwordHash, role, college, course, semester, bio, teachSkillsJson, learnSkillsJson)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const demoPwd = hashPassword('Student123!');
  const adminPwd = hashPassword('AdminStudio123!');

  const aaravId = Number(
    insertUser.run(
      'Aarav Mehta',
      'aarav@northbridge.edu',
      demoPwd,
      'student',
      'Northbridge Institute of Technology',
      'B.Tech Computer Science',
      'Semester 5',
      'Frontend builder who loves React, TypeScript, and clean interface architecture. Looking to level up Figma systems and debate skills.',
      JSON.stringify(['Web Development', 'Programming', 'React', 'TypeScript']),
      JSON.stringify(['Graphic Design', 'Figma', 'Public Speaking & Debate', 'Photography'])
    ).lastInsertRowid
  );

  const mayaId = Number(
    insertUser.run(
      'Maya Lin',
      'maya@crestwood.edu',
      demoPwd,
      'student',
      'Crestwood College of Art & Design',
      'B.Des Visual Communication',
      'Semester 6',
      'Design systems enthusiast obsessed with typography, grid geometry, and editorial motion. Excited to learn React and JavaScript.',
      JSON.stringify(['Graphic Design', 'UI/UX & Graphic Design', 'Figma']),
      JSON.stringify(['Web Development', 'React', 'TypeScript'])
    ).lastInsertRowid
  );

  const arjunId = Number(
    insertUser.run(
      'Arjun Patel',
      'arjun@meridian.edu',
      demoPwd,
      'student',
      'Meridian State University',
      'M.S. Data Science',
      'Year 1',
      'Python & machine learning researcher helping undergraduates explore data visualization and clean notebooks.',
      JSON.stringify(['Data Science', 'Programming', 'Python']),
      JSON.stringify(['Communication', 'Public Speaking & Debate', 'Video Editing'])
    ).lastInsertRowid
  );

  const sofiaId = Number(
    insertUser.run(
      'Sofia Alvarez',
      'sofia@westbrook.edu',
      demoPwd,
      'student',
      'Westbrook School of Media',
      'B.A. Film & Digital Media',
      'Semester 4',
      'Documentary editor and sound designer building collaborative campus media crews.',
      JSON.stringify(['Video Editing', 'Photography', 'Writing & Storytelling']),
      JSON.stringify(['Web Development', 'Digital Marketing'])
    ).lastInsertRowid
  );

  const liamId = Number(
    insertUser.run(
      'Liam O’Connor',
      'liam@northbridge.edu',
      demoPwd,
      'student',
      'Northbridge Institute of Technology',
      'B.B.A. Entrepreneurship',
      'Semester 7',
      'Debate club captain mentoring student founders on pitching, product storytelling, and marketing.',
      JSON.stringify(['Communication', 'Public Speaking & Debate', 'Digital Marketing']),
      JSON.stringify(['Data Science', 'Programming', 'Python'])
    ).lastInsertRowid
  );

  const zaraId = Number(
    insertUser.run(
      'Zara Khan',
      'zara@meridian.edu',
      demoPwd,
      'student',
      'Meridian State University',
      'B.S. Software Engineering',
      'Semester 6',
      'Mobile app developer teaching Flutter & React Native while picking up acoustic music production.',
      JSON.stringify(['Mobile App Development', 'Programming', 'Web Development']),
      JSON.stringify(['Music & Audio Production', 'Photography'])
    ).lastInsertRowid
  );

  insertUser.run(
    'Campus Admin',
    'admin@skillsharehub.edu',
    adminPwd,
    'admin',
    'SkillShare Hub Operations',
    'Platform Governance',
    'Staff',
    'Student community steward overseeing safety and campus partnerships.',
    JSON.stringify(['Academic Research', 'Communication']),
    JSON.stringify(['Data Science'])
  );

  const insertSkill = db.prepare(`
    INSERT INTO skills (userId, title, category, level, description, teachingExperience, learningOutcomes, teachingMethod, availableDaysJson, availableTime, deliveryMode, imageUrl, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
  `);

  const skill1 = Number(
    insertSkill.run(
      aaravId,
      'Modern React & TypeScript Workshop',
      'Web Development',
      'Intermediate',
      'Build composable UI components, typed hooks, and responsive state flows through real mini-projects.',
      '2 years campus dev club mentor',
      'Build and deploy a typed React web app with clean component architecture.',
      'Pair programming + live code review',
      JSON.stringify(['Tue', 'Thu']),
      '6:00 PM - 7:30 PM',
      'Hybrid',
      'motif:code'
    ).lastInsertRowid
  );

  const skill2 = Number(
    insertSkill.run(
      mayaId,
      'Figma Grid Systems & Brand Typography',
      'UI/UX & Graphic Design',
      'Beginner',
      'Master visual hierarchy, spacing scales, auto-layout components, and cohesive color systems for web & mobile.',
      'Led 4 design-a-thon workshops',
      'Design a responsive multi-screen product kit with reusable Figma tokens.',
      'Interactive Figma canvas critique',
      JSON.stringify(['Mon', 'Wed']),
      '5:30 PM - 7:00 PM',
      'Online',
      'motif:design'
    ).lastInsertRowid
  );

  const skill3 = Number(
    insertSkill.run(
      arjunId,
      'Python Data Analysis & Chart Storytelling',
      'Data Science & AI',
      'Beginner',
      'Turn messy CSV campus datasets into reproducible Python notebooks and clear exploratory visuals.',
      'Graduate lab teaching assistant',
      'Clean datasets with Pandas and plot publication-ready analytical charts.',
      'Guided Jupyter notebook sessions',
      JSON.stringify(['Wed', 'Sat']),
      '11:00 AM - 12:30 PM',
      'Online',
      'motif:data'
    ).lastInsertRowid
  );

  insertSkill.run(
    sofiaId,
    'Narrative Video Editing & Color Grading',
    'Video Editing',
    'Intermediate',
    'Learn pacing, B-roll rhythm, dialogue mixing, and crisp cinematic color correction for student reels.',
    'Edited 12 student short films',
    'Cut and grade a cohesive 90-second story sequence from raw footage.',
    'Timeline breakdown & peer feedback',
    JSON.stringify(['Fri', 'Sun']),
    '4:00 PM - 5:30 PM',
    'In-person',
    'motif:media'
  );

  insertSkill.run(
    liamId,
    'Confident Demo Pitching & Public Speaking',
    'Public Speaking & Debate',
    'Beginner',
    'Structure memorable 3-minute hackathon and capstone pitches without reading off crowded slides.',
    'Varsity debate team captain',
    'Deliver a persuasive live product demo with strong vocal pacing.',
    'Live dry runs + constructive notes',
    JSON.stringify(['Tue', 'Thu']),
    '7:00 PM - 8:00 PM',
    'Hybrid',
    'motif:media'
  );

  insertSkill.run(
    zaraId,
    'Cross-Platform Mobile Apps with React Native',
    'Mobile App Development',
    'Intermediate',
    'Go from wireframes to smooth mobile navigation, local persistence, and crisp gesture animations.',
    'Published 2 campus utility apps',
    'Prototype and test a functional multi-screen mobile app on your phone.',
    'Hands-on starter repo walkthrough',
    JSON.stringify(['Sat']),
    '2:00 PM - 4:00 PM',
    'Online',
    'motif:code'
  );

  // Seed connections
  db.prepare('INSERT INTO connections (requesterId, receiverId, status) VALUES (?, ?, ?)').run(aaravId, mayaId, 'Accepted');
  db.prepare('INSERT INTO connections (requesterId, receiverId, status) VALUES (?, ?, ?)').run(arjunId, aaravId, 'Accepted');
  db.prepare('INSERT INTO connections (requesterId, receiverId, status) VALUES (?, ?, ?)').run(liamId, aaravId, 'Pending');

  // Seed learning requests
  db.prepare(
    `INSERT INTO learning_requests (skillId, studentId, teacherId, message, preferredSchedule, status, progressPercent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(skill2, aaravId, mayaId, 'Would love help refining my portfolio layout and typography hierarchy.', 'Mon 5:30 PM', 'Accepted', 65);

  db.prepare(
    `INSERT INTO learning_requests (skillId, studentId, teacherId, message, preferredSchedule, status, progressPercent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(skill1, mayaId, aaravId, 'Excited to learn React state and Tailwind grids for my design portfolio.', 'Tue 6:00 PM', 'Pending', 0);

  db.prepare(
    `INSERT INTO learning_requests (skillId, studentId, teacherId, message, preferredSchedule, status, progressPercent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(skill3, liamId, arjunId, 'Want to analyze campus club survey metrics in Python.', 'Wed 11:00 AM', 'Accepted', 50);

  // Seed skill exchange
  db.prepare(
    `INSERT INTO skill_exchanges (requesterId, partnerId, offeredSkill, requestedSkill, matchScore, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(mayaId, aaravId, 'Graphic Design', 'Web Development', 95, 'Happy to trade Figma UI reviews for React coaching!', 'Accepted');

  // Seed community posts
  const post1 = Number(
    db
      .prepare('INSERT INTO community_posts (authorId, category, title, content, resourceUrl) VALUES (?, ?, ?, ?, ?)')
      .run(
        mayaId,
        'Skill Tips',
        '3 Typography Rules That Instantly Clean Up Student Portfolios',
        '1. Stick to two font families max (one display, one clean sans).\n2. Keep body line length under 68 characters.\n3. Use spacing and subtle borders instead of wrapping every single tag in heavy colored pills.',
        'https://fonts.google.com'
      ).lastInsertRowid
  );

  db.prepare('INSERT INTO community_posts (authorId, category, title, content, resourceUrl) VALUES (?, ?, ?, ?, ?)').run(
    aaravId,
    'Study Meetup',
    'Thursday Evening React + Figma Open Studio Session',
    'Hosting a 90-minute peer co-working session for anyone building a hackathon project or personal site this week. Bring questions or drafts for live feedback!',
    ''
  );

  db.prepare('INSERT INTO post_likes (postId, userId) VALUES (?, ?)').run(post1, aaravId);
  db.prepare('INSERT INTO post_likes (postId, userId) VALUES (?, ?)').run(post1, arjunId);
  db.prepare('INSERT INTO post_comments (postId, authorId, content) VALUES (?, ?, ?)').run(
    post1,
    aaravId,
    'Tip #3 saved my last project dashboard — spacing makes a huge difference!'
  );

  // Seed projects
  const proj1 = Number(
    db
      .prepare(
        `INSERT INTO projects (creatorId, title, description, category, requiredSkillsJson, teamSize, deadline, imageUrl, status, progressPercent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        aaravId,
        'Campus Study Room & Quiet Space Locator',
        'A live student-built web tool helping undergraduates discover open library rooms, outlets, and peer study circles.',
        'Web & Mobile Apps',
        JSON.stringify(['React', 'UI/UX Design', 'Python']),
        4,
        'End of Semester',
        'motif:code',
        'In Progress',
        45
      ).lastInsertRowid
  );

  const proj2 = Number(
    db
      .prepare(
        `INSERT INTO projects (creatorId, title, description, category, requiredSkillsJson, teamSize, deadline, imageUrl, status, progressPercent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sofiaId,
        'Voices of Campus: Micro-Documentary Series',
        'Short 4-minute portraits showcasing student inventors, artists, and culinary clubs across departments.',
        'Film & Media',
        JSON.stringify(['Video Editing', 'Photography', 'Storytelling']),
        5,
        '6 Weeks',
        'motif:media',
        'Planning',
        25
      ).lastInsertRowid
  );

  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    proj1,
    aaravId,
    'Project Lead & Frontend',
    'Accepted'
  );
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    proj1,
    mayaId,
    'Design Systems',
    'Accepted'
  );
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    proj2,
    sofiaId,
    'Director & Editor',
    'Accepted'
  );
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    proj2,
    aaravId,
    'Web Showcase Builder',
    'Invited'
  );

  // Notifications & Badges
  createNotification(
    aaravId,
    'exchange',
    'Skill swap active with Maya Lin',
    'Your Web Development ↔ Graphic Design exchange is confirmed.',
    'exchange'
  );
  createNotification(
    aaravId,
    'project',
    'Project invite from Sofia Alvarez',
    'You were invited to join "Voices of Campus: Micro-Documentary Series".',
    'projects'
  );
  awardBadge(aaravId, 'first_skill_shared');
  awardBadge(aaravId, 'skill_swapper');
  awardBadge(aaravId, 'team_builder');
  awardBadge(mayaId, 'first_skill_shared');
}

seedDatabase();

// ---------------- Query Builders ----------------
function hydrateSkills(rows: Array<Record<string, unknown>>): SkillListing[] {
  return rows.map((r) => {
    const teacher = getUserById(Number(r.userId));
    return {
      id: Number(r.id),
      userId: Number(r.userId),
      title: String(r.title),
      category: String(r.category),
      level: r.level as SkillListing['level'],
      description: String(r.description),
      teachingExperience: String(r.teachingExperience || ''),
      learningOutcomes: String(r.learningOutcomes || ''),
      teachingMethod: String(r.teachingMethod || ''),
      availableDays: safeParseJson<string[]>(r.availableDaysJson, []),
      availableTime: String(r.availableTime || ''),
      deliveryMode: r.deliveryMode as SkillListing['deliveryMode'],
      imageUrl: String(r.imageUrl || ''),
      status: r.status as SkillListing['status'],
      createdAt: String(r.createdAt),
      teacher: teacher
        ? {
            id: teacher.id,
            fullName: teacher.fullName,
            college: teacher.privacy.showCollege ? teacher.college : 'Campus Peer',
            course: teacher.course,
            avatarUrl: teacher.avatarUrl,
          }
        : undefined,
    };
  });
}

function hydrateProjects(rows: Array<Record<string, unknown>>): ProjectItem[] {
  return rows.map((r) => {
    const creator = getUserById(Number(r.creatorId));
    const memberRows = db
      .prepare(
        `SELECT pm.*, u.fullName, u.course, u.avatarUrl
         FROM project_members pm
         JOIN users u ON u.id = pm.userId
         WHERE pm.projectId = ?`
      )
      .all(Number(r.id)) as Array<Record<string, unknown>>;

    const members: ProjectMember[] = memberRows.map((m) => ({
      id: Number(m.id),
      projectId: Number(m.projectId),
      userId: Number(m.userId),
      fullName: String(m.fullName),
      course: String(m.course),
      avatarUrl: String(m.avatarUrl || ''),
      roleLabel: String(m.roleLabel),
      status: m.status as ProjectMember['status'],
    }));

    return {
      id: Number(r.id),
      creatorId: Number(r.creatorId),
      creatorName: creator?.fullName || 'Student Creator',
      title: String(r.title),
      description: String(r.description),
      category: String(r.category),
      requiredSkills: safeParseJson<string[]>(r.requiredSkillsJson, []),
      teamSize: Number(r.teamSize),
      deadline: String(r.deadline),
      imageUrl: String(r.imageUrl || 'motif:project'),
      status: r.status as ProjectItem['status'],
      progressPercent: Number(r.progressPercent),
      members,
      createdAt: String(r.createdAt),
    };
  });
}

// ---------------- Express App ----------------
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(attachUser);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/platform/overview', (_req, res) => {
  const statsRow = db.prepare('SELECT valueJson FROM platform_settings WHERE key = ?').get('editable_stats') as
    | { valueJson: string }
    | undefined;
  const editableStats = safeParseJson<EditablePlatformStats>(statsRow?.valueJson, {
    stat1Label: 'Peer Workshops Listed',
    stat1Value: '12+',
    stat2Label: 'Campus Categories',
    stat2Value: '15',
    stat3Label: 'Active Student Teams',
    stat3Value: '4',
    stat4Label: 'Student-to-Student Fee',
    stat4Value: '$0',
    supportEmail: 'hello@skillsharehub.edu',
    socialHandle: '@skillsharehub',
  });

  const categories = SKILL_CATEGORIES.map((name, idx) => ({
    id: idx + 1,
    name,
    description: `Peer-led ${name.toLowerCase()} workshops and hands-on study groups.`,
  }));

  const popularRows = db
    .prepare("SELECT * FROM skills WHERE status = 'published' ORDER BY id DESC LIMIT 6")
    .all() as Array<Record<string, unknown>>;
  const popularSkills = hydrateSkills(popularRows);

  const studentRows = db
    .prepare("SELECT * FROM users WHERE role = 'student' ORDER BY id ASC LIMIT 6")
    .all() as unknown as RawUserRow[];

  const featuredTeachers = studentRows.map((row) => {
    const u = serializeUser(row);
    const countRow = db
      .prepare("SELECT COUNT(*) as c FROM skills WHERE userId = ? AND status = 'published'")
      .get(u.id) as { c: number };
    return {
      id: u.id,
      fullName: u.fullName,
      college: u.privacy.showCollege ? u.college : 'University Student',
      course: u.course,
      avatarUrl: u.avatarUrl,
      bio: u.privacy.showBio ? u.bio : '',
      teachSkills: u.teachSkills,
      learnSkills: u.learnSkills,
      skillsCount: countRow.c,
    };
  });

  const liveCounts = {
    students: (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get() as { c: number }).c,
    skills: (db.prepare("SELECT COUNT(*) as c FROM skills WHERE status = 'published'").get() as { c: number }).c,
    projects: (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c,
    exchanges: (db.prepare('SELECT COUNT(*) as c FROM skill_exchanges').get() as { c: number }).c,
  };

  res.json({ editableStats, categories, popularSkills, featuredTeachers, liveCounts });
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body as Record<string, string>;
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }
  db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(
    name.trim(),
    email.trim(),
    (subject || 'General Inquiry').trim(),
    message.trim()
  );
  res.json({ ok: true });
});

// ---------------- Auth Routes ----------------
app.post('/api/auth/register', (req, res) => {
  const {
    fullName,
    email,
    password,
    confirmPassword,
    college,
    course,
    semester,
    avatarUrl = '',
    bio = '',
    teachSkills = [],
    learnSkills = [],
  } = req.body as {
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    college?: string;
    course?: string;
    semester?: string;
    avatarUrl?: string;
    bio?: string;
    teachSkills?: string[];
    learnSkills?: string[];
  };

  if (!fullName || fullName.trim().length < 2) {
    res.status(400).json({ error: 'Full Name must be at least 2 characters.' });
    return;
  }
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    res.status(400).json({ error: 'Password must be at least 8 characters and include letters and numbers.' });
    return;
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }
  if (!college?.trim() || !course?.trim() || !semester?.trim()) {
    res.status(400).json({ error: 'College, Course/Department, and Semester are required.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const pwdHash = hashPassword(password);
  const result = db
    .prepare(
      `INSERT INTO users (fullName, email, passwordHash, role, college, course, semester, avatarUrl, bio, teachSkillsJson, learnSkillsJson)
       VALUES (?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      fullName.trim(),
      normalizedEmail,
      pwdHash,
      college.trim(),
      course.trim(),
      semester.trim(),
      String(avatarUrl || ''),
      String(bio || '').trim(),
      JSON.stringify(Array.isArray(teachSkills) ? teachSkills : []),
      JSON.stringify(Array.isArray(learnSkills) ? learnSkills : [])
    );

  const newUserId = Number(result.lastInsertRowid);
  createNotification(
    newUserId,
    'welcome',
    'Welcome to SkillShare Hub',
    'Explore peer workshops, propose a skill swap, or publish your first session!',
    'explore'
  );

  const user = getUserById(newUserId)!;
  const token = signToken(user.id, user.role);
  setSessionCookie(res, token);
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail) as RawUserRow | undefined;
  if (!row || !verifyPassword(password, row.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = serializeUser(row);
  const token = signToken(user.id, user.role);
  setSessionCookie(res, token);
  res.json({ user, token });
});

app.post('/api/auth/demo-student', (_req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get('aarav@northbridge.edu') as RawUserRow | undefined;
  if (!row) {
    res.status(404).json({ error: 'Demo student account not available.' });
    return;
  }
  const user = serializeUser(row);
  const token = signToken(user.id, user.role);
  setSessionCookie(res, token);
  res.json({ user, token });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('sh_token', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req: AuthedRequest, res) => {
  res.json({ user: req.currentUser || null });
});

app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { fullName, college, course, semester, bio, teachSkills, learnSkills } = req.body as {
    fullName?: string;
    college?: string;
    course?: string;
    semester?: string;
    bio?: string;
    teachSkills?: string[];
    learnSkills?: string[];
  };

  if (!fullName?.trim() || !college?.trim() || !course?.trim()) {
    res.status(400).json({ error: 'Full Name, College, and Course are required.' });
    return;
  }

  db.prepare(
    `UPDATE users SET fullName = ?, college = ?, course = ?, semester = ?, bio = ?, teachSkillsJson = ?, learnSkillsJson = ? WHERE id = ?`
  ).run(
    fullName.trim(),
    college.trim(),
    course.trim(),
    (semester || '').trim(),
    (bio || '').trim(),
    JSON.stringify(Array.isArray(teachSkills) ? teachSkills : []),
    JSON.stringify(Array.isArray(learnSkills) ? learnSkills : []),
    uid
  );

  res.json({ user: getUserById(uid) });
});

app.put('/api/auth/privacy', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const body = req.body as Partial<UserPrivacy>;
  const current = req.currentUser!.privacy;
  const next: UserPrivacy = {
    showEmail: body.showEmail ?? current.showEmail,
    showCollege: body.showCollege ?? current.showCollege,
    showBio: body.showBio ?? current.showBio,
    showConnections: body.showConnections ?? current.showConnections,
    showProgress: body.showProgress ?? current.showProgress,
  };
  db.prepare('UPDATE users SET privacyJson = ? WHERE id = ?').run(JSON.stringify(next), uid);
  res.json({ user: getUserById(uid) });
});

app.put('/api/auth/password', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { currentPassword, newPassword } = req.body as { currentPassword?: string; newPassword?: string };
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    res.status(400).json({ error: 'Provide your current password and a new 8+ character password.' });
    return;
  }
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(uid) as RawUserRow | undefined;
  if (!row || !verifyPassword(currentPassword, row.passwordHash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  db.prepare('UPDATE users SET passwordHash = ? WHERE id = ?').run(hashPassword(newPassword), uid);
  res.json({ ok: true });
});

// ---------------- Skills Routes ----------------
app.get('/api/skills', (req, res) => {
  const { q, category, level, mode, limit } = req.query as Record<string, string | undefined>;
  const clauses = ["s.status = 'published'"];
  const params: Array<string | number> = [];

  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    clauses.push('(s.title LIKE ? OR s.description LIKE ? OR s.category LIKE ? OR u.fullName LIKE ?)');
    params.push(like, like, like, like);
  }
  if (category && category !== 'All') {
    clauses.push('s.category = ?');
    params.push(category);
  }
  if (level && level !== 'All') {
    clauses.push('s.level = ?');
    params.push(level);
  }
  if (mode && mode !== 'All') {
    clauses.push('s.deliveryMode = ?');
    params.push(mode);
  }

  const maxLimit = Math.min(100, Math.max(1, Number(limit || 50)));
  const sql = `
    SELECT s.*
    FROM skills s
    JOIN users u ON u.id = s.userId
    WHERE ${clauses.join(' AND ')}
    ORDER BY s.id DESC
    LIMIT ?
  `;
  params.push(maxLimit);

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  res.json({ skills: hydrateSkills(rows) });
});

app.get('/api/skills/mine', requireAuth, (req: AuthedRequest, res) => {
  const rows = db.prepare('SELECT * FROM skills WHERE userId = ? ORDER BY id DESC').all(req.currentUser!.id) as Array<
    Record<string, unknown>
  >;
  res.json({ skills: hydrateSkills(rows) });
});

app.post('/api/skills', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const {
    title,
    category,
    level = 'Beginner',
    description,
    teachingExperience = '',
    learningOutcomes = '',
    teachingMethod = '',
    availableDays = [],
    availableTime = '',
    deliveryMode = 'Online',
    imageUrl = '',
    status = 'published',
  } = req.body as Record<string, unknown>;

  if (!String(title || '').trim() || !String(description || '').trim()) {
    res.status(400).json({ error: 'Skill title and description are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO skills (userId, title, category, level, description, teachingExperience, learningOutcomes, teachingMethod, availableDaysJson, availableTime, deliveryMode, imageUrl, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      uid,
      String(title).trim(),
      String(category || SKILL_CATEGORIES[0]),
      String(level),
      String(description).trim(),
      String(teachingExperience || ''),
      String(learningOutcomes || ''),
      String(teachingMethod || ''),
      JSON.stringify(Array.isArray(availableDays) ? availableDays : []),
      String(availableTime || ''),
      String(deliveryMode),
      String(imageUrl || ''),
      status === 'draft' ? 'draft' : 'published'
    );

  if (status !== 'draft') {
    awardBadge(uid, 'first_skill_shared');
  }

  const created = db.prepare('SELECT * FROM skills WHERE id = ?').get(Number(result.lastInsertRowid)) as Record<
    string,
    unknown
  >;
  res.status(201).json({ skill: hydrateSkills([created])[0] });
});

app.put('/api/skills/:id', requireAuth, (req: AuthedRequest, res) => {
  const skillId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM skills WHERE id = ?').get(skillId) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Skill listing not found.' });
    return;
  }
  if (Number(existing.userId) !== req.currentUser!.id && req.currentUser!.role !== 'admin') {
    res.status(403).json({ error: 'You can only edit your own skill listings.' });
    return;
  }

  const {
    title,
    category,
    level,
    description,
    teachingExperience,
    learningOutcomes,
    teachingMethod,
    availableDays,
    availableTime,
    deliveryMode,
    imageUrl,
    status,
  } = req.body as Record<string, unknown>;

  db.prepare(
    `UPDATE skills SET title = ?, category = ?, level = ?, description = ?, teachingExperience = ?, learningOutcomes = ?, teachingMethod = ?, availableDaysJson = ?, availableTime = ?, deliveryMode = ?, imageUrl = ?, status = ?
     WHERE id = ?`
  ).run(
    String(title ?? existing.title).trim(),
    String(category ?? existing.category),
    String(level ?? existing.level),
    String(description ?? existing.description).trim(),
    String(teachingExperience ?? existing.teachingExperience),
    String(learningOutcomes ?? existing.learningOutcomes),
    String(teachingMethod ?? existing.teachingMethod),
    JSON.stringify(Array.isArray(availableDays) ? availableDays : safeParseJson(existing.availableDaysJson, [])),
    String(availableTime ?? existing.availableTime),
    String(deliveryMode ?? existing.deliveryMode),
    String(imageUrl ?? existing.imageUrl),
    status === 'draft' ? 'draft' : 'published',
    skillId
  );

  const updated = db.prepare('SELECT * FROM skills WHERE id = ?').get(skillId) as Record<string, unknown>;
  res.json({ skill: hydrateSkills([updated])[0] });
});

app.delete('/api/skills/:id', requireAuth, (req: AuthedRequest, res) => {
  const skillId = Number(req.params.id);
  const existing = db.prepare('SELECT userId FROM skills WHERE id = ?').get(skillId) as { userId: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Skill listing not found.' });
    return;
  }
  if (existing.userId !== req.currentUser!.id && req.currentUser!.role !== 'admin') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }
  db.prepare('DELETE FROM skills WHERE id = ?').run(skillId);
  res.json({ ok: true });
});

// ---------------- Learning Requests ----------------
app.get('/api/learning-requests', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const sent = db
    .prepare(
      `SELECT lr.*, s.title as skillTitle, s.category as skillCategory, s.level as skillLevel,
              tu.fullName as teacherName, tu.college as teacherCollege
       FROM learning_requests lr
       JOIN skills s ON s.id = lr.skillId
       JOIN users tu ON tu.id = lr.teacherId
       WHERE lr.studentId = ?
       ORDER BY lr.id DESC`
    )
    .all(uid);

  const received = db
    .prepare(
      `SELECT lr.*, s.title as skillTitle, s.category as skillCategory, s.level as skillLevel,
              su.fullName as studentName, su.college as studentCollege
       FROM learning_requests lr
       JOIN skills s ON s.id = lr.skillId
       JOIN users su ON su.id = lr.studentId
       WHERE lr.teacherId = ?
       ORDER BY lr.id DESC`
    )
    .all(uid);

  res.json({ sent, received });
});

app.post('/api/learning-requests', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { skillId, message, preferredSchedule = '' } = req.body as {
    skillId?: number;
    message?: string;
    preferredSchedule?: string;
  };

  const skill = db.prepare('SELECT * FROM skills WHERE id = ?').get(Number(skillId)) as
    | { id: number; userId: number; title: string }
    | undefined;
  if (!skill) {
    res.status(404).json({ error: 'Skill listing not found.' });
    return;
  }
  if (skill.userId === uid) {
    res.status(400).json({ error: 'You cannot request a session for your own listing.' });
    return;
  }
  if (!message?.trim()) {
    res.status(400).json({ error: 'Please include a short note for the mentor.' });
    return;
  }

  db.prepare(
    'INSERT INTO learning_requests (skillId, studentId, teacherId, message, preferredSchedule) VALUES (?, ?, ?, ?, ?)'
  ).run(skill.id, uid, skill.userId, message.trim(), preferredSchedule.trim());

  createNotification(
    skill.userId,
    'learning_request',
    'New learning request',
    `${req.currentUser!.fullName} requested a session on "${skill.title}".`,
    'my-skills'
  );

  res.status(201).json({ ok: true });
});

app.patch('/api/learning-requests/:id/status', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const reqId = Number(req.params.id);
  const { status } = req.body as { status?: string };
  const row = db.prepare('SELECT * FROM learning_requests WHERE id = ?').get(reqId) as
    | { id: number; studentId: number; teacherId: number; skillId: number }
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Learning request not found.' });
    return;
  }
  if (row.teacherId !== uid && row.studentId !== uid) {
    res.status(403).json({ error: 'Not authorized.' });
    return;
  }
  if (status === 'Cancelled' && row.studentId !== uid) {
    res.status(403).json({ error: 'Only the student requester can cancel.' });
    return;
  }
  if ((status === 'Accepted' || status === 'Rejected' || status === 'Completed') && row.teacherId !== uid) {
    res.status(403).json({ error: 'Only the peer mentor can update this status.' });
    return;
  }

  const nextStatus = status || 'Pending';
  const progress = nextStatus === 'Completed' ? 100 : undefined;
  if (progress !== undefined) {
    db.prepare('UPDATE learning_requests SET status = ?, progressPercent = ? WHERE id = ?').run(nextStatus, progress, reqId);
    awardBadge(row.teacherId, 'peer_mentor');
    awardBadge(row.studentId, 'active_learner');
  } else {
    db.prepare('UPDATE learning_requests SET status = ? WHERE id = ?').run(nextStatus, reqId);
  }

  createNotification(
    row.studentId,
    'learning_request',
    `Session request ${status}`,
    `Your mentor updated your learning request status to ${status}.`,
    'my-skills'
  );

  res.json({ ok: true });
});

app.patch('/api/learning-requests/:id/progress', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const reqId = Number(req.params.id);
  const progressPercent = Math.max(0, Math.min(100, Number((req.body as { progressPercent?: number }).progressPercent || 0)));
  const row = db.prepare('SELECT * FROM learning_requests WHERE id = ?').get(reqId) as
    | { id: number; studentId: number; teacherId: number; status: string }
    | undefined;
  if (!row || (row.studentId !== uid && row.teacherId !== uid)) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }
  const nextStatus = progressPercent >= 100 ? 'Completed' : row.status;
  db.prepare('UPDATE learning_requests SET progressPercent = ?, status = ? WHERE id = ?').run(
    progressPercent,
    nextStatus,
    reqId
  );
  if (progressPercent >= 100) {
    awardBadge(row.studentId, 'active_learner');
    awardBadge(row.teacherId, 'peer_mentor');
  }
  res.json({ ok: true });
});

// ---------------- Skill Exchange Matcher ----------------
app.get('/api/skill-exchange/matches', requireAuth, (req: AuthedRequest, res) => {
  const me = req.currentUser!;
  const myTeach = me.teachSkills.map((s) => s.toLowerCase());
  const myLearn = me.learnSkills.map((s) => s.toLowerCase());

  const others = db
    .prepare("SELECT * FROM users WHERE id != ? AND role = 'student'")
    .all(me.id) as unknown as RawUserRow[];

  const matches = others
    .map((row) => {
      const partner = serializeUser(row);
      const theyTeachMe = partner.teachSkills.filter((ts) =>
        myLearn.some((ml) => ts.toLowerCase().includes(ml) || ml.includes(ts.toLowerCase()))
      );
      const iTeachThem = me.teachSkills.filter((mt) =>
        partner.learnSkills.some((pl) => pl.toLowerCase().includes(mt.toLowerCase()) || mt.toLowerCase().includes(pl.toLowerCase()))
      );

      let score = 55;
      score += Math.min(20, theyTeachMe.length * 14);
      score += Math.min(20, iTeachThem.length * 14);
      if (theyTeachMe.length > 0 && iTeachThem.length > 0) score += 5;

      return {
        partner,
        theyTeachMe,
        iTeachThem,
        matchScore: Math.min(98, score),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({ matches });
});

app.get('/api/skill-exchange', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const sent = db
    .prepare(
      `SELECT se.*, u.fullName as partnerName, u.avatarUrl as partnerAvatar
       FROM skill_exchanges se
       JOIN users u ON u.id = se.partnerId
       WHERE se.requesterId = ?
       ORDER BY se.id DESC`
    )
    .all(uid);

  const received = db
    .prepare(
      `SELECT se.*, u.fullName as requesterName, u.avatarUrl as requesterAvatar
       FROM skill_exchanges se
       JOIN users u ON u.id = se.requesterId
       WHERE se.partnerId = ?
       ORDER BY se.id DESC`
    )
    .all(uid);

  res.json({ sent, received });
});

app.post('/api/skill-exchange', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { partnerId, offeredSkill, requestedSkill, matchScore = 85, message = '' } = req.body as {
    partnerId?: number;
    offeredSkill?: string;
    requestedSkill?: string;
    matchScore?: number;
    message?: string;
  };
  if (!partnerId || !offeredSkill?.trim() || !requestedSkill?.trim()) {
    res.status(400).json({ error: 'Partner, offered skill, and requested skill are required.' });
    return;
  }

  db.prepare(
    `INSERT INTO skill_exchanges (requesterId, partnerId, offeredSkill, requestedSkill, matchScore, message)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(uid, Number(partnerId), offeredSkill.trim(), requestedSkill.trim(), Number(matchScore), message.trim());

  createNotification(
    Number(partnerId),
    'exchange',
    'New skill swap proposal',
    `${req.currentUser!.fullName} proposed swapping ${offeredSkill} for ${requestedSkill}.`,
    'exchange'
  );

  res.status(201).json({ ok: true });
});

app.patch('/api/skill-exchange/:id/status', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const exId = Number(req.params.id);
  const { status } = req.body as { status?: string };
  const row = db.prepare('SELECT * FROM skill_exchanges WHERE id = ?').get(exId) as
    | { id: number; requesterId: number; partnerId: number }
    | undefined;
  if (!row || (row.requesterId !== uid && row.partnerId !== uid)) {
    res.status(404).json({ error: 'Skill exchange not found.' });
    return;
  }
  const nextStatus = status || 'Pending';
  db.prepare('UPDATE skill_exchanges SET status = ? WHERE id = ?').run(nextStatus, exId);
  if (nextStatus === 'Accepted' || nextStatus === 'Completed') {
    awardBadge(row.requesterId, 'skill_swapper');
    awardBadge(row.partnerId, 'skill_swapper');
  }
  const otherId = row.requesterId === uid ? row.partnerId : row.requesterId;
  createNotification(
    otherId,
    'exchange',
    `Skill exchange ${status}`,
    `${req.currentUser!.fullName} marked your skill exchange as ${status}.`,
    'exchange'
  );
  res.json({ ok: true });
});

// ---------------- Partners & Connections ----------------
app.get('/api/partners', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { q = '', skill = '' } = req.query as Record<string, string>;
  const rows = db
    .prepare("SELECT * FROM users WHERE id != ? AND role = 'student' ORDER BY id ASC")
    .all(uid) as unknown as RawUserRow[];

  const term = q.trim().toLowerCase();
  const skillTerm = skill.trim().toLowerCase();

  const partners = rows
    .map(serializeUser)
    .map((u) => ({
      ...u,
      email: u.privacy.showEmail ? u.email : '',
      college: u.privacy.showCollege ? u.college : 'University Peer',
      bio: u.privacy.showBio ? u.bio : '',
    }))
    .filter((u) => {
      const matchQ =
        !term ||
        u.fullName.toLowerCase().includes(term) ||
        u.college.toLowerCase().includes(term) ||
        u.course.toLowerCase().includes(term);
      const matchSkill =
        !skillTerm ||
        u.teachSkills.some((s) => s.toLowerCase().includes(skillTerm)) ||
        u.learnSkills.some((s) => s.toLowerCase().includes(skillTerm));
      return matchQ && matchSkill;
    });

  res.json({ partners });
});

app.get('/api/connections', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const rows = db
    .prepare('SELECT * FROM connections WHERE requesterId = ? OR receiverId = ? ORDER BY id DESC')
    .all(uid, uid) as Array<{
    id: number;
    requesterId: number;
    receiverId: number;
    status: 'Pending' | 'Accepted' | 'Rejected';
    createdAt: string;
  }>;

  const connections = rows.map((c) => {
    const direction = c.requesterId === uid ? 'sent' : 'received';
    const otherId = direction === 'sent' ? c.receiverId : c.requesterId;
    const other = getUserById(otherId);
    return {
      ...c,
      direction,
      otherUser: other
        ? {
            id: other.id,
            fullName: other.fullName,
            college: other.privacy.showCollege ? other.college : 'Campus Peer',
            course: other.course,
            avatarUrl: other.avatarUrl,
          }
        : undefined,
    };
  });

  res.json({ connections });
});

app.post('/api/connections/request', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const receiverId = Number((req.body as { receiverId?: number }).receiverId);
  if (!receiverId || receiverId === uid) {
    res.status(400).json({ error: 'Invalid partner selected.' });
    return;
  }
  const existing = db
    .prepare(
      'SELECT id FROM connections WHERE (requesterId = ? AND receiverId = ?) OR (requesterId = ? AND receiverId = ?)'
    )
    .get(uid, receiverId, receiverId, uid);
  if (existing) {
    res.status(409).json({ error: 'Connection request already exists.' });
    return;
  }

  db.prepare('INSERT INTO connections (requesterId, receiverId, status) VALUES (?, ?, ?)').run(
    uid,
    receiverId,
    'Pending'
  );
  createNotification(
    receiverId,
    'connection',
    'New partner request',
    `${req.currentUser!.fullName} wants to connect as a learning partner.`,
    'partners'
  );
  res.status(201).json({ ok: true });
});

app.patch('/api/connections/:id/respond', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const connId = Number(req.params.id);
  const { status } = req.body as { status?: 'Accepted' | 'Rejected' };
  const conn = db.prepare('SELECT * FROM connections WHERE id = ?').get(connId) as
    | { id: number; requesterId: number; receiverId: number }
    | undefined;
  if (!conn || conn.receiverId !== uid) {
    res.status(404).json({ error: 'Connection request not found.' });
    return;
  }
  const nextStatus = status || 'Accepted';
  db.prepare('UPDATE connections SET status = ? WHERE id = ?').run(nextStatus, connId);
  createNotification(
    conn.requesterId,
    'connection',
    `Partner request ${status}`,
    `${req.currentUser!.fullName} ${status === 'Accepted' ? 'accepted' : 'declined'} your connection request.`,
    'partners'
  );
  res.json({ ok: true });
});

// ---------------- Community Posts ----------------
app.get('/api/community/posts', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const category = String(req.query.category || '');
  const sql = category
    ? `SELECT p.*, u.fullName as authorName, u.avatarUrl as authorAvatar, u.course as authorCourse
       FROM community_posts p JOIN users u ON u.id = p.authorId
       WHERE p.category = ? ORDER BY p.id DESC`
    : `SELECT p.*, u.fullName as authorName, u.avatarUrl as authorAvatar, u.course as authorCourse
       FROM community_posts p JOIN users u ON u.id = p.authorId
       ORDER BY p.id DESC`;
  const rows = (category ? db.prepare(sql).all(category) : db.prepare(sql).all()) as Array<Record<string, unknown>>;

  const posts: CommunityPost[] = rows.map((p) => {
    const pid = Number(p.id);
    const likesCount = (db.prepare('SELECT COUNT(*) as c FROM post_likes WHERE postId = ?').get(pid) as { c: number }).c;
    const likedByMe = Boolean(
      db.prepare('SELECT 1 FROM post_likes WHERE postId = ? AND userId = ?').get(pid, uid)
    );
    const commentRows = db
      .prepare(
        `SELECT c.*, u.fullName as authorName, u.avatarUrl as authorAvatar, u.course as authorCourse
         FROM post_comments c JOIN users u ON u.id = c.authorId
         WHERE c.postId = ? ORDER BY c.id ASC`
      )
      .all(pid) as Array<Record<string, unknown>>;

    const comments: CommunityComment[] = commentRows.map((c) => ({
      id: Number(c.id),
      postId: Number(c.postId),
      authorId: Number(c.authorId),
      authorName: String(c.authorName),
      authorAvatar: String(c.authorAvatar || ''),
      authorCourse: String(c.authorCourse),
      content: String(c.content),
      createdAt: String(c.createdAt),
    }));

    return {
      id: pid,
      authorId: Number(p.authorId),
      authorName: String(p.authorName),
      authorAvatar: String(p.authorAvatar || ''),
      authorCourse: String(p.authorCourse),
      category: String(p.category),
      title: String(p.title),
      content: String(p.content),
      resourceUrl: String(p.resourceUrl || ''),
      likesCount,
      likedByMe,
      comments,
      createdAt: String(p.createdAt),
    };
  });

  res.json({ posts });
});

app.post('/api/community/posts', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { title, category, content, resourceUrl = '' } = req.body as Record<string, string>;
  if (!title?.trim() || !content?.trim()) {
    res.status(400).json({ error: 'Title and content are required.' });
    return;
  }
  db.prepare('INSERT INTO community_posts (authorId, category, title, content, resourceUrl) VALUES (?, ?, ?, ?, ?)').run(
    uid,
    category || 'Skill Tips',
    title.trim(),
    content.trim(),
    resourceUrl.trim()
  );
  awardBadge(uid, 'community_voice');
  res.status(201).json({ ok: true });
});

app.delete('/api/community/posts/:id', requireAuth, (req: AuthedRequest, res) => {
  const postId = Number(req.params.id);
  const row = db.prepare('SELECT authorId FROM community_posts WHERE id = ?').get(postId) as
    | { authorId: number }
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  if (row.authorId !== req.currentUser!.id && req.currentUser!.role !== 'admin') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }
  db.prepare('DELETE FROM community_posts WHERE id = ?').run(postId);
  res.json({ ok: true });
});

app.post('/api/community/posts/:id/like', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const postId = Number(req.params.id);
  const exists = db.prepare('SELECT 1 FROM post_likes WHERE postId = ? AND userId = ?').get(postId, uid);
  let liked = false;
  if (exists) {
    db.prepare('DELETE FROM post_likes WHERE postId = ? AND userId = ?').run(postId, uid);
  } else {
    db.prepare('INSERT INTO post_likes (postId, userId) VALUES (?, ?)').run(postId, uid);
    liked = true;
  }
  const likesCount = (db.prepare('SELECT COUNT(*) as c FROM post_likes WHERE postId = ?').get(postId) as { c: number }).c;
  res.json({ liked, likesCount });
});

app.post('/api/community/posts/:id/comments', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const postId = Number(req.params.id);
  const content = String((req.body as { content?: string }).content || '').trim();
  if (!content) {
    res.status(400).json({ error: 'Reply cannot be empty.' });
    return;
  }
  const result = db
    .prepare('INSERT INTO post_comments (postId, authorId, content) VALUES (?, ?, ?)')
    .run(postId, uid, content);
  const comment: CommunityComment = {
    id: Number(result.lastInsertRowid),
    postId,
    authorId: uid,
    authorName: req.currentUser!.fullName,
    authorAvatar: req.currentUser!.avatarUrl,
    authorCourse: req.currentUser!.course,
    content,
    createdAt: new Date().toISOString(),
  };
  res.status(201).json({ comment });
});

app.post('/api/reports', requireAuth, (req: AuthedRequest, res) => {
  const { targetType, targetId, reason } = req.body as { targetType?: string; targetId?: number; reason?: string };
  if (!reason?.trim()) {
    res.status(400).json({ error: 'Please explain the reason for reporting.' });
    return;
  }
  db.prepare('INSERT INTO reports (reporterId, targetType, targetId, reason) VALUES (?, ?, ?, ?)').run(
    req.currentUser!.id,
    targetType || 'post',
    Number(targetId || 0),
    reason.trim()
  );
  res.status(201).json({ ok: true });
});

// ---------------- Projects ----------------
app.get('/api/projects', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({ projects: hydrateProjects(rows) });
});

app.post('/api/projects', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const { title, description, category, requiredSkills = [], teamSize = 4, deadline = 'Flexible', imageUrl = 'motif:project' } =
    req.body as {
      title?: string;
      description?: string;
      category?: string;
      requiredSkills?: string[];
      teamSize?: number;
      deadline?: string;
      imageUrl?: string;
    };
  if (!title?.trim() || !description?.trim()) {
    res.status(400).json({ error: 'Project title and description are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO projects (creatorId, title, description, category, requiredSkillsJson, teamSize, deadline, imageUrl)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      uid,
      title.trim(),
      description.trim(),
      category || 'Web & Mobile Apps',
      JSON.stringify(Array.isArray(requiredSkills) ? requiredSkills : []),
      Number(teamSize),
      deadline.trim(),
      imageUrl || 'motif:project'
    );

  const projectId = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    projectId,
    uid,
    'Project Creator',
    'Accepted'
  );
  awardBadge(uid, 'team_builder');
  res.status(201).json({ ok: true });
});

app.post('/api/projects/:id/join', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const projectId = Number(req.params.id);
  const project = db.prepare('SELECT creatorId, title FROM projects WHERE id = ?').get(projectId) as
    | { creatorId: number; title: string }
    | undefined;
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const existing = db.prepare('SELECT id FROM project_members WHERE projectId = ? AND userId = ?').get(projectId, uid);
  if (existing) {
    res.status(409).json({ error: 'You are already part of or pending on this project.' });
    return;
  }
  const roleLabel = String((req.body as { roleLabel?: string }).roleLabel || 'Collaborator');
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    projectId,
    uid,
    roleLabel,
    'Pending'
  );
  createNotification(
    project.creatorId,
    'project',
    'New project join request',
    `${req.currentUser!.fullName} requested to join "${project.title}".`,
    'projects'
  );
  res.status(201).json({ ok: true });
});

app.post('/api/projects/:id/invite', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const projectId = Number(req.params.id);
  const project = db.prepare('SELECT creatorId, title FROM projects WHERE id = ?').get(projectId) as
    | { creatorId: number; title: string }
    | undefined;
  if (!project || project.creatorId !== uid) {
    res.status(403).json({ error: 'Only the project creator can invite members.' });
    return;
  }
  const { userId, roleLabel = 'Collaborator' } = req.body as { userId?: number; roleLabel?: string };
  if (!userId) {
    res.status(400).json({ error: 'Select a partner to invite.' });
    return;
  }
  const existing = db
    .prepare('SELECT id FROM project_members WHERE projectId = ? AND userId = ?')
    .get(projectId, Number(userId));
  if (existing) {
    res.status(409).json({ error: 'Student already invited or joined.' });
    return;
  }
  db.prepare('INSERT INTO project_members (projectId, userId, roleLabel, status) VALUES (?, ?, ?, ?)').run(
    projectId,
    Number(userId),
    roleLabel,
    'Invited'
  );
  createNotification(
    Number(userId),
    'project',
    'Project invitation received',
    `${req.currentUser!.fullName} invited you to collaborate on "${project.title}".`,
    'projects'
  );
  res.status(201).json({ ok: true });
});

app.patch('/api/projects/:id/members/:memberId', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const projectId = Number(req.params.id);
  const memberId = Number(req.params.memberId);
  const { status } = req.body as { status?: 'Accepted' | 'Rejected' };

  const project = db.prepare('SELECT creatorId, title FROM projects WHERE id = ?').get(projectId) as
    | { creatorId: number; title: string }
    | undefined;
  const member = db.prepare('SELECT * FROM project_members WHERE id = ? AND projectId = ?').get(memberId, projectId) as
    | { id: number; userId: number }
    | undefined;
  if (!project || !member) {
    res.status(404).json({ error: 'Project membership not found.' });
    return;
  }
  if (project.creatorId !== uid && member.userId !== uid) {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }

  const nextStatus = status || 'Accepted';
  db.prepare('UPDATE project_members SET status = ? WHERE id = ?').run(nextStatus, memberId);
  if (nextStatus === 'Accepted') {
    awardBadge(member.userId, 'team_builder');
  }
  res.json({ ok: true });
});

app.patch('/api/projects/:id/status', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const projectId = Number(req.params.id);
  const project = db.prepare('SELECT creatorId FROM projects WHERE id = ?').get(projectId) as
    | { creatorId: number }
    | undefined;
  if (!project || project.creatorId !== uid) {
    res.status(403).json({ error: 'Only the project creator can update status.' });
    return;
  }
  const { status, progressPercent } = req.body as { status?: string; progressPercent?: number };
  db.prepare('UPDATE projects SET status = ?, progressPercent = ? WHERE id = ?').run(
    status || 'In Progress',
    Math.max(0, Math.min(100, Number(progressPercent ?? 0))),
    projectId
  );
  res.json({ ok: true });
});

app.delete('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const projectId = Number(req.params.id);
  const project = db.prepare('SELECT creatorId FROM projects WHERE id = ?').get(projectId) as
    | { creatorId: number }
    | undefined;
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  if (project.creatorId !== req.currentUser!.id && req.currentUser!.role !== 'admin') {
    res.status(403).json({ error: 'Permission denied.' });
    return;
  }
  db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);
  res.json({ ok: true });
});

// ---------------- Notifications, Achievements, Global Search ----------------
app.get('/api/notifications', requireAuth, (req: AuthedRequest, res) => {
  const uid = req.currentUser!.id;
  const rows = db.prepare('SELECT * FROM notifications WHERE userId = ? ORDER BY id DESC LIMIT 25').all(uid) as Array<
    Record<string, unknown>
  >;
  const notifications = rows.map((n) => ({
    id: Number(n.id),
    userId: Number(n.userId),
    type: String(n.type),
    title: String(n.title),
    message: String(n.message),
    linkTab: String(n.linkTab),
    isRead: Boolean(n.isRead),
    createdAt: String(n.createdAt),
  }));
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
});

app.patch('/api/notifications/read', requireAuth, (req: AuthedRequest, res) => {
  db.prepare('UPDATE notifications SET isRead = 1 WHERE userId = ?').run(req.currentUser!.id);
  res.json({ ok: true });
});

app.get('/api/achievements', requireAuth, (req: AuthedRequest, res) => {
  const earned = db
    .prepare('SELECT id, badgeKey, badgeName, description, earnedAt FROM achievements WHERE userId = ?')
    .all(req.currentUser!.id) as unknown as AchievementItem[];
  res.json({ earned });
});

app.get('/api/search', requireAuth, (req: AuthedRequest, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    res.json({ skills: [], students: [], projects: [] });
    return;
  }
  const like = `%${q}%`;
  const skillRows = db
    .prepare("SELECT * FROM skills WHERE status = 'published' AND (title LIKE ? OR category LIKE ? OR description LIKE ?) LIMIT 5")
    .all(like, like, like) as Array<Record<string, unknown>>;
  const studentRows = db
    .prepare("SELECT * FROM users WHERE role = 'student' AND (fullName LIKE ? OR college LIKE ? OR course LIKE ?) LIMIT 5")
    .all(like, like, like) as unknown as RawUserRow[];
  const projectRows = db
    .prepare('SELECT * FROM projects WHERE title LIKE ? OR category LIKE ? OR description LIKE ? LIMIT 5')
    .all(like, like, like) as Array<Record<string, unknown>>;

  res.json({
    skills: hydrateSkills(skillRows),
    students: studentRows.map(serializeUser),
    projects: hydrateProjects(projectRows),
  });
});

// ---------------- Admin Routes ----------------
app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
  const userRows = db.prepare('SELECT * FROM users ORDER BY id DESC').all() as unknown as RawUserRow[];
  const skillRows = db.prepare('SELECT * FROM skills ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  const projectRows = db.prepare('SELECT * FROM projects ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  const reports = db
    .prepare(
      `SELECT r.*, u.fullName as reporterName
       FROM reports r JOIN users u ON u.id = r.reporterId
       ORDER BY r.id DESC`
    )
    .all();

  res.json({
    users: userRows.map(serializeUser),
    skills: hydrateSkills(skillRows),
    projects: hydrateProjects(projectRows),
    reports,
  });
});

app.put('/api/admin/stats', requireAuth, requireAdmin, (req, res) => {
  const stats = req.body as EditablePlatformStats;
  db.prepare('INSERT OR REPLACE INTO platform_settings (key, valueJson) VALUES (?, ?)').run(
    'editable_stats',
    JSON.stringify(stats)
  );
  res.json({ ok: true });
});

app.patch('/api/admin/reports/:id', requireAuth, requireAdmin, (req, res) => {
  const reportId = Number(req.params.id);
  const { status } = req.body as { status?: string };
  db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status || 'Resolved', reportId);
  res.json({ ok: true });
});

// ---------------- Vite / Static Frontend ----------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillShare Hub running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
