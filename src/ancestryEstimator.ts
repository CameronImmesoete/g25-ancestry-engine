import { foldSearchText, formatG25Line } from './parser.js';
import type { G25Vector, ModernPopulation } from './types.js';

export const MAX_ANCESTRY_TEXT_CHARS = 4_096;
export const MAX_ANCESTRY_CLAUSES = 32;

export interface AncestryMixInputItem {
  readonly query: string;
  readonly weight: number;
  readonly populationId?: string;
}

export interface AncestryMixSuggestion {
  readonly populationId: string;
  readonly display: string;
  readonly country: string;
  readonly score: number;
}

export interface AncestryMixMatch {
  readonly rawQuery: string;
  readonly rawWeight: number;
  readonly normalizedWeight: number;
  readonly matched: boolean;
  readonly matchTier: 'id' | 'exact' | 'alias' | 'token' | 'fuzzy' | 'unresolved';
  readonly confidence: number;
  readonly population: ModernPopulation | null;
  readonly resolutionNote: string | null;
  readonly suggestions: readonly AncestryMixSuggestion[];
  readonly error: string | null;
}

export interface AncestryMixEstimateResult {
  readonly ok: boolean;
  readonly label: string;
  readonly coords: G25Vector | null;
  readonly formattedG25Line: string | null;
  readonly rawWeightSum: number;
  readonly matchedWeightSum: number;
  readonly normalized: boolean;
  readonly matches: readonly AncestryMixMatch[];
  readonly unresolved: readonly AncestryMixMatch[];
  readonly warnings: readonly string[];
}

interface AliasRule {
  readonly ids?: readonly string[];
  readonly patterns?: readonly RegExp[];
  readonly note?: string;
}

/**
 * Curated regional, historical, and native-dialect aliases mapped to ordered
 * population IDs and/or rawKey/display regexes so both core and extended
 * corpora resolve accurately.
 */
