import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { CivicComplaint } from '../types';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  User,
  MapPin,
  Calendar,
  ThumbsUp,
  FileCheck,
  Star,
} from 'lucide-react';

export const MyRequestsView: React.FC = () => {
  const {
    language,
    setActiveView,
    complaints,
    waterReports,
    submitCitizenFeedback,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [searchRef, setSearchRef] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<CivicComplaint | null>(() => complaints[0] || null);
  const [rating, setRating] = useState(5);
  const [feedbackNotes, setFeedbackNotes] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRef.trim()) return;

    const found = complaints.find(
      (c) =>
        c.referenceNumber.toLowerCase() === searchRef.trim().toLowerCase() ||
        c.id.toLowerCase() === searchRef.trim().toLowerCase()
    );

    if (found) {
      setSelectedTicket(found);
      showToast(`Found ticket: ${found.referenceNumber}`, 'success');
    } else {
      showToast(`No ticket found matching "${searchRef}". Please check your reference code.`, 'warning');
    }
  };

  const handleFeedbackSubmit = () => {
    if (!selectedTicket) return;
    submitCitizenFeedback(selectedTicket.id, rating, feedbackNotes || 'Resolved satisfactorily');
    // Refresh active ticket view
    setSelectedTicket({
      ...selectedTicket,
      feedback: {
        rating,
        confirmedResolved: rating >= 3,
        comment: feedbackNotes || 'Resolved satisfactorily',
        submittedAt: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveView('home')}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{t('back')}</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">📋</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {t('myRequests')}
              </h1>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                Live Status Tracker
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Track progress, field officer updates, completion evidence, and verify resolutions
            </p>
          </div>
        </div>
      </div>

      {/* Ticket Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              placeholder="Enter Ticket Reference ID (e.g. JS-CIV-2026-8819)..."
              className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-xs"
          >
            Track Ticket
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Submitted Complaints */}
        <div className="space-y-3">
          <h2 className="font-extrabold text-slate-900 text-sm flex items-center justify-between">
            <span>Submitted Grievances ({complaints.length})</span>
            <span className="text-xs text-slate-400 font-normal">Tap to inspect</span>
          </h2>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {complaints.map((item) => {
              const isSelected = selectedTicket?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedTicket(item)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-200 shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-black text-slate-900">
                      {item.referenceNumber}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        item.status === 'RESOLVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800'
                          : item.status === 'ESCALATED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    📍 {item.location.address}
                  </p>

                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-[11px] text-slate-400">
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    <span className="capitalize text-slate-600 font-semibold">{item.category}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Ticket Lifecycle & Officer Updates */}
        <div className="lg:col-span-2 space-y-4">
          {selectedTicket ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-emerald-700 text-base">
                      {selectedTicket.referenceNumber}
                    </span>
                    <TrustBadge status={selectedTicket.trustStatus} />
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-lg mt-0.5">
                    {selectedTicket.title}
                  </h3>
                </div>

                <span
                  className={`text-xs font-black px-3 py-1 rounded-full ${
                    selectedTicket.status === 'RESOLVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedTicket.status === 'IN_PROGRESS'
                      ? 'bg-blue-100 text-blue-800'
                      : selectedTicket.status === 'ESCALATED'
                      ? 'bg-red-100 text-red-800 animate-pulse'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  Status: {selectedTicket.status}
                </span>
              </div>

              {/* Progress Milestones Bar */}
              <div className="py-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Complaint Resolution Journey
                </span>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {[
                    { label: 'Submitted', done: true },
                    { label: 'Routed', done: true },
                    {
                      label: 'In Progress',
                      done:
                        selectedTicket.status === 'IN_PROGRESS' ||
                        selectedTicket.status === 'RESOLVED',
                    },
                    { label: 'Resolved', done: selectedTicket.status === 'RESOLVED' },
                  ].map((step, idx) => (
                    <div key={idx} className="space-y-1">
                      <div
                        className={`h-2 rounded-full ${
                          step.done ? 'bg-emerald-600' : 'bg-slate-200'
                        }`}
                      />
                      <span
                        className={`text-[11px] font-bold ${
                          step.done ? 'text-emerald-800' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Details & Officer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl text-xs text-slate-700">
                <div>
                  <span className="text-slate-500 block">Department Responsible:</span>
                  <strong className="text-slate-900 font-bold">{selectedTicket.department}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Assigned Field Officer:</span>
                  <strong className="text-slate-900 font-bold">
                    {selectedTicket.assignedOfficer
                      ? `${selectedTicket.assignedOfficer.name} (${selectedTicket.assignedOfficer.phone})`
                      : 'Assigned to Ward Junior Engineer'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Locality / Address:</span>
                  <span>{selectedTicket.location.address}, {selectedTicket.location.district}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Reported On:</span>
                  <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Work Evidence and Progress Logs */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-slate-900 text-sm">
                  Official Work Updates & Progress Proof
                </h4>

                <div className="space-y-2.5">
                  {selectedTicket.updates.map((up) => (
                    <div
                      key={up.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>{up.updatedBy}</span>
                          <span className="text-[10px] bg-slate-200 px-1.5 py-0.2 rounded-xs font-normal capitalize">
                            {up.role}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[11px] font-normal">
                          {new Date(up.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-slate-700">{up.comment}</p>

                      {/* Photo evidence if officer attached proof */}
                      {up.evidencePhoto && (
                        <div className="space-y-1 pt-1">
                          <span className="text-[11px] font-bold text-emerald-800 block">
                            Field Officer Photo Proof:
                          </span>
                          <img
                            src={up.evidencePhoto}
                            alt="Resolution Proof"
                            className="w-56 h-32 object-cover rounded-xl border border-emerald-300"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Citizen Resolution Feedback confirmation */}
              {selectedTicket.status === 'RESOLVED' && !selectedTicket.feedback && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-3">
                  <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    Verify Work Completion & Submit Feedback
                  </h4>
                  <p className="text-xs text-emerald-900">
                    Has the work been completed satisfactorily? Please rate and confirm closure for government public service records.
                  </p>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Your Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        className={`text-xl transition-all ${
                          star <= rating ? 'text-amber-500 scale-110' : 'text-slate-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-slate-600 ml-1">
                      ({rating}/5 Stars)
                    </span>
                  </div>

                  <input
                    type="text"
                    value={feedbackNotes}
                    onChange={(e) => setFeedbackNotes(e.target.value)}
                    placeholder="Provide your feedback comment (e.g., Road repaired smoothly, clean work)..."
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs bg-white"
                  />

                  <button
                    onClick={handleFeedbackSubmit}
                    className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-xs"
                  >
                    Confirm Resolution & Close Ticket
                  </button>
                </div>
              )}

              {selectedTicket.feedback && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    <strong>Citizen Verification Recorded:</strong> {selectedTicket.feedback.rating}/5 Stars — "{selectedTicket.feedback.comment}"
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
              Select a ticket from the left column to view its detailed timeline.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
