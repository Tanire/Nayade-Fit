import { MEAL_TYPES, SPORT_WEEKLY_GOAL_MIN, escapeHtml, formatDateTimeEs, getTodayIso } from '../config.js';
import { isGitHubConfigured } from '../services/storage.js';
import { calculateBMI, calculateExactAge, enrichGrowthRecords } from '../utils/calculations.js';
import { evaluateMeal, getBadgeClassForLevel, getLevelDisplay } from '../utils/mealEvaluator.js';
import { getWeeklySportSummary, getWeeklyWellnessScore } from '../utils/sportEvaluator.js';
import { getPlannedDishForDate } from './foodDiary.js';

function getLast7DaysSummary(foodDiary = {}) {
  const today = new Date();
  let total = 0;
  let balanced = 0;
  const days = [];
  const shortLetters = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayLogs = foodDiary[iso] ? Object.values(foodDiary[iso]).filter(Boolean) : [];

    let dayGreen = 0;
    let dayOrange = 0;
    for (const entry of dayLogs) {
      total += 1;
      if (entry.evaluation?.level === 'green') {
        balanced += 1;
        dayGreen += 1;
      } else if (entry.evaluation?.level === 'orange') {
        dayOrange += 1;
      }
    }

    let status = 'empty';
    if (dayLogs.length > 0) {
      if (dayGreen / dayLogs.length >= 0.7) status = 'green';
      else if (dayOrange > dayGreen) status = 'orange';
      else status = 'yellow';
    }

    days.push({
      iso,
      letter: shortLetters[d.getDay()],
      count: dayLogs.length,
      status
    });
  }

  return {
    total,
    balanced,
    pct: total > 0 ? Math.round((balanced / total) * 100) : 0,
    days
  };
}

