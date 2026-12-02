/**
 * Pure logic calculations for Realistic Citizen & Government Tools
 */

export interface PDSQuotaResult {
  riceKg: number;
  wheatKg: number;
  sugarKg: number;
  dalKg: number;
  totalSubsidyRs: number;
  cardName: string;
}

export function calculatePDSQuota(
  membersCount: number,
  cardType: 'BPL_RICE' | 'AAY_ANTYODAYA' | 'APL'
): PDSQuotaResult {
  const count = Math.max(1, membersCount);

  if (cardType === 'AAY_ANTYODAYA') {
    // Antyodaya Anna Yojana: Fixed 35 kg foodgrains per family regardless of size
    return {
      riceKg: 30,
      wheatKg: 5,
      sugarKg: 1,
      dalKg: 2,
      totalSubsidyRs: 1140,
      cardName: 'Antyodaya Anna Yojana (Poorest of the Poor)',
    };
  }

  if (cardType === 'BPL_RICE') {
    // NFSA Priority Household / White Rice Card: 5 kg per person
    const riceKg = count * 5;
    const dalKg = count >= 4 ? 2 : 1;
    return {
      riceKg,
      wheatKg: Math.min(10, count * 1),
      sugarKg: 1,
      dalKg,
      totalSubsidyRs: riceKg * 34 + dalKg * 60,
      cardName: 'Priority Household (BPL White Ration Card)',
    };
  }

  // APL (Above Poverty Line)
  return {
    riceKg: 0,
    wheatKg: 5,
    sugarKg: 1,
    dalKg: 0,
    totalSubsidyRs: 120,
    cardName: 'General Household (Non-Subsidized Food Security)',
  };
}

export interface FertilizerDosageResult {
  ureaKg: number;
  dapKg: number;
  mopKg: number; // Muriate of Potash
  zincSulphateKg: number;
  schedule: Array<{ timing: string; details: string }>;
}

export function calculateFertilizerDosage(
  crop: 'Paddy' | 'Chilli' | 'Cotton' | 'BengalGram' | 'Maize',
  acres: number
): FertilizerDosageResult {
  const safeAcres = Math.max(0.5, acres);

  const baselinePerAcre = {
    Paddy: { urea: 65, dap: 50, mop: 35, zinc: 10 },
    Chilli: { urea: 120, dap: 80, mop: 60, zinc: 15 },
    Cotton: { urea: 90, dap: 60, mop: 45, zinc: 10 },
    BengalGram: { urea: 20, dap: 40, mop: 20, zinc: 5 },
    Maize: { urea: 80, dap: 50, mop: 30, zinc: 10 },
  };

  const rec = baselinePerAcre[crop] || baselinePerAcre.Paddy;

  const ureaKg = Math.round(rec.urea * safeAcres);
  const dapKg = Math.round(rec.dap * safeAcres);
  const mopKg = Math.round(rec.mop * safeAcres);
  const zincSulphateKg = Math.round(rec.zinc * safeAcres);

  let schedule = [
    { timing: 'Basal Dose (At Sowing / Transplanting)', details: `Apply full DAP (${dapKg} kg), 25% Urea (${Math.round(ureaKg * 0.25)} kg), and Zinc Sulphate (${zincSulphateKg} kg).` },
    { timing: '1st Top Dressing (20-25 Days after sowing)', details: `Apply 35% Urea (${Math.round(ureaKg * 0.35)} kg) and 50% Potash/MOP (${Math.round(mopKg * 0.5)} kg). Ensure adequate soil moisture.` },
    { timing: '2nd Top Dressing (Panicle / Flowering stage)', details: `Apply remaining 40% Urea (${Math.round(ureaKg * 0.4)} kg) and 50% MOP (${Math.round(mopKg * 0.5)} kg).` },
  ];

  return {
    ureaKg,
    dapKg,
    mopKg,
    zincSulphateKg,
    schedule,
  };
}

export interface WQIResult {
  wqiScore: number;
  rating: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'POOR' | 'UNSUITABLE';
  color: string;
  advice: string;
}

