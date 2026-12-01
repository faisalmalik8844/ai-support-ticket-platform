import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ticketService } from '../services/ticketService';
import {
  Ticket,
  TicketHistory,
  TicketStatus,
  TicketPriority,
  TicketCategory,
} from '../types/ticket';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/common/Badge';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  Clock,
  User,
  Shield,
  Trash2,
  CheckCircle,
  FileText,
  AlertCircle,
  Save,
  Copy,
  Check,
  CreditCard,
  Cpu,
  UserCheck,
  MessageSquare,
  Sparkles,
  ArrowRight,
  History,
} from 'lucide-react';

export const TicketDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Staff workbench state
  const [statusVal, setStatusVal] = useState<TicketStatus>('Open');
  const [priorityVal, setPriorityVal] = useState<TicketPriority>('Medium');
  const [categoryVal, setCategoryVal] = useState<TicketCategory>('General');
  const [note, setNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTicket = useCallback(async () => {
    if (isNaN(ticketId)) return;
    setLoading(true);
    setError(null);
    try {
      const [ticketData, historyData] = await Promise.all([
        ticketService.getTicketById(ticketId),
        ticketService.getTicketHistory(ticketId),
      ]);
      setTicket(ticketData);
      setHistory(historyData);

      // Initialize workbench form
      setStatusVal(ticketData.status);
      setPriorityVal(ticketData.priority);
      setCategoryVal(
        (ticketData.final_category as TicketCategory) ||
          (ticketData.predicted_category as TicketCategory) ||
          'General'
      );
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load ticket details.');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    loadTicket();

    // Live background sync every 6 seconds
    const interval = setInterval(() => {
      if (ticketId && !isNaN(ticketId)) {
        Promise.all([
          ticketService.getTicketById(ticketId),
          ticketService.getTicketHistory(ticketId),
        ])
          .then(([ticketData, historyData]) => {
            setTicket(ticketData);
            setHistory(historyData);
          })
          .catch(() => {});
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [loadTicket, ticketId]);

  // Re-render tick every 15s so relative timestamps stay accurate
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 15000);
    return () => clearInterval(t);
  }, []);

  const handleCopyDetails = () => {
    if (!ticket) return;
    const text = `Ticket #${ticket.id}: ${ticket.subject}\n\n${ticket.description}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket) return;

    setIsUpdating(true);
    setActionSuccess(null);
    setError(null);

    try {
      const updated = await ticketService.updateTicket(ticket.id, {
        status: statusVal,
        priority: priorityVal,
        final_category: categoryVal,
        note: note.trim() || undefined,
      });

      setTicket(updated);
      setNote('');
      setActionSuccess('Ticket updated and audit entry recorded.');

      // Refresh history log
      const updatedHistory = await ticketService.getTicketHistory(ticket.id);
      setHistory(updatedHistory);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      const message =
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
          ? detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
          : err.message || 'Failed to update ticket.';
      setError(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!ticket) return;
    if (!window.confirm(`Are you sure you want to permanently delete Ticket #${ticket.id}?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await ticketService.deleteTicket(ticket.id);
      navigate('/tickets');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete ticket.');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-semibold text-slate-500">Loading ticket workspace...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="py-20 text-center max-w-md mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
          <FileText className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">Ticket not found</h2>
        <p className="text-xs text-slate-500 mt-1">
          This ticket may have been removed or you may not have authorization to view it.
        </p>
        <Link
          to="/tickets"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Ticket Queue</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <Link
            to="/tickets"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all shadow-xs group"
            title="Back to tickets"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </Link>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-slate-400">
                #{ticket.id}
              </span>
              <StatusBadge status={ticket.status} size="sm" />
              <PriorityBadge priority={ticket.priority} size="sm" />
              <CategoryBadge
                category={ticket.final_category || ticket.predicted_category}
                isAutoPredicted={!ticket.final_category && !!ticket.predicted_category}
                size="sm"
              />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 mt-1 flex items-center gap-2">
              <span>{ticket.subject}</span>
              <button
                onClick={handleCopyDetails}
                className="text-slate-400 hover:text-indigo-600 p-1 rounded-lg transition-colors"
                title="Copy details"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </h1>
          </div>
        </div>

        {/* Right header actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/80 shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Live Sync</span>
          </div>

          {isStaff && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/80 rounded-xl transition-all shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-medium text-emerald-800 flex items-center gap-2 shadow-xs animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-medium text-rose-800 flex items-center gap-2 shadow-xs animate-fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Description & Audit History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Description Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Customer Inquiry Description
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                Created by Customer #{ticket.created_by}
              </span>
            </div>

            <div className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200/60 font-sans">
              {ticket.description}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Reported On
                </span>
                <span className="text-slate-800 font-semibold">{formatDate(ticket.created_at)}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Last Activity
                </span>
                <span className="text-slate-800 font-semibold">{formatRelativeTime(ticket.updated_at)}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Triage Domain
                </span>
                <div className="mt-0.5">
                  <CategoryBadge
                    category={ticket.final_category || ticket.predicted_category}
                    isAutoPredicted={!ticket.final_category && !!ticket.predicted_category}
                    size="sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Activity & Audit Trail Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Activity & Audit Trail
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                {history.length} {history.length === 1 ? 'event' : 'events'} recorded
              </span>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                No status transitions or staff notes logged yet.
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {history.map((record, index) => (
                  <div key={record.id || index} className="relative group">
                    {/* Bullet marker */}
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white border-2 border-indigo-600 shadow-xs flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                    </div>

                    <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/70 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                        <span className="font-semibold text-slate-800">
                          {record.old_status && record.new_status ? (
                            <span>
                              Status changed from{' '}
                              <span className="px-1.5 py-0.2 rounded bg-slate-200/80 font-mono text-[11px]">
                                {record.old_status}
                              </span>{' '}
                              &rarr;{' '}
                              <span className="px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 font-mono text-[11px]">
                                {record.new_status}
                              </span>
                            </span>
                          ) : (
                            <span>Audit Update</span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {formatRelativeTime(record.created_at)}
                        </span>
                      </div>

                      {record.note && (
                        <div className="mt-2 text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/60 leading-relaxed font-sans text-xs">
                          {record.note}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Staff Workbench Inspector */}
        <div>
          {isStaff ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs sticky top-20">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Staff Action Workbench
                </h3>
              </div>

              <form onSubmit={handleUpdate} className="space-y-4">
                {/* Status selector */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Ticket Status
                  </label>
                  <select
                    value={statusVal}
                    onChange={(e) => setStatusVal(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50/70 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white shadow-xs"
                  >
                    <option value="Open">🔵 Open</option>
                    <option value="In Progress">🟡 In Progress</option>
                    <option value="Waiting">🟣 Waiting</option>
                    <option value="Resolved">🟢 Resolved</option>
                    <option value="Closed">⚪ Closed</option>
                  </select>
                </div>

                {/* Priority Selector Pills */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Priority Level
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Low', 'Medium', 'High'] as TicketPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriorityVal(p)}
                        className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                          priorityVal === p
                            ? p === 'High'
                              ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-xs ring-1 ring-rose-400/30'
                              : p === 'Medium'
                              ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-xs ring-1 ring-amber-400/30'
                              : 'bg-slate-100 border-slate-300 text-slate-700 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Domain Category Selector */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Domain (Category Override)
                  </label>
                  <select
                    value={categoryVal}
                    onChange={(e) => setCategoryVal(e.target.value as TicketCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50/70 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white shadow-xs"
                  >
                    <option value="Billing">💳 Billing</option>
                    <option value="Technical">⚙️ Technical</option>
                    <option value="Account">👤 Account</option>
                    <option value="General">💬 General</option>
                  </select>
                  {ticket.predicted_category && (
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      AI original suggestion: <strong>{ticket.predicted_category}</strong>
                    </span>
                  )}
                </div>

                {/* Quick canned replies */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Internal Resolution Note
                    </label>
                  </div>
                  <div className="flex gap-1 flex-wrap mb-1.5">
                    <button
                      type="button"
                      onClick={() => setNote('Investigating issue with team')}
                      className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      + Investigating
                    </button>
                    <button
                      type="button"
                      onClick={() => setNote('Sent updated invoice to customer')}
                      className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      + Sent Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setNote('Issue resolved successfully')}
                      className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                    >
                      + Resolved
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Log resolution steps or internal remarks..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/70 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white resize-none placeholder:text-slate-400 shadow-xs"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-indigo-600 disabled:opacity-50 shadow-sm shadow-slate-900/10 hover:shadow-indigo-500/25 transition-all active:scale-98"
                >
                  {isUpdating ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-100">
                Ticket Metadata
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Current Status
                  </span>
                  <StatusBadge status={ticket.status} size="sm" />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Priority
                  </span>
                  <PriorityBadge priority={ticket.priority} size="sm" />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Assigned Domain
                  </span>
                  <CategoryBadge category={ticket.final_category || ticket.predicted_category} size="sm" />
                </div>
              </div>

              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 text-[11px] text-indigo-900 leading-relaxed font-medium">
                Our support engineering team is actively working on your ticket. You will receive real-time updates as action is taken.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
