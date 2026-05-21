import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, ListTodo, Flame, Bell, Tag, LayoutList, TrendingUp, AlertCircle } from 'lucide-react';

interface SummaryViewProps {
  tasks: any[];
  habits: any[];
  reminders: any[];
  lists: any[];
  tags: any[];
  checklistItems: any[];
  onNavigate: (view: string) => void;
}

const BAR_COLORS = ['#FF9A5C','#6C63FF','#4CAF50','#FF6B6B','#2196F3','#E91E63','#9C27B0','#00BCD4'];

export default function SummaryView({ tasks, habits, reminders, lists, tags, checklistItems, onNavigate }: SummaryViewProps) {
  const total = tasks.length;
  const todo = tasks.filter(t => t.status === 'todo').length;
  const inprog = tasks.filter(t => t.status === 'inprogress').length;
  const done = tasks.filter(t => t.status === 'completed').length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const today = new Date().toISOString().split('T')[0];
  const overdue = tasks.filter(t => t.due_date && t.due_date < today && t.status !== 'completed').length;
  const dueToday = tasks.filter(t => t.due_date === today && t.status !== 'completed').length;

  const checkDone = checklistItems.filter(i => i.done).length;
  const checkTotal = checklistItems.length;

  // Tasks per list
  const tasksByList = lists.map(l => ({
    name: l.name,
    color: l.color,
    count: tasks.filter(t => t.list_id === l.id).length,
  })).filter(x => x.count > 0);

  // Tasks per tag
  const tasksByTag = tags.map(tg => ({
    name: tg.name,
    color: tg.color,
    count: tasks.filter(t => t.tag_id === tg.id).length,
  })).filter(x => x.count > 0);

  const maxListCount = Math.max(...tasksByList.map(x => x.count), 1);
  const maxTagCount = Math.max(...tasksByTag.map(x => x.count), 1);

  const statCards = [
    { label: 'Total Tasks', value: total, icon: <ListTodo size={20} />, color: '#FF9A5C', bg: '#FFF3E8', click: 'allday' },
    { label: 'To Do', value: todo, icon: <Clock size={20} />, color: '#6C63FF', bg: '#F0EEFF', click: 'inbox' },
    { label: 'In Progress', value: inprog, icon: <TrendingUp size={20} />, color: '#2196F3', bg: '#E8F4FF', click: 'today' },
    { label: 'Completed', value: done, icon: <CheckCircle size={20} />, color: '#4CAF50', bg: '#E8F8EE', click: 'completed' },
    { label: 'Habits', value: habits.length, icon: <Flame size={20} />, color: '#FF6B6B', bg: '#FFF0F0', click: 'today' },
    { label: 'Reminders', value: reminders.length, icon: <Bell size={20} />, color: '#E91E63', bg: '#FFF0F5', click: 'today' },
    { label: 'Lists', value: lists.length, icon: <LayoutList size={20} />, color: '#9C27B0', bg: '#F5F0FF', click: 'today' },
    { label: 'Tags', value: tags.length, icon: <Tag size={20} />, color: '#00BCD4', bg: '#E8FAFB', click: 'today' },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((s, i) => (
          <motion.button
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onNavigate(s.click)}
            className="text-left rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
            style={{ background: s.bg }}
          >
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: s.color }}>{s.icon}</span>
              <span className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</span>
            </div>
            <p className="text-xs font-semibold text-gray-500">{s.label}</p>
          </motion.button>
        ))}
      </div>

      {/* Completion + Alerts row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Completion rate */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Completion Rate</h3>
          <div className="flex items-center justify-center">
            <div className="relative" style={{ width: 110, height: 110 }}>
              <svg width="110" height="110" viewBox="0 0 110 110">
                <circle cx="55" cy="55" r="45" fill="none" stroke="#F0E8E0" strokeWidth="10" />
                <circle
                  cx="55" cy="55" r="45" fill="none"
                  stroke="url(#grad)" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - completionRate / 100)}`}
                  transform="rotate(-90 55 55)"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF9A5C" />
                    <stop offset="100%" stopColor="#4CAF50" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-800">{completionRate}%</span>
                <span className="text-xs text-gray-400">done</span>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            {[
              { label: 'To Do', count: todo, color: '#6C63FF' },
              { label: 'In Progress', count: inprog, color: '#FF9A5C' },
              { label: 'Completed', count: done, color: '#4CAF50' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span className="text-xs text-gray-500 flex-1">{item.label}</span>
                <span className="text-xs font-bold" style={{ color: item.color }}>{item.count}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Alerts */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Alerts & Status</h3>
          <div className="space-y-3">
            {overdue > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#FFF0F0' }}>
                <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-600">{overdue} Overdue</p>
                  <p className="text-xs text-red-400">Tasks past due date</p>
                </div>
              </div>
            )}
            {dueToday > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#FFF8E8' }}>
                <Clock size={18} className="text-orange-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-orange-600">{dueToday} Due Today</p>
                  <p className="text-xs text-orange-400">Needs attention</p>
                </div>
              </div>
            )}
            {overdue === 0 && dueToday === 0 && (
              <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#E8F8EE' }}>
                <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-600">All caught up!</p>
                  <p className="text-xs text-green-400">No overdue tasks</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F5F0FF' }}>
              <CheckCircle size={18} className="text-purple-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-purple-600">{checkDone}/{checkTotal} Checklist</p>
                <p className="text-xs text-purple-400">Quick items done</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#FFF0F5' }}>
              <Flame size={18} className="text-pink-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-pink-600">{habits.length} Active Habits</p>
                <p className="text-xs text-pink-400">Keep the streak going!</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Checklist progress */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Quick Checklist</h3>
          {checkTotal === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No checklist items yet</p>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">{checkDone} of {checkTotal} done</span>
                <span className="text-xs font-bold" style={{ color: '#4CAF50' }}>{checkTotal > 0 ? Math.round((checkDone / checkTotal) * 100) : 0}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full mb-4 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${checkTotal > 0 ? (checkDone / checkTotal) * 100 : 0}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #FF9A5C, #4CAF50)' }}
                />
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {checklistItems.map(item => (
                  <div key={item.id} className="flex items-center gap-2 py-1">
                    <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                      item.done ? 'bg-green-400' : 'border-2 border-gray-200'
                    }`}>
                      {item.done && <span className="text-white text-xs">✓</span>}
                    </div>
                    <span className={`text-xs ${
                      item.done ? 'line-through text-gray-300' : 'text-gray-600'
                    }`}>{item.text}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Tasks by List bar chart */}
      {tasksByList.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Tasks by List</h3>
          <div className="space-y-3">
            {tasksByList.map((item, i) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-600">{item.name}</span>
                  <span className="text-xs font-bold" style={{ color: item.color }}>{item.count}</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.count / maxListCount) * 100}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                    className="h-full rounded-full"
                    style={{ background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Tasks by Tag */}
      {tasksByTag.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Tasks by Tag</h3>
          <div className="flex flex-wrap gap-3">
            {tasksByTag.map(item => (
              <div key={item.name}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium"
                style={{ background: item.color + '18', color: item.color }}
              >
                <span className="font-bold text-base">{item.count}</span>
                <span className="text-xs">#{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent tasks */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="font-bold text-gray-700 text-sm mb-4">Recent Tasks</h3>
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No tasks yet</p>
        ) : (
          <div className="space-y-2">
            {tasks.slice(0, 8).map(task => {
              const statusColor = task.status === 'completed' ? '#4CAF50' : task.status === 'inprogress' ? '#FF9A5C' : '#6C63FF';
              const statusLabel = task.status === 'completed' ? 'Done' : task.status === 'inprogress' ? 'In Progress' : 'To Do';
              return (
                <div key={task.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: statusColor }} />
                  <span className="flex-1 text-sm text-gray-700 truncate">{task.title}</span>
                  {task.tag_name && (
                    <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: (task.tag_color || '#999') + '20', color: task.tag_color || '#999' }}>
                      {task.tag_name}
                    </span>
                  )}
                  <span className="text-xs font-medium flex-shrink-0" style={{ color: statusColor }}>{statusLabel}</span>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Habits overview */}
      {habits.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Your Habits ({habits.length})</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {habits.map((h, i) => (
              <div key={h.id}
                className="rounded-xl p-3 text-center"
                style={{ background: ['#FEF3C7','#DBEAFE','#D1FAE5','#FCE7F3','#EDE9FE','#FFEDD5'][i % 6] }}
              >
                <div className="text-2xl mb-1">{h.emoji}</div>
                <p className="text-xs font-semibold text-gray-700 truncate">{h.title}</p>
                <p className="text-xs text-gray-400">{h.time_start}–{h.time_end}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Reminders overview */}
      {reminders.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-700 text-sm mb-4">Upcoming Reminders ({reminders.length})</h3>
          <div className="space-y-2">
            {reminders.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50">
                <Bell size={15} className="text-pink-400 flex-shrink-0" />
                <span className="flex-1 text-sm text-gray-700 truncate">{r.title}</span>
                {r.tag_name && (
                  <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: (r.tag_color || '#999') + '20', color: r.tag_color || '#999' }}>
                    {r.tag_name}
                  </span>
                )}
                <span className="text-xs text-gray-400 flex-shrink-0">{r.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
