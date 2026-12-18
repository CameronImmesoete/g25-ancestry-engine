/**
 * Pure browser + Web Worker + Node ESM streaming genome parser subpath (`./parsers`, `m59-3`).
 *
 * Strictly lazy (0 B eager root First-Load JS), zero runtime dependencies, zero Node builtin or DOM
 * globals, `"sideEffects": false` compatible, and `--disallow-code-generation-from-strings` safe.
 *
 * Supports bounded-memory `AsyncIterable<CallBatch>` streaming across:
 *   - 23andMe (v3 / v4 / v5 TSV)
 *   - AncestryDNA (5-column TSV)
 *   - MyHeritage (4-column CSV)
 *   - FamilyTreeDNA / FTDNA (4-column CSV)
 *   - LivingDNA (4-column TSV)
 *   - Standard VCF (v4.1+, diploid/haploid, phased/unphased, multi-allelic, multi-sample)
 */

import type { ParsedRawGenome, RawGenomeVendor } from './types.js';

/**
 * Pure-TS, non-throwing lossy UTF-8 decoder (RFC 3629) emitting U+FFFD on invalid or
 * truncated byte sequences so Latin-1 comments, binary probes, or truncated EOF never crash.
 */
function decodeUtf8Lossy(bytes: Uint8Array, limit: number = bytes.length): string {
  const end = Math.min(bytes.length, limit);
  const chunks: string[] = [];
  let codes: number[] = [];
  let i = 0;

  const flushCodes = (): void => {
    if (codes.length > 0) {
      chunks.push(String.fromCharCode(...codes));
      codes = [];
    }
  };

  while (i < end) {
    const b0 = bytes[i];
    if (b0 < 0x80) {
      codes.push(b0);
      i++;
    } else if ((b0 & 0xe0) === 0xc0) {
      if (i + 1 < end && (bytes[i + 1] & 0xc0) === 0x80) {
        const cp = ((b0 & 0x1f) << 6) | (bytes[i + 1] & 0x3f);
        codes.push(cp >= 0x80 ? cp : 0xfffd);
        i += 2;
      } else {
        codes.push(0xfffd);
        i++;
      }
    } else if ((b0 & 0xf0) === 0xe0) {
      if (i + 2 < end && (bytes[i + 1] & 0xc0) === 0x80 && (bytes[i + 2] & 0xc0) === 0x80) {
        const cp = ((b0 & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f);
        codes.push(cp >= 0x800 && (cp < 0xd800 || cp > 0xdfff) ? cp : 0xfffd);
        i += 3;
      } else {
        codes.push(0xfffd);
        i++;
      }
    } else if ((b0 & 0xf8) === 0xf0) {
      if (
        i + 3 < end &&
        (bytes[i + 1] & 0xc0) === 0x80 &&
        (bytes[i + 2] & 0xc0) === 0x80 &&
        (bytes[i + 3] & 0xc0) === 0x80
      ) {
        const cp =
          ((b0 & 0x07) << 18) |
          ((bytes[i + 1] & 0x3f) << 12) |
          ((bytes[i + 2] & 0x3f) << 6) |
          (bytes[i + 3] & 0x3f);
        if (cp >= 0x10000 && cp <= 0x10ffff) {
          const off = cp - 0x10000;
          codes.push(0xd800 | (off >> 10), 0xdc00 | (off & 0x3ff));
        } else {
          codes.push(0xfffd);
        }
        i += 4;
      } else {
        codes.push(0xfffd);
        i++;
      }
    } else {
      codes.push(0xfffd);
      i++;
    }
    if (codes.length >= 4096) flushCodes();
  }
  flushCodes();
  return chunks.join('');
}

function findSafeUtf8SliceEnd(bytes: Uint8Array, maxBytes: number): number {
  const end = Math.min(bytes.length, maxBytes);
  if (end === bytes.length || end === 0) return end;
  const checkStart = Math.max(0, end - 3);
  for (let i = end - 1; i >= checkStart; i--) {
    const b = bytes[i];
    if ((b & 0x80) === 0) return end;
    if ((b & 0xc0) !== 0x80) {
      let expectedLen = 1;
      if ((b & 0xe0) === 0xc0) expectedLen = 2;
      else if ((b & 0xf0) === 0xe0) expectedLen = 3;
      else if ((b & 0xf8) === 0xf0) expectedLen = 4;
      return end - i < expectedLen ? i : end;
    }
  }
  return end;
}

function isLikelyBinaryOrCompressed(bytes: Uint8Array): boolean {
  if (bytes.length >= 2) {
    // Gzip (1f 8b) or ZIP (50 4b 03 04) magic
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) return true;
    if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
      return true;
    }
  }
  const probeLen = Math.min(bytes.length, 512);
  for (let i = 0; i < probeLen; i++) {
    if (bytes[i] === 0x00) return true;
  }
  return false;
}

export type GenomeFileFormat =
  | '23andme'
  | 'ancestrydna'
  | 'myheritage'
  | 'ftdna'
  | 'livingdna'
  | 'vcf'
  | 'unknown';

export type GenomeBuildGuess = 'GRCh37' | 'GRCh38' | 'unknown';

export type GenomeChipVersionGuess =
  | '23andme_v3'
  | '23andme_v4'
  | '23andme_v5'
  | 'ancestry_v1'
  | 'ancestry_v2'
  | 'myheritage_csv'
  | 'ftdna_csv'
  | 'livingdna_tsv'
  | 'vcf_v4'
  | 'unknown';

export interface ParsedGenomeCall {
  readonly rsid: string;
  readonly chrom: string;
  readonly pos: number;
  readonly genotype: string;
  readonly isNoCall: boolean;
}

export interface GenomeParseTelemetry {
  readonly format: GenomeFileFormat;
  readonly chipGuess: GenomeChipVersionGuess;
  readonly buildGuess: GenomeBuildGuess;
  readonly totalLines: number;
  readonly parsedCalls: number;
  readonly noCalls: number;
  readonly skippedLines: number;
  readonly malformedLines: number;
  readonly hasYChromosome: boolean;
  readonly hasMtDna: boolean;
  readonly truncated: boolean;
  readonly vcfVersion?: string;
  readonly formatSource?: 'explicit' | 'header' | 'inferred';
}

export interface CallBatch {
  readonly batchIndex: number;
  readonly format: GenomeFileFormat;
  readonly calls: readonly ParsedGenomeCall[];
  readonly telemetry: GenomeParseTelemetry;
}

export interface GenomeFormatSniffResult {
  readonly format: GenomeFileFormat;
  readonly confidence: 'high' | 'medium' | 'low';
  readonly delimiter: '\t' | ',' | 'whitespace';
  readonly vcfVersion: string | null;
  readonly buildGuess: GenomeBuildGuess;
  readonly chipGuess: GenomeChipVersionGuess;
  readonly reason: string;
}

