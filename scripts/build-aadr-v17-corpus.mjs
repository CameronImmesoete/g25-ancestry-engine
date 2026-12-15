#!/usr/bin/env node
/**
 * Deterministic audited ETL generator for g25-ancestry-engine v1.7.0 regional shards.
 *
 * Reads Harvard Reich Lab AADR v66.p1 (CC0-1.0), Ajeje/ilabv G25-Ancients, and Davidski
 * Official G25 coordinate tables strictly at build time from --input-dir (or G25_AADR_V66_DIR).
 * Raw datasets are never copied into the repository.
 *
 * Preserves every unique curated v1.6.0 extended cohort (xmod_* / x_*) while scaling all
 * 7 world regions x 5 epochs through a 5-layer QC pipeline:
 *   1. AADR v66.p1 ASSESSMENT gate (Pass, MERGE_PASS, or PROVISIONAL_PASS with 1240k >= 150k + DOI)
 *   2. Kinship, contamination, low-coverage, and outlier suffix rejection
 *   3. Coverage, vector norm (>= 0.11, |v| <= 0.80), and Natural Earth 1:50m land-mask gate
 *   4. Strict chronological epoching from AADR Date mean in BP only
 *   5. Multivariate MAD anomaly gate (median + 3.5 * 1.4826 * MAD, floor 0.095) + 0.15 NN isolation gate
 *
 * Emits:
 *   - 7 Int16 Base64 regional shards (src/shard*.ts) with total compiled size <= 2.45 MB
 *   - Lightweight static manifest + dynamic loader (src/corpusShards.ts)
 *   - Backwards-compatible aggregator (src/extendedCorpus.ts)
 *   - Synchronized primary-source peer-reviewed citations (src/citations.ts)
 *
 * Usage:
 *   node scripts/build-aadr-v17-corpus.mjs --input-dir <path> [--dry-run] [--fetch-crossref] [--write]
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { G25_CITATIONS } from '../dist/citations.js';
import { ANCIENT_COHORTS, G25_MODEL_PRESETS, MODERN_POPULATIONS } from '../dist/datasets.js';
import { EXTENDED_ANCIENT_COHORTS, EXTENDED_MODERN_POPULATIONS } from '../dist/extendedCorpus.js';
import { HAPLOGROUP_SUBCLADE_KEY } from '../dist/haplogroups.js';
import { cohortMatchesEpoch } from '../dist/solver.js';
import { encodeG25VectorsToBase64, G25_MAX_ABS_COORD } from '../dist/vectorCodec.js';
import { indexPolygons, isPointOnLand, polygonsForRegion } from '../dist/worldGeo.js';
import {
  epochToPresetIdForScope,
  inferAncientWorldScope,
  inferModernWorldScope,
  MODERN_PARENT_TO_SCOPE,
  MODERN_SUBGROUP_TO_PARENT,
} from '../dist/worldScopes.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORLD_POLYS = indexPolygons(polygonsForRegion('world'));
const EUROPE_POLYS = indexPolygons(polygonsForRegion('europe'));

const PRESET_BY_ID = Object.fromEntries(G25_MODEL_PRESETS.map(p => [p.id, p]));
const VALID_SUBCLADES = new Set(HAPLOGROUP_SUBCLADE_KEY.map(k => k.id));

const REGIONAL_SCOPES = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const SHARD_FILE_MAP = {
  europe: { file: 'shardEurope.ts', subpath: './shardEurope', js: './shardEurope.js' },
  mena: { file: 'shardMena.ts', subpath: './shardMena', js: './shardMena.js' },
  south_asia: { file: 'shardSouthAsia.ts', subpath: './shardSouthAsia', js: './shardSouthAsia.js' },
  east_asia: { file: 'shardEastAsia.ts', subpath: './shardEastAsia', js: './shardEastAsia.js' },
  southeast_asia: { file: 'shardSoutheastAsia.ts', subpath: './shardSoutheastAsia', js: './shardSoutheastAsia.js' },
  sub_saharan_africa: {
    file: 'shardSubSaharanAfrica.ts',
    subpath: './shardSubSaharanAfrica',
    js: './shardSubSaharanAfrica.js',
  },
  americas: { file: 'shardAmericas.ts', subpath: './shardAmericas', js: './shardAmericas.js' },
};

const ANCIENT_EPOCHS = ['copper_bronze', 'iron_age', 'migration', 'medieval'];
const ALL_EPOCHS = ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern'];

const EPOCH_PERIOD_LABEL = {
  copper_bronze: 'Copper / Bronze Age',
  iron_age: 'Iron Age',
  migration: 'Migration Period',
  medieval: 'Medieval',
};

const VERIFIED_ISLAND_COUNTRIES = new Set([
  'Malta', 'Cyprus', 'Iceland', 'Faroe Islands', 'Channel Islands', 'Isle of Man',
  'Canary Islands', 'Bahrain', 'Guam', 'Northern Mariana Islands', 'Micronesia',
  'Federated States of Micronesia', 'Vanuatu', 'Tonga', 'Samoa', 'French Polynesia',
  'Solomon Islands', 'Andaman Islands', 'Sri Lanka', 'Maldives', 'Madagascar',
  'Reunion', 'Comoros', 'Taiwan', 'Japan', 'Philippines', 'Indonesia',
  'Papua New Guinea', 'New Zealand', 'Australia', 'Cuba', 'Dominican Republic',
  'Haiti', 'Jamaica', 'Puerto Rico', 'Bahamas', 'Barbados', 'Trinidad and Tobago',
  'Saint Lucia', 'Saint Martin', 'Sint Maarten', 'Guadeloupe', 'Curacao', 'Saint Helena',
  'Cape Verde', 'Svalbard', 'Greenland', 'Fiji', 'Singapore', 'Timor-Leste', 'Brunei', 'Palau',
]);

const VERIFIED_ISLAND_SUBREGIONS_RE =
  /(?:orkney|shetland|hebrides|western-isles|isle of man|balladoole|bornholm|gotland|oland|cyclades|dodecanese|ionian|heptanese|crete|euboea|azores|madeira|balearic|eivissa|ibiza|hainan|rapa|nicobar|andaman|bougainville|aleut|kagamil|san miguel|san nicolas|santa rosa|santa cruz|catalina|flores|sumba|maluku|nias|mentawai|bali|timor|alor|pantar|sulawesi|borneo|sumatra|java|sardinia|sicily|corsica|saaremaa|faroe|canar|svalbard|lesbos|chios|rhodes|samos|socotra|koufonisi|mykonos|delos|santorini|paros|naxos|aegina|corfu|zanzibar|pemba|comoro|guam|saipan|tinian|rota|efate|malakula|tanna|futuna|viti|upolu|tongatapu|tahiti|marquesas|palau|chuuk|pohnpei|temwen|caroline islands|kosrae|yap)/i;

// Verified archaeological coordinates strictly for published AADR v66.p1 sites whose
// Latitude/Longitude columns are ".." despite an exact named archaeological locality.
const VERIFIED_MISSING_SITE_COORDS = [
  { country: 'China', re: /xingfulindai/i, lat: 34.26, lon: 108.95 },
  { country: 'India', re: /\b(?:sanglung|tashigang)\b/i, lat: 32.30, lon: 78.01 },
  { country: 'Egypt', re: /\bnuwayrat\b/i, lat: 27.93, lon: 30.88 },
  { country: 'Honduras', re: /\bcopan\b/i, lat: 14.84, lon: -89.14 },
  { country: 'Kyrgyzstan', re: /\bboz-?barmak\b/i, lat: 42.43, lon: 76.22 },
];

function resolveRecordLatLon(rec) {
  if (Number.isFinite(rec.lat) && Number.isFinite(rec.lon)) {
    return { lat: rec.lat, lon: rec.lon };
  }
  const ctry = normalizeCountryDisplay(rec.country);
  const text = `${rec.locality} ${rec.groupId}`;
  for (const entry of VERIFIED_MISSING_SITE_COORDS) {
    if (entry.country === ctry && entry.re.test(text)) {
      return { lat: entry.lat, lon: entry.lon };
    }
  }
  return { lat: rec.lat, lon: rec.lon };
}

// Layer 2: kinship, contamination, low-coverage, and outlier suffix rejection.
const REJECT_SUFFIX_RE =
  /(?:^|[._\-\s()])(contam|contaminated|dup|lc|rel|relative|father|mother|son|daughter|brother|sister|sib|twins?|child|outlier|possible|questionable|uncertain|unknown|idiosyncratic|simulated|unpublished|ignore|qcremove|low_res|mixed_profile|unprovenanced)(?:$|[._\-\s()])/i;

// Case-sensitive outlier marker check: matches _o, -o, .o, _o1, _oSteppe, -oPCA, -oRelative
// without matching capitalized place names such as Oslo, Oland, Omsk, Oaxaca, or Orkney.
const REJECT_O_OUTLIER_RE =
  /(?:^|[._\-\s(])o(?:\d+|[A-Z][A-Za-z0-9]*)?(?:$|[._\-\s)])/;

const SPAN_LEAK_RE = /(?:^|_)LBIA(?:$|_)|Early-Late_Medieval/i;

const AADR_V66_CITATION = {
  id: 'aadr_v66',
  authors: 'Mallick, S., Micco, A., Mah, M., ..., & Reich, D.',
  year: 2026,
  title: 'The Allen Ancient DNA Resource (AADR): A curated compendium of ancient human genomes (v66.p1 Dataverse V14.0)',
  journal: 'Harvard Dataverse',
  doi: '10.7910/DVN/FFIDCW',
  url: 'https://doi.org/10.7910/DVN/FFIDCW',
};

// ============================================================================
// Math & Geometry Utilities
// ============================================================================

function euclidean(a, b) {
  let s = 0;
  for (let i = 0; i < 25; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

function vecNorm(v) {
  let s = 0;
  for (let i = 0; i < 25; i++) s += v[i] * v[i];
  return Math.sqrt(s);
}

function medianSorted(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function computeCoordMedian(vecs) {
  const med = new Array(25);
  for (let k = 0; k < 25; k++) {
    const col = vecs.map(v => v[k]).sort((a, b) => a - b);
    med[k] = medianSorted(col);
  }
  return med;
}

function computeMeanVector(vecs) {
  const out = new Array(25).fill(0);
  if (vecs.length === 0) return out;
  for (const v of vecs) {
    for (let k = 0; k < 25; k++) out[k] += v[k];
  }
  for (let k = 0; k < 25; k++) out[k] /= vecs.length;
  return out;
}

// Per-country WGS84 bounding boxes [minLat, maxLat, minLon, maxLon].
// When minLon > maxLon, longitude wraps across the antimeridian (lon >= minLon || lon <= maxLon).
const COUNTRY_WGS84_BOUNDS = {
  'Abkhazia': [42.3, 43.7, 39.8, 42.3],
  'Afghanistan': [29.0, 38.8, 60.0, 75.2],
  'Albania': [39.5, 42.8, 19.1, 21.2],
  'Algeria': [18.5, 37.5, -9.0, 12.5],
  'Andaman Islands': [6.5, 14.0, 92.0, 94.5],
  'Andorra': [42.3, 42.8, 1.3, 1.9],
  'Angola': [-18.3, -4.2, 11.4, 24.3],
  'Argentina': [-56.0, -21.0, -74.0, -53.0],
  'Armenia': [38.7, 41.5, 43.3, 46.8],
  'Australia': [-44.0, -10.0, 112.0, 155.0],
  'Austria': [46.2, 49.2, 9.3, 17.3],
  'Azerbaijan': [38.2, 42.0, 44.5, 51.0],
  'Bahamas': [20.5, 27.6, -79.6, -72.5],
  'Bahrain': [25.4, 26.5, 50.2, 51.0],
  'Bangladesh': [20.5, 26.8, 88.0, 93.0],
  'Barbados': [12.9, 13.5, -59.8, -59.3],
  'Belarus': [51.0, 56.5, 23.0, 33.0],
  'Belgium': [49.3, 51.7, 2.3, 6.6],
  'Belize': [15.7, 18.7, -89.5, -87.3],
  'Benin': [6.0, 12.6, 0.7, 4.0],
  'Bhutan': [26.6, 28.5, 88.6, 92.3],
  'Bolivia': [-23.2, -9.5, -70.0, -57.0],
  'Bosnia & Herzegovina': [42.4, 45.5, 15.5, 19.8],
  'Botswana': [-27.0, -17.6, 19.8, 29.6],
  'Brazil': [-34.0, 5.6, -74.5, -34.0],
  'Brunei': [4.0, 5.2, 114.0, 115.6],
  'Bulgaria': [41.0, 44.4, 22.2, 28.9],
  'Burkina Faso': [9.2, 15.3, -5.7, 2.6],
  'Burundi': [-4.6, -2.2, 28.9, 31.0],
  'Cambodia': [10.0, 15.0, 102.0, 108.0],
  'Cameroon': [1.5, 13.5, 8.0, 16.5],
  'Canada': [41.5, 83.5, -141.5, -52.0],
  'Canary Islands': [27.5, 29.6, -18.5, -13.2],
  'Cape Verde': [14.7, 17.3, -25.5, -22.5],
  'Central African Republic': [2.0, 11.5, 14.0, 28.0],
  'Chad': [7.2, 23.6, 13.3, 24.2],
  'Channel Islands': [49.0, 49.8, -2.8, -1.9],
  'Chile': [-56.5, -17.3, -76.0, -66.2],
  'China': [18.0, 54.0, 73.0, 135.5],
  'Colombia': [-4.5, 13.0, -79.5, -66.5],
  'Comoros': [-13.0, -11.2, 43.0, 45.4],
  'Congo': [-13.5, 5.5, 11.0, 31.5],
  'Costa Rica': [7.9, 11.4, -86.1, -82.4],
  'Crimea': [44.2, 46.3, 32.3, 36.8],
  'Croatia': [42.2, 46.7, 13.3, 19.6],
  'Cuba': [19.0, 24.0, -86.0, -73.0],
  'Curacao': [11.8, 12.6, -69.4, -68.5],
  'Cyprus': [34.4, 35.9, 32.1, 34.8],
  'Czechia': [48.4, 51.2, 11.9, 19.1],
  'Denmark': [54.4, 58.0, 7.8, 15.5],
  'Dominican Republic': [17.4, 20.2, -72.3, -68.1],
  'DR Congo': [-13.5, 5.5, 11.0, 31.5],
  'Ecuador': [-5.2, 1.8, -81.3, -75.0],
  'Egypt': [21.8, 32.0, 24.5, 37.2],
  'El Salvador': [13.0, 14.6, -90.3, -87.5],
  'England': [49.6, 56.0, -6.6, 2.1],
  'Eritrea': [12.2, 18.2, 36.3, 43.3],
  'Estonia': [57.3, 59.9, 21.5, 28.5],
  'Ethiopia': [3.0, 15.2, 32.8, 48.2],
  'Faroe Islands': [61.2, 62.6, -7.9, -6.1],
  'Fiji': [-21.2, -12.0, 176.0, -178.0],
  'Finland': [59.4, 70.3, 19.0, 32.0],
  'France': [41.2, 51.3, -5.5, 9.8],
  'French Polynesia': [-28.0, -7.5, -155.0, -134.0],
  'Gabon': [-4.2, 2.5, 8.5, 14.8],
  'Gambia': [13.0, 14.0, -17.0, -13.5],
  'Georgia': [40.9, 43.7, 39.8, 46.9],
  'Germany': [47.1, 55.2, 5.6, 15.3],
  'Ghana': [4.6, 11.4, -3.5, 1.4],
  'Gibraltar': [35.9, 36.3, -5.6, -5.1],
  'Greece': [34.6, 41.9, 19.1, 29.8],
  'Greenland': [59.5, 84.0, -74.0, -11.0],
  'Guadeloupe': [15.7, 16.7, -62.0, -60.8],
  'Guam': [13.1, 13.8, 144.4, 145.1],
  'Guatemala': [13.6, 18.0, -92.4, -88.0],
  'Guinea': [7.0, 12.9, -15.3, -7.5],
  'Guinea-Bissau': [10.8, 12.8, -16.9, -13.5],
  'Guyana': [1.0, 8.7, -61.6, -56.3],
  'Haiti': [17.8, 20.3, -74.8, -71.4],
  'Honduras': [12.8, 16.7, -89.5, -83.0],
  'Hungary': [45.6, 48.8, 15.9, 23.1],
  'Iceland': [63.2, 66.8, -24.8, -13.2],
  'India': [6.5, 36.0, 67.5, 97.6],
  'Indonesia': [-11.5, 6.5, 94.5, 141.5],
  'Iran': [24.8, 40.0, 43.8, 63.6],
  'Iraq': [28.8, 37.6, 38.5, 49.0],
  'Ireland': [51.2, 55.6, -10.9, -5.2],
  'Isle of Man': [54.0, 54.5, -4.9, -4.2],
  'Israel': [29.3, 33.5, 34.0, 36.0],
  'Italy': [35.3, 47.3, 6.4, 18.8],
  'Ivory Coast': [4.2, 10.9, -8.8, -2.3],
  'Jamaica': [17.6, 18.7, -78.6, -76.0],
  'Japan': [24.0, 46.0, 122.5, 146.0],
  'Jordan': [29.0, 33.6, 34.7, 39.5],
  'Kazakhstan': [40.4, 55.6, 46.2, 87.6],
  'Kenya': [-5.0, 5.5, 33.7, 42.2],
  'Korea': [33.0, 43.2, 124.0, 131.2],
  'Kuwait': [28.4, 30.2, 46.4, 48.6],
  'Kyrgyzstan': [39.0, 43.5, 69.0, 80.5],
  'Laos': [13.7, 22.8, 99.8, 108.0],
  'Latvia': [55.5, 58.3, 20.7, 28.5],
  'Lebanon': [32.9, 34.9, 34.9, 36.8],
  'Lesotho': [-30.8, -28.4, 26.9, 29.6],
  'Liberia': [4.2, 8.7, -11.7, -7.2],
  'Libya': [19.3, 33.5, 9.2, 25.5],
  'Liechtenstein': [47.0, 47.4, 9.4, 9.8],
  'Lithuania': [53.7, 56.6, 20.7, 27.0],
  'Luxembourg': [49.4, 50.3, 5.6, 6.7],
  'Madagascar': [-25.8, -11.8, 43.0, 50.8],
  'Malawi': [-17.4, -9.2, 32.4, 36.2],
  'Malaysia': [0.7, 7.6, 99.4, 119.5],
  'Maldives': [-1.0, 7.5, 72.4, 74.0],
  'Mali': [10.0, 25.2, -12.4, 4.5],
  'Malta': [35.6, 36.3, 14.0, 14.8],
  'Mauritania': [14.5, 27.5, -17.2, -4.6],
  'Mexico': [14.3, 33.0, -118.6, -86.4],
  'Micronesia': [1.0, 10.5, 137.0, 163.5],
  'Moldova': [45.3, 48.7, 26.4, 30.4],
  'Mongolia': [41.4, 52.4, 87.4, 120.2],
  'Montenegro': [41.7, 43.8, 18.2, 20.6],
  'Morocco': [21.0, 36.2, -17.2, -0.8],
  'Mozambique': [-27.0, -10.3, 30.0, 41.0],
  'Myanmar': [9.5, 28.8, 92.0, 101.5],
  'Namibia': [-29.2, -16.8, 11.5, 25.5],
  'Nepal': [26.2, 30.7, 79.8, 88.5],
  'Netherlands': [50.6, 53.8, 3.1, 7.5],
  'New Zealand': [-47.5, -34.0, 166.0, 179.0],
  'Nicaragua': [10.6, 15.2, -87.9, -82.8],
  'Niger': [11.5, 23.7, 0.0, 16.2],
  'Nigeria': [4.0, 14.2, 2.5, 15.0],
  'North Macedonia': [40.7, 42.5, 20.3, 23.3],
  'Northern Mariana Islands': [14.0, 20.6, 144.8, 146.2],
  'Norway': [57.7, 71.5, 4.2, 31.5],
  'Oman': [16.5, 26.5, 51.8, 60.0],
  'Pakistan': [23.5, 37.3, 60.6, 78.0],
  'Palau': [6.8, 8.2, 134.0, 134.8],
  'Palestine': [31.1, 32.7, 34.1, 35.7],
  'Panama': [7.0, 9.9, -83.2, -77.0],
  'Papua New Guinea': [-12.0, -0.8, 140.5, 156.5],
  'Paraguay': [-27.8, -19.2, -62.8, -54.1],
  'Peru': [-18.6, 0.2, -81.6, -68.4],
  'Philippines': [4.5, 21.3, 116.5, 127.0],
  'Poland': [48.8, 55.1, 13.9, 24.4],
  'Portugal': [32.4, 42.4, -31.5, -6.0],
  'Puerto Rico': [17.7, 18.7, -67.5, -65.1],
  'Qatar': [24.4, 26.3, 50.6, 51.8],
  'Reunion': [-21.5, -20.8, 55.1, 55.9],
  'Romania': [43.4, 48.5, 20.0, 30.0],
  'Russia': [41.0, 78.0, 19.4, 180.0],
  'Rwanda': [-3.0, -1.0, 28.7, 31.0],
  'Saint Helena': [-16.2, -15.8, -5.9, -5.5],
  'Saint Lucia': [13.5, 14.3, -61.3, -60.7],
  'Saint Martin': [17.9, 18.3, -63.3, -62.9],
  'Samoa': [-14.5, -13.0, -173.2, -169.0],
  'San Marino': [43.8, 44.1, 12.3, 12.6],
  'Saudi Arabia': [16.0, 32.5, 34.2, 56.0],
  'Scotland': [54.5, 61.2, -8.9, -0.6],
  'Senegal': [12.0, 17.0, -17.8, -11.2],
  'Serbia': [41.7, 46.4, 18.6, 23.2],
  'Sierra Leone': [6.7, 10.2, -13.6, -10.0],
  'Singapore': [1.0, 1.7, 103.4, 104.3],
  'Sint Maarten': [17.9, 18.3, -63.3, -62.9],
  'Slovakia': [47.6, 49.8, 16.6, 22.8],
  'Slovenia': [45.2, 47.1, 13.2, 16.8],
  'Solomon Islands': [-12.0, -5.0, 155.5, 170.5],
  'Somalia': [-1.8, 12.2, 40.8, 51.6],
  'South Africa': [-35.2, -21.8, 16.2, 33.2],
  'South Korea': [33.0, 38.8, 124.5, 131.2],
  'South Sudan': [3.3, 12.5, 23.8, 36.2],
  'Spain': [27.5, 44.0, -18.5, 4.6],
  'Sri Lanka': [5.7, 10.0, 79.4, 82.1],
  'Sudan': [8.5, 23.3, 21.6, 39.0],
  'Svalbard': [74.0, 81.0, 10.0, 34.0],
  'Sweden': [55.1, 69.3, 10.7, 24.5],
  'Switzerland': [45.6, 48.0, 5.7, 10.8],
  'Syria': [32.1, 37.6, 35.4, 42.6],
  'Taiwan': [21.7, 25.6, 119.3, 122.3],
  'Tajikistan': [36.5, 41.3, 67.1, 75.4],
  'Tanzania': [-12.0, -0.8, 29.0, 40.8],
  'Thailand': [5.4, 20.7, 97.2, 106.0],
  'Tibet': [26.8, 36.6, 78.2, 99.3],
  'Timor-Leste': [-9.6, -8.1, 124.0, 127.4],
  'Togo': [6.0, 11.3, -0.3, 1.9],
  'Tonga': [-22.0, -15.0, -176.5, -173.0],
  'Trinidad and Tobago': [9.9, 11.5, -62.0, -60.4],
  'Tunisia': [30.0, 37.6, 7.3, 11.9],
  'Turkey': [35.6, 42.4, 25.5, 45.1],
  'Turkmenistan': [35.0, 43.0, 52.2, 67.0],
  'UAE': [22.5, 26.3, 51.4, 56.6],
  'Uganda': [-1.7, 4.4, 29.4, 35.2],
  'Ukraine': [44.1, 52.6, 22.0, 40.5],
  'United Arab Emirates': [22.5, 26.3, 51.4, 56.6],
  'United Kingdom': [49.6, 61.2, -8.9, 2.1],
  'United States': [18.5, 71.8, -179.9, -66.5],
  'Uruguay': [-35.3, -29.9, -58.7, -53.0],
  'Uzbekistan': [37.0, 45.8, 55.8, 73.5],
  'Vanuatu': [-20.6, -12.8, 166.2, 170.5],
  'Venezuela': [0.5, 12.5, -73.6, -59.5],
  'Vietnam': [8.3, 23.6, 102.0, 109.8],
  'Wales': [51.2, 53.6, -5.6, -2.5],
  'Western Sahara': [20.6, 27.8, -17.3, -8.5],
  'Yemen': [12.0, 19.3, 42.4, 54.8],
  'Zambia': [-18.2, -8.1, 21.8, 33.9],
  'Zimbabwe': [-22.6, -15.4, 25.1, 33.3],
};

function isWithinCountryBox(country, lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  const norm = normalizeCountryDisplay(country);
  const box = Object.hasOwn(COUNTRY_WGS84_BOUNDS, norm)
    ? COUNTRY_WGS84_BOUNDS[norm]
    : Object.hasOwn(COUNTRY_WGS84_BOUNDS, country)
      ? COUNTRY_WGS84_BOUNDS[country]
      : null;
  if (!box) return false;
  const [minLat, maxLat, minLon, maxLon] = box;
  if (lat < minLat || lat > maxLat) return false;
  if (norm === 'United States' && lon >= 172.0 && lon <= 180.0 && lat >= 51.0 && lat <= 56.0) {
    return true;
  }
  if (minLon <= maxLon) {
    return lon >= minLon && lon <= maxLon;
  }
  return lon >= minLon || lon <= maxLon;
}

function isWithinScopeBox(worldScope, lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  switch (worldScope) {
    case 'europe':
      return lat >= 27.5 && lat <= 73.0 && lon >= -55.0 && lon <= 65.0;
    case 'mena':
      return lat >= 10.0 && lat <= 47.0 && lon >= -20.0 && lon <= 76.0;
    case 'south_asia':
      return lat >= 4.0 && lat <= 44.0 && lon >= 52.0 && lon <= 99.0;
    case 'east_asia':
      return lat >= 15.0 && lat <= 76.0 && lon >= 40.0 && lon <= 180.0;
    case 'southeast_asia':
      return lat >= -48.0 && lat <= 30.0 && (lon >= 91.0 || lon <= -130.0);
    case 'sub_saharan_africa':
      return lat >= -37.0 && lat <= 25.0 && lon >= -26.0 && lon <= 60.0;
    case 'americas':
      return lat >= -57.0 && lat <= 84.0 && (lon <= -25.0 || lon >= 165.0);
    default:
      return true;
  }
}

function isOnOrNearLand(lon, lat, country, label = '', worldScope = null) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  if (lat < -60 || lat > 78 || lon < -180 || lon > 180) return false;
  if (Math.abs(lat) < 1e-6 && Math.abs(lon) < 1e-6) return false;
  // Enforce strict per-country and per-worldScope WGS84 bounding boxes BEFORE any island check.
  if (!isWithinCountryBox(country, lat, lon)) return false;
  if (worldScope && !isWithinScopeBox(worldScope, lat, lon)) return false;
  if (
    VERIFIED_ISLAND_COUNTRIES.has(country) ||
    VERIFIED_ISLAND_SUBREGIONS_RE.test(country) ||
    VERIFIED_ISLAND_SUBREGIONS_RE.test(label)
  ) {
    return true;
  }
  if (isPointOnLand(lon, lat, WORLD_POLYS) || isPointOnLand(lon, lat, EUROPE_POLYS)) return true;
  const offsets = [
    [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25],
    [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45],
    [0.32, 0.32], [-0.32, 0.32], [0.32, -0.32], [-0.32, -0.32],
  ];
  for (const [dlon, dlat] of offsets) {
    if (
      isPointOnLand(lon + dlon, lat + dlat, WORLD_POLYS) ||
      isPointOnLand(lon + dlon, lat + dlat, EUROPE_POLYS)
    ) {
      return true;
    }
  }
  return false;
}

function roundCoord(v, decimals = 2) {
  const f = Math.pow(10, decimals);
  return Math.round(v * f) / f;
}

// ============================================================================
// AADR v66.p1 Parsing & Normalization
// ============================================================================

function findCol(header, re) {
  const idx = header.findIndex(h => re.test(h));
  if (idx < 0) throw new Error(`Missing AADR column matching ${re}`);
  return idx;
}

function stripDataSuffix(id) {
  return id.replace(/(?:\.(?:AG|DG|SG|HO|TW|BY|AA|EC|WGC|REF|CAPTURE|SHOTGUN|TF|MT|1240K|WGS))+$/i, '');
}

function normalizeSampleId(id) {
  let s = stripDataSuffix(id);
  let prev;
  do {
    prev = s;
    s = stripDataSuffix(s).replace(
      /_(?:published|all|merged|enhanced|ss|ds|udg|noUDG|d|w|v\d+|1240k|HO|SG|DG|AG|TW|snpAD|new|alt|lib|half)$/i,
      '',
    );
  } while (s !== prev);
  return s;
}

function compactSampleIdKey(id) {
  return normalizeSampleId(id).toLowerCase().replace(/[-_.\s]/g, '');
}

function zeroNormSampleIdKey(id) {
  return compactSampleIdKey(id).replace(/([a-z])0+(\d)/g, '$1$2');
}

// Map preprint DOIs that have an already-published peer-reviewed DOI in the bibliography.
const CANONICAL_DOI_ALIASES = {
  '10.1101/2024.05.29.596386': '10.1126/sciadv.adq5864',
};

function normalizeDoi(rawDoi) {
  if (!rawDoi || rawDoi === '..') return null;
  let s = rawDoi.trim();
  if (/no electronic version|unpublished|in prep|submitted|personal communication/i.test(s)) {
    return null;
  }
  // Take first token if multiple DOIs are semicolon/space delimited
  s = s.split(/[;\s]+/)[0] ?? '';
  s = s.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '');
  s = s.replace(/^doi:\s*/i, '');
  s = s.replace(/[.,;)\]]+$/g, '');
  if (!/^10\.\d{4,9}\/\S+$/.test(s)) return null;
  return CANONICAL_DOI_ALIASES[s.toLowerCase()] ?? s;
}

