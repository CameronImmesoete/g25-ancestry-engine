import type { GranularityMode, MapEpoch } from './types.js';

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

interface RegionalOverrideRule {
  readonly id: string;
  readonly match: (ctx: NormalizedTargetCtx) => boolean;
  readonly pins: EpochPinSpec;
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
  'Levantine & Jewish Diaspora',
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

const p = (group: string, minShare: number, rationale: string): KnownGroupPin => ({
  group,
  minShare,
  rationale,
});

/**
 * LAYER 1: Fine regional overrides matched strictly against `id` + `display` AND guarded by
 * canonical `macroGroup` / `subgroup` so country prefixes or regional tokens can never collide
 * with unrelated populations (e.g. `mod_serb`, `mod_belarusian`, `mod_bengali`, `mod_athabaskan`,
 * `New Zealand`, `New England`, `Basque France`, `Greek Apulia`, `Croat Austria Burgenland`).
 */
const REGIONAL_OVERRIDE_RULES: readonly RegionalOverrideRule[] = [
  // ---- NORTH ATLANTIC & SCANDINAVIA ----
  {
    id: 'icelandic',
    match: ctx => isNonDiaspora(ctx) && isGermanic(ctx) && /\b(?:iceland\w*|faroese)\b/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [
          p('Germanic', 0.55, 'Documented Norse settlement of Iceland and Faroes (Helgason 2000; Ebenesersdottir 2018)'),
          p('Insular Celtic', 0.15, 'Documented Gaelic founder contribution in the North Atlantic'),
        ],
        subgroup: [
          p('North Germanic', 0.55, 'West Norse founder ancestry in Iceland and Faroes (Ebenesersdottir 2018)'),
          p('Gaelic & Pictish (Scotland & Ireland)', 0.15, 'Insular Gaelic founder component in Iceland and Faroes'),
        ],
        fallbackSubgroup: [p('North Germanic', 0.55, 'West Norse founder ancestry in Iceland and Faroes')],
      },
      iron_age: {
        parent: [
          p('Germanic', 0.55, 'Scandinavian Iron Age Germanic ancestry in Iceland and Faroes'),
          p('Insular Celtic', 0.15, 'Insular Celtic founder component in Iceland and Faroes'),
        ],
        subgroup: [
          p('North Germanic', 0.55, 'North Germanic Iron Age ancestry in Iceland and Faroes'),
          p('Gaelic & Pictish (Scotland & Ireland)', 0.15, 'Northern Insular Celtic ancestry in Iceland and Faroes'),
        ],
      },
      medieval: {
        parent: [p('Viking / Norse', 0.65, 'Medieval North Atlantic Norse continuity')],
        subgroup: [p('North Atlantic Norse', 0.55, 'Medieval Icelandic and Faroese North Atlantic Norse continuity')],
      },
      copper_bronze: {
        parent: [p('Unetice & Nordic BA', 0.40, 'Nordic Bronze Age core of Scandinavian ancestry')],
        subgroup: [p('Nordic Bronze Age', 0.40, 'Nordic Bronze Age core of Scandinavian ancestry')],
      },
    },
  },
  {
    id: 'scandinavian_danish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      !/new zealand/.test(ctx.idDisplay) &&
      /\b(?:danish|denmark|jutland|zealand|funen|bornholm|mod_dk_)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.70, 'Danish continuity from Migration North Germanic (Margaryan 2020; McColl 2026)')],
        subgroup: [p('North Germanic', 0.70, 'Conservative lower bound preventing Weser-Rhine drift conflation in Danes')],
      },
      iron_age: {
        parent: [p('Germanic', 0.70, 'Iron Age Danish Germanic continuity')],
        subgroup: [p('North Germanic', 0.70, 'Iron Age North Germanic continuity in Denmark')],
      },
      medieval: {
        parent: [p('Viking / Norse', 0.65, 'Medieval Danish Norse continuity')],
        subgroup: [p('Medieval Danish', 0.55, 'Direct Medieval Danish continuity (Margaryan 2020)')],
      },
      copper_bronze: {
        parent: [p('Unetice & Nordic BA', 0.50, 'Nordic Bronze Age continuity in Denmark')],
        subgroup: [p('Nordic Bronze Age', 0.50, 'Nordic Bronze Age continuity in Denmark')],
      },
    },
  },
  {
    id: 'scandinavian_norwegian',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:norw\w*|trondelag|rogaland|troms|mod_no_)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.70, 'Norwegian continuity from Migration North Germanic (Margaryan 2020; McColl 2026)')],
        subgroup: [p('North Germanic', 0.70, 'Conservative lower bound preventing Weser-Rhine drift conflation in Norwegians')],
      },
      iron_age: {
        parent: [p('Germanic', 0.70, 'Iron Age Norwegian Germanic continuity')],
        subgroup: [p('North Germanic', 0.70, 'Iron Age North Germanic continuity in Norway')],
      },
      medieval: {
        parent: [p('Viking / Norse', 0.65, 'Medieval Norwegian Norse continuity')],
        subgroup: [p('Viking Norwegian', 0.55, 'Direct Viking Norwegian continuity (Margaryan 2020)')],
      },
      copper_bronze: {
        parent: [p('Unetice & Nordic BA', 0.50, 'Nordic Bronze Age continuity in Norway')],
        subgroup: [p('Nordic Bronze Age', 0.50, 'Nordic Bronze Age continuity in Norway')],
      },
    },
  },
  {
    id: 'scandinavian_swedish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:swed\w*|gotland|skane|dalarna|jamtland|vasterbotten|mod_se_)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.70, 'Swedish continuity from Migration North Germanic (Margaryan 2020; Rodriguez-Varela 2023)')],
        subgroup: [p('North Germanic', 0.70, 'Conservative lower bound preventing Weser-Rhine drift conflation in Swedes')],
      },
      iron_age: {
        parent: [p('Germanic', 0.70, 'Iron Age Swedish Germanic continuity')],
        subgroup: [p('North Germanic', 0.70, 'Iron Age North Germanic continuity in Sweden')],
      },
      medieval: {
        parent: [p('Viking / Norse', 0.65, 'Medieval Swedish Norse continuity')],
        subgroup: [p('Viking Swedish', 0.55, 'Direct Viking Swedish continuity (Margaryan 2020; Rodriguez-Varela 2023)')],
      },
      copper_bronze: {
        parent: [p('Unetice & Nordic BA', 0.50, 'Nordic Bronze Age continuity in Sweden')],
        subgroup: [p('Nordic Bronze Age', 0.50, 'Nordic Bronze Age continuity in Sweden')],
      },
    },
  },

  // ---- BRITISH ISLES & INSULAR CELTIC ----
  {
    id: 'irish_gaelic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:irish|ireland|ulster|munster|connacht|leinster|mod_ie_)/.test(ctx.idDisplay) &&
      !/northern ireland|mod_ie_ni/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Insular Celtic', 0.65, 'Insular Celtic Gaelic continuity across Ireland (Cassidy 2025; Gretzinger 2022)')],
        subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.65, 'Gaelic Insular Celtic continuity across Ireland')],
        fallbackSubgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Insular Celtic fallback when core-only Migration shard is active')],
      },
      iron_age: {
        parent: [p('Insular Celtic', 0.65, 'Iron Age Insular Celtic continuity in Ireland')],
        subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.65, 'Northern Insular / Gaelic continuity in Ireland')],
      },
      medieval: {
        parent: [p('Medieval Insular', 0.65, 'Medieval Irish continuity')],
        subgroup: [p('Medieval Irish', 0.60, 'Medieval Irish continuity')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.60, 'British and Irish Bell Beaker turnover (Olalde 2018)')],
        subgroup: [p('Bell Beaker (North Sea / Britain)', 0.55, 'Insular Bell Beaker foundation')],
      },
    },
  },
  {
    id: 'welsh_cornish_breton',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:welsh|wales|cornish|cornwall|breton|brittany|mod_fr_bret|mod_wal)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Insular Celtic', 0.55, 'Brythonic Insular Celtic continuity in Wales, Cornwall, and Brittany (Leslie 2015; Gretzinger 2022)')],
        subgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Prevents North Sea Germanic and Gallo-Romance collinearity from overriding Brythonic ancestry')],
      },
      iron_age: {
        parent: [p('Insular Celtic', 0.55, 'Iron Age Brythonic continuity')],
        subgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Iron Age Brythonic continuity')],
      },
      medieval: {
        parent: [p('Medieval Insular', 0.50, 'Medieval Insular Brythonic continuity')],
        subgroup: [p('Medieval Welsh & Breton', 0.45, 'Direct Medieval Welsh and Breton Insular continuity (Margaryan 2020; Patterson 2022)')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.55, 'Atlantic / British Bell Beaker core')],
        subgroup: [p('Bell Beaker (North Sea / Britain)', 0.50, 'British Bell Beaker core')],
      },
    },
  },
  {
    id: 'scottish_orkney',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isCeltic(ctx) &&
      /\b(?:scottish|scotland|orcadian|orkney|shetland|hebrides|western isles|grampian|northern ireland|mod_sc_|mod_ie_ni)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Insular Celtic', 0.52, 'Pictish and Gaelic Insular Celtic foundation in Scotland and Ulster (Morez 2023)')],
        subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.52, 'Gaelic and Pictish Insular Celtic baseline in Scotland and Ulster')],
        fallbackSubgroup: [p('Brythonic (Britain & Wales)', 0.45, 'Insular Celtic fallback when core-only Migration shard is active')],
      },
      iron_age: {
        parent: [p('Insular Celtic', 0.45, 'Iron Age Insular Celtic continuity in Scotland')],
        subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.45, 'Iron Age Northern Insular / Pictish-Gaelic continuity in Scotland')],
      },
      medieval: {
        parent: [p('Medieval Insular', 0.45, 'Medieval Scottish and Pictish Insular continuity')],
        subgroup: [p('Medieval Scottish & Pictish', 0.45, 'Direct Medieval Scottish and Orkney Insular continuity (Margaryan 2020; Morez 2023)')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.55, 'British Bell Beaker core')],
        subgroup: [p('Bell Beaker (North Sea / Britain)', 0.50, 'British Bell Beaker core')],
      },
    },
  },
  {
    id: 'english',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      !/new england|cornwall|cornish/.test(ctx.idDisplay) &&
      /\b(?:english|england|east anglia|yorkshire|kent|sussex|devon|dorset|somerset|mod_en_)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [
          p('Germanic', 0.45, 'Anglo-Saxon Migration-era Continental North Sea input in England (Gretzinger 2022)'),
          p('Insular Celtic', 0.25, 'Romano-British Brythonic continuity in England (Gretzinger 2022)'),
        ],
        subgroup: [
          p('West Germanic (North Sea)', 0.42, 'Anglo-Saxon North Sea Germanic input in England (Gretzinger 2022)'),
          p('Brythonic (Britain & Wales)', 0.25, 'Romano-British Brythonic continuity in England (Gretzinger 2022)'),
        ],
      },
      iron_age: {
        parent: [
          p('Germanic', 0.40, 'North Sea Germanic input into England'),
          p('Insular Celtic', 0.25, 'Iron Age Brythonic continuity in England'),
        ],
        subgroup: [
          p('West Germanic (North Sea)', 0.38, 'North Sea Germanic input'),
          p('Brythonic (Britain & Wales)', 0.25, 'Iron Age Brythonic continuity'),
        ],
      },
      medieval: {
        parent: [p('Medieval Insular', 0.55, 'Medieval English continuity')],
        subgroup: [p('Medieval English', 0.55, 'Medieval English continuity')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.50, 'British and Lower Rhine Bell Beaker core')],
        subgroup: [p('Bell Beaker (North Sea / Britain)', 0.45, 'British Bell Beaker core')],
      },
    },
  },

  // ---- CONTINENTAL WEST GERMANIC (NORTH SEA vs WESER-RHINE vs ELBE DISAMBIGUATION) ----
  {
    id: 'north_sea_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:fris\w*|friesland|lower saxony|niedersachsen|schleswig|holstein|hamburg|bremen|groningen|drenthe|overijssel|mod_de_ni|mod_de_sh|mod_de_hh|mod_nl_fr|mod_nl_gr)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.60, 'Saxon and Frisian North Sea Germanic continuity (Gretzinger 2022; McColl 2026)')],
        subgroup: [p('West Germanic (North Sea)', 0.45, 'Disambiguates North Sea Saxon/Frisian from Weser-Rhine and Elbe drift')],
      },
      iron_age: {
        parent: [p('Germanic', 0.60, 'Iron Age North Sea Germanic continuity')],
        subgroup: [p('West Germanic (North Sea)', 0.45, 'Iron Age North Sea Germanic continuity')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.50, 'Medieval Northern German / Low Countries continuity')],
        subgroup: [p('Medieval German', 0.40, 'Medieval German continuity')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.40, 'Lower Rhine / North Sea Bell Beaker and Nordic BA heritage')],
        subgroup: [p('Bell Beaker (Lower Rhine)', 0.35, 'Lower Rhine Bell Beaker core (Olalde 2026)')],
      },
    },
  },
  {
    id: 'weser_rhine_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:dutch|netherlands|holland|flemish|flanders|belgi(?:an|um)\w*|rhineland|rheinland|westphal\w*|nordrhein|north rhine|nrw|hesse|hessen|palatinate|pfalz|saarland|luxembourg\w*|mod_nl_|mod_nl\b|mod_be_|mod_be\b|mod_de_nrw|mod_de_nw|mod_de_he|mod_de_rp|mod_de_sl)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.60, 'Frankish / Weser-Rhine Germanic continuity across the Rhineland, Saarland, Luxembourg, and Low Countries (McColl 2026; Blocher 2026)')],
        subgroup: [p('West Germanic (Weser-Rhine)', 0.60, 'Disambiguates Frankish Weser-Rhine Germanic from Elbe, North Sea, and Gallic drift')],
      },
      iron_age: {
        parent: [p('Germanic', 0.45, 'Weser-Rhine Germanic continuity')],
        subgroup: [p('West Germanic (Weser-Rhine)', 0.40, 'Iron Age Weser-Rhine Germanic continuity')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.50, 'Medieval Low Countries and Rhineland continuity')],
        subgroup: [p('Medieval Low Countries', 0.40, 'Medieval Low Countries continuity')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.45, 'Lower Rhine Bell Beaker core (Olalde 2026)')],
        subgroup: [p('Bell Beaker (Lower Rhine)', 0.40, 'Lower Rhine Bell Beaker core (Olalde 2026)')],
      },
    },
  },
  {
    id: 'east_german_elbe_slavic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:saxony|sachsen|brandenburg|berlin|mecklenburg|pomerania|pommern|silesia|schlesien|prussia|lausitz|lusatia|sorb\w*|mod_de_sn|mod_de_st|mod_de_bb|mod_de_be|mod_de_mv)/.test(ctx.idDisplay) &&
      !/lower saxony|niedersachsen/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [
          p('Germanic', 0.35, 'Elbe Germanic and Ostsiedlung ancestry in Eastern Germany (Gretzinger 2025)'),
          p('Slavic', 0.15, 'Polabian / Sorbian Early Slavic substrate in Eastern Germany (Gretzinger 2025)'),
        ],
        subgroup: [
          p('West Germanic (Elbe)', 0.35, 'Elbe Germanic core in Saxony, Brandenburg, and East Germany'),
          p('Early Slavic', 0.15, 'West Slavic substrate in Eastern Germany'),
        ],
      },
      iron_age: {
        parent: [p('Germanic', 0.40, 'Elbe Germanic core in East-Central Germany')],
        subgroup: [p('West Germanic (Elbe)', 0.35, 'Elbe Germanic subgroup continuity')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.40, 'Medieval German continuity')],
        subgroup: [p('Medieval German', 0.35, 'Medieval German continuity')],
      },
      copper_bronze: {
        parent: [p('Corded Ware', 0.30, 'Central European Corded Ware / Unetice foundation')],
        subgroup: [p('Unetice EBA', 0.30, 'Central German Unetice EBA core')],
      },
    },
  },
  {
    id: 'swiss_german',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:swiss.*german|liechtenstein\w*|mod_ch_de)\b/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Germanic', 0.60, 'Alemannic Elbe Germanic majority alongside Alpine and Gallo-Roman substrate in German-speaking Switzerland and Liechtenstein')],
        subgroup: [p('West Germanic (Elbe)', 0.56, 'Alemannic Elbe Germanic primary ancestry in Swiss Germans and Liechtensteiners')],
      },
      iron_age: {
        parent: [p('Germanic', 0.45, 'Elbe Germanic continuity in German-speaking Switzerland')],
        subgroup: [p('West Germanic (Elbe)', 0.40, 'Elbe Germanic continuity in Swiss Germans')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.50, 'Medieval German and Alpine continuity')],
        subgroup: [p('Medieval German', 0.45, 'Medieval German continuity in German-speaking Switzerland')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.35, 'Central European Bell Beaker / Alpine foundation')],
        subgroup: [p('Bell Beaker (Central Europe)', 0.30, 'Central European Bell Beaker core')],
      },
    },
  },
  {
    id: 'elbe_alpine_germanic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGermanic(ctx) &&
      /\b(?:bavaria\w*|bayern|swabia\w*|schwaben|baden|wurttemberg|thuring\w*|austria\w*|tyrol|tirol|carinthia|salzburg|styria|vorarlberg|burgenland|vienna|alsat\w*|alsace|mod_german\b|mod_de_by|mod_de_bw|mod_de_th|mod_at_|mod_at\b)/.test(ctx.idDisplay) &&
      (!/italian|french|ticino/.test(ctx.idDisplay) || /\b(?:alsac\w*|alsat\w*)\b/.test(ctx.idDisplay)),
    pins: {
      migration: {
        parent: [p('Germanic', 0.58, 'Baiuvaric, Alemannic, Alsatian, and Austrian Elbe Germanic core (Veeramah 2018; Gretzinger 2025)')],
        subgroup: [p('West Germanic (Elbe)', 0.58, 'Disambiguates Elbe Germanic across Bavaria, Baden-Wurttemberg, Alsace, and Austria from Slavic and Gallo-Roman drift')],
      },
      iron_age: {
        parent: [p('Germanic', 0.45, 'Elbe Germanic continuity in Central and Southern Germany, Alsace, and Austria')],
        subgroup: [p('West Germanic (Elbe)', 0.40, 'Elbe Germanic continuity')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.50, 'Medieval German continuity')],
        subgroup: [p('Medieval German', 0.45, 'Medieval German continuity')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.35, 'Central European Bell Beaker / Lech Valley foundation (Mittnik 2019)')],
        subgroup: [p('Bell Beaker (Central Europe)', 0.30, 'Bavarian / Central European Bell Beaker core')],
      },
    },
  },

  // ---- FRANCE (NORTHERN vs SOUTHERN GALLIC & GALLO-ROMAN) ----
  {
    id: 'southern_france_occitania',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGalloRomance(ctx) &&
      /\b(?:provenc\w*|occitani\w*|aquitain\w*|nouvelle|auvergne|languedoc|gascon\w*|gascogn\w*|corsic\w*|bearn|bigorre|chalosse|southfrench|french south|pyrenees|toulouse|bordeaux|limousin|perigord|charente|poitou|mod_fr_occ|mod_fr_naq|mod_fr_paca|mod_fr_ara|mod_fr_cor)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Gallic & Gallo-Roman', 0.55, 'Narbonensis and Aquitanian Gallo-Roman continuity (Fischer 2022; Alves 2024)')],
        subgroup: [p('Southern Gallo-Romance (Narbonensis / Aquitania)', 0.55, 'Southern Gallo-Romance continuity preventing Iberian Vasconic overflow across Aquitaine and Occitanie')],
      },
      iron_age: {
        parent: [p('Continental Celtic', 0.45, 'Iron Age Gaulish continuity in Southern France')],
        subgroup: [p('Gaulish (La Tene)', 0.40, 'La Tene Gaulish foundation')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.45, 'Medieval French Western European continuity')],
        subgroup: [p('Medieval French', 0.45, 'Direct Medieval French continuity (Antonio 2024; McColl 2026)')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.40, 'Western European Bell Beaker foundation')],
        subgroup: [p('Bell Beaker (Western Europe)', 0.35, 'Western European Bell Beaker core')],
      },
    },
  },
  {
    id: 'northern_france_wallonia',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isGalloRomance(ctx) &&
      /\b(?:french|france|ile-de-france|norman\w*|picard\w*|pas-de-calais|champagne|lorraine|burgund\w*|bourgogne|paris|walloon|romandie|belgian.*luxembourg|mod_fr_|mod_fr\b|mod_ch_fr)/.test(ctx.idDisplay) &&
      !/canadian|quebec|acadian|breton|brittany|alsace|alsat/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Gallic & Gallo-Roman', 0.45, 'Northern Gallic and Gallo-Roman continuity across France and Wallonia (Fischer 2022; Alves 2024)')],
        subgroup: [p('Northern Gallic & Gallo-Roman', 0.45, 'Northern Gallic & Gallo-Roman continuity')],
      },
      iron_age: {
        parent: [p('Continental Celtic', 0.45, 'Iron Age Gaulish continuity across France')],
        subgroup: [p('Gaulish (La Tene)', 0.45, 'La Tene Gaulish core')],
      },
      medieval: {
        parent: [p('Medieval Western Euro', 0.45, 'Medieval French Western European continuity')],
        subgroup: [p('Medieval French', 0.45, 'Direct Medieval French continuity across Northern France and Wallonia (Antonio 2024)')],
      },
      copper_bronze: {
        parent: [p('Bell Beaker', 0.40, 'Western European Bell Beaker foundation')],
        subgroup: [p('Bell Beaker (Western Europe)', 0.35, 'Western European Bell Beaker core')],
      },
    },
  },

  // ---- ITALY (SARDINIA vs NORTHERN ALPINE vs CENTRAL/SOUTHERN LAZIO) ----
  {
    id: 'sardinia_nuragic',
    match: ctx => isNonDiaspora(ctx) && isItaloRomance(ctx) && /\b(?:sardin\w*|mod_it_sar)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Italic Roman', 0.55, 'Sardinian Roman-era continuity (Marcus 2020)')],
        subgroup: [p('Italic Roman', 0.50, 'Conservative Late Antique Italic/Sardinian continuity')],
      },
      iron_age: {
        parent: [p('Italic', 0.55, 'Iron Age Nuragic and Insular Italic continuity (Marcus 2020)')],
        subgroup: [p('Sicani & Insular Italic', 0.50, 'Insular Italic / Nuragic continuity')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Italian and Mediterranean island continuity')],
        subgroup: [p('Medieval Italian & Sicilian', 0.50, 'Medieval Italian continuity')],
      },
      copper_bronze: {
        parent: [p('Italic & Nuragic BA', 0.65, 'Direct Nuragic Bronze Age continuity in Sardinia (Marcus 2020)')],
        subgroup: [p('Italic & Nuragic BA', 0.65, 'Direct Nuragic Bronze Age continuity in Sardinia')],
      },
    },
  },
  {
    id: 'northern_italy_alpine',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isItaloRomance(ctx) &&
      /\b(?:lombard\w*|piedmont\w*|piemonte|liguria\w*|venet\w*|trentino|friuli|emilia|aosta|bergamo|milan|south tyrol|swiss.*italian|ticino|mod_it_pie|mod_it_ven|mod_it_lom|mod_it_fvg|mod_it_emr|mod_ch_it)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Italic Roman', 0.50, 'Cisalpine and Alpine Roman continuity in Northern Italy and Ticino (Antonio 2019; Posth 2021)')],
        subgroup: [p('Alpine Roman', 0.40, 'Alpine / Cisalpine Roman foundation in Northern Italy and Ticino')],
      },
      iron_age: {
        parent: [p('Italic', 0.45, 'Iron Age Italic and Etruscan continuity in Northern/Central Italy')],
        subgroup: [p('Etruscan', 0.35, 'Northern/Central Italic continuity')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.45, 'Medieval Italian continuity')],
        subgroup: [p('Medieval Italian & Sicilian', 0.45, 'Medieval Italian continuity')],
      },
      copper_bronze: {
        parent: [p('Italic & Nuragic BA', 0.40, 'Bronze Age Italian continuity')],
        subgroup: [p('Italic & Nuragic BA', 0.40, 'Bronze Age Italian continuity')],
      },
    },
  },
  {
    id: 'central_southern_italy_lazio',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isItaloRomance(ctx) &&
      /\b(?:italian|italy|lazio|rome|tuscan\w*|toscana|umbria|marche|abruzzo|campania|apulia|puglia|calabria|basilicata|sicil\w*|maltese|malta|mod_it_tus|mod_it_laz|mod_it_apu|mod_it_sic|mod_it_cam|mod_it_cal|mod_mt_|mod_mt\b)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Italic Roman', 0.55, 'Late Antique Italic Roman continuity in Central and Southern Italy (Antonio 2019)')],
        subgroup: [p('Italic Roman', 0.55, 'Prevents Byzantine Anatolian from outscoring native Italic Roman in Lazio and Peninsular Italy')],
      },
      iron_age: {
        parent: [p('Italic', 0.45, 'Iron Age Latin and Italic continuity (Antonio 2019)')],
        subgroup: [p('Latin & Italic', 0.40, 'Iron Age Latin and Italic core')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.50, 'Medieval Italian and Sicilian continuity')],
        subgroup: [p('Medieval Italian & Sicilian', 0.50, 'Medieval Italian and Sicilian continuity')],
      },
      copper_bronze: {
        parent: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')],
        subgroup: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')],
      },
    },
  },

  // ---- SOUTHERN CONE (PAMPAS & PATAGONIA vs AMAZONIAN BRAZIL) ----
  {
    id: 'southern_cone_pampas_patagonia',
    match: ctx =>
      isNonDiaspora(ctx) &&
      ctx.subgroup === 'Amazonian & Southern Cone' &&
      /\b(?:mapuche|wichi|chane|patagon\w*|pampas|selknam|yamana|argentin\w*|chile\w*|paraguay\w*|uruguay\w*)\b/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('South American Lowland & Cone', 0.80, 'Southern Cone and Pampas continuity (Posth 2018; Krettek 2026)')],
        subgroup: [p('Pampas & Patagonian Cone', 0.76, 'Pampas and Patagonian Cone continuity')],
      },
      iron_age: {
        parent: [p('South American Lowland & Cone', 0.76, 'Iron-era Southern Cone and Pampas continuity')],
        subgroup: [p('Pampas & Patagonian Cone', 0.72, 'Pampas and Patagonian Cone continuity')],
      },
      medieval: {
        parent: [p('South American Lowland & Cone', 0.76, 'Late Pre-Columbian Southern Cone and Pampas continuity (Nakatsuka 2020; Krettek 2026)')],
        subgroup: [p('Pampas & Patagonian Cone', 0.72, 'Pampas and Patagonian Cone continuity')],
      },
      copper_bronze: {
        parent: [p('South American Lowland & Cone', 0.76, 'Middle-Late Holocene Southern Cone and Pampas continuity (Krettek 2026)')],
        subgroup: [p('Pampas & Patagonian Cone', 0.72, 'Pampas and Patagonian Cone continuity')],
      },
    },
  },

  // ---- GANSU / QINGHAI MONGOLIC & TIBETIC CONTACT ----
  {
    id: 'gansu_qinghai_mongolic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.macroGroup === 'Steppe Mongolic & Turkic' || ctx.macroGroup === 'Tibetic & Highland') &&
      /\b(?:bonan|baoan|dongxiang|yugur|tu)\b/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [
          p('Rouran, Turkic & Kushan Steppe', 0.58, 'Mongolic and Hexi Steppe continuity in Gansu and Qinghai (Jeong 2020; Wang 2021)'),
          p('Sixteen Kingdoms & Northern Wei', 0.28, 'Yellow River and Hexi Corridor Sino-Tibetan substrate preventing Kofun/Korea collinearity'),
        ],
        subgroup: [
          p('Rouran & Gokturk Steppe', 0.55, 'Eastern Steppe continuity in Gansu and Qinghai'),
          p('Northern Wei & Hexi Corridor', 0.28, 'Hexi Corridor substrate preventing Kofun/Korea collinearity'),
        ],
      },
      iron_age: {
        parent: [
          p('Xiongnu & Eastern Steppe IA', 0.55, 'Eastern Steppe Iron Age continuity'),
          p('Han & Warring States', 0.25, 'Hexi Corridor Yellow River substrate'),
        ],
        subgroup: [
          p('Xiongnu Confederation', 0.50, 'Xiongnu Eastern Steppe continuity'),
          p('Hexi Corridor & Gansu Han', 0.25, 'Hexi Corridor substrate'),
        ],
      },
      medieval: {
        parent: [p('Medieval Mongol & Uygur Steppe', 0.60, 'Medieval Mongol Steppe continuity in Gansu and Qinghai')],
        subgroup: [p('Mongol Empire Steppe', 0.55, 'Mongol Empire Steppe continuity')],
      },
      copper_bronze: {
        parent: [p('Yellow River LN-BA', 0.45, 'Upper Yellow River Qijia/Majiayao foundation')],
        subgroup: [p('Upper Yellow River (Qijia / Majiayao)', 0.45, 'Upper Yellow River BA foundation')],
      },
    },
  },

  // ---- IBERIA (NORTHERN & VASCONIC vs MEDITERRANEAN NE vs SOUTHERN & ATLANTIC) ----
  {
    id: 'iberian_vasconic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.subgroup === 'Vasconic (Basque)' ||
        (isIberian(ctx) &&
          /\b(?:basque|vascon\w*|pais[_ ]?vasco|araba|alava|baztan|biscay|bizkaia|gipuzkoa|guipuzcoa|mod_basque)\b/.test(
            ctx.idDisplay,
          ))),
    pins: {
      migration: {
        parent: [p('Iberian', 0.70, 'Direct Iron Age Vasconic / Northern Iberian continuity in Basques (Olalde 2019; Rodriguez-Varela 2024)')],
        subgroup: [p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.70, 'Direct Northern Vasconic Iberian continuity in Basques (Rodriguez-Varela 2024)')],
        fallbackSubgroup: [p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.55, 'Iberian subgroup fallback')],
      },
      iron_age: {
        parent: [p('Iberian', 0.70, 'Iron Age Basque / Iberian continuity (Olalde 2019)')],
        subgroup: [p('Iberian', 0.65, 'Iron Age Basque / Iberian core')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.65, 'Medieval Iberian continuity')],
        subgroup: [p('Medieval Iberian', 0.65, 'Medieval Iberian continuity')],
      },
      copper_bronze: {
        parent: [p('Iberian BA', 0.65, 'Iberian Bronze Age turnover continuity in Basques (Olalde 2019)')],
        subgroup: [p('Iberian Argaric BA', 0.60, 'Iberian Bronze Age core')],
      },
    },
  },
  {
    id: 'iberian_northern_spanish',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /\b(?:navarr\w*|cantabr\w*|astur\w*|la[_ ]?rioja|rioja\w*|castill\w*|castile|leon|galic\w*|aragon\w*|soria|burgos|mod_es_ast|mod_es_gal|mod_es_cyl)\b/.test(
        ctx.idDisplay,
      ),
    pins: {
      migration: {
        parent: [p('Iberian', 0.55, 'Northern Iberian continuity across Navarre, Cantabria, Asturias, Galicia, Aragon, and the Meseta (Olalde 2019; Rodriguez-Varela 2024)')],
        subgroup: [p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.55, 'Northern and Vasconic Iberian continuity across Northern Spain and the Meseta')],
        fallbackSubgroup: [p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.45, 'Iberian subgroup fallback')],
      },
      iron_age: {
        parent: [p('Iberian', 0.50, 'Iron Age Iberian continuity (Olalde 2019)')],
        subgroup: [p('Iberian', 0.45, 'Iron Age Iberian core')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Iberian continuity')],
        subgroup: [p('Medieval Iberian', 0.55, 'Medieval Iberian continuity')],
      },
      copper_bronze: {
        parent: [p('Iberian BA', 0.50, 'Iberian Bronze Age continuity (Olalde 2019)')],
        subgroup: [p('Iberian Argaric BA', 0.45, 'Iberian Bronze Age core')],
      },
    },
  },
  {
    id: 'iberian_med_ne',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /\b(?:catal\w*|valenc\w*|balear\w*|mallorc\w*|menorc\w*|ibiz\w*|eiviss\w*|giron\w*|barcelon\w*|tarragon\w*|lleid\w*|penedes|castello|alacant|alicant\w*|pirineu|ebre|andorr\w*|mod_es_cat|mod_es_val)\b/.test(
        ctx.idDisplay,
      ),
    pins: {
      migration: {
        parent: [p('Iberian', 0.55, 'Mediterranean and Tarraconensis Iberian continuity across Catalonia, Valencia, and the Balearics (Olalde 2019; Carrion 2026)')],
        subgroup: [p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.56, 'Tarraconensis and Mediterranean NE Iberian continuity (Carrion 2026)')],
        fallbackSubgroup: [p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.45, 'Iberian subgroup fallback')],
      },
      iron_age: {
        parent: [p('Iberian', 0.50, 'Iron Age Iberian continuity (Olalde 2019)')],
        subgroup: [p('Iberian', 0.45, 'Iron Age Iberian core')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Iberian continuity')],
        subgroup: [p('Medieval Iberian', 0.55, 'Medieval Iberian continuity')],
      },
      copper_bronze: {
        parent: [p('Iberian BA', 0.50, 'Iberian Bronze Age continuity (Olalde 2019)')],
        subgroup: [p('Iberian Argaric BA', 0.45, 'Iberian Bronze Age core')],
      },
    },
  },
  {
    id: 'iberian_south_atlantic',
    match: ctx =>
      isNonDiaspora(ctx) &&
      isIberian(ctx) &&
      /(?:\b(?:andalus\w*|andaluc\w*|murci\w*|extremadur\w*|portug\w*|algarv\w*|minho|alentej\w*|azore\w*|madeir\w*|canar\w*|gibraltar\w*|mod_es_and|mod_portuguese)\b|\bmod_pt_)/.test(
        ctx.idDisplay,
      ),
    pins: {
      migration: {
        parent: [p('Iberian', 0.55, 'Baetican and Lusitanian Hispano-Roman continuity across Southern Spain, Portugal, and the Canary Islands (Olalde 2019; Roca-Rada 2025; Carrion 2026)')],
        subgroup: [p('Southern & Atlantic Hispano-Roman (Baetica / Lusitania)', 0.55, 'Baetican and Lusitanian Hispano-Roman continuity (Roca-Rada 2025; Carrion 2026)')],
        fallbackSubgroup: [p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.45, 'Iberian subgroup fallback')],
      },
      iron_age: {
        parent: [p('Iberian', 0.50, 'Iron Age Iberian continuity (Olalde 2019)')],
        subgroup: [p('Iberian', 0.45, 'Iron Age Iberian core')],
      },
      medieval: {
        parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Iberian continuity')],
        subgroup: [p('Medieval Iberian', 0.55, 'Medieval Iberian continuity')],
      },
      copper_bronze: {
        parent: [p('Iberian BA', 0.50, 'Iberian Bronze Age continuity (Olalde 2019)')],
        subgroup: [p('Iberian Argaric BA', 0.45, 'Iberian Bronze Age core')],
      },
    },
  },

  // ---- CZECH vs POLISH/EAST SLAVIC ----
  {
    id: 'czech_moravian',
    match: ctx =>
      isNonDiaspora(ctx) &&
      (ctx.subgroup === 'West Slavic' || (!ctx.macroGroup && !ctx.subgroup)) &&
      /\b(?:czech\w*|bohemia\w*|moravia\w*|mod_cz_|mod_cz\b)/.test(ctx.idDisplay),
    pins: {
      migration: {
        parent: [p('Slavic', 0.45, 'Early Slavic foundation in Bohemia and Moravia (Gretzinger 2025)')],
        subgroup: [p('Early Slavic', 0.45, 'Early Slavic foundation alongside Central European Germanic/Celtic strata')],
      },
      iron_age: {
        parent: [p('Slavic', 0.35, 'Proto-Slavic ancestry in Bohemia/Moravia')],
        subgroup: [p('Early Slavic', 0.35, 'Early Slavic ancestry in Czechia')],
      },
      medieval: {
        parent: [p('Medieval Slavic & Rus', 0.45, 'Medieval West Slavic continuity')],
        subgroup: [p('Medieval West Slavic', 0.45, 'Medieval West Slavic continuity')],
      },
      copper_bronze: {
        parent: [p('Unetice & Nordic BA', 0.35, 'Bohemian Unetice Early Bronze Age foundation (Papac 2021)')],
        subgroup: [p('Unetice EBA', 0.35, 'Bohemian Unetice EBA core')],
      },
    },
  },
];

