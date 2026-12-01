import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const AUTH_URL = 'https://api.backblazeb2.com/b2api/v4/b2_authorize_account';
const DEFAULT_BUCKET = 'bondsgame-games';
const DEFAULT_PREFIX = 'games/';
const CACHE_CONTROL = 'public, max-age=31536000, immutable';

export function normalizePrefix(value) {
  const trimmed = String(value || '').trim().replace(/^\/+/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

export function encodeB2Path(key) {
  return String(key).split('/').map(encodeURIComponent).join('/');
}

export function contentHash(buffer) {
  return createHash('sha256').update(buffer).digest('hex').slice(0, 12);
}

export function buildKey({ prefix, slug, kind, hash }) {
  return `${normalizePrefix(prefix)}${slug}-${hash}-${kind}.webp`;
}

export function publicUrlFor(publicBase, key) {
  return `${String(publicBase).replace(/\/+$/, '')}/${encodeB2Path(key)}`;
}

export function originOf(value) {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function mediaOriginConfigured(url, env = process.env) {
  const origin = originOf(url);
  if (!origin) return false;
  return String(env.BLOG_MEDIA_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .some((value) => originOf(value) === origin);
}

export async function loadEnvFile(file = '.env.local') {
  if (!existsSync(file)) return {};
  const env = {};
  for (const line of (await readFile(file, 'utf8')).split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
  }
  return env;
}

export async function loadB2Config(overrides = {}) {
  const merged = { ...(await loadEnvFile()), ...process.env, ...overrides };
  if (!merged.B2_KEY_ID || !merged.B2_APPLICATION_KEY) return null;
  return {
    keyId: merged.B2_KEY_ID,
    applicationKey: merged.B2_APPLICATION_KEY,
    bucket: (merged.B2_BUCKET || DEFAULT_BUCKET).trim(),
    bucketId: merged.B2_BUCKET_ID?.trim() || null,
    prefix: normalizePrefix(merged.B2_PREFIX || DEFAULT_PREFIX),
    publicBase: merged.B2_PUBLIC_BASE_URL?.trim().replace(/\/+$/, '') || null,
  };
}

async function readError(res) {
  const text = await res.text().catch(() => '');
  try {
    const data = JSON.parse(text);
    return `${res.status} ${data.code || ''} ${data.message || text}`.trim();
  } catch {
    return `${res.status} ${text}`.trim();
  }
}

async function callApi(auth, name, body) {
  let last = '';
  for (const version of ['v4', 'v3']) {
    const res = await fetch(`${auth.apiUrl}/b2api/${version}/${name}`, {
      method: 'POST',
      headers: { Authorization: auth.token, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    last = await readError(res);
    if (!(res.status === 404 || res.status === 405 || /unsupported|version/i.test(last))) break;
  }
  throw new Error(`B2 ${name} failed: ${last}`);
}

export async function authorizeB2(config) {
  const basic = Buffer.from(`${config.keyId}:${config.applicationKey}`).toString('base64');
  const res = await fetch(AUTH_URL, { headers: { Authorization: `Basic ${basic}` } });
  if (!res.ok) throw new Error(`B2 authorize failed: ${await readError(res)}`);

  const data = await res.json();
  const storage = data.apiInfo?.storageApi || data.storageApi;
  if (!storage?.apiUrl) throw new Error('B2 authorize response is missing storage API details.');

  const allowed = storage.allowed || data.allowed || {};
  const buckets = Array.isArray(allowed.buckets) ? allowed.buckets : [];
  const named = buckets.filter((bucket) => bucket.name);
  if (named.length === 1 && named[0].name !== config.bucket) {
    throw new Error(`B2 key is restricted to bucket "${named[0].name}", not "${config.bucket}".`);
  }

  const auth = {
    token: data.authorizationToken,
    apiUrl: storage.apiUrl,
    bucket: config.bucket,
    bucketId: config.bucketId || buckets.find((bucket) => bucket.name === config.bucket)?.id || null,
    namePrefix: allowed.namePrefix || null,
    downloadUrl: storage.downloadUrl || null,
    s3ApiUrl: storage.s3ApiUrl || null,
    publicBase:
      config.publicBase ||
      (storage.downloadUrl
        ? `${storage.downloadUrl.replace(/\/+$/, '')}/file/${encodeURIComponent(config.bucket)}`
        : null),
  };

  if (!auth.bucketId && buckets.length === 1) auth.bucketId = buckets[0].id;
  if (!auth.bucketId) {
    const listed = await callApi(auth, 'b2_list_buckets', { accountId: data.accountId });
    const match = (listed.buckets || []).find((bucket) => bucket.bucketName === config.bucket);
    if (!match) throw new Error(`B2 bucket "${config.bucket}" not found, or the key cannot list buckets.`);
    auth.bucketId = match.bucketId;
  }
  if (!auth.publicBase) {
    throw new Error('Set B2_PUBLIC_BASE_URL to the bucket public URL (for example https://f005.backblazeb2.com/file/bondsgame-games).');
  }
  return auth;
}

export function createUploader(auth) {
  let cached = null;

  return async function upload(key, body, options = {}) {
    if (auth.namePrefix && !key.startsWith(auth.namePrefix)) {
      throw new Error(`B2 key is restricted to prefix "${auth.namePrefix}", refusing "${key}".`);
    }
    const contentType = options.contentType || 'image/webp';
    const cacheControl = options.cacheControl || CACHE_CONTROL;
    const retries = options.retries ?? 3;
    const sha1 = createHash('sha1').update(body).digest('hex');
    let last = '';

    for (let attempt = 1; attempt <= retries; attempt += 1) {
      if (!cached) {
        const data = await callApi(auth, 'b2_get_upload_url', { bucketId: auth.bucketId });
        cached = { url: data.uploadUrl, token: data.authorizationToken };
      }
      const res = await fetch(cached.url, {
        method: 'POST',
        headers: {
          Authorization: cached.token,
          'X-Bz-File-Name': encodeB2Path(key),
          'Content-Type': contentType,
          'Content-Length': String(body.length),
          'X-Bz-Content-Sha1': sha1,
          'X-Bz-Info-b2-cache-control': encodeURIComponent(cacheControl),
        },
        body,
      });
      if (res.ok) {
        const data = await res.json();
        return { key, url: publicUrlFor(auth.publicBase, key), fileId: data.fileId };
      }
      last = await readError(res);
      cached = null;
      if (res.status >= 500 && attempt < retries) continue;
      throw new Error(`B2 upload ${key} failed: ${last}`);
    }
    throw new Error(`B2 upload ${key} failed after ${retries} attempts: ${last}`);
  };
}

export async function verifyPublicUrl(url, timeoutMs = 15000) {
  const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) {
    throw new Error(
      `Public URL check failed (${res.status}) for ${url}. Is the B2 bucket public?`,
    );
  }
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) {
    throw new Error(`Public URL ${url} returned "${contentType}", expected an image.`);
  }
  return {
    status: res.status,
    contentType,
    cacheControl: res.headers.get('cache-control') || '',
  };
}
