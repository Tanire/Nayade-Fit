import { ACTIVITY_LEVELS, escapeHtml, formatDateTimeEs } from '../config.js';
import { isGitHubConfigured, loadGitHubConfig, saveGitHubConfig } from '../services/storage.js';
import { testGitHubConnection } from '../services/githubSync.js';

export function renderSettingsView(container, ctx) {
  const { state, actions } = ctx;
  const gh = loadGitHubConfig();
  const profile = state.data.profile;
  const configured = isGitHubConfigured(gh);

  container.innerHTML = `
    <div class="stack">
      <div class="row-between">
        <div>
          <h1 class="section-title">Ajustes y Sincronización</h1>
          <p class="small muted">Configura el perfil de ${escapeHtml(profile.name)} y la conexión privada con GitHub.</p>
        </div>
      </div>

      <!-- Sync Status Card -->
      <section class="card card--soft stack-sm">
        <div class="row-between">
          <strong>Estado de sincronización</strong>
          <span class="badge ${state.syncStatus === 'synced' ? 'badge--green' : state.syncStatus === 'error' ? 'badge--orange' : 'badge--neutral'}">
            ${state.syncStatus === 'synced' ? 'Sincronizado' : state.syncStatus === 'dirty' ? 'Cambios pendientes' : state.syncStatus === 'syncing' ? 'Sincronizando…' : configured ? 'Listo' : 'Modo local'}
          </span>
        </div>
        <div class="small muted">
          Último cambio en datos: <strong>${escapeHtml(state.data.meta?.lastUpdatedBy || '—')}</strong> · ${formatDateTimeEs(state.data.meta?.lastUpdatedAt)}
        </div>
        <div class="small muted">
          Última sincronización en este móvil: <strong>${formatDateTimeEs(state.lastSyncAt)}</strong>
        </div>
        <div class="row-wrap" style="margin-top: 4px;">
          <button type="button" class="btn btn--primary btn--sm" id="btn-sync-now" ${!configured ? 'disabled' : ''}>🔄 Sincronizar ahora</button>
          <button type="button" class="btn btn--secondary btn--sm" id="btn-force-pull" ${!configured ? 'disabled' : ''}>⬇️ Forzar descarga (Pull)</button>
          <button type="button" class="btn btn--secondary btn--sm" id="btn-force-push" ${!configured ? 'disabled' : ''}>⬆️ Forzar subida (Push)</button>
        </div>
      </section>

      <!-- GitHub Config Form -->
      <section class="card stack">
        <div class="card__header" style="margin-bottom:0;">
          <h2 class="card__title">Conexión con GitHub (Backend Privado)</h2>
        </div>
        <p class="small muted">
          Los credenciales se guardan únicamente en el <code>localStorage</code> de este dispositivo. Nunca se suben al código.
        </p>

        <form id="github-config-form" class="stack-sm">
          <div class="grid-2">
            <label class="field">
              <span class="field__label">Usuario / Owner</span>
              <input class="input" name="owner" value="${escapeHtml(gh.owner)}" placeholder="ej. javier-familia" required />
            </label>
            <label class="field">
              <span class="field__label">Repositorio privado</span>
              <input class="input" name="repo" value="${escapeHtml(gh.repo)}" placeholder="ej. nayade-datos" required />
            </label>
          </div>

          <div class="grid-2">
            <label class="field">
              <span class="field__label">Rama (Branch)</span>
              <input class="input" name="branch" value="${escapeHtml(gh.branch)}" placeholder="main" required />
            </label>
            <label class="field">
              <span class="field__label">Ruta del JSON</span>
              <input class="input" name="path" value="${escapeHtml(gh.path)}" placeholder="data/nayade_data.json" required />
            </label>
          </div>

          <label class="field">
            <span class="field__label">Personal Access Token (PAT)</span>
            <input class="input" type="password" name="token" value="${escapeHtml(gh.token)}" placeholder="github_pat_..." autocomplete="off" required />
            <span class="field__hint">Permiso necesario en Fine-grained PAT: <strong>Contents → Read and write</strong> solo para ese repositorio.</span>
          </label>

          <label class="row small" style="margin-top:4px;">
            <input type="checkbox" name="autoSync" ${gh.autoSync ? 'checked' : ''} />
            <span>Sincronizar automáticamente al guardar cambios</span>
          </label>

          <div class="row-wrap" style="margin-top:6px;">
            <button type="submit" class="btn btn--primary">Guardar conexión</button>
            <button type="button" class="btn btn--secondary" id="btn-test-gh">Probar conexión</button>
            <button type="button" class="btn btn--ghost btn--sm" id="btn-share-setup" ${!configured ? 'disabled' : ''}>🔗 Copiar enlace para el otro móvil</button>
          </div>
          <div id="gh-test-result" class="small"></div>
        </form>
      </section>

      <!-- Child Profile Form -->
      <section class="card stack">
        <div class="card__header" style="margin-bottom:0;">
          <h2 class="card__title">Perfil de ${escapeHtml(profile.name)}</h2>
        </div>

        <form id="profile-form" class="stack-sm">
          <div class="grid-2">
            <label class="field">
              <span class="field__label">Nombre</span>
              <input class="input" name="name" value="${escapeHtml(profile.name)}" required />
            </label>
            <label class="field">
              <span class="field__label">Fecha de nacimiento</span>
              <input class="input" type="date" name="birthDate" value="${escapeHtml(profile.birthDate)}" required />
            </label>
          </div>

          <div class="grid-2">
            <label class="field">
              <span class="field__label">Altura inicial (cm)</span>
              <input class="input" type="number" step="0.1" min="50" max="220" name="initialHeightCm" value="${profile.initialHeightCm}" required />
            </label>
            <label class="field">
              <span class="field__label">Peso inicial (kg)</span>
              <input class="input" type="number" step="0.1" min="10" max="150" name="initialWeightKg" value="${profile.initialWeightKg}" required />
            </label>
          </div>

          <label class="field">
            <span class="field__label">Nivel de actividad física</span>
            <select class="select" name="activityLevel">
              ${ACTIVITY_LEVELS.map(
                (lvl) =>
                  `<option value="${lvl.key}" ${profile.activityLevel === lvl.key ? 'selected' : ''}>${escapeHtml(lvl.label)}</option>`
              ).join('')}
            </select>
          </label>

          <div style="margin-top:6px;">
            <button type="submit" class="btn btn--primary">Guardar perfil</button>
          </div>
        </form>
      </section>

      <!-- Backup & Print -->
      <section class="card stack-sm">
        <h2 class="card__title">Copia de seguridad e impresión</h2>
        <p class="small muted">Exporta todos los datos a un archivo local o imprime el menú mensual en formato limpio.</p>
        <div class="row-wrap">
          <button type="button" class="btn btn--secondary btn--sm" id="btn-export-json">💾 Exportar JSON</button>
          <label class="btn btn--secondary btn--sm" style="cursor:pointer;">
            📂 Importar JSON
            <input type="file" id="input-import-json" accept="application/json" style="display:none;" />
          </label>
          <button type="button" class="btn btn--secondary btn--sm" id="btn-print-menu">🖨️ Imprimir menú mensual</button>
        </div>
      </section>
    </div>
  `;

  // GitHub form submit
  const ghForm = container.querySelector('#github-config-form');
  ghForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(ghForm);
    saveGitHubConfig({
      owner: fd.get('owner'),
      repo: fd.get('repo'),
      branch: fd.get('branch'),
      path: fd.get('path'),
      token: fd.get('token'),
      autoSync: fd.get('autoSync') === 'on'
    });
    actions.toast('Configuración de GitHub guardada en este dispositivo.', 'success');
    actions.refreshHeader();
    actions.rerender();
  });

  // Test connection
  container.querySelector('#btn-test-gh').addEventListener('click', async () => {
    const fd = new FormData(ghForm);
    const tempCfg = saveGitHubConfig({
      owner: fd.get('owner'),
      repo: fd.get('repo'),
      branch: fd.get('branch'),
      path: fd.get('path'),
      token: fd.get('token'),
      autoSync: fd.get('autoSync') === 'on'
    });
    const out = container.querySelector('#gh-test-result');
    if (!isGitHubConfigured(tempCfg)) {
      out.innerHTML = `<span style="color:var(--color-danger);">Completa Owner, Repo, Ruta y Token primero.</span>`;
      return;
    }
    out.textContent = 'Probando conexión con GitHub…';
    try {
      const info = await testGitHubConnection(tempCfg);
      out.innerHTML = `<span style="color:var(--color-green-text);">✅ Conectado a <strong>${escapeHtml(info.repoFullName)}</strong> (${info.isPrivate ? 'privado' : 'público'}). ${info.fileExists ? 'Archivo JSON encontrado.' : 'El archivo aún no existe: pulsa "Forzar subida (Push)" para crearlo.'}</span>`;
      actions.refreshHeader();
    } catch (err) {
      out.innerHTML = `<span style="color:var(--color-danger);">❌ ${escapeHtml(err.message)}</span>`;
    }
  });

  // Share quick setup link (#setup=...)
  container.querySelector('#btn-share-setup')?.addEventListener('click', async () => {
    const cfg = loadGitHubConfig();
    if (!isGitHubConfigured(cfg)) return;
    const encoded = btoa(JSON.stringify(cfg));
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const magicUrl = `${baseUrl}#setup=${encodeURIComponent(encoded)}`;
    try {
      await navigator.clipboard.writeText(magicUrl);
      actions.toast('Enlace privado copiado. Envíaselo al otro móvil (se borrará de la URL al abrirlo).', 'success');
    } catch {
      window.prompt('Copia este enlace privado para el otro móvil:', magicUrl);
    }
  });

  // Sync buttons
  container.querySelector('#btn-sync-now')?.addEventListener('click', () => actions.syncNow());
  container.querySelector('#btn-force-pull')?.addEventListener('click', () => actions.forcePull());
  container.querySelector('#btn-force-push')?.addEventListener('click', () => actions.forcePush());

  // Profile form submit
  const profileForm = container.querySelector('#profile-form');
  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(profileForm);
    await actions.updateData((draft) => {
      draft.profile.name = String(fd.get('name') || 'Nayade').trim();
      draft.profile.birthDate = String(fd.get('birthDate'));
      draft.profile.initialHeightCm = Number(fd.get('initialHeightCm'));
      draft.profile.initialWeightKg = Number(fd.get('initialWeightKg'));
      draft.profile.activityLevel = String(fd.get('activityLevel'));
    });
    actions.toast('Perfil actualizado correctamente.', 'success');
  });

  // Export JSON
  container.querySelector('#btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nayade_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    actions.toast('Copia de seguridad descargada.', 'success');
  });

  // Import JSON
  container.querySelector('#input-import-json').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.profile || !parsed.menus) {
        throw new Error('El archivo no tiene el formato esperado de Nayade Salud.');
      }
      await actions.replaceAllData(parsed);
      actions.toast('Datos importados correctamente.', 'success');
    } catch (err) {
      actions.toast(`Error al importar: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });

  // Print monthly menu
  container.querySelector('#btn-print-menu').addEventListener('click', () => {
    actions.printMonthlyMenu();
  });
}
