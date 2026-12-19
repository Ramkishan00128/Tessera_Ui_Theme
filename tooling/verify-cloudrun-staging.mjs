/* global console, process, URL, fetch */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = { url: process.env.STAGING_URL ?? '', out: '', strict: false, allowHttp: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--url=')) {
      args.url = token.slice('--url='.length);
    } else if (token === '--url' && argv[i + 1]) {
      args.url = argv[i + 1];
      i += 1;
    } else if (token.startsWith('--out=')) {
      args.out = token.slice('--out='.length);
    } else if (token === '--out' && argv[i + 1]) {
      args.out = argv[i + 1];
      i += 1;
    } else if (token === '--strict') {
      args.strict = true;
    } else if (token === '--allow-http-localhost') {
      args.allowHttp = true;
    }
  }
  return args;
}

function redactHeaders(headersObj) {
  const out = {};
  const sensitiveKeys = new Set([
    'set-cookie',
    'cookie',
    'authorization',
    'proxy-authorization',
    'www-authenticate',
  ]);
  for (const [key, val] of Object.entries(headersObj)) {
    const lower = key.toLowerCase();
    out[lower] = sensitiveKeys.has(lower) ? '[REDACTED]' : val;
  }
  return out;
}

function sanitizeLocation(raw) {
  if (!raw) return null;
  try {
    const u = new URL(raw, 'https://placeholder.invalid');
    return `${u.origin === 'https://placeholder.invalid' ? '' : u.origin}${u.pathname}`;
  } catch {
    return raw.split('?')[0] ?? raw;
  }
}

