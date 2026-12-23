import {
  SPORT_ACTIVITIES,
  SPORT_DAILY_GOAL_MIN,
  SPORT_INTENSITIES,
  SPORT_WEEKLY_GOAL_MIN,
  getTodayIso
} from '../config.js';

/**
 * Evaluates a single physical activity session for Nayade.
 * Calculates estimated calories burned (pediatric-adjusted MET * weight * hours),
 * movement points, and constructive positive feedback.
 */
export function evaluateSportSession({
  activityKey = 'otro',
  activityName = '',
  durationMin = 30,
  intensity = 'moderate',
  weightKg = 49
}) {
  const act = SPORT_ACTIVITIES.find((a) => a.key === activityKey) || SPORT_ACTIVITIES[SPORT_ACTIVITIES.length - 1];
  const intObj = SPORT_INTENSITIES.find((i) => i.key === intensity) || SPORT_INTENSITIES[1];

  const cleanMinutes = Math.max(5, Math.min(360, Number(durationMin) || 0));
  const cleanWeight = Number(weightKg) > 10 ? Number(weightKg) : 49;

  // Estimated kcal burned (MET * intensity multiplier * weightKg * hours)
  const effectiveMet = act.met * intObj.metMultiplier;
  const caloriesEst = Math.max(10, Math.round(effectiveMet * cleanWeight * (cleanMinutes / 60)));

  // Movement points (100 pts ~ 60 min intense or ~90 min moderate)
  const points = Math.max(5, Math.round(cleanMinutes * intObj.pointRate));

  let level = 'green';
  let emoji = '🟢';
  let label = '¡Sesión genial!';
  let feedback = '';

  if (cleanMinutes >= 45 || (cleanMinutes >= 30 && intensity === 'high')) {
    level = 'green';
    emoji = '🟢';
    label = '¡Súper activa!';
    feedback = `Gran sesión de ${activityName || act.label} (${cleanMinutes} min). Suma ${points} puntos de movimiento y ayuda a cumplir el objetivo diario de 60 min.`;
  } else if (cleanMinutes >= 20) {
    level = 'yellow';
    emoji = '🟡';
    label = 'Buen movimiento';
    feedback = `Muy bien por moverse con ${activityName || act.label} (${cleanMinutes} min). Si hoy suma un rato más de juego o paseo, llegará al objetivo diario.`;
  } else {
    level = 'blue';
    emoji = '🔵';
    label = 'Actividad suave';
    feedback = `Cada minuto cuenta: ${cleanMinutes} min de ${activityName || act.label} ya suman ${points} puntos y mantienen el hábito activo.`;
  }

  return {
    level,
    emoji,
    label,
    feedback,
    caloriesEst,
    points,
    activityIcon: act.icon,
    activityLabel: activityName || act.label
  };
}

/**
 * Computes a 7-day rolling summary of physical activity for Dashboard, Sport view, and Growth integration.
 */
