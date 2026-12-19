import type {
  AncientCohort,
  DualAffinityMeta,
  GranularityMode,
  GroupCatalogEntry,
  MapEpoch,
  ModelPresetId,
  ModernParentGroup,
  ModernPopulation,
  ModernSubgroup,
  WorldScopeId,
  WorldScopeMeta,
} from './types.js';
import { MODERN_POPULATIONS } from './datasets.js';

/**
 * Dual-lineage metadata for the Migration Period Gallic & Gallo-Roman parent group.
 * Explains that Gallo-Romance populations bridge Continental Gallic (La Tene Celtic)
 * and Italic Roman gene pools across Gaul, Wallonia, and Western Switzerland.
 */
export const GALLO_ROMAN_DUAL_AFFINITY: DualAffinityMeta = {
  parentGroup: 'Gallic & Gallo-Roman',
  subgroups: [
    'Northern Gallic & Gallo-Roman',
    'Southern Gallo-Romance (Narbonensis / Aquitania)',
  ],
  secondaryAffinity: 'Italic Roman',
  note: 'Gallo-Romance populations of Late Antiquity and the Migration Period bridge Continental Gallic (La Tene Celtic) ancestry and Italic Roman Mediterranean gene flow across Gaul, Wallonia, and Western Switzerland.',
} as const;

/** Lookup table of parent groups with explicit dual-lineage interpretive metadata. */
export const GROUP_DUAL_AFFINITIES: Readonly<Record<string, DualAffinityMeta>> = {
  'Gallic & Gallo-Roman': GALLO_ROMAN_DUAL_AFFINITY,
} as const;

export const EARLY_SLAVIC_SUBGROUP_METHODOLOGY_NOTE =
  'Unadmixed 6th-century Early Slavic founders across the Venethi (Vistula-Elbe), Antes (Dnieper-Dniester / Middle Volga), and Sclaveni (Danube-Carpathian-Balkan) horizons were genetically close (pairwise G25 d ~ 0.021 to 0.042) and diverge primarily by regional geography, archaeological horizon, and local substrate absorption. Parent group Slavic sums all three subgroups cleanly.';

export const NON_TERRITORIAL_DIASPORA_SUBGROUPS: ReadonlySet<string> = new Set([
  'Jewish Diaspora',
  'Levantine & Jewish Diaspora', // m60-allow: legacy fallback alias
  'Romani (European Diaspora)',
  'Medieval Ashkenazi & Sephardic',
]);

const DIASPORA_DISPLAY_RE =
  /\b(?:ashkenazi|sephard(?:ic|im)?|tzarfati|romaniote|italki|karaite|sabbatean|donme|bukharian[_ ]?jew|cochin[_ ]?jew|mountain[_ ]?jew|bene[_ ]?ephraim|jewish|romani|sinti|kalderash|parsi|christianorjewish|pogrom)\b|\bxmod_roma_/i;

const EXOTIC_OUTLIER_IDS: ReadonlySet<string> = new Set([
  'a17_iro_eu_964',
  'a17_cop_eu_1435',
  'x_cop_italy_sardinia_ca_north_african_profile',
  'x_iro_spain_andalusia_ia_punic_roman_republic_2',
  'x_mig_germany_late_antiquity_early_medieval_t_8',
  'x_mig_croatia_late_antiquity_sisak_east_med_wester',
]);

export function isMinorityDiasporaEnclave(item: {
  readonly id: string;
  readonly display: string;
  readonly subgroup?: string;
  readonly country?: string;
  readonly lon: number;
  readonly lat: number;
  readonly isDemographicComposite?: boolean;
}): boolean {
  if (item.isDemographicComposite) return false;
  if (item.subgroup && NON_TERRITORIAL_DIASPORA_SUBGROUPS.has(item.subgroup)) return true;
  if (EXOTIC_OUTLIER_IDS.has(item.id) || DIASPORA_DISPLAY_RE.test(`${item.id} ${item.display}`)) return true;
  if (item.subgroup === 'Sino-Muslim (Hui & Dungan)' && (item.lon < 101 || item.lon > 107.5 || item.lat < 34.8 || item.lat > 39.5)) {
    return true;
  }
  return (item.id === 'xmod_afrikaner' && item.lat < 0) || (item.country === 'Turkey' && item.subgroup === 'Hellenic (Greek & Aegean)');
}

