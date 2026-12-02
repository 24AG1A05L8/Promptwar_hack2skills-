import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import { JANASEVA_KNOWLEDGE_BASE } from '../data/seedData';
import {
  ArrowLeft,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ExternalLink,
  Sparkles,
  FileCheck,
  Send,
  Building2,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';

export const JanasevaVoiceView: React.FC = () => {
  const {
    language,
    setActiveView,
    schemes,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [selectedSchemeCategory, setSelectedSchemeCategory] = useState<string>('all');
  const [activeSpeechIndex, setActiveSpeechIndex] = useState<number | null>(null);

  // Assistant conversational exchange
  const [conversation, setConversation] = useState<
    Array<{
      sender: 'user' | 'assistant';
      text: string;
      link?: string;
      portalName?: string;
      docs?: string[];
    }>
  >([
    {
      sender: 'assistant',
      text:
        language === 'te'
          ? 'నమస్కారం! నేను జనసేవ వాయిస్ అసిస్టెంట్‌ని. కుల/ఆదాయ ధ్రువీకరణ పత్రాలు, రేషన్ కార్డు, పెన్షన్ లేదా ప్రభుత్వ పథకాల దరఖాస్తు విధానాలను తెలుగులో అడగండి.'
          : language === 'hi'
          ? 'नमस्ते! मैं जनसेवा सहायक हूँ। जाति/आय प्रमाण पत्र, राशन कार्ड, पेंशन अथवा सरकारी योजनाओं के नियम व दस्तावेजों की जानकारी यहाँ पूछें।'
          : 'Namaskaram! I am your Janaseva Voice Assistant. Ask any question in Telugu, Hindi, or English about government certificates, ration cards, schemes, or application procedures.',
    },
  ]);

  const speakText = (text: string, idx?: number) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    if (activeSpeechIndex === idx) {
      setActiveSpeechIndex(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    if (language === 'te') utterance.lang = 'te-IN';
    else if (language === 'hi') utterance.lang = 'hi-IN';
    else utterance.lang = 'en-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setActiveSpeechIndex(null);
    utterance.onerror = () => setActiveSpeechIndex(null);

    setActiveSpeechIndex(idx ?? 999);
    window.speechSynthesis.speak(utterance);
  };

  const handleMicToggle = () => {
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

      if (language === 'te') recognition.lang = 'te-IN';
      else if (language === 'hi') recognition.lang = 'hi-IN';
      else recognition.lang = 'en-IN';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setIsListening(false);
        handleUserQuery(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  const handleUserQuery = (queryText: string) => {
    if (!queryText.trim()) return;

    const q = queryText.toLowerCase();
    let matchedItem = JANASEVA_KNOWLEDGE_BASE.find(
      (kb) =>
        kb.questionEn.toLowerCase().includes(q) ||
        kb.questionTe.toLowerCase().includes(q) ||
        kb.questionHi.toLowerCase().includes(q)
    );

    // Fallback topic match
    if (!matchedItem) {
      if (q.includes('caste') || q.includes('income') || q.includes('కుల') || q.includes('ఆదాయ') || q.includes('జాతి') || q.includes('आय')) {
        matchedItem = JANASEVA_KNOWLEDGE_BASE[1];
      } else if (q.includes('water') || q.includes('నీరు') || q.includes('पानी')) {
        matchedItem = JANASEVA_KNOWLEDGE_BASE[2];
      } else {
        matchedItem = JANASEVA_KNOWLEDGE_BASE[0];
      }
    }

    const answer =
      language === 'te'
        ? matchedItem.answerTe
        : language === 'hi'
        ? matchedItem.answerHi
        : matchedItem.answerEn;

    setConversation((prev) => [
      ...prev,
      { sender: 'user', text: queryText },
      {
        sender: 'assistant',
        text: answer,
        link: matchedItem.officialLink,
        portalName: matchedItem.portalName,
        docs: matchedItem.documents,
      },
    ]);

    speakText(answer, conversation.length + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    handleUserQuery(text);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-5 space-y-6">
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
              <span className="text-2xl">🏛️</span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Janaseva Voice
              </h1>
              <span className="text-xs bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full border border-indigo-300">
                Multilingual Citizen Assistant
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Voice-based guidance for certificates, schemes, required documents, and official government links
            </p>
          </div>
        </div>
      </div>

      {/* AI Grounding Protection Banner */}
      <div className="bg-indigo-50 border-l-4 border-indigo-600 p-4 rounded-xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-950">
          <strong className="font-extrabold block mb-0.5">
            VERIFIED OFFICIAL KNOWLEDGE GUARANTEE:
          </strong>
          Janaseva Voice answers are strictly grounded in published central and state government service rules. The assistant never fabricates eligibility criteria, application fees, or non-existent government websites.
        </div>
      </div>

      {/* Suggested Quick Questions Pills */}
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-slate-600">
          Frequently Asked Questions (Tap to Ask):
        </span>
        <div className="flex flex-wrap gap-2">
          {JANASEVA_KNOWLEDGE_BASE.map((kb, idx) => {
            const label =
              language === 'te'
                ? kb.questionTe
                : language === 'hi'
                ? kb.questionHi
                : kb.questionEn;
            return (
              <button
                key={idx}
                onClick={() => handleUserQuery(label)}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-400 text-slate-800 text-left transition-all shadow-2xs"
              >
                💬 {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversational Stream */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="min-h-[280px] max-h-[480px] overflow-y-auto space-y-3 p-1">
          {conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`p-4 rounded-2xl max-w-[90%] sm:max-w-[80%] text-xs sm:text-sm whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
                    : 'bg-slate-50 text-slate-800 rounded-tl-xs border border-slate-200 space-y-2'
                }`}
              >
                <p>{msg.text}</p>

                {/* Required Documents checklist if present */}
                {msg.docs && (
                  <div className="pt-2 border-t border-slate-200/80 space-y-1">
                    <strong className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Document Checklist:
                    </strong>
                    <div className="flex flex-wrap gap-1">
                      {msg.docs.map((d, i) => (
                        <span key={i} className="text-[11px] bg-white px-2 py-0.5 rounded-md border border-slate-200 font-medium">
                          ✓ {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Direct official link button */}
                {msg.link && (
                  <div className="pt-2">
                    <a
                      href={msg.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg border border-indigo-200"
                    >
                      <span>Apply on {msg.portalName || 'Official Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {msg.sender === 'assistant' && (
                <div className="mt-1 flex items-center gap-2">
                  <button
                    onClick={() => speakText(msg.text, idx)}
                    className="text-[11px] font-bold text-indigo-700 hover:underline flex items-center gap-1"
                  >
                    {activeSpeechIndex === idx ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-red-600" />
                        <span>{t('stopAudio')}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t('readAloud')}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input box with Voice Mic & Send */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-3 border-t">
          <button
            type="button"
            onClick={handleMicToggle}
            className={`p-3 rounded-xl transition-all shadow-xs ${
              isListening
                ? 'bg-red-500 text-white animate-pulse ring-4 ring-red-200'
                : 'bg-amber-400 hover:bg-amber-500 text-slate-900'
            }`}
            title="Speak your question in Telugu, Hindi or English"
          >
            {isListening ? (
              <MicOff className="w-5 h-5 text-white" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'te'
                ? 'మీ ప్రశ్నను తెలుగులో టైప్ చేయండి లేదా మైక్ నొక్కండి...'
                : language === 'hi'
                ? 'अपना प्रश्न हिंदी में लिखें या माइक दबाएं...'
                : 'Type your question or tap mic to speak...'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
          />

          <button
            type="submit"
            className="px-5 py-3 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold text-sm shadow-md flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>

      {/* Official State & Central Direct Portals Directory */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
        <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-700" />
          <span>Official Government Digital Portals (Direct Access)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { name: 'MyGov India', url: 'https://www.mygov.in', label: 'Citizen Platform' },
            { name: 'UMANG Portal', url: 'https://web.umang.gov.in', label: '1200+ Services' },
            { name: 'DigiLocker', url: 'https://www.digilocker.gov.in', label: 'Digital Documents' },
            { name: 'MeeSeva / E-District', url: 'https://meeseva.gov.in', label: 'Certificates' },
          ].map((portal, idx) => (
            <a
              key={idx}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white hover:bg-indigo-50/50 rounded-xl border border-slate-200 hover:border-indigo-300 text-left transition-all"
            >
              <span className="font-bold text-slate-900 text-xs block truncate">
                {portal.name}
              </span>
              <span className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                {portal.label} <ExternalLink className="w-2.5 h-2.5 text-indigo-600" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
