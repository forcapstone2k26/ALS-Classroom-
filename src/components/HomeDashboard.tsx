import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Calculator, 
  Globe, 
  FlaskConical, 
  Palette, 
  TrendingUp, 
  Folder, 
  Plus, 
  Award, 
  GraduationCap, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import { ClassItem, ThemeColor } from '../types';

interface HomeDashboardProps {
  classes: ClassItem[];
  onSelectClass: (id: string) => void;
  onCreateClass: (cls: Omit<ClassItem, 'id' | 'studentsCount'>) => void;
  isCreateClassOpen: boolean;
  onCloseCreateClass: () => void;
}

export default function HomeDashboard({
  classes,
  onSelectClass,
  onCreateClass,
  isCreateClassOpen,
  onCloseCreateClass
}: HomeDashboardProps) {
  // Local state for the create class form
  const [formName, setFormName] = useState('');
  const [formSection, setFormSection] = useState('');
  const [formTeacher, setFormTeacher] = useState('');
  const [formColor, setFormColor] = useState<ThemeColor>('blue');
  const [formIcon, setFormIcon] = useState('BookOpen');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    onCreateClass({
      name: formName,
      section: formSection || 'General Section',
      teacher: formTeacher || 'Professor Jenkins',
      themeColor: formColor,
      iconName: formIcon,
      latestTask: 'No upcoming tasks'
    });

    // Reset details
    setFormName('');
    setFormSection('');
    setFormTeacher('');
    setFormColor('blue');
    setFormIcon('BookOpen');
    onCloseCreateClass();
  };

  // Helper to render Lucide icons dynamically
  const getDynamicIcon = (iconName: string, className: string) => {
    const props = { className };
    switch (iconName) {
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Calculator': return <Calculator {...props} />;
      case 'Globe': return <Globe {...props} />;
      case 'FlaskConical': return <FlaskConical {...props} />;
      case 'Palette': return <Palette {...props} />;
      default: return <BookOpen {...props} />;
    }
  };

  // Theme-color map
  const themeClasses: Record<ThemeColor, { headerBg: string, textBadge: string }> = {
    blue: { headerBg: 'bg-blue-600', textBadge: 'text-blue-100' },
    green: { headerBg: 'bg-emerald-600', textBadge: 'text-emerald-100' },
    orange: { headerBg: 'bg-amber-600', textBadge: 'text-amber-100' },
    purple: { headerBg: 'bg-purple-650 bg-indigo-600', textBadge: 'text-indigo-100' },
    teal: { headerBg: 'bg-teal-500', textBadge: 'text-teal-100' },
    pink: { headerBg: 'bg-pink-600', textBadge: 'text-pink-100' },
    red: { headerBg: 'bg-[#ba1a1a]', textBadge: 'text-red-100' }
  };

  return (
    <div className="max-w-[1200px] mx-auto pb-12">
      {/* Grid Layout */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {classes.map((cls, idx) => {
          const theme = themeClasses[cls.themeColor] || themeClasses.blue;
          
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={cls.id}
              onClick={() => onSelectClass(cls.id)}
              className="bg-white rounded-xl overflow-hidden card-shadow flex flex-col h-80 relative group cursor-pointer"
            >
              {/* Header block */}
              <div className={`h-28 ${theme.headerBg} px-5 py-4 flex flex-col justify-between relative overflow-hidden transition-all duration-300`}>
                <div className="z-10 max-w-[80%]">
                  <h3 className="font-semibold text-lg text-white truncate max-w-full group-hover:underline" title={cls.name}>
                    {cls.name}
                  </h3>
                  <p className={`text-xs font-medium ${theme.textBadge} truncate mt-0.5`}>
                    {cls.section}
                  </p>
                </div>
                {/* Micro ornament graphic */}
                <div className="absolute right-0 top-0 opacity-15 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-300">
                  {getDynamicIcon(cls.iconName, 'w-32 h-32 text-white')}
                </div>
                <div className="z-10 text-xs font-semibold text-white/95">
                  {cls.teacher}
                </div>
              </div>

              {/* Body block */}
              <div className="flex-1 p-5 flex flex-col justify-between relative bg-white">
                {/* Floating Teacher Photo */}
                <div className="absolute -top-6 right-5 h-12 w-12 rounded-full border-2 border-white overflow-hidden shadow-md bg-gray-100 shrink-0 z-20 hover:scale-105 transition-transform">
                  {cls.teacherAvatar ? (
                    <img 
                      alt={cls.teacher} 
                      className="h-full w-full object-cover" 
                      src={cls.teacherAvatar}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-sm">
                      {cls.teacher.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Latest assignment / post preview */}
                <div className="space-y-3 mt-2 pr-2">
                  {cls.latestTask ? (
                    <div className="flex items-start gap-2.5 text-gray-600 text-xs">
                      <Award className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium line-clamp-2 hover:text-blue-600 transition-colors">
                        {cls.latestTask}
                      </span>
                    </div>
                  ) : (
                    <div className="text-gray-400 text-xs italic">
                      No upcoming tasks
                    </div>
                  )}
                </div>

                {/* Bottom line tools */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                  <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded">
                    {cls.studentsCount} {cls.studentsCount === 1 ? 'student' : 'students'}
                  </span>
                  
                  <div className="flex gap-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        alert(`Performance metrics & Grades module preview for ${cls.name}. Check registered lists!`);
                      }}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all cursor-pointer"
                      title="View Grades"
                    >
                      <TrendingUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        alert(`Class folder opened: Launching Google Drive simulated directory for storing lesson handouts.`);
                      }}
                      className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-all cursor-pointer"
                      title="Google Drive Folder"
                    >
                      <Folder className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* FAB: Create / Join class */}
      <button 
        onClick={onCloseCreateClass ? () => onCloseCreateClass() : undefined}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-2xl bg-emerald-600 text-white shadow-lg hover:shadow-xl hover:bg-emerald-700 transition-all duration-200 flex items-center justify-center cursor-pointer active:scale-95 group z-40"
        title="Create class fast"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Modal: Create Class */}
      <AnimatePresence>
        {isCreateClassOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <GraduationCap className="text-emerald-600 w-5 h-5" />
                  <h3 className="font-semibold text-lg text-gray-800">Create a New Course</h3>
                </div>
                <button 
                  onClick={onCloseCreateClass}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Class Name (Required)
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Literature 102, Astrophysics"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Section / Semester
                  </label>
                  <input
                    type="text"
                    value={formSection}
                    onChange={(e) => setFormSection(e.target.value)}
                    placeholder="e.g. Section B • Fall 2026"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    value={formTeacher}
                    onChange={(e) => setFormTeacher(e.target.value)}
                    placeholder="e.g. Dr. Jane Goodall"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                {/* Banner Theme Colors */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Banner Theme Color
                  </label>
                  <div className="flex gap-3">
                    {(['blue', 'green', 'orange', 'purple', 'teal', 'red'] as ThemeColor[]).map((clr) => {
                      const mapping: Record<ThemeColor, string> = {
                        blue: 'bg-blue-600',
                        green: 'bg-emerald-600',
                        orange: 'bg-amber-500',
                        purple: 'bg-purple-600',
                        teal: 'bg-teal-500',
                        pink: 'bg-pink-500',
                        red: 'bg-red-650'
                      };
                      return (
                        <button
                          key={`clr-${clr}`}
                          type="button"
                          onClick={() => setFormColor(clr)}
                          className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${mapping[clr]} ${
                            formColor === clr ? 'scale-125 ring-2 ring-inner ring-offset-2 ring-gray-400' : 'hover:scale-110'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Course Topic Icon
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { name: 'BookOpen', label: 'Reading' },
                      { name: 'Calculator', label: 'Math' },
                      { name: 'Globe', label: 'Social' },
                      { name: 'FlaskConical', label: 'Science' },
                      { name: 'Palette', label: 'Art' },
                    ].map((icn) => (
                      <button
                        key={icn.name}
                        type="button"
                        onClick={() => setFormIcon(icn.name)}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg border cursor-pointer transition-all ${
                          formIcon === icn.name
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-semibold'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {getDynamicIcon(icn.name, 'w-5 h-5 mb-1')}
                        <span className="text-[10px]">{icn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action panel */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={onCloseCreateClass}
                    className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-semibold text-gray-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm shadow transition-colors cursor-pointer"
                  >
                    Create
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
