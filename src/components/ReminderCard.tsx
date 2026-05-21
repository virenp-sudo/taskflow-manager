import React from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Pencil, Trash2, MapPin, Clock } from 'lucide-react';

interface Reminder {
  id: number;
  title: string;
  description: string;
  location: string;
  time: string;
  tag_name: string;
  tag_color: string;
  list_name: string;
}

interface ReminderCardProps {
  reminder: Reminder;
  onEdit: (r: Reminder) => void;
  onDelete: (id: number) => void;
}

export default function ReminderCard({ reminder, onEdit, onDelete }: ReminderCardProps) {
  const [menu, setMenu] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false);
    };
    if (menu) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menu]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-4 border border-gray-100 flex-shrink-0 relative shadow-sm"
      style={{ width: 220 }}
      ref={ref}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex flex-wrap gap-1.5">
          {reminder.tag_name && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: (reminder.tag_color || '#999') + '20', color: reminder.tag_color || '#999' }}
            >
              {reminder.tag_name}
            </span>
          )}
          {reminder.list_name && (
            <span className="text-xs text-gray-400">📋 {reminder.list_name}</span>
          )}
        </div>
        <div className="relative flex-shrink-0">
          <button onClick={() => setMenu(!menu)} className="text-gray-400 hover:text-gray-600 p-1">
            <MoreHorizontal size={15} />
          </button>
          {menu && (
            <div className="absolute right-0 top-7 bg-white rounded-xl shadow-xl z-20 overflow-hidden border border-gray-100" style={{ minWidth: 130 }}>
              <button
                onClick={() => { onEdit(reminder); setMenu(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                onClick={() => { onDelete(reminder.id); setMenu(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
      <h4 className="font-bold text-gray-800 text-sm mb-1 leading-tight">{reminder.title}</h4>
      {reminder.description && (
        <p className="text-xs text-gray-400 mb-2 line-clamp-2 leading-relaxed">{reminder.description}</p>
      )}
      <div className="flex items-center gap-3 text-xs text-gray-400">
        {reminder.location && (
          <span className="flex items-center gap-1"><MapPin size={11} />{reminder.location}</span>
        )}
        {reminder.time && (
          <span className="flex items-center gap-1 ml-auto"><Clock size={11} />{reminder.time}</span>
        )}
      </div>
    </motion.div>
  );
}
