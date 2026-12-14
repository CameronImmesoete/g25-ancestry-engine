import type {
  AncientCohort,
  CitationRecord,
  HaplogroupGranularity,
  HaplogroupKeyEntry,
  HaplogroupKrigingResult,
  HaplogroupMapPoint,
  MapEpoch,
  MapPieSlice,
  MapRegionId,
  ModernPopulation,
} from './types.js';
import { G25_CITATIONS } from './citations.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { solveScalarKrigingGrid } from './kriging.js';
import { cohortMatchesEpoch } from './solver.js';
import { MAP_REGION_BOUNDS } from './worldGeo.js';

/** Mandatory scientific caveat for uniparental Y-DNA geographic distributions. */
export const YDNA_INTERPRETIVE_CAVEAT =
  'Y-chromosome DNA traces only a single direct paternal line (one ancestor out of 2^n biological ancestors n generations ago). Subclade maps summarize historical patrilineal connections and demographic expansions, never deterministic language, nationality, or ethnicity.';

/**
 * Crossref-verified peer-reviewed modern Y-DNA phylogeography citations complementing
 * `G25_CITATIONS` (ancient DNA cohorts) so every haplogroup key entry links to verified primary literature.
 */
export const HAPLOGROUP_CITATIONS: Readonly<Record<string, CitationRecord>> = {
  helgason2000: {
    id: 'helgason2000',
    authors: 'Helgason, A., Sigurdardottir, S., Nicholson, J., ..., & Stefansson, K.',
    year: 2000,
    title: 'Estimating Scandinavian and Gaelic Ancestry in the Male Settlers of Iceland',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/303046',
    url: 'https://doi.org/10.1086/303046',
  },
  myres2011: {
    id: 'myres2011',
    authors: 'Myres, N. M., Rootsi, S., Lin, A. A., ..., & Underhill, P. A.',
    year: 2011,
    title: 'A major Y-chromosome haplogroup R1b Holocene era founder effect in Central and Western Europe',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/ejhg.2010.146',
    url: 'https://doi.org/10.1038/ejhg.2010.146',
  },
  busby2012: {
    id: 'busby2012',
    authors: 'Busby, G. B. J., Brisighelli, F., Sanchez-Diz, P., ..., & Capelli, C.',
    year: 2012,
    title: 'The peopling of Europe and the cautionary tale of Y chromosome lineage R-M269',
    journal: 'Proceedings of the Royal Society B',
    doi: '10.1098/rspb.2011.1044',
    url: 'https://doi.org/10.1098/rspb.2011.1044',
  },
  solemorata2017df27: {
    id: 'solemorata2017df27',
    authors: 'Sole-Morata, N., Villaescusa, P., Garcia-Fernandez, C., ..., & Calafell, F.',
    year: 2017,
    title: 'Analysis of the R1b-DF27 haplogroup shows that a large fraction of Iberian Y-chromosome lineages originated recently in situ',
    journal: 'Scientific Reports',
    doi: '10.1038/s41598-017-07710-x',
    url: 'https://doi.org/10.1038/s41598-017-07710-x',
  },
  underhill2015: {
    id: 'underhill2015',
    authors: 'Underhill, P. A., Poznik, G. D., Rootsi, S., ..., & Villems, R.',
    year: 2015,
    title: 'The phylogenetic and geographic structure of Y-chromosome haplogroup R1a',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/ejhg.2014.50',
    url: 'https://doi.org/10.1038/ejhg.2014.50',
  },
  rootsi2004: {
    id: 'rootsi2004',
    authors: 'Rootsi, S., Kivisild, T., Benuzzi, G., ..., & Semino, O.',
    year: 2004,
    title: 'Phylogeography of Y-Chromosome Haplogroup I Reveals Distinct Domains of Prehistoric Gene Flow in Europe',
    journal: 'American Journal of Human Genetics',
    doi: '10.1086/422196',
    url: 'https://doi.org/10.1086/422196',
  },
  battaglia2009: {
    id: 'battaglia2009',
    authors: 'Battaglia, V., Fornarino, S., Al-Zahery, N., ..., & Semino, O.',
    year: 2009,
    title: 'Y-chromosomal evidence of the cultural diffusion of agriculture in southeast Europe',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/ejhg.2008.249',
    url: 'https://doi.org/10.1038/ejhg.2008.249',
  },
  semino2004: {
    id: 'semino2004',
    authors: 'Semino, O., Magri, C., Benuzzi, G., ..., & Santachiara-Benerecetti, A. S.',
    year: 2004,
    title: 'Origin, Diffusion, and Differentiation of Y-Chromosome Haplogroups E and J: Inferences on the Neolithization of Europe and Later Migratory Events in the Mediterranean Area',
    journal: 'American Journal of Human Genetics',
    doi: '10.1086/386295',
    url: 'https://doi.org/10.1086/386295',
  },
  cruciani2007: {
    id: 'cruciani2007',
    authors: 'Cruciani, F., La Fratta, R., Trombetta, B., ..., & Scozzari, R.',
    year: 2007,
    title: 'Tracing Past Human Male Movements in Northern/Eastern Africa and Western Eurasia: New Clues from Y-Chromosomal Haplogroups E-M78 and J-M12',
    journal: 'Molecular Biology and Evolution',
    doi: '10.1093/molbev/msm049',
    url: 'https://doi.org/10.1093/molbev/msm049',
  },
  solemorata2017em81: {
    id: 'solemorata2017em81',
    authors: 'Sole-Morata, N., Garcia-Fernandez, C., Urasin, V., ..., & Calafell, F.',
    year: 2017,
    title: 'Whole Y-chromosome sequences reveal an extremely recent origin of the most common North African paternal lineage E-M183 (M81)',
    journal: 'Scientific Reports',
    doi: '10.1038/s41598-017-16271-y',
    url: 'https://doi.org/10.1038/s41598-017-16271-y',
  },
  chiaroni2010: {
    id: 'chiaroni2010',
    authors: 'Chiaroni, J., King, R. J., Myres, N. M., ..., & Underhill, P. A.',
    year: 2010,
    title: 'The emergence of Y-chromosome haplogroup J1e among Arabic-speaking populations',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/ejhg.2009.166',
    url: 'https://doi.org/10.1038/ejhg.2009.166',
  },
  rootsi2012: {
    id: 'rootsi2012',
    authors: 'Rootsi, S., Myres, N. M., Lin, A. A., ..., & Underhill, P. A.',
    year: 2012,
    title: 'Distinguishing the co-ancestries of haplogroup G Y-chromosomes in the populations of Europe and the Caucasus',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/ejhg.2012.86',
    url: 'https://doi.org/10.1038/ejhg.2012.86',
  },
  rootsi2007: {
    id: 'rootsi2007',
    authors: 'Rootsi, S., Zhivotovsky, L. A., Baldovic, M., ..., & Villems, R.',
    year: 2007,
    title: 'A counter-clockwise northern route of the Y-chromosome haplogroup N from Southeast Asia towards Europe',
    journal: 'European Journal of Human Genetics',
    doi: '10.1038/sj.ejhg.5201748',
    url: 'https://doi.org/10.1038/sj.ejhg.5201748',
  },
  mendez2011: {
    id: 'mendez2011',
    authors: 'Mendez, F. L., Karafet, T. M., Krahn, T., ..., & Hammer, M. F.',
    year: 2011,
    title: 'Increased Resolution of Y Chromosome Haplogroup T Defines Relationships among Populations of the Near East, Europe, and Africa',
    journal: 'Human Biology',
    doi: '10.1353/hub.2011.a427992',
    url: 'https://doi.org/10.1353/hub.2011.a427992',
  },
  grugni2019: {
    id: 'grugni2019',
    authors: 'Grugni, V., Raveane, A., Ongaro, L., ..., & Semino, O.',
    year: 2019,
    title: 'Analysis of the human Y-chromosome haplogroup Q characterizes ancient population movements in Eurasia and the Americas',
    journal: 'BMC Biology',
    doi: '10.1186/s12915-018-0622-4',
    url: 'https://doi.org/10.1186/s12915-018-0622-4',
  },
};