const ANCESTRY_ALIAS_RULES: Readonly<Record<string, AliasRule>> = {
  // British & Irish Isles
  'irish': { ids: ['mod_irish'], patterns: [/^irish\b/i] },
  'ireland': { ids: ['mod_irish'], patterns: [/^irish\b/i] },
  'gaelic': { ids: ['mod_irish', 'mod_scottish'], patterns: [/^irish\b/i, /^scottish\b/i] },
  'scottish': { ids: ['mod_scottish'], patterns: [/^scottish\b/i] },
  'scotland': { ids: ['mod_scottish'], patterns: [/^scottish\b/i] },
  'scots': { ids: ['mod_scottish'], patterns: [/^scottish\b/i] },
  'english': { ids: ['mod_english'], patterns: [/^english\b/i] },
  'england': { ids: ['mod_english'], patterns: [/^english\b/i] },
  'british': { ids: ['mod_english', 'mod_scottish'], patterns: [/^english\b/i] },
  'uk': { ids: ['mod_english'], patterns: [/^english\b/i] },
  'welsh': { ids: ['mod_welsh'], patterns: [/^welsh\b/i] },
  'wales': { ids: ['mod_welsh'], patterns: [/^welsh\b/i] },
  'cornish': { ids: ['mod_english_cornwall', 'mod_english'], patterns: [/cornwall/i, /^english\b/i] },
  'orcadian': { ids: ['mod_scottish'], patterns: [/orcadian/i, /^scottish\b/i] },

  // Germanic, German states, Low Countries & Alpine
  'german': { ids: ['mod_german'], patterns: [/^german$/i, /^german \(average\)/i] },
  'deutsch': { ids: ['mod_german'], patterns: [/^german$/i] },
  'germany': { ids: ['mod_german'], patterns: [/^german$/i] },
  'southwest german': {
    ids: ['mod_de_bw', 'mod_de_rp'],
    patterns: [/german_baden/i, /baden-wurttemberg/i, /german_southwest/i],
    note: 'Mapped Southwest German to German (Baden-Wurttemberg).',
  },
  'southwestern german': {
    ids: ['mod_de_bw', 'mod_de_rp'],
    patterns: [/german_baden/i, /baden-wurttemberg/i],
    note: 'Mapped Southwestern German to German (Baden-Wurttemberg).',
  },
  'sw german': {
    ids: ['mod_de_bw', 'mod_de_rp'],
    patterns: [/german_baden/i, /baden-wurttemberg/i],
    note: 'Mapped SW German to German (Baden-Wurttemberg).',
  },
  'swabian': { ids: ['mod_de_bw'], patterns: [/baden-wurttemberg/i, /swabian/i] },
  'baden': { ids: ['mod_de_bw'], patterns: [/baden-wurttemberg/i] },
  'baden wurttemberg': { ids: ['mod_de_bw'], patterns: [/baden-wurttemberg/i] },
  'wurttemberg': { ids: ['mod_de_bw'], patterns: [/baden-wurttemberg/i] },
  'rheinland pfalz': {
    ids: ['mod_de_rp'],
    patterns: [/rhineland-palatinate/i, /rheinland/i],
    note: 'Mapped Rheinland-Pfalz to German (Rhineland-Palatinate).',
  },
  'rhineland palatinate': { ids: ['mod_de_rp'], patterns: [/rhineland-palatinate/i] },
  'palatinate': { ids: ['mod_de_rp'], patterns: [/rhineland-palatinate/i] },
  'pfalz': { ids: ['mod_de_rp'], patterns: [/rhineland-palatinate/i] },
  'palatine german': { ids: ['mod_de_rp'], patterns: [/rhineland-palatinate/i] },
  'rhineland': { ids: ['mod_de_nrw', 'mod_de_rp'], patterns: [/north_rhine/i, /rhineland/i] },
  'nordrhein westfalen': { ids: ['mod_de_nrw'], patterns: [/north_rhine/i] },
  'westphalian': { ids: ['mod_de_nrw'], patterns: [/north_rhine/i] },
  'west german': { ids: ['mod_de_nrw', 'mod_de_rp'], patterns: [/north_rhine/i, /rhineland/i] },
  'north german': { ids: ['mod_de_ni', 'mod_de_sh'], patterns: [/lower_saxony/i, /schleswig/i, /hamburg/i] },
  'northern german': { ids: ['mod_de_ni', 'mod_de_sh'], patterns: [/lower_saxony/i, /schleswig/i] },
  'low german': { ids: ['mod_de_ni', 'mod_de_sh'], patterns: [/lower_saxony/i, /schleswig/i] },
  'niedersachsen': { ids: ['mod_de_ni'], patterns: [/lower_saxony/i] },
  'schleswig holstein': { ids: ['mod_de_sh'], patterns: [/schleswig/i] },
  'hessen': { ids: ['mod_de_he'], patterns: [/german_hesse/i] },
  'hessian': { ids: ['mod_de_he'], patterns: [/german_hesse/i] },
  'bavarian': { ids: ['mod_de_by'], patterns: [/bavaria/i] },
  'bayern': { ids: ['mod_de_by'], patterns: [/bavaria/i] },
  'south german': { ids: ['mod_de_by', 'mod_de_bw'], patterns: [/bavaria/i, /baden/i] },
  'southern german': { ids: ['mod_de_by', 'mod_de_bw'], patterns: [/bavaria/i, /baden/i] },
  'east german': { ids: ['mod_de_sn', 'mod_de_bb'], patterns: [/german_east/i, /saxony/i, /brandenburg/i] },
  'eastern german': { ids: ['mod_de_sn', 'mod_de_bb'], patterns: [/german_east/i, /saxony/i] },
  'saxon': { ids: ['mod_de_sn'], patterns: [/german_saxony/i] },
  'sachsen': { ids: ['mod_de_sn'], patterns: [/german_saxony/i] },
  'prussian': { ids: ['mod_de_bb', 'mod_de_sn'], patterns: [/brandenburg/i, /mecklenburg/i] },
  'mecklenburg': { ids: ['mod_de_mv', 'mod_de_bb'], patterns: [/mecklenburg/i, /brandenburg/i] },
  'swiss': { ids: ['mod_ch_de'], patterns: [/swiss_german/i, /swiss \(german\)/i] },
  'swiss german': { ids: ['mod_ch_de'], patterns: [/swiss_german/i] },
  'schweizerdeutsch': { ids: ['mod_ch_de'], patterns: [/swiss_german/i] },
  'swiss french': { ids: ['mod_ch_fr'], patterns: [/swiss_french/i] },
  'swiss italian': { ids: ['mod_ch_it', 'mod_it_pie'], patterns: [/swiss_italian/i, /piedmont/i] },
  'austrian': { ids: ['mod_austrian'], patterns: [/^austrian\b/i] },
  'osterreich': { ids: ['mod_austrian'], patterns: [/^austrian\b/i] },
  'dutch': { ids: ['mod_dutch'], patterns: [/^dutch$/i] },
  'nederlands': { ids: ['mod_dutch'], patterns: [/^dutch$/i] },
  'netherlands': { ids: ['mod_dutch'], patterns: [/^dutch$/i] },
  'holland': { ids: ['mod_dutch'], patterns: [/^dutch$/i] },
  'frisian': { ids: ['mod_nl_fr'], patterns: [/friesland/i, /frisian/i] },
  'fries': { ids: ['mod_nl_fr'], patterns: [/friesland/i, /frisian/i] },
  'westvlaams': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /west[-_ ]?flemish/i, /flemish/i, /belgian[_ ]?flanders/i],
    note: 'Mapped West-Vlaams (West Flemish) to Belgian (West Flanders).',
  },
  'west vlaams': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /west[-_ ]?flemish/i, /flemish/i, /belgian[_ ]?flanders/i],
    note: 'Mapped West-Vlaams (West Flemish) to Belgian (West Flanders).',
  },
  'west flemish': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /west[-_ ]?flemish/i, /flemish/i, /belgian[_ ]?flanders/i],
    note: 'Mapped West Flemish to Belgian (West Flanders).',
  },
  'vlaams': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /east[-_ ]?flanders/i, /flemish/i, /belgian[_ ]?flanders/i],
    note: 'Mapped Vlaams (Flemish) to Belgian (West Flanders).',
  },
  'flemish': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /east[-_ ]?flanders/i, /flemish/i, /belgian[_ ]?flanders/i],
    note: 'Mapped Flemish to Belgian (West Flanders).',
  },
  'flanders': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /east[-_ ]?flanders/i, /flemish/i, /belgian[_ ]?flanders/i],
  },
  'vlaanderen': {
    ids: ['mod_be_wf', 'mod_belgian'],
    patterns: [/west[-_ ]?flanders/i, /east[-_ ]?flanders/i, /flemish/i, /belgian[_ ]?flanders/i],
  },
  'walloon': { patterns: [/walloon/i, /^belgian\b/i], ids: ['mod_belgian'] },
  'belgian': { ids: ['mod_belgian'], patterns: [/^belgian\b/i] },
  'belgium': { ids: ['mod_belgian'], patterns: [/^belgian\b/i] },

  // Nordic
  'danish': { ids: ['mod_danish'], patterns: [/^danish\b/i] },
  'denmark': { ids: ['mod_danish'], patterns: [/^danish\b/i] },
  'swedish': { ids: ['mod_swedish'], patterns: [/^swedish\b/i] },
  'sweden': { ids: ['mod_swedish'], patterns: [/^swedish\b/i] },
  'norwegian': { ids: ['mod_norwegian'], patterns: [/^norwegian\b/i] },
  'norway': { ids: ['mod_norwegian'], patterns: [/^norwegian\b/i] },
  'icelandic': { ids: ['mod_icelandic'], patterns: [/^icelandic\b/i] },
  'iceland': { ids: ['mod_icelandic'], patterns: [/^icelandic\b/i] },
  'scandinavian': { ids: ['mod_swedish', 'mod_norwegian', 'mod_danish'], patterns: [/^swedish\b/i] },
  'nordic': { ids: ['mod_swedish', 'mod_norwegian', 'mod_danish'], patterns: [/^swedish\b/i] },

  // Western Romance, Iberia & Italy
  'french': { ids: ['mod_fr_idf', 'mod_fr_norm'], patterns: [/^french\b/i] },
  'france': { ids: ['mod_fr_idf'], patterns: [/^french\b/i] },
  'norman': { ids: ['mod_fr_norm'], patterns: [/normandie/i, /normandy/i] },
  'breton': { ids: ['mod_fr_bret'], patterns: [/bretagne/i, /brittany/i] },
  'alsatian': { ids: ['mod_fr_ge'], patterns: [/alsace/i, /grand-est/i] },
  'occitan': { ids: ['mod_fr_occ'], patterns: [/occitanie/i] },
  'spanish': { ids: ['mod_spanish'], patterns: [/^spanish$/i, /^spanish \(average\)/i] },
  'spain': { ids: ['mod_spanish'], patterns: [/^spanish/i] },
  'iberian': { ids: ['mod_spanish', 'mod_portuguese'], patterns: [/^spanish/i] },
  'andalusian': { ids: ['mod_es_and'], patterns: [/andalusia/i] },
  'asturian': { ids: ['mod_es_ast'], patterns: [/asturias/i] },
  'catalan': { ids: ['mod_spanish'], patterns: [/cataluna/i, /catalonia/i, /^spanish/i] },
  'galician': { ids: ['mod_portuguese', 'mod_es_ast'], patterns: [/galicia/i, /^portuguese/i] },
  'basque': { ids: ['mod_basque'], patterns: [/^basque/i] },
  'portuguese': { ids: ['mod_portuguese'], patterns: [/^portuguese/i] },
  'portugal': { ids: ['mod_portuguese'], patterns: [/^portuguese/i] },
  'italian': { ids: ['mod_it_tus', 'mod_it_laz'], patterns: [/tuscany/i, /^italian\b/i] },
  'italy': { ids: ['mod_it_tus'], patterns: [/tuscany/i, /^italian\b/i] },
  'northern italian': { ids: ['mod_it_pie', 'mod_it_ven'], patterns: [/piedmont/i, /veneto/i, /lombardy/i] },
  'north italian': { ids: ['mod_it_pie', 'mod_it_ven'], patterns: [/piedmont/i, /veneto/i] },
  'central italian': { ids: ['mod_it_tus', 'mod_it_laz'], patterns: [/tuscany/i, /lazio/i] },
  'southern italian': { ids: ['mod_it_apu', 'mod_it_sic'], patterns: [/calabria/i, /campania/i, /apulia/i, /sicily/i] },
  'south italian': { ids: ['mod_it_apu', 'mod_it_sic'], patterns: [/calabria/i, /apulia/i, /sicily/i] },
  'sicilian': { ids: ['mod_it_sic'], patterns: [/sicily/i, /sicilian/i] },
  'sardinian': { ids: ['mod_it_sar'], patterns: [/sardinia/i] },
  'tuscan': { ids: ['mod_it_tus'], patterns: [/tuscany/i] },
  'venetian': { ids: ['mod_it_ven'], patterns: [/veneto/i] },

  // Slavic, Baltic, Finno-Ugric & Balkan
  'western czech': {
    patterns: [/czech[_ ]?bohemia/i, /bohemia/i, /^czech\b/i],
    ids: ['mod_czech'],
    note: 'Mapped Western Czech (Bohemia) to Czech reference cohort.',
  },
  'west czech': {
    patterns: [/czech[_ ]?bohemia/i, /bohemia/i, /^czech\b/i],
    ids: ['mod_czech'],
    note: 'Mapped West Czech (Bohemia) to Czech reference cohort.',
  },
  'bohemian': {
    patterns: [/czech[_ ]?bohemia/i, /bohemia/i, /^czech\b/i],
    ids: ['mod_czech'],
    note: 'Mapped Bohemian to Czech reference cohort.',
  },
  'czech': { ids: ['mod_czech'], patterns: [/^czech\b/i] },
  'czechia': { ids: ['mod_czech'], patterns: [/^czech\b/i] },
  'slovak': { ids: ['mod_slovak'], patterns: [/^slovak\b/i] },
  'slovakia': { ids: ['mod_slovak'], patterns: [/^slovak\b/i] },
  'polish': { ids: ['mod_polish'], patterns: [/^polish\b/i] },
  'poland': { ids: ['mod_polish'], patterns: [/^polish\b/i] },
  'ukrainian': { ids: ['mod_ukrainian'], patterns: [/^ukrainian\b/i] },
  'ukraine': { ids: ['mod_ukrainian'], patterns: [/^ukrainian\b/i] },
  'belarusian': { ids: ['mod_belarusian'], patterns: [/^belarusian\b/i] },
  'russian': { ids: ['mod_russian'], patterns: [/^russian\b/i] },
  'russia': { ids: ['mod_russian'], patterns: [/^russian\b/i] },
  'lithuanian': { ids: ['mod_lithuanian'], patterns: [/^lithuanian\b/i] },
  'latvian': { ids: ['mod_latvian'], patterns: [/^latvian\b/i] },
  'estonian': { ids: ['mod_estonian'], patterns: [/^estonian\b/i] },
  'finnish': { ids: ['mod_finnish'], patterns: [/^finnish\b/i] },
  'finland': { ids: ['mod_finnish'], patterns: [/^finnish\b/i] },
  'saami': { ids: ['mod_saami'], patterns: [/^saami\b/i] },
  'sami': { ids: ['mod_saami'], patterns: [/^saami\b/i] },
  'karelian': { ids: ['mod_karelian'], patterns: [/^karelian\b/i] },
  'hungarian': { ids: ['mod_hungarian'], patterns: [/^hungarian\b/i] },
  'magyar': { ids: ['mod_hungarian'], patterns: [/^hungarian\b/i] },
  'slovene': { ids: ['mod_slovene'], patterns: [/^slovene/i, /^slovenian/i] },
  'slovenian': { ids: ['mod_slovene'], patterns: [/^slovene/i, /^slovenian/i] },
  'croatian': { ids: ['mod_croat'], patterns: [/^croat/i] },
  'croat': { ids: ['mod_croat'], patterns: [/^croat/i] },
  'bosnian': { ids: ['mod_bosniak'], patterns: [/^bosniak/i] },
  'bosniak': { ids: ['mod_bosniak'], patterns: [/^bosniak/i] },
  'bosnia': { ids: ['mod_bosniak'], patterns: [/^bosniak/i] },
  'bosnia and herzegovina': { ids: ['mod_bosniak'], patterns: [/^bosniak/i] },
  'serbian': { ids: ['mod_serb'], patterns: [/^serb/i] },
  'serb': { ids: ['mod_serb'], patterns: [/^serb/i] },
  'montenegrin': { ids: ['mod_montenegrin'], patterns: [/^montenegrin/i] },
  'albanian': { ids: ['mod_albanian'], patterns: [/^albanian/i] },
  'macedonian': { ids: ['mod_macedonian'], patterns: [/^macedonian/i] },
  'bulgarian': { ids: ['mod_bulgarian'], patterns: [/^bulgarian/i] },
  'romanian': { ids: ['mod_romanian'], patterns: [/^romanian/i] },
  'greek': { ids: ['mod_gr_pel', 'mod_gr_cmac'], patterns: [/^greek/i] },
  'greece': { ids: ['mod_gr_pel', 'mod_gr_cmac'], patterns: [/^greek/i] },
  'cretan': { ids: ['mod_gr_crete'], patterns: [/crete/i] },

  // Jewish Diaspora (core v1.6.0 anchors plus extended regional cohorts)
  'ashkenazi jewish': {
    ids: ['mod_ashkenazi_poland', 'mod_ashkenazi_germany', 'mod_ashkenazi'],
    patterns: [/ashkenazi.*poland/i, /ashkenazi.*germany/i, /ashkenazi/i],
  },
  'ashkenazi': {
    ids: ['mod_ashkenazi_poland', 'mod_ashkenazi_germany', 'mod_ashkenazi'],
    patterns: [/ashkenazi.*poland/i, /ashkenazi.*germany/i, /ashkenazi/i],
  },
  'ashkenazi jew': {
    ids: ['mod_ashkenazi_poland', 'mod_ashkenazi_germany', 'mod_ashkenazi'],
    patterns: [/ashkenazi.*poland/i, /ashkenazi/i],
  },
  'sephardic jewish': {
    ids: ['mod_sephardic_jew', 'mod_sephardic'],
    patterns: [/sephardic/i],
  },
  'sephardic': {
    ids: ['mod_sephardic_jew', 'mod_sephardic'],
    patterns: [/sephardic/i],
  },
  'sephardic jew': {
    ids: ['mod_sephardic_jew', 'mod_sephardic'],
    patterns: [/sephardic/i],
  },
  'mizrahi jewish': {
    ids: ['mod_iraqi_jew', 'mod_mizrahi'],
    patterns: [/iraqi_jew/i, /iranian_jew/i, /mountain_jew/i, /^mizrahi\b/i],
  },
  'mizrahi': {
    ids: ['mod_iraqi_jew', 'mod_mizrahi'],
    patterns: [/iraqi_jew/i, /iranian_jew/i, /mountain_jew/i, /^mizrahi\b/i],
  },

  // MENA & Caucasus
  'turkish': { ids: ['mod_turkish'], patterns: [/^turkish/i] },
  'turkey': { ids: ['mod_turkish'], patterns: [/^turkish/i] },
  'armenian': { ids: ['mod_armenian'], patterns: [/^armenian/i] },
  'georgian': { ids: ['mod_georgian'], patterns: [/^georgian/i] },
  'lebanese': { ids: ['mod_lebanese'], patterns: [/^lebanese/i] },
  'syrian': { ids: ['mod_syrian'], patterns: [/^syrian/i] },
  'palestinian': { ids: ['mod_palestinian'], patterns: [/^palestinian/i] },
  'levantine': { ids: ['mod_lebanese', 'mod_syrian'], patterns: [/lebanese/i, /syrian/i] },
  'kurdish': { ids: ['mod_kurdish'], patterns: [/^kurdish/i] },
  'persian': { ids: ['mod_persian'], patterns: [/^persian/i, /^iranian/i] },
  'iranian': { ids: ['mod_persian'], patterns: [/^persian/i, /^iranian/i] },
  'saudi': { ids: ['mod_saudi'], patterns: [/^saudi/i] },
  'arab': { ids: ['mod_saudi', 'mod_lebanese'], patterns: [/^saudi/i, /arab/i] },
  'yemeni': {
    patterns: [/yemeni_arab/i, /^yemeni\b/i],
    ids: ['mod_saudi'],
  },
  'yemen': {
    patterns: [/yemeni_arab/i, /^yemeni\b/i],
    ids: ['mod_saudi'],
  },
  'egyptian': { ids: ['mod_egyptian'], patterns: [/^egyptian/i] },
  'tunisian': { ids: ['mod_tunisian'], patterns: [/^tunisian/i] },
  'moroccan': { ids: ['mod_moroccan'], patterns: [/^moroccan/i] },
  'algerian': { ids: ['mod_kabyle', 'mod_moroccan'], patterns: [/algeria/i, /kabyle/i] },
  'berber': { ids: ['mod_kabyle'], patterns: [/berber/i, /kabyle/i, /amazigh/i] },
  'amazigh': { ids: ['mod_kabyle'], patterns: [/berber/i, /kabyle/i, /amazigh/i] },

  // South Asia
  'indian': { ids: ['mod_punjabi', 'mod_bengali'], patterns: [/gujarati/i, /punjabi/i, /indian/i] },
  'punjabi': { ids: ['mod_punjabi'], patterns: [/^punjabi/i] },
  'bengali': { ids: ['mod_bengali'], patterns: [/^bengali/i] },
  'gujarati': { patterns: [/gujarati/i], ids: ['mod_punjabi'] },
  'tamil': { patterns: [/tamil/i, /velamas/i, /iyer/i], ids: ['mod_bengali'] },
  'telugu': { patterns: [/telugu/i], ids: ['mod_bengali'] },
  'kerala': { patterns: [/malayali/i, /kerala/i, /nair/i], ids: ['mod_bengali'] },
  'marathi': { patterns: [/marathi/i], ids: ['mod_punjabi'] },
  'pashtun': { patterns: [/pashtun/i, /pathan/i], ids: ['mod_punjabi'] },
  'sindhi': { patterns: [/sindhi/i], ids: ['mod_punjabi'] },
  'kashmiri': { patterns: [/kashmiri/i], ids: ['mod_punjabi'] },
  'pakistani': { ids: ['mod_punjabi'], patterns: [/^punjabi/i, /pakistani/i] },

  // East & Central Asia
  'chinese': { ids: ['mod_han'], patterns: [/^han\b/i, /han_beijing/i, /han_north/i] },
  'han': { ids: ['mod_han'], patterns: [/^han\b/i, /han_beijing/i] },
  'han chinese': { ids: ['mod_han'], patterns: [/^han\b/i, /han_beijing/i] },
  'northern chinese': { ids: ['mod_han'], patterns: [/han_beijing/i, /han_shandong/i, /han_north/i] },
  'cantonese': { patterns: [/han_guangdong/i, /cantonese/i, /han_fujian/i, /han_south/i], ids: ['mod_han'] },
  'southern chinese': { patterns: [/han_guangdong/i, /han_fujian/i, /han_south/i], ids: ['mod_han'] },
  'japanese': { ids: ['mod_japanese'], patterns: [/^japanese\b/i] },
  'japan': { ids: ['mod_japanese'], patterns: [/^japanese\b/i] },
  'korean': { ids: ['mod_korean'], patterns: [/^korean\b/i] },
  'korea': { ids: ['mod_korean'], patterns: [/^korean\b/i] },
  'tibetan': { patterns: [/tibetan/i], ids: ['mod_han'] },
  'mongolian': { patterns: [/mongol/i], ids: ['mod_kazakh'] },
  'kazakh': { ids: ['mod_kazakh'], patterns: [/^kazakh\b/i] },
  'uzbek': { ids: ['mod_uzbek'], patterns: [/^uzbek\b/i] },
  'tatar': { ids: ['mod_tatar'], patterns: [/^tatar/i] },
  'uyghur': { patterns: [/uyghur/i, /uigur/i], ids: ['mod_uzbek'] },

  // Southeast Asia & Oceania
  'vietnamese': { patterns: [/vietnamese/i, /kinh/i] },
  'thai': { patterns: [/^thai\b/i] },
  'cambodian': { patterns: [/cambodian/i, /khmer/i] },
  'khmer': { patterns: [/khmer/i, /cambodian/i] },
  'filipino': { patterns: [/filipino/i, /tagalog/i, /visayan/i, /luzon/i] },
  'indonesian': { patterns: [/indonesian/i, /javanese/i, /bali/i] },
  'malay': { patterns: [/^malay/i] },
  'javanese': { patterns: [/javanese/i, /indonesian/i] },
  'burmese': { patterns: [/burmese/i, /myanmar/i] },
  'polynesian': { patterns: [/samoan/i, /tongan/i, /maori/i, /hawaiian/i, /polynesian/i] },
  'samoan': { patterns: [/samoan/i] },
  'papuan': { patterns: [/papuan/i] },

  // Sub-Saharan Africa
  'yoruba': { patterns: [/^yoruba/i] },
  'igbo': { patterns: [/igbo/i, /esan/i, /yoruba/i] },
  'nigerian': { patterns: [/yoruba/i, /esan/i, /igbo/i] },
  'ghanaian': { patterns: [/akan/i, /ghana/i, /yoruba/i] },
  'ethiopian': {
    ids: ['mod_amhara', 'mod_oromo'],
    patterns: [/^ethiopian[_ ](amhara|oromo|tigray)/i, /^amhara(?:\b|_)/i, /^oromo(?:\b|_)/i, /^tigray/i],
  },
  'ethiopia': {
    ids: ['mod_amhara', 'mod_oromo'],
    patterns: [/^ethiopian[_ ](amhara|oromo|tigray)/i, /^amhara(?:\b|_)/i, /^oromo(?:\b|_)/i, /^tigray/i],
  },
  'somali': { patterns: [/^somali/i] },
  'kenyan': { patterns: [/kikuyu/i, /luhya/i, /bantu_kenya/i] },
  'bantu': { patterns: [/south[_ ]african[_ ]bantu/i, /bantu/i, /xhosa/i, /sotho/i], ids: ['mod_luhya', 'mod_xhosa'] },
  'zulu': {
    patterns: [/^zulu(?:\b|_)/i, /^south[_ ]african[_ ]bantu/i, /^xhosa(?:\b|_)/i, /^sotho/i],
    ids: ['mod_xhosa'],
    note: 'Mapped Zulu (Nguni Southern Bantu) to closest verified South African Bantu reference cohort.',
  },
  'senegalese': { patterns: [/mandenka/i, /wolof/i] },

  // Americas
  'native american': { patterns: [/nahua/i, /maya/i, /quechua/i, /pima/i, /karitiana/i, /amerindian/i] },
  'indigenous american': { patterns: [/nahua/i, /maya/i, /quechua/i, /pima/i] },
  'maya': { patterns: [/^mayan?\b/i] },
  'nahua': { patterns: [/nahua/i, /mixtec/i, /zapotec/i] },
  'quechua': { patterns: [/quechua/i, /aymara/i] },
  'andean': { patterns: [/quechua/i, /aymara/i, /peruvian/i] },
};