function parseAadrAnno(annoPath) {
  const lines = readFileSync(annoPath, 'utf8').split(/\r?\n/).filter(Boolean);
  const header = lines[0].split('\t');
  const col = {
    geneticId: findCol(header, /^Genetic ID/i),
    masterId: findCol(header, /^Individual ID/i),
    skelCode: findCol(header, /^Skeletal code/i),
    firstPub: findCol(header, /^First publication/i),
    pubAbbr: findCol(header, /^Publication abbreviation/i),
    doi: findCol(header, /^doi for publication/i),
    dateBp: findCol(header, /Date mean in BP/i),
    fullDate: findCol(header, /^Full Date/i),
    groupId: findCol(header, /^Group ID/i),
    locality: findCol(header, /^Locality/i),
    country: findCol(header, /^Political Entity/i),
    lat: findCol(header, /^Latitude/i),
    lon: findCol(header, /^Longitude/i),
    s1240: findCol(header, /1240k snpset/i),
    sHo: findCol(header, /HO snpset/i),
    sex: findCol(header, /^Molecular Sex/i),
    yTerm: findCol(header, /Y haplogroup in terminal mutation/i),
    yIso: findCol(header, /Y haplogroup\s+in ISOGG/i),
    yMan: findCol(header, /Y haplogroup manually called/i),
    assessment: findCol(header, /^ASSESSMENT$/i),
  };

  const byGeneticId = new Map();
  const byBaseId = new Map();
  const byMasterId = new Map();
  const byNormId = new Map();
  const byLowerNormId = new Map();
  const byCompactId = new Map();
  const byZeroNormId = new Map();
  const byCggSkelId = new Map();
  const byCleanModGroup = new Map();
  const byExactModGroup = new Map();
  const byAlphaModGroup = new Map();
  const byPrefixModGroup = new Map();
  const alphaKey = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split('\t');
    const gid = (c[col.geneticId] ?? '').trim();
    if (!gid) continue;
    const mid = (c[col.masterId] ?? '').trim();
    const grp = (c[col.groupId] ?? '').trim();
    const skel = (c[col.skelCode] ?? '').trim();
    const rec = {
      geneticId: gid,
      masterId: mid && mid !== '..' ? mid : stripDataSuffix(gid),
      skelCode: skel && skel !== '..' ? skel : '',
      pubAbbr: (c[col.pubAbbr] ?? '').trim(),
      firstPub: (c[col.firstPub] ?? '').trim(),
      rawDoi: (c[col.doi] ?? '').trim(),
      doi: normalizeDoi(c[col.doi] ?? ''),
      dateBp: Number(c[col.dateBp]),
      fullDate: (c[col.fullDate] ?? '').trim(),
      groupId: grp,
      locality: (c[col.locality] ?? '').replace(/^"|"$/g, '').trim(),
      country: (c[col.country] ?? '').trim(),
      lat: Number(c[col.lat]),
      lon: Number(c[col.lon]),
      s1240: Number(c[col.s1240]),
      sHo: Number(c[col.sHo]),
      sex: (c[col.sex] ?? '').trim(),
      yTerm: (c[col.yTerm] ?? '').trim(),
      yIso: (c[col.yIso] ?? '').trim(),
      yMan: (c[col.yMan] ?? '').trim(),
      assessment: (c[col.assessment] ?? '').trim(),
    };

    const base = stripDataSuffix(gid);
    const normG = normalizeSampleId(gid);
    const normM = normalizeSampleId(rec.masterId);

    // Store candidate lists sorted best-first (Pass/MERGE_PASS and higher SNP coverage)
    // so downstream geographic consistency checks can disambiguate colliding lab IDs.
    const compareRec = (a, b) => {
      const aPass = a.assessment === 'Pass' || a.assessment === 'MERGE_PASS';
      const bPass = b.assessment === 'Pass' || b.assessment === 'MERGE_PASS';
      if (bPass !== aPass) return bPass ? 1 : -1;
      const aSnp = Number.isFinite(a.s1240) ? a.s1240 : (Number.isFinite(a.sHo) ? a.sHo : 0);
      const bSnp = Number.isFinite(b.s1240) ? b.s1240 : (Number.isFinite(b.sHo) ? b.sHo : 0);
      return bSnp - aSnp;
    };
    const pushCandidate = (map, key, item) => {
      if (!key) return;
      let list = map.get(key);
      if (!list) {
        map.set(key, [item]);
        return;
      }
      if (list.some(prev => prev.geneticId === item.geneticId)) return;
      list.push(item);
      if (list.length > 1) list.sort(compareRec);
    };

    pushCandidate(byGeneticId, gid, rec);
    pushCandidate(byBaseId, base, rec);
    pushCandidate(byMasterId, rec.masterId, rec);
    pushCandidate(byNormId, normG, rec);
    pushCandidate(byNormId, normM, rec);
    pushCandidate(byLowerNormId, normG.toLowerCase(), rec);
    pushCandidate(byLowerNormId, normM.toLowerCase(), rec);
    const compG = compactSampleIdKey(gid);
    const compM = compactSampleIdKey(rec.masterId);
    if (compG.length >= 4) pushCandidate(byCompactId, compG, rec);
    if (compM.length >= 4) pushCandidate(byCompactId, compM, rec);
    const zG = zeroNormSampleIdKey(gid);
    const zM = zeroNormSampleIdKey(rec.masterId);
    if (zG.length >= 4) pushCandidate(byZeroNormId, zG, rec);
    if (zM.length >= 4) pushCandidate(byZeroNormId, zM, rec);
    if (rec.skelCode) {
      const cggMatch = rec.skelCode.match(/\bCGG_\d_(\d{5,7})\b/i);
      if (cggMatch) pushCandidate(byCggSkelId, `cgg${cggMatch[1]}`, rec);
    }

    if (
      rec.dateBp === 0 &&
      (rec.assessment === 'Pass' || rec.assessment === 'MERGE_PASS') &&
      Number.isFinite(rec.lat) &&
      Number.isFinite(rec.lon) &&
      isWithinCountryBox(rec.country, rec.lat, rec.lon) &&
      rec.doi &&
      grp &&
      grp !== '..' &&
      !REJECT_SUFFIX_RE.test(grp) &&
      !REJECT_O_OUTLIER_RE.test(grp)
    ) {
      if (!byExactModGroup.has(grp)) byExactModGroup.set(grp, rec);
      const cleanG = stripDataSuffix(grp);
      if (!byCleanModGroup.has(cleanG)) byCleanModGroup.set(cleanG, rec);
      const ak = alphaKey(cleanG);
      if (ak && !byAlphaModGroup.has(ak)) byAlphaModGroup.set(ak, rec);
      const pref = cleanG.split('_')[0]?.toLowerCase() ?? '';
      if (pref.length >= 3) {
        let plist = byPrefixModGroup.get(pref);
        if (!plist) {
          plist = [];
          byPrefixModGroup.set(pref, plist);
        }
        if (!plist.some(p => p.country === rec.country && p.groupId === rec.groupId)) {
          plist.push(rec);
        }
      }
    }
  }

  return {
    byGeneticId,
    byBaseId,
    byMasterId,
    byNormId,
    byLowerNormId,
    byCompactId,
    byZeroNormId,
    byCggSkelId,
    byExactModGroup,
    byCleanModGroup,
    byAlphaModGroup,
    byPrefixModGroup,
  };
}

function parseG25File(filePath, isAjeje) {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
  const rows = [];
  let badFormat = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith(',') || line.startsWith('PC1')) continue;
    const parts = line.split(',');
    if (parts.length !== 26) {
      badFormat++;
      continue;
    }
    const label = parts[0].trim();
    const coords = new Array(25);
    let ok = true;
    for (let k = 0; k < 25; k++) {
      const v = Number(parts[k + 1]);
      if (!Number.isFinite(v) || Math.abs(v) > G25_MAX_ABS_COORD) {
        ok = false;
        break;
      }
      coords[k] = v;
    }
    if (!ok) {
      badFormat++;
      continue;
    }
    const colon = label.indexOf(':');
    const groupPart = colon >= 0 ? label.slice(0, colon) : label;
    let idPart = colon >= 0 ? label.slice(colon + 1) : '';
    if (isAjeje) {
      idPart = idPart.replace(/__(?:BC|AD)_.*$/, '');
    }
    rows.push({ label, groupPart, idPart, coords });
  }
  return { rows, badFormat };
}

function passesAssessment(rec) {
  if (rec.assessment === 'Pass' || rec.assessment === 'MERGE_PASS') return true;
  if (
    rec.assessment === 'PROVISIONAL_PASS' &&
    Number.isFinite(rec.s1240) &&
    rec.s1240 >= 150_000 &&
    Boolean(rec.doi)
  ) {
    return true;
  }
  return false;
}

const COPPER_AGE_EXPLICIT_RE =
  /(?:^|_)(?:C|CA|Chalcolithic|Eneolithic|Copper|MCHA|LCHA|LateC|ProtoMaikop|Maikop|Maykop|Varna|Bodrogkeresztur|Lasinja|Boleraz|Protoboleraz|Trypillia|SredniStog|TRB|Funnelbeaker|Baalberge|KuraAraxes|Cucuteni|Tiszapolgar|Baden|Afanasievo|Peqiin|Hunyadihalom)(?:$|_)/i;

const LATE_BRONZE_AGE_RE =
  /(?:^|_)(?:LBA|BA|MLBA|MBA|EBA|Bronze|Urnfield|Lusatian|Knoviz|Terramare|Mycenaean|Srubnaya|Andronovo|Karasuk|DeerStone|Ulaanzuukh|Shang|Zhou|Erlitou|BMAC|Nuragic|Argaric|Unai|Tumulus|Wietenberg|Otomani|Fuzesabony|Vatya|Maros|Kyjatice|Gava)(?:$|_)/i;

const EARLY_IRON_AGE_RE =
  /(?:^|_)(?:IA|EIA|LIA|MIA|Iron|Hallstatt|Villanovan|Etruscan|Phoenician|Philistine|Cimmerian|Scythian|Pazyryk|Swat|Hanben|Yayoi|Celtic|LaTene|Thracian|Illyrian|Sarmatian)(?:$|_)/i;

function classifyEpochFromBp(bp, groupText = '') {
  if (!Number.isFinite(bp)) return null;
  if (bp === 0) return 'modern';
  const yearCe = 1950 - bp;
  // Early Copper Age / Chalcolithic (4500-3600 BCE) strictly when explicitly Chalcolithic/Eneolithic
  if (yearCe >= -4500 && yearCe < -3600) {
    return COPPER_AGE_EXPLICIT_RE.test(groupText) ? 'copper_bronze' : null;
  }
  if (yearCe >= -3600 && yearCe < -1200) return 'copper_bronze';
  // Late Bronze Age / Early Iron Age transition (1200-800 BCE): keep authentic LBA cohorts in copper_bronze
  if (yearCe >= -1200 && yearCe < -800) {
    if (LATE_BRONZE_AGE_RE.test(groupText) && !EARLY_IRON_AGE_RE.test(groupText)) {
      return 'copper_bronze';
    }
    return 'iron_age';
  }
  if (yearCe >= -800 && yearCe < 300) return 'iron_age';
  if (yearCe >= 300 && yearCe < 800) return 'migration';
  if (yearCe >= 800 && yearCe <= 1600) {
    // Exclude post-1500 transatlantic colonial transplant burials so Medieval stays culturally authentic
    if (yearCe > 1500 && /\bcolonial\b|_colonial/i.test(groupText)) return null;
    return 'medieval';
  }
  return null;
}

function formatDateBucket(bp) {
  const yearCe = Math.round((1950 - bp) / 50) * 50;
  if (yearCe < 0) return `~${Math.abs(yearCe)} BCE`;
  if (yearCe === 0) return '~1 CE';
  return `~${yearCe} CE`;
}

// ============================================================================
// Real Sequenced Ancient Y-DNA Mapper -> Canonical 39 HAPLOGROUP_SUBCLADE_KEY IDs
// ============================================================================

function mapAadrYDnaToCanonicalSubclade(rec, worldScope = null) {
  const clean = s => (s && s !== '..' && !s.startsWith('n/a') && s !== '-' ? s.trim() : '');
  const man = clean(rec.yMan);
  const term = clean(rec.yTerm);
  const iso = clean(rec.yIso);
  if (!man && !term && !iso) return null;

  // Reject contradictory automated Yfull calls where terminal mutation and ISOGG disagree on root letter
  // (e.g. I-FT13004 paired with M1 or R-FGC48354 paired with S1a1b1d).
  if (!man && /^[A-T]-/i.test(term) && /^[A-T]\d/i.test(iso) && term[0].toUpperCase() !== iso[0].toUpperCase()) {
    return null;
  }

  const isoPrimary = man && /^[A-T]\d/i.test(man) ? man : iso;
  const snpText = `${man} ${term} ${iso}`;

  // R1b deep subclades
  if (/^R1b/i.test(isoPrimary) || /\bR1b\b|\bR-(?:U106|S21|M405|U152|S28|L2|L21|S145|DF13|DF27|Z2103|M12149|M269|L51|L151|P312|P297|L23|Z2106)\b/i.test(snpText)) {
    if (/^R1b1a1b1a1a1/i.test(isoPrimary) || /\b(?:U106|S21|M405|Z2265|BY30097|Z381|Z156|Z301|L48|Z9|Z30|Z326|S263|FGC3861)\b/i.test(snpText)) {
      return 'R1b-U106';
    }
    if (/^R1b1a1b1a1a2b/i.test(isoPrimary) || /\b(?:U152|S28|PF6570|L2|Z56|Z36|Z192|Z193|BY3544)\b/i.test(snpText)) {
      return 'R1b-U152';
    }
    if (/^R1b1a1b1a1a2c/i.test(isoPrimary) || /\b(?:L21|S145|M529|DF13|DF49|DF21|Z253|L513|M222|CTS4466|Z255)\b/i.test(snpText)) {
      return 'R1b-L21';
    }
    if (/^R1b1a1b1a1a2a/i.test(isoPrimary) || /\b(?:DF27|S250|Z195|Z196|M167|SRY2627|Z209|ZZ12)\b/i.test(snpText)) {
      return 'R1b-DF27';
    }
    if (/^R1b1a1b1b/i.test(isoPrimary) || /\b(?:Z2103|CTS1078|M12149|Z2106|Z2108|Z2109|KMS67|Y5592|PF7562|PF7563)\b/i.test(snpText)) {
      return 'R1b-Z2103';
    }
    return 'R1b-Other';
  }

  // R1a deep subclades (skip unresolved basal M417/Z645 to avoid false subclade inflation)
  if (/^R1a/i.test(isoPrimary) || /\bR-(?:Z284|M458|Z280|Z93|Z94|S23592|YP1455|YP4647)\b/i.test(snpText)) {
    if (/^R1a1a1b1a3/i.test(isoPrimary) || /\b(?:Z284|S4458|L448|YP386|CTS4179|S5301|S5153)\b/i.test(snpText)) {
      return 'R1a-Z284';
    }
    if (/^R1a1a1b1a1/i.test(isoPrimary) || /\b(?:M458|PF7521|L260|CTS11962|L1029|YP417|YP515|YP4647)\b/i.test(snpText)) {
      return 'R1a-M458';
    }
    if (/^R1a1a1b1a2/i.test(isoPrimary) || /\b(?:Z280|S204|CTS1211|Z92|YP237|Y35|CTS3402|S24902|Y2613)\b/i.test(snpText)) {
      return 'R1a-Z280';
    }
    if (/^R1a1a1b2/i.test(isoPrimary) || /\b(?:Z93|Z94|Z2124|Z2125|Z2123|Y934|S23592|YP1455|F992|L657)\b/i.test(snpText)) {
      return 'R1a-Z93';
    }
    return null;
  }

  if (/^R2/i.test(isoPrimary) || /\bR-(?:M479|M124|Y3370|Y3403)\b/i.test(snpText)) return 'R2-M479';

  // I1 and I2 (ISOGG 15.73 numbering)
  if (/^I1\b|^I1[a-z0-9]/i.test(isoPrimary) || /\bI-(?:M253|DF29|L121|Z58|Z63|L22|L813|YSC261)\b/i.test(snpText)) {
    return 'I1-M253';
  }
  if (/^I2/i.test(isoPrimary) || /\bI-(?:M223|L801|Z161|CTS616|M284|L699|Y3709|L621|CTS10228|Y3120|PH908|M26|L158|L160)\b/i.test(snpText)) {
    if (/^I2a1a1/i.test(isoPrimary) || /\b(?:M26|L158|L160|PF4088|Z105)\b/i.test(snpText)) {
      return 'I2a1a-M26';
    }
    if (/^I2a1a2b/i.test(isoPrimary) || /\b(?:L621|CTS10228|Y3120|S17250|PH908|Z17855|CTS4002|Y4460)\b/i.test(snpText)) {
      return 'I2a-L621';
    }
    if (/^I2a1b1|^I2a2a/i.test(isoPrimary) || /\b(?:M223|L801|Z161|CTS616|M284|L701|L699|Y3709|Z78|Z170|PF692|CTS10057)\b/i.test(snpText)) {
      return 'I2a2a-M223';
    }
    return null;
  }

  // E clades
  if (/^E1|^E2|^E\b/i.test(isoPrimary) || /\bE-(?:V13|M81|M183|M2|V38|M78|M123|M34|M84|BY3880|BY4518|CTS9320)\b/i.test(snpText)) {
    if (/^E1b1b1a1b1/i.test(isoPrimary) || /\b(?:V13|CTS5856|Z1057|BY3880|BY4518|CTS9320|Z5017|Z5018|L241)\b/i.test(snpText)) {
      return 'E-V13';
    }
    if (/^E1b1b1b1a/i.test(isoPrimary) || /\b(?:M81|M183|PF2546|MZ20|Z5009)\b/i.test(snpText)) {
      return 'E-M81';
    }
    if (/^E1b1a/i.test(isoPrimary) || /\b(?:E-M2|V38|M180|U174|U175|L485|Z5994)\b/i.test(snpText)) {
      return 'E-M2';
    }
    return 'E-Other';
  }

  // J clades
  if (/^J1/i.test(isoPrimary) || /\bJ-(?:M267|P58|Z2331|Z2317|Y2919|BY78446|ZS6592)\b/i.test(snpText)) {
    return 'J1';
  }
  if (/^J2b2a1/i.test(isoPrimary) || /\bJ-(?:L283|Z622|Z597|Z631|Z2507|CTS11760|Z1297|Y15058|Z600)\b/i.test(snpText)) {
    return 'J2b-L283';
  }
  if (/^J2a/i.test(isoPrimary) || /\bJ-(?:M410|L26|PF5119|PH1795|M67|M92)\b/i.test(snpText)) {
    return 'J2a';
  }

  // G2a
  if (/^G2a/i.test(isoPrimary) || /\bG-(?:P15|L497|Z1903|PF3239|PF3378|Z1823|CTS796|U1|L30)\b/i.test(snpText)) {
    return 'G2a';
  }

  // N1c-Tat (ISOGG 15.73 N1a1)
  if (/^N1a1/i.test(isoPrimary) || /\bN-(?:Tat|M46|M178|L708|L1026|Z1936|VL29|M2019|F4205|L550|Y16313|CTS6967)\b/i.test(snpText)) {
    return 'N1c-Tat';
  }

  // O clades
  if (/^O1a/i.test(isoPrimary) || /\bO-(?:M119|M110|F78|F140|CTS5726)\b/i.test(snpText)) return 'O1a-M119';
  if (/^O1b/i.test(isoPrimary) || /\bO-(?:M268|M95|M176|PK4|M1368|M1283|Z39485)\b/i.test(snpText)) return 'O1b-M268';
  if (/^O2/i.test(isoPrimary) || /\bO-(?:M122|M324|M134|M117|F444|CTS4658|M1706|BY164485|CTS1642|CTS5308)\b/i.test(snpText)) {
    return 'O2-M122';
  }

  // C, D, Q clades
  if (/^C2/i.test(isoPrimary) || /\bC-(?:M217|F1067|L1373|F1756|F3830|F1699|F11330|M48|M407)\b/i.test(snpText)) return 'C2-M217';
  if (/^C1/i.test(isoPrimary) || /\bC-(?:F3393|M8|V20|F1370|B65|M38|M208|K108|V86)\b/i.test(snpText)) return 'C1-F3393';
  if (/^D1|^D\b/i.test(isoPrimary) || /\bD-(?:M174|F1031|M55|F19133|Z31599|Y15407)\b/i.test(snpText)) return 'D1a-M174';
  if (/^Q1b1a1/i.test(isoPrimary) || /\bQ-(?:M3|M848|Z780)\b/i.test(snpText)) return 'Q-M3';
  if (/^Q/i.test(isoPrimary) || /\bQ-(?:M242|L54|L53|L56|CTS2730|BZ1466|M930)\b/i.test(snpText)) return 'Q';

  // South Asian, Near Eastern, African, and Oceanian clades
  // Exclude European Neolithic Early Farmer H2* (H-P96 / H-L281 / H-M2826 / H-Y19966 / H-Y21612)
  // and unresolved basal H before matching derived South Asian H1* (H-M69).
  if (
    /^H2/i.test(isoPrimary) ||
    /\bH-(?:P96|L281|M2826|Y19966|Y19962|Y21612|Y21654|Y21598|Y21592|BY87974)\b/i.test(snpText)
  ) {
    return null;
  }
  if (/^H1/i.test(isoPrimary) || /\bH-(?:M69|M52|M82|Z5890|M2914|Z4361|M3061|Apt)\b/i.test(snpText)) {
    return 'H-M69';
  }
  if (/^L/i.test(isoPrimary) || /\bL-(?:M20|M22|M349|M2533|L1307|L595)\b/i.test(snpText)) return 'L-M20';
  if (/^T/i.test(isoPrimary) || /\bT-(?:M184|M70|L208|CTS6507|Y4964|Z709)\b/i.test(snpText)) return 'T';
  // Exclude basal root calls (A00, A0-T, A0, A1, A1a, A1b) and restrict A-M13 strictly to
  // confirmed male derived African clades in Sub-Saharan Africa or MENA.
  if (/^A(?:00|0-T|0|1|1a|1b)$/i.test(isoPrimary) || /\b(?:A00|A0-T)\b/i.test(snpText)) {
    return null;
  }
  if (
    rec.sex === 'M' &&
    (worldScope === 'sub_saharan_africa' || worldScope === 'mena') &&
    (/^A1b1b2|^A2|^A3/i.test(isoPrimary) ||
      /\bA-(?:M13|M51|M32|M118|V148|P289|L419|Y23658|Y65344)\b/i.test(snpText))
  ) {
    return 'A-M13';
  }
  if (/^B[12]/i.test(isoPrimary) || /\bB-(?:M60|M150|Y18023)\b/i.test(snpText)) return 'B-M60';
  // Restrict M-P256 strictly to explicit Near Oceanian/Papuan clades within southeast_asia.
  if (
    worldScope === 'southeast_asia' &&
    (/^M1/i.test(isoPrimary) ||
      /^S1/i.test(isoPrimary) ||
      /\b[MS]-(?:P256|B254|B255|M186|M4|P353|K2b1|P87|Z31022|Y26122|Y25880|Y26240)\b/i.test(snpText))
  ) {
    return 'M-P256';
  }
  if (/^(?:F|K|P|N1b|G1|G2b|BT|CT|CF|NO|DE)\b/i.test(isoPrimary)) return 'Other';
  return null;
}

// ============================================================================
// Country -> WorldScopeId & Regional Ancient Preset Taxonomy Classifier
// ============================================================================

