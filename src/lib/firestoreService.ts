import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  where,
  updateDoc,
  serverTimestamp,
  getDocFromServer,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { ClassItem, Post, ClassroomComment, ClassworkItem, ClassworkTopic, Person, GlobalLesson, TeacherLessonAssignment, ClassroomLesson, StudentLessonInteraction } from '../types';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { INITIAL_CLASSES, INITIAL_STREAM_POSTS, INITIAL_CLASSWORK, INITIAL_PEOPLE } from '../data';

const CLASSES_COLLECTION = 'classes';

/**
 * Validates connection to firestore according to critical skill instructions
 */
export async function testFirestoreConnection() {
  try {
    const testDoc = doc(db, 'test', 'connection');
    await getDocFromServer(testDoc);
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    }
  }
}

/**
 * Automatically seeds default classes and sub-resources if the Firestore database is empty.
 * This guarantees a high-fidelity starting experience for authenticated users.
 */
export async function seedDatabaseIfEmpty(uid: string) {
  const path = CLASSES_COLLECTION;
  try {
    const qSnapshot = await getDocs(collection(db, CLASSES_COLLECTION));
    if (!qSnapshot.empty) {
      return; // Already initialized
    }

    console.log("Seeding Firestore with default Classroom template...");

    for (const dClass of INITIAL_CLASSES) {
      const classId = dClass.id;
      const classRef = doc(db, CLASSES_COLLECTION, classId);
      
      // 1. Create Class document
      await setDoc(classRef, {
        id: classId,
        name: dClass.name,
        section: dClass.section,
        teacher: dClass.teacher,
        teacherAvatar: dClass.teacherAvatar || '',
        themeColor: dClass.themeColor,
        iconName: dClass.iconName,
        latestTask: dClass.latestTask || '',
        studentsCount: dClass.studentsCount,
        createdBy: uid,
        createdAt: new Date().toISOString()
      });

      // 2. Create default roster (People)
      const peopleList = INITIAL_PEOPLE[classId] || [];
      for (const p of peopleList) {
        const personRef = doc(db, `${CLASSES_COLLECTION}/${classId}/people`, p.id);
        await setDoc(personRef, {
          id: p.id,
          name: p.name,
          avatarUrl: p.avatarUrl || '',
          role: p.role,
          email: p.email,
          invitedAt: new Date().toISOString()
        });
      }

      // 3. Create default posts & comments
      const postsList = INITIAL_STREAM_POSTS[classId] || [];
      for (const p of postsList) {
        const postRef = doc(db, `${CLASSES_COLLECTION}/${classId}/posts`, p.id);
        await setDoc(postRef, {
          id: p.id,
          type: p.type,
          authorName: p.author.name,
          authorAvatar: p.author.avatarUrl || '',
          authorRole: p.author.role,
          time: p.time,
          content: p.content,
          title: p.title || '',
          attachments: p.attachments || [],
          createdAt: new Date().toISOString()
        });

        // Seed Comments inside posts
        const commentsList = p.comments || [];
        for (const c of commentsList) {
          const commentRef = doc(db, `${CLASSES_COLLECTION}/${classId}/posts/${p.id}/comments`, c.id);
          await setDoc(commentRef, {
            id: c.id,
            authorName: c.author.name,
            authorAvatar: c.author.avatarUrl || '',
            authorInitials: c.author.initials || '',
            time: c.time,
            content: c.content,
            createdAt: new Date().toISOString()
          });
        }
      }

      // 4. Create default Classwork topic items
      const topicsList = INITIAL_CLASSWORK[classId] || [];
      for (const topic of topicsList) {
        // Since we don't have a separate collection for "topics", we store topics structure
        // dynamically or we can write items with reference to their topicId.
        const items = topic.items || [];
        for (const item of items) {
          const itemRef = doc(db, `${CLASSES_COLLECTION}/${classId}/classwork`, item.id);
          await setDoc(itemRef, {
            id: item.id,
            topicId: topic.id, // e.g. "week-1", "assignments"
            type: item.type,
            title: item.title,
            date: item.date,
            dueDate: item.dueDate || '',
            size: item.size || '',
            contentType: item.contentType || '',
            status: item.status,
            createdAt: new Date().toISOString()
          });
        }
      }
    }
    console.log("Seeding process completed perfectly!");
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Subscribes in real-time to the active classes collection
 */
export function subscribeToClasses(onUpdate: (classes: ClassItem[]) => void) {
  const colRef = collection(db, CLASSES_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const classes: ClassItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        classes.push({
          id: data.id,
          name: data.name,
          section: data.section,
          teacher: data.teacher,
          teacherAvatar: data.teacherAvatar,
          themeColor: data.themeColor,
          iconName: data.iconName,
          latestTask: data.latestTask,
          studentsCount: data.studentsCount || 0
        });
      });
      onUpdate(classes);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, CLASSES_COLLECTION);
    }
  );
}

