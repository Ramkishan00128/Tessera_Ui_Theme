/* global console, process */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const PACKAGES_DIR = path.join(ROOT, 'packages');

function parseSemver(version) {
  const m = version.trim().match(/^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) };
}

function satisfiesCaret(actualVersion, range) {
  if (!range.startsWith('^')) return actualVersion === range;
  const actual = parseSemver(actualVersion);
  const target = parseSemver(range.slice(1));
  if (!actual || !target) return false;
  if (target.major > 0) {
    return (
      actual.major === target.major &&
      (actual.minor > target.minor ||
        (actual.minor === target.minor && actual.patch >= target.patch))
    );
  }
  if (target.minor > 0) {
    return actual.major === 0 && actual.minor === target.minor && actual.patch >= target.patch;
  }
  return actual.major === 0 && actual.minor === 0 && actual.patch === target.patch;
}

function readAllPackages() {
  const dirs = fs.readdirSync(PACKAGES_DIR).sort();
  return dirs
    .map((dir) => {
      const pkgPath = path.join(PACKAGES_DIR, dir, 'package.json');
      if (!fs.existsSync(pkgPath)) return null;
      return {
        dir,
        pkgDir: path.join(PACKAGES_DIR, dir),
        pkgPath,
        pkg: JSON.parse(fs.readFileSync(pkgPath, 'utf8')),
      };
    })
    .filter(Boolean);
}

