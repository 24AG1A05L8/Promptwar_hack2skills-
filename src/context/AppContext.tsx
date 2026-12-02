import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Language,
  UserRole,
  CivicComplaint,
  WaterReport,
  WaterSupplySchedule,
  WaterQualityTest,
  WaterIoTSensor,
  MandiPrice,
  GovernmentScheme,
  HealthFacility,
  MedicineStock,
  EmergencyAlert,
  EmergencyShelter,
  AuditLogEntry,
  OfflineDraft,
  ComplaintStatus,
  UserLocation,
} from '../types';
import {
  INITIAL_COMPLAINTS,
  INITIAL_WATER_REPORTS,
  INITIAL_WATER_SCHEDULES,
  INITIAL_WATER_QUALITY_TESTS,
  INITIAL_WATER_SENSORS,
  INITIAL_MANDI_PRICES,
  INITIAL_GOVERNMENT_SCHEMES,
  INITIAL_HEALTH_FACILITIES,
  INITIAL_MEDICINE_STOCKS,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_SHELTERS,
  INITIAL_AUDIT_LOGS,
  PRESET_REGIONS,
} from '../data/seedData';
import { generateReferenceNumber, classifyComplaintCategory, checkEscalation } from '../utils/civicLogic';

export type ViewType =
  | 'home'
  | 'civicsathi'
  | 'jalrakshak'
  | 'rythumitra'
  | 'healthreach'
  | 'disastershield'
  | 'janaseva_voice'
  | 'my_requests'
  | 'map_view'
  | 'tools'
  | 'gov_overview'
  | 'gov_complaints'
  | 'gov_water_iot'
  | 'gov_agriculture'
  | 'gov_health'
  | 'gov_disasters'
  | 'gov_audit';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  fontSize: 'normal' | 'large' | 'xlarge';
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  isOnline: boolean;

  // Location details & area discovery
  userLocation: UserLocation;
  setUserLocation: (loc: UserLocation) => void;
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (open: boolean) => void;
  detectGPSLocation: () => Promise<boolean>;

  // Data
  complaints: CivicComplaint[];
  waterReports: WaterReport[];
  waterSchedules: WaterSupplySchedule[];
  waterQualityTests: WaterQualityTest[];
  waterSensors: WaterIoTSensor[];
  mandiPrices: MandiPrice[];
  schemes: GovernmentScheme[];
  healthFacilities: HealthFacility[];
  medicineStocks: MedicineStock[];
  emergencyAlerts: EmergencyAlert[];
  shelters: EmergencyShelter[];
  auditLogs: AuditLogEntry[];
  offlineDrafts: OfflineDraft[];

  // Toast / notification
  activeToast: { message: string; type: 'success' | 'info' | 'warning' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;

  // Actions
  createComplaint: (data: Partial<CivicComplaint>) => CivicComplaint;
  updateComplaintStatus: (
    complaintId: string,
    newStatus: ComplaintStatus,
    comment: string,
    evidencePhoto?: string,
    officerName?: string
  ) => void;
  createWaterReport: (data: Partial<WaterReport>) => WaterReport;
  submitCitizenFeedback: (
    complaintId: string,
    rating: number,
    comment: string
  ) => void;
  deleteComplaint: (id: string) => void;
  saveOfflineDraft: (module: 'civic' | 'water', payload: any) => void;
  syncOfflineDrafts: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const BROADCAST_CHANNEL_NAME = 'janasetu_sync_channel';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Language preference
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('janasetu_lang');
    return (saved as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('janasetu_lang', lang);
  };

  // Role
  const [userRole, setUserRole] = useState<UserRole>('citizen');

  // Navigation
  const [activeView, setActiveView] = useState<ViewType>('home');

  // Accessibility
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    return localStorage.getItem('janasetu_contrast') === 'true';
  });

  const [fontSize, setFontSizeState] = useState<'normal' | 'large' | 'xlarge'>(() => {
    const saved = localStorage.getItem('janasetu_fontsize');
    return (saved as 'normal' | 'large' | 'xlarge') || 'normal';
  });

  const setFontSize = (size: 'normal' | 'large' | 'xlarge') => {
    setFontSizeState(size);
    localStorage.setItem('janasetu_fontsize', size);
  };

  // Location detail state (Default to Ward 14 Guntur or saved location)
  const [userLocation, setUserLocationState] = useState<UserLocation>(() => {
    const saved = localStorage.getItem('janasetu_user_location');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return {
      ward: 'Ward 14 (Market Yard)',
      locality: 'Main Market Road & Old Post Office',
      mandal: 'Guntur Urban',
      district: 'Guntur',
      state: 'Andhra Pradesh',
      pincode: '522001',
      lat: 16.3067,
      lng: 80.4365,
      source: 'DEFAULT',
      detectedAt: new Date().toISOString(),
    };
  });

  const setUserLocation = (loc: UserLocation) => {
    setUserLocationState(loc);
    localStorage.setItem('janasetu_user_location', JSON.stringify(loc));
    showToast(`Location set to ${loc.ward}, ${loc.mandal}`, 'success');
  };

  // Location modal: Opens on first visit if not explicitly selected or when user clicks Change Location
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(() => {
    const hasChosen = localStorage.getItem('janasetu_location_chosen');
    return !hasChosen; // Open first upon opening the app
  });

  const detectGPSLocation = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            // Match with nearest preset region or reverse geocode
            let matched = PRESET_REGIONS[0];
            let minDistance = 999999;
            for (const r of PRESET_REGIONS) {
              const d = Math.hypot(r.lat - lat, r.lng - lng);
              if (d < minDistance) {
                minDistance = d;
                matched = r;
              }
            }

            const detected: UserLocation = {
              ward: matched.ward,
              locality: matched.locality,
              mandal: matched.mandal,
              district: matched.district,
              state: matched.state,
              pincode: matched.pincode,
              lat: lat,
              lng: lng,
              source: 'GPS',
              detectedAt: new Date().toISOString(),
            };
            setUserLocation(detected);
            localStorage.setItem('janasetu_location_chosen', 'true');
            setIsLocationModalOpen(false);
            showToast(`GPS Location detected: ${detected.ward}`, 'success');
            resolve(true);
          },
          (err) => {
            console.warn('Geolocation error or dismissed:', err);
            resolve(false);
          },
          { timeout: 7000, enableHighAccuracy: true }
        );
      } else {
        resolve(false);
      }
    });
  };

  // Connectivity
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Internet connection restored. Synchronizing pending drafts...', 'info');
      syncOfflineDrafts();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Offline Mode: Complaints will be saved as local drafts.', 'warning');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Data states with localStorage sync
  const [complaints, setComplaints] = useState<CivicComplaint[]>(() => {
    const saved = localStorage.getItem('janasetu_complaints');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_COMPLAINTS;
      }
    }
    return INITIAL_COMPLAINTS;
  });

  const [waterReports, setWaterReports] = useState<WaterReport[]>(() => {
    const saved = localStorage.getItem('janasetu_water_reports');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_WATER_REPORTS;
      }
    }
    return INITIAL_WATER_REPORTS;
  });

  const [waterSchedules] = useState<WaterSupplySchedule[]>(INITIAL_WATER_SCHEDULES);
  const [waterQualityTests] = useState<WaterQualityTest[]>(INITIAL_WATER_QUALITY_TESTS);
  const [waterSensors, setWaterSensors] = useState<WaterIoTSensor[]>(INITIAL_WATER_SENSORS);
  const [mandiPrices] = useState<MandiPrice[]>(INITIAL_MANDI_PRICES);
  const [schemes] = useState<GovernmentScheme[]>(INITIAL_GOVERNMENT_SCHEMES);
  const [healthFacilities] = useState<HealthFacility[]>(INITIAL_HEALTH_FACILITIES);
  const [medicineStocks] = useState<MedicineStock[]>(INITIAL_MEDICINE_STOCKS);
  const [emergencyAlerts] = useState<EmergencyAlert[]>(INITIAL_EMERGENCY_ALERTS);
  const [shelters] = useState<EmergencyShelter[]>(INITIAL_SHELTERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [offlineDrafts, setOfflineDrafts] = useState<OfflineDraft[]>([]);

  // Toast
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'info') => {
    setActiveToast({ message, type });
    setTimeout(() => {
      setActiveToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  // Broadcast channel for multi-tab live sync
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        channel.onmessage = (event) => {
          const { type, payload } = event.data || {};
          if (type === 'SYNC_COMPLAINTS') {
            setComplaints(payload);
          } else if (type === 'SYNC_WATER_REPORTS') {
            setWaterReports(payload);
          } else if (type === 'NOTIFY_USER') {
            showToast(payload.message, payload.type);
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported', e);
    }
    return () => {
      channel?.close();
    };
  }, []);

  // Broadcast helper
  const broadcastSync = (type: string, payload: any) => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        channel.postMessage({ type, payload });
        channel.close();
      }
    } catch (e) {
      // ignore
    }
  };

  // Periodic sensor telemetry pulse
  useEffect(() => {
    const interval = setInterval(() => {
      setWaterSensors((prev) =>
        prev.map((s) => {
          if (s.type === 'PRESSURE') {
            const delta = (Math.random() - 0.5) * 0.1;
            const newVal = Math.max(0.6, Math.min(3.2, Number((s.currentValue + delta).toFixed(2))));
            return {
              ...s,
              currentValue: newVal,
              alertStatus: newVal < 1.0 ? 'WARNING' : 'OK',
              lastSync: 'Live (just now)',
            };
          }
          if (s.type === 'FLOW') {
            const delta = Math.floor((Math.random() - 0.5) * 30);
            return {
              ...s,
              currentValue: Math.max(1100, Math.min(1700, s.currentValue + delta)),
              lastSync: 'Live (just now)',
            };
          }
          return s;
        })
      );
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  // Save complaints to localStorage
  useEffect(() => {
    localStorage.setItem('janasetu_complaints', JSON.stringify(complaints));
  }, [complaints]);

  // Save water reports
  useEffect(() => {
    localStorage.setItem('janasetu_water_reports', JSON.stringify(waterReports));
  }, [waterReports]);

  // SLA Escalation auto-check
  useEffect(() => {
    const interval = setInterval(() => {
      setComplaints((prev) =>
        prev.map((c) => {
          const shouldEscalate = checkEscalation(c.createdAt, c.status, 48);
          if (shouldEscalate && !c.isEscalated) {
            return {
              ...c,
              isEscalated: true,
              status: 'ESCALATED',
              updates: [
                ...c.updates,
                {
                  id: `u-esc-${Date.now()}`,
                  updatedBy: 'SLA Auto-Monitor',
                  role: 'system',
                  previousStatus: c.status,
                  newStatus: 'ESCALATED',
                  comment: '48-hour SLA deadline breached. Auto-escalated to District Grievance Officer.',
                  timestamp: new Date().toISOString(),
                },
              ],
            };
          }
          return c;
        })
      );
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Create complaint
  const createComplaint = (data: Partial<CivicComplaint>): CivicComplaint => {
    const classification = classifyComplaintCategory(
      `${data.title || ''} ${data.description || ''}`
    );

    const ref = generateReferenceNumber('CIV');
    const newComplaint: CivicComplaint = {
      id: `c-${Date.now()}`,
      referenceNumber: ref,
      citizenName: data.citizenName || 'Verified Citizen',
      citizenPhone: data.citizenPhone || '+91 98480 00000',
      category: data.category || classification.category,
      department: data.department || classification.department,
      title: data.title || 'Civic Infrastructure Complaint',
      description: data.description || '',
      location: data.location || {
        address: 'Ward Secretariat Area',
        district: 'Guntur',
        state: 'Andhra Pradesh',
        pincode: '522001',
        lat: 16.3067,
        lng: 80.4365,
      },
      priority: data.priority || 'medium',
      status: 'SUBMITTED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      media: data.media || [],
      updates: [
        {
          id: `u-init-${Date.now()}`,
          updatedBy: 'AI Auto-Triage',
          role: 'system',
          previousStatus: 'SUBMITTED',
          newStatus: 'SUBMITTED',
          comment: `Registered ticket #${ref}. AI classified category as [${classification.category.toUpperCase()}] with ${Math.round(classification.confidence * 100)}% confidence and routed to ${classification.department}.`,
          timestamp: new Date().toISOString(),
        },
      ],
      isEscalated: false,
      trustStatus: 'REPORTED',
    };

    const updatedList = [newComplaint, ...complaints];
    setComplaints(updatedList);
    broadcastSync('SYNC_COMPLAINTS', updatedList);

    // Add audit log
    const audit: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'citizen',
      userName: newComplaint.citizenName,
      action: 'COMPLAINT_CREATED',
      resourceId: newComplaint.referenceNumber,
      details: `Citizen submitted complaint: "${newComplaint.title}". Auto-routed to ${newComplaint.department}.`,
      ipAddress: '103.24.11.89 (Citizen Portal)',
      verificationHash: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Complaint registered successfully! Reference ID: ${ref}`, 'success');
    return newComplaint;
  };

  // Update complaint status (Officer / Admin workflow)
  const updateComplaintStatus = (
    complaintId: string,
    newStatus: ComplaintStatus,
    comment: string,
    evidencePhoto?: string,
    officerName = 'Authorized Officer'
  ) => {
    let updatedRef = '';
    const updatedList = complaints.map((c) => {
      if (c.id === complaintId || c.referenceNumber === complaintId) {
        updatedRef = c.referenceNumber;
        const newUpdates = [
          ...c.updates,
          {
            id: `u-${Date.now()}`,
            updatedBy: officerName,
            role: 'officer',
            previousStatus: c.status,
            newStatus,
            comment,
            timestamp: new Date().toISOString(),
            evidencePhoto,
          },
        ];
        return {
          ...c,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          resolvedAt: newStatus === 'RESOLVED' ? new Date().toISOString() : c.resolvedAt,
          updates: newUpdates,
          trustStatus: newStatus === 'RESOLVED' ? ('VERIFIED' as const) : c.trustStatus,
        };
      }
      return c;
    });

    setComplaints(updatedList);
    broadcastSync('SYNC_COMPLAINTS', updatedList);
    broadcastSync('NOTIFY_USER', {
      message: `Ticket ${updatedRef} status updated to ${newStatus} by ${officerName}`,
      type: 'info',
    });

    // Add audit log
    const audit: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRole: 'officer',
      userName: officerName,
      action: 'STATUS_UPDATE',
      resourceId: updatedRef,
      details: `Status shifted to ${newStatus}. Note: "${comment}". Evidence photo: ${evidencePhoto ? 'Yes' : 'No'}`,
      ipAddress: '10.42.19.12 (Govt Secure Intranet)',
      verificationHash: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Complaint ${updatedRef} updated to ${newStatus}`, 'success');
  };

  // Submit water report
  const createWaterReport = (data: Partial<WaterReport>): WaterReport => {
    const ref = generateReferenceNumber('WTR');
    const newReport: WaterReport = {
      id: `wr-${Date.now()}`,
      referenceNumber: ref,
      type: data.type || 'leakage',
      location: data.location || 'Local Pipeline',
      district: data.district || 'Guntur',
      reportedAt: new Date().toISOString(),
      status: 'REPORTED',
      severity: data.severity || 'medium',
      description: data.description || 'Water issue reported by citizen',
      photoUrl: data.photoUrl,
      trustStatus: 'REPORTED',
    };

    const updated = [newReport, ...waterReports];
    setWaterReports(updated);
    broadcastSync('SYNC_WATER_REPORTS', updated);

    showToast(`Water issue registered! Reference: ${ref}. Inspection team alerted.`, 'success');
    return newReport;
  };

  // Citizen confirms resolution
  const submitCitizenFeedback = (
    complaintId: string,
    rating: number,
    comment: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId || c.referenceNumber === complaintId) {
          return {
            ...c,
            feedback: {
              rating,
              confirmedResolved: rating >= 3,
              comment,
              submittedAt: new Date().toISOString(),
            },
          };
        }
        return c;
      })
    );
    showToast('Thank you for verifying resolution. Your feedback is recorded!', 'success');
  };

  // Delete complaint (Admin only)
  const deleteComplaint = (id: string) => {
    setComplaints((prev) => prev.filter((c) => c.id !== id && c.referenceNumber !== id));
    showToast('Complaint removed from active registry', 'info');
  };

  // Offline Draft support
  const saveOfflineDraft = (module: 'civic' | 'water', payload: any) => {
    const draft: OfflineDraft = {
      id: `draft-${Date.now()}`,
      module,
      payload,
      savedAt: new Date().toISOString(),
      retryAttempts: 0,
      status: 'PENDING_SYNC',
    };
    setOfflineDrafts((prev) => [draft, ...prev]);
    showToast('No active internet connection. Draft saved securely on device.', 'warning');
  };

  const syncOfflineDrafts = () => {
    if (offlineDrafts.length === 0) return;
    offlineDrafts.forEach((draft) => {
      if (draft.module === 'civic') {
        createComplaint(draft.payload);
      } else if (draft.module === 'water') {
        createWaterReport(draft.payload);
      }
    });
    setOfflineDrafts([]);
    showToast('All offline drafts synchronized successfully!', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        userRole,
        setUserRole,
        activeView,
        setActiveView,
        highContrast,
        setHighContrast,
        fontSize,
        setFontSize,
        isOnline,
        userLocation,
        setUserLocation,
        isLocationModalOpen,
        setIsLocationModalOpen,
        detectGPSLocation,
        complaints,
        waterReports,
        waterSchedules,
        waterQualityTests,
        waterSensors,
        mandiPrices,
        schemes,
        healthFacilities,
        medicineStocks,
        emergencyAlerts,
        shelters,
        auditLogs,
        offlineDrafts,
        activeToast,
        showToast,
        createComplaint,
        updateComplaintStatus,
        createWaterReport,
        submitCitizenFeedback,
        deleteComplaint,
        saveOfflineDraft,
        syncOfflineDrafts,
      }}
    >
      <div
        className={`min-h-screen transition-colors ${
          highContrast ? 'bg-black text-amber-300 font-bold' : 'bg-slate-50 text-slate-900'
        } ${
          fontSize === 'large'
            ? 'text-lg leading-relaxed'
            : fontSize === 'xlarge'
            ? 'text-xl leading-loose'
            : 'text-base'
        }`}
      >
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
