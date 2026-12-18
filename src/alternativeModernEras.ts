import type {
  G25Vector,
  ModernParentGroup,
  ModernPopulation,
  ModernSubgroup,
  WorldScopeId,
} from './types.js';
import { G25_DIMENSIONS } from './types.js';

/**
 * Alternative modern demographic era models for g25-ancestry-engine:
 *   1. `modern_1900`: Post-European Migration (~1900 CE census benchmark)
 *   2. `modern_2026`: Simulated 2026 Total-Resident Demographics (121 regions, 45 cosmopolitan hubs)
 *
 * Maintenance notice: Both alternative eras are permanent annual maintenance
 * points. Every blended regional centroid is computed strictly as a convex
 * linear combination of existing cited `ModernPopulation` G25 vectors and
 * Y-DNA subclade shares from `baseModern`, with zero fabricated vectors.
 */

export type AlternativeModernEraId = 'modern_1900' | 'modern_2026';
export type CompositeRegionTier = 'metro' | 'regional' | 'national';

export const MODERN_1900_DISCLAIMER =
  'Historical demographic composite (~1900 CE) reusing published G25 reference cohorts weighted by primary national census records; not newly sequenced historical DNA samples.' as const;

export const MODERN_2026_DISCLAIMER =
  'Simulated 2026 total-resident demographic composite reusing published G25 reference cohorts weighted by national censuses, multi-generational origin tables, and published irregular-resident estimates; not newly sequenced 2026 DNA samples.' as const;

export interface DemographicConstituent {
  readonly sourceId: string;
  readonly label: string;
  readonly weight: number;
  readonly macroGroup?: ModernParentGroup;
  readonly subgroup?: ModernSubgroup;
}

export interface AlternativeModernPopulation extends ModernPopulation {
  readonly alternativeEra: AlternativeModernEraId;
  readonly isDemographicComposite: boolean;
  readonly isConstituentStratum?: boolean;
  readonly parentCompositeId?: string;
  readonly stratumShare?: number;
  readonly regionTier?: CompositeRegionTier;
  readonly pluralityShare?: number;
  readonly nonPluralityShare?: number;
  readonly effectiveGroupCount?: number;
  readonly isCosmopolitanMultiOrigin?: boolean;
  readonly parentGroupShares?: Readonly<Record<string, number>>;
  readonly subgroupShares?: Readonly<Record<string, number>>;
  readonly disclaimer: string;
  readonly primarySourceName: string;
  readonly primarySourceUrl: string;
  readonly surveyYear: number;
  readonly constituents: readonly DemographicConstituent[];
}

export interface PrimaryStatisticalSource {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly surveyYear: number;
}

export interface AlternativeEraMaintenanceEntry {
  readonly regionId: string;
  readonly era: AlternativeModernEraId;
  readonly countryOrRegion: string;
  readonly worldScope: Exclude<WorldScopeId, 'global'>;
  readonly primaryStatisticalSource: string;
  readonly primarySourceUrl: string;
  readonly surveyYear: number;
  readonly reviewCadenceMonths: 12;
  readonly lastVerifiedDate: '2026-12-17';
  readonly maintenanceNotes: string;
  readonly compositeIds: readonly string[];
}

export interface BuildAlternativeModernOptions {
  /** Also append individual constituent diaspora strata alongside blended centroids. */
  readonly includeIndividualStrata?: boolean;
  /** Minimum constituent weight required to emit an individual stratum (default 0.025). */
  readonly minStratumWeight?: number;
}

/** Single-source-of-truth registry of verified primary statistical agency sources (15 historical 1900 + 47 modern 2026). */
export const PRIMARY_STATISTICAL_SOURCES = {
  us_1900: {
    id: 'us_1900',
    name: 'US Census Bureau, Twelfth Census of the United States (1900)',
    url: 'https://www.census.gov/library/publications/1901/dec/vol-01-population.html',
    surveyYear: 1900,
  },
  ca_1901: {
    id: 'ca_1901',
    name: 'Statistics Canada, Fourth Census of Canada (1901)',
    url: 'https://www12.statcan.gc.ca/census-recensement/index-eng.cfm',
    surveyYear: 1901,
  },
  mx_1900: {
    id: 'mx_1900',
    name: 'INEGI, Censo General de la Republica Mexicana (1900)',
    url: 'https://www.inegi.org.mx/programas/ccpv/1900/',
    surveyYear: 1900,
  },
  ar_1895: {
    id: 'ar_1895',
    name: 'INDEC, Segundo Censo de la Republica Argentina (1895)',
    url: 'https://www.indec.gob.ar/',
    surveyYear: 1895,
  },
  br_1890: {
    id: 'br_1890',
    name: 'IBGE, Recenseamento Geral do Brazil (1890)',
    url: 'https://biblioteca.ibge.gov.br/',
    surveyYear: 1890,
  },
  cl_1895: {
    id: 'cl_1895',
    name: 'INE Chile, Septimo Censo Jeneral de la Poblacion (1895)',
    url: 'https://www.ine.gob.cl/',
    surveyYear: 1895,
  },
  maddison_1900: {
    id: 'maddison_1900',
    name: 'Maddison Project Database (2023) & Historical Censuses (1899-1901)',
    url: 'https://www.rug.nl/ggdc/historicaldevelopment/maddison/',
    surveyYear: 1900,
  },
  au_1901: {
    id: 'au_1901',
    name: 'Australian Bureau of Statistics (ABS), 1901 Colonial Censuses',
    url: 'https://www.abs.gov.au/ausstats/abs@.nsf/mf/2105.0',
    surveyYear: 1901,
  },
  nz_1901: {
    id: 'nz_1901',
    name: 'Stats NZ, Census of the Colony of New Zealand (1901)',
    url: 'https://www.stats.govt.nz/',
    surveyYear: 1901,
  },
  za_1904: {
    id: 'za_1904',
    name: 'South Africa 1904 Colonial Censuses (Stats SA Archive)',
    url: 'https://www.statssa.gov.za/',
    surveyYear: 1904,
  },
  ru_1897: {
    id: 'ru_1897',
    name: 'First General Census of the Russian Empire (1897)',
    url: 'https://www.demoscope.ru/weekly/ssp/emp_lan_97_uezd.php',
    surveyYear: 1897,
  },
  de_1900: {
    id: 'de_1900',
    name: 'Kaiserliches Statistisches Amt, Volkszaehlung im Deutschen Reich (1 Dec 1900)',
    url: 'https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/_inhalt.html',
    surveyYear: 1900,
  },
  at_hu_1900: {
    id: 'at_hu_1900',
    name: 'k.k. Statistische Central-Commission & Magyar Kiralyi Kozponti Statisztikai Hivatal (1900 Austro-Hungarian Census)',
    url: 'https://www.statistik.at/statistiken/bevoelkerung-und-soziales/bevoelkerung/bevoelkerungsstand',
    surveyYear: 1900,
  },
  ott_1906: {
    id: 'ott_1906',
    name: 'Ottoman General Population Census (1893 / 1905-1906, Karpat 1985 / Shaw 1978 primary archival tables)',
    url: 'https://www.tuik.gov.tr/',
    surveyYear: 1906,
  },
  fi_1900: {
    id: 'fi_1900',
    name: 'Tilastokeskus, Statistical Yearbook of Finland (1900)',
    url: 'https://www.doria.fi/handle/10024/67152',
    surveyYear: 1900,
  },
  de_2026: {
    id: 'de_2026',
    name: 'Destatis Mikrozensus 2025 (Migrationshintergrund, Apr 2026), Municipal Statistical Offices & MIrreM',
    url: 'https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Migration-Integration/Publikationen/Downloads-Migration/statistischer-bericht-migrationshintergrund-erst-2010220257005.html',
    surveyYear: 2025,
  },
  uk_2025: {
    id: 'uk_2025',
    name: 'UK ONS Census 2021/2022, Oxford Migration Observatory (2025-2026) & MIrreM UK Estimates',
    url: 'https://migrationobservatory.ox.ac.uk/resources/briefings/migrants-in-the-uk-an-overview/',
    surveyYear: 2025,
  },
  fr_2025: {
    id: 'fr_2025',
    name: 'INSEE Immigres et descendants d-immigres (Jun 2026 release) & MIrreM France Estimates',
    url: 'https://www.insee.fr/fr/statistiques/4186761',
    surveyYear: 2025,
  },
  nl_2026: {
    id: 'nl_2026',
    name: 'CBS Netherlands StatLine Population by Origin (1 Jan 2026)',
    url: 'https://www.cbs.nl/nl-nl/dossier/dossier-asiel-migratie-en-integratie/hoeveel-inwoners-hebben-een-herkomst-buiten-nederland',
    surveyYear: 2026,
  },
  be_2026: {
    id: 'be_2026',
    name: 'Statbel Diversity according to Origin in Belgium (1 Jan 2026, released Jun 2026)',
    url: 'https://statbel.fgov.be/en/news/diversity-according-origin-belgium-3',
    surveyYear: 2026,
  },
  se_2025: {
    id: 'se_2025',
    name: 'Statistics Sweden (SCB) PxWeb Foreign/Swedish Background (2025, Mar 2026)',
    url: 'https://www.statistikdatabasen.scb.se/pxweb/en/ssd/START__BE__BE0101__BE0101Q/UtlSvBakgFinCKM/',
    surveyYear: 2025,
  },
  ch_2025: {
    id: 'ch_2025',
    name: 'Swiss Federal Statistical Office (BFS) SAKE Migration Status (2025, Nov 2026)',
    url: 'https://statistik.admin.ch/de/asset/36853870',
    surveyYear: 2025,
  },
  at_2026: {
    id: 'at_2026',
    name: 'Statistik Austria Migration & Integration Yearbook 2026 (2025 annual averages)',
    url: 'https://www.statistik.at/statistiken/bevoelkerung-und-soziales/bevoelkerung/migration-und-einbuergerung/migrationshintergrund',
    surveyYear: 2025,
  },
  es_2025: {
    id: 'es_2025',
    name: 'INE Spain Annual Population Census & Migration Statistics (2025, Nov 2026) & MIrreM',
    url: 'https://ine.es/dyngs/INEbase/operacion.htm?c=Estadistica_C&cid=1254736177098&menu=ultiDatos&idp=1254735573002',
    surveyYear: 2025,
  },
  it_2025: {
    id: 'it_2025',
    name: 'ISTAT Demo Resident Foreign Population (2024-2025) & MIrreM Italy Estimates',
    url: 'https://demo.istat.it/',
    surveyYear: 2025,
  },
  dk_2025: {
    id: 'dk_2025',
    name: 'Statistics Denmark (DST) Population by Origin & Descendants (Jan 2025)',
    url: 'https://www.dst.dk/en/Statistik/emner/borgere/befolkning/indvandrere-og-efterkommere',
    surveyYear: 2025,
  },
  no_2025: {
    id: 'no_2025',
    name: 'Statistics Norway (SSB) Immigrants & Norwegian-born to Immigrant Parents (2025)',
    url: 'https://www.ssb.no/en/befolkning/innvandrere/statistikk/innvandrere-og-norskfodte-med-innvandrerforeldre',
    surveyYear: 2025,
  },
  ie_2025: {
    id: 'ie_2025',
    name: 'CSO Ireland & Eurostat Foreign-Born Population (1 Jan 2025: 23.3%)',
    url: 'https://www.cso.ie/en/statistics/population/',
    surveyYear: 2025,
  },
  pt_2025: {
    id: 'pt_2025',
    name: 'INE Portugal & AIMA Relatorio de Migracoes e Asilo (2024-2025)',
    url: 'https://www.ine.pt/',
    surveyYear: 2025,
  },
  pl_2025: {
    id: 'pl_2025',
    name: 'Statistics Poland (GUS), ZUS & UdSC Foreign Resident Estimates (end-2025/H1 2026)',
    url: 'https://stat.gov.pl/en/',
    surveyYear: 2025,
  },
  cz_2025: {
    id: 'cz_2025',
    name: 'Czech Statistical Office (CZSO) Foreigners in the Czech Republic (2025)',
    url: 'https://csu.gov.cz/foreigners',
    surveyYear: 2025,
  },
  gr_2025: {
    id: 'gr_2025',
    name: 'Hellenic Statistical Authority (ELSTAT) & MIrreM Irregular Estimates (2024-2025)',
    url: 'https://www.statistics.gr/en/home/',
    surveyYear: 2025,
  },
  ru_2026: {
    id: 'ru_2026',
    name: 'Rosstat & Russian MVD Foreign Worker and CIS Migration Statistics (2025-2026)',
    url: 'https://rosstat.gov.ru/',
    surveyYear: 2026,
  },
  us_2025: {
    id: 'us_2025',
    name: 'US Census Bureau Vintage 2025 (Jun 2026), Pew Research (Aug 2025) & CMS (2026)',
    url: 'https://www.census.gov/newsroom/press-kits/2026/vintage-2025-pop-estimates.html',
    surveyYear: 2025,
  },
  ca_2025: {
    id: 'ca_2025',
    name: 'Statistics Canada 2021 Census & Quarterly Non-Permanent Resident Estimates (2025-2026)',
    url: 'https://www150.statcan.gc.ca/n1/en/catalogue/71-607-X2025009',
    surveyYear: 2025,
  },
  mx_2025: {
    id: 'mx_2025',
    name: 'INEGI Mexico Censo 2020 & ENADID Demographic Updates (2023-2025)',
    url: 'https://www.inegi.org.mx/temas/estructura/',
    surveyYear: 2025,
  },
  latam_r4v_2026: {
    id: 'latam_r4v_2026',
    name: 'R4V Platform (H1 2026: 8.5M+ Venezuelan Diaspora), DANE, INEI, INE Chile, INEC & IOM',
    url: 'https://www.r4v.info/en/refugeeandmigrants',
    surveyYear: 2026,
  },
  br_2025: {
    id: 'br_2025',
    name: 'IBGE Brazil Censo 2022, PNAD Continua (2024-2025) & R4V Brazil',
    url: 'https://educa.ibge.gov.br/jovens/conheca-o-brasil/populacao/18319-cor-ou-raca.html',
    surveyYear: 2025,
  },
  ar_2022: {
    id: 'ar_2022',
    name: 'INDEC Argentina Censo Nacional 2022 & INE Uruguay',
    url: 'https://www.indec.gob.ar/',
    surveyYear: 2022,
  },
  uae_2024: {
    id: 'uae_2024',
    name: 'UAE FCSC (end-2024: 11.29M) & GLMM Gulf Labour Markets Estimates',
    url: 'https://fcsc.gov.ae/',
    surveyYear: 2024,
  },
  qa_2025: {
    id: 'qa_2025',
    name: 'Qatar National Planning Council (NPC, Dec 2025: 3.21M) & GLMM',
    url: 'https://www.npc.qa/',
    surveyYear: 2025,
  },
  kw_2025: {
    id: 'kw_2025',
    name: 'Kuwait PACI Civil-ID Registry (Jun 2025: 5.10M, 69.6% non-Kuwaiti)',
    url: 'https://stat.paci.gov.kw/',
    surveyYear: 2025,
  },
  bh_2024: {
    id: 'bh_2024',
    name: 'Bahrain iGA & GLMM GCC National Statistics (mid-2024: 53.4% non-Bahraini)',
    url: 'https://gulfmigration.grc.net/gcc-total-population-and-percentage-of-nationals-and-non-nationals-in-gcc-countries-national-statistics-mid-2024/',
    surveyYear: 2024,
  },
  om_2025: {
    id: 'om_2025',
    name: 'Oman NCSI Population Statistics (Dec 2025: 5.36M, 43.3% expats)',
    url: 'https://www.ncsi.gov.om/',
    surveyYear: 2025,
  },
  sa_2024: {
    id: 'sa_2024',
    name: 'Saudi GASTAT Population Estimates (mid-2024: 35.30M, 44.4% non-Saudi)',
    url: 'https://www.stats.gov.sa/en',
    surveyYear: 2024,
  },
  il_ps_2025: {
    id: 'il_ps_2025',
    name: 'Israel CBS (Rosh Hashanah 2025) & PCBS Palestine Population Estimates (2025)',
    url: 'https://www.cbs.gov.il/he/mediarelease/DocLib/2025/304/11_25_304e.pdf',
    surveyYear: 2025,
  },
  levant_2025: {
    id: 'levant_2025',
    name: 'Jordan DOS, Lebanon CAS, UNRWA & UNHCR Regional Refugee Statistics (end-2025)',
    url: 'https://data.unhcr.org/en/situations/syria',
    surveyYear: 2025,
  },
  tr_2025: {
    id: 'tr_2025',
    name: 'TurkStat (TUIK) & Turkish PMM / UNHCR Migrant Statistics (end-2025: 3.6M+ foreigners)',
    url: 'https://en.goc.gov.tr/',
    surveyYear: 2025,
  },
  eg_maghreb_2026: {
    id: 'eg_maghreb_2026',
    name: 'Egypt CAPMAS, UNHCR Egypt (Mar 2026: 1.1M+ registered refugees) & IOM North Africa',
    url: 'https://data.unhcr.org/en/country/egy',
    surveyYear: 2026,
  },
  au_2025: {
    id: 'au_2025',
    name: 'ABS Australia Population by Country of Birth (Jun 2025, Apr 2026 release: 32.0% overseas-born)',
    url: 'https://www.abs.gov.au/statistics/people/population/australias-population-country-birth/latest-release',
    surveyYear: 2025,
  },
  nz_2023: {
    id: 'nz_2023',
    name: 'Stats NZ 2023 Census National & Regional Ethnic Groups',
    url: 'https://www.stats.govt.nz/infographics/2023-census-national-and-regional-data/',
    surveyYear: 2023,
  },
  sg_2026: {
    id: 'sg_2026',
    name: 'Singapore NPTD & SingStat Population in Brief 2026 (Jun 2026: 6.21M total, 1.98M non-residents)',
    url: 'https://www.population.gov.sg/our-population/population-trends/overall-population/',
    surveyYear: 2026,
  },
  my_bn_2025: {
    id: 'my_bn_2025',
    name: 'DOSM Malaysia, IOM Malaysia Migrant Estimates & Brunei DEPS (2024-2025)',
    url: 'https://www.dosm.gov.my/',
    surveyYear: 2025,
  },
  th_2024: {
    id: 'th_2024',
    name: 'IOM Thailand Migration Report 2024-2025 & Thailand NSO (4-5M total migrants)',
    url: 'https://reliefweb.int/report/thailand/thailand-migration-report-2024',
    surveyYear: 2024,
  },
  jp_2026: {
    id: 'jp_2026',
    name: 'Immigration Services Agency of Japan (ISA, mid-2026: 4.28M foreign residents)',
    url: 'https://www.moj.go.jp/isa/publications/publications/statistics.html',
    surveyYear: 2026,
  },
  kr_2025: {
    id: 'kr_2025',
    name: 'South Korea Ministry of Justice (MOJ) & KOSTAT (Oct-Dec 2025: 2.78M-2.84M foreign residents)',
    url: 'https://www.immigration.go.kr/immigration_eng/index.do',
    surveyYear: 2025,
  },
  hk_tw_2025: {
    id: 'hk_tw_2025',
    name: 'Hong Kong C&SD & Taiwan National Immigration Agency / MOI (2025)',
    url: 'https://www.censtatd.gov.hk/en/',
    surveyYear: 2025,
  },
  cn_2025: {
    id: 'cn_2025',
    name: 'National Bureau of Statistics of China (Seventh Census 2020 & 2025 Updates)',
    url: 'https://www.stats.gov.cn/english/',
    surveyYear: 2025,
  },
  in_2025: {
    id: 'in_2025',
    name: 'Office of the Registrar General & Census Commissioner of India & UN DESA Migrant Stock',
    url: 'https://censusindia.gov.in/',
    surveyYear: 2025,
  },
  ca_asia_2025: {
    id: 'ca_asia_2025',
    name: 'Bureau of National Statistics of Kazakhstan (2025) & Statistics Agency of Uzbekistan',
    url: 'https://stat.gov.kz/en/',
    surveyYear: 2025,
  },
  za_2026: {
    id: 'za_2026',
    name: 'Stats SA Mid-Year 2026 (63.52M), Census 2022, IES 2022/23 (3M+ migrants) & UNHCR',
    url: 'https://www.statssa.gov.za/',
    surveyYear: 2026,
  },
  africa_2025: {
    id: 'africa_2025',
    name: 'Ivory Coast ANStat RGPH 2021 (22% foreign nationals), Gabon DGS, Botswana, Mauritius & UNHCR (2025)',
    url: 'https://www.unhcr.org/refugee-statistics/',
    surveyYear: 2025,
  },
} as const satisfies Readonly<Record<string, PrimaryStatisticalSource>>;