const DIRECTIONAL_MODIFIERS = new Set([
  'north', 'northern', 'south', 'southern', 'east', 'eastern',
  'west', 'western', 'central', 'middle', 'upper', 'lower', 'northwest',
  'northwestern', 'northeast', 'northeastern', 'southwest',
  'southwestern', 'southeast', 'southeastern',
]);

/** Generic continental or broad national umbrella labels that cannot map to one ethnic cohort. */
const GENERIC_UMBRELLA_QUERIES = new Set([
  'european', 'europe',
  'asian', 'asia', 'east asian', 'south asian', 'southeast asian', 'west asian', 'central asian',
  'african', 'africa', 'sub saharan african', 'sub saharan africa',
  'north african', 'west african', 'east african', 'south african',
  'american', 'america', 'united states', 'usa', 'us',
  'latin american', 'south american', 'north american',
  'oceanian', 'oceania', 'middle eastern', 'middle east', 'mena', 'eurasian', 'global', 'world',
]);

const PROTECTED_COMPOUND_NAMES: readonly RegExp[] = [
  /\b(Bosnia)\s+(and|&)\s+(Herzegovina)\b/gi,
  /\b(Trinidad)\s+(and|&)\s+(Tobago)\b/gi,
  /\b(Antigua)\s+(and|&)\s+(Barbuda)\b/gi,
  /\b(S[a\u00e3]o\s+Tom[e\u00e9])\s+(and|&)\s+(Pr[i\u00ed]ncipe)\b/gi,
  /\b(Saint\s+Kitts)\s+(and|&)\s+(Nevis)\b/gi,
  /\b(Saint\s+Vincent)\s+(and|&)\s+(the\s+Grenadines)\b/gi,
];

