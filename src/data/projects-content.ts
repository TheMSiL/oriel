/**
 * Авторський контент чотирьох житлових комплексів ORIEL.
 *
 * Це єдине джерело правди і для `prisma/seed.ts`, і для генератора зображень
 * (`scripts/generate-assets.ts`): геометрія генплану, фасадів і планів поверхів
 * береться звідси, тому SVG-підкладка завжди збігається з інтерактивним overlay.
 *
 * Уся географія, назви районів та інфраструктурні об'єкти — вигадані.
 */

export const MASTERPLAN_VIEWBOX = '0 0 1600 1000';
export const FACADE_VIEWBOX = '0 0 900 1200';

export type ProjectStatusValue = 'ANNOUNCED' | 'IN_PROGRESS' | 'COMMISSIONING' | 'COMPLETED';
export type ProjectClassValue = 'BUSINESS' | 'PREMIUM';
export type BuildingStatusValue = 'FOUNDATION' | 'FRAME' | 'FACADE' | 'FINISHING' | 'COMPLETED';
export type MediaCategoryValue =
  'EXTERIOR' | 'TERRITORY' | 'LOBBY' | 'APARTMENTS' | 'VIEWS' | 'EVENING';
export type InfrastructureCategoryValue =
  | 'SCHOOL'
  | 'KINDERGARTEN'
  | 'CAFE'
  | 'RESTAURANT'
  | 'SUPERMARKET'
  | 'SPORT'
  | 'MEDICAL'
  | 'PARK'
  | 'TRANSPORT'
  | 'METRO'
  | 'MALL';

export type BuildingContent = {
  code: string;
  name: string;
  number: number;
  status: BuildingStatusValue;
  floorsCount: number;
  sectionsCount: number;
  completionYear: number;
  completionQuarter: number;
  /** Тип планування поверху з `floor-layouts.ts` */
  layoutId: string;
  /** Полігон на генплані у координатах MASTERPLAN_VIEWBOX */
  shapePoints: string;
  labelX: number;
  labelY: number;
  description: string;
  /** Частка проданих квартир — керує розподілом статусів у seed */
  soldRatio: number;
};

/** Об'єкт на генплані, що не є будинком: парк, майданчик, паркінг тощо. */
export type MasterplanFeature = {
  kind:
    | 'park'
    | 'playground'
    | 'sport'
    | 'parking'
    | 'commerce'
    | 'lobby'
    | 'water'
    | 'plaza'
    | 'garden';
  label: string;
  shapePoints: string;
  labelX: number;
  labelY: number;
};

export type GalleryItem = {
  category: MediaCategoryValue;
  alt: string;
  caption?: string;
  /** Варіант сцени для генератора зображень */
  scene: string;
};

export type InfrastructureItem = {
  name: string;
  category: InfrastructureCategoryValue;
  walkMinutes: number;
  driveMinutes?: number;
  distanceM: number;
  description?: string;
  /** Зсув від центру ЖК у градусах, щоб точки лягли навколо комплексу */
  dLat: number;
  dLng: number;
};

export type CommercialContent = {
  number: string;
  buildingCode: string;
  purpose: 'RETAIL' | 'OFFICE' | 'RESTAURANT' | 'SERVICE' | 'SHOWROOM';
  area: number;
  floorNumber: number;
  ceilingHeight: number;
  powerKw: number;
  hasSeparateEntrance: boolean;
  hasShopWindow: boolean;
  hasVentilation: boolean;
  description: string;
};

export type ProjectContent = {
  slug: string;
  name: string;
  nameUk: string;
  tagline: string;
  district: string;
  address: string;
  status: ProjectStatusValue;
  class: ProjectClassValue;
  concept: string;
  description: string;
  architect: string;
  completionYear: number;
  completionQuarter: number;
  landAreaHa: number;
  greenAreaHa: number;
  parkingPlaces: number;
  ceilingHeight: number;
  latitude: number;
  longitude: number;
  /** Базова ціна за м² у копійках */
  basePricePerSqmMinor: number;
  /** Палітра сцени для генератора зображень */
  palette: 'verde' | 'solea' | 'corte' | 'riva';
  seoTitle: string;
  seoDescription: string;
  buildings: BuildingContent[];
  masterplanFeatures: MasterplanFeature[];
  highlights: { title: string; value: string; description: string; icon: string }[];
  faqs: { question: string; answer: string }[];
  gallery: GalleryItem[];
  infrastructure: InfrastructureItem[];
  commercial: CommercialContent[];
  /** Етапи робіт для стрічки будівництва */
  constructionStages: string[];
};

