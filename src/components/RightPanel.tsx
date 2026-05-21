import React from 'react';
import { Check, Plus, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChecklistItem { id: number; text: string; done: boolean; }

interface RightPanelProps {
  tasks: any[];
  lists: any[];
  tags: any[];
  checklistItems: ChecklistItem[];
  onToggleChecklist: (id: number, done: boolean) => void;
  onAddChecklist: (text: string) => void;
  onDeleteChecklist?: (id: number) => void;
  onMarkAllDone: () => void;
  open?: boolean;
  onClose?: () => void;
}

export default function RightPanel({
  tasks, checklistItems,
  onToggleChecklist, onAddChecklist, onDeleteChecklist, onMarkAllDone,
  open = true, onClose,
}: RightPanelProps) {
  const [newItem, setNewItem] = React.useState('');
  const [hoveredId, setHoveredId] = React.useState<number | null>(null);
  const featuredTask = tasks.find(t => t.status === 'inprogress') || tasks[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) { onAddChecklist(newItem.trim()); setNewItem(''); }
  };

  const checkDone  = checklistItems.filter(i => i.done).length;
  const checkTotal = checklistItems.length;
  const pct        = checkTotal > 0 ? Math.round((checkDone / checkTotal) * 100) : 0;

  const content = (
    <aside className="flex flex-col h-full overflow-y-auto"
      style={{ width: '100%', maxWidth: 280, background: '#FAFAFA', borderLeft: '1px solid #F0E8E0', padding: '20px 14px' }}>

      {/* Mobile header */}
      <div className="flex items-center justify-between mb-4 xl:hidden">
        <h3 className="font-bold text-gray-800" style={{ fontFamily: 'Nunito, sans-serif' }}>Quick Panel</h3>
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Featured Task */}
      {featuredTask && (
        <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            {featuredTask.status === 'inprogress' ? '⚡ Active Task' : '📋 Latest Task'}
          </p>
          <h4 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">{featuredTask.title}</h4>
          {featuredTask.description && (
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-2">{featuredTask.description}</p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {featuredTask.list_name && (
              <span className="text-xs px-2 py-1 rounded-lg bg-blue-50 text-blue-600 font-medium">📋 {featuredTask.list_name}</span>
            )}
            {featuredTask.tag_name && (
              <span className="text-xs px-2 py-1 rounded-full font-medium"
                style={{ background: (featuredTask.tag_color || '#FF9A5C') + '20', color: featuredTask.tag_color || '#FF9A5C' }}>
                {featuredTask.tag_name}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Task stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'To Do',    value: tasks.filter(t => t.status === 'todo').length,       color: '#6C63FF', bg: '#F0EEFF' },
          { label: 'Active',   value: tasks.filter(t => t.status === 'inprogress').length, color: '#FF9A5C', bg: '#FFF3E8' },
          { label: 'Done',     value: tasks.filter(t => t.status === 'completed').length,  color: '#4CAF50', bg: '#E8F8EE' },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-2.5 text-center" style={{ background: s.bg }}>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Checklist */}
      <div className="bg-white rounded-2xl p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-bold text-gray-800 text-sm">Quick Checklist</h4>
          <span className="text-xs text-gray-400">{checkDone}/{checkTotal}</span>
        </div>

        {/* Progress bar */}
        {checkTotal > 0 && (
          <div className="w-full h-1.5 bg-gray-100 rounded-full mb-3 overflow-hidden">
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg,#FF9A5C,#4CAF50)' }}
            />
          </div>
        )}

        {/* Items */}
        <div className="flex-1 space-y-1 mb-3 overflow-y-auto max-h-52">
          {checklistItems.length === 0 && (
            <p className="text-xs text-gray-300 text-center py-6">Add your first checklist item</p>
          )}
          <AnimatePresence>
            {checklistItems.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-2 group"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <button onClick={() => onToggleChecklist(item.id, !item.done)}
                  className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all border-2 ${
                    item.done ? 'bg-green-400 border-green-400' : 'border-gray-200 hover:border-orange-300'
                  }`}>
                  {item.done && <Check size={11} className="text-white" />}
                </button>
                <span className={`text-xs flex-1 leading-snug ${item.done ? 'line-through text-gray-300' : 'text-gray-700'}`}>
                  {item.text}
                </span>
                {onDeleteChecklist && hoveredId === item.id && (
                  <button onClick={() => onDeleteChecklist(item.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 size={12} />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Add form */}
        <form onSubmit={handleAdd} className="flex gap-2">
          <input value={newItem} onChange={e => setNewItem(e.target.value)}
            placeholder="Add item…"
            className="flex-1 text-xs px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200" />
          <button type="submit"
            className="p-2 rounded-xl text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
            <Plus size={14} />
          </button>
        </form>

        {checklistItems.length > 0 && (
          <button onClick={onMarkAllDone}
            className="w-full mt-3 py-2.5 rounded-xl text-white font-bold text-xs transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)' }}>
            ✓ Mark All Done
          </button>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop: always visible */}
      <div className="hidden xl:flex h-full" style={{ width: 280, flexShrink: 0 }}>{content}</div>

      {/* Mobile: slide-in drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div key="rp-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black bg-opacity-30 xl:hidden" onClick={onClose} />
            <motion.div key="rp-panel"
              initial={{ x: 300 }} animate={{ x: 0 }} exit={{ x: 300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 h-full z-50 shadow-2xl xl:hidden" style={{ width: 280 }}>
              {content}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