async function probeRequest(targetUrl, bearerToken) {
  const reqHeaders = {};
  if (bearerToken) {
    reqHeaders.Authorization = `Bearer ${bearerToken}`;
  }
  const res = await fetch(targetUrl, {
    method: 'GET',
    redirect: 'manual',
    headers: reqHeaders,
  });
  const rawHeaders = Object.fromEntries(res.headers.entries());
  const text = await res.text();
  return {
    status: res.status,
    headers: redactHeaders(rawHeaders),
    locationPath: sanitizeLocation(rawHeaders.location),
    bodyPreview: text.slice(0, 600),
    fullBody: text,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawUrl = args.url.trim();

  if (!rawUrl) {
    const blocked = {
      status: 'BLOCKED',
      reason: 'Missing STAGING_URL (refusing silent fallback to localhost).',
      timestamp: new Date().toISOString(),
    };
    if (args.out) {
      fs.mkdirSync(path.dirname(args.out), { recursive: true });
      fs.writeFileSync(args.out, JSON.stringify(blocked, null, 2), 'utf8');
    }
    console.error(JSON.stringify(blocked, null, 2));
    process.exit(1);
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    console.error(`Invalid staging URL: "${rawUrl}"`);
    process.exit(1);
  }

  const isLocal = parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';
  if (
    parsedUrl.protocol !== 'https:' &&
    !(args.allowHttp && isLocal && parsedUrl.protocol === 'http:')
  ) {
    console.error(`Staging URL must use https:// (received ${parsedUrl.protocol})`);
    process.exit(1);
  }

  const origin = parsedUrl.origin;
  const bearerToken =
    process.env.CLOUDRUN_ID_TOKEN?.trim() || process.env.STAGING_AUTH_TOKEN?.trim() || '';

  const rootProbe = await probeRequest(`${origin}/`, bearerToken);
  const healthProbe = await probeRequest(`${origin}/health.json`, bearerToken);

  let httpRedirectProbe = null;
  if (parsedUrl.protocol === 'https:') {
    try {
      const httpRes = await probeRequest(`http://${parsedUrl.host}/`, '');
      httpRedirectProbe = {
        status: httpRes.status,
        locationPath: httpRes.locationPath,
      };
    } catch (err) {
      httpRedirectProbe = {
        error: err instanceof Error ? err.message : 'HTTP probe failed',
      };
    }
  }

  let assetProbe = null;
  if (rootProbe.status === 200) {
    const assetMatch = rootProbe.fullBody.match(/\/assets\/[^"'\s>]+\.(?:js|css)/);
    if (assetMatch) {
      const assetRes = await probeRequest(`${origin}${assetMatch[0]}`, bearerToken);
      assetProbe = {
        path: assetMatch[0],
        status: assetRes.status,
        cacheControl: assetRes.headers['cache-control'] ?? null,
        contentType: assetRes.headers['content-type'] ?? null,
        xContentTypeOptions: assetRes.headers['x-content-type-options'] ?? null,
      };
    }
  }

  let healthJson = null;
  let healthValid = false;
  if (healthProbe.status === 200) {
    try {
      healthJson = JSON.parse(healthProbe.fullBody);
      healthValid = healthJson?.status === 'ok' && Boolean(healthJson?.service);
    } catch {
      healthValid = false;
    }
  }

  const headerAudit = {
    'content-security-policy': rootProbe.headers['content-security-policy'] ?? null,
    'strict-transport-security': rootProbe.headers['strict-transport-security'] ?? null,
    'x-content-type-options': rootProbe.headers['x-content-type-options'] ?? null,
    'referrer-policy': rootProbe.headers['referrer-policy'] ?? null,
    'permissions-policy': rootProbe.headers['permissions-policy'] ?? null,
    'cache-control-root': rootProbe.headers['cache-control'] ?? null,
    'cache-control-health': healthProbe.headers['cache-control'] ?? null,
    'cache-control-asset': assetProbe?.cacheControl ?? null,
    'access-control-allow-origin': rootProbe.headers['access-control-allow-origin'] ?? null,
  };

  let classification;
  let summaryReason;
  const isAuthGate =
    rootProbe.status === 302 &&
    Boolean(
      rootProbe.locationPath?.includes('cookie_check') ||
      rootProbe.locationPath?.includes('accounts.google.com'),
    );

  if (isAuthGate || rootProbe.status === 401 || rootProbe.status === 403) {
    classification = 'BLOCKED_AUTH';
    summaryReason = `Origin enforced authentication gate (HTTP ${rootProbe.status} -> ${rootProbe.locationPath ?? 'auth'})`;
  } else if (rootProbe.status === 404 || healthProbe.status === 404) {
    classification = 'FAILED_NOT_FOUND';
    summaryReason = `Origin returned 404 (root=${rootProbe.status}, health=${healthProbe.status})`;
  } else if (rootProbe.status === 200 && healthProbe.status === 200 && healthValid) {
    const requiredSecurityHeaders = [
      'content-security-policy',
      'strict-transport-security',
      'x-content-type-options',
      'referrer-policy',
      'permissions-policy',
    ];
    const missingHeaders = requiredSecurityHeaders.filter((h) => !headerAudit[h]);
    classification = missingHeaders.length === 0 ? 'VERIFIED' : 'PARTIALLY_VERIFIED';
    summaryReason =
      missingHeaders.length === 0
        ? 'Live origin, /health.json, and all required HTTP security headers verified.'
        : `Live origin & /health.json returned 200 OK, but missing HTTP headers: ${missingHeaders.join(', ')}`;
  } else {
    classification = 'FAILED';
    summaryReason = `Unexpected response (root=${rootProbe.status}, health=${healthProbe.status})`;
  }

  const report = {
    timestamp: new Date().toISOString(),
    origin,
    authUsed: Boolean(bearerToken),
    classification,
    summaryReason,
    rootProbe: {
      status: rootProbe.status,
      locationPath: rootProbe.locationPath,
      headers: rootProbe.headers,
    },
    healthProbe: {
      status: healthProbe.status,
      validJson: healthValid,
      payload: healthJson,
      headers: healthProbe.headers,
    },
    assetProbe,
    httpRedirectProbe,
    headerAudit,
  };

  if (args.out) {
    fs.mkdirSync(path.dirname(args.out), { recursive: true });
    fs.writeFileSync(args.out, JSON.stringify(report, null, 2), 'utf8');
  }

  console.log(JSON.stringify(report, null, 2));

  if (args.strict && classification !== 'VERIFIED') {
    process.exit(1);
  }
  if (
    !args.strict &&
    (classification === 'BLOCKED_AUTH' ||
      classification === 'FAILED_NOT_FOUND' ||
      classification === 'FAILED')
  ) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
