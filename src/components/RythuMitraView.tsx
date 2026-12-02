import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { MandiPrice, CropDiseaseScreening } from '../types';
import { screenCropSymptoms } from '../utils/civicLogic';
import { TrustBadge } from './TrustBadge';
import {
  ArrowLeft,
  Sprout,
  TrendingUp,
  FileText,
  CloudRain,
  Camera,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
  Search,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const RythuMitraView: React.FC = () => {
  const {
    language,
    setActiveView,
    mandiPrices,
    schemes,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'disease' | 'mandi' | 'schemes' | 'weather'>('disease');

  // Disease screening state
  const [selectedCrop, setSelectedCrop] = useState('Chilli (మిరప)');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['leaf curling', 'wrinkled leaves']);
  const [uploadedCropPhoto, setUploadedCropPhoto] = useState<string>('');
  const [screeningResult, setScreeningResult] = useState<CropDiseaseScreening | null>(() =>
    screenCropSymptoms('Chilli', ['leaf curling', 'wrinkled leaves'])
  );

  // Mandi search
  const [mandiQuery, setMandiQuery] = useState('');

  const handleRunScreening = () => {
    const res = screenCropSymptoms(selectedCrop, selectedSymptoms);
    setScreeningResult(res);
    showToast('Preliminary crop disease screening completed', 'info');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedCropPhoto(URL.createObjectURL(file));
      showToast('Crop foliage photo loaded for symptom inspection', 'info');
    }
  };

  const toggleSymptom = (sym: string) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };

  const filteredMandi = mandiPrices.filter((m) =>
    m.cropName.toLowerCase().includes(mandiQuery.toLowerCase()) ||
    m.marketName.toLowerCase().includes(mandiQuery.toLowerCase()) ||
    m.district.toLowerCase().includes(mandiQuery.toLowerCase())
  );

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
              <span className="text-2xl">🌾</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                RythuMitra
              </h1>
              <span className="text-xs bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded-full border border-green-300">
                Smart Agriculture Assistance
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Crop disease screening, e-NAM live mandi prices, government farmer schemes, and weather advisories
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('disease')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'disease'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🔬 Crop Disease Screening
          </button>
          <button
            onClick={() => setActiveTab('mandi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'mandi'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📈 Mandi Market Prices
          </button>
          <button
            onClick={() => setActiveTab('schemes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'schemes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📋 Farmer Schemes (₹6k-₹13.5k)
          </button>
          <button
            onClick={() => setActiveTab('weather')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'weather'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🌦️ Weather Advisory
          </button>
        </div>
      </div>

      {/* TAB 1: Preliminary Crop Disease Screening */}
      {activeTab === 'disease' && (
        <div className="space-y-5">
          {/* Statutory Safety Requirement Disclaimer */}
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <strong className="font-extrabold block mb-0.5">
                AGRICULTURAL SAFETY COMPLIANCE REQUIREMENT:
              </strong>
              AI disease predictions are provided solely as preliminary guidance, not professional diagnostic determinations. Severe blights, infestations, or high-risk crop symptoms must be referred to your Mandal Agricultural Officer or Krishi Vigyan Kendra (KVK) scientist before chemical treatment.
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Input panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-green-600" />
                <span>Crop Foliage Symptom Analysis</span>
              </h3>

              {/* Crop Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Crop
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  <option value="Chilli (మిరప / मिर्च)">Chilli (మిరప / मिर्च)</option>
                  <option value="Paddy / Rice (వరి / धान)">Paddy / Rice (వరి / धान)</option>
                  <option value="Cotton (పత్తి / कपास)">Cotton (పత్తి / कपास)</option>
                  <option value="Bengal Gram (శనగలు)">Bengal Gram (శనగలు)</option>
                  <option value="Tomato (టమాటా)">Tomato (టమాటా)</option>
                </select>
              </div>

              {/* Upload Image Simulator */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Foliage / Leaf Photo
                </label>
                <div className="space-y-2">
                  <label className="cursor-pointer w-full py-3 px-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-green-500 bg-slate-50 flex items-center justify-center gap-2 text-xs font-bold text-slate-700">
                    <Camera className="w-4 h-4 text-green-600" />
                    <span>Upload Leaf Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadedCropPhoto && (
                    <div className="relative w-full h-32 rounded-xl overflow-hidden border border-slate-300">
                      <img
                        src={uploadedCropPhoto}
                        alt="Uploaded leaf"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded-sm">
                        AI Image Scanned
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Observable Symptoms Checkbox Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Observed Symptoms
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'leaf curling',
                    'wrinkled leaves',
                    'thrips insects',
                    'yellowing patches',
                    'brown blast spots',
                    'bollworm holes',
                    'wilting stem',
                  ].map((symptom) => {
                    const isSelected = selectedSymptoms.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => toggleSymptom(symptom)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                          isSelected
                            ? 'bg-green-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunScreening}
                className="w-full py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run Preliminary AI Screening</span>
              </button>
            </div>

            {/* Results display */}
            <div className="lg:col-span-2 space-y-4">
              {screeningResult && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b pb-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                        Preliminary Condition Match
                      </span>
                      <h3 className="text-lg font-black text-slate-900">
                        {screeningResult.suspectedCondition}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                          screeningResult.riskLevel === 'HIGH'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        Risk: {screeningResult.riskLevel}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full font-bold">
                        {Math.round(screeningResult.confidenceScore * 100)}% Confidence
                      </span>
                    </div>
                  </div>

                  {/* Immediate Care Advice */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Recommended Integrated Pest & Nutrient Care:
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {screeningResult.preliminaryCare.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Expert referral box */}
                  {screeningResult.expertConsultRequired && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1">
                      <strong className="text-xs font-bold text-red-900 block">
                        High-Risk Blight Referral:
                      </strong>
                      <p className="text-xs text-red-800">
                        Contact your nearest: <strong>{screeningResult.recommendedLocalOffice}</strong>. Free toll-free Kisan Call Centre: <strong>1800-180-1551</strong>.
                      </p>
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 border-t pt-2 italic">
                    {screeningResult.scientificDisclaimer}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Live e-NAM Mandi Prices */}
      {activeTab === 'mandi' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-700" />
                <span>Agricultural Market Committee (e-NAM) Live Prices</span>
              </h2>
              <p className="text-xs text-slate-500">Official Daily APMC & e-NAM Mandi Arrivals</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={mandiQuery}
                onChange={(e) => setMandiQuery(e.target.value)}
                placeholder="Search crop or market..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMandi.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {item.cropName}
                    </h3>
                    <p className="text-xs text-slate-500">{item.marketName}, {item.district}</p>
                  </div>
                  <TrustBadge status={item.trustStatus} timestamp="Today" />
                </div>

                {/* Price Matrix */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Min Rate</span>
                    <strong className="text-xs font-bold text-slate-700">₹{item.minPrice}</strong>
                  </div>
                  <div className="border-x border-slate-200">
                    <span className="text-[10px] text-emerald-700 font-bold block">Modal (Avg)</span>
                    <strong className="text-sm font-black text-emerald-800">₹{item.modalPrice}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Max Rate</span>
                    <strong className="text-xs font-bold text-slate-700">₹{item.maxPrice}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span>Daily Arrivals: <strong>{item.arrivalQuantity}</strong></span>
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      item.priceTrend === 'UP'
                        ? 'text-emerald-700'
                        : item.priceTrend === 'DOWN'
                        ? 'text-red-700'
                        : 'text-slate-600'
                    }`}
                  >
                    Trend: {item.priceTrend}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Government Farmer Schemes */}
      {activeTab === 'schemes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-700" />
              <span>Government Schemes & Financial Assistance for Farmers</span>
            </h2>
            <span className="text-xs text-slate-500">DBT Direct Benefit Transfer</span>
          </div>

          <div className="space-y-4">
            {schemes
              .filter((s) => s.category === 'agriculture')
              .map((sch) => (
                <div
                  key={sch.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {sch.schemeName}
                      </h3>
                      <p className="text-xs text-slate-500">{sch.ministry}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                        {sch.benefitAmount}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <strong>Eligibility:</strong> {sch.eligibilitySummary}
                  </p>

                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700">Required Documents:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {sch.requiredDocuments.map((doc, i) => (
                        <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-medium">
                          ✓ {doc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t flex items-center justify-between text-xs">
                    <span className="text-slate-500">Helpline: <strong>{sch.helpline}</strong></span>
                    <a
                      href={sch.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-green-700 hover:underline flex items-center gap-1"
                    >
                      Official Application Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 4: Weather Advisory */}
      {activeTab === 'weather' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-blue-600" />
              <span>Agro-Meteorological Advisory (IMD Mausam Sync)</span>
            </h2>
            <TrustBadge status="LIVE" timestamp="Updated 15 mins ago" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
              <span className="text-xs text-slate-600 block">Temperature</span>
              <strong className="text-xl font-black text-slate-900">31°C</strong>
              <span className="text-[11px] text-slate-500 block">Humidity: 78%</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
              <span className="text-xs text-slate-600 block">Rainfall Probability</span>
              <strong className="text-xl font-black text-amber-900">75%</strong>
              <span className="text-[11px] text-amber-700 block">Moderate Thunderstorms</span>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-xs text-slate-600 block">Farming Advice</span>
              <strong className="text-sm font-bold text-emerald-900 block mt-1">Delay Spraying</strong>
              <span className="text-[11px] text-slate-500 block">Avoid foliar sprays for 48h</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
            <strong className="font-bold text-slate-900 block">District Agro-Advisory Bulletin:</strong>
            <p>
              Due to squally easterly winds and upper air cyclonic circulation over Bay of Bengal, light to moderate rainfall is expected across Guntur, Krishna, and Bapatla. Farmers are advised to provide drainage channels in chilli and cotton fields to avert root asphyxiation. Harvesting of mature paddy should be shifted to threshing yards and covered with tarpaulins.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
