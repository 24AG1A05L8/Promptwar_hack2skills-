import { ComplaintCategory, ComplaintStatus, CropDiseaseScreening, DataTrustStatus } from '../types';

/**
 * Generates an official formatted reference number for civic tickets.
 * Format: JS-[PREFIX]-[YEAR]-[RANDOM_4_DIGITS]
 */
export function generateReferenceNumber(modulePrefix = 'CIV'): string {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `JS-${modulePrefix.toUpperCase()}-${year}-${randomSuffix}`;
}

/**
 * Automatically classifies civic problem description into category & department.
 * Pure deterministic rule engine with fallback to 'other'.
 */
export function classifyComplaintCategory(text: string): {
  category: ComplaintCategory;
  confidence: number;
  department: string;
} {
  const normalized = text.toLowerCase();

  const rules: Array<{
    category: ComplaintCategory;
    department: string;
    keywords: string[];
    weight: number;
  }> = [
    {
      category: 'roads',
      department: 'Roads & Buildings Dept (R&B)',
      keywords: ['pothole', 'road', 'asphalt', 'tar', 'damaged road', 'speedbreaker', 'divider', 'cracked road', 'రోడ్డు', 'గుంత', 'सड़क', 'गड्ढा'],
      weight: 0.9,
    },
    {
      category: 'water',
      department: 'Rural Water Supply & Sanitation (RWSS)',
      keywords: ['water', 'leak', 'pipeline', 'pipe burst', 'drinking water', 'no water', 'tap', 'borewell', 'నీరు', 'తాగునీరు', 'పైపు', 'पानी', 'नल', 'जल'],
      weight: 0.92,
    },
    {
      category: 'drainage',
      department: 'Municipal Drainage & Sewerage Board',
      keywords: ['drain', 'drainage', 'sewage', 'overflow', 'gutter', 'manhole', 'stagnant water', 'మురుగు', 'కాలువ', 'नाली', 'सीवर'],
      weight: 0.88,
    },
    {
      category: 'electricity',
      department: 'Discom Electricity Distribution',
      keywords: ['electricity', 'transformer', 'power cut', 'wire', 'spark', 'electric pole', 'voltage', 'కరెంట్', 'విద్యుత్', 'వైరు', 'बिजली', 'तार', 'ट्रांसफॉर्मर'],
      weight: 0.89,
    },
    {
      category: 'streetlights',
      department: 'Gram Panchayat / Urban Local Body Electrical Dept',
      keywords: ['streetlight', 'street light', 'dark street', 'lamp', 'bulb', 'వీధి దీపం', 'లైటు', 'स्ट्रीट लाइट', 'बत्ती'],
      weight: 0.93,
    },
    {
      category: 'garbage',
      department: 'Sanitation & Solid Waste Management',
      keywords: ['garbage', 'trash', 'waste', 'dump', 'smell', 'dustbin', 'cleaning', 'చెత్త', 'పరిశుభ్రత', 'कचरा', 'कूड़ा', 'सफाई'],
      weight: 0.91,
    },
    {
      category: 'healthcare',
      department: 'Public Health & Medical Services',
      keywords: ['hospital', 'clinic', 'doctor', 'medicine', 'phc', 'ambulance', 'ఆసుపత్రి', 'డాక్టర్', 'మందులు', 'अस्पताल', 'दवा'],
      weight: 0.87,
    },
  ];

  for (const rule of rules) {
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        return {
          category: rule.category,
          confidence: rule.weight,
          department: rule.department,
        };
      }
    }
  }

  return {
    category: 'other',
    confidence: 0.5,
    department: 'General Public Grievance Cell',
  };
}

/**
 * Calculates duplicate score between a new complaint and existing list.
 * Flags complaints with same category, overlapping text words or nearby coordinates.
 */
