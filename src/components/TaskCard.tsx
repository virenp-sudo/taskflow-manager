import React from 'react';
import { MoreHorizontal, Pencil, Trash2, ArrowRight, Calendar } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  tag_name: string;
  tag_color: string;
  list_name: string;
  due_date: string;
}

interface TaskCardProps {
  task: Task;
  onEdit: (t: Task) => void;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: string) => void;
  provided?: any;
}

const STATUS_NEXT: Record<string, { status: string; label: string }> = {
  todo: { status: 'inprogress', label: 'Start Progress' },
  inprogress: { status: 'completed', label: 'Mark Done' },
  completed: { status: 'todo', label: 'Reopen' },
};

const STATUS_COLORS: Record<string, string> = {
  todo: '#6C63FF',
  inprogress: '#FF9A5C',
  completed: '#4CAF50',
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, provided }: TaskCardProps) {
  const [menu, setMenu] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const today = new Date().toISOString().split('T')[0];
  const isOverdue = task.due_date && task.due_date < today && task.status !== 'completed';

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false);
    };
    if (menu) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menu]);

  const next = STATUS_NEXT[task.status];

  return (
    <div
      ref={provided?.innerRef}
      {...(provided?.draggableProps || {})}
      {...(provided?.dragHandleProps || {})}
      className="bg-white rounded-2xl p-3.5 mb-2.5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
    >
      <div ref={ref}>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap gap-1.5">
            {task.tag_name && (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: (task.tag_color || '#999') + '20', color: task.tag_color || '#999' }}
              >
                {task.tag_name}
              </span>
            )}
            {task.list_name && (
              <span className="text-xs text-gray-400">📋 {task.list_name}</span>
            )}
          </div>
          <div className="relative flex-shrink-0">
            <button onClick={() => setMenu(!menu)} className="text-gray-400 hover:text-gray-600 p-1">
              <MoreHorizontal size={15} />
            </button>
            {menu && (
              <div
                className="absolute right-0 top-7 bg-white rounded-xl shadow-xl z-30 overflow-hidden border border-gray-100"
                style={{ minWidth: 165 }}
              >
                <button
                  onClick={() => { onStatusChange(task.id, next.status); setMenu(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50"
                >
                  <ArrowRight size={13} /> {next.label}
                </button>
                <button
                  onClick={() => { onEdit(task); setMenu(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  onClick={() => { onDelete(task.id); setMenu(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <h4 className={`font-bold text-sm leading-tight mb-1 ${
          task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'
        }`}>{task.title}</h4>

        {task.description && (
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-2">{task.description}</p>
        )}

        <div className="flex items-center justify-between">
          {task.due_date ? (
            <span className={`flex items-center gap-1 text-xs ${
              isOverdue ? 'text-red-400 font-semibold' : 'text-gray-400'
            }`}>
              <Calendar size={11} />
              {isOverdue ? 'Overdue · ' : ''}{task.due_date}
            </span>
          ) : <span />}
          <div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: STATUS_COLORS[task.status] || '#999' }}
          />
        </div>
      </div>
    </div>
  );
}
