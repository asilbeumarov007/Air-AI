export type SegmentType = 'Turizm' | 'Biznes' | 'Diniy' | 'Tranzit' | 'Mehnat';

export interface RouteProfile {
  id: string;
  code: string;
  origin: string;
  destination: string;
  cityUz: string;
  countryUz: string;
  lat: number;
  lon: number;
  distanceKm: number;
  excelMape: number;
  aiMape: number;
  baseline12wExcel: number;
  baseT30BookingRate: number; // %
  baseSearchIndex: number; // 0-100
  avgTicketUsd: number;
  primarySegment: SegmentType;
  secondarySegment: SegmentType;
  defaultAircraft: string;
  defaultSeats: number;
  upgradeAircraft: string;
  upgradeSeats: number;
  marketTwinCode: string;
  marketTwinReasonUz: string;
  weeklySeasonality: number[]; // 12 multipliers averaging ~1.0
  corridorGroup: 'middle_east' | 'east_asia' | 'europe' | 'cis' | 'domestic';
}

export interface PresetScenario {
  id: string;
  code: string;
  titleUz: string;
  shortTitleUz: string;
  routeId: string;
  signalPercent: number;
  t30Delta: number;
  searchDelta: number;
  segment: SegmentType;
  headlineTextUz: string;
  eventSummaryUz: string;
  devilsAdvocateUz: string;
  bookingActionUz: string;
  featuredExactAiTotal?: number;
  featuredAttribution?: {
    mavsum: number;
    qidiruv: number;
    kalendar: number;
    bronVaNarx: number;
  };
}

export interface SystemPillar {
  number: string;
  id: string;
  titleUz: string;
  partnerPhraseUz: string;
  affectedRoleUz: string;
  currentPainUz: string;
  currentToolsUz: string;
  blindSpotUz: string;
  aeroDemandRoleUz: string;
  quantifiedGainUz: string;
  isPrimaryCore?: boolean;
}

export interface ComparisonRow {
  criterionUz: string;
  excelUz: string;
  globalRmsUz: string;
  aeroDemandUz: string;
}

export const TASHKENT_HUB = {
  code: 'TAS',
  cityUz: 'Toshkent',
  lat: 41.2579,
  lon: 69.2812,
};

