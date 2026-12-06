import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Lock, Server, Shield } from 'lucide-react';
import { calculatePilotRoi, formatUzNumber } from '../lib/forecastEngine';

const PILOT_WEEKS = [
  {
    week: '1-hafta',
    title: 'Ma’lumot ulash',
    detail:
      '3 ta ustuvor yo‘nalish (masalan TAS-JED, TAS-PEK, TAS-IST) bo‘yicha anonimlashtirilgan 2 yillik CSV eksportini ulash.',
  },
  {
    week: '2-hafta',
    title: 'On-premise tekshiruv',
    detail:
      'Uzbekistan Airways ichki serverida parallel holdout backtest o‘tkazish va mavjud Excel prognozi bilan aniqlikni o‘lchash.',
  },
  {
    week: '3-hafta',
    title: 'Natija va brifing',
    detail:
      'Tarmoqni rejalashtirish va sotuv bo‘limiga haftalik Telegram brifing hamda 1-klik PDF hisobotni topshirish.',
  },
];

const ADOPTION_PILLARS = [
  {
    icon: Clock,
    title: '1 haftada ishga tushadi',
    desc: 'Million dollarlik litsenziya va 1 yillik integratsiya o‘rniga oddiy CSV/API bilan darhol pilot.',
  },
  {
    icon: Shield,
    title: 'Mintaqaviy kontekst',
    desc: 'Global tizimlar ko‘rmaydigan Ramazon siljishi, Xitoy/MDH vizalari va mahalliy forumlarni tushunadi.',
  },
  {
    icon: Server,
    title: 'Gallyutsinatsiyasiz AI',
    desc: 'Raqamlarni LLM emas, 8-belgili Ridge ML hisoblaydi; AI esa sabab va Devil’s Advocate xavfini beradi.',
  },
  {
    icon: Lock,
    title: 'On-premise xavfsizlik',
    desc: 'Korporativ sir tashqariga chiqmaydi — FastAPI va ML modeli kompaniya ichki serverida ishlaydi.',
  },
];

