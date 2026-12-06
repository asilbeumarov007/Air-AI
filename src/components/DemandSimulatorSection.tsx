import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plane,
  Sparkles,
  Upload,
} from 'lucide-react';
import { PRESET_SCENARIOS, ROUTES_DATA } from '../lib/routesData';
import {
  analyzeExternalSignalText,
  formatUzNumber,
  parseRouteCsv,
  SAMPLE_UZBEKISTAN_AIRWAYS_CSV,
  type ForecastOutput,
} from '../lib/forecastEngine';

interface DemandSimulatorSectionProps {
  routeId: string;
  signalPercent: number;
  t30Delta: number;
  searchDelta: number;
  activePresetId: string | null;
  customText: string;
  forecast: ForecastOutput;
  onSelectPreset: (presetId: string) => void;
  onChangeRoute: (routeId: string) => void;
  onChangeSignalPercent: (val: number) => void;
  onChangeT30Delta: (val: number) => void;
  onChangeSearchDelta: (val: number) => void;
  onChangeCustomText: (text: string) => void;
  onApplyTextAnalysis: (result: {
    signalPercent: number;
    text: string;
  }) => void;
  onApplyCsvData: (data: {
    routeId: string;
    signalPercent: number;
    t30Delta: number;
    searchDelta: number;
    rowCount: number;
  }) => void;
}