const MIXED_OR_PROFILE_RE = /(?:^|[\s(_-])(?:mixed|profile)(?:$|[\s)_-])/i;

const FRACTION_WORD_WEIGHTS: Readonly<Record<string, number>> = {
  'half': 50,
  'a half': 50,
  'one half': 50,
  'quarter': 25,
  'a quarter': 25,
  'one quarter': 25,
  'three quarters': 75,
  'eighth': 12.5,
  'an eighth': 12.5,
  'one eighth': 12.5,
  'third': 100 / 3,
  'a third': 100 / 3,
  'one third': 100 / 3,
  'two thirds': 200 / 3,
  'sixteenth': 6.25,
};

function cleanQueryKey(value: string): string {
  return foldSearchText(value)
    .replace(/[_/.,;:()+&]+/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value: string): string[] {
  const cleaned = cleanQueryKey(value);
  return cleaned ? cleaned.split(' ').filter((tok) => tok.length > 0) : [];
}

function diceBigrams(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return a[0] === b[0] ? 0.5 : 0;
  const counts = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i += 1) {
    const bg = a.slice(i, i + 2);
    counts.set(bg, (counts.get(bg) ?? 0) + 1);
  }
  let overlap = 0;
  for (let i = 0; i < b.length - 1; i += 1) {
    const bg = b.slice(i, i + 2);
    const n = counts.get(bg) ?? 0;
    if (n > 0) {
      overlap += 1;
      counts.set(bg, n - 1);
    }
  }
  return (2 * overlap) / (a.length - 1 + (b.length - 1));
}

function levenshteinSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (Math.abs(a.length - b.length) > Math.ceil(maxLen * 0.4)) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j += 1) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return Math.max(0, 1 - prev[b.length] / maxLen);
}

function isMixedOrProfileCohort(pop: ModernPopulation): boolean {
  return MIXED_OR_PROFILE_RE.test(pop.rawKey) || MIXED_OR_PROFILE_RE.test(pop.display);
}

function scorePopulationForQuery(
  queryClean: string,
  queryTokens: readonly string[],
  pop: ModernPopulation,
  allowMixedOrProfile = false,
): number {
  const dispClean = cleanQueryKey(pop.display);
  const rawClean = cleanQueryKey(pop.rawKey.replace(/_\(n=\d+\)$/i, ''));
  const countryClean = cleanQueryKey(pop.country);
  if (dispClean === queryClean || rawClean === queryClean) return 1.0;

  if (!allowMixedOrProfile && isMixedOrProfileCohort(pop)) return 0;

  const nonDirQuery = queryTokens.filter((t) => !DIRECTIONAL_MODIFIERS.has(t));
  if (nonDirQuery.length === 0) return 0;

  const ethnoTokens = new Set([...tokenize(dispClean), ...tokenize(rawClean)]);
  const countryTokens = new Set(tokenize(countryClean));

  let ethnoExactHits = 0;
  let ethnoPrefixHits = 0;
  let countryExactHits = 0;
  for (const qt of nonDirQuery) {
    if (ethnoTokens.has(qt)) {
      ethnoExactHits += 1;
    } else {
      for (const pt of ethnoTokens) {
        if (qt.length >= 4 && (pt.startsWith(qt) || qt.startsWith(pt))) {
          ethnoPrefixHits += 1;
          break;
        }
      }
    }
    if (countryTokens.has(qt)) {
      countryExactHits += 1;
    }
  }

  const ethnoRecall = (ethnoExactHits + 0.7 * ethnoPrefixHits) / nonDirQuery.length;
  const countryRecall = countryExactHits / nonDirQuery.length;
  const dispTokens = tokenize(dispClean);
  const tokenPrecision =
    dispTokens.length > 0 ? ethnoExactHits / Math.max(dispTokens.length, nonDirQuery.length) : 0;
  const bigramScore = Math.max(diceBigrams(queryClean, dispClean), diceBigrams(queryClean, rawClean));
  const editSim = Math.max(
    levenshteinSimilarity(queryClean, dispClean),
    levenshteinSimilarity(queryClean, rawClean),
  );

  // Require stricter edit similarity on short queries (<= 5 chars) to prevent 1-char false positives (e.g. Mars -> Mari).
  const minEditSim = queryClean.length <= 5 ? 0.8 : 0.74;
  const fuzzyFloor = editSim >= minEditSim ? 0.85 * editSim : 0;

  // Never auto-match solely on a partial country/continent substring when ethnonym recall is absent.
  if (ethnoRecall <= 0 && fuzzyFloor === 0) {
    return Math.min(0.45, Math.max(0, 0.30 * bigramScore + 0.25 * countryRecall));
  }

  // Prefer core cohorts slightly on ties when both exact token recall and bigram match are identical.
  const coreTieBreak = pop.id.startsWith('mod_') ? 0.015 : 0;
  const combinedRecall = Math.min(1, ethnoRecall + (ethnoRecall > 0 ? 0.1 * countryRecall : 0));
  const composite = 0.52 * combinedRecall + 0.18 * tokenPrecision + 0.30 * bigramScore;
  const rawScore = Math.max(composite, fuzzyFloor) + coreTieBreak;
  return Math.min(0.99, Math.max(0, rawScore));
}