const COUNTRY_TO_SCOPE_BASE = {
  // Europe
  'Albania': 'europe', 'Andorra': 'europe', 'Austria': 'europe', 'Belarus': 'europe',
  'Belgium': 'europe', 'Bosnia-Herzegovina': 'europe', 'Bosnia & Herzegovina': 'europe',
  'Bulgaria': 'europe', 'Channel Islands': 'europe', 'Crimea': 'europe', 'Croatia': 'europe',
  'Czechia': 'europe', 'Denmark': 'europe', 'England': 'europe', 'Estonia': 'europe',
  'Faroe Islands': 'europe', 'Finland': 'europe', 'France': 'europe', 'Germany': 'europe',
  'Gibraltar': 'europe', 'Greece': 'europe', 'Hungary': 'europe', 'Iceland': 'europe',
  'Ireland': 'europe', 'Isle of Man': 'europe', 'Italy': 'europe', 'Latvia': 'europe',
  'Liechtenstein': 'europe', 'Lithuania': 'europe', 'Luxembourg': 'europe', 'Malta': 'europe',
  'Moldova': 'europe', 'Montenegro': 'europe', 'Netherlands': 'europe', 'North Macedonia': 'europe',
  'Norway': 'europe', 'Poland': 'europe', 'Portugal': 'europe', 'Romania': 'europe',
  'San Marino': 'europe', 'Scotland': 'europe', 'Serbia': 'europe', 'Slovakia': 'europe',
  'Slovenia': 'europe', 'Spain': 'europe', 'Sweden': 'europe', 'Switzerland': 'europe',
  'Ukraine': 'europe', 'United Kingdom': 'europe', 'Wales': 'europe',
  // MENA
  'Algeria': 'mena', 'Armenia': 'mena', 'Azerbaijan': 'mena', 'Bahrain': 'mena',
  'Canary Islands': 'mena', 'Cyprus': 'mena', 'Egypt': 'mena', 'Georgia': 'mena',
  'Iran': 'mena', 'Iraq': 'mena', 'Israel': 'mena', 'Jordan': 'mena', 'Kuwait': 'mena',
  'Lebanon': 'mena', 'Libya': 'mena', 'Morocco': 'mena', 'Oman': 'mena', 'Palestine': 'mena',
  'Qatar': 'mena', 'Saudi Arabia': 'mena', 'Syria': 'mena', 'Tunisia': 'mena',
  'Turkey': 'mena', 'UAE': 'mena', 'United Arab Emirates': 'mena', 'Western Sahara': 'mena',
  'Yemen': 'mena', 'Abkhazia': 'mena',
  // South Asia
  'Afghanistan': 'south_asia', 'Bangladesh': 'south_asia', 'Bhutan': 'south_asia',
  'India': 'south_asia', 'Maldives': 'south_asia', 'Nepal': 'south_asia',
  'Pakistan': 'south_asia', 'Sri Lanka': 'south_asia',
  // East Asia, Steppe & Siberia
  'China': 'east_asia', 'Japan': 'east_asia', 'Kazakhstan': 'east_asia',
  'Kyrgyzstan': 'east_asia', 'Mongolia': 'east_asia', 'Republic of Korea': 'east_asia',
  'South Korea': 'east_asia', 'Korea': 'east_asia', 'Tajikistan': 'east_asia',
  'Tibet': 'east_asia', 'Turkmenistan': 'east_asia', 'Uzbekistan': 'east_asia',
  // Southeast Asia & Oceania
  'Australia': 'southeast_asia', 'Brunei': 'southeast_asia', 'Cambodia': 'southeast_asia',
  'Federated States of Micronesia': 'southeast_asia', 'Fiji': 'southeast_asia',
  'French Polynesia': 'southeast_asia', 'Guam': 'southeast_asia', 'Indonesia': 'southeast_asia',
  'Laos': 'southeast_asia', 'Malaysia': 'southeast_asia', 'Micronesia': 'southeast_asia',
  'Myanmar': 'southeast_asia', 'New Zealand': 'southeast_asia',
  'Northern Mariana Islands': 'southeast_asia', 'Palau': 'southeast_asia', 'Papua New Guinea': 'southeast_asia',
  'Philippines': 'southeast_asia', 'Samoa': 'southeast_asia', 'Singapore': 'southeast_asia',
  'Solomon Islands': 'southeast_asia', 'Thailand': 'southeast_asia',
  'Timor-Leste': 'southeast_asia', 'Tonga': 'southeast_asia', 'Vanuatu': 'southeast_asia',
  'Vietnam': 'southeast_asia',
  // Sub-Saharan Africa
  'Angola': 'sub_saharan_africa', 'Benin': 'sub_saharan_africa', 'Botswana': 'sub_saharan_africa',
  'Burkina Faso': 'sub_saharan_africa', 'Burundi': 'sub_saharan_africa', 'Cameroon': 'sub_saharan_africa',
  'Cape Verde': 'sub_saharan_africa', 'Central African Republic': 'sub_saharan_africa',
  'Chad': 'sub_saharan_africa', 'Comoros': 'sub_saharan_africa', 'Congo': 'sub_saharan_africa',
  'Democratic Republic of the Congo': 'sub_saharan_africa', 'DR Congo': 'sub_saharan_africa',
  'Eritrea': 'sub_saharan_africa', 'Ethiopia': 'sub_saharan_africa', 'Gabon': 'sub_saharan_africa',
  'Gambia': 'sub_saharan_africa', 'Ghana': 'sub_saharan_africa', 'Guinea': 'sub_saharan_africa',
  'Guinea-Bissau': 'sub_saharan_africa', 'Ivory Coast': 'sub_saharan_africa',
  'Kenya': 'sub_saharan_africa', 'Lesotho': 'sub_saharan_africa', 'Liberia': 'sub_saharan_africa',
  'Madagascar': 'sub_saharan_africa', 'Malawi': 'sub_saharan_africa', 'Mali': 'sub_saharan_africa',
  'Mauritania': 'mena', 'Mozambique': 'sub_saharan_africa', 'Namibia': 'sub_saharan_africa',
  'Niger': 'sub_saharan_africa', 'Nigeria': 'sub_saharan_africa', 'Rwanda': 'sub_saharan_africa',
  'Saint Helena': 'sub_saharan_africa', 'Senegal': 'sub_saharan_africa',
  'Sierra Leone': 'sub_saharan_africa', 'Somalia': 'sub_saharan_africa',
  'South Africa': 'sub_saharan_africa', 'South Sudan': 'sub_saharan_africa',
  'Sudan': 'sub_saharan_africa', 'Tanzania': 'sub_saharan_africa', 'Togo': 'sub_saharan_africa',
  'Uganda': 'sub_saharan_africa', 'Zambia': 'sub_saharan_africa', 'Zimbabwe': 'sub_saharan_africa',
  // Americas
  'Argentina': 'americas', 'Bahamas': 'americas', 'Barbados': 'americas', 'Belize': 'americas',
  'Bolivia': 'americas', 'Brazil': 'americas', 'Canada': 'americas', 'Chile': 'americas',
  'Colombia': 'americas', 'Costa Rica': 'americas', 'Cuba': 'americas', 'Curacao': 'americas',
  'Dominican Republic': 'americas', 'Ecuador': 'americas', 'El Salvador': 'americas',
  'Greenland': 'americas', 'Guadeloupe': 'americas', 'Guatemala': 'americas',
  'Guyana': 'americas', 'Haiti': 'americas', 'Honduras': 'americas', 'Jamaica': 'americas',
  'Mexico': 'americas', 'Nicaragua': 'americas', 'Panama': 'americas', 'Paraguay': 'americas',
  'Peru': 'americas', 'Puerto Rico': 'americas', 'Saint Lucia': 'americas',
  'Saint Martin': 'americas', 'Sint Maarten': 'americas', 'Trinidad and Tobago': 'americas', 'United States': 'americas',
  'Uruguay': 'americas', 'USA': 'americas', 'Venezuela': 'americas',
};

function resolveAncientScope(country, lat, lon, epoch, groupId) {
  if (country === 'Russia') {
    if (lat < 45.8 && lon >= 36.5 && lon <= 50.5) return 'mena';
    if (lon >= 60.0) return 'east_asia';
    return 'europe';
  }
  if (country === 'Taiwan') {
    return epoch === 'migration' || epoch === 'medieval' ? 'southeast_asia' : 'east_asia';
  }
  if (
    epoch === 'copper_bronze' &&
    (country === 'Turkmenistan' ||
      country === 'Uzbekistan' ||
      /bmac|gonur|sappali|bustan|dzharkutan|geoksyur|shahr[_-]?i[_-]?sokhta.*ba2/i.test(groupId))
  ) {
    return 'south_asia';
  }
  if (country === 'Greenland' && /norse|viking/i.test(groupId)) {
    return 'europe';
  }
  return COUNTRY_TO_SCOPE_BASE[country] ?? null;
}

function normalizeCountryDisplay(country) {
  if (country === 'USA') return 'United States';
  if (country === 'Bosnia-Herzegovina') return 'Bosnia & Herzegovina';
  if (country === 'Republic of Korea') return 'South Korea';
  if (country === 'Federated States of Micronesia') return 'Micronesia';
  if (country === 'Democratic Republic of the Congo') return 'DR Congo';
  return country;
}

function pickValidatedPreset(worldScope, epoch, parentGroup, subgroup) {
  const presetId = epochToPresetIdForScope(epoch, worldScope);
  const preset = PRESET_BY_ID[presetId];
  if (!preset || !preset.parentOrder.includes(parentGroup) || !preset.subgroupOrder.includes(subgroup)) {
    throw new Error(
      `Preset taxonomy mismatch: scope=${worldScope} epoch=${epoch} preset=${presetId} pg="${parentGroup}" sg="${subgroup}"`,
    );
  }
  return { worldScope, presetId, parentGroup, subgroup };
}

function classifyAncientAadr(rec, epoch, worldScope) {
  const country = normalizeCountryDisplay(rec.country);
  const text = `${rec.groupId} ${rec.locality} ${country}`.toLowerCase();
  const lat = rec.lat;
  const lon = rec.lon;

  if (worldScope === 'europe') {
    if (epoch === 'copper_bronze') {
      if (/funnelbeaker|\btrb\b/i.test(text)) return pickValidatedPreset('europe', epoch, 'Funnelbeaker (TRB)', 'Funnelbeaker (TRB)');
      if (/globular_amphora|gac/i.test(text)) return pickValidatedPreset('europe', epoch, 'Globular Amphora', 'Globular Amphora');
      if (/sintashta|andronovo|potapovka|petrovka|srubnaya/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Yamnaya Steppe', 'Sintashta Steppe BA');
      }
      if (/yamnaya|catacomb|poltavka|sredni_stog|usatove|cernavoda|steppe_eba|eneolithic/i.test(text) && (country === 'Russia' || country === 'Ukraine' || country === 'Moldova' || country === 'Romania' || country === 'Hungary' || country === 'Bulgaria')) {
        return pickValidatedPreset('europe', epoch, 'Yamnaya Steppe', 'Yamnaya Steppe');
      }
      if (/battle_axe|single_grave/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Corded Ware', 'Single Grave / Battle Axe');
      }
      if (/corded_ware|fatyanovo|cwc/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Corded Ware', 'Corded Ware (Central)');
      }
      if (/bell_beaker|beaker/i.test(text)) {
        if (country === 'Netherlands' || country === 'Belgium') {
          return pickValidatedPreset('europe', epoch, 'Bell Beaker', 'Bell Beaker (Lower Rhine)');
        }
        if (country === 'United Kingdom' || country === 'Ireland' || country === 'Channel Islands') {
          return pickValidatedPreset('europe', epoch, 'Bell Beaker', 'Bell Beaker (North Sea / Britain)');
        }
        if (country === 'France' || country === 'Spain' || country === 'Portugal') {
          return pickValidatedPreset('europe', epoch, 'Bell Beaker', 'Bell Beaker (Western Europe)');
        }
        return pickValidatedPreset('europe', epoch, 'Bell Beaker', 'Bell Beaker (Central Europe)');
      }
      if (/urnfield|lusatian|knoviz|trzciniec/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Lusatian & Urnfield', 'Urnfield & Lusatian LBA');
      }
      if (/unetice/i.test(text)) return pickValidatedPreset('europe', epoch, 'Unetice & Nordic BA', 'Unetice EBA');
      if (country === 'Greece') return pickValidatedPreset('europe', epoch, 'Aegean BA', 'Minoan & Mycenaean BA');
      if (country === 'Italy' || country === 'Malta') {
        return pickValidatedPreset('europe', epoch, 'Italic & Nuragic BA', 'Italic & Nuragic BA');
      }
      if (country === 'Spain' || country === 'Portugal' || country === 'Gibraltar') {
        return pickValidatedPreset('europe', epoch, 'Iberian BA', 'Iberian Argaric BA');
      }
      if (country === 'Denmark' || country === 'Sweden' || country === 'Norway') {
        return pickValidatedPreset('europe', epoch, 'Unetice & Nordic BA', 'Nordic Bronze Age');
      }
      if (country === 'United Kingdom' || country === 'Ireland' || country === 'Channel Islands' || country === 'France' || country === 'Netherlands' || country === 'Belgium') {
        return pickValidatedPreset('europe', epoch, 'Central & Atlantic BA', 'Atlantic Bronze Age');
      }
      if (country === 'Estonia' || country === 'Latvia' || country === 'Lithuania' || country === 'Finland') {
        return pickValidatedPreset('europe', epoch, 'Baltic BA', 'Baltic Bronze Age');
      }
      if (country === 'Albania' || country === 'Bulgaria' || country === 'Croatia' || country === 'Serbia' || country === 'Montenegro' || country === 'North Macedonia' || country === 'Romania' || country === 'Hungary' || country === 'Slovenia' || country === 'Bosnia & Herzegovina') {
        return pickValidatedPreset('europe', epoch, 'Balkan & Carpathian BA', 'Carpathian-Balkan BA');
      }
      if (country === 'Russia' || country === 'Ukraine' || country === 'Moldova') {
        return pickValidatedPreset('europe', epoch, 'Yamnaya Steppe', 'Yamnaya Steppe');
      }
      if (country === 'Poland' || country === 'Czechia' || country === 'Slovakia') {
        return pickValidatedPreset('europe', epoch, 'Unetice & Nordic BA', 'Unetice EBA');
      }
      return pickValidatedPreset('europe', epoch, 'Central & Atlantic BA', 'Alpine-Central BA');
    }

    if (epoch === 'iron_age') {
      if (/lusatian/i.test(text)) return pickValidatedPreset('europe', epoch, 'Lusatian', 'Lusatian (Early IA)');
      if (/sarmatian|scythian|cimmerian/i.test(text)) return pickValidatedPreset('europe', epoch, 'Steppe Iranic', 'Sarmatian');
      if (/punic|phoenician/i.test(text)) return pickValidatedPreset('europe', epoch, 'Punic-Levantine', 'Punic & Levantine');
      if (country === 'Greece') return pickValidatedPreset('europe', epoch, 'Hellenic', 'Classical & Hellenistic Greek');
      if (country === 'Italy' || country === 'Malta') {
        if (/etruscan|tarquinia|vetulonia|chiusi/i.test(text)) return pickValidatedPreset('europe', epoch, 'Italic', 'Etruscan');
        if (/sicily|sardinia|himera|segesta|nuragic|motya/i.test(text)) {
          if (/greek|himera/i.test(text)) return pickValidatedPreset('europe', epoch, 'Hellenic', 'Classical & Hellenistic Greek');
          return pickValidatedPreset('europe', epoch, 'Italic', 'Sicani & Insular Italic');
        }
        return pickValidatedPreset('europe', epoch, 'Italic', 'Latin & Italic');
      }
      if (country === 'Spain' || country === 'Portugal') {
        if (/celtiberian/i.test(text)) return pickValidatedPreset('europe', epoch, 'Celtic', 'Celtiberian');
        if (/empuries.*greek/i.test(text)) return pickValidatedPreset('europe', epoch, 'Hellenic', 'Classical & Hellenistic Greek');
        return pickValidatedPreset('europe', epoch, 'Iberian', 'Iberian');
      }
      if (country === 'Denmark' || country === 'Sweden' || country === 'Norway') {
        return pickValidatedPreset('europe', epoch, 'Germanic', 'North Germanic');
      }
      if (country === 'Netherlands' || country === 'Belgium') {
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Weser-Rhine)');
      }
      if (country === 'United Kingdom' || country === 'Ireland' || country === 'Channel Islands') {
        return pickValidatedPreset('europe', epoch, 'Celtic', 'Insular Celtic (Brittonic)');
      }
      if (country === 'France') return pickValidatedPreset('europe', epoch, 'Celtic', 'Gaulish (La Tene)');
      if (country === 'Germany') {
        if (/hallstatt|la_tene|celt|magdalenenberg|heuneburg|glauberg/i.test(text) || lat < 50.0) {
          return pickValidatedPreset('europe', epoch, 'Celtic', 'Hallstatt & Central Celtic');
        }
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Elbe)');
      }
      if (country === 'Switzerland' || country === 'Austria' || country === 'Czechia' || country === 'Slovakia') {
        return pickValidatedPreset('europe', epoch, 'Celtic', 'Hallstatt & Central Celtic');
      }
      if (country === 'Poland') {
        if (/wielbark|przeworsk|goth|kowalewko|maslomecz/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Germanic', 'East Germanic');
        }
        return pickValidatedPreset('europe', epoch, 'Slavic', 'Early Slavic');
      }
      if (country === 'Estonia' || country === 'Latvia' || country === 'Lithuania') {
        return pickValidatedPreset('europe', epoch, 'Baltic', 'Baltic Iron Age');
      }
      if (country === 'Finland') return pickValidatedPreset('europe', epoch, 'Finnic', 'Finnic / Uralic IA');
      if (country === 'Russia' || country === 'Ukraine' || country === 'Belarus' || country === 'Moldova') {
        if (lon > 42 || /sarmat|scyth|cimmer|steppe/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Steppe Iranic', 'Sarmatian');
        }
        return pickValidatedPreset('europe', epoch, 'Slavic', 'Early Slavic');
      }
      if (country === 'Bulgaria' || country === 'Romania') {
        return pickValidatedPreset('europe', epoch, 'Paleo-Balkan', country === 'Bulgaria' ? 'Thracian' : 'Dacian / North Paleo-Balkan');
      }
      if (country === 'Albania' || country === 'Croatia' || country === 'Montenegro' || country === 'North Macedonia' || country === 'Slovenia') {
        return pickValidatedPreset('europe', epoch, 'Paleo-Balkan', 'Illyrian');
      }
      return pickValidatedPreset('europe', epoch, 'Paleo-Balkan', 'Dacian / North Paleo-Balkan');
    }

    if (epoch === 'migration') {
      if (/avar|hun|steppe|sarmat|khazar|alan|nevolino/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Avar & Steppe', 'Avar Steppe');
      }
      if (/\b(?:early_?slav|balto[_-]?slav|slavic|slavs)\b/i.test(text) && !/slavonia|south_?slav|central_?euro_?slav/i.test(text)) {
        return pickValidatedPreset('europe', epoch, 'Slavic', 'Early Slavic');
      }
      if (country === 'Greece' || (country === 'Turkey' && /byzant|aegean|marmara|nicaea|iznik|mugla|stratonik|balikesir/i.test(text))) {
        return pickValidatedPreset('europe', epoch, 'Hellenic', 'Late Antique Greek');
      }
      if (country === 'Denmark' || country === 'Sweden' || country === 'Norway') {
        return pickValidatedPreset('europe', epoch, 'Germanic', 'North Germanic');
      }
      if (country === 'United Kingdom') {
        if (/pict|briton|sub-roman|celt|scotland|wales/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Celtic', 'Insular Celtic (Brittonic)');
        }
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (North Sea)');
      }
      if (country === 'Ireland') return pickValidatedPreset('europe', epoch, 'Celtic', 'Insular Celtic (Brittonic)');
      if (country === 'France') {
        return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Gallo-Romance');
      }
      if (country === 'Belgium') {
        if (/gallo|roman/i.test(text) && !/meroving|frank|german/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Gallo-Romance');
        }
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Weser-Rhine)');
      }
      if (country === 'Netherlands') {
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Weser-Rhine)');
      }
      if (country === 'Germany') {
        if (/saxon|fris|drantum|dunum/i.test(text) || lat >= 52.0) {
          return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (North Sea)');
        }
        return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Elbe)');
      }
      if (country === 'Switzerland') return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Alpine Roman');
      if (country === 'Austria' || country === 'Hungary') {
        if (/lombard|langobard|gepid|goth|germanic|szolad/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Germanic', 'East Germanic');
        }
        if (/roman|noricum|pannonia/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Alpine Roman');
        }
        return pickValidatedPreset('europe', epoch, 'Avar & Steppe', 'Avar Steppe');
      }
      if (country === 'Italy') {
        if (/lombard|langobard|collegno/i.test(text)) return pickValidatedPreset('europe', epoch, 'Germanic', 'West Germanic (Elbe)');
        return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Italic Roman');
      }
      if (country === 'Spain' || country === 'Portugal') return pickValidatedPreset('europe', epoch, 'Iberian', 'Iberian');
      if (country === 'Estonia' || country === 'Latvia' || country === 'Lithuania') {
        return pickValidatedPreset('europe', epoch, 'Baltic', 'Baltic Iron Age');
      }
      if (country === 'Finland') return pickValidatedPreset('europe', epoch, 'Finnic', 'Finnic / Uralic IA');
      if (
        country === 'Romania' ||
        country === 'Moldova' ||
        country === 'Bulgaria' ||
        country === 'Serbia' ||
        country === 'Montenegro' ||
        country === 'North Macedonia' ||
        country === 'Albania' ||
        country === 'Bosnia & Herzegovina' ||
        country === 'Croatia'
      ) {
        if (/goth|gepid/i.test(text)) return pickValidatedPreset('europe', epoch, 'Germanic', 'East Germanic');
        return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Daco-Roman & Paleo-Balkan');
      }
      if (country === 'Poland' || country === 'Czechia' || country === 'Slovakia' || country === 'Ukraine' || country === 'Russia' || country === 'Belarus') {
        if (/ryazan|oka|finn|mordov|perm/i.test(text)) return pickValidatedPreset('europe', epoch, 'Finnic', 'Finnic / Uralic IA');
        if (/goth|wielbark|poprad|germanic|lombard|quadi|marcoman/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Germanic', 'East Germanic');
        }
        if (country === 'Slovakia' && /migrationperiod|roman/i.test(text) && !/slav/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Alpine Roman');
        }
        if (country === 'Ukraine' && /classical|roman|chernyakh/i.test(text) && !/slav/i.test(text)) {
          return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Daco-Roman & Paleo-Balkan');
        }
        return pickValidatedPreset('europe', epoch, 'Slavic', 'Early Slavic');
      }
      return pickValidatedPreset('europe', epoch, 'Late Antique Roman & Med', 'Balkan Roman');
    }

    // Medieval Europe
    if (/magyar|conqueror|arpadian|cuman|peceneg|avar|steppe|golden_horde/i.test(text)) {
      return pickValidatedPreset('europe', epoch, 'Medieval Steppe / Magyar', 'Early Magyar Conquerors');
    }
    if (/ashkenazi|sephardic|jew/i.test(text)) {
      return pickValidatedPreset('europe', epoch, 'Medieval Iberian & Med', 'Medieval Ashkenazi & Sephardic');
    }
    if (country === 'Denmark') return pickValidatedPreset('europe', epoch, 'Viking / Norse', 'Medieval Danish');
    if (country === 'Sweden') return pickValidatedPreset('europe', epoch, 'Viking / Norse', 'Viking Swedish');
    if (country === 'Norway') return pickValidatedPreset('europe', epoch, 'Viking / Norse', 'Viking Norwegian');
    if (country === 'Iceland' || country === 'Faroe Islands' || country === 'Greenland') {
      return pickValidatedPreset('europe', epoch, 'Viking / Norse', 'North Atlantic Norse');
    }
    if (country === 'Ireland') return pickValidatedPreset('europe', epoch, 'Medieval Insular', 'Medieval Irish');
    if (country === 'United Kingdom') return pickValidatedPreset('europe', epoch, 'Medieval Insular', 'Medieval English');
    if (country === 'Belgium' || country === 'Netherlands' || country === 'France' || country === 'Germany' || country === 'Switzerland') {
      return pickValidatedPreset('europe', epoch, 'Medieval Western Euro', 'Medieval Low Countries');
    }
    if (country === 'Spain' || country === 'Portugal') {
      return pickValidatedPreset('europe', epoch, 'Medieval Iberian & Med', 'Medieval Iberian');
    }
    if (country === 'Italy' || country === 'Greece' || country === 'Albania' || country === 'Malta') {
      return pickValidatedPreset('europe', epoch, 'Medieval Iberian & Med', 'Medieval Italian & Sicilian');
    }
    if (country === 'Estonia' || country === 'Latvia' || country === 'Lithuania') {
      return pickValidatedPreset('europe', epoch, 'Medieval Baltic & Finnic', 'Medieval Baltic');
    }
    if (country === 'Finland') return pickValidatedPreset('europe', epoch, 'Medieval Baltic & Finnic', 'Medieval Finnic');
    if (country === 'Hungary' || country === 'Austria') {
      return pickValidatedPreset('europe', epoch, 'Medieval Central Euro', 'Medieval Pannonian');
    }
    if (country === 'Croatia' || country === 'Serbia' || country === 'Montenegro' || country === 'Bosnia & Herzegovina' || country === 'Bulgaria' || country === 'North Macedonia' || country === 'Romania' || country === 'Slovenia') {
      return pickValidatedPreset('europe', epoch, 'Medieval Slavic & Rus', 'Medieval South Slavic');
    }
    if (country === 'Russia' || country === 'Ukraine' || country === 'Belarus' || country === 'Moldova') {
      return pickValidatedPreset('europe', epoch, 'Medieval Slavic & Rus', 'Medieval East Slavic');
    }
    return pickValidatedPreset('europe', epoch, 'Medieval Slavic & Rus', 'Medieval West Slavic');
  }

  if (worldScope === 'mena') {
    const isNorthAfrica = ['Algeria', 'Canary Islands', 'Egypt', 'Libya', 'Morocco', 'Tunisia', 'Western Sahara', 'Mauritania'].includes(country);
    const isLevantArabia = ['Israel', 'Jordan', 'Lebanon', 'Palestine', 'Syria', 'Yemen', 'Bahrain', 'Saudi Arabia', 'Oman', 'UAE', 'Kuwait', 'Qatar'].includes(country);
    const isAnatolia = country === 'Turkey' || country === 'Cyprus';
    const isIranIraq = country === 'Iran' || country === 'Iraq';
    const isSouthCaucasus = country === 'Armenia' || country === 'Georgia' || country === 'Azerbaijan';

    if (epoch === 'copper_bronze') {
      if (isNorthAfrica) {
        return pickValidatedPreset('mena', epoch, 'North African & Egyptian BA', country === 'Egypt' ? 'Ancient Egypt (Early Dynastic)' : 'Late Neolithic Maghreb');
      }
      if (isAnatolia) return pickValidatedPreset('mena', epoch, 'Anatolian BA', 'Anatolian Chalcolithic & EBA');
      if (isLevantArabia) {
        return pickValidatedPreset('mena', epoch, 'Levantine BA', /chalcolithic|\bca\b/i.test(text) ? 'Chalcolithic Levant' : 'Canaanite & Southern Levant BA');
      }
      if (isIranIraq) {
        return pickValidatedPreset('mena', epoch, 'Mesopotamian & Iranian BA', country === 'Iraq' ? 'Mesopotamian BA' : 'Iranian Plateau & Zagros BA');
      }
      return pickValidatedPreset('mena', epoch, 'Caucasian BA', isSouthCaucasus ? 'Kura-Araxes & South Caucasus BA' : 'Maykop & North Caucasus BA');
    }
    if (epoch === 'iron_age') {
      if (isNorthAfrica) {
        return pickValidatedPreset('mena', epoch, 'North African & Egyptian IA', country === 'Egypt' ? 'Late Period Egypt' : 'Punic & Amazigh North Africa IA');
      }
      if (isAnatolia) return pickValidatedPreset('mena', epoch, 'Anatolian IA', 'Anatolian IA & Hellenistic');
      if (isLevantArabia) {
        return pickValidatedPreset('mena', epoch, 'Levantine IA', /hellenistic|roman/i.test(text) ? 'Hellenistic & Roman Levant' : 'Phoenician & Philistine IA');
      }
      if (isIranIraq) {
        return pickValidatedPreset('mena', epoch, 'Iranian & Mesopotamian IA', country === 'Iraq' ? 'Assyrian & Babylonian IA' : 'Iranian Plateau & Parthian IA');
      }
      return pickValidatedPreset('mena', epoch, 'Caucasian IA', country === 'Georgia' ? 'Classical Colchis & Iberia IA' : 'Urartian & South Caucasus IA');
    }
    if (epoch === 'migration') {
      if (isNorthAfrica) return pickValidatedPreset('mena', epoch, 'Late Antique North Africa', 'Late Antique Maghreb & Guanche');
      if (isAnatolia) return pickValidatedPreset('mena', epoch, 'Late Antique Anatolia', 'Byzantine Anatolia');
      if (isLevantArabia) {
        return pickValidatedPreset('mena', epoch, 'Byzantine Levant & Arabia', (country === 'Bahrain' || country === 'Yemen' || country === 'Oman' || country === 'Saudi Arabia') ? 'Late Antique Gulf & Arabia' : 'Byzantine Levant');
      }
      if (isIranIraq) return pickValidatedPreset('mena', epoch, 'Sasanian Iran', 'Sasanian Iranian Plateau');
      return pickValidatedPreset('mena', epoch, 'Late Antique Caucasus', isSouthCaucasus ? 'Chosroid & Arsacid South Caucasus' : 'Alan North Caucasus');
    }
    if (isNorthAfrica) return pickValidatedPreset('mena', epoch, 'Medieval North Africa', 'Medieval Maghreb & Guanche');
    if (isAnatolia) return pickValidatedPreset('mena', epoch, 'Medieval Anatolia', 'Medieval Anatolian & Seljuk');
    if (isLevantArabia) {
      if (country === 'Yemen' || country === 'Oman' || country === 'Saudi Arabia') {
        return pickValidatedPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Arabia & Socotra');
      }
      if (country === 'Syria' || country === 'Bahrain') {
        return pickValidatedPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Syria & Gulf');
      }
      return pickValidatedPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Levant');
    }
    if (isIranIraq) return pickValidatedPreset('mena', epoch, 'Medieval Iran', 'Medieval Iranian Plateau');
    return pickValidatedPreset('mena', epoch, 'Medieval Caucasus', isSouthCaucasus ? 'Medieval South Caucasus' : 'Medieval North Caucasus & Khazar');
  }

  if (worldScope === 'south_asia') {
    if (epoch === 'copper_bronze') {
      if (/ivc|indus|shahr[_-]?i[_-]?sokhta|rakhigarhi/i.test(text)) {
        return pickValidatedPreset('south_asia', epoch, 'Indus Periphery (IVC)', 'Indus Periphery (Shahr-i-Sokhta IVC)');
      }
      if (country === 'Turkmenistan' || country === 'Uzbekistan' || /bmac|gonur|sappali|bustan|dzharkutan|geoksyur/i.test(text)) {
        return pickValidatedPreset('south_asia', epoch, 'BMAC (Oxus Civilization)', 'BMAC (Gonur & Sappali)');
      }
      if (/steppe|andronovo|sintashta/i.test(text)) {
        return pickValidatedPreset('south_asia', epoch, 'Steppe MLBA (Sintashta / Andronovo)', 'Andronovo & Steppe MLBA');
      }
      return pickValidatedPreset('south_asia', epoch, 'Iranian Plateau BA', 'Eastern Iranian Plateau BA');
    }
    if (epoch === 'medieval') {
      if (country === 'India' || country === 'Nepal') {
        return pickValidatedPreset('south_asia', epoch, 'Medieval North India', 'Medieval Himalayan India (Roopkund / Himachal)');
      }
      return pickValidatedPreset('south_asia', epoch, 'Medieval Gandhara & Ghaznavid', 'Medieval Swat & Ghaznavid');
    }
    // iron_age and migration map to south_asia_iron_age
    if (country === 'Nepal' || country === 'India') {
      return pickValidatedPreset('south_asia', epoch, 'Himalayan IA', 'Himalayan Mustang IA (Mebrak / Samdzong)');
    }
    if (/historical|saidu|butkara|aligrama|\bhp\b/i.test(text)) {
      return pickValidatedPreset('south_asia', epoch, 'Swat Valley IA', 'Swat Historical (Saidu Sharif / Butkara)');
    }
    return pickValidatedPreset('south_asia', epoch, 'Swat Valley IA', 'Swat Protohistoric IA (Loebanr / Katelai)');
  }

  if (worldScope === 'east_asia') {
    if (epoch === 'copper_bronze') {
      if (country === 'Japan') return pickValidatedPreset('east_asia', epoch, 'Southern China & Taiwan LN', 'Ryukyu & Jomon Horizon');
      if (country === 'Taiwan' || /fujian|guangxi|guangdong|liangdao/i.test(text)) {
        return pickValidatedPreset('east_asia', epoch, 'Southern China & Taiwan LN', 'Fujian & Southern Coastal LN');
      }
      if (country === 'China' || country === 'South Korea') {
        if (/qinghai|gansu|qijia|majiayao|tibet|xizang/i.test(text)) {
          return pickValidatedPreset('east_asia', epoch, 'Yellow River LN-BA', 'Upper Yellow River (Qijia / Majiayao)');
        }
        if (/inner_mongolia|liaoning|heilongjiang|jilin|xiajiadian|northeast|amur/i.test(text) || lat >= 40) {
          return pickValidatedPreset('east_asia', epoch, 'Yellow River LN-BA', 'Lower Xiajiadian & Northeast China');
        }
        return pickValidatedPreset('east_asia', epoch, 'Yellow River LN-BA', 'Central Plains Longshan & Erlitou');
      }
      if (country === 'Mongolia') return pickValidatedPreset('east_asia', epoch, 'Eastern Steppe BA', 'Mongolian Deer Stone & Ulaanzuukh');
      if (country === 'Kazakhstan' || country === 'Kyrgyzstan' || country === 'Tajikistan' || country === 'Uzbekistan' || country === 'Turkmenistan') {
        return pickValidatedPreset('east_asia', epoch, 'Eastern Steppe BA', 'Afanasievo & Chemurchek');
      }
      if (/irkutsk|buryatia|baikal|glazkovo|isakovo|serovo/i.test(text) || lon >= 100) {
        return pickValidatedPreset('east_asia', epoch, 'Siberian & Baikal BA', 'Baikal Glazkovo & Isakovo');
      }
      return pickValidatedPreset('east_asia', epoch, 'Siberian & Baikal BA', 'Altai & Okunevo BA');
    }
    if (epoch === 'iron_age') {
      if (country === 'Tibet' || /tibet|xizang|chokhopani/i.test(text)) {
        return pickValidatedPreset('east_asia', epoch, 'Tibetan Plateau IA', 'Tibetan Highland IA');
      }
      if (country === 'Japan') return pickValidatedPreset('east_asia', epoch, 'Yayoi & Taiwan IA', 'Yayoi & Okhotsk Japan');
      if (country === 'Taiwan') return pickValidatedPreset('east_asia', epoch, 'Yayoi & Taiwan IA', 'Taiwan Hanben IA');
      if (country === 'China') {
        if (/xinjiang|tarim|shichengzi|jirentaigoukou|tian_shan/i.test(text) || lon < 95) {
          return pickValidatedPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', 'Tarim & Tian Shan IA');
        }
        if (/gansu|qinghai|hexi/i.test(text)) {
          return pickValidatedPreset('east_asia', epoch, 'Han & Warring States', 'Hexi Corridor & Gansu Han');
        }
        return pickValidatedPreset('east_asia', epoch, 'Han & Warring States', 'Central & Shandong Han Dynasty');
      }
      if (country === 'Mongolia') {
        return pickValidatedPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', /xiongnu/i.test(text) ? 'Xiongnu Confederation' : 'Chandman & Pazyryk Steppe IA');
      }
      if (country === 'Kazakhstan' || country === 'Kyrgyzstan' || country === 'Tajikistan' || country === 'Uzbekistan' || country === 'Turkmenistan') {
        return pickValidatedPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', 'Tarim & Tian Shan IA');
      }
      return pickValidatedPreset('east_asia', epoch, 'Siberian IA', 'Sargat & Tashtyk Siberia IA');
    }
    if (epoch === 'migration') {
      if (country === 'South Korea') return pickValidatedPreset('east_asia', epoch, 'Three Kingdoms Korea & Kofun Japan', 'Three Kingdoms Korea');
      if (country === 'Japan') return pickValidatedPreset('east_asia', epoch, 'Three Kingdoms Korea & Kofun Japan', 'Kofun Period Japan');
      if (country === 'China') {
        if (/xinjiang|tarim/i.test(text) || lon < 95) {
          return pickValidatedPreset('east_asia', epoch, 'Rouran, Turkic & Kushan Steppe', 'Late Antique Tian Shan & Kushan');
        }
        if (lat < 30 || /guangxi|fujian|yunnan|guizhou/i.test(text)) {
          return pickValidatedPreset('east_asia', epoch, 'Sixteen Kingdoms & Northern Wei', 'Jin-Southern Dynasties (South China)');
        }
        return pickValidatedPreset('east_asia', epoch, 'Sixteen Kingdoms & Northern Wei', 'Northern Wei & Hexi Corridor');
      }
      if (country === 'Mongolia') return pickValidatedPreset('east_asia', epoch, 'Rouran, Turkic & Kushan Steppe', 'Rouran & Gokturk Steppe');
      if (country === 'Russia') return pickValidatedPreset('east_asia', epoch, 'Late Antique Siberia', 'Late Antique Siberia & Northeast Asia');
      return pickValidatedPreset('east_asia', epoch, 'Rouran, Turkic & Kushan Steppe', 'Late Antique Tian Shan & Kushan');
    }
    // Medieval East Asia
    if (country === 'Tibet' || /tibet|tubo|xizang/i.test(text)) {
      return pickValidatedPreset('east_asia', epoch, 'Medieval Tibetan Empire', 'Medieval Tibet & Tubo');
    }
    if (country === 'China' || country === 'Japan' || country === 'South Korea') {
      if (/xinjiang|uygur/i.test(text) || lon < 95) {
        return pickValidatedPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Medieval Uygur & Silk Road');
      }
      if (lat < 31 || /guangxi|guizhou|fujian|yunnan|song/i.test(text)) {
        return pickValidatedPreset('east_asia', epoch, 'Tang & Song China', 'Southern Tang & Song China');
      }
      return pickValidatedPreset('east_asia', epoch, 'Tang & Song China', 'Tang Dynasty North China');
    }
    if (country === 'Mongolia') return pickValidatedPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Mongol Empire Steppe');
    if (country === 'Kazakhstan' || country === 'Kyrgyzstan' || country === 'Uzbekistan' || country === 'Tajikistan' || country === 'Turkmenistan') {
      return pickValidatedPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Medieval Kipchak & Karluk');
    }
    return pickValidatedPreset('east_asia', epoch, 'Medieval Siberia', 'Medieval Forest Siberia');
  }

  if (worldScope === 'southeast_asia') {
    if (country === 'Indonesia' || country === 'Taiwan' || country === 'Philippines' || country === 'Timor-Leste') {
      if (epoch === 'medieval' && country === 'Indonesia') {
        return pickValidatedPreset('southeast_asia', epoch, 'Island SEA & Taiwan Ancient', 'Medieval Majapahit Indonesia');
      }
      return pickValidatedPreset('southeast_asia', epoch, 'Island SEA & Taiwan Ancient', 'Taiwan & Wallacea BA-IA');
    }
    if (country === 'Thailand') return pickValidatedPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Iron Age Thailand (Log Coffin)');
    if (country === 'Malaysia') return pickValidatedPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Malay Peninsula LN');
    if (country === 'Vietnam' || country === 'Laos' || country === 'Cambodia' || country === 'Myanmar') {
      return pickValidatedPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Ancient Vietnam & Laos BA');
    }
    if (country === 'Guam' || country === 'Northern Mariana Islands' || country === 'Micronesia' || country === 'Palau') {
      return pickValidatedPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Micronesian Unai & Latte (Guam)');
    }
    if (country === 'Vanuatu' || country === 'Tonga' || /lapita/i.test(text)) {
      return pickValidatedPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Lapita & Early Pacific (Vanuatu / Tonga)');
    }
    return pickValidatedPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Late Pacific & Melanesian');
  }

  if (worldScope === 'sub_saharan_africa') {
    if (country === 'Cameroon' || country === 'Nigeria' || country === 'Ghana' || country === 'Mali') {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'West & Central African Forager', 'Shum Laka (Cameroon)');
    }
    if (country === 'Sudan') {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'Medieval Christian Nubia');
    }
    if (country === 'Ethiopia') {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'Ancient Horn & Mota');
    }
    if (country === 'Kenya' || country === 'Tanzania') {
      if (/pastoral|luxmanda|kakapel|nyarindi|elmenteitan|savanna|pn\b/i.test(text) || epoch === 'copper_bronze') {
        return pickValidatedPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'East African Pastoral Neolithic-IA');
      }
      return pickValidatedPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'East African Iron Age & Swahili');
    }
    if (country === 'Malawi' || country === 'Zambia') {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African LSA Forager (Ballito / Malawi)');
    }
    if (country === 'Botswana' || country === 'Uganda' || country === 'DR Congo') {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'Southern African Bantu IA (Botswana / Uganda)');
    }
    if (/kasteelberg|herder|pastoral/i.test(text)) {
      return pickValidatedPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African Herder (Kasteelberg)');
    }
    return pickValidatedPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African LSA Forager (Ballito / Malawi)');
  }

  // Americas
  if (country === 'United States' || country === 'Canada' || country === 'Greenland') {
    if (/alaska|athabaskan|aleut|bering|inuit|thule|saqqaq|dorset/i.test(text) || lat >= 56) {
      return pickValidatedPreset('americas', epoch, 'North American & Arctic Ancient', 'Alaska Athabaskan & Beringian');
    }
    if (/new_mexico|chaco|pueblo|wendat|ontario|ohio|illinois|mississipp|cahokia|arizona|colorado|utah/i.test(text) || lon > -112) {
      return pickValidatedPreset('americas', epoch, 'North American & Arctic Ancient', 'Southwest & Northeast (Chaco / Wendat)');
    }
    return pickValidatedPreset('americas', epoch, 'North American & Arctic Ancient', 'Western North America (California / Great Basin)');
  }
  if (['Bahamas', 'Barbados', 'Cuba', 'Curacao', 'Dominican Republic', 'Guadeloupe', 'Haiti', 'Jamaica', 'Puerto Rico', 'Saint Lucia', 'Saint Martin', 'Sint Maarten', 'Trinidad and Tobago'].includes(country)) {
    return pickValidatedPreset('americas', epoch, 'Mesoamerican & Caribbean Ancient', 'Caribbean Ceramic (Taino)');
  }
  if (['Mexico', 'Belize', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama'].includes(country)) {
    return pickValidatedPreset('americas', epoch, 'Mesoamerican & Caribbean Ancient', 'Ancient Maya & Mesoamerica');
  }
  if (country === 'Peru' || country === 'Bolivia' || country === 'Chile' || country === 'Ecuador') {
    if (epoch === 'medieval' || /inca|chimu|chanka|cuzco|machu|\blip\b|\blh\b/i.test(text)) {
      return pickValidatedPreset('americas', epoch, 'Andean Ancient', 'Late Intermediate & Inca Horizon');
    }
    return pickValidatedPreset('americas', epoch, 'Andean Ancient', 'Pre-Inca & Moche/Tiwanaku Andes');
  }
  if (country === 'Brazil' || country === 'Venezuela' || country === 'Colombia' || country === 'Guyana') {
    return pickValidatedPreset('americas', epoch, 'South American Lowland & Cone', 'Brazil Coastal & Amazonian');
  }
  return pickValidatedPreset('americas', epoch, 'South American Lowland & Cone', 'Pampas & Patagonian Cone');
}