export interface ReadableStreamReaderLike<T> {
  read(): Promise<{ readonly done: boolean; readonly value?: T }>;
  releaseLock?(): void;
}

export interface ReadableStreamLike<T> {
  getReader(): ReadableStreamReaderLike<T>;
}

export type GenomeChunkInput = string | Uint8Array;

export type GenomeTextChunkSource =
  | GenomeChunkInput
  | Iterable<GenomeChunkInput>
  | AsyncIterable<GenomeChunkInput>
  | ReadableStreamLike<GenomeChunkInput>;

export interface AbortSignalLike {
  readonly aborted: boolean;
}

export interface StreamGenomeParseOptions {
  /** Override format detection, or leave `'auto'` to sniff headers and leading data lines. */
  readonly format?: GenomeFileFormat | 'auto';
  /** Number of calls buffered per yielded `CallBatch` (default 4096, clamped 1..65536). */
  readonly batchSize?: number;
  /** Maximum total lines processed before truncating safely (default 1,500,000). */
  readonly maxLines?: number;
  /** Maximum single-line buffer length in UTF-16 code units before discarding as malformed (default 65,536). */
  readonly maxLineLength?: number;
  /** When true, emit no-call rows in `batch.calls` (default false; no-calls are always counted in telemetry). */
  readonly includeNoCalls?: boolean;
  /** Optional allowlist of canonical lowercase rsIDs (`rs123`) emitted in `batch.calls`. */
  readonly rsidFilter?: ReadonlySet<string>;
  /** Optional GRCh37/38 `${chrom}:${pos}` -> `rsid` fallback for VCF rows whose ID column is `.`. */
  readonly coordFallback?: ReadonlyMap<string, string>;
  /** Zero-based sample index for multi-sample VCF files (default 0, column 9). */
  readonly sampleIndex?: number;
  /** Optional AbortSignal-compatible cancellation handle checked between chunks and batches. */
  readonly signal?: AbortSignalLike;
}

export interface CollectParsedRawGenomeOptions extends StreamGenomeParseOptions {
  /** Explicit rsID set to retain in `panelGenotypes` without dynamically loading `./genome.js`. */
  readonly panelRsids?: ReadonlySet<string>;
  /** Additional rsIDs merged alongside default `ALL_PANEL_RSIDS` (parity with `parseRawGenomeText`). */
  readonly extraRsids?: ReadonlySet<string>;
  /** When true, retain every called ACGT rsID without filtering by panel size. */
  readonly retainAllCalls?: boolean;
}

/** Default hard cap matching `MAX_GENOME_LINES` in `src/genome.ts`. */
export const DEFAULT_MAX_STREAM_LINES = 1_500_000 as const;
/** Default number of calls yielded per streaming `CallBatch`. */
export const DEFAULT_STREAM_BATCH_SIZE = 4_096 as const;
/** Default single-line length cap guarding against adversarial no-newline blobs. */
export const DEFAULT_MAX_LINE_LENGTH = 65_536 as const;

const MIN_BATCH_SIZE = 1;
const MAX_BATCH_SIZE = 65_536;
const MAX_SNIFF_CHARS = 32_768;

// Well-established GRCh37 vs GRCh38 coordinate beacons for headerless build inference.
const BUILD_BEACONS: Readonly<Record<string, readonly [hg19: number, hg38: number]>> = Object.freeze({
  rs16969968: [78_882_925, 78_590_583],
  rs17782313: [57_851_097, 60_183_864],
  rs4988235: [136_608_646, 135_851_076],
  rs12913832: [28_365_618, 28_120_472],
  rs1426654: [48_426_484, 48_134_287],
  rs1815739: [66_328_095, 66_560_624],
  rs429358: [45_411_941, 44_908_684],
  rs7412: [45_412_079, 44_908_822],
});

const FORBIDDEN_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

function clampInt(val: number | undefined, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  const n = Math.trunc(val);
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function isAsciiDigits(s: string): boolean {
  if (s.length === 0) return false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 48 || c > 57) return false;
  }
  return true;
}

function isDnaBase(ch: number): boolean {
  return ch === 65 || ch === 67 || ch === 71 || ch === 84; // A, C, G, T
}

function isCalledCode(ch: number): boolean {
  return isDnaBase(ch) || ch === 73 || ch === 68; // A, C, G, T, I, D
}

function isNoCallChar(ch: number): boolean {
  return ch === 45 || ch === 48 || ch === 78 || ch === 63; // '-', '0', 'N', '?'
}

function normalizeChrom(raw: string): string {
  const s = raw.trim().toUpperCase();
  const stripped = s.startsWith('CHR') ? s.slice(3) : s;
  if (stripped === '23') return 'X';
  if (stripped === '24') return 'Y';
  if (stripped === '25') return 'X'; // XY pseudoautosomal
  if (stripped === '26' || stripped === 'M') return 'MT';
  return stripped;
}

function isValidChrom(normChrom: string): boolean {
  if (normChrom === 'X' || normChrom === 'Y' || normChrom === 'MT') return true;
  if (!isAsciiDigits(normChrom)) return false;
  const n = Number(normChrom);
  return Number.isInteger(n) && n >= 1 && n <= 22;
}

function stripWrappingQuotes(token: string): string {
  let s = 0;
  let e = token.length;
  while (s < e) {
    const c = token.charCodeAt(s);
    if (c === 32 || c === 9 || c === 13 || c === 34) s++;
    else break;
  }
  while (e > s) {
    const c = token.charCodeAt(e - 1);
    if (c === 32 || c === 9 || c === 13 || c === 34) e--;
    else break;
  }
  return s === 0 && e === token.length ? token : token.slice(s, e);
}

