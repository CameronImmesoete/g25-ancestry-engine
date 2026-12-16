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
 *   2. `modern_2026`: Simulated 2026 Demographics (real-life demographic mixes)
 *
 * Maintenance notice: Both alternative eras are permanent annual maintenance
 * points. Every blended regional centroid is computed strictly as a convex
 * linear combination of existing cited `ModernPopulation` G25 vectors and
 * Y-DNA subclade shares from `baseModern`, with zero fabricated vectors.
 */

export type AlternativeModernEraId = 'modern_1900' | 'modern_2026';

export const MODERN_1900_DISCLAIMER =
  'Historical demographic composite (~1900 CE) reusing published G25 reference cohorts weighted by primary national census records; not newly sequenced historical DNA samples.' as const;

export const MODERN_2026_DISCLAIMER =
  'Simulated demographic composite reusing published G25 reference cohorts weighted by national demographic statistics; not newly sequenced 2026 DNA samples.' as const;

export interface DemographicConstituent {
  readonly sourceId: string;
  readonly label: string;
  readonly weight: number;
}

export interface AlternativeModernPopulation extends ModernPopulation {
  readonly alternativeEra: AlternativeModernEraId;
  readonly isDemographicComposite: boolean;
  readonly isConstituentStratum?: boolean;
  readonly parentCompositeId?: string;
  readonly stratumShare?: number;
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
  readonly lastVerifiedDate: '2026-12-15';
  readonly maintenanceNotes: string;
  readonly compositeIds: readonly string[];
}

export interface BuildAlternativeModernOptions {
  /** Also append individual constituent diaspora strata alongside blended centroids. */
  readonly includeIndividualStrata?: boolean;
  /** Minimum constituent weight required to emit an individual stratum (default 0.025). */
  readonly minStratumWeight?: number;
}

/** Single-source-of-truth registry of verified primary statistical agency sources. */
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
  it_1901: {
    id: 'it_1901',
    name: 'ISTAT, IV Censimento Generale della Popolazione del Regno d-Italia (1901)',
    url: 'https://ebiblio.istat.it/',
    surveyYear: 1901,
  },
  de_2025: {
    id: 'de_2025',
    name: 'Destatis Mikrozensus 2025 (PD26_128_125 & GENESIS 12211-0202)',
    url: 'https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/04/PD26_128_125.html',
    surveyYear: 2025,
  },
  uk_2025: {
    id: 'uk_2025',
    name: 'UK Office for National Statistics (ONS) Census 2021 & Annual Updates',
    url: 'https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/ethnicity/bulletins/ethnicgroupenglandandwales/census2021',
    surveyYear: 2025,
  },
  fr_2025: {
    id: 'fr_2025',
    name: 'INSEE, Immigres et descendants d-immigres en France (2025)',
    url: 'https://www.insee.fr/fr/statistiques/4186761',
    surveyYear: 2025,
  },
  nl_2025: {
    id: 'nl_2025',
    name: 'CBS Netherlands, Population by Origin (1 Jan 2025)',
    url: 'https://www.cbs.nl/nl-nl/dossier/dossier-asiel-migratie-en-integratie/hoeveel-inwoners-hebben-een-herkomst-buiten-nederland',
    surveyYear: 2025,
  },
  be_2024: {
    id: 'be_2024',
    name: 'Statbel, Diversity by Origin in Belgium (1 Jan 2024)',
    url: 'https://statbel.fgov.be/fr/nouvelles/diversite-selon-lorigine-en-belgique-2',
    surveyYear: 2024,
  },
  se_2025: {
    id: 'se_2025',
    name: 'Statistics Sweden (SCB), Foreign Background Population (2025)',
    url: 'https://www.statistikdatabasen.scb.se/goto/en/ssd/FolkmForUrspCKMv2',
    surveyYear: 2025,
  },
  ch_2025: {
    id: 'ch_2025',
    name: 'Swiss Federal Statistical Office (BFS), Migration & Population (2025)',
    url: 'https://www.bfs.admin.ch/asset/en/36733415',
    surveyYear: 2025,
  },
  at_2025: {
    id: 'at_2025',
    name: 'Statistik Austria, Migration & Integration Report (2025)',
    url: 'https://www.statistik.at/statistiken/bevoelkerung-und-soziales/bevoelkerung/migration-und-einbuergerung/migrationshintergrund',
    surveyYear: 2025,
  },
  es_2025: {
    id: 'es_2025',
    name: 'INE Spain, Annual Population Census (2025)',
    url: 'https://www.ine.es/dyngs/Prensa/en/CensoVar2025.htm',
    surveyYear: 2025,
  },
  it_2024: {
    id: 'it_2024',
    name: 'ISTAT Demo, Resident Foreign Population in Italy (2024)',
    url: 'https://demo.istat.it/',
    surveyYear: 2024,
  },
  us_2025: {
    id: 'us_2025',
    name: 'US Census Bureau, Vintage 2025 National & State Population Estimates',
    url: 'https://www.census.gov/quickfacts/fact/table/US/PST045225',
    surveyYear: 2025,
  },
  ca_2025: {
    id: 'ca_2025',
    name: 'Statistics Canada, 2021 Census Diversity Profile & 2025 Updates',
    url: 'https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/sip/details/page.cfm?Dguid=2021A000011124&Lang=E&PoiId=2&TId=12',
    surveyYear: 2025,
  },
  au_2025: {
    id: 'au_2025',
    name: 'Australian Bureau of Statistics (ABS), Cultural Diversity Census 2021',
    url: 'https://www.abs.gov.au/statistics/people/people-and-communities/cultural-diversity-census/latest-release',
    surveyYear: 2025,
  },
  nz_2023: {
    id: 'nz_2023',
    name: 'Stats NZ, 2023 Census National & Regional Ethnic Groups',
    url: 'https://www.stats.govt.nz/infographics/2023-census-national-and-regional-data/',
    surveyYear: 2023,
  },
  uae_2024: {
    id: 'uae_2024',
    name: 'UAE Federal Competitiveness and Statistics Centre (FCSC, end-2024)',
    url: 'https://fcsc.gov.ae/',
    surveyYear: 2024,
  },
  qa_2025: {
    id: 'qa_2025',
    name: 'Qatar National Planning Council (NPC, Dec 2025)',
    url: 'https://www.npc.qa/',
    surveyYear: 2025,
  },
  sa_2022: {
    id: 'sa_2022',
    name: 'Saudi General Authority for Statistics (GASTAT, 2022 Census)',
    url: 'https://www.spa.gov.sa/w1911463',
    surveyYear: 2022,
  },
  il_2025: {
    id: 'il_2025',
    name: 'Israel Central Bureau of Statistics (CBS), Rosh Hashanah 2025 Release',
    url: 'https://www.cbs.gov.il/he/mediarelease/DocLib/2025/304/11_25_304e.pdf',
    surveyYear: 2025,
  },
  sg_2025: {
    id: 'sg_2025',
    name: 'Singapore Department of Statistics (SingStat, June 2025)',
    url: 'https://tablebuilder.singstat.gov.sg/table/CT/C020003',
    surveyYear: 2025,
  },
  za_2022: {
    id: 'za_2022',
    name: 'Statistics South Africa (Stats SA), Census 2022',
    url: 'https://www.statssa.gov.za/',
    surveyYear: 2022,
  },
  br_2022: {
    id: 'br_2022',
    name: 'IBGE Brazil, Censo Demografico 2022 (Cor ou Raca)',
    url: 'https://educa.ibge.gov.br/jovens/conheca-o-brasil/populacao/18319-cor-ou-raca.html',
    surveyYear: 2022,
  },
  mx_2020: {
    id: 'mx_2020',
    name: 'INEGI Mexico, Censo de Poblacion y Vivienda 2020 (2022 Release)',
    url: 'https://www.inegi.org.mx/app/saladeprensa/noticia/7519',
    surveyYear: 2020,
  },
  ar_2022: {
    id: 'ar_2022',
    name: 'INDEC Argentina, Censo Nacional de Poblacion 2022',
    url: 'https://www.indec.gob.ar/',
    surveyYear: 2022,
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
  readonly replacesBaseIds?: readonly string[];
  readonly constituents: readonly ConstituentTuple[];
}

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
    lat: 52.23, lon: 21.01, sourceKey: 'ru_1897', replacesBaseIds: ['mod_polish'],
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
    lat: 45.65, lon: 13.78, sourceKey: 'it_1901',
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
    macroGroup: 'Hellenic & Paleo-Balkan', subgroup: 'Hellenic (Greek & Aegean)', worldScope: 'europe',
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
    macroGroup: 'Anatolian & Turkic', subgroup: 'Anatolian Turkish', worldScope: 'europe',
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
    macroGroup: 'Levantine & Mesopotamian', subgroup: 'Jewish Diaspora', worldScope: 'europe',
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