export const ROUTES_DATA: RouteProfile[] = [
  {
    id: 'TAS-JED',
    code: 'TAS-JED',
    origin: 'TAS',
    destination: 'JED',
    cityUz: 'Jidda',
    countryUz: 'Saudiya Arabistoni',
    lat: 21.6796,
    lon: 39.1565,
    distanceKm: 3420,
    excelMape: 9.1,
    aiMape: 2.9,
    baseline12wExcel: 39779,
    baseT30BookingRate: 74,
    baseSearchIndex: 78,
    avgTicketUsd: 610,
    primarySegment: 'Diniy',
    secondarySegment: 'Turizm',
    defaultAircraft: 'Airbus A321neo LR',
    defaultSeats: 188,
    upgradeAircraft: 'Boeing 787-8 Dreamliner',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-KUL',
    marketTwinReasonUz: 'Diniy-mavsumiy oqim va guruhli bron dinamikasi bo‘yicha eng yaqin tarixiy egizak.',
    weeklySeasonality: [0.88, 0.94, 1.06, 1.18, 1.26, 1.22, 1.08, 0.98, 0.91, 0.85, 0.82, 0.82],
    corridorGroup: 'middle_east',
  },
  {
    id: 'TAS-PEK',
    code: 'TAS-PEK',
    origin: 'TAS',
    destination: 'PEK',
    cityUz: 'Pekin',
    countryUz: 'Xitoy',
    lat: 40.0799,
    lon: 116.6031,
    distanceKm: 3940,
    excelMape: 21.8,
    aiMape: 2.7,
    baseline12wExcel: 22999,
    baseT30BookingRate: 62,
    baseSearchIndex: 66,
    avgTicketUsd: 540,
    primarySegment: 'Turizm',
    secondarySegment: 'Biznes',
    defaultAircraft: 'Airbus A321neo LR',
    defaultSeats: 188,
    upgradeAircraft: 'Boeing 787-8 Dreamliner',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-ICN',
    marketTwinReasonUz: 'Viza yengillashuvi va biznes-turizm strukturali sakrashlari uchun Cold-Start egizak marshruti.',
    weeklySeasonality: [0.84, 0.89, 0.95, 1.03, 1.10, 1.15, 1.14, 1.08, 1.02, 0.96, 0.93, 0.91],
    corridorGroup: 'east_asia',
  },
  {
    id: 'TAS-SKD',
    code: 'TAS-SKD',
    origin: 'TAS',
    destination: 'SKD',
    cityUz: 'Samarqand',
    countryUz: 'O‘zbekiston',
    lat: 39.7005,
    lon: 66.9838,
    distanceKm: 268,
    excelMape: 10.0,
    aiMape: 2.6,
    baseline12wExcel: 28440,
    baseT30BookingRate: 68,
    baseSearchIndex: 72,
    avgTicketUsd: 78,
    primarySegment: 'Turizm',
    secondarySegment: 'Biznes',
    defaultAircraft: 'Airbus A320neo',
    defaultSeats: 150,
    upgradeAircraft: 'Airbus A321neo',
    upgradeSeats: 188,
    marketTwinCode: 'TAS-ALA',
    marketTwinReasonUz: 'Qisqa masofali forum va bayram cho‘qqilarini modellashtirish bo‘yicha tarixiy egizak.',
    weeklySeasonality: [0.86, 0.92, 1.08, 1.24, 1.19, 1.06, 0.98, 0.94, 0.92, 0.94, 0.95, 0.92],
    corridorGroup: 'domestic',
  },
  {
    id: 'TAS-IST',
    code: 'TAS-IST',
    origin: 'TAS',
    destination: 'IST',
    cityUz: 'Istanbul',
    countryUz: 'Turkiya',
    lat: 41.2753,
    lon: 28.7519,
    distanceKm: 3350,
    excelMape: 9.2,
    aiMape: 3.9,
    baseline12wExcel: 52180,
    baseT30BookingRate: 79,
    baseSearchIndex: 84,
    avgTicketUsd: 465,
    primarySegment: 'Turizm',
    secondarySegment: 'Tranzit',
    defaultAircraft: 'Boeing 787-8 Dreamliner',
    defaultSeats: 246,
    upgradeAircraft: 'Boeing 787-8 (+2 chastota/hafta)',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-DXB',
    marketTwinReasonUz: 'Yuqori chastotali xalqaro xab va tranzit ulanish dinamikasi bo‘yicha analog.',
    weeklySeasonality: [0.91, 0.94, 1.01, 1.08, 1.12, 1.14, 1.11, 1.05, 0.98, 0.91, 0.88, 0.87],
    corridorGroup: 'europe',
  },
  {
    id: 'TAS-DXB',
    code: 'TAS-DXB',
    origin: 'TAS',
    destination: 'DXB',
    cityUz: 'Dubay',
    countryUz: 'BAA',
    lat: 25.2532,
    lon: 55.3657,
    distanceKm: 2190,
    excelMape: 7.8,
    aiMape: 3.1,
    baseline12wExcel: 44620,
    baseT30BookingRate: 76,
    baseSearchIndex: 80,
    avgTicketUsd: 430,
    primarySegment: 'Turizm',
    secondarySegment: 'Biznes',
    defaultAircraft: 'Airbus A321neo LR',
    defaultSeats: 188,
    upgradeAircraft: 'Boeing 787-8 Dreamliner',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-IST',
    marketTwinReasonUz: 'Mavsumiy premium talab va dam olish paketlari elastikligi bo‘yicha analog.',
    weeklySeasonality: [0.95, 0.99, 1.05, 1.10, 1.08, 1.04, 0.98, 0.94, 0.92, 0.96, 0.99, 1.00],
    corridorGroup: 'middle_east',
  },
  {
    id: 'TAS-ICN',
    code: 'TAS-ICN',
    origin: 'TAS',
    destination: 'ICN',
    cityUz: 'Seul',
    countryUz: 'Janubiy Koreya',
    lat: 37.4602,
    lon: 126.4407,
    distanceKm: 4840,
    excelMape: 7.4,
    aiMape: 2.8,
    baseline12wExcel: 31850,
    baseT30BookingRate: 72,
    baseSearchIndex: 74,
    avgTicketUsd: 690,
    primarySegment: 'Biznes',
    secondarySegment: 'Mehnat',
    defaultAircraft: 'Boeing 787-8 Dreamliner',
    defaultSeats: 246,
    upgradeAircraft: 'Boeing 787-8 (+1 chastota/hafta)',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-PEK',
    marketTwinReasonUz: 'Sharqiy Osiyo koridoridagi uzoq masofali biznes va korporativ oqim analogi.',
    weeklySeasonality: [0.92, 0.95, 0.99, 1.04, 1.07, 1.09, 1.06, 1.03, 1.00, 0.96, 0.95, 0.94],
    corridorGroup: 'east_asia',
  },
  {
    id: 'TAS-LHR',
    code: 'TAS-LHR',
    origin: 'TAS',
    destination: 'LHR',
    cityUz: 'London',
    countryUz: 'Buyuk Britaniya',
    lat: 51.47,
    lon: -0.4543,
    distanceKm: 5280,
    excelMape: 6.9,
    aiMape: 3.2,
    baseline12wExcel: 19420,
    baseT30BookingRate: 70,
    baseSearchIndex: 65,
    avgTicketUsd: 780,
    primarySegment: 'Biznes',
    secondarySegment: 'Turizm',
    defaultAircraft: 'Boeing 787-8 Dreamliner',
    defaultSeats: 246,
    upgradeAircraft: 'Boeing 787-8 (+1 chastota/hafta)',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-FRA',
    marketTwinReasonUz: 'G‘arbiy Yevropa uzoq masofali biznes va madaniy turizm talabi bo‘yicha egizak.',
    weeklySeasonality: [0.89, 0.92, 0.97, 1.04, 1.09, 1.12, 1.10, 1.06, 1.01, 0.95, 0.93, 0.92],
    corridorGroup: 'europe',
  },
  {
    id: 'TAS-FRA',
    code: 'TAS-FRA',
    origin: 'TAS',
    destination: 'FRA',
    cityUz: 'Frankfurt',
    countryUz: 'Germaniya',
    lat: 50.0379,
    lon: 8.5622,
    distanceKm: 4650,
    excelMape: 6.5,
    aiMape: 2.7,
    baseline12wExcel: 21760,
    baseT30BookingRate: 71,
    baseSearchIndex: 67,
    avgTicketUsd: 715,
    primarySegment: 'Biznes',
    secondarySegment: 'Tranzit',
    defaultAircraft: 'Airbus A321neo LR',
    defaultSeats: 188,
    upgradeAircraft: 'Boeing 787-8 Dreamliner',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-LHR',
    marketTwinReasonUz: 'Yevropa tranzit-xab va ko‘rgazma-biznes safarlari bo‘yicha analog.',
    weeklySeasonality: [0.91, 0.93, 0.98, 1.03, 1.06, 1.08, 1.07, 1.04, 1.01, 0.97, 0.96, 0.96],
    corridorGroup: 'europe',
  },
  {
    id: 'TAS-DME',
    code: 'TAS-DME',
    origin: 'TAS',
    destination: 'DME',
    cityUz: 'Moskva',
    countryUz: 'Rossiya',
    lat: 55.4088,
    lon: 37.9063,
    distanceKm: 2800,
    excelMape: 6.2,
    aiMape: 2.4,
    baseline12wExcel: 58910,
    baseT30BookingRate: 81,
    baseSearchIndex: 86,
    avgTicketUsd: 295,
    primarySegment: 'Mehnat',
    secondarySegment: 'Biznes',
    defaultAircraft: 'Airbus A321neo',
    defaultSeats: 188,
    upgradeAircraft: 'Boeing 767-300ER',
    upgradeSeats: 264,
    marketTwinCode: 'TAS-LED',
    marketTwinReasonUz: 'MDH yuqori zichlikdagi muntazam yo‘lovchi oqimi bo‘yicha asosiy analog.',
    weeklySeasonality: [0.94, 0.96, 1.00, 1.04, 1.06, 1.07, 1.05, 1.02, 0.99, 0.96, 0.96, 0.95],
    corridorGroup: 'cis',
  },
  {
    id: 'TAS-LED',
    code: 'TAS-LED',
    origin: 'TAS',
    destination: 'LED',
    cityUz: 'Sankt-Peterburg',
    countryUz: 'Rossiya',
    lat: 59.8003,
    lon: 30.2625,
    distanceKm: 3390,
    excelMape: 6.6,
    aiMape: 2.9,
    baseline12wExcel: 34120,
    baseT30BookingRate: 75,
    baseSearchIndex: 73,
    avgTicketUsd: 330,
    primarySegment: 'Mehnat',
    secondarySegment: 'Turizm',
    defaultAircraft: 'Airbus A320neo',
    defaultSeats: 150,
    upgradeAircraft: 'Airbus A321neo',
    upgradeSeats: 188,
    marketTwinCode: 'TAS-DME',
    marketTwinReasonUz: 'Shimoliy yo‘nalishdagi mehnat va mavsumiy oqim analogi.',
    weeklySeasonality: [0.90, 0.93, 0.98, 1.03, 1.08, 1.11, 1.09, 1.04, 0.99, 0.96, 0.95, 0.94],
    corridorGroup: 'cis',
  },
  {
    id: 'TAS-ALA',
    code: 'TAS-ALA',
    origin: 'TAS',
    destination: 'ALA',
    cityUz: 'Almati',
    countryUz: 'Qozog‘iston',
    lat: 43.3521,
    lon: 77.0405,
    distanceKm: 670,
    excelMape: 6.1,
    aiMape: 2.1,
    baseline12wExcel: 37890,
    baseT30BookingRate: 77,
    baseSearchIndex: 75,
    avgTicketUsd: 165,
    primarySegment: 'Biznes',
    secondarySegment: 'Tranzit',
    defaultAircraft: 'Airbus A320neo',
    defaultSeats: 150,
    upgradeAircraft: 'Airbus A321neo',
    upgradeSeats: 188,
    marketTwinCode: 'TAS-SKD',
    marketTwinReasonUz: 'Markaziy Osiyo qisqa masofali biznes-shattl talabi bo‘yicha analog.',
    weeklySeasonality: [0.95, 0.97, 1.01, 1.04, 1.05, 1.04, 1.02, 1.00, 0.99, 0.98, 0.98, 0.97],
    corridorGroup: 'cis',
  },
  {
    id: 'TAS-KUL',
    code: 'TAS-KUL',
    origin: 'TAS',
    destination: 'KUL',
    cityUz: 'Kuala-Lumpur',
    countryUz: 'Malayziya',
    lat: 2.7456,
    lon: 101.7072,
    distanceKm: 5360,
    excelMape: 8.0,
    aiMape: 3.5,
    baseline12wExcel: 24530,
    baseT30BookingRate: 69,
    baseSearchIndex: 70,
    avgTicketUsd: 640,
    primarySegment: 'Turizm',
    secondarySegment: 'Diniy',
    defaultAircraft: 'Boeing 787-8 Dreamliner',
    defaultSeats: 246,
    upgradeAircraft: 'Boeing 787-8 (+1 chastota/hafta)',
    upgradeSeats: 246,
    marketTwinCode: 'TAS-JED',
    marketTwinReasonUz: 'Janubi-Sharqiy Osiyo ziyorat va qishki-bahorgi turizm talabi bo‘yicha analog.',
    weeklySeasonality: [0.93, 0.96, 1.02, 1.07, 1.11, 1.09, 1.05, 1.00, 0.96, 0.94, 0.94, 0.93],
    corridorGroup: 'east_asia',
  },
];

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'ext-01',
    code: 'EXT-01',
    titleUz: 'Ramazon Hayiti + Navro‘z to‘qnashuvi',
    shortTitleUz: 'EXT-01 · TAS-JED',
    routeId: 'TAS-JED',
    signalPercent: 28,
    t30Delta: 12,
    searchDelta: 19,
    segment: 'Diniy',
    headlineTextUz:
      '2026-yil 20-mart Ramazon Hayiti aynan Navro‘z bayrami bilan to‘qnashdi — ziyorat va oilaviy safarlar keskin oshmoqda.',
    eventSummaryUz:
      'Hijriy taqvim har yili ~11 kun oldinga siljiydi. Oddiy Excel o‘tgan yilgi kalendar sanasiga qaragani uchun 4–6 hafta oldin boshlanadigan talab sakrashini ko‘rmaydi.',
    devilsAdvocateUz:
      'Qarshi xavf: Saudiya aeroport slot cheklovi va charter raqobatchilarining qo‘shimcha reyslari real o‘sishni +28% dan +21% gacha cheklashi mumkin. Yuqori tarif sinflarini bosqichma-bosqich ochish tavsiya etiladi.',
    bookingActionUz:
      '4–6-haftalarda past tarif sinflarini (Q/T/V) yopib, B787-8 Dreamliner sig‘imini ustuvor qo‘yish.',
    featuredExactAiTotal: 49298,
    featuredAttribution: {
      mavsum: 34.4,
      qidiruv: 24.8,
      kalendar: 20.4,
      bronVaNarx: 20.4,
    },
  },
  {
    id: 'ext-02',
    code: 'EXT-02',
    titleUz: 'Xitoy 30 kunlik vizasiz rejimi + Codeshare',
    shortTitleUz: 'EXT-02 · TAS-PEK',
    routeId: 'TAS-PEK',
    signalPercent: 34,
    t30Delta: 18,
    searchDelta: 26,
    segment: 'Turizm',
    headlineTextUz:
      '2025-yil 1-iyundan O‘zbekiston–Xitoy 30 kunlik vizasiz rejimi va codeshare kelishuvi kuchga kirdi — Pekin yo‘nalishida strukturali sakrash.',
    eventSummaryUz:
      'Viza bekor qilinganda tarixiy jadval eskiradi (Excel MAPE 21.8%). Cold-Start Market Twin (TAS-ICN analogi) va qidiruv indeksi talabni 2.7% MAPE bilan ushlaydi.',
    devilsAdvocateUz:
      'Qarshi xavf: Xitoy aviakompaniyalarining demping narxlari va dastlabki oylardagi guruhli turlar kechikishi yuklamani P10 chegarasiga tushirishi mumkin. Haftalik T-30 nazorati zarur.',
    bookingActionUz:
      'A321neo LR dan Boeing 787-8 Dreamliner ga o‘tkazish va Pekin–Toshkent tranzit ulanishlarini ochish.',
    featuredExactAiTotal: 34911,
    featuredAttribution: {
      mavsum: 26.2,
      qidiruv: 29.4,
      kalendar: 27.8,
      bronVaNarx: 16.6,
    },
  },
  {
    id: 'ext-03',
    code: 'EXT-03',
    titleUz: 'Samarqand xalqaro sammiti va bahorgi forum',
    shortTitleUz: 'EXT-03 · TAS-SKD',
    routeId: 'TAS-SKD',
    signalPercent: 22,
    t30Delta: 14,
    searchDelta: 17,
    segment: 'Biznes',
    headlineTextUz:
      'Samarqandda xalqaro iqtisodiy sammit va Navro‘z turizm festivali — delegatsiyalar hamda xorijiy mehmonlar oqimi keskin ortdi.',
    eventSummaryUz:
      'Ichki va tranzit talab bir vaqtda oshadi. Oddiy Excel bu bir martalik forum ta’sirini 10.0% xatolik bilan o‘tkazib yuboradi, AeroDemand AI esa 2.6% MAPE bilan prognozlaydi.',
    devilsAdvocateUz:
      'Qarshi xavf: Afrosiyob tezyurar poyezdiga qo‘shimcha reyslar qo‘yilishi Toshkent–Samarqand ekonom sinfi talabining 5–7% qismini olib ketishi mumkin.',
    bookingActionUz:
      'Sammit haftalarida biznes-sinf kvotasini kengaytirish va A320neo o‘rniga A321neo qo‘yish.',
  },
];