export function PilotAndRoiSection() {
  // Interactive ROI Calculator State (defaults match Slide 8 exact hypothesis)
  const [monthlyCycles, setMonthlyCycles] = useState(4);
  const [manualHours, setManualHours] = useState(7);
  const [monitoredRoutes, setMonitoredRoutes] = useState(12);

  // Pilot Request Form State with proper validation
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Tarmoqni rejalashtirish va sotuv');
  const [email, setEmail] = useState('');
  const [priorityRoutes, setPriorityRoutes] = useState('TAS-JED, TAS-PEK, TAS-IST');
  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    email?: string;
  }>({});
  const [submittedRecord, setSubmittedRecord] = useState<{
    fullName: string;
    department: string;
    email: string;
    priorityRoutes: string;
  } | null>(null);

  const roi = useMemo(
    () =>
      calculatePilotRoi({
        monthlyCycles,
        manualHoursPerCycle: manualHours,
        aiHoursPerCycle: 0.25,
        monitoredRoutes,
      }),
    [monthlyCycles, manualHours, monitoredRoutes],
  );

  const handleSubmitPilot = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { fullName?: string; email?: string } = {};

    if (fullName.trim().length < 2) {
      errors.fullName = 'Iltimos, ism va familiyangizni kiriting.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.email = 'To‘g‘ri korporativ email manzilini kiriting (masalan: ism@uzairways.com).';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmittedRecord({
      fullName: fullName.trim(),
      department,
      email: email.trim(),
      priorityRoutes: priorityRoutes.trim() || 'TAS-JED, TAS-PEK, TAS-IST',
    });
  };

  return (
    <section
      id="pilot-rejasi"
      className="scroll-mt-20 py-20 lg:py-28 border-t border-slate-800/80"
      aria-labelledby="pilot-title"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-teal-400">
            04. Samara va joriy etish · 3 haftalik on-premise pilot
          </p>
          <h2
            id="pilot-title"
            className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
          >
            Nega Uzbekistan Airways aynan AeroDemand AI’ni joriy etishi kerak?
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            Mavjud Sabre/Amadeus infratuzilmasini buzmasdan, atigi 3 haftada real ma’lumotlar
            asosida aniqlik va mutaxassis vaqti tejalishini isbotlovchi xavfsiz pilot dasturi.
          </p>
        </div>

        {/* 4 Core Strategic Differentiators (Slide 9) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ADOPTION_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl bg-[#0B1628] border border-slate-800/90 p-5"
              >
                <Icon className="w-5 h-5 text-teal-400" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* 3-Week Pilot Timeline */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {PILOT_WEEKS.map((step) => (
            <div
              key={step.week}
              className="rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6"
            >
              <span className="font-mono text-xs text-amber-400">{step.week}</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>

        {/* Interactive ROI Calculator + Pilot Request Form */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Time & Yield ROI Calculator (6 cols) */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-sky-400">
                Vaqt va tijoriy samara kalkulyatori
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                Operatsiyalar soni × (oldin − keyin) = bo‘shagan soatlar
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Standart formula: oyiga 4 ta rejalashtirish sikli × (7 soat qo‘lda − 0.25 soat AI) =
                27 soat/oy. Parametrlarni o‘zgartirib ko‘ring.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="roi-cycles" className="text-slate-300">
                      Oyiga rejalashtirish sikllari soni
                    </label>
                    <span className="font-mono text-white tabular-nums">{monthlyCycles} sikl</span>
                  </div>
                  <input
                    id="roi-cycles"
                    type="range"
                    min={1}
                    max={8}
                    value={monthlyCycles}
                    onChange={(e) => setMonthlyCycles(Number(e.target.value))}
                    className="mt-2 w-full aero-range"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="roi-hours" className="text-slate-300">
                      Har bir siklda qo‘lda Excel tahlili
                    </label>
                    <span className="font-mono text-white tabular-nums">{manualHours} soat</span>
                  </div>
                  <input
                    id="roi-hours"
                    type="range"
                    min={3}
                    max={14}
                    value={manualHours}
                    onChange={(e) => setManualHours(Number(e.target.value))}
                    className="mt-2 w-full aero-range"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="roi-routes" className="text-slate-300">
                      Kuzatiladigan yo‘nalishlar soni
                    </label>
                    <span className="font-mono text-white tabular-nums">
                      {monitoredRoutes} yo‘nalish
                    </span>
                  </div>
                  <input
                    id="roi-routes"
                    type="range"
                    min={3}
                    max={24}
                    value={monitoredRoutes}
                    onChange={(e) => setMonitoredRoutes(Number(e.target.value))}
                    className="mt-2 w-full aero-range"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-3 gap-4 tabular-nums">
              <div>
                <p className="text-xs text-slate-400">Oylik tejam</p>
                <p
                  className="mt-1 font-mono text-2xl font-semibold text-teal-300"
                  data-testid="roi-monthly-hours"
                >
                  {roi.monthlySavedHours} soat
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Yillik tejam</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-white">
                  ~{roi.yearlySavedHours} soat
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Yield himoyasi (gipoteza)</p>
                <p className="mt-1 font-mono text-xl font-semibold text-amber-300">
                  +${formatUzNumber(roi.estimatedAnnualYieldProtectionUsd)}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Validated Pilot Application Form (6 cols) */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0B1628] border border-slate-800/90 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-teal-400">Pilot ishga tushirish so‘rovi</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                3 haftalik on-premise pilotni boshlang
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Bo‘lim va 3 ta ustuvor yo‘nalishni belgilang — anonimlashtirilgan CSV asosida
                parallel holdout test tayyorlaymiz.
              </p>

              {submittedRecord ? (
                <div
                  className="mt-6 rounded-xl bg-[#0D2733] border border-teal-500/45 p-5"
                  role="status"
                  data-testid="pilot-confirmation"
                >
                  <div className="flex items-center gap-2 text-teal-300 font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>Pilot so‘rovingiz qabul qilindi</span>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                    Rahmat, <strong>{submittedRecord.fullName}</strong> ({submittedRecord.department}
                    ). <strong>{submittedRecord.priorityRoutes}</strong> yo‘nalishlari bo‘yicha
                    on-premise pilot brifingi <strong>{submittedRecord.email}</strong> manziliga
                    tayyorlandi.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRecord(null);
                      setFullName('');
                      setEmail('');
                    }}
                    className="mt-4 text-xs font-medium text-teal-300 hover:text-teal-200 underline cursor-pointer"
                  >
                    Yangi so‘rov yuborish
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitPilot} noValidate className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="pilot-name" className="block text-xs font-medium text-slate-300">
                      Ism va familiya
                    </label>
                    <input
                      id="pilot-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (formErrors.fullName) setFormErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Masalan: Azizbek Karimov"
                      className="mt-1.5 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                    />
                    {formErrors.fullName && (
                      <p className="mt-1.5 text-xs text-rose-400" role="alert">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pilot-dept" className="block text-xs font-medium text-slate-300">
                        Bo‘lim
                      </label>
                      <select
                        id="pilot-dept"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="mt-1.5 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
                      >
                        <option value="Tarmoqni rejalashtirish va sotuv">
                          Tarmoqni rejalashtirish va sotuv
                        </option>
                        <option value="Tijorat xizmati va Revenue Management">
                          Tijorat xizmati va Revenue Management
                        </option>
                        <option value="Park va tashish sig‘imlari">
                          Park va tashish sig‘imlari
                        </option>
                        <option value="Raqamli transformatsiya / IT">
                          Raqamli transformatsiya / IT
                        </option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pilot-email" className="block text-xs font-medium text-slate-300">
                        Korporativ email
                      </label>
                      <input
                        id="pilot-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="ism@uzairways.com"
                        className="mt-1.5 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                      />
                      {formErrors.email && (
                        <p className="mt-1.5 text-xs text-rose-400" role="alert">
                          {formErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pilot-routes" className="block text-xs font-medium text-slate-300">
                      Pilot uchun 3 ta ustuvor yo‘nalish
                    </label>
                    <input
                      id="pilot-routes"
                      type="text"
                      value={priorityRoutes}
                      onChange={(e) => setPriorityRoutes(e.target.value)}
                      className="mt-1.5 w-full rounded-xl bg-[#07101F] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm py-3 px-5 transition-colors cursor-pointer"
                  >
                    3 haftalik pilotni so‘rash
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
