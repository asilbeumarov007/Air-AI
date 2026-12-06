import { useState } from 'react';
import { ArrowUpRight, Database } from 'lucide-react';
import { OPEN_TOURISM_GROWTH, ROUTES_DATA } from '../lib/routesData';
import { formatUzNumber, getAverageBacktestMape } from '../lib/forecastEngine';

interface BacktestProofSectionProps {
  onInspectRouteInSimulator: (routeId: string) => void;
}

const HIGHLIGHT_BENCHMARKS = [
  {
    id: 'AVG',
    label: 'O‘rtacha (12 yo‘nalish)',
    excelMape: 8.8,
    aiMape: 2.9,
    noteUz: '~3 barobar aniqroq',
  },
  {
    id: 'TAS-PEK',
    label: 'TAS-PEK (Xitoy vizasi)',
    excelMape: 21.8,
    aiMape: 2.7,
    noteUz: '8.1x kam xatolik',
  },
  {
    id: 'TAS-JED',
    label: 'TAS-JED (Ramazon siljishi)',
    excelMape: 9.1,
    aiMape: 2.9,
    noteUz: '3.1x kam xatolik',
  },
  {
    id: 'TAS-SKD',
    label: 'TAS-SKD (Sammit & Navro‘z)',
    excelMape: 10.0,
    aiMape: 2.6,
    noteUz: '3.8x kam xatolik',
  },
  {
    id: 'TAS-IST',
    label: 'TAS-IST (Istanbul)',
    excelMape: 9.2,
    aiMape: 3.9,
    noteUz: '2.4x kam xatolik',
  },
];

