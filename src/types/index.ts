export type Language = 'te' | 'hi' | 'en';

export type UserRole = 
  | 'citizen' 
  | 'officer' 
  | 'dept_admin' 
  | 'district_collector' 
  | 'super_admin';

export type DataTrustStatus = 
  | 'LIVE' 
  | 'REPORTED' 
  | 'VERIFIED' 
  | 'DEMO' 
  | 'STALE' 
  | 'UNAVAILABLE';

export type ComplaintCategory = 
  | 'roads' 
  | 'water' 
  | 'drainage' 
  | 'electricity' 
  | 'garbage' 
  | 'streetlights' 
  | 'public_buildings' 
  | 'sanitation' 
  | 'healthcare' 
  | 'other';

export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent';

export type ComplaintStatus = 
  | 'SUBMITTED' 
  | 'VERIFIED' 
  | 'ASSIGNED' 
  | 'IN_PROGRESS' 
  | 'RESOLVED' 
  | 'REJECTED' 
  | 'ESCALATED';

export interface ComplaintMedia {
  id: string;
  url: string;
  type: 'photo' | 'audio' | 'video';
  uploadedAt: string;
  caption?: string;
}

export interface ComplaintUpdate {
  id: string;
  updatedBy: string;
  role: string;
  previousStatus: ComplaintStatus;
  newStatus: ComplaintStatus;
  comment: string;
  timestamp: string;
  evidencePhoto?: string;
}

export interface CitizenFeedback {
  rating: number; // 1-5
  confirmedResolved: boolean;
  comment: string;
  submittedAt: string;
}

export interface CivicComplaint {
  id: string;
  referenceNumber: string; // e.g. JS-CIV-2026-8819
  citizenName: string;
  citizenPhone: string;
  category: ComplaintCategory;
  department: string;
  title: string;
  description: string;
  location: {
    address: string;
    mandal?: string;
    district: string;
    state: string;
    pincode: string;
    lat: number;
    lng: number;
  };
  priority: ComplaintPriority;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  assignedOfficer?: {
    id: string;
    name: string;
    designation: string;
    phone: string;
    department: string;
  };
  media: ComplaintMedia[];
  updates: ComplaintUpdate[];
  feedback?: CitizenFeedback;
  possibleDuplicates?: { id: string; referenceNumber: string; similarity: number }[];
  isEscalated?: boolean;
  trustStatus: DataTrustStatus;
}

export interface WaterReport {
  id: string;
  referenceNumber: string;
  type: 'leakage' | 'irregular_supply' | 'contamination' | 'low_pressure';
  location: string;
  district: string;
  reportedAt: string;
  status: 'REPORTED' | 'INVESTIGATING' | 'REPAIR_SCHEDULED' | 'RESOLVED';
  severity: 'low' | 'medium' | 'high';
  description: string;
  photoUrl?: string;
  trustStatus: DataTrustStatus;
}

export interface WaterSupplySchedule {
  id: string;
  locality: string;
  ward: string;
  morningSlot: string;
  eveningSlot: string;
  status: 'NORMAL' | 'DELAYED' | 'MAINTENANCE' | 'INTERRUPTED';
  pressureBar: number;
  lastUpdated: string;
  source: string;
  trustStatus: DataTrustStatus;
}

export interface WaterQualityTest {
  id: string;
  sampleLocation: string;
  testedAt: string;
  laboratory: string;
  certificateId: string;
  tds: number; // mg/L
  ph: number;
  turbidity: number; // NTU
  coliformDetected: boolean;
  potabilityStatus: 'SAFE_FOR_DRINKING' | 'REQUIRES_BOILING' | 'UNSAFE';
  verifiedByOfficer: string;
  trustStatus: DataTrustStatus;
}

export interface WaterIoTSensor {
  id: string;
  sensorCode: string;
  location: string;
  type: 'FLOW' | 'PRESSURE' | 'TANK_LEVEL' | 'CHLORINE_LEVEL';
  currentValue: number;
  unit: string;
  normalRange: [number, number];
  alertStatus: 'OK' | 'WARNING' | 'CRITICAL';
  batteryPct: number;
  lastSync: string;
  trustStatus: DataTrustStatus;
}