type SourceKey = keyof typeof PRIMARY_STATISTICAL_SOURCES;
type ConstituentTuple = readonly [sourceId: string, label: string, weight: number];

interface CompactRegionSpec {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly country: string;
  readonly macroGroup: ModernParentGroup;
  readonly subgroup: ModernSubgroup;
  readonly worldScope: Exclude<WorldScopeId, 'global'>;
  readonly lat: number;
  readonly lon: number;
  readonly sourceKey: SourceKey;
  readonly regionTier?: CompositeRegionTier;
  readonly replacesBaseIds?: readonly string[];
  readonly constituents: readonly ConstituentTuple[];
}

type Compact2026Tuple = readonly [
  id: string,
  display: string,
  country: string,
  worldScope: Exclude<WorldScopeId, 'global'>,
  lat: number,
  lon: number,
  sourceKey: SourceKey,
  tier: CompositeRegionTier,
  replacesBaseIds: readonly string[] | null,
  constituents: readonly ConstituentTuple[],
];

const MODERN_1900_SPECS: readonly CompactRegionSpec[] = [
  // United States (1900 US Census, 6 regions)
  {
    id: 'm1900_us_new_england', rawKey: 'US_New_England_1900_Composite',
    display: 'United States (New England, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 42.36, lon: -71.06, sourceKey: 'us_1900',
    constituents: [
      ['mod_english', 'British / English American', 0.44], ['mod_irish', 'Irish American', 0.24],
      ['mod_fr_norm', 'French-Canadian American', 0.14], ['mod_scottish', 'Scottish American', 0.07],
      ['mod_it_cam', 'Italian American', 0.06], ['mod_polish', 'Polish & East European', 0.05],
    ],
  },
  {
    id: 'm1900_us_mid_atlantic', rawKey: 'US_Mid_Atlantic_1900_Composite',
    display: 'United States (Mid-Atlantic, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 40.71, lon: -74.01, sourceKey: 'us_1900',
    constituents: [
      ['mod_english', 'English & Welsh American', 0.30], ['mod_german', 'German American', 0.24],
      ['mod_irish', 'Irish American', 0.18], ['mod_it_cam', 'Italian American', 0.09],
      ['mod_polish', 'Polish & Slavic American', 0.08], ['mod_ashkenazi_poland', 'Ashkenazi Jewish American', 0.07],
      ['mod_yoruba', 'African American (West African component)', 0.04],
    ],
  },
  {
    id: 'm1900_us_midwest', rawKey: 'US_Midwest_Minnesota_1900_Composite',
    display: 'United States (Midwest & Minnesota, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'americas',
    lat: 44.95, lon: -93.09, sourceKey: 'us_1900',
    constituents: [
      ['mod_german', 'German American', 0.36], ['mod_english', 'British American', 0.20],
      ['mod_swedish', 'Swedish American', 0.11], ['mod_norwegian', 'Norwegian American', 0.10],
      ['mod_irish', 'Irish American', 0.10], ['mod_polish', 'Polish & Bohemian American', 0.08],
      ['mod_danish', 'Danish American', 0.03], ['mod_athabaskan', 'Indigenous North American', 0.02],
    ],
  },
  {
    id: 'm1900_us_south', rawKey: 'US_South_1900_Composite',
    display: 'United States (South, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 33.75, lon: -84.39, sourceKey: 'us_1900',
    constituents: [
      ['mod_english', 'English American', 0.41], ['mod_yoruba', 'African American (Niger-Congo)', 0.22],
      ['mod_scottish', 'Scottish & Scots-Irish American', 0.17], ['mod_irish', 'Irish American', 0.08],
      ['mod_mandinka', 'African American (Senegambian)', 0.06], ['mod_german', 'German American', 0.06],
    ],
  },
  {
    id: 'm1900_us_southwest', rawKey: 'US_Southwest_Texas_1900_Composite',
    display: 'United States (Southwest & Texas, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 31.05, lon: -99.3, sourceKey: 'us_1900',
    constituents: [
      ['mod_english', 'Anglo-American', 0.37], ['mod_scottish', 'Scots-Irish American', 0.15],
      ['mod_german', 'Texas German & Czech', 0.12], ['mod_spanish', 'Hispanic (Iberian component)', 0.13],
      ['mod_zapotec', 'Hispanic & Indigenous (Mesoamerican)', 0.11], ['mod_yoruba', 'African American', 0.09],
      ['mod_athabaskan', 'Indigenous Southwest', 0.03],
    ],
  },
  {
    id: 'm1900_us_west', rawKey: 'US_West_Coast_1900_Composite',
    display: 'United States (West Coast & California, 1900)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 37.77, lon: -122.42, sourceKey: 'us_1900',
    constituents: [
      ['mod_english', 'British American', 0.37], ['mod_german', 'German American', 0.19],
      ['mod_irish', 'Irish American', 0.15], ['mod_it_pie', 'Italian & Portuguese American', 0.08],
      ['mod_spanish', 'Californio / Hispanic (Iberian)', 0.06], ['mod_zapotec', 'Hispanic (Mesoamerican)', 0.05],
      ['mod_han_south', 'Chinese American (Cantonese)', 0.05], ['mod_japanese', 'Japanese American', 0.03],
      ['mod_athabaskan', 'Indigenous Pacific', 0.02],
    ],
  },

  // Canada (1901 Census of Canada, 3 regions)
  {
    id: 'm1900_ca_quebec', rawKey: 'Canada_Quebec_1901_Composite',
    display: 'Canada (Quebec, 1901)', country: 'Canada',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'americas',
    lat: 46.81, lon: -71.21, sourceKey: 'ca_1901',
    constituents: [
      ['mod_fr_norm', 'French-Canadian (Normandy / Poitou)', 0.56], ['mod_fr_idf', 'French-Canadian (North)', 0.24],
      ['mod_irish', 'Irish Canadian', 0.09], ['mod_english', 'English Canadian', 0.06],
      ['mod_scottish', 'Scottish Canadian', 0.03], ['mod_athabaskan', 'Indigenous First Nations', 0.02],
    ],
  },
  {
    id: 'm1900_ca_ontario_maritimes', rawKey: 'Canada_Ontario_Maritimes_1901_Composite',
    display: 'Canada (Ontario & Maritimes, 1901)', country: 'Canada',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 43.65, lon: -79.38, sourceKey: 'ca_1901',
    constituents: [
      ['mod_english', 'English Canadian', 0.34], ['mod_irish', 'Irish Canadian', 0.24],
      ['mod_scottish', 'Scottish Canadian', 0.20], ['mod_german', 'German & Dutch Canadian', 0.10],
      ['mod_fr_norm', 'Acadian & French Canadian', 0.09], ['mod_athabaskan', 'Indigenous First Nations', 0.03],
    ],
  },
  {
    id: 'm1900_ca_prairies', rawKey: 'Canada_Prairies_1901_Composite',
    display: 'Canada (Prairies & West, 1901)', country: 'Canada',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 51.05, lon: -104.6, sourceKey: 'ca_1901',
    constituents: [
      ['mod_english', 'English Canadian', 0.24], ['mod_athabaskan', 'Indigenous First Nations & Metis', 0.22],
      ['mod_scottish', 'Scottish & Irish Canadian', 0.21], ['mod_ukrainian', 'Ukrainian & Galician Settlers', 0.14],
      ['mod_german', 'German & Mennonite Settlers', 0.08], ['mod_fr_norm', 'French & Metis', 0.07],
      ['mod_swedish', 'Scandinavian Settlers', 0.04],
    ],
  },

  // Latin America & Caribbean (8 regions)
  {
    id: 'm1900_mx_central', rawKey: 'Mexico_1900_Composite',
    display: 'Mexico (Mestizo & Indigenous, 1900)', country: 'Mexico',
    macroGroup: 'Mesoamerican', subgroup: 'Mesoamerican & Caribbean', worldScope: 'americas',
    lat: 19.43, lon: -99.13, sourceKey: 'mx_1900',
    constituents: [
      ['mod_zapotec', 'Indigenous Mesoamerican (Central/South)', 0.40], ['mod_spanish', 'Iberian / Castilian', 0.30],
      ['mod_maya', 'Indigenous Maya', 0.15], ['mod_es_and', 'Iberian / Andalusian', 0.12],
      ['mod_yoruba', 'Afro-Mexican', 0.03],
    ],
  },
  {
    id: 'm1900_ar_plata', rawKey: 'Argentina_Uruguay_1895_Composite',
    display: 'Argentina & Uruguay (Rio de la Plata, 1895)', country: 'Argentina / Uruguay',
    macroGroup: 'Romance', subgroup: 'Italo-Romance & Sardinian', worldScope: 'americas',
    lat: -34.6, lon: -58.38, sourceKey: 'ar_1895',
    constituents: [
      ['mod_it_pie', 'Northern Italian Settlers', 0.22], ['mod_spanish', 'Spanish Settlers', 0.22],
      ['mod_it_cam', 'Southern Italian Settlers', 0.16], ['mod_es_gal', 'Galician & Basque Settlers', 0.14],
      ['mod_quechua', 'Indigenous Andean / Northwest', 0.14], ['mod_karitiana', 'Indigenous Guarani / South', 0.08],
      ['mod_fr_idf', 'French & German Settlers', 0.04],
    ],
  },
  {
    id: 'm1900_br_southeast', rawKey: 'Brazil_Southeast_1890_Composite',
    display: 'Brazil (Southeast & South, 1890-1900)', country: 'Brazil',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: -23.55, lon: -46.63, sourceKey: 'br_1890',
    constituents: [
      ['mod_portuguese', 'Portuguese Brazilian', 0.42], ['mod_yoruba', 'Afro-Brazilian (West African)', 0.20],
      ['mod_it_ven', 'Italian Brazilian', 0.16], ['mod_karitiana', 'Indigenous Brazilian', 0.11],
      ['mod_mandinka', 'Afro-Brazilian (Senegambian/Central)', 0.08], ['mod_german', 'German Brazilian', 0.03],
    ],
  },
  {
    id: 'm1900_br_northeast', rawKey: 'Brazil_Northeast_1890_Composite',
    display: 'Brazil (Northeast / Bahia, 1890-1900)', country: 'Brazil',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: -12.97, lon: -38.51, sourceKey: 'br_1890',
    constituents: [
      ['mod_portuguese', 'Portuguese Brazilian', 0.40], ['mod_yoruba', 'Afro-Brazilian (West African)', 0.30],
      ['mod_karitiana', 'Indigenous Brazilian', 0.18], ['mod_luhya', 'Afro-Brazilian (Bantu component)', 0.12],
    ],
  },
  {
    id: 'm1900_cl_central', rawKey: 'Chile_1895_Composite',
    display: 'Chile (Central Valley, 1895)', country: 'Chile',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: -33.45, lon: -70.66, sourceKey: 'cl_1895',
    constituents: [
      ['mod_spanish', 'Spanish Chilean', 0.40], ['mod_quechua', 'Indigenous Andean / Mapuche proxy', 0.28],
      ['mod_karitiana', 'Indigenous Southern Cone', 0.14], ['mod_basque', 'Basque Chilean', 0.14],
      ['mod_german', 'German & British Chilean', 0.04],
    ],
  },
  {
    id: 'm1900_co_ve', rawKey: 'Colombia_Venezuela_1900_Composite',
    display: 'Colombia & Venezuela (1900)', country: 'Colombia / Venezuela',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: 4.71, lon: -74.07, sourceKey: 'maddison_1900',
    constituents: [
      ['mod_spanish', 'Iberian', 0.48], ['mod_quechua', 'Indigenous Northern Andean', 0.22],
      ['mod_yoruba', 'Afro-Colombian / Afro-Venezuelan', 0.18], ['mod_karitiana', 'Indigenous Lowland', 0.12],
    ],
  },
  {
    id: 'm1900_pe_bo', rawKey: 'Peru_Bolivia_1900_Composite',
    display: 'Peru & Bolivia (Central Andes, 1900)', country: 'Peru / Bolivia',
    macroGroup: 'Andean & South American', subgroup: 'Andean', worldScope: 'americas',
    lat: -12.05, lon: -77.04, sourceKey: 'maddison_1900',
    constituents: [
      ['mod_quechua', 'Indigenous Andean (Quechua / Aymara)', 0.74], ['mod_spanish', 'Iberian Andean', 0.23],
      ['mod_yoruba', 'Afro-Peruvian', 0.03],
    ],
  },
  {
    id: 'm1900_caribbean', rawKey: 'Caribbean_1900_Composite',
    display: 'Caribbean (Greater Antilles & West Indies, 1900)', country: 'Caribbean',
    macroGroup: 'West African', subgroup: 'West African (Niger-Congo)', worldScope: 'americas',
    lat: 18.5, lon: -72.3, sourceKey: 'maddison_1900',
    constituents: [
      ['mod_yoruba', 'Afro-Caribbean (West African)', 0.42], ['mod_spanish', 'Spanish Caribbean', 0.27],
      ['mod_mandinka', 'Afro-Caribbean (Senegambian)', 0.14], ['mod_english', 'British & French Caribbean', 0.10],
      ['mod_karitiana', 'Indigenous Taino / Carib', 0.05], ['mod_bengali', 'Indo-Caribbean', 0.02],
    ],
  },

  // Oceania (Australia 1901 & New Zealand 1901, 3 regions)
  {
    id: 'm1900_au_southeast', rawKey: 'Australia_Southeast_1901_Composite',
    display: 'Australia (Southeast & East, 1901)', country: 'Australia',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -33.87, lon: 151.21, sourceKey: 'au_1901',
    constituents: [
      ['mod_english', 'English Australian', 0.52], ['mod_irish', 'Irish Australian', 0.22],
      ['mod_scottish', 'Scottish Australian', 0.15], ['mod_papuan', 'Aboriginal Australian (Sahul proxy)', 0.05],
      ['mod_german', 'German Australian', 0.04], ['mod_han_south', 'Chinese Australian', 0.02],
    ],
  },
  {
    id: 'm1900_au_west_north', rawKey: 'Australia_West_North_1901_Composite',
    display: 'Australia (West & North, 1901)', country: 'Australia',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -26.5, lon: 121.0, sourceKey: 'au_1901',
    constituents: [
      ['mod_english', 'English Australian', 0.44], ['mod_papuan', 'Aboriginal Australian (Sahul proxy)', 0.21],
      ['mod_irish', 'Irish Australian', 0.19], ['mod_scottish', 'Scottish Australian', 0.13],
      ['mod_han_south', 'Chinese & SE Asian Australian', 0.03],
    ],
  },
  {
    id: 'm1900_nz', rawKey: 'New_Zealand_1901_Composite',
    display: 'New Zealand (1901)', country: 'New Zealand',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -41.29, lon: 174.78, sourceKey: 'nz_1901',
    constituents: [
      ['mod_english', 'English New Zealander', 0.51], ['mod_scottish', 'Scottish New Zealander', 0.23],
      ['mod_irish', 'Irish New Zealander', 0.18], ['mod_samoan', 'Maori (Polynesian core proxy)', 0.06],
      ['mod_danish', 'German & Scandinavian Settlers', 0.02],
    ],
  },

  // South Africa (1904 Census, 2 regions)
  {
    id: 'm1900_za_cape', rawKey: 'South_Africa_Cape_1904_Composite',
    display: 'South Africa (Cape Colony, 1904)', country: 'South Africa',
    macroGroup: 'Central & Southern Bantu', subgroup: 'Southern Bantu', worldScope: 'sub_saharan_africa',
    lat: -33.92, lon: 18.42, sourceKey: 'za_1904',
    constituents: [
      ['mod_xhosa', 'Southern Bantu (Xhosa / Nguni)', 0.55], ['mod_san', 'Khoisan & Cape Coloured Indigenous', 0.13],
      ['mod_english', 'British South African', 0.11], ['mod_dutch', 'Afrikaner (Dutch component)', 0.10],
      ['mod_german', 'Afrikaner (German / Huguenot)', 0.05], ['mod_javanese', 'Cape Malay / SE Asian', 0.04],
      ['mod_tamil', 'Indian South African', 0.02],
    ],
  },
  {
    id: 'm1900_za_transvaal_natal', rawKey: 'South_Africa_Transvaal_Natal_1904_Composite',
    display: 'South Africa (Transvaal & Natal, 1904)', country: 'South Africa',
    macroGroup: 'Central & Southern Bantu', subgroup: 'Southern Bantu', worldScope: 'sub_saharan_africa',
    lat: -26.2, lon: 28.05, sourceKey: 'za_1904',
    constituents: [
      ['mod_xhosa', 'Southern Bantu (Nguni / Sotho-Tswana)', 0.74], ['mod_dutch', 'Afrikaner (Dutch / German)', 0.10],
      ['mod_english', 'British South African', 0.09], ['mod_tamil', 'Indian South African (Natal)', 0.05],
      ['mod_gujarati', 'Gujarati South African', 0.02],
    ],
  },

  // Russian Siberia & Far East (1897 Russian Empire Census, 2 regions)
  {
    id: 'm1900_ru_siberia', rawKey: 'Russia_Siberia_1897_Composite',
    display: 'Russia (Western & Central Siberia, 1897)', country: 'Russia',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'east_asia',
    lat: 55.0, lon: 82.9, sourceKey: 'ru_1897',
    constituents: [
      ['mod_russian', 'Russian Settlers', 0.50], ['mod_ru_vol', 'Northern Russian Settlers', 0.16],
      ['mod_ukrainian', 'Ukrainian Settlers', 0.10], ['mod_tatar', 'Siberian Tatar & Turkic', 0.10],
      ['mod_mongol', 'Buryat & Indigenous Siberian', 0.08], ['mod_kazakh', 'Steppe Kazakh / Altai', 0.06],
    ],
  },
  {
    id: 'm1900_ru_far_east', rawKey: 'Russia_Far_East_1897_Composite',
    display: 'Russia (Far East / Amur-Primorye, 1897)', country: 'Russia',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'east_asia',
    lat: 48.48, lon: 135.07, sourceKey: 'ru_1897',
    constituents: [
      ['mod_russian', 'Russian Settlers', 0.48], ['mod_ukrainian', 'Ukrainian Settlers', 0.22],
      ['mod_mongol', 'Tungusic & Indigenous Far East', 0.14], ['mod_han', 'Manchurian / Northern Chinese', 0.10],
      ['mod_korean', 'Korean Settlers (Koryo-saram)', 0.06],
    ],
  },

  // Europe (Pre-1914 / Pre-1945 Historical Census Benchmarks, 1897-1906, 23 regions)
  {
    id: 'm1900_eu_east_prussia', rawKey: 'East_Prussia_1900_Composite',
    display: 'East Prussia (Konigsberg & Allenstein, 1900)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'East-Contact Germanic (Elbe-Oder)', worldScope: 'europe',
    lat: 54.71, lon: 20.51, sourceKey: 'de_1900',
    constituents: [
      ['mod_de_mv', 'East Prussian German (Baltic Coast)', 0.44],
      ['mod_de_bb', 'East Prussian German (Brandenburg-Prussian)', 0.35],
      ['mod_pl_pom', 'Masurian & Polish Minority', 0.14],
      ['mod_lithuanian', 'Prussian Lithuanian (Memelland)', 0.05],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.02],
    ],
  },
  {
    id: 'm1900_eu_pomerania', rawKey: 'Pomerania_1900_Composite',
    display: 'Farther Pomerania (Stettin & Kolberg, 1900)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'East-Contact Germanic (Elbe-Oder)', worldScope: 'europe',
    lat: 53.95, lon: 15.80, sourceKey: 'de_1900', replacesBaseIds: ['mod_pl_pom'],
    constituents: [
      ['mod_de_mv', 'Pomeranian German (Northern)', 0.56],
      ['mod_de_bb', 'Pomeranian German (Brandenburg)', 0.36],
      ['mod_pl_pom', 'Kashubian & Polish Minority', 0.06],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.02],
    ],
  },
  {
    id: 'm1900_eu_silesia', rawKey: 'Silesia_1900_Composite',
    display: 'Lower & Upper Silesia (Breslau & Oppeln, 1900)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'East-Contact Germanic (Elbe-Oder)', worldScope: 'europe',
    lat: 51.11, lon: 17.03, sourceKey: 'de_1900',
    constituents: [
      ['mod_de_sn', 'Silesian German (Lower & Central)', 0.44],
      ['mod_de_bb', 'Silesian German (Northern)', 0.28],
      ['mod_polish', 'Upper Silesian Polish', 0.24],
      ['mod_cz_mor', 'Moravian & Czech Minority', 0.02],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.02],
    ],
  },
  {
    id: 'm1900_eu_west_prussia_danzig', rawKey: 'West_Prussia_Danzig_1900_Composite',
    display: 'West Prussia & Danzig (1900)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'East-Contact Germanic (Elbe-Oder)', worldScope: 'europe',
    lat: 54.35, lon: 18.65, sourceKey: 'de_1900',
    constituents: [
      ['mod_de_mv', 'West Prussian & Danzig German (Coastal)', 0.36],
      ['mod_de_bb', 'West Prussian German (Vistula)', 0.28],
      ['mod_pl_pom', 'Kashubian & Polish', 0.34],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.02],
    ],
  },
  {
    id: 'm1900_eu_posen', rawKey: 'Province_of_Posen_1900_Composite',
    display: 'Province of Posen (Poznan, 1900)', country: 'Germany',
    macroGroup: 'Slavic', subgroup: 'West Slavic', worldScope: 'europe',
    lat: 52.41, lon: 16.93, sourceKey: 'de_1900', replacesBaseIds: ['mod_pl_wlk'],
    constituents: [
      ['mod_pl_wlk', 'Greater Poland Polish Majority', 0.61],
      ['mod_de_bb', 'Posen German Settler & Urban', 0.36],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.03],
    ],
  },
  {
    id: 'm1900_eu_alsace_lorraine', rawKey: 'Alsace_Lorraine_1900_Composite',
    display: 'Alsace-Lorraine (Reichsland, 1900)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 48.58, lon: 7.75, sourceKey: 'de_1900',
    constituents: [
      ['mod_de_bw', 'Alsatian Alemannic German', 0.50],
      ['mod_de_rp', 'Rhenish & Palatine German', 0.32],
      ['mod_fr_ge', 'French Lorrain & Vosges', 0.16],
      ['mod_ashkenazi_poland', 'Alsatian Ashkenazi Jewish', 0.02],
    ],
  },
  {
    id: 'm1900_eu_sudetenland', rawKey: 'Sudetenland_Bohemia_1900_Composite',
    display: 'Sudetenland (Northern & Western Bohemia, 1900)', country: 'Austria-Hungary',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 50.45, lon: 13.75, sourceKey: 'at_hu_1900',
    constituents: [
      ['mod_de_by', 'Sudeten German (Bavarian-Bohemian)', 0.44],
      ['mod_de_sn', 'Sudeten German (Erzgebirge & Silesian)', 0.24],
      ['mod_austrian', 'Sudeten German (Southern Moravian)', 0.14],
      ['mod_czech', 'Bohemian Czech Minority', 0.16],
      ['mod_ashkenazi_poland', 'Bohemian Ashkenazi Jewish', 0.02],
    ],
  },
  {
    id: 'm1900_eu_galicia_lviv', rawKey: 'Eastern_Galicia_Lviv_1900_Composite',
    display: 'Eastern Galicia (Lviv / Lemberg, 1900)', country: 'Austria-Hungary',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'europe',
    lat: 49.84, lon: 24.03, sourceKey: 'at_hu_1900', replacesBaseIds: ['mod_ua_lviv'],
    constituents: [
      ['mod_ua_lviv', 'Ruthenian / Ukrainian Majority', 0.58],
      ['mod_pl_mlp', 'Galician Polish', 0.26],
      ['mod_ashkenazi_poland', 'Galician Ashkenazi Jewish', 0.13],
      ['mod_austrian', 'Galician German & Austrian', 0.03],
    ],
  },
  {
    id: 'm1900_eu_congress_poland', rawKey: 'Congress_Poland_1897_Composite',
    display: 'Congress Poland (Warsaw & Lodz, 1897)', country: 'Russian Empire',
    macroGroup: 'Slavic', subgroup: 'West Slavic', worldScope: 'europe',
    lat: 52.23, lon: 21.01, sourceKey: 'ru_1897', replacesBaseIds: ['mod_polish', 'mod_ashkenazi_poland'],
    constituents: [
      ['mod_polish', 'Polish Majority', 0.72],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish (14%)', 0.14],
      ['mod_de_bb', 'Lodz & Vistula German', 0.07],
      ['mod_russian', 'Russian Administrative & Garrison', 0.04],
      ['mod_ukrainian', 'Eastern Borderlands Ukrainian', 0.03],
    ],
  },
  {
    id: 'm1900_eu_vilnius_kresy', rawKey: 'Vilnius_Kresy_1897_Composite',
    display: 'Vilnius (Wilno) & Kresy (1897)', country: 'Russian Empire',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'europe',
    lat: 54.69, lon: 25.28, sourceKey: 'ru_1897',
    constituents: [
      ['mod_pl_pdl', 'Kresy Polish', 0.30],
      ['mod_belarusian', 'Belarusian', 0.28],
      ['mod_ashkenazi_poland', 'Litvak Ashkenazi Jewish', 0.22],
      ['mod_lithuanian', 'Lithuanian', 0.16],
      ['mod_russian', 'Russian Minority', 0.04],
    ],
  },
  {
    id: 'm1900_eu_odessa_pale', rawKey: 'Odessa_Pale_Bessarabia_1897_Composite',
    display: 'Pale of Settlement (Odessa & Bessarabia, 1897)', country: 'Russian Empire',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'europe',
    lat: 46.48, lon: 30.73, sourceKey: 'ru_1897',
    constituents: [
      ['mod_ukrainian', 'Ukrainian', 0.38],
      ['mod_ru_vor', 'Russian', 0.22],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish (Pale of Settlement)', 0.18],
      ['mod_ro_mol', 'Bessarabian Moldovan / Romanian', 0.15],
      ['mod_de_bw', 'Black Sea German Colonists', 0.07],
    ],
  },
  {
    id: 'm1900_eu_baltic_provinces', rawKey: 'Baltic_Provinces_1897_Composite',
    display: 'Baltic Provinces (Riga & Reval, 1897)', country: 'Russian Empire',
    macroGroup: 'Baltic', subgroup: 'Baltic (Lithuanian & Latvian)', worldScope: 'europe',
    lat: 56.95, lon: 24.11, sourceKey: 'ru_1897',
    constituents: [
      ['mod_latvian', 'Latvian (Livonia & Courland)', 0.48],
      ['mod_estonian', 'Estonian (Estland & North Livonia)', 0.26],
      ['mod_de_sh', 'Baltic German', 0.12],
      ['mod_ru_psk', 'Russian', 0.08],
      ['mod_ashkenazi_poland', 'Baltic Ashkenazi Jewish', 0.06],
    ],
  },
  {
    id: 'm1900_eu_volga_germans', rawKey: 'Volga_Germans_Saratov_1897_Composite',
    display: 'Volga German Region (Saratov & Engels, 1897)', country: 'Russian Empire',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 51.48, lon: 46.12, sourceKey: 'ru_1897',
    constituents: [
      ['mod_de_he', 'Volga German (Hessian Founder Core)', 0.42],
      ['mod_de_rp', 'Volga German (Palatine / Rhineland Core)', 0.22],
      ['mod_ru_vor', 'Volga Russian', 0.26],
      ['mod_ua_khar', 'Volga Ukrainian', 0.10],
    ],
  },
  {
    id: 'm1900_eu_crimea', rawKey: 'Crimea_1897_Composite',
    display: 'Crimea (Taurida Peninsula, 1897)', country: 'Russian Empire',
    macroGroup: 'Slavic', subgroup: 'East Slavic', worldScope: 'europe',
    lat: 44.95, lon: 34.10, sourceKey: 'ru_1897',
    constituents: [
      ['mod_tatar', 'Crimean Tatar (36%)', 0.36],
      ['mod_ru_krd', 'Russian (33%)', 0.33],
      ['mod_ukrainian', 'Ukrainian (12%)', 0.12],
      ['mod_de_bw', 'Crimean Black Sea German', 0.08],
      ['mod_gr_cmac', 'Crimean Greek', 0.06],
      ['mod_ashkenazi_poland', 'Crimean Jewish & Karaite', 0.05],
    ],
  },
  {
    id: 'm1900_eu_karelia_viipuri', rawKey: 'Finnish_Karelia_Viipuri_1900_Composite',
    display: 'Finnish Karelia (Viipuri, 1900)', country: 'Finland',
    macroGroup: 'Finno-Ugric & Uralic', subgroup: 'Baltic-Finnic & Saami', worldScope: 'europe',
    lat: 60.71, lon: 28.75, sourceKey: 'fi_1900',
    constituents: [
      ['mod_fi_e', 'Eastern Finnish Majority', 0.66],
      ['mod_karelian', 'Karelian', 0.22],
      ['mod_ru_psk', 'Russian Minority', 0.08],
      ['mod_swedish', 'Finland-Swedish Minority', 0.04],
    ],
  },
  {
    id: 'm1900_eu_transylvania', rawKey: 'Transylvania_1900_Composite',
    display: 'Transylvania (1900)', country: 'Austria-Hungary',
    macroGroup: 'Romance', subgroup: 'Eastern Romance (Romanian & Moldovan)', worldScope: 'europe',
    lat: 46.77, lon: 23.62, sourceKey: 'at_hu_1900', replacesBaseIds: ['mod_ro_tra'],
    constituents: [
      ['mod_ro_tra', 'Transylvanian Romanian Majority', 0.55],
      ['mod_hungarian', 'Hungarian & Szekely', 0.32],
      ['mod_de_rp', 'Transylvanian Saxon German', 0.11],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Minority', 0.02],
    ],
  },
  {
    id: 'm1900_eu_banat_vojvodina', rawKey: 'Banat_Vojvodina_1900_Composite',
    display: 'Banat & Vojvodina (1900)', country: 'Austria-Hungary',
    macroGroup: 'Slavic', subgroup: 'South Slavic', worldScope: 'europe',
    lat: 45.27, lon: 19.83, sourceKey: 'at_hu_1900', replacesBaseIds: ['mod_rs_voj'],
    constituents: [
      ['mod_rs_voj', 'Vojvodina & Banat Serbian', 0.36],
      ['mod_hu_sgp', 'Hungarian', 0.28],
      ['mod_de_bw', 'Danube Swabian German', 0.24],
      ['mod_ro_tra', 'Banat Romanian', 0.08],
      ['mod_slovak', 'Vojvodina Slovak', 0.04],
    ],
  },
  {
    id: 'm1900_eu_istria_trieste', rawKey: 'Istria_Trieste_Littoral_1900_Composite',
    display: 'Trieste, Istria & Dalmatian Littoral (1900)', country: 'Austria-Hungary',
    macroGroup: 'Romance', subgroup: 'Italo-Romance & Sardinian', worldScope: 'europe',
    lat: 45.65, lon: 13.78, sourceKey: 'at_hu_1900',
    constituents: [
      ['mod_it_ven', 'Venetian-Adriatic Italian', 0.30],
      ['mod_it_fvg', 'Friulian & Julian Italian', 0.16],
      ['mod_slovene', 'Slovene Littoral', 0.26],
      ['mod_hr_dal', 'Istrian & Dalmatian Croatian', 0.22],
      ['mod_at_car', 'Austrian German', 0.06],
    ],
  },
  {
    id: 'm1900_eu_constantinople', rawKey: 'Constantinople_Istanbul_1900_Composite',
    display: 'Constantinople (Istanbul, 1900)', country: 'Ottoman Empire',
    macroGroup: 'Anatolian & Turkic', subgroup: 'Anatolian Turkish', worldScope: 'europe',
    lat: 41.01, lon: 28.98, sourceKey: 'ott_1906',
    constituents: [
      ['mod_turkish', 'Ottoman Turkish Majority', 0.52],
      ['mod_gr_cmac', 'Constantinopolitan Greek (Rum)', 0.24],
      ['mod_armenian', 'Ottoman Armenian', 0.16],
      ['mod_sephardic_jew', 'Ottoman Sephardic Jewish', 0.08],
    ],
  },
  {
    id: 'm1900_eu_smyrna_ionia', rawKey: 'Smyrna_Ionia_1900_Composite',
    display: 'Smyrna & Western Anatolia (Ionia, 1900)', country: 'Ottoman Empire',
    macroGroup: 'Hellenic & Paleo-Balkan', subgroup: 'Hellenic (Greek & Aegean)', worldScope: 'mena',
    lat: 38.42, lon: 27.14, sourceKey: 'ott_1906', replacesBaseIds: ['mod_tr_ayd'],
    constituents: [
      ['mod_gr_rho', 'Ionian & East Aegean Greek', 0.30],
      ['mod_gr_att', 'Aegean Greek', 0.18],
      ['mod_tr_ayd', 'Western Anatolian Turkish', 0.42],
      ['mod_armenian', 'Anatolian Armenian', 0.06],
      ['mod_sephardic_jew', 'Smyrna Sephardic Jewish', 0.04],
    ],
  },
  {
    id: 'm1900_eu_pontus_trabzon', rawKey: 'Pontus_Trabzon_1900_Composite',
    display: 'Pontus & Trebizond (Trabzon, 1900)', country: 'Ottoman Empire',
    macroGroup: 'Anatolian & Turkic', subgroup: 'Anatolian Turkish', worldScope: 'mena',
    lat: 41.00, lon: 39.72, sourceKey: 'ott_1906', replacesBaseIds: ['mod_tr_trb'],
    constituents: [
      ['mod_tr_trb', 'Eastern Black Sea Turkish & Laz', 0.58],
      ['mod_gr_cyp', 'Pontic & Eastern Greek Component', 0.15],
      ['mod_gr_cmac', 'Pontic Greek Component', 0.15],
      ['mod_armenian', 'Pontic & Eastern Anatolian Armenian', 0.12],
    ],
  },
  {
    id: 'm1900_eu_thessaloniki', rawKey: 'Salonica_Thessaloniki_1900_Composite',
    display: 'Salonica (Thessaloniki, 1900)', country: 'Ottoman Empire',
    macroGroup: 'Hellenic & Paleo-Balkan', subgroup: 'Hellenic (Greek & Aegean)', worldScope: 'europe',
    lat: 40.64, lon: 22.94, sourceKey: 'ott_1906', replacesBaseIds: ['mod_gr_cmac'],
    constituents: [
      ['mod_sephardic_jew', 'Salonica Sephardic Jewish Plurality', 0.42],
      ['mod_gr_cmac', 'Macedonian Greek', 0.24],
      ['mod_turkish', 'Ottoman Turkish & Donmeh', 0.22],
      ['mod_bulgarian', 'Macedonian & Bulgarian', 0.12],
    ],
  },
  {
    id: 'm1900_eu_east_thrace', rawKey: 'Eastern_Thrace_Adrianople_1900_Composite',
    display: 'Eastern Thrace (Adrianople / Edirne, 1900)', country: 'Ottoman Empire',
    macroGroup: 'Anatolian & Turkic', subgroup: 'Anatolian Turkish', worldScope: 'europe',
    lat: 41.68, lon: 26.56, sourceKey: 'ott_1906',
    constituents: [
      ['mod_turkish', 'Thracian Turkish', 0.48],
      ['mod_gr_cmac', 'Thracian Greek', 0.34],
      ['mod_bg_thr', 'Thracian Bulgarian', 0.15],
      ['mod_sephardic_jew', 'Adrianople Sephardic Jewish', 0.03],
    ],
  },
];

