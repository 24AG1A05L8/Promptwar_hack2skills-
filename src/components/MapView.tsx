import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Layers,
  MapPin,
  Filter,
  CheckCircle,
  AlertTriangle,
  Building,
  Droplet,
  HeartPulse,
} from 'lucide-react';

export const MapView: React.FC = () => {
  const {
    language,
    setActiveView,
    complaints,
    waterReports,
    healthFacilities,
    shelters,
    userLocation,
    setIsLocationModalOpen,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeLayer, setActiveLayer] = useState<'all' | 'civic' | 'water' | 'health' | 'shelter'>('all');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedPin, setSelectedPin] = useState<{
    id: string;
    type: string;
    title: string;
    location: string;
    status: string;
    category?: string;
  } | null>(null);

  // Map pins simulation with realistic coordinates projected onto a stylized interactive SVG map
  const pins = [
    ...complaints.map((c) => ({
      id: c.id,
      type: 'civic',
      category: c.category,
      title: c.title,
      location: c.location.address,
      status: c.status,
      // Projected coordinates across map box
      x: 320 + (c.location.lat - 16.0) * 140,
      y: 240 + (c.location.lng - 80.0) * 160,
      icon: '🛣️',
      color: c.status === 'RESOLVED' ? '#10b981' : '#f59e0b',
    })),
    ...waterReports.map((w, idx) => ({
      id: w.id,
      type: 'water',
      category: 'Water Pipeline',
      title: `${w.type.replace('_', ' ')}: ${w.location}`,
      location: w.location,
      status: w.status,
      x: 380 + idx * 45,
      y: 190 + idx * 40,
      icon: '💧',
      color: '#06b6d4',
    })),
    ...healthFacilities.map((h, idx) => ({
      id: h.id,
      type: 'health',
      category: 'Public Health',
      title: h.name,
      location: h.address,
      status: `${h.availableBeds} Beds Avail`,
      x: 290 + idx * 55,
      y: 310 - idx * 35,
      icon: '🏥',
      color: '#f43f5e',
    })),
    ...shelters.map((s, idx) => ({
      id: s.id,
      type: 'shelter',
      category: 'Disaster Shelter',
      title: s.name,
      location: s.address,
      status: `Capacity: ${s.capacity}`,
      x: 440 + idx * 40,
      y: 280 + idx * 30,
      icon: '🏕️',
      color: '#6366f1',
    })),
  ];

  const filteredPins = pins.filter((p) => {
    if (activeLayer === 'all') return true;
    return p.type === activeLayer;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 space-y-5">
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
              <span className="text-2xl">🗺️</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {t('mapView')}
              </h1>
              <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-300">
                GIS Spatial Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Geospatial visualization of civic complaints, water supply lines, hospitals, and disaster shelters
            </p>
          </div>
        </div>

        {/* Current Active Jurisdiction Quick Pill */}
        <button
          onClick={() => setIsLocationModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold transition-all shadow-xs"
          title="Change map jurisdiction"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>📍 {userLocation.ward}</span>
          <span className="text-[10px] text-emerald-700 bg-emerald-200/60 px-1 rounded-sm">Change</span>
        </button>

        {/* Layer Filters & Heatmap Toggle */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl flex-wrap gap-1">
            {[
              { id: 'all', label: 'All Layers' },
              { id: 'civic', label: '🛣️ Civic Issues' },
              { id: 'water', label: '💧 Water Leaks' },
              { id: 'health', label: '🏥 Hospitals' },
              { id: 'shelter', label: '🏕️ Shelters' },
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => setActiveLayer(l.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeLayer === l.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
              showHeatmap
                ? 'bg-rose-500 text-white border-rose-600 shadow-sm shadow-rose-500/30'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>🔥</span>
            <span>{showHeatmap ? 'Heatmap: ON (Hotspots)' : 'Show Heatmap'}</span>
          </button>
        </div>
      </div>

      {/* Interactive GIS Spatial Canvas Map */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 shadow-2xl relative overflow-hidden text-white">
        {/* Map Top HUD */}
        <div className="flex items-center justify-between mb-3 text-xs flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-mono font-bold text-emerald-300">
              Active Geotagged Points: {filteredPins.length}
            </span>
            <span className="text-slate-400">| Andhra Pradesh & Telangana Corridor</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-300">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Civic Grievance
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400" /> Water Pipeline
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> Hospital / PHC
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400" /> Relief Shelter
            </span>
          </div>
        </div>

        {/* Stylized SVG Map Box */}
        <div className="relative w-full h-[380px] sm:h-[460px] bg-slate-950/80 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
          <svg
            viewBox="0 0 800 500"
            className="w-full h-full select-none"
            style={{ filter: 'drop-shadow(0px 0px 8px rgba(16, 185, 129, 0.05))' }}
          >
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              </pattern>
              <linearGradient id="corridorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#064e3b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#083344" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            <rect width="800" height="500" fill="url(#grid)" />

            {/* Stylized District Corridors */}
            <path
              d="M 120 180 Q 260 120 420 160 T 680 240 Q 720 380 540 420 T 220 390 Z"
              fill="url(#corridorGrad)"
              stroke="#059669"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* River Krishna Simulation */}
            <path
              d="M 180 80 Q 280 210 420 230 T 740 330"
              fill="none"
              stroke="#0284c7"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.6"
            />
            <text x="340" y="215" fill="#38bdf8" fontSize="10" fontStyle="italic" opacity="0.8">
              Krishna River Basin
            </text>

            {/* District Labels */}
            <text x="360" y="270" fill="#94a3b8" fontSize="12" fontWeight="bold" opacity="0.7">
              Guntur Urban & Rural
            </text>
            <text x="490" y="210" fill="#94a3b8" fontSize="12" fontWeight="bold" opacity="0.7">
              Vijayawada (NTR Dist)
            </text>
            <text x="240" y="340" fill="#94a3b8" fontSize="12" fontWeight="bold" opacity="0.7">
              Tenali & Bapatla Coastal
            </text>

            {/* Heatmap Hotspots Layer (Visible when showHeatmap is true) */}
            {showHeatmap && (
              <g className="transition-opacity duration-300">
                <defs>
                  <radialGradient id="heatHot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#f97316" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heatWarm" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.6" />
                    <stop offset="60%" stopColor="#eab308" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#84cc16" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Simulated civic grievance density clusters */}
                <circle cx="340" cy="230" r="75" fill="url(#heatHot)" />
                <circle cx="480" cy="250" r="85" fill="url(#heatHot)" />
                <circle cx="280" cy="320" r="65" fill="url(#heatWarm)" />
                <circle cx="560" cy="180" r="55" fill="url(#heatWarm)" />
                <text x="340" y="235" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle" opacity="0.9">
                  CRITICAL DRAINAGE CLUSTER
                </text>
                <text x="480" y="255" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle" opacity="0.9">
                  ROAD REPAIR HOTSPOT
                </text>
              </g>
            )}

            {/* Pins rendering */}
            {filteredPins.map((pin, i) => {
              const isSelected = selectedPin?.id === pin.id;
              return (
                <g
                  key={pin.id || i}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  onClick={() => setSelectedPin(pin)}
                  className="cursor-pointer group"
                >
                  {/* Pulsing ring */}
                  <circle
                    r={isSelected ? 18 : 10}
                    fill={pin.color}
                    opacity={isSelected ? 0.4 : 0.25}
                    className="animate-ping"
                  />
                  <circle
                    r={isSelected ? 10 : 7}
                    fill={pin.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    y="-12"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    className="pointer-events-none drop-shadow-md"
                  >
                    {pin.icon}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Selected Pin Info Card (Hover / Tap inspect) */}
          {selectedPin && (
            <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-slate-900/95 backdrop-blur-md border border-slate-700 p-4 rounded-2xl shadow-2xl text-xs space-y-2 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase tracking-wider text-emerald-400 text-[10px]">
                  {selectedPin.category}
                </span>
                <button
                  onClick={() => setSelectedPin(null)}
                  className="text-slate-400 hover:text-white font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              <h4 className="font-black text-white text-sm">
                {selectedPin.title}
              </h4>
              <p className="text-slate-300">📍 {selectedPin.location}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                <span className="font-bold text-amber-300">Status: {selectedPin.status}</span>
                <span className="text-slate-400">Click to track</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer info note */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400 flex-wrap gap-2">
          <span>Map Layer: OpenStreetMap & Bhuvan GIS Cartographic Projections</span>
          <span>Geocoding: Reverse Geocoded Ward Secretariats</span>
        </div>
      </div>
    </div>
  );
};