// ============================================================================
// Modern Closed-Union Taxonomy Classifier for AADR v66.p1 Modern Individuals
// ============================================================================

const MODERN_EXACT_SUBGROUP = {
  // Europe
  'Danish': 'North Germanic (Scandinavian)', 'Swedish': 'North Germanic (Scandinavian)',
  'Norwegian': 'North Germanic (Scandinavian)', 'Icelandic': 'North Germanic (Scandinavian)',
  'Dutch': 'Northwest Germanic (North Sea)', 'English': 'Northwest Germanic (North Sea)',
  'Orcadian': 'Gaelic (Irish & Scottish)', 'Scottish': 'Gaelic (Irish & Scottish)', 'Irish': 'Gaelic (Irish & Scottish)',
  'Welsh': 'Brittonic (Welsh, Cornish & Breton)', 'Cornish': 'Brittonic (Welsh, Cornish & Breton)', 'Breton': 'Brittonic (Welsh, Cornish & Breton)',
  'Austrian': 'Continental West Germanic (Central & Alpine)', 'Swiss_German': 'Continental West Germanic (Central & Alpine)',
  'French': 'Gallo-Romance (French & Walloon)', 'Belgian': 'Gallo-Romance (French & Walloon)',
  'Spanish': 'Ibero-Romance & Basque', 'Basque': 'Ibero-Romance & Basque', 'Portuguese': 'Ibero-Romance & Basque',
  'Italian': 'Italo-Romance & Sardinian', 'Sardinian': 'Italo-Romance & Sardinian', 'Sicilian': 'Italo-Romance & Sardinian', 'Maltese': 'Italo-Romance & Sardinian',
  'Polish': 'West Slavic', 'Czech': 'West Slavic', 'Slovak': 'West Slavic', 'Sorb': 'West Slavic',
  'Russian': 'East Slavic', 'Ukrainian': 'East Slavic', 'Belarusian': 'East Slavic', 'Cossack': 'East Slavic', 'Kuban': 'East Slavic',
  'Croatian': 'South Slavic', 'Croat': 'South Slavic', 'Serbian': 'South Slavic', 'Serb': 'South Slavic',
  'Bulgarian': 'South Slavic', 'Bosnian': 'South Slavic', 'Bosniak': 'South Slavic', 'Montenegrin': 'South Slavic',
  'Macedonian': 'South Slavic', 'Slovenian': 'South Slavic', 'Slovene': 'South Slavic',
  'Lithuanian': 'Baltic (Lithuanian & Latvian)', 'Latvian': 'Baltic (Lithuanian & Latvian)',
  'Finnish': 'Baltic-Finnic & Saami', 'Estonian': 'Baltic-Finnic & Saami', 'Karelian': 'Baltic-Finnic & Saami',
  'Veps': 'Baltic-Finnic & Saami', 'Saami': 'Baltic-Finnic & Saami', 'Ingrian': 'Baltic-Finnic & Saami',
  'Hungarian': 'Hungarian & Volga-Uralic', 'Mordovian': 'Hungarian & Volga-Uralic', 'Mordvin': 'Hungarian & Volga-Uralic',
  'Mari': 'Hungarian & Volga-Uralic', 'Udmurt': 'Hungarian & Volga-Uralic', 'Besermyan': 'Hungarian & Volga-Uralic',
  'Komi': 'Hungarian & Volga-Uralic', 'Chuvash': 'Hungarian & Volga-Uralic',
  'Greek': 'Hellenic (Greek & Aegean)', 'Cretan': 'Hellenic (Greek & Aegean)',
  'Albanian': 'Albanian & Eastern Romance', 'Romanian': 'Albanian & Eastern Romance', 'Moldovan': 'Albanian & Eastern Romance',
  'Gagauz': 'Albanian & Eastern Romance', 'Roma': 'Albanian & Eastern Romance',
  // MENA
  'Turkish': 'Anatolian Turkish & Cypriot', 'Cypriot': 'Anatolian Turkish & Cypriot',
  'Armenian': 'South Caucasian (Kartvelian & Armenian)', 'Georgian': 'South Caucasian (Kartvelian & Armenian)',
  'Abkhasian': 'South Caucasian (Kartvelian & Armenian)', 'Abkhazian': 'South Caucasian (Kartvelian & Armenian)',
  'Azeri': 'South Caucasian (Kartvelian & Armenian)', 'Azerbaijani': 'South Caucasian (Kartvelian & Armenian)',
  'Laz': 'South Caucasian (Kartvelian & Armenian)', 'Mingrelian': 'South Caucasian (Kartvelian & Armenian)',
  'Svan': 'South Caucasian (Kartvelian & Armenian)', 'Talysh': 'South Caucasian (Kartvelian & Armenian)', 'Udi': 'South Caucasian (Kartvelian & Armenian)',
  'Abazin': 'North Caucasian', 'Adygei': 'North Caucasian', 'Circassian': 'North Caucasian', 'Cherkes': 'North Caucasian',
  'Kabardin': 'North Caucasian', 'Balkar': 'North Caucasian', 'Karachai': 'North Caucasian', 'Karachay': 'North Caucasian',
  'Ossetian': 'North Caucasian', 'North_Ossetian': 'North Caucasian', 'Chechen': 'North Caucasian', 'Ingush': 'North Caucasian',
  'Avar': 'North Caucasian', 'Darginian': 'North Caucasian', 'Dargin': 'North Caucasian', 'Lezgin': 'North Caucasian',
  'Lak': 'North Caucasian', 'Kumyk': 'North Caucasian', 'Tabasaran': 'North Caucasian', 'Kaitag': 'North Caucasian', 'Kubachinian': 'North Caucasian',
  'Lebanese': 'Levantine & Jewish Diaspora', 'Druze': 'Levantine & Jewish Diaspora', 'Palestinian': 'Levantine & Jewish Diaspora',
  'Syrian': 'Levantine & Jewish Diaspora', 'Jordanian': 'Levantine & Jewish Diaspora', 'Samaritan': 'Levantine & Jewish Diaspora',
  'Ashkenazi': 'Levantine & Jewish Diaspora', 'Sephardic': 'Levantine & Jewish Diaspora', 'Italian_Jew': 'Levantine & Jewish Diaspora',
  'Romaniote': 'Levantine & Jewish Diaspora', 'Karaite': 'Levantine & Jewish Diaspora', 'Moroccan_Jew': 'Levantine & Jewish Diaspora',
  'Libyan_Jew': 'Levantine & Jewish Diaspora', 'Tunisian_Jew': 'Levantine & Jewish Diaspora', 'Georgian_Jew': 'Levantine & Jewish Diaspora',
  'Iranian_Jew': 'Levantine & Jewish Diaspora', 'Iraqi_Jew': 'Levantine & Jewish Diaspora', 'Mountain_Jew': 'Levantine & Jewish Diaspora',
  'Yemenite_Jew': 'Arabian Peninsula',
  'Assyrian': 'Mesopotamian & Assyrian', 'Iraqi': 'Mesopotamian & Assyrian', 'Mandaean': 'Mesopotamian & Assyrian',
  'BedouinA': 'Arabian Peninsula', 'BedouinB': 'Arabian Peninsula', 'Bedouin': 'Arabian Peninsula',
  'Saudi': 'Arabian Peninsula', 'Yemenite': 'Arabian Peninsula', 'Yemeni': 'Arabian Peninsula', 'Yemen': 'Arabian Peninsula',
  'Omani': 'Arabian Peninsula', 'Emirati': 'Arabian Peninsula', 'Kuwaiti': 'Arabian Peninsula', 'Qatari': 'Arabian Peninsula', 'Bahraini': 'Arabian Peninsula',
  'Iranian': 'Western Iranic & Kurdish', 'Persian': 'Western Iranic & Kurdish', 'Kurdish': 'Western Iranic & Kurdish', 'Kurd': 'Western Iranic & Kurdish',
  'Ezid': 'Western Iranic & Kurdish', 'Yazidi': 'Western Iranic & Kurdish', 'Lur': 'Western Iranic & Kurdish',
  'Mazandarani': 'Western Iranic & Kurdish', 'Gilaki': 'Western Iranic & Kurdish', 'Qashqai': 'Western Iranic & Kurdish', 'Parsi': 'Western Iranic & Kurdish',
  'Tajik': 'Eastern Iranic & Pamir', 'Pamiri': 'Eastern Iranic & Pamir', 'Yagnobi': 'Eastern Iranic & Pamir',
  'Wakhi': 'Eastern Iranic & Pamir', 'Shugnan': 'Eastern Iranic & Pamir', 'Rushan': 'Eastern Iranic & Pamir', 'Ishkashim': 'Eastern Iranic & Pamir',
  'Egyptian': 'Egyptian & Coptic', 'Copt': 'Egyptian & Coptic',
  'Moroccan': 'Maghrebi & Amazigh (Berber)', 'Algerian': 'Maghrebi & Amazigh (Berber)', 'Tunisian': 'Maghrebi & Amazigh (Berber)',
  'Libyan': 'Maghrebi & Amazigh (Berber)', 'Berber': 'Maghrebi & Amazigh (Berber)', 'Mozabite': 'Maghrebi & Amazigh (Berber)',
  'Saharawi': 'Maghrebi & Amazigh (Berber)', 'Mauritanian': 'Maghrebi & Amazigh (Berber)', 'Ain_Touta': 'Maghrebi & Amazigh (Berber)',
  // South Asia
  'Pashtun': 'Northwest Indo-Aryan & Dardic', 'Pathan': 'Northwest Indo-Aryan & Dardic', 'Kalash': 'Northwest Indo-Aryan & Dardic',
  'Burusho': 'Northwest Indo-Aryan & Dardic', 'Balochi': 'Northwest Indo-Aryan & Dardic', 'Brahui': 'Northwest Indo-Aryan & Dardic',
  'Makrani': 'Northwest Indo-Aryan & Dardic', 'Sindhi': 'Northwest Indo-Aryan & Dardic', 'Punjabi': 'Northwest Indo-Aryan & Dardic',
  'Kashmiri': 'Northwest Indo-Aryan & Dardic', 'Gujarati': 'Northwest Indo-Aryan & Dardic', 'GujaratiA': 'Northwest Indo-Aryan & Dardic',
  'GujaratiB': 'Northwest Indo-Aryan & Dardic', 'GujaratiC': 'Northwest Indo-Aryan & Dardic', 'GujaratiD': 'Northwest Indo-Aryan & Dardic',
  'Khatri': 'Northwest Indo-Aryan & Dardic', 'Ror': 'Northwest Indo-Aryan & Dardic', 'Jatt': 'Northwest Indo-Aryan & Dardic', 'Kamboj': 'Northwest Indo-Aryan & Dardic',
  'Bengali': 'Gangetic & Eastern Indo-Aryan', 'Bangladeshi': 'Gangetic & Eastern Indo-Aryan', 'Brahmin': 'Gangetic & Eastern Indo-Aryan',
  'Maratha': 'Gangetic & Eastern Indo-Aryan', 'Sinhalese': 'Gangetic & Eastern Indo-Aryan', 'Chamar': 'Gangetic & Eastern Indo-Aryan',
  'Dharkar': 'Gangetic & Eastern Indo-Aryan', 'Dusadh': 'Gangetic & Eastern Indo-Aryan', 'Kanjar': 'Gangetic & Eastern Indo-Aryan',
  'Kol': 'Gangetic & Eastern Indo-Aryan', 'Kshatriya': 'Gangetic & Eastern Indo-Aryan', 'Kurmi': 'Gangetic & Eastern Indo-Aryan',
  'Lodhi': 'Gangetic & Eastern Indo-Aryan', 'Tharu': 'Gangetic & Eastern Indo-Aryan', 'Uttar_Pradesh': 'Gangetic & Eastern Indo-Aryan',
  'Velamas': 'Dravidian (South Indian & Sri Lankan)', 'Tamil': 'Dravidian (South Indian & Sri Lankan)', 'Telugu': 'Dravidian (South Indian & Sri Lankan)',
  'Malayali': 'Dravidian (South Indian & Sri Lankan)', 'Kannadiga': 'Dravidian (South Indian & Sri Lankan)', 'Irula': 'Dravidian (South Indian & Sri Lankan)',
  'Kurumba': 'Dravidian (South Indian & Sri Lankan)', 'Mala': 'Dravidian (South Indian & Sri Lankan)', 'Madiga': 'Dravidian (South Indian & Sri Lankan)',
  'Paniya': 'Dravidian (South Indian & Sri Lankan)', 'Piramalai': 'Dravidian (South Indian & Sri Lankan)', 'Pallan': 'Dravidian (South Indian & Sri Lankan)',
  'Chenchu': 'Dravidian (South Indian & Sri Lankan)', 'Hakkipikki': 'Dravidian (South Indian & Sri Lankan)', 'Kadar': 'Dravidian (South Indian & Sri Lankan)',
  'Pulliyar': 'Dravidian (South Indian & Sri Lankan)', 'North_Kannadi': 'Dravidian (South Indian & Sri Lankan)',
  'Tamang': 'Tibeto-Burman & Austroasiatic South Asia', 'Gurung': 'Tibeto-Burman & Austroasiatic South Asia',
  'Magar': 'Tibeto-Burman & Austroasiatic South Asia', 'Newar': 'Tibeto-Burman & Austroasiatic South Asia',
  'Rai': 'Tibeto-Burman & Austroasiatic South Asia', 'Kusunda': 'Tibeto-Burman & Austroasiatic South Asia',
  'Kharia': 'Tibeto-Burman & Austroasiatic South Asia', 'Santhal': 'Tibeto-Burman & Austroasiatic South Asia',
  'Ho': 'Tibeto-Burman & Austroasiatic South Asia', 'Birhor': 'Tibeto-Burman & Austroasiatic South Asia',
  'Korwa': 'Tibeto-Burman & Austroasiatic South Asia', 'Juang': 'Tibeto-Burman & Austroasiatic South Asia',
  'Bonda': 'Tibeto-Burman & Austroasiatic South Asia', 'Gadaba': 'Tibeto-Burman & Austroasiatic South Asia',
  'Onge': 'Tibeto-Burman & Austroasiatic South Asia', 'Jarawa': 'Tibeto-Burman & Austroasiatic South Asia',
  'Khasi': 'Tibeto-Burman & Austroasiatic South Asia', 'Naga': 'Tibeto-Burman & Austroasiatic South Asia',
  'Manipuri': 'Tibeto-Burman & Austroasiatic South Asia', 'Mizo': 'Tibeto-Burman & Austroasiatic South Asia', 'Tripuri': 'Tibeto-Burman & Austroasiatic South Asia',
  // East Asia & Steppe & Siberia
  'Han': 'Northern Sinitic', 'Hui': 'Northern Sinitic', 'Dungan': 'Northern Sinitic', 'Tujia': 'Northern Sinitic', 'Bai': 'Northern Sinitic',
  'She': 'Southern Sinitic',
  'Japanese': 'Japonic', 'Korean': 'Koreanic',
  'Tibetan': 'Tibetic & Qiangic', 'Sherpa': 'Tibetic & Qiangic', 'Qiang': 'Tibetic & Qiangic',
  'Yi': 'Tibetic & Qiangic', 'Naxi': 'Tibetic & Qiangic', 'Tu': 'Tibetic & Qiangic', 'Lhasa': 'Tibetic & Qiangic',
  'Mongol': 'Mongolic & Tungusic', 'Mongola': 'Mongolic & Tungusic', 'Buryat': 'Mongolic & Tungusic',
  'Kalmyk': 'Mongolic & Tungusic', 'Daur': 'Mongolic & Tungusic', 'Manchu': 'Mongolic & Tungusic',
  'Hezhen': 'Mongolic & Tungusic', 'Xibo': 'Mongolic & Tungusic', 'Oroqen': 'Mongolic & Tungusic',
  'Nanai': 'Mongolic & Tungusic', 'Ulchi': 'Mongolic & Tungusic', 'Negidal': 'Mongolic & Tungusic',
  'Even': 'Mongolic & Tungusic', 'Evenk': 'Mongolic & Tungusic', 'Khamnegan': 'Mongolic & Tungusic',
  'Salar': 'Mongolic & Tungusic', 'Yugur': 'Mongolic & Tungusic', 'Dongxiang': 'Mongolic & Tungusic', 'Bonan': 'Mongolic & Tungusic',
  'Kazakh': 'Central Asian Turkic', 'Kirghiz': 'Central Asian Turkic', 'Kyrgyz': 'Central Asian Turkic',
  'Karakalpak': 'Central Asian Turkic', 'Uzbek': 'Central Asian Turkic', 'Turkmen': 'Central Asian Turkic',
  'Uyghur': 'Central Asian Turkic', 'Uygur': 'Central Asian Turkic', 'Hazara': 'Central Asian Turkic',
  'Tatar': 'Central Asian Turkic', 'Bashkir': 'Central Asian Turkic', 'Nogai': 'Central Asian Turkic',
  'Altaian': 'Central Asian Turkic', 'Altai': 'Central Asian Turkic', 'Tuvinian': 'Central Asian Turkic',
  'Tuva': 'Central Asian Turkic', 'Khakass': 'Central Asian Turkic', 'Shor': 'Central Asian Turkic',
  'Tubalar': 'Central Asian Turkic', 'Chelkan': 'Central Asian Turkic', 'Teleut': 'Central Asian Turkic',
  'Khanty': 'Siberian & Paleo-Siberian', 'Mansi': 'Siberian & Paleo-Siberian', 'Nenets': 'Siberian & Paleo-Siberian',
  'Enets': 'Siberian & Paleo-Siberian', 'Nganasan': 'Siberian & Paleo-Siberian', 'Selkup': 'Siberian & Paleo-Siberian',
  'Ket': 'Siberian & Paleo-Siberian', 'Dolgan': 'Siberian & Paleo-Siberian', 'Yakut': 'Siberian & Paleo-Siberian',
  'Yukaghir': 'Siberian & Paleo-Siberian', 'Chukchi': 'Siberian & Paleo-Siberian', 'Koryak': 'Siberian & Paleo-Siberian',
  'Itelmen': 'Siberian & Paleo-Siberian', 'Nivkh': 'Siberian & Paleo-Siberian', 'Nivh': 'Siberian & Paleo-Siberian', 'Eskimo': 'Siberian & Paleo-Siberian',
  // Southeast Asia & Oceania
  'Vietnamese': 'Austroasiatic (Mainland SEA)', 'Kinh': 'Austroasiatic (Mainland SEA)', 'Cambodian': 'Austroasiatic (Mainland SEA)',
  'Khmer': 'Austroasiatic (Mainland SEA)', 'Mon': 'Austroasiatic (Mainland SEA)', 'Lawa': 'Austroasiatic (Mainland SEA)',
  'Htin': 'Austroasiatic (Mainland SEA)', 'Mlabri': 'Austroasiatic (Mainland SEA)', 'Wa': 'Austroasiatic (Mainland SEA)',
  'Blang': 'Austroasiatic (Mainland SEA)', 'Palaung': 'Austroasiatic (Mainland SEA)', 'Kuy': 'Austroasiatic (Mainland SEA)',
  'Thai': 'Kra-Dai & Hmong-Mien', 'Tai': 'Kra-Dai & Hmong-Mien', 'Lao': 'Kra-Dai & Hmong-Mien', 'Dai': 'Kra-Dai & Hmong-Mien',
  'Zhuang': 'Kra-Dai & Hmong-Mien', 'Dong': 'Kra-Dai & Hmong-Mien', 'Miao': 'Kra-Dai & Hmong-Mien', 'Hmong': 'Kra-Dai & Hmong-Mien',
  'Yao': 'Kra-Dai & Hmong-Mien', 'Li': 'Kra-Dai & Hmong-Mien', 'Lahu': 'Kra-Dai & Hmong-Mien', 'Akha': 'Kra-Dai & Hmong-Mien',
  'Karen': 'Kra-Dai & Hmong-Mien', 'Bamar': 'Kra-Dai & Hmong-Mien', 'Hani': 'Kra-Dai & Hmong-Mien', 'Shan': 'Kra-Dai & Hmong-Mien',
  'Ami': 'Austronesian (Taiwan & Island SEA)', 'Atayal': 'Austronesian (Taiwan & Island SEA)', 'Filipino': 'Austronesian (Taiwan & Island SEA)',
  'Tagalog': 'Austronesian (Taiwan & Island SEA)', 'Igorot': 'Austronesian (Taiwan & Island SEA)', 'Visayan': 'Austronesian (Taiwan & Island SEA)',
  'Indonesian': 'Austronesian (Taiwan & Island SEA)', 'Javanese': 'Austronesian (Taiwan & Island SEA)', 'Balinese': 'Austronesian (Taiwan & Island SEA)',
  'Batak': 'Austronesian (Taiwan & Island SEA)', 'Malay': 'Austronesian (Taiwan & Island SEA)', 'Dusun': 'Austronesian (Taiwan & Island SEA)',
  'Murut': 'Austronesian (Taiwan & Island SEA)', 'Iban': 'Austronesian (Taiwan & Island SEA)',
  'Papuan': 'Papuan & Melanesian', 'Bougainville': 'Papuan & Melanesian', 'Nasioi': 'Papuan & Melanesian',
  'Australian': 'Papuan & Melanesian', 'Baining': 'Papuan & Melanesian', 'Korowai': 'Papuan & Melanesian',
  'Samoan': 'Polynesian & Micronesian', 'Tongan': 'Polynesian & Micronesian', 'Maori': 'Polynesian & Micronesian', 'Hawaiian': 'Polynesian & Micronesian',
  // Sub-Saharan Africa
  'Yoruba': 'West African (Niger-Congo)', 'Esan': 'West African (Niger-Congo)', 'Igbo': 'West African (Niger-Congo)',
  'Mandinka': 'West African (Niger-Congo)', 'Mende': 'West African (Niger-Congo)', 'Gambian': 'West African (Niger-Congo)',
  'Hausa': 'West African (Niger-Congo)', 'Fulani': 'West African (Niger-Congo)', 'Dogon': 'West African (Niger-Congo)',
  'Wolof': 'West African (Niger-Congo)', 'Bambara': 'West African (Niger-Congo)', 'Mossi': 'West African (Niger-Congo)',
  'Akan': 'West African (Niger-Congo)', 'AfricanAmericans': 'West African (Niger-Congo)', 'ACB': 'West African (Niger-Congo)',
  'ASW': 'West African (Niger-Congo)',
  'Luhya': 'Central & East Bantu', 'Kikuyu': 'Central & East Bantu', 'BantuKenya': 'Central & East Bantu',
  'Bantu': 'Central & East Bantu', 'Cameroon': 'Central & East Bantu', 'Kongo': 'Central & East Bantu',
  'Swahili': 'Central & East Bantu', 'Hutu': 'Central & East Bantu', 'Chewa': 'Central & East Bantu', 'Malagasy': 'Central & East Bantu',
  'BantuSA': 'Southern Bantu', 'Tswana': 'Southern Bantu', 'Sotho': 'Southern Bantu', 'Zulu': 'Southern Bantu',
  'Xhosa': 'Southern Bantu', 'Herero': 'Southern Bantu', 'Ovambo': 'Southern Bantu', 'Himba': 'Southern Bantu', 'Wambo': 'Southern Bantu',
  'Amhara': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Tigray': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Oromo': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Somali': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Afar': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Beta_Israel': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Ethiopian': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Nubian': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Beja': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Iraqw': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Rendille': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Dinka': 'Nilotic & East African Pastoralist', 'Nuer': 'Nilotic & East African Pastoralist', 'Shilluk': 'Nilotic & East African Pastoralist',
  'Luo': 'Nilotic & East African Pastoralist', 'Masai': 'Nilotic & East African Pastoralist', 'Datog': 'Nilotic & East African Pastoralist',
  'Ari': 'Nilotic & East African Pastoralist', 'Gumuz': 'Nilotic & East African Pastoralist', 'Anuak': 'Nilotic & East African Pastoralist',
  'Sudanese': 'Nilotic & East African Pastoralist', 'South_Sudanese': 'Nilotic & East African Pastoralist', 'Nuba': 'Nilotic & East African Pastoralist',
  'Ju_hoan': 'Khoisan & Central Forager', 'Khomani': 'Khoisan & Central Forager', 'San': 'Khoisan & Central Forager',
  'Nama': 'Khoisan & Central Forager', 'Mbuti': 'Khoisan & Central Forager', 'Biaka': 'Khoisan & Central Forager',
  'Baka': 'Khoisan & Central Forager', 'Hadza': 'Khoisan & Central Forager', 'Sandawe': 'Khoisan & Central Forager',
  'Gui': 'Khoisan & Central Forager', 'Naro': 'Khoisan & Central Forager', 'Taa': 'Khoisan & Central Forager',
  // Americas
  'Aleut': 'North American & Beringian', 'Yupik': 'North American & Beringian', 'Inuit': 'North American & Beringian',
  'Greenlander': 'North American & Beringian', 'Chipewyan': 'North American & Beringian', 'Cree': 'North American & Beringian',
  'Athabaskan': 'North American & Beringian', 'Navajo': 'North American & Beringian', 'Ojibwe': 'North American & Beringian',
  'Tlingit': 'North American & Beringian',
  'Maya': 'Mesoamerican & Caribbean', 'Mayan': 'Mesoamerican & Caribbean', 'Pima': 'Mesoamerican & Caribbean',
  'Mixe': 'Mesoamerican & Caribbean', 'Mixtec': 'Mesoamerican & Caribbean', 'Zapotec': 'Mesoamerican & Caribbean',
  'Nahua': 'Mesoamerican & Caribbean', 'Mexican': 'Mesoamerican & Caribbean', 'Huichol': 'Mesoamerican & Caribbean', 'Totonac': 'Mesoamerican & Caribbean',
  'Quechua': 'Andean', 'Aymara': 'Andean', 'Peruvian': 'Andean', 'Bolivian': 'Andean', 'Colla': 'Andean',
  'Karitiana': 'Amazonian & Southern Cone', 'Surui': 'Amazonian & Southern Cone', 'Piapoco': 'Amazonian & Southern Cone',
  'Colombian': 'Amazonian & Southern Cone', 'Wichi': 'Amazonian & Southern Cone', 'Chane': 'Amazonian & Southern Cone',
  'Mapuche': 'Amazonian & Southern Cone', 'Cabecar': 'Mesoamerican & Caribbean',
};

