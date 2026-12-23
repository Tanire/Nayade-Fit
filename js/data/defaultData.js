import { APP_VERSION, SCHEMA_VERSION, getCurrentMonthKey, getTodayIso } from '../config.js';

function meal(dish, ingredients) {
  return { dish, ingredients };
}

function ing(name, quantity, category) {
  return { name, quantity, category };
}

/**
 * Full 30-day non-repeating Mediterranean menu (4 full weeks + closing days 29-30).
 * Supports optional rotation by month so consecutive months start on different weeks.
 */
export function createMediterraneanMenuTemplate(
  monthKey = getCurrentMonthKey(),
  author = 'Javier',
  { rotateByMonth = false } = {}
) {
  const week1 = {
    weekNumber: 1,
    label: 'Semana 1 (Días 1–7)',
    days: {
      lunes: {
        desayuno: meal('Leche + tostada integral con tomate y aceite de oliva', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Aceite de oliva virgen extra', '1 cdta', 'otros')
        ]),
        mediaManana: meal('1 manzana + 3-4 nueces', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Lentejas estofadas con verduras + ensalada de tomate + 1 naranja', [
          ing('Lentejas', '80 g', 'legumbres_cereales'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural sin azúcar con canela', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Canela', '1 pizca', 'otros')
        ]),
        cena: meal('Merluza a la plancha con judías verdes y patata cocida + 1 pera', [
          ing('Merluza', '120 g', 'proteinas'),
          ing('Judías verdes', '120 g', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ])
      },
      martes: {
        desayuno: meal('Yogur natural con avena y frutos rojos', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Frutos rojos', '60 g', 'fruta_verdura')
        ]),
        mediaManana: meal('1 mandarina + un puñado pequeño de almendras', [
          ing('Mandarina', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Pechuga de pollo a la plancha con brócoli y arroz integral + 1 kiwi', [
          ing('Pechuga de pollo', '120 g', 'proteinas'),
          ing('Brócoli', '120 g', 'fruta_verdura'),
          ing('Arroz integral', '70 g', 'legumbres_cereales'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con queso fresco y tomate', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        cena: meal('Tortilla francesa de 2 huevos con espinacas + ensalada + 1 mandarina', [
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Espinacas frescas', '70 g', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      miercoles: {
        desayuno: meal('Leche + tostada integral con aguacate y pavo', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas')
        ]),
        mediaManana: meal('Bocadillo integral pequeño de queso fresco', [
          ing('Pan integral', '50 g', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos')
        ]),
        comida: meal('Garbanzos con espinacas y huevo duro + ensalada + 1 manzana', [
          ing('Garbanzos cocidos', '150 g', 'legumbres_cereales'),
          ing('Espinacas frescas', '80 g', 'fruta_verdura'),
          ing('Huevos', '1 ud', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 plátano pequeño + yogur natural', [
          ing('Plátano', '1 ud', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ]),
        cena: meal('Salmón al horno con calabacín y cebolla asada + 1 kiwi', [
          ing('Salmón', '120 g', 'proteinas'),
          ing('Calabacín', '1 ud', 'fruta_verdura'),
          ing('Cebolla', '0.5 ud', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ])
      },
      jueves: {
        desayuno: meal('Yogur natural con avena y pera troceada', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 pera + 3-4 nueces', [
          ing('Pera', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Pasta integral con salsa de tomate casera, atún y verduras + 1 naranja', [
          ing('Pasta integral', '75 g', 'legumbres_cereales'),
          ing('Tomate natural triturado', '100 g', 'fruta_verdura'),
          ing('Atún al natural', '1 lata', 'proteinas'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Palitos de zanahoria con hummus', [
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Hummus', '40 g', 'legumbres_cereales')
        ]),
        cena: meal('Crema de calabaza y puerro + filete de pavo a la plancha + yogur natural', [
          ing('Calabaza', '150 g', 'fruta_verdura'),
          ing('Puerro', '1 ud', 'fruta_verdura'),
          ing('Pechuga de pavo', '120 g', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      viernes: {
        desayuno: meal('Leche + tostada integral con queso fresco y pavo', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '35 g', 'lacteos'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas')
        ]),
        mediaManana: meal('1 manzana', [
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Alubias blancas con zanahoria y puerro + ensalada + 1 pera', [
          ing('Alubias blancas cocidas', '150 g', 'legumbres_cereales'),
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Puerro', '1 ud', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 naranja + un puñado pequeño de avellanas', [
          ing('Naranja', '1 ud', 'fruta_verdura'),
          ing('Avellanas naturales', '15 g', 'otros')
        ]),
        cena: meal('Revuelto de 2 huevos con champiñones y gambas + ensalada + 1 mandarina', [
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Champiñones', '80 g', 'fruta_verdura'),
          ing('Gambas', '80 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      sabado: {
        desayuno: meal('Tostada integral con tomate, aceite y jamón cocido (extra)', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Aceite de oliva virgen extra', '1 cdta', 'otros'),
          ing('Jamón cocido extra', '40 g', 'proteinas')
        ]),
        mediaManana: meal('1 plátano pequeño', [
          ing('Plátano', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Pescado blanco al horno con patata panadera ligera y pimientos + 1 kiwi', [
          ing('Pescado blanco', '130 g', 'proteinas'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Pimiento rojo', '1 ud', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con manzana troceada', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Pizza casera en base integral con tomate, mozzarella y verduras + ensalada', [
          ing('Masa integral', '1 base', 'legumbres_cereales'),
          ing('Tomate natural triturado', '80 g', 'fruta_verdura'),
          ing('Mozzarella fresca', '60 g', 'lacteos'),
          ing('Verduras variadas', '80 g', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
        ])
      },
      domingo: {
        desayuno: meal('Yogur natural con avena y manzana', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 mandarina + almendras', [
          ing('Mandarina', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Arroz con pollo y verduras (ración normal) + ensalada + 1 naranja', [
          ing('Arroz', '75 g', 'legumbres_cereales'),
          ing('Pechuga de pollo', '120 g', 'proteinas'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con aguacate', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura')
        ]),
        cena: meal('Puré de verduras variadas + pechuga de pavo a la plancha + yogur natural', [
          ing('Verduras variadas', '180 g', 'fruta_verdura'),
          ing('Pechuga de pavo', '120 g', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      }
    }
  };

  const week2 = {
    weekNumber: 2,
    label: 'Semana 2 (Días 8–14)',
    days: {
      lunes: {
        desayuno: meal('Leche + tostada integral con queso fresco', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos')
        ]),
        mediaManana: meal('1 pera + almendras', [
          ing('Pera', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Ensalada completa (lechuga, tomate, garbanzos, huevo, atún) + 1 manzana', [
          ing('Lechuga / brotes verdes', '80 g', 'fruta_verdura'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Garbanzos cocidos', '120 g', 'legumbres_cereales'),
          ing('Huevos', '1 ud', 'proteinas'),
          ing('Atún al natural', '1 lata', 'proteinas'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con plátano troceado', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Plátano', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Dorada o lubina al horno con espárragos verdes + 1 mandarina', [
          ing('Lubina o dorada', '130 g', 'proteinas'),
          ing('Espárragos verdes', '100 g', 'fruta_verdura'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      martes: {
        desayuno: meal('Yogur natural con avena y kiwi', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 naranja + nueces', [
          ing('Naranja', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Pollo guisado con verduras y patata + ensalada + 1 pera', [
          ing('Pollo (muslo o pechuga)', '130 g', 'proteinas'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con tomate y atún al natural', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Atún al natural', '0.5 lata', 'proteinas')
        ]),
        cena: meal('Crema de calabacín y puerro + tortilla de 2 huevos + yogur natural', [
          ing('Calabacín', '1 ud', 'fruta_verdura'),
          ing('Puerro', '1 ud', 'fruta_verdura'),
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      miercoles: {
        desayuno: meal('Leche + tostada integral con tomate y pavo', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas')
        ]),
        mediaManana: meal('Bocadillo integral pequeño de pavo y lechuga', [
          ing('Pan integral', '50 g', 'legumbres_cereales'),
          ing('Pechuga de pavo en lonchas', '40 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '25 g', 'fruta_verdura')
        ]),
        comida: meal('Lentejas con arroz integral y zanahoria + 1 kiwi', [
          ing('Lentejas', '70 g', 'legumbres_cereales'),
          ing('Arroz integral', '35 g', 'legumbres_cereales'),
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 manzana + un puñado pequeño de nueces', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        cena: meal('Sepia o calamares a la plancha con ensalada + 1 naranja', [
          ing('Sepia o calamares', '130 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '80 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ])
      },
      jueves: {
        desayuno: meal('Yogur natural con avena y pera', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 mandarina', [
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Espaguetis integrales con verduras salteadas y pollo + 1 pera', [
          ing('Espaguetis integrales', '75 g', 'legumbres_cereales'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Pechuga de pollo', '110 g', 'proteinas'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Hummus con palitos de pepino y zanahoria', [
          ing('Hummus', '40 g', 'legumbres_cereales'),
          ing('Pepino', '0.5 ud', 'fruta_verdura'),
          ing('Zanahoria', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Sopa de verduras + pescado blanco a la plancha + yogur natural', [
          ing('Verduras variadas', '150 g', 'fruta_verdura'),
          ing('Pescado blanco', '120 g', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      viernes: {
        desayuno: meal('Leche + tostada integral con aguacate', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 manzana + almendras', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Judías pintas con verduras + ensalada de tomate + 1 naranja', [
          ing('Alubias pintas cocidas', '150 g', 'legumbres_cereales'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con frutos rojos', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Frutos rojos', '60 g', 'fruta_verdura')
        ]),
        cena: meal('Hamburguesa casera de pollo/pavo (al plato) con ensalada y patata asada + 1 kiwi', [
          ing('Hamburguesa casera de pollo/pavo', '120 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ])
      },
      sabado: {
        desayuno: meal('Tostada integral con queso fresco y tomate', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 pera', [
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Arroz integral con verduras y gambas + 1 manzana', [
          ing('Arroz integral', '75 g', 'legumbres_cereales'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Gambas', '100 g', 'proteinas'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 mandarina + nueces', [
          ing('Mandarina', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        cena: meal('Revuelto de espinacas y atún + ensalada + yogur natural', [
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Espinacas frescas', '80 g', 'fruta_verdura'),
          ing('Atún al natural', '1 lata', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      domingo: {
        desayuno: meal('Yogur natural con avena y manzana', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 naranja', [
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Asado de pollo con patatas y cebolla + ensalada + 1 pera', [
          ing('Pollo (muslo o pechuga)', '140 g', 'proteinas'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Cebolla', '0.5 ud', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con queso fresco', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos')
        ]),
        cena: meal('Crema de zanahoria y calabaza + merluza al vapor + 1 mandarina', [
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Calabaza', '150 g', 'fruta_verdura'),
          ing('Merluza', '120 g', 'proteinas'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      }
    }
  };

  const week3 = {
    weekNumber: 3,
    label: 'Semana 3 (Días 15–21)',
    days: {
      lunes: {
        desayuno: meal('Leche + tostada integral con aceite y jamón cocido', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aceite de oliva virgen extra', '1 cdta', 'otros'),
          ing('Jamón cocido extra', '35 g', 'proteinas')
        ]),
        mediaManana: meal('1 kiwi + 3-4 nueces', [
          ing('Kiwi', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Crema de lentejas rojas con verduras + ensalada de canónigos y tomate + 1 pera', [
          ing('Lentejas rojas', '80 g', 'legumbres_cereales'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Canónigos', '50 g', 'fruta_verdura'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural sin azúcar con frutos rojos', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Frutos rojos', '60 g', 'fruta_verdura')
        ]),
        cena: meal('Pescadilla o gallo a la plancha con brócoli salteado + 1 mandarina', [
          ing('Pescadilla o gallo', '130 g', 'proteinas'),
          ing('Brócoli', '120 g', 'fruta_verdura'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      martes: {
        desayuno: meal('Yogur natural con avena y plátano en rodajas', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Plátano', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 manzana + almendras', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Pavo salteado con pimientos, calabacín y cuscús integral + 1 naranja', [
          ing('Pechuga de pavo', '120 g', 'proteinas'),
          ing('Pimiento rojo', '1 ud', 'fruta_verdura'),
          ing('Calabacín', '1 ud', 'fruta_verdura'),
          ing('Cuscús integral', '70 g', 'legumbres_cereales'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con hummus', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Hummus', '40 g', 'legumbres_cereales')
        ]),
        cena: meal('Tortilla de calabacín y cebolla (2 huevos) + ensalada verde + 1 kiwi', [
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Calabacín', '0.5 ud', 'fruta_verdura'),
          ing('Cebolla', '0.5 ud', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ])
      },
      miercoles: {
        desayuno: meal('Leche + tostada integral con tomate y atún al natural', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Atún al natural', '0.5 lata', 'proteinas')
        ]),
        mediaManana: meal('Bocadillo integral pequeño de queso fresco', [
          ing('Pan integral', '50 g', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos')
        ]),
        comida: meal('Garbanzos con bacalao y espinacas + 1 manzana', [
          ing('Garbanzos cocidos', '150 g', 'legumbres_cereales'),
          ing('Bacalao', '110 g', 'proteinas'),
          ing('Espinacas frescas', '80 g', 'fruta_verdura'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 pera + un puñado pequeño de avellanas', [
          ing('Pera', '1 ud', 'fruta_verdura'),
          ing('Avellanas naturales', '15 g', 'otros')
        ]),
        cena: meal('Caballa o sardinas al horno con tomate asado + yogur natural', [
          ing('Caballa o sardinas', '130 g', 'proteinas'),
          ing('Tomate', '2 uds', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      jueves: {
        desayuno: meal('Yogur natural con avena y manzana rallada', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 mandarina + nueces', [
          ing('Mandarina', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Macarrones integrales con verduras y carne picada magra de pavo + 1 kiwi', [
          ing('Macarrones integrales', '75 g', 'legumbres_cereales'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Carne picada magra de pavo', '100 g', 'proteinas'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Palitos de zanahoria y queso fresco', [
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Queso fresco', '45 g', 'lacteos')
        ]),
        cena: meal('Puré de puerros y patata ligera + pechuga de pollo a la plancha + 1 pera', [
          ing('Puerro', '2 uds', 'fruta_verdura'),
          ing('Patata', '1 pequeña', 'fruta_verdura'),
          ing('Pechuga de pollo', '120 g', 'proteinas'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ])
      },
      viernes: {
        desayuno: meal('Leche + tostada integral con aguacate y tomate', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 naranja', [
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Guiso de alubias verdes con patata y zanahoria + filete de ternera magra + 1 manzana', [
          ing('Judías verdes', '140 g', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Ternera magra', '110 g', 'proteinas'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con canela', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Canela', '1 pizca', 'otros')
        ]),
        cena: meal('Wok de verduras con gambas y un huevo revuelto + 1 mandarina', [
          ing('Verduras variadas', '150 g', 'fruta_verdura'),
          ing('Gambas', '90 g', 'proteinas'),
          ing('Huevos', '1 ud', 'proteinas'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      sabado: {
        desayuno: meal('Tostada integral con queso fresco y pavo', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '35 g', 'lacteos'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas')
        ]),
        mediaManana: meal('1 pera + almendras', [
          ing('Pera', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Bacalao con pisto de verduras casero y un poco de arroz integral + 1 kiwi', [
          ing('Bacalao', '130 g', 'proteinas'),
          ing('Pisto de verduras', '150 g', 'fruta_verdura'),
          ing('Arroz integral', '50 g', 'legumbres_cereales'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 plátano pequeño', [
          ing('Plátano', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Fajitas integrales caseras con pollo, pimiento, cebolla y yogur natural + ensalada', [
          ing('Tortillas integrales', '2 uds', 'legumbres_cereales'),
          ing('Pechuga de pollo', '110 g', 'proteinas'),
          ing('Pimiento rojo', '0.5 ud', 'fruta_verdura'),
          ing('Cebolla', '0.5 ud', 'fruta_verdura'),
          ing('Yogur natural', '0.5 ud', 'lacteos'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
        ])
      },
      domingo: {
        desayuno: meal('Yogur natural con avena y pera', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 manzana', [
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Fideuá de pescado y verduras (ración normal) + ensalada + 1 naranja', [
          ing('Fideos para fideuá', '75 g', 'legumbres_cereales'),
          ing('Pescado blanco', '120 g', 'proteinas'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con tomate y aceite', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Aceite de oliva virgen extra', '1 cdta', 'otros')
        ]),
        cena: meal('Crema de calabacín + tortilla francesa de 2 huevos con champiñones + yogur natural', [
          ing('Calabacín', '1 ud', 'fruta_verdura'),
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Champiñones', '80 g', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      }
    }
  };

  const week4 = {
    weekNumber: 4,
    label: 'Semana 4 (Días 22–28)',
    days: {
      lunes: {
        desayuno: meal('Leche + tostada integral con tomate y queso fresco', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Queso fresco', '35 g', 'lacteos')
        ]),
        mediaManana: meal('1 naranja + nueces', [
          ing('Naranja', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Ensalada de alubias blancas, tomate, pepino, huevo duro y atún + 1 pera', [
          ing('Alubias blancas cocidas', '140 g', 'legumbres_cereales'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Pepino', '0.5 ud', 'fruta_verdura'),
          ing('Huevos', '1 ud', 'proteinas'),
          ing('Atún al natural', '1 lata', 'proteinas'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con kiwi troceado', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Merluza al papillote con zanahoria y judías verdes + 1 mandarina', [
          ing('Merluza', '120 g', 'proteinas'),
          ing('Zanahoria', '1 ud', 'fruta_verdura'),
          ing('Judías verdes', '120 g', 'fruta_verdura'),
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ])
      },
      martes: {
        desayuno: meal('Yogur natural con avena y frutos rojos', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Frutos rojos', '60 g', 'fruta_verdura')
        ]),
        mediaManana: meal('1 pera + almendras', [
          ing('Pera', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Contramuslo de pollo al horno (sin piel) con berenjena y patata asada + 1 manzana', [
          ing('Contramuslo de pollo sin piel', '130 g', 'proteinas'),
          ing('Berenjena', '0.5 ud', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con aguacate', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura')
        ]),
        cena: meal('Sopa juliana de verduras + pescado blanco a la plancha + yogur natural', [
          ing('Verduras variadas', '150 g', 'fruta_verdura'),
          ing('Pescado blanco', '120 g', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      miercoles: {
        desayuno: meal('Leche + tostada integral con pavo y tomate', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('Bocadillo integral pequeño de tomate y atún', [
          ing('Pan integral', '50 g', 'legumbres_cereales'),
          ing('Tomate', '0.5 ud', 'fruta_verdura'),
          ing('Atún al natural', '0.5 lata', 'proteinas')
        ]),
        comida: meal('Lentejas con verduritas y 1 huevo cocido + ensalada + 1 kiwi', [
          ing('Lentejas', '80 g', 'legumbres_cereales'),
          ing('Verduras variadas', '100 g', 'fruta_verdura'),
          ing('Huevos', '1 ud', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 mandarina + nueces', [
          ing('Mandarina', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        cena: meal('Pulpo o calamares a la plancha con patata cocida y ensalada + 1 naranja', [
          ing('Pulpo o calamares', '130 g', 'proteinas'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ])
      },
      jueves: {
        desayuno: meal('Yogur natural con avena y manzana', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 kiwi', [
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Espirales integrales con calabacín, champiñones y pavo + 1 naranja', [
          ing('Espirales integrales', '75 g', 'legumbres_cereales'),
          ing('Calabacín', '0.5 ud', 'fruta_verdura'),
          ing('Champiñones', '80 g', 'fruta_verdura'),
          ing('Pechuga de pavo', '110 g', 'proteinas'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Hummus con palitos de zanahoria', [
          ing('Hummus', '40 g', 'legumbres_cereales'),
          ing('Zanahoria', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Crema de calabaza + revuelto de 2 huevos con espárragos + yogur natural', [
          ing('Calabaza', '150 g', 'fruta_verdura'),
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Espárragos verdes', '80 g', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      },
      viernes: {
        desayuno: meal('Leche + tostada integral con aceite y tomate', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aceite de oliva virgen extra', '1 cdta', 'otros'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 manzana + almendras', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Potaje de garbanzos con acelgas y patata + ensalada + 1 pera', [
          ing('Garbanzos cocidos', '150 g', 'legumbres_cereales'),
          ing('Acelgas', '100 g', 'fruta_verdura'),
          ing('Patata', '1 pequeña', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con plátano', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Plátano', '1 ud', 'fruta_verdura')
        ]),
        cena: meal('Emperador o pez espada a la plancha con ensalada completa + 1 kiwi', [
          ing('Emperador o pez espada', '130 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '80 g', 'fruta_verdura'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ])
      },
      sabado: {
        desayuno: meal('Tostada integral con queso fresco y pera', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 mandarina', [
          ing('Mandarina', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Quinoa o arroz integral con pollo al curry suave y verduras + 1 manzana', [
          ing('Quinoa o arroz integral', '75 g', 'legumbres_cereales'),
          ing('Pechuga de pollo', '120 g', 'proteinas'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Curry suave', '1 pizca', 'otros'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('1 naranja + avellanas', [
          ing('Naranja', '1 ud', 'fruta_verdura'),
          ing('Avellanas naturales', '15 g', 'otros')
        ]),
        cena: meal('Tostas de pan integral con tomate, atún y queso fresco gratinado + ensalada', [
          ing('Pan integral', '2 rebanadas', 'legumbres_cereales'),
          ing('Tomate', '1 ud', 'fruta_verdura'),
          ing('Atún al natural', '1 lata', 'proteinas'),
          ing('Queso fresco', '50 g', 'lacteos'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura')
        ])
      },
      domingo: {
        desayuno: meal('Yogur natural con avena y kiwi', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 pera', [
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        comida: meal('Conejo o pollo al ajillo (con poco aceite) con verduras y ensalada + 1 naranja', [
          ing('Conejo o pollo', '130 g', 'proteinas'),
          ing('Verduras variadas', '120 g', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Naranja', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con hummus', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Hummus', '40 g', 'legumbres_cereales')
        ]),
        cena: meal('Puré de verduras verdes + filete de pavo a la plancha + yogur natural', [
          ing('Verduras verdes', '180 g', 'fruta_verdura'),
          ing('Pechuga de pavo', '120 g', 'proteinas'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      }
    }
  };

  const week5 = {
    weekNumber: 5,
    label: 'Cierre del mes (Días 29–30)',
    days: {
      lunes: {
        desayuno: meal('Leche + tostada integral con aguacate y pavo', [
          ing('Leche semidesnatada', '1 vaso', 'lacteos'),
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Aguacate', '0.5 ud', 'fruta_verdura'),
          ing('Pechuga de pavo en lonchas', '35 g', 'proteinas')
        ]),
        mediaManana: meal('1 manzana + nueces', [
          ing('Manzana', '1 ud', 'fruta_verdura'),
          ing('Nueces naturales', '15 g', 'otros')
        ]),
        comida: meal('Alubias pintas estofadas con arroz integral y pimiento + ensalada + 1 kiwi', [
          ing('Alubias pintas cocidas', '140 g', 'legumbres_cereales'),
          ing('Arroz integral', '40 g', 'legumbres_cereales'),
          ing('Pimiento rojo', '0.5 ud', 'fruta_verdura'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Kiwi', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Yogur natural con canela', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Canela', '1 pizca', 'otros')
        ]),
        cena: meal('Salmón a la plancha con brócoli al vapor + 1 pera', [
          ing('Salmón', '120 g', 'proteinas'),
          ing('Brócoli', '120 g', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ])
      },
      martes: {
        desayuno: meal('Yogur natural con avena y manzana', [
          ing('Yogur natural', '1 ud', 'lacteos'),
          ing('Copos de avena', '35 g', 'legumbres_cereales'),
          ing('Manzana', '1 ud', 'fruta_verdura')
        ]),
        mediaManana: meal('1 naranja + almendras', [
          ing('Naranja', '1 ud', 'fruta_verdura'),
          ing('Almendras naturales', '15 g', 'otros')
        ]),
        comida: meal('Pollo a la plancha con ensalada variada y patata asada + 1 pera', [
          ing('Pechuga de pollo', '120 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '80 g', 'fruta_verdura'),
          ing('Patata', '1 mediana', 'fruta_verdura'),
          ing('Pera', '1 ud', 'fruta_verdura')
        ]),
        merienda: meal('Tostada integral con queso fresco y tomate', [
          ing('Pan integral', '1 rebanada', 'legumbres_cereales'),
          ing('Queso fresco', '40 g', 'lacteos'),
          ing('Tomate', '0.5 ud', 'fruta_verdura')
        ]),
        cena: meal('Tortilla de 2 huevos con espinacas y gambas + ensalada + yogur natural', [
          ing('Huevos', '2 uds', 'proteinas'),
          ing('Espinacas frescas', '70 g', 'fruta_verdura'),
          ing('Gambas', '70 g', 'proteinas'),
          ing('Lechuga / brotes verdes', '60 g', 'fruta_verdura'),
          ing('Yogur natural', '1 ud', 'lacteos')
        ])
      }
    }
  };

  let mainWeeks = [week1, week2, week3, week4];
  if (rotateByMonth && monthKey) {
    const monthNum = Number(monthKey.split('-')[1]) || 1;
    const shift = (monthNum - 1) % 4;
    if (shift > 0) {
      mainWeeks = [...mainWeeks.slice(shift), ...mainWeeks.slice(0, shift)].map((w, idx) => ({
        ...w,
        weekNumber: idx + 1,
        label: `Semana ${idx + 1} (Días ${idx * 7 + 1}–${(idx + 1) * 7})`
      }));
    }
  }

  return {
    title: `Menú Variado 30 Días (${monthKey})`,
    updatedBy: author,
    updatedAt: new Date().toISOString(),
    weeks: [...mainWeeks, week5]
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
    sportLogs: [],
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
