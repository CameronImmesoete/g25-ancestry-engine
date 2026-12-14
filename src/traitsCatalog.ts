import type {
  CitationRecord,
  ContinentalAncestryId,
  TraitMarkerDefinition,
} from './types.js';

/**
 * Mandatory privacy and zero-warranty notice for client-side raw DNA parsing.
 */
export const GENOME_PRIVACY_DISCLAIMER =
  'Your raw DNA file is parsed 100% locally inside your browser RAM with zero server upload, zero cloud storage, and zero network transmission. Closing or refreshing the tab clears all genotype data from memory. This is an experimental educational tool provided strictly at your own risk, with no warranties, guarantees, or promises of any kind.';

/**
 * Mandatory non-medical research disclaimer for trait, pharmacogenomics, and ClinVar summaries.
 */
export const TRAITS_NON_MEDICAL_DISCLAIMER =
  'Trait, nutrition, wellness, pharmacogenomics, and ClinVar health summaries are educational research references only and are not medical, clinical, diagnostic, or treatment advice. Direct-to-consumer microarrays carry genotyping error rates and omit rare clinical variants. Always consult a licensed clinician or certified genetic counselor before making medical or medication decisions.';

/**
 * Crossref-verified primary-literature bibliography for genomics panels, population allele
 * frequencies, ClinVar/GWAS/CPIC references, and trait associations.
 */
export const GENOMICS_CITATIONS: Readonly<Record<string, CitationRecord>> = {
  g1000_2015: {
    id: 'g1000_2015',
    authors: 'The 1000 Genomes Project Consortium, Auton, A., Brooks, L. D., ..., & Abecasis, G. R.',
    year: 2015,
    title: 'A global reference for human genetic variation',
    journal: 'Nature',
    doi: '10.1038/nature15393',
    url: 'https://doi.org/10.1038/nature15393',
  },
  gnomad2020: {
    id: 'gnomad2020',
    authors: 'Karczewski, K. J., Francioli, L. C., Tiao, G., ..., & MacArthur, D. G.',
    year: 2020,
    title: 'The mutational constraint spectrum quantified from variation in 141,456 humans',
    journal: 'Nature',
    doi: '10.1038/s41586-020-2308-7',
    url: 'https://doi.org/10.1038/s41586-020-2308-7',
  },
  kosoy2009: {
    id: 'kosoy2009',
    authors: 'Kosoy, R., Nassir, R., Tian, C., ..., & Seldin, M. F.',
    year: 2009,
    title: 'Ancestry informative marker sets for determining continental origin and admixture proportions in common populations in America',
    journal: 'Human Mutation',
    doi: '10.1002/humu.20822',
    url: 'https://doi.org/10.1002/humu.20822',
  },
  clinvar2018: {
    id: 'clinvar2018',
    authors: 'Landrum, M. J., Lee, J. M., Benson, M., ..., & Maglott, D. R.',
    year: 2018,
    title: 'ClinVar: improving access to variant interpretations and supporting evidence',
    journal: 'Nucleic Acids Research',
    doi: '10.1093/nar/gkx1153',
    url: 'https://doi.org/10.1093/nar/gkx1153',
  },
  gwas2023: {
    id: 'gwas2023',
    authors: 'Sollis, E., Mosaku, A., Abid, A., ..., & Harris, L. W.',
    year: 2023,
    title: 'The NHGRI-EBI GWAS Catalog: knowledgebase and deposition resource',
    journal: 'Nucleic Acids Research',
    doi: '10.1093/nar/gkac1010',
    url: 'https://doi.org/10.1093/nar/gkac1010',
  },
  cpic2011: {
    id: 'cpic2011',
    authors: 'Relling, M. V., & Klein, T. E.',
    year: 2011,
    title: 'CPIC: Clinical Pharmacogenetics Implementation Consortium of the Pharmacogenomics Research Network',
    journal: 'Clinical Pharmacology & Therapeutics',
    doi: '10.1038/clpt.2010.279',
    url: 'https://doi.org/10.1038/clpt.2010.279',
  },
  eiberg2008: {
    id: 'eiberg2008',
    authors: 'Eiberg, H., Troelsen, J., Nielsen, M., ..., & Hansen, L.',
    year: 2008,
    title: 'Blue eye color in humans may be caused by a perfectly associated founder mutation in a regulatory element located within the HERC2 gene inhibiting OCA2 expression',
    journal: 'Human Genetics',
    doi: '10.1007/s00439-007-0460-x',
    url: 'https://doi.org/10.1007/s00439-007-0460-x',
  },
  enattah2002: {
    id: 'enattah2002',
    authors: 'Enattah, N. S., Sahi, T., Savilahti, E., ..., & Jarvela, I.',
    year: 2002,
    title: 'Identification of a variant associated with adult-type hypolactasia',
    journal: 'Nature Genetics',
    doi: '10.1038/ng826',
    url: 'https://doi.org/10.1038/ng826',
  },
  yang2003actn3: {
    id: 'yang2003actn3',
    authors: 'Yang, N., MacArthur, D. G., Gulbin, J. P., ..., & North, K. N.',
    year: 2003,
    title: 'ACTN3 Genotype Is Associated with Human Elite Athletic Performance',
    journal: 'The American Journal of Human Genetics',
    doi: '10.1086/377590',
    url: 'https://doi.org/10.1086/377590',
  },
  yoshiura2006: {
    id: 'yoshiura2006',
    authors: 'Yoshiura, K., Kinoshita, A., Ishida, T., ..., & Niikawa, N.',
    year: 2006,
    title: 'A SNP in the ABCC11 gene is the determinant of human earwax type',
    journal: 'Nature Genetics',
    doi: '10.1038/ng1733',
    url: 'https://doi.org/10.1038/ng1733',
  },
  kim2003tas2r38: {
    id: 'kim2003tas2r38',
    authors: 'Kim, U. K., Jorgenson, E., Coon, H., ..., & Drayna, D.',
    year: 2003,
    title: 'Positional Cloning of the Human Quantitative Trait Locus Underlying Taste Sensitivity to Phenylthiocarbamide',
    journal: 'Science',
    doi: '10.1126/science.1080190',
    url: 'https://doi.org/10.1126/science.1080190',
  },
  cornelis2006cyp1a2: {
    id: 'cornelis2006cyp1a2',
    authors: 'Cornelis, M. C., El-Sohemy, A., Kabagambe, E. K., & Campos, H.',
    year: 2006,
    title: 'Coffee, CYP1A2 Genotype, and Risk of Myocardial Infarction',
    journal: 'JAMA',
    doi: '10.1001/jama.295.10.1135',
    url: 'https://doi.org/10.1001/jama.295.10.1135',
  },
  corder1993apoe: {
    id: 'corder1993apoe',
    authors: 'Corder, E. H., Saunders, A. M., Strittmatter, W. J., ..., & Pericak-Vance, M. A.',
    year: 1993,
    title: 'Gene Dose of Apolipoprotein E Type 4 Allele and the Risk of Alzheimer\'s Disease in Late Onset Families',
    journal: 'Science',
    doi: '10.1126/science.8346443',
    url: 'https://doi.org/10.1126/science.8346443',
  },
};

export interface AimMarkerDefinition {
  readonly rsid: string;
  readonly chrom: number;
  readonly posHg19: number;
  readonly ref: string;
  readonly alt: string;
  readonly af: Readonly<Record<ContinentalAncestryId, number>>;
}

export interface YdnaSnpDefinition {
  readonly rsid: string;
  readonly snpName: string;
  readonly cladeId: string;
  readonly depth: number;
  readonly posHg19: number;
  readonly ancestralAllele: string;
  readonly derivedAllele: string;
}

export interface ChromosomeGeometry {
  readonly chrom: number;
  readonly lengthBp: number;
  readonly centromereBp: number;
}

export interface ContinentalAncestryMeta {
  readonly id: ContinentalAncestryId;
  readonly label: string;
  readonly shortLabel: string;
  readonly color: string;
  readonly ink: string;
}

export const CONTINENTAL_ANCESTRY_ORDER: readonly ContinentalAncestryId[] = [
  'EUR_NFE',
  'EUR_FIN',
  'AFR',
  'EAS',
  'SAS',
  'AMR',
];

/**
 * Continental and sub-continental ancestry labels and WCAG AA compliant (>= 4.5:1 vs #ffffff)
 * color swatches used by the chromosome painting HMM.
 */
export const CONTINENTAL_ANCESTRY_META: Readonly<Record<ContinentalAncestryId, ContinentalAncestryMeta>> = {
  EUR_NFE: {
    id: 'EUR_NFE',
    label: 'European (Non-Finnish)',
    shortLabel: 'EUR (NFE)',
    color: '#1d4ed8',
    ink: '#ffffff',
  },
  EUR_FIN: {
    id: 'EUR_FIN',
    label: 'European (Finnish / Baltic)',
    shortLabel: 'EUR (FIN)',
    color: '#0e7490',
    ink: '#ffffff',
  },
  AFR: {
    id: 'AFR',
    label: 'African',
    shortLabel: 'AFR',
    color: '#b45309',
    ink: '#ffffff',
  },
  EAS: {
    id: 'EAS',
    label: 'East Asian',
    shortLabel: 'EAS',
    color: '#be185d',
    ink: '#ffffff',
  },
  SAS: {
    id: 'SAS',
    label: 'South Asian',
    shortLabel: 'SAS',
    color: '#6d28d9',
    ink: '#ffffff',
  },
  AMR: {
    id: 'AMR',
    label: 'Americas / Admixed',
    shortLabel: 'AMR',
    color: '#15803d',
    ink: '#ffffff',
  },
};

/**
 * Official GRCh37 (hg19) autosomal chromosome lengths and centromere midpoints (bp)
 * for chromosomes 1 through 22.
 */
export const GRCh37_CHROMOSOMES: readonly ChromosomeGeometry[] = [
  { chrom: 1, lengthBp: 249250621, centromereBp: 125200001 },
  { chrom: 2, lengthBp: 243199373, centromereBp: 93650001 },
  { chrom: 3, lengthBp: 198022430, centromereBp: 90900001 },
  { chrom: 4, lengthBp: 191154276, centromereBp: 50450001 },
  { chrom: 5, lengthBp: 180915260, centromereBp: 48400001 },
  { chrom: 6, lengthBp: 171115067, centromereBp: 61000001 },
  { chrom: 7, lengthBp: 159138663, centromereBp: 59850001 },
  { chrom: 8, lengthBp: 146364022, centromereBp: 45600001 },
  { chrom: 9, lengthBp: 141213431, centromereBp: 49000001 },
  { chrom: 10, lengthBp: 135534747, centromereBp: 40150001 },
  { chrom: 11, lengthBp: 135006516, centromereBp: 53650001 },
  { chrom: 12, lengthBp: 133851895, centromereBp: 35750001 },
  { chrom: 13, lengthBp: 115169878, centromereBp: 17900001 },
  { chrom: 14, lengthBp: 107349540, centromereBp: 17600001 },
  { chrom: 15, lengthBp: 102531392, centromereBp: 18250001 },
  { chrom: 16, lengthBp: 90354753, centromereBp: 36600001 },
  { chrom: 17, lengthBp: 81195210, centromereBp: 24000001 },
  { chrom: 18, lengthBp: 78077248, centromereBp: 17200001 },
  { chrom: 19, lengthBp: 59128983, centromereBp: 26500001 },
  { chrom: 20, lengthBp: 63025520, centromereBp: 27500001 },
  { chrom: 21, lengthBp: 48129895, centromereBp: 12600001 },
  { chrom: 22, lengthBp: 51304566, centromereBp: 15050001 },
];