function canonicalizeRsid(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || FORBIDDEN_KEYS.has(trimmed)) return '';
  if (
    trimmed.length > 2 &&
    (trimmed.charCodeAt(0) === 114 || trimmed.charCodeAt(0) === 82) &&
    (trimmed.charCodeAt(1) === 115 || trimmed.charCodeAt(1) === 83) &&
    isAsciiDigits(trimmed.slice(2))
  ) {
    return `rs${trimmed.slice(2)}`;
  }
  // Preserve vendor-internal IDs (e.g., 23andMe i-prefixed markers or VG markers) cleanly
  if (/^[A-Za-z0-9._:-]{1,64}$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function isHeaderKeyword(token: string): boolean {
  const lo = token.toLowerCase();
  return lo === 'rsid' || lo === 'snp' || lo === 'name' || lo === 'marker' || lo === '#chrom';
}

function splitCsvFields(line: string, maxFields: number): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
      if (out.length >= maxFields) return out;
      continue;
    }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function splitTabularFields(
  line: string,
  preferComma: boolean,
): { readonly fields: readonly string[]; readonly delimiter: '\t' | ',' | 'whitespace' } {
  if (!preferComma && line.includes('\t')) {
    return { fields: line.split('\t').map(stripWrappingQuotes), delimiter: '\t' };
  }
  if (line.includes(',')) {
    return { fields: splitCsvFields(line, 6).map(stripWrappingQuotes), delimiter: ',' };
  }
  if (line.includes('\t')) {
    return { fields: line.split('\t').map(stripWrappingQuotes), delimiter: '\t' };
  }
  return {
    fields: line
      .trim()
      .split(/\s+/)
      .map(stripWrappingQuotes),
    delimiter: 'whitespace',
  };
}

function parseSingleGenotypeToken(
  raw: string,
): { readonly genotype: string; readonly isNoCall: boolean; readonly valid: boolean } {
  const up = raw.trim().toUpperCase();
  if (up.length === 0) return { genotype: '--', isNoCall: true, valid: true };
  if (up.length === 1) {
    const c0 = up.charCodeAt(0);
    if (isNoCallChar(c0)) return { genotype: '--', isNoCall: true, valid: true };
    if (isCalledCode(c0)) return { genotype: up, isNoCall: false, valid: true };
    return { genotype: '', isNoCall: false, valid: false };
  }
  if (up.length === 2) {
    const c0 = up.charCodeAt(0);
    const c1 = up.charCodeAt(1);
    if (isNoCallChar(c0) && isNoCallChar(c1)) return { genotype: '--', isNoCall: true, valid: true };
    if (isCalledCode(c0) && isCalledCode(c1)) return { genotype: up, isNoCall: false, valid: true };
    return { genotype: '', isNoCall: false, valid: false };
  }
  return { genotype: '', isNoCall: false, valid: false };
}

function parseFiveColAlleles(
  a1Raw: string,
  a2Raw: string,
  isHaploidAllowed: boolean,
): { readonly genotype: string; readonly isNoCall: boolean; readonly valid: boolean } {
  const a1 = a1Raw.trim().toUpperCase();
  const a2 = a2Raw.trim().toUpperCase();
  const c1 = a1.length === 1 ? a1.charCodeAt(0) : 0;
  const c2 = a2.length === 1 ? a2.charCodeAt(0) : 0;
  const miss1 = a1.length === 0 || (a1.length === 1 && isNoCallChar(c1));
  const miss2 = a2.length === 0 || (a2.length === 1 && isNoCallChar(c2));

  if (miss1 && miss2) return { genotype: '--', isNoCall: true, valid: true };
  if (miss1 || miss2) {
    if (!isHaploidAllowed) return { genotype: '--', isNoCall: true, valid: true };
    const single = miss1 ? a2 : a1;
    const sc = single.length === 1 ? single.charCodeAt(0) : 0;
    if (single.length === 1 && isCalledCode(sc)) {
      return { genotype: single, isNoCall: false, valid: true };
    }
    return { genotype: '', isNoCall: false, valid: false };
  }
  if (a1.length === 1 && a2.length === 1 && isCalledCode(c1) && isCalledCode(c2)) {
    return { genotype: `${a1}${a2}`, isNoCall: false, valid: true };
  }
  return { genotype: '', isNoCall: false, valid: false };
}

function parseVcfSampleGt(
  ref: string,
  altField: string,
  formatField: string,
  sampleField: string,
): { readonly genotype: string; readonly isNoCall: boolean; readonly valid: boolean } {
  let gtCol = 0;
  if (formatField !== 'GT' && !formatField.startsWith('GT:')) {
    const parts = formatField.split(':');
    gtCol = parts.indexOf('GT');
    if (gtCol < 0) return { genotype: '', isNoCall: false, valid: false };
  }
  let gtRaw = '';
  if (gtCol === 0) {
    const colon = sampleField.indexOf(':');
    gtRaw = colon === -1 ? sampleField : sampleField.slice(0, colon);
  } else {
    gtRaw = sampleField.split(':')[gtCol] ?? '';
  }
  if (!gtRaw || gtRaw === '.' || gtRaw === './.' || gtRaw === '.|.') {
    return { genotype: '--', isNoCall: true, valid: true };
  }

  const alleles = [ref.toUpperCase(), ...altField.toUpperCase().split(',')];
  const sep = gtRaw.indexOf('/') !== -1 ? gtRaw.indexOf('/') : gtRaw.indexOf('|');
  if (sep === -1) {
    if (!isAsciiDigits(gtRaw)) return { genotype: '', isNoCall: false, valid: false };
    const idx = Number(gtRaw);
    if (!Number.isInteger(idx) || idx < 0 || idx >= alleles.length) {
      return { genotype: '', isNoCall: false, valid: false };
    }
    const base = alleles[idx];
    if (base === '.' || base.length === 0) return { genotype: '--', isNoCall: true, valid: true };
    if (base.length === 1 && isDnaBase(base.charCodeAt(0))) {
      return { genotype: base, isNoCall: false, valid: true };
    }
    return { genotype: '--', isNoCall: true, valid: true };
  }

  const p0 = gtRaw.slice(0, sep);
  const p1 = gtRaw.slice(sep + 1);
  if (p0 === '.' || p1 === '.') {
    return { genotype: '--', isNoCall: true, valid: true };
  }
  if (!isAsciiDigits(p0) || !isAsciiDigits(p1)) {
    return { genotype: '', isNoCall: false, valid: false };
  }
  const i0 = Number(p0);
  const i1 = Number(p1);
  if (
    !Number.isInteger(i0) ||
    !Number.isInteger(i1) ||
    i0 < 0 ||
    i1 < 0 ||
    i0 >= alleles.length ||
    i1 >= alleles.length
  ) {
    return { genotype: '', isNoCall: false, valid: false };
  }
  const b0 = alleles[i0];
  const b1 = alleles[i1];
  if (
    b0.length === 1 &&
    b1.length === 1 &&
    isDnaBase(b0.charCodeAt(0)) &&
    isDnaBase(b1.charCodeAt(0))
  ) {
    return { genotype: `${b0}${b1}`, isNoCall: false, valid: true };
  }
  // Multi-base indel / symbolic ALT in VCF counted cleanly as non-SNP no-call
  return { genotype: '--', isNoCall: true, valid: true };
}

