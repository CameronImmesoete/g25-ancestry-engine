import type { GranularityMode, MapEpoch } from './types.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';

/**
 * Default canonical source basis across all G25 admixture calculators and Map Explore modes (m12-7).
 */
export const DEFAULT_SOURCE_BASIS: MapEpoch = 'migration';

/**
 * Default ModelPresetId for the G25 Admixture Calculator (Migration Period Europe, m12-7).
 */
export const DEFAULT_ADMIXTURE_PRESET_ID = 'migration_period_europe' as const;

export interface KnownGroupPin {
  readonly group: string;
  readonly minShare: number;
  readonly rationale: string;
}

export interface KnownPinConstituent {
  readonly sourceId: string;
  readonly weight: number;
  readonly macroGroup?: string;
  readonly subgroup?: string;
}

export interface KnownPinTargetDescriptor {
  readonly id?: string;
  readonly display?: string;
  readonly country?: string;
  readonly macroGroup?: string;
  readonly subgroup?: string;
  readonly parentGroup?: string;
  readonly targetEpoch?: MapEpoch;
  readonly isDemographicComposite?: boolean;
  readonly constituents?: readonly KnownPinConstituent[];
}

type EpochPinSpec = Readonly<
  Partial<
    Record<
      MapEpoch,
      {
        readonly parent?: readonly KnownGroupPin[];
        readonly subgroup?: readonly KnownGroupPin[];
        readonly fallbackParent?: readonly KnownGroupPin[];
        readonly fallbackSubgroup?: readonly KnownGroupPin[];
      }
    >
  >
>;

interface RegionalOverrideMatcher {
  readonly id: string;
  readonly match: (ctx: NormalizedTargetCtx) => boolean;
}

export interface KnownGroupPinCatalog {
  readonly regionalPins: Readonly<Record<string, EpochPinSpec>>;
  readonly modernSubgroupPins: Readonly<Record<string, EpochPinSpec>>;
  readonly ancientGroupPins: Readonly<Record<string, EpochPinSpec>>;
}

interface NormalizedTargetCtx {
  readonly id: string;
  readonly display: string;
  readonly idDisplay: string;
  readonly country: string;
  readonly macroGroup: string;
  readonly subgroup: string;
  readonly parentGroup: string;
  readonly targetEpoch: MapEpoch;
  readonly isDemographicComposite: boolean;
}

function normalizeCtx(target: KnownPinTargetDescriptor): NormalizedTargetCtx {
  const id = (target.id ?? '').toLowerCase();
  const display = (target.display ?? '').toLowerCase();
  return {
    id,
    display,
    idDisplay: `${id} ${display}`,
    country: (target.country ?? '').toLowerCase(),
    macroGroup: (target.macroGroup ?? '').trim(),
    subgroup: (target.subgroup ?? '').trim(),
    parentGroup: (target.parentGroup ?? '').trim(),
    targetEpoch: target.targetEpoch ?? 'modern',
    isDemographicComposite: Boolean(target.isDemographicComposite) || /^m(?:1900|2026)_/.test(id),
  };
}

const EXCLUDE_ADMIXED_OR_COMPOSITE_RE =
  /(?:[-+_]mixed\b|\bmixed\b|\bafrikaner\b|\bcape_?coloured\b|\bafro[-_ ]|\bacadian\b)/i;

const EXCLUDE_DIASPORA_RE =
  /\b(?:ashkenazi|sephardic|mizrahi|jew(?:ish|s)?|roma(?:ni)?|sinti|kalderash|tatar|kalmyk|nogai|chuvash|mordvin|mari|udmurt|komi|saami|sami|afrikaner|cape_?coloured)\b/i;

const DEDICATED_DIASPORA_SUBGROUPS = new Set<string>([
  'Jewish Diaspora',
  'Levantine & Jewish Diaspora', // m60-allow: legacy fallback alias
  'Romani (European Diaspora)',
  'Baltic-Finnic & Saami',
  'Volga-Uralic',
  'Hungarian & Volga-Uralic',
  'Central Asian Turkic',
  'Mongolic & Tungusic',
]);

function isNonDiaspora(ctx: NormalizedTargetCtx): boolean {
  return !EXCLUDE_DIASPORA_RE.test(ctx.idDisplay);
}

function isGermanic(ctx: NormalizedTargetCtx): boolean {
  return (
    ctx.macroGroup === 'Germanic' ||
    ctx.subgroup === 'North Germanic (Scandinavian)' ||
    ctx.subgroup === 'Northwest Germanic (North Sea)' ||
    ctx.subgroup === 'Continental West Germanic (Central & Alpine)' ||
    ctx.subgroup === 'East-Contact Germanic (Elbe-Oder)' ||
    (!ctx.macroGroup && !ctx.subgroup)
  );
}

function isCeltic(ctx: NormalizedTargetCtx): boolean {
  return (
    ctx.macroGroup === 'Celtic & Insular' ||
    ctx.macroGroup === 'Insular Celtic' ||
    ctx.subgroup === 'Gaelic (Irish & Scottish)' ||
    ctx.subgroup === 'Brittonic (Welsh, Cornish & Breton)' ||
    (!ctx.macroGroup && !ctx.subgroup)
  );
}

function isGalloRomance(ctx: NormalizedTargetCtx): boolean {
  return (
    ctx.subgroup === 'Gallo-Romance (French & Walloon)' ||
    (!ctx.macroGroup && !ctx.subgroup)
  );
}

