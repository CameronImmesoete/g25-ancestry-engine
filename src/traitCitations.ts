import type { CitationRecord } from './types.js';
import { G25_CITATIONS } from './citations.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';

/** Tight fail-closed output ceiling guarding trait citations raw-DEFLATE decoding against bombs. */
export const TRAIT_CITATIONS_MAX_INFLATED_BYTES = 32768 as const;

type CompactCitationRow =
  | readonly [id: string, authors: string, year: number, title: string, journal: string, doi: string]
  | readonly [id: string, authors: string, year: number, title: string, journal: string, doi: string, url: string, recId: string];

const TRAIT_CITATIONS_Z64 =
  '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';

function unpackCitationRows(rows: readonly unknown[]): Readonly<Record<string, CitationRecord>> {
  const out = Object.create(null) as Record<string, CitationRecord>;
  for (let i = 0; i < rows.length; i++) {
    const rawRow = rows[i];
    if (!Array.isArray(rawRow) || (rawRow.length !== 6 && rawRow.length !== 8)) {
      throw new RangeError(`Malformed trait citation row at index ${i}`);
    }
    const r = rawRow as unknown as CompactCitationRow;
    const key = r[0];
    if (
      typeof key !== 'string' ||
      key.length === 0 ||
      key === '__proto__' ||
      key === 'prototype' ||
      key === 'constructor'
    ) {
      throw new RangeError(`Invalid trait citation key at index ${i}`);
    }
    const doi = r[5];
    out[key] = {
      id: r.length === 8 ? r[7] : key,
      authors: r[1],
      year: r[2],
      title: r[3],
      journal: r[4],
      doi,
      url: r.length === 8 ? r[6] : `https://doi.org/${doi}`,
    };
  }
  return out;
}

/**
 * Decode a raw-DEFLATE Base64 trait citations payload under a strict fail-closed `maxOutputBytes` cap.
 */
export function decodeTraitCitationsPayload(
  payloadZ64: string,
  maxOutputBytes: number = TRAIT_CITATIONS_MAX_INFLATED_BYTES,
): {
  readonly catalog: Readonly<Record<string, CitationRecord>>;
  readonly map: Readonly<Record<string, CitationRecord>>;
} {
  if (
    !Number.isInteger(maxOutputBytes) ||
    maxOutputBytes < 0 ||
    maxOutputBytes > TRAIT_CITATIONS_MAX_INFLATED_BYTES
  ) {
    throw new RangeError(
      `Invalid trait citations maxOutputBytes ${String(maxOutputBytes)} (limit ${TRAIT_CITATIONS_MAX_INFLATED_BYTES})`,
    );
  }
  const parsed: unknown = JSON.parse(decodeUtf8Bytes(inflateRawBase64(payloadZ64, maxOutputBytes)));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new RangeError('Invalid trait citations JSON payload');
  }
  const obj = parsed as { readonly c?: unknown; readonly m?: unknown };
  if (!Array.isArray(obj.c) || !Array.isArray(obj.m)) {
    throw new RangeError('Malformed trait citations payload fields');
  }
  return {
    catalog: unpackCitationRows(obj.c as readonly CompactCitationRow[]),
    map: unpackCitationRows(obj.m as readonly CompactCitationRow[]),
  };
}

const DECODED_TRAIT_CITATIONS = decodeTraitCitationsPayload(TRAIT_CITATIONS_Z64);

/**
 * Crossref-verified primary-literature bibliography for the expanded clean-room traits,
 * endocrine, anthropometric, pigmentation, athletic, nutrition, circadian, pharmacogenomics,
 * cardiometabolic, and immunity catalog.
 */
export const TRAIT_CATALOG_CITATIONS: Readonly<Record<string, CitationRecord>> =
  DECODED_TRAIT_CITATIONS.catalog;

/**
 * Crossref-verified primary-literature bibliography for the 15 evolutionary geographic/temporal trait maps.
 */
export const TRAIT_MAP_CITATIONS: Readonly<Record<string, CitationRecord>> =
  DECODED_TRAIT_CITATIONS.map;

/**
 * Combined Crossref-verified bibliography covering both the 180-marker traits catalog
 * and the 15 evolutionary geographic/temporal trait maps.
 */
export const TRAIT_CITATIONS: Readonly<Record<string, CitationRecord>> = {
  ...TRAIT_CATALOG_CITATIONS,
  ...TRAIT_MAP_CITATIONS,
};

/**
 * Safe prototype-isolated citation resolver across TRAIT_CITATIONS and G25_CITATIONS.
 */
export function resolveTraitCitation(id: string): CitationRecord | undefined {
  if (Object.hasOwn(TRAIT_CITATIONS, id)) return TRAIT_CITATIONS[id];
  if (Object.hasOwn(G25_CITATIONS, id)) return G25_CITATIONS[id];
  return undefined;
}