/** Canonical ordered list of all strict closed-union modern parent groups. */
export const MODERN_PARENT_GROUP_ORDER: readonly ModernParentGroup[] = [
  // Europe (8)
  'Germanic',
  'Celtic & Insular',
  'Romance',
  'Vasconic',
  'Slavic',
  'Baltic',
  'Finno-Ugric & Uralic',
  'Hellenic & Paleo-Balkan',
  // MENA (6)
  'Anatolian & Turkic',
  'Caucasian',
  'Levantine & Mesopotamian',
  'Arabian',
  'Iranic & Pamir',
  'North African & Egyptian',
  // South Asia (3)
  'Indo-Aryan & Dardic',
  'Dravidian & Peninsular',
  'Himalayan & Munda',
  // East Asia & Steppe (5)
  'Sinitic',
  'Japonic & Koreanic',
  'Tibetic & Highland',
  'Steppe Mongolic & Turkic',
  'Siberian & Arctic',
  // Southeast Asia & Oceania (3)
  'Mainland Southeast Asian',
  'Austronesian & Island SEA',
  'Oceanian & Papuan',
  // Africa (5)
  'West African',
  'Central & Southern Bantu',
  'East African (Cushitic & Nilotic)',
  'Southern African Forager',
  'Central & East African Forager',
  // Americas (4)
  'North American & Arctic',
  'Mesoamerican',
  'Andean & South American',
  'Americas Post-1492 Admixed',
];

/** Canonical mapping from every strict closed-union ModernSubgroup to its parent group. */
export const MODERN_SUBGROUP_TO_PARENT: Readonly<Record<ModernSubgroup, ModernParentGroup>> = {
  'North Germanic (Scandinavian)': 'Germanic',
  'Northwest Germanic (North Sea)': 'Germanic',
  'Continental West Germanic (Central & Alpine)': 'Germanic',
  'East-Contact Germanic (Elbe-Oder)': 'Germanic',
  'Gaelic (Irish & Scottish)': 'Celtic & Insular',
  'Brittonic (Welsh, Cornish & Breton)': 'Celtic & Insular',
  'Gallo-Romance (French & Walloon)': 'Romance',
  'Ibero-Romance': 'Romance',
  'Ibero-Romance & Basque': 'Romance',
  'Vasconic (Basque)': 'Vasconic',
  'Italo-Romance & Sardinian': 'Romance',
  'Eastern Romance (Romanian & Moldovan)': 'Romance',
  'West Slavic': 'Slavic',
  'East Slavic': 'Slavic',
  'South Slavic': 'Slavic',
  'Baltic (Lithuanian & Latvian)': 'Baltic',
  'Baltic-Finnic & Saami': 'Finno-Ugric & Uralic',
  'Hungarian (Pannonian)': 'Finno-Ugric & Uralic',
  'Volga-Uralic': 'Finno-Ugric & Uralic',
  'Hungarian & Volga-Uralic': 'Finno-Ugric & Uralic',
  'Hellenic (Greek & Aegean)': 'Hellenic & Paleo-Balkan',
  'Albanian': 'Hellenic & Paleo-Balkan',
  'Albanian & Eastern Romance': 'Hellenic & Paleo-Balkan',
  'Anatolian Turkish': 'Anatolian & Turkic',
  'Anatolian Turkish & Cypriot': 'Anatolian & Turkic', // m60-allow: legacy fallback alias
  'Azerbaijani & Caucasian Turkic': 'Anatolian & Turkic',
  'South Caucasian (Kartvelian & Armenian)': 'Caucasian',
  'North Caucasian': 'Caucasian',
  'Levantine': 'Levantine & Mesopotamian',
  'Jewish Diaspora': 'Levantine & Mesopotamian',
  'Levantine & Jewish Diaspora': 'Levantine & Mesopotamian', // m60-allow: legacy fallback alias
  'Mesopotamian & Assyrian': 'Levantine & Mesopotamian',
  'Arabian Peninsula': 'Arabian',
  'Western Iranic & Kurdish': 'Iranic & Pamir',
  'Eastern Iranic & Pamir': 'Iranic & Pamir',
  'Egyptian & Coptic': 'North African & Egyptian',
  'Maghrebi & Amazigh (Berber)': 'North African & Egyptian',
  'Northwest Indo-Aryan & Dardic': 'Indo-Aryan & Dardic',
  'Gangetic & Eastern Indo-Aryan': 'Indo-Aryan & Dardic',
  'Romani (European Diaspora)': 'Indo-Aryan & Dardic',
  'Dravidian (South Indian & Sri Lankan)': 'Dravidian & Peninsular',
  'Tibeto-Burman & Austroasiatic South Asia': 'Himalayan & Munda',
  'Andamanese (Onge & Jarawa)': 'Himalayan & Munda',
  'Northern Sinitic': 'Sinitic',
  'Southern Sinitic': 'Sinitic',
  'Sino-Muslim (Hui & Dungan)': 'Sinitic',
  'Japonic': 'Japonic & Koreanic',
  'Koreanic': 'Japonic & Koreanic',
  'Tibetic & Qiangic': 'Tibetic & Highland',
  'Mongolic & Tungusic': 'Steppe Mongolic & Turkic',
  'Central Asian Turkic': 'Steppe Mongolic & Turkic',
  'Siberian & Paleo-Siberian': 'Siberian & Arctic',
  'Austroasiatic (Mainland SEA)': 'Mainland Southeast Asian',
  'Tai-Kadai (Mainland SEA)': 'Mainland Southeast Asian',
  'Kra-Dai & Hmong-Mien': 'Mainland Southeast Asian',
  'Tibeto-Burman (Mainland SEA)': 'Mainland Southeast Asian',
  'Austronesian (Taiwan & Island SEA)': 'Austronesian & Island SEA',
  'Papuan & Melanesian': 'Oceanian & Papuan',
  'Australian Aboriginal': 'Oceanian & Papuan',
  'Polynesian & Micronesian': 'Oceanian & Papuan',
  'West African (Niger-Congo)': 'West African',
  'Central & East Bantu': 'Central & Southern Bantu',
  'Southern Bantu': 'Central & Southern Bantu',
  'Malagasy (Austronesian-Bantu)': 'Central & Southern Bantu',
  'Horn of Africa (Cushitic & Ethiosemitic)': 'East African (Cushitic & Nilotic)',
  'Nilotic & East African Pastoralist': 'East African (Cushitic & Nilotic)',
  'Sahelian, Nubian & Sudanese Arab': 'East African (Cushitic & Nilotic)',
  'Southern African Khoisan': 'Southern African Forager',
  'Khoisan & Central Forager': 'Southern African Forager',
  'Central African Rainforest Forager': 'Central & East African Forager',
  'East African Forager (Hadza & Sandawe)': 'Central & East African Forager',
  'North American & Beringian': 'North American & Arctic',
  'Mesoamerican & Caribbean': 'Mesoamerican',
  'Andean': 'Andean & South American',
  'Amazonian & Southern Cone': 'Andean & South American',
  'Americas Post-1492 Admixed': 'Americas Post-1492 Admixed',
};