/** Resolve any citationId referenced by a haplogroup entry from either G25_CITATIONS or HAPLOGROUP_CITATIONS. */
export function resolveHaplogroupCitation(id: string): CitationRecord | undefined {
  if (Object.hasOwn(HAPLOGROUP_CITATIONS, id)) return HAPLOGROUP_CITATIONS[id];
  if (Object.hasOwn(G25_CITATIONS, id)) return G25_CITATIONS[id];
  return undefined;
}

function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

/**
 * Phylogenetic macro-haplogroup key entries using conventional Eupedia color coding
 * (R1b = red, R1a = yellow/gold, I1/I2 = blue/cyan, E1b1b = green, J2 = purple),
 * with every foreground ink verified >= 4.5:1 WCAG AA contrast.
 */
export const HAPLOGROUP_MACRO_KEY: readonly HaplogroupKeyEntry[] = [
  {
    id: 'R1b',
    label: 'R1b (M269 / L51)',
    macroGroup: 'R1b',
    isMacro: true,
    synonyms: ['R1b1a1b', 'M269', 'L51'],
    associatedLabel: 'Western Steppe / Bell Beaker & Atlantic-Central Europe',
    geographicPeak: 'Western, Central & Atlantic Europe',
    horizon: 'Yamnaya -> Bell Beaker (2600 BCE onward)',
    color: '#dc2626',
    ink: '#ffffff',
    explanation:
      'Dominant paternal lineage across Western Europe. Splits into geographically distinct regional branches (U106/S21, U152/S28, L21/S145, DF27, and eastern Z2103) that separate Germanic, Celtic, Italic, and Iberian paternal histories.',
    citationIds: ['olalde2018', 'olalde2026', 'mccoll2026'],
  },
  {
    id: 'R1a',
    label: 'R1a (M417)',
    macroGroup: 'R1a',
    isMacro: true,
    synonyms: ['R1a1a', 'M17', 'M417'],
    associatedLabel: 'Corded Ware -> Balto-Slavic, Nordic & Steppe Iranic',
    geographicPeak: 'Eastern Europe, Scandinavia & Eurasian Steppe',
    horizon: 'Corded Ware / Battle Axe (2900 BCE onward)',
    color: '#eab308',
    ink: '#010133',
    explanation:
      'Expanded rapidly with the Corded Ware horizon. Deep subclades cleanly separate Scandinavian Z284, Central-West Slavic M458, Balto-Slavic Z280, and Steppe Iranic / Indo-Iranian Z93.',
    citationIds: ['haak2015', 'malmstrom2019', 'gretzinger2025'],
  },
  {
    id: 'I1',
    label: 'I1 (M253)',
    macroGroup: 'I1',
    isMacro: true,
    synonyms: ['I-M253', 'I-DF29'],
    associatedLabel: 'Nordic Bronze Age / Germanic Core',
    geographicPeak: 'Scandinavia, Denmark, Northern Germany & England',
    horizon: 'Nordic Bronze Age -> Iron Age Germanic expansion',
    color: '#1d4ed8',
    ink: '#ffffff',
    explanation:
      'Signature paternal lineage of Iron Age Scandinavia and the North, East, and West Germanic migrations. Reaches 30% to 40% in modern Sweden, Denmark, and Norway while remaining rare (< 3%) in unmixed Iron Age Gaulish burials.',
    citationIds: ['mccoll2026', 'rodriguezvarela2023', 'gretzinger2022'],
  },
  {
    id: 'I2',
    label: 'I2 (M438 / I2a)',
    macroGroup: 'I2',
    isMacro: true,
    synonyms: ['I-M438', 'I2a1', 'I2a2'],
    associatedLabel: 'European Hunter-Gatherer -> Funnelbeaker Germanic, Early Slavic & Sardinian',
    geographicPeak: 'Dinaric Balkans, North Sea / Lower Saxony, Sardinia & Ukraine',
    horizon: 'Mesolithic WHG -> Funnelbeaker (I2a2a-M223), Sardinia (I2a1a-M26) & Early Slavic (I2a-L621)',
    color: '#0369a1',
    ink: '#ffffff',
    explanation:
      'Pre-Neolithic European paternal clade split sharply by subclade: I2a2a-M223 tracks Funnelbeaker (TRB) and North Sea / Germanic survival, I2a-L621 (CTS10228) expanded massively during the Early Slavic migration into the Balkans, and I2a1a-M26 anchors Nuragic and modern Sardinia.',
    citationIds: ['rootsi2004', 'olalde2026', 'gretzinger2025', 'moots2023'],
  },
  {
    id: 'E1b1b',
    label: 'E1b1b (M215)',
    macroGroup: 'E1b1b',
    isMacro: true,
    synonyms: ['E-M215', 'E-M78', 'E-V13', 'E-M81'],
    associatedLabel: 'Paleo-Balkan / Thracian-Aegean & North African',
    geographicPeak: 'Balkans, Greece, Southern Italy & Maghreb',
    horizon: 'Bronze/Iron Age Balkan (E-V13) & Maghreb (E-M81)',
    color: '#15803d',
    ink: '#ffffff',
    explanation:
      'Includes two very distinct regional expansions: E-V13 (hallmark of Iron Age Thracian and modern Albanian/Greek/Bulgarian paternal pools) and E-M81 (hallmark of Amazigh / Maghreb North Africa).',
    citationIds: ['lazaridis2022', 'ringbauer2025'],
  },
  {
    id: 'J2',
    label: 'J2 (M172)',
    macroGroup: 'J2',
    isMacro: true,
    synonyms: ['J-M172', 'J2a', 'J2b-L283'],
    associatedLabel: 'Aegean / Anatolian / Illyrian-Adriatic',
    geographicPeak: 'Greece, Anatolia, Southern Italy, Caucasus & Albania',
    horizon: 'Bronze Age Aegean-Anatolian (J2a) & Illyrian (J2b-L283)',
    color: '#7e22ce',
    ink: '#ffffff',
    explanation:
      'Major Eastern and Central Mediterranean lineage. Subclade J2b-L283 strongly marks Bronze/Iron Age Illyrian and Western Balkan burials, whereas J2a peaks in Minoan/Mycenaean Greece, Anatolia, Southern Italy, and the Caucasus.',
    citationIds: ['lazaridis2022', 'skourtanioti2023', 'patterson2022'],
  },
  {
    id: 'G2a',
    label: 'G2a (P15 / L497)',
    macroGroup: 'G2a',
    isMacro: true,
    synonyms: ['G-P15', 'G2a2b', 'G-L497'],
    associatedLabel: 'Early European Farmer / Alpine & Caucasus',
    geographicPeak: 'Caucasus, Alps, Sardinia, Tyrol & Southern Europe',
    horizon: 'Anatolian Neolithic farming expansion (6500 BCE)',
    color: '#0f766e',
    ink: '#ffffff',
    explanation:
      'Primary paternal lineage of Early European Farmers (including Alpine Iceman Otzi and Hallstatt Central Celtic sites) and modern Caucasus populations such as Georgians.',
    citationIds: ['gretzinger2024', 'lazaridis2022', 'fischer2022'],
  },
  {
    id: 'N1c',
    label: 'N1c (Tat / M46)',
    macroGroup: 'N1c',
    isMacro: true,
    synonyms: ['N1a1', 'N-M46', 'N-Tat', 'N-L392'],
    associatedLabel: 'Finnic / Uralic & Eastern Baltic',
    geographicPeak: 'Finland, Estonia, Latvia, Lithuania & Northern Russia',
    horizon: 'Late Bronze / Iron Age Uralic arrival into Fennoscandia',
    color: '#c2410c',
    ink: '#ffffff',
    explanation:
      'Characteristic lineage of Finnic and Baltic paternal ancestry (up to 60% in Finland and 40% in Lithuania/Latvia), attested in Iron Age Estonia and Finland (Levanluhta).',
    citationIds: ['saag2019', 'lamnidis2018', 'mittnik2018'],
  },
  {
    id: 'J1',
    label: 'J1 (M267)',
    macroGroup: 'J1',
    isMacro: true,
    synonyms: ['J-M267', 'J-P58'],
    associatedLabel: 'Levantine / Arabian & Near Eastern',
    geographicPeak: 'Arabian Peninsula, Levant & Mesopotamia',
    horizon: 'Bronze/Iron Age Semitic & Levantine expansions',
    color: '#a21caf',
    ink: '#ffffff',
    explanation:
      'Dominant paternal haplogroup of the Arabian Peninsula and a major component of the ancient and modern Levant (Beirut IA, Imperial Rome East Med profiles).',
    citationIds: ['lazaridis2022', 'antonio2019'],
  },
  {
    id: 'T',
    label: 'T (M184)',
    macroGroup: 'T',
    isMacro: true,
    synonyms: ['T-M184', 'T1a'],
    associatedLabel: 'Eastern Mediterranean / Red Sea / Maritime Trade',
    geographicPeak: 'Horn of Africa, Levant, Southern Italy & Iberia',
    horizon: 'Neolithic / Maritime Mediterranean networks',
    color: '#be185d',
    ink: '#ffffff',
    explanation:
      'Widespread low-frequency Near Eastern and maritime Mediterranean lineage observed from the Levant and Egypt across Southern Italy and Sicily.',
    citationIds: ['lazaridis2022'],
  },
  {
    id: 'Other',
    label: 'Q / O / C / D / Other',
    macroGroup: 'Other',
    isMacro: true,
    synonyms: ['Q-M242', 'O-M175', 'C-M130', 'H-L901'],
    associatedLabel: 'East Asian, South Asian, Siberian & Americas Lineages',
    geographicPeak: 'East/South/Central Asia, Americas & Oceania',
    horizon: 'Global non-West-Eurasian macro lineages',
    color: '#475569',
    ink: '#ffffff',
    explanation:
      'Aggregates Q (Indigenous Americas & Central Asia), O/C/D (East & Southeast Asia), H/L/R2 (South Asia), and minor West Eurasian clades.',
    citationIds: ['damgaard2018'],
  },
];

