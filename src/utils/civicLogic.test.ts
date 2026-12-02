import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateReferenceNumber,
  classifyComplaintCategory,
  calculateDuplicateScore,
  checkEscalation,
  evaluateWaterQuality,
  screenCropSymptoms,
} from './civicLogic';

test('generateReferenceNumber produces valid format with prefix and 4 digit suffix', () => {
  const ref = generateReferenceNumber('CIV');
  assert.match(ref, /^JS-CIV-\d{4}-\d{4}$/);
  
  const waterRef = generateReferenceNumber('WATER');
  assert.match(waterRef, /^JS-WATER-\d{4}-\d{4}$/);
});

test('classifyComplaintCategory accurately detects roads and potholes', () => {
  const res = classifyComplaintCategory('Big pothole on Main Road causing traffic accidents');
  assert.equal(res.category, 'roads');
  assert.equal(res.department, 'Roads & Buildings Dept (R&B)');
  assert.ok(res.confidence > 0.8);
});

test('classifyComplaintCategory detects Telugu and Hindi keywords', () => {
  const teRes = classifyComplaintCategory('మా వీధిలో రోడ్డు గుంతలు ఉన్నాయి');
  assert.equal(teRes.category, 'roads');

  const hiRes = classifyComplaintCategory('सड़क पर गहरा गड्ढा है');
  assert.equal(hiRes.category, 'roads');

  const waterRes = classifyComplaintCategory('తాగునీరు పైపు లైన్ లీకేజ్');
  assert.equal(waterRes.category, 'water');
});

test('calculateDuplicateScore flags nearby similar complaints', () => {
  const existing = [
    {
      id: 'c1',
      referenceNumber: 'JS-CIV-2026-1001',
      title: 'Deep pothole on Market Road near Bus Stand',
      category: 'roads',
      lat: 16.5062,
      lng: 80.6480,
    },
    {
      id: 'c2',
      referenceNumber: 'JS-CIV-2026-1002',
      title: 'Garbage dump near primary school',
      category: 'garbage',
      lat: 16.5100,
      lng: 80.6500,
    },
  ];

  const newComplaint = {
    title: 'Severe pothole on Market Road near Bus Stop',
    category: 'roads',
    lat: 16.5065,
    lng: 80.6482,
  };

  const matches = calculateDuplicateScore(newComplaint, existing);
  assert.ok(matches.length > 0);
  assert.equal(matches[0].id, 'c1');
  assert.ok(matches[0].score >= 0.7);
});

test('checkEscalation detects SLA breach after 48 hours for unresolved status', () => {
  const oldDate = new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(); // 50 hours ago
  assert.equal(checkEscalation(oldDate, 'SUBMITTED', 48), true);
  assert.equal(checkEscalation(oldDate, 'IN_PROGRESS', 48), true);
  // If already resolved, never escalated
  assert.equal(checkEscalation(oldDate, 'RESOLVED', 48), false);

  const recentDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
  assert.equal(checkEscalation(recentDate, 'SUBMITTED', 48), false);
});

test('evaluateWaterQuality strictly flags microbial presence as UNSAFE', () => {
  const contaminated = evaluateWaterQuality(350, 7.2, 0.8, true);
  assert.equal(contaminated.potabilityStatus, 'UNSAFE');
  assert.equal(contaminated.isLabVerifiedRequired, true);

  const clean = evaluateWaterQuality(320, 7.1, 0.9, false);
  assert.equal(clean.potabilityStatus, 'SAFE_FOR_DRINKING');

  const turbid = evaluateWaterQuality(1200, 8.9, 6.5, false);
  assert.equal(turbid.potabilityStatus, 'REQUIRES_BOILING');
});

test('screenCropSymptoms enforces preliminary disclaimer and expert referral for high risk diseases', () => {
  const screening = screenCropSymptoms('Chilli', ['thrips', 'leaf curling', 'wrinkled leaves']);
  assert.equal(screening.riskLevel, 'HIGH');
  assert.equal(screening.expertConsultRequired, true);
  assert.ok(screening.scientificDisclaimer.includes('preliminary guidance'));
});