/** Canonical ordered list of all strict closed-union modern subgroups. */
export const MODERN_SUBGROUP_ORDER: readonly ModernSubgroup[] = Object.keys(
  MODERN_SUBGROUP_TO_PARENT,
) as readonly ModernSubgroup[];

/** Canonical mapping from every strict closed-union ModernParentGroup to its primary WorldScopeId. */
export const MODERN_PARENT_TO_SCOPE: Readonly<Record<ModernParentGroup, Exclude<WorldScopeId, 'global'>>> = {
  'Germanic': 'europe',
  'Celtic & Insular': 'europe',
  'Romance': 'europe',
  'Vasconic': 'europe',
  'Slavic': 'europe',
  'Baltic': 'europe',
  'Finno-Ugric & Uralic': 'europe',
  'Hellenic & Paleo-Balkan': 'europe',
  'Anatolian & Turkic': 'mena',
  'Caucasian': 'mena',
  'Levantine & Mesopotamian': 'mena',
  'Arabian': 'mena',
  'Iranic & Pamir': 'mena',
  'North African & Egyptian': 'mena',
  'Indo-Aryan & Dardic': 'south_asia',
  'Dravidian & Peninsular': 'south_asia',
  'Himalayan & Munda': 'south_asia',
  'Sinitic': 'east_asia',
  'Japonic & Koreanic': 'east_asia',
  'Tibetic & Highland': 'east_asia',
  'Steppe Mongolic & Turkic': 'east_asia',
  'Siberian & Arctic': 'east_asia',
  'Mainland Southeast Asian': 'southeast_asia',
  'Austronesian & Island SEA': 'southeast_asia',
  'Oceanian & Papuan': 'southeast_asia',
  'West African': 'sub_saharan_africa',
  'Central & Southern Bantu': 'sub_saharan_africa',
  'East African (Cushitic & Nilotic)': 'sub_saharan_africa',
  'Southern African Forager': 'sub_saharan_africa',
  'Central & East African Forager': 'sub_saharan_africa',
  'North American & Arctic': 'americas',
  'Mesoamerican': 'americas',
  'Andean & South American': 'americas',
  'Americas Post-1492 Admixed': 'americas',
};