/** 121 worldwide total-resident 2026 CE regional and cosmopolitan metropolitan demographic tuples. */
const MODERN_2026_TUPLES: readonly Compact2026Tuple[] = [
  ['m2026_de_frankfurt', 'Germany (Frankfurt / Rhine-Main & Offenbach, 2026)', 'Germany', 'europe', 50.11, 8.68, 'de_2026', 'metro', null, [['mod_de_he', 'German Baseline (Hesse)', 0.34], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.13], ['mod_croat', 'Balkan (Croat/Serb/Bosniak)', 0.09], ['mod_syrian', 'Syrian, Moroccan & Arab MENA', 0.09], ['mod_polish', 'Polish & East EU', 0.08], ['mod_it_cam', 'Italian, Greek & Spanish', 0.08], ['mod_romanian', 'Romanian & Bulgarian', 0.06], ['mod_ukrainian', 'Ukrainian & Russian', 0.06], ['mod_punjabi', 'Afghan, Indian & Asian', 0.045], ['mod_oromo', 'African & Other', 0.025]]],
  ['m2026_de_berlin', 'Germany (Berlin Proper, 2026)', 'Germany', 'europe', 52.52, 13.4, 'de_2026', 'metro', null, [['mod_de_bb', 'German Baseline (Berlin)', 0.48], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.095], ['mod_syrian', 'Arab (Syrian/Lebanese/Palestinian)', 0.085], ['mod_ukrainian', 'Ukrainian & Russian', 0.075], ['mod_polish', 'Polish Origin', 0.065], ['mod_it_laz', 'Western & Southern EU', 0.06], ['mod_romanian', 'Balkan, Romanian & Bulgarian', 0.055], ['mod_vietnamese', 'Vietnamese, South & East Asian', 0.055], ['mod_yoruba', 'Sub-Saharan African', 0.03]]],
  ['m2026_de_stuttgart', 'Germany (Stuttgart & Neckar Metro, 2026)', 'Germany', 'europe', 48.78, 9.18, 'de_2026', 'metro', null, [['mod_de_bw', 'German Baseline (Swabia/BW)', 0.44], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.11], ['mod_croat', 'Croatian, Serbian & Bosnian', 0.1], ['mod_it_cam', 'Italian & Greek Origin', 0.09], ['mod_romanian', 'Romanian & Polish', 0.08], ['mod_syrian', 'Syrian, Arab & Iranian', 0.07], ['mod_ukrainian', 'Ukrainian & Russian', 0.05], ['mod_punjabi', 'South & East Asian', 0.04], ['mod_austrian', 'Other Western EU', 0.02]]],
  ['m2026_de_munich', 'Germany (Munich Metro, 2026)', 'Germany', 'europe', 48.14, 11.58, 'de_2026', 'metro', null, [['mod_de_by', 'German Baseline (Bavaria)', 0.45], ['mod_croat', 'Croatian, Bosnian & Serbian', 0.1], ['mod_it_ven', 'Italian, Greek & Austrian', 0.1], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.085], ['mod_romanian', 'Romanian & Polish', 0.08], ['mod_ukrainian', 'Ukrainian & Russian', 0.065], ['mod_syrian', 'Syrian, Iraqi & Iranian', 0.06], ['mod_gujarati', 'Indian, Afghan & East Asian', 0.06]]],
  ['m2026_de_ruhr', 'Germany (Ruhr & Rhine-Ruhr / NRW, 2026)', 'Germany', 'europe', 51.45, 7.01, 'de_2026', 'metro', ['mod_de_nrw'], [['mod_de_nrw', 'German Baseline (NRW)', 0.48], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.115], ['mod_polish', 'Polish Origin (incl. Ruhr-Poles)', 0.085], ['mod_syrian', 'Syrian, Moroccan & Lebanese', 0.08], ['mod_romanian', 'Romanian & Bulgarian', 0.06], ['mod_russian', 'Russian, Aussiedler & Ukrainian', 0.06], ['mod_it_cam', 'Italian & Greek Origin', 0.055], ['mod_serb', 'Balkan (Serb/Croat/Albanian)', 0.04], ['mod_punjabi', 'South Asian & African', 0.025]]],
  ['m2026_de_hamburg', 'Germany (Hamburg & Bremen Metro, 2026)', 'Germany', 'europe', 53.55, 9.99, 'de_2026', 'metro', ['mod_de_hh'], [['mod_de_hh', 'German Baseline (Hamburg/North)', 0.53], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.085], ['mod_polish', 'Polish Origin', 0.075], ['mod_russian', 'Russian & Ukrainian', 0.075], ['mod_persian', 'Afghan, Iranian & Syrian', 0.075], ['mod_romanian', 'Romanian & Balkan', 0.065], ['mod_it_pie', 'Western & Southern EU', 0.05], ['mod_yoruba', 'African & Asian', 0.045]]],
  ['m2026_de_nw_rural', 'Germany (North-West Rural: Lower Saxony & SH, 2026)', 'Germany', 'europe', 52.65, 9.25, 'de_2026', 'regional', ['mod_german', 'mod_de_ni', 'mod_de_sh'], [['mod_de_ni', 'German Baseline (Lower Saxony)', 0.5], ['mod_de_sh', 'German Baseline (Schleswig-Holstein)', 0.22], ['mod_polish', 'Polish Origin', 0.06], ['mod_russian', 'Russian, Aussiedler & Ukrainian', 0.065], ['mod_turkish', 'Turkish Origin', 0.05], ['mod_syrian', 'Syrian & MENA', 0.045], ['mod_romanian', 'Romanian & Balkan', 0.04], ['mod_punjabi', 'Afghan & Asian', 0.02]]],
  ['m2026_de_south_rural', 'Germany (South & Central Rural: Bavaria/BW/Hesse/RP, 2026)', 'Germany', 'europe', 49.05, 10.65, 'de_2026', 'regional', ['mod_de_by', 'mod_de_bw', 'mod_de_he', 'mod_de_rp', 'mod_de_sl'], [['mod_de_by', 'German Baseline (Rural Bavaria)', 0.38], ['mod_de_bw', 'German Baseline (Rural BW)', 0.22], ['mod_de_rp', 'German Baseline (RP/Hesse/Saar)', 0.11], ['mod_turkish', 'Turkish Origin', 0.055], ['mod_romanian', 'Romanian & Hungarian', 0.055], ['mod_croat', 'Croatian, Serbian & Bosnian', 0.05], ['mod_polish', 'Polish, Ukrainian & Russian', 0.06], ['mod_it_cam', 'Italian, Greek & Austrian', 0.04], ['mod_syrian', 'Syrian, Afghan & Other', 0.03]]],
  ['m2026_de_east_rural', 'Germany (Eastern Rural: Brandenburg, Saxony & Thuringia, 2026)', 'Germany', 'europe', 51.55, 12.8, 'de_2026', 'regional', ['mod_de_bb', 'mod_de_sn', 'mod_de_th', 'mod_de_st', 'mod_de_mv'], [['mod_de_sn', 'German Baseline (Saxony/Thuringia)', 0.5], ['mod_de_bb', 'German Baseline (Brandenburg/MV/ST)', 0.355], ['mod_ukrainian', 'Ukrainian & Russian', 0.045], ['mod_syrian', 'Syrian, Afghan & MENA', 0.035], ['mod_polish', 'Polish Origin', 0.025], ['mod_romanian', 'Romanian & Balkan', 0.02], ['mod_vietnamese', 'Vietnamese & Asian', 0.02]]],
  ['m2026_uk_london', 'United Kingdom (Greater London, 2026)', 'United Kingdom', 'europe', 51.51, -0.13, 'uk_2025', 'metro', null, [['mod_english', 'White British (~35.5%)', 0.355], ['mod_polish', 'Other European (Polish/Romanian/EU)', 0.145], ['mod_yoruba', 'Black African & Caribbean (~14%)', 0.14], ['mod_gujarati', 'Indian British (North/West)', 0.065], ['mod_punjabi', 'Pakistani British', 0.045], ['mod_irish', 'Irish & Mixed British', 0.05], ['mod_han_south', 'Chinese & East/SE Asian', 0.06], ['mod_bengali', 'Bangladeshi British', 0.04], ['mod_turkish', 'Turkish, Cypriot & Balkan', 0.04], ['mod_lebanese', 'Arab & Iranian MENA', 0.035], ['mod_tamil', 'Tamil & Sri Lankan', 0.025]]],
  ['m2026_uk_birmingham', 'United Kingdom (Birmingham & West Midlands Metro, 2026)', 'United Kingdom', 'europe', 52.48, -1.9, 'uk_2025', 'metro', null, [['mod_english', 'White British', 0.46], ['mod_punjabi', 'Pakistani British', 0.16], ['mod_yoruba', 'Black Caribbean & African', 0.11], ['mod_gujarati', 'Indian British', 0.1], ['mod_polish', 'Polish, Romanian & Irish', 0.085], ['mod_bengali', 'Bangladeshi British', 0.04], ['mod_syrian', 'Arab, Somali & East Asian', 0.045]]],
  ['m2026_uk_manchester', 'United Kingdom (Manchester, Leeds & Northern Metros, 2026)', 'United Kingdom', 'europe', 53.48, -2.24, 'uk_2025', 'metro', ['mod_en_yk'], [['mod_en_yk', 'White British (North)', 0.6], ['mod_punjabi', 'Pakistani British', 0.11], ['mod_polish', 'Polish, EU & Irish', 0.09], ['mod_yoruba', 'Black African & Caribbean', 0.075], ['mod_gujarati', 'Indian & Bangladeshi', 0.06], ['mod_han_south', 'Chinese & East Asian', 0.035], ['mod_syrian', 'Arab, Kurdish & MENA', 0.03]]],
  ['m2026_uk_england_rural', 'United Kingdom (Southern, Eastern & Rural England, 2026)', 'United Kingdom', 'europe', 51.1, -1.75, 'uk_2025', 'regional', ['mod_english', 'mod_en_sw', 'mod_en_ee', 'mod_en_ne'], [['mod_english', 'White British (England)', 0.805], ['mod_polish', 'Polish, EU & Irish', 0.065], ['mod_gujarati', 'Indian & South Asian', 0.055], ['mod_yoruba', 'Black African & Caribbean', 0.035], ['mod_han_south', 'East/SE Asian & MENA', 0.04]]],
  ['m2026_uk_scotland', 'United Kingdom (Scotland, 2026)', 'United Kingdom', 'europe', 55.95, -3.9, 'uk_2025', 'regional', ['mod_scottish', 'mod_sc_hi', 'mod_sc_wi'], [['mod_scottish', 'White Scottish', 0.78], ['mod_english', 'English & Irish Residents', 0.09], ['mod_polish', 'Polish & EU Residents', 0.045], ['mod_punjabi', 'South Asian Scottish', 0.045], ['mod_yoruba', 'Black African', 0.02], ['mod_han_south', 'Chinese & MENA', 0.02]]],
  ['m2026_uk_wales_ni', 'United Kingdom (Wales & Northern Ireland, 2026)', 'United Kingdom', 'europe', 52.35, -3.85, 'uk_2025', 'regional', ['mod_welsh', 'mod_ie_ni'], [['mod_welsh', 'White Welsh', 0.56], ['mod_ie_ni', 'Northern Irish & British', 0.295], ['mod_polish', 'Polish & EU Residents', 0.055], ['mod_punjabi', 'South Asian Residents', 0.045], ['mod_yoruba', 'Black & MENA', 0.025], ['mod_han_south', 'East Asian', 0.02]]],
  ['m2026_fr_paris', 'France (Paris & Ile-de-France, 2026)', 'France', 'europe', 48.86, 2.35, 'fr_2025', 'metro', ['mod_fr_idf'], [['mod_fr_idf', 'French Baseline (Ile-de-France)', 0.48], ['mod_mandinka', 'Sub-Saharan African & Afro-Caribbean', 0.13], ['mod_kabyle', 'Algerian Origin (1st-3rd Gen)', 0.095], ['mod_moroccan', 'Moroccan & Tunisian Origin', 0.095], ['mod_portuguese', 'Portuguese, Italian & Spanish', 0.095], ['mod_vietnamese', 'East, SE & South Asian', 0.065], ['mod_turkish', 'Turkish, Polish & Other EU', 0.04]]],
  ['m2026_fr_marseille', 'France (Marseille & Provence-PACA, 2026)', 'France', 'europe', 43.3, 5.37, 'fr_2025', 'metro', ['mod_fr_paca'], [['mod_fr_paca', 'French Baseline (Provence)', 0.55], ['mod_kabyle', 'Algerian Origin (1st-3rd Gen)', 0.13], ['mod_it_pie', 'Italian, Spanish & Corsican', 0.11], ['mod_moroccan', 'Moroccan & Tunisian Origin', 0.09], ['mod_mandinka', 'Sub-Saharan & Comorian', 0.07], ['mod_armenian', 'Armenian, Turkish & Other', 0.05]]],
  ['m2026_fr_lyon', 'France (Lyon & Auvergne-Rhone-Alpes, 2026)', 'France', 'europe', 45.76, 4.84, 'fr_2025', 'metro', ['mod_fr_ara'], [['mod_fr_ara', 'French Baseline (Rhone-Alpes)', 0.66], ['mod_kabyle', 'Algerian, Moroccan & Tunisian', 0.13], ['mod_it_pie', 'Italian, Portuguese & Spanish', 0.085], ['mod_mandinka', 'Sub-Saharan African', 0.055], ['mod_turkish', 'Turkish & Armenian', 0.045], ['mod_vietnamese', 'Asian & East EU', 0.025]]],
  ['m2026_fr_rural', 'France (Northern, Western & Rural France, 2026)', 'France', 'europe', 48.1, 0.3, 'fr_2025', 'regional', ['mod_fr_norm', 'mod_fr_hdf', 'mod_fr_naq', 'mod_fr_occ', 'mod_fr_bfc', 'mod_fr_ge'], [['mod_fr_norm', 'French Baseline (North/West)', 0.44], ['mod_fr_occ', 'French Baseline (South/Central/East)', 0.35], ['mod_portuguese', 'Portuguese, Italian, Spanish & Polish', 0.085], ['mod_moroccan', 'Maghrebi Origin', 0.065], ['mod_mandinka', 'Sub-Saharan African', 0.04], ['mod_turkish', 'Turkish & Asian', 0.02]]],
  ['m2026_nl_randstad', 'Netherlands (Randstad: Amsterdam, Rotterdam & The Hague, 2026)', 'Netherlands', 'europe', 52.15, 4.55, 'nl_2026', 'metro', ['mod_nl_nh'], [['mod_nl_nh', 'Dutch Baseline (Randstad ~41.5%)', 0.415], ['mod_yoruba', 'Afro-Surinamese, Antillean & African', 0.1], ['mod_moroccan', 'Moroccan Origin (1st-3rd Gen)', 0.095], ['mod_turkish', 'Turkish Origin (1st-3rd Gen)', 0.085], ['mod_polish', 'Polish & East EU', 0.065], ['mod_javanese', 'Indonesian & Indo-Dutch', 0.065], ['mod_bengali', 'Indo-Surinamese & South Asian', 0.065], ['mod_german', 'German & Western EU', 0.045], ['mod_syrian', 'Syrian, MENA & East Asian', 0.065]]],
  ['m2026_nl_rural', 'Netherlands (Non-Randstad North, East & South, 2026)', 'Netherlands', 'europe', 52.75, 6.45, 'nl_2026', 'regional', ['mod_dutch', 'mod_nl_gr', 'mod_nl_fr', 'mod_nl_li'], [['mod_dutch', 'Dutch Baseline (Non-Randstad)', 0.79], ['mod_german', 'German, Belgian & Western EU', 0.05], ['mod_polish', 'Polish & East EU', 0.035], ['mod_turkish', 'Turkish & Moroccan Origin', 0.045], ['mod_javanese', 'Indonesian & Surinamese', 0.04], ['mod_syrian', 'Syrian, Ukrainian & Asian', 0.04]]],
  ['m2026_be_brussels', 'Belgium (Brussels-Capital Region, 2026)', 'Belgium', 'europe', 50.85, 4.35, 'be_2026', 'metro', ['mod_belgian'], [['mod_moroccan', 'Moroccan & Maghrebi Origin (~22%)', 0.22], ['mod_belgian', 'Belgian Baseline (~21%)', 0.21], ['mod_fr_hdf', 'French, Italian, Spanish & Portuguese', 0.2], ['mod_luhya', 'Congolese & Sub-Saharan African', 0.12], ['mod_romanian', 'Romanian, Polish & East EU', 0.1], ['mod_syrian', 'Middle Eastern & Asian', 0.09], ['mod_turkish', 'Turkish Origin', 0.06]]],
  ['m2026_be_flanders', 'Belgium (Flanders: Antwerp & Ghent, 2026)', 'Belgium', 'europe', 51.15, 3.45, 'be_2026', 'regional', ['mod_be_wf'], [['mod_be_wf', 'Flemish Belgian Baseline', 0.69], ['mod_dutch', 'Dutch & Western EU', 0.085], ['mod_moroccan', 'Moroccan & Maghrebi Origin', 0.07], ['mod_polish', 'Polish & Romanian', 0.05], ['mod_turkish', 'Turkish Origin', 0.04], ['mod_luhya', 'Sub-Saharan African & Asian', 0.065]]],
  ['m2026_be_wallonia', 'Belgium (Wallonia: Liege & Charleroi, 2026)', 'Belgium', 'europe', 50.45, 5.1, 'be_2026', 'regional', ['mod_be_lg'], [['mod_be_lg', 'Walloon Belgian Baseline', 0.6], ['mod_it_cam', 'Italian, French & Spanish Origin', 0.19], ['mod_moroccan', 'Moroccan & Maghrebi Origin', 0.085], ['mod_luhya', 'Congolese & Sub-Saharan African', 0.055], ['mod_turkish', 'Turkish, Polish & MENA', 0.07]]],
  ['m2026_se_metros', 'Sweden (Stockholm, Gothenburg & Malmo Metros, 2026)', 'Sweden', 'europe', 59.33, 18.07, 'se_2025', 'metro', ['mod_se_skn'], [['mod_swedish', 'Swedish Baseline (Metros)', 0.56], ['mod_syrian', 'Syrian, Iraqi & Arab', 0.11], ['mod_bosniak', 'Former Yugoslav, Polish & East EU', 0.095], ['mod_persian', 'Iranian, Afghan & Kurdish', 0.065], ['mod_oromo', 'Somali, Eritrean & African', 0.06], ['mod_finnish', 'Finnish & Nordic', 0.055], ['mod_thai', 'South & Southeast Asian', 0.055]]],
  ['m2026_se_rural', 'Sweden (Rural & Northern Sweden, 2026)', 'Sweden', 'europe', 62.8, 16.5, 'se_2025', 'regional', ['mod_swedish', 'mod_se_vb'], [['mod_se_vb', 'Swedish Baseline (Rural/North)', 0.81], ['mod_finnish', 'Finnish & Nordic', 0.055], ['mod_syrian', 'Syrian & Iraqi', 0.045], ['mod_polish', 'Polish & Balkan', 0.04], ['mod_oromo', 'Afghan, Somali & Asian', 0.05]]],
  ['m2026_ch_metros', 'Switzerland (Zurich, Geneva & Basel Metros, 2026)', 'Switzerland', 'europe', 47.37, 8.54, 'ch_2025', 'metro', ['mod_ch_fr'], [['mod_ch_de', 'Swiss German Baseline', 0.3], ['mod_ch_fr', 'Swiss French Baseline', 0.14], ['mod_de_bw', 'German, French & Austrian', 0.16], ['mod_it_lom', 'Italian Origin', 0.12], ['mod_portuguese', 'Portuguese & Spanish', 0.1], ['mod_albanian', 'Kosovo Albanian & Balkan', 0.08], ['mod_turkish', 'Turkish & MENA', 0.045], ['mod_tamil', 'South/East Asian & African', 0.055]]],
  ['m2026_ch_alpine', 'Switzerland (Alpine & Rural Cantons, 2026)', 'Switzerland', 'europe', 46.75, 8.4, 'ch_2025', 'regional', ['mod_ch_de', 'mod_ch_it'], [['mod_ch_de', 'Swiss German Alpine', 0.58], ['mod_ch_it', 'Swiss Italian & Romansh', 0.13], ['mod_de_bw', 'German, Austrian & Italian', 0.14], ['mod_portuguese', 'Portuguese & Balkan', 0.09], ['mod_turkish', 'MENA & Asian', 0.06]]],
  ['m2026_at_vienna', 'Austria (Vienna Metro, 2026)', 'Austria', 'europe', 48.21, 16.37, 'at_2026', 'metro', ['mod_austrian'], [['mod_austrian', 'Austrian Baseline (~46%)', 0.46], ['mod_serb', 'Serbian, Bosnian & Croatian', 0.14], ['mod_romanian', 'Romanian, Polish, Hungarian & German', 0.15], ['mod_syrian', 'Syrian, Afghan & Iranian', 0.095], ['mod_turkish', 'Turkish Origin', 0.08], ['mod_ukrainian', 'Ukrainian, Russian & Asian', 0.075]]],
  ['m2026_at_provinces', 'Austria (Alpine & Provincial States, 2026)', 'Austria', 'europe', 47.25, 13.4, 'at_2026', 'regional', ['mod_at_tyr', 'mod_at_car'], [['mod_at_tyr', 'Austrian Alpine Baseline', 0.76], ['mod_serb', 'Balkan (Bosnian/Croatian/Serbian)', 0.07], ['mod_de_by', 'German Origin', 0.065], ['mod_romanian', 'Romanian, Hungarian & Polish', 0.055], ['mod_turkish', 'Turkish, Syrian & Afghan', 0.05]]],
  ['m2026_es_madrid_cat', 'Spain (Madrid & Barcelona / Catalonia Metros, 2026)', 'Spain', 'europe', 40.42, -3.7, 'es_2025', 'metro', ['mod_es_cat', 'mod_es_val'], [['mod_es_cat', 'Spanish Baseline (Metros)', 0.66], ['mod_es_and', 'Latin American (Iberian Component)', 0.1], ['mod_quechua', 'Latin American (Indigenous/Mestizo)', 0.095], ['mod_moroccan', 'Moroccan & Maghrebi', 0.055], ['mod_romanian', 'Romanian, Italian & EU', 0.05], ['mod_han_south', 'Chinese, Pakistani, Filipino & African', 0.04]]],
  ['m2026_es_andalusia', 'Spain (Andalusia & Southern Coast, 2026)', 'Spain', 'europe', 37.39, -4.75, 'es_2025', 'regional', ['mod_es_and'], [['mod_es_and', 'Spanish Baseline (Andalusia)', 0.81], ['mod_moroccan', 'Moroccan & Maghrebi', 0.06], ['mod_quechua', 'Latin American (Mestizo/Iberian)', 0.065], ['mod_romanian', 'British, German & Romanian', 0.045], ['mod_mandinka', 'Sub-Saharan African & Asian', 0.02]]],
  ['m2026_es_rural', 'Spain (Interior & Northern Spain, 2026)', 'Spain', 'europe', 41.8, -4.7, 'es_2025', 'regional', ['mod_spanish', 'mod_es_cyl', 'mod_es_gal'], [['mod_spanish', 'Spanish Baseline (Interior/North)', 0.86], ['mod_quechua', 'Latin American Origin', 0.07], ['mod_romanian', 'Romanian & Portuguese', 0.04], ['mod_moroccan', 'Moroccan & Other', 0.03]]],
  ['m2026_it_north_rome', 'Italy (Milan/Lombardy & Rome Metro Belt, 2026)', 'Italy', 'europe', 45.47, 9.19, 'it_2025', 'metro', ['mod_it_lom', 'mod_it_emr', 'mod_it_laz'], [['mod_it_lom', 'Italian Baseline (North)', 0.5], ['mod_it_laz', 'Italian Baseline (Center/South)', 0.29], ['mod_romanian', 'Romanian, Ukrainian & Moldovan', 0.06], ['mod_moroccan', 'Moroccan, Egyptian & Tunisian', 0.045], ['mod_bengali', 'Bangladeshi, Indian, Chinese & Filipino', 0.045], ['mod_albanian', 'Albanian & Balkan', 0.03], ['mod_yoruba', 'Sub-Saharan African & Latin American', 0.03]]],
  ['m2026_it_south', 'Italy (Southern Italy & Islands, 2026)', 'Italy', 'europe', 40.6, 15.6, 'it_2025', 'regional', ['mod_it_cam', 'mod_it_apu', 'mod_it_cal', 'mod_it_sic'], [['mod_it_cam', 'Italian Baseline (South)', 0.62], ['mod_it_sic', 'Italian Baseline (Sicily/Calabria)', 0.295], ['mod_romanian', 'Romanian & Ukrainian', 0.03], ['mod_tunisian', 'Tunisian, Moroccan & Egyptian', 0.025], ['mod_bengali', 'South Asian & Sub-Saharan African', 0.03]]],
  ['m2026_dk_avg', 'Denmark (Copenhagen & National, 2026)', 'Denmark', 'europe', 55.68, 12.57, 'dk_2025', 'national', ['mod_danish'], [['mod_danish', 'Danish Baseline (~80%)', 0.8], ['mod_polish', 'Polish, Romanian, German & Nordic', 0.07], ['mod_turkish', 'Turkish, Syrian, Iraqi & Lebanese', 0.065], ['mod_punjabi', 'Pakistani, Vietnamese & Asian', 0.035], ['mod_ukrainian', 'Ukrainian & Somali', 0.03]]],
  ['m2026_no_avg', 'Norway (Oslo Metro & National, 2026)', 'Norway', 'europe', 59.91, 10.75, 'no_2025', 'national', ['mod_norwegian'], [['mod_norwegian', 'Norwegian Baseline (~77.5%)', 0.775], ['mod_polish', 'Polish, Lithuanian, Ukrainian & Nordic', 0.085], ['mod_punjabi', 'Pakistani, Indian, Filipino & Vietnamese', 0.05], ['mod_syrian', 'Syrian, Iraqi, Turkish & Iranian', 0.045], ['mod_oromo', 'Somali, Eritrean & African', 0.045]]],
  ['m2026_ie_avg', 'Ireland (Dublin Metro & National, 2026)', 'Ireland', 'europe', 53.35, -6.26, 'ie_2025', 'national', ['mod_irish'], [['mod_irish', 'Irish Baseline (~71.5%)', 0.715], ['mod_polish', 'Polish, Romanian, Ukrainian & EU', 0.105], ['mod_english', 'British Residents', 0.06], ['mod_gujarati', 'Indian, Pakistani, Filipino & Chinese', 0.06], ['mod_portuguese', 'Brazilian & Latin American', 0.03], ['mod_yoruba', 'Nigerian & African', 0.03]]],
  ['m2026_pt_avg', 'Portugal (Lisbon/Porto & National, 2026)', 'Portugal', 'europe', 38.72, -9.14, 'pt_2025', 'national', ['mod_portuguese'], [['mod_portuguese', 'Portuguese Baseline (~81.5%)', 0.815], ['mod_es_and', 'Brazilian (Iberian/Mixed)', 0.075], ['mod_yoruba', 'PALOP (Angolan/Cape Verdean/Afro-Brazilian)', 0.05], ['mod_bengali', 'Indian, Bangladeshi, Nepali & Pakistani', 0.03], ['mod_ukrainian', 'Ukrainian, Romanian & British', 0.03]]],
  ['m2026_pl_avg', 'Poland (Warsaw/Krakow & National, 2026)', 'Poland', 'europe', 52.23, 21.01, 'pl_2025', 'national', ['mod_polish'], [['mod_polish', 'Polish Baseline (~92.5%)', 0.925], ['mod_ukrainian', 'Ukrainian Residents (~1.7M)', 0.05], ['mod_belarusian', 'Belarusian & Post-Soviet', 0.015], ['mod_gujarati', 'Indian, Nepali, Filipino & Vietnamese', 0.01]]],
  ['m2026_cz_avg', 'Czechia (Prague Metro & National, 2026)', 'Czechia', 'europe', 50.08, 14.44, 'cz_2025', 'national', ['mod_czech'], [['mod_czech', 'Czech Baseline (~86.5%)', 0.865], ['mod_ukrainian', 'Ukrainian Residents', 0.058], ['mod_slovak', 'Slovak Residents', 0.032], ['mod_vietnamese', 'Vietnamese Origin', 0.015], ['mod_russian', 'Russian, Polish, Romanian & Asian', 0.03]]],
  ['m2026_gr_avg', 'Greece (Athens/Thessaloniki & National, 2026)', 'Greece', 'europe', 37.98, 23.73, 'gr_2025', 'national', ['mod_gr_att'], [['mod_gr_att', 'Greek Baseline (~84.5%)', 0.845], ['mod_albanian', 'Albanian Origin (1st-2nd Gen)', 0.075], ['mod_punjabi', 'Pakistani, Bangladeshi, Afghan & Arab', 0.045], ['mod_bulgarian', 'Bulgarian, Romanian, Georgian & Ukrainian', 0.035]]],
  ['m2026_ru_moscow', 'Russia (Moscow & St. Petersburg Metros, 2026)', 'Russia', 'europe', 55.76, 37.62, 'ru_2026', 'metro', ['mod_russian'], [['mod_russian', 'Ethnic Russian Baseline', 0.68], ['mod_uzbek', 'Central Asian Migrants (Uzbek/Tajik/Kyrgyz)', 0.13], ['mod_armenian', 'Caucasian (Armenian/Georgian/North Caucasus)', 0.085], ['mod_tatar', 'Tatar & Volga-Uralic', 0.045], ['mod_ukrainian', 'Ukrainian & Belarusian', 0.045], ['mod_han', 'Chinese & South Asian Workers', 0.015]]],
  ['m2026_ru_provincial', 'Russia (Volga, Urals & Southern European Russia, 2026)', 'Russia', 'europe', 52.5, 44, 'ru_2026', 'regional', ['mod_ru_vor', 'mod_ru_krd'], [['mod_ru_vor', 'Ethnic Russian (Volga/South)', 0.76], ['mod_tatar', 'Tatar, Bashkir & Volga-Uralic', 0.1], ['mod_georgian', 'Caucasian & Armenian', 0.055], ['mod_uzbek', 'Central Asian Migrants (Uzbek/Kazakh/Tajik)', 0.055], ['mod_ukrainian', 'Ukrainian Origin', 0.03]]],
  ['m2026_us_nyc', 'United States (NYC Metro & Tri-State, 2026)', 'United States', 'americas', 40.71, -74.01, 'us_2025', 'metro', null, [['mod_yoruba', 'Black / African American & Caribbean', 0.17], ['mod_it_cam', 'Italian American', 0.13], ['mod_spanish', 'Hispanic (Iberian Component)', 0.125], ['mod_english', 'British & Irish American', 0.12], ['mod_ashkenazi_poland', 'Ashkenazi Jewish & Slavic', 0.11], ['mod_zapotec', 'Hispanic (Indigenous/Mestizo)', 0.075], ['mod_han_south', 'Chinese & East Asian American', 0.075], ['mod_german', 'German & Western European', 0.07], ['mod_mandinka', 'Afro-Latino (Dominican/PR/Ecuadorian)', 0.06], ['mod_gujarati', 'South Asian American', 0.055], ['mod_lebanese', 'Arab & MENA American', 0.01]]],
  ['m2026_us_new_england', 'United States (New England & Boston, 2026)', 'United States', 'americas', 42.36, -71.06, 'us_2025', 'regional', null, [['mod_english', 'British & Irish American', 0.34], ['mod_fr_norm', 'French-Canadian, Italian & Portuguese', 0.23], ['mod_german', 'German & Polish American', 0.1], ['mod_yoruba', 'Black, Haitian & Cape Verdean', 0.08], ['mod_spanish', 'Hispanic & Brazilian (Iberian)', 0.095], ['mod_zapotec', 'Hispanic (Indigenous Component)', 0.06], ['mod_han_south', 'East & South Asian American', 0.07], ['mod_mandinka', 'Afro-Latino & Afro-Brazilian', 0.025]]],
  ['m2026_us_mid_atlantic', 'United States (Mid-Atlantic: DC, MD, VA & PA, 2026)', 'United States', 'americas', 38.91, -77.04, 'us_2025', 'metro', null, [['mod_english', 'British & Irish American', 0.25], ['mod_yoruba', 'Black / African American & West African', 0.215], ['mod_german', 'German, Italian & Polish', 0.21], ['mod_zapotec', 'Hispanic (Central Am/Mexican Indigenous)', 0.065], ['mod_spanish', 'Hispanic (Iberian Component)', 0.06], ['mod_han_south', 'East Asian & Korean American', 0.055], ['mod_gujarati', 'South Asian American', 0.055], ['mod_amhara', 'Ethiopian & East African (DC Metro)', 0.03], ['mod_filipino', 'Filipino & SE Asian', 0.025], ['mod_lebanese', 'Arab & Iranian MENA', 0.02], ['mod_athabaskan', 'Indigenous American', 0.015]]],
  ['m2026_us_florida_miami', 'United States (South Florida & Miami-Dade, 2026)', 'United States', 'americas', 25.76, -80.19, 'us_2025', 'metro', null, [['mod_spanish', 'Hispanic (Cuban/Colombian/Venezuelan Iberian)', 0.31], ['mod_english', 'British, German & Italian American', 0.19], ['mod_yoruba', 'Black, Haitian & Jamaican', 0.185], ['mod_mandinka', 'Afro-Latino (Cuban/DR/PR/Venezuelan)', 0.11], ['mod_zapotec', 'Hispanic (Indigenous Component)', 0.1], ['mod_ashkenazi_poland', 'Ashkenazi Jewish American', 0.06], ['mod_gujarati', 'Asian & Other', 0.045]]],
  ['m2026_us_deep_south', 'United States (Deep South & Atlanta Metro, 2026)', 'United States', 'americas', 33.75, -84.39, 'us_2025', 'regional', null, [['mod_english', 'British & Scots-Irish American', 0.36], ['mod_yoruba', 'Black / African American', 0.3], ['mod_german', 'German, French & Other Euro', 0.12], ['mod_spanish', 'Hispanic (Iberian Component)', 0.075], ['mod_zapotec', 'Hispanic (Indigenous Component)', 0.07], ['mod_gujarati', 'South & East Asian American', 0.055], ['mod_athabaskan', 'Indigenous American', 0.02]]],
  ['m2026_us_appalachia', 'United States (Appalachia & Upland South, 2026)', 'United States', 'americas', 36.5, -83.5, 'us_2025', 'regional', null, [['mod_english', 'British & Scots-Irish American', 0.52], ['mod_german', 'German & Dutch American', 0.18], ['mod_yoruba', 'Black / African American', 0.12], ['mod_spanish', 'Hispanic (Iberian)', 0.05], ['mod_zapotec', 'Hispanic (Indigenous)', 0.05], ['mod_athabaskan', 'Indigenous North American', 0.045], ['mod_gujarati', 'Asian American', 0.035]]],
  ['m2026_us_great_lakes', 'United States (Great Lakes: Chicago, Detroit & Cleveland, 2026)', 'United States', 'americas', 41.88, -87.63, 'us_2025', 'metro', null, [['mod_german', 'German, British & Irish American', 0.28], ['mod_yoruba', 'Black / African American', 0.195], ['mod_polish', 'Polish, Slavic & Italian American', 0.18], ['mod_zapotec', 'Hispanic (Mexican Indigenous)', 0.105], ['mod_spanish', 'Hispanic (Iberian)', 0.1], ['mod_gujarati', 'South & East Asian American', 0.075], ['mod_lebanese', 'Arab & Chaldean MENA (Detroit/Chicago)', 0.04], ['mod_athabaskan', 'Indigenous & Other', 0.025]]],
  ['m2026_us_upper_midwest', 'United States (Upper Midwest & Plains: MN/WI/IA/Plains, 2026)', 'United States', 'americas', 44.95, -93.27, 'us_2025', 'regional', null, [['mod_german', 'German American', 0.33], ['mod_english', 'British, Irish & Polish', 0.24], ['mod_swedish', 'Scandinavian (Swedish/Norwegian)', 0.16], ['mod_yoruba', 'Black / African American', 0.065], ['mod_spanish', 'Hispanic (Iberian)', 0.05], ['mod_zapotec', 'Hispanic (Indigenous)', 0.05], ['mod_vietnamese', 'Hmong, SE, East & South Asian', 0.05], ['mod_athabaskan', 'Indigenous Plains/Woodland', 0.03], ['mod_oromo', 'Somali & East African (Twin Cities)', 0.025]]],
  ['m2026_us_texas_triangle', 'United States (Texas Triangle: Houston, DFW, Austin & SA, 2026)', 'United States', 'americas', 29.76, -95.37, 'us_2025', 'metro', null, [['mod_english', 'Anglo & Scots-Irish American', 0.24], ['mod_zapotec', 'Hispanic (Mesoamerican Indigenous)', 0.2], ['mod_spanish', 'Hispanic (Iberian)', 0.19], ['mod_yoruba', 'Black / African American & Nigerian', 0.16], ['mod_german', 'Texas German & European', 0.115], ['mod_gujarati', 'Indian & South Asian American', 0.045], ['mod_vietnamese', 'Vietnamese & East Asian', 0.04], ['mod_athabaskan', 'Indigenous American', 0.01]]],
  ['m2026_us_texas_border', 'United States (Rio Grande Valley & South Texas Border, 2026)', 'United States', 'americas', 26.2, -98.23, 'us_2025', 'regional', null, [['mod_zapotec', 'Hispanic (Mesoamerican Indigenous)', 0.44], ['mod_spanish', 'Hispanic (Iberian)', 0.4], ['mod_english', 'Anglo & German American', 0.11], ['mod_yoruba', 'Afro-Mexican & Black', 0.03], ['mod_filipino', 'Asian & Other', 0.02]]],
  ['m2026_us_southwest', 'United States (Southwest: AZ, NM & NV, 2026)', 'United States', 'americas', 33.45, -112.07, 'us_2025', 'regional', null, [['mod_english', 'Anglo & European American', 0.305], ['mod_zapotec', 'Hispanic (Mesoamerican Indigenous)', 0.18], ['mod_spanish', 'Hispanic (Iberian)', 0.165], ['mod_german', 'German & Central European', 0.14], ['mod_yoruba', 'Black & Afro-Latino', 0.075], ['mod_filipino', 'Filipino, East & South Asian', 0.07], ['mod_athabaskan', 'Indigenous Southwest (Navajo/Apache/Pueblo)', 0.065]]],
  ['m2026_us_socal', 'United States (Southern California: LA, OC & San Diego, 2026)', 'United States', 'americas', 34.05, -118.24, 'us_2025', 'metro', null, [['mod_zapotec', 'Hispanic (Mexican/Central Am Indigenous)', 0.235], ['mod_spanish', 'Hispanic (Iberian)', 0.21], ['mod_english', 'Anglo, German & Italian American', 0.235], ['mod_han_south', 'Chinese, Korean & Japanese American', 0.09], ['mod_yoruba', 'Black & Afro-Latino', 0.08], ['mod_filipino', 'Filipino & Vietnamese American', 0.065], ['mod_armenian', 'Armenian & Iranian (LA Metro)', 0.045], ['mod_gujarati', 'South Asian American', 0.03], ['mod_samoan', 'Indigenous & Pasifika', 0.01]]],
  ['m2026_us_norcal', 'United States (Northern California: SF Bay Area & Sacramento, 2026)', 'United States', 'americas', 37.77, -122.42, 'us_2025', 'metro', null, [['mod_english', 'British, Irish & European American', 0.225], ['mod_german', 'German, Italian & Slavic American', 0.14], ['mod_han_south', 'Chinese, Korean & Japanese American', 0.14], ['mod_zapotec', 'Hispanic (Mesoamerican Indigenous)', 0.13], ['mod_spanish', 'Hispanic (Iberian)', 0.125], ['mod_gujarati', 'Indian & South Asian (Silicon Valley)', 0.095], ['mod_filipino', 'Filipino & Vietnamese American', 0.075], ['mod_yoruba', 'Black & Afro-Latino', 0.06], ['mod_samoan', 'Indigenous & Pasifika', 0.01]]],
  ['m2026_us_pnw', 'United States (Pacific Northwest: Seattle & Portland, 2026)', 'United States', 'americas', 47.61, -122.33, 'us_2025', 'regional', null, [['mod_english', 'British & Irish American', 0.34], ['mod_german', 'German, Scandinavian & Slavic', 0.26], ['mod_zapotec', 'Hispanic (Indigenous)', 0.08], ['mod_spanish', 'Hispanic (Iberian)', 0.075], ['mod_han_south', 'East Asian American', 0.065], ['mod_filipino', 'Filipino & Vietnamese', 0.05], ['mod_yoruba', 'Black & East African (Seattle)', 0.055], ['mod_gujarati', 'South Asian (Seattle Tech)', 0.045], ['mod_athabaskan', 'Indigenous & Pasifika', 0.03]]],
  ['m2026_us_mountain', 'United States (Mountain West: CO, UT, ID, MT & WY, 2026)', 'United States', 'americas', 39.74, -104.99, 'us_2025', 'regional', null, [['mod_english', 'British & Scandinavian American', 0.4], ['mod_german', 'German & Central European', 0.28], ['mod_zapotec', 'Hispanic (Indigenous)', 0.1], ['mod_spanish', 'Hispanic (Iberian)', 0.095], ['mod_han_south', 'East, South & SE Asian', 0.045], ['mod_athabaskan', 'Indigenous & Pasifika', 0.04], ['mod_yoruba', 'Black / African American', 0.04]]],
  ['m2026_us_hawaii', 'United States (Hawaii, 2026)', 'United States', 'americas', 21.31, -157.86, 'us_2025', 'regional', null, [['mod_japanese', 'Japanese, Chinese & Korean', 0.26], ['mod_filipino', 'Filipino & SE Asian', 0.24], ['mod_english', 'European & Portuguese American', 0.23], ['mod_samoan', 'Native Hawaiian & Pasifika', 0.22], ['mod_spanish', 'Hispanic & Black', 0.05]]],
  ['m2026_us_alaska', 'United States (Alaska, 2026)', 'United States', 'americas', 61.22, -149.9, 'us_2025', 'regional', null, [['mod_english', 'European & Anglo American', 0.37], ['mod_german', 'German & Nordic American', 0.2], ['mod_athabaskan', 'Alaska Native & Indigenous', 0.19], ['mod_filipino', 'Filipino, Asian & Pasifika', 0.11], ['mod_spanish', 'Hispanic (Iberian/Indigenous)', 0.08], ['mod_yoruba', 'Black / African American', 0.05]]],
  ['m2026_us_puerto_rico', 'United States (Puerto Rico, 2026)', 'Puerto Rico', 'americas', 18.22, -66.59, 'us_2025', 'regional', null, [['mod_spanish', 'Iberian / Canarian Component', 0.64], ['mod_yoruba', 'West African Component', 0.22], ['mod_karitiana', 'Indigenous Taino Component', 0.14]]],
  ['m2026_ca_toronto', 'Canada (Toronto GTA & Southern Ontario, 2026)', 'Canada', 'americas', 43.65, -79.38, 'ca_2025', 'metro', null, [['mod_english', 'British & Irish Canadian', 0.28], ['mod_it_cam', 'Italian, Portuguese & EU Canadian', 0.16], ['mod_punjabi', 'South Asian (Punjabi/Gujarati/Pakistani)', 0.155], ['mod_han_south', 'Chinese & East Asian', 0.125], ['mod_yoruba', 'Black African & Caribbean', 0.085], ['mod_tamil', 'Tamil & South Indian', 0.065], ['mod_filipino', 'Filipino & SE Asian', 0.055], ['mod_lebanese', 'Arab & Iranian MENA', 0.045], ['mod_athabaskan', 'Indigenous & Latin American', 0.03]]],
  ['m2026_ca_vancouver', 'Canada (Vancouver Metro & BC, 2026)', 'Canada', 'americas', 49.28, -123.12, 'ca_2025', 'metro', null, [['mod_english', 'British & European Canadian', 0.48], ['mod_han_south', 'Chinese & Korean Canadian', 0.235], ['mod_punjabi', 'Punjabi & South Asian Canadian', 0.135], ['mod_filipino', 'Filipino & SE Asian', 0.065], ['mod_athabaskan', 'Indigenous First Nations', 0.055], ['mod_persian', 'Iranian, MENA & Latin American', 0.03]]],
  ['m2026_ca_montreal', 'Canada (Montreal & Quebec, 2026)', 'Canada', 'americas', 45.5, -73.57, 'ca_2025', 'metro', null, [['mod_fr_norm', 'French-Canadian Majority', 0.61], ['mod_english', 'British, Irish & Italian Quebecois', 0.125], ['mod_moroccan', 'Maghrebi & Arab Canadian', 0.085], ['mod_yoruba', 'Haitian & Sub-Saharan African', 0.08], ['mod_han_south', 'Chinese, Vietnamese & South Asian', 0.05], ['mod_spanish', 'Latin American Canadian', 0.025], ['mod_athabaskan', 'Indigenous First Nations', 0.025]]],
  ['m2026_ca_prairies', 'Canada (Prairies & Alberta: Calgary/Edmonton/Winnipeg, 2026)', 'Canada', 'americas', 51.05, -114.07, 'ca_2025', 'regional', null, [['mod_english', 'British Canadian', 0.3], ['mod_german', 'German & Scandinavian Canadian', 0.16], ['mod_athabaskan', 'Indigenous & Metis', 0.135], ['mod_ukrainian', 'Ukrainian & Polish Canadian', 0.13], ['mod_punjabi', 'South Asian Canadian', 0.105], ['mod_filipino', 'Filipino & East Asian', 0.095], ['mod_yoruba', 'Black & Arab Canadian', 0.075]]],
  ['m2026_ca_atlantic', 'Canada (Atlantic Provinces, 2026)', 'Canada', 'americas', 44.65, -63.58, 'ca_2025', 'regional', null, [['mod_scottish', 'Scottish, Irish & English Canadian', 0.69], ['mod_fr_norm', 'Acadian French Canadian', 0.14], ['mod_punjabi', 'South Asian, Filipino & East Asian', 0.07], ['mod_athabaskan', 'Indigenous Mi-kmaq & First Nations', 0.055], ['mod_yoruba', 'Black & Arab Canadian', 0.045]]],
  ['m2026_mx_central', 'Mexico (CDMX, Central & National, 2026)', 'Mexico', 'americas', 19.43, -99.13, 'mx_2025', 'national', null, [['mod_zapotec', 'Indigenous Mesoamerican (Central/South)', 0.37], ['mod_spanish', 'Iberian / Castilian', 0.33], ['mod_maya', 'Indigenous Maya', 0.14], ['mod_es_and', 'Iberian / Andalusian', 0.1], ['mod_yoruba', 'Afro-Mexican & Haitian/Central Am', 0.045], ['mod_lebanese', 'Levantine, European & Asian', 0.015]]],
  ['m2026_co_ve', 'Colombia & Venezuela (incl. 2.9M+ Venezuelan Diaspora, 2026)', 'Colombia / Venezuela', 'americas', 4.71, -74.07, 'latam_r4v_2026', 'regional', null, [['mod_spanish', 'Iberian Component', 0.46], ['mod_yoruba', 'Afro-Colombian & Afro-Venezuelan', 0.21], ['mod_quechua', 'Indigenous Northern Andean', 0.19], ['mod_karitiana', 'Indigenous Lowland / Caribbean', 0.1], ['mod_it_cam', 'Italian, Lebanese & German', 0.04]]],
  ['m2026_pe_ec', 'Peru & Ecuador (incl. 2.0M+ Venezuelan Diaspora, 2026)', 'Peru / Ecuador', 'americas', -12.05, -77.04, 'latam_r4v_2026', 'regional', null, [['mod_quechua', 'Indigenous Andean (Quechua/Aymara)', 0.59], ['mod_spanish', 'Iberian Component', 0.31], ['mod_yoruba', 'Afro-Peruvian, Afro-Ecuadorian & Venezuelan', 0.075], ['mod_han_south', 'Chinese (Tusan) & Japanese (Nikkei)', 0.025]]],
  ['m2026_cl_central', 'Chile (Santiago & Central, incl. Venezuelan/Haitian, 2026)', 'Chile', 'americas', -33.45, -70.66, 'latam_r4v_2026', 'regional', null, [['mod_spanish', 'Spanish & Basque Chilean', 0.52], ['mod_quechua', 'Indigenous Andean & Mapuche', 0.29], ['mod_karitiana', 'Indigenous Southern Cone', 0.1], ['mod_yoruba', 'Haitian & Afro-Venezuelan Migrants', 0.045], ['mod_german', 'German, Italian & Palestinian Chilean', 0.045]]],
  ['m2026_br_southeast', 'Brazil (Sao Paulo, Rio & South, 2026)', 'Brazil', 'americas', -23.55, -46.63, 'br_2025', 'regional', null, [['mod_portuguese', 'Portuguese Brazilian', 0.43], ['mod_yoruba', 'Afro-Brazilian (West/Central)', 0.25], ['mod_it_ven', 'Italian Brazilian', 0.135], ['mod_karitiana', 'Indigenous Brazilian', 0.11], ['mod_german', 'German & Polish Brazilian', 0.045], ['mod_lebanese', 'Lebanese & Syrian Brazilian', 0.015], ['mod_japanese', 'Japanese Brazilian (Nikkei)', 0.015]]],
  ['m2026_br_northeast', 'Brazil (Bahia, Northeast & Amazonia, 2026)', 'Brazil', 'americas', -12.97, -38.51, 'br_2025', 'regional', null, [['mod_portuguese', 'Portuguese Brazilian', 0.44], ['mod_yoruba', 'Afro-Brazilian (West African)', 0.26], ['mod_karitiana', 'Indigenous Brazilian', 0.18], ['mod_luhya', 'Afro-Brazilian (Bantu) & Venezuelan', 0.1], ['mod_lebanese', 'Lebanese & Other', 0.02]]],
  ['m2026_ar_uy', 'Argentina & Uruguay (Rio de la Plata, 2026)', 'Argentina / Uruguay', 'americas', -34.6, -58.38, 'ar_2022', 'regional', null, [['mod_spanish', 'Spanish & Galician Argentine', 0.25], ['mod_it_pie', 'Northern Italian Argentine', 0.21], ['mod_quechua', 'Indigenous Andean / Mestizo', 0.21], ['mod_it_cam', 'Southern Italian Argentine', 0.17], ['mod_karitiana', 'Indigenous Guarani / South', 0.08], ['mod_german', 'German, French, Ashkenazi & Lebanese', 0.055], ['mod_yoruba', 'Afro-Argentine & Venezuelan', 0.025]]],
  ['m2026_caribbean', 'Caribbean (Greater Antilles, DR/Haiti, Jamaica & Trinidad, 2026)', 'Caribbean', 'americas', 18.48, -69.93, 'latam_r4v_2026', 'regional', null, [['mod_yoruba', 'Afro-Caribbean (West African)', 0.43], ['mod_spanish', 'Spanish Caribbean', 0.27], ['mod_mandinka', 'Afro-Caribbean (Senegambian/Haitian)', 0.15], ['mod_bengali', 'Indo-Caribbean (Trinidad/Guyana)', 0.06], ['mod_karitiana', 'Indigenous Taino / Carib', 0.05], ['mod_english', 'British, French, Chinese & Levantine', 0.04]]],
  ['m2026_uae', 'United Arab Emirates (Dubai & Abu Dhabi, ~88.5% Expats, 2026)', 'United Arab Emirates', 'mena', 25.2, 55.27, 'uae_2024', 'metro', null, [['mod_gujarati', 'Indian Residents (North/West)', 0.235], ['mod_punjabi', 'Pakistani Residents', 0.17], ['mod_tamil', 'Indian Residents (South/Kerala)', 0.145], ['mod_saudi', 'Emirati Gulf Arab Citizens (~11.5%)', 0.115], ['mod_egyptian', 'Egyptian & Levantine Arab Expats', 0.1], ['mod_bengali', 'Bangladeshi Residents', 0.075], ['mod_filipino', 'Filipino Residents', 0.065], ['mod_english', 'Western, European & African Expats', 0.05], ['mod_persian', 'Iranian Residents', 0.045]]],
  ['m2026_qatar', 'Qatar (Doha, ~88.5% Expats, 2026)', 'Qatar', 'mena', 25.29, 51.53, 'qa_2025', 'metro', null, [['mod_bengali', 'Bangladeshi & Nepali Residents', 0.24], ['mod_egyptian', 'Egyptian & Levantine Arab Expats', 0.16], ['mod_gujarati', 'Indian Residents (North/West)', 0.145], ['mod_saudi', 'Qatari Citizens (~11.5%)', 0.115], ['mod_punjabi', 'Pakistani Residents', 0.1], ['mod_tamil', 'Indian Residents (South/Kerala)', 0.095], ['mod_filipino', 'Filipino Residents', 0.095], ['mod_luhya', 'East African & Western Expats', 0.05]]],
  ['m2026_kuwait', 'Kuwait (~70% Non-Kuwaiti, 2026)', 'Kuwait', 'mena', 29.38, 47.98, 'kw_2025', 'metro', null, [['mod_saudi', 'Kuwaiti Arab Citizens (~30.5%)', 0.305], ['mod_egyptian', 'Egyptian & Levantine Arab', 0.195], ['mod_bengali', 'Bangladeshi & Pakistani', 0.13], ['mod_gujarati', 'Indian Residents (North/West)', 0.125], ['mod_tamil', 'Indian Residents (South/Kerala)', 0.085], ['mod_filipino', 'Filipino Residents', 0.085], ['mod_persian', 'Iranian, Sri Lankan & Other', 0.075]]],
  ['m2026_bahrain', 'Bahrain (~53.4% Non-Bahraini, 2026)', 'Bahrain', 'mena', 26.22, 50.59, 'bh_2024', 'metro', null, [['mod_saudi', 'Bahraini Citizens (~46.5%)', 0.465], ['mod_bengali', 'Bangladeshi & Pakistani', 0.16], ['mod_gujarati', 'Indian Residents (North/West)', 0.135], ['mod_tamil', 'Indian Residents (South/Kerala)', 0.095], ['mod_egyptian', 'Arab, Iranian & Western Expats', 0.08], ['mod_filipino', 'Filipino & SE Asian', 0.065]]],
  ['m2026_oman', 'Oman (Muscat & National, ~43.3% Expats, 2026)', 'Oman', 'mena', 23.59, 58.38, 'om_2025', 'national', null, [['mod_saudi', 'Omani Arab & Balochi-Swahili Citizens', 0.565], ['mod_bengali', 'Bangladeshi Residents', 0.13], ['mod_gujarati', 'Indian Residents (North/West)', 0.095], ['mod_tamil', 'Indian Residents (South/Kerala)', 0.075], ['mod_punjabi', 'Pakistani Residents', 0.075], ['mod_egyptian', 'Egyptian, Filipino & East African', 0.06]]],
  ['m2026_sa_metros', 'Saudi Arabia (Riyadh, Jeddah & Eastern Metros, 2026)', 'Saudi Arabia', 'mena', 24.71, 46.68, 'sa_2024', 'metro', ['mod_saudi'], [['mod_saudi', 'Saudi Citizens (~48% in Metros)', 0.48], ['mod_egyptian', 'Egyptian, Yemeni, Sudanese & Levantine', 0.18], ['mod_gujarati', 'Indian Residents', 0.095], ['mod_bengali', 'Bangladeshi Residents', 0.085], ['mod_punjabi', 'Pakistani Residents', 0.075], ['mod_filipino', 'Filipino & Indonesian Residents', 0.06], ['mod_amhara', 'Horn of Africa & Western Expats', 0.025]]],
  ['m2026_sa_interior', 'Saudi Arabia (Provincial & Interior Regions, 2026)', 'Saudi Arabia', 'mena', 26.35, 43.98, 'sa_2024', 'regional', null, [['mod_saudi', 'Saudi Citizens (Interior)', 0.69], ['mod_egyptian', 'Yemeni, Egyptian & Arab Expats', 0.13], ['mod_bengali', 'South Asian (Bangladeshi/Indian/Pakistani)', 0.13], ['mod_filipino', 'Filipino & Sudanese', 0.05]]],
  ['m2026_il_ps', 'Israel & Palestine (Total 2026 Residents)', 'Israel / Palestine', 'mena', 31.95, 35.05, 'il_ps_2025', 'regional', ['mod_palestinian'], [['mod_palestinian', 'Palestinian & Arab Residents (~49.5%)', 0.495], ['mod_sephardic_jew', 'Mizrahi & Sephardic Jewish Israeli', 0.235], ['mod_ashkenazi_poland', 'Ashkenazi Jewish Israeli', 0.215], ['mod_russian', 'Post-Soviet & Other Citizens', 0.035], ['mod_amhara', 'Ethiopian Israeli & Foreign Workers', 0.02]]],
  ['m2026_jordan', 'Jordan (Amman & National, incl. Palestinian/Syrian/Iraqi, 2026)', 'Jordan', 'mena', 31.95, 35.93, 'levant_2025', 'national', null, [['mod_palestinian', 'Jordanian & Palestinian Majority', 0.68], ['mod_syrian', 'Syrian Refugees & Residents', 0.13], ['mod_egyptian', 'Egyptian & Iraqi Residents', 0.11], ['mod_saudi', 'Jordanian Bedouin / Arabian', 0.06], ['mod_filipino', 'South/SE Asian & Circassian', 0.02]]],
  ['m2026_lebanon', 'Lebanon (Beirut & National, incl. Syrian/Palestinian, 2026)', 'Lebanon', 'mena', 33.89, 35.5, 'levant_2025', 'national', ['mod_lebanese', 'mod_lb_mar'], [['mod_lebanese', 'Lebanese Majority', 0.47], ['mod_lb_mar', 'Lebanese Christian / Maronite', 0.22], ['mod_syrian', 'Syrian Refugees & Residents', 0.23], ['mod_palestinian', 'Palestinian Refugees', 0.055], ['mod_amhara', 'Ethiopian, Bangladeshi & Filipino', 0.025]]],
  ['m2026_tr_istanbul', 'Turkey (Istanbul & Marmara Metro, 2026)', 'Turkey', 'mena', 41.01, 28.98, 'tr_2025', 'metro', null, [['mod_turkish', 'Anatolian & Rumelian Turkish', 0.67], ['mod_kurdish', 'Kurdish Residents', 0.15], ['mod_georgian', 'Balkan, Caucasian, Laz & Georgian', 0.07], ['mod_syrian', 'Syrian & Arab Residents', 0.06], ['mod_persian', 'Afghan, Iranian, Central Asian & Russian', 0.05]]],
  ['m2026_tr_anatolia_se', 'Turkey (Anatolia & Southeast, 2026)', 'Turkey', 'mena', 38.2, 38.5, 'tr_2025', 'regional', ['mod_turkish', 'mod_tr_ank'], [['mod_tr_ank', 'Anatolian Turkish', 0.63], ['mod_kurdish', 'Kurdish Majority/Southeast', 0.27], ['mod_syrian', 'Syrian & Local Arab (Border)', 0.065], ['mod_armenian', 'Caucasian, Iranian & Afghan', 0.035]]],
  ['m2026_egypt', 'Egypt (Greater Cairo & National, incl. Sudanese/Syrian, 2026)', 'Egypt', 'mena', 30.04, 31.24, 'eg_maghreb_2026', 'national', ['mod_egyptian'], [['mod_egyptian', 'Egyptian Majority', 0.835], ['mod_eg_copt', 'Egyptian Coptic', 0.08], ['mod_amhara', 'Sudanese Refugees & Nubian/Horn', 0.045], ['mod_syrian', 'Syrian, Palestinian, Yemeni & Libyan', 0.03], ['mod_luhya', 'Sub-Saharan African & Other', 0.01]]],
  ['m2026_maghreb', 'Maghreb Urban & Transit Hubs (Morocco/Algeria/Tunisia/Libya, 2026)', 'Maghreb', 'mena', 34.5, 2, 'eg_maghreb_2026', 'regional', ['mod_moroccan', 'mod_tunisian'], [['mod_moroccan', 'Maghrebi Arab-Amazigh (West)', 0.48], ['mod_tunisian', 'Maghrebi Arab-Amazigh (Central/East)', 0.25], ['mod_kabyle', 'Amazigh / Berber Highland', 0.18], ['mod_mandinka', 'Sub-Saharan West/Central African Migrants', 0.06], ['mod_egyptian', 'Egyptian, Syrian & European Residents', 0.03]]],
  ['m2026_in_mumbai_west', 'India (Mumbai & West Coast Metro, 2026)', 'India', 'south_asia', 19.08, 72.88, 'in_2025', 'metro', ['mod_gujarati'], [['mod_gujarati', 'West Indo-Aryan (Marathi/Gujarati)', 0.66], ['mod_punjabi', 'North/Gangetic Indo-Aryan Migrants', 0.18], ['mod_tamil', 'Dravidian South Indian Migrants', 0.12], ['mod_bengali', 'Bengali, Bangladeshi & Nepali', 0.04]]],
  ['m2026_in_delhi_north', 'India (Delhi NCR & Gangetic Metro, 2026)', 'India', 'south_asia', 28.61, 77.21, 'in_2025', 'metro', null, [['mod_punjabi', 'Northwest Indo-Aryan (Punjabi/Haryanvi)', 0.49], ['mod_bengali', 'Gangetic & Eastern Indo-Aryan (UP/Bihar)', 0.38], ['mod_tibetan', 'Himalayan, Nepali & Tibetan', 0.06], ['mod_tamil', 'Dravidian South Indian', 0.05], ['mod_persian', 'Afghan, African & Global Expats', 0.02]]],
  ['m2026_in_bengaluru_south', 'India (Bengaluru, Chennai & Hyderabad Tech Hubs, 2026)', 'India', 'south_asia', 12.97, 77.59, 'in_2025', 'metro', ['mod_tamil', 'mod_telugu'], [['mod_tamil', 'Dravidian (Tamil/Kannada/Malayali)', 0.44], ['mod_telugu', 'Dravidian (Telugu/Deccan)', 0.3], ['mod_gujarati', 'North & West Indo-Aryan Migrants', 0.19], ['mod_bengali', 'East/Northeast Indian & Nepali', 0.05], ['mod_luhya', 'Global & African Expats', 0.02]]],
  ['m2026_in_northeast', 'India (Northeast & Himalayan Border, 2026)', 'India', 'south_asia', 26.14, 91.74, 'in_2025', 'regional', ['mod_bengali'], [['mod_bengali', 'Bengali & Bangladeshi-Origin', 0.34], ['mod_tibetan', 'Tibeto-Burman & Himalayan Indigenous', 0.26], ['mod_punjabi', 'Assamese & Nepali Indo-Aryan', 0.24], ['mod_munda', 'Austroasiatic / Khasi / Munda', 0.16]]],
  ['m2026_jp_tokyo_osaka', 'Japan (Tokyo, Osaka & Aichi Metros, ~4.3M Foreigners, 2026)', 'Japan', 'east_asia', 35.68, 139.69, 'jp_2026', 'metro', ['mod_japanese'], [['mod_japanese', 'Japanese Majority', 0.935], ['mod_vietnamese', 'Vietnamese, Filipino, Indonesian & Myanmar', 0.023], ['mod_han_south', 'Chinese & Taiwanese Residents', 0.022], ['mod_korean', 'Korean (incl. Zainichi)', 0.011], ['mod_bengali', 'Nepali, South Asian, Brazilian & Western', 0.009]]],
  ['m2026_kr_seoul', 'South Korea (Seoul Capital Region, ~2.8M Foreigners, 2026)', 'South Korea', 'east_asia', 37.57, 126.98, 'kr_2025', 'metro', ['mod_korean'], [['mod_korean', 'Korean Majority', 0.925], ['mod_han', 'Chinese (incl. Joseonjok)', 0.032], ['mod_vietnamese', 'Vietnamese, Thai & Filipino', 0.024], ['mod_english', 'US, Western & South Asian', 0.011], ['mod_uzbek', 'Uzbek, Central Asian & Russian', 0.008]]],
  ['m2026_hk_macau', 'Hong Kong & Macau SAR (2026)', 'Hong Kong / Macau', 'east_asia', 22.32, 114.17, 'hk_tw_2025', 'metro', null, [['mod_han_south', 'Cantonese & Southern Han', 0.875], ['mod_filipino', 'Filipino & Indonesian Domestic/Service', 0.075], ['mod_gujarati', 'Indian, Nepali & Pakistani', 0.025], ['mod_english', 'British, Western & Japanese', 0.025]]],
  ['m2026_tw_avg', 'Taiwan (Taipei & National, incl. SE Asian Workers, 2026)', 'Taiwan', 'east_asia', 25.03, 121.57, 'hk_tw_2025', 'national', null, [['mod_han_south', 'Southern Han (Hoklo/Hakka/Mainlander)', 0.915], ['mod_javanese', 'Indonesian, Vietnamese, Filipino & Thai', 0.055], ['mod_filipino', 'Taiwanese Indigenous Austronesian', 0.025], ['mod_japanese', 'Western & Japanese', 0.005]]],
  ['m2026_cn_pearl_shanghai', 'China (Shanghai, Beijing & Pearl River Delta, 2026)', 'China', 'east_asia', 31.23, 121.47, 'cn_2025', 'metro', ['mod_han', 'mod_han_south'], [['mod_han_south', 'Southern Han Chinese', 0.52], ['mod_han', 'Northern Han Chinese', 0.445], ['mod_mongol', 'Hui, Manchu, Korean & Minority Migrants', 0.025], ['mod_english', 'Foreign Residents (Asian/African/Western)', 0.01]]],
  ['m2026_cn_xinjiang', 'China (Xinjiang Uyghur Autonomous Region, 2026)', 'China', 'east_asia', 43.82, 87.62, 'cn_2025', 'regional', null, [['mod_uzbek', 'Uyghur (Central Asian Turkic Proxy)', 0.505], ['mod_han', 'Han Chinese', 0.425], ['mod_kazakh', 'Kazakh, Kyrgyz, Mongol & Hui', 0.07]]],
  ['m2026_cn_tibet', 'China (Tibet & Qinghai-Tibetan Corridor, 2026)', 'China', 'east_asia', 29.65, 91.12, 'cn_2025', 'regional', ['mod_tibetan'], [['mod_tibetan', 'Tibetan Highland Majority', 0.78], ['mod_han', 'Han Chinese (Urban/Corridor)', 0.19], ['mod_mongol', 'Hui, Mongol & Qiangic', 0.03]]],
  ['m2026_kz_central_asia', 'Kazakhstan (Almaty, Astana & National, 2026)', 'Kazakhstan', 'east_asia', 48.02, 66.92, 'ca_asia_2025', 'national', ['mod_kazakh'], [['mod_kazakh', 'Kazakh Majority', 0.71], ['mod_russian', 'Ethnic Russian', 0.15], ['mod_uzbek', 'Uzbek, Uyghur & Tatar', 0.08], ['mod_ukrainian', 'Ukrainian, German & Korean', 0.06]]],
  ['m2026_uz_central_asia', 'Uzbekistan & Southern Central Asia (2026)', 'Uzbekistan', 'east_asia', 41.3, 69.24, 'ca_asia_2025', 'regional', ['mod_uzbek'], [['mod_uzbek', 'Uzbek Majority', 0.8], ['mod_persian', 'Tajik / Persian-Speaking', 0.08], ['mod_russian', 'Russian, Tatar & Korean', 0.065], ['mod_kazakh', 'Kazakh, Kyrgyz & Karakalpak', 0.055]]],
  ['m2026_ru_siberia_fe', 'Russia (Siberia & Russian Far East, 2026)', 'Russia', 'east_asia', 55.01, 82.93, 'ru_2026', 'regional', null, [['mod_russian', 'Ethnic Russian Majority', 0.77], ['mod_tatar', 'Siberian Tatar, Buryat & Indigenous', 0.11], ['mod_uzbek', 'Central Asian Migrants (Uzbek/Tajik/Kyrgyz)', 0.065], ['mod_ukrainian', 'Ukrainian, German, Chinese & Korean', 0.055]]],
  ['m2026_au_sydney', 'Australia (Sydney & NSW Metro, 2026)', 'Australia', 'southeast_asia', -33.87, 151.21, 'au_2025', 'metro', null, [['mod_english', 'English & Australian Heritage', 0.35], ['mod_irish', 'Irish & Scottish Australian', 0.14], ['mod_han_south', 'Chinese & East Asian', 0.13], ['mod_it_cam', 'Italian, Greek & Continental EU', 0.105], ['mod_gujarati', 'Indian & South Asian', 0.095], ['mod_vietnamese', 'Vietnamese & Filipino', 0.065], ['mod_lebanese', 'Lebanese & Arab MENA', 0.055], ['mod_samoan', 'Pasifika, Maori & Aboriginal', 0.04], ['mod_yoruba', 'African & Latin American', 0.02]]],
  ['m2026_au_melbourne', 'Australia (Melbourne & Victoria Metro, 2026)', 'Australia', 'southeast_asia', -37.81, 144.96, 'au_2025', 'metro', null, [['mod_english', 'English & Australian Heritage', 0.365], ['mod_irish', 'Irish & Scottish Australian', 0.14], ['mod_it_cam', 'Italian, Greek & Continental EU', 0.125], ['mod_gujarati', 'Indian, Sri Lankan & South Asian', 0.105], ['mod_han_south', 'Chinese & East Asian', 0.105], ['mod_vietnamese', 'Vietnamese, Filipino & Malaysian', 0.075], ['mod_oromo', 'Horn of Africa, Pasifika & Aboriginal', 0.05], ['mod_lebanese', 'Lebanese & MENA', 0.035]]],
  ['m2026_au_brisbane_perth', 'Australia (Brisbane, Perth & Regional, 2026)', 'Australia', 'southeast_asia', -31.95, 115.86, 'au_2025', 'regional', null, [['mod_english', 'English & Australian Heritage', 0.5], ['mod_irish', 'Irish & Scottish Australian', 0.17], ['mod_han_south', 'Chinese, Filipino & SE Asian', 0.09], ['mod_gujarati', 'Indian & South Asian', 0.065], ['mod_it_pie', 'Italian, Dutch & German', 0.065], ['mod_papuan', 'Aboriginal Australian (Sahul Proxy)', 0.06], ['mod_samoan', 'Maori, Pasifika & South African', 0.05]]],
  ['m2026_nz_auckland', 'New Zealand (Auckland Metro, 2026)', 'New Zealand', 'southeast_asia', -36.85, 174.76, 'nz_2023', 'metro', null, [['mod_english', 'NZ European / Pakeha', 0.47], ['mod_samoan', 'Maori & Pasifika', 0.235], ['mod_han_south', 'Chinese & Korean', 0.13], ['mod_gujarati', 'Indian & South Asian', 0.095], ['mod_filipino', 'Filipino & SE Asian', 0.045], ['mod_lebanese', 'MELAA & South African', 0.025]]],
  ['m2026_nz_regional', 'New Zealand (Wellington & Regional, 2026)', 'New Zealand', 'southeast_asia', -41.29, 174.78, 'nz_2023', 'regional', null, [['mod_english', 'NZ European / Pakeha', 0.53], ['mod_samoan', 'Maori & Pasifika', 0.185], ['mod_scottish', 'Scottish & Irish NZ', 0.16], ['mod_filipino', 'Chinese, Filipino & SE Asian', 0.06], ['mod_gujarati', 'Indian & South Asian', 0.045], ['mod_dutch', 'Other European & MELAA', 0.02]]],
  ['m2026_singapore', 'Singapore (Total 6.21M Population incl. 1.98M Non-Residents, 2026)', 'Singapore', 'southeast_asia', 1.35, 103.82, 'sg_2026', 'metro', null, [['mod_han_south', 'Chinese (Citizens, PR & Work Permit)', 0.565], ['mod_javanese', 'Malay & Indonesian Residents', 0.14], ['mod_tamil', 'Indian (Citizens, PR & Workers)', 0.115], ['mod_bengali', 'Bangladeshi Work Permit Holders', 0.06], ['mod_filipino', 'Filipino Residents & MDWs', 0.055], ['mod_thai', 'Myanmar, Thai & Vietnamese Workers', 0.035], ['mod_english', 'Western & Eurasian Residents', 0.03]]],
  ['m2026_malaysia', 'Malaysia (Klang Valley & National, incl. 3.5-5M Migrants, 2026)', 'Malaysia', 'southeast_asia', 3.14, 101.69, 'my_bn_2025', 'national', ['mod_javanese'], [['mod_javanese', 'Malay, Bumiputera & Indonesian/Filipino', 0.64], ['mod_han_south', 'Chinese Malaysian', 0.195], ['mod_tamil', 'Indian Malaysian & Indian Workers', 0.075], ['mod_bengali', 'Bangladeshi, Nepali & Pakistani Workers', 0.06], ['mod_thai', 'Myanmar & Mainland SEA Workers', 0.03]]],
  ['m2026_brunei', 'Brunei Darussalam (incl. Migrant Workforce, 2026)', 'Brunei', 'southeast_asia', 4.9, 114.94, 'my_bn_2025', 'national', null, [['mod_javanese', 'Malay Bruneian & Indonesian', 0.72], ['mod_han_south', 'Chinese Bruneian', 0.1], ['mod_bengali', 'Bangladeshi, Indian & Nepali Workers', 0.08], ['mod_filipino', 'Filipino Workers', 0.07], ['mod_english', 'Western & Other Expats', 0.03]]],
  ['m2026_thailand_bkk', 'Thailand (Greater Bangkok & Border, incl. 4-5M Migrants, 2026)', 'Thailand', 'southeast_asia', 13.76, 100.5, 'th_2024', 'metro', ['mod_thai'], [['mod_thai', 'Thai Majority & Lao/Shan', 0.79], ['mod_han_south', 'Thai-Chinese', 0.115], ['mod_vietnamese', 'Cambodian, Myanmar & Vietnamese Migrants', 0.07], ['mod_gujarati', 'South Asian, Japanese & Western', 0.025]]],
  ['m2026_za_gauteng', 'South Africa (Gauteng / Johannesburg-Pretoria, 2026)', 'South Africa', 'sub_saharan_africa', -26.2, 28.05, 'za_2026', 'metro', null, [['mod_xhosa', 'Southern Bantu (SA, Zimbabwean & Mozambican)', 0.79], ['mod_dutch', 'White Afrikaner & European', 0.075], ['mod_english', 'White British South African', 0.04], ['mod_san', 'Coloured (Khoisan/Mixed Component)', 0.035], ['mod_tamil', 'Indian / South Asian', 0.03], ['mod_luhya', 'Congolese, Nigerian, Somali & Ethiopian', 0.03]]],
  ['m2026_za_western_cape', 'South Africa (Western Cape / Cape Town, 2026)', 'South Africa', 'sub_saharan_africa', -33.92, 18.42, 'za_2026', 'metro', ['mod_xhosa'], [['mod_xhosa', 'Southern Bantu (Xhosa & Zimbabwean)', 0.41], ['mod_dutch', 'Afrikaner & Coloured European', 0.19], ['mod_san', 'Khoisan / Cape Coloured Indigenous', 0.16], ['mod_english', 'British South African', 0.11], ['mod_javanese', 'Cape Malay / SE Asian Component', 0.06], ['mod_tamil', 'Indian / South Asian Component', 0.04], ['mod_luhya', 'Congolese, Somali & Regional African', 0.03]]],
  ['m2026_za_kzn', 'South Africa (KwaZulu-Natal / Durban, 2026)', 'South Africa', 'sub_saharan_africa', -29.86, 31.02, 'za_2026', 'regional', null, [['mod_xhosa', 'Southern Bantu (Zulu & Mozambican)', 0.855], ['mod_tamil', 'Indian South African (South Indian)', 0.065], ['mod_english', 'White British & Afrikaner', 0.035], ['mod_gujarati', 'Indian South African (North/Gujarati)', 0.03], ['mod_san', 'Coloured & Other', 0.015]]],
  ['m2026_ci_abidjan', 'Ivory Coast (Abidjan & National, ~22-25% Migrants, 2026)', 'Ivory Coast', 'sub_saharan_africa', 5.36, -4.01, 'africa_2025', 'national', null, [['mod_yoruba', 'Ivorian Gulf-of-Guinea & Ghanaian/Nigerian', 0.665], ['mod_mandinka', 'Burkinabe, Malian & Guinean Migrants/Descendants', 0.32], ['mod_lebanese', 'Lebanese, French & Moroccan', 0.015]]],
  ['m2026_gabon', 'Gabon (Libreville & National, ~19-20% Migrants, 2026)', 'Gabon', 'sub_saharan_africa', 0.39, 9.45, 'africa_2025', 'national', null, [['mod_luhya', 'Gabonese & Central African Bantu', 0.855], ['mod_mandinka', 'West African Migrants (Malian/Beninese/Senegalese)', 0.12], ['mod_fr_idf', 'French, Lebanese & Moroccan', 0.025]]],
  ['m2026_botswana', 'Botswana (Gaborone & National, 2026)', 'Botswana', 'sub_saharan_africa', -24.63, 25.91, 'africa_2025', 'national', null, [['mod_xhosa', 'Tswana & Zimbabwean Southern Bantu', 0.895], ['mod_san', 'San / Khoisan', 0.045], ['mod_english', 'White Afrikaner & British', 0.035], ['mod_gujarati', 'Indian & Chinese', 0.025]]],
  ['m2026_mauritius_reunion', 'Mauritius & Reunion (Indian Ocean Hubs, 2026)', 'Mauritius / Reunion', 'sub_saharan_africa', -20.35, 57.55, 'africa_2025', 'regional', null, [['mod_bengali', 'Indo-Mauritian (North/Bihari)', 0.36], ['mod_luhya', 'Afro-Creole & Malagasy Bantu', 0.25], ['mod_tamil', 'Tamil & Malbar South Indian', 0.2], ['mod_fr_norm', 'Franco-Mauritian & Reunionnais', 0.11], ['mod_javanese', 'Malagasy Austronesian Component', 0.04], ['mod_han_south', 'Sino-Mauritian', 0.04]]],
  ['m2026_ea_urban_refugee', 'East Africa Urban & Refugee Hubs (Kenya/Uganda/Ethiopia, 2026)', 'Kenya / Uganda / Ethiopia', 'sub_saharan_africa', 1.29, 36.82, 'africa_2025', 'regional', ['mod_luhya'], [['mod_luhya', 'East African Bantu (Kenyan/Ugandan/Congolese)', 0.66], ['mod_oromo', 'Cushitic, Somali & Nilotic/South Sudanese', 0.21], ['mod_amhara', 'Ethiopian & Eritrean', 0.1], ['mod_gujarati', 'South Asian, Arab & Chinese', 0.03]]],
  ['m2026_sudan_sahel', 'Sudan, Chad & Horn Transit Corridors (2026)', 'Sudan / Chad', 'sub_saharan_africa', 15.5, 32.56, 'africa_2025', 'regional', null, [['mod_amhara', 'Sudanese Nubian/Horn Component', 0.43], ['mod_egyptian', 'Northern Sudanese Arab-Nile Component', 0.38], ['mod_mandinka', 'Sahelian & Chadian Component', 0.11], ['mod_luhya', 'South Sudanese & Central African', 0.08]]],
];

