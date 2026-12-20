export type Lang = 'en' | 'uz' | 'ru';

export const LANG_OPTIONS: { code: Lang; label: string; name: string }[] = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'uz', label: 'UZ', name: 'O‘zbek' },
  { code: 'ru', label: 'RU', name: 'Русский' },
];

export interface LocalizedItemText {
  name: string;
  tag: string;
  description: string;
  detail: string;
}

export interface TranslationBundle {
  nav: {
    burgers: string;
    sides: string;
    drinks: string;
    orderNow: string;
    openMenu: string;
    search: string;
    contact: string;
  };
  s1: {
    eyebrow: string;
    leftLines: [string, string, string];
    orderNow: string;
    rightLines: [string, string];
    bodyLines: [string, string, string, string];
  };
  s2: {
    eyebrow: string;
    headline: string;
    labels: [string, string, string, string];
    prev: string;
    next: string;
  };
  s3: {
    lines: [string, string];
    italic: string;
    seeMenu: string;
    tags: [string, string, string, string, string, string];
  };
  drawers: {
    language: string;
    chapters: string;
    browse: string;
    ch1: string;
    ch2: string;
    ch3: string;
    searchMenu: string;
    hoursLine1: string;
    hoursLine2: string;
    close: string;
    houseMenu: string;
    menuSub: string;
    all: string;
    burgers: string;
    sides: string;
    drinks: string;
    add: string;
    reviewOrder: (count: number, total: string) => string;
    goToOrder: string;
    orderCount: (count: number) => string;
    yourOrder: string;
    orderSentTitle: string;
    readyToSear: string;
    confirmation: (code: string) => string;
    confirmHeading: string;
    confirmBody: (mode: 'pickup' | 'delivery', total: string) => string;
    browseMenu: string;
    done: string;
    emptyOrder: string;
    seeFullMenu: string;
    pickupTab: string;
    deliveryTab: string;
    addMore: string;
    subtotal: string;
    delivery: string;
    total: string;
    name: string;
    namePh: string;
    phone: string;
    address: string;
    addressPh: string;
    note: string;
    notePh: string;
    placeOrder: (total: string) => string;
    errEmpty: string;
    errName: string;
    errPhone: string;
    errAddress: string;
    searchPh: string;
    noResults: (q: string) => string;
    kitchenDesk: string;
    talkKitchen: string;
    emailOpt: string;
    message: string;
    messagePh: string;
    sendMessage: string;
    chatSent: string;
    sendAnother: string;
    errMsg: string;
    errEmail: string;
    addedToast: (name: string) => string;
    viewOrder: string;
  };
  topics: { id: string; label: string; answer: string }[];
  items: Record<string, LocalizedItemText>;
}

