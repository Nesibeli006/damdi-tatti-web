"use strict";

/* ======================================================
   DAMDI-TATTI — SCRIPT.JS
====================================================== */

const DAY_WHATSAPP_NUMBER = "77074248696";
const NIGHT_WHATSAPP_NUMBER = "77011070419";
const CART_STORAGE_KEY = "damdi-tatti-cart";
const CHECKOUT_STORAGE_KEY = "damdi-tatti-checkout";
const READY_NOTICE_STORAGE_KEY = "readyMealsNoticeShown";
const FROZEN_NOTICE_STORAGE_KEY = "frozenProductsNoticeShown";

function getWhatsAppNumber(date = new Date()) {
  const almatyHour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Almaty",
      hour: "2-digit",
      hourCycle: "h23"
    })
      .formatToParts(date)
      .find(part => part.type === "hour").value
  );

  return almatyHour >= 8 && almatyHour < 20
    ? DAY_WHATSAPP_NUMBER
    : NIGHT_WHATSAPP_NUMBER;
}

/* ======================================================
   КАТЕГОРИИ ЗАМОРОЗКИ
====================================================== */

const frozenCategories = {
  "Новинки": [],

  "Из теста": [
    "Пельмени",
    "Вареники",
    "Манты",
    "Рулет",
    "Чебуреки",
    "Самса",
    "Тесто-лапша"
  ],

  "Из фарша": [
    "Котлеты",
    "Тефтели",
    "Перцы фаршированные",
    "Голубцы",
    "Фрикадельки",
    "Из фарша"
  ],

  "Мясо": [
    "Мясо (полуфабрикаты)",
    "Курица (полуфабрикаты)",
    "Рыба (полуфабрикаты)",
    "Стейки маринованные",
    "Шашлыки на заказ"
  ],

  "Выпечка": [
    "Пироги по весу",
    "Выпечка и печенье",
    "Пирожки"
  ],

  "Готовая еда": [
    "Закуски",
    "Холодные закуски",
    "Салаты",
    "Горячие блюда и закуски"
  ]
};

const readyCategoryTree = {
  "Завтраки": [],
  "Выпечки": [],
  "Салаты": [],
  "Горячие блюда": [
    "Первые блюда",
    "Вторые блюда"
  ],
  "Заготовки в банках": [
    "Соленья",
    "Варенье"
  ],
  "Холодные напитки": [],
  "Заморозка в коробках": []
};

const READY_BOX_CATEGORY_ID = "ready-boxed-freezer-category";
const READY_SECOND_SUBCATEGORIES = [
  "Из курицы",
  "Из баранины",
  "Из говядины",
  "Из рыбы",
  "Из теста"
];
const readyBoxSubcategories = [
  { id: "ready-boxed-freezer-all", name: "Все" },
  { id: "ready-boxed-freezer-pelmeni", name: "Пельмени" },
  { id: "ready-boxed-freezer-vareniki", name: "Вареники" },
  { id: "ready-boxed-freezer-manti", name: "Манты" },
  { id: "ready-boxed-freezer-roll", name: "Рулет" },
  { id: "ready-boxed-freezer-chebureki", name: "Чебуреки" },
  { id: "ready-boxed-freezer-samsa", name: "Самса" },
  { id: "ready-boxed-freezer-noodle-dough", name: "Тесто-лапша" }
];

const readyGarnishOptions = [
  "Пюре картофельное",
  "Макароны",
  "Рис отварной",
  "Гречка отварная"
];

function createReadyMenuProduct(id, name, price, details, options = {}) {
  const unit = options.unit || "за 1 порц";
  const detailsText = String(details || "").trim();
  const sizeMatch = detailsText.match(
    /^(\d+(?:[.,]\d+)?\s*(?:г|кг|шт|порц(?:ия)?|чашка|л))(?:\s*·\s*(.*))?$/i
  );
  const servingSize = sizeMatch ? sizeMatch[1].trim() : "";
  const remainingDetails = sizeMatch
    ? String(sizeMatch[2] || "").trim()
    : detailsText;
  const normalizedUnit = unit
    .replace(/^за\s*/i, "")
    .replace(/^1\s+/, "")
    .replace(/^порц$/i, "порция");
  const normalizedServingSize = servingSize
    .replace(/^1\s+/, "")
    .replace(/^порц$/i, "порция");
  const isRedundantSize = normalizedServingSize === normalizedUnit ||
    /^1\s+порц(?:ия)?$/i.test(servingSize);

  const product = {
    id: `ready-menu-${id}`,
    catalog: "ready",
    category: options.category || "Горячие блюда",
    name,
    details: [
      remainingDetails,
      options.garnish ? "Гарнир на выбор" : ""
    ].filter(Boolean).join(" · "),
    price,
    unit,
    step: 1,
    emoji: options.emoji || "🍽️"
  };

  if (servingSize && !isRedundantSize) {
    product.servingSize = servingSize;
  }

  if (options.readySubcategory) {
    product.readySubcategory = options.readySubcategory;
  }

  if (options.readyMealSection) {
    product.readyMealSection = options.readyMealSection;
  }

  if (options.garnish) {
    product.garnishOptions = readyGarnishOptions;
  }

  return product;
}

