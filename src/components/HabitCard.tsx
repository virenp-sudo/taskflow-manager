import React from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

interface Habit {
  id: number;
  title: string;
  time_start: string;
  time_end: string;
  emoji: string;
  color: string;
}

interface HabitCardProps {
  habit: Habit;
  onEdit: (h: Habit) => void;
  onDelete: (id: number) => void;
}

const gradients = [
  'linear-gradient(135deg,#A8EDEA,#FED6E3)',
  'linear-gradient(135deg,#FFD6A5,#FDFFB6)',
  'linear-gradient(135deg,#C9F0FF,#B5EAEA)',
  'linear-gradient(135deg,#E0C3FC,#8EC5FC)',
  'linear-gradient(135deg,#FBC2EB,#A6C1EE)',
  'linear-gradient(135deg,#FFECD2,#FCB69F)',
];

export default function HabitCard({ habit, onEdit, onDelete }: HabitCardProps) {
  const [menu, setMenu] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const bg = gradients[habit.id % gradients.length];

  // Close menu on outside click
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
      className="relative rounded-2xl p-4 flex-shrink-0"
      style={{ background: bg, width: 155, minHeight: 155 }}
      ref={ref}
    >
      <div className="flex justify-end">
        <button
          onClick={() => setMenu(!menu)}
          className="text-gray-500 hover:text-gray-700 p-1 rounded-lg hover:bg-white hover:bg-opacity-50"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
      {menu && (
        <div className="absolute right-2 top-9 bg-white rounded-xl shadow-xl z-20 overflow-hidden border border-gray-100" style={{ minWidth: 130 }}>
          <button
            onClick={() => { onEdit(habit); setMenu(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            onClick={() => { onDelete(habit.id); setMenu(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
      <div className="text-4xl mt-2 mb-2">{habit.emoji || '🎯'}</div>
      <p className="font-bold text-gray-800 text-sm leading-tight">{habit.title}</p>
      <p className="text-xs text-gray-500 mt-1">{habit.time_start} – {habit.time_end}</p>
    </motion.div>
  );
}