function detectBuildFromHeaderLine(lower: string): GenomeBuildGuess {
  if (
    lower.includes('grch38') ||
    lower.includes('hg38') ||
    lower.includes('build 38') ||
    lower.includes('build38') ||
    lower.includes('length=248956422')
  ) {
    return 'GRCh38';
  }
  if (
    lower.includes('grch37') ||
    lower.includes('hg19') ||
    lower.includes('build 37') ||
    lower.includes('build37') ||
    lower.includes('length=249250621')
  ) {
    return 'GRCh37';
  }
  return 'unknown';
}

function detectChipFrom23andMeHeader(lower: string): GenomeChipVersionGuess {
  if (lower.includes('gsa') || lower.includes(' v5') || lower.includes('version 5')) return '23andme_v5';
  if (lower.includes(' v4') || lower.includes('version 4')) return '23andme_v4';
  if (lower.includes(' v3') || lower.includes('version 3') || lower.includes('omniexpress')) return '23andme_v3';
  return 'unknown';
}

function detectBuildFromBeacon(rsid: string, pos: number): GenomeBuildGuess {
  if (!Object.hasOwn(BUILD_BEACONS, rsid)) return 'unknown';
  const [hg19, hg38] = BUILD_BEACONS[rsid];
  if (pos === hg19) return 'GRCh37';
  if (pos === hg38) return 'GRCh38';
  return 'unknown';
}

/**
 * Pure synchronous format, delimiter, VCF-version, chip, and genome-build sniffer over
 * a leading text or UTF-8 byte sample from any supported DTC microarray or VCF file.
 */