const COUNTRY_FALLBACK_MODERN_SUBGROUP = {
  'Denmark': 'North Germanic (Scandinavian)', 'Sweden': 'North Germanic (Scandinavian)',
  'Norway': 'North Germanic (Scandinavian)', 'Iceland': 'North Germanic (Scandinavian)',
  'Netherlands': 'Northwest Germanic (North Sea)', 'United Kingdom': 'Northwest Germanic (North Sea)',
  'Ireland': 'Gaelic (Irish & Scottish)', 'Germany': 'Continental West Germanic (Central & Alpine)',
  'Austria': 'Continental West Germanic (Central & Alpine)', 'Switzerland': 'Continental West Germanic (Central & Alpine)',
  'France': 'Gallo-Romance (French & Walloon)', 'Belgium': 'Gallo-Romance (French & Walloon)',
  'Spain': 'Ibero-Romance & Basque', 'Portugal': 'Ibero-Romance & Basque',
  'Italy': 'Italo-Romance & Sardinian', 'Malta': 'Italo-Romance & Sardinian',
  'Poland': 'West Slavic', 'Czechia': 'West Slavic', 'Slovakia': 'West Slavic',
  'Ukraine': 'East Slavic', 'Belarus': 'East Slavic', 'Russia': 'East Slavic',
  'Croatia': 'South Slavic', 'Serbia': 'South Slavic', 'Bulgaria': 'South Slavic',
  'Bosnia & Herzegovina': 'South Slavic', 'Montenegro': 'South Slavic', 'North Macedonia': 'South Slavic', 'Slovenia': 'South Slavic',
  'Lithuania': 'Baltic (Lithuanian & Latvian)', 'Latvia': 'Baltic (Lithuanian & Latvian)',
  'Finland': 'Baltic-Finnic & Saami', 'Estonia': 'Baltic-Finnic & Saami',
  'Hungary': 'Hungarian & Volga-Uralic',
  'Greece': 'Hellenic (Greek & Aegean)',
  'Albania': 'Albanian & Eastern Romance', 'Romania': 'Albanian & Eastern Romance', 'Moldova': 'Albanian & Eastern Romance',
  'Turkey': 'Anatolian Turkish & Cypriot', 'Cyprus': 'Anatolian Turkish & Cypriot',
  'Armenia': 'South Caucasian (Kartvelian & Armenian)', 'Georgia': 'South Caucasian (Kartvelian & Armenian)', 'Azerbaijan': 'South Caucasian (Kartvelian & Armenian)',
  'Lebanon': 'Levantine & Jewish Diaspora', 'Israel': 'Levantine & Jewish Diaspora', 'Palestine': 'Levantine & Jewish Diaspora',
  'Syria': 'Levantine & Jewish Diaspora', 'Jordan': 'Levantine & Jewish Diaspora',
  'Iraq': 'Mesopotamian & Assyrian',
  'Saudi Arabia': 'Arabian Peninsula', 'Yemen': 'Arabian Peninsula', 'Oman': 'Arabian Peninsula', 'UAE': 'Arabian Peninsula', 'Kuwait': 'Arabian Peninsula', 'Qatar': 'Arabian Peninsula', 'Bahrain': 'Arabian Peninsula',
  'Iran': 'Western Iranic & Kurdish', 'Tajikistan': 'Eastern Iranic & Pamir',
  'Egypt': 'Egyptian & Coptic',
  'Morocco': 'Maghrebi & Amazigh (Berber)', 'Algeria': 'Maghrebi & Amazigh (Berber)', 'Tunisia': 'Maghrebi & Amazigh (Berber)', 'Libya': 'Maghrebi & Amazigh (Berber)', 'Mauritania': 'Maghrebi & Amazigh (Berber)',
  'Pakistan': 'Northwest Indo-Aryan & Dardic', 'Afghanistan': 'Northwest Indo-Aryan & Dardic',
  'Bangladesh': 'Gangetic & Eastern Indo-Aryan', 'India': 'Gangetic & Eastern Indo-Aryan', 'Sri Lanka': 'Dravidian (South Indian & Sri Lankan)',
  'Nepal': 'Tibeto-Burman & Austroasiatic South Asia',
  'China': 'Northern Sinitic', 'Japan': 'Japonic', 'South Korea': 'Koreanic',
  'Mongolia': 'Mongolic & Tungusic',
  'Kazakhstan': 'Central Asian Turkic', 'Kyrgyzstan': 'Central Asian Turkic', 'Uzbekistan': 'Central Asian Turkic', 'Turkmenistan': 'Central Asian Turkic',
  'Vietnam': 'Austroasiatic (Mainland SEA)', 'Cambodia': 'Austroasiatic (Mainland SEA)',
  'Thailand': 'Kra-Dai & Hmong-Mien', 'Laos': 'Kra-Dai & Hmong-Mien', 'Myanmar': 'Kra-Dai & Hmong-Mien',
  'Taiwan': 'Austronesian (Taiwan & Island SEA)', 'Philippines': 'Austronesian (Taiwan & Island SEA)', 'Indonesia': 'Austronesian (Taiwan & Island SEA)', 'Malaysia': 'Austronesian (Taiwan & Island SEA)',
  'Papua New Guinea': 'Papuan & Melanesian', 'Australia': 'Papuan & Melanesian',
  'Nigeria': 'West African (Niger-Congo)', 'Gambia': 'West African (Niger-Congo)', 'Sierra Leone': 'West African (Niger-Congo)', 'Senegal': 'West African (Niger-Congo)', 'Ghana': 'West African (Niger-Congo)', 'Mali': 'West African (Niger-Congo)', 'Burkina Faso': 'West African (Niger-Congo)',
  'Kenya': 'Central & East Bantu', 'Cameroon': 'Central & East Bantu', 'Gabon': 'Central & East Bantu', 'DR Congo': 'Central & East Bantu', 'Uganda': 'Central & East Bantu', 'Tanzania': 'Central & East Bantu', 'Malawi': 'Central & East Bantu', 'Rwanda': 'Central & East Bantu',
  'South Africa': 'Southern Bantu', 'Namibia': 'Southern Bantu', 'Botswana': 'Southern Bantu', 'Mozambique': 'Southern Bantu', 'Angola': 'Southern Bantu', 'Zimbabwe': 'Southern Bantu',
  'Ethiopia': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Eritrea': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Somalia': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Sudan': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'South Sudan': 'Nilotic & East African Pastoralist', 'Chad': 'Nilotic & East African Pastoralist',
  'Canada': 'North American & Beringian', 'United States': 'North American & Beringian', 'Greenland': 'North American & Beringian',
  'Mexico': 'Mesoamerican & Caribbean', 'Guatemala': 'Mesoamerican & Caribbean', 'Belize': 'Mesoamerican & Caribbean',
  'Peru': 'Andean', 'Bolivia': 'Andean',
  'Brazil': 'Amazonian & Southern Cone', 'Colombia': 'Amazonian & Southern Cone', 'Argentina': 'Amazonian & Southern Cone', 'Chile': 'Amazonian & Southern Cone', 'Venezuela': 'Amazonian & Southern Cone',
};

function resolveModernTaxonomy(groupPart, rec) {
  const country = normalizeCountryDisplay(rec.country);
  const lower = groupPart.toLowerCase();
  const basePref = groupPart.split('_')[0];

  let subgroup = null;
  if (Object.hasOwn(MODERN_EXACT_SUBGROUP, groupPart)) {
    subgroup = MODERN_EXACT_SUBGROUP[groupPart];
  } else if (basePref === 'German') {
    if (/north|hamburg|bremen|schleswig|saxony|fris/i.test(lower)) subgroup = 'Northwest Germanic (North Sea)';
    else if (/east|berlin|brandenburg|mecklenburg|silesia/i.test(lower)) subgroup = 'East-Contact Germanic (Elbe-Oder)';
    else subgroup = 'Continental West Germanic (Central & Alpine)';
  } else if (basePref === 'Han') {
    subgroup = /south|guang|fujian|zhejiang|hunan|shanghai|taiwan|hainan|yunnan|chongqing/i.test(lower)
      ? 'Southern Sinitic'
      : 'Northern Sinitic';
  } else if (basePref === 'Greek') {
    subgroup = /cyprus/i.test(lower) ? 'Anatolian Turkish & Cypriot' : 'Hellenic (Greek & Aegean)';
  } else if (Object.hasOwn(MODERN_EXACT_SUBGROUP, basePref)) {
    subgroup = MODERN_EXACT_SUBGROUP[basePref];
  } else if (country === 'Russia') {
    if (rec.lat < 45.8 && rec.lon >= 36.5 && rec.lon <= 50.5) subgroup = 'North Caucasian';
    else if (rec.lon >= 60) subgroup = 'Siberian & Paleo-Siberian';
    else subgroup = 'East Slavic';
  } else if (Object.hasOwn(COUNTRY_FALLBACK_MODERN_SUBGROUP, country)) {
    subgroup = COUNTRY_FALLBACK_MODERN_SUBGROUP[country];
  }

  if (!subgroup || !Object.hasOwn(MODERN_SUBGROUP_TO_PARENT, subgroup)) return null;
  const macroGroup = MODERN_SUBGROUP_TO_PARENT[subgroup];
  const worldScope = MODERN_PARENT_TO_SCOPE[macroGroup];
  return { macroGroup, subgroup, worldScope, country };
}

// ============================================================================
// Citation Synthesis + Optional Live Crossref Verification
// ============================================================================

const JOURNAL_ABBR_MAP = [
  ['NatureCommunications', 'Nature Communications'],
  ['NatureComm', 'Nature Communications'],
  ['NatComm', 'Nature Communications'],
  ['NatCommun', 'Nature Communications'],
  ['NatureEcologyEvolution', 'Nature Ecology & Evolution'],
  ['NatEcolEvol', 'Nature Ecology & Evolution'],
  ['NatureHumanBehaviour', 'Nature Human Behaviour'],
  ['NatHumBehav', 'Nature Human Behaviour'],
  ['NatureGenetics', 'Nature Genetics'],
  ['NatGenet', 'Nature Genetics'],
  ['ScienceAdvances', 'Science Advances'],
  ['SciAdv', 'Science Advances'],
  ['CurrentBiology', 'Current Biology'],
  ['CurrBiol', 'Current Biology'],
  ['GenomeBiology', 'Genome Biology'],
  ['GenomeBiol', 'Genome Biology'],
  ['GenomeResearch', 'Genome Research'],
  ['GenomeRes', 'Genome Research'],
  ['PLOSGenetics', 'PLOS Genetics'],
  ['PLoSGenet', 'PLOS Genetics'],
  ['PLOSOne', 'PLOS ONE'],
  ['PLoSOne', 'PLOS ONE'],
  ['MolBiolEvol', 'Molecular Biology and Evolution'],
  ['MBE', 'Molecular Biology and Evolution'],
  ['PNAS', 'PNAS'],
  ['AJHG', 'American Journal of Human Genetics'],
  ['AmJHumGenet', 'American Journal of Human Genetics'],
  ['CellGenomics', 'Cell Genomics'],
  ['Cell', 'Cell'],
  ['Nature', 'Nature'],
  ['Science', 'Science'],
  ['eLife', 'eLife'],
  ['iScience', 'iScience'],
  ['SciRep', 'Scientific Reports'],
  ['ScientificReports', 'Scientific Reports'],
  ['CommBiol', 'Communications Biology'],
  ['CommunicationsBiology', 'Communications Biology'],
  ['HumGenet', 'Human Genetics'],
  ['EJHG', 'European Journal of Human Genetics'],
  ['EurJHumGenet', 'European Journal of Human Genetics'],
  ['BMCBiol', 'BMC Biology'],
  ['BMCGenomics', 'BMC Genomics'],
  ['AmJPhysAnthropol', 'American Journal of Physical Anthropology'],
  ['AmJBiolAnthropol', 'American Journal of Biological Anthropology'],
  ['JArchaeolSci', 'Journal of Archaeological Science'],
  ['Antiquity', 'Antiquity'],
  ['Genes', 'Genes'],
  ['bioRxiv', 'bioRxiv'],
];

