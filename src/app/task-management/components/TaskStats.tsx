import React from 'react';

interface TaskStatsProps {
  activeCount: number;
  completedCount: number;
  totalCount: number;
  darkMode: boolean;
}

export default function TaskStats({
  activeCount,
  completedCount,
  totalCount,
  darkMode,
}: TaskStatsProps) {
  const stats = [
    { label: 'Total', value: totalCount, color: '#5b5cf6' },
    { label: 'Active', value: activeCount, color: '#f59e0b' },
    { label: 'Done', value: completedCount, color: '#22c55e' },
  ];

  return (
    <div
      className="grid grid-cols-3 border-b"
      style={{ borderColor: darkMode ? 'hsl(230 20% 22%)' : 'hsl(var(--border))' }}
    >
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="flex flex-col items-center justify-center px-3 py-5"
          style={{
            borderRight:
              index < stats.length - 1
                ? `1px solid ${darkMode ? 'hsl(230 20% 22%)' : 'hsl(var(--border))'}`
                : 'none',
          }}
        >
          <span className="text-[1.9rem] font-bold leading-none" style={{ color: stat.color }}>
            {stat.value}
          </span>
          <span
            className="mt-2 text-[11px] font-medium"
            style={{ color: darkMode ? 'hsl(220 15% 58%)' : 'hsl(var(--text-muted))' }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}
