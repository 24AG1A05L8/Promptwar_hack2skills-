import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePDSQuota,
  calculateFertilizerDosage,
  calculateWQI,
  evaluateSchemeMatches,
} from './toolsLogic';

test('calculatePDSQuota calculates correct subsidized foodgrain allocation for BPL card', () => {
  const result = calculatePDSQuota(4, 'BPL_RICE');
  assert.equal(result.riceKg, 20); // 4 * 5kg
  assert.equal(result.wheatKg, 4);
  assert.ok(result.totalSubsidyRs > 500);
});

test('calculatePDSQuota allocates 35kg fixed foodgrains for Antyodaya Anna Yojana', () => {
  const aayResult = calculatePDSQuota(2, 'AAY_ANTYODAYA');
  assert.equal(aayResult.riceKg + aayResult.wheatKg, 35);
});

test('calculateFertilizerDosage computes scaled NPK fertilizer bags and application timings', () => {
  const dosage = calculateFertilizerDosage('Chilli', 2);
  assert.equal(dosage.ureaKg, 240); // 120 * 2
  assert.equal(dosage.dapKg, 160); // 80 * 2
  assert.ok(dosage.schedule.length === 3);
});

test('calculateWQI returns EXCELLENT for pristine water and flags high turbidity/TDS', () => {
  const clean = calculateWQI(220, 7.2, 0.8);
  assert.equal(clean.rating, 'EXCELLENT');
  assert.ok(clean.wqiScore >= 85);

  const contaminated = calculateWQI(1600, 9.4, 14);
  assert.ok(contaminated.wqiScore < 50);
  assert.equal(contaminated.rating === 'POOR' || contaminated.rating === 'UNSUITABLE', true);
});

test('evaluateSchemeMatches matches PM-KISAN for farmers with land and pension for senior citizens', () => {
  const farmer = evaluateSchemeMatches({
    age: 45,
    occupation: 'Farmer',
    annualIncome: 180000,
    isFarmer: true,
    hasLand: true,
    isWoman: false,
  });

  assert.ok(farmer.some((s) => s.schemeName.includes('PM-KISAN')));

  const seniorWoman = evaluateSchemeMatches({
    age: 65,
    occupation: 'Homemaker',
    annualIncome: 80000,
    isFarmer: false,
    hasLand: false,
    isWoman: true,
  });

  assert.ok(seniorWoman.some((s) => s.schemeName.includes('Pension')));
  assert.ok(seniorWoman.some((s) => s.schemeName.includes('Lakhpati Didi')));
});