export const TRANSLATIONS: Record<Lang, TranslationBundle> = {
  en: {
    nav: {
      burgers: 'BURGERS',
      sides: 'SIDES',
      drinks: 'DRINKS',
      orderNow: 'ORDER NOW',
      openMenu: 'Open menu',
      search: 'Search',
      contact: 'Contact Ember & Bun',
    },
    s1: {
      eyebrow: 'SECTION 1 — THE BURGER',
      leftLines: ['BURGERS,', 'STACKED ONE', 'LAYER AT A TIME.'],
      orderNow: 'ORDER NOW',
      rightLines: ['SMASHED', 'TO ORDER.'],
      bodyLines: [
        'Fresh beef, real ingredients,',
        'thoughtfully layered and',
        'smash-seared for maximum',
        'flavour in every bite.',
      ],
    },
    s2: {
      eyebrow: 'SECTION 2 — THE BUILD',
      headline: 'FLAVOUR IN EVERY LAYER.',
      labels: ['BRIOCHE', 'HOUSE SAUCE', 'DOUBLE SMASH', 'PICKLES'],
      prev: 'Previous',
      next: 'Next',
    },
    s3: {
      lines: ['A BURGER FOR', 'EVERY CRAVING.'],
      italic: 'The house menu.',
      seeMenu: 'SEE THE MENU',
      tags: ['CLASSIC', 'BACON', 'TRUFFLE', 'CHICKEN', 'FIRE', 'GARDEN'],
    },
    drawers: {
      language: 'Language',
      chapters: 'Chapters',
      browse: 'Browse',
      ch1: '01. The Burger',
      ch2: '02. The Build',
      ch3: '03. The House Menu',
      searchMenu: 'Search Menu',
      hoursLine1: 'Open daily · 11:00 – 23:00',
      hoursLine2: '48 Mercer Lane · Pickup & delivery',
      close: 'Close',
      houseMenu: 'The House Menu',
      menuSub: 'Smashed fresh to order.',
      all: 'All',
      burgers: 'Burgers',
      sides: 'Sides',
      drinks: 'Drinks',
      add: 'Add',
      reviewOrder: (count, total) => `Review Order (${count}) · ${total}`,
      goToOrder: 'Go to Order',
      orderCount: (count) => (count > 0 ? `Order Now (${count})` : 'Order Now'),
      yourOrder: 'Your Order',
      orderSentTitle: 'Order sent to the grill.',
      readyToSear: 'Ready to sear.',
      confirmation: (code) => `Confirmation ${code}`,
      confirmHeading: 'Thank you for ordering from Ember & Bun.',
      confirmBody: (mode, total) =>
        `Your ${mode} order (${total}) is queued at the flat-top. Estimated prep time is 8–12 minutes.`,
      browseMenu: 'Browse menu',
      done: 'Done',
      emptyOrder:
        'Your tray is empty. Start with a signature double smash or open the full house menu.',
      seeFullMenu: 'See Full Menu',
      pickupTab: 'Pickup · 10 min',
      deliveryTab: 'Delivery · $3.50',
      addMore: '+ Add more items',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      total: 'Total',
      name: 'Name',
      namePh: 'Your name',
      phone: 'Phone',
      address: 'Delivery address',
      addressPh: 'Street, apartment',
      note: 'Kitchen note (optional)',
      notePh: 'No pickles, extra house sauce...',
      placeOrder: (total) => `Place Order · ${total}`,
      errEmpty: 'Add at least one item before placing your order.',
      errName: 'Please enter your name.',
      errPhone: 'Please enter a valid phone number.',
      errAddress: 'Please enter a delivery address.',
      searchPh: 'Search burgers, sides, drinks...',
      noResults: (q) => `No items match "${q}".`,
      kitchenDesk: 'Kitchen Desk',
      talkKitchen: 'Talk to the kitchen.',
      emailOpt: 'Email (optional)',
      message: 'Message',
      messagePh: 'Ask about allergens, large orders, or pickup...',
      sendMessage: 'Send Message',
      chatSent: 'Message received. Our team will get back to you shortly.',
      sendAnother: 'Send another note',
      errMsg: 'Please write a short message first.',
      errEmail: 'Please enter a valid email address.',
      addedToast: (name) => `Added ${name}`,
      viewOrder: 'View order',
    },
    topics: [
      {
        id: 'hours',
        label: 'Hours & Location',
        answer:
          'Open daily from 11:00 to 23:00. Pickup counter at 48 Mercer Lane — fresh patties smashed to order in about 8 minutes.',
      },
      {
        id: 'allergens',
        label: 'Allergens',
        answer:
          'All brioche buns contain wheat, dairy, and egg. Cheese sauce contains dairy. Gluten-free lettuce wraps are available on request in the order note.',
      },
      {
        id: 'orders',
        label: 'Order Help',
        answer:
          'Orders are seared fresh when confirmed. Need to adjust an item or timing? Leave your note below and the kitchen team will handle it.',
      },
    ],
    items: {
      classic: {
        name: 'Classic Cheeseburger',
        tag: 'CLASSIC',
        detail: 'Double smash · Signature',
        description:
          'Double smash beef patties, melted American cheese, crisp lettuce, shaved onion, crinkle pickles, and house sauce on toasted brioche.',
      },
      bacon: {
        name: 'Smoked Bacon Smash',
        tag: 'BACON',
        detail: 'Double smash · Smoky',
        description:
          'Thick-cut applewood smoked bacon layered over twin seared patties, aged cheddar, charred onion jam, and cracked black pepper mayo.',
      },
      truffle: {
        name: 'Mushroom Truffle',
        tag: 'TRUFFLE',
        detail: 'Double smash · House hero',
        description:
          'Our hero stack finished with roasted cremini mushrooms, silky Swiss cheese, rich poured cheese sauce, and black truffle aioli.',
      },
      chicken: {
        name: 'Crispy Chicken',
        tag: 'CHICKEN',
        detail: 'Crisp thigh · Mild heat',
        description:
          'Buttermilk-brined chicken thigh fried golden, stacked with house slaw, sweet dill pickles, and warm honey mustard glaze.',
      },
      fire: {
        name: 'Jalapeño Fire',
        tag: 'FIRE',
        detail: 'Double smash · Spicy',
        description:
          'Twin crusted beef patties, pepper jack, pickled and blistered jalapeños, crispy shallots, and roasted chili ember sauce.',
      },
      garden: {
        name: 'Garden Stack',
        tag: 'GARDEN',
        detail: 'Vegetarian · Crisp',
        description:
          'Char-grilled black bean and mushroom patty, sharp cheddar, butter lettuce, tomato, pickled red onion, and herb sauce.',
      },
      'cheese-fries': {
        name: 'Loaded Cheese Fries',
        tag: 'FRIES',
        detail: 'Shareable · Warm pour',
        description:
          'Skin-on hand-cut fries finished with sea salt and a warm pour of house orange cheese sauce.',
      },
      'onion-rings': {
        name: 'Crispy Onion Rings',
        tag: 'RINGS',
        detail: 'Golden fried',
        description:
          'Thick yellow onion rings in an airy batter, served crisp with smoky house dip.',
      },
      pickles: {
        name: 'Crinkle Pickles',
        tag: 'PICKLES',
        detail: 'House brined',
        description:
          'House-brined dill crinkle chips tossed lightly with garlic, mustard seed, and cracked pepper.',
      },
      slaw: {
        name: 'Charred Cabbage Slaw',
        tag: 'SLAW',
        detail: 'Chilled · Crisp',
        description:
          'Shaved crisp cabbage and red onion dressed in cider vinegar and coarse mustard.',
      },
      tots: {
        name: 'Ember Spice Tots',
        tag: 'TOTS',
        detail: 'Crisp · Savory',
        description:
          'Crunchy potato tots dusted with smoked paprika, onion salt, and toasted garlic.',
      },
      'caramel-shake': {
        name: 'Salted Caramel Shake',
        tag: 'SHAKE',
        detail: 'Hand-spun · 16 oz',
        description:
          'Thick hand-spun vanilla custard blended with burnt-sugar caramel and flaky sea salt.',
      },
      'vanilla-shake': {
        name: 'Smoked Vanilla Shake',
        tag: 'SHAKE',
        detail: 'Hand-spun · 16 oz',
        description:
          'Rich toasted vanilla bean custard spun smooth with whole milk.',
      },
      lemonade: {
        name: 'House Lemonade',
        tag: 'CITRUS',
        detail: 'Fresh pressed · Cold',
        description:
          'Fresh-pressed lemon juice over crushed ice with a hint of cane sugar and zest.',
      },
      cola: {
        name: 'Glass-Bottle Cola',
        tag: 'SODA',
        detail: 'Chilled · 12 oz',
        description:
          'Classic cane-sugar cola served ice cold straight from the bottle.',
      },
      sparkling: {
        name: 'Sparkling Water',
        tag: 'WATER',
        detail: 'Chilled · Zero sugar',
        description: 'Crisp mineral sparkling water with a twist of fresh lime.',
      },
    },
  },

  uz: {
    nav: {
      burgers: 'BURGERLAR',
      sides: 'GAZAKLAR',
      drinks: 'ICHIMLIK',
      orderNow: 'BUYURTMA',
      openMenu: 'Menyuni ochish',
      search: 'Qidirish',
      contact: 'Oshxona bilan aloqa',
    },
    s1: {
      eyebrow: '1-BO‘LIM — BURGER',
      leftLines: ['BURGERLAR,', 'HAR QATLAM', 'O‘Z O‘RNIDA.'],
      orderNow: 'BUYURTMA',
      rightLines: ['HOZIR', 'PISHIRILADI.'],
      bodyLines: [
        'Yangi go‘sht, tabiiy mahsulotlar,',
        'nozik qatlamlangan va',
        'har bir tishlamda yorqin',
        'ta’m uchun qovurilgan.',
      ],
    },
    s2: {
      eyebrow: '2-BO‘LIM — TARKIB',
      headline: 'HAR QATLAMDA TA’M.',
      labels: ['BRIOSH', 'MAXSUS SOUS', 'QO‘SH KOTLET', 'BODRING'],
      prev: 'Oldingi',
      next: 'Keyingi',
    },
    s3: {
      lines: ['HAR DID UCHUN', 'BITTA BURGER.'],
      italic: 'Oshxona menyusi.',
      seeMenu: 'MENYUNI KO‘RISH',
      tags: ['KLASSIK', 'BEKON', 'TRYUFEL', 'TOVUQ', 'OLOV', 'SABZAVOT'],
    },
    drawers: {
      language: 'Til',
      chapters: 'Bo‘limlar',
      browse: 'Kategoriyalar',
      ch1: '01. Burger',
      ch2: '02. Tarkib',
      ch3: '03. Oshxona menyusi',
      searchMenu: 'Menyudan qidirish',
      hoursLine1: 'Har kuni · 11:00 – 23:00',
      hoursLine2: 'Mercer Lane 48 · Olib ketish va yetkazish',
      close: 'Yopish',
      houseMenu: 'Oshxona menyusi',
      menuSub: 'Buyurtmaga qarab yangi pishiriladi.',
      all: 'Barchasi',
      burgers: 'Burgerlar',
      sides: 'Gazaklar',
      drinks: 'Ichimliklar',
      add: 'Qo‘shish',
      reviewOrder: (count, total) => `Buyurtma (${count}) · ${total}`,
      goToOrder: 'Buyurtmaga o‘tish',
      orderCount: (count) => (count > 0 ? `Buyurtma (${count})` : 'Buyurtma berish'),
      yourOrder: 'Buyurtmangiz',
      orderSentTitle: 'Buyurtma oshxonaga yuborildi.',
      readyToSear: 'Pishirishga tayyor.',
      confirmation: (code) => `Tasdiq raqami ${code}`,
      confirmHeading: 'Ember & Bun’dan buyurtma qilganingiz uchun rahmat.',
      confirmBody: (mode, total) =>
        `${mode === 'pickup' ? 'Olib ketish' : 'Yetkazib berish'} buyurtmangiz (${total}) qabul qilindi. Taxminiy tayyorlash vaqti — 8–12 daqiqa.`,
      browseMenu: 'Menyuga qaytish',
      done: 'Tayyor',
      emptyOrder:
        'Savatchangiz bo‘sh. Mashhur qo‘sh kotletli burgerdan boshlang yoki to‘liq menyuni oching.',
      seeFullMenu: 'To‘liq menyuni ko‘rish',
      pickupTab: 'Olib ketish · 10 daq',
      deliveryTab: 'Yetkazish · $3.50',
      addMore: '+ Yana qo‘shish',
      subtotal: 'Jami',
      delivery: 'Yetkazib berish',
      total: 'Umumiy summa',
      name: 'Ism',
      namePh: 'Ismingiz',
      phone: 'Telefon',
      address: 'Yetkazish manzili',
      addressPh: 'Ko‘cha, uy, xonadon',
      note: 'Izoh (ixtiyoriy)',
      notePh: 'Bodringsiz, qo‘shimcha sous...',
      placeOrder: (total) => `Tasdiqlash · ${total}`,
      errEmpty: 'Buyurtma berishdan oldin kamida bitta taom tanlang.',
      errName: 'Iltimos, ismingizni kiriting.',
      errPhone: 'Iltimos, to‘g‘ri telefon raqam kiriting.',
      errAddress: 'Iltimos, yetkazib berish manzilini kiriting.',
      searchPh: 'Burger, gazak, ichimlik qidiring...',
      noResults: (q) => `"${q}" bo‘yicha hech narsa topilmadi.`,
      kitchenDesk: 'Oshxona stoli',
      talkKitchen: 'Oshxona bilan bog‘lanish.',
      emailOpt: 'Email (ixtiyoriy)',
      message: 'Xabar',
      messagePh: 'Allergenlar, katta buyurtma yoki olib ketish haqida...',
      sendMessage: 'Yuborish',
      chatSent: 'Xabaringiz qabul qilindi. Tez orada javob beramiz.',
      sendAnother: 'Yana xabar yozish',
      errMsg: 'Avval qisqa xabar yozing.',
      errEmail: 'Iltimos, to‘g‘ri email kiriting.',
      addedToast: (name) => `${name} qo‘shildi`,
      viewOrder: 'Ko‘rish',
    },
    topics: [
      {
        id: 'hours',
        label: 'Ish vaqti',
        answer:
          'Har kuni 11:00 dan 23:00 gacha ochiqmiz. Manzil: Mercer Lane 48. Yangi burgerlar taxminan 8 daqiqada tayyorlanadi.',
      },
      {
        id: 'allergens',
        label: 'Allergenlar',
        answer:
          'Briosh bulochkalarida bug‘doy, sut va tuxum bor. Pishloqli sous sut mahsuloti. Glutensiz salat bargi o‘rami buyurtma izohida so‘raladi.',
      },
      {
        id: 'orders',
        label: 'Buyurtma yordami',
        answer:
          'Har bir buyurtma tasdiqlangach yangi qovuriladi. O‘zgartirish kiritmoqchi bo‘lsangiz, quyida izoh qoldiring.',
      },
    ],
    items: {
      classic: {
        name: 'Klassik Chizburger',
        tag: 'KLASSIK',
        detail: 'Qo‘sh kotlet · Firma',
        description:
          'Qovurilgan brioshda qo‘sh mol go‘shti kotleti, eritilgan pishloq, salat bargi, piyoz, tuzlangan bodring va maxsus sous.',
      },
      bacon: {
        name: 'Dudlangan Bekon Smash',
        tag: 'BEKON',
        detail: 'Qo‘sh kotlet · Dudli',
        description:
          'Qalin dudlangan bekon, ikki qavat kotlet, chedder pishlog‘i, karamellangan piyoz va qora murchli sous.',
      },
      truffle: {
        name: 'Qo‘ziqorinli Tryufel',
        tag: 'TRYUFEL',
        detail: 'Qo‘sh kotlet · Bosh taom',
        description:
          'Qovurilgan kremini qo‘ziqorinlari, Shveysariya pishlog‘i, quyiladigan issiq pishloq sousi va qora tryufel ayoli.',
      },
      chicken: {
        name: 'Qarsildoq Tovuq',
        tag: 'TOVUQ',
        detail: 'Qarsildoq · Yengil achchiq',
        description:
          'Qatiqda marinadlangan oltinrang tovuq soni, karam salati, shirin bodring va asal-xantal glazuri.',
      },
      fire: {
        name: 'Xalapenyo Olov',
        tag: 'OLOV',
        detail: 'Qo‘sh kotlet · Achchiq',
        description:
          'Qovurilgan ikki kotlet, pepper-jek pishlog‘i, tuzlangan va qovurilgan xalapenyo, qarsildoq piyoz va chili sousi.',
      },
      garden: {
        name: 'Sabzavotli Stek',
        tag: 'SABZAVOT',
        detail: 'Vegetarian · Yangi',
        description:
          'Grilda pishirilgan loviya va qo‘ziqorin kotleti, chedder, salat bargi, pomidor, qizil piyoz va o‘tli sous.',
      },
      'cheese-fries': {
        name: 'Pishloqli Fri',
        tag: 'FRI',
        detail: 'Issiq pishloq sousi bilan',
        description:
          'Dengiz tuzi sepilgan qarsildoq kartoshka fri ustiga quyilgan issiq firma pishloq sousi.',
      },
      'onion-rings': {
        name: 'Qarsildoq Piyoz Halqalari',
        tag: 'HALQA',
        detail: 'Oltinrang qovurilgan',
        description:
          'Yengil xamirda qovurilgan qalin piyoz halqalari, dudli maxsus sous bilan tortiladi.',
      },
      pickles: {
        name: 'Tuzlangan Bodringlar',
        tag: 'BODRING',
        detail: 'Uyda tuzlangan',
        description:
          'Sarimsoq, xantal urug‘i va murch bilan aralashtirilgan qarsildoq bodring bo‘laklari.',
      },
      slaw: {
        name: 'Karam Salati',
        tag: 'SALAT',
        detail: 'Sovuq · Qarsildoq',
        description:
          'Olma sirkasi va xantal bilan aralashtirilgan yupqa kesilgan karam va qizil piyoz.',
      },
      tots: {
        name: 'Ziravorli Kartoshka',
        tag: 'TOTS',
        detail: 'Qarsildoq · Xushbo‘y',
        description:
          'Dudlangan paprika, piyoz tuzi va qovurilgan sarimsoq sepilgan qarsildoq kartoshka bo‘laklari.',
      },
      'caramel-shake': {
        name: 'Tuzli Karamel Sheyk',
        tag: 'SHEYK',
        detail: 'Qo‘lda tayyorlangan · 470 ml',
        description:
          'Qaymoqli vanilli muzqaymoq, qovurilgan karamel va dengiz tuzi bilan aralashtirilgan quyuq kokteyl.',
      },
      'vanilla-shake': {
        name: 'Vanilli Sheyk',
        tag: 'SHEYK',
        detail: 'Qo‘lda tayyorlangan · 470 ml',
        description:
          'Tabiiy vanil urug‘li quyuq muzqaymoq va yangi sutdan tayyorlangan kokteyl.',
      },
      lemonade: {
        name: 'Uy Limonadi',
        tag: 'SITRUS',
        detail: 'Yangi siqilgan · Muzdek',
        description:
          'Muz ustiga quyilgan yangi limon sharbati, ozgina shakar va limon qobig‘i.',
      },
      cola: {
        name: 'Shisha Kola',
        tag: 'GAZLI',
        detail: 'Sovutilgan · 350 ml',
        description:
          'Qamish shakarli klassik kola, muzdek shisha idishda.',
      },
      sparkling: {
        name: 'Gazlangan Suv',
        tag: 'SUV',
        detail: 'Shakarsiz · Sovuq',
        description: 'Yangi laym bo‘lagi bilan tetiklantiruvchi mineral gazlangan suv.',
      },
    },
  },

  ru: {
    nav: {
      burgers: 'БУРГЕРЫ',
      sides: 'ЗАКУСКИ',
      drinks: 'НАПИТКИ',
      orderNow: 'ЗАКАЗАТЬ',
      openMenu: 'Открыть меню',
      search: 'Поиск',
      contact: 'Связаться с кухней',
    },
    s1: {
      eyebrow: 'РАЗДЕЛ 1 — БУРГЕР',
      leftLines: ['БУРГЕРЫ,', 'СЛОЙ ЗА', 'СЛОЕМ ВКУСА.'],
      orderNow: 'ЗАКАЗАТЬ',
      rightLines: ['ГОТОВИМ', 'НА ЗАКАЗ.'],
      bodyLines: [
        'Свежая говядина, честный',
        'состав, точная сборка и',
        'жаркая прожарка для яркого',
        'вкуса в каждом укусе.',
      ],
    },
    s2: {
      eyebrow: 'РАЗДЕЛ 2 — СОСТАВ',
      headline: 'ВКУС В КАЖДОМ СЛОЕ.',
      labels: ['БРИОШЬ', 'ФИРМ. СОУС', 'ДАБЛ СМЭШ', 'ОГУРЧИКИ'],
      prev: 'Назад',
      next: 'Далее',
    },
    s3: {
      lines: ['БУРГЕР НА', 'ЛЮБОЙ ВКУС.'],
      italic: 'Фирменное меню.',
      seeMenu: 'СМОТРЕТЬ МЕНЮ',
      tags: ['КЛАССИК', 'БЕКОН', 'ТРЮФЕЛЬ', 'КУРИЦА', 'ОГОНЬ', 'ВЕДЖИ'],
    },
    drawers: {
      language: 'Язык',
      chapters: 'Разделы',
      browse: 'Категории',
      ch1: '01. Бургер',
      ch2: '02. Состав',
      ch3: '03. Фирменное меню',
      searchMenu: 'Поиск по меню',
      hoursLine1: 'Ежедневно · 11:00 – 23:00',
      hoursLine2: 'Mercer Lane 48 · Самовывоз и доставка',
      close: 'Закрыть',
      houseMenu: 'Фирменное меню',
      menuSub: 'Жарим свежими на заказ.',
      all: 'Все',
      burgers: 'Бургеры',
      sides: 'Закуски',
      drinks: 'Напитки',
      add: 'Добавить',
      reviewOrder: (count, total) => `К заказу (${count}) · ${total}`,
      goToOrder: 'Перейти к заказу',
      orderCount: (count) => (count > 0 ? `Заказать (${count})` : 'Заказать'),
      yourOrder: 'Ваш заказ',
      orderSentTitle: 'Заказ отправлен на гриль.',
      readyToSear: 'Готово к жарке.',
      confirmation: (code) => `Подтверждение ${code}`,
      confirmHeading: 'Спасибо за заказ в Ember & Bun.',
      confirmBody: (mode, total) =>
        `Ваш заказ (${mode === 'pickup' ? 'самовывоз' : 'доставка'}, ${total}) уже готовится на плите. Время ожидания — 8–12 минут.`,
      browseMenu: 'В меню',
      done: 'Готово',
      emptyOrder:
        'Корзина пуста. Начните с фирменного дабл смэш или откройте полное меню.',
      seeFullMenu: 'Смотреть всё меню',
      pickupTab: 'Самовывоз · 10 мин',
      deliveryTab: 'Доставка · $3.50',
      addMore: '+ Добавить ещё',
      subtotal: 'Подытог',
      delivery: 'Доставка',
      total: 'Итого',
      name: 'Имя',
      namePh: 'Ваше имя',
      phone: 'Телефон',
      address: 'Адрес доставки',
      addressPh: 'Улица, дом, квартира',
      note: 'Комментарий (необязательно)',
      notePh: 'Без огурчиков, больше соуса...',
      placeOrder: (total) => `Оформить · ${total}`,
      errEmpty: 'Добавьте хотя бы одну позицию перед оформлением.',
      errName: 'Пожалуйста, укажите имя.',
      errPhone: 'Пожалуйста, введите корректный телефон.',
      errAddress: 'Пожалуйста, укажите адрес доставки.',
      searchPh: 'Поиск бургеров, закусок, напитков...',
      noResults: (q) => `По запросу "${q}" ничего не найдено.`,
      kitchenDesk: 'Связь с кухней',
      talkKitchen: 'Напишите на кухню.',
      emailOpt: 'Email (необязательно)',
      message: 'Сообщение',
      messagePh: 'Вопросы об аллергенах, крупных заказах или самовывозе...',
      sendMessage: 'Отправить',
      chatSent: 'Сообщение получено. Наша команда скоро ответит.',
      sendAnother: 'Написать ещё',
      errMsg: 'Пожалуйста, напишите короткое сообщение.',
      errEmail: 'Пожалуйста, введите корректный email.',
      addedToast: (name) => `Добавлено: ${name}`,
      viewOrder: 'Открыть',
    },
    topics: [
      {
        id: 'hours',
        label: 'Часы и адрес',
        answer:
          'Открыты ежедневно с 11:00 до 23:00. Адрес: Mercer Lane 48. Свежие бургеры готовятся примерно за 8 минут.',
      },
      {
        id: 'allergens',
        label: 'Аллергены',
        answer:
          'Булочки бриошь содержат пшеницу, молоко и яйцо. Сырный соус — молочный. Листья салата вместо булочки доступны по запросу в комментарии.',
      },
      {
        id: 'orders',
        label: 'Помощь с заказом',
        answer:
          'Каждый заказ жарится после подтверждения. Если нужно что-то изменить, оставьте заметку ниже.',
      },
    ],
    items: {
      classic: {
        name: 'Классический Чизбургер',
        tag: 'КЛАССИК',
        detail: 'Дабл смэш · Фирменный',
        description:
          'Две сочные котлеты из говядины, плавленый сыр, хрустящий салат, лук, огурчики и фирменный соус на бриоши.',
      },
      bacon: {
        name: 'Копчёный Бекон Смэш',
        tag: 'БЕКОН',
        detail: 'Дабл смэш · Дымный',
        description:
          'Хрустящий копчёный бекон, двойная котлета, выдержанный чеддер, луковый джем и соус с чёрным перцем.',
      },
      truffle: {
        name: 'Грибной Трюфель',
        tag: 'ТРЮФЕЛЬ',
        detail: 'Дабл смэш · Хит дома',
        description:
          'Обжаренные грибы кремини, нежный швейцарский сыр, густой тёплый сырный соус и чёрный трюфельный айоли.',
      },
      chicken: {
        name: 'Хрустящая Курица',
        tag: 'КУРИЦА',
        detail: 'Хрустящее бедро · Лёгкая острота',
        description:
          'Золотистое куриное бедро в пахте, свежий коул-слоу, сладкие огурчики и медово-горчичная глазурь.',
      },
      fire: {
        name: 'Халапеньо Огонь',
        tag: 'ОГОНЬ',
        detail: 'Дабл смэш · Острый',
        description:
          'Две котлеты с корочкой, сыр пеппер-джек, маринованный и опалённый халапеньо, хрустящий шалот и острый соус чили.',
      },
      garden: {
        name: 'Гарден Стек',
        tag: 'ВЕДЖИ',
        detail: 'Вегетарианский · Свежий',
        description:
          'Котлета из чёрной фасоли и грибов на гриле, чеддер, салат, томат, красный лук и травяной соус.',
      },
      'cheese-fries': {
        name: 'Картофель фри с сыром',
        tag: 'ФРИ',
        detail: 'С тёплым сырным соусом',
        description:
          'Хрустящий картофель ручной нарезки с морской солью под щедрой порцией тёплого сырного соуса.',
      },
      'onion-rings': {
        name: 'Луковые кольца',
        tag: 'КОЛЬЦА',
        detail: 'Золотистые',
        description:
          'Толстые кольца сладкого лука в лёгком кляре с дымным фирменным дипом.',
      },
      pickles: {
        name: 'Хрустящие огурчики',
        tag: 'ОГУРЧИКИ',
        detail: 'Домашний маринад',
        description:
          'Волнистые ломтики маринованных огурцов с чесноком, семенами горчицы и дроблёным перцем.',
      },
      slaw: {
        name: 'Коул-слоу',
        tag: 'САЛАТ',
        detail: 'Холодный · Хрустящий',
        description:
          'Тонко нашинкованная капуста и красный лук с яблочным уксусом и зерновой горчицей.',
      },
      tots: {
        name: 'Картофельные тотсы',
        tag: 'ТОТСЫ',
        detail: 'Хрустящие · Пряные',
        description:
          'Румяные картофельные шарики с копчёной паприкой, луковой солью и жареным чесноком.',
      },
      'caramel-shake': {
        name: 'Шейк солёная карамель',
        tag: 'ШЕЙК',
        detail: 'Ручного взбивания · 470 мл',
        description:
          'Густой ванильный кастард с жжёной карамелью и щепоткой морской соли.',
      },
      'vanilla-shake': {
        name: 'Дымный ванильный шейк',
        tag: 'ШЕЙК',
        detail: 'Ручного взбивания · 470 мл',
        description:
          'Нежный сливочный ванильный коктейль на цельном молоке.',
      },
      lemonade: {
        name: 'Фирменный лимонад',
        tag: 'ЦИТРУС',
        detail: 'Свежевыжатый · Холодный',
        description:
          'Свежий лимонный сок со льдом, каплей тростникового сахара и цедрой.',
      },
      cola: {
        name: 'Кола в стекле',
        tag: 'ГАЗ',
        detail: 'Охлаждённая · 350 мл',
        description: 'Классическая кола на тростниковом сахаре из холодильника.',
      },
      sparkling: {
        name: 'Газированная вода',
        tag: 'ВОДА',
        detail: 'Без сахара · Холодная',
        description: 'Освежающая минеральная вода с долькой лайма.',
      },
    },
  },
};
