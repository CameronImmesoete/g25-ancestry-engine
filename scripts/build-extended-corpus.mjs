#!/usr/bin/env node
/**
 * Deterministic audited generator for `src/extendedCorpus.ts` (`./extendedCorpus`).
 * Reads upstream MAKEDONAS-G25 Modern & Ancient coordinate tables (supplied via CLI flags
 * or G25_MAKEDONAS_MODERN / G25_MAKEDONAS_ANCIENT environment variables; never committed
 * into the repository) and enforces strict quality, core-dedup, single-epoch, Natural Earth
 * land-geocoding, statistical G25 centroid outlier, and verified citation gates.
 *
 * Usage:
 *   node scripts/build-extended-corpus.mjs --modern <path> --ancient <path> [--out src/extendedCorpus.ts] [--dry-run]
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { G25_CITATIONS } from '../dist/citations.js';
import { ANCIENT_COHORTS, G25_MODEL_PRESETS, MODERN_POPULATIONS } from '../dist/datasets.js';
import { indexPolygons, isPointOnLand, polygonsForRegion } from '../dist/worldGeo.js';
import { MODERN_PARENT_TO_SCOPE, MODERN_SUBGROUP_TO_PARENT } from '../dist/worldScopes.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_OUT = path.join(REPO_ROOT, 'src', 'extendedCorpus.ts');

const WORLD_POLYS = indexPolygons(polygonsForRegion('world'));
const EUROPE_POLYS = indexPolygons(polygonsForRegion('europe'));

const PRESET_BY_ID = Object.fromEntries(G25_MODEL_PRESETS.map(p => [p.id, p]));
const PRESET_BY_EPOCH = {
  copper_bronze: PRESET_BY_ID.copper_bronze_europe,
  iron_age: PRESET_BY_ID.european_iron_age,
  migration: PRESET_BY_ID.migration_period_europe,
  medieval: PRESET_BY_ID.medieval_europe,
};

const EPOCH_PRESET_ID = {
  copper_bronze: 'copper_bronze_europe',
  iron_age: 'european_iron_age',
  migration: 'migration_period_europe',
  medieval: 'medieval_europe',
};

const REGIONAL_EPOCH_PRESET = {
  mena: {
    copper_bronze: 'mena_copper_bronze',
    iron_age: 'mena_iron_age',
    migration: 'mena_migration',
    medieval: 'mena_medieval',
  },
  south_asia: {
    copper_bronze: 'south_asia_bronze',
    iron_age: 'south_asia_iron_age',
    migration: 'south_asia_iron_age',
    medieval: 'south_asia_medieval',
  },
  east_asia: {
    copper_bronze: 'east_asia_bronze',
    iron_age: 'east_asia_iron_age',
    migration: 'east_asia_migration',
    medieval: 'east_asia_medieval',
  },
  southeast_asia: {
    copper_bronze: 'southeast_asia_ancient',
    iron_age: 'southeast_asia_ancient',
    migration: 'southeast_asia_ancient',
    medieval: 'southeast_asia_ancient',
  },
  sub_saharan_africa: {
    copper_bronze: 'sub_saharan_africa_ancient',
    iron_age: 'sub_saharan_africa_ancient',
    migration: 'sub_saharan_africa_ancient',
    medieval: 'sub_saharan_africa_ancient',
  },
  americas: {
    copper_bronze: 'americas_ancient',
    iron_age: 'americas_ancient',
    migration: 'americas_ancient',
    medieval: 'americas_ancient',
  },
};

const EPOCH_DATE_FALLBACK = {
  copper_bronze: '~3600 to 1200 BCE',
  iron_age: '~800 BCE to 300 CE',
  migration: '~300 to 750 CE',
  medieval: '~750 to 1450 CE',
};

const EPOCH_PERIOD_LABEL = {
  copper_bronze: 'Copper / Bronze Age',
  iron_age: 'Iron Age',
  migration: 'Migration Period',
  medieval: 'Medieval',
};

// Verified small islands / archipelagos whose true coordinates can sit outside simplified 1:50m coastal polygons.
const VERIFIED_ISLAND_COUNTRIES = new Set([
  'Malta', 'Cyprus', 'Iceland', 'Faroe Islands', 'Channel Islands', 'Isle of Man',
  'Canary Islands', 'Bahrain', 'Guam', 'Northern Mariana Islands', 'Micronesia',
  'Vanuatu', 'Tonga', 'Samoa', 'French Polynesia', 'Solomon Islands', 'Andaman Islands',
  'Sri Lanka', 'Maldives', 'Madagascar', 'Reunion', 'Comoros', 'Taiwan', 'Japan',
  'Philippines', 'Indonesia', 'Papua New Guinea', 'New Zealand', 'Australia',
  'Cuba', 'Dominican Republic', 'Haiti', 'Jamaica', 'Puerto Rico', 'Bahamas',
  'Barbados', 'Trinidad and Tobago', 'Saint Lucia', 'Saint Martin', 'Guadeloupe',
  'Curacao', 'Saint Helena', 'Cape Verde', 'Svalbard', 'Greenland',
]);

const VERIFIED_ISLAND_SUBREGIONS_RE =
  /(?:orkney|shetland|hebrides|western-isles|bornholm|gotland|oland|cyclades|dodecanese|ionian|heptanese|crete|euboea|azores|madeira|balearic|hainan|rapa|nicobar|andaman|bougainville|aleut|flores|sumba|maluku|nias|mentawai|bali|timor|alor|pantar|sulawesi|borneo|sumatra|java|sardinia|sicily|corsica|saaremaa|faroe|canar|svalbard|lesbos|chios|rhodes|samos)/i;

/** Canonical country / top-level region centroids: [lat, lon, displayCountry, geoArea] */
const ANCIENT_PREFIX_GEO = {
  // Multi-word prefixes checked first (longer keys matched first)
  'Bosnia_Herzegovina': [43.85, 17.85, 'Bosnia & Herzegovina', 'balkans'],
  'Bosnia-Herzegovina': [43.85, 17.85, 'Bosnia & Herzegovina', 'balkans'],
  'Canary_Islands': [28.29, -16.62, 'Canary Islands', 'north_africa'],
  'Channel_Islands': [49.45, -2.55, 'Channel Islands', 'nw_europe'],
  'Democratic_Republic_of_the_Congo': [-2.88, 23.66, 'DR Congo', 'west_central_africa'],
  'Dominican_Republic': [18.9, -70.4, 'Dominican Republic', 'americas_carib'],
  'Federated_States_of_Micronesia': [6.9, 158.2, 'Micronesia', 'oceania'],
  'French_Polynesia': [-17.65, -149.45, 'French Polynesia', 'oceania'],
  'Isle_of_Man': [54.23, -4.55, 'Isle of Man', 'british_isles'],
  'New_Zealand': [-41.3, 174.0, 'New Zealand', 'oceania'],
  'North_Ossetia': [43.02, 44.68, 'Russia (North Ossetia)', 'caucasus'],
  'Northern_Mariana_Islands': [15.18, 145.75, 'Northern Mariana Islands', 'oceania'],
  'Papua_New_Guinea': [-6.3, 144.8, 'Papua New Guinea', 'oceania'],
  'Puerto_Rico': [18.22, -66.45, 'Puerto Rico', 'americas_carib'],
  'Saint_Helena': [-15.96, -5.7, 'Saint Helena', 'west_central_africa'],
  'Saint_Lucia': [13.9, -60.98, 'Saint Lucia', 'americas_carib'],
  'Saint_Martin': [18.07, -63.06, 'Saint Martin', 'americas_carib'],
  'Solomon_Islands': [-9.43, 160.0, 'Solomon Islands', 'oceania'],
  'South_Africa': [-30.6, 24.5, 'South Africa', 'south_africa'],
  'Andaman_Islands': [11.74, 92.66, 'Andaman Islands', 'south_asia'],
  'Gorno-Altai': [50.8, 86.9, 'Russia (Altai)', 'siberia_steppe'],
  'Kabardino-Balkaria': [43.48, 43.6, 'Russia (Kabardino-Balkaria)', 'caucasus'],
  'Karachay-Cherkessia': [43.77, 41.92, 'Russia (Karachay-Cherkessia)', 'caucasus'],
  'Khanty-Mansia': [61.0, 69.0, 'Russia (Khanty-Mansia)', 'siberia_steppe'],

  // Europe
  'Albania': [41.15, 20.1, 'Albania', 'balkans'],
  'Austria': [47.6, 14.5, 'Austria', 'central_europe'],
  'Belarus': [53.7, 27.95, 'Belarus', 'east_europe'],
  'Belgium': [50.65, 4.65, 'Belgium', 'nw_europe'],
  'Bosnia': [43.85, 17.85, 'Bosnia & Herzegovina', 'balkans'],
  'Bulgaria': [42.73, 25.48, 'Bulgaria', 'balkans'],
  'Croatia': [45.1, 15.6, 'Croatia', 'balkans'],
  'Crimea': [45.2, 34.2, 'Crimea', 'steppe_west'],
  'Czechia': [49.82, 15.47, 'Czechia', 'central_europe'],
  'Denmark': [55.9, 10.1, 'Denmark', 'nordic'],
  'England': [52.4, -1.5, 'England', 'british_isles'],
  'Estonia': [58.7, 25.4, 'Estonia', 'baltic_finnic'],
  'Faroes': [62.01, -6.77, 'Faroe Islands', 'nordic'],
  'Finland': [61.8, 24.9, 'Finland', 'baltic_finnic'],
  'France': [46.8, 2.5, 'France', 'west_europe'],
  'Germany': [51.2, 10.4, 'Germany', 'germanic_central'],
  'Gibraltar': [36.14, -5.35, 'Gibraltar', 'iberia'],
  'Greece': [38.9, 22.4, 'Greece', 'aegean'],
  'Hungary': [47.16, 19.5, 'Hungary', 'carpathian'],
  'Iceland': [64.8, -18.5, 'Iceland', 'nordic'],
  'Ireland': [53.3, -7.8, 'Ireland', 'british_isles'],
  'Italy': [42.6, 12.6, 'Italy', 'italy'],
  'Latvia': [56.9, 24.6, 'Latvia', 'baltic_finnic'],
  'Lithuania': [55.3, 23.9, 'Lithuania', 'baltic_finnic'],
  'Luxembourg': [49.75, 6.13, 'Luxembourg', 'nw_europe'],
  'Macedonia': [41.6, 21.7, 'North Macedonia', 'balkans'],
  'Malta': [35.9, 14.43, 'Malta', 'italy'],
  'Moldova': [47.0, 28.85, 'Moldova', 'east_europe'],
  'Montenegro': [42.7, 19.3, 'Montenegro', 'balkans'],
  'Netherlands': [52.3, 5.5, 'Netherlands', 'nw_europe'],
  'Norway': [60.8, 9.6, 'Norway', 'nordic'],
  'Poland': [52.1, 19.3, 'Poland', 'central_east_europe'],
  'Portugal': [39.6, -8.1, 'Portugal', 'iberia'],
  'Romania': [45.9, 24.9, 'Romania', 'balkans'],
  'Russia': [56.2, 40.5, 'Russia', 'east_europe'],
  'Scotland': [56.7, -4.1, 'Scotland', 'british_isles'],
  'Serbia': [44.2, 20.9, 'Serbia', 'balkans'],
  'Slovakia': [48.7, 19.5, 'Slovakia', 'central_europe'],
  'Slovenia': [46.15, 14.8, 'Slovenia', 'balkans'],
  'Spain': [40.4, -3.7, 'Spain', 'iberia'],
  'Sweden': [59.3, 15.5, 'Sweden', 'nordic'],
  'Switzerland': [46.9, 8.2, 'Switzerland', 'alpine'],
  'Ukraine': [49.0, 31.4, 'Ukraine', 'east_europe'],
  'Wales': [52.3, -3.7, 'Wales', 'british_isles'],

  // Caucasus, Anatolia, Levant, Iran, Mesopotamia
  'Abkhazia': [43.0, 41.02, 'Georgia (Abkhazia)', 'caucasus'],
  'Adygea': [44.6, 40.1, 'Russia (Adygea)', 'caucasus'],
  'Armenia': [40.2, 44.8, 'Armenia', 'caucasus'],
  'Azerbaijan': [40.3, 47.6, 'Azerbaijan', 'caucasus'],
  'Bahrain': [26.07, 50.55, 'Bahrain', 'levant_arabia'],
  'Chechnya': [43.3, 45.7, 'Russia (Chechnya)', 'caucasus'],
  'Dagestan': [42.8, 46.9, 'Russia (Dagestan)', 'caucasus'],
  'Georgia': [42.1, 43.7, 'Georgia', 'caucasus'],
  'Ingushetia': [43.2, 44.8, 'Russia (Ingushetia)', 'caucasus'],
  'Iran': [33.5, 51.8, 'Iran', 'iran_mesopotamia'],
  'Iraq': [33.3, 44.4, 'Iraq', 'iran_mesopotamia'],
  'Israel': [32.1, 35.1, 'Israel', 'levant_arabia'],
  'Jordan': [31.5, 36.2, 'Jordan', 'levant_arabia'],
  'Krasnodar': [45.0, 39.0, 'Russia (Krasnodar)', 'caucasus'],
  'Lebanon': [33.9, 35.8, 'Lebanon', 'levant_arabia'],
  'Rostov': [47.4, 40.2, 'Russia (Rostov)', 'steppe_west'],
  'Stavropol': [45.0, 42.3, 'Russia (Stavropol)', 'caucasus'],
  'Syria': [35.2, 38.4, 'Syria', 'levant_arabia'],
  'Turkey': [39.1, 34.5, 'Turkey', 'anatolia'],
  'Yemen': [15.4, 44.5, 'Yemen', 'levant_arabia'],

  // Steppe, Siberia, Central & South Asia
  'Afghanistan': [34.5, 66.5, 'Afghanistan', 'central_south_asia'],
  'Altai': [51.5, 85.5, 'Russia (Altai)', 'siberia_steppe'],
  'Amur': [51.5, 128.0, 'Russia (Amur)', 'east_asia'],
  'Bashkortostan': [54.4, 56.5, 'Russia (Bashkortostan)', 'steppe_west'],
  'Buryatia': [52.5, 108.5, 'Russia (Buryatia)', 'siberia_steppe'],
  'Chelyabinsk': [54.2, 60.6, 'Russia (Chelyabinsk)', 'steppe_west'],
  'Chukotka': [66.5, 171.0, 'Russia (Chukotka)', 'siberia_steppe'],
  'India': [22.5, 78.9, 'India', 'south_asia'],
  'Irkutsk': [54.2, 105.0, 'Russia (Irkutsk)', 'siberia_steppe'],
  'Kalmykia': [46.3, 45.2, 'Russia (Kalmykia)', 'steppe_west'],
  'Kamchatka': [56.0, 160.0, 'Russia (Kamchatka)', 'siberia_steppe'],
  'Kazakhstan': [48.2, 68.5, 'Kazakhstan', 'central_asia'],
  'Kemerovo': [55.3, 86.1, 'Russia (Kemerovo)', 'siberia_steppe'],
  'Khakassia': [53.7, 90.8, 'Russia (Khakassia)', 'siberia_steppe'],
  'Krasnoyarsk': [56.5, 92.9, 'Russia (Krasnoyarsk)', 'siberia_steppe'],
  'Kurgan': [55.4, 65.3, 'Russia (Kurgan)', 'steppe_west'],
  'Kyrgyzstan': [41.5, 74.8, 'Kyrgyzstan', 'central_asia'],
  'Magadan': [61.5, 151.0, 'Russia (Magadan)', 'siberia_steppe'],
  'Mongolia': [46.8, 103.8, 'Mongolia', 'east_steppe'],
  'Nepal': [28.4, 84.1, 'Nepal', 'south_asia'],
  'Novosibirsk': [55.0, 82.9, 'Russia (Novosibirsk)', 'siberia_steppe'],
  'Omsk': [55.0, 73.4, 'Russia (Omsk)', 'siberia_steppe'],
  'Orenburg': [51.8, 55.1, 'Russia (Orenburg)', 'steppe_west'],
  'Pakistan': [34.2, 72.3, 'Pakistan', 'south_asia'],
  'Primorye': [44.2, 134.5, 'Russia (Primorye)', 'east_asia'],
  'Sakha': [62.5, 129.5, 'Russia (Sakha)', 'siberia_steppe'],
  'Sakhalin': [50.5, 142.8, 'Russia (Sakhalin)', 'east_asia'],
  'Tajikistan': [38.8, 70.5, 'Tajikistan', 'central_asia'],
  'Tibet': [30.2, 90.5, 'Tibet', 'east_asia'],
  'Turkmenistan': [38.9, 59.5, 'Turkmenistan', 'central_asia'],
  'Tuva': [51.7, 94.4, 'Russia (Tuva)', 'siberia_steppe'],
  'Tyumen': [57.2, 65.5, 'Russia (Tyumen)', 'siberia_steppe'],
  'Uzbekistan': [40.5, 65.5, 'Uzbekistan', 'central_asia'],
  'Xinjiang': [42.5, 86.5, 'Xinjiang', 'central_asia'],
  'Zabaykalsky': [52.0, 115.5, 'Russia (Zabaykalsky)', 'siberia_steppe'],

  // East & Southeast Asia + Oceania
  'Australia': [-25.5, 134.5, 'Australia', 'oceania'],
  'China': [35.5, 109.0, 'China', 'east_asia'],
  'Guam': [13.44, 144.79, 'Guam', 'oceania'],
  'Indonesia': [-2.5, 118.0, 'Indonesia', 'se_asia'],
  'Japan': [36.2, 138.2, 'Japan', 'east_asia'],
  'Korea': [36.5, 127.8, 'Korea', 'east_asia'],
  'Laos': [19.8, 102.5, 'Laos', 'se_asia'],
  'Liangdao': [26.26, 120.0, 'Taiwan', 'east_asia'],
  'Malaysia': [4.2, 102.0, 'Malaysia', 'se_asia'],
  'Myanmar': [21.5, 96.0, 'Myanmar', 'se_asia'],
  'Taiwan': [23.7, 121.0, 'Taiwan', 'east_asia'],
  'Thailand': [15.8, 100.9, 'Thailand', 'se_asia'],
  'Tonga': [-21.15, -175.2, 'Tonga', 'oceania'],
  'Vanuatu': [-16.5, 167.5, 'Vanuatu', 'oceania'],
  'Vietnam': [16.5, 107.2, 'Vietnam', 'se_asia'],

  // Africa
  'Algeria': [35.0, 3.0, 'Algeria', 'north_africa'],
  'Botswana': [-22.3, 24.7, 'Botswana', 'south_africa'],
  'Cameroon': [5.9, 12.3, 'Cameroon', 'west_central_africa'],
  'Egypt': [26.8, 30.8, 'Egypt', 'north_africa'],
  'Ethiopia': [9.1, 39.5, 'Ethiopia', 'east_africa'],
  'Kenya': [-0.5, 37.5, 'Kenya', 'east_africa'],
  'Libya': [31.5, 16.5, 'Libya', 'north_africa'],
  'Malawi': [-13.2, 34.0, 'Malawi', 'east_africa'],
  'Morocco': [32.5, -6.0, 'Morocco', 'north_africa'],
  'Sudan': [16.5, 32.5, 'Sudan', 'east_africa'],
  'Tanzania': [-6.3, 35.0, 'Tanzania', 'east_africa'],
  'Tunisia': [36.5, 9.8, 'Tunisia', 'north_africa'],
  'Uganda': [1.3, 32.3, 'Uganda', 'east_africa'],
  'Zambia': [-13.5, 28.0, 'Zambia', 'south_africa'],

  // Americas
  'Argentina': [-33.5, -65.5, 'Argentina', 'south_america'],
  'Bahamas': [24.2, -76.0, 'Bahamas', 'americas_carib'],
  'Belize': [17.2, -88.7, 'Belize', 'mesoamerica'],
  'Bolivia': [-16.5, -65.5, 'Bolivia', 'south_america'],
  'Brazil': [-14.2, -51.9, 'Brazil', 'south_america'],
  'Canada': [56.1, -106.3, 'Canada', 'north_america'],
  'Chile': [-31.0, -70.8, 'Chile', 'south_america'],
  'Cuba': [21.5, -79.5, 'Cuba', 'americas_carib'],
  'Curacao': [12.17, -68.99, 'Curacao', 'americas_carib'],
  'Greenland': [64.2, -51.7, 'Greenland', 'north_america'],
  'Guadeloupe': [16.26, -61.55, 'Guadeloupe', 'americas_carib'],
  'Haiti': [19.0, -72.4, 'Haiti', 'americas_carib'],
  'Mexico': [20.5, -101.0, 'Mexico', 'mesoamerica'],
  'Panama': [8.5, -80.1, 'Panama', 'mesoamerica'],
  'Paraguay': [-23.4, -58.4, 'Paraguay', 'south_america'],
  'Peru': [-12.0, -75.2, 'Peru', 'south_america'],
  'USA': [39.5, -105.0, 'United States', 'north_america'],
  'Uruguay': [-32.5, -55.8, 'Uruguay', 'south_america'],
  'Venezuela': [7.5, -66.0, 'Venezuela', 'south_america'],
};

const SORTED_ANCIENT_PREFIXES = Object.keys(ANCIENT_PREFIX_GEO).sort((a, b) => b.length - a.length);

const VAST_COUNTRIES = new Set([
  'Russia', 'China', 'United States', 'Canada', 'Brazil',
  'Kazakhstan', 'India', 'Australia', 'Argentina', 'Indonesia',
]);

function isVastCountry(country) {
  if (VAST_COUNTRIES.has(country)) return true;
  for (const vc of VAST_COUNTRIES) {
    if (country.startsWith(`${vc} (`)) return true;
  }
  return false;
}

/**
 * Optional owning-country allowlist for ambiguous or country-specific SUBREGION_GEO keys.
 * A subregion key listed here ONLY matches when the cohort's country or raw prefix matches one of its owners.
 */
const SUBREGION_OWNERS = {
  'van': ['Turkey', 'Armenia'],
  'rome': ['Italy'],
  'kerman': ['Iran'],
  'kermanshah': ['Iran', 'Kurdish'],
  'arkhangelsk': ['Russia', 'Russian'],
  'rostov': ['Russia', 'Russian'],
  'swat': ['Pakistan'],
  'oland': ['Sweden'],
  'gotland': ['Sweden'],
  'ostergotland': ['Sweden'],
  'skane': ['Sweden'],
  'zealand': ['Denmark'],
  'zeeland': ['Netherlands'],
  'galicia': ['Spain', 'Spanish'],
  'limburg': ['Netherlands', 'Belgium', 'Dutch', 'Belgian'],
  'poland': ['Poland', 'Polish', 'Ashkenazi', 'Ukrainian', 'Russian', 'Roma', 'Tatar'],
  'fife': ['Scotland', 'United Kingdom', 'Scottish'],
  'lothian': ['Scotland', 'United Kingdom', 'Scottish'],
  'highland': ['Scotland', 'United Kingdom', 'Scottish'],
  'orkney': ['Scotland', 'United Kingdom', 'Scottish'],
  'grampian': ['Scotland', 'United Kingdom', 'Scottish'],
  'strathclyde': ['Scotland', 'United Kingdom', 'Scottish'],
  'kent': ['England', 'United Kingdom', 'English'],
  'dorset': ['England', 'United Kingdom', 'English'],
  'norfolk': ['England', 'United Kingdom', 'English'],
  'suffolk': ['England', 'United Kingdom', 'English'],
  'devon': ['England', 'United Kingdom', 'English'],
  'yorkshire': ['England', 'United Kingdom', 'English'],
  'cornwall': ['England', 'United Kingdom', 'English', 'Cornish'],
  'cambridgeshire': ['England', 'United Kingdom', 'English'],
  'northumberland': ['England', 'United Kingdom', 'English'],
  'dublin': ['Ireland', 'Irish'],
  'cork': ['Ireland', 'Irish'],
  'northern-ireland': ['Ireland', 'United Kingdom', 'Irish'],
  'beira': ['Portugal', 'Portuguese'],
  'minho': ['Portugal', 'Portuguese'],
  'douro': ['Portugal', 'Portuguese'],
  'algarve': ['Portugal', 'Portuguese'],
  'alentejo': ['Portugal', 'Portuguese'],
  'azores': ['Portugal', 'Portuguese'],
  'madeira': ['Portugal', 'Portuguese'],
  'corsica': ['France', 'French', 'Corsican'],
  'cyprus': ['Cyprus', 'Greece', 'Greek', 'Turkey', 'Turkish'],
  'crete': ['Greece', 'Greek'],
  'attica': ['Greece', 'Greek'],
  'epirus': ['Greece', 'Greek'],
  'thessaly': ['Greece', 'Greek'],
  'peloponnese': ['Greece', 'Greek'],
  'cyclades': ['Greece', 'Greek'],
  'dodecanese': ['Greece', 'Greek', 'Turkey', 'Turkish'],
  'ionian': ['Greece', 'Greek'],
  'euboea': ['Greece', 'Greek'],
  'lazio': ['Italy', 'Italian'],
  'tuscany': ['Italy', 'Italian'],
  'sicily': ['Italy', 'Italian'],
  'sardinia': ['Italy', 'Italian'],
  'veneto': ['Italy', 'Italian'],
  'lombardy': ['Italy', 'Italian'],
  'piedmont': ['Italy', 'Italian'],
  'campania': ['Italy', 'Italian'],
  'calabria': ['Italy', 'Italian'],
  'apulia': ['Italy', 'Italian'],
  'puglia': ['Italy', 'Italian'],
  'umbria': ['Italy', 'Italian'],
  'marche': ['Italy', 'Italian'],
  'abruzzo': ['Italy', 'Italian'],
  'molise': ['Italy', 'Italian'],
  'liguria': ['Italy', 'Italian'],
  'basilicata': ['Italy', 'Italian'],
  'aosta': ['Italy', 'Italian'],
  'trentino': ['Italy', 'Italian'],
  'friuli': ['Italy', 'Italian'],
  'bohemia': ['Czechia', 'Czech'],
  'moravia': ['Czechia', 'Czech'],
  'vojvodina': ['Serbia', 'Serb'],
  'dalmatia': ['Croatia', 'Croat'],
  'zagreb': ['Croatia', 'Croat'],
  'moldavia': ['Romania', 'Moldova', 'Romanian', 'Moldovan'],
  'transylvania': ['Romania', 'Hungary', 'Romanian', 'Hungarian'],
  'wallachia': ['Romania', 'Romanian'],
  'banat': ['Romania', 'Serbia', 'Romanian', 'Serb'],
  'dobruja': ['Romania', 'Bulgaria', 'Romanian', 'Bulgarian'],
  'oltenia': ['Romania', 'Romanian'],
  'bukovina': ['Romania', 'Ukraine', 'Romanian', 'Ukrainian'],
  'maramures': ['Romania', 'Romanian'],
  'crisana': ['Romania', 'Romanian'],
  'alaska': ['United States', 'USA', 'Yupik', 'Aleut', 'Tlingit'],
  'california': ['United States', 'USA'],
  'nevada': ['United States', 'USA'],
  'new_mexico': ['United States', 'USA'],
  'arizona': ['United States', 'USA'],
  'illinois': ['United States', 'USA'],
  'ohio': ['United States', 'USA'],
  'texas': ['United States', 'USA'],
  'montana': ['United States', 'USA'],
  'washington': ['United States', 'USA'],
  'florida': ['United States', 'USA'],
  'jakarta': ['Indonesia', 'Indonesian'],
  'pantar': ['Indonesia', 'Pantar'],
};