function isItaloRomance(ctx: NormalizedTargetCtx): boolean {
  return (
    ctx.subgroup === 'Italo-Romance & Sardinian' ||
    (!ctx.macroGroup && !ctx.subgroup)
  );
}

function isIberian(ctx: NormalizedTargetCtx): boolean {
  return (
    ctx.macroGroup === 'Vasconic' ||
    ctx.subgroup === 'Vasconic (Basque)' ||
    ctx.subgroup === 'Ibero-Romance' ||
    ctx.subgroup === 'Ibero-Romance & Basque' ||
    (!ctx.macroGroup && !ctx.subgroup)
  );
}

/** Tight fail-closed output ceiling guarding known-group pinning raw-DEFLATE decoding against bombs. */
export const KNOWN_GROUP_PINNING_MAX_INFLATED_BYTES = 126976 as const;

const KNOWN_GROUP_PINNING_Z64 =
  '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';

type PackedPinTuple = readonly [group: string, minShare: number, rationaleIdx: number];
interface PackedEpochBlock {
  readonly p?: readonly PackedPinTuple[];
  readonly s?: readonly PackedPinTuple[];
  readonly fp?: readonly PackedPinTuple[];
  readonly fs?: readonly PackedPinTuple[];
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function assertSafeDictKey(key: string): void {
  if (key === '__proto__' || key === 'prototype' || key === 'constructor') {
    throw new RangeError(`Forbidden dictionary key ${key}`);
  }
}

function unpackPins(arr: unknown, rTable: readonly string[]): readonly KnownGroupPin[] | undefined {
  if (arr === undefined) return undefined;
  if (!Array.isArray(arr)) {
    throw new RangeError('Malformed known-group pin array');
  }
  const out: KnownGroupPin[] = new Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    const rawTuple: unknown = arr[i];
    if (!Array.isArray(rawTuple) || rawTuple.length < 3) {
      throw new RangeError(`Malformed known-group pin tuple at index ${i}`);
    }
    const t = rawTuple as unknown as PackedPinTuple;
    out[i] = { group: t[0], minShare: t[1], rationale: rTable[t[2]] ?? '' };
  }
  return out;
}

function unpackSpecMap(
  raw: Record<string, unknown>,
  rTable: readonly string[],
): Readonly<Record<string, EpochPinSpec>> {
  const out = Object.create(null) as Record<string, EpochPinSpec>;
  for (const [key, rawEpMap] of Object.entries(raw)) {
    assertSafeDictKey(key);
    if (!isPlainRecord(rawEpMap)) {
      throw new RangeError(`Malformed epoch pin map for ${key}`);
    }
    const spec = Object.create(null) as Partial<Record<MapEpoch, {
      readonly parent?: readonly KnownGroupPin[];
      readonly subgroup?: readonly KnownGroupPin[];
      readonly fallbackParent?: readonly KnownGroupPin[];
      readonly fallbackSubgroup?: readonly KnownGroupPin[];
    }>>;
    for (const [ep, rawBlk] of Object.entries(rawEpMap)) {
      assertSafeDictKey(ep);
      if (!isPlainRecord(rawBlk)) {
        throw new RangeError(`Malformed pin block for ${key}.${ep}`);
      }
      const blk = rawBlk as PackedEpochBlock;
      spec[ep as MapEpoch] = {
        ...(blk.p !== undefined ? { parent: unpackPins(blk.p, rTable) } : {}),
        ...(blk.s !== undefined ? { subgroup: unpackPins(blk.s, rTable) } : {}),
        ...(blk.fp !== undefined ? { fallbackParent: unpackPins(blk.fp, rTable) } : {}),
        ...(blk.fs !== undefined ? { fallbackSubgroup: unpackPins(blk.fs, rTable) } : {}),
      };
    }
    out[key] = spec;
  }
  return out;
}

/**
 * Decode a raw-DEFLATE Base64 known-group pinning payload under a strict fail-closed `maxOutputBytes` cap.
 */
export function decodeKnownGroupPinningPayload(
  payloadZ64: string,
  maxOutputBytes: number = KNOWN_GROUP_PINNING_MAX_INFLATED_BYTES,
): KnownGroupPinCatalog {
  if (
    !Number.isInteger(maxOutputBytes) ||
    maxOutputBytes < 0 ||
    maxOutputBytes > KNOWN_GROUP_PINNING_MAX_INFLATED_BYTES
  ) {
    throw new RangeError(
      `Invalid known-group pinning maxOutputBytes ${String(maxOutputBytes)} (limit ${KNOWN_GROUP_PINNING_MAX_INFLATED_BYTES})`,
    );
  }
  const parsed: unknown = JSON.parse(decodeUtf8Bytes(inflateRawBase64(payloadZ64, maxOutputBytes)));
  if (!isPlainRecord(parsed)) {
    throw new RangeError('Invalid known-group pinning JSON payload');
  }
  if (
    !Array.isArray(parsed.r) ||
    !isPlainRecord(parsed.reg) ||
    !isPlainRecord(parsed.mod) ||
    !isPlainRecord(parsed.anc)
  ) {
    throw new RangeError('Malformed known-group pinning payload fields');
  }
  const rTable = parsed.r as readonly string[];
  return {
    regionalPins: unpackSpecMap(parsed.reg, rTable),
    modernSubgroupPins: unpackSpecMap(parsed.mod, rTable),
    ancientGroupPins: unpackSpecMap(parsed.anc, rTable),
  };
}