export const PROJECTS: ProjectContent[] = [
  // ───────────────────────────────────────────────────────────────────────────
  // VERDE
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'verde',
    name: 'VERDE',
    nameUk: 'ВЕРДЕ',
    tagline: 'Квартал усередині парку',
    district: 'Липова Алея',
    address: 'вул. Липова Алея, 22',
    status: 'IN_PROGRESS',
    class: 'PREMIUM',
    description:
      'Три корпуси, розставлені так, що жоден не дивиться у вікна іншого. Центр ділянки віддано під приватний парк.',
    concept: [
      'VERDE починався з питання: скільки землі можна не забудувати. Відповідь — 1,4 гектара. Саме стільки в центрі ділянки віддано під приватний парк із дорослими деревами, які пересаджували з розсадника, а не саджали саджанцями.',
      'Три корпуси розставлені по периметру та розвернуті так, що жодне вікно не дивиться у вікно сусіда. Між ними — не проїзди, а пішохідні маршрути. Автомобіль заїжджає в підземний паркінг з вулиці й більше не з’являється на території.',
      'Перші поверхи — квартири з власними терасами й виходом просто в озеленення. Матеріали фасаду обрані за станом через п’ятнадцять років: світлий клінкер, дерево твердих порід, бронзований метал, який темнішає рівномірно.',
    ].join('\n\n'),
    architect: 'Бюро Nordwerk Architects',
    completionYear: 2027,
    completionQuarter: 2,
    landAreaHa: 3.8,
    greenAreaHa: 1.4,
    parkingPlaces: 420,
    ceilingHeight: 3.2,
    latitude: 50.4432,
    longitude: 30.5102,
    basePricePerSqmMinor: 7_800_000,
    palette: 'verde',
    seoTitle: 'ЖК VERDE — квартал усередині парку в районі Липова Алея',
    seoDescription:
      'Преміальний житловий комплекс VERDE: 3 корпуси, приватний парк 1,4 га, стелі 3,2 м, підземний паркінг, двір без автомобілів. Здача — II квартал 2027.',
    buildings: [
      {
        code: 'B1',
        name: 'Корпус 1',
        number: 1,
        status: 'FACADE',
        floorsCount: 9,
        sectionsCount: 3,
        completionYear: 2026,
        completionQuarter: 4,
        layoutId: 'verde-a',
        shapePoints: '170,170 560,170 560,430 170,430',
        labelX: 365,
        labelY: 300,
        description:
          'Найближчий до парку корпус. Лобі подвійної висоти з панорамним склінням у зелень.',
        soldRatio: 0.62,
      },
      {
        code: 'B2',
        name: 'Корпус 2',
        number: 2,
        status: 'FRAME',
        floorsCount: 12,
        sectionsCount: 2,
        completionYear: 2027,
        completionQuarter: 2,
        layoutId: 'verde-b',
        shapePoints: '1060,190 1440,190 1440,480 1060,480',
        labelX: 1250,
        labelY: 335,
        description: 'Найвищий корпус кварталу. Верхні рівні — видові квартири з терасами на парк.',
        soldRatio: 0.34,
      },
      {
        code: 'B3',
        name: 'Корпус 3',
        number: 3,
        status: 'FOUNDATION',
        floorsCount: 7,
        sectionsCount: 2,
        completionYear: 2027,
        completionQuarter: 4,
        layoutId: 'verde-a',
        shapePoints: '540,690 1060,690 1060,880 540,880',
        labelX: 800,
        labelY: 785,
        description: 'Камерний малоповерховий корпус із виходом до дитячої зони та саду.',
        soldRatio: 0.12,
      },
    ],
    masterplanFeatures: [
      {
        kind: 'park',
        label: 'Приватний парк',
        shapePoints: '600,180 1020,180 1020,640 600,640',
        labelX: 810,
        labelY: 410,
      },
      {
        kind: 'playground',
        label: 'Дитячий майданчик',
        shapePoints: '200,520 460,520 460,660 200,660',
        labelX: 330,
        labelY: 590,
      },
      {
        kind: 'sport',
        label: 'Спортивна зона',
        shapePoints: '1120,560 1420,560 1420,700 1120,700',
        labelX: 1270,
        labelY: 630,
      },
      {
        kind: 'garden',
        label: 'Сад тихого відпочинку',
        shapePoints: '180,720 480,720 480,880 180,880',
        labelX: 330,
        labelY: 800,
      },
      {
        kind: 'commerce',
        label: 'Комерція',
        shapePoints: '1120,760 1440,760 1440,880 1120,880',
        labelX: 1280,
        labelY: 820,
      },
      {
        kind: 'parking',
        label: 'В’їзд у паркінг',
        shapePoints: '60,400 150,400 150,520 60,520',
        labelX: 105,
        labelY: 460,
      },
    ],
    highlights: [
      {
        title: 'Приватний парк',
        value: '1,4 га',
        description: 'Дорослі дерева, пересаджені з розсадника, а не саджанці',
        icon: 'trees',
      },
      {
        title: 'Висота стелі',
        value: '3,2 м',
        description: 'У всіх квартирах, включно з першими поверхами',
        icon: 'move-vertical',
      },
      {
        title: 'Двір',
        value: 'без авто',
        description: 'Заїзд у підземний паркінг просто з вулиці',
        icon: 'car-front',
      },
      {
        title: 'Паркомісць',
        value: '420',
        description: 'Підземний паркінг на два рівні з кладовими',
        icon: 'square-parking',
      },
    ],
    faqs: [
      {
        question: 'Коли планується введення в експлуатацію?',
        answer:
          'Корпус 1 — IV квартал 2026 року, корпус 2 — II квартал 2027, корпус 3 — IV квартал 2027. Хід робіт по кожному корпусу оновлюється щомісяця в розділі «Хід будівництва».',
      },
      {
        question: 'Чи можна купити квартиру в розтермінування?',
        answer:
          'Так. Доступне розтермінування до 24 місяців із першим внеском від 30%. Точний графік платежів можна розрахувати в калькуляторі на сторінці будь-якої квартири.',
      },
      {
        question: 'У якому стані передаються квартири?',
        answer:
          'Базово — передчистове оздоблення: стяжка, штукатурка стін, розведення інженерних мереж, вікна з фурнітурою, вхідні двері. Опційно доступний пакет «під ключ» за дизайн-проєктом.',
      },
      {
        question: 'Скільки квартир на поверсі?',
        answer:
          'У корпусах 1 і 3 — п’ять квартир на поверсі, у корпусі 2 — чотири. Ліфтовий хол відокремлений від коридору, тому мешканці сусідніх секцій не перетинаються.',
      },
      {
        question: 'Чи є кладові та велопарковка?',
        answer:
          'Так. На мінус першому рівні розташовані індивідуальні кладові площею від 3 до 9 м², велопарковка на 180 місць і мийка для лап.',
      },
    ],
    gallery: [
      {
        category: 'EXTERIOR',
        alt: 'Фасад корпусу 1 ЖК VERDE у денному світлі',
        scene: 'facade-day',
      },
      {
        category: 'EXTERIOR',
        alt: 'Кутовий ракурс корпусів 1 і 2 ЖК VERDE',
        scene: 'facade-corner',
      },
      {
        category: 'EXTERIOR',
        alt: 'Вхідна група корпусу 1 з навісом',
        caption: 'Вхідна група з рівня тротуару, без сходів',
        scene: 'entrance',
      },
      {
        category: 'TERRITORY',
        alt: 'Приватний парк у центрі кварталу VERDE',
        caption: 'Парк 1,4 га — центр композиції кварталу',
        scene: 'park',
      },
      { category: 'TERRITORY', alt: 'Пішохідний маршрут між корпусами', scene: 'path' },
      { category: 'TERRITORY', alt: 'Дитячий майданчик у тіні дерев', scene: 'playground' },
      {
        category: 'LOBBY',
        alt: 'Лобі корпусу 1 з панорамним склінням у парк',
        caption: 'Лобі висотою 6 м',
        scene: 'lobby-tall',
      },
      { category: 'LOBBY', alt: 'Зона консьєржа та поштових скриньок', scene: 'lobby-desk' },
      {
        category: 'APARTMENTS',
        alt: 'Вітальня трикімнатної квартири з виходом на терасу',
        scene: 'living',
      },
      { category: 'APARTMENTS', alt: 'Кухня-їдальня з панорамним вікном', scene: 'kitchen' },
      { category: 'APARTMENTS', alt: 'Спальня з видом на парк', scene: 'bedroom' },
      { category: 'VIEWS', alt: 'Вид із верхнього поверху корпусу 2 на парк', scene: 'view-park' },
      {
        category: 'VIEWS',
        alt: 'Вид на квартал із висоти пташиного польоту',
        scene: 'view-aerial',
      },
      { category: 'EVENING', alt: 'Вечірнє освітлення парку та фасадів', scene: 'evening-park' },
      { category: 'EVENING', alt: 'Підсвітка вхідної групи ввечері', scene: 'evening-entrance' },
    ],
    infrastructure: [
      {
        name: 'Парк «Липова Алея»',
        category: 'PARK',
        walkMinutes: 4,
        distanceM: 320,
        description: 'Міський парк із біговою доріжкою 2,4 км',
        dLat: 0.0021,
        dLng: -0.0018,
      },
      {
        name: 'Ліцей №14 «Горизонт»',
        category: 'SCHOOL',
        walkMinutes: 7,
        driveMinutes: 3,
        distanceM: 560,
        description: 'Повна середня освіта, поглиблена математика',
        dLat: -0.0014,
        dLng: 0.0022,
      },
      {
        name: 'Дитячий садок «Кленовий»',
        category: 'KINDERGARTEN',
        walkMinutes: 5,
        distanceM: 400,
        dLat: 0.0009,
        dLng: 0.0016,
      },
      {
        name: 'Супермаркет «Ярина»',
        category: 'SUPERMARKET',
        walkMinutes: 6,
        distanceM: 480,
        dLat: -0.0018,
        dLng: -0.0011,
      },
      {
        name: 'Кав’ярня «Терен»',
        category: 'CAFE',
        walkMinutes: 3,
        distanceM: 240,
        dLat: 0.0006,
        dLng: -0.0009,
      },
      {
        name: 'Медичний центр «Аура»',
        category: 'MEDICAL',
        walkMinutes: 9,
        driveMinutes: 4,
        distanceM: 720,
        dLat: 0.0026,
        dLng: 0.0009,
      },
      {
        name: 'Станція метро «Липова Алея»',
        category: 'METRO',
        walkMinutes: 10,
        driveMinutes: 4,
        distanceM: 850,
        description: 'До центру міста — 15 хвилин',
        dLat: -0.0029,
        dLng: 0.0006,
      },
      {
        name: 'Фітнес-клуб «Форма»',
        category: 'SPORT',
        walkMinutes: 8,
        distanceM: 640,
        dLat: 0.0016,
        dLng: 0.0027,
      },
    ],
    commercial: [
      {
        number: '101',
        buildingCode: 'B1',
        purpose: 'RETAIL',
        area: 84.6,
        floorNumber: 1,
        ceilingHeight: 4.2,
        powerKw: 30,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Кутове приміщення з вітриною на пішохідний маршрут до парку.',
      },
      {
        number: '102',
        buildingCode: 'B1',
        purpose: 'RESTAURANT',
        area: 128.4,
        floorNumber: 1,
        ceilingHeight: 4.2,
        powerKw: 60,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Приміщення під кав’ярню з можливістю літньої тераси на 24 місця.',
      },
      {
        number: '103',
        buildingCode: 'B2',
        purpose: 'SERVICE',
        area: 62.8,
        floorNumber: 1,
        ceilingHeight: 3.9,
        powerKw: 22,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Компактне приміщення під побутові послуги або барбершоп.',
      },
      {
        number: '104',
        buildingCode: 'B2',
        purpose: 'OFFICE',
        area: 146.2,
        floorNumber: 2,
        ceilingHeight: 3.6,
        powerKw: 35,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Офіс із власним входом і панорамним склінням на дві сторони.',
      },
      {
        number: '105',
        buildingCode: 'B3',
        purpose: 'SHOWROOM',
        area: 198.5,
        floorNumber: 1,
        ceilingHeight: 4.5,
        powerKw: 45,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Шоурум із вітриною 12 м і власною зоною розвантаження.',
      },
    ],
    constructionStages: [
      'Моноліт',
      'Фасад',
      'Інженерні мережі',
      'Внутрішнє оздоблення',
      'Благоустрій',
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // SOLEA
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'solea',
    name: 'SOLEA',
    nameUk: 'СОЛЕЯ',
    tagline: 'Дім, що ловить сонце',
    district: 'Заріччя',
    address: 'вул. Сонячна Тераса, 8',
    status: 'IN_PROGRESS',
    class: 'BUSINESS',
    description:
      'Каскадна поверховість на південному схилі: жоден корпус не затінює сусідній. Тераси, літні кухні, скління від підлоги.',
    concept: [
      'SOLEA стоїть на південному схилі, і вся композиція підпорядкована одному — світлу. Корпуси спускаються каскадом із півночі на південь, тому жоден із них не затінює сусідній навіть у грудні.',
      'Глибокі віконні відкоси працюють як козирки: у липні вони дають тінь, у січні — пропускають низьке сонце вглиб квартири. Скління від підлоги там, де є краєвид, і закрите — там, де потрібна приватність.',
      'Верхні рівні — тераси з літніми кухнями та підведеною водою. Покрівля експлуатована: видова тераса для мешканців із лежаками й зоною для читання.',
    ].join('\n\n'),
    architect: 'Бюро Nordwerk Architects',
    completionYear: 2027,
    completionQuarter: 4,
    landAreaHa: 4.6,
    greenAreaHa: 1.1,
    parkingPlaces: 610,
    ceilingHeight: 3.0,
    latitude: 50.4098,
    longitude: 30.5624,
    basePricePerSqmMinor: 5_800_000,
    palette: 'solea',
    seoTitle: 'ЖК SOLEA — каскадна архітектура на південному схилі, район Заріччя',
    seoDescription:
      'Житловий комплекс бізнес-класу SOLEA: 3 корпуси каскадом, тераси з літніми кухнями, експлуатована покрівля, стелі 3 м. Здача — IV квартал 2027.',
    buildings: [
      {
        code: 'B1',
        name: 'Корпус 1',
        number: 1,
        status: 'FINISHING',
        floorsCount: 16,
        sectionsCount: 3,
        completionYear: 2026,
        completionQuarter: 3,
        layoutId: 'solea-a',
        shapePoints: '150,200 640,200 640,470 150,470',
        labelX: 395,
        labelY: 335,
        description:
          'Найвищий корпус північної лінії. Шість квартир на поверсі, два ліфти в секції.',
        soldRatio: 0.71,
      },
      {
        code: 'B2',
        name: 'Корпус 2',
        number: 2,
        status: 'FACADE',
        floorsCount: 12,
        sectionsCount: 2,
        completionYear: 2027,
        completionQuarter: 2,
        layoutId: 'solea-b',
        shapePoints: '710,290 1110,290 1110,550 710,550',
        labelX: 910,
        labelY: 420,
        description: 'Середня лінія каскаду. Планування на чотири квартири з терасами на південь.',
        soldRatio: 0.41,
      },
      {
        code: 'B3',
        name: 'Корпус 3',
        number: 3,
        status: 'FRAME',
        floorsCount: 10,
        sectionsCount: 2,
        completionYear: 2027,
        completionQuarter: 4,
        layoutId: 'solea-a',
        shapePoints: '1170,400 1450,400 1450,720 1170,720',
        labelX: 1310,
        labelY: 560,
        description:
          'Нижня лінія каскаду з прямим виходом до бульвару та експлуатованою покрівлею.',
        soldRatio: 0.19,
      },
    ],
    masterplanFeatures: [
      {
        kind: 'plaza',
        label: 'Головна площа',
        shapePoints: '680,600 1120,600 1120,760 680,760',
        labelX: 900,
        labelY: 680,
      },
      {
        kind: 'playground',
        label: 'Дитячий майданчик',
        shapePoints: '180,540 480,540 480,700 180,700',
        labelX: 330,
        labelY: 620,
      },
      {
        kind: 'sport',
        label: 'Воркаут і памп-трек',
        shapePoints: '180,760 520,760 520,900 180,900',
        labelX: 350,
        labelY: 830,
      },
      {
        kind: 'garden',
        label: 'Терасований сад',
        shapePoints: '680,120 1450,120 1450,250 680,250',
        labelX: 1060,
        labelY: 185,
      },
      {
        kind: 'commerce',
        label: 'Бульвар із комерцією',
        shapePoints: '600,800 1450,800 1450,910 600,910',
        labelX: 1020,
        labelY: 855,
      },
      {
        kind: 'parking',
        label: 'В’їзд у паркінг',
        shapePoints: '60,300 140,300 140,420 60,420',
        labelX: 100,
        labelY: 360,
      },
    ],
    highlights: [
      {
        title: 'Каскад поверховості',
        value: '16 → 10',
        description: 'Жоден корпус не затінює сусідній',
        icon: 'chart-no-axes-column-increasing',
      },
      {
        title: 'Тераси',
        value: '38%',
        description: 'Частка квартир із терасою або літньою кухнею',
        icon: 'sun',
      },
      {
        title: 'Експлуатована покрівля',
        value: '900 м²',
        description: 'Видова тераса для мешканців корпусів 2 і 3',
        icon: 'layers',
      },
      {
        title: 'Паркомісць',
        value: '610',
        description: 'Підземний паркінг і гостьові місця вздовж бульвару',
        icon: 'square-parking',
      },
    ],
    faqs: [
      {
        question: 'Чому в комплексі різна поверховість?',
        answer:
          'Ділянка має природний ухил на південь. Каскад від 16 до 10 поверхів побудований так, щоб нижчі корпуси не потрапляли в тінь вищих — інсоляція перевірена розрахунком на 21 грудня.',
      },
      {
        question: 'Що входить у поняття «літня кухня»?',
        answer:
          'На терасах верхніх рівнів передбачені підведення води, каналізації та силової лінії 380 В, а також витяжний канал. Це дозволяє встановити повноцінну кухонну зону на відкритому повітрі.',
      },
      {
        question: 'Хто має доступ до експлуатованої покрівлі?',
        answer:
          'Усі мешканці корпусів 2 і 3 за електронним ключем. Покрівля обладнана огородженням висотою 1,4 м, освітленням і зоною відпочинку.',
      },
      {
        question: 'Чи передбачені комерційні приміщення в будинках?',
        answer:
          'Так, уздовж бульвару на перших поверхах. Житлові входи повністю відокремлені від комерційних — мешканці не перетинаються з відвідувачами закладів.',
      },
    ],
    gallery: [
      { category: 'EXTERIOR', alt: 'Каскад корпусів SOLEA з півдня', scene: 'facade-cascade' },
      { category: 'EXTERIOR', alt: 'Фасад корпусу 1 з глибокими відкосами', scene: 'facade-day' },
      { category: 'EXTERIOR', alt: 'Тераси верхніх рівнів корпусу 2', scene: 'terrace' },
      { category: 'TERRITORY', alt: 'Головна площа комплексу SOLEA', scene: 'plaza' },
      { category: 'TERRITORY', alt: 'Терасований сад на верхній межі ділянки', scene: 'garden' },
      { category: 'TERRITORY', alt: 'Памп-трек і зона воркауту', scene: 'sport' },
      { category: 'LOBBY', alt: 'Лобі корпусу 1 з природним каменем', scene: 'lobby-stone' },
      { category: 'LOBBY', alt: 'Коридор житлового поверху', scene: 'corridor' },
      { category: 'APARTMENTS', alt: 'Вітальня зі склінням від підлоги', scene: 'living' },
      { category: 'APARTMENTS', alt: 'Кухня, поєднана з літньою терасою', scene: 'kitchen' },
      { category: 'VIEWS', alt: 'Панорама міста з верхнього поверху', scene: 'view-city' },
      {
        category: 'VIEWS',
        alt: 'Вид з експлуатованої покрівлі',
        caption: 'Видова тераса на покрівлі корпусу 2',
        scene: 'view-roof',
      },
      { category: 'EVENING', alt: 'Вечірня підсвітка каскаду', scene: 'evening-cascade' },
      { category: 'EVENING', alt: 'Бульвар із вітринами ввечері', scene: 'evening-boulevard' },
    ],
    infrastructure: [
      {
        name: 'Гімназія «Заріччя»',
        category: 'SCHOOL',
        walkMinutes: 6,
        distanceM: 480,
        dLat: 0.0016,
        dLng: 0.0012,
      },
      {
        name: 'Дитячий садок «Промінь»',
        category: 'KINDERGARTEN',
        walkMinutes: 4,
        distanceM: 300,
        dLat: -0.001,
        dLng: 0.0014,
      },
      {
        name: 'Супермаркет «Ярина»',
        category: 'SUPERMARKET',
        walkMinutes: 3,
        distanceM: 220,
        dLat: 0.0007,
        dLng: -0.0012,
      },
      {
        name: 'Ресторан «Сонцепік»',
        category: 'RESTAURANT',
        walkMinutes: 5,
        distanceM: 380,
        dLat: -0.0013,
        dLng: -0.0008,
      },
      {
        name: 'Спорткомплекс «Заріччя Арена»',
        category: 'SPORT',
        walkMinutes: 11,
        driveMinutes: 5,
        distanceM: 900,
        description: 'Басейн 25 м, зали для командних видів',
        dLat: 0.0028,
        dLng: -0.0021,
      },
      {
        name: 'Клініка «Медіка»',
        category: 'MEDICAL',
        walkMinutes: 8,
        driveMinutes: 4,
        distanceM: 640,
        dLat: 0.0019,
        dLng: 0.0024,
      },
      {
        name: 'Станція метро «Заріччя»',
        category: 'METRO',
        walkMinutes: 8,
        distanceM: 650,
        description: 'До центру міста — 12 хвилин',
        dLat: -0.0022,
        dLng: 0.0018,
      },
      {
        name: 'ТРЦ «Меридіан»',
        category: 'MALL',
        walkMinutes: 14,
        driveMinutes: 6,
        distanceM: 1200,
        dLat: 0.0032,
        dLng: 0.0031,
      },
    ],
    commercial: [
      {
        number: '201',
        buildingCode: 'B1',
        purpose: 'RETAIL',
        area: 72.4,
        floorNumber: 1,
        ceilingHeight: 4.0,
        powerKw: 28,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Приміщення на початку бульвару з найвищим пішохідним трафіком.',
      },
      {
        number: '202',
        buildingCode: 'B1',
        purpose: 'RESTAURANT',
        area: 164.8,
        floorNumber: 1,
        ceilingHeight: 4.4,
        powerKw: 80,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Ресторанне приміщення з окремим виводом вентиляції на покрівлю.',
      },
      {
        number: '203',
        buildingCode: 'B2',
        purpose: 'OFFICE',
        area: 118.6,
        floorNumber: 2,
        ceilingHeight: 3.5,
        powerKw: 30,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Офісний блок із власним ліфтовим холом і терасою 18 м².',
      },
      {
        number: '204',
        buildingCode: 'B2',
        purpose: 'SERVICE',
        area: 54.2,
        floorNumber: 1,
        ceilingHeight: 3.8,
        powerKw: 20,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Приміщення під хімчистку, ательє або пункт видачі.',
      },
      {
        number: '205',
        buildingCode: 'B3',
        purpose: 'RETAIL',
        area: 96.3,
        floorNumber: 1,
        ceilingHeight: 4.0,
        powerKw: 32,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Вітрина 9 м на бульвар, зона розвантаження з торця.',
      },
      {
        number: '206',
        buildingCode: 'B3',
        purpose: 'SHOWROOM',
        area: 212.7,
        floorNumber: 1,
        ceilingHeight: 4.6,
        powerKw: 50,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Двосвітлий шоурум із антресоллю та вітражем на дві сторони.',
      },
    ],
    constructionStages: [
      'Моноліт',
      'Фасад',
      'Інженерні мережі',
      'Внутрішнє оздоблення',
      'Ліфти',
      'Благоустрій',
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // CORTE
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'corte',
    name: 'CORTE',
    nameUk: 'КОРТЕ',
    tagline: 'Один будинок. Один двір. Сорок вісім сімей',
    district: 'Старий Млин',
    address: 'вул. Млинова, 3',
    status: 'COMMISSIONING',
    class: 'PREMIUM',
    description:
      'Камерний клубний будинок периметральної забудови навколо закритого двору-корте в історичному кварталі.',
    concept: [
      'CORTE — це один будинок і один двір. Периметральна забудова замикає внутрішній корте: сюди не потрапляє ані вітер, ані звук вулиці, ані сторонні. Двір бачать лише ті, хто тут живе.',
      'На поверсі — три квартири. Ліфт із паркінгу піднімається у приватний хол, а на верхніх рівнях відкривається просто у квартиру. Консьєрж працює цілодобово, у лобі — камін і бібліотека.',
      'Фасад — темний клінкер ручного формування і патинована бронза. Це свідомий діалог з історичною цегляною забудовою кварталу Старий Млин, а не спроба її перекричати.',
    ].join('\n\n'),
    architect: 'Бюро Kessler & Partner',
    completionYear: 2026,
    completionQuarter: 4,
    landAreaHa: 1.2,
    greenAreaHa: 0.4,
    parkingPlaces: 96,
    ceilingHeight: 3.4,
    latitude: 50.4571,
    longitude: 30.5218,
    basePricePerSqmMinor: 9_600_000,
    palette: 'corte',
    seoTitle: 'ЖК CORTE — клубний будинок на 48 квартир у кварталі Старий Млин',
    seoDescription:
      'Преміальний клубний будинок CORTE: закритий внутрішній двір, 3 квартири на поверсі, ліфт із паркінгу до приватного холу, консьєрж 24/7. Введення — IV квартал 2026.',
    buildings: [
      {
        code: 'B1',
        name: 'Клубний будинок',
        number: 1,
        status: 'COMPLETED',
        floorsCount: 8,
        sectionsCount: 2,
        completionYear: 2026,
        completionQuarter: 4,
        layoutId: 'corte-a',
        shapePoints:
          '470,250 1130,250 1130,750 470,750 470,250 620,400 620,600 980,600 980,400 620,400',
        labelX: 800,
        labelY: 322,
        description:
          'Периметральна забудова навколо закритого двору. Дві секції, по три квартири на поверсі.',
        soldRatio: 0.78,
      },
    ],
    masterplanFeatures: [
      {
        kind: 'garden',
        label: 'Внутрішній двір-корте',
        shapePoints: '620,400 980,400 980,600 620,600',
        labelX: 800,
        labelY: 500,
      },
      {
        kind: 'lobby',
        label: 'Лобі та консьєрж',
        shapePoints: '740,750 860,750 860,830 740,830',
        labelX: 800,
        labelY: 790,
      },
      {
        kind: 'commerce',
        label: 'Комерція на вулицю',
        shapePoints: '470,120 1130,120 1130,210 470,210',
        labelX: 800,
        labelY: 165,
      },
      {
        kind: 'parking',
        label: 'В’їзд у приватний паркінг',
        shapePoints: '330,470 440,470 440,570 330,570',
        labelX: 385,
        labelY: 520,
      },
      {
        kind: 'plaza',
        label: 'Кишенькова площа',
        shapePoints: '1190,390 1450,390 1450,630 1190,630',
        labelX: 1320,
        labelY: 510,
      },
    ],
    highlights: [
      {
        title: 'Квартир у будинку',
        value: '48',
        description: 'Три квартири на поверсі, дві секції',
        icon: 'house',
      },
      {
        title: 'Висота стелі',
        value: '3,4 м',
        description: 'На всіх рівнях, включно з верхніми дуплексами',
        icon: 'move-vertical',
      },
      {
        title: 'Консьєрж',
        value: '24/7',
        description: 'Лобі з каміном, бібліотекою та зоною очікування',
        icon: 'concierge-bell',
      },
      {
        title: 'Паркомісць',
        value: '96',
        description: 'Два місця на квартиру, ліфт із паркінгу в приватний хол',
        icon: 'square-parking',
      },
    ],
    faqs: [
      {
        question: 'Чому в будинку лише 48 квартир?',
        answer:
          'Це принципове рішення. Три квартири на поверсі означають, що ви знаєте своїх сусідів, ліфт ніколи не буває переповненим, а навантаження на інженерні системи мінімальне.',
      },
      {
        question: 'Як працює ліфт із паркінгу?',
        answer:
          'Ліфт обслуговує паркінг, лобі та житлові поверхи за електронним ключем. На двох верхніх рівнях кабіна відкривається безпосередньо у приватний хол квартири.',
      },
      {
        question: 'Чи має двір доступ для сторонніх?',
        answer:
          'Ні. Внутрішній корте закритий периметральною забудовою, вхід — лише через лобі за ключем мешканця. Комерційні приміщення виходять виключно на вулицю.',
      },
      {
        question: 'Що з опаленням і водою?',
        answer:
          'Власна дахова котельня з двома незалежними контурами, система водопідготовки з механічним і вугільним фільтруванням, лічильники на кожну квартиру.',
      },
    ],
    gallery: [
      { category: 'EXTERIOR', alt: 'Фасад CORTE з темного клінкеру', scene: 'facade-brick' },
      { category: 'EXTERIOR', alt: 'Арка головного входу у двір', scene: 'entrance-arch' },
      { category: 'TERRITORY', alt: 'Закритий внутрішній двір-корте', scene: 'courtyard' },
      { category: 'TERRITORY', alt: 'Кишенькова площа біля будинку', scene: 'plaza' },
      { category: 'LOBBY', alt: 'Лобі з каміном і бібліотекою', scene: 'lobby-fireplace' },
      { category: 'LOBBY', alt: 'Приватний хол на верхньому рівні', scene: 'lobby-private' },
      {
        category: 'APARTMENTS',
        alt: 'Вітальня дуплексу з подвійним світлом',
        scene: 'living-duplex',
      },
      { category: 'APARTMENTS', alt: 'Кухня-їдальня клубної квартири', scene: 'kitchen' },
      { category: 'APARTMENTS', alt: 'Спальня з виходом на терасу', scene: 'bedroom' },
      { category: 'VIEWS', alt: 'Вид на історичний квартал Старий Млин', scene: 'view-oldtown' },
      { category: 'EVENING', alt: 'Вечірня підсвітка клінкерного фасаду', scene: 'evening-brick' },
      { category: 'EVENING', alt: 'Двір-корте у вечірньому світлі', scene: 'evening-courtyard' },
    ],
    infrastructure: [
      {
        name: 'Приватна школа «Млин»',
        category: 'SCHOOL',
        walkMinutes: 5,
        distanceM: 380,
        dLat: 0.0012,
        dLng: 0.0009,
      },
      {
        name: 'Дитячий садок «Айстра»',
        category: 'KINDERGARTEN',
        walkMinutes: 6,
        distanceM: 460,
        dLat: -0.0011,
        dLng: 0.0013,
      },
      {
        name: 'Ресторан «Старий Млин»',
        category: 'RESTAURANT',
        walkMinutes: 2,
        distanceM: 140,
        description: 'Кухня локальних продуктів у будівлі старого млина',
        dLat: 0.0005,
        dLng: -0.0007,
      },
      {
        name: 'Кав’ярня «Обід»',
        category: 'CAFE',
        walkMinutes: 3,
        distanceM: 210,
        dLat: -0.0006,
        dLng: -0.001,
      },
      {
        name: 'Сквер Ремісників',
        category: 'PARK',
        walkMinutes: 4,
        distanceM: 290,
        dLat: 0.0014,
        dLng: -0.0015,
      },
      {
        name: 'Клініка «Ювента»',
        category: 'MEDICAL',
        walkMinutes: 7,
        driveMinutes: 3,
        distanceM: 540,
        dLat: 0.0018,
        dLng: 0.0018,
      },
      {
        name: 'Станція метро «Ремісниче»',
        category: 'METRO',
        walkMinutes: 6,
        distanceM: 470,
        description: 'До центру міста — 8 хвилин',
        dLat: -0.0016,
        dLng: 0.0004,
      },
    ],
    commercial: [
      {
        number: '301',
        buildingCode: 'B1',
        purpose: 'RETAIL',
        area: 68.9,
        floorNumber: 1,
        ceilingHeight: 4.1,
        powerKw: 25,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Приміщення з вітриною на історичну вулицю, окремо від житлового входу.',
      },
      {
        number: '302',
        buildingCode: 'B1',
        purpose: 'RESTAURANT',
        area: 142.6,
        floorNumber: 1,
        ceilingHeight: 4.3,
        powerKw: 72,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Приміщення під ресторан із можливістю тераси на кишенькову площу.',
      },
      {
        number: '303',
        buildingCode: 'B1',
        purpose: 'OFFICE',
        area: 88.4,
        floorNumber: 2,
        ceilingHeight: 3.7,
        powerKw: 24,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Камерний офіс під нотаріальну або архітектурну практику.',
      },
      {
        number: '304',
        buildingCode: 'B1',
        purpose: 'SERVICE',
        area: 46.2,
        floorNumber: 1,
        ceilingHeight: 3.9,
        powerKw: 18,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Невелике приміщення під студію краси або майстерню.',
      },
    ],
    constructionStages: [
      'Моноліт',
      'Фасад',
      'Інженерні мережі',
      'Внутрішнє оздоблення',
      'Благоустрій',
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // RIVA
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'riva',
    name: 'RIVA',
    nameUk: 'РІВА',
    tagline: 'Життя вздовж води',
    district: 'Річковий Порт',
    address: 'вул. Набережна Портова, 12',
    status: 'IN_PROGRESS',
    class: 'BUSINESS',
    description:
      'Перша лінія набережної: будинки розгорнуті фронтом до води, громадська набережна з велодоріжкою та причалом.',
    concept: [
      'RIVA виросла на місці старої портової зони. Замість парканів і складів — громадська набережна на 640 метрів із велодоріжкою, помостами й причалом для човнів.',
      'Усі три корпуси розгорнуті фронтом до води. Кутові квартири мають скління на два боки, тому річка видно і з вітальні, і зі спальні. Вікна нижніх рівнів підняті над рівнем набережної, щоб приватність не залежала від шторів.',
      'Портовий характер місця збережений свідомо: цегла, чорний метал, дерев’яний настил помостів. Елінг і пірс для мешканців — не декорація, ними справді користуються.',
    ].join('\n\n'),
    architect: 'Бюро Kessler & Partner',
    completionYear: 2028,
    completionQuarter: 2,
    landAreaHa: 5.2,
    greenAreaHa: 1.8,
    parkingPlaces: 540,
    ceilingHeight: 3.1,
    latitude: 50.4685,
    longitude: 30.5471,
    basePricePerSqmMinor: 6_600_000,
    palette: 'riva',
    seoTitle: 'ЖК RIVA — перша лінія набережної в районі Річковий Порт',
    seoDescription:
      'Житловий комплекс RIVA: 3 корпуси фронтом до води, громадська набережна 640 м, приватний пірс і елінг, панорамні вікна на річку. Здача — II квартал 2028.',
    buildings: [
      {
        code: 'B1',
        name: 'Корпус 1',
        number: 1,
        status: 'FRAME',
        floorsCount: 14,
        sectionsCount: 3,
        completionYear: 2027,
        completionQuarter: 4,
        layoutId: 'riva-a',
        shapePoints: '170,290 660,290 660,540 170,540',
        labelX: 415,
        labelY: 415,
        description: 'Найдовший корпус фронтом до води. Кутові квартири зі склінням на два боки.',
        soldRatio: 0.44,
      },
      {
        code: 'B2',
        name: 'Корпус 2',
        number: 2,
        status: 'FOUNDATION',
        floorsCount: 10,
        sectionsCount: 2,
        completionYear: 2028,
        completionQuarter: 2,
        layoutId: 'riva-b',
        shapePoints: '730,270 1090,270 1090,520 730,520',
        labelX: 910,
        labelY: 395,
        description: 'Центральний корпус із прямим виходом на пірс та зону елінгу.',
        soldRatio: 0.16,
      },
      {
        code: 'B3',
        name: 'Корпус 3',
        number: 3,
        status: 'FOUNDATION',
        floorsCount: 9,
        sectionsCount: 1,
        completionYear: 2028,
        completionQuarter: 2,
        layoutId: 'riva-a',
        shapePoints: '1160,320 1440,320 1440,570 1160,570',
        labelX: 1300,
        labelY: 445,
        description: 'Камерний корпус на одну секцію з максимальною часткою видових квартир.',
        soldRatio: 0.08,
      },
    ],
    masterplanFeatures: [
      {
        kind: 'water',
        label: 'Річка',
        shapePoints: '0,760 1600,760 1600,1000 0,1000',
        labelX: 800,
        labelY: 900,
      },
      {
        kind: 'plaza',
        label: 'Набережна',
        shapePoints: '80,640 1520,640 1520,760 80,760',
        labelX: 800,
        labelY: 700,
      },
      {
        kind: 'park',
        label: 'Прибережний парк',
        shapePoints: '170,110 1440,110 1440,240 170,240',
        labelX: 800,
        labelY: 175,
      },
      {
        kind: 'playground',
        label: 'Дитячий майданчик',
        shapePoints: '700,560 1080,560 1080,630 700,630',
        labelX: 890,
        labelY: 595,
      },
      {
        kind: 'commerce',
        label: 'Комерція на набережній',
        shapePoints: '170,560 660,560 660,630 170,630',
        labelX: 415,
        labelY: 595,
      },
      {
        kind: 'parking',
        label: 'В’їзд у паркінг',
        shapePoints: '60,380 150,380 150,500 60,500',
        labelX: 105,
        labelY: 440,
      },
    ],
    highlights: [
      {
        title: 'Набережна',
        value: '640 м',
        description: 'Громадська, з велодоріжкою, помостами й причалом',
        icon: 'waves',
      },
      {
        title: 'Видових квартир',
        value: '62%',
        description: 'Вікна орієнтовані на воду',
        icon: 'panorama',
      },
      {
        title: 'Прибережний парк',
        value: '1,8 га',
        description: 'Зелена зона між корпусами та вулицею',
        icon: 'trees',
      },
      {
        title: 'Пірс і елінг',
        value: 'для мешканців',
        description: 'Місця для човнів та зимового зберігання',
        icon: 'anchor',
      },
    ],
    faqs: [
      {
        question: 'Набережна буде громадською чи закритою?',
        answer:
          'Набережна громадська — це умова ревіталізації портової зони. Приватними лишаються прибудинкова територія, пірс і елінг, доступ до яких мають лише мешканці.',
      },
      {
        question: 'Чи не буде вологості через близькість води?',
        answer:
          'Відстань до урізу води — понад 90 метрів, рівень першого поверху піднято на 2,4 м над набережною. У всіх квартирах передбачена припливно-витяжна вентиляція з рекуперацією.',
      },
      {
        question: 'Що з шумом від набережної?',
        answer:
          'Житлові корпуси відсунуті від променаду на 60–80 метрів, між ними — озеленена буферна смуга. Скління — двокамерне з підвищеним індексом звукоізоляції.',
      },
      {
        question: 'Коли відкриється набережна?',
        answer:
          'Перша черга набережної — 640 метрів уздовж корпусів 1 і 2 — відкривається одночасно з введенням корпусу 1, у IV кварталі 2027 року.',
      },
    ],
    gallery: [
      { category: 'EXTERIOR', alt: 'Фронт корпусів RIVA з боку річки', scene: 'facade-water' },
      {
        category: 'EXTERIOR',
        alt: 'Кутова секція зі склінням на два боки',
        scene: 'facade-corner',
      },
      { category: 'TERRITORY', alt: 'Громадська набережна з велодоріжкою', scene: 'promenade' },
      { category: 'TERRITORY', alt: 'Пірс і причал для човнів', scene: 'pier' },
      { category: 'TERRITORY', alt: 'Прибережний парк між корпусами', scene: 'park' },
      { category: 'LOBBY', alt: 'Лобі корпусу 1 з видом на воду', scene: 'lobby-water' },
      {
        category: 'APARTMENTS',
        alt: 'Вітальня з панорамним вікном на річку',
        scene: 'living-water',
      },
      { category: 'APARTMENTS', alt: 'Кухня-їдальня кутової квартири', scene: 'kitchen' },
      { category: 'VIEWS', alt: 'Вид на річку з дванадцятого поверху', scene: 'view-river' },
      { category: 'VIEWS', alt: 'Панорама набережної з висоти', scene: 'view-aerial' },
      { category: 'EVENING', alt: 'Вечірні відображення фасадів у воді', scene: 'evening-water' },
      { category: 'EVENING', alt: 'Освітлення променаду ввечері', scene: 'evening-promenade' },
    ],
    infrastructure: [
      {
        name: 'Ліцей «Портовий»',
        category: 'SCHOOL',
        walkMinutes: 8,
        driveMinutes: 4,
        distanceM: 650,
        dLat: 0.0019,
        dLng: 0.0011,
      },
      {
        name: 'Дитячий садок «Вітрило»',
        category: 'KINDERGARTEN',
        walkMinutes: 5,
        distanceM: 390,
        dLat: 0.0012,
        dLng: -0.0014,
      },
      {
        name: 'Супермаркет «Ярина»',
        category: 'SUPERMARKET',
        walkMinutes: 4,
        distanceM: 310,
        dLat: -0.0009,
        dLng: 0.0012,
      },
      {
        name: 'Ресторан «Причал 12»',
        category: 'RESTAURANT',
        walkMinutes: 2,
        distanceM: 160,
        description: 'Рибна кухня просто на набережній',
        dLat: -0.0004,
        dLng: -0.0006,
      },
      {
        name: 'Яхт-клуб «Рівер»',
        category: 'SPORT',
        walkMinutes: 6,
        distanceM: 470,
        dLat: -0.0013,
        dLng: 0.0019,
      },
      {
        name: 'Прибережний парк',
        category: 'PARK',
        walkMinutes: 2,
        distanceM: 120,
        dLat: 0.0008,
        dLng: 0.0004,
      },
      {
        name: 'Річковий трамвай, зупинка «Порт»',
        category: 'TRANSPORT',
        walkMinutes: 5,
        distanceM: 360,
        description: 'До центру міста водою — 18 хвилин',
        dLat: -0.0017,
        dLng: -0.0016,
      },
      {
        name: 'Станція метро «Річковий Порт»',
        category: 'METRO',
        walkMinutes: 12,
        driveMinutes: 5,
        distanceM: 1000,
        dLat: 0.0031,
        dLng: 0.0022,
      },
    ],
    commercial: [
      {
        number: '401',
        buildingCode: 'B1',
        purpose: 'RESTAURANT',
        area: 186.4,
        floorNumber: 1,
        ceilingHeight: 4.4,
        powerKw: 90,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Приміщення першої лінії набережної з терасою на воду.',
      },
      {
        number: '402',
        buildingCode: 'B1',
        purpose: 'RETAIL',
        area: 78.2,
        floorNumber: 1,
        ceilingHeight: 4.0,
        powerKw: 26,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Вітрина на променад, поруч із велопарковкою.',
      },
      {
        number: '403',
        buildingCode: 'B2',
        purpose: 'SERVICE',
        area: 58.6,
        floorNumber: 1,
        ceilingHeight: 3.8,
        powerKw: 20,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Приміщення під прокат велосипедів і сапів або майстерню.',
      },
      {
        number: '404',
        buildingCode: 'B2',
        purpose: 'OFFICE',
        area: 132.8,
        floorNumber: 2,
        ceilingHeight: 3.6,
        powerKw: 32,
        hasSeparateEntrance: true,
        hasShopWindow: false,
        hasVentilation: true,
        description: 'Офіс із панорамним склінням на річку та власною терасою.',
      },
      {
        number: '405',
        buildingCode: 'B3',
        purpose: 'SHOWROOM',
        area: 224.5,
        floorNumber: 1,
        ceilingHeight: 4.8,
        powerKw: 55,
        hasSeparateEntrance: true,
        hasShopWindow: true,
        hasVentilation: true,
        description: 'Двосвітлий шоурум із вітражем 16 м на набережну.',
      },
    ],
    constructionStages: [
      'Пальове поле',
      'Моноліт',
      'Фасад',
      'Інженерні мережі',
      'Набережна',
      'Благоустрій',
    ],
  },
];

export function getProjectContent(slug: string): ProjectContent {
  const project = PROJECTS.find((item) => item.slug === slug);
  if (!project) throw new Error(`Невідомий проєкт: ${slug}`);
  return project;
}
