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

/**
 * LAYER 1: Fine regional overrides matched strictly against `id` + `display` AND guarded by
 * canonical `macroGroup` / `subgroup` so country prefixes or regional tokens can never collide
 * with unrelated populations (e.g. `mod_serb`, `mod_belarusian`, `mod_bengali`, `mod_athabaskan`,
 * `New Zealand`, `New England`, `Basque France`, `Greek Apulia`, `Croat Austria Burgenland`).
 */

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

  if (sourceBasis === 'modern') {
    if (ctx.targetEpoch !== 'modern') {
      return { lowerBounds: {}, appliedPins: [], ruleId: null };
    }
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
      const minShare = 0.55;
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
      // If a matched regional override defines pins for this sourceBasis (for example Scottish
      // or Welsh/Breton on Medieval), do not silently fall through to a conflicting subgroup pin.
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
  } else {
    const key = ctx.parentGroup || ctx.macroGroup;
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
