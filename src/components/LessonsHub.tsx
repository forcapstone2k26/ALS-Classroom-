import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Plus, 
  Send, 
  CheckCircle, 
  GraduationCap, 
  UserCheck, 
  ShieldCheck, 
  AlertCircle,
  Share2,
  Calendar,
  Layers,
  Sparkles,
  FileText,
  User,
  Clock,
  ChevronRight,
  ClipboardList,
  Edit3
} from 'lucide-react';
import { 
  GlobalLesson, 
  TeacherLessonAssignment, 
  ClassroomLesson, 
  StudentLessonInteraction,
  ClassItem,
  UserProfile
} from '../types';
import { 
  createGlobalLesson, 
  subscribeToGlobalLessons, 
  assignLessonToTeacher, 
  subscribeToTeacherAssignments,
  assignLessonToClassroom,
  subscribeToClassroomLessons,
  saveStudentInteraction,
  subscribeToStudentInteractions
} from '../lib/firestoreService';

interface LessonsHubProps {
  classes: ClassItem[];
  currentUser: UserProfile & { uid?: string };
}

export default function LessonsHub({ classes, currentUser }: LessonsHubProps) {
  // Simulator active role: 'admin' | 'teacher' | 'student'
  const [activeRole, setActiveRole] = useState<'admin' | 'teacher' | 'student'>('admin');
  
  // Real-time data states
  const [globalLessons, setGlobalLessons] = useState<GlobalLesson[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<TeacherLessonAssignment[]>([]);
  
  // Classroom selected list for Teacher / Student workspace view
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [classroomLessons, setClassroomLessons] = useState<ClassroomLesson[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [studentInteractions, setStudentInteractions] = useState<StudentLessonInteraction[]>([]);

  // Form states
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonGrade, setNewLessonGrade] = useState('Grade 10');
  const [newLessonDesc, setNewLessonDesc] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Assigning lesson to teacher modal states
  const [isAssigningTeacher, setIsAssigningTeacher] = useState(false);
  const [assignTargetLesson, setAssignTargetLesson] = useState<GlobalLesson | null>(null);
  const [selectedTeacherEmail, setSelectedTeacherEmail] = useState('sarah.jenkins@classroom.edu');
  const [selectedTeacherName, setSelectedTeacherName] = useState('Sarah Jenkins');

  // Teacher assigning to class states
  const [isPublishingToClass, setIsPublishingToClass] = useState(false);
  const [publishingTargetLesson, setPublishingTargetLesson] = useState<GlobalLesson | null>(null);
  const [targetClassroomId, setTargetClassroomId] = useState('');

  // Student answer state
  const [studentResponse, setStudentResponse] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);

  // Teacher feedback scoring states
  const [gradingStudentId, setGradingStudentId] = useState<string>('');
  const [gradeScore, setGradeScore] = useState<number>(90);
  const [gradeFeedback, setGradeFeedback] = useState('');

  // 1. Fetch Global Lessons & Assignments real-time
  useEffect(() => {
    const unsubLessons = subscribeToGlobalLessons((lessons) => {
      setGlobalLessons(lessons);
    });

    const unsubAssignments = subscribeToTeacherAssignments((assignments) => {
      setTeacherAssignments(assignments);
    });

    return () => {
      unsubLessons();
      unsubAssignments();
    };
  }, []);

  // Set default class selections
  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes]);

  // 2. Fetch classroom lessons when a class is selected
  useEffect(() => {
    if (selectedClassId) {
      const unsubClassLessons = subscribeToClassroomLessons(selectedClassId, (lessons) => {
        setClassroomLessons(lessons);
        if (lessons.length > 0) {
          setSelectedLessonId(lessons[0].id);
        } else {
          setSelectedLessonId('');
        }
      });
      return () => unsubClassLessons();
    }
  }, [selectedClassId]);

  // 3. Fetch student responses when a lesson in classroom is selected
  useEffect(() => {
    if (selectedClassId && selectedLessonId) {
      const unsubInteractions = subscribeToStudentInteractions(selectedClassId, selectedLessonId, (interactions) => {
        setStudentInteractions(interactions);
      });
      return () => unsubInteractions();
    } else {
      setStudentInteractions([]);
    }
  }, [selectedClassId, selectedLessonId]);

  // Handle Admin Creating Global Lesson
  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim() || !newLessonContent.trim()) {
      setErrorMsg('Title and Interactive Content are required.');
      return;
    }

    try {
      setErrorMsg('');
      const lessonFields = {
        title: newLessonTitle.trim(),
        description: newLessonDesc.trim(),
        content: newLessonContent.trim(),
        gradeLevel: newLessonGrade,
        status: 'published' as const,
        createdBy: currentUser.uid || 'admin-sim'
      };

      await createGlobalLesson(lessonFields);
      setSuccessMsg(`"${newLessonTitle}" published to Global Repository successfully!`);
      
      // Reset form
      setNewLessonTitle('');
      setNewLessonDesc('');
      setNewLessonContent('');
      setIsCreatingLesson(false);

      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Failed to publish global lesson: Missing or insufficient permissions.');
    }
  };

  // Handle Admin Assigning Lesson to a Teacher
  const handleAssignToTeacher = async () => {
    if (!assignTargetLesson) return;
    try {
      const payload = {
        teacherId: selectedTeacherEmail.replace(/[^a-zA-Z0-9]/g, '_'),
        teacherEmail: selectedTeacherEmail,
        teacherName: selectedTeacherName,
        lessonId: assignTargetLesson.id,
        assignedBy: currentUser.name || 'Admin'
      };

      await assignLessonToTeacher(payload);
      setSuccessMsg(`Assigned "${assignTargetLesson.title}" to ${selectedTeacherName} successfully!`);
      setIsAssigningTeacher(false);
      setAssignTargetLesson(null);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Error assigning to teacher, verify permissions.');
    }
  };

  // Handle Teacher Publishing an assigned Lesson down to a Classroom
  const handlePublishToClassroom = async () => {
    if (!publishingTargetLesson || !targetClassroomId) return;
    const targetRoom = classes.find(c => c.id === targetClassroomId);
    if (!targetRoom) return;

    try {
      const lessonPayload = {
        lessonId: publishingTargetLesson.id,
        title: publishingTargetLesson.title,
        description: publishingTargetLesson.description,
        content: publishingTargetLesson.content,
        gradeLevel: publishingTargetLesson.gradeLevel,
        assignedBy: currentUser.name || 'Teacher'
      };

      await assignLessonToClassroom(targetClassroomId, lessonPayload);
      setSuccessMsg(`Lesson "${publishingTargetLesson.title}" successfully assigned to classroom ${targetRoom.name}!`);
      setIsPublishingToClass(false);
      setPublishingTargetLesson(null);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Error assigning lesson to your classroom.');
    }
  };

  // Handle Student Submitting Their Response
  const handleStudentSubmit = async () => {
    if (!selectedClassId || !selectedLessonId) return;
    const activeLesson = classroomLessons.find(l => l.id === selectedLessonId);
    if (!activeLesson) return;

    setSubmittingResponse(true);
    try {
      const interactionPayload: StudentLessonInteraction = {
        id: currentUser.uid || 'stub-student-id',
        studentId: currentUser.uid || 'stub-student-id',
        studentName: currentUser.name || 'Anonymous Student',
        studentEmail: currentUser.email || 'student@classroom.edu',
        response: studentResponse,
        completedAt: new Date().toISOString(),
        status: 'submitted'
      };

      await saveStudentInteraction(selectedClassId, selectedLessonId, currentUser.uid || 'stub-student-id', interactionPayload);
      setSuccessMsg("Your interactive lesson deliverable has been submitted successfully!");
      setStudentResponse('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Error submitting assignment response.');
    } finally {
      setSubmittingResponse(false);
    }
  };

  // Handle Teacher Grading Student
  const handleGradeSubmit = async () => {
    if (!selectedClassId || !selectedLessonId || !gradingStudentId) return;
    const studentInteraction = studentInteractions.find(i => i.studentId === gradingStudentId);
    if (!studentInteraction) return;

    try {
      const updatedPayload: StudentLessonInteraction = {
        ...studentInteraction,
        status: 'graded',
        score: Number(gradeScore),
        feedback: gradeFeedback
      };

      await saveStudentInteraction(selectedClassId, selectedLessonId, gradingStudentId, updatedPayload);
      setSuccessMsg(`Successfully graded ${studentInteraction.studentName}!`);
      setGradingStudentId('');
      setGradeFeedback('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      console.error(e);
      setErrorMsg('Error grading submission.');
    }
  };

  // List of teachers for Admin dropdown simulation
  const TEACHER_ROSTER_MOCK = [
    { name: 'Sarah Jenkins', email: 'sarah.jenkins@classroom.edu' },
    { name: 'Dr. Alan Turing', email: 'alan.turing@classroom.edu' },
    { name: 'Marcus Aurelius', email: 'marcus.aurelius@classroom.edu' },
    { name: 'Marie Curie', email: 'marie.curie@classroom.edu' },
    { name: 'Leonardo V.', email: 'leonardo.v@classroom.edu' }
  ];

  // Grade list options
  const GRADE_LEVELS = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'Higher Education'];

  // Subsections for specific class selections
  const currentClassroom = classes.find(c => c.id === selectedClassId);
  const currentSelectedLesson = classroomLessons.find(l => l.id === selectedLessonId);
  const studentOwnInteraction = studentInteractions.find(i => i.studentId === (currentUser.uid || ''));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* 1. Header Banner & Segmented Role Toggler */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10 blur-xl">
          <BookOpen className="w-96 h-96" />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-400/30 text-white border border-emerald-300/35 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                Lesson Distribution Center
              </span>
              <Sparkles className="w-4 h-4 text-emerald-200 fill-emerald-200/50 animate-pulse" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Aesthetic Lesson Hub
            </h1>
            <p className="text-xs text-emerald-100 max-w-xl">
              An elegant permission-based master lesson distribution engine. Ensure curriculum parity across Sections and Grades in real-time.
            </p>
          </div>

          {/* Segmented Control for Role Switching */}
          <div className="bg-[#022C22]/40 rounded-xl p-1.5 border border-white/10 flex items-center gap-1">
            {[
              { id: 'admin', label: 'Admin', icon: ShieldCheck },
              { id: 'teacher', label: 'Teacher', icon: GraduationCap },
              { id: 'student', label: 'Student', icon: User }
            ].map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  onClick={() => {
                    setActiveRole(role.id as any);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`flex items-center gap-1.5 py-2 px-4 rounded-lg font-bold text-xs transition duration-200 cursor-pointer ${
                    activeRole === role.id 
                      ? 'bg-white text-teal-900 shadow-2xs scale-[1.02]' 
                      : 'text-emerald-100 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Real-time Alerts */}
      <AnimatePresence mode="wait">
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex items-center gap-2 text-xs font-semibold"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-center gap-2 text-xs font-semibold"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main Workspaces */}
      <div className="grid grid-cols-1 gap-6">

        {/* ================= ADMIN ROLE VIEW ================= */}
        {activeRole === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Master Library List */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <div>
                  <h2 className="font-bold text-base text-gray-800 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-teal-600" />
                    Global Lesson Repository
                  </h2>
                  <p className="text-[10px] text-gray-400">Centrally curated master syllabus templates</p>
                </div>

                <button
                  onClick={() => setIsCreatingLesson(!isCreatingLesson)}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Lesson
                </button>
              </div>

              {/* Creating Lesson Subform Drawer Trigger */}
              {isCreatingLesson && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateLesson}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3"
                >
                  <div className="text-xs font-bold text-gray-700 border-b pb-1">Publish Global Lesson Draft</div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Lesson Title</label>
                      <input 
                        type="text" 
                        value={newLessonTitle} 
                        onChange={e => setNewLessonTitle(e.target.value)}
                        placeholder="e.g. Intro to Astrophysics"
                        className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs focus:ring-1 focus:ring-teal-500 font-semibold text-gray-800"
                        required
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Target Grade Level</label>
                      <select 
                        value={newLessonGrade}
                        onChange={e => setNewLessonGrade(e.target.value)}
                        className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-semibold text-gray-700"
                      >
                        {GRADE_LEVELS.map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Brief Description</label>
                    <input 
                      type="text" 
                      value={newLessonDesc} 
                      onChange={e => setNewLessonDesc(e.target.value)}
                      placeholder="e.g. Key concepts cover radiation, galaxies and gravity..."
                      className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs text-gray-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase block">Interactive Canvas Prompt / Content</label>
                    <textarea 
                      value={newLessonContent} 
                      rows={4}
                      onChange={e => setNewLessonContent(e.target.value)}
                      placeholder="Enter detailed prompt questions, study resources, or core course syllabus directives..."
                      className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-mono text-gray-800"
                      required
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={() => setIsCreatingLesson(false)}
                      className="px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer font-bold"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-4 py-1.5 text-xs text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer font-bold flex items-center gap-1 shadow-2xs"
                    >
                      <Send className="w-3" />
                      Publish To Repository
                    </button>
                  </div>
                </motion.form>
              )}

              {globalLessons.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400">
                  <BookOpen className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-xs font-bold">No global templates found</p>
                  <p className="text-[10px] text-gray-400">Create your first master lesson to begin assignments</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {globalLessons.map((lesson) => {
                    const linkedAssignmentsCount = teacherAssignments.filter(a => a.lessonId === lesson.id).length;
                    return (
                      <div 
                        key={lesson.id} 
                        className="border border-gray-200 hover:border-teal-500 hover:bg-teal-50/5 rounded-xl p-4 transition-all flex flex-col justify-between whitespace-normal"
                      >
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-start gap-2">
                            <span className="bg-teal-50 text-teal-800 border border-teal-200 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0">
                              {lesson.gradeLevel}
                            </span>
                            <span className="text-[9px] text-gray-400 font-mono">ID: {lesson.id.slice(-6)}</span>
                          </div>
                          
                          <h3 className="font-bold text-sm text-gray-800 tracking-tight leading-snug">{lesson.title}</h3>
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{lesson.description || 'No description provided.'}</p>
                          
                          <div className="bg-gray-50 rounded-lg p-2.5 my-2 border border-gray-100">
                            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lesson Prompt:</div>
                            <p className="font-mono text-[10px] text-gray-600 line-clamp-3 leading-normal">{lesson.content}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-1 text-[10px] font-semibold text-gray-500">
                            <GraduationCap className="w-3.5 h-3.5 text-gray-400" />
                            <span>{linkedAssignmentsCount} assigned teacher{linkedAssignmentsCount === 1 ? '' : 's'}</span>
                          </div>

                          <button
                            onClick={() => {
                              setAssignTargetLesson(lesson);
                              setIsAssigningTeacher(true);
                            }}
                            className="bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-extrabold text-[10px] py-1 px-2.5 rounded-md transition cursor-pointer flex items-center gap-1"
                          >
                            <Share2 className="w-3 h-3" />
                            Assign Teacher
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Col: Admin Assignee Registry & Status overview */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4 flex flex-col justify-between min-h-[400px]">
              <div className="space-y-4">
                <div>
                  <h2 className="font-bold text-base text-gray-800 flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-teal-600" />
                    Teacher Allocations
                  </h2>
                  <p className="text-[10px] text-gray-400">Assigned templates accessible to classroom curators</p>
                </div>

                {/* Submitting modal inline for assigning teacher */}
                {isAssigningTeacher && assignTargetLesson && (
                  <div className="bg-gray-50 border border-teal-200 rounded-xl p-4 space-y-3.5">
                    <div className="text-xs font-bold text-teal-900 border-b border-teal-100 pb-1.5 flex items-center justify-between">
                      <span>Assign Master Syllabus</span>
                      <button onClick={() => { setIsAssigningTeacher(false); setAssignTargetLesson(null); }} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
                    </div>

                    <p className="text-[10px] text-gray-500">
                      Linking: <strong className="text-gray-700">"{assignTargetLesson.title}"</strong>
                    </p>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Select Target Teacher</label>
                      <select 
                        value={selectedTeacherEmail} 
                        onChange={(e) => {
                          setSelectedTeacherEmail(e.target.value);
                          const chosen = TEACHER_ROSTER_MOCK.find(p => p.email === e.target.value);
                          if (chosen) setSelectedTeacherName(chosen.name);
                        }}
                        className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-semibold text-gray-700 cursor-pointer"
                      >
                        {TEACHER_ROSTER_MOCK.map(t => (
                          <option key={t.email} value={t.email}>{t.name} ({t.email})</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleAssignToTeacher}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-2 rounded-lg transition cursor-pointer"
                    >
                      Authorize Assignment
                    </button>
                  </div>
                )}

                {teacherAssignments.length === 0 ? (
                  <div className="text-center py-10 bg-gray-50 rounded-xl text-gray-400 border border-gray-100 text-[10px]">
                    <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <span>No active allocations defined. Select a lesson to allocate to a teacher.</span>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                    {teacherAssignments.map((assignment) => {
                      const matchingLesson = globalLessons.find(l => l.id === assignment.lessonId);
                      return (
                        <div key={assignment.id} className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex justify-between items-start text-xs hover:bg-gray-100/50 transition">
                          <div className="space-y-1">
                            <div className="font-bold text-gray-800">{assignment.teacherName}</div>
                            <div className="text-[9px] text-gray-400 font-mono tracking-wider">{assignment.teacherEmail}</div>
                            <div className="bg-white/80 border text-[10px] px-2 py-0.5 rounded-md inline-block font-medium text-teal-800 mt-1.5 max-w-[170px] truncate" title={matchingLesson?.title || 'Unknown Lesson'}>
                              {matchingLesson?.title || 'Loading content...'}
                            </div>
                          </div>
                          
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded uppercase">
                            Allocated
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-teal-50 border border-teal-100 rounded-xl p-3.5 space-y-1.5">
                <span className="text-[10px] font-bold text-teal-900 flex items-center gap-1 uppercase tracking-wider">
                  System Architecture Guard
                </span>
                <p className="text-[10px] text-teal-800 leading-normal">
                  Allocations link master reference IDs in Firestore. The system avoids duplicate content generation, minimizing read and write limits perfectly!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TEACHER ROLE VIEW ================= */}
        {activeRole === 'teacher' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Master lessons assigned to this Teacher */}
            <div className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div>
                <h2 className="font-bold text-base text-gray-800 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-600" />
                  Your Syllabus Access
                </h2>
                <p className="text-[10px] text-gray-400">Master templates allocated to your educator profile</p>
              </div>

              {/* Filter Teacher assignments to show on teacher profile */}
              {/* Simulate selector for showing all or mock Sarah Mitchell */}
              <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100 space-y-1.5">
                <span className="text-[10px] font-extrabold text-gray-500 uppercase">Simulated Teacher ID</span>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <span>Sarah Jenkins ({selectedTeacherEmail})</span>
                </div>
              </div>

              <div className="space-y-3">
                {globalLessons.map(lesson => {
                  // For simulation safety, let teacher distribute ANY master template to their designated classrooms!
                  return (
                    <div 
                      key={`teach-avail-${lesson.id}`}
                      className="border border-gray-200 rounded-xl p-3.5 space-y-2 hover:border-emerald-500 hover:bg-emerald-50/5 transition cursor-pointer"
                    >
                      <div className="flex justify-between items-center">
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                          {lesson.gradeLevel}
                        </span>
                        <span className="text-[9px] font-mono text-gray-400">REF: {lesson.id.slice(-5)}</span>
                      </div>
                      
                      <h3 className="font-bold text-xs text-gray-800 leading-normal">{lesson.title}</h3>
                      <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">{lesson.description || 'No description provided.'}</p>
                      
                      <button
                        onClick={() => {
                          setPublishingTargetLesson(lesson);
                          setIsPublishingToClass(true);
                          if (classes.length > 0) setTargetClassroomId(classes[0].id);
                        }}
                        className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] py-1.5 px-3 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Share2 className="w-3 h-3" />
                        Publish to Class
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Col: Teacher Class Dispatcher & Student Grading Console */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-5">
              
              {/* Form to dispatch lesson */}
              {isPublishingToClass && publishingTargetLesson && (
                <div className="bg-emerald-50/30 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold text-emerald-900 border-b border-emerald-100 pb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Layers className="w-4 h-4 text-emerald-700" />
                      Publish syllabus to specific Section & Grade
                    </span>
                    <button onClick={() => { setIsPublishingToClass(false); setPublishingTargetLesson(null); }} className="text-gray-400 hover:text-gray-600 font-bold">✕</button>
                  </div>
                  
                  <p className="text-xs text-gray-600">
                    Syllabus Template: <strong className="text-gray-800">"{publishingTargetLesson.title}"</strong> ({publishingTargetLesson.gradeLevel})
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Target Classroom</label>
                      <select 
                        value={targetClassroomId}
                        onChange={e => setTargetClassroomId(e.target.value)}
                        className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-semibold text-gray-700 cursor-pointer"
                      >
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Automatic Stream Broadcast</label>
                      <div className="bg-white border border-gray-200 rounded-lg p-2.5 text-[10px] text-gray-400 font-semibold uppercase flex items-center gap-1 bg-gray-50">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Stream & Classwork Post</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      onClick={() => { setIsPublishingToClass(false); setPublishingTargetLesson(null); }}
                      className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700 rounded-md cursor-pointer font-bold"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handlePublishToClassroom}
                      className="px-4 py-1.5 text-xs text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer font-bold"
                    >
                      Confirm Dispatch
                    </button>
                  </div>
                </div>
              )}

              {/* Submissions Grading Registry */}
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <div>
                    <h2 className="font-bold text-base text-gray-800 flex items-center gap-1.5">
                      <ClipboardList className="w-5 h-5 text-emerald-600" />
                      Student Submission Review Desk
                    </h2>
                    <p className="text-[10px] text-gray-400">Review deliverables submitted by matching grade classrooms</p>
                  </div>

                  {/* Filter by Classroom selection */}
                  <select 
                    value={selectedClassId}
                    onChange={(e) => {
                      setSelectedClassId(e.target.value);
                      setSelectedLessonId('');
                    }}
                    className="border border-gray-200 rounded-lg p-1.5 text-xs font-semibold text-gray-700 cursor-pointer bg-white"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Subclass lesson filter dropdown */}
                {classroomLessons.length === 0 ? (
                  <div className="text-center py-10 bg-[#fbfbfb] rounded-xl text-xs text-gray-400">
                    No active lessons currently distributed for the selected classroom.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex gap-2 items-center text-xs">
                      <span className="text-gray-400 font-bold uppercase">Distributed Lesson:</span>
                      <select
                        value={selectedLessonId}
                        onChange={(e) => setSelectedLessonId(e.target.value)}
                        className="border border-gray-200 rounded-lg p-1 text-xs font-semibold text-gray-800"
                      >
                        {classroomLessons.map(l => (
                          <option key={l.id} value={l.id}>{l.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* Inline Grading Subform */}
                    {gradingStudentId && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-50 border border-emerald-300 rounded-xl p-4 space-y-3"
                      >
                        <div className="text-xs font-bold text-gray-800 border-b pb-1">
                          Grade Submission: "{studentInteractions.find(s => s.studentId === gradingStudentId)?.studentName}"
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                          <div className="md:col-span-1 space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase">Assigned Score</label>
                            <input 
                              type="number" 
                              min={0} 
                              max={100} 
                              value={gradeScore}
                              onChange={e => setGradeScore(Number(e.target.value))}
                              className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-sans text-gray-800 font-bold"
                            />
                          </div>

                          <div className="md:col-span-3 space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase">Educator Feedback Notes</label>
                            <input 
                              type="text" 
                              value={gradeFeedback}
                              onChange={e => setGradeFeedback(e.target.value)}
                              placeholder="Fantastic work. Clear understanding of Astrophysics principles!"
                              className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs text-gray-700"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button onClick={() => setGradingStudentId('')} className="px-3 py-1 text-xs text-gray-500 font-bold cursor-pointer">Cancel</button>
                          <button onClick={handleGradeSubmit} className="bg-emerald-600 text-white px-4 py-1 text-xs font-semibold rounded-lg shadow-2xs cursor-pointer">Submit Evaluation</button>
                        </div>
                      </motion.div>
                    )}

                    {/* Interactions Grid */}
                    {studentInteractions.length === 0 ? (
                      <div className="text-center py-10 bg-gray-50 rounded-xl text-xs text-gray-400 border border-gray-100">
                        No responses submitted yet by any student enrolled in this class.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {studentInteractions.map((inter) => (
                          <div key={inter.id} className="bg-white border rounded-xl p-4 text-xs space-y-3 hover:shadow-2xs transition">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                                  <User className="w-3.5 h-3.5 text-gray-400" />
                                  {inter.studentName}
                                </div>
                                <div className="text-[9px] text-gray-400">{inter.studentEmail}</div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  inter.status === 'graded' 
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                                    : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
                                }`}>
                                  {inter.status}
                                </span>

                                {inter.status === 'graded' && (
                                  <span className="font-bold text-emerald-600 text-sm bg-emerald-50 px-2 py-1 rounded">
                                    Score: {inter.score}/100
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                              <div className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Student Draft / Response:</div>
                              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed font-sans">{inter.response}</p>
                            </div>

                            {inter.feedback && (
                              <div className="bg-emerald-50/20 border border-emerald-100/50 rounded-lg p-3 text-emerald-900">
                                <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 mb-1">Educator Feedback:</div>
                                <p className="italic text-gray-600 font-sans">"{inter.feedback}"</p>
                              </div>
                            )}

                            {inter.status === 'submitted' && (
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    setGradingStudentId(inter.studentId);
                                    setGradeScore(90);
                                    setGradeFeedback('');
                                  }}
                                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  Enter Grade & Evaluation
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= STUDENT ROLE VIEW ================= */}
        {activeRole === 'student' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Target Selectors or info */}
            <div className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div>
                <h2 className="font-bold text-base text-gray-800 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Your Student Profile
                </h2>
                <p className="text-[10px] text-gray-400">Classroom grade level and syllabus index</p>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 border rounded-xl p-3.5 space-y-2">
                  <div className="text-[9px] font-extrabold text-gray-400 uppercase">Active Section Enrolled</div>
                  
                  <select
                    value={selectedClassId}
                    onChange={(e) => {
                      setSelectedClassId(e.target.value);
                      setSelectedLessonId('');
                    }}
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs font-bold text-gray-700 cursor-pointer"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.section})</option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl space-y-2">
                  <h3 className="text-xs font-bold text-blue-900 uppercase">Enrolled Grade Check</h3>
                  <p className="text-xs text-blue-800 leading-normal">
                    You are participating as <strong className="text-blue-950">"{currentUser.name}"</strong>. Classroom lessons assigned to this Section by teachers are displayed in real-time.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Col: Active Lesson Viewer & Response Delivery */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs space-y-5">
              
              <div>
                <h2 className="font-bold text-base text-gray-800 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Your Active Lessons Syllabus
                </h2>
                <p className="text-[10px] text-gray-400">Distributed curriculum templates assigned to your section</p>
              </div>

              {classroomLessons.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-xl text-gray-400 text-xs">
                  <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  No interactive lessons distributed to this classroom section yet.
                </div>
              ) : (
                <div className="space-y-4">
                  
                  <div className="flex gap-2 items-center text-xs pb-2 border-b border-gray-100">
                    <span className="text-gray-400 font-bold uppercase">Select Assigned Lesson:</span>
                    <select
                      value={selectedLessonId}
                      onChange={(e) => setSelectedLessonId(e.target.value)}
                      className="border border-gray-200 rounded-lg p-1.5 text-xs font-bold text-gray-800 cursor-pointer bg-white"
                    >
                      {classroomLessons.map(l => (
                        <option key={l.id} value={l.id}>{l.title}</option>
                      ))}
                    </select>
                  </div>

                  {currentSelectedLesson && (
                    <div className="space-y-4">
                      
                      <div className="bg-gradient-to-br from-gray-50 to-white border rounded-xl p-5 space-y-3 relative overflow-hidden">
                        <div className="flex justify-between items-center">
                          <span className="bg-blue-100 text-blue-800 font-bold text-[9px] uppercase px-2 py-0.5 rounded-full">
                            {currentSelectedLesson.gradeLevel}
                          </span>
                          <span className="text-[9px] text-gray-400 font-mono">Template ID: {currentSelectedLesson.lessonId.slice(-6)}</span>
                        </div>

                        <h3 className="font-bold text-base text-gray-900">{currentSelectedLesson.title}</h3>
                        <p className="text-xs text-gray-500">{currentSelectedLesson.description}</p>
                        
                        <div className="bg-blue-50/20 border border-blue-100 rounded-lg p-3 text-xs">
                          <div className="text-[9px] font-bold text-blue-700 uppercase tracking-widest mb-1">Lesson Material & Syllabus prompts:</div>
                          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed font-mono text-[11px] bg-white p-3 border border-gray-100 rounded-lg mt-1">{currentSelectedLesson.content}</p>
                        </div>
                      </div>

                      {/* Interactive submission panel */}
                      <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-extrabold text-gray-700 uppercase">Your Interactive Answer / Notes</span>
                          {studentOwnInteraction && (
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              studentOwnInteraction.status === 'graded' 
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}>
                              Work: {studentOwnInteraction.status}
                            </span>
                          )}
                        </div>

                        {studentOwnInteraction ? (
                          <div className="space-y-3 bg-white border border-gray-200 rounded-xl p-4">
                            <div className="text-xs">
                              <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Your Submitted Response:</div>
                              <p className="text-gray-750 font-sans p-2.5 bg-gray-50 border rounded-lg whitespace-pre-wrap">{studentOwnInteraction.response}</p>
                            </div>

                            {studentOwnInteraction.status === 'graded' ? (
                              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                                    Evaluation Complete
                                  </span>
                                  <span className="bg-white border text-emerald-700 font-extrabold text-sm px-2.5 py-1 rounded">
                                    Score: {studentOwnInteraction.score}/100
                                  </span>
                                </div>
                                {studentOwnInteraction.feedback && (
                                  <p className="text-[11px] text-gray-600 font-sans italic">
                                    Feedback: "{studentOwnInteraction.feedback}"
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-800 select-none flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-blue-600 animate-pulse" />
                                <span>Successfully submitted deliverable. Awaiting teacher grading and feedback!</span>
                              </div>
                            )}

                            {/* Resubmit Option if draft/submitted */}
                            {studentOwnInteraction.status === 'submitted' && (
                              <button
                                onClick={() => {
                                  setStudentResponse(studentOwnInteraction.response);
                                  // Optionally let them edit
                                }}
                                className="text-[10px] text-blue-600 font-bold hover:underline"
                              >
                                Revise response draft
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <textarea
                              value={studentResponse}
                              rows={4}
                              onChange={e => setStudentResponse(e.target.value)}
                              placeholder="Type your feedback notes, work deliverable, or answers to the lesson prompt here..."
                              className="w-full border border-gray-200 bg-white rounded-xl p-3.5 text-xs text-gray-800 focus:ring-1 focus:ring-blue-500"
                            />

                            <div className="flex justify-end">
                              <button
                                onClick={handleStudentSubmit}
                                disabled={submittingResponse || !studentResponse.trim()}
                                className={`font-bold text-xs py-2 px-5 rounded-lg shadow-2xs flex items-center gap-1.5 transition ${
                                  submittingResponse || !studentResponse.trim()
                                    ? 'bg-blue-300 text-white cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer active:scale-95'
                                }`}
                              >
                                <Send className="w-3.5 h-3.5" />
                                Submit Work Deliverable
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>
              )}

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
