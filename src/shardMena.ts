import type {
  AncientCohort,
  ModernParentGroup,
  ModernPopulation,
  ModernSubgroup,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { decodeAncientShardTsv, decodeModernShardTsv } from './shardDecode.js';

/**
 * Regional Global25 corpus shard for world scope "mena" (compact TSV + Int16 Base64).
 * Generated deterministically by scripts/build-aadr-v17-corpus.mjs using Harvard Reich Lab
 * AADR v66.p1 (CC0-1.0), Ajeje/ilabv G25-Ancients, Davidski Official G25, and preserved v1.6.0 cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "mena";

const T_PREFIX: readonly string[] = ["Turkish","Turkey_C","Lebanese_Sunni_Muslim_Beirut","Tunisian_Douz_DOUZ","Tunisia_Punic","Lebanese_Shia_Muslim_Beirut","Turkey_MLBA","Kumyk","Turkey_Medieval_Byzantine","Iranian_Zoroastrian","Saharawi","Israel_MLBA","Algerian","Azerbaijani_Dagestan","Yemen_Medieval_Soqotri","Armenia_Karashamb_LBA_EIA","Azerbaijani_Republic_Gabala_Gabala","Cypriot","Mozabite","Turkish_Jew","Bukharian_Jew","Mountain_Jew_Dagestan","Talysh_Azerbaijan","Armenian_Ararat","BedouinB","Hinukh","Hunzib","Iran_Hasanlu_IA","Jordan_LBA","Libyan","Moroccan_North","Syrian","Azerbaijani_Iran_Ardabil","Turkey_Ancient","Turkish_Trabzon_TDP","Israel_LateC","Tat_Dagestan_Dzhalgan","Turkey_EBA","Armenia_Lchashen_LBA","Iranian_Jew","Karachay","Tajik_Yaghnobi","Tsez_A","Tunisia","Alevi_Dersim_Alevi","Armenia_Aghitu_H","Tabasaran","Tat_Dagestan_Nyugdi","Tunisian_Berber_Zraoua_ZRA","Yemenite_Amran","Akhvakh","Bagvalin","EgyptianA","EgyptianB","Georgian_Laz","Iranian_Bandari","SaudiB","Tunisian_Berber_Matmata_MAT","Armenian_Syunik","Libyan_Jew","Russia_MBA_Caucasus","Alawite","Armenia_Noratus_LBA_IA","Assyrian","Avar","Chamalin","Georgian_Jew","Georgian_West","Israel_Phoenician","Kurd_USSR","Lebanese_Muslim","Saudi","SaudiA","Syria_EMBA","Tajik_Tajikistan_Ayni","Turkish_Giresun_TDP","Yemenite_Jew","Andian_A","Druze","EmiratiA","Ingushian","Iran_TepeHissar_C","Iranian_Lor_Khorramabad","Iranian_Mazandarani","Iraqi_Jew","Lebanese_Druze","Lebanese_Maronite_Christian_Zgharta_9236442092","Lebanese_Orthodox_Christian_Koura_9236445178","Lebanese_Orthodox_Christian_Koura_9236445226","Lebanese_Orthodox_Christian_Koura_9236445231","Lebanese_Orthodox_Christian_Koura_9238348109","Tunisian_Berber_Tamezret_TAM","Tunisian_Jew","Turkish_Antalya_TDP","Turkish_Erzurum_TDP","Turkish_Kayseri","Turkish_Konya_TDP","Turkish_Trabzon","Abazin","Algerian_Jew","Azerbaijani_Republic_Agjabedi","BedouinA","Circassian","EmiratiB","Iranian_Persian_Khorasan","Iranian_Persian_Shiraz","Iraqi_Arab_Central","Iraqi_Arab_South","Kaitag","Lebanese_Christian","Lebanese_Maronite_Christian_Zgharta_9236445201","Palestinian","Turkish_Rumeli_Turkish","Yemenite_Dhamar","Yemenite_Mahra","Armenia_BagheriTchala_EIA","Armenia_Beniamin_Antiquity","Armenia_Brardzryal_IA_Urartian","Armenian_Urfa","Azerbaijani_Republic_Shaki","Balkar","Darginian","Georgia_Kamarakhevi_EA","Georgian_Svaneti","Iran_DinkhaTepe_BA_IA2-2","Kabardin","Lebanese_Maronite_Christian_Zgharta_9238348033","Moroccan","Moroccan_Jew","Moroccan_South","Pamiri_Sarikoli","Romaniote_Jew","Tunisian","Turkey_LateAntiquity_Byzantine","Turkish_Deliorman_Turkish","Armenian_Erzurum","Armenian_Hemsheni","Chechen","Georgia_Klde_LA","Iran_ShahriSokhta_BA1-1","Iranian_Persian_Fars","Karata","Lebanese_Maronite_Christian_Zgharta_9236442156","Lebanese_Maronite_Christian_Zgharta_9238348012","Tajik_Tajikistan_Kulob","Turkey_BA","Turkey_MBA","Turkish_Aydin","Andian_B","Armenia_Harjis_Urartian_LIA","Armenia_NerkinGetashen_LBA","Armenia_Pidjut_IA_Urartian","Georgia_Nedzikhi_LA-EMA","Georgia_Samshvilde_EMA","Georgian_Kart","Iran_ShahTepe_BA","Iranian_Central","Kubachinian","Kurdish_Jew","Lebanon_IA3","Ossetian","Russia_MLBA_Caucasus","Samaritan","Saudi_Najd","Tat_Azerbaijan_Tat","Turkey_Central_CadirHoyuk_Chalcolithic","Turkey_EarlyMedieval_Byzantine","Turkey_OttomanPeriod_ArabGraves","Turkish_Balikesir","Turkish_Denizli_TDP","Yemenite_Al_Bayda","Armenia_BlackFortress_LBA_EIA","Armenia_C","Armenia_LernakertVeriBerd_MLBA","Armenian_Gesaria","Egyptian_Copt","EmiratiC","Georgia_Samtavro_EMA","Georgian_Imer","Georgian_Kakh","Georgian_Megr","Georgian_Meskheti","Georgian_Tush","Iran_DinkhaTepe_BA_IA1-1","Jordanian","Lebanese_Orthodox_Christian_Koura_9236445147","Lebanese_Sunni_Muslim_Dinniyeh_9238348037","Lebanese_Sunni_Muslim_Dinniyeh_9238348049","Lebanese_Sunni_Muslim_Dinniyeh_9238348055","Lebanese_Sunni_Muslim_Dinniyeh_9238348067","Lebanese_Sunni_Muslim_Dinniyeh_9238348120","Lebanon_Medieval","Russia_Alan","Russia_Zaragizh_MigrationPeriod_Alan_CGG_2","Turkey_ImperialRoman_Roman","Turkey_OttomanPeriod","Turkish_Crete","Turkish_Deliorman","Turkish_Sivas_TDP","Yemenite_Ma'rib","Armenia_Beniamin_EarlyMedieval","Armenia_DzhoghazBerkaber_EBA_KuraAraxes","Armenia_Noratus_BA_IA","Armenian_Aintab","Armenian_Artsakh","Azerbaijani_Iran_EastAz","Cherkes_730","Georgia_Dzinvali_LA","Georgia_Tserovani_LBA","Georgian_Khevs","Israel_LBA","Kabardin_303","Lebanese_Sunni_Muslim_Dinniyeh_9238348033","Lebanese_Sunni_Muslim_Dinniyeh_9238348152","Lebanon_MBA","Mandaean_Iraq","Russia_Adygea_Maikop_Novosvobodnaya","Russia_Adygea_MLBA","Russia_Caucasus_MBA","Tajik_Tajikistan_Hisor","Tunisian_Rbaya_Rba","Turkey_EBA-1","Turkey_Urartian","Turkish_Kayseri_TDP","Yemenite_Al_Jawf","Abkhasian_460","Adygei_247","Adygei_261","Adygei_262","Armenia_AgarakTownStadium_Medieval","Armenia_KarmirBlur_IA_Urartian","Armenia_Sarukhan_Antiquity","Armenian_Gurin","Armenian_Parspatunik","Azerbaijani_Turkey_Azerbaijani","Canary_Guanche","Chechen_089","Chechen_203","Cherkes_759","Cherkes_773","Georgia_Dzinvali_EMA","Georgia_Kura-Araxes_EBA","Georgia_Samtavro_LA","Georgia_Treli_LBA","Georgian_Ajar","Georgian_Guria","Israel_IA2","Jordan_EBA","Kabardin_307","Kabardin_308","Lebanese_Maronite_Christian_Zgharta_9238348037","Lebanese_Orthodox_Christian_Koura_9238348095","Lebanese_Sunni_Muslim_Dinniyeh_9236442156","Lebanese_Sunni_Muslim_Dinniyeh_9236445206","Lebanese_Sunni_Muslim_Dinniyeh_9238348012","Lebanese_Sunni_Muslim_Dinniyeh_9238348074","Lebanon_ImperialRoman","Mountain_Jew_Azerbaijan","Russia_Eneolithic_EBA_Caucasus","Russia_Kalmykia_EBA_Yamnaya","Syrian_Jew","Tunisian_Rbaya_Rba15","Turkey_Ancient-1","Turkey_AssyrianColonyPeriod","Turkey_IA","Turkey_LateAntiquity_ImperialRoman","Turkish_Ahiska","Turkish_Nevsehir_TDP","Turkish_Thessaly","Yemenite_Ibb","Abkhasian_350","Abkhasian_462","Abkhasian_Gudauta","Algeria_Numidia_Roman_Berber","Armenia_Aghitu_Antiquity","Armenia_Beniamin_LBA","Armenia_Kalavan_EBA_KuraAraxes","Armenia_Karashamb_BA_IA","Armenia_Karashamb_LBA","Armenia_NerkinGetashen_LBA_EIA","Armenia_Noratus_IA_Urartian","Armenia_Noratus_LBA_EIA","Armenia_Sarukhan_EIA","Armenia_Sarukhan_IA_Urartian","Assyrian_Mardin","Azerbaijani_Iran_WestAz_Maku","Chaldean_Iraq","Georgia_Khimshiant_LA","Georgia_Treli_EIA","Georgia_Varsimaantkari_EA","Georgian_NorthEast","Iran_BozoodpeyGhaleBen_MBA_Caucasus","Iran_SehGabi_C","Iranian_Arab_Khuzestan","Iranian_Lor_Bakhtiari","Iraqi_Arab_West","Karaite_Egypt","Lebanese_Maronite_Christian_Zgharta_9236445231","Lebanese_Sunni_Muslim_Dinniyeh_9238349138","Lebanon_Hellenistic","Lebanon_LateAntiquity_ImperialRoman_Roman","Moroccan_Jew_Moroccan","Moroccan_Jew_Tafilalet","Moroccan_Jew_Tetouan","North_Ossetian","Palestinian_Beit_Sahour_Beit","Russia_Medieval_Caucasus","Syrian_Aleppo","Turkey_Bursa_Byzantine","Turkey_ImperialRoman","Turkey_Medieval","Turkey_Medieval_Byzantine-1","Turkey_OldHittitePeriod","Turkish_Balkans","Turkish_Dodecanese","Turkish_East_Thrace","Turkish_Istanbul","Turkish_Jew_Izmir","Turkish_Meskhetian","Turkish_North_Macedonia","Turkish_Rumeli","Yemenite_Hadramaut"];
const T_COUNTRY: readonly string[] = ["Russia (Karachay-Cherkessia)","Turkey","Georgia (Abkhazia)","UAE","Kuwait","Yemen / Oman","Oman","Saudi Arabia","Yemen","Bahrain / Gulf","Russia (Dagestan)","Syria","Algeria","Armenia","Central & Eastern Europe","Iraq / Syria","Azerbaijan","Russia (Kabardino-Balkaria)","Arabia / Levant","Morocco / Algeria","Uzbekistan","Russia (Chechnya)","Russia (North Caucasus)","Cyprus","Lebanon / Israel / Syria","Egypt","Georgia","Iran","Morocco","Russia (Ingushetia)","Iraq","Italy","Jordan","Crimea / Eastern Europe","Turkey / Armenia","Iraq / Turkey / Iran","Turkey / Georgia","Lebanon","Libya","Azerbaijan / Dagestan","Russia (North Ossetia)","Palestine","Tajikistan (Pamir)","India / Iran","Qatar","Greece","Greece / Turkey","Western Sahara","Palestine / Israel","Mediterranean","Tunisia","Tajikistan","Azerbaijan / Iran","Chad / Niger","Tajikistan / Afghanistan","Russia","Abkhazia","Israel","Russia (Adygea)","Bahrain","Canary Islands","Russia (Krasnodar)","Spain","Russia (Stavropol)"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Caucasian","Anatolian & Turkic","Arabian","Levantine & Mesopotamian","North African & Egyptian","Iranic & Pamir"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["North Caucasian","Anatolian Turkish & Cypriot","South Caucasian (Kartvelian & Armenian)","Arabian Peninsula","Levantine & Jewish Diaspora","Maghrebi & Amazigh (Berber)","Mesopotamian & Assyrian","Eastern Iranic & Pamir","Egyptian & Coptic","Western Iranic & Kurdish"];
const T_CIT: readonly string[] = ["lazaridis2014","mallick2016","bergstrom2020","aadr_jeong2019","pagani2016","lazaridis2016","aadr_broushaki2016","aadr_patterson2012","behar2010","almarri2021","narasimhan2019","aadr_vyas2017","wang2019caucasus","mallick2024aadr","fregel2018","lazaridis2022","skourtanioti2023","agranat2020","marcus2020","ringbauer2025","olalde2019","antonio2024","skourtanioti2025","aadr_v66","damgaard2018","aadr_ghalichi2024","allentoft2015","skourtanioti2020","aadr_koptekin2023","aadr_martiniano2024","aadr_study2017","aadr_jacobs2025","aadr_lazaridis2025","aadr_rohland2022","aadr_amjadi2025","williams2026_bakrawa","aadr_harney2018","aadr_feldman2019","aadr_haber2020","aadr_haber2019","aadr_haber2017","maroti2022","mccoll2026","aadr_srigyan2022","moots2023","aadr_damgaard2018","aydogan2026","aadr_wang2023_3","aadr_ingman2021","aadr_sirak2024"];
const T_ANC_PARENT: readonly string[] = ["Caucasian BA","Caucasian IA","Late Antique Caucasus","Medieval Levant & Arabia","Medieval North Africa","Late Antique North Africa","Medieval Caucasus","Iranian & Mesopotamian IA","Mesopotamian & Iranian BA","Medieval Iran","Levantine IA","Levantine BA","North African & Egyptian BA","Byzantine Levant & Arabia","North African & Egyptian IA","Sasanian Iran","Anatolian IA","Anatolian BA","Late Antique Anatolia","Medieval Anatolia"];
const T_ANC_SUB: readonly string[] = ["Maykop & North Caucasus BA","Urartian & South Caucasus IA","Kura-Araxes & South Caucasus BA","Chosroid & Arsacid South Caucasus","Medieval Syria & Gulf","Medieval Maghreb & Guanche","Late Antique Maghreb & Guanche","Classical Colchis & Iberia IA","Medieval South Caucasus","Alan North Caucasus","Iranian Plateau & Parthian IA","Iranian Plateau & Zagros BA","Assyrian & Babylonian IA","Mesopotamian BA","Medieval Iranian Plateau","Phoenician & Philistine IA","Canaanite & Southern Levant BA","Late Neolithic Maghreb","Medieval North Caucasus & Khazar","Medieval Levant","Hellenistic & Roman Levant","Byzantine Levant","Punic & Amazigh North Africa IA","Medieval Arabia & Socotra","Late Antique Gulf & Arabia","Ancient Egypt (Early Dynastic)","Sasanian Iranian Plateau","Anatolian IA & Hellenistic","Anatolian Chalcolithic & EBA","Byzantine Anatolia","Medieval Anatolian & Seljuk"];
const T_DATE: readonly string[] = ["~3600 to 1200 BCE","~800 BCE to 300 CE","~300 to 750 CE","~750 to 1450 CE","~50 CE","~100 CE","~1200 CE","~1300 CE","~1 CE","~250 BCE","~900 BCE","~950 BCE","~1050 BCE","~400 BCE","~100 BCE","~1150 BCE","~500 CE","~1000 BCE","~800 BCE","~1350 BCE","~1400 BCE","~1100 BCE","~650 BCE","~700 BCE","~750 BCE","~850 BCE","~3900 BCE","~4100 BCE","~4150 BCE","~4200 BCE","~2450 BCE","~2550 BCE","~600 BCE","~2500 BCE","~2750 BCE","~1250 BCE","~350 BCE","~2400 BCE","~1450 BCE","~300 BCE","~1300 BCE","~1200 BCE","~50 BCE","~300 CE","~3200 BCE","~2000 BCE","~3700 BCE","~250 CE","~600 CE","~950 CE","~800 CE","~2700 BCE","~2950 BCE","~550 CE","~450 CE","~200 CE","~450 BCE","~3000 BCE","~350 CE","~650 CE","~150 CE","~2650 BCE","~1500 BCE","~1900 BCE","~1800 BCE","~1550 CE","~3850 BCE","~2900 BCE","~2850 BCE","~3150 BCE","~3250 BCE","~3550 BCE","~3600 BCE","~2100 BCE","~2050 BCE","~1950 BCE","~1700 BCE","~1850 BCE","~4400 BCE","~2250 BCE","~4050 BCE","~4000 BCE","~1550 BCE","~1600 BCE","~1750 BCE","~150 BCE","~1250 CE","~4500 BCE","~4450 BCE","~3350 BCE","~3450 BCE","~3100 BCE","~1100 CE","~900 CE","~2300 BCE","~3650 BCE","~2800 BCE","~2600 BCE","~2150 BCE","~4300 BCE","~750 CE","~700 CE","~550 BCE","~500 BCE","~200 BCE","~3050 BCE","~850 CE","~3300 BCE","~3800 BCE","~3500 BCE","~1000 CE","~1650 BCE","~1500 CE","~1400 CE","~1450 CE","~400 CE","~1050 CE","~1150 CE"];
const T_PRESET: readonly string[] = ["mena_copper_bronze","mena_iron_age","mena_migration","mena_medieval"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"G2a":1},{"R1b-Z2103":1},{"J1":1},{"L-M20":1},{"J2a":1},{"E-Other":1},{"Other":1},{"R1b-Other":1},{"T":1},{"J2b-L283":1},{"E-M81":1},{"R1b-DF27":1},{"I2a2a-M223":1},{"Q":1},{"R1a-Z93":1},{"R1a-Z280":1},{"I1-M253":1},{"E-V13":1},{"N1c-Tat":1},{"R1b-U106":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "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";

const MOD_TSV = `98~(n=8)	0	0	0	44100	42000	8	0	xmod_abazin
Abdal_(n=2)	1	1	1	38500	34000	2	0	x
Abkhazian_(n=11)	2	0	2	43000	41000	11	1	x
Afro-Emirati_(n=7)	3	2	3	24500	54400	7	0	x
Afro-Kuwaiti_(n=3)	4	2	3	29300	47900	3	0	x
Afro-Mehri_(n=1)	5	2	3	16500	52000		0	x
Afro-Omani_(n=1)	6	2	3	22600	58000		0	x
Afro-Saudi_(n=61)	7	2	3	21500	39200	61	0	x
Afro-Yemeni_Hadramaut_(n=3)	8	2	3	14500	43300	3	0	x
Afro-Yemeni_Shabwah_(n=2)	8	2	3	14527	43375	2	0	x
Ajam_Bandari_Emirates_(n=10)	9	2	3	26000	50500	10	0	x
Ajam_Emirates_(n=8)	9	2	3	26027	50575	8	0	x
50~(n=29)	10	0	0	42600	46300	29	0	x
Alawite_Syria_(n=4)	11	3	4	35500	36000	4	0	x
Alawite_Turkey_(n=11)	11	3	4	35527	36075	11	0	x
Algerian_Arab_(n=32)	12	4	5	35500	3000	32	0	x
Algerian_Arab_Algiers_(n=24)	12	4	5	35527	3075	24	0	x
Algerian_Arab-Berber_(n=2)	12	4	5	35573	3034	2	0	x
99~(n=8)	12	4	5	35575	2973	8	0	x
Andi_(Ciscaucasian_Profile)_(n=7)	10	0	0	42700	46200	7	0	x
Andi_(Transcaucasian_Profile)_(n=10)	10	0	0	42727	46275	10	0	x
Armenian_Adana_(n=1)	13	0	2	37000	35300		0	x
203~(n=3)	13	0	2	40200	44800	3	0	x
Armenian_Alashkert_(n=4)	13	0	2	40227	44875	4	0	x
Armenian_Amasia_(n=1)	13	0	2	40273	44834		0	x
23~(n=17)	13	0	2	40275	44773	17	0	x
204~(n=22)	13	0	2	40234	44727	22	0	x
Armenian_Artvin_(n=1)	13	0	2	41200	41800		0	x
Armenian_Ashtarak_(n=1)	13	0	2	40173	44725		0	x
Armenian_Bayazet_(n=4)	13	0	2	40127	44766	4	0	x
135~(n=9)	13	0	2	39900	41300	9	0	x
Armenian_Gardman_(n=1)	13	0	2	40125	44827		0	x
Armenian_Gegharkunik_(n=1)	13	0	2	40166	44873		0	x
174~(n=4)	13	0	2	40281	44896	4	0	x
232~(n=2)	13	0	2	40325	44811	2	0	x
Armenian_Halep_(n=1)	13	0	2	40296	44719		0	x
Armenian_Hemshin_(n=8)	13	0	2	40211	44675	8	0	x
Armenian_Iran_(n=6)	13	0	2	40119	44704	6	0	x
Armenian_Istanbul_(n=1)	13	0	2	40075	44789		0	x
Armenian_Kars_(n=1)	13	0	2	40600	43100		0	x
Armenian_Kessab_(n=4)	13	0	2	40104	44881	4	0	x
Armenian_Kharberd_(n=1)	13	0	2	40189	44925		0	x
Armenian_Lebanon_(n=60)	13	0	2	40347	44885	60	0	x
Armenian_Lori_(n=5)	13	0	2	40364	44756	5	0	x
Armenian_Mush_(n=6)	13	0	2	40285	44653	6	0	x
233~(n=2)	13	0	2	40156	44636	2	0	x
Armenian_Peria_(n=1)	13	0	2	40053	44715		0	x
Armenian_Sasun_(n=5)	13	0	2	40036	44844	5	0	x
Armenian_Sebastia_(n=2)	13	0	2	40115	44947	2	0	x
Armenian_Shamakhi_(n=2)	13	0	2	40244	44964	2	0	x
58~(n=14)	13	0	2	40412	44837	14	0	x
Armenian_Tigranakert_(Diyarbakir)_(n=2)	13	0	2	40376	44676	2	0	x
118~(n=9)	13	0	2	40237	44588	9	0	x
Armenian_Van_(n=4)	13	0	2	38500	43400	4	0	x
Armenian_Yerevan_(n=13)	13	0	2	40076	44624	13	0	x
Ashkenazi_Jew_(n=1209)	14	3	4	51000	16000	1209	0	x
Ashkenazi_Jew_Austria_(n=2)	14	3	4	51027	16075	2	0	x
Ashkenazi_Jew_Belarus_(n=15)	14	3	4	51073	16034	15	0	x
Ashkenazi_Jew_France_(n=8)	14	3	4	51075	15973	8	0	x
Ashkenazi_Jew_Germany_(n=10)	14	3	4	51034	15927	10	0	x
Ashkenazi_Jew_Latvia_(n=2)	14	3	4	50973	15925	2	0	x
Ashkenazi_Jew_Lithuania_(n=11)	14	3	4	50927	15966	11	0	x
Ashkenazi_Jew_Romania_(n=2)	14	3	4	50925	16027	2	0	x
Ashkenazi_Jew_Russia_(n=10)	14	3	4	50966	16073	10	0	x
Ashkenazi_Jew_Ukraine_(n=24)	14	3	4	51081	16096	24	0	x
Assyrian_Armenia_(n=5)	15	3	6	36600	43200	5	0	x
Assyrian_Chaldean_Catholic_Iraq_(n=7)	15	3	6	36627	43275	7	0	x
Assyrian_Iran_Urmia_(n=2)	15	3	6	36673	43234	2	0	x
Assyrian_Iraq_(n=20)	15	3	6	36675	43173	20	0	x
Assyrian_Syriac_Orthodox_Syria_(n=3)	15	3	6	36634	43127	3	0	x
Assyrian_Syriac_Orthodox_Turkey_Tur_Abdin_(n=15)	15	3	6	36573	43125	15	0	x
Assyrian_Turkey_Hakkari_(n=14)	15	3	6	36527	43166	14	0	x
64~(n=43)	10	0	0	42500	46600	43	0	x
Azeri_Armenia_(n=2)	16	0	2	40300	47600	2	0	x
Azeri_Azerbaijan_(n=6)	16	0	2	40327	47675	6	0	x
Azeri_Azerbaijan_Aghjabadi_(n=9)	16	0	2	40373	47634	9	0	x
Azeri_Azerbaijan_Aghstafa_(n=3)	16	0	2	40375	47573	3	0	x
Azeri_Azerbaijan_Baku_(n=1)	16	0	2	40334	47527		0	x
Azeri_Azerbaijan_Balakan_(n=1)	16	0	2	40273	47525		0	x
Azeri_Azerbaijan_Dashkasan_(n=1)	16	0	2	40227	47566		0	x
Azeri_Azerbaijan_Gabala_(n=21)	16	0	2	40225	47627	21	0	x
Azeri_Azerbaijan_Jalilabad_(n=1)	16	0	2	40266	47673		0	x
Azeri_Azerbaijan_Karabakh_(n=6)	16	0	2	40381	47696	6	0	x
Azeri_Azerbaijan_Nakhchivan_(n=2)	16	0	2	39200	45400	2	0	x
Azeri_Azerbaijan_Qakh_(n=1)	16	0	2	40425	47611		0	x
Azeri_Azerbaijan_Qazax_(n=5)	16	0	2	40396	47519	5	0	x
Azeri_Azerbaijan_Sabirabad_(n=1)	16	0	2	40311	47475		0	x
Azeri_Azerbaijan_Shaki_(n=8)	16	0	2	40219	47504	8	0	x
Azeri_Azerbaijan_Shamkir_(n=4)	16	0	2	40175	47589	4	0	x
Azeri_Azerbaijan_Zagatala_(n=1)	16	0	2	40204	47681		0	x
Azeri_Dagestan_(n=27)	16	0	2	40289	47725	27	0	x
Azeri_Georgia_(n=8)	16	0	2	40447	47685	8	0	x
Azeri_Iran_(n=14)	16	0	2	40464	47556	14	0	x
Azeri_Iran_Ardabil_(n=18)	16	0	2	40385	47453	18	0	x
Azeri_Iran_East_Azerbaijan_Bostanabad_(n=1)	16	0	2	40256	47436		0	x
Azeri_Iran_East_Azerbaijan_Hashtrud_(n=1)	16	0	2	40153	47515		0	x
Azeri_Iran_East_Azerbaijan_Mianeh_(n=3)	16	0	2	40136	47644	3	0	x
Azeri_Iran_East_Azerbaijan_Tabriz_(n=6)	16	0	2	38100	46300	6	0	x
Azeri_Iran_Hamadan_(n=1)	16	0	2	40215	47747		0	x
Azeri_Iran_Tehran_(n=9)	16	0	2	35700	51400	9	0	x
Azeri_Iran_West_Azerbaijan_Maku_(n=2)	16	0	2	40344	47764	2	0	x
Azeri_Iran_West_Azerbaijan_Takab_(n=1)	16	0	2	40512	47637		0	x
Azeri_Iran_Zanjan_(n=5)	16	0	2	40476	47476	5	0	x
Azeri_Turkey_Igdir_(n=7)	16	0	2	40337	47388	7	0	x
Azeri_Turkey_Kars_(n=9)	16	0	2	40627	43175	9	0	x
Bagvalal_(n=16)	10	0	0	42500	46100	16	0	x
120~(n=34)	17	0	0	43400	43300	34	0	x
Bedouin_Algeria_(n=3)	18	2	3	30500	36500	3	2	x
Bedouin_Jordan_(n=4)	18	2	3	30527	36575	4	2	x
Bedouin_Jordan_(African-Mixed)_(n=4)	18	2	3	30573	36534	4	2	x
Bedouin_Libya_(n=6)	18	2	3	30575	36473	6	2	x
Bedouin_Negev_(n=18)	18	2	3	30534	36427	18	2	x
Bedouin_Negev_(African-Mixed)_(n=9)	18	2	3	30473	36425	9	2	x
Bedouin_Sinai_(n=3)	18	2	3	30427	36466	3	2	x
Bedouin_Sudan_Rashaida_(n=20)	18	2	3	30425	36527	20	2	x
Bedouin_Syria_(n=14)	18	2	3	30466	36573	14	2	x
Bedouin_Syria_(African-Mixed)_(n=7)	18	2	3	30581	36596	7	2	x
Berber_Algeria_Gourara_Timimoun_(n=6)	19	4	5	32000	-4500	6	2	x
Berber_Algeria_Mozabite_(n=25)	19	4	5	32027	-4425	25	2	x
Berber_Algeria_Ouarsenis_Zenati_(n=1)	19	4	5	32073	-4466		2	x
Berber_Algeria_Shawiya_(n=8)	19	4	5	32075	-4527	8	2	x
Berber_Algeria_Tuareg_(n=1)	19	4	5	32034	-4573		2	x
Berber_Egypt_Hawwara_(n=3)	19	4	5	31973	-4575	3	2	x
Berber_Mali_Tuareg_(n=4)	19	4	5	31927	-4534	4	2	x
Berber_Morocco_Central_Atlas_Tamazight_(n=7)	19	4	5	31925	-4473	7	2	x
Berber_Morocco_Central_Atlas_Tamazight_Errachidia_(n=13)	19	4	5	31966	-4427	13	2	xmod_berber_morocco_central_atlas_tamazight_errac
Berber_Morocco_Central_Atlas_Tamazight_Fez-Meknes_(n=1)	19	4	5	32081	-4404		2	xmod_berber_morocco_central_atlas_tamazight_fez_m
Berber_Morocco_Central_Atlas_Tamazight_Ifrane_(n=5)	19	4	5	32125	-4489	5	2	xmod_berber_morocco_central_atlas_tamazight_ifran
Berber_Morocco_Eastern_Middle_Atlas_Tamazight_(n=3)	19	4	5	32096	-4581	3	2	xmod_berber_morocco_eastern_middle_atlas_tamazigh
Berber_Morocco_Riffian_(n=29)	19	4	5	32011	-4625	29	2	x
Berber_Morocco_Shilha_(n=21)	19	4	5	31919	-4596	21	2	x
Berber_Morocco_Shilha_Ait_Atta_(n=6)	19	4	5	31875	-4511	6	2	x
Berber_Morocco_Shilha_Ouarzazate_(n=6)	19	4	5	31904	-4419	6	2	x
Berber_Morocco_Shilha_Tiznit_(n=11)	19	4	5	31989	-4375	11	2	x
Berber_Morocco_Shilha_Tiznit_(Hartani/Gnawa-Mixed)_(n=1)	19	4	5	32147	-4415		2	xmod_berber_morocco_shilha_tiznit_hartani_gnawa_m
Berber_Tunisia_East_Zenati_Chenini_(n=18)	19	4	5	32164	-4544	18	2	x
Berber_Tunisia_East_Zenati_Djerba_(n=3)	19	4	5	32085	-4647	3	2	x
Berber_Tunisia_East_Zenati_Matmata_(n=13)	19	4	5	31956	-4664	13	2	x
Berber_Tunisia_East_Zenati_Sened_(n=17)	19	4	5	31853	-4585	17	2	x
Berber_Tunisia_East_Zenati_Tamezret_(n=10)	19	4	5	31836	-4456	10	2	x
Berber_Tunisia_East_Zenati_Zraoua_(n=15)	19	4	5	31915	-4353	15	2	x
Bezhta_(n=15)	10	0	0	42100	46100	15	0	x
Bitlisi_Arab_(n=2)	1	3	6	38400	42100	2	0	x
Botlikh_(n=15)	10	0	0	42773	46234	15	0	x
20~(n=31)	20	5	7	39800	64400	31	0	x
Chamalal_(n=11)	10	0	0	42500	46000	11	0	x
137~(n=16)	21	0	0	43300	45700	16	1	x
Circassian_Adyghe_(n=33)	22	0	0	44600	40100	33	2	x
Circassian_Kabardian_(n=39)	22	0	0	44627	40175	39	2	x
Cypriot_Arab_Maronite_(n=2)	23	1	1	35150	33350	2	0	x
Dargin_(n=11)	10	0	0	42400	47400	11	0	x
Druze_Israel_(n=42)	24	3	4	33000	35600	42	2	x
Druze_Lebanon_(n=26)	24	3	4	33027	35675	26	2	x
Egyptian_Arab_Muslim_(Afro-Arab-Mixed)_(n=2)	25	4	8	27000	31000	2	0	x
Egyptian_Arab_Muslim_(Nubian/Sudanese-Mixed)_(n=1)	25	4	8	27027	31075		0	x
Egyptian_Arab_Muslim_Alexandria_(n=5)	25	4	8	27073	31034	5	0	x
Egyptian_Arab_Muslim_Beheira_(n=2)	25	4	8	27075	30973	2	0	x
Egyptian_Arab_Muslim_Cairo_(n=4)	25	4	8	27034	30927	4	0	x
Egyptian_Arab_Muslim_Dakahlia_(n=12)	25	4	8	26973	30925	12	0	x
Egyptian_Arab_Muslim_Gharbia_(n=5)	25	4	8	26927	30966	5	0	x
Egyptian_Arab_Muslim_Giza_(n=2)	25	4	8	26925	31027	2	0	x
Egyptian_Arab_Muslim_Kafr_El_Sheikh_(n=1)	25	4	8	26966	31073		0	x
Egyptian_Arab_Muslim_Qalyubia_(n=2)	25	4	8	27081	31096	2	0	x
Egyptian_Arab_Muslim_Sharqia_(n=3)	25	4	8	27125	31011	3	0	x
Egyptian_Copt_Sudan_(n=11)	25	4	8	27096	30919	11	0	x
Emirati_Arab_(Afro-Arab-Mixed)_(n=26)	3	2	3	24400	54400	26	0	x
Emirati_Arab_(Ajam-Mixed)_(n=2)	3	2	3	24427	54475	2	0	x
Emirati_Arab_(Arabian_Profile)_(n=64)	3	2	3	24473	54434	64	0	x
Emirati_Arab_(Mesopotamian_Arab_Profile)_(n=14)	3	2	3	24475	54373	14	0	x
Emirati_Arab_(South_Asian-Mixed)_(n=7)	3	2	3	24434	54327	7	0	x
Emirati_Arab_(South_Asian+Afro-Arab-Mixed)_(n=12)	3	2	3	24373	54325	12	0	x
Georgian_Adjarian_(n=3)	26	0	2	42100	43700	3	0	x
Georgian_Gurian_(n=3)	26	0	2	42127	43775	3	0	x
Georgian_Javakhian_(n=1)	26	0	2	42173	43734		0	x
66~(n=14)	26	0	2	42175	43673	14	0	x
Georgian_Kakhetian_(n=5)	26	0	2	42134	43627	5	0	x
Georgian_Kartlian_(n=6)	26	0	2	42073	43625	6	0	x
Georgian_Khevsurian_(n=4)	26	0	2	42027	43666	4	0	x
Georgian_Lechkhumian_(n=1)	26	0	2	42025	43727		0	x
Georgian_Meskhian_(n=1)	26	0	2	42066	43773		0	x
Georgian_Meskhian_Catholic_(n=5)	26	0	2	42181	43796	5	0	x
Georgian_Mtiuletian_(n=1)	26	0	2	42225	43711		0	x
Georgian_Northeast_(n=2)	26	0	2	42196	43619	2	0	x
Georgian_Rachan_(n=1)	26	0	2	42111	43575		0	x
Georgian_Tbilisi_(n=9)	26	0	2	42019	43604	9	0	x
Georgian_Tushetian_(n=5)	26	0	2	41975	43689	5	0	x
67~(n=10)	26	0	2	42004	43781	10	0	x
Gilak_(n=6)	27	5	9	37300	49600	6	0	x
Godoberi_(n=18)	10	0	0	42600	46200	18	0	x
Hartani_Arab_Algeria_Algiers_(n=2)	28	4	5	30500	-6500	2	0	x
Hartani_Arab_Western_Sahara_(n=1)	28	4	5	30527	-6425		0	x
Hartani_Berber_(Gourara)_Algeria_Timimoun_(n=10)	28	4	5	30573	-6466	10	0	x
Hartani_Berber_(Mozabite)_Algeria_(n=3)	28	4	5	30575	-6527	3	0	x
Hartani/Gnawa_Arab_Morocco_Casablanca_(n=1)	28	4	5	31000	-7500		0	x
Hartani/Gnawa_Arab_Morocco_Errachidia_(n=2)	28	4	5	31027	-7425	2	0	x
Hartani/Gnawa_Berber_(Central_Atlas_Tamazight)_Morocco_Errachidia_(n=1)	28	4	5	31073	-7466		0	xmod_hartani_gnawa_berber_central_atlas_tamazight
Hartani/Gnawa_Berber_(Central_Atlas_Tamazight)_Morocco_Fez-Meknes_(n=2)	28	4	5	31075	-7527	2	0	xmod_hartani_gnawa_berber_central_atlas_tama_2
Hartani/Gnawa_Berber_(Shilha)_Morocco_Ouarzazate_(n=6)	28	4	5	31034	-7573	6	0	xmod_hartani_gnawa_berber_shilha_morocco_ouarzaza
Hartani/Gnawa_Berber_(Shilha)_Morocco_Tiznit_(n=2)	28	4	5	30973	-7575	2	0	x
Hatayan_Arab_Muslim_Sunni_(n=1)	1	3	4	36400	36200		0	x
25~(n=17)	10	0	0	42200	46000	17	0	x
26~(n=17)	10	0	0	42100	46200	17	0	x
Ingush_(n=10)	29	0	0	43200	44800	10	0	x
293~(n=8)	27	5	9	31300	48700	8	0	x
39~(n=15)	27	5	9	33500	51800	15	0	x
Iraqi_Arab_(Mesopotamian_Arab_Profile)_(n=22)	30	3	6	33300	44400	22	0	x
Iraqi_Arab_(South_Asian+Afro-Arab-Mixed)_(n=2)	30	3	6	33327	44475	2	0	x
Iraqi_Arab_(Syrio-Mesopotamian_Arab_Profile)_(n=15)	30	3	6	33373	44434	15	0	x
Iraqi_Arab_Anbar_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	30	3	6	33375	44373	2	0	xmod_iraqi_arab_anbar_syrio_mesopotamian_arab_pro
Iraqi_Arab_Babylon_(Syrio-Mesopotamian_Arab_Profile)_(n=1)	30	3	6	33334	44327		0	xmod_iraqi_arab_babylon_syrio_mesopotamian_arab_p
Iraqi_Arab_Baghdad_(Mesopotamian_Arab_Profile)_(n=3)	30	3	6	33273	44325	3	0	x
Iraqi_Arab_Basra_(Mesopotamian_Arab_Profile)_(n=3)	30	3	6	33227	44366	3	0	x
Iraqi_Arab_Dhi_Qar_(Mesopotamian_Arab_Profile)_(n=1)	30	3	6	33225	44427		0	x
Iraqi_Arab_Maysan_(Mesopotamian_Arab_Profile)_(n=1)	30	3	6	33266	44473		0	x
Iraqi_Arab_Najaf_(Irano-Mesopotamian_Profile)_(n=1)	30	3	6	33381	44496		0	x
Iraqi_Arab_Najaf_(Mesopotamian_Arab_Profile)_(n=1)	30	3	6	33425	44411		0	x
Iraqi_Arab_Nineveh_(Syrio-Mesopotamian_Arab_Profile)_(n=4)	30	3	6	33396	44319	4	0	xmod_iraqi_arab_nineveh_syrio_mesopotamian_arab_p
Iraqi_Arab_Saladin_(Irano-Mesopotamian_Profile)_(n=2)	30	3	6	33311	44275	2	0	xmod_iraqi_arab_saladin_irano_mesopotamian_profil
Iraqi_Arab_Saladin_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	30	3	6	33219	44304	2	0	xmod_iraqi_arab_saladin_syrio_mesopotamian_arab_p
Iraqi_Arab_South_(Afro-Arab-Mixed)_(n=1)	30	3	6	33175	44389		0	x
Iraqi_Arab_South_(Mesopotamian_Arab_Profile)_(n=4)	30	3	6	33204	44481	4	0	x
Iraqi_Arab_West_(Irano-Mesopotamian_Profile)_(n=1)	30	3	6	33289	44525		0	x
Iraqi_Arab_West_(Mesopotamian_Pre-Islamic_Profile)_(n=1)	30	3	6	33447	44485		0	xmod_iraqi_arab_west_mesopotamian_pre_islamic_pro
84~(n=11)	30	3	6	33464	44356	11	0	x
Italki_Jew_(n=9)	31	3	4	41900	12500	9	0	x
Jordanian_Arab_Christian_(n=18)	32	3	4	31500	36200	18	0	x
Jordanian_Arab_Muslim_(n=42)	32	3	4	31527	36275	42	0	x
108~(n=8)	10	0	0	42100	47800	8	0	x
40~(n=29)	0	0	0	43700	42000	29	0	x
Karaite_Jew_Egypt_(n=2)	33	3	4	45000	34000	2	0	x
Karaite_Jew_Iraq_(n=1)	33	3	4	45027	34075		0	x
Karapapakh_Turkey_Ardahan_(n=1)	34	0	2	40800	43800		0	x
Karapapakh_Turkey_Igdir_(n=1)	34	0	2	40827	43875		0	x
Karapapakh_Turkey_Kars_(n=3)	34	0	2	40673	43134	3	0	x
Karata_(Ciscaucasian_Profile)_(n=8)	10	0	0	42627	46375	8	0	x
Karata_(Transcaucasian_Profile)_(n=10)	10	0	0	42673	46334	10	0	x
Khorasani_Turk_(n=2)	27	5	9	36300	59600	2	0	x
Kubachi_(n=6)	10	0	0	42100	47600	6	0	x
7~(n=29)	10	0	0	43100	47300	29	0	x
Kurdish_Feyli_(n=8)	35	5	9	37000	43000	8	0	x
Kurdish_Iran_Kermanshah_(n=3)	35	5	9	34310	47060	3	0	x
Kurdish_Iraq_(n=7)	35	5	9	37027	43075	7	0	x
158~(n=8)	35	5	9	37073	43034	8	0	x
Kurdish_Kurmanji_Azerbaijan_(n=3)	35	5	9	37075	42973	3	0	x
Kurdish_Kurmanji_Iran_West_Azerbaijan_Urmia_(n=2)	35	5	9	37034	42927	2	0	x
Kurdish_Kurmanji_Iraq_Duhok_(n=6)	35	5	9	36973	42925	6	0	x
Kurdish_Kurmanji_Syria_(n=1)	35	5	9	36927	42966		0	x
Kurdish_Kurmanji_Syria_Afrin_(n=16)	35	5	9	36925	43027	16	0	x
Kurdish_Kurmanji_Syria_Al-Hasakah_(n=6)	35	5	9	36966	43073	6	0	x
Kurdish_Kurmanji_Syria_Qamishli_(n=9)	35	5	9	37081	43096	9	0	x
Kurdish_Kurmanji_Turkey_(n=21)	35	5	9	37125	43011	21	0	x
Kurdish_Kurmanji_Turkey_Adiyaman_(n=4)	35	5	9	37096	42919	4	0	x
Kurdish_Kurmanji_Turkey_Ankara_(n=4)	35	5	9	39900	32800	4	0	x
Kurdish_Kurmanji_Turkey_Ardahan_(n=2)	35	5	9	37011	42875	2	0	x
Kurdish_Kurmanji_Turkey_Bingol_(n=3)	35	5	9	36919	42904	3	0	x
Kurdish_Kurmanji_Turkey_Bitlis_(n=4)	35	5	9	36875	42989	4	0	x
Kurdish_Kurmanji_Turkey_Corum_(n=5)	35	5	9	40500	34900	5	0	x
Kurdish_Kurmanji_Turkey_Dersim_(n=9)	35	5	9	36904	43081	9	0	x
Kurdish_Kurmanji_Turkey_Diyarbakir_(n=9)	35	5	9	37900	40200	9	0	x
Kurdish_Kurmanji_Turkey_Elazig_(n=6)	35	5	9	38700	39200	6	0	x
Kurdish_Kurmanji_Turkey_Erzincan_(n=5)	35	5	9	36989	43125	5	0	x
Kurdish_Kurmanji_Turkey_Gumushane_(n=5)	35	5	9	37147	43085	5	0	x
Kurdish_Kurmanji_Turkey_Hakkari_(n=3)	35	5	9	37164	42956	3	0	x
Kurdish_Kurmanji_Turkey_Igdir_(n=3)	35	5	9	37085	42853	3	0	x
Kurdish_Kurmanji_Turkey_Kahramanmaras_(n=23)	35	5	9	36956	42836	23	0	x
Kurdish_Kurmanji_Turkey_Kars_(n=1)	35	5	9	40675	43073		0	x
Kurdish_Kurmanji_Turkey_Kayseri_(n=7)	35	5	9	38700	35500	7	0	x
Kurdish_Kurmanji_Turkey_Konya_(n=29)	35	5	9	37900	32500	29	0	x
Kurdish_Kurmanji_Turkey_Malatya_(n=24)	35	5	9	38400	38300	24	0	x
Kurdish_Kurmanji_Turkey_Mardin_(n=21)	35	5	9	37300	40700	21	0	x
Kurdish_Kurmanji_Turkey_Sanliurfa_(n=8)	35	5	9	37200	38800	8	0	x
Kurdish_Kurmanji_Turkey_Siirt_(n=2)	35	5	9	36853	42915	2	0	x
Kurdish_Kurmanji_Turkey_Sivas_(n=7)	35	5	9	39700	37000	7	0	x
Kurdish_Kurmanji_Turkey_Van_(n=3)	35	5	9	36836	43044	3	0	x
Kurdish_Sorani_Iran_Kermanshah_(n=2)	35	5	9	34337	47135	2	0	x
Kurdish_Sorani_Iran_Kordestan_(n=6)	35	5	9	36915	43147	6	0	x
Kurdish_Sorani_Iran_West_Azerbaijan_(n=8)	35	5	9	37044	43164	8	0	x
Kurdish_Sorani_Iraq_Erbil_(n=6)	35	5	9	37212	43037	6	0	x
Kurdish_Sorani_Iraq_Kirkuk_(n=2)	35	5	9	37176	42876	2	0	x
Kurdish_Sorani_Iraq_Sulaymaniyah_(n=13)	35	5	9	37037	42788	13	0	x
Kurdish_Turkey_(n=4)	35	5	9	36876	42824	4	0	x
Kurdish_Turkey_Dersim_(n=6)	35	5	9	36788	42963	6	0	x
Kurdish_Zaza_(n=10)	35	5	9	36824	43124	10	0	x
Kurdish_Zaza_Bingol_(n=5)	35	5	9	36963	43212	5	0	x
Kurdish_Zaza_Dersim_(n=21)	35	5	9	37124	43176	21	0	x
Kurdish_Zaza_Diyarbakir_(n=8)	35	5	9	37927	40275	8	0	x
Kurdish_Zaza_Elazig_(n=8)	35	5	9	38727	39275	8	0	x
Kurdish_Zaza_Erzincan_(n=9)	35	5	9	37216	42961	9	0	x
Kurdish_Zaza_Mardin_(n=2)	35	5	9	37327	40775	2	0	x
Kurdish_Zaza_Mus_(n=2)	35	5	9	37125	42819	2	0	x
Kurdish_Zaza_Sanliurfa_(n=3)	35	5	9	37227	38875	3	0	x
Kuwaiti_Arab_(n=2)	4	2	3	29327	47975	2	0	x
Kuwaiti_Arab_(Afro-Arab-Mixed)_(n=2)	4	2	3	29373	47934	2	0	x
Kuwaiti_Arab_Al-Awazem_(n=4)	4	2	3	29375	47873	4	0	x
Lak_(n=54)	10	0	0	42200	47100	54	0	x
Lak_Iran_(n=3)	10	0	0	42227	47175	3	0	x
Lak_Turkey_(n=3)	10	0	0	42273	47134	3	0	x
Laz_(n=23)	36	0	2	41200	41300	23	0	x
Lebanese_Arab_Christian_Dinniyeh_(n=52)	37	3	4	33900	35800	52	0	x
Lebanese_Arab_Christian_Greek_Orthodox_(n=2)	37	3	4	33927	35875	2	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Akkar_(n=2)	37	3	4	33973	35834	2	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Beirut_(n=43)	37	3	4	33975	35773	43	0	xmod_lebanese_arab_christian_greek_orthodox_beiru
Lebanese_Arab_Christian_Greek_Orthodox_Koura_(n=74)	37	3	4	33934	35727	74	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Zgharta_(n=1)	37	3	4	33873	35725		0	xmod_lebanese_arab_christian_greek_orthodox_zghar
Lebanese_Arab_Christian_Maronite_(n=11)	37	3	4	33827	35766	11	0	x
Lebanese_Arab_Muslim_(n=12)	37	3	4	33825	35827	12	0	x
Lebanese_Arab_Muslim_Shia_(n=11)	37	3	4	33866	35873	11	0	x
Lebanese_Arab_Muslim_Shia_Baalbek_(n=1)	37	3	4	33981	35896		0	x
Lebanese_Arab_Muslim_Shia_Beirut_(n=29)	37	3	4	34025	35811	29	0	x
Lebanese_Arab_Muslim_Shia_Beirut_(Afro-Arab-Mixed)_(n=1)	37	3	4	33996	35719		0	xmod_lebanese_arab_muslim_shia_beirut_afro_arab_m
Lebanese_Arab_Muslim_Shia_Hermel_(n=1)	37	3	4	33911	35675		0	x
Lebanese_Arab_Muslim_Shia_Nabatieh_(n=2)	37	3	4	33819	35704	2	0	x
Lebanese_Arab_Muslim_Sunni_Baabda_(n=1)	37	3	4	33775	35789		0	x
Lebanese_Arab_Muslim_Sunni_Beirut_(n=33)	37	3	4	33804	35881	33	0	x
Lebanese_Arab_Muslim_Sunni_Beirut_(Afro-Arab-Mixed)_(n=5)	37	3	4	33889	35925	5	0	xmod_lebanese_arab_muslim_sunni_beirut_afro_arab_
Lebanese_Arab_Muslim_Sunni_Dinniyeh_(n=6)	37	3	4	34047	35885	6	0	x
Lebanese_Arab_Muslim_Sunni_Koura_(n=2)	37	3	4	34064	35756	2	0	x
Lebanese_Arab_Muslim_Sunni_Tripoli_(n=9)	37	3	4	33985	35653	9	0	x
Lebanese_Arab_Muslim_Sunni_Western_Bekaa_(n=1)	37	3	4	33856	35636		0	x
Lebanese_Arab_Muslim_Sunni_Zgharta_(n=2)	37	3	4	33753	35715	2	0	x
Lezgin_(n=5)	10	0	0	41600	48000	5	1	x
Libyan_Arab_(n=21)	38	4	5	31500	15500	21	0	x
Libyan_Arab_(Shwashin-Mixed)_(n=1)	38	4	5	31527	15575		0	x
Libyan_Arab_Misrata_(n=3)	38	4	5	31573	15534	3	0	x
Libyan_Arab_Tripoli_(n=4)	38	4	5	31575	15473	4	0	x
59~(n=13)	38	4	5	31534	15427	13	0	x
Lur_(n=17)	27	5	9	33500	48500	17	0	x
215~(n=4)	30	3	6	31500	47400	4	0	x
Mardini_Arab_(Mardelli)_(n=18)	1	3	6	37373	40734	18	0	x
Mazandarani_(n=13)	27	5	9	36500	52500	13	0	x
Mhallami_(n=12)	1	3	6	37400	41300	12	0	x
Mingrelian_(n=2)	26	0	2	42500	42000	2	0	x
Mingrelian_Abasha_(n=16)	26	0	2	42527	42075	16	0	x
Mingrelian_Akhalsopeli_(n=7)	26	0	2	42573	42034	7	0	x
Mingrelian_Chkhorotsqu_(n=29)	26	0	2	42575	41973	29	0	x
Mingrelian_Didi-Chqoni_(n=6)	26	0	2	42534	41927	6	0	x
Mingrelian_Jgali_(n=16)	26	0	2	42473	41925	16	0	x
Mingrelian_Jvari_(n=25)	26	0	2	42427	41966	25	0	x
Mingrelian_Khabume_(n=16)	26	0	2	42425	42027	16	0	x
Mingrelian_Kheta_(n=9)	26	0	2	42466	42073	9	0	x
Mingrelian_Khobi_(n=23)	26	0	2	42581	42096	23	0	x
Mingrelian_Kurzu_(n=7)	26	0	2	42625	42011	7	0	x
Mingrelian_Letsurtsume_(n=20)	26	0	2	42596	41919	20	0	x
Mingrelian_Lia_(n=6)	26	0	2	42511	41875	6	0	x
Mingrelian_Martvili_(n=28)	26	0	2	42419	41904	28	0	x
Mingrelian_Mukhuri_(n=12)	26	0	2	42375	41989	12	0	x
Mingrelian_Nojikhevi_(n=8)	26	0	2	42404	42081	8	0	x
Mingrelian_Nokalakevi_(n=9)	26	0	2	42489	42125	9	0	x
Mingrelian_Norio_(n=5)	26	0	2	42647	42085	5	0	x
Mingrelian_Nosiri_(n=16)	26	0	2	42664	41956	16	0	x
Mingrelian_Obuji_(n=16)	26	0	2	42585	41853	16	0	x
Mingrelian_Poti_(n=11)	26	0	2	42456	41836	11	0	x
Mingrelian_Potskhoetseri_(n=10)	26	0	2	42353	41915	10	0	x
Mingrelian_Salkhino_(n=6)	26	0	2	42336	42044	6	0	x
Mingrelian_Senaki_(n=19)	26	0	2	42415	42147	19	0	x
Mingrelian_Sujuna_(n=8)	26	0	2	42544	42164	8	0	x
Mingrelian_Taleri_(n=7)	26	0	2	42712	42037	7	0	x
Mingrelian_Tbilisi_(n=2)	26	0	2	42676	41876	2	0	x
Mingrelian_Teklati_(n=12)	26	0	2	42537	41788	12	0	x
Mingrelian_Tsalenjikha_(n=38)	26	0	2	42376	41824	38	0	x
Mingrelian_Zana_(n=6)	26	0	2	42288	41963	6	0	x
Mingrelian_Zugdidi_(n=58)	26	0	2	42324	42124	58	0	x
Moroccan_Arab_Casablanca_(n=9)	28	4	5	32500	-6000	9	0	x
Moroccan_Arab_Errachidia_(n=2)	28	4	5	32527	-5925	2	0	x
Moroccan_Arab_Fassi_(n=7)	28	4	5	32573	-5966	7	0	x
Moroccan_Arab_Jebala_(n=3)	28	4	5	32575	-6027	3	0	x
Moroccan_Arab_Jebala_Chefchaouen_(n=8)	28	4	5	32534	-6073	8	0	x
Moroccan_Arab_Morisco_Tetouan_(n=3)	28	4	5	32473	-6075	3	0	x
Moroccan_Arab_Oujda_(n=4)	28	4	5	32427	-6034	4	0	x
Moroccan_Arab_Zagora_(n=2)	28	4	5	32425	-5973	2	0	x
Moroccan_Arab-Berber_(n=3)	28	4	5	32466	-5927	3	0	x
128~(n=28)	28	4	5	32581	-5904	28	0	x
Moroccan_Jew_(Toshav-Shifted)_(n=1)	28	4	5	32625	-5989		0	x
257~(n=5)	39	0	0	42000	48200	5	0	x
Mountain_Jew_Chechnya_(n=1)	39	0	0	42027	48275		0	x
Mountain_Jew_Ciscaucasia_(n=2)	39	0	0	42073	48234	2	0	x
21~(n=16)	39	0	0	42075	48173	16	0	x
Mountain_Jew_Kabardino-Balkaria_(n=1)	39	0	0	42034	48127		0	x
Omani_Arab_(n=2)	6	2	3	22600	57500	2	0	x
Ossetian_North_Ossetia_(n=12)	40	0	0	43000	44700	12	1	x
Palestinian_Arab_Christian_(n=24)	41	3	4	31900	35200	24	2	x
Palestinian_Arab_Muslim_(African-Mixed)_(n=23)	41	3	4	31927	35275	23	2	x
Palestinian_Arab_Muslim_Gaza_(n=4)	41	3	4	31973	35234	4	2	x
Palestinian_Arab_Muslim_Gaza_(African-Mixed)_(n=4)	41	3	4	31975	35173	4	2	x
Pamiri_Ishkashim_(n=8)	42	5	7	37500	71800	8	0	x
Pamiri_Rushan_(n=8)	42	5	7	37527	71875	8	0	x
130~(n=50)	42	5	7	37573	71834	50	0	x
Pamiri_Shugnan_(n=8)	42	5	7	37575	71773	8	0	x
Parsi_India_(n=30)	43	5	9	19127	72975	30	0	x
Parsi_Pakistan_(n=23)	43	5	9	19173	72934	23	0	x
Persian_Achomi_(n=1)	27	5	9	32700	51700		0	x
Persian_Bandari_(n=9)	27	5	9	32727	51775	9	0	x
Persian_Fars_Shiraz_(n=13)	27	5	9	29600	52500	13	0	x
Persian_India_Hyderabad_Muslim_Shia_(n=4)	27	5	9	32773	51734	4	0	x
Persian_India_Zoroastrian_(Irani)_(n=1)	27	5	9	32775	51673		0	x
Persian_Iran_Zoroastrian_(n=31)	27	5	9	32734	51627	31	0	x
Persian_Isfahan_(n=6)	27	5	9	32673	51625	6	0	x
Persian_Kerman_(n=18)	27	5	9	30300	57100	18	0	x
Persian_Khorasan_(n=12)	27	5	9	36327	59675	12	0	x
Persian_Khuzestan_(n=2)	27	5	9	31327	48775	2	0	x
Persian_Markazi_(n=1)	27	5	9	32627	51666		0	x
Persian_Qom_(n=1)	27	5	9	32625	51727		0	x
Persian_Semnan_(n=2)	27	5	9	32666	51773	2	0	x
Persian_Sistan_(n=1)	27	5	9	29500	60900		0	x
Persian_Tehran_(n=2)	27	5	9	35727	51475	2	0	x
Persian_Yazd_(n=19)	27	5	9	31900	54400	19	0	x
Qashqai_(n=1)	27	5	9	29800	52300		0	x
Qatari_Arab_(n=3)	44	2	3	25300	51200	3	0	x
Qizilbash_(n=1)	27	5	9	35000	50000		0	x
131~(n=7)	45	3	4	39700	20900	7	0	x
Sabbatean_(Donme)_(n=2)	46	3	4	40600	22900	2	0	x
10~(n=27)	47	4	5	25000	-13000	27	0	x
162~(n=7)	48	3	4	32200	35250	7	0	x
Saudi_Arab_(Afro-Arab-Mixed)_(n=250)	7	2	3	24700	46700	250	0	x
Saudi_Arab_Hejaz_(n=6)	7	2	3	24727	46775	6	0	x
Saudi_Arab_Hejaz_(Afro-Arab-Mixed)_(n=2)	7	2	3	24773	46734	2	0	x
Saudi_Arab_Jizan_(n=4)	7	2	3	24775	46673	4	0	x
Saudi_Arab_Najd_(n=16)	7	2	3	24734	46627	16	0	x
Saudi_Arab_Qatif_(Afro-Arab-Mixed)_(n=5)	7	2	3	24673	46625	5	0	x
Sephardic_Jew_Bulgaria_(n=3)	49	3	4	39500	22000	3	0	x
Sephardic_Jew_Greece_(n=1)	49	3	4	39527	22075		0	x
Sephardic_Jew_Portugal_(Belmonte_Crypto-Jew)_(n=1)	49	3	4	39573	22034		0	x
Shwashin_Arab_Libya_(n=2)	50	4	5	33500	9000	2	0	x
Shwashin_Arab_Tunisia_(n=3)	50	4	5	33527	9075	3	0	x
Shwashin_Arab_Tunisia_Douz_(n=2)	50	4	5	33573	9034	2	0	x
Shwashin_Berber_East_Zenati_Tunisia_Matmata_(n=1)	50	4	5	33575	8973		0	x
Siirti_Arab_(n=2)	1	3	6	37900	41900	2	0	x
Svan_(n=9)	26	0	2	43000	42700	9	0	x
Syrian_Arab_(Afro-Arab-Mixed)_(n=7)	11	3	4	35000	38200	7	0	x
Syrian_Arab_(Mesopotamian_Arab_Profile)_(n=9)	11	3	4	35027	38275	9	0	x
Syrian_Arab_(Syrio-Mesopotamian_Arab_Profile)_(n=27)	11	3	4	35073	38234	27	0	x
Syrian_Arab_Al-Hasakah_(Mesopotamian_Arab_Profile)_(n=6)	11	3	4	35075	38173	6	0	xmod_syrian_arab_al_hasakah_mesopotamian_arab_pro
Syrian_Arab_Al-Hasakah_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	11	3	4	35034	38127	2	0	xmod_syrian_arab_al_hasakah_syrio_mesopotamian_ar
Syrian_Arab_Aleppo_(Afro-Arab-Mixed)_(n=4)	11	3	4	34973	38125	4	0	x
Syrian_Arab_Aleppo_(Irano-Mesopotamian_Profile)_(n=2)	11	3	4	34927	38166	2	0	xmod_syrian_arab_aleppo_irano_mesopotamian_profil
Syrian_Arab_Aleppo_(Levantine_Profile)_(n=11)	11	3	4	34925	38227	11	0	x
Syrian_Arab_Aleppo_(Mesopotamian_Arab_Profile)_(n=2)	11	3	4	34966	38273	2	0	x
Syrian_Arab_Aleppo_(Syrio-Mesopotamian_Arab_Profile)_(n=57)	11	3	4	35081	38296	57	0	xmod_syrian_arab_aleppo_syrio_mesopotamian_arab_p
Syrian_Arab_Christian_Greek_Orthodox_(n=2)	11	3	4	35125	38211	2	0	x
Syrian_Arab_Christian_Maronite_(n=2)	11	3	4	35096	38119	2	0	x
Syrian_Arab_Christian_Melkite_Greek_Catholic_(n=4)	11	3	4	35011	38075	4	0	x
Syrian_Arab_Damascus_(Levantine_Profile)_(n=13)	11	3	4	34919	38104	13	0	x
Syrian_Arab_Damascus_(Syrio-Mesopotamian_Arab_Profile)_(n=7)	11	3	4	34875	38189	7	0	xmod_syrian_arab_damascus_syrio_mesopotamian_arab
Syrian_Arab_Daraa_(Levantine_Profile)_(n=5)	11	3	4	34904	38281	5	0	x
Syrian_Arab_Deir_ez-Zor_(Afro-Arab-Mixed)_(n=3)	11	3	4	34989	38325	3	0	x
Syrian_Arab_Deir_ez-Zor_(Mesopotamian_Arab_Profile)_(n=4)	11	3	4	35147	38285	4	0	xmod_syrian_arab_deir_ez_zor_mesopotamian_arab_pr
Syrian_Arab_Deir_ez-Zor_(Syrio-Mesopotamian_Arab_Profile)_(n=5)	11	3	4	35164	38156	5	0	xmod_syrian_arab_deir_ez_zor_syrio_mesopotamian_a
Syrian_Arab_Golan_(Afro-Arab-Mixed)_(n=2)	11	3	4	35085	38053	2	0	x
Syrian_Arab_Hama_(Levantine_Profile)_(n=6)	11	3	4	34956	38036	6	0	x
Syrian_Arab_Homs_(Levantine_Profile)_(n=7)	11	3	4	34853	38115	7	0	x
Syrian_Arab_Homs_(Syrio-Mesopotamian_Arab_Profile)_(n=5)	11	3	4	34836	38244	5	0	xmod_syrian_arab_homs_syrio_mesopotamian_arab_pro
Syrian_Arab_Idlib_(Levantine_Profile)_(n=16)	11	3	4	34915	38347	16	0	x
Syrian_Arab_Idlib_(Syrio-Mesopotamian_Arab_Profile)_(n=21)	11	3	4	35044	38364	21	0	xmod_syrian_arab_idlib_syrio_mesopotamian_arab_pr
Syrian_Arab_Latakia_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	11	3	4	35212	38237	2	0	xmod_syrian_arab_latakia_syrio_mesopotamian_arab_
Syrian_Arab_Raqqa_(Mesopotamian_Arab_Profile)_(n=3)	11	3	4	35176	38076	3	0	x
260~(n=4)	11	3	4	35037	37988	4	0	x
46~(n=14)	10	0	0	41900	47900	14	0	x
Tajik_(n=16)	51	5	7	38600	69500	16	1	x
Tajik_Ayni_(n=12)	51	5	7	38627	69575	12	1	x
Tajik_Badakhshan_(n=22)	51	5	7	38673	69534	22	1	x
Tajik_Balkh_(n=6)	51	5	7	38675	69473	6	1	x
Tajik_Ghazni_(n=1)	51	5	7	38634	69427		1	x
Tajik_Gissar_(n=4)	51	5	7	38573	69425	4	1	x
Tajik_Herat_(n=3)	51	5	7	38527	69466	3	1	x
Tajik_Jowzjan_(n=1)	51	5	7	38525	69527		1	x
Tajik_Kabul_(n=2)	51	5	7	38566	69573	2	1	x
Tajik_Kapisa_(n=4)	51	5	7	38681	69596	4	1	x
Tajik_Khujand_(n=1)	51	5	7	38725	69511		1	x
Tajik_Kulob_(n=8)	51	5	7	38696	69419	8	1	x
Tajik_Laghman_(n=1)	51	5	7	38611	69375		1	x
Tajik_Panjshir_(n=3)	51	5	7	38519	69404	3	1	x
Tajik_Parwan_(n=2)	51	5	7	38475	69489	2	1	x
Tajik_Samangan_(n=1)	51	5	7	38504	69581		1	x
Tajik_Samarkand_(n=1)	51	5	7	38589	69625		1	x
Tajik_Takhar_(n=5)	51	5	7	38747	69585	5	1	x
Tajik_Tashkent_(n=1)	51	5	7	38764	69456		1	x
22~(n=24)	52	0	2	38700	48800	24	0	x
Tat_Azerbaijan_(n=5)	39	0	2	41100	48600	5	0	x
Tat_Azerbaijan_Ciscaucasia_(n=6)	39	0	2	41127	48675	6	0	x
36~(n=15)	39	0	2	41173	48634	15	0	x
47~(n=13)	39	0	2	41175	48573	13	0	x
Tat_Iran_(n=1)	39	0	2	41134	48527		0	x
Tindi_(n=18)	10	0	0	42400	46100	18	0	x
Toubou_Daza_Chad_(n=18)	53	4	5	19500	17500	18	0	x
Toubou_Teda_(n=2)	53	4	5	19527	17575	2	0	x
Tsakhur_(n=1)	10	0	0	41600	47100		0	x
Tsez_(n=18)	10	0	0	42227	46075	18	0	x
Tunisian_Arab_Bizerte_(n=2)	50	4	5	36000	9800	2	0	x
Tunisian_Arab_Douz_(n=31)	50	4	5	36027	9875	31	0	x
Tunisian_Arab_Jendouba_(n=2)	50	4	5	36073	9834	2	0	x
Tunisian_Arab_Monastir_(n=6)	50	4	5	36075	9773	6	0	x
Tunisian_Arab_North_(n=5)	50	4	5	36034	9727	5	0	x
Tunisian_Arab_R'Baya_(n=7)	50	4	5	35973	9725	7	0	x
Tunisian_Arab_Sfax_(n=6)	50	4	5	35927	9766	6	0	x
Tunisian_Arab_Sousse_(n=2)	50	4	5	35925	9827	2	0	x
Tunisian_Arab_Tunis_(n=11)	50	4	5	35966	9873	11	0	x
92~(n=10)	50	4	5	36081	9896	10	0	x
0~Adana	1	1	1	37027	35375	0	0	x
0~Afyonkarahisar	1	1	1	39100	34500	0	0	x
Turkish_Afyonkarahisar_Northeast	1	1	1	39127	34575	0	0	x
0~Aksaray	1	1	1	39173	34534	0	0	x
0~Amasya	1	1	1	40600	35800	0	0	x
Turkish_Ankara_Manav	1	1	1	39927	32875	0	0	x
0~Antalya	1	1	1	36900	30700	0	0	x
Turkish_Antalya_Yoruk	1	1	1	36927	30775	0	0	x
0~Artvin	1	1	1	41227	41875	0	0	x
0~Balikesir	1	1	1	39600	27900	0	0	x
168~Cepni	1	1	1	39673	27934	0	0	x
Turkish_Balikesir_Mixed_Balkan	1	1	1	39627	27975	0	0	x
313~Balkan	1	1	1	39134	34427	0	0	x
313~Mixed	1	1	1	39175	34473	0	0	x
0~Bartin	1	1	1	39073	34425	0	0	x
0~Bayburt	1	1	1	39027	34466	0	0	x
0~Bolu	1	1	1	40700	31600	0	0	x
0~Burdur	1	1	1	37700	30300	0	0	x
Turkish_Canakkale_Biga_Peninsula	1	1	1	40100	26400	0	0	x
0~Cankiri	1	1	1	39025	34527	0	0	x
Turkish_Central_Macedonia	1	1	1	39066	34573	0	0	x
0~Corum	1	1	1	40527	34975	0	0	x
0~Cyprus	1	1	1	35100	33300	0	0	x
Turkish_Cyprus_Afro-Cypriot	1	1	1	35127	33375	0	0	x
0~Denizli	1	1	1	37800	29100	0	0	x
0~Dodecanese	1	1	1	36473	28134	0	0	x
0~Duzce	1	1	1	39181	34596	0	0	x
315~Gelibolu	1	1	1	41273	25725	0	0	x
315~Kirklareli	1	1	1	41700	27200	0	0	x
Turkish_Eastern_Macedonia	1	1	1	39225	34511	0	0	x
0~Elazig	1	1	1	38773	39234	0	0	x
0~Erzincan	1	1	1	39196	34419	0	0	x
0~Erzurum	1	1	1	39927	41375	0	0	x
0~Eskisehir	1	1	1	39800	30500	0	0	x
0~Gaziantep	1	1	1	37100	37400	0	0	x
0~Giresun	1	1	1	39111	34375	0	0	x
0~Gumushane	1	1	1	39019	34404	0	0	x
Turkish_Gumushane_Siran	1	1	1	38975	34489	0	0	x
0~Hatay	1	1	1	36427	36275	0	0	x
0~Isparta	1	1	1	37800	30600	0	0	x
316~Anatolian	1	1	1	41000	29000	0	0	x
316~Balkan	1	1	1	41073	29034	0	0	x
Turkish_Istanbul_Mixed_Balkan	1	1	1	41027	29075	0	0	x
0~Izmir	1	1	1	38400	27100	0	0	x
0~Kahramanmaras	1	1	1	39004	34581	0	0	x
0~Karabuk	1	1	1	39089	34625	0	0	x
0~Karaman	1	1	1	39247	34585	0	0	x
0~Kastamonu	1	1	1	41400	33800	0	0	x
0~Kayseri	1	1	1	38727	35575	0	0	x
0~Kirikkale	1	1	1	39264	34456	0	0	x
0~Kirsehir	1	1	1	39185	34353	0	0	x
0~Kocaeli	1	1	1	39056	34336	0	0	x
0~Konya	1	1	1	37927	32575	0	0	x
0~Kutahya	1	1	1	38953	34415	0	0	x
0~Lesbos	1	1	1	38936	34544	0	0	x
0~Macedonia	1	1	1	39137	34288	0	0	x
0~Malatya	1	1	1	38427	38375	0	0	x
Turkish_Manisa_Yoruk	1	1	1	39015	34647	0	0	x
0~Mersin	1	1	1	36800	34600	0	0	x
Turkish_Mersin_Yoruk	1	1	1	36827	34675	0	0	x
318~Ardahan	1	1	1	39144	34664	0	0	x
318~Georgia	1	1	1	39312	34537	0	0	x
0~Mugla	1	1	1	37200	28400	0	0	x
0~Nevsehir	1	1	1	39276	34376	0	0	x
Turkish_North_Thrace	1	1	1	41227	25766	0	0	x
Turkish_Northern_Bulgaria	1	1	1	38976	34324	0	0	x
0~Ordu	1	1	1	40900	37900	0	0	x
0~Rize	1	1	1	41000	40500	0	0	x
0~Sakarya	1	1	1	38888	34463	0	0	x
0~Samsun	1	1	1	41300	36300	0	0	x
0~Sinop	1	1	1	42000	35100	0	0	x
Turkish_Sinop_Northwest	1	1	1	42027	35175	0	0	x
0~Sivas	1	1	1	39727	37075	0	0	x
0~Thessaly	1	1	1	38924	34624	0	0	x
0~Tokat	1	1	1	40300	36600	0	0	x
97~Besikduzu	1	1	1	41000	39700	0	0	x
0~Tunceli	1	1	1	39063	34712	0	0	x
0~Usak	1	1	1	39224	34676	0	0	x
Turkish_West_Thrace	1	1	1	41225	25827	0	0	x
Turkish_Western_Macedonia	1	1	1	39316	34461	0	0	x
0~Yozgat	1	1	1	39225	34319	0	0	x
0~Zonguldak	1	1	1	41400	31800	0	0	x
Udi_(n=3)	16	0	2	40900	47700	3	0	x
Wakhi_(n=22)	54	5	7	37000	72800	22	0	x
Yaghnobi_(n=20)	51	5	7	39200	69200	20	0	x
Yarsani_Iran_(n=1)	27	5	9	34400	46800		0	x
Yarsani_Iraq_(n=1)	27	5	9	34427	46875		0	x
Yazidi_Armenia_(n=9)	30	5	9	36500	42600	9	0	x
Yazidi_Iraq_(n=4)	30	5	9	36527	42675	4	0	x
Yazidi_Syria_(n=1)	30	5	9	36573	42634		0	x
Yazidi_Turkey_(n=5)	30	5	9	36575	42573	5	0	x
Yemeni_Arab_(n=8)	8	2	3	15400	44500	8	0	x
Yemeni_Arab_(Afro-Arab-Mixed)_(n=1)	8	2	3	15427	44575		0	x
Yemeni_Arab_(South_Asian-Mixed)_(n=1)	8	2	3	15473	44534		0	x
Yemeni_Arab_Al_Bayda_(n=6)	8	2	3	15475	44473	6	0	x
Yemeni_Arab_Al_Bayda_(Afro-Arab-Mixed)_(n=1)	8	2	3	15434	44427		0	x
Yemeni_Arab_Al_Jawf_(n=4)	8	2	3	15373	44425	4	0	x
Yemeni_Arab_Amanat_Al_Asimah_(n=2)	8	2	3	15327	44466	2	0	x
Yemeni_Arab_Amanat_Al_Asimah_(Afro-Arab-Mixed)_(n=2)	8	2	3	15325	44527	2	0	x
Yemeni_Arab_Amran_(n=16)	8	2	3	15366	44573	16	0	x
Yemeni_Arab_Amran_(Afro-Arab-Mixed)_(n=2)	8	2	3	15481	44596	2	0	x
Yemeni_Arab_Dhale_(n=7)	8	2	3	15525	44511	7	0	x
Yemeni_Arab_Dhamar_(n=10)	8	2	3	15496	44419	10	0	x
Yemeni_Arab_Hadramaut_(n=5)	8	2	3	15411	44375	5	0	x
Yemeni_Arab_Hadramaut_(Afro-Arab-Mixed)_(n=8)	8	2	3	15319	44404	8	0	x
Yemeni_Arab_Ibb_(n=6)	8	2	3	15275	44489	6	0	x
Yemeni_Arab_Ibb_(Afro-Arab-Mixed)_(n=1)	8	2	3	15304	44581		0	x
Yemeni_Arab_Ma'rib_(n=6)	8	2	3	15389	44625	6	0	x
Yemeni_Arab_Ma'rib_(Afro-Arab-Mixed)_(n=1)	8	2	3	15547	44585		0	x
Yemeni_Arab_Raymah_(Afro-Arab-Mixed)_(n=1)	8	2	3	15564	44456		0	x
Yemeni_Arab_Shabwah_(n=1)	8	2	3	15485	44353		0	x
Yemeni_Arab_Shabwah_(Afro-Arab-Mixed)_(n=1)	8	2	3	15356	44336		0	x
Yemeni_Mehri_Mahra_(n=9)	8	2	3	15253	44415	9	0	x
Yemeni_Mehri_Mahra_(Afro-Mehri-Mixed)_(n=4)	8	2	3	15236	44544	4	0	x
76~(n=11)	8	2	3	15350	44200	11	0	x
98~KCHE-1032	55	0	0	44150	42200		3
98~KCHE-1283	55	0	0	44150	42200		3
98~KCHE-1294	55	0	0	44150	42200		3
98~KCHE-1330	55	0	0	44150	42200		3
98~KCHE-1333	55	0	0	44150	42200		3
98~KCHE-1552	55	0	0	44150	42200		3
98~KCHE-1559	55	0	0	44150	42200		3
98~KCHE-1560	55	0	0	44150	42200		3
Abkhasian_349_R02C02	56	0	2	43000	41020		0
270~R01C02	56	0	2	43000	41020		0
270~R02C02	56	0	2	43000	41020		0
225~R01C01	56	0	2	43000	41020		0
225~R02C01	56	0	2	43000	41020		0
225~R02C02	56	0	2	43000	41020		0
271~R01C01	56	0	2	43000	41020		0
271~R01C02	56	0	2	43000	41020		0
Abkhasian_ABKH1	56	0	2	43000	41020		0
272~ABKH2	56	0	2	43000	41020		0
272~ABKH3	56	0	2	43000	41020		0
226~R01C02	55	0	0	45000	40220		3
226~R02C01	55	0	0	45000	40220		3
226~R02C02	55	0	0	45000	40220		3
227~R01C01	55	0	0	45000	40220		3
227~R01C02	55	0	0	45000	40220		3
227~R02C01	55	0	0	45000	40220		3
228~R01C01	55	0	0	45000	40220		3
228~R01C02	55	0	0	45000	40220		3
228~R02C01	55	0	0	45000	40220		3
50~GRC10044892	55	0	0	42300	46300		4
50~GRC10044893	55	0	0	42300	46300		4
50~GRC10044895	55	0	0	42300	46300		4
50~GRC10044896	55	0	0	42300	46300		4
50~GRC10044897	55	0	0	42300	46300		4
50~GRC10044898	55	0	0	42300	46300		4
50~GRC10044900	55	0	0	42300	46300		4
50~GRC10044901	55	0	0	42300	46300		4
50~GRC10044902	55	0	0	42300	46300		4
50~GRC10044903	55	0	0	42300	46300		4
50~GRC10044904	55	0	0	42300	46300		4
50~GRC10047484	55	0	0	42300	46300		4
61~Adana23108	1	3	4	37000	35320		0
61~Adana23136	1	3	4	37000	35320		0
61~al001	11	3	4	35530	35790		4
61~al002	11	3	4	35530	35790		4
61~al003	11	3	4	35530	35790		4
61~al004	11	3	4	35530	35790		4
61~al005	11	3	4	35530	35790		4
61~al006	11	3	4	35530	35790		4
61~al007	11	3	4	35530	35790		4
61~SRS8752128	11	3	4	35530	35790		4
61~SRS8752678	11	3	4	35530	35790		4
44~Dersim01	1	5	9	39110	39550		4
44~Dersim02	1	5	9	39110	39550		4
44~Dersim03	1	5	9	39110	39550		4
44~Dersim04	1	5	9	39110	39550		4
44~Dersim05	1	5	9	39110	39550		4
44~Dersim06	1	5	9	39110	39550		4
44~Dersim07	1	5	9	39110	39550		4
44~Dersim08	1	5	9	39110	39550		4
44~Dersim09	1	5	9	39110	39550		4
44~Dersim10	1	5	9	39110	39550		4
44~Dersim11	1	5	9	39110	39550		4
44~Dersim12	1	5	9	39110	39550		4
44~Dersim13	1	5	9	39110	39550		4
44~Dersim14	1	5	9	39110	39550		4
12~ALG100	12	4	5	36750	3040		0
12~ALG140	12	4	5	36750	3040		0
12~ALG160	12	4	5	36750	3040		0
12~ALG200	12	4	5	36750	3040		0
12~ALG210	12	4	5	36750	3040		0
12~ALG220	12	4	5	36750	3040		0
12~ALG240	12	4	5	36750	3040		0
12~ALG270	12	4	5	36750	3040		0
12~ALG280	12	4	5	36750	3040		0
12~ALG400	12	4	5	36750	3040		0
12~ALG600	12	4	5	36750	3040		0
12~ALG700	12	4	5	36750	3040		0
12~ALG900	12	4	5	36750	3040		0
12~ALGE	12	4	5	36750	3040		0
12~Algerian43A13	12	4	5	36750	3040		0
12~Algerian43A21	12	4	5	36750	3040		0
12~Algerian43A22	12	4	5	36750	3040		0
12~Algerian43A23	12	4	5	36750	3040		0
12~Algerian43A34	12	4	5	36750	3040		0
12~ALGH	12	4	5	36750	3040		0
12~ALGJ	12	4	5	36750	3040		0
12~ALGK	12	4	5	36750	3040		0
99~01	12	4	5	36750	3040		0
99~02	12	4	5	36750	3040		0
99~03	12	4	5	36750	3040		0
99~AlgeriaJew1561	12	4	5	36750	3040		0
99~AlgeriaJew1855	12	4	5	36750	3040		0
99~AlgeriaJew4787	12	4	5	36750	3040		0
99~AlgeriaJew5183	12	4	5	36750	3040		0
99~AlgeriaJew5216	12	4	5	36750	3040		0
77~GRC10047468	55	0	0	42300	46300		4
77~GRC10047469	55	0	0	42300	46300		4
77~GRC10047470	55	0	0	42300	46300		4
77~GRC10047472	55	0	0	42300	46300		4
77~GRC10047473	55	0	0	42300	46300		4
77~GRC10047474	55	0	0	42300	46300		4
77~GRC10047478	55	0	0	42300	46300		4
77~GRC10047481	55	0	0	42300	46300		4
77~GRC10047482	55	0	0	42300	46300		4
77~GRC10047483	55	0	0	42300	46300		4
148~GRC10047467	55	0	0	42300	46300		4
148~GRC10047471	55	0	0	42300	46300		4
148~GRC10047475	55	0	0	42300	46300		4
148~GRC10047477	55	0	0	42300	46300		4
148~GRC10047479	55	0	0	42300	46300		4
148~GRC10047480	55	0	0	42300	46300		4
203~Aintab001	55	0	2	41000	39700		3
203~Aintab002	55	0	2	41000	39700		3
203~Aintab003	55	0	2	41000	39700		3
23~GRC11054316	55	0	2	41000	39700		3
23~GRC11054317	55	0	2	41000	39700		3
23~GRC11054318	55	0	2	41000	39700		3
23~GRC11054319	55	0	2	41000	39700		3
23~GRC11054320	55	0	2	41000	39700		3
23~GRC11054321	55	0	2	41000	39700		3
23~GRC11054322	55	0	2	41000	39700		3
23~GRC11054323	55	0	2	41000	39700		3
23~GRC11054325	55	0	2	41000	39700		3
23~GRC11054326	55	0	2	41000	39700		3
23~GRC11054327	55	0	2	41000	39700		3
23~GRC11054328	55	0	2	41000	39700		3
23~GRC11054329	55	0	2	41000	39700		3
23~GRC11054330	55	0	2	41000	39700		3
23~GRC11054331	55	0	2	41000	39700		3
23~GRC11054332	55	0	2	41000	39700		3
23~GRC11054333	55	0	2	41000	39700		3
204~Artsakh001	55	0	2	41000	39700		3
204~Artsakh002	55	0	2	41000	39700		3
204~Artsakh003	55	0	2	41000	39700		3
135~ARM1	55	0	2	41000	39700		3
135~ARM2	55	0	2	41000	39700		3
135~ARM3	55	0	2	41000	39700		3
135~ARM4	55	0	2	41000	39700		3
135~ARM5	55	0	2	41000	39700		3
135~ARM6	55	0	2	41000	39700		3
174~Evereg001	55	0	2	41000	39700		3
174~Evereg002	55	0	2	41000	39700		3
174~Evereg003	55	0	2	41000	39700		3
174~Gesi004	55	0	2	41000	39700		3
232~Gurin001	55	0	2	41000	39700		3
232~Gurin002	55	0	2	41000	39700		3
136~ARK-59	55	0	2	41000	39700		3
136~ARK-76	55	0	2	41000	39700		3
136~ARK-78	55	0	2	41000	39700		3
136~ARK-82	55	0	2	41000	39700		3
136~ARK-84	55	0	2	41000	39700		3
136~ARK-88	55	0	2	41000	39700		3
136~ARK-89	55	0	2	41000	39700		3
233~Parspatunik001	55	0	2	41000	39700		3
233~Parspatunik002	55	0	2	41000	39700		3
58~Artsvanik	55	0	2	41000	39700		3
58~Brnakot	55	0	2	41000	39700		3
58~Goris	55	0	2	41000	39700		3
58~Khndzoresk-Goris	55	0	2	41000	39700		3
58~Khndzoresk1	55	0	2	41000	39700		3
58~Khndzoresk2	55	0	2	41000	39700		3
58~Meghri	55	0	2	41000	39700		3
58~Shikaghoh	55	0	2	41000	39700		3
58~Shrvenants	55	0	2	41000	39700		3
58~Tegh	55	0	2	41000	39700		3
58~Vaghatin	55	0	2	41000	39700		3
118~Urfa002	55	0	2	41000	39700		3
118~Urfa004	55	0	2	41000	39700		3
118~Urfa005	55	0	2	41000	39700		3
118~Urfa006	55	0	2	41000	39700		3
118~Urfa008	55	0	2	41000	39700		3
118~Urfa010	55	0	2	41000	39700		3
118~Urfa011	55	0	2	41000	39700		3
63~Assyrian151	1	3	6	37470	43940		5
63~Assyrian152	1	3	6	37470	43940		5
63~Assyrian153	1	3	6	37470	43940		5
63~Assyrian155	30	3	6	36340	43130		5
63~Assyrian159	30	3	6	37100	43450		5
63~Assyrian161	27	3	6	37700	45180		5
63~Assyrian162	30	3	6	36400	44320		5
63~Assyrian163	1	3	6	37470	43940		5
63~Assyrian164	27	3	6	37510	45140		5
63~Assyrian165	1	3	6	37470	43940		5
Assyrian_ASYR_Hakkari01	13	3	6	40300	44600		0
284~Mardin01	13	3	6	40300	44600		0
284~Mardin02	13	3	6	40300	44600		0
63~NIRQCHR01	13	3	6	40300	44600		0
64~DAG-448	55	0	0	41220	48300		3
64~DAG-461	55	0	0	41220	48300		3
64~DAG-474	55	0	0	42410	46430		3
64~DAG-477	55	0	0	42410	46430		3
64~DAG-492	55	0	0	41220	48300		3
64~DAG-506	55	0	0	42410	46430		3
64~DAG-515	55	0	0	41220	48300		3
Avar_GRC10044946_Avar555	55	0	0	41220	48300		3
Avar_GRC10044947_Avar558	55	0	0	41220	48300		3
Avar_GRC10044954_Avar582	55	0	0	41220	48300		3
Avar_GRC10044955_Avar597	55	0	0	41220	48300		3
Avar_GRC10044957_Avar601	55	0	0	41220	48300		3
Avar_GRC10044958_Avar602	55	0	0	41220	48300		3
Avar_GRC10044959_Avar603	55	0	0	41220	48300		3
Avar_GRC10044960_Avar615	55	0	0	41220	48300		3
Avar_GRC10044961_Avar616	55	0	0	41220	48300		3
Avar_GRC10044962_Avar617	55	0	0	41220	48300		3
Avar_GRC10044964_Avar623	55	0	0	41220	48300		3
Avar_GRC10044965_Avar624	55	0	0	41220	48300		3
Avar_GRC10044966_Avar635	55	0	0	41220	48300		3
Avar_GRC10047499_Avar581	55	0	0	41220	48300		3
Avar_GRC10047502_Avar592	55	0	0	41220	48300		3
Avar_GRC10047515_Avar625	55	0	0	41220	48300		3
Avar_GRC10047516_Avar629	55	0	0	41220	48300		3
Avar_GRC10047517_Avar633	55	0	0	41220	48300		3
Avar_GRC10047518_Avar637	55	0	0	41220	48300		3
Avar_GRC10047519_Avar639	55	0	0	41220	48300		3
Avar_GRC10047520_Avar640	55	0	0	41220	48300		3
Avar_GRC10047521_Avar642	55	0	0	41220	48300		3
Avar_GRC10047522_Avar643	55	0	0	41220	48300		3
Avar_GRC10047523_Avar655	55	0	0	41220	48300		3
Avar_GRC10047524_Avar657	55	0	0	41220	48300		3
Avar_GRC10047525_Avar660	55	0	0	41220	48300		3
Avar_GRC10047526_Avar668	55	0	0	41220	48300		3
Avar_GRC10047527_Avar669	55	0	0	41220	48300		3
Avar_GRC10047528_Avar674	55	0	0	41220	48300		3
64~GS000014405	55	0	0	41220	48300		3
64~GS000014406	55	0	0	41220	48300		3
64~GS000014407	55	0	0	41220	48300		3
13~AZR-0853	55	0	2	42200	48230		3
13~AZR-0860	55	0	2	42200	48230		3
13~AZR-0864	55	0	2	42200	48230		3
13~AZR-0865	55	0	2	42200	48230		3
13~AZR-0866	55	0	2	42200	48230		3
13~AZR-0868	55	0	2	42200	48230		3
13~AZR-0869	55	0	2	42200	48230		3
13~AZR-0870	55	0	2	42200	48230		3
Azerbaijani_Dagestan_AZR2_azer_Dagestan	55	0	2	42060	48290		4
Azerbaijani_Dagestan_AZR4_azer_Dagestan	55	0	2	42060	48290		4
Azerbaijani_Dagestan_AZR535_azer_Dagestan	55	0	2	42060	48290		4
Azerbaijani_Dagestan_AZR8_azer_Dagestan	55	0	2	42060	48290		4
13~GRC11053435	55	0	2	42060	48290		4
13~GRC11053436	55	0	2	42060	48290		4
13~GRC11053437	55	0	2	42060	48290		4
13~GRC11053439	55	0	2	42060	48290		4
13~GRC11053440	55	0	2	42060	48290		4
13~GRC11053446	55	0	2	42060	48290		4
13~GRC11053447	55	0	2	42060	48290		4
13~GRC11053448	55	0	2	42060	48290		4
13~GRC11053449	55	0	2	42060	48290		4
13~GRC11053451	55	0	2	42060	48290		4
13~GRC11053454	55	0	2	42060	48290		4
13~GRC11053459	55	0	2	42060	48290		4
13~GRC11053460	55	0	2	42060	48290		4
13~GRC11053461	55	0	2	42060	48290		4
32~azerB38	27	0	2	38250	48300		4
32~azerB59	27	0	2	38250	48300		4
32~azerB61	27	0	2	38250	48300		4
32~azerB64	27	0	2	38250	48300		4
32~azerb72	27	0	2	38250	48300		4
32~azerB8	27	0	2	38250	48300		4
32~azerE1	27	0	2	38250	48300		4
32~azerE3	27	0	2	38250	48300		4
32~azerE6	27	0	2	38250	48300		4
32~azerE70	27	0	2	38250	48300		4
32~azerE82	27	0	2	38250	48300		4
32~azerE85	27	0	2	38250	48300		4
32~azerE89	27	0	2	38250	48300		4
32~azerE92	27	0	2	38250	48300		4
32~azerF111	27	0	2	38250	48300		4
32~azerF4	27	0	2	38250	48300		4
32~IGPAZAIRN009	27	0	2	38250	48300		4
205~IGPAZAIRN001	27	0	2	38250	48300		4
205~IGPAZAIRN003	27	0	2	38250	48300		4
205~IGPAZAIRN004	27	0	2	38250	48300		4
205~IGPAZAIRN005	27	0	2	38250	48300		4
285~IGPAZAIRN007	27	0	2	38250	48300		4
285~IREJ-T022	27	0	2	39290	44500		6
100~AZR-1010	16	0	2	40060	47190		3
100~AZR-1012	16	0	2	40060	47190		3
100~AZR-1013	16	0	2	40060	47190		3
100~AZR-1017	16	0	2	40060	47190		3
100~AZR-1018	16	0	2	40060	47190		3
100~AZR-1037	16	0	2	40060	47190		3
100~AZR-1039	16	0	2	40060	47190		3
100~AZR-1054	16	0	2	40060	47190		3
100~AZR-1058	16	0	2	40060	47190		3
16~N01	16	0	2	40980	47850		4
16~N02	16	0	2	40980	47850		4
16~N03	16	0	2	40980	47850		4
16~N04	16	0	2	40980	47850		4
16~NE01	16	0	2	40980	47850		4
16~NE02	16	0	2	40980	47850		4
16~NE03	16	0	2	40980	47850		4
16~NE04	16	0	2	40980	47850		4
16~NE05	16	0	2	40980	47850		4
16~NE06	16	0	2	40980	47850		4
16~NE07	16	0	2	40980	47850		4
16~NE08	16	0	2	40980	47850		4
16~NW01	16	0	2	40980	47850		4
16~NW02	16	0	2	40980	47850		4
16~NW03	16	0	2	40980	47850		4
16~NW04	16	0	2	40980	47850		4
16~NW05	16	0	2	40980	47850		4
16~NW06	16	0	2	40980	47850		4
16~NW07	16	0	2	40980	47850		4
16~NW08	16	0	2	40980	47850		4
16~SW01	16	0	2	40980	47850		4
119~IGPAZRROA004	16	0	2	41190	47170		4
119~IGPAZRROA007	16	0	2	41190	47170		4
119~Shaki01	16	0	2	41190	47170		4
119~Shaki02	16	0	2	41190	47170		4
119~Shaki03	16	0	2	41190	47170		4
119~Shaki04	16	0	2	41190	47170		4
119~Shaki05	16	0	2	41190	47170		4
119~Shaki06	16	0	2	41190	47170		4
234~Turkey1	1	0	2	40600	43100		4
234~Turkey2	1	0	2	40600	43100		4
234~Turkey3	1	0	2	40600	43100		4
51~GRC10047486	55	0	0	42300	46300		4
51~GRC10047487	55	0	0	42300	46300		4
51~GRC10047488	55	0	0	42300	46300		4
51~GRC10047489	55	0	0	42300	46300		4
51~GRC10047498	55	0	0	42300	46300		4
51~GRC10047503	55	0	0	42300	46300		4
51~GRC10047505	55	0	0	42300	46300		4
51~GRC10047506	55	0	0	42300	46300		4
51~GRC10047508	55	0	0	42300	46300		4
51~GRC10047509	55	0	0	42300	46300		4
51~GRC10047511	55	0	0	42300	46300		4
51~GRC10047513	55	0	0	42300	46300		4
51~GRC10047514	55	0	0	42300	46300		4
120~BLK1	55	0	0	43490	43610		0
120~BLK2	55	0	0	43490	43610		0
120~BLK3	55	0	0	43490	43610		0
120~BLK4	55	0	0	43490	43610		0
120~GS000016170	55	0	0	43490	43610		0
120~GS000016171	55	0	0	43490	43610		0
120~GS000016172	55	0	0	43490	43610		0
101~HGDP00614	57	2	3	31000	35000		7
101~HGDP00615	57	2	3	31000	35000		7
101~HGDP00619	57	2	3	31000	35000		7
101~HGDP00620	57	2	3	31000	35000		7
101~HGDP00626	57	2	3	31000	35000		7
101~HGDP00628	57	2	3	31000	35000		7
101~HGDP00635	57	2	3	31000	35000		7
101~HGDP00639	57	2	3	31000	35000		7
101~HGDP00642	57	2	3	31000	35000		7
24~HGDP00607	57	2	3	31000	35000		7
24~HGDP00608	57	2	3	31000	35000		7
24~HGDP00610	57	2	3	31000	35000		7
24~HGDP00612	57	2	3	31000	35000		7
24~HGDP00616	57	2	3	31000	35000		7
24~HGDP00618	57	2	3	31000	35000		7
24~HGDP00623	57	2	3	31000	35000		7
24~HGDP00624	57	2	3	31000	35000		7
24~HGDP00630	57	2	3	31000	35000		7
24~HGDP00631	57	2	3	31000	35000		7
24~HGDP00636	57	2	3	31000	35000		7
24~HGDP00641	57	2	3	31000	35000		7
24~HGDP00643	57	2	3	31000	35000		7
24~HGDP00648	57	2	3	31000	35000		7
24~HGDP00649	57	2	3	31000	35000		7
24~HGDP00650	57	2	3	31000	35000		7
24~HGDP00651	57	2	3	31000	35000		7
24~HGDP00653	57	2	3	31000	35000		7
20~BukharianJew1	20	3	4	39770	64430		8
20~BukharianJew10	20	3	4	39770	64430		8
20~BukharianJew11	20	3	4	39770	64430		8
20~BukharianJew12	20	3	4	39770	64430		8
20~BukharianJew13	20	3	4	39770	64430		8
20~BukharianJew14	20	3	4	39770	64430		8
20~BukharianJew16	20	3	4	39770	64430		8
20~BukharianJew17	20	3	4	39770	64430		8
20~BukharianJew18	20	3	4	39770	64430		8
20~BukharianJew2	20	3	4	39770	64430		8
20~BukharianJew3	20	3	4	39770	64430		8
20~BukharianJew4	20	3	4	39770	64430		8
20~BukharianJew5	20	3	4	39770	64430		8
20~BukharianJew6	20	3	4	39770	64430		8
20~BukharianJew7	20	3	4	39770	64430		8
20~BukharianJew8	20	3	4	39770	64430		8
20~BukharianJew9	20	3	4	39770	64430		8
20~BukharianJewMargilan15	20	3	4	39770	64430		8
286~Chaldean01	30	3	6	33310	44360		4
286~Chaldean02	30	3	6	33310	44360		4
65~GRC10047490	55	0	0	42300	46300		4
65~GRC10047491	55	0	0	42300	46300		4
65~GRC10047493	55	0	0	42300	46300		4
65~GRC10047494	55	0	0	42300	46300		4
65~GRC10047495	55	0	0	42300	46300		4
65~GRC10047496	55	0	0	42300	46300		4
65~GRC10047504	55	0	0	42300	46300		4
65~GRC10047507	55	0	0	42300	46300		4
65~GRC10047510	55	0	0	42300	46300		4
65~GRC11053370	55	0	0	42300	46300		4
65~GRC11053371	55	0	0	42300	46300		4
Chechen_071_R02C02	55	0	0	43330	45650		0
236~R01C01	55	0	0	43330	45650		0
236~R01C02	55	0	0	43330	45650		0
236~R02C02	55	0	0	43330	45650		0
Chechen_202_R02C01	55	0	0	43330	45650		0
237~R01C01	55	0	0	43330	45650		0
237~R01C02	55	0	0	43330	45650		0
237~R02C01	55	0	0	43330	45650		0
Chechen_219_R01C01	55	0	0	43330	45650		0
137~CHCHN1	55	0	0	43330	45650		0
137~CHCHN2	55	0	0	43330	45650		0
137~CHCHN3	55	0	0	43330	45650		0
137~CHCHN4	55	0	0	43330	45650		0
137~CHCHN5	55	0	0	43330	45650		0
137~CHCHN6	55	0	0	43330	45650		0
206~R01C01	55	0	0	43480	43600		4
206~R01C02	55	0	0	43480	43600		4
206~R02C01	55	0	0	43480	43600		4
206~R02C02	55	0	0	43480	43600		4
238~R01C02	55	0	0	43480	43600		4
238~R02C01	55	0	0	43480	43600		4
238~R02C02	55	0	0	43480	43600		4
239~R01C01	55	0	0	43480	43600		4
239~R01C02	55	0	0	43480	43600		4
239~R02C01	55	0	0	43480	43600		4
102~CHRK-544	55	0	0	44200	41830		3
102~KCHE-1337	55	0	0	44200	41830		3
102~KCHE-1436	55	0	0	44200	41830		3
102~KCHE-1444	55	0	0	44200	41830		3
102~KCHE-1491	55	0	0	44200	41830		3
102~KCHE-1497	55	0	0	44200	41830		3
102~KCHE-1526	55	0	0	44200	41830		3
102~KCHE-1527	55	0	0	44200	41830		3
102~KCHE-1530	55	0	0	44200	41830		3
17~CYP15	23	1	1	35130	33430		0
17~CYP19	23	1	1	35130	33430		0
17~CYP19RL	23	1	1	35130	33430		0
17~CYP20	23	1	1	35130	33430		0
17~CYP22	23	1	1	35130	33430		0
17~CYP25	23	1	1	35130	33430		0
17~CYP27	23	1	1	35130	33430		0
17~CYP2RL	23	1	1	35130	33430		0
17~CYP30	23	1	1	35130	33430		0
17~CYP32	23	1	1	35130	33430		0
17~CYP34	23	1	1	35130	33430		0
17~CYP35	23	1	1	35130	33430		0
17~CYP37	23	1	1	35130	33430		0
17~CYP39	23	1	1	35130	33430		0
17~CYP41	23	1	1	35130	33430		0
17~CYP42	23	1	1	35130	33430		0
17~CYP45	23	1	1	35130	33430		0
17~CYP46	23	1	1	35130	33430		0
17~CYP5RL	23	1	1	35130	33430		0
17~Cyprus22AJ19	23	1	1	35130	33430		0
17~Cyprus24AJ19	23	1	1	35130	33430		0
121~DAG-146	55	0	0	42180	47220		3
121~DAG-161	55	0	0	42180	47220		3
121~DAG-165	55	0	0	42180	47220		3
121~DAG-206	55	0	0	42180	47220		3
121~DAG-225	55	0	0	42180	47220		3
121~DAG-231	55	0	0	42180	47220		3
121~DAG-232	55	0	0	42180	47220		3
121~DAG-350	55	0	0	42180	47220		3
78~GS000016135	57	3	4	32000	35000		7
78~GS000016136	57	3	4	32000	35000		7
78~GS000016137	57	3	4	32000	35000		7
78~HGDP00557	57	3	4	32000	35000		7
78~HGDP00558	57	3	4	32000	35000		7
78~HGDP00559	57	3	4	32000	35000		7
78~HGDP00560	57	3	4	32000	35000		7
78~HGDP00561	57	3	4	32000	35000		7
78~HGDP00562	57	3	4	32000	35000		7
78~HGDP00564	57	3	4	32000	35000		7
175~6AJ129	25	4	8	30170	31230		0
Egyptian_Copt_9236445178_R06C02	25	4	8	30170	31230		0
175~Copt001	25	4	8	30170	31230		0
175~Copt002	25	4	8	30170	31230		0
175~Copt003	25	4	8	30170	31230		0
175~Copt004	25	4	8	30170	31230		0
52~10AJ136	25	4	8	30040	31230		4
52~12AJ129	25	4	8	30040	31230		4
52~12AJ136	25	4	8	30040	31230		4
52~1AJ137	25	4	8	30040	31230		4
52~3AJ137	25	4	8	30040	31230		4
52~4AJ136	25	4	8	30040	31230		4
52~8AJ136	25	4	8	30040	31230		4
52~Egypt12AQ172	25	4	8	31040	31380		0
52~Egypt1AQ172	25	4	8	31040	31380		0
52~Egypt22TD21	25	4	8	31040	31380		0
52~Egypt3AQ172	25	4	8	30790	31000		0
52~Egypt5AQ172	25	4	8	31040	31380		0
52~Egypt7AQ172	25	4	8	31040	31380		0
EgyptianA_GRC10044035_Egyptian005	25	4	8	30040	31230		4
EgyptianA_GRC10044037_Egyptian010	25	4	8	30040	31230		4
53~10AJ137	25	4	8	30040	31230		4
53~15AJ137	25	4	8	30040	31230		4
53~16AJ137	25	4	8	30040	31230		4
53~2AJ137	25	4	8	30040	31230		4
53~4AJ137	25	4	8	30040	31230		4
53~5AJ136	25	4	8	30040	31230		4
53~7AJ136	25	4	8	30040	31230		4
53~8AJ129	25	4	8	30040	31230		4
53~9AJ129	25	4	8	30040	31230		4
53~Egypt15AQ172	25	4	8	31040	31380		0
53~Egypt8AT113	25	4	8	31040	31380		0
53~Egypt9AQ172	25	4	8	31040	31380		0
53~Egypt9AQ177	25	4	8	31040	31380		0
EgyptianB_GRC10044034_Egyptian109	25	4	8	30040	31230		4
EgyptianB_GRC10044038_Egyptian011	25	4	8	30040	31230		4
EgyptianB_GRC10044039_Egyptian013	25	4	8	30040	31230		4
EgyptianB_GRC10044040_Egyptian015	25	4	8	30040	31230		4
EgyptianB_GRC10044043_Egyptian026	25	4	8	30040	31230		4
79~UAE15	3	2	3	24450	54380		9
79~UAE17	3	2	3	24450	54380		9
79~UAE20	3	2	3	24450	54380		9
79~UAE21	3	2	3	24450	54380		9
79~UAE22	3	2	3	24450	54380		9
79~UAE23	3	2	3	24450	54380		9
79~UAE5	3	2	3	24450	54380		9
79~UAE50	3	2	3	24450	54380		9
79~UAE52	3	2	3	24450	54380		9
79~UAE9	3	2	3	24450	54380		9
103~APPG7555864	3	2	3	24450	54380		9
103~APPG7555874	3	2	3	24450	54380		9
103~APPG7555899	3	2	3	24450	54380		9
103~APPG7555901	3	2	3	24450	54380		9
103~APPG7555902	3	2	3	24450	54380		9
103~APPG7555910	3	2	3	24450	54380		9
103~APPG7555912	3	2	3	24450	54380		9
103~APPG7555913	3	2	3	24450	54380		9
103~APPG7555915	3	2	3	24450	54380		9
176~APPG7555867	3	2	3	24450	54380		9
176~APPG7555893	3	2	3	24450	54380		9
176~APPG7555896	3	2	3	24450	54380		9
176~APPG7555908	3	2	3	24450	54380		9
176~APPG7555961	3	2	3	24450	54380		9
244~AJAR1	1	0	2	40930	40840		3
244~AJAR2	1	0	2	40930	40840		3
244~AJAR3	1	0	2	40930	40840		3
245~GUR2	1	0	2	40930	40840		3
245~GUR3	1	0	2	40930	40840		3
245~GUR4	1	0	2	40930	40840		3
Georgian_Imer_GEO38_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO51_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO71_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO73_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO75_georgia_imer	1	0	2	40930	40840		3
178~IMR1	1	0	2	40930	40840		3
178~IMR2	1	0	2	40930	40840		3
178~IMR3	1	0	2	40930	40840		3
178~IMR4	1	0	2	40930	40840		3
178~IMR5	1	0	2	40930	40840		3
66~GeorgianJew1577	26	3	4	41720	44780		0
66~GeorgianJew1594	26	3	4	41720	44780		0
66~GeorgianJew1607	26	3	4	41720	44780		0
66~GeorgianJew1654	26	3	4	41720	44780		0
66~GeorgianJew1671	26	3	4	41720	44780		0
66~GeorgianJew1883	26	3	4	41720	44780		0
66~GeorgianJew1971	26	3	4	41720	44780		0
66~GRC12118107	1	3	4	40930	40840		3
66~GRC12118108	1	3	4	40930	40840		3
66~GRC12118125	1	3	4	40930	40840		3
179~KAKH1	1	0	2	40930	40840		3
179~KAKH2	1	0	2	40930	40840		3
179~KAKH3	1	0	2	40930	40840		3
179~KAKH4	1	0	2	40930	40840		3
179~KAKH5	1	0	2	40930	40840		3
154~KRT1	1	0	2	40930	40840		3
154~KRT2	1	0	2	40930	40840		3
154~KRT3	1	0	2	40930	40840		3
154~KRT4	1	0	2	40930	40840		3
154~KRT5	1	0	2	40930	40840		3
154~KRT6	1	0	2	40930	40840		3
209~KHEVS1	1	0	2	40930	40840		3
209~KHEVS2	1	0	2	40930	40840		3
209~KHEVS3	1	0	2	40930	40840		3
209~KHEVS4	1	0	2	40930	40840		3
Georgian_Laz_GEO1_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO10_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO19_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO28_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO7_georgian_laz	1	0	2	40930	40840		3
54~LAZ1	1	0	2	40930	40840		3
54~LAZ10	1	0	2	40930	40840		3
54~LAZ11	1	0	2	40930	40840		3
54~LAZ12	1	0	2	40930	40840		3
54~LAZ13	1	0	2	40930	40840		3
54~LAZ2	1	0	2	40930	40840		3
54~LAZ3	1	0	2	40930	40840		3
54~LAZ4	1	0	2	40930	40840		3
54~LAZ5	1	0	2	40930	40840		3
54~LAZ6	1	0	2	40930	40840		3
54~LAZ7	1	0	2	40930	40840		3
54~LAZ8	1	0	2	40930	40840		3
54~LAZ9	1	0	2	40930	40840		3
180~SMG1	1	0	2	40930	40840		3
180~SMG2	1	0	2	40930	40840		3
180~SMG3	1	0	2	40930	40840		3
180~SMG4	1	0	2	40930	40840		3
180~SMG5	1	0	2	40930	40840		3
181~MSKH1	1	0	2	40930	40840		3
181~MSKH2	1	0	2	40930	40840		3
181~MSKH3	1	0	2	40930	40840		3
181~MSKH4	1	0	2	40930	40840		3
181~MSKH5	1	0	2	40930	40840		3
290~NE1	1	0	2	40930	40840		3
290~NE2	1	0	2	40930	40840		3
Georgian_Samtckhe_GEO-002	1	0	2	40930	40840		3
123~SVN1	1	0	2	40930	40840		3
123~SVN10	1	0	2	40930	40840		3
123~SVN2	1	0	2	40930	40840		3
123~SVN3	1	0	2	40930	40840		3
123~SVN4	1	0	2	40930	40840		3
123~SVN5	1	0	2	40930	40840		3
123~SVN8	1	0	2	40930	40840		3
123~SVN9	1	0	2	40930	40840		3
182~TUSH1	1	0	2	40930	40840		3
182~TUSH2	1	0	2	40930	40840		3
182~TUSH3	1	0	2	40930	40840		3
182~TUSH4	1	0	2	40930	40840		3
182~TUSH5	1	0	2	40930	40840		3
67~WG1	1	0	2	40930	40840		3
67~WG10	1	0	2	40930	40840		3
67~WG2	1	0	2	40930	40840		3
67~WG3	1	0	2	40930	40840		3
67~WG4	1	0	2	40930	40840		3
67~WG5	1	0	2	40930	40840		3
67~WG6	1	0	2	40930	40840		3
67~WG7	1	0	2	40930	40840		3
67~WG8	1	0	2	40930	40840		3
67~WG9	1	0	2	40930	40840		3
25~GRC11053384	55	0	0	42300	46300		4
25~GRC11053385	55	0	0	42300	46300		4
25~GRC11053386	55	0	0	42300	46300		4
25~GRC11053387	55	0	0	42300	46300		4
25~GRC11053388	55	0	0	42300	46300		4
25~GRC11053389	55	0	0	42300	46300		4
25~GRC11053390	55	0	0	42300	46300		4
25~GRC11053392	55	0	0	42300	46300		4
25~GRC11053393	55	0	0	42300	46300		4
25~GRC11053394	55	0	0	42300	46300		4
25~GRC11053395	55	0	0	42300	46300		4
25~GRC11053396	55	0	0	42300	46300		4
25~GRC11053397	55	0	0	42300	46300		4
25~GRC11053398	55	0	0	42300	46300		4
25~GRC11053399	55	0	0	42300	46300		4
25~GRC11053400	55	0	0	42300	46300		4
25~GRC11053401	55	0	0	42300	46300		4
26~GRC10044019	55	0	0	42300	46300		4
26~GRC10044020	55	0	0	42300	46300		4
26~GRC10044021	55	0	0	42300	46300		4
26~GRC10044022	55	0	0	42300	46300		4
26~GRC10044023	55	0	0	42300	46300		4
26~GRC10044024	55	0	0	42300	46300		4
26~GRC10044025	55	0	0	42300	46300		4
26~GRC10044026	55	0	0	42300	46300		4
26~GRC10044923	55	0	0	42300	46300		4
26~GRC10044924	55	0	0	42300	46300		4
26~GRC10044925	55	0	0	42300	46300		4
26~GRC10044926	55	0	0	42300	46300		4
26~GRC10044927	55	0	0	42300	46300		4
26~GRC10044928	55	0	0	42300	46300		4
26~GRC10044929	55	0	0	42300	46300		4
26~GRC10044930	55	0	0	42300	46300		4
26~GRC10044931	55	0	0	42300	46300		4
80~ING-1154	55	0	0	43520	44580		3
80~ING-1167	55	0	0	43520	44580		3
80~ING-1168	55	0	0	43520	44580		3
80~ING-1169	55	0	0	43520	44580		3
80~ING-1176	55	0	0	43520	44580		3
80~ING-1177	55	0	0	43520	44580		3
80~ING-1178	55	0	0	43520	44580		3
80~ING-1179	55	0	0	43520	44580		3
80~ING-1206	55	0	0	43520	44580		3
80~ING-1330	55	0	0	43520	44580		3
293~Ahwaz01	27	5	9	31900	54370		6
55~10AM187	27	5	9	27180	56270		5
55~11AM187	27	5	9	27180	56270		5
55~13AM185	27	5	9	27180	56270		5
55~16AM185	27	5	9	27180	56270		5
55~6AM187	27	5	9	27180	56270		5
Iranian_Bandari_9238348109_R05C01	27	5	9	27180	56270		5
55~9AM185	27	5	9	27180	56270		5
55~9AM187	27	5	9	27180	56270		5
55~BanII38	27	5	9	27180	56270		5
55~BanII4	27	5	9	27180	56270		5
55~BanII40	27	5	9	27180	56270		5
55~BanII47	27	5	9	27180	56270		5
55~BanII80	27	5	9	27180	56270		5
55~BanII90	27	5	9	27180	56270		5
156~IGPESFIRN001	27	5	9	31900	54370		6
156~IGPESFIRN002	27	5	9	31900	54370		6
156~IREJ-T009	27	5	9	32670	51670		6
156~IREJ-T027	27	5	9	33990	51430		6
156~IREJ-T040	27	5	9	33990	51430		6
156~IREJ-T101	27	5	9	33230	50320		6
Iranian_Cosmopolitan_Tehran_GRC10044969_Iranian01	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044970_Iranian07	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044971_Iranian08	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044972_Iranian12	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044973_Iranian14	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044974_Iranian24	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044975_Iranian26	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044976_Iranian27	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044977_Iranian31	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044978_Iranian39	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_GRC10044979_Iranian52	27	5	9	31900	54370		6
Iranian_Cosmopolitan_Tehran_IREJ-T023	27	5	9	35690	51390		6
39~GRC12118101	27	3	4	31900	54370		6
39~GRC12118121	27	3	4	31900	54370		6
39~IranianJew1132	27	3	4	35700	51420		0
39~IranianJew1143	27	3	4	35700	51420		0
39~IranianJew1159	27	3	4	35700	51420		0
39~IranianJew1409	27	3	4	35700	51420		0
39~IranianJew1513	27	3	4	35700	51420		0
39~IranianJew1556	27	3	4	35700	51420		0
39~IranianJew1832	27	3	4	35700	51420		0
39~IranianJew1845	27	3	4	35700	51420		0
39~IranJew1419	27	3	4	31900	54370		6
39~IranJew1425	27	3	4	31900	54370		6
39~IranJew4485	27	3	4	31900	54370		6
39~IranJew4685	27	3	4	31900	54370		6
294~IGPLBXIRN001	27	5	9	31900	54370		6
294~IGPLBXIRN004	27	5	9	31900	54370		6
82~PV009	27	5	9	33470	48340		5
82~PV010	27	5	9	33470	48340		5
82~PV011	27	5	9	33470	48340		5
82~PV012	27	5	9	33470	48340		5
82~PV013	27	5	9	33470	48340		5
82~PV014	27	5	9	33470	48340		5
82~PV015	27	5	9	33470	48340		5
82~PV016	27	5	9	33470	48340		5
82~PV017	27	5	9	33470	48340		5
82~PV018	27	5	9	33470	48340		5
83~PV019	27	5	9	36530	52670		5
83~PV020	27	5	9	36530	52670		5
83~PV021	27	5	9	36530	52670		5
83~PV022	27	5	9	36530	52670		5
83~PV023	27	5	9	36530	52670		5
83~PV024	27	5	9	36530	52670		5
83~PV025	27	5	9	36530	52670		5
83~PV026	27	5	9	36530	52670		5
83~PV027	27	5	9	36530	52670		5
83~PV028	27	5	9	36530	52670		5
140~IGPPRSIRN001	27	5	9	31900	54370		6
140~IGPPRSIRN002	27	5	9	31900	54370		6
140~IGPPRSIRN004	27	5	9	31900	54370		6
140~IGPPRSIRN005	27	5	9	31900	54370		6
140~IGPPRSIRN006	27	5	9	31900	54370		6
140~IREJ-T111	27	5	9	29620	52530		6
140~IREJ-T184	27	5	9	29620	52530		6
104~12AQ60	27	5	9	31900	54370		6
104~12AQ69	27	5	9	31900	54370		6
104~15AQ74	27	5	9	31900	54370		6
104~16AM111	27	5	9	31900	54370		6
104~3AQ101	27	5	9	31900	54370		6
104~5AM111	27	5	9	31900	54370		6
104~8AM100	27	5	9	31900	54370		6
104~8AQ101	27	5	9	31900	54370		6
104~9AM100	27	5	9	31900	54370		6
105~PV029	27	5	9	29590	52580		5
105~PV030	27	5	9	29590	52580		5
105~PV032	27	5	9	29590	52580		5
105~PV033	27	5	9	29590	52580		5
105~PV034	27	5	9	29590	52580		5
105~PV035	27	5	9	29590	52580		5
105~PV036	27	5	9	29590	52580		5
105~PV037	27	5	9	29590	52580		5
105~PV038	27	5	9	29590	52580		5
Iranian_Persian_Yazd_GRC11054358_Iranian004	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054359_Iranian007	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054360_Iranian015	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054361_Iranian017	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054362_Iranian018	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054363_Iranian045	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054364_Iranian046	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054366_Iranian052	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054367_Iranian059	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054368_Iranian061	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054369_Iranian062	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054374_Iranian080	27	5	9	31900	54370		6
Iranian_Persian_Yazd_GRC11054375_Iranian082	27	5	9	31900	54370		6
Iranian_Persian_Yazd_IREJ-T053	27	5	9	31900	54370		6
Iranian_Persian_Yazd_Yazd19_IGPYZDIRN001	27	5	9	31900	54370		6
9~SH001	27	5	9	29630	52500		6
9~SH003	27	5	9	29630	52500		6
9~SH004	27	5	9	29630	52500		6
9~SH005	27	5	9	29630	52500		6
9~SH007	27	5	9	29630	52500		6
9~SH008	27	5	9	29630	52500		6
9~T003	27	5	9	35690	51390		6
9~T006	27	5	9	35690	51390		6
9~T007	27	5	9	35690	51390		6
9~T010	27	5	9	35690	51390		6
9~T011	27	5	9	35690	51390		6
9~T012	27	5	9	35690	51390		6
9~T013	27	5	9	35690	51390		6
9~T015	27	5	9	35690	51390		6
9~T016	27	5	9	35690	51390		6
9~YZ019	27	5	9	31900	54370		6
9~YZ021	27	5	9	31900	54370		6
9~YZ022	27	5	9	31900	54370		6
9~YZ030	27	5	9	31900	54370		6
9~YZ033	27	5	9	31900	54370		6
9~YZ035	27	5	9	31900	54370		6
9~YZ037	27	5	9	31900	54370		6
9~YZ039	27	5	9	31900	54370		6
9~YZ041	27	5	9	31900	54370		6
106~Baghdad01	30	3	6	33310	44360		4
106~Baghdad02	30	3	6	33310	44360		4
106~Baghdad03	30	3	6	33310	44360		4
106~Baghdad04	30	3	6	33310	44360		4
106~Central01	30	3	6	33310	44360		4
106~Central02	30	3	6	33310	44360		4
106~Dhuluiya01	30	3	6	33310	44360		4
106~Samarra01	30	3	6	33310	44360		4
106~Tikrit01	30	3	6	33310	44360		4
Iraqi_Arab_South_Az_Zubayr01	30	3	6	30510	47780		4
107~Basra01	30	3	6	30510	47780		4
107~Basra02	30	3	6	30510	47780		4
107~Basra03	30	3	6	30510	47780		4
107~Shatra01	30	3	6	30510	47780		4
107~SIRQMUS02	30	3	6	30510	47780		4
107~SIRQMUS04	30	3	6	30510	47780		4
107~SIRQMUS05	30	3	6	30510	47780		4
107~South01	30	3	6	30510	47780		4
107~South02	30	3	6	30510	47780		4
295~Anah01	30	3	6	33420	43300		4
295~Anbar01	30	3	6	33420	43300		4
84~GRC12118082	30	3	4	33310	44360		8
84~GRC12118102	30	3	4	33310	44360		8
84~GRC12118129	30	3	4	33310	44360		8
84~IraqiJew1417	30	3	4	33330	44420		0
84~IraqiJew1430	30	3	4	33330	44420		0
84~IraqiJew1771	30	3	4	33330	44420		0
84~IraqiJew4061	30	3	4	33330	44420		0
84~IraqiJew4241	30	3	4	33330	44420		0
84~IraqiJew4291	30	3	4	33330	44420		0
184~GS000014474	32	3	4	32050	35910		0
184~GS000016181	32	3	4	32050	35910		0
184~Jordan214	32	3	4	32050	35910		0
184~Jordan307	32	3	4	32050	35910		0
184~Jordan387	32	3	4	32050	35910		0
211~R01C01	55	0	0	43480	43600		4
211~R01C02	55	0	0	43480	43600		4
211~R02C01	55	0	0	43480	43600		4
211~R02C02	55	0	0	43480	43600		4
248~R01C01	55	0	0	43480	43600		4
248~R01C02	55	0	0	43480	43600		4
248~R02C01	55	0	0	43480	43600		4
249~R01C01	55	0	0	43480	43600		4
249~R01C02	55	0	0	43480	43600		4
249~R02C01	55	0	0	43480	43600		4
125~Kab-10	55	0	0	43410	43320		3
125~Kab-13	55	0	0	43410	43320		3
125~Kab-16	55	0	0	43410	43320		3
125~Kab-24	55	0	0	43410	43320		3
125~Kab-26	55	0	0	43410	43320		3
125~Kab-30	55	0	0	43410	43320		3
125~Kab-5	55	0	0	43410	43320		3
125~LPGH-139	55	0	0	43410	43320		3
108~DAG06-260	55	0	0	42150	47630		3
108~DAG06-261	55	0	0	42150	47630		3
108~DAG06-262	55	0	0	42150	47630		3
108~DAG06-578	55	0	0	42150	47630		3
108~DAG06-786	55	0	0	42150	47630		3
108~DAG06-824	55	0	0	42150	47630		3
108~DAG06-826	55	0	0	42150	47630		3
108~DAG06-830	55	0	0	42150	47630		3
Karachay_192_R01C01	55	0	0	43480	43600		4
Karachay_192_R02C02	55	0	0	43480	43600		4
Karachay_243_R01C01	55	0	0	43480	43600		4
Karachay_243_R01C02	55	0	0	43480	43600		4
Karachay_244_R01C01	55	0	0	43480	43600		4
Karachay_244_R02C02	55	0	0	43480	43600		4
Karachay_871_R02C01	55	0	0	43480	43600		4
Karachay_872_R01C01	55	0	0	43480	43600		4
Karachay_872_R01C02	55	0	0	43480	43600		4
40~ABA-035	55	0	0	43940	42520		3
40~ABA-048	55	0	0	43940	42520		3
40~ABA-052	55	0	0	43940	42520		3
40~ABA-056	55	0	0	43940	42520		3
40~ABA-065	55	0	0	43940	42520		3
40~ABA-069	55	0	0	43940	42520		3
40~ABA-078	55	0	0	43940	42520		3
40~ABA-085	55	0	0	43940	42520		3
40~ABA-091	55	0	0	43940	42520		3
40~ABA-099	55	0	0	43940	42520		3
40~ABA-100	55	0	0	43940	42520		3
40~KRCH1	55	0	0	43480	43600		4
40~KRCH2	55	0	0	43480	43600		4
40~KRCH3	55	0	0	43480	43600		4
296~Karaite1	25	3	4	30040	31230		8
296~Karaite2	25	3	4	30040	31230		8
141~GRC11053410	55	0	0	42300	46300		4
141~GRC11053411	55	0	0	42300	46300		4
141~GRC11053412	55	0	0	42300	46300		4
141~GRC11053413	55	0	0	42300	46300		4
141~GRC11053414	55	0	0	42300	46300		4
141~GRC11053415	55	0	0	42300	46300		4
141~GRC11053416	55	0	0	42300	46300		4
157~DAG-180	55	0	0	42080	47580		3
157~DAG-200	55	0	0	42080	47580		3
157~DAG-205	55	0	0	42080	47580		3
157~DAG-210	55	0	0	42080	47580		3
157~DAG-211	55	0	0	42080	47580		3
157~DAG-213	55	0	0	42080	47580		3
7~GRC11053341	55	0	0	43250	46580		0
7~GRC11053348	55	0	0	43250	46580		0
7~GRC11053349	55	0	0	43250	46580		0
7~GRC11053351	55	0	0	43250	46580		0
7~GRC11053352	55	0	0	43250	46580		0
7~GRC11053353	55	0	0	43250	46580		0
7~GRC11053354	55	0	0	43250	46580		0
7~GRC11053355	55	0	0	43250	46580		0
7~GRC11053356	55	0	0	43250	46580		0
7~GRC11053357	55	0	0	43250	46580		0
7~GRC11053358	55	0	0	43250	46580		0
7~GRC11053359	55	0	0	43250	46580		0
7~GRC11053360	55	0	0	43250	46580		0
7~GRC11053362	55	0	0	43250	46580		0
7~GRC11053363	55	0	0	43250	46580		0
7~GRC11053364	55	0	0	43250	46580		0
7~Kumyk22	55	0	0	43250	46580		0
7~kumyks1	55	0	0	43250	46580		0
7~kumyks4	55	0	0	43250	46580		0
7~kumyks41	55	0	0	43250	46580		0
7~kumyks44	55	0	0	43250	46580		0
7~kumyks90	55	0	0	43250	46580		0
7~kumyks93	55	0	0	43250	46580		0
7~kumyks94	55	0	0	43250	46580		0
7~kumyks97	55	0	0	43250	46580		0
7~kumyks98	55	0	0	43250	46580		0
69~KRD-14	55	5	9	44580	39420		3
69~KRD-31	55	5	9	44580	39420		3
69~KRD-40	55	5	9	44580	39420		3
69~KRD-43	55	5	9	44580	39420		3
69~KRD-45	55	5	9	44580	39420		3
69~KRD-49	55	5	9	44580	39420		3
69~KRD-5	55	5	9	44580	39420		3
69~KRD-8	55	5	9	44580	39420		3
69~kurd1101	55	5	9	44580	39420		3
69~kurd1156	55	5	9	44580	39420		3
69~kurd1159	55	5	9	44580	39420		3
158~KurdishJew1	30	3	4	36190	44010		8
158~KurdishJew2	30	3	4	36190	44010		8
158~KurdishJew3	30	3	4	36190	44010		8
158~KurdishJew4	30	3	4	36190	44010		8
158~KurdishJew5	30	3	4	36190	44010		8
Lak_DAG-325	55	0	0	42170	47120		3
Lak_DAG-335	55	0	0	42170	47120		3
Lak_DAG-336	55	0	0	42170	47120		3
Lak_DAG-344	55	0	0	42170	47120		3
Lak_DAG-371	55	0	0	42170	47120		3
Lak_DAG-372	55	0	0	42170	47120		3
Lak_DAG-376	55	0	0	42170	47120		3
Lak_DAG-388	55	0	0	42170	47120		3
Lak_DAG-390	55	0	0	42170	47120		3
Lak_DAG-400	55	0	0	42170	47120		3
Lak_DAG352_lak	55	0	0	42170	47120		3
Lak_DAG355_lak	55	0	0	42170	47120		3
Lak_DAG366_lak	55	0	0	42170	47120		3
Lak_DAG367_lak	55	0	0	42170	47120		3
Lak_DAG387_lak	55	0	0	42170	47120		3
Lak_DAG393_lak	55	0	0	42170	47120		3
Lak_DAG397_lak	55	0	0	42170	47120		3
Lak_GRC11053310	55	0	0	42170	47120		3
Lak_GRC11053311	55	0	0	42170	47120		3
Lak_GRC11053312	55	0	0	42170	47120		3
Lak_GRC11053313	55	0	0	42170	47120		3
Lak_GRC11053314	55	0	0	42170	47120		3
Lak_GRC11053315	55	0	0	42170	47120		3
Lak_GRC11053316	55	0	0	42170	47120		3
Lak_GRC11053317	55	0	0	42170	47120		3
Lak_GRC11053318	55	0	0	42170	47120		3
Lak_GRC11053319	55	0	0	42170	47120		3
Lak_GRC11053320	55	0	0	42170	47120		3
Lak_GRC11053321	55	0	0	42170	47120		3
Lak_GRC11053322	55	0	0	42170	47120		3
Lak_GRC11053323	55	0	0	42170	47120		3
Lak_GRC11053324	55	0	0	42170	47120		3
Lak_GRC11053325	55	0	0	42170	47120		3
Lak_GRC11053326	55	0	0	42170	47120		3
Lak_GRC11053327	55	0	0	42170	47120		3
Lak_GRC11053464	55	0	0	42170	47120		3
Lak_GRC11053465	55	0	0	42170	47120		3
Lak_GRC11053466	55	0	0	42170	47120		3
Lak_GRC11053467	55	0	0	42170	47120		3
Lak_GRC11053469	55	0	0	42170	47120		3
Lak_GRC11053470	55	0	0	42170	47120		3
Lak_GRC11053471	55	0	0	42170	47120		3
Lak_GRC11053472	55	0	0	42170	47120		3
Lak_GRC11053473	55	0	0	42170	47120		3
Lak_GRC11053474	55	0	0	42170	47120		3
Lak_GRC11053475	55	0	0	42170	47120		3
Lak_GRC11053476	55	0	0	42170	47120		3
Lak_GRC11053477	55	0	0	42170	47120		3
Lak_GRC11053478	55	0	0	42170	47120		3
Lak_GRC11053479	55	0	0	42170	47120		3
Lak_GRC11053480	55	0	0	42170	47120		3
Lak_GRC11053481	55	0	0	42170	47120		3
109~Lebanese10AR37	37	3	4	33900	35510		5
109~Lebanese15AR37	37	3	4	33900	35510		5
109~Lebanese1AQ127	37	3	4	33900	35510		5
109~Lebanese1AQ170	37	3	4	33900	35510		5
109~Lebanese22BA23	37	3	4	33900	35510		5
109~Lebanese4AQ115	37	3	4	33900	35510		5
109~Lebanese6AQ115	37	3	4	33900	35510		5
109~Lebanese6AQ170	37	3	4	33900	35510		5
109~Lebanese8AS15	37	3	4	33900	35510		5
85~1056	37	3	4	33820	35570		0
85~1153	37	3	4	33820	35570		0
85~1247	37	3	4	33820	35570		0
85~1271	37	3	4	33820	35570		0
85~252	37	3	4	33820	35570		0
85~555	37	3	4	33820	35570		0
85~799	37	3	4	33820	35570		0
85~927	37	3	4	33820	35570		0
85~971	37	3	4	33820	35570		0
85~981	37	3	4	33820	35570		0
86~R01C01	37	3	4	33820	35570		0
86~R01C02	37	3	4	33820	35570		0
86~R02C02	37	3	4	33820	35570		0
86~R03C01	37	3	4	33820	35570		0
86~R03C02	37	3	4	33820	35570		0
86~R04C01	37	3	4	33820	35570		0
86~R04C02	37	3	4	33820	35570		0
86~R05C01	37	3	4	33820	35570		0
86~R05C02	37	3	4	33820	35570		0
86~R06C01	37	3	4	33820	35570		0
142~R01C02	37	3	4	33820	35570		0
142~R03C01	37	3	4	33820	35570		0
142~R03C02	37	3	4	33820	35570		0
142~R04C02	37	3	4	33820	35570		0
142~R05C01	37	3	4	33820	35570		0
142~R05C02	37	3	4	33820	35570		0
142~R06C02	37	3	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9236445147_R04C01	37	3	4	33820	35570		0
110~R01C01	37	3	4	33820	35570		0
110~R01C02	37	3	4	33820	35570		0
110~R02C01	37	3	4	33820	35570		0
110~R03C01	37	3	4	33820	35570		0
110~R03C02	37	3	4	33820	35570		0
110~R04C02	37	3	4	33820	35570		0
110~R05C02	37	3	4	33820	35570		0
110~R06C01	37	3	4	33820	35570		0
110~R06C02	37	3	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9236445206_R04C02	37	3	4	33820	35570		0
297~R01C01	37	3	4	33820	35570		0
297~R05C02	37	3	4	33820	35570		0
143~R01C01	37	3	4	33820	35570		0
143~R01C02	37	3	4	33820	35570		0
143~R02C02	37	3	4	33820	35570		0
143~R03C02	37	3	4	33820	35570		0
143~R04C01	37	3	4	33820	35570		0
143~R04C02	37	3	4	33820	35570		0
143~R06C02	37	3	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9238348017_R06C02	37	3	4	33820	35570		0
126~R01C01	37	3	4	33820	35570		0
126~R01C02	37	3	4	33820	35570		0
126~R02C01	37	3	4	33820	35570		0
126~R02C02	37	3	4	33820	35570		0
126~R03C01	37	3	4	33820	35570		0
126~R03C02	37	3	4	33820	35570		0
126~R04C01	37	3	4	33820	35570		0
126~R05C02	37	3	4	33820	35570		0
250~R04C02	37	3	4	33820	35570		0
250~R05C01	37	3	4	33820	35570		0
250~R05C02	37	3	4	33820	35570		0
70~Lebanese10AQ127	37	3	4	33900	35510		5
70~Lebanese11AS14	37	3	4	33900	35510		5
70~Lebanese20AR21	37	3	4	33900	35510		5
70~Lebanese24AR27	37	3	4	33900	35510		5
70~Lebanese2AQ121	37	3	4	33900	35510		5
70~Lebanese2AQ127	37	3	4	33900	35510		5
70~Lebanese30AR21	37	3	4	33900	35510		5
70~Lebanese6AS15	37	3	4	33900	35510		5
70~Lebanese7AQ150	37	3	4	33900	35510		5
70~Lebanese7AR20	37	3	4	33900	35510		5
70~Lebanese7AR23	37	3	4	33900	35510		5
185~R01C02	37	3	4	33820	35570		0
185~R04C02	37	3	4	33820	35570		0
185~R05C02	37	3	4	33820	35570		0
185~R06C01	37	3	4	33820	35570		0
185~R06C02	37	3	4	33820	35570		0
87~R01C01	37	3	4	33820	35570		0
87~R01C02	37	3	4	33820	35570		0
87~R02C01	37	3	4	33820	35570		0
87~R02C02	37	3	4	33820	35570		0
87~R03C01	37	3	4	33820	35570		0
87~R03C02	37	3	4	33820	35570		0
87~R04C01	37	3	4	33820	35570		0
87~R04C02	37	3	4	33820	35570		0
87~R05C01	37	3	4	33820	35570		0
87~R05C02	37	3	4	33820	35570		0
88~R01C01	37	3	4	33820	35570		0
88~R02C01	37	3	4	33820	35570		0
88~R02C02	37	3	4	33820	35570		0
88~R03C01	37	3	4	33820	35570		0
88~R03C02	37	3	4	33820	35570		0
88~R04C02	37	3	4	33820	35570		0
88~R05C01	37	3	4	33820	35570		0
88~R05C02	37	3	4	33820	35570		0
88~R06C01	37	3	4	33820	35570		0
88~R06C02	37	3	4	33820	35570		0
89~R01C02	37	3	4	33820	35570		0
89~R02C01	37	3	4	33820	35570		0
89~R02C02	37	3	4	33820	35570		0
89~R03C01	37	3	4	33820	35570		0
89~R03C02	37	3	4	33820	35570		0
89~R04C01	37	3	4	33820	35570		0
89~R04C02	37	3	4	33820	35570		0
89~R05C01	37	3	4	33820	35570		0
89~R06C01	37	3	4	33820	35570		0
89~R06C02	37	3	4	33820	35570		0
Lebanese_Orthodox_Christian_Koura_9238348012_R05C02	37	3	4	33820	35570		0
Lebanese_Orthodox_Christian_Koura_9238348074_R02C02	37	3	4	33820	35570		0
251~R04C02	37	3	4	33820	35570		0
251~R05C02	37	3	4	33820	35570		0
251~R06C02	37	3	4	33820	35570		0
90~R01C01	37	3	4	33820	35570		0
90~R01C02	37	3	4	33820	35570		0
90~R02C01	37	3	4	33820	35570		0
90~R02C02	37	3	4	33820	35570		0
90~R03C01	37	3	4	33820	35570		0
90~R03C02	37	3	4	33820	35570		0
90~R04C01	37	3	4	33820	35570		0
90~R04C02	37	3	4	33820	35570		0
90~R05C02	37	3	4	33820	35570		0
90~R06C01	37	3	4	33820	35570		0
5~10AT105	37	3	4	33820	35570		0
5~10AT108	37	3	4	33820	35570		0
5~10AT110	37	3	4	33820	35570		0
5~10AT112	37	3	4	33820	35570		0
5~11AT108	37	3	4	33820	35570		0
5~12AT109	37	3	4	33820	35570		0
5~12AT114	37	3	4	33820	35570		0
5~13AT106	37	3	4	33820	35570		0
5~13AT114	37	3	4	33820	35570		0
5~15AT106	37	3	4	33820	35570		0
5~15AT107	37	3	4	33820	35570		0
5~15AT110	37	3	4	33820	35570		0
5~15AT112	37	3	4	33820	35570		0
5~1AT110	37	3	4	33820	35570		0
5~2AT112	37	3	4	33820	35570		0
5~3AT109	37	3	4	33820	35570		0
5~3AT115	37	3	4	33820	35570		0
5~4AT110	37	3	4	33820	35570		0
5~4AT114	37	3	4	33820	35570		0
5~5AT114	37	3	4	33820	35570		0
5~6AT112	37	3	4	33820	35570		0
5~6AT114	37	3	4	33820	35570		0
5~7AT107	37	3	4	33820	35570		0
5~7AT109	37	3	4	33820	35570		0
5~7AT112	37	3	4	33820	35570		0
5~7AT113	37	3	4	33820	35570		0
5~8AT108	37	3	4	33820	35570		0
5~8AT110	37	3	4	33820	35570		0
2~11AT111	37	3	4	33820	35570		0
2~11AT115	37	3	4	33820	35570		0
2~12AT108	37	3	4	33820	35570		0
2~12AT110	37	3	4	33820	35570		0
2~12AT113	37	3	4	33820	35570		0
2~13AT105	37	3	4	33820	35570		0
2~13AT111	37	3	4	33820	35570		0
2~13AT112	37	3	4	33820	35570		0
2~13AT115	37	3	4	33820	35570		0
2~14AT105	37	3	4	33820	35570		0
2~14AT110	37	3	4	33820	35570		0
2~15AT109	37	3	4	33820	35570		0
2~16AT107	37	3	4	33820	35570		0
2~16AT110	37	3	4	33820	35570		0
2~16AT113	37	3	4	33820	35570		0
2~2AT106	37	3	4	33820	35570		0
2~2AT113	37	3	4	33820	35570		0
2~2AT114	37	3	4	33820	35570		0
2~3AT106	37	3	4	33820	35570		0
2~3AT108	37	3	4	33820	35570		0
2~3AT110	37	3	4	33820	35570		0
2~3AT112	37	3	4	33820	35570		0
2~4AT106	37	3	4	33820	35570		0
2~4AT108	37	3	4	33820	35570		0
2~4AT109	37	3	4	33820	35570		0
2~4AT111	37	3	4	33820	35570		0
2~4AT112	37	3	4	33820	35570		0
2~4AT115	37	3	4	33820	35570		0
2~5AT106	37	3	4	33820	35570		0
2~5AT109	37	3	4	33820	35570		0
2~5AT110	37	3	4	33820	35570		0
2~5AT115	37	3	4	33820	35570		0
2~6AT115	37	3	4	33820	35570		0
2~7AT105	37	3	4	33820	35570		0
2~7AT111	37	3	4	33820	35570		0
2~7AT114	37	3	4	33820	35570		0
2~7AT115	37	3	4	33820	35570		0
2~8AT109	37	3	4	33820	35570		0
2~9AT107	37	3	4	33820	35570		0
2~9AT110	37	3	4	33820	35570		0
2~9AT111	37	3	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236442092_R02C01	37	3	4	33820	35570		0
252~R02C01	37	3	4	33820	35570		0
252~R02C02	37	3	4	33820	35570		0
252~R04C01	37	3	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236445201_R04C01	37	3	4	33820	35570		0
253~R03C02	37	3	4	33820	35570		0
253~R05C02	37	3	4	33820	35570		0
253~R06C02	37	3	4	33820	35570		0
254~R03C01	37	3	4	33820	35570		0
254~R05C01	37	3	4	33820	35570		0
254~R06C01	37	3	4	33820	35570		0
212~R04C02	37	3	4	33820	35570		0
212~R05C01	37	3	4	33820	35570		0
212~R06C01	37	3	4	33820	35570		0
212~R06C02	37	3	4	33820	35570		0
186~R01C02	37	3	4	33820	35570		0
186~R02C02	37	3	4	33820	35570		0
186~R03C02	37	3	4	33820	35570		0
186~R06C01	37	3	4	33820	35570		0
186~R06C02	37	3	4	33820	35570		0
187~R03C02	37	3	4	33820	35570		0
187~R04C01	37	3	4	33820	35570		0
187~R04C02	37	3	4	33820	35570		0
187~R06C01	37	3	4	33820	35570		0
187~R06C02	37	3	4	33820	35570		0
188~R01C01	37	3	4	33820	35570		0
188~R02C01	37	3	4	33820	35570		0
188~R03C02	37	3	4	33820	35570		0
188~R06C01	37	3	4	33820	35570		0
188~R06C02	37	3	4	33820	35570		0
189~R01C01	37	3	4	33820	35570		0
189~R02C02	37	3	4	33820	35570		0
189~R04C01	37	3	4	33820	35570		0
189~R04C02	37	3	4	33820	35570		0
189~R06C01	37	3	4	33820	35570		0
255~R01C01	37	3	4	33820	35570		0
255~R01C02	37	3	4	33820	35570		0
255~R03C01	37	3	4	33820	35570		0
190~R01C01	37	3	4	33820	35570		0
190~R03C02	37	3	4	33820	35570		0
190~R04C01	37	3	4	33820	35570		0
190~R05C01	37	3	4	33820	35570		0
190~R05C02	37	3	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9238348151_R04C01	37	3	4	33820	35570		0
213~R01C01	37	3	4	33820	35570		0
213~R01C02	37	3	4	33820	35570		0
213~R03C01	37	3	4	33820	35570		0
213~R05C02	37	3	4	33820	35570		0
298~R01C01	37	3	4	33820	35570		0
298~R01C02	37	3	4	33820	35570		0
Lezgin_GRC10047437	55	0	0	42120	48180		0
Lezgin_GRC10047438	55	0	0	42120	48180		0
Lezgin_GRC10047462	55	0	0	42120	48180		0
59~LibyaJew1405	38	3	4	32880	13190		5
59~LibyaJew1439	38	3	4	32880	13190		5
59~LibyaJew1465	38	3	4	32880	13190		5
59~LibyaJew1579	38	3	4	32880	13190		5
59~LibyaJew1605	38	3	4	32880	13190		5
59~LibyaJew1611	38	3	4	32880	13190		5
59~LibyanJew1104	38	3	4	32920	13180		0
59~LibyanJew1263	38	3	4	32920	13180		0
59~LibyanJew1438	38	3	4	32920	13180		0
59~LibyanJew1462	38	3	4	32920	13180		0
59~LibyanJew1601	38	3	4	32920	13180		0
29~LIB11	38	4	5	32880	13190		5
29~LIB12	38	4	5	32880	13190		5
29~LIB13	38	4	5	32880	13190		5
29~LIB16	38	4	5	32880	13190		5
29~LIB173	38	4	5	32880	13190		5
29~LIB18	38	4	5	32880	13190		5
29~LIB19	38	4	5	32880	13190		5
29~LIB23	38	4	5	32880	13190		5
29~LIB27	38	4	5	32880	13190		5
29~LIB3	38	4	5	32880	13190		5
29~LIB30	38	4	5	32880	13190		5
29~LIB33	38	4	5	32880	13190		5
29~LIB5	38	4	5	32880	13190		5
29~LIB50	38	4	5	32880	13190		5
29~LIB51	38	4	5	32880	13190		5
29~LIB7	38	4	5	32880	13190		5
29~LIB8	38	4	5	32880	13190		5
29~LIB9	38	4	5	32880	13190		5
215~Mandaean01	30	3	6	33310	44360		4
215~Mandaean02	30	3	6	33310	44360		4
215~Sabian01	30	3	6	33310	44360		4
128~GRC12118098	28	3	4	33530	-7580		5
128~GRC12118103	28	3	4	33530	-7580		5
128~GRC12118104	28	3	4	33530	-7580		5
301~Jew01	28	3	4	33530	-7580		5
301~Jew02	28	3	4	33530	-7580		5
128~MoroccanJew4683	28	3	4	34020	-6840		0
128~MoroccanJew4789	28	3	4	34020	-6840		0
128~MoroccanJew5126	28	3	4	34020	-6840		0
128~MoroccanJew5168	28	3	4	34020	-6840		0
Moroccan_Jew_Morocco_South_Jew	28	3	4	33530	-7580		5
302~Jew1	28	3	4	33530	-7580		5
302~Jew2	28	3	4	33530	-7580		5
303~Jew1	28	3	4	33530	-7580		5
303~Jew2	28	3	4	33530	-7580		5
Moroccan_Jew_Tiznit_Jew	28	3	4	33530	-7580		5
127~MCA14	28	4	5	33530	-7580		5
127~MCA16	28	4	5	33530	-7580		5
127~MCA19	28	4	5	33530	-7580		5
127~MCA37	28	4	5	33530	-7580		5
127~MCA39	28	4	5	33530	-7580		5
127~MCA7	28	4	5	33530	-7580		5
127~MCA8	28	4	5	33530	-7580		5
127~MCA9	28	4	5	33530	-7580		5
30~MCH11	28	4	5	33530	-7580		5
30~MCH12	28	4	5	33530	-7580		5
30~MCH13	28	4	5	33530	-7580		5
30~MCH16	28	4	5	33530	-7580		5
30~MCH18	28	4	5	33530	-7580		5
30~MCH7	28	4	5	33530	-7580		5
30~MCH8	28	4	5	33530	-7580		5
30~MCH9	28	4	5	33530	-7580		5
30~MNA1	28	4	5	33530	-7580		5
30~MNA3	28	4	5	33530	-7580		5
30~MNA4	28	4	5	33530	-7580		5
30~MNA6	28	4	5	33530	-7580		5
30~MNA8	28	4	5	33530	-7580		5
30~MNA9	28	4	5	33530	-7580		5
30~MOJ2	28	4	5	33530	-7580		5
30~MOJ3	28	4	5	33530	-7580		5
30~MOJ6	28	4	5	33530	-7580		5
30~MOJ8	28	4	5	33530	-7580		5
129~ERR12	28	4	5	33530	-7580		5
129~ERR18	28	4	5	33530	-7580		5
129~MOU12	28	4	5	33530	-7580		5
129~MOU15	28	4	5	33530	-7580		5
129~MOU18	28	4	5	33530	-7580		5
129~MOU4	28	4	5	33530	-7580		5
129~MOU5	28	4	5	33530	-7580		5
129~MOU6	28	4	5	33530	-7580		5
257~GRC12118114	16	0	2	41370	48520		8
257~GRC12118116	16	0	2	41370	48520		8
21~GRC11053365	55	0	0	42300	46300		8
21~GRC11053366	55	0	0	42300	46300		8
21~GRC11053367	55	0	0	42300	46300		8
21~GRC11053368	55	0	0	42300	46300		8
21~GRC11053369	55	0	0	42300	46300		8
21~GRC11053373	55	0	0	42300	46300		8
21~GRC11053374	55	0	0	42300	46300		8
21~GRC11053375	55	0	0	42300	46300		8
21~GRC11053377	55	0	0	42300	46300		8
21~GRC11053378	55	0	0	42300	46300		8
21~GRC11053379	55	0	0	42300	46300		8
21~GRC11053380	55	0	0	42300	46300		8
21~GRC11053381	55	0	0	42300	46300		8
21~GRC11053382	55	0	0	42300	46300		8
21~GRC11053383	55	0	0	42300	46300		8
21~MJ001	55	0	0	42300	46300		8
21~MJ002	55	0	0	42300	46300		8
21~MountainJewMQ	55	0	0	42300	46300		8
18~HGDP01253	12	4	5	32000	3000		7
18~HGDP01254	12	4	5	32000	3000		7
18~HGDP01256	12	4	5	32000	3000		7
18~HGDP01257	12	4	5	32000	3000		7
18~HGDP01258	12	4	5	32000	3000		7
18~HGDP01259	12	4	5	32000	3000		7
18~HGDP01262	12	4	5	32000	3000		7
18~HGDP01263	12	4	5	32000	3000		7
18~HGDP01264	12	4	5	32000	3000		7
18~HGDP01265	12	4	5	32000	3000		7
18~HGDP01266	12	4	5	32000	3000		2
18~HGDP01268	12	4	5	32000	3000		7
18~HGDP01272	12	4	5	32000	3000		7
18~HGDP01274	12	4	5	32000	3000		7
18~HGDP01275	12	4	5	32000	3000		7
18~HGDP01276	12	4	5	32000	3000		7
18~HGDP01277	12	4	5	32000	3000		7
18~HGDP01278	12	4	5	32000	3000		7
18~HGDP01279	12	4	5	32000	3000		7
18~HGDP01280	12	4	5	32000	3000		7
304~NorthOssetia12	55	0	0	43020	44650		0
304~NorthOssetia17	55	0	0	43020	44650		0
160~OCE-058	55	0	0	43120	43550		3
160~OCE-155	55	0	0	43120	43550		3
160~OCE-160	55	0	0	43120	43550		3
160~OCE-161	55	0	0	43120	43550		3
160~OCE-195	55	0	0	43120	43550		3
160~OCE-224	55	0	0	43120	43550		3
305~Sahour1	57	3	4	32000	35000		7
305~Sahour2	57	3	4	32000	35000		7
111~HGDP00675	57	3	4	32000	35000		7
111~HGDP00676	57	3	4	32000	35000		7
111~HGDP00677	57	3	4	32000	35000		7
111~HGDP00679	57	3	4	32000	35000		7
111~HGDP00683	57	3	4	32000	35000		7
111~HGDP00684	57	3	4	32000	35000		7
111~HGDP00688	57	3	4	32000	35000		7
111~HGDP00689	57	3	4	32000	35000		7
111~HGDP00690	57	3	4	32000	35000		7
Pamiri_Ishkashim_tdj252_ishkashim	51	5	7	36720	71600		0
Pamiri_Ishkashim_tdj255_ishkashim	51	5	7	36720	71600		0
Pamiri_Ishkashim_tdj258_ishkashim	51	5	7	37500	71500		10
Pamiri_Ishkashim_tdj269_ishkashim	51	5	7	36720	71600		0
Pamiri_Ishkashim_tdj291_ishkashim	51	5	7	37500	71500		10
Pamiri_Ishkashim_tdj447_ishkashim	51	5	7	37500	71500		10
Pamiri_Ishkashim_tdj775_ishkashim	51	5	7	37500	71500		10
Pamiri_Ishkashim_tdj938_ishkashim	51	5	7	37500	71500		10
Pamiri_Rushan_tdj12_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj261_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj277_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj508_rushan	51	5	7	37900	72170		0
Pamiri_Rushan_tdj521_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj529_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj54_rushan	51	5	7	37500	71500		10
Pamiri_Rushan_tdj868_rushan	51	5	7	37900	72170		0
Pamiri_Sarikoli_E06_000_5555_0022	51	5	7	37500	71500		10
Pamiri_Sarikoli_E07_000_5555_0023	51	5	7	37500	71500		10
Pamiri_Sarikoli_E08_000_5555_0024	51	5	7	37500	71500		10
Pamiri_Sarikoli_E09_000_5555_0025	51	5	7	37500	71500		10
Pamiri_Sarikoli_E10_000_5555_0026	51	5	7	37500	71500		10
Pamiri_Sarikoli_E11_000_5555_0027	51	5	7	37500	71500		10
Pamiri_Sarikoli_E12_000_5555_0028	51	5	7	37500	71500		10
Pamiri_Sarikoli_F01_000_5555_0029	51	5	7	37500	71500		10
Pamiri_Sarikoli_F02_000_5555_0030	51	5	7	37500	71500		10
Pamiri_Sarikoli_F03_000_5555_0031	51	5	7	37500	71500		10
Pamiri_Sarikoli_F04_000_5555_0032	51	5	7	37500	71500		10
Pamiri_Sarikoli_F05_000_5555_0033	51	5	7	37500	71500		10
Pamiri_Sarikoli_F06_000_5555_0034	51	5	7	37500	71500		10
Pamiri_Sarikoli_F07_000_5555_0035	51	5	7	37500	71500		10
Pamiri_Sarikoli_F08_000_5555_0036	51	5	7	37500	71500		10
Pamiri_Sarikoli_F09_000_5555_0037	51	5	7	37500	71500		10
Pamiri_Sarikoli_F10_000_5555_0038	51	5	7	37500	71500		10
Pamiri_Sarikoli_F11_000_5555_0039	51	5	7	37500	71500		10
Pamiri_Sarikoli_F12_000_5555_0040	51	5	7	37500	71500		10
Pamiri_Sarikoli_G01_000_5555_0041	51	5	7	37500	71500		10
Pamiri_Sarikoli_G02_000_5555_0042	51	5	7	37500	71500		10
Pamiri_Sarikoli_G03_000_5555_0043	51	5	7	37500	71500		10
Pamiri_Sarikoli_G04_000_5555_0044	51	5	7	37500	71500		10
Pamiri_Sarikoli_G05_000_5555_0045	51	5	7	37500	71500		10
Pamiri_Sarikoli_G06_000_5555_0046	51	5	7	37500	71500		10
Pamiri_Sarikoli_G07_000_5555_0047	51	5	7	37500	71500		10
Pamiri_Sarikoli_G08_000_5555_0048	51	5	7	37500	71500		10
Pamiri_Sarikoli_G09_000_5555_0049	51	5	7	37500	71500		10
Pamiri_Sarikoli_G10_000_5555_0050	51	5	7	37500	71500		10
Pamiri_Sarikoli_G11_000_5555_0051	51	5	7	37500	71500		10
Pamiri_Sarikoli_G12_000_5555_0052	51	5	7	37500	71500		10
Pamiri_Sarikoli_H01_000_5555_0053	51	5	7	37500	71500		10
Pamiri_Sarikoli_H02_000_5555_0054	51	5	7	37500	71500		10
Pamiri_Sarikoli_H03_000_5555_0055	51	5	7	37500	71500		10
Pamiri_Sarikoli_H04_000_5555_0056	51	5	7	37500	71500		10
Pamiri_Sarikoli_H05_000_5555_0057	51	5	7	37500	71500		10
Pamiri_Sarikoli_H06_000_5555_0058	51	5	7	37500	71500		10
Pamiri_Sarikoli_H07_000_5555_0059	51	5	7	37500	71500		10
Pamiri_Sarikoli_H08_000_5555_0060	51	5	7	37500	71500		10
Pamiri_Sarikoli_H09_000_5555_0061	51	5	7	37500	71500		10
Pamiri_Sarikoli_H10_000_5555_0062	51	5	7	37500	71500		10
Pamiri_Sarikoli_H11_000_5555_0063	51	5	7	37500	71500		10
Pamiri_Sarikoli_H12_000_5555_0064	51	5	7	37500	71500		10
130~WGC059846D	51	5	7	37500	71500		10
130~WGC059848D	51	5	7	37500	71500		10
130~WGC059855D	51	5	7	37500	71500		10
130~WGC059857D	51	5	7	37500	71500		10
130~WGC059909D	51	5	7	37500	71500		10
130~WGC061730D	51	5	7	37500	71500		10
130~WGC061731D	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj126_shugnan	51	5	7	37620	71450		0
Pamiri_Shugnan_tdj262_shugnan	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj275_shugnan	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj305_shugnan	51	5	7	37620	71450		0
Pamiri_Shugnan_tdj409_shugnan	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj412_shugnan	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj430_shugnan	51	5	7	37500	71500		10
Pamiri_Shugnan_tdj979_shugnan	51	5	7	37620	71450		0
Pamiri_Wakhi_G04_000_1000_7685	51	5	7	37500	71500		10
Pamiri_Wakhi_G05_000_1000_7692	51	5	7	37500	71500		10
Pamiri_Wakhi_G06_000_1000_7708	51	5	7	37500	71500		10
Pamiri_Wakhi_G07_000_1000_7715	51	5	7	37500	71500		10
Pamiri_Wakhi_G08_000_1000_7722	51	5	7	37500	71500		10
Pamiri_Wakhi_G09_000_1000_7739	51	5	7	37500	71500		10
Pamiri_Wakhi_G10_000_1000_7746	51	5	7	37500	71500		10
Pamiri_Wakhi_G11_000_1000_7753	51	5	7	37500	71500		10
Pamiri_Wakhi_G12_000_1000_7760	51	5	7	37500	71500		10
Pamiri_Wakhi_H01_000_1000_7777	51	5	7	37500	71500		10
Pamiri_Wakhi_H02_000_1000_7784	51	5	7	37500	71500		10
Pamiri_Wakhi_H03_000_1000_7791	51	5	7	37500	71500		10
Pamiri_Wakhi_H04_000_1000_7807	51	5	7	37500	71500		10
Pamiri_Wakhi_H05_000_1000_7814	51	5	7	37500	71500		10
Pamiri_Wakhi_H06_000_1000_7821	51	5	7	37500	71500		10
Pamiri_Wakhi_H07_000_1000_7838	51	5	7	37500	71500		10
Pamiri_Wakhi_H08_000_1000_7845	51	5	7	37500	71500		10
Pamiri_Wakhi_H09_000_1000_7852	51	5	7	37500	71500		10
Pamiri_Wakhi_H10_000_1000_7869	51	5	7	37500	71500		10
Pamiri_Wakhi_H11_000_1000_7876	51	5	7	37500	71500		10
Pamiri_Wakhi_H12_000_1000_7883	51	5	7	37500	71500		10
131~Romaniote1	45	3	4	39660	20850		8
131~Romaniote2	45	3	4	39660	20850		8
131~Romaniote3	45	3	4	39660	20850		8
131~Romaniote4	45	3	4	39660	20850		8
131~Romaniote5	45	3	4	39660	20850		8
131~Romaniote6	45	3	4	39660	20850		8
131~Romaniote7	45	3	4	39660	20850		8
10~SAH10	28	4	5	27300	-8900		0
10~SAH12	28	4	5	27300	-8900		0
10~SAH13	28	4	5	27300	-8900		0
10~SAH14	28	4	5	27300	-8900		0
10~SAH18	28	4	5	27300	-8900		0
10~SAH2	28	4	5	27300	-8900		0
10~SAH21	28	4	5	27300	-8900		0
10~SAH22	28	4	5	27300	-8900		0
10~SAH24	28	4	5	27300	-8900		0
10~SAH27	28	4	5	27300	-8900		0
10~SAH3	28	4	5	27300	-8900		0
10~SAH31	28	4	5	27300	-8900		0
10~SAH34	28	4	5	27300	-8900		0
10~SAH40	28	4	5	27300	-8900		0
10~SAH41	28	4	5	27300	-8900		0
10~SAH44	28	4	5	27300	-8900		0
10~SAH48	28	4	5	27300	-8900		0
10~SAH49	28	4	5	27300	-8900		0
10~SAH58	28	4	5	27300	-8900		0
10~SAH59	28	4	5	27300	-8900		0
10~SAH6	28	4	5	27300	-8900		0
10~SAH7	28	4	5	27300	-8900		0
10~SAH9	28	4	5	27300	-8900		0
162~149532	57	3	4	32200	35270		1
162~149533	57	3	4	32200	35270		1
162~168723	57	3	4	32200	35270		1
162~GSM537032	57	3	4	32200	35270		1
162~GSM537033	57	3	4	32200	35270		1
71~GRC10044071	7	2	3	18490	42520		0
71~GRC10044072	7	2	3	18490	42520		0
Saudi_Jizan_Jizan01	7	2	3	18490	42520		0
Saudi_Jizan_Jizan02	7	2	3	18490	42520		0
Saudi_Mecca_Mecca01	7	2	3	18490	42520		0
Saudi_Mecca_Mecca02	7	2	3	18490	42520		0
163~Najd01	7	2	3	18490	42520		0
163~Najd02	7	2	3	18490	42520		0
163~Najd03	7	2	3	18490	42520		0
163~Najd04	7	2	3	18490	42520		0
163~Najd05	7	2	3	18490	42520		0
163~Najd06	7	2	3	18490	42520		0
71~saudi1403	7	2	3	18490	42520		0
71~saudi1413	7	2	3	18490	42520		0
71~saudi1424	7	2	3	18490	42520		0
71~saudi1432	7	2	3	18490	42520		0
71~saudi1434	7	2	3	18490	42520		0
71~SaudiA1	7	2	3	18490	42520		0
71~SaudiA10	7	2	3	18490	42520		0
71~SaudiA4	7	2	3	18490	42520		0
71~SaudiA8	7	2	3	18490	42520		0
72~APPG7555949	7	2	3	24710	46670		9
72~APPG7555950	7	2	3	24710	46670		9
72~APPG7555951	7	2	3	24710	46670		9
72~APPG7555952	7	2	3	24710	46670		9
72~APPG7555953	7	2	3	24710	46670		9
72~APPG7623350	7	2	3	24710	46670		9
72~APPG7623351	7	2	3	24710	46670		9
72~APPG7836393	7	2	3	24710	46670		9
72~APPG7836398	7	2	3	24710	46670		9
72~APPG7836403	7	2	3	24710	46670		9
72~APPG7836408	7	2	3	24710	46670		9
56~APPG7555954	7	2	3	24710	46670		9
56~APPG7555955	7	2	3	24710	46670		9
56~APPG7555956	7	2	3	24710	46670		9
56~APPG7836394	7	2	3	24710	46670		9
56~APPG7836395	7	2	3	24710	46670		9
56~APPG7836397	7	2	3	24710	46670		9
56~APPG7836399	7	2	3	24710	46670		9
56~APPG7836402	7	2	3	24710	46670		9
56~APPG7836405	7	2	3	24710	46670		9
56~APPG7836406	7	2	3	24710	46670		9
56~APPG7836407	7	2	3	24710	46670		9
56~APPG7850840	7	2	3	24710	46670		9
56~APPG7850841	7	2	3	24710	46670		9
307~Aleppo01	11	3	4	35130	36870		0
307~Aleppo02	11	3	4	35130	36870		0
31~Ber10AH252	11	3	4	35130	36870		0
31~Ber12AG184	11	3	4	35130	36870		0
31~Ber12AL16	11	3	4	35130	36870		0
31~Ber13R7	11	3	4	35130	36870		0
31~Ber16AG177	11	3	4	35130	36870		0
31~Ber16AG184	11	3	4	35130	36870		0
31~Ber17AG181	11	3	4	35130	36870		0
31~Ber17AG57	11	3	4	35130	36870		0
31~Ber1AH252	11	3	4	35130	36870		0
31~Ber1AM54	11	3	4	35130	36870		0
31~Ber3AG163	11	3	4	35130	36870		0
31~Ber4AG112	11	3	4	35130	36870		0
31~Ber5AL10	11	3	4	35130	36870		0
31~Ber5AL16	11	3	4	35130	36870		0
31~Ber5R35	11	3	4	35130	36870		0
31~Ber6AG118	11	3	4	35130	36870		0
31~Ber7R59	11	3	4	35130	36870		0
31~Ber9AG181	11	3	4	35130	36870		0
Syrian_Hama_Hama01	11	3	4	35130	36870		0
Syrian_Hama_Hama02	11	3	4	35130	36870		0
Syrian_Homs_Homs01	11	3	4	35130	36870		0
Syrian_Homs_Homs02	11	3	4	35130	36870		0
260~SyriaJewK6	11	3	4	35130	36870		0
260~SyriaJewSY06	11	3	4	35130	36870		0
46~DAG-090	55	0	0	41960	47820		3
46~DAG-122	55	0	0	41960	47820		3
46~DAG-123	55	0	0	41960	47820		3
46~DAG-124	55	0	0	41960	47820		3
46~DAG-127	55	0	0	41960	47820		3
46~DAG-147	55	0	0	41960	47820		3
46~DAG-152	55	0	0	41960	47820		3
46~DAG-160	55	0	0	41960	47820		3
46~DAG-178	55	0	0	41960	47820		3
46~DAG-183	55	0	0	41960	47820		3
46~GS000014363	55	0	0	41960	47820		3
46~GS000014364	55	0	0	41960	47820		3
46~GS000014421	55	0	0	41960	47820		3
74~TJ-0086	51	5	7	39370	68520		3
74~TJ-0091	51	5	7	39370	68520		3
74~TJ-0495	51	5	7	39370	68520		3
74~TJ-0796	51	5	7	39370	68520		3
74~TJ-0798	51	5	7	39370	68520		3
74~TJ-0807	51	5	7	39370	68520		3
74~TJ-0982	51	5	7	39370	68520		3
74~TJ-0984	51	5	7	39370	68520		3
74~TJ-0986	51	5	7	39370	68520		3
74~TJ-1032	51	5	7	39370	68520		3
74~TJ-1041	51	5	7	39370	68520		3
219~TJ-0484	51	5	7	38520	68530		3
219~TJ-0486	51	5	7	38520	68530		3
219~TJ-0686	51	5	7	38520	68530		3
219~TJ-0688	51	5	7	38520	68530		3
144~TJ-0108	51	5	7	37900	69770		3
144~TJ-0155	51	5	7	37900	69770		3
144~TJ-0500	51	5	7	37900	69770		3
144~TJ-0517	51	5	7	37900	69770		3
144~TJ-0555	51	5	7	37900	69770		3
144~TJ-0573	51	5	7	37900	69770		3
144~TJ-0574	51	5	7	37900	69770		3
Tajik_Yaghnobi_TJ0197_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1095_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1101_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1110_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1176_tadjik_yag	51	5	7	39370	68520		3
41~yag12B	51	5	7	39370	68520		3
41~yag14B	51	5	7	39370	68520		3
41~yag15B	51	5	7	39370	68520		3
41~yag16B	51	5	7	39370	68520		3
41~yag20B	51	5	7	39370	68520		3
41~yag23B	51	5	7	39370	68520		3
41~yag27	51	5	7	39370	68520		3
41~yag29	51	5	7	39370	68520		3
41~yag3A	51	5	7	39370	68520		3
41~yag42	51	5	7	39370	68520		3
41~yag50	51	5	7	39370	68520		3
41~yag52	51	5	7	39370	68520		3
41~yag53	51	5	7	39370	68520		3
41~yag60	51	5	7	39370	68520		3
41~yag7B	51	5	7	39370	68520		3
22~Astara01	16	0	2	38750	48850		4
22~IGPTLSROA001	16	0	2	38750	48850		4
22~IGPTLSROA002	16	0	2	38750	48850		4
22~IGPTLSROA003	16	0	2	38750	48850		4
22~Lankaran01	16	0	2	38750	48850		4
22~Lankaran02	16	0	2	38750	48850		4
22~Lankaran03	16	0	2	38750	48850		4
22~Lankaran04	16	0	2	38750	48850		4
22~Lankaran05	16	0	2	38750	48850		4
22~Lankaran06	16	0	2	38750	48850		4
22~Lankaran07	16	0	2	38750	48850		4
22~Lerik01	16	0	2	38750	48850		4
22~Lerik02	16	0	2	38750	48850		4
22~Lerik03	16	0	2	38750	48850		4
22~Lerik04	16	0	2	38750	48850		4
22~Masally01	16	0	2	38750	48850		4
22~Masally02	16	0	2	38750	48850		4
22~Masally03	16	0	2	38750	48850		4
164~Balakhany01	16	0	0	41360	48510		4
164~Khizi01	16	0	0	41360	48510		4
164~Lahij01	16	0	0	41360	48510		4
164~Lahij02	16	0	0	41360	48510		4
164~Quba01	16	0	0	41360	48510		4
164~Surakhany01	16	0	0	41360	48510		4
36~GRC11053417	55	0	0	42300	46300		4
36~GRC11053419	55	0	0	42300	46300		4
36~GRC11053420	55	0	0	42300	46300		4
36~GRC11053421	55	0	0	42300	46300		4
36~GRC11053422	55	0	0	42300	46300		4
36~GRC11053423	55	0	0	42300	46300		4
36~GRC11053424	55	0	0	42300	46300		4
36~GRC11053425	55	0	0	42300	46300		4
36~GRC11053427	55	0	0	42300	46300		4
36~GRC11053428	55	0	0	42300	46300		4
36~GRC11053429	55	0	0	42300	46300		4
36~GRC11053430	55	0	0	42300	46300		4
36~GRC11053431	55	0	0	42300	46300		4
36~GRC11053432	55	0	0	42300	46300		4
36~GRC11053433	55	0	0	42300	46300		4
47~GRC11053438	55	0	0	42300	46300		4
47~GRC11053441	55	0	0	42300	46300		4
47~GRC11053443	55	0	0	42300	46300		4
47~GRC11053444	55	0	0	42300	46300		4
47~GRC11053445	55	0	0	42300	46300		4
47~GRC11053450	55	0	0	42300	46300		4
47~GRC11053452	55	0	0	42300	46300		4
47~GRC11053453	55	0	0	42300	46300		4
47~GRC11053456	55	0	0	42300	46300		4
47~GRC11053457	55	0	0	42300	46300		4
47~GRC11053458	55	0	0	42300	46300		4
47~GRC11053462	55	0	0	42300	46300		4
47~GRC11053463	55	0	0	42300	46300		4
42~GRC10044932	55	0	0	42300	46300		4
42~GRC10044933	55	0	0	42300	46300		4
42~GRC10044934	55	0	0	42300	46300		4
42~GRC10044935	55	0	0	42300	46300		4
42~GRC10044936	55	0	0	42300	46300		4
42~GRC10044937	55	0	0	42300	46300		4
42~GRC10044938	55	0	0	42300	46300		4
42~GRC10044939	55	0	0	42300	46300		4
42~GRC10044940	55	0	0	42300	46300		4
42~GRC10044941	55	0	0	42300	46300		4
42~GRC10044943	55	0	0	42300	46300		4
42~GRC10044944	55	0	0	42300	46300		4
42~GRC10044945	55	0	0	42300	46300		4
42~GRC10044948	55	0	0	42300	46300		4
42~GRC10044949	55	0	0	42300	46300		4
Tsez_B_GRC10044950	55	0	0	42300	46300		4
Tsez_B_GRC10044951	55	0	0	42300	46300		4
Tsez_B_GRC10044952	55	0	0	42300	46300		4
Tsez_B_GRC10044953	55	0	0	42300	46300		4
Tunisia_Akouda_Msaken	50	4	5	35800	9800		4
43~Beja	50	4	5	35800	9800		4
43~Jemmel1	50	4	5	35800	9800		4
43~Jemmel2	50	4	5	35800	9800		4
43~Jemmel3	50	4	5	35800	9800		4
43~Jemmel4	50	4	5	35800	9800		4
43~Jemmel5	50	4	5	35800	9800		4
Tunisia_Jendouba_Nabeul_Medenine	50	4	5	35800	9800		4
43~Kasserine	50	4	5	35800	9800		4
Tunisia_Kef_Nafta	50	4	5	35800	9800		4
Tunisia_Kef_Sousse	50	4	5	35800	9800		4
43~Mahres	50	4	5	35800	9800		4
43~Msaken	50	4	5	35800	9800		4
Tunisia_Nfida_Jemmel	50	4	5	35800	9800		4
43~RuralBizerte	50	4	5	35800	9800		4
43~Sfax1	50	4	5	35800	9800		4
43~Sfax2	50	4	5	35800	9800		4
43~Sfax3	50	4	5	35800	9800		4
43~Sfax4	50	4	5	35800	9800		4
Tunisia_Tunis_RuralSfax	50	4	5	35800	9800		4
Tunisia_Tunis_Sousse_Sfax_Bizerte	50	4	5	35800	9800		4
43~Tunisois	50	4	5	35800	9800		4
57~1	50	4	5	36820	10170		0
57~10	50	4	5	36820	10170		0
57~11	50	4	5	36820	10170		0
57~12	50	4	5	36820	10170		0
57~14	50	4	5	36820	10170		0
57~15	50	4	5	36820	10170		0
57~2	50	4	5	36820	10170		0
57~3	50	4	5	36820	10170		0
57~4	50	4	5	36820	10170		0
57~5	50	4	5	36820	10170		0
57~6	50	4	5	36820	10170		0
57~8	50	4	5	36820	10170		0
57~9	50	4	5	36820	10170		0
91~1	50	4	5	36820	10170		0
91~10	50	4	5	36820	10170		0
91~11	50	4	5	36820	10170		0
91~2	50	4	5	36820	10170		0
91~4	50	4	5	36820	10170		0
91~5	50	4	5	36820	10170		0
91~6	50	4	5	36820	10170		0
91~7	50	4	5	36820	10170		0
91~8	50	4	5	36820	10170		0
91~9	50	4	5	36820	10170		0
48~1	50	4	5	36820	10170		0
48~10	50	4	5	36820	10170		0
48~11	50	4	5	36820	10170		0
48~12	50	4	5	36820	10170		0
48~13	50	4	5	36820	10170		0
48~14	50	4	5	36820	10170		0
48~15	50	4	5	36820	10170		0
48~3	50	4	5	36820	10170		0
48~4	50	4	5	36820	10170		0
48~5	50	4	5	36820	10170		0
48~6	50	4	5	36820	10170		0
48~7	50	4	5	36820	10170		0
48~8	50	4	5	36820	10170		0
48~9	50	4	5	36820	10170		0
Tunisian_Berber_Zraoua_ZRA2	50	4	5	36820	10170		0
3~1	50	4	5	36820	10170		0
3~10	50	4	5	36820	10170		0
3~12	50	4	5	36820	10170		0
3~13	50	4	5	36820	10170		0
3~14	50	4	5	36820	10170		0
3~15	50	4	5	36820	10170		0
3~16	50	4	5	36820	10170		0
3~17	50	4	5	36820	10170		0
3~19	50	4	5	36820	10170		0
3~2	50	4	5	36820	10170		0
3~20	50	4	5	36820	10170		0
3~21	50	4	5	36820	10170		0
3~22	50	4	5	36820	10170		0
3~23	50	4	5	36820	10170		0
3~24	50	4	5	36820	10170		0
3~25	50	4	5	36820	10170		0
3~27	50	4	5	36820	10170		0
3~28	50	4	5	36820	10170		0
3~3	50	4	5	36820	10170		0
3~30	50	4	5	36820	10170		0
3~34	50	4	5	36820	10170		0
3~35	50	4	5	36820	10170		0
3~38	50	4	5	36820	10170		0
3~39	50	4	5	36820	10170		0
3~4	50	4	5	36820	10170		0
3~5	50	4	5	36820	10170		0
3~6	50	4	5	36820	10170		0
3~7	50	4	5	36820	10170		0
3~8	50	4	5	36820	10170		0
3~9	50	4	5	36820	10170		0
Tunisian_Douz_DOUZ31	50	4	5	36820	10170		0
92~TunisiaJew1118	50	3	4	36820	10170		0
92~TunisiaJew5200	50	3	4	36820	10170		0
Tunisian_Jew_Tunisian_Jew008	50	3	4	36820	10170		0
92~TunisianJew1170	50	3	4	36800	10180		0
92~TunisianJew1421	50	3	4	36800	10180		0
92~TunisianJew1507	50	3	4	36800	10180		0
92~TunisianJew1511	50	3	4	36800	10180		0
92~TunisianJew1531	50	3	4	36800	10180		0
92~TunisianJew1544	50	3	4	36800	10180		0
92~TunisianJew1763	50	3	4	36800	10180		0
220~1	50	4	5	36820	10170		0
220~2	50	4	5	36820	10170		0
220~3	50	4	5	36820	10170		0
220~4	50	4	5	36820	10170		0
261~1	50	4	5	36820	10170		0
261~2	50	4	5	36820	10170		0
261~3	50	4	5	36820	10170		0
132~Tunisian200000	50	4	5	36820	10170		0
132~Tunisian20A5	50	4	5	36820	10170		0
132~Tunisian20B4	50	4	5	36820	10170		0
132~Tunisian20C1	50	4	5	36820	10170		0
132~Tunisian20C4	50	4	5	36820	10170		0
132~Tunisian20D1	50	4	5	36820	10170		0
132~Tunisian20D4	50	4	5	36820	10170		0
132~Tunisian20F4	50	4	5	36820	10170		0
266~Ahiska1	1	1	1	38730	35480		0
266~Ahiska2	1	1	1	38730	35480		0
266~Ahiska3	1	1	1	38730	35480		0
93~Antalya01	1	1	1	38730	35480		0
93~Antalya02	1	1	1	38730	35480		0
93~Antalya03	1	1	1	38730	35480		0
93~Antalya04	1	1	1	38730	35480		0
93~Antalya05	1	1	1	38730	35480		0
93~Antalya06	1	1	1	38730	35480		0
93~Antalya07	1	1	1	38730	35480		0
93~Antalya08	1	1	1	38730	35480		0
93~Antalya09	1	1	1	38730	35480		0
93~Antalya10	1	1	1	38730	35480		0
147~Aydin18112	1	1	1	37850	27830		0
147~Aydin18419	1	1	1	37850	27830		0
147~Aydin18483	1	1	1	37850	27830		0
147~Aydin18596	1	1	1	37850	27830		0
147~Aydin18636	1	1	1	37850	27830		0
147~Aydin18784	1	1	1	37850	27830		0
147~Aydin18873	1	1	1	37850	27830		0
168~Balikesir16653	1	1	1	39390	27530		0
168~Balikesir16675	1	1	1	39390	27530		0
168~Balikesir16790	1	1	1	39390	27530		0
168~Balikesir16887	1	1	1	39390	27530		0
168~Balikesir17006	1	1	1	39390	27530		0
Turkish_Balikesir_TDP_Balikesir01	1	1	1	38730	35480		0
Turkish_Canakkale_Europe_BTK-792.01	1	1	1	38730	35480		0
Turkish_Chitak_CTK-300.01	1	1	1	38730	35480		0
196~CRT-300.01	1	1	1	38730	35480		0
196~CRT-300.02	1	1	1	38730	35480		0
196~CRT-300.03	1	1	1	38730	35480		0
196~CRT-300.04	1	1	1	38730	35480		0
196~CRT-300.05	1	1	1	38730	35480		0
197~BTK-100.01	1	1	1	38730	35480		0
197~BTK-100.02	1	1	1	38730	35480		0
197~BTK-100.05	1	1	1	38730	35480		0
197~BTK-100.06	1	1	1	38730	35480		0
197~BTK-100.07	1	1	1	38730	35480		0
134~Eskicuma1	1	1	1	38730	35480		0
134~Razgrad1	1	1	1	38730	35480		0
134~Razgrad2	1	1	1	38730	35480		0
134~Razgrad3	1	1	1	38730	35480		0
134~Silistre1	1	1	1	38730	35480		0
134~Silistre2	1	1	1	38730	35480		0
134~Sumnu1	1	1	1	38730	35480		0
134~Varna1	1	1	1	38730	35480		0
169~Denizli01	1	1	1	38730	35480		0
169~Denizli02	1	1	1	38730	35480		0
169~Denizli03	1	1	1	38730	35480		0
169~Denizli04	1	1	1	38730	35480		0
169~Denizli05	1	1	1	38730	35480		0
169~Denizli06	1	1	1	38730	35480		0
314~DOT-300.01	1	1	1	38730	35480		0
314~DOT-300.02	1	1	1	38730	35480		0
94~Erzurum01	1	1	1	38730	35480		0
94~Erzurum02	1	1	1	38730	35480		0
94~Erzurum03	1	1	1	38730	35480		0
94~Erzurum04	1	1	1	38730	35480		0
94~Erzurum05	1	1	1	38730	35480		0
94~Erzurum06	1	1	1	38730	35480		0
94~Erzurum07	1	1	1	38730	35480		0
94~Erzurum08	1	1	1	38730	35480		0
94~Erzurum09	1	1	1	38730	35480		0
94~Erzurum10	1	1	1	38730	35480		0
75~Giresun01	1	1	1	38730	35480		0
75~Giresun02	1	1	1	38730	35480		0
75~Giresun03	1	1	1	38730	35480		0
75~Giresun04	1	1	1	38730	35480		0
75~Giresun05	1	1	1	38730	35480		0
75~Giresun06	1	1	1	38730	35480		0
75~Giresun07	1	1	1	38730	35480		0
75~Giresun08	1	1	1	38730	35480		0
75~Giresun09	1	1	1	38730	35480		0
75~Giresun10	1	1	1	38730	35480		0
75~Giresun11	1	1	1	38730	35480		0
19~GRC12118097	1	1	1	38730	35480		0
19~GRC12118122	1	1	1	38730	35480		0
19~GRC12118128	1	1	1	38730	35480		0
19~Istanbul01	1	1	1	38730	35480		0
19~Istanbul1	1	1	1	38730	35480		0
19~Istanbul2	1	1	1	38730	35480		0
19~Istanbul3	1	1	1	38730	35480		0
19~Istanbul4	1	1	1	38730	35480		0
19~Istanbul5	1	1	1	38730	35480		0
19~Istanbul6	1	1	1	38730	35480		0
317~Istanbul1	1	1	1	38730	35480		0
317~Istanbul2	1	1	1	38730	35480		0
19~Sabbatean1	1	1	1	38730	35480		0
19~Sabbatean2	1	1	1	38730	35480		0
19~SephardiJewTurkey4950	1	1	1	41020	28950		0
19~SephardiJewTurkey4953	1	1	1	41020	28950		0
19~SephardiJewTurkey4955	1	1	1	41020	28950		0
19~SephardiJewTurkey5033	1	1	1	41020	28950		0
19~SephardiJewTurkey5075	1	1	1	41020	28950		0
19~SephardiJewTurkey5832	1	1	1	41020	28950		0
19~SephardiJewTurkey5877	1	1	1	41020	28950		0
19~SephardiJewTurkey6077	1	1	1	41020	28950		0
Turkish_Jew_Tekirdag_Silivri	1	1	1	38730	35480		0
Turkish_Jew_Tekirdag_Silivri_Istanbul	1	1	1	38730	35480		0
95~Kayseri23271	1	1	1	38730	35480		0
95~Kayseri23549	1	1	1	38730	35480		0
95~Kayseri23892	1	1	1	38730	35480		0
95~Kayseri23967	1	1	1	38730	35480		0
95~Kayseri24032	1	1	1	38730	35480		0
95~Kayseri24075	1	1	1	38730	35480		0
95~Kayseri24266	1	1	1	38730	35480		0
95~Kayseri24276	1	1	1	38730	35480		0
95~Kayseri24392	1	1	1	38730	35480		0
95~Kayseri24402	1	1	1	38730	35480		0
223~Kayseri01	1	1	1	38730	35480		0
223~Kayseri02	1	1	1	38730	35480		0
223~Kayseri03	1	1	1	38730	35480		0
223~Kayseri04	1	1	1	38730	35480		0
96~Konya01	1	1	1	38730	35480		0
96~Konya02	1	1	1	38730	35480		0
96~Konya03	1	1	1	38730	35480		0
96~Konya04	1	1	1	38730	35480		0
96~Konya05	1	1	1	38730	35480		0
96~Konya06	1	1	1	38730	35480		0
96~Konya07	1	1	1	38730	35480		0
96~Konya08	1	1	1	38730	35480		0
96~Konya09	1	1	1	38730	35480		0
96~Konya10	1	1	1	38730	35480		0
Turkish_Lesbos_NAT-300.01	1	1	1	38730	35480		0
267~Nevsehir01	1	1	1	38730	35480		0
267~Nevsehir02	1	1	1	38730	35480		0
267~Nevsehir03	1	1	1	38730	35480		0
319~BTK-807.01	1	1	1	38730	35480		0
319~BTK-807.02	1	1	1	38730	35480		0
320~BTK-100.03	1	1	1	38730	35480		0
320~BTK-300.01	1	1	1	38730	35480		0
112~Gumulcine1	1	1	1	38730	35480		0
112~Gumulcine2	1	1	1	38730	35480		0
112~Gumulcine3	1	1	1	38730	35480		0
112~Kilkis1	1	1	1	38730	35480		0
112~Kircaali1	1	1	1	38730	35480		0
112~Kircaali2	1	1	1	38730	35480		0
112~Kircaali3	1	1	1	38730	35480		0
112~Kircaali4	1	1	1	38730	35480		0
112~Selanik1	1	1	1	38730	35480		0
198~Sivas01	1	1	1	38730	35480		0
198~Sivas02	1	1	1	38730	35480		0
198~Sivas03	1	1	1	38730	35480		0
198~Sivas04	1	1	1	38730	35480		0
198~Sivas05	1	1	1	38730	35480		0
268~BTK-300.02	1	1	1	38730	35480		0
268~BTK-300.03	1	1	1	38730	35480		0
268~BTK-300.05	1	1	1	38730	35480		0
34~Trabzon01	1	1	1	41000	39730		0
34~Trabzon02	1	1	1	41000	39730		0
34~Trabzon03	1	1	1	41000	39730		0
34~Trabzon04	1	1	1	41000	39730		0
34~Trabzon05	1	1	1	41000	39730		0
34~Trabzon06	1	1	1	41000	39730		0
34~Trabzon07	1	1	1	41000	39730		0
34~Trabzon08	1	1	1	41000	39730		0
34~Trabzon09	1	1	1	41000	39730		0
34~Trabzon10	1	1	1	41000	39730		0
34~Trabzon11	1	1	1	41000	39730		0
34~Trabzon12	1	1	1	41000	39730		0
34~Trabzon13	1	1	1	41000	39730		0
34~Trabzon14	1	1	1	41000	39730		0
34~Trabzon15	1	1	1	41000	39730		0
34~Trabzon16	1	1	1	41000	39730		0
34~Trabzon17	1	1	1	41000	39730		0
97~Trabzon21173	1	1	1	41000	39730		0
97~Trabzon21174	1	1	1	41000	39730		0
97~Trabzon21177	1	1	1	41000	39730		0
97~Trabzon21515	1	1	1	41000	39730		0
97~Trabzon21534	1	1	1	41000	39730		0
97~Trabzon21544	1	1	1	41000	39730		0
97~Trabzon21557	1	1	1	41000	39730		0
97~Trabzon21575	1	1	1	41000	39730		0
97~Trabzon21645	1	1	1	41000	39730		0
Turkish_West_Macedonia_BTK-300.04	1	1	1	38730	35480		0
Udi_Udi1	16	0	2	40900	47650		4
Udi_Udi2	16	0	2	40900	47650		4
Udi_Udi3	16	0	2	40900	47650		4
170~Y070	8	2	3	13980	45570		11
170~Y086	8	2	3	13980	45570		11
170~Y089	8	2	3	13980	45570		11
170~Y092	8	2	3	13980	45570		11
170~Y097	8	2	3	13980	45570		11
170~Y100	8	2	3	13980	45570		11
224~Y217	8	2	3	16780	45520		11
224~Y221	8	2	3	16780	45520		11
224~Y223	8	2	3	16780	45520		11
224~Y225	8	2	3	16780	45520		11
49~Y504	8	2	3	15670	43950		11
49~Y506	8	2	3	15670	43950		11
49~Y517	8	2	3	15670	43950		11
49~Y518	8	2	3	15670	43950		11
49~Y519	8	2	3	15670	43950		11
49~Y522	8	2	3	15670	43950		11
49~Y524	8	2	3	15670	43950		11
49~Y528	8	2	3	15670	43950		11
49~Y529	8	2	3	15670	43950		11
49~Y536	8	2	3	15670	43950		11
49~Y540	8	2	3	15670	43950		11
49~Y542	8	2	3	15670	43950		11
49~Y544	8	2	3	15670	43950		11
49~Y546	8	2	3	15670	43950		11
113~Y006	8	2	3	14550	44400		11
113~Y018	8	2	3	14550	44400		11
113~Y025	8	2	3	14550	44400		11
113~Y031	8	2	3	14550	44400		11
113~Y036	8	2	3	14550	44400		11
113~Y037	8	2	3	14550	44400		11
113~Y038	8	2	3	14550	44400		11
113~Y382	8	2	3	14550	44400		11
113~Y392	8	2	3	14550	44400		11
321~Hadramaut01	8	2	3	15370	44190		4
321~Hadramaut02	8	2	3	15370	44190		4
Yemenite_Hajjah_Hajjah01	8	2	3	15370	44190		4
269~Ibb01	8	2	3	15370	44190		4
269~Ibb02	8	2	3	15370	44190		4
269~Ibb03	8	2	3	15370	44190		4
76~GRC12118086	8	2	3	15370	44190		8
76~GRC12118087	8	2	3	15370	44190		8
76~GRC12118095	8	2	3	15370	44190		8
76~YemeniteJew4667	8	2	3	15350	44200		0
76~YemeniteJew4684	8	2	3	15350	44200		0
76~YemeniteJew4695	8	2	3	15350	44200		0
76~YemeniteJew4937	8	2	3	15350	44200		0
76~YemeniteJew4938	8	2	3	15350	44200		0
76~YemeniteJew4960	8	2	3	15350	44200		0
76~YemeniteJew5433	8	2	3	15350	44200		0
199~Y219	8	2	3	15420	45350		11
199~Y236	8	2	3	15420	45350		11
199~Y237	8	2	3	15420	45350		11
199~Y239	8	2	3	15420	45350		11
199~Y241	8	2	3	15420	45350		11
114~Y311	8	2	3	16800	51730		11
114~Y312	8	2	3	16800	51730		11
114~Y313	8	2	3	16800	51730		11
114~Y325	8	2	3	16800	51730		11
114~Y326	8	2	3	16800	51730		11
114~Y330	8	2	3	16800	51730		11
114~Y341	8	2	3	16800	51730		11
114~Y345	8	2	3	16800	51730		11
114~Y349	8	2	3	16800	51730		11`;

const ANC_TSV = `Adygea_EBA_Maykop_Late_(n=3)	0	0	58	0	3	44600	40100	12	0	0		x
Adygea_EBA_Maykop_Novosvobodnaya_Klady_(n=4)	0	0	58	0	4	44627	40175	12	0	0		x
Adygea_EBA_Maykop_Novosvobodnaya_Tsarskaya_(n=1)	0	0	58	0		44673	40134	12	0	0		x
Adygea_Eneolithic_Darkveti-Meshoko_Unakozovskaya_(n=4)	0	0	58	0	4	44675	40073	12	0	0		x
Adygea_LBA_Dolmen_Shushuk_(n=4)	0	0	58	0	4	44634	40027	12	0	0		x
Armenia_Achaemenid_(Orontid)_Beniamin_(n=1)	1	1	13	1		40200	44800	12	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Karmir_Blur_(n=1)	1	1	13	1		40227	44875	12	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Keti_(n=1)	1	1	13	1		40273	44834	12	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Noratus_(n=1)	1	1	13	1		40275	44773	12	1	1		x
Armenia_CA_Areni_(n=4)	0	2	13	0	4	40234	44727	12	0	0		x
Armenia_EBA_Kura-Araxes_Kalavan_(n=2)	0	2	13	0	2	40173	44725	12	0	0		x
Armenia_EBA_Kura-Araxes_Kaps_(n=2)	0	2	13	0	2	40127	44766	12	0	0		x
Armenia_EBA_Kura-Araxes_Karnut_(n=2)	0	2	13	0	2	40125	44827	12	0	0		x
Armenia_EBA_Kura-Araxes_Talin_(n=2)	0	2	13	0	2	40166	44873	12	0	0		x
Armenia_EIA_Lchashen-Metsamor_Beniamin_(n=1)	1	1	13	1		40281	44896	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Bover_(n=1)	1	1	13	1		40325	44811	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Bragdzor_(n=1)	1	1	13	1		40296	44719	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Kapan_(n=1)	1	1	13	1		40211	44675	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karashamb_(n=3)	1	1	13	1	3	40119	44704	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karmir_Blur_(n=2)	1	1	13	1	2	40075	44789	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karnut_(n=1)	1	1	13	1		40104	44881	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Keti_(n=1)	1	1	13	1		40189	44925	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Norabak_(n=1)	1	1	13	1		40347	44885	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Noratus_(n=8)	1	1	13	1	8	40364	44756	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Pijut_(n=1)	1	1	13	1		40285	44653	12	1	1		x
Armenia_EIA_Lchashen-Metsamor_Sarukhan_(n=3)	1	1	13	1	3	40156	44636	12	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad-Arsacid)_Aghitu_(n=3)	1	1	13	1	3	40053	44715	12	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad)_Beniamin_(n=1)	1	1	13	1		40036	44844	12	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad)_Sarukhan_(n=2)	1	1	13	1	2	40115	44947	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Bardzryal_(n=6)	1	1	13	1	6	40244	44964	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Beniamin_(n=1)	1	1	13	1		40412	44837	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Bover_(n=1)	1	1	13	1		40376	44676	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Karmir_Blur_(n=1)	1	1	13	1		40237	44588	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Bardzryal_(n=1)	1	1	13	1		40076	44624	12	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Bover_(n=1)	1	1	13	1		39988	44763	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_2
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Harjis_(n=6)	1	1	13	1	6	40024	44924	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_3
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Karmir_Blur_(n=1)	1	1	13	1		40163	45012	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_4
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Keti_(n=1)	1	1	13	1		40324	44976	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_5
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Lori_Berd_(n=1)	1	1	13	1		40416	44761	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_6
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Noratus_(n=1)	1	1	13	1		40325	44619	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_7
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Pijut_(n=6)	1	1	13	1	6	40161	44584	12	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_8
Armenia_Late_Antiquity_Sarukhan_(Arsacid)_(n=1)	2	3	13	2		40019	44675	12	2	2		x
Armenia_LBA_Keti_(n=1)	0	2	13	0		39984	44839	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Beniamin_(n=2)	0	2	13	0	2	40075	44981	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Black_Fortress_(n=4)	0	2	13	0	4	40239	45016	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Dzori_Gekh_(n=1)	0	2	13	0		40381	44925	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lchashen_(n=17)	0	2	13	0	17	40390	44689	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lernakert_(n=5)	0	2	13	0	5	40256	44587	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lori_Berd_(n=2)	0	2	13	0	2	40089	44610	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Nerkin_Getashen_(n=9)	0	2	13	0	9	39987	44744	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Noratus_(n=10)	0	2	13	0	10	40010	44911	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Sarukhan_(n=2)	0	2	13	0	2	40144	45013	12	0	0		x
Armenia_LBA_Lchashen-Metsamor_Tekhut_(n=1)	0	2	13	0		40311	44990	12	0	0		x
Armenia_LN_Aratashen-Shulaveri-Shomutepe_(n=2)	0	2	13	0	2	40413	44856	12	0	0		x
Armenia_MBA_Trialeti_(n=1)	0	2	13	0		40340	44631	12	0	0		x
Armenia_MLBA_Katnaghhiur_(n=1)	0	2	13	0		40179	44581	12	0	0		x
Armenia_MLBA_Lchashen_(n=2)	0	2	13	0	2	40031	44660	12	0	0		x
Armenia_Roman_Republic-Empire_(Artaxiad)_Beniamin_(n=1)	1	1	13	1		39981	44821	12	1	1		x
Azerbaijan_LN_Mentesh_Tepe_(n=1)	0	2	16	0		40300	47600	12	0	0		x
Azerbaijan_LN_Polutepe_(n=1)	0	2	16	0		40327	47675	12	0	0		x
Bahrain_Early_Medieval_(n=1)	3	4	59	3		26070	50550	13	3	3		x
Canary_Islands_Early_Medieval_Guanche_(n=6)	4	5	60	3	6	28290	-16620	14	3	3		x
Canary_Islands_High-Late_Medieval_Guanche_(n=6)	4	5	60	3	6	28317	-16545	14	3	3		x
Canary_Islands_Late_Antiquity-Early_Medieval_Guanche_(n=1)	5	6	60	2		28363	-16586	14	2	2		x
Canary_Islands_Late_Medieval_Guanche_(n=5)	4	5	60	3	5	28365	-16647	14	3	3		x
Chechnya_MBA_Ginchi_(n=1)	0	0	21	0		43300	45700	12	0	0		x
Dagestan_EBA_Kura-Araxes_Velikent_(n=1)	0	2	10	0		42800	46900	12	0	0		x
Dagestan_MBA_Ginchi_(n=3)	0	0	10	0	3	42827	46975	12	0	0		x
Georgia_Achaemenid_Kamarakhevi_(n=1)	1	7	26	1		42100	43700	12	1	1		x
Georgia_Achaemenid_Samshvilde_(n=1)	1	7	26	1		42127	43775	12	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Bazaleti_(n=1)	1	7	26	1		42173	43734	12	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Grakliani_(n=1)	1	7	26	1		42175	43673	12	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Kamarakhevi_(n=1)	1	7	26	1		42134	43627	12	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Nokalakevi_(n=1)	1	7	26	1		42073	43625	12	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Skhalta_(n=1)	1	7	26	1		42027	43666	12	1	1		x
Georgia_Achaemenid-Roman_Empire_Nastakisi_(n=1)	1	7	26	1		42025	43727	12	1	1		x
Georgia_Early_Medieval_Khuntsi_(n=3)	2	3	26	2	3	42066	43773	12	2	2		x
Georgia_Early_Medieval_Klde_(n=1)	6	8	26	3		42181	43796	12	3	3		x
Georgia_Early_Medieval_Mtsketijvari_(West_Iranic_Profile)_(n=1)	6	8	26	3		42225	43711	12	3	3		x
Georgia_Early_Medieval_Zhinvali_(n=1)	6	8	26	3		42196	43619	12	3	3		x
Georgia_EBA_Kura-Araxes_Doghlauri_(n=1)	0	2	26	0		42111	43575	12	0	0		x
Georgia_EBA_Kura-Araxes_Dzedzvebi_(n=1)	0	2	26	0		42019	43604	12	0	0		x
Georgia_EBA_Kura-Araxes_Kiketi_(n=1)	0	2	26	0		41975	43689	12	0	0		x
Georgia_EBA_Kura-Araxes_Taribana_(n=3)	0	2	26	0	3	42004	43781	12	0	0		x
Georgia_EIA_Bazaleti_(n=1)	1	7	26	1		42089	43825	12	1	1		x
Georgia_EIA_Kistauri_(n=1)	1	7	26	1		42247	43785	12	1	1		x
Georgia_EIA_Telavi_(n=1)	1	7	26	1		42264	43656	12	1	1		x
Georgia_EIA_Treli_(n=5)	1	7	26	1	5	42185	43553	12	1	1		x
Georgia_EIA-Achaemenid_Kamarakhevi_(n=2)	1	7	26	1	2	42056	43536	12	1	1		x
Georgia_Hellenistic_(Artaxiad-Pharnavazid)-Roman_Empire_Natakhtari_(n=1)	1	7	26	1		41953	43615	12	1	1		x
Georgia_Hellenistic_(Pharnavazid-Artaxiad)_Samtavro_(n=1)	1	7	26	1		41936	43744	12	1	1		x
Georgia_Hellenistic_(Pharnavazid-Artaxiad)_Zhinvali_(n=1)	1	7	26	1		42015	43847	12	1	1		x
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Erkneti_(n=1)	1	7	26	1		42144	43864	12	1	1		x
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Natakhtari_(n=1)	1	7	26	1		42312	43737	12	1	1		x_iro_georgia_hellenistic_pharnavazid_roman_e_2
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Samtavro_(n=1)	1	7	26	1		42276	43576	12	1	1		x_iro_georgia_hellenistic_pharnavazid_roman_e_3
Georgia_High_Medieval_Bodbe_(n=1)	6	8	26	3		42137	43488	12	3	3		x
Georgia_IAII_Nabagrebi_(n=2)	1	7	26	1	2	41976	43524	12	1	1		x
Georgia_IAII_Treligorebiis_(n=1)	1	7	26	1		41888	43663	12	1	1		x
Georgia_IAII-Achaemenid_Kamarakhevi_(n=1)	1	7	26	1		41924	43824	12	1	1		x
Georgia_IAII-Achaemenid_Skhalta_(n=1)	1	7	26	1		42063	43912	12	1	1		x
Georgia_IAII-Achaemenid_Varsimaantkari_(n=1)	1	7	26	1		42224	43876	12	1	1		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Aragvispiri_(n=2)	2	3	26	2	2	42316	43661	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Bulachauri_(n=1)	2	3	26	2		42225	43519	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Khimshiaant_(n=2)	2	3	26	2	2	42061	43484	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Nedzikhi_(n=7)	2	3	26	2	7	41919	43575	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Rustavi_(n=1)	2	3	26	2		41884	43739	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Samtavro_(n=1)	2	3	26	2		41975	43881	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Tserovani_(n=1)	2	3	26	2		42139	43916	12	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Zhinvali_(n=2)	2	3	26	2	2	42281	43825	12	2	2		x
Georgia_Late_Antiquity_(Chosroid)_Fiqris_Gora_(n=1)	2	3	26	2		42290	43589	12	2	2		x
Georgia_Late_Antiquity_(Chosroid)_Zhinvali_(n=2)	2	3	26	2	2	42156	43487	12	2	2		x
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Fiqris_Gora_(n=1)	2	3	26	2		41989	43510	12	2	2		x
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Lafanaantkari_(n=1)	2	3	26	2		41887	43644	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_2
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Manavi_(n=1)	2	3	26	2		41910	43811	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_3
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Mukhatgverdi_(n=1)	2	3	26	2		42044	43913	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_4
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Nedzikhi_(n=1)	2	3	26	2		42211	43890	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_5
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Samshvilde_(n=5)	2	3	26	2	5	42313	43756	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_6
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Samtavro_(n=4)	2	3	26	2	4	42240	43531	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_7
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Tserovani_(n=1)	2	3	26	2		42079	43481	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_8
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Zhinvali_(n=2)	2	3	26	2	2	41931	43560	12	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_9
Georgia_Late_Antiquity_(Pharnavazid-Arsacid)_Samtavro_(n=1)	2	3	26	2		41881	43721	12	2	2		x
Georgia_Late_Antiquity_(Pharnavazid-Chosroid)_Khimshiaant_(n=1)	2	3	26	2		41960	43869	12	2	2		x_mig_georgia_late_antiquity_pharnavazid_chosroid_
Georgia_Late_Antiquity_(Pharnavazid-Chosroid)_Zhinvali_(n=1)	2	3	26	2		42121	43919	12	2	2		x_mig_georgia_late_antiquity_pharnavazid_chos_2
Georgia_Late_Antiquity_Tchiatura_(n=3)	2	3	26	2	3	42269	43840	12	2	2		x
Georgia_Late_Antiquity-Early_Medieval_Khuntsi_(n=1)	2	3	26	2		42319	43679	12	2	2		x
Georgia_LBA_Kamarakhevi_(n=1)	0	2	26	0		42174	43493	12	0	0		x
Georgia_LBA_Nazarlebi_(n=1)	0	2	26	0		42006	43501	12	0	0		x
Georgia_LBA_Saphar-Kharaba_(n=2)	0	2	26	0	2	41893	43626	12	0	0		x
Georgia_LBA_Tserovani_(n=1)	0	2	26	0		41901	43794	12	0	0		x
Georgia_LN_Shulaveri-Shomutepe_(n=3)	0	2	26	0	3	42026	43907	12	0	0		x
Georgia_MBA_Alaverdi_(n=1)	0	2	26	0		42194	43899	12	0	0		x
Georgia_MBA_Sagvarjile_(n=1)	0	2	26	0		42307	43774	12	0	0		x
Georgia_MBA_Trialeti_Atskuri_(n=5)	0	2	26	0	5	42299	43606	12	0	0		x
Georgia_MBA_Tsaghvli_(n=2)	0	2	26	0	2	42098	43480	12	0	0		x
Georgia_MLBA_Rustavi_(n=1)	0	2	26	0		41943	43546	12	0	0		x
Georgia_Roman_Empire_Nastakisi_(n=1)	1	7	26	1		41880	43702	12	1	1		x
Ingushetia_Late_Antiquity_Alan_Ekazhevo_(n=1)	2	9	29	2		43200	44800	12	2	2		x
Ingushetia_MBA_Arkhon-Kudakhurt_(n=1)	0	0	29	0		43227	44875	12	0	0		x
Iran_Achaemenid-Seleucid_Marsin-Chal_(n=3)	7	10	27	1	3	33500	51800	10	1	1		x
Iran_CA_Gol-Afshan_Tepe_Bakun_(n=1)	8	11	27	0		33527	51875	10	0	0		x
Iran_CA_Hajji_Firuz_(n=4)	8	11	27	0	4	33573	51834	5	0	0		x
Iran_CA_Tepe_Hissar_(n=2)	8	11	27	0	2	33575	51773	10	0	0		x
Iran_EBA_Ghal-e_Ben_(n=2)	8	11	27	0	2	33534	51727	10	0	0		x
Iran_EBA_Hajji_Firuz_(n=1)	8	11	27	0		33473	51725	5	0			x
Iran_IA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=4)	7	10	27	1	4	33427	51766	10	1	1		x
Iran_IA_Dinkha_Tepe_(Mesopotamian_BA_Profile)_(n=1)	7	12	27	1		33425	51827	10	1	1		x
Iran_IA_Dinkha_Tepe_(Mesopotamian/Armenian_Highland_Profile)_(n=1)	7	12	27	1		33466	51873	10	1	1		x
Iran_IA_Hajji_Firuz_(Iranian_Plateau_Profile)_(n=1)	7	10	27	1		33581	51896	5	1	1		x
Iran_IA_Hasanlu_(Irano-Mesopotamian_Profile)_(n=6)	7	12	27	1	6	33625	51811	10	1	1		x
Iran_IA_Hasanlu_(Mesopotamian/Armenian_Highland_Profile)_(n=4)	7	12	27	1	4	33596	51719	10	1	1		x
Iran_LBA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=2)	8	11	27	0	2	33511	51675	10	0	0		x
Iran_LBA_Hasanlu_(Iranian_Plateau_Profile)_(n=1)	8	11	27	0		33419	51704	10	0	0		x
Iran_LBA_Hasanlu_(Mesopotamian/Armenian_Highland_Profile)_(n=1)	8	13	27	0		33375	51789	10	0	0		x
Iran_LN_Seh_Gabi_(n=1)	8	11	27	0		33404	51881	5	0	0		x
Iran_MBA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=1)	8	11	27	0		33489	51925	10	0	0		x
Iran_MBA_Dinkha_Tepe_(Mesopotamian_BA_Profile)_(n=4)	8	13	27	0	4	33647	51885	10	0	0		x
Iran_MBA_Hasanlu_(Irano-Mesopotamian_Profile)_(n=1)	8	13	27	0		33664	51756	10	0	0		x
Iran_MBA_Tepe_Hissar_(n=1)	8	11	27	0		33585	51653	10	0	0		x
Iran_Medieval_Ganj_Dareh_(n=1)	9	14	27	3		33456	51636	5	3	3		x
Iraq_Achaemenid_Bakr_Awa_(Mesopotamian_Profile)_(n=1)	7	12	30	1		33300	44400	13	1	1		x
Iraq_Achaemenid_Bakr_Awa_(Zagrosian_Profile)_(n=1)	7	12	30	1		33327	44475	13	1	1		x
Iraq_EBA-MBA_Bakr_Awa_(n=2)	8	13	30	0	2	33373	44434	13	0	0		x
Iraq_LBA_Middle_Assyrian_Nemrik_9_(n=1)	8	13	30	0		33375	44373	13	0	0		x
Iraq_MBA_Old_Babylonian_Bakr_Awa_(Levantine_Profile)_(n=1)	8	13	30	0		33334	44327	13	0			x
Israel_IA_Abel_Beth_Maacah_(n=1)	10	15	57	1		32100	35100	15	1	1		x
Israel_IA_Megiddo_(n=1)	10	15	57	1		32127	35175	15	1	1		x
Israel_IAI_Philistine_Ashkelon_(Anatolian_BA_Profile)_(n=1)	10	15	57	1		32173	35134	15	1	1		x_iro_israel_iai_philistine_ashkelon_anatolian_ba_
Israel_IAI_Philistine_Ashkelon_(Levantine_Profile)_(n=1)	10	15	57	1		32175	35073	15	1	1		x
Israel_IAI_Philistine_Ashkelon_(Mixed_East_Med/Near_East_Profile)_(n=1)	10	15	57	1		32134	35027	15	1	1		x
Israel_IAI_Philistine_Ashkelon_(Mycenaean_Profile)_(n=1)	10	15	57	1		32073	35025	16	1			x
Israel_IBA_Megiddo_(n=1)	11	16	57	0		32027	35066	17	0	0		x
Israel_LBA_Ashkelon_(n=3)	11	16	57	0	3	32025	35127	17	0	0		x
Israel_LBA_Hazor_(n=1)	11	16	57	0		32066	35173	17	0	0		x
Israel_LBA_Tel_Shaddud_(n=1)	11	16	57	0		32181	35196	17	0	0		x
Israel_MBA_Hazor_(n=2)	11	16	57	0	2	32225	35111	17	0	0		x
Israel_MBA_Yehud_(n=1)	11	16	57	0		32196	35019	17	0	0		x
Israel_MLBA_Megiddo_(n=6)	11	16	57	0	6	32111	34975	17	0	0		x
Italy_Sardinia_CA_(North_African_Profile)_(n=1)	12	17	31	0		40127	9175	18	0	0		x
Jordan_EBA_'Ain_Ghazal_(Levant_EBA_South)_(n=3)	11	16	32	0	3	31500	36200	17	0	0		x
Kabardino-Balkaria_EBA_Steppe_Maykop_(n=4)	0	0	17	0	4	43480	43600	12	0	0		x
Kabardino-Balkaria_Eneolithic_Kurganniy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	17	0		43507	43675	12	0	0		x
Kabardino-Balkaria_Eneolithic_Nalchik_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	17	0		43553	43634	12	0	0		x
Kabardino-Balkaria_IA_Sarmatian_Zolka_(n=1)	1	1	17	1		43555	43573	12	1	1		x
Kabardino-Balkaria_MBA_(n=2)	0	0	17	0	2	43514	43527	12	0	0		x
Karachay-Cherkessia_Late_Antiquity-Early_Medieval_Alan_(n=1)	2	9	0	2		43770	41920	12	2	2		x
Krasnodar_EBA_Yamnaya_(n=4)	0	0	61	0	4	45000	39000	12	0	0		x
Krasnodar_High_Medieval_Anapa_(n=1)	6	18	61	3		45027	39075	12	3	3		x
Krasnodar_IA-Hellenistic_Maeotian_Polyana_Topolya_(n=1)	1	1	61	1		45073	39034	12	1	1		x
Krasnodar_MBA_Catacomb_(n=1)	0	0	61	0		45075	38973	12	0	0		x
Krasnodar_MBA_Kubano-Tersk_Late_(n=1)	0	0	61	0		45034	38927	12	0	0		x
Krasnodar_MLBA_Srubnaya_Kravchenko_(n=1)	0	0	61	0		44973	38925	12	0	0		x
Lebanon_Early_Medieval_Chhim_(n=2)	3	19	37	3	2	33900	35800	15	3	3		x
Lebanon_Hellenistic_Beirut_(n=2)	10	20	37	1	2	33927	35875	15	1	1		x
Lebanon_High_Medieval_(Iberian_Profile)_(n=1)	3	19	37	3		33973	35834	15	3			x
Lebanon_High_Medieval_(Intermediate_Profile)_(n=2)	3	19	37	3	2	33975	35773	15	3			x
Lebanon_IAII_Beirut_(n=2)	10	15	37	1	2	33934	35727	15	1	1		x
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine-Rashidun)_Ej-Jaouze_(n=2)	13	21	37	2	2	33873	35725	15	2	2		x
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine)_Ej-Jaouze_(n=2)	13	21	37	2	2	33827	35766	15	2	2		x_mig_lebanon_late_antiquity_early_medieval_b_2
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine)_Qornet_ed-Deir_(n=1)	13	21	37	2		33825	35827	15	2	2		x_mig_lebanon_late_antiquity_early_medieval_b_3
Lebanon_MBA_Sidon_Canaanite_(n=5)	11	16	37	0	5	33866	35873	17	0	0		x
Lebanon_Roman_Republic-Empire_Beirut_(n=2)	10	20	37	1	2	33981	35896	15	1	1		x
North_Ossetia_EBA_Maykop_Early_(n=1)	0	0	40	0		43020	44680	12	0	0		x
Spain_Andalusia_IA_Punic-Roman_Republic_Villaricos_(North_African_Profile)_(n=1)	14	22	62	1		37481	-4404	19	1	1		x_iro_spain_andalusia_ia_punic_roman_republic_2
Spain_Madrid_CA_(North_African_Profile)_(n=1)	12	17	62	0		40496	-3781	20	0	0		x
Stavropol_EBA_Maykop_Late_(n=4)	0	0	63	0	4	45000	42300	12	0	0		x
Stavropol_EBA_Yamnaya_(n=7)	0	0	63	0	7	45027	42375	12	0	0		x
Stavropol_EMBA_Kubano-Tersk_(n=6)	0	0	63	0	6	45073	42334	12	0	0		x
Stavropol_EMBA_Yamnaya/Catacomb_(n=2)	0	0	63	0	2	45075	42273	12	0	0		x
Stavropol_Eneolithic_Khutor_Belyy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		45034	42227	12	0	0		x
Stavropol_Eneolithic_Konstantinovskiy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44973	42225	12	0	0		x
Stavropol_Eneolithic_Konstantinovskiy_(Late_Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44927	42266	12	0	0		x
Stavropol_Eneolithic_Nevinnomyskiy_(Late_Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44925	42327	12	0	0		x
Stavropol_Eneolithic_Progress_(Eneolithic_Piedmont_Steppe)_(n=2)	0	0	63	0	2	44966	42373	12	0	0		x
Stavropol_Eneolithic_Sharakhalsun_(n=1)	0	0	63	0		45081	42396	12	0	0		x
Stavropol_Eneolithic_Vonyuchka_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		45125	42311	12	0	0		x
Stavropol_Eneolithic_Zolotarevka_(n=2)	0	0	63	0	2	45096	42219	12	0	0		x
Stavropol_IA_Sarmatian_Solnechnodolsk_(n=1)	1	1	63	1		45011	42175	12	1	1		x
Stavropol_MBA_Catacomb_(n=6)	0	0	63	0	6	44919	42204	12	0	0		x
Stavropol_MBA_Kubano-Tersk_Late_(n=2)	0	0	63	0	2	44875	42289	12	0	0		x
Stavropol_MBA_North_Caucasian_Culture_(n=11)	0	0	63	0	11	44904	42381	12	0	0		x
Syria_Early_Medieval_(Umayyad-Abbasid)_Tell_Masaikh_(Syrio-Mesopotamian_Arab_Profile)_(n=1)	3	4	11	3		35200	38400	13	3	3		x
Syria_EMBA_Ebla_(n=11)	11	16	11	0	11	35227	38475	13	0	0		x
Tunisia_IA_Phoenician/Punic_Kerkouane_(Colonial_Phoenician/Punic_Profile)_(n=3)	14	22	50	1	3	36500	9800	19	1	1		x
Tunisia_IA_Phoenician/Punic_Kerkouane_(Levantine+West_Med-Rich_Colonial_Phoenician/Punic_Profile)_(n=10)	14	22	50	1	10	36527	9875	19	1			x
Tunisia_IA_Punic_Carthage_(East_Med+North_African_Profile)_(n=1)	14	22	50	1		36573	9834	19	1	1		x
Tunisia_IA_Punic_Carthage_(Levantine+West_Med-Rich_Punic_Profile)_(n=8)	14	22	50	1	8	36575	9773	19	1			x
Tunisia_IA_Punic_Kerkouane_(Levantine+West_Med-Rich_Punic_Profile)_(n=2)	14	22	50	1	2	36534	9727	19	1			x
Turkey_Anatolia_Hellenistic-Roman_Republic_Samsun_(Transcaucasian_Profile)_(n=1)	1	1	1	1		41327	36375	15	1	1		x_iro_turkey_anatolia_hellenistic_roman_repub_2
Yemen_Socotra_Early_Medieval_(n=5)	3	23	8	3	5	15400	44500	13	3	3		x
Yemen_Socotra_High_Medieval_(n=4)	3	23	8	3	4	15427	44575	13	3	3		x
273~R10760	14	22	12	4		36190	5410	21	1		
273~R10766	14	22	12	5		36190	5410	21	1		0
229~I1630	6	8	13	6		38870	46200	15	3	3	
229~I1659	6	8	13	7		38870	46200	15	3	3	
229~I1660	6	8	13	6		38870	46200	15	3	3	
274~I1636	1	1	13	8		39550	45080	15	1	1	
274~I1639	1	1	13	5		39550	45080	15	1	1	
45~AG3001	1	1	13	9		39510	46080	22	1	1	
45~AG3003-AG3004	1	1	13	9		39510	46080	22	1	1	
45~AG3007	1	1	13	9		39510	46080	22	1	1	
45~AG3019	1	1	13	9		39510	46080	22	1	1	
45~AG3020	1	1	13	9		39510	46080	22	1	1	
45~AG3023-AG3026-AG3027	1	1	13	9		39510	46080	22	1	1	
45~AG3024-AG3044	1	1	13	9		39510	46080	22	1	1	
45~AG3029	1	1	13	9		39510	46080	22	1	1	
45~AG3030	1	1	13	9		39510	46080	22	1	1	
45~AG3034	1	1	13	9		39510	46080	22	1	1	
45~AG3035	1	1	13	9		39510	46080	22	1	1	
45~AG3037	1	1	13	9		39510	46080	22	1	1	
45~AG3039-AG3041	1	1	13	9		39510	46080	22	1	1	
45~AG3048	1	1	13	9		39510	46080	22	1	1	
115~I14066	0	2	13	10		41140	44830	15	0	0	
115~I14588	0	2	13	11		41140	44830	15	0	0	1
115~I14601	0	2	13	11		41140	44830	15	0	0	1
115~I14602	0	2	13	11		41140	44830	15	0	0	
115~I14606	0	2	13	11		41140	44830	15	0	0	1
115~I14618	0	2	13	12		41140	44830	15	0	0	1
115~I14619	1	1	13	10		41140	44830	15	1	1	1
115~I14620	0	2	13	11		41140	44830	15	0	0	1
116~R11540	1	1	13	13		40690	43850	21	1	1	
116~R11541	1	1	13	8		40690	43850	21	1	1	1
116~R11546	1	1	13	14		40690	43850	21	1	1	1
116~R11651	1	1	13	4		40690	43850	21	1	1	2
116~R11653	1	1	13	4		40690	43850	21	1	1	3
116~R11678	1	1	13	4		40690	43850	21	1	1	
116~R11713	1	1	13	4		40690	43850	21	1	1	4
116~R11714	1	1	13	4		40690	43850	21	1	1	
Armenia_Beniamin_BA_IA_R11668	0	2	13	15		40690	43850	21	0	0	
200~R11538	2	3	13	16		40690	43850	21	2	2	
200~R11542	2	3	13	16		40690	43850	21	2	2	4
200~R11543	2	3	13	16		40690	43850	21	2	2	
200~R11544	2	3	13	16		40690	43850	21	2	2	
Armenia_Beniamin_EIA_R11536	1	1	13	17		40690	43850	21	1	1	
Armenia_Beniamin_IA_Urartian_R11535	1	1	13	18		40690	43850	21	1	1	1
275~R11545	0	2	13	19		40690	43850	21	0	0	
275~R11675	0	2	13	20		40690	43850	21	0	0	5
171~I18162	0	2	13	15		40780	43830	15	0	0	1
171~I18163	0	2	13	15		40780	43830	15	0	0	1
171~I18164	0	2	13	15		40780	43830	15	0	0	
171~I18165	0	2	13	15		40780	43830	15	0	0	4
171~I18248	0	2	13	15		40780	43830	15	0	0	
Armenia_BoverIICemetery_BA_IA_I16116	0	2	13	21		40920	44500	15	0	0	
Armenia_BoverIICemetery_IA_Urartian_I16117	1	1	13	22		40920	44500	15	1	1	1
117~I14051	1	1	13	23		40920	44500	15	1	1	
117~I14052	1	1	13	23		40920	44500	15	1	1	
117~I14053	1	1	13	23		40920	44500	15	1	1	1
117~I14054	1	1	13	24		40920	44500	15	1	1	1
117~I14055	1	1	13	23		40920	44500	15	1	1	1
117~I14056	1	1	13	23		40920	44500	15	1	1	6
117~I14057	1	1	13	22		40920	44500	15	1	1	1
117~I16536	1	1	13	25		40920	44500	15	1	1	4
172~I1407	0	2	13	26		39730	45200	5	0	0	3
172~I1409	0	2	13	27		39730	45200	5	0	0	
172~I1631	0	2	13	28		39730	45200	23	0	0	
172~I1632	0	2	13	28		39730	45200	23	0	0	3
172~I1634	0	2	13	29		39730	45200	5	0	0	3
201~I14339	0	2	13	30		41060	45140	15	0	0	2
201~I14341	0	2	13	30		41060	45140	15	0	0	2
201~I15132	0	2	13	31		41060	45140	23	0	0	
201~I16920	0	2	13	30		41060	45140	15	0	0	
Armenia_DzoriGekh_LBA_IA_I16120	0	2	13	20		41130	44840	15	0	0	2
149~I18159	1	1	13	32		39430	46230	15	1	1	
149~I18160	1	1	13	32		39430	46230	15	1	1	
149~I18161	1	1	13	32		39430	46230	15	1	1	
149~I18236	1	1	13	32		39430	46230	15	1	1	
149~I18237	1	1	13	32		39430	46230	15	1	1	
149~I18238	1	1	13	32		39430	46230	15	1	1	1
276~I1633	0	2	13	33		40650	45120	23	0	0	
276~I1635	0	2	13	31		40650	45120	5	0	0	7
Armenia_Kaps_EBA_ARM002	0	2	13	31		40870	43720	12	0	0	
Armenia_Kaps_EBA_KuraAraxes_ARM001	0	2	13	34		40870	43720	23	0	0	
277~I16217	0	2	13	21		40410	44580	15	0	0	
277~I19338	0	2	13	21		40410	44580	15	0	0	
Armenia_Karashamb_EIA_I19353	0	2	13	12		40410	44580	15	0	0	
15~I19331	0	2	13	15		40410	44580	15	0	0	1
15~I19332	0	2	13	15		40410	44580	15	0	0	1
15~I19333	0	2	13	15		40410	44580	15	0	0	
15~I19334	0	2	13	15		40410	44580	15	0	0	
15~I19335	0	2	13	15		40410	44580	15	0	0	1
15~I19336	0	2	13	15		40410	44580	15	0	0	1
15~I19337	0	2	13	15		40410	44580	15	0	0	
15~I19339	0	2	13	15		40410	44580	15	0	0	
15~I19340	0	2	13	15		40410	44580	15	0	0	1
15~I19341	0	2	13	15		40410	44580	15	0	0	
15~I19342	0	2	13	15		40410	44580	15	0	0	
15~I19343	0	2	13	15		40410	44580	15	0	0	1
15~I19344	0	2	13	15		40410	44580	15	0	0	
15~I19345	0	2	13	15		40410	44580	15	0	0	8
15~I19346	0	2	13	15		40410	44580	15	0	0	1
15~I19347	0	2	13	15		40410	44580	15	0	0	
15~I19348	0	2	13	15		40410	44580	15	0	0	
15~I19349	0	2	13	15		40410	44580	15	0	0	4
15~I19350	0	2	13	15		40410	44580	15	0	0	
15~I19351	0	2	13	15		40410	44580	15	0	0	
15~I19352	0	2	13	15		40410	44580	15	0	0	
278~I16220	0	2	13	35		40410	44580	15	0	0	
278~I19354	0	2	13	21		40410	44580	23	0	0	
Armenia_KarmirBlur_Antiquity_I16119	1	1	13	36		40150	44450	15	1	1	3
Armenia_KarmirBlur_EIA_Urartian_I3938	1	1	13	12		40150	44450	15	1	1	
230~I11853	1	1	13	25		40150	44450	15	1	1	
230~I11855	1	1	13	25		40150	44450	15	1	1	
230~I13031	1	1	13	18		40150	44450	15	1	1	2
Armenia_KarmirBlur_Urartian_I16118	1	1	13	22		40150	44450	15	1	1	
Armenia_Karnut_EBA_EIA_I16707	0	2	13	25		40780	43950	15	0	0	1
Armenia_Karnut_EBA_KuraAraxes_I13599	0	2	13	37		40780	43950	15	0	0	
Armenia_Karnut_IA_Urartian_I14812	1	1	13	32		40780	43950	15	1	1	
Armenia_Katnaghbiur1_MBA_I1656	0	2	13	38		40380	43940	5	0	0	
Armenia_Keti_Antiquity_I17308	1	1	13	39		40870	43840	15	1	1	
Armenia_Keti_EIA_I17182	0	2	13	17		40870	43840	15	0	0	
Armenia_Keti_IA_Urartian_I17184	1	1	13	22		40870	43840	15	1	1	0
Armenia_Keti_MBA_I17183	0	2	13	40		40870	43840	23	0	0	4
38~DA35	0	2	13	40		40520	44930	24	0	0	
Armenia_Lchashen_LBA_EIA_I18274	0	2	13	41		40520	44930	15	0	0	
38~I18166	0	2	13	19		40520	44930	15	0	0	
38~I18167	0	2	13	19		40520	44930	15	0	0	
38~I18168	0	2	13	19		40520	44930	15	0	0	
38~I18267	0	2	13	19		40520	44930	15	0	0	
38~I18269	0	2	13	19		40520	44930	15	0	0	
38~I18270	0	2	13	19		40520	44930	15	0	0	
38~I18271	0	2	13	19		40520	44930	15	0	0	
38~I18272	0	2	13	19		40520	44930	15	0	0	
38~I18275	0	2	13	19		40520	44930	15	0	0	
38~I18276	0	2	13	19		40520	44930	15	0	0	
38~I18277	0	2	13	19		40520	44930	15	0	0	
38~I18278	0	2	13	19		40520	44930	15	0	0	
38~I18279	0	2	13	19		40520	44930	15	0	0	
38~I18280	0	2	13	19		40520	44930	15	0	0	
173~LER001	0	2	13	19		40550	43950	25	0	0	
173~LER002	0	2	13	19		40550	43950	25	0	0	
173~LER003	0	2	13	19		40550	43950	25	0	0	
173~LER004	0	2	13	19		40550	43950	25	0	0	
173~LER005	0	2	13	19		40550	43950	25	0	0	1
Armenia_LoriBerd_IA_LateUrartian-1_I13947	1	1	13	22		41000	44430	15	1	1	2
Armenia_LoriBerd_LBA_EIA_I16196	0	2	13	15		41000	44430	15	0	0	
Armenia_LoriBerd_LBA_IA_I13948	0	2	13	41		41000	44430	15	0	0	1
279~I15729	0	2	13	41		40150	45260	15	0	0	
279~I15749	0	2	13	41		40150	45260	15	0	0	
150~I15732	0	2	13	19		40150	45260	15	0	0	5
150~I15733	0	2	13	19		40150	45260	15	0	0	5
150~I15734	0	2	13	19		40150	45260	15	0	0	
150~I15748	0	2	13	19		40150	45260	15	0	0	
150~I15750	0	2	13	19		40150	45260	15	0	0	
150~RISE423	0	2	13	40		40150	45260	26	0	0	5
Armenia_Norabak_BA_IA_RISE408	0	2	13	21		40150	45870	26	0	0	9
Armenia_Norabak_EIA_RISE407	1	1	13	17		40150	45870	26	1	1	
Armenia_Noratus_Antiquity_I19327	1	1	13	9		40370	45180	15	1	1	0
202~I18468	0	2	13	21		40370	45180	15	0	0	
202~I18470	0	2	13	20		40370	45180	15	0	0	
202~I18481	0	2	13	21		40370	45180	15	0	0	
202~I19321	0	2	13	21		40370	45180	15	0	0	
280~I18478	1	1	13	18		40370	45180	15	1	1	1
280~I19322	1	1	13	22		40370	45180	15	1	1	
281~I18479	0	2	13	41		40370	45180	15	0	0	
281~I19326	0	2	13	41		40370	45180	15	0	0	
62~I18467	0	2	13	19		40370	45180	15	0	0	
62~I18469	0	2	13	10		40370	45180	15	0	0	
62~I18472	0	2	13	19		40370	45180	15	0	0	
62~I18486	0	2	13	19		40370	45180	15	0	0	
62~I18487	0	2	13	20		40370	45180	15	0	0	
62~I19323	0	2	13	20		40370	45180	15	0	0	
62~I19324	0	2	13	10		40370	45180	15	0	0	
62~I19325	0	2	13	19		40370	45180	15	0	0	1
62~I19328	0	2	13	25		40370	45180	15	0	0	
62~I19329	0	2	13	35		40370	45180	15	0	0	
62~RISE412	0	2	13	12		40370	45180	26	0	0	
Armenia_Pidjut_EIA_I16537	0	2	13	12		41090	44850	15	0	0	
151~I16191	1	1	13	22		41090	44850	15	1	1	1
151~I16193	1	1	13	22		41090	44850	15	1	1	1
151~I16194	1	1	13	22		41090	44850	15	1	1	1
151~I16195	1	1	13	22		41090	44850	15	1	1	
151~I17180	1	1	13	32		41090	44850	15	1	1	1
151~I17181	1	1	13	22		41090	44850	15	1	1	
231~I20437	1	1	13	42		40290	45130	15	1	1	
231~I20438	1	1	13	42		40290	45130	15	1	1	
231~I20442	2	3	13	43		40290	45130	15	2	2	
Armenia_Sarukhan_BA_IA_I20436	0	2	13	12		40290	45130	15	0	0	
282~I20439	0	2	13	11		40290	45130	15	0	0	
282~I20443	0	2	13	11		40290	45130	15	0	0	
283~I20441	0	2	13	25		40290	45130	15	0	0	1
283~I20444	1	1	13	22		40290	45130	15	1	1	5
Armenia_Sarukhan_LBA_I20440	0	2	13	41		40290	45130	15	0	0	
Armenia_Talin_EBA_KuraAraxes_I1658	0	2	13	44		40380	43870	5	0	0	
Armenia_Tavshut_MBA_I14813	0	2	13	45		41080	43800	15	0	0	
Armenia_Tekhut_BA_IA_I16554	0	2	13	15		41120	44850	15	0	0	1
Armenia_Vardbakh_Antiquity_I10252	1	1	13	5		40160	44490	15	1	1	
Azerbaijan_Alkhantepe_LateC_ALX002	0	2	16	46		39360	48460	27	0	0	
Azerbaijan_Shamakhi_Antiquity_zrj003	2	3	16	47		40630	48620	28	2	2	2
Bahrain_EMTylos_AS_EMT	10	15	59	4		26220	50510	29	1	1	
Bahrain_LTylos_Sasanian_MH1_LT	13	24	59	16		26120	50500	29	2	2	4
Bahrain_LTylos_Sasanian_MH2_LT	13	24	59	16		26120	50500	29	2	2	
Bahrain_LTylos_Sasanian_MH3_LT	13	24	59	48		26120	50500	29	2	2	
235~gun005	4	5	60	49		27970	-15600	30	3	3	
235~gun008	4	5	60	49		27970	-15600	30	3	3	
235~gun011	5	6	60	50		28270	-16610	30	2	2	10
Egypt_Nuwayrat_EDynastic_NUE001	12	25	25	51		27930	30880	31	0	0	5
Georgia_Didnauri_LBA_geo029	0	2	26	15		41430	46200	28	0	0	1
Georgia_Doghlauri_EBA_KuraAraxes_geo015	0	2	26	52		42050	43860	28	0	0	4
240~DZN006	2	3	26	48		42130	44770	22	2	2	
240~DZN008	2	3	26	16		42130	44770	22	2	2	
240~DZN011	2	3	26	53		42130	44770	22	2	2	
207~DZN002	2	3	26	54		42130	44770	22	2	2	
207~DZN005	1	7	26	55		42130	44770	22	1	1	
207~DZN007	2	3	26	43		42130	44770	22	2	2	
207~DZN014	1	7	26	47		42130	44770	22	1	1	
Georgia_Dzinvali_LA-EMA_DZN004	2	3	26	43		42130	44770	22	2	2	
122~KMR005	1	7	26	22		41840	44710	22	1	1	
122~KMR012	1	7	26	56		41840	44710	22	1	1	
122~KMR014	1	7	26	56		41840	44710	22	1	1	
122~KMR015	1	7	26	56		41840	44710	22	1	1	
122~KMR021-KMR028	1	7	26	56		41840	44710	22	1	1	
122~KMR024	1	7	26	56		41840	44710	22	1	1	
122~KMR026	1	7	26	56		41840	44710	22	1	1	
122~KMR027	1	7	26	56		41840	44710	22	1	1	
Georgia_Kamarakhevi_H_KMR007	1	7	26	56		41840	44710	22	1	1	
Georgia_Kamarakhevi_IA2_KMR016	1	7	26	32		41840	44710	22	1	1	
287~KIM002	2	3	26	43		41950	44750	22	2	2	
287~KIM004	2	3	26	43		41950	44750	22	2	2	
Georgia_Klde_EMA_KLD002	2	3	26	16		41640	43060	22	2	2	
138~KLD003	2	3	26	54		41640	43060	22	2	2	
138~KLD006	2	3	26	54		41640	43060	22	2	2	
138~KLD007	2	3	26	54		41640	43060	22	2	2	
138~KLD008	2	3	26	54		41640	43060	22	2	2	
138~KLD009	2	3	26	54		41640	43060	22	2	2	
138~KLD011	2	3	26	16		41640	43060	22	2	2	
138~KLD012	2	3	26	16		41640	43060	22	2	2	
241~A19268	0	2	26	52		41720	44780	25	0	0	
241~A19269.73.74	0	2	26	57		41720	44780	25	0	0	
241~A19271.79	0	2	26	57		41720	44780	25	0	0	
Georgia_Nazarlebi_LBA_gur017	0	2	26	35		41310	46170	28	0	0	
Georgia_Nedzikhi_EMA_NDZ002-NDZ010	2	3	26	43		42100	44750	22	2	2	
152~NDZ001	2	3	26	58		42100	44750	22	2	2	
152~NDZ003	2	3	26	58		42100	44750	22	2	2	
152~NDZ005	2	3	26	58		42100	44750	22	2	2	
152~NDZ006	2	3	26	58		42100	44750	22	2	2	
152~NDZ007	2	3	26	43		42100	44750	22	2	2	
152~NDZ009	2	3	26	58		42100	44750	22	2	2	
153~SVL007	2	3	26	59		41510	44500	22	2	2	
153~SVL008	2	3	26	59		41510	44500	22	2	2	
153~SVL009	2	3	26	59		41510	44500	22	2	2	
153~SVL012	2	3	26	59		41510	44500	22	2	2	
153~SVL013	2	3	26	59		41510	44500	22	2	2	
153~SVL016	2	3	26	59		41510	44500	22	2	2	
177~SMT018	2	3	26	59		41850	44720	22	2	2	
177~SMT019	2	3	26	16		41850	44720	22	2	2	
177~SMT020	2	3	26	59		41850	44720	22	2	2	
177~SMT021	2	3	26	59		41850	44720	22	2	2	
177~SMT024	2	3	26	59		41850	44720	22	2	2	
242~SMT005	1	7	26	55		41850	44720	22	1	1	
242~SMT010-SMT011	1	7	26	55		41850	44720	22	1	1	
242~SMT012	1	7	26	60		41850	44720	22	1	1	
Georgia_Samtavro_LA-EMA_SMT003_SMT003	2	3	26	43		41850	44720	22	2	2	
288~TRL001	1	7	26	10		41780	44770	22	1	1	
288~TRL004	1	7	26	17		41780	44770	22	1	1	
243~TRL002	0	2	26	11		41780	44770	22	0	0	
243~TRL003	0	2	26	11		41780	44770	22	0	0	
243~TRL005	0	2	26	11		41780	44770	22	0	0	
208~TSV007	0	2	26	40		41870	44650	22	0	0	
208~TSV008	0	2	26	40		41870	44650	22	0	0	
208~TSV009	0	2	26	40		41870	44650	22	0	0	
208~TSV013	0	2	26	40		41870	44650	22	0	0	
289~VRS004	1	7	26	13		42160	44710	22	1	1	
289~VRS008	1	7	26	39		42160	44710	22	1	1	
291~BOE001	8	11	27	61		36380	52570	25	0	0	
291~BOE003	8	11	27	34		36380	52570	25	0	0	2
183~I3911	8	11	27	62		37010	45170	15	0	0	2
183~I3913	8	11	27	63		37010	45170	15	0	0	
183~I4237	8	11	27	11		37010	45170	15	0	0	
183~I4272	8	11	27	64		37010	45170	15	0	0	
183~I4341	8	11	27	64		37010	45170	15	0	0	
124~I3912	8	11	27	64		37010	45170	15	0	0	
124~I3914	8	11	27	21		37010	45170	15	0	0	
124~I3915	8	11	27	11		37010	45170	15	0	0	
124~I4236	8	11	27	62		37010	45170	15	0	0	
124~I4238	8	11	27	15		37010	45170	15	0	0	4
124~I4239	8	11	27	40		37010	45170	15	0	0	
124~I4273	8	11	27	17		37010	45170	15	0	0	
124~I4340	8	11	27	19		37010	45170	15	0	0	
Iran_GanjDareh_Historic_I1955	9	14	27	65		34450	48120	5	3	3	
Iran_HajjiFiruz_IA_I2327	7	10	27	21		36990	45470	15	1	1	1
27~F38	7	10	27	10		37000	45460	6	1	1	1
27~I4099	8	11	27	41		37000	45460	15	0	0	
27~I4100	7	10	27	11		37000	45460	15	1	1	
27~I4232	7	10	27	25		37000	45460	15	1	1	1
27~I4233	7	10	27	25		37000	45460	23	1	1	3
27~I4269	7	10	27	18		37000	45460	15	1	1	1
27~I4280	7	10	27	18		37000	45460	15	1	1	1
27~I4338	7	10	27	22		37000	45460	15	1	1	
27~I4353	7	10	27	11		37000	45460	15	1	1	4
27~I4355	7	10	27	11		37000	45460	15	1	1	1
27~I4356	7	10	27	17		37000	45460	15	1	1	1
27~I4357	7	10	27	25		37000	45460	15	1	1	
27~I6388	7	10	27	12		37000	45460	15	1	1	1
27~I6428	7	10	27	12		37000	45460	15	1	1	4
27~I6429	7	10	27	11		37000	45460	15	1	1	1
27~I6430	7	10	27	10		37000	45460	15	1	1	1
27~I6431	7	10	27	12		37000	45460	15	1	1	1
27~I6432	7	10	27	41		37000	45460	15	1	1	
Iran_Hasanlu_LBA_I6426	8	11	27	35		37000	45460	15	0	0	11
Iran_Hasanlu_LBA-2_I4098	8	11	27	38		37000	45460	15	0	0	
292~I1665	8	11	27	66		34500	47960	5	0	0	
292~I1674	8	11	27	26		34500	47960	32	0	0	
139~I11462	8	11	27	67		30650	61400	10	0	0	3
139~I11474	8	11	27	61		30650	61400	10	0	0	4
139~I11476	8	11	27	61		30650	61400	10	0	0	
139~I11478	8	11	27	31		30650	61400	10	0	0	4
139~I11479	8	11	27	68		30650	61400	10	0	0	
139~I8724	8	11	27	52		30650	61400	10	0	0	4
139~I8725	8	11	27	67		30650	61400	10	0	0	4
155~sha003	8	11	27	69		28330	56870	28	0	0	
155~sha006	8	11	27	69		28330	56870	28	0	0	
155~sha007	8	11	27	70		28330	56870	28	0	0	
155~sha008	8	11	27	69		28330	56870	28	0	0	
155~sha009	8	11	27	44		28330	56870	28	0	0	
155~sha010	8	11	27	69		28330	56870	28	0	0	
81~I2337	8	11	27	71		36150	54380	15	0	0	4
81~I2512	8	11	27	67		36150	54380	10	0	0	8
81~I2514	8	11	27	37		36150	54380	33	0	0	8
81~I2921	8	11	27	72		36150	54380	15	0	0	
81~I2922	8	11	27	73		36150	54380	32	0	0	
81~I2923	8	11	27	34		36150	54380	10	0	0	3
81~I2924	8	11	27	34		36150	54380	10	0	0	
81~I2925	8	11	27	34		36150	54380	10	0	0	
81~I2927	8	11	27	33		36150	54380	10	0	0	4
81~I2928	8	11	27	61		36150	54380	10	0	0	
Iran_Vestemin_MiddlePeriod_Sasanian_IRN02	15	26	27	58		36240	53530	34	2	2	
Iraq_LBA_I6441	8	13	30	19		36720	42850	23	0	0	2
Iraq_Sulaymaniyah_BakrAwa_IA_NeoAssyrian/NeoBabylonian_A22026_LP152_02	7	12	30	24		35220	45940	35	1	1	
Iraq_Sulaymaniyah_BakrAwa_IA_NeoAssyrian/NeoBabylonian_A22059_LP152_10	7	12	30	24		35220	45940	35	1	1	
Iraq_Sulaymaniyah_BakrAwa_LateEBA-EarlyMBA_A22033	8	13	30	74		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_LateEBA-EarlyMBA_A22037_LP151_03	8	13	30	75		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_LateEBA-EarlyMBA_A22038_LP150_03	8	13	30	74		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_LateEBA-EarlyMBA_A22039_LP152_05	8	13	30	74		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_LateEBA-EarlyMBA_A22045_LP152_06	8	13	30	73		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_LateMBA_OldBabylonian_A22052_LP150_06	8	13	30	76		35220	45940	35	0		
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22022_LP150_09	8	13	30	63		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22023_LP150_10	8	13	30	63		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22032_LP150_01	8	13	30	63		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22036_LP152_04	8	13	30	63		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22040_LP150_04	8	13	30	64		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22043_LP151_04	8	13	30	77		35220	45940	35	0	0	
Iraq_Sulaymaniyah_BakrAwa_MBA_IsinLarsa/OldBabylonian_A22051_LP151_08	8	13	30	63		35220	45940	35	0	0	
Israel_C_I1187	11	16	57	78		32970	35330	36	0	0	8
Israel_IA_I4517	10	15	57	17		32580	35190	17	1	1	2
Israel_IA1_ASH067	11	16	57	35		31670	34570	37	0	0	7
246~ASH008	11	16	57	15		31670	34570	37	0	0	2
246~ASH087	11	16	57	15		31670	34570	37	0	0	3
246~ASH135	11	16	57	15		31670	34570	37	0	0	
Israel_IBA_I4521	11	16	57	79		32580	35190	17	0	0	
35~I0644	11	16	57	29		32970	35330	36	0	0	
35~I1152	11	16	57	29		32970	35330	36	0	0	
35~I1154	11	16	57	29		32970	35330	36	0	0	
35~I1155	11	16	57	29		32970	35330	36	0	0	8
35~I1160	11	16	57	29		32970	35330	36	0	0	8
35~I1164	11	16	57	80		32970	35330	36	0	0	
35~I1165	11	16	57	81		32970	35330	36	0	0	8
35~I1168	11	16	57	29		32970	35330	36	0	0	
35~I1169	11	16	57	29		32970	35330	36	0	0	
35~I1170	11	16	57	29		32970	35330	32	0	0	8
35~I1171	11	16	57	81		32970	35330	36	0	0	5
35~I1172	11	16	57	29		32970	35330	36	0	0	8
35~I1177	11	16	57	29		32970	35330	36	0	0	
35~I1178	11	16	57	29		32970	35330	36	0	0	8
35~I1182	11	16	57	29		32970	35330	36	0	0	
35~I1184	11	16	57	29		32970	35330	36	0	0	
210~ASH029	11	16	57	82		31670	34570	37	0	0	
210~ASH033	11	16	57	76		31670	34570	37	0	0	
210~ASH034	11	16	57	83		31670	34570	37	0	0	
210~I2198	11	16	57	38		32580	35190	17	0	0	2
11~I10092	11	16	57	64		32580	35190	17	0	0	
11~I10093	11	16	57	64		32580	35190	17	0	0	2
11~I10097	11	16	57	82		32580	35190	17	0	0	
11~I10099	11	16	57	82		32580	35190	17	0	0	
11~I10104	11	16	57	77		32580	35190	17	0	0	2
11~I10106	11	16	57	83		32580	35190	17	0	0	2
11~I10263	11	16	57	82		32580	35190	17	0	0	
11~I10264	11	16	57	64		32580	35190	17	0	0	2
11~I10266	11	16	57	62		32580	35190	17	0	0	4
11~I10268	11	16	57	63		32580	35190	17	0	0	2
11~I10359	11	16	57	82		32580	35190	17	0	0	4
11~I10768	11	16	57	82		32580	35190	17	0	0	7
11~I10770	11	16	57	62		32580	35190	17	0	0	5
11~I10771	11	16	57	83		32580	35190	17	0	0	
11~I2062	11	16	57	41		32660	35230	23	0	0	7
11~I3832	11	16	57	19		32700	35200	17	0	0	
11~I3965	11	16	57	76		32700	35200	17	0	0	2
11~I3966	11	16	57	76		32700	35200	17	0	0	5
11~I4518	11	16	57	20		32580	35190	17	0	0	8
11~I4519	11	16	57	38		32580	35190	17	0	0	4
11~I4525	11	16	57	82		32580	35190	17	0	0	2
11~I6923	11	16	57	84		32030	34890	17	0	0	
11~I7003	11	16	57	84		32030	34890	17	0	0	
68~I11788	10	15	57	22		33050	35100	19	1	1	5
68~I11794	10	15	57	32		33050	35100	19	1	1	5
68~I11804	10	15	57	22		33050	35100	19	1	1	
68~I11805	10	15	57	22		33050	35100	19	1	1	
68~I11806	10	15	57	18		33050	35100	19	1	1	
68~I22252	10	15	57	22		33050	35100	19	1	1	
68~I22253	10	15	57	22		33050	35100	19	1	1	5
68~I22254	10	15	57	22		33050	35100	19	1	1	2
68~I22256	10	15	57	22		33050	35100	19	1	1	
68~I22258	10	15	57	22		33050	35100	19	1	1	
68~I22260	10	15	57	22		33050	35100	19	1	1	5
247~I1705	11	16	32	73		31990	35980	23	0	0	2
247~I1706	11	16	32	37		31990	35980	23	0	0	
247~I1730	11	16	32	37		31990	35980	23	0	0	
28~I3703	11	16	32	19		32130	35560	17	0	0	2
28~I3705	11	16	32	20		32130	35560	23	0	0	2
28~I3706	11	16	32	19		32130	35560	23	0	0	2
28~I3707	11	16	32	19		32130	35560	23	0	0	
28~I3985	11	16	32	19		32130	35560	17	0	0	2
28~I3987	11	16	32	19		32130	35560	23	0	0	2
28~I6459	11	16	32	40		32130	35560	17	0	0	2
28~I6460	11	16	32	19		32130	35560	17	0	0	2
28~I6462	11	16	32	19		32130	35560	17	0	0	
28~I6464	11	16	32	19		32130	35560	17	0	0	2
28~I6564	11	16	32	19		32130	35560	17	0	0	
28~I6565	11	16	32	19		32130	35560	17	0	0	
28~I6566	11	16	32	19		32130	35560	17	0	0	2
28~I6567	11	16	32	19		32130	35560	17	0	0	
28~I6569	11	16	32	19		32130	35560	17	0	0	2
28~I6570	11	16	32	19		32130	35560	17	0	0	
28~I6571	11	16	32	38		32130	35560	17	0	0	
28~I6572	11	16	32	19		32130	35560	17	0	0	
299~SFI-12	10	20	37	85		33900	35510	38	1	1	5
299~SFI-20	10	20	37	14		33900	35510	38	1	1	
Lebanon_IA2_SFI-56	10	15	37	24		33900	35510	38	1	1	
159~SFI-34	10	15	37	13		33900	35510	38	1	1	2
159~SFI-35	10	15	37	13		33900	35510	38	1	1	12
159~SFI-36	10	15	37	13		33900	35510	38	1	1	
159~SFI-42	10	15	37	56		33900	35510	38	1	1	2
159~SFI-45	10	15	37	13		33900	35510	38	1	1	2
159~SFI-50	10	15	37	13		33900	35510	38	1	1	
256~SFI-15	10	20	37	14		33900	35510	38	1	1	0
256~SFI-24	10	20	37	8		33900	35510	38	1	1	
256~SFI-33	10	20	37	60		33900	35510	38	1	1	
300~QED-2	13	21	37	58		34050	35780	39	2	2	8
300~QED-7	13	21	37	43		34050	35780	39	2	2	
Lebanon_LateAntiquity_Roman_QED-12	13	21	37	54		34050	35780	39	2	2	
214~ERS1790729	11	16	37	64		33560	35370	40	0	0	
214~ERS1790730	11	16	37	76		33560	35370	40	0	0	
214~ERS1790731	11	16	37	64		33560	35370	40	0	0	
214~ERS1790733	11	16	37	64		33560	35370	40	0	0	2
191~R12229	13	21	37	16		33850	35830	21	2	2	8
191~R12233	13	21	37	16		33850	35830	21	2	2	
191~R12245	13	21	37	48		33850	35830	21	2	2	
191~R12246	13	21	37	48		33850	35830	21	2	2	
191~SI-42	3	19	37	86		33560	35400	39	3	3	8
Lebanon_Roman_QED-4	13	21	37	53		34050	35780	39	2	2	
Russia_Adygea_EN_ProtoMaikop_I1717	0	0	55	87		44250	40220	32	0	0	
Russia_Adygea_Eneolithic_I1722	0	0	55	88		44250	40220	12	0	0	
Russia_Adygea_Maikop_I4429	0	0	55	89		44390	40390	32	0	0	4
216~I6266	0	0	55	90		44390	40390	23	0	0	4
216~I6267	0	0	55	90		44390	40390	12	0	0	
216~I6268	0	0	55	72		44390	40390	23	0	0	4
216~I6272	0	0	55	91		44390	40390	23	0	0	0
217~SUS003	0	0	55	82		44280	40330	25	0	0	4
217~SUS009	0	0	55	82		44280	40330	25	0	0	4
217~SUS013	0	0	55	82		44280	40330	25	0	0	
217~SUS014	0	0	55	82		44280	40330	25	0	0	4
192~DA146	2	9	55	59		42860	44190	24	2	2	
192~DA160	2	9	55	59		42860	44190	24	2	2	
192~DA162	2	9	55	59		43220	44540	24	2	2	13
192~DA164	6	18	55	92		43330	44180	24	3	3	
192~DA243	6	18	55	93		43960	42590	24	3	3	14
Russia_Catacomb_Steppe_RK4001	0	0	55	94		45540	41060	12	0	0	1
Russia_Caucasus_EBA_GW1001	0	0	55	34		44030	43130	12	0	0	1
Russia_Caucasus_KuraAraxes_VEK007	0	0	55	67		42180	48070	12	0	0	2
Russia_Caucasus_Maikop_OSS001	0	0	55	95		43080	44630	12	0	0	
218~BU2001	0	0	55	51		44020	42820	12	0	0	7
218~KDC001	0	0	55	63		43350	43720	12	0	0	9
218~LYG001	0	0	55	51		44050	43210	12	0	0	1
218~MK5009	0	0	55	34		43910	43520	12	0	0	7
Russia_EBA_Caucasus_Yamnaya_ZO2002	0	0	55	67		45660	42610	12	0	0	
Russia_EBA_NorthCaucasus_PG2002	0	0	55	37		43820	43350	12	0	0	
Russia_Eneolithic_EBA_Caucasus_ESY001_ESY002	0	0	55	71		44070	42900	25	0	0	
Russia_Eneolithic_EBA_Caucasus_ESY003_ESY004	0	0	55	71		44070	42900	25	0	0	
258~ESY005	0	0	55	71		44070	42900	25	0	0	3
258~KMM008	0	0	55	44		43980	43520	25	0	0	
258~VS5001	0	0	55	46		44060	42960	25	0	0	
259~I32876	0	0	55	96		45550	44660	32	0	0	
259~I33309	0	0	55	67		45520	44620	32	0	0	
259~I33867	0	0	55	67		45520	44620	32	0	0	
Russia_KrasnodarKrai_LBA_Dolmen_I2051	0	0	55	40		44580	38170	12	0	0	
Russia_LateMaikop_Caucasus_MK5004	0	0	55	44		43910	43520	12	0	0	3
Russia_LateMaikop_SA6002	0	0	55	44		45050	39910	23	0	0	
60~9NP004	0	0	55	96		45490	38950	25	0	0	7
60~BOK016	0	0	55	61		45380	38760	25	0	0	
60~KBD001	0	0	55	73		43830	42720	12	0	0	7
60~KDC002	0	0	55	64		43350	43720	12	0	0	
60~KMM010	0	0	55	34		43980	43520	25	0	0	1
60~KMM030	0	0	55	96		43980	43520	25	0	0	1
60~KMM032	0	0	55	96		43980	43520	25	0	0	1
60~KMM033	0	0	55	34		43980	43520	25	0	0	
60~MK5003	0	0	55	18		43910	43520	25	0	0	7
60~MK5014	0	0	55	97		43910	43520	25	0	0	
60~VS2001	0	0	55	51		44060	42970	25	0	0	1
60~ZIM001	0	0	55	73		44870	45310	25	0	0	7
306~Anapa-11	6	18	55	49		44970	37500	41	3	3	15
306~Anapa-9	6	18	55	92		44970	37500	41	3	3	
161~GIN002	0	0	55	64		42380	46610	25	0	0	2
161~GIN003	0	0	55	98		42380	46610	25	0	0	2
161~GIN006	0	0	55	98		42380	46610	25	0	0	2
161~GIN008	0	0	55	94		42380	46610	25	0	0	2
161~KVO008	0	0	55	98		44920	38500	25	0	0	1
161~KVO013	0	0	55	82		44920	38500	25	0	0	14
Russia_StavropolKrai_Eneolithic_IV3010	0	0	55	70		45690	42920	25	0	0	13
Russia_StavropolKrai_Eneolithic_Steppe_VJ1001	0	0	55	99		44020	43160	12	0	0	
193~021996	2	9	55	54		43320	43680	42	2	2	0
193~022002	2	9	55	54		43320	43680	42	2	2	0
193~022003	2	9	55	54		43320	43680	42	2	2	1
193~022004	2	9	55	54		43320	43680	42	2	2	4
193~022005	2	9	55	54		43320	43680	42	2	2	1
Syria_EarlyMedieval_Byzantine_Byzantine_R3359	13	21	11	100		34970	40560	21	2	2	2
73~ETM001	11	16	11	77		35800	36800	27	0	0	2
73~ETM004	11	16	11	63		35800	36800	27	0	0	
73~ETM005	11	16	11	63		35800	36800	27	0	0	2
73~ETM006	11	16	11	63		35800	36800	27	0	0	
73~ETM010	11	16	11	97		35800	36800	27	0	0	5
73~ETM012	11	16	11	33		35800	36800	27	0	0	2
73~ETM014	11	16	11	63		35800	36800	27	0	0	
73~ETM016	11	16	11	75		35800	36800	27	0	0	
73~ETM018	11	16	11	74		35800	36800	27	0	0	6
73~ETM023	11	16	11	94		35800	36800	27	0	0	
73~ETM026	11	16	11	63		35800	36800	27	0	0	8
Syria_Umayyad_syr013	13	21	11	101		36830	41460	43	2	2	
4~I24029	14	22	50	102		36950	11100	19	1		
4~I24032	14	22	50	13		36950	11100	19	1		9
4~I24047	14	22	50	102		36950	11100	19	1		4
4~I24187	14	22	50	102		36950	11100	19	1		2
4~I24189	14	22	50	102		36950	11100	19	1		
4~I24192	14	22	50	102		36950	11100	19	1		
4~I24193	14	22	50	102		36950	11100	19	1		
4~I24194	14	22	50	102		36950	11100	19	1		5
4~I24196	14	22	50	102		36950	11100	19	1		0
4~I24199	14	22	50	56		36950	11100	19	1		
4~I24208	14	22	50	56		36950	11100	19	1	1	0
4~I24213	14	22	50	56		36950	11100	19	1		
4~I28502	14	22	50	9		36870	10350	19	1		
4~I28504	14	22	50	13		36870	10350	19	1		7
4~I35285	14	22	50	39		36870	10350	23	1		7
4~I35286	14	22	50	39		36870	10350	23	1		8
4~I35287	14	22	50	39		36870	10350	23	1		5
4~I35325	14	22	50	36		36870	10350	19	1		
4~I35327	14	22	50	39		36870	10350	23	1		2
4~I35328	14	22	50	39		36870	10350	19	1	1	
4~I35336	14	22	50	39		36870	10350	19	1		5
4~I35338	14	22	50	39		36870	10350	19	1		
4~I35339	14	22	50	39		36870	10350	19	1		
4~I35344	14	22	50	39		36870	10350	23	1		0
4~R11749	14	22	50	102		36950	11100	44	1		
4~R11753	14	22	50	103		36950	11100	44	1		9
4~R11776	14	22	50	102		36950	11100	44	1		
4~R11780	14	22	50	32		36950	11100	44	1		
4~R11791	14	22	50	102		36950	11100	44	1		
33~I14635	16	27	1	102		37790	41010	15	1	1	
33~I14644	16	27	1	22		37790	41010	15	1	1	
33~I14734	16	27	1	102		37790	41010	15	1	1	3
33~I14735	16	27	1	102		37790	41010	15	1	1	
33~I20224	16	27	1	32		37340	28040	15	1	1	0
33~I20227	16	27	1	32		37340	28040	15	1	1	
33~I20228	16	27	1	32		37340	28040	15	1	1	
33~I20229	16	27	1	32		37340	28040	15	1	1	
33~I20230	16	27	1	32		37340	28040	15	1	1	0
33~I20231	16	27	1	32		37340	28040	15	1	1	2
33~I20232	16	27	1	32		37340	28040	15	1	1	
33~I20233	16	27	1	32		37340	28040	15	1	1	
33~I20257	16	27	1	32		37340	28040	15	1	1	
33~I20258	16	27	1	32		37340	28040	15	1	1	0
33~I3916	16	27	1	39		39650	32000	23	1	1	
33~I4030	16	27	1	104		39650	32000	15	1	1	4
33~I6573	16	27	1	104		39650	32000	15	1	1	
Turkey_Ancient_Persian_I3917	16	27	1	22		39650	32000	15	1	1	
262~I3310	16	27	1	104		37040	27440	15	1	1	
262~I3311	16	27	1	104		37040	27440	15	1	1	12
262~I4472	16	27	1	104		41310	36330	15	1	1	
Turkey_Ancient-2_I3303	16	27	1	9		37040	27440	15	1	1	4
263~MA2205	17	28	1	77		39350	33790	45	0	0	4
263~MA2206	17	28	1	77		39350	33790	45	0	0	
263~MA2208	17	28	1	77		39350	33790	45	0	0	0
145~I2495	17	28	1	37		37920	30710	15	0	0	2
145~I2499	17	28	1	31		37920	30710	15	0	0	
145~I2683	17	28	1	31		37920	30710	15	0	0	
145~I4481	17	28	1	34		37540	41870	15	0	0	
145~I4614	17	28	1	57		37540	41870	15	0	0	5
145~I4615	17	28	1	105		37540	41870	15	0	0	8
145~I4619	17	28	1	51		37540	41870	15	0	0	
308~bar023	18	29	1	106		40190	29060	15	2	2	
308~bar024	18	29	1	106		40190	29060	15	2	2	
1~ART004	17	28	1	46		38380	38360	27	0	0	
1~ART005	17	28	1	46		38380	38360	27	0	0	
1~ART012	17	28	1	44		38380	38360	27	0	0	
1~ART014	17	28	1	107		38380	38360	27	0	0	0
1~ART015	17	28	1	70		38380	38360	27	0	0	5
1~ART017	17	28	1	44		38380	38360	27	0	0	4
1~ART018	17	28	1	107		38380	38360	27	0	0	2
1~ART019	17	28	1	90		38380	38360	27	0	0	4
1~ART020	17	28	1	70		38380	38360	27	0	0	4
1~ART022	17	28	1	90		38380	38360	27	0	0	4
1~ART023	17	28	1	107		38380	38360	27	0	0	4
1~ART026	17	28	1	44		38380	38360	27	0	0	
1~ART027	17	28	1	70		38380	38360	27	0	0	0
1~ART032	17	28	1	107		38380	38360	27	0	0	
1~ART038	17	28	1	44		38380	38360	27	0	0	7
1~ART039	17	28	1	46		38380	38360	27	0	0	
1~ART042	17	28	1	108		38380	38360	27	0	0	
1~CBT001	17	28	1	109		40020	34590	27	0	0	
1~CBT003	17	28	1	109		40020	34590	27	0	0	
1~CBT004	17	28	1	72		40020	34590	27	0	0	
1~CBT005	17	28	1	90		40020	34590	27	0	0	0
1~CBT010	17	28	1	109		40020	34590	27	0	0	
1~CBT011	17	28	1	109		40020	34590	27	0	0	
1~CBT014	17	28	1	71		40020	34590	27	0	0	0
1~CBT015	17	28	1	71		40020	34590	27	0	0	0
1~CBT016	17	28	1	72		40020	34590	27	0	0	
1~I10542	17	28	1	109		40480	29300	32	0	0	4
1~I10545	17	28	1	87		40480	29300	32	0	0	
1~I10547	17	28	1	87		40480	29300	32	0	0	
1~I14627	17	28	1	72		37790	41010	15	0	0	
1~I14730	17	28	1	81		37790	41010	15	0	0	
1~I1584	17	28	1	108		40300	29610	15	0	0	
1~I4480	17	28	1	70		37540	41870	15	0	0	
1~IKI002	17	28	1	44		41610	35870	27	0	0	
1~IKI009	17	28	1	70		41610	35870	27	0	0	
1~IKI012	17	28	1	70		41610	35870	27	0	0	
1~IKI016	17	28	1	90		41610	35870	27	0	0	
1~IKI017	17	28	1	89		41610	35870	27	0	0	
1~IKI024	17	28	1	66		41610	35870	27	0	0	4
1~IKI034	17	28	1	90		41610	35870	27	0	0	
1~IKI036	17	28	1	90		41610	35870	27	0	0	
1~IKI037	17	28	1	71		41610	35870	27	0	0	0
165~CDH16	17	28	1	90		39670	35160	46	0	0	
165~CDH18	17	28	1	90		39670	35160	46	0	0	
165~CDH35	17	28	1	90		39670	35160	46	0	0	
165~CDH37	17	28	1	90		39670	35160	46	0	0	
165~CDH40	17	28	1	72		39670	35160	46	0	0	
165~CDH44	17	28	1	90		39670	35160	46	0	0	
166~I14760	18	29	1	50		36690	37170	15	2	2	
166~I14791	19	30	1	110		36690	37170	15	3	3	
166~I4475	18	29	1	101		37180	40950	15	2	2	14
166~I4532	18	29	1	100		37180	40950	33	2	2	4
166~I4533	18	29	1	106		37180	40950	23	2	2	2
166~I4534	18	29	1	100		37180	40950	15	2	2	
Turkey_EarlyMedieval_Byzantine-1_I14787	19	30	1	110		36690	37170	15	3	3	4
Turkey_EarlyMedieval_Byzantine-3_I10546	18	29	1	101		40480	29300	15	2	2	12
37~ART001	17	28	1	37		38380	38360	27	0	0	4
37~ART009	17	28	1	97		38380	38360	27	0	0	
37~ART010	17	28	1	61		38380	38360	27	0	0	
37~ART011	17	28	1	51		38380	38360	27	0	0	4
37~I5733	17	28	1	96		38420	27140	15	0	0	
37~I5735	17	28	1	52		38420	27140	15	0	0	
37~I5740	17	28	1	61		40690	35560	15	0	0	
37~I5741	17	28	1	44		40690	35560	15	0	0	
37~I5742	17	28	1	57		40690	35560	23	0	0	
37~I5743	17	28	1	52		40690	35560	23	0	0	
37~I5744	17	28	1	34		40690	35560	15	0	0	
37~MA2210	17	28	1	97		38630	34300	45	0	0	
37~MA2212	17	28	1	97		38630	34300	45	0	0	4
37~MA2213	17	28	1	97		38630	34300	45	0	0	
37~TIT021	17	28	1	79		37480	38680	27	0	0	
37~ulu117	17	28	1	109		38470	27350	28	0	0	
221~I14792	17	28	1	94		36690	37170	15	0	0	
221~I14794	17	28	1	33		36690	37170	15	0	0	
221~I14797	17	28	1	33		36690	37170	15	0	0	8
221~I14798	17	28	1	33		36690	37170	15	0	0	2
Turkey_I14767	17	28	1	40		38980	43750	15	0	0	
264~I4029	16	27	1	22		39650	32000	28	1	1	4
264~MA2197	16	27	1	104		39350	33790	45	1	1	
264~NEV030	16	27	1	22		37520	38610	47	1	1	5
309~I14845	16	27	1	4		40180	28690	15	1	1	
309~I6574	16	27	1	55		39650	32000	15	1	1	
194~BOG019	16	27	1	47		40020	34610	28	1	1	8
194~BOG020	16	27	1	60		40020	34610	28	1	1	6
194~BOG024	16	27	1	60		40020	34610	28	1	1	4
194~NEV020	16	27	1	60		37520	38610	47	1	1	
194~NEV021	16	27	1	55		37520	38610	47	1	1	
133~I20259	18	29	1	48		37340	28040	15	2	2	4
133~I20260	18	29	1	48		37340	28040	15	2	2	
133~I20261	18	29	1	48		37340	28040	15	2	2	
133~I20265	18	29	1	48		37340	28040	15	2	2	
133~I20266	18	29	1	48		37340	28040	15	2	2	7
133~I20320	18	29	1	48		37340	28040	15	2	2	4
133~I4474	18	29	1	59		37180	40950	15	2	2	4
133~I4613	18	29	1	48		37420	41370	15	2	2	
265~I20000	16	27	1	55		37300	28030	15	1	1	7
265~I20001	16	27	1	55		37300	28030	15	1	1	
265~I20139	16	27	1	55		37300	28030	15	1	1	2
Turkey_LateAntiquity_ImperialRoman-1_I4530	18	29	1	43		41310	36330	15	2	2	8
146~I14759	17	28	1	84		36690	37170	15	0	0	
146~I14761	17	28	1	84		36690	37170	15	0	0	
146~I14762	17	28	1	111		36690	37170	23	0	0	2
146~I14784	17	28	1	84		36690	37170	23	0	0	5
146~I14786	17	28	1	83		36690	37170	15	0	0	
146~I14788	17	28	1	33		36690	37170	15	0	0	8
146~I5737	17	28	1	45		38420	27140	15	0	0	12
8~I14645	19	30	1	6		36870	37540	15	3	3	2
8~I14648	19	30	1	92		36870	37540	15	3	3	
8~I14651	19	30	1	6		36870	37540	15	3	3	0
8~I14821	18	29	1	50		40390	27790	15	2	2	
8~I14822	18	29	1	50		40390	27790	15	2	2	
8~I14824	18	29	1	16		40390	27790	15	2	2	2
8~I14831	18	29	1	50		40390	27790	15	2	2	
8~I14832	18	29	1	50		40390	27790	15	2	2	16
8~I14833	18	29	1	53		40420	29710	15	2	2	4
8~I14839	18	29	1	16		40420	29710	15	2	2	
8~I14840	18	29	1	54		40420	29710	15	2	2	
8~I14842	18	29	1	53		40420	29710	15	2	2	
8~I14843	18	29	1	53		40420	29710	15	2	2	4
8~I20141	19	30	1	92		37300	28030	15	3	3	7
8~I20142	19	30	1	7		37310	28060	15	3	3	
8~I20143	19	30	1	7		37310	28060	15	3	3	8
8~I20144	19	30	1	7		37310	28060	15	3	3	4
8~I20145	19	30	1	7		37310	28060	15	3	3	
8~I20146	19	30	1	7		37310	28060	15	3	3	0
8~I20147	19	30	1	7		37310	28060	15	3	3	11
8~I20574	19	30	1	7		37310	28060	15	3	3	
8~I8366	18	29	1	48		40420	29710	23	2	2	17
8~I8368	18	29	1	48		40420	29710	15	2	2	
8~I8370	18	29	1	48		40420	29710	15	2	2	4
8~I8371	18	29	1	48		40420	29710	15	2	2	
8~I8373	18	29	1	48		40420	29710	15	2	2	
311~I14647	19	30	1	6		36870	37540	15	3	3	0
311~I14652	19	30	1	6		36870	37540	15	3	3	4
310~I19539	19	30	1	7		37310	28060	15	3	3	
310~I20187	19	30	1	7		37310	28060	15	3	3	4
6~ALA001	17	28	1	38		36240	36380	27	0	0	2
6~ALA004	17	28	1	64		36240	36380	27	0	0	4
6~ALA008	17	28	1	64		36240	36380	27	0	0	
6~ALA011	17	28	1	111		36240	36380	27	0	0	4
6~ALA013	17	28	1	64		36240	36380	27	0	0	
6~ALA014	17	28	1	76		36240	36380	27	0	0	
6~ALA016	17	28	1	82		36240	36380	27	0	0	
6~ALA017	17	28	1	82		36240	36380	27	0	0	
6~ALA018	17	28	1	38		36240	36380	27	0	0	2
6~ALA020	17	28	1	38		36240	36380	27	0	0	
6~ALA023	17	28	1	77		36240	36380	27	0	0	
6~ALA024	17	28	1	75		36240	36380	27	0	0	
6~ALA025	17	28	1	84		36240	36380	27	0	0	
6~ALA026	17	28	1	76		36240	36380	27	0	0	2
6~ALA028	17	28	1	84		36240	36380	27	0	0	
6~ALA029	17	28	1	64		36240	36380	27	0	0	
6~ALA030	17	28	1	62		36240	36380	27	0	0	
6~ALA034	17	28	1	84		36240	36380	27	0	0	
6~ALA035	17	28	1	77		36240	36380	27	0	0	2
6~ALA037	17	28	1	64		36240	36380	27	0	0	
6~ALA039	17	28	1	20		36240	36380	27	0	0	
6~ALA084	17	28	1	63		36240	36380	27	0	0	3
6~ALA095	17	28	1	77		36240	36380	27	0	0	
6~ALA110	17	28	1	63		36240	36380	48	0	0	8
6~ALA118	17	28	1	83		36240	36380	48	0	0	
6~ALA120	17	28	1	83		36240	36380	48	0	0	4
6~ALA124	17	28	1	83		36240	36380	48	0	0	2
6~ALA128	17	28	1	83		36240	36380	48	0	0	3
312~MA2200	17	28	1	83		39350	33790	45	0	0	4
312~MA2203	17	28	1	83		39350	33790	45	0	0	
167~I20322	19	30	1	112		37340	28040	15	3	3	8
167~I20324	19	30	1	112		37340	28040	15	3	3	
167~I20326	19	30	1	112		37340	28040	15	3	3	4
167~I20327	19	30	1	65		37340	28040	15	3	3	12
167~I20572	19	30	1	113		37340	28040	15	3	3	4
167~I20573	19	30	1	113		37340	28040	15	3	3	18
195~I14820	19	30	1	65		40390	27790	15	3	3	
195~I14823	19	30	1	65		40390	27790	15	3	3	19
195~I14844	19	30	1	65		40420	29710	15	3	3	12
195~I4539	19	30	1	112		37420	41370	15	3	3	
195~I4540	19	30	1	65		37420	41370	15	3	3	5
Turkey_OttomanPeriod_Modern_BOG028	19	30	1	114		40020	34610	28	3	3	
Turkey_Roman_LateAntiquity_I14799	18	29	1	115		40420	29710	15	2	2	8
222~I14765	16	27	1	18		38340	43450	15	1	1	4
222~I19612	16	27	1	18		38340	43450	15	1	1	0
222~I19613	16	27	1	18		38340	43450	15	1	1	
222~I20577	16	27	1	18		38340	43450	15	1	1	
14~I20692	13	24	8	101		12510	54430	49	2	2	
14~I20694	3	23	8	110		12510	54430	49	3	3	
14~I20696	3	23	8	93		12510	54430	49	3	3	
14~I20697	13	24	8	100		12510	54430	49	2	2	
14~I20698	3	23	8	110		12510	54430	49	3	3	
14~I20700	3	23	8	92		12510	54430	49	3	3	
14~I20701	3	23	8	92		12510	54430	49	3	3	
14~I20703	13	24	8	101		12510	54430	49	2	2	
14~I20704	3	23	8	116		12510	54430	49	3	3	
14~I20705	3	23	8	116		12510	54430	49	3	3	
14~I20706	3	23	8	93		12510	54430	49	3	3	
14~I20707	3	23	8	93		12510	54430	49	3	3	
14~I20708	3	23	8	93		12510	54430	49	3	3	
14~I20709	13	24	8	106		12510	54430	49	2	2	
14~I20710	3	23	8	116		12510	54430	49	3	3	
14~I21107	3	23	8	92		12420	54120	49	3	3	
14~I21108	3	23	8	110		12510	54430	49	3	3	
14~I21114	13	24	8	106		12420	54120	49	2	2	
14~I21115	13	24	8	101		12650	53470	49	2	2	
14~I21116	13	24	8	59		12650	53470	49	2	2	
14~I21117	3	23	8	117		12670	53440	49	3	3	
14~I21118	3	23	8	116		12670	53440	49	3	3	`;

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = decodeModernShardTsv({
  scope: SHARD_SCOPE,
  tPrefix: T_PREFIX,
  tCountry: T_COUNTRY,
  tModParent: T_MOD_PARENT,
  tModSub: T_MOD_SUB,
  tCit: T_CIT,
  vectorsB64: MOD_VECTORS_B64,
  tsv: MOD_TSV,
});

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
  "scope": "mena",
  "modernCount": 2682,
  "ancientCount": 1033,
  "totalCount": 3715,
  "totalIndividuals": 9570,
  "yDnaEnrichedAncientCount": 307,
  "uniqueCitationCount": 50,
  "byEpoch": {
    "copper_bronze": 541,
    "iron_age": 285,
    "migration": 136,
    "medieval": 71,
    "modern": 2682
  }
} as const;