export const UZBEKISTAN_AIRWAYS_PILLARS: SystemPillar[] = [
  {
    number: '01',
    id: 'network-schedule',
    titleUz: 'Marshrut tarmog‘i va jadval',
    partnerPhraseUz: 'Marshrut tarmog‘i va jadvalni rejalashtirish va optimallashtirish',
    affectedRoleUz: 'Tarmoq va jadvalni rejalashtirish mutaxassislari',
    currentPainUz:
      'Tarmoq va jadval ssenariylari asosan qo‘lda, tarqoq Excel fayllarda tayyorlanadi; muqobil chastota va ulanish variantlarini solishtirish bir necha kun oladi.',
    currentToolsUz: 'Sabre AirVision + Qo‘lda tuziladigan Excel jadval ssenariylari',
    blindSpotUz:
      'Jadval o‘zgartirilganda bitta yangilikning (viza yoki forum) qolgan 11 yo‘nalishga o‘zaro ta’siri (Ripple) tez hisoblanmaydi.',
    aeroDemandRoleUz:
      '12 yo‘nalish bo‘yicha Ripple effekti orqali qaysi koridorda chastota qo‘shish va qaysi ulanishlarni sinxronlash kerakligini 15 daqiqada ko‘rsatadi.',
    quantifiedGainUz: 'Muqobil ssenariy baholash tezligi 10x gacha oshadi',
  },
  {
    number: '02',
    id: 'passenger-demand',
    titleUz: 'Yo‘lovchilar talabi (Asosiy yadro)',
    partnerPhraseUz: 'Yo‘lovchilar talabini prognozlash va marshrut tarmog‘ini rivojlantirish',
    affectedRoleUz: 'Tarmoqni rejalashtirish va sotuv bo‘limi mutaxassisi',
    currentPainUz:
      'Talab prognozi o‘tgan yilgi xuddi shu sanaga (Excel YoY) tayanadi. Har yili ~11 kun siljiydigan Ramazon/Hayit, Xitoy vizasiz rejimi va forumlar qo‘lda solishtiriladi.',
    currentToolsUz: 'Tarixiy Excel jadvallari + Qo‘lda bayram, viza va qidiruv trendlarini kuzatish',
    blindSpotUz:
      '2026-yilda Ramazon Hayiti Navro‘z bilan to‘qnashganda va Xitoy 30 kunlik vizasiz rejimi ochilganda oddiy Excel xatoligi 9.1%–21.8% gacha sakrab ketdi.',
    aeroDemandRoleUz:
      '8-belgili Ridge ML + Tashqi signal tahlili + Cold-Start Market Twin orqali 12 haftalik P10–P90 prognozni ~3 barobar aniqroq (2.9% MAPE) chiqaradi.',
    quantifiedGainUz: 'MAPE 8.8% → 2.9% (~3x aniqroq) · Oyiga 27 soat tejaladi',
    isPrimaryCore: true,
  },
  {
    number: '03',
    id: 'commercial-performance',
    titleUz: 'Marshrutlarning tijoriy samaradorligi',
    partnerPhraseUz: 'Marshrut tarmog‘ining sotuvlari va tijoriy samaradorligini tahlil qilish',
    affectedRoleUz: 'Tijorat xizmati va daromad tahlilchilari',
    currentPainUz:
      'Sotuv, yuklama, daromad va ekspluatatsiya ma’lumotlari turli tizimlarda tarqalgan — qaysi marshrut daromad keltirayotganini kech ko‘rishadi.',
    currentToolsUz: 'PSS/RMS hisobotlari + Haftalik qo‘lda jamlanadigan BI/Excel jadvallar',
    blindSpotUz:
      'Talab sakrashi kech aniqlanganda arzon tarif sinflari (booking class) erta sotilib ketadi va yuqori daromadli yield yo‘qotiladi.',
    aeroDemandRoleUz:
      'Talab sakrashini 4–6 hafta oldin P10–P90 diapazonida ogohlantirib, tarif sinflarini o‘z vaqtida yopish/ochish bo‘yicha aniq tavsiya beradi.',
    quantifiedGainUz: 'Talab sakrashini 4–6 hafta oldin aniqlash orqali yield himoyasi',
  },
  {
    number: '04',
    id: 'capacity-fleet',
    titleUz: 'Tashish sig‘imlari va samolyotlar',
    partnerPhraseUz: 'Tashish sig‘imlari va havo kemalaridan foydalanishni rejalashtirish',
    affectedRoleUz: 'Park va tarmoqni rejalashtirish mutaxassislari',
    currentPainUz:
      'Marshrutga A320neo, A321neo LR yoki Boeing 787-8 Dreamliner qo‘yish qarori asosan ekspert bahosi va qo‘lda hisob-kitob bilan hal qilinadi.',
    currentToolsUz: 'Ekspert kengashi + Statik yuklama ko‘rsatkichlari',
    blindSpotUz:
      'Viza bekor bo‘lgan Pekin yoki Ramazon davridagi Jidda reyslarida kichik sig‘imli samolyot qolib ketib, minglab yo‘lovchi raqobatchilarga o‘tib ketadi.',
    aeroDemandRoleUz:
      'Prognoz qilingan 12 haftalik yuklama asosida A321neo LR → B787-8 kabi havo kemasi almashinuvini matematik asoslab tavsiya etadi.',
    quantifiedGainUz: 'Har bir koridor uchun ma’lumotga asoslangan sig‘im moslashuvi',
  },
  {
    number: '05',
    id: 'competitors-market',
    titleUz: 'Raqobatchilar va bozor muhiti',
    partnerPhraseUz: 'Raqobat muhiti va bozor holatini kuzatish',
    affectedRoleUz: 'Tijorat xizmati va strategik rejalashtirish',
    currentPainUz:
      'Raqobatchilar narxlari, yangi codeshare kelishuvlari, viza qarorlari va geosiyosiy xabarlar o‘nlab manbalarga sochilgan.',
    currentToolsUz: 'Yangilik portallari, Telegram kanallar, qo‘lda monitoring',
    blindSpotUz:
      'Matn ko‘rinishidagi bozor yangiliklari raqamli talab modeliga avtomatik o‘girilmaydi; Devil’s Advocate xavf tekshiruvi yo‘q.',
    aeroDemandRoleUz:
      'Tashqi matndan ta’sir %, segment (Turizm/Biznes/Diniy) va Devil’s Advocate qarshi xavfini chiqarib, yagona boshqaruv oynasiga jamlaydi.',
    quantifiedGainUz: 'Tashqi bozor signallari 10 soniyada raqamli modelga aylanadi',
  },
];

