import type {
  AncientCohort,
  CitationRecord,
  ContourSegment,
  GeoBounds,
  HaplogroupGranularity,
  HaplogroupKrigingResult,
  HaplogroupMapPoint,
  MapEpoch,
  MapPieSlice,
  MapRegionId,
  ModernPopulation,
  WorldScopeId,
} from './types.js';
import { isAlternativeModernComposite } from './alternativeModernEras.js';
import { G25_CITATIONS } from './citations.js';
import { MODERN_POPULATIONS } from './datasets.js';
import {
  computeMultiHaplogroupKriging,
  resolveHaplogroupCladeIds,
  type ScopedHaplogroupKeyEntry,
} from './haplogroups.js';
import { collapseCoLocatedAnchors, filterModernSurfaceAnchors, solveScalarKrigingGrid } from './kriging.js';
import {
  getAadrAncientMtDnaSites,
  getCoreModernMtDnaProfile,
  getCoreModernMtSubcladeShares,
  isMtDnaBaselinesLoaded,
  loadMtDnaBaselines,
  MTDNA_CORPUS_COUNTS,
  registerMtDnaBaselines,
  type AncientMtDnaSiteRecord,
  type ModernMtDnaProfileEntry,
  type MtDnaBaselinesProvider,
} from './mtdnaBaselinesRegistry.js';
import {
  getCachedLandMaskForEpoch,
  isEuropeanLandOutsideMena,
  MAP_REGION_BOUNDS,
  resolveSettlementEpoch,
} from './worldGeo.js';
import {
  filterIndigenousModernPopulations,
  filterModernByScope,
  getPeripheryScopes,
  isExcludedNonMenaCohort,
} from './worldScopes.js';

function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

/** Mandatory scientific caveat for uniparental maternal mtDNA geographic distributions. */
export const MTDNA_INTERPRETIVE_CAVEAT =
  'Mitochondrial DNA traces only a single direct maternal line (one ancestor out of 2^n biological ancestors n generations ago). Macro-clade and subclade maps summarize historical matrilineal continuity and female-mediated gene flow, never deterministic language, nationality, or ethnicity.';

/** Canonical macro-clade union covering PhyloTree Build 17 maternal roots across all 7 world regions. */
export const MTDNA_MACRO_CLADES = [
  'H',
  'HV',
  'V',
  'U',
  'K',
  'J',
  'T',
  'I',
  'W',
  'X',
  'N',
  'R',
  'L0',
  'L1',
  'L2',
  'L3',
  'M',
  'D',
  'C',
  'G',
  'Z',
  'A',
  'B',
  'F',
  'E',
  'P',
  'Q',
  'O',
  'S',
  'Other',
] as const;

export type MtDnaMacroClade = (typeof MTDNA_MACRO_CLADES)[number];

/**
 * Crossref-verified peer-reviewed mtDNA phylogeny, modern frequency, and sex-biased migration
 * bibliography complementing `G25_CITATIONS` and `HAPLOGROUP_CITATIONS`.
 */
export const MTDNA_CITATIONS: Readonly<Record<string, CitationRecord>> = {
  andrews1999: {
    id: 'andrews1999',
    authors: 'Andrews, R. M., Kubacka, I., Chinnery, P. F., ..., & Turnbull, D. M.',
    year: 1999,
    title: 'Reanalysis and revision of the Cambridge reference sequence for human mitochondrial DNA',
    journal: 'Nature Genetics',
    doi: '10.1038/13779',
    url: 'https://doi.org/10.1038/13779',
  },
  vanoven2009: {
    id: 'vanoven2009',
    authors: 'van Oven, M., & Kayser, M.',
    year: 2009,
    title: 'Updated comprehensive phylogenetic tree of global human mitochondrial DNA variation',
    journal: 'Human Mutation',
    doi: '10.1002/humu.20921',
    url: 'https://doi.org/10.1002/humu.20921',
  },
  vanoven2015: {
    id: 'vanoven2015',
    authors: 'van Oven, M.',
    year: 2015,
    title: 'PhyloTree Build 17: Growing the human mitochondrial DNA tree',
    journal: 'Forensic Science International: Genetics Supplement Series',
    doi: '10.1016/j.fsigss.2015.09.155',
    url: 'https://doi.org/10.1016/j.fsigss.2015.09.155',
  },
  soares2009: {
    id: 'soares2009',
    authors: 'Soares, P., Ermini, L., Thomson, N., ..., & Richards, M. B.',
    year: 2009,
    title: 'Correcting for Purifying Selection: An Improved Human Mitochondrial Molecular Clock',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/j.ajhg.2009.05.001',
    url: 'https://doi.org/10.1016/j.ajhg.2009.05.001',
  },
  behar2012: {
    id: 'behar2012',
    authors: 'Behar, D. M., van Oven, M., Rosset, S., ..., & Torroni, A.',
    year: 2012,
    title: 'A Copernican Reassessment of the Human Mitochondrial DNA Tree from its Root',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/j.ajhg.2012.03.002',
    url: 'https://doi.org/10.1016/j.ajhg.2012.03.002',
  },
  mishmar2003: {
    id: 'mishmar2003',
    authors: 'Mishmar, D., Ruiz-Pesini, E., Golik, P., ..., & Wallace, D. C.',
    year: 2003,
    title: 'Natural selection shaped regional mtDNA variation in humans',
    journal: 'Proceedings of the National Academy of Sciences',
    doi: '10.1073/pnas.0136972100',
    url: 'https://doi.org/10.1073/pnas.0136972100',
  },
  mallick2024aadr: {
    id: 'mallick2024aadr',
    authors: 'Mallick, S., Micco, A., Mah, M., ..., & Reich, D.',
    year: 2024,
    title: 'The Allen Ancient DNA Resource (AADR): a curated compendium of ancient human genomes',
    journal: 'Scientific Data',
    doi: '10.1038/s41597-024-03031-7',
    url: 'https://doi.org/10.1038/s41597-024-03031-7',
  },
  richards2000: {
    id: 'richards2000',
    authors: 'Richards, M., Macaulay, V., Hickey, E., ..., & Sykes, B.',
    year: 2000,
    title: 'Tracing European Founder Lineages in the Near Eastern mtDNA Pool',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/s0002-9297(07)62954-1',
    url: 'https://doi.org/10.1016/s0002-9297(07)62954-1',
  },
  achilli2004: {
    id: 'achilli2004',
    authors: 'Achilli, A., Rengo, C., Magri, C., ..., & Torroni, A.',
    year: 2004,
    title: 'The Molecular Dissection of mtDNA Haplogroup H Confirms That the Franco-Cantabrian Glacial Refuge Was a Major Source for the European Gene Pool',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/425590',
    url: 'https://doi.org/10.1086/425590',
  },
  torroni2006: {
    id: 'torroni2006',
    authors: 'Torroni, A., Achilli, A., Macaulay, V., Richards, M., & Bandelt, H. J.',
    year: 2006,
    title: 'Harvesting the fruit of the human mtDNA tree',
    journal: 'Trends in Genetics',
    doi: '10.1016/j.tig.2006.04.001',
    url: 'https://doi.org/10.1016/j.tig.2006.04.001',
  },
  roostalu2007: {
    id: 'roostalu2007',
    authors: 'Roostalu, U., Kutuev, I., Loogvali, E. L., ..., & Villems, R.',
    year: 2007,
    title: 'Origin and Expansion of Haplogroup H, the Dominant Human Mitochondrial DNA Lineage in West Eurasia',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msl173',
    url: 'https://doi.org/10.1093/molbev/msl173',
  },
  pala2012: {
    id: 'pala2012',
    authors: 'Pala, M., Olivieri, A., Achilli, A., ..., & Torroni, A.',
    year: 2012,
    title: 'Mitochondrial DNA Signals of Late Glacial Recolonization of Europe from Near Eastern Refugia',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/j.ajhg.2012.04.003',
    url: 'https://doi.org/10.1016/j.ajhg.2012.04.003',
  },
  olivieri2006: {
    id: 'olivieri2006',
    authors: 'Olivieri, A., Achilli, A., Pala, M., ..., & Torroni, A.',
    year: 2006,
    title: 'The mtDNA Legacy of the Levantine Early Upper Palaeolithic in Africa',
    journal: 'Science',
    doi: '10.1126/science.1135566',
    url: 'https://doi.org/10.1126/science.1135566',
  },
  malyarchuk2010: {
    id: 'malyarchuk2010',
    authors: 'Malyarchuk, B., Derenko, M., Denisova, G., & Kravtsova, O.',
    year: 2010,
    title: 'Mitogenomic Diversity in Tatars from the Volga-Ural Region of Russia',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msq065',
    url: 'https://doi.org/10.1093/molbev/msq065',
  },
  costa2013: {
    id: 'costa2013',
    authors: 'Costa, M. D., Pereira, J. B., Pala, M., ..., & Richards, M. B.',
    year: 2013,
    title: 'A substantial prehistoric European ancestry amongst Ashkenazi maternal lineages',
    journal: 'Nature Communications',
    doi: '10.1038/ncomms3543',
    url: 'https://doi.org/10.1038/ncomms3543',
  },
  brotherton2013: {
    id: 'brotherton2013',
    authors: 'Brotherton, P., Haak, W., Templeton, J., ..., & Cooper, A.',
    year: 2013,
    title: 'Neolithic mitochondrial haplogroup H genomes and the genetic origins of Europeans',
    journal: 'Nature Communications',
    doi: '10.1038/ncomms2656',
    url: 'https://doi.org/10.1038/ncomms2656',
  },
  brandt2013: {
    id: 'brandt2013',
    authors: 'Brandt, G., Haak, W., Adler, C. J., ..., & Alt, K. W.',
    year: 2013,
    title: 'Ancient DNA Reveals Key Stages in the Formation of Central European Mitochondrial Genetic Diversity',
    journal: 'Science',
    doi: '10.1126/science.1241844',
    url: 'https://doi.org/10.1126/science.1241844',
  },
  posth2016: {
    id: 'posth2016',
    authors: 'Posth, C., Renaud, G., Mittnik, A., ..., & Krause, J.',
    year: 2016,
    title: 'Pleistocene Mitochondrial Genomes Suggest a Single Major Dispersal of Non-Africans and a Late Glacial Population Turnover in Europe',
    journal: 'Current Biology',
    doi: '10.1016/j.cub.2016.01.037',
    url: 'https://doi.org/10.1016/j.cub.2016.01.037',
  },
  helgason2001: {
    id: 'helgason2001',
    authors: 'Helgason, A., Hickey, E., Goodacre, S., ..., & Stefansson, K.',
    year: 2001,
    title: 'mtDNA and the Islands of the North Atlantic: Estimating the Proportions of Norse and Gaelic Ancestry',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/318785',
    url: 'https://doi.org/10.1086/318785',
  },
  salas2002: {
    id: 'salas2002',
    authors: 'Salas, A., Richards, M., De la Fe, T., ..., & Bandelt, H. J.',
    year: 2002,
    title: 'The Making of the African mtDNA Landscape',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/344348',
    url: 'https://doi.org/10.1086/344348',
  },
  gonder2007: {
    id: 'gonder2007',
    authors: 'Gonder, M. K., Mortensen, H. M., Reed, F. A., de Sousa, A., & Tishkoff, S. A.',
    year: 2007,
    title: 'Whole-mtDNA Genome Sequence Analysis of Ancient African Lineages',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msl209',
    url: 'https://doi.org/10.1093/molbev/msl209',
  },
  behar2008: {
    id: 'behar2008',
    authors: 'Behar, D. M., Villems, R., Soodyall, H., ..., & Rosset, S.',
    year: 2008,
    title: 'The Dawn of Human Matrilineal Diversity',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/j.ajhg.2008.04.002',
    url: 'https://doi.org/10.1016/j.ajhg.2008.04.002',
  },
  chan2019: {
    id: 'chan2019',
    authors: 'Chan, E. K. F., Timmermann, A., Baldi, B. F., ..., & Hayes, V. M.',
    year: 2019,
    title: 'Human origins in a southern African palaeo-wetland and first migrations',
    journal: 'Nature',
    doi: '10.1038/s41586-019-1714-1',
    url: 'https://doi.org/10.1038/s41586-019-1714-1',
  },
  metspalu2004: {
    id: 'metspalu2004',
    authors: 'Metspalu, M., Kivisild, T., Metspalu, E., ..., & Villems, R.',
    year: 2004,
    title: 'Most of the extant mtDNA boundaries in South and Southwest Asia were likely shaped during the initial settlement of Eurasia',
    journal: 'BMC Genetics',
    doi: '10.1186/1471-2156-5-26',
    url: 'https://doi.org/10.1186/1471-2156-5-26',
  },
  palanichamy2004: {
    id: 'palanichamy2004',
    authors: 'Palanichamy, M. G., Sun, C., Agrawal, S., ..., & Zhang, Y. P.',
    year: 2004,
    title: 'Phylogeny of Mitochondrial DNA Macrohaplogroup N in India, Based on Complete Sequencing',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/425871',
    url: 'https://doi.org/10.1086/425871',
  },
  chandrasekar2009: {
    id: 'chandrasekar2009',
    authors: 'Chandrasekar, A., Kumar, S., Sreenath, J., ..., & Rao, V. R.',
    year: 2009,
    title: 'Updating Phylogeny of Mitochondrial DNA Macrohaplogroup M in India',
    journal: 'PLoS ONE',
    doi: '10.1371/journal.pone.0007447',
    url: 'https://doi.org/10.1371/journal.pone.0007447',
  },
  macaulay2005: {
    id: 'macaulay2005',
    authors: 'Macaulay, V., Hill, C., Achilli, A., ..., & Richards, M.',
    year: 2005,
    title: 'Single, Rapid Coastal Settlement of Asia Revealed by Analysis of Complete Mitochondrial Genomes',
    journal: 'Science',
    doi: '10.1126/science.1109792',
    url: 'https://doi.org/10.1126/science.1109792',
  },
  kong2006: {
    id: 'kong2006',
    authors: 'Kong, Q. P., Bandelt, H. J., Sun, C., ..., & Zhang, Y. P.',
    year: 2006,
    title: 'Updating the East Asian mtDNA phylogeny: a prerequisite for the identification of pathogenic mutations',
    journal: 'Human Molecular Genetics',
    doi: '10.1093/hmg/ddl130',
    url: 'https://doi.org/10.1093/hmg/ddl130',
  },
  derenko2007: {
    id: 'derenko2007',
    authors: 'Derenko, M., Malyarchuk, B., Grzybowski, T., ..., & Zakharov, I.',
    year: 2007,
    title: 'Phylogeographic Analysis of Mitochondrial DNA in Northern Asian Populations',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/522933',
    url: 'https://doi.org/10.1086/522933',
  },
  soares2008: {
    id: 'soares2008',
    authors: 'Soares, P., Trejaut, J. A., Loo, J. H., ..., & Richards, M.',
    year: 2008,
    title: 'Climate Change and Postglacial Human Dispersals in Southeast Asia',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msn068',
    url: 'https://doi.org/10.1093/molbev/msn068',
  },
  soares2011: {
    id: 'soares2011',
    authors: 'Soares, P., Rito, T., Trejaut, J., ..., & Richards, M. B.',
    year: 2011,
    title: 'Ancient Voyaging and Polynesian Origins',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1016/j.ajhg.2011.01.009',
    url: 'https://doi.org/10.1016/j.ajhg.2011.01.009',
  },
  malaspinas2016: {
    id: 'malaspinas2016',
    authors: 'Malaspinas, A. S., Westaway, M. C., Muller, C., ..., & Willerslev, E.',
    year: 2016,
    title: 'A genomic history of Aboriginal Australia',
    journal: 'Nature',
    doi: '10.1038/nature18299',
    url: 'https://doi.org/10.1038/nature18299',
  },
  tamm2007: {
    id: 'tamm2007',
    authors: 'Tamm, E., Kivisild, T., Reidla, M., ..., & Malhi, R. S.',
    year: 2007,
    title: 'Beringian Standstill and Spread of Native American Founders',
    journal: 'PLoS ONE',
    doi: '10.1371/journal.pone.0000829',
    url: 'https://doi.org/10.1371/journal.pone.0000829',
  },
  achilli2008: {
    id: 'achilli2008',
    authors: 'Achilli, A., Perego, U. A., Bravi, C. M., ..., & Torroni, A.',
    year: 2008,
    title: 'The Phylogeny of the Four Pan-American MtDNA Haplogroups: Implications for Evolutionary and Disease Studies',
    journal: 'PLoS ONE',
    doi: '10.1371/journal.pone.0001764',
    url: 'https://doi.org/10.1371/journal.pone.0001764',
  },
  perego2009: {
    id: 'perego2009',
    authors: 'Perego, U. A., Achilli, A., Angerhofer, N., ..., & Torroni, A.',
    year: 2009,
    title: 'Distinctive Paleo-Indian Migration Routes from Beringia Marked by Two Rare mtDNA Haplogroups',
    journal: 'Current Biology',
    doi: '10.1016/j.cub.2008.11.058',
    url: 'https://doi.org/10.1016/j.cub.2008.11.058',
  },
  llamas2016: {
    id: 'llamas2016',
    authors: 'Llamas, B., Fehren-Schmitz, L., Valverde, G., ..., & Cooper, A.',
    year: 2016,
    title: 'Ancient mitochondrial DNA provides high-resolution time scale of the peopling of the Americas',
    journal: 'Science Advances',
    doi: '10.1126/sciadv.1501385',
    url: 'https://doi.org/10.1126/sciadv.1501385',
  },
  goldberg2017: {
    id: 'goldberg2017',
    authors: 'Goldberg, A., Gunther, T., Rosenberg, N. A., & Jakobsson, M.',
    year: 2017,
    title: 'Ancient X chromosomes reveal contrasting sex bias in Neolithic and Bronze Age Eurasia',
    journal: 'Proceedings of the National Academy of Sciences',
    doi: '10.1073/pnas.1616392114',
    url: 'https://doi.org/10.1073/pnas.1616392114',
  },
  alves2000: {
    id: 'alves2000',
    authors: 'Alves-Silva, J., da Silva Santos, M., Guimaraes, P. E., ..., & Pena, S. D.',
    year: 2000,
    title: 'The Ancestry of Brazilian mtDNA Lineages',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/303004',
    url: 'https://doi.org/10.1086/303004',
  },
  carvalhosilva2001: {
    id: 'carvalhosilva2001',
    authors: 'Carvalho-Silva, D. R., Santos, F. R., Rocha, J., & Pena, S. D.',
    year: 2001,
    title: 'The Phylogeography of Brazilian Y-Chromosome Lineages',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/316931',
    url: 'https://doi.org/10.1086/316931',
  },
  bedoya2006: {
    id: 'bedoya2006',
    authors: 'Bedoya, G., Montoya, P., Garcia, J., ..., & Ruiz-Linares, A.',
    year: 2006,
    title: 'Admixture dynamics in Hispanics: A shift in the nuclear genetic ancestry of a South American population isolate',
    journal: 'Proceedings of the National Academy of Sciences',
    doi: '10.1073/pnas.0508716103',
    url: 'https://doi.org/10.1073/pnas.0508716103',
  },
  wang2008: {
    id: 'wang2008',
    authors: 'Wang, S., Ray, N., Rojas, W., ..., & Ruiz-Linares, A.',
    year: 2008,
    title: 'Geographic Patterns of Genome Admixture in Latin American Mestizos',
    journal: 'PLoS Genetics',
    doi: '10.1371/journal.pgen.1000037',
    url: 'https://doi.org/10.1371/journal.pgen.1000037',
  },
  wood2005: {
    id: 'wood2005',
    authors: 'Wood, E. T., Stover, D. A., Ehret, C., ..., & Hammer, M. F.',
    year: 2005,
    title: 'Contrasting patterns of Y chromosome and mtDNA variation in Africa: evidence for sex-biased demographic processes',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/sj.ejhg.5201408',
    url: 'https://doi.org/10.1038/sj.ejhg.5201408',
  },
  destrobisol2004: {
    id: 'destrobisol2004',
    authors: 'Destro-Bisol, G., Donati, F., Coia, V., ..., & Spedini, G.',
    year: 2004,
    title: 'Variation of Female and Male Lineages in Sub-Saharan Populations: the Importance of Sociocultural Factors',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msh186',
    url: 'https://doi.org/10.1093/molbev/msh186',
  },
  kayser2006: {
    id: 'kayser2006',
    authors: 'Kayser, M., Brauer, S., Cordaux, R., ..., & Stoneking, M.',
    year: 2006,
    title: 'Melanesian and Asian Origins of Polynesians: mtDNA and Y Chromosome Gradients Across the Pacific',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msl093',
    url: 'https://doi.org/10.1093/molbev/msl093',
  },
};

