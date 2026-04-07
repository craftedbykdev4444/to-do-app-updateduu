'use client';

import React, { useState, useRef } from 'react';
import { toast } from 'sonner';
import type { Priority } from './TaskManagementClient';

interface TaskInputProps {
  onAdd: (text: string, priority: Priority, dueDate?: string) => void;
  showPriorities: boolean;
  darkMode: boolean;
}

const PRIORITY_OPTIONS: {
  value: Priority;
  label: string;
  color: string;
  bg: string;
  border: string;
}[] = [
  { value: 'low', label: 'Low', color: '#16a34a', bg: '#dcfce7', border: '#86efac' },
  { value: 'medium', label: 'Medium', color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
  { value: 'high', label: 'High', color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' },
];

export default function TaskInput({ onAdd, showPriorities, darkMode }: TaskInputProps) {
  const [value, setValue] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
      return;
    }
    if (trimmed.length > 200) {
      toast.error('Task is too long — keep it under 200 characters.');
      return;
    }
    onAdd(trimmed, priority, dueDate || undefined);
    setValue('');
    setDueDate('');
    setPriority('medium');
    setExpanded(false);
    inputRef.current?.focus();
    toast.success('Task added!', { duration: 1800 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAdd();
  };

  const today = new Date().toISOString().split('T')[0];
  const inputBg = darkMode ? 'hsl(230 20% 18%)' : 'hsl(220 20% 98%)';
  const borderColor = darkMode ? 'hsl(230 20% 28%)' : 'hsl(var(--border))';
  const textColor = darkMode ? 'hsl(220 20% 88%)' : 'hsl(var(--text-primary))';
  const mutedColor = darkMode ? 'hsl(220 15% 50%)' : 'hsl(var(--text-muted))';
  const expandedBg = darkMode ? 'hsl(230 20% 16%)' : 'hsl(220 20% 97%)';

  // Show expanded row if there's a value OR if showPriorities is on (to show due date at least)
  const showExpanded = showPriorities || expanded || !!value;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Main input row */}
      <div className="flex gap-4 items-stretch">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (!expanded && e.target.value) setExpanded(true);
            }}
            onFocus={() => setExpanded(true)}
            onKeyDown={handleKeyDown}
            placeholder="Add a new task..."
            maxLength={200}
            className="task-input w-full px-4 py-[13px] rounded-xl text-sm font-medium placeholder:font-normal"
            style={{
              border: `1.5px solid ${borderColor}`,
              background: inputBg,
              color: textColor,
              outline: 'none',
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
            }}
            aria-label="New task text"
            autoComplete="off"
            spellCheck
            key={`input-shake-${shakeKey}`}
          />
          {value.length > 150 && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium tabular-nums"
              style={{ color: value.length > 190 ? 'hsl(var(--danger))' : mutedColor }}
            >
              {200 - value.length}
            </span>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={!value.trim()}
          className="add-btn px-4 py-[13px] rounded-xl text-sm font-semibold text-white flex items-center gap-2 whitespace-nowrap shadow-sm"
          style={{
            background: 'linear-gradient(180deg, #b8b0ff 0%, #a59cff 100%)',
            minWidth: '122px',
            justifyContent: 'center',
          }}
          aria-label="Add task"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="hidden sm:inline">Add Task</span>
        </button>
      </div>

      {/* Expanded options row */}
      <div
        style={{
          maxHeight: showExpanded ? '64px' : '0px',
          overflow: 'hidden',
          transition: 'max-height 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div className="flex gap-2 items-center pt-0.5">
          {/* Priority selector — always shown */}
          <div
            className="flex items-center gap-1 rounded-xl px-1 py-1 min-w-0"
            style={{ background: expandedBg, border: `1.5px solid ${borderColor}` }}
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPriority(opt.value)}
                className="flex items-center gap-1.5 px-2.5 py-[5px] rounded-full text-[11px] font-semibold transition-all"
                style={{
                  background: priority === opt.value ? opt.bg : 'transparent',
                  color:
                    priority === opt.value
                      ? opt.color
                      : darkMode
                        ? 'hsl(220 15% 55%)'
                        : 'hsl(var(--text-secondary))',
                  border:
                    priority === opt.value ? `1px solid ${opt.border}` : '1px solid transparent',
                  transition: 'background 0.15s ease, color 0.15s ease, border-color 0.15s ease',
                }}
                aria-label={`Set priority to ${opt.label}`}
                aria-pressed={priority === opt.value}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: opt.color }}
                />
                {opt.label}
              </button>
            ))}
          </div>

          {/* Due date picker */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="relative flex-1">
              <input
                type="date"
                value={dueDate}
                min={today}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-[9px] rounded-xl text-[11px] font-medium"
                style={{
                  border: `1.5px solid ${borderColor}`,
                  background: dueDate
                    ? darkMode
                      ? 'hsl(243 40% 18%)'
                      : 'hsl(243 75% 99%)'
                    : inputBg,
                  color: dueDate ? textColor : mutedColor,
                  outline: 'none',
                  cursor: 'pointer',
                }}
                aria-label="Due date"
              />
            </div>
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate('')}
                className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg"
                style={{
                  color: mutedColor,
                  background: darkMode ? 'hsl(230 20% 22%)' : 'hsl(220 20% 95%)',
                }}
                aria-label="Clear due date"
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
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