/**
 * Deep Y-DNA subclade interpretive key: turns broad haplogroups like R1b, R1a, I2, E1b1b,
 * and J2 into archaeologically informative branches with explicit SNP synonyms (e.g. R1b-U106 = S21,
 * I2a2a-M223 = Germanic / Funnelbeaker TRB). Uses conventional Eupedia color families.
 */
export const HAPLOGROUP_SUBCLADE_KEY: readonly HaplogroupKeyEntry[] = [
  {
    id: 'R1b-U106',
    label: 'R1b-U106 (S21)',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['S21', 'M405', 'R1b1a1b1a1a1'],
    associatedLabel: 'Germanic / North Sea & Lower Rhine',
    geographicPeak: 'Netherlands (Friesland), Lower Saxony, Denmark, England',
    horizon: 'Lower Rhine Bell Beaker -> Iron Age Germanic & Anglo-Saxon',
    color: '#dc2626',
    ink: '#ffffff',
    explanation:
      'R1b-U106 (phylogenetically identical to S21 and M405) is the signature R1b branch of West and North Germanic populations. Peaks around 35% in Friesland and 24% to 30% across Northern Germany, Denmark, and Anglo-Saxon England, distinguishing Bell Beaker-rich Germanic lineages from Gaulish R1b-U152.',
    citationIds: ['myres2011', 'busby2012', 'mccoll2026', 'olalde2026', 'gretzinger2022'],
  },
  {
    id: 'R1b-U152',
    label: 'R1b-U152 (S28)',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['S28', 'PF6570', 'L2', 'Z56'],
    associatedLabel: 'Alpine / Italo-Celtic / Gaulish & Etruscan',
    geographicPeak: 'Northern Italy, Switzerland, Eastern France, Southern Germany',
    horizon: 'Central European Bell Beaker -> Hallstatt, La Tene Gaulish, Latin & Etruscan',
    color: '#b91c1c',
    ink: '#ffffff',
    explanation:
      'R1b-U152 (synonym S28, parent of L2 and Z56) dominates Iron Age Hallstatt, La Tene Gaulish, Etruscan, Picene, and Latin cemeteries. High frequency in modern Southern Germany, Switzerland, France, and Northern Italy tracks Alpine and Iron Age Celtic-Italic continuity.',
    citationIds: ['fischer2022', 'gretzinger2024', 'posth2021', 'olalde2018'],
  },
  {
    id: 'R1b-L21',
    label: 'R1b-L21 (S145)',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['S145', 'M529', 'DF13', 'DF49'],
    associatedLabel: 'Insular / Atlantic Celtic (Brittonic & Gaelic)',
    geographicPeak: 'Ireland, Scotland, Wales, Brittany & Western England',
    horizon: 'British & Irish Bell Beaker -> Insular Iron Age Celtic',
    color: '#ef4444',
    ink: '#010133',
    explanation:
      'R1b-L21 (synonyms S145 and M529) exceeds 60% to 80% in modern Ireland, Western Scotland, Wales, and Iron Age Britain (including Durotriges and Picts), with secondary migration into Brittany and early Iceland.',
    citationIds: ['olalde2018', 'patterson2022', 'cassidy2025', 'morez2023', 'helgason2000'],
  },
  {
    id: 'R1b-DF27',
    label: 'R1b-DF27',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['S250', 'Z196', 'M167'],
    associatedLabel: 'Iberian / Vasconic & Southwestern European',
    geographicPeak: 'Basque Country (~70%), Spain, Portugal & SW France',
    horizon: 'Iberian Bronze Age turnover -> Celtiberian & Iberian Iron Age',
    color: '#e11d48',
    ink: '#ffffff',
    explanation:
      'Dominant paternal clade of the Iberian Peninsula since the Early Bronze Age (~2000 BCE), reaching ~72% among modern Basques and ~40% to 50% across Spain and Portugal.',
    citationIds: ['solemorata2017df27', 'olalde2019', 'olalde2018'],
  },
  {
    id: 'R1b-Z2103',
    label: 'R1b-Z2103',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['CTS1078', 'L23-Eastern', 'PF7562'],
    associatedLabel: 'Yamnaya Steppe -> East Balkan / Anatolian / Armenian',
    geographicPeak: 'Armenia, Albania, Eastern Balkans, Volga-Ural & Anatolia',
    horizon: 'Yamnaya Steppe -> Carpathian-Balkan Bronze/Iron Age & Orontid Armenia',
    color: '#7f1d1d',
    ink: '#ffffff',
    explanation:
      'Eastern brother branch of Western European R1b-L51, directly descended from Yamnaya steppe pastoralists. Frequently recovered in Carpathian/Balkan Iron Age burials (Gomolava, Cinamak) and modern Armenians and Albanians.',
    citationIds: ['haak2015', 'lazaridis2022', 'fibiger2026'],
  },
  {
    id: 'R1b-Other',
    label: 'R1b-P312 / L51 (Undiff.)',
    macroGroup: 'R1b',
    isMacro: false,
    synonyms: ['P312*', 'L51*', 'L151*', 'DF19'],
    associatedLabel: 'Basal Western R1b (Bell Beaker / NW Europe)',
    geographicPeak: 'Western & Central Europe',
    horizon: 'Early Bell Beaker / Corded Ware L51 dispersal',
    color: '#f87171',
    ink: '#010133',
    explanation:
      'Includes basal P312*, L51*, and rarer parallel branches (such as DF19 and L238) or ancient genomes whose coverage resolves only to the parent R1b-P312 / L51 node.',
    citationIds: ['olalde2018', 'papac2021'],
  },
  {
    id: 'I1-M253',
    label: 'I1-M253',
    macroGroup: 'I1',
    isMacro: false,
    synonyms: ['I-DF29', 'I-Z58', 'I-Z63', 'I-L22'],
    associatedLabel: 'Nordic Germanic (Scandinavia, Wielbark Gothic, Saxon)',
    geographicPeak: 'Sweden, Denmark, Norway, Northern Germany, Poland (Wielbark)',
    horizon: 'Nordic Bronze Age -> North, East & West Germanic Iron Age',
    color: '#1d4ed8',
    ink: '#ffffff',
    explanation:
      'Star-like Bronze Age expansion centered in Southern Scandinavia. Alongside R1b-U106 and I2a2a-M223, I1-M253 is a primary paternal tie-breaker separating Germanic-descended populations from Gaulish/Celtic lineages.',
    citationIds: ['rootsi2004', 'mccoll2026', 'rodriguezvarela2023', 'stolarek2023'],
  },
  {
    id: 'I2a2a-M223',
    label: 'I2a2a (M223)',
    macroGroup: 'I2',
    isMacro: false,
    synonyms: ['I2a1b1-M223 (ISOGG v15.73)', 'I-M223', 'I-L801', 'I-Z161', 'I-CTS616', 'I-M284'],
    associatedLabel: 'Germanic / Funnelbeaker (TRB) & North Sea',
    geographicPeak: 'Lower Saxony, Netherlands (Friesland), Denmark, Sweden & England',
    horizon: 'Mesolithic WHG -> Funnelbeaker (TRB) -> Nordic & West Germanic',
    color: '#06b6d4',
    ink: '#010133',
    explanation:
      'I2a2a-M223 (renumbered I2a1b1-M223 in ISOGG v15.73, encompassing L801, Z161, CTS616, and M284) is the signature pre-Steppe Funnelbeaker (TRB) paternal lineage absorbed directly into the Nordic Bronze Age and North Sea / Elbe Germanic gene pools. Peaks around 10% to 12% across Lower Saxony and the Netherlands and recurs in ancient TRB, Saxon (Drantum), Frisian, and Langobard (Szolad) cemeteries.',
    citationIds: ['rootsi2004', 'olalde2026', 'mccoll2026', 'gretzinger2022', 'amorim2018'],
  },
  {
    id: 'I2a-L621',
    label: 'I2a1b-L621 (CTS10228)',
    macroGroup: 'I2',
    isMacro: false,
    synonyms: ['I2a-Din', 'CTS10228', 'Y3120', 'S17250'],
    associatedLabel: 'Early Slavic & Dinaric-Balkan Expansion',
    geographicPeak: 'Bosnia, Croatia (Dalmatia), Serbia, Ukraine, Belarus',
    horizon: 'Early Medieval Slavic expansion (550 to 900 CE)',
    color: '#0e7490',
    ink: '#ffffff',
    explanation:
      'Underwent a dramatic demographic expansion out of the East-Central European Slavic homeland during the 6th to 8th centuries CE, reaching 38% to 55% in the Western Balkans (Old Croat Velim, Avar-period South Slavic, modern Croatia, Bosnia, Serbia).',
    citationIds: ['olalde2023', 'gretzinger2025', 'wang2025'],
  },
  {
    id: 'I2a1a-M26',
    label: 'I2a1a (M26)',
    macroGroup: 'I2',
    isMacro: false,
    synonyms: ['I-M26', 'I-L160', 'I-PF4088'],
    associatedLabel: 'Sardinian Nuragic & Western Mediterranean',
    geographicPeak: 'Sardinia (~38%), Corsica (~14%), Basque Country & SW France',
    horizon: 'Cardial Neolithic -> Nuragic Sardinia & SW European WHG survival',
    color: '#2563eb',
    ink: '#ffffff',
    explanation:
      'Distinct Mediterranean-Atlantic branch of I2a (unrelated to Funnelbeaker/Germanic I2a2a-M223) that expanded in Neolithic Western Europe and survives at ~38% in Nuragic and modern Sardinia.',
    citationIds: ['rootsi2004', 'moots2023', 'olalde2019'],
  },
  {
    id: 'R1a-Z284',
    label: 'R1a-Z284',
    macroGroup: 'R1a',
    isMacro: false,
    synonyms: ['R1a-S4458', 'R1a-L448'],
    associatedLabel: 'Scandinavian / North Germanic (Battle Axe -> Viking)',
    geographicPeak: 'Norway (~26%), Sweden, Scotland (Northern Isles), Denmark',
    horizon: 'Scandinavian Battle Axe Culture -> Iron Age & Viking Norse',
    color: '#facc15',
    ink: '#010133',
    explanation:
      'Distinctly Scandinavian branch of R1a originating in the Swedish-Norwegian Battle Axe horizon (Corded Ware), carried into Scotland, Ireland, Iceland, and the Baltic during the Iron and Viking Ages.',
    citationIds: ['underhill2015', 'malmstrom2019', 'margaryan2020', 'mccoll2026', 'helgason2000'],
  },
  {
    id: 'R1a-M458',
    label: 'R1a-M458',
    macroGroup: 'R1a',
    isMacro: false,
    synonyms: ['PF6155', 'L260', 'L1029'],
    associatedLabel: 'West & Central Slavic (Elbe-Oder-Vistula)',
    geographicPeak: 'Poland, Czechia, Slovakia, Eastern Germany, Western Ukraine',
    horizon: 'Early Medieval West Slavic expansion (Niemcza, Pohansko, Steuden)',
    color: '#eab308',
    ink: '#010133',
    explanation:
      'Core West Slavic marker peaking in Poland (~28%) and Eastern Germany/Czechia (~15% to 20%), repeatedly recovered in Early Medieval Slavic cemeteries across the Elbe and Vistula basins.',
    citationIds: ['gretzinger2025', 'stolarek2023'],
  },
  {
    id: 'R1a-Z280',
    label: 'R1a-Z280',
    macroGroup: 'R1a',
    isMacro: false,
    synonyms: ['S204', 'CTS1211', 'Z92'],
    associatedLabel: 'Balto-Slavic (East Slavic & Baltic)',
    geographicPeak: 'Belarus, Ukraine, Western Russia, Lithuania, Latvia, Poland',
    horizon: 'Bronze/Iron Age Balto-Slavic forest-steppe -> East Slavic',
    color: '#ca8a04',
    ink: '#010133',
    explanation:
      'Primary paternal branch shared across Baltic (Lithuanian, Latvian) and East/West Slavic populations, attested in Iron Age Estonia/Lithuania and Early Medieval Slavic sites.',
    citationIds: ['saag2019', 'gretzinger2025', 'mittnik2018'],
  },
  {
    id: 'R1a-Z93',
    label: 'R1a-Z93',
    macroGroup: 'R1a',
    isMacro: false,
    synonyms: ['Z94', 'L657', 'Z2124'],
    associatedLabel: 'Steppe Iranic (Sarmatian / Scythian) & Indo-Iranian',
    geographicPeak: 'Central Asia, South Asia, Volga-Don Steppe & Iran',
    horizon: 'Sintashta -> Iron Age Scythian & Sarmatian nomads',
    color: '#a16207',
    ink: '#ffffff',
    explanation:
      'Eastern steppe sister branch of European R1a-Z282, defining Iron Age Scythian and Sarmatian warrior burials from Pokrovka and the Don to the Hungarian Great Plain, as well as modern Central and South Asia.',
    citationIds: ['krzewinska2018', 'schutz2025', 'jarve2019', 'damgaard2018'],
  },
  {
    id: 'E-V13',
    label: 'E1b1b-V13',
    macroGroup: 'E1b1b',
    isMacro: false,
    synonyms: ['E1b1b1a1b1a', 'CTS5856'],
    associatedLabel: 'Paleo-Balkan / Thracian & Aegean',
    geographicPeak: 'Albania/Kosovo (~32%), Greece, Bulgaria, Romania, Southern Italy',
    horizon: 'Bronze/Iron Age Thracian & Balkan expansion (Kapitan Andreevo)',
    color: '#15803d',
    ink: '#ffffff',
    explanation:
      'Signature European subclade of E1b1b, attested directly in Early Iron Age Thracian burials in Bulgaria and peaking today across Albania, Greece, Bulgaria, and Southern Italy.',
    citationIds: ['cruciani2007', 'battaglia2009', 'lazaridis2022', 'reitsema2022'],
  },
  {
    id: 'E-M81',
    label: 'E1b1b-M81',
    macroGroup: 'E1b1b',
    isMacro: false,
    synonyms: ['E1b1b1b1a', 'E-PF2546'],
    associatedLabel: 'Maghreb / Amazigh (North African)',
    geographicPeak: 'Morocco, Algeria (Kabyle), Tunisia & minor Iberia',
    horizon: 'Holocene North African founder expansion',
    color: '#22c55e',
    ink: '#010133',
    explanation:
      'Strongly localized Maghrebi paternal founder clade reaching 50% to 80% in parts of Morocco, Algeria, and Tunisia, with documented Iron Age/Medieval gene flow into Southern Iberia.',
    citationIds: ['solemorata2017em81', 'semino2004', 'olalde2019', 'ringbauer2025'],
  },
  {
    id: 'E-Other',
    label: 'E-M123 / M78* / Sub-Saharan E',
    macroGroup: 'E1b1b',
    isMacro: false,
    synonyms: ['E-M34', 'E-V12', 'E-V22', 'E1b1a-M2'],
    associatedLabel: 'Levantine / Egyptian & Sub-Saharan African E',
    geographicPeak: 'Egypt, Levant, Horn of Africa & West/Sub-Saharan Africa',
    horizon: 'Near Eastern E-M123/V12/V22 & African E1b1a',
    color: '#166534',
    ink: '#ffffff',
    explanation:
      'Covers Levantine/Egyptian E1b1b branches (E-M123, E-V12, E-V22) and Sub-Saharan African E1b1a lineages.',
    citationIds: ['lazaridis2022', 'moots2023'],
  },
  {
    id: 'J2b-L283',
    label: 'J2b2a-L283',
    macroGroup: 'J2',
    isMacro: false,
    synonyms: ['J-Z622', 'J-Z597', 'J-M241'],
    associatedLabel: 'Illyrian / Western Balkan & Adriatic',
    geographicPeak: 'Albania (~18%), Croatia, Montenegro, Adriatic Italy',
    horizon: 'Bronze/Iron Age Cetina -> Illyrian (Cinamak, Smiljan, Velim)',
    color: '#6b21a8',
    ink: '#ffffff',
    explanation:
      'Archaeogenomic hallmark of Bronze and Iron Age Illyrian cemeteries along the eastern Adriatic (Albania and Croatia), strongly represented today in Albanians and Adriatic Italians.',
    citationIds: ['lazaridis2022', 'patterson2022'],
  },
  {
    id: 'J2a',
    label: 'J2a (M410)',
    macroGroup: 'J2',
    isMacro: false,
    synonyms: ['J-M410', 'J-L26', 'J-M67'],
    associatedLabel: 'Aegean / Classical Greek / Anatolian & Caucasus',
    geographicPeak: 'Greece (Crete/Aegean), Anatolia, Southern Italy, Georgia, Levant',
    horizon: 'Minoan/Mycenaean Greece -> Classical Greek & Anatolian Iron Age',
    color: '#9333ea',
    ink: '#ffffff',
    explanation:
      'Core Eastern Mediterranean and Anatolian-Aegean paternal lineage observed throughout Mycenaean/Classical Greek sites (Ambracia, Himera, Chania), Iron Age Anatolia (Degirmendere), and modern Greece/Southern Italy/Turkey.',
    citationIds: ['lazaridis2022', 'skourtanioti2023', 'reitsema2022'],
  },
  {
    id: 'G2a',
    label: 'G2a2b (L497 / P15)',
    macroGroup: 'G2a',
    isMacro: false,
    synonyms: ['G-L497', 'G-PF3359', 'G-P15'],
    associatedLabel: 'Early European Farmer / Hallstatt Alpine & Caucasus',
    geographicPeak: 'Georgia/Caucasus (~38%), Tyrol, Switzerland, Northern Italy, Sardinia',
    horizon: 'Anatolian Neolithic -> Hallstatt Celtic elites & Caucasus Iron Age',
    color: '#0f766e',
    ink: '#ffffff',
    explanation:
      'Preserved at elevated rates across the Caucasus and Alpine Europe; G2a2b-L497 is prominent in Early Iron Age Hallstatt burials (Magdalenenberg, Hochdorf, Heuneburg) alongside R1b-U152.',
    citationIds: ['rootsi2012', 'gretzinger2024', 'lazaridis2022'],
  },
  {
    id: 'N1c-Tat',
    label: 'N1c-Tat (M46 / L392)',
    macroGroup: 'N1c',
    isMacro: false,
    synonyms: ['N1a1a', 'M46', 'L392', 'L550', 'L1026'],
    associatedLabel: 'Finnic / Uralic & Eastern Baltic',
    geographicPeak: 'Finland (~60%), Estonia, Latvia, Lithuania (~40%), Northern Russia',
    horizon: 'Iron Age Finnic-Baltic expansion (Levanluhta, Estonia IA, Marvele)',
    color: '#c2410c',
    ink: '#ffffff',
    explanation:
      'Arrived in the Eastern Baltic and Fennoscandia during the Late Bronze to Early Iron Age alongside Siberian-affiliated ancestry, becoming the modal paternal lineage of Finns, Estonians, Latvians, and Lithuanians.',
    citationIds: ['rootsi2007', 'saag2019', 'lamnidis2018', 'mittnik2018'],
  },
  {
    id: 'J1',
    label: 'J1 (M267 / P58)',
    macroGroup: 'J1',
    isMacro: false,
    synonyms: ['J-M267', 'J-P58'],
    associatedLabel: 'Levantine / Arabian & Near Eastern',
    geographicPeak: 'Arabia (~62%), Levant (~26%), Egypt & Caucasus',
    horizon: 'Bronze/Iron Age Levantine & Arabian populations',
    color: '#a21caf',
    ink: '#ffffff',
    explanation:
      'High-frequency Semitic-associated Near Eastern lineage recovered in Iron Age Beirut and Imperial Roman East Mediterranean clusters.',
    citationIds: ['chiaroni2010', 'lazaridis2022', 'antonio2019'],
  },
  {
    id: 'T',
    label: 'T (M184 / L206)',
    macroGroup: 'T',
    isMacro: false,
    synonyms: ['T1a', 'M70'],
    associatedLabel: 'East Mediterranean / Punic & Red Sea',
    geographicPeak: 'Horn of Africa, Egypt, Levant & Southern Italy',
    horizon: 'Neolithic / Maritime East Mediterranean dispersal',
    color: '#be185d',
    ink: '#ffffff',
    explanation:
      'Distinctive low-to-moderate frequency clade linking the Near East, Egypt, and maritime Southern Europe.',
    citationIds: ['mendez2011', 'lazaridis2022'],
  },
  {
    id: 'Q',
    label: 'Q (M242)',
    macroGroup: 'Other',
    isMacro: false,
    synonyms: ['Q1b', 'Q-M3', 'Q-L275'],
    associatedLabel: 'Siberian / Central Asian & Indigenous Americas',
    geographicPeak: 'Indigenous Americas (>80%), Siberia & Central Asia',
    horizon: 'Paleolithic Beringian dispersal & Eurasian Steppe',
    color: '#4338ca',
    ink: '#ffffff',
    explanation:
      'Modal paternal haplogroup of Indigenous American populations and a recurrent minority lineage across Central Asia and the Steppe.',
    citationIds: ['grugni2019', 'damgaard2018'],
  },
  {
    id: 'Other',
    label: 'O / C / D / H / Minor Clades',
    macroGroup: 'Other',
    isMacro: false,
    synonyms: ['O-M175', 'C-M130', 'D-M174', 'H-L901', 'L-M20'],
    associatedLabel: 'East/South Asian, Oceanian & Minor Clades',
    geographicPeak: 'East Asia, South Asia, Southeast Asia & Oceania',
    horizon: 'Global macro-clades outside West Eurasian Y-DNA panels',
    color: '#475569',
    ink: '#ffffff',
    explanation:
      'Groups major non-West-Eurasian paternal clades (O, C, D, H, L, R2, S/M) plus trace European lineages.',
    citationIds: ['damgaard2018'],
  },
];

