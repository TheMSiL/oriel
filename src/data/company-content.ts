/** Контент компанії: команда, документи, sustainability, історія. */

export type ManagerContent = {
  slug: string;
  name: string;
  initials: string;
  role: string;
  phone: string;
  email: string;
  languages: string[];
  projectSlug: string | null;
};

export const MANAGERS: ManagerContent[] = [
  {
    slug: 'olena-hrytsenko',
    name: 'Олена Гриценко',
    initials: 'ОГ',
    role: 'Керівниця відділу продажу',
    phone: '+380671234501',
    email: 'o.hrytsenko@oriel.dev',
    languages: ['Українська', 'English'],
    projectSlug: null,
  },
  {
    slug: 'taras-melnyk',
    name: 'Тарас Мельник',
    initials: 'ТМ',
    role: 'Провідний консультант, VERDE',
    phone: '+380671234502',
    email: 't.melnyk@oriel.dev',
    languages: ['Українська', 'English', 'Deutsch'],
    projectSlug: 'verde',
  },
  {
    slug: 'iryna-kovalchuk',
    name: 'Ірина Ковальчук',
    initials: 'ІК',
    role: 'Консультантка, SOLEA та RIVA',
    phone: '+380671234503',
    email: 'i.kovalchuk@oriel.dev',
    languages: ['Українська', 'English'],
    projectSlug: 'solea',
  },
  {
    slug: 'andrii-savchenko',
    name: 'Андрій Савченко',
    initials: 'АС',
    role: 'Консультант, CORTE та комерційна нерухомість',
    phone: '+380671234504',
    email: 'a.savchenko@oriel.dev',
    languages: ['Українська', 'English'],
    projectSlug: 'corte',
  },
];

export type DocumentCategoryValue = 'PERMITS' | 'LICENSES' | 'LAND' | 'CERTIFICATES' | 'TECHNICAL';

export type DocumentTemplate = {
  title: string;
  category: DocumentCategoryValue;
  numberPrefix: string;
};

/** Шаблони документів — по одному на кожну категорію для кожного ЖК. */
export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    title: 'Дозвіл на виконання будівельних робіт',
    category: 'PERMITS',
    numberPrefix: 'ДБР',
  },
  {
    title: 'Ліцензія на провадження будівельної діяльності',
    category: 'LICENSES',
    numberPrefix: 'ЛБД',
  },
  {
    title: 'Договір оренди земельної ділянки',
    category: 'LAND',
    numberPrefix: 'ЗД',
  },
  {
    title: 'Сертифікат відповідності проєктної документації',
    category: 'CERTIFICATES',
    numberPrefix: 'СВ',
  },
  {
    title: 'Технічні умови на підключення інженерних мереж',
    category: 'TECHNICAL',
    numberPrefix: 'ТУ',
  },
];

export type SustainabilityMetric = {
  label: string;
  value: string;
  description: string;
  icon: string;
  /** Частка заповнення індикатора, 0..1 */
  ratio: number;
};

export const SUSTAINABILITY: SustainabilityMetric[] = [
  {
    label: 'Енергоефективність',
    value: 'клас A',
    description: 'Утеплення понад норматив, вузли без містків холоду, рекуперація повітря',
    icon: 'zap',
    ratio: 0.92,
  },
  {
    label: 'Озеленення території',
    value: '34%',
    description: 'Середня частка озеленення в проєктах ORIEL',
    icon: 'trees',
    ratio: 0.34,
  },
  {
    label: 'Водозбереження',
    value: '−28%',
    description: 'Дощові сади приймають зливовий стік, полив із накопичувальних резервуарів',
    icon: 'droplets',
    ratio: 0.72,
  },
  {
    label: 'LED-освітлення',
    value: '100%',
    description: 'Усі місця загального користування та зовнішнє освітлення',
    icon: 'lightbulb',
    ratio: 1,
  },
  {
    label: 'Сортування відходів',
    value: '5 фракцій',
    description: 'Закриті майданчики з окремими контейнерами на кожному дворі',
    icon: 'recycle',
    ratio: 0.83,
  },
  {
    label: 'Зарядки для авто',
    value: '12%',
    description: 'Частка паркомісць із підготовкою під EV-зарядку',
    icon: 'plug-zap',
    ratio: 0.12,
  },
  {
    label: 'Велоінфраструктура',
    value: '640 місць',
    description: 'Криті велопарковки, ремонтні станції та мийки',
    icon: 'bike',
    ratio: 0.68,
  },
  {
    label: 'Довговічні матеріали',
    value: '15+ років',
    description: 'Клінкер, натуральний камінь, анодований алюміній без втрати вигляду',
    icon: 'shield-check',
    ratio: 0.88,
  },
];