/** Ordered metadata for all 8 first-class World Scopes (7 world regions + Global). */
export const WORLD_SCOPES: readonly WorldScopeMeta[] = [
  {
    id: 'europe',
    label: 'Europe & Atlantic',
    shortLabel: 'Europe',
    defaultRegion: 'europe',
    defaultPresetId: 'european_iron_age',
    presetIds: [
      'european_iron_age',
      'germanic_celtic_contact',
      'prehistoric_trb_cw_bb',
      'balkan_mediterranean_ia',
      'copper_bronze_europe',
      'migration_period_europe',
      'medieval_europe',
    ],
    epochPresetIds: {
      copper_bronze: 'copper_bronze_europe',
      iron_age: 'european_iron_age',
      migration: 'migration_period_europe',
      medieval: 'medieval_europe',
    },
    modernParentOrder: [
      'Germanic',
      'Celtic & Insular',
      'Romance',
      'Vasconic',
      'Slavic',
      'Baltic',
      'Finno-Ugric & Uralic',
      'Hellenic & Paleo-Balkan',
    ],
    defaultTargetIds: ['mod_de_ni', 'mod_english', 'mod_fr_idf', 'mod_it_tus', 'mod_polish', 'mod_gr_pel'],
    description:
      'Germanic, Celtic, Romance, Vasconic, Slavic, Baltic, Finno-Ugric, and Hellenic/Paleo-Balkan cohorts across Copper/Bronze, Iron Age, Migration, Medieval, and Modern Europe.',
  },
  {
    id: 'mena',
    label: 'MENA, Caucasus & Iran',
    shortLabel: 'MENA',
    defaultRegion: 'mena',
    defaultPresetId: 'mena_iron_age',
    presetIds: ['mena_iron_age', 'mena_copper_bronze', 'mena_migration', 'mena_medieval'],
    epochPresetIds: {
      copper_bronze: 'mena_copper_bronze',
      iron_age: 'mena_iron_age',
      migration: 'mena_migration',
      medieval: 'mena_medieval',
    },
    modernParentOrder: [
      'Anatolian & Turkic',
      'Caucasian',
      'Levantine & Mesopotamian',
      'Arabian',
      'Iranic & Pamir',
      'North African & Egyptian',
    ],
    defaultTargetIds: ['mod_lebanese', 'mod_persian', 'mod_turkish', 'mod_egyptian', 'mod_moroccan', 'mod_saudi'],
    description:
      'Anatolian, South and North Caucasus, Levantine, Mesopotamian, Arabian, Iranian Plateau, Egyptian, and Amazigh/Maghrebi cohorts across four ancient eras and Modern MENA.',
  },
  {
    id: 'south_asia',
    label: 'South Asia & Indus',
    shortLabel: 'South Asia',
    defaultRegion: 'south_asia',
    defaultPresetId: 'south_asia_iron_age',
    presetIds: ['south_asia_iron_age', 'south_asia_bronze', 'south_asia_migration', 'south_asia_medieval'],
    epochPresetIds: {
      copper_bronze: 'south_asia_bronze',
      iron_age: 'south_asia_iron_age',
      migration: 'south_asia_migration',
      medieval: 'south_asia_medieval',
    },
    modernParentOrder: ['Indo-Aryan & Dardic', 'Dravidian & Peninsular', 'Himalayan & Munda'],
    defaultTargetIds: ['mod_punjabi', 'mod_gujarati', 'mod_bengali', 'mod_tamil'],
    description:
      'Indus Periphery (IVC), BMAC, Steppe MLBA, Swat Valley Iron Age, Late Antique Himalayan/Gandhara, and Medieval North Indian cohorts paired with Indo-Aryan, Dravidian, and Munda modern anchors.',
  },
  {
    id: 'east_asia',
    label: 'East Asia, Steppe & Siberia',
    shortLabel: 'East Asia',
    defaultRegion: 'east_asia',
    defaultPresetId: 'east_asia_iron_age',
    presetIds: ['east_asia_iron_age', 'east_asia_bronze', 'east_asia_migration', 'east_asia_medieval'],
    epochPresetIds: {
      copper_bronze: 'east_asia_bronze',
      iron_age: 'east_asia_iron_age',
      migration: 'east_asia_migration',
      medieval: 'east_asia_medieval',
    },
    modernParentOrder: [
      'Sinitic',
      'Japonic & Koreanic',
      'Tibetic & Highland',
      'Steppe Mongolic & Turkic',
      'Siberian & Arctic',
    ],
    defaultTargetIds: ['mod_han', 'mod_japanese', 'mod_korean', 'mod_tibetan', 'mod_mongol', 'mod_kazakh'],
    description:
      'Yellow River Longshan/Erlitou, Han Dynasty, Three Kingdoms Korea, Yayoi/Kofun Japan, Tibetan Plateau, Xiongnu/Mongol Steppe, and Siberian cohorts.',
  },
  {
    id: 'southeast_asia',
    label: 'Southeast Asia & Oceania',
    shortLabel: 'SEA & Oceania',
    defaultRegion: 'southeast_asia',
    defaultPresetId: 'southeast_asia_iron_age',
    presetIds: [
      'southeast_asia_bronze',
      'southeast_asia_iron_age',
      'southeast_asia_migration',
      'southeast_asia_medieval',
      'southeast_asia_ancient',
    ],
    epochPresetIds: {
      copper_bronze: 'southeast_asia_bronze',
      iron_age: 'southeast_asia_iron_age',
      migration: 'southeast_asia_migration',
      medieval: 'southeast_asia_medieval',
    },
    modernParentOrder: ['Mainland Southeast Asian', 'Austronesian & Island SEA', 'Oceanian & Papuan'],
    defaultTargetIds: ['mod_vietnamese', 'mod_thai', 'mod_filipino', 'mod_javanese', 'mod_papuan', 'mod_samoan'],
    description:
      'Mainland Austroasiatic, Tai-Kadai, and Tibeto-Burman, Taiwan Hanben and Island Austronesian, Wallacean Majapahit, Lapita Pacific, Micronesian Guam, and Papuan/Polynesian cohorts.',
  },
  {
    id: 'sub_saharan_africa',
    label: 'Africa',
    shortLabel: 'Africa',
    defaultRegion: 'sub_saharan_africa',
    defaultPresetId: 'sub_saharan_africa_iron_age',
    presetIds: [
      'sub_saharan_africa_bronze',
      'sub_saharan_africa_iron_age',
      'sub_saharan_africa_migration',
      'sub_saharan_africa_medieval',
      'sub_saharan_africa_ancient',
    ],
    epochPresetIds: {
      copper_bronze: 'sub_saharan_africa_bronze',
      iron_age: 'sub_saharan_africa_iron_age',
      migration: 'sub_saharan_africa_migration',
      medieval: 'sub_saharan_africa_medieval',
    },
    modernParentOrder: [
      'West African',
      'Central & Southern Bantu',
      'East African (Cushitic & Nilotic)',
      'Southern African Forager',
      'Central & East African Forager',
    ],
    defaultTargetIds: ['mod_yoruba', 'mod_mandinka', 'mod_luhya', 'mod_amhara', 'mod_oromo', 'mod_xhosa'],
    description:
      'West/Central African Shum Laka, East African Pastoral Neolithic/Iron Age and Mota, Christian Nubia, Bantu Iron Age, and Southern/Central African Forager cohorts.',
  },
  {
    id: 'americas',
    label: 'Indigenous Americas',
    shortLabel: 'Americas',
    defaultRegion: 'americas',
    defaultPresetId: 'americas_iron_age',
    presetIds: [
      'americas_bronze',
      'americas_iron_age',
      'americas_migration',
      'americas_medieval',
      'americas_ancient',
    ],
    epochPresetIds: {
      copper_bronze: 'americas_bronze',
      iron_age: 'americas_iron_age',
      migration: 'americas_migration',
      medieval: 'americas_medieval',
    },
    modernParentOrder: [
      'North American & Arctic',
      'Mesoamerican',
      'Andean & South American',
    ],
    defaultTargetIds: ['mod_maya', 'mod_quechua', 'mod_karitiana', 'mod_zapotec', 'mod_athabaskan'],
    description:
      'North American Athabaskan/Great Basin/Southwest, Classic Maya and Caribbean Ceramic, Moche/Tiwanaku/Muisca/Inca Andean, and Brazilian/Southern Cone ancient and modern cohorts.',
  },
  {
    id: 'global',
    label: 'Global (All World Regions)',
    shortLabel: 'Global',
    defaultRegion: 'world',
    defaultPresetId: 'global_macro_ancient',
    presetIds: [
      'global_macro_ancient',
      'european_iron_age',
      'mena_iron_age',
      'south_asia_iron_age',
      'east_asia_iron_age',
      'southeast_asia_ancient',
      'sub_saharan_africa_ancient',
      'americas_ancient',
    ],
    epochPresetIds: {
      copper_bronze: 'global_macro_ancient',
      iron_age: 'global_macro_ancient',
      migration: 'global_macro_ancient',
      medieval: 'global_macro_ancient',
    },
    modernParentOrder: MODERN_PARENT_GROUP_ORDER,
    defaultTargetIds: [
      'mod_de_ni',
      'mod_lebanese',
      'mod_punjabi',
      'mod_han',
      'mod_vietnamese',
      'mod_yoruba',
      'mod_quechua',
    ],
    description:
      'Cross-regional macro ancient and modern comparison spanning all seven world regions simultaneously.',
  },
];

