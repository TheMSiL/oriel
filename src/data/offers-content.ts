/** Спеціальні умови та акції. Усі пропозиції вигадані. */

export type OfferKindValue =
  | 'DOWN_PAYMENT_DISCOUNT'
  | 'PAYMENT_PLAN'
  | 'PARKING_GIFT'
  | 'LIMITED_COLLECTION'
  | 'READY_APARTMENTS';

export type OfferContent = {
  slug: string;
  kind: OfferKindValue;
  title: string;
  subtitle: string;
  description: string;
  conditions: string[];
  badge: string;
  startsAt: string;
  endsAt: string | null;
  projectSlug: string | null;
  scene: string;
  palette: 'verde' | 'solea' | 'corte' | 'riva';
  /** Правило добору квартир для прив'язки до акції */
  match: {
    projectSlug?: string;
    rooms?: number[];
    minArea?: number;
    buildingCodes?: string[];
    limit: number;
  };
};

export const OFFERS: OfferContent[] = [
  {
    slug: 'solea-rozterminuvannya-30',
    kind: 'PAYMENT_PLAN',
    title: 'Розтермінування до 30 місяців у SOLEA',
    subtitle: 'Перший внесок від 25%, без подорожчання квадратного метра',
    description:
      'Для вільних квартир корпусу 2 діє подовжене розтермінування. Графік платежів фіксується в договорі: вартість квадратного метра не переглядається протягом усього строку.',
    conditions: [
      'Перший внесок — від 25% вартості квартири',
      'Строк розтермінування — до 30 місяців',
      'Платежі щомісячні або щоквартальні на вибір',
      'Вартість квадратного метра не змінюється протягом строку',
      'Дострокове погашення без комісій',
    ],
    badge: 'до 30 місяців',
    startsAt: '2026-06-01',
    endsAt: '2026-09-30',
    projectSlug: 'solea',
    scene: 'facade-cascade',
    palette: 'solea',
    match: { projectSlug: 'solea', buildingCodes: ['B2'], limit: 24 },
  },
  {
    slug: 'verde-znyzhka-na-pershyi-vnesok',
    kind: 'DOWN_PAYMENT_DISCOUNT',
    title: '−7% при першому внеску від 50% у VERDE',
    subtitle: 'Знижка на всю вартість квартири, а не на частину',
    description:
      'Якщо ви готові внести половину вартості одразу, знижка 7% застосовується до повної суми договору. Пропозиція діє на вільні квартири корпусів 1 і 2.',
    conditions: [
      'Перший внесок — від 50% вартості квартири',
      'Знижка 7% застосовується до повної вартості договору',
      'Залишок — розтермінування до 12 місяців',
      'Пропозиція не поєднується з іншими акціями',
    ],
    badge: '−7%',
    startsAt: '2026-05-15',
    endsAt: '2026-08-31',
    projectSlug: 'verde',
    scene: 'facade-day',
    palette: 'verde',
    match: { projectSlug: 'verde', buildingCodes: ['B1', 'B2'], limit: 28 },
  },
  {
    slug: 'corte-parkomistse-v-podarunok',
    kind: 'PARKING_GIFT',
    title: 'Паркомісце у подарунок у CORTE',
    subtitle: 'Для квартир від 118 м² при повній оплаті',
    description:
      'Місце в приватному підземному паркінгу з ліфтом до вашого поверху передається у власність разом із квартирою. Пропозиція діє на великі планування клубного будинку.',
    conditions: [
      'Площа квартири — від 118 м²',
      '100% оплата протягом 30 днів із моменту бронювання',
      'Паркомісце оформлюється окремим договором без доплати',
      'Кількість пропозицій обмежена',
    ],
    badge: 'паркінг у подарунок',
    startsAt: '2026-06-01',
    endsAt: '2026-09-15',
    projectSlug: 'corte',
    scene: 'facade-brick',
    palette: 'corte',
    match: { projectSlug: 'corte', minArea: 118, limit: 12 },
  },
  {
    slug: 'riva-vydova-kolekciya',
    kind: 'LIMITED_COLLECTION',
    title: 'Видова колекція RIVA',
    subtitle: 'Двадцять квартир верхніх рівнів із панорамою на воду',
    description:
      'Обмежена добірка квартир, вікна яких орієнтовані на річку. Кутові планування мають скління на два боки, тому вода видно і з вітальні, і зі спальні.',
    conditions: [
      'Двадцять квартир верхніх рівнів корпусів 1 і 2',
      'Панорамне скління з орієнтацією на воду',
      'Фіксація ціни на 60 днів після бронювання',
      'Індивідуальні умови оплати за запитом',
    ],
    badge: 'обмежена колекція',
    startsAt: '2026-04-01',
    endsAt: null,
    projectSlug: 'riva',
    scene: 'view-river',
    palette: 'riva',
    match: { projectSlug: 'riva', limit: 20 },
  },
  {
    slug: 'gotovi-kvartyry-corte',
    kind: 'READY_APARTMENTS',
    title: 'Готові квартири в CORTE',
    subtitle: 'Будинок завершений — ключі одразу після оформлення',
    description:
      'Клубний будинок повністю збудований і проходить приймання інженерних систем. Це варіант для тих, хто не хоче чекати: квартиру можна побачити наживо, а не на візуалізації.',
    conditions: [
      'Будинок завершений конструктивно',
      'Можливість огляду квартири та двору наживо',
      'Передчистове оздоблення з можливістю пакета «під ключ»',
      'Ключі — після введення в експлуатацію',
    ],
    badge: 'готово',
    startsAt: '2026-03-01',
    endsAt: null,
    projectSlug: 'corte',
    scene: 'courtyard',
    palette: 'corte',
    match: { projectSlug: 'corte', limit: 16 },
  },
  {
    slug: 'trade-in-oriel',
    kind: 'DOWN_PAYMENT_DISCOUNT',
    title: 'Trade-in: ваша нерухомість як перший внесок',
    subtitle: 'Оцінка за три дні, фіксація ціни нової квартири на 90 днів',
    description:
      'Ми беремо вашу поточну квартиру на реалізацію через партнерське агентство, а ціну нової фіксуємо на час продажу. Ви не втрачаєте квартиру, поки триває процес.',
    conditions: [
      'Безкоштовна оцінка протягом трьох робочих днів',
      'Фіксація вартості нової квартири на 90 днів',
      'Комісія агентства узгоджується до підписання',
      'Доступно для всіх комплексів ORIEL',
    ],
    badge: 'trade-in',
    startsAt: '2026-02-01',
    endsAt: null,
    projectSlug: null,
    scene: 'lobby-stone',
    palette: 'verde',
    match: { rooms: [2, 3], limit: 20 },
  },
];
