/* global console, process, URL */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function parseArgs(argv) {
  const args = {
    url: process.env.STAGING_URL ?? '',
    runs: Number(process.env.LH_RUNS ?? '3'),
    outDir: process.env.LH_OUT_DIR ?? 'lighthouse-results/phase11',
    lighthouseBin: process.env.LIGHTHOUSE_BIN ?? 'lighthouse',
    allowLocalhost: process.env.LH_ALLOW_LOCALHOST === 'true',
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--url=')) {
      args.url = token.slice('--url='.length);
    } else if (token === '--url' && argv[i + 1]) {
      args.url = argv[i + 1];
      i += 1;
    } else if (token.startsWith('--runs=')) {
      args.runs = Number(token.slice('--runs='.length));
    } else if (token === '--runs' && argv[i + 1]) {
      args.runs = Number(argv[i + 1]);
      i += 1;
    } else if (token.startsWith('--out-dir=')) {
      args.outDir = token.slice('--out-dir='.length);
    } else if (token === '--out-dir' && argv[i + 1]) {
      args.outDir = argv[i + 1];
      i += 1;
    } else if (token.startsWith('--bin=')) {
      args.lighthouseBin = token.slice('--bin='.length);
    } else if (token === '--bin' && argv[i + 1]) {
      args.lighthouseBin = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

function median(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(4));
  }
  return Number(sorted[mid].toFixed(4));
}

function extractMetrics(lhr) {
  const cat = (id) =>
    typeof lhr.categories?.[id]?.score === 'number'
      ? Math.round(lhr.categories[id].score * 100)
      : null;
  const num = (id) =>
    typeof lhr.audits?.[id]?.numericValue === 'number'
      ? Number(lhr.audits[id].numericValue.toFixed(4))
      : null;

  return {
    performanceScore: cat('performance'),
    accessibilityScore: cat('accessibility'),
    bestPracticesScore: cat('best-practices'),
    seoScore: cat('seo'),
    fcpMs: num('first-contentful-paint'),
    lcpMs: num('largest-contentful-paint'),
    tbtMs: num('total-blocking-time'),
    cls: num('cumulative-layout-shift'),
    speedIndexMs: num('speed-index'),
    lighthouseVersion: lhr.lighthouseVersion ?? null,
    userAgent: lhr.environment?.hostUserAgent ?? null,
  };
}

function runDeviceMatrix(url, preset, runs, outDir, lighthouseBin, headersFilePath) {
  const records = [];
  for (let i = 1; i <= runs; i += 1) {
    const baseName = `${preset}-run-${i}`;
    const reportPathPrefix = path.join(outDir, baseName);
    const cliArgs = [
      url,
      '--output=json',
      '--output=html',
      `--output-path=${reportPathPrefix}`,
      '--quiet',
      '--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage',
    ];
    if (preset === 'desktop') {
      cliArgs.push('--preset=desktop');
    } else {
      cliArgs.push('--form-factor=mobile', '--screenEmulation.mobile=true');
    }
    if (headersFilePath) {
      cliArgs.push(`--extra-headers=${headersFilePath}`);
    }

    execFileSync(lighthouseBin, cliArgs, { stdio: 'inherit' });

    const jsonPath = `${reportPathPrefix}.report.json`;
    const lhr = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    records.push({
      run: i,
      preset,
      jsonReport: path.basename(jsonPath),
      htmlReport: `${baseName}.report.html`,
      ...extractMetrics(lhr),
    });
  }

  const metricKeys = [
    'performanceScore',
    'accessibilityScore',
    'bestPracticesScore',
    'seoScore',
    'fcpMs',
    'lcpMs',
    'tbtMs',
    'cls',
    'speedIndexMs',
  ];
  const medians = {};
  for (const key of metricKeys) {
    medians[key] = median(records.map((r) => r[key]).filter((v) => typeof v === 'number'));
  }

  return { preset, runs: records, medians };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawUrl = args.url.trim();
  if (!rawUrl) {
    console.error('BLOCKED: Missing STAGING_URL for Lighthouse verification.');
    process.exit(1);
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    console.error(`Invalid STAGING_URL: "${rawUrl}"`);
    process.exit(1);
  }
  const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (
    parsed.protocol !== 'https:' &&
    !(args.allowLocalhost && isLocal && parsed.protocol === 'http:')
  ) {
    console.error(`STAGING_URL must use https:// (got ${parsed.protocol})`);
    process.exit(1);
  }
  if (!Number.isInteger(args.runs) || args.runs < 3) {
    console.error(`LH_RUNS must be an integer >= 3 (received ${args.runs})`);
    process.exit(1);
  }

  const outDir = path.resolve(process.cwd(), args.outDir);
  fs.mkdirSync(outDir, { recursive: true });

  const authToken =
    process.env.CLOUDRUN_ID_TOKEN?.trim() || process.env.STAGING_AUTH_TOKEN?.trim() || '';
  let tempHeaderFile = null;

  try {
    if (authToken) {
      tempHeaderFile = path.join(os.tmpdir(), `lh-headers-${process.pid}.json`);
      fs.writeFileSync(tempHeaderFile, JSON.stringify({ Authorization: `Bearer ${authToken}` }), {
        mode: 0o600,
        encoding: 'utf8',
      });
    }

    const desktop = runDeviceMatrix(
      parsed.toString(),
      'desktop',
      args.runs,
      outDir,
      args.lighthouseBin,
      tempHeaderFile,
    );
    const mobile = runDeviceMatrix(
      parsed.toString(),
      'mobile',
      args.runs,
      outDir,
      args.lighthouseBin,
      tempHeaderFile,
    );

    const summary = {
      timestamp: new Date().toISOString(),
      stagingUrl: parsed.origin + parsed.pathname,
      runsPerPreset: args.runs,
      desktop,
      mobile,
    };

    fs.writeFileSync(
      path.join(outDir, 'lighthouse-summary.json'),
      JSON.stringify(summary, null, 2),
      'utf8',
    );
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    if (tempHeaderFile && fs.existsSync(tempHeaderFile)) {
      fs.rmSync(tempHeaderFile, { force: true });
    }
  }
}

main();