export interface MandiPrice {
  id: string;
  cropName: string;
  marketName: string;
  district: string;
  minPrice: number; // Rs per Quintal
  maxPrice: number;
  modalPrice: number;
  arrivalQuantity: string;
  priceTrend: 'UP' | 'DOWN' | 'STABLE';
  date: string;
  source: string;
  trustStatus: DataTrustStatus;
}

export interface CropDiseaseScreening {
  id: string;
  cropName: string;
  symptoms: string[];
  imageUrl?: string;
  suspectedCondition: string;
  confidenceScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  preliminaryCare: string[];
  scientificDisclaimer: string;
  expertConsultRequired: boolean;
  recommendedLocalOffice: string;
  date: string;
}

export interface GovernmentScheme {
  id: string;
  schemeName: string;
  ministry: string;
  targetBeneficiaries: string;
  benefitAmount: string;
  eligibilitySummary: string;
  requiredDocuments: string[];
  officialPortalUrl: string;
  helpline: string;
  applicationProcedure: string;
  category: 'agriculture' | 'healthcare' | 'civic' | 'social_welfare';
  verifiedSource: string;
  trustStatus: DataTrustStatus;
}

export interface HealthFacility {
  id: string;
  name: string;
  type: 'PRIMARY_HEALTH_CENTRE' | 'COMMUNITY_HEALTH_CENTRE' | 'DISTRICT_HOSPITAL' | 'AIIMS' | 'GOVT_MATERNITY';
  district: string;
  mandal: string;
  address: string;
  phone: string;
  emergencyNumber: string;
  operatingHours: string;
  totalBeds: number;
  availableBeds: number;
  icuAvailable: number;
  oxygenSupportedBeds: number;
  doctorOnDuty: boolean;
  specialties: string[];
  bloodBankAvailable: boolean;
  queueEstimateMinutes: number;
  lastVerifiedTime: string;
  trustStatus: DataTrustStatus;
}

export interface MedicineStock {
  id: string;
  medicineName: string;
  genericName: string;
  category: 'ANTIBIOTIC' | 'ANALGESIC' | 'CARDIAC' | 'DIABETIC' | 'EMERGENCY';
  stockStatus: 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  availableUnits: number;
  facilityName: string;
  lastStockAudit: string;
  trustStatus: DataTrustStatus;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  hazardType: 'FLOOD' | 'HEAVY_RAINFALL' | 'CYCLONE' | 'FIRE' | 'HEATWAVE';
  severity: 'RED_ALERT' | 'ORANGE_ALERT' | 'YELLOW_ALERT' | 'ADVISORY';
  affectedDistricts: string[];
  issuedAt: string;
  validUntil: string;
  officialSource: 'India Meteorological Department (IMD)' | 'National Disaster Management Authority (NDMA)' | 'State Disaster Response Force (SDRF)';
  instructionEn: string;
  instructionTe: string;
  instructionHi: string;
  sheltersOpenCount: number;
  helplineContact: string;
  trustStatus: DataTrustStatus;
}

export interface EmergencyShelter {
  id: string;
  name: string;
  address: string;
  district: string;
  capacity: number;
  currentOccupancy: number;
  hasMedicalPost: boolean;
  hasDrinkingWater: boolean;
  contactPerson: string;
  contactPhone: string;
  lat: number;
  lng: number;
  trustStatus: DataTrustStatus;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userRole: UserRole;
  userName: string;
  action: string;
  resourceId: string;
  details: string;
  ipAddress: string;
  verificationHash: string;
}

export interface OfflineDraft {
  id: string;
  module: 'civic' | 'water';
  payload: Record<string, any>;
  savedAt: string;
  retryAttempts: number;
  status: 'PENDING_SYNC' | 'SYNCED' | 'FAILED';
}

export interface UserLocation {
  ward: string;
  locality: string;
  mandal: string;
  district: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  source: 'GPS' | 'MANUAL' | 'DEFAULT';
  detectedAt: string;
}