let cachedPinCatalog: KnownGroupPinCatalog | null = null;

/** Decode and memoize all Layer 1-3 known-group pinning tables lazily on first access. */
export function getKnownGroupPinCatalog(): KnownGroupPinCatalog {
  if (!cachedPinCatalog) {
    cachedPinCatalog = decodeKnownGroupPinningPayload(KNOWN_GROUP_PINNING_Z64);
  }
  return cachedPinCatalog;
}

const REGIONAL_OVERRIDE_MATCHERS: readonly RegionalOverrideMatcher[] = [
  {
    id: 'icelandic',
    match: ctx => isNonDiaspora(ctx) && isGermanic(ctx) && /\b(?:iceland\w*|faroese)\b/.test(ctx.idDisplay),
  },
  {
    id: 'scandinavian_danish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      !/new zealand/.test(ctx.idDisplay) &&
      /\b(?:danish|denmark|jutland|zealand|funen|bornholm|mod_dk_)/.test(ctx.idDisplay),
  },
  {
    id: 'scandinavian_norwegian',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:norw\w*|trondelag|rogaland|troms|mod_no_)/.test(ctx.idDisplay),
  },
  {
    id: 'scandinavian_swedish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:swed\w*|gotland|skane|dalarna|jamtland|vasterbotten|mod_se_)/.test(ctx.idDisplay),
  },
  {
    id: 'irish_gaelic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:irish|ireland|ulster|munster|connacht|leinster|mod_ie_)/.test(ctx.idDisplay) &&
      !/northern ireland|mod_ie_ni/.test(ctx.idDisplay),
  },
  {
    id: 'welsh_cornish_breton',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:welsh|wales|cornish|cornwall|breton|brittany|mod_fr_bret|mod_wal)/.test(ctx.idDisplay),
  },
  {
    id: 'scottish_orkney',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:scottish|scotland|orcadian|orkney|shetland|hebrides|western isles|grampian|northern ireland|mod_sc_|mod_ie_ni)/.test(ctx.idDisplay),
  },
  {
    id: 'english',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      !/new england|cornwall|cornish/.test(ctx.idDisplay) &&
      /\b(?:english|england|east anglia|yorkshire|kent|sussex|devon|dorset|somerset|mod_en_)/.test(ctx.idDisplay),
  },
  {
    id: 'north_sea_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:fris\w*|friesland|lower saxony|niedersachsen|schleswig|holstein|hamburg|bremen|groningen|drenthe|overijssel|mod_de_ni|mod_de_sh|mod_de_hh|mod_nl_fr|mod_nl_gr)/.test(ctx.idDisplay),
  },
  {
    id: 'weser_rhine_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:dutch|netherlands|holland|flemish|flanders|belgi(?:an|um)\w*|rhineland|rheinland|westphal\w*|nordrhein|north rhine|nrw|hesse|hessen|palatinate|pfalz|saarland|luxembourg\w*|mod_nl_|mod_nl\b|mod_be_|mod_be\b|mod_de_nrw|mod_de_nw|mod_de_he|mod_de_rp|mod_de_sl)/.test(ctx.idDisplay),
  },
  {
    id: 'east_german_elbe_slavic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:saxony|sachsen|brandenburg|berlin|mecklenburg|pomerania|pommern|silesia|schlesien|prussia|lausitz|lusatia|sorb\w*|mod_de_sn|mod_de_st|mod_de_bb|mod_de_be|mod_de_mv)/.test(ctx.idDisplay) &&
      !/lower saxony|niedersachsen/.test(ctx.idDisplay),
  },
  {
    id: 'swiss_german',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:swiss.*german|liechtenstein\w*|mod_ch_de)\b/.test(ctx.idDisplay),
  },
  {
    id: 'elbe_alpine_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:bavaria\w*|bayern|swabia\w*|schwaben|baden|wurttemberg|thuring\w*|austria\w*|tyrol|tirol|carinthia|salzburg|styria|vorarlberg|burgenland|vienna|alsat\w*|alsace|mod_german\b|mod_de_by|mod_de_bw|mod_de_th|mod_at_|mod_at\b)/.test(ctx.idDisplay) &&
      (!/italian|french|ticino/.test(ctx.idDisplay) || /\b(?:alsac\w*|alsat\w*)\b/.test(ctx.idDisplay)),
  },
  {
    id: 'southern_france_occitania',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGalloRomance(ctx) &&
      /\b(?:provenc\w*|occitani\w*|aquitain\w*|nouvelle|auvergne|languedoc|gascon\w*|gascogn\w*|corsic\w*|bearn|bigorre|chalosse|southfrench|french south|pyrenees|toulouse|bordeaux|limousin|perigord|charente|poitou|mod_fr_occ|mod_fr_naq|mod_fr_paca|mod_fr_ara|mod_fr_cor)/.test(ctx.idDisplay),
  },
  {
    id: 'northern_france_wallonia',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGalloRomance(ctx) &&
      /\b(?:french|france|ile-de-france|norman\w*|picard\w*|pas-de-calais|champagne|lorraine|burgund\w*|bourgogne|paris|walloon|romandie|belgian.*luxembourg|mod_fr_|mod_fr\b|mod_ch_fr)/.test(ctx.idDisplay) &&
      !/canadian|quebec|acadian|breton|brittany|alsace|alsat/.test(ctx.idDisplay),
  },
  {
    id: 'sardinia_nuragic',
    match: ctx => isNonDiaspora(ctx) && isItaloRomance(ctx) && /\b(?:sardin\w*|mod_it_sar)/.test(ctx.idDisplay),
  },
  {
    id: 'northern_italy_alpine',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isItaloRomance(ctx) &&
      /\b(?:lombard\w*|piedmont\w*|piemonte|liguria\w*|venet\w*|trentino|friuli|emilia|aosta|bergamo|milan|south tyrol|swiss.*italian|ticino|mod_it_pie|mod_it_ven|mod_it_lom|mod_it_fvg|mod_it_emr|mod_ch_it)/.test(ctx.idDisplay),
  },
  {
    id: 'central_southern_italy_lazio',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isItaloRomance(ctx) &&
      /\b(?:italian|italy|lazio|rome|tuscan\w*|toscana|umbria|marche|abruzzo|campania|apulia|puglia|calabria|basilicata|sicil\w*|maltese|malta|mod_it_tus|mod_it_laz|mod_it_apu|mod_it_sic|mod_it_cam|mod_it_cal|mod_mt_|mod_mt\b)/.test(ctx.idDisplay),
  },
  {
    id: 'southern_cone_pampas_patagonia',
    match: ctx =>
      isNonDiaspora(ctx) &&
      ctx.subgroup === 'Amazonian & Southern Cone' &&
      /\b(?:mapuche|wichi|chane|patagon\w*|pampas|selknam|yamana|argentin\w*|chile\w*|paraguay\w*|uruguay\w*)\b/.test(ctx.idDisplay),
  },
  {
    id: 'gansu_qinghai_mongolic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.macroGroup === 'Steppe Mongolic & Turkic' || ctx.macroGroup === 'Tibetic & Highland') &&
      /\b(?:bonan|baoan|dongxiang|yugur|tu)\b/.test(ctx.idDisplay),
  },
  {
    id: 'iberian_vasconic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.subgroup === 'Vasconic (Basque)' ||
        (isIberian(ctx) &&
          /\b(?:basque|vascon\w*|pais[_ ]?vasco|araba|alava|baztan|biscay|bizkaia|gipuzkoa|guipuzcoa|mod_basque)\b/.test(
            ctx.idDisplay,
          ))),
  },
  {
    id: 'iberian_northern_spanish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /\b(?:navarr\w*|cantabr\w*|astur\w*|la[_ ]?rioja|rioja\w*|castill\w*|castile|leon|galic\w*|aragon\w*|soria|burgos|mod_es_ast|mod_es_gal|mod_es_cyl)\b/.test(
        ctx.idDisplay,
      ),
  },
  {
    id: 'iberian_med_ne',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /\b(?:catal\w*|valenc\w*|balear\w*|mallorc\w*|menorc\w*|ibiz\w*|eiviss\w*|giron\w*|barcelon\w*|tarragon\w*|lleid\w*|penedes|castello|alacant|alicant\w*|pirineu|ebre|andorr\w*|mod_es_cat|mod_es_val)\b/.test(
        ctx.idDisplay,
      ),
  },
  {
    id: 'iberian_south_atlantic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /(?:\b(?:andalus\w*|andaluc\w*|murci\w*|extremadur\w*|portug\w*|algarv\w*|minho|alentej\w*|azore\w*|madeir\w*|canar\w*|gibraltar\w*|mod_es_and|mod_portuguese)\b|\bmod_pt_)/.test(
        ctx.idDisplay,
      ),
  },
  {
    id: 'czech_moravian',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.subgroup === 'West Slavic' || (!ctx.macroGroup && !ctx.subgroup)) &&
      /\b(?:czech\w*|bohemia\w*|moravia\w*|mod_cz_|mod_cz\b)/.test(ctx.idDisplay),
  },
];