const SUBCLADE_TO_MACRO: Readonly<Record<string, string>> = Object.fromEntries(
  HAPLOGROUP_SUBCLADE_KEY.map(entry => [entry.id, entry.macroGroup]),
);

const KEY_BY_ID: Readonly<Record<string, HaplogroupKeyEntry>> = Object.fromEntries(
  [...HAPLOGROUP_MACRO_KEY, ...HAPLOGROUP_SUBCLADE_KEY].map(entry => [entry.id, entry]),
);

/** Look up metadata, color swatch, synonyms, and explanation for any macro or subclade ID. */
export function getHaplogroupEntry(id: string): HaplogroupKeyEntry | undefined {
  return Object.hasOwn(KEY_BY_ID, id) ? KEY_BY_ID[id] : undefined;
}

/** Return the ordered interpretive key for the selected granularity (`macro` or `subclade`). */
export function getHaplogroupKey(granularity: HaplogroupGranularity): readonly HaplogroupKeyEntry[] {
  return granularity === 'macro' ? HAPLOGROUP_MACRO_KEY : HAPLOGROUP_SUBCLADE_KEY;
}

/** Roll up a deep subclade share map into macro haplogroup shares (normalized to sum === 1). */
export function rollupSubcladesToMacro(
  subcladeShares: Readonly<Record<string, number>>,
): Readonly<Record<string, number>> {
  const acc: Record<string, number> = {};
  let total = 0;
  for (const [clade, val] of Object.entries(subcladeShares)) {
    if (!Number.isFinite(val) || val <= 0) continue;
    const macro = Object.hasOwn(SUBCLADE_TO_MACRO, clade) ? SUBCLADE_TO_MACRO[clade] : 'Other';
    acc[macro] = (acc[macro] ?? 0) + val;
    total += val;
  }
  if (total <= 0) return {};
  const normalized: Record<string, number> = {};
  for (const [k, v] of Object.entries(acc)) {
    normalized[k] = v / total;
  }
  return normalized;
}

