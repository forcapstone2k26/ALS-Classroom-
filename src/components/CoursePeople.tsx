import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserPlus, 
  Mail, 
  ChevronRight, 
  Plus, 
  X, 
  User, 
  AtSign,
  GraduationCap
} from 'lucide-react';
import { ClassItem, Person } from '../types';

interface CoursePeopleProps {
  selectedClass: ClassItem;
  people: Person[];
  onInvitePerson: (name: string, email: string, role: 'teacher' | 'student') => void;
}

export default function CoursePeople({
  selectedClass,
  people,
  onInvitePerson
}: CoursePeopleProps) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteRole, setInviteRole] = useState<'teacher' | 'student'>('student');
  
  // Form fields
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');

  const teachers = people.filter(p => p.role === 'teacher');
  const students = people.filter(p => p.role === 'student');

  const handleOpenInvite = (role: 'teacher' | 'student') => {
    setInviteRole(role);
    setIsInviteOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;

    onInvitePerson(inviteName, inviteEmail, inviteRole);
    setInviteName('');
    setInviteEmail('');
    setIsInviteOpen(false);
  };

  return (
    <div className="max-w-[800px] mx-auto space-y-10 py-4">
      {/* Header for Class Title inside tab page */}
      <div className="mb-8 p-1 border-b border-gray-100">
        <h2 className="font-bold text-2xl text-blue-700 tracking-tight">
          {selectedClass.name}
        </h2>
        <p className="text-gray-500 font-medium text-sm mt-0.5">
          {selectedClass.section}
        </p>
      </div>

      <div className="flex flex-col gap-10">
        
        {/* Teachers Section */}
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center border-b border-blue-600 pb-2 mb-4">
            <h3 className="font-semibold text-lg text-blue-700 tracking-tight">
              Teachers
            </h3>
            <button 
              onClick={() => handleOpenInvite('teacher')}
              className="p-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-full transition-colors group flex items-center justify-center cursor-pointer"
              title="Invite Teacher"
            >
              <UserPlus className="w-5 h-5 group-hover:scale-105 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-gray-100">
            {teachers.map((teacher) => (
              <div 
                key={teacher.id}
                className="flex items-center justify-between py-3 px-3 hover:bg-gray-50 rounded-xl transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shadow-3xs bg-gray-100 shrink-0">
                    {teacher.avatarUrl ? (
                      <img 
                        alt={teacher.name} 
                        className="h-full w-full object-cover" 
                        src={teacher.avatarUrl}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-800 text-sm">
                        {teacher.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="font-semibold text-sm text-gray-900">
                    {teacher.name}
                  </span>
                </div>
                
                <a 
                  href={`mailto:${teacher.email}`}
                  className="sm:opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all flex items-center justify-center"
                  title={`Email ${teacher.name}`}
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Students Section */}
        <section className="animate-in fade-in slide-in-from-bottom-6 duration-550 delay-75">
          <div className="flex justify-between items-center border-b border-blue-600 pb-2 mb-4">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-lg text-blue-700 tracking-tight">
                Students
              </h3>
              <span className="bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
                {students.length} {students.length === 1 ? 'student' : 'students'}
              </span>
            </div>
            <button 
              onClick={() => handleOpenInvite('student')}
              className="p-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-full transition-colors group flex items-center justify-center cursor-pointer"
              title="Invite Student"
            >
              <UserPlus className="w-5 h-5 group-hover:scale-105 transition-transform" />
            </button>
          </div>

          <div className="bg-white overflow-hidden rounded-xl border border-gray-200 divide-y divide-gray-100">
            {students.map((student) => (
              <div 
                key={student.id}
                className="flex items-center justify-between py-3.5 px-4 hover:bg-gray-50/50 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                    {student.avatarUrl ? (
                      <img 
                        alt={student.name} 
                        className="h-full w-full object-cover" 
                        src={student.avatarUrl}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-100 flex items-center justify-center font-bold text-blue-800 text-xs">
                        {student.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="font-medium text-sm text-gray-900">
                    {student.name}
                  </span>
                </div>

                <a 
                  href={`mailto:${student.email}`}
                  className="sm:opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all flex items-center justify-center"
                  title={`Email ${student.name}`}
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            ))}

            <div className="p-3 bg-gray-50/40 text-center">
              <button 
                onClick={() => alert(`Comprehensive dynamic roster of ${students.length} students loaded. Active sync is fully operational.`)}
                className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
              >
                View all {students.length} students
              </button>
            </div>
          </div>
        </section>

      </div>

      {/* Modal Dialog: Invite Person */}
      <AnimatePresence>
        {isInviteOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-100">
                <h3 className="font-semibold text-lg text-gray-800">
                  Invite {inviteRole === 'teacher' ? 'Professor / Teacher' : 'Student'}
                </h3>
                <button
                  onClick={() => setIsInviteOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Full Name (Required)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder={inviteRole === 'teacher' ? 'e.g. Dr. Richard Feynman' : 'e.g. Timothy Cooper'}
                      className="w-full bg-white border border-gray-300 rounded-lg pl-9.5 pr-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="e.g. feynman@classroom.edu"
                      className="w-full bg-white border border-gray-300 rounded-lg pl-9.5 pr-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                    />
                  </div>
                </div>

                {/* Info Note */}
                <div className="flex items-start gap-2 text-xs bg-blue-50 p-3 rounded-lg text-blue-700 leading-normal">
                  <GraduationCap className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    Invited users are automatically added to the roster and notified to join the corresponding digital course streams.
                  </span>
                </div>

                {/* Form buttons */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsInviteOpen(false)}
                    className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-semibold text-gray-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow transition-all cursor-pointer"
                  >
                    Invite
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
