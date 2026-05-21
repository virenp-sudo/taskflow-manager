import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppUser } from '../lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Menu, LayoutList, Bell, Flame, Trash2, RotateCcw, X, CheckCircle, Clock, ListTodo } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import HabitCard from '../components/HabitCard';
import ReminderCard from '../components/ReminderCard';
import TaskCard from '../components/TaskCard';
import RightPanel from '../components/RightPanel';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import SummaryView from '../components/SummaryView';

interface DashboardProps { user: AppUser; }

const EMOJI_OPTIONS = ['🎯','💪','📚','🍎','🏃','🎨','🎵','💡','🌟','🧘','🏋️','🎸','📝','🌿','🔬','☕','🚀','🎓','💼','🌈'];
const TAG_COLORS  = ['#6C63FF','#FF6B6B','#FF9A5C','#4CAF50','#2196F3','#E91E63','#9C27B0','#00BCD4'];
const LIST_COLORS = ['#FF9A5C','#6C63FF','#4CAF50','#2196F3','#FF6B6B','#9C27B0'];

const EMPTY_HABIT    = { title: '', time_start: '07:00', time_end: '08:00', emoji: '🎯' };
const EMPTY_REMINDER = { title: '', description: '', location: '', time: '09:00', tag_id: '', list_id: '' };
const EMPTY_TASK     = { title: '', description: '', status: 'todo', tag_id: '', list_id: '', due_date: '' };

function useRipple() {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const trigger = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setRipples(r => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples(r => r.filter(x => x.id !== id)), 600);
  };
  return { ripples, trigger };
}

function PBtn({ onClick, children, className, style, disabled }: any) {
  const { ripples, trigger } = useRipple();
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.93 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      onClick={(e) => { if (!disabled) { trigger(e); onClick?.(e); } }}
      disabled={disabled}
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      {children}
      {ripples.map(r => (
        <span key={r.id} className="pointer-events-none absolute rounded-full bg-white opacity-30 animate-ping"
          style={{ left: r.x - 12, top: r.y - 12, width: 24, height: 24 }} />
      ))}
    </motion.button>
  );
}

async function api(url: string, method: string, body?: object) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `${method} ${url} failed`);
  return json;
}