function sharesToSlices(shares: Readonly<Record<string, number>>): readonly MapPieSlice[] {
  let total = 0;
  for (const v of Object.values(shares)) {
    if (Number.isFinite(v) && v > 0) total += v;
  }
  if (total <= 0) return [];
  return Object.entries(shares)
    .filter(([, v]) => Number.isFinite(v) && v > 0)
    .map(([key, v]) => ({ key, share: v / total }))
    .sort((a, b) => b.share - a.share);
}

/**
 * Return geolocated Y-DNA pie points across Modern populations or any historical archaeological
 * epoch (`copper_bronze`, `iron_age`, `migration`, `medieval`), respecting Macro vs. Subclade mode.
 */
export function computeHaplogroupMapPoints(
  epoch: MapEpoch,
  granularity: HaplogroupGranularity,
  region: MapRegionId,
  options: {
    readonly includePrehistoric?: boolean;
    readonly populations?: readonly ModernPopulation[];
    readonly cohorts?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
  } = {},
): readonly HaplogroupMapPoint[] {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const inBounds = (lon: number, lat: number): boolean =>
    safeRegion === 'world' ||
    (lon >= bounds.minLon && lon <= bounds.maxLon && lat >= bounds.minLat && lat <= bounds.maxLat);

  if (epoch === 'modern') {
    const basePops = options.populations ?? MODERN_POPULATIONS;
    const pops =
      options.extraModern && options.extraModern.length > 0
        ? [...basePops, ...options.extraModern]
        : basePops;
    const out: HaplogroupMapPoint[] = [];
    for (const m of pops) {
      if (!inBounds(m.lon, m.lat) || !m.ySubcladeShares) continue;
      const raw = granularity === 'macro' ? rollupSubcladesToMacro(m.ySubcladeShares) : m.ySubcladeShares;
      const slices = sharesToSlices(raw);
      if (slices.length === 0) continue;
      out.push({
        id: m.id,
        display: m.display,
        country: m.country,
        lat: m.lat,
        lon: m.lon,
        n: m.n,
        groupLabel: m.macroGroup,
        slices,
        dominantClade: slices[0].key,
        dominantShare: slices[0].share,
      });
    }
    return out;
  }

  const baseCohorts = options.cohorts ?? ANCIENT_COHORTS;
  const cohorts =
    options.extraAncient && options.extraAncient.length > 0
      ? [...baseCohorts, ...options.extraAncient]
      : baseCohorts;
  const includePrehistoric = Boolean(options.includePrehistoric);
  const out: HaplogroupMapPoint[] = [];
  for (const c of cohorts) {
    if (!cohortMatchesEpoch(c, epoch, includePrehistoric)) continue;
    if (!inBounds(c.lon, c.lat) || !c.ySubcladeShares) continue;
    const raw = granularity === 'macro' ? rollupSubcladesToMacro(c.ySubcladeShares) : c.ySubcladeShares;
    const slices = sharesToSlices(raw);
    if (slices.length === 0) continue;
    out.push({
      id: c.id,
      display: c.display,
      country: c.region,
      lat: c.lat,
      lon: c.lon,
      n: c.n,
      groupLabel: c.subgroup,
      dateRange: c.dateRange,
      citationId: c.citationId,
      slices,
      dominantClade: slices[0].key,
      dominantShare: slices[0].share,
    });
  }
  return out;
}