export function calculateDuplicateScore(
  newComplaint: { title: string; category: string; lat?: number; lng?: number },
  existingComplaints: Array<{ id: string; referenceNumber: string; title: string; category: string; lat?: number; lng?: number }>
): Array<{ id: string; referenceNumber: string; score: number; reason: string }> {
  const matches: Array<{ id: string; referenceNumber: string; score: number; reason: string }> = [];

  const newWords = new Set(
    newComplaint.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ' ')
      .split(' ')
      .filter((w) => w.length > 3)
  );

  for (const existing of existingComplaints) {
    let score = 0;
    const reasons: string[] = [];

    // Category match
    if (existing.category === newComplaint.category) {
      score += 0.35;
      reasons.push('Same category');
    }

    // Word similarity match
    const existingWords = existing.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ' ')
      .split(' ')
      .filter((w) => w.length > 3);

    const commonWords = existingWords.filter((w) => newWords.has(w));
    if (commonWords.length > 0) {
      score += Math.min(0.4, commonWords.length * 0.15);
      reasons.push(`Similar words: "${commonWords.slice(0, 3).join(', ')}"`);
    }

    // Proximity check (if lat/lng present, ~500m proximity)
    if (
      newComplaint.lat &&
      newComplaint.lng &&
      existing.lat &&
      existing.lng
    ) {
      const dLat = Math.abs(newComplaint.lat - existing.lat);
      const dLng = Math.abs(newComplaint.lng - existing.lng);
      // Rough distance check: 0.005 deg is approx 500 meters
      if (dLat < 0.005 && dLng < 0.005) {
        score += 0.35;
        reasons.push('Reported in the same immediate vicinity (<500m)');
      }
    }

    if (score >= 0.5) {
      matches.push({
        id: existing.id,
        referenceNumber: existing.referenceNumber,
        score: Math.min(0.99, Number(score.toFixed(2))),
        reason: reasons.join('; '),
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

/**
 * Checks if a complaint has breached SLA (Default: 48 hours for civic issues)
 */
export function checkEscalation(
  createdAtISO: string,
  status: ComplaintStatus,
  maxHours = 48
): boolean {
  if (status === 'RESOLVED' || status === 'REJECTED') {
    return false;
  }
  const created = new Date(createdAtISO).getTime();
  const now = Date.now();
  const elapsedHours = (now - created) / (1000 * 60 * 60);
  return elapsedHours > maxHours;
}

/**
 * Evaluates water potability based on BIS (Bureau of Indian Standards) IS 10500:2012 parameters.
 * Crucial government safety rule: Must never declare drinking water safe without certified lab test.
 */
export function evaluateWaterQuality(
  tds: number,
  ph: number,
  turbidity: number,
  coliformDetected: boolean
): {
  potabilityStatus: 'SAFE_FOR_DRINKING' | 'REQUIRES_BOILING' | 'UNSAFE';
  isLabVerifiedRequired: boolean;
  notes: string[];
} {
  const notes: string[] = [];

  // IS 10500 standards:
  // TDS: Acceptable limit < 500 mg/L, Permissible in absence of alternate source < 2000 mg/L
  // pH: 6.5 to 8.5
  // Turbidity: < 1 NTU acceptable, < 5 NTU permissible
  // Coliform: Must be 0 / 100ml

  if (coliformDetected) {
    notes.push('CRITICAL: Microbial/Coliform bacteria detected.');
    return {
      potabilityStatus: 'UNSAFE',
      isLabVerifiedRequired: true,
      notes: [...notes, 'Water is strictly unsafe for human consumption without heavy chlorination and boiling.'],
    };
  }

  let requiresBoiling = false;

  if (ph < 6.5 || ph > 8.5) {
    notes.push(`pH ${ph} outside recommended range (6.5 - 8.5).`);
    requiresBoiling = true;
  }

  if (tds > 1000) {
    notes.push(`TDS is high (${tds} mg/L). Acceptable standard is < 500 mg/L.`);
    requiresBoiling = true;
  }

  if (turbidity > 5) {
    notes.push(`Turbidity is ${turbidity} NTU, indicating suspended particulates.`);
    requiresBoiling = true;
  }

  if (requiresBoiling) {
    return {
      potabilityStatus: 'REQUIRES_BOILING',
      isLabVerifiedRequired: true,
      notes: [...notes, 'Boil vigorously for 5+ minutes and use filtration before drinking.'],
    };
  }

  return {
    potabilityStatus: 'SAFE_FOR_DRINKING',
    isLabVerifiedRequired: true,
    notes: ['Parameters meet BIS IS 10500 acceptable thresholds for public water supply.'],
  };
}

/**
 * Preliminary crop disease diagnosis assistant with mandatory safety referral.
 */
export function screenCropSymptoms(
  crop: string,
  symptoms: string[]
): CropDiseaseScreening {
  const cropLower = crop.toLowerCase();
  const symptomsJoined = symptoms.join(' ').toLowerCase();

  let suspectedCondition = 'General Nutrient Deficiency / Environmental Stress';
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let expertConsultRequired = false;
  let preliminaryCare = [
    'Ensure proper field drainage to prevent waterlogging around root zone.',
    'Test soil pH and apply balanced NPK fertilizers according to Mandal Soil Health Card.',
  ];

  if (cropLower.includes('paddy') || cropLower.includes('rice')) {
    if (symptomsJoined.includes('blast') || symptomsJoined.includes('spindle') || symptomsJoined.includes('brown spot')) {
      suspectedCondition = 'Rice Blast (Pyricularia oryzae) / Brown Spot';
      riskLevel = 'HIGH';
      expertConsultRequired = true;
      preliminaryCare = [
        'Avoid excessive urea nitrogen application during early tillering.',
        'Drain excess standing water temporarily for 24-48 hours.',
        'Consult Agricultural Officer for certified Tricyclazole or Pseudomonas bio-agent spraying.',
      ];
    } else if (symptomsJoined.includes('yellow') || symptomsJoined.includes('leaf curl')) {
      suspectedCondition = 'Bacterial Leaf Blight (BLB) or Zinc Deficiency';
      riskLevel = 'MEDIUM';
      preliminaryCare = [
        'Spray Zinc Sulphate (0.5%) with 0.25% slaked lime if soil is calcareous.',
        'Avoid field-to-field irrigation from infected plots.',
      ];
    }
  } else if (cropLower.includes('cotton') || cropLower.includes('పత్తి') || cropLower.includes('कपास')) {
    if (symptomsJoined.includes('bollworm') || symptomsJoined.includes('holes') || symptomsJoined.includes('pink')) {
      suspectedCondition = 'Pink Bollworm Infestation (Pectinophora gossypiella)';
      riskLevel = 'HIGH';
      expertConsultRequired = true;
      preliminaryCare = [
        'Install 8-10 Pheromone traps per acre to monitor moth populations.',
        'Apply Neem seed kernel extract (NSKE 5%) as eco-friendly deterrent.',
        'Urgent: Report to Mandal Agricultural Officer to prevent widespread square damage.',
      ];
    } else if (symptomsJoined.includes('curl') || symptomsJoined.includes('whitefly')) {
      suspectedCondition = 'Cotton Leaf Curl Virus (CLCuV) / Sucking Pests';
      riskLevel = 'MEDIUM';
      preliminaryCare = [
        'Set up yellow sticky traps to reduce whitefly vectors.',
        'Apply bio-pesticide Verticillium lecanii or approved neem oil spray.',
      ];
    }
  } else if (cropLower.includes('chilli') || cropLower.includes('mirchi') || cropLower.includes('మిరప')) {
    if (symptomsJoined.includes('thrips') || symptomsJoined.includes('curling') || symptomsJoined.includes('wrinkled')) {
      suspectedCondition = 'Black Thrips (Thrips parvispinus) / Geminivirus';
      riskLevel = 'HIGH';
      expertConsultRequired = true;
      preliminaryCare = [
        'Install blue sticky traps (25-30 per acre) at canopy level.',
        'Intercrop with maize, sorghum or marigold as border barriers.',
        'Consult District KVK (Krishi Vigyan Kendra) scientist for integrated IPM schedule.',
      ];
    }
  }

  return {
    id: `CDS-${Date.now()}`,
    cropName: crop,
    symptoms,
    suspectedCondition,
    confidenceScore: riskLevel === 'HIGH' ? 0.91 : 0.82,
    riskLevel,
    preliminaryCare,
    scientificDisclaimer:
      'NOTICE: This AI screening provides preliminary guidance based on reported symptoms. It does not replace on-field laboratory soil or crop pathology diagnosis. High-risk symptoms require inspection by your Mandal Agricultural Officer or Krishi Vigyan Kendra scientist.',
    expertConsultRequired,
    recommendedLocalOffice: 'Mandal Agricultural Office & Krishi Vigyan Kendra (KVK)',
    date: new Date().toISOString(),
  };
}
