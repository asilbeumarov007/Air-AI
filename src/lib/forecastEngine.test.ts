import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTES_DATA,
  PRESET_SCENARIOS,
  UZBEKISTAN_AIRWAYS_PILLARS,
} from './routesData';
import {
  analyzeExternalSignalText,
  calculatePilotRoi,
  getAverageBacktestMape,
  parseRouteCsv,
  runDemandForecast,
  SAMPLE_UZBEKISTAN_AIRWAYS_CSV,
} from './forecastEngine';

test('all 12 real Uzbekistan Airways routes are present and match Slide 7 backtest averages', () => {
  assert.equal(ROUTES_DATA.length, 12);
  const avg = getAverageBacktestMape();
  assert.equal(avg.excelAvg, 8.8);
  assert.equal(avg.aiAvg, 2.9);
  assert.ok(avg.improvementX >= 3.0);

  for (const route of ROUTES_DATA) {
    assert.ok(route.aiMape >= 2.1 && route.aiMape <= 3.9, `${route.id} AI MAPE out of 2.1-3.9 range`);
    assert.ok(route.aiMape < route.excelMape, `${route.id} AI MAPE should beat Excel`);
  }
});

test('all 5 Uzbekistan Airways partner pillars are modeled with Task #2 marked primary', () => {
  assert.equal(UZBEKISTAN_AIRWAYS_PILLARS.length, 5);
  const primary = UZBEKISTAN_AIRWAYS_PILLARS.filter((p) => p.isPrimaryCore);
  assert.equal(primary.length, 1);
  assert.equal(primary[0].number, '02');
});

test('EXT-01 (TAS-JED) matches exact Slide 6 demo totals and feature attribution', () => {
  const ext01 = PRESET_SCENARIOS.find((p) => p.id === 'ext-01')!;
  const result = runDemandForecast({
    routeId: ext01.routeId,
    signalPercent: ext01.signalPercent,
    t30Delta: ext01.t30Delta,
    searchDelta: ext01.searchDelta,
    presetId: ext01.id,
  });

  assert.equal(result.totalExcel12w, 39779);
  assert.equal(result.totalAi12w, 49298);
  assert.equal(result.deltaPax, 9519);
  assert.equal(result.deltaPercent, 23.9);
  assert.equal(result.attribution.mavsum, 34.4);
  assert.equal(result.attribution.qidiruv, 24.8);
  assert.equal(result.attribution.kalendar, 20.4);
  assert.equal(result.rippleEffects.length, 12);
  assert.equal(result.shouldUpgradeAircraft, true);
});

test('EXT-02 (TAS-PEK) matches exact Slide 6 demo totals and Market Twin logic', () => {
  const ext02 = PRESET_SCENARIOS.find((p) => p.id === 'ext-02')!;
  const result = runDemandForecast({
    routeId: ext02.routeId,
    signalPercent: ext02.signalPercent,
    t30Delta: ext02.t30Delta,
    searchDelta: ext02.searchDelta,
    presetId: ext02.id,
  });

  assert.equal(result.totalExcel12w, 22999);
  assert.equal(result.totalAi12w, 34911);
  assert.equal(result.deltaPax, 11912);
  assert.equal(result.deltaPercent, 51.8);
  assert.equal(result.marketTwinCode, 'TAS-ICN');
  assert.ok(result.weeks.every((w) => w.aiP10 < w.aiP50 && w.aiP50 < w.aiP90));
});

test('external signal analyzer extracts positive visa/Ramadan and negative geopolitical shifts', () => {
  const pek = ROUTES_DATA.find((r) => r.id === 'TAS-PEK')!;
  const visaSignal = analyzeExternalSignalText(
    'Xitoy bilan 30 kunlik vizasiz rejim va yangi codeshare kelishuvi ochildi',
    pek,
  );
  assert.ok(visaSignal.detectedSignalPercent >= 25);
  assert.ok(visaSignal.matchedKeywords.length >= 2);

  const riskSignal = analyzeExternalSignalText(
    'Geosiyosiy cheklov va demping sababli talab pasaymoqda',
    pek,
  );
  assert.ok(riskSignal.detectedSignalPercent < 0);
});

test('CSV parser validates malformed input and parses real route export cleanly', () => {
  const emptyRes = parseRouteCsv('');
  assert.equal(emptyRes.ok, false);
  assert.ok(emptyRes.errorUz);

  const badRes = parseRouteCsv('route,week\nTAS-PEK,2026-W10');
  assert.equal(badRes.ok, false);

  const goodRes = parseRouteCsv(SAMPLE_UZBEKISTAN_AIRWAYS_CSV);
  assert.equal(goodRes.ok, true);
  assert.equal(goodRes.rows.length, 4);
  assert.equal(goodRes.detectedRouteId, 'TAS-PEK');
  assert.ok((goodRes.estimatedSignalPercent ?? 0) > 20);
});

test('ROI calculator matches Slide 8 exact formula (27 hours/month, 324 hours/year)', () => {
  const roi = calculatePilotRoi({
    monthlyCycles: 4,
    manualHoursPerCycle: 7,
    aiHoursPerCycle: 0.25,
    monitoredRoutes: 12,
  });

  assert.equal(roi.monthlySavedHours, 27);
  assert.equal(roi.yearlySavedHours, 324);
  assert.ok(roi.estimatedAnnualYieldProtectionUsd > 400000);
});
