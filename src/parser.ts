import { G25_DIMENSIONS, type G25Vector, type ParseError, type ParsedSample, type ParseResult } from './types.js';

const NUMBER_RE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const NON_FINITE_RE = /^[+-]?(?:inf(?:inity)?|nan)$/i;

/**
 * Scaled G25 vectors almost always have Euclidean L2 norm between ~0.16 and ~0.65,
 * whereas unscaled G25 vectors sit near ~0.015 to ~0.07.
 */
export const SCALED_NORM_MIN_THRESHOLD = 0.11;
export const MAX_G25_COORD_ABS = 1e6;
export const MAX_RAW_CHARS = 512_000;
export const MAX_PARSED_SAMPLES = 500;
export const MAX_LINES = 1000;

export function vectorNorm(coords: readonly number[]): number {
  let maxAbs = 0;
  for (let i = 0; i < coords.length; i++) {
    const a = Math.abs(coords[i]);
    if (!Number.isFinite(a)) return Number.isNaN(coords[i]) ? Number.NaN : Number.POSITIVE_INFINITY;
    if (a > maxAbs) maxAbs = a;
  }
  if (maxAbs === 0) return 0;
  let sumSq = 0;
  if (maxAbs > 1e150 || maxAbs < 1e-150) {
    const inv = 1 / maxAbs;
    for (let i = 0; i < coords.length; i++) {
      const scaled = coords[i] * inv;
      sumSq += scaled * scaled;
    }
    return maxAbs * Math.sqrt(sumSq);
  }
  for (let i = 0; i < coords.length; i++) {
    sumSq += coords[i] * coords[i];
  }
  return Math.sqrt(sumSq);
}

function parseToken(raw: string): number | null {
  if (NUMBER_RE.test(raw)) return Number(raw);
  if (NON_FINITE_RE.test(raw)) return Number.NaN;
  return null;
}

function cleanCell(raw: string): string {
  const trimmed = raw.trim();
  let start = 0;
  let end = trimmed.length;
  while (start < end && (trimmed.charCodeAt(start) === 34 || trimmed.charCodeAt(start) === 39)) {
    start += 1;
  }
  while (end > start && (trimmed.charCodeAt(end - 1) === 34 || trimmed.charCodeAt(end - 1) === 39)) {
    end -= 1;
  }
  return trimmed.slice(start, end).trim();
}

function normalizeDecimalComma(cell: string): string {
  return cell.includes('.') ? cell : cell.replace(/(\d),(?=\d)/g, '$1.');
}

/**
 * Parse one or more G25 coordinate lines (`Name,PC1,...,PC25` or `Group:ID,PC1,...,PC25`).
 * Accepts comma, semicolon, tab, or whitespace separation and European decimal commas
 * when semicolon/tab delimiters are used.
 */
