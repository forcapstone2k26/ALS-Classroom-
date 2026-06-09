import React from 'react';
import { Home, Calendar, GraduationCap, Users, Archive, Settings, BookOpen } from 'lucide-react';
import { ClassItem } from '../types';

interface SidebarProps {
  isOpen: boolean;
  activeTab: 'home' | 'calendar' | 'settings' | 'archived' | string; // id of class if class is selected
  classes: ClassItem[];
  onNavigate: (tabId: 'home' | 'calendar' | 'settings' | 'archived' | string) => void;
}

export default function Sidebar({
  isOpen,
  activeTab,
  classes,
  onNavigate
}: SidebarProps) {
  if (!isOpen) return null;

  return (
    <aside className="fixed left-0 top-0 h-full z-40 pt-16 flex flex-col bg-white border-r border-gray-200 w-64 select-none">
      <nav className="flex-1 py-4 pr-3 overflow-y-auto custom-scrollbar">
        {/* Core items */}
        <div className="space-y-1">
          <button
            onClick={() => onNavigate('home')}
            className={`w-full text-left flex items-center gap-4 py-3 px-6 rounded-r-full font-semibold transition-all duration-200 cursor-pointer text-sm ${
              activeTab === 'home'
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Home className={`w-5 h-5 ${activeTab === 'home' ? 'text-emerald-700 fill-emerald-200' : 'text-gray-500'}`} />
            <span>Home</span>
          </button>

          <button
            onClick={() => onNavigate('calendar')}
            className={`w-full text-left flex items-center gap-4 py-3 px-6 rounded-r-full font-semibold transition-all duration-200 cursor-pointer text-sm ${
              activeTab === 'calendar'
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Calendar className={`w-5 h-5 ${activeTab === 'calendar' ? 'text-emerald-700' : 'text-gray-500'}`} />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => onNavigate('lessons')}
            className={`w-full text-left flex items-center gap-4 py-3 px-6 rounded-r-full font-semibold transition-all duration-200 cursor-pointer text-sm ${
              activeTab === 'lessons'
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${activeTab === 'lessons' ? 'text-emerald-700' : 'text-gray-500'}`} />
            <span>Lessons Hub</span>
          </button>
        </div>

        <div className="h-px bg-gray-200 mx-6 my-4" />

        {/* Teaching Section */}
        <div>
          <div className="px-6 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Teaching
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="w-full text-left flex items-center gap-4 py-2.5 px-6 rounded-r-full text-gray-700 hover:bg-gray-100 transition-all font-medium text-sm cursor-pointer"
          >
            <GraduationCap className="w-5 h-5 text-gray-500" />
            <span>Teaching list</span>
          </button>
          
          {/* List of short class links inside Teaching if any */}
          <div className="mt-1 space-y-0.5">
            {classes.slice(0, 3).map((cls) => (
              <button
                key={`teach-${cls.id}`}
                onClick={() => onNavigate(cls.id)}
                className={`w-full text-left flex items-center gap-4 py-2 px-8 rounded-r-full text-xs font-semibold transition-all truncate cursor-pointer ${
                  activeTab === cls.id
                    ? 'bg-emerald-100 text-emerald-800 border-l-4 border-emerald-600 pl-7'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${
                  cls.themeColor === 'blue' ? 'bg-blue-600' :
                  cls.themeColor === 'green' ? 'bg-green-600' :
                  cls.themeColor === 'orange' ? 'bg-amber-600' :
                  cls.themeColor === 'purple' ? 'bg-purple-600' :
                  cls.themeColor === 'teal' ? 'bg-teal-600' : 'bg-rose-600'
                }`} />
                <span className="truncate">{cls.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-200 mx-6 my-4" />

        {/* Enrolled Section */}
        <div>
          <div className="px-6 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Enrolled
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="w-full text-left flex items-center gap-4 py-2.5 px-6 rounded-r-full text-gray-700 hover:bg-gray-100 transition-all font-medium text-sm cursor-pointer mb-1"
          >
            <Users className="w-5 h-5 text-gray-500" />
            <span>Enrolled list</span>
          </button>

          {/* Enrolled Classes Links */}
          <div className="mt-1 space-y-0.5">
            {classes.slice(3).map((cls) => (
              <button
                key={`enroll-${cls.id}`}
                onClick={() => onNavigate(cls.id)}
                className={`w-full text-left flex items-center gap-4 py-2 px-8 rounded-r-full text-xs font-semibold transition-all truncate cursor-pointer ${
                  activeTab === cls.id
                    ? 'bg-emerald-100 text-emerald-800 border-l-4 border-emerald-600 pl-7'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${
                  cls.themeColor === 'blue' ? 'bg-blue-600' :
                  cls.themeColor === 'green' ? 'bg-green-600' :
                  cls.themeColor === 'orange' ? 'bg-amber-600' :
                  cls.themeColor === 'purple' ? 'bg-purple-600' :
                  cls.themeColor === 'teal' ? 'bg-teal-600' : 'bg-rose-600'
                }`} />
                <span className="truncate">{cls.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-200 mx-6 my-4" />

        {/* Global actions */}
        <div className="space-y-1">
          <button
            onClick={() => onNavigate('archived')}
            className={`w-full text-left flex items-center gap-4 py-3 px-6 rounded-r-full font-semibold transition-all duration-200 cursor-pointer text-sm ${
              activeTab === 'archived'
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Archive className="w-5 h-5 text-gray-500" />
            <span>Archived</span>
          </button>

          <button
            onClick={() => onNavigate('settings')}
            className={`w-full text-left flex items-center gap-4 py-3 px-6 rounded-r-full font-semibold transition-all duration-200 cursor-pointer text-sm ${
              activeTab === 'settings'
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Settings className="w-5 h-5 text-gray-500" />
            <span>Settings</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
