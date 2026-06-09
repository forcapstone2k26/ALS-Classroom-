export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
}

export type ThemeColor = 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'pink' | 'red';

export interface ClassItem {
  id: string;
  name: string;
  section: string;
  teacher: string;
  teacherAvatar?: string;
  themeColor: ThemeColor;
  iconName: string; // for lucide icon
  latestTask?: string;
  studentsCount: number;
}

export interface Attachment {
  name: string;
  type: 'pdf' | 'link' | 'doc' | 'image';
  size?: string;
  url?: string;
}

export interface ClassroomComment {
  id: string;
  author: {
    name: string;
    avatarUrl?: string;
    initials?: string;
  };
  time: string;
  content: string;
}

export interface Post {
  id: string;
  type: 'announcement' | 'assignment';
  author: {
    name: string;
    avatarUrl?: string;
    role: 'teacher' | 'student';
  };
  time: string;
  content: string;
  attachments?: Attachment[];
  comments: ClassroomComment[];
  title?: string; // used for assignment announcements
}

export interface ClassworkItem {
  id: string;
  topicId: string;
  type: 'assignment' | 'material' | 'quiz' | 'draft';
  title: string;
  date: string;
  dueDate?: string;
  size?: string; // e.g. "4.2 MB" for pdf materials
  contentType?: string; // e.g. "PDF Document", "Online Resource"
  status: 'published' | 'draft';
}

export interface ClassworkTopic {
  id: string;
  title: string;
  items: ClassworkItem[];
}

export interface Person {
  id: string;
  name: string;
  avatarUrl?: string;
  role: 'teacher' | 'student';
  email: string;
}

export type UserRole = 'admin' | 'teacher' | 'student';

export interface GlobalLesson {
  id: string;
  title: string;
  description: string;
  content: string;
  gradeLevel: string;
  status: 'published' | 'draft';
  createdBy: string;
  createdAt: string;
}

export interface TeacherLessonAssignment {
  id: string;
  teacherId: string;
  teacherEmail: string;
  teacherName: string;
  lessonId: string;
  assignedBy: string;
  assignedAt: string;
}

export interface ClassroomLesson {
  id: string;
  lessonId: string;
  title: string;
  description: string;
  content: string;
  gradeLevel: string;
  assignedBy: string;
  assignedAt: string;
  status: 'assigned' | 'completed';
}

export interface StudentLessonInteraction {
  id: string; // studentId
  studentId: string;
  studentName: string;
  studentEmail: string;
  response: string;
  completedAt: string;
  status: 'draft' | 'submitted' | 'graded';
  score?: number;
  feedback?: string;
}

