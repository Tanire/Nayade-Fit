export const APP_VERSION = '1.0.0';
export const SCHEMA_VERSION = '1.0';

export const PARENTS = ['Javier', 'Verónica'];

export const MEAL_TYPES = [
  { key: 'desayuno', label: 'Desayuno', icon: '🌅', timeHint: '08:00' },
  { key: 'mediaManana', label: 'Media mañana', icon: '🍎', timeHint: '11:00' },
  { key: 'comida', label: 'Comida', icon: '🍽️', timeHint: '14:00' },
  { key: 'merienda', label: 'Merienda', icon: '🥛', timeHint: '17:30' },
  { key: 'cena', label: 'Cena', icon: '🌙', timeHint: '20:30' }
];

export const DAYS_OF_WEEK = [
  { key: 'lunes', label: 'Lunes', short: 'Lun' },
  { key: 'martes', label: 'Martes', short: 'Mar' },
  { key: 'miercoles', label: 'Miércoles', short: 'Mié' },
  { key: 'jueves', label: 'Jueves', short: 'Jue' },
  { key: 'viernes', label: 'Viernes', short: 'Vie' },
  { key: 'sabado', label: 'Sábado', short: 'Sáb' },
  { key: 'domingo', label: 'Domingo', short: 'Dom' }
];

export const SHOPPING_CATEGORIES = [
  { key: 'fruta_verdura', label: 'Fruta y Verdura', icon: '🥦' },
  { key: 'proteinas', label: 'Proteínas / Pescados / Carnes', icon: '🐟' },
  { key: 'lacteos', label: 'Lácteos', icon: '🥛' },
  { key: 'legumbres_cereales', label: 'Legumbres y Cereales', icon: '🌾' },
  { key: 'otros', label: 'Otros', icon: '🫒' }
];

export const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentaria (poco ejercicio)', factor: 1.3 },
  { key: 'light', label: 'Ligera (1–2 días/semana)', factor: 1.45 },
  { key: 'moderate', label: 'Moderada (3–5 días/semana)', factor: 1.6 },
  { key: 'active', label: 'Activa (deporte diario)', factor: 1.75 }
];

export function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey() {
  return getTodayIso().slice(0, 7);
}

export function getDayKeyFromDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  // JS getDay(): 0=Sun, 1=Mon ... 6=Sat
  const map = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  return map[date.getDay()];
}

export function getWeekNumberFromDate(isoDate) {
  const day = Number(isoDate.split('-')[2]);
  return Math.min(4, Math.ceil(day / 7));
}

export function formatDateEs(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTimeEs(isoTimestamp) {
  if (!isoTimestamp) return 'Nunca';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}