/** Fast own-property lookup map from WorldScopeId to WorldScopeMeta. */
export const WORLD_SCOPE_BY_ID: Readonly<Record<WorldScopeId, WorldScopeMeta>> = Object.fromEntries(
  WORLD_SCOPES.map(s => [s.id, s]),
) as Readonly<Record<WorldScopeId, WorldScopeMeta>>;

/** Safe WorldScopeId lookup with fail-closed fallback to Europe. */
export function getWorldScope(id: string): WorldScopeMeta {
  return Object.hasOwn(WORLD_SCOPE_BY_ID, id)
    ? WORLD_SCOPE_BY_ID[id as WorldScopeId]
    : WORLD_SCOPE_BY_ID.europe;
}

/** Resolve the canonical ModelPresetId for a given ancient epoch within a WorldScopeId. */
export function epochToPresetIdForScope(
  epoch: Exclude<MapEpoch, 'modern'>,
  worldScope: WorldScopeId = 'europe',
): ModelPresetId {
  const meta = getWorldScope(worldScope);
  return meta.epochPresetIds[epoch] ?? meta.defaultPresetId;
}

/** Infer the canonical primary WorldScopeId of any ModernPopulation. */
export function inferModernWorldScope(pop: ModernPopulation): Exclude<WorldScopeId, 'global'> {
  if (pop.worldScope && pop.worldScope !== 'global') return pop.worldScope;
  return Object.hasOwn(MODERN_PARENT_TO_SCOPE, pop.macroGroup)
    ? MODERN_PARENT_TO_SCOPE[pop.macroGroup]
    : 'europe';
}

