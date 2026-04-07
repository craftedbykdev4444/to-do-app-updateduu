'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Toaster } from 'sonner';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import TaskStats from './TaskStats';
import FilterTabs from './FilterTabs';
export { default as TaskProgress } from './TaskProgress';

export type FilterType = 'all' | 'active' | 'completed';
export type Priority = 'low' | 'medium' | 'high';

interface TaskProgressProps {
  completedCount: number;
  totalCount: number;
  darkMode: boolean;
}

const TaskProgress: React.FC<TaskProgressProps> = ({ completedCount, totalCount, darkMode }) => {
  const percentage = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  return (
    <div className="px-5 pb-3">
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 transition-all" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  priority: Priority;
  dueDate: string | undefined;
}

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-001',
    text: 'Review project proposal and send feedback',
    completed: false,
    createdAt: Date.now() - 86400000 * 2,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
  }
];

const STORAGE_KEY = 'todoapp-tasks-v3';
const SETTINGS_KEY = 'todoapp-settings-v1';

function loadFromStorage(): Task[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Task[];
    return null;
  } catch {
    return null;
  }
}

function saveToStorage(tasks: Task[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    /* silent */
  }
}

interface AppSettings {
  darkMode: boolean;
  showPriorities: boolean;
  sectionName: string;
}

function loadSettings(): AppSettings {
  if (typeof window === 'undefined')
    return { darkMode: false, showPriorities: false, sectionName: 'My Tasks' };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { darkMode: false, showPriorities: false, sectionName: 'My Tasks' };
    return {
      ...{ darkMode: false, showPriorities: false, sectionName: 'My Tasks' },
      ...JSON.parse(raw),
    };
  } catch {
    return { darkMode: false, showPriorities: false, sectionName: 'My Tasks' };
  }
}

function saveSettings(s: AppSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* silent */
  }
}