function makeMaintenanceEntry(
  regionId: string,
  era: AlternativeModernEraId,
  countryOrRegion: string,
  worldScope: Exclude<WorldScopeId, 'global'>,
  sourceKey: SourceKey,
  maintenanceNotes: string,
  compositeIds: readonly string[],
): AlternativeEraMaintenanceEntry {
  const src = PRIMARY_STATISTICAL_SOURCES[sourceKey];
  return {
    regionId,
    era,
    countryOrRegion,
    worldScope,
    primaryStatisticalSource: src.name,
    primarySourceUrl: src.url,
    surveyYear: src.surveyYear,
    reviewCadenceMonths: 12,
    lastVerifiedDate: '2026-12-17',
    maintenanceNotes,
    compositeIds,
  };
}

function buildModern2026MaintenanceEntries(): readonly AlternativeEraMaintenanceEntry[] {
  const grouped = new Map<
    SourceKey,
    {
      countries: Set<string>;
      worldScope: Exclude<WorldScopeId, 'global'>;
      compositeIds: string[];
    }
  >();
  for (let i = 0; i < MODERN_2026_TUPLES.length; i++) {
    const t = MODERN_2026_TUPLES[i];
    const sk = t[6];
    let g = grouped.get(sk);
    if (!g) {
      g = { countries: new Set<string>(), worldScope: t[3], compositeIds: [] };
      grouped.set(sk, g);
    }
    g.countries.add(t[2]);
    g.compositeIds.push(t[0]);
  }
  const entries: AlternativeEraMaintenanceEntry[] = [];
  for (const [sourceKey, g] of grouped.entries()) {
    const label = [...g.countries].join(', ');
    entries.push(
      makeMaintenanceEntry(
        `m2026_${sourceKey}`,
        'modern_2026',
        `${label} (${g.compositeIds.length} ${g.compositeIds.length === 1 ? 'region' : 'regions'})`,
        g.worldScope,
        sourceKey,
        'Refresh annually against updated national statistical agency origin tables, foreign-resident registries, and published irregular-resident estimates.',
        g.compositeIds,
      ),
    );
  }
  return entries;
}

