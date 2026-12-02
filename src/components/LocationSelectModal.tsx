import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { PRESET_REGIONS } from '../data/seedData';
import { UserLocation } from '../types';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Building,
  Search,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';

interface LocationSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationSelectModal: React.FC<LocationSelectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    language,
    userLocation,
    setUserLocation,
    detectGPSLocation,
    showToast,
  } = useApp();

  const [isDetecting, setIsDetecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(() => {
    const match = PRESET_REGIONS.find((r) => r.ward === userLocation.ward);
    return match ? match.id : PRESET_REGIONS[0].id;
  });

  const t = (key: any) => getTranslation(key, language);

  if (!isOpen) return null;

  const handleUseGPS = async () => {
    setIsDetecting(true);
    const success = await detectGPSLocation();
    setIsDetecting(false);
    if (!success) {
      showToast(
        language === 'te'
          ? 'GPS అనుమతి నిరాకరించబడింది. క్రింది జాబితా నుండి మీ ప్రాంతాన్ని ఎంచుకోండి.'
          : language === 'hi'
          ? 'GPS अनुमति नहीं मिली। कृपया नीचे दी गई सूची से अपना क्षेत्र चुनें।'
          : 'GPS permission denied or timed out. Please select your area below.',
        'info'
      );
    }
  };

  const filteredRegions = PRESET_REGIONS.filter(
    (r) =>
      r.ward.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.mandal.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.pincode.includes(searchQuery)
  );

  const handleSelectPreset = (region: (typeof PRESET_REGIONS)[0]) => {
    setSelectedRegionId(region.id);
    const updated: UserLocation = {
      ward: region.ward,
      locality: region.locality,
      mandal: region.mandal,
      district: region.district,
      state: region.state,
      pincode: region.pincode,
      lat: region.lat,
      lng: region.lng,
      source: 'MANUAL',
      detectedAt: new Date().toISOString(),
    };
    setUserLocation(updated);
    localStorage.setItem('janasetu_location_chosen', 'true');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-dialog-title"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Ribbon */}
        <div className="bg-linear-to-r from-emerald-700 via-teal-700 to-cyan-800 p-5 text-white relative">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping" />
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-200">
              {language === 'te'
                ? 'స్థానిక సేవా ప్రాంతం ఎంపిక'
                : language === 'hi'
                ? 'स्थानीय सेवा क्षेत्र चयन'
                : 'Select Your Civic Jurisdiction'}
            </span>
          </div>
          <h2
            id="location-dialog-title"
            className="text-xl sm:text-2xl font-black tracking-tight"
          >
            {language === 'te'
              ? 'మీ ప్రాంతాన్ని నిర్ధారించండి'
              : language === 'hi'
              ? 'अपना क्षेत्र चुनें एवं पुष्टि करें'
              : 'Set Your Location to View Area Problems'}
          </h2>
          <p className="text-xs text-emerald-100/90 mt-1 leading-relaxed">
            {language === 'te'
              ? 'మీ వార్డు లేదా పంచాయతీని బట్టి సంబంధిత రోడ్లు, తాగునీరు, డ్రైనేజీ మరియు స్థానిక సమస్యలు చూపబడతాయి.'
              : language === 'hi'
              ? 'आपके वार्ड / क्षेत्र के अनुसार सक्रिय नागरिक समस्याएं, पेयजल आपूर्ति और रिपोर्टिंग विकल्प लोड किए जाएंगे।'
              : 'Janasetu AI loads real-time complaints, water supply lines, and department officers specific to your ward or panchayat.'}
          </p>
        </div>

        {/* Action Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Option 1: Fast One-Click GPS Detection */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Navigation
                  className={`w-5 h-5 ${isDetecting ? 'animate-spin' : ''}`}
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                  <span>
                    {language === 'te'
                      ? 'ఖచ్చితమైన GPS లొకేషన్ గుర్తించండి'
                      : language === 'hi'
                      ? 'वर्तमान GPS स्थान का उपयोग करें'
                      : 'Use My Current GPS Location'}
                  </span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-1.5 py-0.2 rounded-sm uppercase">
                    Auto
                  </span>
                </h4>
                <p className="text-xs text-emerald-800/80 mt-0.5">
                  {language === 'te'
                    ? 'మీ ప్రస్తుత పరికరం GPS ద్వారా వార్డు మరియు పిన్‌కోడ్ ఆటోమేటిక్‌గా అనుసంధానమవుతాయి'
                    : language === 'hi'
                    ? 'आपके फोन/ब्राउज़र GPS द्वारा निकटतम वार्ड और मंडल की पहचान'
                    : 'Reverse geocode your exact coordinates to local ward secretariat'}
                </p>
              </div>
            </div>

            <button
              onClick={handleUseGPS}
              disabled={isDetecting}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shrink-0 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-700/20 disabled:opacity-50 transition-all"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>
                {isDetecting
                  ? language === 'te'
                    ? 'గుర్తిస్తోంది...'
                    : language === 'hi'
                    ? 'खोज रहा है...'
                    : 'Locating...'
                  : language === 'te'
                  ? 'నా GPS ఉపయోగించు'
                  : language === 'hi'
                  ? 'स्थान पता करें'
                  : 'Detect My Location'}
              </span>
            </button>
          </div>

          {/* Current Active Location Tag */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-semibold text-slate-500">
                  {language === 'te' ? 'ప్రస్తుత ప్రాంతం:' : language === 'hi' ? 'वर्तमान क्षेत्र:' : 'Active Jurisdiction:'}{' '}
                </span>
                <span className="font-bold text-slate-900">
                  {userLocation.ward}, {userLocation.mandal} ({userLocation.district})
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 uppercase">
              {userLocation.source}
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'te'
                  ? 'వార్డు, మండలం, జిల్లా లేదా పిన్‌కోడ్ వెతకండి...'
                  : language === 'hi'
                  ? 'वार्ड, मंडल, जिला या पिनकोड खोजें...'
                  : 'Search by ward, locality, mandal, district or PIN...'
              }
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white"
            />
          </div>

          {/* List of Verified Jurisdictions / Wards */}
          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
              {language === 'te'
                ? 'ప్రాంతాన్ని ఎంచుకోండి (పరిధిలోని సమస్యలు తక్షణమే చూడవచ్చు)'
                : language === 'hi'
                ? 'क्षेत्र चुनें (संबंधित सक्रिय समस्याएं तुरंत देखें)'
                : 'Verified Jurisdictions & Wards (Click to Switch)'}
            </p>

            {filteredRegions.map((region) => {
              const isSelected =
                userLocation.ward === region.ward ||
                selectedRegionId === region.id;
              return (
                <div
                  key={region.id}
                  onClick={() => handleSelectPreset(region)}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm ring-1 ring-emerald-300'
                      : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {region.ward}
                        </h4>
                        <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.2 rounded-sm border border-slate-200">
                          PIN {region.pincode}
                        </span>
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-sm border border-amber-300">
                          {region.activeProblemsCount} Active Issues
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[280px] sm:max-w-[360px]">
                        {region.locality} • {region.mandal}, {region.district}
                      </p>
                      <p className="text-[10px] text-emerald-800 font-medium mt-1 line-clamp-1 italic">
                        "{region.headline}"
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <span className="text-xs font-bold text-slate-400 group-hover:text-slate-600">
                        Select →
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredRegions.length === 0 && (
              <div className="p-6 text-center text-slate-500 text-xs">
                No matching ward found for "{searchQuery}". Try searching by district name (Guntur, NTR, Krishna, Hyderabad).
              </div>
            )}
          </div>
        </div>

        {/* Footer info & close */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>NIC Ward GIS Secretariats Database</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shadow-xs"
          >
            {language === 'te'
              ? 'ఈ ప్రాంతంతో కొనసాగించు'
              : language === 'hi'
              ? 'इस क्षेत्र के साथ आगे बढ़ें'
              : 'Continue with this Location'}
          </button>
        </div>
      </div>
    </div>
  );
};