const PRIORITY_FILTER_OPTIONS: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: 'All Priorities' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function TaskManagementClient() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<FilterType>('all');
  const [hydrated, setHydrated] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const prevActiveCount = useRef(0);

  // New feature states
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [darkMode, setDarkMode] = useState(false);
  const [showPriorities, setShowPriorities] = useState(false);
  const [sectionName, setSectionName] = useState('My Tasks');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('My Tasks');
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Hydrate from localStorage
  useEffect(() => {
    const stored = loadFromStorage();
    if (stored && stored.length > 0) setTasks(stored);
    const settings = loadSettings();
    setDarkMode(settings.darkMode);
    setShowPriorities(settings.showPriorities);
    setSectionName(settings.sectionName);
    setNameInput(settings.sectionName);
    setHydrated(true);
  }, []);

  // Apply dark mode to document
  useEffect(() => {
    if (!hydrated) return;
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode, hydrated]);

  // Persist tasks
  useEffect(() => {
    if (!hydrated) return;
    saveToStorage(tasks);
    const activeCount = tasks.filter((t) => !t.completed).length;
    if (prevActiveCount.current > 0 && activeCount === 0 && tasks.length > 0) {
      setCelebrateKey((k) => k + 1);
    }
    prevActiveCount.current = activeCount;
  }, [tasks, hydrated]);

  // Persist settings
  useEffect(() => {
    if (!hydrated) return;
    saveSettings({ darkMode, showPriorities, sectionName });
  }, [darkMode, showPriorities, sectionName, hydrated]);

  // Focus name input when editing
  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

  const addTask = useCallback((text: string, priority: Priority, dueDate?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
      priority,
      dueDate,
    };
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  }, []);

  const reorderTasks = useCallback((fromId: string, toId: string) => {
    setTasks((prev) => {
      const arr = [...prev];
      const fromIdx = arr.findIndex((t) => t.id === fromId);
      const toIdx = arr.findIndex((t) => t.id === toId);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return prev;
      const moved = arr.splice(fromIdx, 1)[0];
      if (!moved) return prev;
      arr.splice(toIdx, 0, moved);
      return arr;
    });
  }, []);

  const handleNameSave = () => {
    const trimmed = nameInput.trim();
    if (trimmed) setSectionName(trimmed);
    else setNameInput(sectionName);
    setEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleNameSave();
    if (e.key === 'Escape') {
      setNameInput(sectionName);
      setEditingName(false);
    }
  };

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'active' && t.completed) return false;
    if (filter === 'completed' && !t.completed) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      if (!t.text.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // Dark mode colors
  const bg = darkMode
    ? 'linear-gradient(135deg, hsl(230 20% 10%) 0%, hsl(233 25% 12%) 50%, hsl(220 20% 10%) 100%)'
    : 'linear-gradient(135deg, hsl(240 20% 97%) 0%, hsl(243 40% 96%) 50%, hsl(220 20% 97%) 100%)';

  const cardBg = darkMode ? 'hsl(230 20% 14%)' : 'hsl(var(--card))';
  const cardBorder = darkMode ? 'hsl(230 20% 22%)' : 'hsl(var(--border))';
  const textPrimary = darkMode ? 'hsl(220 20% 92%)' : 'hsl(var(--text-primary))';
  const textMuted = darkMode ? 'hsl(220 15% 55%)' : 'hsl(var(--text-muted))';
  const inputBg = darkMode ? 'hsl(230 20% 18%)' : 'hsl(220 20% 98%)';
  const footerBg = darkMode ? 'hsl(230 20% 12%)' : 'hsl(220 20% 98%)';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start py-10 px-4"
      style={{ background: bg, transition: 'background 0.3s ease' }}
    >
      <Toaster position="bottom-right" richColors theme={darkMode ? 'dark' : 'light'} />

      {/* Header */}
      <div className="w-full max-w-xl mb-8 text-center">
        <div className="flex items-center justify-between mb-2">
          {/* Left spacer */}
          <div className="w-20" />

          {/* Title */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'hsl(var(--primary))' }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
              </svg>
            </div>
            {editingName ? (
              <input
                ref={nameInputRef}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={handleNameKeyDown}
                maxLength={40}
                className="text-2xl font-bold tracking-tight bg-transparent border-b-2 outline-none text-center"
                style={{
                  color: textPrimary,
                  borderColor: 'hsl(var(--primary))',
                  minWidth: '80px',
                  width: `${Math.max(nameInput.length, 6)}ch`,
                }}
                aria-label="Edit section name"
              />
            ) : (
              <button
                onClick={() => {
                  setNameInput(sectionName);
                  setEditingName(true);
                }}
                className="text-2xl font-bold tracking-tight hover:opacity-70 transition-opacity group flex items-center gap-1.5"
                style={{ color: textPrimary, background: 'none', border: 'none', cursor: 'text' }}
                title="Click to rename"
                aria-label="Click to rename section"
              >
                {sectionName}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="opacity-0 group-hover:opacity-50 transition-opacity"
                  style={{ color: textMuted }}
                >
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            )}
          </div>

          {/* Dark mode toggle */}
          <div className="w-20 flex justify-end">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="flex items-center justify-center w-9 h-9 rounded-xl transition-all"
              style={{
                background: darkMode ? 'hsl(230 20% 22%)' : 'hsl(220 15% 92%)',
                color: darkMode ? 'hsl(48 96% 70%)' : 'hsl(220 15% 50%)',
                border: `1px solid ${darkMode ? 'hsl(230 20% 28%)' : 'hsl(var(--border))'}`,
              }}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <p className="text-sm font-medium" style={{ color: textMuted }}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Main Card */}
      <div
        key={`celebrate-${celebrateKey}`}
        className={`w-full max-w-xl rounded-2xl shadow-xl overflow-hidden ${celebrateKey > 0 ? 'celebrate' : ''}`}
        style={{
          background: cardBg,
          border: `1px solid ${cardBorder}`,
          boxShadow: darkMode
            ? '0 4px 6px -1px hsl(220 20% 5% / 0.3), 0 20px 40px -8px hsl(220 20% 5% / 0.4)'
            : '0 4px 6px -1px hsl(220 20% 15% / 0.05), 0 20px 40px -8px hsl(220 20% 15% / 0.08)',
          transition: 'background 0.3s ease, border-color 0.3s ease',
        }}
      >
        {/* Stats Row */}
        <TaskStats
          activeCount={activeCount}
          completedCount={completedCount}
          totalCount={totalCount}
          darkMode={darkMode}
        />

        {/* Progress Bar */}
        {totalCount > 0 && (
          <TaskProgress
            completedCount={completedCount}
            totalCount={totalCount}
            darkMode={darkMode}
          />
        )}

        {/* Input */}
        <div className="px-5 pt-5 pb-3">
          <TaskInput onAdd={addTask} showPriorities={showPriorities} darkMode={darkMode} />
        </div>

        {/* Search + Filters row */}
        <div className="px-5 pb-3 flex flex-col gap-2">
          {/* Search bar */}
          <div className="relative">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: textMuted }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-8 py-2 rounded-xl text-sm font-medium"
              style={{
                border: `1.5px solid ${cardBorder}`,
                background: inputBg,
                color: textPrimary,
                outline: 'none',
                transition: 'border-color 0.2s ease',
              }}
              aria-label="Search tasks"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full"
                style={{
                  color: textMuted,
                  background: darkMode ? 'hsl(230 20% 25%)' : 'hsl(220 15% 90%)',
                }}
                aria-label="Clear search"
              >
                <svg
                  width="9"
                  height="9"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Filters row */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Priority filter */}
            <div className="relative">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
                className="appearance-none pl-3 pr-7 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  border: `1.5px solid ${priorityFilter !== 'all' ? 'hsl(var(--primary))' : cardBorder}`,
                  background: priorityFilter !== 'all' ? 'hsl(var(--primary-light))' : inputBg,
                  color: priorityFilter !== 'all' ? 'hsl(var(--primary))' : textMuted,
                  outline: 'none',
                }}
                aria-label="Filter by priority"
              >
                {PRIORITY_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: priorityFilter !== 'all' ? 'hsl(var(--primary))' : textMuted }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>

            {/* Priority visibility toggle */}
            <button
              onClick={() => setShowPriorities((p) => !p)}
              className="flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                border: `1.5px solid ${showPriorities ? 'hsl(var(--primary))' : cardBorder}`,
                background: showPriorities ? 'hsl(var(--primary-light))' : inputBg,
                color: showPriorities ? 'hsl(var(--primary))' : textMuted,
              }}
              aria-pressed={showPriorities}
              aria-label={showPriorities ? 'Hide task priorities' : 'Show task priorities'}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {showPriorities ? (
                  <>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                ) : (
                  <>
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </>
                )}
              </svg>
              Priorities
            </button>

            {/* Active filter indicator */}
            {(searchQuery || priorityFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setPriorityFilter('all');
                }}
                className="flex items-center gap-1 pl-2 pr-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  border: '1.5px solid hsl(var(--danger))',
                  background: 'hsl(var(--danger-light))',
                  color: 'hsl(var(--danger))',
                }}
                aria-label="Clear all filters"
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 pb-0">
          <FilterTabs
            filter={filter}
            onFilterChange={setFilter}
            activeCount={activeCount}
            completedCount={completedCount}
            totalCount={totalCount}
            darkMode={darkMode}
          />
        </div>

        {/* Task List */}
        <div className="px-5 pt-2.5 pb-5">
          <TaskList
            tasks={filteredTasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onReorder={reorderTasks}
            filter={filter}
            showPriorities={showPriorities}
            darkMode={darkMode}
            hasActiveFilters={!!(searchQuery || priorityFilter !== 'all')}
          />
        </div>

        {/* Footer */}
        {completedCount > 0 && (
          <div
            className="px-5 py-3 flex items-center justify-between"
            style={{
              borderTop: `1px solid ${cardBorder}`,
              background: footerBg,
              transition: 'background 0.3s ease',
            }}
          >
            <span className="text-xs font-medium" style={{ color: textMuted }}>
              {completedCount} task{completedCount !== 1 ? 's' : ''} completed
            </span>
            <button
              onClick={clearCompleted}
              className="clear-btn text-xs font-semibold px-3 py-1.5 rounded-lg"
              style={{ color: darkMode ? 'hsl(220 15% 55%)' : 'hsl(var(--text-secondary))' }}
              aria-label="Clear all completed tasks"
            >
              Clear completed
            </button>
          </div>
        )}
      </div>

      {/* Footer note */}
      <p className="mt-6 text-xs font-medium text-center" style={{ color: textMuted }}>
        Tasks saved automatically · Press{' '}
        <kbd
          className="px-1.5 py-0.5 rounded text-xs font-mono"
          style={{
            background: darkMode ? 'hsl(230 20% 22%)' : 'hsl(220 15% 92%)',
            border: `1px solid ${cardBorder}`,
            color: darkMode ? 'hsl(220 15% 65%)' : 'hsl(var(--text-secondary))',
          }}
        >
          Enter
        </kbd>{' '}
        to add · Drag to reorder
      </p>
    </div>
  );
}