export function detectGenomeFormat(sample: GenomeChunkInput): GenomeFormatSniffResult {
  if (sample instanceof Uint8Array && isLikelyBinaryOrCompressed(sample)) {
    return {
      format: 'unknown',
      confidence: 'low',
      delimiter: '\t',
      vcfVersion: null,
      buildGuess: 'unknown',
      chipGuess: 'unknown',
      reason: 'Binary or compressed input detected (decompress before sniffing)',
    };
  }
  const text =
    typeof sample === 'string'
      ? sample.slice(0, MAX_SNIFF_CHARS)
      : decodeUtf8Lossy(sample, findSafeUtf8SliceEnd(sample, MAX_SNIFF_CHARS));

  const clean = text.length > 0 && text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const lines = clean.split(/\r?\n/);

  let format: GenomeFileFormat = 'unknown';
  let confidence: 'high' | 'medium' | 'low' = 'low';
  let delimiter: '\t' | ',' | 'whitespace' = '\t';
  let vcfVersion: string | null = null;
  let buildGuess: GenomeBuildGuess = 'unknown';
  let chipGuess: GenomeChipVersionGuess = 'unknown';
  let reason = 'No recognizable genome header or marker rows detected';

  let sawFiveColTsv = false;
  let sawFourColTsv = false;
  let sawFourColCsv = false;
  let sawCsvHeader = false;
  let sawFiveColHeader = false;
  let sawFourColTsvHeader = false;

  const limit = Math.min(lines.length, 250);
  for (let i = 0; i < limit; i++) {
    const line = lines[i].trim();
    if (line.length === 0) continue;

    if (line.charCodeAt(0) === 35) {
      const lower = line.toLowerCase();
      if (buildGuess === 'unknown') {
        const bg = detectBuildFromHeaderLine(lower);
        if (bg !== 'unknown') buildGuess = bg;
      }
      if (lower.startsWith('##fileformat=vcf')) {
        const m = line.match(/^##fileformat=VCF\s*v?([0-9][0-9A-Za-z._-]*)/i);
        vcfVersion = m ? `v${m[1]}` : 'v4.x';
        format = 'vcf';
        confidence = 'high';
        delimiter = '\t';
        chipGuess = 'vcf_v4';
        reason = `Detected VCF fileformat header (${vcfVersion})`;
      } else if (lower.startsWith('#chrom\tpos\tid\tref\talt')) {
        format = 'vcf';
        confidence = 'high';
        delimiter = '\t';
        chipGuess = 'vcf_v4';
        if (!vcfVersion) vcfVersion = 'v4.x';
        reason = 'Detected canonical VCF #CHROM header row';
      } else if (format === 'unknown') {
        if (lower.includes('23andme')) {
          format = '23andme';
          confidence = 'high';
          delimiter = '\t';
          chipGuess = detectChipFrom23andMeHeader(lower);
          reason = 'Detected 23andMe comment header';
        } else if (lower.includes('ancestrydna')) {
          format = 'ancestrydna';
          confidence = 'high';
          delimiter = '\t';
          chipGuess = lower.includes('v2') || lower.includes('2.0') ? 'ancestry_v2' : 'ancestry_v1';
          reason = 'Detected AncestryDNA comment header';
        } else if (lower.includes('myheritage')) {
          format = 'myheritage';
          confidence = 'high';
          delimiter = ',';
          chipGuess = 'myheritage_csv';
          reason = 'Detected MyHeritage comment header';
        } else if (lower.includes('family tree dna') || lower.includes('familytreedna') || lower.includes('ftdna')) {
          format = 'ftdna';
          confidence = 'high';
          delimiter = ',';
          chipGuess = 'ftdna_csv';
          reason = 'Detected FamilyTreeDNA (FTDNA) comment header';
        } else if (lower.includes('living dna') || lower.includes('livingdna')) {
          format = 'livingdna';
          confidence = 'high';
          delimiter = '\t';
          chipGuess = 'livingdna_tsv';
          reason = 'Detected LivingDNA comment header';
        } else if (lower.includes('rsid') && lower.includes('chromosome') && lower.includes('genotype')) {
          sawFourColTsvHeader = true;
        }
      } else if (format === '23andme' && chipGuess === 'unknown') {
        chipGuess = detectChipFrom23andMeHeader(lower);
      }
      continue;
    }

    const lower = line.toLowerCase();
    if (lower.startsWith('rsid,chromosome,position,result') || lower.startsWith('"rsid","chromosome","position","result"')) {
      sawCsvHeader = true;
      delimiter = ',';
      if (format === 'unknown') {
        // Both MyHeritage and FTDNA share RSID,CHROMOSOME,POSITION,RESULT; quoted uppercase defaults to MyHeritage unless FTDNA header seen.
        const isQuoted = line.startsWith('"RSID"');
        format = isQuoted ? 'myheritage' : 'ftdna';
        confidence = 'medium';
        chipGuess = isQuoted ? 'myheritage_csv' : 'ftdna_csv';
        reason = isQuoted
          ? 'Detected quoted 4-column RSID,CHROMOSOME,POSITION,RESULT CSV header (MyHeritage style)'
          : 'Detected 4-column RSID,CHROMOSOME,POSITION,RESULT CSV header (FTDNA style)';
      }
      continue;
    }
    if (lower.startsWith('rsid\tchromosome\tposition\tallele1\tallele2')) {
      sawFiveColHeader = true;
      delimiter = '\t';
      if (format === 'unknown') {
        format = 'ancestrydna';
        confidence = 'high';
        chipGuess = 'ancestry_v2';
        reason = 'Detected 5-column AncestryDNA TSV header';
      }
      continue;
    }
    if (lower.startsWith('rsid\tchromosome\tposition\tgenotype')) {
      sawFourColTsvHeader = true;
      delimiter = '\t';
      continue;
    }

    // Inspect first data lines for structure and build beacons
    if (format === 'vcf') {
      const cols = line.split('\t');
      if (cols.length >= 10 && isAsciiDigits(cols[1])) {
        if (buildGuess === 'unknown') {
          const rsid = canonicalizeRsid(cols[2].split(';')[0] ?? '');
          buildGuess = detectBuildFromBeacon(rsid, Number(cols[1]));
        }
      }
      continue;
    }

    const split = splitTabularFields(line, format === 'myheritage' || format === 'ftdna' || sawCsvHeader);
    if (split.fields.length >= 4 && isAsciiDigits(split.fields[2])) {
      const rsid = canonicalizeRsid(split.fields[0]);
      if (buildGuess === 'unknown' && rsid) {
        buildGuess = detectBuildFromBeacon(rsid, Number(split.fields[2]));
      }
      if (split.delimiter === ',') sawFourColCsv = true;
      else if (split.fields.length >= 5) sawFiveColTsv = true;
      else sawFourColTsv = true;
    }
  }

  if (format === 'unknown') {
    if (sawFiveColHeader || sawFiveColTsv) {
      format = 'ancestrydna';
      confidence = 'medium';
      delimiter = '\t';
      chipGuess = 'ancestry_v2';
      reason = 'Inferred AncestryDNA from 5-column allele1/allele2 TSV rows';
    } else if (sawCsvHeader || sawFourColCsv) {
      format = 'myheritage';
      confidence = 'medium';
      delimiter = ',';
      chipGuess = 'myheritage_csv';
      reason = 'Inferred MyHeritage/FTDNA 4-column CSV from comma-separated genotype rows';
    } else if (sawFourColTsvHeader || sawFourColTsv) {
      format = '23andme';
      confidence = 'medium';
      delimiter = '\t';
      reason = 'Inferred 23andMe-compatible 4-column TSV from genotype rows';
    }
  }

  return {
    format,
    confidence,
    delimiter,
    vcfVersion,
    buildGuess,
    chipGuess,
    reason,
  };
}

/**
 * Map a granular `./parsers` `GenomeFileFormat` to the legacy `RawGenomeVendor` union
 * used by `src/genome.ts` (`parseRawGenomeText` / `analyzeFullGenome`).
 */
export function mapGenomeFormatToLegacyVendor(format: GenomeFileFormat): RawGenomeVendor {
  switch (format) {
    case '23andme':
      return '23andme';
    case 'ancestrydna':
      return 'ancestrydna';
    case 'myheritage':
    case 'ftdna':
      return 'myheritage_ftdna';
    case 'livingdna':
      return 'generic_tsv';
    case 'vcf':
      return 'wgs_vcf';
    default:
      return 'unknown';
  }
}

function isReadableStreamLike(src: unknown): src is ReadableStreamLike<GenomeChunkInput> {
  return (
    typeof src === 'object' &&
    src !== null &&
    typeof (src as { readonly getReader?: unknown }).getReader === 'function'
  );
}

function isAsyncIterable(src: unknown): src is AsyncIterable<GenomeChunkInput> {
  return (
    typeof src === 'object' &&
    src !== null &&
    typeof (src as { readonly [Symbol.asyncIterator]?: unknown })[Symbol.asyncIterator] === 'function'
  );
}

function isSyncIterable(src: unknown): src is Iterable<GenomeChunkInput> {
  return (
    typeof src === 'object' &&
    src !== null &&
    typeof (src as { readonly [Symbol.iterator]?: unknown })[Symbol.iterator] === 'function'
  );
}

/**
 * Pure-TS streaming UTF-8 chunk decoder that carries incomplete trailing 1-3 byte sequences
 * cleanly across `Uint8Array` chunk boundaries without relying on host globals.
 */
class IncrementalUtf8Decoder {
  private carry: Uint8Array = new Uint8Array(0);

  decode(chunk: Uint8Array): string {
    if (chunk.length === 0) return '';
    let buf: Uint8Array;
    if (this.carry.length > 0) {
      buf = new Uint8Array(this.carry.length + chunk.length);
      buf.set(this.carry, 0);
      buf.set(chunk, this.carry.length);
      this.carry = new Uint8Array(0);
    } else {
      buf = chunk;
    }

    let validEnd = buf.length;
    // Inspect at most the last 3 bytes for an incomplete trailing multi-byte UTF-8 sequence
    const checkStart = Math.max(0, buf.length - 3);
    for (let i = buf.length - 1; i >= checkStart; i--) {
      const b = buf[i];
      if ((b & 0x80) === 0) {
        break; // ASCII byte closes any prior sequence
      }
      if ((b & 0xc0) !== 0x80) {
        // Found a leading byte at index i; determine expected sequence length
        let expectedLen = 1;
        if ((b & 0xe0) === 0xc0) expectedLen = 2;
        else if ((b & 0xf0) === 0xe0) expectedLen = 3;
        else if ((b & 0xf8) === 0xf0) expectedLen = 4;
        if (buf.length - i < expectedLen) {
          this.carry = buf.slice(i);
          validEnd = i;
        }
        break;
      }
    }

    if (validEnd === 0) return '';
    return decodeUtf8Lossy(buf, validEnd);
  }

  flush(): string {
    if (this.carry.length === 0) return '';
    const leftover = this.carry;
    this.carry = new Uint8Array(0);
    return decodeUtf8Lossy(leftover);
  }
}

async function* iterateTextChunks(
  source: GenomeTextChunkSource,
  signal?: AbortSignalLike,
): AsyncGenerator<string, void, undefined> {
  const utf8 = new IncrementalUtf8Decoder();
  const checkAbort = (): void => {
    if (signal?.aborted) {
      throw new Error('Genome stream parsing aborted');
    }
  };

  if (typeof source === 'string') {
    checkAbort();
    if (source.length > 0) yield source;
    return;
  }
  if (source instanceof Uint8Array) {
    checkAbort();
    const s = utf8.decode(source) + utf8.flush();
    if (s.length > 0) yield s;
    return;
  }
  if (isReadableStreamLike(source)) {
    const reader = source.getReader();
    try {
      while (true) {
        checkAbort();
        const step = await reader.read();
        if (step.done) break;
        const val = step.value;
        if (typeof val === 'string') {
          if (val.length > 0) yield val;
        } else if (val instanceof Uint8Array) {
          const decoded = utf8.decode(val);
          if (decoded.length > 0) yield decoded;
        }
      }
      const tail = utf8.flush();
      if (tail.length > 0) yield tail;
    } finally {
      reader.releaseLock?.();
    }
    return;
  }
  if (isAsyncIterable(source)) {
    for await (const val of source) {
      checkAbort();
      if (typeof val === 'string') {
        if (val.length > 0) yield val;
      } else if (val instanceof Uint8Array) {
        const decoded = utf8.decode(val);
        if (decoded.length > 0) yield decoded;
      }
    }
    const tail = utf8.flush();
    if (tail.length > 0) yield tail;
    return;
  }
  if (isSyncIterable(source)) {
    for (const val of source) {
      checkAbort();
      if (typeof val === 'string') {
        if (val.length > 0) yield val;
      } else if (val instanceof Uint8Array) {
        const decoded = utf8.decode(val);
        if (decoded.length > 0) yield decoded;
      }
    }
    const tail = utf8.flush();
    if (tail.length > 0) yield tail;
  }
}

/**
 * True streaming `AsyncIterable<CallBatch>` genome parser with bounded line buffering,
 * automatic format detection, malformed-line tolerance, and structured parse telemetry.
 */
export async function* streamParseGenome(
  source: GenomeTextChunkSource,
  options: StreamGenomeParseOptions = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  const batchSize = clampInt(options.batchSize, DEFAULT_STREAM_BATCH_SIZE, MIN_BATCH_SIZE, MAX_BATCH_SIZE);
  const maxLines = clampInt(options.maxLines, DEFAULT_MAX_STREAM_LINES, 1, 10_000_000);
  const maxLineLength = clampInt(options.maxLineLength, DEFAULT_MAX_LINE_LENGTH, 256, 1_048_576);
  const includeNoCalls = Boolean(options.includeNoCalls);
  const sampleIndex = clampInt(options.sampleIndex, 0, 0, 10_000);
  const rsidFilter = options.rsidFilter;
  const coordFallback = options.coordFallback;
  const signal = options.signal;

  const hasExplicitFormat = Boolean(options.format && options.format !== 'auto');
  let format: GenomeFileFormat =
    hasExplicitFormat && options.format && options.format !== 'auto' ? options.format : 'unknown';
  let formatSource: 'explicit' | 'header' | 'inferred' = hasExplicitFormat ? 'explicit' : 'inferred';
  let chipGuess: GenomeChipVersionGuess =
    format === 'myheritage'
      ? 'myheritage_csv'
      : format === 'ftdna'
        ? 'ftdna_csv'
        : format === 'livingdna'
          ? 'livingdna_tsv'
          : format === 'vcf'
            ? 'vcf_v4'
            : 'unknown';
  let buildGuess: GenomeBuildGuess = 'unknown';
  let vcfVersion: string | undefined;

  let totalLines = 0;
  let parsedCalls = 0;
  let noCalls = 0;
  let skippedLines = 0;
  let malformedLines = 0;
  let hasYChromosome = false;
  let hasMtDna = false;
  let truncated = false;
  let batchIndex = 0;
  let strippedBom = false;

  let pendingCalls: ParsedGenomeCall[] = [];
  let lineCarry = '';
  let oversizedCarry = false;

  const snapshotTelemetry = (): GenomeParseTelemetry => ({
    format,
    chipGuess,
    buildGuess,
    totalLines,
    parsedCalls,
    noCalls,
    skippedLines,
    malformedLines,
    hasYChromosome,
    hasMtDna,
    truncated,
    formatSource,
    ...(vcfVersion ? { vcfVersion } : {}),
  });

  const processLine = (rawLine: string): void => {
    totalLines++;
    let line = rawLine;
    if (line.length > 0 && line.charCodeAt(line.length - 1) === 13) {
      line = line.slice(0, line.length - 1);
    }
    // Strip leading spaces/tabs only; preserve trailing tabs so 5-column AncestryDNA empty allele2 is not collapsed.
    let lead = 0;
    while (lead < line.length && (line.charCodeAt(lead) === 32 || line.charCodeAt(lead) === 9)) {
      lead++;
    }
    if (lead === line.length) {
      skippedLines++;
      return;
    }
    const contentLine = lead > 0 ? line.slice(lead) : line;
    const trimmed = contentLine.trim();
    if (trimmed.length === 0) {
      skippedLines++;
      return;
    }

    if (contentLine.charCodeAt(0) === 35) {
      skippedLines++;
      const lower = trimmed.toLowerCase();
      if (buildGuess === 'unknown') {
        const bg = detectBuildFromHeaderLine(lower);
        if (bg !== 'unknown') buildGuess = bg;
      }
      if (lower.startsWith('##fileformat=vcf')) {
        if (!hasExplicitFormat || format === 'vcf') {
          const m = trimmed.match(/^##fileformat=VCF\s*v?([0-9][0-9A-Za-z._-]*)/i);
          vcfVersion = m ? `v${m[1]}` : 'v4.x';
          if (!hasExplicitFormat) {
            format = 'vcf';
            formatSource = 'header';
          }
          chipGuess = 'vcf_v4';
        }
      } else if (lower.startsWith('#chrom\tpos\tid\tref\talt')) {
        if (!hasExplicitFormat || format === 'vcf') {
          if (!hasExplicitFormat) {
            format = 'vcf';
            formatSource = 'header';
          }
          if (!vcfVersion) vcfVersion = 'v4.x';
          chipGuess = 'vcf_v4';
        }
      } else if (format === 'unknown') {
        if (lower.includes('23andme')) {
          format = '23andme';
          formatSource = 'header';
          chipGuess = detectChipFrom23andMeHeader(lower);
        } else if (lower.includes('ancestrydna')) {
          format = 'ancestrydna';
          formatSource = 'header';
          chipGuess = lower.includes('v2') || lower.includes('2.0') ? 'ancestry_v2' : 'ancestry_v1';
        } else if (lower.includes('myheritage')) {
          format = 'myheritage';
          formatSource = 'header';
          chipGuess = 'myheritage_csv';
        } else if (lower.includes('family tree dna') || lower.includes('familytreedna') || lower.includes('ftdna')) {
          format = 'ftdna';
          formatSource = 'header';
          chipGuess = 'ftdna_csv';
        } else if (lower.includes('living dna') || lower.includes('livingdna')) {
          format = 'livingdna';
          formatSource = 'header';
          chipGuess = 'livingdna_tsv';
        } else if (lower.includes('rsid') && lower.includes('chromosome') && lower.includes('genotype')) {
          format = '23andme';
          formatSource = 'header';
        }
      } else if (format === '23andme' && chipGuess === 'unknown') {
        chipGuess = detectChipFrom23andMeHeader(lower);
      }
      return;
    }

    if (format === 'vcf') {
      const cols = contentLine.split('\t');
      const targetCol = 9 + sampleIndex;
      if (cols.length <= targetCol || !isAsciiDigits(cols[1])) {
        malformedLines++;
        return;
      }
      const chrom = normalizeChrom(cols[0]);
      if (!isValidChrom(chrom)) {
        malformedLines++;
        return;
      }
      const pos = Number(cols[1]);
      if (!Number.isSafeInteger(pos) || pos <= 0) {
        malformedLines++;
        return;
      }
      const gt = parseVcfSampleGt(cols[3], cols[4], cols[8], cols[targetCol]);
      if (!gt.valid) {
        malformedLines++;
        return;
      }

      const idRaw = cols[2].trim();
      let rsid = '';
      let firstExplicitRsid = '';
      let firstLocalId = '';
      let sawExplicitRsid = false;
      if (idRaw.length > 0 && idRaw !== '.') {
        const parts = idRaw.includes(';') ? idRaw.split(';') : [idRaw];
        for (let k = 0; k < parts.length; k++) {
          const cand = canonicalizeRsid(parts[k]);
          if (!cand) continue;
          if (cand.length > 2 && cand.startsWith('rs') && isAsciiDigits(cand.slice(2))) {
            sawExplicitRsid = true;
            if (!firstExplicitRsid) firstExplicitRsid = cand;
            if (rsidFilter && rsidFilter.has(cand)) {
              rsid = cand;
              break;
            }
          } else if (!firstLocalId) {
            firstLocalId = cand;
          }
        }
      }
      if (!rsid) {
        if (sawExplicitRsid) {
          rsid = firstExplicitRsid;
        } else if (coordFallback && coordFallback.size > 0) {
          rsid = coordFallback.get(`${chrom}:${pos}`) ?? firstLocalId;
        } else {
          rsid = firstLocalId;
        }
      }
      if (!rsid) {
        rsid = `${chrom}:${pos}`;
      }

      if (buildGuess === 'unknown') {
        buildGuess = detectBuildFromBeacon(rsid, pos);
      }

      if (gt.isNoCall) {
        noCalls++;
        if (includeNoCalls && (!rsidFilter || rsidFilter.has(rsid))) {
          pendingCalls.push({ rsid, chrom, pos, genotype: '--', isNoCall: true });
        }
      } else {
        parsedCalls++;
        if (chrom === 'Y') hasYChromosome = true;
        else if (chrom === 'MT') hasMtDna = true;
        if (!rsidFilter || rsidFilter.has(rsid)) {
          pendingCalls.push({ rsid, chrom, pos, genotype: gt.genotype, isNoCall: false });
        }
      }
      return;
    }

    const preferComma = format === 'myheritage' || format === 'ftdna';
    const split = splitTabularFields(contentLine, preferComma);
    const fields = split.fields;
    if (fields.length < 4) {
      malformedLines++;
      return;
    }

    if (isHeaderKeyword(fields[0])) {
      skippedLines++;
      if (format === 'unknown') {
        if (split.delimiter === ',') {
          format = trimmed.startsWith('"RSID"') ? 'myheritage' : 'ftdna';
          formatSource = 'header';
          chipGuess = format === 'myheritage' ? 'myheritage_csv' : 'ftdna_csv';
        } else if (fields.length >= 5 && fields[3].toLowerCase().startsWith('allele')) {
          format = 'ancestrydna';
          formatSource = 'header';
          chipGuess = 'ancestry_v2';
        } else {
          format = '23andme';
          formatSource = 'inferred';
        }
      }
      return;
    }

    if (!isAsciiDigits(fields[2])) {
      malformedLines++;
      return;
    }
    const chrom = normalizeChrom(fields[1]);
    if (!isValidChrom(chrom)) {
      malformedLines++;
      return;
    }
    const pos = Number(fields[2]);
    if (!Number.isSafeInteger(pos) || pos < 0) {
      malformedLines++;
      return;
    }
    const rsid = canonicalizeRsid(fields[0]);
    if (!rsid) {
      malformedLines++;
      return;
    }

    const isFiveCol =
      format === 'ancestrydna'
        ? fields.length >= 5
        : format === 'unknown' && split.delimiter !== ',' && fields.length >= 5;
    if (format === 'unknown') {
      if (split.delimiter === ',') {
        format = 'myheritage';
        chipGuess = 'myheritage_csv';
      } else if (isFiveCol) {
        format = 'ancestrydna';
        chipGuess = 'ancestry_v2';
      } else {
        format = '23andme';
      }
    }

    const isHaploidAllowed = chrom === 'Y' || chrom === 'MT' || chrom === 'X';
    const gt = isFiveCol
      ? parseFiveColAlleles(fields[3], fields[4], isHaploidAllowed)
      : parseSingleGenotypeToken(fields[3]);

    if (!gt.valid) {
      malformedLines++;
      return;
    }

    if (buildGuess === 'unknown') {
      buildGuess = detectBuildFromBeacon(rsid, pos);
    }

    if (gt.isNoCall) {
      noCalls++;
      if (includeNoCalls && (!rsidFilter || rsidFilter.has(rsid))) {
        pendingCalls.push({ rsid, chrom, pos, genotype: '--', isNoCall: true });
      }
    } else {
      parsedCalls++;
      if (chrom === 'Y') hasYChromosome = true;
      else if (chrom === 'MT') hasMtDna = true;
      if (!rsidFilter || rsidFilter.has(rsid)) {
        pendingCalls.push({ rsid, chrom, pos, genotype: gt.genotype, isNoCall: false });
      }
    }
  };

  for await (const rawChunk of iterateTextChunks(source, signal)) {
    let chunk = rawChunk;
    if (!strippedBom) {
      strippedBom = true;
      if (chunk.length > 0 && chunk.charCodeAt(0) === 0xfeff) {
        chunk = chunk.slice(1);
      }
    }

    let cursor = 0;
    while (cursor < chunk.length) {
      if (totalLines >= maxLines) {
        truncated = true;
        break;
      }

      const nl = chunk.indexOf('\n', cursor);
      if (nl === -1) {
        const remLen = chunk.length - cursor;
        if (!oversizedCarry) {
          if (lineCarry.length + remLen > maxLineLength) {
            oversizedCarry = true;
            lineCarry = '';
          } else {
            lineCarry += chunk.slice(cursor);
          }
        }
        break;
      }

      const segLen = nl - cursor;
      const segStart = cursor;
      cursor = nl + 1;

      if (oversizedCarry || lineCarry.length + segLen > maxLineLength) {
        totalLines++;
        malformedLines++;
        lineCarry = '';
        oversizedCarry = false;
      } else {
        const seg = chunk.slice(segStart, nl);
        const fullLine = lineCarry.length > 0 ? lineCarry + seg : seg;
        lineCarry = '';
        processLine(fullLine);
      }

      if (pendingCalls.length >= batchSize) {
        if (signal?.aborted) {
          throw new Error('Genome stream parsing aborted');
        }
        const batchCalls = pendingCalls;
        pendingCalls = [];
        yield {
          batchIndex: batchIndex++,
          format,
          calls: batchCalls,
          telemetry: snapshotTelemetry(),
        };
      }
    }

    if (truncated) break;
  }

  // Flush final unterminated line if within line cap
  if (!truncated && (lineCarry.length > 0 || oversizedCarry)) {
    if (totalLines >= maxLines) {
      truncated = true;
    } else if (oversizedCarry) {
      totalLines++;
      malformedLines++;
    } else {
      processLine(lineCarry);
    }
    lineCarry = '';
    oversizedCarry = false;
  }

  const finalTelemetry = snapshotTelemetry();
  if (pendingCalls.length > 0) {
    if (signal?.aborted) {
      throw new Error('Genome stream parsing aborted');
    }
    yield {
      batchIndex: batchIndex++,
      format,
      calls: pendingCalls,
      telemetry: finalTelemetry,
    };
  }
  return finalTelemetry;
}

/** Stream-parse a 23andMe (v3 / v4 / v5) TSV export. */
export function streamParse23andMe(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: '23andme' });
}