const SUBREGION_GEO = {
  // Germany
  'schleswig-holstein': [54.2, 9.8], 'lower_saxony': [52.8, 9.4], 'niedersachsen': [52.8, 9.4],
  'north_rhine-westphalia': [51.5, 7.5], 'hesse': [50.6, 9.0], 'rhineland-palatinate': [49.9, 7.3],
  'baden-wurttemberg': [48.6, 9.0], 'bavaria': [48.8, 11.5], 'bayern': [48.8, 11.5],
  'saxony-anhalt': [51.9, 11.7], 'saxony': [51.0, 13.4], 'brandenburg': [52.4, 13.0],
  'thuringia': [50.9, 11.0], 'mecklenburg-vorpommern': [53.7, 12.4], 'saarland': [49.35, 6.95],
  'berlin': [52.52, 13.4], 'hamburg': [53.55, 10.0], 'bremen': [53.08, 8.8],
  'straubing': [48.88, 12.57], 'alt-inden': [50.84, 6.35], 'niederstotzingen': [48.54, 10.23],
  'ratzebu': [53.7, 10.76], 'lubeck': [53.87, 10.69], 'erfurt': [50.98, 11.03],
  // France
  'auvergne-rhone-alpes': [45.7, 4.8], 'bourgogne-franche-comte': [47.2, 4.9], 'bretagne': [48.2, -2.9],
  'brittany': [48.2, -2.9], 'centre-val-de-loire': [47.5, 1.7], 'grand-est': [48.7, 6.2],
  'grand_est': [48.7, 6.2], 'hauts-de-france': [50.1, 2.8], 'ile-de-france': [48.8, 2.3],
  'normandie': [49.1, -0.3], 'normandy': [49.1, -0.3], 'nouvelle-aquitaine': [45.2, 0.3],
  'occitanie': [43.6, 2.1], 'pays-de-la-loire': [47.5, -0.8], 'provence': [43.9, 5.9],
  'alsace': [48.5, 7.6], 'corsica': [42.15, 9.1], 'auvergne': [45.7, 3.1],
  // Italy
  'abruzzo': [42.35, 13.4], 'aosta': [45.73, 7.32], 'apulia': [41.1, 16.5], 'puglia': [41.1, 16.5],
  'basilicata': [40.6, 16.0], 'calabria': [38.9, 16.5], 'campania': [40.9, 14.8],
  'emilia-romagna': [44.5, 11.3], 'friuli': [46.1, 13.1], 'lazio': [41.9, 12.5], 'rome': [41.9, 12.5],
  'liguria': [44.4, 8.9], 'lombardy': [45.6, 9.7], 'marche': [43.5, 13.2], 'molise': [41.6, 14.6],
  'piedmont': [45.1, 7.7], 'sardinia': [40.1, 9.1], 'sicily': [37.6, 14.1], 'trentino': [46.4, 11.3],
  'tuscany': [43.4, 11.2], 'umbria': [43.0, 12.5], 'veneto': [45.5, 11.9], 'collegno': [45.08, 7.57],
  'tarquinia': [42.25, 11.76], 'himera': [37.97, 13.82], 'segesta': [37.94, 12.83],
  // Spain & Portugal
  'andalusia': [37.4, -4.5], 'aragon': [41.6, -0.8], 'asturias': [43.3, -5.8], 'balearic': [39.6, 2.9],
  'basque': [43.0, -2.6], 'cantabria': [43.2, -4.0], 'castile-la': [39.4, -3.0], 'castile': [41.7, -4.7],
  'catalonia': [41.7, 1.8], 'extremadura': [39.1, -6.1], 'galicia': [42.8, -8.1], 'madrid': [40.4, -3.7],
  'murcia': [38.0, -1.2], 'navarre': [42.7, -1.6], 'valencia': [39.5, -0.6], 'rioja': [42.3, -2.5],
  'algarve': [37.2, -8.1], 'minho': [41.6, -8.4], 'beira': [40.4, -7.8], 'douro': [41.2, -7.6],
  'estremadura': [39.0, -9.1], 'alentejo': [38.5, -7.9], 'azores': [37.75, -25.67], 'madeira': [32.75, -17.0],
  // UK, Ireland, Low Countries, Switzerland
  'yorkshire': [53.9, -1.2], 'cornwall': [50.3, -4.8], 'cambridgeshire': [52.2, 0.12], 'kent': [51.25, 0.7],
  'dorset': [50.75, -2.35], 'norfolk': [52.7, 0.9], 'suffolk': [52.2, 1.0], 'devon': [50.7, -3.7],
  'northumberland': [55.2, -2.0], 'highland': [57.5, -4.5], 'orkney': [59.0, -3.0], 'lothian': [55.9, -3.0],
  'fife': [56.2, -3.1], 'grampian': [57.2, -2.6], 'strathclyde': [55.8, -4.3], 'dublin': [53.35, -6.26],
  'cork': [51.9, -8.5], 'northern-ireland': [54.6, -6.5], 'friesland': [53.2, 5.8], 'groningen': [53.2, 6.6],
  'drenthe': [52.9, 6.6], 'gelderland': [52.1, 5.9], 'limburg': [51.2, 5.9], 'north-holland': [52.6, 4.8],
  'south-holland': [52.0, 4.5], 'utrecht': [52.1, 5.1], 'zeeland': [51.5, 3.8], 'overijssel': [52.4, 6.5],
  'north-brabant': [51.6, 5.2], 'flevoland': [52.5, 5.5], 'sint-truiden': [50.82, 5.19], 'flanders': [51.05, 4.1],
  'wallonia': [50.3, 4.9],
  // Nordics
  'zealand': [55.46, 11.78], 'jutland': [56.2, 9.4], 'funen': [55.35, 10.4], 'bornholm': [55.13, 14.92],
  'copenhagen': [55.68, 12.57], 'aarhus': [56.16, 10.2], 'odense': [55.4, 10.4], 'gotland': [57.5, 18.5],
  'oland': [56.66, 16.64], 'skane': [55.9, 13.5], 'uppsala': [59.86, 17.64], 'stockholm': [59.33, 18.07],
  'dalarna': [61.0, 14.6], 'halland': [56.9, 12.8], 'jamtland': [63.2, 14.6], 'norrbotten': [66.5, 21.0],
  'vasterbotten': [64.4, 19.5], 'vastra-gotaland': [58.2, 12.8], 'ostergotland': [58.4, 15.6],
  'blekinge': [56.3, 15.2], 'kalmar': [57.2, 16.2], 'varmland': [59.7, 13.3], 'gavleborg': [61.3, 16.6],
  'oslo': [59.91, 10.75], 'finnmark': [70.0, 25.0], 'troms': [69.2, 19.0], 'nordland': [66.8, 14.5],
  'trondelag': [63.5, 10.8], 'hordaland': [60.4, 5.8], 'rogaland': [59.1, 6.0], 'telemark': [59.4, 8.7],
  'hedmark': [61.2, 11.3], 'oppland': [61.5, 9.6], 'vestfold': [59.2, 10.2], 'agder': [58.4, 7.8],
  'sogn': [61.4, 6.5], 'more-og-romsdal': [62.6, 7.5], 'svalbard': [78.2, 15.6], 'karelia': [62.5, 31.5],
  'saaremaa': [58.4, 22.5], 'sigtuna': [59.62, 17.72],
  // Poland, Czechia, Hungary, Balkans, Romania, Greece
  'dolnoslaskie': [51.1, 16.6], 'kujawsko': [53.1, 18.5], 'lodzkie': [51.7, 19.5], 'lubelskie': [51.2, 22.9],
  'lubuskie': [52.2, 15.5], 'malopolskie': [49.9, 20.1], 'mazowieckie': [52.3, 21.0], 'opolskie': [50.7, 17.9],
  'podkarpackie': [49.9, 22.1], 'podlaskie': [53.2, 23.0], 'pomorskie': [54.2, 18.2], 'slaskie': [50.3, 19.0],
  'swietokrzyskie': [50.8, 20.6], 'warminsko': [53.8, 20.8], 'wielkopolskie': [52.4, 17.2],
  'zachodniopomorskie': [53.5, 15.5], 'bohemia': [50.0, 14.4], 'moravia': [49.2, 16.9],
  'transylvania': [46.7, 23.8], 'moldavia': [47.1, 27.5], 'wallachia': [44.6, 25.8], 'banat': [45.7, 21.3],
  'dobruja': [44.5, 28.4], 'oltenia': [44.4, 23.8], 'bukovina': [47.7, 25.8], 'maramures': [47.7, 24.0],
  'crisana': [46.9, 22.0], 'dalmatia': [43.5, 16.5], 'splitsko': [43.5, 16.5], 'istarska': [45.2, 13.9],
  'dubrovacko': [42.65, 18.1], 'zadarska': [44.1, 15.3], 'osjecko': [45.55, 18.6], 'zagreb': [45.8, 16.0],
  'vojvodina': [45.3, 19.8], 'viminacium': [44.73, 21.22], 'kosovo': [42.6, 20.9], 'epirus': [39.6, 20.8],
  'peloponnese': [37.4, 22.3], 'attica': [38.0, 23.7], 'thessaly': [39.5, 22.4], 'crete': [35.2, 24.9],
  'cyclades': [37.1, 25.3], 'dodecanese': [36.4, 28.1], 'thrace': [41.3, 25.8], 'ionian': [38.8, 20.7],
  'cappadocia': [38.6, 34.8], 'pontus': [40.9, 39.2], 'euboea': [38.5, 23.9], 'cyprus': [35.1, 33.3],
  // Ukraine & Russia
  'lviv': [49.8, 24.0], 'kyiv': [50.45, 30.5], 'kharkiv': [50.0, 36.2], 'odessa': [46.5, 30.7],
  'dnipro': [48.5, 35.0], 'donetsk': [48.0, 37.8], 'chernihiv': [51.5, 31.3], 'poltava': [49.6, 34.5],
  'zhytomyr': [50.3, 28.7], 'rivne': [50.6, 26.3], 'volyn': [50.8, 25.3], 'chernivtsi': [48.3, 25.9],
  'ivano-frankivsk': [48.9, 24.7], 'ternopil': [49.5, 25.6], 'khmelnytskyi': [49.4, 27.0], 'sumy': [50.9, 34.8],
  'cherkasy': [49.4, 32.0], 'kherson': [46.6, 32.6], 'mykolaiv': [47.0, 32.0], 'luhansk': [48.6, 39.3],
  'arkhangelsk': [64.5, 40.6], 'moscow': [55.75, 37.6], 'novgorod': [58.5, 31.3], 'pskov': [57.8, 28.3],
  'smolensk': [54.8, 32.0], 'belgorod': [50.6, 36.6], 'kursk': [51.7, 36.2], 'voronezh': [51.7, 39.2],
  'samara': [53.2, 50.1], 'kostroma': [57.8, 41.0], 'vologda': [59.2, 39.9], 'tver': [56.9, 35.9],
  'ryazan': [54.6, 39.7], 'kaluga': [54.5, 36.3], 'oryol': [52.9, 36.1], 'lipetsk': [52.6, 39.6],
  'yaroslavl': [57.6, 39.9], 'ivanovo': [57.0, 41.0], 'nizhny': [56.3, 44.0], 'perm': [58.0, 56.2], 'rostov': [47.4, 40.2],
  'krasnodar': [45.0, 39.0], 'stavropol': [45.0, 42.3], 'tatarstan': [55.8, 49.1], 'chuvashia': [56.1, 47.2],
  'mordovia': [54.2, 45.2], 'udmurtia': [57.0, 53.2], 'komi': [63.5, 54.0],
  // Turkey & Iran & Caucasus
  'adana': [37.0, 35.3], 'ankara': [39.9, 32.8], 'antalya': [36.9, 30.7], 'artvin': [41.2, 41.8],
  'aydin': [37.8, 27.8], 'balikesir': [39.6, 27.9], 'bursa': [40.2, 29.1], 'canakkale': [40.1, 26.4],
  'denizli': [37.8, 29.1], 'diyarbakir': [37.9, 40.2], 'erzurum': [39.9, 41.3], 'eskisehir': [39.8, 30.5],
  'gaziantep': [37.1, 37.4], 'hatay': [36.4, 36.2], 'istanbul': [41.0, 29.0], 'izmir': [38.4, 27.1],
  'kars': [40.6, 43.1], 'kayseri': [38.7, 35.5], 'konya': [37.9, 32.5], 'malatya': [38.4, 38.3],
  'mardin': [37.3, 40.7], 'mersin': [36.8, 34.6], 'mugla': [37.2, 28.4], 'ordu': [40.9, 37.9],
  'rize': [41.0, 40.5], 'samsun': [41.3, 36.3], 'sanliurfa': [37.2, 38.8], 'sivas': [39.7, 37.0],
  'trabzon': [41.0, 39.7], 'van': [38.5, 43.4], 'elazig': [38.7, 39.2], 'amasya': [40.6, 35.8],
  'corum': [40.5, 34.9], 'kastamonu': [41.4, 33.8], 'sinop': [42.0, 35.1], 'tokat': [40.3, 36.6],
  'afyon': [38.7, 30.5], 'isparta': [37.8, 30.6], 'burdur': [37.7, 30.3], 'bolu': [40.7, 31.6],
  'zonguldak': [41.4, 31.8], 'kirklareli': [41.7, 27.2], 'edirne': [41.7, 26.6], 'tekirdag': [41.0, 27.5],
  'fars': [29.6, 52.5], 'isfahan': [32.7, 51.7], 'kermanshah': [34.31, 47.06], 'kerman': [30.3, 57.1], 'khorasan': [36.3, 59.6],
  'poland': [52.1, 19.3],
  'khuzestan': [31.3, 48.7], 'mazandaran': [36.5, 52.5], 'gilan': [37.3, 49.6], 'tehran': [35.7, 51.4],
  'yazd': [31.9, 54.4], 'sistan': [29.5, 60.9], 'tabriz': [38.1, 46.3], 'nakhchivan': [39.2, 45.4],
  // China provinces
  'beijing': [39.9, 116.4], 'chongqing': [29.6, 106.5], 'fujian': [26.1, 118.3], 'gansu': [36.1, 103.8],
  'guangdong': [23.4, 113.4], 'guangxi': [23.8, 108.8], 'guizhou': [26.8, 106.9], 'hainan': [19.2, 109.7],
  'hebei': [38.0, 114.5], 'heilongjiang': [47.5, 127.8], 'henan': [34.0, 113.6], 'hubei': [31.0, 112.3],
  'hunan': [27.6, 111.7], 'jiangsu': [32.9, 119.5], 'jiangxi': [27.6, 115.7], 'jilin': [43.7, 126.2],
  'liaoning': [41.3, 122.6], 'qinghai': [35.7, 96.4], 'shaanxi': [34.3, 108.9], 'shandong': [36.3, 118.1],
  'shanghai': [31.2, 121.5], 'shanxi': [37.6, 112.3], 'sichuan': [30.6, 102.7], 'yunnan': [25.0, 101.5],
  'zhejiang': [29.2, 120.2], 'inner_mongolia': [43.5, 114.0], 'ningxia': [37.5, 106.2], 'anhui': [31.8, 117.2],
  'tarim': [40.5, 83.5], 'dzungaria': [45.0, 86.0], 'tian_shan': [43.0, 82.0],
  // South Asia sub-regions
  'punjab': [31.1, 74.3], 'gujarat': [22.8, 71.6], 'maharashtra': [19.7, 75.7], 'kerala': [10.8, 76.3],
  'tamil_nadu': [11.1, 78.7], 'karnataka': [14.6, 75.7], 'andhra': [15.9, 79.7], 'telangana': [17.8, 79.1],
  'bengal': [23.5, 88.4], 'bihar': [25.6, 85.1], 'uttar_pradesh': [27.1, 80.9], 'rajasthan': [26.9, 73.8],
  'haryana': [29.1, 76.1], 'kashmir': [34.1, 74.8], 'sindh': [25.9, 68.5], 'balochistan': [28.5, 65.1],
  'swat': [34.8, 72.4], 'assam': [26.2, 92.9], 'odisha': [20.5, 84.4], 'madhya': [23.5, 78.4],
  // Americas sub-regions
  'alaska': [64.2, -152.5], 'california': [36.8, -119.4], 'nevada': [39.5, -116.8], 'new_mexico': [34.5, -106.0],
  'arizona': [34.3, -111.7], 'illinois': [40.0, -89.2], 'ohio': [40.4, -82.8], 'texas': [31.5, -99.3],
  'montana': [46.9, -110.4], 'washington': [47.4, -120.5], 'florida': [28.5, -81.6],
  'cuzco': [-13.5, -72.0], 'cusco': [-13.5, -72.0], 'patagonia': [-46.5, -70.0], 'pampa': [-36.5, -62.5],
  'yucatan': [20.5, -89.0], 'oaxaca': [17.1, -96.7], 'chiapas': [16.7, -92.6],
  // Southeast Asia sub-regions (land-verified on Natural Earth 1:50m)
  'jakarta': [-6.2, 106.85], 'pantar': [-8.35, 124.15],
};

/**
 * Exhaustive Modern ethnic/population prefix gazetteer:
 * prefix -> [lat, lon, country, macroGroup, subRegionForOutlier, defaultCitationId]
 */