/**
 * Compute an Ordinary Kriging spatial frequency heatmap (0.0 to 1.0) for ANY single or
 * multi-selected combination of Y-DNA macro haplogroups or deep subclades (e.g. combining
 * I1-M253 + R1b-U106 + I2a2a-M223 + R1a-Z284) across Modern or any historical epoch.
 */
export function computeMultiHaplogroupKriging(
  cladeIds: readonly string[],
  epoch: MapEpoch,
  granularity: HaplogroupGranularity,
  region: MapRegionId,
  options: {
    readonly includePrehistoric?: boolean;
    readonly populations?: readonly ModernPopulation[];
    readonly cohorts?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly gridSize?: { readonly cols: number; readonly rows: number };
  } = {},
): HaplogroupKrigingResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const padLon = (bounds.maxLon - bounds.minLon) * 0.18;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.18;

  const allowedClades = new Set(getHaplogroupKey(granularity).map(k => k.id));
  const uniqueClades = Array.from(
    new Set(cladeIds.filter(id => typeof id === 'string' && allowedClades.has(id))),
  );
  const activeClades = uniqueClades.length > 0 ? uniqueClades : [granularity === 'macro' ? 'R1b' : 'R1b-U106'];
  const cladeSet = new Set(activeClades);

  const allPoints = computeHaplogroupMapPoints(epoch, granularity, 'world', options);
  const padded = allPoints.filter(
    p =>
      safeRegion === 'world' ||
      (p.lon >= bounds.minLon - padLon &&
        p.lon <= bounds.maxLon + padLon &&
        p.lat >= bounds.minLat - padLat &&
        p.lat <= bounds.maxLat + padLat),
  );
  const active = padded.length >= 6 ? padded : allPoints;

  const scalarAnchors = active.map(pt => {
    let combined = 0;
    for (let i = 0; i < pt.slices.length; i++) {
      if (cladeSet.has(pt.slices[i].key)) combined += pt.slices[i].share;
    }
    return { lon: pt.lon, lat: pt.lat, value: Math.min(1, Math.max(0, combined)) };
  });

  const maxObserved = scalarAnchors.reduce((mx, a) => (a.value > mx ? a.value : mx), 0.1);
  const scaleCeil = Math.min(1, Math.max(0.25, Math.ceil(maxObserved * 10) / 10));

  const solved = solveScalarKrigingGrid(scalarAnchors, safeRegion, {
    maxScale: scaleCeil,
    clampMax: 1,
    gridSize: options.gridSize ?? { cols: 168, rows: 108 },
    contourStepOverride: scaleCeil <= 0.4 ? 0.05 : 0.1,
  });

  const visiblePoints = active.filter(
    p =>
      p.lon >= bounds.minLon &&
      p.lon <= bounds.maxLon &&
      p.lat >= bounds.minLat &&
      p.lat <= bounds.maxLat,
  );

  const t1 = nowMs();
  return {
    cladeId: activeClades.join(' + '),
    cladeIds: activeClades,
    epoch,
    granularity,
    region: solved.region,
    bounds: solved.bounds,
    cols: solved.cols,
    rows: solved.rows,
    values: solved.values,
    landMask: solved.landMask,
    minFreq: solved.minVal,
    maxFreq: solved.maxVal,
    points: visiblePoints.length > 0 ? visiblePoints : active,
    contours: solved.contours,
    contourStep: solved.contourStep,
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
}

/**
 * Compute an Ordinary Kriging spatial frequency heatmap (0.0 to 1.0) for a single selected
 * Y-DNA macro haplogroup or deep subclade across Modern or any historical epoch.
 */
export function computeHaplogroupKriging(
  cladeId: string,
  epoch: MapEpoch,
  granularity: HaplogroupGranularity,
  region: MapRegionId,
  options: {
    readonly includePrehistoric?: boolean;
    readonly populations?: readonly ModernPopulation[];
    readonly cohorts?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly gridSize?: { readonly cols: number; readonly rows: number };
  } = {},
): HaplogroupKrigingResult {
  return computeMultiHaplogroupKriging([cladeId], epoch, granularity, region, options);
}
