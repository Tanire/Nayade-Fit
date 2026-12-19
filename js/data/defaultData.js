import { APP_VERSION, SCHEMA_VERSION, getCurrentMonthKey, getTodayIso } from '../config.js';

function meal(dish, ingredients) {
  return { dish, ingredients };
}

function ing(name, quantity, category) {
  return { name, quantity, category };
}

/**
 * Generates a balanced 4-week Mediterranean diet template so the app is useful from day 1.
 */
export function createMediterraneanMenuTemplate(monthKey = getCurrentMonthKey(), author = 'Javier') {
  const baseDaysA = {
    lunes: {
      desayuno: meal('Leche semidesnatada, tostada integral con aceite de oliva y mandarina', [
        ing('Leche semidesnatada', '1 vaso', 'lacteos'),
        ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
        ing('Aceite de oliva virgen extra', '1 cdta', 'otros'),
        ing('Mandarina', '1 ud', 'fruta_verdura')
      ]),
      mediaManana: meal('Manzana entera y un puñadito de nueces', [
        ing('Manzana', '1 ud', 'fruta_verdura'),
        ing('Nueces naturales', '15 g', 'otros')
      ]),
      comida: meal('Lentejas estofadas con verduras y ensalada de tomate', [
        ing('Lentejas', '80 g', 'legumbres_cereales'),
        ing('Zanahoria', '1 ud', 'fruta_verdura'),
        ing('Calabacín', '0.5 ud', 'fruta_verdura'),
        ing('Tomate', '1 ud', 'fruta_verdura')
      ]),
      merienda: meal('Yogur natural sin azúcar con plátano', [
        ing('Yogur natural', '1 ud', 'lacteos'),
        ing('Plátano', '1 ud', 'fruta_verdura')
      ]),
      cena: meal('Merluza a la plancha con brócoli al vapor y patata cocida', [
        ing('Merluza', '120 g', 'proteinas'),
        ing('Brócoli', '100 g', 'fruta_verdura'),
        ing('Patata', '1 mediana', 'fruta_verdura')
      ])
    },
    martes: {
      desayuno: meal('Yogur natural con copos de avena y fresas o kiwi', [
        ing('Yogur natural', '1 ud', 'lacteos'),
        ing('Copos de avena', '35 g', 'legumbres_cereales'),
        ing('Kiwi', '1 ud', 'fruta_verdura')
      ]),
      mediaManana: meal('Bocadillo pequeño integral de queso fresco y tomate', [
        ing('Pan integral', '50 g', 'legumbres_cereales'),
        ing('Queso fresco', '40 g', 'lacteos'),
        ing('Tomate', '0.5 ud', 'fruta_verdura')
      ]),
      comida: meal('Pechuga de pollo a la plancha con arroz integral y pimientos asados', [
        ing('Pechuga de pollo', '120 g', 'proteinas'),
        ing('Arroz integral', '70 g', 'legumbres_cereales'),
        ing('Pimiento rojo', '1 ud', 'fruta_verdura')
      ]),
      merienda: meal('Pera entera y almendras naturales', [
        ing('Pera', '1 ud', 'fruta_verdura'),
        ing('Almendras naturales', '15 g', 'otros')
      ]),
      cena: meal('Crema de calabaza y tortilla francesa de 2 huevos con espinacas', [
        ing('Calabaza', '150 g', 'fruta_verdura'),
        ing('Huevos', '2 uds', 'proteinas'),
        ing('Espinacas frescas', '60 g', 'fruta_verdura')
      ])
    },
    miercoles: {
      desayuno: meal('Leche semidesnatada con pan integral con tomate triturado y AOVE', [
        ing('Leche semidesnatada', '1 vaso', 'lacteos'),
        ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
        ing('Tomate', '0.5 ud', 'fruta_verdura'),
        ing('Aceite de oliva virgen extra', '1 cdta', 'otros')
      ]),
      mediaManana: meal('Plátano y un vaso de agua', [
        ing('Plátano', '1 ud', 'fruta_verdura')
      ]),
      comida: meal('Garbanzos con espinacas y huevo duro + naranja de postre', [
        ing('Garbanzos cocidos', '150 g', 'legumbres_cereales'),
        ing('Espinacas frescas', '80 g', 'fruta_verdura'),
        ing('Huevos', '1 ud', 'proteinas'),
        ing('Naranja', '1 ud', 'fruta_verdura')
      ]),
      merienda: meal('Queso fresco batido con arándanos', [
        ing('Queso fresco batido', '120 g', 'lacteos'),
        ing('Arándanos', '50 g', 'fruta_verdura')
      ]),
      cena: meal('Salmón al horno con calabacín y zanahoria salteada', [
        ing('Salmón', '120 g', 'proteinas'),
        ing('Calabacín', '1 ud', 'fruta_verdura'),
        ing('Zanahoria', '1 ud', 'fruta_verdura')
      ])
    },
    jueves: {
      desayuno: meal('Kéfir o yogur natural con pan integral con aguacate y mandarina', [
        ing('Yogur natural', '1 ud', 'lacteos'),
        ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
        ing('Aguacate', '0.5 ud', 'fruta_verdura'),
        ing('Mandarina', '1 ud', 'fruta_verdura')
      ]),
      mediaManana: meal('Manzana y palitos de zanahoria', [
        ing('Manzana', '1 ud', 'fruta_verdura'),
        ing('Zanahoria', '1 ud', 'fruta_verdura')
      ]),
      comida: meal('Pasta integral con salsa de tomate casera, atún natural y ensalada verde', [
        ing('Pasta integral', '75 g', 'legumbres_cereales'),
        ing('Tomate natural triturado', '100 g', 'fruta_verdura'),
        ing('Atún al natural', '1 lata', 'proteinas'),
        ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
      ]),
      merienda: meal('Tostada integral con hummus y fruta de temporada', [
        ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
        ing('Hummus', '40 g', 'legumbres_cereales'),
        ing('Pera', '1 ud', 'fruta_verdura')
      ]),
      cena: meal('Pavo a la plancha con judías verdes salteadas y patata al vapor', [
        ing('Pechuga de pavo', '120 g', 'proteinas'),
        ing('Judías verdes', '120 g', 'fruta_verdura'),
        ing('Patata', '1 mediana', 'fruta_verdura')
      ])
    },
    viernes: {
      desayuno: meal('Leche semidesnatada, gachas de avena con canela y manzana', [
        ing('Leche semidesnatada', '1 vaso', 'lacteos'),
        ing('Copos de avena', '35 g', 'legumbres_cereales'),
        ing('Manzana', '1 ud', 'fruta_verdura')
      ]),
      mediaManana: meal('Kiwi y un puñadito de nueces', [
        ing('Kiwi', '1 ud', 'fruta_verdura'),
        ing('Nueces naturales', '15 g', 'otros')
      ]),
      comida: meal('Alubias blancas con verduras y ensalada de pepino y tomate', [
        ing('Alubias blancas cocidas', '150 g', 'legumbres_cereales'),
        ing('Pepino', '0.5 ud', 'fruta_verdura'),
        ing('Tomate', '1 ud', 'fruta_verdura')
      ]),
      merienda: meal('Yogur natural con plátano y semillas de chía', [
        ing('Yogur natural', '1 ud', 'lacteos'),
        ing('Plátano', '1 ud', 'fruta_verdura')
      ]),
      cena: meal('Lubina o dorada al horno con espárragos verdes y boniato', [
        ing('Lubina o dorada', '130 g', 'proteinas'),
        ing('Espárragos verdes', '100 g', 'fruta_verdura'),
        ing('Boniato', '120 g', 'fruta_verdura')
      ])
    },
    sabado: {
      desayuno: meal('Tostada integral con huevo revuelto, tomate cherry y leche', [
        ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
        ing('Huevos', '1 ud', 'proteinas'),
        ing('Tomate cherry', '6 uds', 'fruta_verdura'),
        ing('Leche semidesnatada', '1 vaso', 'lacteos')
      ]),
      mediaManana: meal('Naranja entera', [
        ing('Naranja', '1 ud', 'fruta_verdura')
      ]),
      comida: meal('Arroz caldoso con verduras y calamares o pollo + ensalada', [
        ing('Arroz', '75 g', 'legumbres_cereales'),
        ing('Calamares', '120 g', 'proteinas'),
        ing('Pimiento verde', '1 ud', 'fruta_verdura'),
        ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
      ]),
      merienda: meal('Fruta variada (manzana y fresas) con queso fresco', [
        ing('Manzana', '1 ud', 'fruta_verdura'),
        ing('Queso fresco', '50 g', 'lacteos')
      ]),
      cena: meal('Pizza casera de base integral con tomate natural, mozzarella, champiñones y rúcula', [
        ing('Masa integral', '1 base', 'legumbres_cereales'),
        ing('Mozzarella fresca', '60 g', 'lacteos'),
        ing('Champiñones', '80 g', 'fruta_verdura'),
        ing('Rúcula', '40 g', 'fruta_verdura')
      ])
    },
    domingo: {
      desayuno: meal('Tortitas caseras de avena y plátano con yogur natural', [
        ing('Copos de avena', '40 g', 'legumbres_cereales'),
        ing('Plátano', '1 ud', 'fruta_verdura'),
        ing('Huevos', '1 ud', 'proteinas'),
        ing('Yogur natural', '1 ud', 'lacteos')
      ]),
      mediaManana: meal('Mandarina y almendras naturales', [
        ing('Mandarina', '1 ud', 'fruta_verdura'),
        ing('Almendras naturales', '15 g', 'otros')
      ]),
      comida: meal('Pollo al horno con patatas panadera y ensalada mediterránea', [
        ing('Pollo (muslo o pechuga)', '140 g', 'proteinas'),
        ing('Patata', '1 mediana', 'fruta_verdura'),
        ing('Tomate', '1 ud', 'fruta_verdura'),
        ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
      ]),
      merienda: meal('Pera y vaso de leche semidesnatada', [
        ing('Pera', '1 ud', 'fruta_verdura'),
        ing('Leche semidesnatada', '1 vaso', 'lacteos')
      ]),
      cena: meal('Crema de calabacín y puerro + revuelto de champiñones con pan integral', [
        ing('Calabacín', '1 ud', 'fruta_verdura'),
        ing('Puerro', '1 ud', 'fruta_verdura'),
        ing('Huevos', '2 uds', 'proteinas'),
        ing('Champiñones', '80 g', 'fruta_verdura')
      ])
    }
  };

  // Clone week template for weeks 1..4 so every week is immediately editable
  const weeks = [1, 2, 3, 4].map((weekNumber) => ({
    weekNumber,
    days: JSON.parse(JSON.stringify(baseDaysA))
  }));

  return {
    title: `Menú Mediterráneo (${monthKey})`,
    updatedBy: author,
    updatedAt: new Date().toISOString(),
    weeks
  };
}

export function createDefaultData(author = 'Javier') {
  const monthKey = getCurrentMonthKey();
  const today = getTodayIso();

  return {
    schemaVersion: SCHEMA_VERSION,
    meta: {
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedBy: author,
      appVersion: APP_VERSION
    },
    profile: {
      name: 'Nayade',
      birthDate: '2016-05-14',
      sex: 'female',
      initialHeightCm: 142,
      initialWeightKg: 49,
      activityLevel: 'moderate',
      parents: ['Javier', 'Verónica']
    },
    menus: {
      [monthKey]: createMediterraneanMenuTemplate(monthKey, author)
    },
    shoppingList: {
      selectedMonth: monthKey,
      selectedScope: 'week-1',
      checkedAutoItems: {},
      manualItems: []
    },
    foodDiary: {},
    growthRecords: [
      {
        id: `gr_${today.replaceAll('-', '')}`,
        date: today,
        weightKg: 49.0,
        heightCm: 142.0,
        notes: 'Medición inicial',
        loggedBy: author,
        loggedAt: new Date().toISOString()
      }
    ]
  };
}