const MODERN_PREFIX_GEO = {
  // Nordic
  'Danish': [56.0, 10.0, 'Denmark', 'Nordic', 'north_europe', 'lazaridis2014'],
  'Swedish': [59.3, 15.5, 'Sweden', 'Nordic', 'north_europe', 'lazaridis2014'],
  'Norwegian': [61.0, 8.5, 'Norway', 'Nordic', 'north_europe', 'lazaridis2014'],
  'Icelandic': [64.15, -21.94, 'Iceland', 'Nordic', 'north_europe', 'lazaridis2014'],
  'Finnish': [62.2, 25.7, 'Finland', 'Baltic & Finnic', 'finnic_baltic', 'byrska2022'],
  'Saami': [68.8, 25.0, 'Finland / Norway', 'Baltic & Finnic', 'uralic_north', 'mallick2016'],
  'Karelian': [62.8, 33.0, 'Russia (Karelia)', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Veps': [60.6, 35.2, 'Russia (Karelia)', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Ingrian': [59.6, 29.2, 'Russia (Leningrad)', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Votian': [59.5, 28.6, 'Russia (Leningrad)', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Estonian': [58.7, 25.4, 'Estonia', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Latvian': [56.9, 24.6, 'Latvia', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],
  'Lithuanian': [55.3, 23.9, 'Lithuania', 'Baltic & Finnic', 'finnic_baltic', 'lazaridis2014'],

  // Germanic & NW Europe / British & Irish / Western & Alpine
  'German': [51.1, 10.4, 'Germany', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Bavarian': [48.8, 11.5, 'Germany', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Alsatian': [48.5, 7.6, 'France', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'Dutch': [52.2, 5.3, 'Netherlands', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Belgian': [50.6, 4.6, 'Belgium', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'Luxembourger': [49.75, 6.13, 'Luxembourg', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'Liechtensteiner': [47.16, 9.55, 'Liechtenstein', 'Alpine & Central', 'north_europe', 'lazaridis2014'],
  'Austrian': [47.5, 14.5, 'Austria', 'Alpine & Central', 'north_europe', 'lazaridis2014'],
  'Swiss': [47.0, 8.2, 'Switzerland', 'Alpine & Central', 'north_europe', 'lazaridis2014'],
  'English': [52.4, -1.5, 'United Kingdom', 'British & Irish', 'north_europe', 'byrska2022'],
  'Cornish': [50.3, -4.8, 'United Kingdom', 'British & Irish', 'north_europe', 'byrska2022'],
  'Scottish': [56.5, -4.2, 'United Kingdom', 'British & Irish', 'north_europe', 'byrska2022'],
  'Welsh': [52.2, -3.7, 'United Kingdom', 'British & Irish', 'north_europe', 'byrska2022'],
  'Irish': [53.3, -7.8, 'Ireland', 'British & Irish', 'north_europe', 'lazaridis2014'],
  'Breton': [48.2, -2.9, 'France', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'French': [47.0, 2.4, 'France', 'Western Europe', 'west_south_europe', 'bergstrom2020'],
  'Corsican': [42.15, 9.1, 'France (Corsica)', 'Southern Europe', 'west_south_europe', 'lazaridis2014'],
  'Sorb': [51.3, 14.3, 'Germany', 'Central Europe', 'east_central_europe', 'lazaridis2014'],
  'Slovincian': [54.6, 17.3, 'Poland', 'Central Europe', 'east_central_europe', 'lazaridis2014'],

  // Iberia & Italy & Southern Europe
  'Spanish': [40.4, -3.7, 'Spain', 'Iberia', 'west_south_europe', 'byrska2022'],
  'Basque': [43.0, -2.6, 'Spain', 'Iberia', 'west_south_europe', 'bergstrom2020'],
  'Andorran': [42.54, 1.57, 'Andorra', 'Iberia', 'west_south_europe', 'lazaridis2014'],
  'Gibraltarian': [36.14, -5.35, 'Gibraltar', 'Iberia', 'west_south_europe', 'lazaridis2014'],
  'Portuguese': [39.6, -8.1, 'Portugal', 'Iberia', 'west_south_europe', 'lazaridis2014'],
  'Italian': [42.8, 12.5, 'Italy', 'Italy', 'west_south_europe', 'byrska2022'],
  'Sammarinese': [43.94, 12.45, 'San Marino', 'Italy', 'west_south_europe', 'lazaridis2014'],
  'Maltese': [35.9, 14.43, 'Malta', 'Southern Europe', 'east_med_europe', 'lazaridis2014'],
  'Cypriot': [35.15, 33.35, 'Cyprus', 'Anatolia & Caucasus', 'east_med_europe', 'lazaridis2014'],
  'Greek': [38.9, 22.4, 'Greece', 'Balkan & Aegean', 'east_med_europe', 'lazaridis2014'],
  'Albanian': [41.15, 20.1, 'Albania', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Aromanian': [40.2, 21.3, 'Greece / North Macedonia', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Vlach': [44.2, 22.1, 'Serbia / Romania', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Pomak': [41.6, 24.7, 'Bulgaria', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Gagauz': [46.3, 28.7, 'Moldova', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],

  // Central, Eastern & Balkan Europe
  'Polish': [52.1, 19.3, 'Poland', 'Central & Eastern Europe', 'east_central_europe', 'lazaridis2014'],
  'Czech': [49.8, 15.5, 'Czechia', 'Central Europe', 'east_central_europe', 'lazaridis2014'],
  'Slovak': [48.7, 19.5, 'Slovakia', 'Central Europe', 'east_central_europe', 'lazaridis2014'],
  'Hungarian': [47.2, 19.5, 'Hungary', 'Central Europe', 'east_central_europe', 'lazaridis2014'],
  'Slovene': [46.15, 14.8, 'Slovenia', 'Balkan & SE Europe', 'east_central_europe', 'lazaridis2014'],
  'Croat': [45.1, 15.6, 'Croatia', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Bosniak': [43.9, 17.8, 'Bosnia & Herzegovina', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Serb': [44.2, 20.9, 'Serbia', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Montenegrin': [42.7, 19.3, 'Montenegro', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Macedonian': [41.6, 21.7, 'North Macedonia', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Bulgarian': [42.7, 25.5, 'Bulgaria', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Romanian': [45.9, 24.9, 'Romania', 'Balkan & Aegean', 'balkan_europe', 'lazaridis2014'],
  'Moldovan': [47.0, 28.85, 'Moldova', 'Eastern Europe', 'balkan_europe', 'lazaridis2014'],
  'Ukrainian': [49.0, 31.4, 'Ukraine', 'Eastern Europe', 'east_central_europe', 'lazaridis2014'],
  'Rusyn': [48.6, 22.8, 'Ukraine / Slovakia', 'Central & Eastern Europe', 'east_central_europe', 'lazaridis2014'],
  'Belarusian': [53.7, 27.95, 'Belarus', 'Eastern Europe', 'east_central_europe', 'lazaridis2014'],
  'Russian': [56.2, 40.5, 'Russia', 'Eastern Europe', 'east_central_europe', 'bergstrom2020'],
  'Kuban': [45.2, 39.2, 'Russia (Krasnodar)', 'Eastern Europe', 'east_central_europe', 'lazaridis2014'],
  'Crimean': [45.2, 34.2, 'Crimea', 'Eastern Europe', 'volga_steppe', 'lazaridis2014'],
  'Roma': [45.5, 22.5, 'Europe', 'Balkan & SE Europe', 'roma_mixed', 'lazaridis2014'],

  // Jewish & Med diaspora
  'Ashkenazi': [51.0, 16.0, 'Central & Eastern Europe', 'Southern Europe', 'jewish_med', 'lazaridis2014'],
  'Sephardic': [39.5, 22.0, 'Mediterranean', 'Southern Europe', 'jewish_med', 'lazaridis2014'],
  'Italki': [41.9, 12.5, 'Italy', 'Southern Europe', 'jewish_med', 'lazaridis2014'],
  'Romaniote': [39.7, 20.9, 'Greece', 'Southern Europe', 'jewish_med', 'lazaridis2014'],
  'Karaite': [45.0, 34.0, 'Crimea / Eastern Europe', 'Near East & Caucasus', 'jewish_med', 'lazaridis2014'],
  'Mountain': [42.0, 48.2, 'Azerbaijan / Dagestan', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Bukharian': [39.8, 64.4, 'Uzbekistan', 'Central Asia & Siberia', 'caucasus_iran', 'lazaridis2014'],
  'Cochin': [9.95, 76.26, 'India (Kerala)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Yemenite': [15.35, 44.2, 'Yemen', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Samaritan': [32.2, 35.25, 'Palestine / Israel', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Sabbatean': [40.6, 22.9, 'Greece / Turkey', 'Anatolia & Caucasus', 'jewish_med', 'lazaridis2014'],
  'Beta': [12.6, 37.5, 'Ethiopia', 'Sub-Saharan Africa', 'east_africa', 'lazaridis2014'],

  // Volga-Ural & Siberia
  'Mordvin': [54.2, 45.2, 'Russia (Mordovia)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Mari': [56.6, 47.9, 'Russia (Mari El)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Udmurt': [57.0, 53.2, 'Russia (Udmurtia)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Besermyan': [58.1, 52.6, 'Russia (Udmurtia)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Komi': [62.5, 53.0, 'Russia (Komi)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Chuvash': [56.1, 47.2, 'Russia (Chuvashia)', 'Eastern Europe', 'volga_ural', 'lazaridis2014'],
  'Tatar': [55.8, 49.1, 'Russia (Tatarstan)', 'Central Asia & Siberia', 'volga_steppe', 'lazaridis2014'],
  'Bashkir': [54.4, 56.5, 'Russia (Bashkortostan)', 'Central Asia & Siberia', 'volga_steppe', 'lazaridis2014'],
  'Nogai': [44.2, 45.2, 'Russia (North Caucasus)', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Kalmyk': [46.3, 45.2, 'Russia (Kalmykia)', 'Central Asia & Siberia', 'mongol_siberia', 'bergstrom2020'],
  'Khanty': [61.0, 69.0, 'Russia (Khanty-Mansia)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Mansi': [61.5, 65.5, 'Russia (Khanty-Mansia)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Nenets': [67.0, 66.0, 'Russia (Yamalo-Nenets)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Enets': [69.0, 86.0, 'Russia (Krasnoyarsk)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Nganasan': [71.5, 95.0, 'Russia (Taymyr)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Selkup': [63.5, 82.0, 'Russia (Tomsk)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Ket': [62.0, 89.0, 'Russia (Krasnoyarsk)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Dolgan': [71.0, 102.0, 'Russia (Taymyr)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Yakut': [62.5, 129.5, 'Russia (Sakha)', 'Central Asia & Siberia', 'siberia_arctic', 'bergstrom2020'],
  'Even': [63.5, 143.0, 'Russia (Sakha)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Evenk': [61.0, 105.0, 'Russia (Siberia)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Yukaghir': [66.0, 151.0, 'Russia (Sakha)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Chukchi': [66.5, 171.0, 'Russia (Chukotka)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Koryak': [60.5, 165.0, 'Russia (Kamchatka)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Itelmen': [57.0, 157.0, 'Russia (Kamchatka)', 'Central Asia & Siberia', 'siberia_arctic', 'mallick2016'],
  'Nivkh': [53.2, 141.5, 'Russia (Sakhalin)', 'East Asia', 'siberia_arctic', 'mallick2016'],
  'Ulchi': [52.2, 140.4, 'Russia (Khabarovsk)', 'East Asia', 'siberia_arctic', 'mallick2016'],
  'Nanai': [49.3, 136.5, 'Russia (Khabarovsk)', 'East Asia', 'siberia_arctic', 'mallick2016'],
  'Negidal': [52.5, 138.0, 'Russia (Khabarovsk)', 'East Asia', 'siberia_arctic', 'mallick2016'],
  'Oroqen': [50.5, 123.5, 'China (Inner Mongolia)', 'East Asia', 'siberia_arctic', 'bergstrom2020'],
  'Buryat': [52.5, 108.5, 'Russia (Buryatia)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Khamnegan': [50.8, 113.5, 'Russia (Zabaykalsky)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Khakass': [53.7, 90.8, 'Russia (Khakassia)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Shor': [53.0, 87.8, 'Russia (Kemerovo)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Tuvinian': [51.7, 94.4, 'Russia (Tuva)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Todzhin': [52.5, 96.5, 'Russia (Tuva)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Tofalar': [53.6, 98.2, 'Russia (Irkutsk)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Dukha': [51.3, 99.0, 'Mongolia', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Altai-Kizhi': [50.9, 86.2, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Telengit': [50.3, 88.2, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Teleut': [54.3, 86.2, 'Russia (Kemerovo)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Teles': [51.3, 87.6, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Tubalar': [51.9, 86.8, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Chelkan': [52.2, 87.3, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Kumandin': [52.6, 86.5, 'Russia (Altai)', 'Central Asia & Siberia', 'mongol_siberia', 'mallick2016'],
  'Mongol': [46.8, 103.8, 'Mongolia', 'Central Asia & Siberia', 'mongol_siberia', 'bergstrom2020'],
  'Daur': [48.5, 124.0, 'China (Inner Mongolia)', 'East Asia', 'mongol_siberia', 'bergstrom2020'],

  // Anatolia, Caucasus, Iran, Mesopotamia, Levant, Arabia
  'Turkish': [39.1, 34.5, 'Turkey', 'Anatolia & Caucasus', 'anatolia_turkic', 'lazaridis2014'],
  'Abdal': [38.5, 34.0, 'Turkey', 'Anatolia & Caucasus', 'anatolia_turkic', 'lazaridis2014'],
  'Armenian': [40.2, 44.8, 'Armenia', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Georgian': [42.1, 43.7, 'Georgia', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Mingrelian': [42.5, 42.0, 'Georgia', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Laz': [41.2, 41.3, 'Turkey / Georgia', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Svan': [43.0, 42.7, 'Georgia', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Abkhazian': [43.0, 41.0, 'Georgia (Abkhazia)', 'Anatolia & Caucasus', 'caucasus_core', 'mallick2016'],
  'Abazin': [44.1, 42.0, 'Russia (Karachay-Cherkessia)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Circassian': [44.6, 40.1, 'Russia (North Caucasus)', 'Anatolia & Caucasus', 'caucasus_core', 'bergstrom2020'],
  'Karachay': [43.7, 42.0, 'Russia (Karachay-Cherkessia)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Balkar': [43.4, 43.3, 'Russia (Kabardino-Balkaria)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Ossetian': [43.0, 44.7, 'Russia (North Ossetia)', 'Anatolia & Caucasus', 'caucasus_core', 'mallick2016'],
  'Chechen': [43.3, 45.7, 'Russia (Chechnya)', 'Anatolia & Caucasus', 'caucasus_core', 'mallick2016'],
  'Ingush': [43.2, 44.8, 'Russia (Ingushetia)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Avar': [42.5, 46.6, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Dargin': [42.4, 47.4, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Lezgin': [41.6, 48.0, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'mallick2016'],
  'Lak': [42.2, 47.1, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Kumyk': [43.1, 47.3, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Tabasaran': [41.9, 47.9, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Kaitag': [42.1, 47.8, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Kubachi': [42.1, 47.6, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Andi': [42.7, 46.2, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Akhvakh': [42.6, 46.3, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Bagvalal': [42.5, 46.1, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Botlikh': [42.7, 46.2, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Chamalal': [42.5, 46.0, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Godoberi': [42.6, 46.2, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Karata': [42.6, 46.3, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Tindi': [42.4, 46.1, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Tsez': [42.2, 46.0, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Bezhta': [42.1, 46.1, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Hunzib': [42.1, 46.2, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Hinukh': [42.2, 46.0, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Tsakhur': [41.6, 47.1, 'Russia (Dagestan)', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Udi': [40.9, 47.7, 'Azerbaijan', 'Anatolia & Caucasus', 'caucasus_core', 'lazaridis2014'],
  'Azeri': [40.3, 47.6, 'Azerbaijan', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Karapapakh': [40.8, 43.8, 'Turkey / Armenia', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Talysh': [38.7, 48.8, 'Azerbaijan / Iran', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Tat': [41.1, 48.6, 'Azerbaijan / Dagestan', 'Anatolia & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Gilak': [37.3, 49.6, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Mazandarani': [36.5, 52.5, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Kurdish': [37.0, 43.0, 'Iraq / Turkey / Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Yazidi': [36.5, 42.6, 'Iraq', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Yarsani': [34.4, 46.8, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Lur': [33.5, 48.5, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Persian': [32.7, 51.7, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Iranian': [33.5, 51.8, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Qashqai': [29.8, 52.3, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Khorasani': [36.3, 59.6, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Qizilbash': [35.0, 50.0, 'Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Parsi': [19.1, 72.9, 'India / Iran', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Assyrian': [36.6, 43.2, 'Iraq / Syria', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Mandaean': [31.5, 47.4, 'Iraq', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Mhallami': [37.4, 41.3, 'Turkey', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Mardini': [37.3, 40.7, 'Turkey', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Siirti': [37.9, 41.9, 'Turkey', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Bitlisi': [38.4, 42.1, 'Turkey', 'Near East & Caucasus', 'caucasus_iran', 'lazaridis2014'],
  'Hatayan': [36.4, 36.2, 'Turkey', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Alawite': [35.5, 36.0, 'Syria', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Druze': [33.0, 35.6, 'Lebanon / Israel / Syria', 'Levant & Arabia', 'levant_arabia', 'bergstrom2020'],
  'Lebanese': [33.9, 35.8, 'Lebanon', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Syrian': [35.0, 38.2, 'Syria', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Palestinian': [31.9, 35.2, 'Palestine', 'Levant & Arabia', 'levant_arabia', 'bergstrom2020'],
  'Jordanian': [31.5, 36.2, 'Jordan', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Iraqi': [33.3, 44.4, 'Iraq', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Bedouin': [30.5, 36.5, 'Arabia / Levant', 'Levant & Arabia', 'levant_arabia', 'bergstrom2020'],
  'Saudi': [24.7, 46.7, 'Saudi Arabia', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Yemeni': [15.4, 44.5, 'Yemen', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Omani': [22.6, 57.5, 'Oman', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Emirati': [24.4, 54.4, 'UAE', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Kuwaiti': [29.3, 47.9, 'Kuwait', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Qatari': [25.3, 51.2, 'Qatar', 'Levant & Arabia', 'levant_arabia', 'lazaridis2014'],
  'Ajam': [26.0, 50.5, 'Bahrain / Gulf', 'Levant & Arabia', 'caucasus_iran', 'lazaridis2014'],

  // Central Asia
  'Kazakh': [48.2, 68.5, 'Kazakhstan', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Kyrgyz': [41.5, 74.8, 'Kyrgyzstan', 'Central Asia & Siberia', 'central_asia_turkic', 'mallick2016'],
  'Karakalpak': [43.5, 59.0, 'Uzbekistan', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Uzbek': [41.3, 64.6, 'Uzbekistan', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Turkmen': [38.9, 59.5, 'Turkmenistan', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Uyghur': [41.5, 84.5, 'Xinjiang', 'Central Asia & Siberia', 'central_asia_turkic', 'bergstrom2020'],
  'Salar': [35.8, 102.5, 'China (Qinghai)', 'Central Asia & Siberia', 'east_asia_north', 'mallick2016'],
  'Yugur': [38.8, 99.6, 'China (Gansu)', 'Central Asia & Siberia', 'east_asia_north', 'mallick2016'],
  'Dongxiang': [35.7, 103.4, 'China (Gansu)', 'Central Asia & Siberia', 'east_asia_north', 'mallick2016'],
  'Bonan': [35.7, 102.9, 'China (Gansu)', 'Central Asia & Siberia', 'east_asia_north', 'mallick2016'],
  'Sart': [42.0, 77.0, 'Kyrgyzstan', 'Central Asia & Siberia', 'central_asia_turkic', 'lazaridis2014'],
  'Tajik': [38.6, 69.5, 'Tajikistan', 'Central Asia & Siberia', 'central_asia_iranic', 'mallick2016'],
  'Pamiri': [37.5, 71.8, 'Tajikistan (Pamir)', 'Central Asia & Siberia', 'central_asia_iranic', 'lazaridis2014'],
  'Yaghnobi': [39.2, 69.2, 'Tajikistan', 'Central Asia & Siberia', 'central_asia_iranic', 'lazaridis2014'],
  'Wakhi': [37.0, 72.8, 'Tajikistan / Afghanistan', 'Central Asia & Siberia', 'central_asia_iranic', 'lazaridis2014'],
  'Hazara': [34.8, 67.5, 'Afghanistan', 'Central Asia & Siberia', 'central_asia_turkic', 'bergstrom2020'],
  'Pashtun': [33.9, 70.5, 'Afghanistan / Pakistan', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Nuristani': [35.3, 70.9, 'Afghanistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Pashayi': [34.9, 70.3, 'Afghanistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Ormur': [32.6, 69.8, 'Pakistan / Afghanistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Kalash': [35.7, 71.7, 'Pakistan', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Kho': [35.9, 71.8, 'Pakistan (Chitral)', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Burusho': [36.3, 74.6, 'Pakistan (Hunza)', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Kohistani': [35.3, 73.2, 'Pakistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Torwali': [35.2, 72.6, 'Pakistan (Swat)', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Gawri': [35.5, 72.6, 'Pakistan (Swat)', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Tanoli': [34.3, 73.0, 'Pakistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Balti': [35.3, 75.6, 'Pakistan (Baltistan)', 'South Asia', 'himalayan', 'lazaridis2014'],
  'Brokpa': [34.6, 76.5, 'India (Ladakh)', 'South Asia', 'nw_south_asia', 'lazaridis2014'],
  'Balochi': [28.5, 65.1, 'Pakistan', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Brahui': [29.1, 66.6, 'Pakistan', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Makrani': [26.0, 63.5, 'Pakistan', 'South Asia', 'nw_south_asia', 'bergstrom2020'],
  'Khetran': [30.0, 69.5, 'Pakistan', 'South Asia', 'nw_south_asia', 'lazaridis2014'],

  // South Asia
  'Punjabi': [31.3, 74.5, 'India / Pakistan', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Saraiki': [30.2, 71.5, 'Pakistan', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Sindhi': [25.9, 68.5, 'Pakistan', 'South Asia', 'south_asia_core', 'bergstrom2020'],
  'Kashmiri': [34.1, 74.8, 'India (Kashmir)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Dogra': [32.7, 74.9, 'India (Jammu)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Himachali': [31.8, 77.2, 'India (Himachal)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Pahari': [32.2, 76.0, 'India / Pakistan', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Garhwali': [30.3, 78.8, 'India (Uttarakhand)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Kumaoni': [29.6, 79.7, 'India (Uttarakhand)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Khas': [28.3, 83.0, 'Nepal', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Ror': [29.7, 76.9, 'India (Haryana)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Haryanvi': [29.1, 76.1, 'India (Haryana)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Gujar': [30.5, 76.5, 'India / Pakistan', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Rajasthani': [26.9, 73.8, 'India (Rajasthan)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Gujarati': [22.8, 71.6, 'India (Gujarat)', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Kutchi': [23.4, 69.8, 'India (Gujarat)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Khoja': [22.5, 71.0, 'India (Gujarat)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Kauravi': [29.0, 77.7, 'India (Uttar Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Hindustani': [27.5, 79.0, 'India', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Braj': [27.5, 77.7, 'India (Uttar Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Kannauji': [27.1, 79.9, 'India (Uttar Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Awadhi': [26.8, 81.5, 'India (Uttar Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bundeli': [25.4, 78.6, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bundeli/Bagheli': [24.8, 80.5, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bagheli': [24.5, 81.3, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bhojpuri': [25.6, 84.0, 'India (Bihar / UP)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bihari': [25.6, 85.5, 'India (Bihar)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Madhesi': [26.7, 85.9, 'Nepal', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Tharu': [27.8, 82.5, 'Nepal / India', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bengali': [23.7, 89.5, 'Bangladesh / India', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Rajbanshi': [26.4, 88.8, 'India (West Bengal)', 'South Asia', 'south_asia_east', 'lazaridis2014'],
  'Assamese': [26.2, 92.9, 'India (Assam)', 'South Asia', 'south_asia_east', 'lazaridis2014'],
  'Odia': [20.5, 85.0, 'India (Odisha)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Chhattisgarhi': [21.3, 81.6, 'India (Chhattisgarh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Marathi': [19.5, 75.5, 'India (Maharashtra)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Konkani': [15.4, 74.0, 'India (Goa / Karnataka)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Mumbai': [19.1, 72.9, 'India (Maharashtra)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Dakhni': [17.4, 78.5, 'India (Telangana)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Telugu': [16.5, 79.5, 'India (Andhra / Telangana)', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Kannadiga': [14.5, 75.8, 'India (Karnataka)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Kodava': [12.4, 75.7, 'India (Karnataka)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Tulu': [13.0, 75.0, 'India (Karnataka)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Beary': [12.9, 74.9, 'India (Karnataka)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Malayali': [10.8, 76.3, 'India (Kerala)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Tamil': [11.1, 78.7, 'India (Tamil Nadu)', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Sinhalese': [7.5, 80.7, 'Sri Lanka', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Sri': [7.8, 80.7, 'Sri Lanka', 'South Asia', 'south_asia_core', 'byrska2022'],
  'Indian': [22.0, 79.0, 'India', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Uttar': [27.0, 80.9, 'India (Uttar Pradesh)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Toda': [11.4, 76.7, 'India (Tamil Nadu)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Bhil': [22.8, 74.3, 'India (MP / Gujarat)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Bhilala': [22.3, 74.8, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Gond': [21.5, 80.5, 'India (Central)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Baiga': [22.5, 81.2, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Bharia': [22.4, 78.8, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Banjara': [19.0, 77.5, 'India', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Meena': [26.6, 76.2, 'India (Rajasthan)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Sahariya': [25.5, 77.4, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kanjar': [26.8, 78.5, 'India', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Koli': [20.8, 73.2, 'India (Gujarat / Maharashtra)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Warli': [20.0, 73.1, 'India (Maharashtra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Katkari': [18.7, 73.3, 'India (Maharashtra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kotwalia': [21.2, 73.5, 'India (Gujarat)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kolgha': [20.5, 73.2, 'India (Gujarat)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Chaudhari': [21.2, 73.4, 'India (Gujarat)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Halba': [20.5, 81.5, 'India (Chhattisgarh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kanwar': [22.5, 82.8, 'India (Chhattisgarh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kol': [24.2, 82.0, 'India (MP / UP)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Korku': [21.6, 77.3, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Nihali': [21.5, 76.6, 'India (Maharashtra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Panika': [23.3, 81.5, 'India (Madhya Pradesh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Bhunjia': [20.5, 82.4, 'India (Odisha)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Dhurwa': [18.9, 82.0, 'India (Chhattisgarh)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kharwar': [24.2, 83.8, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kisan': [21.8, 84.3, 'India (Odisha)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kurukh': [23.3, 85.0, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Nagpuri': [23.3, 85.3, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Lohra': [23.1, 85.2, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Manjhi': [24.0, 85.5, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Parhaiya': [24.0, 84.1, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Gorait': [23.0, 85.1, 'India (Jharkhand)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Bathudi': [21.8, 86.2, 'India (Odisha)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Khond': [20.1, 84.0, 'India (Odisha)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Konda': [18.3, 82.8, 'India (Andhra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Koya': [17.8, 81.2, 'India (Andhra / Telangana)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Porja': [18.6, 82.6, 'India (Odisha)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Relli': [17.7, 83.2, 'India (Andhra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Yanadi': [14.5, 79.9, 'India (Andhra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Yerukala': [15.5, 79.3, 'India (Andhra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Chenchu': [16.1, 78.9, 'India (Telangana)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Pattapu': [14.4, 80.1, 'India (Andhra)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Halakki': [14.6, 74.4, 'India (Karnataka)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Hakkipikki': [12.6, 76.4, 'India (Karnataka)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Chanangi/Chaluvadi': [13.5, 76.5, 'India (Karnataka)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Arunthathiyar': [11.2, 77.5, 'India (Tamil Nadu)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Chakkiliyan': [11.0, 77.6, 'India (Tamil Nadu)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Narikuravar': [12.0, 79.2, 'India (Tamil Nadu)', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'Irula': [11.4, 76.9, 'India (Tamil Nadu)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kurumba': [11.4, 76.6, 'India (Tamil Nadu)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kurichiya': [11.7, 76.1, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Kadar': [10.4, 76.7, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Paniya': [11.6, 76.1, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Paliyan': [10.1, 77.4, 'India (Tamil Nadu)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Adiyan': [11.8, 76.0, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Ulladan': [9.6, 76.8, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  'Malayan': [10.6, 76.6, 'India (Kerala)', 'South Asia', 'south_asia_tribal', 'lazaridis2014'],
  // Munda / Austroasiatic South Asia
  'Munda': [22.9, 85.4, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Santhal': [24.2, 87.2, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Ho': [22.5, 85.8, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Bhumij': [22.8, 86.4, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Kharia': [22.6, 84.5, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Birhor': [23.8, 85.4, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Asur': [23.5, 84.3, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Korwa': [23.2, 83.6, 'India (Chhattisgarh)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Juang': [21.5, 85.5, 'India (Odisha)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Bonda': [18.4, 82.2, 'India (Odisha)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Didayi': [18.2, 82.1, 'India (Odisha)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Gadaba': [18.8, 82.7, 'India (Odisha)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Savara': [19.1, 83.9, 'India (Odisha)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Mahali': [23.5, 86.2, 'India (Jharkhand)', 'South Asia', 'munda_aa', 'lazaridis2014'],
  'Khasi': [25.5, 91.8, 'India (Meghalaya)', 'South Asia', 'se_asia_core', 'lazaridis2014'],
  'Garo': [25.5, 90.5, 'India (Meghalaya)', 'South Asia', 'se_asia_core', 'lazaridis2014'],
  'Nicobarese': [7.9, 93.5, 'India (Nicobar)', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Jarawa': [12.1, 92.7, 'Andaman Islands', 'South Asia', 'andaman', 'mallick2016'],
  'Onge': [10.7, 92.5, 'Andaman Islands', 'South Asia', 'andaman', 'mallick2016'],
  // Himalayan & NE India
  'Tibetan': [30.2, 90.5, 'Tibet', 'East Asia', 'himalayan', 'mallick2016'],
  'Sherpa': [27.8, 86.7, 'Nepal', 'East Asia', 'himalayan', 'mallick2016'],
  'Tamang': [27.9, 85.4, 'Nepal', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Gurung': [28.3, 84.2, 'Nepal', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Magar': [28.1, 83.5, 'Nepal', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Newar': [27.7, 85.3, 'Nepal', 'South Asia', 'himalayan', 'lazaridis2014'],
  'Rai': [27.2, 86.9, 'Nepal', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Kusunda': [28.1, 82.6, 'Nepal', 'South Asia', 'himalayan', 'lazaridis2014'],
  'Nyishi': [27.4, 93.6, 'India (Arunachal)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Naga': [26.1, 94.5, 'India (Nagaland)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Sumi': [26.0, 94.5, 'India (Nagaland)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Poumai': [25.4, 94.2, 'India (Manipur)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Manipuri': [24.8, 93.9, 'India (Manipur)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Kuki': [24.5, 93.7, 'India (Manipur)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Mizo': [23.7, 92.7, 'India (Mizoram)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Hmar': [24.3, 93.2, 'India (Manipur)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Kom': [24.7, 93.8, 'India (Manipur)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Tripuri': [23.8, 91.5, 'India (Tripura)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Rohingya': [21.1, 92.3, 'Myanmar / Bangladesh', 'South Asia', 'south_asia_east', 'lazaridis2014'],
  'Rakhine': [20.1, 93.0, 'Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Chin': [22.0, 93.6, 'Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],

  // East Asia
  'Han': [34.5, 113.5, 'China', 'East Asia', 'east_asia_core', 'byrska2022'],
  'Manchu': [42.0, 124.5, 'China (Liaoning)', 'East Asia', 'east_asia_north', 'bergstrom2020'],
  'Hezhen': [47.8, 133.5, 'China (Heilongjiang)', 'East Asia', 'east_asia_north', 'bergstrom2020'],
  'Xibo': [43.9, 81.2, 'China (Xinjiang / Liaoning)', 'East Asia', 'east_asia_north', 'bergstrom2020'],
  'Hui': [36.5, 105.5, 'China (Ningxia / Gansu)', 'East Asia', 'east_asia_north', 'lazaridis2014'],
  'Dungan': [42.8, 75.0, 'Kyrgyzstan', 'East Asia', 'east_asia_north', 'lazaridis2014'],
  'Korean': [36.5, 127.8, 'South Korea', 'East Asia', 'east_asia_core', 'mallick2016'],
  'Japanese': [36.2, 138.2, 'Japan', 'East Asia', 'east_asia_core', 'byrska2022'],
  'Tu': [36.8, 102.0, 'China (Qinghai)', 'East Asia', 'east_asia_north', 'bergstrom2020'],
  'Qiang': [31.7, 103.5, 'China (Sichuan)', 'East Asia', 'east_asia_core', 'lazaridis2014'],
  'Gyalrong': [31.5, 102.2, 'China (Sichuan)', 'East Asia', 'himalayan', 'lazaridis2014'],
  'Yi': [27.8, 102.3, 'China (Sichuan / Yunnan)', 'East Asia', 'east_asia_core', 'mallick2016'],
  'Naxi': [26.9, 100.2, 'China (Yunnan)', 'East Asia', 'east_asia_core', 'mallick2016'],
  'Pumi': [27.2, 99.6, 'China (Yunnan)', 'East Asia', 'east_asia_core', 'lazaridis2014'],
  'Bai': [25.8, 100.2, 'China (Yunnan)', 'East Asia', 'east_asia_core', 'lazaridis2014'],
  'Tujia': [29.1, 109.5, 'China (Hunan / Hubei)', 'East Asia', 'east_asia_core', 'bergstrom2020'],
  'She': [26.8, 119.3, 'China (Fujian)', 'East Asia', 'east_asia_core', 'bergstrom2020'],
  'Miao': [26.5, 108.0, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'mallick2016'],
  'Hmong': [22.8, 104.0, 'China / Vietnam', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Yao': [24.6, 110.5, 'China (Guangxi)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Bunu': [24.2, 107.8, 'China (Guangxi)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Zhuang': [23.8, 108.4, 'China (Guangxi)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Bouyei': [25.8, 106.5, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Dong': [26.0, 109.0, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Sui': [25.9, 107.9, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Gelao': [27.5, 107.0, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Maonan': [24.9, 108.2, 'China (Guangxi)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Mulam': [24.8, 108.9, 'China (Guangxi)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Mulao': [26.5, 107.8, 'China (Guizhou)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Li': [19.0, 109.5, 'China (Hainan)', 'East Asia', 'east_asia_south', 'lazaridis2014'],
  'Dai': [22.0, 100.8, 'China (Yunnan)', 'East Asia', 'se_asia_core', 'bergstrom2020'],
  'Hani': [23.2, 102.5, 'China (Yunnan)', 'East Asia', 'se_asia_core', 'lazaridis2014'],
  'Lahu': [22.6, 99.9, 'China (Yunnan)', 'East Asia', 'se_asia_core', 'bergstrom2020'],
  'Jingpo': [24.5, 98.4, 'China (Yunnan)', 'East Asia', 'se_asia_core', 'lazaridis2014'],
  'Achang': [24.4, 98.1, 'China (Yunnan)', 'East Asia', 'se_asia_core', 'lazaridis2014'],
  'Akha': [21.5, 100.2, 'Thailand / China', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Blang': [21.9, 100.4, 'China (Yunnan)', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Wa': [23.2, 99.4, 'China / Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Palaung': [23.0, 97.5, 'Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Ami': [23.5, 121.4, 'Taiwan', 'East Asia', 'austronesian', 'mallick2016'],
  'Atayal': [24.5, 121.2, 'Taiwan', 'East Asia', 'austronesian', 'mallick2016'],
  'Formosan': [23.7, 121.0, 'Taiwan', 'East Asia', 'austronesian', 'lazaridis2014'],
  'Yami': [22.05, 121.55, 'Taiwan', 'East Asia', 'austronesian', 'lazaridis2014'],

  // Southeast Asia & Oceania
  'Vietnamese': [16.5, 107.2, 'Vietnam', 'Southeast Asia', 'se_asia_core', 'byrska2022'],
  'Kinh': [10.8, 106.7, 'Vietnam', 'Southeast Asia', 'se_asia_core', 'byrska2022'],
  'Thai': [15.5, 100.8, 'Thailand', 'Southeast Asia', 'se_asia_core', 'mallick2016'],
  'Tai': [18.8, 100.0, 'Thailand / Laos', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Lao': [18.5, 102.6, 'Laos', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Cambodian': [12.5, 105.0, 'Cambodia', 'Southeast Asia', 'se_asia_core', 'bergstrom2020'],
  'Khmer': [12.5, 105.0, 'Cambodia', 'Southeast Asia', 'se_asia_core', 'bergstrom2020'],
  'Bamar': [21.9, 96.1, 'Myanmar', 'Southeast Asia', 'se_asia_core', 'mallick2016'],
  'Karen': [17.0, 97.8, 'Myanmar / Thailand', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Mon': [16.3, 97.7, 'Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Lawa': [18.5, 98.2, 'Thailand', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Htin': [19.1, 101.0, 'Thailand', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Kuy': [14.8, 104.3, 'Thailand / Cambodia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Mlabri': [18.6, 100.8, 'Thailand', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Nyah': [15.5, 101.8, 'Thailand', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Moken': [10.5, 98.3, 'Thailand / Myanmar', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Malay': [3.5, 102.0, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Jakun': [2.5, 103.2, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Temiar': [5.0, 101.5, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Temuan': [2.9, 102.1, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Seletar': [1.5, 103.8, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Mah': [2.8, 101.4, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Cheq': [3.7, 102.2, 'Malaysia', 'Southeast Asia', 'se_asia_core', 'lazaridis2014'],
  'Batek': [4.6, 102.4, 'Malaysia', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Jehai': [5.6, 101.4, 'Malaysia', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Kintaq': [5.7, 101.0, 'Malaysia', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Maniq': [7.1, 99.9, 'Thailand', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Mendriq': [5.0, 102.1, 'Malaysia', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Filipino': [14.6, 121.0, 'Philippines', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Tagalog': [14.5, 121.1, 'Philippines', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Ilocano': [17.6, 120.5, 'Philippines', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Igorot': [16.8, 120.9, 'Philippines', 'Southeast Asia', 'austronesian', 'mallick2016'],
  'Visayan': [10.3, 123.9, 'Philippines', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Aeta': [15.1, 120.3, 'Philippines', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Agta': [17.0, 122.4, 'Philippines', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Mamanwa': [9.4, 125.6, 'Philippines', 'Southeast Asia', 'se_asia_negrito', 'lazaridis2014'],
  'Indonesian': [-6.5, 110.0, 'Indonesia', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Javanese': [-7.5, 110.4, 'Indonesia (Java)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Sundanese': [-6.9, 107.6, 'Indonesia (Java)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Balinese': [-8.4, 115.2, 'Indonesia (Bali)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Batak': [2.5, 99.0, 'Indonesia (Sumatra)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Nias': [1.1, 97.6, 'Indonesia (Nias)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Mentawai': [-1.6, 99.1, 'Indonesia (Mentawai)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Dusun': [5.8, 116.5, 'Malaysia (Borneo)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Iban': [1.8, 112.0, 'Malaysia (Borneo)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Murut': [5.0, 116.1, 'Malaysia (Borneo)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  "Ma'anyan": [-2.1, 115.2, 'Indonesia (Borneo)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Lebbo': [1.4, 117.2, 'Indonesia (Borneo)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Bajo': [-4.0, 122.5, 'Indonesia (Sulawesi)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Makassarese': [-5.1, 119.5, 'Indonesia (Sulawesi)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Mandar': [-3.4, 119.2, 'Indonesia (Sulawesi)', 'Southeast Asia', 'austronesian', 'lazaridis2014'],
  'Manggarai': [-8.6, 120.5, 'Indonesia (Flores)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Ngadha': [-8.8, 121.0, 'Indonesia (Flores)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Lamaholot': [-8.3, 123.0, 'Indonesia (Flores)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Alor': [-8.25, 124.7, 'Indonesia (Alor)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Pantar': [-8.35, 124.15, 'Indonesia (Pantar)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Kambera': [-9.7, 120.2, 'Indonesia (Sumba)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Anakalangu': [-9.6, 119.6, 'Indonesia (Sumba)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Tetum': [-8.8, 125.6, 'Timor-Leste', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Keiese': [-5.7, 132.7, 'Indonesia (Maluku)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Fordata': [-7.0, 131.9, 'Indonesia (Maluku)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Seluwasan': [-7.9, 131.2, 'Indonesia (Maluku)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Yamdena': [-7.6, 131.4, 'Indonesia (Maluku)', 'Southeast Asia', 'wallacea', 'lazaridis2014'],
  'Papuan': [-5.5, 144.0, 'Papua New Guinea', 'Americas & Oceania', 'papuan_melanesian', 'bergstrom2020'],
  'Korowai': [-5.2, 139.6, 'Indonesia (Papua)', 'Americas & Oceania', 'papuan_melanesian', 'lazaridis2014'],
  'Baining': [-4.6, 151.9, 'Papua New Guinea', 'Americas & Oceania', 'papuan_melanesian', 'lazaridis2014'],
  'Nasioi': [-6.2, 155.5, 'Papua New Guinea (Bougainville)', 'Americas & Oceania', 'papuan_melanesian', 'bergstrom2020'],
  'Australian': [-24.0, 133.5, 'Australia', 'Americas & Oceania', 'papuan_melanesian', 'mallick2016'],
  'Ni-Vanuatu': [-16.5, 167.5, 'Vanuatu', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],
  'Micronesian': [7.4, 151.8, 'Micronesia', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],
  'Samoan': [-13.8, -172.1, 'Samoa', 'Americas & Oceania', 'polynesian_oceanic', 'mallick2016'],
  'Tongan': [-21.15, -175.2, 'Tonga', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],
  'Tahitian': [-17.65, -149.45, 'French Polynesia', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],
  'Marquesan': [-8.9, -140.1, 'French Polynesia', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],
  'Maori': [-38.5, 176.0, 'New Zealand', 'Americas & Oceania', 'polynesian_oceanic', 'mallick2016'],
  'Rapa': [-27.1, -109.35, 'Chile (Rapa Nui)', 'Americas & Oceania', 'polynesian_oceanic', 'lazaridis2014'],

  // North Africa
  'Moroccan': [32.5, -6.0, 'Morocco', 'North Africa', 'north_africa_maghreb', 'lazaridis2014'],
  'Algerian': [35.5, 3.0, 'Algeria', 'North Africa', 'north_africa_maghreb', 'lazaridis2014'],
  'Tunisian': [36.0, 9.8, 'Tunisia', 'North Africa', 'north_africa_maghreb', 'lazaridis2014'],
  'Libyan': [31.5, 15.5, 'Libya', 'North Africa', 'north_africa_maghreb', 'lazaridis2014'],
  'Berber': [32.0, -4.5, 'Morocco / Algeria', 'North Africa', 'north_africa_maghreb', 'bergstrom2020'],
  'Saharawi': [25.0, -13.0, 'Western Sahara', 'North Africa', 'north_africa_maghreb', 'lazaridis2014'],
  'Mauritanian': [19.5, -11.5, 'Mauritania', 'North Africa', 'north_africa_sahel', 'lazaridis2014'],
  'Egyptian': [27.0, 31.0, 'Egypt', 'North Africa', 'egypt_nile', 'lazaridis2014'],
  'Hartani': [30.5, -6.5, 'Morocco', 'North Africa', 'north_africa_sahel', 'lazaridis2014'],
  'Hartani/Gnawa': [31.0, -7.5, 'Morocco', 'North Africa', 'north_africa_sahel', 'lazaridis2014'],
  'Shwashin': [33.5, 9.0, 'Tunisia', 'North Africa', 'north_africa_sahel', 'lazaridis2014'],
  'Toubou': [19.5, 17.5, 'Chad / Niger', 'North Africa', 'sahel_east_africa', 'lazaridis2014'],

  // Sub-Saharan Africa (split sub-regions for outlier gate!)
  'Nubian': [19.5, 30.5, 'Sudan', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Sudanese': [15.5, 32.5, 'Sudan', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Beja': [18.5, 36.5, 'Sudan', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Amhara': [11.5, 38.0, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Tigray': [14.0, 38.8, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Tigrinya': [15.2, 38.9, 'Eritrea', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Eritrean': [15.3, 38.9, 'Eritrea', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Agaw': [11.2, 36.8, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Afar': [11.8, 41.0, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Saho': [14.9, 39.4, 'Eritrea', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Oromo': [8.5, 39.2, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Somali': [5.5, 46.0, 'Somalia', 'Sub-Saharan Africa', 'horn_nile_africa', 'mallick2016'],
  'Rendille': [2.5, 37.8, 'Kenya', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Elmolo': [2.8, 36.7, 'Kenya', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Iraqw': [-3.8, 35.6, 'Tanzania', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Datog': [-4.0, 35.2, 'Tanzania', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Masai': [-2.0, 36.5, 'Kenya / Tanzania', 'Sub-Saharan Africa', 'east_africa_nilotic', 'mallick2016'],
  'Ogiek': [-0.5, 35.8, 'Kenya', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Sengwer': [1.0, 35.5, 'Kenya', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Ari': [5.8, 36.6, 'Ethiopia', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Wolayta': [6.9, 37.8, 'Ethiopia', 'Sub-Saharan Africa', 'horn_nile_africa', 'lazaridis2014'],
  'Gumuz': [10.8, 35.5, 'Ethiopia', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Mursi': [5.5, 36.0, 'Ethiopia', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Anuak': [8.0, 34.3, 'Ethiopia / South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Dinka': [7.5, 29.5, 'South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'mallick2016'],
  'Nuer': [8.5, 31.5, 'South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Shilluk': [9.8, 31.6, 'South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Bari': [4.8, 31.6, 'South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Kakwa': [3.5, 30.8, 'Uganda / South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Aringa': [3.5, 31.2, 'Uganda', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Alur': [2.4, 31.1, 'Uganda', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Luo': [-0.1, 34.8, 'Kenya', 'Sub-Saharan Africa', 'east_africa_nilotic', 'mallick2016'],
  'Nuba': [11.5, 30.2, 'Sudan', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Daju': [12.5, 22.0, 'Chad / Sudan', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Zaghawa': [15.5, 23.0, 'Chad / Sudan', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Baggara': [12.0, 26.0, 'Sudan / Chad', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Maba': [13.8, 20.8, 'Chad', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Bulala': [13.0, 17.5, 'Chad', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Dangaleat': [12.2, 18.2, 'Chad', 'Sub-Saharan Africa', 'sahel_east_africa', 'lazaridis2014'],
  'Kaba': [9.2, 18.4, 'Chad', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Laal': [10.0, 17.8, 'Chad', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Laka': [8.6, 15.8, 'Chad', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Fulani': [13.5, -5.0, 'West Africa', 'Sub-Saharan Africa', 'sahel_west_africa', 'lazaridis2014'],
  'Hausa': [12.0, 8.5, 'Nigeria', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Yoruba': [7.4, 3.9, 'Nigeria', 'Sub-Saharan Africa', 'west_central_africa', 'byrska2022'],
  'Igbo': [5.8, 7.2, 'Nigeria', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Esan': [6.7, 6.3, 'Nigeria', 'Sub-Saharan Africa', 'west_central_africa', 'byrska2022'],
  'Akan': [6.7, -1.6, 'Ghana', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Frafra': [10.8, -0.8, 'Ghana', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Kassena': [10.9, -1.1, 'Ghana', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Mossi': [12.4, -1.5, 'Burkina Faso', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Dogon': [14.4, -3.5, 'Mali', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Bambara': [13.0, -7.5, 'Mali', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Soninke': [14.8, -11.5, 'Mali / Senegal', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Malinke': [12.0, -9.5, 'Guinea / Mali', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Mandinka': [13.4, -15.5, 'Gambia', 'Sub-Saharan Africa', 'west_central_africa', 'byrska2022'],
  'Mende': [8.0, -11.5, 'Sierra Leone', 'Sub-Saharan Africa', 'west_central_africa', 'byrska2022'],
  'Wolof': [14.9, -16.5, 'Senegal', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Serer': [14.3, -16.5, 'Senegal', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Jola': [12.7, -16.3, 'Senegal', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Bedik': [12.6, -12.3, 'Senegal', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Manjak': [12.2, -16.2, 'Guinea-Bissau', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Cameroonian': [5.9, 11.5, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Aghem': [6.4, 10.1, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Bakoko': [3.9, 10.1, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Bangwa': [5.4, 10.1, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Lemande': [4.6, 11.2, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Mada': [10.8, 14.1, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Mbo': [5.2, 9.9, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Ngumba': [3.1, 10.3, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Tikar': [5.9, 11.5, 'Cameroon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Gabonese': [-0.6, 11.6, 'Gabon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Duma': [-1.0, 12.6, 'Gabon', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Kongo': [-5.2, 13.5, 'DR Congo / Angola', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Baka': [3.0, 13.5, 'Cameroon', 'Sub-Saharan Africa', 'central_africa_hg', 'lazaridis2014'],
  'Bakola': [3.1, 10.5, 'Cameroon', 'Sub-Saharan Africa', 'central_africa_hg', 'lazaridis2014'],
  'Bedzan': [5.8, 11.6, 'Cameroon', 'Sub-Saharan Africa', 'central_africa_hg', 'lazaridis2014'],
  'Biaka': [3.5, 16.5, 'Central African Republic', 'Sub-Saharan Africa', 'central_africa_hg', 'bergstrom2020'],
  'Mbuti': [1.5, 28.5, 'DR Congo', 'Sub-Saharan Africa', 'central_africa_hg', 'bergstrom2020'],
  'Twa': [-2.0, 29.5, 'Rwanda / Uganda', 'Sub-Saharan Africa', 'west_central_africa', 'lazaridis2014'],
  'Hadza': [-3.6, 35.1, 'Tanzania', 'Sub-Saharan Africa', 'hadza_sandawe', 'lazaridis2014'],
  'Sandawe': [-5.2, 35.5, 'Tanzania', 'Sub-Saharan Africa', 'hadza_sandawe', 'lazaridis2014'],
  'Luhya': [0.5, 34.7, 'Kenya', 'Sub-Saharan Africa', 'bantu_east_south', 'byrska2022'],
  'Kikuyu': [-0.7, 37.0, 'Kenya', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Kenyan': [-0.5, 37.2, 'Kenya', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Mijikenda': [-3.8, 39.5, 'Kenya', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Swahili': [-4.0, 39.6, 'Kenya / Tanzania', 'Sub-Saharan Africa', 'swahili_mixed', 'lazaridis2014'],
  'Wabondei': [-5.2, 38.7, 'Tanzania', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Wasambaa': [-4.8, 38.4, 'Tanzania', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Mzigua': [-5.5, 38.3, 'Tanzania', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Hutu': [-2.0, 29.9, 'Rwanda', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Tutsi': [-2.0, 30.0, 'Rwanda', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Hima': [-0.6, 30.6, 'Uganda', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Hema': [1.6, 30.3, 'DR Congo', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
  'Chewa': [-13.8, 33.8, 'Malawi', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Ngoni': [-12.0, 33.6, 'Malawi', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Tumbuka': [-11.4, 33.8, 'Malawi', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Nyanja': [-14.2, 34.2, 'Malawi / Zambia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Makhuwa': [-15.0, 39.2, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Mwani': [-12.5, 40.4, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Sena': [-17.5, 35.0, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Ndau': [-20.0, 33.5, 'Mozambique / Zimbabwe', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Manyika': [-18.9, 32.7, 'Zimbabwe', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Changana': [-24.5, 33.5, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Chopi': [-24.7, 34.5, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Bitonga': [-23.9, 35.3, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Ronga': [-25.9, 32.5, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Tswa': [-23.0, 34.5, 'Mozambique', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Umbundu': [-12.8, 15.7, 'Angola', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Nyaneka': [-15.2, 13.6, 'Angola', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Ganguela': [-14.6, 17.7, 'Angola', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Kwangali': [-17.9, 19.8, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Mbukushu': [-18.1, 21.5, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Ovambo': [-17.8, 15.8, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Herero': [-20.5, 17.5, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Damara': [-21.0, 15.0, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Namibian': [-22.5, 17.1, 'Namibia', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Tswana': [-24.6, 25.5, 'Botswana / South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Sotho': [-29.3, 27.5, 'Lesotho / South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Pedi': [-24.2, 29.5, 'South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Zulu': [-28.5, 31.0, 'South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'Xhosa': [-32.0, 27.5, 'South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'San': [-22.0, 21.0, 'Botswana / Namibia', 'Sub-Saharan Africa', 'khoisan', 'bergstrom2020'],
  'Khomani': [-27.0, 20.8, 'South Africa', 'Sub-Saharan Africa', 'khoisan', 'mallick2016'],
  "Ju/'hoansi": [-19.6, 20.5, 'Namibia', 'Sub-Saharan Africa', 'khoisan', 'mallick2016'],
  'Nama': [-26.5, 18.0, 'Namibia', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  'Naro': [-22.0, 21.5, 'Botswana', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  'Xun': [-18.5, 19.0, 'Namibia', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  'Hai||om': [-19.0, 16.5, 'Namibia', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  '|Gui-G||ana': [-22.5, 23.5, 'Botswana', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  '||Xegwi': [-26.0, 30.2, 'South Africa', 'Sub-Saharan Africa', 'khoisan', 'lazaridis2014'],
  'Malagasy': [-19.0, 46.8, 'Madagascar', 'Sub-Saharan Africa', 'malagasy_mixed', 'lazaridis2014'],
  'Siddi': [15.0, 74.8, 'India / Pakistan', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],

  // Americas (Indigenous + Admixed / Diaspora)
  'Greenlander': [64.2, -51.7, 'Greenland', 'Americas & Oceania', 'arctic_americas', 'lazaridis2014'],
  'Yupik': [61.5, -162.0, 'United States (Alaska)', 'Americas & Oceania', 'arctic_americas', 'lazaridis2014'],
  'Aleut': [53.9, -166.5, 'United States (Alaska)', 'Americas & Oceania', 'arctic_americas', 'lazaridis2014'],
  'Athabaskan': [63.5, -148.0, 'Canada / USA', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Chipewyan': [59.5, -108.0, 'Canada', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Cree': [53.5, -98.0, 'Canada', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Ojibwe': [48.5, -89.5, 'Canada / USA', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Algonquin': [46.5, -76.5, 'Canada', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Tlingit': [58.3, -134.4, 'United States (Alaska)', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Tsimshian': [54.3, -130.0, 'Canada', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Sioux': [44.0, -101.0, 'United States', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Navajo': [36.1, -109.5, 'United States', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Choctaw': [32.8, -89.1, 'United States', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Pima': [28.4, -108.9, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'bergstrom2020'],
  'Huichol': [22.0, -104.2, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Nahua': [19.2, -98.6, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Totonac': [20.4, -97.3, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Mixtec': [17.3, -97.7, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'mallick2016'],
  'Zapotec': [17.0, -96.7, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'mallick2016'],
  'Mixe': [17.1, -96.0, 'Mexico', 'Americas & Oceania', 'indigenous_americas', 'mallick2016'],
  'Maya': [19.8, -89.5, 'Mexico / Guatemala', 'Americas & Oceania', 'indigenous_americas', 'bergstrom2020'],
  'Amerindian': [15.0, -88.0, 'Americas', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Piapoco': [4.0, -68.5, 'Colombia', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Yukpa': [10.0, -72.8, 'Venezuela / Colombia', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Quechua': [-13.5, -72.0, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'mallick2016'],
  'Aymara': [-16.5, -68.2, 'Bolivia / Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Uros': [-15.8, -69.9, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Ashaninka': [-11.0, -74.5, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Cashibo': [-8.8, -75.3, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Huambisa': [-4.2, -77.7, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Shipibo': [-8.4, -74.6, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Yanesha': [-10.5, -75.2, 'Peru', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Karitiana': [-9.3, -64.1, 'Brazil', 'Americas & Oceania', 'indigenous_americas', 'bergstrom2020'],
  'Surui': [-10.9, -61.1, 'Brazil', 'Americas & Oceania', 'indigenous_americas', 'bergstrom2020'],
  'Chane': [-22.5, -63.8, 'Argentina', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Colla': [-23.5, -65.5, 'Argentina', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Cachi': [-25.1, -66.2, 'Argentina', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Wichi': [-23.2, -62.5, 'Argentina', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Mapuche': [-38.7, -72.6, 'Chile', 'Americas & Oceania', 'indigenous_americas', 'lazaridis2014'],
  'Mexican': [20.5, -101.0, 'Mexico', 'Americas & Oceania', 'latam_admixed', 'byrska2022'],
  'Peruvian': [-12.0, -77.0, 'Peru', 'Americas & Oceania', 'latam_admixed', 'byrska2022'],
  'Bolivian': [-16.5, -65.5, 'Bolivia', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Colombian': [4.6, -74.1, 'Colombia', 'Americas & Oceania', 'latam_admixed', 'byrska2022'],
  'Venezuelan': [10.0, -66.9, 'Venezuela', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Chilean': [-33.4, -70.6, 'Chile', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Argentine': [-34.6, -58.4, 'Argentina', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Uruguayan': [-34.9, -56.2, 'Uruguay', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Paraguayan': [-25.3, -57.6, 'Paraguay', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Brazilian': [-15.8, -47.9, 'Brazil', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Cuban': [23.1, -82.4, 'Cuba', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Puerto': [18.2, -66.5, 'Puerto Rico', 'Americas & Oceania', 'latam_admixed', 'byrska2022'],
  'Salvadoran': [13.7, -89.2, 'El Salvador', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Nicaraguan': [12.1, -86.3, 'Nicaragua', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Surinamese': [5.8, -55.2, 'Suriname', 'Americas & Oceania', 'latam_admixed', 'lazaridis2014'],
  'Anglo-American': [39.0, -95.0, 'United States', 'Germanic & NW Europe', 'north_europe', 'byrska2022'],
  'Anglo-Canadian': [45.4, -75.7, 'Canada', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Anglo-Australian': [-33.9, 151.2, 'Australia', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Anglo-New': [-41.3, 174.8, 'New Zealand', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Canadian': [45.4, -75.7, 'Canada', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'French-Canadian': [46.8, -71.2, 'Canada (Quebec)', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'French-American': [30.2, -92.0, 'United States (Louisiana)', 'Western Europe', 'north_europe', 'lazaridis2014'],
  'Irish-Canadian': [44.6, -63.6, 'Canada', 'British & Irish', 'north_europe', 'lazaridis2014'],
  'Afrikaner': [-26.2, 28.0, 'South Africa', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Euro-Brazilian': [-25.4, -49.3, 'Brazil', 'Iberia', 'west_south_europe', 'lazaridis2014'],
  'Euro-Argentine': [-34.6, -58.4, 'Argentina', 'Italy', 'west_south_europe', 'lazaridis2014'],
  'Luso-Brazilian': [-22.9, -43.2, 'Brazil', 'Iberia', 'west_south_europe', 'lazaridis2014'],
  'Italo-Brazilian': [-23.5, -46.6, 'Brazil', 'Italy', 'west_south_europe', 'lazaridis2014'],
  'German-Brazilian': [-29.7, -51.1, 'Brazil', 'Germanic & NW Europe', 'north_europe', 'lazaridis2014'],
  'Japanese-Brazilian': [-23.5, -46.6, 'Brazil', 'East Asia', 'east_asia_core', 'lazaridis2014'],
  'African': [33.7, -84.4, 'United States', 'Sub-Saharan Africa', 'afro_diaspora', 'byrska2022'],
  'Afro-Barbadian': [13.2, -59.5, 'Barbados', 'Sub-Saharan Africa', 'afro_diaspora', 'byrska2022'],
  'Afro-Brazilian': [-12.9, -38.5, 'Brazil', 'Sub-Saharan Africa', 'afro_diaspora', 'lazaridis2014'],
  'Afro-Haitian': [18.5, -72.3, 'Haiti', 'Sub-Saharan Africa', 'afro_diaspora', 'lazaridis2014'],
  'Afro-Jamaican': [18.1, -77.3, 'Jamaica', 'Sub-Saharan Africa', 'afro_diaspora', 'lazaridis2014'],
  'Afro-Puerto': [18.2, -66.5, 'Puerto Rico', 'Sub-Saharan Africa', 'afro_diaspora', 'lazaridis2014'],
  'Afro-Emirati': [24.5, 54.4, 'UAE', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Afro-Kuwaiti': [29.3, 47.9, 'Kuwait', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Afro-Mehri': [16.5, 52.0, 'Yemen / Oman', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Afro-Omani': [22.6, 58.0, 'Oman', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Afro-Saudi': [21.5, 39.2, 'Saudi Arabia', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Afro-Yemeni': [14.5, 43.3, 'Yemen', 'Levant & Arabia', 'afro_arabia', 'lazaridis2014'],
  'Coloured': [-33.9, 18.5, 'South Africa', 'Sub-Saharan Africa', 'sa_coloured', 'lazaridis2014'],
  'Baster': [-23.3, 17.1, 'Namibia', 'Sub-Saharan Africa', 'sa_coloured', 'lazaridis2014'],
  'Reunionese': [-21.1, 55.5, 'Reunion', 'Sub-Saharan Africa', 'malagasy_mixed', 'lazaridis2014'],
  'Indo-Trinidadian': [10.5, -61.3, 'Trinidad and Tobago', 'South Asia', 'south_asia_core', 'lazaridis2014'],
  'South_African': [-29.0, 25.0, 'South Africa', 'Sub-Saharan Africa', 'bantu_east_south', 'lazaridis2014'],
  'South_Sudanese': [6.87, 31.31, 'South Sudan', 'Sub-Saharan Africa', 'east_africa_nilotic', 'lazaridis2014'],
};

const SORTED_MODERN_PREFIXES = Object.keys(MODERN_PREFIX_GEO).sort((a, b) => b.length - a.length);

const COMPILED_SUBREGIONS = Object.entries(SUBREGION_GEO)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([kw, coords]) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return {
      kw,
      coords,
      owners: SUBREGION_OWNERS[kw] ?? null,
      re: new RegExp(`(?:^|[_'\\-\\s])${escaped}(?:$|[_'\\-\\s])`, 'i'),
    };
  });

// ============================================================================
// 2. Quality, Dedup, and Strict Single-Epoch Classification
// ============================================================================

const QUALITY_REJECT_RE = new RegExp(
  [
    'low_res',
    'contaminated',
    'questionable',
    'uncertain',
    'idiosyncratic',
    '(?:^|[_(\\s])o\\d*(?:$|[_\\)\\s])',
    'outlier',
    'mixed_profile',
    'relative',
    'simulated',
    'unknown',
    'unprovenanced',
    '(?:^|[_(\\s])dup\\d*(?:$|[_\\)\\s])',
    '(?:^|[_(\\s])(?:brother|sister|son|daughter|mother|father|child)(?:$|[_\\)\\s])',
  ].join('|'),
  'i',
);

const CROSS_EPOCH_SPAN_RE = new RegExp(
  [
    '(?:^|_)LBIA(?:$|_)',
    'Early-Late_Medieval',
    'LBA-EIA', 'LBA-IA', 'LBA-LIA', 'BA-IA', 'MLBA-EIA', 'MBA-IA', 'MBA-EIA', 'EBA-IA',
    'BA-Roman', 'LBA-Roman', 'BA-Medieval', 'LBA-Medieval',
    'IA-Medieval', 'IA-Early_Medieval', 'IA-High_Medieval', 'IA-Late_Antiquity',
    'LIA-Late_Antiquity', 'LIA-Early_Medieval', 'MIA-Early_Medieval', 'EIA-Medieval',
    'IA-Byzantine', 'IA-Migration',
    'Roman-Medieval', 'Roman_Empire-Late_Antiquity', 'Roman_Empire-Early_Medieval',
    'Roman_Empire-Byzantine', 'Roman-Lombard', 'Roman-Visigoth', 'Roman_Republic-Late_Antiquity',
    'Hellenistic-Late_Antiquity', 'Hellenistic-Byzantine', 'Imperial-Medieval',
    'EMA-MA', 'Late_Medieval-Early_Modern', 'High_Medieval-Early_Modern',
    'Medieval-Early_Modern', 'Medieval-Modern', 'Early-Late_Modern', 'Early_Medieval-Modern',
    'MN-LN', 'EN-LN', 'EN-MN', 'N-CA', 'N-EBA', 'N-BA', 'MN-CA', 'MN-EBA',
    'Mesolithic-Neolithic', 'Yangshao-Longshan', 'Late_Antiquity-High_Medieval',
    'Late_Antiquity-Late_Medieval', 'Avar-Conqueror', 'Han-Tang', 'Zhou-Han', 'Shang-Zhou',
    'Tang-Ming', 'Yuan-Ming', 'Song-Ming', 'Sui-Tang', 'Ming-Qing', 'Migration-Medieval',
    'Lombard-Carolingian', 'Merovingian-Carolingian', 'Merovingian-Holy',
    'Visigoth-Ummayad', 'Visigoth-Umayyad',
  ].join('|'),
  'i',
);

const EARLY_MODERN_REJECT_RE = new RegExp(
  [
    'Early_Modern', 'Late_Modern', 'Colonial', 'Post-Medieval', 'Post_Medieval',
    '19th_Century', '18th_Century', '17th_Century', '16th_Century', 'Modern_Era',
    'Ottoman', 'Qing_Dynasty', 'Ming_Dynasty', 'Edo_Period', 'Precolonial',
  ].join('|'),
  'i',
);

const PRE_COPPER_REJECT_RE = new RegExp(
  [
    '(?:^|_)(?:UP|EUP|LUP|EP|MP|Paleolithic|Mesolithic|Epipaleolithic|EN|MN|PPN|PPNA|PPNB|PPNC|HG|WHG|EHG|SHG|CHG|ANE|N|Natufian|Early_Pastoral_N|Pastoral_N|LSA_Oakhurst|LSA_Wilton|Toalean|Ancient_Beringian|Paleo-Eskimo|Paleo-Aleut|Neo-Aleut|Middle_Dorset|Early_Dorset|Late_Dorset|LBK|Cardial|Starcevo|Karanovo|Vinca|Lengyel|Sopot|Tisza|Cishan|Peiligang|Xinglongwa|Daxi|Hemudu|Boisman|Jomon|Early_Holocene|Mid_Holocene)(?:$|_)',
  ].join('|'),
  'i',
);

function stripProfileTags(rawKey) {
  let s = rawKey.replace(/_\(n=\d+\)/gi, '');
  s = s.replace(/_\([^)]*(?:Profile|low_res|contaminated)[^)]*\)/gi, '');
  return s;
}

function normalizeName(rawKey) {
  return rawKey
    .replace(/_\(n=\d+\)/gi, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parseN(rawKey) {
  const m = rawKey.match(/_\(n=(\d+)\)/i);
  if (!m) return 1;
  const val = Number.parseInt(m[1], 10);
  return Number.isFinite(val) && val >= 1 ? val : 1;
}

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

function parseG25File(filePath) {
  const text = readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/);
  const rows = [];
  let badFormat = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(',');
    if (parts.length !== 26) {
      badFormat += 1;
      continue;
    }
    const rawKey = parts[0].trim();
    const coords = new Array(25);
    let ok = rawKey.length > 0;
    for (let i = 0; i < 25 && ok; i++) {
      const val = Number(parts[i + 1]);
      if (!Number.isFinite(val)) ok = false;
      else coords[i] = Number(val.toFixed(6));
    }
    if (!ok) {
      badFormat += 1;
      continue;
    }
    rows.push({ rawKey, coords });
  }
  return { rows, badFormat };
}

/**
 * Strictly classify an ancient row into EXACTLY ONE of the 4 ancient epochs, or null.
 * Strips genetic-profile parentheticals first so `(Anatolian_BA_Profile)` never causes false epoch bleed.
 */
function classifyAncientEpoch(rawKey, geoArea) {
  const chrono = stripProfileTags(rawKey);
  if (CROSS_EPOCH_SPAN_RE.test(chrono)) return null;
  if (EARLY_MODERN_REJECT_RE.test(chrono)) return null;

  // Reject Archaic in Americas (Mid-Holocene), allow Archaic in Mediterranean (Archaic Greek/Anatolian)
  const isMedArea = geoArea === 'aegean' || geoArea === 'anatolia' || geoArea === 'italy' || geoArea === 'levant_arabia';
  if (/(?:^|_)Archaic(?:$|_)/i.test(chrono) && !isMedArea) return null;

  // Allow MN Funnelbeaker TRB (3500-2900 BCE) just like core v1.4.0, reject other EN/MN/N/Mesolithic/UP
  const isTrb = /Funnelbeaker|\(TRB\)|_TRB(?:$|_)/i.test(chrono);
  if (!isTrb && PRE_COPPER_REJECT_RE.test(chrono)) return null;

  // Explicit calendar date rule (_260_CE, _480_BCE, _1000-1470_CE) takes precedence over broad period words
  const calMatch = chrono.match(/(?:^|_)(\d{3,4})(?:-(\d{3,4}))?_(BCE|CE)(?:$|_)/i);
  if (calMatch) {
    const y1 = Number.parseInt(calMatch[1], 10);
    const y2 = calMatch[2] ? Number.parseInt(calMatch[2], 10) : y1;
    const era = calMatch[3].toUpperCase();
    const mapYear = yr => {
      if (era === 'BCE') {
        if (yr >= 1200 && yr <= 3600) return 'copper_bronze';
        if (yr >= 1 && yr <= 800) return 'iron_age';
        return null;
      }
      if (yr >= 1 && yr <= 300) return 'iron_age';
      if (yr >= 301 && yr <= 750) return 'migration';
      if (yr >= 751 && yr <= 1475) return 'medieval';
      return null;
    };
    const e1 = mapYear(y1);
    const e2 = mapYear(y2);
    return e1 && e1 === e2 ? e1 : null;
  }

  // Explicit BP date rule (used across Americas, Africa, Oceania, Siberia)
  const bpMatch = chrono.match(/(?:^|_)(\d{3,5})BP(?:$|_)/i);
  if (bpMatch && !/(?:Medieval|Late_Antiquity|Roman|IA|BA|EBA|MBA|LBA|CA)/i.test(chrono)) {
    const bp = Number.parseInt(bpMatch[1], 10);
    if (bp >= 3150 && bp <= 5550) return 'copper_bronze';
    if (!EUROPEAN_AREAS.has(geoArea) && bp >= 2751 && bp < 3150) return 'copper_bronze';
    if (bp >= 1650 && bp <= 2750) return 'iron_age';
    if (bp >= 1200 && bp < 1650) return 'migration';
    if (bp >= 500 && bp < 1200) return 'medieval';
    return null;
  }

  // Test each epoch cleanly. Migration-era Early Medieval cultures are explicitly excluded from Medieval.
  const isMigrationCulture =
    /(?:Late_Antiquity|Migration_Period|Avar|Gepid|Ostrogoth|Visigoth|Lombard|Langobard|Anglo-Saxon|Merovingian|Alemannic|Alemanni|Bavarian|Bajuwar|Thuringian|Frankish|Frisian|Hun|Hunnic|Alan|Sub-Roman|Pict|Sasanian|Sassanid|Chosroid|Rouran|Xianbei|Gokturk|Turkic_Period|Sixteen_Kingdoms|Northern_Wei|Wei_Dynasty|Jin-Southern_Dynasties|Sui_Dynasty|Northern_and_Southern|Hephthalite|Kushan|Three_Kingdoms|Kofun|Early_Medieval_Turk\b|Early_Medieval_\(Byzantine\)|Early_Medieval_Saxon)/i.test(
      chrono,
    );
  const isExplicitLaterMedieval =
    /(?:High_Medieval|Late_Medieval|Early-High_Medieval|High-Late_Medieval|Viking_Age|Viking|Carolingian|Holy_Roman_Empire|Conqueror_Period|Arpadian|Magyar|Crusader|Kievan_Rus|Rus'|Golden_Horde|Umayyad|Abbasid|Almohad|Almoravid|Nasrid|Southern[_-]Tang|Tang_Dynasty|Song_Dynasty|Liao_Dynasty|Jin_Dynasty|Yuan_Dynasty|Uygur|Karluk|Kimak|Zubu|Khitan|Mongol_Empire|Goryeo|Koryo|Heian|Kamakura|Inca|Aztec|Chimu|Chanka|Wari|Ghaznavid|Khwarazmian|Ilkhanate|Seljuk|Fatimid|Ayyubid|Mamluk|Latte_|Classic_Maya|Chaco_Anasazi|(?:^|_)(?:LIP|LH)(?:$|_)|Postclassic|Mississippian|Thule|Early_Slav|Elbe_Slav|Niemcza|Pohansko|Sint-Truiden)/i.test(
      chrono,
    ) ||
    ((geoArea === 'americas_carib' || geoArea === 'south_america') && /(?:^|_)Ceramic(?:$|_)/i.test(chrono));

  // If a label combines a Migration tag AND a High/Late Medieval tag, reject as cross-epoch span!
  if (isMigrationCulture && isExplicitLaterMedieval) return null;

  const isCopperBronze =
    /(?:^|_)(?:CA|EBA|MBA|LBA|MLBA|EMBA|IBA|BA|CA-EBA|EBA-MBA|MBA-LBA|LN-EBA|LN-CA|LN|FN|Late_Neolithic|Final_Neolithic|Chalcolithic|Eneolithic|Copper_Age|Bronze_Age)(?:$|_)|Early_Dynastic-Old_Kingdom|Unai_|Bell_Beaker|Corded_Ware|Yamnaya|Afanasievo|Sintashta|Andronovo|Fedorovo|Alakul|Petrovka|Catacomb|Srubnaya|Poltavka|Potapovka|Abashevo|Unetice|Funnelbeaker|\(TRB\)|Globular_Amphora|Single_Grave|Battle_Axe|Minoan|Mycenaean|Cycladic|Nuragic|El_Argar|Argaric|Urnfield|Knoviz|Trzciniec|Tumulus|Vatya|Maros|Fuzesabony|Otomani|Baden|Vucedol|Cernavoda|Usatovo|Trypillia|Cucuteni|Kura-Araxes|Maykop|Karasuk|Okunevo|Chemurchek|Seima-Turbino|Longshan|Qijia|Erlitou|Shang_Dynasty|Xiajiadian|BMAC|Sapalli|Gonur|Bustan|Shahr-i-Sokhta|Botai|Glazkovo|Cetina|Trialeti/i.test(
      chrono,
    );

  const isIronAge =
    /(?:^|_)(?:IA|EIA|MIA|LIA|IA1|IA2|IAI|IAII|Iron_Age|EIA-MIA|MIA-LIA|LIA-Roman_Empire)(?:$|_)|Late_Period|Roman_Republic|(?<!Holy_)Roman_Empire|Republic-Empire|Classical|Hellenistic|Achaemenid|Seleucid|Parthian|Arsacid|Orontid|Pharnavazid|Urartian|Punic|Phoenician|Etruscan|Hallstatt|La_Tene|Wielbark|Przeworsk|Jastorf|Scythian|Sarmatian|Cimmerian|Saka|Tasmola|Pazyryk|Tagar|Sargat|Wusun|Kangju|Xiongnu|Slab_Grave|Chandman|Han_Dynasty|Qin_Dynasty|Zhou_Dynasty|Warring_States|Spring_and_Autumn|Yayoi|Paracas|Nazca|Moche|Chavin|Zapotec|Teotihuacan|Philistine|Lchashen-Metsamor|(?:^|_)Archaic(?:$|_)/i.test(
      chrono,
    ) ||
    (geoArea === 'south_asia' && /(?:^|_)HP(?:$|_)/.test(chrono));

  const isMigration =
    isMigrationCulture ||
    /(?:^|_)MH(?:$|_)|Tiwanaku/i.test(chrono);

  const isMedieval =
    isExplicitLaterMedieval ||
    (!isMigrationCulture && /(?:^|_)(?:Early_Medieval|Medieval)(?:$|_)/i.test(chrono));

  // Special disambiguations that are genuinely single-epoch:
  // 1. Late_Antiquity_Sarmatian -> Migration (300-500 CE)
  // 2. Lchashen-Metsamor with MBA/LBA -> Copper/Bronze; with EIA -> Iron Age
  let cb = isCopperBronze;
  let ia = isIronAge;
  let mig = isMigration;
  let med = isMedieval;

  if (/Lchashen-Metsamor/i.test(chrono)) {
    if (/(?:^|_)(?:MBA|LBA|MLBA|BA)(?:$|_)/i.test(chrono)) ia = false;
    else if (/(?:^|_)(?:EIA|IA|LIA)(?:$|_)/i.test(chrono)) cb = false;
  }
  if (/Late_Antiquity/i.test(chrono) && /Sarmatian|Roman|Chosroid|Arsacid/i.test(chrono)) {
    ia = false;
  }
  if (/Lusatian/i.test(chrono)) {
    if (/(?:^|_)(?:EIA|IA|Hallstatt)(?:$|_)/i.test(chrono)) cb = false;
    else if (/(?:^|_)(?:LBA|BA|Urnfield)(?:$|_)/i.test(chrono)) ia = false;
  }
  if (/^Greece_|^Italy_|^Turkey_/i.test(chrono) && /(?:^|_)Archaic(?:$|_)/i.test(chrono)) {
    cb = false;
  }

  const hits = [];
  if (cb) hits.push('copper_bronze');
  if (ia) hits.push('iron_age');
  if (mig) hits.push('migration');
  if (med) hits.push('medieval');

  // Strict single-epoch invariant: if 0 or >1 epochs match, reject!
  return hits.length === 1 ? hits[0] : null;
}

// ============================================================================
// 3. Geocoding + Natural Earth Land-Mask Verification + Micro-Spiral De-stacking
// ============================================================================

function isOnOrNearLand(lon, lat, country, rawKey = '') {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return false;
  if (VERIFIED_ISLAND_COUNTRIES.has(country) || VERIFIED_ISLAND_SUBREGIONS_RE.test(country) || VERIFIED_ISLAND_SUBREGIONS_RE.test(rawKey)) {
    return true;
  }
  if (isPointOnLand(lon, lat, WORLD_POLYS) || isPointOnLand(lon, lat, EUROPE_POLYS)) return true;
  // Check immediate coastal tolerance (0.45 deg) for coastal towns along simplified 1:50m coastlines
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

function findSubregionCoords(rawRemainder, country, prefix) {
  // Strip ALL parentheticals before scanning so (Levantine_Profile) / (Corsican_Profile) never override location
  const cleaned = rawRemainder.replace(/\([^)]*\)/g, ' ');
  for (let i = 0; i < COMPILED_SUBREGIONS.length; i++) {
    const entry = COMPILED_SUBREGIONS[i];
    if (!entry.re.test(cleaned)) continue;
    if (entry.owners) {
      const ownerMatch = entry.owners.some(
        ow =>
          country === ow ||
          prefix === ow ||
          (ow !== 'Russia' && country.startsWith(`${ow} (`)),
      );
      if (!ownerMatch) continue;
    }
    return entry.coords;
  }
  return null;
}

function geocodeAncient(rawKey) {
  let matchedPrefix = null;
  for (const pref of SORTED_ANCIENT_PREFIXES) {
    if (rawKey === pref || rawKey.startsWith(`${pref}_`)) {
      matchedPrefix = pref;
      break;
    }
  }
  if (!matchedPrefix) return null;
  const [baseLat, baseLon, country, geoArea] = ANCIENT_PREFIX_GEO[matchedPrefix];
  const sub = findSubregionCoords(rawKey.slice(matchedPrefix.length), country, matchedPrefix);
  let lat = baseLat;
  let lon = baseLon;
  const maxOverrideDeg = isVastCountry(country) ? 25 : 12;
  if (sub && Math.hypot(sub[0] - baseLat, sub[1] - baseLon) <= maxOverrideDeg) {
    lat = sub[0];
    lon = sub[1];
  }
  if (!isOnOrNearLand(lon, lat, country, rawKey)) return null;
  return { lat, lon, country, geoArea };
}

const MODERN_PREFIX_CLOSED_SUBGROUP = {
  // Germanic
  'Danish': 'North Germanic (Scandinavian)', 'Swedish': 'North Germanic (Scandinavian)',
  'Norwegian': 'North Germanic (Scandinavian)', 'Icelandic': 'North Germanic (Scandinavian)',
  'Dutch': 'Northwest Germanic (North Sea)', 'English': 'Northwest Germanic (North Sea)',
  'Anglo-American': 'Northwest Germanic (North Sea)', 'Anglo-Canadian': 'Northwest Germanic (North Sea)',
  'Anglo-Australian': 'Northwest Germanic (North Sea)', 'Anglo-New': 'Northwest Germanic (North Sea)',
  'Canadian': 'Northwest Germanic (North Sea)', 'Afrikaner': 'Northwest Germanic (North Sea)',
  'Bavarian': 'Continental West Germanic (Central & Alpine)', 'Alsatian': 'Continental West Germanic (Central & Alpine)',
  'Luxembourger': 'Continental West Germanic (Central & Alpine)', 'Liechtensteiner': 'Continental West Germanic (Central & Alpine)',
  'Austrian': 'Continental West Germanic (Central & Alpine)', 'German-Brazilian': 'Continental West Germanic (Central & Alpine)',
  // Celtic & Insular
  'Irish': 'Gaelic (Irish & Scottish)', 'Scottish': 'Gaelic (Irish & Scottish)', 'Irish-Canadian': 'Gaelic (Irish & Scottish)',
  'Welsh': 'Brittonic (Welsh, Cornish & Breton)', 'Cornish': 'Brittonic (Welsh, Cornish & Breton)', 'Breton': 'Brittonic (Welsh, Cornish & Breton)',
  // Romance
  'French-Canadian': 'Gallo-Romance (French & Walloon)', 'French-American': 'Gallo-Romance (French & Walloon)',
  'Spanish': 'Ibero-Romance & Basque', 'Basque': 'Ibero-Romance & Basque', 'Andorran': 'Ibero-Romance & Basque',
  'Gibraltarian': 'Ibero-Romance & Basque', 'Portuguese': 'Ibero-Romance & Basque',
  'Euro-Brazilian': 'Ibero-Romance & Basque', 'Luso-Brazilian': 'Ibero-Romance & Basque',
  'Italian': 'Italo-Romance & Sardinian', 'Sammarinese': 'Italo-Romance & Sardinian', 'Maltese': 'Italo-Romance & Sardinian',
  'Corsican': 'Italo-Romance & Sardinian', 'Euro-Argentine': 'Italo-Romance & Sardinian', 'Italo-Brazilian': 'Italo-Romance & Sardinian',
  // Slavic
  'Polish': 'West Slavic', 'Czech': 'West Slavic', 'Slovak': 'West Slavic', 'Sorb': 'West Slavic', 'Slovincian': 'West Slavic',
  'Ukrainian': 'East Slavic', 'Rusyn': 'East Slavic', 'Belarusian': 'East Slavic', 'Russian': 'East Slavic', 'Kuban': 'East Slavic',
  'Slovene': 'South Slavic', 'Croat': 'South Slavic', 'Bosniak': 'South Slavic', 'Serb': 'South Slavic',
  'Montenegrin': 'South Slavic', 'Macedonian': 'South Slavic', 'Bulgarian': 'South Slavic', 'Pomak': 'South Slavic',
  // Baltic
  'Lithuanian': 'Baltic (Lithuanian & Latvian)', 'Latvian': 'Baltic (Lithuanian & Latvian)',
  // Finno-Ugric & Uralic
  'Finnish': 'Baltic-Finnic & Saami', 'Saami': 'Baltic-Finnic & Saami', 'Karelian': 'Baltic-Finnic & Saami',
  'Veps': 'Baltic-Finnic & Saami', 'Ingrian': 'Baltic-Finnic & Saami', 'Votian': 'Baltic-Finnic & Saami', 'Estonian': 'Baltic-Finnic & Saami',
  'Hungarian': 'Hungarian & Volga-Uralic', 'Mordvin': 'Hungarian & Volga-Uralic', 'Mari': 'Hungarian & Volga-Uralic',
  'Udmurt': 'Hungarian & Volga-Uralic', 'Besermyan': 'Hungarian & Volga-Uralic', 'Komi': 'Hungarian & Volga-Uralic', 'Chuvash': 'Hungarian & Volga-Uralic',
  // Hellenic & Paleo-Balkan
  'Albanian': 'Albanian & Eastern Romance', 'Romanian': 'Albanian & Eastern Romance', 'Moldovan': 'Albanian & Eastern Romance',
  'Aromanian': 'Albanian & Eastern Romance', 'Vlach': 'Albanian & Eastern Romance', 'Gagauz': 'Albanian & Eastern Romance', 'Roma': 'Albanian & Eastern Romance',
  // MENA
  'Turkish': 'Anatolian Turkish', 'Abdal': 'Anatolian Turkish', 'Cypriot': 'Hellenic (Greek & Aegean)',
  'Armenian': 'South Caucasian (Kartvelian & Armenian)', 'Georgian': 'South Caucasian (Kartvelian & Armenian)',
  'Mingrelian': 'South Caucasian (Kartvelian & Armenian)', 'Laz': 'South Caucasian (Kartvelian & Armenian)',
  'Svan': 'South Caucasian (Kartvelian & Armenian)', 'Abkhazian': 'South Caucasian (Kartvelian & Armenian)',
  'Udi': 'South Caucasian (Kartvelian & Armenian)', 'Azeri': 'South Caucasian (Kartvelian & Armenian)',
  'Karapapakh': 'South Caucasian (Kartvelian & Armenian)', 'Talysh': 'South Caucasian (Kartvelian & Armenian)',
  'Tat': 'South Caucasian (Kartvelian & Armenian)',
  'Abazin': 'North Caucasian', 'Circassian': 'North Caucasian', 'Karachay': 'North Caucasian', 'Balkar': 'North Caucasian',
  'Ossetian': 'North Caucasian', 'Chechen': 'North Caucasian', 'Ingush': 'North Caucasian', 'Avar': 'North Caucasian',
  'Dargin': 'North Caucasian', 'Lezgin': 'North Caucasian', 'Lak': 'North Caucasian', 'Kumyk': 'North Caucasian',
  'Tabasaran': 'North Caucasian', 'Kaitag': 'North Caucasian', 'Kubachi': 'North Caucasian', 'Andi': 'North Caucasian',
  'Akhvakh': 'North Caucasian', 'Bagvalal': 'North Caucasian', 'Botlikh': 'North Caucasian', 'Chamalal': 'North Caucasian',
  'Godoberi': 'North Caucasian', 'Karata': 'North Caucasian', 'Tindi': 'North Caucasian', 'Tsez': 'North Caucasian',
  'Bezhta': 'North Caucasian', 'Hunzib': 'North Caucasian', 'Hinukh': 'North Caucasian', 'Tsakhur': 'North Caucasian',
  'Mountain': 'North Caucasian',
  'Hatayan': 'Levantine', 'Alawite': 'Levantine', 'Druze': 'Levantine',
  'Lebanese': 'Levantine', 'Syrian': 'Levantine', 'Palestinian': 'Levantine',
  'Jordanian': 'Levantine', 'Samaritan': 'Levantine', 'Ashkenazi': 'Jewish Diaspora',
  'Sephardic': 'Jewish Diaspora', 'Italki': 'Jewish Diaspora', 'Romaniote': 'Jewish Diaspora',
  'Karaite': 'Jewish Diaspora', 'Sabbatean': 'Jewish Diaspora',
  'Iraqi': 'Mesopotamian & Assyrian', 'Assyrian': 'Mesopotamian & Assyrian', 'Mandaean': 'Mesopotamian & Assyrian',
  'Mhallami': 'Mesopotamian & Assyrian', 'Mardini': 'Mesopotamian & Assyrian', 'Siirti': 'Mesopotamian & Assyrian', 'Bitlisi': 'Mesopotamian & Assyrian',
  'Bedouin': 'Arabian Peninsula', 'Saudi': 'Arabian Peninsula', 'Yemeni': 'Arabian Peninsula', 'Yemenite': 'Arabian Peninsula',
  'Omani': 'Arabian Peninsula', 'Emirati': 'Arabian Peninsula', 'Kuwaiti': 'Arabian Peninsula', 'Qatari': 'Arabian Peninsula',
  'Ajam': 'Arabian Peninsula', 'Afro-Emirati': 'Arabian Peninsula', 'Afro-Kuwaiti': 'Arabian Peninsula',
  'Afro-Mehri': 'Arabian Peninsula', 'Afro-Omani': 'Arabian Peninsula', 'Afro-Saudi': 'Arabian Peninsula', 'Afro-Yemeni': 'Arabian Peninsula',
  'Gilak': 'Western Iranic & Kurdish', 'Mazandarani': 'Western Iranic & Kurdish', 'Kurdish': 'Western Iranic & Kurdish',
  'Yazidi': 'Western Iranic & Kurdish', 'Yarsani': 'Western Iranic & Kurdish', 'Lur': 'Western Iranic & Kurdish',
  'Persian': 'Western Iranic & Kurdish', 'Iranian': 'Western Iranic & Kurdish', 'Qashqai': 'Western Iranic & Kurdish',
  'Khorasani': 'Western Iranic & Kurdish', 'Qizilbash': 'Western Iranic & Kurdish', 'Parsi': 'Western Iranic & Kurdish',
  'Tajik': 'Eastern Iranic & Pamir', 'Pamiri': 'Eastern Iranic & Pamir', 'Yaghnobi': 'Eastern Iranic & Pamir',
  'Wakhi': 'Eastern Iranic & Pamir', 'Bukharian': 'Eastern Iranic & Pamir',
  'Egyptian': 'Egyptian & Coptic',
  'Moroccan': 'Maghrebi & Amazigh (Berber)', 'Algerian': 'Maghrebi & Amazigh (Berber)', 'Tunisian': 'Maghrebi & Amazigh (Berber)',
  'Libyan': 'Maghrebi & Amazigh (Berber)', 'Berber': 'Maghrebi & Amazigh (Berber)', 'Saharawi': 'Maghrebi & Amazigh (Berber)',
  'Mauritanian': 'Maghrebi & Amazigh (Berber)', 'Hartani': 'Maghrebi & Amazigh (Berber)',
  'Hartani/Gnawa': 'Maghrebi & Amazigh (Berber)', 'Shwashin': 'Maghrebi & Amazigh (Berber)', 'Toubou': 'Maghrebi & Amazigh (Berber)',
  // South Asia
  'Pashtun': 'Northwest Indo-Aryan & Dardic', 'Nuristani': 'Northwest Indo-Aryan & Dardic', 'Pashayi': 'Northwest Indo-Aryan & Dardic',
  'Ormur': 'Northwest Indo-Aryan & Dardic', 'Kalash': 'Northwest Indo-Aryan & Dardic', 'Kho': 'Northwest Indo-Aryan & Dardic',
  'Burusho': 'Northwest Indo-Aryan & Dardic', 'Kohistani': 'Northwest Indo-Aryan & Dardic', 'Torwali': 'Northwest Indo-Aryan & Dardic',
  'Gawri': 'Northwest Indo-Aryan & Dardic', 'Tanoli': 'Northwest Indo-Aryan & Dardic', 'Balti': 'Northwest Indo-Aryan & Dardic',
  'Brokpa': 'Northwest Indo-Aryan & Dardic', 'Balochi': 'Northwest Indo-Aryan & Dardic', 'Brahui': 'Northwest Indo-Aryan & Dardic',
  'Makrani': 'Northwest Indo-Aryan & Dardic', 'Khetran': 'Northwest Indo-Aryan & Dardic', 'Punjabi': 'Northwest Indo-Aryan & Dardic',
  'Saraiki': 'Northwest Indo-Aryan & Dardic', 'Sindhi': 'Northwest Indo-Aryan & Dardic', 'Kashmiri': 'Northwest Indo-Aryan & Dardic',
  'Dogra': 'Northwest Indo-Aryan & Dardic', 'Himachali': 'Northwest Indo-Aryan & Dardic', 'Pahari': 'Northwest Indo-Aryan & Dardic',
  'Garhwali': 'Northwest Indo-Aryan & Dardic', 'Kumaoni': 'Northwest Indo-Aryan & Dardic', 'Khas': 'Northwest Indo-Aryan & Dardic',
  'Ror': 'Northwest Indo-Aryan & Dardic', 'Haryanvi': 'Northwest Indo-Aryan & Dardic', 'Gujar': 'Northwest Indo-Aryan & Dardic',
  'Rajasthani': 'Northwest Indo-Aryan & Dardic', 'Gujarati': 'Northwest Indo-Aryan & Dardic', 'Kutchi': 'Northwest Indo-Aryan & Dardic',
  'Khoja': 'Northwest Indo-Aryan & Dardic',
  'Kauravi': 'Gangetic & Eastern Indo-Aryan', 'Hindustani': 'Gangetic & Eastern Indo-Aryan', 'Braj': 'Gangetic & Eastern Indo-Aryan',
  'Kannauji': 'Gangetic & Eastern Indo-Aryan', 'Awadhi': 'Gangetic & Eastern Indo-Aryan', 'Bundeli': 'Gangetic & Eastern Indo-Aryan',
  'Bundeli/Bagheli': 'Gangetic & Eastern Indo-Aryan', 'Bagheli': 'Gangetic & Eastern Indo-Aryan', 'Bhojpuri': 'Gangetic & Eastern Indo-Aryan',
  'Bihari': 'Gangetic & Eastern Indo-Aryan', 'Madhesi': 'Gangetic & Eastern Indo-Aryan', 'Tharu': 'Gangetic & Eastern Indo-Aryan',
  'Bengali': 'Gangetic & Eastern Indo-Aryan', 'Rajbanshi': 'Gangetic & Eastern Indo-Aryan', 'Assamese': 'Gangetic & Eastern Indo-Aryan',
  'Odia': 'Gangetic & Eastern Indo-Aryan', 'Chhattisgarhi': 'Gangetic & Eastern Indo-Aryan', 'Marathi': 'Gangetic & Eastern Indo-Aryan',
  'Konkani': 'Gangetic & Eastern Indo-Aryan', 'Mumbai': 'Gangetic & Eastern Indo-Aryan', 'Dakhni': 'Gangetic & Eastern Indo-Aryan',
  'Sinhalese': 'Gangetic & Eastern Indo-Aryan', 'Sri': 'Gangetic & Eastern Indo-Aryan', 'Indian': 'Gangetic & Eastern Indo-Aryan',
  'Uttar': 'Gangetic & Eastern Indo-Aryan', 'Banjara': 'Gangetic & Eastern Indo-Aryan', 'Meena': 'Gangetic & Eastern Indo-Aryan',
  'Kanjar': 'Gangetic & Eastern Indo-Aryan', 'Koli': 'Gangetic & Eastern Indo-Aryan', 'Narikuravar': 'Gangetic & Eastern Indo-Aryan',
  'Rohingya': 'Gangetic & Eastern Indo-Aryan', 'Cochin': 'Gangetic & Eastern Indo-Aryan', 'Indo-Trinidadian': 'Gangetic & Eastern Indo-Aryan',
  'Telugu': 'Dravidian (South Indian & Sri Lankan)', 'Kannadiga': 'Dravidian (South Indian & Sri Lankan)',
  'Kodava': 'Dravidian (South Indian & Sri Lankan)', 'Tulu': 'Dravidian (South Indian & Sri Lankan)',
  'Beary': 'Dravidian (South Indian & Sri Lankan)', 'Malayali': 'Dravidian (South Indian & Sri Lankan)',
  'Tamil': 'Dravidian (South Indian & Sri Lankan)', 'Toda': 'Dravidian (South Indian & Sri Lankan)',
  'Tamang': 'Tibeto-Burman & Austroasiatic South Asia', 'Gurung': 'Tibeto-Burman & Austroasiatic South Asia',
  'Magar': 'Tibeto-Burman & Austroasiatic South Asia', 'Newar': 'Tibeto-Burman & Austroasiatic South Asia',
  'Rai': 'Tibeto-Burman & Austroasiatic South Asia', 'Kusunda': 'Tibeto-Burman & Austroasiatic South Asia',
  'Nyishi': 'Tibeto-Burman & Austroasiatic South Asia', 'Naga': 'Tibeto-Burman & Austroasiatic South Asia',
  'Sumi': 'Tibeto-Burman & Austroasiatic South Asia', 'Poumai': 'Tibeto-Burman & Austroasiatic South Asia',
  'Manipuri': 'Tibeto-Burman & Austroasiatic South Asia', 'Kuki': 'Tibeto-Burman & Austroasiatic South Asia',
  'Mizo': 'Tibeto-Burman & Austroasiatic South Asia', 'Hmar': 'Tibeto-Burman & Austroasiatic South Asia',
  'Kom': 'Tibeto-Burman & Austroasiatic South Asia', 'Tripuri': 'Tibeto-Burman & Austroasiatic South Asia',
  'Khasi': 'Tibeto-Burman & Austroasiatic South Asia', 'Garo': 'Tibeto-Burman & Austroasiatic South Asia',
  // East Asia & Steppe & Siberia
  'Hui': 'Sino-Muslim (Hui & Dungan)', 'Dungan': 'Sino-Muslim (Hui & Dungan)', 'Tujia': 'Tibetic & Qiangic', 'Bai': 'Tibetic & Qiangic',
  'She': 'Southern Sinitic',
  'Japanese': 'Japonic', 'Japanese-Brazilian': 'Japonic', 'Korean': 'Koreanic',
  'Tibetan': 'Tibetic & Qiangic', 'Sherpa': 'Tibetic & Qiangic', 'Qiang': 'Tibetic & Qiangic',
  'Gyalrong': 'Tibetic & Qiangic', 'Yi': 'Tibetic & Qiangic', 'Naxi': 'Tibetic & Qiangic', 'Pumi': 'Tibetic & Qiangic', 'Tu': 'Tibetic & Qiangic',
  'Mongol': 'Mongolic & Tungusic', 'Buryat': 'Mongolic & Tungusic', 'Khamnegan': 'Mongolic & Tungusic', 'Kalmyk': 'Mongolic & Tungusic',
  'Daur': 'Mongolic & Tungusic', 'Manchu': 'Mongolic & Tungusic', 'Hezhen': 'Mongolic & Tungusic', 'Xibo': 'Mongolic & Tungusic',
  'Oroqen': 'Mongolic & Tungusic', 'Nanai': 'Mongolic & Tungusic', 'Ulchi': 'Mongolic & Tungusic', 'Negidal': 'Mongolic & Tungusic',
  'Even': 'Mongolic & Tungusic', 'Evenk': 'Mongolic & Tungusic', 'Salar': 'Mongolic & Tungusic', 'Yugur': 'Mongolic & Tungusic',
  'Dongxiang': 'Mongolic & Tungusic', 'Bonan': 'Mongolic & Tungusic',
  'Kazakh': 'Central Asian Turkic', 'Kyrgyz': 'Central Asian Turkic', 'Karakalpak': 'Central Asian Turkic', 'Uzbek': 'Central Asian Turkic',
  'Turkmen': 'Central Asian Turkic', 'Uyghur': 'Central Asian Turkic', 'Sart': 'Central Asian Turkic', 'Hazara': 'Central Asian Turkic',
  'Tatar': 'Central Asian Turkic', 'Bashkir': 'Central Asian Turkic', 'Nogai': 'Central Asian Turkic', 'Crimean': 'Central Asian Turkic',
  'Khakass': 'Central Asian Turkic', 'Shor': 'Central Asian Turkic', 'Tuvinian': 'Central Asian Turkic', 'Todzhin': 'Central Asian Turkic',
  'Tofalar': 'Central Asian Turkic', 'Dukha': 'Central Asian Turkic', 'Altai-Kizhi': 'Central Asian Turkic',
  'Telengit': 'Central Asian Turkic', 'Teleut': 'Central Asian Turkic', 'Teles': 'Central Asian Turkic',
  'Tubalar': 'Central Asian Turkic', 'Chelkan': 'Central Asian Turkic', 'Kumandin': 'Central Asian Turkic',
  'Khanty': 'Siberian & Paleo-Siberian', 'Mansi': 'Siberian & Paleo-Siberian', 'Nenets': 'Siberian & Paleo-Siberian',
  'Enets': 'Siberian & Paleo-Siberian', 'Nganasan': 'Siberian & Paleo-Siberian', 'Selkup': 'Siberian & Paleo-Siberian',
  'Ket': 'Siberian & Paleo-Siberian', 'Dolgan': 'Siberian & Paleo-Siberian', 'Yakut': 'Siberian & Paleo-Siberian',
  'Yukaghir': 'Siberian & Paleo-Siberian', 'Chukchi': 'Siberian & Paleo-Siberian', 'Koryak': 'Siberian & Paleo-Siberian',
  'Itelmen': 'Siberian & Paleo-Siberian', 'Nivkh': 'Siberian & Paleo-Siberian',
  // Southeast Asia & Oceania
  'Vietnamese': 'Austroasiatic (Mainland SEA)', 'Kinh': 'Austroasiatic (Mainland SEA)', 'Cambodian': 'Austroasiatic (Mainland SEA)',
  'Khmer': 'Austroasiatic (Mainland SEA)', 'Mon': 'Austroasiatic (Mainland SEA)', 'Lawa': 'Austroasiatic (Mainland SEA)',
  'Htin': 'Austroasiatic (Mainland SEA)', 'Kuy': 'Austroasiatic (Mainland SEA)', 'Mlabri': 'Austroasiatic (Mainland SEA)',
  'Nyah': 'Austroasiatic (Mainland SEA)', 'Wa': 'Austroasiatic (Mainland SEA)', 'Palaung': 'Austroasiatic (Mainland SEA)',
  'Blang': 'Austroasiatic (Mainland SEA)', 'Jakun': 'Austroasiatic (Mainland SEA)', 'Temiar': 'Austroasiatic (Mainland SEA)',
  'Temuan': 'Austroasiatic (Mainland SEA)', 'Seletar': 'Austroasiatic (Mainland SEA)', 'Mah': 'Austroasiatic (Mainland SEA)',
  'Cheq': 'Austroasiatic (Mainland SEA)', 'Batek': 'Austroasiatic (Mainland SEA)', 'Jehai': 'Austroasiatic (Mainland SEA)',
  'Kintaq': 'Austroasiatic (Mainland SEA)', 'Maniq': 'Austroasiatic (Mainland SEA)', 'Mendriq': 'Austroasiatic (Mainland SEA)', 'Nicobarese': 'Austroasiatic (Mainland SEA)',
  'Thai': 'Tai-Kadai (Mainland SEA)', 'Tai': 'Tai-Kadai (Mainland SEA)', 'Lao': 'Tai-Kadai (Mainland SEA)', 'Dai': 'Tai-Kadai (Mainland SEA)',
  'Zhuang': 'Kra-Dai & Hmong-Mien', 'Bouyei': 'Kra-Dai & Hmong-Mien', 'Dong': 'Kra-Dai & Hmong-Mien', 'Sui': 'Kra-Dai & Hmong-Mien',
  'Gelao': 'Kra-Dai & Hmong-Mien', 'Maonan': 'Kra-Dai & Hmong-Mien', 'Mulam': 'Kra-Dai & Hmong-Mien', 'Mulao': 'Kra-Dai & Hmong-Mien',
  'Li': 'Kra-Dai & Hmong-Mien', 'Miao': 'Kra-Dai & Hmong-Mien', 'Hmong': 'Kra-Dai & Hmong-Mien', 'Yao': 'Kra-Dai & Hmong-Mien',
  'Bunu': 'Kra-Dai & Hmong-Mien', 'Bamar': 'Tibeto-Burman (Mainland SEA)', 'Karen': 'Tibeto-Burman (Mainland SEA)', 'Hani': 'Tibeto-Burman (Mainland SEA)',
  'Lahu': 'Tibeto-Burman (Mainland SEA)', 'Jingpo': 'Tibeto-Burman (Mainland SEA)', 'Achang': 'Tibeto-Burman (Mainland SEA)', 'Akha': 'Tibeto-Burman (Mainland SEA)',
  'Rakhine': 'Tibeto-Burman (Mainland SEA)', 'Chin': 'Tibeto-Burman (Mainland SEA)', 'Moken': 'Austronesian (Taiwan & Island SEA)',
  'Ami': 'Austronesian (Taiwan & Island SEA)', 'Atayal': 'Austronesian (Taiwan & Island SEA)', 'Formosan': 'Austronesian (Taiwan & Island SEA)',
  'Yami': 'Austronesian (Taiwan & Island SEA)', 'Filipino': 'Austronesian (Taiwan & Island SEA)', 'Tagalog': 'Austronesian (Taiwan & Island SEA)',
  'Ilocano': 'Austronesian (Taiwan & Island SEA)', 'Igorot': 'Austronesian (Taiwan & Island SEA)', 'Visayan': 'Austronesian (Taiwan & Island SEA)',
  'Aeta': 'Austronesian (Taiwan & Island SEA)', 'Agta': 'Austronesian (Taiwan & Island SEA)', 'Mamanwa': 'Austronesian (Taiwan & Island SEA)',
  'Indonesian': 'Austronesian (Taiwan & Island SEA)', 'Javanese': 'Austronesian (Taiwan & Island SEA)', 'Sundanese': 'Austronesian (Taiwan & Island SEA)',
  'Balinese': 'Austronesian (Taiwan & Island SEA)', 'Batak': 'Austronesian (Taiwan & Island SEA)', 'Nias': 'Austronesian (Taiwan & Island SEA)',
  'Mentawai': 'Austronesian (Taiwan & Island SEA)', 'Malay': 'Austronesian (Taiwan & Island SEA)', 'Dusun': 'Austronesian (Taiwan & Island SEA)',
  'Iban': 'Austronesian (Taiwan & Island SEA)', 'Murut': 'Austronesian (Taiwan & Island SEA)', "Ma'anyan": 'Austronesian (Taiwan & Island SEA)',
  'Lebbo': 'Austronesian (Taiwan & Island SEA)', 'Bajo': 'Austronesian (Taiwan & Island SEA)', 'Makassarese': 'Austronesian (Taiwan & Island SEA)',
  'Mandar': 'Austronesian (Taiwan & Island SEA)', 'Manggarai': 'Austronesian (Taiwan & Island SEA)', 'Ngadha': 'Austronesian (Taiwan & Island SEA)',
  'Lamaholot': 'Austronesian (Taiwan & Island SEA)', 'Alor': 'Austronesian (Taiwan & Island SEA)', 'Pantar': 'Austronesian (Taiwan & Island SEA)',
  'Kambera': 'Austronesian (Taiwan & Island SEA)', 'Anakalangu': 'Austronesian (Taiwan & Island SEA)', 'Tetum': 'Austronesian (Taiwan & Island SEA)',
  'Keiese': 'Austronesian (Taiwan & Island SEA)', 'Fordata': 'Austronesian (Taiwan & Island SEA)', 'Seluwasan': 'Austronesian (Taiwan & Island SEA)',
  'Yamdena': 'Austronesian (Taiwan & Island SEA)',
  'Papuan': 'Papuan & Melanesian', 'Korowai': 'Papuan & Melanesian', 'Baining': 'Papuan & Melanesian',
  'Nasioi': 'Papuan & Melanesian', 'Australian': 'Papuan & Melanesian', 'Ni-Vanuatu': 'Papuan & Melanesian',
  'Micronesian': 'Polynesian & Micronesian', 'Samoan': 'Polynesian & Micronesian', 'Tongan': 'Polynesian & Micronesian',
  'Tahitian': 'Polynesian & Micronesian', 'Marquesan': 'Polynesian & Micronesian', 'Maori': 'Polynesian & Micronesian', 'Rapa': 'Polynesian & Micronesian',
  // Sub-Saharan Africa
  'Yoruba': 'West African (Niger-Congo)', 'Igbo': 'West African (Niger-Congo)', 'Esan': 'West African (Niger-Congo)',
  'Hausa': 'West African (Niger-Congo)', 'Fulani': 'West African (Niger-Congo)', 'Akan': 'West African (Niger-Congo)',
  'Frafra': 'West African (Niger-Congo)', 'Kassena': 'West African (Niger-Congo)', 'Mossi': 'West African (Niger-Congo)',
  'Dogon': 'West African (Niger-Congo)', 'Bambara': 'West African (Niger-Congo)', 'Soninke': 'West African (Niger-Congo)',
  'Malinke': 'West African (Niger-Congo)', 'Mandinka': 'West African (Niger-Congo)', 'Mende': 'West African (Niger-Congo)',
  'Wolof': 'West African (Niger-Congo)', 'Serer': 'West African (Niger-Congo)', 'Jola': 'West African (Niger-Congo)',
  'Bedik': 'West African (Niger-Congo)', 'Manjak': 'West African (Niger-Congo)', 'Kaba': 'West African (Niger-Congo)',
  'Laal': 'West African (Niger-Congo)', 'Laka': 'West African (Niger-Congo)', 'African': 'West African (Niger-Congo)',
  'Afro-Barbadian': 'West African (Niger-Congo)', 'Afro-Brazilian': 'West African (Niger-Congo)',
  'Afro-Haitian': 'West African (Niger-Congo)', 'Afro-Jamaican': 'West African (Niger-Congo)', 'Afro-Puerto': 'West African (Niger-Congo)',
  'Cameroonian': 'Central & East Bantu', 'Aghem': 'Central & East Bantu', 'Bakoko': 'Central & East Bantu',
  'Bangwa': 'Central & East Bantu', 'Lemande': 'Central & East Bantu', 'Mada': 'Central & East Bantu',
  'Mbo': 'Central & East Bantu', 'Ngumba': 'Central & East Bantu', 'Tikar': 'Central & East Bantu',
  'Gabonese': 'Central & East Bantu', 'Duma': 'Central & East Bantu', 'Kongo': 'Central & East Bantu', 'Twa': 'Central & East Bantu',
  'Luhya': 'Central & East Bantu', 'Kikuyu': 'Central & East Bantu', 'Kenyan': 'Central & East Bantu',
  'Mijikenda': 'Central & East Bantu', 'Swahili': 'Central & East Bantu', 'Wabondei': 'Central & East Bantu',
  'Wasambaa': 'Central & East Bantu', 'Mzigua': 'Central & East Bantu', 'Hutu': 'Central & East Bantu',
  'Chewa': 'Central & East Bantu', 'Ngoni': 'Central & East Bantu', 'Tumbuka': 'Central & East Bantu',
  'Nyanja': 'Central & East Bantu', 'Malagasy': 'Central & East Bantu', 'Reunionese': 'Central & East Bantu', 'Siddi': 'Central & East Bantu',
  'Makhuwa': 'Southern Bantu', 'Mwani': 'Southern Bantu', 'Sena': 'Southern Bantu', 'Ndau': 'Southern Bantu',
  'Manyika': 'Southern Bantu', 'Changana': 'Southern Bantu', 'Chopi': 'Southern Bantu', 'Bitonga': 'Southern Bantu',
  'Ronga': 'Southern Bantu', 'Tswa': 'Southern Bantu', 'Umbundu': 'Southern Bantu', 'Nyaneka': 'Southern Bantu',
  'Ganguela': 'Southern Bantu', 'Kwangali': 'Southern Bantu', 'Mbukushu': 'Southern Bantu', 'Ovambo': 'Southern Bantu',
  'Herero': 'Southern Bantu', 'Damara': 'Southern Bantu', 'Namibian': 'Southern Bantu', 'Tswana': 'Southern Bantu',
  'Sotho': 'Southern Bantu', 'Pedi': 'Southern Bantu', 'Zulu': 'Southern Bantu', 'Xhosa': 'Southern Bantu',
  'South_African': 'Southern Bantu', 'Coloured': 'Southern Bantu', 'Baster': 'Southern Bantu',
  'Amhara': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Tigray': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Tigrinya': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Eritrean': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Agaw': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Afar': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Saho': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Oromo': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Somali': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Rendille': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Elmolo': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Iraqw': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Wolayta': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Nubian': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Beja': 'Horn of Africa (Cushitic & Ethiosemitic)', 'Beta': 'Horn of Africa (Cushitic & Ethiosemitic)',
  'Dinka': 'Nilotic & East African Pastoralist', 'Nuer': 'Nilotic & East African Pastoralist', 'Shilluk': 'Nilotic & East African Pastoralist',
  'Bari': 'Nilotic & East African Pastoralist', 'Kakwa': 'Nilotic & East African Pastoralist', 'Aringa': 'Nilotic & East African Pastoralist',
  'Alur': 'Nilotic & East African Pastoralist', 'Luo': 'Nilotic & East African Pastoralist', 'Masai': 'Nilotic & East African Pastoralist',
  'Datog': 'Nilotic & East African Pastoralist', 'Ogiek': 'Nilotic & East African Pastoralist', 'Sengwer': 'Nilotic & East African Pastoralist',
  'Ari': 'Nilotic & East African Pastoralist', 'Gumuz': 'Nilotic & East African Pastoralist', 'Mursi': 'Nilotic & East African Pastoralist',
  'Anuak': 'Nilotic & East African Pastoralist', 'Sudanese': 'Nilotic & East African Pastoralist', 'South_Sudanese': 'Nilotic & East African Pastoralist',
  'Nuba': 'Nilotic & East African Pastoralist', 'Daju': 'Nilotic & East African Pastoralist', 'Zaghawa': 'Nilotic & East African Pastoralist',
  'Baggara': 'Nilotic & East African Pastoralist', 'Maba': 'Nilotic & East African Pastoralist', 'Bulala': 'Nilotic & East African Pastoralist',
  'Dangaleat': 'Nilotic & East African Pastoralist', 'Tutsi': 'Nilotic & East African Pastoralist', 'Hima': 'Nilotic & East African Pastoralist',
  'Hema': 'Nilotic & East African Pastoralist',
  'San': 'Khoisan & Central Forager', 'Khomani': 'Khoisan & Central Forager', "Ju/'hoansi": 'Khoisan & Central Forager',
  'Nama': 'Khoisan & Central Forager', 'Naro': 'Khoisan & Central Forager', 'Xun': 'Khoisan & Central Forager',
  'Hai||om': 'Khoisan & Central Forager', '|Gui-G||ana': 'Khoisan & Central Forager', '||Xegwi': 'Khoisan & Central Forager',
  'Baka': 'Khoisan & Central Forager', 'Bakola': 'Khoisan & Central Forager', 'Bedzan': 'Khoisan & Central Forager',
  'Biaka': 'Khoisan & Central Forager', 'Mbuti': 'Khoisan & Central Forager', 'Hadza': 'Khoisan & Central Forager',
  'Sandawe': 'Khoisan & Central Forager',
  // Americas
  'Greenlander': 'North American & Beringian', 'Yupik': 'North American & Beringian', 'Aleut': 'North American & Beringian',
  'Athabaskan': 'North American & Beringian', 'Chipewyan': 'North American & Beringian', 'Cree': 'North American & Beringian',
  'Ojibwe': 'North American & Beringian', 'Algonquin': 'North American & Beringian', 'Tlingit': 'North American & Beringian',
  'Tsimshian': 'North American & Beringian', 'Sioux': 'North American & Beringian', 'Navajo': 'North American & Beringian',
  'Choctaw': 'North American & Beringian',
  'Maya': 'Mesoamerican & Caribbean', 'Pima': 'Mesoamerican & Caribbean', 'Huichol': 'Mesoamerican & Caribbean',
  'Nahua': 'Mesoamerican & Caribbean', 'Totonac': 'Mesoamerican & Caribbean', 'Mixtec': 'Mesoamerican & Caribbean',
  'Zapotec': 'Mesoamerican & Caribbean', 'Mixe': 'Mesoamerican & Caribbean', 'Amerindian': 'Mesoamerican & Caribbean',
  'Mexican': 'Mesoamerican & Caribbean', 'Cuban': 'Mesoamerican & Caribbean', 'Puerto': 'Mesoamerican & Caribbean',
  'Salvadoran': 'Mesoamerican & Caribbean', 'Nicaraguan': 'Mesoamerican & Caribbean',
  'Quechua': 'Andean', 'Aymara': 'Andean', 'Uros': 'Andean', 'Peruvian': 'Andean', 'Bolivian': 'Andean', 'Colla': 'Andean', 'Cachi': 'Andean',
  'Karitiana': 'Amazonian & Southern Cone', 'Surui': 'Amazonian & Southern Cone', 'Piapoco': 'Amazonian & Southern Cone',
  'Yukpa': 'Amazonian & Southern Cone', 'Ashaninka': 'Amazonian & Southern Cone', 'Cashibo': 'Amazonian & Southern Cone',
  'Huambisa': 'Amazonian & Southern Cone', 'Shipibo': 'Amazonian & Southern Cone', 'Yanesha': 'Amazonian & Southern Cone',
  'Chane': 'Amazonian & Southern Cone', 'Wichi': 'Amazonian & Southern Cone', 'Mapuche': 'Amazonian & Southern Cone',
  'Colombian': 'Amazonian & Southern Cone', 'Venezuelan': 'Amazonian & Southern Cone', 'Chilean': 'Amazonian & Southern Cone',
  'Argentine': 'Amazonian & Southern Cone', 'Uruguayan': 'Amazonian & Southern Cone', 'Paraguayan': 'Amazonian & Southern Cone',
  'Brazilian': 'Amazonian & Southern Cone', 'Surinamese': 'Amazonian & Southern Cone',
};

function resolveModernClosedTaxonomy(prefix, rawKey, subRegion) {
  const lower = rawKey.toLowerCase();
  let subgroup = null;

  if (prefix === 'German') {
    if (/schleswig-holstein|lower_saxony|niedersachsen|hamburg|bremen|east_frisia|frisia/i.test(lower)) {
      subgroup = 'Northwest Germanic (North Sea)';
    } else if (/mecklenburg|brandenburg|saxony-anhalt|saxony|thuringia|berlin|pomerania|silesia|prussia|vorpommern/i.test(lower)) {
      subgroup = 'East-Contact Germanic (Elbe-Oder)';
    } else {
      subgroup = 'Continental West Germanic (Central & Alpine)';
    }
  } else if (prefix === 'Belgian') {
    if (/walloon/i.test(lower)) {
      subgroup = 'Gallo-Romance (French & Walloon)';
    } else {
      subgroup = /flanders|antwerp|limburg|brabant|flemish/i.test(lower)
        ? 'Northwest Germanic (North Sea)'
        : 'Gallo-Romance (French & Walloon)';
    }
  } else if (prefix === 'French') {
    if (/bretagne|brittany/i.test(lower)) subgroup = 'Brittonic (Welsh, Cornish & Breton)';
    else if (/corsica/i.test(lower)) subgroup = 'Italo-Romance & Sardinian';
    else if (/alsace/i.test(lower)) subgroup = 'Continental West Germanic (Central & Alpine)';
    else if (/basque/i.test(lower)) subgroup = 'Ibero-Romance & Basque';
    else subgroup = 'Gallo-Romance (French & Walloon)';
  } else if (prefix === 'Swiss') {
    if (/swiss_french|romand/i.test(lower)) subgroup = 'Gallo-Romance (French & Walloon)';
    else if (/swiss_italian|ticino/i.test(lower)) subgroup = 'Italo-Romance & Sardinian';
    else subgroup = 'Continental West Germanic (Central & Alpine)';
  } else if (prefix === 'Greek') {
    subgroup = 'Hellenic (Greek & Aegean)';
  } else if (prefix === 'Han') {
    subgroup = /guangdong|fujian|guangxi|jiangxi|zhejiang|hunan|shanghai|taiwan|hong_kong|hainan|guizhou|yunnan|chongqing/i.test(lower)
      ? 'Southern Sinitic'
      : 'Northern Sinitic';
  } else if (Object.hasOwn(MODERN_PREFIX_CLOSED_SUBGROUP, prefix)) {
    subgroup = MODERN_PREFIX_CLOSED_SUBGROUP[prefix];
  } else if (subRegion === 'south_asia_tribal') {
    subgroup = 'Dravidian (South Indian & Sri Lankan)';
  } else if (subRegion === 'munda_aa' || subRegion === 'andaman') {
    subgroup = 'Tibeto-Burman & Austroasiatic South Asia';
  }

  if (!subgroup || !Object.hasOwn(MODERN_SUBGROUP_TO_PARENT, subgroup)) {
    throw new Error(`Unmapped modern closed-union taxonomy for prefix="${prefix}" rawKey="${rawKey}" subRegion="${subRegion}"`);
  }
  const macroGroup = MODERN_SUBGROUP_TO_PARENT[subgroup];
  const worldScope = MODERN_PARENT_TO_SCOPE[macroGroup];
  return { macroGroup, subgroup, worldScope };
}

function geocodeModern(rawKey) {
  let matchedPrefix = null;
  for (const pref of SORTED_MODERN_PREFIXES) {
    if (rawKey === pref || rawKey.startsWith(`${pref}_`)) {
      matchedPrefix = pref;
      break;
    }
  }
  if (!matchedPrefix) return null;
  const [baseLat, baseLon, country, _legacyMacro, subRegion, defaultCit] = MODERN_PREFIX_GEO[matchedPrefix];
  const sub = findSubregionCoords(rawKey.slice(matchedPrefix.length), country, matchedPrefix);
  let lat = baseLat;
  let lon = baseLon;
  const maxOverrideDeg = isVastCountry(country) ? 25 : 12;
  if (sub && Math.hypot(sub[0] - baseLat, sub[1] - baseLon) <= maxOverrideDeg) {
    lat = sub[0];
    lon = sub[1];
  }
  if (!isOnOrNearLand(lon, lat, country, rawKey)) return null;
  const tax = resolveModernClosedTaxonomy(matchedPrefix, rawKey, subRegion);
  return {
    lat,
    lon,
    country,
    macroGroup: tax.macroGroup,
    subgroup: tax.subgroup,
    worldScope: tax.worldScope,
    subRegion,
    citationId: defaultCit,
  };
}

/** Deterministic tiny spiral offset (0.08 to 0.22 deg) when distinct entries share an identical pin. */
function applySpiralOffsets(items) {
  const counts = new Map();
  for (const item of items) {
    const k = `${item.lat.toFixed(2)},${item.lon.toFixed(2)}`;
    const idx = counts.get(k) ?? 0;
    counts.set(k, idx + 1);
    if (idx > 0) {
      const ring = Math.floor((idx - 1) / 8) + 1;
      const angle = ((idx - 1) % 8) * (Math.PI / 4) + ring * 0.35;
      const radius = Math.min(0.22, 0.08 + (ring - 1) * 0.045);
      const nLat = Number((item.lat + Math.sin(angle) * radius).toFixed(3));
      const nLon = Number((item.lon + Math.cos(angle) * radius).toFixed(3));
      if (isOnOrNearLand(nLon, nLat, item.country, item.rawKey)) {
        item.lat = nLat;
        item.lon = nLon;
      }
    }
  }
}

// ============================================================================
// 4. European Preset Group/Subgroup Classification + Global Macro-Groups
// ============================================================================

const EUROPEAN_AREAS = new Set([
  'nordic', 'british_isles', 'nw_europe', 'germanic_central', 'west_europe',
  'alpine', 'central_europe', 'central_east_europe', 'east_europe', 'baltic_finnic',
  'iberia', 'italy', 'balkans', 'aegean', 'carpathian', 'anatolia', 'steppe_west',
]);

function pickRegionalPreset(worldScope, epoch, parentGroup, subgroup) {
  const presetId = REGIONAL_EPOCH_PRESET[worldScope]?.[epoch];
  const preset = presetId ? PRESET_BY_ID[presetId] : null;
  if (preset && preset.parentOrder.includes(parentGroup) && preset.subgroupOrder.includes(subgroup)) {
    return { parentGroup, subgroup, worldScope, presetId, inEuropeanPreset: false };
  }
  throw new Error(`Invalid regional preset taxonomy: scope=${worldScope} epoch=${epoch} preset=${presetId} pg=${parentGroup} sg=${subgroup}`);
}

function classifyNonEuropeanAncient(rawKey, epoch, geoArea, country) {
  const lower = rawKey.toLowerCase();

  // ---- MENA (Caucasus, Iran, Mesopotamia, Levant, Arabia, North Africa) ----
  if (geoArea === 'caucasus' || geoArea === 'iran_mesopotamia' || geoArea === 'levant_arabia' || geoArea === 'north_africa') {
    if (epoch === 'copper_bronze') {
      if (geoArea === 'north_africa') {
        if (country === 'Egypt') return pickRegionalPreset('mena', epoch, 'North African & Egyptian BA', 'Ancient Egypt (Early Dynastic)');
        return pickRegionalPreset('mena', epoch, 'North African & Egyptian BA', 'Late Neolithic Maghreb');
      }
      if (geoArea === 'levant_arabia') {
        if (/(?:^|_)(?:CA|Chalcolithic)(?:$|_)/i.test(lower)) {
          return pickRegionalPreset('mena', epoch, 'Levantine BA', 'Chalcolithic Levant');
        }
        return pickRegionalPreset('mena', epoch, 'Levantine BA', 'Canaanite & Southern Levant BA');
      }
      if (geoArea === 'iran_mesopotamia') {
        if (country === 'Iraq' || /mesopotam/i.test(lower)) {
          return pickRegionalPreset('mena', epoch, 'Mesopotamian & Iranian BA', 'Mesopotamian BA');
        }
        return pickRegionalPreset('mena', epoch, 'Mesopotamian & Iranian BA', 'Iranian Plateau & Zagros BA');
      }
      // Caucasus BA
      if (country === 'Armenia' || country === 'Georgia' || country === 'Azerbaijan' || /kura-araxes|trialeti|lchashen/i.test(lower)) {
        return pickRegionalPreset('mena', epoch, 'Caucasian BA', 'Kura-Araxes & South Caucasus BA');
      }
      return pickRegionalPreset('mena', epoch, 'Caucasian BA', 'Maykop & North Caucasus BA');
    }

    if (epoch === 'iron_age') {
      if (geoArea === 'north_africa') {
        if (country === 'Egypt') return pickRegionalPreset('mena', epoch, 'North African & Egyptian IA', 'Late Period Egypt');
        return pickRegionalPreset('mena', epoch, 'North African & Egyptian IA', 'Punic & Amazigh North Africa IA');
      }
      if (geoArea === 'levant_arabia') {
        if (/hellenistic|roman/i.test(lower)) {
          return pickRegionalPreset('mena', epoch, 'Levantine IA', 'Hellenistic & Roman Levant');
        }
        return pickRegionalPreset('mena', epoch, 'Levantine IA', 'Phoenician & Philistine IA');
      }
      if (geoArea === 'iran_mesopotamia') {
        if (country === 'Iraq' || /assyrian|babylonian|mesopotam/i.test(lower)) {
          return pickRegionalPreset('mena', epoch, 'Iranian & Mesopotamian IA', 'Assyrian & Babylonian IA');
        }
        return pickRegionalPreset('mena', epoch, 'Iranian & Mesopotamian IA', 'Iranian Plateau & Parthian IA');
      }
      if (country === 'Georgia' || /pharnavazid|colchis|treli/i.test(lower)) {
        return pickRegionalPreset('mena', epoch, 'Caucasian IA', 'Classical Colchis & Iberia IA');
      }
      return pickRegionalPreset('mena', epoch, 'Caucasian IA', 'Urartian & South Caucasus IA');
    }

    if (epoch === 'migration') {
      if (geoArea === 'north_africa') {
        return pickRegionalPreset('mena', epoch, 'Late Antique North Africa', 'Late Antique Maghreb & Guanche');
      }
      if (geoArea === 'levant_arabia') {
        if (country === 'Bahrain' || country === 'Yemen') {
          return pickRegionalPreset('mena', epoch, 'Byzantine Levant & Arabia', 'Late Antique Gulf & Arabia');
        }
        return pickRegionalPreset('mena', epoch, 'Byzantine Levant & Arabia', 'Byzantine Levant');
      }
      if (geoArea === 'iran_mesopotamia') {
        return pickRegionalPreset('mena', epoch, 'Sasanian Iran', 'Sasanian Iranian Plateau');
      }
      if (country === 'Armenia' || country === 'Georgia' || country === 'Azerbaijan') {
        return pickRegionalPreset('mena', epoch, 'Late Antique Caucasus', 'Chosroid & Arsacid South Caucasus');
      }
      return pickRegionalPreset('mena', epoch, 'Late Antique Caucasus', 'Alan North Caucasus');
    }

    // Medieval MENA
    if (geoArea === 'north_africa') {
      return pickRegionalPreset('mena', epoch, 'Medieval North Africa', 'Medieval Maghreb & Guanche');
    }
    if (geoArea === 'levant_arabia') {
      if (country === 'Yemen' || /arabian_profile/i.test(lower)) {
        return pickRegionalPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Arabia & Socotra');
      }
      if (country === 'Syria' || country === 'Bahrain') {
        return pickRegionalPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Syria & Gulf');
      }
      return pickRegionalPreset('mena', epoch, 'Medieval Levant & Arabia', 'Medieval Levant');
    }
    if (geoArea === 'iran_mesopotamia') {
      return pickRegionalPreset('mena', epoch, 'Medieval Iran', 'Medieval Iranian Plateau');
    }
    if (country === 'Armenia' || country === 'Georgia' || country === 'Azerbaijan') {
      return pickRegionalPreset('mena', epoch, 'Medieval Caucasus', 'Medieval South Caucasus');
    }
    return pickRegionalPreset('mena', epoch, 'Medieval Caucasus', 'Medieval North Caucasus & Khazar');
  }

  // ---- South Asia (India, Pakistan, Nepal, Afghanistan, BMAC Oxus in BA) ----
  if (
    geoArea === 'south_asia' ||
    geoArea === 'central_south_asia' ||
    (epoch === 'copper_bronze' && (country === 'Turkmenistan' || country === 'Uzbekistan' || /bmac|gonur|sappali|bustan|dzharkutan|geoksyur/i.test(lower)))
  ) {
    if (epoch === 'copper_bronze') {
      if (/ivc|indus/i.test(lower)) {
        return pickRegionalPreset('south_asia', epoch, 'Indus Periphery (IVC)', 'Indus Periphery (Shahr-i-Sokhta IVC)');
      }
      if (country === 'Turkmenistan' || country === 'Uzbekistan' || /bmac|gonur|sappali|bustan|dzharkutan|geoksyur/i.test(lower)) {
        return pickRegionalPreset('south_asia', epoch, 'BMAC (Oxus Civilization)', 'BMAC (Gonur & Sappali)');
      }
      return pickRegionalPreset('south_asia', epoch, 'Iranian Plateau BA', 'Eastern Iranian Plateau BA');
    }
    if (epoch === 'medieval') {
      if (country === 'India' || country === 'Nepal') {
        return pickRegionalPreset('south_asia', epoch, 'Medieval North India', 'Medieval Himalayan India (Roopkund / Himachal)');
      }
      return pickRegionalPreset('south_asia', epoch, 'Medieval Gandhara & Ghaznavid', 'Medieval Swat & Ghaznavid');
    }
    // Iron Age / Migration South Asia
    if (country === 'Nepal') {
      return pickRegionalPreset('south_asia', 'iron_age', 'Himalayan IA', 'Himalayan Mustang IA (Mebrak / Samdzong)');
    }
    if (/(?:^|_)HP(?:$|_)|saidu_sharif|butkara/i.test(lower)) {
      return pickRegionalPreset('south_asia', 'iron_age', 'Swat Valley IA', 'Swat Historical (Saidu Sharif / Butkara)');
    }
    return pickRegionalPreset('south_asia', 'iron_age', 'Swat Valley IA', 'Swat Protohistoric IA (Loebanr / Katelai)');
  }

  // ---- East Asia, Eastern Steppe, Central Asia & Siberia ----
  if (geoArea === 'east_asia' || geoArea === 'east_steppe' || geoArea === 'central_asia' || geoArea === 'siberia_steppe') {
    if (epoch === 'copper_bronze') {
      if (geoArea === 'east_asia') {
        if (country === 'Japan' || /ryukyu|jomon/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Southern China & Taiwan LN', 'Ryukyu & Jomon Horizon');
        }
        if (country === 'Taiwan' || /fujian|guangxi|guangdong/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Southern China & Taiwan LN', 'Fujian & Southern Coastal LN');
        }
        if (/qinghai|gansu|qijia|majiayao/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Yellow River LN-BA', 'Upper Yellow River (Qijia / Majiayao)');
        }
        if (/inner_mongolia|liaoning|heilongjiang|jilin|xiajiadian|amur|primorye/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Yellow River LN-BA', 'Lower Xiajiadian & Northeast China');
        }
        return pickRegionalPreset('east_asia', epoch, 'Yellow River LN-BA', 'Central Plains Longshan & Erlitou');
      }
      if (geoArea === 'east_steppe') {
        return pickRegionalPreset('east_asia', epoch, 'Eastern Steppe BA', 'Mongolian Deer Stone & Ulaanzuukh');
      }
      if (geoArea === 'central_asia') {
        return pickRegionalPreset('east_asia', epoch, 'Eastern Steppe BA', 'Afanasievo & Chemurchek');
      }
      if (/irkutsk|buryatia|glazkovo|isakovo|serovo/i.test(lower)) {
        return pickRegionalPreset('east_asia', epoch, 'Siberian & Baikal BA', 'Baikal Glazkovo & Isakovo');
      }
      return pickRegionalPreset('east_asia', epoch, 'Siberian & Baikal BA', 'Altai & Okunevo BA');
    }

    if (epoch === 'iron_age') {
      if (country === 'Tibet') {
        return pickRegionalPreset('east_asia', epoch, 'Tibetan Plateau IA', 'Tibetan Highland IA');
      }
      if (country === 'Japan') {
        return pickRegionalPreset('east_asia', epoch, 'Yayoi & Taiwan IA', 'Yayoi & Okhotsk Japan');
      }
      if (country === 'Taiwan') {
        return pickRegionalPreset('east_asia', epoch, 'Yayoi & Taiwan IA', 'Taiwan Hanben IA');
      }
      if (geoArea === 'east_asia') {
        if (/gansu|qinghai/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Han & Warring States', 'Hexi Corridor & Gansu Han');
        }
        return pickRegionalPreset('east_asia', epoch, 'Han & Warring States', 'Central & Shandong Han Dynasty');
      }
      if (geoArea === 'east_steppe') {
        if (/xiongnu/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', 'Xiongnu Confederation');
        }
        return pickRegionalPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', 'Chandman & Pazyryk Steppe IA');
      }
      if (geoArea === 'central_asia') {
        return pickRegionalPreset('east_asia', epoch, 'Xiongnu & Eastern Steppe IA', 'Tarim & Tian Shan IA');
      }
      return pickRegionalPreset('east_asia', epoch, 'Siberian IA', 'Sargat & Tashtyk Siberia IA');
    }

    if (epoch === 'migration') {
      if (country === 'Korea') {
        return pickRegionalPreset('east_asia', epoch, 'Three Kingdoms Korea & Kofun Japan', 'Three Kingdoms Korea');
      }
      if (country === 'Japan') {
        return pickRegionalPreset('east_asia', epoch, 'Three Kingdoms Korea & Kofun Japan', 'Kofun Period Japan');
      }
      if (geoArea === 'east_asia') {
        if (/guangxi|southern_dynasties/i.test(lower)) {
          return pickRegionalPreset('east_asia', epoch, 'Sixteen Kingdoms & Northern Wei', 'Jin-Southern Dynasties (South China)');
        }
        return pickRegionalPreset('east_asia', epoch, 'Sixteen Kingdoms & Northern Wei', 'Northern Wei & Hexi Corridor');
      }
      if (geoArea === 'east_steppe') {
        return pickRegionalPreset('east_asia', epoch, 'Rouran, Turkic & Kushan Steppe', 'Rouran & Gokturk Steppe');
      }
      return pickRegionalPreset('east_asia', epoch, 'Rouran, Turkic & Kushan Steppe', 'Late Antique Tian Shan & Kushan');
    }

    // Medieval East Asia / Steppe / Siberia
    if (country === 'Tibet' || /tubo|tibetan_profile/i.test(lower)) {
      return pickRegionalPreset('east_asia', epoch, 'Medieval Tibetan Empire', 'Medieval Tibet & Tubo');
    }
    if (geoArea === 'east_asia') {
      if (/guangxi|guizhou|southern[_-]tang|song_dynasty/i.test(lower)) {
        return pickRegionalPreset('east_asia', epoch, 'Tang & Song China', 'Southern Tang & Song China');
      }
      return pickRegionalPreset('east_asia', epoch, 'Tang & Song China', 'Tang Dynasty North China');
    }
    if (geoArea === 'east_steppe') {
      return pickRegionalPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Mongol Empire Steppe');
    }
    if (geoArea === 'central_asia') {
      if (/uygur|xinjiang/i.test(lower)) {
        return pickRegionalPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Medieval Uygur & Silk Road');
      }
      return pickRegionalPreset('east_asia', epoch, 'Medieval Mongol & Uygur Steppe', 'Medieval Kipchak & Karluk');
    }
    return pickRegionalPreset('east_asia', epoch, 'Medieval Siberia', 'Medieval Forest Siberia');
  }

  // ---- Sub-Saharan Africa ----
  if (geoArea === 'east_africa' || geoArea === 'west_central_africa' || geoArea === 'south_africa') {
    if (geoArea === 'west_central_africa') {
      return pickRegionalPreset('sub_saharan_africa', epoch, 'West & Central African Forager', 'Shum Laka (Cameroon)');
    }
    if (country === 'Sudan') {
      return pickRegionalPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'Medieval Christian Nubia');
    }
    if (country === 'Ethiopia') {
      return pickRegionalPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'Ancient Horn & Mota');
    }
    if (geoArea === 'east_africa') {
      if (/pastoral|luxmanda|kakapel|nyarindi/i.test(lower)) {
        return pickRegionalPreset('sub_saharan_africa', epoch, 'East African Pastoralist & Cushitic', 'East African Pastoral Neolithic-IA');
      }
      if (country === 'Malawi') {
        return pickRegionalPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African LSA Forager (Ballito / Malawi)');
      }
      if (country === 'Uganda') {
        return pickRegionalPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'Southern African Bantu IA (Botswana / Uganda)');
      }
      return pickRegionalPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'East African Iron Age & Swahili');
    }
    // Southern Africa
    if (country === 'Botswana' || country === 'Zambia') {
      return pickRegionalPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'Southern African Bantu IA (Botswana / Uganda)');
    }
    if (/kasteelberg|ceramic/i.test(lower)) {
      return pickRegionalPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African Herder (Kasteelberg)');
    }
    return pickRegionalPreset('sub_saharan_africa', epoch, 'Southern African Forager', 'Southern African LSA Forager (Ballito / Malawi)');
  }

  // ---- Indigenous Americas ----
  if (geoArea === 'north_america' || geoArea === 'mesoamerica' || geoArea === 'south_america' || geoArea === 'americas_carib') {
    if (geoArea === 'north_america') {
      if (/alaska|athabaskan|aleut|bering|greenland/i.test(lower)) {
        return pickRegionalPreset('americas', epoch, 'North American & Arctic Ancient', 'Alaska Athabaskan & Beringian');
      }
      if (/new_mexico|chaco|wendat|ontario|canada|ohio|illinois/i.test(lower)) {
        return pickRegionalPreset('americas', epoch, 'North American & Arctic Ancient', 'Southwest & Northeast (Chaco / Wendat)');
      }
      return pickRegionalPreset('americas', epoch, 'North American & Arctic Ancient', 'Western North America (California / Great Basin)');
    }
    if (geoArea === 'americas_carib') {
      return pickRegionalPreset('americas', epoch, 'Mesoamerican & Caribbean Ancient', 'Caribbean Ceramic (Taino)');
    }
    if (geoArea === 'mesoamerica') {
      return pickRegionalPreset('americas', epoch, 'Mesoamerican & Caribbean Ancient', 'Ancient Maya & Mesoamerica');
    }
    // South America
    if (country === 'Peru' || country === 'Bolivia' || country === 'Chile') {
      if (epoch === 'medieval' || /(?:^|_)(?:LIP|LH)(?:$|_)|inca|chimu|chanka|cuzco|machu/i.test(lower)) {
        return pickRegionalPreset('americas', epoch, 'Andean Ancient', 'Late Intermediate & Inca Horizon');
      }
      return pickRegionalPreset('americas', epoch, 'Andean Ancient', 'Pre-Inca & Moche/Tiwanaku Andes');
    }
    if (country === 'Brazil' || country === 'Venezuela') {
      return pickRegionalPreset('americas', epoch, 'South American Lowland & Cone', 'Brazil Coastal & Amazonian');
    }
    return pickRegionalPreset('americas', epoch, 'South American Lowland & Cone', 'Pampas & Patagonian Cone');
  }

  // ---- Southeast Asia & Oceania ----
  if (geoArea === 'se_asia') {
    if (country === 'Indonesia') {
      if (epoch === 'medieval' || /majapahit/i.test(lower)) {
        return pickRegionalPreset('southeast_asia', epoch, 'Island SEA & Taiwan Ancient', 'Medieval Majapahit Indonesia');
      }
      return pickRegionalPreset('southeast_asia', epoch, 'Island SEA & Taiwan Ancient', 'Taiwan & Wallacea BA-IA');
    }
    if (country === 'Thailand') {
      return pickRegionalPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Iron Age Thailand (Log Coffin)');
    }
    if (country === 'Malaysia') {
      return pickRegionalPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Malay Peninsula LN');
    }
    return pickRegionalPreset('southeast_asia', epoch, 'Mainland SEA Ancient', 'Ancient Vietnam & Laos BA');
  }
  if (country === 'Guam' || country === 'Northern Mariana Islands' || country === 'Micronesia') {
    return pickRegionalPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Micronesian Unai & Latte (Guam)');
  }
  if (epoch === 'iron_age' || epoch === 'copper_bronze' || country === 'Tonga') {
    return pickRegionalPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Lapita & Early Pacific (Vanuatu / Tonga)');
  }
  return pickRegionalPreset('southeast_asia', epoch, 'Oceanian & Lapita Ancient', 'Late Pacific & Melanesian');
}

function classifyIronAgeIberianSubgroup(lower, country, lat, lon) {
  if (/celtiberian|cantabri|portugal_centro_roman|spain_ia_celt|spain_lia_i19987|spain_lia_i19990|spain_lia_i19991/i.test(lower)) {
    return ['Continental Celtic', 'Celtiberian'];
  }
  if (country === 'Spain' || country === 'Portugal') {
    if (
      /basque|vascon|navarr|la_?hoya|alava/i.test(lower) ||
      (Number.isFinite(lat) && Number.isFinite(lon) && lat >= 42.3 && lon >= -3.5 && lon <= -0.5)
    ) {
      return ['Iberian', 'Aquitanian (Vasconic)'];
    }
    if (
      /turdetan|tartess|andalus|cadiz|sevill|huelva|malaga|baetica/i.test(lower) ||
      (Number.isFinite(lat) && Number.isFinite(lon) && lat < 38.2 && lon < -3.0)
    ) {
      return ['Iberian', 'Turdetani (Tartessian)'];
    }
  }
  return ['Iberian', 'Mediterranean Iberian'];
}

function classifyMigrationItalicSubgroup(lower, lat) {
  if (/pesaro/i.test(lower) || (/marche/i.test(lower) && /central_med|byzantine/i.test(lower))) {
    return 'Southern & Imperial Italic (Suburbicaria)';
  }
  if (
    (Number.isFinite(lat) && lat >= 43.5) ||
    /north_adriatic|italy_lateantiquity_sitemean/i.test(lower)
  ) {
    return 'Northern Italic (Cisalpine / Annonaria)';
  }
  return 'Southern & Imperial Italic (Suburbicaria)';
}

function classifyAncientTaxonomy(rawKey, epoch, geoArea, country, coreGroupCentroids, coords, lat, lon) {
  const lower = rawKey.toLowerCase();

  // Promote all non-European cohorts directly into their native regional WorldScopeId & regional preset.
  if (!EUROPEAN_AREAS.has(geoArea)) {
    return classifyNonEuropeanAncient(rawKey, epoch, geoArea, country);
  }

  // European & Mediterranean preset taxonomy (every parentGroup/subgroup strictly verified against G25_MODEL_PRESETS)
  const preset = PRESET_BY_EPOCH[epoch];
  const validParents = new Set(preset.parentOrder);
  const validSubgroups = new Set(preset.subgroupOrder);

  const pick = (parentGroup, subgroup) => {
    if (validParents.has(parentGroup) && validSubgroups.has(subgroup)) {
      return { parentGroup, subgroup, worldScope: 'europe', presetId: EPOCH_PRESET_ID[epoch], inEuropeanPreset: true };
    }
    return null;
  };

  // Keep European-excavated (lat > 45) displaced (*_Profile) outlier burials out of non-European presets.
  const pickEuroUnpromoted = (parentGroup, subgroup) => {
    if (validParents.has(parentGroup) && validSubgroups.has(subgroup)) {
      return { parentGroup, subgroup, worldScope: 'europe', presetId: null, inEuropeanPreset: true };
    }
    return null;
  };

  if (epoch === 'copper_bronze') {
    const profMatch = rawKey.match(/\(([^)]*Profile[^)]*)\)/i);
    const prof = profMatch ? profMatch[1].toLowerCase() : '';
    if (prof) {
      if (/north_african/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Anatolian & Levantine BA', 'Anatolian & Levantine BA');
        return pickRegionalPreset('mena', epoch, 'North African & Egyptian BA', 'Late Neolithic Maghreb');
      }
      if (/sub-saharan|african/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Anatolian & Levantine BA', 'Anatolian & Levantine BA');
        return pickRegionalPreset('sub_saharan_africa', epoch, 'West & Central African Forager', 'Shum Laka (Cameroon)');
      }
      if (/east_asian/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Yamnaya Steppe', 'Yamnaya Steppe');
        return pickRegionalPreset('east_asia', epoch, 'Yellow River LN-BA', 'Central Plains Longshan & Erlitou');
      }
      if (/ivc|south_asian/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Yamnaya Steppe', 'Yamnaya Steppe');
        return pickRegionalPreset('south_asia', epoch, 'Indus Periphery (IVC)', 'Indus Periphery (Shahr-i-Sokhta IVC)');
      }
      if (/mycenaean|minoan|aegean/i.test(prof)) return pick('Aegean BA', 'Minoan & Mycenaean BA');
      if (/anatolian|levantine|mesopotamian/i.test(prof)) return pick('Anatolian & Levantine BA', 'Anatolian & Levantine BA');
      if (/sintashta|andronovo/i.test(prof)) return pick('Yamnaya Steppe', 'Sintashta Steppe BA');
      if (/yamnaya|steppe/i.test(prof)) return pick('Yamnaya Steppe', 'Yamnaya Steppe');
      if (/bell_beaker/i.test(prof)) return pick('Bell Beaker', 'Bell Beaker (Central Europe)');
      if (/corded_ware/i.test(prof)) return pick('Corded Ware', 'Corded Ware (Central)');
      if (/baltic/i.test(prof)) return pick('Baltic BA', 'Baltic Bronze Age');
      if (/iberian/i.test(prof)) return pick('Iberian BA', 'Iberian Argaric BA');
      if (/italic|nuragic|sicani/i.test(prof)) return pick('Italic & Nuragic BA', 'Italic & Nuragic BA');
      if (/balkan|carpathian/i.test(prof)) return pick('Balkan & Carpathian BA', 'Carpathian-Balkan BA');
    }
    if (/funnelbeaker|\(trb\)|_trb/i.test(lower)) return null;
    if (/globular_amphora/i.test(lower)) return null;
    if (/single_grave|battle_axe/i.test(lower)) return pick('Corded Ware', 'Single Grave / Battle Axe');
    if (/corded_ware|fatyanovo/i.test(lower)) return pick('Corded Ware', 'Corded Ware (Central)');
    if (/bell_beaker/i.test(lower)) {
      if (geoArea === 'nw_europe') return pick('Bell Beaker', 'Bell Beaker (Lower Rhine)');
      if (geoArea === 'british_isles') return pick('Bell Beaker', 'Bell Beaker (North Sea / Britain)');
      if (geoArea === 'west_europe' || geoArea === 'iberia') return pick('Bell Beaker', 'Bell Beaker (Western Europe)');
      return pick('Bell Beaker', 'Bell Beaker (Central Europe)');
    }
    if (/sintashta|andronovo|petrovka|potapovka|srubnaya|abashevo/i.test(lower)) return pick('Yamnaya Steppe', 'Sintashta Steppe BA');
    if (
      /yamnaya|catacomb|poltavka|afanasievo|sredni_stog|usatov[eo]|kvityana|multi-cordoned|lola|slobodzeya|crihana|cernavoda/i.test(lower) ||
      geoArea === 'steppe_west'
    ) {
      return pick('Yamnaya Steppe', 'Yamnaya Steppe');
    }
    if (/urnfield|lusatian|knoviz/i.test(lower)) return pick('Lusatian & Urnfield', 'Urnfield & Lusatian LBA');
    if (/unetice/i.test(lower)) return pick('Unetice & Nordic BA', 'Unetice EBA');
    if (geoArea === 'nordic') return pick('Unetice & Nordic BA', 'Nordic Bronze Age');
    if (geoArea === 'aegean') return pick('Aegean BA', 'Minoan & Mycenaean BA');
    if (geoArea === 'italy') return pick('Italic & Nuragic BA', 'Italic & Nuragic BA');
    if (geoArea === 'iberia') return pick('Iberian BA', 'Iberian Argaric BA');
    if (geoArea === 'baltic_finnic') return pick('Baltic BA', 'Baltic Bronze Age');
    if (geoArea === 'anatolia' || geoArea === 'levant_arabia') return pick('Anatolian & Levantine BA', 'Anatolian & Levantine BA');
    if (geoArea === 'balkans' || geoArea === 'carpathian') return pick('Balkan & Carpathian BA', 'Carpathian-Balkan BA');
    if (geoArea === 'british_isles' || geoArea === 'west_europe' || geoArea === 'nw_europe') {
      return pick('Central & Atlantic BA', 'Atlantic Bronze Age');
    }
    return pick('Central & Atlantic BA', 'Alpine-Central BA');
  }

  if (epoch === 'iron_age') {
    const profMatch = rawKey.match(/\(([^)]*Profile[^)]*)\)/i);
    const prof = profMatch ? profMatch[1].toLowerCase() : '';
    if (prof) {
      if (/north_african/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Punic-Levantine', 'Punic & Levantine');
        return pickRegionalPreset('mena', epoch, 'North African & Egyptian IA', 'Punic & Amazigh North Africa IA');
      }
      if (/sub-saharan|african/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Punic-Levantine', 'Punic & Levantine');
        return pickRegionalPreset('sub_saharan_africa', epoch, 'East & Southern African Bantu IA', 'East African Iron Age & Swahili');
      }
      if (/east_asian/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Steppe Iranic', 'Sarmatian');
        return pickRegionalPreset('east_asia', epoch, 'Han & Warring States', 'Central & Shandong Han Dynasty');
      }
      if (/caucasian|iranian_plateau/i.test(prof)) {
        if (lat > 45) return pickEuroUnpromoted('Anatolian IA', 'Anatolian IA & Hellenistic');
        return pickRegionalPreset('mena', epoch, 'Caucasian IA', 'Urartian & South Caucasus IA');
      }
      if (/etruscan/i.test(prof)) return pick('Italic', 'Etruscan');
      if (/italic|latin|sicani/i.test(prof) && !/greek|east_med|anatolian|levantine/i.test(prof)) {
        return /sicani/i.test(prof) ? pick('Italic', 'Sicani & Insular Italic') : pick('Italic', 'Latin & Italic');
      }
      if (/classical_greek|greek|hellenistic/i.test(prof) && !/punic|levantine/i.test(prof)) {
        return pick('Hellenic', 'Classical & Hellenistic Greek');
      }
      if (/anatolian|east_med/i.test(prof) && !/levantine|punic/i.test(prof)) {
        return pick('Anatolian IA', 'Anatolian IA & Hellenistic');
      }
      if (/punic|levantine|phoenician|mesopotamian|syrio/i.test(prof)) {
        return pick('Punic-Levantine', 'Punic & Levantine');
      }
      if (/balto-slavic|slavic/i.test(prof)) return pick('Slavic', 'Early Slavic');
      if (/baltic/i.test(prof)) return pick('Baltic', 'Baltic Iron Age');
      if (/uralic|finnic/i.test(prof)) return pick('Finnic', 'Finnic / Uralic IA');
      if (/steppe_iranic|sarmatian|scythian|steppe/i.test(prof)) return pick('Steppe Iranic', 'Sarmatian');
      if (/iberian|catalonia_ia|west_med/i.test(prof)) {
        const [ibP, ibS] = classifyIronAgeIberianSubgroup(lower, country, lat, lon);
        return pick(ibP, ibS);
      }
      if (/central_med/i.test(prof)) return pick('Italic', 'Sicani & Insular Italic');
      if (/paleo-balkan|balkan|north_adriatic|illyrian|thracian/i.test(prof)) {
        if (/thrac/i.test(prof) || country === 'Bulgaria') return pick('Paleo-Balkan', 'Thracian');
        if (/illyr|adriatic/i.test(prof) || country === 'Albania' || country === 'Croatia') {
          return pick('Paleo-Balkan', 'Illyrian');
        }
        return pick('Paleo-Balkan', 'Dacian / North Paleo-Balkan');
      }
      if (/norse|scandinavian|northern_euro|germanic/i.test(prof)) {
        if (geoArea === 'nordic') return pick('Germanic', 'North Germanic');
        if (geoArea === 'nw_europe') return pick('Germanic', 'West Germanic (Weser-Rhine)');
        if (geoArea === 'central_east_europe' || geoArea === 'balkans' || geoArea === 'carpathian') {
          return pick('Germanic', 'East Germanic');
        }
        return pick('Germanic', 'North Germanic');
      }
      if (/northwest_euro|western_euro|central_euro|gallic|alpine|celtic|insular/i.test(prof)) {
        if (geoArea === 'nordic' || geoArea === 'nw_europe') return pick('Germanic', 'West Germanic (Weser-Rhine)');
        if (geoArea === 'british_isles') {
          return pick(
            'Insular Celtic',
            country === 'Ireland' || country === 'Scotland'
              ? 'Gaelic & Pictish (Scotland & Ireland)'
              : 'Brythonic (Britain & Wales)',
          );
        }
        if (geoArea === 'west_europe') return pick('Continental Celtic', 'Gaulish (La Tene)');
        return pick('Continental Celtic', 'Hallstatt & Central Celtic');
      }
    }
    if (/lusatian/i.test(lower)) return pick('Lusatian', 'Lusatian (Early IA)');
    if (/sarmatian|scythian|cimmerian|steppe_iranic/i.test(lower) || geoArea === 'steppe_west') {
      return pick('Steppe Iranic', 'Sarmatian');
    }
    if (/punic|phoenician|philistine/i.test(lower) || geoArea === 'levant_arabia') {
      return pick('Punic-Levantine', 'Punic & Levantine');
    }
    if (geoArea === 'anatolia') return pick('Anatolian IA', 'Anatolian IA & Hellenistic');
    if (geoArea === 'aegean' || /greek|hellenistic|classical/i.test(lower) && geoArea === 'italy' && /himera|sicily/i.test(lower)) {
      return pick('Hellenic', 'Classical & Hellenistic Greek');
    }
    if (/etruscan/i.test(lower)) return pick('Italic', 'Etruscan');
    if (/sicani|sicily|sardinia|nuragic/i.test(lower) && geoArea === 'italy') return pick('Italic', 'Sicani & Insular Italic');
    if (geoArea === 'italy') return pick('Italic', 'Latin & Italic');
    if (/celtiberian|cantabri|portugal_centro_roman|spain_ia_celt|spain_lia_i19987|spain_lia_i19990|spain_lia_i19991/i.test(lower)) {
      return pick('Continental Celtic', 'Celtiberian');
    }
    if (geoArea === 'iberia') {
      const [ibP, ibS] = classifyIronAgeIberianSubgroup(lower, country, lat, lon);
      return pick(ibP, ibS);
    }
    if (/wielbark|przeworsk/i.test(lower)) return pick('Germanic', 'East Germanic');
    if (geoArea === 'nordic') return pick('Germanic', 'North Germanic');
    if (geoArea === 'nw_europe') return pick('Germanic', 'West Germanic (Weser-Rhine)');
    if (geoArea === 'british_isles') {
      return pick(
        'Insular Celtic',
        country === 'Ireland' || country === 'Scotland'
          ? 'Gaelic & Pictish (Scotland & Ireland)'
          : 'Brythonic (Britain & Wales)',
      );
    }
    if (geoArea === 'west_europe') return pick('Continental Celtic', 'Gaulish (La Tene)');
    if (/hallstatt|la_tene/i.test(lower) || geoArea === 'alpine' || geoArea === 'central_europe') {
      return pick('Continental Celtic', 'Hallstatt & Central Celtic');
    }
    if (geoArea === 'germanic_central') {
      if (/hallstatt|la_tene|celtic/i.test(lower)) return pick('Continental Celtic', 'Hallstatt & Central Celtic');
      return pick('Germanic', 'West Germanic (Elbe)');
    }
    if (geoArea === 'baltic_finnic') {
      if (country === 'Finland' || /finnic|uralic/i.test(lower)) return pick('Finnic', 'Finnic / Uralic IA');
      return pick('Baltic', 'Baltic Iron Age');
    }
    if (geoArea === 'east_europe' || geoArea === 'central_east_europe') {
      if (/ryazanoka|tarandgraves|ivanovo_ia|semiluk|finnic|uralic/i.test(lower)) return pick('Finnic', 'Finnic / Uralic IA');
      if (/balto-slavic|slav/i.test(lower)) return pick('Slavic', 'Early Slavic');
      return pick('Slavic', 'Early Slavic');
    }
    if (geoArea === 'balkans' || geoArea === 'carpathian') {
      if (country === 'Bulgaria' || /thrac/i.test(lower)) return pick('Paleo-Balkan', 'Thracian');
      if (country === 'Albania' || country === 'Croatia' || country === 'Montenegro' || /illyr/i.test(lower)) {
        return pick('Paleo-Balkan', 'Illyrian');
      }
      return pick('Paleo-Balkan', 'Dacian / North Paleo-Balkan');
    }
  }

  if (epoch === 'migration') {
    const profMatch = rawKey.match(/\(([^)]*Profile[^)]*)\)/i);
    const prof = profMatch ? profMatch[1].toLowerCase() : '';
    // Honor explicit genetic profile tags in multi-ethnic Migration-period cemeteries (Avar, Late Antique Roman, Lombard)
    if (prof) {
      if (/avar|east_asian|turanian|steppe|sarmatian|hun/i.test(prof)) {
        return pick('Avar & Steppe', 'Avar Steppe');
      }
      if (/balto-slavic|slavic/i.test(prof)) {
        return pick(
          'Slavic',
          geoArea === 'east_europe'
            ? 'Eastern Early Slavic (Antes)'
            : geoArea === 'balkans' || geoArea === 'carpathian' || country === 'Austria'
              ? 'Southern Early Slavic (Sclaveni)'
              : 'Western Early Slavic (Venethi)',
        );
      }
      if (/finnic|uralic/i.test(prof)) {
        return pick(
          'Finnic',
          /mazunin|kushnarenkovo|nevolino|perm|volga|udmurt|bashkir|mordov/i.test(lower)
            ? 'Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)'
            : 'Baltic-Finnic & Saami (Levanluhta)',
        );
      }
      if (/east_med|anatolian|levantine|mesopotamian/i.test(prof)) {
        return pick('Late Antique Anatolia', 'Byzantine Anatolia');
      }
      if (/alpine/i.test(prof)) {
        return pick('Italic Roman', 'Alpine Roman');
      }
      if (/central_med|west_med|north_adriatic|italic|iberian/i.test(prof)) {
        if (geoArea === 'iberia') return pick('Iberian', 'Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)');
        return pick('Italic Roman', classifyMigrationItalicSubgroup(`${lower} ${prof}`, lat));
      }
      if (/paleo-balkan|balkan|carpathian_basin/i.test(prof)) {
        return pick('Balkan & Daco-Roman', 'Balkan Roman');
      }
      if (/norse|scandinavian|northern_euro|northwest_euro|western_euro|central_euro|germanic|gallic/i.test(prof)) {
        if (geoArea === 'nordic') return pick('Germanic', 'North Germanic');
        if (geoArea === 'british_isles' || /anglo-saxon|frisian|saxon/i.test(lower)) {
          return pick('Germanic', 'West Germanic (North Sea)');
        }
        if (geoArea === 'nw_europe' || geoArea === 'west_europe' || /merovingian|frankish/i.test(lower)) {
          return pick('Germanic', 'West Germanic (Weser-Rhine)');
        }
        if (geoArea === 'carpathian' || geoArea === 'balkans') {
          return pick('Germanic', 'East Germanic');
        }
        return pick('Germanic', 'West Germanic (Elbe)');
      }
    }
    if (/avar|hun|steppe|east_asian-mixed|sarmatian/i.test(lower) || geoArea === 'steppe_west') {
      return pick('Avar & Steppe', 'Avar Steppe');
    }
    if (geoArea === 'anatolia' || /byzantine/i.test(lower)) return pick('Late Antique Anatolia', 'Byzantine Anatolia');
    if (/early_slav|balto-slavic|slavic_profile|south_slavic/i.test(lower)) {
      return pick(
        'Slavic',
        geoArea === 'east_europe'
          ? 'Eastern Early Slavic (Antes)'
          : geoArea === 'balkans' || geoArea === 'carpathian' || country === 'Austria'
            ? 'Southern Early Slavic (Sclaveni)'
            : 'Western Early Slavic (Venethi)',
      );
    }
    if (/ostrogoth|gepid|visigoth/i.test(lower)) return pick('Germanic', 'East Germanic');
    if (/anglo-saxon|frisian|saxon/i.test(lower)) return pick('Germanic', 'West Germanic (North Sea)');
    if (/lombard|langobard|thuringian|alemannic|bavarian|bajuwar/i.test(lower)) {
      return pick('Germanic', 'West Germanic (Elbe)');
    }
    if (/frankish|merovingian/i.test(lower) || geoArea === 'nw_europe' || geoArea === 'west_europe') {
      return pick('Germanic', 'West Germanic (Weser-Rhine)');
    }
    if (geoArea === 'nordic') return pick('Germanic', 'North Germanic');
    if (geoArea === 'british_isles') {
      if (/pict|sub-roman|briton|celtic|insular/i.test(lower) || country === 'Scotland' || country === 'Ireland' || country === 'Wales') {
        return pick(
          'Insular Celtic',
          country === 'Ireland' || country === 'Scotland'
            ? 'Gaelic & Pictish (Scotland & Ireland)'
            : 'Brythonic (Britain & Wales)',
        );
      }
      return pick('Germanic', 'West Germanic (North Sea)');
    }
    if (geoArea === 'germanic_central') return pick('Germanic', 'West Germanic (Elbe)');
    if (geoArea === 'alpine') return pick('Italic Roman', 'Alpine Roman');
    if (geoArea === 'italy') {
      return pick('Italic Roman', classifyMigrationItalicSubgroup(lower, lat));
    }
    if (geoArea === 'iberia') {
      return pick(
        'Iberian',
        /basque|vascon|navarr|cantabr|astur|galic|burgos/i.test(lower)
          ? 'Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)'
          : /catal|valenc|aragon|balear/i.test(lower)
            ? 'Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)'
            : 'Southern & Atlantic Hispano-Roman (Baetica / Lusitania)',
      );
    }
    if (geoArea === 'baltic_finnic') {
      if (country === 'Finland' || /finnic|uralic/i.test(lower)) {
        return pick(
          'Finnic',
          /mazunin|kushnarenkovo|nevolino|perm|volga|udmurt|bashkir|mordov/i.test(lower)
            ? 'Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)'
            : 'Baltic-Finnic & Saami (Levanluhta)',
        );
      }
      return pick('Baltic', 'Baltic Iron Age');
    }
    if (geoArea === 'balkans' || geoArea === 'aegean' || geoArea === 'carpathian') {
      return pick('Balkan & Daco-Roman', 'Balkan Roman');
    }
    if (geoArea === 'east_europe' || geoArea === 'central_east_europe' || geoArea === 'central_europe') {
      return pick(
        'Slavic',
        geoArea === 'east_europe' ? 'Eastern Early Slavic (Antes)' : 'Western Early Slavic (Venethi)',
      );
    }
  }

  if (epoch === 'medieval') {
    const profMatch = rawKey.match(/\(([^)]*Profile[^)]*)\)/i);
    const prof = profMatch ? profMatch[1].toLowerCase() : '';
    if (prof) {
      if (/steppe|turanian|east_asian|conqueror|magyar|golden_horde|avar/i.test(prof)) {
        return pick('Medieval Steppe / Magyar', 'Early Magyar Conquerors');
      }
      if (/east_med|anatolian|byzantine|levantine/i.test(prof)) {
        return pick('Medieval Byzantine & Greek', 'Medieval Byzantine');
      }
      if (/balto-slavic|slavic/i.test(prof)) {
        if (geoArea === 'balkans') return pick('Medieval Slavic & Rus', 'Medieval South Slavic');
        if (geoArea === 'east_europe') return pick('Medieval Slavic & Rus', 'Medieval East Slavic');
        return pick('Medieval Slavic & Rus', 'Medieval West Slavic');
      }
      if (/finnic|uralic/i.test(prof)) {
        return pick('Medieval Baltic & Finnic', 'Medieval Finnic');
      }
      if (/baltic/i.test(prof)) {
        return pick('Medieval Baltic & Finnic', 'Medieval Baltic');
      }
      if (/norse|scandinavian|northern_euro/i.test(prof)) {
        if (country === 'Denmark') return pick('Viking / Norse', 'Medieval Danish');
        if (country === 'Sweden') return pick('Viking / Norse', 'Viking Swedish');
        if (country === 'Norway') return pick('Viking / Norse', 'Viking Norwegian');
        return pick('Viking / Norse', 'North Atlantic Norse');
      }
      if (/alpine/i.test(prof)) {
        return pick('Medieval Central Euro', 'Medieval Pannonian');
      }
      if (/western_euro|northwest_euro|central_euro/i.test(prof)) {
        if (geoArea === 'carpathian' || geoArea === 'central_europe' || geoArea === 'alpine') {
          return pick('Medieval Central Euro', 'Medieval Pannonian');
        }
        if (geoArea === 'british_isles') return pick('Medieval Insular', 'Medieval English');
        return pick('Medieval Western Euro', 'Medieval Low Countries');
      }
      if (/west_med|central_med|south_euro|north_adriatic|paleo-balkan|balkan/i.test(prof)) {
        if (geoArea === 'iberia') return pick('Medieval Iberian & Med', 'Medieval Iberian');
        return pick('Medieval Iberian & Med', 'Medieval Italian & Sicilian');
      }
    }
    if (/magyar|conqueror|arpadian|steppe|turanian|golden_horde|peceneg|cuman/i.test(lower) || geoArea === 'steppe_west') {
      return pick('Medieval Steppe / Magyar', 'Early Magyar Conquerors');
    }
    if (/ashkenazi|sephardic|jew/i.test(lower)) return pick('Medieval Iberian & Med', 'Medieval Ashkenazi & Sephardic');
    if (geoArea === 'anatolia' || /byzantine/i.test(lower)) return pick('Medieval Byzantine & Greek', 'Medieval Byzantine');
    if (geoArea === 'nordic') {
      if (country === 'Denmark') return pick('Viking / Norse', 'Medieval Danish');
      if (country === 'Sweden') return pick('Viking / Norse', 'Viking Swedish');
      if (country === 'Norway') return pick('Viking / Norse', 'Viking Norwegian');
      return pick('Viking / Norse', 'North Atlantic Norse');
    }
    if (geoArea === 'british_isles') {
      if (country === 'Ireland' || country === 'Scotland') return pick('Medieval Insular', 'Medieval Irish');
      return pick('Medieval Insular', 'Medieval English');
    }
    if (geoArea === 'nw_europe' || geoArea === 'west_europe' || geoArea === 'germanic_central' || geoArea === 'alpine') {
      if (/slav|elbe_slav/i.test(lower)) return pick('Medieval Slavic & Rus', 'Medieval West Slavic');
      if (/saxon|frisian/i.test(lower)) return pick('Medieval Western Euro', 'Medieval German');
      return pick('Medieval Western Euro', 'Medieval Low Countries');
    }
    if (geoArea === 'iberia') return pick('Medieval Iberian & Med', 'Medieval Iberian');
    if (country === 'Albania' || country === 'Romania') {
      return pick('Medieval Iberian & Med', 'Medieval Balkan Romance & Illyrian-Descended');
    }
    if (geoArea === 'italy' || geoArea === 'aegean') {
      return pick('Medieval Iberian & Med', 'Medieval Italian & Sicilian');
    }
    if (geoArea === 'baltic_finnic') {
      if (country === 'Finland' || /finnic|uralic/i.test(lower)) return pick('Medieval Baltic & Finnic', 'Medieval Finnic');
      return pick('Medieval Baltic & Finnic', 'Medieval Baltic');
    }
    if (geoArea === 'balkans') return pick('Medieval Slavic & Rus', 'Medieval South Slavic');
    if (geoArea === 'carpathian') return pick('Medieval Central Euro', 'Medieval Pannonian');
    if (geoArea === 'central_europe' || geoArea === 'central_east_europe') return pick('Medieval Slavic & Rus', 'Medieval West Slavic');
    if (geoArea === 'east_europe') return pick('Medieval Slavic & Rus', 'Medieval East Slavic');
  }

  // Fallback: match closest valid European preset group within this epoch if core centroids exist
  let best = null;
  let bestD = Infinity;
  for (const [k, centroid] of coreGroupCentroids.entries()) {
    if (!k.startsWith(`${epoch}|`)) continue;
    const [, pg, sg] = k.split('|');
    if (!validParents.has(pg) || !validSubgroups.has(sg)) continue;
    const d = euclidean(coords, centroid);
    if (d < bestD) {
      bestD = d;
      best = { parentGroup: pg, subgroup: sg, worldScope: 'europe', presetId: EPOCH_PRESET_ID[epoch], inEuropeanPreset: true };
    }
  }
  return best ?? pickRegionalPreset('mena', epoch, epoch === 'copper_bronze' ? 'Caucasian BA' : epoch === 'iron_age' ? 'Caucasian IA' : epoch === 'migration' ? 'Late Antique Caucasus' : 'Medieval Caucasus', epoch === 'copper_bronze' ? 'Kura-Araxes & South Caucasus BA' : epoch === 'iron_age' ? 'Urartian & South Caucasus IA' : epoch === 'migration' ? 'Chosroid & Arsacid South Caucasus' : 'Medieval South Caucasus');
}

// ============================================================================
// 5. Verified Primary Study + AADR Citation Mapper
// ============================================================================

function resolveAncientCitation(rawKey, epoch, country, geoArea) {
  const lower = rawKey.toLowerCase();

  // High-confidence site / horizon -> primary peer-reviewed study DOI in G25_CITATIONS
  if (/sint-truiden/i.test(lower)) return 'beneker2025';
  if (/cambridgeshire|st\._john|clopton|cherry_hinton/i.test(lower)) return 'hui2024';
  if (/erfurt/i.test(lower) && /jew|ashkenazi/i.test(lower)) return 'waldman2022';
  if (/tarrega/i.test(lower)) return 'pallaresvina2026';
  if (/segesta/i.test(lower)) return 'monnereau2024';
  if (/palkane/i.test(lower)) return 'nordfors2025';
  if (/lubeck/i.test(lower)) return 'haller2021';
  if (/cornaux/i.test(lower)) return 'laffranchi2024';
  if (/gomolava/i.test(lower)) return 'fibiger2026';
  if (/himera/i.test(lower)) return 'reitsema2022';
  if (/durotriges|winterbourne/i.test(lower)) return 'cassidy2025';
  if (/pict|lundin_links|balintore/i.test(lower)) return 'morez2023';
  if (/punic|carthage|kerkouane|motya|tharro/i.test(lower)) return 'ringbauer2025';
  if (/etruscan|tarquinia|vetulonia|chiusi|casenovole/i.test(lower)) return 'posth2021';
  if (/sardinia|nuragic/i.test(lower)) return 'marcus2020';
  if (/szolad|collegno|lombard|langobard/i.test(lower)) return 'amorim2018';
  if (/niederstotzingen|alemannic/i.test(lower)) return 'osullivan2018';
  if (/straubing|bajuwar|altenerding/i.test(lower)) return 'veeramah2018';
  if (/wielbark|kowalewko|maslomecz|pruszcz|czarnowko|przeworsk/i.test(lower)) return 'stolarek2023';
  if (/trzciniec|gustorzyn/i.test(lower)) return 'chylenski2023';
  if (/bell_beaker/i.test(lower)) return geoArea === 'nw_europe' ? 'olalde2026' : 'olalde2018';
  if (/funnelbeaker|\(trb\)/i.test(lower) && (country === 'Denmark' || country === 'Sweden')) return 'allentoft2024b';
  if (/battle_axe/i.test(lower)) return 'malmstrom2019';
  if (/yamnaya/i.test(lower) && (country === 'Russia' || country === 'Ukraine' || country === 'Hungary')) return 'haak2015';
  if (/sintashta|andronovo|afanasievo|karasuk|okunevo/i.test(lower)) return 'allentoft2015';
  if (/corded_ware|unetice/i.test(lower) && country === 'Czechia') return 'papac2021';
  if (/lech|bavaria/i.test(lower) && epoch === 'copper_bronze') return 'mittnik2019';
  if (/hallstatt/i.test(lower) && (country === 'Germany' || country === 'Austria' || country === 'Switzerland')) return 'gretzinger2024';
  if (/la_tene|gaul/i.test(lower) && country === 'France') return 'fischer2022';
  if (/anglo-saxon|frisian|drantum|dunum|anderten|hiddestorf|dover|sedgeford/i.test(lower)) return 'gretzinger2022';
  if (/viking/i.test(lower)) return 'margaryan2020';
  if (/early_slav|elbe_slav|niemcza|pohansko|steuden/i.test(lower)) return 'gretzinger2025';
  if (/avar/i.test(lower) && (country === 'Austria' || country === 'Hungary')) return 'wang2025';
  if (/conqueror|magyar|arpadian/i.test(lower) && country === 'Hungary') return 'maroti2022';
  if (/sarmatian/i.test(lower) && country === 'Hungary') return 'schutz2025';
  if (/scythian/i.test(lower) && (country === 'Ukraine' || country === 'Russia' || country === 'Moldova')) return 'andreeva2025';
  if (/saka|tasmola|wusun|kangju|xiongnu|turk/i.test(lower) && (country === 'Kazakhstan' || country === 'Kyrgyzstan')) return 'damgaard2018';
  if (/mycenaean|minoan|cycladic/i.test(lower)) return 'skourtanioti2023';
  if (/el_argar|argaric/i.test(lower)) return 'villalbamouco2021';
  if (/kura-araxes|maykop|trialeti/i.test(lower)) return 'wang2019caucasus';

  // Regional primary studies verified via Crossref
  if (country === 'Denmark' && epoch === 'iron_age') return 'mccoll2026';
  if (country === 'Sweden' && (epoch === 'iron_age' || epoch === 'migration')) return 'rodriguezvarela2023';
  if (country === 'Portugal') return 'rocarada2025';
  if (country === 'Spain') return 'olalde2019';
  if (country === 'France') return 'brunel2020';
  if (country === 'Switzerland' && epoch === 'copper_bronze') return 'furtwangler2020';
  if (country === 'England' || country === 'Scotland' || country === 'Wales') {
    if (epoch === 'copper_bronze') return 'patterson2022';
    if (epoch === 'iron_age') return 'cassidy2025';
    if (epoch === 'migration') return 'gretzinger2022';
  }
  if (country === 'Italy') {
    if (lower.includes('lazio') || lower.includes('roman')) return 'antonio2019';
    if (epoch === 'iron_age') return 'moots2023';
  }
  if ((country === 'Croatia' || country === 'Serbia' || country === 'Montenegro' || country === 'Bosnia & Herzegovina' || country === 'North Macedonia') && (epoch === 'migration' || epoch === 'medieval')) {
    return 'olalde2023';
  }
  if (country === 'Greece' || country === 'Albania' || country === 'Bulgaria' || country === 'Turkey') {
    if (country === 'Turkey' && epoch === 'copper_bronze') return 'skourtanioti2020';
    return 'lazaridis2022';
  }
  if (country === 'Israel' || country === 'Jordan' || country === 'Lebanon') {
    if (epoch === 'copper_bronze') return 'agranat2020';
    return 'lazaridis2022';
  }
  if (geoArea === 'caucasus') return 'wang2019caucasus';
  if (country === 'Estonia' || country === 'Latvia' || country === 'Lithuania') return 'saag2019';
  if (country === 'Finland') return 'lamnidis2018';
  if (country === 'Mongolia') return 'jeong2020';
  if (country === 'Japan') return 'cooke2021';
  if (country === 'China' && (/fujian|shandong|guangxi|linzi|xitoucun/i.test(lower))) return 'yang2020ea';
  if (country === 'China' || country === 'Tibet' || country === 'Taiwan' || country === 'Korea') {
    return 'wang2021eas';
  }
  if (country === 'Vietnam' || country === 'Indonesia') return 'lipson2018sea';
  if (country === 'Thailand' || country === 'Laos' || country === 'Malaysia' || country === 'Myanmar') return 'mccoll2018sea';
  if (country === 'Vanuatu' || country === 'Tonga' || country === 'Solomon Islands' || country === 'Papua New Guinea') {
    return 'skoglund2016oc';
  }
  if (country === 'Iran' && /seh_gabi|hajji_firuz|ganj_dareh/i.test(lower)) return 'lazaridis2016';
  if (country === 'Pakistan' || country === 'India' || country === 'Iran' || country === 'Turkmenistan' || country === 'Uzbekistan' || country === 'Tajikistan' || country === 'Afghanistan') {
    return 'narasimhan2019';
  }
  if (country === 'Morocco' && /kelif|kaf_taht|ifri/i.test(lower)) return 'simoes2023';
  if (country === 'Morocco' || country === 'Canary Islands' || country === 'Algeria' || country === 'Tunisia') {
    return 'fregel2018';
  }
  if (country === 'Cameroon') return 'lipson2020afr';
  if (country === 'Kenya' || country === 'Tanzania') return 'prendergast2019';
  if (country === 'Ethiopia' || country === 'Malawi' || country === 'South Africa') return 'skoglund2017afr';
  if (geoArea === 'east_africa' || geoArea === 'west_central_africa' || geoArea === 'south_africa') {
    return 'lipson2022';
  }
  if (country === 'United States' || country === 'Canada') return 'morenomayar2018';
  if (country === 'Peru' || country === 'Bolivia' || country === 'Chile') return 'nakatsuka2020';
  if (geoArea === 'south_america' || geoArea === 'mesoamerica' || geoArea === 'americas_carib') return 'posth2018';

  return 'mallick2024aadr';
}

// ============================================================================
// 6. Statistical Centroid Outlier Gate
// ============================================================================

function computeMeanVector(vecs) {
  const out = new Array(25).fill(0);
  if (vecs.length === 0) return out;
  for (const v of vecs) {
    for (let k = 0; k < 25; k++) out[k] += v[k];
  }
  for (let k = 0; k < 25; k++) out[k] /= vecs.length;
  return out;
}

/** Compute robust trimmed centroid (median per axis, then mean of inner 80% closest to median). */
function computeTrimmedCentroid(vecs) {
  if (vecs.length <= 2) return computeMeanVector(vecs);
  const med = new Array(25);
  for (let k = 0; k < 25; k++) {
    const col = vecs.map(v => v[k]).sort((a, b) => a - b);
    med[k] = col[Math.floor(col.length / 2)];
  }
  const scored = vecs
    .map(v => ({ v, d: euclidean(v, med) }))
    .sort((a, b) => a.d - b.d);
  const keepCount = Math.max(2, Math.ceil(scored.length * 0.8));
  return computeMeanVector(scored.slice(0, keepCount).map(x => x.v));
}

function makeUniqueId(prefix, rawKey, usedIds) {
  const slug = rawKey
    .replace(/_\(n=\d+\)/gi, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 44);
  let id = `${prefix}_${slug || 'sample'}`;
  let idx = 2;
  while (usedIds.has(id)) {
    id = `${prefix}_${slug.slice(0, 39)}_${idx}`;
    idx += 1;
  }
  usedIds.add(id);
  return id;
}

function formatDisplay(rawKey) {
  return rawKey
    .replace(/_\(n=\d+\)/gi, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================================================
// 7. Main Pipeline
// ============================================================================

function parseCliArgs(argv) {
  const args = { modern: process.env.G25_MAKEDONAS_MODERN ?? '', ancient: process.env.G25_MAKEDONAS_ANCIENT ?? '', out: DEFAULT_OUT, dryRun: false, verbose: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--modern' && i + 1 < argv.length) args.modern = argv[++i];
    else if (t === '--ancient' && i + 1 < argv.length) args.ancient = argv[++i];
    else if (t === '--out' && i + 1 < argv.length) args.out = path.resolve(argv[++i]);
    else if (t === '--dry-run') args.dryRun = true;
    else if (t === '--verbose') args.verbose = true;
  }
  return args;
}

function main() {
  const cli = parseCliArgs(process.argv.slice(2));
  if (!cli.modern || !cli.ancient) {
    console.error('Usage: node scripts/build-extended-corpus.mjs --modern <path> --ancient <path> [--out src/extendedCorpus.ts] [--dry-run]');
    process.exit(1);
  }

  const modernInput = parseG25File(cli.modern);
  const ancientInput = parseG25File(cli.ancient);

  let rejectedQuality = modernInput.badFormat + ancientInput.badFormat;
  let rejectedEpoch = 0;
  let rejectedDedup = 0;
  let rejectedGeocode = 0;
  let rejectedOutliers = 0;

  // Build core lookup tables (never mutated)
  const usedModernIds = new Set(MODERN_POPULATIONS.map(p => p.id));
  const usedModernRaw = new Set(MODERN_POPULATIONS.map(p => p.rawKey));
  const usedModernNorm = new Set(MODERN_POPULATIONS.map(p => normalizeName(p.rawKey)));

  const usedAncientIds = new Set(ANCIENT_COHORTS.map(c => c.id));
  const usedAncientRaw = new Set(ANCIENT_COHORTS.map(c => c.rawKey));
  const usedAncientNorm = new Set(ANCIENT_COHORTS.map(c => normalizeName(c.rawKey)));

  // Build core ancient centroids by (epoch, parentGroup) and (epoch, parentGroup, subgroup)
  const coreByEpochParent = new Map();
  const coreByEpochSub = new Map();
  const coreAncientByEpochCountry = new Map();

  for (const c of ANCIENT_COHORTS) {
    const ep = c.epoch ?? Object.entries(EPOCH_PRESET_ID).find(([, pid]) => c.models.includes(pid))?.[0];
    if (!ep) continue;
    const scope = c.worldScope ?? 'europe';
    const pk = `${scope}|${ep}|${c.parentGroup}`;
    if (!coreByEpochParent.has(pk)) coreByEpochParent.set(pk, []);
    coreByEpochParent.get(pk).push(c.coords);

    if (scope === 'europe') {
      const sk = `${ep}|${c.parentGroup}|${c.subgroup}`;
      if (!coreByEpochSub.has(sk)) coreByEpochSub.set(sk, []);
      coreByEpochSub.get(sk).push(c.coords);
    }

    const ck = `${ep}|${c.region.toLowerCase()}`;
    if (!coreAncientByEpochCountry.has(ck)) coreAncientByEpochCountry.set(ck, []);
    coreAncientByEpochCountry.get(ck).push(c.coords);
  }

  const coreParentCentroids = new Map();
  for (const [k, vecs] of coreByEpochParent.entries()) coreParentCentroids.set(k, computeMeanVector(vecs));
  const coreSubCentroids = new Map();
  for (const [k, vecs] of coreByEpochSub.entries()) coreSubCentroids.set(k, computeMeanVector(vecs));

  const coreModernByCountry = new Map();
  for (const m of MODERN_POPULATIONS) {
    const ck = m.country.toLowerCase();
    if (!coreModernByCountry.has(ck)) coreModernByCountry.set(ck, []);
    coreModernByCountry.get(ck).push(m.coords);
  }

  // ---- Pass 1: Candidate Modern Populations ----
  const modCandidates = [];
  const unmappedModPrefixes = new Map();
  const seenModCoords = [];

  for (const row of modernInput.rows) {
    const norm = vecNorm(row.coords);
    if (norm < 0.06 || norm > 0.85 || QUALITY_REJECT_RE.test(row.rawKey)) {
      rejectedQuality += 1;
      continue;
    }
    const nName = normalizeName(row.rawKey);
    if (usedModernRaw.has(row.rawKey) || usedModernNorm.has(nName)) {
      rejectedDedup += 1;
      continue;
    }
    const geo = geocodeModern(row.rawKey);
    if (!geo) {
      rejectedGeocode += 1;
      const pref = row.rawKey.split('_')[0];
      unmappedModPrefixes.set(pref, (unmappedModPrefixes.get(pref) ?? 0) + 1);
      continue;
    }
    // Check < 0.0005 distance to same-country core modern population
    const sameCountryCore = coreModernByCountry.get(geo.country.toLowerCase()) ?? [];
    if (sameCountryCore.some(cv => euclidean(row.coords, cv) < 0.0005)) {
      rejectedDedup += 1;
      continue;
    }
    // Check exact intra-extended duplicate
    if (seenModCoords.some(sv => euclidean(row.coords, sv) < 1e-6)) {
      rejectedDedup += 1;
      continue;
    }
    usedModernRaw.add(row.rawKey);
    usedModernNorm.add(nName);
    seenModCoords.push(row.coords);

    const nMatch = row.rawKey.match(/_\(n=(\d+)\)/i);
    modCandidates.push({
      rawKey: row.rawKey,
      display: formatDisplay(row.rawKey),
      country: geo.country,
      macroGroup: geo.macroGroup,
      subgroup: geo.subgroup,
      worldScope: geo.worldScope,
      subRegion: geo.subRegion,
      lat: geo.lat,
      lon: geo.lon,
      n: nMatch ? Number.parseInt(nMatch[1], 10) : null,
      citationId: geo.citationId,
      coords: row.coords,
    });
  }

  // Statistical outlier gate for Modern candidates (by subRegion centroid)
  const modSubBuckets = new Map();
  for (const item of modCandidates) {
    if (!modSubBuckets.has(item.subRegion)) modSubBuckets.set(item.subRegion, []);
    modSubBuckets.get(item.subRegion).push(item.coords);
  }
  const modSubCentroids = new Map();
  for (const [sr, vecs] of modSubBuckets.entries()) {
    modSubCentroids.set(sr, computeTrimmedCentroid(vecs));
  }

  const EUROPEAN_SUBREGIONS = new Set([
    'north_europe', 'west_south_europe', 'east_med_europe', 'balkan_europe',
    'east_central_europe', 'finnic_baltic', 'uralic_north',
  ]);
  const keptModern = [];
  for (const item of modCandidates) {
    const centroid = modSubCentroids.get(item.subRegion);
    const maxDist = EUROPEAN_SUBREGIONS.has(item.subRegion) ? 0.14 : 0.22;
    if (centroid && euclidean(item.coords, centroid) > maxDist) {
      rejectedOutliers += 1;
      continue;
    }
    keptModern.push({
      id: makeUniqueId('xmod', item.rawKey, usedModernIds),
      rawKey: item.rawKey,
      display: item.display,
      country: item.country,
      macroGroup: item.macroGroup,
      subgroup: item.subgroup,
      worldScope: item.worldScope,
      lat: item.lat,
      lon: item.lon,
      n: item.n,
      citationId: item.citationId,
      coords: item.coords,
    });
  }
  applySpiralOffsets(keptModern);

  // ---- Pass 2: Candidate Ancient Cohorts ----
  const ancCandidates = [];
  const unmappedAncPrefixes = new Map();
  const seenAncByEpoch = { copper_bronze: [], iron_age: [], migration: [], medieval: [] };

  for (const row of ancientInput.rows) {
    const norm = vecNorm(row.coords);
    if (norm < 0.06 || norm > 0.85 || QUALITY_REJECT_RE.test(row.rawKey)) {
      rejectedQuality += 1;
      continue;
    }
    const geo = geocodeAncient(row.rawKey);
    if (!geo) {
      rejectedGeocode += 1;
      const pref = row.rawKey.split('_')[0];
      unmappedAncPrefixes.set(pref, (unmappedAncPrefixes.get(pref) ?? 0) + 1);
      continue;
    }
    const epoch = classifyAncientEpoch(row.rawKey, geo.geoArea);
    if (!epoch) {
      rejectedEpoch += 1;
      continue;
    }
    const nName = normalizeName(row.rawKey);
    if (usedAncientRaw.has(row.rawKey) || usedAncientNorm.has(nName)) {
      rejectedDedup += 1;
      continue;
    }
    const sameEpochCountryCore = coreAncientByEpochCountry.get(`${epoch}|${geo.country.toLowerCase()}`) ?? [];
    if (sameEpochCountryCore.some(cv => euclidean(row.coords, cv) < 0.0005)) {
      rejectedDedup += 1;
      continue;
    }
    if (seenAncByEpoch[epoch].some(sv => euclidean(row.coords, sv) < 1e-6)) {
      rejectedDedup += 1;
      continue;
    }

    const tax = classifyAncientTaxonomy(row.rawKey, epoch, geo.geoArea, geo.country, coreSubCentroids, row.coords, geo.lat, geo.lon);
    if (!tax) {
      rejectedQuality += 1;
      continue;
    }
    const citationId = resolveAncientCitation(row.rawKey, epoch, geo.country, geo.geoArea);
    if (!Object.hasOwn(G25_CITATIONS, citationId)) {
      throw new Error(`Unverified citationId "${citationId}" for ${row.rawKey}`);
    }

    usedAncientRaw.add(row.rawKey);
    usedAncientNorm.add(nName);
    seenAncByEpoch[epoch].push(row.coords);

    ancCandidates.push({
      rawKey: row.rawKey,
      display: formatDisplay(row.rawKey),
      parentGroup: tax.parentGroup,
      subgroup: tax.subgroup,
      worldScope: tax.worldScope,
      presetId: tax.presetId,
      inEuropeanPreset: tax.inEuropeanPreset,
      region: geo.country,
      country: geo.country,
      period: EPOCH_PERIOD_LABEL[epoch],
      dateRange: EPOCH_DATE_FALLBACK[epoch],
      n: parseN(row.rawKey),
      lat: geo.lat,
      lon: geo.lon,
      citationId,
      epoch,
      models: tax.presetId ? [tax.presetId] : [],
      coords: row.coords,
    });
  }

  // Build trimmed centroids for regional ancient subgroups (and fallback European groups)
  const globalAncBuckets = new Map();
  for (const item of ancCandidates) {
    const k = `${item.worldScope}|${item.epoch}|${item.subgroup}`;
    if (!globalAncBuckets.has(k)) globalAncBuckets.set(k, []);
    globalAncBuckets.get(k).push(item.coords);
  }
  const globalAncCentroids = new Map();
  for (const [k, vecs] of globalAncBuckets.entries()) {
    globalAncCentroids.set(k, computeTrimmedCentroid(vecs));
  }

  // Build per-preset core parent centroids for regional purity checks
  const coreByPresetParent = new Map();
  for (const c of ANCIENT_COHORTS) {
    for (const pid of c.models) {
      const k = `${pid}|${c.parentGroup}`;
      if (!coreByPresetParent.has(k)) coreByPresetParent.set(k, []);
      coreByPresetParent.get(k).push(c.coords);
    }
  }
  const corePresetParentCentroids = new Map();
  for (const [k, vecs] of coreByPresetParent.entries()) {
    corePresetParentCentroids.set(k, computeMeanVector(vecs));
  }

  // Statistical G25 centroid outlier + preset taxonomy consistency gate for Ancient candidates
  const keptAncient = [];
  for (const item of ancCandidates) {
    let models = item.models;
    if (item.inEuropeanPreset) {
      const coreC = coreParentCentroids.get(`europe|${item.epoch}|${item.parentGroup}`);
      const fallbackC = globalAncCentroids.get(`europe|${item.epoch}|${item.subgroup}`);
      const refC = coreC ?? fallbackC;
      const assignedDist = refC ? euclidean(item.coords, refC) : 0;
      if (assignedDist > 0.14) {
        rejectedOutliers += 1;
        continue;
      }
      if (coreC && assignedDist > 0.085) {
        let bestOtherDist = Infinity;
        const prefix = `europe|${item.epoch}|`;
        for (const [k, otherC] of coreParentCentroids.entries()) {
          if (!k.startsWith(prefix)) continue;
          const otherParent = k.slice(prefix.length);
          if (otherParent === item.parentGroup) continue;
          const od = euclidean(item.coords, otherC);
          if (od < bestOtherDist) bestOtherDist = od;
        }
        if (bestOtherDist < assignedDist - 0.04) {
          models = [];
        }
      }
    } else {
      const corePresetC = item.presetId
        ? corePresetParentCentroids.get(`${item.presetId}|${item.parentGroup}`)
        : null;
      const subC = globalAncCentroids.get(`${item.worldScope}|${item.epoch}|${item.subgroup}`);
      const refC = corePresetC ?? subC;
      const assignedDist = refC ? euclidean(item.coords, refC) : 0;
      if (assignedDist > 0.22) {
        rejectedOutliers += 1;
        continue;
      }
      // Regional preset centroid purity gate: keep displaced individuals out of admixture presets
      if (corePresetC && item.presetId && assignedDist > 0.1) {
        let bestOtherDist = Infinity;
        const prefix = `${item.presetId}|`;
        for (const [k, otherC] of corePresetParentCentroids.entries()) {
          if (!k.startsWith(prefix)) continue;
          const otherParent = k.slice(prefix.length);
          if (otherParent === item.parentGroup) continue;
          const od = euclidean(item.coords, otherC);
          if (od < bestOtherDist) bestOtherDist = od;
        }
        if (bestOtherDist < assignedDist - 0.045) {
          models = [];
        }
      }
    }
    keptAncient.push({
      id: makeUniqueId(`x_${item.epoch.slice(0, 3)}`, item.rawKey, usedAncientIds),
      rawKey: item.rawKey,
      display: item.display,
      parentGroup: item.parentGroup,
      subgroup: item.subgroup,
      worldScope: item.worldScope,
      region: item.region,
      country: item.country,
      period: item.period,
      dateRange: item.dateRange,
      n: item.n,
      lat: item.lat,
      lon: item.lon,
      citationId: item.citationId,
      epoch: item.epoch,
      models,
      coords: item.coords,
    });
  }
  applySpiralOffsets(keptAncient);

  // ---- Citation Audit (Zero Orphans, Zero Unknowns) ----
  const usedCits = new Set();
  for (const c of ANCIENT_COHORTS) usedCits.add(c.citationId);
  for (const c of keptAncient) usedCits.add(c.citationId);
  for (const m of keptModern) usedCits.add(m.citationId);
  const allCits = Object.keys(G25_CITATIONS);
  const orphanCits = allCits.filter(id => !usedCits.has(id));
  const unknownCits = [...usedCits].filter(id => !Object.hasOwn(G25_CITATIONS, id));

  // ---- Summary Stats ----
  const coreByEpoch = {
    modern: MODERN_POPULATIONS.length,
    copper_bronze: ANCIENT_COHORTS.filter(c => (c.epoch ?? 'iron_age') === 'copper_bronze').length,
    iron_age: ANCIENT_COHORTS.filter(c => (c.epoch ?? 'iron_age') === 'iron_age').length,
    migration: ANCIENT_COHORTS.filter(c => (c.epoch ?? 'iron_age') === 'migration').length,
    medieval: ANCIENT_COHORTS.filter(c => (c.epoch ?? 'iron_age') === 'medieval').length,
  };
  const extByEpoch = {
    modern: keptModern.length,
    copper_bronze: keptAncient.filter(c => c.epoch === 'copper_bronze').length,
    iron_age: keptAncient.filter(c => c.epoch === 'iron_age').length,
    migration: keptAncient.filter(c => c.epoch === 'migration').length,
    medieval: keptAncient.filter(c => c.epoch === 'medieval').length,
  };
  const totalIndividuals =
    ANCIENT_COHORTS.reduce((a, c) => a + c.n, 0) +
    keptAncient.reduce((a, c) => a + c.n, 0) +
    MODERN_POPULATIONS.reduce((a, m) => a + (m.n ?? 1), 0) +
    keptModern.reduce((a, m) => a + (m.n ?? 1), 0);

  const stats = {
    coreModernCount: MODERN_POPULATIONS.length,
    extendedModernCount: keptModern.length,
    totalModernCount: MODERN_POPULATIONS.length + keptModern.length,
    coreAncientCount: ANCIENT_COHORTS.length,
    extendedAncientCount: keptAncient.length,
    totalAncientCount: ANCIENT_COHORTS.length + keptAncient.length,
    totalCombinedCount: MODERN_POPULATIONS.length + keptModern.length + ANCIENT_COHORTS.length + keptAncient.length,
    byEpoch: {
      modern: { core: coreByEpoch.modern, extended: extByEpoch.modern, total: coreByEpoch.modern + extByEpoch.modern },
      copper_bronze: { core: coreByEpoch.copper_bronze, extended: extByEpoch.copper_bronze, total: coreByEpoch.copper_bronze + extByEpoch.copper_bronze },
      iron_age: { core: coreByEpoch.iron_age, extended: extByEpoch.iron_age, total: coreByEpoch.iron_age + extByEpoch.iron_age },
      migration: { core: coreByEpoch.migration, extended: extByEpoch.migration, total: coreByEpoch.migration + extByEpoch.migration },
      medieval: { core: coreByEpoch.medieval, extended: extByEpoch.medieval, total: coreByEpoch.medieval + extByEpoch.medieval },
    },
    totalIndividuals,
    rejectedQuality,
    rejectedEpoch,
    rejectedDedup,
    rejectedGeocode,
    rejectedOutliers,
    citationCoveragePct: 100,
  };

  console.log(JSON.stringify({
    stats,
    citationsDefined: allCits.length,
    citationsUsed: usedCits.size,
    orphanCits,
    unknownCits,
    unmappedModPrefixes: [...unmappedModPrefixes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30),
    unmappedAncPrefixes: [...unmappedAncPrefixes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30),
  }, null, 2));

  if (unknownCits.length > 0) {
    throw new Error(`Unknown citation IDs referenced: ${unknownCits.join(', ')}`);
  }
  if (orphanCits.length > 0) {
    throw new Error(`Orphan citation IDs in G25_CITATIONS: ${orphanCits.join(', ')}`);
  }

  if (cli.dryRun) return;

  // ---- Emit Compact String-Table Interned src/extendedCorpus.ts (<= 1,850 KB) ----
  const createTable = () => {
    const list = [];
    const idx = new Map();
    const intern = val => {
      let i = idx.get(val);
      if (i === undefined) {
        i = list.length;
        list.push(val);
        idx.set(val, i);
      }
      return i;
    };
    return { list, intern };
  };

  const tCountry = createTable();
  const tModParent = createTable();
  const tModSub = createTable();
  const tScope = createTable();
  const tCit = createTable();
  const tAncParent = createTable();
  const tAncSub = createTable();
  const tPeriod = createTable();
  const tDate = createTable();
  const tEpoch = createTable();
  const tPreset = createTable();

  const modTuples = keptModern.map(m =>
    JSON.stringify([
      m.id,
      m.rawKey,
      tCountry.intern(m.country),
      tModParent.intern(m.macroGroup),
      tModSub.intern(m.subgroup),
      tScope.intern(m.worldScope),
      Number(m.lat.toFixed(3)),
      Number(m.lon.toFixed(3)),
      m.n,
      tCit.intern(m.citationId),
      m.coords,
    ]),
  );

  const ancTuples = keptAncient.map(c =>
    JSON.stringify([
      c.id,
      c.rawKey,
      tAncParent.intern(c.parentGroup),
      tAncSub.intern(c.subgroup),
      tCountry.intern(c.region),
      tPeriod.intern(c.period),
      tDate.intern(c.dateRange),
      c.n,
      Number(c.lat.toFixed(3)),
      Number(c.lon.toFixed(3)),
      tCit.intern(c.citationId),
      tEpoch.intern(c.epoch),
      tScope.intern(c.worldScope),
      c.models.length === 1 ? tPreset.intern(c.models[0]) : -1,
      c.coords,
    ]),
  );

  const tsOut = [
    `import type {`,
    `  AncientCohort,`,
    `  ExtendedCorpusStats,`,
    `  G25Vector,`,
    `  MapEpoch,`,
    `  ModernParentGroup,`,
    `  ModernPopulation,`,
    `  ModernSubgroup,`,
    `  WorldScopeId,`,
    `} from './types.js';`,
    `import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';`,
    ``,
    `/**`,
    ` * Optional tree-shakable extended Global25 corpus (\`open-human-genetics-engine/extendedCorpus\`).`,
    ` * Generated deterministically by \`scripts/build-extended-corpus.mjs\` from upstream`,
    ` * MAKEDONAS-G25 (\`4ff94ca6\`) with strict quality, core-dedup, single-epoch, Natural Earth`,
    ` * land-mask geocoding, statistical G25 centroid outlier, closed-union taxonomy, regional`,
    ` * preset promotion, and Crossref-verified citation gates.`,
    ` *`,
    ` * Intentionally NOT re-exported from \`src/index.ts\` so the core package stays lightweight.`,
    ` */`,
    ``,
    `const T_COUNTRY: readonly string[] = ${JSON.stringify(tCountry.list)};`,
    `const T_MOD_PARENT: readonly ModernParentGroup[] = ${JSON.stringify(tModParent.list)};`,
    `const T_MOD_SUB: readonly ModernSubgroup[] = ${JSON.stringify(tModSub.list)};`,
    `const T_SCOPE: readonly WorldScopeId[] = ${JSON.stringify(tScope.list)};`,
    `const T_CIT: readonly string[] = ${JSON.stringify(tCit.list)};`,
    `const T_ANC_PARENT: readonly string[] = ${JSON.stringify(tAncParent.list)};`,
    `const T_ANC_SUB: readonly string[] = ${JSON.stringify(tAncSub.list)};`,
    `const T_PERIOD: readonly string[] = ${JSON.stringify(tPeriod.list)};`,
    `const T_DATE: readonly string[] = ${JSON.stringify(tDate.list)};`,
    `const T_EPOCH: readonly Exclude<MapEpoch, 'modern'>[] = ${JSON.stringify(tEpoch.list)};`,
    `const T_PRESET: readonly string[] = ${JSON.stringify(tPreset.list)};`,
    ``,
    `function fmtDisplay(rawKey: string): string {`,
    `  return rawKey.replace(/_\\(n=\\d+\\)/gi, '').replace(/_/g, ' ').replace(/\\s+/g, ' ').trim();`,
    `}`,
    ``,
    `type RawExtModernTuple = readonly [`,
    `  id: string,`,
    `  rawKey: string,`,
    `  countryIdx: number,`,
    `  parentIdx: number,`,
    `  subIdx: number,`,
    `  scopeIdx: number,`,
    `  lat: number,`,
    `  lon: number,`,
    `  n: number | null,`,
    `  citIdx: number,`,
    `  coords: G25Vector,`,
    `];`,
    ``,
    `type RawExtAncientTuple = readonly [`,
    `  id: string,`,
    `  rawKey: string,`,
    `  parentIdx: number,`,
    `  subIdx: number,`,
    `  regionIdx: number,`,
    `  periodIdx: number,`,
    `  dateIdx: number,`,
    `  n: number,`,
    `  lat: number,`,
    `  lon: number,`,
    `  citIdx: number,`,
    `  epochIdx: number,`,
    `  scopeIdx: number,`,
    `  presetIdx: number,`,
    `  coords: G25Vector,`,
    `];`,
    ``,
    `const RAW_EXTENDED_MODERN: readonly RawExtModernTuple[] = [`,
    ...modTuples.map(line => `${line},`),
    `];`,
    ``,
    `const RAW_EXTENDED_ANCIENT: readonly RawExtAncientTuple[] = [`,
    ...ancTuples.map(line => `${line},`),
    `];`,
    ``,
    `export const EXTENDED_MODERN_POPULATIONS: readonly ModernPopulation[] = RAW_EXTENDED_MODERN.map(t => ({`,
    `  id: t[0],`,
    `  rawKey: t[1],`,
    `  display: fmtDisplay(t[1]),`,
    `  country: T_COUNTRY[t[2]],`,
    `  macroGroup: T_MOD_PARENT[t[3]],`,
    `  subgroup: T_MOD_SUB[t[4]],`,
    `  worldScope: T_SCOPE[t[5]],`,
    `  lat: t[6],`,
    `  lon: t[7],`,
    `  n: t[8] ?? undefined,`,
    `  citationId: T_CIT[t[9]],`,
    `  coords: t[10],`,
    `}));`,
    ``,
    `export const EXTENDED_ANCIENT_COHORTS: readonly AncientCohort[] = RAW_EXTENDED_ANCIENT.map(t => ({`,
    `  id: t[0],`,
    `  rawKey: t[1],`,
    `  display: fmtDisplay(t[1]),`,
    `  parentGroup: T_ANC_PARENT[t[2]],`,
    `  subgroup: T_ANC_SUB[t[3]],`,
    `  region: T_COUNTRY[t[4]],`,
    `  period: T_PERIOD[t[5]],`,
    `  dateRange: T_DATE[t[6]],`,
    `  n: t[7],`,
    `  lat: t[8],`,
    `  lon: t[9],`,
    `  citationId: T_CIT[t[10]],`,
    `  epoch: T_EPOCH[t[11]],`,
    `  worldScope: T_SCOPE[t[12]],`,
    `  yHaplogroups: [],`,
    `  models: t[13] >= 0 ? [T_PRESET[t[13]]] : [],`,
    `  coords: t[14],`,
    `}));`,
    ``,
    `export const ALL_MODERN_POPULATIONS: readonly ModernPopulation[] = [`,
    `  ...MODERN_POPULATIONS,`,
    `  ...EXTENDED_MODERN_POPULATIONS,`,
    `];`,
    ``,
    `export const ALL_ANCIENT_COHORTS: readonly AncientCohort[] = [`,
    `  ...ANCIENT_COHORTS,`,
    `  ...EXTENDED_ANCIENT_COHORTS,`,
    `];`,
    ``,
    `export const EXTENDED_CORPUS_STATS: ExtendedCorpusStats = ${JSON.stringify(stats, null, 2)} as const;`,
    ``,
  ].join('\n');

  writeFileSync(cli.out, tsOut, 'utf8');
  console.log(`[build-extended-corpus] Wrote ${cli.out} (${(Buffer.byteLength(tsOut, 'utf8') / 1024).toFixed(1)} KB)`);
}

main();
