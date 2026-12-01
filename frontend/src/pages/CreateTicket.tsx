import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ticketService } from '../services/ticketService';
import { useDebounce } from '../hooks/useDebounce';
import { CategoryBadge } from '../components/common/Badge';
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Send,
  Zap,
} from 'lucide-react';

export const CreateTicket: React.FC = () => {
  const navigate = useNavigate();

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedSubject = useDebounce(subject, 400);
  const debouncedDescription = useDebounce(description, 500);

  // Live auto-classification preview as user types
  useEffect(() => {
    const runClassification = async () => {
      if (debouncedSubject.length >= 4 && debouncedDescription.length >= 8) {
        setIsClassifying(true);
        try {
          const res = await ticketService.classifyTicket(
            debouncedSubject,
            debouncedDescription
          );
          setSuggestedCategory(res.predicted_category);
        } catch {
          // Silent fallback on prediction failure
        } finally {
          setIsClassifying(false);
        }
      } else {
        setSuggestedCategory(null);
      }
    };

    runClassification();
  }, [debouncedSubject, debouncedDescription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.length < 5) {
      setError('Subject must be at least 5 characters long.');
      return;
    }
    if (description.length < 10) {
      setError('Description must be at least 10 characters long.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const created = await ticketService.createTicket({
        subject,
        description,
      });
      navigate(`/tickets/${created.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit ticket.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to ticket queue</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Submit New Support Request
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Provide the details of your inquiry. Our automated triage model will categorize and route it immediately.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-medium text-rose-700 flex items-center gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form Area */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-2">
                Subject Summary <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Cannot process invoice payment for March"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all placeholder:text-slate-400 shadow-xs"
              />
              <p className="mt-1.5 text-[11px] text-slate-400">
                A concise headline of the issue (minimum 5 characters).
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-2">
                Detailed Context & Steps <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={7}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Please describe steps to reproduce, relevant error codes, expected behavior, and business impact..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all placeholder:text-slate-400 resize-y shadow-xs"
              ></textarea>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Clear details enable our engineering team to resolve issues rapidly.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                to="/tickets"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-indigo-600 disabled:opacity-50 transition-all shadow-sm shadow-slate-900/10 hover:shadow-indigo-500/25 active:scale-98"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Submit Ticket</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Smart Assistant Panel */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-white via-indigo-50/20 to-purple-50/30 rounded-2xl border border-indigo-200/60 p-5 shadow-xs relative overflow-hidden">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Smart Category Preview
              </h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              As you compose your request, our model automatically classifies the domain to route your ticket to the right department.
            </p>

            <div className="p-4 rounded-xl bg-white/90 border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Suggested Triage Domain:
              </span>

              {isClassifying ? (
                <div className="flex items-center gap-2 text-xs text-indigo-600 py-1 font-semibold">
                  <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing inquiry semantics...</span>
                </div>
              ) : suggestedCategory ? (
                <div className="flex items-center gap-2">
                  <CategoryBadge category={suggestedCategory} isAutoPredicted />
                  <span className="text-[11px] text-slate-400 font-medium">
                    (Auto-assigned)
                  </span>
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic">
                  Awaiting title and description...
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 text-xs text-slate-600 space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Enterprise SLA Standards</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Inquiries are monitored 24/7 by dedicated support engineers with guaranteed triage and response tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