export function parseG25Coordinates(rawInput: string): ParseResult {
  const samples: ParsedSample[] = [];
  const errors: ParseError[] = [];
  let unscaledWarning = false;

  const bounded = rawInput.length > MAX_RAW_CHARS ? rawInput.slice(0, MAX_RAW_CHARS) : rawInput;
  const lines = bounded.split(/\r\n|[\n\r\u2028\u2029]/, MAX_LINES);

  for (let idx = 0; idx < lines.length; idx++) {
    if (samples.length >= MAX_PARSED_SAMPLES) break;

    const lineNo = idx + 1;
    const line = lines[idx]
      .replace(/[\ufeff\u200b-\u200d\u2060]/g, '')
      .replace(/\u2212/g, '-')
      .trim();

    if (!line || line.startsWith('#')) continue;

    let label = '';
    let coordTokens: string[] = [];
    let coordNums: (number | null)[] = [];

    if (/[;\t]/.test(line)) {
      const tokens = line.split(/[;\t]/).map(cleanCell).filter(Boolean);
      if (tokens.length === 0) continue;

      if (tokens.length === G25_DIMENSIONS) {
        const allNormalized = tokens.map(normalizeDecimalComma);
        const allNums = allNormalized.map(parseToken);
        if (allNums.every(v => v !== null)) {
          label = `Target_${lineNo}`;
          coordTokens = allNormalized;
          coordNums = allNums;
        } else {
          label = tokens[0];
          coordTokens = tokens.slice(1).map(normalizeDecimalComma);
          coordNums = coordTokens.map(parseToken);
        }
      } else {
        label = tokens[0];
        coordTokens = tokens.slice(1).map(normalizeDecimalComma);
        coordNums = coordTokens.map(parseToken);
      }

      if (coordNums.length === 0 || coordNums.every(v => v === null)) {
        errors.push({ line: lineNo, code: 'wrong_dimension', count: 0 });
        continue;
      }

      const badIdx = coordNums.findIndex(v => v === null);
      if (badIdx >= 0) {
        errors.push({
          line: lineNo,
          code: 'invalid_number',
          token: coordTokens[badIdx].slice(0, 28),
        });
        continue;
      }
    } else if (line.includes(',')) {
      const tokens = line.split(',').map(cleanCell).filter(Boolean);
      if (tokens.length === 0) continue;

      const numericFlags = tokens.map(parseToken);
      if (tokens.length === G25_DIMENSIONS && numericFlags.every(v => v !== null)) {
        label = `Target_${lineNo}`;
        coordTokens = tokens;
        coordNums = numericFlags;
      } else {
        label = tokens[0];
        coordTokens = tokens.slice(1);
        coordNums = numericFlags.slice(1);
      }

      if (coordNums.length === 0 || coordNums.every(v => v === null)) {
        errors.push({ line: lineNo, code: 'wrong_dimension', count: 0 });
        continue;
      }

      const badIdx = coordNums.findIndex(v => v === null);
      if (badIdx >= 0) {
        errors.push({
          line: lineNo,
          code: 'invalid_number',
          token: coordTokens[badIdx].slice(0, 28),
        });
        continue;
      }
    } else {
      const tokens = line.split(/\s+/).map(cleanCell).filter(Boolean);
      if (tokens.length === 0) continue;

      const numericFlags = tokens.map(parseToken);
      let suffixStart = tokens.length;
      while (suffixStart > 0 && numericFlags[suffixStart - 1] !== null) {
        suffixStart -= 1;
      }
      const suffixLen = tokens.length - suffixStart;

      if (suffixLen === G25_DIMENSIONS) {
        label = tokens.slice(0, suffixStart).join(' ').trim() || `Target_${lineNo}`;
        coordTokens = tokens.slice(suffixStart);
        coordNums = numericFlags.slice(suffixStart);
      } else if (suffixStart === 0 && tokens.length === G25_DIMENSIONS + 1) {
        label = tokens[0];
        coordTokens = tokens.slice(1);
        coordNums = numericFlags.slice(1);
      } else {
        if (tokens.length === G25_DIMENSIONS + 1) {
          const tailFlags = numericFlags.slice(1);
          const validCount = tailFlags.filter(v => v !== null).length;
          if (validCount >= G25_DIMENSIONS - 3) {
            const badIdx = tailFlags.findIndex(v => v === null);
            if (badIdx >= 0) {
              errors.push({
                line: lineNo,
                code: 'invalid_number',
                token: tokens[badIdx + 1].slice(0, 28),
              });
              continue;
            }
          }
        }
        errors.push({ line: lineNo, code: 'wrong_dimension', count: suffixLen });
        continue;
      }
    }

    const nums = coordNums as number[];
    if (nums.length !== G25_DIMENSIONS) {
      errors.push({ line: lineNo, code: 'wrong_dimension', count: nums.length });
      continue;
    }

    if (!nums.every(v => Number.isFinite(v) && Math.abs(v) <= MAX_G25_COORD_ABS)) {
      errors.push({ line: lineNo, code: 'non_finite' });
      continue;
    }

    const cleanLabel = label.trim() || `Target_${lineNo}`;
    const colonIdx = cleanLabel.indexOf(':');
    const group = (colonIdx > 0 ? cleanLabel.slice(0, colonIdx) : cleanLabel).trim() || cleanLabel;
    const coords = nums as unknown as G25Vector;
    const norm = vectorNorm(coords);
    const looksUnscaled = norm < SCALED_NORM_MIN_THRESHOLD;
    if (looksUnscaled) unscaledWarning = true;

    samples.push({ label: cleanLabel, group, coords, norm, looksUnscaled });
  }

  if (samples.length === 0 && errors.length === 0) {
    errors.push({ line: 1, code: 'empty' });
  }

  return { samples, errors, unscaledWarning };
}

/** Average multiple G25 vectors component-wise into a single target centroid. */
export function averageVectors(vectors: readonly G25Vector[]): G25Vector {
  if (vectors.length === 0) {
    throw new Error('Cannot average an empty list of G25 vectors.');
  }
  const out = new Array<number>(G25_DIMENSIONS).fill(0);
  const inv = 1 / vectors.length;
  for (let i = 0; i < vectors.length; i++) {
    const v = vectors[i];
    for (let k = 0; k < G25_DIMENSIONS; k++) {
      out[k] += v[k] * inv;
    }
  }
  return out as unknown as G25Vector;
}

/** Serialize one sample back to standard Global25 CSV format (neutralizing spreadsheet formula prefixes). */
export function formatG25Line(label: string, coords: readonly number[], decimals = 6): string {
  const cleaned = label.replace(/[\r\n,]+/g, '_').trim() || 'Sample';
  const safeLabel = /^[=+\-@\t\r]/.test(cleaned) ? `_${cleaned}` : cleaned;
  return `${safeLabel},${coords.map(v => v.toFixed(decimals)).join(',')}`;
}

/** Accent-folded lowercase normalizer for diacritic-tolerant search across European site names. */
export function foldSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/_/g, ' ');
}