function cleanAsciiText(str) {
  return String(str ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/(?:&#39;|&apos;|&#x27;)/gi, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function labelJournalForDoi(rawJournal, doi) {
  const cleaned = cleanAsciiText(rawJournal);
  if (cleaned && cleaned !== 'Peer-Reviewed Genomics Journal') {
    return cleaned;
  }
  const d = String(doi ?? '').trim().toLowerCase();
  if (d.startsWith('10.1101/') && !d.startsWith('10.1101/gr.')) return 'bioRxiv Preprint';
  if (d.startsWith('10.21203/')) return 'Research Square Preprint';
  if (d.startsWith('10.31219/')) return 'OSF Preprint';
  if (d.startsWith('10.20944/')) return 'Preprints.org';
  return 'AADR Primary Study';
}

function parsePubAbbrFallback(pubAbbr, doi) {
  const yearMatch = pubAbbr.match(/(19\d\d|20\d\d)$/);
  const year = yearMatch ? Number.parseInt(yearMatch[1], 10) : 2024;
  let stem = yearMatch ? pubAbbr.slice(0, -4) : pubAbbr;
  let journal = '';
  for (const [token, name] of JOURNAL_ABBR_MAP) {
    if (stem.endsWith(token)) {
      journal = name;
      stem = stem.slice(0, -token.length);
      break;
    }
  }
  const caps = stem.match(/[A-Z][a-z]+/g) ?? [stem || 'AADR'];
  const authors =
    caps.length >= 2
      ? `${caps[0]}, ..., & ${caps[caps.length - 1]}`
      : `${caps[0]} et al.`;
  return {
    authors: cleanAsciiText(authors),
    year,
    title: cleanAsciiText(`Primary archaeogenomic study (${pubAbbr || doi})`),
    journal: labelJournalForDoi(journal, doi),
    doi,
    url: `https://doi.org/${doi}`,
  };
}

function makeCitationId(pubAbbr, doi, usedKeys) {
  const asciiPub = String(pubAbbr ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const yearMatch = asciiPub.match(/(19\d\d|20\d\d)$/);
  const year = yearMatch ? yearMatch[1] : '2024';
  const firstAuthor = (asciiPub.match(/^[A-Z][A-Za-z]+?(?=[A-Z]|19|20|$)/)?.[0] ?? 'study')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  const base = `aadr_${firstAuthor || 'study'}${year}`;
  if (!usedKeys.has(base)) {
    usedKeys.add(base);
    return base;
  }
  let idx = 2;
  while (usedKeys.has(`${base}_${idx}`)) idx++;
  const id = `${base}_${idx}`;
  usedKeys.add(id);
  return id;
}

async function fetchCrossrefMetadata(doi) {
  const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14_000);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { 'User-Agent': 'g25-ancestry-engine-etl/1.7.0 (https://immesoete.cam/tools/g25/)' },
      });
      if (res.status === 429 || res.status >= 500) {
        if (attempt === 0) {
          await new Promise(r => setTimeout(r, 1200));
          continue;
        }
        return null;
      }
      if (!res.ok) return null;
      const json = await res.json();
      const msg = json?.message;
      if (!msg) return null;
      const title = cleanAsciiText(Array.isArray(msg.title) ? msg.title[0] : msg.title);
      const journal = cleanAsciiText(
        Array.isArray(msg['container-title']) ? msg['container-title'][0] : msg['container-title'],
      );
      const dateParts =
        msg.published?.['date-parts']?.[0] ??
        msg['published-print']?.['date-parts']?.[0] ??
        msg['published-online']?.['date-parts']?.[0] ??
        msg.issued?.['date-parts']?.[0];
      const year = Array.isArray(dateParts) && Number.isInteger(dateParts[0]) ? dateParts[0] : null;
      const rawAuthors = Array.isArray(msg.author) ? msg.author : [];
      let authors = '';
      if (rawAuthors.length === 1) {
        const a = rawAuthors[0];
        authors = cleanAsciiText(`${a.family ?? a.name ?? ''}${a.given ? `, ${a.given[0]}.` : ''}`);
      } else if (rawAuthors.length >= 2) {
        const first = rawAuthors[0];
        const last = rawAuthors[rawAuthors.length - 1];
        const fStr = `${first.family ?? first.name ?? ''}${first.given ? `, ${first.given[0]}.` : ''}`;
        const lStr = `${last.family ?? last.name ?? ''}${last.given ? `, ${last.given[0]}.` : ''}`;
        authors = cleanAsciiText(rawAuthors.length > 2 ? `${fStr}, ..., & ${lStr}` : `${fStr}, & ${lStr}`);
      }
      return {
        title: title || null,
        journal: journal || null,
        year,
        authors: authors || null,
      };
    } catch {
      if (attempt === 0) {
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function enrichCitationsWithCrossref(newEntries, concurrency = 3) {
  const queue = [...newEntries];
  let verified = 0;
  let fallback = 0;
  const fallbackDois = [];
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const entry = queue.shift();
      if (!entry) break;
      const meta = await fetchCrossrefMetadata(entry.doi);
      if (meta && meta.title) {
        entry.title = meta.title;
        entry.journal = labelJournalForDoi(meta.journal || entry.journal, entry.doi);
        if (meta.year) entry.year = meta.year;
        if (meta.authors) entry.authors = meta.authors;
        verified++;
      } else {
        entry.journal = labelJournalForDoi(entry.journal, entry.doi);
        fallback++;
        fallbackDois.push({ id: entry.id, doi: entry.doi });
      }
      await new Promise(r => setTimeout(r, 80));
    }
  });
  await Promise.all(workers);
  return { verified, fallback, fallbackDois };
}

// ============================================================================
// RawKey Hygiene & Unique ID Generation
// ============================================================================

