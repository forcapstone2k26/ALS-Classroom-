import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Calendar, 
  FolderOpen, 
  MoreVertical, 
  GraduationCap, 
  FileText, 
  Link2, 
  BookOpen, 
  ClipboardCheck, 
  PlayCircle,
  HelpCircle,
  X,
  PlusCircle,
  Tag
} from 'lucide-react';
import { ClassItem, ClassworkTopic, ClassworkItem } from '../types';

interface CourseClassworkProps {
  selectedClass: ClassItem;
  topics: ClassworkTopic[];
  onAddClassworkItem: (topicId: string, item: Omit<ClassworkItem, 'id' | 'date'>) => void;
  onAddTopic: (title: string) => void;
}

export default function CourseClasswork({
  selectedClass,
  topics,
  onAddClassworkItem,
  onAddTopic
}: CourseClassworkProps) {
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'assignment' | 'material' | 'quiz' | 'topic'>('assignment');
  
  // Create Classwork Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formTopicId, setFormTopicId] = useState('');
  const [formContentType, setFormContentType] = useState('PDF Document');

  // Create Topic field
  const [newTopicTitle, setNewTopicTitle] = useState('');

  const handleOpenCreator = (type: 'assignment' | 'material' | 'quiz' | 'topic') => {
    setModalType(type);
    setCreateMenuOpen(false);
    
    // Set default topic if not selected
    if (topics.length > 0) {
      setFormTopicId(topics[0].id);
    }
    
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'topic') {
      if (!newTopicTitle.trim()) return;
      onAddTopic(newTopicTitle);
      setNewTopicTitle('');
    } else {
      if (!formTitle.trim() || !formTopicId) return;
      onAddClassworkItem(formTopicId, {
        topicId: formTopicId,
        type: modalType,
        title: formTitle,
        dueDate: formDueDate ? `Due ${formDueDate}` : undefined,
        contentType: modalType === 'material' ? formContentType : undefined,
        status: 'published'
      });
      // reset
      setFormTitle('');
      setFormDueDate('');
    }
    setIsModalOpen(false);
  };

  // Icon mapping helper
  const getClassworkIcon = (type: string) => {
    switch (type) {
      case 'assignment':
        return <ClipboardCheck className="w-5 h-5 text-blue-600" />;
      case 'material':
        return <BookOpen className="w-5 h-5 text-emerald-600" />;
      case 'quiz':
        return <PlayCircle className="w-5 h-5 text-amber-600" />;
      case 'draft':
        return <ClipboardCheck className="w-5 h-5 text-gray-400" />;
      default:
        return <FileText className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Classwork Action Bar (similar to image 3) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        {/* Create CTA Button dropdown */}
        <div className="relative">
          <button
            onClick={() => setCreateMenuOpen(!createMenuOpen)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full flex items-center gap-2 font-semibold text-sm shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create
          </button>

          {createMenuOpen && (
            <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-30 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                onClick={() => handleOpenCreator('assignment')}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-blue-600" />
                Assignment
              </button>
              <button
                onClick={() => handleOpenCreator('quiz')}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors cursor-pointer"
              >
                <PlayCircle className="w-4 h-4 text-amber-500" />
                Quiz assignment
              </button>
              <button
                onClick={() => handleOpenCreator('material')}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Material
              </button>
              <div className="h-px bg-gray-100 my-1" />
              <button
                onClick={() => handleOpenCreator('topic')}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors cursor-pointer"
              >
                <Tag className="w-4 h-4 text-gray-500" />
                Topic
              </button>
            </div>
          )}
        </div>

        {/* Calendar and folder links */}
        <div className="flex gap-4">
          <button 
            onClick={() => alert("Launching student Google Calendar interface (synchronized course schedule!).")}
            className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold text-xs border border-gray-100 bg-white hover:bg-blue-50/40 px-3.5 py-2 rounded-lg transition-all cursor-pointer shadow-2xs"
          >
            <Calendar className="w-4 h-4" />
            Google Calendar
          </button>
          <button 
            onClick={() => alert("Navigating to Class Drive shared storage directory.")}
            className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold text-xs border border-gray-100 bg-white hover:bg-blue-50/40 px-3.5 py-2 rounded-lg transition-all cursor-pointer shadow-2xs"
          >
            <FolderOpen className="w-4 h-4" />
            Class Drive Folder
          </button>
        </div>
      </div>

      {/* Classwork Topics & Items */}
      <div className="space-y-10">
        {topics.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-12 text-center text-gray-500 max-w-lg mx-auto">
            <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-base text-gray-800">Add course elements to your classroom</p>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
              Create assignments, study material guides, or quizzes. Organize them elegantly by defining dynamic Topics.
            </p>
            <button
              onClick={() => handleOpenCreator('topic')}
              className="mt-4 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              Add a Topic
            </button>
          </div>
        ) : (
          topics.map((topic) => {
            // Check if topic is a "Resources" type block layout (grid-style shown in mockup 3 for Resources)
            const isResourceGrid = topic.id === 'resources';
            
            return (
              <section key={topic.id} className="animate-in fade-in duration-300">
                {/* Topic Header */}
                <div className="flex items-center justify-between border-b border-blue-100 pb-2 mb-4">
                  <h2 className="font-semibold text-lg text-blue-700 tracking-tight">
                    {topic.title}
                  </h2>
                  <button className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>

                {/* Grid vs Linear list based on mockup block styling */}
                {isResourceGrid ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {topic.items.map((item) => (
                      <div
                        onClick={() => alert(`Opening resource document: ${item.title}`)}
                        key={item.id}
                        className="bg-white rounded-xl border border-gray-200 overflow-hidden relative p-5 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all h-32 flex flex-col justify-end group shadow-2xs"
                      >
                        {/* Top Accent Strip (Emerald as shown in visual 3) */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600" />
                        
                        <div className="flex items-center gap-1.5 mb-1 text-emerald-600">
                          {getClassworkIcon(item.type)}
                          <span className="text-[10px] uppercase font-bold tracking-wider">
                            {item.type}
                          </span>
                        </div>
                        <h3 className="font-semibold text-sm text-gray-800 tracking-tight leading-snug line-clamp-1 group-hover:text-blue-600 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-1 font-medium italic">
                          {item.contentType || 'Course Guide'}
                        </p>
                      </div>
                    ))}
                    {topic.items.length === 0 && (
                      <div className="col-span-2 text-center text-xs py-6 text-gray-400 font-medium">
                        No resources added yet.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {topic.items.map((item) => {
                      const isDraft = item.type === 'draft' || item.status === 'draft';
                      
                      return (
                        <div
                          onClick={() => alert(`Viewing task checklist: ${item.title}`)}
                          key={item.id}
                          className={`flex items-center gap-4 p-4 bg-white rounded-xl border transition-all cursor-pointer group shadow-2xs ${
                            isDraft 
                              ? 'border-dashed border-gray-300 opacity-70 hover:border-gray-400' 
                              : 'border-gray-200 hover:border-blue-500 hover:shadow-sm'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            isDraft ? 'bg-gray-100' : 'bg-blue-50'
                          }`}>
                            {getClassworkIcon(item.type)}
                          </div>
                          
                          <div className="flex-1 overflow-hidden">
                            <h3 className={`font-semibold text-sm text-gray-800 truncate ${
                              isDraft ? 'text-gray-500' : 'group-hover:text-blue-600 transition-colors'
                            }`}>
                              {item.title}
                            </h3>
                            <p className="text-[10px] text-gray-450 mt-0.5">
                              {item.date} {isDraft && <span className="text-gray-400 font-bold ml-1 uppercase">(Draft)</span>}
                            </p>
                          </div>

                          {item.dueDate && (
                            <div className="text-right shrink-0 hidden sm:block">
                              <p className="text-xs font-semibold text-gray-500">
                                {item.dueDate}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {topic.items.length === 0 && (
                      <div className="text-center text-xs py-6 text-gray-400 font-medium">
                        No materials posted under this heading.
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Modal Dialog: Creator Forms */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-100">
                <h3 className="font-semibold text-lg text-gray-800 capitalize">
                  {modalType === 'topic' ? 'Add Topic Section' : `Create ${modalType}`}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form content */}
              <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                {modalType === 'topic' ? (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                      Topic Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      placeholder="e.g. Unit 3: Modernism, Exam Prep"
                      className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                        Title (Required)
                      </label>
                      <input
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder={`e.g. ${modalType === 'material' ? 'Introductory Slides' : 'Analytical Essay Prompt'}`}
                        className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                        Select Topic
                      </label>
                      <select
                        value={formTopicId}
                        onChange={(e) => setFormTopicId(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all cursor-pointer"
                      >
                        {topics.map((tp) => (
                          <option key={tp.id} value={tp.id}>
                            {tp.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {modalType === 'material' ? (
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                          Attachment Type
                        </label>
                        <select
                          value={formContentType}
                          onChange={(e) => setFormContentType(e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all cursor-pointer"
                        >
                          <option value="PDF Document">PDF Document</option>
                          <option value="Online Resource">Online Resource link</option>
                          <option value="Google Doc Handout">Google Doc Handout</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                          Due Date (Optional)
                        </label>
                        <input
                          type="text"
                          value={formDueDate}
                          onChange={(e) => setFormDueDate(e.target.value)}
                          placeholder="e.g. Sep 30, 11:59 PM"
                          className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                        />
                      </div>
                    )}
                  </>
                )}

                {/* Footer buttons */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-semibold text-gray-750 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm shadow transition-colors cursor-pointer"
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