export type TimelineEntry = { year: string; title: string; text: string };

export const COMPANY_TIMELINE: TimelineEntry[] = [
  {
    year: '2009',
    title: 'Перший проєкт',
    text: 'Реконструкція промислової будівлі під житловий лофт на 38 квартир. Проданий за чотири місяці.',
  },
  {
    year: '2013',
    title: 'Перший власний квартал',
    text: 'Чотири будинки й перший двір без жодного автомобіля — принцип, що став стандартом компанії.',
  },
  {
    year: '2016',
    title: 'Постійне архітектурне бюро',
    text: 'Усі проєкти веде одна команда: від концепції до авторського нагляду на майданчику.',
  },
  {
    year: '2019',
    title: 'Перехід у преміумсегмент',
    text: 'Комплекс із приватними терасами, лобі подвійної висоти та власним парком.',
  },
  {
    year: '2022',
    title: 'Жодної зупинки',
    text: 'Будівництво не зупинялося. Запроваджено публічний трекер ходу робіт по кожній секції.',
  },
  {
    year: '2026',
    title: 'Чотири комплекси в роботі',
    text: 'VERDE, SOLEA, CORTE і RIVA. Понад 3 200 сімей уже живуть у будинках ORIEL.',
  },
];

export type AwardEntry = { year: string; title: string; issuer: string };

export const AWARDS: AwardEntry[] = [
  { year: '2025', title: 'Житловий комплекс року, преміумсегмент', issuer: 'Премія «Простір»' },
  { year: '2024', title: 'Найкраще благоустроєне подвір’я', issuer: 'Урбан-форум' },
  { year: '2023', title: 'Архітектурне рішення фасаду', issuer: 'Премія «Простір»' },
  { year: '2022', title: 'Відкритість забудовника', issuer: 'Рейтинг «Прозорий девелопмент»' },
];

export type PurchaseMethod = {
  id: string;
  title: string;
  summary: string;
  details: string[];
  icon: string;
};

export const PURCHASE_METHODS: PurchaseMethod[] = [
  {
    id: 'full',
    title: '100% оплата',
    summary: 'Максимальна знижка та фіксація вартості в день підписання',
    details: [
      'Знижка до 7% від базової вартості',
      'Оплата протягом 5 банківських днів після підписання',
      'Вибір квартири з усього доступного фонду',
    ],
    icon: 'wallet',
  },
  {
    id: 'installments',
    title: 'Розтермінування',
    summary: 'До 30 місяців без подорожчання квадратного метра',
    details: [
      'Перший внесок від 25%',
      'Щомісячні або щоквартальні платежі',
      'Дострокове погашення без комісій',
    ],
    icon: 'calendar-clock',
  },
  {
    id: 'mortgage',
    title: 'Іпотека',
    summary: 'Партнерські програми банків із прискореним розглядом',
    details: [
      'Розгляд заявки — до 3 робочих днів',
      'Перший внесок від 20%',
      'Пакет документів по об’єкту вже узгоджений з банками',
    ],
    icon: 'landmark',
  },
  {
    id: 'trade-in',
    title: 'Trade-in',
    summary: 'Ваша нерухомість як перший внесок',
    details: [
      'Безкоштовна оцінка за три робочі дні',
      'Фіксація вартості нової квартири на 90 днів',
      'Продаж через партнерське агентство',
    ],
    icon: 'repeat',
  },
];