export const SYSTEM_COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterionUz: 'Ko‘chuvchi Ramazon va Navro‘z to‘qnashuvi',
    excelUz: 'O‘tgan yilgi sanaga qaraydi — 11 kunlik siljishni ko‘rmaydi (9.1% MAPE)',
    globalRmsUz: 'G‘arb bozorlari uchun sozlangan, mahalliy kalendar qatlamini qo‘lda kiritish kerak',
    aeroDemandUz: 'Hijriy + Navro‘z kalendar qatlami va Fourier mavsumiylik avtomatik ishlaydi (2.9% MAPE)',
  },
  {
    criterionUz: 'Yangi viza-free rejimlari (masalan, Xitoy 2025)',
    excelUz: 'Tarixiy baza eskiradi — xatolik 21.8% gacha sakraydi',
    globalRmsUz: 'Yangi rejim o‘rganilishi uchun 6–12 oylik tarix to‘planishini kutadi',
    aeroDemandUz: 'Cold-Start “Market Twin” + qidiruv indeksi birinchi haftadanoq 2.7% MAPE beradi',
  },
  {
    criterionUz: 'Tashqi yangiliklar va forumlar tahlili',
    excelUz: 'Qo‘lda o‘qib, taxminiy koeffitsiyent qo‘yiladi (oyiga ~28 soat)',
    globalRmsUz: 'Faqat ichki PNR va tarif tarixiga qaraydi, mahalliy forumlarni o‘qimaydi',
    aeroDemandUz: 'Matndan signal %, segment va Devil’s Advocate xavfini chiqarib Ridge ML ga uzatadi',
  },
  {
    criterionUz: 'Gallyutsinatsiyasiz shaffof hisob-kitob',
    excelUz: 'Formula shaffof, lekin murakkab 8-belgili bog‘liqlikni ushlay olmaydi',
    globalRmsUz: '“Qora quti” algoritm — mutaxassis nega raqam o‘zgarganini ko‘rmaydi',
    aeroDemandUz: 'Raqamni LLM emas 8-belgili Ridge ML hisoblaydi; har omil ulushi (%) ochiq ko‘rinadi',
  },
  {
    criterionUz: 'Joriy etish muddati va narxi',
    excelUz: 'Bepul, lekin yuqori xatolik va mutaxassis vaqti hisobiga qimmatga tushadi',
    globalRmsUz: 'Million dollarlik litsenziya va 9–12 oylik murakkab integratsiya',
    aeroDemandUz: 'Sabre/Amadeus o‘rnini bosmaydi — CSV/API bilan 1 haftada pilotga tushadi',
  },
  {
    criterionUz: 'Korporativ ma’lumot xavfsizligi',
    excelUz: 'Fayllar qo‘lma-qo‘l yuboriladi, versiya nazorati zaif',
    globalRmsUz: 'Tashqi bulut serverlariga bog‘liq',
    aeroDemandUz: 'To‘liq On-Premise: FastAPI va ML modeli Uzbekistan Airways ichki serverida ishlaydi',
  },
];

export const OPEN_TOURISM_GROWTH = [
  { year: '2023', touristsMln: 6.6, noteUz: 'Pandemiyadan keyingi tiklanish' },
  { year: '2024', touristsMln: 8.0, noteUz: '+21.2% xalqaro oqim o‘sishi' },
  { year: '2025', touristsMln: 11.7, noteUz: 'Viza-free va yangi xalqaro koridorlar (gov.uz)' },
];
