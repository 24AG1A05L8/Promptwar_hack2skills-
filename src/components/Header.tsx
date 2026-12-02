import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  Globe,
  Eye,
  PhoneCall,
  Wifi,
  WifiOff,
  Building2,
  User,
  Shield,
  Layers,
  Sparkles,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { Language, UserRole } from '../types';

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    userRole,
    setUserRole,
    activeView,
    setActiveView,
    highContrast,
    setHighContrast,
    fontSize,
    setFontSize,
    isOnline,
    emergencyAlerts,
    userLocation,
    setIsLocationModalOpen,
  } = useApp();

  const [showAccessModal, setShowAccessModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const t = (key: any) => getTranslation(key, language);

  const isGovView = activeView.startsWith('gov_');

  return (
    <>
      {/* Tricolor National Civic Accent Line */}
      <div className="h-1.5 w-full flex">
        <div className="h-full flex-1 bg-amber-500" />
        <div className="h-full flex-1 bg-white border-y border-slate-200" />
        <div className="h-full flex-1 bg-emerald-600" />
      </div>

      <header
        className={`sticky top-0 z-40 border-b shadow-xs transition-colors ${
          highContrast
            ? 'bg-black border-amber-400 text-amber-300'
            : 'bg-white/95 backdrop-blur-md border-slate-200 text-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Logo & Portal Identity */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView(isGovView ? 'gov_overview' : 'home')}
              className="flex items-center gap-2.5 text-left focus:outline-hidden focus:ring-2 focus:ring-emerald-500 rounded-lg p-1"
              aria-label="Janasetu AI Home"
            >
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-600 via-teal-700 to-cyan-800 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-900/10 ring-2 ring-emerald-100">
                <span>జ</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold tracking-tight text-lg sm:text-xl text-slate-900 flex items-center gap-1">
                    JANASETU <span className="text-emerald-600 font-black">AI</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800 border border-emerald-300">
                    GovTech
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block truncate max-w-[260px]">
                  {language === 'te'
                    ? 'ప్రజా సేవల అనుసంధాన వేదిక'
                    : language === 'hi'
                    ? 'नागरिक सेवा एवं समुदाय मंच'
                    : 'Intelligent Public Service Platform'}
                </p>
              </div>
            </button>
          </div>

          {/* Quick Actions & Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Online / Offline status */}
            {!isOnline && (
              <span
                className="flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md bg-amber-100 text-amber-800 border border-amber-300 animate-pulse"
                title="Working offline. Drafts saved locally."
              >
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Offline Drafts</span>
              </span>
            )}

            {/* Location Selector Button (Visible across all screens) */}
            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100/90 text-emerald-900 text-xs font-bold transition-all shadow-2xs group"
              title="Change your jurisdiction/location to view area problems"
              aria-label="Change location"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-700 animate-bounce group-hover:scale-110" />
              <span className="truncate max-w-[100px] sm:max-w-[140px] text-left">
                {userLocation.ward.replace(/\(.*?\)/g, '').trim()}
              </span>
              <span className="text-[10px] bg-emerald-200 text-emerald-800 font-extrabold px-1 py-0.2 rounded-xs">
                ▼
              </span>
            </button>

            {/* Language Selector Dropdown */}
            <div className="relative inline-flex items-center">
              <label htmlFor="lang-select" className="sr-only">
                Language
              </label>
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer">
                <Globe className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <select
                  id="lang-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-transparent border-none text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
                  aria-label="Select language"
                >
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            {/* Civic Tools Button */}
            <button
              onClick={() => setActiveView('tools')}
              className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg border text-xs font-bold flex items-center gap-1 focus:outline-hidden transition-all ${
                activeView === 'tools'
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
              title="Civic & Public Tools"
              aria-label="Civic & Public Tools"
            >
              <span>🛠️</span>
              <span className="hidden sm:inline">Tools</span>
            </button>

            {/* Accessibility Quick Settings Button */}
            <button
              onClick={() => setShowAccessModal(true)}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              title="Accessibility & Font Size"
              aria-label="Open accessibility options"
            >
              <Eye className="w-3.5 h-3.5 text-slate-700" />
              <span className="hidden md:inline">{t('accessibility')}</span>
            </button>

            {/* Role / Portal Switcher */}
            <button
              onClick={() => setShowRoleModal(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                isGovView
                  ? 'bg-indigo-700 text-white border-indigo-800 shadow-sm'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
              }`}
              title="Switch portal role"
              aria-label="Switch between Citizen and Government Portal"
            >
              {isGovView ? (
                <>
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[110px]">
                    {userRole === 'district_collector' ? 'Collector' : 'Officer Portal'}
                  </span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Citizen Mode</span>
                </>
              )}
            </button>

            {/* Quick Emergency Call Button */}
            <button
              onClick={() => setActiveView('disastershield')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0 animate-pulse"
              title="Emergency Help & 108 Helpline"
              aria-label="Emergency Help"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SOS</span>
              <span>108</span>
            </button>
          </div>
        </div>

        {/* Global Active Disaster Alerts Ticker if any */}
        {emergencyAlerts.length > 0 && (
          <div className="bg-red-700 text-white text-xs px-3 py-1 flex items-center justify-between overflow-hidden">
            <div className="flex items-center gap-2 max-w-5xl mx-auto w-full">
              <span className="bg-white text-red-700 font-extrabold text-[10px] px-1.5 py-0.5 rounded-xs tracking-wider uppercase shrink-0">
                {emergencyAlerts[0].severity.replace('_', ' ')}
              </span>
              <p className="truncate font-medium text-red-50 text-[11px] sm:text-xs">
                {language === 'te'
                  ? emergencyAlerts[0].instructionTe
                  : language === 'hi'
                  ? emergencyAlerts[0].instructionHi
                  : emergencyAlerts[0].instructionEn}
              </p>
              <button
                onClick={() => setActiveView('disastershield')}
                className="ml-auto underline font-bold shrink-0 text-white hover:text-red-200 text-[11px]"
              >
                View Shelters
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Accessibility Modal */}
      {showAccessModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  {t('accessibility')}
                </h3>
              </div>
              <button
                onClick={() => setShowAccessModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Font Size Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('fontSize')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['normal', 'large', 'xlarge'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setFontSize(size)}
                    className={`py-2 px-3 rounded-lg border text-sm font-bold flex flex-col items-center justify-center transition-all ${
                      fontSize === size
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className={size === 'normal' ? 'text-xs' : size === 'large' ? 'text-base' : 'text-lg'}>
                      Aa
                    </span>
                    <span className="text-[11px] capitalize">{t(size as any)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* High Contrast Mode */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-white text-sm">
                    {t('highContrast')}
                  </h4>
                  <p className="text-xs text-slate-500">
                    High-contrast black & amber theme for low-vision accessibility (WCAG 2.2 AA compliant).
                  </p>
                </div>
                <button
                  onClick={() => setHighContrast(!highContrast)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${
                    highContrast ? 'bg-amber-500' : 'bg-slate-300'
                  }`}
                  aria-label="Toggle High Contrast"
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      highContrast ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t flex justify-end">
              <button
                onClick={() => setShowAccessModal(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role / Portal Switcher Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-lg">
                  Select Application Experience
                </h3>
              </div>
              <button
                onClick={() => setShowRoleModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              JANASETU AI integrates both citizen-friendly simple reporting and authorized government operational portals.
            </p>

            <div className="space-y-2.5">
              {/* Citizen Card */}
              <button
                onClick={() => {
                  setUserRole('citizen');
                  setActiveView('home');
                  setShowRoleModal(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  userRole === 'citizen' && !isGovView
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-200'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                  <User className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">Citizen Mobile Experience</span>
                    {userRole === 'citizen' && !isGovView && (
                      <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Simple big buttons, Telugu/Hindi/English voice assistant, quick problem reporting, and request tracking.
                  </p>
                </div>
              </button>

              {/* Department Officer Card */}
              <button
                onClick={() => {
                  setUserRole('officer');
                  setActiveView('gov_complaints');
                  setShowRoleModal(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  userRole === 'officer' && isGovView
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="p-2 rounded-lg bg-indigo-100 text-indigo-800">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">Department Field Officer</span>
                    {userRole === 'officer' && isGovView && (
                      <span className="text-xs text-indigo-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Field resolution queue, work progress photo uploads, status updates, and duplicate review.
                  </p>
                </div>
              </button>

              {/* District Collector / Admin Card */}
              <button
                onClick={() => {
                  setUserRole('district_collector');
                  setActiveView('gov_overview');
                  setShowRoleModal(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                  userRole === 'district_collector' && isGovView
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="p-2 rounded-lg bg-purple-100 text-purple-800">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">District Collector & State Admin</span>
                    {userRole === 'district_collector' && isGovView && (
                      <span className="text-xs text-purple-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cross-department SLAs, GIS spatial hotspot map, IoT water telemetry, and disaster oversight.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
