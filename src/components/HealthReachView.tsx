import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { HealthFacility } from '../types';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  HeartPulse,
  PhoneCall,
  Bed,
  Activity,
  Pill,
  Clock,
  ShieldCheck,
  Search,
  MapPin,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

export const HealthReachView: React.FC = () => {
  const {
    language,
    setActiveView,
    healthFacilities,
    medicineStocks,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'facilities' | 'medicines' | 'helplines'>('facilities');
  const [facilitySearch, setFacilitySearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedFacility, setSelectedFacility] = useState<HealthFacility | null>(null);

  const filteredFacilities = healthFacilities.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(facilitySearch.toLowerCase()) ||
      f.mandal.toLowerCase().includes(facilitySearch.toLowerCase()) ||
      f.district.toLowerCase().includes(facilitySearch.toLowerCase());
    const matchesType = filterType === 'all' || f.type === filterType;
    return matchesSearch && matchesType;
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
              <span className="text-2xl">🏥</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                HealthReach
              </h1>
              <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full border border-rose-300">
                Public Healthcare Access
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Government hospitals, Primary Health Centres (PHC), free medicines stock, and live bed availability
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'facilities'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🏥 Find Hospitals ({healthFacilities.length})
          </button>
          <button
            onClick={() => setActiveTab('medicines')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'medicines'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💊 Essential Medicines Stock
          </button>
          <button
            onClick={() => setActiveTab('helplines')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'helplines'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📞 Emergency Helplines (108)
          </button>
        </div>
      </div>

      {/* Mandatory Medical Safety Requirement Banner */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-950">
          <strong className="font-extrabold block mb-0.5">
            MEDICAL SAFETY & STATUTORY DIRECTIVE:
          </strong>
          JANASETU AI does not independently diagnose clinical conditions, prescribe pharmaceuticals, or handle triage. For acute emergencies, chest pain, trauma, or maternal labor, immediately dial <strong>108 (Ambulance)</strong> or visit your nearest emergency casualty ward.
        </div>
      </div>

      {/* TAB 1: Hospitals & PHCs Directory */}
      {activeTab === 'facilities' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={facilitySearch}
                onChange={(e) => setFacilitySearch(e.target.value)}
                placeholder="Search hospital name, mandal, or specialty..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="all">All Healthcare Levels</option>
              <option value="PRIMARY_HEALTH_CENTRE">Primary Health Centres (PHC)</option>
              <option value="COMMUNITY_HEALTH_CENTRE">Community Health Centres (CHC)</option>
              <option value="DISTRICT_HOSPITAL">District Hospitals (GGH)</option>
              <option value="AIIMS">AIIMS Super-Specialty</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFacilities.map((fac) => (
              <div
                key={fac.id}
                onClick={() => setSelectedFacility(fac)}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200">
                      {fac.type.replace(/_/g, ' ')}
                    </span>
                    <TrustBadge status={fac.trustStatus} timestamp="Live HMIS" />
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">
                    {fac.name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-1">
                    📍 {fac.address}
                  </p>
                </div>

                {/* Live Bed Matrix */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Available Beds</span>
                    <strong className="text-sm font-black text-emerald-700">{fac.availableBeds}</strong>
                    <span className="text-[10px] text-slate-400 block">of {fac.totalBeds}</span>
                  </div>
                  <div className="border-x border-slate-200">
                    <span className="text-[10px] text-slate-500 block">ICU Beds</span>
                    <strong className="text-sm font-black text-slate-800">{fac.icuAvailable}</strong>
                    <span className="text-[10px] text-slate-400 block">Vacant</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">OPD Wait</span>
                    <strong className="text-sm font-black text-slate-800">~{fac.queueEstimateMinutes}m</strong>
                    <span className="text-[10px] text-slate-400 block">Queue</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    Doctor on Duty: {fac.doctorOnDuty ? 'Yes (24/7)' : 'No'}
                  </span>
                  <span className="font-bold text-rose-700 hover:underline">
                    View Facility Details →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Essential Medicines Stock */}
      {activeTab === 'medicines' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Pill className="w-5 h-5 text-rose-600" />
              <span>Government Free Essential Medicines Stock (APMSIDC Audit)</span>
            </h2>
            <span className="text-xs text-slate-500">Free Under National Health Mission</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {medicineStocks.map((med) => (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm">
                    {med.category}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      med.stockStatus === 'AVAILABLE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {med.stockStatus}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {med.medicineName}
                  </h3>
                  <p className="text-xs text-slate-500">Generic: {med.genericName}</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-slate-600">Stock in District Depot:</span>
                  <strong className="text-slate-900 font-extrabold">{med.availableUnits.toLocaleString()} Units</strong>
                </div>

                <div className="text-[11px] text-slate-500">
                  Available at: {med.facilityName}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Emergency Helplines Direct Action */}
      {activeTab === 'helplines' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-red-600" />
            <span>National Emergency Medical Helplines (24/7 Toll-Free)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                number: '108',
                title: 'National Ambulance & Emergency Medical Response',
                desc: 'Free 24/7 Advanced & Basic Life Support Ambulances for accidents, cardiac emergencies, trauma and pregnancy.',
                color: 'bg-red-50 text-red-900 border-red-300',
              },
              {
                number: '102',
                title: 'Janani Shishu Suraksha Karyakram (JSSK)',
                desc: 'Free transport for pregnant women, institutional deliveries, and sick neonates.',
                color: 'bg-rose-50 text-rose-900 border-rose-300',
              },
              {
                number: '104',
                title: 'Health Information & Medical Grievance Helpline',
                desc: 'Health advice, doctor tele-consultations, blood bank availability and medicine queries.',
                color: 'bg-blue-50 text-blue-900 border-blue-300',
              },
              {
                number: '112',
                title: 'National Unified Emergency Response (ERSS)',
                desc: 'Integrated police, fire, and medical emergency assistance across all states in India.',
                color: 'bg-emerald-50 text-emerald-900 border-emerald-300',
              },
            ].map((hl) => (
              <div
                key={hl.number}
                className={`p-4 rounded-2xl border ${hl.color} space-y-2 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black">{hl.number}</span>
                    <span className="text-xs font-bold uppercase tracking-wider bg-white/70 px-2 py-0.5 rounded-md">
                      Toll-Free
                    </span>
                  </div>
                  <h4 className="font-bold text-sm mt-1">{hl.title}</h4>
                  <p className="text-xs opacity-90 mt-1">{hl.desc}</p>
                </div>
                <a
                  href={`tel:${hl.number}`}
                  className="mt-3 py-2 px-3 bg-white hover:bg-slate-50 text-slate-900 rounded-xl font-bold text-xs text-center border border-slate-300 shadow-xs flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-red-600" />
                  <span>Call {hl.number} Directly</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Facility Detail Modal */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-xs font-bold text-rose-700 uppercase">
                  {selectedFacility.type.replace(/_/g, ' ')}
                </span>
                <h3 className="font-extrabold text-slate-900 text-lg">
                  {selectedFacility.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedFacility(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <p>📍 <strong>Address:</strong> {selectedFacility.address}</p>
              <p>⏰ <strong>Timings:</strong> {selectedFacility.operatingHours}</p>
              <p>📞 <strong>Phone:</strong> {selectedFacility.phone}</p>
              <p>🚨 <strong>Casualty Emergency:</strong> {selectedFacility.emergencyNumber}</p>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">Available Specialties:</span>
                <div className="flex flex-wrap gap-1">
                  {selectedFacility.specialties.map((s, i) => (
                    <span key={i} className="bg-white text-slate-700 px-2 py-0.5 rounded-sm border border-slate-200 text-[11px]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t text-xs">
                <span>Blood Bank on Campus: <strong>{selectedFacility.bloodBankAvailable ? 'Yes' : 'No'}</strong></span>
                <span>Oxygen Beds: <strong>{selectedFacility.oxygenSupportedBeds}</strong></span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedFacility(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