/**
 * Permanent annual maintenance manifest for both alternative modern eras.
 * Lists every modeled country/region, its primary statistical source URL,
 * survey year, review cadence (12 months), and refresh notes.
 */
export const ALTERNATIVE_MODERN_ERA_MAINTENANCE_MANIFEST: readonly AlternativeEraMaintenanceEntry[] = [
  // modern_1900 historical census maintenance points
  makeMaintenanceEntry(
    'm1900_united_states', 'modern_1900', 'United States (6 Regions, 1900)', 'americas', 'us_1900',
    'Historical benchmark fixed to 1900 decennial census; verify source URL and core G25 IDs annually.',
    ['m1900_us_new_england', 'm1900_us_mid_atlantic', 'm1900_us_midwest', 'm1900_us_south', 'm1900_us_southwest', 'm1900_us_west'],
  ),
  makeMaintenanceEntry(
    'm1900_canada', 'modern_1900', 'Canada (Quebec, Ontario/Maritimes, Prairies, 1901)', 'americas', 'ca_1901',
    'Historical benchmark fixed to 1901 Census of Canada origins tables.',
    ['m1900_ca_quebec', 'm1900_ca_ontario_maritimes', 'm1900_ca_prairies'],
  ),
  makeMaintenanceEntry(
    'm1900_mexico', 'modern_1900', 'Mexico (1900)', 'americas', 'mx_1900',
    'Historical benchmark anchored to 1900 Mexican Census.',
    ['m1900_mx_central'],
  ),
  makeMaintenanceEntry(
    'm1900_argentina', 'modern_1900', 'Argentina & Uruguay (1895)', 'americas', 'ar_1895',
    'Historical benchmark anchored to 1895 Argentine National Census.',
    ['m1900_ar_plata'],
  ),
  makeMaintenanceEntry(
    'm1900_brazil', 'modern_1900', 'Brazil (Southeast & Northeast, 1890-1900)', 'americas', 'br_1890',
    'Historical benchmark anchored to 1890 Brazilian General Census.',
    ['m1900_br_southeast', 'm1900_br_northeast'],
  ),
  makeMaintenanceEntry(
    'm1900_chile', 'modern_1900', 'Chile (1895)', 'americas', 'cl_1895',
    'Historical benchmark anchored to 1895 Chilean Census.',
    ['m1900_cl_central'],
  ),
  makeMaintenanceEntry(
    'm1900_andes_caribbean', 'modern_1900', 'Colombia, Venezuela, Peru, Bolivia & Caribbean (1900)', 'americas', 'maddison_1900',
    'Historical benchmark anchored to Maddison Project Database 2023 and 1899-1901 colonial censuses.',
    ['m1900_co_ve', 'm1900_pe_bo', 'm1900_caribbean'],
  ),
  makeMaintenanceEntry(
    'm1900_australia', 'modern_1900', 'Australia (Southeast & West/North, 1901)', 'southeast_asia', 'au_1901',
    'Uses mod_papuan Sahul core proxy for Aboriginal Australian until a dedicated core cohort is added.',
    ['m1900_au_southeast', 'm1900_au_west_north'],
  ),
  makeMaintenanceEntry(
    'm1900_new_zealand', 'modern_1900', 'New Zealand (1901)', 'southeast_asia', 'nz_1901',
    'Uses mod_samoan Polynesian core proxy for Maori until a dedicated core cohort is added.',
    ['m1900_nz'],
  ),
  makeMaintenanceEntry(
    'm1900_south_africa', 'modern_1900', 'South Africa (Cape, Transvaal & Natal, 1904)', 'sub_saharan_africa', 'za_1904',
    'Historical 1904 benchmark combining Southern Bantu, Afrikaner, British, Khoisan, Cape Malay, and Indian cohorts.',
    ['m1900_za_cape', 'm1900_za_transvaal_natal'],
  ),
  makeMaintenanceEntry(
    'm1900_russian_siberia', 'modern_1900', 'Russian Siberia & Far East (1897)', 'east_asia', 'ru_1897',
    'Captures Trans-Siberian East Slavic settlement alongside Siberian Tatar, Kazakh, and Mongolic cohorts.',
    ['m1900_ru_siberia', 'm1900_ru_far_east'],
  ),
  makeMaintenanceEntry(
    'm1900_german_empire_borderlands', 'modern_1900', 'German Empire Eastern & Western Provinces (1900)', 'europe', 'de_1900',
    'Historical benchmark fixed to the 1 Dec 1900 German Empire census for East Prussia, Pomerania, Silesia, West Prussia, Posen, and Alsace-Lorraine.',
    [
      'm1900_eu_east_prussia',
      'm1900_eu_pomerania',
      'm1900_eu_silesia',
      'm1900_eu_west_prussia_danzig',
      'm1900_eu_posen',
      'm1900_eu_alsace_lorraine',
    ],
  ),
  makeMaintenanceEntry(
    'm1900_austria_hungary_regions', 'modern_1900', 'Austro-Hungarian Borderlands (Sudetenland, Galicia, Transylvania, Banat, 1900)', 'europe', 'at_hu_1900',
    'Historical benchmark anchored to 1900 Cisleithanian and Hungarian Royal Central Statistical Office censuses.',
    [
      'm1900_eu_sudetenland',
      'm1900_eu_galicia_lviv',
      'm1900_eu_transylvania',
      'm1900_eu_banat_vojvodina',
    ],
  ),
  makeMaintenanceEntry(
    'm1900_russian_europe_pale', 'modern_1900', 'Russian Empire European Provinces & Pale of Settlement (1897)', 'europe', 'ru_1897',
    'Historical benchmark fixed to the 1897 Russian Empire Census across Congress Poland, Vilnius/Kresy, Odessa/Bessarabia, Baltic Provinces, Volga Germans, and Crimea.',
    [
      'm1900_eu_congress_poland',
      'm1900_eu_vilnius_kresy',
      'm1900_eu_odessa_pale',
      'm1900_eu_baltic_provinces',
      'm1900_eu_volga_germans',
      'm1900_eu_crimea',
    ],
  ),
  makeMaintenanceEntry(
    'm1900_finnish_karelia', 'modern_1900', 'Finnish Karelia / Viipuri (1900)', 'europe', 'fi_1900',
    'Historical benchmark anchored to the 1900 Statistical Yearbook of Finland prior to post-1940 population displacement.',
    ['m1900_eu_karelia_viipuri'],
  ),
  makeMaintenanceEntry(
    'm1900_adriatic_littoral', 'modern_1900', 'Trieste, Istria & Dalmatian Littoral (1900)', 'europe', 'at_hu_1900',
    'Historical benchmark anchored to the 1900 Austro-Hungarian Cisleithanian Adriatic Littoral census prior to post-1945 population transfers.',
    ['m1900_eu_istria_trieste'],
  ),
  makeMaintenanceEntry(
    'm1900_ottoman_aegean_anatolia', 'modern_1900', 'Ottoman Constantinople, Ionia, Pontus, Salonica & Eastern Thrace (1900-1906)', 'europe', 'ott_1906',
    'Historical pre-1923 benchmark anchored to Ottoman General Population Census archival tables across Constantinople, Smyrna, Pontus, Salonica, and Eastern Thrace.',
    [
      'm1900_eu_constantinople',
      'm1900_eu_smyrna_ionia',
      'm1900_eu_pontus_trabzon',
      'm1900_eu_thessaloniki',
      'm1900_eu_east_thrace',
    ],
  ),
  ...buildModern2026MaintenanceEntries(),
];