/** Landmark peer-reviewed sex-biased Y-DNA vs mtDNA migration citations. */
export const MTDNA_SEX_BIAS_CITATION_IDS: readonly string[] = [
  'goldberg2017',
  'helgason2001',
  'alves2000',
  'carvalhosilva2001',
  'bedoya2006',
  'wang2008',
  'wood2005',
  'destrobisol2004',
  'kayser2006',
];

/** Resolve an mtDNA citation ID across both MTDNA_CITATIONS and G25_CITATIONS. */
export function resolveMtDnaCitation(id: string): CitationRecord | undefined {
  if (Object.hasOwn(MTDNA_CITATIONS, id)) return MTDNA_CITATIONS[id];
  if (Object.hasOwn(G25_CITATIONS, id)) return G25_CITATIONS[id];
  return undefined;
}

type MacroSpecTuple = readonly [
  id: MtDnaMacroClade,
  label: string,
  color: string,
  ink: string,
  associatedLabel: string,
  geographicPeak: string,
  horizon: string,
  explanation: string,
  citationIds: readonly string[],
  worldScopes: readonly WorldScopeId[],
];

const RAW_MACRO_SPECS: readonly MacroSpecTuple[] = [
  ['H', 'H (rCRS / 2706A-7028C)', '#0f766e', '#ffffff', 'Dominant West Eurasian Maternal Clade', 'Western, Central & Northern Europe (~40-50%)', 'Late Glacial -> Bell Beaker & Pan-European expansion', 'Most frequent European maternal macro-haplogroup (including rCRS H2a2a1), expanding sharply after Neolithic and Bell Beaker horizons.', ['andrews1999', 'achilli2004', 'roostalu2007', 'brotherton2013'], ['europe', 'mena', 'south_asia', 'east_asia', 'global']],
  ['HV', 'HV (HV0 / 14766C)', '#0e7490', '#ffffff', 'Near Eastern & West Eurasian Pre-H/V Root', 'Iranian Plateau, Caucasus, Anatolia & Levant', 'Late Glacial Near East -> Neolithic West Eurasia', 'Ancestral sister clade linking Near Eastern HV* diversity with Western European pre-V (HV0).', ['torroni2006', 'richards2000', 'brandt2013'], ['europe', 'mena', 'global']],
  ['V', 'V (4580A / Atlantic-Saami)', '#38bdf8', '#010133', 'Atlantic Refugium & Arctic Saami Lineage', 'Cantabria/Basque (~12%) & Fennoscandian Saami (~36-42%)', 'Franco-Cantabrian Post-Glacial recolonization', 'Derived branch of HV0 reaching twin peaks in southwestern Atlantic Europe and northern Fennoscandian Saami populations.', ['torroni2006', 'achilli2004', 'malyarchuk2010'], ['europe', 'mena', 'global']],
  ['U', 'U (11467G-12308G)', '#991b1b', '#ffffff', 'Deep Paleolithic Eurasian, Steppe & Maghreb Root', 'Northern Europe (U5/U4), Maghreb (U6), Iran/South Asia (U7/U2)', 'Upper Paleolithic & Mesolithic WHG/EHG -> Holocene', 'Deep West and South Eurasian maternal macro-clade encompassing Mesolithic European U5/U4, Steppe U2e, North African U6, and Indo-Iranian U7/U2.', ['richards2000', 'posth2016', 'soares2009', 'olivieri2006'], ['europe', 'mena', 'south_asia', 'east_asia', 'global']],
  ['K', 'K (U8b / 9055A-10550G)', '#f59e0b', '#010133', 'Anatolian Farmer & Pan-European Maternal Clade', 'Europe (~6-10%), Anatolia & Ashkenazi Diaspora (~32%)', 'Anatolian Early Neolithic Farmer (EEF) dispersal', 'Phylogenetically nested within U8b; major Early European Farmer maternal lineage across Neolithic, Bronze Age, and modern West Eurasia.', ['richards2000', 'costa2013', 'brandt2013'], ['europe', 'mena', 'global']],
  ['J', 'J (295T-12612G)', '#7e22ce', '#ffffff', 'Near Eastern & Early European Farmer Clade', 'Arabia (J1b), Europe (J1c), Mediterranean (J2)', 'Late Glacial Near East -> Neolithic & Bronze Age', 'Major West Eurasian maternal lineage split between European farmer J1c, Arabian/Steppe J1b, and Mediterranean J2.', ['pala2012', 'richards2000', 'brandt2013'], ['europe', 'mena', 'global']],
  ['T', 'T (4917G-13368A)', '#be185d', '#ffffff', 'Near Eastern, Farmer & Steppe Maternal Clade', 'Europe (T2b), Steppe/Caucasus (T1a), Mediterranean (T2c)', 'Late Glacial Near East -> Neolithic & Steppe BA', 'Sister clade to J within JT, uniting Anatolian-derived T2b across Europe with Steppe-enriched T1a and Near Eastern T2c.', ['pala2012', 'richards2000', 'brandt2013'], ['europe', 'mena', 'east_asia', 'global']],
  ['I', 'I (1719A-4529T-10034C)', '#1d4ed8', '#ffffff', 'Northern European & Steppe-Associated Clade', 'Scandinavia, Britain, Steppe & Northern Europe (~3-5%)', 'Pontic-Caspian Steppe -> Corded Ware & Nordic BA', 'West Eurasian N1a1b branch showing elevated Bronze Age Steppe and Corded Ware maternal continuity across Northern Europe.', ['richards2000', 'olivieri2006', 'brandt2013'], ['europe', 'mena', 'global']],
  ['W', 'W (1243C-3505G-8994A)', '#15803d', '#ffffff', 'Steppe, Baltic-Finnic & Northwest South Asian Clade', 'Finland/Baltic (~6%), Caucasus & Northwest South Asia', 'Late Glacial West Eurasia -> Steppe & Indo-Iranian', 'N2 maternal lineage connecting Steppe Bronze Age horizons with modern Finnic, Caucasian, Iranian, and Northwest South Asian pools.', ['richards2000', 'metspalu2004', 'brandt2013'], ['europe', 'mena', 'south_asia', 'global']],
  ['X', 'X (6221C-6371T-13966G)', '#78350f', '#ffffff', 'West Eurasian X2b/c & North American X2a Clade', 'Druze/Levant, Orkney, Europe & Northeastern North America', 'Upper Paleolithic Eurasia & Terminal Pleistocene Americas', 'Rare pan-hemispheric N lineage comprising Near Eastern/European X2b-X2c alongside strictly indigenous North American X2a.', ['richards2000', 'perego2009', 'behar2012'], ['europe', 'mena', 'americas', 'global']],
  ['N', 'N (8701A-9540T-10873T)', '#84cc16', '#010133', 'Basal Non-African N1a (LBK Farmer) & East Asian N9/Y', 'Early Neolithic Europe (N1a), Levant/Arabia & East Asia (N9)', 'Out-of-Africa macro-root -> LBK Neolithic & East Asia', 'Primary non-African super-clade uniting hallmark Early Neolithic European N1a with East Asian and Okhotsk N9/Y.', ['palanichamy2004', 'brandt2013', 'kong2006'], ['europe', 'mena', 'east_asia', 'southeast_asia', 'global']],
  ['R', 'R (12705C / R0a-R30)', '#c084fc', '#010133', 'Arabian R0a & Autochthonous South Asian R5-R31', 'Arabian Peninsula (R0a ~22%) & India (R5/R6/R30 ~15%)', 'Early Out-of-Africa -> Southern Coastal Dispersal', 'Major N descendant spanning Arabian/Horn R0a and deep autochthonous Indian subcontinent lineages R5 through R31.', ['palanichamy2004', 'macaulay2005', 'behar2012'], ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'global']],
  ['L0', 'L0 (1048T-3516A-5442T)', '#713f12', '#ffffff', 'Deepest Basal Southern & East African Maternal Root', 'Southern African Khoisan (L0d/L0k ~86%) & East Africa (L0a)', 'Deepest modern human matrilineal root (~150-200 ka)', 'Deepest-branching human mitochondrial macro-clade, preserving ancient Khoe-San L0d/L0k and pan-East/Southern African L0a continuity.', ['behar2008', 'chan2019', 'gonder2007'], ['sub_saharan_africa', 'global']],
  ['L1', 'L1 (3666A-7055C-7389C)', '#ea580c', '#010133', 'Central African Forager (L1c) & West African (L1b)', 'Central African Rainforest (L1c ~64%) & West Africa (L1b)', 'Pleistocene Central & West African diversification', 'Ancient Sub-Saharan macro-clade splitting into West African L1b and Central African rainforest forager-enriched L1c.', ['salas2002', 'behar2008', 'destrobisol2004'], ['sub_saharan_africa', 'global']],
  ['L2', 'L2 (2416C-8206A-10115C)', '#065f46', '#ffffff', 'Pan-Sub-Saharan & Bantu Expansion Maternal Clade', 'West, Central, East & Southern Africa (~28-40%)', 'Holocene West African & Bantu maternal expansion', 'Most widespread Sub-Saharan maternal macro-haplogroup (led by L2a), tracking West African and Bantu demographic expansions.', ['salas2002', 'wood2005', 'alves2000'], ['sub_saharan_africa', 'americas', 'global']],
  ['L3', 'L3 (3594C / Out-of-Africa Root)', '#0369a1', '#ffffff', 'East/West African & Bantu L3e / Out-of-Africa Ancestor', 'East, West & Central/Southern Africa (~30-45%)', 'East African emergence (~60-70 ka) & Bantu L3e expansion', 'Parent clade of all non-African M and N lineages, remaining abundant across East Africa, West Africa, and Bantu-speaking Africa (L3e).', ['salas2002', 'soares2009', 'wood2005'], ['sub_saharan_africa', 'mena', 'americas', 'global']],
  ['M', 'M (10400T-14783C-15043A)', '#b45309', '#ffffff', 'Dominant South Asian, East/SEA M7-M9 & Horn M1', 'South Asia (~55-72%), East/Island SEA (M7) & Horn of Africa (M1)', 'Early Southern Coastal Out-of-Africa dispersal', 'Foundational non-African super-clade dominating South Asian maternal pools (M2-M6, M30), East/SEA M7-M9, and Northeast African M1.', ['chandrasekar2009', 'metspalu2004', 'macaulay2005'], ['south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'global']],
  ['D', 'D (4883T-5178A)', '#1e1b4b', '#ffffff', 'Northeast/East Asian D4 & Americas Founder D1/D4h3a', 'Japan/Korea (~34%), Mongolia/Siberia & Indigenous Americas', 'Pleistocene East Asia -> Beringia & Pan-American dispersal', 'Major M-derived maternal lineage peaking in Northeast Asia (D4) and contributing founder clades D1 and Pacific coastal D4h3a to the Americas.', ['kong2006', 'derenko2007', 'tamm2007', 'perego2009'], ['east_asia', 'americas', 'southeast_asia', 'global']],
  ['C', 'C (3552A-13263G-14318C)', '#f43f5e', '#010133', 'Siberian/Steppe C4-C5 & Americas Founder C1', 'Siberia/Mongolia (C4 ~30%) & South/North America (C1)', 'Pleistocene Northeast Asia -> Steppe & Americas', 'M8-derived macro-clade dominating Siberian and Eastern Steppe populations (C4/C5) and serving as a core Pan-American founder (C1).', ['derenko2007', 'tamm2007', 'llamas2016'], ['east_asia', 'americas', 'global']],
  ['G', 'G (4833G-5108C-14569A)', '#2dd4bf', '#010133', 'Northeast Asian, Tibetan & Japanese Maternal Clade', 'Tibet (~14%), Mongolia, Japan & Korea (~8-10%)', 'Upper Paleolithic & Holocene East/Northeast Asia', 'M12-sister maternal lineage concentrated across the Tibetan Plateau, Northeast China, Japan, Korea, and the Eastern Steppe.', ['kong2006', 'derenko2007'], ['east_asia', 'southeast_asia', 'global']],
  ['Z', 'Z (6752G-9090C-15784C)', '#64748b', '#ffffff', 'Siberian, Uralic, Saami & Northeast Asian Clade', 'Siberia, Volga-Ural, Finland & Saami (~4-8%)', 'Late Glacial Northeast Asia -> Uralic & Arctic corridor', 'Sister clade to C within CZ linking Siberian and East Asian populations with Uralic, Volga-Tatar, and Fennoscandian Saami maternal pools.', ['derenko2007', 'malyarchuk2010'], ['east_asia', 'europe', 'global']],
  ['A', 'A (663G-1736G-4824G)', '#22c55e', '#010133', 'Beringian/Americas Founder A2 & East Asian A4-A5', 'Arctic/Mesoamerica (A2 ~50-68%) & Tibet/East Asia (~8-16%)', 'Pleistocene East Asia -> Beringian Standstill -> Americas', 'Major N-derived lineage peaking in Arctic and Mesoamerican Indigenous populations (A2) alongside Tibetan and East Asian A4/A5.', ['kong2006', 'tamm2007', 'achilli2008'], ['east_asia', 'americas', 'global']],
  ['B', 'B (9-bp del / 16189C)', '#facc15', '#010133', 'Polynesian Motif B4a1a1, East/SEA B4-B5 & Andean B2', 'Polynesia (~90%), Island SEA (~24%) & Andes (B2 ~52%)', 'East/Southeast Asia -> Lapita Austronesian & Americas', 'R-derived macro-clade uniting Andean/Pan-American founder B2 with Southern Sinitic, Island SEA, and Polynesian B4a1a1.', ['soares2011', 'kong2006', 'achilli2008'], ['east_asia', 'southeast_asia', 'americas', 'global']],
  ['F', 'F (6392C-10310A-13928C)', '#fb923c', '#010133', 'Mainland Southeast Asian & Southern Sinitic Clade', 'Mainland SEA (~26%), Southern China (~22%) & Island SEA', 'Holocene Southern China & Southeast Asian expansions', 'R9-derived maternal clade peaking in Vietnamese, Thai, Kra-Dai, Austroasiatic, and Southern Han populations.', ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'south_asia', 'global']],
  ['E', 'E (7598A-13626T)', '#06b6d4', '#010133', 'Island Southeast Asian & Austronesian Maritime Clade', 'Borneo, Philippines, Taiwan, Indonesia & Mariana Islands', 'Postglacial Sundaland & Austronesian dispersal', 'M9-derived maternal haplogroup tracking postglacial Sundaland and Austronesian island expansions across Island SEA and Micronesia.', ['soares2008', 'soares2011'], ['southeast_asia', 'global']],
  ['P', 'P (15607G / Sahul Indigenous)', '#6d28d9', '#ffffff', 'Sahul, Papuan Highland & Aboriginal Australian Clade', 'Papua New Guinea Highlands (~41%) & Aboriginal Australia', 'Pleistocene Sahul settlement (~50 ka)', 'Autochthonous R-derived Sahul maternal clade shared between Highland Papuan and Aboriginal Australian lineages.', ['malaspinas2016', 'kayser2006'], ['southeast_asia', 'global']],
  ['Q', 'Q (4117C-5843G / Near Oceania)', '#a21caf', '#ffffff', 'Papuan, Melanesian & Near Oceanian Clade', 'Papua New Guinea (~45%), Melanesia & Eastern Indonesia', 'Pleistocene Near Oceania & Sahul continuity', 'M-derived maternal lineage dominating Papua New Guinea and Near Oceania prior to and alongside Lapita Austronesian admixture.', ['kayser2006', 'soares2011'], ['southeast_asia', 'global']],
  ['O', 'O (Sahul / Australian Aboriginal)', '#9a3412', '#ffffff', 'Endemic Aboriginal Australian Maternal Lineage', 'Northern & Central Aboriginal Australia', 'Pleistocene Sahul isolation (~50 ka)', 'Deep autochthonous N-derived maternal lineage endemic to Aboriginal Australian populations.', ['malaspinas2016', 'vanoven2009'], ['southeast_asia', 'global']],
  ['S', 'S (8404C / Australian Aboriginal)', '#3f6212', '#ffffff', 'Endemic Aboriginal Australian Maternal Lineage', 'Central & Western Aboriginal Australia', 'Pleistocene Sahul isolation (~50 ka)', 'Deep autochthonous N-derived maternal lineage endemic to Aboriginal Australian populations.', ['malaspinas2016', 'vanoven2015'], ['southeast_asia', 'global']],
  ['Other', 'L4-L6 / Unresolved / Other', '#475569', '#ffffff', 'Basal East African L4-L6 & Minor Residual Lineages', 'East Africa (L4-L6) & rare global basal lineages', 'Deep basal and trace maternal diversity', 'Residual category capturing basal East African L4/L5/L6 and rare unresolved macro calls.', ['vanoven2009', 'vanoven2015', 'behar2012', 'mishmar2003', 'mallick2024aadr'], ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas', 'global']],
];

/** Tier 1: All 30 canonical PhyloTree Build 17 maternal macro-haplogroups with unique WCAG AA swatches. */
export const MTDNA_MACRO_KEY: readonly ScopedHaplogroupKeyEntry[] = RAW_MACRO_SPECS.map(s => ({
  id: s[0],
  label: s[1],
  macroGroup: s[0],
  isMacro: true,
  synonyms: [s[0]],
  associatedLabel: s[4],
  geographicPeak: s[5],
  horizon: s[6],
  color: s[2],
  ink: s[3],
  explanation: s[7],
  citationIds: s[8],
  worldScopes: s[9],
}));

type SubcladeSpecTuple = readonly [
  id: string,
  label: string,
  macroGroup: MtDnaMacroClade,
  ancestralCluster: string,
  color: string,
  ink: string,
  associatedLabel: string,
  citationIds: readonly string[],
  worldScopes: readonly WorldScopeId[],
];

const RAW_SUBCLADE_SPECS: readonly SubcladeSpecTuple[] = [
  ['H1', 'H1 (3010A / Atlantic-European)', 'H', 'Atlantic & Glacial Refugia', '#0f766e', '#ffffff', 'Atlantic Iberian, Maghreb & Pan-European H1', ['achilli2004', 'brotherton2013'], ['europe', 'mena', 'global']],
  ['H2', 'H2 (rCRS / 1438A)', 'H', 'Steppe & Bronze Age Maternal', '#115e59', '#ffffff', 'Central/Eastern European & rCRS H2', ['andrews1999', 'roostalu2007'], ['europe', 'mena', 'global']],
  ['H3', 'H3 (6776C / Franco-Cantabrian)', 'H', 'Atlantic & Glacial Refugia', '#14b8a6', '#010133', 'Atlantic, Basque & Sardinian Refugium H3', ['achilli2004', 'torroni2006'], ['europe', 'mena', 'global']],
  ['H5', 'H5 (456T / Central European)', 'H', 'Early European Farmer (EEF)', '#0d9488', '#010133', 'Central European Neolithic & Bronze Age H5', ['brotherton2013', 'brandt2013'], ['europe', 'mena', 'global']],
  ['H6', 'H6 (3915A / Steppe-Eastern)', 'H', 'Steppe & Bronze Age Maternal', '#134e4a', '#ffffff', 'Steppe, Central Asian & Eastern European H6', ['roostalu2007', 'brandt2013'], ['europe', 'mena', 'east_asia', 'global']],
  ['H7', 'H7 (4793G / Mediterranean)', 'H', 'Near Eastern, Arabian & Mediterranean', '#047857', '#ffffff', 'Near Eastern, Aegean & Mediterranean H7', ['roostalu2007', 'richards2000'], ['europe', 'mena', 'global']],
  ['H-Other', 'H* (H4 / H10 / H11 / H13 / Basal H)', 'H', 'Steppe & Bronze Age Maternal', '#065f46', '#ffffff', 'Pan-West Eurasian H4, H10, H11, H13 & Basal H', ['achilli2004', 'roostalu2007'], ['europe', 'mena', 'south_asia', 'east_asia', 'global']],
  ['HV', 'HV* (Near East & Mediterranean)', 'HV', 'Near Eastern, Arabian & Mediterranean', '#0e7490', '#ffffff', 'Near Eastern, Iranian & South European HV*', ['torroni2006', 'richards2000'], ['europe', 'mena', 'south_asia', 'global']],
  ['HV0', 'HV0 (Pre-V / Western Europe)', 'HV', 'Atlantic & Glacial Refugia', '#0369a1', '#ffffff', 'Pre-V Western & Northern European HV0', ['torroni2006', 'brandt2013'], ['europe', 'mena', 'global']],
  ['V', 'V (4580A / Atlantic & Saami)', 'V', 'Atlantic & Glacial Refugia', '#38bdf8', '#010133', 'Atlantic Basque & Arctic Saami V', ['torroni2006', 'malyarchuk2010'], ['europe', 'mena', 'global']],
  ['U5a', 'U5a (EHG / Steppe / Nordic)', 'U', 'European Forager (WHG / EHG)', '#b91c1c', '#ffffff', 'Eastern Forager, Steppe & Nordic U5a', ['posth2016', 'brandt2013'], ['europe', 'east_asia', 'global']],
  ['U5b', 'U5b (WHG / Atlantic / Saami)', 'U', 'European Forager (WHG / EHG)', '#991b1b', '#ffffff', 'Western Forager, Atlantic & Saami U5b', ['posth2016', 'malyarchuk2010'], ['europe', 'global']],
  ['U4', 'U4 (EHG / Uralic / Balto-Slavic)', 'U', 'European Forager (WHG / EHG)', '#dc2626', '#ffffff', 'EHG, Volga-Uralic & Balto-Slavic U4', ['posth2016', 'malyarchuk2010'], ['europe', 'east_asia', 'global']],
  ['U2e', 'U2e (Yamnaya & Corded Ware Steppe)', 'U', 'Steppe & Bronze Age Maternal', '#7f1d1d', '#ffffff', 'EHG, Yamnaya & Corded Ware Steppe U2e', ['posth2016', 'brandt2013'], ['europe', 'east_asia', 'global']],
  ['U2-SAS', 'U2a/b/c (South Asian U2)', 'U', 'Indigenous South Asian', '#9f1239', '#ffffff', 'Autochthonous South Asian U2a, U2b & U2c', ['metspalu2004', 'palanichamy2004'], ['south_asia', 'mena', 'global']],
  ['U3', 'U3 (Near Eastern & Anatolian)', 'U', 'Near Eastern, Arabian & Mediterranean', '#be123c', '#ffffff', 'Near Eastern, Anatolian & Caucasus U3', ['richards2000', 'roostalu2007'], ['europe', 'mena', 'global']],
  ['U6', 'U6 (Maghreb / Amazigh)', 'U', 'Maghreb & North African', '#881337', '#ffffff', 'North African Amazigh & Canary Islands U6', ['olivieri2006'], ['mena', 'europe', 'global']],
  ['U7', 'U7 (Iranian Plateau & South Asia)', 'U', 'Near Eastern, Arabian & Mediterranean', '#e11d48', '#ffffff', 'Iranian Plateau, Caucasus & South Asian U7', ['metspalu2004', 'richards2000'], ['mena', 'south_asia', 'europe', 'global']],
  ['U8', 'U8 (Paleolithic U8a/c & Basal U)', 'U', 'European Forager (WHG / EHG)', '#701a75', '#ffffff', 'Paleolithic Eurasian U8a/c & Basal U', ['posth2016', 'soares2009'], ['europe', 'mena', 'global']],
  ['K1a', 'K1a (Anatolian EEF & Pan-European)', 'K', 'Early European Farmer (EEF)', '#d97706', '#010133', 'Early European Farmer & Ashkenazi K1a', ['richards2000', 'costa2013', 'brandt2013'], ['europe', 'mena', 'global']],
  ['K1b', 'K1b (Western & Central Europe)', 'K', 'Early European Farmer (EEF)', '#f59e0b', '#010133', 'Western & Central European K1b', ['richards2000', 'brandt2013'], ['europe', 'mena', 'global']],
  ['K1c', 'K1c (Central & Balkan Europe)', 'K', 'Early European Farmer (EEF)', '#b45309', '#ffffff', 'Central, Eastern European & Balkan K1c', ['richards2000', 'brandt2013'], ['europe', 'mena', 'global']],
  ['K2', 'K2 (European & Near Eastern)', 'K', 'Early European Farmer (EEF)', '#92400e', '#ffffff', 'Western/Central European & Diaspora K2', ['costa2013', 'richards2000'], ['europe', 'mena', 'global']],
  ['J1c', 'J1c (EEF & Pan-European)', 'J', 'Early European Farmer (EEF)', '#7e22ce', '#ffffff', 'Early European Farmer & Atlantic J1c', ['pala2012', 'brandt2013'], ['europe', 'mena', 'global']],
  ['J1b', 'J1b (Arabian, Caucasus & Steppe)', 'J', 'Near Eastern, Arabian & Mediterranean', '#6b21a8', '#ffffff', 'Near Eastern, Arabian & Steppe J1b', ['pala2012', 'richards2000'], ['mena', 'europe', 'south_asia', 'global']],
  ['J2', 'J2 (Mediterranean & Anatolian)', 'J', 'Near Eastern, Arabian & Mediterranean', '#9333ea', '#ffffff', 'Aegean, Anatolian & Adriatic J2a/J2b', ['pala2012', 'richards2000'], ['europe', 'mena', 'global']],
  ['T1a', 'T1a (Steppe & Near Eastern)', 'T', 'Steppe & Bronze Age Maternal', '#be185d', '#ffffff', 'Steppe Yamnaya, Caucasus & Near Eastern T1a', ['pala2012', 'brandt2013'], ['europe', 'mena', 'east_asia', 'global']],
  ['T2b', 'T2b (EEF & Pan-European)', 'T', 'Early European Farmer (EEF)', '#9d174d', '#ffffff', 'Early European Farmer & Pan-European T2b', ['pala2012', 'brandt2013'], ['europe', 'mena', 'global']],
  ['T2c', 'T2c (Near Eastern & Mediterranean)', 'T', 'Near Eastern, Arabian & Mediterranean', '#db2777', '#ffffff', 'Near Eastern, Caucasus & Mediterranean T2c', ['pala2012', 'richards2000'], ['mena', 'europe', 'global']],
  ['T2-Other', 'T2* (T2a / T2e / Basal T)', 'T', 'Near Eastern, Arabian & Mediterranean', '#831843', '#ffffff', 'West Eurasian T2a, T2e & Basal T', ['pala2012', 'richards2000'], ['europe', 'mena', 'global']],
  ['I', 'I (I1-I5 / Steppe & North Europe)', 'I', 'Steppe & Bronze Age Maternal', '#1d4ed8', '#ffffff', 'Steppe, Corded Ware & Nordic I1-I5', ['richards2000', 'brandt2013'], ['europe', 'mena', 'global']],
  ['W', 'W (W1-W6 / Steppe & NW South Asia)', 'W', 'Steppe & Bronze Age Maternal', '#15803d', '#ffffff', 'Steppe, Finnic & Northwest South Asian W', ['metspalu2004', 'brandt2013'], ['europe', 'mena', 'south_asia', 'global']],
  ['X2', 'X2* (West Eurasian X2b/c/d)', 'X', 'Early European Farmer (EEF)', '#78350f', '#ffffff', 'Levant & European West Eurasian X2b/c/d', ['perego2009', 'richards2000'], ['europe', 'mena', 'global']],
  ['X2a', 'X2a (Indigenous North America Founder)', 'X', 'Indigenous Americas Founders', '#15803d', '#ffffff', 'Indigenous Great Lakes & Plains North American Founder X2a', ['perego2009', 'tamm2007'], ['americas', 'global']],
  ['N1a', 'N1a/N1b (LBK Farmer & Near East)', 'N', 'Early European Farmer (EEF)', '#4d7c0f', '#ffffff', 'Early European Farmer LBK N1a & Near East N1b', ['brandt2013', 'costa2013'], ['europe', 'mena', 'global']],
  ['N9-Y', 'N9 / Y (East Asian & Okhotsk)', 'N', 'East Asian Core', '#84cc16', '#010133', 'East Asian, Jomon & Okhotsk N9a/N9b/Y', ['kong2006', 'derenko2007'], ['east_asia', 'southeast_asia', 'global']],
  ['N-Other', 'N* (N2 / N5 / N10 / N13 Basal N)', 'N', 'Other', '#3f6212', '#ffffff', 'Non-EEF Eurasian, South/East Asian & Australian N2, N5, N10, N13', ['vanoven2009', 'malaspinas2016'], ['east_asia', 'south_asia', 'southeast_asia', 'mena', 'global']],
  ['R0a', 'R0a (Arabian Peninsula & Horn)', 'R', 'Near Eastern, Arabian & Mediterranean', '#7c3aed', '#ffffff', 'Arabian Peninsula, Levant & Horn R0a', ['behar2012', 'richards2000'], ['mena', 'sub_saharan_africa', 'global']],
  ['R-SAS', 'R5-R8 / R30-R32 (Indigenous South Asian)', 'R', 'Indigenous South Asian', '#c084fc', '#010133', 'Autochthonous South Asian R5-R8 and R30-R32', ['palanichamy2004', 'macaulay2005'], ['south_asia', 'southeast_asia', 'mena', 'global']],
  ['R-Other', 'R* (East/SE Asian R9, Near East R2 & Sahul R14)', 'R', 'Other', '#6b21a8', '#ffffff', 'Non-South-Asian R9, R2, R11, R12, R14 & Basal R', ['vanoven2009', 'kong2006', 'malaspinas2016'], ['east_asia', 'southeast_asia', 'mena', 'global']],
  ['L0d-k', 'L0d / L0k (Southern African Khoisan)', 'L0', 'African Basal & Forager', '#713f12', '#ffffff', 'Deep Southern African Khoisan L0d & L0k', ['behar2008', 'chan2019'], ['sub_saharan_africa', 'global']],
  ['L0a-f', 'L0a / L0b / L0f (East-South Africa)', 'L0', 'African Basal & Forager', '#854d0e', '#ffffff', 'East, Central & Southern African L0a/L0f', ['gonder2007', 'salas2002'], ['sub_saharan_africa', 'global']],
  ['L1b', 'L1b (West African Niger-Congo)', 'L1', 'Niger-Congo & Bantu Maternal', '#ea580c', '#010133', 'West African Niger-Congo L1b', ['salas2002', 'wood2005'], ['sub_saharan_africa', 'global']],
  ['L1c', 'L1c (Central African Forager & Bantu)', 'L1', 'African Basal & Forager', '#c2410c', '#ffffff', 'Central African Rainforest Forager & Bantu L1c', ['destrobisol2004', 'behar2008'], ['sub_saharan_africa', 'global']],
  ['L2a', 'L2a (Pan-Sub-Saharan & Bantu)', 'L2', 'Niger-Congo & Bantu Maternal', '#065f46', '#ffffff', 'Pan-Sub-Saharan & Bantu Expansion L2a', ['salas2002', 'wood2005'], ['sub_saharan_africa', 'americas', 'global']],
  ['L2-Other', 'L2b-e (West & Central Africa)', 'L2', 'Niger-Congo & Bantu Maternal', '#166534', '#ffffff', 'West & Central African L2b, L2c, L2d & L2e', ['salas2002'], ['sub_saharan_africa', 'americas', 'global']],
  ['L3e', 'L3e (Bantu Expansion)', 'L3', 'Niger-Congo & Bantu Maternal', '#0369a1', '#ffffff', 'Bantu Expansion & Central/Southern African L3e', ['salas2002', 'wood2005'], ['sub_saharan_africa', 'americas', 'global']],
  ['L3-Other', 'L3b/d/f/h/x (East & West Africa)', 'L3', 'Niger-Congo & Bantu Maternal', '#075985', '#ffffff', 'East, Horn & West African L3b/d/f/h/x', ['salas2002', 'soares2009'], ['sub_saharan_africa', 'mena', 'americas', 'global']],
  ['L4-L6', 'L4 / L5 / L6 (Basal East Africa)', 'Other', 'African Basal & Forager', '#475569', '#ffffff', 'Deep Basal East African L4, L5 & L6', ['gonder2007', 'behar2012'], ['sub_saharan_africa', 'global']],
  ['M2-M6', 'M2-M6 / M30 (Indigenous South Asian)', 'M', 'Indigenous South Asian', '#b45309', '#ffffff', 'Autochthonous Indian Subcontinent M2-M6 & M30', ['chandrasekar2009', 'metspalu2004'], ['south_asia', 'southeast_asia', 'global']],
  ['M1', 'M1 (Horn of Africa & North Africa)', 'M', 'Maghreb & North African', '#9a3412', '#ffffff', 'Horn of Africa, Egypt & Maghreb M1', ['olivieri2006', 'gonder2007'], ['mena', 'sub_saharan_africa', 'global']],
  ['M7', 'M7 (East & Island Southeast Asia)', 'M', 'East Asian Core', '#ca8a04', '#010133', 'East & Island Southeast Asian M7a/M7b/M7c', ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'global']],
  ['M8-M9', 'M8 / M9a (Tibetan & Northeast Asia)', 'M', 'East Asian Core', '#a16207', '#ffffff', 'Tibetan Plateau M9a & Northeast Asian M8a', ['kong2006', 'derenko2007'], ['east_asia', 'south_asia', 'global']],
  ['M-Other', 'M* (Sahul M27/M42, SEA M71 & Basal M)', 'M', 'Other', '#78350f', '#ffffff', 'Non-South-Asian Sahul M27/M42, SE Asian M71 & Basal M', ['vanoven2009', 'malaspinas2016', 'soares2008'], ['southeast_asia', 'east_asia', 'global']],
  ['D1', 'D1 (Indigenous Americas Founder)', 'D', 'Indigenous Americas Founders', '#1e1b4b', '#ffffff', 'Pan-American Indigenous Founder D1', ['tamm2007', 'achilli2008'], ['americas', 'global']],
  ['D4', 'D4 (East & Northeast Asian Core)', 'D', 'East Asian Core', '#312e81', '#ffffff', 'East & Northeast Asian D4', ['kong2006', 'perego2009'], ['east_asia', 'global']],
  ['D4h3a', 'D4h3a (Pacific Coastal Americas Founder)', 'D', 'Indigenous Americas Founders', '#166534', '#ffffff', 'Pacific Coastal Indigenous Americas Founder D4h3a', ['perego2009', 'tamm2007'], ['americas', 'global']],
  ['D5', 'D5 (East & Southeast Asia)', 'D', 'East Asian Core', '#4338ca', '#ffffff', 'Southern Sinitic, Japanese & SEA D5', ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'global']],
  ['C1', 'C1 (Indigenous Americas Founder)', 'C', 'Indigenous Americas Founders', '#f43f5e', '#010133', 'Pan-American Indigenous Founder C1b/C1c/C1d', ['tamm2007', 'llamas2016'], ['americas', 'global']],
  ['C4-C5', 'C4 / C5 (Siberia & Eastern Steppe)', 'C', 'Siberian & Uralic Steppe', '#e11d48', '#ffffff', 'Siberian, Mongolic & Steppe C4, C5 & C7', ['derenko2007'], ['east_asia', 'europe', 'global']],
  ['G2', 'G2 / G3 (East Asia & Tibet)', 'G', 'East Asian Core', '#2dd4bf', '#010133', 'East/Northeast Asian & Tibetan G2/G3', ['kong2006', 'derenko2007'], ['east_asia', 'southeast_asia', 'global']],
  ['Z', 'Z (Z1 / Z3 Siberian & Uralic)', 'Z', 'Siberian & Uralic Steppe', '#64748b', '#ffffff', 'Siberian, Uralic & Saami Z1/Z3', ['derenko2007', 'malyarchuk2010'], ['east_asia', 'europe', 'global']],
  ['A2', 'A2 (Indigenous Americas Founder)', 'A', 'Indigenous Americas Founders', '#22c55e', '#010133', 'Arctic, Mesoamerican & Pan-American A2', ['tamm2007', 'achilli2008'], ['americas', 'global']],
  ['A-EAS', 'A4 / A5 (East & Northeast Asia)', 'A', 'East Asian Core', '#16a34a', '#010133', 'East Asian, Tibetan & Northeast Asian A4/A5', ['kong2006', 'derenko2007'], ['east_asia', 'global']],
  ['B2', 'B2 (Indigenous Americas Founder)', 'B', 'Indigenous Americas Founders', '#facc15', '#010133', 'Andean, Mesoamerican & Pan-American B2', ['tamm2007', 'achilli2008'], ['americas', 'global']],
  ['B4', 'B4 (Polynesian B4a1a1 & East/SEA)', 'B', 'East Asian Core', '#eab308', '#010133', 'Southern Sinitic, Island SEA & Polynesian B4', ['soares2011', 'kong2006'], ['east_asia', 'southeast_asia', 'global']],
  ['B5', 'B5 (East & Mainland SEA)', 'B', 'East Asian Core', '#ca8a04', '#010133', 'Mainland Southeast Asian & Sinitic B5', ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'global']],
  ['F1', 'F1-F4 (Southeast Asia & South China)', 'F', 'East Asian Core', '#fb923c', '#010133', 'Mainland/Island SEA & Southern Sinitic F1-F4', ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'south_asia', 'global']],
  ['E1', 'E1 / E2 (Austronesian Island SEA)', 'E', 'Austronesian & Island SEA', '#06b6d4', '#010133', 'Island SEA, Taiwan & Micronesian E1/E2', ['soares2008', 'soares2011'], ['southeast_asia', 'global']],
  ['P', 'P (Sahul / Papuan & Aboriginal)', 'P', 'Sahul & Near Oceanian', '#6d28d9', '#ffffff', 'Sahul, Papuan Highland & Aboriginal Australian P', ['malaspinas2016', 'kayser2006'], ['southeast_asia', 'global']],
  ['Q', 'Q (Q1-Q3 / Near Oceanian Papuan)', 'Q', 'Sahul & Near Oceanian', '#a21caf', '#ffffff', 'Papuan & Melanesian Near Oceanian Q1-Q3', ['kayser2006', 'soares2011'], ['southeast_asia', 'global']],
  ['O', 'O (Australian Aboriginal Sahul)', 'O', 'Sahul & Near Oceanian', '#9a3412', '#ffffff', 'Endemic Aboriginal Australian O', ['malaspinas2016'], ['southeast_asia', 'global']],
  ['S', 'S (Australian Aboriginal Sahul)', 'S', 'Sahul & Near Oceanian', '#3f6212', '#ffffff', 'Endemic Aboriginal Australian S', ['malaspinas2016'], ['southeast_asia', 'global']],
  ['Other', 'Other / Unresolved Maternal Lineage', 'Other', 'Other', '#475569', '#ffffff', 'Unresolved or trace maternal lineage', ['vanoven2009', 'vanoven2015'], ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas', 'global']],
];

