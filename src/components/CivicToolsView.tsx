import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  calculatePDSQuota,
  calculateFertilizerDosage,
  calculateWQI,
  evaluateSchemeMatches,
} from '../utils/toolsLogic';
import { audioService } from '../utils/audioEffects';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Wrench,
  ShoppingBag,
  Sprout,
  FlaskConical,
  HeartPulse,
  Sparkles,
  Volume2,
  VolumeX,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  QrCode,
  AlertTriangle,
  Clock,
  MapPin,
  Calendar,
  User,
  Shield,
  Layers,
  PhoneCall,
  Printer,
} from 'lucide-react';

export const CivicToolsView: React.FC = () => {
  const { language, setActiveView, showToast } = useApp();
  const t = (key: any) => getTranslation(key, language);

  const [activeTool, setActiveTool] = useState<
    'pds' | 'fertilizer' | 'water_lab' | 'opd_token' | 'scheme_matcher' | 'siren'
  >('pds');

  // Tool 1: PDS Quota Calculator
  const [membersCount, setMembersCount] = useState(4);
  const [cardType, setCardType] = useState<'BPL_RICE' | 'AAY_ANTYODAYA' | 'APL'>('BPL_RICE');
  const pdsResult = calculatePDSQuota(membersCount, cardType);

  // Tool 2: Fertilizer Dosage Calculator
  const [selectedCrop, setSelectedCrop] = useState<'Paddy' | 'Chilli' | 'Cotton' | 'BengalGram' | 'Maize'>('Paddy');
  const [acres, setAcres] = useState(2);
  const fertResult = calculateFertilizerDosage(selectedCrop, acres);

  // Tool 3: WQI & Doorstep Water Lab Booking
  const [tds, setTds] = useState(290);
  const [ph, setPh] = useState(7.2);
  const [turbidity, setTurbidity] = useState(0.8);
  const wqiResult = calculateWQI(tds, ph, turbidity);
  const [bookingName, setBookingName] = useState('Venkata Rao');
  const [bookingPhone, setBookingPhone] = useState('+91 98480 12345');
  const [bookingAddress, setBookingAddress] = useState('Door 4-12, Main Bazar, Ward 14');
  const [bookingSlot, setBookingSlot] = useState('Tomorrow Morning (09:00 AM – 11:30 AM)');
  const [bookedReceipt, setBookedReceipt] = useState<string | null>(null);

  // Tool 4: OPD Token Generator
  const [hospitalName, setHospitalName] = useState('AIIMS Mangalagiri Super-Specialty');
  const [opdDept, setOpdDept] = useState('General Medicine');
  const [patientName, setPatientName] = useState('Lakshmi Devi');
  const [patientAge, setPatientAge] = useState(48);
  const [patientGender, setPatientGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [generatedToken, setGeneratedToken] = useState<{
    tokenNo: string;
    roomNo: string;
    date: string;
    slot: string;
  } | null>(null);

  // Tool 5: Scheme Matcher Wizard
  const [wizardAge, setWizardAge] = useState(45);
  const [wizardOcc, setWizardOcc] = useState('Farmer / Agriculture');
  const [wizardIncome, setWizardIncome] = useState(150000);
  const [wizardIsFarmer, setWizardIsFarmer] = useState(true);
  const [wizardHasLand, setWizardHasLand] = useState(true);
  const [wizardIsWoman, setWizardIsWoman] = useState(false);
  const matchedSchemes = evaluateSchemeMatches({
    age: wizardAge,
    occupation: wizardOcc,
    annualIncome: wizardIncome,
    isFarmer: wizardIsFarmer,
    hasLand: wizardHasLand,
    isWoman: wizardIsWoman,
  });

  // Tool 6: SOS Siren & Strobe
  const [isSirenOn, setIsSirenOn] = useState(false);
  const [isStrobeOn, setIsStrobeOn] = useState(false);

  const toggleSiren = () => {
    const active = audioService.startEmergencySiren();
    setIsSirenOn(active);
    if (active) {
      showToast('HIGH-DECIBEL EMERGENCY SIREN ACTIVATED', 'warning');
    } else {
      audioService.stopEmergencySiren();
      showToast('Emergency siren silenced', 'info');
    }
  };

  const handleBookWaterSample = (e: React.FormEvent) => {
    e.preventDefault();
    const token = `WST-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookedReceipt(token);
    audioService.playSuccessChime();
    showToast(`Doorstep Water Quality Pickup Booked! Token: ${token}`, 'success');
  };

  const handleGenerateOPDToken = (e: React.FormEvent) => {
    e.preventDefault();
    const tokenNo = `OPD-${opdDept.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const roomNo = `Room ${Math.floor(10 + Math.random() * 25)}`;
    setGeneratedToken({
      tokenNo,
      roomNo,
      date: new Date().toLocaleDateString(),
      slot: 'Morning OPD: 09:30 AM – 11:00 AM',
    });
    audioService.playSuccessChime();
    showToast(`OPD Queue Token ${tokenNo} confirmed at ${hospitalName}!`, 'success');
  };

  return (
    <div className={`max-w-6xl mx-auto px-4 py-5 space-y-6 ${isStrobeOn ? 'animate-pulse' : ''}`}>
      {/* Header Bar */}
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
              <span className="text-2xl">🛠️</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Civic & Public Tools Suite
              </h1>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                Real-World Tools
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              PDS Ration quota calculator, fertilizer dose planner, doorstep water test booking, and OPD queue tokens
            </p>
          </div>
        </div>

        {/* Tool Category Selector Bar */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-2xl flex-wrap gap-1">
          {[
            { id: 'pds', label: '🍚 PDS Ration Quota' },
            { id: 'fertilizer', label: '🌾 Rythu Fertilizer' },
            { id: 'water_lab', label: '💧 Water Test Booking' },
            { id: 'opd_token', label: '🏥 Hospital OPD Token' },
            { id: 'scheme_matcher', label: '📋 Scheme Matcher' },
            { id: 'siren', label: '🚨 SOS Siren & Beacon' },
          ].map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                audioService.playClickChime();
                setActiveTool(tool.id as any);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTool === tool.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tool.label}
            </button>
          ))}
        </div>
      </div>

      {/* TOOL 1: PDS Ration Quota & Fair Price Shop Tracker */}
      {activeTool === 'pds' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-600" />
                  <span>Public Distribution System (PDS) Monthly Foodgrain Calculator</span>
                </h2>
                <p className="text-xs text-slate-500">National Food Security Act (NFSA) Entitlements</p>
              </div>
              <TrustBadge status="VERIFIED" source="Dept of Food & Civil Supplies" />
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ration Card Classification
                </label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="BPL_RICE">White Card / BPL (Priority Household)</option>
                  <option value="AAY_ANTYODAYA">Antyodaya Anna Yojana (AAY Pink Card)</option>
                  <option value="APL">General Non-Subsidized Household (APL)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700">Family Members on Card</label>
                  <span className="font-mono font-bold text-emerald-700 text-xs">{membersCount} Members</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={membersCount}
                  onChange={(e) => setMembersCount(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Entitlement Breakdown Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">Subsidized Rice</span>
                <strong className="text-2xl font-black text-emerald-950">{pdsResult.riceKg}</strong>
                <span className="text-xs text-emerald-700 font-bold block">Kg (Free)</span>
              </div>

              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">Fortified Wheat</span>
                <strong className="text-2xl font-black text-amber-950">{pdsResult.wheatKg}</strong>
                <span className="text-xs text-amber-700 font-bold block">Kg (₹2/Kg)</span>
              </div>

              <div className="p-3.5 bg-cyan-50 rounded-2xl border border-cyan-200 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-800 block">Red Gram / Dal</span>
                <strong className="text-2xl font-black text-cyan-950">{pdsResult.dalKg}</strong>
                <span className="text-xs text-cyan-700 font-bold block">Kg (₹67/Kg)</span>
              </div>

              <div className="p-3.5 bg-purple-50 rounded-2xl border border-purple-200 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block">Sugar</span>
                <strong className="text-2xl font-black text-purple-950">{pdsResult.sugarKg}</strong>
                <span className="text-xs text-purple-700 font-bold block">Kg (₹17/Kg)</span>
              </div>
            </div>

            {/* Calculated Monthly Subsidy Value */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                  Government Foodgrain Subsidy Benefit
                </span>
                <div className="text-xl font-black text-white">
                  ₹{pdsResult.totalSubsidyRs.toLocaleString()} <span className="text-xs font-normal text-slate-300">/ Month saved</span>
                </div>
              </div>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/40 font-bold">
                100% Aadhaar e-KYC Enabled
              </span>
            </div>
          </div>

          {/* Right: Local Fair Price Shop (FPS) Status */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Assigned Fair Price Shop Dealer</span>
            </h3>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-slate-800">Shop #142/A</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  e-PoS Online
                </span>
              </div>
              <div>
                <strong className="text-slate-900 font-bold block">Dealer: Sri M. Subrahmanyam</strong>
                <p className="text-slate-500">Main Bazar Road, Near Old Post Office, Ward 14</p>
              </div>
              <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span>Working Hours:</span>
                  <span className="font-semibold">08:00 AM – 12:30 PM & 04:00 PM – 07:30 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Current Stock Status:</span>
                  <strong className="text-emerald-700">100% Stock Available</strong>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <strong className="text-slate-800 block">PDS Grievance Redressal:</strong>
              <p>If dealer refuses ration or charges excess rates, dial toll-free Civil Supplies Consumer Helpline: <strong>1967</strong> or file a complaint on CivicSathi.</p>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: Rythu Fertilizer & Seed Calculator */}
      {activeTool === 'fertilizer' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-between border-b pb-4 flex-wrap gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sprout className="w-5 h-5 text-green-700" />
                <span>Smart Agri Fertilizer & NPK Dosage Calculator</span>
              </h2>
              <p className="text-xs text-slate-500">Based on Acharya N.G. Ranga Agricultural University (ANGRAU) Guidelines</p>
            </div>
            <TrustBadge status="VERIFIED" source="ICAR / ANGRAU Soil Health Standards" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="Paddy">Paddy / Rice (వరి / धान)</option>
                <option value="Chilli">Chilli / Mirchi (మిరప / मिर्च)</option>
                <option value="Cotton">Cotton (పత్తి / कपास)</option>
                <option value="BengalGram">Bengal Gram (శనగలు)</option>
                <option value="Maize">Maize / Corn (మొక్కజొన్న)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Land Cultivation Area (in Acres)
              </label>
              <input
                type="number"
                min="0.5"
                max="50"
                step="0.5"
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>
          </div>

          {/* Dosage Requirements Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">Urea (46% N)</span>
              <strong className="text-2xl font-black text-blue-950">{fertResult.ureaKg}</strong>
              <span className="text-xs text-blue-700 block font-semibold">
                Kg (~{Math.ceil(fertResult.ureaKg / 45)} Bags of 45kg)
              </span>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">DAP (18-46-0)</span>
              <strong className="text-2xl font-black text-emerald-950">{fertResult.dapKg}</strong>
              <span className="text-xs text-emerald-700 block font-semibold">
                Kg (~{Math.ceil(fertResult.dapKg / 50)} Bags of 50kg)
              </span>
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">MOP Potash (60% K)</span>
              <strong className="text-2xl font-black text-amber-950">{fertResult.mopKg}</strong>
              <span className="text-xs text-amber-700 block font-semibold">
                Kg (~{Math.ceil(fertResult.mopKg / 50)} Bags of 50kg)
              </span>
            </div>

            <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block">Zinc Sulphate (21%)</span>
              <strong className="text-2xl font-black text-purple-950">{fertResult.zincSulphateKg}</strong>
              <span className="text-xs text-purple-700 block font-semibold">Kg (Micronutrient)</span>
            </div>
          </div>

          {/* 3-Stage Scientific Application Timetable */}
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Scientific Split-Application Schedule:
            </h3>
            <div className="space-y-2 text-xs">
              {fertResult.schedule.map((item, i) => (
                <div key={i} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <strong className="font-bold text-emerald-800 block">{item.timing}</strong>
                  <p className="text-slate-700">{item.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 3: Water Quality Index & Doorstep Government Lab Pickup */}
      {activeTool === 'water_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Interactive WQI Calculator */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-cyan-600" />
                  <span>Water Quality Index (WQI) Estimator</span>
                </h3>
                <p className="text-xs text-slate-500">BIS IS 10500 Potability Scoring</p>
              </div>
              <TrustBadge status="LIVE" />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Total Dissolved Solids (TDS):</span>
                  <span className="text-cyan-700 font-mono">{tds} mg/L (ppm)</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="2000"
                  step="10"
                  value={tds}
                  onChange={(e) => setTds(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>pH Level:</span>
                  <span className="text-cyan-700 font-mono">{ph}</span>
                </div>
                <input
                  type="range"
                  min="5.0"
                  max="9.5"
                  step="0.1"
                  value={ph}
                  onChange={(e) => setPh(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Turbidity:</span>
                  <span className="text-cyan-700 font-mono">{turbidity} NTU</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="15.0"
                  step="0.1"
                  value={turbidity}
                  onChange={(e) => setTurbidity(Number(e.target.value))}
                  className="w-full accent-cyan-600 cursor-pointer"
                />
              </div>
            </div>

            {/* WQI Result Display */}
            <div className={`p-4 rounded-2xl border ${wqiResult.color} space-y-1`}>
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-xs">Water Quality Rating:</span>
                <span className="text-lg font-black">{wqiResult.rating} ({wqiResult.wqiScore}/100)</span>
              </div>
              <p className="text-xs opacity-90">{wqiResult.advice}</p>
            </div>
          </div>

          {/* Right: Book Doorstep Water Quality Pickup */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Book Free Doorstep Lab Water Sample Pickup</span>
              </h3>
              <p className="text-xs text-slate-500">Government RWSS field technician will visit with sterile sampling vial</p>
            </div>

            {!bookedReceipt ? (
              <form onSubmit={handleBookWaterSample} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Applicant Name</label>
                  <input
                    type="text"
                    required
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={bookingPhone}
                    onChange={(e) => setBookingPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">House Address / Tap Landmark</label>
                  <input
                    type="text"
                    required
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Preferred Collection Slot</label>
                  <select
                    value={bookingSlot}
                    onChange={(e) => setBookingSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Tomorrow Morning (09:00 AM – 11:30 AM)">Tomorrow Morning (09:00 AM – 11:30 AM)</option>
                    <option value="Tomorrow Afternoon (02:00 PM – 04:30 PM)">Tomorrow Afternoon (02:00 PM – 04:30 PM)</option>
                    <option value="Day after Tomorrow (09:00 AM – 11:30 AM)">Day after Tomorrow (09:00 AM – 11:30 AM)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-700 hover:bg-cyan-800 text-white rounded-xl font-bold shadow-xs"
                >
                  Schedule Doorstep Government Sample Pickup
                </button>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-emerald-900 text-sm">{bookedReceipt}</span>
                  <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-sm">
                    BOOKING CONFIRMED
                  </span>
                </div>
                <p className="text-emerald-800">
                  Technician <strong>K. Venkatesh (RWSS Field Chemist)</strong> has been scheduled to collect drinking water sample from your address on <strong>{bookingSlot}</strong>.
                </p>
                <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-slate-600">
                  Test reports with NABL lab seal will be available in JalRakshak within 24 hours of collection.
                </div>
                <button
                  type="button"
                  onClick={() => setBookedReceipt(null)}
                  className="text-xs font-bold text-emerald-800 underline"
                >
                  Book Another Sample Collection
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 4: Hospital OPD e-Registration Token Slip */}
      {activeTool === 'opd_token' && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-rose-600" />
                <span>Government Hospital OPD Electronic Queue Pass</span>
              </h2>
              <p className="text-xs text-slate-500">e-Hospital / HMIS Digital Registration Slip</p>
            </div>
            <TrustBadge status="LIVE" source="National Health Mission" />
          </div>

          {!generatedToken ? (
            <form onSubmit={handleGenerateOPDToken} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select Facility</label>
                  <select
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="AIIMS Mangalagiri Super-Specialty">AIIMS Mangalagiri</option>
                    <option value="Government General Hospital (GGH) Guntur">GGH Guntur District Hospital</option>
                    <option value="Area Hospital Tenali">Area Hospital Tenali</option>
                    <option value="Primary Health Centre (PHC) Kankipadu">PHC Kankipadu</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Specialty Outpatient Dept</label>
                  <select
                    value={opdDept}
                    onChange={(e) => setOpdDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="General Medicine">General Medicine</option>
                    <option value="Pediatrics">Pediatrics (Child Health)</option>
                    <option value="Orthopedics">Orthopedics & Bone</option>
                    <option value="Gynecology & Obstetrics">Gynecology & Maternal Care</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Pulmonology">Pulmonology & Chest</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Patient Full Name</label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    required
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold shadow-md"
              >
                Generate Official Electronic OPD Token
              </button>
            </form>
          ) : (
            <div className="bg-slate-50 border-2 border-rose-300 rounded-3xl p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-rose-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-600 text-white font-bold flex items-center justify-center">
                    +
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">{hospitalName}</h4>
                    <span className="text-[10px] text-slate-500">Government Free Outpatient Service</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-base font-black text-rose-700 block">
                    {generatedToken.tokenNo}
                  </span>
                  <span className="text-[10px] text-slate-500">{generatedToken.date}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-slate-700">
                <div>
                  <span className="text-slate-400 block text-[10px]">Patient Name:</span>
                  <strong className="text-slate-900 font-bold">{patientName} ({patientAge}y / {patientGender})</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Department:</span>
                  <strong className="text-slate-900 font-bold">{opdDept}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Consultation Chamber:</span>
                  <strong className="text-rose-800 font-bold text-sm">{generatedToken.roomNo}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Reporting Time Slot:</span>
                  <strong className="text-emerald-700 font-bold">{generatedToken.slot}</strong>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode className="w-8 h-8 text-slate-800" />
                  <span className="text-[11px] text-slate-600">Scan at Hospital Kiosk to skip physical registration queue.</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Slip
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => setGeneratedToken(null)}
                  className="text-xs font-bold text-rose-700 underline"
                >
                  Register Another Patient
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 5: Interactive Welfare Scheme Eligibility Matcher */}
      {activeTool === 'scheme_matcher' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Citizen Demographic Profiler</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Age:</span>
                  <span className="text-indigo-700 font-mono">{wizardAge} Years</span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="85"
                  value={wizardAge}
                  onChange={(e) => setWizardAge(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Primary Occupation</label>
                <select
                  value={wizardOcc}
                  onChange={(e) => setWizardOcc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                >
                  <option value="Farmer / Agriculture">Farmer / Agriculture</option>
                  <option value="Daily Wage Laborer">Daily Wage Laborer</option>
                  <option value="Artisan / Handloom">Artisan / Handloom</option>
                  <option value="Student / Youth">Student / Youth</option>
                  <option value="Homemaker">Homemaker</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Annual Family Income:</span>
                  <span className="text-indigo-700 font-mono">₹{wizardIncome.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="30000"
                  max="600000"
                  step="10000"
                  value={wizardIncome}
                  onChange={(e) => setWizardIncome(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="space-y-2 pt-2 border-t">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={wizardIsFarmer}
                    onChange={(e) => setWizardIsFarmer(e.target.checked)}
                    className="rounded-sm accent-indigo-600"
                  />
                  <span>Farmer / Tenant Cultivator</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={wizardHasLand}
                    onChange={(e) => setWizardHasLand(e.target.checked)}
                    className="rounded-sm accent-indigo-600"
                  />
                  <span>Owns Agricultural Land (Pattadar Passbook)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={wizardIsWoman}
                    onChange={(e) => setWizardIsWoman(e.target.checked)}
                    className="rounded-sm accent-indigo-600"
                  />
                  <span>Woman Beneficiary (SHG / DWCRA)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Matched Schemes List */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-sm">
                Eligible Government Welfare Schemes ({matchedSchemes.length} Matches Found)
              </h3>
              <span className="text-xs bg-indigo-50 text-indigo-800 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                100% Verified Eligibility
              </span>
            </div>

            <div className="space-y-3">
              {matchedSchemes.map((sch, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{sch.schemeName}</h4>
                      <span className="text-[10px] text-slate-400">{sch.ministry}</span>
                    </div>
                    <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      {sch.benefit}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <strong>Qualification Criterion:</strong> {sch.reason}
                  </p>

                  <div className="flex justify-end pt-1">
                    <a
                      href={sch.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-indigo-700 hover:underline flex items-center gap-1"
                    >
                      Apply on Official Portal <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 6: Emergency Civil Defense SOS Siren & Flasher */}
      {activeTool === 'siren' && (
        <div className="max-w-2xl mx-auto bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 space-y-6 text-center">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-red-400 font-black">
              CIVIL DEFENSE & DISASTER SIGNALING
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">
              High-Decibel Siren & Rescue Strobe Beacon
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Synthesizes an audible civil defense warning tone to attract rescuers during nocturnal floods, earthquakes, or nighttime trauma.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-4">
            <button
              onClick={toggleSiren}
              className={`w-full sm:w-auto px-8 py-5 rounded-2xl font-black text-base shadow-xl flex items-center justify-center gap-3 transition-all ${
                isSirenOn
                  ? 'bg-red-600 hover:bg-red-700 text-white ring-8 ring-red-500/40 animate-bounce'
                  : 'bg-red-600 hover:bg-red-500 text-white'
              }`}
            >
              {isSirenOn ? (
                <>
                  <VolumeX className="w-6 h-6 animate-pulse" />
                  <span>SILENCE SIREN</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-6 h-6" />
                  <span>SOUND 95dB SIREN</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsStrobeOn(!isStrobeOn)}
              className={`w-full sm:w-auto px-6 py-5 rounded-2xl font-bold text-sm border transition-all ${
                isStrobeOn
                  ? 'bg-amber-400 text-slate-900 border-amber-300 ring-4 ring-amber-300/40'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {isStrobeOn ? 'DISABLE STROBE' : 'ACTIVATE NIGHT STROBE'}
            </button>
          </div>

          {/* Offline Emergency Health Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 text-left text-xs space-y-2">
            <span className="font-bold text-emerald-400 block uppercase tracking-wider text-[10px]">
              Offline Emergency Responder ICE Profile:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-300">
              <div>
                <span className="text-slate-500 block text-[10px]">Blood Group:</span>
                <strong className="text-white font-bold">O+ Positive</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Primary Contact:</span>
                <strong className="text-white font-bold">+91 98480 12345 (Spouse)</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Known Allergies:</span>
                <strong className="text-white font-bold">Penicillin (Severe)</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">National Helpline:</span>
                <strong className="text-red-400 font-bold">112 Unified ERSS</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
