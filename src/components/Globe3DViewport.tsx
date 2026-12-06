import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Pause, Play, RotateCcw } from 'lucide-react';
import {
  AviationNetworkScene,
  type CameraPresetId,
} from '../three/AviationNetworkScene';
import { PRESET_SCENARIOS, ROUTES_DATA } from '../lib/routesData';
import { formatUzNumber, type ForecastOutput } from '../lib/forecastEngine';

interface Globe3DViewportProps {
  forecast: ForecastOutput;
  activePresetId: string | null;
  onSelectRoute: (routeId: string) => void;
  onSelectPreset: (presetId: string) => void;
}

const CAMERA_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'tashkent', label: 'Hub' },
  { id: 'east_asia', label: 'Osiyo' },
  { id: 'middle_east', label: 'Sharq' },
  { id: 'global', label: 'Global' },
];

export function Globe3DViewport({
  forecast,
  activePresetId,
  onSelectRoute,
  onSelectPreset,
}: Globe3DViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<AviationNetworkScene | null>(null);
  const onSelectRouteRef = useRef(onSelectRoute);

  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('tashkent');
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [hoveredRouteId, setHoveredRouteId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);

  onSelectRouteRef.current = onSelectRoute;

  const rippleMap = useMemo(() => {
    const map: Record<string, (typeof forecast.rippleEffects)[number]> = {};
    for (const item of forecast.rippleEffects) {
      map[item.routeId] = item;
    }
    return map;
  }, [forecast.rippleEffects]);

  // Mount WebGL canvas once so React UI updates never tear down the 3D scene
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    try {
      const controller = new AviationNetworkScene(
        el,
        {
          selectedRouteId: forecast.route.id,
          rippleMap,
          cameraPreset,
          paused,
        },
        {
          onSelectRoute: (routeId) => onSelectRouteRef.current(routeId),
          onHoverRoute: (routeId) => setHoveredRouteId(routeId),
        },
      );
      sceneRef.current = controller;
      return () => {
        controller.dispose();
        sceneRef.current = null;
      };
    } catch {
      setWebglError(true);
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push reactive state updates to the live 3D engine without re-mounting
  useEffect(() => {
    sceneRef.current?.updateState({
      selectedRouteId: forecast.route.id,
      rippleMap,
      cameraPreset,
      paused,
    });
  }, [forecast.route.id, rippleMap, cameraPreset, paused]);

  const inspectedRoute = useMemo(() => {
    const id = hoveredRouteId ?? forecast.route.id;
    return ROUTES_DATA.find((r) => r.id === id) ?? forecast.route;
  }, [hoveredRouteId, forecast.route]);

  const inspectedRipple = rippleMap[inspectedRoute.id];

  return (
    <div
      className="relative w-full h-[540px] lg:h-[600px] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#060D1A]"
      data-testid="aviation-3d-viewport"
      data-selected-route={forecast.route.id}
      data-camera-preset={cameraPreset}
    >
      {/* Dedicated isolated WebGL canvas container (zero sibling HUD inside) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#081224]">
          <Compass className="w-10 h-10 text-teal-400 mb-3" />
          <p className="font-display text-lg font-semibold text-slate-100">
            3D Tarmoq Xaritasi — Uzbekistan Airways (12 yo‘nalish)
          </p>
          <p className="text-sm text-slate-400 max-w-md mt-2">
            Brauzerda WebGL mavjud emas. Pastdagi simulyator orqali barcha 12 yo‘nalish prognozini
            to‘liq sinab ko‘rishingiz mumkin.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Route Readout (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-xl bg-[#0B1628]/95 border border-slate-700/60 px-4 py-3 min-w-[270px] max-w-[340px]">
          <div className="flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap">
            <span className="font-mono text-teal-400 font-medium">{inspectedRoute.code}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {inspectedRoute.cityUz}, {inspectedRoute.countryUz}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <span className="font-mono text-lg font-semibold text-white tabular-nums whitespace-nowrap">
              {inspectedRoute.id === forecast.route.id
                ? `${formatUzNumber(forecast.totalAi12w)} yo‘lovchi`
                : `${formatUzNumber(inspectedRoute.baseline12wExcel)} baza`}
            </span>
            {inspectedRipple && (
              <span
                className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                  inspectedRipple.ripplePercent >= 0 ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {inspectedRipple.ripplePercent >= 0 ? '+' : ''}
                {inspectedRipple.ripplePercent}%
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400 whitespace-nowrap">
            {inspectedRoute.defaultAircraft} · MAPE {inspectedRoute.excelMape}% →{' '}
            <span className="text-teal-300 font-mono">{inspectedRoute.aiMape}%</span>
          </p>
        </div>

        {/* Quiet interaction hint top-right */}
        <div className="hidden sm:block rounded-lg bg-[#0B1628]/90 border border-slate-800/80 px-3 py-2 text-xs text-slate-400 whitespace-nowrap">
          Aylantiring · Shaharni bosing
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock (100% unobstructed 3D center, zero backdrop-blur) */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[96%] max-w-[740px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          className="mb-1 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md bg-[#0B1628]/95 border border-slate-700/70 px-3 py-1 text-[11px] font-medium text-slate-200 hover:text-white hover:border-teal-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-teal-400" />
              Boshqaruvni yig‘ish
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-teal-400" />
              3D boshqaruvni ochish
            </>
          )}
        </button>

        {dockOpen && (
          <div className="w-full rounded-xl bg-[#0B1628]/95 border border-slate-700/70 px-2.5 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            {/* Scenario presets synced with 3D arcs & simulator */}
            <div className="flex items-center gap-1 flex-wrap sm:flex-nowrap" role="group" aria-label="Ssenariy tanlash">
              {PRESET_SCENARIOS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-teal-500 text-slate-950 font-semibold'
                        : 'bg-[#12223A] text-slate-300 hover:text-white hover:bg-[#182D4C]'
                    }`}
                  >
                    {preset.shortTitleUz}
                  </button>
                );
              })}
            </div>

            {/* Camera preset switches & flight playback controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 bg-[#07101F] p-0.5 rounded-lg border border-slate-800">
                {CAMERA_PRESETS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => setCameraPreset(cam.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === cam.id
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Parvoz animatsiyasini davom ettirish' : 'Parvoz animatsiyasini pauza qilish'}
                className="p-1.5 rounded-lg bg-[#12223A] text-slate-200 hover:text-white hover:bg-[#182D4C] transition-colors cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setCameraPreset('tashkent')}
                aria-label="Kamerani Toshkent hubiga qaytarish"
                className="p-1.5 rounded-lg bg-[#12223A] text-slate-200 hover:text-white hover:bg-[#182D4C] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
