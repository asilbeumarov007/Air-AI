import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, Menu, X } from 'lucide-react';
import { PRESET_SCENARIOS } from './lib/routesData';
import { runDemandForecast } from './lib/forecastEngine';
import { Globe3DViewport } from './components/Globe3DViewport';
import { SystemAnalysisSection } from './components/SystemAnalysisSection';
import { DemandSimulatorSection } from './components/DemandSimulatorSection';
import { BacktestProofSection } from './components/BacktestProofSection';
import { PilotAndRoiSection } from './components/PilotAndRoiSection';

const NAV_LINKS = [
  { href: '#3d-tarmoq', label: '3D Tarmoq' },
  { href: '#tizim-tahlili', label: 'Tizim tahlili' },
  { href: '#jonli-simulyator', label: 'Simulyator' },
  { href: '#backtest-isboti', label: 'Backtest' },
  { href: '#pilot-rejasi', label: 'Pilot rejasi' },
];

export default function App() {
  // Default to verified Slide 6 Demo #1: EXT-01 (TAS-JED Ramadan + Navro'z collision)
  const defaultScenario = PRESET_SCENARIOS[0];
  const [routeId, setRouteId] = useState<string>(defaultScenario.routeId);
  const [signalPercent, setSignalPercent] = useState<number>(defaultScenario.signalPercent);
  const [t30Delta, setT30Delta] = useState<number>(defaultScenario.t30Delta);
  const [searchDelta, setSearchDelta] = useState<number>(defaultScenario.searchDelta);
  const [activePresetId, setActivePresetId] = useState<string | null>(defaultScenario.id);
  const [customText, setCustomText] = useState<string>(defaultScenario.headlineTextUz);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const forecast = useMemo(
    () =>
      runDemandForecast({
        routeId,
        signalPercent,
        t30Delta,
        searchDelta,
        presetId: activePresetId,
        customText,
      }),
    [routeId, signalPercent, t30Delta, searchDelta, activePresetId, customText],
  );

  const handleSelectPreset = (presetId: string) => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setRouteId(preset.routeId);
    setSignalPercent(preset.signalPercent);
    setT30Delta(preset.t30Delta);
    setSearchDelta(preset.searchDelta);
    setCustomText(preset.headlineTextUz);
  };

  const handleSelectRoute = (nextRouteId: string) => {
    setRouteId(nextRouteId);
    const matchingPreset = PRESET_SCENARIOS.find((p) => p.routeId === nextRouteId);
    if (matchingPreset) {
      setActivePresetId(matchingPreset.id);
      setSignalPercent(matchingPreset.signalPercent);
      setT30Delta(matchingPreset.t30Delta);
      setSearchDelta(matchingPreset.searchDelta);
      setCustomText(matchingPreset.headlineTextUz);
    } else {
      setActivePresetId(null);
      setSignalPercent(14);
      setT30Delta(6);
      setSearchDelta(9);
      setCustomText(
        `${nextRouteId} yo‘nalishida mavsumiy turizm va biznes talabi barqaror o‘smoqda.`,
      );
    }
  };

  const handleInspectFromBacktest = (targetRouteId: string) => {
    handleSelectRoute(targetRouteId);
    const el = document.getElementById('jonli-simulyator');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#060D1A]/95 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#3d-tarmoq"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            AeroDemand AI
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
            aria-label="Asosiy navigatsiya"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#pilot-rejasi"
              className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Pilot so‘rash
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-800 bg-[#081224] px-5 py-4 flex flex-col gap-3"
            aria-label="Mobil navigatsiya"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-200 hover:text-teal-300 py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* Section 1: Hero + Interactive 3D Uzbekistan Airways Flight Network */}
        <section id="3d-tarmoq" className="scroll-mt-16 pt-10 pb-16 lg:pt-14 lg:pb-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Editorial Value Proposition (5 cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-mono text-teal-400 tracking-wide">
                    Aviatsiya treki · Vazifa #2 · Uzbekistan Airways uchun kopilot
                  </p>

                  <h1 className="mt-4 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
                    Yo‘lovchilar talabini oddiy Exceldan 3 barobar aniqroq prognozlang
                  </h1>

                  <p className="mt-5 text-base text-slate-300 leading-relaxed">
                    Ko‘chuvchi Ramazon va Navro‘z to‘qnashuvi, Xitoy vizasiz rejimi, xalqaro
                    forumlar hamda 4 yillik parvoz dinamikasini birlashtiruvchi 8-belgili Ridge ML
                    va 3D tarmoq kopiloti.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#jonli-simulyator"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
                    >
                      Jonli simulyatorni sinash
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#tizim-tahlili"
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#0B1628] hover:bg-[#11223C] border border-slate-700/80 text-slate-200 font-medium text-sm transition-colors whitespace-nowrap"
                    >
                      Tizim tahlili
                      <ArrowDownRight className="w-4 h-4 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* Focused Single-User / Single-Pain / Single-AI-Action Summary (Slide 3) */}
                <div className="mt-10 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">1 foydalanuvchi · 1 og‘riq · 1 harakat</p>
                    <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                      Tarmoq va sotuv mutaxassisi 12 yo‘nalish bo‘yicha 12 haftalik prognozga oyiga{' '}
                      <span className="font-mono text-white tabular-nums">~28 soat</span> sarflaydi.
                      AeroDemand AI buni{' '}
                      <span className="font-mono text-teal-300 tabular-nums">15 daqiqada</span>{' '}
                      sababli P10–P90 hisobot bilan bajaradi.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Dominant Focal Anchor: 3D Uzbekistan Airways Network Globe (7 cols) */}
              <div className="lg:col-span-7">
                <Globe3DViewport
                  forecast={forecast}
                  activePresetId={activePresetId}
                  onSelectRoute={handleSelectRoute}
                  onSelectPreset={handleSelectPreset}
                />
              </div>
            </div>

            {/* Full-Width 3-KPI Proof Strip Below Hero Split */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
                <p className="font-mono text-3xl font-semibold text-white tabular-nums">2 448</p>
                <p className="mt-1.5 text-sm font-medium text-slate-200">
                  Haftalik parvoz yozuvlari
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  2023–2026 · 12 ta real Uzbekistan Airways yo‘nalishi
                </p>
              </div>

              <div className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
                <p className="font-mono text-3xl font-semibold text-teal-400 tabular-nums">
                  8.8% → 2.9%
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-200">
                  2026 Backtest xatoligi (MAPE)
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Oddiy Exceldan ~3 barobar aniqroq · Xitoy vizasida 21.8% → 2.7%
                </p>
              </div>

              <div className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
                <p className="font-mono text-3xl font-semibold text-sky-400 tabular-nums">
                  27 soat / oy
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-200">
                  Mutaxassisning bo‘shaydigan vaqti
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Yiliga ~324 soat tejam · Talab sakrashini 4–6 hafta oldin ko‘rish
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Full Uzbekistan Airways 5-Pillar System Analysis & Comparison */}
        <SystemAnalysisSection />

        {/* Section 3: Live 12-Week P10-P90 Forecasting Simulator */}
        <DemandSimulatorSection
          routeId={routeId}
          signalPercent={signalPercent}
          t30Delta={t30Delta}
          searchDelta={searchDelta}
          activePresetId={activePresetId}
          customText={customText}
          forecast={forecast}
          onSelectPreset={handleSelectPreset}
          onChangeRoute={handleSelectRoute}
          onChangeSignalPercent={(val) => {
            setSignalPercent(val);
            setActivePresetId(null);
          }}
          onChangeT30Delta={(val) => {
            setT30Delta(val);
            setActivePresetId(null);
          }}
          onChangeSearchDelta={(val) => {
            setSearchDelta(val);
            setActivePresetId(null);
          }}
          onChangeCustomText={setCustomText}
          onApplyTextAnalysis={({ signalPercent: nextSig, text }) => {
            setSignalPercent(nextSig);
            setCustomText(text);
            setActivePresetId(null);
          }}
          onApplyCsvData={({ routeId: csvRoute, signalPercent: csvSig, t30Delta: csvT30, searchDelta: csvSearch }) => {
            setRouteId(csvRoute);
            setSignalPercent(csvSig);
            setT30Delta(csvT30);
            setSearchDelta(csvSearch);
            setActivePresetId(null);
          }}
        />

        {/* Section 4: 2026 47-Week Holdout Backtest Proof & Open Data Provenance */}
        <BacktestProofSection onInspectRouteInSimulator={handleInspectFromBacktest} />

        {/* Section 5: 3-Week Pilot Roadmap, ROI Calculator & Request Form */}
        <PilotAndRoiSection />
      </main>

      {/* Quiet, Clean Footer (Zero Fake Telemetry Tickers) */}
      <footer className="border-t border-slate-800/80 py-10 bg-[#050B16]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="font-display text-sm font-semibold text-white">AeroDemand AI</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Uzbekistan Airways Aviatsiya Treki · Vazifa #2: Yo‘lovchilar talabi</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-slate-200 transition-colors">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