/**
 * Creates / Adds a new classroom
 */
export async function createClassroom(cls: Omit<ClassItem, 'id' | 'studentsCount'>, uid: string) {
  const newId = cls.name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);
  const path = `${CLASSES_COLLECTION}/${newId}`;
  
  try {
    const classDocRef = doc(db, CLASSES_COLLECTION, newId);
    await setDoc(classDocRef, {
      ...cls,
      id: newId,
      studentsCount: 0,
      createdBy: uid,
      createdAt: new Date().toISOString()
    });

    // Initialize with a creator teacher in list
    const personRef = doc(db, `${CLASSES_COLLECTION}/${newId}/people`, `p-creator-${Date.now()}`);
    await setDoc(personRef, {
      id: `p-creator-${Date.now()}`,
      name: cls.teacher,
      role: 'teacher',
      email: `${cls.teacher.toLowerCase().replace(/\s+/g, '')}@classroom.edu`,
      invitedAt: new Date().toISOString()
    });

    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes to posts within a single class
 */
export function subscribeToPosts(classId: string, onUpdate: (posts: Post[]) => void) {
  const path = `${CLASSES_COLLECTION}/${classId}/posts`;
  const postsCollection = collection(db, path);
  
  return onSnapshot(
    postsCollection,
    async (snapshot) => {
      const postsList: Post[] = [];
      
      for (const pDoc of snapshot.docs) {
        const data = pDoc.data();
        const postId = pDoc.id;
        
        // Setup direct state mapping (comments are fetched dynamically or in a nested listener)
        postsList.push({
          id: data.id,
          type: data.type,
          author: {
            name: data.authorName,
            avatarUrl: data.authorAvatar,
            role: data.authorRole
          },
          time: data.time || 'Posted recently',
          content: data.content,
          title: data.title || '',
          attachments: data.attachments || [],
          comments: [] // populated by comments sub-listener
        });
      }
      
      onUpdate(postsList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Subscribes to comments within a specific post
 */
export function subscribeToComments(classId: string, postId: string, onUpdate: (comments: ClassroomComment[]) => void) {
  const path = `${CLASSES_COLLECTION}/${classId}/posts/${postId}/comments`;
  const commentsCollection = collection(db, path);
  
  return onSnapshot(
    commentsCollection,
    (snapshot) => {
      const comments: ClassroomComment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        comments.push({
          id: data.id,
          author: {
            name: data.authorName,
            avatarUrl: data.authorAvatar,
            initials: data.authorInitials
          },
          time: data.time,
          content: data.content
        });
      });
      onUpdate(comments);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Adds an announcement post to class stream
 */
export async function addPost(classId: string, post: Omit<Post, 'id' | 'comments'>) {
  const postId = `post-${Date.now()}`;
  const path = `${CLASSES_COLLECTION}/${classId}/posts/${postId}`;
  try {
    await setDoc(doc(db, `${CLASSES_COLLECTION}/${classId}/posts`, postId), {
      id: postId,
      type: post.type,
      authorName: post.author.name,
      authorAvatar: post.author.avatarUrl || '',
      authorRole: post.author.role,
      time: post.time || 'Just now',
      content: post.content,
      title: post.title || '',
      attachments: post.attachments || [],
      createdAt: new Date().toISOString()
    });
    return postId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Adds a comment inside an announcement stream post
 */
export async function addComment(classId: string, postId: string, comment: ClassroomComment) {
  const path = `${CLASSES_COLLECTION}/${classId}/posts/${postId}/comments/${comment.id}`;
  try {
    await setDoc(doc(db, `${CLASSES_COLLECTION}/${classId}/posts/${postId}/comments`, comment.id), {
      id: comment.id,
      authorName: comment.author.name,
      authorAvatar: comment.author.avatarUrl || '',
      authorInitials: comment.author.initials || '',
      time: comment.time || 'Just now',
      content: comment.content,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes to Classwork items
 */
export function subscribeToClasswork(classId: string, onUpdate: (topics: ClassworkTopic[]) => void) {
  const path = `${CLASSES_COLLECTION}/${classId}/classwork`;
  const classworkCollection = collection(db, path);
  
  return onSnapshot(
    classworkCollection,
    (snapshot) => {
      const items: ClassworkItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: data.id,
          topicId: data.topicId,
          type: data.type,
          title: data.title,
          date: data.date,
          dueDate: data.dueDate,
          size: data.size,
          contentType: data.contentType,
          status: data.status
        });
      });

      // Group items into topics. Standard topics are always provided as fallback groups!
      const topicsMap: Record<string, ClassworkTopic> = {
        'week-1': { id: 'week-1', title: 'Week 1: Introduction', items: [] },
        'assignments': { id: 'assignments', title: 'Assignments', items: [] },
        'resources': { id: 'resources', title: 'Resources', items: [] }
      };

      // Map topics from item structure
      items.forEach((item) => {
        const tId = item.topicId;
        if (!topicsMap[tId]) {
          // Format custom topic name elegantly
          const formattedTitle = tId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
          topicsMap[tId] = { id: tId, title: formattedTitle, items: [] };
        }
        topicsMap[tId].items.push(item);
      });

      onUpdate(Object.values(topicsMap));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Adds a new topic block or subwork item to Classwork
 */
export async function addClassworkItem(classId: string, item: ClassworkItem) {
  const path = `${CLASSES_COLLECTION}/${classId}/classwork/${item.id}`;
  try {
    await setDoc(doc(db, `${CLASSES_COLLECTION}/${classId}/classwork`, item.id), {
      id: item.id,
      topicId: item.topicId,
      type: item.type,
      title: item.title,
      date: item.date,
      dueDate: item.dueDate || '',
      size: item.size || '',
      contentType: item.contentType || '',
      status: item.status,
      createdAt: new Date().toISOString()
    });

    // Also update Classroom latestTask
    const classRef = doc(db, CLASSES_COLLECTION, classId);
    await updateDoc(classRef, {
      latestTask: `${item.type === 'material' ? 'Study' : 'Check'}: ${item.title}`
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes to students/teachers rosters (People)
 */
export function subscribeToPeople(classId: string, onUpdate: (people: Person[]) => void) {
  const path = `${CLASSES_COLLECTION}/${classId}/people`;
  const peopleCollection = collection(db, path);
  
  return onSnapshot(
    peopleCollection,
    (snapshot) => {
      const roster: Person[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        roster.push({
          id: data.id,
          name: data.name,
          avatarUrl: data.avatarUrl,
          role: data.role,
          email: data.email
        });
      });
      onUpdate(roster);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Adds / registers a person to a class roster
 */
export async function addPersonToRoster(classId: string, person: Person) {
  const path = `${CLASSES_COLLECTION}/${classId}/people/${person.id}`;
  try {
    await setDoc(doc(db, `${CLASSES_COLLECTION}/${classId}/people`, person.id), {
      id: person.id,
      name: person.name,
      avatarUrl: person.avatarUrl || '',
      role: person.role,
      email: person.email,
      invitedAt: new Date().toISOString()
    });

    // Update students count if student
    if (person.role === 'student') {
      const classRef = doc(db, CLASSES_COLLECTION, classId);
      const qSnapshot = await getDocs(collection(db, `${CLASSES_COLLECTION}/${classId}/people`));
      let currentStudents = 0;
      qSnapshot.forEach((doc) => {
        if (doc.data().role === 'student') currentStudents++;
      });
      
      await updateDoc(classRef, {
        studentsCount: currentStudents
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Creates/publishes a global lesson to the master repository (Admin Action)
 */
export async function createGlobalLesson(lesson: Omit<GlobalLesson, 'id' | 'createdAt'>): Promise<string> {
  const lessonId = `lesson-${Date.now()}`;
  const path = `lessons/${lessonId}`;
  try {
    await setDoc(doc(db, 'lessons', lessonId), {
      ...lesson,
      id: lessonId,
      createdAt: new Date().toISOString()
    });
    return lessonId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes in real-time to the global master lessons repository
 */
export function subscribeToGlobalLessons(onUpdate: (lessons: GlobalLesson[]) => void) {
  const colRef = collection(db, 'lessons');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const lessons: GlobalLesson[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        lessons.push({
          id: data.id,
          title: data.title,
          description: data.description || '',
          content: data.content || '',
          gradeLevel: data.gradeLevel || 'All Grades',
          status: data.status || 'published',
          createdBy: data.createdBy || '',
          createdAt: data.createdAt || ''
        });
      });
      onUpdate(lessons);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
    }
  );
}

/**
 * Assigns a global lesson to a specific Teacher (Admin Action)
 */
export async function assignLessonToTeacher(assignment: Omit<TeacherLessonAssignment, 'id' | 'assignedAt'>): Promise<string> {
  const assignmentId = `ta-${Date.now()}`;
  const path = `teacherLessons/${assignmentId}`;
  try {
    await setDoc(doc(db, 'teacherLessons', assignmentId), {
      ...assignment,
      id: assignmentId,
      assignedAt: new Date().toISOString()
    });
    return assignmentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes to lessons assigned to specific teachers
 */
export function subscribeToTeacherAssignments(onUpdate: (assignments: TeacherLessonAssignment[]) => void) {
  const colRef = collection(db, 'teacherLessons');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const assignments: TeacherLessonAssignment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        assignments.push({
          id: data.id,
          teacherId: data.teacherId,
          teacherEmail: data.teacherEmail,
          teacherName: data.teacherName,
          lessonId: data.lessonId,
          assignedBy: data.assignedBy,
          assignedAt: data.assignedAt
        });
      });
      onUpdate(assignments);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'teacherLessons');
    }
  );
}

/**
 * Assigns / publishes a global lesson to a specific Classroom (Teacher Action)
 */
export async function assignLessonToClassroom(classId: string, lesson: Omit<ClassroomLesson, 'id' | 'assignedAt' | 'status'>): Promise<void> {
  const classroomLessonId = `cl-${lesson.lessonId}-${Date.now().toString().slice(-4)}`;
  const path = `classes/${classId}/lessons/${classroomLessonId}`;
  try {
    await setDoc(doc(db, `classes/${classId}/lessons`, classroomLessonId), {
      ...lesson,
      id: classroomLessonId,
      assignedAt: new Date().toISOString(),
      status: 'assigned'
    });

    // Also post it inside Classwork so students are notified elegantly
    const classworkItemId = `cw-lesson-${lesson.lessonId}-${Date.now().toString().slice(-4)}`;
    await setDoc(doc(db, `classes/${classId}/classwork`, classworkItemId), {
      id: classworkItemId,
      topicId: 'assignments',
      type: 'assignment',
      title: `[Lesson] ${lesson.title}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      dueDate: 'No due date',
      size: 'Course Lesson',
      contentType: 'Interactive Lesson',
      status: 'published',
      createdAt: new Date().toISOString()
    });

    // Post to announcements stream as well
    const announcementId = `post-lesson-${lesson.lessonId}-${Date.now().toString().slice(-4)}`;
    await setDoc(doc(db, `classes/${classId}/posts`, announcementId), {
      id: announcementId,
      type: 'announcement',
      authorName: lesson.assignedBy,
      authorAvatar: '',
      authorRole: 'teacher',
      time: 'Just now',
      content: `I've assigned a new interactive lesson: "${lesson.title}". Reach out under Classwork or click on the lessons tab to complete it!`,
      title: `${lesson.assignedBy} assigned a new interactive template`,
      attachments: [],
      createdAt: new Date().toISOString()
    });

    // Update Classroom latestTask
    const classRef = doc(db, CLASSES_COLLECTION, classId);
    await updateDoc(classRef, {
      latestTask: `Lesson: ${lesson.title}`
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes to lessons distributed inside a specific Classroom
 */
export function subscribeToClassroomLessons(classId: string, onUpdate: (lessons: ClassroomLesson[]) => void) {
  const path = `classes/${classId}/lessons`;
  const lessonsCollection = collection(db, path);
  
  return onSnapshot(
    lessonsCollection,
    (snapshot) => {
      const lessons: ClassroomLesson[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        lessons.push({
          id: data.id,
          lessonId: data.lessonId,
          title: data.title,
          description: data.description || '',
          content: data.content || '',
          gradeLevel: data.gradeLevel || 'All Grades',
          assignedBy: data.assignedBy || '',
          assignedAt: data.assignedAt || '',
          status: data.status || 'assigned'
        });
      });
      onUpdate(lessons);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Submits or saves student interaction work on a distributed classroom lesson (Student Action)
 */
export async function saveStudentInteraction(
  classId: string, 
  lessonId: string, 
  studentId: string, 
  interaction: StudentLessonInteraction
): Promise<void> {
  const path = `classes/${classId}/lessons/${lessonId}/interactions/${studentId}`;
  try {
    await setDoc(doc(db, `classes/${classId}/lessons/${lessonId}/interactions`, studentId), {
      ...interaction,
      id: studentId,
      completedAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

/**
 * Subscribes in real-time to student deliverables under a specific classroom lesson
 */
export function subscribeToStudentInteractions(
  classId: string, 
  lessonId: string, 
  onUpdate: (interactions: StudentLessonInteraction[]) => void
) {
  const path = `classes/${classId}/lessons/${lessonId}/interactions`;
  const interactionsCollection = collection(db, path);
  
  return onSnapshot(
    interactionsCollection,
    (snapshot) => {
      const interactions: StudentLessonInteraction[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        interactions.push({
          id: data.id,
          studentId: data.studentId,
          studentName: data.studentName,
          studentEmail: data.studentEmail,
          response: data.response || '',
          completedAt: data.completedAt || '',
          status: data.status || 'submitted',
          score: data.score,
          feedback: data.feedback || ''
        });
      });
      onUpdate(interactions);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

