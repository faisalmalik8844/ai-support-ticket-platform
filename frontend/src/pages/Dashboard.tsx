import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ticketService } from '../services/ticketService';
import { AnalyticsSummary, TicketTrendItem } from '../types/ticket';
import {
  BarChart3,
  CheckCircle,
  AlertTriangle,
  FolderOpen,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  Layers,
  Flame,
  CreditCard,
  Cpu,
  UserCheck,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [trends, setTrends] = useState<TicketTrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setError(null);
    try {
      const [summaryRes, trendsRes] = await Promise.all([
        ticketService.getAnalyticsSummary(),
        ticketService.getAnalyticsTrends(7),
      ]);
      setSummary(summaryRes);
      setTrends(trendsRes.trends);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadAnalytics();

    // Live background polling every 12 seconds
    const interval = setInterval(() => {
      loadAnalytics();
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  if (loading && !summary) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-semibold text-slate-500">Loading intelligence metrics...</p>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-xs text-rose-700 max-w-xl mx-auto shadow-xs">
        <p className="font-bold text-sm">Unable to load analytics metrics</p>
        <p className="mt-1">{error || 'Staff authorization required.'}</p>
        <button
          onClick={() => {
            setLoading(true);
            loadAnalytics();
          }}
          className="mt-4 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const maxTrend = Math.max(...trends.map((t) => t.count), 1);

  const getCategoryIcon = (name: string) => {
    switch (name) {
      case 'Billing':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'Technical':
        return <Cpu className="w-4 h-4 text-indigo-600" />;
      case 'Account':
        return <UserCheck className="w-4 h-4 text-sky-600" />;
      default:
        return <MessageSquare className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Live Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Staff/Admin Dashboard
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
            Real-time workload ingestion, category distribution, and SLA resolution health
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            loadAnalytics();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-all active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Urgent Alert Banner */}
      {summary.open_high_priority_tickets > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-rose-50/70 to-amber-50/60 border border-rose-200/80 flex items-center justify-between gap-4 shadow-xs animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0 shadow-xs">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-950">
                {summary.open_high_priority_tickets} High Priority {summary.open_high_priority_tickets === 1 ? 'Ticket' : 'Tickets'} Pending Triage
              </h4>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Urgent inquiries require immediate staff review under standard SLA commitments.
              </p>
            </div>
          </div>
          <Link
            to="/tickets"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-white hover:bg-rose-100/80 border border-rose-200 shadow-xs transition-all whitespace-nowrap"
          >
            <span>Review Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tickets */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs card-hover-effect relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-sky-500"></div>
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span>Total Tickets</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <FolderOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{summary.total_tickets}</div>
          <div className="mt-2 text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <span className="text-emerald-600 font-semibold">&bull; 100% ingested</span>
          </div>
        </div>

        {/* High Priority */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs card-hover-effect relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-amber-500"></div>
          <div className="flex items-center justify-between text-rose-600 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span>Urgent Queue</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-600 tracking-tight">
            {summary.open_high_priority_tickets}
          </div>
          <div className="mt-2 text-[11px] text-rose-600 font-medium">
            Requires immediate response
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs card-hover-effect relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-emerald-500"></div>
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span>Active Domains</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {summary.tickets_by_category.length}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 font-medium">
            Automated ML classification
          </div>
        </div>

        {/* Health */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs card-hover-effect relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          <div className="flex items-center justify-between text-emerald-600 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span>Platform Health</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 tracking-tight">99.9%</div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Operational & Healthy
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Volume Trends (Last 7 Days) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span>Ticket Ingestion Volume (7 Days)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Daily incoming support request distribution
              </p>
            </div>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-6 border-b border-slate-100">
            {trends.map((item, idx) => {
              const heightPct = Math.max((item.count / maxTrend) * 100, 8);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="text-[11px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.count}
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[42px] bg-gradient-to-t from-slate-900 to-indigo-900 group-hover:from-indigo-600 group-hover:to-indigo-500 rounded-t-xl transition-all shadow-xs"
                  ></div>
                  <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap mt-1">
                    {item.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Breakdown by Category */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Domain Distribution</span>
            </h3>

            <div className="space-y-4">
              {summary.tickets_by_category.map((cat, idx) => {
                const pct =
                  summary.total_tickets > 0
                    ? Math.round((cat.count / summary.total_tickets) * 100)
                    : 0;
                return (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(cat.name)}
                        <span>{cat.name}</span>
                      </div>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {cat.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full bg-gradient-to-r from-slate-900 to-indigo-600 rounded-full transition-all"
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100">
            <Link
              to="/tickets"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center justify-between group"
            >
              <span>Explore full ticket queue</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Status & Priority Matrices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Status */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
            Tickets by Workflow Status
          </h3>
          <div className="divide-y divide-slate-100">
            {summary.tickets_by_status.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.name}</span>
                <span className="font-bold px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-mono text-[11px]">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
            Tickets by Severity Priority
          </h3>
          <div className="divide-y divide-slate-100">
            {summary.tickets_by_priority.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.name} Priority</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-md font-mono text-[11px] ${item.name === 'High'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : item.name === 'Medium'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                >
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