const readyMenuProducts = [
  createReadyMenuProduct("manti-beef-pumpkin-onion", "Манты говядина/тыква/лук", 2000, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("manti-beef-onion", "Манты говядина/лук", 2000, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("manti-beef-jusai", "Манты говядина/джусай", 2000, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("manti-beef-potato", "Манты говядина/картофель", 2000, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("manti-yeast-beef-jusai", "Манты дрожжевые говядина/джусай", 2000, "360 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("pelmeni-beef", "Пельмени говядина", 1850, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("pelmeni-eastern", "Пельмени Восточные (говядина, кинза, райхан)", 1850, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("khinkali", "Хинкали", 2100, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("roll-pumpkin-onion", "Рулет тыква/лук", 1500, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("roll-beef-pumpkin-onion", "Рулет говядина/тыква/лук", 2000, "300 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("vareniki-cottage-brynza", "Вареники с творогом/брынзой солёные", 1600, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("vareniki-potato", "Вареники с картофелем", 1600, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("vareniki-potato-mushroom", "Вареники картофель/грибы", 1600, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("vareniki-cottage-spinach", "Вареники творог/шпинат", 1600, "250 г", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", emoji: "🥟" }),
  createReadyMenuProduct("pies-assorted", "Пигоди", 650, "1 шт", { readySubcategory: "Из теста", readyMealSection: "Вторые блюда", unit: "за 1 шт", emoji: "🥧" }),
  createReadyMenuProduct("chicken-kotleta-zhastar", "Котлета «Жастар»", 2000, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),
  createReadyMenuProduct("chicken-tefteli", "Тефтели куриные", 1800, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),
  createReadyMenuProduct("chicken-kotleta", "Котлеты куриные", 1800, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),
  createReadyMenuProduct("chicken-fricassee-mushroom", "Фрикасе с курицей и грибами", 2100, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),
  createReadyMenuProduct("chicken-wings-vegetables", "Крылья запечённые с овощами", 1800, "300 г", { readySubcategory: "Курица", emoji: "🍗" }),
  createReadyMenuProduct("chicken-fillet-tomato-cheese", "Куриное филе с помидором под сыром", 1900, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),
  createReadyMenuProduct("chicken-drumstick", "Голень", 1900, "300 г", { readySubcategory: "Курица", garnish: true, emoji: "🍗" }),

  createReadyMenuProduct("lamb-kuirdak", "Куырдак из баранины", 2200, "350 г", { readySubcategory: "Баранина", emoji: "🍖" }),
  createReadyMenuProduct("lamb-lyulya-kebab", "Люля-кебаб", 1900, "300 г", { readySubcategory: "Баранина", garnish: true, emoji: "🍖" }),

  createReadyMenuProduct("beef-roll-pepper", "Мясные роллы с перцем", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-roll-carrot", "Мясные роллы с морковью", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-roll-zucchini", "Мясные роллы с кабачком", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-stuffed-pepper", "Перец фаршированный", 1900, "300 г", { readySubcategory: "Говядина", emoji: "🫑" }),
  createReadyMenuProduct("beef-cutlets", "Котлеты говяжьи с гарниром", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-belarusian-kolduny", "Котлета «Белорусские колдуны»", 2000, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-tefteli", "Тефтели говяжьи", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-syrne", "Сырне с гарниром", 1900, "350 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-brizol", "Бризоль", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-steak-egg", "Бифштекс с яйцом", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍳" }),
  createReadyMenuProduct("beef-golubtsy", "Голубцы", 2050, "300 г", { readySubcategory: "Говядина", emoji: "🥬" }),
  createReadyMenuProduct("beef-lagman", "Лагман", 2100, "500 г", { readySubcategory: "Говядина", emoji: "🍜" }),
  createReadyMenuProduct("beef-plov", "Плов по-домашнему", 1800, "300 г", { readySubcategory: "Говядина", emoji: "🍛" }),
  createReadyMenuProduct("beef-spaghetti-bolognese", "Спагетти Болоньезе", 1900, "300 г", { readySubcategory: "Говядина", emoji: "🍝" }),
  createReadyMenuProduct("beef-meatballs-spaghetti", "Митболы из говядины со спагетти", 2000, "300 г", { readySubcategory: "Говядина", emoji: "🍝" }),
  createReadyMenuProduct("beef-zrazy-mushroom", "Зразы с грибами", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-stroganoff", "Бефстроганов", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-podzhark", "Поджарок", 1900, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-thai", "Мясо по-тайски", 2000, "300 г", { readySubcategory: "Говядина", garnish: true, emoji: "🍖" }),
  createReadyMenuProduct("beef-liver-kuirdak", "Куырдак из ливера", 2000, "350 г", { readySubcategory: "Говядина", emoji: "🍲" }),

  createReadyMenuProduct("fish-salmon-cutlet", "Котлета из семги", 1800, "300 г", { readySubcategory: "Рыба", garnish: true, emoji: "🐟" }),
  createReadyMenuProduct("fish-pikeperch-cutlet", "Котлета из судака", 1600, "300 г", { readySubcategory: "Рыба", garnish: true, emoji: "🐟" }),
  createReadyMenuProduct("fish-pikeperch-fried", "Судак жареный", 1700, "300 г", { readySubcategory: "Рыба", garnish: true, emoji: "🐟" }),

  createReadyMenuProduct("soup-chicken-meatball-noodles", "Суп-лапша с куриными фрикадельками", 1600, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-chicken-noodles", "Суп-лапша с курицей", 1600, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-lentil-cream", "Чечевичный крем-суп", 1500, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-solyanka", "Солянка сборная", 1700, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-manpar", "Манпар", 1700, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-beef-borscht", "Борщ с мясом говядины", 1600, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-green-cabbage", "Щи зелёные", 1700, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-rassolnik", "Рассольник", 1700, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-fish", "Уха с семгой и судаком", 1900, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-okroshka", "Окрошка (по сезону)", 1500, "1 порция", { category: "Первые блюда", emoji: "🥣" }),
  createReadyMenuProduct("soup-kuksi", "Кукси (по сезону)", 2000, "1 порция", { category: "Первые блюда", emoji: "🥣" }),

  createReadyMenuProduct("pickle-sauerkraut", "Квашеная капуста", 950, "400 г", { category: "Заготовки в банках", readySubcategory: "Соленья", unit: "за 400 г", emoji: "🥬" }),
  createReadyMenuProduct("pickle-cucumbers", "Огурцы маринованные", 750, "300 г", { category: "Заготовки в банках", readySubcategory: "Соленья", unit: "за 300 г", emoji: "🥒" })
];

const readyBreakfastSaladProducts = [
  createReadyMenuProduct("breakfast-porridge", "Каша в ассортименте", 1200, "1 порция", { category: "Завтраки", emoji: "🥣" }),
  createReadyMenuProduct("breakfast-eggs-vegetables", "Яичница с овощами", 1200, "1 порция", { category: "Завтраки", emoji: "🍳" }),
  createReadyMenuProduct("breakfast-eggs-sausages", "Яичница с сосисками", 1300, "1 порция", { category: "Завтраки", emoji: "🍳" }),

  createReadyMenuProduct("salad-herring-under-coat", "Сельдь под шубой", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-olivier", "Оливье", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-crab", "Крабовый", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-greek-feta", "Греческий с сыром Фета", 1800, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-spicy-eggplant", "Салат пикантный из баклажанов", 1700, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-spring-radish", "Салат весенний с редисом", 1600, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-achichuk", "Салат Ачичук", 1150, "150 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-peking", "Салат Пекинский", 1800, "170 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-beet-arugula-feta", "Салат со свёклой, рукколой и сыром Фета", 1900, "170 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-chicken-pineapple", "Салат курица с ананасом", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-cauliflower", "Салат с цветной капустой", 1700, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-pomegranate-bracelet", "Салат гранатовый браслет", 1800, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-caesar", "Салат Цезарь", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-beet-cheese", "Салат свекольный под сыром", 1400, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-malibu", "Салат Малибу", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-eggplant-rolls", "Рулетики из баклажан", 1800, "3 шт", { category: "Салаты", emoji: "🍆" }),
  createReadyMenuProduct("salad-capercaillie-nest", "Салат Гнездо глухаря", 1900, "200 г", { category: "Салаты", emoji: "🥗" }),
  createReadyMenuProduct("salad-kholodets", "Холодец", 2700, "350 г", { category: "Салаты", emoji: "🍲" })
];

const readyBakeryProducts = [
  createReadyMenuProduct("bakery-samsa-chicken", "Самса с курицей", 800, "130 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-samsa-meat", "Самса с мясом", 800, "130 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-samsa-pumpkin", "Самса с тыквой овощная", 600, "130 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-potato-fried", "Пирожок с картофелем жареный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-cabbage-fried", "Пирожок с капустой жареный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-onion-egg-fried", "Пирожок с луком/яйцом жареный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-potato-baked", "Пирожок с картофелем печёный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-cabbage-baked", "Пирожок с капустой печёный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-pirozhok-onion-egg-baked", "Пирожок с луком/яйцом печёный", 350, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-belyash", "Беляш", 450, "80 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-cheburek-meat", "Чебурек с мясом", 550, "90 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-cheburek-meat-jusai", "Чебурек с мясом/джусаем", 550, "90 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-cheburek-chicken", "Чебурек с курицей", 500, "90 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-sausage-dough", "Сосиска в тесте", 580, "120 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🌭" }),
  createReadyMenuProduct("bakery-flatbread", "Лепёшка", 200, "100 г", { category: "Выпечки", unit: "за 1 шт", emoji: "🫓" }),
  createReadyMenuProduct("bakery-mini-burger", "Бургер мини", 800, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🍔" }),
  createReadyMenuProduct("bakery-chicken-croissant", "Круассан с курицей", 1800, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥐" }),
  createReadyMenuProduct("bakery-chunguchmak", "Учпучмак", 500, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥟" }),
  createReadyMenuProduct("bakery-khychin-cheese-potato", "Хычины с сыром и картофелем", 800, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥞" }),
  createReadyMenuProduct("bakery-syrniki-sour-cream", "Сырники со сметаной", 1100, "2 шт", { category: "Выпечки", unit: "за 2 шт", emoji: "🥞" }),
  createReadyMenuProduct("bakery-blini-meat", "Блины с мясом", 1300, "2 шт", { category: "Выпечки", unit: "за 2 шт", emoji: "🥞" }),
  createReadyMenuProduct("bakery-blini-cottage-cheese", "Блины с творогом", 1300, "2 шт", { category: "Выпечки", unit: "за 2 шт", emoji: "🥞" }),
  createReadyMenuProduct("bakery-blini-sour-cream", "Блины со сметаной", 900, "2 шт", { category: "Выпечки", unit: "за 2 шт", emoji: "🥞" }),
  createReadyMenuProduct("bakery-bun-apricot-apple", "Булочка с курагой/яблоком", 450, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥐" }),
  createReadyMenuProduct("bakery-vatrushka", "Ватрушка с творогом", 450, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥐" }),
  createReadyMenuProduct("bakery-sochnik", "Сочники с творогом", 450, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🥐" }),
  createReadyMenuProduct("bakery-cookie-shishka", "Печенье «Шишка» с курагой", 950, "100 г", { category: "Выпечки", emoji: "🍪" }),
  createReadyMenuProduct("bakery-rogalik-cottage-cheese", "Рогалики с творогом", 860, "100 г", { category: "Выпечки", emoji: "🥐" }),
  createReadyMenuProduct("bakery-rogalik-apple", "Рогалики с яблоком", 860, "100 г", { category: "Выпечки", emoji: "🥐" }),
  createReadyMenuProduct("bakery-cookie-cottage-cheese", "Печенье творожное", 860, "100 г", { category: "Выпечки", emoji: "🍪" }),
  createReadyMenuProduct("bakery-cookie-semolina", "Печенье манное", 950, "100 г", { category: "Выпечки", emoji: "🍪" }),
  createReadyMenuProduct("bakery-korzhik", "Коржик", 300, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🍪" }),
  createReadyMenuProduct("bakery-waffle-honey", "Бельгийские вафли с мёдом", 450, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🧇" }),
  createReadyMenuProduct("bakery-cupcake-apricot", "Кексы с абрикосовым джемом", 160, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🧁" }),
  createReadyMenuProduct("bakery-muffin-cottage-raisin", "Маффин творожный с изюмом", 800, "1 шт", { category: "Выпечки", unit: "за 1 шт", emoji: "🧁" })
];

const readyBeverageProducts = [
  createReadyMenuProduct("drink-kompot", "Компот из сухофруктов", 900, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-mors", "Морс ягодный", 900, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-coca-cola-half-liter", "Coca-Cola 0,5 л", 650, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fanta-half-liter", "Fanta 0,5 л", 650, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-sprite-half-liter", "Sprite 0,5 л", 650, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-coca-cola-can-045", "Coca-Cola жестяная банка", 650, "", { category: "Холодные напитки", unit: "за 0,45 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fanta-can-045", "Fanta жестяная банка", 650, "", { category: "Холодные напитки", unit: "за 0,45 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-sprite-can-045", "Sprite жестяная банка", 650, "", { category: "Холодные напитки", unit: "за 0,45 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-coca-cola-glass-025", "Coca-Cola стекло", 650, "", { category: "Холодные напитки", unit: "за 0,25 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fanta-glass-025", "Fanta стекло", 650, "", { category: "Холодные напитки", unit: "за 0,25 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-sprite-glass-025", "Sprite стекло", 650, "", { category: "Холодные напитки", unit: "за 0,25 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-coke-liter", "Coca-Cola 1 л", 750, "1 л", { category: "Холодные напитки", unit: "за 1 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fusetea-peach", "FuseTea персик", 600, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fusetea-lemon", "FuseTea лимон", 600, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fusetea-watermelon", "FuseTea арбуз", 600, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-fusetea-berry", "FuseTea ягодный", 600, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-borjomi-half-liter", "Borjomi", 800, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-borjomi-glass", "Borjomi стекло", 1050, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-borjomi-lemon-limonade", "Borjomi лимонад лимон", 990, "", { category: "Холодные напитки", unit: "за 0,3 л", emoji: "💧" }),
  createReadyMenuProduct("drink-borjomi-tarragon-limonade", "Borjomi лимонад тархун", 990, "", { category: "Холодные напитки", unit: "за 0,3 л", emoji: "💧" }),
  createReadyMenuProduct("drink-borjomi-pear-limonade", "Borjomi лимонад груша", 990, "", { category: "Холодные напитки", unit: "за 0,3 л", emoji: "💧" }),
  createReadyMenuProduct("drink-gorilla-energy", "Gorilla Energy в ассортименте", 700, "", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "🥤" }),
  createReadyMenuProduct("drink-damdi-gas-half-liter", "Вода Damdi с газом 0,5 л", 450, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-damdi-still-half-liter", "Вода Damdi без газа 0,5 л", 450, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-damdi-gas-liter", "Вода Damdi с газом 1 л", 600, "1 л", { category: "Холодные напитки", unit: "за 1 л", emoji: "💧" }),
  createReadyMenuProduct("drink-damdi-still-liter", "Вода Damdi без газа 1 л", 600, "1 л", { category: "Холодные напитки", unit: "за 1 л", emoji: "💧" }),
  createReadyMenuProduct("drink-bonaqua-gas-half-liter", "Вода BonAqua с газом 0,5 л", 450, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-bonaqua-still-half-liter", "Вода BonAqua без газа 0,5 л", 450, "0,5 л", { category: "Холодные напитки", unit: "за 0,5 л", emoji: "💧" }),
  createReadyMenuProduct("drink-bonaqua-gas-liter", "Вода BonAqua с газом 1 л", 600, "1 л", { category: "Холодные напитки", unit: "за 1 л", emoji: "💧" }),
  createReadyMenuProduct("drink-bonaqua-still-liter", "Вода BonAqua без газа 1 л", 600, "1 л", { category: "Холодные напитки", unit: "за 1 л", emoji: "💧" })
];

/* ======================================================
   ТОВАРЫ
====================================================== */

const products = [
  {
    id: "ready-1",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Сырне говядина с картофелем",
    details: "На 4 человека",
    price: 17000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍲"
  },
  {
    id: "ready-2",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Цыплята табака с овощами",
    details: "2 шт",
    price: 5500,
    unit: "за 1 шт",
    step: 1,
    emoji: "🍗"
  },
  {
    id: "ready-3",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Стейки из семги со сливочным соусом, овощами и крокетами",
    price: 30000,
    unit: "за 6–7 порций",
    step: 1,
    emoji: "🐟"
  },
  {
    id: "ready-escolar-steaks",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Стейки Эсколар (масляная рыба)",
    details: "В сливочном соусе и с овощами",
    price: 30000,
    unit: "за 6–7 порций",
    step: 1,
    emoji: "🐟"
  },
  {
    id: "ready-lamb-shanks",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Лытки баранины с овощами и картофелем",
    details: "8 шт",
    price: 30000,
    unit: "за 1 порц",
    step: 1,
    emoji: "🍖"
  },
  {
    id: "ready-duck-apples-prunes",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Утка запеченная с яблоками и черносливом",
    details: "С клюквенным соусом",
    price: 30000,
    unit: "за 1 шт",
    step: 1,
    emoji: "🍗"
  },
  {
    id: "ready-roasted-chicken-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Ассорти из курицы запеченное",
    details: "Крылья 20 шт, цыплёнок табака 1 шт, куриная голень 5 шт",
    price: 19000,
    unit: "за 1 порц",
    step: 1,
    emoji: "🍗"
  },
  {
    id: "ready-4",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Куриная голень запеченная в духовке",
    price: 7500,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗"
  },
  {
    id: "ready-breaded-chicken-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Ассорти из курицы в панировке",
    details: "Острые и классические крылья, голень в кляре, котлеты 300 г, сырный соус, кетчуп и чили по 100 г",
    price: 22000,
    unit: "за 1 порц",
    step: 1,
    emoji: "🍗"
  },
  {
    id: "ready-6",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Куриная грудка, запечённая со шпинатом и сыром",
    details: "С гарниром на выбор",
    price: 3500,
    unit: "за 1 порц",
    step: 1,
    emoji: "🍽️"
  },
  {
    id: "ready-5",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Дорадо маринованное запеченное",
    price: 6000,
    unit: "за 1 шт",
    step: 1,
    emoji: "🐠"
  },
  {
    id: "ready-seabass-baked",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Горячие блюда и закуски",
    name: "Сибас маринованный запеченный",
    price: 6000,
    unit: "за 1 шт",
    step: 1,
    emoji: "🐟"
  },

  {
    id: "frozen-1",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты говядина, лук",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "ready-salad-herring-under-coat",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Сельдь под шубой",
    details: "По желанию с яйцом и яблоком",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-olivier-meat",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Оливье с мясом",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-olivier-sausage",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Оливье с колбасой",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-french",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Французский салат",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-malibu",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Малибу",
    details: "Помидор, огурцы, кукуруза, курица, копчёная курица, сыр и сухарики",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-capercaillie-nest",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Гнездо глухаря с копчёной курицей",
    details: "Огурцы, копчёная курица, яйца, перепелиные яйца, картофель пай, майонез",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-caesar-grilled-chicken",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Цезарь с куриной гриль",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-crab",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Крабовый салат",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-vinaigrette",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Винегрет",
    price: 7290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-greek-feta",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Греческий с сыром фета",
    price: 8290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-chicken-pineapple",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат с курицей и ананасами",
    details: "Отварная курица, консервированный ананас, сыр Гауда, яйцо, кукуруза",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-warm-eggplant",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат тёплый из баклажан",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-pomegranate-bracelet",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат Гранатовый браслет",
    details: "Картофель, отварная курица или копчёная курица, морковь, яйца, гранат, майонез",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-beet-arugula",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат со свёклой и рукколой",
    details: "Отварная свёкла, сыр фета, черри, грецкий орех, медовый и бальзамический соусы",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-spicy-eggplant",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат баклажаны пикантные",
    details: "Обжаренные баклажаны, лук, шампиньоны, болгарский перец, кинза, sweet chili и соевый соус",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-peking",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат Пекинский",
    details: "Отварная говядина, огурцы, морковь, полугорький перец, обжаренный лук, чеснок, кинза, кунжут, соевый соус",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-funchoza-meat",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Фунчоза с мясом",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-funchoza-vegetable",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Фунчоза овощная",
    price: 7290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-canary-breakfast",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат Завтрак на Канарах",
    details: "Цветная капуста, брокколи, помидоры черри, редис, маслины, оливки, микс салат, пармезан, заправка с прованскими травами",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-lember",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат Лембер",
    details: "Картофель, мясо, грибы, лук, маринованные огурцы, зелень, майонез",
    price: 8790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-chili-cabbage",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат с чили, белокочанной капустой и помидорами",
    details: "Черри, твёрдый сыр, зелёный лук, заправка из майонеза, горчицы и перца",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "ready-salad-stracciatella",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Салаты",
    name: "Салат с сыром Страчателла",
    price: 8990,
    unit: "за 1 порц",
    step: 1,
    emoji: "🥗"
  },
  {
    id: "frozen-2",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты говядина, лук, тыква",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-xl",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной XL",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-lean-xl",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной без жира XL",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-standard",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной стандарт",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-lean-standard",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной без жира стандарт",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-mini",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной мини",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-beef-lean-mini",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с говядиной без жира мини",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-eastern-beef",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени «Восточные» с говядиной, кинзой и базиликом",
    description: "",
    price: 6690,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-chicken",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени из куриного филе",
    description: "",
    price: 4990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-lamb-standard",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с бараниной стандарт",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-lamb-xl",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с бараниной XL",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-horse-standard",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с кониной (жая) стандарт",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-horse-xl",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени XL с кониной (жая)",
    description: "",
    price: 6890,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-turkey",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с индейкой",
    description: "",
    price: 5690,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-salmon",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с сёмгой",
    description: "",
    price: 8990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pelmeni-pikeperch",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Пельмени с судаком",
    description: "",
    price: 7490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-khinkali-beef",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Хинкали (говядина, кинза, специи)",
    description: "С говядиной, кинзой и специями",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-khinkali-salmon-spinach",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Хинкали (семга, шпинат, специи)",
    description: "С сёмгой, шпинатом и специями",
    price: 7990,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥟",
    isNew: true
  },
  {
    id: "frozen-4",
    catalog: "frozen",
    group: "Из теста",
    category: "Пельмени",
    name: "Равиоли (курица, сыр)",
    description: "Сочная начинка и тонкое тесто",
    price: 11000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: true
  },
  {
    id: "frozen-manti-beef-potato",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты говядина, лук, картошка",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-beef-jusai",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты говядина, джусай, лук",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-vegetable-pumpkin-potato",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты тыква, лук, картошка (овощные)",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-vegetable-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты тыква, лук (овощные)",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-chicken-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты курица, тыква, лук",
    description: "",
    price: 4990,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-chicken",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты курица, лук",
    description: "",
    price: 4990,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-lamb",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты баранина, лук",
    description: "",
    price: 7390,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-lamb-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты баранина, лук, тыква",
    description: "",
    price: 7390,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-lamb-jusai",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты баранина, джусай, лук",
    description: "",
    price: 7390,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-beef-lamb-mix",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты микс говядина+баранина",
    description: "",
    price: 7390,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-horse",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты конина (жая)",
    description: "",
    price: 7590,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-horse-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты конина, тыква (жая)",
    description: "",
    price: 7590,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-manti-ready",
    catalog: "frozen",
    group: "Из теста",
    category: "Манты",
    name: "Манты готовые любой вид",
    description: "",
    price: 1000,
    unit: "за 1 кг",
    piecesPerKg: "20–22",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-cherry",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с вишней",
    description: "",
    price: 7590,
    unit: "за 1 кг",
    badge: "под заказ",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-potato",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с картошкой",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-potato-mushroom",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с картошкой и грибами",
    description: "",
    price: 4590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-mushroom-onion",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с грибами и луком",
    description: "",
    price: 6590,
    unit: "за 1 кг",
    badge: "под заказ",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-brynza-cottage-cheese",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с брынзой и творогом солёные",
    description: "",
    price: 4990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-brynza-spinach",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с брынзой, творогом и шпинатом",
    description: "",
    price: 4990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-cabbage",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с капустой",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    badge: "под заказ",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-vareniki-sauerkraut",
    catalog: "frozen",
    group: "Из теста",
    category: "Вареники",
    name: "Вареники с капустой квашеной",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    badge: "под заказ",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-roll-beef-pumpkin-onion",
    catalog: "frozen",
    group: "Из теста",
    category: "Рулет",
    name: "Рулет говядина, тыква, лук",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-roll-beef-jusai-onion",
    catalog: "frozen",
    group: "Из теста",
    category: "Рулет",
    name: "Рулет говядина, джусай, лук",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-roll-vegetable-pumpkin-onion",
    catalog: "frozen",
    group: "Из теста",
    category: "Рулет",
    name: "Рулет тыква, лук (овощной)",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-roll-vegetable-pumpkin-potato",
    catalog: "frozen",
    group: "Из теста",
    category: "Рулет",
    name: "Рулет тыква, лук, картошка (овощной)",
    description: "",
    price: 4290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-3",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты Жастар (куриное филе, сыр моцарелла, сливочное масло, панировочные сухари)",
    description: "",
    price: 6000,
    unit: "за 4 шт",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-pepper-meat-rice",
    catalog: "frozen",
    group: "Из фарша",
    category: "Перцы фаршированные",
    name: "Фаршированные перчики мясо, рис",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🫑",
    isNew: false
  },
  {
    id: "frozen-pepper-vegetable-rice",
    catalog: "frozen",
    group: "Из фарша",
    category: "Перцы фаршированные",
    name: "Фаршированные перчики овощные с рисом",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🫑",
    isNew: false
  },
  {
    id: "frozen-pepper-buckwheat-mushroom",
    catalog: "frozen",
    group: "Из фарша",
    category: "Перцы фаршированные",
    name: "Фаршированные перчики гречка с грибами",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🫑",
    isNew: false
  },
  {
    id: "frozen-golubtsy-beef-peking",
    catalog: "frozen",
    group: "Из фарша",
    category: "Голубцы",
    name: "Голубцы говядина (пекинская капуста)",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "12",
    step: 1,
    emoji: "🥬",
    isNew: false
  },
  {
    id: "frozen-golubtsy-beef-white-cabbage",
    catalog: "frozen",
    group: "Из фарша",
    category: "Голубцы",
    name: "Голубцы говядина (белокочанная капуста)",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "12",
    step: 1,
    emoji: "🥬",
    isNew: false
  },
  {
    id: "frozen-kotlety-chicken-vegetables",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты куриные с овощами",
    description: "",
    price: 4800,
    unit: "за 4 шт",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-kotlety-belarusian-kolduny",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты Белорусские колдуны",
    description: "",
    price: 5000,
    unit: "за 4 шт",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-kotlety-beef",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты говядина",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    piecesPerKg: "12–14",
    badge: "хит продаж",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-kotlety-beefsteak",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты для бифштекса",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-zrazy-mushroom",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Зразы с грибами",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍽️",
    isNew: false
  },
  {
    id: "frozen-zrazy-egg",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Зразы с яйцом",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍽️",
    isNew: false
  },
  {
    id: "frozen-meat-roll-zucchini-cheese",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Мясные роллы с кабачком и сыром",
    description: "",
    price: 10000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍽️",
    isNew: false
  },
  {
    id: "frozen-meat-roll-pepper-cheese",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Мясные роллы с перцем и сыром",
    description: "",
    price: 10000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍽️",
    isNew: false
  },
  {
    id: "frozen-meat-roll-carrot-cheese",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Мясные роллы с морковью и сыром",
    description: "",
    price: 10000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍽️",
    isNew: false
  },
  {
    id: "frozen-kotlety-chicken-fillet",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты из куриного филе",
    description: "",
    price: 5590,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-kotlety-turkey",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты из индейки",
    description: "",
    price: 6590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-kotlety-salmon",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты из семги",
    description: "",
    price: 9990,
    unit: "за 1 кг",
    piecesPerKg: "12–14",
    badge: "хит продаж",
    step: 1,
    emoji: "🐟",
    isNew: false
  },
  {
    id: "frozen-kotlety-pikeperch",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты из судака",
    description: "",
    price: 8190,
    unit: "за 1 кг",
    piecesPerKg: "12–14",
    step: 1,
    emoji: "🐟",
    isNew: false
  },
  {
    id: "frozen-kotlety-vegetable-buckwheat",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты овощные с гречкой (гречка, шампиньоны, лук)",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥦",
    isNew: false
  },
  {
    id: "frozen-kotlety-vegetable-corn",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты овощные с кукурузой (морковь, брокколи, перец болгарский, кабачок, кукуруза, лук, чеснок, яйцо, зелень, манная крупа, крахмал)",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥦",
    isNew: false
  },
  {
    id: "frozen-kotlety-vegetable-mix",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты овощной микс (брокколи, цветная капуста, морковь, лук, яйцо, крахмал, манная крупа, панировочные сухари)",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥦",
    isNew: false
  },
  {
    id: "frozen-kotlety-vegetable-potato",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты овощные с картофелем (картофель, белокочанная капуста, брокколи, лук, морковь, чеснок, яйцо, крахмал)",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    piecesPerKg: "15–16",
    step: 1,
    emoji: "🥦",
    isNew: false
  },
  {
    id: "frozen-lyulya-kebab",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Люля-кебаб (говядина, куриное филе, кинза, базилик, филейный жир, лук, специи)",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍢",
    isNew: false
  },
  {
    id: "frozen-tefteli-beef",
    catalog: "frozen",
    group: "Из фарша",
    category: "Тефтели",
    name: "Тефтели говядина стандарт",
    description: "",
    price: 7590,
    unit: "за 1 кг",
    piecesPerKg: "13–14",
    badge: "хит продаж",
    step: 1,
    emoji: "🍲",
    isNew: false
  },
  {
    id: "frozen-tefteli-turkey",
    catalog: "frozen",
    group: "Из фарша",
    category: "Тефтели",
    name: "Тефтели из индейки",
    description: "",
    price: 7590,
    unit: "за 1 кг",
    piecesPerKg: "13–14",
    step: 1,
    emoji: "🍲",
    isNew: false
  },
  {
    id: "frozen-tefteli-turkey-fillet",
    catalog: "frozen",
    group: "Из фарша",
    category: "Тефтели",
    name: "Тефтели из индейки филе",
    description: "",
    price: 5490,
    unit: "за 1 кг",
    piecesPerKg: "13–14",
    step: 1,
    emoji: "🍲",
    isNew: false
  },
  {
    id: "frozen-frikadelki-beef",
    catalog: "frozen",
    group: "Из фарша",
    category: "Фрикадельки",
    name: "Фрикадельки говядина",
    description: "",
    price: 7990,
    unit: "за 1 кг",
    piecesPerKg: "45–50",
    step: 1,
    emoji: "🍲",
    isNew: false
  },
  {
    id: "frozen-frikadelki-chicken",
    catalog: "frozen",
    group: "Из фарша",
    category: "Фрикадельки",
    name: "Фрикадельки куриные",
    description: "",
    price: 5990,
    unit: "за 1 кг",
    piecesPerKg: "45–50",
    step: 1,
    emoji: "🍲",
    isNew: false
  },
  {
    id: "frozen-kotlety-duet",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты Дуэт (говядина, куриное филе, сыр)",
    description: "Говядина, куриное филе и сыр",
    price: 6600,
    unit: "за 1 кг",
    piecesPerKg: "45–50",
    badge: "NEW",
    step: 1,
    emoji: "🍗",
    isNew: true
  },
  {
    id: "frozen-chebureki-jusai",
    catalog: "frozen",
    group: "Из теста",
    category: "Чебуреки",
    name: "Чебуреки с джусаем",
    description: "",
    price: 4590,
    unit: "за 1 кг",
    piecesPerKg: "20",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-chebureki-meat",
    catalog: "frozen",
    group: "Из теста",
    category: "Чебуреки",
    name: "Чебуреки с мясом",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-chebureki-meat-jusai",
    catalog: "frozen",
    group: "Из теста",
    category: "Чебуреки",
    name: "Чебуреки с мясом и джусаем (говядина)",
    description: "",
    price: 6190,
    unit: "за 1 кг",
    piecesPerKg: "20",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-chebupeli-mini",
    catalog: "frozen",
    group: "Из теста",
    category: "Чебуреки",
    name: "Чебупели мини чебуреки с мясом",
    description: "",
    price: 6990,
    unit: "за 1 кг",
    piecesPerKg: "100",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-baby-meat",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса Бейби с мясом",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    piecesPerKg: "28–30",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-beef",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с мясом (говядина)",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-beef-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с мясом и тыквой (говядина)",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-baby-chicken",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с курицей (филе) Бейби",
    description: "",
    price: 6390,
    unit: "за 1 кг",
    piecesPerKg: "32–34",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-chicken",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с курицей (филе)",
    description: "",
    price: 5990,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-chicken-potato",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с курицей (филе) и картофелем",
    description: "",
    price: 5990,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    badge: "хит продаж",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-cheese",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с сыром (сулугуни+брынза)",
    description: "",
    price: 6590,
    unit: "за 1 кг",
    piecesPerKg: "12–14",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-pumpkin",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с тыквой овощная",
    description: "",
    price: 5190,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-samsa-turkey",
    catalog: "frozen",
    group: "Из теста",
    category: "Самса",
    name: "Самса с индейкой",
    description: "",
    price: 6490,
    unit: "за 1 кг",
    piecesPerKg: "18–20",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pie-meat-onion",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с мясом и луком",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-meat-pumpkin",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с мясом и тыквой",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-meat-mushroom",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с мясом и грибами",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-meat-potato",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с мясом и картошкой",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-meat-potato-mushroom",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с мясом, картошкой и грибами",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-chicken-onion",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с курицей и луком",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-chicken-mushroom",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с курицей и грибами",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-chicken-spinach",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с курицей и шпинатом",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-chicken-potato",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с курицей и картошкой",
    description: "",
    price: 6790,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-salmon-onion",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с семгой и луком",
    description: "",
    price: 9490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-salmon-spinach",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с семгой и шпинатом",
    description: "",
    price: 9490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-salmon-cream-cheese",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с семгой и творожным сыром",
    description: "",
    price: 9490,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-cabbage",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с капустой",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-cabbage-egg",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с капустой и яйцами",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-cabbage-green-onion",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с капустой и зеленым луком",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-potato-mushroom",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог с картошкой и грибами",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-sweet-apple",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-sweet-apple-plum",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком и сливой",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    badge: "НОВИНКА",
    step: 1,
    emoji: "🥧",
    isNew: true
  },
  {
    id: "frozen-pie-sweet-plum",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий со сливой",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    badge: "НОВИНКА",
    step: 1,
    emoji: "🥧",
    isNew: true
  },
  {
    id: "frozen-pie-sweet-apple-pear",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком и грушей",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-sweet-apple-lemon",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком и лимоном",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-sweet-apple-cherry",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком и вишней",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-sweet-apple-currant",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пирог сладкий с яблоком и смородиной",
    description: "",
    price: 5290,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pie-any-kind-preparation",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пироги по весу",
    name: "Пироги приготовление любой вид",
    description: "",
    price: 1000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥧",
    isNew: false
  },
  {
    id: "frozen-pirozhki-salmon-spinach",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Слоёные пирожки с сёмгой и шпинатом",
    description: "С сёмгой и шпинатом",
    price: 13000,
    unit: "за 1 кг",
    piecesPerKg: "30–32",
    badge: "NEW",
    step: 1,
    emoji: "🥐",
    isNew: true
  },
  {
    id: "frozen-pirozhki-meat-mushroom",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Слоёные пирожки с мясом и грибами",
    description: "С мясом и грибами",
    price: 13000,
    unit: "за 1 кг",
    piecesPerKg: "25–27",
    badge: "NEW",
    step: 1,
    emoji: "🥐",
    isNew: true
  },
  {
    id: "frozen-blini-plain",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Блины без начинки",
    price: 5490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥞",
    isNew: false
  },
  {
    id: "frozen-blini-meat",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Блины с мясом",
    price: 7490,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥞",
    isNew: false
  },
  {
    id: "frozen-blini-cottage-cheese",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Блины с творогом",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥞",
    isNew: false
  },
  {
    id: "frozen-blini-salmon",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Блины с семгой слабосоленой",
    price: 9990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥞",
    isNew: false
  },
  {
    id: "frozen-rogaliki-apple",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Рогалики с яблоком с/м",
    price: 5590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-rogaliki-cottage-cheese",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Рогалики с творогом с/м",
    price: 5590,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-cookie-cottage-cheese",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Печенье творожное с/м",
    price: 5590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍪",
    isNew: false
  },
  {
    id: "frozen-cookie-pinecone-apricot",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Печенье Шишечка с курагой с/м",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍪",
    isNew: false
  },
  {
    id: "frozen-baursak",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Баурсак на заказ",
    price: 3790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍩",
    isNew: false
  },
  {
    id: "frozen-chak-chak-raisin",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Чак-чак с изюмом",
    price: 7490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍯",
    isNew: false
  },
  {
    id: "frozen-khvorost",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Хворост на заказ за сутки",
    price: 7490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥨",
    isNew: false
  },
  {
    id: "frozen-bun-apple-apricot",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Булочка с яблоком и курагой",
    price: 450,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-bun-sugar",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Булочка с сахаром без начинки",
    price: 450,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-vatrushka-cottage-cheese",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Ватрушка с творогом",
    price: 450,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-mini-buns-assorted",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Булочки мини в ассортименте",
    price: 300,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-sugar-korzhik",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Коржик с сахаром",
    price: 300,
    unit: "за 1 шт",
    step: 1,
    emoji: "🍪",
    isNew: false
  },
  {
    id: "frozen-pirozhok-potato",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Пирожки с картошкой",
    price: 320,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pirozhok-cabbage",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Пирожки с капустой",
    price: 320,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-pirozhok-onion-egg",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Пирожки с луком и яйцом",
    price: 320,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-sausage-in-dough",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Сосиска в тесте",
    price: 520,
    unit: "за 1 шт",
    step: 1,
    emoji: "🌭",
    isNew: false
  },
  {
    id: "frozen-belyash-meat",
    catalog: "frozen",
    group: "Выпечка",
    category: "Пирожки",
    name: "Беляши с мясом",
    price: 430,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-sloyka-apple",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Слойки с яблоком",
    price: 5190,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-mini-burger",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Мини бургер",
    price: 900,
    unit: "за 1 шт",
    step: 1,
    emoji: "🍔",
    isNew: false
  },
  {
    id: "frozen-large-chicken-croissant",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Круассан большой с курицей",
    price: 1900,
    unit: "за 1 шт",
    step: 1,
    emoji: "🥐",
    isNew: false
  },
  {
    id: "frozen-lepeshka",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Лепешка (100 г)",
    price: 200,
    unit: "за 1 шт",
    step: 1,
    emoji: "🫓",
    isNew: false
  },
  {
    id: "frozen-syrniki-regular",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Сырники с домашним творогом",
    description: "",
    price: 6590,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥞",
    isNew: false
  },
  {
    id: "frozen-5",
    catalog: "frozen",
    group: "Выпечка",
    category: "Выпечка и печенье",
    name: "Сырники с домашним творогом без глютена",
    description: "С домашним творогом, без глютена",
    price: 8590,
    unit: "за 1 кг",
    badge: "хит продаж",
    step: 1,
    emoji: "🥞",
    isNew: true
  },
  {
    id: "frozen-escolar",
    catalog: "frozen",
    group: "Мясо",
    category: "Рыба (полуфабрикаты)",
    name: "Эсколар (масляная рыба) с/м",
    description: "Подготовлена к приготовлению",
    price: 16000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🐟",
    isNew: true
  },
  {
    id: "frozen-6",
    catalog: "frozen",
    group: "Мясо",
    category: "Рыба (полуфабрикаты)",
    name: "Дорадо маринованное с/м",
    description: "Маринованная рыба",
    price: 5000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🐟",
    isNew: true
  },
  {
    id: "frozen-seabass-marinated",
    catalog: "frozen",
    group: "Мясо",
    category: "Рыба (полуфабрикаты)",
    name: "Сибас маринованный с/м",
    description: "Маринованная рыба",
    price: 5000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🐟",
    isNew: true
  },
  {
    id: "frozen-chicken-nuggets",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Закуски",
    name: "Куриные наггетсы",
    price: 5990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-wings-classic",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Закуски",
    name: "Куриные крылья Damdi классические",
    price: 5990,
    unit: "за 1 кг",
    badge: "на заказ",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-wings-spicy",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Закуски",
    name: "Куриные крылья Damdi острые",
    price: 5990,
    unit: "за 1 кг",
    badge: "на заказ",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-potato-croquettes",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Закуски",
    name: "Картофельные крокеты",
    price: 3990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥔",
    isNew: false
  },
  {
    id: "frozen-potato-croquettes-cheese",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Закуски",
    name: "Картофельные крокеты с сыром",
    price: 3990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥔",
    isNew: false
  },
  {
    id: "frozen-dough-lagman",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Тесто на лагман",
    price: 3790,
    unit: "за 1 кг",
    badge: "на заказ за сутки",
    step: 1,
    emoji: "🍜",
    isNew: false
  },
  {
    id: "frozen-dough-beshbarmak",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Тесто на бешбармак",
    price: 3790,
    unit: "за 1 кг",
    badge: "на заказ",
    step: 1,
    emoji: "🍜",
    isNew: false
  },
  {
    id: "frozen-egg-noodles-dried",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Лапша яичная сушеная",
    price: 4590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍜",
    isNew: false
  },
  {
    id: "frozen-dough-manpar-dried",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Тесто на манпар сушеное",
    price: 4590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍜",
    isNew: false
  },
  {
    id: "frozen-yeast-dough-fresh",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Тесто дрожжевое п/ф свежее",
    price: 2590,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥖",
    isNew: false
  },
  {
    id: "frozen-unleavened-dough-manti-dumplings",
    catalog: "frozen",
    group: "Из теста",
    category: "Тесто-лапша",
    name: "Тесто пресное для мант/пельменей",
    price: 3790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥟",
    isNew: false
  },
  {
    id: "frozen-canape-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Ассорти канапе",
    details: "Канапе с белой рыбой, зелёным маслом и шпинатом; завитки с ветчиной; канапе с сельдью, соте из баклажанов и сёмгой",
    price: 20000,
    unit: "за 30 шт",
    step: 1,
    emoji: "🍢",
    isNew: false
  },
  {
    id: "frozen-vegetable-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Овощное ассорти",
    details: "Брокколи, цветная капуста, помидоры черри, огурец, перец светофор, стебель сельдерея, зелень, азиатский соус",
    price: 9790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥦",
    isNew: false
  },
  {
    id: "frozen-cheese-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Сырное ассорти",
    details: "Блю чиз, камамбер, пармезан, маасдам, сыр с орехом, виноград, мёд и грецкий орех",
    price: 15000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🧀",
    isNew: false
  },
  {
    id: "frozen-fish-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рыбное ассорти",
    details: "Белая рыба, сёмга, лук, лимон, маслины, оливки и лист салата",
    price: 15000,
    unit: "за 350 г",
    step: 1,
    emoji: "🐟",
    isNew: false
  },
  {
    id: "frozen-horse-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Конское ассорти",
    details: "Отварные язык и жая, лист салата, помидоры черри, красный лук",
    price: 15000,
    unit: "за 400 г",
    step: 1,
    emoji: "🍖",
    isNew: false
  },
  {
    id: "frozen-eggplant-rolls",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рулетики из баклажан",
    details: "Грецкий орех, майонез, помидор, перец, лист салата, кинза и чеснок",
    price: 18000,
    unit: "за 30 шт",
    step: 1,
    emoji: "🍆",
    isNew: false
  },
  {
    id: "frozen-fruit-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Фруктовое ассорти",
    details: "Ананас, апельсин, два вида винограда, манго, киви, мандарины, бананы, два вида яблок, питахайя, клубника, грейпфрут, груша и гранат",
    price: 35000,
    unit: "за 4 кг",
    step: 1,
    emoji: "🍇",
    isNew: false
  },
  {
    id: "frozen-rustic-appetizer",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Закуска деревенская",
    details: "Сельдь, маринованный огурец, отварной картофель, обжаренный красный лук, зелёный лук и зелень",
    price: 7790,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥗",
    isNew: false
  },
  {
    id: "frozen-burrata-appetizer",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Закуска с сыром Бурата",
    price: 8990,
    unit: "за 1 порц",
    step: 1,
    emoji: "🧀",
    isNew: false
  },
  {
    id: "frozen-aspic-assortment",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Холодец ассорти (говядина+курица)",
    price: 8500,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍖",
    isNew: false
  },
  {
    id: "frozen-chicken-roll-classic",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рулет куриный классический",
    price: 7000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-roll-walnut",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рулет куриный с грецким орехом",
    price: 7000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-roll-cheese",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рулет куриный с сыром",
    price: 7000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-roll-prune",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Рулет куриный с черносливом",
    price: 7000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-hunting-sausages",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Охотничьи колбаски домашние",
    price: 13000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🌭",
    isNew: false
  },
  {
    id: "frozen-krakow-sausage",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Краковская колбаса домашняя",
    price: 13000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🌭",
    isNew: false
  },
  {
    id: "frozen-okroshka-meat",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Окрошка мясная (сухой вид, 1,3 кг)",
    price: 7500,
    unit: "за 1 ведро",
    step: 1,
    emoji: "🥣",
    isNew: false
  },
  {
    id: "frozen-okroshka-sausage",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Окрошка с колбасой (сухой вид, 1,3 кг)",
    price: 7500,
    unit: "за 1 ведро",
    step: 1,
    emoji: "🥣",
    isNew: false
  },
  {
    id: "frozen-okroshka-beet-vegetable",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Окрошка свекольная овощная (сухой вид, 1,3 кг)",
    price: 5500,
    unit: "за 1 ведро",
    step: 1,
    emoji: "🥣",
    isNew: false
  },
  {
    id: "frozen-okroshka-radish-vegetable",
    catalog: "frozen",
    group: "Готовая еда",
    category: "Холодные закуски",
    name: "Окрошка с редиской овощная (сухой вид, 1,3 кг)",
    price: 5500,
    unit: "за 1 ведро",
    step: 1,
    emoji: "🥣",
    isNew: false
  },
  {
    id: "frozen-coldcut-jelly-kit",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Набор на холодец",
    price: 2200,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-lamb-shanks-jelly",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Лытки на холодец",
    price: 4500,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-ribs",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Ребра говядина",
    price: 7550,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-marrow-bone",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Кость мозговая трубчатая",
    price: 2800,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-brisket",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Грудинка с мясом",
    price: 8000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-osso-buco",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Особуко",
    price: 7600,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-cuts-assorted",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Нарезка мякоть",
    details: "Для гуляша, бефстроганова, мант, лагмана и плова",
    price: 9730,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-medallions",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Медальоны",
    price: 19000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-kazy",
    catalog: "frozen",
    group: "Мясо",
    category: "Мясо (полуфабрикаты)",
    name: "Казы с/м",
    price: 11000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-home-chicken",
    catalog: "frozen",
    group: "Мясо",
    category: "Курица (полуфабрикаты)",
    name: "Курица домашняя с/м",
    price: 4900,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-chicken-fillet",
    catalog: "frozen",
    group: "Мясо",
    category: "Курица (полуфабрикаты)",
    name: "Куриное филе с/м",
    price: 3700,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-salmon-steak",
    catalog: "frozen",
    group: "Мясо",
    category: "Рыба (полуфабрикаты)",
    name: "Стейк семги с/м",
    price: 16000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🐟",
    isNew: false
  },
  {
    id: "frozen-club-steak",
    catalog: "frozen",
    group: "Мясо",
    category: "Стейки маринованные",
    name: "Клаб стейк",
    price: 10200,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-ribeye-boneless",
    catalog: "frozen",
    group: "Мясо",
    category: "Стейки маринованные",
    name: "Рибай без кости",
    price: 17000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-ribeye-bone-in",
    catalog: "frozen",
    group: "Мясо",
    category: "Стейки маринованные",
    name: "Рибай на кости",
    price: 16000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-new-york-steak",
    catalog: "frozen",
    group: "Мясо",
    category: "Стейки маринованные",
    name: "Нью Йорк",
    price: 15000,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-beef-sausages",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Говяжьи колбаски",
    price: 6990,
    unit: "за 1 кг",
    step: 1,
    emoji: "🌭",
    isNew: false
  },
  {
    id: "frozen-chicken-sausages",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Колбаски куриные",
    price: 6490,
    unit: "за 1 кг",
    step: 1,
    emoji: "🌭",
    isNew: false
  },
  {
    id: "frozen-burger-patties-onion",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты для бургера с луком",
    price: 1840,
    unit: "за 1 кг",
    piecesPerKg: "2",
    step: 1,
    emoji: "🍔",
    isNew: false
  },
  {
    id: "frozen-burger-patties-no-onion",
    catalog: "frozen",
    group: "Из фарша",
    category: "Котлеты",
    name: "Котлеты для бургера без лука",
    price: 1840,
    unit: "за 1 кг",
    piecesPerKg: "2",
    step: 1,
    emoji: "🍔",
    isNew: false
  },
  {
    id: "frozen-minced-beef-15-fat",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Фарш 15% жирности",
    price: 6400,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-minced-beef-lean",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Фарш без жира",
    price: 8400,
    unit: "за 1 кг",
    step: 1,
    emoji: "🥩",
    isNew: false
  },
  {
    id: "frozen-minced-chicken",
    catalog: "frozen",
    group: "Из фарша",
    category: "Из фарша",
    name: "Фарш куриный",
    price: 3700,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-marinated-wings-shashlik",
    catalog: "frozen",
    group: "Мясо",
    category: "Шашлыки на заказ",
    name: "Крылья маринованные",
    price: 4700,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍗",
    isNew: false
  },
  {
    id: "frozen-lamb-shashlik-meat",
    catalog: "frozen",
    group: "Мясо",
    category: "Шашлыки на заказ",
    name: "Баранина мякоть",
    price: 6700,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍖",
    isNew: false
  },
  {
    id: "frozen-lamb-shashlik-entrecote",
    catalog: "frozen",
    group: "Мясо",
    category: "Шашлыки на заказ",
    name: "Баранина антрекот",
    price: 6700,
    unit: "за 1 кг",
    step: 1,
    emoji: "🍖",
    isNew: false
  },
  {
    id: "frozen-pickles-cucumbers",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Соленья",
    name: "Огурчики маринованные",
    price: 2500,
    unit: "за 1 л",
    step: 1,
    emoji: "🥒",
    isNew: false
  },
  {
    id: "frozen-pickles-lecho",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Соленья",
    name: "Лечо",
    price: 2000,
    unit: "за 0,5 л",
    step: 1,
    emoji: "🫙",
    isNew: false
  },
  {
    id: "frozen-pickles-adjika",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Соленья",
    name: "Аджика",
    price: 2000,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🫙",
    isNew: false
  },
  {
    id: "frozen-pickles-cobra",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Соленья",
    name: "Кобра",
    price: 2000,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🫙",
    isNew: false
  },
  {
    id: "frozen-pickles-eggplant-tomato",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Соленья",
    name: "Баклажаны в томате",
    price: 2000,
    unit: "за 0,5 л",
    step: 1,
    emoji: "🍆",
    isNew: false
  },
  {
    id: "frozen-jam-peach",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье персиковое",
    price: 2300,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍑",
    isNew: false
  },
  {
    id: "frozen-jam-cherry",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье вишневое",
    price: 2300,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍒",
    isNew: false
  },
  {
    id: "frozen-jam-raspberry",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье малиновое",
    details: "Свежие ягоды",
    price: 2600,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍓",
    isNew: false
  },
  {
    id: "frozen-jam-currant",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье смородиновое",
    details: "Свежие ягоды",
    price: 2600,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🫐",
    isNew: false
  },
  {
    id: "frozen-jam-strawberry",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье клубничное",
    price: 2300,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍓",
    isNew: false
  },
  {
    id: "frozen-jam-plum",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье сливовое",
    price: 2000,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🫐",
    isNew: false
  },
  {
    id: "frozen-jam-apricot",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Варенье абрикосовое",
    price: 2000,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍑",
    isNew: false
  },
  {
    id: "frozen-apricot-jam",
    catalog: "ready",
    category: "Заготовки в банках",
    readySubcategory: "Варенье",
    name: "Джем абрикосовый",
    price: 2000,
    unit: "за 0,4 л",
    step: 1,
    emoji: "🍑",
    isNew: false
  },
  ...readyMenuProducts,
  ...readyBreakfastSaladProducts,
  ...readyBakeryProducts,
  ...readyBeverageProducts
];

/* ======================================================
   СОСТОЯНИЕ
====================================================== */

let activeCatalog = "ready";
let activeCategory = "Все";
let activeReadySubcategory = null;
let activeReadyMealSection = null;
let activeReadySecondSubcategory = null;
let activeReadyBoxSubcategoryId = null;

let activeFrozenGroup = null;
let activeFrozenSubcategory = "Все";

let searchTerm = "";
let cart = loadCart();
let activeGarnishProductId = null;
let garnishModalReturnFocus = null;

/* ======================================================
   HTML-ЭЛЕМЕНТЫ
====================================================== */

const productGrid = document.getElementById("productGrid");
const categoryChips = document.getElementById("categoryChips");
const floatingCart = document.getElementById("floatingCart");
const scrollToTopButton = document.getElementById("scrollToTop");
const searchInput = document.getElementById("searchInput");
const searchTop = document.getElementById("searchTop");
const topbarSearch = document.getElementById("topbarSearch");
const emptyMessage = document.getElementById("emptyMessage");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const garnishModal = document.getElementById("garnishModal");
const garnishModalOptions = document.getElementById("garnishModalOptions");
const garnishModalClose = document.getElementById("garnishModalClose");
const categoryNoticeModal = document.getElementById("categoryNoticeModal");
const categoryNoticeText = document.getElementById("categoryNoticeText");
const categoryNoticeConfirm = document.getElementById("categoryNoticeConfirm");
const siteHeader = document.querySelector(".topbar");
const siteMain = document.querySelector("main");

const checkoutForm = document.getElementById("checkoutForm");
const deliveryAddressFields = document.getElementById("deliveryAddressFields");
const clearCartButton = document.getElementById("clearCart");
const checkoutSection = document.getElementById("checkoutSection");

const catalogTitle = document.getElementById("catalogTitle");
const catalogSubtitle = document.getElementById("catalogSubtitle");

/* ======================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
====================================================== */

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0
  }).format(value) + " ₸";
}

function formatQuantity(value) {
  return String(Math.round(Number(value) || 0));
}

function getProductUnitLabel(product) {
  if (
    product.catalog === "ready" &&
    product.category === "Заготовки в банках"
  ) {
    const jarUnit = String(product.unit || "").trim();
    const literalJarUnit = jarUnit.match(/^за\s*(.+)$/i);

    if (literalJarUnit) {
      return literalJarUnit[1].trim();
    }
  }

  return String(product.unit || "за 1 кг")
    .replace(/^за\s*/i, "")
    .replace(/^1\s+/, "");
}

function getProductQuantityLabel(product) {
  if (
    product.catalog === "ready" &&
    product.category === "Заготовки в банках"
  ) {
    return "шт";
  }

  if (product.category === "Холодные напитки") {
    return "шт";
  }

  const unitLabel = getProductUnitLabel(product);
  const rangeMatch = unitLabel.match(
    /^(\d+(?:[.,]\d+)?\s*[–-]\s*\d+(?:[.,]\d+)?)\s+(.+)$/
  );

  if (rangeMatch) {
    return `набор (${unitLabel})`;
  }

  return unitLabel;
}

function getProduct(productId) {
  const baseProductId = String(productId).split("::", 1)[0];
  return products.find(product => product.id === baseProductId);
}

function getCartItemId(product, garnish = "") {
  return product.garnishOptions?.length
    ? `${product.id}::${encodeURIComponent(garnish)}`
    : product.id;
}

function getCartItemGarnish(cartItemId) {
  const separatorIndex = String(cartItemId).indexOf("::");

  return separatorIndex === -1
    ? ""
    : decodeURIComponent(String(cartItemId).slice(separatorIndex + 2));
}

/* ======================================================
   LOCAL STORAGE И КОРЗИНА
====================================================== */

function loadCart() {
  try {
    const saved = sessionStorage.getItem(CART_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    const normalized = {};

    Object.entries(parsed).forEach(([productId, quantity]) => {
      const product = getProduct(productId);

      const numericQuantity = Number(quantity);

      if (
        product &&
        Number.isFinite(numericQuantity) &&
        numericQuantity > 0
      ) {
        normalized[productId] = Math.max(
          1,
          Math.round(numericQuantity)
        );
      }
    });

    return normalized;
  } catch (error) {
    console.warn("Не удалось загрузить корзину:", error);
    return {};
  }
}

function saveCart() {
  try {
    sessionStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(cart)
    );
  } catch (error) {
    console.warn("Не удалось сохранить корзину:", error);
  }
}

function loadCheckoutForm() {
  try {
    const saved = localStorage.getItem(CHECKOUT_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    const fieldNames = [
      "name",
      "phone",
      "delivery",
      "addressStreet",
      "addressHouse",
      "addressEntrance",
      "addressFloor",
      "addressApartment"
    ];

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return fieldNames.reduce((formData, fieldName) => {
      if (typeof parsed[fieldName] === "string") {
        formData[fieldName] = parsed[fieldName];
      }

      return formData;
    }, {});
  } catch (error) {
    console.warn("Не удалось загрузить данные оформления:", error);
    return {};
  }
}

function saveCheckoutForm(formData) {
  try {
    localStorage.setItem(
      CHECKOUT_STORAGE_KEY,
      JSON.stringify(formData)
    );
  } catch (error) {
    console.warn("Не удалось сохранить данные оформления:", error);
  }
}

function getCartQuantity(productId) {
  return Number(cart[productId]) || 0;
}

function getCartCount() {
  return Object.values(cart).filter(
    quantity => quantity > 0
  ).length;
}

function getCartTotal() {
  return Object.entries(cart).reduce(
    (sum, [productId, quantity]) => {
      const product = getProduct(productId);

      return product
        ? sum + product.price * quantity
        : sum;
    },
    0
  );
}

function changeQuantity(productId, action) {
  const product = getProduct(productId);

  if (!product) return;

  const currentQuantity = getCartQuantity(productId);
  const step = Number(product.step) || 1;

  if (action === "add" || action === "increase") {
    cart[productId] = currentQuantity + step;
  } else if (action === "decrease") {
    const nextQuantity = currentQuantity - step;

    if (nextQuantity <= 0) {
      delete cart[productId];
    } else {
      cart[productId] = nextQuantity;
    }
  }

  saveCart();
  renderAll();

  if (action === "add") {
    showCategoryNotice(product.catalog);
  }
}

const categoryNoticeMessages = {
  ready:
    "Внимание! Некоторые блюда могут отсутствовать. Наличие и итоговую стоимость подтвердит менеджер.",
  frozen:
    "Внимание! Замороженные продукты готовятся преимущественно под заказ. Рекомендуем оформить предзаказ за 1 день. Наличие уточняйте у менеджера."
};

let activeCategoryNotice = null;

function isCategoryNoticeSeen(catalog) {
  const storageKey = catalog === "ready"
    ? READY_NOTICE_STORAGE_KEY
    : FROZEN_NOTICE_STORAGE_KEY;

  try {
    return sessionStorage.getItem(storageKey) === "true";
  } catch (error) {
    console.warn("Не удалось загрузить отметку уведомления:", error);
    return false;
  }
}

function markCategoryNoticeSeen(catalog) {
  const storageKey = catalog === "ready"
    ? READY_NOTICE_STORAGE_KEY
    : FROZEN_NOTICE_STORAGE_KEY;

  try {
    sessionStorage.setItem(storageKey, "true");
  } catch (error) {
    console.warn("Не удалось сохранить отметку уведомления:", error);
  }
}

function showCategoryNotice(catalog) {
  if (
    (catalog !== "ready" && catalog !== "frozen") ||
    !categoryNoticeModal ||
    !categoryNoticeText ||
    isCategoryNoticeSeen(catalog) ||
    activeCategoryNotice
  ) {
    return;
  }

  activeCategoryNotice = catalog;
  categoryNoticeText.textContent = categoryNoticeMessages[catalog];
  categoryNoticeModal.hidden = false;
  document.body.classList.add("category-notice-open");
  if (siteHeader) siteHeader.inert = true;
  if (siteMain) siteMain.inert = true;

  requestAnimationFrame(() => {
    categoryNoticeModal.classList.remove("is-closing");
    categoryNoticeModal.classList.add("is-open");
  });

  categoryNoticeConfirm?.focus();
}

function closeCategoryNotice() {
  if (!categoryNoticeModal || categoryNoticeModal.hidden) return;

  if (activeCategoryNotice) {
    markCategoryNoticeSeen(activeCategoryNotice);
  }

  categoryNoticeModal.classList.remove("is-open");
  categoryNoticeModal.classList.add("is-closing");

  window.setTimeout(() => {
    categoryNoticeModal.hidden = true;
    categoryNoticeModal.classList.remove("is-closing");
    document.body.classList.remove("category-notice-open");
    if (siteHeader) siteHeader.inert = false;
    if (siteMain) siteMain.inert = false;
    activeCategoryNotice = null;
  }, 220);
}

function removeFromCart(productId) {
  delete cart[productId];

  saveCart();
  renderAll();
}

function clearCart() {
  cart = {};

  saveCart();
  renderAll();
}

/* ======================================================
   КАТЕГОРИИ
====================================================== */

function getReadyCategories() {
  return Object.keys(readyCategoryTree);
}

function getFrozenGroups() {
  return Object.keys(frozenCategories);
}

function getFrozenSubcategories(group) {
  return frozenCategories[group] || [];
}

function renderCategories() {
  if (!categoryChips) return;

  categoryChips.hidden = false;

  if (activeCatalog === "ready") {
    renderReadyCategoryChips();
    return;
  }

  renderFrozenCategoryChips();
}

function renderReadyCategoryChips() {
  const categories = getReadyCategories();
  const hotSubcategories = readyCategoryTree["Горячие блюда"];
  const categoryIcons = {
    "Завтраки": "🥞",
    "Первые блюда": "🍲",
    "Салаты": "🥗",
    "Горячие блюда": "🍛",
    "Заморозка в коробках": "📦",
    "Выпечки": "🥐",
    "Соленья": "🫙",
    "Холодные напитки": "🥤"
  };

  categoryChips.className = "category-chips ready-category-browser";
  categoryChips.innerHTML = `
    <div class="market-category-rail" role="group" aria-label="Категории готовых блюд">
      <button
        class="market-category ${activeCategory === "Все" ? "active" : ""}"
        type="button"
        data-category="Все"
        aria-pressed="${activeCategory === "Все"}"
      >
        <span class="market-category-icon all-icon" aria-hidden="true">✳</span>
        <span class="market-category-name">Все</span>
      </button>
      ${categories.map(category => `
        <button
          class="market-category ${activeCategory === category ? "active" : ""}"
          type="button"
          data-category="${escapeHTML(category)}"
          ${category === "Заморозка в коробках" ? `data-ready-category-id="${READY_BOX_CATEGORY_ID}"` : ""}
          aria-pressed="${activeCategory === category}"
        >
          <span class="market-category-icon" aria-hidden="true">${categoryIcons[category] || "✦"}</span>
          <span class="market-category-name">${
            category === "Холодные напитки"
              ? "Напитки"
              : escapeHTML(category)
          }</span>
        </button>
      `).join("")}
    </div>

    ${activeCategory === "Горячие блюда" ? `
      <div class="market-subcategory-rail" role="group" aria-label="Разделы горячих блюд">
        <button
          class="market-subcategory ${activeReadyMealSection === null ? "active" : ""}"
          type="button"
          data-ready-meal-section="Все"
          aria-pressed="${activeReadyMealSection === null}"
        >
          Все
        </button>
        ${hotSubcategories.map(subcategory => `
          <button
            class="market-subcategory ${activeReadyMealSection === subcategory ? "active" : ""}"
            type="button"
            data-ready-meal-section="${escapeHTML(subcategory)}"
            aria-pressed="${activeReadyMealSection === subcategory}"
          >
            ${escapeHTML(subcategory)}
          </button>
        `).join("")}
      </div>
      ${activeReadyMealSection === "Вторые блюда" ? `
        <div class="market-subcategory-rail" role="group" aria-label="Подкатегории вторых блюд">
          <button
            class="market-subcategory ${activeReadySecondSubcategory === null ? "active" : ""}"
            type="button"
            data-ready-second-subcategory="Все"
            aria-pressed="${activeReadySecondSubcategory === null}"
          >
            Все
          </button>
          ${READY_SECOND_SUBCATEGORIES.map(subcategory => `
            <button
              class="market-subcategory ${activeReadySecondSubcategory === subcategory ? "active" : ""}"
              type="button"
              data-ready-second-subcategory="${escapeHTML(subcategory)}"
              aria-pressed="${activeReadySecondSubcategory === subcategory}"
            >
              ${escapeHTML(subcategory)}
            </button>
          `).join("")}
        </div>
      ` : ""}
    ` : ""}

    ${activeCategory === "Заготовки в банках" ? `
      <div class="market-subcategory-rail" role="group" aria-label="Подкатегории заготовок в банках">
        <button
          class="market-subcategory ${activeReadySubcategory === null ? "active" : ""}"
          type="button"
          data-ready-subcategory="Все"
          aria-pressed="${activeReadySubcategory === null}"
        >
          Все
        </button>
        ${readyCategoryTree["Заготовки в банках"].map(subcategory => `
          <button
            class="market-subcategory ${activeReadySubcategory === subcategory ? "active" : ""}"
            type="button"
            data-ready-subcategory="${escapeHTML(subcategory)}"
            aria-pressed="${activeReadySubcategory === subcategory}"
          >
            ${escapeHTML(subcategory)}
          </button>
        `).join("")}
      </div>
    ` : ""}

    ${activeCategory === "Заморозка в коробках" ? `
      <div class="market-subcategory-rail" role="group" aria-label="Подкатегории заморозки в коробках">
        ${readyBoxSubcategories.map(subcategory => `
          <button
            class="market-subcategory ${(
              subcategory.id === "ready-boxed-freezer-all"
                ? activeReadyBoxSubcategoryId === null
                : activeReadyBoxSubcategoryId === subcategory.id
            ) ? "active" : ""}"
            type="button"
            data-ready-box-subcategory-id="${escapeHTML(subcategory.id)}"
            aria-pressed="${
              subcategory.id === "ready-boxed-freezer-all"
                ? activeReadyBoxSubcategoryId === null
                : activeReadyBoxSubcategoryId === subcategory.id
            }"
          >
            ${escapeHTML(subcategory.name)}
          </button>
        `).join("")}
      </div>
    ` : ""}
  `;
}

function renderFrozenCategoryChips() {
  const groups = getFrozenGroups();
  const categoryIcons = {
    "Новинки": "✨",
    "Из теста": "🥟",
    "Из фарша": "🍖",
    "Мясо": "🥩",
    "Выпечка": "🥐",
    "Заготовки в банках": "🫙",
    "Готовая еда": "🍲"
  };
  categoryChips.className = "category-chips frozen-category-browser";

  let subcategoryRail = "";
  if (activeFrozenGroup && activeFrozenGroup !== "Новинки") {
    const groupProducts = products.filter(
      product =>
        product.catalog === "frozen" &&
        product.group === activeFrozenGroup
    );
    const subcategories = Array.from(new Set([
      ...getFrozenSubcategories(activeFrozenGroup),
      ...groupProducts.map(product => product.category)
    ]));

    subcategoryRail = `
      <div class="market-subcategory-rail" role="group" aria-label="Подкатегории заморозки">
        <button
          class="market-subcategory ${activeFrozenSubcategory === "Все" ? "active" : ""}"
          type="button"
          data-frozen-subcategory="Все"
          aria-pressed="${activeFrozenSubcategory === "Все"}"
        >
          Все
        </button>
        ${subcategories.map(subcategory => `
          <button
            class="market-subcategory ${activeFrozenSubcategory === subcategory ? "active" : ""}"
            type="button"
            data-frozen-subcategory="${escapeHTML(subcategory)}"
            aria-pressed="${activeFrozenSubcategory === subcategory}"
          >
            ${escapeHTML(subcategory)}
          </button>
        `).join("")}
      </div>
    `;
  }

  categoryChips.innerHTML = `
    <div class="market-category-rail" role="group" aria-label="Категории заморозки">
      <button
        class="market-category ${activeFrozenGroup === null ? "active" : ""}"
        type="button"
        data-frozen-all="true"
        aria-pressed="${activeFrozenGroup === null}"
      >
        <span class="market-category-icon all-icon" aria-hidden="true">✳</span>
        <span class="market-category-name">Все</span>
      </button>
      ${groups.map(group => `
        <button
          class="market-category ${
            activeFrozenGroup === group ? "active" : ""
          }"
          type="button"
          data-frozen-group="${escapeHTML(group)}"
          aria-pressed="${activeFrozenGroup === group}"
        >
          <span class="market-category-icon" aria-hidden="true">${
            categoryIcons[group] || "✦"
          }</span>
          <span class="market-category-name">${escapeHTML(group)}</span>
        </button>
      `).join("")}
    </div>
    ${subcategoryRail}
  `;
}

/* ======================================================
   ОБНОВЛЕНИЕ ПЕРЕКЛЮЧАТЕЛЯ КАТАЛОГА
====================================================== */

function updateCatalogTabs() {
  document.querySelectorAll("[data-catalog]").forEach(tab => {
    const isActive =
      tab.dataset.catalog === activeCatalog;

    tab.classList.toggle("active", isActive);

    tab.setAttribute(
      "aria-selected",
      String(isActive)
    );
  });
}

if (searchTop && topbarSearch && searchInput) {
  searchTop.addEventListener("click", () => {
    const isOpening = topbarSearch.hidden;
    topbarSearch.hidden = !isOpening;
    searchTop.closest(".topbar")?.classList.toggle("search-open", isOpening);
    searchTop.setAttribute("aria-expanded", String(isOpening));
    searchTop.setAttribute(
      "aria-label",
      isOpening ? "Закрыть поиск" : "Открыть поиск"
    );
    searchTop.innerHTML = isOpening
      ? `<svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18"></path>
        </svg>`
      : `<svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.8"></circle>
          <path d="m16 16 4.5 4.5"></path>
        </svg>`;

    if (isOpening) {
      searchInput.focus();
    } else {
      searchInput.value = "";
      searchTerm = "";
      renderProducts();
    }
  });

  topbarSearch.addEventListener("submit", event => {
    event.preventDefault();
  });
}

/* ======================================================
   ФИЛЬТРАЦИЯ ТОВАРОВ
====================================================== */

function getVisibleProducts() {
  const normalizedSearch = searchTerm
    .toLowerCase()
    .trim();

  return products.filter(product => {
    if (product.catalog !== activeCatalog) {
      return false;
    }

    let matchesCategory = true;

    if (activeCatalog === "ready") {
      if (activeCategory === "Новинки") {
        matchesCategory = product.isNew === true;
      } else if (activeCategory === "Горячие блюда") {
        if (activeReadyMealSection === "Первые блюда") {
          matchesCategory = product.category === "Первые блюда";
        } else if (activeReadyMealSection === "Вторые блюда") {
          matchesCategory = product.category === "Горячие блюда";

          if (activeReadySecondSubcategory) {
            const secondSubcategoryByReadySubcategory = {
              "Курица": "Из курицы",
              "Баранина": "Из баранины",
              "Говядина": "Из говядины",
              "Рыба": "Из рыбы",
              "Из теста": "Из теста"
            };
            matchesCategory =
              matchesCategory &&
              secondSubcategoryByReadySubcategory[product.readySubcategory] ===
                activeReadySecondSubcategory;
          }
        } else {
          matchesCategory =
            product.category === "Первые блюда" ||
            product.category === "Горячие блюда";
        }
      } else if (activeCategory === "Заготовки в банках") {
        matchesCategory =
          product.category === activeCategory &&
          (!activeReadySubcategory ||
            product.readySubcategory === activeReadySubcategory);
      } else if (activeCategory === "Заморозка в коробках") {
        matchesCategory =
          product.readyCategoryId === READY_BOX_CATEGORY_ID &&
          (!activeReadyBoxSubcategoryId ||
            product.readyBoxSubcategoryId === activeReadyBoxSubcategoryId);
      } else if (activeCategory !== "Все") {
        matchesCategory =
          product.category === activeCategory;
      }
    } else if (activeFrozenGroup === "Новинки") {
      matchesCategory = product.isNew === true;
    } else if (activeFrozenGroup) {
      matchesCategory = product.group === activeFrozenGroup;

      if (
        activeFrozenSubcategory !== "Все" &&
        activeFrozenSubcategory !== "Новинки"
      ) {
        matchesCategory =
          matchesCategory &&
          product.category === activeFrozenSubcategory;
      }
    }

    const searchableText = [
      product.name,
      product.category,
      product.group || "",
      product.description || "",
      product.details || ""
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      searchableText.includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });
}

/* ======================================================
   КНОПКИ КОЛИЧЕСТВА ТОВАРА
====================================================== */

function renderProductControls(product) {
  const cartItemId = product.id;
  const quantity = getCartQuantity(cartItemId);

  if (quantity > 0) {
    return `
      <div class="quantity-control">
        <button
          type="button"
          data-action="decrease"
          data-id="${escapeHTML(cartItemId)}"
        >
          −
        </button>

        <span>${formatQuantity(quantity)} ${getProductQuantityLabel(product)}</span>

        <button
          type="button"
          data-action="increase"
          data-id="${escapeHTML(cartItemId)}"
        >
          +
        </button>
      </div>
    `;
  }

  return `
    <button
      class="add-button"
      type="button"
      data-action="add"
      data-id="${escapeHTML(cartItemId)}"
    >
      +
    </button>
  `;
}

function getProductGarnishCartItems(product) {
  return Object.entries(cart)
    .map(([cartItemId, quantity]) => ({
      cartItemId,
      garnish: getCartItemGarnish(cartItemId),
      quantity
    }))
    .filter(({ cartItemId, garnish, quantity }) =>
      getProduct(cartItemId)?.id === product.id &&
      product.garnishOptions.includes(garnish) &&
      quantity > 0
    );
}

function renderGarnishControls(product) {
  const selectedGarnishes = getProductGarnishCartItems(product);

  return `
    <div class="product-bottom">
      <button
        class="add-button garnish-picker-toggle"
        type="button"
        data-garnish-toggle="${escapeHTML(product.id)}"
        aria-label="Выбрать гарнир для ${escapeHTML(product.name)}"
      >
        +
      </button>
    </div>

    ${selectedGarnishes.length ? `
      <div class="garnish-selected-list">
        ${selectedGarnishes.map(({ cartItemId, garnish, quantity }) => `
          <div class="garnish-selected-item">
            <strong class="garnish-selected-name">${escapeHTML(garnish)}</strong>

            <div class="quantity-control garnish-quantity-control">
              <button
                type="button"
                data-action="decrease"
                data-id="${escapeHTML(cartItemId)}"
                aria-label="Уменьшить порции: ${escapeHTML(garnish)}"
              >
                −
              </button>
              <span>${formatQuantity(quantity)}</span>
              <button
                type="button"
                data-action="increase"
                data-id="${escapeHTML(cartItemId)}"
                aria-label="Увеличить порции: ${escapeHTML(garnish)}"
              >
                +
              </button>
            </div>
          </div>
        `).join("")}
      </div>
    ` : ""}
  `;
}

function openGarnishModal(productId, triggerButton) {
  const product = getProduct(productId);
  if (!product?.garnishOptions?.length || !garnishModal || !garnishModalOptions) {
    return;
  }

  activeGarnishProductId = product.id;
  garnishModalReturnFocus = triggerButton;
  garnishModalOptions.innerHTML = product.garnishOptions.map(garnish => `
    <button
      class="garnish-modal-option"
      type="button"
      data-garnish-modal-add
      data-id="${escapeHTML(getCartItemId(product, garnish))}"
      aria-label="Добавить гарнир: ${escapeHTML(garnish)}"
    >
      <span>${escapeHTML(garnish)}</span>
      <span class="garnish-modal-option-plus" aria-hidden="true">+</span>
    </button>
  `).join("");

  garnishModal.hidden = false;
  document.body.classList.add("garnish-modal-open");
  if (siteHeader) siteHeader.inert = true;
  if (siteMain) siteMain.inert = true;
  garnishModalOptions.querySelector("button")?.focus();
}

function closeGarnishModal() {
  if (!garnishModal || garnishModal.hidden) return;

  garnishModal.hidden = true;
  document.body.classList.remove("garnish-modal-open");
  if (siteHeader) siteHeader.inert = false;
  if (siteMain) siteMain.inert = false;

  const productId = activeGarnishProductId;
  const currentTrigger = Array.from(
    document.querySelectorAll("[data-garnish-toggle]")
  ).find(button => button.dataset.garnishToggle === productId);
  const returnFocus = garnishModalReturnFocus?.isConnected
    ? garnishModalReturnFocus
    : currentTrigger;

  activeGarnishProductId = null;
  garnishModalReturnFocus = null;
  returnFocus?.focus();
}

/* ======================================================
   КАРТОЧКА ТОВАРА
====================================================== */

function renderProductCard(product) {
  const hasGarnishOptions = product.garnishOptions?.length > 0;
  const productUnit = `/ ${getProductUnitLabel(product)}${
    product.piecesPerKg
      ? ` · ≈ ${product.piecesPerKg} шт`
      : product.servingSize
        ? ` · ≈ ${product.servingSize}`
        : ""
  }`;

  return `
    <article class="product-card">
      <div class="product-info">
        <h3>${escapeHTML(product.name)}${
          product.badge
            ? ` <span class="product-badge">${escapeHTML(product.badge)}</span>`
            : ""
        }</h3>

        ${product.details ? `
          <p class="product-detail">
            ${escapeHTML(product.details)}
          </p>
        ` : ""}

        ${product.description ? `
          <p class="product-description">
            ${escapeHTML(product.description)}
          </p>
        ` : ""}

        <div class="product-meta">
          <span class="product-price">
            ${formatMoney(product.price)}
          </span>

          <span class="product-unit">
            ${escapeHTML(productUnit)}
          </span>
        </div>
      </div>

      ${hasGarnishOptions
        ? renderGarnishControls(product)
        : `<div class="product-bottom">${renderProductControls(product)}</div>`}
    </article>
  `;
}

/* ======================================================
   РЕНДЕР ГОТОВЫХ БЛЮД
====================================================== */

function renderReadyProducts(visibleProducts) {
  if (activeCategory === "Новинки") {
    if (!visibleProducts.length) {
      return "";
    }

    return `
      <section class="product-category-section">
        <h3 class="category-section-title">Новинки</h3>
        <div class="product-grid-inner">
          ${visibleProducts.map(renderProductCard).join("")}
        </div>
      </section>
    `;
  }

  const categories = getReadyCategories().filter(
    category => category !== "Новинки"
  );

  return categories.map(category => {
    const categoryProducts = visibleProducts.filter(
      product => category === "Заморозка в коробках"
        ? product.readyCategoryId === READY_BOX_CATEGORY_ID
        : category === "Горячие блюда"
          ? product.category === "Горячие блюда" ||
            product.category === "Первые блюда"
          : product.category === category
    );

    if (!categoryProducts.length) {
      return "";
    }

    if (category === "Горячие блюда") {
      if (activeReadyMealSection === "Первые блюда") {
        const firstProducts = categoryProducts.filter(
          product => product.category === "Первые блюда"
        );

        return firstProducts.length ? `
          <section class="product-category-section ready-category-section">
            <h3 class="category-section-title">Первые блюда</h3>
            <div class="product-grid-inner">
              ${firstProducts.map(renderProductCard).join("")}
            </div>
          </section>
        ` : "";
      }

      if (activeReadyMealSection === "Вторые блюда") {
        const secondSubcategoryByReadySubcategory = {
          "Курица": "Из курицы",
          "Баранина": "Из баранины",
          "Говядина": "Из говядины",
          "Рыба": "Из рыбы",
          "Из теста": "Из теста"
        };
        const secondProducts = categoryProducts.filter(
          product => product.category === "Горячие блюда"
        );

        if (activeReadySecondSubcategory) {
          const selectedProducts = secondProducts.filter(
            product =>
              secondSubcategoryByReadySubcategory[product.readySubcategory] ===
              activeReadySecondSubcategory
          );

          return selectedProducts.length ? `
            <section class="product-category-section ready-category-section">
              <h3 class="category-section-title">
                ${escapeHTML(activeReadySecondSubcategory)}
              </h3>
              <div class="product-grid-inner">
                ${selectedProducts.map(renderProductCard).join("")}
              </div>
            </section>
          ` : "";
        }

        const mappedSections = READY_SECOND_SUBCATEGORIES.map(subcategory => {
          const subcategoryProducts = secondProducts.filter(
            product =>
              secondSubcategoryByReadySubcategory[product.readySubcategory] ===
              subcategory
          );

          if (!subcategoryProducts.length) {
            return "";
          }

          return `
            <section class="product-category-section ready-category-section">
              <h3 class="category-section-title">
                ${escapeHTML(subcategory)}
              </h3>
              <div class="product-grid-inner">
                ${subcategoryProducts.map(renderProductCard).join("")}
              </div>
            </section>
          `;
        }).join("");

        return mappedSections;
      }

      const firstProducts = categoryProducts.filter(
        product => product.category === "Первые блюда"
      );
      const secondProducts = categoryProducts.filter(
        product => product.category === "Горячие блюда"
      );

      return [
        firstProducts.length ? `
          <section class="product-category-section ready-category-section">
            <h3 class="category-section-title">Первые блюда</h3>
            <div class="product-grid-inner">
              ${firstProducts.map(renderProductCard).join("")}
            </div>
          </section>
        ` : "",
        secondProducts.length ? `
          <section class="product-category-section ready-category-section">
            <h3 class="category-section-title">Вторые блюда</h3>
            <div class="product-grid-inner">
              ${secondProducts.map(renderProductCard).join("")}
            </div>
          </section>
        ` : ""
      ].join("");
    }

    if (category === "Заготовки в банках") {
      const subcategories = activeReadySubcategory
        ? [activeReadySubcategory]
        : readyCategoryTree[category];

      return subcategories.map(subcategory => {
        const subcategoryProducts = categoryProducts.filter(
          product => product.readySubcategory === subcategory
        );

        if (!subcategoryProducts.length) {
          return "";
        }

        return `
          <section class="product-category-section ready-category-section">
            <h3 class="category-section-title">
              ${escapeHTML(subcategory)}
            </h3>
            <div class="product-grid-inner">
              ${subcategoryProducts.map(renderProductCard).join("")}
            </div>
          </section>
        `;
      }).join("");
    }

    if (category === "Заморозка в коробках") {
      const subcategories = activeReadyBoxSubcategoryId
        ? readyBoxSubcategories.filter(
            subcategory => subcategory.id === activeReadyBoxSubcategoryId
          )
        : readyBoxSubcategories.filter(
            subcategory => subcategory.id !== "ready-boxed-freezer-all"
          );

      return subcategories.map(subcategory => {
        const subcategoryProducts = categoryProducts.filter(
          product => product.readyBoxSubcategoryId === subcategory.id
        );

        if (!subcategoryProducts.length) {
          return "";
        }

        return `
          <section class="product-category-section ready-category-section">
            <h3 class="category-section-title">
              ${escapeHTML(subcategory.name)}
            </h3>
            <div class="product-grid-inner">
              ${subcategoryProducts.map(renderProductCard).join("")}
            </div>
          </section>
        `;
      }).join("");
    }

    return `
      <section
        class="product-category-section ready-category-section"
        data-section-category="${escapeHTML(category)}"
      >
        <h3 class="category-section-title">
          ${category === "Холодные напитки"
            ? "Напитки"
            : escapeHTML(category)}
        </h3>

        <div class="product-grid-inner">
          ${categoryProducts.map(renderProductCard).join("")}
        </div>
      </section>
    `;
  }).join("");
}

/* ======================================================
   РЕНДЕР ЗАМОРОЗКИ
====================================================== */

function renderFrozenProducts(visibleProducts) {
  if (activeFrozenGroup === "Новинки") {
    return renderFrozenSection(
      "Новинки",
      visibleProducts,
      "Новинки",
      activeFrozenSubcategory === "Новинки"
    );
  }

  const sections = getFrozenGroups().map(group => {
    const groupProducts = visibleProducts.filter(product => {
      if (group === "Новинки") {
        return product.isNew === true;
      }

      return product.group === group;
    });

    if (!groupProducts.length) {
      return "";
    }

    const subcategories = group === "Новинки"
      ? ["Новинки"]
      : Array.from(new Set([
          ...getFrozenSubcategories(group),
          ...groupProducts.map(product => product.category)
        ]));

    return subcategories.map(subcategory => {
      const subcategoryProducts = group === "Новинки"
        ? groupProducts
        : groupProducts.filter(
            product => product.category === subcategory
          );

      if (!subcategoryProducts.length) {
        return "";
      }

      const isTarget =
        activeFrozenGroup === group &&
        activeFrozenSubcategory === subcategory;

      return renderFrozenSection(
        subcategory,
        subcategoryProducts,
        group,
        isTarget
      );
    }).join("");
  }).join("");
  return sections;
}

function renderFrozenSection(title, sectionProducts, group, isTarget) {
  return `
    <section
      class="product-category-section frozen-subcategory-section"
      data-frozen-group-section="${escapeHTML(group)}"
      data-frozen-subcategory-section="${escapeHTML(title)}"
      ${isTarget ? 'data-filter-target="true"' : ""}
    >
      <h3 class="category-section-title">
        ${escapeHTML(title)}
      </h3>

      <div class="product-grid-inner">
        ${sectionProducts.map(renderProductCard).join("")}
      </div>
    </section>
  `;
}

/* ======================================================
   РЕНДЕР КАТАЛОГА
====================================================== */

function renderProducts() {
  if (!productGrid) return;

  const visibleProducts = getVisibleProducts();

  productGrid.innerHTML =
    activeCatalog === "ready"
      ? renderReadyProducts(visibleProducts)
      : renderFrozenProducts(visibleProducts);

  if (emptyMessage) {
    emptyMessage.classList.toggle(
      "hidden",
      visibleProducts.length > 0
    );
  }
}

/* ======================================================
   РЕНДЕР КОРЗИНЫ
====================================================== */

function renderCart() {
  if (cartCount) {
    const count = getCartCount();
    cartCount.textContent = String(count);
    cartCount.hidden = count === 0;
  }

  if (cartTotal) {
    cartTotal.textContent =
      formatMoney(getCartTotal());
  }

  if (!cartItems) return;

  const entries = Object.entries(cart).filter(
    ([productId, quantity]) =>
      getProduct(productId) && quantity > 0
  );

  if (!entries.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span aria-hidden="true">🛍️</span>
        <strong>Корзина пока пустая</strong>
        <p>
          Добавьте товары из каталога — они появятся здесь.
        </p>
      </div>
    `;

    return;
  }

  const renderCartEntry = ([productId, quantity]) => {
    const product = getProduct(productId);
    const garnish = getCartItemGarnish(productId);

    return `
      <article class="cart-item">
        <div class="cart-item-info">
          <h3>${escapeHTML(product.name)}</h3>

          ${garnish ? `<p>Гарнир: ${escapeHTML(garnish)}</p>` : ""}

          <p>
            ${formatMoney(product.price)} / ${getProductUnitLabel(product)}
          </p>

          <strong>
            ${formatMoney(product.price * quantity)}
          </strong>
        </div>

        <div class="cart-item-controls">
          <div class="quantity-control">
            <button
              type="button"
              data-cart-action="decrease"
              data-id="${escapeHTML(productId)}"
            >
              −
            </button>

            <span>${formatQuantity(quantity)} ${getProductQuantityLabel(product)}</span>

            <button
              type="button"
              data-cart-action="increase"
              data-id="${escapeHTML(productId)}"
            >
              +
            </button>
          </div>

          <button
            class="remove-item"
            type="button"
            data-cart-action="remove"
            data-id="${escapeHTML(productId)}"
          >
            Удалить
          </button>
        </div>
      </article>
    `;
  };

  const readyEntries = entries.filter(
    ([productId]) => getProduct(productId)?.catalog === "ready"
  );
  const frozenEntries = entries.filter(
    ([productId]) => getProduct(productId)?.catalog === "frozen"
  );
  const sections = [];

  if (readyEntries.length) {
    sections.push(`
      <section class="cart-category-section">
        <h3 class="cart-category-title">ГОТОВЫЕ БЛЮДА</h3>
        <p class="cart-category-note">
          Внимание! Наличие блюд и итоговую стоимость подтвердит менеджер после получения заказа.
        </p>
        ${readyEntries.map(renderCartEntry).join("")}
      </section>
    `);
  }

  if (frozenEntries.length) {
    sections.push(`
      <section class="cart-category-section">
        <h3 class="cart-category-title">ЗАМОРОЖЕННАЯ ПРОДУКЦИЯ</h3>
        <p class="cart-category-note">
          Внимание! Замороженные продукты готовятся преимущественно под заказ. Оформляйте предзаказ за 1 день. Наличие уточняйте у менеджера.
        </p>
        ${frozenEntries.map(renderCartEntry).join("")}
      </section>
    `);
  }

  cartItems.innerHTML = sections.join("");
}

/* ======================================================
   ОБЩИЙ РЕНДЕР
====================================================== */

function renderAll() {
  renderCategories();
  updateCatalogTabs();
  renderProducts();
  renderCart();
}

/* ======================================================
   ПЕРЕКЛЮЧЕНИЕ ГОТОВЫЕ БЛЮДА / ЗАМОРОЗКА
====================================================== */

document.querySelectorAll("[data-catalog]").forEach(button => {
  button.addEventListener("click", () => {
    activeCatalog = button.dataset.catalog;

    activeCategory = "Все";
    activeReadySubcategory = null;
    activeReadyMealSection = null;
    activeReadySecondSubcategory = null;
    activeReadyBoxSubcategoryId = null;
    activeFrozenGroup = null;
    activeFrozenSubcategory = "Все";

    searchTerm = "";

    if (searchInput) {
      searchInput.value = "";
    }

    renderAll();
  });
});

/* ======================================================
   КЛИКИ ПО ГЛАВНЫМ КАТЕГОРИЯМ
====================================================== */

if (categoryChips) {
  categoryChips.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.readyMealSection) {
      activeReadyMealSection =
        button.dataset.readyMealSection === "Все"
          ? null
          : button.dataset.readyMealSection;
      activeReadySecondSubcategory = null;
      renderAll();
      return;
    }

    if (button.dataset.readySecondSubcategory) {
      activeReadySecondSubcategory =
        button.dataset.readySecondSubcategory === "Все"
          ? null
          : button.dataset.readySecondSubcategory;
      renderAll();
      return;
    }

    if (button.dataset.readySubcategory) {
      activeReadySubcategory =
        button.dataset.readySubcategory === "Все"
          ? null
          : button.dataset.readySubcategory;
      renderAll();
      return;
    }

    if (button.dataset.readyBoxSubcategoryId) {
      activeReadyBoxSubcategoryId =
        button.dataset.readyBoxSubcategoryId === "ready-boxed-freezer-all"
          ? null
          : button.dataset.readyBoxSubcategoryId;
      renderAll();
      return;
    }

    if (button.dataset.category) {
      activeCategory =
        button.dataset.category;
      activeReadySubcategory = null;
      activeReadyMealSection = null;
      activeReadySecondSubcategory = null;
      activeReadyBoxSubcategoryId = null;

      renderAll();
      return;
    }

    if (button.dataset.frozenSubcategory) {
      activeFrozenSubcategory =
        button.dataset.frozenSubcategory;
      renderAll();
      return;
    }

    if (button.dataset.frozenAll === "true") {
      activeFrozenGroup = null;
      activeFrozenSubcategory = "Все";
      renderAll();
      return;
    }

    if (button.dataset.frozenGroup) {
      const selectedGroup = button.dataset.frozenGroup;
      activeFrozenGroup =
        activeFrozenGroup === selectedGroup ? null : selectedGroup;
      activeFrozenSubcategory = "Все";
      renderAll();
      return;
    }

  });
}

/* ======================================================
   ПОИСК
====================================================== */

if (searchInput) {
  searchInput.addEventListener("input", event => {
    searchTerm = event.target.value.trim();

    renderProducts();
  });
}

/* ======================================================
   ДОБАВЛЕНИЕ ТОВАРОВ ИЗ КАТАЛОГА
====================================================== */

if (productGrid) {
  productGrid.addEventListener("click", event => {
    const subcategoryButton = event.target.closest(
      "button[data-frozen-subcategory]"
    );

    if (subcategoryButton) {
      activeFrozenSubcategory =
        subcategoryButton.dataset.frozenSubcategory;
      renderAll();
      return;
    }

    const garnishToggle = event.target.closest("[data-garnish-toggle]");
    if (garnishToggle) {
      openGarnishModal(
        garnishToggle.dataset.garnishToggle,
        garnishToggle
      );
      return;
    }

    const button = event.target.closest("[data-action]");

    if (!button) return;

    changeQuantity(
      button.dataset.id,
      button.dataset.action
    );
  });
}

if (garnishModalOptions) {
  garnishModalOptions.addEventListener("click", event => {
    const button = event.target.closest("[data-garnish-modal-add]");
    if (!button) return;

    closeGarnishModal();
    changeQuantity(button.dataset.id, "add");
  });
}

garnishModalClose?.addEventListener("click", closeGarnishModal);

garnishModal?.addEventListener("click", event => {
  if (event.target === garnishModal) {
    closeGarnishModal();
  }
});

categoryNoticeConfirm?.addEventListener("click", closeCategoryNotice);

document.addEventListener("keydown", event => {
  if (garnishModal?.hidden) return;

  if (event.key === "Escape") {
    closeGarnishModal();
    return;
  }

  if (event.key === "Tab" && garnishModal) {
    const focusable = Array.from(
      garnishModal.querySelectorAll("button:not(:disabled)")
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* ======================================================
   ИЗМЕНЕНИЕ ТОВАРОВ В КОРЗИНЕ
====================================================== */

if (cartItems) {
  cartItems.addEventListener("click", event => {
    const button = event.target.closest(
      "[data-cart-action]"
    );

    if (!button) return;

    const productId = button.dataset.id;
    const action = button.dataset.cartAction;

    if (action === "remove") {
      removeFromCart(productId);
      return;
    }

    changeQuantity(productId, action);
  });
}

/* ======================================================
   ОЧИСТКА КОРЗИНЫ
====================================================== */

if (clearCartButton) {
  clearCartButton.addEventListener("click", () => {
    if (getCartCount() === 0) return;

    if (confirm("Очистить всю корзину?")) {
      clearCart();
    }
  });
}

/* ======================================================
   ПЕРЕХОД К КОРЗИНЕ
====================================================== */

function scrollToCart() {
  if (!checkoutSection) return;

  checkoutSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

if (floatingCart) {
  floatingCart.addEventListener(
    "click",
    scrollToCart
  );
}

function updateScrollToTopButton() {
  if (!scrollToTopButton) return;

  scrollToTopButton.hidden = window.scrollY < 300;
}

if (scrollToTopButton) {
  scrollToTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  window.addEventListener("scroll", updateScrollToTopButton, {
    passive: true
  });

  updateScrollToTopButton();
}

/* ======================================================
   ОФОРМЛЕНИЕ ЗАКАЗА В WHATSAPP
====================================================== */

if (checkoutForm) {
  const savedCheckoutData = loadCheckoutForm();
  Object.entries(savedCheckoutData).forEach(([fieldName, value]) => {
    if (fieldName === "delivery") {
      checkoutForm.querySelectorAll('input[name="delivery"]').forEach(input => {
        input.checked = input.value === value;
      });
      return;
    }

    const input = checkoutForm.elements.namedItem(fieldName);
    if (input instanceof HTMLInputElement) {
      input.value = value;
    }
  });

  const saveCurrentCheckoutForm = () => {
    const formData = {};
    checkoutForm.querySelectorAll("input[name]").forEach(input => {
      if (input.type === "radio") {
        if (input.checked) {
          formData[input.name] = input.value;
        }
        return;
      }

      formData[input.name] = input.value;
    });
    saveCheckoutForm(formData);
  };

  const updateDeliveryAddressFields = () => {
    const selectedDelivery = checkoutForm.querySelector(
      'input[name="delivery"]:checked'
    );
    const needsAddress =
      selectedDelivery?.value === "Прошу Damdi-Tatti вызвать курьера";

    deliveryAddressFields.hidden = !needsAddress;
    deliveryAddressFields.querySelectorAll("input").forEach(input => {
      input.disabled = !needsAddress;
      input.required =
        needsAddress && input.hasAttribute("data-address-required");
    });
  };

  checkoutForm.addEventListener("change", event => {
    if (event.target.name === "delivery") {
      updateDeliveryAddressFields();
    }
    saveCurrentCheckoutForm();
  });
  checkoutForm.addEventListener("input", saveCurrentCheckoutForm);
  updateDeliveryAddressFields();

  checkoutForm.addEventListener("submit", event => {
    event.preventDefault();

    if (getCartCount() === 0) {
      alert("Сначала добавьте товары в корзину.");
      return;
    }

    const formData = new FormData(checkoutForm);

    const name = String(
      formData.get("name") || ""
    ).trim();

    const phone = String(
      formData.get("phone") || ""
    ).trim();

    const delivery = String(
      formData.get("delivery") || ""
    ).trim();

    const addressStreet = String(
      formData.get("addressStreet") || ""
    ).trim();
    const addressHouse = String(
      formData.get("addressHouse") || ""
    ).trim();
    const addressEntrance = String(
      formData.get("addressEntrance") || ""
    ).trim();
    const addressFloor = String(
      formData.get("addressFloor") || ""
    ).trim();
    const addressApartment = String(
      formData.get("addressApartment") || ""
    ).trim();
    const needsAddress =
      delivery === "Прошу Damdi-Tatti вызвать курьера";
    const address = needsAddress
      ? [
          addressStreet,
          addressHouse ? `дом ${addressHouse}` : "",
          addressEntrance ? `подъезд ${addressEntrance}` : "",
          addressFloor ? `этаж ${addressFloor}` : "",
          addressApartment ? `квартира ${addressApartment}` : ""
        ].filter(Boolean).join(", ")
      : "";

    if (
      !name ||
      !phone ||
      !delivery ||
      (needsAddress && (!addressStreet || !addressHouse))
    ) {
      alert(
        needsAddress
          ? "Пожалуйста, заполните имя, телефон, улицу и дом."
          : "Пожалуйста, заполните имя и телефон и выберите доставку."
      );

      return;
    }

    const orderEntries = Object.entries(cart)
      .filter(([productId, quantity]) =>
        getProduct(productId) && quantity > 0
      )
      .map(([productId, quantity]) => ({
        productId,
        quantity,
        product: getProduct(productId),
        garnish: getCartItemGarnish(productId)
      }));

    const formatOrderLine = ({ quantity, product, garnish }) => {
      if (garnish) {
        const quantityNumber = formatQuantity(quantity);
        const quantityLabel = quantityNumber === "1"
          ? "порция"
          : ["2", "3", "4"].includes(quantityNumber)
            ? "порции"
            : "порций";

        return [
          `• ${product.name}`,
          `  Гарнир: ${garnish}`,
          `  ${quantityNumber} ${quantityLabel}` +
            ` — ${formatMoney(product.price * quantity)}`
        ].join("\n");
      }

      return (
        `• ${product.name} — ` +
        `${formatQuantity(quantity)} ${getProductQuantityLabel(product)}` +
        `${product.servingSize ? ` (${product.servingSize})` : ""} — ` +
        `${formatMoney(product.price * quantity)}`
      );
    };

    const readyEntries = orderEntries.filter(
      ({ product }) => product.catalog === "ready"
    );
    const frozenEntries = orderEntries.filter(
      ({ product }) => product.catalog === "frozen"
    );
    const orderBlocks = [];

    if (readyEntries.length) {
      orderBlocks.push([
        "*ГОТОВЫЕ БЛЮДА*",
        "",
        ...readyEntries.map(formatOrderLine)
      ]);
    }

    if (frozenEntries.length) {
      orderBlocks.push([
        "*ЗАМОРОЖЕННАЯ ПРОДУКЦИЯ*",
        "",
        ...frozenEntries.map(formatOrderLine)
      ]);
    }

    const separator = "--------------------------------";
    const orderBlockLines = orderBlocks.flatMap((block, index) => {
      const lines = block;

      if (index === 0) {
        return lines;
      }

      return ["", ...lines];
    });

    const message = [
      "Здравствуйте! Хочу оформить заказ в Damdi-Tatti.",
      "",
      separator,
      "",
      "*МОЙ ЗАКАЗ*",
      "",
      ...orderBlockLines,
      "",
      separator,
      "",
      `*Предварительная сумма: ${formatMoney(getCartTotal())}*`,
      "",
      separator,
      "",
      "*ДАННЫЕ КЛИЕНТА*",
      "",
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Доставка: ${delivery}`,
      ...(address ? [`Адрес: ${address}`] : []),
      "",
      separator,
      "",
      "_Курьер оплачивается клиентом напрямую. Стоимость доставки не включена в сумму заказа._",
      "",
      "*Пожалуйста, подтвердите наличие товаров и итоговую стоимость. Спасибо!*"
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`;

    window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer"
    );
  });
}

/* ======================================================
   ПЕРВЫЙ РЕНДЕР
====================================================== */

renderAll();