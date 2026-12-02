import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { WaterReport } from '../types';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Droplet,
  Clock,
  FlaskConical,
  Activity,
  AlertTriangle,
  ShieldCheck,
  CheckCircle,
  MapPin,
  Waves,
  Gauge,
  Info,
} from 'lucide-react';

export const JalRakshakView: React.FC = () => {
  const {
    language,
    setActiveView,
    waterReports,
    waterSchedules,
    waterQualityTests,
    waterSensors,
    createWaterReport,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'schedules' | 'report' | 'quality' | 'iot'>('schedules');
  const [reportType, setReportType] = useState<'leakage' | 'irregular_supply' | 'contamination' | 'low_pressure'>('leakage');
  const [location, setLocation] = useState('Collectorate Junction, Ward 12');
  const [district, setDistrict] = useState('Guntur');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('high');

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast('Please provide a description of the water problem', 'warning');
      return;
    }

    createWaterReport({
      type: reportType,
      location,
      district,
      description,
      severity,
    });

    setDescription('');
    setActiveTab('schedules');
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
              <span className="text-2xl">💧</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                JalRakshak
              </h1>
              <span className="text-xs bg-cyan-100 text-cyan-800 font-bold px-2 py-0.5 rounded-full border border-cyan-300">
                Intelligent Water Management
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Supply schedules, leakage reporting, laboratory water quality tests, and IoT sensor metrics
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('schedules')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'schedules'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ⏰ Supply Timings
          </button>
          <button
            onClick={() => setActiveTab('report')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'report'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📢 Report Leakage
          </button>
          <button
            onClick={() => setActiveTab('quality')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'quality'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🧪 Water Quality Lab
          </button>
          <button
            onClick={() => setActiveTab('iot')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'iot'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📡 Smart IoT Sensors
          </button>
        </div>
      </div>

      {/* Mandatory Safety Notice: Never declare drinking water safe without lab verification */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900">
          <strong className="font-extrabold block mb-0.5">
            CRITICAL PUBLIC HEALTH SAFETY PROTOCOL (BIS IS 10500:2012):
          </strong>
          JANASETU AI strictly forbids declaring drinking water safe based solely on photographs or unverified visual reports. Potability and safe consumption status depend exclusively on certified physical, chemical, and microbiological laboratory testing results.
        </div>
      </div>

      {/* TAB 1: Water Supply Schedules */}
      {activeTab === 'schedules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-600" />
              <span>Ward-Wise Tap Water Supply Schedules</span>
            </h2>
            <span className="text-xs text-slate-500">Live Municipal SCADA Sync</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {waterSchedules.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    {item.locality}
                  </span>
                  <TrustBadge status={item.trustStatus} timestamp="Live" />
                </div>

                <div className="text-xs text-slate-500 font-medium">
                  {item.ward}
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">🌅 Morning Supply:</span>
                    <strong className="text-emerald-700 font-extrabold">{item.morningSlot}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">🌇 Evening Supply:</span>
                    <strong className="text-cyan-800 font-extrabold">{item.eveningSlot}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Pressure:</span>
                    <span className="font-mono font-bold text-slate-800">{item.pressureBar} Bar</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md ${
                      item.status === 'NORMAL'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="truncate max-w-[130px]">{item.lastUpdated}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Citizen reported recent water issues */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Waves className="w-4 h-4 text-cyan-600" />
              <span>Recent Citizen Water Problem Reports ({waterReports.length})</span>
            </h3>
            <div className="space-y-2">
              {waterReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{rep.referenceNumber}</span>
                      <span className="capitalize bg-cyan-100 text-cyan-800 px-1.5 py-0.2 rounded-xs font-bold text-[10px]">
                        {rep.type.replace('_', ' ')}
                      </span>
                      <TrustBadge status={rep.trustStatus} compact />
                    </div>
                    <p className="text-slate-600 font-medium">{rep.description}</p>
                    <span className="text-[11px] text-slate-500">📍 {rep.location}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 shrink-0">
                    {rep.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Report Water Issue */}
      {activeTab === 'report' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs max-w-2xl mx-auto space-y-4">
          <h2 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
            <Droplet className="w-5 h-5 text-cyan-600" />
            <span>Report Water Pipeline Leakage or Contamination</span>
          </h2>

          <form onSubmit={handleReportSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Issue Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'leakage', label: 'Pipeline Leakage / Burst', icon: '💧' },
                  { id: 'irregular_supply', label: 'No / Irregular Supply', icon: '⏳' },
                  { id: 'contamination', label: 'Suspected Contamination / Color', icon: '⚠️' },
                  { id: 'low_pressure', label: 'Low Tap Pressure', icon: '📉' },
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setReportType(type.id as any)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                      reportType === type.id
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-900 ring-2 ring-cyan-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{type.icon}</span>
                    <span>{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Location & Street Landmark
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Near Collectorate Junction Tap #2"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Severity Level
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  <option value="high">High - Massive Water Wastage</option>
                  <option value="medium">Medium - Regular Leak / Low Flow</option>
                  <option value="low">Low - Minor Seepage</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Description of the Water Problem
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how long the water has been leaking or why you suspect water quality issue..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Submit Water Report</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: Laboratory Water Quality Certificates */}
      {activeTab === 'quality' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-indigo-600" />
              <span>NABL Accredited Government Laboratory Water Quality Reports</span>
            </h2>
            <span className="text-xs text-slate-500">BIS IS 10500 Compliant</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {waterQualityTests.map((test) => (
              <div
                key={test.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {test.certificateId}
                  </span>
                  <TrustBadge status={test.trustStatus} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {test.sampleLocation}
                  </h3>
                  <p className="text-xs text-slate-500">Tested: {test.testedAt} by {test.laboratory}</p>
                </div>

                {/* Chemical & Physical Parameters */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 block">TDS</span>
                    <strong className="text-sm font-bold text-slate-800">{test.tds}</strong>
                    <span className="text-[10px] text-slate-500 block">mg/L</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">pH Level</span>
                    <strong className="text-sm font-bold text-slate-800">{test.ph}</strong>
                    <span className="text-[10px] text-slate-500 block">6.5 - 8.5</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Turbidity</span>
                    <strong className="text-sm font-bold text-slate-800">{test.turbidity}</strong>
                    <span className="text-[10px] text-slate-500 block">NTU</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t text-xs">
                  <span className="font-semibold text-slate-600">Coliform Bacteria:</span>
                  <span
                    className={`font-bold ${
                      test.coliformDetected ? 'text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    {test.coliformDetected ? 'DETECTED (Unsafe)' : 'Absent (0 / 100ml)'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                  <span className="font-bold text-emerald-900">
                    Status: {test.potabilityStatus.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[11px] text-emerald-800">Verified by {test.verifiedByOfficer}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Smart IoT Water Telemetry */}
      {activeTab === 'iot' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" />
              <span>Smart IoT Telemetry Stream (Live Calibrated Sensors)</span>
            </h2>
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live Sensor Push
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {waterSensors.map((sensor) => (
              <div
                key={sensor.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700">
                    {sensor.sensorCode}
                  </span>
                  <TrustBadge status={sensor.trustStatus} compact />
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    {sensor.location}
                  </h4>
                  <span className="text-[11px] text-slate-500 capitalize">
                    {sensor.type.replace('_', ' ')} Sensor
                  </span>
                </div>

                {/* Gauge value */}
                <div className="text-center py-2 bg-slate-50 rounded-xl">
                  <div className="text-2xl font-black text-slate-900">
                    {sensor.currentValue}
                    <span className="text-xs font-semibold text-slate-500 ml-1">
                      {sensor.unit}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Normal: {sensor.normalRange[0]} - {sensor.normalRange[1]} {sensor.unit}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span
                    className={`font-bold px-2 py-0.5 rounded-full ${
                      sensor.alertStatus === 'OK'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800 animate-pulse'
                    }`}
                  >
                    {sensor.alertStatus}
                  </span>
                  <span className="text-slate-500">🔋 {sensor.batteryPct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