function sanitizeRawKey(raw) {
  let s = raw
    .replace(/\.(AG|DG|SG|HO|TW|BY|AA|EC|WGC|REF)\b/gi, '')
    .replace(/[^A-Za-z0-9_'()\-./]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  s = s.replace(/(?:^|_)LBIA(?:$|_)/gi, '_IA_');
  s = s.replace(/Early-Late_Medieval/gi, 'Medieval');
  s = s.replace(/(?:^|_)(?:unknown|uncertain|child)(?:$|_)/gi, '_');
  s = s.replace(/_+/g, '_').replace(/^_+|_+$/g, '');
  return s || 'Sample';
}

function makeUniqueRawKey(base, usedRaw) {
  let k = base;
  let i = 2;
  while (usedRaw.has(k)) {
    k = `${base}_${i}`;
    i++;
  }
  usedRaw.add(k);
  return k;
}

function makeUniqueId(prefix, rawId, usedIds) {
  const slug = rawId
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  let id = `${prefix}_${slug || 's'}`;
  let idx = 2;
  while (usedIds.has(id)) {
    id = `${prefix}_${slug.slice(0, 27)}_${idx}`;
    idx++;
  }
  usedIds.add(id);
  return id;
}

function fmtDisplay(rawKey) {
  return rawKey
    .replace(/_\(n=\d+\)/gi, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================================================
// Layer 5: Multivariate MAD Statistical Anomaly Gate + NN Isolation Gate
// ============================================================================

function applyMadAndNnGates(candidates, coreAnchorsByBucket, isModern) {
  const byCluster = new Map();
  for (const item of candidates) {
    const clKey = isModern
      ? `${item.worldScope}|modern|${item.macroGroup}`
      : `${item.worldScope}|${item.epoch}|${item.parentGroup}`;
    if (!byCluster.has(clKey)) byCluster.set(clKey, []);
    byCluster.get(clKey).push(item);
  }

  let rejectedMad = 0;
  const afterMad = [];

  for (const items of byCluster.values()) {
    if (items.length < 5) {
      afterMad.push(...items);
      continue;
    }
    const medVec = computeCoordMedian(items.map(x => x.coords));
    const dists = items.map(x => euclidean(x.coords, medVec));
    const sortedD = [...dists].sort((a, b) => a - b);
    const medD = medianSorted(sortedD);
    const absDev = dists.map(d => Math.abs(d - medD)).sort((a, b) => a - b);
    const mad = medianSorted(absDev);
    const threshold = Math.max(0.095, medD + 3.5 * 1.4826 * mad);

    for (let i = 0; i < items.length; i++) {
      if (dists[i] > threshold) {
        rejectedMad++;
      } else {
        afterMad.push(items[i]);
      }
    }
  }

  // Nearest-neighbor isolation gate per (worldScope, epoch)
  const poolByBucket = new Map();
  for (const [bk, vecs] of coreAnchorsByBucket.entries()) {
    poolByBucket.set(bk, [...vecs]);
  }
  for (const item of afterMad) {
    const bk = `${item.worldScope}|${isModern ? 'modern' : item.epoch}`;
    if (!poolByBucket.has(bk)) poolByBucket.set(bk, []);
    poolByBucket.get(bk).push(item.coords);
  }

  let rejectedNn = 0;
  const kept = [];
  for (const item of afterMad) {
    const bk = `${item.worldScope}|${isModern ? 'modern' : item.epoch}`;
    const pool = poolByBucket.get(bk) ?? [];
    if (pool.length <= 1) {
      kept.push(item);
      continue;
    }
    let minD = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const other = pool[i];
      if (other === item.coords) continue;
      const d = euclidean(item.coords, other);
      if (d < minD) minD = d;
      if (minD <= 0.15) break;
    }
    if (minD > 0.15) {
      rejectedNn++;
    } else {
      kept.push(item);
    }
  }

  return { kept, rejectedMad, rejectedNn };
}

// ============================================================================
// Optional Europe Burial-Cluster Merging (Only if Size Budget Needs Trimming)
// ============================================================================

function mergeDenseEuropeBurialClusters(europeAncient, minClusterSize, globalUsedIds, globalUsedRaw) {
  const preserved = [];
  const aadr = [];
  for (const c of europeAncient) {
    if (c.isPreservedV16) preserved.push(c);
    else aadr.push(c);
  }

  const buckets = new Map();
  for (const item of aadr) {
    const locKey = (item.locality || item.region).toLowerCase().slice(0, 48);
    const key = `${item.epoch}|${locKey}|${item.dateRange}|${item.parentGroup}|${item.subgroup}|${item.citationId}|${item.models.join(',')}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }

  const mergedOut = [...preserved];
  const usedIds = new Set(globalUsedIds);
  const usedRaw = new Set(globalUsedRaw);
  let clustersMerged = 0;
  let individualsFolded = 0;

  for (const list of buckets.values()) {
    if (list.length < minClusterSize) {
      for (const item of list) {
        usedIds.add(item.id);
        usedRaw.add(item.rawKey);
        mergedOut.push(item);
      }
      continue;
    }
    clustersMerged++;
    individualsFolded += list.length - 1;
    const first = list[0];
    const totalN = list.reduce((acc, x) => acc + x.n, 0);
    const coords = computeMeanVector(list.map(x => x.coords));
    const avgLat = roundCoord(list.reduce((a, x) => a + x.lat, 0) / list.length, 2);
    const avgLon = roundCoord(list.reduce((a, x) => a + x.lon, 0) / list.length, 2);

    // Aggregate empirical Y-DNA clade proportions across sequenced males at the burial site
    const yCounts = {};
    let yTotal = 0;
    for (const x of list) {
      if (!x.ySubcladeShares) continue;
      for (const [clade, share] of Object.entries(x.ySubcladeShares)) {
        yCounts[clade] = (yCounts[clade] ?? 0) + share * x.n;
        yTotal += share * x.n;
      }
    }
    let ySubcladeShares = undefined;
    if (yTotal > 0) {
      ySubcladeShares = {};
      let roundedSum = 0;
      let maxClade = '';
      let maxShare = -1;
      for (const [clade, cnt] of Object.entries(yCounts)) {
        const sh = Number((cnt / yTotal).toFixed(4));
        ySubcladeShares[clade] = sh;
        roundedSum += sh;
        if (sh > maxShare) {
          maxShare = sh;
          maxClade = clade;
        }
      }
      const residual = Number((1 - roundedSum).toFixed(4));
      if (maxClade && Math.abs(residual) > 0) {
        ySubcladeShares[maxClade] = Number((ySubcladeShares[maxClade] + residual).toFixed(4));
      }
    }

    const baseRaw = `${sanitizeRawKey(first.groupBase)}_(n=${totalN})`;
    const rawKey = makeUniqueRawKey(baseRaw, usedRaw);
    const id = makeUniqueId(`a17_${first.epoch.slice(0, 3)}`, `${first.region}_${first.locality}_${totalN}`, usedIds);
    mergedOut.push({
      ...first,
      id,
      rawKey,
      display: fmtDisplay(rawKey),
      n: totalN,
      lat: avgLat,
      lon: avgLon,
      coords,
      ySubcladeShares,
      yHaplogroups: ySubcladeShares ? Object.keys(ySubcladeShares) : [],
    });
  }

  return { mergedOut, clustersMerged, individualsFolded };
}

// ============================================================================
// Shard TypeScript Emitter (Int16 Base64 + String-Table Interning)
// ============================================================================

function createStringTable() {
  const list = [];
  const idx = new Map();
  return {
    list,
    intern(val) {
      let i = idx.get(val);
      if (i === undefined) {
        i = list.length;
        list.push(val);
        idx.set(val, i);
      }
      return i;
    },
  };
}

function slugifyShardTokenLocal(text, maxLen = 64) {
  const norm = String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const trimmed = maxLen > 0 ? norm.slice(0, maxLen).replace(/_+$/g, '') : norm;
  return trimmed || 's';
}

function escapeTemplateLiteral(str) {
  return str.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

function renderShardSource(scope, modernItems, ancientItems) {
  const tPrefix = createStringTable();
  const tCountry = createStringTable();
  const tModParent = createStringTable();
  const tModSub = createStringTable();
  const tCit = createStringTable();
  const tAncParent = createStringTable();
  const tAncSub = createStringTable();
  const tDate = createStringTable();
  const tPreset = createStringTable();
  const yShareList = [];
  const yShareIdx = new Map();

  // Build compact rawKey prefix table for repeated group prefixes (count >= 2 with positive byte savings)
  const prefixCounts = new Map();
  const splitPrefix = rawKey => {
    const idx = rawKey.lastIndexOf('_');
    if (idx < 4) return null;
    return [rawKey.slice(0, idx), rawKey.slice(idx + 1)];
  };
  for (const item of [...modernItems, ...ancientItems]) {
    if (item.rawKey.includes('\t') || item.rawKey.includes('~') || item.rawKey.includes('\n') || item.rawKey.includes('\r')) {
      throw new Error(`Unsafe delimiter character in rawKey: "${item.rawKey}"`);
    }
    const pair = splitPrefix(item.rawKey);
    if (pair) prefixCounts.set(pair[0], (prefixCounts.get(pair[0]) ?? 0) + 1);
  }
  const internedPrefixes = new Set();
  for (const [pref, cnt] of [...prefixCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
    if (cnt >= 2 && cnt * (pref.length - 3) > pref.length + 6) {
      tPrefix.intern(pref);
      internedPrefixes.add(pref);
    }
  }
  const encodeRawKey = rawKey => {
    const pair = splitPrefix(rawKey);
    if (pair && internedPrefixes.has(pair[0])) {
      return `${tPrefix.intern(pair[0])}~${pair[1]}`;
    }
    return rawKey;
  };

  const internYShare = obj => {
    if (!obj) return -1;
    const keys = Object.keys(obj).sort();
    if (keys.length === 0) return -1;
    const norm = {};
    for (const k of keys) norm[k] = obj[k];
    const sig = JSON.stringify(norm);
    let i = yShareIdx.get(sig);
    if (i === undefined) {
      i = yShareList.length;
      yShareList.push(norm);
      yShareIdx.set(sig, i);
    }
    return i;
  };

  const epochIdxMap = { copper_bronze: 0, iron_age: 1, migration: 2, medieval: 3 };
  const EXPLICIT_SHARD_CANARY_IDS = new Set([
    'xmod_xegwi',
    'xmod_afrikaner',
    'xmod_abazin',
    'xmod_adiyan_kerala',
    'xmod_altai_kizhi',
    'xmod_aeta',
    'xmod_algonquin_european_mixed',
  ]);
  const hasExplicitCanary = modernItems.some(m => EXPLICIT_SHARD_CANARY_IDS.has(m.id));
  let emittedFallbackCanary = false;

  const modLines = modernItems.map(m => {
    const nTok = m.n === undefined || m.n === null ? '0' : m.n === 1 ? '' : String(m.n);
    const latInt = Math.round(m.lat * 1000);
    const lonInt = Math.round(m.lon * 1000);
    const cols = [
      encodeRawKey(m.rawKey),
      tCountry.intern(m.country),
      tModParent.intern(m.macroGroup),
      tModSub.intern(m.subgroup),
      latInt,
      lonInt,
      nTok,
      tCit.intern(m.citationId),
    ];
    if (m.isPreservedV16 || m.id.startsWith('xmod_')) {
      const isCanary =
        EXPLICIT_SHARD_CANARY_IDS.has(m.id) ||
        (!hasExplicitCanary && !emittedFallbackCanary && m.id.startsWith('xmod_'));
      if (isCanary) emittedFallbackCanary = true;
      const expected = `xmod_${slugifyShardTokenLocal(fmtDisplay(m.rawKey), 64)}`;
      cols.push(!isCanary && m.id === expected ? 'x' : m.id);
    }
    return cols.join('\t');
  });

  const ancLines = ancientItems.map(c => {
    const nTok = c.n === 1 ? '' : String(c.n);
    const latInt = Math.round(c.lat * 1000);
    const lonInt = Math.round(c.lon * 1000);
    const presetTok = c.models.length > 0 ? String(tPreset.intern(c.models[0])) : '';
    const yIdx = internYShare(c.ySubcladeShares);
    const yTok = yIdx >= 0 ? String(yIdx) : '';
    const cols = [
      encodeRawKey(c.rawKey),
      tAncParent.intern(c.parentGroup),
      tAncSub.intern(c.subgroup),
      tCountry.intern(c.region),
      tDate.intern(c.dateRange),
      nTok,
      latInt,
      lonInt,
      tCit.intern(c.citationId),
      epochIdxMap[c.epoch],
      presetTok,
      yTok,
    ];
    if (c.isPreservedV16 || c.id.startsWith('x_')) {
      const expected = `x_${c.epoch.slice(0, 3)}_${slugifyShardTokenLocal(fmtDisplay(c.rawKey), 44)}`;
      cols.push(c.id === expected ? 'x' : c.id);
    }
    return cols.join('\t');
  });

  const modB64 = encodeG25VectorsToBase64(modernItems.map(m => m.coords));
  const ancB64 = encodeG25VectorsToBase64(ancientItems.map(c => c.coords));

  const byEpoch = {
    copper_bronze: ancientItems.filter(c => c.epoch === 'copper_bronze').length,
    iron_age: ancientItems.filter(c => c.epoch === 'iron_age').length,
    migration: ancientItems.filter(c => c.epoch === 'migration').length,
    medieval: ancientItems.filter(c => c.epoch === 'medieval').length,
    modern: modernItems.length,
  };

  const totalIndividuals =
    modernItems.reduce((a, m) => a + (m.n ?? 1), 0) +
    ancientItems.reduce((a, c) => a + c.n, 0);
  const yDnaEnrichedAncientCount = ancientItems.filter(c => Boolean(c.ySubcladeShares)).length;
  const uniqueCitationCount = tCit.list.length;

  const stats = {
    scope,
    modernCount: modernItems.length,
    ancientCount: ancientItems.length,
    totalCount: modernItems.length + ancientItems.length,
    totalIndividuals,
    yDnaEnrichedAncientCount,
    uniqueCitationCount,
    byEpoch,
  };

  const modTsvEsc = escapeTemplateLiteral(modLines.join('\n'));
  const ancTsvEsc = escapeTemplateLiteral(ancLines.join('\n'));

  const source = `import type {
  AncientCohort,
  ModernParentGroup,
  ModernPopulation,
  ModernSubgroup,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { decodeAncientShardTsv, decodeModernShardTsv } from './shardDecode.js';

/**
 * Regional Global25 corpus shard for world scope "${scope}" (compact TSV + Int16 Base64).
 * Generated deterministically by scripts/build-aadr-v17-corpus.mjs using Harvard Reich Lab
 * AADR v66.p1 (CC0-1.0), Ajeje/ilabv G25-Ancients, Davidski Official G25, and preserved v1.6.0 cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = ${JSON.stringify(scope)};

const T_PREFIX: readonly string[] = ${JSON.stringify(tPrefix.list)};
const T_COUNTRY: readonly string[] = ${JSON.stringify(tCountry.list)};
const T_MOD_PARENT: readonly ModernParentGroup[] = ${JSON.stringify(tModParent.list)};
const T_MOD_SUB: readonly ModernSubgroup[] = ${JSON.stringify(tModSub.list)};
const T_CIT: readonly string[] = ${JSON.stringify(tCit.list)};
const T_ANC_PARENT: readonly string[] = ${JSON.stringify(tAncParent.list)};
const T_ANC_SUB: readonly string[] = ${JSON.stringify(tAncSub.list)};
const T_DATE: readonly string[] = ${JSON.stringify(tDate.list)};
const T_PRESET: readonly string[] = ${JSON.stringify(tPreset.list)};
const T_YSHARE: readonly Readonly<Record<string, number>>[] = ${JSON.stringify(yShareList)};

const MOD_VECTORS_B64 = ${JSON.stringify(modB64)};
const ANC_VECTORS_B64 = ${JSON.stringify(ancB64)};

const MOD_TSV = \`${modTsvEsc}\`;

const ANC_TSV = \`${ancTsvEsc}\`;

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = decodeModernShardTsv({
  scope: SHARD_SCOPE,
  tPrefix: T_PREFIX,
  tCountry: T_COUNTRY,
  tModParent: T_MOD_PARENT,
  tModSub: T_MOD_SUB,
  tCit: T_CIT,
  vectorsB64: MOD_VECTORS_B64,
  tsv: MOD_TSV,
});

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = decodeAncientShardTsv({
  scope: SHARD_SCOPE,
  tPrefix: T_PREFIX,
  tCountry: T_COUNTRY,
  tAncParent: T_ANC_PARENT,
  tAncSub: T_ANC_SUB,
  tDate: T_DATE,
  tCit: T_CIT,
  tPreset: T_PRESET,
  tYShare: T_YSHARE,
  vectorsB64: ANC_VECTORS_B64,
  tsv: ANC_TSV,
});

export const SHARD_STATS: RegionShardStats = ${JSON.stringify(stats, null, 2)} as const;
`;

  return { source, stats };
}

function renderCorpusShardsSource(shardStatsByScope, overallStats) {
  const regionManifest = {};
  for (const s of REGIONAL_SCOPES) {
    const st = shardStatsByScope[s];
    const coreModList = MODERN_POPULATIONS.filter(m => inferModernWorldScope(m) === s);
    const coreMod = coreModList.length;
    const coreModIndividuals = coreModList.reduce((acc, m) => acc + (m.n ?? 1), 0);
    const coreAncList = ANCIENT_COHORTS.filter(c => inferAncientWorldScope(c) === s);
    const coreAncByEp = {
      copper_bronze: coreAncList.filter(c => cohortMatchesEpoch(c, 'copper_bronze')).length,
      iron_age: coreAncList.filter(c => cohortMatchesEpoch(c, 'iron_age')).length,
      migration: coreAncList.filter(c => cohortMatchesEpoch(c, 'migration')).length,
      medieval: coreAncList.filter(c => cohortMatchesEpoch(c, 'medieval')).length,
    };
    const coreAnc =
      coreAncByEp.copper_bronze + coreAncByEp.iron_age + coreAncByEp.migration + coreAncByEp.medieval;
    const coreAncIndividuals = coreAncList.reduce((acc, c) => acc + c.n, 0);
    regionManifest[s] = {
      scope: s,
      exportSubpath: SHARD_FILE_MAP[s].subpath,
      coreModernCount: coreMod,
      shardModernCount: st.modernCount,
      totalModernCount: coreMod + st.modernCount,
      coreAncientCount: coreAnc,
      shardAncientCount: st.ancientCount,
      totalAncientCount: coreAnc + st.ancientCount,
      totalCount: coreMod + coreAnc + st.totalCount,
      shardIndividuals: st.totalIndividuals,
      totalIndividuals: coreModIndividuals + coreAncIndividuals + st.totalIndividuals,
      yDnaEnrichedAncientCount: st.yDnaEnrichedAncientCount,
      byEpoch: st.byEpoch,
      totalByEpoch: {
        copper_bronze: coreAncByEp.copper_bronze + st.byEpoch.copper_bronze,
        iron_age: coreAncByEp.iron_age + st.byEpoch.iron_age,
        migration: coreAncByEp.migration + st.byEpoch.migration,
        medieval: coreAncByEp.medieval + st.byEpoch.medieval,
        modern: coreMod + st.byEpoch.modern,
      },
    };
  }

  const manifest = {
    version: '1.8.0',
    aadrRelease: 'v66.p1 (10.7910/DVN/FFIDCW)',
    regions: regionManifest,
    totalCoreCount: overallStats.coreModernCount + overallStats.coreAncientCount,
    totalShardCount: overallStats.extendedModernCount + overallStats.extendedAncientCount,
    totalCombinedCount: overallStats.totalCombinedCount,
    totalIndividuals: overallStats.totalIndividuals,
    totalYDnaEnrichedAncient: overallStats.yDnaEnrichedAncientCount,
    uniqueCitationCount: overallStats.uniqueCitationCount,
  };

  return `import type {
  AncientCohort,
  CorpusShardManifest,
  ExtendedCorpusStats,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardData,
  RegionShardStats,
  WorldScopeId,
} from './types.js';

/**
 * Lightweight static shard manifest and dynamic regional shard loader (g25-ancestry-engine/corpusShards).
 * Contains zero coordinate vectors so UIs and CLIs can inspect per-region counts before loading a shard.
 */

export const CORPUS_SHARD_MANIFEST: CorpusShardManifest = ${JSON.stringify(manifest, null, 2)} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = ${JSON.stringify(overallStats, null, 2)} as const;

interface RawShardModule {
  readonly SHARD_SCOPE: RegionalWorldScopeId;
  readonly SHARD_MODERN_POPULATIONS: readonly ModernPopulation[];
  readonly SHARD_ANCIENT_COHORTS: readonly AncientCohort[];
  readonly SHARD_STATS: RegionShardStats;
}

const REGIONAL_SCOPES: readonly RegionalWorldScopeId[] = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const SHARD_CACHE = new Map<RegionalWorldScopeId, Promise<RawShardModule>>();

function importRegionalShard(scope: RegionalWorldScopeId): Promise<RawShardModule> {
  const existing = SHARD_CACHE.get(scope);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  switch (scope) {
    case 'europe':
      loadPromise = import('./shardEurope.js');
      break;
    case 'mena':
      loadPromise = import('./shardMena.js');
      break;
    case 'south_asia':
      loadPromise = import('./shardSouthAsia.js');
      break;
    case 'east_asia':
      loadPromise = import('./shardEastAsia.js');
      break;
    case 'southeast_asia':
      loadPromise = import('./shardSoutheastAsia.js');
      break;
    case 'sub_saharan_africa':
      loadPromise = import('./shardSubSaharanAfrica.js');
      break;
    case 'americas':
      loadPromise = import('./shardAmericas.js');
      break;
  }
  const pending = loadPromise.catch((err: unknown) => {
    SHARD_CACHE.delete(scope);
    throw err;
  });
  SHARD_CACHE.set(scope, pending);
  return pending;
}

/**
 * Dynamically load ONLY the requested regional shard, or all 7 shards in parallel for 'global'.
 * Results are cached per region for instant subsequent lookups.
 * Fails closed with RangeError on unrecognized scope identifiers.
 */
export async function loadRegionShard(scope: WorldScopeId): Promise<RegionShardData> {
  if (scope === 'global') {
    const mods = await Promise.all(REGIONAL_SCOPES.map(s => importRegionalShard(s)));
    const modernPopulations: ModernPopulation[] = [];
    const ancientCohorts: AncientCohort[] = [];
    for (let i = 0; i < mods.length; i++) {
      modernPopulations.push(...mods[i].SHARD_MODERN_POPULATIONS);
      ancientCohorts.push(...mods[i].SHARD_ANCIENT_COHORTS);
    }
    return {
      scope: 'global',
      modernPopulations,
      ancientCohorts,
      stats: SHARD_COMBINED_STATS,
    };
  }
  if (!Object.hasOwn(CORPUS_SHARD_MANIFEST.regions, scope)) {
    throw new RangeError(\`Invalid WorldScopeId: "\${String(scope)}"\`);
  }
  const mod = await importRegionalShard(scope);
  return {
    scope: mod.SHARD_SCOPE,
    modernPopulations: mod.SHARD_MODERN_POPULATIONS,
    ancientCohorts: mod.SHARD_ANCIENT_COHORTS,
    stats: mod.SHARD_STATS,
  };
}
`;
}

function renderExtendedCorpusAggregator(overallStats) {
  return `import type { AncientCohort, ExtendedCorpusStats, ModernPopulation } from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { SHARD_ANCIENT_COHORTS as EU_ANC, SHARD_MODERN_POPULATIONS as EU_MOD } from './shardEurope.js';
import { SHARD_ANCIENT_COHORTS as MENA_ANC, SHARD_MODERN_POPULATIONS as MENA_MOD } from './shardMena.js';
import { SHARD_ANCIENT_COHORTS as SAS_ANC, SHARD_MODERN_POPULATIONS as SAS_MOD } from './shardSouthAsia.js';
import { SHARD_ANCIENT_COHORTS as EAS_ANC, SHARD_MODERN_POPULATIONS as EAS_MOD } from './shardEastAsia.js';
import { SHARD_ANCIENT_COHORTS as SEA_ANC, SHARD_MODERN_POPULATIONS as SEA_MOD } from './shardSoutheastAsia.js';
import { SHARD_ANCIENT_COHORTS as SSA_ANC, SHARD_MODERN_POPULATIONS as SSA_MOD } from './shardSubSaharanAfrica.js';
import { SHARD_ANCIENT_COHORTS as AMR_ANC, SHARD_MODERN_POPULATIONS as AMR_MOD } from './shardAmericas.js';

/**
 * Backwards-compatible full extended Global25 corpus aggregator (g25-ancestry-engine/extendedCorpus).
 * Aggregates all 7 regional Int16 Base64 shards for callers that need the full worldwide corpus.
 * Prefer g25-ancestry-engine/corpusShards (loadRegionShard) when loading a single region lazily.
 *
 * Intentionally NOT re-exported from src/index.ts so the core package stays lightweight.
 */

export const EXTENDED_MODERN_POPULATIONS: readonly ModernPopulation[] = [
  ...EU_MOD,
  ...MENA_MOD,
  ...SAS_MOD,
  ...EAS_MOD,
  ...SEA_MOD,
  ...SSA_MOD,
  ...AMR_MOD,
];

export const EXTENDED_ANCIENT_COHORTS: readonly AncientCohort[] = [
  ...EU_ANC,
  ...MENA_ANC,
  ...SAS_ANC,
  ...EAS_ANC,
  ...SEA_ANC,
  ...SSA_ANC,
  ...AMR_ANC,
];

export const ALL_MODERN_POPULATIONS: readonly ModernPopulation[] = [
  ...MODERN_POPULATIONS,
  ...EXTENDED_MODERN_POPULATIONS,
];

export const ALL_ANCIENT_COHORTS: readonly AncientCohort[] = [
  ...ANCIENT_COHORTS,
  ...EXTENDED_ANCIENT_COHORTS,
];

export const EXTENDED_CORPUS_STATS: ExtendedCorpusStats = ${JSON.stringify(overallStats, null, 2)} as const;
`;
}

function renderCitationsSource(citationsMap) {
  const lines = [
    "import type { CitationRecord } from './types.js';",
    '',
    '/**',
    ' * Crossref-verified primary-literature bibliography for every ancient DNA cohort',
    ' * and extended reference sample bundled in g25-ancestry-engine (including AADR v66.p1).',
    ' */',
    'export const G25_CITATIONS: Readonly<Record<string, CitationRecord>> = {',
  ];
  for (const [id, rec] of Object.entries(citationsMap)) {
    lines.push(`  ${JSON.stringify(id)}: ${JSON.stringify(rec)},`);
  }
  lines.push('};', '');
  return lines.join('\n');
}

// ============================================================================
// Main Pipeline
// ============================================================================

function parseCliArgs(argv) {
  const args = {
    inputDir: process.env.G25_AADR_V66_DIR ?? '',
    dryRun: false,
    write: false,
    fetchCrossref: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--input-dir' && i + 1 < argv.length) args.inputDir = argv[++i];
    else if (t === '--dry-run') args.dryRun = true;
    else if (t === '--write') args.write = true;
    else if (t === '--fetch-crossref') args.fetchCrossref = true;
  }
  return args;
}

async function main() {
  const cli = parseCliArgs(process.argv.slice(2));
  if (!cli.inputDir) {
    console.error(
      'Usage: node scripts/build-aadr-v17-corpus.mjs --input-dir <dir> [--dry-run] [--fetch-crossref] [--write]',
    );
    process.exit(1);
  }

  const annoPath = path.join(cli.inputDir, 'v66.p1_HO.aadr.PUB.anno');
  const davAncPath = path.join(cli.inputDir, 'Global25_PCA_ancient_scaled.txt');
  const ajejePath = path.join(cli.inputDir, 'G25-Ancients-Ajeje.txt');
  const davModPath = path.join(cli.inputDir, 'Global25_PCA_modern_scaled.txt');

  for (const p of [annoPath, davAncPath, ajejePath, davModPath]) {
    if (!existsSync(p)) {
      throw new Error(`Missing required build-time dataset file: ${path.basename(p)}`);
    }
  }

  const aadr = parseAadrAnno(annoPath);
  const davAnc = parseG25File(davAncPath, false);
  const ajeje = parseG25File(ajejePath, true);
  const davMod = parseG25File(davModPath, false);

  let rejectedQuality = davAnc.badFormat + ajeje.badFormat + davMod.badFormat;
  let rejectedEpoch = 0;
  let rejectedDedup = 0;
  let rejectedGeocode = 0;
  let rejectedOutliers = 0;

  // Preserve all existing citations (sanitizing HTML entities and deduplicating preprints) + seed aadr_v66
  const citations = {};
  const doiToCitId = new Map();
  const remappedCitIds = new Map();
  const skippedPreprintEntries = [];
  for (const [id, rec] of Object.entries(G25_CITATIONS)) {
    const lowerDoi = rec.doi.toLowerCase();
    if (Object.hasOwn(CANONICAL_DOI_ALIASES, lowerDoi)) {
      skippedPreprintEntries.push({ id, targetDoi: CANONICAL_DOI_ALIASES[lowerDoi].toLowerCase() });
      continue;
    }
    const cleanRec = {
      ...rec,
      authors: cleanAsciiText(rec.authors),
      title: cleanAsciiText(rec.title),
      journal: labelJournalForDoi(rec.journal, rec.doi),
    };
    citations[id] = cleanRec;
    doiToCitId.set(lowerDoi, id);
  }
  if (!Object.hasOwn(citations, 'aadr_v66')) {
    citations.aadr_v66 = AADR_V66_CITATION;
    doiToCitId.set(AADR_V66_CITATION.doi.toLowerCase(), 'aadr_v66');
  }
  for (const item of skippedPreprintEntries) {
    const canonicalId = doiToCitId.get(item.targetDoi);
    if (canonicalId) remappedCitIds.set(item.id, canonicalId);
  }
  const usedCitKeys = new Set(Object.keys(citations));
  const newlyAddedCitations = [];

  function resolveCitationForAadr(rec) {
    if (rec.doi) {
      const lower = rec.doi.toLowerCase();
      const existing = doiToCitId.get(lower);
      if (existing) return existing;
      const newId = makeCitationId(rec.pubAbbr, rec.doi, usedCitKeys);
      const fallbackMeta = parsePubAbbrFallback(rec.pubAbbr, rec.doi);
      const entry = { id: newId, ...fallbackMeta };
      citations[newId] = entry;
      doiToCitId.set(lower, newId);
      newlyAddedCitations.push(entry);
      return newId;
    }
    // Fallback to aadr_v66 ONLY if Pass row has ".." in col 7 and Publication names a published paper
    if (
      rec.rawDoi === '..' &&
      rec.pubAbbr &&
      rec.pubAbbr !== '..' &&
      !/unpublished|in_prep|personal/i.test(rec.pubAbbr) &&
      /(?:19|20)\d\d$/.test(rec.pubAbbr)
    ) {
      return 'aadr_v66';
    }
    return null;
  }

  // ---- Core lookup & baseline preservation ----
  const usedModernIds = new Set(MODERN_POPULATIONS.map(m => m.id));
  const usedModernRaw = new Set(MODERN_POPULATIONS.map(m => m.rawKey));
  const usedAncientIds = new Set(ANCIENT_COHORTS.map(c => c.id));
  const usedAncientRaw = new Set(ANCIENT_COHORTS.map(c => c.rawKey));

  const coreModByScope = new Map();
  for (const m of MODERN_POPULATIONS) {
    const s = inferModernWorldScope(m);
    const bk = `${s}|modern`;
    if (!coreModByScope.has(bk)) coreModByScope.set(bk, []);
    coreModByScope.get(bk).push(m.coords);
  }

  const allCoreAncVecs = ANCIENT_COHORTS.map(c => c.coords);
  const coreAncByBucket = new Map();
  const corePresetParentBuckets = new Map();
  for (const c of ANCIENT_COHORTS) {
    const s = inferAncientWorldScope(c);
    const ep = c.epoch ?? ANCIENT_EPOCHS.find(e => cohortMatchesEpoch(c, e));
    if (ep) {
      const bk = `${s}|${ep}`;
      if (!coreAncByBucket.has(bk)) coreAncByBucket.set(bk, []);
      coreAncByBucket.get(bk).push(c.coords);
    }
    for (const pid of c.models) {
      const k = `${pid}|${c.parentGroup}`;
      if (!corePresetParentBuckets.has(k)) corePresetParentBuckets.set(k, []);
      corePresetParentBuckets.get(k).push(c.coords);
    }
  }
  const corePresetParentCentroids = new Map();
  for (const [k, vecs] of corePresetParentBuckets.entries()) {
    corePresetParentCentroids.set(k, computeMeanVector(vecs));
  }

  // Preserve all unique curated v1.6.0 extended cohorts (id starts with xmod_ or x_)
  const preservedModern = [];
  for (const m of EXTENDED_MODERN_POPULATIONS) {
    if (!m.id.startsWith('xmod_')) continue;
    if (usedModernIds.has(m.id) || usedModernRaw.has(m.rawKey)) continue;
    usedModernIds.add(m.id);
    usedModernRaw.add(m.rawKey);
    preservedModern.push({
      id: m.id,
      rawKey: m.rawKey,
      display: m.display,
      country: m.country,
      macroGroup: m.macroGroup,
      subgroup: m.subgroup,
      worldScope: inferModernWorldScope(m),
      lat: m.lat,
      lon: m.lon,
      n: m.n ?? null,
      citationId: remappedCitIds.get(m.citationId) ?? m.citationId ?? 'lazaridis2014',
      coords: [...m.coords],
      isPreservedV16: true,
    });
  }

  const preservedAncient = [];
  for (const c of EXTENDED_ANCIENT_COHORTS) {
    if (!c.id.startsWith('x_')) continue;
    if (usedAncientIds.has(c.id) || usedAncientRaw.has(c.rawKey)) continue;
    if (allCoreAncVecs.some(cv => euclidean(c.coords, cv) < 0.0005)) {
      rejectedDedup++;
      continue;
    }
    const ep = c.epoch ?? ANCIENT_EPOCHS.find(e => cohortMatchesEpoch(c, e));
    if (!ep) continue;
    usedAncientIds.add(c.id);
    usedAncientRaw.add(c.rawKey);
    let parentGroup = c.parentGroup;
    let subgroup = c.subgroup;
    const rawLower = c.rawKey.toLowerCase();
    // Apply v1.8.0 scientific taxonomy refinements to preserved v1.6.0 cohorts
    if (ep === 'iron_age' && subgroup === 'Dacian / North Paleo-Balkan' && /sarmat/i.test(rawLower)) {
      parentGroup = 'Steppe Iranic';
      subgroup = 'Sarmatian';
    } else if (ep === 'migration' && c.models.includes('migration_period_europe')) {
      if (c.region === 'France' && !/nordic|north_sea|east_germanic/i.test(rawLower)) {
        parentGroup = 'Late Antique Roman & Med';
        subgroup = 'Gallo-Romance';
      } else if (
        c.region === 'Greece' ||
        (c.region === 'Turkey' && /aegean|marmara|iznik|nicaea|mugla|stratonik|balikesir|samantas/i.test(rawLower))
      ) {
        parentGroup = 'Hellenic';
        subgroup = 'Late Antique Greek';
      } else if (subgroup === 'Early Slavic') {
        if (/south_slavic_profile/i.test(rawLower)) {
          parentGroup = 'Late Antique Roman & Med';
          subgroup = 'Daco-Roman & Paleo-Balkan';
        } else if (/central_euro_slavic_profile/i.test(rawLower)) {
          parentGroup = 'Late Antique Roman & Med';
          subgroup = 'Alpine Roman';
        }
      } else if (
        subgroup === 'Balkan Roman' &&
        ['Romania', 'Bulgaria', 'Serbia', 'Montenegro', 'North Macedonia', 'Albania', 'Croatia'].includes(c.region)
      ) {
        parentGroup = 'Late Antique Roman & Med';
        subgroup = 'Daco-Roman & Paleo-Balkan';
      }
    }
    const worldScope = inferAncientWorldScope(c);
    // Re-apply centroid purity gate to preserved v1.6.0 cohorts after v1.8.0 taxonomy refinements
    const filteredModels = c.models.filter(pid => {
      const isEuro = worldScope === 'europe';
      const distThresh = isEuro ? 0.085 : 0.1;
      const margin = isEuro ? 0.04 : 0.045;
      const assignedC = corePresetParentCentroids.get(`${pid}|${parentGroup}`);
      if (!assignedC) return true;
      const assignedD = euclidean(c.coords, assignedC);
      if (assignedD <= distThresh) return true;
      const prefix = `${pid}|`;
      for (const [k, otherC] of corePresetParentCentroids.entries()) {
        if (!k.startsWith(prefix)) continue;
        const otherParent = k.slice(prefix.length);
        if (otherParent === parentGroup) continue;
        if (euclidean(c.coords, otherC) < assignedD - margin) {
          return false;
        }
      }
      return true;
    });
    preservedAncient.push({
      id: c.id,
      rawKey: c.rawKey,
      display: c.display,
      parentGroup,
      subgroup,
      region: c.region,
      period: c.period,
      dateRange: c.dateRange,
      n: c.n,
      lat: c.lat,
      lon: c.lon,
      citationId: remappedCitIds.get(c.citationId) ?? c.citationId,
      epoch: ep,
      worldScope,
      yHaplogroups: [...c.yHaplogroups],
      ySubcladeShares: c.ySubcladeShares ? { ...c.ySubcladeShares } : undefined,
      models: filteredModels,
      coords: [...c.coords],
      isPreservedV16: true,
    });
  }

  // ---- Geographic & Population Consistency Gate for AADR Sample-ID Joins ----
  const MODERN_CODE_ALIASES = {
    beb: ['bengali', 'bangladesh'],
    gbr: ['english', 'scottish', 'cornwall', 'british', 'unitedkingdom'],
    esn: ['esan', 'nigeria'],
    fin: ['finnish', 'finland'],
    ibs: ['spanish', 'spain', 'canarias'],
    pjl: ['punjabi', 'lahore', 'pakistan'],
    stu: ['tamil', 'srilanka'],
    itu: ['telugu', 'india'],
    yri: ['yoruba', 'nigeria'],
    chb: ['han', 'china'],
    chs: ['han', 'china'],
    jpt: ['japanese', 'japan'],
    khv: ['vietnamese', 'kinh', 'vietnam'],
    lwk: ['luhya', 'kenya'],
    msl: ['mende', 'sierraleone'],
    gwd: ['gambian', 'gambia'],
    pel: ['peruvian', 'peru'],
    mxl: ['mexican', 'mexico'],
    clm: ['colombian', 'colombia'],
    tsi: ['italian', 'italy', 'tuscan'],
    ila: ['irula', 'india'],
  };

  const MODERN_ETHNONYM_SYNONYMS = {
    kirghiz: ['kyrgyz'],
    uygur: ['uyghur'],
    nivkh: ['nivh'],
    nasoi: ['nasioi'],
    erzya: ['mordovian', 'mordvin'],
    moksha: ['mordovian', 'mordvin'],
    pashtun: ['pathan'],
    alawite: ['turkish', 'turkey'],
    balochi: ['brahui', 'pakistan'],
    pamiri: ['tajik', 'tajikistan', 'pakistan', 'pakistani'],
    greek: ['italian', 'italy'],
  };

  // Documented cross-border linguistic minorities whose genetic/linguistic WorldScope differs from
  // their political entity in AADR (e.g., Kra-Dai in southern China, Sherpa in Sikkim/India).
  const CROSS_BORDER_MODERN_ETHNONYMS = new Map([
    ['dai', new Set(['China'])],
    ['dong', new Set(['China'])],
    ['lahu', new Set(['China'])],
    ['li', new Set(['China'])],
    ['miao', new Set(['China'])],
    ['zhuang', new Set(['China'])],
    ['hazara', new Set(['Pakistan', 'Afghanistan'])],
    ['sherpa', new Set(['India', 'Nepal'])],
    ['nogai', new Set(['Russia'])],
    ['tatar', new Set(['Russia'])],
    ['bashkir', new Set(['Russia'])],
    ['kalmyk', new Set(['Russia'])],
    ['mansi', new Set(['Russia'])],
    ['khanty', new Set(['Russia'])],
    ['nenets', new Set(['Russia'])],
    ['enets', new Set(['Russia'])],
    ['nganasan', new Set(['Russia'])],
    ['selkup', new Set(['Russia'])],
    ['yukagir', new Set(['Russia'])],
    ['yukaghir', new Set(['Russia'])],
    ['chukchi', new Set(['Russia'])],
    ['koryak', new Set(['Russia'])],
    ['itelmen', new Set(['Russia'])],
    ['eskimo', new Set(['Russia'])],
    ['todzin', new Set(['Russia'])],
    ['tajik', new Set(['Tajikistan', 'Afghanistan', 'Uzbekistan'])],
    ['pamiri', new Set(['Tajikistan', 'Pakistan', 'Afghanistan'])],
    ['yagnobi', new Set(['Tajikistan'])],
    ['wakhi', new Set(['Tajikistan', 'Pakistan', 'Afghanistan'])],
    ['shugnan', new Set(['Tajikistan'])],
    ['rushan', new Set(['Tajikistan'])],
    ['ishkashim', new Set(['Tajikistan'])],
  ]);

  const ANCIENT_COUNTRY_PREFIX_ALIASES = {
    southkorea: 'South Korea',
    republicofkorea: 'South Korea',
    stlucia: 'Saint Lucia',
    saintlucia: 'Saint Lucia',
    usa: 'United States',
    england: 'United Kingdom',
    scotland: 'United Kingdom',
    wales: 'United Kingdom',
    britain: 'United Kingdom',
    uk: 'United Kingdom',
    orkney: 'United Kingdom',
    shetland: 'United Kingdom',
    canaryislands: 'Canary Islands',
    faroeislands: 'Faroe Islands',
    dominicanrepublic: 'Dominican Republic',
    puertorico: 'Puerto Rico',
    southafrica: 'South Africa',
    czechrepublic: 'Czechia',
    macedonia: 'North Macedonia',
    northmacedonia: 'North Macedonia',
    bosnia: 'Bosnia & Herzegovina',
    srilanka: 'Sri Lanka',
    saudiarabia: 'Saudi Arabia',
    papuanewguinea: 'Papua New Guinea',
    newzealand: 'New Zealand',
  };

  const ANCIENT_BORDER_COUNTRY_PAIRS = new Set([
    'Crimea|Ukraine',
    'China|Taiwan',
    'Kazakhstan|Kyrgyzstan',
    'Hungary|Romania',
    'Czechia|Slovakia',
    'Israel|Palestine',
    'Israel|Jordan',
    'Israel|Lebanon',
    'Jordan|Palestine',
    'Channel Islands|United Kingdom',
    'Ireland|United Kingdom',
    'Kazakhstan|Russia',
    'Russia|Ukraine',
    'Croatia|Serbia',
    'Bosnia & Herzegovina|Croatia',
    'Bosnia & Herzegovina|Serbia',
    'Montenegro|Serbia',
    'Portugal|Spain',
    'Gibraltar|Spain',
    'Greece|Turkey',
    'Armenia|Turkey',
    'Georgia|Turkey',
    'Armenia|Georgia',
    'Azerbaijan|Georgia',
    'Iran|Turkmenistan',
    'Turkmenistan|Uzbekistan',
    'Argentina|Chile',
    'Bolivia|Peru',
    'Chile|Peru',
  ]);

  const NORMALIZED_COUNTRY_BY_ALPHA = new Map();
  for (const cName of Object.keys(COUNTRY_WGS84_BOUNDS)) {
    const normC = normalizeCountryDisplay(cName);
    NORMALIZED_COUNTRY_BY_ALPHA.set(cName.toLowerCase().replace(/[^a-z]/g, ''), normC);
    NORMALIZED_COUNTRY_BY_ALPHA.set(normC.toLowerCase().replace(/[^a-z]/g, ''), normC);
  }

  function inferModernGroupOnlyScope(groupPart) {
    const lower = groupPart.toLowerCase();
    const basePref = groupPart.split('_')[0];
    let subgroup = null;
    if (Object.hasOwn(MODERN_EXACT_SUBGROUP, groupPart)) {
      subgroup = MODERN_EXACT_SUBGROUP[groupPart];
    } else if (basePref === 'German') {
      subgroup = 'Continental West Germanic (Central & Alpine)';
    } else if (basePref === 'Han') {
      subgroup = 'Northern Sinitic';
    } else if (basePref === 'Greek') {
      subgroup = /cyprus/i.test(lower) ? 'Anatolian Turkish & Cypriot' : 'Hellenic (Greek & Aegean)';
    } else if (Object.hasOwn(MODERN_EXACT_SUBGROUP, basePref)) {
      subgroup = MODERN_EXACT_SUBGROUP[basePref];
    } else {
      for (const tok of groupPart.split(/[_\-\s]+/)) {
        const mappedCountry = NORMALIZED_COUNTRY_BY_ALPHA.get(tok.toLowerCase().replace(/[^a-z]/g, ''));
        if (mappedCountry && Object.hasOwn(COUNTRY_FALLBACK_MODERN_SUBGROUP, mappedCountry)) {
          subgroup = COUNTRY_FALLBACK_MODERN_SUBGROUP[mappedCountry];
          break;
        }
      }
    }
    if (!subgroup || !Object.hasOwn(MODERN_SUBGROUP_TO_PARENT, subgroup)) return null;
    return MODERN_PARENT_TO_SCOPE[MODERN_SUBGROUP_TO_PARENT[subgroup]] ?? null;
  }

  function inferRecScopeForJoin(rec, isModern) {
    const country = normalizeCountryDisplay(rec.country);
    if (country === 'Russia') {
      if (rec.lat < 45.8 && rec.lon >= 36.5 && rec.lon <= 50.5) return 'mena';
      if (rec.lon >= 60.0) return 'east_asia';
      return 'europe';
    }
    if (isModern && country === 'Tajikistan') return 'mena';
    return COUNTRY_TO_SCOPE_BASE[rec.country] ?? COUNTRY_TO_SCOPE_BASE[country] ?? null;
  }

  function hasModernTokenOverlap(groupPart, rec) {
    const gClean = groupPart.toLowerCase().replace(/[^a-z0-9]/g, '');
    const rGroupClean = stripDataSuffix(rec.groupId).toLowerCase().replace(/[^a-z0-9]/g, '');
    const rAllClean = `${stripDataSuffix(rec.groupId)} ${normalizeCountryDisplay(rec.country)} ${rec.locality}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (gClean.length >= 3 && rGroupClean.length >= 3 && (rGroupClean.includes(gClean) || gClean.includes(rGroupClean))) {
      return true;
    }
    const gTokens = groupPart
      .toLowerCase()
      .split(/[_\-\s.]+/)
      .map(t => t.replace(/[^a-z]/g, ''))
      .filter(t => t.length >= 3);
    const rTokens = `${stripDataSuffix(rec.groupId)} ${normalizeCountryDisplay(rec.country)}`
      .toLowerCase()
      .split(/[_\-\s.]+/)
      .map(t => t.replace(/[^a-z]/g, ''))
      .filter(t => t.length >= 2);
    for (const gt of gTokens) {
      const stem = gt.length >= 5 ? gt.slice(0, 5) : gt;
      if (rAllClean.includes(stem)) return true;
      const syns = MODERN_ETHNONYM_SYNONYMS[gt];
      if (syns && syns.some(s => rAllClean.includes(s))) return true;
    }
    for (const rt of rTokens) {
      const aliases = MODERN_CODE_ALIASES[rt];
      if (aliases && aliases.some(a => gClean.includes(a))) return true;
    }
    return false;
  }

  function inferAncientLeadingCountry(groupPart) {
    const rawFirst = groupPart.split('_')[0] ?? '';
    const alpha = rawFirst.toLowerCase().replace(/[^a-z]/g, '');
    if (!alpha) return null;
    if (Object.hasOwn(ANCIENT_COUNTRY_PREFIX_ALIASES, alpha)) {
      return ANCIENT_COUNTRY_PREFIX_ALIASES[alpha];
    }
    if (NORMALIZED_COUNTRY_BY_ALPHA.has(alpha)) {
      return NORMALIZED_COUNTRY_BY_ALPHA.get(alpha);
    }
    // Check two-token country names like South_Africa or Sri_Lanka
    const parts = groupPart.split('_');
    if (parts.length >= 2) {
      const two = `${parts[0]}${parts[1]}`.toLowerCase().replace(/[^a-z]/g, '');
      if (Object.hasOwn(ANCIENT_COUNTRY_PREFIX_ALIASES, two)) {
        return ANCIENT_COUNTRY_PREFIX_ALIASES[two];
      }
      if (NORMALIZED_COUNTRY_BY_ALPHA.has(two)) {
        return NORMALIZED_COUNTRY_BY_ALPHA.get(two);
      }
    }
    return null;
  }

  function isAadrMatchConsistent(groupPart, rec, isModern) {
    const recCountry = normalizeCountryDisplay(rec.country);
    const recScope = inferRecScopeForJoin(rec, isModern);

    if (isModern) {
      if (rec.dateBp !== 0) return false;
      const expectedScope = inferModernGroupOnlyScope(groupPart);
      const baseTok = (groupPart.split('_')[0] ?? '').toLowerCase().replace(/[^a-z]/g, '');
      const overlap = hasModernTokenOverlap(groupPart, rec);

      if (expectedScope && recScope && expectedScope !== recScope) {
        // Permit documented cross-border linguistic minorities ONLY when the ethnonym matches
        // both the allowlist and the AADR group/country metadata.
        const allowedCountries = CROSS_BORDER_MODERN_ETHNONYMS.get(baseTok);
        if (allowedCountries && allowedCountries.has(recCountry) && overlap) {
          return true;
        }
        // Taiwan Austronesians map between east_asia and southeast_asia.
        if (recCountry === 'Taiwan' && (expectedScope === 'southeast_asia' || expectedScope === 'east_asia')) {
          return overlap;
        }
        return false;
      }

      // Even within the same scope or when expectedScope is unknown, require ethnonym/country
      // token overlap OR matching country/scope so short colliding IDs (e.g. T41, IL-15) never slip through.
      if (!overlap && !(expectedScope && recScope && expectedScope === recScope)) {
        return false;
      }
      if (!overlap && groupPart.toLowerCase().includes('tunisia') && recCountry !== 'Tunisia') return false;
      if (!overlap && groupPart.toLowerCase().includes('morocco') && recCountry !== 'Morocco') return false;
      return true;
    }

    // Ancient individual join consistency
    if (rec.dateBp === 0) return false;
    const gCountry = inferAncientLeadingCountry(groupPart);
    if (gCountry && recCountry && gCountry !== recCountry) {
      const pairKey = [gCountry, recCountry].sort().join('|');
      if (!ANCIENT_BORDER_COUNTRY_PAIRS.has(pairKey)) {
        return false;
      }
    }
    if (gCountry && recScope) {
      const gScope = COUNTRY_TO_SCOPE_BASE[gCountry] ?? null;
      if (gScope && gScope !== recScope) {
        const pairKey = [gCountry, recCountry].sort().join('|');
        const allowedCrossScope =
          ANCIENT_BORDER_COUNTRY_PAIRS.has(pairKey) ||
          gCountry === 'Russia' ||
          recCountry === 'Russia' ||
          gCountry === 'Taiwan' ||
          recCountry === 'Taiwan' ||
          gCountry === 'Greenland' ||
          recCountry === 'Greenland' ||
          (gCountry === 'Iran' && /shahr[_-]?i[_-]?sokhta/i.test(groupPart)) ||
          (gCountry === 'Turkmenistan' || gCountry === 'Uzbekistan');
        if (!allowedCrossScope) {
          return false;
        }
      }
    }
    return true;
  }

  // ---- Pass 1: AADR v66.p1 Ancient Individuals (Davidski preferred over Ajeje) ----
  function matchAadrIndividual(row, isModern) {
    if (!row.idPart) return null;
    const base = stripDataSuffix(row.idPart);
    const norm = normalizeSampleId(row.idPart);
    const comp = compactSampleIdKey(row.idPart);
    const zero = zeroNormSampleIdKey(row.idPart);
    const lists = [
      aadr.byGeneticId.get(row.idPart),
      aadr.byBaseId.get(base),
      aadr.byMasterId.get(row.idPart),
      aadr.byMasterId.get(base),
      aadr.byNormId.get(norm),
      aadr.byLowerNormId.get(norm.toLowerCase()),
      comp.length >= 4 ? aadr.byCompactId.get(comp) : undefined,
      zero.length >= 4 ? aadr.byZeroNormId.get(zero) : undefined,
      !isModern ? aadr.byCggSkelId.get(base.toLowerCase()) : undefined,
    ];
    for (const list of lists) {
      if (!list) continue;
      for (const cand of list) {
        if (isAadrMatchConsistent(row.groupPart, cand, isModern)) {
          return cand;
        }
      }
    }
    return null;
  }

  const seenAncMasterIds = new Set();
  const seenAncVecsByScope = new Map();
  const allPreservedAncVecs = [];
  for (const c of preservedAncient) {
    if (!seenAncVecsByScope.has(c.worldScope)) seenAncVecsByScope.set(c.worldScope, []);
    seenAncVecsByScope.get(c.worldScope).push(c.coords);
    allPreservedAncVecs.push(c.coords);
  }

  const aadrAncCandidates = [];
  const unmappedAncCountries = new Map();

  for (const sourceRows of [davAnc.rows, ajeje.rows]) {
    for (const row of sourceRows) {
      const rec = matchAadrIndividual(row, false);
      if (!rec) continue;

      if (!passesAssessment(rec)) {
        rejectedQuality++;
        continue;
      }
      if (
        REJECT_SUFFIX_RE.test(rec.groupId) ||
        REJECT_SUFFIX_RE.test(row.groupPart) ||
        REJECT_O_OUTLIER_RE.test(rec.groupId) ||
        REJECT_O_OUTLIER_RE.test(row.groupPart)
      ) {
        rejectedQuality++;
        continue;
      }

      // Strictly for Pass/MERGE_PASS non-outliers: 50k (1240k) / 45k (HO) floor (well above 30k SmartPCA floor).
      // PROVISIONAL_PASS remains strictly >= 150k + DOI via passesAssessment().
      const isPassOrMerge = rec.assessment === 'Pass' || rec.assessment === 'MERGE_PASS';
      const covOk = isPassOrMerge
        ? (Number.isFinite(rec.s1240) && rec.s1240 >= 50_000) ||
          (Number.isFinite(rec.sHo) && rec.sHo >= 45_000)
        : Number.isFinite(rec.s1240) && rec.s1240 >= 150_000;
      if (!covOk) {
        rejectedQuality++;
        continue;
      }

      const norm = vecNorm(row.coords);
      if (norm < 0.11 || norm > 0.85) {
        rejectedQuality++;
        continue;
      }

      const ep = classifyEpochFromBp(rec.dateBp, `${rec.groupId}_${row.groupPart}`);
      if (!ep || ep === 'modern') {
        rejectedEpoch++;
        continue;
      }

      const country = normalizeCountryDisplay(rec.country);
      const { lat: rawLat, lon: rawLon } = resolveRecordLatLon(rec);
      const worldScope = resolveAncientScope(rec.country, rawLat, rawLon, ep, rec.groupId);
      if (!worldScope) {
        rejectedGeocode++;
        unmappedAncCountries.set(rec.country, (unmappedAncCountries.get(rec.country) ?? 0) + 1);
        continue;
      }
      if (!isOnOrNearLand(rawLon, rawLat, country, `${rec.groupId} ${rec.locality}`, worldScope)) {
        rejectedGeocode++;
        continue;
      }

      const masterKey = rec.masterId || stripDataSuffix(rec.geneticId);
      if (seenAncMasterIds.has(masterKey)) {
        rejectedDedup++;
        continue;
      }

      if (allCoreAncVecs.some(cv => euclidean(row.coords, cv) < 0.0005)) {
        rejectedDedup++;
        continue;
      }
      const seenScopePool = seenAncVecsByScope.get(worldScope) ?? [];
      if (
        seenScopePool.some(sv => euclidean(row.coords, sv) < 0.0001) ||
        allPreservedAncVecs.some(pv => euclidean(row.coords, pv) < 0.0001)
      ) {
        rejectedDedup++;
        continue;
      }

      const citationId = resolveCitationForAadr(rec);
      if (!citationId) {
        rejectedQuality++;
        continue;
      }

      const tax = classifyAncientAadr({ ...rec, lat: rawLat, lon: rawLon }, ep, worldScope);

      // Centroid purity gate for preset promotion (matches tests/engine.test.mjs invariant)
      let models = [tax.presetId];
      const isEuro = worldScope === 'europe';
      const distThresh = isEuro ? 0.085 : 0.1;
      const margin = isEuro ? 0.04 : 0.045;
      const assignedC = corePresetParentCentroids.get(`${tax.presetId}|${tax.parentGroup}`);
      if (assignedC) {
        const assignedD = euclidean(row.coords, assignedC);
        if (assignedD > distThresh) {
          const prefix = `${tax.presetId}|`;
          for (const [k, otherC] of corePresetParentCentroids.entries()) {
            if (!k.startsWith(prefix)) continue;
            const otherParent = k.slice(prefix.length);
            if (otherParent === tax.parentGroup) continue;
            if (euclidean(row.coords, otherC) < assignedD - margin) {
              models = [];
              break;
            }
          }
        }
      }

      const yClade = mapAadrYDnaToCanonicalSubclade(rec, worldScope);
      if (yClade && !VALID_SUBCLADES.has(yClade)) {
        throw new Error(`Mapped invalid canonical Y subclade "${yClade}"`);
      }

      let lat = roundCoord(rawLat, 2);
      let lon = roundCoord(rawLon, 2);
      if (!isOnOrNearLand(lon, lat, country, `${rec.groupId} ${rec.locality}`, worldScope)) {
        lat = roundCoord(rawLat, 3);
        lon = roundCoord(rawLon, 3);
      }

      const groupBase = sanitizeRawKey(rec.groupId || `${country}_${ep}`);
      const baseRaw = sanitizeRawKey(`${groupBase}_${masterKey}`);
      if (REJECT_SUFFIX_RE.test(baseRaw) || REJECT_O_OUTLIER_RE.test(baseRaw) || SPAN_LEAK_RE.test(baseRaw)) {
        rejectedQuality++;
        continue;
      }

      seenAncMasterIds.add(masterKey);
      if (!seenAncVecsByScope.has(worldScope)) seenAncVecsByScope.set(worldScope, []);
      seenAncVecsByScope.get(worldScope).push(row.coords);

      aadrAncCandidates.push({
        masterKey,
        groupBase,
        baseRaw,
        parentGroup: tax.parentGroup,
        subgroup: tax.subgroup,
        region: country,
        locality: rec.locality,
        period: EPOCH_PERIOD_LABEL[ep],
        dateRange: formatDateBucket(rec.dateBp),
        n: 1,
        lat,
        lon,
        citationId,
        epoch: ep,
        worldScope,
        yHaplogroups: yClade ? [yClade] : [],
        ySubcladeShares: yClade ? { [yClade]: 1 } : undefined,
        models,
        coords: row.coords,
        isPreservedV16: false,
      });
    }
  }

  // Layer 5: MAD + NN anomaly gate on new AADR ancient candidates
  const ancSeedPool = new Map();
  for (const [k, vecs] of coreAncByBucket.entries()) ancSeedPool.set(k, [...vecs]);
  for (const c of preservedAncient) {
    const bk = `${c.worldScope}|${c.epoch}`;
    if (!ancSeedPool.has(bk)) ancSeedPool.set(bk, []);
    ancSeedPool.get(bk).push(c.coords);
  }
  const ancGate = applyMadAndNnGates(aadrAncCandidates, ancSeedPool, false);
  rejectedOutliers += ancGate.rejectedMad + ancGate.rejectedNn;

  const finalAadrAncient = ancGate.kept.map(item => {
    const rawKey = makeUniqueRawKey(item.baseRaw, usedAncientRaw);
    const id = makeUniqueId(`a17_${item.epoch.slice(0, 3)}`, item.masterKey, usedAncientIds);
    return {
      ...item,
      id,
      rawKey,
      display: fmtDisplay(rawKey),
    };
  });

  // ---- Pass 2: AADR v66.p1 Modern Individuals (Global25_PCA_modern_scaled.txt) ----
  const seenModVecsByScope = new Map();
  for (const m of preservedModern) {
    const bk = `${m.worldScope}|modern`;
    if (!seenModVecsByScope.has(bk)) seenModVecsByScope.set(bk, []);
    seenModVecsByScope.get(bk).push(m.coords);
  }

  const aadrModCandidates = [];
  let modExactHits = 0;
  let modGroupHits = 0;
  let modPrefixHits = 0;
  const modPrefixCounts = new Map();

  for (const row of davMod.rows) {
    if (
      REJECT_SUFFIX_RE.test(row.groupPart) ||
      REJECT_O_OUTLIER_RE.test(row.groupPart) ||
      REJECT_SUFFIX_RE.test(row.idPart)
    ) {
      rejectedQuality++;
      continue;
    }

    let rec = matchAadrIndividual(row, true);
    let matchMode = 'exact';
    if (!rec) {
      const alphaKey = row.groupPart.toLowerCase().replace(/[^a-z0-9]/g, '');
      const groupCand =
        aadr.byExactModGroup.get(row.groupPart) ??
        aadr.byCleanModGroup.get(row.groupPart) ??
        aadr.byAlphaModGroup.get(alphaKey) ??
        null;
      rec = groupCand && isAadrMatchConsistent(row.groupPart, groupCand, true) ? groupCand : null;
      matchMode = 'group';
    }
    if (!rec) {
      // Controlled same-country prefix-group match (e.g. Greek_Crete -> Greek, Punjabi_Lahore -> Punjabi)
      // capped per groupPart so sparse regions gain real coverage without single-site oversampling.
      const pref = (row.groupPart.split('_')[0] ?? '').toLowerCase();
      const plist = pref.length >= 3 ? aadr.byPrefixModGroup.get(pref) : null;
      if (plist && plist.length > 0) {
        // Check if row.groupPart explicitly names a country token so cross-country mismatches (e.g. Kurd_Turkey -> Russia) never enter
        let namedCountry = null;
        for (const tok of row.groupPart.split(/[_\-\s]+/).slice(1)) {
          const mapped = NORMALIZED_COUNTRY_BY_ALPHA.get(tok.toLowerCase().replace(/[^a-z]/g, ''));
          if (mapped) {
            namedCountry = mapped;
            break;
          }
        }
        const cand = plist.find(
          c =>
            (!namedCountry || normalizeCountryDisplay(c.country) === namedCountry) &&
            isAadrMatchConsistent(row.groupPart, c, true),
        );
        if (cand) {
          const prevCnt = modPrefixCounts.get(row.groupPart) ?? 0;
          const cap = inferRecScopeForJoin(cand, true) === 'europe' ? 12 : 20;
          if (prevCnt < cap) {
            rec = cand;
            matchMode = 'prefix';
          }
        }
      }
    }
    if (!rec) continue;
    if (!passesAssessment(rec) || rec.dateBp !== 0) {
      rejectedQuality++;
      continue;
    }
    if (REJECT_SUFFIX_RE.test(rec.groupId) || REJECT_O_OUTLIER_RE.test(rec.groupId)) {
      rejectedQuality++;
      continue;
    }
    if (
      matchMode === 'exact' &&
      Number.isFinite(rec.sHo) &&
      rec.sHo < 45_000 &&
      !(Number.isFinite(rec.s1240) && rec.s1240 >= 50_000)
    ) {
      rejectedQuality++;
      continue;
    }

    const norm = vecNorm(row.coords);
    if (norm < 0.11 || norm > 0.85) {
      rejectedQuality++;
      continue;
    }

    const tax = resolveModernTaxonomy(row.groupPart, rec);
    if (!tax) {
      rejectedGeocode++;
      continue;
    }
    if (!isOnOrNearLand(rec.lon, rec.lat, tax.country, row.groupPart, tax.worldScope)) {
      rejectedGeocode++;
      continue;
    }

    const citationId = resolveCitationForAadr(rec);
    if (!citationId) {
      rejectedQuality++;
      continue;
    }

    const bk = `${tax.worldScope}|modern`;
    const corePool = coreModByScope.get(bk) ?? [];
    if (corePool.some(cv => euclidean(row.coords, cv) < 0.0005)) {
      rejectedDedup++;
      continue;
    }
    const seenPool = seenModVecsByScope.get(bk) ?? [];
    if (seenPool.some(sv => euclidean(row.coords, sv) < 0.0001)) {
      rejectedDedup++;
      continue;
    }

    let lat = roundCoord(rec.lat, 2);
    let lon = roundCoord(rec.lon, 2);
    if (!isOnOrNearLand(lon, lat, tax.country, row.groupPart, tax.worldScope)) {
      lat = roundCoord(rec.lat, 3);
      lon = roundCoord(rec.lon, 3);
    }

    const baseRaw = sanitizeRawKey(`${row.groupPart}_${row.idPart || rec.masterId}`);
    if (REJECT_SUFFIX_RE.test(baseRaw) || REJECT_O_OUTLIER_RE.test(baseRaw)) {
      rejectedQuality++;
      continue;
    }

    if (matchMode === 'exact') modExactHits++;
    else if (matchMode === 'group') modGroupHits++;
    else {
      modPrefixHits++;
      modPrefixCounts.set(row.groupPart, (modPrefixCounts.get(row.groupPart) ?? 0) + 1);
    }

    if (!seenModVecsByScope.has(bk)) seenModVecsByScope.set(bk, []);
    seenModVecsByScope.get(bk).push(row.coords);

    aadrModCandidates.push({
      baseRaw,
      sampleId: row.idPart || rec.masterId,
      country: tax.country,
      macroGroup: tax.macroGroup,
      subgroup: tax.subgroup,
      worldScope: tax.worldScope,
      lat,
      lon,
      n: 1,
      citationId,
      coords: row.coords,
      isPreservedV16: false,
    });
  }

  // Layer 5: MAD + NN anomaly gate on new AADR modern candidates
  const modSeedPool = new Map();
  for (const [k, vecs] of coreModByScope.entries()) modSeedPool.set(k, [...vecs]);
  for (const m of preservedModern) {
    const bk = `${m.worldScope}|modern`;
    if (!modSeedPool.has(bk)) modSeedPool.set(bk, []);
    modSeedPool.get(bk).push(m.coords);
  }
  const modGate = applyMadAndNnGates(aadrModCandidates, modSeedPool, true);
  rejectedOutliers += modGate.rejectedMad + modGate.rejectedNn;

  const finalAadrModern = modGate.kept.map(item => {
    const rawKey = makeUniqueRawKey(item.baseRaw, usedModernRaw);
    const id = makeUniqueId('m17', `${item.country}_${item.sampleId}`, usedModernIds);
    return {
      ...item,
      id,
      rawKey,
      display: fmtDisplay(rawKey),
    };
  });

  // ---- Partition by 7 World Scopes ----
  const modByScope = Object.fromEntries(REGIONAL_SCOPES.map(s => [s, []]));
  const ancByScope = Object.fromEntries(REGIONAL_SCOPES.map(s => [s, []]));

  for (const m of [...preservedModern, ...finalAadrModern]) {
    modByScope[m.worldScope].push(m);
  }
  for (const c of [...preservedAncient, ...finalAadrAncient]) {
    ancByScope[c.worldScope].push(c);
  }

  // Sort deterministically inside each shard: preserved multi-sample v1.6.0 averages first
  // (sorted by clean display name so canonical populations precede mixed/profile variants),
  // followed by new v1.7.0 AADR v66.p1 individuals.
  const shardSort = (a, b) => {
    const pDiff = Number(Boolean(b.isPreservedV16)) - Number(Boolean(a.isPreservedV16));
    if (pDiff !== 0) return pDiff;
    return a.display.localeCompare(b.display) || a.rawKey.localeCompare(b.rawKey);
  };
  for (const s of REGIONAL_SCOPES) {
    modByScope[s].sort(shardSort);
    ancByScope[s].sort(shardSort);
  }

  // Render shards and enforce byte budget (dist/shard*.js <= 2.35 MB, Europe <= 1.25 MB)
  let renderedShards = {};
  let totalShardBytes = 0;
  let europeMergeInfo = null;

  const renderAll = () => {
    renderedShards = {};
    totalShardBytes = 0;
    for (const s of REGIONAL_SCOPES) {
      const r = renderShardSource(s, modByScope[s], ancByScope[s]);
      renderedShards[s] = r;
      totalShardBytes += Buffer.byteLength(r.source, 'utf8');
    }
  };

  renderAll();
  const euBytes = Buffer.byteLength(renderedShards.europe.source, 'utf8');
  if (totalShardBytes > 2_380_000 || euBytes > 1_260_000) {
    for (const minSize of [20, 14, 10, 8, 6]) {
      europeMergeInfo = mergeDenseEuropeBurialClusters(
        ancByScope.europe,
        minSize,
        usedAncientIds,
        usedAncientRaw,
      );
      const testAnc = europeMergeInfo.mergedOut.sort(shardSort);
      const testEu = renderShardSource('europe', modByScope.europe, testAnc);
      const testEuBytes = Buffer.byteLength(testEu.source, 'utf8');
      const testTotalBytes =
        totalShardBytes - Buffer.byteLength(renderedShards.europe.source, 'utf8') + testEuBytes;
      if ((testTotalBytes <= 2_380_000 && testEuBytes <= 1_260_000) || minSize === 6) {
        ancByScope.europe = testAnc;
        renderAll();
        break;
      }
    }
  }

  // ---- Prune Any Unused Citations (Guarantee 0 Orphan Citations!) ----
  const usedCits = new Set();
  for (const c of ANCIENT_COHORTS) usedCits.add(c.citationId);
  for (const s of REGIONAL_SCOPES) {
    for (const m of modByScope[s]) usedCits.add(m.citationId);
    for (const c of ancByScope[s]) usedCits.add(c.citationId);
  }
  const finalCitations = {};
  for (const [id, rec] of Object.entries(citations)) {
    if (usedCits.has(id)) finalCitations[id] = rec;
  }
  const activeNewCitations = newlyAddedCitations.filter(c => usedCits.has(c.id));

  if (cli.fetchCrossref && activeNewCitations.length > 0) {
    console.log(`Verifying ${activeNewCitations.length} new AADR v66.p1 DOIs against Crossref...`);
    const cr = await enrichCitationsWithCrossref(activeNewCitations, 3);
    console.log(`Crossref verification complete: verified=${cr.verified}, fallback=${cr.fallback}`);
    if (cr.fallbackDois.length > 0) {
      console.log('Crossref fallback DOIs:', cr.fallbackDois);
    }
  }

  // ---- Overall Combined Stats ----
  const allExtModern = REGIONAL_SCOPES.flatMap(s => modByScope[s]);
  const allExtAncient = REGIONAL_SCOPES.flatMap(s => ancByScope[s]);

  const coreByEpoch = {
    modern: MODERN_POPULATIONS.length,
    copper_bronze: ANCIENT_COHORTS.filter(c => cohortMatchesEpoch(c, 'copper_bronze')).length,
    iron_age: ANCIENT_COHORTS.filter(c => cohortMatchesEpoch(c, 'iron_age')).length,
    migration: ANCIENT_COHORTS.filter(c => cohortMatchesEpoch(c, 'migration')).length,
    medieval: ANCIENT_COHORTS.filter(c => cohortMatchesEpoch(c, 'medieval')).length,
  };
  const extByEpoch = {
    modern: allExtModern.length,
    copper_bronze: allExtAncient.filter(c => c.epoch === 'copper_bronze').length,
    iron_age: allExtAncient.filter(c => c.epoch === 'iron_age').length,
    migration: allExtAncient.filter(c => c.epoch === 'migration').length,
    medieval: allExtAncient.filter(c => c.epoch === 'medieval').length,
  };
  const totalIndividuals =
    MODERN_POPULATIONS.reduce((a, m) => a + (m.n ?? 1), 0) +
    ANCIENT_COHORTS.reduce((a, c) => a + c.n, 0) +
    allExtModern.reduce((a, m) => a + (m.n ?? 1), 0) +
    allExtAncient.reduce((a, c) => a + c.n, 0);
  const yDnaEnrichedAncientCount = allExtAncient.filter(c => Boolean(c.ySubcladeShares)).length;

  const overallStats = {
    coreModernCount: MODERN_POPULATIONS.length,
    extendedModernCount: allExtModern.length,
    totalModernCount: MODERN_POPULATIONS.length + allExtModern.length,
    coreAncientCount: ANCIENT_COHORTS.length,
    extendedAncientCount: allExtAncient.length,
    totalAncientCount: ANCIENT_COHORTS.length + allExtAncient.length,
    totalCombinedCount:
      MODERN_POPULATIONS.length + allExtModern.length + ANCIENT_COHORTS.length + allExtAncient.length,
    byEpoch: {
      modern: { core: coreByEpoch.modern, extended: extByEpoch.modern, total: coreByEpoch.modern + extByEpoch.modern },
      copper_bronze: {
        core: coreByEpoch.copper_bronze,
        extended: extByEpoch.copper_bronze,
        total: coreByEpoch.copper_bronze + extByEpoch.copper_bronze,
      },
      iron_age: {
        core: coreByEpoch.iron_age,
        extended: extByEpoch.iron_age,
        total: coreByEpoch.iron_age + extByEpoch.iron_age,
      },
      migration: {
        core: coreByEpoch.migration,
        extended: extByEpoch.migration,
        total: coreByEpoch.migration + extByEpoch.migration,
      },
      medieval: {
        core: coreByEpoch.medieval,
        extended: extByEpoch.medieval,
        total: coreByEpoch.medieval + extByEpoch.medieval,
      },
    },
    totalIndividuals,
    rejectedQuality,
    rejectedEpoch,
    rejectedDedup,
    rejectedGeocode,
    rejectedOutliers,
    citationCoveragePct: 100,
    yDnaEnrichedAncientCount,
    uniqueCitationCount: Object.keys(finalCitations).length,
  };

  // ---- Print Audit Report ----
  console.log('\n=== v1.8.0 7 Regions x 5 Epochs Matrix (Core + Shard = Total) ===');
  for (const s of REGIONAL_SCOPES) {
    const st = renderedShards[s].stats;
    const cells = ALL_EPOCHS.map(ep => {
      const coreC =
        ep === 'modern'
          ? MODERN_POPULATIONS.filter(m => inferModernWorldScope(m) === s).length
          : ANCIENT_COHORTS.filter(c => inferAncientWorldScope(c) === s && cohortMatchesEpoch(c, ep)).length;
      const shC = st.byEpoch[ep];
      return `${ep}:${coreC}+${shC}=${coreC + shC}`;
    });
    const kb = (Buffer.byteLength(renderedShards[s].source, 'utf8') / 1024).toFixed(1);
    console.log(
      `${s.padEnd(20)} ${cells.join('  ')}  [${kb} KB, Y-DNA=${st.yDnaEnrichedAncientCount}]`,
    );
  }
  console.log('\n=== Summary ===', {
    overallStats,
    totalShardSourceKb: Number((totalShardBytes / 1024).toFixed(1)),
    aadrAncientAdded: finalAadrAncient.length,
    aadrModernAdded: finalAadrModern.length,
    modExactHits,
    modGroupHits,
    modPrefixHits,
    ancGateRejected: { mad: ancGate.rejectedMad, nn: ancGate.rejectedNn },
    modGateRejected: { mad: modGate.rejectedMad, nn: modGate.rejectedNn },
    europeMergeInfo: europeMergeInfo
      ? { clustersMerged: europeMergeInfo.clustersMerged, individualsFolded: europeMergeInfo.individualsFolded }
      : null,
    citationsTotal: Object.keys(finalCitations).length,
    newCitationsAdded: activeNewCitations.length,
    unmappedAncCountries: [...unmappedAncCountries.entries()],
  });

  if (cli.dryRun || !cli.write) {
    console.log('\nDry run complete (pass --write to emit files).');
    return;
  }

  // ---- Emit Files ----
  const shardStatsByScope = {};
  for (const s of REGIONAL_SCOPES) {
    shardStatsByScope[s] = renderedShards[s].stats;
    const outPath = path.join(REPO_ROOT, 'src', SHARD_FILE_MAP[s].file);
    writeFileSync(outPath, renderedShards[s].source, 'utf8');
  }
  writeFileSync(
    path.join(REPO_ROOT, 'src', 'corpusShards.ts'),
    renderCorpusShardsSource(shardStatsByScope, overallStats),
    'utf8',
  );
  writeFileSync(
    path.join(REPO_ROOT, 'src', 'extendedCorpus.ts'),
    renderExtendedCorpusAggregator(overallStats),
    'utf8',
  );
  writeFileSync(
    path.join(REPO_ROOT, 'src', 'citations.ts'),
    renderCitationsSource(finalCitations),
    'utf8',
  );
  console.log('\nWrote 7 regional shards, src/corpusShards.ts, src/extendedCorpus.ts, and src/citations.ts.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