export const ALTERNATIVE_MODERN_ERA_COUNTS = {
  modern_1900: MODERN_1900_SPECS.length,
  modern_2026: MODERN_2026_TUPLES.length,
  maintenanceEntries: ALTERNATIVE_MODERN_ERA_MAINTENANCE_MANIFEST.length,
  primarySources: Object.keys(PRIMARY_STATISTICAL_SOURCES).length,
} as const;

/** Type guard identifying blended demographic composites created by buildAlternativeModernPopulations. */
export function isAlternativeModernComposite(
  pop: ModernPopulation,
): pop is AlternativeModernPopulation {
  return (
    'isDemographicComposite' in pop &&
    (pop as Partial<AlternativeModernPopulation>).isDemographicComposite === true
  );
}

/**
 * Aggregate exact normalized constituent group shares for a demographic composite
 * across all represented global parent groups or subgroups, honoring `excludedGroups`.
 */
export function aggregateCompositeGroupShares(
  pop: ModernPopulation,
  granularity: 'parent' | 'subgroup',
  excludedGroups?: ReadonlySet<string>,
  lookupById?: ReadonlyMap<string, ModernPopulation>,
): readonly { readonly key: string; readonly share: number }[] {
  if (!isAlternativeModernComposite(pop)) {
    const key = granularity === 'subgroup' ? (pop.subgroup ?? pop.macroGroup) : pop.macroGroup;
    if (excludedGroups && excludedGroups.has(key)) return [];
    return [{ key, share: 1 }];
  }

  const precomputed = granularity === 'subgroup' ? pop.subgroupShares : pop.parentGroupShares;
  const sums = new Map<string, number>();

  if (precomputed && Object.keys(precomputed).length > 0) {
    for (const [k, v] of Object.entries(precomputed)) {
      if (!Number.isFinite(v) || v <= 0) continue;
      if (excludedGroups && excludedGroups.has(k)) continue;
      sums.set(k, (sums.get(k) ?? 0) + v);
    }
  } else if (Array.isArray(pop.constituents) && pop.constituents.length > 0) {
    for (let i = 0; i < pop.constituents.length; i++) {
      const c = pop.constituents[i];
      if (!Number.isFinite(c.weight) || c.weight <= 0) continue;
      const ref = lookupById?.get(c.sourceId);
      const key =
        granularity === 'subgroup'
          ? (c.subgroup ?? ref?.subgroup ?? c.macroGroup ?? ref?.macroGroup ?? pop.subgroup)
          : (c.macroGroup ?? ref?.macroGroup ?? pop.macroGroup);
      if (!key || (excludedGroups && excludedGroups.has(key))) continue;
      sums.set(key, (sums.get(key) ?? 0) + c.weight);
    }
  } else {
    const key = granularity === 'subgroup' ? (pop.subgroup ?? pop.macroGroup) : pop.macroGroup;
    if (key && !(excludedGroups && excludedGroups.has(key))) {
      sums.set(key, 1);
    }
  }

  let total = 0;
  for (const v of sums.values()) total += v;
  if (total <= 0) return [];

  const rows: { key: string; share: number }[] = [];
  for (const [key, v] of sums.entries()) {
    rows.push({ key, share: v / total });
  }
  rows.sort((a, b) => b.share - a.share || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return rows;
}

function blendG25Vectors(
  resolved: readonly { readonly pop: ModernPopulation; readonly normWeight: number }[],
): G25Vector {
  const acc = new Float64Array(G25_DIMENSIONS);
  for (let i = 0; i < resolved.length; i++) {
    const w = resolved[i].normWeight;
    const c = resolved[i].pop.coords;
    for (let d = 0; d < G25_DIMENSIONS; d++) {
      acc[d] += w * c[d];
    }
  }
  const rounded: number[] = new Array(G25_DIMENSIONS);
  for (let d = 0; d < G25_DIMENSIONS; d++) {
    rounded[d] = Math.round(acc[d] * 1_000_000) / 1_000_000;
  }
  return rounded as unknown as G25Vector;
}

function blendYDnaShares(
  resolved: readonly { readonly pop: ModernPopulation; readonly normWeight: number }[],
): Readonly<Record<string, number>> | undefined {
  const sums = new Map<string, number>();
  let totalCoveredWeight = 0;

  for (let i = 0; i < resolved.length; i++) {
    const shares = resolved[i].pop.ySubcladeShares;
    if (!shares) continue;
    const w = resolved[i].normWeight;
    let entrySum = 0;
    for (const val of Object.values(shares)) {
      if (Number.isFinite(val) && val > 0) entrySum += val;
    }
    if (entrySum <= 0) continue;
    totalCoveredWeight += w;
    for (const [clade, val] of Object.entries(shares)) {
      if (!Number.isFinite(val) || val <= 0) continue;
      sums.set(clade, (sums.get(clade) ?? 0) + (w * val) / entrySum);
    }
  }

  if (totalCoveredWeight <= 0 || sums.size === 0) return undefined;

  const out: Record<string, number> = {};
  const entries = [...sums.entries()].sort((a, b) => b[1] - a[1]);
  let renormTotal = 0;
  for (let i = 0; i < entries.length; i++) {
    const v = entries[i][1] / totalCoveredWeight;
    if (v >= 0.0005) renormTotal += v;
  }
  if (renormTotal <= 0) return undefined;
  for (let i = 0; i < entries.length; i++) {
    const v = entries[i][1] / totalCoveredWeight;
    if (v < 0.0005) continue;
    out[entries[i][0]] = Math.round((v / renormTotal) * 10_000) / 10_000;
  }
  return out;
}

function roundNormalizedShares(sums: ReadonlyMap<string, number>): Readonly<Record<string, number>> {
  const entries = [...sums.entries()].sort(
    (a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0),
  );
  let total = 0;
  for (let i = 0; i < entries.length; i++) total += entries[i][1];
  if (total <= 0) return {};

  const out: Record<string, number> = {};
  let roundedSum = 0;
  for (let i = 0; i < entries.length; i++) {
    const r = Math.round((entries[i][1] / total) * 10_000) / 10_000;
    out[entries[i][0]] = r;
    roundedSum += r;
  }
  if (entries.length > 0 && Math.abs(roundedSum - 1) > 1e-9) {
    const topKey = entries[0][0];
    out[topKey] = Math.round((out[topKey] + (1 - roundedSum)) * 10_000) / 10_000;
  }
  return out;
}

function buildRawKeyFromId(id: string): string {
  return `${id.replace(/^m2026_/, '').toUpperCase()}_2026_Composite`;
}

/**
 * Build the complete `ModernPopulation[]` catalog for `'modern_1900'` or `'modern_2026'`
 * by blending real cited reference cohorts from `baseModern` via exact convex linear
 * combinations of 25D G25 coordinates and Y-DNA subclade distributions.
 *
 * Output records are 100% compatible with `computeMapAncestryPies`,
 * `computePeopleGroupTerritories`, `computeHybridTerritoryMap`, `computeRgbBlendMap`,
 * `computePredominantYdnaMap`, and `computeMigrationFlow`.
 */
export function buildAlternativeModernPopulations(
  era: AlternativeModernEraId,
  baseModern: readonly ModernPopulation[],
  options: BuildAlternativeModernOptions = {},
): readonly ModernPopulation[] {
  const disclaimer = era === 'modern_1900' ? MODERN_1900_DISCLAIMER : MODERN_2026_DISCLAIMER;
  const includeIndividualStrata = Boolean(options.includeIndividualStrata);
  const minStratumWeight =
    typeof options.minStratumWeight === 'number' && Number.isFinite(options.minStratumWeight)
      ? Math.max(0, options.minStratumWeight)
      : 0.025;

  const byId = new Map<string, ModernPopulation>();
  for (let i = 0; i < baseModern.length; i++) {
    byId.set(baseModern[i].id, baseModern[i]);
  }

  const normalizedSpecs: readonly {
    readonly id: string;
    readonly rawKey: string;
    readonly display: string;
    readonly country: string;
    readonly declaredMacroGroup?: ModernParentGroup;
    readonly declaredSubgroup?: ModernSubgroup;
    readonly worldScope: Exclude<WorldScopeId, 'global'>;
    readonly lat: number;
    readonly lon: number;
    readonly sourceKey: SourceKey;
    readonly regionTier?: CompositeRegionTier;
    readonly replacesBaseIds?: readonly string[];
    readonly constituents: readonly ConstituentTuple[];
  }[] =
    era === 'modern_1900'
      ? MODERN_1900_SPECS.map(s => ({
          id: s.id,
          rawKey: s.rawKey,
          display: s.display,
          country: s.country,
          declaredMacroGroup: s.macroGroup,
          declaredSubgroup: s.subgroup,
          worldScope: s.worldScope,
          lat: s.lat,
          lon: s.lon,
          sourceKey: s.sourceKey,
          regionTier: s.regionTier,
          replacesBaseIds: s.replacesBaseIds,
          constituents: s.constituents,
        }))
      : MODERN_2026_TUPLES.map(t => ({
          id: t[0],
          rawKey: buildRawKeyFromId(t[0]),
          display: t[1],
          country: t[2],
          worldScope: t[3],
          lat: t[4],
          lon: t[5],
          sourceKey: t[6],
          regionTier: t[7],
          replacesBaseIds: t[8] ?? undefined,
          constituents: t[9],
        }));

  const replacedIds = new Set<string>();
  for (let i = 0; i < normalizedSpecs.length; i++) {
    const rep = normalizedSpecs[i].replacesBaseIds;
    if (!rep) continue;
    for (let j = 0; j < rep.length; j++) replacedIds.add(rep[j]);
  }

  const output: ModernPopulation[] = [];
  for (let i = 0; i < baseModern.length; i++) {
    const p = baseModern[i];
    if (!replacedIds.has(p.id)) {
      output.push(p);
    }
  }

  for (let i = 0; i < normalizedSpecs.length; i++) {
    const spec = normalizedSpecs[i];
    const src = PRIMARY_STATISTICAL_SOURCES[spec.sourceKey];
    const matched: { readonly item: DemographicConstituent; readonly pop: ModernPopulation }[] = [];
    let rawWeightSum = 0;

    for (let j = 0; j < spec.constituents.length; j++) {
      const tuple = spec.constituents[j];
      const pop = byId.get(tuple[0]);
      if (!pop || !Number.isFinite(tuple[2]) || tuple[2] <= 0) continue;
      matched.push({
        item: {
          sourceId: tuple[0],
          label: tuple[1],
          weight: tuple[2],
          macroGroup: pop.macroGroup,
          subgroup: pop.subgroup,
        },
        pop,
      });
      rawWeightSum += tuple[2];
    }

    if (matched.length === 0 || rawWeightSum <= 0) continue;

    const resolved = matched.map(m => ({
      item: m.item,
      pop: m.pop,
      normWeight: m.item.weight / rawWeightSum,
    }));

    const parentSums = new Map<string, number>();
    const subgroupSums = new Map<string, number>();
    for (let j = 0; j < resolved.length; j++) {
      const r = resolved[j];
      const subKey = r.pop.subgroup ?? r.pop.macroGroup;
      parentSums.set(r.pop.macroGroup, (parentSums.get(r.pop.macroGroup) ?? 0) + r.normWeight);
      subgroupSums.set(subKey, (subgroupSums.get(subKey) ?? 0) + r.normWeight);
    }

    const parentGroupShares = roundNormalizedShares(parentSums);
    const subgroupShares = roundNormalizedShares(subgroupSums);
    const topParentKey = Object.keys(parentGroupShares)[0] as ModernParentGroup;
    const topSubgroupKey = Object.keys(subgroupShares)[0] as ModernSubgroup;

    let simpsonDenom = 0;
    let rawTopParent = 0;
    for (const v of parentSums.values()) {
      simpsonDenom += v * v;
      if (v > rawTopParent) rawTopParent = v;
    }
    const pluralityShare = Math.round(rawTopParent * 10_000) / 10_000;
    const nonPluralityShare = Math.round((1 - pluralityShare) * 10_000) / 10_000;
    const rawEffectiveGroupCount = simpsonDenom > 0 ? 1 / simpsonDenom : 1;
    const effectiveGroupCount = Math.round(rawEffectiveGroupCount * 100) / 100;
    const isCosmopolitanMultiOrigin = rawTopParent < 0.5 || rawEffectiveGroupCount >= 2.6;

    const coords = blendG25Vectors(resolved);
    const ySubcladeShares = blendYDnaShares(resolved);
    const rawRoundedConstituents = resolved.map(r => Math.round(r.normWeight * 10_000));
    if (rawRoundedConstituents.length > 0) {
      let cSumInt = 0;
      let maxIdx = 0;
      for (let j = 0; j < rawRoundedConstituents.length; j++) {
        cSumInt += rawRoundedConstituents[j];
        if (rawRoundedConstituents[j] > rawRoundedConstituents[maxIdx]) maxIdx = j;
      }
      const cDiff = 10_000 - cSumInt;
      if (cDiff !== 0 && rawRoundedConstituents[maxIdx] + cDiff >= 0) {
        rawRoundedConstituents[maxIdx] += cDiff;
      }
    }
    const normalizedConstituents: DemographicConstituent[] = resolved.map((r, j) => ({
      sourceId: r.item.sourceId,
      label: r.item.label,
      weight: rawRoundedConstituents[j] / 10_000,
      macroGroup: r.pop.macroGroup,
      subgroup: r.pop.subgroup,
    }));

    const composite: AlternativeModernPopulation = {
      id: spec.id,
      rawKey: spec.rawKey,
      display: spec.display,
      country: spec.country,
      macroGroup: spec.declaredMacroGroup ?? topParentKey,
      subgroup: spec.declaredSubgroup ?? topSubgroupKey,
      worldScope: spec.worldScope,
      lat: spec.lat,
      lon: spec.lon,
      ySubcladeShares,
      coords,
      alternativeEra: era,
      isDemographicComposite: true,
      ...(spec.regionTier ? { regionTier: spec.regionTier } : {}),
      pluralityShare,
      nonPluralityShare,
      effectiveGroupCount,
      isCosmopolitanMultiOrigin,
      parentGroupShares,
      subgroupShares,
      disclaimer,
      primarySourceName: src.name,
      primarySourceUrl: src.url,
      surveyYear: src.surveyYear,
      constituents: normalizedConstituents,
    };
    output.push(composite);

    if (includeIndividualStrata) {
      let stratumIdx = 0;
      for (let j = 0; j < resolved.length; j++) {
        const r = resolved[j];
        if (r.normWeight < minStratumWeight) continue;
        // Deterministic ring offset (~0.18 deg) avoids exact overlap with the parent centroid.
        const angle = (stratumIdx * 2.399963229728653) % (Math.PI * 2);
        const radius = 0.14 + 0.04 * (stratumIdx % 3);
        const pct = Math.round(r.normWeight * 1000) / 10;
        const stratum: AlternativeModernPopulation = {
          id: `${spec.id}__stratum_${stratumIdx}_${r.pop.id}`,
          rawKey: `${spec.rawKey}__${r.pop.rawKey}`,
          display: `${r.item.label} in ${spec.country} (${pct}%)`,
          country: spec.country,
          macroGroup: r.pop.macroGroup,
          subgroup: r.pop.subgroup,
          worldScope: spec.worldScope,
          lat: Math.round((spec.lat + Math.sin(angle) * radius) * 1000) / 1000,
          lon: Math.round((spec.lon + Math.cos(angle) * radius) * 1000) / 1000,
          n: r.pop.n,
          citationId: r.pop.citationId,
          ySubcladeShares: r.pop.ySubcladeShares,
          ...(r.pop.mtSubcladeShares ? { mtSubcladeShares: r.pop.mtSubcladeShares } : {}),
          coords: r.pop.coords,
          alternativeEra: era,
          isDemographicComposite: false,
          isConstituentStratum: true,
          parentCompositeId: spec.id,
          stratumShare: Math.round(r.normWeight * 10_000) / 10_000,
          disclaimer,
          primarySourceName: src.name,
          primarySourceUrl: src.url,
          surveyYear: src.surveyYear,
          constituents: [{ sourceId: r.item.sourceId, label: r.item.label, weight: 1, macroGroup: r.pop.macroGroup, subgroup: r.pop.subgroup }],
        };
        output.push(stratum);
        stratumIdx++;
      }
    }
  }

  return output;
}