export function renderDashboardView(container, ctx) {
  const { state, actions } = ctx;
  const profile = state.data.profile;
  const todayIso = getTodayIso();
  const age = calculateExactAge(profile.birthDate, todayIso);

  const enrichedGrowth = enrichGrowthRecords(state.data.growthRecords || [], profile);
  const latestGrowth = enrichedGrowth[enrichedGrowth.length - 1] || null;
  const weight = latestGrowth ? latestGrowth.weightKg : profile.initialWeightKg;
  const height = latestGrowth ? latestGrowth.heightCm : profile.initialHeightCm;
  const bmi = calculateBMI(weight, height);

  const todayLogs = state.data.foodDiary?.[todayIso] || {};
  const todayDoneCount = MEAL_TYPES.filter((m) => Boolean(todayLogs[m.key])).length;
  const adherence = getLast7DaysSummary(state.data.foodDiary || {});
  const sportSummary = getWeeklySportSummary(state.data.sportLogs || [], todayIso);
  const wellness = getWeeklyWellnessScore({
    mealPct: adherence.pct,
    mealCount: adherence.total,
    sportPct: sportSummary.goalPct,
    sportMinutes: sportSummary.totalMinutes
  });
  const configured = isGitHubConfigured();

  const todayDisplay = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const parentEmoji = state.activeParent === 'Verónica' ? '👩' : '👨';

  // SVG Ring math (radius 34 -> circumference ~213.6)
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const ringOffset = circumference - (adherence.pct / 100) * circumference;
  const ringColor = adherence.pct >= 75 ? '#16A34A' : adherence.pct >= 50 ? '#CA8A04' : '#1F8A70';

  container.innerHTML = `
    <div class="stack">
      <!-- Visual Hero Card -->
      <section class="card card--hero stack-sm">
        <div class="row-between" style="align-items:flex-start;">
          <div>
            <div class="xs" style="opacity:0.88; text-transform:capitalize;">${escapeHtml(todayDisplay)}</div>
            <h1 style="font-size:22px; font-weight:800; letter-spacing:-0.02em; margin-top:2px;">
              Hola, ${escapeHtml(state.activeParent)} ${parentEmoji}
            </h1>
            <div class="row-wrap" style="margin-top:6px;">
              <span class="badge" style="background:rgba(255,255,255,0.22); color:#FFFFFF;">
                🌸 ${escapeHtml(profile.name)} · ${escapeHtml(age.label)}
              </span>
              ${
                wellness.hasData
                  ? `<span class="badge" style="background:rgba(255,255,255,0.26); color:#FFFFFF;">✨ Bienestar: ${wellness.score}/100</span>`
                  : ''
              }
            </div>
          </div>
          <button type="button" class="btn btn--sm" id="dash-go-growth" style="background:rgba(255,255,255,0.22); color:#fff;">
            📈 Curvas
          </button>
        </div>

        <div class="grid-3" style="margin-top:6px;">
          <div class="metric-tile">
            <span class="metric-tile__label">⚖️ Peso</span>
            <span class="metric-tile__value">${weight ?? '—'} kg</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">📏 Altura</span>
            <span class="metric-tile__value">${height ?? '—'} cm</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">💫 IMC</span>
            <span class="metric-tile__value">${bmi ?? '—'}</span>
          </div>
        </div>
      </section>

      <!-- Visual Weekly Adherence Card with SVG Ring + 7-Day Strip -->
      <section class="card stack-sm">
        <div class="adherence-layout">
          <div class="ring-wrap" aria-label="Adherencia semanal ${adherence.pct}%">
            <svg viewBox="0 0 82 82">
              <circle cx="41" cy="41" r="${radius}" fill="none" stroke="#E8F0EC" stroke-width="8"></circle>
              <circle
                cx="41" cy="41" r="${radius}"
                fill="none"
                stroke="${ringColor}"
                stroke-width="8"
                stroke-linecap="round"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${ringOffset.toFixed(1)}"
              ></circle>
            </svg>
            <div class="ring-wrap__value">
              <span class="ring-wrap__pct">${adherence.total > 0 ? `${adherence.pct}%` : '—'}</span>
              <span class="ring-wrap__sub">7 días</span>
            </div>
          </div>

          <div style="flex:1; min-width:0;">
            <div class="row-between">
              <h2 class="card__title">Adherencia semanal</h2>
              <button type="button" class="btn btn--ghost btn--sm" id="dash-go-diary" style="padding:2px 6px;">Diario →</button>
            </div>
            <p class="xs muted" style="margin-top:2px;">
              ${
                adherence.total > 0
                  ? `${adherence.balanced} de ${adherence.total} comidas muy equilibradas 🟢`
                  : 'Marca las comidas de hoy para empezar a ver tu semana'
              }
            </p>
            <div class="week-dots">
              ${adherence.days
                .map(
                  (d) => `
                <div class="week-dot" title="${d.iso}: ${d.count} comidas">
                  <span class="week-dot__circle ${d.status !== 'empty' ? `is-${d.status}` : ''}">
                    ${d.count > 0 ? d.count : '·'}
                  </span>
                  <span class="week-dot__label">${d.letter}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Weekly Sport & Movement Summary Card -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Deporte y movimiento (7 días)</h2>
            <p class="xs muted">
              ${
                sportSummary.totalMinutes > 0
                  ? `${sportSummary.totalMinutes}/${SPORT_WEEKLY_GOAL_MIN} min · ⭐ ${sportSummary.totalPoints} pts · 🔥 ${sportSummary.totalCalories} kcal`
                  : 'Anota baile, paseos o deporte para sumar puntos de bienestar'
              }
            </p>
          </div>
          <span class="badge ${sportSummary.badge.badgeClass}">${sportSummary.badge.icon} ${escapeHtml(sportSummary.badge.title)}</span>
        </div>

        <div class="progress">
          <div class="progress__fill" style="width:${sportSummary.goalPct}%"></div>
        </div>

        <div class="row-between" style="margin-top:2px;">
          <span class="xs muted">
            Hoy: <strong>${sportSummary.todayMinutes} min</strong>${sportSummary.streak > 0 ? ` · 🔥 Racha ${sportSummary.streak}d` : ''}
          </span>
          <button type="button" class="btn btn--primary btn--sm" id="dash-go-sport">+ Anotar deporte</button>
        </div>
      </section>

      <!-- Visual Today's Menu Timeline -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Menú de hoy (${todayDoneCount}/5)</h2>
            <p class="xs muted">Toca el círculo para marcar como cumplida</p>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" id="dash-go-menu">📅 Ver mes</button>
        </div>

        <div class="stack-sm">
          ${MEAL_TYPES.map((mt) => {
            const plannedDish = getPlannedDishForDate(state.data, todayIso, mt.key);
            const log = todayLogs[mt.key] || null;
            const isChecked = Boolean(log);

            return `
              <div class="meal-card ${isChecked ? 'is-done' : ''}">
                <div class="meal-card__icon meal-icon--${mt.key}" aria-hidden="true">${mt.icon}</div>
                <div class="meal-card__body">
                  <div class="row-wrap" style="gap:6px;">
                    <strong class="small">${mt.label}</strong>
                    <span class="xs muted">${mt.timeHint}</span>
                    ${
                      log?.evaluation
                        ? `<span class="badge ${getBadgeClassForLevel(log.evaluation.level)}" style="padding:2px 7px; font-size:11px;">${getLevelDisplay(log.evaluation.level)}</span>`
                        : ''
                    }
                  </div>
                  <p class="small muted" style="margin-top:3px;">
                    ${escapeHtml(log ? log.actualFood : plannedDish || 'Sin plato definido')}
                  </p>
                </div>
                <button
                  type="button"
                  class="meal-check-btn ${isChecked ? 'is-checked' : ''}"
                  data-quick-meal="${mt.key}"
                  data-checked="${isChecked ? '1' : '0'}"
                  aria-label="Marcar ${mt.label}"
                >✓</button>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Quick Actions & GitHub Sync -->
      <section class="card stack-sm">
        <div class="row-between">
          <div>
            <h2 class="card__title">Sincronización familiar</h2>
            <p class="xs muted">
              Último cambio: <strong>${escapeHtml(state.data.meta?.lastUpdatedBy || '—')}</strong> · ${formatDateTimeEs(state.data.meta?.lastUpdatedAt)}
            </p>
          </div>
          <span class="badge ${!configured ? 'badge--neutral' : state.dirty ? 'badge--orange' : 'badge--green'}">
            ${!configured ? 'Modo local' : state.dirty ? 'Pendiente' : 'Al día'}
          </span>
        </div>

        <div class="grid-2">
          ${
            configured
              ? `<button type="button" class="btn btn--primary btn--sm" id="dash-sync-now">🔄 Sincronizar</button>`
              : `<button type="button" class="btn btn--primary btn--sm" id="dash-setup-gh">⚙️ Conectar GitHub</button>`
          }
          <button type="button" class="btn btn--secondary btn--sm" id="dash-go-shopping">🛒 Lista de compra</button>
        </div>
      </section>
    </div>
  `;

  // Navigation shortcuts
  container.querySelector('#dash-go-growth')?.addEventListener('click', () => actions.navigate('growth'));
  container.querySelector('#dash-go-diary')?.addEventListener('click', () => actions.navigate('diary'));
  container.querySelector('#dash-go-sport')?.addEventListener('click', () => actions.navigate('sport'));
  container.querySelector('#dash-go-menu')?.addEventListener('click', () => actions.navigate('menu', { subTab: 'menu' }));
  container.querySelector('#dash-go-shopping')?.addEventListener('click', () => actions.navigate('menu', { subTab: 'shopping' }));
  container.querySelector('#dash-setup-gh')?.addEventListener('click', () => actions.navigate('settings'));
  container.querySelector('#dash-sync-now')?.addEventListener('click', () => actions.syncNow());

  // Quick meal check toggle
  container.querySelectorAll('[data-quick-meal]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const mealKey = btn.dataset.quickMeal;
      const checked = btn.dataset.checked !== '1';
      const plannedDish = getPlannedDishForDate(state.data, todayIso, mealKey) || 'Menú del día';

      await actions.updateData((draft) => {
        if (!draft.foodDiary) draft.foodDiary = {};
        if (!draft.foodDiary[todayIso]) draft.foodDiary[todayIso] = {};

        if (checked) {
          const evaluation = evaluateMeal(plannedDish, { followedMenu: true });
          draft.foodDiary[todayIso][mealKey] = {
            followedMenu: true,
            plannedDish,
            actualFood: plannedDish,
            evaluation,
            notes: '',
            loggedBy: state.activeParent,
            loggedAt: new Date().toISOString()
          };
        } else {
          delete draft.foodDiary[todayIso][mealKey];
          if (Object.keys(draft.foodDiary[todayIso]).length === 0) {
            delete draft.foodDiary[todayIso];
          }
        }
      });

      if (checked) {
        actions.toast('Comida marcada como cumplida ✅', 'success');
      }
    });
  });
}