/**
 * South American ancient parent groups and subgroups excluded from modeling targets
 * located north or west of the Darien Gap and Isthmus of Panama so North American and
 * Mesoamerican populations model with local lineages rather than borrowing across 6,000 km.
 */
export const TRANS_ISTHMUS_SOUTH_AMERICAN_GROUPS: ReadonlySet<string> = new Set<string>([
  'Andean Ancient',
  'South American Lowland & Cone',
  'Pre-Inca & Moche/Tiwanaku Andes',
  'Late Intermediate & Inca Horizon',
  'Northern Andes (Colombia / Muisca)',
  'Brazil Coastal & Amazonian',
  'Pampas & Patagonian Cone',
]);

/**
 * Modern South American macro-groups and subgroups that must never have South American
 * ancient source groups excluded even if a sample lies near the Caribbean rim.
 */
export const TRANS_ISTHMUS_SOUTH_AMERICAN_MODERN_GROUPS: ReadonlySet<string> = new Set<string>([
  'Andean & South American',
  'Andean',
  'Amazonian & Southern Cone',
]);

/**
 * Return true when `(lon, lat)` lies in the Americas north or west of the Darien Gap and
 * Isthmus of Panama (North America, Greenland, Mesoamerica, Central America, and Caribbean),
 * strictly excluding South American mainland sites (Colombia, Venezuela, Andes, Amazon, Cone)
 * and Old World Atlantic islands (Iceland, Canaries, Europe).
 */
export function isTransIsthmusNorthOfPanama(lon: number, lat: number): boolean {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  if (lon >= -180.0 && lon <= -52.0 && (lat >= 12.0 || (lat >= 8.5 && lon <= -77.5))) {
    return true;
  }
  if (lon > -52.0 && lon <= -25.0 && lat >= 59.0) {
    return true;
  }
  return false;
}