function checkVersions() {
  const packages = readAllPackages();
  const byName = new Map(packages.map((p) => [p.pkg.name, p]));
  const errors = [];

  for (const { pkg, dir } of packages) {
    if (!parseSemver(pkg.version)) {
      errors.push(`${pkg.name} has invalid SemVer version "${pkg.version}"`);
    }
    if (!pkg.publishConfig || pkg.publishConfig.access !== 'public') {
      errors.push(`${pkg.name} missing publishConfig.access="public"`);
    }
    if (!pkg.engines?.node) {
      errors.push(`${pkg.name} missing engines.node`);
    }

    for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
      const deps = pkg[field] ?? {};
      for (const [depName, range] of Object.entries(deps)) {
        if (!depName.startsWith('@tessera-ui/')) continue;
        if (range === '*' || range.startsWith('workspace:')) {
          errors.push(`${pkg.name} (${field}) uses banned range "${range}" for ${depName}`);
          continue;
        }
        const target = byName.get(depName);
        if (!target) {
          errors.push(`${pkg.name} references unknown internal package ${depName}`);
          continue;
        }
        if (!satisfiesCaret(target.pkg.version, range)) {
          errors.push(
            `${pkg.name} requires ${depName}@${range}, but workspace version is ${target.pkg.version}`,
          );
        }
      }
    }

    if (dir === 'core') {
      const coreSrc = fs.readFileSync(path.join(PACKAGES_DIR, 'core/src/index.tsx'), 'utf8');
      const m = coreSrc.match(/TESSERA_VERSION\s*=\s*['"]([^'"]+)['"]/);
      if (!m || m[1] !== pkg.version) {
        errors.push(`TESSERA_VERSION (${m?.[1]}) does not match @tessera-ui/core (${pkg.version})`);
      }
    }
    if (dir === 'cli') {
      const cliSrc = fs.readFileSync(path.join(PACKAGES_DIR, 'cli/src/index.ts'), 'utf8');
      const m = cliSrc.match(/CLI_VERSION\s*=\s*['"]([^'"]+)['"]/);
      if (!m || m[1] !== pkg.version) {
        errors.push(`CLI_VERSION (${m?.[1]}) does not match @tessera-ui/cli (${pkg.version})`);
      }
    }
  }

  console.log(`Checked SemVer compatibility across ${packages.length} packages.`);
  for (const p of packages) {
    const internalDeps = Object.entries(p.pkg.dependencies ?? {})
      .filter(([k]) => k.startsWith('@tessera-ui/'))
      .map(([k, v]) => `${k}@${v}`);
    console.log(
      `  ${p.pkg.name.padEnd(32)} v${p.pkg.version.padEnd(8)} internal=[${internalDeps.join(', ') || 'none'}]`,
    );
  }

  if (errors.length > 0) {
    console.error('\nVersion compatibility errors:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log('All SemVer version compatibility checks passed.');
}

function measureFile(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  const buf = fs.readFileSync(full);
  const gz = zlib.gzipSync(buf, { level: 9 });
  return {
    relPath,
    rawBytes: buf.length,
    gzipBytes: gz.length,
  };
}

function checkBundles() {
  const budgets = [
    { path: 'packages/utils/dist/index.mjs', maxGzip: 3000 },
    { path: 'packages/tokens/dist/index.mjs', maxGzip: 10000 },
    { path: 'packages/themes/dist/index.mjs', maxGzip: 18000 },
    { path: 'packages/icons/dist/index.mjs', maxGzip: 10000 },
    { path: 'packages/hooks/dist/index.mjs', maxGzip: 6000 },
    { path: 'packages/core/dist/index.mjs', maxGzip: 4000 },
    { path: 'packages/primitives/dist/index.mjs', maxGzip: 2500 },
    { path: 'packages/motion/dist/index.mjs', maxGzip: 10000 },
    { path: 'packages/motion/dist/framer.mjs', maxGzip: 3000 },
    { path: 'packages/motion/dist/gsap.mjs', maxGzip: 3000 },
    { path: 'packages/components/dist/badge.mjs', maxGzip: 1500 },
    { path: 'packages/components/dist/button.mjs', maxGzip: 4500 },
    { path: 'packages/components/dist/input.mjs', maxGzip: 3500 },
    { path: 'packages/components/dist/dialog.mjs', maxGzip: 3000 },
    { path: 'packages/components/dist/tabs.mjs', maxGzip: 3000 },
    { path: 'packages/components/dist/form-field.mjs', maxGzip: 3000 },
    { path: 'packages/components/dist/spotlight-card.mjs', maxGzip: 2500 },
    { path: 'packages/components/dist/data-table.mjs', maxGzip: 1500 },
    { path: 'packages/components/dist/charts.mjs', maxGzip: 1500 },
    { path: 'packages/components/dist/signature.mjs', maxGzip: 1500 },
    { path: 'packages/components/dist/rhf.mjs', maxGzip: 1500 },
    { path: 'packages/components/dist/index.mjs', maxGzip: 32000 },
    { path: 'packages/components/dist/styles.css', maxGzip: 22000 },
    { path: 'packages/cli/dist/index.mjs', maxGzip: 12000 },
  ];

  // Also inspect dynamic/shared chunks in packages/components/dist for forbidden bundled deps
  const compDist = path.join(PACKAGES_DIR, 'components/dist');
  const distFiles = fs.existsSync(compDist) ? fs.readdirSync(compDist) : [];
  const errors = [];

  for (const b of budgets) {
    const m = measureFile(b.path);
    if (!m) {
      errors.push(`Missing build output: ${b.path}`);
      continue;
    }
    const status = m.gzipBytes <= b.maxGzip ? 'OK' : 'OVER_BUDGET';
    console.log(
      `  [${status}] ${m.relPath.padEnd(46)} raw=${String(m.rawBytes).padStart(6)} B  gzip=${String(m.gzipBytes).padStart(6)} B  budget=${b.maxGzip} B`,
    );
    if (m.gzipBytes > b.maxGzip) {
      errors.push(`${m.relPath} gzip ${m.gzipBytes} B exceeds budget ${b.maxGzip} B`);
    }
  }

  // Verify no accidental bundling of optional peers into dist
  for (const f of distFiles.filter((name) => name.endsWith('.mjs'))) {
    const content = fs.readFileSync(path.join(compDist, f), 'utf8');
    if (
      content.includes('framer-motion') &&
      !content.includes('import("motion/react")') &&
      !content.includes("import('motion/react')")
    ) {
      errors.push(`Bundled framer-motion detected in packages/components/dist/${f}`);
    }
    if (f === 'index.mjs' && content.includes('react-hook-form')) {
      errors.push('Root components/dist/index.mjs statically references react-hook-form');
    }
  }

  // Log shared chunk sizes across components, motion, and cli
  const sharedChecks = [
    { dir: 'components/dist', prefixes: ['signature-', 'charts-', 'DataTable-', 'interactions-'] },
    { dir: 'motion/dist', prefixes: ['src-'] },
    { dir: 'cli/dist', prefixes: ['src-'] },
  ];
  for (const group of sharedChecks) {
    const d = path.join(PACKAGES_DIR, group.dir);
    if (!fs.existsSync(d)) continue;
    const files = fs.readdirSync(d);
    for (const prefix of group.prefixes) {
      const match = files.find((f) => f.startsWith(prefix) && f.endsWith('.mjs'));
      if (match) {
        const m = measureFile(`packages/${group.dir}/${match}`);
        console.log(
          `  [CHUNK] ${m.relPath.padEnd(46)} raw=${String(m.rawBytes).padStart(6)} B  gzip=${String(m.gzipBytes).padStart(6)} B`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error('\nBundle budget / isolation errors:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log('\nAll bundle size budgets and optional dependency isolation checks passed.');
}

function collectExportTargets(pkg) {
  const targets = new Set();
  const walk = (val) => {
    if (typeof val === 'string') {
      targets.add(val.replace(/^\.\//, ''));
    } else if (val && typeof val === 'object') {
      for (const v of Object.values(val)) walk(v);
    }
  };
  walk(pkg.exports);
  if (typeof pkg.bin === 'string') targets.add(pkg.bin.replace(/^\.\//, ''));
  if (pkg.bin && typeof pkg.bin === 'object') {
    for (const v of Object.values(pkg.bin)) targets.add(String(v).replace(/^\.\//, ''));
  }
  return [...targets];
}

function checkTarballs() {
  const packages = readAllPackages();
  const errors = [];
  const forbiddenPatterns = [
    /^src\//,
    /^tests\//,
    /\.env/,
    /^tsdown\.config/,
    /^tsconfig\.json$/,
    /\.tsbuildinfo$/,
    /node_modules\//,
  ];

  for (const { pkgDir, pkg } of packages) {
    const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: pkgDir,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(raw);
    const info = Array.isArray(parsed) ? parsed[0] : parsed;
    const files = new Set((info.files ?? []).map((f) => f.path));

    if (!files.has('package.json')) errors.push(`${pkg.name} tarball missing package.json`);
    if (!files.has('README.md')) errors.push(`${pkg.name} tarball missing README.md`);
    if (pkg.name === '@tessera-ui/registry' && !files.has('registry/index.json')) {
      errors.push('@tessera-ui/registry tarball missing registry/index.json');
    }

    for (const filePath of files) {
      if (forbiddenPatterns.some((re) => re.test(filePath))) {
        errors.push(`${pkg.name} tarball leaked forbidden file: ${filePath}`);
      }
    }

    for (const target of collectExportTargets(pkg)) {
      if (!files.has(target)) {
        errors.push(`${pkg.name} export/bin target "${target}" missing from tarball`);
      }
    }

    console.log(
      `  ${pkg.name.padEnd(32)} files=${String(files.size).padStart(4)}  packed=${String(info.size).padStart(7)} B  unpacked=${String(info.unpackedSize).padStart(8)} B`,
    );
  }

  if (errors.length > 0) {
    console.error('\nTarball integrity errors:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`\nAll ${packages.length} package tarballs passed integrity inspection.`);
}

const cmd = process.argv[2];
switch (cmd) {
  case 'versions':
    checkVersions();
    break;
  case 'bundles':
    checkBundles();
    break;
  case 'tarballs':
    checkTarballs();
    break;
  case 'release-dry-run': {
    checkVersions();
    console.log('');
    checkBundles();
    console.log('');
    checkTarballs();
    console.log('\nChangeset configuration check:');
    const csConfig = JSON.parse(fs.readFileSync(path.join(ROOT, '.changeset/config.json'), 'utf8'));
    const linkedFlat = new Set((csConfig.linked ?? []).flat());
    const missingFromChangeset = readAllPackages()
      .map((p) => p.pkg.name)
      .filter((name) => !linkedFlat.has(name));
    if (missingFromChangeset.length > 0) {
      console.error(
        `Missing packages in .changeset/config.json linked[]: ${missingFromChangeset.join(', ')}`,
      );
      process.exit(1);
    }
    const pendingChangesets = fs
      .readdirSync(path.join(ROOT, '.changeset'))
      .filter((f) => f.endsWith('.md') && f !== 'README.md');
    console.log(
      `  .changeset/config.json covers all 15 public packages (pending changeset files: ${pendingChangesets.length}).`,
    );
    if (fs.existsSync(path.join(ROOT, '.git'))) {
      execFileSync('npx', ['changeset', 'status'], { cwd: ROOT, stdio: 'inherit' });
    } else {
      console.log(
        '  (Skipping `changeset status` git diff check because .git is not present in this sandbox.)',
      );
    }
    console.log('\nRelease dry-run completed successfully (no packages were published).');
    break;
  }
  default:
    console.error(
      `Usage: node tooling/release-checks.mjs <versions|bundles|tarballs|release-dry-run>`,
    );
    process.exit(1);
}
