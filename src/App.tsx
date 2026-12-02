import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { CitizenHome } from './components/CitizenHome';
import { CivicSathiView } from './components/CivicSathiView';
import { JalRakshakView } from './components/JalRakshakView';
import { RythuMitraView } from './components/RythuMitraView';
import { HealthReachView } from './components/HealthReachView';
import { DisasterShieldView } from './components/DisasterShieldView';
import { JanasevaVoiceView } from './components/JanasevaVoiceView';
import { MyRequestsView } from './components/MyRequestsView';
import { MapView } from './components/MapView';
import { CivicToolsView } from './components/CivicToolsView';
import { GovernmentPortal } from './components/GovernmentPortal';
import { LocationSelectModal } from './components/LocationSelectModal';
import {
  Home,
  AlertCircle,
  FileText,
  Map,
  Building2,
  CheckCircle,
  Info,
  PhoneCall,
} from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    activeView,
    setActiveView,
    activeToast,
    isLocationModalOpen,
    setIsLocationModalOpen,
  } = useApp();

  const isGovView = activeView.startsWith('gov_');

  return (
    <div className="min-h-screen flex flex-col pb-16 sm:pb-0">
      <Header />

      {/* Mandatory First-Open Location Detail Modal */}
      <LocationSelectModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      {/* Floating Global Toast Notification */}
      {activeToast && (
        <div className="fixed top-18 right-4 z-50 max-w-md animate-in fade-in slide-in-from-top-4 duration-300">
          <div
            className={`p-3.5 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold ${
              activeToast.type === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : activeToast.type === 'warning'
                ? 'bg-amber-900 text-white border-amber-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {activeToast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : activeToast.type === 'warning' ? (
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span className="flex-1">{activeToast.message}</span>
          </div>
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === 'home' && <CitizenHome />}
        {activeView === 'civicsathi' && <CivicSathiView />}
        {activeView === 'jalrakshak' && <JalRakshakView />}
        {activeView === 'rythumitra' && <RythuMitraView />}
        {activeView === 'healthreach' && <HealthReachView />}
        {activeView === 'disastershield' && <DisasterShieldView />}
        {activeView === 'janaseva_voice' && <JanasevaVoiceView />}
        {activeView === 'my_requests' && <MyRequestsView />}
        {activeView === 'map_view' && <MapView />}
        {activeView === 'tools' && <CivicToolsView />}
        {isGovView && <GovernmentPortal />}
      </main>

      {/* Citizen Mobile Bottom Navigation Bar */}
      {!isGovView && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-30 sm:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-2 py-1 flex items-center justify-around"
          aria-label="Mobile Navigation"
        >
          <button
            onClick={() => setActiveView('home')}
            className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
              activeView === 'home' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          <button
            onClick={() => setActiveView('civicsathi')}
            className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
              activeView === 'civicsathi' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Report</span>
          </button>

          <button
            onClick={() => setActiveView('tools')}
            className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
              activeView === 'tools' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <span className="text-sm">🛠️</span>
            <span>Tools</span>
          </button>

          <button
            onClick={() => setActiveView('my_requests')}
            className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
              activeView === 'my_requests' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Requests</span>
          </button>

          <button
            onClick={() => setActiveView('map_view')}
            className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
              activeView === 'map_view' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Map</span>
          </button>

          <button
            onClick={() => setActiveView('gov_overview')}
            className="flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold text-indigo-700"
          >
            <Building2 className="w-4 h-4" />
            <span>Officer</span>
          </button>
        </nav>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-slate-500 text-xs text-center space-y-2">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <span>జ JANASETU AI</span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-sm">
              GovTech India
            </span>
          </div>

          <p className="text-[11px] text-slate-500">
            Built for citizens across India in Telugu (తెలుగు), Hindi (हिंदी), and English. WCAG 2.2 AA compliant.
          </p>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => setActiveView('gov_overview')}
              className="text-indigo-700 font-bold hover:underline"
            >
              Government Portal
            </button>
            <button
              onClick={() => setActiveView('janaseva_voice')}
              className="hover:underline font-medium"
            >
              Janaseva Voice
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
