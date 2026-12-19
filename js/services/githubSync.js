const GITHUB_API_BASE = 'https://api.github.com';

/**
 * UTF-8 safe Base64 encoding (handles Spanish accents, ñ and emojis).
 */
function encodeUtf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * UTF-8 safe Base64 decoding.
 */
function decodeBase64ToUtf8(base64) {
  const clean = base64.replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function buildHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
}

function buildContentUrl(config) {
  const encodedPath = config.path
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `${GITHUB_API_BASE}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${encodedPath}`;
}

/**
 * Tests access to the private repository and checks if the JSON file already exists.
 */
export async function testGitHubConnection(config) {
  const repoUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`;
  const repoRes = await fetch(repoUrl, {
    method: 'GET',
    headers: buildHeaders(config.token)
  });

  if (repoRes.status === 401) {
    throw new Error('Token (PAT) inválido o caducado. Revísalo en GitHub.');
  }
  if (repoRes.status === 404) {
    throw new Error('Repositorio no encontrado o sin permisos de acceso.');
  }
  if (!repoRes.ok) {
    throw new Error(`Error al conectar con GitHub (${repoRes.status}).`);
  }

  const repoInfo = await repoRes.json();

  // Check if target file exists
  const fileUrl = `${buildContentUrl(config)}?ref=${encodeURIComponent(config.branch)}`;
  const fileRes = await fetch(fileUrl, {
    method: 'GET',
    headers: buildHeaders(config.token)
  });

  return {
    repoFullName: repoInfo.full_name,
    isPrivate: Boolean(repoInfo.private),
    fileExists: fileRes.status === 200
  };
}

/**
 * Fetches JSON data + current SHA from GitHub.
 */
export async function pullDataFromGitHub(config) {
  const url = `${buildContentUrl(config)}?ref=${encodeURIComponent(config.branch)}&_t=${Date.now()}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(config.token),
    cache: 'no-store'
  });

  if (res.status === 404) {
    return { notFound: true, data: null, sha: null };
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error('Sin autorización en GitHub. Verifica el Personal Access Token.');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error al descargar datos (${res.status}).`);
  }

  const payload = await res.json();
  const decodedText = decodeBase64ToUtf8(payload.content || '');
  const data = JSON.parse(decodedText);

  return {
    notFound: false,
    data,
    sha: payload.sha
  };
}

/**
 * Uploads JSON data to GitHub using the current file SHA (or creates the file if sha is null).
 */
export async function pushDataToGitHub(config, data, sha, authorName = 'Familia') {
  const url = buildContentUrl(config);
  const jsonString = JSON.stringify(data, null, 2);

  const body = {
    message: `chore(nayade): actualización por ${authorName}`,
    content: encodeUtf8ToBase64(jsonString),
    branch: config.branch
  };

  if (sha) {
    body.sha = sha;
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers: buildHeaders(config.token),
    body: JSON.stringify(body)
  });

  if (res.status === 409 || res.status === 422) {
    const conflictErr = new Error(
      'Conflicto de versión: el otro padre guardó cambios más recientes. Descarga (Pull) primero o fuerza la subida.'
    );
    conflictErr.code = 'CONFLICT';
    throw conflictErr;
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error('Token sin permisos de escritura (necesita Contents: Read & Write).');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error al guardar en GitHub (${res.status}).`);
  }

  const result = await res.json();
  return {
    sha: result.content?.sha || sha
  };
}
