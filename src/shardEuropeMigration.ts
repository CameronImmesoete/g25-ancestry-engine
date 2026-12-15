import type {
  AncientCohort,
  MapEpoch,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { decodeAncientShardTsv } from './shardDecode.js';

/**
 * Europe epoch sub-shard for "migration" (compact TSV + Int16 Base64).
 * Generated deterministically by scripts/build-aadr-v17-corpus.mjs (v1.10.0).
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "europe";
export const SHARD_EPOCH: MapEpoch = "migration";

const T_PREFIX: readonly string[] = ["Austria_Avar","England_Saxon","England_EarlyMedieval_Saxon","Croatia_Zadar_Velim_EarlyMedieval","England_Saxon_Kent","Germany_BavariaLower_Altheim_EarlyMedieval_Alh","Hungary_Hegyko_Langobard_Hegyko","Hungary_Szeleste_Langobard_Szeleste","Germany_Saxony-Anhalt_Brucken_MigrationPeriod","Hungary_Avar","Serbia_Bulevar_Evrope_40_EarlyMedieval","Hungary_LateAvar","Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval","England_Cambridgeshire_Edix_Hill_EarlyAngloSaxon","Estonia_EarlyMedieval_EarlyViking","England_EarlyMedieval","Germany_Bavaria_LowerFranconia_Momlingen_EarlyMedieval","Hungary_Gyor_SzechenyiTer_LateRoman_Gy-Szt","Italy_Collegno_Langobards_EarlyMedieval_COL","Germany_Saxony-Anhalt_Deersheim_MigrationPeriod","Belgium_EarlyMedieval","Poland_Lublin_Hrubieszow_LIA_WielbarkMaslomeczGroup","Russia_Rostov_Hillfort_Necropolis_RomanPeriod","Germany_Saxony-Anhalt_Obermollern_MigrationPeriod","Hungary_MiddleAvar","Hungary_DanubeTisza_MLSarmatian","Romania_Platonesti_EarlyMedieval","Spain_LateAntiquity_Christian","Hungary_EarlyAvar","Italy_SouthTyrol_EMA","Bulgaria_AquaeCalidae_Haemimontus_Gothic_LateAntique","England_Cambridgeshire_Melbourn_Water_Lane_AngloSaxon","Hungary_Lombards","Serbia_Backo_Petrovo_Selo_Cik_River_EarlyMedieval","England_Cambridgeshire_Gamlingay_AngloSaxon","Italy_Lazio_LateAntiquity_Roman","Croatia_Roman_LateAntiquity","Hungary_Gyirmot_Langobard_Gyirmot","Hungary_Hacs_EMA_Hacs","Spain_LateAntiquity","Germany_BavariaLower_Straubing-Azlburg_LateRoman_STRAZ_I","Germany_BavariaUpper_Weilheim_EarlyMedieval","Germany_Saxony-Anhalt_Rathewitz_MigrationPeriod","Hungary_Transtisza_LSarmatian","Germany_AltInden_EarlyMedieval","Croatia_Karlovac_BubisCave_Roman","Croatia_Sarengrad-Klopare_EarlyMedieval","Germany_Drantum_Medieval_Saxon","Serbia_ImperialRoman","Hungary_Balatonszemes_EMA_Bal","Hungary_DanubeTisza_LSarmatian_Hun","Hungary_Fonyod_EMA","Russia_Temernik_Hillfort_Necropolis_RomanPeriod","Serbia_Branicevo_Viminacium_LateRoman","Spain_Merida_Necropolis_Blanes_Roman_Early_Migration_Period","Spain_Zaragoza_Epila_Las_Lomas_del_Molino_Visigothic_Period","Croatia_LateAntiquity","Hungary_Madaras_MigrationPeriod_Sarmatian_CGG_2","Serbia_Roman_LateAntiquity","Ukraine_Classical","Bulgaria_AulKhanOmurtag_MoesiaSecunda_Gothic_LateAntique","Croatia_EarlyMedieval_Avar","Croatia_LateAntiquity_ImperialRoman_Roman","England_Cambridgeshire_Roman","Germany_Anderten_Medieval_Saxon","Germany_Hesse_Darmstadt_Eltville_EarlyMedieval","Hungary_EarlyMiddleAvar","Hungary_Menfocsanak_Langobard_Menfocsanak","Poland_Lublin_Grodek_MigrationPeriod","Portugal_LateAntiquity_ImperialRoman_Roman","Romania_Istria_Capul_Viilor_EarlyMedieval","Spain_Guadalajara_Cubillejo_de_la_Sierra_Visigothic_Period","Austria_ViennaBasin_Modling_Avar","Hungary_Kony_Langobard_Kony","Hungary_Transtisza_EHun","Russia_Gorodische-2_MigrationPeriod","Russia_Novoslavka-2_MigrationPeriod","Austria_Avar_SiteMean","Croatia_Dalmatia_LateAntiquity_Roman","England_Anglian","Germany_Straubing_EarlyMedieval","Hungary_EHun","Hungary_Gyor_SzechenyiTer_LateRoman","Hungary_MiddleLateAvar","Italy_Abruzzo_Amiternum_Santa_Maria_in_Civitate_Early_Medieval_ASM","Italy_Basilicata_LateAntiquity_Roman","Italy_Piedmont_North_EarlyMedieval_Lombards-2","Poland_Lublin_Grodek_EarlyMedieval","Russia_Tanais_MigrationPeriod","Slovakia_MigrationPeriod","Croatia_VenetiaHistria_LateAntiquity_Roman","Denmark_Viking","England_Roman","France_Camp_du_Chateau_LateAntiquity_CGG_2","France_GrandEst_LateAntiquity_ImperialRoman_Roman","Germany_AltenerdingKlettham_EarlyMedieval","Germany_Hesse_Darmstadt_Wolfersheim_EarlyMedieval","Germany_Mecklenburg-Vorpommern_IA","Hungary_DanubeTisza_LSarmatian","Hungary_Transtisza_Hun","Lithuania_MigrationPeriod","Netherlands_Friesland_Medieval_Saxon","Netherlands_ValkenburgMarktveld_Roman_CGG_2","Russia_Samara_Khazar","Serbia_LateAntiquity_ImperialRoman","Spain_Tarragona_La_Canonja_Villa_Romana_dels_Castellets_Roman_Period","Sweden_Viking","Croatia_ImperialRoman","Czechia_Holubice_MigrationPeriod_Lombards_CGG_2","Czechia_Pohansko_EarlyMedieval","Denmark_Regnemark_LateRoman_CGG_2","Denmark_Skovgarde_LateRoman_CGG_2","Germany_BavariaLower_Ergoldsbach_EarlyMedieval","Germany_Hassleben","Germany_Hiddestorf_EarlyMedieval_Saxon","Hungary_Hun","Italy_Pesaro_LateAntiquity","Italy_Piedmont_North_EarlyMedieval_Lombards-1","Italy_Piedmont_North_EarlyMedieval_Lombards-3","Netherlands_Oosterbeintum_IA_Frisian_CGG_2","Norway_IA","Norway_Viking","Russia_Boyasky_IA_Mazunino_CGG_2","Russia_Komintern-2_MigrationPeriod","Russia_Sidel'kino-2_RomanPeriod","Slovenia_VenetiaHistria_LateAntiquity_ImperialRoman","Spain_Girona_Pla_de_l'Horta_Roman_Period","Sweden_AlbacksbackenMaglarp_Roman_CGG_2","Belgium_EarlyMedieval_Merovingian","Bulgaria_AquaeCalidae_Haemimontus_LateAntique","Bulgaria_AulKanOmurtag_LAntiquity_Goth","Bulgaria_AulKhanOmurtag_MoesiaSecunda_BurialAreaC5","Croatia_LateAntiquity_ImperialRoman","Denmark_Bulbjerg_Roman_CGG_2","Denmark_SOEL_964_Engbjerg_LateRoman_CGG_2","France_GrandEst_LateAntiquity_Roman","Germany_BavariaLower_Straubing-Azlburg_LateRoman_STRAZ_II","Germany_Niederstotzingen_EarlyMedieval","Hungary_HajdunanasFurjhalomdulo2M340A_Hunnic","Hungary_Sarmatian","Italy_Sicily_ImperialRoman_Sicilia","Netherlands_EarlyMedieval_Saxon","Netherlands_Hogebeintum_IA_Frisian_CGG_2","Norway_JoaNamsosM_IA_LateGermanic_CGG_2","Norway_VikKlepp_IA_LateGermanic_CGG_2","Poland_IA_Wielbark","Portugal_LateRoman","Russia_Roman_RyazanOka","Russia_Temernik_Hillfort_RomanPeriod","Serbia_MigrationPeriod_Gepids","Spain_EarlyMedieval","Spain_Girona_Pla_de_l'Horta_Late_Antiquity","Spain_Merida_Necropolis_Blanes_Roman_Period","Spain_Tarragona_Cambrils_Els_Masos_Early_Medieval","Spain_Tarragona_Reus_Antigons_Roman_Period","Spain_Tarragona_Vilardida_Visigothic_Period","Belgium_Merovingian","Croatia_EarlyMedieval","Croatia_EarlyMedieval_EarlySlav","Denmark_BogebjerggardRostofte_Roman_CGG_2","Denmark_Broskov_LateRoman_CGG_2","Denmark_EarlyViking","Denmark_Egebjerg_LateRoman_CGG_2","Denmark_Hemmeshoj_Roman_CGG_2","Denmark_HyldebjergVaarst_IA_CGG_2","Denmark_Lundbjerggard_Roman_CGG_2","Denmark_NaestvedMark_LateRoman_CGG_2","Denmark_Objergaard_Roman_CGG_2","Denmark_VindingeVestIII_Roman_CGG_2","Finland_Levanluhta","Germany_Altheim_EarlyMedieval","Germany_BarbingIrlmauth_EarlyMedieval","Germany_BavariaLower_Altheim_EarlyMedieval_SiteMean","Greece_Peloponnese_Korinthia_Tenea_Roman_Ten_Pel_Rom","Hungary_DanubeTisza_Sarmatian","Hungary_Gyirmot_Langobard_Gyirmot_36","Hungary_Kunpeszer-Felsopeszeri_Ut_Homokbanya_EarlyAvar_Elite","Hungary_PusztataskonyLedenceI_Hunnic-2","Hungary_TiszagyendaLakhatom_Hunnic-1","Hungary_Transdanubia_Hun","Italy_Sardinia_ImperialRoman_Roman","Norway_Fore1_Roman_CGG_2","Norway_NordRollnes_IA_CGG_2","Poland_LesserPoland_Zarska_MigrationPeriod","Portugal_Centro_Roman_ID","Russia_Bashkortostan_Roman_Mazunino","Russia_Dubrovsky_IA_Mazunino_CGG_2","Russia_Tatarstan_Roman_Mazunino","Russia_Udmurtia_Roman_Mazunino","Scotland_Viking","Serbia_Bulevar_Evrope_40_EarlyMedieval_SiteMean","Serbia_LateAntiquity_ImperialRoman_Roman","Slovenia_VenetiaHistria_ImperialRoman","Spain_Camino_de_las_Yeseras_MigrationPeriod_Visigoth_CGG_2","Spain_Carolingian","Spain_Girona_Pla_de_l'Horta_Visigothic_Period","Spain_LateAntiquity_ImperialRoman","Spain_Visigoth_South_Guadalajara_Gualda"];
const T_COUNTRY: readonly string[] = ["Austria","Bulgaria","Croatia","Czechia","Denmark","England","France","Germany","Greece","Hungary","Italy","Netherlands","Portugal","Romania","Scotland","Serbia","Slovakia","Slovenia","Spain","Switzerland","Turkey","Ukraine","Albania","Belgium","Crimea","United Kingdom","Estonia","Finland","Ireland","Lithuania","Montenegro","Norway","Poland","Russia","Sweden"];
const T_ANC_PARENT: readonly string[] = ["Italic & Roman","Germanic","Gallic & Gallo-Roman","Hellenic","Slavic","Avar & Steppe","Iberian","Celtic","Steppe & Sarmatian-Alan","Insular Celtic","Baltic","Finnic"];
const T_ANC_SUB: readonly string[] = ["Balkan Roman","West Germanic (Elbe)","Italic Roman","Daco-Roman & Paleo-Balkan","Byzantine Anatolian","Alpine Roman","East Germanic","North Germanic","West Germanic (North Sea)","Southern Gallo-Romance (Narbonensis / Aquitania)","Northern Gallic & Gallo-Roman","West Germanic (Weser-Rhine)","Late Antique Greek","Early Slavic","Avar Steppe","Iberian","Insular Celtic (Brittonic)","Steppe & Sarmatian-Alan","Brythonic (Britain & Wales)","Baltic Iron Age","Finnic / Uralic IA","Gaelic & Pictish (Scotland & Ireland)"];
const T_DATE: readonly string[] = ["~300 to 750 CE","~850 CE","~700 CE","~750 CE","~250 CE","~800 CE","~350 CE","~400 CE","~650 CE","~500 CE","~450 CE","~550 CE","~600 CE","~300 CE"];
const T_CIT: readonly string[] = ["wang2025","mallick2024aadr","amorim2018","lazaridis2022","olalde2023","gretzinger2022","cassidy2025","brunel2020","osullivan2018","veeramah2018","schutz2025","antonio2019","marcus2020","posth2021","rocarada2025","morez2023","olalde2019","antonio2024","aadr_sasso2024","beneker2025","stamov2026","akbari2026","mccoll2026","gretzinger2025","aadr_zagorc2024","aadr_freilich2021","allentoft2015","patterson2022","schulz2025","margaryan2020","hui2024","aadr_schiffels2016","aadr_martiniano2016","aadr_sikora2019","lamnidis2018","alves2024","blocher2026","psonis2026","aadr_gerber2024_2","aadr_study2024","aadr_gyuris2025","vyas2023","aadr_study2022","maroti2022","tian2026","aadr_study2025_3","aadr_ravasini2024","aadr_fernandes2020","ringbauer2025","monnereau2024","damgaard2018","stolarek2023","golubinski2026","aadr_sharko2024","aadr_peltola2023","krzewinska2018","aadr_dulias2022","carrion2026","aadr_study2024_2","rodriguezvarela2023","aadr_saag2025","jarve2019"];
const T_PRESET: readonly string[] = ["migration_period_europe"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"T":1},{"E-V13":1},{"R1b-Other":1},{"J2a":1},{"R1b-U106":1},{"I2a2a-M223":1},{"R1b-Z2103":1},{"C2-M217":1},{"O2-M122":1},{"J2b-L283":1},{"R1a-M458":1},{"I1-M253":1},{"I2a-L621":1},{"R1b-U152":1},{"G2a":1},{"D1a-M174":0.0303,"E-Other":0.0606,"E-V13":0.1516,"G2a":0.1515,"I2a-L621":0.0606,"I2a2a-M223":0.0606,"J1":0.1212,"J2a":0.0909,"R1a-M458":0.1515,"R1b-Other":0.0303,"R1b-U152":0.0303,"R2-M479":0.0303,"T":0.0303},{"E-V13":0.8,"J2a":0.2},{"G2a":0.125,"I2a-L621":0.125,"J1":0.125,"R1a-M458":0.25,"R1a-Z280":0.125,"R1b-Other":0.125,"R1b-U106":0.125},{"E-V13":0.0769,"G2a":0.0769,"I1-M253":0.1538,"I2a-L621":0.0769,"L-M20":0.0769,"N1c-Tat":0.2308,"Other":0.0769,"R1b-Other":0.2309},{"Q":1},{"R1a-Z93":1},{"I1-M253":0.2,"J2b-L283":0.6,"R1a-Z280":0.2},{"N1c-Tat":1},{"R1a-Z280":1},{"R1a-Z284":1},{"R1b-DF27":1},{"R1b-L21":1},{"I2a2a-M223":0.1,"R1b-Other":0.1,"R1b-U106":0.8},{"I2a1a-M26":1},{"E-Other":1},{"C1-F3393":1},{"I1-M253":0.2,"I2a2a-M223":0.2,"J1":0.2,"R1a-Z93":0.2,"R1b-L21":0.2},{"J1":0.5,"R1a-M458":0.5},{"J1":1},{"E-V13":0.6667,"N1c-Tat":0.3333},{"D1a-M174":1},{"Other":1},{"L-M20":1}];

const ANC_VECTORS_B64 = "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";

const ANC_TSV = `Austria_Early_Medieval_Avar_Period_(Carpathian_Basin_Profile)_(n=7)	0	0	0	0	7	47600	14500	0	2	0		x
Austria_Early_Medieval_Avar_Period_(Central_Euro_Profile)_(n=26)	1	1	0	0	26	47627	14575	0	2	0		x
Austria_Early_Medieval_Avar_Period_(Central_Med_Profile)_(n=37)	0	2	0	0	37	47673	14534	0	2	0		x
Austria_Early_Medieval_Avar_Period_(Northwest_Euro_Profile)_(n=4)	1	1	0	0	4	47675	14473	0	2	0		x
Austria_Early_Medieval_Avar_Period_(Paleo-Balkan_Profile)_(n=5)	0	0	0	0	5	47634	14427	0	2	0		x
Austria_Early_Medieval_Avar_Period_(West_Med/North_Adriatic_Profile)_(n=1)	0	2	0	0		47573	14425	0	2	0		x_mig_austria_early_medieval_avar_period_west_med_
Austria_Early_Medieval_Avar_Period_(Western_Euro_Profile)_(n=1)	1	1	0	0		47527	14466	0	2	0		x
Austria_Late_Antiquity_Klosterneuburg_(Paleo-Balkan_Profile)_(n=1)	0	0	0	0		47685	14353	1	2	0		x_mig_austria_late_antiquity_klosterneuburg_paleo_
Austria_Late_Antiquity-Early_Medieval_Lombard_Moedling_Leinerinnen_(Central_Euro_Profile)_(n=1)	1	1	0	0		47556	14336	2	2	0		x
Bulgaria_Late_Antiquity_(n=1)	0	3	1	0		42894	25436	3	2	0		x
Croatia_Early_Medieval_(Byzantine)_Gardun_(Central_Med_Profile)_(n=1)	0	2	2	0		45073	15525	4	2	0		x
Croatia_Early_Medieval_(Byzantine)_Novo_Selo-Bunje_(East_Med_Profile)_(n=1)	0	4	2	0		45027	15566	4	2	0		x
Croatia_Early_Medieval_(Byzantine)_Trogir_(Central_Med_Profile)_(n=4)	0	2	2	0	4	45025	15627	4	2	0		x
Croatia_Early_Medieval_(Byzantine)_Trogir_(East_Med_Profile)_(n=1)	0	4	2	0		45066	15673	4	2	0		x
Croatia_Early_Medieval_(Byzantine)_Trogir_(South_Slavic_Profile)_(n=1)	0	3	2	0		45181	15696	4	2	0		x
Croatia_Early_Medieval_Avar_Period_Late_Nustar_(Central_Euro_Slavic_Profile)_(n=1)	0	5	2	0		45225	15611	4	2			x
Croatia_Early_Medieval_Avar_Period_Late_Nustar_(Central_Med_Profile)_(n=5)	0	2	2	0	5	45196	15519	4	2	0		x_mig_croatia_early_medieval_avar_period_late_2
Croatia_Early_Medieval_Avar_Period_Late_Nustar_(South_Slavic_Profile)_(n=3)	0	3	2	0	3	45111	15475	4	2	0		x_mig_croatia_early_medieval_avar_period_late_3
Croatia_Early_Medieval_Avar_Period_Middle/Late_Jagodnjak_(Central_Euro_Slavic_Profile)_(n=1)	0	5	2	0		45019	15504	4	2			x
Croatia_Early_Medieval_Avar_Period_Middle/Late_Jagodnjak_(East_Med-Anatolian_Profile)_(n=1)	0	4	2	0		44975	15589	4	2			x_mig_croatia_early_medieval_avar_period_midd_2
Croatia_Early_Medieval_Avar_Period_Middle/Late_Jagodnjak_(South_Slavic_Profile)_(n=1)	0	3	2	0		45004	15681	4	2	0		x_mig_croatia_early_medieval_avar_period_midd_3
Croatia_Late_Antiquity_Beli_Manastir-Popova-zemlja_(Paleo-Balkan_Profile)_(n=1)	0	3	2	0		45225	15419	4	2	0		x_mig_croatia_late_antiquity_beli_manastir_popova_
Croatia_Late_Antiquity_Bubi's_Cave_(East_Med_Profile)_(n=1)	0	4	2	0		45061	15384	4	2	0		x_mig_croatia_late_antiquity_bubi_s_cave_east_med_
Croatia_Late_Antiquity_Hvar_Radosevic_(BA-IA_Southern_Balkan_Profile)_(n=2)	0	3	2	0	2	44919	15475	4	2	0		x_mig_croatia_late_antiquity_hvar_radosevic_ba_ia_
Croatia_Late_Antiquity_Hvar_Radosevic_(Central_Med_Profile)_(n=4)	0	2	2	0	4	44884	15639	4	2	0		x
Croatia_Late_Antiquity_Hvar_Radosevic_(East_Med-Anatolian_Profile)_(n=1)	0	4	2	0		44975	15781	4	2			x
Croatia_Late_Antiquity_Hvar_Radosevic_(Levantine_Profile)_(n=1)	0	4	2	0		45139	15816	4	2			x
Croatia_Late_Antiquity_Hvar_Radosevic_(Paleo-Balkan_Profile)_(n=1)	0	3	2	0		45281	15725	4	2	0		x_mig_croatia_late_antiquity_hvar_radosevic_paleo_
Croatia_Late_Antiquity_Scitarjevo_(North_Adriatic_Profile)_(n=1)	0	2	2	0		44910	15711	4	2	0		x
Croatia_Late_Antiquity_Sisak_(Central_Med_Profile)_(n=1)	0	2	2	0		45044	15813	4	2	0		x
Croatia_Late_Antiquity_Sisak_(East_Med_Profile)_(n=1)	0	4	2	0		45211	15790	4	2	0		x
Croatia_Late_Antiquity_Sisak_(East_Med/Western_Jewish_Profile)_(n=1)	0	4	2	0		45313	15656	4	2	0		x
Croatia_Late_Antiquity_Sisak_(North_Adriatic_Profile)_(n=1)	0	2	2	0		45240	15431	4	2	0		x_mig_croatia_late_antiquity_sisak_north_adriatic_
Croatia_Late_Antiquity_Sisak_(Paleo-Balkan_Profile)_(n=3)	0	3	2	0	3	45079	15381	4	2	0		x
Croatia_Late_Antiquity_Sisak_(South_Slavic_Profile)_(n=2)	0	3	2	0	2	44931	15460	4	2	0		x
Croatia_Late_Antiquity-Early_Medieval_Gardun_(Central_Med_Profile)_(n=4)	0	2	2	0	4	44881	15621	4	2	0		x
Croatia_Late_Antiquity-Early_Medieval_Mirine-Fulfinum_(Central_Med_Profile)_(n=2)	0	2	2	0	2	44960	15769	4	2	0		x
Croatia_Late_Antiquity-Early_Medieval_Mirine-Fulfinum_(East_Med_Profile)_(n=1)	0	4	2	0		45121	15819	4	2	0		x_mig_croatia_late_antiquity_early_medieval_m_2
Croatia_Late_Antiquity-Early_Medieval_Scitarjevo_(Northern_Euro_Profile)_(n=1)	1	6	2	0		45269	15740	4	2	0		x
Croatia_Late_Antiquity-Early_Medieval_Trogir_(East_Med_Profile)_(n=2)	0	4	2	0	2	45319	15579	4	2	0		x
Croatia_Late_Antiquity-Early_Medieval_Velic_(East_Med_Profile)_(n=1)	0	4	2	0		45174	15393	4	2	0		x_mig_croatia_late_antiquity_early_medieval_velic_
Czechia_Late_Antiquity_Libiva_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	3	0		49745	15497	1	2	0		x
Czechia_Late_Antiquity-Early_Medieval_Libiva_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	3	0		49786	15543	1	2	0		x
Czechia_Late_Antiquity-Early_Medieval_Libiva_(Central_Euro_Profile)_(n=1)	1	1	3	0		49901	15566	1	2	0		x_mig_czechia_late_antiquity_early_medieval_l_2
Czechia_Late_Antiquity-Early_Medieval_Libiva_(Germanic_Profile)_(n=1)	1	1	3	0		49945	15481	1	2	0		x_mig_czechia_late_antiquity_early_medieval_l_3
Czechia_Late_Antiquity-Early_Medieval_Libiva_(Paleo-Balkan_Profile)_(n=1)	0	0	3	0		49916	15389	1	2	0		x_mig_czechia_late_antiquity_early_medieval_l_4
Czechia_Late_Antiquity-Early_Medieval_Lombard_Luzice_(Northwest_Euro_Profile)_(n=1)	1	1	3	0		49831	15345	2	2	0		x
Czechia_Late_Antiquity-Early_Medieval_Lombard_Luzice_(Western_Euro_Profile)_(n=1)	1	1	3	0		49739	15374	2	2	0		x_mig_czechia_late_antiquity_early_medieval_l_5
Denmark_Early_Medieval_Zealand_(n=3)	1	7	4	0	3	55460	11780	1	2	0		x
England_Early_Medieval_Anglo-Saxon_Barrington_(Brittonic_Profile)_(n=1)	1	8	5	0		52473	-1466	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Dover_Buckland_(n=2)	1	8	5	0	2	52475	-1527	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Eastry_Updown_(n=4)	1	8	5	0	4	52434	-1573	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Edix_Hill_(n=2)	1	8	5	0	2	52373	-1575	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Ely_(n=3)	1	8	5	0	3	52327	-1534	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Hinxton_(n=3)	1	8	5	0	3	52325	-1473	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Lakenheath_(n=2)	1	8	5	0	2	52366	-1427	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Linton_(n=1)	1	8	5	0		52481	-1404	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Oakington_(n=1)	1	8	5	0		52525	-1489	5	2	0		x
England_Early_Medieval_Anglo-Saxon_Wolverton_(n=4)	1	8	5	0	4	52496	-1581	5	2	0		x
England_Late_Antiquity-Early_Medieval_Anglo-Saxon_Ely_(n=3)	1	8	5	0	3	52188	-1537	5	2	0		x_mig_england_late_antiquity_early_medieval_anglo_
England_Late_Antiquity-Early_Medieval_Anglo-Saxon_Hatherdene_Close_(n=2)	1	8	5	0	2	52224	-1376	5	2	0		x_mig_england_late_antiquity_early_medieval_a_2
England_Late_Antiquity-Early_Medieval_Anglo-Saxon_West_Heslerton_(n=26)	1	8	5	0	26	52363	-1288	5	2	0		x_mig_england_late_antiquity_early_medieval_a_3
England_Late_Antiquity-Early_Medieval_Slonk_Hill_(Mixed_Northern_Euro_Profile)_(n=1)	1	8	5	0		52524	-1324	5	2	0		x_mig_england_late_antiquity_early_medieval_slonk_
England_Late_Antiquity-Early_Medieval_Winterbourne_Kingston_(n=3)	1	8	5	0	3	52616	-1539	6	2	0		x
France_Early_Medieval_Merovingian_Camp_du_Chateau_(West_Med_Profile)_(n=2)	2	9	6	0	2	46800	2500	7	2	0		x
France_Early_Medieval_Merovingian_Camp_du_Chateau_(Western_Euro_Profile)_(n=1)	2	10	6	0		46827	2575	7	2	0		x_mig_france_early_medieval_merovingian_camp__2
France_Early_Medieval_Merovingian_Chemere_(Western_Euro_Profile)_(n=2)	2	9	6	0	2	46873	2534	7	2	0		x
France_Early_Medieval_Merovingian_Vix_(West_Med_Profile)_(n=1)	2	9	6	0		46875	2473	7	2	0		x
France_Late_Antiquity_Sarrebourg_(Crimean_Greek_Profile)_(n=1)	1	11	6	0		46727	2466	7	2			x
France_Late_Antiquity_Sarrebourg_(Gallic_Profile)_(n=1)	2	10	6	0		46725	2527	7	2	0		x
France_Late_Antiquity_Sarrebourg_(Northwest_Euro_Profile)_(n=1)	2	10	6	0		46766	2573	7	2	0		x
France_Late_Antiquity_Vendeuil-Caply_(Northwest_Euro_Profile)_(n=1)	2	10	6	0		46881	2596	7	2	0		x
France_Late_Antiquity-Early_Medieval_Metz_(Alpine_Profile)_(n=1)	2	10	6	0		46925	2511	7	2	0		x
France_Late_Antiquity-Early_Medieval_Metz_(Gallic_Profile)_(n=2)	2	10	6	0	2	46896	2419	7	2	0		x
France_Late_Antiquity-Early_Medieval_Saint-Lupien_(Vasconic_Profile)_(n=1)	2	9	6	0		46811	2375	7	2	0		x
France_Late_Antiquity-Early_Medieval_Saint-Lupien_(Western_Euro_Profile)_(n=1)	2	9	6	0		46719	2404	7	2	0		x_mig_france_late_antiquity_early_medieval_sa_2
Germany_Early_Medieval_Alemannic_Niederstotzingen_(North_Adriatic_Profile)_(n=2)	0	2	7	0	2	48540	10230	8	2	0		x
Germany_Early_Medieval_Merovingian_Lauchheim_(Central_Med_Profile)_(n=1)	0	2	7	0		51273	10434	1	2	0		x
Germany_Early_Medieval_Merovingian_Lauchheim_(Paleo-Balkan_Profile)_(n=1)	0	0	7	0		51275	10373	1	2	0		x_mig_germany_early_medieval_merovingian_lauc_2
Germany_Early_Medieval_Straubing-Bajuwarenstrasse_(Mixed_Northern-Southern_Euro_Profile)_(n=1)	1	1	7	0		48880	12570	9	2			x
Germany_Early_Medieval_Thuringian_Brucken_(Northwest_Euro_Profile)_(n=1)	1	1	7	0		51234	10327	1	2	0		x
Germany_Late_Antiquity_Deersheim_(n=1)	1	1	7	0		51189	10525	1	2	0		x
Germany_Late_Antiquity_Freiham-Nord_Roman_Soldier_(n=1)	1	1	7	0		51347	10485	1	2	0		x
Germany_Late_Antiquity-Early_Medieval_Alt-Inden_(East_Med_Profile)_(n=1)	0	4	7	0		50840	6350	1	2	0		x
Germany_Late_Antiquity-Early_Medieval_Alt-Inden_(Mixed_Northern-Southern_Euro_Profile)_(n=2)	1	1	7	0	2	50867	6425	1	2	0		x_mig_germany_late_antiquity_early_medieval_a_2
Germany_Late_Antiquity-Early_Medieval_Alt-Inden_(North_Adriatic_Profile)_(n=1)	0	2	7	0		50913	6384	1	2	0		x_mig_germany_late_antiquity_early_medieval_a_3
Germany_Late_Antiquity-Early_Medieval_Alt-Inden_(West_Med_Profile)_(n=1)	0	2	7	0		50915	6323	1	2	0		x_mig_germany_late_antiquity_early_medieval_a_4
Germany_Late_Antiquity-Early_Medieval_Hassleben_(Central_Euro_Slavic_Profile)_(n=1)	0	5	7	0		51364	10356	1	2			x
Germany_Late_Antiquity-Early_Medieval_Hassleben_(West_Med_Profile)_(n=1)	0	2	7	0		51285	10253	1	2	0		x_mig_germany_late_antiquity_early_medieval_h_2
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(Alpine_Profile)_(n=1)	0	5	7	0		51156	10236	1	2	0		x
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(Central_Euro_Profile)_(n=2)	1	1	7	0	2	51053	10315	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_2
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(Central_Med_Profile)_(n=2)	0	2	7	0	2	51036	10444	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_3
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(East_Med_Profile)_(n=1)	0	4	7	0		51115	10547	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_4
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(North_Adriatic_Profile)_(n=1)	0	2	7	0		51244	10564	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_5
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(Paleo-Balkan_Profile)_(n=5)	0	0	7	0	5	51412	10437	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_6
Germany_Late_Antiquity-Early_Medieval_Thuringian_Brucken_(West_Med_Profile)_(n=1)	0	2	7	0		51376	10276	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_7
Germany_Late_Antiquity-Early_Medieval_Thuringian_Deersheim_(North_Adriatic+North_African_Profile)_(n=1)	0	2	7	0		51237	10188	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_8
Germany_Late_Antiquity-Early_Medieval_Thuringian_Deersheim_(South_Balkan_Profile)_(n=2)	0	0	7	0	2	51076	10224	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_9
Germany_Late_Antiquity-Early_Medieval_Thuringian_Obermollern_(Alpine_Profile)_(n=1)	0	5	7	0		50988	10363	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_10
Germany_Late_Antiquity-Early_Medieval_Thuringian_Obermollern_(Central_Euro_Profile)_(n=3)	1	1	7	0	3	51024	10524	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_11
Germany_Late_Antiquity-Early_Medieval_Thuringian_Rathewitz_(Central_Euro_Profile)_(n=1)	1	1	7	0		51163	10612	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_12
Germany_Late_Antiquity-Early_Medieval_Thuringian_Rathewitz_(Central_Med_Profile)_(n=1)	0	2	7	0		51324	10576	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_13
Germany_Late_Antiquity-Early_Medieval_Thuringian_Rathewitz_(North_Adriatic_Profile)_(n=4)	0	2	7	0	4	51416	10361	1	2	0		x_mig_germany_late_antiquity_early_medieval_t_14
Greece_Archaic-Late_Antiquity_Arta_Ambracia_(n=1)	3	12	8	0		38973	22434	3	2	0		x
Greece_Late_Antiquity_Attica_Vranas_Marathon_(n=1)	3	12	8	0		38000	23700	3	2	0		x
Hungary_Early_Medieval_Avar_Period_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		47160	19500	0	2	0		x
Hungary_Early_Medieval_Avar_Period_(Central_Med_Profile)_(n=9)	0	2	9	0	9	47187	19575	0	2	0		x
Hungary_Early_Medieval_Avar_Period_(Paleo-Balkan_Profile)_(n=1)	0	0	9	0		47233	19534	0	2	0		x
Hungary_Early_Medieval_Avar_Period_(South_Balkan_Profile)_(n=2)	0	0	9	0	2	47235	19473	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(Alpine_Profile)_(n=1)	0	5	9	0		47194	19427	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(BA-IA_Southern_Balkan_Profile)_(n=5)	0	0	9	0	5	47133	19425	0	2	0		x_mig_hungary_early_medieval_avar_period_early_ba_
Hungary_Early_Medieval_Avar_Period_Early_(Balto-Slavic_Profile)_(n=3)	4	13	9	0	3	47087	19466	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(Central_Euro_Profile)_(n=3)	1	6	9	0	3	47085	19527	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(Central_Euro_Slavic_Profile)_(n=2)	0	5	9	0	2	47126	19573	0	2			x_mig_hungary_early_medieval_avar_period_earl_2
Hungary_Early_Medieval_Avar_Period_Early_(Central_Med_Profile)_(n=3)	0	2	9	0	3	47241	19596	0	2	0		x_mig_hungary_early_medieval_avar_period_earl_3
Hungary_Early_Medieval_Avar_Period_Early_(Northern_Euro_Profile)_(n=1)	1	6	9	0		47285	19511	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(Paleo-Balkan_Profile)_(n=4)	0	0	9	0	4	47256	19419	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(South_Balkan_Profile)_(n=2)	0	0	9	0	2	47171	19375	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early_(South_Slavic_Profile)_(n=1)	0	3	9	0		47079	19404	0	2	0		x_mig_hungary_early_medieval_avar_period_earl_4
Hungary_Early_Medieval_Avar_Period_Early/Middle_(Balto-Slavic_Profile)_(n=1)	4	13	9	0		47035	19489	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Early/Middle_(Central_Med_Profile)_(n=4)	0	2	9	0	4	47064	19581	0	2	0		x_mig_hungary_early_medieval_avar_period_earl_5
Hungary_Early_Medieval_Avar_Period_Early/Middle_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47149	19625	0	2	0		x_mig_hungary_early_medieval_avar_period_earl_6
Hungary_Early_Medieval_Avar_Period_Early/Middle_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	47307	19585	0	2	0		x_mig_hungary_early_medieval_avar_period_earl_7
Hungary_Early_Medieval_Avar_Period_Late_(Avar_Profile)_(n=3)	5	14	9	0	3	47324	19456	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Late_(Central_Euro_Profile)_(n=3)	1	6	9	0	3	47245	19353	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Late_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47116	19336	0	2	0		x_mig_hungary_early_medieval_avar_period_late_2
Hungary_Early_Medieval_Avar_Period_Late_(Central_Med_Profile)_(n=15)	0	2	9	0	15	47013	19415	0	2	0		x_mig_hungary_early_medieval_avar_period_late_3
Hungary_Early_Medieval_Avar_Period_Late_(East_Med_Profile)_(n=2)	0	4	9	0	2	46996	19544	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Late_(North_Adriatic_Profile)_(n=5)	0	2	9	0	5	47075	19647	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Late_(South_Balkan_Profile)_(n=7)	0	0	9	0	7	47204	19664	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Late_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	47372	19537	0	2	0		x_mig_hungary_early_medieval_avar_period_late_4
Hungary_Early_Medieval_Avar_Period_Late_(Western_Euro_Profile)_(n=1)	1	6	9	0		47336	19376	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(Alpine_Profile)_(n=7)	0	5	9	0	7	47197	19288	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(Avar_Profile)_(n=2)	5	14	9	0	2	47036	19324	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		46948	19463	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(Central_Euro_Profile)_(n=1)	1	6	9	0		46984	19624	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(Central_Med_Profile)_(n=7)	0	2	9	0	7	47123	19712	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_2
Hungary_Early_Medieval_Avar_Period_Middle_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47284	19676	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(Paleo-Balkan_Profile)_(n=1)	0	0	9	0		47376	19461	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(South_Balkan_Profile)_(n=1)	0	0	9	0		47285	19319	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle_(South_Slavic_Profile)_(n=3)	0	3	9	0	3	47121	19284	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_3
Hungary_Early_Medieval_Avar_Period_Middle/Late_(Avar_Profile)_(n=9)	5	14	9	0	9	46979	19375	0	2	0		x
Hungary_Early_Medieval_Avar_Period_Middle/Late_(Balto-Slavic_Profile)_(n=1)	4	13	9	0		46944	19539	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_4
Hungary_Early_Medieval_Avar_Period_Middle/Late_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47035	19681	0	2			x_mig_hungary_early_medieval_avar_period_midd_5
Hungary_Early_Medieval_Avar_Period_Middle/Late_(East_Med_Profile)_(n=1)	0	4	9	0		47199	19716	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_6
Hungary_Early_Medieval_Avar_Period_Middle/Late_(South_Balkan_Profile)_(n=1)	0	0	9	0		47341	19625	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_7
Hungary_Early_Medieval_Avar_Period_Middle/Late_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	47350	19389	0	2	0		x_mig_hungary_early_medieval_avar_period_midd_8
Hungary_Early_Medieval_Lombard_Period_(Alpine_Profile)_(n=2)	0	5	9	0	2	47216	19287	2	2	0		x
Hungary_Early_Medieval_Lombard_Period_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		47049	19310	2	2	0		x_mig_hungary_early_medieval_lombard_period_ba_ia_
Hungary_Early_Medieval_Lombard_Period_(Central_Euro_Profile)_(n=5)	1	6	9	0	5	46947	19444	2	2	0		x
Hungary_Early_Medieval_Lombard_Period_(Central_Med_Profile)_(n=12)	0	2	9	0	12	46970	19611	2	2	0		x_mig_hungary_early_medieval_lombard_period_c_2
Hungary_Early_Medieval_Lombard_Period_(East_Med_Profile)_(n=4)	0	4	9	0	4	47104	19713	2	2	0		x
Hungary_Early_Medieval_Lombard_Period_(North_Adriatic_Profile)_(n=10)	0	2	9	0	10	47271	19690	2	2	0		x_mig_hungary_early_medieval_lombard_period_north_
Hungary_Early_Medieval_Lombard_Period_(Paleo-Balkan_Profile)_(n=7)	0	0	9	0	7	47373	19556	2	2	0		x_mig_hungary_early_medieval_lombard_period_paleo_
Hungary_Early_Medieval_Lombard_Period_(South_Balkan_Profile)_(n=1)	0	0	9	0		47300	19331	2	2	0		x_mig_hungary_early_medieval_lombard_period_south_
Hungary_Early_Medieval_Lombard_Period_(Western_Euro_Profile)_(n=3)	1	6	9	0	3	47139	19281	2	2	0		x
Hungary_Early_Medieval_Lombard-Avar_Period_(Central_Med_Profile)_(n=1)	0	2	9	0		46991	19360	2	2	0		x
Hungary_Early_Medieval_Lombard-Avar_Period_(Northwest_Euro_Profile)_(n=2)	1	6	9	0	2	46941	19521	2	2	0		x
Hungary_Early_Medieval_Lombard-Avar_Period_(Paleo-Balkan_Profile)_(n=1)	0	0	9	0		47020	19669	2	2	0		x
Hungary_Early_Medieval_Ostrogoth-Avar_Period_(Central_Med_Profile)_(n=2)	0	2	9	0	2	47181	19719	0	2	0		x
Hungary_Early_Medieval_Ostrogoth-Avar_Period_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47329	19640	0	2	0		x_mig_hungary_early_medieval_ostrogoth_avar_p_2
Hungary_Early_Medieval_Ostrogoth-Avar_Period_(Northwest_Euro_Profile)_(n=11)	1	6	9	0	11	47379	19479	0	2	0		x_mig_hungary_early_medieval_ostrogoth_avar_p_3
Hungary_Early_Medieval_Ostrogoth-Avar_Period_(Paleo-Balkan_Profile)_(n=1)	0	0	9	0		47234	19293	0	2	0		x_mig_hungary_early_medieval_ostrogoth_avar_p_4
Hungary_Early_Medieval_Ostrogoth-Avar_Period_(Western_Euro_Profile)_(n=1)	1	6	9	0		47066	19301	0	2	0		x_mig_hungary_early_medieval_ostrogoth_avar_p_5
Hungary_Late_Antiquity_Hun_(BA-IA_Southern_Balkan_Profile)_(n=3)	0	0	9	0	3	46953	19426	1	2	0		x
Hungary_Late_Antiquity_Hun_(Central_Euro_Profile)_(n=5)	1	6	9	0	5	46961	19594	1	2	0		x
Hungary_Late_Antiquity_Hun_(East_Med_Profile)_(n=1)	0	4	9	0		47086	19707	1	2	0		x
Hungary_Late_Antiquity_Hun_(Hun_Elite_Profile)_(n=2)	5	14	9	0	2	47254	19699	1	2	0		x
Hungary_Late_Antiquity_Hun_(Mixed_Northern_Euro_Profile)_(n=1)	1	6	9	0		47367	19574	1	2	0		x
Hungary_Late_Antiquity_Hun_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47359	19406	1	2	0		x
Hungary_Late_Antiquity_Hun_(North_Balkan/Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47158	19280	1	2			x
Hungary_Late_Antiquity_Hun_(North_Balkan/South_Slavic_Profile)_(n=1)	0	3	9	0		47003	19346	1	2	0		x
Hungary_Late_Antiquity_Hun_(Northwest_Euro_Profile)_(n=3)	1	6	9	0	3	46940	19502	1	2	0		x
Hungary_Late_Antiquity_Hun_(Paleo-Balkan_Profile)_(n=1)	0	0	9	0		47006	19657	1	2	0		x
Hungary_Late_Antiquity_Hun_Elite_(n=1)	5	14	9	0		47162	19720	1	2	0		x
Hungary_Late_Antiquity_Hun-Early_Medieval_Gepid_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		47317	19654	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(BA-IA_Southern_Balkan_Profile)_(n=3)	0	0	9	0	3	47380	19498	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(Central_Euro_Profile)_(n=1)	1	6	9	0		47314	19343	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(Central_Med_Profile)_(n=1)	0	2	9	0		47083	19294	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(East_Med_Profile)_(n=1)	0	4	9	0		46960	19409	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(North_Adriatic_Profile)_(n=1)	0	2	9	0		46954	19577	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(Paleo-Balkan_Profile)_(n=2)	0	0	9	0	2	47069	19700	1	2	0		x
Hungary_Late_Antiquity_Ostrogoth_(Western_Euro_Profile)_(n=1)	1	6	9	0		47237	19706	1	2	0		x
Hungary_Late_Antiquity_Roman_(BA-IA-Southern_Balkan_Profile)_(n=4)	0	0	9	0	4	47360	19591	1	2	0		x_mig_hungary_late_antiquity_roman_ba_ia_southern_
Hungary_Late_Antiquity_Roman_(Balto-Slavic_Profile)_(n=1)	4	13	9	0		47366	19423	1	2	0		x
Hungary_Late_Antiquity_Roman_(Central_Euro_Profile)_(n=4)	1	6	9	0	4	47251	19300	1	2	0		x
Hungary_Late_Antiquity_Roman_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47017	19333	1	2			x
Hungary_Late_Antiquity_Roman_(Central_Med_Profile)_(n=5)	0	2	9	0	5	46941	19483	1	2	0		x
Hungary_Late_Antiquity_Roman_(East_Med_Profile)_(n=5)	0	4	9	0	5	46993	19643	1	2	0		x
Hungary_Late_Antiquity_Roman_(Hither-BA-IA-Southern_Balkan_Profile)_(n=1)	0	0	9	0		47143	19719	1	2	0		x
Hungary_Late_Antiquity_Roman_(Hun_Elite_Profile)_(n=1)	5	14	9	0		47303	19667	1	2	0		x
Hungary_Late_Antiquity_Roman_(North_Adriatic_Profile)_(n=2)	0	2	9	0	2	47379	19517	1	2	0		x_mig_hungary_late_antiquity_roman_north_adriatic_
Hungary_Late_Antiquity_Roman_(Northwest_Euro_Profile)_(n=2)	1	6	9	0	2	47327	19357	1	2	0		x_mig_hungary_late_antiquity_roman_northwest_euro_
Hungary_Late_Antiquity_Roman_(South_Balkan_Profile)_(n=1)	0	0	9	0		47177	19281	1	2	0		x
Hungary_Late_Antiquity_Roman_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	46968	19392	1	2	0		x
Hungary_Late_Antiquity_Roman_(West_Med_Profile)_(n=2)	0	2	9	0	2	46948	19559	1	2	0		x
Hungary_Late_Antiquity_Roman_(Western_Euro_Profile)_(n=1)	1	6	9	0		47052	19692	1	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Alpine_Profile)_(n=2)	0	5	9	0	2	47219	19712	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Carpathian_Basin_Profile)_(n=2)	0	0	9	0	2	47352	19608	10	2	0		x_mig_hungary_late_antiquity_sarmatian_carpathian_
Hungary_Late_Antiquity_Sarmatian_(Central_Euro_Profile)_(n=6)	1	6	9	0	6	47372	19441	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47268	19308	10	2			x_mig_hungary_late_antiquity_sarmatian_centra_2
Hungary_Late_Antiquity_Sarmatian_(Central_Med_Profile)_(n=1)	0	2	9	0		47101	19288	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Northern_Euro_Profile)_(n=2)	1	6	9	0	2	46943	19464	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Paleo-Balkan_Profile)_(n=3)	0	0	9	0	3	46981	19628	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(South_Balkan_Profile)_(n=7)	0	0	9	0	7	47124	19717	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(South_Slavic_Profile)_(n=7)	0	3	9	0	7	47288	19679	10	2	0		x
Hungary_Late_Antiquity_Sarmatian_(Western_Euro_Profile)_(n=1)	1	6	9	0		47377	19536	10	2	0		x
Hungary_Late_Antiquity_Sarmatian-Medieval_Avar_Period_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	47339	19372	0	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Alpine_Profile)_(n=1)	0	5	9	0		47196	19283	10	2	0		x_mig_hungary_late_antiquity_sarmatian_hun_alpine_
Hungary_Late_Antiquity_Sarmatian/Hun_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		47032	19321	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Balto-Slavic_Profile)_(n=1)	4	13	9	0		46944	19541	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Central_Euro_Profile)_(n=9)	1	6	9	0	9	47036	19682	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47201	19716	10	2			x_mig_hungary_late_antiquity_sarmatian_hun_ce_2
Hungary_Late_Antiquity_Sarmatian/Hun_(Central_Med_Profile)_(n=3)	0	2	9	0	3	47342	19624	10	2	0		x_mig_hungary_late_antiquity_sarmatian_hun_ce_3
Hungary_Late_Antiquity_Sarmatian/Hun_(Hither-BA-IA-Southern_Balkan_Profile)_(n=1)	0	0	9	0		47376	19459	10	2	0		x_mig_hungary_late_antiquity_sarmatian_hun_hither_
Hungary_Late_Antiquity_Sarmatian/Hun_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47284	19318	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Northwest_Euro_Profile)_(n=3)	1	6	9	0	3	47119	19284	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Paleo-Balkan_Profile)_(n=4)	0	0	9	0	4	46978	19376	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(South_Balkan_Profile)_(n=2)	0	0	9	0	2	46971	19613	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(South_Slavic_Profile)_(n=2)	0	3	9	0	2	47106	19713	10	2	0		x
Hungary_Late_Antiquity_Sarmatian/Hun_(Western_Euro_Profile)_(n=1)	1	6	9	0		47273	19689	10	2	0		x
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Alpine_Profile)_(n=5)	0	5	9	0	5	47373	19554	0	2	0		x
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(BA-IA-Southern_Balkan_Profile)_(n=2)	0	0	9	0	2	47349	19387	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_2
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Central_Euro_Profile)_(n=5)	1	6	9	0	5	47214	19287	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_3
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		47047	19311	0	2			x_mig_hungary_late_antiquity_early_medieval_a_4
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Central_Med_Profile)_(n=7)	0	2	9	0	7	46947	19446	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_5
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(East_Med_Profile)_(n=5)	0	4	9	0	5	47021	19671	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_6
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(North_Adriatic_Profile)_(n=4)	0	2	9	0	4	47182	19719	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_7
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Paleo-Balkan_Profile)_(n=9)	0	0	9	0	9	47331	19639	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_8
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(West_Med_Profile)_(n=1)	0	2	9	0		47379	19478	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_9
Hungary_Late_Antiquity-Early_Medieval_Avar_Period_(Western_Euro_Profile)_(n=12)	1	6	9	0	12	47299	19329	0	2	0		x_mig_hungary_late_antiquity_early_medieval_a_10
Hungary_Late_Antiquity-Early_Medieval_Gepid_Period_(BA-IA_Southern_Balkan_Profile)_(n=1)	0	0	9	0		47138	19281	1	2	0		x_mig_hungary_late_antiquity_early_medieval_gepid_
Hungary_Late_Antiquity-Early_Medieval_Gepid_Period_(Central_Euro_Profile)_(n=1)	1	6	9	0		46989	19361	1	2	0		x_mig_hungary_late_antiquity_early_medieval_g_2
Hungary_Late_Antiquity-Early_Medieval_Gepid_Period_(Central_Euro_Slavic_Profile)_(n=1)	0	5	9	0		46941	19522	1	2			x_mig_hungary_late_antiquity_early_medieval_g_3
Hungary_Late_Antiquity-Early_Medieval_Gepid_Period_(Central_Med_Profile)_(n=1)	0	2	9	0		47088	19708	1	2	0		x_mig_hungary_late_antiquity_early_medieval_g_4
Hungary_Late_Antiquity-Early_Medieval_Hun-Gepid_Period_(Hun_Elite_Profile)_(n=1)	5	14	9	0		47256	19698	1	2	0		x
Hungary_Late_Antiquity-Early_Medieval_Ostrogoth_Period_(Central_Med_Profile)_(n=1)	0	2	9	0		47368	19572	1	2	0		x
Hungary_Late_Antiquity-Early_Medieval_Ostrogoth_Period_(Hun_Elite_Profile)_(n=1)	5	14	9	0		47358	19404	1	2	0		x_mig_hungary_late_antiquity_early_medieval_o_2
Hungary_Late_Antiquity-Early_Medieval_Ostrogoth_Period_(North_Adriatic_Profile)_(n=1)	0	2	9	0		47232	19292	1	2	0		x_mig_hungary_late_antiquity_early_medieval_o_3
Italy_Lazio_Late_Antiquity_Rome_(Alpine_Profile)_(n=1)	0	5	10	0		41804	12581	11	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(Central_Italian_Profile)_(n=1)	0	2	10	0		41889	12625	11	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(East_Med-Anatolian_Profile)_(n=2)	0	4	10	0	2	42047	12585	11	2			x
Italy_Lazio_Late_Antiquity_Rome_(North_Adriatic_Profile)_(n=1)	0	2	10	0		42064	12456	11	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(Northern_Euro_Profile)_(n=1)	1	1	10	0		41985	12353	11	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(Sardinian_Profile)_(n=1)	0	2	10	0		41856	12336	12	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(West_Med_Profile)_(n=3)	0	2	10	0	3	41753	12415	11	2	0		x
Italy_Lazio_Late_Antiquity_Rome_(Western_Euro_Profile)_(n=1)	1	1	10	0		41736	12544	11	2	0		x
Italy_Lazio_Late_Antiquity_San_Ercolano_(East_Med_Profile)_(n=5)	0	4	10	0	5	41815	12647	11	2	0		x
Italy_Lazio_Late_Antiquity_Tarquinia_(East_Med_Profile)_(n=1)	0	4	10	0		42331	11856	13	2	0		x
Italy_Lazio_Late_Antiquity-Early_Medieval_Civitella_d'Agliano_(Central_Italian_Profile)_(n=3)	0	2	10	0	3	41944	12664	11	2	0		x
Italy_Lazio_Late_Antiquity-Early_Medieval_Civitella_d'Agliano_(East_Med_Profile)_(n=2)	0	4	10	0	2	42112	12537	11	2	0		x_mig_italy_lazio_late_antiquity_early_mediev_2
Italy_Marche_Early_Medieval_(Byzantine)_Pesaro_(Anatolian_BA_Profile)_(n=1)	0	4	10	0		43500	13200	1	2			x
Italy_Marche_Early_Medieval_(Byzantine)_Pesaro_(Central_Med_Profile)_(n=2)	0	2	10	0	2	43527	13275	1	2	0		x_mig_italy_marche_early_medieval_byzantine_p_2
Italy_Marche_Early_Medieval_(Byzantine)_Pesaro_(East_Med_Profile)_(n=2)	0	4	10	0	2	43573	13234	1	2	0		x_mig_italy_marche_early_medieval_byzantine_p_3
Italy_Marche_Early_Medieval_(Byzantine)_Ripabianca_di_Monterado_(East_Med_Profile)_(n=1)	0	4	10	0		43575	13173	1	2	0		x
Italy_Piedmont_Early_Medieval_Lombard_Period_Collegno_(Alpine_Profile)_(n=4)	0	5	10	0	4	45100	7700	2	2	0		x
Italy_Piedmont_Early_Medieval_Lombard_Period_Collegno_(Central_Med_Profile)_(n=5)	0	2	10	0	5	45127	7775	2	2	0		x_mig_italy_piedmont_early_medieval_lombard_p_2
Italy_Piedmont_Early_Medieval_Lombard_Period_Collegno_(East_Med_Profile)_(n=8)	0	4	10	0	8	45173	7734	2	2	0		x_mig_italy_piedmont_early_medieval_lombard_p_3
Italy_Piedmont_Early_Medieval_Lombard_Period_Collegno_(North_Adriatic_Profile)_(n=3)	0	2	10	0	3	45175	7673	2	2	0		x_mig_italy_piedmont_early_medieval_lombard_p_4
Italy_Piedmont_Early_Medieval_Lombard_Period_Collegno_(Western_Euro_Profile)_(n=4)	1	1	10	0	4	45134	7627	2	2	0		x_mig_italy_piedmont_early_medieval_lombard_p_5
Italy_Piedmont_Early_Medieval_Ostrogoth-Merovingian_Bardonecchia_(West_Med/North_Adriatic_Profile)_(n=8)	0	2	10	0	8	45073	7625	1	2	0		x
Italy_Sardinia_Late_Antiquity_Sant'Imbenia_(n=2)	0	2	10	0	2	40247	9185	12	2	0		x
Italy_Sicily_Early_Medieval_(Byzantine)_Marsala_(Syrio-Mesopotamian_Profile)_(n=1)	0	4	10	0		37696	14019	1	2			x
Italy_Sicily_Late_Antiquity_Marsala_(East_Med+North_African_Profile)_(n=1)	0	4	10	0		37388	14063	1	2	0		x
Italy_Tuscany_Late_Antiquity_Chiusi_(Central_Italian_Profile)_(n=1)	0	2	10	0		43304	11281	13	2	0		x_mig_italy_tuscany_late_antiquity_chiusi_central_
Italy_Tuscany_Late_Antiquity_Marsiliana_d'Albegna_(East_Med-Anatolian_Profile)_(n=1)	0	4	10	0		43389	11325	1	2			x
Italy_Tuscany_Late_Antiquity-Early_Medieval_Chiusi_(East_Med_Profile)_(n=1)	0	4	10	0		43547	11285	13	2	0		x_mig_italy_tuscany_late_antiquity_early_medieval_
Netherlands_Early_Medieval_Frisian_Midlum_(n=1)	1	8	11	0		52300	5500	5	2	0		x
Netherlands_Late_Antiquity_Frisian_Hogebeintum_(n=1)	1	8	11	0		52373	5534	5	2	0		x
Portugal_Early_Medieval_Visigoth_Castro_de_Avelas_(n=1)	1	6	12	0		39634	-8173	14	2	0		x
Portugal_Early_Medieval_Visigoth-Kingdom_of_Asturias_Castro_de_Avelas_(n=1)	1	6	12	0		43300	-5800	14	2	0		x_mig_portugal_early_medieval_visigoth_kingdom_of_
Portugal_Late_Antiquity_Conimbriga_(n=2)	6	15	12	0	2	39566	-8027	14	2	0		x
Portugal_Late_Antiquity_Idanha-a-Velha_(n=1)	6	15	12	0		39681	-8004	14	2	0		x
Portugal_Late_Antiquity_Miroico_(n=1)	6	15	12	0		39725	-8089	14	2	0		x
Portugal_Late_Antiquity-Early_Medieval_Visigoth_Idanha-a-Velha_(n=1)	1	6	12	0		39696	-8181	14	2	0		x
Romania_Late_Antiquity_Hun_(Hun_Elite_Profile)_(n=1)	5	14	13	0		46064	24856	1	2	0		x
Romania_Late_Antiquity_Hun-Early_Medieval_Trestiana_(Central_Med_Profile)_(n=1)	0	2	13	0		45985	24753	1	2	0		x
Romania_Late_Antiquity_Sarmatian_Botosani_(South_Balkan_Profile)_(n=1)	0	3	13	0		45856	24736	1	2	0		x
Scotland_Early_Medieval_Pictish_(n=2)	7	16	14	0	2	56773	-4066	15	2			x
Scotland_Orkney_Early_Medieval_Pictish_(n=1)	7	16	14	0		59000	-3000	15	2			x
Serbia_Late_Antiquity_Svilos-Krusevlje_(Paleo-Balkan_Profile)_(n=2)	0	3	15	0	2	44281	20996	4	2	0		x
Serbia_Late_Antiquity-Early_Medieval_Hun-Avar_Kormadin_Period_(Hither-BA-IA_Southern_Balkan_Profile)_(n=1)	0	3	15	0		44325	20911	4	2	0		x
Serbia_Late_Antiquity-Early_Medieval_Ostrogoth-Gepid_Kormadin_(North_Adriatic_Profile)_(n=1)	0	2	15	0		44296	20819	4	2	0		x
Serbia_Late_Antiquity-Early_Medieval_Ostrogoth-Gepid_Kormadin_(Northern_Euro_Profile)_(n=1)	1	6	15	0		44211	20775	4	2	0		x_mig_serbia_late_antiquity_early_medieval_os_2
Slovakia_Early_Medieval_Avar_Period_(South_Slavic_Profile)_(n=1)	0	3	16	0		48700	19500	1	2	0		x
Slovakia_Late_Antiquity_Poprad_(Northern_Euro_Profile)_(n=1)	1	1	16	0		48825	19511	1	2	0		x
Slovakia_Late_Antiquity_Tes_Mlynany_(Central_Euro_Profile)_(n=1)	1	1	16	0		48796	19419	1	2	0		x_mig_slovakia_late_antiquity_tes_mlynany_central_
Slovakia_Late_Antiquity-Early_Medieval_Tes_Mlynany_(North_Adriatic_Profile)_(n=1)	0	2	16	0		48711	19375	1	2	0		x
Slovakia_Late_Antiquity-Early_Medieval_Tes_Mlynany_(Northern_Euro_Profile)_(n=1)	1	1	16	0		48619	19404	1	2	0		x_mig_slovakia_late_antiquity_early_medieval__2
Slovenia_Late_Antiquity_Emona_(Alpine_Profile)_(n=1)	0	5	17	0		46150	14800	1	2	0		x
Slovenia_Late_Antiquity_Emona_(Central_Med_Profile)_(n=2)	0	2	17	0	2	46177	14875	1	2	0		x
Slovenia_Late_Antiquity_Emona_(Central-East_Med_Profile)_(n=1)	0	4	17	0		46223	14834	1	2	0		x
Slovenia_Late_Antiquity_Emona_(East_Med_Profile)_(n=1)	0	4	17	0		46225	14773	1	2	0		x
Slovenia_Late_Antiquity_Emona_(North_Adriatic_Profile)_(n=1)	0	2	17	0		46184	14727	1	2	0		x
Slovenia_Late_Antiquity_Emona_(Northern_Euro_Profile)_(n=1)	1	6	17	0		46123	14725	1	2	0		x_mig_slovenia_late_antiquity_emona_northern_euro_
Spain_Andalusia_Late_Antiquity_(n=3)	6	15	18	0	3	37525	-4489	16	2	0		x
Spain_Castilla-La_Mancha_Early_Medieval_Visigoth_Monterrey_Estiviel_(n=1)	1	6	18	0		40325	-3673	16	2			x
Spain_Madrid_Early_Medieval_Visigoth_Estevillas_Virgen_de_la_Torre_(n=1)	1	6	18	0		40411	-3825	16	2	0		x
Spain_Madrid_Late_Antiquity-Early_Medieval_Visigoth_Estevillas_Virgen_de_la_Torre_(n=1)	1	6	18	0		40275	-3711	16	2			x
Spain_Valencia_Late_Antiquity_(n=1)	6	15	18	0		39473	-675	16	2	0		x
Switzerland_Late_Antiquity_Basel-Waisenhaus_(Northern_Euro_Profile)_(n=2)	1	1	19	0	2	46973	8234	1	2	0		x_mig_switzerland_late_antiquity_basel_waisenhaus_
Turkey_Anatolia_Early_Medieval_(Byzantine)_Barcin_(South_Balkan_Profile)_(n=1)	0	0	20	0		39127	34575	3	2	0		x
Turkey_Anatolia_Early_Medieval_(Byzantine)_Ilipinar_(Anatolian_BA_Profile)_(n=1)	0	4	20	0		39173	34534	3	2			x
Turkey_Anatolia_Early_Medieval_(Byzantine)_Ilipinar_(Balto-Slavic_Profile)_(n=1)	4	13	20	0		39175	34473	3	2	0		x_mig_turkey_anatolia_early_medieval_byzantin_2
Turkey_Anatolia_Early_Medieval_(Byzantine)_Nicaea_(Anatolian_BA_Profile)_(n=1)	3	12	20	0		39134	34427	3	2	0		x
Turkey_Anatolia_Early_Medieval_(Byzantine)_Samantas_(East_Med-Anatolian_Profile)_(n=3)	3	12	20	0	3	39073	34425	3	2	0		x
Turkey_Anatolia_Early_Medieval_(Byzantine)_Zeytinliada_(Balkan/Western_Anatolian_Greek_Profile)_(n=2)	0	4	20	0	2	39027	34466	3	2	0		x
Turkey_Anatolia_Early_Medieval_(Byzantine)_Zeytinliada_(East_Med_Profile)_(n=2)	0	4	20	0	2	39025	34527	3	2	0		x_mig_turkey_anatolia_early_medieval_byzantin_3
Turkey_Anatolia_Late_Antiquity_Bogazkoy_(Mesopotamian/Armenian_Highland_Profile)_(n=1)	0	4	20	0		39247	34585	3	2			x
Turkey_Anatolia_Late_Antiquity_Samsun_(East_Med-Anatolian_Profile)_(n=1)	0	4	20	0		41373	36334	3	2			x
Turkey_Anatolia_Late_Antiquity-Early_Medieval_(Byzantine)_Nicaea_(Balkan/Western_Anatolian_Greek_Profile)_(n=1)	3	12	20	0		39264	34456	3	2	0		x
Turkey_Anatolia_Late_Antiquity-Early_Medieval_(Byzantine)_Nicaea_(East_Med-Anatolian_Profile)_(n=3)	3	12	20	0	3	39185	34353	3	2	0		x_mig_turkey_anatolia_late_antiquity_early_me_2
Turkey_Anatolia_Late_Antiquity-Early_Medieval_(Byzantine)_Nicaea_(Southeast_Anatolian_Profile)_(n=1)	3	12	20	0		39056	34336	3	2	0		x_mig_turkey_anatolia_late_antiquity_early_me_3
Turkey_Anatolia_Late_Antiquity-Early_Medieval_(Byzantine)_Zeytinliada_(East_Med-Anatolian_Profile)_(n=1)	0	4	20	0		38953	34415	3	2			x_mig_turkey_anatolia_late_antiquity_early_me_4
Ukraine_Late_Antiquity_Chernyakhiv_Lehedzyne_(Central_Med_Profile)_(n=2)	0	2	21	0	2	48793	31326	1	2	0		x
Ukraine_Late_Antiquity_Chernyakhiv_Shyshaky_(Central_Euro_Profile)_(n=1)	1	1	21	0		48801	31494	1	2	0		x_mig_ukraine_late_antiquity_chernyakhiv_shyshaky_
Ukraine_Late_Antiquity_Chernyakhiv_Shyshaky_(Central_Med_Profile)_(n=1)	0	2	21	0		48926	31607	1	2	0		x_mig_ukraine_late_antiquity_chernyakhiv_shys_2
Ukraine_Late_Antiquity_Chernyakhiv_Shyshaky_(Paleo-Balkan_Profile)_(n=1)	0	0	21	0		49094	31599	1	2	0		x_mig_ukraine_late_antiquity_chernyakhiv_shys_3
Ukraine_Late_Antiquity_Chernyakhiv_Zolochiv_(Central_Med_Profile)_(n=1)	0	2	21	0		49207	31474	1	2	0		x_mig_ukraine_late_antiquity_chernyakhiv_zolochiv_
Albania_Kenete_Medieval_I14622	0	0	22	1		41330	19620	3	2	0	0
0~CSK003	1	1	0	2		48150	16470	0	2	0	1
0~CSK004	0	5	0	2		48150	16470	0	2	0	1
0~CSK006	1	1	0	2		48150	16470	0	2	0	2
0~CSK009	0	5	0	2		48150	16470	0	2	0	
0~CSK012	0	5	0	2		48150	16470	0	2	0	3
0~CSK013	0	5	0	2		48150	16470	0	2	0	3
0~CSK014	1	1	0	2		48150	16470	0	2	0	4
0~CSK015	0	5	0	2		48150	16470	0	2	0	
0~CSK018	0	5	0	2		48150	16470	0	2	0	
0~CSK019	1	1	0	2		48150	16470	0	2	0	1
0~CSK020	0	5	0	2		48150	16470	0	2	0	
0~CSK022	0	5	0	2		48150	16470	0	2	0	
0~CSK023	0	5	0	2		48150	16470	0	2	0	
0~CSK025	0	5	0	2		48150	16470	0	2	0	
0~CSK030	0	5	0	2		48150	16470	0	2	0	5
0~CSK032	0	5	0	2		48150	16470	0	2	0	1
0~CSK034	0	5	0	2		48150	16470	0	2	0	
0~CSK036	0	5	0	2		48150	16470	0	2	0	1
0~CSK037	0	5	0	2		48150	16470	0	2	0	
0~CSK040	4	13	0	2		48150	16470	0	2	0	
0~CSK041	0	5	0	2		48150	16470	0	2	0	1
0~CSK042	0	5	0	2		48150	16470	0	2	0	1
0~CSK044	0	5	0	2		48150	16470	0	2	0	1
0~CSK046	0	5	0	2		48150	16470	0	2	0	1
0~CSK047	0	5	0	2		48150	16470	0	2	0	1
0~CSK048	0	5	0	2		48150	16470	0	2	0	1
0~CSK051	0	5	0	2		48150	16470	0	2	0	
0~CSK053	0	5	0	2		48150	16470	0	2	0	1
0~CSK056	1	1	0	2		48150	16470	0	2	0	
0~CSK057	0	5	0	2		48150	16470	0	2	0	1
0~CSK058	0	5	0	2		48150	16470	0	2	0	1
0~CSK059	4	13	0	2		48150	16470	0	2	0	
0~CSK060	0	5	0	2		48150	16470	0	2	0	
0~CSK061	0	5	0	2		48150	16470	0	2	0	
0~CSK062	0	5	0	2		48150	16470	0	2	0	1
0~CSK063	0	5	0	2		48150	16470	0	2	0	
0~CSK067	0	5	0	2		48150	16470	0	2	0	1
0~CSK068	0	5	0	2		48150	16470	0	2	0	6
0~CSK073	1	1	0	2		48150	16470	0	2	0	
0~CSK074	0	5	0	2		48150	16470	0	2	0	
0~CSK076	0	5	0	2		48150	16470	0	2	0	
0~CSK079	0	5	0	2		48150	16470	0	2	0	1
0~CSK080	1	1	0	2		48150	16470	0	2	0	
0~CSK082	1	1	0	2		48150	16470	0	2	0	1
0~LEO010	5	14	0	3		47920	16220	0	2	0	
0~LEO011	5	14	0	3		47920	16220	0	2	0	
0~LEO012	5	14	0	3		47920	16220	0	2	0	
0~LEO014	5	14	0	3		47920	16220	0	2	0	
0~LEO030	5	14	0	3		47920	16220	0	2	0	
0~LEO033	5	14	0	3		47920	16220	0	2	0	
0~LEO034	5	14	0	3		47920	16220	0	2	0	7
0~LEO035	5	14	0	3		47920	16220	0	2	0	
0~LEO038	5	14	0	3		47920	16220	0	2	0	7
0~LEO039	5	14	0	3		47920	16220	0	2	0	7
0~LEO041	5	14	0	3		47920	16220	0	2	0	
0~LEO048	5	14	0	3		47920	16220	0	2	0	
0~LEO059	5	14	0	3		47920	16220	0	2	0	
0~LEO063	5	14	0	3		47920	16220	0	2	0	
0~LEO065	5	14	0	3		47920	16220	0	2	0	
0~LEO069	5	14	0	3		47920	16220	0	2	0	
0~LEO071	5	14	0	3		47920	16220	0	2	0	7
0~LEO077	1	1	0	3		47920	16220	0	2	0	
0~LEO078	1	1	0	3		47920	16220	0	2	0	
0~LEO079	0	5	0	3		47920	16220	0	2	0	
0~LEO089	5	14	0	3		47920	16220	0	2	0	7
0~LEO091	1	1	0	3		47920	16220	0	2	0	
0~LEO093	5	14	0	3		47920	16220	0	2	0	7
0~LEO094	5	14	0	3		47920	16220	0	2	0	7
0~LEO097	5	14	0	3		47920	16220	0	2	0	7
0~LEO099	5	14	0	3		47920	16220	0	2	0	7
0~LEO103	5	14	0	3		47920	16220	0	2	0	
0~LEO106	5	14	0	3		47920	16220	0	2	0	7
0~LEO107	5	14	0	3		47920	16220	0	2	0	
0~LEO108	5	14	0	3		47920	16220	0	2	0	7
0~LEO109	5	14	0	3		47920	16220	0	2	0	7
0~LEO111	5	14	0	3		47920	16220	0	2		7
0~LEO112	5	14	0	3		47920	16220	0	2	0	
0~LEO114	5	14	0	3		47920	16220	0	2	0	7
0~LEO120	5	14	0	3		47920	16220	0	2	0	8
0~LEO131	5	14	0	3		47920	16220	0	2	0	
0~LEO142	5	14	0	3		47920	16220	0	2	0	
0~LEO148	5	14	0	3		47920	16220	0	2	0	
0~LEO153	5	14	0	3		47920	16220	0	2	0	
0~MGS024	0	5	0	3		48080	16290	0	2	0	9
0~MGS026	0	5	0	3		48080	16290	0	2	0	
0~MGS028	0	5	0	3		48080	16290	0	2	0	10
0~MGS033	0	5	0	3		48080	16290	0	2	0	11
0~MGS048	1	1	0	3		48080	16290	0	2	0	4
0~MGS055	4	13	0	3		48080	16290	0	2	0	
0~MGS070	0	5	0	3		48080	16290	0	2	0	
0~MGS090	4	13	0	3		48080	16290	0	2	0	6
0~MGS093	0	5	0	3		48080	16290	0	2	0	
0~MGS094	0	5	0	3		48080	16290	0	2	0	1
0~MGS111	0	5	0	3		48080	16290	0	2	0	
0~MGS115	4	13	0	3		48080	16290	0	2	0	
0~MGS118	4	13	0	3		48080	16290	0	2	0	4
0~MGS119	0	5	0	3		48080	16290	0	2	0	4
0~MGS123	0	5	0	3		48080	16290	0	2	0	
0~MGS125	1	1	0	3		48080	16290	0	2	0	
0~MGS126	0	5	0	3		48080	16290	0	2	0	
0~MGS129	0	5	0	3		48080	16290	0	2	0	
0~MGS135	0	5	0	3		48080	16290	0	2	0	
0~MGS140	0	5	0	3		48080	16290	0	2	0	12
0~MGS146	0	5	0	3		48080	16290	0	2	0	1
0~MGS152	1	1	0	3		48080	16290	0	2	0	
0~MGS220	4	13	0	3		48080	16290	0	2	0	11
0~MGS224	1	1	0	3		48080	16290	0	2	0	
0~MGS227	1	1	0	3		48080	16290	0	2	0	
0~MGS231	1	1	0	3		48080	16290	0	2	0	13
0~MGS232	0	5	0	3		48080	16290	0	2	0	
0~MGS242	1	1	0	3		48080	16290	0	2	0	0
0~MGS280	0	5	0	3		48080	16290	0	2	0	
0~MGS286	4	13	0	3		48080	16290	0	2	0	6
0~MGS292	0	5	0	3		48080	16290	0	2	0	5
0~MGS295	0	5	0	3		48080	16290	0	2	0	
0~MGS298	0	5	0	3		48080	16290	0	2	0	
0~MGS301	0	5	0	3		48080	16290	0	2	0	
0~MGS302	0	5	0	3		48080	16290	0	2	0	
0~MGS306	1	1	0	3		48080	16290	0	2	0	12
0~MGS309	4	13	0	3		48080	16290	0	2	0	
0~MGS310	0	5	0	3		48080	16290	0	2	0	12
0~MGS314	0	5	0	3		48080	16290	0	2	0	14
0~MGS317	0	5	0	3		48080	16290	0	2	0	5
0~MGS320	4	13	0	3		48080	16290	0	2	0	
0~MGS321	0	5	0	3		48080	16290	0	2	0	6
0~MGS445	0	5	0	3		48080	16290	0	2	0	
0~MGS473	4	13	0	3		48080	16290	0	2	0	
0~R10665	0	5	0	2		48150	14030	17	2	0	4
0~R10666	0	5	0	2		48150	14030	17	2	0	
0~SiteMean	0	5	0	3	81	48080	16290	0	2	0	15
77~2	0	5	0	2	14	48150	16470	0	2	0	16
77~3	4	13	0	3	27	48080	16290	0	2	0	17
77~4	4	13	0	2		48150	16470	0	2	0	
77~5	1	1	0	3	27	48080	16290	0	2	0	18
77~6	1	1	0	2	2	48150	16470	0	2	0	1
77~7	5	14	0	3	6	47920	16220	0	2	0	7
Austria_Avar-1_LEO118	5	14	0	3		47920	16220	0	2	0	
Austria_EarlyMedieval_I15232	4	13	0	1		48240	15700	4	2	0	10
Austria_ImperialRoman_R10670	0	5	0	4		48150	14030	17	2	0	13
72~MGS025	0	5	0	5		48090	16290	0	2	0	
72~MGS337	0	5	0	5		48090	16290	0	2	0	
72~MGS346	4	13	0	5		48090	16290	0	2	0	
72~MGS422	0	5	0	5		48090	16290	0	2	0	
72~MGS430	0	5	0	5		48090	16290	0	2	0	
72~MGS433	4	13	0	5		48090	16290	0	2	0	
72~MGS458	1	1	0	5		48090	16290	0	2	0	
20~KOS001	1	11	23	2		51110	2650	18	2	0	
20~KOS002	1	11	23	2		51110	2650	18	2	0	11
20~KOS003	1	11	23	2		51110	2650	18	2	0	
20~KOS006	1	11	23	2		51110	2650	18	2	0	2
20~KOS007	1	11	23	2		51110	2650	18	2	0	11
20~KOS008C	1	11	23	2		51110	2650	18	2	0	
20~KOS009	2	10	23	2		51110	2650	18	2	0	4
20~KOS010	1	11	23	2		51110	2650	18	2	0	2
20~KOS011	1	11	23	2		51110	2650	18	2	0	1
20~KOS012	1	11	23	2		51110	2650	18	2	0	11
20~KOS013	1	11	23	2		51110	2650	18	2	0	
20~KOS015	1	11	23	2		51110	2650	18	2	0	4
20~KOS016	1	11	23	2		51110	2650	18	2	0	2
20~KOS017	1	11	23	2		51110	2650	18	2	0	
20~KOS022	1	11	23	2		51110	2650	18	2	0	
20~KOS028	1	11	23	2		51110	2650	18	2	0	2
20~KOS032	2	10	23	2		51110	2650	18	2	0	2
20~KOS034	1	11	23	2		51110	2650	18	2	0	
128~KOS033	1	11	23	3		51110	2650	18	2	0	
128~ST0043	1	11	23	3		50820	5180	19	2	0	
128~ST1917	1	11	23	2		50820	5190	19	2	0	
20~ST1798	1	11	23	5		50820	5190	19	2	0	
20~ST2964	2	10	23	1		50820	5190	19	2	0	
20~ST3000	1	11	23	5		50820	5190	19	2	0	
20~ST3002	2	10	23	1		50820	5190	19	2	0	
20~ST3009	1	11	23	5		50820	5190	19	2	0	
156~KOS036	1	11	23	2		51110	2650	18	2	0	
156~KOS038	2	10	23	2		51110	2650	18	2	0	
30~I40571	3	12	1	6		42630	27400	20	2	0	
30~I40572	0	3	1	6		42630	27400	20	2	0	
30~I40573	0	3	1	6		42630	27400	20	2	0	
30~I41134	0	3	1	6		42630	27400	20	2	0	
30~I41135	0	3	1	6		42630	27400	20	2	0	
30~I41136	1	6	1	6		42630	27400	20	2	0	
30~I41137	0	3	1	6		42630	27400	20	2	0	
30~I41138	1	6	1	6		42630	27400	20	2	0	
30~I41139	0	3	1	6		42630	27400	20	2	0	
30~I41146	0	3	1	6		42630	27400	20	2	0	
30~I41147	3	12	1	6		42630	27400	20	2	0	
30~I41149	0	3	1	6		42630	27400	20	2	0	
30~I41150	3	12	1	6		42630	27400	20	2	0	
30~I41151	0	3	1	6		42630	27400	20	2	0	
30~I41193	0	3	1	6		42630	27400	20	2	0	
30~I41194	0	3	1	6		42630	27400	20	2	0	
30~I41195	3	12	1	6		42630	27400	20	2	0	
129~I41121	0	3	1	6		42630	27400	20	2	0	
129~I41122	0	3	1	6		42630	27400	20	2	0	
129~I41123	0	3	1	6		42630	27400	20	2	0	
130~I41199	1	6	1	7		43160	26930	21	2	0	
130~I41200	1	6	1	7		43160	26930	21	2	0	
130~I41206	1	6	1	7		43160	26930	21	2	0	
131~I41140	0	3	1	7		43170	26750	20	2	0	
131~I41230	0	3	1	7		43170	26750	20	2	0	
131~I41235	0	3	1	7		43170	26750	20	2	0	
60~I40357	1	6	1	7		43170	26750	20	2	0	
60~I40926	0	3	1	7		43170	26750	20	2	0	
60~I40932	1	6	1	7		43170	26750	20	2	0	
60~I41198	1	6	1	7		43170	26750	20	2	0	
60~I41201	0	3	1	7		43170	26750	20	2	0	
60~I41203	1	6	1	7		43170	26750	20	2	0	
60~I41204	1	6	1	7		43170	26750	20	2	0	
60~I41205	0	3	1	7		43170	26750	20	2	0	
Bulgaria_LozyankaMogila_Roman_LateAntiquity_I18792	0	3	1	7		42260	26610	3	2	0	1
Crimea_MithridatesHill_Ker1	0	0	24	6		45350	36470	9	2	0	3
Crimea_SuvluKhaye_MigrationPeriod_Goth_CGG_2_017683	0	0	24	8		44760	33890	22	2	0	14
Crimea_SuvluKhaye_MigrationPeriod_Sarmatian_CGG_2_017682	8	17	24	8		44760	33890	22	2	0	
78~R2050	0	0	2	9		45200	14540	17	2	0	
78~R2051	0	0	2	9		45200	14540	17	2	0	
78~R2053	0	0	2	10		45200	14540	17	2	0	
78~R3543	0	0	2	11		43610	16710	17	2	0	9
78~R3544	0	0	2	12		43610	16710	17	2	0	9
78~R3685	0	0	2	9		43620	16800	17	2	0	14
61~I28388	0	0	2	2		45340	18850	4	2	0	1
61~I28392	0	0	2	5		45340	18850	4	2	0	
61~I28393	0	0	2	5		45340	18850	4	2	0	
61~I28394	0	0	2	5		45340	18850	4	2	0	
61~I28397	0	0	2	5		45340	18850	4	2	0	9
61~I28398	0	0	2	5		45340	18850	4	2	0	
61~I28400	0	0	2	5		45340	18850	4	2	0	19
61~I34800	0	0	2	5		45340	18850	4	2	0	9
158~I26745	0	0	2	2		45700	18560	4	2	0	
158~I26747	4	13	2	2		45700	18560	4	2	0	
157~I26748	4	13	2	1		45340	16090	4	2	0	10
157~I35081	1	6	2	5		45500	18480	4	2	0	
107~I26750	0	0	2	4		45560	18720	4	2	0	
107~I26751	0	0	2	4		45560	18720	4	2	0	
107~I26752	0	0	2	4		45560	18720	4	2	0	9
107~I26754	0	0	2	4		45560	18720	4	2	0	
45~BBC003	0	0	2	13		45490	15550	23	2	0	
45~BBC009	0	0	2	13		45490	15550	23	2	0	9
45~BBC010	0	0	2	13		45490	15550	23	2	0	
45~BBC016	0	0	2	13		45490	15550	23	2	0	
45~BBC017	0	0	2	13		45490	15550	23	2	0	9
45~BBC019	0	0	2	13		45490	15550	23	2	0	9
45~BBC022	0	0	2	13		45490	15550	23	2	0	14
45~BBC024	0	0	2	13		45490	15550	23	2	0	14
45~BBC027	0	0	2	13		45490	15550	23	2	0	9
45~BBC034	0	0	2	13		45490	15550	23	2	0	14
45~BBC038	0	0	2	13		45490	15550	23	2	0	1
56~I26764	0	0	2	7		45480	16380	4	2	0	
56~I26765	0	0	2	2		45470	13510	4	2	0	14
56~I26766	0	0	2	2		45470	13510	4	2	0	
56~I26767	0	0	2	8		45470	13510	4	2	0	14
56~I26894	0	0	2	9		43600	16720	4	2	0	
56~I26895	0	0	2	9		43600	16720	4	2	0	
56~I28446	0	0	2	7		45480	16380	4	2	0	
56~I28447	0	0	2	7		45480	16380	4	2	0	
56~I28448	0	0	2	7		45480	16380	4	2	0	
132~I26718	0	0	2	4		43520	16140	4	2	0	6
132~I35009	0	0	2	13		43170	16440	24	2	0	1
132~I35082	0	0	2	13		43170	16440	24	2	0	2
62~POP23	0	0	2	6		45770	18570	25	2	0	20
62~R2040	0	0	2	6		45460	16380	17	2	0	9
62~R2041	0	0	2	13		45460	16380	17	2	0	3
62~R2042	0	0	2	13		45460	16380	17	2	0	
62~R3542	0	0	2	6		45770	18570	17	2	0	2
62~R3656	0	0	2	13		45550	18680	17	2	0	
62~R3657	4	13	2	13		45550	18680	17	2	0	
62~R3659	0	0	2	13		45770	16120	17	2	0	1
36~I15462	0	0	2	3		43530	16260	3	2	0	
36~I15744	0	0	2	2		43530	16260	3	2	0	
36~I26714	0	0	2	6		43520	16140	4	2	0	
36~I33811	0	0	2	7		43170	16440	24	2	0	
36~I33812	0	0	2	7		43170	16440	24	2	0	
36~I33885	0	0	2	7		43170	16440	24	2	0	
36~I33888	0	0	2	7		43170	16440	24	2	0	3
36~I33890	0	0	2	7		43170	16440	24	2	0	14
36~I33891	0	0	2	7		43170	16440	24	2	0	
36~I34290	0	0	2	7		43170	16440	24	2	0	
36~I34294	0	0	2	7		43170	16440	24	2	0	9
36~I34296	0	0	2	7		43170	16440	24	2	0	1
36~I34297	0	0	2	7		43170	16440	24	2	0	3
36~I34299	0	0	2	7		43170	16440	24	2	0	
46~I33805	0	0	2	2		45230	19280	21	2	0	
46~I33807	0	0	2	2		45230	19280	21	2	0	
46~I33871	0	0	2	2		45230	19280	21	2	0	
46~I33872	0	0	2	2		45230	19280	21	2	0	
46~I33873	0	0	2	8		45230	19280	21	2	0	
46~I33875	4	13	2	2		45230	19280	21	2	0	
46~I33878	0	0	2	2		45230	19280	21	2	0	
46~I33879	0	0	2	8		45230	19280	21	2	0	
46~I33880	0	0	2	2		45230	19280	21	2	0	
46~I33881	0	0	2	2		45230	19280	21	2	0	
46~I33883	4	13	2	8		45230	19280	21	2	0	
90~R2045	0	0	2	12		45470	13510	17	2	0	
90~R3547	0	0	2	11		45410	13660	17	2	0	
90~R3662	0	0	2	12		45470	13510	17	2	0	
90~R3663	0	0	2	3		45470	13510	17	2	0	
90~R3664	0	0	2	3		45470	13510	17	2	0	1
3~SiteMean	0	0	2	5		43950	15630	23	2	0	
Croatia_Zadar_Velim_EarlyMedieval_SiteMean_2	4	13	2	5	9	43950	15630	23	2	0	21
3~VEM001	4	13	2	5		43950	15630	23	2	0	12
3~VEM002	4	13	2	5		43950	15630	23	2	0	
3~VEM003	4	13	2	5		43950	15630	23	2	0	22
3~VEM004	4	13	2	5		43950	15630	23	2	0	
3~VEM005	4	13	2	5		43950	15630	23	2	0	
3~VEM006	4	13	2	1		43950	15630	23	2	0	23
3~VEM007	4	13	2	5		43950	15630	23	2	0	12
3~VEM009	1	6	2	5		43950	15630	23	2	0	9
3~VEM010	4	13	2	5		43950	15630	23	2	0	
3~VEM012	4	13	2	5		43950	15630	23	2	0	
3~VEM016	4	13	2	5		43950	15630	23	2	0	11
3~VEM017	0	0	2	5		43950	15630	23	2	0	
3~VEM018	0	0	2	8		43950	15630	23	2	0	12
3~VEM020	0	0	2	1		43950	15630	23	2	0	
3~VEM021	4	13	2	5		43950	15630	23	2	0	11
3~VEM022	0	0	2	1		43950	15630	23	2	0	1
3~VEM023	4	13	2	5		43950	15630	23	2	0	
3~VEM024	4	13	2	5		43950	15630	23	2	0	9
3~VEM025	4	13	2	5		43950	15630	23	2	0	9
3~VEM026	0	0	2	5		43950	15630	23	2	0	
3~VEM028	4	13	2	5		43950	15630	23	2	0	
3~VEM030	4	13	2	5		43950	15630	23	2	0	
3~VEM031	4	13	2	5		43950	15630	23	2	0	
3~VEM032	0	0	2	5		43950	15630	23	2	0	22
3~VEM036	4	13	2	5		43950	15630	23	2	0	
3~VEM037	4	13	2	5		43950	15630	23	2	0	
3~VEM038	4	13	2	5		43950	15630	23	2	0	6
3~VEM039	0	0	2	1		43950	15630	23	2	0	
3~VEM041	0	0	2	5		43950	15630	23	2	0	
3~VEM042	4	13	2	5		43950	15630	23	2	0	
3~VEM044	4	13	2	5		43950	15630	23	2	0	
3~VEM049	4	13	2	5		43950	15630	23	2	0	23
3~VEM052	4	13	2	5		43950	15630	23	2	0	12
3~VEM053	4	13	2	1		43950	15630	23	2	0	
3~VEM054	4	13	2	2		43950	15630	23	2	0	10
3~VEM055	4	13	2	5		43950	15630	23	2	0	
3~VEM056	1	6	2	5		43950	15630	23	2	0	11
3~VEM057	4	13	2	5		43950	15630	23	2	0	11
3~VEM058	4	13	2	5		43950	15630	23	2	0	11
3~VEM059	4	13	2	5		43950	15630	23	2	0	11
3~VEM060	4	13	2	1		43950	15630	23	2	0	
3~VEM061	0	0	2	2		43950	15630	23	2	0	
3~VEM062	4	13	2	5		43950	15630	23	2	0	
3~VEM063	4	13	2	5		43950	15630	23	2	0	
3~VEM064	4	13	2	5		43950	15630	23	2	0	9
Czechia_EarlyMedieval_EarlySlav_RISE569	4	13	3	2		50190	14160	26	2	0	
108~021948	1	6	3	12		50200	14290	22	2	0	
108~021956	1	6	3	12		50200	14290	22	2	0	
108~021963	1	6	3	12		50200	14290	22	2	0	
108~021972	0	5	3	12		50200	14290	22	2	0	
Czechia_Medieval_I16113	1	1	3	9		50530	13620	27	2	0	
109~PJP010	4	13	3	3		48730	16900	28	2	0	
109~POH11	4	13	3	5		48730	16900	28	2	0	
109~POH28	4	13	3	1		48730	16900	28	2	0	
109~POH44	4	13	3	1		48730	16900	28	2	0	
Denmark_Aastofte_Roman_CGG_2_107440	1	7	4	4		55820	11520	22	2	0	14
Denmark_Allerslev_IA_EarlyGermanic_CGG_2_107387	1	7	4	11		55600	11980	22	2	0	2
Denmark_Alpegard_LateRoman_CGG_2_106548	1	7	4	11		55750	12290	22	2	0	
Denmark_Alsted_LateRoman_CGG_2_107384	1	7	4	7		55400	11670	22	2	0	2
Denmark_Barse_Roman_CGG_2_106796_rmContam	1	7	4	4		55020	11920	22	2	0	
Denmark_BarupSandgrav_LateRoman_CGG_2_107385	1	7	4	7		55310	12240	22	2	0	
Denmark_Baunehoj_LateRoman_CGG_2_107468	1	7	4	7		55740	11670	22	2	0	
Denmark_Bilidt_IA_CGG_2_107386	1	7	4	5		55840	12060	22	2	0	
159~106793	1	7	4	4		55030	11990	22	2	0	
159~106794	1	7	4	4		55030	11990	22	2	0	
Denmark_Bredebjerggard8_LateRoman_CGG_2_106822	1	7	4	7		55640	12260	22	2	0	11
160~107394	1	7	4	7		55150	12000	22	2	0	13
160~107395	1	7	4	7		55150	12000	22	2	0	2
133~107472	1	7	4	4		57160	9030	22	2	0	
133~107477	1	7	4	4		57160	9030	22	2	0	
133~107478	1	7	4	4		57160	9030	22	2	0	
161~VK296	1	7	4	2		55150	11870	29	2	0	11
161~VK297	1	7	4	3		55150	11870	29	2	0	11
162~107396	1	7	4	7		55070	11960	22	2	0	
162~107397	1	7	4	7		55070	11960	22	2	0	
Denmark_Endegaarde_LateRoman_CGG_2_107416	1	7	4	7		55110	12060	22	2	0	11
Denmark_Espe_IA_LateGermanic_CGG_2_107516	1	7	4	6		55400	11320	22	2	0	
Denmark_Fraugde_LateRoman_CGG_2_107398	1	7	4	7		55360	10500	22	2	0	
Denmark_GammelHasserisGrusgrav_LateRoman_CGG_2_107417	1	7	4	7		57020	9870	22	2	0	
Denmark_Graesbjerg_Roman_CGG_2_106800	1	7	4	4		55010	11960	22	2	0	
Denmark_GronhojgardVaarst_LateRoman_CGG_2_106504	1	7	4	10		56940	10050	22	2	0	
Denmark_HammerStrandhuse_Roman_CGG_2_107418	1	7	4	4		55150	11870	22	2	0	
Denmark_Hastrup_Roman_CGG_2_107419	1	7	4	13		55440	12170	22	2	0	2
Denmark_Havnegard_IA_CGG_2_107517	1	7	4	5		55880	11150	22	2	0	
163~107400	1	7	4	4		55350	11290	22	2	0	11
163~107420	1	7	4	4		55350	11290	22	2	0	11
Denmark_Hojgard_LateRoman_CGG_2_107401	1	7	4	7		55770	12440	22	2	0	
Denmark_HundstrupMose_IA_CGG_2_107518	1	7	4	5		55150	11870	22	2	0	11
164~106502	1	7	4	12		56950	10060	22	2	0	
164~106503	1	7	4	12		56950	10060	22	2	0	24
Denmark_IA_VK213	1	7	4	7		55730	12120	29	2	0	
Denmark_IA_VK521	1	7	4	13		55640	12240	29	2	0	11
Denmark_Kirkebakkegard_LateRoman_CGG_2_107422	1	7	4	7		55840	12260	22	2	0	5
Denmark_Kirkebjerggaard_LateRoman_CGG_2_107423	1	7	4	10		55580	11920	22	2	0	2
Denmark_Kyndby_IA_LateGermanic_CGG_2_107519	1	7	4	5		55850	12130	22	2	0	4
Denmark_Laebrogard_LateRoman_CGG_2_107403_rmContam	1	7	4	7		55350	12150	22	2	0	
Denmark_Lejrhoje_LateRoman_CGG_2_107424	1	7	4	7		57080	9290	22	2	0	
Denmark_Lekkende_LateRoman_CGG_2_107402	1	7	4	7		55070	12010	22	2	0	
Denmark_LilleBjerggardSonderholm_IA_CGG_2_106510	1	7	4	9		57010	9750	22	2	0	
165~105322	1	7	4	4		55630	12130	22	2	0	
165~105327	1	7	4	6		55630	12130	22	2	0	
Denmark_Mellemholm_LateRoman_CGG_2_106499	1	7	4	6		57020	9710	22	2	0	
Denmark_Mellemholm_Roman_CGG_2_106810	1	7	4	13		57020	9710	22	2	0	2
166~107407	1	7	4	7		55230	11780	22	2	0	
166~107408	1	7	4	7		55230	11780	22	2	0	11
Denmark_NederVindinge_LateRoman_CGG_2_107406	1	7	4	7		55030	11890	22	2	0	
167~107434	1	7	4	4		55120	11830	22	2	0	
167~107435	1	7	4	4		55120	11830	22	2	0	
Denmark_Olby_LateRoman_CGG_2_107415	1	7	4	7		55470	12160	22	2	0	5
Denmark_Osjergaard_LateRoman_CGG_2_107437	1	7	4	7		55120	11830	22	2	0	11
110~107426	1	7	4	7		55460	11990	22	2	0	
110~107427	1	7	4	7		55460	11990	22	2	0	
110~107428	1	7	4	7		55460	11990	22	2	0	
110~107429	1	7	4	7		55460	11990	22	2	0	11
Denmark_RomdrupChristianshoj_Roman_CGG_2_106815	1	7	4	4		57000	10040	22	2	0	
Denmark_Sanddal_LateRoman_CGG_2_019438	1	7	4	7		55810	12080	22	2	0	
Denmark_Sanddal_Roman_CGG_2_019437	1	7	4	13		55810	12080	22	2	0	
Denmark_Scheelsminde_EarlyRoman_CGG_2_106508	1	7	4	6		57020	9910	22	2	0	
Denmark_SdrTranders_LateRoman_CGG_2_106506	1	7	4	7		57010	9970	22	2	0	
Denmark_SdrTranders_Roman_CGG_2_106507	1	7	4	6		57010	9970	22	2	0	
111~106797	1	7	4	7		55080	11960	22	2	0	
111~106798	1	7	4	7		55080	11960	22	2	0	
111~106801	1	7	4	7		55080	11960	22	2	0	
111~106802	1	7	4	7		55080	11960	22	2	0	
Denmark_Skyttemarksvej_LateRoman_CGG_2_107409	1	7	4	7		55230	11800	22	2	0	
Denmark_Slusegard_Roman_CGG_2_106750	1	7	4	4		55000	15000	22	2	0	
134~019088	1	7	4	7		55650	12240	22	2	0	
134~019090	1	7	4	7		55650	12240	22	2	0	11
134~019091	1	7	4	7		55650	12240	22	2	0	2
Denmark_SondrupOstergaardUlstrupsogn_Roman_CGG_2_106489	1	7	4	13		56870	9410	22	2	0	2
Denmark_Sperrestrup_Roman_CGG_2_107410	1	7	4	6		55810	12180	22	2	0	11
Denmark_Stalmosegard_LateRoman_CGG_2_106516_rmContam	1	7	4	9		55630	12140	22	2	0	
Denmark_Stalmosegard_LateRoman_CGG_2_106517	1	7	4	7		55630	12140	22	2	0	
Denmark_TrekronerGrydehoj_IA_LateGermanic_CGG_2_106841	1	7	4	5		55660	12150	22	2	0	11
Denmark_VaerloseAlugod_Roman_CGG_2_105397	1	7	4	6		55770	12320	22	2	0	
Denmark_VarpelevVest_LateRoman_CGG_2_107413	1	7	4	7		55360	12280	22	2	0	11
Denmark_VemmetofteSkovridergard_LateRoman_CGG_2_107414	1	7	4	7		55250	12220	22	2	0	
91~VK301	1	7	4	3		55430	10610	29	2	0	11
91~VK319	1	7	4	5		55430	10610	29	2	0	
91~VK325	1	7	4	5		55330	8760	29	2	0	
91~VK328	1	7	4	1		55330	8760	29	2	0	
91~VK329	1	7	4	3		55330	8760	29	2	0	25
Denmark_VindingeVestIII_LateRoman_CGG_2_105316	1	7	4	7		55620	12130	22	2	0	
168~105317	1	7	4	9		55620	12130	22	2	0	
168~105319	1	7	4	6		55620	12130	22	2	0	
79~I14088	1	8	25	9		54400	-1610	5	2	0	
79~I14089	1	8	25	11		54400	-1610	5	2	0	4
79~I14090	1	8	25	11		54400	-1610	5	2	0	
79~I14091	1	8	25	11		54400	-1610	5	2	0	
79~I14095	1	8	25	9		54400	-1610	5	2	0	
79~I5504	1	8	25	12		53920	-770	27	2	0	
13~542	1	8	25	12		52140	50	5	2	0	
13~545	1	8	25	12		52140	50	5	2	0	
13~546	1	8	25	12		52140	50	5	2	0	
13~550	1	8	25	12		52140	50	5	2	0	
13~573	1	8	25	12		52140	50	5	2	0	
13~584	1	8	25	12		52140	50	5	2	0	
13~600	1	8	25	12		52140	50	5	2	0	
13~601	1	8	25	12		52140	50	5	2	0	
13~602	1	8	25	12		52140	50	5	2	0	
13~603	1	8	25	12		52140	50	5	2	0	
13~605	1	8	25	12		52140	50	5	2	0	
13~606	1	8	25	12		52140	50	5	2	0	
13~608	1	8	25	12		52140	50	5	2	0	
13~617	1	8	25	12		52140	50	5	2	0	
13~621	1	8	25	12		52140	50	5	2	0	
13~622	1	8	25	12		52140	50	5	2	0	
13~625	1	8	25	12		52140	50	5	2	0	
13~626	1	8	25	12		52140	50	5	2	0	
13~627	1	8	25	12		52140	50	5	2	0	
13~629	1	8	25	12		52140	50	5	2	0	
13~631	1	8	25	12		52140	50	5	2	0	
13~636	1	8	25	12		52140	50	5	2	0	
13~641	1	8	25	12		52140	50	5	2	0	
13~644	1	8	25	12		52140	50	5	2	0	
13~645	1	8	25	12		52140	50	5	2	0	
13~648	1	8	25	12		52140	50	5	2	0	
13~649	1	8	25	12		52140	50	5	2	0	
13~653	1	8	25	12		52140	50	5	2	0	
13~656	1	8	25	12		52140	50	5	2	0	
13~EDI001	1	8	25	12		52140	50	5	2	0	
13~EDI064	1	8	25	9		52140	50	5	2	0	
13~EDI099	1	8	25	12		52140	50	5	2	0	
34~GAM001	1	8	25	2		52150	-190	5	2	0	
34~GAM002	1	8	25	2		52150	-190	5	2	0	
34~GAM003	1	8	25	2		52150	-190	5	2	0	
34~GAM007	2	10	25	2		52150	-190	5	2	0	
34~GAM008	1	8	25	2		52150	-190	5	2	0	
34~GAM014	1	8	25	2		52150	-190	5	2	0	
34~GAM016	1	8	25	2		52150	-190	5	2	0	
34~GAM021	2	10	25	2		52150	-190	5	2	0	
34~GAM023	1	8	25	2		52150	-190	5	2	0	
34~GAM024	2	10	25	2		52150	-190	5	2	0	
34~GAM025	1	8	25	2		52150	-190	5	2	0	
34~GAM027	2	10	25	2		52150	-190	5	2	0	
34~GAM028	1	8	25	2		52150	-190	5	2	0	
34~GAM029	1	8	25	2		52150	-190	5	2	0	
34~GAM030	2	10	25	2		52150	-190	5	2	0	
34~GAM031	1	8	25	2		52150	-190	5	2	0	
31~WLM003	1	8	25	8		52080	20	5	2	0	
31~WLM006	1	8	25	8		52080	20	5	2	0	
31~WLM011	1	8	25	8		52080	20	5	2	0	
31~WLM012	1	8	25	8		52080	20	5	2	0	
31~WLM013	1	8	25	8		52080	20	5	2	0	
31~WLM016	1	8	25	8		52080	20	5	2	0	
31~WLM022	1	8	25	8		52080	20	5	2	0	
31~WLM024	1	8	25	8		52080	20	5	2	0	
31~WLM027	2	10	25	8		52080	20	5	2	0	
31~WLM030	1	8	25	8		52080	20	5	2	0	
31~WLM031	1	8	25	8		52080	20	5	2	0	
31~WLM038	1	8	25	8		52080	20	5	2	0	
31~WLM042	1	8	25	8		52080	20	5	2	0	
31~WLM043	1	8	25	8		52080	20	5	2	0	
31~WLM044	1	8	25	8		52080	20	5	2	0	
31~WLM045	1	8	25	8		52080	20	5	2	0	
31~WLM048	1	8	25	8		52080	20	5	2	0	
63~478/VIC004	1	8	25	6		52210	120	30	2	0	
63~479/VIC005	1	8	25	6		52210	120	30	2	0	
63~482/VIC008	1	8	25	6		52210	120	30	2	0	
63~489/VIC016	1	8	25	6		52210	120	30	2	0	
63~FEN003	1	8	25	6		52210	120	30	2	0	
63~FEN005	1	8	25	6		52210	120	30	2	0	
63~FEN008	1	8	25	6		52210	120	30	2	0	
63~FEN009	1	8	25	6		52210	120	30	2	0	
15~I11567	1	8	25	8		50600	-2040	5	2	0	2
15~I11569	1	8	25	12		50600	-2040	5	2	0	
15~I11571	1	8	25	12		50600	-2040	5	2	0	
15~I11576	1	8	25	12		50600	-2040	5	2	0	
15~I11579	1	8	25	9		50600	-2040	5	2	0	
15~I11581	1	8	25	12		50600	-2040	5	2	0	
15~I14534	1	8	25	12		50790	80	5	2	0	
15~I14536	1	8	25	12		50790	80	5	2	0	
15~I14538	1	8	25	12		50790	80	5	2	0	13
15~I14541	1	8	25	12		50790	80	5	2	0	
15~I14542	1	8	25	12		50790	80	5	2	0	
15~I16383	9	18	25	2		50170	-5010	5	2	0	11
15~I16385	9	18	25	2		50400	-5110	5	2	0	2
15~I16389	9	18	25	2		50400	-5110	5	2	0	6
15~I16392	1	8	25	3		54140	-2370	5	2	0	26
15~I16508	1	8	25	8		52060	-820	5	2	0	11
15~I16509	1	8	25	8		52060	-820	5	2	0	11
15~I16510	1	8	25	8		52060	-820	5	2	0	
15~I17270	1	8	25	3		54590	-1310	5	2	0	
15~I17271	1	8	25	3		54590	-1310	5	2	0	
15~I17272	1	8	25	11		54590	-1310	5	2	0	4
15~I17273	1	8	25	11		54590	-1310	5	2	0	
15~I17274	1	8	25	11		54590	-1310	5	2	0	4
15~I17275	1	8	25	11		54590	-1310	5	2	0	
15~I17276	1	8	25	11		54590	-1310	5	2	0	
15~I17277	1	8	25	3		54700	-1180	5	2	0	2
15~I20637	1	8	25	12		50600	-2040	5	2	0	11
2~I0157	1	8	25	2		52110	170	31	2	0	
2~I0159	1	8	25	2		52110	170	31	2	0	
2~I0161	1	8	25	5		52110	170	5	2	0	
2~I0531	1	8	25	2		53630	-1170	5	2	0	
2~I0769	1	8	25	9		52260	70	31	2	0	
2~I0773	1	8	25	10		52260	70	5	2	0	
2~I0774	1	8	25	9		52260	70	31	2	0	
2~I0777	1	8	25	9		52260	70	31	2	0	
2~I0791	1	8	25	5		52100	280	5	2	0	
2~I11583	1	8	25	9		54170	-610	5	2	0	25
2~I11584	1	8	25	9		54170	-610	5	2	0	2
2~I11585	1	8	25	9		54170	-610	5	2	0	
2~I11586	1	8	25	9		54170	-610	5	2	0	2
2~I11587	1	8	25	9		54170	-610	5	2	0	
2~I11589	1	8	25	9		54170	-610	5	2	0	
2~I11590	1	8	25	9		54170	-610	5	2	0	
2~I20605	1	8	25	9		50930	-870	5	2	0	
2~I20607	1	8	25	11		50930	-870	5	2	0	2
2~I20639	1	8	25	9		54170	-610	5	2	0	11
2~I20640	1	8	25	9		54170	-610	5	2	0	11
2~I20641	1	8	25	9		54170	-610	5	2	0	
2~I20642	1	8	25	9		54170	-610	5	2	0	
2~I20643	1	8	25	9		54170	-610	5	2	0	
2~I20644	1	8	25	9		54170	-610	5	2	0	4
2~I20645	1	8	25	9		54170	-610	5	2	0	11
2~I20646	1	8	25	9		54170	-610	5	2	0	11
2~I20649	1	8	25	9		54170	-610	5	2	0	11
2~I20650	1	8	25	9		54170	-610	5	2	0	11
2~I20652	1	8	25	9		54170	-610	5	2	0	25
2~I20653	1	8	25	9		54170	-610	5	2	0	
2~I20654	1	8	25	9		54170	-610	5	2	0	
2~I20655	1	8	25	9		54170	-610	5	2	0	
2~I20658	1	8	25	9		54170	-610	5	2	0	
2~I20659	1	8	25	9		54170	-610	5	2	0	
2~I20660	1	8	25	9		54170	-610	5	2	0	
2~I20661	1	8	25	9		54170	-610	5	2	0	11
2~I20666	1	8	25	9		54170	-610	5	2	0	11
2~I20667	1	8	25	9		54170	-610	5	2	0	
2~I20668	1	8	25	9		54170	-610	5	2	0	
2~I20669	1	8	25	9		54170	-610	5	2	0	
2~I20670	1	8	25	9		54170	-610	5	2	0	
2~I20671	1	8	25	9		54170	-610	5	2	0	4
2~I20672	1	8	25	9		54170	-610	5	2	0	
2~I20673	1	8	25	9		54170	-610	5	2	0	
2~I20674	1	8	25	9		54170	-610	5	2	0	11
2~I20675	1	8	25	9		54170	-610	5	2	0	
2~I20676	1	8	25	9		54170	-610	5	2	0	
2~I20677	1	8	25	9		54170	-610	5	2	0	2
2~I20678	1	8	25	9		54170	-610	5	2	0	
2~I20679	1	8	25	9		54170	-610	5	2	0	11
2~I20680	1	8	25	9		54170	-610	5	2	0	
2~NO3423	1	8	25	3		54590	-1310	32	2	0	11
15~SED007	1	8	25	3		52900	540	5	2	0	11
England_Randwick_Long_Barrow_Roman_CGG_2_020724	1	8	25	7		51760	-2250	22	2	0	14
92~WBK24	1	8	25	7		50780	-2200	6	2	0	2
92~WBK25	1	8	25	10		50780	-2200	6	2	0	
92~WBK26	1	8	25	7		50780	-2200	6	2	0	
92~WBK27	1	8	25	10		50780	-2200	6	2	0	
92~WBK32	1	8	25	13		50780	-2200	6	2	0	2
1~EAS001	1	8	25	3		51250	1300	5	2	0	
1~EAS004	1	8	25	3		51250	1300	5	2	0	2
1~ELY001	1	8	25	3		52400	300	5	2	0	
1~ELY002	1	8	25	3		52400	300	5	2	0	
1~ELY003	1	8	25	3		52400	300	5	2	0	11
1~ELY004	1	8	25	3		52400	300	5	2	0	11
1~ELY005	1	8	25	3		52400	300	5	2	0	26
1~ELY006	1	8	25	3		52400	300	5	2	0	
1~HAD001	1	8	25	3		52200	200	5	2	0	11
1~HAD002	1	8	25	3		52200	200	5	2	0	
1~HAD003	1	8	25	3		52200	200	5	2	0	4
1~HAD004	1	8	25	3		52200	200	5	2	0	
1~HAD005	1	8	25	3		52200	200	5	2	0	4
1~HAD006	1	8	25	3		52200	200	5	2	0	4
1~HAD007	1	8	25	3		52200	200	5	2	0	
1~HAD008	1	8	25	3		52200	200	5	2	0	
1~HAD009	1	8	25	3		52200	200	5	2	0	4
1~HAD010	1	8	25	3		52200	200	5	2	0	
1~HAD011	1	8	25	3		52200	200	5	2	0	2
1~HAD012	1	8	25	3		52200	200	5	2	0	
1~HAD013	1	8	25	3		52200	200	5	2	0	
1~HAD014	1	8	25	3		52200	200	5	2	0	
1~HAD015	1	8	25	3		52200	200	5	2	0	11
1~HAD016	1	8	25	3		52200	200	5	2	0	11
1~HAD017	1	8	25	3		52200	200	5	2	0	2
4~BUK001	1	8	25	12		51140	1300	5	2	0	2
4~BUK003	1	8	25	12		51140	1300	5	2	0	
4~BUK005	1	8	25	9		51140	1300	5	2	0	
4~BUK009	1	8	25	12		51140	1300	5	2	0	4
4~BUK010	1	8	25	12		51140	1300	5	2	0	4
4~BUK016	1	8	25	12		51140	1300	5	2	0	
4~BUK018	1	8	25	12		51140	1300	5	2	0	2
4~BUK019	1	8	25	12		51140	1300	5	2	0	
4~BUK020	1	8	25	12		51140	1300	5	2	0	
4~BUK021	1	8	25	12		51140	1300	5	2	0	
4~BUK025	1	8	25	12		51140	1300	5	2	0	4
4~BUK028	1	8	25	12		51140	1300	5	2	0	
4~BUK029	1	8	25	12		51140	1300	5	2	0	
4~BUK030	1	8	25	12		51140	1300	5	2	0	
4~BUK033	1	8	25	12		51140	1300	5	2	0	
4~BUK034	1	8	25	12		51140	1300	5	2	0	
4~BUK037	1	8	25	12		51140	1300	5	2	0	5
4~BUK038	1	8	25	12		51140	1300	5	2	0	11
4~BUK039	1	8	25	9		51140	1300	5	2	0	
4~BUK040	1	8	25	12		51140	1300	5	2	0	4
4~BUK041	1	8	25	12		51140	1300	5	2	0	
4~BUK042	1	8	25	12		51140	1300	5	2	0	4
4~BUK043	1	8	25	12		51140	1300	5	2	0	
4~BUK044	1	8	25	12		51140	1300	5	2	0	
4~BUK045	1	8	25	12		51140	1300	5	2	0	
4~BUK046	1	8	25	12		51140	1300	5	2	0	
4~BUK047	1	8	25	12		51140	1300	5	2	0	
4~BUK048	1	8	25	12		51140	1300	5	2	0	4
4~BUK049	1	8	25	12		51140	1300	5	2	0	2
4~BUK050	1	8	25	12		51140	1300	5	2	0	
4~BUK051	1	8	25	12		51140	1300	5	2	0	11
4~BUK052	1	8	25	12		51140	1300	5	2	0	11
4~BUK053	1	8	25	12		51140	1300	5	2	0	5
4~BUK055	1	8	25	12		51140	1300	5	2	0	26
4~BUK056	1	8	25	12		51140	1300	5	2	0	
4~BUK057	1	8	25	12		51140	1300	5	2	0	
4~BUK058	1	8	25	12		51140	1300	5	2	0	
4~BUK059	1	8	25	9		51140	1300	5	2	0	4
4~BUK062	1	8	25	12		51140	1300	5	2	0	
4~BUK064	1	8	25	12		51140	1300	5	2	0	4
4~BUK066	1	8	25	12		51140	1300	5	2	0	
4~BUK067	1	8	25	12		51140	1300	5	2	0	
4~BUK069	1	8	25	12		51140	1300	5	2	0	
4~BUK071	1	8	25	12		51140	1300	5	2	0	
4~BUK073	1	8	25	12		51140	1300	5	2	0	11
4~SiteMean	1	8	25	9	19	51140	1300	5	2	0	27
1~LAK001	1	8	25	3		52410	520	5	2	0	5
1~LAK002	1	8	25	3		52410	520	5	2	0	11
1~LAK004	1	8	25	3		52410	520	5	2	0	5
1~LAK005	1	8	25	3		52410	520	5	2	0	
1~LAK007	1	8	25	3		52410	520	5	2	0	4
1~LAK008	1	8	25	3		52410	520	5	2	0	
1~LAK010	1	8	25	3		52410	520	5	2	0	4
1~LAK011	1	8	25	3		52410	520	5	2	0	
1~LAK012	1	8	25	3		52410	520	5	2	0	
1~LAK015	1	8	25	3		52410	520	5	2	0	11
1~OAI001	1	8	25	3		52260	70	5	2	0	4
1~OAI002	1	8	25	3		52260	70	5	2	0	26
1~OAI003	1	8	25	9		52260	70	5	2	0	
1~OAI004	1	8	25	9		52260	70	5	2	0	
1~OAI005	1	8	25	3		52260	70	5	2	0	11
1~OAI006	1	8	25	3		52260	70	5	2	0	4
1~OAI007	1	8	25	9		52260	70	5	2	0	
1~OAI008	1	8	25	3		52260	70	5	2	0	4
1~OAI009	1	8	25	3		52260	70	5	2	0	11
1~OAI010	1	8	25	3		52260	70	5	2	0	
1~OAI011	1	8	25	3		52260	70	21	2	0	
1~OAI012	1	8	25	3		52260	70	5	2	0	4
1~OAI013	1	8	25	3		52260	70	5	2	0	4
1~OAI015	1	8	25	3		52260	70	5	2	0	
1~OAI016	1	8	25	11		52260	70	5	2	0	
1~OAI017	1	8	25	3		52260	70	5	2	0	
1~POH001	1	8	25	3		51300	200	5	2	0	11
1~POH002	1	8	25	3		51300	200	5	2	0	
1~POH003	1	8	25	3		51300	200	5	2	0	25
1~POH004	1	8	25	3		51300	200	5	2	0	
1~POH005	1	8	25	3		51300	200	5	2	0	
1~POH006	1	8	25	3		51300	200	5	2	0	2
1~POH007	1	8	25	3		51300	200	5	2	0	
1~POH008	1	8	25	3		51300	200	5	2	0	26
1~POH009	1	8	25	3		51300	200	5	2	0	5
1~SED003	1	8	25	3		52900	540	5	2	0	2
1~SED004	1	8	25	3		52900	540	5	2	0	
1~SED005	1	8	25	3		52900	540	5	2	0	2
1~SED006	1	8	25	3		52900	540	5	2	0	28
1~SED008	1	8	25	3		52900	540	5	2	0	
1~SED009	1	8	25	3		52900	540	5	2	0	11
1~SED010	1	8	25	3		52900	540	5	2	0	
1~SED012	1	8	25	3		52900	540	5	2	0	
1~SED013	1	8	25	3		52900	540	5	2	0	
1~SED014	1	8	25	3		52900	540	5	2	0	11
1~SED015	1	8	25	3		52900	540	5	2	0	
1~SED017	1	8	25	3		52900	540	5	2	0	11
1~SED019	1	8	25	3		52900	540	5	2	0	2
1~SED020	1	8	25	3		52900	540	5	2	0	2
14~VK480	10	19	26	3		58170	22250	29	2		23
14~VK481	10	19	26	3		58170	22250	29	2		22
14~VK482	10	19	26	3		58170	22250	29	2		11
14~VK483	10	19	26	3		58170	22250	29	2		11
14~VK484	10	19	26	3		58170	22250	29	2		23
14~VK486	10	19	26	3		58170	22250	29	2		23
14~VK487	10	19	26	3		58170	22250	29	2		
14~VK488	10	19	26	3		58170	22250	29	2		11
14~VK489	10	19	26	3		58170	22250	29	2		22
14~VK491	10	19	26	3		58170	22250	29	2		11
14~VK492	10	19	26	3		58170	22250	29	2		11
14~VK493	10	19	26	3		58170	22250	29	2		
14~VK495	10	19	26	3		58170	22250	29	2		11
14~VK496	10	19	26	3		58170	22250	29	2		11
14~VK498	10	19	26	3		58170	22250	29	2		24
14~VK504	10	19	26	3		58170	22250	29	2	0	22
14~VK505	10	19	26	3		58170	22250	29	2		22
14~VK506	10	19	26	2		58170	22250	29	2		11
14~VK507	10	19	26	1		58170	22250	29	2		11
14~VK508	10	19	26	3		58170	22250	29	2	0	22
14~VK509	10	19	26	3		58170	22250	29	2		11
14~VK510	10	19	26	3		58170	22250	29	2		11
14~VK511	10	19	26	3		58170	22250	29	2		11
14~VK512	10	19	26	3		58170	22250	29	2		22
14~VK549	10	19	26	3		58170	22250	29	2		11
14~VK550	10	19	26	3		58170	22250	29	2		22
14~VK551	10	19	26	3		58170	22250	29	2		24
14~VK552	10	19	26	3		58170	22250	29	2		11
14~VK553	10	19	26	3		58170	22250	29	2		11
14~VK554	10	19	26	1		58170	22250	29	2		11
14~VK555	10	19	26	3		58170	22250	29	2		11
Finland_IA_Saami_DA237	11	20	27	11		62950	22410	33	2	0	
Finland_Levanluhta_IA_CGG_2_019338	11	20	27	12		62950	22420	22	2		
169~JK1968	11	20	27	11		62950	22410	34	2	0	
169~JK1970	11	20	27	11		62950	22410	34	2	0	
Finland_Levanluhta-2_JK2065	11	20	27	11		62950	22410	34	2		
93~023656	2	10	6	5		46940	5860	22	2	0	1
93~023657	2	10	6	5		46940	5860	22	2	0	6
93~023658	2	10	6	2		46940	5860	22	2	0	2
93~023722	2	10	6	2		46940	5860	22	2	0	29
93~023725	2	10	6	5		46940	5860	22	2	0	2
France_ChausseSaintPierre_Medieval_fra009_France	2	9	6	9		47470	540	35	2		
94~R11552	2	10	6	13		48730	7050	17	2	0	14
94~R11554	2	10	6	13		48730	7050	17	2	0	
94~R11557	2	10	6	6		48730	7050	17	2	0	28
94~R11560	2	10	6	6		48730	7050	17	2	0	14
94~R11561	2	10	6	13		48730	7050	17	2	0	2
135~R2055	2	10	6	9		49120	6170	17	2	0	25
135~R2057	2	10	6	10		49100	6180	17	2	0	
135~R2058	2	10	6	9		49100	6180	17	2	0	
France_Medieval_fra016_France	2	9	6	8		47680	1110	35	2	0	26
95~AED106	1	1	7	9		48300	11900	9	2	0	2
95~AED1119	1	1	7	11		48300	11900	9	2	0	
95~AED204	1	1	7	9		48300	11900	9	2	0	
95~AED432b	1	1	7	9		48300	11900	9	2	0	
95~AED92b	1	1	7	9		48300	11900	9	2	0	25
170~Alh1	1	1	7	10		48580	12200	9	2	0	4
170~Alh3a	1	1	7	10		48580	12200	9	2	0	
44~IND002	1	1	7	12		50850	6360	5	2	0	2
44~IND004	2	10	7	12		50850	6360	5	2	0	
44~IND005	2	10	7	12		50850	6360	5	2	0	2
44~IND007	1	1	7	12		50850	6360	5	2	0	26
44~IND008	1	1	7	12		50850	6360	5	2	0	14
44~IND010	1	1	7	12		50850	6360	5	2	0	
44~IND011	2	10	7	12		50850	6360	5	2	0	2
44~IND012	2	10	7	12		50850	6360	5	2	0	2
44~IND013	1	1	7	12		50850	6360	5	2	0	26
44~IND014	1	1	7	12		50850	6360	5	2	0	6
44~IND015	0	5	7	12		50850	6360	5	2	0	14
44~IND016	1	1	7	12		50850	6360	5	2	0	11
64~ADN002	1	8	7	5		52360	9870	5	2	0	4
64~ADN005	1	8	7	5		52360	9870	5	2	0	9
64~ADN006	1	8	7	5		52360	9870	5	2	0	
64~ADN007	1	8	7	5		52360	9870	5	2	0	13
64~ADN008	1	8	7	5		52360	9870	5	2	0	11
64~ADN011	1	8	7	5		52360	9870	5	2	0	
64~ADN014	1	8	7	5		52360	9870	5	2	0	4
64~ADN015	1	8	7	5		52360	9870	5	2	0	
Germany_Anderten_Saxon_Medieval_ADN010	1	8	7	3		52360	9870	5	2	0	9
171~BIM33	1	1	7	9		49010	12150	9	2	0	
171~BIM37b	1	1	7	12		49010	12150	9	2	0	14
16~Mln11	0	5	7	8		49860	9080	36	2	0	
16~Mln12	0	5	7	8		49860	9080	36	2	0	
16~Mln13	2	10	7	8		49860	9080	36	2	0	
16~Mln14	1	1	7	8		49860	9080	36	2	0	
16~Mln18	1	1	7	8		49860	9080	36	2	0	
16~Mln19	1	1	7	8		49860	9080	36	2	0	
16~Mln2	1	1	7	8		49860	9080	36	2	0	
16~Mln21	0	5	7	8		49860	9080	36	2	0	
16~Mln22	2	10	7	8		49860	9080	36	2	0	
16~Mln24	1	1	7	8		49860	9080	36	2	0	
16~Mln25	1	1	7	8		49860	9080	36	2	0	
16~Mln26	0	5	7	8		49860	9080	36	2	0	
16~Mln27	1	1	7	8		49860	9080	36	2	0	
16~Mln28a	1	1	7	8		49860	9080	36	2	0	
16~Mln31	1	1	7	8		49860	9080	36	2	0	
16~Mln33	0	5	7	8		49860	9080	36	2	0	
16~Mln34a	1	1	7	8		49860	9080	36	2	0	
16~Mln35	0	5	7	8		49860	9080	36	2	0	
16~Mln36	2	10	7	8		49860	9080	36	2	0	
16~Mln38	1	1	7	8		49860	9080	36	2	0	
16~Mln39	2	10	7	8		49860	9080	36	2	0	
16~Mln41	2	10	7	8		49860	9080	36	2	0	
16~Mln42	1	1	7	8		49860	9080	36	2	0	
16~Mln43	1	1	7	8		49860	9080	36	2	0	
16~Mln44	1	1	7	8		49860	9080	36	2	0	
16~Mln45	1	1	7	8		49860	9080	36	2	0	
16~Mln5	2	10	7	8		49860	9080	36	2	0	
16~Mln9	0	5	7	8		49860	9080	36	2	0	
5~116	1	1	7	11		48580	12230	36	2	0	
5~117	1	1	7	11		48580	12230	36	2	0	
5~126	0	5	7	11		48580	12230	36	2	0	
5~135	0	5	7	11		48580	12230	36	2	0	
5~137	1	1	7	11		48580	12230	36	2	0	
5~141	1	1	7	11		48580	12230	36	2	0	
5~145	1	1	7	11		48580	12230	36	2	0	
5~147	1	1	7	11		48580	12230	36	2	0	
5~149	1	1	7	11		48580	12230	36	2	0	
5~153	1	1	7	11		48580	12230	36	2	0	
5~157	0	5	7	11		48580	12230	36	2	0	
5~162	0	5	7	11		48580	12230	36	2	0	
5~163	1	1	7	11		48580	12230	36	2	0	
5~168	0	5	7	11		48580	12230	36	2	0	
5~190	2	10	7	11		48580	12230	36	2	0	
5~215	1	1	7	11		48580	12230	36	2	0	
5~216	0	5	7	11		48580	12230	36	2	0	
5~217	2	10	7	11		48580	12230	36	2	0	
5~219	0	5	7	11		48580	12230	36	2	0	
5~229	0	5	7	11		48580	12230	36	2	0	
5~230	0	5	7	11		48580	12230	36	2	0	
5~231	1	1	7	11		48580	12230	36	2	0	
5~232	2	10	7	11		48580	12230	36	2	0	
5~233	0	5	7	11		48580	12230	36	2	0	
5~235	1	1	7	11		48580	12230	36	2	0	
5~238	0	5	7	11		48580	12230	36	2	0	
5~240	0	5	7	11		48580	12230	36	2	0	
5~242	2	10	7	11		48580	12230	36	2	0	
5~246	1	1	7	11		48580	12230	36	2	0	
5~247	1	1	7	11		48580	12230	36	2	0	
5~249	1	1	7	11		48580	12230	36	2	0	
5~262	1	1	7	11		48580	12230	36	2	0	
5~263	0	5	7	11		48580	12230	36	2	0	
5~264	0	5	7	11		48580	12230	36	2	0	
5~267	1	1	7	11		48580	12230	36	2	0	
5~268	0	5	7	11		48580	12230	36	2	0	
5~279	1	1	7	11		48580	12230	36	2	0	
5~282	1	1	7	11		48580	12230	36	2	0	
5~45	1	1	7	11		48580	12230	36	2	0	
5~72	1	1	7	11		48580	12230	36	2	0	
5~74	1	1	7	11		48580	12230	36	2	0	
5~80	1	1	7	11		48580	12230	36	2	0	
5~82	1	1	7	11		48580	12230	36	2	0	
5~94	1	1	7	11		48580	12230	36	2	0	
5~98	1	1	7	11		48580	12230	36	2	0	
Germany_BavariaLower_Altheim_EarlyMedieval_SiteMean	0	5	7	11	25	48580	12230	36	2	0	
172~2	1	1	7	11	28	48580	12230	36	2	0	
172~3	2	10	7	11	10	48580	12230	36	2	0	
112~ErgDF1	1	1	7	11		48690	12200	36	2	0	
112~ErgDF2	1	1	7	11		48690	12200	36	2	0	
112~ErgDF3	1	1	7	11		48690	12200	36	2	0	
112~ErgDF4	1	1	7	11		48690	12200	36	2	0	
40~11	0	5	7	13		48880	12590	36	2	0	
40~14	0	5	7	13		48880	12590	36	2	0	
40~15	2	10	7	13		48880	12590	36	2	0	
40~19	1	1	7	13		48880	12590	36	2	0	
40~27	0	5	7	13		48880	12590	36	2	0	
40~29	0	5	7	13		48880	12590	36	2	0	
40~4	0	5	7	13		48880	12590	36	2	0	
40~60	2	10	7	13		48880	12590	36	2	0	
40~62	2	10	7	13		48880	12590	36	2	0	
40~70	0	5	7	13		48880	12590	36	2	0	
40~76	2	10	7	13		48880	12590	36	2	0	
40~88	0	5	7	13		48880	12590	36	2	0	
40~99	1	1	7	13		48880	12590	36	2	0	
136~13	0	5	7	13		48880	12590	36	2	0	
136~27	2	10	7	13		48880	12590	36	2	0	
136~37	0	5	7	13		48880	12590	36	2	0	
41~Wh10	0	5	7	12		47840	11140	36	2	0	
41~Wh11	2	10	7	12		47840	11140	36	2	0	
41~Wh16	2	10	7	12		47840	11140	36	2	0	
41~Wh2	1	1	7	12		47840	11140	36	2	0	
41~Wh21	1	1	7	12		47840	11140	36	2	0	
41~Wh4	1	1	7	12		47840	11140	36	2	0	
41~Wh5	0	5	7	12		47840	11140	36	2	0	
41~Wh58	2	10	7	12		47840	11140	36	2	0	
41~Wh59	1	1	7	12		47840	11140	36	2	0	
41~Wh6	1	1	7	12		47840	11140	36	2	0	
41~Wh60	0	5	7	12		47840	11140	36	2	0	
41~Wh61	1	1	7	12		47840	11140	36	2	0	
41~Wh9	0	5	7	12		47840	11140	36	2	0	
47~DRU001	1	8	7	3		52810	8190	5	2	0	
47~DRU002	1	8	7	3		52810	8190	5	2	0	
47~DRU004	1	8	7	3		52810	8190	5	2	0	
47~DRU006	1	8	7	3		52810	8190	5	2	0	
47~DRU007	1	8	7	3		52810	8190	5	2	0	
47~DRU009	1	8	7	3		52810	8190	5	2	0	
47~DRU013	1	8	7	3		52810	8190	5	2	0	
47~DRU015	1	8	7	3		52810	8190	5	2	0	
47~DRU016	1	8	7	3		52810	8190	5	2	0	
47~DRU017	1	8	7	3		52810	8190	5	2	0	
47~DRU018	1	8	7	3		52810	8190	5	2	0	
Germany_Hassleben_Elite-1_R11867	1	1	7	10		51110	11000	17	2	0	
Germany_Hassleben_Elite-2_R11877	1	1	7	10		51110	11000	17	2	0	
113~R11866	2	10	7	10		51110	11000	17	2	0	
113~R11868	1	1	7	10		51110	11000	17	2	0	2
113~R11872	2	10	7	10		51110	11000	17	2	0	14
113~R11873	2	10	7	10		51110	11000	17	2	0	
12~Btb100	1	1	7	12		49900	8510	36	2	0	
12~Btb102	1	1	7	12		49900	8510	36	2	0	
12~Btb104	1	1	7	12		49900	8510	36	2	0	
12~Btb105	1	1	7	12		49900	8510	36	2	0	
12~Btb108	1	1	7	12		49900	8510	36	2	0	
12~Btb111a	2	10	7	12		49900	8510	36	2	0	
12~Btb112	1	1	7	12		49900	8510	36	2	0	
12~Btb158	1	1	7	9		49900	8510	36	2	0	
Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval_Btb161_1	1	1	7	12		49900	8510	36	2	0	
Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval_Btb163_1	1	1	7	12		49900	8510	36	2	0	
12~Btb164	0	5	7	12		49900	8510	36	2	0	
12~Btb165	1	1	7	12		49900	8510	36	2	0	
12~Btb168	1	1	7	12		49900	8510	36	2	0	
12~Btb170	1	1	7	12		49900	8510	36	2	0	
12~Btb172	1	1	7	12		49900	8510	36	2	0	
12~Btb176	1	1	7	11		49900	8510	36	2	0	
12~Btb184	2	10	7	12		49900	8510	36	2	0	
12~Btb188	2	10	7	2		49900	8510	36	2	0	
12~Btb189	1	1	7	12		49900	8510	36	2	0	
12~Btb190	0	5	7	12		49900	8510	36	2	0	
12~Btb192a	2	10	7	12		49900	8510	36	2	0	
12~Btb192b	2	10	7	8		49900	8510	36	2	0	
12~Btb193	0	5	7	12		49900	8510	36	2	0	
12~Btb194	2	10	7	12		49900	8510	36	2	0	
Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval_Btb281_1	0	5	7	12		49900	8510	36	2	0	
12~Btb282	1	1	7	12		49900	8510	36	2	0	
12~Btb397	1	1	7	12		49900	8510	36	2	0	
12~Btb399a	1	1	7	12		49900	8510	36	2	0	
12~Btb399b	1	1	7	12		49900	8510	36	2	0	
12~Btb399c	2	10	7	12		49900	8510	36	2	0	
12~Btb399d	1	1	7	12		49900	8510	36	2	0	
12~Btb399e	2	10	7	12		49900	8510	36	2	0	
12~Btb46	2	10	7	12		49900	8510	36	2	0	
12~Btb58	0	5	7	12		49900	8510	36	2	0	
12~Btb68	1	1	7	12		49900	8510	36	2	0	
12~Btb71	1	1	7	12		49900	8510	36	2	0	
Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval_Btb72_1	1	1	7	12		49900	8510	36	2	0	
12~Btb73	1	1	7	11		49900	8510	36	2	0	
12~Btb78	2	10	7	12		49900	8510	36	2	0	
Germany_Hesse_Darmstadt_Buttelborn_EarlyMedieval_Btb81_1	2	10	7	12		49900	8510	36	2	0	
65~EV1	0	5	7	11		50030	8120	36	2	0	
65~EV2	1	1	7	11		50030	8120	36	2	0	
65~EV3	0	5	7	11		50030	8120	36	2	0	
65~EV4	1	1	7	11		50030	8120	36	2	0	
65~EV5	1	1	7	11		50030	8120	36	2	0	
65~EV6	1	1	7	11		50030	8120	36	2	0	
65~EV7	1	1	7	11		50030	8120	36	2	0	
65~EV8	2	10	7	11		50030	8120	36	2	0	
96~W117	1	1	7	9		50400	8810	36	2	0	
96~W121	1	1	7	9		50400	8810	36	2	0	
96~W126	1	1	7	9		50400	8810	36	2	0	
96~W128	1	1	7	9		50400	8810	36	2	0	
96~W67	1	1	7	9		50400	8810	36	2	0	
114~HID001	1	8	7	7		52280	9710	5	2	0	2
114~HID002	1	8	7	7		52280	9710	5	2	0	2
114~HID003	1	8	7	7		52280	9710	5	2	0	4
114~HID004	1	8	7	7		52280	9710	5	2	0	4
Germany_Issendorf_EarlyMedieval_ISS001	1	8	7	7		53490	9510	5	2	0	
Germany_Liebenau_EarlyMedieval_Saxon_LBU006	1	8	7	7		52610	9090	5	2	0	
97~HVN002	1	8	7	13		53750	12400	5	2	0	
97~HVN004	1	8	7	13		53750	12400	5	2	0	4
97~HVN005	1	8	7	13		53750	12400	5	2	0	4
97~HVN006	1	8	7	13		53750	12400	5	2	0	4
97~HVN010	1	8	7	13		53750	12400	5	2	0	11
137~NIEcap1	1	1	7	12		48540	10230	8	2	0	4
137~NIEcap12c	1	1	7	12		48540	10230	8	2	0	2
137~NIEcap3b	0	5	7	12		48540	10230	8	2	0	14
8~BRC002	1	8	7	9		51440	11200	23	2	0	2
8~BRC004	1	8	7	11		51440	11200	23	2	0	
8~BRC005	2	10	7	9		51440	11200	23	2	0	
8~BRC006	1	8	7	9		51440	11200	23	2	0	
8~BRC008	0	5	7	9		51440	11200	23	2	0	
8~BRC009	1	8	7	9		51440	11200	23	2	0	
8~BRC011	0	5	7	9		51440	11200	23	2	0	
8~BRC012	0	5	7	9		51440	11200	23	2	0	
8~BRC013	1	8	7	9		51440	11200	23	2	0	14
8~BRC014	0	5	7	9		51440	11200	23	2	0	
8~BRC015	1	8	7	9		51440	11200	23	2	0	
8~BRC016	1	8	7	9		51440	11200	23	2	0	
8~BRC018	1	8	7	10		51440	11200	23	2	0	
8~BRC019	1	8	7	9		51440	11200	23	2	0	
8~BRC020	1	8	7	9		51440	11200	23	2	0	
8~BRC021	1	8	7	9		51440	11200	23	2	0	
8~BRC023	0	5	7	9		51440	11200	23	2	0	
8~BRC024	0	5	7	9		51440	11200	23	2	0	
8~BRC025	1	8	7	9		51440	11200	23	2	0	
8~BRC027	1	8	7	9		51440	11200	23	2	0	
8~BRC028	1	8	7	9		51440	11200	23	2	0	
8~BRC029	1	8	7	9		51440	11200	23	2	0	
8~BRC031	1	8	7	9		51440	11200	23	2	0	
8~BRC032	1	8	7	9		51440	11200	23	2	0	
8~BRC033	1	8	7	9		51440	11200	23	2	0	
8~BRC034	1	8	7	9		51440	11200	23	2	0	
8~BRC035	0	5	7	9		51440	11200	23	2	0	
8~BRC036	1	8	7	9		51440	11200	23	2	0	
8~BRC037	1	8	7	9		51440	11200	23	2	0	
8~BRC039	1	8	7	12		51440	11200	23	2	0	
8~BRC047	1	8	7	9		51440	11200	23	2	0	
8~BRC048	1	8	7	9		51440	11200	23	2	0	
8~BRC049	1	8	7	9		51440	11200	23	2	0	
8~BRC052	1	8	7	9		51440	11200	23	2	0	
8~BRC053	1	8	7	9		51440	11200	23	2	0	
8~BRC054	1	8	7	10		51440	11200	23	2	0	
8~BRC055	1	8	7	9		51440	11200	23	2	0	
8~BRC057	1	8	7	9		51440	11200	23	2	0	
8~BRC058	1	8	7	9		51440	11200	23	2	0	
8~BRC059	1	8	7	9		51440	11200	23	2	0	
8~BRC061	1	8	7	9		51440	11200	23	2	0	
8~BRC064	1	8	7	9		51440	11200	23	2	0	
19~DRH006	1	8	7	9		51990	10750	23	2	0	25
19~DRH007	1	8	7	9		51990	10750	23	2	0	
19~DRH008	1	8	7	9		51990	10750	23	2	0	
19~DRH009	1	8	7	9		51990	10750	23	2	0	10
19~DRH010	1	8	7	9		51990	10750	23	2	0	4
19~DRH011	1	8	7	9		51990	10750	23	2	0	25
19~DRH012	1	8	7	9		51990	10750	23	2	0	14
19~DRH013	1	8	7	9		51990	10750	23	2	0	11
19~DRH014	1	8	7	13		51990	10750	23	2	0	
19~DRH015	1	8	7	9		51990	10750	23	2	0	
19~DRH017	1	8	7	9		51990	10750	23	2	0	2
19~DRH018	1	8	7	9		51990	10750	23	2	0	
19~DRH020	1	8	7	9		51990	10750	23	2	0	
19~DRH021	1	8	7	9		51990	10750	23	2	0	4
19~DRH022	0	5	7	9		51990	10750	23	2	0	
19~DRH023	0	5	7	9		51990	10750	23	2	0	
19~DRH024	1	8	7	9		51990	10750	23	2	0	11
19~DRH025	1	8	7	9		51990	10750	23	2	0	
19~DRH026	1	8	7	9		51990	10750	23	2	0	26
19~DRH027	1	8	7	9		51990	10750	23	2	0	
19~DRH029	1	8	7	9		51990	10750	23	2	0	
19~DRH030	1	8	7	9		51990	10750	23	2	0	
19~DRH031	1	8	7	9		51990	10750	23	2	0	
19~DRH046	1	8	7	9		51990	10750	23	2	0	2
19~DRH047	1	8	7	9		51990	10750	23	2	0	11
19~DRH057	1	8	7	9		51990	10750	23	2	0	4
23~OBM001	1	8	7	9		51160	11670	23	2	0	
23~OBM002	1	8	7	9		51160	11670	23	2	0	
23~OBM004	1	8	7	9		51160	11670	23	2	0	
23~OBM005	1	8	7	9		51160	11670	23	2	0	11
23~OBM006	1	8	7	9		51160	11670	23	2	0	
23~OBM007	1	8	7	9		51160	11670	23	2	0	4
23~OBM010	1	8	7	9		51160	11670	23	2	0	
23~OBM011	1	8	7	9		51160	11670	23	2	0	14
23~OBM012	1	8	7	9		51160	11670	23	2	0	11
23~OBM013	1	8	7	9		51160	11670	23	2	0	1
23~OBM014	1	8	7	9		51160	11670	23	2	0	
23~OBM018	1	8	7	9		51160	11670	23	2	0	
23~OBM020	1	8	7	9		51160	11670	23	2	0	
23~OBM021	1	8	7	9		51160	11670	23	2	0	2
23~OBM022	1	8	7	9		51160	11670	23	2	0	
23~OBM023	1	8	7	9		51160	11670	23	2	0	4
23~OBM024	1	8	7	9		51160	11670	23	2	0	
23~OBM025	1	8	7	9		51160	11670	23	2	0	4
23~OBM050	1	8	7	9		51160	11670	23	2	0	11
23~OBM053	1	8	7	9		51160	11670	23	2	0	4
23~OBM054	1	8	7	9		51160	11670	23	2	0	4
42~RTW002	0	5	7	9		51080	11830	23	2	0	1
42~RTW003	0	5	7	9		51080	11830	23	2	0	1
42~RTW004	0	5	7	9		51080	11830	23	2	0	
42~RTW007	1	8	7	9		51080	11830	23	2	0	
42~RTW008	1	8	7	9		51080	11830	23	2	0	
42~RTW009	1	8	7	9		51080	11830	23	2	0	
42~RTW010	1	8	7	9		51080	11830	23	2	0	
42~RTW011	2	10	7	9		51080	11830	23	2	0	
42~RTW012	2	10	7	9		51080	11830	23	2	0	4
42~RTW014	1	8	7	9		51080	11830	23	2	0	
42~RTW015	1	8	7	9		51080	11830	23	2	0	
42~RTW016	1	8	7	9		51080	11830	23	2	0	
42~RTW017	1	8	7	9		51080	11830	23	2	0	4
80~STR220c	1	1	7	9		48890	12570	9	2	0	
80~STR316b	1	1	7	9		48890	12570	9	2	0	2
80~STR355c	1	1	7	11		48890	12570	9	2	0	
80~STR393b	1	1	7	9		48890	12570	9	2	0	25
80~STR480	1	1	7	11		48890	12570	9	2	0	
80~STR486	1	1	7	9		48890	12570	9	2	0	11
Greece_Achaia_LateAntiquity_ImperialRoman_I7833	3	12	8	6		38120	23950	3	2	0	0
173~1	3	12	8	13		37800	22870	37	2	0	
173~3	3	12	8	4		37800	22870	37	2	0	
9~AHPS203W	0	0	9	5		47320	18240	38	2	0	
9~AHPS206W	0	0	9	5		47320	18240	38	2	0	
9~AHPS207W	0	0	9	5		47320	18240	38	2	0	
9~AHPS209W	0	0	9	5		47320	18240	38	2	0	
9~AHPS220W	0	0	9	8		46830	18830	38	2	0	
9~AHPS221W	0	0	9	3		46830	18830	38	2	0	
9~AHPS229W	0	0	9	12		47350	18330	38	2	0	
9~AHPS231W	0	0	9	8		47350	18330	38	2	0	
9~KUP014	0	0	9	12		47080	19240	39	2	0	11
9~KUP020	4	13	9	12		47080	19240	39	2	0	
9~KUP021	0	0	9	12		47080	19240	39	2	0	1
9~RKF026	0	0	9	12		47080	20230	39	2	0	1
9~RKF051	1	1	9	12		47080	20230	39	2	0	
9~RKF208	0	0	9	12		47080	20230	39	2	0	
9~RKF245	1	1	9	12		47080	20230	39	2	0	6
9~RKF246	1	1	9	12		47080	20230	39	2	0	
9~RKF247	1	1	9	12		47080	20230	39	2	0	13
9~RKF248	1	1	9	12		47080	20230	39	2	0	20
9~RKF250	0	0	9	12		47080	20230	39	2	0	
9~RKF253	0	0	9	12		47080	20230	39	2	0	2
9~RKF255	0	0	9	12		47080	20230	39	2	0	14
9~RKF259	0	0	9	12		47080	20230	39	2	0	
9~RKF260	1	1	9	12		47080	20230	39	2	0	
9~RKF262	0	0	9	12		47080	20230	39	2	0	30
9~RKF263	0	0	9	12		47080	20230	39	2	0	2
9~RKF271	1	1	9	12		47080	20230	39	2	0	
9~RKF272	0	0	9	12		47080	20230	39	2	0	
9~RKF274	1	1	9	12		47080	20230	39	2	0	11
9~RKF275	1	1	9	12		47080	20230	39	2	0	11
9~RKF276	0	0	9	12		47080	20230	39	2	0	
9~RKF278	0	0	9	12		47080	20230	39	2	0	
9~RKO002	1	1	9	12		47080	20230	39	2	0	11
9~RKO005	0	0	9	12		47080	20230	39	2	0	14
9~RKO007	4	13	9	12		47080	20230	39	2	0	11
9~RKO012	1	1	9	12		47080	20230	39	2	0	20
9~RKO013	4	13	9	12		47080	20230	39	2	0	
9~RKO014	0	0	9	12		47080	20230	39	2	0	
9~RKO015	0	0	9	12		47080	20230	39	2	0	28
9~RKO016	1	1	9	12		47080	20230	39	2	0	1
9~RKO019	0	0	9	12		47080	20230	39	2	0	3
9~RKO021	1	1	9	12		47080	20230	39	2	0	20
9~SiteMean	1	1	9	12	6	47080	20230	39	2	0	31
Hungary_Avar-1_I1881	0	0	9	8		46790	17780	40	2	0	11
Hungary_Avar-2_I1892	0	0	9	11		47490	18660	40	2	0	1
Hungary_Avar-5_AV1	4	13	9	12		46280	17850	2	2	0	2
49~111	1	1	9	9		46810	17780	41	2	0	
49~143	0	0	9	9		46810	17780	41	2	0	
49~144	0	0	9	9		46810	17780	41	2	0	
49~146	1	1	9	9		46810	17780	41	2	0	
49~148	0	0	9	9		46810	17780	41	2	0	
49~149	1	1	9	9		46810	17780	41	2	0	
49~150	1	1	9	9		46810	17780	41	2	0	
49~267	1	1	9	9		46810	17780	41	2	0	
49~268	1	1	9	9		46810	17780	41	2	0	
49~269	1	1	9	9		46810	17780	41	2	0	
50~CSK-101	1	1	9	13		46600	19650	10	2	0	
50~CSK-126	1	1	9	13		46600	19650	10	2	0	
50~CSK-127	1	1	9	7		46600	19650	10	2	0	
50~CSK-135	1	1	9	13		46600	19650	10	2	0	
50~CSK-137	0	0	9	13		46600	19650	10	2	0	
50~CSK-18	1	1	9	13		46600	19650	10	2	0	
50~CSK-25	0	0	9	10		46600	19650	10	2	0	
50~CSK-61	0	0	9	13		46600	19650	10	2	0	
50~CSK-9	1	1	9	7		46600	19650	10	2	0	
50~SZB-1	1	1	9	13		46600	19650	10	2	0	
98~TMA-10	1	1	9	13		46600	19650	10	2	0	
98~TMA-2	1	1	9	13		46600	19650	10	2	0	
98~TMA-36	1	1	9	6		46600	19650	10	2	0	
98~TMA-8	1	1	9	13		46600	19650	10	2	0	
98~TMA-9	1	1	9	6		46600	19650	10	2	0	
25~KDS-260	1	1	9	6		46600	19650	10	2	0	
25~MDH-209	4	13	9	7		46600	19650	10	2	0	
25~MDH-249	1	1	9	13		46600	19650	10	2	0	
25~MDH-265	1	1	9	13		46600	19650	10	2	0	
25~MDH-28	1	1	9	7		46600	19650	10	2	0	
25~MDH-291	0	0	9	7		46600	19650	10	2	0	
25~MDH-342	1	1	9	7		46600	19650	10	2	0	
25~MDH-357	1	1	9	13		46600	19650	10	2	0	
25~MDH-405	1	1	9	7		46600	19650	10	2	0	
25~MDH-410	1	1	9	13		46600	19650	10	2	0	
25~MDH-444	0	0	9	7		46600	19650	10	2	0	
25~MDH-462	0	0	9	13		46600	19650	10	2	0	
25~MDH-48	1	1	9	7		46600	19650	10	2	0	
25~MDH-483	1	1	9	13		46600	19650	10	2	0	
25~MDH-514	1	1	9	13		46600	19650	10	2	0	
25~MDH-82	4	13	9	13		46600	19650	10	2	0	
25~MDH-84	1	1	9	13		46600	19650	10	2	0	
25~RAK-115	1	1	9	13		46600	19650	10	2	0	
25~RAK-136	1	1	9	13		46600	19650	10	2	0	
25~RAK-251	1	1	9	6		46600	19650	10	2	0	
174~KM-1005	1	1	9	13		46600	19650	10	2	0	
174~KM-3679	1	1	9	7		46600	19650	10	2	0	
28~A1820	5	14	9	8		47080	19240	42	2	0	22
28~A1821	5	14	9	8		47080	19240	42	2	0	22
28~A1822	5	14	9	8		47080	19240	42	2	0	22
28~CSB-9	4	13	9	12		46710	20250	43	2	0	
28~I18184	0	0	9	12		47200	20320	42	2	0	4
28~I18185	0	0	9	12		47200	20320	42	2	0	
28~MS-43	0	0	9	8		46330	19530	43	2	0	
28~RKF069	0	0	9	12		47080	20230	39	2	0	
28~RKF115	0	0	9	8		47080	20230	39	2	0	1
28~RKF183	1	1	9	8		47080	20230	39	2	0	11
28~SiteMean	4	13	9	8	2	47080	20230	39	2	0	32
Hungary_EarlyAvar_SiteMean_2	5	14	9	8	2	47080	20230	39	2		33
28~SSD-17	0	0	9	8		46290	19100	43	2	0	
28~SSD-58	0	0	9	8		46290	19100	43	2	0	
28~SZF-181	4	13	9	2		46340	20120	43	2	0	
28~SZF-26	0	0	9	2		46340	20120	43	2	0	33
28~SZF-371	0	0	9	2		46340	20120	43	2	0	
28~SZF-43	0	0	9	8		46340	20120	43	2	0	33
28~SZK-102	0	0	9	8		46230	20260	43	2	0	1
28~SZOD1-829	1	1	9	2		46720	20320	43	2	0	1
Hungary_EarlyAvar-2_A1825	1	1	9	8		45950	18700	42	2	0	
66~ALT-77	0	0	9	8		47510	20120	43	2	0	9
66~KPM-14	0	0	9	8		46750	19440	43	2	0	3
66~RKF054	0	0	9	8		47080	20230	39	2	0	11
66~RKF057	0	0	9	8		47080	20230	39	2	0	
66~RKF134	4	13	9	8		47080	20230	39	2	0	
66~RKF188	4	13	9	8		47080	20230	39	2	0	
66~RKF224	1	1	9	8		47080	20230	39	2	0	5
66~SiteMean	0	0	9	8	9	47080	20230	39	2	0	34
81~A181013	1	1	9	10		46860	19720	42	2	0	
81~A181014	1	1	9	10		46860	19720	42	2	0	5
81~A181015	1	1	9	10		46860	19720	42	2	0	11
81~A181016	1	1	9	10		46860	19720	42	2	0	11
81~A181017	1	1	9	10		46860	19720	42	2	0	11
81~A181020	1	1	9	10		46860	19720	42	2	0	
51~FVD001	1	1	9	10		46750	17560	41	2	0	
51~FVD002	1	1	9	10		46750	17560	41	2	0	
51~FVD004	4	13	9	10		46750	17560	41	2	0	
51~FVD005	1	1	9	10		46750	17560	41	2	0	
51~FVD006	0	0	9	10		46750	17560	41	2	0	
51~FVD007	0	0	9	10		46750	17560	41	2	0	
51~FVD009	0	0	9	10		46750	17560	41	2	0	
51~FVD011	0	0	9	10		46750	17560	41	2	0	
51~FVD012	1	1	9	10		46750	17560	41	2	0	
51~FVD013	1	1	9	10		46750	17560	41	2	0	
Hungary_Gyirmot_Avar_Gyirmot_18	4	13	9	2		47640	17570	44	2	0	
37~01	0	0	9	11		47640	17570	44	2	0	
37~02	1	1	9	11		47640	17570	44	2	0	
37~03	0	0	9	11		47640	17570	44	2	0	
37~09	0	0	9	11		47640	17570	44	2	0	
37~10	1	1	9	11		47640	17570	44	2	0	
37~11	0	0	9	11		47640	17570	44	2	0	
37~14	0	0	9	11		47640	17570	44	2	0	
37~22	0	0	9	11		47640	17570	44	2	0	
37~23	1	1	9	11		47640	17570	44	2	0	
37~25	1	1	9	11		47640	17570	44	2	0	
37~26	1	1	9	11		47640	17570	44	2	0	
37~27	1	1	9	11		47640	17570	44	2	0	
37~30	0	0	9	11		47640	17570	44	2	0	
37~32	0	0	9	11		47640	17570	44	2	0	
175~1	1	1	9	11		47640	17570	44	2	0	
175~2	1	1	9	11		47640	17570	44	2	0	
17~02	0	0	9	7		47690	17630	44	2	0	
17~04	0	0	9	7		47690	17630	44	2	0	
17~07	0	0	9	7		47690	17630	44	2	0	
17~09	0	0	9	7		47690	17630	44	2	0	
17~10	0	0	9	7		47690	17630	44	2	0	
17~12	0	0	9	7		47690	17630	44	2	0	
17~15	0	0	9	7		47690	17630	44	2	0	
17~16	0	0	9	7		47690	17630	44	2	0	
17~17	0	0	9	7		47690	17630	44	2	0	
17~18	1	1	9	7		47690	17630	44	2	0	
17~19	0	0	9	7		47690	17630	44	2	0	
17~22	0	0	9	7		47690	17630	44	2	0	
17~23	0	0	9	7		47690	17630	44	2	0	
17~28	0	0	9	7		47690	17630	44	2	0	
17~32	0	0	9	7		47690	17630	44	2	0	
17~33	0	0	9	7		47690	17630	44	2	0	
17~34	0	0	9	7		47690	17630	44	2	0	
17~35-A	0	0	9	7		47690	17630	44	2	0	
17~38	0	0	9	7		47690	17630	44	2	0	
17~39-A	0	0	9	6		47690	17630	44	2	0	
17~43	0	0	9	7		47690	17630	44	2	0	
17~45	0	0	9	7		47690	17630	44	2	0	
17~47	1	1	9	7		47690	17630	44	2	0	
17~49	1	1	9	7		47690	17630	44	2	0	
17~50	0	0	9	7		47690	17630	44	2	0	
17~58	0	0	9	7		47690	17630	44	2	0	
17~60	0	0	9	7		47690	17630	44	2	0	
17~61	0	0	9	7		47690	17630	44	2	0	
82~GYS010	1	1	9	7		47690	17630	44	2	0	
82~GYS020	0	0	9	7		47690	17630	44	2	0	
82~GYS022	0	0	9	7		47690	17630	44	2	0	
82~GYS059	0	0	9	7		47690	17630	44	2	0	
82~GYS061	0	0	9	7		47690	17630	44	2	0	
82~GYS063	0	0	9	7		47690	17630	44	2	0	
38~1	0	0	9	9		46630	17710	41	2	0	
38~10	1	1	9	9		46630	17710	41	2	0	
38~13	1	1	9	9		46630	17710	41	2	0	
38~15	1	1	9	9		46630	17710	41	2	0	
38~16	1	1	9	9		46630	17710	41	2	0	
38~17	0	0	9	9		46630	17710	41	2	0	
38~18	1	1	9	9		46630	17710	41	2	0	
38~19	1	1	9	9		46630	17710	41	2	0	
38~20	1	1	9	9		46630	17710	41	2	0	
38~21	0	0	9	9		46630	17710	41	2	0	
38~22	0	0	9	9		46630	17710	41	2	0	
38~24	1	1	9	9		46630	17710	41	2	0	
38~4	1	1	9	9		46630	17710	41	2	0	
38~5	0	0	9	9		46630	17710	41	2	0	
Hungary_HajduBihar_Transtisza_EarlyAvar_I16750	0	0	9	8		47700	21500	42	2	0	1
Hungary_HajduBihar_Transtisza_LateAvar_I16743	0	0	9	5		47560	21550	42	2	0	
138~HNF016	1	1	9	11		47860	21360	45	2	0	5
138~HNF019	1	1	9	11		47860	21360	45	2	0	35
138~HNF052	1	1	9	11		47860	21360	45	2	0	
6~03	0	0	9	11		47620	16790	44	2	0	
6~05	1	1	9	11		47620	16790	44	2	0	
6~06	1	1	9	11		47620	16790	44	2	0	
6~07	1	1	9	11		47620	16790	44	2	0	
6~08	0	0	9	11		47620	16790	44	2	0	
6~11	0	0	9	11		47620	16790	44	2	0	
6~13	0	0	9	11		47620	16790	44	2	0	
6~14	0	0	9	11		47620	16790	44	2	0	
6~15	1	1	9	11		47620	16790	44	2	0	
6~17	0	0	9	11		47620	16790	44	2	0	
6~19	1	1	9	11		47620	16790	44	2	0	
6~20	1	1	9	11		47620	16790	44	2	0	
6~22	0	0	9	11		47620	16790	44	2	0	
6~24	0	0	9	11		47620	16790	44	2	0	
6~25	1	1	9	9		47620	16790	44	2	0	
6~26	1	1	9	11		47620	16790	44	2	0	
6~28	1	1	9	11		47620	16790	44	2	0	
6~29	1	1	9	11		47620	16790	44	2	0	
6~30	1	1	9	11		47620	16790	44	2	0	
6~35	1	1	9	11		47620	16790	44	2	0	
6~37	1	1	9	11		47620	16790	44	2	0	
6~39	0	0	9	11		47620	16790	44	2	0	
6~42	0	0	9	9		47620	16790	44	2	0	
6~43	0	0	9	11		47620	16790	44	2	0	
6~44	0	0	9	11		47620	16790	44	2	0	
6~47	0	0	9	11		47620	16790	44	2	0	
6~48	0	0	9	11		47620	16790	44	2	0	
6~49	0	0	9	11		47620	16790	44	2	0	
6~52	0	0	9	11		47620	16790	44	2	0	
6~54	1	1	9	11		47620	16790	44	2	0	
6~56	0	0	9	11		47620	16790	44	2	0	
6~58	1	1	9	11		47620	16790	44	2	0	
6~59	0	0	9	11		47620	16790	44	2	0	
6~60	1	1	9	11		47620	16790	44	2	0	
6~61	1	1	9	9		47620	16790	44	2	0	
6~63	0	0	9	11		47620	16790	44	2	0	
6~67	1	1	9	11		47620	16790	44	2	0	
6~70	1	1	9	11		47620	16790	44	2	0	
6~72	1	1	9	11		47620	16790	44	2	0	
6~74	0	0	9	11		47620	16790	44	2	0	
6~76	0	0	9	11		47620	16790	44	2	0	
6~77	1	1	9	11		47620	16790	44	2	0	
6~78	1	1	9	9		47620	16790	44	2	0	
6~80	1	1	9	9		47620	16790	44	2	0	
6~81	1	1	9	11		47620	16790	44	2	0	
Hungary_Hegyko_Langobard_SiteMean	0	0	9	11	5	47620	16790	44	2	0	
Hungary_Hegyko_Langobard_SiteMean_2	1	1	9	9	19	47620	16790	44	2	0	
Hungary_Heves_LateAvar_I16751	0	0	9	3		47770	20020	42	2	0	
115~CSB-3	1	1	9	7		46710	20250	43	2	0	6
115~SEI-5	1	1	9	10		46490	20130	43	2	0	23
115~SEI-6	1	1	9	10		46490	20130	43	2	0	
115~SZLA-646	1	1	9	6		48230	20450	43	2	0	
Hungary_Kiskundorozsma_MigrationPeriod_Sarmatian_CGG_2_021924	1	1	9	13		46060	19270	22	2	0	9
73~442	1	1	9	11		47640	17370	44	2	0	
73~444	1	1	9	11		47640	17370	44	2	0	
73~447	1	1	9	11		47640	17370	44	2	0	
73~448	0	0	9	11		47640	17370	44	2	0	
73~449	1	1	9	11		47640	17370	44	2	0	
73~450	0	0	9	11		47640	17370	44	2	0	
73~558	1	1	9	11		47640	17370	44	2	0	
176~KUP002	5	14	9	8		47060	19280	39	2	0	22
176~KUP025	5	14	9	8		47060	19280	39	2	0	
11~ALT-369	0	0	9	5		47510	20120	43	2	0	
11~ALT-412	0	0	9	5		47510	20120	43	2	0	
11~ALT-414	0	0	9	5		47510	20120	43	2	0	
11~ALT-596	0	0	9	5		47510	20120	43	2	0	
11~ARK-14	1	1	9	5		47590	21050	43	2	0	20
11~ARK-38	0	0	9	2		47590	21050	43	2	0	
11~ARK-43	0	0	9	3		47590	21050	43	2	0	
11~HH-22	0	0	9	2		46540	19130	43	2	0	11
11~I16752	0	0	9	3		47770	20020	42	2	0	6
11~I16753	1	1	9	3		47770	20020	42	2	0	6
11~I16759	0	0	9	3		46200	18730	42	2	0	6
11~JHT-30	0	0	9	1		47520	20140	43	2	0	20
11~KFJ054	5	14	9	5		46750	19740	39	2	0	
11~KK1-251	0	0	9	2		46380	20090	43	2	0	1
11~KK1-252	0	0	9	2		46380	20090	43	2	0	1
11~KK1-368	0	0	9	3		46380	20090	43	2	0	
11~KK1-541	0	0	9	2		46380	20090	43	2	0	1
11~KUP007	0	0	9	5		47080	19240	39	2	0	
11~KUP017	0	0	9	5		47080	19240	39	2	0	
11~KUP018	0	0	9	5		47080	19240	39	2	0	
11~OBT-108	0	0	9	2		46650	20720	43	2	0	
11~OBT-3	1	1	9	3		46650	20720	43	2	0	23
11~RKC013	0	0	9	5		47080	20230	39	2	0	
11~RKC041	0	0	9	3		47080	20230	39	2	0	1
11~RKC049	0	0	9	3		47080	20230	39	2	0	
11~RKF151	0	0	9	5		47080	20230	39	2	0	
11~RKF169	0	0	9	5		47080	20230	39	2	0	
11~SZK-130	0	0	9	3		46230	20260	43	2	0	1
11~SZKT-265	0	0	9	3		46560	20570	43	2	0	1
11~SZKT-311	0	0	9	2		46560	20570	43	2	0	1
11~SZKT-70	0	0	9	3		46560	20570	43	2	0	1
11~SZKT-89	0	0	9	2		46560	20570	43	2	0	
11~TMH-1273	1	1	9	2		47740	20750	43	2	0	
11~TMH-199	1	1	9	3		47740	20750	43	2	0	1
11~TMH-509	1	1	9	5		47740	20750	43	2	0	11
11~TMH-798	1	1	9	5		47740	20750	43	2	0	11
32~SZ11	1	1	9	11		46280	17850	2	2	0	4
32~SZ12	1	1	9	11		46280	17850	2	2	0	5
32~SZ13	1	1	9	9		46280	17850	2	2	0	5
32~SZ14	1	1	9	11		46280	17850	2	2	0	5
32~SZ15	1	1	9	11		46280	17850	2	2	0	24
32~SZ16	1	1	9	11		46280	17850	2	2	0	2
32~SZ2	1	1	9	11		46280	17850	2	2	0	4
32~SZ23	1	1	9	11		46280	17850	2	2	0	4
32~SZ25	1	1	9	11		46280	17850	2	2	0	
32~SZ3	1	1	9	11		46280	17850	2	2	0	5
32~SZ30	1	1	9	11		46280	17850	2	2	0	
32~SZ38	1	1	9	11		46280	17850	2	2	0	
32~SZ4	1	1	9	11		46280	17850	2	2	0	2
32~SZ41	1	1	9	11		46280	17850	2	2	0	36
32~SZ42	1	1	9	11		46280	17850	2	2	0	13
32~SZ5	1	1	9	11		46280	17850	2	2	0	25
32~SZ9	1	1	9	11		46280	17850	2	2	0	35
57~021896	1	1	9	6		46060	19270	22	2	0	
57~021897	1	1	9	6		46060	19270	22	2	0	1
57~021898	1	1	9	6		46060	19270	22	2	0	
57~021908	1	1	9	7		46060	19270	22	2	0	19
57~021909	1	1	9	7		46060	19270	22	2	0	
57~021912	0	0	9	7		46060	19270	22	2	0	33
57~021913	1	1	9	7		46060	19270	22	2	0	
57~021916	0	0	9	6		46060	19270	22	2	0	
57~021917	1	1	9	6		46060	19270	22	2	0	19
67~260-B	1	1	9	12		47620	17610	44	2	0	
67~262	1	1	9	11		47620	17610	44	2	0	
67~272	1	1	9	9		47620	17610	44	2	0	
67~285	0	0	9	11		47620	17610	44	2	0	
67~289	1	1	9	11		47620	17610	44	2	0	
67~296	1	1	9	11		47620	17610	44	2	0	
67~401	1	1	9	11		47620	17610	44	2	0	
67~408	1	1	9	11		47620	17610	44	2	0	
24~ALT-224	0	0	9	2		47510	20120	43	2	0	13
24~HH-102	0	0	9	2		46540	19130	43	2	0	
24~HNJ004	0	0	9	2		47840	21420	39	2	0	
24~HNJ025	0	0	9	2		47840	21420	39	2	0	1
24~KDA-485	0	0	9	2		46380	20090	43	2	0	3
24~KDA-517	0	0	9	2		46380	20090	43	2	0	14
24~KPM-23	0	0	9	2		46750	19440	43	2	0	3
24~MT-17	0	0	9	2		46100	19380	43	2	0	20
24~PV-116	0	0	9	3		46300	20860	43	2	0	
24~RKC003	0	0	9	5		47080	20230	39	2	0	1
24~SSD-144	0	0	9	2		46290	19100	43	2	0	1
24~SSD-151	0	0	9	2		46290	19100	43	2	0	11
24~SSD-198	0	0	9	2		46290	19100	43	2	0	3
24~SZK-180	0	0	9	2		46230	20260	43	2	0	2
24~SZK-83	0	0	9	2		46230	20260	43	2	0	1
24~SZM-24	0	0	9	2		46400	20270	43	2	0	11
24~SZM-255	0	0	9	2		46400	20270	43	2	0	29
24~SZM-259	0	0	9	8		46400	20270	43	2	0	1
24~SZM-38	0	0	9	8		46400	20270	43	2	0	11
24~TMH-388	1	1	9	2		47740	20750	43	2	0	23
24~TMH-756	0	0	9	2		47740	20750	43	2	0	
83~ALT-442	0	0	9	2		47510	20120	43	2	0	1
83~JHT-154	0	0	9	2		47520	20140	43	2	0	20
83~KD-29	0	0	9	3		46600	20740	43	2	0	
83~KFJ016	5	14	9	3		46750	19740	39	2	0	22
83~KFJ044	5	14	9	3		46750	19740	39	2	0	22
83~RKC026	0	0	9	3		47080	20230	39	2	0	9
Hungary_PusztataskonyLedenceI_Hunnic-1_PTL013	5	14	9	9		47460	20510	45	2	0	
177~PTL002	1	1	9	9		47460	20510	45	2	0	
177~PTL004	1	1	9	9		47460	20510	45	2	0	
Hungary_Roman_Transtisza_Sarmatian_I20802	0	0	9	4		47350	21570	42	2	0	1
Hungary_Sarm_RKF280	1	1	9	4		47090	20230	39	2	0	11
139~MM2-215	1	1	9	13		46800	19800	10	2	0	
139~RBR-118	1	1	9	13		46800	19800	10	2	0	
139~TD-SZ	0	0	9	13		46800	19800	10	2	0	
Hungary_Szeleste_Langobard_SiteMean	0	0	9	11	13	47310	16830	44	2	0	
Hungary_Szeleste_Langobard_SiteMean_2	1	1	9	11	30	47310	16830	44	2	0	
7~370-1	1	1	9	11		47310	16830	44	2	0	
7~370-2	1	1	9	11		47310	16830	44	2	0	
7~373	1	1	9	11		47310	16830	44	2	0	
7~374	1	1	9	11		47310	16830	44	2	0	
7~375	1	1	9	11		47310	16830	44	2	0	
7~386	1	1	9	9		47310	16830	44	2	0	
7~388	1	1	9	11		47310	16830	44	2	0	
7~390	0	0	9	11		47310	16830	44	2	0	
7~392	1	1	9	9		47310	16830	44	2	0	
7~393	0	0	9	11		47310	16830	44	2	0	
7~395	0	0	9	11		47310	16830	44	2	0	
7~396	0	0	9	11		47310	16830	44	2	0	
7~397	1	1	9	11		47310	16830	44	2	0	
7~398	0	0	9	11		47310	16830	44	2	0	
7~406	0	0	9	11		47310	16830	44	2	0	
7~427	1	1	9	11		47310	16830	44	2	0	
7~432-1	1	1	9	11		47310	16830	44	2	0	
7~433-1	1	1	9	11		47310	16830	44	2	0	
7~437-1	1	1	9	11		47310	16830	44	2	0	
7~437-2	1	1	9	11		47310	16830	44	2	0	
7~441	1	1	9	11		47310	16830	44	2	0	
7~461	0	0	9	11		47310	16830	44	2	0	
7~468	1	1	9	11		47310	16830	44	2	0	
7~473	1	1	9	9		47310	16830	44	2	0	
7~474	1	1	9	9		47310	16830	44	2	0	
7~486	1	1	9	11		47310	16830	44	2	0	
7~491	0	0	9	11		47310	16830	44	2	0	
7~495	0	0	9	11		47310	16830	44	2	0	
7~498	0	0	9	11		47310	16830	44	2	0	
7~501-1	1	1	9	11		47310	16830	44	2	0	
7~511	0	0	9	11		47310	16830	44	2	0	
7~534	0	0	9	11		47310	16830	44	2	0	
7~535	1	1	9	11		47310	16830	44	2	0	
7~548	0	0	9	11		47310	16830	44	2	0	
7~594	1	1	9	11		47310	16830	44	2	0	
7~598-1	1	1	9	11		47310	16830	44	2	0	
7~598-2	0	0	9	11		47310	16830	44	2	0	
7~951	1	1	9	11		47310	16830	44	2	0	
7~953	0	0	9	11		47310	16830	44	2	0	
7~954	0	0	9	11		47310	16830	44	2	0	
7~956	1	1	9	11		47310	16830	44	2	0	
7~957	1	1	9	11		47310	16830	44	2	0	
7~959	0	0	9	11		47310	16830	44	2	0	
7~960	1	1	9	11		47310	16830	44	2	0	
7~963	1	1	9	11		47310	16830	44	2	0	
Hungary_TiszagyendaBuszerzo_Hunnic-1_TGB023	5	14	9	9		47380	20510	45	2	0	20
178~TGH010	5	14	9	9		47380	20510	45	2	0	
178~TGH068	5	14	9	9		47380	20510	45	2	0	
Hungary_TiszagyendaLakhatom_Hunnic-2_TGH019	1	1	9	9		47380	20510	45	2	0	
179~KAP-2	1	1	9	10		47000	18000	10	2	0	
179~PM-5	1	1	9	10		47000	18000	10	2	0	
74~A181021	1	1	9	7		47860	21360	42	2	0	
74~A181022	0	0	9	7		47860	21360	42	2	0	
74~A181023	1	1	9	7		47860	21360	42	2	0	2
74~A181024	0	0	9	7		47860	21360	42	2	0	
74~A181025	1	1	9	7		47860	21360	42	2	0	14
74~A181026	1	1	9	7		47860	21360	42	2	0	
74~A181028	1	1	9	7		47860	21360	42	2	0	20
Hungary_Transtisza_EMSarmatian_HVF-8	4	13	9	4		47000	20800	10	2	0	
99~MEM-2	1	1	9	9		47000	20800	10	2	0	
99~NKL-1038	1	1	9	10		47000	20800	10	2	0	
99~NKL-899	0	0	9	6		47000	20800	10	2	0	
99~OFU-190	1	1	9	9		47000	20800	10	2	0	
99~OFU-191	1	1	9	10		47000	20800	10	2	0	
Hungary_Transtisza_Hun-Avar_OFU-422	1	1	9	8		47000	20800	10	2	0	
43~CSO-502	0	0	9	13		47000	20800	10	2	0	
43~CSO-507	1	1	9	13		47000	20800	10	2	0	
43~CSO-526	1	1	9	13		47000	20800	10	2	0	
43~MM2-245	1	1	9	13		47000	20800	10	2	0	
43~OFU-138	0	0	9	13		47000	20800	10	2	0	
43~OFU-15	1	1	9	13		47000	20800	10	2	0	
43~OFU-26	1	1	9	13		47000	20800	10	2	0	
43~OFU-93	1	1	9	13		47000	20800	10	2	0	
43~SPT-23	0	0	9	6		47000	20800	10	2	0	
43~TIV-13	1	1	9	6		47000	20800	10	2	0	
43~TIV-17	0	0	9	13		47000	20800	10	2	0	
43~TIV-6	1	1	9	13		47000	20800	10	2	0	
43~TIV-9	0	0	9	13		47000	20800	10	2	0	
Hungary_Transtisza_MLSarmatian_PLG-4	0	0	9	13		47000	20800	10	2	0	
Hungary_Transtisza_Sarmatian-Avar_OFU-168	0	0	9	8		47000	20800	10	2	0	
Ireland_Viking_VK545	1	7	28	3		53340	-6270	29	2	0	26
84~S20	0	2	10	5		42400	13310	11	2	0	
84~S21	0	2	10	5		42400	13310	11	2	0	
84~S29	0	2	10	5		42400	13310	11	2	0	
84~S31	0	2	10	5		42400	13310	11	2	0	
84~S38	0	2	10	5		42400	13310	11	2	0	
84~S61	0	2	10	5		42400	13310	11	2	0	
Italy_Abruzzo_Amiternum_Santa_Maria_in_Civitate_Roman_Imperial_ASM_S66	0	2	10	13		42400	13310	11	2	0	
85~VEN005	0	2	10	2		40970	15830	13	2	0	
85~VEN009	0	2	10	2		40970	15830	13	2	0	
85~VEN010	0	2	10	2		40970	15830	13	2	0	36
85~VEN013	0	2	10	2		40970	15830	13	2	0	9
85~VEN015	0	2	10	2		40970	15830	13	2	0	
85~VEN016	0	2	10	2		40970	15830	13	2	0	
18~002	1	1	10	8		45080	7580	2	2	0	
18~008	1	1	10	2		45080	7580	2	2	0	
18~017	1	1	10	8		45080	7580	2	2	0	
18~020	0	2	10	2		45080	7580	2	2	0	
18~033	0	2	10	8		45080	7580	2	2	0	
18~034	1	1	10	8		45080	7580	2	2	0	
18~035	0	2	10	3		45080	7580	2	2	0	
18~039	0	2	10	8		45080	7580	2	2	0	
18~050	1	1	10	8		45080	7580	2	2	0	
18~056	1	1	10	8		45080	7580	2	2	0	
18~069	1	1	10	8		45080	7580	2	2	0	
18~077	1	1	10	8		45080	7580	2	2	0	
18~079	0	2	10	8		45080	7580	2	2	0	
18~081	0	2	10	8		45080	7580	2	2	0	
18~095	1	1	10	8		45080	7580	2	2	0	
18~098	0	2	10	8		45080	7580	2	2	0	
18~099	0	2	10	8		45080	7580	2	2	0	
18~106	3	12	10	8		45080	7580	2	2	0	
18~112	1	1	10	8		45080	7580	2	2	0	
18~126	0	2	10	2		45080	7580	2	2	0	
18~128	1	1	10	3		45080	7580	2	2	0	
18~130	0	2	10	8		45080	7580	2	2	0	
18~136	3	12	10	2		45080	7580	2	2	0	
18~140	1	1	10	8		45080	7580	2	2	0	
18~142	1	1	10	8		45080	7580	2	2	0	
18~143	1	1	10	8		45080	7580	2	2	0	
18~148	3	12	10	2		45080	7580	2	2	0	
18~150	1	1	10	8		45080	7580	2	2	0	
Italy_Lazio_EarlyMedieval_TAQ003	0	2	10	1		42250	11770	13	2	0	
Italy_Lazio_ImperialRoman_Roman_R50	0	2	10	4		41840	12550	11	2	0	
Italy_Lazio_LateAntiquity_ImperialRoman_Roman_R126	3	12	10	13		41680	13150	11	2	0	
35~R107	0	2	10	9		41890	12480	11	2	0	1
35~R117	0	2	10	9		41760	12290	11	2	0	3
35~R118	0	2	10	9		41760	12290	11	2	0	
35~R121	0	2	10	9		41760	12290	11	2	0	
35~R122	0	2	10	9		41760	12290	11	2	0	
35~R130	3	12	10	7		41890	12500	11	2	0	33
35~R133	3	12	10	7		41890	12500	11	2	0	
35~R134	3	12	10	7		41890	12500	11	2	0	
35~R136	0	2	10	7		41890	12500	11	2	0	3
35~R137	0	2	10	7		41890	12500	11	2	0	
35~R30	3	12	10	9		41910	12470	11	2	0	14
35~R32	0	2	10	9		41910	12470	11	2	0	5
35~R34	3	12	10	9		41910	12470	11	2	0	3
35~R35	0	2	10	9		41890	12490	11	2	0	
35~R36	0	2	10	9		41890	12490	11	2	0	2
35~TAQ021	0	2	10	7		42250	11770	13	2	0	3
Italy_Lazio_LateAntiquity_Roman-2_R106	1	1	10	9		41890	12480	11	2	0	
Italy_Lazio_LateAntiquity_Roman-3CentralEuropean_R31	1	1	10	7		41910	12470	11	2	0	2
116~PF11	0	2	10	12		43910	12920	46	2	0	
116~PF19	0	2	10	12		43910	12920	46	2	0	33
116~PF24	0	2	10	6		43910	12920	46	2	0	
116~PF36	0	2	10	12		43910	12920	46	2	0	
Italy_Pesaro_LateAntiquity-Africa_PF1	3	12	10	12		43910	12920	46	2	0	
117~CL146	1	1	10	12		45080	7580	2	2	0	2
117~CL87	1	1	10	12		45080	7580	2	2	0	29
117~CL93	1	1	10	12		45080	7580	2	2	0	2
117~CL97	1	1	10	12		45080	7580	2	2	0	2
86~CL23	0	2	10	12		45080	7580	2	2	0	0
86~CL36	0	2	10	12		45080	7580	2	2	0	
86~CL47	1	1	10	12		45080	7580	2	2	0	2
86~CL57	1	1	10	12		45080	7580	2	2	0	2
86~CL63	1	1	10	12		45080	7580	2	2	0	11
86~CL94	0	2	10	12		45080	7580	2	2	0	2
118~CL121	0	2	10	12		45080	7580	2	2	0	2
118~CL25	3	12	10	12		45080	7580	2	2	0	35
118~CL30	3	12	10	12		45080	7580	2	2	0	2
118~CL38	3	12	10	12		45080	7580	2	2	0	1
Italy_Sardinia_ImperialRoman_R11833	0	2	10	13		40590	8200	17	2	0	
180~R11832	0	2	10	13		40590	8200	17	2	0	
180~R11836	0	2	10	4		40590	8200	17	2	0	
Italy_Sardinia_LateAntiquity_I12220	0	2	10	8		39180	9160	47	2	0	3
140~I22000	3	12	10	13		37890	12480	48	2	0	
140~I24557	3	12	10	4		37890	12480	48	2	0	
140~I24680	0	2	10	4		37890	12480	48	2	0	6
Italy_Sicily_LateAntiquity_ImperialRoman_Sicilia_I21970	3	12	10	13		37870	12490	48	2	0	
Italy_Sicily_Palermo_OratorioDeiBianchi_Muslim_AghlabidPeriod_OBBN2	3	12	10	1		38120	13360	49	2	0	
Italy_Sicily_Palermo_PianaDegliAlbanesi_Christian_ByzantinePeriod_SABN1	3	12	10	11		38120	13360	49	2	0	
Italy_Sicily_Roman_LateAntiquity_Sicilia_I24560	3	12	10	11		37800	12430	48	2	0	
29~EURAC1895	0	5	10	9		46500	11350	17	2	0	
29~EURAC2067	0	5	10	9		46500	11350	17	2	0	
29~EURAC2068	0	5	10	9		46500	11350	17	2	0	
29~EURAC2069	0	5	10	9		46500	11350	17	2	0	
29~EURAC2324	0	5	10	9		46500	11350	17	2	0	
29~EURAC2404	0	5	10	10		46500	11350	17	2	0	
29~EURAC2405	0	5	10	9		46500	11350	17	2	0	
29~EURAC2417	0	5	10	9		46500	11350	17	2	0	
29~EURAC2418	0	5	10	9		46500	11350	17	2	0	
29~EURAC2419	0	5	10	9		46500	11350	17	2	0	
29~EURAC2422	0	5	10	9		46500	11350	17	2	0	
29~EURAC2423	0	5	10	12		46500	11350	17	2	0	
29~EURAC2424	0	5	10	9		46500	11350	17	2	0	
29~EURAC2425	0	5	10	9		46500	11350	17	2	0	
29~EURAC2427	0	5	10	9		46500	11350	17	2	0	
29~EURAC2428	0	5	10	9		46500	11350	17	2	0	
29~EURAC2429	0	5	10	9		46500	11350	17	2	0	
29~EURAC2430	0	5	10	9		46500	11350	17	2	0	
Italy_Tuscany_LateAntiquity_ImperialRoman_Roman_MAS002	3	12	10	13		42540	11330	13	2	0	2
Lithuania_MigrationPeriod_BalticBarrows_R10840	10	19	29	6		54690	25280	17	2	0	23
100~DA171	10	19	29	6		55740	24230	50	2	0	22
100~R10830	10	19	29	10		54900	23900	17	2	0	
100~R10832	10	19	29	9		54900	23900	17	2	0	
100~R10836	10	19	29	9		54900	23900	17	2	0	22
100~R10838	10	19	29	9		54900	23900	17	2	0	22
Montenegro_DocleaBjelovine_Roman_R3478	0	0	30	5		42470	19270	17	2	0	
141~GRO013	1	11	11	1		53220	6570	21	2	0	4
141~GRO021	1	11	11	1		53220	6570	21	2	0	11
141~GRO023	1	11	11	3		53220	6570	21	2	0	4
101~MDM001	1	11	11	11		53180	5440	5	2	0	
101~MDM003	1	11	11	10		53180	5440	5	2	0	
101~MDM004	1	11	11	12		53180	5440	5	2	0	
101~MDM005	1	11	11	11		53180	5440	5	2	0	
101~MDM007	1	11	11	11		53180	5440	5	2	0	
142~024691	1	11	11	8		53340	5850	22	2	0	4
142~024692	1	11	11	8		53340	5850	22	2	0	4
142~024695	1	11	11	8		53340	5850	22	2	0	
119~024699	1	11	11	8		53340	5870	22	2	0	
119~024702	1	11	11	8		53340	5870	22	2	0	4
119~024707	1	11	11	12		53340	5870	22	2	0	
119~024708	1	11	11	8		53340	5870	22	2	0	
Netherlands_ValkenburgMarktveld_EarlyRoman_CGG_2_107763	1	11	11	13		52170	4440	22	2	0	2
102~107742	1	11	11	13		52170	4440	22	2	0	
102~107747	1	11	11	13		52170	4440	22	2	0	25
102~107751	1	11	11	13		52170	4440	22	2	0	4
102~107759	1	11	11	4		52170	4440	22	2	0	
102~107764	1	11	11	13		52170	4440	22	2	0	
Norway_Balsnes_IA_CGG_2_107012	1	7	31	5		69540	18850	22	2	0	11
Norway_BoleFlatangerMT210612A7271_IA_EarlyGermanic_CGG_2_107036	1	7	31	11		64380	10630	22	2	0	11
Norway_BoleFlatangerMT210613A7272_Roman_CGG_2_107035	1	7	31	13		64380	10630	22	2	0	
Norway_BomoSnasaM_Roman_CGG_2_107020	1	7	31	9		64260	12450	22	2	0	
Norway_EngeSomnaM_IA_LateGermanic_CGG_2_107037	1	7	31	5		65270	12130	22	2	0	2
Norway_Engholmen2_IA_LateGermanic_CGG_2_107013	1	7	31	3		70120	19020	22	2	0	2
181~107014	1	7	31	9		68670	14470	22	2	0	
181~107015	1	7	31	9		68670	14470	22	2	0	2
Norway_HolmBindalM_IA_LateGermanic_CGG_2_107030	1	7	31	5		65170	12120	22	2	0	24
120~VK390	1	7	31	9		59220	9590	29	2	0	24
120~VK391	1	7	31	9		59220	9590	29	2	0	
120~VK418	1	7	31	6		67940	14980	29	2	0	26
120~VK523	1	7	31	9		63700	9750	29	2	0	
Norway_Joa_IA_CGG_2_107027	1	7	31	5		64650	11210	22	2	0	
Norway_Joa_IA_LateGermanic_CGG_2_107028	1	7	31	3		64650	11210	22	2	0	
143~107032	1	7	31	5		64650	11210	22	2	0	
143~107033	1	7	31	5		64650	11210	22	2	0	
143~107034	1	7	31	5		64650	11210	22	2	0	
Norway_Lund_IA_CGG_2_107010	1	7	31	5		67990	15180	22	2	0	11
182~107017	1	7	31	5		68870	17050	22	2	0	24
182~107019	1	7	31	5		68870	17050	22	2	0	
Norway_RjoaSola_LateRoman_CGG_2_107044	1	7	31	9		58900	5650	22	2	0	
Norway_RoyneOrlandetM_LateRoman_CGG_2_107029	1	7	31	9		63720	9640	22	2	0	
Norway_SkeieKlepp_IA_EarlyGermanic_CGG_2_107042	1	7	31	11		58690	5550	22	2	0	11
Norway_Skongeneshelleren_Roman_CGG_2_107005	1	7	31	4		62030	5130	22	2	0	24
Norway_StorfosenOrlandM_IA_LateGermanic_CGG_2_107038	1	7	31	3		63660	9420	22	2	0	
Norway_Toldnes_EBA_CGG_2_105601	1	7	31	13		63980	11390	22	2	0	
Norway_TomeideNesnaM_IA_LateGermanic_CGG_2_107023	1	7	31	2		66260	12720	22	2	0	2
Norway_TomeideNesnaM_LateRoman_CGG_2_107021	1	7	31	9		66260	12720	22	2	0	24
Norway_TomeideNesnaM_Roman_CGG_2_107022	1	7	31	13		66260	12720	22	2	0	24
121~VK419	1	7	31	3		67290	14420	29	2	0	22
121~VK514	1	7	31	3		67910	15130	29	2	0	24
121~VK528	1	7	31	5		69470	18000	29	2	0	26
121~VK529	1	7	31	5		67640	14790	29	2	0	11
144~107039	1	7	31	5		58710	5530	22	2	0	24
144~107040	1	7	31	5		58710	5530	22	2	0	24
144~107041	1	7	31	5		58710	5530	22	2	0	5
Norway_YtreKvaroyLuroy_IA_LateGermanic_CGG_2_107016	1	7	31	3		66490	12930	22	2	0	24
145~PCA0094	1	6	32	13		50720	23890	51	2	0	
145~PCA0111	1	6	32	13		50720	23890	51	2	0	
145~PCA0114	1	6	32	13		50720	23890	51	2	0	
Poland_LesserPoland_Boczne_MigrationPeriod_PC1001	1	6	32	13		49720	21570	23	2	0	9
Poland_LesserPoland_Koziarnia_MigrationPeriod_PC1009	1	6	32	6		50210	19790	23	2	0	1
183~PC1004	1	6	32	6		50160	19700	23	2	0	11
183~PC1005	1	6	32	6		50160	19700	23	2	0	11
87~GRK008	4	13	32	5		50800	23950	23	2	0	23
87~GRK010	4	13	32	3		50800	23950	23	2	0	23
87~GRK011	4	13	32	5		50800	23950	23	2	0	
87~GRK013	4	13	32	5		50800	23950	23	2	0	
87~GRK014	4	13	32	5		50800	23950	23	2	0	23
87~GRK015	4	13	32	5		50800	23950	23	2	0	
68~GRK016	1	6	32	6		50800	23950	23	2	0	9
68~GRK017	1	6	32	13		50800	23950	23	2	0	23
68~GRK018	4	13	32	13		50800	23950	23	2	0	11
68~GRK019	4	13	32	7		50800	23950	23	2	0	
68~GRK020	1	6	32	13		50800	23950	23	2	0	
68~GRK021	1	6	32	6		50800	23950	23	2	0	11
68~GRK023	4	13	32	13		50800	23950	23	2	0	
68~GRK024	4	13	32	7		50800	23950	23	2	0	9
21~PL040	1	6	32	6		50740	23900	52	2	0	
21~PL041	1	6	32	6		50740	23900	52	2	0	
21~PL042	1	6	32	6		50740	23900	52	2	0	
21~PL051	1	6	32	13		50740	23900	52	2	0	
21~PL054	1	6	32	4		50740	23900	52	2	0	
21~PL055	1	6	32	6		50740	23900	52	2	0	
21~PL059	1	6	32	4		50740	23900	52	2	0	11
21~PL064	1	6	32	4		50740	23900	52	2	0	
21~PL065	1	6	32	4		50740	23900	52	2	0	11
21~PL066	4	13	32	4		50740	23900	52	2	0	
21~PL067	1	6	32	13		50740	23900	52	2	0	24
21~PL069	1	6	32	13		50740	23900	52	2	0	
21~PL070	1	6	32	6		50740	23900	52	2	0	11
21~PL071	1	6	32	4		50740	23900	52	2	0	11
21~PL072	10	19	32	4		50740	23900	52	2	0	
21~PL078	1	6	32	4		50740	23900	52	2	0	
21~PL079	1	6	32	4		50740	23900	52	2	0	
21~PL080	1	6	32	4		50740	23900	52	2	0	
21~PL082	1	6	32	13		50740	23900	52	2	0	11
21~PL084	1	6	32	4		50740	23900	52	2	0	
21~PL086	1	6	32	4		50740	23900	52	2	0	11
21~PL087	4	13	32	13		50740	23900	52	2	0	
Portugal_Centro_EarlyMedieval_PT_22987	6	15	12	11		40210	-8410	14	2	0	
184~25522	6	15	12	7		40210	-8410	14	2	0	
184~25536	6	15	12	13		40210	-8410	14	2	0	
69~R10487	6	15	12	6		40100	-8490	17	2	0	
69~R10488	6	15	12	6		40100	-8490	17	2	0	25
69~R10500	6	15	12	10		38730	-9370	17	2	0	
69~R10501	6	15	12	6		38730	-9370	17	2	0	25
69~R10502	6	15	12	10		38730	-9370	17	2	0	
69~R10506	6	15	12	10		38730	-9370	17	2	0	
69~R10507	6	15	12	10		38730	-9370	17	2	0	
69~R10508	6	15	12	6		38730	-9370	17	2	0	
146~R10491	6	15	12	1		38880	-7160	17	2	0	
146~R10494	6	15	12	3		38880	-7160	17	2	0	
146~R10496	6	15	12	1		38880	-7160	17	2	0	
70~I35611	4	13	13	2		44550	28770	21	2	0	
70~I35621	0	3	13	2		44550	28770	21	2	0	
70~I35622	4	13	13	2		44550	28770	21	2	0	
70~I35650	0	3	13	2		44550	28770	21	2	0	
70~I35652	0	3	13	2		44550	28770	21	2	0	
70~I35653	0	3	13	2		44550	28770	21	2	0	
70~I35688	4	13	13	2		44550	28770	21	2	0	
70~I35801	0	3	13	3		44550	28770	21	2	0	
26~I35662	0	3	13	3		44600	27690	21	2	0	
26~I35663	0	3	13	3		44600	27690	21	2	0	
26~I35665	4	13	13	2		44600	27690	21	2	0	
26~I35669	0	3	13	3		44600	27690	21	2	0	
26~I35670	0	3	13	3		44600	27690	21	2	0	
26~I35671	0	3	13	3		44600	27690	21	2	0	
26~I35672	0	3	13	3		44600	27690	21	2	0	
26~I35673	4	13	13	3		44600	27690	21	2	0	
26~I35674	0	3	13	3		44600	27690	21	2	0	
26~I35787	0	3	13	3		44600	27690	21	2	0	
26~I35788	1	6	13	3		44600	27690	21	2	0	
26~I35789	0	3	13	3		44600	27690	21	2	0	
26~I35790	0	3	13	3		44600	27690	21	2	0	
26~I35791	0	3	13	3		44600	27690	21	2	0	
26~I35792	0	3	13	3		44600	27690	21	2	0	
26~I35793	0	3	13	3		44600	27690	21	2	0	
26~I35794	0	3	13	3		44600	27690	21	2	0	
26~I35795	4	13	13	3		44600	27690	21	2	0	
26~I35796	0	3	13	3		44600	27690	21	2	0	
26~I35897	0	3	13	3		44600	27690	21	2	0	
Russia_Bashkortostan_MigrationPeriod_Kushnarenkovo_I25531	4	13	33	8		55940	55250	40	2		14
Russia_Bashkortostan_MigrationPeriod_Nevolino_I19110	5	14	33	9		55820	57510	40	2		6
185~I19265	4	13	33	9		55370	55530	40	2		22
185~I19266	4	13	33	9		55370	55530	40	2		22
122~021459	4	13	33	7		56060	54030	22	2		22
122~021460	4	13	33	7		56060	54030	22	2		22
122~021461	4	13	33	7		56060	54030	22	2		22
122~021463	4	13	33	7		56060	54030	22	2		
Russia_Chechnya_Roman_MigrationPeriod_Lib40al	8	17	33	13		47760	41450	53	2	0	
186~021462	4	13	33	10		56270	53340	22	2		22
186~021464	4	13	33	7		56270	53340	22	2		20
Russia_EarlyMedieval_SHE003	4	13	33	1		56530	40180	54	2	0	14
75~I32900	4	13	33	6		54600	39700	21	2	0	
75~I32901	4	13	33	10		54600	39700	21	2	0	
75~I40286	4	13	33	9		54600	39700	21	2	0	
75~I40287	4	13	33	9		54600	39700	21	2	0	
75~I40288	4	13	33	9		54600	39700	21	2	0	
75~I40289	4	13	33	9		54600	39700	21	2	0	
75~I40290	4	13	33	9		54600	39700	21	2	0	
Russia_Khazar_Don_DA190	8	17	33	2		50480	36980	50	2	0	14
123~I16635	4	13	33	6		55100	49500	21	2	0	
123~I32378	4	13	33	9		55100	49500	21	2	0	
123~I32653	4	13	33	9		55100	49500	21	2	0	
123~I33407	4	13	33	9		55100	49500	21	2	0	
Russia_LateSarmatian_tem003	4	13	33	4		52990	58120	55	2	0	20
Russia_MigrationPeriod_RyazanOka_BOL007	11	20	33	6		56510	40210	54	2	0	
76~I32662	4	13	33	6		54970	49050	21	2	0	
76~I33726	4	13	33	9		54970	49050	21	2	0	
76~I37040	4	13	33	9		54970	49050	21	2	0	
76~I37041	4	13	33	9		54970	49050	21	2	0	
76~I37042	4	13	33	9		54970	49050	21	2	0	
76~I37049	4	13	33	9		54970	49050	21	2	0	
76~I37050	4	13	33	9		54970	49050	21	2		
147~BOL004	11	20	33	4		56510	40210	54	2	0	
147~BOL008	11	20	33	13		56510	40210	54	2	0	
147~BOL009	11	20	33	13		56510	40210	54	2	0	
22~I21055	8	17	33	4		47230	39700	21	2	0	
22~I21056	8	17	33	4		47230	39700	21	2	0	
22~I21137	8	17	33	4		47230	39700	21	2	0	
22~I26923	8	17	33	4		47230	39700	21	2	0	
22~I26925	8	17	33	4		47230	39700	21	2	0	
22~I26926	8	17	33	4		47230	39700	21	2	0	
22~I26928	8	17	33	4		47230	39700	21	2	0	
22~I26929	8	17	33	4		47230	39700	21	2	0	
22~I27112	8	17	33	4		47230	39700	21	2	0	
22~I27113	8	17	33	4		47230	39700	21	2	0	
22~I27820	8	17	33	4		47230	39700	21	2	0	
22~I27822	8	17	33	4		47230	39700	21	2	0	
22~I27823	8	17	33	4		47230	39700	21	2	0	
22~I27824	8	17	33	4		47230	39700	21	2	0	
22~I27825	8	17	33	4		47230	39700	21	2	0	
22~I27826	8	17	33	4		47230	39700	21	2	0	
22~I27827	8	17	33	4		47230	39700	21	2	0	
22~I27890	8	17	33	4		47230	39700	21	2	0	
22~I27891	8	17	33	4		47230	39700	21	2	0	
22~I27892	8	17	33	4		47230	39700	21	2	0	
22~I27893	8	17	33	4		47230	39700	21	2	0	
22~I27896	8	17	33	4		47230	39700	21	2	0	
103~I16639	8	17	33	2		53250	49940	40	2	0	7
103~I16640	8	17	33	2		53250	49940	40	2	0	3
103~I19084	8	17	33	5		53230	49420	40	2	0	20
103~I32376	8	17	33	2		53230	49420	40	2	0	
103~I32663	8	17	33	2		53230	49420	40	2	0	23
Russia_Samara_Khazar-1_I19103	8	17	33	5		53250	49940	40	2	0	
Russia_Samara_Khazar-3_I19102	8	17	33	5		53250	49940	40	2	0	3
124~I33823	4	13	33	13		54400	51400	21	2	0	
124~I33824	4	13	33	13		54400	51400	21	2		
124~I33825	4	13	33	13		54400	51400	21	2	0	
124~I33826	4	13	33	13		54400	51400	21	2	0	
88~I26471	8	17	33	10		47270	39340	21	2	0	
88~I26478	8	17	33	10		47270	39340	21	2	0	
88~I26483	8	17	33	10		47270	39340	21	2	0	
88~I26791	8	17	33	10		47270	39340	21	2	0	
88~I26811	8	17	33	10		47270	39340	21	2	0	
88~I26814	8	17	33	7		47270	39340	21	2	0	
Russia_Tanais_RomanPeriod_I26788	8	17	33	13		47270	39340	21	2	0	
187~I32621	4	13	33	13		55940	52570	40	2		22
187~I32629	4	13	33	13		55940	52570	40	2		
52~I21224	8	17	33	4		47230	39720	21	2	0	
52~I21227	8	17	33	4		47230	39720	21	2	0	
52~I21234	8	17	33	4		47230	39720	21	2	0	
52~I27024	8	17	33	4		47230	39720	21	2	0	
52~I27030	8	17	33	4		47230	39720	21	2	0	
52~I27031	8	17	33	4		47230	39720	21	2	0	
52~I27032	8	17	33	4		47230	39720	21	2	0	
52~I27033	8	17	33	4		47230	39720	21	2	0	
52~I27041	8	17	33	4		47230	39720	21	2	0	
52~I27042	8	17	33	4		47230	39720	21	2	0	
148~I21216	8	17	33	4		47230	39720	21	2	0	
148~I27035	8	17	33	4		47230	39720	21	2	0	
148~I27036	8	17	33	4		47230	39720	21	2	0	
Russia_Udmurtia_EarlyMedieval_Karayakupovo_I19111	4	13	33	5		57130	51520	40	2		
188~I32627	4	13	33	13		56270	53340	40	2		
188~I32631	4	13	33	6		56050	53950	40	2		22
Russia_Ulyanovsk_Khazar-2_I16638	8	17	33	5		53990	49550	40	2	0	
Russia_Zaboryinsky_IA_Mazunino_CGG_2_021458	4	13	33	7		56240	53640	22	2		
Scotland_EarlyMedieval_KD001	9	21	25	11		57600	-4100	56	2	0	2
Scotland_EarlyMedieval_Pictish_LUN004	9	21	25	10		56220	-2950	15	2	0	2
189~VK203	1	7	25	6		59130	-3320	29	2	0	13
189~VK208	1	7	25	1		59130	-3320	29	2	0	
33~I34902	0	0	15	12		45710	20080	21	2	0	
33~I34903	1	6	15	12		45710	20080	21	2	0	
33~I34908	0	0	15	12		45710	20080	21	2	0	
33~I34909	0	0	15	12		45710	20080	21	2	0	
33~I34911	0	0	15	12		45710	20080	21	2	0	
33~I34915	0	0	15	12		45710	20080	21	2	0	
33~I34916	0	0	15	12		45710	20080	21	2	0	
33~I34986	0	0	15	9		45710	20080	21	2	0	
33~I34987	0	0	15	12		45710	20080	21	2	0	
33~I34988	0	0	15	12		45710	20080	21	2	0	
33~I34989	0	0	15	12		45710	20080	21	2	0	
33~I34990	0	0	15	12		45710	20080	21	2	0	
33~I35000	4	13	15	11		45710	20080	21	2	0	
33~I35001	0	0	15	12		45710	20080	21	2	0	
33~I35018	0	0	15	12		45710	20080	21	2	0	
33~I35019	0	0	15	12		45710	20080	21	2	0	
33~I35020	0	0	15	12		45710	20080	21	2	0	
53~VIM5	1	6	15	6		44730	21220	36	2	0	
53~VIM6	1	6	15	6		44730	21220	36	2	0	
53~VIM7	0	0	15	6		44730	21220	36	2	0	
53~VVG2697	0	0	15	6		44730	21220	36	2	0	
53~VVG2706	0	0	15	6		44730	21220	36	2	0	
53~VVG2712	0	0	15	6		44730	21220	36	2	0	
53~VVG2726	0	0	15	6		44730	21220	36	2	0	
53~VVG2756	0	0	15	6		44730	21220	36	2	0	
53~VVG2774	0	0	15	6		44730	21220	36	2	0	
53~VVG2780	0	0	15	6		44730	21220	36	2	0	
10~I32727	0	0	15	3		45250	19820	21	2	0	
10~I32730	0	0	15	3		45250	19820	21	2	0	
10~I32731	0	0	15	3		45250	19820	21	2	0	
10~I32737	0	0	15	3		45250	19820	21	2	0	
10~I32738	1	6	15	3		45250	19820	21	2	0	
10~I33759	0	0	15	5		45250	19820	21	2	0	
10~I33762	4	13	15	3		45250	19820	21	2	0	
10~I33769	0	0	15	5		45250	19820	21	2	0	
10~I33772	0	0	15	3		45250	19820	21	2	0	
10~I33773	0	0	15	3		45250	19820	21	2	0	
10~I33774	0	0	15	3		45250	19820	21	2	0	
10~I33776	0	0	15	3		45250	19820	21	2	0	
10~I33780	0	0	15	3		45250	19820	21	2	0	
10~I34041	0	0	15	3		45250	19820	21	2	0	
10~I34309	0	0	15	3		45250	19820	21	2	0	
10~I34310	1	6	15	3		45250	19820	21	2	0	
10~I34311	0	0	15	3		45250	19820	21	2	0	
10~I34312	0	0	15	3		45250	19820	21	2	0	
10~I34313	0	0	15	3		45250	19820	21	2	0	
10~I34315	0	0	15	3		45250	19820	21	2	0	
10~I34318	0	0	15	3		45250	19820	21	2	0	
10~I34363	0	0	15	3		45250	19820	21	2	0	
10~I34364	0	0	15	3		45250	19820	21	2	0	
10~I34371	0	0	15	3		45250	19820	21	2	0	
10~I34372	0	0	15	3		45250	19820	21	2	0	
10~I34382	0	0	15	3		45250	19820	21	2	0	
10~I34506	0	0	15	5		45250	19820	21	2	0	
10~I38527	0	0	15	3		45250	19820	21	2	0	
10~I38528	4	13	15	3		45250	19820	21	2	0	
10~I38529	0	0	15	3		45250	19820	21	2	0	
10~I38536	0	0	15	3		45250	19820	21	2	0	
10~I38882	0	0	15	3		45250	19820	21	2	0	
10~I38986	4	13	15	5		45250	19820	21	2	0	
10~I38987	0	0	15	5		45250	19820	21	2	0	
10~I38992	0	0	15	5		45250	19820	21	2	0	
10~I39180	4	13	15	5		45250	19820	21	2	0	
10~I39592	0	0	15	5		45250	19820	21	2	0	
10~SiteMean	0	0	15	3	11	45250	19820	21	2	0	
190~2	4	13	15	3	2	45250	19820	21	2	0	
190~3	1	6	15	3	2	45250	19820	21	2	0	
Serbia_Gepids_I15549	1	6	15	6		43310	21950	4	2	0	11
48~I15488	3	12	15	4		44730	21230	4	2	0	
48~I15489	3	12	15	4		44730	21230	4	2	0	14
48~I15502	3	12	15	4		44730	21230	4	2	0	29
48~I15504	0	0	15	4		44730	21230	4	2	0	1
48~I15507	0	0	15	4		44730	21230	4	2	0	1
48~I15508	3	12	15	4		44730	21230	4	2	0	
48~I15518	0	0	15	4		44730	21230	4	2	0	1
48~I15520	1	6	15	4		44730	21230	4	2	0	20
48~I15522	0	0	15	4		44730	21230	4	2	0	
48~I15524	3	12	15	4		44730	21230	4	2	0	
48~I15526	3	12	15	4		44730	21230	4	2	0	29
104~I15492	0	0	15	13		44730	21230	4	2	0	13
104~I15531	0	0	15	6		44730	21230	4	2	0	11
104~I15532	3	12	15	6		44730	21230	4	2	0	0
104~I15533	1	6	15	13		44730	21230	4	2	0	
104~I15535	0	0	15	6		44730	21230	4	2	0	
191~R6730	0	0	15	7		44970	19610	17	2	0	5
191~R6764	0	0	15	6		43330	21900	17	2	0	1
149~I27295	1	6	15	11		44780	20250	4	2	0	
149~I27296	1	6	15	9		44780	20250	4	2	0	20
149~I27298	0	0	15	11		44780	20250	4	2	0	
58~I15544	0	0	15	6		43650	22270	4	2	0	1
58~I15545	0	0	15	9		43650	22270	4	2	0	11
58~I15546	0	0	15	7		43650	22270	4	2	0	9
58~I15548	0	0	15	7		43650	22270	4	2	0	9
58~I15551	3	12	15	13		43650	22270	4	2	0	6
58~I15552	0	0	15	7		43650	22270	4	2	0	6
58~I15553	0	0	15	7		43650	22270	4	2	0	1
58~I15554	0	0	15	10		43650	22270	4	2	0	29
58~I15555	0	0	15	10		43650	22270	4	2	0	14
Serbia_Roman_R6693	0	0	15	13		45910	19170	17	2	0	9
Serbia_Roman_R6701	0	0	15	13		45910	19170	17	2	0	13
Slovakia_EBA_Nitrianska_I13458	4	13	16	1		48410	18070	4	2	0	
Slovakia_Gerulata_Roman_CGG_2_021935	0	5	16	6		48050	17140	22	2	0	1
Slovakia_Medieval-2_I4803	4	13	16	5		48220	16970	21	2	0	
89~R2206	0	5	16	10		48340	18360	17	2	0	2
89~R2207	1	6	16	10		48340	18360	17	2	0	
89~R2208	1	6	16	13		48340	18360	17	2	0	
89~R2209	1	6	16	7		48340	18360	17	2	0	
89~R2210	0	5	16	7		48340	18360	17	2	0	13
89~R2211	0	5	16	7		48340	18360	17	2	0	20
Slovakia_PopradMatejovce_LateAntiquity_DA119	1	6	16	6		49080	20320	50	2	0	4
192~R10471	0	0	17	13		46060	14510	17	2	0	
192~R10477	0	0	17	13		46060	14510	17	2	0	
125~R10467	0	0	17	13		46060	14510	17	2	0	
125~R10469	0	0	17	13		46060	14510	17	2	0	
125~R10473	0	0	17	13		46060	14510	17	2	0	
125~R10478	0	0	17	6		46060	14510	17	2	0	6
Spain_Almeria_Cuevas_del_Almazora_Villaricos_Visigothic_Period_I18195	6	15	18	11		36840	-2460	57	2	0	
193~022028	6	15	18	5		40410	-3510	22	2	0	30
193~022031	6	15	18	3		40410	-3510	22	2	0	
194~I7673	6	15	18	5		41980	2310	16	2	0	
194~I7675	6	15	18	5		41980	2310	16	2	0	2
150~I3775	6	15	18	8		41980	2310	16	2	0	2
150~I3777	6	15	18	8		41980	2310	16	2	0	
150~I3866	6	15	18	8		41980	2310	16	2	0	2
Spain_Estevillas_Virgen_de_la_Torre_MigrationPeriod_Visigoth_CGG_2_022052	6	15	18	5		40380	-3570	22	2	0	2
151~I20271	6	15	18	9		42020	2830	57	2	0	
151~I20388	6	15	18	9		42020	2830	57	2	0	
151~I20400	6	15	18	9		42020	2830	57	2	0	
126~I13573	6	15	18	7		42020	2830	57	2	0	
126~I20389	6	15	18	7		42020	2830	57	2	0	
126~I20390	6	15	18	6		42020	2830	57	2	0	
126~I20393	6	15	18	6		42020	2830	57	2	0	
195~I13575	6	15	18	11		42020	2830	57	2	0	
195~I20402	6	15	18	12		42020	2830	57	2	0	
71~I19665	6	15	18	12		40910	-1760	57	2	0	
71~I19666	6	15	18	12		40910	-1760	57	2	0	
71~I19667	6	15	18	12		40910	-1760	57	2	0	
71~I19669	6	15	18	12		40910	-1760	57	2	0	
71~I19670	6	15	18	12		40910	-1760	57	2	0	
71~I19672	6	15	18	2		40910	-1760	57	2	0	
71~I19673	6	15	18	12		40910	-1760	57	2	0	
71~I19676	6	15	18	12		40910	-1760	57	2	0	
27~ldo037	6	15	18	3		42680	-2630	58	2	0	2
27~ldo039	6	15	18	3		42680	-2630	58	2	0	26
27~ldo040	6	15	18	3		42680	-2630	58	2	0	25
27~ldo042	6	15	18	3		42680	-2630	58	2	0	25
27~ldo043	6	15	18	3		42680	-2630	58	2	0	25
27~ldo044	6	15	18	3		42680	-2630	58	2	0	
27~ldo045	6	15	18	3		42680	-2630	58	2	0	
27~ldo048	6	15	18	3		42680	-2630	58	2	0	25
27~ldo049	6	15	18	3		42680	-2630	58	2	0	25
27~ldo050	6	15	18	3		42680	-2630	58	2	0	37
27~ldo052	6	15	18	3		42680	-2630	58	2	0	26
27~ldo054	6	15	18	3		42680	-2630	58	2	0	
27~ldo055	6	15	18	3		42680	-2630	58	2	0	25
27~ldo057	6	15	18	3		42680	-2630	58	2	0	25
27~ldo059	6	15	18	3		42680	-2630	58	2	0	
27~ldo060	6	15	18	3		42680	-2630	58	2	0	25
27~ldo066	6	15	18	3		42680	-2630	58	2	0	25
27~ldo257	6	15	18	3		42680	-2630	58	2	0	
27~ldo263	6	15	18	3		42680	-2630	58	2	0	6
27~ldo264	6	15	18	3		42680	-2630	58	2	0	
39~I12031	6	15	18	11		42020	2810	16	2	0	1
39~I12032	6	15	18	11		42020	2810	16	2		2
39~I12033	6	15	18	11		42020	2810	16	2		
39~I12034	6	15	18	11		42020	2810	16	2	0	
39~I12162	6	15	18	11		42020	2810	16	2	0	3
39~I12163	6	15	18	11		42020	2810	16	2		
39~I3574	6	15	18	9		37320	-4010	16	2	0	
39~I3575	6	15	18	9		37320	-4010	16	2	0	
39~I3576	6	15	18	9		37320	-4010	16	2	0	25
39~I3578	6	15	18	9		37320	-4010	16	2	0	
39~I3579	6	15	18	9		37320	-4010	16	2	0	1
39~I3581	6	15	18	9		37320	-4010	16	2	0	
39~I3582	6	15	18	9		37320	-4010	16	2	0	2
39~I3583	6	15	18	9		37320	-4010	16	2	0	29
196~I3982	6	15	18	13		37180	-3610	16	2	0	
196~I4055	6	15	18	13		37180	-3610	16	2	0	0
Spain_Los_Berrocales_MigrationPeriod_Visigoth_CGG_2_022026	6	15	18	5		40370	-3580	22	2	0	14
Spain_Medieval_Visigoth_I3585	6	15	18	3		36960	-4120	16	2	0	2
54~I23272	6	15	18	10		38920	-6340	57	2		
54~I23273	6	15	18	10		38920	-6340	57	2		
54~I23276	6	15	18	10		38920	-6340	57	2	0	
54~I23280	6	15	18	10		38920	-6340	57	2		
54~I23758	6	15	18	10		38920	-6340	57	2	0	
54~I23761	6	15	18	10		38920	-6340	57	2		
54~I23763	6	15	18	10		38920	-6340	57	2	0	
54~I23764	6	15	18	10		38920	-6340	57	2	0	
54~I23772	6	15	18	10		38920	-6340	57	2		
54~I24953	6	15	18	10		38920	-6340	57	2	0	
152~I23278	6	15	18	4		38920	-6340	57	2	0	
152~I23762	6	15	18	4		38920	-6340	57	2	0	
152~I23768	6	15	18	4		38920	-6340	57	2	0	
153~I29524	6	15	18	2		41120	1240	57	2	0	
153~I29525	6	15	18	3		41120	1240	57	2	0	
153~I29526	6	15	18	3		41120	1240	57	2	0	
Spain_Tarragona_Cambrils_La_Mineta_Visigothic_Period_I29575	6	15	18	12		41120	1240	57	2	0	
Spain_Tarragona_La_Canonja_Villa_Romana_dels_Castellets_Roman_Early_Migration_Period_I29552	6	15	18	10		41120	1240	57	2	0	
105~I28364	6	15	18	6		41120	1240	57	2	0	
105~I29542	6	15	18	7		41120	1240	57	2	0	
105~I29543	6	15	18	7		41120	1240	57	2	0	
105~I29546	6	15	18	13		41120	1240	57	2	0	
105~I29549	6	15	18	7		41120	1240	57	2	0	
Spain_Tarragona_Manuel_de_Falla_Visigothic_Period_I29631	6	15	18	9		41120	1240	57	2		
154~I19796	6	15	18	13		41120	1240	57	2	0	
154~I19798	6	15	18	7		41120	1240	57	2	0	
154~I19799	6	15	18	7		41120	1240	57	2	0	
Spain_Tarragona_Vilardida_Early_Medieval_I28361	6	15	18	2		41120	1240	57	2	0	
155~I28359	6	15	18	12		41120	1240	57	2	0	
155~I28360	6	15	18	12		41120	1240	57	2	0	
155~I28362	6	15	18	12		41120	1240	57	2	0	
Spain_Visigoth_Mozarab_North_Zaragoza_Lomas_I30587	6	15	18	12		41650	-880	21	2	0	
Spain_Visigoth_South_Granada_Cortijo_I32157	6	15	18	12		37180	-3600	21	2	0	
197~I19659	6	15	18	2		37180	-3600	21	2	0	
197~I19661	6	15	18	8		37180	-3600	21	2	0	
55~I30586	6	15	18	12		41600	-1280	57	2	0	
55~I30589	6	15	18	12		41600	-1280	57	2	0	
55~I30590	6	15	18	12		41600	-1280	57	2	0	
55~I30591	6	15	18	12		41600	-1280	57	2	0	
55~I30592	6	15	18	12		41600	-1280	57	2	0	
55~I30598	6	15	18	12		41600	-1280	57	2	0	
55~I30599	6	15	18	12		41600	-1280	57	2	0	
55~I30930	6	15	18	12		41600	-1280	57	2	0	
55~I30932	6	15	18	12		41600	-1280	57	2	0	
55~I30933	6	15	18	12		41600	-1280	57	2	0	
Sweden_AlbacksbackenMaglarp_EarlyRoman_CGG_2_105930	1	7	34	13		55380	13100	22	2	0	2
127~105932	1	7	34	4		55380	13100	22	2	0	11
127~105934	1	7	34	4		55380	13100	22	2	0	
127~105935	1	7	34	4		55380	13100	22	2	0	
127~105936	1	7	34	4		55380	13100	22	2	0	11
Sweden_EarlyViking_VK379	1	7	34	3		56880	16720	29	2	0	11
Sweden_IA_snb018	1	7	34	9		56550	16630	59	2	0	
Sweden_IA-1_VK579	1	7	34	13		56880	16720	29	2	0	22
Sweden_IA-2_VK522	1	7	34	7		56880	16720	29	2	0	
Sweden_Morbylanga_LateRoman_CGG_2_024144	1	7	34	7		56510	16430	22	2	0	
Sweden_PreViking_ven001_viking	1	7	34	12		60160	17590	59	2	0	4
106~lau001	1	7	34	5		57300	18600	59	2	0	
106~lov001	1	7	34	9		59330	17840	59	2	0	
106~rtp003	1	7	34	9		62500	16300	59	2	0	
106~VK349	1	7	34	1		56880	16720	29	2	0	26
106~VK350	1	7	34	5		56880	16720	29	2	0	
59~UKR045	8	17	21	6		48800	30510	60	2	0	
59~UKR047	8	17	21	6		48800	30510	60	2	0	
59~UKR049	8	17	21	4		48540	26970	60	2	0	
59~UKR102-I	4	13	21	6		50280	35960	60	2		1
59~UKR121	4	13	21	6		49860	33980	60	2		
59~UKR122-I	4	13	21	6		49860	33980	60	2	0	
59~UKR123-I	4	13	21	6		49860	33980	60	2		20
59~UKR128	4	13	21	13		49860	33980	60	2		
59~UKR129	4	13	21	13		49860	33980	60	2	0	
Ukraine_EarlyMedieval_UKR139	4	13	21	3		50140	36800	60	2		
Ukraine_Roman_BuhDniester_MJ-19	8	17	21	7		48800	30510	61	2	0	`;

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = [];

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = decodeAncientShardTsv({
  scope: SHARD_SCOPE,
  tPrefix: T_PREFIX,
  tCountry: T_COUNTRY,
  tAncParent: T_ANC_PARENT,
  tAncSub: T_ANC_SUB,
  tDate: T_DATE,
  tCit: T_CIT,
  tPreset: T_PRESET,
  tYShare: T_YSHARE,
  vectorsB64: ANC_VECTORS_B64,
  tsv: ANC_TSV,
});

export const SHARD_STATS: RegionShardStats = {
  "scope": "europe",
  "modernCount": 0,
  "ancientCount": 2503,
  "totalCount": 2503,
  "totalIndividuals": 3281,
  "yDnaEnrichedAncientCount": 665,
  "uniqueCitationCount": 62,
  "byEpoch": {
    "copper_bronze": 0,
    "iron_age": 0,
    "migration": 2503,
    "medieval": 0,
    "modern": 0
  }
} as const;
