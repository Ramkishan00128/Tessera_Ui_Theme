export interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: Array<string | number>;
  raw: string;
}

const SEMVER_PARSE_RE =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

export function parseSemver(version: string): ParsedSemver {
  const match = SEMVER_PARSE_RE.exec(version.trim());
  if (!match) {
    throw new Error(`Invalid semver "${version}"`);
  }
  const prereleaseRaw = match[4];
  const prerelease = prereleaseRaw
    ? prereleaseRaw.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part))
    : [];
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease,
    raw: `${match[1]}.${match[2]}.${match[3]}${prereleaseRaw ? `-${prereleaseRaw}` : ''}`,
  };
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;

  if (pa.prerelease.length === 0 && pb.prerelease.length === 0) return 0;
  if (pa.prerelease.length === 0) return 1;
  if (pb.prerelease.length === 0) return -1;

  const len = Math.max(pa.prerelease.length, pb.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    const ai = pa.prerelease[i];
    const bi = pb.prerelease[i];
    if (ai === undefined) return -1;
    if (bi === undefined) return 1;
    if (ai === bi) continue;
    const aNum = typeof ai === 'number';
    const bNum = typeof bi === 'number';
    if (aNum && !bNum) return -1;
    if (!aNum && bNum) return 1;
    if (aNum && bNum) return (ai as number) - (bi as number);
    return String(ai).localeCompare(String(bi));
  }
  return 0;
}

function matchesComparator(version: string, comparator: string): boolean {
  const trimmed = comparator.trim();
  if (!trimmed || trimmed === '*' || trimmed === 'latest') {
    return true;
  }

  const parsed = parseSemver(version);

  if (trimmed.startsWith('^')) {
    const base = parseSemver(trimmed.slice(1));
    if (compareSemver(parsed.raw, base.raw) < 0) return false;
    if (base.major > 0) {
      return parsed.major === base.major;
    }
    if (base.minor > 0) {
      return parsed.major === 0 && parsed.minor === base.minor;
    }
    return parsed.major === 0 && parsed.minor === 0 && parsed.patch === base.patch;
  }

  if (trimmed.startsWith('~')) {
    const base = parseSemver(trimmed.slice(1));
    if (compareSemver(parsed.raw, base.raw) < 0) return false;
    return parsed.major === base.major && parsed.minor === base.minor;
  }

  const opMatch = /^(>=|<=|>|<|=)?\s*(.+)$/.exec(trimmed);
  if (!opMatch) return false;
  const op = opMatch[1] ?? '=';
  const target = parseSemver(opMatch[2]!).raw;
  const cmp = compareSemver(parsed.raw, target);

  switch (op) {
    case '>=':
      return cmp >= 0;
    case '<=':
      return cmp <= 0;
    case '>':
      return cmp > 0;
    case '<':
      return cmp < 0;
    case '=':
    default:
      return cmp === 0;
  }
}

export function satisfiesSemver(version: string, range: string): boolean {
  const cleanRange = range.trim();
  if (!cleanRange || cleanRange === '*' || cleanRange === 'latest') {
    return true;
  }
  // Support OR disjunctions (`a || b`) and space-separated AND comparators (`>=1.0.0 <2.0.0`)
  const clauses = cleanRange.split('||').map((c) => c.trim());
  return clauses.some((clause) => {
    const tokens = clause.split(/\s+/).filter(Boolean);
    return tokens.every((token) => matchesComparator(version, token));
  });
}

export function pickBestMatchingVersion(
  availableVersions: string[],
  range?: string,
  includePrerelease = false,
): string | null {
  const sortedDesc = [...availableVersions].sort((a, b) => compareSemver(b, a));
  for (const candidate of sortedDesc) {
    const parsed = parseSemver(candidate);
    if (!includePrerelease && parsed.prerelease.length > 0 && !range?.includes('-')) {
      // Only select prerelease if explicitly requested or no stable exists
      continue;
    }
    if (!range || satisfiesSemver(candidate, range)) {
      return candidate;
    }
  }
  // Fallback: allow prerelease if explicitly matched by range or requested
  if (includePrerelease || range?.includes('-')) {
    for (const candidate of sortedDesc) {
      if (!range || satisfiesSemver(candidate, range)) {
        return candidate;
      }
    }
  }
  return null;
}

export function parseItemSpecifier(spec: string): { id: string; range?: string } {
  const trimmed = spec.trim();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex > 0) {
    return {
      id: trimmed.slice(0, atIndex),
      range: trimmed.slice(atIndex + 1),
    };
  }
  return { id: trimmed };
}
