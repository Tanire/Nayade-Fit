function normalizeText(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const POSITIVE_GROUPS = [
  {
    tag: 'fruta',
    points: 18,
    keywords: [
      'fruta', 'manzana', 'platano', 'pera', 'naranja', 'mandarina', 'kiwi', 'fresa',
      'arandano', 'uva', 'melon', 'sandia', 'melocoton', 'ciruela', 'pina', 'mango', 'cereza'
    ]
  },
  {
    tag: 'verdura',
    points: 20,
    keywords: [
      'verdura', 'ensalada', 'tomate', 'brocoli', 'espinaca', 'calabacin', 'zanahoria',
      'judia', 'pimiento', 'pepino', 'calabaza', 'esparrago', 'champinon', 'rucula',
      'lechuga', 'puerro', 'acelga', 'coliflor', 'berenjena', 'crema de', 'pure de', 'gazpacho'
    ]
  },
  {
    tag: 'proteina_calidad',
    points: 18,
    keywords: [
      'pescado', 'merluza', 'salmon', 'lubina', 'dorada', 'atun', 'sardina', 'pollo', 'pavo',
      'huevo', 'tortilla', 'lenteja', 'garbanzo', 'alubia', 'legumbre', 'hummus', 'calamar', 'tofu'
    ]
  },
  {
    tag: 'integral_saludable',
    points: 12,
    keywords: [
      'integral', 'avena', 'agua', 'aceite de oliva', 'aove', 'aguacate', 'nueces', 'almendra',
      'yogur natural', 'kefir', 'leche', 'queso fresco', 'plancha', 'horno', 'vapor', 'cocida', 'hervida'
    ]
  }
];

const CAUTION_GROUPS = [
  {
    tag: 'frito_fastfood',
    penalty: 28,
    keywords: [
      'frito', 'frita', 'fritas', 'nugget', 'rebozado', 'san jacobo', 'croqueta',
      'hamburguesa', 'burger', 'kebab', 'mcdonald', 'telepizza', 'patatas de bolsa', 'chips', 'precocinado'
    ],
    tip: 'Para la próxima vez, probar una versión al horno, a la plancha o en freidora de aire acompañada de ensalada.'
  },
  {
    tag: 'bolleria_azucar',
    penalty: 26,
    keywords: [
      'bolleria', 'galleta', 'magdalena', 'donut', 'croissant', 'palmera', 'nutella', 'nocilla',
      'chuche', 'caramelo', 'gominola', 'helado', 'tarta', 'pastel', 'bizcocho', 'cereales azucarados', 'churro', 'chocolate'
    ],
    tip: 'Como alternativa más equilibrada, prueba fruta entera de temporada, yogur natural o tostada integral con queso fresco.'
  },
  {
    tag: 'refresco_zumo',
    penalty: 24,
    keywords: [
      'refresco', 'coca', 'fanta', 'sprite', 'zumo', 'batido', 'aquarius', 'nestea', 'trina', 'azucarada'
    ],
    tip: 'Prioriza siempre agua como bebida principal y sustituye zumos o batidos por fruta entera.'
  },
  {
    tag: 'embutido_procesado',
    penalty: 18,
    keywords: ['salchicha', 'choped', 'mortadela', 'bacon', 'beicon', 'chorizo', 'salami', 'fuet'] ,
    tip: 'Puedes cambiar el embutido procesado por pechuga a la plancha, huevo cocido, queso fresco o hummus.'
  }
];

/**
 * Evaluates a meal description using transparent, friendly pediatric nutrition rules.
 */
export function evaluateMeal(actualFood = '', { followedMenu = false } = {}) {
  const norm = normalizeText(actualFood);
  let score = followedMenu ? 82 : 62;
  const tags = [];
  const tips = [];

  for (const group of POSITIVE_GROUPS) {
    if (group.keywords.some((kw) => norm.includes(kw))) {
      score += group.points;
      tags.push(group.tag);
    }
  }

  let hasCaution = false;
  for (const group of CAUTION_GROUPS) {
    if (group.keywords.some((kw) => norm.includes(kw))) {
      score -= group.penalty;
      tags.push(group.tag);
      tips.push(group.tip);
      hasCaution = true;
    }
  }

  score = Math.max(10, Math.min(100, score));

  let level = 'green';
  let label = 'Muy equilibrado';
  let emoji = '🟢';

  if (score < 55) {
    level = 'orange';
    label = 'Mejorable';
    emoji = '🟠';
  } else if (score < 78 || (hasCaution && score < 85)) {
    level = 'yellow';
    label = 'Aceptable';
    emoji = '🟡';
  }

  let feedback = '';
  if (level === 'green') {
    feedback = followedMenu
      ? '¡Genial! Cumplió el menú saludable previsto con alimentos de calidad.'
      : '¡Muy buena elección! Combina alimentos frescos y equilibrados para su crecimiento.';
  } else if (level === 'yellow') {
    feedback =
      tips[0] ||
      'Opción aceptable. Añadir una ración de fruta entera o verdura fresca la haría aún más completa.';
  } else {
    feedback =
      tips[0] ||
      'Hoy ha sido una comida más ocasional; no pasa nada, en la siguiente comida priorizad fruta, verdura y agua.';
  }

  return {
    level,
    label,
    emoji,
    score,
    feedback,
    tags
  };
}

export function getBadgeClassForLevel(level) {
  if (level === 'green') return 'badge--green';
  if (level === 'yellow') return 'badge--yellow';
  return 'badge--orange';
}

export function getLevelDisplay(level) {
  if (level === 'green') return '🟢 Muy equilibrado';
  if (level === 'yellow') return '🟡 Aceptable';
  return '🟠 Mejorable';
}
