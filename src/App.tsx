import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Laptop, 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon, 
  Archive as ArchiveIcon,
  HelpCircle,
  Sparkles,
  RefreshCw,
  PlusCircle,
  Code2,
  ChevronRight
} from 'lucide-react';

// Imports of custom modular sub-components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomeDashboard from './components/HomeDashboard';
import CourseStream from './components/CourseStream';
import CourseClasswork from './components/CourseClasswork';
import CoursePeople from './components/CoursePeople';
import LessonsHub from './components/LessonsHub';

// Firebase core & auth context imports
import { useAuth } from './context/AuthContext';
import { 
  createClassroom, 
  addPost, 
  addComment, 
  addClassworkItem, 
  addPersonToRoster, 
  seedDatabaseIfEmpty, 
  subscribeToClasses, 
  subscribeToPosts, 
  subscribeToComments, 
  subscribeToClasswork, 
  subscribeToPeople,
  testFirestoreConnection
} from './lib/firestoreService';

// Initial mocks
import { 
  CURRENT_USER, 
  INITIAL_CLASSES, 
  INITIAL_STREAM_POSTS, 
  INITIAL_CLASSWORK, 
  INITIAL_PEOPLE 
} from './data';
import { ClassItem, Post, ClassworkTopic, ClassworkItem, Person, ClassroomComment } from './types';

