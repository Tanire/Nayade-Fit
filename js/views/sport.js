import {
  SPORT_ACTIVITIES,
  SPORT_DAILY_GOAL_MIN,
  SPORT_INTENSITIES,
  SPORT_WEEKLY_GOAL_MIN,
  escapeHtml,
  formatDateEs,
  getTodayIso
} from '../config.js';
import { enrichGrowthRecords } from '../utils/calculations.js';
import { evaluateSportSession, getWeeklySportSummary } from '../utils/sportEvaluator.js';

let selectedDate = getTodayIso();
let selectedActivityKey = 'baile';
let selectedIntensity = 'moderate';
let selectedDuration = 45;
let historyFilter = 'all';

function getCurrentWeightKg(data) {
  const enriched = enrichGrowthRecords(data.growthRecords || [], data.profile || {});
  const latest = enriched[enriched.length - 1];
  return latest?.weightKg || data.profile?.initialWeightKg || 49;
}

export function renderSportView(container, ctx) {
  const { state, actions } = ctx;
  const profile = state.data.profile || { name: 'Nayade' };
  const sportLogs = Array.isArray(state.data.sportLogs) ? state.data.sportLogs : [];
  const weightKg = getCurrentWeightKg(state.data);
  const summary = getWeeklySportSummary(sportLogs, getTodayIso());

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const ringOffset = circumference - (summary.goalPct / 100) * circumference;
  const ringColor =
    summary.goalPct >= 80 ? '#16A34A' : summary.goalPct >= 45 ? '#0284C7' : '#F28C52';

  const currentAct = SPORT_ACTIVITIES.find((a) => a.key === selectedActivityKey) || SPORT_ACTIVITIES[0];

  // Filter and sort history (newest first)
  const filteredLogs = [...sportLogs]
    .filter((log) => (historyFilter === 'all' ? true : log.activityKey === historyFilter))
    .sort((a, b) => {
      const cmp = (b.date || '').localeCompare(a.date || '');
      if (cmp !== 0) return cmp;
      return (b.loggedAt || '').localeCompare(a.loggedAt || '');
    });

  // Group history by date
  const groupedByDate = [];
  const dateMap = new Map();
  for (const log of filteredLogs) {
    if (!dateMap.has(log.date)) {
      const grp = { date: log.date, totalMin: 0, totalPoints: 0, totalKcal: 0, items: [] };
      dateMap.set(log.date, grp);
      groupedByDate.push(grp);
    }
    const grp = dateMap.get(log.date);
    grp.totalMin += Number(log.durationMin) || 0;
    grp.totalPoints += Number(log.points) || 0;
    grp.totalKcal += Number(log.caloriesEst) || 0;
    grp.items.push(log);
  }

  // Distinct activities present in logs for filter chips
  const usedActivities = [...new Set(sportLogs.map((l) => l.activityKey).filter(Boolean))];

  container.innerHTML = `
    <div class="stack">
      <div>
        <h1 class="section-title">Deporte y Movimiento</h1>
        <p class="small muted">Registra el ejercicio de ${escapeHtml(profile.name)} (baile, paseos, juegos…) para sumar puntos y bienestar semanal.</p>
      </div>

      <!-- Weekly Sport Summary Card -->
      <section class="card stack-sm">
        <div class="adherence-layout">
          <div class="ring-wrap" aria-label="Objetivo semanal de deporte ${summary.goalPct}%">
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
              <span class="ring-wrap__pct">${summary.goalPct}%</span>
              <span class="ring-wrap__sub">OMS 7d</span>
            </div>
          </div>

          <div style="flex:1; min-width:0;">
            <div class="row-between" style="gap:6px;">
              <span class="badge ${summary.badge.badgeClass}">${summary.badge.icon} ${escapeHtml(summary.badge.title)}</span>
              ${
                summary.streak > 0
                  ? `<span class="xs" style="font-weight:700; color:var(--color-accent);">🔥 ${summary.streak}d racha</span>`
                  : ''
              }
            </div>
            <p class="xs muted" style="margin-top:5px;">
              <strong>${summary.totalMinutes}</strong> de ${SPORT_WEEKLY_GOAL_MIN} min esta semana (${summary.activeDays}/7 días activos).
            </p>
            <div class="week-dots">
              ${summary.days
                .map(
                  (d) => `
                <div class="week-dot" title="${d.iso}: ${d.minutes} min">
                  <span class="week-dot__circle ${d.status !== 'empty' ? `is-${d.status}` : ''}">
                    ${d.minutes > 0 ? d.minutes : '·'}
                  </span>
                  <span class="week-dot__label">${d.letter}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="grid-3" style="margin-top:4px;">
          <div class="metric-tile">
            <span class="metric-tile__label">⏱️ Hoy</span>
            <span class="metric-tile__value">${summary.todayMinutes} min</span>
            <span class="metric-tile__sub muted">Meta: ${SPORT_DAILY_GOAL_MIN}m</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">⭐ Puntos 7d</span>
            <span class="metric-tile__value">${summary.totalPoints}</span>
            <span class="metric-tile__sub muted">Movimiento</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">🔥 Gasto 7d</span>
            <span class="metric-tile__value">${summary.totalCalories}</span>
            <span class="metric-tile__sub muted">~${summary.avgDailyKcal} kcal/d</span>
          </div>
        </div>

        <p class="xs muted" style="margin-top:2px;">
          💡 ${escapeHtml(summary.badge.message)} Esta actividad cuenta en el <strong>Bienestar semanal</strong> de Hoy y en el gasto activo de <strong>Crecer</strong>.
        </p>
      </section>

      <!-- Log Exercise Form -->
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="card__title">Anotar ejercicio</h2>
          <span class="xs muted">Registra: <strong>${escapeHtml(state.activeParent)}</strong></span>
        </div>

        <!-- Quick Activity Grid -->
        <div class="sport-grid" role="radiogroup" aria-label="Tipo de actividad">
          ${SPORT_ACTIVITIES.map(
            (act) => `
            <button
              type="button"
              class="sport-tile ${selectedActivityKey === act.key ? 'is-selected' : ''}"
              data-pick-activity="${act.key}"
            >
              <span class="sport-tile__icon" aria-hidden="true">${act.icon}</span>
              <span class="sport-tile__label">${escapeHtml(act.label)}</span>
            </button>
          `
          ).join('')}
        </div>

        <form id="sport-log-form" class="stack-sm" style="margin-top:4px;">
          ${
            selectedActivityKey === 'otro'
              ? `
            <label class="field">
              <span class="field__label">¿Qué actividad hizo?</span>
              <input class="input" name="customName" placeholder="ej. Pádel, comba, senderismo, karate…" required />
            </label>
          `
              : ''
          }

          <div class="grid-2">
            <label class="field">
              <span class="field__label">Fecha</span>
              <input class="input" type="date" name="date" id="sport-date-input" value="${escapeHtml(selectedDate)}" required />
            </label>
            <label class="field">
              <span class="field__label">Duración (minutos)</span>
              <input class="input" type="number" min="5" max="360" step="5" name="durationMin" id="sport-duration-input" value="${selectedDuration}" required />
            </label>
          </div>

          <!-- Quick Duration Chips -->
          <div class="chips" aria-label="Duraciones rápidas">
            ${[15, 30, 45, 60, 90]
              .map(
                (mins) =>
                  `<button type="button" class="chip ${selectedDuration === mins ? 'is-active' : ''}" data-quick-min="${mins}">${mins} min</button>`
              )
              .join('')}
          </div>

          <!-- Intensity selector -->
          <div class="field">
            <span class="field__label">Intensidad</span>
            <div class="segmented" role="tablist">
              ${SPORT_INTENSITIES.map(
                (int) => `
                <button
                  type="button"
                  class="segmented__btn ${selectedIntensity === int.key ? 'is-active' : ''}"
                  data-pick-intensity="${int.key}"
                >${int.icon} ${int.label}</button>
              `
              ).join('')}
            </div>
          </div>

          <label class="field">
            <span class="field__label">Notas opcionales</span>
            <input class="input" name="notes" placeholder="ej. Clase de baile moderno, paseo en familia…" />
          </label>

          <button type="submit" class="btn btn--primary btn--full">
            ${currentAct.icon} Guardar actividad y valorar
          </button>
        </form>
      </section>

      <!-- History -->
      <section class="stack-sm">
        <div class="row-between">
          <h2 class="card__title">Historial de deporte (${sportLogs.length})</h2>
        </div>

        ${
          usedActivities.length > 1
            ? `
          <div class="chips" role="tablist" aria-label="Filtrar por deporte">
            <button type="button" class="chip ${historyFilter === 'all' ? 'is-active' : ''}" data-sport-filter="all">Todos</button>
            ${usedActivities
              .map((key) => {
                const act = SPORT_ACTIVITIES.find((a) => a.key === key);
                if (!act) return '';
                return `<button type="button" class="chip ${historyFilter === key ? 'is-active' : ''}" data-sport-filter="${key}">${act.icon} ${escapeHtml(act.label)}</button>`;
              })
              .join('')}
          </div>
        `
            : ''
        }

        ${
          groupedByDate.length === 0
            ? `<div class="card empty-state">Todavía no hay sesiones de deporte anotadas. ¡Registra el primer baile o paseo arriba!</div>`
            : groupedByDate
                .map(
                  (grp) => `
              <section class="card stack-sm">
                <div class="row-between">
                  <strong>${formatDateEs(grp.date)}</strong>
                  <span class="badge ${grp.totalMin >= SPORT_DAILY_GOAL_MIN ? 'badge--green' : 'badge--primary'}">
                    ${grp.totalMin} min · ⭐ ${grp.totalPoints} pts
                  </span>
                </div>
                <div class="stack-sm">
                  ${grp.items
                    .map((item) => {
                      const act = SPORT_ACTIVITIES.find((a) => a.key === item.activityKey);
                      const intObj = SPORT_INTENSITIES.find((i) => i.key === item.intensity) || SPORT_INTENSITIES[1];
                      const badgeClass =
                        item.evaluation?.level === 'green'
                          ? 'badge--green'
                          : item.evaluation?.level === 'yellow'
                            ? 'badge--yellow'
                            : 'badge--neutral';

                      return `
                        <article style="padding:10px; border-radius:10px; background:var(--color-surface-muted);">
                          <div class="row-between">
                            <span class="small"><strong>${act?.icon || '⭐'} ${escapeHtml(item.activityName || act?.label || 'Actividad')}</strong></span>
                            <span class="badge ${badgeClass}">${item.evaluation?.emoji || '🟢'} ${escapeHtml(item.evaluation?.label || 'Actividad')}</span>
                          </div>
                          <div class="row-wrap xs" style="margin-top:6px; gap:6px;">
                            <span class="badge badge--neutral">⏱️ ${item.durationMin} min</span>
                            <span class="badge badge--neutral">${intObj.icon} ${intObj.label}</span>
                            <span class="badge badge--neutral">🔥 ~${item.caloriesEst} kcal</span>
                            <span class="badge badge--primary">⭐ +${item.points} pts</span>
                          </div>
                          ${item.notes ? `<p class="small" style="margin-top:6px;">📝 ${escapeHtml(item.notes)}</p>` : ''}
                          ${item.evaluation?.feedback ? `<p class="xs muted" style="margin-top:4px;">💡 ${escapeHtml(item.evaluation.feedback)}</p>` : ''}
                          <div class="row-between xs muted" style="margin-top:6px;">
                            <span>Registró: <strong>${escapeHtml(item.loggedBy || '—')}</strong></span>
                            <button type="button" class="btn btn--ghost btn--sm" style="padding:2px 6px;" data-del-sport="${escapeHtml(item.id)}">Borrar</button>
                          </div>
                        </article>
                      `;
                    })
                    .join('')}
                </div>
              </section>
            `
                )
                .join('')
        }
      </section>
    </div>
  `;

  // Activity picker
  container.querySelectorAll('[data-pick-activity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedActivityKey = btn.dataset.pickActivity;
      const act = SPORT_ACTIVITIES.find((a) => a.key === selectedActivityKey);
      if (act?.defaultIntensity) {
        selectedIntensity = act.defaultIntensity;
      }
      renderSportView(container, ctx);
    });
  });

  // Quick duration chips
  container.querySelectorAll('[data-quick-min]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDuration = Number(btn.dataset.quickMin);
      const input = container.querySelector('#sport-duration-input');
      if (input) input.value = String(selectedDuration);
      container.querySelectorAll('[data-quick-min]').forEach((c) => {
        c.classList.toggle('is-active', Number(c.dataset.quickMin) === selectedDuration);
      });
    });
  });

  // Keep date synced
  container.querySelector('#sport-date-input')?.addEventListener('change', (e) => {
    selectedDate = e.target.value || getTodayIso();
  });

  // Intensity picker
  container.querySelectorAll('[data-pick-intensity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedIntensity = btn.dataset.pickIntensity;
      container.querySelectorAll('[data-pick-intensity]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.pickIntensity === selectedIntensity);
      });
    });
  });

  // Submit form
  const form = container.querySelector('#sport-log-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const date = String(fd.get('date') || getTodayIso());
    const durationMin = Math.max(5, Number(fd.get('durationMin')) || 30);
    const notes = String(fd.get('notes') || '').trim();
    const act = SPORT_ACTIVITIES.find((a) => a.key === selectedActivityKey) || SPORT_ACTIVITIES[0];
    const customName = String(fd.get('customName') || '').trim();
    const activityName = selectedActivityKey === 'otro' && customName ? customName : act.label;

    selectedDate = date;
    selectedDuration = durationMin;

    const evaluation = evaluateSportSession({
      activityKey: selectedActivityKey,
      activityName,
      durationMin,
      intensity: selectedIntensity,
      weightKg
    });

    await actions.updateData((draft) => {
      if (!Array.isArray(draft.sportLogs)) draft.sportLogs = [];
      draft.sportLogs.push({
        id: `sp_${Date.now()}`,
        date,
        activityKey: selectedActivityKey,
        activityName,
        durationMin,
        intensity: selectedIntensity,
        caloriesEst: evaluation.caloriesEst,
        points: evaluation.points,
        evaluation: {
          level: evaluation.level,
          emoji: evaluation.emoji,
          label: evaluation.label,
          feedback: evaluation.feedback
        },
        notes,
        loggedBy: state.activeParent,
        loggedAt: new Date().toISOString()
      });
    });

    actions.toast(`${evaluation.emoji} +${evaluation.points} pts · ~${evaluation.caloriesEst} kcal`, 'success');
  });

  // Filter chips
  container.querySelectorAll('[data-sport-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.sportFilter;
      renderSportView(container, ctx);
    });
  });

  // Delete sport log
  container.querySelectorAll('[data-del-sport]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.delSport;
      await actions.updateData((draft) => {
        draft.sportLogs = (draft.sportLogs || []).filter((l) => l.id !== id);
      });
      actions.toast('Actividad eliminada.', 'default');
    });
  });
}