export default function Dashboard({ user }: DashboardProps) {
  const uid = user.uid;

    const [activeView, setActiveView]         = useState('today');
  const [sidebarOpen, setSidebarOpen]       = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [search, setSearch]                 = useState('');
  const [loading, setLoading]               = useState(true);
  const [saving, setSaving]                 = useState(false);

    const [habits, setHabits]                 = useState<any[]>([]);
  const [reminders, setReminders]           = useState<any[]>([]);
  const [tasks, setTasks]                   = useState<any[]>([]);
  const [lists, setLists]                   = useState<any[]>([]);
  const [tags, setTags]                     = useState<any[]>([]);
  const [checklistItems, setChecklistItems] = useState<any[]>([]);

    const [habitModal, setHabitModal]       = useState(false);
  const [reminderModal, setReminderModal] = useState(false);
  const [taskModal, setTaskModal]         = useState(false);
  const [listModal, setListModal]         = useState(false);
  const [tagModal, setTagModal]           = useState(false);

    const [editingHabit, setEditingHabit]       = useState<any>(null);
  const [editingReminder, setEditingReminder] = useState<any>(null);
  const [editingTask, setEditingTask]         = useState<any>(null);

    const [habitForm, setHF]    = useState({ ...EMPTY_HABIT });
  const [reminderForm, setRF] = useState({ ...EMPTY_REMINDER });
  const [taskForm, setTF]     = useState({ ...EMPTY_TASK });
  const [listForm, setLF]     = useState({ name: '', color: LIST_COLORS[0] });
  const [tagForm, setGF]      = useState({ name: '', color: TAG_COLORS[0] });

    const [confirm, setConfirm] = useState<{ open: boolean; title: string; message: string; onConfirm: () => void }>({
    open: false, title: '', message: '', onConfirm: () => {},
  });

    useEffect(() => {
    const fn = () => { if (window.innerWidth >= 1024) { setSidebarOpen(false); setRightPanelOpen(false); } };
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

    const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [h, r, t, l, tg, cl] = await Promise.all([
        fetch(`/api/habits?uid=${uid}`).then(r => r.json()),
        fetch(`/api/reminders?uid=${uid}`).then(r => r.json()),
        fetch(`/api/tasks?uid=${uid}`).then(r => r.json()),
        fetch(`/api/lists?uid=${uid}`).then(r => r.json()),
        fetch(`/api/tags?uid=${uid}`).then(r => r.json()),
        fetch(`/api/checklist?uid=${uid}`).then(r => r.json()),
      ]);
      setHabits(Array.isArray(h) ? h : []);
      setReminders(Array.isArray(r) ? r : []);
      setTasks(Array.isArray(t) ? t : []);
      setLists(Array.isArray(l) ? l : []);
      setTags(Array.isArray(tg) ? tg : []);
      setChecklistItems(Array.isArray(cl) ? cl : []);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  }, [uid]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

    const today    = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const next7    = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const activeTasks = tasks.filter(t => !t.deleted);
  const trashedTasks = tasks.filter(t => t.deleted);

  const filteredActiveTasks = activeTasks.filter(t => {
    if (search) return (
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase())
    );
    if (activeView === 'today' || activeView === 'home') return !t.due_date || t.due_date === today;
    if (activeView === 'tomorrow')  return t.due_date === tomorrow;
    if (activeView === 'next7')     return t.due_date && t.due_date >= today && t.due_date <= next7;
    if (activeView === 'inbox')     return true; // all active tasks
    if (activeView === 'completed') return t.status === 'completed';
    if (activeView === 'allday')    return true;
    if (activeView.startsWith('list-')) return t.list_id === parseInt(activeView.split('-')[1]);
    if (activeView.startsWith('tag-'))  return t.tag_id  === parseInt(activeView.split('-')[1]);
    return true;
  });

  const todoTasks       = filteredActiveTasks.filter(t => t.status === 'todo');
  const inProgressTasks = filteredActiveTasks.filter(t => t.status === 'inprogress');
  const completedTasks  = filteredActiveTasks.filter(t => t.status === 'completed');

    const askConfirm = (title: string, message: string, onConfirm: () => void) =>
    setConfirm({ open: true, title, message, onConfirm });

    const openNewHabit = () => { setEditingHabit(null); setHF({ ...EMPTY_HABIT }); setHabitModal(true); };
  const openEditHabit = (h: any) => {
    setEditingHabit(h);
    setHF({ title: h.title, time_start: h.time_start, time_end: h.time_end, emoji: h.emoji });
    setHabitModal(true);
  };
  const saveHabit = async () => {
    if (!habitForm.title.trim()) { toast.error('Habit name is required'); return; }
    setSaving(true);
    setHabitModal(false);
    try {
      if (editingHabit) {
        const updated = { ...editingHabit, ...habitForm };
        setHabits(prev => prev.map(h => h.id === editingHabit.id ? updated : h));
        await api('/api/habits', 'PUT', { ...habitForm, id: editingHabit.id, uid });
        toast.success('Habit updated!');
      } else {
        await api('/api/habits', 'POST', { ...habitForm, uid });
        toast.success('Habit added! 🎯');
      }
      setEditingHabit(null);
      fetchAll();
    } catch (e: any) { toast.error(e.message); fetchAll(); }
    finally { setSaving(false); }
  };
  const deleteHabit = (id: number) =>
    askConfirm('Delete Habit', 'This habit will be permanently removed.', async () => {
      setHabits(prev => prev.filter(h => h.id !== id));
      try { await api('/api/habits', 'DELETE', { id }); toast.success('Habit deleted'); fetchAll(); }
      catch (e: any) { toast.error(e.message); fetchAll(); }
    });

    const openNewReminder = () => { setEditingReminder(null); setRF({ ...EMPTY_REMINDER }); setReminderModal(true); };
  const openEditReminder = (r: any) => {
    setEditingReminder(r);
    setRF({ title: r.title, description: r.description || '', location: r.location || '', time: r.time || '09:00', tag_id: r.tag_id ? String(r.tag_id) : '', list_id: r.list_id ? String(r.list_id) : '' });
    setReminderModal(true);
  };
  const saveReminder = async () => {
    if (!reminderForm.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    setReminderModal(false);
    try {
      if (editingReminder) {
        await api('/api/reminders', 'PUT', { ...reminderForm, id: editingReminder.id, uid });
        toast.success('Reminder updated!');
      } else {
        await api('/api/reminders', 'POST', { ...reminderForm, uid });
        toast.success('Reminder added! 🔔');
      }
      setEditingReminder(null);
      fetchAll();
    } catch (e: any) { toast.error(e.message); fetchAll(); }
    finally { setSaving(false); }
  };
  const deleteReminder = (id: number) =>
    askConfirm('Delete Reminder', 'This reminder will be permanently removed.', async () => {
      setReminders(prev => prev.filter(r => r.id !== id));
      try { await api('/api/reminders', 'DELETE', { id }); toast.success('Reminder deleted'); fetchAll(); }
      catch (e: any) { toast.error(e.message); fetchAll(); }
    });

    const openNewTask = (defaultStatus = 'todo') => {
    setEditingTask(null);
    setTF({ ...EMPTY_TASK, status: defaultStatus });
    setTaskModal(true);
  };
  const openEditTask = (t: any) => {
    setEditingTask(t);
    setTF({
      title: t.title, description: t.description || '', status: t.status,
      tag_id: t.tag_id != null ? String(t.tag_id) : '',
      list_id: t.list_id != null ? String(t.list_id) : '',
      due_date: t.due_date || '',
    });
    setTaskModal(true);
  };
  const saveTask = async () => {
    if (!taskForm.title.trim()) { toast.error('Task title is required'); return; }
    setSaving(true);
    setTaskModal(false);
    try {
      if (editingTask) {
        const tagObj  = tags.find(tg => tg.id === parseInt(taskForm.tag_id));
        const listObj = lists.find(l  => l.id  === parseInt(taskForm.list_id));
        const optimistic = {
          ...editingTask, ...taskForm,
          tag_id:   taskForm.tag_id  ? parseInt(taskForm.tag_id)  : null,
          list_id:  taskForm.list_id ? parseInt(taskForm.list_id) : null,
          tag_name:  tagObj?.name  || '',
          tag_color: tagObj?.color || '#999',
          list_name: listObj?.name || '',
        };
        setTasks(prev => prev.map(t => t.id === editingTask.id ? optimistic : t));
        await api('/api/tasks', 'PUT', { ...taskForm, id: editingTask.id, uid });
        toast.success('Task updated! ✏️');
      } else {
        await api('/api/tasks', 'POST', { ...taskForm, uid });
        toast.success('Task created! ✅');
      }
      setEditingTask(null);
      fetchAll();
    } catch (e: any) { toast.error(e.message); fetchAll(); }
    finally { setSaving(false); }
  };
  const deleteTask = (id: number) =>
    askConfirm('Move to Trash', 'This task will be moved to Trash. You can restore it later.', async () => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, deleted: true } : t));
      try { await api('/api/tasks', 'DELETE', { id }); toast.success('Moved to Trash 🗑️'); fetchAll(); }
      catch (e: any) { toast.error(e.message); fetchAll(); }
    });
  const restoreTask = async (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, deleted: false } : t));
    try { await api('/api/tasks_restore', 'POST', { id }); toast.success('Task restored! ↩️'); fetchAll(); }
    catch (e: any) { toast.error(e.message); fetchAll(); }
  };
  const permanentDelete = (id: number) =>
    askConfirm('Permanently Delete', 'This cannot be undone. The task will be gone forever.', async () => {
      setTasks(prev => prev.filter(t => t.id !== id));
      try { await api('/api/tasks_restore', 'DELETE', { id }); toast.success('Permanently deleted'); fetchAll(); }
      catch (e: any) { toast.error(e.message); fetchAll(); }
    });

  const changeTaskStatus = async (id: number, status: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    try {
      await api('/api/tasks', 'PUT', { id, status, uid });
      const labels: Record<string, string> = { todo: 'To Do', inprogress: 'In Progress', completed: 'Completed ✅' };
      toast.success(`Moved to ${labels[status]}`);
      fetchAll();
    } catch (e: any) { toast.error(e.message); fetchAll(); }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId;
    if (['todo','inprogress','completed'].includes(newStatus)) {
      const taskId = parseInt(result.draggableId);
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== newStatus) await changeTaskStatus(taskId, newStatus);
    }
  };

    const saveList = async () => {
    if (!listForm.name.trim()) { toast.error('List name is required'); return; }
    setSaving(true);
    setListModal(false);
    try {
      await api('/api/lists', 'POST', { ...listForm, uid });
      toast.success('List created!');
      setLF({ name: '', color: LIST_COLORS[0] });
      fetchAll();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

    const saveTag = async () => {
    if (!tagForm.name.trim()) { toast.error('Tag name is required'); return; }
    setSaving(true);
    setTagModal(false);
    try {
      await api('/api/tags', 'POST', { ...tagForm, uid });
      toast.success('Tag created!');
      setGF({ name: '', color: TAG_COLORS[0] });
      fetchAll();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

    const toggleChecklist = async (id: number, done: boolean) => {
    setChecklistItems(prev => prev.map(i => i.id === id ? { ...i, done } : i));
    try { await api('/api/checklist', 'PUT', { id, done }); }
    catch (e: any) { toast.error(e.message); fetchAll(); }
  };
  const addChecklist = async (text: string) => {
    const tempId = -Date.now();
    setChecklistItems(prev => [...prev, { id: tempId, text, done: false }]);
    try { await api('/api/checklist', 'POST', { text, uid }); fetchAll(); }
    catch (e: any) { toast.error(e.message); setChecklistItems(prev => prev.filter(i => i.id !== tempId)); }
  };
  const deleteChecklistItem = async (id: number) => {
    setChecklistItems(prev => prev.filter(i => i.id !== id));
    try { await api('/api/checklist', 'DELETE', { id }); }
    catch (e: any) { toast.error(e.message); fetchAll(); }
  };
  const markAllDone = async () => {
    const pending = checklistItems.filter(i => !i.done);
    if (!pending.length) { toast('All done already! 🎉'); return; }
    setChecklistItems(prev => prev.map(i => ({ ...i, done: true })));
    try {
      await Promise.all(pending.map(i => api('/api/checklist', 'PUT', { id: i.id, done: true })));
      toast.success('All items marked done! 🎉');
    } catch (e: any) { toast.error(e.message); fetchAll(); }
  };

    const getViewTitle = () => {
    const m: Record<string, string> = {
      today: "Today's Activities", home: "Today's Activities",
      tomorrow: "Tomorrow's Activities", next7: 'Next 7 Days',
      inbox: 'All Tasks', completed: 'Completed Tasks',
      trash: 'Trash', summary: 'Summary', allday: 'All Day',
    };
    if (m[activeView]) return m[activeView];
    if (activeView.startsWith('list-')) { const l = lists.find(x => x.id === parseInt(activeView.split('-')[1])); return l?.name || 'List'; }
    if (activeView.startsWith('tag-'))  { const t = tags.find(x => x.id  === parseInt(activeView.split('-')[1])); return `#${t?.name || 'Tag'}`; }
    return 'Activities';
  };

  const showHabitsReminders = ['today','home','allday'].includes(activeView);
  const isTrash     = activeView === 'trash';
  const isCompleted = activeView === 'completed';
  const isSummary   = activeView === 'summary';
  const showKanban  = !isSummary && !isTrash && !isCompleted;

    const inp = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm bg-white transition-shadow';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#FFF8F0', fontFamily: 'Nunito, sans-serif' }}>
      <Toaster position="top-right" toastOptions={{
        style: { fontFamily: 'Nunito, sans-serif', fontSize: 13, borderRadius: 14, padding: '10px 16px' },
        success: { iconTheme: { primary: '#4CAF50', secondary: '#fff' } },
        error:   { iconTheme: { primary: '#FF6B6B', secondary: '#fff' } },
      }} />

      <Sidebar
        activeView={activeView} setActiveView={v => { setActiveView(v); setSearch(''); }}
        user={user} lists={lists} tags={tags}
        onAddList={() => { setListModal(true); setSidebarOpen(false); }}
        onAddTag={()  => { setTagModal(true);  setSidebarOpen(false); }}
        open={sidebarOpen} onClose={() => setSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3 flex-shrink-0"
          style={{ borderBottom: '1px solid #F0E8E0', background: '#FFFAF5' }}>
          <PBtn onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl hover:bg-orange-50 transition-colors flex-shrink-0">
            <Menu size={20} className="text-gray-600" />
          </PBtn>

          <div className="flex-1 flex items-center gap-2 bg-white rounded-2xl px-3 py-2 border border-gray-100 min-w-0 transition-shadow focus-within:shadow-md focus-within:border-orange-200">
            <Search size={15} className="text-gray-400 flex-shrink-0" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks, habits, reminders…"
              className="flex-1 text-sm text-gray-700 outline-none bg-transparent min-w-0" />
            <AnimatePresence>
              {search && (
                <motion.button initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                  onClick={() => setSearch('')} className="text-gray-300 hover:text-gray-500 flex-shrink-0">
                  <X size={14} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <PBtn onClick={() => setRightPanelOpen(true)}
            className="xl:hidden p-2 rounded-xl hover:bg-orange-50 transition-colors flex-shrink-0">
            <LayoutList size={20} className="text-gray-500" />
          </PBtn>

          <div className="flex items-center gap-2 flex-shrink-0">
            <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-default"
              style={{ background: 'linear-gradient(135deg,#FF9A5C,#C47AFF)' }}>
              {(user.displayName || user.email || 'U')[0].toUpperCase()}
            </motion.div>
            <span className="hidden sm:block text-sm font-semibold text-gray-700 max-w-[100px] truncate">
              {user.displayName || 'User'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5">

          {/* Page header */}
          <motion.div layout className="flex items-start sm:items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">{getViewTitle()}</h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5 hidden sm:block">
                {isTrash ? 'Items here can be restored or permanently deleted.' :
                 isCompleted ? 'All your completed tasks.' :
                 isSummary ? 'Your productivity at a glance.' :
                 'Manage your habits, reminders, events & activities.'}
              </p>
            </div>
            {!isTrash && !isSummary && !isCompleted && (
              <PBtn onClick={() => openNewTask()}
                className="flex items-center gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
                <Plus size={15} />
                <span>New Task</span>
              </PBtn>
            )}
          </motion.div>

          {/* Search banner */}
          <AnimatePresence>
            {search && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className="mb-4 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between"
                style={{ background: '#FFF3E8', color: '#FF9A5C' }}>
                <span>{filteredActiveTasks.length} result{filteredActiveTasks.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;</span>
                <button onClick={() => setSearch('')} className="text-orange-300 hover:text-orange-500"><X size={14} /></button>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-10 h-10 rounded-full border-4 border-orange-200 border-t-orange-400" />
              <p className="text-sm text-gray-400">Loading your workspace…</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={activeView} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>

                {}
                {isSummary && (
                  <SummaryView tasks={activeTasks} habits={habits} reminders={reminders}
                    lists={lists} tags={tags} checklistItems={checklistItems} onNavigate={v => { setActiveView(v); setSearch(''); }} />
                )}

                {}
                {isTrash && (
                  <div className="space-y-3">
                    {trashedTasks.length === 0 ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-gray-200 text-center">
                        <div className="text-5xl mb-3">🗑️</div>
                        <p className="text-gray-400 font-medium">Trash is empty</p>
                        <p className="text-sm text-gray-300 mt-1">Deleted tasks appear here</p>
                      </motion.div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-gray-400">{trashedTasks.length} item{trashedTasks.length !== 1 ? 's' : ''} in trash</p>
                          <PBtn onClick={() => askConfirm('Empty Trash', 'Permanently delete all trashed tasks? This cannot be undone.', async () => {
                            setTasks(prev => prev.filter(t => !t.deleted));
                            await Promise.all(trashedTasks.map(t => api('/api/tasks_restore', 'DELETE', { id: t.id })));
                            toast.success('Trash emptied');
                            fetchAll();
                          })}
                            className="text-xs text-red-400 hover:text-red-600 font-semibold px-3 py-1.5 rounded-xl hover:bg-red-50 transition-colors">
                            Empty Trash
                          </PBtn>
                        </div>
                        {trashedTasks.map((task, i) => (
                          <motion.div key={task.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-500 text-sm truncate line-through">{task.title}</p>
                              {task.description && <p className="text-xs text-gray-300 truncate mt-0.5">{task.description}</p>}
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                  style={{ background: task.status === 'completed' ? '#E8F8EE' : task.status === 'inprogress' ? '#FFF3E8' : '#F0EEFF',
                                           color:      task.status === 'completed' ? '#4CAF50' : task.status === 'inprogress' ? '#FF9A5C'  : '#6C63FF' }}>
                                  {task.status === 'completed' ? 'Completed' : task.status === 'inprogress' ? 'In Progress' : 'To Do'}
                                </span>
                                {task.due_date && <span className="text-xs text-gray-300">📅 {task.due_date}</span>}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <PBtn onClick={() => restoreTask(task.id)}
                                className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-semibold px-3 py-1.5 rounded-xl hover:bg-green-50 transition-colors">
                                <RotateCcw size={13} /> Restore
                              </PBtn>
                              <PBtn onClick={() => permanentDelete(task.id)}
                                className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-semibold px-3 py-1.5 rounded-xl hover:bg-red-50 transition-colors">
                                <Trash2 size={13} /> Delete
                              </PBtn>
                            </div>
                          </motion.div>
                        ))}
                      </>
                    )}
                  </div>
                )}

                {}
                {isCompleted && (
                  <div className="space-y-2">
                    {completedTasks.length === 0 ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-16 rounded-2xl border-2 border-dashed border-green-100 text-center">
                        <div className="text-5xl mb-3">🎉</div>
                        <p className="text-gray-400 font-medium">No completed tasks yet</p>
                        <p className="text-sm text-gray-300 mt-1">Complete some tasks and they'll show up here</p>
                      </motion.div>
                    ) : (
                      <>
                        <p className="text-sm text-gray-400 mb-3">{completedTasks.length} completed task{completedTasks.length !== 1 ? 's' : ''}</p>
                        {completedTasks.map((task, i) => (
                          <motion.div key={task.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                              <CheckCircle size={14} className="text-green-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-500 text-sm truncate line-through">{task.title}</p>
                              {task.description && <p className="text-xs text-gray-400 truncate mt-0.5">{task.description}</p>}
                              <div className="flex items-center gap-2 mt-1">
                                {task.tag_name && (
                                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                    style={{ background: (task.tag_color || '#999') + '20', color: task.tag_color || '#999' }}>
                                    {task.tag_name}
                                  </span>
                                )}
                                {task.list_name && <span className="text-xs text-gray-400">📋 {task.list_name}</span>}
                                {task.due_date  && <span className="text-xs text-gray-300">📅 {task.due_date}</span>}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <PBtn onClick={() => changeTaskStatus(task.id, 'todo')}
                                className="text-xs text-orange-400 hover:text-orange-600 font-semibold px-3 py-1.5 rounded-xl hover:bg-orange-50 transition-colors">
                                Reopen
                              </PBtn>
                              <PBtn onClick={() => deleteTask(task.id)}
                                className="text-xs text-red-400 hover:text-red-600 font-semibold p-1.5 rounded-xl hover:bg-red-50 transition-colors">
                                <Trash2 size={13} />
                              </PBtn>
                            </div>
                          </motion.div>
                        ))}
                      </>
                    )}
                  </div>
                )}

                {}
                {showHabitsReminders && (
                  <section className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                        <Flame size={18} className="text-orange-400" /> Habits
                        <span className="text-xs text-gray-400 font-normal bg-gray-100 px-2 py-0.5 rounded-full">{habits.length}</span>
                      </h2>
                      <PBtn onClick={openNewHabit}
                        className="flex items-center gap-1 text-xs sm:text-sm text-orange-400 font-semibold hover:text-orange-500 transition-colors px-2 py-1 rounded-xl hover:bg-orange-50">
                        <Plus size={14} /> Add
                      </PBtn>
                    </div>
                    {habits.length === 0 ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-10 rounded-2xl border-2 border-dashed border-orange-100 text-center">
                        <div className="text-4xl mb-2">💡</div>
                        <p className="text-sm text-gray-400 mb-3">Build your daily routine</p>
                        <PBtn onClick={openNewHabit}
                          className="px-4 py-2 rounded-xl text-white text-sm font-semibold"
                          style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
                          Add First Habit
                        </PBtn>
                      </motion.div>
                    ) : (
                      <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollSnapType: 'x mandatory' }}>
                        {habits.map(h => (
                          <div key={h.id} style={{ scrollSnapAlign: 'start', flexShrink: 0 }}>
                            <HabitCard habit={h} onEdit={openEditHabit} onDelete={deleteHabit} />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {}
                {showHabitsReminders && (
                  <section className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                        <Bell size={18} className="text-blue-400" /> Reminders
                        <span className="text-xs text-gray-400 font-normal bg-gray-100 px-2 py-0.5 rounded-full">{reminders.length}</span>
                      </h2>
                      <PBtn onClick={openNewReminder}
                        className="flex items-center gap-1 text-xs sm:text-sm text-orange-400 font-semibold hover:text-orange-500 transition-colors px-2 py-1 rounded-xl hover:bg-orange-50">
                        <Plus size={14} /> Add
                      </PBtn>
                    </div>
                    {reminders.length === 0 ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-10 rounded-2xl border-2 border-dashed border-blue-100 text-center">
                        <div className="text-4xl mb-2">🔔</div>
                        <p className="text-sm text-gray-400 mb-3">Stay on top of everything</p>
                        <PBtn onClick={openNewReminder}
                          className="px-4 py-2 rounded-xl text-white text-sm font-semibold"
                          style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
                          Add First Reminder
                        </PBtn>
                      </motion.div>
                    ) : (
                      <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollSnapType: 'x mandatory' }}>
                        {reminders.map(r => (
                          <div key={r.id} style={{ scrollSnapAlign: 'start', flexShrink: 0 }}>
                            <ReminderCard reminder={r} onEdit={openEditReminder} onDelete={deleteReminder} />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {}
                {showKanban && (
                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
                        <ListTodo size={18} className="text-purple-400" /> To Do List
                      </h2>
                    </div>
                    <DragDropContext onDragEnd={onDragEnd}>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                        {[
                          { id: 'todo',       label: 'To Do',       count: todoTasks.length,       color: '#6C63FF', tasks: todoTasks },
                          { id: 'inprogress', label: 'In Progress', count: inProgressTasks.length, color: '#FF9A5C', tasks: inProgressTasks },
                          { id: 'completed',  label: 'Completed',   count: completedTasks.length,  color: '#4CAF50', tasks: completedTasks },
                        ].map(col => (
                          <motion.div key={col.id} layout className="bg-white rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <motion.div className="w-1 h-5 rounded-full" style={{ background: col.color }}
                                  animate={{ scaleY: col.count > 0 ? [1, 1.2, 1] : 1 }} transition={{ duration: 0.3 }} />
                                <span className="font-bold text-gray-700 text-sm">{col.label}</span>
                                <motion.span key={col.count} initial={{ scale: 1.4 }} animate={{ scale: 1 }}
                                  className="text-xs px-2 py-0.5 rounded-full font-bold"
                                  style={{ background: col.color + '18', color: col.color }}>
                                  {col.count}
                                </motion.span>
                              </div>
                              <PBtn onClick={() => openNewTask(col.id)}
                                className="text-gray-400 hover:text-orange-400 p-1.5 rounded-lg hover:bg-orange-50 transition-colors">
                                <Plus size={15} />
                              </PBtn>
                            </div>
                            <Droppable droppableId={col.id}>
                              {(provided, snapshot) => (
                                <div ref={provided.innerRef} {...provided.droppableProps}
                                  className={`flex-1 min-h-20 rounded-xl transition-all ${snapshot.isDraggingOver ? 'bg-orange-50 ring-2 ring-orange-200' : ''}`}>
                                  <AnimatePresence>
                                    {col.tasks.map((task, index) => (
                                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                                        {(provided, snapshot) => (
                                          <div style={{ opacity: snapshot.isDragging ? 0.85 : 1 }}>
                                            <TaskCard task={task} onEdit={openEditTask} onDelete={deleteTask}
                                              onStatusChange={changeTaskStatus} provided={provided} />
                                          </div>
                                        )}
                                      </Draggable>
                                    ))}
                                  </AnimatePresence>
                                  {provided.placeholder}
                                  {col.tasks.length === 0 && !snapshot.isDraggingOver && (
                                    <PBtn onClick={() => openNewTask(col.id)}
                                      className="w-full text-center text-gray-300 text-xs py-6 border-2 border-dashed border-gray-100 rounded-xl hover:border-orange-200 hover:text-orange-300 transition-colors">
                                      + Add task
                                    </PBtn>
                                  )}
                                </div>
                              )}
                            </Droppable>
                          </motion.div>
                        ))}
                      </div>
                    </DragDropContext>
                  </section>
                )}

              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* Right Panel */}
      <RightPanel
        tasks={activeTasks} lists={lists} tags={tags}
        checklistItems={checklistItems}
        onToggleChecklist={toggleChecklist}
        onAddChecklist={addChecklist}
        onDeleteChecklist={deleteChecklistItem}
        onMarkAllDone={markAllDone}
        open={rightPanelOpen} onClose={() => setRightPanelOpen(false)}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirm.open} title={confirm.title} message={confirm.message}
        onConfirm={() => { confirm.onConfirm(); setConfirm(c => ({ ...c, open: false })); }}
        onCancel={() => setConfirm(c => ({ ...c, open: false }))}
      />

      {}
      <Modal open={habitModal} onClose={() => { setHabitModal(false); setEditingHabit(null); }}
        title={editingHabit ? 'Edit Habit' : 'New Habit'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Habit Name *</label>
            <input value={habitForm.title} onChange={e => setHF(f => ({ ...f, title: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && saveHabit()}
              placeholder="e.g. Morning Run" className={inp} autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Start Time</label>
              <input type="time" value={habitForm.time_start} onChange={e => setHF(f => ({ ...f, time_start: e.target.value }))} className={inp} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">End Time</label>
              <input type="time" value={habitForm.time_end} onChange={e => setHF(f => ({ ...f, time_end: e.target.value }))} className={inp} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Emoji</label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(e => (
                <motion.button key={e} whileTap={{ scale: 0.85 }} onClick={() => setHF(f => ({ ...f, emoji: e }))}
                  className={`text-xl p-2 rounded-xl transition-all ${habitForm.emoji === e ? 'bg-orange-100 ring-2 ring-orange-300 scale-110' : 'hover:bg-gray-100'}`}>
                  {e}
                </motion.button>
              ))}
            </div>
          </div>
          <PBtn onClick={saveHabit} disabled={saving}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            {saving ? 'Saving…' : editingHabit ? '✓ Update Habit' : '+ Add Habit'}
          </PBtn>
        </div>
      </Modal>

      {}
      <Modal open={reminderModal} onClose={() => { setReminderModal(false); setEditingReminder(null); }}
        title={editingReminder ? 'Edit Reminder' : 'New Reminder'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Title *</label>
            <input value={reminderForm.title} onChange={e => setRF(f => ({ ...f, title: e.target.value }))}
              placeholder="Reminder title" className={inp} autoFocus />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea value={reminderForm.description} onChange={e => setRF(f => ({ ...f, description: e.target.value }))}
              placeholder="Details…" rows={3} className={`${inp} resize-none`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
              <input value={reminderForm.location} onChange={e => setRF(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Office" className={inp} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Time</label>
              <input type="time" value={reminderForm.time} onChange={e => setRF(f => ({ ...f, time: e.target.value }))} className={inp} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">List</label>
              <select value={reminderForm.list_id} onChange={e => setRF(f => ({ ...f, list_id: e.target.value }))} className={inp}>
                <option value="">None</option>
                {lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tag</label>
              <select value={reminderForm.tag_id} onChange={e => setRF(f => ({ ...f, tag_id: e.target.value }))} className={inp}>
                <option value="">None</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <PBtn onClick={saveReminder} disabled={saving}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            {saving ? 'Saving…' : editingReminder ? '✓ Update Reminder' : '+ Add Reminder'}
          </PBtn>
        </div>
      </Modal>

      {}
      <Modal open={taskModal} onClose={() => { setTaskModal(false); setEditingTask(null); }}
        title={editingTask ? 'Edit Task' : 'New Task'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Title *</label>
            <input value={taskForm.title} onChange={e => setTF(f => ({ ...f, title: e.target.value }))}
              placeholder="What needs to be done?" className={inp} autoFocus />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea value={taskForm.description} onChange={e => setTF(f => ({ ...f, description: e.target.value }))}
              placeholder="Add details…" rows={3} className={`${inp} resize-none`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
              <select value={taskForm.status} onChange={e => setTF(f => ({ ...f, status: e.target.value }))} className={inp}>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Due Date</label>
              <input type="date" value={taskForm.due_date} onChange={e => setTF(f => ({ ...f, due_date: e.target.value }))} className={inp} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">List</label>
              <select value={taskForm.list_id} onChange={e => setTF(f => ({ ...f, list_id: e.target.value }))} className={inp}>
                <option value="">None</option>
                {lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tag</label>
              <select value={taskForm.tag_id} onChange={e => setTF(f => ({ ...f, tag_id: e.target.value }))} className={inp}>
                <option value="">None</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <PBtn onClick={saveTask} disabled={saving}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            {saving ? 'Saving…' : editingTask ? '✓ Update Task' : '+ Create Task'}
          </PBtn>
        </div>
      </Modal>

      {}
      <Modal open={listModal} onClose={() => setListModal(false)} title="New List">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">List Name *</label>
            <input value={listForm.name} onChange={e => setLF(f => ({ ...f, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && saveList()}
              placeholder="e.g. Personal, Work…" className={inp} autoFocus />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Color</label>
            <div className="flex gap-3 flex-wrap">
              {LIST_COLORS.map(c => (
                <motion.button key={c} whileTap={{ scale: 0.85 }} onClick={() => setLF(f => ({ ...f, color: c }))}
                  className={`w-9 h-9 rounded-full transition-all ${listForm.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <PBtn onClick={saveList} disabled={saving}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            {saving ? 'Creating…' : '+ Create List'}
          </PBtn>
        </div>
      </Modal>

      {}
      <Modal open={tagModal} onClose={() => setTagModal(false)} title="New Tag">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tag Name *</label>
            <input value={tagForm.name} onChange={e => setGF(f => ({ ...f, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && saveTag()}
              placeholder="e.g. urgent, design…" className={inp} autoFocus />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Color</label>
            <div className="flex gap-3 flex-wrap">
              {TAG_COLORS.map(c => (
                <motion.button key={c} whileTap={{ scale: 0.85 }} onClick={() => setGF(f => ({ ...f, color: c }))}
                  className={`w-9 h-9 rounded-full transition-all ${tagForm.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <PBtn onClick={saveTag} disabled={saving}
            className="w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            {saving ? 'Creating…' : '+ Create Tag'}
          </PBtn>
        </div>
      </Modal>
    </div>
  );
}