/** Tier 2: All 74 canonical PhyloTree Build 17 deep maternal subclades. */
export const MTDNA_SUBCLADE_KEY: readonly ScopedHaplogroupKeyEntry[] = RAW_SUBCLADE_SPECS.map(s => ({
  id: s[0],
  label: s[1],
  macroGroup: s[2],
  isMacro: false,
  synonyms: [s[0]],
  associatedLabel: s[6],
  geographicPeak: s[6],
  horizon: s[3],
  color: s[4],
  ink: s[5],
  explanation: `${s[6]} (macro-haplogroup ${s[2]}, historical cluster ${s[3]}).`,
  citationIds: s[7],
  worldScopes: s[8],
}));

const SUBCLADE_TO_MACRO_MAP = new Map<string, MtDnaMacroClade>(
  RAW_SUBCLADE_SPECS.map(s => [s[0], s[2]]),
);
const SUBCLADE_TO_ANCESTRAL_MAP = new Map<string, string>(
  RAW_SUBCLADE_SPECS.map(s => [s[0], s[3]]),
);

type AncestralSpecTuple = readonly [
  id: string,
  label: string,
  color: string,
  ink: string,
  subclades: readonly string[],
  citationIds: readonly string[],
  worldScopes: readonly WorldScopeId[],
];

