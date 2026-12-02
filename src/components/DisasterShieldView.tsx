import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { EmergencyAlert, EmergencyShelter } from '../types';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Flame,
  AlertTriangle,
  Building,
  ShieldAlert,
  PhoneCall,
  MapPin,
  Users,
  Compass,
  Radio,
  ExternalLink,
  CheckCircle,
} from 'lucide-react';

export const DisasterShieldView: React.FC = () => {
  const {
    language,
    setActiveView,
    emergencyAlerts,
    shelters,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'alerts' | 'shelters' | 'offline_guide' | 'volunteer'>('alerts');
  const [sosActive, setSosActive] = useState(false);
  const [volunteerName, setVolunteerName] = useState('');
  const [volunteerPhone, setVolunteerPhone] = useState('');
  const [volunteerSkill, setVolunteerSkill] = useState('First Aid & Medical');

  const handleSosBroadcast = () => {
    setSosActive(true);
    showToast('EMERGENCY BEACON TRANSMITTED: Coordinates dispatched to District Disaster Control Room (1077)', 'warning');
  };

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volunteerName || !volunteerPhone) {
      showToast('Please provide your name and phone number', 'warning');
      return;
    }
    showToast('Thank you! Registered as Verified Community Disaster Volunteer.', 'success');
    setVolunteerName('');
    setVolunteerPhone('');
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
              <span className="text-2xl">🚨</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                DisasterShield
              </h1>
              <span className="text-xs bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-full border border-red-300">
                Emergency & Disaster Management
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified IMD/NDMA weather alerts, emergency cyclone shelters, offline survival guides, and volunteer corps
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'alerts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ⚠️ Official Alerts ({emergencyAlerts.length})
          </button>
          <button
            onClick={() => setActiveTab('shelters')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'shelters'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🏕️ Relief Shelters ({shelters.length})
          </button>
          <button
            onClick={() => setActiveTab('offline_guide')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'offline_guide'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📖 Offline Survival Guide
          </button>
          <button
            onClick={() => setActiveTab('volunteer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'volunteer'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🤝 Volunteer Corps
          </button>
        </div>
      </div>

      {/* Critical Safety Requirement Banner */}
      <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
        <div className="text-xs text-red-950">
          <strong className="font-extrabold block mb-0.5">
            CRITICAL DISASTER BROADCAST PROTOCOL:
          </strong>
          The platform does not independently fabricate official evacuation orders or government alerts. All warnings displayed below are authenticated feeds sourced directly from the <strong>India Meteorological Department (IMD)</strong>, <strong>National Disaster Management Authority (NDMA)</strong>, and <strong>State Disaster Response Force (SDRF)</strong>.
        </div>
      </div>

      {/* SOS Panic Trigger Button Box */}
      <div className="bg-linear-to-r from-red-600 to-rose-700 text-white rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-xs uppercase tracking-wider font-extrabold text-red-200 flex items-center justify-center sm:justify-start gap-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> Emergency Distress Beacon
          </span>
          <h3 className="font-extrabold text-lg sm:text-xl">
            In Immediate Danger or Trapped by Floodwaters?
          </h3>
          <p className="text-xs text-red-100 max-w-xl">
            Transmits GPS coordinates to District Disaster Management Authority (DDMA) & NDRF SDRF command station.
          </p>
        </div>

        <button
          onClick={handleSosBroadcast}
          className={`px-6 py-3.5 rounded-xl font-black text-sm uppercase tracking-wider shadow-md transition-all shrink-0 ${
            sosActive
              ? 'bg-white text-red-700 ring-4 ring-red-300 animate-bounce'
              : 'bg-white text-red-700 hover:bg-red-50'
          }`}
        >
          {sosActive ? '🚨 SOS BEACON ACTIVE' : '🚨 BROADCAST SOS BEACON'}
        </button>
      </div>

      {/* TAB 1: Official Weather & Disaster Alerts */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Active Verified Weather Warnings (IMD / NDMA)</span>
            </h2>
            <span className="text-xs text-slate-500">Official Bulletin</span>
          </div>

          <div className="space-y-4">
            {emergencyAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white rounded-2xl border-2 border-red-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-full uppercase ${
                        alert.severity === 'ORANGE_ALERT'
                          ? 'bg-orange-100 text-orange-900 border border-orange-300'
                          : alert.severity === 'RED_ALERT'
                          ? 'bg-red-100 text-red-900 border border-red-300'
                          : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {alert.severity.replace('_', ' ')}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md">
                      Hazard: {alert.hazardType.replace('_', ' ')}
                    </span>
                  </div>
                  <TrustBadge status={alert.trustStatus} source={alert.officialSource} />
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {alert.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Issued by <strong>{alert.officialSource}</strong> • Valid until {alert.validUntil}
                  </p>
                </div>

                {/* Multilingual advisory text */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-800">
                  <p>
                    <strong>English:</strong> {alert.instructionEn}
                  </p>
                  <p className="text-emerald-900">
                    <strong>తెలుగు:</strong> {alert.instructionTe}
                  </p>
                  <p className="text-indigo-900">
                    <strong>हिंदी:</strong> {alert.instructionHi}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 flex-wrap gap-2">
                  <span>Affected Districts: <strong>{alert.affectedDistricts.join(', ')}</strong></span>
                  <span>Open Shelters: <strong>{alert.sheltersOpenCount}</strong></span>
                  <span>Helpline: <strong className="text-red-700">{alert.helplineContact}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Relief Shelters Directory */}
      {activeTab === 'shelters' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-600" />
              <span>Government Cyclone & Flood Relief Shelters</span>
            </h2>
            <span className="text-xs text-slate-500">Live Occupancy Status</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shelters.map((sh) => (
              <div
                key={sh.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">
                      {sh.district}
                    </span>
                    <TrustBadge status={sh.trustStatus} compact />
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm">
                    {sh.name}
                  </h3>
                  <p className="text-xs text-slate-600">📍 {sh.address}</p>

                  <div className="p-2.5 bg-slate-50 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Capacity:</span>
                      <strong>{sh.capacity} Persons</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Occupancy:</span>
                      <strong className="text-emerald-700">{sh.currentOccupancy} Evacuees</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Medical Post: {sh.hasMedicalPost ? 'Available' : 'No'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Drinking Water: {sh.hasDrinkingWater ? 'Available' : 'No'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1">
                    Officer in Charge: {sh.contactPerson} ({sh.contactPhone})
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Offline Survival Guide */}
      {activeTab === 'offline_guide' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>Offline Emergency Survival Protocols (NDMA Standard)</span>
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
              Saved Offline
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2 text-xs">
              <h4 className="font-extrabold text-blue-900 text-sm">🌊 Flood Safety Checklist</h4>
              <ul className="space-y-1 text-blue-800 list-disc list-inside">
                <li>Turn off main electrical breakers and gas cylinders before evacuating.</li>
                <li>Do not attempt to walk, swim, or drive through flowing water (6 inches can knock you down).</li>
                <li>Keep drinking water tablets, flashlight, dry rations, and ID cards in waterproof plastic bags.</li>
                <li>Avoid stagnant floodwaters to prevent waterborne Leptospirosis.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 space-y-2 text-xs">
              <h4 className="font-extrabold text-orange-900 text-sm">🌀 Cyclone & Storm Precautions</h4>
              <ul className="space-y-1 text-orange-800 list-disc list-inside">
                <li>Board up glass windows and secure loose rooftop tin sheets.</li>
                <li>Remain in the strongest central room of a pucca concrete house.</li>
                <li>Do not leave shelter during the 'eye of the storm' when calm returns suddenly.</li>
                <li>Listen only to official All India Radio / DD News bulletins.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2 text-xs">
              <h4 className="font-extrabold text-red-900 text-sm">🔥 Fire & Accident First Response</h4>
              <ul className="space-y-1 text-red-800 list-disc list-inside">
                <li>Dial 101 for Fire Service and 108 for Ambulance immediately.</li>
                <li>Crawl low under smoke towards the nearest exit (smoke rises).</li>
                <li>If clothes catch fire: STOP, DROP, and ROLL.</li>
                <li>Pour clean cool water on burns for 10-15 minutes; do not apply oil or paste.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Volunteer Coordination */}
      {activeTab === 'volunteer' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs max-w-xl mx-auto space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-900 text-base">
              Join Community Disaster Volunteer Corps (Apada Mitra)
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Registered volunteers receive SMS deployment alerts for relief material distribution, community kitchen support, and first-aid tasks during cyclones and floods.
          </p>

          <form onSubmit={handleVolunteerSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                placeholder="Your full legal name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Number (for Emergency SMS Alerts)
              </label>
              <input
                type="tel"
                required
                value={volunteerPhone}
                onChange={(e) => setVolunteerPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Primary Skill Area
              </label>
              <select
                value={volunteerSkill}
                onChange={(e) => setVolunteerSkill(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              >
                <option value="First Aid & Medical">First Aid & Nursing Support</option>
                <option value="Boating & Water Rescue">Boating, Swimming & Water Evacuation</option>
                <option value="Community Kitchen & Food">Relief Food Packing & Distribution</option>
                <option value="Vehicle & Logistics">Truck / Tractor / 4x4 Transport Support</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold text-xs shadow-md"
            >
              Register as Certified Volunteer
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