/**
 * 93 live-verified autosomal Ancestry Informative Markers (AIMs) spanning chr1 through chr22.
 * Coordinates, alleles, and continental alt-allele frequencies are sourced from NIH MyVariant.info
 * (dbSNP GRCh37 + gnomAD genome AFs) paired with genuine 1000 Genomes Phase 3 / gnomAD SAS AFs
 * from Ensembl GRCh37 and dbNSFP, clamped to [0.005, 0.995] for log-likelihood stability.
 */
export const AIM_PANEL: readonly AimMarkerDefinition[] = [
  { rsid: 'rs1801131', chrom: 1, posHg19: 11854476, ref: 'T', alt: 'G', af: { EUR_NFE: 0.307372, EUR_FIN: 0.309442, AFR: 0.166283, EAS: 0.224871, SAS: 0.417178, AMR: 0.188679 } },
  { rsid: 'rs4908343', chrom: 1, posHg19: 27931698, ref: 'G', alt: 'A', af: { EUR_NFE: 0.827662, EUR_FIN: 0.910745, AFR: 0.169692, EAS: 0.577864, SAS: 0.560327, AMR: 0.754137 } },
  { rsid: 'rs3737576', chrom: 1, posHg19: 101709563, ref: 'T', alt: 'C', af: { EUR_NFE: 0.053991, EUR_FIN: 0.095855, AFR: 0.018157, EAS: 0.091667, SAS: 0.039877, AMR: 0.2981 } },
  { rsid: 'rs2814778', chrom: 1, posHg19: 159174683, ref: 'T', alt: 'C', af: { EUR_NFE: 0.005, EUR_FIN: 0.005, AFR: 0.827761, EAS: 0.005, SAS: 0.005, AMR: 0.054502 } },
  { rsid: 'rs1040404', chrom: 1, posHg19: 168159890, ref: 'G', alt: 'A', af: { EUR_NFE: 0.318761, EUR_FIN: 0.406106, AFR: 0.792997, EAS: 0.415484, SAS: 0.223926, AMR: 0.593381 } },
  { rsid: 'rs6003', chrom: 1, posHg19: 197031021, ref: 'C', alt: 'T', af: { EUR_NFE: 0.911807, EUR_FIN: 0.939263, AFR: 0.400254, EAS: 0.979434, SAS: 0.898773, AMR: 0.904255 } },
  { rsid: 'rs798443', chrom: 2, posHg19: 7968275, ref: 'G', alt: 'A', af: { EUR_NFE: 0.820761, EUR_FIN: 0.854839, AFR: 0.172307, EAS: 0.604756, SAS: 0.668712, AMR: 0.696934 } },
  { rsid: 'rs1876482', chrom: 2, posHg19: 17362568, ref: 'G', alt: 'A', af: { EUR_NFE: 0.059079, EUR_FIN: 0.142693, AFR: 0.01791, EAS: 0.750965, SAS: 0.224949, AMR: 0.196934 } },
  { rsid: 'rs1834619', chrom: 2, posHg19: 17901485, ref: 'G', alt: 'A', af: { EUR_NFE: 0.060439, EUR_FIN: 0.124352, AFR: 0.022049, EAS: 0.679537, SAS: 0.358896, AMR: 0.420804 } },
  { rsid: 'rs3827760', chrom: 2, posHg19: 109513601, ref: 'A', alt: 'G', af: { EUR_NFE: 0.011415, EUR_FIN: 0.054404, AFR: 0.013091, EAS: 0.940798, SAS: 0.013292, AMR: 0.425532 } },
  { rsid: 'rs260690', chrom: 2, posHg19: 109579738, ref: 'C', alt: 'A', af: { EUR_NFE: 0.924974, EUR_FIN: 0.851756, AFR: 0.442037, EAS: 0.04955, SAS: 0.886503, AMR: 0.521277 } },
  { rsid: 'rs4988235', chrom: 2, posHg19: 136608646, ref: 'G', alt: 'A', af: { EUR_NFE: 0.601156, EUR_FIN: 0.570853, AFR: 0.122843, EAS: 0.005, SAS: 0.113497, AMR: 0.20283 } },
  { rsid: 'rs182549', chrom: 2, posHg19: 136616754, ref: 'C', alt: 'T', af: { EUR_NFE: 0.607199, EUR_FIN: 0.574554, AFR: 0.12299, EAS: 0.005, SAS: 0.119632, AMR: 0.204009 } },
  { rsid: 'rs10427255', chrom: 2, posHg19: 146125523, ref: 'C', alt: 'T', af: { EUR_NFE: 0.539376, EUR_FIN: 0.430836, AFR: 0.566889, EAS: 0.523871, SAS: 0.551125, AMR: 0.667849 } },
  { rsid: 'rs53576', chrom: 3, posHg19: 8804371, ref: 'A', alt: 'G', af: { EUR_NFE: 0.66697, EUR_FIN: 0.557028, AFR: 0.772685, EAS: 0.335045, SAS: 0.551125, AMR: 0.630024 } },
  { rsid: 'rs12498138', chrom: 3, posHg19: 121459589, ref: 'G', alt: 'A', af: { EUR_NFE: 0.089144, EUR_FIN: 0.090435, AFR: 0.020317, EAS: 0.089974, SAS: 0.03681, AMR: 0.390995 } },
  { rsid: 'rs4833103', chrom: 4, posHg19: 38815502, ref: 'A', alt: 'C', af: { EUR_NFE: 0.4571, EUR_FIN: 0.261521, AFR: 0.914177, EAS: 0.995, SAS: 0.985685, AMR: 0.806147 } },
  { rsid: 'rs1801260', chrom: 4, posHg19: 56301369, ref: 'A', alt: 'G', af: { EUR_NFE: 0.303168, EUR_FIN: 0.340046, AFR: 0.170735, EAS: 0.074454, SAS: 0.383436, AMR: 0.270047 } },
  { rsid: 'rs2282679', chrom: 4, posHg19: 72608383, ref: 'T', alt: 'G', af: { EUR_NFE: 0.288127, EUR_FIN: 0.199942, AFR: 0.085783, EAS: 0.253213, SAS: 0.296524, AMR: 0.258255 } },
  { rsid: 'rs7657799', chrom: 4, posHg19: 105375423, ref: 'T', alt: 'G', af: { EUR_NFE: 0.022359, EUR_FIN: 0.006329, AFR: 0.698966, EAS: 0.176735, SAS: 0.06953, AMR: 0.063679 } },
  { rsid: 'rs870347', chrom: 5, posHg19: 6845035, ref: 'A', alt: 'C', af: { EUR_NFE: 0.065418, EUR_FIN: 0.113924, AFR: 0.07824, EAS: 0.497419, SAS: 0.146217, AMR: 0.371462 } },
  { rsid: 'rs1799945', chrom: 6, posHg19: 26091179, ref: 'C', alt: 'G', af: { EUR_NFE: 0.145222, EUR_FIN: 0.102188, AFR: 0.026999, EAS: 0.026958, SAS: 0.070552, AMR: 0.096927 } },
  { rsid: 'rs1800562', chrom: 6, posHg19: 26093141, ref: 'G', alt: 'A', af: { EUR_NFE: 0.059484, EUR_FIN: 0.035714, AFR: 0.009878, EAS: 0.005, SAS: 0.005, AMR: 0.029691 } },
  { rsid: 'rs7454108', chrom: 6, posHg19: 32681483, ref: 'T', alt: 'C', af: { EUR_NFE: 0.097226, EUR_FIN: 0.11802, AFR: 0.035354, EAS: 0.083655, SAS: 0.06832, AMR: 0.241745 } },
  { rsid: 'rs192655', chrom: 6, posHg19: 90518278, ref: 'G', alt: 'A', af: { EUR_NFE: 0.905223, EUR_FIN: 0.841197, AFR: 0.626902, EAS: 0.37141, SAS: 0.751534, AMR: 0.665877 } },
  { rsid: 'rs3823159', chrom: 6, posHg19: 136482727, ref: 'A', alt: 'G', af: { EUR_NFE: 0.010563, EUR_FIN: 0.057825, AFR: 0.745915, EAS: 0.070513, SAS: 0.066462, AMR: 0.255896 } },
  { rsid: 'rs917115', chrom: 7, posHg19: 28172586, ref: 'T', alt: 'C', af: { EUR_NFE: 0.214703, EUR_FIN: 0.183285, AFR: 0.707258, EAS: 0.972329, SAS: 0.54499, AMR: 0.511792 } },
  { rsid: 'rs10246939', chrom: 7, posHg19: 141672604, ref: 'T', alt: 'C', af: { EUR_NFE: 0.427227, EUR_FIN: 0.373921, AFR: 0.492398, EAS: 0.695624, SAS: 0.361963, AMR: 0.649165 } },
  { rsid: 'rs1726866', chrom: 7, posHg19: 141672705, ref: 'G', alt: 'A', af: { EUR_NFE: 0.572747, EUR_FIN: 0.62644, AFR: 0.323991, EAS: 0.303871, SAS: 0.638037, AMR: 0.34316 } },
  { rsid: 'rs713598', chrom: 7, posHg19: 141673345, ref: 'C', alt: 'G', af: { EUR_NFE: 0.387804, EUR_FIN: 0.350115, AFR: 0.482225, EAS: 0.693904, SAS: 0.344581, AMR: 0.626777 } },
  { rsid: 'rs1462906', chrom: 8, posHg19: 31896592, ref: 'T', alt: 'C', af: { EUR_NFE: 0.979248, EUR_FIN: 0.980437, AFR: 0.33122, EAS: 0.994865, SAS: 0.957055, AMR: 0.951651 } },
  { rsid: 'rs6990312', chrom: 8, posHg19: 110602317, ref: 'G', alt: 'T', af: { EUR_NFE: 0.127508, EUR_FIN: 0.0986, AFR: 0.645034, EAS: 0.012821, SAS: 0.328221, AMR: 0.261905 } },
  { rsid: 'rs2196051', chrom: 8, posHg19: 122124302, ref: 'A', alt: 'G', af: { EUR_NFE: 0.330434, EUR_FIN: 0.325086, AFR: 0.886588, EAS: 0.995, SAS: 0.810838, AMR: 0.629717 } },
  { rsid: 'rs1871534', chrom: 8, posHg19: 145639681, ref: 'G', alt: 'C', af: { EUR_NFE: 0.005, EUR_FIN: 0.005, AFR: 0.795202, EAS: 0.005, SAS: 0.005, AMR: 0.05201 } },
  { rsid: 'rs1333049', chrom: 9, posHg19: 22125503, ref: 'G', alt: 'C', af: { EUR_NFE: 0.485829, EUR_FIN: 0.416138, AFR: 0.241149, EAS: 0.496782, SAS: 0.490798, AMR: 0.490544 } },
  { rsid: 'rs728695', chrom: 9, posHg19: 85461521, ref: 'T', alt: 'C', af: { EUR_NFE: 0.334178, EUR_FIN: 0.304323, AFR: 0.163298, EAS: 0.171392, SAS: 0.248466, AMR: 0.375 } },
  { rsid: 'rs3814134', chrom: 9, posHg19: 127267689, ref: 'A', alt: 'G', af: { EUR_NFE: 0.011365, EUR_FIN: 0.005, AFR: 0.743723, EAS: 0.331403, SAS: 0.122699, AMR: 0.09316 } },
  { rsid: 'rs2073821', chrom: 9, posHg19: 135933122, ref: 'C', alt: 'T', af: { EUR_NFE: 0.113361, EUR_FIN: 0.147432, AFR: 0.023224, EAS: 0.349421, SAS: 0.212679, AMR: 0.307783 } },
  { rsid: 'rs2789823', chrom: 9, posHg19: 136769888, ref: 'G', alt: 'A', af: { EUR_NFE: 0.995, EUR_FIN: 0.995, AFR: 0.205815, EAS: 0.995, SAS: 0.995, AMR: 0.934834 } },
  { rsid: 'rs4918664', chrom: 10, posHg19: 94921065, ref: 'A', alt: 'G', af: { EUR_NFE: 0.124659, EUR_FIN: 0.179804, AFR: 0.039821, EAS: 0.89586, SAS: 0.392638, AMR: 0.433806 } },
  { rsid: 'rs10882167', chrom: 10, posHg19: 94929116, ref: 'C', alt: 'T', af: { EUR_NFE: 0.419544, EUR_FIN: 0.339306, AFR: 0.398133, EAS: 0.008974, SAS: 0.291411, AMR: 0.305425 } },
  { rsid: 'rs1057910', chrom: 10, posHg19: 96741053, ref: 'A', alt: 'C', af: { EUR_NFE: 0.067306, EUR_FIN: 0.062536, AFR: 0.012641, EAS: 0.028351, SAS: 0.109407, AMR: 0.044811 } },
  { rsid: 'rs10490924', chrom: 10, posHg19: 124214448, ref: 'G', alt: 'T', af: { EUR_NFE: 0.23715, EUR_FIN: 0.239356, AFR: 0.236569, EAS: 0.416774, SAS: 0.342536, AMR: 0.279481 } },
  { rsid: 'rs334', chrom: 11, posHg19: 5248232, ref: 'T', alt: 'A', af: { EUR_NFE: 0.005, EUR_FIN: 0.005, AFR: 0.040997, EAS: 0.005, SAS: 0.005, AMR: 0.005 } },
  { rsid: 'rs72921001', chrom: 11, posHg19: 6889648, ref: 'C', alt: 'A', af: { EUR_NFE: 0.379241, EUR_FIN: 0.376226, AFR: 0.197508, EAS: 0.27871, SAS: 0.425358, AMR: 0.334123 } },
  { rsid: 'rs6265', chrom: 11, posHg19: 27679916, ref: 'C', alt: 'T', af: { EUR_NFE: 0.179995, EUR_FIN: 0.165227, AFR: 0.03482, EAS: 0.485806, SAS: 0.202454, AMR: 0.150943 } },
  { rsid: 'rs1799963', chrom: 11, posHg19: 46761055, ref: 'G', alt: 'A', af: { EUR_NFE: 0.01245, EUR_FIN: 0.005, AFR: 0.005, EAS: 0.005, SAS: 0.005, AMR: 0.017689 } },
  { rsid: 'rs174547', chrom: 11, posHg19: 61570783, ref: 'T', alt: 'C', af: { EUR_NFE: 0.342656, EUR_FIN: 0.433468, AFR: 0.075852, EAS: 0.577419, SAS: 0.137014, AMR: 0.607311 } },
  { rsid: 'rs174570', chrom: 11, posHg19: 61597212, ref: 'C', alt: 'T', af: { EUR_NFE: 0.150448, EUR_FIN: 0.243516, AFR: 0.036075, EAS: 0.573834, SAS: 0.07362, AMR: 0.508274 } },
  { rsid: 'rs1815739', chrom: 11, posHg19: 66328095, ref: 'T', alt: 'C', af: { EUR_NFE: 0.585922, EUR_FIN: 0.693437, AFR: 0.833602, EAS: 0.550323, SAS: 0.413088, AMR: 0.374704 } },
  { rsid: 'rs1800498', chrom: 11, posHg19: 113291588, ref: 'G', alt: 'A', af: { EUR_NFE: 0.588404, EUR_FIN: 0.492795, AFR: 0.2041, EAS: 0.053273, SAS: 0.326176, AMR: 0.330969 } },
  { rsid: 'rs1079597', chrom: 11, posHg19: 113296286, ref: 'C', alt: 'T', af: { EUR_NFE: 0.16829, EUR_FIN: 0.207373, AFR: 0.161569, EAS: 0.407336, SAS: 0.288344, AMR: 0.34316 } },
  { rsid: 'rs2070586', chrom: 12, posHg19: 109277720, ref: 'G', alt: 'A', af: { EUR_NFE: 0.156141, EUR_FIN: 0.222382, AFR: 0.373133, EAS: 0.368082, SAS: 0.189162, AMR: 0.419811 } },
  { rsid: 'rs2238151', chrom: 12, posHg19: 112211833, ref: 'T', alt: 'C', af: { EUR_NFE: 0.326713, EUR_FIN: 0.342742, AFR: 0.882751, EAS: 0.951094, SAS: 0.691207, AMR: 0.495272 } },
  { rsid: 'rs671', chrom: 12, posHg19: 112241766, ref: 'G', alt: 'A', af: { EUR_NFE: 0.005, EUR_FIN: 0.005, AFR: 0.005, EAS: 0.267141, SAS: 0.005, AMR: 0.005 } },
  { rsid: 'rs7997709', chrom: 13, posHg19: 34847737, ref: 'C', alt: 'T', af: { EUR_NFE: 0.953054, EUR_FIN: 0.939988, AFR: 0.787405, EAS: 0.314028, SAS: 0.781186, AMR: 0.581754 } },
  { rsid: 'rs7326934', chrom: 13, posHg19: 49070512, ref: 'G', alt: 'C', af: { EUR_NFE: 0.023479, EUR_FIN: 0.005757, AFR: 0.677468, EAS: 0.017949, SAS: 0.034765, AMR: 0.099057 } },
  { rsid: 'rs12896399', chrom: 14, posHg19: 92773663, ref: 'G', alt: 'T', af: { EUR_NFE: 0.442273, EUR_FIN: 0.470927, AFR: 0.078039, EAS: 0.328349, SAS: 0.327198, AMR: 0.299763 } },
  { rsid: 'rs17580', chrom: 14, posHg19: 94847262, ref: 'T', alt: 'A', af: { EUR_NFE: 0.037743, EUR_FIN: 0.007772, AFR: 0.008494, EAS: 0.005, SAS: 0.005, AMR: 0.037736 } },
  { rsid: 'rs200354', chrom: 14, posHg19: 99375321, ref: 'G', alt: 'T', af: { EUR_NFE: 0.154774, EUR_FIN: 0.187608, AFR: 0.594535, EAS: 0.749354, SAS: 0.365031, AMR: 0.490544 } },
  { rsid: 'rs3784230', chrom: 14, posHg19: 105679055, ref: 'A', alt: 'G', af: { EUR_NFE: 0.42007, EUR_FIN: 0.374928, AFR: 0.874798, EAS: 0.066667, SAS: 0.242331, AMR: 0.457547 } },
  { rsid: 'rs1800407', chrom: 15, posHg19: 28230318, ref: 'C', alt: 'T', af: { EUR_NFE: 0.065945, EUR_FIN: 0.040587, AFR: 0.014686, EAS: 0.005, SAS: 0.026585, AMR: 0.044811 } },
  { rsid: 'rs12913832', chrom: 15, posHg19: 28365618, ref: 'A', alt: 'G', af: { EUR_NFE: 0.80397, EUR_FIN: 0.883487, AFR: 0.124971, EAS: 0.005, SAS: 0.070552, AMR: 0.222877 } },
  { rsid: 'rs12439433', chrom: 15, posHg19: 36220035, ref: 'A', alt: 'G', af: { EUR_NFE: 0.04118, EUR_FIN: 0.079689, AFR: 0.009523, EAS: 0.014139, SAS: 0.010225, AMR: 0.254137 } },
  { rsid: 'rs735480', chrom: 15, posHg19: 45152371, ref: 'T', alt: 'C', af: { EUR_NFE: 0.114056, EUR_FIN: 0.153337, AFR: 0.827499, EAS: 0.409032, SAS: 0.229039, AMR: 0.367925 } },
  { rsid: 'rs17822931', chrom: 16, posHg19: 48258198, ref: 'C', alt: 'T', af: { EUR_NFE: 0.142477, EUR_FIN: 0.244246, AFR: 0.030202, EAS: 0.871465, SAS: 0.481595, AMR: 0.156028 } },
  { rsid: 'rs9939609', chrom: 16, posHg19: 53820527, ref: 'T', alt: 'A', af: { EUR_NFE: 0.421562, EUR_FIN: 0.397008, AFR: 0.482262, EAS: 0.130937, SAS: 0.288344, AMR: 0.254137 } },
  { rsid: 'rs1805008', chrom: 16, posHg19: 89986144, ref: 'C', alt: 'T', af: { EUR_NFE: 0.077223, EUR_FIN: 0.071799, AFR: 0.012293, EAS: 0.005, SAS: 0.005, AMR: 0.008255 } },
  { rsid: 'rs1805009', chrom: 16, posHg19: 89986546, ref: 'G', alt: 'C', af: { EUR_NFE: 0.016018, EUR_FIN: 0.005, AFR: 0.005, EAS: 0.005, SAS: 0.005, AMR: 0.005 } },
  { rsid: 'rs4411548', chrom: 17, posHg19: 40658533, ref: 'C', alt: 'T', af: { EUR_NFE: 0.290151, EUR_FIN: 0.301957, AFR: 0.18516, EAS: 0.025641, SAS: 0.150307, AMR: 0.303066 } },
  { rsid: 'rs2593595', chrom: 17, posHg19: 41056245, ref: 'A', alt: 'G', af: { EUR_NFE: 0.195525, EUR_FIN: 0.208189, AFR: 0.843009, EAS: 0.167522, SAS: 0.309816, AMR: 0.26533 } },
  { rsid: 'rs17642714', chrom: 17, posHg19: 48726132, ref: 'A', alt: 'T', af: { EUR_NFE: 0.277677, EUR_FIN: 0.373921, AFR: 0.056398, EAS: 0.005, SAS: 0.129857, AMR: 0.1974 } },
  { rsid: 'rs4471745', chrom: 17, posHg19: 53568884, ref: 'G', alt: 'A', af: { EUR_NFE: 0.071327, EUR_FIN: 0.050491, AFR: 0.067065, EAS: 0.124196, SAS: 0.095092, AMR: 0.042553 } },
  { rsid: 'rs2033111', chrom: 17, posHg19: 53788280, ref: 'A', alt: 'G', af: { EUR_NFE: 0.094456, EUR_FIN: 0.08458, AFR: 0.450738, EAS: 0.395753, SAS: 0.144172, AMR: 0.35867 } },
  { rsid: 'rs11652805', chrom: 17, posHg19: 62987151, ref: 'C', alt: 'T', af: { EUR_NFE: 0.832186, EUR_FIN: 0.830069, AFR: 0.170813, EAS: 0.762306, SAS: 0.794479, AMR: 0.771226 } },
  { rsid: 'rs2042762', chrom: 18, posHg19: 35277622, ref: 'T', alt: 'C', af: { EUR_NFE: 0.046875, EUR_FIN: 0.084292, AFR: 0.011708, EAS: 0.005, SAS: 0.02045, AMR: 0.271226 } },
  { rsid: 'rs7226659', chrom: 18, posHg19: 40488279, ref: 'G', alt: 'T', af: { EUR_NFE: 0.029171, EUR_FIN: 0.057805, AFR: 0.036059, EAS: 0.624679, SAS: 0.141104, AMR: 0.186461 } },
  { rsid: 'rs4891825', chrom: 18, posHg19: 67867663, ref: 'G', alt: 'A', af: { EUR_NFE: 0.908684, EUR_FIN: 0.913406, AFR: 0.2422, EAS: 0.995, SAS: 0.881391, AMR: 0.867925 } },
  { rsid: 'rs7251928', chrom: 19, posHg19: 4077096, ref: 'A', alt: 'C', af: { EUR_NFE: 0.216682, EUR_FIN: 0.221774, AFR: 0.796172, EAS: 0.016753, SAS: 0.207566, AMR: 0.176123 } },
  { rsid: 'rs8113143', chrom: 19, posHg19: 33652247, ref: 'C', alt: 'A', af: { EUR_NFE: 0.312012, EUR_FIN: 0.290899, AFR: 0.878966, EAS: 0.759259, SAS: 0.706544, AMR: 0.596927 } },
  { rsid: 'rs2303798', chrom: 19, posHg19: 42410331, ref: 'G', alt: 'A', af: { EUR_NFE: 0.006035, EUR_FIN: 0.051873, AFR: 0.584873, EAS: 0.237387, SAS: 0.185072, AMR: 0.045991 } },
  { rsid: 'rs429358', chrom: 19, posHg19: 45411941, ref: 'T', alt: 'C', af: { EUR_NFE: 0.141796, EUR_FIN: 0.191864, AFR: 0.212191, EAS: 0.096879, SAS: 0.086912, AMR: 0.123223 } },
  { rsid: 'rs7412', chrom: 19, posHg19: 45412079, ref: 'C', alt: 'T', af: { EUR_NFE: 0.082082, EUR_FIN: 0.041446, AFR: 0.106134, EAS: 0.081619, SAS: 0.043967, AMR: 0.041565 } },
  { rsid: 'rs2532060', chrom: 19, posHg19: 55614923, ref: 'T', alt: 'C', af: { EUR_NFE: 0.411837, EUR_FIN: 0.476879, AFR: 0.862351, EAS: 0.772844, SAS: 0.699387, AMR: 0.517689 } },
  { rsid: 'rs6104567', chrom: 20, posHg19: 10195433, ref: 'T', alt: 'G', af: { EUR_NFE: 0.272461, EUR_FIN: 0.369816, AFR: 0.14908, EAS: 0.539948, SAS: 0.392638, AMR: 0.514151 } },
  { rsid: 'rs73598374', chrom: 20, posHg19: 43280227, ref: 'C', alt: 'T', af: { EUR_NFE: 0.055751, EUR_FIN: 0.060465, AFR: 0.009491, EAS: 0.053687, SAS: 0.116564, AMR: 0.029904 } },
  { rsid: 'rs310644', chrom: 20, posHg19: 62159504, ref: 'T', alt: 'C', af: { EUR_NFE: 0.052457, EUR_FIN: 0.031142, AFR: 0.78767, EAS: 0.039744, SAS: 0.406953, AMR: 0.091981 } },
  { rsid: 'rs2835370', chrom: 21, posHg19: 37885625, ref: 'C', alt: 'T', af: { EUR_NFE: 0.916559, EUR_FIN: 0.823936, AFR: 0.593541, EAS: 0.53871, SAS: 0.784254, AMR: 0.622642 } },
  { rsid: 'rs1296819', chrom: 22, posHg19: 18076546, ref: 'C', alt: 'A', af: { EUR_NFE: 0.241984, EUR_FIN: 0.236191, AFR: 0.69229, EAS: 0.14249, SAS: 0.122699, AMR: 0.238771 } },
  { rsid: 'rs4680', chrom: 22, posHg19: 19951271, ref: 'G', alt: 'A', af: { EUR_NFE: 0.522065, EUR_FIN: 0.551326, AFR: 0.311175, EAS: 0.262211, SAS: 0.440695, AMR: 0.394799 } },
  { rsid: 'rs5751876', chrom: 22, posHg19: 24837301, ref: 'T', alt: 'C', af: { EUR_NFE: 0.608588, EUR_FIN: 0.576457, AFR: 0.370741, EAS: 0.484536, SAS: 0.336401, AMR: 0.612028 } },
  { rsid: 'rs2024566', chrom: 22, posHg19: 41697338, ref: 'A', alt: 'G', af: { EUR_NFE: 0.304266, EUR_FIN: 0.339585, AFR: 0.143449, EAS: 0.073454, SAS: 0.375256, AMR: 0.591017 } },
  { rsid: 'rs9615362', chrom: 22, posHg19: 46795141, ref: 'C', alt: 'A', af: { EUR_NFE: 0.099195, EUR_FIN: 0.074799, AFR: 0.601613, EAS: 0.017972, SAS: 0.083845, AMR: 0.080378 } },
];

