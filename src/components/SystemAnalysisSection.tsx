import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Layers, ShieldCheck, X } from 'lucide-react';
import {
  SYSTEM_COMPARISON_ROWS,
  UZBEKISTAN_AIRWAYS_PILLARS,
} from '../lib/routesData';

export function SystemAnalysisSection() {
  const [activePillarId, setActivePillarId] = useState<string>('passenger-demand');
  const activePillar =
    UZBEKISTAN_AIRWAYS_PILLARS.find((p) => p.id === activePillarId) ??
    UZBEKISTAN_AIRWAYS_PILLARS[1];

  return (
    <section
      id="tizim-tahlili"
      className="scroll-mt-20 py-20 lg:py-28 border-t border-slate-800/80"
      aria-labelledby="tizim-tahlili-title"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-teal-400 tracking-wide">
            01. Tizim tahlili · Uzbekistan Airways tijorat arxitekturasi
          </p>
          <h2
            id="tizim-tahlili-title"
            className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
          >
            Uzbekistan Airways butun tizimidagi 5 ta bo‘g‘in va ularning ko‘r nuqtasi
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            Aviakompaniya jadval, talab, daromad, havo kemalari parki va bozor monitoringini
            boshqarishda Sabre/Amadeus hamda qo‘lda yuritiladigan Excel jadvallariga tayanadi.
            AeroDemand AI mavjud global tizimlarni almashtirmaydi — balki ular ko‘rmaydigan
            mintaqaviy talab qatlamini yopib, barcha 5 ta bo‘g‘inni aniq prognoz bilan ta’minlaydi.
          </p>
        </div>

        {/* Interactive 5-Pillar Diagnostic Split */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: 5 Partner Challenges Selector */}
          <div
            className="lg:col-span-5 flex flex-col gap-2.5"
            role="tablist"
            aria-label="Uzbekistan Airways 5 ta tizim bo‘g‘ini"
          >
            {UZBEKISTAN_AIRWAYS_PILLARS.map((pillar) => {
              const selected = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-all duration-200 cursor-pointer ${
                    selected
                      ? 'bg-[#102038] border-teal-500/70 text-white'
                      : 'bg-[#0B1628] border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-[#0E1C33]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono text-teal-400">{pillar.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pillar.affectedRoleUz}</span>
                      </div>
                      <p className="mt-1.5 font-display text-base font-semibold text-white">
                        {pillar.titleUz}
                      </p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 ${
                        selected ? 'text-teal-400 translate-x-0.5' : 'text-slate-600'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Deep System Diagnostic Card */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col h-full justify-between gap-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono text-teal-400">Vazifa #{activePillar.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePillar.partnerPhraseUz}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                    {activePillar.titleUz}
                  </h3>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="rounded-xl bg-[#07101F] border border-slate-800/80 p-4">
                      <p className="text-xs font-medium text-rose-400">
                        Hozirgi tizimdagi og‘riqli nuqta
                      </p>
                      <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                        {activePillar.currentPainUz}
                      </p>
                      <p className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                        Mavjud vosita: {activePillar.currentToolsUz}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#07101F] border border-slate-800/80 p-4">
                      <p className="text-xs font-medium text-amber-400">
                        Global tizimlarning ko‘r nuqtasi
                      </p>
                      <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                        {activePillar.blindSpotUz}
                      </p>
                    </div>
                  </div>
                </div>

                {/* AeroDemand AI Resolution Block */}
                <div className="rounded-xl bg-[#0E2438] border border-teal-500/35 p-5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 text-xs font-medium text-teal-300">
                      <Layers className="w-4 h-4 text-teal-400 shrink-0" />
                      <span>AeroDemand AI qanday yechim beradi</span>
                    </div>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {activePillar.quantifiedGainUz}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-100 leading-relaxed">
                    {activePillar.aeroDemandRoleUz}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Architectural Comparison Matrix: Excel vs Sabre/Amadeus vs AeroDemand AI */}
        <div className="mt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-sky-400">
                Qiyosiy arxitektura tahlili
              </p>
              <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-white">
                Nega AeroDemand AI mavjud yondashuvlardan ustun?
              </h3>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              Sabre / Amadeus o‘rnini bosish emas — ularning mintaqaviy ko‘r nuqtasini 1 haftada
              yopuvchi gallyutsinatsiyasiz kopilot.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-800/90 bg-[#0B1628]">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-4 px-5 w-[22%]">Baholash mezoni</th>
                  <th className="py-4 px-5 w-[25%]">Oddiy Excel (YoY)</th>
                  <th className="py-4 px-5 w-[25%]">Sabre / Amadeus (Global RMS)</th>
                  <th className="py-4 px-5 w-[28%] text-teal-300 bg-teal-500/8">
                    AeroDemand AI Kopilot
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {SYSTEM_COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterionUz} className="hover:bg-[#0F1E34]/60 transition-colors">
                    <td className="py-4 px-5 font-medium text-white align-top">
                      {row.criterionUz}
                    </td>
                    <td className="py-4 px-5 text-slate-400 align-top">
                      <span className="inline-flex items-start gap-2">
                        <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{row.excelUz}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-300 align-top">{row.globalRmsUz}</td>
                    <td className="py-4 px-5 text-slate-100 bg-teal-500/6 align-top">
                      <span className="inline-flex items-start gap-2">
                        <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{row.aeroDemandUz}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3-Step Core AI Justification Strip (Slide 4) */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl bg-[#0B1628] border border-slate-800/80 p-5">
              <p className="text-xs font-mono text-sky-400">1. Tashqi Matn → Signal</p>
              <h4 className="mt-2 font-display text-lg font-semibold text-white">
                Yangilikdan raqamli signal ajratish
              </h4>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Viza qarori, forum va geosiyosiy xabarlarni o‘qib, ta’sir %, segment
                (Turizm/Biznes/Diniy) va Devil’s Advocate qarshi xavfini chiqaradi.
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1628] border border-slate-800/80 p-5">
              <p className="text-xs font-mono text-teal-400">2. 8-Belgili Ridge ML</p>
              <h4 className="mt-2 font-display text-lg font-semibold text-white">
                Gallyutsinatsiyasiz matematika
              </h4>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                LLM raqam to‘qimaydi — Ridge ML T-30 bron sur’ati, qidiruv indeksi va Fourier
                mavsumiylikni hisoblab, har omil ulushini (%) ochiq ko‘rsatadi.
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1628] border border-slate-800/80 p-5">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3. Cold-Start Market Twin</span>
              </div>
              <h4 className="mt-2 font-display text-lg font-semibold text-white">
                Egizak marshrut va 12-yo‘nalish Ripple
              </h4>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Viza rejimi keskin o‘zgarganda tarixiy egizak marshrutni topadi va bitta
                yangilikning barcha 12 yo‘nalishga zanjirli ta’sirini baholaydi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
