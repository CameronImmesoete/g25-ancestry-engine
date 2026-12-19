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

const KNOWN_GROUP_PINNING_Z64 = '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';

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
    id: 'iberian_north_atlantic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /\b(?:minho|porto|douro|tras[_ -]?os[_ -]?montes|beira\w*|coimbra|aveiro|braga|viseu|guarda|mod_pt_min)\b/.test(
        ctx.idDisplay,
      ),
  },
  {
    id: 'iberian_south_atlantic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /(?:\b(?:andalus\w*|andaluc\w*|murci\w*|extremadur\w*|portug\w*|algarv\w*|alentej\w*|azore\w*|madeir\w*|canar\w*|gibraltar\w*|mod_es_and|mod_portuguese)\b|\bmod_pt_)/.test(
        ctx.idDisplay,
      ),
  },
  {
    id: 'southern_balkan_slavic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.subgroup === 'South Slavic' || (!ctx.macroGroup && !ctx.subgroup)) &&
      /\b(?:macedoni\w*|pomak\w*|torbesh\w*|torbesi\w*|mod_macedonian)\b/.test(ctx.idDisplay) &&
      !/greek|albanian/.test(ctx.idDisplay),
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
      const minShare = 0.85;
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
          if (
            sub === 'Medieval East Slavic' &&
            (c === 'moldova' || c === 'romania') &&
            availSet.has('East Slavic') &&
            availSet.has('Eastern Romance (Romanian & Moldovan)')
          ) {
            return {
              lowerBounds: {
                'East Slavic': 0.55,
                'Eastern Romance (Romanian & Moldovan)': 0.30,
              },
              appliedPins: [
                { group: 'East Slavic', minShare: 0.55, rationale: 'Cross-epoch subgroup continuity' },
                { group: 'Eastern Romance (Romanian & Moldovan)', minShare: 0.30, rationale: 'Carpathian-Dniester Eastern Romance substrate preventing distant Western Balkan drift' },
              ],
              ruleId: 'ancient_ctx:East Slavic+Eastern Romance',
            };
          }
          pin =
            sub === 'Eastern Early Slavic (Antes)' || sub === 'Medieval East Slavic'
              ? 'East Slavic'
              : sub === 'Southern Early Slavic (Sclaveni)' || sub === 'Medieval South Slavic'
                ? 'South Slavic'
                : null;
        } else if (isSub && key === 'Germanic') {
          if (
            sub === 'East Germanic' &&
            (c === 'bulgaria' || c === 'romania') &&
            availSet.has('North Germanic (Scandinavian)')
          ) {
            const localSub = availSet.has('Eastern Romance (Romanian & Moldovan)')
              ? 'Eastern Romance (Romanian & Moldovan)'
              : availSet.has('South Slavic')
                ? 'South Slavic'
                : null;
            if (localSub) {
              return {
                lowerBounds: {
                  'North Germanic (Scandinavian)': 0.45,
                  [localSub]: 0.35,
                },
                appliedPins: [
                  { group: 'North Germanic (Scandinavian)', minShare: 0.45, rationale: 'East Germanic Gothic continuity' },
                  { group: localSub, minShare: 0.35, rationale: 'Lower Danube Moesian local substrate preventing Albanian drift' },
                ],
                ruleId: `ancient_ctx:East Germanic+${localSub}`,
              };
            }
            pin = 'North Germanic (Scandinavian)';
          } else {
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
