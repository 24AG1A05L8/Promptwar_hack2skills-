import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  CivicComplaint,
  ComplaintCategory,
  ComplaintPriority,
} from '../types';
import {
  classifyComplaintCategory,
  calculateDuplicateScore,
} from '../utils/civicLogic';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Camera,
  MapPin,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  Upload,
  User,
  Clock,
  ThumbsUp,
  Search,
  Filter,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';

export const CivicSathiView: React.FC = () => {
  const {
    language,
    setActiveView,
    complaints,
    userLocation,
    createComplaint,
    submitCitizenFeedback,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'report' | 'list'>('report');
  const [selectedComplaint, setSelectedComplaint] = useState<CivicComplaint | null>(null);

  // Form states initialized with active userLocation
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('roads');
  const [citizenName, setCitizenName] = useState('Venkata Rao');
  const [citizenPhone, setCitizenPhone] = useState('+91 98480 12345');
  const [address, setAddress] = useState(`${userLocation.locality}, ${userLocation.ward}`);
  const [district, setDistrict] = useState(userLocation.district);
  const [lat, setLat] = useState<number>(userLocation.lat);
  const [lng, setLng] = useState<number>(userLocation.lng);
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // AI Auto-tagging suggestion as user types
  const autoDetect = classifyComplaintCategory(`${title} ${description}`);

  // Duplicate detection
  const duplicateMatches = calculateDuplicateScore(
    { title: title || 'Pothole issue', category, lat, lng },
    complaints.map((c) => ({
      id: c.id,
      referenceNumber: c.referenceNumber,
      title: c.title,
      category: c.category,
      lat: c.location.lat,
      lng: c.location.lng,
    }))
  );

  const handleCaptureLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude);
          setLng(pos.coords.longitude);
          setIsLocating(false);
          showToast('GPS Location captured successfully!', 'success');
        },
        () => {
          // Fallback to active user jurisdiction
          setLat(userLocation.lat);
          setLng(userLocation.lng);
          setIsLocating(false);
          showToast(`Using jurisdiction ${userLocation.ward}`, 'info');
        },
        { timeout: 5000 }
      );
    } else {
      setIsLocating(false);
      showToast('Geolocation not supported, using manual location', 'info');
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoUrl(url);
      showToast('Photo attached for AI damage verification', 'info');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please provide a title and problem description.', 'warning');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const newTicket = createComplaint({
        title,
        description,
        category,
        citizenName,
        citizenPhone,
        location: {
          address,
          district,
          state: 'Andhra Pradesh',
          pincode: '522001',
          lat,
          lng,
        },
        media: photoUrl
          ? [
              {
                id: `m-${Date.now()}`,
                url: photoUrl,
                type: 'photo',
                uploadedAt: new Date().toISOString(),
                caption: 'Citizen uploaded damage evidence',
              },
            ]
          : [],
      });

      setSubmitting(false);
      // Reset form
      setTitle('');
      setDescription('');
      setPhotoUrl('');
      setSelectedComplaint(newTicket);
      setActiveTab('list');
    }, 600);
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = filterCategory === 'all' || c.category === filterCategory;
    return matchesSearch && matchesCat;
  });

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
              <span className="text-2xl">🛣️</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                CivicSathi
              </h1>
              <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                Public Complaints
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Roads, potholes, streetlights, drainage, garbage, and infrastructure resolution
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('report')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'report'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ➕ Report a Problem
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📋 All Reports ({complaints.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'report' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="font-extrabold text-slate-900 text-lg">
              {language === 'te'
                ? 'సమస్యను నమోదు చేయండి'
                : language === 'hi'
                ? 'अपनी शिकायत दर्ज करें'
                : 'Submit a Public Grievance'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Problem Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Problem Summary / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Deep dangerous pothole on Main Road near market"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              {/* AI Auto-classification suggestion banner */}
              {title.length > 5 && autoDetect.confidence > 0.8 && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      AI detected category: <strong>{autoDetect.category.toUpperCase()}</strong> (routed to {autoDetect.department})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCategory(autoDetect.category)}
                    className="font-bold text-emerald-700 hover:underline shrink-0 ml-2"
                  >
                    Apply Auto-tag
                  </button>
                </div>
              )}

              {/* Category Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'roads', label: 'Roads & Potholes', icon: '🛣️' },
                  { id: 'streetlights', label: 'Streetlights', icon: '💡' },
                  { id: 'drainage', label: 'Drainage & Sewage', icon: '🌊' },
                  { id: 'garbage', label: 'Garbage & Waste', icon: '🗑️' },
                  { id: 'water', label: 'Water Leakage', icon: '💧' },
                  { id: 'sanitation', label: 'Public Sanitation', icon: '🧹' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id as ComplaintCategory)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                      category === item.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the exact location, how long it has been broken, and hazards caused..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              {/* Location & GPS */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Location & Landmark
                  </label>
                  <button
                    type="button"
                    onClick={handleCaptureLocation}
                    disabled={isLocating}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {isLocating ? 'Locating...' : 'Capture GPS'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Address, Street or Landmark"
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Guntur">Guntur District</option>
                    <option value="NTR District">NTR District (Vijayawada)</option>
                    <option value="Krishna">Krishna District</option>
                    <option value="Kurnool">Kurnool District</option>
                    <option value="Warangal">Warangal District</option>
                  </select>
                </div>
              </div>

              {/* Photo Upload Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Attach Photograph (Evidence for Field Inspection)
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/40 text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>Upload or Take Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </label>
                  {photoUrl && (
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-300">
                      <img src={photoUrl} alt="Attached evidence" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="absolute top-0 right-0 bg-red-600 text-white text-[10px] w-4 h-4 rounded-bl-sm flex items-center justify-center font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Citizen Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Your Name (Citizen)
                  </label>
                  <input
                    type="text"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Phone (for SMS status updates)
                  </label>
                  <input
                    type="text"
                    value={citizenPhone}
                    onChange={(e) => setCitizenPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <span>Registering complaint with AI auto-router...</span>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>{t('submit')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Duplicate Detection & Lifecycle Guidance */}
          <div className="space-y-4">
            {/* AI Duplicate Warning Box */}
            {duplicateMatches.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Possible Duplicate Detected!</span>
                </div>
                <p className="text-xs text-amber-800">
                  Our civic intelligence engine detected {duplicateMatches.length} existing complaint(s) in this vicinity:
                </p>
                <div className="space-y-2 pt-1">
                  {duplicateMatches.slice(0, 2).map((dup) => (
                    <div
                      key={dup.id}
                      className="p-2.5 rounded-xl bg-white border border-amber-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-800">
                          {dup.referenceNumber}
                        </span>
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-sm">
                          {Math.round(dup.score * 100)}% match
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{dup.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lifecycle transparency guide */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Transparent Grievance Lifecycle
              </h3>
              <ol className="relative border-l border-emerald-300 ml-2 space-y-3 text-xs">
                <li className="pl-4">
                  <div className="absolute -left-1.5 mt-0.5 w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-white" />
                  <span className="font-bold text-slate-800">1. Citizen Reports</span>
                  <p className="text-[11px] text-slate-500">Text, photo & GPS captured</p>
                </li>
                <li className="pl-4">
                  <div className="absolute -left-1.5 mt-0.5 w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-white" />
                  <span className="font-bold text-slate-800">2. AI Classification</span>
                  <p className="text-[11px] text-slate-500">Auto-routes to correct department</p>
                </li>
                <li className="pl-4">
                  <div className="absolute -left-1.5 mt-0.5 w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-white" />
                  <span className="font-bold text-slate-800">3. Field Officer Deployed</span>
                  <p className="text-[11px] text-slate-500">48-hour SLA timer active</p>
                </li>
                <li className="pl-4">
                  <div className="absolute -left-1.5 mt-0.5 w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-white" />
                  <span className="font-bold text-slate-800">4. Photo Proof & Resolution</span>
                  <p className="text-[11px] text-slate-500">Citizen verifies completion</p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      ) : (
        /* List of complaints */
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ticket ID, title, or locality..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-white"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="all">All Categories</option>
              <option value="roads">Roads</option>
              <option value="streetlights">Streetlights</option>
              <option value="drainage">Drainage</option>
              <option value="garbage">Garbage</option>
              <option value="water">Water</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredComplaints.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedComplaint(item)}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                      {item.referenceNumber}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <TrustBadge status={item.trustStatus} compact />
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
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
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate max-w-[180px]">
                    📍 {item.location.address}
                  </span>
                  <span className="font-semibold text-emerald-700">
                    View Details →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Complaint Modal & Resolution Verification */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="font-mono font-extrabold text-sm text-emerald-700">
                  {selectedComplaint.referenceNumber}
                </span>
                <h3 className="font-extrabold text-slate-900 text-lg">
                  {selectedComplaint.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <TrustBadge status={selectedComplaint.trustStatus} />
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                  Department: {selectedComplaint.department}
                </span>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                  Location: {selectedComplaint.location.address}, {selectedComplaint.location.district}
                </span>
              </div>

              <p className="text-sm text-slate-700">
                {selectedComplaint.description}
              </p>

              {/* Photos if any */}
              {selectedComplaint.media.length > 0 && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Evidence Photos
                  </h4>
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {selectedComplaint.media.map((m) => (
                      <img
                        key={m.id}
                        src={m.url}
                        alt="Evidence"
                        className="w-32 h-24 object-cover rounded-xl border border-slate-200"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Progress Timeline */}
              <div className="space-y-2 pt-2 border-t">
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Official Updates Timeline
                </h4>
                <div className="space-y-2">
                  {selectedComplaint.updates.map((u) => (
                    <div key={u.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-slate-800">
                        <span>{u.updatedBy} ({u.role})</span>
                        <span className="text-slate-500 font-normal">{new Date(u.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-600">{u.comment}</p>
                      {u.evidencePhoto && (
                        <div className="pt-1">
                          <span className="text-[11px] text-emerald-700 font-bold block mb-1">
                            Official Resolution Proof Attached:
                          </span>
                          <img
                            src={u.evidencePhoto}
                            alt="Resolution Proof"
                            className="w-48 h-28 object-cover rounded-lg border border-emerald-300"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Citizen Resolution Feedback confirmation */}
              {selectedComplaint.status === 'RESOLVED' && !selectedComplaint.feedback && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Confirm Resolution & Provide Feedback
                  </h4>
                  <p className="text-xs text-emerald-800">
                    The department marked this issue resolved. Did the repair solve your problem satisfactorily?
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setFeedbackRating(star)}
                        className={`text-lg transition-transform ${
                          star <= feedbackRating ? 'scale-110 text-amber-500' : 'text-slate-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Optional feedback comment for municipal record..."
                    className="w-full px-3 py-2 rounded-lg border border-emerald-300 text-xs bg-white"
                  />
                  <button
                    onClick={() => {
                      submitCitizenFeedback(
                        selectedComplaint.id,
                        feedbackRating,
                        feedbackComment || 'Verified solved'
                      );
                      setSelectedComplaint(null);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-xs"
                  >
                    Confirm Resolution
                  </button>
                </div>
              )}

              {selectedComplaint.feedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Citizen Feedback Recorded: {selectedComplaint.feedback.rating}/5 Stars — "{selectedComplaint.feedback.comment}"
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