export function DemandSimulatorSection({
  routeId,
  signalPercent,
  t30Delta,
  searchDelta,
  activePresetId,
  customText,
  forecast,
  onSelectPreset,
  onChangeRoute,
  onChangeSignalPercent,
  onChangeT30Delta,
  onChangeSearchDelta,
  onChangeCustomText,
  onApplyTextAnalysis,
  onApplyCsvData,
}: DemandSimulatorSectionProps) {
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number>(4);
  const [analysisFeedback, setAnalysisFeedback] = useState<string | null>(null);
  const [csvFeedback, setCsvFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [approvedBrief, setApprovedBrief] = useState<{
    timestamp: string;
    routeCode: string;
    totalAi: number;
    deltaPercent: number;
    aircraft: string;
    action: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAnalyzeNews = () => {
    const trimmed = customText.trim();
    if (!trimmed) {
      setAnalysisFeedback('Avval tashqi voqea yoki yangilik matnini kiriting.');
      return;
    }
    const analysis = analyzeExternalSignalText(trimmed, forecast.route);
    onApplyTextAnalysis({
      signalPercent: analysis.detectedSignalPercent,
      text: trimmed,
    });
    setAnalysisFeedback(
      `Aniqlangan signal: ${analysis.detectedSignalPercent >= 0 ? '+' : ''}${analysis.detectedSignalPercent}% · Segment: ${analysis.segment} · Omillar: ${analysis.matchedKeywords.join(', ')}`,
    );
  };

  const handleLoadSampleCsv = () => {
    const parsed = parseRouteCsv(SAMPLE_UZBEKISTAN_AIRWAYS_CSV);
    if (parsed.ok && parsed.detectedRouteId) {
      onApplyCsvData({
        routeId: parsed.detectedRouteId,
        signalPercent: parsed.estimatedSignalPercent ?? 34,
        t30Delta: parsed.avgT30Delta ?? 18,
        searchDelta: parsed.avgSearchDelta ?? 26,
        rowCount: parsed.rows.length,
      });
      setCsvFeedback({
        ok: true,
        message: `Namuna CSV yuklandi: ${parsed.rows.length} hafta (${parsed.detectedRouteId}) muvaffaqiyatli kalibrlandi.`,
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const parsed = parseRouteCsv(content);
      if (!parsed.ok || !parsed.detectedRouteId) {
        setCsvFeedback({
          ok: false,
          message: parsed.errorUz ?? 'CSV faylni o‘qib bo‘lmadi.',
        });
        return;
      }
      onApplyCsvData({
        routeId: parsed.detectedRouteId,
        signalPercent: parsed.estimatedSignalPercent ?? 15,
        t30Delta: parsed.avgT30Delta ?? 5,
        searchDelta: parsed.avgSearchDelta ?? 8,
        rowCount: parsed.rows.length,
      });
      setCsvFeedback({
        ok: true,
        message: `${file.name}: ${parsed.rows.length} qator yuklandi (${parsed.detectedRouteId}).`,
      });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleApproveDecision = () => {
    const now = new Date();
    const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    setApprovedBrief({
      timestamp: formattedTime,
      routeCode: forecast.route.code,
      totalAi: forecast.totalAi12w,
      deltaPercent: forecast.deltaPercent,
      aircraft: forecast.recommendedAircraft,
      action: forecast.bookingActionUz,
    });
  };

  const handleDownloadBriefCsv = () => {
    const header = 'hafta,excel_prognoz,ai_p10,ai_p50,ai_p90,farq_foiz\n';
    const body = forecast.weeks
      .map(
        (w) =>
          `${w.weekLabel},${w.excelDemand},${w.aiP10},${w.aiP50},${w.aiP90},${w.deltaPercent}`,
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AeroDemand_${forecast.route.code}_12w_brifing.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG Chart geometry
  const chartW = 680;
  const chartH = 260;
  const padL = 56;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const allValues = forecast.weeks.flatMap((w) => [w.excelDemand, w.aiP10, w.aiP90]);
  const minVal = Math.floor((Math.min(...allValues) * 0.88) / 100) * 100;
  const maxVal = Math.ceil((Math.max(...allValues) * 1.08) / 100) * 100;
  const valRange = Math.max(100, maxVal - minVal);

  const xFor = (idx: number) => padL + (idx / (forecast.weeks.length - 1)) * innerW;
  const yFor = (val: number) => padT + innerH - ((val - minVal) / valRange) * innerH;

  const excelPath = forecast.weeks
    .map((w, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(w.excelDemand).toFixed(1)}`)
    .join(' ');
  const aiP50Path = forecast.weeks
    .map((w, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(w.aiP50).toFixed(1)}`)
    .join(' ');

  const bandPointsUpper = forecast.weeks
    .map((w, i) => `${xFor(i).toFixed(1)},${yFor(w.aiP90).toFixed(1)}`)
    .join(' ');
  const bandPointsLower = [...forecast.weeks]
    .reverse()
    .map((w, revIdx) => {
      const origIdx = forecast.weeks.length - 1 - revIdx;
      return `${xFor(origIdx).toFixed(1)},${yFor(w.aiP10).toFixed(1)}`;
    })
    .join(' ');
  const bandPolygon = `${bandPointsUpper} ${bandPointsLower}`;

  const activeWeek = forecast.weeks[hoveredWeekIdx] ?? forecast.weeks[4];
  const yTicks = [0, 0.33, 0.66, 1].map((t) => Math.round(minVal + t * valRange));

  const attributionItems = [
    { label: 'Mavsumiylik (Fourier)', pct: forecast.attribution.mavsum, barClass: 'bg-teal-400' },
    { label: 'Qidiruv indeksi', pct: forecast.attribution.qidiruv, barClass: 'bg-sky-400' },
    { label: 'Kalendar va voqealar', pct: forecast.attribution.kalendar, barClass: 'bg-amber-400' },
    { label: 'T-30 bron va narx', pct: forecast.attribution.bronVaNarx, barClass: 'bg-slate-400' },
  ];

  return (
    <section
      id="jonli-simulyator"
      className="scroll-mt-20 py-20 lg:py-28 border-t border-slate-800/80"
      aria-labelledby="simulyator-title"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-teal-400">
              02. Ishlaydigan kopilot · Kirish → 8-belgili Ridge ML → P10–P90 → Qaror
            </p>
            <h2
              id="simulyator-title"
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
            >
              Jonli 12 haftalik talab prognozi simulyatori
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              Yo‘nalish va tashqi voqeani tanlang yoki o‘zingiz yangilik matnini yozing — yuqoridagi
              3D tarmoq globusi va pastdagi P10–P90 grafik, samolyot tavsiyasi hamda 12 yo‘nalish
              Ripple effekti bir vaqtda yangilanadi.
            </p>
          </div>

          {/* Preset Scenario Quick Switcher */}
          <div
            className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0B1628] border border-slate-800 self-start"
            role="group"
            aria-label="Jonli demo ssenariylar"
          >
            {PRESET_SCENARIOS.map((preset) => {
              const selected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset.id);
                    setAnalysisFeedback(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-teal-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {preset.shortTitleUz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Simulator Workspace */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Analyst Inputs (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6 flex flex-col gap-6">
            {/* Route Selector */}
            <div>
              <label htmlFor="route-select" className="block text-xs font-medium text-slate-300">
                Uzbekistan Airways yo‘nalishi (12 ta real marshrut)
              </label>
              <select
                id="route-select"
                value={routeId}
                onChange={(e) => onChangeRoute(e.target.value)}
                className="mt-2 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
              >
                {ROUTES_DATA.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} — {r.cityUz} ({r.countryUz})
                  </option>
                ))}
              </select>
            </div>

            {/* External Signal Text Analyzer */}
            <div>
              <label htmlFor="external-signal-text" className="block text-xs font-medium text-slate-300">
                Tashqi voqea yoki yangilik matni (Signal ajratish)
              </label>
              <textarea
                id="external-signal-text"
                rows={3}
                value={customText}
                onChange={(e) => onChangeCustomText(e.target.value)}
                placeholder="Masalan: Xitoy bilan 30 kunlik vizasiz rejim va yangi codeshare ochildi..."
                className="mt-2 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-400 resize-none"
              />
              <button
                type="button"
                onClick={handleAnalyzeNews}
                className="mt-2.5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs py-2.5 px-4 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Signalni tahlil qilish
              </button>
              {analysisFeedback && (
                <p className="mt-2 text-xs text-teal-300 leading-relaxed" role="status">
                  {analysisFeedback}
                </p>
              )}
            </div>

            {/* Ridge ML Numeric Controls */}
            <div className="space-y-4 pt-4 border-t border-slate-800/80">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="signal-slider" className="text-slate-300">
                    Tashqi voqea ta’siri
                  </label>
                  <span className="font-mono text-amber-400 tabular-nums">
                    {signalPercent >= 0 ? '+' : ''}
                    {signalPercent}%
                  </span>
                </div>
                <input
                  id="signal-slider"
                  type="range"
                  min={-25}
                  max={45}
                  value={signalPercent}
                  onChange={(e) => onChangeSignalPercent(Number(e.target.value))}
                  className="mt-2 w-full aero-range"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="t30-slider" className="text-slate-300">
                    T-30 bron sur’ati siljishi
                  </label>
                  <span className="font-mono text-teal-300 tabular-nums">
                    {t30Delta >= 0 ? '+' : ''}
                    {t30Delta} punkt
                  </span>
                </div>
                <input
                  id="t30-slider"
                  type="range"
                  min={-15}
                  max={25}
                  value={t30Delta}
                  onChange={(e) => onChangeT30Delta(Number(e.target.value))}
                  className="mt-2 w-full aero-range"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="search-slider" className="text-slate-300">
                    Qidiruv indeksi (Search Trend)
                  </label>
                  <span className="font-mono text-sky-300 tabular-nums">
                    {searchDelta >= 0 ? '+' : ''}
                    {searchDelta} punkt
                  </span>
                </div>
                <input
                  id="search-slider"
                  type="range"
                  min={-15}
                  max={30}
                  value={searchDelta}
                  onChange={(e) => onChangeSearchDelta(Number(e.target.value))}
                  className="mt-2 w-full aero-range"
                />
              </div>
            </div>

            {/* Real CSV Upload (Slide 5) */}
            <div className="pt-4 border-t border-slate-800/80">
              <p className="text-xs font-medium text-slate-300">
                CSV Yuklash · 10 soniyada haqiqiy faylni sinash
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleCsv}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#12223A] hover:bg-[#192F50] border border-slate-700/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-teal-400" />
                  Namuna CSV
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#07101F] hover:bg-[#12223A] border border-slate-700/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-sky-400" />
                  Fayl yuklash
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  aria-label="CSV fayl yuklash"
                  className="hidden"
                />
              </div>
              {csvFeedback && (
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    csvFeedback.ok ? 'text-teal-300' : 'text-rose-400'
                  }`}
                  role="status"
                >
                  {csvFeedback.message}
                </p>
              )}
            </div>
          </div>

          {/* Right Panel: Interactive Forecast Output (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Top 4 KPI Output Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-4">
                <p className="text-xs text-slate-400">12 haftalik AI prognozi</p>
                <p
                  className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold text-white tabular-nums"
                  data-testid="sim-ai-total"
                >
                  {formatUzNumber(forecast.totalAi12w)}
                </p>
                <p className="mt-1 text-xs text-teal-400">yo‘lovchi (P50)</p>
              </div>

              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-4">
                <p className="text-xs text-slate-400">Oddiy Excel (YoY)</p>
                <p className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold text-slate-300 tabular-nums">
                  {formatUzNumber(forecast.totalExcel12w)}
                </p>
                <p className="mt-1 text-xs text-slate-400">tarixiy baza</p>
              </div>

              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-4">
                <p className="text-xs text-slate-400">Aniqlangan farq</p>
                <p
                  className={`mt-1.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums ${
                    forecast.deltaPax >= 0 ? 'text-amber-400' : 'text-rose-400'
                  }`}
                  data-testid="sim-delta-percent"
                >
                  {forecast.deltaPercent >= 0 ? '+' : ''}
                  {forecast.deltaPercent}%
                </p>
                <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                  {forecast.deltaPax >= 0 ? '+' : ''}
                  {formatUzNumber(forecast.deltaPax)} o‘rin
                </p>
              </div>

              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-4">
                <p className="text-xs text-slate-400">Havo kemasi tavsiyasi</p>
                <p className="mt-1.5 font-display text-sm sm:text-base font-semibold text-teal-300 leading-snug">
                  {forecast.recommendedAircraft}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {forecast.shouldUpgradeAircraft
                    ? `+${forecast.capacitySeatsAddedPerFlight || 58} o‘rin / reys`
                    : 'Mavjud sig‘im yetarli'}
                </p>
              </div>
            </div>

            {/* Interactive 12-Week P10-P90 SVG Chart */}
            <div className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {forecast.route.code} ({forecast.route.cityUz}) · 12 haftalik P10–P90 prognoz
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Segment: {forecast.segment} · Market Twin: {forecast.marketTwinCode}
                  </p>
                </div>

                {/* Inline Legend (No pills) */}
                <div className="flex items-center gap-4 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-teal-400 inline-block" />
                    AeroDemand AI (P50)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-2 bg-teal-400/20 border border-teal-400/40 inline-block" />
                    P10–P90 diapazon
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t border-dashed border-rose-400 inline-block" />
                    Oddiy Excel
                  </span>
                </div>
              </div>

              {/* Active Week Numeric Readout */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-300 bg-[#07101F] border border-slate-800/80 rounded-xl px-4 py-2.5 tabular-nums">
                <span className="font-mono text-white font-semibold">
                  {activeWeek.weekLabel}
                </span>
                <span>
                  AI P50:{' '}
                  <strong className="font-mono text-teal-300">
                    {formatUzNumber(activeWeek.aiP50)}
                  </strong>
                </span>
                <span>
                  P10–P90:{' '}
                  <strong className="font-mono text-slate-200">
                    {formatUzNumber(activeWeek.aiP10)} – {formatUzNumber(activeWeek.aiP90)}
                  </strong>
                </span>
                <span>
                  Excel:{' '}
                  <strong className="font-mono text-rose-300">
                    {formatUzNumber(activeWeek.excelDemand)}
                  </strong>
                </span>
                <span className="font-mono text-amber-400">
                  {activeWeek.deltaPercent >= 0 ? '+' : ''}
                  {activeWeek.deltaPercent}% farq
                </span>
              </div>

              {/* SVG Plot */}
              <div className="mt-4 w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto min-w-[520px]"
                  role="img"
                  aria-label={`${forecast.route.code} 12 haftalik P10-P90 talab grafigi`}
                >
                  {/* Horizontal Grid Lines */}
                  {yTicks.map((tick) => {
                    const y = yFor(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={padL}
                          x2={chartW - padR}
                          y1={y}
                          y2={y}
                          stroke="rgba(148,163,184,0.12)"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 10}
                          y={y + 4}
                          textAnchor="end"
                          fill="#94A3B8"
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {formatUzNumber(tick)}
                        </text>
                      </g>
                    );
                  })}

                  {/* P10-P90 Confidence Ribbon */}
                  <polygon points={bandPolygon} fill="rgba(20, 184, 166, 0.16)" />

                  {/* Excel Baseline Curve (Dashed Rose) */}
                  <path
                    d={excelPath}
                    fill="none"
                    stroke="#FB7185"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />

                  {/* AI P50 Forecast Curve (Solid Teal) */}
                  <path d={aiP50Path} fill="none" stroke="#2DD4BF" strokeWidth="2.8" />

                  {/* Active Week Vertical Guide */}
                  <line
                    x1={xFor(hoveredWeekIdx)}
                    x2={xFor(hoveredWeekIdx)}
                    y1={padT}
                    y2={chartH - padB}
                    stroke="rgba(245, 158, 11, 0.45)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Interactive Week Nodes & X Axis Labels */}
                  {forecast.weeks.map((w, idx) => {
                    const cx = xFor(idx);
                    const cyAi = yFor(w.aiP50);
                    const cyEx = yFor(w.excelDemand);
                    const isFocused = idx === hoveredWeekIdx;
                    return (
                      <g
                        key={w.weekLabel}
                        onMouseEnter={() => setHoveredWeekIdx(idx)}
                        onClick={() => setHoveredWeekIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={cx - 22}
                          y={padT}
                          width={44}
                          height={innerH}
                          fill="transparent"
                        />
                        <circle
                          cx={cx}
                          cy={cyEx}
                          r={isFocused ? 4 : 2.5}
                          fill="#FB7185"
                        />
                        <circle
                          cx={cx}
                          cy={cyAi}
                          r={isFocused ? 5.5 : 3.5}
                          fill={isFocused ? '#F59E0B' : '#2DD4BF'}
                          stroke="#060D1A"
                          strokeWidth="1.5"
                        />
                        <text
                          x={cx}
                          y={chartH - 10}
                          textAnchor="middle"
                          fill={isFocused ? '#F8FAFC' : '#94A3B8'}
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {w.weekLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* 3-Part Explainability Strip: Attribution + Market Twin + Devil's Advocate */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Feature Attribution */}
              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-5">
                <p className="text-xs font-mono text-teal-400">8-Belgili Ridge Ulushi</p>
                <div className="mt-3.5 space-y-3">
                  {attributionItems.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="font-mono text-white tabular-nums">{item.pct}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.barClass} transition-all duration-300`}
                          style={{ width: `${Math.min(100, item.pct * 2.2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Market Twin & Fleet Action */}
              <div className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-sky-400">
                    <Plane className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Market Twin · {forecast.marketTwinCode}</span>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                    {forecast.marketTwinReasonUz}
                  </p>
                </div>
                <div className="mt-4 pt-3.5 border-t border-slate-800/80">
                  <p className="text-xs font-medium text-teal-300">Tarif va sig‘im harakati</p>
                  <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                    {forecast.bookingActionUz}
                  </p>
                </div>
              </div>

              {/* Devil's Advocate */}
              <div className="rounded-xl bg-[#0B1628] border border-amber-500/30 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 whitespace-nowrap">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Devil’s Advocate xavfi</span>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-200 leading-relaxed">
                    {forecast.devilsAdvocateUz}
                  </p>
                </div>
                <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Tijoriy salohiyat</span>
                  <span className="font-mono text-amber-300 tabular-nums">
                    {forecast.estimatedRevenueLiftUsd >= 0 ? '+' : '-'}$
                    {formatUzNumber(Math.abs(forecast.estimatedRevenueLiftUsd))}
                  </span>
                </div>
              </div>
            </div>

            {/* 12-Route Cross-Network Ripple + 1-Click Executive Decision */}
            <div className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    12 yo‘nalish bo‘yicha Ripple effekti
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bitta signalning butun tarmoqqa ta’siri — istalgan marshrutni bosib 3D globusni
                    yo‘naltiring
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadBriefCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#12223A] hover:bg-[#1A3154] border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-sky-400" />
                    CSV eksport
                  </button>
                  <button
                    type="button"
                    onClick={handleApproveDecision}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Qarorni tasdiqlash
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {forecast.rippleEffects.map((item) => {
                  const isSelected = item.routeId === routeId;
                  return (
                    <button
                      key={item.routeId}
                      type="button"
                      onClick={() => onChangeRoute(item.routeId)}
                      className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#122640] border-amber-400/70'
                          : 'bg-[#07101F] border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-white">
                          {item.routeId}
                        </span>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            item.ripplePercent >= 0 ? 'text-teal-400' : 'text-rose-400'
                          }`}
                        >
                          {item.ripplePercent >= 0 ? '+' : ''}
                          {item.ripplePercent}%
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 truncate">{item.cityUz}</p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                        {item.projectedExtraPax >= 0 ? '+' : ''}
                        {formatUzNumber(item.projectedExtraPax)} yo‘lovchi
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Inline Approved Executive Briefing Confirmation (Zero window.alert) */}
              {approvedBrief && (
                <div
                  className="mt-5 rounded-xl bg-[#0D2733] border border-teal-500/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  role="status"
                  data-testid="approved-brief-banner"
                >
                  <div>
                    <p className="text-xs font-mono text-teal-300">
                      Tasdiqlangan Telegram / PDF brifing · {approvedBrief.timestamp}
                    </p>
                    <p className="mt-1 text-sm text-white">
                      {approvedBrief.routeCode}:{' '}
                      <strong className="font-mono tabular-nums">
                        {formatUzNumber(approvedBrief.totalAi)}
                      </strong>{' '}
                      yo‘lovchi ({approvedBrief.deltaPercent >= 0 ? '+' : ''}
                      {approvedBrief.deltaPercent}%) · {approvedBrief.aircraft}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">{approvedBrief.action}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setApprovedBrief(null)}
                    className="text-xs text-slate-400 hover:text-white self-start sm:self-center cursor-pointer whitespace-nowrap"
                  >
                    Yopish
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