/**
 * LAYER 2: Complete 100% Closed-Union Pinning Table across EVERY canonical ModernSubgroup
 * (all 76 canonical subgroups across 7 world regions x all 4 historical epochs x both cuts).
 */
const MODERN_SUBGROUP_PINS: Readonly<Record<string, EpochPinSpec>> = {
  'North Germanic (Scandinavian)': {
    migration: { parent: [p('Germanic', 0.70, 'Scandinavian North Germanic continuity')], subgroup: [p('North Germanic', 0.70, 'North Germanic continuity')] },
    iron_age: { parent: [p('Germanic', 0.70, 'Iron Age North Germanic continuity')], subgroup: [p('North Germanic', 0.70, 'Iron Age North Germanic continuity')] },
    medieval: { parent: [p('Viking / Norse', 0.65, 'Medieval Norse continuity')], subgroup: [p('Viking Swedish', 0.30, 'Medieval Scandinavian Norse floor')] },
    copper_bronze: { parent: [p('Unetice & Nordic BA', 0.50, 'Nordic Bronze Age continuity')], subgroup: [p('Nordic Bronze Age', 0.50, 'Nordic Bronze Age continuity')] },
  },
  'Northwest Germanic (North Sea)': {
    migration: { parent: [p('Germanic', 0.50, 'North Sea & Weser-Rhine Germanic continuity')], subgroup: [p('West Germanic (North Sea)', 0.40, 'North Sea Germanic continuity')] },
    iron_age: { parent: [p('Germanic', 0.45, 'Iron Age North Sea Germanic continuity')], subgroup: [p('West Germanic (North Sea)', 0.35, 'Iron Age North Sea Germanic continuity')] },
    medieval: { parent: [p('Medieval Western Euro', 0.50, 'Medieval Low Countries & English continuity')], subgroup: [p('Medieval Low Countries', 0.40, 'Medieval Low Countries continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.45, 'Lower Rhine / North Sea Bell Beaker core')], subgroup: [p('Bell Beaker (Lower Rhine)', 0.40, 'Lower Rhine Bell Beaker core')] },
  },
  'Continental West Germanic (Central & Alpine)': {
    migration: { parent: [p('Germanic', 0.58, 'Elbe & Weser-Rhine Germanic continuity')], subgroup: [p('West Germanic (Elbe)', 0.58, 'Elbe Germanic continuity')] },
    iron_age: { parent: [p('Germanic', 0.45, 'Iron Age Continental Germanic continuity')], subgroup: [p('West Germanic (Elbe)', 0.40, 'Elbe Germanic continuity')] },
    medieval: { parent: [p('Medieval Western Euro', 0.50, 'Medieval German continuity')], subgroup: [p('Medieval German', 0.45, 'Medieval German continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.35, 'Central European Bell Beaker core')], subgroup: [p('Bell Beaker (Central Europe)', 0.30, 'Central European Bell Beaker core')] },
  },
  'East-Contact Germanic (Elbe-Oder)': {
    migration: {
      parent: [p('Germanic', 0.35, 'Elbe Germanic core in East Germany'), p('Slavic', 0.15, 'West Slavic substrate in East Germany')],
      subgroup: [p('West Germanic (Elbe)', 0.35, 'Elbe Germanic core'), p('Early Slavic', 0.15, 'West Slavic substrate')],
    },
    iron_age: { parent: [p('Germanic', 0.40, 'Elbe Germanic core')], subgroup: [p('West Germanic (Elbe)', 0.35, 'Elbe Germanic core')] },
    medieval: { parent: [p('Medieval Western Euro', 0.40, 'Medieval German continuity')], subgroup: [p('Medieval German', 0.35, 'Medieval German continuity')] },
    copper_bronze: { parent: [p('Corded Ware', 0.30, 'Central European Corded Ware / Unetice core')], subgroup: [p('Unetice EBA', 0.30, 'Unetice EBA core')] },
  },
  'Gaelic (Irish & Scottish)': {
    migration: {
      parent: [p('Insular Celtic', 0.55, 'Gaelic and Pictish Insular Celtic continuity')],
      subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.55, 'Gaelic & Pictish Insular Celtic continuity')],
      fallbackSubgroup: [p('Brythonic (Britain & Wales)', 0.45, 'Insular Celtic fallback when core-only Migration shard is active')],
    },
    iron_age: { parent: [p('Insular Celtic', 0.55, 'Iron Age Insular Celtic continuity')], subgroup: [p('Gaelic & Pictish (Scotland & Ireland)', 0.55, 'Iron Age Northern Insular continuity')] },
    medieval: { parent: [p('Medieval Insular', 0.55, 'Medieval Irish / Scottish continuity')], subgroup: [p('Medieval Irish', 0.50, 'Medieval Irish continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.55, 'British and Irish Bell Beaker core')], subgroup: [p('Bell Beaker (North Sea / Britain)', 0.50, 'Insular Bell Beaker core')] },
  },
  'Brittonic (Welsh, Cornish & Breton)': {
    migration: { parent: [p('Insular Celtic', 0.55, 'Brythonic Insular Celtic continuity')], subgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Brythonic continuity')] },
    iron_age: { parent: [p('Insular Celtic', 0.55, 'Iron Age Brythonic continuity')], subgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Iron Age Brythonic continuity')] },
    medieval: {
      parent: [p('Medieval Insular', 0.50, 'Medieval Insular Brythonic continuity')],
      subgroup: [p('Medieval Welsh & Breton', 0.45, 'Medieval Welsh and Breton continuity')],
    },
    copper_bronze: { parent: [p('Bell Beaker', 0.55, 'British Bell Beaker core')], subgroup: [p('Bell Beaker (North Sea / Britain)', 0.50, 'British Bell Beaker core')] },
  },
  'Gallo-Romance (French & Walloon)': {
    migration: { parent: [p('Gallic & Gallo-Roman', 0.45, 'Gallic & Gallo-Roman continuity (Fischer 2022; Alves 2024)')], subgroup: [p('Northern Gallic & Gallo-Roman', 0.40, 'Gallic & Gallo-Roman continuity')] },
    iron_age: { parent: [p('Continental Celtic', 0.45, 'La Tene Gaulish continuity')], subgroup: [p('Gaulish (La Tene)', 0.45, 'La Tene Gaulish continuity')] },
    medieval: { parent: [p('Medieval Western Euro', 0.45, 'Medieval French Western European continuity')], subgroup: [p('Medieval French', 0.45, 'Direct Medieval French continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.40, 'Western European Bell Beaker core')], subgroup: [p('Bell Beaker (Western Europe)', 0.35, 'Western European Bell Beaker core')] },
  },
  'Ibero-Romance': {
    migration: {
      parent: [p('Iberian', 0.55, 'Iberian continuity across Spain and Portugal (Olalde 2019; Carrion 2026)')],
      subgroup: [
        p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.20, 'Northern Iberian / Meseta core in general Ibero-Romance'),
        p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.20, 'Tarraconensis NE Iberian component in general Ibero-Romance'),
        p('Southern & Atlantic Hispano-Roman (Baetica / Lusitania)', 0.15, 'Baetican and Lusitanian component in general Ibero-Romance'),
      ],
    },
    iron_age: { parent: [p('Iberian', 0.50, 'Iron Age Iberian continuity (Olalde 2019)')], subgroup: [p('Iberian', 0.45, 'Iron Age Iberian core')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Iberian continuity')], subgroup: [p('Medieval Iberian', 0.55, 'Medieval Iberian continuity')] },
    copper_bronze: { parent: [p('Iberian BA', 0.50, 'Iberian Bronze Age continuity (Olalde 2019)')], subgroup: [p('Iberian Argaric BA', 0.45, 'Iberian Bronze Age core')] },
  },
  'Ibero-Romance & Basque': {
    migration: {
      parent: [p('Iberian', 0.55, 'Iberian continuity')],
      subgroup: [
        p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.20, 'Northern Iberian / Vasconic component'),
        p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.20, 'NE Iberian component'),
        p('Southern & Atlantic Hispano-Roman (Baetica / Lusitania)', 0.15, 'Southern Iberian component'),
      ],
    },
    iron_age: { parent: [p('Iberian', 0.50, 'Iron Age Iberian continuity')], subgroup: [p('Iberian', 0.45, 'Iron Age Iberian core')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.55, 'Medieval Iberian continuity')], subgroup: [p('Medieval Iberian', 0.55, 'Medieval Iberian continuity')] },
    copper_bronze: { parent: [p('Iberian BA', 0.50, 'Iberian Bronze Age continuity')], subgroup: [p('Iberian Argaric BA', 0.45, 'Iberian Bronze Age core')] },
  },
  'Vasconic (Basque)': {
    migration: {
      parent: [p('Iberian', 0.70, 'Direct Iron Age Vasconic / Iberian continuity in Basques (Olalde 2019; Rodriguez-Varela 2024)')],
      subgroup: [p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.70, 'Basque Northern Vasconic Iberian continuity (Rodriguez-Varela 2024)')],
      fallbackSubgroup: [p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.55, 'Iberian subgroup fallback')],
    },
    iron_age: { parent: [p('Iberian', 0.70, 'Iron Age Basque / Iberian continuity (Olalde 2019)')], subgroup: [p('Iberian', 0.65, 'Iron Age Basque / Iberian core')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.65, 'Medieval Iberian continuity')], subgroup: [p('Medieval Iberian', 0.65, 'Medieval Iberian continuity')] },
    copper_bronze: { parent: [p('Iberian BA', 0.65, 'Iberian Bronze Age turnover continuity in Basques (Olalde 2019)')], subgroup: [p('Iberian Argaric BA', 0.60, 'Iberian Bronze Age core')] },
  },
  'Italo-Romance & Sardinian': {
    migration: { parent: [p('Italic Roman', 0.50, 'Italic & Alpine Roman continuity (Antonio 2019)')], subgroup: [p('Italic Roman', 0.45, 'Italic Roman continuity')] },
    iron_age: { parent: [p('Italic', 0.45, 'Iron Age Italic continuity')], subgroup: [p('Latin & Italic', 0.40, 'Latin & Italic continuity')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.50, 'Medieval Italian continuity')], subgroup: [p('Medieval Italian & Sicilian', 0.50, 'Medieval Italian continuity')] },
    copper_bronze: { parent: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')], subgroup: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')] },
  },
  'Eastern Romance (Romanian & Moldovan)': {
    migration: { parent: [p('Balkan & Daco-Roman', 0.45, 'Daco-Roman & Paleo-Balkan continuity (Olalde 2023)')], subgroup: [p('Daco-Roman & Paleo-Balkan', 0.40, 'Daco-Roman continuity')] },
    iron_age: { parent: [p('Paleo-Balkan', 0.45, 'Iron Age Dacian & Thracian continuity')], subgroup: [p('Dacian / North Paleo-Balkan', 0.40, 'Dacian continuity')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.40, 'Medieval Balkan Romance and Albanian continuity')], subgroup: [p('Medieval Balkan Romance & Albanian', 0.40, 'Direct Medieval Balkan Romance continuity (Lazaridis 2022)')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.40, 'Carpathian-Balkan Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.40, 'Carpathian-Balkan BA core')] },
  },
  'West Slavic': {
    migration: { parent: [p('Slavic', 0.60, 'Early Medieval Slavic continuity (Gretzinger 2025)')], subgroup: [p('Early Slavic', 0.60, 'Prevents Baltic IA collinearity flip in West Slavs')] },
    iron_age: { parent: [p('Slavic', 0.50, 'Proto-Slavic / Forest-Steppe continuity')], subgroup: [p('Early Slavic', 0.50, 'Early Slavic continuity')] },
    medieval: { parent: [p('Medieval Slavic & Rus', 0.60, 'Medieval West Slavic continuity')], subgroup: [p('Medieval West Slavic', 0.60, 'Medieval West Slavic continuity')] },
    copper_bronze: { parent: [p('Corded Ware', 0.40, 'Eastern Corded Ware foundation')], subgroup: [p('Corded Ware (Central)', 0.35, 'Corded Ware foundation')] },
  },
  'East Slavic': {
    migration: { parent: [p('Slavic', 0.60, 'Early Medieval East Slavic continuity (Gretzinger 2025)')], subgroup: [p('Early Slavic', 0.60, 'Early Slavic continuity across Ukraine, Belarus, and Russia')] },
    iron_age: { parent: [p('Slavic', 0.50, 'Proto-Slavic continuity')], subgroup: [p('Early Slavic', 0.50, 'Early Slavic continuity')] },
    medieval: { parent: [p('Medieval Slavic & Rus', 0.60, 'Medieval East Slavic & Kievan Rus continuity')], subgroup: [p('Medieval East Slavic', 0.55, 'Medieval East Slavic continuity')] },
    copper_bronze: { parent: [p('Corded Ware', 0.40, 'Eastern Corded Ware / Fatyanovo foundation')], subgroup: [p('Corded Ware (Central)', 0.35, 'Corded Ware foundation')] },
  },
  'South Slavic': {
    migration: {
      parent: [p('Slavic', 0.50, 'Early Medieval Slavic expansion into the Balkans (Olalde 2023)'), p('Balkan & Daco-Roman', 0.22, 'Late Antique Paleo-Balkan Roman substrate (Olalde 2023)')],
      subgroup: [p('Early Slavic', 0.48, 'Early Slavic ancestry in South Slavs (Olalde 2023)'), p('Balkan Roman', 0.20, 'Balkan Roman substrate (Olalde 2023)')],
    },
    iron_age: { parent: [p('Paleo-Balkan', 0.35, 'Iron Age Illyrian / Thracian substrate in the Balkans')], subgroup: [p('Illyrian', 0.30, 'Iron Age Western Balkan substrate')] },
    medieval: { parent: [p('Medieval Slavic & Rus', 0.50, 'Medieval South Slavic continuity')], subgroup: [p('Medieval South Slavic', 0.50, 'Medieval South Slavic continuity')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.35, 'Carpathian-Balkan Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.35, 'Carpathian-Balkan BA core')] },
  },
  'Baltic (Lithuanian & Latvian)': {
    migration: { parent: [p('Baltic', 0.65, 'Direct Baltic Iron Age continuity (Mittnik 2018; Saag 2019)')], subgroup: [p('Baltic Iron Age', 0.65, 'Baltic Iron Age continuity')] },
    iron_age: { parent: [p('Baltic', 0.65, 'Iron Age Baltic continuity')], subgroup: [p('Baltic Iron Age', 0.65, 'Iron Age Baltic continuity')] },
    medieval: { parent: [p('Medieval Baltic & Finnic', 0.65, 'Medieval Baltic continuity')], subgroup: [p('Medieval Baltic', 0.65, 'Medieval Baltic continuity')] },
    copper_bronze: { parent: [p('Baltic BA', 0.60, 'Eastern Baltic Bronze Age continuity')], subgroup: [p('Baltic Bronze Age', 0.60, 'Eastern Baltic Bronze Age continuity')] },
  },
  'Baltic-Finnic & Saami': {
    migration: {
      parent: [p('Finnic', 0.50, 'Baltic-Finnic and Saami Migration-era continuity (Lamnidis 2018; Saag 2019)')],
      subgroup: [p('Baltic-Finnic & Saami (Levanluhta)', 0.50, 'Baltic-Finnic and Saami Levanluhta continuity (Lamnidis 2018)')],
      fallbackSubgroup: [p('Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)', 0.40, 'Uralic subgroup fallback')],
    },
    iron_age: { parent: [p('Finnic', 0.50, 'Iron Age Finnic / Uralic continuity')], subgroup: [p('Finnic / Uralic IA', 0.50, 'Iron Age Finnic / Uralic continuity')] },
    medieval: { parent: [p('Medieval Baltic & Finnic', 0.55, 'Medieval Finnic continuity')], subgroup: [p('Medieval Finnic', 0.50, 'Medieval Finnic continuity')] },
    copper_bronze: { parent: [p('Baltic BA', 0.35, 'Eastern Baltic / Corded Ware Bronze Age component in Finnic groups')], subgroup: [p('Baltic Bronze Age', 0.35, 'Eastern Baltic BA component')] },
  },
  'Hungarian (Pannonian)': {
    migration: { parent: [p('Slavic', 0.35, 'Pannonian Central European Slavic-Avar substrate in Hungarians (Maroti 2022)')], subgroup: [p('Early Slavic', 0.30, 'Pannonian substrate in Hungarians')] },
    iron_age: { parent: [p('Continental Celtic', 0.30, 'Carpathian Basin La Tene / Pannonian substrate')], subgroup: [p('Hallstatt & Central Celtic', 0.30, 'Carpathian La Tene substrate')] },
    medieval: { parent: [p('Medieval Central Euro', 0.55, 'Medieval Pannonian / Arpad-era Hungarian continuity (Maroti 2022)')], subgroup: [p('Medieval Pannonian', 0.50, 'Medieval Pannonian continuity')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.35, 'Carpathian Basin Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.35, 'Carpathian-Balkan BA foundation')] },
  },
  'Volga-Uralic': {
    migration: {
      parent: [p('Finnic', 0.45, 'Volga-Uralic Finno-Ugric Migration-era continuity (Zeng 2025; Gyuris 2025)')],
      subgroup: [p('Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)', 0.45, 'Volga-Uralic Mazunino and Kushnarenkovo continuity (Zeng 2025; Gyuris 2025)')],
      fallbackSubgroup: [p('Baltic-Finnic & Saami (Levanluhta)', 0.40, 'Uralic subgroup fallback')],
    },
    iron_age: { parent: [p('Finnic', 0.45, 'Iron Age Uralic continuity')], subgroup: [p('Finnic / Uralic IA', 0.45, 'Iron Age Uralic continuity')] },
    medieval: { parent: [p('Medieval Baltic & Finnic', 0.45, 'Medieval Uralic / Finnic continuity')], subgroup: [p('Medieval Finnic', 0.40, 'Medieval Finnic / Uralic continuity')] },
    copper_bronze: { parent: [p('Baltic BA', 0.30, 'Forest-zone Bronze Age substrate')], subgroup: [p('Baltic Bronze Age', 0.30, 'Forest-zone BA substrate')] },
  },
  'Hungarian & Volga-Uralic': {
    migration: {
      parent: [p('Finnic', 0.35, 'Uralic-Pannonian continuity')],
      subgroup: [p('Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)', 0.35, 'Volga-Uralic and Proto-Ugric continuity')],
      fallbackSubgroup: [p('Baltic-Finnic & Saami (Levanluhta)', 0.30, 'Uralic subgroup fallback')],
    },
    iron_age: { parent: [p('Finnic', 0.35, 'Iron Age Uralic continuity')], subgroup: [p('Finnic / Uralic IA', 0.35, 'Iron Age Uralic continuity')] },
    medieval: { parent: [p('Medieval Central Euro', 0.45, 'Medieval Pannonian continuity')], subgroup: [p('Medieval Pannonian', 0.45, 'Medieval Pannonian continuity')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.30, 'Carpathian Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.30, 'Carpathian BA foundation')] },
  },
  'Hellenic (Greek & Aegean)': {
    migration: { parent: [p('Hellenic', 0.45, 'Late Antique Byzantine Greek continuity (Lazaridis 2022)')], subgroup: [p('Late Antique Greek', 0.45, 'Late Antique Greek continuity')] },
    iron_age: { parent: [p('Hellenic', 0.45, 'Classical and Hellenistic Greek continuity (Lazaridis 2022)')], subgroup: [p('Classical & Hellenistic Greek', 0.45, 'Classical Greek continuity')] },
    medieval: { parent: [p('Medieval Byzantine & Greek', 0.45, 'Medieval Byzantine Greek continuity (Lazaridis 2022)')], subgroup: [p('Medieval Byzantine Greek', 0.45, 'Direct Medieval Byzantine Greek continuity (Lazaridis 2022)')] },
    copper_bronze: { parent: [p('Aegean BA', 0.45, 'Mycenaean and Minoan Bronze Age foundation (Lazaridis 2022)')], subgroup: [p('Minoan & Mycenaean BA', 0.45, 'Aegean Bronze Age continuity')] },
  },
  Albanian: {
    migration: { parent: [p('Balkan & Daco-Roman', 0.45, 'Late Antique Illyrian / Balkan Roman continuity in Albanians (Lazaridis 2022; Olalde 2023)')], subgroup: [p('Balkan Roman', 0.45, 'Late Antique Balkan Roman continuity')] },
    iron_age: { parent: [p('Paleo-Balkan', 0.55, 'Direct Iron Age Illyrian continuity in Albanians (Lazaridis 2022)')], subgroup: [p('Illyrian', 0.50, 'Iron Age Illyrian continuity')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.40, 'Medieval Albanian and Balkan Romance continuity')], subgroup: [p('Medieval Balkan Romance & Albanian', 0.40, 'Direct Medieval Albanian continuity (Lazaridis 2022)')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.50, 'Western Balkan Bronze Age Cetina continuity')], subgroup: [p('Carpathian-Balkan BA', 0.50, 'Balkan Bronze Age core')] },
  },
  'Albanian & Eastern Romance': {
    migration: { parent: [p('Balkan & Daco-Roman', 0.45, 'Paleo-Balkan and Daco-Roman continuity')], subgroup: [p('Daco-Roman & Paleo-Balkan', 0.40, 'Daco-Roman & Paleo-Balkan continuity')] },
    iron_age: { parent: [p('Paleo-Balkan', 0.45, 'Iron Age Paleo-Balkan continuity')], subgroup: [p('Illyrian', 0.40, 'Iron Age Paleo-Balkan continuity')] },
    medieval: { parent: [p('Medieval Iberian & Med', 0.40, 'Medieval Balkan Romance and Albanian continuity')], subgroup: [p('Medieval Balkan Romance & Albanian', 0.40, 'Medieval Balkan Romance & Albanian continuity')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.40, 'Balkan Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.40, 'Balkan BA foundation')] },
  },

  // ---- MENA ----
  'Anatolian Turkish': {
    migration: { parent: [p('Late Antique Anatolia', 0.55, 'Byzantine Anatolian substrate in Turkey (Lazaridis 2022)')], subgroup: [p('Byzantine Anatolia', 0.55, 'Anatolian substrate alongside medieval Turkic input')] },
    iron_age: { parent: [p('Anatolian IA', 0.45, 'Iron Age Anatolian substrate')], subgroup: [p('Anatolian IA & Hellenistic', 0.40, 'Iron Age Anatolian substrate')] },
    medieval: { parent: [p('Medieval Anatolia', 0.55, 'Medieval Anatolian and Seljuk continuity')], subgroup: [p('Medieval Anatolian & Seljuk', 0.55, 'Medieval Anatolian & Seljuk continuity')] },
    copper_bronze: { parent: [p('Anatolian BA', 0.45, 'Bronze Age Anatolian substrate')], subgroup: [p('Anatolian Chalcolithic & EBA', 0.45, 'Anatolian BA substrate')] },
  },
  'Anatolian Turkish & Cypriot': {
    migration: { parent: [p('Late Antique Anatolia', 0.55, 'Byzantine Anatolian / East Med continuity')], subgroup: [p('Byzantine Anatolia', 0.55, 'Byzantine Anatolian continuity')] },
    iron_age: { parent: [p('Anatolian IA', 0.45, 'Iron Age Anatolian continuity')], subgroup: [p('Anatolian IA & Hellenistic', 0.40, 'Iron Age Anatolian continuity')] },
    medieval: { parent: [p('Medieval Anatolia', 0.50, 'Medieval Anatolian continuity')], subgroup: [p('Medieval Anatolian & Seljuk', 0.50, 'Medieval Anatolian continuity')] },
    copper_bronze: { parent: [p('Anatolian BA', 0.45, 'Bronze Age Anatolian foundation')], subgroup: [p('Anatolian Chalcolithic & EBA', 0.45, 'Anatolian BA foundation')] },
  },
  'Azerbaijani & Caucasian Turkic': {
    migration: {
      parent: [p('Late Antique Caucasus', 0.40, 'South Caucasus substrate in Azerbaijanis (Skourtanioti 2025)')],
      subgroup: [p('Chosroid & Arsacid South Caucasus', 0.35, 'South Caucasus substrate')],
      fallbackParent: [p('Late Antique Anatolia', 0.55, 'Anatolian/East Med continuity when Caucasus periphery is off')],
      fallbackSubgroup: [p('Byzantine Anatolia', 0.55, 'Anatolian continuity when Caucasus periphery is off')],
    },
    iron_age: { parent: [p('Caucasian IA', 0.40, 'Iron Age Caucasus substrate')], subgroup: [p('Urartian & South Caucasus IA', 0.35, 'South Caucasus IA substrate')] },
    medieval: { parent: [p('Medieval Caucasus', 0.45, 'Medieval Caucasus continuity')], subgroup: [p('Medieval South Caucasus', 0.40, 'Medieval South Caucasus continuity')] },
    copper_bronze: { parent: [p('Caucasian BA', 0.40, 'Kura-Araxes South Caucasus BA substrate')], subgroup: [p('Kura-Araxes & South Caucasus BA', 0.40, 'Kura-Araxes BA substrate')] },
  },
  'South Caucasian (Kartvelian & Armenian)': {
    migration: {
      parent: [p('Late Antique Caucasus', 0.60, 'Direct South Caucasus continuity (Skourtanioti 2025)')],
      subgroup: [p('Chosroid & Arsacid South Caucasus', 0.55, 'South Caucasus continuity')],
      fallbackParent: [p('Late Antique Anatolia', 0.55, 'Anatolian/East Med substrate when Caucasus periphery is off (Lazaridis 2022)')],
      fallbackSubgroup: [p('Byzantine Anatolia', 0.55, 'Anatolian substrate when Caucasus periphery is off (Lazaridis 2022)')],
    },
    iron_age: { parent: [p('Caucasian IA', 0.60, 'Urartian & Classical Colchis/Iberia IA continuity')], subgroup: [p('Urartian & South Caucasus IA', 0.50, 'South Caucasus IA continuity')] },
    medieval: { parent: [p('Medieval Caucasus', 0.60, 'Medieval South Caucasus continuity')], subgroup: [p('Medieval South Caucasus', 0.55, 'Medieval South Caucasus continuity')] },
    copper_bronze: { parent: [p('Caucasian BA', 0.60, 'Kura-Araxes Bronze Age continuity (Lazaridis 2022)')], subgroup: [p('Kura-Araxes & South Caucasus BA', 0.60, 'Kura-Araxes BA continuity')] },
  },
  'North Caucasian': {
    migration: {
      parent: [p('Late Antique Caucasus', 0.55, 'North Caucasus Alan / Koban continuity')],
      subgroup: [p('Alan North Caucasus', 0.50, 'North Caucasus continuity')],
      fallbackParent: [p('Late Antique Anatolia', 0.45, 'Anatolian/Caucasus proxy when Caucasus periphery is off')],
      fallbackSubgroup: [p('Byzantine Anatolia', 0.45, 'Anatolian/Caucasus proxy when Caucasus periphery is off')],
    },
    iron_age: { parent: [p('Caucasian IA', 0.55, 'Iron Age Caucasus continuity')], subgroup: [p('Classical Colchis & Iberia IA', 0.40, 'Caucasus IA continuity')] },
    medieval: { parent: [p('Medieval Caucasus', 0.55, 'Medieval North Caucasus continuity')], subgroup: [p('Medieval North Caucasus & Khazar', 0.50, 'Medieval North Caucasus continuity')] },
    copper_bronze: { parent: [p('Caucasian BA', 0.55, 'Maykop / North Caucasus Bronze Age continuity')], subgroup: [p('Maykop & North Caucasus BA', 0.50, 'Maykop BA continuity')] },
  },
  Levantine: {
    migration: { parent: [p('Byzantine Levant & Arabia', 0.55, 'Late Antique Levantine continuity (Haber 2020)')], subgroup: [p('Byzantine Levant', 0.50, 'Byzantine Levantine continuity')] },
    iron_age: { parent: [p('Levantine IA', 0.55, 'Phoenician / Iron Age Levantine continuity (Haber 2020)')], subgroup: [p('Phoenician & Philistine IA', 0.45, 'Iron Age Levantine continuity')] },
    medieval: { parent: [p('Medieval Levant & Arabia', 0.55, 'Medieval Levantine continuity')], subgroup: [p('Medieval Levant', 0.50, 'Medieval Levantine continuity')] },
    copper_bronze: { parent: [p('Levantine BA', 0.55, 'Canaanite Bronze Age continuity (Agranat-Tamir 2020)')], subgroup: [p('Canaanite & Southern Levant BA', 0.50, 'Canaanite BA continuity')] },
  },
  'Jewish Diaspora': {
    migration: {
      parent: [p('Byzantine Levant & Arabia', 0.30, 'Documented Levantine founder ancestry in Jewish diaspora (Waldman 2022)')],
      subgroup: [p('Byzantine Levant', 0.25, 'Levantine founder share')],
      fallbackParent: [
        p('Italic Roman', 0.35, 'Documented Southern European Italic founder stratum in Ashkenazi/Sephardic diaspora when MENA periphery is off (Waldman 2022)'),
        p('Late Antique Anatolia', 0.20, 'East Mediterranean proxy stratum when MENA periphery is off'),
      ],
      fallbackSubgroup: [
        p('Italic Roman', 0.35, 'Documented Southern European Italic founder stratum when MENA periphery is off (Waldman 2022)'),
        p('Byzantine Anatolia', 0.20, 'East Mediterranean proxy stratum when MENA periphery is off'),
      ],
    },
    iron_age: {
      parent: [p('Levantine IA', 0.30, 'Iron Age Levantine founder ancestry (Waldman 2022)')],
      subgroup: [p('Hellenistic & Roman Levant', 0.25, 'Roman-era Levantine founder share')],
      fallbackParent: [
        p('Punic-Levantine', 0.30, 'Levantine/Phoenician Mediterranean founder stratum in Europe scope (Waldman 2022)'),
        p('Italic', 0.30, 'Southern European Italic stratum in Europe scope'),
      ],
      fallbackSubgroup: [
        p('Punic & Levantine', 0.30, 'Levantine/Phoenician Mediterranean founder stratum in Europe scope'),
        p('Latin & Italic', 0.30, 'Southern European Italic stratum in Europe scope'),
      ],
    },
    medieval: {
      parent: [p('Medieval Iberian & Med', 0.40, 'Medieval Ashkenazi & Sephardic continuity (Waldman 2022)')],
      subgroup: [p('Medieval Ashkenazi & Sephardic', 0.55, 'Medieval Erfurt Ashkenazi & Sephardic continuity (Waldman 2022)')],
      fallbackParent: [p('Medieval Levant & Arabia', 0.30, 'Native MENA Levantine founder floor when Europe periphery is disabled')],
      fallbackSubgroup: [p('Medieval Levant', 0.30, 'Native MENA Levantine founder floor when Europe periphery is disabled')],
    },
    copper_bronze: {
      parent: [p('Levantine BA', 0.30, 'Bronze Age Levantine founder share')],
      subgroup: [p('Canaanite & Southern Levant BA', 0.25, 'Bronze Age Levantine share')],
      fallbackParent: [
        p('Anatolian & Levantine BA', 0.30, 'East Mediterranean Bronze Age founder stratum in Europe scope'),
        p('Italic & Nuragic BA', 0.25, 'Southern European Bronze Age stratum in Europe scope'),
      ],
      fallbackSubgroup: [
        p('Anatolian & Levantine BA', 0.30, 'East Mediterranean Bronze Age founder stratum in Europe scope'),
        p('Italic & Nuragic BA', 0.25, 'Southern European Bronze Age stratum in Europe scope'),
      ],
    },
  },
  'Levantine & Jewish Diaspora': {
    migration: { parent: [p('Byzantine Levant & Arabia', 0.45, 'Late Antique Levantine continuity')], subgroup: [p('Byzantine Levant', 0.40, 'Byzantine Levantine continuity')] },
    iron_age: { parent: [p('Levantine IA', 0.45, 'Iron Age Levantine continuity')], subgroup: [p('Hellenistic & Roman Levant', 0.40, 'Roman-era Levantine continuity')] },
    medieval: { parent: [p('Medieval Levant & Arabia', 0.45, 'Medieval Levantine continuity')], subgroup: [p('Medieval Levant', 0.40, 'Medieval Levantine continuity')] },
    copper_bronze: { parent: [p('Levantine BA', 0.45, 'Canaanite Bronze Age continuity')], subgroup: [p('Canaanite & Southern Levant BA', 0.40, 'Canaanite BA continuity')] },
  },
  'Mesopotamian & Assyrian': {
    migration: { parent: [p('Byzantine Levant & Arabia', 0.45, 'Late Antique Upper Mesopotamian / Syriac continuity')], subgroup: [p('Byzantine Levant', 0.40, 'Syriac / Mesopotamian continuity')] },
    iron_age: { parent: [p('Iranian & Mesopotamian IA', 0.55, 'Assyrian & Babylonian Iron Age continuity (Lazaridis 2022)')], subgroup: [p('Assyrian & Babylonian IA', 0.50, 'Assyrian & Babylonian IA continuity')] },
    medieval: { parent: [p('Medieval Levant & Arabia', 0.45, 'Medieval Syrian & Mesopotamian continuity')], subgroup: [p('Medieval Syria & Gulf', 0.45, 'Medieval Syria & Gulf continuity')] },
    copper_bronze: { parent: [p('Mesopotamian & Iranian BA', 0.55, 'Mesopotamian Bronze Age continuity')], subgroup: [p('Mesopotamian BA', 0.55, 'Mesopotamian BA continuity')] },
  },
  'Arabian Peninsula': {
    migration: { parent: [p('Byzantine Levant & Arabia', 0.60, 'Late Antique Arabian Peninsula continuity (Almarri 2021)')], subgroup: [p('Late Antique Gulf & Arabia', 0.55, 'Late Antique Arabian continuity')] },
    iron_age: { parent: [p('Levantine IA', 0.45, 'Iron Age Arabian / Southern Levantine continuity')], subgroup: [p('Hellenistic & Roman Levant', 0.40, 'Southern Levantine / Arabian IA baseline')] },
    medieval: { parent: [p('Medieval Levant & Arabia', 0.60, 'Medieval Arabian continuity')], subgroup: [p('Medieval Arabia & Socotra', 0.55, 'Medieval Arabia continuity')] },
    copper_bronze: { parent: [p('Levantine BA', 0.45, 'Bronze Age Southern Levant / Arabian substrate')], subgroup: [p('Canaanite & Southern Levant BA', 0.40, 'Bronze Age Levantine-Arabian baseline')] },
  },
  'Western Iranic & Kurdish': {
    migration: { parent: [p('Sasanian Iran', 0.55, 'Sasanian Iranian Plateau continuity')], subgroup: [p('Sasanian Iranian Plateau', 0.55, 'Sasanian Iranian Plateau continuity')] },
    iron_age: { parent: [p('Iranian & Mesopotamian IA', 0.55, 'Iron Age Iranian Plateau & Parthian continuity')], subgroup: [p('Iranian Plateau & Parthian IA', 0.50, 'Iranian Plateau IA continuity')] },
    medieval: { parent: [p('Medieval Iran', 0.55, 'Medieval Iranian Plateau continuity')], subgroup: [p('Medieval Iranian Plateau', 0.55, 'Medieval Iranian Plateau continuity')] },
    copper_bronze: { parent: [p('Mesopotamian & Iranian BA', 0.50, 'Iranian Plateau & Zagros Bronze Age continuity')], subgroup: [p('Iranian Plateau & Zagros BA', 0.50, 'Iranian Plateau BA continuity')] },
  },
  'Eastern Iranic & Pamir': {
    migration: { parent: [p('Sasanian Iran', 0.45, 'Eastern Iranian / Sasanian continuity')], subgroup: [p('Sasanian Iranian Plateau', 0.40, 'Eastern Iranian continuity')] },
    iron_age: { parent: [p('Iranian & Mesopotamian IA', 0.45, 'Iron Age Eastern Iranian / Parthian continuity')], subgroup: [p('Iranian Plateau & Parthian IA', 0.40, 'Iranian Plateau IA continuity')] },
    medieval: { parent: [p('Medieval Iran', 0.45, 'Medieval Iranian continuity')], subgroup: [p('Medieval Iranian Plateau', 0.45, 'Medieval Iranian continuity')] },
    copper_bronze: {
      parent: [p('BMAC (Oxus Civilization)', 0.45, 'BMAC Oxus Bronze Age continuity (Narasimhan 2019)')],
      subgroup: [p('BMAC (Gonur & Sappali)', 0.45, 'BMAC Oxus continuity')],
      fallbackParent: [p('Mesopotamian & Iranian BA', 0.45, 'Iranian Plateau Bronze Age continuity when South Asia periphery is disabled')],
      fallbackSubgroup: [p('Iranian Plateau & Zagros BA', 0.45, 'Iranian Plateau Bronze Age continuity when South Asia periphery is disabled')],
    },
  },
  'Egyptian & Coptic': {
    migration: { parent: [p('Late Antique Egypt & Nile', 0.45, 'Late Antique Christian Nile Valley continuity (Sirak 2021; Schuenemann 2017)')], subgroup: [p('Late Antique Egypt & Nile', 0.45, 'Late Antique Nile Valley continuity')] },
    iron_age: { parent: [p('North African & Egyptian IA', 0.60, 'Late Period / Ptolemaic Egyptian continuity (Schuenemann 2017)')], subgroup: [p('Late Period Egypt', 0.60, 'Late Period Egypt continuity')] },
    medieval: { parent: [p('Medieval Egypt & Nile', 0.45, 'Medieval Christian Nile Valley continuity (Sirak 2021)')], subgroup: [p('Medieval Egypt & Nile', 0.45, 'Medieval Nile Valley continuity')] },
    copper_bronze: { parent: [p('North African & Egyptian BA', 0.55, 'Old Kingdom / Early Dynastic Egyptian continuity (Jacobs 2025)')], subgroup: [p('Ancient Egypt (Early Dynastic)', 0.55, 'Old Kingdom Egyptian continuity')] },
  },
  'Maghrebi & Amazigh (Berber)': {
    migration: { parent: [p('Late Antique North Africa', 0.55, 'Late Antique Amazigh & Guanche continuity (Serrano 2023)')], subgroup: [p('Late Antique Maghreb & Guanche', 0.55, 'Late Antique Maghreb continuity')] },
    iron_age: { parent: [p('North African & Egyptian IA', 0.55, 'Punic & Amazigh North Africa IA continuity (Ringbauer 2025)')], subgroup: [p('Punic & Amazigh North Africa IA', 0.50, 'Amazigh North Africa IA continuity')] },
    medieval: { parent: [p('Medieval North Africa', 0.55, 'Medieval Maghreb & Guanche continuity')], subgroup: [p('Medieval Maghreb & Guanche', 0.55, 'Medieval Maghreb continuity')] },
    copper_bronze: { parent: [p('North African & Egyptian BA', 0.50, 'Late Neolithic Maghreb continuity (Fregel 2018)')], subgroup: [p('Late Neolithic Maghreb', 0.50, 'Late Neolithic Maghreb continuity')] },
  },

  // ---- SOUTH ASIA ----
  'Northwest Indo-Aryan & Dardic': {
    migration: { parent: [p('Late Antique South Asia', 0.50, 'Late Antique Mainland South Asian continuity (Harney 2019; Narasimhan 2019)')], subgroup: [p('Late Antique South Asia (Swat Historical / Roopkund)', 0.45, 'Late Antique South Asian continuity')] },
    iron_age: { parent: [p('Swat Valley IA', 0.55, 'Swat Valley Protohistoric IA continuity (Narasimhan 2019)')], subgroup: [p('Swat Protohistoric IA (Loebanr / Katelai)', 0.50, 'Swat IA continuity')] },
    medieval: { parent: [p('Medieval Gandhara & Ghaznavid', 0.55, 'Medieval Swat & Gandhara continuity')], subgroup: [p('Medieval Swat & Ghaznavid', 0.55, 'Medieval Swat continuity')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.45, 'Indus Periphery IVC core (Narasimhan 2019)')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.45, 'Indus Periphery core')] },
  },
  'Gangetic & Eastern Indo-Aryan': {
    migration: { parent: [p('Late Antique South Asia', 0.50, 'Late Antique Mainland South Asian continuity (Harney 2019)')], subgroup: [p('Late Antique South Asia (Swat Historical / Roopkund)', 0.45, 'Late Antique South Asian continuity')] },
    iron_age: { parent: [p('Swat Valley IA', 0.50, 'Iron Age South Asian continuity (Narasimhan 2019)')], subgroup: [p('Swat Historical (Saidu Sharif / Butkara)', 0.45, 'Historical South Asian continuity')] },
    medieval: { parent: [p('Medieval North India', 0.50, 'Medieval North Indian continuity')], subgroup: [p('Medieval Himalayan India (Roopkund / Himachal)', 0.45, 'Medieval North Indian continuity')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.45, 'Indus Periphery IVC foundation (Narasimhan 2019)')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.45, 'Indus Periphery foundation')] },
  },
  'Dravidian (South Indian & Sri Lankan)': {
    migration: { parent: [p('Late Antique South Asia', 0.45, 'Late Antique Peninsular and Mainland South Asian continuity (Harney 2019)')], subgroup: [p('Late Antique South Asia (Swat Historical / Roopkund)', 0.40, 'Late Antique South Asian continuity')] },
    iron_age: { parent: [p('Swat Valley IA', 0.45, 'Iron Age South Asian ASI-IVC continuity (Narasimhan 2019)')], subgroup: [p('Swat Historical (Saidu Sharif / Butkara)', 0.40, 'Historical South Asian baseline')] },
    medieval: { parent: [p('Medieval North India', 0.45, 'Medieval South Asian continuity')], subgroup: [p('Medieval Himalayan India (Roopkund / Himachal)', 0.40, 'Medieval South Asian baseline')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.50, 'Indus Periphery / AASI South Indian continuity (Narasimhan 2019)')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.50, 'Indus Periphery core')] },
  },
  'Tibeto-Burman & Austroasiatic South Asia': {
    migration: {
      parent: [p('Himalayan IA', 0.55, 'Himalayan Iron Age / Migration continuity (Jeong 2016)')],
      subgroup: [p('Himalayan Mustang IA (Mebrak / Samdzong)', 0.55, 'Himalayan Mustang continuity')],
      fallbackParent: [p('Sixteen Kingdoms & Northern Wei', 0.68, 'Sino-Tibetan Yellow River baseline when Himalayan IA is outside the regional panel')],
      fallbackSubgroup: [p('Northern Wei & Hexi Corridor', 0.65, 'Northern Wei / Hexi baseline when Himalayan IA is outside the regional panel')],
    },
    iron_age: { parent: [p('Himalayan IA', 0.55, 'Himalayan Iron Age continuity')], subgroup: [p('Himalayan Mustang IA (Mebrak / Samdzong)', 0.55, 'Himalayan Mustang IA continuity')] },
    medieval: { parent: [p('Medieval North India', 0.45, 'Medieval Himalayan Indian continuity')], subgroup: [p('Medieval Himalayan India (Roopkund / Himachal)', 0.45, 'Medieval Himalayan continuity')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.30, 'Bronze Age South Asian substrate')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.30, 'Bronze Age South Asian substrate')] },
  },
  'Romani (European Diaspora)': {
    migration: {
      parent: [p('Late Antique South Asia', 0.25, 'Documented Northwestern South Asian founder origin of Romani (Font-Porterias 2020; Harney 2019)')],
      subgroup: [p('Late Antique South Asia (Swat Historical / Roopkund)', 0.25, 'Late Antique South Asian founder origin of Romani')],
      fallbackParent: [p('Late Antique Anatolia', 0.20, 'Historical Anatolian-Balkan transit stratum when South Asian Migration cohort is absent')],
      fallbackSubgroup: [p('Byzantine Anatolia', 0.20, 'Historical Anatolian-Balkan transit stratum when South Asian Migration cohort is absent')],
    },
    iron_age: { parent: [p('Swat Valley IA', 0.30, 'Northwestern South Asian origin of Romani (Font-Porterias 2020)')], subgroup: [p('Swat Historical (Saidu Sharif / Butkara)', 0.25, 'South Asian founder share')] },
    medieval: { parent: [p('Medieval North India', 0.30, 'Medieval Northwestern Indian origin of Romani')], subgroup: [p('Medieval Himalayan India (Roopkund / Himachal)', 0.25, 'Medieval Indian founder share')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.25, 'South Asian Bronze Age origin share')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.25, 'Indus Periphery origin share')] },
  },
  'Andamanese (Onge & Jarawa)': {
    migration: { parent: [p('Late Antique South Asia', 0.20, 'Deep South Asian / AASI affinity (Harney 2019)')], subgroup: [p('Late Antique South Asia (Swat Historical / Roopkund)', 0.20, 'Deep South Asian / AASI affinity')] },
    iron_age: { parent: [p('Swat Valley IA', 0.25, 'Deep South Asian / AASI affinity')], subgroup: [p('Swat Historical (Saidu Sharif / Butkara)', 0.25, 'Deep South Asian affinity')] },
    medieval: { parent: [p('Medieval North India', 0.20, 'Deep South Asian affinity')], subgroup: [p('Medieval Himalayan India (Roopkund / Himachal)', 0.20, 'Deep South Asian affinity')] },
    copper_bronze: { parent: [p('Indus Periphery (IVC)', 0.25, 'Deep South Asian / AASI affinity')], subgroup: [p('Indus Periphery (Shahr-i-Sokhta IVC)', 0.25, 'Deep South Asian affinity')] },
  },

  // ---- EAST ASIA & STEPPE ----
  'Northern Sinitic': {
    migration: { parent: [p('Sixteen Kingdoms & Northern Wei', 0.60, 'Northern Wei / Yellow River continuity (Wang 2021)')], subgroup: [p('Northern Wei & Hexi Corridor', 0.55, 'Northern Wei continuity')] },
    iron_age: { parent: [p('Han & Warring States', 0.65, 'Han Dynasty Yellow River continuity (Wang 2021)')], subgroup: [p('Central & Shandong Han Dynasty', 0.60, 'Central Han Dynasty continuity')] },
    medieval: { parent: [p('Tang & Song China', 0.65, 'Tang Dynasty North China continuity')], subgroup: [p('Tang Dynasty North China', 0.60, 'Tang North China continuity')] },
    copper_bronze: { parent: [p('Yellow River LN-BA', 0.60, 'Yellow River Longshan / Erlitou continuity (Yang 2020)')], subgroup: [p('Central Plains Longshan & Erlitou', 0.55, 'Central Plains Longshan continuity')] },
  },
  'Southern Sinitic': {
    migration: { parent: [p('Sixteen Kingdoms & Northern Wei', 0.55, 'Jin-Southern Dynasties South China continuity')], subgroup: [p('Jin-Southern Dynasties (South China)', 0.55, 'South China Late Antique continuity')] },
    iron_age: { parent: [p('Han & Warring States', 0.55, 'Han Dynasty expansion into Southern China')], subgroup: [p('Central & Shandong Han Dynasty', 0.50, 'Han Dynasty continuity')] },
    medieval: { parent: [p('Tang & Song China', 0.65, 'Southern Tang & Song China continuity')], subgroup: [p('Southern Tang & Song China', 0.60, 'Song South China continuity')] },
    copper_bronze: { parent: [p('Southern China & Taiwan LN', 0.45, 'Southern Coastal China LN substrate (Yang 2020)')], subgroup: [p('Fujian & Southern Coastal LN', 0.40, 'Southern Coastal LN substrate')] },
  },
  'Sino-Muslim (Hui & Dungan)': {
    migration: { parent: [p('Sixteen Kingdoms & Northern Wei', 0.50, 'Hexi Corridor & Northern Chinese core of Hui')], subgroup: [p('Northern Wei & Hexi Corridor', 0.50, 'Hexi Corridor continuity')] },
    iron_age: { parent: [p('Han & Warring States', 0.50, 'Hexi Corridor Han foundation')], subgroup: [p('Hexi Corridor & Gansu Han', 0.50, 'Hexi Corridor Han continuity')] },
    medieval: { parent: [p('Tang & Song China', 0.50, 'Tang/Song Silk Road Chinese core')], subgroup: [p('Tang Dynasty North China', 0.45, 'Tang North China core')] },
    copper_bronze: { parent: [p('Yellow River LN-BA', 0.45, 'Upper Yellow River Qijia/Majiayao foundation')], subgroup: [p('Upper Yellow River (Qijia / Majiayao)', 0.45, 'Upper Yellow River BA foundation')] },
  },
  Japonic: {
    migration: { parent: [p('Three Kingdoms Korea & Kofun Japan', 0.70, 'Kofun Period tripartite Japanese continuity (Cooke 2021)')], subgroup: [p('Kofun Period Japan', 0.65, 'Kofun Period Japan continuity (Cooke 2021)')] },
    iron_age: { parent: [p('Yayoi Japan', 0.65, 'Yayoi Period Japan continuity (Cooke 2021)')], subgroup: [p('Yayoi Japan', 0.65, 'Yayoi Japan continuity')] },
    medieval: { parent: [p('Medieval Japan', 0.55, 'Direct Medieval and Historic Japanese archipelago continuity (Robbeets 2021; Sato 2021)')], subgroup: [p('Medieval Japan', 0.55, 'Direct Medieval and Historic Japanese archipelago continuity (Robbeets 2021)')] },
    copper_bronze: { parent: [p('Jomon & Japanese Archipelago', 0.12, 'Documented Jomon indigenous substrate in modern Japanese (Cooke 2021)')], subgroup: [p('Ryukyu & Jomon Horizon', 0.12, 'Jomon indigenous floor')] },
  },
  Koreanic: {
    migration: { parent: [p('Three Kingdoms Korea & Kofun Japan', 0.65, 'Three Kingdoms Korea continuity (Gelabert 2022)')], subgroup: [p('Three Kingdoms Korea', 0.65, 'Three Kingdoms Korea continuity')] },
    iron_age: { parent: [p('Han & Warring States', 0.50, 'Northeast Asian / Shandong Iron Age continuity')], subgroup: [p('Central & Shandong Han Dynasty', 0.45, 'Shandong / Northeast Asian continuity')] },
    medieval: { parent: [p('Tang & Song China', 0.50, 'Medieval Northeast Asian continuity')], subgroup: [p('Tang Dynasty North China', 0.45, 'Medieval North East Asian continuity')] },
    copper_bronze: { parent: [p('Yellow River LN-BA', 0.45, 'Lower Xiajiadian / Northeast Asian Bronze Age continuity')], subgroup: [p('Lower Xiajiadian & Northeast China', 0.45, 'Lower Xiajiadian continuity')] },
  },
  'Tibetic & Qiangic': {
    migration: {
      parent: [p('Himalayan IA', 0.60, 'Himalayan & Tibetan Plateau continuity')],
      subgroup: [p('Himalayan Mustang IA (Mebrak / Samdzong)', 0.55, 'Himalayan continuity')],
      fallbackParent: [p('Sixteen Kingdoms & Northern Wei', 0.72, 'Sino-Tibetan East Asian baseline when South Asia periphery is disabled (prevents Kofun/Korea bleed into Tibet and Qinghai)')],
      fallbackSubgroup: [p('Northern Wei & Hexi Corridor', 0.72, 'Hexi / Sino-Tibetan baseline when South Asia periphery is disabled')],
    },
    iron_age: { parent: [p('Tibetan Plateau IA', 0.65, 'Tibetan Highland Iron Age continuity (Wang 2021)')], subgroup: [p('Tibetan Highland IA', 0.65, 'Tibetan Highland IA continuity')] },
    medieval: { parent: [p('Medieval Tibetan Empire', 0.65, 'Medieval Tibetan Empire continuity')], subgroup: [p('Medieval Tibet & Tubo', 0.65, 'Medieval Tibet continuity')] },
    copper_bronze: { parent: [p('Yellow River LN-BA', 0.55, 'Upper Yellow River Qijia / Majiayao Sino-Tibetan root')], subgroup: [p('Upper Yellow River (Qijia / Majiayao)', 0.55, 'Upper Yellow River Qijia continuity')] },
  },
  'Mongolic & Tungusic': {
    migration: { parent: [p('Rouran, Turkic & Kushan Steppe', 0.60, 'Rouran & Gokturk Eastern Steppe continuity (Jeong 2020)')], subgroup: [p('Rouran & Gokturk Steppe', 0.55, 'Rouran & Gokturk continuity')] },
    iron_age: { parent: [p('Xiongnu & Eastern Steppe IA', 0.60, 'Xiongnu Confederation Eastern Steppe continuity (Jeong 2020)')], subgroup: [p('Xiongnu Confederation', 0.55, 'Xiongnu Eastern Steppe continuity')] },
    medieval: { parent: [p('Medieval Mongol & Uygur Steppe', 0.65, 'Medieval Mongol Empire Steppe continuity (Jeong 2020)')], subgroup: [p('Mongol Empire Steppe', 0.60, 'Mongol Empire Steppe continuity')] },
    copper_bronze: { parent: [p('Eastern Steppe BA', 0.55, 'Mongolian Deer Stone & Ulaanzuukh Bronze Age continuity (Jeong 2020)')], subgroup: [p('Mongolian Deer Stone & Ulaanzuukh', 0.55, 'Ulaanzuukh BA continuity')] },
  },
  'Central Asian Turkic': {
    migration: { parent: [p('Rouran, Turkic & Kushan Steppe', 0.55, 'Gokturk & Tian Shan Late Antique Steppe continuity (Damgaard 2018)')], subgroup: [p('Late Antique Tian Shan & Kushan', 0.45, 'Tian Shan & Steppe continuity')] },
    iron_age: {
      parent: [p('Steppe Saka & Kushan', 0.45, 'Central Asian Saka & Tian Shan Iron Age substrate (Damgaard 2018)')],
      subgroup: [p('Central Asian Saka & Steppe IA', 0.40, 'Saka Steppe IA substrate')],
      fallbackParent: [p('Xiongnu & Eastern Steppe IA', 0.40, 'Eastern Steppe Iron Age continuity when South Asia periphery is disabled')],
      fallbackSubgroup: [p('Xiongnu Confederation', 0.40, 'Eastern Steppe Iron Age continuity when South Asia periphery is disabled')],
    },
    medieval: { parent: [p('Medieval Mongol & Uygur Steppe', 0.50, 'Medieval Turkic / Karakhanid / Uygur continuity')], subgroup: [p('Medieval Uygur & Silk Road', 0.45, 'Medieval Silk Road Turkic continuity')] },
    copper_bronze: {
      parent: [p('Steppe MLBA (Sintashta / Andronovo)', 0.35, 'Andronovo Steppe MLBA substrate in Central Asia')],
      subgroup: [p('Andronovo & Steppe MLBA', 0.35, 'Andronovo MLBA substrate')],
      fallbackParent: [p('Eastern Steppe BA', 0.35, 'Eastern Steppe Bronze Age continuity when South Asia periphery is disabled')],
      fallbackSubgroup: [p('Mongolian Deer Stone & Ulaanzuukh', 0.35, 'Eastern Steppe BA continuity when South Asia periphery is disabled')],
    },
  },
  'Siberian & Paleo-Siberian': {
    migration: { parent: [p('Late Antique Siberia', 0.60, 'Late Antique Siberian continuity (Zeng 2025)')], subgroup: [p('Late Antique Siberia & Northeast Asia', 0.60, 'Late Antique Siberia continuity')] },
    iron_age: { parent: [p('Siberian IA', 0.55, 'Iron Age Siberian continuity')], subgroup: [p('Sargat & Tashtyk Siberia IA', 0.50, 'Siberian IA continuity')] },
    medieval: { parent: [p('Medieval Siberia', 0.60, 'Medieval Forest Siberia continuity')], subgroup: [p('Medieval Forest Siberia', 0.60, 'Medieval Forest Siberia continuity')] },
    copper_bronze: { parent: [p('Siberian & Baikal BA', 0.60, 'Baikal Glazkovo / Altai Bronze Age continuity')], subgroup: [p('Baikal Glazkovo & Isakovo', 0.50, 'Baikal BA continuity')] },
  },

  // ---- SOUTHEAST ASIA & OCEANIA ----
  'Austroasiatic (Mainland SEA)': {
    migration: { parent: [p('Mainland SEA Ancient', 0.60, 'Mainland Southeast Asian continuity (Lipson 2018; McColl 2018)')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.55, 'Mainland SEA continuity')] },
    iron_age: { parent: [p('Mainland SEA Ancient', 0.60, 'Iron Age Mainland SEA continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.55, 'Mainland SEA IA continuity')] },
    medieval: {
      parent: [p('Mainland SEA Ancient', 0.50, 'Mainland SEA continuity')],
      subgroup: [p('Malay Peninsula LN', 0.40, 'Mainland SEA substrate')],
      fallbackParent: [p('Island SEA & Taiwan Ancient', 0.35, 'Southeast Asian regional floor when Mainland SEA medieval core absent')],
      fallbackSubgroup: [p('Medieval Majapahit Indonesia', 0.35, 'Medieval Southeast Asian regional floor when Mainland SEA medieval core absent')],
    },
    copper_bronze: { parent: [p('Mainland SEA Ancient', 0.60, 'Bronze Age Vietnam & Laos continuity (Lipson 2018)')], subgroup: [p('Ancient Vietnam & Laos BA', 0.55, 'Vietnam & Laos BA continuity')] },
  },
  'Tai-Kadai (Mainland SEA)': {
    migration: { parent: [p('Mainland SEA Ancient', 0.55, 'Mainland SEA continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.50, 'Mainland SEA continuity')] },
    iron_age: { parent: [p('Mainland SEA Ancient', 0.55, 'Iron Age Mainland SEA continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.50, 'Iron Age Thailand continuity')] },
    medieval: {
      parent: [p('Mainland SEA Ancient', 0.50, 'Mainland SEA continuity')],
      subgroup: [p('Malay Peninsula LN', 0.40, 'Mainland SEA substrate')],
      fallbackParent: [p('Island SEA & Taiwan Ancient', 0.35, 'Southeast Asian regional floor when Mainland SEA medieval core absent')],
      fallbackSubgroup: [p('Medieval Majapahit Indonesia', 0.35, 'Medieval Southeast Asian regional floor when Mainland SEA medieval core absent')],
    },
    copper_bronze: { parent: [p('Mainland SEA Ancient', 0.55, 'Bronze Age Mainland SEA continuity')], subgroup: [p('Ancient Vietnam & Laos BA', 0.50, 'Vietnam & Laos BA continuity')] },
  },
  'Kra-Dai & Hmong-Mien': {
    migration: { parent: [p('Mainland SEA Ancient', 0.55, 'Mainland SEA Kra-Dai continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.50, 'Mainland SEA continuity')] },
    iron_age: { parent: [p('Mainland SEA Ancient', 0.55, 'Iron Age Mainland SEA continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.50, 'Iron Age Thailand continuity')] },
    medieval: {
      parent: [p('Mainland SEA Ancient', 0.50, 'Mainland SEA continuity')],
      subgroup: [p('Malay Peninsula LN', 0.40, 'Mainland SEA continuity')],
      fallbackParent: [p('Island SEA & Taiwan Ancient', 0.35, 'Southeast Asian regional floor when Mainland SEA medieval core absent')],
      fallbackSubgroup: [p('Medieval Majapahit Indonesia', 0.35, 'Medieval Southeast Asian regional floor when Mainland SEA medieval core absent')],
    },
    copper_bronze: { parent: [p('Mainland SEA Ancient', 0.55, 'Bronze Age Mainland SEA continuity')], subgroup: [p('Ancient Vietnam & Laos BA', 0.50, 'Vietnam & Laos BA continuity')] },
  },
  'Tibeto-Burman (Mainland SEA)': {
    migration: { parent: [p('Mainland SEA Ancient', 0.50, 'Mainland SEA Highland continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.45, 'Mainland SEA continuity')] },
    iron_age: { parent: [p('Mainland SEA Ancient', 0.50, 'Mainland SEA IA continuity')], subgroup: [p('Iron Age Thailand (Log Coffin)', 0.45, 'Mainland SEA IA continuity')] },
    medieval: {
      parent: [p('Mainland SEA Ancient', 0.45, 'Mainland SEA continuity')],
      subgroup: [p('Malay Peninsula LN', 0.35, 'Mainland SEA baseline')],
      fallbackParent: [p('Island SEA & Taiwan Ancient', 0.35, 'Southeast Asian regional floor when Mainland SEA medieval core absent')],
      fallbackSubgroup: [p('Medieval Majapahit Indonesia', 0.35, 'Medieval Southeast Asian regional floor when Mainland SEA medieval core absent')],
    },
    copper_bronze: { parent: [p('Mainland SEA Ancient', 0.50, 'Bronze Age Mainland SEA continuity')], subgroup: [p('Ancient Vietnam & Laos BA', 0.45, 'Vietnam & Laos BA continuity')] },
  },
  'Austronesian (Taiwan & Island SEA)': {
    migration: { parent: [p('Island SEA & Taiwan Ancient', 0.60, 'Austronesian Island SEA continuity (Lipson 2018)')], subgroup: [p('Taiwan & Wallacea BA-IA', 0.55, 'Taiwan & Wallacea continuity')] },
    iron_age: { parent: [p('Island SEA & Taiwan Ancient', 0.60, 'Taiwan Hanben & Wallacea IA continuity')], subgroup: [p('Taiwan & Wallacea BA-IA', 0.55, 'Taiwan & Wallacea IA continuity')] },
    medieval: { parent: [p('Island SEA & Taiwan Ancient', 0.60, 'Medieval Majapahit Island SEA continuity')], subgroup: [p('Medieval Majapahit Indonesia', 0.55, 'Medieval Majapahit continuity')] },
    copper_bronze: { parent: [p('Island SEA & Taiwan Ancient', 0.60, 'Bronze Age Wallacea & Taiwan Austronesian continuity')], subgroup: [p('Taiwan & Wallacea BA-IA', 0.55, 'Taiwan & Wallacea BA continuity')] },
  },
  'Papuan & Melanesian': {
    migration: { parent: [p('Sahul & Melanesian', 0.65, 'Near Oceanian Sahul & Papuan continuity (Skoglund 2016; Naegele 2025)')], subgroup: [p('Sahul & Melanesian', 0.65, 'Sahul & Melanesian continuity')] },
    iron_age: { parent: [p('Sahul & Melanesian', 0.60, 'Near Oceanian Sahul and Melanesian continuity (Posth 2018; Lipson 2018)')], subgroup: [p('Sahul & Melanesian', 0.55, 'Direct Iron-era Near Oceanian Sahul continuity')] },
    medieval: { parent: [p('Sahul & Melanesian', 0.65, 'Medieval Papuan & Melanesian continuity (Naegele 2025)')], subgroup: [p('Sahul & Melanesian', 0.60, 'Sahul & Melanesian continuity')] },
    copper_bronze: { parent: [p('Sahul & Melanesian', 0.55, 'Bronze-era Near Oceanian Papua New Guinea continuity (Naegele 2025)')], subgroup: [p('Sahul & Melanesian', 0.50, 'Bronze-era Reber-Rakival Near Oceanian continuity (Naegele 2025)')] },
  },
  'Australian Aboriginal': {
    migration: { parent: [p('Sahul & Melanesian', 0.60, 'Deep Sahul continuity (Malaspinas 2016; Wright 2018)')], subgroup: [p('Sahul & Melanesian', 0.60, 'Sahul continuity')] },
    iron_age: { parent: [p('Sahul & Melanesian', 0.55, 'Near Oceanian Sahul continuity (Posth 2018; Lipson 2018)')], subgroup: [p('Sahul & Melanesian', 0.50, 'Near Oceanian Sahul continuity')] },
    medieval: { parent: [p('Sahul & Melanesian', 0.60, 'Pre-European Sahul continuity (Wright 2018)')], subgroup: [p('Sahul & Melanesian', 0.55, 'Sahul continuity')] },
    copper_bronze: { parent: [p('Sahul & Melanesian', 0.50, 'Bronze-era Near Oceanian Sahul continuity (Naegele 2025)')], subgroup: [p('Sahul & Melanesian', 0.45, 'Bronze-era Near Oceanian Sahul continuity')] },
  },
  'Polynesian & Micronesian': {
    migration: { parent: [p('Oceanian & Lapita Ancient', 0.65, 'Lapita & Remote Oceanian continuity (Skoglund 2016; Feldman 2026)')], subgroup: [p('Lapita & Early Pacific (Vanuatu / Tonga)', 0.60, 'Lapita Pacific continuity')] },
    iron_age: { parent: [p('Oceanian & Lapita Ancient', 0.65, 'Lapita Tonga & Vanuatu continuity (Skoglund 2016)')], subgroup: [p('Lapita & Early Pacific (Vanuatu / Tonga)', 0.65, 'Lapita continuity')] },
    medieval: { parent: [p('Oceanian & Lapita Ancient', 0.65, 'Medieval Micronesian Latte & Polynesian continuity')], subgroup: [p('Micronesian Unai & Latte (Guam)', 0.55, 'Latte / Remote Oceanian continuity')] },
    copper_bronze: { parent: [p('Island SEA & Taiwan Ancient', 0.55, 'Austronesian Taiwan / Wallacea ancestor of Lapita')], subgroup: [p('Taiwan & Wallacea BA-IA', 0.55, 'Austronesian Wallacea/Taiwan root')] },
  },

  // ---- SUB-SAHARAN AFRICA ----
  'West African (Niger-Congo)': {
    // Abstain cleanly on Migration where no West African ancient DNA exists in AADR v66.p1
    iron_age: { parent: [p('West & Central African Forager', 0.45, 'West-Central African Shum Laka Iron-era continuity (Lipson 2022)')], subgroup: [p('Shum Laka (Cameroon)', 0.45, 'West-Central African Shum Laka continuity')] },
    medieval: { parent: [p('West & Central African Atlantic', 0.55, 'West-Central African Atlantic Congo Basin continuity (Wang 2020)')], subgroup: [p('West-Central African Atlantic (Congo Basin)', 0.55, 'West-Central African Atlantic continuity (Wang 2020)')] },
    copper_bronze: { parent: [p('West & Central African Forager', 0.55, 'West-Central African Shum Laka Holocene baseline (Lipson 2020)')], subgroup: [p('Shum Laka (Cameroon)', 0.55, 'Shum Laka baseline')] },
  },
  'Central & East Bantu': {
    migration: { parent: [p('East & Southern African Bantu IA', 0.60, 'East African Bantu Iron Age continuity (Skoglund 2017; Brielle 2023)')], subgroup: [p('East African Iron Age & Swahili', 0.55, 'East African Bantu IA continuity')] },
    iron_age: { parent: [p('East & Southern African Bantu IA', 0.60, 'Iron Age Deloraine / East African Bantu continuity')], subgroup: [p('East African Iron Age & Swahili', 0.55, 'East African Bantu IA continuity')] },
    medieval: { parent: [p('East & Southern African Bantu IA', 0.60, 'Medieval East African Bantu & Swahili continuity (Brielle 2023)')], subgroup: [p('East African Iron Age & Swahili', 0.55, 'Medieval East African Bantu continuity')] },
    copper_bronze: { parent: [p('West & Central African Forager', 0.45, 'West-Central African root of Bantu expansion')], subgroup: [p('Shum Laka (Cameroon)', 0.45, 'West-Central African root')] },
  },
  'Southern Bantu': {
    migration: { parent: [p('East & Southern African Bantu IA', 0.60, 'Southern African Bantu IA continuity (Skoglund 2017; Lipson 2022)')], subgroup: [p('Southern African Bantu IA (Botswana / Uganda)', 0.55, 'Southern African Bantu IA continuity')] },
    iron_age: { parent: [p('East & Southern African Bantu IA', 0.55, 'Iron Age Bantu expansion into Southern Africa')], subgroup: [p('East African Iron Age & Swahili', 0.50, 'Bantu Iron Age expansion')] },
    medieval: { parent: [p('East & Southern African Bantu IA', 0.60, 'Medieval Southern Bantu continuity')], subgroup: [p('Southern African Bantu IA (Botswana / Uganda)', 0.55, 'Southern Bantu continuity')] },
    copper_bronze: { parent: [p('West & Central African Forager', 0.40, 'West-Central African Bantu root')], subgroup: [p('Shum Laka (Cameroon)', 0.40, 'West-Central African root')] },
  },
  'Malagasy (Austronesian-Bantu)': {
    migration: {
      parent: [p('East & Southern African Bantu IA', 0.35, 'Documented East African Bantu founder share in Madagascar'), p('Island SEA & Taiwan Ancient', 0.25, 'Documented Borneo Austronesian founder share in Madagascar')],
      subgroup: [p('East African Iron Age & Swahili', 0.35, 'East African Bantu share'), p('Taiwan & Wallacea BA-IA', 0.25, 'Austronesian Island SEA share')],
    },
    iron_age: { parent: [p('East & Southern African Bantu IA', 0.40, 'East African Bantu founder share')], subgroup: [p('East African Iron Age & Swahili', 0.40, 'East African Bantu share')] },
    medieval: { parent: [p('East & Southern African Bantu IA', 0.40, 'Medieval East African Bantu founder share')], subgroup: [p('East African Iron Age & Swahili', 0.40, 'East African Bantu share')] },
    copper_bronze: { parent: [p('West & Central African Forager', 0.30, 'African founder share')], subgroup: [p('Shum Laka (Cameroon)', 0.30, 'African founder share')] },
  },
  'Horn of Africa (Cushitic & Ethiosemitic)': {
    migration: { parent: [p('East African Pastoralist & Cushitic', 0.60, 'Horn of Africa Cushitic / Nubian continuity (Prendergast 2019)')], subgroup: [p('Early Christian Nubia', 0.50, 'Northeast African Late Antique continuity')] },
    iron_age: { parent: [p('East African Pastoralist & Cushitic', 0.60, 'East African Pastoral Iron Age continuity (Prendergast 2019)')], subgroup: [p('East African Pastoral Neolithic-IA', 0.60, 'East African Pastoral IA continuity')] },
    medieval: { parent: [p('East African Pastoralist & Cushitic', 0.60, 'Medieval Northeast African / Nubian continuity')], subgroup: [p('Medieval Christian Nubia', 0.55, 'Medieval Northeast African continuity')] },
    copper_bronze: { parent: [p('East African Pastoralist & Cushitic', 0.60, 'Mota & Pastoral Neolithic Horn continuity (Skoglund 2017)')], subgroup: [p('Ancient Horn & Mota', 0.45, 'Horn of Africa Holocene continuity')] },
  },
  'Nilotic & East African Pastoralist': {
    migration: { parent: [p('East African Pastoralist & Cushitic', 0.55, 'East African Pastoralist / Nilotic continuity')], subgroup: [p('Early Christian Nubia', 0.45, 'Nile / East African continuity')] },
    iron_age: { parent: [p('East African Pastoralist & Cushitic', 0.55, 'East African Pastoral IA continuity')], subgroup: [p('East African Pastoral Neolithic-IA', 0.55, 'East African Pastoral IA continuity')] },
    medieval: { parent: [p('East African Pastoralist & Cushitic', 0.55, 'Medieval Nile / East African continuity')], subgroup: [p('Medieval Christian Nubia', 0.50, 'Medieval Nile continuity')] },
    copper_bronze: { parent: [p('East African Pastoralist & Cushitic', 0.55, 'Holocene East African Pastoral continuity')], subgroup: [p('East African Pastoral Neolithic-IA', 0.50, 'Pastoral Neolithic continuity')] },
  },
  'Sahelian, Nubian & Sudanese Arab': {
    migration: { parent: [p('East African Pastoralist & Cushitic', 0.55, 'Early Christian Nubia continuity')], subgroup: [p('Early Christian Nubia', 0.55, 'Early Christian Nubia continuity')] },
    iron_age: { parent: [p('East African Pastoralist & Cushitic', 0.50, 'Northeast African Pastoral IA continuity')], subgroup: [p('East African Pastoral Neolithic-IA', 0.50, 'Pastoral IA continuity')] },
    medieval: { parent: [p('East African Pastoralist & Cushitic', 0.60, 'Medieval Kulubnarti Christian Nubia continuity')], subgroup: [p('Medieval Christian Nubia', 0.60, 'Medieval Christian Nubia continuity')] },
    copper_bronze: { parent: [p('East African Pastoralist & Cushitic', 0.50, 'Holocene Northeast African continuity')], subgroup: [p('East African Pastoral Neolithic-IA', 0.45, 'Pastoral Neolithic continuity')] },
  },
  'Southern African Khoisan': {
    migration: { parent: [p('Southern African Forager', 0.65, 'Direct Southern African Khoisan / Kasteelberg continuity (Skoglund 2017; Jakobsson 2025)')], subgroup: [p('Southern African Herder (Kasteelberg)', 0.60, 'Southern African Khoisan continuity')] },
    iron_age: { parent: [p('Southern African Forager', 0.65, 'Direct Southern African LSA Forager continuity (Skoglund 2017)')], subgroup: [p('Southern African LSA Forager (Ballito / Malawi)', 0.65, 'Southern African LSA continuity')] },
    medieval: { parent: [p('Southern African Forager', 0.60, 'Direct Medieval Southern African Late LSA continuity (Jakobsson 2025)')], subgroup: [p('Medieval Southern African Forager (Late LSA)', 0.55, 'Direct Medieval Southern African Late LSA continuity (Jakobsson 2025)')] },
    copper_bronze: { parent: [p('Southern African Forager', 0.65, 'Direct Southern African LSA continuity (Jakobsson 2025)')], subgroup: [p('Southern African LSA Forager (Ballito / Malawi)', 0.65, 'Southern African LSA continuity')] },
  },
  'Khoisan & Central Forager': {
    migration: { parent: [p('Southern African Forager', 0.55, 'Southern African Forager continuity')], subgroup: [p('Southern African Herder (Kasteelberg)', 0.50, 'Southern African Forager continuity')] },
    iron_age: { parent: [p('Southern African Forager', 0.55, 'Southern African LSA Forager continuity')], subgroup: [p('Southern African LSA Forager (Ballito / Malawi)', 0.55, 'Southern African LSA continuity')] },
    medieval: { parent: [p('Southern African Forager', 0.55, 'Medieval Southern African Late LSA Forager continuity (Jakobsson 2025)')], subgroup: [p('Medieval Southern African Forager (Late LSA)', 0.50, 'Medieval Southern African Late LSA continuity')] },
    copper_bronze: { parent: [p('Southern African Forager', 0.55, 'Southern African LSA continuity')], subgroup: [p('Southern African LSA Forager (Ballito / Malawi)', 0.55, 'Southern African LSA continuity')] },
  },
  'Central African Rainforest Forager': {
    migration: { parent: [p('Southern African Forager', 0.45, 'Deep African Forager affinity (Lipson 2020)')], subgroup: [p('Southern African Herder (Kasteelberg)', 0.40, 'Deep African Forager affinity')] },
    iron_age: { parent: [p('West & Central African Forager', 0.60, 'Central African Shum Laka Forager affinity (Lipson 2020)')], subgroup: [p('Shum Laka (Cameroon)', 0.60, 'Shum Laka Forager affinity')] },
    medieval: { parent: [p('Southern African Forager', 0.45, 'Deep African Forager affinity (Jakobsson 2025)')], subgroup: [p('Medieval Southern African Forager (Late LSA)', 0.40, 'Deep African Forager affinity')] },
    copper_bronze: { parent: [p('West & Central African Forager', 0.60, 'Shum Laka Central African Forager continuity (Lipson 2020)')], subgroup: [p('Shum Laka (Cameroon)', 0.60, 'Shum Laka Forager continuity')] },
  },
  'East African Forager (Hadza & Sandawe)': {
    migration: { parent: [p('East African Pastoralist & Cushitic', 0.45, 'East African Holocene continuity')], subgroup: [p('Early Christian Nubia', 0.35, 'East African baseline')] },
    iron_age: { parent: [p('East African Pastoralist & Cushitic', 0.50, 'East African Pastoral/Forager continuity')], subgroup: [p('East African Pastoral Neolithic-IA', 0.45, 'East African continuity')] },
    medieval: { parent: [p('East African Pastoralist & Cushitic', 0.45, 'Medieval East African continuity')], subgroup: [p('Medieval Christian Nubia', 0.40, 'East African baseline')] },
    copper_bronze: { parent: [p('East African Pastoralist & Cushitic', 0.50, 'Mota / East African Forager continuity')], subgroup: [p('Ancient Horn & Mota', 0.45, 'Mota East African Forager continuity')] },
  },

  // ---- AMERICAS ----
  'North American & Beringian': {
    migration: { parent: [p('North American & Arctic Ancient', 0.60, 'Indigenous North American & Arctic continuity (Moreno-Mayar 2018)')], subgroup: [p('Western North America (California / Great Basin)', 0.55, 'North American continuity')] },
    iron_age: { parent: [p('North American & Arctic Ancient', 0.60, 'Iron Age North American continuity')], subgroup: [p('Western North America (California / Great Basin)', 0.55, 'North American IA continuity')] },
    medieval: { parent: [p('North American & Arctic Ancient', 0.60, 'Medieval Athabaskan / North American continuity')], subgroup: [p('Alaska Athabaskan & Beringian', 0.50, 'Athabaskan & Beringian continuity')] },
    copper_bronze: { parent: [p('North American & Arctic Ancient', 0.60, 'Archaic / Bronze-era North American continuity')], subgroup: [p('Western North America (California / Great Basin)', 0.55, 'North American continuity')] },
  },
  'Mesoamerican & Caribbean': {
    migration: { parent: [p('Mesoamerican & Caribbean Ancient', 0.65, 'Classic Maya & Mesoamerican continuity (Barquera 2024)')], subgroup: [p('Ancient Maya & Mesoamerica', 0.60, 'Mesoamerican continuity')] },
    iron_age: { parent: [p('Mesoamerican & Caribbean Ancient', 0.65, 'Preclassic Mesoamerican continuity')], subgroup: [p('Ancient Maya & Mesoamerica', 0.60, 'Mesoamerican continuity')] },
    medieval: { parent: [p('Mesoamerican & Caribbean Ancient', 0.65, 'Postclassic Maya & Mesoamerican continuity')], subgroup: [p('Ancient Maya & Mesoamerica', 0.60, 'Mesoamerican continuity')] },
    copper_bronze: { parent: [p('Mesoamerican & Caribbean Ancient', 0.65, 'Early Formative Mesoamerican continuity')], subgroup: [p('Ancient Maya & Mesoamerica', 0.60, 'Mesoamerican continuity')] },
  },
  Andean: {
    migration: { parent: [p('Andean Ancient', 0.75, 'Pre-Inca Moche / Tiwanaku Andean continuity (Nakatsuka 2020; Salazar 2023)')], subgroup: [p('Pre-Inca & Moche/Tiwanaku Andes', 0.65, 'Andean continuity')] },
    iron_age: { parent: [p('Andean Ancient', 0.65, 'Iron Age Andean continuity (Nakatsuka 2020)')], subgroup: [p('Pre-Inca & Moche/Tiwanaku Andes', 0.60, 'Andean continuity')] },
    medieval: { parent: [p('Andean Ancient', 0.65, 'Late Intermediate & Inca Horizon continuity (Salazar 2023)')], subgroup: [p('Late Intermediate & Inca Horizon', 0.60, 'Inca Horizon Andean continuity')] },
    copper_bronze: { parent: [p('Andean Ancient', 0.60, 'Northern & Central Andean continuity (Sirak 2026)')], subgroup: [p('Northern Andes (Colombia / Muisca)', 0.55, 'Andean continuity')] },
  },
  'Amazonian & Southern Cone': {
    migration: { parent: [p('South American Lowland & Cone', 0.72, 'South American Lowland & Patagonian Cone continuity')], subgroup: [p('Pampas & Patagonian Cone', 0.65, 'Southern Cone & Lowland continuity')] },
    iron_age: { parent: [p('South American Lowland & Cone', 0.72, 'Brazil Coastal, Amazonian & Cone continuity')], subgroup: [p('Brazil Coastal & Amazonian', 0.55, 'Amazonian / Lowland continuity')] },
    medieval: { parent: [p('South American Lowland & Cone', 0.72, 'Late Pre-Columbian Amazonian and Southern Cone continuity (Posth 2018; Krettek 2026)')], subgroup: [p('Brazil Coastal & Amazonian', 0.55, 'Brazil Coastal and Amazonian continuity (Posth 2018)')] },
    copper_bronze: { parent: [p('South American Lowland & Cone', 0.72, 'Holocene Sambaqui, Amazonian, and Pampas continuity (Posth 2018; Krettek 2026)')], subgroup: [p('Brazil Coastal & Amazonian', 0.55, 'Brazil Coastal Sambaqui continuity (Posth 2018)')] },
  },
  'Americas Post-1492 Admixed': {
    migration: {
      parent: [p('Iberian', 0.25, 'Documented European colonial component'), p('Mesoamerican & Caribbean Ancient', 0.20, 'Documented Indigenous American component')],
      subgroup: [
        p('Southern & Atlantic Hispano-Roman (Baetica / Lusitania)', 0.25, 'European colonial component'),
        p('Ancient Maya & Mesoamerica', 0.20, 'Indigenous American component'),
      ],
      fallbackSubgroup: [
        p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.15, 'NE Iberian colonial fallback when Southern Iberia excluded'),
        p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.15, 'Northern Iberian colonial fallback when Southern Iberia excluded'),
        p('Ancient Maya & Mesoamerica', 0.20, 'Indigenous American component'),
      ],
    },
    iron_age: { parent: [p('Mesoamerican & Caribbean Ancient', 0.25, 'Indigenous American component')], subgroup: [p('Ancient Maya & Mesoamerica', 0.25, 'Indigenous American component')] },
    medieval: { parent: [p('Mesoamerican & Caribbean Ancient', 0.25, 'Indigenous American component')], subgroup: [p('Ancient Maya & Mesoamerica', 0.25, 'Indigenous American component')] },
    copper_bronze: { parent: [p('Mesoamerican & Caribbean Ancient', 0.25, 'Indigenous American component')], subgroup: [p('Ancient Maya & Mesoamerica', 0.25, 'Indigenous American component')] },
  },
};

/**
 * LAYER 3: Ancient-over-earlier-epoch pins (Medieval over Migration, Migration over Iron Age,
 * Iron Age over Copper/Bronze).
 */
const ANCIENT_GROUP_PINS: Readonly<Record<string, EpochPinSpec>> = {
  'Viking / Norse': {
    migration: { parent: [p('Germanic', 0.65, 'Viking Norse descent from Migration North Germanic')], subgroup: [p('North Germanic', 0.65, 'North Germanic descent')] },
    iron_age: { parent: [p('Germanic', 0.65, 'Viking Norse descent from Iron Age North Germanic')], subgroup: [p('North Germanic', 0.65, 'Iron Age North Germanic descent')] },
    copper_bronze: { parent: [p('Unetice & Nordic BA', 0.50, 'Nordic Bronze Age foundation')], subgroup: [p('Nordic Bronze Age', 0.50, 'Nordic BA foundation')] },
  },
  'Medieval Slavic & Rus': {
    migration: { parent: [p('Slavic', 0.60, 'Direct continuity from Early Slavic')], subgroup: [p('Early Slavic', 0.60, 'Early Slavic continuity')] },
    iron_age: { parent: [p('Slavic', 0.50, 'Proto-Slavic continuity')], subgroup: [p('Early Slavic', 0.50, 'Early Slavic continuity')] },
    copper_bronze: { parent: [p('Corded Ware', 0.40, 'Eastern Corded Ware foundation')], subgroup: [p('Corded Ware (Central)', 0.35, 'Corded Ware foundation')] },
  },
  'Medieval Insular': {
    migration: { parent: [p('Insular Celtic', 0.40, 'Insular Celtic continuity in Medieval Britain and Ireland')], subgroup: [p('Brythonic (Britain & Wales)', 0.35, 'Insular Celtic continuity')] },
    iron_age: { parent: [p('Insular Celtic', 0.40, 'Iron Age Insular Celtic continuity')], subgroup: [p('Brythonic (Britain & Wales)', 0.35, 'Iron Age Insular Celtic continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.50, 'British & Irish Bell Beaker core')], subgroup: [p('Bell Beaker (North Sea / Britain)', 0.45, 'British Bell Beaker core')] },
  },
  'Medieval Western Euro': {
    migration: { parent: [p('Germanic', 0.45, 'Migration Germanic continuity in Medieval Western/Central Europe')], subgroup: [p('West Germanic (Elbe)', 0.35, 'Continental West Germanic continuity')] },
    iron_age: { parent: [p('Germanic', 0.40, 'Iron Age Continental Germanic continuity')], subgroup: [p('West Germanic (Elbe)', 0.35, 'Continental Germanic continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.35, 'Bell Beaker foundation')], subgroup: [p('Bell Beaker (Central Europe)', 0.30, 'Central Bell Beaker foundation')] },
  },
  'Medieval Iberian & Med': {
    migration: {
      parent: [p('Iberian', 0.40, 'Late Antique Iberian / Italic continuity')],
      subgroup: [
        p('Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)', 0.15, 'Northern Iberian continuity'),
        p('Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)', 0.10, 'NE Iberian continuity'),
        p('Southern & Atlantic Hispano-Roman (Baetica / Lusitania)', 0.10, 'Southern Iberian continuity'),
      ],
    },
    iron_age: { parent: [p('Iberian', 0.40, 'Iron Age Iberian / Italic continuity')], subgroup: [p('Iberian', 0.35, 'Iron Age Iberian continuity')] },
    copper_bronze: { parent: [p('Iberian BA', 0.40, 'Iberian Bronze Age continuity')], subgroup: [p('Iberian Argaric BA', 0.35, 'Iberian BA continuity')] },
  },
  'Medieval Baltic & Finnic': {
    migration: { parent: [p('Baltic', 0.45, 'Baltic & Finnic Iron Age continuity')], subgroup: [p('Baltic Iron Age', 0.40, 'Baltic IA continuity')] },
    iron_age: { parent: [p('Baltic', 0.45, 'Iron Age Baltic continuity')], subgroup: [p('Baltic Iron Age', 0.40, 'Baltic IA continuity')] },
    copper_bronze: { parent: [p('Baltic BA', 0.45, 'Eastern Baltic Bronze Age continuity')], subgroup: [p('Baltic Bronze Age', 0.45, 'Eastern Baltic BA continuity')] },
  },
  Germanic: {
    iron_age: { parent: [p('Germanic', 0.60, 'Direct Germanic continuity from Iron Age to Migration Period')], subgroup: [p('North Germanic', 0.35, 'Germanic Iron Age continuity')] },
    copper_bronze: { parent: [p('Unetice & Nordic BA', 0.40, 'Nordic / Unetice Bronze Age root of Germanic')], subgroup: [p('Nordic Bronze Age', 0.35, 'Nordic BA root')] },
  },
  'Gallic & Gallo-Roman': {
    iron_age: { parent: [p('Continental Celtic', 0.55, 'Direct descent from La Tene Gaulish')], subgroup: [p('Gaulish (La Tene)', 0.50, 'La Tene Gaulish descent')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.45, 'Western European Bell Beaker foundation')], subgroup: [p('Bell Beaker (Western Europe)', 0.40, 'Western Bell Beaker foundation')] },
  },
  'Insular Celtic': {
    iron_age: { parent: [p('Insular Celtic', 0.65, 'Direct continuity from Iron Age Insular Celtic')], subgroup: [p('Brythonic (Britain & Wales)', 0.55, 'Brythonic IA continuity')] },
    copper_bronze: { parent: [p('Bell Beaker', 0.60, 'British & Irish Bell Beaker foundation (Olalde 2018)')], subgroup: [p('Bell Beaker (North Sea / Britain)', 0.55, 'British Bell Beaker core')] },
  },
  'Continental Celtic': {
    copper_bronze: { parent: [p('Bell Beaker', 0.45, 'Western/Central European Bell Beaker foundation')], subgroup: [p('Bell Beaker (Western Europe)', 0.40, 'Western Bell Beaker core')] },
  },
  'Italic Roman': {
    iron_age: { parent: [p('Italic', 0.45, 'Iron Age Latin & Etruscan foundation of Roman Italy')], subgroup: [p('Latin & Italic', 0.40, 'Latin & Italic foundation')] },
    copper_bronze: { parent: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')], subgroup: [p('Italic & Nuragic BA', 0.35, 'Bronze Age Italian foundation')] },
  },
  'Balkan & Daco-Roman': {
    iron_age: { parent: [p('Paleo-Balkan', 0.50, 'Iron Age Illyrian, Dacian, and Thracian foundation of Balkan Roman cohorts')], subgroup: [p('Illyrian', 0.35, 'Paleo-Balkan foundation')] },
    copper_bronze: { parent: [p('Balkan & Carpathian BA', 0.45, 'Carpathian-Balkan Bronze Age foundation')], subgroup: [p('Carpathian-Balkan BA', 0.45, 'Carpathian-Balkan BA foundation')] },
  },
  'Late Antique Anatolia': {
    iron_age: { parent: [p('Anatolian IA', 0.45, 'Iron Age Anatolian foundation')], subgroup: [p('Anatolian IA & Hellenistic', 0.45, 'Iron Age Anatolian & Hellenistic foundation')] },
    copper_bronze: { parent: [p('Anatolian & Levantine BA', 0.45, 'Bronze Age Anatolian foundation')], subgroup: [p('Anatolian & Levantine BA', 0.45, 'Bronze Age Anatolian foundation')] },
  },
  Slavic: {
    iron_age: { parent: [p('Slavic', 0.60, 'Proto-Slavic Iron Age continuity')], subgroup: [p('Early Slavic', 0.60, 'Early Slavic continuity')] },
    copper_bronze: { parent: [p('Corded Ware', 0.40, 'Eastern Corded Ware foundation')], subgroup: [p('Corded Ware (Central)', 0.35, 'Corded Ware foundation')] },
  },
  Baltic: {
    iron_age: { parent: [p('Baltic', 0.65, 'Direct Iron Age Baltic continuity')], subgroup: [p('Baltic Iron Age', 0.65, 'Baltic IA continuity')] },
    copper_bronze: { parent: [p('Baltic BA', 0.60, 'Eastern Baltic Bronze Age continuity')], subgroup: [p('Baltic Bronze Age', 0.60, 'Eastern Baltic BA continuity')] },
  },
  Hellenic: {
    iron_age: { parent: [p('Hellenic', 0.50, 'Classical Greek continuity into Late Antiquity')], subgroup: [p('Classical & Hellenistic Greek', 0.50, 'Classical Greek continuity')] },
    copper_bronze: { parent: [p('Aegean BA', 0.50, 'Mycenaean & Minoan Bronze Age foundation')], subgroup: [p('Minoan & Mycenaean BA', 0.50, 'Aegean BA foundation')] },
  },
  Iberian: {
    iron_age: { parent: [p('Iberian', 0.60, 'Direct Iron Age Iberian continuity')], subgroup: [p('Iberian', 0.55, 'Iron Age Iberian continuity')] },
    copper_bronze: { parent: [p('Iberian BA', 0.55, 'Iberian Bronze Age continuity')], subgroup: [p('Iberian Argaric BA', 0.50, 'Iberian Argaric BA continuity')] },
  },
  'North American & Arctic Ancient': {
    medieval: { parent: [p('North American & Arctic Ancient', 0.76, 'Direct Medieval North American continuity')] },
    migration: { parent: [p('North American & Arctic Ancient', 0.76, 'Direct Indigenous North American continuity across ancient epochs')] },
    iron_age: { parent: [p('North American & Arctic Ancient', 0.76, 'Direct Iron Age North American continuity')] },
    copper_bronze: { parent: [p('North American & Arctic Ancient', 0.76, 'Archaic North American continuity')] },
  },
};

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
      const selfGroup = granularity === 'subgroup' ? (ctx.subgroup || ctx.macroGroup) : ctx.macroGroup;
      if (selfGroup && availSet.has(selfGroup)) {
        const minShare = 0.55;
        return {
          lowerBounds: { [selfGroup]: minShare },
          appliedPins: [
            {
              group: selfGroup,
              minShare,
              rationale: 'Canonical modern composite self-group continuity preventing coarse centroid drift',
            },
          ],
          ruleId: `modern_composite_self:${selfGroup}`,
        };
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
    for (let i = 0; i < REGIONAL_OVERRIDE_RULES.length; i++) {
      const rule = REGIONAL_OVERRIDE_RULES[i];
      if (!rule.match(ctx)) continue;
      const epochSpec = rule.pins[sourceBasis];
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

    if (ctx.subgroup && Object.hasOwn(MODERN_SUBGROUP_PINS, ctx.subgroup)) {
      const resolved = extractActivePins(MODERN_SUBGROUP_PINS[ctx.subgroup][sourceBasis], granularity, availSet);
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
              ? 'Conservative symmetric Beringian lower bound between Paleo-Eskimo and Medieval Na-Dene/Aleut cohorts'
              : 'Direct cross-epoch North American subgroup continuity preserving Arctic, Western, and SW/NE lineages',
          },
        ],
        ruleId: `ancient_subgroup:${ctx.subgroup}`,
      };
    }
    if (key && Object.hasOwn(ANCIENT_GROUP_PINS, key)) {
      const resolved = extractActivePins(ANCIENT_GROUP_PINS[key][sourceBasis], granularity, availSet);
      if (resolved) {
        return { ...resolved, ruleId: `ancient:${key}` };
      }
    }
  }

  return { lowerBounds: {}, appliedPins: [], ruleId: null };
}

/** Return total number of codified known-group pinning rules across all layers, regions, and epochs. */
export function getKnownGroupPinRuleCount(): number {
  return (
    REGIONAL_OVERRIDE_RULES.length +
    Object.keys(MODERN_SUBGROUP_PINS).length +
    Object.keys(ANCIENT_GROUP_PINS).length
  );
}
