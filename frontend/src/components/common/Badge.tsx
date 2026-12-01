import React from 'react';
import {
  getStatusBadgeStyle,
  getPriorityBadgeStyle,
  getCategoryBadgeStyle,
} from '../../utils/formatters';
import { TicketStatus, TicketPriority, TicketCategory } from '../../types/ticket';
import {
  CreditCard,
  Cpu,
  UserCheck,
  MessageSquare,
  Sparkles,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export const StatusBadge: React.FC<{ status: TicketStatus | string; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  const style = getStatusBadgeStyle(status);

  const getStatusIcon = () => {
    switch (status) {
      case 'Open':
        return <Clock className="w-3 h-3 text-blue-500 animate-pulse" />;
      case 'In Progress':
        return <Clock className="w-3 h-3 text-amber-500" />;
      case 'Waiting':
        return <Clock className="w-3 h-3 text-purple-500" />;
      case 'Resolved':
        return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
      case 'Closed':
        return <XCircle className="w-3 h-3 text-slate-400" />;
      default:
        return <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border shadow-xs transition-colors ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${style.bg} ${style.text} ${style.border}`}
    >
      {getStatusIcon()}
      <span>{status}</span>
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: TicketPriority | string; size?: 'sm' | 'md' }> = ({
  priority,
  size = 'md',
}) => {
  const style = getPriorityBadgeStyle(priority);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-semibold tracking-wide border shadow-xs ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      } ${style.bg} ${style.text} ${style.border}`}
    >
      {priority === 'High' && <AlertTriangle className="w-3 h-3 text-rose-500" />}
      {priority !== 'High' && <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>}
      <span>{priority}</span>
    </span>
  );
};

export const CategoryBadge: React.FC<{
  category: TicketCategory | string | null;
  isAutoPredicted?: boolean;
  size?: 'sm' | 'md';
}> = ({ category, isAutoPredicted, size = 'md' }) => {
  if (!category) return null;
  const style = getCategoryBadgeStyle(category);

  const getCategoryIcon = () => {
    switch (category) {
      case 'Billing':
        return <CreditCard className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Technical':
        return <Cpu className="w-3.5 h-3.5 text-indigo-600" />;
      case 'Account':
        return <UserCheck className="w-3.5 h-3.5 text-sky-600" />;
      case 'General':
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg font-medium border shadow-xs transition-all ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${
        isAutoPredicted
          ? 'border-indigo-200 bg-gradient-to-r from-indigo-50/80 to-purple-50/80 text-indigo-800 ring-1 ring-indigo-400/20'
          : `${style.bg} ${style.text} ${style.border}`
      }`}
      title={isAutoPredicted ? 'AI Auto-suggested domain' : 'Verified domain'}
    >
      {isAutoPredicted ? <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" /> : getCategoryIcon()}
      <span>{category}</span>
    </span>
  );
};