const PRESET_TO_SCOPE: Readonly<Record<string, Exclude<WorldScopeId, 'global'>>> = {
  european_iron_age: 'europe',
  germanic_celtic_contact: 'europe',
  prehistoric_trb_cw_bb: 'europe',
  balkan_mediterranean_ia: 'europe',
  copper_bronze_europe: 'europe',
  migration_period_europe: 'europe',
  medieval_europe: 'europe',
  mena_copper_bronze: 'mena',
  mena_iron_age: 'mena',
  mena_migration: 'mena',
  mena_medieval: 'mena',
  south_asia_bronze: 'south_asia',
  south_asia_iron_age: 'south_asia',
  south_asia_migration: 'south_asia',
  south_asia_medieval: 'south_asia',
  east_asia_bronze: 'east_asia',
  east_asia_iron_age: 'east_asia',
  east_asia_migration: 'east_asia',
  east_asia_medieval: 'east_asia',
  southeast_asia_bronze: 'southeast_asia',
  southeast_asia_iron_age: 'southeast_asia',
  southeast_asia_migration: 'southeast_asia',
  southeast_asia_medieval: 'southeast_asia',
  southeast_asia_ancient: 'southeast_asia',
  sub_saharan_africa_bronze: 'sub_saharan_africa',
  sub_saharan_africa_iron_age: 'sub_saharan_africa',
  sub_saharan_africa_migration: 'sub_saharan_africa',
  sub_saharan_africa_medieval: 'sub_saharan_africa',
  sub_saharan_africa_ancient: 'sub_saharan_africa',
  americas_bronze: 'americas',
  americas_iron_age: 'americas',
  americas_migration: 'americas',
  americas_medieval: 'americas',
  americas_ancient: 'americas',
};

/** Infer the canonical primary WorldScopeId of any AncientCohort. */
export function inferAncientWorldScope(cohort: AncientCohort): Exclude<WorldScopeId, 'global'> {
  if (cohort.worldScope && cohort.worldScope !== 'global') return cohort.worldScope;
  for (let i = 0; i < cohort.models.length; i++) {
    const pid = cohort.models[i];
    if (Object.hasOwn(PRESET_TO_SCOPE, pid)) return PRESET_TO_SCOPE[pid];
  }
  const pg = cohort.parentGroup.toLowerCase();
  if (pg.includes('south asian') || pg.includes('indus') || pg.includes('swat') || pg.includes('bmac')) {
    return 'south_asia';
  }
  if (pg.includes('east & central') || pg.includes('yellow river') || pg.includes('han') || pg.includes('steppe') || pg.includes('siber')) {
    return 'east_asia';
  }
  if (pg.includes('oceanian') || pg.includes('sea') || pg.includes('lapita')) {
    return 'southeast_asia';
  }
  if (pg.includes('west asian') || pg.includes('levant') || pg.includes('iran') || pg.includes('caucas') || pg.includes('north african')) {
    return 'mena';
  }
  if (pg.includes('african') || pg.includes('sub-saharan') || pg.includes('bantu') || pg.includes('forager') || pg.includes('pastoralist')) { // m60-allow: inbound legacy scope matcher
    return 'sub_saharan_africa';
  }
  if (pg.includes('america') || pg.includes('andean') || pg.includes('mesoamerican')) {
    return 'americas';
  }
  return 'europe';
}

/**
 * Adjacent geographic and genetic periphery scopes for each regional WorldScopeId.
 * Enables opt-in periphery options across all map modes (for example Egyptian & Coptic,
 * Maghrebi, Levantine, Anatolian, and Caucasian on Europe; Mediterranean Europe, Indus,
 * and Horn of Africa on MENA) without cluttering native regional defaults.
 */
export const WORLD_SCOPE_PERIPHERIES: Readonly<
  Record<WorldScopeId, readonly Exclude<WorldScopeId, 'global'>[]>
> = {
  europe: ['mena'],
  mena: ['europe', 'south_asia', 'sub_saharan_africa'],
  south_asia: ['mena', 'east_asia', 'southeast_asia'],
  east_asia: ['southeast_asia', 'south_asia', 'mena'],
  southeast_asia: ['east_asia', 'south_asia'],
  sub_saharan_africa: ['mena', 'southeast_asia'],
  americas: ['east_asia', 'europe', 'sub_saharan_africa', 'southeast_asia'],
  global: [],
};

/** Return adjacent periphery regional scopes for a WorldScopeId. */
export function getPeripheryScopes(
  scope: WorldScopeId,
): readonly Exclude<WorldScopeId, 'global'>[] {
  return Object.hasOwn(WORLD_SCOPE_PERIPHERIES, scope) ? WORLD_SCOPE_PERIPHERIES[scope] : [];
}

/** Return the target scope combined with its adjacent periphery scopes. */
export function getScopeWithPeriphery(
  scope: WorldScopeId,
): readonly Exclude<WorldScopeId, 'global'>[] {
  if (scope === 'global') {
    return ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas'];
  }
  return [scope, ...getPeripheryScopes(scope)];
}