const MODERN_2026_SPECS: readonly CompactRegionSpec[] = [
  // Germany (Destatis Mikrozensus 2025: 26.3% Einwanderungsgeschichte, 5 regions)
  {
    id: 'm2026_de_avg', rawKey: 'Germany_2026_Demographic_Composite',
    display: 'Germany (2026 Simulated Demographics)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 51.1, lon: 10.4, sourceKey: 'de_2025', replacesBaseIds: ['mod_german'],
    constituents: [
      ['mod_german', 'German (No Migration History)', 0.74], ['mod_turkish', 'Turkish Origin (~3.5%)', 0.035],
      ['mod_polish', 'Polish Origin (~2.7%)', 0.027], ['mod_romanian', 'Romanian & Balkan Origin', 0.032],
      ['mod_ukrainian', 'Ukrainian Origin (~1.7%)', 0.017], ['mod_russian', 'Russian & Post-Soviet Origin', 0.024],
      ['mod_syrian', 'Syrian & Arab MENA Origin', 0.025], ['mod_it_cam', 'Italian & South European', 0.025],
      ['mod_croat', 'Croatian, Serbian & Bosnian', 0.025], ['mod_austrian', 'Other Western/Central European', 0.03],
      ['mod_punjabi', 'South & East Asian Origin', 0.02],
    ],
  },
  {
    id: 'm2026_de_nrw', rawKey: 'Germany_NRW_2026_Demographic_Composite',
    display: 'Germany (NRW / Rhine-Ruhr, 2026)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 51.5, lon: 7.5, sourceKey: 'de_2025', replacesBaseIds: ['mod_de_nrw'],
    constituents: [
      ['mod_de_nrw', 'German (NRW Baseline)', 0.68], ['mod_turkish', 'Turkish Origin (~6.0%)', 0.06],
      ['mod_polish', 'Polish Origin (~4.2%)', 0.042], ['mod_syrian', 'Syrian, Moroccan & Arab Origin', 0.042],
      ['mod_romanian', 'Romanian & Balkan Origin', 0.04], ['mod_it_cam', 'Italian & Greek Origin', 0.036],
      ['mod_russian', 'Russian & Ukrainian Origin', 0.045], ['mod_dutch', 'Dutch & Western European', 0.03],
      ['mod_punjabi', 'South Asian & Other', 0.025],
    ],
  },
  {
    id: 'm2026_de_berlin', rawKey: 'Germany_Berlin_Brandenburg_2026_Composite',
    display: 'Germany (Berlin & Brandenburg, 2026)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'East-Contact Germanic (Elbe-Oder)', worldScope: 'europe',
    lat: 52.52, lon: 13.4, sourceKey: 'de_2025', replacesBaseIds: ['mod_de_bb'],
    constituents: [
      ['mod_de_bb', 'German (Berlin-Brandenburg Baseline)', 0.67], ['mod_turkish', 'Turkish Origin (~5.5%)', 0.055],
      ['mod_polish', 'Polish Origin (~4.0%)', 0.04], ['mod_syrian', 'Syrian, Lebanese & Arab Origin', 0.05],
      ['mod_ukrainian', 'Ukrainian & Russian Origin', 0.06], ['mod_romanian', 'Balkan & Eastern European', 0.045],
      ['mod_it_laz', 'Southern & Western European', 0.045], ['mod_vietnamese', 'Vietnamese & Asian Origin', 0.035],
    ],
  },
  {
    id: 'm2026_de_south', rawKey: 'Germany_Bavaria_BW_2026_Composite',
    display: 'Germany (Bavaria & Baden-Wuerttemberg, 2026)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 48.7, lon: 10.2, sourceKey: 'de_2025', replacesBaseIds: ['mod_de_by', 'mod_de_bw'],
    constituents: [
      ['mod_de_by', 'German (Bavaria)', 0.37], ['mod_de_bw', 'German (Baden-Wuerttemberg)', 0.35],
      ['mod_turkish', 'Turkish Origin', 0.042], ['mod_romanian', 'Romanian Origin', 0.04],
      ['mod_croat', 'Croatian, Serbian & Bosnian', 0.045], ['mod_it_cam', 'Italian & Greek Origin', 0.04],
      ['mod_polish', 'Polish & Ukrainian Origin', 0.048], ['mod_syrian', 'Syrian & MENA Origin', 0.03],
      ['mod_austrian', 'Austrian & Central European', 0.035],
    ],
  },
  {
    id: 'm2026_de_north', rawKey: 'Germany_North_2026_Composite',
    display: 'Germany (Hamburg & Lower Saxony, 2026)', country: 'Germany',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'europe',
    lat: 53.15, lon: 9.7, sourceKey: 'de_2025', replacesBaseIds: ['mod_de_hh', 'mod_de_ni'],
    constituents: [
      ['mod_de_ni', 'German (Lower Saxony / Hamburg)', 0.74], ['mod_turkish', 'Turkish Origin', 0.042],
      ['mod_polish', 'Polish Origin', 0.045], ['mod_russian', 'Russian & Ukrainian Origin', 0.055],
      ['mod_syrian', 'Syrian & Arab Origin', 0.035], ['mod_romanian', 'Romanian & Balkan Origin', 0.045],
      ['mod_punjabi', 'Afghan, South & East Asian', 0.038],
    ],
  },

  // United Kingdom (ONS Census 2021 + 2025 updates, 3 regions)
  {
    id: 'm2026_uk_london', rawKey: 'UK_London_2026_Demographic_Composite',
    display: 'United Kingdom (Greater London, 2026)', country: 'United Kingdom',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'europe',
    lat: 51.51, lon: -0.13, sourceKey: 'uk_2025',
    constituents: [
      ['mod_english', 'White British (36.8%)', 0.37], ['mod_polish', 'Other European (Polish/Romanian/EU)', 0.14],
      ['mod_yoruba', 'Black African & Caribbean (~13.5%)', 0.135], ['mod_gujarati', 'Indian British (~7.5%)', 0.08],
      ['mod_irish', 'Irish & Mixed British', 0.06], ['mod_han_south', 'Chinese & East/SE Asian', 0.055],
      ['mod_punjabi', 'Pakistani British', 0.04], ['mod_bengali', 'Bangladeshi British', 0.04],
      ['mod_turkish', 'Turkish & East Mediterranean', 0.04], ['mod_lebanese', 'Arab & Middle Eastern', 0.04],
    ],
  },
  {
    id: 'm2026_uk_england', rawKey: 'UK_England_Midlands_North_2026_Composite',
    display: 'United Kingdom (England Midlands & North, 2026)', country: 'United Kingdom',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'europe',
    lat: 52.8, lon: -1.5, sourceKey: 'uk_2025', replacesBaseIds: ['mod_english', 'mod_en_yk'],
    constituents: [
      ['mod_english', 'White British (England)', 0.74], ['mod_polish', 'Other White (Polish & EU)', 0.06],
      ['mod_irish', 'Irish & Mixed British', 0.04], ['mod_yoruba', 'Black African & Caribbean (~4.0%)', 0.04],
      ['mod_gujarati', 'Indian British (~3.8%)', 0.038], ['mod_punjabi', 'Pakistani British (~3.6%)', 0.036],
      ['mod_bengali', 'Bangladeshi British (~1.6%)', 0.016], ['mod_han_south', 'Chinese & East Asian', 0.015],
      ['mod_syrian', 'Arab & Other MENA', 0.015],
    ],
  },
  {
    id: 'm2026_uk_scotland_wales', rawKey: 'UK_Scotland_Wales_2026_Composite',
    display: 'United Kingdom (Scotland & Wales, 2026)', country: 'United Kingdom',
    macroGroup: 'Celtic & Insular', subgroup: 'Gaelic (Irish & Scottish)', worldScope: 'europe',
    lat: 55.9, lon: -3.9, sourceKey: 'uk_2025', replacesBaseIds: ['mod_scottish', 'mod_welsh'],
    constituents: [
      ['mod_scottish', 'White Scottish', 0.56], ['mod_welsh', 'White Welsh', 0.28],
      ['mod_english', 'English & Irish Resident', 0.05], ['mod_polish', 'Polish & EU Resident', 0.04],
      ['mod_punjabi', 'South Asian British', 0.035], ['mod_yoruba', 'Black African & Caribbean', 0.02],
      ['mod_han_south', 'Chinese & East Asian', 0.015],
    ],
  },

  // France (INSEE 2025, 3 regions)
  {
    id: 'm2026_fr_idf', rawKey: 'France_Ile_de_France_2026_Composite',
    display: 'France (Paris / Ile-de-France, 2026)', country: 'France',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'europe',
    lat: 48.86, lon: 2.35, sourceKey: 'fr_2025', replacesBaseIds: ['mod_fr_idf'],
    constituents: [
      ['mod_fr_idf', 'French Majority', 0.67], ['mod_mandinka', 'Sub-Saharan African Origin', 0.09],
      ['mod_moroccan', 'Moroccan & Tunisian Origin', 0.065], ['mod_kabyle', 'Algerian Origin', 0.06],
      ['mod_portuguese', 'Portuguese Origin', 0.045], ['mod_vietnamese', 'Asian & Turkish Origin', 0.04],
      ['mod_it_pie', 'Italian & Spanish Origin', 0.03],
    ],
  },
  {
    id: 'm2026_fr_south', rawKey: 'France_South_2026_Composite',
    display: 'France (Provence & Rhone-Alpes, 2026)', country: 'France',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'europe',
    lat: 44.7, lon: 5.3, sourceKey: 'fr_2025', replacesBaseIds: ['mod_fr_paca', 'mod_fr_ara'],
    constituents: [
      ['mod_fr_paca', 'French (Provence)', 0.39], ['mod_fr_ara', 'French (Rhone-Alpes)', 0.38],
      ['mod_kabyle', 'Algerian Origin', 0.055], ['mod_moroccan', 'Moroccan & Tunisian Origin', 0.055],
      ['mod_it_pie', 'Italian & Spanish Origin', 0.05], ['mod_mandinka', 'Sub-Saharan African Origin', 0.04],
      ['mod_turkish', 'Turkish & Armenian Origin', 0.03],
    ],
  },
  {
    id: 'm2026_fr_north_west', rawKey: 'France_North_West_2026_Composite',
    display: 'France (Northern & Western France, 2026)', country: 'France',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'europe',
    lat: 49.7, lon: 1.2, sourceKey: 'fr_2025', replacesBaseIds: ['mod_fr_hdf', 'mod_fr_norm'],
    constituents: [
      ['mod_fr_norm', 'French (Normandy)', 0.45], ['mod_fr_hdf', 'French (Hauts-de-France)', 0.41],
      ['mod_portuguese', 'Portuguese & European Origin', 0.055], ['mod_moroccan', 'Maghrebi Origin', 0.05],
      ['mod_mandinka', 'Sub-Saharan African Origin', 0.035],
    ],
  },

  // Netherlands, Belgium, Sweden, Switzerland, Austria, Spain, Italy (7 national/regional hubs)
  {
    id: 'm2026_nl_avg', rawKey: 'Netherlands_2026_Demographic_Composite',
    display: 'Netherlands (2026 Simulated Demographics)', country: 'Netherlands',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'europe',
    lat: 52.25, lon: 5.1, sourceKey: 'nl_2025', replacesBaseIds: ['mod_dutch', 'mod_nl_nh'],
    constituents: [
      ['mod_dutch', 'Dutch Origin (~71.7%)', 0.72], ['mod_german', 'German & Western European', 0.055],
      ['mod_polish', 'Polish & East European', 0.045], ['mod_yoruba', 'Afro-Surinamese, Caribbean & African', 0.035],
      ['mod_turkish', 'Turkish Origin (~2.8%)', 0.028], ['mod_moroccan', 'Moroccan Origin (~2.6%)', 0.026],
      ['mod_syrian', 'Syrian & MENA Origin', 0.025], ['mod_javanese', 'Indonesian & Indo-Dutch', 0.024],
      ['mod_bengali', 'Indo-Surinamese & South Asian', 0.022], ['mod_han_south', 'Chinese & Other Asian', 0.02],
    ],
  },
  {
    id: 'm2026_be_avg', rawKey: 'Belgium_2026_Demographic_Composite',
    display: 'Belgium (2026 Simulated Demographics)', country: 'Belgium',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'europe',
    lat: 50.85, lon: 4.35, sourceKey: 'be_2024', replacesBaseIds: ['mod_belgian', 'mod_be_wf', 'mod_be_lg'],
    constituents: [
      ['mod_belgian', 'Belgian Origin (64.8%)', 0.65], ['mod_fr_hdf', 'French & Dutch Neighbor Origin', 0.09],
      ['mod_it_cam', 'Italian & Spanish Origin', 0.065], ['mod_moroccan', 'Moroccan & Maghrebi Origin', 0.06],
      ['mod_polish', 'Polish & Romanian Origin', 0.045], ['mod_luhya', 'Sub-Saharan African (Congolese/West)', 0.037],
      ['mod_turkish', 'Turkish Origin', 0.028], ['mod_syrian', 'Middle Eastern & Asian Origin', 0.025],
    ],
  },
  {
    id: 'm2026_se_avg', rawKey: 'Sweden_2026_Demographic_Composite',
    display: 'Sweden (2026 Simulated Demographics)', country: 'Sweden',
    macroGroup: 'Germanic', subgroup: 'North Germanic (Scandinavian)', worldScope: 'europe',
    lat: 59.33, lon: 18.07, sourceKey: 'se_2025', replacesBaseIds: ['mod_swedish', 'mod_se_skn'],
    constituents: [
      ['mod_swedish', 'Swedish Background (~72.5%)', 0.725], ['mod_syrian', 'Syrian & Iraqi Arab', 0.055],
      ['mod_finnish', 'Finnish & Nordic Background', 0.045], ['mod_polish', 'Polish & East European', 0.045],
      ['mod_bosniak', 'Former Yugoslav / Balkan', 0.04], ['mod_persian', 'Iranian & Afghan Background', 0.035],
      ['mod_thai', 'South & Southeast Asian', 0.03], ['mod_oromo', 'Somali & Horn of Africa', 0.025],
    ],
  },
  {
    id: 'm2026_ch_avg', rawKey: 'Switzerland_2026_Demographic_Composite',
    display: 'Switzerland (2026 Simulated Demographics)', country: 'Switzerland',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 47.0, lon: 8.2, sourceKey: 'ch_2025', replacesBaseIds: ['mod_ch_de', 'mod_ch_fr', 'mod_ch_it'],
    constituents: [
      ['mod_ch_de', 'Swiss German Majority', 0.50], ['mod_ch_fr', 'Swiss French & Italian', 0.21],
      ['mod_de_bw', 'German & Austrian Residents', 0.07], ['mod_it_lom', 'Italian Residents', 0.065],
      ['mod_portuguese', 'Portuguese & Spanish Residents', 0.055], ['mod_albanian', 'Kosovo Albanian & Balkan', 0.055],
      ['mod_turkish', 'Turkish & MENA Origin', 0.025], ['mod_tamil', 'South & East Asian Origin', 0.02],
    ],
  },
  {
    id: 'm2026_at_avg', rawKey: 'Austria_2026_Demographic_Composite',
    display: 'Austria (2026 Simulated Demographics)', country: 'Austria',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe',
    lat: 48.21, lon: 16.37, sourceKey: 'at_2025', replacesBaseIds: ['mod_austrian'],
    constituents: [
      ['mod_austrian', 'Austrian (No Migration Background, 72.2%)', 0.72],
      ['mod_serb', 'Serbian, Bosnian & Croatian Origin', 0.075], ['mod_romanian', 'Romanian & Hungarian', 0.05],
      ['mod_de_by', 'German Origin', 0.045], ['mod_ukrainian', 'Ukrainian & Polish Origin', 0.04],
      ['mod_turkish', 'Turkish Origin', 0.038], ['mod_syrian', 'Syrian & Afghan Origin', 0.032],
    ],
  },
  {
    id: 'm2026_es_avg', rawKey: 'Spain_2026_Demographic_Composite',
    display: 'Spain (2026 Simulated Demographics)', country: 'Spain',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'europe',
    lat: 40.42, lon: -3.7, sourceKey: 'es_2025', replacesBaseIds: ['mod_spanish', 'mod_es_cat', 'mod_es_val'],
    constituents: [
      ['mod_spanish', 'Spanish Born Majority (~80.7%)', 0.81],
      ['mod_es_and', 'Latin American Iberian Component', 0.05],
      ['mod_quechua', 'Latin American Indigenous / Mestizo', 0.045],
      ['mod_romanian', 'Romanian & European Origin', 0.045],
      ['mod_moroccan', 'Moroccan & Maghrebi Origin (~2.8%)', 0.028],
      ['mod_han_south', 'Chinese, Pakistani & Asian', 0.022],
    ],
  },
  {
    id: 'm2026_it_north_center', rawKey: 'Italy_North_Center_2026_Composite',
    display: 'Italy (Northern & Central Metro Belt, 2026)', country: 'Italy',
    macroGroup: 'Romance', subgroup: 'Italo-Romance & Sardinian', worldScope: 'europe',
    lat: 44.5, lon: 11.3, sourceKey: 'it_2024', replacesBaseIds: ['mod_it_lom', 'mod_it_emr', 'mod_it_laz'],
    constituents: [
      ['mod_it_lom', 'Italian (Northern)', 0.56], ['mod_it_laz', 'Italian (Central & Southern)', 0.31],
      ['mod_romanian', 'Romanian Origin', 0.032], ['mod_moroccan', 'Moroccan, Egyptian & Tunisian', 0.026],
      ['mod_albanian', 'Albanian & Balkan Origin', 0.022], ['mod_han_south', 'Chinese, South Asian & Filipino', 0.022],
      ['mod_ukrainian', 'Ukrainian & Moldovan Origin', 0.018], ['mod_yoruba', 'Sub-Saharan African Origin', 0.01],
    ],
  },

  // United States (US Census Vintage 2025, 5 regions)
  {
    id: 'm2026_us_northeast', rawKey: 'US_Northeast_2026_Demographic_Composite',
    display: 'United States (Northeast, 2026)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 41.2, lon: -73.8, sourceKey: 'us_2025',
    constituents: [
      ['mod_english', 'British & Irish American', 0.25], ['mod_it_cam', 'Italian American', 0.14],
      ['mod_yoruba', 'Black / African American & Caribbean', 0.13], ['mod_german', 'German & Central European', 0.12],
      ['mod_polish', 'Polish, Slavic & Ashkenazi', 0.10], ['mod_spanish', 'Hispanic / Latino (Iberian)', 0.09],
      ['mod_zapotec', 'Hispanic / Latino (Indigenous)', 0.06], ['mod_han_south', 'East Asian American', 0.055],
      ['mod_gujarati', 'South Asian American', 0.045], ['mod_athabaskan', 'Indigenous American', 0.01],
    ],
  },
  {
    id: 'm2026_us_midwest', rawKey: 'US_Midwest_Minnesota_2026_Composite',
    display: 'United States (Midwest & Minnesota, 2026)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'americas',
    lat: 44.5, lon: -92.5, sourceKey: 'us_2025',
    constituents: [
      ['mod_german', 'German American', 0.30], ['mod_english', 'British & Irish American', 0.22],
      ['mod_swedish', 'Scandinavian American (Swedish/Norwegian)', 0.12], ['mod_yoruba', 'Black / African American', 0.095],
      ['mod_polish', 'Polish & East European American', 0.09], ['mod_zapotec', 'Hispanic (Indigenous)', 0.05],
      ['mod_spanish', 'Hispanic (Iberian)', 0.045], ['mod_gujarati', 'South & East Asian American', 0.045],
      ['mod_oromo', 'Horn of Africa Diaspora (Somali/Oromo)', 0.02], ['mod_athabaskan', 'Indigenous American', 0.015],
    ],
  },
  {
    id: 'm2026_us_south', rawKey: 'US_South_2026_Demographic_Composite',
    display: 'United States (Southeast & South, 2026)', country: 'United States',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 33.75, lon: -84.39, sourceKey: 'us_2025',
    constituents: [
      ['mod_english', 'British & Scots-Irish American', 0.39], ['mod_yoruba', 'Black / African American', 0.19],
      ['mod_german', 'German & Other European American', 0.16], ['mod_spanish', 'Hispanic (Iberian)', 0.11],
      ['mod_zapotec', 'Hispanic (Indigenous)', 0.09], ['mod_gujarati', 'South & East Asian American', 0.045],
      ['mod_athabaskan', 'Indigenous American', 0.015],
    ],
  },
  {
    id: 'm2026_us_texas', rawKey: 'US_Texas_Southwest_2026_Composite',
    display: 'United States (Texas & Southwest, 2026)', country: 'United States',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: 30.27, lon: -97.74, sourceKey: 'us_2025',
    constituents: [
      ['mod_english', 'Anglo-American', 0.27], ['mod_zapotec', 'Hispanic (Mesoamerican component)', 0.22],
      ['mod_spanish', 'Hispanic (Iberian component)', 0.19], ['mod_german', 'German & Other European', 0.12],
      ['mod_yoruba', 'Black / African American', 0.12], ['mod_gujarati', 'South Asian American', 0.035],
      ['mod_vietnamese', 'Vietnamese & East Asian American', 0.03], ['mod_athabaskan', 'Indigenous Southwest', 0.015],
    ],
  },
  {
    id: 'm2026_us_west', rawKey: 'US_California_West_2026_Composite',
    display: 'United States (California & West Coast, 2026)', country: 'United States',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: 36.2, lon: -119.8, sourceKey: 'us_2025',
    constituents: [
      ['mod_english', 'British & Irish American', 0.22], ['mod_zapotec', 'Hispanic (Mesoamerican)', 0.20],
      ['mod_german', 'German & Other European American', 0.16], ['mod_spanish', 'Hispanic (Iberian)', 0.16],
      ['mod_han_south', 'Chinese, Korean & Japanese American', 0.08], ['mod_filipino', 'Filipino & Vietnamese', 0.06],
      ['mod_yoruba', 'Black / African American', 0.06], ['mod_gujarati', 'Indian & South Asian American', 0.04],
      ['mod_athabaskan', 'Indigenous & Pacific Islander', 0.02],
    ],
  },

  // Canada (Statistics Canada 2021 Census + 2025 updates, 4 regions)
  {
    id: 'm2026_ca_toronto', rawKey: 'Canada_Toronto_Ontario_2026_Composite',
    display: 'Canada (Toronto & Ontario, 2026)', country: 'Canada',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 43.65, lon: -79.38, sourceKey: 'ca_2025',
    constituents: [
      ['mod_english', 'British & Irish Canadian', 0.34], ['mod_it_cam', 'Italian, Portuguese & EU Canadian', 0.18],
      ['mod_punjabi', 'South Asian Canadian (North/West)', 0.13], ['mod_han_south', 'Chinese & East Asian', 0.11],
      ['mod_yoruba', 'Black African & Caribbean Canadian', 0.075], ['mod_tamil', 'South Asian Canadian (South)', 0.07],
      ['mod_filipino', 'Filipino & SE Asian Canadian', 0.045], ['mod_lebanese', 'Arab & West Asian Canadian', 0.03],
      ['mod_athabaskan', 'Indigenous Canadian', 0.02],
    ],
  },
  {
    id: 'm2026_ca_montreal', rawKey: 'Canada_Montreal_Quebec_2026_Composite',
    display: 'Canada (Montreal & Quebec, 2026)', country: 'Canada',
    macroGroup: 'Romance', subgroup: 'Gallo-Romance (French & Walloon)', worldScope: 'americas',
    lat: 45.5, lon: -73.57, sourceKey: 'ca_2025',
    constituents: [
      ['mod_fr_norm', 'French-Canadian Majority', 0.62], ['mod_english', 'British, Irish & Italian Quebecois', 0.14],
      ['mod_moroccan', 'Maghrebi & Arab Canadian', 0.065], ['mod_yoruba', 'Haitian & Sub-Saharan African', 0.065],
      ['mod_han_south', 'Chinese, Vietnamese & South Asian', 0.05], ['mod_spanish', 'Latin American Canadian', 0.03],
      ['mod_athabaskan', 'Indigenous First Nations', 0.03],
    ],
  },
  {
    id: 'm2026_ca_vancouver', rawKey: 'Canada_Vancouver_BC_2026_Composite',
    display: 'Canada (Vancouver & British Columbia, 2026)', country: 'Canada',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 49.28, lon: -123.12, sourceKey: 'ca_2025',
    constituents: [
      ['mod_english', 'British & European Canadian', 0.54], ['mod_han_south', 'Chinese & East Asian (~22%)', 0.22],
      ['mod_punjabi', 'South Asian / Punjabi Canadian (~12%)', 0.12], ['mod_filipino', 'Filipino & SE Asian', 0.06],
      ['mod_athabaskan', 'Indigenous First Nations', 0.06],
    ],
  },
  {
    id: 'm2026_ca_prairies', rawKey: 'Canada_Prairies_2026_Composite',
    display: 'Canada (Prairies & North, 2026)', country: 'Canada',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'americas',
    lat: 52.13, lon: -106.67, sourceKey: 'ca_2025',
    constituents: [
      ['mod_english', 'British Canadian', 0.34], ['mod_german', 'German & Scandinavian Canadian', 0.18],
      ['mod_ukrainian', 'Ukrainian & Polish Canadian', 0.14], ['mod_athabaskan', 'Indigenous & Metis', 0.14],
      ['mod_punjabi', 'South Asian Canadian', 0.08], ['mod_filipino', 'Filipino & East Asian Canadian', 0.07],
      ['mod_yoruba', 'Black & Arab Canadian', 0.05],
    ],
  },

  // Australia & New Zealand (3 regions)
  {
    id: 'm2026_au_east', rawKey: 'Australia_East_2026_Demographic_Composite',
    display: 'Australia (Sydney, Melbourne & East, 2026)', country: 'Australia',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -33.87, lon: 151.21, sourceKey: 'au_2025',
    constituents: [
      ['mod_english', 'English & Australian Heritage', 0.44], ['mod_irish', 'Irish & Scottish Australian', 0.16],
      ['mod_it_cam', 'Italian, Greek & Continental EU', 0.11], ['mod_han_south', 'Chinese & East Asian', 0.085],
      ['mod_gujarati', 'Indian & South Asian Australian', 0.065], ['mod_vietnamese', 'Vietnamese & Filipino', 0.055],
      ['mod_papuan', 'Aboriginal Australian (Sahul proxy)', 0.035], ['mod_lebanese', 'Lebanese & MENA', 0.025],
      ['mod_samoan', 'Maori & Pasifika Australian', 0.025],
    ],
  },
  {
    id: 'm2026_au_west', rawKey: 'Australia_West_North_2026_Composite',
    display: 'Australia (Perth & Western/Northern, 2026)', country: 'Australia',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -31.95, lon: 115.86, sourceKey: 'au_2025',
    constituents: [
      ['mod_english', 'British & Australian Heritage', 0.56], ['mod_irish', 'Irish, Scottish & Italian', 0.15],
      ['mod_papuan', 'Aboriginal Australian (Sahul proxy)', 0.08], ['mod_gujarati', 'Indian & South Asian', 0.07],
      ['mod_han_south', 'Chinese & Malaysian Australian', 0.07], ['mod_filipino', 'Filipino & SE Asian', 0.05],
      ['mod_samoan', 'Maori & Pasifika', 0.02],
    ],
  },
  {
    id: 'm2026_nz_avg', rawKey: 'New_Zealand_2026_Demographic_Composite',
    display: 'New Zealand (2026 Simulated Demographics)', country: 'New Zealand',
    macroGroup: 'Germanic', subgroup: 'Northwest Germanic (North Sea)', worldScope: 'southeast_asia',
    lat: -36.85, lon: 174.76, sourceKey: 'nz_2023',
    constituents: [
      ['mod_english', 'New Zealand European / Pakeha', 0.44], ['mod_samoan', 'Maori & Pasifika (normalized)', 0.22],
      ['mod_scottish', 'Scottish & Irish New Zealander', 0.16], ['mod_han_south', 'Chinese & East Asian', 0.075],
      ['mod_gujarati', 'Indian & South Asian New Zealander', 0.06], ['mod_filipino', 'Filipino & SE Asian', 0.03],
      ['mod_lebanese', 'MELAA & Other', 0.015],
    ],
  },

  // Gulf States, Israel & Singapore (5 hubs)
  {
    id: 'm2026_uae', rawKey: 'UAE_2026_Demographic_Composite',
    display: 'United Arab Emirates (2026 Resident Demographics)', country: 'United Arab Emirates',
    macroGroup: 'Indo-Aryan & Dardic', subgroup: 'Northwest Indo-Aryan & Dardic', worldScope: 'mena',
    lat: 24.45, lon: 54.37, sourceKey: 'uae_2024',
    constituents: [
      ['mod_gujarati', 'Indian Residents (North/West)', 0.24], ['mod_punjabi', 'Pakistani Residents (~17%)', 0.17],
      ['mod_tamil', 'Indian Residents (South/Kerala)', 0.14], ['mod_saudi', 'Emirati Gulf Arab Citizens (~12%)', 0.12],
      ['mod_egyptian', 'Egyptian & Levantine Arab Expatriates', 0.09], ['mod_bengali', 'Bangladeshi Residents (~7%)', 0.07],
      ['mod_filipino', 'Filipino Residents (~7%)', 0.07], ['mod_persian', 'Iranian Residents (~5%)', 0.05],
      ['mod_english', 'European & Western Expatriates (~5%)', 0.05],
    ],
  },
  {
    id: 'm2026_qatar', rawKey: 'Qatar_2026_Demographic_Composite',
    display: 'Qatar (2026 Resident Demographics)', country: 'Qatar',
    macroGroup: 'Indo-Aryan & Dardic', subgroup: 'Gangetic & Eastern Indo-Aryan', worldScope: 'mena',
    lat: 25.29, lon: 51.53, sourceKey: 'qa_2025',
    constituents: [
      ['mod_gujarati', 'Indian Residents (~24%)', 0.24], ['mod_bengali', 'Bangladeshi & Nepali (~24%)', 0.24],
      ['mod_egyptian', 'Arab Expatriates (Egyptian/Levantine)', 0.16], ['mod_saudi', 'Qatari Citizens (~12%)', 0.12],
      ['mod_punjabi', 'Pakistani Residents (~10%)', 0.10], ['mod_filipino', 'Filipino Residents (~10%)', 0.10],
      ['mod_luhya', 'East African & Western Expatriates', 0.04],
    ],
  },
  {
    id: 'm2026_saudi', rawKey: 'Saudi_Arabia_2026_Demographic_Composite',
    display: 'Saudi Arabia (2026 Resident Demographics)', country: 'Saudi Arabia',
    macroGroup: 'Arabian', subgroup: 'Arabian Peninsula', worldScope: 'mena',
    lat: 24.71, lon: 46.68, sourceKey: 'sa_2022', replacesBaseIds: ['mod_saudi'],
    constituents: [
      ['mod_saudi', 'Saudi Citizens (58.4%)', 0.584], ['mod_egyptian', 'Egyptian, Yemeni & Arab Expatriates', 0.14],
      ['mod_bengali', 'Bangladeshi Residents', 0.075], ['mod_gujarati', 'Indian Residents', 0.07],
      ['mod_punjabi', 'Pakistani Residents', 0.055], ['mod_filipino', 'Filipino & Indonesian Residents', 0.05],
      ['mod_amhara', 'Sudanese & Horn of Africa Residents', 0.026],
    ],
  },
  {
    id: 'm2026_israel', rawKey: 'Israel_2026_Demographic_Composite',
    display: 'Israel (2026 Simulated Demographics)', country: 'Israel',
    macroGroup: 'Levantine & Mesopotamian', subgroup: 'Levantine & Jewish Diaspora', worldScope: 'mena',
    lat: 32.08, lon: 34.78, sourceKey: 'il_2025',
    constituents: [
      ['mod_sephardic_jew', 'Mizrahi & Sephardic Jewish Israeli', 0.37],
      ['mod_ashkenazi_poland', 'Ashkenazi Jewish Israeli', 0.34],
      ['mod_palestinian', 'Arab Citizens of Israel (21.5%)', 0.215],
      ['mod_russian', 'Post-Soviet & Other Residents', 0.055], ['mod_amhara', 'Ethiopian Jewish Israeli', 0.02],
    ],
  },
  {
    id: 'm2026_singapore', rawKey: 'Singapore_2026_Demographic_Composite',
    display: 'Singapore (2026 Resident Demographics)', country: 'Singapore',
    macroGroup: 'Sinitic', subgroup: 'Southern Sinitic', worldScope: 'southeast_asia',
    lat: 1.35, lon: 103.82, sourceKey: 'sg_2025',
    constituents: [
      ['mod_han_south', 'Chinese Singaporean (73.9%)', 0.739], ['mod_javanese', 'Malay Singaporean (13.5%)', 0.135],
      ['mod_tamil', 'Indian Singaporean (9.0%)', 0.09], ['mod_english', 'Eurasian & Other (3.6%)', 0.036],
    ],
  },

  // South Africa, Brazil, Mexico & Argentina (6 regions)
  {
    id: 'm2026_za_gauteng', rawKey: 'South_Africa_National_2026_Composite',
    display: 'South Africa (Gauteng, KZN & National, 2026)', country: 'South Africa',
    macroGroup: 'Central & Southern Bantu', subgroup: 'Southern Bantu', worldScope: 'sub_saharan_africa',
    lat: -26.2, lon: 28.05, sourceKey: 'za_2022',
    constituents: [
      ['mod_xhosa', 'Black African / Southern Bantu (81.4%)', 0.818], ['mod_dutch', 'White Afrikaner/European', 0.065],
      ['mod_san', 'Coloured South African (Khoisan)', 0.045], ['mod_english', 'White & Coloured European', 0.035],
      ['mod_tamil', 'Indian / Asian South African (2.7%)', 0.027], ['mod_javanese', 'Cape Malay Component', 0.01],
    ],
  },
  {
    id: 'm2026_za_cape', rawKey: 'South_Africa_Western_Cape_2026_Composite',
    display: 'South Africa (Western Cape, 2026)', country: 'South Africa',
    macroGroup: 'Central & Southern Bantu', subgroup: 'Southern Bantu', worldScope: 'sub_saharan_africa',
    lat: -33.92, lon: 18.42, sourceKey: 'za_2022',
    constituents: [
      ['mod_xhosa', 'Black African & Bantu Component', 0.50], ['mod_dutch', 'Afrikaner & European Cape', 0.18],
      ['mod_san', 'Khoisan / Cape Coloured Component', 0.16], ['mod_english', 'British South African', 0.07],
      ['mod_javanese', 'Cape Malay / SE Asian Component', 0.05], ['mod_tamil', 'South Asian Component', 0.04],
    ],
  },
  {
    id: 'm2026_br_southeast', rawKey: 'Brazil_Southeast_2026_Composite',
    display: 'Brazil (Sao Paulo, Rio & South, 2026)', country: 'Brazil',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: -23.55, lon: -46.63, sourceKey: 'br_2022',
    constituents: [
      ['mod_portuguese', 'Iberian / Portuguese Brazilian', 0.46], ['mod_yoruba', 'Afro-Brazilian (West/Central)', 0.22],
      ['mod_it_ven', 'Italian Brazilian', 0.14], ['mod_karitiana', 'Indigenous Brazilian Component', 0.12],
      ['mod_german', 'German & Central European Brazilian', 0.045], ['mod_japanese', 'Japanese Brazilian (Nikkei)', 0.015],
    ],
  },
  {
    id: 'm2026_br_northeast', rawKey: 'Brazil_Northeast_2026_Composite',
    display: 'Brazil (Bahia & Northeast, 2026)', country: 'Brazil',
    macroGroup: 'Romance', subgroup: 'Ibero-Romance & Basque', worldScope: 'americas',
    lat: -12.97, lon: -38.51, sourceKey: 'br_2022',
    constituents: [
      ['mod_portuguese', 'Iberian / Portuguese Brazilian', 0.48], ['mod_yoruba', 'Afro-Brazilian (West African)', 0.28],
      ['mod_karitiana', 'Indigenous Brazilian Component', 0.15], ['mod_luhya', 'Afro-Brazilian (Bantu)', 0.09],
    ],
  },
  {
    id: 'm2026_mx_central', rawKey: 'Mexico_2026_Demographic_Composite',
    display: 'Mexico (2026 Simulated Demographics)', country: 'Mexico',
    macroGroup: 'Mesoamerican', subgroup: 'Mesoamerican & Caribbean', worldScope: 'americas',
    lat: 19.43, lon: -99.13, sourceKey: 'mx_2020',
    constituents: [
      ['mod_zapotec', 'Indigenous Mesoamerican (Central/South)', 0.38], ['mod_spanish', 'Iberian / Castilian', 0.34],
      ['mod_maya', 'Indigenous Maya', 0.14], ['mod_es_and', 'Iberian / Andalusian', 0.10],
      ['mod_yoruba', 'Afro-Mexican (2.0% self-ID + admixed)', 0.04],
    ],
  },
  {
    id: 'm2026_ar_plata', rawKey: 'Argentina_2026_Demographic_Composite',
    display: 'Argentina (Buenos Aires & Rio de la Plata, 2026)', country: 'Argentina',
    macroGroup: 'Romance', subgroup: 'Italo-Romance & Sardinian', worldScope: 'americas',
    lat: -34.6, lon: -58.38, sourceKey: 'ar_2022',
    constituents: [
      ['mod_spanish', 'Spanish Argentine', 0.24], ['mod_quechua', 'Indigenous Andean / Mestizo', 0.22],
      ['mod_it_pie', 'Northern Italian Argentine', 0.21], ['mod_it_cam', 'Southern Italian Argentine', 0.17],
      ['mod_karitiana', 'Indigenous Guarani / South', 0.09], ['mod_es_gal', 'Galician, French & German', 0.05],
      ['mod_yoruba', 'Afro-Argentine Component', 0.02],
    ],
  },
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
    lastVerifiedDate: '2026-12-15',
    maintenanceNotes,
    compositeIds,
  };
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
    'm1900_adriatic_littoral', 'modern_1900', 'Trieste, Istria & Dalmatian Littoral (1900-1901)', 'europe', 'it_1901',
    'Historical benchmark combining 1900 Adriatic Littoral and 1901 ISTAT census tables prior to post-1945 population transfers.',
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

  // modern_2026 annual national statistical agency maintenance points
  makeMaintenanceEntry(
    'm2026_germany', 'modern_2026', 'Germany (National, NRW, Berlin, Bavaria/BW, North)', 'europe', 'de_2025',
    'Refresh each April after annual Destatis Mikrozensus Einwanderungsgeschichte press release.',
    ['m2026_de_avg', 'm2026_de_nrw', 'm2026_de_berlin', 'm2026_de_south', 'm2026_de_north'],
  ),
  makeMaintenanceEntry(
    'm2026_united_kingdom', 'modern_2026', 'United Kingdom (London, England, Scotland & Wales)', 'europe', 'uk_2025',
    'Refresh when ONS publishes updated annual ethnic group and country-of-birth estimates.',
    ['m2026_uk_london', 'm2026_uk_england', 'm2026_uk_scotland_wales'],
  ),
  makeMaintenanceEntry(
    'm2026_france', 'modern_2026', 'France (Ile-de-France, Provence/Rhone-Alpes, North/West)', 'europe', 'fr_2025',
    'Refresh each June following INSEE annual immigrant and second-generation origin tables.',
    ['m2026_fr_idf', 'm2026_fr_south', 'm2026_fr_north_west'],
  ),
  makeMaintenanceEntry(
    'm2026_netherlands', 'modern_2026', 'Netherlands', 'europe', 'nl_2025',
    'Refresh each spring from CBS StatLine herkomstland tables.',
    ['m2026_nl_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_belgium', 'modern_2026', 'Belgium', 'europe', 'be_2024',
    'Refresh each June when Statbel releases updated origin breakdown.',
    ['m2026_be_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_sweden', 'modern_2026', 'Sweden', 'europe', 'se_2025',
    'Refresh each March from SCB PxWeb FolkmForUrspCKMv2 table.',
    ['m2026_se_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_switzerland', 'modern_2026', 'Switzerland', 'europe', 'ch_2025',
    'Refresh annually from BFS STATPOP permanent resident population by migration status.',
    ['m2026_ch_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_austria', 'modern_2026', 'Austria', 'europe', 'at_2025',
    'Refresh each July following Statistik Austria Migration & Integration annual release.',
    ['m2026_at_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_spain', 'modern_2026', 'Spain', 'europe', 'es_2025',
    'Refresh each April from INE Annual Population Census foreign-born tables.',
    ['m2026_es_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_italy', 'modern_2026', 'Italy (Northern & Central Metro Belt)', 'europe', 'it_2024',
    'Refresh annually from ISTAT Demo resident foreign population tables.',
    ['m2026_it_north_center'],
  ),
  makeMaintenanceEntry(
    'm2026_united_states', 'modern_2026', 'United States (Northeast, Midwest/MN, South, Texas, California/West)', 'americas', 'us_2025',
    'Refresh each June following US Census Bureau Vintage annual characteristics release.',
    ['m2026_us_northeast', 'm2026_us_midwest', 'm2026_us_south', 'm2026_us_texas', 'm2026_us_west'],
  ),
  makeMaintenanceEntry(
    'm2026_canada', 'modern_2026', 'Canada (Toronto/ON, Montreal/QC, Vancouver/BC, Prairies)', 'americas', 'ca_2025',
    'Refresh when 2026 Census of Canada ethnic origin and visible minority releases publish.',
    ['m2026_ca_toronto', 'm2026_ca_montreal', 'm2026_ca_vancouver', 'm2026_ca_prairies'],
  ),
  makeMaintenanceEntry(
    'm2026_australia', 'modern_2026', 'Australia (East Coast & West/North)', 'southeast_asia', 'au_2025',
    'Refresh after ABS 2026 Census release; uses mod_papuan Sahul core proxy for Aboriginal Australian.',
    ['m2026_au_east', 'm2026_au_west'],
  ),
  makeMaintenanceEntry(
    'm2026_new_zealand', 'modern_2026', 'New Zealand', 'southeast_asia', 'nz_2023',
    'Refresh after next Stats NZ Census; uses mod_samoan Polynesian core proxy for Maori/Pasifika.',
    ['m2026_nz_avg'],
  ),
  makeMaintenanceEntry(
    'm2026_uae', 'modern_2026', 'United Arab Emirates', 'mena', 'uae_2024',
    'Track FCSC annual population total; expatriate nationality breakdown uses published consensus estimates.',
    ['m2026_uae'],
  ),
  makeMaintenanceEntry(
    'm2026_qatar', 'modern_2026', 'Qatar', 'mena', 'qa_2025',
    'Track Qatar NPC monthly/annual population total; nationality split uses published consensus estimates.',
    ['m2026_qatar'],
  ),
  makeMaintenanceEntry(
    'm2026_saudi_arabia', 'modern_2026', 'Saudi Arabia', 'mena', 'sa_2022',
    'Refresh from GASTAT annual mid-year Saudi vs non-Saudi resident statistics.',
    ['m2026_saudi'],
  ),
  makeMaintenanceEntry(
    'm2026_israel', 'modern_2026', 'Israel', 'mena', 'il_2025',
    'Refresh annually from Israel CBS Rosh Hashanah population summary.',
    ['m2026_israel'],
  ),
  makeMaintenanceEntry(
    'm2026_singapore', 'modern_2026', 'Singapore', 'southeast_asia', 'sg_2025',
    'Refresh each September from SingStat Population Trends release.',
    ['m2026_singapore'],
  ),
  makeMaintenanceEntry(
    'm2026_south_africa', 'modern_2026', 'South Africa (National/Gauteng & Western Cape)', 'sub_saharan_africa', 'za_2022',
    'Refresh annually from Stats SA Mid-Year Population Estimates.',
    ['m2026_za_gauteng', 'm2026_za_cape'],
  ),
  makeMaintenanceEntry(
    'm2026_brazil', 'modern_2026', 'Brazil (Southeast/South & Northeast)', 'americas', 'br_2022',
    'Refresh from IBGE PNAD Continua annual color/race updates.',
    ['m2026_br_southeast', 'm2026_br_northeast'],
  ),
  makeMaintenanceEntry(
    'm2026_mexico', 'modern_2026', 'Mexico', 'americas', 'mx_2020',
    'Refresh after Mexico Intercensal Survey 2025 release from INEGI.',
    ['m2026_mx_central'],
  ),
  makeMaintenanceEntry(
    'm2026_argentina', 'modern_2026', 'Argentina', 'americas', 'ar_2022',
    'Refresh from subsequent INDEC national census demographic tables.',
    ['m2026_ar_plata'],
  ),
];

export const ALTERNATIVE_MODERN_ERA_COUNTS = {
  modern_1900: MODERN_1900_SPECS.length,
  modern_2026: MODERN_2026_SPECS.length,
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
  const specs = era === 'modern_1900' ? MODERN_1900_SPECS : MODERN_2026_SPECS;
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

  const replacedIds = new Set<string>();
  for (let i = 0; i < specs.length; i++) {
    const rep = specs[i].replacesBaseIds;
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

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const src = PRIMARY_STATISTICAL_SOURCES[spec.sourceKey];
    const matched: { readonly item: DemographicConstituent; readonly pop: ModernPopulation }[] = [];
    let rawWeightSum = 0;

    for (let j = 0; j < spec.constituents.length; j++) {
      const tuple = spec.constituents[j];
      const pop = byId.get(tuple[0]);
      if (!pop || !Number.isFinite(tuple[2]) || tuple[2] <= 0) continue;
      matched.push({
        item: { sourceId: tuple[0], label: tuple[1], weight: tuple[2] },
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

    const coords = blendG25Vectors(resolved);
    const ySubcladeShares = blendYDnaShares(resolved);
    const normalizedConstituents: DemographicConstituent[] = resolved.map(r => ({
      sourceId: r.item.sourceId,
      label: r.item.label,
      weight: Math.round(r.normWeight * 10_000) / 10_000,
    }));

    const composite: AlternativeModernPopulation = {
      id: spec.id,
      rawKey: spec.rawKey,
      display: spec.display,
      country: spec.country,
      macroGroup: spec.macroGroup,
      subgroup: spec.subgroup,
      worldScope: spec.worldScope,
      lat: spec.lat,
      lon: spec.lon,
      ySubcladeShares,
      coords,
      alternativeEra: era,
      isDemographicComposite: true,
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
          constituents: [{ sourceId: r.item.sourceId, label: r.item.label, weight: 1 }],
        };
        output.push(stratum);
        stratumIdx++;
      }
    }
  }

  return output;
}