const RAW_ANCESTRAL_SPECS: readonly AncestralSpecTuple[] = [
  ['European Forager (WHG / EHG)', 'European Forager (U5a + U5b + U4 + U8)', '#991b1b', '#ffffff', ['U5a', 'U5b', 'U4', 'U8'], ['posth2016', 'brandt2013'], ['europe', 'global']],
  ['Early European Farmer (EEF)', 'Early European Farmer (K + J1c + T2b + N1a + H5)', '#d97706', '#010133', ['N1a', 'K1a', 'K1b', 'K1c', 'K2', 'J1c', 'T2b', 'H5', 'X2'], ['brandt2013', 'brotherton2013', 'pala2012'], ['europe', 'mena', 'global']],
  ['Atlantic & Glacial Refugia', 'Atlantic & Glacial Refugia (H1 + H3 + V + HV0)', '#0f766e', '#ffffff', ['H1', 'H3', 'V', 'HV0'], ['achilli2004', 'torroni2006'], ['europe', 'mena', 'global']],
  ['Steppe & Bronze Age Maternal', 'Steppe & Bronze Age Maternal (U2e + T1a + I + W + H2/H6)', '#1d4ed8', '#ffffff', ['U2e', 'T1a', 'I', 'W', 'H6', 'H2', 'H-Other'], ['goldberg2017', 'brandt2013', 'roostalu2007'], ['europe', 'mena', 'east_asia', 'global']],
  ['Near Eastern, Arabian & Mediterranean', 'Near Eastern & Arabian (R0a + J1b/J2 + T2c + HV + U3/U7)', '#7e22ce', '#ffffff', ['R0a', 'J1b', 'J2', 'T2c', 'T2-Other', 'HV', 'U3', 'U7', 'H7'], ['richards2000', 'pala2012', 'roostalu2007'], ['mena', 'europe', 'south_asia', 'global']],
  ['Maghreb & North African', 'Maghreb & North African (U6 + M1)', '#881337', '#ffffff', ['U6', 'M1'], ['olivieri2006'], ['mena', 'sub_saharan_africa', 'global']],
  ['Indigenous South Asian', 'Indigenous South Asian (M2-M6 + U2-SAS + R-SAS)', '#b45309', '#ffffff', ['M2-M6', 'U2-SAS', 'R-SAS'], ['metspalu2004', 'palanichamy2004', 'chandrasekar2009'], ['south_asia', 'global']],
  ['East Asian Core', 'East Asian Core (D4/D5 + B4/B5 + F1 + M7-M9 + G2 + A-EAS)', '#1e1b4b', '#ffffff', ['D4', 'D5', 'B4', 'B5', 'F1', 'G2', 'M7', 'M8-M9', 'A-EAS', 'N9-Y'], ['kong2006', 'soares2008'], ['east_asia', 'southeast_asia', 'global']],
  ['Siberian & Uralic Steppe', 'Siberian & Uralic Steppe (C4-C5 + Z)', '#64748b', '#ffffff', ['C4-C5', 'Z'], ['derenko2007', 'malyarchuk2010'], ['east_asia', 'europe', 'global']],
  ['Austronesian & Island SEA', 'Austronesian & Island SEA (E1/E2)', '#06b6d4', '#010133', ['E1'], ['soares2008', 'soares2011'], ['southeast_asia', 'global']],
  ['Sahul & Near Oceanian', 'Sahul & Near Oceanian (P + Q + O + S)', '#6d28d9', '#ffffff', ['P', 'Q', 'O', 'S'], ['malaspinas2016', 'kayser2006'], ['southeast_asia', 'global']],
  ['African Basal & Forager', 'African Basal & Forager (L0 + L1c + L4-L6)', '#713f12', '#ffffff', ['L0d-k', 'L0a-f', 'L1c', 'L4-L6'], ['behar2008', 'chan2019', 'gonder2007', 'destrobisol2004'], ['sub_saharan_africa', 'global']],
  ['Niger-Congo & Bantu Maternal', 'Niger-Congo & Bantu Maternal (L2 + L3 + L1b)', '#065f46', '#ffffff', ['L2a', 'L2-Other', 'L3e', 'L3-Other', 'L1b'], ['salas2002', 'wood2005'], ['sub_saharan_africa', 'americas', 'global']],
  ['Indigenous Americas Founders', 'Indigenous Americas Founders (A2 + B2 + C1 + D1 + D4h3a + X2a)', '#22c55e', '#010133', ['A2', 'B2', 'C1', 'D1', 'D4h3a', 'X2a'], ['tamm2007', 'achilli2008', 'perego2009', 'llamas2016', 'alves2000', 'carvalhosilva2001', 'bedoya2006', 'wang2008'], ['americas', 'global']],
  ['Other', 'Other / Trace Maternal Clades', '#475569', '#ffffff', ['Other', 'N-Other', 'R-Other', 'M-Other'], ['vanoven2009', 'vanoven2015'], ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas', 'global']],
];

/** Tier 3: 15 historically attested maternal expansion clusters mirroring HAPLOGROUP_ANCESTRAL_KEY. */
export const MTDNA_ANCESTRAL_KEY: readonly ScopedHaplogroupKeyEntry[] = RAW_ANCESTRAL_SPECS.map(s => ({
  id: s[0],
  label: s[1],
  macroGroup: s[0],
  isMacro: false,
  synonyms: s[4],
  associatedLabel: s[1],
  geographicPeak: s[0],
  horizon: s[0],
  color: s[2],
  ink: s[3],
  explanation: `Aggregates canonical maternal subclades ${s[4].join(', ')} into the ${s[0]} historical expansion cluster.`,
  citationIds: s[5],
  worldScopes: s[6],
}));

const ENTRY_LOOKUP = new Map<string, ScopedHaplogroupKeyEntry>();
for (const list of [MTDNA_MACRO_KEY, MTDNA_SUBCLADE_KEY, MTDNA_ANCESTRAL_KEY]) {
  for (const e of list) {
    if (!ENTRY_LOOKUP.has(e.id.toLowerCase())) {
      ENTRY_LOOKUP.set(e.id.toLowerCase(), e);
    }
  }
}

/** Look up any canonical mtDNA macro, subclade, or ancestral-group entry by ID. */
export function getMtDnaEntry(id: string): ScopedHaplogroupKeyEntry | undefined {
  if (!id || typeof id !== 'string') return undefined;
  return ENTRY_LOOKUP.get(id.trim().toLowerCase());
}

/** Return the ordered mtDNA key entries filtered to a WorldScopeId (mirroring getHaplogroupKey). */
export function getMtDnaKey(
  granularity: HaplogroupGranularity,
  worldScope: WorldScopeId = 'global',
  includePeriphery = false,
): readonly ScopedHaplogroupKeyEntry[] {
  const full =
    granularity === 'macro'
      ? MTDNA_MACRO_KEY
      : granularity === 'ancestral'
        ? MTDNA_ANCESTRAL_KEY
        : MTDNA_SUBCLADE_KEY;
  if (worldScope === 'global') return full;
  const allowed = new Set<WorldScopeId>([worldScope]);
  if (includePeriphery) {
    for (const ps of getPeripheryScopes(worldScope)) allowed.add(ps);
  }
  return full.filter(e => e.worldScopes.some(s => allowed.has(s)));
}

/** Return periphery-only mtDNA key entries adjacent to a regional WorldScopeId. */
export function getPeripheryMtDnaKey(
  granularity: HaplogroupGranularity,
  worldScope: WorldScopeId,
): readonly ScopedHaplogroupKeyEntry[] {
  if (worldScope === 'global') return [];
  const coreIds = new Set(getMtDnaKey(granularity, worldScope, false).map(e => e.id));
  return getMtDnaKey(granularity, worldScope, true).filter(e => !coreIds.has(e.id));
}

const VALID_PHYLOTREE_TOKEN_RE = /^(?:HV|JT|[A-Z])(?:\d+[a-z0-9]*)?$/i;

const MACRO_BASAL_SUBCLADE_MAP: Readonly<Partial<Record<MtDnaMacroClade, string>>> = {
  H: 'H-Other',
  HV: 'HV',
  T: 'T2-Other',
  N: 'N-Other',
  R: 'R-Other',
  M: 'M-Other',
  L2: 'L2-Other',
  L3: 'L3-Other',
};

function normalizeSingleTokenToSubclade(rawTok: string): string | null {
  let t = rawTok.trim();
  if (!t || t === '..' || /^n\/?a$/i.test(t) || t === '-' || t.includes('?')) return null;
  // Fail closed on PhyloTree Build 17 multi-clade union apostrophe notation (e.g. L2'3'4'6, U2'3'4'7'8'9, H1'3, R9'F).
  if (t.includes("'")) return null;
  if (SUBCLADE_TO_MACRO_MAP.has(t)) return t;
  if (/^(?:r?CRS)$/i.test(t)) return 'H2';
  if (/^pre[- ]?hv/i.test(t)) return 'HV';
  if (/^pre[- ]?v(?:$|\d|\W)/i.test(t)) return 'HV0';
  if (/^pre[- ]?jt/i.test(t)) return 'Other';
  t = t.replace(/(?:[+(@*!]|_\d).*$/, '').trim();
  if (!t || !VALID_PHYLOTREE_TOKEN_RE.test(t)) return null;
  if (/^hv/i.test(t)) t = 'HV' + t.slice(2);
  else if (/^jt/i.test(t)) t = 'JT' + t.slice(2);
  else t = t[0].toUpperCase() + t.slice(1);

  if (/^JT/i.test(t)) return 'Other';
  if (/^HV0(?!\d)/i.test(t)) return 'HV0';
  if (/^HV/i.test(t)) return 'HV';
  if (/^V(?:\d|$)/i.test(t)) return 'V';
  if (/^H1(?!\d)/i.test(t)) return 'H1';
  if (/^H2(?!\d)/i.test(t)) return 'H2';
  if (/^H3(?!\d)/i.test(t)) return 'H3';
  if (/^H5(?!\d)/i.test(t)) return 'H5';
  if (/^H6(?!\d)/i.test(t)) return 'H6';
  if (/^H7(?!\d)/i.test(t)) return 'H7';
  if (/^H(?:\d|$)/i.test(t)) return 'H-Other';

  if (/^U5a/i.test(t)) return 'U5a';
  if (/^U5b/i.test(t)) return 'U5b';
  if (/^U5(?!\d)/i.test(t)) return 'U5a';
  if (/^U4(?!\d)/i.test(t)) return 'U4';
  if (/^U2e/i.test(t)) return 'U2e';
  if (/^U2[abc]/i.test(t)) return 'U2-SAS';
  if (/^U2(?!\d)/i.test(t)) return 'U2e';
  if (/^U3(?!\d)/i.test(t)) return 'U3';
  if (/^U6(?!\d)/i.test(t)) return 'U6';
  if (/^U7(?!\d)/i.test(t)) return 'U7';
  // Under PhyloTree Build 17, only U8b1b equates to haplogroup K; U8b and U8b1a remain non-K U8.
  if (/^U8b1b/i.test(t)) return 'K1a';
  if (/^U(?:\d|$)/i.test(t)) return 'U8';

  if (/^K1a/i.test(t)) return 'K1a';
  if (/^K1b/i.test(t)) return 'K1b';
  if (/^K1c/i.test(t)) return 'K1c';
  if (/^K2(?!\d)/i.test(t)) return 'K2';
  if (/^K(?:\d|$)/i.test(t)) return 'K1a';

  if (/^J1c/i.test(t)) return 'J1c';
  if (/^J1b/i.test(t)) return 'J1b';
  if (/^J2(?!\d)/i.test(t)) return 'J2';
  if (/^J(?:\d|$)/i.test(t)) return 'J1c';

  if (/^T1(?!\d)/i.test(t)) return 'T1a';
  if (/^T2b/i.test(t)) return 'T2b';
  if (/^T2c/i.test(t)) return 'T2c';
  if (/^T(?:\d|$)/i.test(t)) return 'T2-Other';

  if (/^I(?:\d|$)/i.test(t)) return 'I';
  if (/^W(?:\d|$)/i.test(t)) return 'W';
  if (/^X2a/i.test(t)) return 'X2a';
  if (/^X(?:\d|$)/i.test(t)) return 'X2';

  if (/^N9(?!\d)|^Y(?:\d|$)/i.test(t)) return 'N9-Y';
  if (/^N1(?:[ab]|(?!\d))/i.test(t)) return 'N1a';
  if (/^N(?:\d|$)/i.test(t)) return 'N-Other';

  if (/^R0(?!\d)/i.test(t)) return 'R0a';
  if (/^R(?:[5678]|3[012])(?!\d)/i.test(t)) return 'R-SAS';
  if (/^R(?:\d|$)/i.test(t)) return 'R-Other';

  if (/^L0[dk]/i.test(t)) return 'L0d-k';
  if (/^L0(?!\d)/i.test(t)) return 'L0a-f';
  if (/^L1b/i.test(t)) return 'L1b';
  if (/^L1c/i.test(t)) return 'L1c';
  if (/^L1(?!\d)/i.test(t)) return 'L1b';
  if (/^L2a/i.test(t)) return 'L2a';
  if (/^L2(?!\d)/i.test(t)) return 'L2-Other';
  if (/^L3e/i.test(t)) return 'L3e';
  if (/^L3(?!\d)/i.test(t)) return 'L3-Other';
  if (/^L[456](?!\d)/i.test(t)) return 'L4-L6';
  if (/^L(?:\d|$)/i.test(t)) return 'Other';

  if (/^M1(?!\d)/i.test(t)) return 'M1';
  if (/^M7(?!\d)/i.test(t)) return 'M7';
  if (/^M[89](?!\d)/i.test(t)) return 'M8-M9';
  if (/^M(?:[23456]|18|3[0-9]|4[019]|5[02378]|65)(?!\d)/i.test(t)) return 'M2-M6';
  if (/^M(?:\d|$)/i.test(t)) return 'M-Other';

  if (/^D1(?!\d)/i.test(t)) return 'D1';
  if (/^D4h3a/i.test(t)) return 'D4h3a';
  if (/^D5(?!\d)/i.test(t)) return 'D5';
  if (/^D(?:\d|$)/i.test(t)) return 'D4';

  if (/^C1(?!\d)/i.test(t)) return 'C1';
  if (/^C(?:\d|$)/i.test(t)) return 'C4-C5';

  if (/^G(?:\d|$)/i.test(t)) return 'G2';
  if (/^Z(?:\d|$)/i.test(t)) return 'Z';

  if (/^A2(?!\d)/i.test(t)) return 'A2';
  if (/^A(?:\d|$)/i.test(t)) return 'A-EAS';

  if (/^B2(?!\d)/i.test(t)) return 'B2';
  if (/^B5(?!\d)/i.test(t)) return 'B5';
  if (/^B(?:\d|$)/i.test(t)) return 'B4';

  if (/^F(?:\d|$)/i.test(t)) return 'F1';
  if (/^E(?:\d|$)/i.test(t)) return 'E1';
  if (/^P(?:\d|$)/i.test(t)) return 'P';
  if (/^Q(?:\d|$)/i.test(t)) return 'Q';
  if (/^O(?:\d|$)/i.test(t)) return 'O';
  if (/^S(?:\d|$)/i.test(t)) return 'S';

  return null;
}

function parseRawMtDnaTokens(rawCall: string): readonly string[] | null {
  if (!rawCall || typeof rawCall !== 'string') return null;
  const trimmed = rawCall.trim();
  if (!trimmed || trimmed === '..' || /^n\/?a\b/i.test(trimmed) || trimmed.includes('?')) return null;
  const cleaned = trimmed.replace(/\s+\(\d+[^)]*\)/g, '').replace(/\s+or\s+/gi, '/');
  const tokens = cleaned
    .split(/[;/,]+/)
    .map(s => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const resolved: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const words = tokens[i].split(/\s+/);
    // Reject multi-word prose like "no data" or "not called"; only allow trailing parenthetical qualifiers.
    if (words.length > 1 && !words[1].startsWith('(')) return null;
    const sub = normalizeSingleTokenToSubclade(words[0]);
    if (!sub) return null;
    resolved.push(sub);
  }
  return resolved;
}

/**
 * Normalize a raw PhyloTree / AADR mtDNA call string (e.g. "rCRS", "U5a2+16294", "HV0+195", "L0d1a")
 * into its canonical PhyloTree Build 17 deep subclade ID, failing closed to `null` on invalid,
 * union-apostrophe, or conflicting calls (and falling back to basal macro-star rather than picking
 * `resolved[0]` on multi-subclade ambiguity such as `H1/H3`).
 */
export function normalizeMtDnaSubclade(rawCall: string): string | null {
  const resolved = parseRawMtDnaTokens(rawCall);
  if (!resolved || resolved.length === 0) return null;
  const firstMacro = SUBCLADE_TO_MACRO_MAP.get(resolved[0]);
  if (!firstMacro) return null;
  let allSameSub = true;
  for (let i = 1; i < resolved.length; i++) {
    if (SUBCLADE_TO_MACRO_MAP.get(resolved[i]) !== firstMacro) return null;
    if (resolved[i] !== resolved[0]) allSameSub = false;
  }
  if (allSameSub) return resolved[0];
  return MACRO_BASAL_SUBCLADE_MAP[firstMacro] ?? null;
}

/**
 * Resolve arbitrary mtDNA clade IDs (macro, subclade, ancestral cluster, or raw PhyloTree strings)
 * strictly into valid canonical IDs for the requested granularity tier, rolling up or expanding
 * across tiers so frequency Kriging and Era Shift never silently return all-zero grids.
 */
export function resolveMtDnaCladeIdsForGranularity(
  cladeIds: readonly string[],
  granularity: HaplogroupGranularity,
): readonly string[] {
  const allowedEntries = getMtDnaKey(granularity, 'global');
  const allowed = new Set<string>(allowedEntries.map(e => e.id));
  const ancestralById = new Map<string, ScopedHaplogroupKeyEntry>(
    MTDNA_ANCESTRAL_KEY.map(e => [e.id.toLowerCase(), e]),
  );
  const macroById = new Map<string, ScopedHaplogroupKeyEntry>(
    MTDNA_MACRO_KEY.map(e => [e.id.toLowerCase(), e]),
  );
  const subcladeById = new Map<string, ScopedHaplogroupKeyEntry>(
    MTDNA_SUBCLADE_KEY.map(e => [e.id.toLowerCase(), e]),
  );
  const out: string[] = [];
  const pushUnique = (id: string): void => {
    if (allowed.has(id) && !out.includes(id)) out.push(id);
  };

  for (let i = 0; i < cladeIds.length; i++) {
    const raw = cladeIds[i];
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();

    if (allowed.has(trimmed)) {
      pushUnique(trimmed);
      continue;
    }

    const ancEntry = ancestralById.get(lower);
    const macEntry = macroById.get(lower);
    const subEntry = subcladeById.get(lower);

    if (granularity === 'macro') {
      if (macEntry) {
        pushUnique(macEntry.id);
        continue;
      }
      if (subEntry) {
        pushUnique(subEntry.macroGroup);
        continue;
      }
      if (ancEntry) {
        for (let j = 0; j < ancEntry.synonyms.length; j++) {
          const m = SUBCLADE_TO_MACRO_MAP.get(ancEntry.synonyms[j]);
          if (m) pushUnique(m);
        }
        continue;
      }
    } else if (granularity === 'subclade') {
      if (subEntry) {
        pushUnique(subEntry.id);
        continue;
      }
      if (macEntry) {
        for (let j = 0; j < MTDNA_SUBCLADE_KEY.length; j++) {
          if (MTDNA_SUBCLADE_KEY[j].macroGroup === macEntry.id) {
            pushUnique(MTDNA_SUBCLADE_KEY[j].id);
          }
        }
        continue;
      }
      if (ancEntry) {
        for (let j = 0; j < ancEntry.synonyms.length; j++) {
          pushUnique(ancEntry.synonyms[j]);
        }
        continue;
      }
    } else {
      // granularity === 'ancestral'
      if (ancEntry) {
        pushUnique(ancEntry.id);
        continue;
      }
      if (subEntry) {
        const a = SUBCLADE_TO_ANCESTRAL_MAP.get(subEntry.id);
        if (a) pushUnique(a);
        continue;
      }
      if (macEntry) {
        for (let j = 0; j < MTDNA_SUBCLADE_KEY.length; j++) {
          if (MTDNA_SUBCLADE_KEY[j].macroGroup === macEntry.id) {
            const a = SUBCLADE_TO_ANCESTRAL_MAP.get(MTDNA_SUBCLADE_KEY[j].id);
            if (a) pushUnique(a);
          }
        }
        continue;
      }
    }

    const normSub = normalizeMtDnaSubclade(trimmed);
    if (!normSub) continue;
    if (granularity === 'subclade') {
      pushUnique(normSub);
    } else if (granularity === 'macro') {
      const m = SUBCLADE_TO_MACRO_MAP.get(normSub);
      if (m) pushUnique(m);
    } else {
      const a = SUBCLADE_TO_ANCESTRAL_MAP.get(normSub);
      if (a) pushUnique(a);
    }
  }

  return out;
}

/**
 * Normalize any raw mtDNA haplogroup call string into one of the 30 canonical macro-clades
 * (L0-L3, M, N, R, H, V, U, K, J, T, HV, W, X, I, A, B, C, D, F, G, Z, P, Q, E, O, S, Other),
 * or `null` when missing, uncertain, union-apostrophe, or macro-conflicting.
 */
export function normalizeMtDnaMacroClade(rawCall: string): MtDnaMacroClade | null {
  const resolved = parseRawMtDnaTokens(rawCall);
  if (!resolved || resolved.length === 0) return null;
  const firstMacro = SUBCLADE_TO_MACRO_MAP.get(resolved[0]);
  if (!firstMacro) return null;
  for (let i = 1; i < resolved.length; i++) {
    if (SUBCLADE_TO_MACRO_MAP.get(resolved[i]) !== firstMacro) return null;
  }
  return firstMacro;
}

/** Roll up canonical mtDNA subclade shares into normalized macro-haplogroup shares summing to 1. */
export function rollupMtSubcladesToMacro(
  shares: Readonly<Record<string, number>>,
): Readonly<Record<string, number>> {
  const acc = new Map<string, number>();
  let total = 0;
  for (const [k, v] of Object.entries(shares)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    const macro = SUBCLADE_TO_MACRO_MAP.get(k) ?? normalizeMtDnaMacroClade(k) ?? 'Other';
    acc.set(macro, (acc.get(macro) ?? 0) + v);
    total += v;
  }
  if (total <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of acc.entries()) {
    out[k] = v / total;
  }
  return out;
}

/** Roll up canonical mtDNA subclade shares into the 15 historically attested ancestral maternal clusters. */
export function rollupMtSubcladesToAncestral(
  shares: Readonly<Record<string, number>>,
): Readonly<Record<string, number>> {
  const acc = new Map<string, number>();
  let total = 0;
  for (const [k, v] of Object.entries(shares)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    const canonSub = SUBCLADE_TO_ANCESTRAL_MAP.has(k) ? k : (normalizeMtDnaSubclade(k) ?? 'Other');
    const anc = SUBCLADE_TO_ANCESTRAL_MAP.get(canonSub) ?? 'Other';
    acc.set(anc, (acc.get(anc) ?? 0) + v);
    total += v;
  }
  if (total <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of acc.entries()) {
    out[k] = v / total;
  }
  return out;
}

function resolveModernMtShares(
  pop: ModernPopulation,
): { readonly shares: Readonly<Record<string, number>>; readonly citationId: string } | null {
  if (pop.mtSubcladeShares && Object.keys(pop.mtSubcladeShares).length > 0) {
    return { shares: pop.mtSubcladeShares, citationId: pop.citationId ?? 'richards2000' };
  }
  if (isAlternativeModernComposite(pop) && Array.isArray(pop.constituents) && pop.constituents.length > 0) {
    const acc = new Map<string, number>();
    let totalW = 0;
    let firstCit = 'richards2000';
    for (let i = 0; i < pop.constituents.length; i++) {
      const c = pop.constituents[i];
      if (!Number.isFinite(c.weight) || c.weight <= 0) continue;
      const prof = getCoreModernMtDnaProfile(c.sourceId);
      if (!prof) continue;
      if (totalW === 0) firstCit = prof.citationId;
      totalW += c.weight;
      for (const [sub, v] of Object.entries(prof.shares)) {
        acc.set(sub, (acc.get(sub) ?? 0) + c.weight * v);
      }
    }
    if (totalW > 0) {
      const out: Record<string, number> = {};
      for (const [k, v] of acc.entries()) out[k] = v / totalW;
      return { shares: out, citationId: firstCit };
    }
  }
  const direct = getCoreModernMtDnaProfile(pop.id);
  if (direct) return { shares: direct.shares, citationId: direct.citationId };
  const stratumRec = pop as {
    readonly isConstituentStratum?: boolean;
    readonly constituents?: readonly { readonly sourceId: string }[];
  };
  if (
    stratumRec.isConstituentStratum &&
    Array.isArray(stratumRec.constituents) &&
    stratumRec.constituents.length === 1
  ) {
    const stratumProf = getCoreModernMtDnaProfile(stratumRec.constituents[0].sourceId);
    if (stratumProf) return { shares: stratumProf.shares, citationId: stratumProf.citationId };
  }
  return null;
}

function sharesToSortedSlices(
  rawShares: Readonly<Record<string, number>>,
  granularity: HaplogroupGranularity,
): readonly MapPieSlice[] {
  const rolled =
    granularity === 'macro'
      ? rollupMtSubcladesToMacro(rawShares)
      : granularity === 'ancestral'
        ? rollupMtSubcladesToAncestral(rawShares)
        : (() => {
            const acc = new Map<string, number>();
            let sum = 0;
            for (const [k, v] of Object.entries(rawShares)) {
              if (!Number.isFinite(v) || v <= 0) continue;
              const canon = SUBCLADE_TO_MACRO_MAP.has(k) ? k : (normalizeMtDnaSubclade(k) ?? 'Other');
              acc.set(canon, (acc.get(canon) ?? 0) + v);
              sum += v;
            }
            const out: Record<string, number> = {};
            if (sum > 0) {
              for (const [k, v] of acc.entries()) out[k] = v / sum;
            }
            return out;
          })();

  const slices: MapPieSlice[] = [];
  for (const [key, share] of Object.entries(rolled)) {
    if (share >= 0.005) slices.push({ key, share });
  }
  slices.sort((a, b) => b.share - a.share || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return slices;
}

export interface MtDnaMapOptions {
  readonly worldScope?: WorldScopeId;
  readonly includePeriphery?: boolean;
  readonly populations?: readonly ModernPopulation[];
  readonly cohorts?: readonly AncientCohort[];
  readonly extraModern?: readonly ModernPopulation[];
  readonly extraAncient?: readonly AncientCohort[];
  readonly gridSize?: { readonly cols: number; readonly rows: number };
}

/**
 * Mode 1 & Mode 2 (Haplogroups & Subclades / Ancestral): Compute georeferenced maternal mtDNA
 * pie points across any of the 5 epochs and any MapRegionId using real AADR v66.p1 PASS ancient
 * burials and peer-reviewed modern frequency baselines (mirroring computeHaplogroupMapPoints).
 */
export function computeMtDnaMapPoints(
  epoch: MapEpoch,
  granularity: HaplogroupGranularity = 'macro',
  region: MapRegionId = 'europe',
  options: MtDnaMapOptions = {},
): readonly HaplogroupMapPoint[] {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const padLon = (bounds.maxLon - bounds.minLon) * 0.14;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.14;
  const inBounds = (lon: number, lat: number): boolean =>
    safeRegion === 'world' ||
    (lon >= bounds.minLon - padLon &&
      lon <= bounds.maxLon + padLon &&
      lat >= bounds.minLat - padLat &&
      lat <= bounds.maxLat + padLat);

  const strictMenaOnly = options.worldScope === 'mena' && !options.includePeriphery;
  const pts: HaplogroupMapPoint[] = [];

  if (epoch === 'modern') {
    const baseMod = options.populations ?? MODERN_POPULATIONS;
    const rawMod =
      options.extraModern && options.extraModern.length > 0
        ? [...baseMod, ...options.extraModern]
        : baseMod;
    const filteredIndig = filterIndigenousModernPopulations(rawMod);
    const scopedMod =
      options.worldScope && options.worldScope !== 'global'
        ? filterModernByScope(filteredIndig, options.worldScope, Boolean(options.includePeriphery))
        : filteredIndig;

    for (let i = 0; i < scopedMod.length; i++) {
      const m = scopedMod[i];
      if (!inBounds(m.lon, m.lat)) continue;
      if (strictMenaOnly && (isExcludedNonMenaCohort(m) || isEuropeanLandOutsideMena(m.lon, m.lat))) {
        continue;
      }
      const resolved = resolveModernMtShares(m);
      if (!resolved) continue;
      const slices = sharesToSortedSlices(resolved.shares, granularity);
      if (slices.length === 0) continue;
      pts.push({
        id: m.id,
        display: m.display,
        country: m.country,
        lat: m.lat,
        lon: m.lon,
        n: m.n ?? 40,
        groupLabel: m.macroGroup,
        dateRange: isAlternativeModernComposite(m)
          ? m.alternativeEra === 'modern_2026'
            ? '2026 CE'
            : '~1900 CE'
          : 'Modern',
        citationId: resolved.citationId,
        slices,
        dominantClade: slices[0].key,
        dominantShare: slices[0].share,
      });
    }
    return pts;
  }

  // Ancient epoch: merge compiled real AADR v66.p1 PASS sites plus any caller-supplied mtDNA-enriched cohorts
  const allowedScopes =
    options.worldScope && options.worldScope !== 'global'
      ? new Set<WorldScopeId>([
          options.worldScope,
          ...(options.includePeriphery ? getPeripheryScopes(options.worldScope) : []),
        ])
      : null;

  const aadrSites: readonly AncientMtDnaSiteRecord[] = getAadrAncientMtDnaSites();
  for (let i = 0; i < aadrSites.length; i++) {
    const s = aadrSites[i];
    if (s.epoch !== epoch) continue;
    if (allowedScopes && !allowedScopes.has(s.worldScope)) continue;
    if (!inBounds(s.lon, s.lat)) continue;
    if (strictMenaOnly && isEuropeanLandOutsideMena(s.lon, s.lat)) continue;
    const slices = sharesToSortedSlices(s.mtSubcladeShares, granularity);
    if (slices.length === 0) continue;
    pts.push({
      id: s.id,
      display: s.display,
      country: s.country,
      lat: s.lat,
      lon: s.lon,
      n: s.n,
      groupLabel: s.country,
      dateRange: s.dateRange,
      citationId: s.citationId,
      slices,
      dominantClade: slices[0].key,
      dominantShare: slices[0].share,
    });
  }

  const extraAnc = [...(options.cohorts ?? []), ...(options.extraAncient ?? [])];
  for (let i = 0; i < extraAnc.length; i++) {
    const c = extraAnc[i];
    if (c.epoch !== epoch || !c.mtSubcladeShares) continue;
    if (allowedScopes && c.worldScope && !allowedScopes.has(c.worldScope)) continue;
    if (!inBounds(c.lon, c.lat)) continue;
    if (strictMenaOnly && (isExcludedNonMenaCohort(c) || isEuropeanLandOutsideMena(c.lon, c.lat))) {
      continue;
    }
    const slices = sharesToSortedSlices(c.mtSubcladeShares, granularity);
    if (slices.length === 0) continue;
    pts.push({
      id: c.id,
      display: c.display,
      country: c.region,
      lat: c.lat,
      lon: c.lon,
      n: c.n,
      groupLabel: c.parentGroup,
      dateRange: c.dateRange,
      citationId: c.citationId,
      slices,
      dominantClade: slices[0].key,
      dominantShare: slices[0].share,
    });
  }

  return pts;
}

/**
 * Mode 1 & Mode 2 Spatial Frequency Heatmap: Compute single- or multi-clade union maternal mtDNA
 * Ordinary Kriging heatmap (0% to 100%) mirroring `computeMultiHaplogroupKriging`.
 */
export function computeMultiMtDnaKriging(
  cladeIds: readonly string[],
  epoch: MapEpoch,
  granularity: HaplogroupGranularity = 'macro',
  region: MapRegionId = 'europe',
  options: MtDnaMapOptions = {},
): HaplogroupKrigingResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const activeClades = resolveMtDnaCladeIdsForGranularity(cladeIds, granularity);
  const cladeSet = new Set<string>(activeClades);
  const label = activeClades.join(' + ');

  const baseSettlement = resolveSettlementEpoch(epoch, options.populations ?? MODERN_POPULATIONS);
  const settlementEpoch =
    baseSettlement === 'modern' && options.extraModern && options.extraModern.length > 0
      ? resolveSettlementEpoch(epoch, options.extraModern)
      : baseSettlement;
  const gridSize =
    options.gridSize ?? (safeRegion === 'world' ? { cols: 120, rows: 72 } : { cols: 64, rows: 44 });

  if (activeClades.length === 0) {
    const bounds = MAP_REGION_BOUNDS[safeRegion];
    const landMask = getCachedLandMaskForEpoch(
      safeRegion,
      gridSize.cols,
      gridSize.rows,
      bounds,
      settlementEpoch,
    ).slice();
    const values = new Float32Array(gridSize.cols * gridSize.rows);
    for (let i = 0; i < values.length; i++) {
      values[i] = landMask[i] ? 0 : Number.NaN;
    }
    return {
      cladeId: '',
      cladeIds: [],
      epoch,
      granularity,
      region: safeRegion,
      bounds,
      cols: gridSize.cols,
      rows: gridSize.rows,
      values,
      landMask,
      minFreq: 0,
      maxFreq: 0,
      points: [],
      contours: [],
      contourStep: 0.1,
      elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
    };
  }

  const pts = computeMtDnaMapPoints(epoch, granularity, safeRegion, options);

  const scalarAnchors = pts.map(p => {
    let freq = 0;
    for (let j = 0; j < p.slices.length; j++) {
      if (cladeSet.has(p.slices[j].key)) freq += p.slices[j].share;
    }
    return {
      ...p,
      value: Math.max(0, Math.min(1, freq)),
    };
  });

  const screened =
    epoch === 'modern' ? filterModernSurfaceAnchors(scalarAnchors) : scalarAnchors;
  const collapsed = collapseCoLocatedAnchors(
    screened,
    a => a.value,
    'max',
    safeRegion === 'world' ? 0.9 : 0.45,
  );

  const solved = solveScalarKrigingGrid(
    collapsed.surfaceAnchors.map(a => ({
      lon: a.lon,
      lat: a.lat,
      value:
        typeof a.surfaceValue === 'number' && Number.isFinite(a.surfaceValue)
          ? a.surfaceValue
          : a.value,
      weight:
        typeof a.surfaceWeight === 'number' && Number.isFinite(a.surfaceWeight)
          ? a.surfaceWeight
          : Math.sqrt(Math.max(1, a.n ?? 1)),
    })),
    safeRegion,
    {
      maxScale: 1,
      clampMax: 1,
      gridSize,
      contourStepOverride: 0.1,
      worldScope: options.worldScope,
      epoch: settlementEpoch,
      atlanticBarrier: true,
    },
  );

  let minLand = Infinity;
  let maxLand = -Infinity;
  for (let i = 0; i < solved.values.length; i++) {
    if (solved.landMask[i]) {
      const val = Number.isFinite(solved.values[i]) ? Math.max(0, Math.min(1, solved.values[i])) : 0;
      solved.values[i] = val;
      if (val < minLand) minLand = val;
      if (val > maxLand) maxLand = val;
    } else {
      solved.values[i] = Number.NaN;
    }
  }

  return {
    cladeId: label,
    cladeIds: activeClades,
    epoch,
    granularity,
    region: safeRegion,
    bounds: solved.bounds,
    cols: solved.cols,
    rows: solved.rows,
    values: solved.values,
    landMask: solved.landMask,
    minFreq: Number.isFinite(minLand) ? minLand : 0,
    maxFreq: Number.isFinite(maxLand) ? maxLand : 0,
    points: collapsed.annotatedAnchors,
    contours: solved.contours,
    contourStep: solved.contourStep,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}

/** Convenience single-clade maternal mtDNA Kriging heatmap mirroring `computeHaplogroupKriging`. */
export function computeMtDnaKriging(
  cladeId: string,
  epoch: MapEpoch,
  granularity: HaplogroupGranularity = 'macro',
  region: MapRegionId = 'europe',
  options: MtDnaMapOptions = {},
): HaplogroupKrigingResult {
  return computeMultiMtDnaKriging([cladeId], epoch, granularity, region, options);
}

export interface MtDnaDiversityIndex {
  /** Fixed-alphabet normalized Shannon diversity H in [0, 1] (`-sum(p_i ln p_i) / ln(K_tier)`). */
  readonly shannonH: number;
  /** Pielou evenness J in [0, 1] (`-sum(p_i ln p_i) / ln(k_observed)`). */
  readonly pielouEvenness: number;
  /** Nei / Simpson maternal gene diversity H in [0, 1] (`1 - sum(p_i^2)`). */
  readonly neiH: number;
  /** Inverse Simpson effective haplogroup count (`1 / sum(p_i^2)`). */
  readonly effectiveClades: number;
  /** Number of non-zero maternal clades observed at the site. */
  readonly cladeCount: number;
}

/**
 * Compute bounded maternal haplogroup diversity indices (`0 <= shannonH <= 1` and `0 <= neiH <= 1`),
 * normalizing Shannon entropy against a fixed tier alphabet size (`maxClades`, default 30 macro-clades)
 * so small-n 2-clade sites never outrank cosmopolitan multi-clade populations, with scale-invariant
 * weight normalization preventing extreme-float (`1e308`) overflow.
 */
export function computeMtDnaDiversityIndex(
  shares: Readonly<Record<string, number>> | readonly MapPieSlice[],
  maxClades: number = MTDNA_MACRO_KEY.length,
): MtDnaDiversityIndex {
  const weights: number[] = [];
  let maxWeight = 0;
  if (Array.isArray(shares)) {
    for (let i = 0; i < shares.length; i++) {
      const v = shares[i].share;
      if (Number.isFinite(v) && v > 0) {
        weights.push(v);
        if (v > maxWeight) maxWeight = v;
      }
    }
  } else {
    for (const v of Object.values(shares)) {
      if (Number.isFinite(v) && v > 0) {
        weights.push(v);
        if (v > maxWeight) maxWeight = v;
      }
    }
  }

  const k = weights.length;
  if (k === 0 || maxWeight <= 0) {
    return { shannonH: 0, pielouEvenness: 0, neiH: 0, effectiveClades: 0, cladeCount: 0 };
  }
  if (k === 1) {
    return { shannonH: 0, pielouEvenness: 0, neiH: 0, effectiveClades: 1, cladeCount: 1 };
  }

  let scaledSum = 0;
  for (let i = 0; i < k; i++) {
    scaledSum += weights[i] / maxWeight;
  }
  if (!Number.isFinite(scaledSum) || scaledSum <= 0) {
    return { shannonH: 0, pielouEvenness: 0, neiH: 0, effectiveClades: 0, cladeCount: k };
  }

  let shannon = 0;
  let sumSq = 0;
  for (let i = 0; i < k; i++) {
    const p = (weights[i] / maxWeight) / scaledSum;
    if (p > 0) {
      shannon -= p * Math.log(p);
      sumSq += p * p;
    }
  }
  const fixedAlphabet = Math.max(
    k,
    Number.isFinite(maxClades) && maxClades >= 2 ? Math.floor(maxClades) : MTDNA_MACRO_KEY.length,
  );
  const shannonH = Math.max(0, Math.min(1, shannon / Math.log(fixedAlphabet)));
  const pielouEvenness = Math.max(0, Math.min(1, shannon / Math.log(k)));
  const neiH = Math.max(0, Math.min(1, 1 - sumSq));
  const effectiveClades = sumSq > 0 ? Math.round((1 / sumSq) * 100) / 100 : 1;

  return {
    shannonH: Math.round(shannonH * 10_000) / 10_000,
    pielouEvenness: Math.round(pielouEvenness * 10_000) / 10_000,
    neiH: Math.round(neiH * 10_000) / 10_000,
    effectiveClades,
    cladeCount: k,
  };
}

export interface MtDnaDiversitySitePoint {
  readonly id: string;
  readonly display: string;
  readonly country: string;
  readonly lon: number;
  readonly lat: number;
  readonly n: number;
  readonly shannonH: number;
  readonly neiH: number;
  readonly effectiveClades: number;
  readonly cladeCount: number;
  readonly citationId?: string;
}

export interface MtDnaDiversityMapResult {
  readonly epoch: MapEpoch;
  readonly granularity: HaplogroupGranularity;
  readonly metric: 'nei' | 'shannon';
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  /** Interpolated diversity H strictly bounded in [0, 1] on land and NaN on sea. */
  readonly values: Float32Array;
  readonly landMask: Uint8Array;
  readonly minValue: number;
  readonly maxValue: number;
  readonly meanDiversityH: number;
  readonly contours: readonly ContourSegment[];
  readonly points: readonly MtDnaDiversitySitePoint[];
  readonly caveat: string;
  readonly elapsedMs: number;
}

/**
 * Mode 3 (Diversity H): Compute spatial maternal haplogroup diversity (`0 <= H <= 1`) across
 * any epoch and region using Nei/Simpson (`nei`, default) or normalized Shannon (`shannon`) diversity.
 */
export function computeMtDnaDiversityMap(
  epoch: MapEpoch,
  region: MapRegionId = 'europe',
  options: MtDnaMapOptions & {
    readonly granularity?: HaplogroupGranularity;
    readonly metric?: 'nei' | 'shannon';
  } = {},
): MtDnaDiversityMapResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const granularity: HaplogroupGranularity = options.granularity ?? 'macro';
  const metric: 'nei' | 'shannon' = options.metric ?? 'nei';
  const pts = computeMtDnaMapPoints(epoch, granularity, safeRegion, options);

  const tierAlphabet =
    granularity === 'macro'
      ? MTDNA_MACRO_KEY.length
      : granularity === 'ancestral'
        ? MTDNA_ANCESTRAL_KEY.length
        : MTDNA_SUBCLADE_KEY.length;
  const divPoints: MtDnaDiversitySitePoint[] = pts.map(p => {
    const idx = computeMtDnaDiversityIndex(p.slices, tierAlphabet);
    return {
      id: p.id,
      display: p.display,
      country: p.country,
      lon: p.lon,
      lat: p.lat,
      n: p.n ?? 1,
      shannonH: idx.shannonH,
      neiH: idx.neiH,
      effectiveClades: idx.effectiveClades,
      cladeCount: idx.cladeCount,
      citationId: p.citationId,
    };
  });

  // Prefer well-sampled sites (n >= 5) when abundant so small-n burials do not bias Kriging diversity,
  // falling back to n >= 2 before including singletons.
  const strongSites = divPoints.filter(p => p.n >= 5);
  const multiIndiv = divPoints.filter(p => p.n >= 2);
  const krigingPool =
    strongSites.length >= 6 ? strongSites : multiIndiv.length >= 4 ? multiIndiv : divPoints;

  const collapsed = collapseCoLocatedAnchors(
    krigingPool.map(p => ({
      ...p,
      value: metric === 'shannon' ? p.shannonH : p.neiH,
    })),
    a => a.value,
    'mean',
    safeRegion === 'world' ? 1.0 : 0.5,
  );

  const gridSize =
    options.gridSize ?? (safeRegion === 'world' ? { cols: 120, rows: 72 } : { cols: 64, rows: 44 });
  const baseSettlement = resolveSettlementEpoch(epoch, options.populations ?? MODERN_POPULATIONS);
  const settlementEpoch =
    baseSettlement === 'modern' && options.extraModern && options.extraModern.length > 0
      ? resolveSettlementEpoch(epoch, options.extraModern)
      : baseSettlement;

  const solved = solveScalarKrigingGrid(
    collapsed.surfaceAnchors.map(a => ({
      lon: a.lon,
      lat: a.lat,
      value:
        typeof a.surfaceValue === 'number' && Number.isFinite(a.surfaceValue)
          ? a.surfaceValue
          : a.value,
      weight:
        typeof a.surfaceWeight === 'number' && Number.isFinite(a.surfaceWeight)
          ? a.surfaceWeight
          : Math.sqrt(Math.max(1, a.n ?? 1)),
    })),
    safeRegion,
    {
      maxScale: 1,
      clampMax: 1,
      gridSize,
      contourStepOverride: 0.15,
      worldScope: options.worldScope,
      epoch: settlementEpoch,
      atlanticBarrier: true,
    },
  );

  let sumLand = 0;
  let countLand = 0;
  let minLand = Infinity;
  let maxLand = -Infinity;
  for (let i = 0; i < solved.values.length; i++) {
    if (solved.landMask[i]) {
      const clamped = Number.isFinite(solved.values[i])
        ? Math.max(0, Math.min(1, solved.values[i]))
        : 0;
      solved.values[i] = clamped;
      sumLand += clamped;
      countLand++;
      if (clamped < minLand) minLand = clamped;
      if (clamped > maxLand) maxLand = clamped;
    } else {
      solved.values[i] = Number.NaN;
    }
  }

  return {
    epoch,
    granularity,
    metric,
    region: safeRegion,
    bounds: solved.bounds,
    cols: solved.cols,
    rows: solved.rows,
    values: solved.values,
    landMask: solved.landMask,
    minValue: countLand > 0 ? minLand : 0,
    maxValue: countLand > 0 ? maxLand : 0,
    meanDiversityH: countLand > 0 ? Math.round((sumLand / countLand) * 10_000) / 10_000 : 0,
    contours: solved.contours,
    points: divPoints,
    caveat: MTDNA_INTERPRETIVE_CAVEAT,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}

export interface SexBiasedContrastResult {
  readonly fromEpoch: MapEpoch;
  readonly toEpoch: MapEpoch;
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly yCladeLabel: string;
  readonly mtCladeLabel: string;
  /** Positive values indicate stronger paternal Y-DNA turnover; negative values indicate stronger maternal mtDNA shift. */
  readonly sexBiasDelta: Float32Array;
  readonly landMask: Uint8Array;
  readonly meanSexBiasDelta: number;
  readonly maxMaleBias: number;
  readonly maxFemaleBias: number;
  readonly caveat: string;
  readonly elapsedMs: number;
}

/**
 * Compute spatial Sex-Biased Y-DNA vs mtDNA Turnover Contrast (`deltaZ_Y - deltaZ_mt`)
 * across Natural Earth 1:50m land cells between two chronological epochs.
 */
export function computeSexBiasedContrastMap(
  fromEpoch: MapEpoch,
  toEpoch: MapEpoch,
  target: {
    readonly yCladeIds: readonly string[];
    readonly mtCladeIds: readonly string[];
    readonly granularity?: HaplogroupGranularity;
  },
  region: MapRegionId = 'europe',
  options: MtDnaMapOptions = {},
): SexBiasedContrastResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const granularity: HaplogroupGranularity = target.granularity ?? 'macro';
  const gridSize =
    options.gridSize ?? (safeRegion === 'world' ? { cols: 100, rows: 60 } : { cols: 56, rows: 38 });

  const resolvedY = resolveHaplogroupCladeIds(target.yCladeIds, granularity);
  const resolvedMt = resolveMtDnaCladeIdsForGranularity(target.mtCladeIds, granularity);
  if (resolvedY.length === 0 || resolvedMt.length === 0) {
    const emptyTotal = gridSize.cols * gridSize.rows;
    const emptyDelta = new Float32Array(emptyTotal);
    emptyDelta.fill(Number.NaN);
    return {
      fromEpoch,
      toEpoch,
      region: safeRegion,
      bounds: MAP_REGION_BOUNDS[safeRegion],
      cols: gridSize.cols,
      rows: gridSize.rows,
      yCladeLabel: resolvedY.join(' + '),
      mtCladeLabel: resolvedMt.join(' + '),
      sexBiasDelta: emptyDelta,
      landMask: new Uint8Array(emptyTotal),
      meanSexBiasDelta: 0,
      maxMaleBias: 0,
      maxFemaleBias: 0,
      caveat: MTDNA_INTERPRETIVE_CAVEAT,
      elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
    };
  }

  const yOpts = {
    gridSize,
    worldScope: options.worldScope,
    includePeriphery: options.includePeriphery,
    cohorts: options.cohorts,
    populations: options.populations,
    extraAncient: options.extraAncient,
    extraModern: options.extraModern,
  };
  const yFromRes = computeMultiHaplogroupKriging(
    resolvedY,
    fromEpoch,
    granularity,
    safeRegion,
    yOpts,
  );
  const yToRes = computeMultiHaplogroupKriging(
    resolvedY,
    toEpoch,
    granularity,
    safeRegion,
    yOpts,
  );
  const mtFrom = computeMultiMtDnaKriging(resolvedMt, fromEpoch, granularity, safeRegion, {
    ...options,
    gridSize,
  });
  const mtTo = computeMultiMtDnaKriging(resolvedMt, toEpoch, granularity, safeRegion, {
    ...options,
    gridSize,
  });

  const total = mtTo.cols * mtTo.rows;
  const sexBiasDelta = new Float32Array(total);
  const outLandMask = new Uint8Array(total);
  if (
    yFromRes.points.length === 0 ||
    yToRes.points.length === 0 ||
    mtFrom.points.length === 0 ||
    mtTo.points.length === 0
  ) {
    sexBiasDelta.fill(Number.NaN);
    return {
      fromEpoch,
      toEpoch,
      region: safeRegion,
      bounds: mtTo.bounds,
      cols: mtTo.cols,
      rows: mtTo.rows,
      yCladeLabel: resolvedY.join(' + '),
      mtCladeLabel: resolvedMt.join(' + '),
      sexBiasDelta,
      landMask: outLandMask,
      meanSexBiasDelta: 0,
      maxMaleBias: 0,
      maxFemaleBias: 0,
      caveat: MTDNA_INTERPRETIVE_CAVEAT,
      elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
    };
  }
  const yFrom = yFromRes.values;
  const yTo = yToRes.values;
  let sum = 0;
  let cnt = 0;
  let maxMaleBias = -Infinity;
  let maxFemaleBias = Infinity;

  for (let i = 0; i < total; i++) {
    if (
      !mtTo.landMask[i] ||
      !Number.isFinite(yTo[i]) ||
      !Number.isFinite(yFrom[i]) ||
      !Number.isFinite(mtTo.values[i]) ||
      !Number.isFinite(mtFrom.values[i])
    ) {
      sexBiasDelta[i] = Number.NaN;
      continue;
    }
    const dY = yTo[i] - yFrom[i];
    const dMt = mtTo.values[i] - mtFrom.values[i];
    const contrast = Math.max(-2, Math.min(2, dY - dMt));
    outLandMask[i] = 1;
    sexBiasDelta[i] = contrast;
    sum += contrast;
    cnt++;
    if (contrast > maxMaleBias) maxMaleBias = contrast;
    if (contrast < maxFemaleBias) maxFemaleBias = contrast;
  }

  return {
    fromEpoch,
    toEpoch,
    region: safeRegion,
    bounds: mtTo.bounds,
    cols: mtTo.cols,
    rows: mtTo.rows,
    yCladeLabel: resolvedY.join(' + '),
    mtCladeLabel: resolvedMt.join(' + '),
    sexBiasDelta,
    landMask: outLandMask,
    meanSexBiasDelta: cnt > 0 ? Math.round((sum / cnt) * 10_000) / 10_000 : 0,
    maxMaleBias: cnt > 0 ? Math.round(maxMaleBias * 10_000) / 10_000 : 0,
    maxFemaleBias: cnt > 0 ? Math.round(maxFemaleBias * 10_000) / 10_000 : 0,
    caveat: MTDNA_INTERPRETIVE_CAVEAT,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}

export {
  getAadrAncientMtDnaSites,
  getCoreModernMtDnaProfile,
  getCoreModernMtSubcladeShares,
  isMtDnaBaselinesLoaded,
  loadMtDnaBaselines,
  MTDNA_CORPUS_COUNTS,
  registerMtDnaBaselines,
  type AncientMtDnaSiteRecord,
  type ModernMtDnaProfileEntry,
  type MtDnaBaselinesProvider,
};
