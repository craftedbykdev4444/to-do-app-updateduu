'use client';

import React from 'react';
import type { FilterType } from './TaskManagementClient';

interface FilterTabsProps {
  filter: FilterType;
  onFilterChange: (f: FilterType) => void;
  activeCount: number;
  completedCount: number;
  totalCount: number;
  darkMode: boolean;
}

const TABS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Done' },
];

export default function FilterTabs({
  filter,
  onFilterChange,
  activeCount,
  completedCount,
  totalCount,
  darkMode,
}: FilterTabsProps) {
  const countFor = (key: FilterType) => {
    if (key === 'all') return totalCount;
    if (key === 'active') return activeCount;
    return completedCount;
  };

  const borderColor = darkMode ? 'hsl(230 20% 22%)' : 'hsl(var(--border))';
  const inactiveBadgeBg = darkMode ? 'hsl(230 20% 22%)' : 'hsl(220 15% 92%)';
  const inactiveBadgeColor = darkMode ? 'hsl(220 15% 50%)' : 'hsl(var(--text-muted))';

  return (
    <div
      className="flex items-center gap-0"
      style={{ borderBottom: `1px solid ${borderColor}` }}
      role="tablist"
      aria-label="Task filter"
    >
      {TABS.map((tab) => (
        <button
          key={`filter-tab-${tab.key}`}
          role="tab"
          aria-selected={filter === tab.key}
          onClick={() => onFilterChange(tab.key)}
          className={`filter-tab px-3 py-2 text-sm font-medium flex items-center gap-1.5 ${filter === tab.key ? 'active' : ''}`}
          style={{
            color:
              filter === tab.key
                ? 'hsl(var(--primary))'
                : darkMode
                  ? 'hsl(220 15% 50%)'
                  : 'hsl(var(--text-muted))',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {tab.label}
          <span
            className="inline-flex items-center justify-center text-[10px] font-semibold rounded-full px-1.5 min-w-[18px] h-[18px] tabular-nums"
            style={{
              background: filter === tab.key ? 'hsl(var(--primary-light))' : inactiveBadgeBg,
              color: filter === tab.key ? 'hsl(var(--primary))' : inactiveBadgeColor,
              transition: 'background 0.15s ease, color 0.15s ease',
            }}
          >
            {countFor(tab.key)}
          </span>
        </button>
      ))}
    </div>
  );
}