export function BacktestProofSection({
  onInspectRouteInSimulator,
}: BacktestProofSectionProps) {
  const [tableFilter, setTableFilter] = useState<'all' | 'high_shock'>('all');
  const avg = getAverageBacktestMape();

  const visibleRoutes =
    tableFilter === 'high_shock'
      ? ROUTES_DATA.filter((r) => r.excelMape >= 8.0)
      : ROUTES_DATA;

  return (
    <section
      id="backtest-isboti"
      className="scroll-mt-20 py-20 lg:py-28 border-t border-slate-800/80"
      aria-labelledby="backtest-title"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-teal-400">
            03. O‘lchangan isbot · 2026-yilgi 47 haftalik holdout backtest
          </p>
          <h2
            id="backtest-title"
            className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
          >
            Barcha 12 yo‘nalishda oddiy Exceldan ~{avg.improvementX} barobar kam xatolik
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            2023–2026-yillar oralig‘idagi 2 448 ta haftalik yozuv ustida o‘tkazilgan holdout
            sinovida AeroDemand AI barcha marshrutlarda 2.1%–3.9% MAPE oralig‘iga tushdi. Eng katta
            yutuq viza va ko‘chuvchi bayramlar kabi strukturali o‘zgarishlarda qayd etildi.
          </p>
        </div>

        {/* Highlight Visual Comparison + Open Source Transparency */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Comparative Horizontal Bar Chart (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-white">
                  Xatolik taqqoslashi (MAPE % · pastroq yaxshiroq)
                </h3>
                <div className="flex items-center gap-4 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                    Oddiy Excel
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-teal-400 inline-block" />
                    AeroDemand AI
                  </span>
                </div>
              </div>

              <div className="mt-7 space-y-5">
                {HIGHLIGHT_BENCHMARKS.map((row) => {
                  const excelWidth = Math.min(100, (row.excelMape / 23) * 100);
                  const aiWidth = Math.min(100, (row.aiMape / 23) * 100);
                  return (
                    <div key={row.id}>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-white">{row.label}</span>
                        <span className="font-mono text-xs text-amber-300 tabular-nums">
                          {row.noteUz}
                        </span>
                      </div>

                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-3 rounded-full bg-slate-900 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-rose-500/90"
                              style={{ width: `${excelWidth}%` }}
                            />
                          </div>
                          <span className="w-20 text-right font-mono text-xs text-rose-300 tabular-nums">
                            Excel {row.excelMape.toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-3 rounded-full bg-slate-900 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-teal-400"
                              style={{ width: `${aiWidth}%` }}
                            />
                          </div>
                          <span className="w-20 text-right font-mono text-xs text-teal-300 font-semibold tabular-nums">
                            AI {row.aiMape.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-slate-400 leading-relaxed">
              Eslatma: Ushbu ko‘rsatkichlar 2023–2026 ochiq faktlar asosidagi sintetik holdout
              backtest natijasidir; 3 haftalik pilot davomida Uzbekistan Airways’ning real CSV
              eksporti bilan qayta o‘lchanadi.
            </p>
          </div>

          {/* Right: Open Data Transparency & Tourism Growth (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ochiq manbalar shaffofligi · Maxfiy ma’lumot yo‘q</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Har bir raqam ochiq faktlarga tayangan
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-white">12 ta real yo‘nalish va koordinata:</strong>{' '}
                  TAS–IST, DXB, JED, PEK, ICN, LHR, FRA, DME, LED, ALA, KUL, SKD.
                </li>
                <li>
                  <strong className="text-white">2023–2026 Ramazon / Hayit (timeanddate.com):</strong>{' '}
                  har yili ~11 kun siljish va 2026-yil 20-martda Navro‘z bilan to‘qnashuv.
                </li>
                <li>
                  <strong className="text-white">O‘zbekiston–Xitoy vizasiz rejimi:</strong>{' '}
                  2025-yil 1-iyundan 30 kunlik vizasiz kirish (tashkenttimes.uz).
                </li>
                <li>
                  <strong className="text-white">2 448 haftalik yozuv:</strong> 2023-01-02 dan
                  2026-11-23 gacha T-30 bron sur’ati, qidiruv indeksi, narx va voqea teglari.
                </li>
              </ul>
            </div>

            {/* Tourism Inflow Proof Card */}
            <div className="rounded-xl bg-[#07101F] border border-slate-800/80 p-4">
              <p className="text-xs font-medium text-slate-400">
                O‘zbekistonga xorijiy turistlar oqimi (gov.uz / dunyo.info)
              </p>
              <div className="mt-3.5 grid grid-cols-3 gap-3">
                {OPEN_TOURISM_GROWTH.map((item) => (
                  <div key={item.year} className="rounded-lg bg-[#0D1A2F] p-3 border border-slate-800/70">
                    <span className="font-mono text-xs text-slate-400">{item.year}</span>
                    <p className="mt-1 font-mono text-lg font-semibold text-teal-300 tabular-nums">
                      {item.touristsMln} mln
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-slate-400">
                Turistlar oqimi 2 yilda +77% ga oshgani sababli o‘tgan yilgi Excel bazasi doimiy
                ravishda orqada qolmoqda.
              </p>
            </div>
          </div>
        </div>

        {/* Full 12-Route Holdout Backtest Table */}
        <div className="mt-12 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Barcha 12 yo‘nalish bo‘yicha 2026 holdout natijalari
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Istalgan marshrut qatorini bosib, uni Jonli Simulyator va 3D Globusda oching
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#07101F] border border-slate-800">
              <button
                type="button"
                onClick={() => setTableFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  tableFilter === 'all'
                    ? 'bg-teal-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Barcha 12 yo‘nalish
              </button>
              <button
                type="button"
                onClick={() => setTableFilter('high_shock')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  tableFilter === 'high_shock'
                    ? 'bg-teal-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Yuqori xatolikli (≥8% Excel)
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-3 px-3">Yo‘nalish</th>
                  <th className="py-3 px-3">Segment</th>
                  <th className="py-3 px-3 text-right">12 haftalik baza</th>
                  <th className="py-3 px-3 text-right">Excel MAPE</th>
                  <th className="py-3 px-3 text-right">AeroDemand AI</th>
                  <th className="py-3 px-3 text-right">Aniqlik yutug‘i</th>
                  <th className="py-3 px-3 text-right">Harakat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm tabular-nums">
                {visibleRoutes.map((route) => {
                  const gain = (route.excelMape / route.aiMape).toFixed(1);
                  return (
                    <tr key={route.id} className="hover:bg-[#102038]/60 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-mono text-white font-medium">{route.code}</span>
                        <span className="ml-2 text-slate-400 text-xs">{route.cityUz}</span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-300">
                        {route.primarySegment} · {route.secondarySegment}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300">
                        {formatUzNumber(route.baseline12wExcel)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-rose-300">
                        {route.excelMape.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-teal-300 font-semibold">
                        {route.aiMape.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-amber-300">
                        {gain}x aniqroq
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectRouteInSimulator(route.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap"
                        >
                          Sinash
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