const ADMIXED_AADR_AMERICAS_IDS: ReadonlySet<string> = new Set([
  'm17_united_states_am_114',
  'm17_united_states_am_115',
  'm17_greenland_am_105',
  'm17_greenland_am_104',
  'm17_greenland_am_103',
  'm17_greenland_am_102',
  'm17_greenland_am_101',
]);

const ADMIXED_AADR_AMERICAS_RAWKEY_RE = /^(?:Greenlander_(?:East|West)|Tlingit)(?:$|_)/i;

const POST_1492_COLONIAL_NAME_RE = new RegExp(
  [
    '\\b(?:',
    'anglo[-_ ]?(?:american|canadian|australian|new[-_ ]?zealand\\w*)',
    '|white[-_ ]?(?:american|canadian|australian|south[-_ ]?african)',
    '|euro[-_ ]?(?:american|canadian|argentin\\w*|brazil\\w*|chile\\w*|mexic\\w*|colombi\\w*|uruguay\\w*|mestizo|australian|new[-_ ]?zealand\\w*)',
    '|(?:german|italo|luso|japanese)[-_ ]?brazil\\w*',
    '|(?:irish|french|scottish)[-_ ]?(?:american|canadian)',
    '|quebec(?:ois)?|acadian|cajun|pakeha|afrikaner|boer|colonial',
    '|african[-_ ]?american|afro[-_ ]?(?:american|brazil\\w*|puerto[-_ ]?ric\\w*|barbad\\w*|haiti\\w*|jamaic\\w*|caribbean|colombi\\w*|cuban|peruv\\w*|mexic\\w*|venezuel\\w*)',
    '|indo[-_ ]?(?:trinidad\\w*|guyan\\w*|surinam\\w*|caribbean|fiji\\w*|mauriti\\w*)',
    '|mestizo|mulatto|creole|metis|pardo|branco|blanco|puerto[-_ ]?rican',
    '|cape[-_ ]?coloured|coloured|baster',
    ')\\b',
  ].join(''),
  'i',
);

const NEW_WORLD_POST1492_MIXED_RE =
  /\((?:[^)]*(?:european|ssa|latin[-_ ]?american|coloured|metis|amarelo)[^)]*mixed)\)|(?:european|latin[-_ ]?american|coloured|metis)[-_ ]mixed/i;

const OCEANIAN_POST1492_MIXED_RE =
  /\((?:[^)]*(?:east[-_ ]?asian|japanese)[^)]*mixed)\)|(?:east[-_ ]?asian|japanese)[-_ ]mixed/i;

function isAlternativeModernEraEntry(pop: ModernPopulation): boolean {
  const rec = pop as {
    readonly isDemographicComposite?: boolean;
    readonly isConstituentStratum?: boolean;
  };
  return rec.isDemographicComposite === true || rec.isConstituentStratum === true;
}

/**
 * Return true when a modern population represents post-1492 colonial, settler, diaspora,
 * or post-colonial admixed demographics rather than a pre-colonial Indigenous cohort.
 * Alternative modern demographic composites (`modern_1900`, `modern_2026`) return false
 * so census-weighted modern era views retain full post-1492 demographics.
 */
export function isPost1492ColonialOrAdmixed(pop: ModernPopulation): boolean {
  if (isAlternativeModernEraEntry(pop)) return false;
  if (
    pop.macroGroup === 'Americas Post-1492 Admixed' ||
    pop.subgroup === 'Americas Post-1492 Admixed'
  ) {
    return true;
  }
  if (ADMIXED_AADR_AMERICAS_IDS.has(pop.id)) return true;
  if (pop.id.startsWith('m17_') && ADMIXED_AADR_AMERICAS_RAWKEY_RE.test(pop.rawKey)) return true;
  const hay = `${pop.id} ${pop.rawKey} ${pop.display}`;
  if (POST_1492_COLONIAL_NAME_RE.test(hay)) return true;
  if (pop.macroGroup === 'Oceanian & Papuan' && OCEANIAN_POST1492_MIXED_RE.test(hay)) {
    return true;
  }
  const scope = inferModernWorldScope(pop);
  const inColonialZone =
    scope === 'americas' ||
    scope === 'southeast_asia' ||
    scope === 'sub_saharan_africa' ||
    pop.lon < -30;
  if (inColonialZone && NEW_WORLD_POST1492_MIXED_RE.test(hay)) return true;
  return false;
}

/**
 * Filter a ModernPopulation array down to Indigenous / Classical populations by removing
 * post-1492 colonial, settler, and admixed demographics.
 * Automatically preserves the full input array whenever `modern_1900` or `modern_2026`
 * demographic composites (`isDemographicComposite: true`) are active.
 */
export function filterIndigenousModernPopulations(
  pops: readonly ModernPopulation[],
): readonly ModernPopulation[] {
  for (let i = 0; i < pops.length; i++) {
    if (isAlternativeModernEraEntry(pops[i])) {
      return pops;
    }
  }
  return pops.filter(p => !isPost1492ColonialOrAdmixed(p));
}

const NON_MENA_COHORT_ID_PREFIX_RE = /^(?:eas|sas|sea|eu|amr|ssa)_/i;

