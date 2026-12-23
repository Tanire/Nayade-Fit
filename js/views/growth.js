import { escapeHtml, formatDateEs, getTodayIso } from '../config.js';
import { calculateBMI, calculateBmrAndTdee, calculateExactAge, enrichGrowthRecords, formatDelta } from '../utils/calculations.js';
import { getWeeklySportSummary } from '../utils/sportEvaluator.js';

let activeChartMetric = 'weight';
let growthChartInstance = null;

export function renderGrowthView(container, ctx) {
  const { state, actions } = ctx;
  const profile = state.data.profile;
  const enriched = enrichGrowthRecords(state.data.growthRecords || [], profile);
  const latest = enriched[enriched.length - 1] || null;

  const currentWeight = latest ? latest.weightKg : profile.initialWeightKg;
  const currentHeight = latest ? latest.heightCm : profile.initialHeightCm;
  const currentAge = calculateExactAge(profile.birthDate, latest ? latest.date : getTodayIso());
  const currentBmi = calculateBMI(currentWeight, currentHeight);
  const currentEnergy = calculateBmrAndTdee({
    weightKg: currentWeight,
    heightCm: currentHeight,
    ageYears: currentAge.decimalYears,
    sex: profile.sex,
    activityLevel: profile.activityLevel
  });
  const sportSummary = getWeeklySportSummary(state.data.sportLogs || [], getTodayIso());

  container.innerHTML = `
    <div class="stack">
      <div>
        <h1 class="section-title">Crecimiento de ${escapeHtml(profile.name)}</h1>
        <p class="small muted">Seguimiento de peso, estatura, IMC y estimaciones orientativas.</p>
      </div>

      <!-- Current Metrics Summary -->
      <section class="card stack-sm">
        <div class="row-between">
          <strong>Última medición</strong>
          <span class="xs muted">${latest ? formatDateEs(latest.date) : 'Perfil inicial'}</span>
        </div>
        <div class="grid-2">
          <div class="metric-tile">
            <span class="metric-tile__label">Peso actual</span>
            <span class="metric-tile__value">${currentWeight ?? '—'} kg</span>
            <span class="metric-tile__sub muted">${latest ? formatDelta(latest.deltaWeightKg, 'kg') : 'Inicial'}</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">Altura actual</span>
            <span class="metric-tile__value">${currentHeight ?? '—'} cm</span>
            <span class="metric-tile__sub muted">${latest ? formatDelta(latest.deltaHeightCm, 'cm') : 'Inicial'}</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">IMC actual</span>
            <span class="metric-tile__value">${currentBmi ?? '—'}</span>
            <span class="metric-tile__sub muted">Edad: ${escapeHtml(currentAge.label)}</span>
          </div>
          <div class="metric-tile">
            <span class="metric-tile__label">TMB / Gasto diario*</span>
            <span class="metric-tile__value">${currentEnergy.bmr ?? '—'} / ${currentEnergy.tdee ?? '—'}</span>
            <span class="metric-tile__sub muted">
              ${
                sportSummary.avgDailyKcal > 0
                  ? `+${sportSummary.avgDailyKcal} kcal/d por deporte (${sportSummary.totalMinutes}m/7d)`
                  : 'kcal/día (orientativo)'
              }
            </span>
          </div>
        </div>
      </section>

      <!-- Pediatric Notice -->
      <div class="notice notice--info">
        <span aria-hidden="true">🩺</span>
        <div>
          <strong>Nota pediátrica:</strong> En niños y adolescentes, el IMC, la TMB y el gasto energético (calculados con la ecuación orientativa de Schofield) <strong>no deben interpretarse como en adultos</strong>. Valóralos siempre mediante <strong>percentiles de crecimiento</strong> junto al pediatra o dietista-nutricionista pediátrico.
        </div>
      </div>

      <!-- Interactive Chart -->
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="card__title">Evolución temporal</h2>
        </div>
        <div class="segmented" role="tablist">
          <button type="button" class="segmented__btn ${activeChartMetric === 'weight' ? 'is-active' : ''}" data-metric="weight">Peso (kg)</button>
          <button type="button" class="segmented__btn ${activeChartMetric === 'height' ? 'is-active' : ''}" data-metric="height">Altura (cm)</button>
          <button type="button" class="segmented__btn ${activeChartMetric === 'bmi' ? 'is-active' : ''}" data-metric="bmi">IMC</button>
        </div>
        <div style="position:relative; height:230px; margin-top:6px;">
          ${enriched.length > 0 ? '<canvas id="growth-chart"></canvas>' : '<div class="empty-state">Añade al menos un registro para ver la gráfica.</div>'}
        </div>
      </section>

      <!-- Add Record Form -->
      <section class="card stack-sm">
        <h2 class="card__title">Añadir nueva medición</h2>
        <form id="growth-form" class="stack-sm">
          <div class="grid-form-3">
            <label class="field">
              <span class="field__label">Fecha</span>
              <input class="input" type="date" name="date" value="${getTodayIso()}" required />
            </label>
            <label class="field">
              <span class="field__label">Peso (kg)</span>
              <input class="input" type="number" step="0.1" min="10" max="150" name="weightKg" placeholder="${currentWeight || 49}" required />
            </label>
            <label class="field">
              <span class="field__label">Altura (cm)</span>
              <input class="input" type="number" step="0.1" min="50" max="220" name="heightCm" placeholder="${currentHeight || 142}" required />
            </label>
          </div>
          <label class="field">
            <span class="field__label">Notas opcionales</span>
            <input class="input" type="text" name="notes" placeholder="ej. Revisión pediatra, medición por la mañana…" />
          </label>
          <button type="submit" class="btn btn--primary btn--full">Guardar medición (como ${escapeHtml(state.activeParent)})</button>
        </form>
      </section>

      <!-- History List -->
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="card__title">Historial de mediciones (${enriched.length})</h2>
        </div>

        ${
          enriched.length === 0
            ? `<div class="empty-state">Todavía no hay registros de crecimiento.</div>`
            : `<div class="stack-sm">
                ${[...enriched]
                  .reverse()
                  .map(
                    (rec) => `
                  <article class="card" style="padding:12px; background:var(--color-surface-muted); box-shadow:none;">
                    <div class="row-between">
                      <div>
                        <strong>${formatDateEs(rec.date)}</strong>
                        <span class="xs muted"> · ${escapeHtml(rec.age.label)}</span>
                      </div>
                      <button type="button" class="btn btn--danger btn--sm" data-delete-growth="${escapeHtml(rec.id)}" title="Eliminar registro">Eliminar</button>
                    </div>
                    <div class="row-wrap small" style="margin-top:6px;">
                      <span class="badge badge--primary">⚖️ ${rec.weightKg} kg (${formatDelta(rec.deltaWeightKg, 'kg')})</span>
                      <span class="badge badge--neutral">📏 ${rec.heightCm} cm (${formatDelta(rec.deltaHeightCm, 'cm')})</span>
                      <span class="badge badge--neutral">IMC ${rec.bmi}</span>
                    </div>
                    <div class="xs muted" style="margin-top:6px;">
                      TMB ~${rec.bmr} kcal · Gasto est. ~${rec.tdee} kcal/día · Registró: <strong>${escapeHtml(rec.loggedBy || '—')}</strong>
                    </div>
                    ${rec.notes ? `<p class="small" style="margin-top:5px;">📝 ${escapeHtml(rec.notes)}</p>` : ''}
                  </article>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>
    </div>
  `;

  // Render Chart.js
  if (enriched.length > 0 && window.Chart) {
    renderGrowthChart(container.querySelector('#growth-chart'), enriched, activeChartMetric);
  }

  // Metric tabs
  container.querySelectorAll('[data-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChartMetric = btn.dataset.metric;
      renderGrowthView(container, ctx);
    });
  });

  // Add record
  const form = container.querySelector('#growth-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const date = String(fd.get('date'));
    const weightKg = Number(fd.get('weightKg'));
    const heightCm = Number(fd.get('heightCm'));
    const notes = String(fd.get('notes') || '').trim();

    if (!date || !weightKg || !heightCm) return;

    await actions.updateData((draft) => {
      if (!Array.isArray(draft.growthRecords)) draft.growthRecords = [];
      draft.growthRecords.push({
        id: `gr_${Date.now()}`,
        date,
        weightKg,
        heightCm,
        notes,
        loggedBy: state.activeParent,
        loggedAt: new Date().toISOString()
      });
    });

    actions.toast('Medición guardada.', 'success');
  });

  // Delete record
  container.querySelectorAll('[data-delete-growth]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.deleteGrowth;
      if (!confirm('¿Eliminar esta medición del historial?')) return;
      await actions.updateData((draft) => {
        draft.growthRecords = (draft.growthRecords || []).filter((r) => r.id !== id);
      });
      actions.toast('Medición eliminada.', 'default');
    });
  });
}