export default function App() {
  const { user, profile, loading, loginWithGoogle, loginAnonymously, logout, isSigningIn, authError, clearAuthError } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Navigation states: 'home' | 'calendar' | 'settings' | 'archived' | [classId]
  const [currentView, setCurrentView] = useState<string>('home');
  
  // Sub-tabs within a class stream: 'stream' | 'classwork' | 'people'
  const [activeCourseTab, setActiveCourseTab] = useState<'stream' | 'classwork' | 'people'>('stream');
  
  // Class creation modal state
  const [isCreateClassOpen, setIsCreateClassOpen] = useState(false);

  // Core reactive lists synchronized with Firestore
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [posts, setPosts] = useState<Record<string, Post[]>>({});
  const [classwork, setClasswork] = useState<Record<string, ClassworkTopic[]>>({});
  const [people, setPeople] = useState<Record<string, Person[]>>({});

  const [commentSubscriptions, setCommentSubscriptions] = useState<Record<string, () => void>>({});

  // 1. Connection & Seeding lifecycle
  useEffect(() => {
    if (user) {
      testFirestoreConnection();
      
      // Seed default template classes if the user's Firestore database is currently empty!
      // This bridges the gap between starting fresh and getting a beautiful, pre-populated Classroom dashboard.
      seedDatabaseIfEmpty(user.uid);

      // Subscribe to real-time classes list from firestore
      const unsubscribeClasses = subscribeToClasses((loadedClasses) => {
        setClasses(loadedClasses);
      });

      return () => {
        unsubscribeClasses();
      };
    }
  }, [user]);

  // 2. Real-time active course sub-resource listeners
  const selectedClass = classes.find(c => c.id === currentView);

  useEffect(() => {
    if (user && selectedClass) {
      const classId = selectedClass.id;

      // Subscribe to posts stream
      const unsubscribePosts = subscribeToPosts(classId, (loadedPosts) => {
        setPosts(prev => ({ ...prev, [classId]: loadedPosts }));
      });

      // Subscribe to classwork topics & items
      const unsubscribeClasswork = subscribeToClasswork(classId, (loadedTopics) => {
        setClasswork(prev => ({ ...prev, [classId]: loadedTopics }));
      });

      // Subscribe to roster list
      const unsubscribePeople = subscribeToPeople(classId, (loadedPeople) => {
        setPeople(prev => ({ ...prev, [classId]: loadedPeople }));
      });

      return () => {
        unsubscribePosts();
        unsubscribeClasswork();
        unsubscribePeople();
      };
    }
  }, [user, currentView, selectedClass?.id]);

  // 3. Dynamic subcollection subscription logic for post comments
  useEffect(() => {
    if (user && selectedClass && posts[selectedClass.id]) {
      const classId = selectedClass.id;
      const activePosts = posts[classId] || [];
      const newCommentUnsubs: Record<string, () => void> = {};

      activePosts.forEach(post => {
        // If we don't have a listener already running for this post
        if (!commentSubscriptions[post.id]) {
          const unsub = subscribeToComments(classId, post.id, (loadedComments) => {
            setPosts(prev => {
              const currentCoursePosts = prev[classId] || [];
              const updated = currentCoursePosts.map(p => {
                if (p.id === post.id) {
                  return { ...p, comments: loadedComments };
                }
                return p;
              });
              return { ...prev, [classId]: updated };
            });
          });
          newCommentUnsubs[post.id] = unsub;
        } else {
          // Carry forward existing sub
          newCommentUnsubs[post.id] = commentSubscriptions[post.id];
        }
      });

      // Clean up orphaned comment listeners whose posts are no longer rendered
      Object.keys(commentSubscriptions).forEach(pId => {
        if (!activePosts.some(p => p.id === pId)) {
          if (commentSubscriptions[pId]) {
            commentSubscriptions[pId]();
          }
        }
      });

      setCommentSubscriptions(newCommentUnsubs);
    }
  }, [posts, selectedClass?.id, user]);

  // Handle creating a new Class card directly in Firestore!
  const handleCreateClass = async (newCls: Omit<ClassItem, 'id' | 'studentsCount'>) => {
    if (!user) return;
    try {
      const newId = await createClassroom(newCls, user.uid);
      // Switch view immediately
      setCurrentView(newId);
      setActiveCourseTab('stream');
    } catch (e) {
      console.error("Failed to create class:", e);
    }
  };

  // Handle adding an announcement post in class Stream in Firestore!
  const handleAddNewPost = async (courseId: string, content: string) => {
    if (!user || !profile) return;
    try {
      const newPost: Omit<Post, 'id' | 'comments'> = {
        type: 'announcement',
        author: {
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          role: 'teacher'
        },
        time: 'Just now',
        content: content
      };
      await addPost(courseId, newPost);
    } catch (e) {
      console.error("Failed to add post:", e);
    }
  };

  // Handle commenting on stream posts inside Firestore!
  const handleAddComment = async (courseId: string, postId: string, commentContent: string) => {
    if (!user || !profile) return;
    try {
      const newComment: ClassroomComment = {
        id: `comment-${Date.now()}`,
        author: {
          name: profile.name,
          avatarUrl: profile.avatarUrl
        },
        time: 'Just now',
        content: commentContent
      };
      await addComment(courseId, postId, newComment);
    } catch (e) {
      console.error("Failed to add comment:", e);
    }
  };

  // Handle creating a classwork lesson/assignment inside Firestore!
  const handleAddClassworkItem = async (courseId: string, topicId: string, item: Omit<ClassworkItem, 'id' | 'date'>) => {
    if (!user) return;
    try {
      const newItem: ClassworkItem = {
        ...item,
        id: `cw-item-${Date.now()}`,
        date: 'Posted Just now'
      };
      await addClassworkItem(courseId, newItem);
    } catch (e) {
      console.error("Failed to add classwork item:", e);
    }
  };

  // Handle adding a course topic section inside Firestore!
  const handleAddTopic = async (courseId: string, title: string) => {
    if (!user) return;
    try {
      const topicId = title.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);
      const draftItem: ClassworkItem = {
        id: `cw-topic-seed-${Date.now()}`,
        topicId: topicId,
        type: 'draft',
        title: `Topic Seed: ${title}`,
        date: 'Topic created',
        status: 'draft'
      };
      await addClassworkItem(courseId, draftItem);
    } catch (e) {
      console.error("Failed to create topic block:", e);
    }
  };

  // Handle inviting a Person to class in Firestore roster!
  const handleInvitePerson = async (courseId: string, name: string, email: string, role: 'teacher' | 'student') => {
    if (!user) return;
    try {
      const newPerson: Person = {
        id: `person-${Date.now()}`,
        name: name,
        email: email,
        role: role
      };
      await addPersonToRoster(courseId, newPerson);
    } catch (e) {
      console.error("Failed to invite person:", e);
    }
  };

  // Reset Demo to fresh state
  const handleResetDemo = () => {
    if (confirm("Reset simulator database back to fresh defaults?")) {
      logout();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-semibold text-gray-500">Connecting to Google Classroom...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between text-[#191c1d] relative overflow-hidden font-sans">
        {/* Top Header Placeholder */}
        <header className="bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between w-full z-50">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1 rounded-lg">
              <Laptop className="w-5 h-5" />
            </div>
            <span className="font-semibold text-xl tracking-tight text-gray-800">Classroom</span>
          </div>
          <span className="text-xs bg-blue-50 text-blue-600 border border-blue-200 font-bold px-2.5 py-1 rounded-full uppercase">
            Firestore Connected
          </span>
        </header>

        {/* Action center */}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full shadow-lg text-center relative overflow-hidden">
            <div className="bg-blue-50 text-blue-600 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6 border border-blue-100">
              <Laptop className="w-8 h-8" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight mb-2">
              Classroom Hub
            </h1>
            <p className="text-xs text-gray-400 leading-relaxed mb-8">
              Sign in with your Google account to access your courses, share announcements, hand out assignments, and collaborate dynamically on Firestore!
            </p>

            {authError && (
              <div id="auth-error-banner" className="text-left bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 mb-6 text-xs flex flex-col gap-2 relative">
                <div className="font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span>Sign In Action Warning</span>
                </div>
                <p className="text-gray-600 font-normal leading-normal">{authError}</p>
                <div className="bg-blue-50 border border-blue-100 text-blue-800 rounded-lg p-2.5 mt-1 font-normal leading-normal">
                  <strong className="font-semibold text-blue-900 block mb-0.5">Note for preview:</strong>
                  If popups are blocked inside this iframe, click the <strong className="text-blue-900 border-b border-blue-300">"Open in New Tab"</strong> button in the top-right corner of AI Studio to sign in successfully!
                </div>
                <button 
                  onClick={clearAuthError}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-sm font-bold px-1.5 cursor-pointer"
                  title="Clear Warning"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            )}

            <button
              onClick={loginWithGoogle}
              disabled={isSigningIn}
              className={`w-full text-white font-semibold text-sm py-3 px-6 rounded-xl shadow-md transition-all flex items-center justify-center gap-3 active:scale-[0.98] ${
                isSigningIn 
                  ? 'bg-blue-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
              }`}
            >
              {isSigningIn ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
                  Authenticating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 5.92 1 12s4.92 11 11.24 11c6.59 0 11-4.64 11-11.19 0-.756-.08-1.332-.178-1.815H12.24z"/>
                  </svg>
                  Sign in with Google
                </>
              )}
            </button>

            <div className="flex items-center gap-3 my-6">
              <div className="h-px bg-gray-200 flex-1"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">or fast fallback access</span>
              <div className="h-px bg-gray-200 flex-1"></div>
            </div>

            <div className="space-y-3.5 text-left bg-gray-50 border border-gray-150 rounded-2xl p-4.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900 border-b border-gray-200/60 pb-2 mb-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Sandbox Demo Credentials</span>
              </div>
              <p className="text-[10px] text-gray-500 leading-normal mb-1">
                If popups are disabled or blocked in the system preview, click a button below to launch a robust Firestore-linked anonymous session immediately:
              </p>

              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => loginAnonymously('Sarah Jenkins', 'sarah.jenkins@classroom.edu')}
                  disabled={isSigningIn}
                  className="w-full bg-white hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 text-gray-700 hover:text-emerald-900 transition-colors py-2 px-3.5 rounded-xl font-bold text-xs text-left flex items-center justify-between cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Educator Mode
                    </span>
                    <span className="text-[9px] text-gray-400 font-normal">Sarah Jenkins (sarah.jenkins@classroom.edu)</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <button
                  onClick={() => loginAnonymously('Alex Rivera', 'alex.rivera@classroom.edu')}
                  disabled={isSigningIn}
                  className="w-full bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-900 transition-colors py-2 px-3.5 rounded-xl font-bold text-xs text-left flex items-center justify-between cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      Student Mode
                    </span>
                    <span className="text-[9px] text-gray-400 font-normal">Alex Rivera (alex.rivera@classroom.edu)</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <button
                  onClick={() => loginAnonymously('System Registrar (Admin)', 'registrar@classroom.edu')}
                  disabled={isSigningIn}
                  className="w-full bg-white hover:bg-purple-50 border border-gray-200 hover:border-purple-300 text-gray-700 hover:text-purple-900 transition-colors py-2 px-3.5 rounded-xl font-bold text-xs text-left flex items-center justify-between cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                      Administrator Mode
                    </span>
                    <span className="text-[9px] text-gray-400 font-normal">System Registrar (registrar@classroom.edu)</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="h-14 border-t border-gray-100 bg-white px-6 flex items-center justify-between text-[10px] text-gray-400 font-medium">
          <span>Google AI Studio Environment • Firestore Live</span>
          <span className="uppercase text-emerald-600 tracking-wider font-bold">Spark DB Enabled</span>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col text-[#191c1d] overflow-x-hidden antialiased">
      {/* Header Bar */}
      <Header
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onNavigateHome={() => setCurrentView('home')}
        onOpenCreateClass={() => setIsCreateClassOpen(true)}
        onSignOut={logout}
        currentUser={profile || CURRENT_USER}
      />


      {/* Main Container */}
      <div className="flex flex-1 pt-16">
        
        {/* Navigation Sidebar Drawer */}
        <Sidebar
          isOpen={sidebarOpen}
          activeTab={currentView}
          classes={classes}
          onNavigate={(target) => {
            setCurrentView(target);
            if (target !== 'home' && target !== 'calendar' && target !== 'settings' && target !== 'archived') {
              setActiveCourseTab('stream'); // Reset subtab inside class
            }
          }}
        />

        {/* Content Canvas Area */}
        <main 
          className={`flex-1 min-h-screen pb-16 px-4 md:px-8 transition-all duration-300 ${
            sidebarOpen ? 'md:ml-64' : 'ml-0'
          }`}
        >
          {/* Top navigation path indicators for Class Views */}
          {selectedClass && (
            <div className="pt-4 pb-2 max-w-[1024px] mx-auto flex items-center justify-between">
              <button
                onClick={() => setCurrentView('home')}
                className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-blue-600 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Courses
              </button>

              {/* Reset simulator helper utility on header margin */}
              <button 
                onClick={handleResetDemo}
                className="text-[10px] font-bold text-gray-400 hover:text-red-500 flex items-center gap-1 hover:bg-red-50 py-1 px-2.5 rounded-lg transition-colors cursor-pointer"
                title="Reset local storage"
              >
                <RefreshCw className="w-3 h-3" />
                Reset database
              </button>
            </div>
          )}

          {/* Sub-navigation tabs within Course context (Stream, Classwork, People) */}
          {selectedClass && (
            <div className="max-w-[1024px] mx-auto border-b border-gray-200 sticky top-16 bg-[#F8F9FA]/90 backdrop-blur-md z-30 pt-1">
              <nav className="flex justify-center space-x-12 h-12 items-center">
                {[
                  { id: 'stream', label: 'Stream' },
                  { id: 'classwork', label: 'Classwork' },
                  { id: 'people', label: 'People' }
                ].map((tb) => (
                  <button
                    key={tb.id}
                    onClick={() => setActiveCourseTab(tb.id as any)}
                    className={`h-full font-semibold text-sm transition-all relative px-3 cursor-pointer ${
                      activeCourseTab === tb.id
                        ? 'text-blue-600'
                        : 'text-gray-500 hover:text-blue-600'
                    }`}
                  >
                    <span>{tb.label}</span>
                    {activeCourseTab === tb.id && (
                      <motion.div 
                        layoutId="activeSubTabUnderline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                      />
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {/* Core Page Router Content wrapper */}
          <div className="pt-6">
            <AnimatePresence mode="wait">
              {/* VIEW 1: Home Dashboard Grid of courses */}
              {currentView === 'home' && (
                <motion.div
                  key="home-dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {/* Dashboard header card with quick info */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden shadow-2xs">
                    <div className="space-y-1 relative z-10">
                      <h2 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
                        Classroom Dashboard
                        <Sparkles className="w-5 h-5 text-yellow-500 fill-yellow-200 animate-pulse" />
                      </h2>
                      <p className="text-xs text-gray-500 leading-normal max-w-xl">
                        A pixel-perfect, highly-responsive Google Classroom simulation built with React and Tailwind CSS. Create new courses, share announcements, simulate assignments, customize themes and manage rosters!
                      </p>
                    </div>
                    
                    <div className="flex gap-2.5 shrink-0 relative z-10">
                      <button
                        onClick={() => setIsCreateClassOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-2xs cursor-pointer transition-all flex items-center gap-1.5"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Add Course
                      </button>
                      <button
                        onClick={handleResetDemo}
                        className="border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer transition-colors"
                      >
                        Reset Demo
                      </button>
                    </div>
                  </div>

                  <HomeDashboard
                    classes={classes}
                    onSelectClass={(id) => {
                      setCurrentView(id);
                      setActiveCourseTab('stream');
                    }}
                    onCreateClass={handleCreateClass}
                    isCreateClassOpen={isCreateClassOpen}
                    onCloseCreateClass={() => setIsCreateClassOpen(!isCreateClassOpen)}
                  />
                </motion.div>
              )}

              {/* VIEW 2: Course Detailed Streams & tab sections */}
              {selectedClass && activeCourseTab === 'stream' && (
                <motion.div
                  key={`${selectedClass.id}-stream`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-[1024px] mx-auto"
                >
                  <CourseStream
                    selectedClass={selectedClass}
                    posts={posts[selectedClass.id] || []}
                    onAddPost={(content) => handleAddNewPost(selectedClass.id, content)}
                    onAddComment={(postId, commentContent) => handleAddComment(selectedClass.id, postId, commentContent)}
                  />
                </motion.div>
              )}

              {/* VIEW 3: Course Classwork page structure */}
              {selectedClass && activeCourseTab === 'classwork' && (
                <motion.div
                  key={`${selectedClass.id}-classwork`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-[1024px] mx-auto animate-in fade-in"
                >
                  <CourseClasswork
                    selectedClass={selectedClass}
                    topics={classwork[selectedClass.id] || []}
                    onAddClassworkItem={(topicId, item) => handleAddClassworkItem(selectedClass.id, topicId, item)}
                    onAddTopic={(title) => handleAddTopic(selectedClass.id, title)}
                  />
                </motion.div>
              )}

              {/* VIEW 4: Course People/Students list  */}
              {selectedClass && activeCourseTab === 'people' && (
                <motion.div
                  key={`${selectedClass.id}-people`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-[1024px] mx-auto animate-in fade-in"
                >
                  <CoursePeople
                    selectedClass={selectedClass}
                    people={people[selectedClass.id] || []}
                    onInvitePerson={(name, email, role) => handleInvitePerson(selectedClass.id, name, email, role)}
                  />
                </motion.div>
              )}

              {/* VIEW 5: Calendar Simulator */}
              {currentView === 'calendar' && (
                <motion.div
                  key="calendar-view"
                  className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center"
                >
                  <CalendarIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="font-bold text-xl text-gray-800">Academic Schedule Calendar</h2>
                  <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                    A consolidated overview of upcoming homework submissions, midterm exams, slide reviews, and presentation deliverables.
                  </p>
                  
                  <div className="grid grid-cols-7 gap-2 mt-8 max-w-sm mx-auto p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, dIdx) => (
                      <div key={`${day}-${dIdx}`} className="text-xs font-bold text-gray-400 py-1">{day}</div>
                    ))}
                    {Array.from({ length: 30 }).map((_, dIdx) => {
                      const dayNumber = dIdx + 1;
                      const hasEvent = dayNumber === 12 || dayNumber === 25;
                      return (
                        <div 
                          key={`day-${dayNumber}`} 
                          className={`text-xs py-2.5 rounded-lg font-semibold flex flex-col items-center justify-center relative cursor-pointer ${
                            hasEvent ? 'bg-blue-600 text-white shadow-2xs' : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <span>{dayNumber}</span>
                          {hasEvent && <span className="absolute bottom-1 w-1 h-1 bg-white rounded-full" />}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-3 font-semibold">
                    * Event dates reflect deadlines set inside your classroom streams.
                  </p>
                </motion.div>
              )}

              {/* VIEW 6: Settings panel */}
              {currentView === 'settings' && (
                <motion.div
                  key="settings-view"
                  className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-6"
                >
                  <SettingsIcon className="w-10 h-10 text-emerald-600 mb-3" />
                  <h2 className="font-bold text-lg text-gray-800">Classroom Config & Permissions</h2>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Adjust email notification frequencies, toggle class invitation codes, manage active student limits, and configure developer mode metrics.
                  </p>

                  <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-gray-800">Instant Email Notifications</p>
                        <p className="text-[10px] text-gray-400">Receive alert digests for student comment posts</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4 text-emerald-600 rounded cursor-pointer" />
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-gray-800">Dynamic UI Theme Mode</p>
                        <p className="text-[10px] text-gray-400">Match visual aesthetics directly to student courses</p>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase">Enabled</span>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-gray-800">Auto-save State engine</p>
                        <p className="text-[10px] text-gray-400">Saves listings in local browser metadata</p>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase">active</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* VIEW 7: Archived Classes */}
              {currentView === 'archived' && (
                <motion.div
                  key="archived-view"
                  className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center"
                >
                  <ArchiveIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="font-bold text-sm text-gray-800">No archived courses found</p>
                  <p className="text-xs text-gray-400 mt-1">Archived listings can read-only historical syllabus archives.</p>
                </motion.div>
              )}

              {/* VIEW 8: Lesson Distribution Hub */}
              {currentView === 'lessons' && (
                <motion.div
                  key="lessons-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <LessonsHub 
                    classes={classes}
                    currentUser={{
                      ...(profile || CURRENT_USER),
                      uid: user?.uid || 'stub-user-id'
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