function extractActivePins(
  epochSpec:
    | {
        readonly parent?: readonly KnownGroupPin[];
        readonly subgroup?: readonly KnownGroupPin[];
        readonly fallbackParent?: readonly KnownGroupPin[];
        readonly fallbackSubgroup?: readonly KnownGroupPin[];
      }
    | undefined,
  granularity: GranularityMode,
  availSet: ReadonlySet<string>,
): { readonly lowerBounds: Readonly<Record<string, number>>; readonly appliedPins: readonly KnownGroupPin[] } | null {
  if (!epochSpec) return null;
  const primary =
    granularity === 'subgroup'
      ? (epochSpec.subgroup ?? epochSpec.parent ?? [])
      : (epochSpec.parent ?? []);
  let active = primary.filter(pin => availSet.has(pin.group) && pin.minShare > 0);
  if (active.length === 0) {
    const fallbacks =
      granularity === 'subgroup'
        ? (epochSpec.fallbackSubgroup ?? epochSpec.fallbackParent ?? [])
        : (epochSpec.fallbackParent ?? []);
    active = fallbacks.filter(pin => availSet.has(pin.group) && pin.minShare > 0);
  }
  if (active.length === 0) return null;

  let sum = 0;
  for (let i = 0; i < active.length; i++) sum += active[i].minShare;
  const scale = sum > 0.9 ? 0.9 / sum : 1;
  const lowerBounds: Record<string, number> = {};
  const appliedPins: KnownGroupPin[] = [];
  for (let i = 0; i < active.length; i++) {
    const floorVal = Number((active[i].minShare * scale).toFixed(4));
    if (floorVal <= 0) continue;
    lowerBounds[active[i].group] = floorVal;
    appliedPins.push({
      group: active[i].group,
      minShare: floorVal,
      rationale: active[i].rationale,
    });
  }
  return appliedPins.length > 0 ? { lowerBounds, appliedPins } : null;
}

const HIGH_FIDELITY_SELF_EPOCH_GROUPS = new Set<string>([
  'Gaelic & Pictish (Scotland & Ireland)',
  'Sahul & Melanesian',
  'South American Lowland & Cone',
  'Pampas & Patagonian Cone',
  'Late Antique South Asia',
  'Late Antique South Asia (Swat Historical / Roopkund)',
  'Swat Valley IA',
  'Siberian IA',
  'Medieval Japan',
]);

/**
 * Resolve conservative known-group lower-bound pins (`group -> minShare`) for ANY target
 * population (modern or ancient) and ANY historical or modern source panel (`sourceBasis` x `granularity`).
 * Supports census-weighted constituent pins for demographic composites (`modern_1900`, `modern_2026`)
 * when modeled on `sourceBasis === 'modern'`, conservative self-epoch pins on same-epoch ancient maps,
 * and abstains on multi-continental demographic composites on ancient source bases and `*-Mixed` cohorts.
 */