function renderGrowthChart(canvas, records, metric) {
  if (!canvas || !window.Chart) return;
  if (growthChartInstance) {
    growthChartInstance.destroy();
    growthChartInstance = null;
  }

  const configMap = {
    weight: { label: 'Peso (kg)', color: '#1F8A70', bg: 'rgba(31, 138, 112, 0.14)', values: records.map((r) => r.weightKg) },
    height: { label: 'Altura (cm)', color: '#0284C7', bg: 'rgba(2, 132, 199, 0.14)', values: records.map((r) => r.heightCm) },
    bmi: { label: 'IMC (kg/m²)', color: '#F28C52', bg: 'rgba(242, 140, 82, 0.16)', values: records.map((r) => r.bmi) }
  };

  const cfg = configMap[metric] || configMap.weight;

  growthChartInstance = new window.Chart(canvas, {
    type: 'line',
    data: {
      labels: records.map((r) => formatDateEs(r.date)),
      datasets: [
        {
          label: cfg.label,
          data: cfg.values,
          borderColor: cfg.color,
          backgroundColor: cfg.bg,
          borderWidth: 2.5,
          pointRadius: 4.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: cfg.color,
          pointBorderWidth: 2,
          tension: 0.25,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1A2B26',
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } }
        },
        y: {
          grid: { color: '#E2EAE6' },
          ticks: { font: { size: 11 } }
        }
      }
    }
  });
}