export function getWeeklySportSummary(sportLogs = [], refDateIso = getTodayIso()) {
  const [ry, rm, rd] = refDateIso.split('-').map(Number);
  const refDate = new Date(ry, rm - 1, rd);
  const shortLetters = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  const logsByDate = new Map();
  for (const log of sportLogs || []) {
    if (!log?.date) continue;
    if (!logsByDate.has(log.date)) logsByDate.set(log.date, []);
    logsByDate.get(log.date).push(log);
  }

  let totalMinutes = 0;
  let totalCalories = 0;
  let totalPoints = 0;
  let activeDays = 0;
  let goalDays = 0;
  let sessionsCount = 0;
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(refDate);
    d.setDate(refDate.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayLogs = logsByDate.get(iso) || [];

    const dayMinutes = dayLogs.reduce((acc, x) => acc + (Number(x.durationMin) || 0), 0);
    const dayCalories = dayLogs.reduce((acc, x) => acc + (Number(x.caloriesEst) || 0), 0);
    const dayPoints = dayLogs.reduce((acc, x) => acc + (Number(x.points) || 0), 0);

    totalMinutes += dayMinutes;
    totalCalories += dayCalories;
    totalPoints += dayPoints;
    sessionsCount += dayLogs.length;

    if (dayMinutes > 0) activeDays += 1;
    if (dayMinutes >= SPORT_DAILY_GOAL_MIN) goalDays += 1;

    let status = 'empty';
    if (dayMinutes >= SPORT_DAILY_GOAL_MIN) status = 'green';
    else if (dayMinutes >= 25) status = 'yellow';
    else if (dayMinutes > 0) status = 'orange';

    days.push({
      iso,
      letter: shortLetters[d.getDay()],
      minutes: dayMinutes,
      calories: dayCalories,
      points: dayPoints,
      count: dayLogs.length,
      status
    });
  }

  // Today's numbers
  const todayObj = days[days.length - 1] || { minutes: 0, calories: 0, points: 0, count: 0 };

  // Compute current active streak (consecutive days ending today or yesterday with >0 min)
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(refDate);
    d.setDate(refDate.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const hasAct = (logsByDate.get(iso) || []).length > 0;
    if (hasAct) {
      streak += 1;
    } else if (i === 0) {
      // Allow streak to stay alive if today hasn't been logged yet
      continue;
    } else {
      break;
    }
  }

  const goalPct = Math.min(100, Math.round((totalMinutes / SPORT_WEEKLY_GOAL_MIN) * 100));
  const avgDailyKcal = Math.round(totalCalories / 7);
  const avgDailyMin = Math.round(totalMinutes / 7);

  const badge = getSportTierBadge(totalMinutes, activeDays);

  return {
    totalMinutes,
    totalCalories,
    totalPoints,
    activeDays,
    goalDays,
    sessionsCount,
    goalPct,
    avgDailyKcal,
    avgDailyMin,
    streak,
    todayMinutes: todayObj.minutes,
    todayCalories: todayObj.calories,
    todayPoints: todayObj.points,
    badge,
    days
  };
}

export function getSportTierBadge(weeklyMinutes, activeDays) {
  if (weeklyMinutes >= SPORT_WEEKLY_GOAL_MIN && activeDays >= 5) {
    return {
      icon: '🏆',
      title: 'Campeona de la semana',
      badgeClass: 'badge--green',
      message: '¡Objetivo OMS infantil cumplido! Ritmo fantástico de actividad física.'
    };
  }
  if (weeklyMinutes >= 240 || activeDays >= 4) {
    return {
      icon: '💃',
      title: 'Súper activa',
      badgeClass: 'badge--primary',
      message: 'Muy buena semana de movimiento. ¡Un empujón más para llegar a 420 min!'
    };
  }
  if (weeklyMinutes >= 90 || activeDays >= 2) {
    return {
      icon: '🚶‍♀️',
      title: 'En marcha',
      badgeClass: 'badge--yellow',
      message: 'Buen ritmo inicial. Baile, paseos o juegos activos ayudan a sumar cada día.'
    };
  }
  return {
    icon: '🌱',
    title: 'Empezando',
    badgeClass: 'badge--neutral',
    message: 'Anota bailes, paseos o deporte para sumar puntos y energía saludable.'
  };
}

/**
 * Combines weekly meal adherence (0-100) and weekly sport goal progress (0-100)
 * into a single motivating Weekly Wellness Score so sport visibly counts!
 */
export function getWeeklyWellnessScore({ mealPct = 0, mealCount = 0, sportPct = 0, sportMinutes = 0 }) {
  const hasMeals = mealCount > 0;
  const hasSport = sportMinutes > 0;

  if (!hasMeals && !hasSport) {
    return { score: 0, hasData: false, label: 'Sin datos aún', badgeClass: 'badge--neutral' };
  }

  let score;
  if (hasMeals && hasSport) {
    score = Math.round(mealPct * 0.6 + sportPct * 0.4);
  } else if (hasMeals) {
    score = Math.round(mealPct * 0.75);
  } else {
    score = Math.round(sportPct * 0.75);
  }

  if (score >= 80) {
    return { score, hasData: true, label: '🌟 Semana excelente', badgeClass: 'badge--green' };
  }
  if (score >= 55) {
    return { score, hasData: true, label: '💚 Muy buen equilibrio', badgeClass: 'badge--primary' };
  }
  return { score, hasData: true, label: '🌱 En progreso', badgeClass: 'badge--yellow' };
}