/** Stream-parse an AncestryDNA 5-column TSV export. */
export function streamParseAncestryDna(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: 'ancestrydna' });
}

/** Stream-parse a MyHeritage 4-column CSV export. */
export function streamParseMyHeritage(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: 'myheritage' });
}

/** Stream-parse a FamilyTreeDNA (FTDNA) 4-column CSV export. */
export function streamParseFtdna(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: 'ftdna' });
}

/** Stream-parse a LivingDNA 4-column TSV export. */
export function streamParseLivingDna(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: 'livingdna' });
}

/** Stream-parse a standard VCF (v4.1+) file. */
export function streamParseVcf(
  source: GenomeTextChunkSource,
  options: Omit<StreamGenomeParseOptions, 'format'> = {},
): AsyncGenerator<CallBatch, GenomeParseTelemetry, undefined> {
  return streamParseGenome(source, { ...options, format: 'vcf' });
}

function isPureAcgtGenotype(gt: string): boolean {
  if (gt.length !== 1 && gt.length !== 2) return false;
  for (let i = 0; i < gt.length; i++) {
    if (!isDnaBase(gt.charCodeAt(i))) return false;
  }
  return true;
}

/**
 * Consume a streaming genome source into a `ParsedRawGenome` object with full parity
 * against `src/genome.ts` (`parseRawGenomeText`) plus rich `GenomeParseTelemetry`.
 *
 * Dynamically loads `ALL_PANEL_RSIDS` from `./genome.js` only when neither `panelRsids`
 * nor `retainAllCalls` is explicitly provided, preserving a tiny static dependency graph.
 */
