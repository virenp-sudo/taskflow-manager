import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Calendar, Sun, CalendarDays, Inbox, CheckCircle, Trash2, BarChart3,
  Briefcase, Zap, Globe, BookOpen, Tag, LogOut, Plus, X
} from 'lucide-react';
import { logOut } from '../lib/auth';
import { AppUser } from '../lib/auth';

interface SidebarProps {
  activeView: string;
  setActiveView: (v: string) => void;
  user: AppUser;
  lists: { id: number; name: string; color: string; icon: string }[];
  tags: { id: number; name: string; color: string }[];
  onAddList: () => void;
  onAddTag: () => void;
  open: boolean;
  onClose: () => void;
}

const listIcons: Record<string, React.ReactNode> = {
  work: <Briefcase size={15} />,
  freelance: <Globe size={15} />,
  workout: <Zap size={15} />,
  learning: <Globe size={15} />,
  reading: <BookOpen size={15} />,
};

export default function Sidebar({ activeView, setActiveView, user, lists, tags, onAddList, onAddTag, open, onClose }: SidebarProps) {
  const navItems = [
    { id: 'allday', label: 'All day', icon: <Calendar size={16} /> },
    { id: 'today', label: 'Today', icon: <Sun size={16} /> },
    { id: 'tomorrow', label: 'Tomorrow', icon: <CalendarDays size={16} /> },
    { id: 'next7', label: 'Next 7 days', icon: <CalendarDays size={16} /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox size={16} /> },
  ];

  const bottomItems = [
    { id: 'completed', label: 'Completed', icon: <CheckCircle size={16} /> },
    { id: 'trash', label: 'Trash', icon: <Trash2 size={16} /> },
    { id: 'summary', label: 'Summary', icon: <BarChart3 size={16} /> },
  ];

  const handleNav = (id: string) => {
    setActiveView(id);
    onClose();
  };

  const sidebarContent = (
    <aside
      className="flex flex-col h-full"
      style={{ width: 240, background: '#FFF8F0', borderRight: '1px solid #F0E8E0' }}
    >
      {/* Logo + close button */}
      <div className="flex items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #FF9A5C, #FF6B6B)' }}
          >T</div>
          <span className="font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif', fontSize: 16 }}>TaskFlow</span>
        </div>
        {/* Close button — always visible so users can close on all sizes */}
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-orange-50 transition-colors"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Home icon strip */}
      <div className="flex items-center gap-2 px-4 pb-3">
        <button
          onClick={() => handleNav('home')}
          className={`p-2 rounded-xl transition-all ${
            activeView === 'home' ? 'bg-orange-100 text-orange-500' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Home size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-2">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => handleNav(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
              activeView === item.id
                ? 'bg-white text-gray-800 font-semibold shadow-sm'
                : 'text-gray-500 hover:bg-white hover:text-gray-700'
            }`}
          >
            <span className={activeView === item.id ? 'text-orange-400' : 'text-gray-400'}>{item.icon}</span>
            {item.label}
          </button>
        ))}

        {/* Lists */}
        <div className="pt-4 pb-1">
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Lists</span>
            <button onClick={onAddList} className="text-gray-400 hover:text-orange-400 transition-colors p-1 rounded-lg hover:bg-orange-50">
              <Plus size={14} />
            </button>
          </div>
          {lists.map(list => (
            <button
              key={list.id}
              onClick={() => handleNav(`list-${list.id}`)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                activeView === `list-${list.id}`
                  ? 'bg-white text-gray-800 font-semibold shadow-sm'
                  : 'text-gray-500 hover:bg-white hover:text-gray-700'
              }`}
            >
              <span style={{ color: list.color }}>
                {listIcons[list.name.toLowerCase()] || <Briefcase size={15} />}
              </span>
              <span className="truncate">{list.name}</span>
            </button>
          ))}
          {lists.length === 0 && (
            <p className="text-xs text-gray-300 px-3 py-1">No lists yet</p>
          )}
        </div>

        {/* Tags */}
        <div className="pt-2 pb-1">
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tags</span>
            <button onClick={onAddTag} className="text-gray-400 hover:text-orange-400 transition-colors p-1 rounded-lg hover:bg-orange-50">
              <Plus size={14} />
            </button>
          </div>
          {tags.map(tag => (
            <button
              key={tag.id}
              onClick={() => handleNav(`tag-${tag.id}`)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                activeView === `tag-${tag.id}`
                  ? 'bg-white text-gray-800 font-semibold shadow-sm'
                  : 'text-gray-500 hover:bg-white hover:text-gray-700'
              }`}
            >
              <Tag size={14} style={{ color: tag.color }} />
              <span className="truncate">{tag.name}</span>
            </button>
          ))}
          {tags.length === 0 && (
            <p className="text-xs text-gray-300 px-3 py-1">No tags yet</p>
          )}
        </div>

        {/* Bottom nav */}
        <div className="pt-2">
          {bottomItems.map(item => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                activeView === item.id
                  ? 'bg-white text-gray-800 font-semibold shadow-sm'
                  : 'text-gray-500 hover:bg-white hover:text-gray-700'
              }`}
            >
              <span className={activeView === item.id ? 'text-orange-400' : 'text-gray-400'}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t" style={{ borderColor: '#F0E8E0' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #FF9A5C, #C47AFF)' }}
          >
            {(user.displayName || user.email || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-700 truncate">{user.displayName || 'User'}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
          <button
            onClick={logOut}
            className="text-gray-400 hover:text-red-400 transition-colors p-1.5 rounded-xl hover:bg-red-50"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Overlay backdrop for mobile/tablet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black bg-opacity-40 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar drawer — slides in from left on mobile/tablet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="sidebar"
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full z-50 shadow-2xl lg:relative lg:shadow-none lg:z-auto"
            style={{ width: 240 }}
          >
            {sidebarContent}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
