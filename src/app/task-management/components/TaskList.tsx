'use client';

import React, { useState, useRef, useCallback } from 'react';
import type { Task } from './TaskManagementClient';
import type { FilterType } from './TaskManagementClient';
import TaskItem from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (fromId: string, toId: string) => void;
  filter: FilterType;
  showPriorities: boolean;
  darkMode: boolean;
  hasActiveFilters: boolean;
}

export default function TaskList({
  tasks,
  onToggle,
  onDelete,
  onReorder,
  filter,
  showPriorities,
  darkMode,
  hasActiveFilters,
}: TaskListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragIdRef = useRef<string | null>(null);

  const handleDragStart = useCallback((id: string) => {
    dragIdRef.current = id;
  }, []);

  const handleDragOver = useCallback((id: string) => {
    if (dragIdRef.current && dragIdRef.current !== id) {
      setDragOverId(id);
    }
  }, []);

  const handleDragEnd = useCallback(() => {
    if (dragIdRef.current && dragOverId && dragIdRef.current !== dragOverId) {
      onReorder(dragIdRef.current, dragOverId);
    }
    dragIdRef.current = null;
    setDragOverId(null);
  }, [dragOverId, onReorder]);

  if (tasks.length === 0) {
    return <EmptyState filter={filter} hasActiveFilters={hasActiveFilters} darkMode={darkMode} />;
  }

  return (
    <ul
      ref={listRef}
      className="task-scroll flex flex-col gap-1 mt-1"
      style={{ maxHeight: '460px', overflowY: 'auto', overflowX: 'hidden' }}
      aria-label="Task list"
    >
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          isDragOver={dragOverId === task.id}
          showPriorities={showPriorities}
          darkMode={darkMode}
        />
      ))}
    </ul>
  );
}

function EmptyState({
  filter,
  hasActiveFilters,
  darkMode,
}: {
  filter: FilterType;
  hasActiveFilters: boolean;
  darkMode: boolean;
}) {
  const textMuted = darkMode ? 'hsl(220 15% 50%)' : 'hsl(var(--text-muted))';
  const textSecondary = darkMode ? 'hsl(220 15% 60%)' : 'hsl(var(--text-secondary))';

  if (hasActiveFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
        <div className="float-anim" style={{ color: textMuted }}>
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </div>
        <p className="text-sm font-semibold" style={{ color: textSecondary }}>
          No matching tasks
        </p>
        <p className="text-xs" style={{ color: textMuted }}>
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  const content = {
    all: {
      icon: (
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      ),
      heading: 'No tasks yet',
      body: 'Add your first task above to get started.',
    },
    active: {
      icon: (
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
          <path d="M22 4L12 14.01l-3-3" />
        </svg>
      ),
      heading: 'All tasks completed!',
      body: "You\'re all caught up. Add more tasks or take a break.",
    },
    completed: {
      icon: (
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4l3 3" />
        </svg>
      ),
      heading: 'Nothing completed yet',
      body: 'Check off tasks to see your progress here.',
    },
  };

  const { icon, heading, body } = content[filter];

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
      <div className="float-anim" style={{ color: textMuted }}>
        {icon}
      </div>
      <p className="text-sm font-semibold" style={{ color: textSecondary }}>
        {heading}
      </p>
      <p className="text-xs" style={{ color: textMuted }}>
        {body}
      </p>
    </div>
  );
}