function buildSuggestions(
  queryClean: string,
  queryTokens: readonly string[],
  populations: readonly ModernPopulation[],
  limit = 3,
): AncestryMixSuggestion[] {
  const allowMixedOrProfile = queryTokens.includes('mixed') || queryTokens.includes('profile');
  const scored: AncestryMixSuggestion[] = [];
  for (const pop of populations) {
    const score = scorePopulationForQuery(queryClean, queryTokens, pop, allowMixedOrProfile);
    if (score >= 0.28) {
      scored.push({
        populationId: pop.id,
        display: pop.display,
        country: pop.country,
        score: Number(score.toFixed(3)),
      });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.display.localeCompare(b.display));
  return scored.slice(0, limit);
}

/**
 * Strictly linear O(n) backward scan for trailing weights ("Irish 25%", "Ashkenazi Jewish: 75%", "Irish -25%").
 * Avoids regex backtracking on adversarial whitespace or punctuation sequences.
 */
function extractTrailingWeight(collapsed: string): { query: string; weight: number } | null {
  let end = collapsed.length;
  if (end === 0) return null;

  // Strip optional trailing '%' and one preceding space
  if (collapsed.charCodeAt(end - 1) === 37) {
    end -= 1;
    if (end > 0 && collapsed.charCodeAt(end - 1) === 32) end -= 1;
  }

  const numEnd = end;
  let dotCount = 0;
  let digitCount = 0;
  while (end > 0) {
    const ch = collapsed.charCodeAt(end - 1);
    if (ch >= 48 && ch <= 57) {
      digitCount += 1;
      end -= 1;
    } else if (ch === 46 && dotCount === 0 && digitCount > 0) {
      dotCount += 1;
      end -= 1;
    } else {
      break;
    }
  }
  if (digitCount === 0 || end === 0) return null;
  if (collapsed.charCodeAt(end) === 46) return null;

  let numStart = end;
  if (collapsed.charCodeAt(numStart - 1) === 45) {
    const beforeMinus = numStart >= 2 ? collapsed.charCodeAt(numStart - 2) : 0;
    if (beforeMinus === 32 || beforeMinus === 58 || beforeMinus === 61) {
      numStart -= 1;
    }
  }
  if (numStart === 0) return null;

  // Require an explicit delimiter (' ', ':', '=', or '-') immediately before the numeric token.
  const sep = collapsed.charCodeAt(numStart - 1);
  if (sep !== 32 && sep !== 58 && sep !== 61 && sep !== 45) return null;

  const weight = Number(collapsed.slice(numStart, numEnd));
  if (!Number.isFinite(weight)) return null;

  let qEnd = numStart;
  while (qEnd > 0) {
    const ch = collapsed.charCodeAt(qEnd - 1);
    if (ch === 32 || ch === 58 || ch === 61 || ch === 45) qEnd -= 1;
    else break;
  }
  let qStart = 0;
  while (qStart < qEnd) {
    const ch = collapsed.charCodeAt(qStart);
    if (ch === 32 || ch === 58 || ch === 61 || ch === 45) qStart += 1;
    else break;
  }
  if (qStart >= qEnd) return null;
  return { query: collapsed.slice(qStart, qEnd), weight };
}

/**
 * Parse natural free-text ancestry mixes into structured { query, weight } items.
 * Supports:
 *   - "25% Irish 75% ashkenazi jewish"
 *   - "25%Irish 75%Polish" and "25%: Irish, 75%: Polish"
 *   - "Irish 25% Polish 75%" and "Irish 25%, Polish 75%"
 *   - "25% southwest german, 75% western Czech"
 *   - "15% Rheinland-Pfalz; 35% westvlaams"
 *   - "1/4 Scottish + 3/4 Sicilian" and "half Dutch and half Japanese"
 */
export function parseAncestryMixText(rawText: string): AncestryMixInputItem[] {
  const trimmed = rawText.slice(0, MAX_ANCESTRY_TEXT_CHARS).trim();
  if (!trimmed) return [];

  // Collapse horizontal whitespace first so downstream regexes run on single-space text in linear time.
  let normalizedText = trimmed.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ');

  // Protect compound country/population names containing "and" or "&" before splitting delimiters.
  for (const re of PROTECTED_COMPOUND_NAMES) {
    normalizedText = normalizedText.replace(re, (_m, left: string, sep: string, right: string) => {
      const marker = sep === '&' ? '\u0002' : '\u0001';
      return `${left} ${marker} ${right}`;
    });
  }

  // Normalize fraction words into explicit numeric percentages before clause extraction.
  const sortedWords = Object.keys(FRACTION_WORD_WEIGHTS).sort((a, b) => b.length - a.length);
  for (const word of sortedWords) {
    const pct = Number(FRACTION_WORD_WEIGHTS[word].toFixed(4));
    const re = new RegExp(`\\b${word.replace(/\s+/g, ' ')}\\b`, 'gi');
    normalizedText = normalizedText.replace(re, `${pct}%`);
  }

  // Convert numeric fractions like "1/4", "3/8", or "0/4" into percentages (keep 0% so validation rejects non-positive weights).
  normalizedText = normalizedText.replace(/\b(\d{1,3}) ?\/ ?(\d{1,3})\b/g, (_m, nStr, dStr) => {
    const num = Number(nStr);
    const den = Number(dStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || num < 0) return _m;
    return `${Number(((num / den) * 100).toFixed(4))}%`;
  });

  // Split explicit clause delimiters, then segment space-separated leading-weight vs trailing-weight clauses.
  const preSplitChunks = normalizedText
    .replace(/[;+\n&]+/g, ',')
    .replace(/\band\b/gi, ',')
    .split(',')
    .map((chunk) => chunk.replace(/\s+/g, ' ').trim())
    .filter((chunk) => chunk.length > 0);

  const rawParts: string[] = [];
  for (const chunk of preSplitChunks) {
    if (/^-?\d+(?:\.\d+)? ?%/.test(chunk)) {
      // Leading-weight clause style: split before each subsequent numeric percentage token.
      const leadSegmented = chunk.replace(
        /(?<=\S) (?=-?\d+(?:\.\d+)? ?%(?: ?[:=-])? ?[A-Za-z\u00C0-\u024F])/g,
        ', ',
      );
      for (const sub of leadSegmented.split(',')) {
        const s = sub.trim();
        if (s) rawParts.push(s);
      }
    } else if (chunk.includes('%')) {
      // Trailing-weight clause style: split after each '%' followed by the next population label.
      const trailSegmented = chunk.replace(/(?<=%) (?=[A-Za-z\u00C0-\u024F])/g, ', ');
      for (const sub of trailSegmented.split(',')) {
        const s = sub.trim();
        if (s) rawParts.push(s);
      }
    } else {
      rawParts.push(chunk);
    }
  }

  const restoreCompounds = (text: string): string =>
    text.replace(/\u0001/g, 'and').replace(/\u0002/g, '&');

  const items: AncestryMixInputItem[] = [];
  for (const part of rawParts) {
    if (items.length >= MAX_ANCESTRY_CLAUSES) break;
    const collapsed = part.replace(/\s+/g, ' ').trim();
    if (!collapsed) continue;

    // Pattern A: leading weight ("25% Irish", "25%Irish", "25%: Irish", "12.5 % Rheinland-Pfalz", "-25% Polish")
    const leadMatch = /^(-?\d+(?:\.\d+)?)(?: ?% ?[:=-]? ?| ?[:=-] ?| )(.+)$/.exec(collapsed);
    if (leadMatch) {
      const weight = Number(leadMatch[1]);
      const query = restoreCompounds(leadMatch[2].replace(/^[-:=\s]+|[-:=\s]+$/g, '').trim());
      if (query) {
        items.push({ query, weight });
        continue;
      }
    }

    // Pattern B: trailing weight ("Irish 25%", "Ashkenazi Jewish: 75%", "Irish -25%") via O(n) scan
    const trailMatch = extractTrailingWeight(collapsed);
    if (trailMatch) {
      const query = restoreCompounds(trailMatch.query);
      if (query) {
        items.push({ query, weight: trailMatch.weight });
        continue;
      }
    }

    // Pattern C: unweighted population name (equal share placeholder weight = 1)
    items.push({ query: restoreCompounds(collapsed), weight: 1 });
  }

  return items;
}

export function resolveAncestryQuery(
  rawQuery: string,
  populations: readonly ModernPopulation[],
  explicitPopulationId?: string,
): {
  matched: boolean;
  matchTier: AncestryMixMatch['matchTier'];
  confidence: number;
  population: ModernPopulation | null;
  resolutionNote: string | null;
  suggestions: readonly AncestryMixSuggestion[];
} {
  const trimmed = rawQuery.trim();
  const queryClean = cleanQueryKey(trimmed);
  const queryTokens = tokenize(trimmed);

  const explicitId = explicitPopulationId?.trim();
  if (explicitId) {
    const byExplicit = populations.find((p) => p.id === explicitId);
    if (byExplicit) {
      return {
        matched: true,
        matchTier: 'id',
        confidence: 1,
        population: byExplicit,
        resolutionNote: null,
        suggestions: [],
      };
    }
    return {
      matched: false,
      matchTier: 'unresolved',
      confidence: 0,
      population: null,
      resolutionNote: null,
      suggestions: queryClean ? buildSuggestions(queryClean, queryTokens, populations, 3) : [],
    };
  }

  if (!queryClean) {
    return {
      matched: false,
      matchTier: 'unresolved',
      confidence: 0,
      population: null,
      resolutionNote: null,
      suggestions: [],
    };
  }

  const nonDirQuery = queryTokens.filter((t) => !DIRECTIONAL_MODIFIERS.has(t));
  if (nonDirQuery.length === 0) {
    return {
      matched: false,
      matchTier: 'unresolved',
      confidence: 0,
      population: null,
      resolutionNote: null,
      suggestions: [],
    };
  }

  // Tier 1: Exact ID, rawKey, or display match
  const exactPop = populations.find(
    (p) =>
      p.id.toLowerCase() === trimmed.toLowerCase() ||
      cleanQueryKey(p.display) === queryClean ||
      cleanQueryKey(p.rawKey.replace(/_\(n=\d+\)$/i, '')) === queryClean,
  );
  if (exactPop) {
    return {
      matched: true,
      matchTier: 'exact',
      confidence: 1,
      population: exactPop,
      resolutionNote: null,
      suggestions: [],
    };
  }

  // Tier 2: Curated regional, historical & native-dialect alias rules
  const aliasRule = ANCESTRY_ALIAS_RULES[queryClean];
  if (aliasRule) {
    // Check explicit patterns first (lets specialized cohorts win when loaded)
    if (aliasRule.patterns) {
      for (const re of aliasRule.patterns) {
        const hit = populations.find((p) => re.test(p.rawKey) || re.test(p.display));
        if (hit) {
          return {
            matched: true,
            matchTier: 'alias',
            confidence: 0.96,
            population: hit,
            resolutionNote: aliasRule.note ?? null,
            suggestions: buildSuggestions(queryClean, queryTokens, populations, 3),
          };
        }
      }
    }
    if (aliasRule.ids) {
      for (const id of aliasRule.ids) {
        const hit = populations.find((p) => p.id === id);
        if (hit) {
          return {
            matched: true,
            matchTier: 'alias',
            confidence: 0.94,
            population: hit,
            resolutionNote: aliasRule.note ?? null,
            suggestions: buildSuggestions(queryClean, queryTokens, populations, 3),
          };
        }
      }
    }
  }

  // Reject overly broad continental or national umbrella terms in Tier 3/4 auto-matching.
  if (GENERIC_UMBRELLA_QUERIES.has(queryClean)) {
    return {
      matched: false,
      matchTier: 'unresolved',
      confidence: 0,
      population: null,
      resolutionNote: null,
      suggestions: [],
    };
  }

  // Tier 3 & 4: Token-overlap & bigram fuzzy resolution across active corpus
  const suggestions = buildSuggestions(queryClean, queryTokens, populations, 3);
  if (suggestions.length > 0) {
    const top = suggestions[0];
    const pop = populations.find((p) => p.id === top.populationId) ?? null;
    if (pop && top.score >= 0.72) {
      const hasDir = queryTokens.some((t) => DIRECTIONAL_MODIFIERS.has(t));
      return {
        matched: true,
        matchTier: 'token',
        confidence: top.score,
        population: pop,
        resolutionNote: hasDir
          ? `Matched ${pop.display} (closest reference for "${trimmed}").`
          : null,
        suggestions,
      };
    }
    if (pop && top.score >= 0.56) {
      return {
        matched: true,
        matchTier: 'fuzzy',
        confidence: top.score,
        population: pop,
        resolutionNote: `Fuzzy-matched "${trimmed}" to ${pop.display}.`,
        suggestions,
      };
    }
  }

  return {
    matched: false,
    matchTier: 'unresolved',
    confidence: suggestions[0]?.score ?? 0,
    population: null,
    resolutionNote: null,
    suggestions,
  };
}

function buildEstimateLabel(matches: readonly AncestryMixMatch[]): string {
  const parts = matches
    .filter((m) => m.matched && m.population !== null)
    .slice(0, 4)
    .map((m) => {
      const pct = Math.round(m.normalizedWeight * 100);
      const slug = (m.population?.display ?? m.rawQuery)
        .replace(/[^A-Za-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 20);
      return `${pct}pct_${slug}`;
    });
  return parts.length > 0 ? `Estimated_${parts.join('_')}` : 'Estimated_Ancestry';
}

export function estimateG25FromAncestryItems(
  items: readonly AncestryMixInputItem[],
  populations: readonly ModernPopulation[],
  customLabel?: string,
): AncestryMixEstimateResult {
  const warnings: string[] = [];
  if (items.length === 0) {
    return {
      ok: false,
      label: customLabel?.trim() || 'Estimated_Ancestry',
      coords: null,
      formattedG25Line: null,
      rawWeightSum: 0,
      matchedWeightSum: 0,
      normalized: false,
      matches: [],
      unresolved: [],
      warnings: ['Enter at least one ancestry component (for example: "25% Irish 75% Ashkenazi Jewish").'],
    };
  }

  const bounded = items.slice(0, MAX_ANCESTRY_CLAUSES);
  if (items.length > MAX_ANCESTRY_CLAUSES) {
    warnings.push(`Input truncated to the first ${MAX_ANCESTRY_CLAUSES} ancestry components.`);
  }

  let rawWeightSum = 0;
  let matchedWeightSum = 0;
  const preliminary: Array<{
    item: AncestryMixInputItem;
    resolved: ReturnType<typeof resolveAncestryQuery>;
    error: string | null;
  }> = [];

  for (const item of bounded) {
    const validWeight = Number.isFinite(item.weight) && item.weight > 0;
    if (validWeight) rawWeightSum += item.weight;
    const resolved = resolveAncestryQuery(item.query, populations, item.populationId);
    let error: string | null = null;
    if (!validWeight) {
      error = `Weight for "${item.query}" must be a positive number.`;
    } else if (!resolved.matched || !resolved.population) {
      error = `Could not match "${item.query}" in the active reference corpus.`;
    } else {
      matchedWeightSum += item.weight;
    }
    preliminary.push({ item, resolved, error });
  }

  const normalized = matchedWeightSum > 0 && Math.abs(matchedWeightSum - 100) > 0.01;
  if (normalized) {
    warnings.push(
      `Matched weights sum to ${Number(matchedWeightSum.toFixed(2))}% and were rescaled proportionally to 100%.`,
    );
  }

  const matches: AncestryMixMatch[] = preliminary.map(({ item, resolved, error }) => {
    const isUsable = error === null && resolved.matched && resolved.population !== null;
    const normalizedWeight = isUsable && matchedWeightSum > 0 ? item.weight / matchedWeightSum : 0;
    return {
      rawQuery: item.query,
      rawWeight: item.weight,
      normalizedWeight,
      matched: isUsable,
      matchTier: isUsable ? resolved.matchTier : 'unresolved',
      confidence: resolved.confidence,
      population: isUsable ? resolved.population : null,
      resolutionNote: resolved.resolutionNote,
      suggestions: resolved.suggestions,
      error,
    };
  });

  const unresolved = matches.filter((m) => !m.matched);
  const usable = matches.filter((m) => m.matched && m.population !== null);

  if (usable.length === 0 || matchedWeightSum <= 0) {
    return {
      ok: false,
      label: customLabel?.trim() || 'Estimated_Ancestry',
      coords: null,
      formattedG25Line: null,
      rawWeightSum: Number(rawWeightSum.toFixed(4)),
      matchedWeightSum: 0,
      normalized: false,
      matches,
      unresolved,
      warnings: [
        ...warnings,
        'No ancestry components could be resolved against the active corpus.',
      ],
    };
  }

  const acc = new Array<number>(25).fill(0);
  for (const m of usable) {
    const vec = m.population!.coords;
    for (let d = 0; d < 25; d += 1) {
      acc[d] += m.normalizedWeight * vec[d];
    }
  }
  const coords = acc as unknown as G25Vector;
  const label = (customLabel?.trim() || buildEstimateLabel(matches)).replace(/[,\r\n]+/g, '_');
  const formattedG25Line = formatG25Line(label, coords, 6);

  if (unresolved.length > 0) {
    warnings.push(
      `${unresolved.length} component${unresolved.length === 1 ? '' : 's'} could not be matched and ${unresolved.length === 1 ? 'was' : 'were'} excluded from the weighted average.`,
    );
  }

  return {
    ok: true,
    label,
    coords,
    formattedG25Line,
    rawWeightSum: Number(rawWeightSum.toFixed(4)),
    matchedWeightSum: Number(matchedWeightSum.toFixed(4)),
    normalized,
    matches,
    unresolved,
    warnings,
  };
}

export function estimateG25FromAncestryText(
  rawText: string,
  populations: readonly ModernPopulation[],
  customLabel?: string,
): AncestryMixEstimateResult {
  const items = parseAncestryMixText(rawText);
  return estimateG25FromAncestryItems(items, populations, customLabel);
}