/**
 * 28 live-verified GRCh37 chrY ISOGG diagnostic Y-SNP markers covering major West Eurasian
 * and global macro-haplogroups and deep subclades. Allele polarity is verified on the GRCh37
 * forward (+) strand via NCBI dbSNP / Ensembl GRCh37 / ISOGG.
 */
export const YDNA_SNP_PANEL: readonly YdnaSnpDefinition[] = [
  { rsid: 'rs9341296', snpName: 'M253', cladeId: 'I1-M253', depth: 3, posHg19: 15022707, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs17307294', snpName: 'M438', cladeId: 'I2', depth: 1, posHg19: 16638804, ancestralAllele: 'A', derivedAllele: 'G' },
  { rsid: 'rs367573274', snpName: 'M223', cladeId: 'I2a2a-M223', depth: 3, posHg19: 21717307, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs781198385', snpName: 'L801', cladeId: 'I2a2a-M223', depth: 4, posHg19: 21763755, ancestralAllele: 'A', derivedAllele: 'C' },
  { rsid: 'rs536596864', snpName: 'L621', cladeId: 'I2a-L621', depth: 3, posHg19: 18760081, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs2032629', snpName: 'M26', cladeId: 'I2a1a-M26', depth: 3, posHg19: 21865821, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs9786153', snpName: 'M269', cladeId: 'R1b', depth: 1, posHg19: 22739367, ancestralAllele: 'T', derivedAllele: 'C' },
  { rsid: 'rs34276300', snpName: 'P312', cladeId: 'R1b-Other', depth: 2, posHg19: 22157311, ancestralAllele: 'C', derivedAllele: 'A' },
  { rsid: 'rs16981293', snpName: 'U106', cladeId: 'R1b-U106', depth: 3, posHg19: 8796078, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs1236440', snpName: 'U152', cladeId: 'R1b-U152', depth: 3, posHg19: 15333149, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs11799226', snpName: 'L21', cladeId: 'R1b-L21', depth: 3, posHg19: 15654428, ancestralAllele: 'C', derivedAllele: 'G' },
  { rsid: 'rs20321', snpName: 'M222', cladeId: 'R1b-L21', depth: 4, posHg19: 14902414, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs17316771', snpName: 'M417', cladeId: 'R1a', depth: 1, posHg19: 8533735, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs375323198', snpName: 'M458', cladeId: 'R1a-M458', depth: 3, posHg19: 24366464, ancestralAllele: 'A', derivedAllele: 'G' },
  { rsid: 'rs767265794', snpName: 'Z284', cladeId: 'R1a-Z284', depth: 3, posHg19: 8717196, ancestralAllele: 'C', derivedAllele: 'G' },
  { rsid: 'rs566323605', snpName: 'Z93', cladeId: 'R1a-Z93', depth: 3, posHg19: 7552356, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs368977028', snpName: 'M78', cladeId: 'E1b1b', depth: 2, posHg19: 21893303, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs368031074', snpName: 'V13', cladeId: 'E-V13', depth: 3, posHg19: 6842263, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs2032640', snpName: 'M81', cladeId: 'E-M81', depth: 3, posHg19: 21892572, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs2032604', snpName: 'M172', cladeId: 'J2', depth: 1, posHg19: 14969634, ancestralAllele: 'T', derivedAllele: 'G' },
  { rsid: 'rs774409727', snpName: 'L283', cladeId: 'J2b-L283', depth: 3, posHg19: 6932663, ancestralAllele: 'C', derivedAllele: 'G' },
  { rsid: 'rs8179022', snpName: 'M241', cladeId: 'J2b-L283', depth: 2, posHg19: 15018459, ancestralAllele: 'G', derivedAllele: 'A' },
  { rsid: 'rs9341313', snpName: 'M267', cladeId: 'J1', depth: 2, posHg19: 22741818, ancestralAllele: 'T', derivedAllele: 'G' },
  { rsid: 'rs370167410', snpName: 'P15', cladeId: 'G2a', depth: 2, posHg19: 23244026, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs35141399', snpName: 'L497', cladeId: 'G2a', depth: 3, posHg19: 17423320, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs34442126', snpName: 'M46', cladeId: 'N1c-Tat', depth: 2, posHg19: 14922583, ancestralAllele: 'T', derivedAllele: 'C' },
  { rsid: 'rs8179021', snpName: 'M242', cladeId: 'Q', depth: 2, posHg19: 15018582, ancestralAllele: 'C', derivedAllele: 'T' },
  { rsid: 'rs20320', snpName: 'M184', cladeId: 'T', depth: 2, posHg19: 14898163, ancestralAllele: 'G', derivedAllele: 'A' },
];

/**
 * 45 live-verified GRCh37 trait, nutrition/fitness, sleep/neuro, pharmacogenomics, and ClinVar
 * health awareness markers across all 5 TraitCategoryId categories.
 * Every summary is original clean-room text grounded in NCBI ClinVar, NHGRI-EBI GWAS Catalog,
 * NCBI dbSNP, CPIC, and cited peer-reviewed literature.
 */
export const TRAITS_CATALOG: readonly TraitMarkerDefinition[] = [
  // =========================================================================
  // PHYSICAL & SENSORY TRAITS (11 markers)
  // =========================================================================
  {
    rsid: 'rs12913832',
    gene: 'HERC2',
    chrom: '15',
    posHg19: 28365618,
    ref: 'A',
    alt: 'G',
    category: 'physical',
    title: 'Eye Color Enhancer (HERC2 / OCA2)',
    effectAllele: 'G',
    genotypes: {
      GG: {
        label: 'Likely blue or light eyes',
        summary: 'Two copies of the derived G allele strongly downregulate the nearby OCA2 promoter, reducing iris melanin.',
        impact: 'notable',
      },
      AG: {
        label: 'Carrier of light-eye enhancer (brown, hazel, or green)',
        summary: 'One G allele commonly produces brown, hazel, or green eyes depending on modifier variants such as OCA2 rs1800407.',
        impact: 'typical',
      },
      AA: {
        label: 'Likely brown eyes',
        summary: 'Two ancestral A alleles support typical OCA2 expression and darker iris pigmentation.',
        impact: 'typical',
      },
    },
    citationId: 'eiberg2008',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs1800407',
    gene: 'OCA2',
    chrom: '15',
    posHg19: 28230318,
    ref: 'C',
    alt: 'T',
    category: 'physical',
    title: 'Eye Color Modifier (OCA2 R419Q)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical OCA2 R419R background',
        summary: 'No R419Q lightening modifier detected; eye pigmentation follows HERC2 and other pigmentation loci.',
        impact: 'typical',
      },
      CT: {
        label: 'One green/hazel shift allele (R419Q)',
        summary: 'The T allele shifts darker iris backgrounds toward green, hazel, or lighter brown hues.',
        impact: 'notable',
      },
      TT: {
        label: 'Two green/hazel shift alleles (Q419Q)',
        summary: 'Homozygous T alleles are associated with green, blue-green, or light hazel eye pigmentation.',
        impact: 'notable',
      },
    },
    citationId: 'eiberg2008',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs16891982',
    gene: 'SLC45A2',
    chrom: '5',
    posHg19: 33951693,
    ref: 'C',
    alt: 'G',
    category: 'physical',
    title: 'Skin, Hair & Eye Pigmentation (SLC45A2 L374F)',
    effectAllele: 'G',
    genotypes: {
      GG: {
        label: 'Derived Phe374/Phe374 light pigmentation',
        summary: 'Homozygous G alleles occur at high frequency in Europe and reduce melanocyte melanin synthesis.',
        impact: 'notable',
      },
      CG: {
        label: 'Heterozygous Leu374/Phe374 pigmentation',
        summary: 'Carrying one ancestral C and one derived G allele corresponds to intermediate pigmentation effects.',
        impact: 'typical',
      },
      CC: {
        label: 'Ancestral Leu374/Leu374 pigmentation',
        summary: 'Two ancestral C alleles support higher melanin production across skin, hair, and iris tissue.',
        impact: 'typical',
      },
    },
    citationId: 'kosoy2009',
    sourceDatabase: 'NCBI dbSNP / ClinVar',
  },
  {
    rsid: 'rs1426654',
    gene: 'SLC24A5',
    chrom: '15',
    posHg19: 48426484,
    ref: 'A',
    alt: 'G',
    category: 'physical',
    title: 'Major Skin Pigmentation Locus (SLC24A5 A111T)',
    effectAllele: 'A',
    genotypes: {
      AA: {
        label: 'Derived Thr111/Thr111 light skin allele',
        summary: 'Nearly fixed in European and West Asian populations, this variant accounts for a large share of light skin pigmentation variance.',
        impact: 'notable',
      },
      AG: {
        label: 'Heterozygous Ala111/Thr111 pigmentation',
        summary: 'One derived A allele and one ancestral G allele produce an intermediate melanosome phenotype.',
        impact: 'typical',
      },
      GG: {
        label: 'Ancestral Ala111/Ala111 pigmentation',
        summary: 'Two ancestral G alleles retain baseline SLC24A5 cation exchange and higher melanin synthesis.',
        impact: 'typical',
      },
    },
    citationId: 'kosoy2009',
    sourceDatabase: 'NCBI dbSNP / ClinVar',
  },
  {
    rsid: 'rs1805007',
    gene: 'MC1R',
    chrom: '16',
    posHg19: 89986117,
    ref: 'C',
    alt: 'T',
    category: 'physical',
    title: 'Red Hair & Fair UV-Sensitive Skin (MC1R R151C)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical MC1R Arg151 receptor',
        summary: 'No R151C variant detected; baseline melanocortin-1 receptor signaling at this site.',
        impact: 'typical',
      },
      CT: {
        label: 'Carrier of MC1R R151C variant',
        summary: 'One T allele is associated with fairer skin, freckling, greater UV sensitivity, and red-hair carrier status.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous MC1R R151C (Cys151/Cys151)',
        summary: 'Two T alleles markedly shift melanin toward pheomelanin, strongly associated with red hair and heightened sun sensitivity.',
        impact: 'elevated',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI ClinVar / GWAS Catalog',
  },
  {
    rsid: 'rs1805008',
    gene: 'MC1R',
    chrom: '16',
    posHg19: 89986144,
    ref: 'C',
    alt: 'T',
    category: 'physical',
    title: 'Fair Skin & Freckling Modifier (MC1R R160W)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical MC1R Arg160 receptor',
        summary: 'No R160W variant detected at this coding position.',
        impact: 'typical',
      },
      CT: {
        label: 'Carrier of MC1R R160W variant',
        summary: 'One T allele increases freckling tendency, UV burn sensitivity, and auburn or red hair probability when paired with other MC1R alleles.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous MC1R R160W (Trp160/Trp160)',
        summary: 'Two T alleles reduce MC1R signaling and are strongly associated with fair skin, freckling, and red or auburn hair.',
        impact: 'elevated',
      },
    },
    citationId: 'gnomad2020',
    sourceDatabase: 'NCBI ClinVar / gnomAD',
  },
  {
    rsid: 'rs17822931',
    gene: 'ABCC11',
    chrom: '16',
    posHg19: 48258198,
    ref: 'C',
    alt: 'T',
    category: 'physical',
    title: 'Earwax Type & Axillary Odor (ABCC11 G180R)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Wet earwax & typical apocrine secretion',
        summary: 'Two ancestral C alleles encode functional ABCC11 transport associated with wet earwax and typical axillary odor.',
        impact: 'typical',
      },
      CT: {
        label: 'Wet earwax (carrier of dry-earwax T allele)',
        summary: 'One C allele is sufficient for wet earwax; the T allele acts recessively.',
        impact: 'typical',
      },
      TT: {
        label: 'Dry earwax & minimal axillary odor',
        summary: 'Homozygous T alleles abolish ABCC11 apocrine secretion, producing dry earwax and markedly reduced underarm odor.',
        impact: 'notable',
      },
    },
    citationId: 'yoshiura2006',
    sourceDatabase: 'NCBI dbSNP / ClinVar',
  },
  {
    rsid: 'rs713598',
    gene: 'TAS2R38',
    chrom: '7',
    posHg19: 141673345,
    ref: 'C',
    alt: 'G',
    category: 'physical',
    title: 'Bitter Taste Sensitivity (TAS2R38 A49P)',
    effectAllele: 'G',
    genotypes: {
      GG: {
        label: 'Strong PTC/PROP bitter taster (Pro49/Pro49)',
        summary: 'Two G alleles on the forward strand encode Pro49 in the PAV taster haplotype, increasing bitter sensitivity to cruciferous compounds.',
        impact: 'notable',
      },
      CG: {
        label: 'Moderate bitter taster (Pro49/Ala49)',
        summary: 'Heterozygous genotype typically confers intermediate bitter taste detection for PTC and related thiourea compounds.',
        impact: 'typical',
      },
      CC: {
        label: 'Reduced bitter sensitivity (Ala49/Ala49)',
        summary: 'Two C alleles encode Ala49 in the AVI non-taster haplotype, reducing perceived bitterness of PTC/PROP.',
        impact: 'typical',
      },
    },
    citationId: 'kim2003tas2r38',
    sourceDatabase: 'NCBI dbSNP / ClinVar',
  },
  {
    rsid: 'rs72921001',
    gene: 'OR10A2',
    chrom: '11',
    posHg19: 6889648,
    ref: 'C',
    alt: 'A',
    category: 'physical',
    title: 'Cilantro Soapy-Taste Perception (OR6A2 / OR10A2 Cluster)',
    effectAllele: 'C',
    genotypes: {
      CC: {
        label: 'Higher odds of soapy cilantro taste',
        summary: 'Two C alleles near the OR6A2 olfactory receptor cluster are linked in GWAS to greater detection of soapy aldehyde notes in cilantro.',
        impact: 'notable',
      },
      AC: {
        label: 'Intermediate cilantro aldehyde sensitivity',
        summary: 'One C and one A allele confer moderate statistical odds of perceiving a soapy flavor in fresh cilantro.',
        impact: 'typical',
      },
      AA: {
        label: 'Lower odds of soapy cilantro taste',
        summary: 'Each A allele lowers the odds of reporting a soapy taste for cilantro in population GWAS.',
        impact: 'typical',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },
  {
    rsid: 'rs3827760',
    gene: 'EDAR',
    chrom: '2',
    posHg19: 109513601,
    ref: 'A',
    alt: 'G',
    category: 'physical',
    title: 'Hair Shaft Thickness & Dental Morphology (EDAR V370A)',
    effectAllele: 'G',
    genotypes: {
      AA: {
        label: 'Ancestral Val370/Val370 finer hair shaft',
        summary: 'Two A alleles represent the ancestral EDAR receptor associated with typical West Eurasian hair diameter.',
        impact: 'typical',
      },
      AG: {
        label: 'Heterozygous Val370/Ala370 intermediate shaft',
        summary: 'One derived G allele confers an additive increase in hair shaft diameter and eccrine sweat gland density.',
        impact: 'notable',
      },
      GG: {
        label: 'Derived Ala370/Ala370 thicker straight hair shaft',
        summary: 'Two derived G alleles (high frequency in East Asian and Indigenous American populations) produce thicker hair shafts and shovel-shaped incisors.',
        impact: 'notable',
      },
    },
    citationId: 'g1000_2015',
    sourceDatabase: 'NCBI dbSNP / 1000 Genomes',
  },
  {
    rsid: 'rs11803731',
    gene: 'TCHH',
    chrom: '1',
    posHg19: 152083325,
    ref: 'A',
    alt: 'T',
    category: 'physical',
    title: 'Hair Texture & Straightness (TCHH L790M)',
    effectAllele: 'T',
    genotypes: {
      AA: {
        label: 'Higher probability of wavy or curly hair',
        summary: 'Two ancestral forward-strand A alleles (coding Leu790) are associated with wavier or curlier hair texture in European-ancestry GWAS.',
        impact: 'typical',
      },
      AT: {
        label: 'Intermediate straight-to-wavy hair tendency',
        summary: 'One derived forward-strand T allele (coding Met790) shifts trichohyalin hair follicle structure toward straighter hair.',
        impact: 'typical',
      },
      TT: {
        label: 'Higher probability of straight hair',
        summary: 'Two derived forward-strand T alleles (coding Met790) show the strongest single-SNP association with straight hair morphology in Europeans.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },

  // =========================================================================
  // NUTRITION, METABOLISM & FITNESS (10 markers)
  // =========================================================================
  {
    rsid: 'rs4988235',
    gene: 'MCM6',
    chrom: '2',
    posHg19: 136608646,
    ref: 'G',
    alt: 'A',
    category: 'nutrition_fitness',
    title: 'Lactase Persistence (-13910C>T in MCM6 / LCT)',
    effectAllele: 'A',
    genotypes: {
      AA: {
        label: 'Lactase persistent (dairy digestion maintained)',
        summary: 'Two derived A alleles (coding -13910TT) keep the LCT gene active into adulthood for lactose digestion.',
        impact: 'notable',
      },
      AG: {
        label: 'Lactase persistent (dominant carrier)',
        summary: 'One derived A allele (coding -13910CT) is typically sufficient to maintain adult intestinal lactase expression.',
        impact: 'typical',
      },
      GG: {
        label: 'Ancestral lactase non-persistent',
        summary: 'Two G alleles (coding -13910CC) are associated with reduced adult lactase expression and potential lactose intolerance.',
        impact: 'notable',
      },
    },
    citationId: 'enattah2002',
    sourceDatabase: 'NCBI ClinVar / dbSNP',
  },
  {
    rsid: 'rs182549',
    gene: 'MCM6',
    chrom: '2',
    posHg19: 136616754,
    ref: 'C',
    alt: 'T',
    category: 'nutrition_fitness',
    title: 'Lactase Persistence Haplotype Tag (-22018G>A)',
    effectAllele: 'T',
    genotypes: {
      TT: {
        label: 'Lactase persistent haplotype (-22018AA)',
        summary: 'Two derived T alleles travel in strong linkage disequilibrium with European lactase persistence.',
        impact: 'notable',
      },
      CT: {
        label: 'Lactase persistent haplotype carrier',
        summary: 'One derived T allele generally co-segregates with adult lactase persistence in European lineages.',
        impact: 'typical',
      },
      CC: {
        label: 'Ancestral lactase non-persistent tag',
        summary: 'Two C alleles match the ancestral haplotype linked to adult-type hypolactasia.',
        impact: 'notable',
      },
    },
    citationId: 'enattah2002',
    sourceDatabase: 'NCBI dbSNP',
  },
  {
    rsid: 'rs1815739',
    gene: 'ACTN3',
    chrom: '11',
    posHg19: 66328095,
    ref: 'T',
    alt: 'C',
    category: 'nutrition_fitness',
    title: 'Fast-Twitch Muscle Fiber Composition (ACTN3 R577X)',
    effectAllele: 'C',
    genotypes: {
      CC: {
        label: 'Power / sprint profile (R577R)',
        summary: 'Two functional C alleles produce full alpha-actinin-3 in fast-twitch muscle fibers, enriched in sprint and power athletes.',
        impact: 'notable',
      },
      CT: {
        label: 'Mixed power & endurance profile (R577X)',
        summary: 'One functional C allele and one stop-codon T allele preserve alpha-actinin-3 expression for balanced athletic capacity.',
        impact: 'typical',
      },
      TT: {
        label: 'Endurance-shifted profile (577XX)',
        summary: 'Two T stop-codon alleles cause benign alpha-actinin-3 deficiency, shifting skeletal muscle metabolism toward oxidative endurance.',
        impact: 'notable',
      },
    },
    citationId: 'yang2003actn3',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs762551',
    gene: 'CYP1A2',
    chrom: '15',
    posHg19: 75041917,
    ref: 'C',
    alt: 'A',
    category: 'nutrition_fitness',
    title: 'Caffeine Metabolism Rate (CYP1A2 *1F)',
    effectAllele: 'A',
    genotypes: {
      AA: {
        label: 'Fast caffeine metabolizer (*1F/*1F)',
        summary: 'Homozygous A alleles permit rapid inducible CYP1A2 hepatic clearance of caffeine.',
        impact: 'notable',
      },
      AC: {
        label: 'Slower caffeine metabolizer',
        summary: 'Carrying one C allele is associated with slower caffeine clearance and longer half-life.',
        impact: 'typical',
      },
      CC: {
        label: 'Slow caffeine metabolizer',
        summary: 'Two C alleles reduce CYP1A2 inducibility, prolonging caffeine exposure after coffee intake.',
        impact: 'notable',
      },
    },
    citationId: 'cornelis2006cyp1a2',
    sourceDatabase: 'NCBI dbSNP / ClinVar',
  },
  {
    rsid: 'rs671',
    gene: 'ALDH2',
    chrom: '12',
    posHg19: 112241766,
    ref: 'G',
    alt: 'A',
    category: 'nutrition_fitness',
    title: 'Alcohol Flush Reaction (ALDH2*2 E504K)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'Typical ALDH2 acetaldehyde clearance',
        summary: 'Two G alleles encode active mitochondrial aldehyde dehydrogenase without genetic alcohol flush.',
        impact: 'typical',
      },
      AG: {
        label: 'Alcohol flush carrier (ALDH2*1/*2)',
        summary: 'One A allele sharply reduces ALDH2 activity, causing acetaldehyde buildup, facial flushing, and elevated sensitivity to alcohol.',
        impact: 'elevated',
      },
      AA: {
        label: 'Severe ALDH2 deficiency (ALDH2*2/*2)',
        summary: 'Two A alleles leave minimal ALDH2 enzymatic activity, producing pronounced alcohol intolerance and flushing.',
        impact: 'elevated',
      },
    },
    citationId: 'g1000_2015',
    sourceDatabase: 'NCBI ClinVar / 1000 Genomes',
  },
  {
    rsid: 'rs1229984',
    gene: 'ADH1B',
    chrom: '4',
    posHg19: 100239319,
    ref: 'T',
    alt: 'C',
    category: 'nutrition_fitness',
    title: 'Ethanol Oxidation Rate (ADH1B H48R)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical ethanol oxidation (Arg48/Arg48)',
        summary: 'Most common European genotype with standard rate of ethanol conversion to acetaldehyde.',
        impact: 'typical',
      },
      CT: {
        label: 'Rapid ethanol oxidation carrier (His48/Arg48)',
        summary: 'One T allele accelerates ethanol conversion to acetaldehyde and is associated with lower alcohol consumption in GWAS.',
        impact: 'notable',
      },
      TT: {
        label: 'Fast ethanol oxidation (His48/His48)',
        summary: 'Two T alleles markedly accelerate ethanol oxidation; common in East Asian populations.',
        impact: 'notable',
      },
    },
    citationId: 'g1000_2015',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs1801133',
    gene: 'MTHFR',
    chrom: '1',
    posHg19: 11856378,
    ref: 'G',
    alt: 'A',
    category: 'nutrition_fitness',
    title: 'Folate & Homocysteine Metabolism (MTHFR C677T)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'Typical MTHFR activity (coding 677CC)',
        summary: 'Two forward-strand G alleles encode typical thermostable MTHFR enzyme activity.',
        impact: 'typical',
      },
      AG: {
        label: 'Moderately reduced MTHFR activity (coding 677CT)',
        summary: 'Heterozygous carriers retain roughly 65% enzyme activity with mild effects on folate processing.',
        impact: 'typical',
      },
      AA: {
        label: 'Reduced MTHFR activity (coding 677TT)',
        summary: 'Two A alleles encode the thermolabile Ala222Val variant (~30% activity), associated with modestly higher homocysteine when dietary folate is low.',
        impact: 'notable',
      },
    },
    citationId: 'clinvar2018',
    sourceDatabase: 'NCBI ClinVar',
  },
  {
    rsid: 'rs2282679',
    gene: 'GC',
    chrom: '4',
    posHg19: 72608383,
    ref: 'T',
    alt: 'G',
    category: 'nutrition_fitness',
    title: 'Vitamin D Binding Protein Level (GC Locus)',
    effectAllele: 'G',
    genotypes: {
      TT: {
        label: 'Typical baseline 25(OH)D level',
        summary: 'Two T alleles are associated with higher circulating vitamin D binding protein and serum 25(OH)D levels.',
        impact: 'typical',
      },
      GT: {
        label: 'Modestly lower baseline vitamin D',
        summary: 'One G allele is linked in GWAS to slightly lower circulating 25(OH)D concentrations.',
        impact: 'typical',
      },
      GG: {
        label: 'Lower baseline serum 25(OH)D tendency',
        summary: 'Two G alleles show one of the strongest common genetic associations with lower serum 25(OH)D levels.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },
  {
    rsid: 'rs174547',
    gene: 'FADS1',
    chrom: '11',
    posHg19: 61570783,
    ref: 'T',
    alt: 'C',
    category: 'nutrition_fitness',
    title: 'Omega-3 / Omega-6 Fatty Acid Conversion (FADS1)',
    effectAllele: 'C',
    genotypes: {
      TT: {
        label: 'Higher plant PUFA desaturase conversion',
        summary: 'Two T alleles associate with higher delta-5 desaturase activity converting plant ALA and LA into long-chain fatty acids.',
        impact: 'typical',
      },
      CT: {
        label: 'Intermediate fatty acid desaturase activity',
        summary: 'One C and one T allele produce intermediate conversion efficiency from plant-derived polyunsaturated fatty acids.',
        impact: 'typical',
      },
      CC: {
        label: 'Lower plant-to-EPA/AA conversion efficiency',
        summary: 'Two C alleles reduce FADS1 desaturase expression, yielding lower endogenous conversion from plant ALA to EPA.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },
  {
    rsid: 'rs9939609',
    gene: 'FTO',
    chrom: '16',
    posHg19: 53820527,
    ref: 'T',
    alt: 'A',
    category: 'nutrition_fitness',
    title: 'Satiety & Energy Balance Locus (FTO)',
    effectAllele: 'A',
    genotypes: {
      TT: {
        label: 'Lower FTO BMI-risk genotype',
        summary: 'Two T alleles represent the lower-BMI reference genotype at the FTO intron 1 locus.',
        impact: 'typical',
      },
      AT: {
        label: 'One FTO appetite-regulation A allele',
        summary: 'Carrying one A allele is associated in GWAS with a modest average increase in appetite and BMI.',
        impact: 'typical',
      },
      AA: {
        label: 'Two FTO A alleles (higher BMI tendency)',
        summary: 'Homozygous A alleles show a well-replicated polygenic effect on satiety signaling and higher average BMI.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },

  // =========================================================================
  // SLEEP, CIRCADIAN & NEUROBIOLOGY (6 markers)
  // =========================================================================
  {
    rsid: 'rs4680',
    gene: 'COMT',
    chrom: '22',
    posHg19: 19951271,
    ref: 'G',
    alt: 'A',
    category: 'sleep_neuro',
    title: 'Prefrontal Dopamine Clearance (COMT Val158Met)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'Faster dopamine clearance (Val158/Val158)',
        summary: 'Two G alleles encode the higher-activity Val158 COMT enzyme, clearing prefrontal catecholamines faster under acute stress.',
        impact: 'typical',
      },
      AG: {
        label: 'Balanced catecholamine clearance (Val158/Met158)',
        summary: 'Heterozygous Val/Met genotype yields intermediate COMT enzymatic activity.',
        impact: 'typical',
      },
      AA: {
        label: 'Slower dopamine clearance (Met158/Met158)',
        summary: 'Two A alleles encode lower-activity Met158 COMT, raising baseline prefrontal dopamine alongside higher stress reactivity.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs6265',
    gene: 'BDNF',
    chrom: '11',
    posHg19: 27679916,
    ref: 'C',
    alt: 'T',
    category: 'sleep_neuro',
    title: 'Activity-Dependent Neuroplasticity (BDNF Val66Met)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical BDNF secretion (Val66/Val66)',
        summary: 'Two forward-strand C alleles encode Val66 with standard activity-dependent BDNF protein trafficking.',
        impact: 'typical',
      },
      CT: {
        label: 'Heterozygous BDNF Val66/Met66',
        summary: 'One T allele alters pro-BDNF intracellular sorting with modest differences in memory and motor learning studies.',
        impact: 'typical',
      },
      TT: {
        label: 'Homozygous BDNF Met66/Met66',
        summary: 'Two T alleles modify activity-dependent BDNF release; common in East Asian populations.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs5751876',
    gene: 'ADORA2A',
    chrom: '22',
    posHg19: 24837301,
    ref: 'T',
    alt: 'C',
    category: 'sleep_neuro',
    title: 'Caffeine-Induced Sleep Sensitivity (ADORA2A)',
    effectAllele: 'C',
    genotypes: {
      CC: {
        label: 'Higher caffeine sleep-disruption sensitivity',
        summary: 'Two C alleles in the adenosine A2A receptor gene are linked in sleep studies to stronger caffeine-related sleep disruption and insomnia.',
        impact: 'notable',
      },
      CT: {
        label: 'Intermediate caffeine sleep sensitivity',
        summary: 'One C and one T allele represent intermediate adenosine A2A receptor sleep response to late-day caffeine.',
        impact: 'typical',
      },
      TT: {
        label: 'Lower caffeine sleep disruption (anxiety sensitivity noted)',
        summary: 'Two T alleles are linked to lower caffeine-induced insomnia odds, though some studies note higher caffeine-related anxiety or jitters.',
        impact: 'typical',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs1801260',
    gene: 'CLOCK',
    chrom: '4',
    posHg19: 56301369,
    ref: 'A',
    alt: 'G',
    category: 'sleep_neuro',
    title: 'Circadian Chronotype Modifier (CLOCK 3111T/C)',
    effectAllele: 'G',
    genotypes: {
      AA: {
        label: 'Typical / earlier circadian preference (3111TT)',
        summary: 'Two forward-strand A alleles match the common 3111T variant with baseline morning-evening preference.',
        impact: 'typical',
      },
      AG: {
        label: 'Mild eveningness tendency (3111TC)',
        summary: 'One G allele shows a small statistical shift toward later preferred sleep onset.',
        impact: 'typical',
      },
      GG: {
        label: 'Eveningness / delayed sleep preference (3111CC)',
        summary: 'Two G alleles are associated in circadian studies with a preference for later bedtimes.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP / GWAS Catalog',
  },
  {
    rsid: 'rs73598374',
    gene: 'ADA',
    chrom: '20',
    posHg19: 43280227,
    ref: 'C',
    alt: 'T',
    category: 'sleep_neuro',
    title: 'Deep Slow-Wave Sleep Intensity (ADA Asp8Asn)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical adenosine deaminase activity (Asp8/Asp8)',
        summary: 'Two C alleles encode typical adenosine breakdown and standard slow-wave sleep architecture.',
        impact: 'typical',
      },
      CT: {
        label: 'Enhanced slow-wave sleep carrier (Asp8/Asn8)',
        summary: 'One T allele lowers adenosine deaminase activity by roughly 20% to 30%, associated with deeper slow-wave delta sleep.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous ADA Asn8/Asn8',
        summary: 'Two T alleles reduce adenosine clearance and increase sleep pressure and slow-wave sleep intensity.',
        impact: 'notable',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP',
  },
  {
    rsid: 'rs53576',
    gene: 'OXTR',
    chrom: '3',
    posHg19: 8804371,
    ref: 'A',
    alt: 'G',
    category: 'sleep_neuro',
    title: 'Oxytocin Receptor Social-Stress Locus (OXTR)',
    effectAllele: 'G',
    genotypes: {
      GG: {
        label: 'OXTR GG genotype',
        summary: 'Associated with slightly higher average social stress-buffering scores in behavioral studies; single-SNP effect size is small.',
        impact: 'typical',
      },
      AG: {
        label: 'OXTR AG genotype',
        summary: 'Common heterozygous genotype with intermediate findings across behavioral genetics studies.',
        impact: 'typical',
      },
      AA: {
        label: 'OXTR AA genotype',
        summary: 'Associated with modest differences in social-support stress buffering in research cohorts; non-deterministic.',
        impact: 'typical',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NCBI dbSNP',
  },

  // =========================================================================
  // PHARMACOGENOMICS (CPIC / CLINVAR PUBLIC DOMAIN, 8 markers)
  // =========================================================================
  {
    rsid: 'rs4244285',
    gene: 'CYP2C19',
    chrom: '10',
    posHg19: 96541616,
    ref: 'G',
    alt: 'A',
    category: 'pharmacogenomics',
    title: 'Clopidogrel & PPI Metabolism (CYP2C19*2)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'No CYP2C19*2 loss-of-function allele detected',
        summary: 'Normal function at the *2 splice site; check other CYP2C19 star alleles such as *17 for complete phenotype.',
        impact: 'typical',
      },
      AG: {
        label: 'CYP2C19*2 carrier (intermediate metabolizer)',
        summary: 'One A allele creates a splicing defect reducing clopidogrel bioactivation and slowing PPI clearance per CPIC guidelines.',
        impact: 'notable',
      },
      AA: {
        label: 'Homozygous CYP2C19*2/*2 (poor metabolizer)',
        summary: 'Two A alleles cause markedly reduced clopidogrel activation and altered metabolism of select PPIs and SSRIs per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs12248560',
    gene: 'CYP2C19',
    chrom: '10',
    posHg19: 96521657,
    ref: 'C',
    alt: 'T',
    category: 'pharmacogenomics',
    title: 'Rapid CYP2C19 Drug Clearance (CYP2C19*17)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'No CYP2C19*17 increased-function allele',
        summary: 'Baseline promoter transcription at the CYP2C19 -806C>T regulatory site.',
        impact: 'typical',
      },
      CT: {
        label: 'CYP2C19*17 carrier (rapid metabolizer if no LoF)',
        summary: 'One T allele increases CYP2C19 transcription, accelerating clearance of select PPIs, voriconazole, and tricyclics per CPIC.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous CYP2C19*17/*17 (ultrarapid metabolizer)',
        summary: 'Two T alleles produce increased CYP2C19 expression and faster clearance of CYP2C19 substrates per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs4149056',
    gene: 'SLCO1B1',
    chrom: '12',
    posHg19: 21331549,
    ref: 'T',
    alt: 'C',
    category: 'pharmacogenomics',
    title: 'Statin Transporter & Myopathy Risk (SLCO1B1*5)',
    effectAllele: 'C',
    genotypes: {
      TT: {
        label: 'Normal SLCO1B1 hepatic statin transport',
        summary: 'Two T alleles (Val174/Val174) support typical hepatic uptake of simvastatin and other statins.',
        impact: 'typical',
      },
      CT: {
        label: 'Decreased SLCO1B1 function (*1/*5)',
        summary: 'One C allele (Val174Ala) reduces hepatic statin uptake and raises simvastatin-associated myopathy risk per CPIC.',
        impact: 'notable',
      },
      CC: {
        label: 'Poor SLCO1B1 function (*5/*5)',
        summary: 'Two C alleles significantly increase systemic simvastatin exposure and myopathy risk per CPIC statin guidelines.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs9923231',
    gene: 'VKORC1',
    chrom: '16',
    posHg19: 31107689,
    ref: 'C',
    alt: 'T',
    category: 'pharmacogenomics',
    title: 'Warfarin Dose Sensitivity (VKORC1 -1639G>A)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Typical warfarin sensitivity (-1639GG)',
        summary: 'Two forward-strand C alleles support baseline VKORC1 expression and typical warfarin dose requirements.',
        impact: 'typical',
      },
      CT: {
        label: 'Increased warfarin sensitivity (-1639GA)',
        summary: 'One T allele lowers VKORC1 transcription and is associated with reduced warfarin maintenance dose requirements per CPIC.',
        impact: 'notable',
      },
      TT: {
        label: 'High warfarin sensitivity (-1639AA)',
        summary: 'Two T alleles markedly reduce VKORC1 expression, predicting substantially lower warfarin dose needs per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs1799853',
    gene: 'CYP2C9',
    chrom: '10',
    posHg19: 96702047,
    ref: 'C',
    alt: 'T',
    category: 'pharmacogenomics',
    title: 'Warfarin & NSAID Clearance (CYP2C9*2)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'No CYP2C9*2 decreased-function allele',
        summary: 'Normal Arg144 sequence at the CYP2C9*2 coding site.',
        impact: 'typical',
      },
      CT: {
        label: 'CYP2C9*2 carrier (decreased clearance)',
        summary: 'One T allele (Arg144Cys) modestly slows metabolism of S-warfarin, phenytoin, and several NSAIDs per CPIC.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous CYP2C9*2/*2 (reduced clearance)',
        summary: 'Two T alleles noticeably slow clearance of CYP2C9 substrates including warfarin and select NSAIDs per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs1057910',
    gene: 'CYP2C9',
    chrom: '10',
    posHg19: 96741053,
    ref: 'A',
    alt: 'C',
    category: 'pharmacogenomics',
    title: 'Warfarin & NSAID Clearance (CYP2C9*3)',
    effectAllele: 'C',
    genotypes: {
      AA: {
        label: 'No CYP2C9*3 allele detected',
        summary: 'Normal Ile359 sequence at the CYP2C9*3 coding position.',
        impact: 'typical',
      },
      AC: {
        label: 'CYP2C9*3 carrier (reduced metabolism)',
        summary: 'One C allele (Ile359Leu) substantially reduces CYP2C9 clearance of warfarin, phenytoin, and NSAIDs per CPIC.',
        impact: 'notable',
      },
      CC: {
        label: 'Homozygous CYP2C9*3/*3 (poor metabolizer)',
        summary: 'Two C alleles result in severely reduced CYP2C9 activity requiring major dose adjustments for warfarin and NSAIDs per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs1142345',
    gene: 'TPMT',
    chrom: '6',
    posHg19: 18130918,
    ref: 'T',
    alt: 'C',
    category: 'pharmacogenomics',
    title: 'Thiopurine Metabolism (TPMT*3C Y240C)',
    effectAllele: 'C',
    genotypes: {
      TT: {
        label: 'No TPMT*3C allele detected',
        summary: 'Typical forward-strand T/T sequence at the TPMT Tyr240Cys site.',
        impact: 'typical',
      },
      CT: {
        label: 'TPMT*3C carrier (intermediate metabolizer)',
        summary: 'One C allele causes loss of TPMT function on that chromosome, raising thiopurine myelosuppression risk per CPIC.',
        impact: 'elevated',
      },
      CC: {
        label: 'Homozygous TPMT*3C/*3C (poor metabolizer)',
        summary: 'Two C alleles indicate TPMT deficiency with high risk of severe toxicity under standard thiopurine doses per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },
  {
    rsid: 'rs3918290',
    gene: 'DPYD',
    chrom: '1',
    posHg19: 97915614,
    ref: 'C',
    alt: 'T',
    category: 'pharmacogenomics',
    title: 'Fluoropyrimidine Metabolism (DPYD*2A)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'No DPYD*2A splice variant detected',
        summary: 'Typical forward-strand C/C sequence at the DPYD exon 14 splice donor site.',
        impact: 'typical',
      },
      CT: {
        label: 'DPYD*2A carrier (intermediate metabolizer)',
        summary: 'One T allele abolishes enzyme activity from that allele, associated with elevated 5-FU and capecitabine toxicity per CPIC.',
        impact: 'elevated',
      },
      TT: {
        label: 'Homozygous DPYD*2A (DPD deficient)',
        summary: 'Two T alleles indicate complete dihydropyrimidine dehydrogenase deficiency with severe fluoropyrimidine toxicity risk per CPIC.',
        impact: 'elevated',
      },
    },
    citationId: 'cpic2011',
    sourceDatabase: 'CPIC / NCBI ClinVar',
  },

  // =========================================================================
  // HEALTH & CARRIER AWARENESS (NCBI CLINVAR / GWAS, 10 markers)
  // =========================================================================
  {
    rsid: 'rs429358',
    gene: 'APOE',
    chrom: '19',
    posHg19: 45411941,
    ref: 'T',
    alt: 'C',
    category: 'health_awareness',
    title: 'APOE e4 Allele Determinant (Cys112Arg)',
    effectAllele: 'C',
    genotypes: {
      TT: {
        label: 'Zero APOE e4 alleles detected',
        summary: 'Two T alleles exclude the APOE e4 isoform; pair with rs7412 to distinguish e3/e3, e2/e3, or e2/e2.',
        impact: 'typical',
      },
      CT: {
        label: 'One APOE e4 allele (heterozygous)',
        summary: 'Carrying one C allele is associated with higher average LDL cholesterol and increased late-onset Alzheimer\'s disease risk (non-deterministic).',
        impact: 'elevated',
      },
      CC: {
        label: 'Two APOE e4 alleles (APOE e4/e4)',
        summary: 'Two C alleles confer a substantially elevated lifetime risk of late-onset Alzheimer\'s disease and higher LDL levels; clinical confirmation advised.',
        impact: 'elevated',
      },
    },
    citationId: 'corder1993apoe',
    sourceDatabase: 'NCBI ClinVar / dbSNP',
  },
  {
    rsid: 'rs7412',
    gene: 'APOE',
    chrom: '19',
    posHg19: 45412079,
    ref: 'C',
    alt: 'T',
    category: 'health_awareness',
    title: 'APOE e2 Allele Determinant (Arg158Cys)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Zero APOE e2 alleles detected',
        summary: 'Typical C/C sequence at codon 158 (pair with rs429358 for full APOE isoform).',
        impact: 'typical',
      },
      CT: {
        label: 'One APOE e2 allele (heterozygous)',
        summary: 'One T allele encodes the APOE e2 isoform, generally associated with lower average LDL cholesterol and lower Alzheimer\'s risk.',
        impact: 'notable',
      },
      TT: {
        label: 'Two APOE e2 alleles (APOE e2/e2)',
        summary: 'Homozygous e2/e2 is associated with lower Alzheimer\'s risk and, in a minority of carriers, type III dysbetalipoproteinemia.',
        impact: 'notable',
      },
    },
    citationId: 'corder1993apoe',
    sourceDatabase: 'NCBI ClinVar / dbSNP',
  },
  {
    rsid: 'rs6025',
    gene: 'F5',
    chrom: '1',
    posHg19: 169519049,
    ref: 'T',
    alt: 'C',
    category: 'health_awareness',
    title: 'Factor V Leiden Thrombophilia (F5 R506Q)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Non-carrier of Factor V Leiden',
        summary: 'Two C alleles represent the typical Arg506 sequence without the Factor V Leiden clotting variant.',
        impact: 'typical',
      },
      CT: {
        label: 'Heterozygous Factor V Leiden carrier',
        summary: 'One T allele confers activated protein C resistance and elevated venous thromboembolism risk (ClinVar pathogenic/risk factor).',
        impact: 'elevated',
      },
      TT: {
        label: 'Homozygous Factor V Leiden',
        summary: 'Two T alleles markedly raise venous thromboembolism risk; confirm through a clinical laboratory before medical decisions.',
        impact: 'elevated',
      },
    },
    citationId: 'clinvar2018',
    sourceDatabase: 'NCBI ClinVar',
  },
  {
    rsid: 'rs1799963',
    gene: 'F2',
    chrom: '11',
    posHg19: 46761055,
    ref: 'G',
    alt: 'A',
    category: 'health_awareness',
    title: 'Prothrombin G20210A Thrombophilia (F2)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'Non-carrier of Prothrombin G20210A',
        summary: 'Typical G/G sequence with baseline prothrombin coagulation levels.',
        impact: 'typical',
      },
      AG: {
        label: 'Heterozygous Prothrombin G20210A carrier',
        summary: 'One A allele elevates plasma prothrombin levels and modestly increases venous blood clot risk per ClinVar.',
        impact: 'elevated',
      },
      AA: {
        label: 'Homozygous Prothrombin G20210A',
        summary: 'Two A alleles substantially elevate venous thrombosis risk; clinical confirmation is recommended.',
        impact: 'elevated',
      },
    },
    citationId: 'clinvar2018',
    sourceDatabase: 'NCBI ClinVar',
  },
  {
    rsid: 'rs1800562',
    gene: 'HFE',
    chrom: '6',
    posHg19: 26093141,
    ref: 'G',
    alt: 'A',
    category: 'health_awareness',
    title: 'Hereditary Hemochromatosis (HFE C282Y)',
    effectAllele: 'A',
    genotypes: {
      GG: {
        label: 'Non-carrier of HFE C282Y',
        summary: 'Typical G/G sequence without the primary C282Y hereditary hemochromatosis variant.',
        impact: 'typical',
      },
      AG: {
        label: 'Heterozygous HFE C282Y carrier',
        summary: 'Single-copy carriers rarely develop iron overload alone unless paired with H63D (rs1799945) or non-genetic factors.',
        impact: 'notable',
      },
      AA: {
        label: 'Homozygous HFE C282Y (iron overload risk)',
        summary: 'Primary genetic cause of hereditary hemochromatosis with incomplete penetrance; clinical ferritin and transferrin testing advised.',
        impact: 'elevated',
      },
    },
    citationId: 'clinvar2018',
    sourceDatabase: 'NCBI ClinVar',
  },
  {
    rsid: 'rs1799945',
    gene: 'HFE',
    chrom: '6',
    posHg19: 26091179,
    ref: 'C',
    alt: 'G',
    category: 'health_awareness',
    title: 'Iron Regulation Modifier (HFE H63D)',
    effectAllele: 'G',
    genotypes: {
      CC: {
        label: 'Non-carrier of HFE H63D',
        summary: 'Typical C/C sequence at HFE codon 63.',
        impact: 'typical',
      },
      CG: {
        label: 'Heterozygous HFE H63D carrier',
        summary: 'Common variant with minimal standalone effect; acts as a mild iron modifier if combined with C282Y.',
        impact: 'typical',
      },
      GG: {
        label: 'Homozygous HFE H63D',
        summary: 'Associated with modestly higher average transferrin saturation; clinical iron overload is uncommon without additional factors.',
        impact: 'notable',
      },
    },
    citationId: 'gnomad2020',
    sourceDatabase: 'NCBI ClinVar / gnomAD',
  },
  {
    rsid: 'rs28929474',
    gene: 'SERPINA1',
    chrom: '14',
    posHg19: 94844947,
    ref: 'C',
    alt: 'T',
    category: 'health_awareness',
    title: 'Alpha-1 Antitrypsin Deficiency (SERPINA1 Pi*Z)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'No Pi*Z variant detected (Pi*M/M background)',
        summary: 'Typical forward-strand C/C sequence without the SERPINA1 Pi*Z deficiency allele.',
        impact: 'typical',
      },
      CT: {
        label: 'Heterozygous Pi*MZ carrier',
        summary: 'One T allele lowers circulating alpha-1 antitrypsin moderately; smoking avoidance is particularly important per clinical literature.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous Pi*ZZ (alpha-1 antitrypsin deficiency)',
        summary: 'Two T alleles cause severe alpha-1 antitrypsin deficiency affecting lung and liver risk; confirm clinically.',
        impact: 'elevated',
      },
    },
    citationId: 'clinvar2018',
    sourceDatabase: 'NCBI ClinVar',
  },
  {
    rsid: 'rs2187668',
    gene: 'HLA-DQA1',
    chrom: '6',
    posHg19: 32605884,
    ref: 'C',
    alt: 'T',
    category: 'health_awareness',
    title: 'Celiac Disease Haplotype Tag (HLA-DQ2.5)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'No HLA-DQ2.5 tag allele detected',
        summary: 'Absence of the T tag allele lowers statistical likelihood of celiac disease, though HLA-DQ8 is a separate locus.',
        impact: 'typical',
      },
      CT: {
        label: 'Carrier of one HLA-DQ2.5 tag copy',
        summary: 'One T allele tags the permissive HLA-DQ2.5 haplotype present in most celiac patients, though most carriers never develop celiac disease.',
        impact: 'notable',
      },
      TT: {
        label: 'Homozygous HLA-DQ2.5 tag',
        summary: 'Two T alleles tag homozygous HLA-DQ2.5, associated with higher relative risk of celiac disease if triggered.',
        impact: 'elevated',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },
  {
    rsid: 'rs7903146',
    gene: 'TCF7L2',
    chrom: '10',
    posHg19: 114758349,
    ref: 'C',
    alt: 'T',
    category: 'health_awareness',
    title: 'Glucose Homeostasis & Type 2 Diabetes Locus (TCF7L2)',
    effectAllele: 'T',
    genotypes: {
      CC: {
        label: 'Baseline TCF7L2 genotype',
        summary: 'Two C alleles represent the lower-risk reference genotype at the TCF7L2 glycemic regulation locus.',
        impact: 'typical',
      },
      CT: {
        label: 'One TCF7L2 risk T allele',
        summary: 'Carrying one T allele confers a modest increase in relative type 2 diabetes risk across multi-ancestry GWAS.',
        impact: 'notable',
      },
      TT: {
        label: 'Two TCF7L2 risk T alleles',
        summary: 'Homozygous T alleles represent the strongest common single-SNP GWAS association for type 2 diabetes susceptibility.',
        impact: 'elevated',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog',
  },
  {
    rsid: 'rs10490924',
    gene: 'ARMS2',
    chrom: '10',
    posHg19: 124214448,
    ref: 'G',
    alt: 'T',
    category: 'health_awareness',
    title: 'Age-Related Macular Degeneration Locus (ARMS2 A69S)',
    effectAllele: 'T',
    genotypes: {
      GG: {
        label: 'Baseline ARMS2 Ala69/Ala69 genotype',
        summary: 'Two G alleles carry no A69S risk allele at the ARMS2/HTRA1 macular degeneration locus.',
        impact: 'typical',
      },
      GT: {
        label: 'One ARMS2 A69S risk allele',
        summary: 'One T allele (Ser69) is associated with increased relative risk of age-related macular degeneration in GWAS.',
        impact: 'notable',
      },
      TT: {
        label: 'Two ARMS2 A69S risk alleles (Ser69/Ser69)',
        summary: 'Homozygous T alleles confer substantially elevated relative risk of age-related macular degeneration.',
        impact: 'elevated',
      },
    },
    citationId: 'gwas2023',
    sourceDatabase: 'NHGRI-EBI GWAS Catalog / ClinVar',
  },
];
