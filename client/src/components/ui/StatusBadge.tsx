'use client';

import { STATUS_COLORS, formatStatus } from '@/types';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const colorClass = STATUS_COLORS[status] || STATUS_COLORS[status.replace(/ /g, '_')] || 'bg-gray-500';

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white capitalize transition-colors duration-300 ${colorClass} ${className}`}
    >
      {formatStatus(status)}
    </span>
  );
}
