import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Send, 
  Paperclip, 
  MessageSquare, 
  MoreVertical, 
  FileText, 
  Link2, 
  UserCircle, 
  CheckCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { ClassItem, Post, ClassroomComment } from '../types';

interface CourseStreamProps {
  selectedClass: ClassItem;
  posts: Post[];
  onAddPost: (content: string) => void;
  onAddComment: (postId: string, commentContent: string) => void;
}

export default function CourseStream({
  selectedClass,
  posts,
  onAddPost,
  onAddComment
}: CourseStreamProps) {
  const [isPublisherExpanded, setIsPublisherExpanded] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Banner image based on course theme or custom preset
  const bannerImages: Record<string, string> = {
    "english-101": "https://lh3.googleusercontent.com/aida-public/AB6AXuD8TV08qShKwwKbeW-H8vUEbMnJPwUxKD2i4V9YpY1wrNvqy-vTiaxXJRQob2VL37hwT9bHMTIlgotdR7OEEPCPNUHiygkRwsYfQIbHSyl3r_MCQgfy2-4MRsrWW2B3B66JseWIyFZ0vywRU4QXeJPaVUo_JYnu5dwvBRQAdhEfUGPcKTDiC8Vy8rKOAvj8-WnXc3RHz6Kwx3Opr0S3gEQ5SrmA40wFPJWIlSw3jFECnV2pPsW_iJ9eCgMMXE0BcoH52HjQS50xsKM"
  };

  // Default elegant backup banners based on colors if not specifically English 101
  const colorBanners: Record<string, string> = {
    blue: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
    green: "linear-gradient(135deg, #0f9b0f 0%, #00531e 100%)",
    orange: "linear-gradient(135deg, #e65c00 0%, #f9d423 100%)",
    purple: "linear-gradient(135deg, #654ea3 0%, #eaafc8 100%)",
    teal: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
    pink: "linear-gradient(135deg, #ff007f 0%, #ff7fbf 100%)",
    red: "linear-gradient(135deg, #8a0f0f 0%, #ba1a1a 100%)"
  };

  const currentBanner = bannerImages[selectedClass.id];

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    onAddPost(newPostContent);
    setNewPostContent('');
    setIsPublisherExpanded(false);
  };

  const handleCommentSubmit = (postId: string) => {
    const content = commentInputs[postId];
    if (!content || !content.trim()) return;
    onAddComment(postId, content);
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div 
        className="relative w-full h-64 rounded-xl overflow-hidden shadow-sm flex flex-col justify-end p-6 md:p-8"
        style={{
          background: currentBanner ? `url(${currentBanner}) no-repeat center center` : colorBanners[selectedClass.themeColor],
          backgroundSize: 'cover'
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/45 mix-blend-multiply transition-colors" />

        <div className="relative z-10 text-white">
          <h2 className="font-bold text-3xl md:text-4xl tracking-tight leading-none drop-shadow-sm">
            {selectedClass.name}
          </h2>
          <p className="text-lg opacity-90 font-medium truncate mt-1 drop-shadow-xs max-w-lg">
            {selectedClass.section}
          </p>
        </div>
      </div>

      {/* Content Grid (Asymmetric layout as shown in image 2) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Upcoming Work */}
        <aside className="md:col-span-3 space-y-4 order-2 md:order-1">
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-semibold text-gray-800 text-sm tracking-wide uppercase mb-3">
              Upcoming tasks
            </h3>
            
            {selectedClass.id === 'english-101' ? (
              <div className="space-y-4">
                <div className="flex flex-col text-xs leading-relaxed">
                  <span className="font-bold text-gray-400 capitalize mb-0.5">Due tomorrow</span>
                  <a href="#classwork" className="text-blue-600 font-semibold hover:underline block truncate">
                    Essay: The Great Gatsby Reflection
                  </a>
                </div>
                <div className="flex flex-col text-xs leading-relaxed">
                  <span className="font-bold text-gray-400 capitalize mb-0.5">Due Friday</span>
                  <a href="#classwork" className="text-blue-600 font-semibold hover:underline block truncate">
                    Weekly Grammar Quiz
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-xs text-gray-500 leading-relaxed italic">
                No work due soon! Enjoy your week.
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-gray-100 flex justify-end">
              <button 
                onClick={() => alert("Redirecting and filtering assignments. View detailed syllabus inside the Classwork tab.")}
                className="text-xs text-blue-600 font-semibold hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
              >
                View all
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Feed */}
        <section className="md:col-span-9 space-y-4 order-1 md:order-2">
          {/* Announcement Input Area - interactive expansion */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs transition-shadow">
            {!isPublisherExpanded ? (
              <div 
                onClick={() => setIsPublisherExpanded(true)}
                className="flex items-center gap-4 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-50">
                  <UserCircle className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-gray-500 font-medium text-sm group-hover:text-blue-600 transition-colors">
                  Announce something to your class...
                </span>
              </div>
            ) : (
              <motion.form 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handlePostSubmit}
                className="space-y-4"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Announce to {selectedClass.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPublisherExpanded(false)}
                    className="text-gray-400 hover:text-gray-600 text-xs font-semibold hover:bg-gray-100 px-2 py-1 rounded"
                  >
                    Cancel
                  </button>
                </div>

                <textarea
                  required
                  rows={3}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share a thought, resource link, or notification with the class..."
                  className="w-full bg-white text-sm border-0 focus:ring-0 focus:outline-none placeholder:text-gray-400 p-1 resize-none"
                />

                <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      alert("Option helper: You can simulate attaching PDF syllabus or slides guidelines. (Successfully linked!)");
                    }}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors rounded-full flex items-center justify-center cursor-pointer"
                    title="Attach file"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>

                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2 px-5 rounded-full shadow transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    Post announcements
                  </button>
                </div>
              </motion.form>
            )}
          </div>

          {/* Feed Posts */}
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-gray-500">
                <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="font-semibold text-sm">Post guidelines, links, or files inside the Stream.</p>
                <p className="text-xs text-gray-400 mt-1">Students will be notified and can comment in real-time.</p>
              </div>
            ) : (
              posts.map((post) => (
                <motion.article 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={post.id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:border-gray-300 transition-colors"
                >
                  <div className="p-5">
                    {/* Post Top Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200 overflow-hidden text-blue-800 font-bold">
                          {post.author.avatarUrl ? (
                            <img 
                              className="h-full w-full object-cover" 
                              alt={post.author.name} 
                              src={post.author.avatarUrl}
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            post.author.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-950">
                            {post.title ? post.title : post.author.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {post.time}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Post Body Text */}
                    <div className="pl-0 sm:pl-13">
                      <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed mb-4">
                        {post.content}
                      </p>

                      {/* PDF attachments, Course Links */}
                      {post.attachments && post.attachments.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                          {post.attachments.map((file, fIdx) => (
                            <div 
                              onClick={() => alert(`Simulating file lookup: Opening ${file.name}.`)}
                              key={`attachment-${fIdx}`}
                              className="p-3 border border-gray-200 rounded-xl flex items-center gap-4 hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                              <div className={`p-2 rounded-lg shrink-0 ${
                                file.type === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                              }`}>
                                {file.type === 'pdf' ? <FileText className="w-6 h-6" /> : <Link2 className="w-6 h-6" />}
                              </div>
                              <div className="flex-1 overflow-hidden">
                                <p className="text-xs font-semibold text-gray-900 truncate">
                                  {file.name}
                                </p>
                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mt-0.5">
                                  {file.size}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Comments Block */}
                  <div className="border-t border-gray-100 bg-gray-50/50 p-4 pl-5 sm:pl-13 space-y-4">
                    {/* Toggle show comments if any */}
                    {post.comments && post.comments.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 cursor-pointer hover:underline mb-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.comments.length} class {post.comments.length === 1 ? 'comment' : 'comments'}</span>
                      </div>
                    )}

                    {/* comments details */}
                    {post.comments && post.comments.length > 0 && (
                      <div className="space-y-3.5 mb-2">
                        {post.comments.map((comment) => (
                          <div 
                            key={comment.id}
                            className="flex items-start gap-3"
                          >
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 border border-emerald-200 overflow-hidden text-xs font-bold text-emerald-800">
                              {comment.author.avatarUrl ? (
                                <img 
                                  className="h-full w-full object-cover" 
                                  alt={comment.author.name} 
                                  src={comment.author.avatarUrl}
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                comment.author.initials || comment.author.name.slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="flex-1 bg-white p-3 rounded-xl border border-gray-100">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-bold text-xs text-gray-900">
                                  {comment.author.name}
                                </span>
                                <span className="text-[10px] text-gray-400">
                                  {comment.time}
                                </span>
                              </div>
                              <p className="text-xs text-gray-700 leading-normal">
                                {comment.content}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline comment inputs */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200">
                        <UserCircle className="w-5 h-5 text-gray-500" />
                      </div>
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCommentInputs(prev => ({ ...prev, [post.id]: val }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommentSubmit(post.id);
                          }}
                          placeholder="Add class comment..."
                          className="w-full bg-white border border-gray-300 rounded-full pl-4.5 pr-11 py-2 text-xs focus:ring-2 focus:focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 shadow-2xs"
                        />
                        <button 
                          onClick={() => handleCommentSubmit(post.id)}
                          className="absolute right-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-full p-1.5 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
                          title="Send comment"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