export function calculateWQI(tds: number, ph: number, turbidity: number): WQIResult {
  // Weighted Quality Index computation based on BIS IS 10500
  let penalty = 0;

  // TDS ideal < 300, acceptable < 500
  if (tds > 1500) penalty += 45;
  else if (tds > 1000) penalty += 30;
  else if (tds > 500) penalty += 15;
  else if (tds > 300) penalty += 5;

  // pH ideal 6.8 - 7.6, acceptable 6.5 - 8.5
  if (ph < 6.0 || ph > 9.0) penalty += 40;
  else if (ph < 6.5 || ph > 8.5) penalty += 20;

  // Turbidity ideal < 1 NTU, acceptable < 5 NTU
  if (turbidity > 10) penalty += 40;
  else if (turbidity > 5) penalty += 20;
  else if (turbidity > 1) penalty += 5;

  const wqiScore = Math.max(0, Math.min(100, 100 - penalty));

  if (wqiScore >= 85) {
    return {
      wqiScore,
      rating: 'EXCELLENT',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-300',
      advice: 'Water parameters are in ideal state according to BIS standards. Safe for direct drinking.',
    };
  }
  if (wqiScore >= 70) {
    return {
      wqiScore,
      rating: 'GOOD',
      color: 'text-teal-700 bg-teal-50 border-teal-300',
      advice: 'Parameters within acceptable public supply limits. Regular filtration or basic boiling recommended for infants.',
    };
  }
  if (wqiScore >= 50) {
    return {
      wqiScore,
      rating: 'MODERATE',
      color: 'text-amber-700 bg-amber-50 border-amber-300',
      advice: 'Elevated TDS or turbidity. Mandatory boiling for 5 minutes and candle/RO filtration advised.',
    };
  }
  if (wqiScore >= 30) {
    return {
      wqiScore,
      rating: 'POOR',
      color: 'text-orange-700 bg-orange-50 border-orange-300',
      advice: 'Not suitable for drinking without advanced water treatment. Report to RWSS Mandal engineer.',
    };
  }
  return {
    wqiScore,
    rating: 'UNSUITABLE',
    color: 'text-red-700 bg-red-50 border-red-300',
    advice: 'Severely contaminated or saline. Strictly unsafe for drinking or cooking.',
  };
}

export interface MatchedScheme {
  schemeName: string;
  ministry: string;
  benefit: string;
  reason: string;
  portalUrl: string;
}

export function evaluateSchemeMatches(profile: {
  age: number;
  occupation: string;
  annualIncome: number;
  isFarmer: boolean;
  hasLand: boolean;
  isWoman: boolean;
}): MatchedScheme[] {
  const matches: MatchedScheme[] = [];

  // PM KISAN
  if (profile.isFarmer && profile.hasLand) {
    matches.push({
      schemeName: 'PM-KISAN Samman Nidhi',
      ministry: 'Ministry of Agriculture & Farmers Welfare',
      benefit: '₹6,000 / year in 3 direct bank installments',
      reason: 'Eligible as a landholding farmer family with updated RoR.',
      portalUrl: 'https://pmkisan.gov.in',
    });
    matches.push({
      schemeName: 'Rythu Bharosa / State Crop Support',
      ministry: 'Dept of Agriculture',
      benefit: '₹13,500 / year comprehensive farm input grant',
      reason: 'Resident farmer with land passbook enrolled at village Rythu Bharosa Kendra.',
      portalUrl: 'https://rythubharosa.ap.gov.in',
    });
  }

  // Ayushman Bharat / Arogyasri
  if (profile.annualIncome <= 250000) {
    matches.push({
      schemeName: 'Ayushman Bharat PM-JAY / Dr. YSR Aarogyasri',
      ministry: 'National Health Authority',
      benefit: '₹5,00,000 cashless tertiary hospital coverage / family',
      reason: 'Qualifies under low-income healthcare security ceiling (<₹2.5 Lakh/yr).',
      portalUrl: 'https://pmjay.gov.in',
    });
  }

  // Senior Citizens Pension
  if (profile.age >= 60 && profile.annualIncome <= 120000) {
    matches.push({
      schemeName: 'National Old Age Pension Scheme (IGNOAPS / YSR Pension)',
      ministry: 'Ministry of Rural Development',
      benefit: '₹3,000 / month direct doorstep social security pension',
      reason: 'Age is 60+ and income is within rural/urban pension ceiling.',
      portalUrl: 'https://nsap.nic.in',
    });
  }

  // Women Entrepreneurship / DWCRA / Lakhpati Didi
  if (profile.isWoman) {
    matches.push({
      schemeName: 'Lakhpati Didi / Deendayal Antyodaya Yojana (DAY-NRLM)',
      ministry: 'Ministry of Rural Development',
      benefit: 'Interest-subsidized micro-loans up to ₹5,00,000 for SHG women',
      reason: 'Eligible for village Self-Help Group (SHG) enterprise and dairy/agri processing.',
      portalUrl: 'https://nrlm.gov.in',
    });
  }

  // Jal Jeevan Mission Har Ghar Jal
  matches.push({
    schemeName: 'Jal Jeevan Mission (Har Ghar Jal)',
    ministry: 'Ministry of Jal Shakti',
    benefit: 'Free functional household drinking water tap connection',
    reason: 'Universal coverage for every rural household across Indian Gram Panchayats.',
    portalUrl: 'https://jaljeevanmission.gov.in',
  });

  return matches;
}
