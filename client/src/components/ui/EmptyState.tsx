'use client';

import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title = 'No data found',
  message = 'There are no records to display yet.',
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
        {icon || <Inbox size={28} className="text-gray-400" />}
      </div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1">{title}</h3>
      <p className="text-xs text-gray-400 dark:text-slate-500 max-w-xs">{message}</p>
    </div>
  );
}