/**
 * Return true when a cohort or modern population belongs to a non-MENA worldScope
 * and must be excluded from MENA-only (`worldScope === 'mena' && !includePeriphery`)
 * map surfaces.
 */
export function isExcludedNonMenaCohort(item: {
  readonly id: string;
  readonly worldScope?: WorldScopeId;
}): boolean {
  if (item.worldScope !== undefined && item.worldScope !== 'mena') {
    return true;
  }
  if (item.worldScope === undefined && NON_MENA_COHORT_ID_PREFIX_RE.test(item.id)) {
    return true;
  }
  return false;
}

/** Filter ModernPopulation entries to a selected WorldScopeId (`'global'` returns all). */
export function filterModernByScope(
  pops: readonly ModernPopulation[],
  scope: WorldScopeId,
  includePeriphery = false,
): readonly ModernPopulation[] {
  if (scope === 'global') return pops;
  if (!includePeriphery) {
    return pops.filter(p => inferModernWorldScope(p) === scope);
  }
  const allowed = new Set<string>(getScopeWithPeriphery(scope));
  return pops.filter(p => allowed.has(inferModernWorldScope(p)));
}

/** Filter AncientCohort entries to a selected WorldScopeId (`'global'` returns all). */
export function filterAncientByScope(
  cohorts: readonly AncientCohort[],
  scope: WorldScopeId,
  includePeriphery = false,
): readonly AncientCohort[] {
  if (scope === 'global') return cohorts;
  const activeScopes = includePeriphery ? getScopeWithPeriphery(scope) : [scope];
  const scopeSet = new Set<string>(activeScopes);
  const presetSet = new Set<string>();
  for (let i = 0; i < activeScopes.length; i++) {
    const meta = getWorldScope(activeScopes[i]);
    for (let j = 0; j < meta.presetIds.length; j++) {
      presetSet.add(meta.presetIds[j]);
    }
  }
  return cohorts.filter(
    c => scopeSet.has(inferAncientWorldScope(c)) || c.models.some(m => presetSet.has(m)),
  );
}

/**
 * List distinct closed-union modern groups (`parent`: ModernParentGroup or `subgroup`: ModernSubgroup)
 * with population and sample counts, optionally filtered to a WorldScopeId and canonically ordered.
 * Also accepts a legacy single-argument population array for backwards compatibility.
 */
export function listModernGroups(
  granularity?: GranularityMode,
  populations?: readonly ModernPopulation[],
  worldScope?: WorldScopeId,
  includePeriphery?: boolean,
): readonly GroupCatalogEntry[];
export function listModernGroups(
  populations: readonly ModernPopulation[],
): readonly GroupCatalogEntry[];
export function listModernGroups(
  granularityOrPops: GranularityMode | readonly ModernPopulation[] = 'parent',
  populations: readonly ModernPopulation[] = MODERN_POPULATIONS,
  worldScope: WorldScopeId = 'global',
  includePeriphery = false,
): readonly GroupCatalogEntry[] {
  const isLegacyArray = Array.isArray(granularityOrPops);
  const granularity: GranularityMode = isLegacyArray
    ? 'parent'
    : (granularityOrPops as GranularityMode);
  const rawPops = isLegacyArray
    ? (granularityOrPops as readonly ModernPopulation[])
    : populations;
  const eraPops = filterIndigenousModernPopulations(rawPops);
  const scopedPops =
    worldScope === 'global'
      ? eraPops
      : filterModernByScope(eraPops, worldScope, includePeriphery);

  const byGroup = new Map<string, { parentGroup: string; cohortCount: number; sampleCount: number }>();
  for (let i = 0; i < scopedPops.length; i++) {
    const m = scopedPops[i];
    const group = granularity === 'subgroup' ? (m.subgroup ?? m.macroGroup) : m.macroGroup;
    const prev = byGroup.get(group);
    const nVal = m.n ?? 1;
    if (prev) {
      prev.cohortCount += 1;
      prev.sampleCount += nVal;
    } else {
      byGroup.set(group, { parentGroup: m.macroGroup, cohortCount: 1, sampleCount: nVal });
    }
  }

  const order: readonly string[] =
    granularity === 'parent'
      ? getWorldScope(worldScope).modernParentOrder
      : MODERN_SUBGROUP_ORDER;

  const out: GroupCatalogEntry[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < order.length; i++) {
    const name = order[i];
    const stats = byGroup.get(name);
    if (stats && !seen.has(name)) {
      seen.add(name);
      out.push({
        group: name,
        parentGroup: stats.parentGroup,
        cohortCount: stats.cohortCount,
        sampleCount: stats.sampleCount,
      });
    }
  }
  for (const [group, stats] of byGroup.entries()) {
    if (!seen.has(group)) {
      seen.add(group);
      out.push({
        group,
        parentGroup: stats.parentGroup,
        cohortCount: stats.cohortCount,
        sampleCount: stats.sampleCount,
      });
    }
  }
  return out;
}
