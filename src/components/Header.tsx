import React, { useState } from 'react';
import { Menu, Plus, Grid, Laptop, BookOpen, LogOut, ShieldAlert } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  onNavigateHome: () => void;
  onOpenCreateClass: () => void;
  onSignOut: () => void;
  currentUser: UserProfile;
}

export default function Header({
  onToggleSidebar,
  onNavigateHome,
  onOpenCreateClass,
  onSignOut,
  currentUser
}: HeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 flex justify-between items-center px-4 h-16 w-full z-50 fixed top-0 left-0">
      {/* Left section: Hamburger & Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 hover:bg-gray-100 transition-colors rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
          id="menu-toggle-btn"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>
        <div 
          onClick={onNavigateHome}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <div className="bg-blue-600 text-white p-1 rounded-lg group-hover:scale-105 transition-transform">
            <Laptop className="w-5 h-5" />
          </div>
          <span className="font-semibold text-xl tracking-tight text-gray-800">Classroom</span>
        </div>
      </div>

      {/* Right section: Plus dialog, Apps menu, User profile */}
      <div className="flex items-center gap-2 relative">
        {/* Create/Join class button */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 hover:bg-gray-100 transition-colors rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-center"
            id="plus-action-menu-btn"
            title="Create or join a class"
          >
            <Plus className="w-6 h-6 text-gray-600" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCreateClass();
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-blue-600" />
                Create class
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  alert("Join class feature helper: Enter a class code shared by your teacher. (Codes: ENG101, MTH202, LEO999)");
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-green-600" />
                Join class
              </button>
            </div>
          )}
        </div>

        {/* Apps shortcut button */}
        <button
          className="p-2 hover:bg-gray-100 transition-colors rounded-full cursor-pointer hidden sm:flex items-center justify-center"
          id="apps-drawer-btn"
          title="Google apps shortcut"
          onClick={() => alert("Connected to Google Workspace ecosystem! Launch customized tools such as Sheets, Drive, Docs, Calendar from the shortcuts.")}
        >
          <Grid className="w-6 h-6 text-gray-600" />
        </button>

        {/* User Profile Avatar */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="ml-2 w-9 h-9 rounded-full overflow-hidden border border-gray-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 active:opacity-80 flex items-center justify-center p-0"
            id="user-profile-menu-btn"
            title="Manage profile"
          >
            <img
              alt="User profile"
              className="w-full h-full object-cover"
              src={currentUser.avatarUrl}
              referrerPolicy="no-referrer"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-center">
              <p className="text-xs text-gray-500 font-medium mb-2">{currentUser.email}</p>
              <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 border border-gray-200">
                <img
                  alt="User profile detailed"
                  className="w-full h-full object-cover"
                  src={currentUser.avatarUrl}
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-semibold text-gray-800 text-base">{currentUser.name}</h3>
              <p className="text-xs text-blue-600 hover:underline cursor-pointer mb-4">Manage your account</p>
              
              <div className="border-t border-gray-100 pt-3 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-yellow-600 bg-yellow-50 p-2 rounded-lg text-left">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Google AI Studio Environment</span>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut();
                  }}
                  className="w-full border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
