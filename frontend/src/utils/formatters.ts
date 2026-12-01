import { TicketStatus, TicketPriority, TicketCategory } from '../types/ticket';

/**
 * Normalizes backend date strings to proper UTC Date instances.
 * If backend sends ISO without 'Z' (e.g. SQLite naive datetime),
 * append 'Z' so JavaScript treats it as UTC rather than local time.
 */
export function parseUTCDate(dateString: string): Date {
  if (!dateString) return new Date();
  const hasTimezone = dateString.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(dateString);
  const normalized = hasTimezone ? dateString : dateString + 'Z';
  return new Date(normalized);
}

export function formatDate(dateString: string): string {
  try {
    const date = parseUTCDate(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString: string): string {
  try {
    const date = parseUTCDate(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds <= 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return formatDate(dateString);
  } catch {
    return dateString;
  }
}

export function getStatusBadgeStyle(status: TicketStatus | string): {
  bg: string;
  text: string;
  dot: string;
  border: string;
} {
  switch (status) {
    case 'Open':
      return {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        dot: 'bg-blue-500',
        border: 'border-blue-200',
      };
    case 'In Progress':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        border: 'border-amber-200',
      };
    case 'Waiting':
      return {
        bg: 'bg-purple-50',
        text: 'text-purple-700',
        dot: 'bg-purple-500',
        border: 'border-purple-200',
      };
    case 'Resolved':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        dot: 'bg-emerald-500',
        border: 'border-emerald-200',
      };
    case 'Closed':
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
        border: 'border-slate-200',
      };
    default:
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-700',
        dot: 'bg-slate-500',
        border: 'border-slate-200',
      };
  }
}

export function getPriorityBadgeStyle(priority: TicketPriority | string): {
  bg: string;
  text: string;
  dot: string;
  border: string;
} {
  switch (priority) {
    case 'High':
      return {
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        dot: 'bg-rose-500',
        border: 'border-rose-200',
      };
    case 'Medium':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        border: 'border-amber-200',
      };
    case 'Low':
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
        border: 'border-slate-200',
      };
    default:
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
        border: 'border-slate-200',
      };
  }
}

export function getCategoryBadgeStyle(category: TicketCategory | string): {
  bg: string;
  text: string;
  border: string;
} {
  switch (category) {
    case 'Technical':
      return {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        border: 'border-indigo-200',
      };
    case 'Billing':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    case 'Account':
      return {
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        border: 'border-sky-200',
      };
    case 'General':
    default:
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
      };
  }
}