export async function collectStreamToParsedRawGenome(
  source: GenomeTextChunkSource,
  options: CollectParsedRawGenomeOptions = {},
): Promise<{ readonly parsed: ParsedRawGenome; readonly telemetry: GenomeParseTelemetry }> {
  let effectiveFilter: ReadonlySet<string> | undefined = options.rsidFilter;
  if (!options.retainAllCalls && !effectiveFilter) {
    if (options.panelRsids) {
      if (options.extraRsids && options.extraRsids.size > 0) {
        const merged = new Set<string>(options.panelRsids);
        for (const r of options.extraRsids) merged.add(r.toLowerCase());
        effectiveFilter = merged;
      } else {
        effectiveFilter = options.panelRsids;
      }
    } else {
      const { ALL_PANEL_RSIDS } = await import('./genome.js');
      if (options.extraRsids && options.extraRsids.size > 0) {
        const merged = new Set<string>(ALL_PANEL_RSIDS);
        for (const r of options.extraRsids) merged.add(r.toLowerCase());
        effectiveFilter = merged;
      } else {
        effectiveFilter = ALL_PANEL_RSIDS;
      }
    }
  }

  const panelMap = new Map<string, string>();
  const gen = streamParseGenome(source, {
    ...options,
    includeNoCalls: false,
    rsidFilter: effectiveFilter,
  });

  let finalTelemetry: GenomeParseTelemetry = {
    format: 'unknown',
    chipGuess: 'unknown',
    buildGuess: 'unknown',
    totalLines: 0,
    parsedCalls: 0,
    noCalls: 0,
    skippedLines: 0,
    malformedLines: 0,
    hasYChromosome: false,
    hasMtDna: false,
    truncated: false,
  };

  while (true) {
    const step = await gen.next();
    if (step.done) {
      finalTelemetry = step.value;
      break;
    }
    const batch = step.value;
    finalTelemetry = batch.telemetry;
    for (let i = 0; i < batch.calls.length; i++) {
      const c = batch.calls[i];
      if (!c.isNoCall && isPureAcgtGenotype(c.genotype)) {
        panelMap.set(c.rsid, c.genotype);
      }
    }
  }

  const panelGenotypes: Record<string, string> = {};
  for (const [rsid, gt] of panelMap.entries()) {
    panelGenotypes[rsid] = gt;
  }

  const parsedSnps = finalTelemetry.parsedCalls + finalTelemetry.noCalls;
  const vendor: RawGenomeVendor =
    parsedSnps === 0
      ? 'unknown'
      : finalTelemetry.format === '23andme' && finalTelemetry.formatSource === 'inferred'
        ? 'generic_tsv'
        : mapGenomeFormatToLegacyVendor(finalTelemetry.format);

  return {
    parsed: {
      vendor,
      totalLines: finalTelemetry.totalLines,
      parsedSnps,
      calledSnps: finalTelemetry.parsedCalls,
      noCallSnps: finalTelemetry.noCalls,
      hasYChromosome: finalTelemetry.hasYChromosome,
      hasMtDna: finalTelemetry.hasMtDna,
      truncated: finalTelemetry.truncated,
      panelGenotypes,
    },
    telemetry: finalTelemetry,
  };
}
