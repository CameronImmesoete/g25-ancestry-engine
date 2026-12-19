/** Pure streaming genome parser subpath (`./parsers`). */

import type { ParsedRawGenome, RawGenomeVendor } from './types.js';

interface HostTextDecoderLike {
  decode(input?: Uint8Array, options?: { readonly stream?: boolean }): string;
}

interface HostTextDecoderCtor {
  new (label?: string, options?: { readonly fatal?: boolean; readonly ignoreBOM?: boolean }): HostTextDecoderLike;
}

function createHostUtf8Decoder(): HostTextDecoderLike | null {
  const g = globalThis as { readonly TextDecoder?: HostTextDecoderCtor };
  if (typeof g.TextDecoder !== 'function') return null;
  try {
    return new g.TextDecoder('utf-8', { fatal: false, ignoreBOM: true });
  } catch {
    return null;
  }
}

function toUint8View(val: unknown): Uint8Array | null {
  if (val instanceof Uint8Array) return val;
  if (val instanceof ArrayBuffer) return new Uint8Array(val);
  if (ArrayBuffer.isView(val)) {
    return new Uint8Array(val.buffer, val.byteOffset, val.byteLength);
  }
  return null;
}

function decodeUtf8Lossy(bytes: Uint8Array, limit: number = bytes.length): string {
  const end = Math.min(bytes.length, limit), chunks: string[] = [];
  let codes: number[] = [], i = 0;
  const flush = (): void => { if (codes.length) { chunks.push(String.fromCharCode(...codes)); codes = []; } };
  while (i < end) {
    const b0 = bytes[i];
    if (b0 < 0x80) { codes.push(b0); i++; }
    else if ((b0 & 0xe0) === 0xc0 && i + 1 < end && (bytes[i + 1] & 0xc0) === 0x80) {
      const cp = ((b0 & 0x1f) << 6) | (bytes[i + 1] & 0x3f); codes.push(cp >= 0x80 ? cp : 0xfffd); i += 2;
    } else if ((b0 & 0xf0) === 0xe0 && i + 2 < end && (bytes[i + 1] & 0xc0) === 0x80 && (bytes[i + 2] & 0xc0) === 0x80) {
      const cp = ((b0 & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f);
      codes.push(cp >= 0x800 && (cp < 0xd800 || cp > 0xdfff) ? cp : 0xfffd); i += 3;
    } else if ((b0 & 0xf8) === 0xf0 && i + 3 < end && (bytes[i + 1] & 0xc0) === 0x80 && (bytes[i + 2] & 0xc0) === 0x80 && (bytes[i + 3] & 0xc0) === 0x80) {
      const cp = ((b0 & 0x07) << 18) | ((bytes[i + 1] & 0x3f) << 12) | ((bytes[i + 2] & 0x3f) << 6) | (bytes[i + 3] & 0x3f);
      if (cp >= 0x10000 && cp <= 0x10ffff) { const o = cp - 0x10000; codes.push(0xd800 | (o >> 10), 0xdc00 | (o & 0x3ff)); } else codes.push(0xfffd);
      i += 4;
    } else { codes.push(0xfffd); i++; }
    if (codes.length >= 4096) flush();
  }
  flush();
  return chunks.join('');
}

function findSafeUtf8SliceEnd(bytes: Uint8Array, maxBytes: number): number {
  const end = Math.min(bytes.length, maxBytes);
  if (end === bytes.length || end === 0) return end;
  for (let i = end - 1; i >= Math.max(0, end - 3); i--) {
    const b = bytes[i];
    if ((b & 0x80) === 0) return end;
    if ((b & 0xc0) !== 0x80) {
      const exp = (b & 0xe0) === 0xc0 ? 2 : (b & 0xf0) === 0xe0 ? 3 : (b & 0xf8) === 0xf0 ? 4 : 1;
      return end - i < exp ? i : end;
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

export type GenomeChunkInput = string | Uint8Array | ArrayBuffer | ArrayBufferView;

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
  /** When true, allow VCF rows whose FILTER column is neither PASS nor '.' (default false). */
  readonly acceptFilteredVcf?: boolean;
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

const FORBIDDEN_KEYS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'valueOf',
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toLocaleString',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
]);

const AUTOSOME_STRINGS: readonly string[] = Object.freeze(
  Array.from({ length: 23 }, (_, i) => String(i)),
);

const BUILD_BEACON_BY_NUM: ReadonlyMap<number, readonly [hg19: number, hg38: number]> = new Map(
  Object.entries(BUILD_BEACONS).map(([k, v]) => [Number(k.slice(2)), v]),
);

const MONOLITHIC_BYTE_CHUNK = 65_536;

function upperCode(c: number): number {
  return c >= 97 && c <= 122 ? c - 32 : c;
}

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

function classifyChromRange(text: string, s: number, e: number): string {
  let a = s;
  if (e - a >= 4 && upperCode(text.charCodeAt(a)) === 67 && upperCode(text.charCodeAt(a + 1)) === 72 && upperCode(text.charCodeAt(a + 2)) === 82) a += 3;
  const len = e - a;
  if (len === 1) {
    const c0 = upperCode(text.charCodeAt(a));
    return c0 >= 48 && c0 <= 57 ? AUTOSOME_STRINGS[c0 - 48] : c0 === 88 ? 'X' : c0 === 89 ? 'Y' : c0 === 77 ? 'MT' : '';
  }
  if (len === 2) {
    const c0 = upperCode(text.charCodeAt(a)), c1 = upperCode(text.charCodeAt(a + 1));
    if (c0 >= 49 && c0 <= 50 && c1 >= 48 && c1 <= 57) {
      const n = (c0 - 48) * 10 + (c1 - 48);
      return n >= 10 && n <= 22 ? AUTOSOME_STRINGS[n] : n === 23 ? 'X' : n === 24 ? 'Y' : n === 25 ? 'XY' : n === 26 ? 'MT' : '';
    }
    return c0 === 77 && c1 === 84 ? 'MT' : c0 === 88 && c1 === 89 ? 'XY' : '';
  }
  return '';
}

function normalizeValidChrom(raw: string): string {
  const s = trimQuotesStartRange(raw, 0, raw.length);
  return classifyChromRange(raw, s, trimQuotesEndRange(raw, s, raw.length));
}

function stripWrappingQuotes(token: string): string {
  const s = trimQuotesStartRange(token, 0, token.length), e = trimQuotesEndRange(token, s, token.length);
  return s === 0 && e === token.length ? token : token.slice(s, e);
}

function canonicalizeRsid(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || FORBIDDEN_KEYS.has(trimmed)) return '';
  const n = parseRsNumRange(trimmed, 0, trimmed.length);
  if (n > 0) return `rs${n}`;
  if (n === 0) return '';
  return /^[A-Za-z0-9._:-]{1,64}$/.test(trimmed) ? trimmed : '';
}

function parseRsNumRange(text: string, s: number, e: number): number {
  const len = e - s;
  if (len < 3 || len > 16) return -1;
  if (upperCode(text.charCodeAt(s)) !== 82 || upperCode(text.charCodeAt(s + 1)) !== 83) return -1;
  let num = 0;
  for (let i = s + 2; i < e; i++) {
    const d = text.charCodeAt(i) - 48;
    if (d < 0 || d > 9) return -1;
    num = num * 10 + d;
  }
  return num > 0 && num <= Number.MAX_SAFE_INTEGER ? num : 0;
}

function trimQuotesStartRange(text: string, s: number, e: number): number {
  let i = s;
  while (i < e) { const c = text.charCodeAt(i); if (c === 32 || c === 9 || c === 13 || c === 34) i++; else break; }
  return i;
}

function trimQuotesEndRange(text: string, s: number, e: number): number {
  let i = e;
  while (i > s) { const c = text.charCodeAt(i - 1); if (c === 32 || c === 9 || c === 13 || c === 34) i--; else break; }
  return i;
}

function parseUintRange(text: string, s: number, e: number): number {
  if (s >= e || e - s > 15) return -1;
  let n = 0;
  for (let i = s; i < e; i++) { const d = text.charCodeAt(i) - 48; if (d < 0 || d > 9) return -1; n = n * 10 + d; }
  return n;
}

function isHeaderKeyword(token: string): boolean {
  const lo = token.toLowerCase();
  return lo === 'rsid' || lo === 'snp' || lo === 'name' || lo === 'marker' || lo === '#chrom';
}

function splitCsvFields(line: string, maxFields: number): string[] {
  const out: string[] = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; continue; }
    if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; if (out.length >= maxFields) return out; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function splitTabularFields(
  line: string,
  preferComma: boolean,
): { readonly fields: readonly string[]; readonly delimiter: '\t' | ',' | 'whitespace' } {
  if (!preferComma && line.includes('\t')) return { fields: line.split('\t').map(stripWrappingQuotes), delimiter: '\t' };
  if (line.includes(',')) return { fields: splitCsvFields(line, 6).map(stripWrappingQuotes), delimiter: ',' };
  if (line.includes('\t')) return { fields: line.split('\t').map(stripWrappingQuotes), delimiter: '\t' };
  return { fields: line.trim().split(/\s+/).map(stripWrappingQuotes), delimiter: 'whitespace' };
}

// Zero-alloc packed genotype classifier: -1 malformed, 0 no-call, (1<<16)|c0 single, (2<<16)|(c0<<8)|c1 diploid
function classifyGtRange(text: string, s3: number, e3: number, s4: number, e4: number, isFiveCol: boolean, isHap: boolean): number {
  const l3 = e3 - s3;
  if (isFiveCol) {
    const l4 = e4 - s4, c3 = l3 === 1 ? upperCode(text.charCodeAt(s3)) : 0, c4 = l4 === 1 ? upperCode(text.charCodeAt(s4)) : 0;
    const m3 = l3 === 0 || (l3 === 1 && isNoCallChar(c3)), m4 = l4 === 0 || (l4 === 1 && isNoCallChar(c4));
    if (m3 && m4) return 0;
    if (m3 || m4) {
      if (!isHap) return 0;
      const sc = m3 ? c4 : c3, sl = m3 ? l4 : l3;
      return sl === 1 && isCalledCode(sc) ? (1 << 16) | sc : -1;
    }
    return l3 === 1 && l4 === 1 && isCalledCode(c3) && isCalledCode(c4) ? (2 << 16) | (c3 << 8) | c4 : -1;
  }
  if (l3 === 0) return 0;
  if (l3 === 1) {
    const c0 = upperCode(text.charCodeAt(s3));
    return isNoCallChar(c0) ? 0 : isCalledCode(c0) ? (1 << 16) | c0 : -1;
  }
  if (l3 === 2) {
    const c0 = upperCode(text.charCodeAt(s3)), c1 = upperCode(text.charCodeAt(s3 + 1));
    const nc0 = isNoCallChar(c0), nc1 = isNoCallChar(c1), v0 = isCalledCode(c0), v1 = isCalledCode(c1);
    if (nc0 && nc1) return 0;
    if (v0 && v1) return (2 << 16) | (c0 << 8) | c1;
    if ((nc0 && v1) || (v0 && nc1)) return 0;
  }
  return -1;
}

function decodeGtCode(code: number): string {
  return (code >>> 16) === 1 ? String.fromCharCode(code & 0xff) : String.fromCharCode((code >>> 8) & 0xff, code & 0xff);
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

function matchVendorComment(lo: string): { f: GenomeFileFormat; d: '\t' | ','; c: GenomeChipVersionGuess; dual: boolean } | null {
  const h23 = lo.includes('23andme'), hAnc = lo.includes('ancestrydna');
  if (h23 && !hAnc) return { f: '23andme', d: '\t', c: detectChipFrom23andMeHeader(lo), dual: false };
  if (hAnc) return { f: 'ancestrydna', d: '\t', c: lo.includes('v2') || lo.includes('2.0') ? 'ancestry_v2' : 'ancestry_v1', dual: h23 };
  if (lo.includes('myheritage')) return { f: 'myheritage', d: ',', c: 'myheritage_csv', dual: false };
  if (lo.includes('family tree dna') || lo.includes('familytreedna') || lo.includes('ftdna')) return { f: 'ftdna', d: ',', c: 'ftdna_csv', dual: false };
  if (lo.includes('living dna') || lo.includes('livingdna')) return { f: 'livingdna', d: '\t', c: 'livingdna_tsv', dual: false };
  return null;
}

export function detectGenomeFormat(sample: GenomeChunkInput): GenomeFormatSniffResult {
  const bs = typeof sample === 'string' ? null : toUint8View(sample);
  if (bs && isLikelyBinaryOrCompressed(bs)) return { format: 'unknown', confidence: 'low', delimiter: '\t', vcfVersion: null, buildGuess: 'unknown', chipGuess: 'unknown', reason: 'Binary or compressed input detected' };
  let txt = '';
  if (typeof sample === 'string') txt = sample.slice(0, MAX_SNIFF_CHARS);
  else if (bs) { const se = findSafeUtf8SliceEnd(bs, MAX_SNIFF_CHARS), hd = createHostUtf8Decoder(); txt = hd ? hd.decode(bs.subarray(0, se)) : decodeUtf8Lossy(bs, se); }
  const lines = (txt.length > 0 && txt.charCodeAt(0) === 0xfeff ? txt.slice(1) : txt).split(/\r\n|\r|\n/);
  let f: GenomeFileFormat = 'unknown', orig: 0 | 1 | 2 = 0, conf: 'high' | 'medium' | 'low' = 'low', delim: '\t' | ',' | 'whitespace' = '\t';
  let vcfV: string | null = null, bg: GenomeBuildGuess = 'unknown', cg: GenomeChipVersionGuess = 'unknown', rsn = 'No recognizable genome header or marker rows detected';
  let s5 = false, s4 = false, sC = false, sCH = false, s5H = false, s4H = false;
  for (let i = 0, lim = Math.min(lines.length, 250); i < lim; i++) {
    const ln = lines[i].trim(); if (!ln) continue;
    if (ln.charCodeAt(0) === 35) {
      const lo = ln.toLowerCase();
      if (bg === 'unknown') { const b = detectBuildFromHeaderLine(lo); if (b !== 'unknown') bg = b; }
      if (lo.startsWith('##fileformat=vcf')) {
        const m = ln.match(/^##fileformat=VCF\s*v?([0-9][0-9A-Za-z._-]*)/i);
        vcfV = m ? `v${m[1]}` : 'v4.x'; f = 'vcf'; orig = 2; conf = 'high'; delim = '\t'; cg = 'vcf_v4'; rsn = `Detected VCF (${vcfV})`;
      } else if (lo.startsWith('#chrom\tpos\tid\tref\talt')) {
        f = 'vcf'; orig = 2; conf = 'high'; delim = '\t'; cg = 'vcf_v4'; if (!vcfV) vcfV = 'v4.x'; rsn = 'Detected VCF #CHROM header';
      } else if (f === 'unknown') {
        const vm = matchVendorComment(lo);
        if (vm) { f = vm.f; orig = 1; conf = vm.dual ? 'medium' : 'high'; delim = vm.d; cg = vm.c; rsn = `Detected ${vm.f} header`; }
        else if (lo.includes('rsid') && lo.includes('chromosome') && lo.includes('genotype')) s4H = true;
      } else if (f === '23andme' && cg === 'unknown') cg = detectChipFrom23andMeHeader(lo);
      continue;
    }
    const lo = ln.toLowerCase();
    if (lo.startsWith('rsid,chromosome,position,result') || lo.startsWith('"rsid","chromosome","position","result"')) {
      sCH = true; delim = ',';
      if (f === 'unknown' || (orig === 1 && f !== 'myheritage' && f !== 'ftdna')) { const q = ln.startsWith('"RSID"'); f = q ? 'myheritage' : 'ftdna'; orig = 2; conf = 'medium'; cg = q ? 'myheritage_csv' : 'ftdna_csv'; rsn = 'Detected CSV header'; }
      continue;
    }
    if (lo.startsWith('rsid\tchromosome\tposition\tallele1\tallele2')) {
      s5H = true; delim = '\t';
      if (orig !== 2) { f = 'ancestrydna'; orig = 2; conf = 'high'; cg = 'ancestry_v2'; rsn = 'Detected 5-col AncestryDNA header'; }
      continue;
    }
    if (lo.startsWith('rsid\tchromosome\tposition\tgenotype')) {
      s4H = true; delim = '\t';
      if (orig === 1 && f === 'ancestrydna') { f = '23andme'; orig = 2; conf = 'high'; cg = 'unknown'; rsn = 'Detected 4-col TSV header'; }
      continue;
    }
    if (f === 'vcf') {
      const c = ln.split('\t');
      if (c.length >= 10 && isAsciiDigits(c[1]) && bg === 'unknown') bg = detectBuildFromBeacon(canonicalizeRsid(c[2].split(';')[0] ?? ''), Number(c[1]));
      continue;
    }
    const sp = splitTabularFields(ln, f === 'myheritage' || f === 'ftdna' || sCH);
    if (sp.fields.length >= 4 && isAsciiDigits(sp.fields[2])) {
      const rs = canonicalizeRsid(sp.fields[0]);
      if (bg === 'unknown' && rs) bg = detectBuildFromBeacon(rs, Number(sp.fields[2]));
      if (sp.delimiter === ',') { sC = true; if (orig === 1 && f !== 'myheritage' && f !== 'ftdna') { f = 'myheritage'; delim = ','; cg = 'myheritage_csv'; rsn = 'Overrode with CSV rows'; } }
      else if (sp.fields.length >= 5 && sp.fields[3].length <= 1 && sp.fields[4].length <= 1) { s5 = true; if (orig === 1 && f !== 'ancestrydna') { f = 'ancestrydna'; delim = '\t'; cg = 'ancestry_v2'; rsn = 'Overrode with 5-col rows'; } }
      else s4 = true;
    }
  }
  if (f === 'unknown') {
    if (s5H || s5) { f = 'ancestrydna'; conf = 'medium'; delim = '\t'; cg = 'ancestry_v2'; rsn = 'Inferred 5-col AncestryDNA'; }
    else if (sCH || sC) { f = 'myheritage'; conf = 'medium'; delim = ','; cg = 'myheritage_csv'; rsn = 'Inferred CSV'; }
    else if (s4H || s4) { f = '23andme'; conf = 'medium'; delim = '\t'; rsn = 'Inferred 4-col TSV'; }
  }
  return { format: f, confidence: conf, delimiter: delim, vcfVersion: vcfV, buildGuess: bg, chipGuess: cg, reason: rsn };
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
 * Streaming UTF-8 chunk decoder using host `TextDecoder({ stream: true })` when available,
 * with a zero-dependency pure-TS RFC 3629 fallback carrying incomplete trailing 1-3 byte
 * sequences cleanly across chunk boundaries.
 */
class IncrementalUtf8Decoder {
  private readonly native: HostTextDecoderLike | null = createHostUtf8Decoder();
  private carry: Uint8Array = new Uint8Array(0);

  decode(chunk: Uint8Array): string {
    if (chunk.length === 0) return '';
    if (this.native) {
      return this.native.decode(chunk, { stream: true });
    }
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
    const checkStart = Math.max(0, buf.length - 3);
    for (let i = buf.length - 1; i >= checkStart; i--) {
      const b = buf[i];
      if ((b & 0x80) === 0) {
        break;
      }
      if ((b & 0xc0) !== 0x80) {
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
    if (this.native) {
      return this.native.decode();
    }
    if (this.carry.length === 0) return '';
    const leftover = this.carry;
    this.carry = new Uint8Array(0);
    return decodeUtf8Lossy(leftover);
  }
}

function decodeChunkValue(val: unknown, utf8: IncrementalUtf8Decoder): string {
  if (typeof val === 'string') return val;
  const bytes = toUint8View(val);
  return bytes ? utf8.decode(bytes) : '';
}

async function* iterateTextChunks(
  source: GenomeTextChunkSource,
  signal?: AbortSignalLike,
): AsyncGenerator<string, void, undefined> {
  const utf8 = new IncrementalUtf8Decoder();
  const checkAbort = (): void => { if (signal?.aborted) throw new Error('Genome stream parsing aborted'); };
  if (typeof source === 'string') { checkAbort(); if (source.length > 0) yield source; return; }
  const directBytes = toUint8View(source);
  if (directBytes) {
    for (let off = 0; off < directBytes.length; off += MONOLITHIC_BYTE_CHUNK) {
      checkAbort();
      const s = utf8.decode(directBytes.subarray(off, Math.min(directBytes.length, off + MONOLITHIC_BYTE_CHUNK)));
      if (s.length > 0) yield s;
    }
    const tail = utf8.flush(); if (tail.length > 0) yield tail;
    return;
  }
  if (isReadableStreamLike(source)) {
    const reader = source.getReader();
    try {
      while (true) {
        checkAbort();
        const step = await reader.read(); if (step.done) break;
        const s = decodeChunkValue(step.value, utf8); if (s.length > 0) yield s;
      }
      const tail = utf8.flush(); if (tail.length > 0) yield tail;
    } finally { reader.releaseLock?.(); }
    return;
  }
  if (isAsyncIterable(source)) {
    for await (const val of source) { checkAbort(); const s = decodeChunkValue(val, utf8); if (s.length > 0) yield s; }
    const tail = utf8.flush(); if (tail.length > 0) yield tail;
    return;
  }
  if (isSyncIterable(source)) {
    for (const val of source) { checkAbort(); const s = decodeChunkValue(val, utf8); if (s.length > 0) yield s; }
    const tail = utf8.flush(); if (tail.length > 0) yield tail;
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
  const acceptFilteredVcf = Boolean(options.acceptFilteredVcf);
  const sampleIndex = clampInt(options.sampleIndex, 0, 0, 10_000);
  const rsidFilter = options.rsidFilter;
  const coordFallback = options.coordFallback;
  const signal = options.signal;

  // Precompile O(1) numeric bloom filter when rsidFilter is supplied for zero-alloc TSV hot path
  let filterBloom: Uint8Array | null = null;
  let filterByNum: Map<number, string> | null = null;
  if (rsidFilter) {
    filterBloom = new Uint8Array(4096);
    filterByNum = new Map<number, string>();
    for (const key of rsidFilter) {
      const n = parseRsNumRange(key, 0, key.length);
      if (n > 0) {
        filterBloom[n & 4095] = 1;
        filterByNum.set(n, `rs${n}`);
      }
    }
  }

  const hasExplicitFormat = Boolean(options.format && options.format !== 'auto');
  let format: GenomeFileFormat =
    hasExplicitFormat && options.format && options.format !== 'auto' ? options.format : 'unknown';
  let formatSource: 'explicit' | 'header' | 'inferred' = hasExplicitFormat ? 'explicit' : 'inferred';
  let formatFromComment = false;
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
  let pendingCr = false;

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

  const emitRow = (rsid: string, chrom: string, pos: number, genotype: string, isNoCall: boolean): void => {
    if (buildGuess === 'unknown') buildGuess = detectBuildFromBeacon(rsid, pos);
    if (isNoCall) {
      noCalls++;
      if (includeNoCalls && (!rsidFilter || rsidFilter.has(rsid))) pendingCalls.push({ rsid, chrom, pos, genotype: '--', isNoCall: true });
    } else {
      parsedCalls++;
      if (chrom === 'Y') hasYChromosome = true; else if (chrom === 'MT') hasMtDna = true;
      if (!rsidFilter || rsidFilter.has(rsid)) pendingCalls.push({ rsid, chrom, pos, genotype, isNoCall: false });
    }
  };

  const applyTabularFormat = (hasFifth: boolean, looksFiveCol: boolean, isComma: boolean): boolean => {
    const isFiveCol = format === 'ancestrydna' ? hasFifth : (format === 'unknown' && !isComma && hasFifth) || (!hasExplicitFormat && !isComma && looksFiveCol);
    if (!hasExplicitFormat && formatFromComment) {
      if (isComma && format !== 'myheritage' && format !== 'ftdna') { format = 'myheritage'; chipGuess = 'myheritage_csv'; formatFromComment = false; }
      else if (isFiveCol && format !== 'ancestrydna') { format = 'ancestrydna'; chipGuess = 'ancestry_v2'; formatFromComment = false; }
    }
    if (format === 'unknown') {
      if (isComma) { format = 'myheritage'; chipGuess = 'myheritage_csv'; }
      else if (isFiveCol) { format = 'ancestrydna'; chipGuess = 'ancestry_v2'; }
      else format = '23andme';
    }
    return isFiveCol;
  };

  const processLineSlow = (contentLine: string): void => {
    const trimmed = contentLine.trim();
    if (!trimmed) { skippedLines++; return; }
    if (contentLine.charCodeAt(0) === 35) {
      skippedLines++;
      const lower = trimmed.toLowerCase();
      if (buildGuess === 'unknown') { const bg = detectBuildFromHeaderLine(lower); if (bg !== 'unknown') buildGuess = bg; }
      if (lower.startsWith('##fileformat=vcf')) {
        if (!hasExplicitFormat || format === 'vcf') {
          const m = trimmed.match(/^##fileformat=VCF\s*v?([0-9][0-9A-Za-z._-]*)/i);
          vcfVersion = m ? `v${m[1]}` : 'v4.x';
          if (!hasExplicitFormat) { format = 'vcf'; formatSource = 'header'; formatFromComment = false; }
          chipGuess = 'vcf_v4';
        }
      } else if (lower.startsWith('#chrom\tpos\tid\tref\talt')) {
        if (!hasExplicitFormat || format === 'vcf') {
          if (!hasExplicitFormat) { format = 'vcf'; formatSource = 'header'; formatFromComment = false; }
          if (!vcfVersion) vcfVersion = 'v4.x';
          chipGuess = 'vcf_v4';
        }
      } else if (format === 'unknown') {
        const vm = matchVendorComment(lower);
        if (vm) { format = vm.f; formatSource = 'header'; formatFromComment = true; chipGuess = vm.c; }
        else if (lower.includes('rsid') && lower.includes('chromosome') && lower.includes('genotype')) { format = '23andme'; formatSource = 'header'; formatFromComment = false; }
      } else if (format === '23andme' && chipGuess === 'unknown') chipGuess = detectChipFrom23andMeHeader(lower);
      return;
    }

    if (format === 'vcf') {
      const cols = contentLine.split('\t'), targetCol = 9 + sampleIndex;
      if (cols.length <= targetCol || !isAsciiDigits(cols[1])) { malformedLines++; return; }
      if (!acceptFilteredVcf) { const flt = cols[6].trim(); if (flt && flt !== '.' && flt.toUpperCase() !== 'PASS') { skippedLines++; return; } }
      const chrom = normalizeValidChrom(cols[0]), pos = Number(cols[1]);
      if (!chrom || !Number.isSafeInteger(pos) || pos <= 0) { malformedLines++; return; }
      const gt = parseVcfSampleGt(cols[3], cols[4], cols[8], cols[targetCol]);
      if (!gt.valid) { malformedLines++; return; }
      const idRaw = cols[2].trim();
      let rsid = '', firstExp = '', firstLoc = '', sawExp = false;
      if (idRaw && idRaw !== '.') {
        const parts = idRaw.includes(';') ? idRaw.split(';') : [idRaw];
        for (let k = 0; k < parts.length; k++) {
          const cand = canonicalizeRsid(parts[k]); if (!cand) continue;
          if (cand.length > 2 && cand.startsWith('rs') && isAsciiDigits(cand.slice(2))) {
            sawExp = true; if (!firstExp) firstExp = cand;
            if (rsidFilter && rsidFilter.has(cand)) { rsid = cand; break; }
          } else if (!firstLoc) firstLoc = cand;
        }
      }
      if (!rsid) {
        if (sawExp) rsid = firstExp;
        else if (coordFallback && coordFallback.size > 0) { const fb = coordFallback.get(`${chrom}:${pos}`); rsid = (fb ? canonicalizeRsid(fb) : '') || firstLoc; }
        else rsid = firstLoc;
      }
      emitRow(rsid || `${chrom}:${pos}`, chrom, pos, gt.genotype, gt.isNoCall);
      return;
    }

    const split = splitTabularFields(contentLine, format === 'myheritage' || format === 'ftdna'), fields = split.fields;
    if (fields.length < 4) { malformedLines++; return; }
    if (isHeaderKeyword(fields[0])) {
      skippedLines++;
      if (!hasExplicitFormat && (format === 'unknown' || formatFromComment)) {
        if (split.delimiter === ',') {
          if (format !== 'myheritage' && format !== 'ftdna') { format = trimmed.startsWith('"RSID"') ? 'myheritage' : 'ftdna'; chipGuess = format === 'myheritage' ? 'myheritage_csv' : 'ftdna_csv'; }
          formatSource = 'header'; formatFromComment = false;
        } else if (fields.length >= 5 && fields[3].toLowerCase().startsWith('allele')) {
          format = 'ancestrydna'; formatSource = 'header'; formatFromComment = false; chipGuess = 'ancestry_v2';
        } else if (format === 'unknown') { format = '23andme'; formatSource = 'inferred'; }
        else if (format === 'ancestrydna' && formatFromComment) { format = '23andme'; formatSource = 'header'; formatFromComment = false; chipGuess = 'unknown'; }
      }
      return;
    }
    const pos = parseUintRange(fields[2], 0, fields[2].length), chrom = normalizeValidChrom(fields[1]), rsid = canonicalizeRsid(fields[0]);
    if (pos < 0 || !chrom || !rsid) { malformedLines++; return; }
    const isComma = split.delimiter === ',', hasFifth = fields.length >= 5;
    const isFiveCol = applyTabularFormat(hasFifth, hasFifth && fields[3].length <= 1 && fields[4].length <= 1, isComma);
    const isHap = chrom === 'Y' || chrom === 'MT' || chrom === 'X' || chrom === 'XY';
    const f3 = fields[3], f4 = hasFifth ? fields[4] : '';
    const gtCode = isFiveCol
      ? classifyGtRange(f3 + f4, 0, f3.length, f3.length, f3.length + f4.length, true, isHap)
      : classifyGtRange(f3, 0, f3.length, 0, 0, false, isHap);
    if (gtCode < 0) { malformedLines++; return; }
    emitRow(rsid, chrom, pos, gtCode === 0 ? '--' : decodeGtCode(gtCode), gtCode === 0);
  };

  const processLineRange = (text: string, segStart: number, segEnd: number): void => {
    totalLines++;
    let end = segEnd;
    if (end > segStart && text.charCodeAt(end - 1) === 13) end--;
    let cur = segStart;
    while (cur < end && (text.charCodeAt(cur) === 32 || text.charCodeAt(cur) === 9)) cur++;
    if (cur >= end) { skippedLines++; return; }
    if (text.charCodeAt(cur) === 35 || format === 'vcf' || format === 'myheritage' || format === 'ftdna') { processLineSlow(text.slice(cur, end)); return; }
    const tab1 = text.indexOf('\t', cur);
    const tab2 = tab1 !== -1 && tab1 < end ? text.indexOf('\t', tab1 + 1) : -1;
    const tab3 = tab2 !== -1 && tab2 < end ? text.indexOf('\t', tab2 + 1) : -1;
    if (tab3 === -1 || tab3 >= end) { processLineSlow(text.slice(cur, end)); return; }
    const s2 = trimQuotesStartRange(text, tab2 + 1, tab3), e2 = trimQuotesEndRange(text, s2, tab3), pos = parseUintRange(text, s2, e2);
    if (pos < 0) { processLineSlow(text.slice(cur, end)); return; }
    const s1 = trimQuotesStartRange(text, tab1 + 1, tab2), chrom = classifyChromRange(text, s1, trimQuotesEndRange(text, s1, tab2));
    if (!chrom) { malformedLines++; return; }
    const tab4 = text.indexOf('\t', tab3 + 1), hasFifth = tab4 !== -1 && tab4 < end;
    const s3 = trimQuotesStartRange(text, tab3 + 1, hasFifth ? tab4 : end), e3 = trimQuotesEndRange(text, s3, hasFifth ? tab4 : end);
    let s4 = 0, e4 = 0;
    if (hasFifth) {
      const tab5 = text.indexOf('\t', tab4 + 1), c4End = tab5 !== -1 && tab5 < end ? tab5 : end;
      s4 = trimQuotesStartRange(text, tab4 + 1, c4End); e4 = trimQuotesEndRange(text, s4, c4End);
    }
    const isFiveCol = applyTabularFormat(hasFifth, hasFifth && e3 - s3 <= 1 && e4 - s4 <= 1, false);
    const gtCode = classifyGtRange(text, s3, e3, s4, e4, isFiveCol, chrom === 'Y' || chrom === 'MT' || chrom === 'X' || chrom === 'XY');
    if (gtCode < 0) { malformedLines++; return; }
    const s0 = trimQuotesStartRange(text, cur, tab1), e0 = trimQuotesEndRange(text, s0, tab1), rsNum = parseRsNumRange(text, s0, e0);
    if (rsNum === 0) { malformedLines++; return; }
    if (rsNum > 0) {
      if (buildGuess === 'unknown') { const b = BUILD_BEACON_BY_NUM.get(rsNum); if (b) buildGuess = pos === b[0] ? 'GRCh37' : pos === b[1] ? 'GRCh38' : 'unknown'; }
      if (gtCode === 0) {
        noCalls++;
        if (!includeNoCalls) return;
        const rsid = filterBloom ? (filterBloom[rsNum & 4095] ? filterByNum!.get(rsNum) ?? '' : '') : `rs${rsNum}`;
        if (rsid) pendingCalls.push({ rsid, chrom, pos, genotype: '--', isNoCall: true });
        return;
      }
      parsedCalls++;
      if (chrom === 'Y') hasYChromosome = true; else if (chrom === 'MT') hasMtDna = true;
      const rsid = filterBloom ? (filterBloom[rsNum & 4095] ? filterByNum!.get(rsNum) ?? '' : '') : `rs${rsNum}`;
      if (rsid) pendingCalls.push({ rsid, chrom, pos, genotype: decodeGtCode(gtCode), isNoCall: false });
      return;
    }
    const rsid = canonicalizeRsid(text.slice(s0, e0));
    if (!rsid) { malformedLines++; return; }
    emitRow(rsid, chrom, pos, gtCode === 0 ? '--' : decodeGtCode(gtCode), gtCode === 0);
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
    if (pendingCr) {
      pendingCr = false;
      if (chunk.length > 0 && chunk.charCodeAt(0) === 10) {
        cursor = 1;
      }
    }

    let nextCr = chunk.indexOf('\r', cursor);
    let nextNl = chunk.indexOf('\n', cursor);

    while (cursor < chunk.length) {
      if (totalLines >= maxLines) {
        truncated = true;
        break;
      }

      if (nextCr !== -1 && nextCr < cursor) nextCr = chunk.indexOf('\r', cursor);
      if (nextNl !== -1 && nextNl < cursor) nextNl = chunk.indexOf('\n', cursor);

      let breakPos = -1;
      let nextCursor = -1;
      if (nextCr !== -1 && (nextNl === -1 || nextCr < nextNl)) {
        breakPos = nextCr;
        if (nextCr + 1 < chunk.length) {
          if (chunk.charCodeAt(nextCr + 1) === 10) {
            nextCursor = nextCr + 2;
          } else {
            nextCursor = nextCr + 1;
          }
        } else {
          nextCursor = chunk.length;
          pendingCr = true;
        }
      } else if (nextNl !== -1) {
        breakPos = nextNl;
        nextCursor = nextNl + 1;
      }

      if (breakPos === -1) {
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

      const segLen = breakPos - cursor;
      const segStart = cursor;
      cursor = nextCursor;

      if (oversizedCarry || lineCarry.length + segLen > maxLineLength) {
        totalLines++;
        malformedLines++;
        lineCarry = '';
        oversizedCarry = false;
      } else if (lineCarry.length > 0) {
        const fullLine = lineCarry + chunk.slice(segStart, breakPos);
        lineCarry = '';
        processLineRange(fullLine, 0, fullLine.length);
      } else {
        processLineRange(chunk, segStart, breakPos);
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
      processLineRange(lineCarry, 0, lineCarry.length);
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

  const panelGenotypes: Record<string, string> = Object.create(null);
  for (const [rsid, gt] of panelMap.entries()) {
    if (!FORBIDDEN_KEYS.has(rsid)) {
      panelGenotypes[rsid] = gt;
    }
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