export function resolveKnownGroupPins(
  target: KnownPinTargetDescriptor,
  sourceBasis: MapEpoch,
  granularity: GranularityMode,
  availableGroups: readonly string[],
): {
  readonly lowerBounds: Readonly<Record<string, number>>;
  readonly appliedPins: readonly KnownGroupPin[];
  readonly ruleId: string | null;
} {
  if (availableGroups.length === 0) {
    return { lowerBounds: {}, appliedPins: [], ruleId: null };
  }
  const ctx = normalizeCtx(target);
  const availSet = new Set(availableGroups);

  if (sourceBasis === 'modern' && ctx.targetEpoch === 'modern') {
    if (ctx.isDemographicComposite) {
      const weightsByGroup = new Map<string, number>();
      if (target.constituents && target.constituents.length > 0) {
        for (let i = 0; i < target.constituents.length; i++) {
          const c = target.constituents[i];
          if (!Number.isFinite(c.weight) || c.weight <= 0) continue;
          const grp = granularity === 'subgroup' ? (c.subgroup || c.macroGroup || '') : (c.macroGroup || '');
          if (!grp || !availSet.has(grp)) continue;
          weightsByGroup.set(grp, (weightsByGroup.get(grp) ?? 0) + c.weight);
        }
      }
      const rawPins: KnownGroupPin[] = [];
      for (const [grp, w] of weightsByGroup.entries()) {
        if (w < 0.15) continue;
        const floor =
          w >= 0.75
            ? Math.min(0.80, Math.max(0.72, w * 0.92))
            : w >= 0.65
              ? Math.min(0.72, Math.max(0.55, w * 0.78))
              : w * 0.72;
        rawPins.push({
          group: grp,
          minShare: floor,
          rationale: `Census-weighted modern demographic constituent floor (${Math.round(w * 100)}% share)`,
        });
      }
      if (rawPins.length > 0) {
        let sum = 0;
        for (let i = 0; i < rawPins.length; i++) sum += rawPins[i].minShare;
        const scale = sum > 0.9 ? 0.9 / sum : 1;
        const lowerBounds: Record<string, number> = {};
        const appliedPins: KnownGroupPin[] = [];
        for (let i = 0; i < rawPins.length; i++) {
          const floorVal = Number((rawPins[i].minShare * scale).toFixed(4));
          if (floorVal <= 0) continue;
          lowerBounds[rawPins[i].group] = floorVal;
          appliedPins.push({
            group: rawPins[i].group,
            minShare: floorVal,
            rationale: rawPins[i].rationale,
          });
        }
        if (appliedPins.length > 0) {
          return { lowerBounds, appliedPins, ruleId: `modern_composite:${ctx.id || 'composite'}` };
        }
      }
      return { lowerBounds: {}, appliedPins: [], ruleId: null };
    }

    if (
      EXCLUDE_ADMIXED_OR_COMPOSITE_RE.test(ctx.idDisplay) ||
      (EXCLUDE_DIASPORA_RE.test(ctx.idDisplay) && !DEDICATED_DIASPORA_SUBGROUPS.has(ctx.subgroup))
    ) {
      return { lowerBounds: {}, appliedPins: [], ruleId: null };
    }
    if (
      granularity === 'parent' &&
      ctx.subgroup === 'Eastern Romance (Romanian & Moldovan)' &&
      availSet.has('Romance') &&
      availSet.has('Slavic')
    ) {
      const lowerBounds: Record<string, number> = {
        Romance: 0.50,
        Slavic: 0.28,
      };
      const appliedPins: KnownGroupPin[] = [
        {
          group: 'Romance',
          minShare: 0.50,
          rationale: 'Eastern Romance continuity in Romanians and Moldovans',
        },
        {
          group: 'Slavic',
          minShare: 0.28,
          rationale: 'Documented Early Slavic Balkan-Carpathian component preventing Baltic simplex collinearity (Olalde 2023)',
        },
      ];
      if (availSet.has('Hellenic & Paleo-Balkan')) {
        lowerBounds['Hellenic & Paleo-Balkan'] = 0.10;
        appliedPins.push({
          group: 'Hellenic & Paleo-Balkan',
          minShare: 0.10,
          rationale: 'Paleo-Balkan substrate in Eastern Romance populations (Lazaridis 2022)',
        });
      }
      return { lowerBounds, appliedPins, ruleId: 'modern_eastern_romance:parent' };
    }
    const selfGroup = granularity === 'subgroup' ? (ctx.subgroup || ctx.macroGroup) : ctx.macroGroup;
    if (selfGroup && availSet.has(selfGroup)) {
      const minShare = 0.72;
      return {
        lowerBounds: { [selfGroup]: minShare },
        appliedPins: [
          {
            group: selfGroup,
            minShare,
            rationale: 'Canonical modern macro-group/subgroup continuity preventing coarse centroid drift',
          },
        ],
        ruleId: `modern_self:${selfGroup}`,
      };
    }
    return { lowerBounds: {}, appliedPins: [], ruleId: null };
  }

  if (
    ctx.isDemographicComposite ||
    EXCLUDE_ADMIXED_OR_COMPOSITE_RE.test(ctx.idDisplay) ||
    (EXCLUDE_DIASPORA_RE.test(ctx.idDisplay) && !DEDICATED_DIASPORA_SUBGROUPS.has(ctx.subgroup))
  ) {
    return { lowerBounds: {}, appliedPins: [], ruleId: null };
  }

  if (ctx.targetEpoch === 'modern') {
    const pinCatalog = getKnownGroupPinCatalog();
    for (let i = 0; i < REGIONAL_OVERRIDE_MATCHERS.length; i++) {
      const rule = REGIONAL_OVERRIDE_MATCHERS[i];
      if (!rule.match(ctx)) continue;
      const rulePins = Object.hasOwn(pinCatalog.regionalPins, rule.id)
        ? pinCatalog.regionalPins[rule.id]
        : undefined;
      const epochSpec = rulePins ? rulePins[sourceBasis] : undefined;
      const resolved = extractActivePins(epochSpec, granularity, availSet);
      if (resolved) {
        return { ...resolved, ruleId: `region:${rule.id}` };
      }
      if (epochSpec !== undefined) {
        return { lowerBounds: {}, appliedPins: [], ruleId: null };
      }
    }

    if (ctx.subgroup && Object.hasOwn(pinCatalog.modernSubgroupPins, ctx.subgroup)) {
      const resolved = extractActivePins(pinCatalog.modernSubgroupPins[ctx.subgroup][sourceBasis], granularity, availSet);
      if (resolved) {
        return { ...resolved, ruleId: `subgroup:${ctx.subgroup}` };
      }
    }
  } else if (ctx.targetEpoch === sourceBasis) {
    const selfGroup =
      granularity === 'subgroup'
        ? (ctx.subgroup || ctx.parentGroup || ctx.macroGroup)
        : (ctx.parentGroup || ctx.macroGroup);
    if (selfGroup && availSet.has(selfGroup)) {
      const isEastAsiaWesternMigration =
        sourceBasis === 'migration' &&
        (selfGroup === 'Sixteen Kingdoms & Northern Wei' ||
          selfGroup === 'Rouran, Turkic & Kushan Steppe' ||
          selfGroup === 'Northern Wei & Hexi Corridor' ||
          selfGroup === 'Rouran & Gokturk Steppe');
      const isNorthAmericanSelfEpoch =
        selfGroup === 'North American & Arctic Ancient';
      const minShare = isEastAsiaWesternMigration
        ? 0.74
        : isNorthAmericanSelfEpoch
          ? 0.76
          : granularity === 'subgroup'
            ? 0.62
            : HIGH_FIDELITY_SELF_EPOCH_GROUPS.has(selfGroup)
              ? 0.58
              : 0.55;
      return {
        lowerBounds: { [selfGroup]: minShare },
        appliedPins: [
          {
            group: selfGroup,
            minShare,
            rationale: 'Conservative self-epoch group continuity preventing cross-region centroid jump',
          },
        ],
        ruleId: `ancient_self:${selfGroup}`,
      };
    }
    if (
      sourceBasis === 'migration' &&
      (selfGroup === 'Himalayan IA' || selfGroup === 'Himalayan Mustang IA (Mebrak / Samdzong)')
    ) {
      const fallbackGroup =
        granularity === 'subgroup' ? 'Northern Wei & Hexi Corridor' : 'Sixteen Kingdoms & Northern Wei';
      if (availSet.has(fallbackGroup)) {
        const minShare = 0.72;
        return {
          lowerBounds: { [fallbackGroup]: minShare },
          appliedPins: [
            {
              group: fallbackGroup,
              minShare,
              rationale: 'Sino-Tibetan regional fallback preventing Kofun/Korea bleed when Himalayan IA is outside scope',
            },
          ],
          ruleId: `ancient_self_fallback:${fallbackGroup}`,
        };
      }
    }
    const selfKey = ctx.parentGroup || ctx.macroGroup;
    const selfAncPins = getKnownGroupPinCatalog().ancientGroupPins;
    if (selfKey && Object.hasOwn(selfAncPins, selfKey)) {
      const resolved = extractActivePins(selfAncPins[selfKey][sourceBasis], granularity, availSet);
      if (resolved) return { ...resolved, ruleId: `ancient_self_anc:${selfKey}` };
    }
  } else {
    const key = ctx.parentGroup || ctx.macroGroup;
    if (
      sourceBasis === 'iron_age' &&
      (ctx.subgroup === 'Kofun Period Japan' || (key === 'Three Kingdoms Korea & Kofun Japan' && ctx.country === 'japan')) &&
      availSet.has('Yayoi Japan')
    ) {
      return {
        lowerBounds: { 'Yayoi Japan': 0.65 },
        appliedPins: [{ group: 'Yayoi Japan', minShare: 0.65, rationale: 'Japanese archipelago Yayoi continuity' }],
        ruleId: 'ancient_jp:yayoi',
      };
    }
    if (
      granularity === 'subgroup' &&
      key === 'North American & Arctic Ancient' &&
      ctx.subgroup &&
      availSet.has(ctx.subgroup)
    ) {
      const isPaleoEskimoMedievalMismatch =
        ctx.subgroup === 'Alaska Athabaskan & Beringian' &&
        ((ctx.targetEpoch === 'medieval' &&
          (sourceBasis === 'copper_bronze' || sourceBasis === 'iron_age')) ||
          ((ctx.targetEpoch === 'copper_bronze' || ctx.targetEpoch === 'iron_age') &&
            sourceBasis === 'medieval'));
      const minShare = isPaleoEskimoMedievalMismatch ? 0.30 : 0.60;
      return {
        lowerBounds: { [ctx.subgroup]: minShare },
        appliedPins: [
          {
            group: ctx.subgroup,
            minShare,
            rationale: isPaleoEskimoMedievalMismatch
              ? 'Conservative symmetric Beringian lower bound between Paleo-Inuit (Saqqaq/Dorset) and Medieval Na-Dene/Aleut cohorts'
              : 'Direct cross-epoch North American subgroup continuity preserving Arctic, Western, and SW/NE lineages',
          },
        ],
        ruleId: `ancient_subgroup:${ctx.subgroup}`,
      };
    }
    if (key) {
      let pin: string | null = null;
      let share = 0.55;
      const isSub = granularity === 'subgroup';
      const c = ctx.country;
      const sub = ctx.subgroup;
      if (sourceBasis === 'migration') {
        if (isSub && (key === 'Medieval Slavic & Rus' || key === 'Slavic')) {
          pin =
            sub === 'Medieval East Slavic'
              ? 'Eastern Early Slavic (Antes)'
              : sub === 'Medieval South Slavic'
                ? 'Southern Early Slavic (Sclaveni)'
                : sub === 'Medieval West Slavic'
                  ? 'Western Early Slavic (Venethi)'
                  : null;
          share = 0.6;
        } else if (isSub && (key === 'Germanic' || key === 'Insular Celtic') && sub && availSet.has(sub)) {
          pin = sub;
        } else if (key === 'Medieval Iberian & Med') {
          if (sub === 'Medieval Italian & Sicilian') {
            pin = !isSub
              ? c === 'croatia'
                ? 'Balkan & Daco-Roman'
                : 'Italic Roman'
              : c === 'croatia'
                ? 'Balkan Roman'
                : /\b(?:lombardy|piedmont|liguria|veneto|friuli|trentino|emilia|romagn|tuscany|milan|bologna|verona|turin|genoa|north italy)\b/i.test(ctx.idDisplay)
                  ? 'Northern Italic (Cisalpine / Annonaria)'
                  : 'Southern & Imperial Italic (Suburbicaria)';
            if (isSub && c === 'croatia') share = 0.45;
          } else if (sub === 'Medieval Balkan Romance & Illyrian-Descended') {
            pin = !isSub
              ? 'Balkan & Daco-Roman'
              : c === 'romania' || c === 'moldova'
                ? 'Daco-Roman & Paleo-Balkan'
                : 'Balkan Roman';
          }
        }
      } else if (sourceBasis === 'iron_age') {
        if (isSub && key === 'Iberian') {
          pin = sub.startsWith('Northern & Vasconic Iberia')
            ? 'Aquitanian (Vasconic)'
            : sub.startsWith('Southern & Atlantic Hispano-Roman')
              ? 'Turdetani (Tartessian)'
              : sub.startsWith('Mediterranean & Visigothic NE Iberia')
                ? 'Mediterranean Iberian'
                : null;
        } else if (isSub && (key === 'Germanic' || key === 'Insular Celtic') && sub && availSet.has(sub)) {
          pin = sub;
        } else if (key === 'Medieval Iberian & Med') {
          if (sub === 'Medieval Italian & Sicilian') {
            pin = c === 'croatia' ? (isSub ? 'Illyrian' : 'Paleo-Balkan') : isSub ? 'Latin & Italic' : 'Italic';
          } else if (sub === 'Medieval Balkan Romance & Illyrian-Descended') {
            pin = !isSub
              ? 'Paleo-Balkan'
              : c === 'romania' || c === 'moldova'
                ? 'Dacian / North Paleo-Balkan'
                : 'Illyrian';
          }
          if (pin) share = 0.4;
        }
      } else if (sourceBasis === 'copper_bronze' && key === 'Medieval Iberian & Med') {
        const balkanBa = isSub ? 'Carpathian-Balkan BA' : 'Balkan & Carpathian BA';
        if (sub === 'Medieval Italian & Sicilian') {
          pin = c === 'croatia' ? balkanBa : 'Italic & Nuragic BA';
        } else if (sub === 'Medieval Balkan Romance & Illyrian-Descended') {
          pin = balkanBa;
        }
        if (pin) share = 0.4;
      } else if (sourceBasis === 'modern') {
        share = 0.62;
        if (key === 'Balkan & Daco-Roman' && c === 'albania') {
          pin = isSub ? 'Albanian' : 'Hellenic & Paleo-Balkan';
        } else if (key === 'Medieval Byzantine & Greek') {
          pin =
            c === 'turkey'
              ? isSub ? 'Anatolian Turkish' : 'Anatolian & Turkic'
              : c === 'italy'
                ? isSub ? 'Italo-Romance & Sardinian' : 'Romance'
                : c === 'croatia'
                  ? isSub ? 'South Slavic' : 'Slavic'
                  : isSub ? 'Hellenic (Greek & Aegean)' : 'Hellenic & Paleo-Balkan';
        } else if (key === 'Medieval Central Euro') {
          pin =
            c === 'serbia' || c === 'croatia' || c === 'slovenia' || c === 'bosnia' || c === 'bosnia & herzegovina'
              ? isSub ? 'South Slavic' : 'Slavic'
              : c === 'austria' || c === 'germany' || c === 'switzerland'
                ? isSub ? 'Continental West Germanic (Central & Alpine)' : 'Germanic'
                : c === 'czechia' || c === 'czech republic' || c === 'slovakia' || c === 'poland'
                  ? isSub ? 'West Slavic' : 'Slavic'
                  : c === 'russia'
                    ? isSub ? 'East Slavic' : 'Slavic'
                    : null;
        } else if (key === 'Medieval Iberian & Med') {
          pin =
            c === 'albania'
              ? isSub ? 'Albanian' : 'Hellenic & Paleo-Balkan'
              : !isSub
                ? null
                : c === 'spain' || c === 'portugal'
                  ? 'Ibero-Romance'
                  : c === 'romania' || c === 'moldova'
                    ? 'Eastern Romance (Romanian & Moldovan)'
                    : null;
        } else if (isSub && (key === 'Slavic' || key === 'Medieval Slavic & Rus')) {
          pin =
            sub === 'Eastern Early Slavic (Antes)' || sub === 'Medieval East Slavic'
              ? 'East Slavic'
              : sub === 'Southern Early Slavic (Sclaveni)' || sub === 'Medieval South Slavic'
                ? 'South Slavic'
                : null;
        } else if (isSub && key === 'Germanic') {
          pin =
            sub === 'West Germanic (North Sea)' || sub === 'West Germanic (Weser-Rhine)'
              ? 'Northwest Germanic (North Sea)'
              : sub === 'West Germanic (Elbe)' || c === 'germany' || c === 'austria' || c === 'switzerland'
                ? 'Continental West Germanic (Central & Alpine)'
                : sub === 'North Germanic'
                  ? 'North Germanic (Scandinavian)'
                  : null;
        }
      }
      if (pin && availSet.has(pin)) {
        return {
          lowerBounds: { [pin]: share },
          appliedPins: [{ group: pin, minShare: share, rationale: 'Cross-epoch subgroup continuity' }],
          ruleId: `ancient_ctx:${pin}`,
        };
      }
    }
    const ancPins = getKnownGroupPinCatalog().ancientGroupPins;
    if (key && Object.hasOwn(ancPins, key)) {
      const resolved = extractActivePins(ancPins[key][sourceBasis], granularity, availSet);
      if (resolved) {
        return { ...resolved, ruleId: `ancient:${key}` };
      }
    }
  }

  return { lowerBounds: {}, appliedPins: [], ruleId: null };
}

/** Return total number of codified known-group pinning rules across all layers, regions, and epochs. */
export function getKnownGroupPinRuleCount(): number {
  const cat = getKnownGroupPinCatalog();
  return (
    REGIONAL_OVERRIDE_MATCHERS.length +
    Object.keys(cat.modernSubgroupPins).length +
    Object.keys(cat.ancientGroupPins).length
  );
}
