import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ticketService, TicketFilterParams } from '../services/ticketService';
import { Ticket } from '../types/ticket';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/common/Badge';
import { formatRelativeTime } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Plus,
  RefreshCw,
  Filter,
  ChevronRight,
  Inbox,
  AlertCircle,
  X,
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';

export const TicketList: React.FC = () => {
  const { isStaff, user } = useAuth();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quick tab filter: 'all' | 'open' | 'in_progress' | 'high_priority' | 'resolved'
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'in_progress' | 'high_priority' | 'resolved'>('all');

  // Advanced Filters state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchTickets = useCallback(async () => {
    setError(null);
    try {
      const params: TicketFilterParams = {
        limit: 100,
      };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (categoryFilter) params.category = categoryFilter;

      const data = await ticketService.getTickets(params);
      setTickets(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, categoryFilter]);

  // Initial load
  useEffect(() => {
    setLoading(true);
    fetchTickets();
  }, [fetchTickets]);

  // Background auto-refresh every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTickets();
    }, 8000);
    return () => clearInterval(interval);
  }, [fetchTickets]);

  // Dynamic relative-time tick
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 15000);
    return () => clearInterval(t);
  }, []);

  // Compute tab counts
  const counts = useMemo(() => {
    return {
      all: tickets.length,
      open: tickets.filter((t) => t.status === 'Open').length,
      in_progress: tickets.filter((t) => t.status === 'In Progress').length,
      high: tickets.filter((t) => t.priority === 'High').length,
      resolved: tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length,
    };
  }, [tickets]);

  // Apply tab filtering on top of server data
  const displayedTickets = useMemo(() => {
    switch (activeTab) {
      case 'open':
        return tickets.filter((t) => t.status === 'Open');
      case 'in_progress':
        return tickets.filter((t) => t.status === 'In Progress');
      case 'high_priority':
        return tickets.filter((t) => t.priority === 'High');
      case 'resolved':
        return tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed');
      case 'all':
      default:
        return tickets;
    }
  }, [tickets, activeTab]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setCategoryFilter('');
    setActiveTab('all');
  };

  const hasActiveFilters = Boolean(search || statusFilter || priorityFilter || categoryFilter || activeTab !== 'all');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {isStaff ? 'Enterprise Ticket Queue' : 'Customer Dashboard'}
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/80 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Live Sync</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isStaff
              ? 'Real-time customer inquiries, AI triage domain suggestions, and audit history'
              : 'Track status and responses for your reported support inquiries'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setLoading(true);
              fetchTickets();
            }}
            title="Refresh tickets"
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-xs transition-all active:scale-95"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          <Link
            to="/tickets/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-indigo-600 shadow-sm shadow-slate-900/10 hover:shadow-indigo-500/25 transition-all active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Create Ticket</span>
          </Link>
        </div>
      </div>

      {/* Quick View Segmented Tabs & Search */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/80 overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <span>All Tickets</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-bold">
                {counts.all}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('open')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === 'open'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Clock className="w-3 h-3 text-blue-500" />
              <span>Open</span>
              {counts.open > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100/70 text-blue-700 font-bold">
                  {counts.open}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('in_progress')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === 'in_progress'
                  ? 'bg-white text-amber-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>In Progress</span>
              {counts.in_progress > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100/70 text-amber-700 font-bold">
                  {counts.in_progress}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('high_priority')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === 'high_priority'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Flame className="w-3 h-3 text-rose-500" />
              <span>Urgent / High</span>
              {counts.high > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-700 font-bold animate-pulse">
                  {counts.high}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('resolved')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === 'resolved'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span>Resolved</span>
              {counts.resolved > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100/70 text-emerald-700 font-bold">
                  {counts.resolved}
                </span>
              )}
            </button>
          </div>

          {/* Search Input & Filter Toggle */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search subject or details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent shadow-xs transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${showFilters || statusFilter || priorityFilter || categoryFilter
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Advanced Filters Drawer */}
        {showFilters && (
          <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-in">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50/50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Waiting">Waiting</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Filter by Priority
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50/50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Filter by Domain Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50/50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">All Categories</option>
                <option value="Billing">Billing</option>
                <option value="Technical">Technical</option>
                <option value="Account">Account</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-medium text-rose-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-all">
        {loading && tickets.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-3 text-xs font-semibold text-slate-500">Syncing tickets...</p>
          </div>
        ) : displayedTickets.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 shadow-xs">
              <Inbox className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No matching tickets</h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              {hasActiveFilters
                ? 'No inquiries match the current search filters or tab selection.'
                : 'No support requests recorded yet. Click below to submit your first ticket.'}
            </p>
            {hasActiveFilters ? (
              <button
                onClick={handleResetFilters}
                className="mt-4 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
              >
                Clear all filters
              </button>
            ) : (
              <Link
                to="/tickets/new"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-indigo-600 transition-all shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Ticket</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4 w-16">ID</th>
                  <th className="py-3 px-4">Subject & Issue Details</th>
                  <th className="py-3 px-4 w-32">Status</th>
                  <th className="py-3 px-4 w-28">Priority</th>
                  <th className="py-3 px-4 w-36">Domain</th>
                  <th className="py-3 px-4 w-32">Activity</th>
                  <th className="py-3 px-4 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {displayedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-all group border-l-2 border-l-transparent hover:border-l-indigo-600"
                  >
                    {/* Ticket ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">
                      #{ticket.id}
                    </td>

                    {/* Subject & snippet */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {ticket.subject}
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 max-w-lg">
                        {ticket.description}
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={ticket.status} size="sm" />
                    </td>

                    {/* Priority badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={ticket.priority} size="sm" />
                    </td>

                    {/* Category domain */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <CategoryBadge
                        category={ticket.final_category || ticket.predicted_category}
                        isAutoPredicted={!ticket.final_category && !!ticket.predicted_category}
                        size="sm"
                      />
                    </td>

                    {/* Relative timestamp */}
                    <td className="py-3.5 px-4 text-[11px] text-slate-400 whitespace-nowrap font-medium">
                      {formatRelativeTime(ticket.updated_at || ticket.created_at)}
                    </td>

                    {/* Arrow chevron */}
                    <td className="py-3.5 px-4 text-right">
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer info bar */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <span>
            Showing <strong className="text-slate-700 font-semibold">{displayedTickets.length}</strong> of{' '}
            <strong className="text-slate-700 font-semibold">{tickets.length}</strong> total tickets
          </span>
          <span className="hidden sm:inline">Click any row to open the workbench & audit log</span>
        </div>
      </div>
    </div>
  );
};
