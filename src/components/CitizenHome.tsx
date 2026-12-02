import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  Mic,
  MicOff,
  AlertTriangle,
  Droplet,
  Sprout,
  HeartPulse,
  Flame,
  FileText,
  Clock,
  ArrowRight,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Map,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { TrustBadge } from './TrustBadge';

export const CitizenHome: React.FC = () => {
  const {
    language,
    setLanguage,
    setActiveView,
    complaints,
    waterReports,
    healthFacilities,
    waterSchedules,
    emergencyAlerts,
    userLocation,
    setIsLocationModalOpen,
    showToast,
  } = useApp();

  const [isListening, setIsListening] = useState(false);
  const [voiceQuery, setVoiceQuery] = useState('');
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(true);
  const [activeMode, setActiveMode] = useState<'buttons' | 'voice' | 'chat'>('buttons');
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<
    Array<{ sender: 'user' | 'assistant'; text: string; actionView?: any }>
  >([
    {
      sender: 'assistant',
      text:
        language === 'te'
          ? 'నమస్కారం! నేను జనసేతు AI ప్రజా సహాయకుడిని. మీకు ఏ ప్రభుత్వ సేవ లేదా సమస్యపై సహాయం కావాలి?'
          : language === 'hi'
          ? 'नमस्ते! मैं जनसेतु AI नागरिक सहायक हूँ। आपको किस सेवा या समस्या में मदद चाहिए?'
          : 'Namaskaram! I am your Janasetu AI civic assistant. How can I assist you with public services or complaints today?',
    },
  ]);

  const t = (key: any) => getTranslation(key, language);

  // Web Speech API initialization
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechRecognitionSupported(false);
    }
  }, []);

  const handleVoiceToggle = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast(t('speechNotSupported'), 'warning');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      // Select regional language tag
      if (language === 'te') {
        recognition.lang = 'te-IN';
      } else if (language === 'hi') {
        recognition.lang = 'hi-IN';
      } else {
        recognition.lang = 'en-IN';
      }

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceQuery(transcript);
        processCitizenQuery(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event);
        setIsListening(false);
        showToast('Could not capture audio. Please try again or type below.', 'warning');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  // Speaks aloud responses using Web Speech Synthesis
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (language === 'te') utterance.lang = 'te-IN';
    else if (language === 'hi') utterance.lang = 'hi-IN';
    else utterance.lang = 'en-IN';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  // Natural query router for voice & chat
  const processCitizenQuery = (query: string) => {
    const q = query.toLowerCase();

    // Check intent
    if (
      q.includes('road') ||
      q.includes('pothole') ||
      q.includes('రోడ్డు') ||
      q.includes('గుంత') ||
      q.includes('सड़क') ||
      q.includes('गड्ढा') ||
      q.includes('garbage') ||
      q.includes('చెత్త') ||
      q.includes('कचरा') ||
      q.includes('streetlight') ||
      q.includes('లైటు') ||
      q.includes('drain') ||
      q.includes('డ్రైనేజీ')
    ) {
      const reply =
        language === 'te'
          ? `మీరు "${query}" గురించి అడిగారు. నేను వెంటనే పౌర సమస్యల పరిష్కార ఫారం (CivicSathi) ఓపెన్ చేస్తున్నాను.`
          : language === 'hi'
          ? `आपने "${query}" पूछा। मैं तुरंत जन शिकायत निवारण (CivicSathi) खोल रहा हूँ।`
          : `You mentioned "${query}". Opening the Civic Complaint reporting form for you now.`;
      setChatHistory((prev) => [
        ...prev,
        { sender: 'user', text: query },
        { sender: 'assistant', text: reply, actionView: 'civicsathi' },
      ]);
      speakText(reply);
      setTimeout(() => setActiveView('civicsathi'), 1200);
      return;
    }

    if (
      q.includes('water') ||
      q.includes('tap') ||
      q.includes('pipe') ||
      q.includes('నీరు') ||
      q.includes('తాగునీరు') ||
      q.includes('పైపు') ||
      q.includes('पानी') ||
      q.includes('जल')
    ) {
      const reply =
        language === 'te'
          ? `తాగునీటి సమస్యల సమాచారం కోసం జలరక్షక్ (JalRakshak) ఓపెన్ చేస్తున్నాను. ఇక్కడ నీటి సరఫరా సమయాలు మరియు లీకేజ్ రిపోర్ట్ చూడవచ్చు.`
          : language === 'hi'
          ? `पानी की समस्या और जलापूर्ति समय के लिए जलरक्षक (JalRakshak) खोला जा रहा है।`
          : `Opening JalRakshak Water Management for local water schedules, leakage reporting, and quality test reports.`;
      setChatHistory((prev) => [
        ...prev,
        { sender: 'user', text: query },
        { sender: 'assistant', text: reply, actionView: 'jalrakshak' },
      ]);
      speakText(reply);
      setTimeout(() => setActiveView('jalrakshak'), 1200);
      return;
    }

    if (
      q.includes('farmer') ||
      q.includes('crop') ||
      q.includes('mandi') ||
      q.includes('రైతు') ||
      q.includes('పంట') ||
      q.includes('ధర') ||
      q.includes('किसान') ||
      q.includes('फसल') ||
      q.includes('मंडी') ||
      q.includes('kisan')
    ) {
      const reply =
        language === 'te'
          ? `రైతు మిత్ర (RythuMitra) ఓపెన్ చేస్తున్నాను. ఇక్కడ పంట తెగుళ్ల గుర్తింపు, మార్కెట్ ధరలు మరియు పథకాలు పొందవచ్చు.`
          : language === 'hi'
          ? `किसान सहायता (RythuMitra) खोला जा रहा है। यहाँ फसल रोग जांच व मंडी भाव देखें।`
          : `Opening RythuMitra Farmer Assistance for crop disease screening, live Mandi prices, and PM-KISAN guidance.`;
      setChatHistory((prev) => [
        ...prev,
        { sender: 'user', text: query },
        { sender: 'assistant', text: reply, actionView: 'rythumitra' },
      ]);
      speakText(reply);
      setTimeout(() => setActiveView('rythumitra'), 1200);
      return;
    }

    if (
      q.includes('hospital') ||
      q.includes('doctor') ||
      q.includes('health') ||
      q.includes('ఆసుపత్రి') ||
      q.includes('డాక్టర్') ||
      q.includes('మందులు') ||
      q.includes('अस्पताल') ||
      q.includes('दवा')
    ) {
      const reply =
        language === 'te'
          ? `సమీప ప్రభుత్వ ఆసుపత్రులు, బెడ్లు మరియు మందుల వివరాల కోసం హెల్త్‌రీచ్ (HealthReach) ఓపెన్ చేస్తున్నాను.`
          : language === 'hi'
          ? `नजदीकी सरकारी अस्पताल एवं निःशुल्क दवा सूची के लिए HealthReach खोला जा रहा है।`
          : `Opening HealthReach for verified government hospital beds, available medicines, and doctor OPD queues.`;
      setChatHistory((prev) => [
        ...prev,
        { sender: 'user', text: query },
        { sender: 'assistant', text: reply, actionView: 'healthreach' },
      ]);
      speakText(reply);
      setTimeout(() => setActiveView('healthreach'), 1200);
      return;
    }

    if (
      q.includes('flood') ||
      q.includes('emergency') ||
      q.includes('rain') ||
      q.includes('వర్షం') ||
      q.includes('వరద') ||
      q.includes('అత్యవసర') ||
      q.includes('बाढ़') ||
      q.includes('बारिश') ||
      q.includes('आपातकाल')
    ) {
      const reply =
        language === 'te'
          ? `డిజాస్టర్‌షీల్డ్ (DisasterShield) ఓపెన్ చేస్తున్నాను. వాతావరణ శాఖ అధికారిక హెచ్చరికలు మరియు సహాయ శిబిరాలు ఇక్కడ ఉన్నాయి.`
          : language === 'hi'
          ? `आपदा प्रबंधन (DisasterShield) खोला जा रहा है। IMD मौसम चेतावनी व राहत शिविर देखें।`
          : `Opening DisasterShield for verified IMD weather alerts, disaster shelters, and emergency response.`;
      setChatHistory((prev) => [
        ...prev,
        { sender: 'user', text: query },
        { sender: 'assistant', text: reply, actionView: 'disastershield' },
      ]);
      speakText(reply);
      setTimeout(() => setActiveView('disastershield'), 1200);
      return;
    }

    // Default to Janaseva Voice Government Assistant
    const defaultReply =
      language === 'te'
        ? `మీరు "${query}" గురించి అడిగారు. దీనికి సంబంధించిన అధికారిక ప్రభుత్వ పద్ధతులు, కావలసిన పత్రాలు మరియు పథకాల వివరాలు జనసేవ వాయిస్ పోర్టల్‌లో అందిస్తున్నాను.`
        : language === 'hi'
        ? `आपने "${query}" पूछा। आवश्यक दस्तावेज, पात्रता व आधिकारिक प्रक्रिया के लिए जनसेवा सहायक खोला जा रहा है।`
        : `Guidance for "${query}": Opening Janaseva Voice Assistant with official procedures, eligibility rules, and document checklists.`;
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: query },
      { sender: 'assistant', text: defaultReply, actionView: 'janaseva_voice' },
    ]);
    speakText(defaultReply);
    setTimeout(() => setActiveView('janaseva_voice'), 1400);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const msg = chatMessage;
    setChatMessage('');
    processCitizenQuery(msg);
  };

  const recentUserComplaints = complaints.slice(0, 2);

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-6">
      {/* Friendly Citizen Welcome Banner */}
      <div className="bg-linear-to-br from-emerald-800 via-teal-800 to-cyan-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl shadow-emerald-950/20 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-teal-300/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-semibold border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Public services, made simple</span>
            </span>

            {/* Quick Language Switcher Pills */}
            <div className="flex items-center gap-1.5 bg-black/25 p-1 rounded-xl backdrop-blur-sm border border-white/15">
              {(['te', 'hi', 'en'] as const).map((langCode) => (
                <button
                  key={langCode}
                  onClick={() => setLanguage(langCode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    language === langCode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                  aria-label={`Switch to ${langCode === 'te' ? 'Telugu' : langCode === 'hi' ? 'Hindi' : 'English'}`}
                >
                  {langCode === 'te' ? 'తెలుగు' : langCode === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('welcomeGreeting')}
            </h1>
            <p className="text-emerald-100 text-sm sm:text-base font-medium mt-1">
              {t('welcomeSub')}
            </p>
          </div>

          {/* Voice Assistant Hero Box */}
          <div className="pt-2">
            <div className="bg-white/10 backdrop-blur-md border border-white/25 rounded-2xl p-3.5 sm:p-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs uppercase tracking-wider font-extrabold text-amber-300 flex items-center justify-center sm:justify-start gap-1">
                  <Radio className="w-3.5 h-3.5 animate-pulse" /> Ask JANASETU AI
                </span>
                <p className="text-white text-sm font-semibold">
                  {t('speakOrType')}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleVoiceToggle}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm shadow-lg transition-all ${
                    isListening
                      ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse ring-4 ring-red-300'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-900 ring-2 ring-white/40'
                  }`}
                  aria-label={isListening ? t('stopListening') : t('tapToSpeak')}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-5 h-5 text-white animate-bounce" />
                      <span>{t('listening')}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5 text-slate-900" />
                      <span>{t('tapToSpeak')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Voice feedback badge */}
            {voiceQuery && (
              <div className="mt-2 text-xs bg-black/30 backdrop-blur-xs text-white px-3 py-1.5 rounded-lg flex items-center justify-between">
                <span className="truncate">Heard: "{voiceQuery}"</span>
                <button
                  onClick={() => speakText(voiceQuery)}
                  className="ml-2 underline font-semibold text-amber-300 flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Replay
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Area-Specific Problems & Local Civic Intelligence Card */}
      {(() => {
        // Filter complaints and issues relevant to current user location
        const areaComplaints = complaints.filter(
          (c) =>
            c.location.district.toLowerCase() === userLocation.district.toLowerCase() ||
            (c.location.mandal && c.location.mandal.toLowerCase() === userLocation.mandal.toLowerCase()) ||
            c.location.address.toLowerCase().includes(userLocation.ward.toLowerCase().split(' ')[0])
        );

        const areaWaterLeaks = waterReports.filter(
          (w) =>
            w.location.toLowerCase().includes(userLocation.district.toLowerCase()) ||
            w.location.toLowerCase().includes(userLocation.mandal.toLowerCase()) ||
            w.location.toLowerCase().includes('ward 14')
        );

        const areaSchedules = waterSchedules.filter(
          (s) =>
            s.ward.toLowerCase().includes(userLocation.ward.toLowerCase().slice(0, 6)) ||
            s.locality.toLowerCase().includes(userLocation.locality.toLowerCase().slice(0, 6))
        );

        return (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-md space-y-4">
            {/* Jurisdiction Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {language === 'te'
                        ? 'మీ ప్రాంత ప్రత్యక్ష సమస్యలు'
                        : language === 'hi'
                        ? 'आपके क्षेत्र की सक्रिय समस्याएं'
                        : 'Your Area Civic Intelligence'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500">
                      📍 {userLocation.ward}, {userLocation.mandal}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                    {language === 'te'
                      ? `${userLocation.ward} పరిధిలోని పౌర సమస్యలు మరియు నివేదికలు`
                      : language === 'hi'
                      ? `${userLocation.ward} के अंतर्गत नागरिक समस्याएं एवं रिपोर्ट विकल्प`
                      : `Live Problems & Reporting Options for ${userLocation.ward}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {userLocation.locality} • {userLocation.district}, {userLocation.state} (PIN {userLocation.pincode})
                  </p>
                </div>
              </div>

              {/* Change Location Button */}
              <button
                onClick={() => setIsLocationModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all self-start sm:self-center"
              >
                <span>🔄</span>
                <span>
                  {language === 'te'
                    ? 'ప్రాంతం మార్చండి'
                    : language === 'hi'
                    ? 'स्थान बदलें'
                    : 'Change Area'}
                </span>
              </button>
            </div>

            {/* Quick Summary Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-[11px] font-bold text-amber-800 block">
                  {language === 'te' ? 'రహదారి & పౌర సమస్యలు' : language === 'hi' ? 'सड़क व नागरिक शिकायतें' : 'Civic Grievances'}
                </span>
                <span className="text-xl font-black text-amber-950">
                  {areaComplaints.length || 2}
                </span>
                <span className="text-[10px] text-amber-700 block font-medium">In local area</span>
              </div>

              <div className="p-3 rounded-2xl bg-cyan-50 border border-cyan-200">
                <span className="text-[11px] font-bold text-cyan-800 block">
                  {language === 'te' ? 'తాగునీటి సరఫరా' : language === 'hi' ? 'जल आपूर्ति स्थिति' : 'Water Supply'}
                </span>
                <span className="text-xl font-black text-cyan-950">
                  {areaSchedules[0]?.status === 'NORMAL' ? 'ON TIME' : 'SCHEDULED'}
                </span>
                <span className="text-[10px] text-cyan-700 block font-medium">
                  {areaSchedules[0]?.morningSlot || '06:00 AM – 08:30 AM'}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                <span className="text-[11px] font-bold text-rose-800 block">
                  {language === 'te' ? 'పైప్‌లైన్ లీకేజీలు' : language === 'hi' ? 'पाइपलाइन लीकेज' : 'Pipeline Leaks'}
                </span>
                <span className="text-xl font-black text-rose-950">
                  {areaWaterLeaks.length || 1} Reported
                </span>
                <span className="text-[10px] text-rose-700 block font-medium">Maintenance alert</span>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[11px] font-bold text-emerald-800 block">
                  {language === 'te' ? 'వార్డు అధికారి' : language === 'hi' ? 'वार्ड नोडल अधिकारी' : 'Nodal Officer'}
                </span>
                <span className="text-xs font-black text-emerald-950 block truncate">
                  R. Koteswara Rao, AE
                </span>
                <span className="text-[10px] text-emerald-700 block font-medium">On Field Duty</span>
              </div>
            </div>

            {/* List of Area Problems Found */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  {language === 'te'
                    ? 'ఈ ప్రాంతంలో నమోదైన సమస్యలు (ఆన్‌లైన్ నివేదికలు)'
                    : language === 'hi'
                    ? 'इस क्षेत्र में दर्ज समस्याएं (ऑनलाइन रिपोर्ट)'
                    : 'Active Problems Reported in Your Area (Live Feed)'}
                </h4>
                <button
                  onClick={() => setActiveView('map_view')}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
                >
                  <span>🗺️ View on GIS Map</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {areaComplaints.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 text-slate-700">
                        {item.referenceNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'IN_PROGRESS'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>

                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {item.title}
                    </h5>

                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/60">
                      <span>📍 {item.location.address}</span>
                      <span className="text-emerald-700 font-bold">
                        {item.department.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Reporting Options Bar */}
            <div className="p-4 rounded-2xl bg-linear-to-r from-emerald-900 to-teal-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
              <div>
                <h4 className="text-sm font-black flex items-center gap-1.5">
                  <span>🚨</span>
                  <span>
                    {language === 'te'
                      ? 'మీ ప్రాంతంలో సమస్యను చూశారా? వెంటనే రిపోర్ట్ చేయండి'
                      : language === 'hi'
                      ? 'अपने क्षेत्र की कोई नई समस्या देखी? तुरंत रिपोर्ट करें'
                      : 'Facing a problem in your area? Send an instant report'}
                  </span>
                </h4>
                <p className="text-xs text-emerald-200/80 mt-0.5">
                  {language === 'te'
                    ? 'ఆటోమేటిక్ లొకేషన్ ట్యాగింగ్ మరియు సంబంధిత శాఖకు నేరుగా బదిలీ చేయబడుతుంది'
                    : language === 'hi'
                    ? 'स्थान स्वतः टैग होगा और संबंधित विभाग को तुरंत फॉरवर्ड कर दिया जाएगा'
                    : `Pre-fills with ${userLocation.ward} coordinates and alerts responsible officers`}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setActiveView('civicsathi')}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>🛣️ Report Civic Issue</span>
                </button>
                <button
                  onClick={() => setActiveView('jalrakshak')}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>💧 Report Water Problem</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Mode Selector Tabs (Big Buttons, Voice, Chat) */}
      <div className="flex items-center justify-center">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 border border-slate-300/80 shadow-xs">
          <button
            onClick={() => setActiveMode('buttons')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeMode === 'buttons'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🔘 Simple Buttons Mode
          </button>
          <button
            onClick={() => {
              setActiveMode('voice');
              handleVoiceToggle();
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeMode === 'voice'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🎙️ Voice Mode
          </button>
          <button
            onClick={() => setActiveMode('chat')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeMode === 'chat'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💬 Chat Assistant
          </button>
        </div>
      </div>

      {/* Chat Mode Expanded Panel if active */}
      {activeMode === 'chat' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Janasetu Conversational Guide
            </h3>
            <span className="text-[11px] text-slate-500">Multilingual AI</span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2.5 p-1 text-sm">
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs sm:text-sm whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-xs'
                      : 'bg-slate-100 text-slate-800 rounded-tl-xs border border-slate-200'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.sender === 'assistant' && (
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={() => speakText(msg.text)}
                      className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1"
                    >
                      <Volume2 className="w-3 h-3" /> {t('readAloud')}
                    </button>
                    {msg.actionView && (
                      <button
                        onClick={() => setActiveView(msg.actionView)}
                        className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold hover:bg-emerald-200"
                      >
                        Open Service →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleChatSubmit} className="flex gap-2 pt-2 border-t">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder={
                language === 'te'
                  ? 'మీ సమస్య లేదా ప్రశ్నను టైప్ చేయండి...'
                  : language === 'hi'
                  ? 'अपनी समस्या या प्रश्न यहाँ लिखें...'
                  : 'Type your problem or question here...'
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm flex items-center gap-1.5 shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Main 6 Service Module Cards (Simple Big Button Mode) */}
      <div className="space-y-2">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center justify-between">
          <span>{language === 'te' ? 'మీకు ఏ సహాయం కావాలి?' : language === 'hi' ? 'आपको क्या सहायता चाहिए?' : 'What do you need help with?'}</span>
          <span className="text-xs text-slate-500 font-normal hidden sm:inline">
            Tap any service to open
          </span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* 1. CivicSathi */}
          <button
            onClick={() => setActiveView('civicsathi')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-emerald-50/50 border-2 border-slate-200 hover:border-emerald-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            aria-label={`${t('reportProblem')}: ${t('reportProblemDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                🛣️
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {t('reportProblem')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('reportProblemDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>CivicSathi</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 2. JalRakshak */}
          <button
            onClick={() => setActiveView('jalrakshak')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-cyan-50/50 border-2 border-slate-200 hover:border-cyan-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
            aria-label={`${t('waterProblems')}: ${t('waterProblemsDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                💧
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-cyan-700 transition-colors">
                  {t('waterProblems')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('waterProblemsDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-cyan-700">
              <span>JalRakshak</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 3. RythuMitra */}
          <button
            onClick={() => setActiveView('rythumitra')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-green-50/50 border-2 border-slate-200 hover:border-green-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-green-500"
            aria-label={`${t('farmerHelp')}: ${t('farmerHelpDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                🌾
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-green-700 transition-colors">
                  {t('farmerHelp')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('farmerHelpDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-green-700">
              <span>RythuMitra</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 4. HealthReach */}
          <button
            onClick={() => setActiveView('healthreach')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-rose-50/50 border-2 border-slate-200 hover:border-rose-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            aria-label={`${t('findHealthcare')}: ${t('findHealthcareDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                🏥
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-rose-700 transition-colors">
                  {t('findHealthcare')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('findHealthcareDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-rose-700">
              <span>HealthReach</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 5. DisasterShield */}
          <button
            onClick={() => setActiveView('disastershield')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-red-50/50 border-2 border-slate-200 hover:border-red-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-red-500"
            aria-label={`${t('emergencyHelp')}: ${t('emergencyHelpDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                🚨
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-red-700 transition-colors">
                  {t('emergencyHelp')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('emergencyHelpDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-red-700">
              <span>DisasterShield</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* 6. Janaseva Voice */}
          <button
            onClick={() => setActiveView('janaseva_voice')}
            className="group p-4 sm:p-5 rounded-2xl bg-white hover:bg-indigo-50/50 border-2 border-slate-200 hover:border-indigo-500 text-left transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            aria-label={`${t('governmentServices')}: ${t('governmentServicesDesc')}`}
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold text-2xl group-hover:scale-105 transition-transform">
                🏛️
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-indigo-700 transition-colors">
                  {t('governmentServices')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                  {t('governmentServicesDesc')}
                </p>
              </div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-700">
              <span>Janaseva Voice</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </div>

      {/* My Requests Track Widget */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-base">
              {t('myRequests')}
            </h3>
          </div>
          <button
            onClick={() => setActiveView('my_requests')}
            className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
          >
            {t('trackComplaints')} →
          </button>
        </div>

        {recentUserComplaints.length > 0 ? (
          <div className="space-y-2">
            {recentUserComplaints.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveView('my_requests')}
                className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer flex items-center justify-between gap-3 transition-colors"
              >
                <div className="space-y-0.5 truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-slate-800">
                      {item.referenceNumber}
                    </span>
                    <TrustBadge status={item.trustStatus} compact />
                  </div>
                  <p className="text-xs font-medium text-slate-600 truncate">
                    {item.title}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                      item.status === 'RESOLVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'IN_PROGRESS'
                        ? 'bg-blue-100 text-blue-800'
                        : item.status === 'ESCALATED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {t(
                      item.status === 'IN_PROGRESS'
                        ? 'inProgress'
                        : item.status === 'RESOLVED'
                        ? 'resolved'
                        : item.status === 'ASSIGNED'
                        ? 'assigned'
                        : item.status === 'ESCALATED'
                        ? 'escalated'
                        : 'submitted'
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            No complaints submitted yet. Use "Report a problem" to report issues in your locality.
          </p>
        )}
      </div>

      {/* Citizen Public Tools Suite Banner */}
      <div className="bg-linear-to-r from-emerald-800 via-teal-800 to-cyan-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-2xl">
            🛠️
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <h4 className="font-bold text-base text-white">
                {language === 'te' ? 'పౌర సాధనాలు & కాలిక్యులేటర్లు' : language === 'hi' ? 'नागरिक टूल्स एवं कैलकुलेटर' : 'Civic & Public Tools Suite'}
              </h4>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-400 text-slate-900">
                New
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-0.5">
              PDS Ration quota, fertilizer dose calculator, doorstep water sample test booking, and hospital OPD tokens.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveView('tools')}
          className="w-full sm:w-auto px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded-xl font-bold text-xs sm:text-sm shrink-0 shadow-sm"
        >
          Open Public Tools →
        </button>
      </div>

      {/* Interactive Public Problem Map Shortcut */}
      <div className="bg-linear-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <Map className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <h4 className="font-bold text-base text-white">
              {t('mapView')}
            </h4>
            <p className="text-xs text-blue-200 mt-0.5">
              Explore geotagged potholes, water pipelines, hospitals and relief camps on GIS map.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveView('map_view')}
          className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-900 rounded-xl font-bold text-xs sm:text-sm shrink-0 shadow-sm"
        >
          Open GIS Problem Map
        </button>
      </div>
    </div>
  );
};
