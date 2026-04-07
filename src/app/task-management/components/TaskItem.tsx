'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { Task } from './TaskManagementClient';
import { toast } from 'sonner';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDragEnd: () => void;
  isDragOver: boolean;
  showPriorities: boolean;
  darkMode: boolean;
}

const PRIORITY_CONFIG = {
  low: { label: 'Low', color: '#16a34a', bg: '#dcfce7', border: '#86efac' },
  medium: { label: 'Medium', color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
  high: { label: 'High', color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' },
};

const PRIORITY_CONFIG_DARK = {
  low: {
    label: 'Low',
    color: '#4ade80',
    bg: 'rgba(74,222,128,0.15)',
    border: 'rgba(74,222,128,0.35)',
  },
  medium: {
    label: 'Medium',
    color: '#fbbf24',
    bg: 'rgba(251,191,36,0.15)',
    border: 'rgba(251,191,36,0.35)',
  },
  high: {
    label: 'High',
    color: '#f87171',
    bg: 'rgba(248,113,113,0.15)',
    border: 'rgba(248,113,113,0.35)',
  },
};

export default function TaskItem({
  task,
  onToggle,
  onDelete,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragOver,
  showPriorities,
  darkMode,
}: TaskItemProps) {
  const [removing, setRemoving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [strikeActive, setStrikeActive] = useState(task.completed);
  const prevCompleted = useRef(task.completed);
  const mountedRef = useRef(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (task.completed && !prevCompleted.current) {
      const t = setTimeout(() => setStrikeActive(true), 30);
      return () => clearTimeout(t);
    } else if (!task.completed && prevCompleted.current) {
      setStrikeActive(false);
    }
    prevCompleted.current = task.completed;
  }, [task.completed]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      if (task.completed) {
        const t = setTimeout(() => setStrikeActive(true), 100);
        return () => clearTimeout(t);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = () => {
    setRemoving(true);
    setTimeout(() => {
      onDelete(task.id);
      toast.success('Task deleted', { duration: 1800 });
    }, 280);
  };

  const handleToggle = () => {
    onToggle(task.id);
    if (!task.completed) toast.success('Task completed! 🎉', { duration: 1800 });
  };

  const priorityConfig = darkMode ? PRIORITY_CONFIG_DARK : PRIORITY_CONFIG;
  const priority = priorityConfig[task.priority] ?? priorityConfig.medium;
  const dueDateInfo = getDueDateInfo(task.dueDate, darkMode);

  const hoverBg = darkMode ? 'hsl(230 20% 18%)' : 'hsl(243 100% 99%)';
  const hoverBorder = darkMode ? 'hsl(230 20% 28%)' : '#e8e3ff';
  const completedBg = darkMode ? 'hsl(230 20% 16%)' : 'hsl(220 20% 98.5%)';
  const dragOverBg = darkMode ? 'hsl(243 40% 18%)' : 'hsl(243 75% 97%)';
  const dragOverBorder = darkMode ? 'hsl(243 40% 35%)' : 'hsl(243 75% 70%)';
  const textPrimary = darkMode ? 'hsl(220 20% 88%)' : 'hsl(var(--text-primary))';
  const textMuted = darkMode ? 'hsl(220 15% 50%)' : 'hsl(var(--text-muted))';

  const hasMetaRow = showPriorities || Boolean(task.dueDate);

  return (
    <li
      data-task-id={task.id}
      draggable
      onDragStart={() => onDragStart(task.id)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(task.id);
      }}
      onDragEnd={onDragEnd}
      className="task-row group relative flex items-start gap-3 px-3 py-3 rounded-2xl"
      style={{
        opacity: removing ? 0 : visible ? 1 : 0,
        transform: removing
          ? 'translateX(16px) scale(0.97)'
          : visible
            ? 'translateY(0) scale(1)'
            : 'translateY(-6px) scale(0.98)',
        maxHeight: removing ? '0px' : '84px',
        marginBottom: removing ? '0px' : undefined,
        overflow: 'hidden',
        transition: removing
          ? 'opacity 0.22s ease, transform 0.22s ease, max-height 0.28s ease 0.1s, margin 0.28s ease 0.1s'
          : 'opacity 0.25s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        background: isDragOver ? dragOverBg : task.completed ? completedBg : '#fff',
        border: isDragOver
          ? `1.5px dashed ${dragOverBorder}`
          : `1px solid ${task.completed ? 'transparent' : '#ece8ff'}`,
        cursor: 'grab',
      }}
      onMouseEnter={(e) => {
        if (!task.completed && !removing && !isDragOver) {
          (e.currentTarget as HTMLElement).style.background = hoverBg;
          (e.currentTarget as HTMLElement).style.borderColor = hoverBorder;
        }
      }}
      onMouseLeave={(e) => {
        if (!task.completed && !isDragOver) {
          (e.currentTarget as HTMLElement).style.background = 'transparent';
          (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
        }
      }}
    >
      {/* Drag handle */}
      <div
        className="flex-shrink-0 flex items-center justify-center w-3 mt-0.5 opacity-0 group-hover:opacity-30 transition-opacity"
        style={{ color: textMuted, cursor: 'grab' }}
        aria-hidden="true"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="6" r="1.5" />
          <circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="15" cy="18" r="1.5" />
        </svg>
      </div>

      {/* Checkbox */}
      <button
        onClick={handleToggle}
        className={`custom-checkbox flex-shrink-0 mt-0.5 ${task.completed ? 'checked' : ''}`}
        aria-label={
          task.completed ? `Mark "${task.text}" as incomplete` : `Mark "${task.text}" as complete`
        }
        aria-pressed={task.completed}
        type="button"
      >
        <span className="checkmark">
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 6l3 3 5-5" />
          </svg>
        </span>
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span
          className="text-sm leading-snug select-text"
          style={{
            color: task.completed ? textMuted : textPrimary,
            transition: 'color 0.3s ease',
            wordBreak: 'break-word',
          }}
        >
          <span className={`task-strikethrough ${strikeActive ? 'active' : ''}`}>{task.text}</span>
        </span>

        {/* Meta row: priority + due date */}
        {hasMetaRow && (
          <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
            {showPriorities && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{
                  background: priority.bg,
                  color: priority.color,
                  border: `1px solid ${priority.border}`,
                  opacity: task.completed ? 0.45 : 1,
                  transition: 'opacity 0.3s ease',
                  letterSpacing: '0.01em',
                  flexShrink: 0,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: priority.color }}
                />
                {priority.label}
              </span>
            )}

            {/* Due date badge */}
            {task.dueDate && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{
                  background: dueDateInfo.bg,
                  color: dueDateInfo.color,
                  opacity: task.completed ? 0.45 : 1,
                  transition: 'opacity 0.3s ease',
                  flexShrink: 0,
                }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                {dueDateInfo.label}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Delete button */}
      <button
        onClick={handleDelete}
        className="delete-btn flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg mt-0.5"
        style={{ color: textMuted, background: 'transparent', border: 'none', cursor: 'pointer' }}
        aria-label={`Delete task: ${task.text}`}
        type="button"
        title="Delete this task"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      </button>
    </li>
  );
}

function getDueDateInfo(
  dueDate?: string,
  darkMode = false
): { label: string; color: string; bg: string } {
  if (!dueDate) return { label: '', color: '', bg: '' };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + 'T00:00:00');
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (darkMode) {
    if (diffDays < 0)
      return {
        label: `Overdue ${Math.abs(diffDays)}d`,
        color: 'hsl(0 72% 65%)',
        bg: 'hsl(0 72% 12%)',
      };
    if (diffDays === 0)
      return { label: 'Due today', color: 'hsl(25 95% 65%)', bg: 'hsl(25 95% 12%)' };
    if (diffDays === 1)
      return { label: 'Due tomorrow', color: 'hsl(38 92% 60%)', bg: 'hsl(38 92% 12%)' };
    if (diffDays <= 7)
      return { label: `Due in ${diffDays}d`, color: 'hsl(200 80% 60%)', bg: 'hsl(200 80% 12%)' };
    return {
      label: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      color: 'hsl(220 15% 55%)',
      bg: 'hsl(230 20% 18%)',
    };
  }

  if (diffDays < 0)
    return {
      label: `Overdue ${Math.abs(diffDays)}d`,
      color: 'hsl(0 72% 50%)',
      bg: 'hsl(0 72% 96%)',
    };
  if (diffDays === 0)
    return { label: 'Due today', color: 'hsl(25 95% 50%)', bg: 'hsl(25 95% 96%)' };
  if (diffDays === 1)
    return { label: 'Due tomorrow', color: 'hsl(38 92% 45%)', bg: 'hsl(38 92% 96%)' };
  if (diffDays <= 7)
    return { label: `Due in ${diffDays}d`, color: 'hsl(200 80% 45%)', bg: 'hsl(200 80% 96%)' };
  return {
    label: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    color: 'hsl(var(--text-secondary))',
    bg: 'hsl(220 20% 95%)',
  };
}
