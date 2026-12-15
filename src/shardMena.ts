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

const T_PREFIX: readonly string[] = ["Turkish","Turkey_C","Tunisia_Punic","Turkey_MLBA","Kumyk","Turkey_Medieval_Byzantine","Yemen_Medieval_Soqotri","Iranian_Zoroastrian","Israel_MLBA","Saharawi","Algerian","Armenia_Karashamb_LBA_EIA","Cypriot","Lebanese_Shia_Muslim_Beirut","Lebanese_Sunni_Muslim_Beirut","Mozabite","Turkish_Jew","Jordan_LBA","Russia_MBA_Caucasus","Armenian_Ararat","BedouinB","Iran_Hasanlu_IA","Moroccan_North","Syrian","Tunisian_Douz_DOUZ","Turkey_Ancient","Turkish_Trabzon_TDP","Israel_LateC","Libyan","Turkey_EBA","Armenia_Lchashen_LBA","Iranian_Jew","Tajik_Yaghnobi","Russia_MLBA_Caucasus","Tabasaran","Tunisian_Berber_Zraoua_ZRA","Yemenite_Amran","Georgian_Laz","Iranian_Bandari","Tunisian_Berber_Matmata_MAT","Armenian_Syunik","Karachay","Libyan_Jew","Armenia_Noratus_LBA_IA","Assyrian","Avar","Georgian_Jew","Georgian_West","Israel_Phoenician","Kurd_USSR","Lebanese_Muslim","Saudi","Syria_EMBA","Turkish_Giresun_TDP","Druze","Ingushian","Iran_TepeHissar_C","Iranian_Lor_Khorramabad","Iranian_Mazandarani","Lebanese_Druze","Lebanese_Maronite_Christian_Zgharta_9236442092","Lebanese_Orthodox_Christian_Koura_9236445178","Tunisian_Berber_Tamezret_TAM","Tunisian_Jew","Turkish_Antalya_TDP","Turkish_Erzurum_TDP","Turkish_Kayseri","Turkish_Konya_TDP","Turkish_Trabzon","Abazin","Azerbaijani_Republic_Agjabedi","BedouinA","Circassian","Iranian_Persian_Khorasan","Iranian_Persian_Shiraz","Kaitag","Lebanese_Christian","Palestinian","Russia_Kalmykia_EBA_Yamnaya","Turkish_Rumeli_Turkish","Yemenite_Dhamar","Yemenite_Mahra","Armenia_BagheriTchala_EIA","Armenia_Beniamin_Antiquity","Armenia_Brardzryal_IA_Urartian","Armenian_Urfa","Azerbaijani_Dagestan","Balkar","Darginian","Georgian_Svaneti","Iran_DinkhaTepe_BA_IA2-2","Kabardin","Moroccan","Moroccan_Jew","Moroccan_South","Russia_Eneolithic_EBA_Caucasus","Tunisian","Turkey_BA","Turkey_LateAntiquity_Byzantine","Turkish_Deliorman_Turkish","Yemenite_Jew","Armenian_Erzurum","Armenian_Hemsheni","Chechen","Iran_ShahriSokhta_BA1-1","Iranian_Persian_Fars","Iraqi_Jew","Lebanese_Maronite_Christian_Zgharta_9236442156","Turkey_MBA","Turkish_Aydin","Armenia_Harjis_Urartian_LIA","Armenia_NerkinGetashen_LBA","Armenia_Pidjut_IA_Urartian","EgyptianA","Georgian_Kart","Iran_ShahTepe_BA","Iranian_Central","Kubachinian","Lebanon_IA3","Ossetian","Saudi_Najd","Tajik_Tajikistan_Kulob","Turkey_EarlyMedieval_Byzantine","Turkey_OttomanPeriod_ArabGraves","Turkish_Balikesir","Turkish_Denizli_TDP","Yemenite_Al_Bayda","Armenia_BlackFortress_LBA_EIA","Armenia_C","Armenia_LernakertVeriBerd_MLBA","Armenian_Gesaria","Egyptian_Copt","Georgian_Imer","Georgian_Kakh","Georgian_Megr","Georgian_Meskheti","Georgian_Tush","Iran_DinkhaTepe_BA_IA1-1","Jordanian","Lebanese_Orthodox_Christian_Koura_9236445147","Lebanese_Orthodox_Christian_Koura_9236445226","Lebanese_Sunni_Muslim_Dinniyeh_9238348037","Lebanon_Medieval","Russia_Alan","Tajik_Tajikistan_Ayni","Turkey_ImperialRoman_Roman","Turkey_OttomanPeriod","Turkish_Crete","Turkish_Deliorman","Turkish_Sivas_TDP","Yemenite_Ma'rib","Armenia_Beniamin_EarlyMedieval","Armenia_DzhoghazBerkaber_EBA_KuraAraxes","Armenia_Noratus_BA_IA","Armenian_Aintab","Armenian_Artsakh","EgyptianB","Georgian_Khevs","Israel_LBA","Lebanese_Sunni_Muslim_Dinniyeh_9238348033","Lebanon_MBA","Russia_Adygea_Maikop_Novosvobodnaya","Russia_Adygea_MLBA","Russia_Caucasus_MBA","Tunisian_Rbaya_Rba","Turkey_EBA-1","Turkey_Urartian","Turkish_Kayseri_TDP","Yemenite_Al_Jawf","Abkhasian_460","Adygei_247","Adygei_261","Adygei_262","Armenia_AgarakTownStadium_Medieval","Armenia_KarmirBlur_IA_Urartian","Armenia_Sarukhan_Antiquity","Armenian_Gurin","Armenian_Parspatunik","Canary_Guanche","Chechen_089","Chechen_203","Georgian_Ajar","Georgian_Guria","Israel_IA2","Jordan_EBA","Lebanese_Sunni_Muslim_Dinniyeh_9236442156","Lebanese_Sunni_Muslim_Dinniyeh_9236445206","Lebanese_Sunni_Muslim_Dinniyeh_9238348012","Lebanon_ImperialRoman","Russia_Catacomb_Steppe","Russia_EBA_Caucasus_Yamnaya","Russia_Medieval_Caucasus","Syrian_Jew","Tajik_Tajikistan_Hisor","Tunisian_Rbaya_Rba15","Turkey_Ancient-1","Turkey_AssyrianColonyPeriod","Turkey_IA","Turkey_LateAntiquity_ImperialRoman","Turkish_Ahiska","Turkish_Nevsehir_TDP","Turkish_Thessaly","Abkhasian_350","Abkhasian_462","Abkhasian_Gudauta","Algeria_Numidia_Roman_Berber","Armenia_Aghitu_Antiquity","Armenia_Beniamin_LBA","Armenia_Kalavan_EBA_KuraAraxes","Armenia_Karashamb_BA_IA","Armenia_Karashamb_LBA","Armenia_NerkinGetashen_LBA_EIA","Armenia_Noratus_IA_Urartian","Armenia_Noratus_LBA_EIA","Armenia_Sarukhan_EIA","Armenia_Sarukhan_IA_Urartian","Assyrian_Mardin","Georgian_NorthEast","Iran_BozoodpeyGhaleBen_MBA_Caucasus","Iran_SehGabi_C","Iranian_Arab_Khuzestan","Iranian_Lor_Bakhtiari","Lebanese_Maronite_Christian_Zgharta_9236445201","Lebanon_Hellenistic","Lebanon_LateAntiquity_ImperialRoman_Roman","Moroccan_Jew_Moroccan","Moroccan_Jew_Tafilalet","Moroccan_Jew_Tetouan","North_Ossetian","Palestinian_Beit_Sahour_Beit","Russia_Eneolithic_Caucasus","Russia_StavropolKrai_EBA_Yamnaya","Russia_StavropolKrai_Eneolithic","Russia_StavropolKrai_Eneolithic_Steppe","Russia_Steppe_Maikop","Syrian_Aleppo","Turkey_ImperialRoman","Turkey_Medieval","Turkey_Medieval_Byzantine-1","Turkey_OldHittitePeriod","Turkish_Balkans","Turkish_Dodecanese","Turkish_East_Thrace","Turkish_Istanbul","Turkish_Jew_Izmir","Turkish_Meskhetian","Turkish_North_Macedonia","Turkish_Rumeli"];
const T_COUNTRY: readonly string[] = ["Russia (Karachay-Cherkessia)","Turkey","Georgia (Abkhazia)","UAE","Kuwait","Yemen / Oman","Oman","Saudi Arabia","Yemen","Bahrain / Gulf","Russia (Dagestan)","Syria","Algeria","Armenia","Central & Eastern Europe","Iraq / Syria","Azerbaijan","Russia (Kabardino-Balkaria)","Arabia / Levant","Morocco / Algeria","Uzbekistan","Russia (Chechnya)","Russia (North Caucasus)","Cyprus","Lebanon / Israel / Syria","Egypt","Georgia","Iran","Morocco","Russia (Ingushetia)","Iraq","Italy","Jordan","Crimea / Eastern Europe","Turkey / Armenia","Iraq / Turkey / Iran","Turkey / Georgia","Lebanon","Libya","Azerbaijan / Dagestan","Russia (North Ossetia)","Palestine","Tajikistan (Pamir)","India / Iran","Qatar","Greece","Greece / Turkey","Western Sahara","Palestine / Israel","Mediterranean","Tunisia","Tajikistan","Azerbaijan / Iran","Chad / Niger","Tajikistan / Afghanistan","Russia","Abkhazia","Israel","Russia (Adygea)","Bahrain","Canary Islands","Russia (Krasnodar)","Spain","Russia (Stavropol)"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Caucasian","Anatolian & Turkic","Arabian","Levantine & Mesopotamian","North African & Egyptian","Iranic & Pamir"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["North Caucasian","Anatolian Turkish & Cypriot","South Caucasian (Kartvelian & Armenian)","Arabian Peninsula","Levantine & Jewish Diaspora","Maghrebi & Amazigh (Berber)","Mesopotamian & Assyrian","Eastern Iranic & Pamir","Egyptian & Coptic","Western Iranic & Kurdish"];
const T_CIT: readonly string[] = ["lazaridis2014","mallick2016","bergstrom2020","aadr_jeong2019","lazaridis2016","aadr_broushaki2016","aadr_patterson2012","aadr_vyas2017","wang2019caucasus","mallick2024aadr","fregel2018","narasimhan2019","lazaridis2022","skourtanioti2023","agranat2020","marcus2020","ringbauer2025","olalde2019","antonio2024","aadr_v66","damgaard2018","aadr_ghalichi2024","allentoft2015","skourtanioti2020","aadr_koptekin2023","aadr_martiniano2024","aadr_study2017","aadr_jacobs2025","aadr_lazaridis2025","aadr_rohland2022","aadr_amjadi2025","aadr_harney2018","aadr_feldman2019","aadr_haber2020","aadr_haber2019","aadr_haber2017","maroti2022","moots2023","aadr_damgaard2018","aadr_wang2023_3","aadr_ingman2021","aadr_sirak2024"];
const T_ANC_PARENT: readonly string[] = ["Caucasian BA","Caucasian IA","Late Antique Caucasus","Medieval Levant & Arabia","Medieval North Africa","Late Antique North Africa","Medieval Caucasus","Iranian & Mesopotamian IA","Mesopotamian & Iranian BA","Medieval Iran","Levantine IA","Levantine BA","North African & Egyptian BA","Byzantine Levant & Arabia","North African & Egyptian IA","Sasanian Iran","Anatolian IA","Anatolian BA","Medieval Anatolia","Late Antique Anatolia"];
const T_ANC_SUB: readonly string[] = ["Maykop & North Caucasus BA","Urartian & South Caucasus IA","Kura-Araxes & South Caucasus BA","Chosroid & Arsacid South Caucasus","Medieval Syria & Gulf","Medieval Maghreb & Guanche","Late Antique Maghreb & Guanche","Classical Colchis & Iberia IA","Medieval South Caucasus","Alan North Caucasus","Iranian Plateau & Parthian IA","Iranian Plateau & Zagros BA","Assyrian & Babylonian IA","Mesopotamian BA","Medieval Iranian Plateau","Phoenician & Philistine IA","Canaanite & Southern Levant BA","Late Neolithic Maghreb","Medieval North Caucasus & Khazar","Medieval Levant","Hellenistic & Roman Levant","Byzantine Levant","Punic & Amazigh North Africa IA","Medieval Arabia & Socotra","Late Antique Gulf & Arabia","Ancient Egypt (Early Dynastic)","Sasanian Iranian Plateau","Anatolian IA & Hellenistic","Anatolian Chalcolithic & EBA","Medieval Anatolian & Seljuk","Byzantine Anatolia"];
const T_DATE: readonly string[] = ["~3600 to 1200 BCE","~800 BCE to 300 CE","~300 to 750 CE","~750 to 1450 CE","~50 CE","~100 CE","~1200 CE","~1300 CE","~1 CE","~900 BCE","~950 BCE","~1050 BCE","~400 BCE","~100 BCE","~1150 BCE","~500 CE","~1000 BCE","~800 BCE","~1350 BCE","~1400 BCE","~1100 BCE","~650 BCE","~700 BCE","~750 BCE","~850 BCE","~3900 BCE","~4100 BCE","~4150 BCE","~4200 BCE","~2450 BCE","~2550 BCE","~600 BCE","~2500 BCE","~2750 BCE","~1250 BCE","~350 BCE","~2400 BCE","~1450 BCE","~300 BCE","~1300 BCE","~1200 BCE","~250 BCE","~50 BCE","~300 CE","~3200 BCE","~2000 BCE","~3700 BCE","~250 CE","~600 CE","~950 CE","~800 CE","~2700 BCE","~2950 BCE","~2650 BCE","~1500 BCE","~1900 BCE","~1800 BCE","~1550 CE","~3850 BCE","~2900 BCE","~2850 BCE","~3150 BCE","~3250 BCE","~3550 BCE","~3600 BCE","~2100 BCE","~350 CE","~4400 BCE","~2250 BCE","~4050 BCE","~4000 BCE","~1550 BCE","~1700 BCE","~1600 BCE","~1850 BCE","~1750 BCE","~150 BCE","~450 BCE","~150 CE","~450 CE","~1250 CE","~550 CE","~4500 BCE","~4450 BCE","~3350 BCE","~3450 BCE","~3100 BCE","~650 CE","~1100 CE","~900 CE","~2300 BCE","~3650 BCE","~4250 BCE","~3500 BCE","~3800 BCE","~2800 BCE","~2600 BCE","~2150 BCE","~2200 BCE","~2050 BCE","~4300 BCE","~2350 BCE","~750 CE","~1950 BCE","~550 BCE","~500 BCE","~200 BCE","~3000 BCE","~3050 BCE","~3300 BCE","~1000 CE","~700 CE","~850 CE","~200 CE","~1650 BCE","~1500 CE","~1400 CE","~1450 CE","~400 CE","~1050 CE","~1150 CE"];
const T_PRESET: readonly string[] = ["mena_copper_bronze","mena_iron_age","mena_migration","mena_medieval"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"G2a":1},{"R1b-Z2103":1},{"J1":1},{"L-M20":1},{"J2a":1},{"E-Other":1},{"Other":1},{"R1b-Other":1},{"T":1},{"J2b-L283":1},{"E-M81":1},{"R1b-DF27":1},{"I2a2a-M223":1},{"Q":1},{"R1a-Z93":1},{"R1a-Z280":1},{"I1-M253":1},{"E-V13":1},{"N1c-Tat":1},{"R1b-U106":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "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";

const MOD_TSV = `69~(n=8)	0	0	0	44100	42000	8	0	xmod_abazin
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
Akhvakh_(n=29)	10	0	0	42600	46300	29	0	x
Alawite_Syria_(n=4)	11	3	4	35500	36000	4	0	x
Alawite_Turkey_(n=11)	11	3	4	35527	36075	11	0	x
Algerian_Arab_(n=32)	12	4	5	35500	3000	32	0	x
Algerian_Arab_Algiers_(n=24)	12	4	5	35527	3075	24	0	x
Algerian_Arab-Berber_(n=2)	12	4	5	35573	3034	2	0	x
Algerian_Jew_(n=8)	12	4	5	35575	2973	8	0	x
Andi_(Ciscaucasian_Profile)_(n=7)	10	0	0	42700	46200	7	0	x
Andi_(Transcaucasian_Profile)_(n=10)	10	0	0	42727	46275	10	0	x
Armenian_Adana_(n=1)	13	0	2	37000	35300		0	x
154~(n=3)	13	0	2	40200	44800	3	0	x
Armenian_Alashkert_(n=4)	13	0	2	40227	44875	4	0	x
Armenian_Amasia_(n=1)	13	0	2	40273	44834		0	x
19~(n=17)	13	0	2	40275	44773	17	0	x
155~(n=22)	13	0	2	40234	44727	22	0	x
Armenian_Artvin_(n=1)	13	0	2	41200	41800		0	x
Armenian_Ashtarak_(n=1)	13	0	2	40173	44725		0	x
Armenian_Bayazet_(n=4)	13	0	2	40127	44766	4	0	x
101~(n=9)	13	0	2	39900	41300	9	0	x
Armenian_Gardman_(n=1)	13	0	2	40125	44827		0	x
Armenian_Gegharkunik_(n=1)	13	0	2	40166	44873		0	x
130~(n=4)	13	0	2	40281	44896	4	0	x
176~(n=2)	13	0	2	40325	44811	2	0	x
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
177~(n=2)	13	0	2	40156	44636	2	0	x
Armenian_Peria_(n=1)	13	0	2	40053	44715		0	x
Armenian_Sasun_(n=5)	13	0	2	40036	44844	5	0	x
Armenian_Sebastia_(n=2)	13	0	2	40115	44947	2	0	x
Armenian_Shamakhi_(n=2)	13	0	2	40244	44964	2	0	x
40~(n=14)	13	0	2	40412	44837	14	0	x
Armenian_Tigranakert_(Diyarbakir)_(n=2)	13	0	2	40376	44676	2	0	x
85~(n=9)	13	0	2	40237	44588	9	0	x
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
45~(n=43)	10	0	0	42500	46600	43	0	x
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
87~(n=34)	17	0	0	43400	43300	34	0	x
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
Bukharian_Jew_(n=31)	20	5	7	39800	64400	31	0	x
Chamalal_(n=11)	10	0	0	42500	46000	11	0	x
103~(n=16)	21	0	0	43300	45700	16	1	x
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
46~(n=14)	26	0	2	42175	43673	14	0	x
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
47~(n=10)	26	0	2	42004	43781	10	0	x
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
Hinukh_(n=17)	10	0	0	42200	46000	17	0	x
Hunzib_(n=17)	10	0	0	42100	46200	17	0	x
Ingush_(n=10)	29	0	0	43200	44800	10	0	x
220~(n=8)	27	5	9	31300	48700	8	0	x
31~(n=15)	27	5	9	33500	51800	15	0	x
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
106~(n=11)	30	3	6	33464	44356	11	0	x
Italki_Jew_(n=9)	31	3	4	41900	12500	9	0	x
Jordanian_Arab_Christian_(n=18)	32	3	4	31500	36200	18	0	x
Jordanian_Arab_Muslim_(n=42)	32	3	4	31527	36275	42	0	x
75~(n=8)	10	0	0	42100	47800	8	0	x
41~(n=29)	0	0	0	43700	42000	29	0	x
Karaite_Jew_Egypt_(n=2)	33	3	4	45000	34000	2	0	x
Karaite_Jew_Iraq_(n=1)	33	3	4	45027	34075		0	x
Karapapakh_Turkey_Ardahan_(n=1)	34	0	2	40800	43800		0	x
Karapapakh_Turkey_Igdir_(n=1)	34	0	2	40827	43875		0	x
Karapapakh_Turkey_Kars_(n=3)	34	0	2	40673	43134	3	0	x
Karata_(Ciscaucasian_Profile)_(n=8)	10	0	0	42627	46375	8	0	x
Karata_(Transcaucasian_Profile)_(n=10)	10	0	0	42673	46334	10	0	x
Khorasani_Turk_(n=2)	27	5	9	36300	59600	2	0	x
Kubachi_(n=6)	10	0	0	42100	47600	6	0	x
4~(n=29)	10	0	0	43100	47300	29	0	x
Kurdish_Feyli_(n=8)	35	5	9	37000	43000	8	0	x
Kurdish_Iran_Kermanshah_(n=3)	35	5	9	34310	47060	3	0	x
Kurdish_Iraq_(n=7)	35	5	9	37027	43075	7	0	x
Kurdish_Jew_(n=8)	35	5	9	37073	43034	8	0	x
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
42~(n=13)	38	4	5	31534	15427	13	0	x
Lur_(n=17)	27	5	9	33500	48500	17	0	x
Mandaean_Iraq_(n=4)	30	3	6	31500	47400	4	0	x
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
93~(n=28)	28	4	5	32581	-5904	28	0	x
Moroccan_Jew_(Toshav-Shifted)_(n=1)	28	4	5	32625	-5989		0	x
Mountain_Jew_Azerbaijan_(n=5)	39	0	0	42000	48200	5	0	x
Mountain_Jew_Chechnya_(n=1)	39	0	0	42027	48275		0	x
Mountain_Jew_Ciscaucasia_(n=2)	39	0	0	42073	48234	2	0	x
Mountain_Jew_Dagestan_(n=16)	39	0	0	42075	48173	16	0	x
Mountain_Jew_Kabardino-Balkaria_(n=1)	39	0	0	42034	48127		0	x
Omani_Arab_(n=2)	6	2	3	22600	57500	2	0	x
Ossetian_North_Ossetia_(n=12)	40	0	0	43000	44700	12	1	x
Palestinian_Arab_Christian_(n=24)	41	3	4	31900	35200	24	2	x
Palestinian_Arab_Muslim_(African-Mixed)_(n=23)	41	3	4	31927	35275	23	2	x
Palestinian_Arab_Muslim_Gaza_(n=4)	41	3	4	31973	35234	4	2	x
Palestinian_Arab_Muslim_Gaza_(African-Mixed)_(n=4)	41	3	4	31975	35173	4	2	x
Pamiri_Ishkashim_(n=8)	42	5	7	37500	71800	8	0	x
Pamiri_Rushan_(n=8)	42	5	7	37527	71875	8	0	x
Pamiri_Sarikoli_(n=50)	42	5	7	37573	71834	50	0	x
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
Romaniote_Jew_(n=7)	45	3	4	39700	20900	7	0	x
Sabbatean_(Donme)_(n=2)	46	3	4	40600	22900	2	0	x
9~(n=27)	47	4	5	25000	-13000	27	0	x
Samaritan_(n=7)	48	3	4	32200	35250	7	0	x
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
192~(n=4)	11	3	4	35037	37988	4	0	x
34~(n=14)	10	0	0	41900	47900	14	0	x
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
Talysh_Azerbaijan_(n=24)	52	0	2	38700	48800	24	0	x
Tat_Azerbaijan_(n=5)	39	0	2	41100	48600	5	0	x
Tat_Azerbaijan_Ciscaucasia_(n=6)	39	0	2	41127	48675	6	0	x
Tat_Dagestan_Dzhalgan_(n=15)	39	0	2	41173	48634	15	0	x
Tat_Dagestan_Nyugdi_(n=13)	39	0	2	41175	48573	13	0	x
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
63~(n=10)	50	4	5	36081	9896	10	0	x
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
124~Cepni	1	1	1	39673	27934	0	0	x
Turkish_Balikesir_Mixed_Balkan	1	1	1	39627	27975	0	0	x
240~Balkan	1	1	1	39134	34427	0	0	x
240~Mixed	1	1	1	39175	34473	0	0	x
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
242~Gelibolu	1	1	1	41273	25725	0	0	x
242~Kirklareli	1	1	1	41700	27200	0	0	x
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
243~Anatolian	1	1	1	41000	29000	0	0	x
243~Balkan	1	1	1	41073	29034	0	0	x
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
245~Ardahan	1	1	1	39144	34664	0	0	x
245~Georgia	1	1	1	39312	34537	0	0	x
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
68~Besikduzu	1	1	1	41000	39700	0	0	x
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
100~(n=11)	8	2	3	15350	44200	11	0	x
69~KCHE-1032	55	0	0	44150	42200		3
69~KCHE-1283	55	0	0	44150	42200		3
69~KCHE-1294	55	0	0	44150	42200		3
69~KCHE-1330	55	0	0	44150	42200		3
69~KCHE-1333	55	0	0	44150	42200		3
69~KCHE-1552	55	0	0	44150	42200		3
69~KCHE-1559	55	0	0	44150	42200		3
69~KCHE-1560	55	0	0	44150	42200		3
Abkhasian_349_R02C02	56	0	2	43000	41020		0
202~R01C02	56	0	2	43000	41020		0
202~R02C02	56	0	2	43000	41020		0
169~R01C01	56	0	2	43000	41020		0
169~R02C01	56	0	2	43000	41020		0
169~R02C02	56	0	2	43000	41020		0
203~R01C01	56	0	2	43000	41020		0
203~R01C02	56	0	2	43000	41020		0
Abkhasian_ABKH1	56	0	2	43000	41020		0
204~ABKH2	56	0	2	43000	41020		0
204~ABKH3	56	0	2	43000	41020		0
170~R01C02	55	0	0	45000	40220		3
170~R02C01	55	0	0	45000	40220		3
170~R02C02	55	0	0	45000	40220		3
171~R01C01	55	0	0	45000	40220		3
171~R01C02	55	0	0	45000	40220		3
171~R02C01	55	0	0	45000	40220		3
172~R01C01	55	0	0	45000	40220		3
172~R01C02	55	0	0	45000	40220		3
172~R02C01	55	0	0	45000	40220		3
Alawite_Adana23108	1	1	1	37000	35320		0
Alawite_Adana23136	1	1	1	37000	35320		0
10~ALG100	12	4	5	36750	3040		0
10~ALG140	12	4	5	36750	3040		0
10~ALG160	12	4	5	36750	3040		0
10~ALG200	12	4	5	36750	3040		0
10~ALG210	12	4	5	36750	3040		0
10~ALG220	12	4	5	36750	3040		0
10~ALG240	12	4	5	36750	3040		0
10~ALG270	12	4	5	36750	3040		0
10~ALG280	12	4	5	36750	3040		0
10~ALG400	12	4	5	36750	3040		0
10~ALG600	12	4	5	36750	3040		0
10~ALG700	12	4	5	36750	3040		0
10~ALG900	12	4	5	36750	3040		0
10~ALGE	12	4	5	36750	3040		0
10~Algerian43A13	12	4	5	36750	3040		0
10~Algerian43A21	12	4	5	36750	3040		0
10~Algerian43A22	12	4	5	36750	3040		0
10~Algerian43A23	12	4	5	36750	3040		0
10~Algerian43A34	12	4	5	36750	3040		0
10~ALGH	12	4	5	36750	3040		0
10~ALGJ	12	4	5	36750	3040		0
10~ALGK	12	4	5	36750	3040		0
154~Aintab001	55	0	2	41000	39700		3
154~Aintab002	55	0	2	41000	39700		3
154~Aintab003	55	0	2	41000	39700		3
19~GRC11054316	55	0	2	41000	39700		3
19~GRC11054317	55	0	2	41000	39700		3
19~GRC11054318	55	0	2	41000	39700		3
19~GRC11054319	55	0	2	41000	39700		3
19~GRC11054320	55	0	2	41000	39700		3
19~GRC11054321	55	0	2	41000	39700		3
19~GRC11054322	55	0	2	41000	39700		3
19~GRC11054323	55	0	2	41000	39700		3
19~GRC11054325	55	0	2	41000	39700		3
19~GRC11054326	55	0	2	41000	39700		3
19~GRC11054327	55	0	2	41000	39700		3
19~GRC11054328	55	0	2	41000	39700		3
19~GRC11054329	55	0	2	41000	39700		3
19~GRC11054330	55	0	2	41000	39700		3
19~GRC11054331	55	0	2	41000	39700		3
19~GRC11054332	55	0	2	41000	39700		3
19~GRC11054333	55	0	2	41000	39700		3
155~Artsakh001	55	0	2	41000	39700		3
155~Artsakh002	55	0	2	41000	39700		3
155~Artsakh003	55	0	2	41000	39700		3
101~ARM1	55	0	2	41000	39700		3
101~ARM2	55	0	2	41000	39700		3
101~ARM3	55	0	2	41000	39700		3
101~ARM4	55	0	2	41000	39700		3
101~ARM5	55	0	2	41000	39700		3
101~ARM6	55	0	2	41000	39700		3
130~Evereg001	55	0	2	41000	39700		3
130~Evereg002	55	0	2	41000	39700		3
130~Evereg003	55	0	2	41000	39700		3
130~Gesi004	55	0	2	41000	39700		3
176~Gurin001	55	0	2	41000	39700		3
176~Gurin002	55	0	2	41000	39700		3
102~ARK-59	55	0	2	41000	39700		3
102~ARK-76	55	0	2	41000	39700		3
102~ARK-78	55	0	2	41000	39700		3
102~ARK-82	55	0	2	41000	39700		3
102~ARK-84	55	0	2	41000	39700		3
102~ARK-88	55	0	2	41000	39700		3
102~ARK-89	55	0	2	41000	39700		3
177~Parspatunik001	55	0	2	41000	39700		3
177~Parspatunik002	55	0	2	41000	39700		3
40~Artsvanik	55	0	2	41000	39700		3
40~Brnakot	55	0	2	41000	39700		3
40~Goris	55	0	2	41000	39700		3
40~Khndzoresk-Goris	55	0	2	41000	39700		3
40~Khndzoresk1	55	0	2	41000	39700		3
40~Khndzoresk2	55	0	2	41000	39700		3
40~Meghri	55	0	2	41000	39700		3
40~Shikaghoh	55	0	2	41000	39700		3
40~Shrvenants	55	0	2	41000	39700		3
40~Tegh	55	0	2	41000	39700		3
40~Vaghatin	55	0	2	41000	39700		3
85~Urfa002	55	0	2	41000	39700		3
85~Urfa004	55	0	2	41000	39700		3
85~Urfa005	55	0	2	41000	39700		3
85~Urfa006	55	0	2	41000	39700		3
85~Urfa008	55	0	2	41000	39700		3
85~Urfa010	55	0	2	41000	39700		3
85~Urfa011	55	0	2	41000	39700		3
44~Assyrian151	1	3	6	37470	43940		4
44~Assyrian152	1	3	6	37470	43940		4
44~Assyrian153	1	3	6	37470	43940		4
44~Assyrian155	30	3	6	36340	43130		4
44~Assyrian159	30	3	6	37100	43450		4
44~Assyrian161	27	3	6	37700	45180		4
44~Assyrian162	30	3	6	36400	44320		4
44~Assyrian163	1	3	6	37470	43940		4
44~Assyrian164	27	3	6	37510	45140		4
44~Assyrian165	1	3	6	37470	43940		4
Assyrian_ASYR_Hakkari01	13	3	6	40300	44600		0
216~Mardin01	13	3	6	40300	44600		0
216~Mardin02	13	3	6	40300	44600		0
44~NIRQCHR01	13	3	6	40300	44600		0
45~DAG-448	55	0	0	41220	48300		3
45~DAG-461	55	0	0	41220	48300		3
45~DAG-474	55	0	0	42410	46430		3
45~DAG-477	55	0	0	42410	46430		3
45~DAG-492	55	0	0	41220	48300		3
45~DAG-506	55	0	0	42410	46430		3
45~DAG-515	55	0	0	41220	48300		3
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
45~GS000014405	55	0	0	41220	48300		3
45~GS000014406	55	0	0	41220	48300		3
45~GS000014407	55	0	0	41220	48300		3
86~AZR-0853	55	0	2	42200	48230		3
86~AZR-0860	55	0	2	42200	48230		3
86~AZR-0864	55	0	2	42200	48230		3
86~AZR-0865	55	0	2	42200	48230		3
86~AZR-0866	55	0	2	42200	48230		3
86~AZR-0868	55	0	2	42200	48230		3
86~AZR-0869	55	0	2	42200	48230		3
86~AZR-0870	55	0	2	42200	48230		3
Azerbaijani_Iran_WestAz_Maku_IREJ-T022	27	0	2	39290	44500		5
70~AZR-1010	16	0	2	40060	47190		3
70~AZR-1012	16	0	2	40060	47190		3
70~AZR-1013	16	0	2	40060	47190		3
70~AZR-1017	16	0	2	40060	47190		3
70~AZR-1018	16	0	2	40060	47190		3
70~AZR-1037	16	0	2	40060	47190		3
70~AZR-1039	16	0	2	40060	47190		3
70~AZR-1054	16	0	2	40060	47190		3
70~AZR-1058	16	0	2	40060	47190		3
87~BLK1	55	0	0	43490	43610		0
87~BLK2	55	0	0	43490	43610		0
87~BLK3	55	0	0	43490	43610		0
87~BLK4	55	0	0	43490	43610		0
87~GS000016170	55	0	0	43490	43610		0
87~GS000016171	55	0	0	43490	43610		0
87~GS000016172	55	0	0	43490	43610		0
71~HGDP00614	57	2	3	31000	35000		6
71~HGDP00615	57	2	3	31000	35000		6
71~HGDP00619	57	2	3	31000	35000		6
71~HGDP00620	57	2	3	31000	35000		6
71~HGDP00626	57	2	3	31000	35000		6
71~HGDP00628	57	2	3	31000	35000		6
71~HGDP00635	57	2	3	31000	35000		6
71~HGDP00639	57	2	3	31000	35000		6
71~HGDP00642	57	2	3	31000	35000		6
20~HGDP00607	57	2	3	31000	35000		6
20~HGDP00608	57	2	3	31000	35000		6
20~HGDP00610	57	2	3	31000	35000		6
20~HGDP00612	57	2	3	31000	35000		6
20~HGDP00616	57	2	3	31000	35000		6
20~HGDP00618	57	2	3	31000	35000		6
20~HGDP00623	57	2	3	31000	35000		6
20~HGDP00624	57	2	3	31000	35000		6
20~HGDP00630	57	2	3	31000	35000		6
20~HGDP00631	57	2	3	31000	35000		6
20~HGDP00636	57	2	3	31000	35000		6
20~HGDP00641	57	2	3	31000	35000		6
20~HGDP00643	57	2	3	31000	35000		6
20~HGDP00648	57	2	3	31000	35000		6
20~HGDP00649	57	2	3	31000	35000		6
20~HGDP00650	57	2	3	31000	35000		6
20~HGDP00651	57	2	3	31000	35000		6
20~HGDP00653	57	2	3	31000	35000		6
Chechen_071_R02C02	55	0	0	43330	45650		0
179~R01C01	55	0	0	43330	45650		0
179~R01C02	55	0	0	43330	45650		0
179~R02C02	55	0	0	43330	45650		0
Chechen_202_R02C01	55	0	0	43330	45650		0
180~R01C01	55	0	0	43330	45650		0
180~R01C02	55	0	0	43330	45650		0
180~R02C01	55	0	0	43330	45650		0
Chechen_219_R01C01	55	0	0	43330	45650		0
103~CHCHN1	55	0	0	43330	45650		0
103~CHCHN2	55	0	0	43330	45650		0
103~CHCHN3	55	0	0	43330	45650		0
103~CHCHN4	55	0	0	43330	45650		0
103~CHCHN5	55	0	0	43330	45650		0
103~CHCHN6	55	0	0	43330	45650		0
72~CHRK-544	55	0	0	44200	41830		3
72~KCHE-1337	55	0	0	44200	41830		3
72~KCHE-1436	55	0	0	44200	41830		3
72~KCHE-1444	55	0	0	44200	41830		3
72~KCHE-1491	55	0	0	44200	41830		3
72~KCHE-1497	55	0	0	44200	41830		3
72~KCHE-1526	55	0	0	44200	41830		3
72~KCHE-1527	55	0	0	44200	41830		3
72~KCHE-1530	55	0	0	44200	41830		3
12~CYP15	23	1	1	35130	33430		0
12~CYP19	23	1	1	35130	33430		0
12~CYP19RL	23	1	1	35130	33430		0
12~CYP20	23	1	1	35130	33430		0
12~CYP22	23	1	1	35130	33430		0
12~CYP25	23	1	1	35130	33430		0
12~CYP27	23	1	1	35130	33430		0
12~CYP2RL	23	1	1	35130	33430		0
12~CYP30	23	1	1	35130	33430		0
12~CYP32	23	1	1	35130	33430		0
12~CYP34	23	1	1	35130	33430		0
12~CYP35	23	1	1	35130	33430		0
12~CYP37	23	1	1	35130	33430		0
12~CYP39	23	1	1	35130	33430		0
12~CYP41	23	1	1	35130	33430		0
12~CYP42	23	1	1	35130	33430		0
12~CYP45	23	1	1	35130	33430		0
12~CYP46	23	1	1	35130	33430		0
12~CYP5RL	23	1	1	35130	33430		0
12~Cyprus22AJ19	23	1	1	35130	33430		0
12~Cyprus24AJ19	23	1	1	35130	33430		0
88~DAG-146	55	0	0	42180	47220		3
88~DAG-161	55	0	0	42180	47220		3
88~DAG-165	55	0	0	42180	47220		3
88~DAG-206	55	0	0	42180	47220		3
88~DAG-225	55	0	0	42180	47220		3
88~DAG-231	55	0	0	42180	47220		3
88~DAG-232	55	0	0	42180	47220		3
88~DAG-350	55	0	0	42180	47220		3
54~GS000016135	57	3	4	32000	35000		6
54~GS000016136	57	3	4	32000	35000		6
54~GS000016137	57	3	4	32000	35000		6
54~HGDP00557	57	3	4	32000	35000		6
54~HGDP00558	57	3	4	32000	35000		6
54~HGDP00559	57	3	4	32000	35000		6
54~HGDP00560	57	3	4	32000	35000		6
54~HGDP00561	57	3	4	32000	35000		6
54~HGDP00562	57	3	4	32000	35000		6
54~HGDP00564	57	3	4	32000	35000		6
131~6AJ129	25	4	8	30170	31230		0
Egyptian_Copt_9236445178_R06C02	25	4	8	30170	31230		0
131~Copt001	25	4	8	30170	31230		0
131~Copt002	25	4	8	30170	31230		0
131~Copt003	25	4	8	30170	31230		0
131~Copt004	25	4	8	30170	31230		0
113~Egypt12AQ172	25	4	8	31040	31380		0
113~Egypt1AQ172	25	4	8	31040	31380		0
113~Egypt22TD21	25	4	8	31040	31380		0
113~Egypt3AQ172	25	4	8	30790	31000		0
113~Egypt5AQ172	25	4	8	31040	31380		0
113~Egypt7AQ172	25	4	8	31040	31380		0
156~Egypt15AQ172	25	4	8	31040	31380		0
156~Egypt8AT113	25	4	8	31040	31380		0
156~Egypt9AQ172	25	4	8	31040	31380		0
156~Egypt9AQ177	25	4	8	31040	31380		0
181~AJAR1	1	0	2	40930	40840		3
181~AJAR2	1	0	2	40930	40840		3
181~AJAR3	1	0	2	40930	40840		3
182~GUR2	1	0	2	40930	40840		3
182~GUR3	1	0	2	40930	40840		3
182~GUR4	1	0	2	40930	40840		3
Georgian_Imer_GEO38_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO51_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO71_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO73_georgian_imer	1	0	2	40930	40840		3
Georgian_Imer_GEO75_georgia_imer	1	0	2	40930	40840		3
132~IMR1	1	0	2	40930	40840		3
132~IMR2	1	0	2	40930	40840		3
132~IMR3	1	0	2	40930	40840		3
132~IMR4	1	0	2	40930	40840		3
132~IMR5	1	0	2	40930	40840		3
46~GeorgianJew1577	26	3	4	41720	44780		0
46~GeorgianJew1594	26	3	4	41720	44780		0
46~GeorgianJew1607	26	3	4	41720	44780		0
46~GeorgianJew1654	26	3	4	41720	44780		0
46~GeorgianJew1671	26	3	4	41720	44780		0
46~GeorgianJew1883	26	3	4	41720	44780		0
46~GeorgianJew1971	26	3	4	41720	44780		0
46~GRC12118107	1	3	4	40930	40840		3
46~GRC12118108	1	3	4	40930	40840		3
46~GRC12118125	1	3	4	40930	40840		3
133~KAKH1	1	0	2	40930	40840		3
133~KAKH2	1	0	2	40930	40840		3
133~KAKH3	1	0	2	40930	40840		3
133~KAKH4	1	0	2	40930	40840		3
133~KAKH5	1	0	2	40930	40840		3
114~KRT1	1	0	2	40930	40840		3
114~KRT2	1	0	2	40930	40840		3
114~KRT3	1	0	2	40930	40840		3
114~KRT4	1	0	2	40930	40840		3
114~KRT5	1	0	2	40930	40840		3
114~KRT6	1	0	2	40930	40840		3
157~KHEVS1	1	0	2	40930	40840		3
157~KHEVS2	1	0	2	40930	40840		3
157~KHEVS3	1	0	2	40930	40840		3
157~KHEVS4	1	0	2	40930	40840		3
Georgian_Laz_GEO1_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO10_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO19_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO28_georgian_laz	1	0	2	40930	40840		3
Georgian_Laz_GEO7_georgian_laz	1	0	2	40930	40840		3
37~LAZ1	1	0	2	40930	40840		3
37~LAZ10	1	0	2	40930	40840		3
37~LAZ11	1	0	2	40930	40840		3
37~LAZ12	1	0	2	40930	40840		3
37~LAZ13	1	0	2	40930	40840		3
37~LAZ2	1	0	2	40930	40840		3
37~LAZ3	1	0	2	40930	40840		3
37~LAZ4	1	0	2	40930	40840		3
37~LAZ5	1	0	2	40930	40840		3
37~LAZ6	1	0	2	40930	40840		3
37~LAZ7	1	0	2	40930	40840		3
37~LAZ8	1	0	2	40930	40840		3
37~LAZ9	1	0	2	40930	40840		3
134~SMG1	1	0	2	40930	40840		3
134~SMG2	1	0	2	40930	40840		3
134~SMG3	1	0	2	40930	40840		3
134~SMG4	1	0	2	40930	40840		3
134~SMG5	1	0	2	40930	40840		3
135~MSKH1	1	0	2	40930	40840		3
135~MSKH2	1	0	2	40930	40840		3
135~MSKH3	1	0	2	40930	40840		3
135~MSKH4	1	0	2	40930	40840		3
135~MSKH5	1	0	2	40930	40840		3
217~NE1	1	0	2	40930	40840		3
217~NE2	1	0	2	40930	40840		3
Georgian_Samtckhe_GEO-002	1	0	2	40930	40840		3
89~SVN1	1	0	2	40930	40840		3
89~SVN10	1	0	2	40930	40840		3
89~SVN2	1	0	2	40930	40840		3
89~SVN3	1	0	2	40930	40840		3
89~SVN4	1	0	2	40930	40840		3
89~SVN5	1	0	2	40930	40840		3
89~SVN8	1	0	2	40930	40840		3
89~SVN9	1	0	2	40930	40840		3
136~TUSH1	1	0	2	40930	40840		3
136~TUSH2	1	0	2	40930	40840		3
136~TUSH3	1	0	2	40930	40840		3
136~TUSH4	1	0	2	40930	40840		3
136~TUSH5	1	0	2	40930	40840		3
47~WG1	1	0	2	40930	40840		3
47~WG10	1	0	2	40930	40840		3
47~WG2	1	0	2	40930	40840		3
47~WG3	1	0	2	40930	40840		3
47~WG4	1	0	2	40930	40840		3
47~WG5	1	0	2	40930	40840		3
47~WG6	1	0	2	40930	40840		3
47~WG7	1	0	2	40930	40840		3
47~WG8	1	0	2	40930	40840		3
47~WG9	1	0	2	40930	40840		3
55~ING-1154	55	0	0	43520	44580		3
55~ING-1167	55	0	0	43520	44580		3
55~ING-1168	55	0	0	43520	44580		3
55~ING-1169	55	0	0	43520	44580		3
55~ING-1176	55	0	0	43520	44580		3
55~ING-1177	55	0	0	43520	44580		3
55~ING-1178	55	0	0	43520	44580		3
55~ING-1179	55	0	0	43520	44580		3
55~ING-1206	55	0	0	43520	44580		3
55~ING-1330	55	0	0	43520	44580		3
220~Ahwaz01	27	5	9	31900	54370		5
38~10AM187	27	5	9	27180	56270		4
38~11AM187	27	5	9	27180	56270		4
38~13AM185	27	5	9	27180	56270		4
38~16AM185	27	5	9	27180	56270		4
38~6AM187	27	5	9	27180	56270		4
Iranian_Bandari_9238348109_R05C01	27	5	9	27180	56270		4
38~9AM185	27	5	9	27180	56270		4
38~9AM187	27	5	9	27180	56270		4
38~BanII38	27	5	9	27180	56270		4
38~BanII4	27	5	9	27180	56270		4
38~BanII40	27	5	9	27180	56270		4
38~BanII47	27	5	9	27180	56270		4
38~BanII80	27	5	9	27180	56270		4
38~BanII90	27	5	9	27180	56270		4
116~IGPESFIRN001	27	5	9	31900	54370		5
116~IGPESFIRN002	27	5	9	31900	54370		5
116~IREJ-T009	27	5	9	32670	51670		5
116~IREJ-T027	27	5	9	33990	51430		5
116~IREJ-T040	27	5	9	33990	51430		5
116~IREJ-T101	27	5	9	33230	50320		5
Iranian_Cosmopolitan_Tehran_GRC10044969_Iranian01	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044970_Iranian07	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044971_Iranian08	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044972_Iranian12	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044973_Iranian14	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044974_Iranian24	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044975_Iranian26	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044976_Iranian27	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044977_Iranian31	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044978_Iranian39	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_GRC10044979_Iranian52	27	5	9	31900	54370		5
Iranian_Cosmopolitan_Tehran_IREJ-T023	27	5	9	35690	51390		5
31~GRC12118101	27	3	4	31900	54370		5
31~GRC12118121	27	3	4	31900	54370		5
31~IranianJew1132	27	3	4	35700	51420		0
31~IranianJew1143	27	3	4	35700	51420		0
31~IranianJew1159	27	3	4	35700	51420		0
31~IranianJew1409	27	3	4	35700	51420		0
31~IranianJew1513	27	3	4	35700	51420		0
31~IranianJew1556	27	3	4	35700	51420		0
31~IranianJew1832	27	3	4	35700	51420		0
31~IranianJew1845	27	3	4	35700	51420		0
31~IranJew1419	27	3	4	31900	54370		5
31~IranJew1425	27	3	4	31900	54370		5
31~IranJew4485	27	3	4	31900	54370		5
31~IranJew4685	27	3	4	31900	54370		5
221~IGPLBXIRN001	27	5	9	31900	54370		5
221~IGPLBXIRN004	27	5	9	31900	54370		5
57~PV009	27	5	9	33470	48340		4
57~PV010	27	5	9	33470	48340		4
57~PV011	27	5	9	33470	48340		4
57~PV012	27	5	9	33470	48340		4
57~PV013	27	5	9	33470	48340		4
57~PV014	27	5	9	33470	48340		4
57~PV015	27	5	9	33470	48340		4
57~PV016	27	5	9	33470	48340		4
57~PV017	27	5	9	33470	48340		4
57~PV018	27	5	9	33470	48340		4
58~PV019	27	5	9	36530	52670		4
58~PV020	27	5	9	36530	52670		4
58~PV021	27	5	9	36530	52670		4
58~PV022	27	5	9	36530	52670		4
58~PV023	27	5	9	36530	52670		4
58~PV024	27	5	9	36530	52670		4
58~PV025	27	5	9	36530	52670		4
58~PV026	27	5	9	36530	52670		4
58~PV027	27	5	9	36530	52670		4
58~PV028	27	5	9	36530	52670		4
105~IGPPRSIRN001	27	5	9	31900	54370		5
105~IGPPRSIRN002	27	5	9	31900	54370		5
105~IGPPRSIRN004	27	5	9	31900	54370		5
105~IGPPRSIRN005	27	5	9	31900	54370		5
105~IGPPRSIRN006	27	5	9	31900	54370		5
105~IREJ-T111	27	5	9	29620	52530		5
105~IREJ-T184	27	5	9	29620	52530		5
73~12AQ60	27	5	9	31900	54370		5
73~12AQ69	27	5	9	31900	54370		5
73~15AQ74	27	5	9	31900	54370		5
73~16AM111	27	5	9	31900	54370		5
73~3AQ101	27	5	9	31900	54370		5
73~5AM111	27	5	9	31900	54370		5
73~8AM100	27	5	9	31900	54370		5
73~8AQ101	27	5	9	31900	54370		5
73~9AM100	27	5	9	31900	54370		5
74~PV029	27	5	9	29590	52580		4
74~PV030	27	5	9	29590	52580		4
74~PV032	27	5	9	29590	52580		4
74~PV033	27	5	9	29590	52580		4
74~PV034	27	5	9	29590	52580		4
74~PV035	27	5	9	29590	52580		4
74~PV036	27	5	9	29590	52580		4
74~PV037	27	5	9	29590	52580		4
74~PV038	27	5	9	29590	52580		4
Iranian_Persian_Yazd_GRC11054358_Iranian004	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054359_Iranian007	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054360_Iranian015	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054361_Iranian017	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054362_Iranian018	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054363_Iranian045	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054364_Iranian046	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054366_Iranian052	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054367_Iranian059	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054368_Iranian061	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054369_Iranian062	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054374_Iranian080	27	5	9	31900	54370		5
Iranian_Persian_Yazd_GRC11054375_Iranian082	27	5	9	31900	54370		5
Iranian_Persian_Yazd_IREJ-T053	27	5	9	31900	54370		5
Iranian_Persian_Yazd_Yazd19_IGPYZDIRN001	27	5	9	31900	54370		5
7~SH001	27	5	9	29630	52500		5
7~SH003	27	5	9	29630	52500		5
7~SH004	27	5	9	29630	52500		5
7~SH005	27	5	9	29630	52500		5
7~SH007	27	5	9	29630	52500		5
7~SH008	27	5	9	29630	52500		5
7~T003	27	5	9	35690	51390		5
7~T006	27	5	9	35690	51390		5
7~T007	27	5	9	35690	51390		5
7~T010	27	5	9	35690	51390		5
7~T011	27	5	9	35690	51390		5
7~T012	27	5	9	35690	51390		5
7~T013	27	5	9	35690	51390		5
7~T015	27	5	9	35690	51390		5
7~T016	27	5	9	35690	51390		5
7~YZ019	27	5	9	31900	54370		5
7~YZ021	27	5	9	31900	54370		5
7~YZ022	27	5	9	31900	54370		5
7~YZ030	27	5	9	31900	54370		5
7~YZ033	27	5	9	31900	54370		5
7~YZ035	27	5	9	31900	54370		5
7~YZ037	27	5	9	31900	54370		5
7~YZ039	27	5	9	31900	54370		5
7~YZ041	27	5	9	31900	54370		5
106~IraqiJew1417	30	3	4	33330	44420		0
106~IraqiJew1430	30	3	4	33330	44420		0
106~IraqiJew1771	30	3	4	33330	44420		0
106~IraqiJew4061	30	3	4	33330	44420		0
106~IraqiJew4241	30	3	4	33330	44420		0
106~IraqiJew4291	30	3	4	33330	44420		0
138~GS000014474	32	3	4	32050	35910		0
138~GS000016181	32	3	4	32050	35910		0
138~Jordan214	32	3	4	32050	35910		0
138~Jordan307	32	3	4	32050	35910		0
138~Jordan387	32	3	4	32050	35910		0
91~Kab-10	55	0	0	43410	43320		3
91~Kab-13	55	0	0	43410	43320		3
91~Kab-16	55	0	0	43410	43320		3
91~Kab-24	55	0	0	43410	43320		3
91~Kab-26	55	0	0	43410	43320		3
91~Kab-30	55	0	0	43410	43320		3
91~Kab-5	55	0	0	43410	43320		3
91~LPGH-139	55	0	0	43410	43320		3
75~DAG06-260	55	0	0	42150	47630		3
75~DAG06-261	55	0	0	42150	47630		3
75~DAG06-262	55	0	0	42150	47630		3
75~DAG06-578	55	0	0	42150	47630		3
75~DAG06-786	55	0	0	42150	47630		3
75~DAG06-824	55	0	0	42150	47630		3
75~DAG06-826	55	0	0	42150	47630		3
75~DAG06-830	55	0	0	42150	47630		3
41~ABA-035	55	0	0	43940	42520		3
41~ABA-048	55	0	0	43940	42520		3
41~ABA-052	55	0	0	43940	42520		3
41~ABA-056	55	0	0	43940	42520		3
41~ABA-065	55	0	0	43940	42520		3
41~ABA-069	55	0	0	43940	42520		3
41~ABA-078	55	0	0	43940	42520		3
41~ABA-085	55	0	0	43940	42520		3
41~ABA-091	55	0	0	43940	42520		3
41~ABA-099	55	0	0	43940	42520		3
41~ABA-100	55	0	0	43940	42520		3
117~DAG-180	55	0	0	42080	47580		3
117~DAG-200	55	0	0	42080	47580		3
117~DAG-205	55	0	0	42080	47580		3
117~DAG-210	55	0	0	42080	47580		3
117~DAG-211	55	0	0	42080	47580		3
117~DAG-213	55	0	0	42080	47580		3
4~GRC11053341	55	0	0	43250	46580		0
4~GRC11053348	55	0	0	43250	46580		0
4~GRC11053349	55	0	0	43250	46580		0
4~GRC11053351	55	0	0	43250	46580		0
4~GRC11053352	55	0	0	43250	46580		0
4~GRC11053353	55	0	0	43250	46580		0
4~GRC11053354	55	0	0	43250	46580		0
4~GRC11053355	55	0	0	43250	46580		0
4~GRC11053356	55	0	0	43250	46580		0
4~GRC11053357	55	0	0	43250	46580		0
4~GRC11053358	55	0	0	43250	46580		0
4~GRC11053359	55	0	0	43250	46580		0
4~GRC11053360	55	0	0	43250	46580		0
4~GRC11053362	55	0	0	43250	46580		0
4~GRC11053363	55	0	0	43250	46580		0
4~GRC11053364	55	0	0	43250	46580		0
4~Kumyk22	55	0	0	43250	46580		0
4~kumyks1	55	0	0	43250	46580		0
4~kumyks4	55	0	0	43250	46580		0
4~kumyks41	55	0	0	43250	46580		0
4~kumyks44	55	0	0	43250	46580		0
4~kumyks90	55	0	0	43250	46580		0
4~kumyks93	55	0	0	43250	46580		0
4~kumyks94	55	0	0	43250	46580		0
4~kumyks97	55	0	0	43250	46580		0
4~kumyks98	55	0	0	43250	46580		0
49~KRD-14	55	5	9	44580	39420		3
49~KRD-31	55	5	9	44580	39420		3
49~KRD-40	55	5	9	44580	39420		3
49~KRD-43	55	5	9	44580	39420		3
49~KRD-45	55	5	9	44580	39420		3
49~KRD-49	55	5	9	44580	39420		3
49~KRD-5	55	5	9	44580	39420		3
49~KRD-8	55	5	9	44580	39420		3
49~kurd1101	55	5	9	44580	39420		3
49~kurd1156	55	5	9	44580	39420		3
49~kurd1159	55	5	9	44580	39420		3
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
76~Lebanese10AR37	37	3	4	33900	35510		4
76~Lebanese15AR37	37	3	4	33900	35510		4
76~Lebanese1AQ127	37	3	4	33900	35510		4
76~Lebanese1AQ170	37	3	4	33900	35510		4
76~Lebanese22BA23	37	3	4	33900	35510		4
76~Lebanese4AQ115	37	3	4	33900	35510		4
76~Lebanese6AQ115	37	3	4	33900	35510		4
76~Lebanese6AQ170	37	3	4	33900	35510		4
76~Lebanese8AS15	37	3	4	33900	35510		4
59~1056	37	3	4	33820	35570		0
59~1153	37	3	4	33820	35570		0
59~1247	37	3	4	33820	35570		0
59~1271	37	3	4	33820	35570		0
59~252	37	3	4	33820	35570		0
59~555	37	3	4	33820	35570		0
59~799	37	3	4	33820	35570		0
59~927	37	3	4	33820	35570		0
59~971	37	3	4	33820	35570		0
59~981	37	3	4	33820	35570		0
60~R01C01	37	3	4	33820	35570		0
60~R01C02	37	3	4	33820	35570		0
60~R02C02	37	3	4	33820	35570		0
60~R03C01	37	3	4	33820	35570		0
60~R03C02	37	3	4	33820	35570		0
60~R04C01	37	3	4	33820	35570		0
60~R04C02	37	3	4	33820	35570		0
60~R05C01	37	3	4	33820	35570		0
60~R05C02	37	3	4	33820	35570		0
60~R06C01	37	3	4	33820	35570		0
107~R01C02	37	3	4	33820	35570		0
107~R03C01	37	3	4	33820	35570		0
107~R03C02	37	3	4	33820	35570		0
107~R04C02	37	3	4	33820	35570		0
107~R05C01	37	3	4	33820	35570		0
107~R05C02	37	3	4	33820	35570		0
107~R06C02	37	3	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9236445147_R04C01	37	3	4	33820	35570		0
222~R01C01	37	3	4	33820	35570		0
222~R01C02	37	3	4	33820	35570		0
50~Lebanese10AQ127	37	3	4	33900	35510		4
50~Lebanese11AS14	37	3	4	33900	35510		4
50~Lebanese20AR21	37	3	4	33900	35510		4
50~Lebanese24AR27	37	3	4	33900	35510		4
50~Lebanese2AQ121	37	3	4	33900	35510		4
50~Lebanese2AQ127	37	3	4	33900	35510		4
50~Lebanese30AR21	37	3	4	33900	35510		4
50~Lebanese6AS15	37	3	4	33900	35510		4
50~Lebanese7AQ150	37	3	4	33900	35510		4
50~Lebanese7AR20	37	3	4	33900	35510		4
50~Lebanese7AR23	37	3	4	33900	35510		4
139~R01C02	37	3	4	33820	35570		0
139~R04C02	37	3	4	33820	35570		0
139~R05C02	37	3	4	33820	35570		0
139~R06C01	37	3	4	33820	35570		0
139~R06C02	37	3	4	33820	35570		0
61~R01C01	37	3	4	33820	35570		0
61~R01C02	37	3	4	33820	35570		0
61~R02C01	37	3	4	33820	35570		0
61~R02C02	37	3	4	33820	35570		0
61~R03C01	37	3	4	33820	35570		0
61~R03C02	37	3	4	33820	35570		0
61~R04C01	37	3	4	33820	35570		0
61~R04C02	37	3	4	33820	35570		0
61~R05C01	37	3	4	33820	35570		0
61~R05C02	37	3	4	33820	35570		0
140~R01C01	37	3	4	33820	35570		0
140~R02C01	37	3	4	33820	35570		0
140~R02C02	37	3	4	33820	35570		0
140~R03C01	37	3	4	33820	35570		0
140~R03C02	37	3	4	33820	35570		0
13~10AT105	37	3	4	33820	35570		0
13~10AT108	37	3	4	33820	35570		0
13~10AT110	37	3	4	33820	35570		0
13~10AT112	37	3	4	33820	35570		0
13~11AT108	37	3	4	33820	35570		0
13~12AT109	37	3	4	33820	35570		0
13~12AT114	37	3	4	33820	35570		0
13~13AT106	37	3	4	33820	35570		0
13~13AT114	37	3	4	33820	35570		0
13~15AT106	37	3	4	33820	35570		0
13~15AT107	37	3	4	33820	35570		0
13~15AT110	37	3	4	33820	35570		0
13~15AT112	37	3	4	33820	35570		0
13~1AT110	37	3	4	33820	35570		0
13~2AT112	37	3	4	33820	35570		0
13~3AT109	37	3	4	33820	35570		0
13~3AT115	37	3	4	33820	35570		0
13~4AT110	37	3	4	33820	35570		0
13~4AT114	37	3	4	33820	35570		0
13~5AT114	37	3	4	33820	35570		0
14~11AT111	37	3	4	33820	35570		0
14~11AT115	37	3	4	33820	35570		0
14~12AT108	37	3	4	33820	35570		0
14~12AT110	37	3	4	33820	35570		0
14~12AT113	37	3	4	33820	35570		0
14~13AT105	37	3	4	33820	35570		0
14~13AT111	37	3	4	33820	35570		0
14~13AT112	37	3	4	33820	35570		0
14~13AT115	37	3	4	33820	35570		0
14~14AT105	37	3	4	33820	35570		0
14~14AT110	37	3	4	33820	35570		0
14~15AT109	37	3	4	33820	35570		0
14~16AT107	37	3	4	33820	35570		0
14~16AT110	37	3	4	33820	35570		0
14~16AT113	37	3	4	33820	35570		0
14~2AT106	37	3	4	33820	35570		0
14~2AT113	37	3	4	33820	35570		0
14~2AT114	37	3	4	33820	35570		0
14~3AT106	37	3	4	33820	35570		0
14~3AT108	37	3	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236442092_R02C01	37	3	4	33820	35570		0
185~R02C01	37	3	4	33820	35570		0
185~R02C02	37	3	4	33820	35570		0
185~R04C01	37	3	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236445201_R04C01	37	3	4	33820	35570		0
186~R03C02	37	3	4	33820	35570		0
186~R05C02	37	3	4	33820	35570		0
186~R06C02	37	3	4	33820	35570		0
187~R03C01	37	3	4	33820	35570		0
187~R05C01	37	3	4	33820	35570		0
187~R06C01	37	3	4	33820	35570		0
159~R04C02	37	3	4	33820	35570		0
159~R05C01	37	3	4	33820	35570		0
159~R06C01	37	3	4	33820	35570		0
159~R06C02	37	3	4	33820	35570		0
141~R01C02	37	3	4	33820	35570		0
141~R02C02	37	3	4	33820	35570		0
141~R03C02	37	3	4	33820	35570		0
141~R06C01	37	3	4	33820	35570		0
141~R06C02	37	3	4	33820	35570		0
Lezgin_GRC10047437	55	0	0	42120	48180		0
Lezgin_GRC10047438	55	0	0	42120	48180		0
Lezgin_GRC10047462	55	0	0	42120	48180		0
42~LibyaJew1405	38	3	4	32880	13190		4
42~LibyaJew1439	38	3	4	32880	13190		4
42~LibyaJew1465	38	3	4	32880	13190		4
42~LibyaJew1579	38	3	4	32880	13190		4
42~LibyaJew1605	38	3	4	32880	13190		4
42~LibyaJew1611	38	3	4	32880	13190		4
42~LibyanJew1104	38	3	4	32920	13180		0
42~LibyanJew1263	38	3	4	32920	13180		0
42~LibyanJew1438	38	3	4	32920	13180		0
42~LibyanJew1462	38	3	4	32920	13180		0
42~LibyanJew1601	38	3	4	32920	13180		0
28~LIB11	38	4	5	32880	13190		4
28~LIB12	38	4	5	32880	13190		4
28~LIB13	38	4	5	32880	13190		4
28~LIB173	38	4	5	32880	13190		4
28~LIB18	38	4	5	32880	13190		4
28~LIB19	38	4	5	32880	13190		4
28~LIB23	38	4	5	32880	13190		4
28~LIB27	38	4	5	32880	13190		4
28~LIB3	38	4	5	32880	13190		4
28~LIB30	38	4	5	32880	13190		4
28~LIB5	38	4	5	32880	13190		4
28~LIB50	38	4	5	32880	13190		4
28~LIB51	38	4	5	32880	13190		4
28~LIB7	38	4	5	32880	13190		4
28~LIB8	38	4	5	32880	13190		4
28~LIB9	38	4	5	32880	13190		4
93~GRC12118098	28	3	4	33530	-7580		4
93~GRC12118103	28	3	4	33530	-7580		4
93~GRC12118104	28	3	4	33530	-7580		4
225~Jew01	28	3	4	33530	-7580		4
225~Jew02	28	3	4	33530	-7580		4
93~MoroccanJew4683	28	3	4	34020	-6840		0
93~MoroccanJew4789	28	3	4	34020	-6840		0
93~MoroccanJew5126	28	3	4	34020	-6840		0
93~MoroccanJew5168	28	3	4	34020	-6840		0
Moroccan_Jew_Morocco_South_Jew	28	3	4	33530	-7580		4
226~Jew1	28	3	4	33530	-7580		4
226~Jew2	28	3	4	33530	-7580		4
227~Jew1	28	3	4	33530	-7580		4
227~Jew2	28	3	4	33530	-7580		4
Moroccan_Jew_Tiznit_Jew	28	3	4	33530	-7580		4
92~MCA14	28	4	5	33530	-7580		4
92~MCA16	28	4	5	33530	-7580		4
92~MCA19	28	4	5	33530	-7580		4
92~MCA37	28	4	5	33530	-7580		4
92~MCA39	28	4	5	33530	-7580		4
92~MCA7	28	4	5	33530	-7580		4
92~MCA8	28	4	5	33530	-7580		4
92~MCA9	28	4	5	33530	-7580		4
22~MCH11	28	4	5	33530	-7580		4
22~MCH12	28	4	5	33530	-7580		4
22~MCH13	28	4	5	33530	-7580		4
22~MCH16	28	4	5	33530	-7580		4
22~MCH18	28	4	5	33530	-7580		4
22~MCH7	28	4	5	33530	-7580		4
22~MCH8	28	4	5	33530	-7580		4
22~MCH9	28	4	5	33530	-7580		4
22~MNA1	28	4	5	33530	-7580		4
22~MNA3	28	4	5	33530	-7580		4
22~MNA4	28	4	5	33530	-7580		4
22~MNA6	28	4	5	33530	-7580		4
22~MNA8	28	4	5	33530	-7580		4
22~MNA9	28	4	5	33530	-7580		4
22~MOJ2	28	4	5	33530	-7580		4
22~MOJ3	28	4	5	33530	-7580		4
22~MOJ6	28	4	5	33530	-7580		4
22~MOJ8	28	4	5	33530	-7580		4
94~ERR12	28	4	5	33530	-7580		4
94~ERR18	28	4	5	33530	-7580		4
94~MOU12	28	4	5	33530	-7580		4
94~MOU15	28	4	5	33530	-7580		4
94~MOU18	28	4	5	33530	-7580		4
94~MOU4	28	4	5	33530	-7580		4
94~MOU5	28	4	5	33530	-7580		4
94~MOU6	28	4	5	33530	-7580		4
15~HGDP01253	12	4	5	32000	3000		6
15~HGDP01254	12	4	5	32000	3000		6
15~HGDP01256	12	4	5	32000	3000		6
15~HGDP01257	12	4	5	32000	3000		6
15~HGDP01258	12	4	5	32000	3000		6
15~HGDP01259	12	4	5	32000	3000		6
15~HGDP01262	12	4	5	32000	3000		6
15~HGDP01263	12	4	5	32000	3000		6
15~HGDP01264	12	4	5	32000	3000		6
15~HGDP01265	12	4	5	32000	3000		6
15~HGDP01266	12	4	5	32000	3000		2
15~HGDP01268	12	4	5	32000	3000		6
15~HGDP01272	12	4	5	32000	3000		6
15~HGDP01274	12	4	5	32000	3000		6
15~HGDP01275	12	4	5	32000	3000		6
15~HGDP01276	12	4	5	32000	3000		6
15~HGDP01277	12	4	5	32000	3000		6
15~HGDP01278	12	4	5	32000	3000		6
15~HGDP01279	12	4	5	32000	3000		6
15~HGDP01280	12	4	5	32000	3000		6
228~NorthOssetia12	55	0	0	43020	44650		0
228~NorthOssetia17	55	0	0	43020	44650		0
119~OCE-058	55	0	0	43120	43550		3
119~OCE-155	55	0	0	43120	43550		3
119~OCE-160	55	0	0	43120	43550		3
119~OCE-161	55	0	0	43120	43550		3
119~OCE-195	55	0	0	43120	43550		3
119~OCE-224	55	0	0	43120	43550		3
229~Sahour1	57	3	4	32000	35000		6
229~Sahour2	57	3	4	32000	35000		6
77~HGDP00675	57	3	4	32000	35000		6
77~HGDP00676	57	3	4	32000	35000		6
77~HGDP00677	57	3	4	32000	35000		6
77~HGDP00679	57	3	4	32000	35000		6
77~HGDP00683	57	3	4	32000	35000		6
77~HGDP00684	57	3	4	32000	35000		6
77~HGDP00688	57	3	4	32000	35000		6
77~HGDP00689	57	3	4	32000	35000		6
77~HGDP00690	57	3	4	32000	35000		6
Pamiri_Ishkashim_tdj255_ishkashim	51	5	7	36720	71600		0
Pamiri_Rushan_tdj508_rushan	51	5	7	37900	72170		0
Pamiri_Rushan_tdj868_rushan	51	5	7	37900	72170		0
Pamiri_Shugnan_tdj126_shugnan	51	5	7	37620	71450		0
Pamiri_Shugnan_tdj979_shugnan	51	5	7	37620	71450		0
9~SAH10	28	4	5	27300	-8900		0
9~SAH12	28	4	5	27300	-8900		0
9~SAH13	28	4	5	27300	-8900		0
9~SAH14	28	4	5	27300	-8900		0
9~SAH18	28	4	5	27300	-8900		0
9~SAH2	28	4	5	27300	-8900		0
9~SAH21	28	4	5	27300	-8900		0
9~SAH22	28	4	5	27300	-8900		0
9~SAH24	28	4	5	27300	-8900		0
9~SAH27	28	4	5	27300	-8900		0
9~SAH31	28	4	5	27300	-8900		0
9~SAH34	28	4	5	27300	-8900		0
9~SAH40	28	4	5	27300	-8900		0
9~SAH41	28	4	5	27300	-8900		0
9~SAH44	28	4	5	27300	-8900		0
9~SAH48	28	4	5	27300	-8900		0
9~SAH49	28	4	5	27300	-8900		0
9~SAH58	28	4	5	27300	-8900		0
9~SAH59	28	4	5	27300	-8900		0
9~SAH6	28	4	5	27300	-8900		0
9~SAH7	28	4	5	27300	-8900		0
9~SAH9	28	4	5	27300	-8900		0
51~GRC10044071	7	2	3	18490	42520		0
51~GRC10044072	7	2	3	18490	42520		0
Saudi_Jizan_Jizan01	7	2	3	18490	42520		0
Saudi_Jizan_Jizan02	7	2	3	18490	42520		0
Saudi_Mecca_Mecca01	7	2	3	18490	42520		0
Saudi_Mecca_Mecca02	7	2	3	18490	42520		0
120~Najd01	7	2	3	18490	42520		0
120~Najd02	7	2	3	18490	42520		0
120~Najd03	7	2	3	18490	42520		0
120~Najd04	7	2	3	18490	42520		0
120~Najd05	7	2	3	18490	42520		0
120~Najd06	7	2	3	18490	42520		0
51~saudi1403	7	2	3	18490	42520		0
51~saudi1413	7	2	3	18490	42520		0
51~saudi1424	7	2	3	18490	42520		0
51~saudi1432	7	2	3	18490	42520		0
51~saudi1434	7	2	3	18490	42520		0
51~SaudiA1	7	2	3	18490	42520		0
51~SaudiA10	7	2	3	18490	42520		0
51~SaudiA4	7	2	3	18490	42520		0
51~SaudiA8	7	2	3	18490	42520		0
235~Aleppo01	11	3	4	35130	36870		0
235~Aleppo02	11	3	4	35130	36870		0
23~Ber10AH252	11	3	4	35130	36870		0
23~Ber12AG184	11	3	4	35130	36870		0
23~Ber12AL16	11	3	4	35130	36870		0
23~Ber13R7	11	3	4	35130	36870		0
23~Ber16AG177	11	3	4	35130	36870		0
23~Ber16AG184	11	3	4	35130	36870		0
23~Ber17AG181	11	3	4	35130	36870		0
23~Ber17AG57	11	3	4	35130	36870		0
23~Ber1AH252	11	3	4	35130	36870		0
23~Ber1AM54	11	3	4	35130	36870		0
23~Ber3AG163	11	3	4	35130	36870		0
23~Ber4AG112	11	3	4	35130	36870		0
23~Ber5AL10	11	3	4	35130	36870		0
23~Ber5AL16	11	3	4	35130	36870		0
23~Ber5R35	11	3	4	35130	36870		0
23~Ber6AG118	11	3	4	35130	36870		0
23~Ber7R59	11	3	4	35130	36870		0
23~Ber9AG181	11	3	4	35130	36870		0
Syrian_Hama_Hama01	11	3	4	35130	36870		0
Syrian_Hama_Hama02	11	3	4	35130	36870		0
Syrian_Homs_Homs01	11	3	4	35130	36870		0
Syrian_Homs_Homs02	11	3	4	35130	36870		0
192~SyriaJewK6	11	3	4	35130	36870		0
192~SyriaJewSY06	11	3	4	35130	36870		0
34~DAG-090	55	0	0	41960	47820		3
34~DAG-122	55	0	0	41960	47820		3
34~DAG-123	55	0	0	41960	47820		3
34~DAG-124	55	0	0	41960	47820		3
34~DAG-127	55	0	0	41960	47820		3
34~DAG-147	55	0	0	41960	47820		3
34~DAG-152	55	0	0	41960	47820		3
34~DAG-160	55	0	0	41960	47820		3
34~DAG-178	55	0	0	41960	47820		3
34~DAG-183	55	0	0	41960	47820		3
34~GS000014363	55	0	0	41960	47820		3
34~GS000014364	55	0	0	41960	47820		3
34~GS000014421	55	0	0	41960	47820		3
144~TJ-0086	51	5	7	39370	68520		3
144~TJ-0091	51	5	7	39370	68520		3
144~TJ-0798	51	5	7	39370	68520		3
144~TJ-1032	51	5	7	39370	68520		3
144~TJ-1041	51	5	7	39370	68520		3
193~TJ-0484	51	5	7	38520	68530		3
193~TJ-0486	51	5	7	38520	68530		3
193~TJ-0688	51	5	7	38520	68530		3
121~TJ-0108	51	5	7	37900	69770		3
121~TJ-0500	51	5	7	37900	69770		3
121~TJ-0517	51	5	7	37900	69770		3
121~TJ-0555	51	5	7	37900	69770		3
121~TJ-0573	51	5	7	37900	69770		3
121~TJ-0574	51	5	7	37900	69770		3
Tajik_Yaghnobi_TJ0197_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1095_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1101_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1110_tadjik_yag	51	5	7	39370	68520		3
Tajik_Yaghnobi_TJ1176_tadjik_yag	51	5	7	39370	68520		3
32~yag12B	51	5	7	39370	68520		3
32~yag14B	51	5	7	39370	68520		3
32~yag15B	51	5	7	39370	68520		3
32~yag16B	51	5	7	39370	68520		3
32~yag20B	51	5	7	39370	68520		3
32~yag23B	51	5	7	39370	68520		3
32~yag27	51	5	7	39370	68520		3
32~yag29	51	5	7	39370	68520		3
32~yag3A	51	5	7	39370	68520		3
32~yag42	51	5	7	39370	68520		3
32~yag50	51	5	7	39370	68520		3
32~yag52	51	5	7	39370	68520		3
32~yag53	51	5	7	39370	68520		3
32~yag60	51	5	7	39370	68520		3
32~yag7B	51	5	7	39370	68520		3
39~1	50	4	5	36820	10170		0
39~10	50	4	5	36820	10170		0
39~11	50	4	5	36820	10170		0
39~12	50	4	5	36820	10170		0
39~14	50	4	5	36820	10170		0
39~15	50	4	5	36820	10170		0
39~2	50	4	5	36820	10170		0
39~3	50	4	5	36820	10170		0
39~4	50	4	5	36820	10170		0
39~5	50	4	5	36820	10170		0
39~6	50	4	5	36820	10170		0
39~8	50	4	5	36820	10170		0
39~9	50	4	5	36820	10170		0
62~1	50	4	5	36820	10170		0
62~10	50	4	5	36820	10170		0
62~11	50	4	5	36820	10170		0
62~2	50	4	5	36820	10170		0
62~4	50	4	5	36820	10170		0
62~5	50	4	5	36820	10170		0
62~6	50	4	5	36820	10170		0
62~7	50	4	5	36820	10170		0
62~8	50	4	5	36820	10170		0
62~9	50	4	5	36820	10170		0
35~1	50	4	5	36820	10170		0
35~10	50	4	5	36820	10170		0
35~11	50	4	5	36820	10170		0
35~12	50	4	5	36820	10170		0
35~13	50	4	5	36820	10170		0
35~14	50	4	5	36820	10170		0
35~15	50	4	5	36820	10170		0
35~3	50	4	5	36820	10170		0
35~4	50	4	5	36820	10170		0
35~5	50	4	5	36820	10170		0
35~6	50	4	5	36820	10170		0
35~7	50	4	5	36820	10170		0
35~8	50	4	5	36820	10170		0
35~9	50	4	5	36820	10170		0
Tunisian_Berber_Zraoua_ZRA2	50	4	5	36820	10170		0
24~1	50	4	5	36820	10170		0
24~10	50	4	5	36820	10170		0
24~12	50	4	5	36820	10170		0
24~13	50	4	5	36820	10170		0
24~14	50	4	5	36820	10170		0
24~15	50	4	5	36820	10170		0
24~16	50	4	5	36820	10170		0
24~17	50	4	5	36820	10170		0
24~19	50	4	5	36820	10170		0
24~2	50	4	5	36820	10170		0
24~20	50	4	5	36820	10170		0
24~21	50	4	5	36820	10170		0
24~22	50	4	5	36820	10170		0
24~23	50	4	5	36820	10170		0
24~24	50	4	5	36820	10170		0
24~25	50	4	5	36820	10170		0
24~27	50	4	5	36820	10170		0
24~28	50	4	5	36820	10170		0
63~TunisiaJew1118	50	3	4	36820	10170		0
63~TunisiaJew5200	50	3	4	36820	10170		0
Tunisian_Jew_Tunisian_Jew008	50	3	4	36820	10170		0
63~TunisianJew1170	50	3	4	36800	10180		0
63~TunisianJew1421	50	3	4	36800	10180		0
63~TunisianJew1507	50	3	4	36800	10180		0
63~TunisianJew1511	50	3	4	36800	10180		0
63~TunisianJew1531	50	3	4	36800	10180		0
63~TunisianJew1544	50	3	4	36800	10180		0
63~TunisianJew1763	50	3	4	36800	10180		0
164~1	50	4	5	36820	10170		0
164~2	50	4	5	36820	10170		0
164~3	50	4	5	36820	10170		0
164~4	50	4	5	36820	10170		0
194~1	50	4	5	36820	10170		0
194~2	50	4	5	36820	10170		0
194~3	50	4	5	36820	10170		0
96~Tunisian200000	50	4	5	36820	10170		0
96~Tunisian20A5	50	4	5	36820	10170		0
96~Tunisian20B4	50	4	5	36820	10170		0
96~Tunisian20C1	50	4	5	36820	10170		0
96~Tunisian20C4	50	4	5	36820	10170		0
96~Tunisian20D1	50	4	5	36820	10170		0
96~Tunisian20D4	50	4	5	36820	10170		0
96~Tunisian20F4	50	4	5	36820	10170		0
199~Ahiska1	1	1	1	38730	35480		0
199~Ahiska2	1	1	1	38730	35480		0
199~Ahiska3	1	1	1	38730	35480		0
64~Antalya01	1	1	1	38730	35480		0
64~Antalya02	1	1	1	38730	35480		0
64~Antalya03	1	1	1	38730	35480		0
64~Antalya04	1	1	1	38730	35480		0
64~Antalya05	1	1	1	38730	35480		0
64~Antalya06	1	1	1	38730	35480		0
64~Antalya07	1	1	1	38730	35480		0
64~Antalya08	1	1	1	38730	35480		0
64~Antalya09	1	1	1	38730	35480		0
64~Antalya10	1	1	1	38730	35480		0
109~Aydin18112	1	1	1	37850	27830		0
109~Aydin18419	1	1	1	37850	27830		0
109~Aydin18483	1	1	1	37850	27830		0
109~Aydin18596	1	1	1	37850	27830		0
109~Aydin18636	1	1	1	37850	27830		0
109~Aydin18784	1	1	1	37850	27830		0
109~Aydin18873	1	1	1	37850	27830		0
124~Balikesir16653	1	1	1	39390	27530		0
124~Balikesir16675	1	1	1	39390	27530		0
124~Balikesir16790	1	1	1	39390	27530		0
124~Balikesir16887	1	1	1	39390	27530		0
124~Balikesir17006	1	1	1	39390	27530		0
Turkish_Balikesir_TDP_Balikesir01	1	1	1	38730	35480		0
Turkish_Canakkale_Europe_BTK-792.01	1	1	1	38730	35480		0
Turkish_Chitak_CTK-300.01	1	1	1	38730	35480		0
147~CRT-300.01	1	1	1	38730	35480		0
147~CRT-300.02	1	1	1	38730	35480		0
147~CRT-300.03	1	1	1	38730	35480		0
147~CRT-300.04	1	1	1	38730	35480		0
147~CRT-300.05	1	1	1	38730	35480		0
148~BTK-100.01	1	1	1	38730	35480		0
148~BTK-100.02	1	1	1	38730	35480		0
148~BTK-100.05	1	1	1	38730	35480		0
148~BTK-100.06	1	1	1	38730	35480		0
148~BTK-100.07	1	1	1	38730	35480		0
99~Eskicuma1	1	1	1	38730	35480		0
99~Razgrad1	1	1	1	38730	35480		0
99~Razgrad2	1	1	1	38730	35480		0
99~Razgrad3	1	1	1	38730	35480		0
99~Silistre1	1	1	1	38730	35480		0
99~Silistre2	1	1	1	38730	35480		0
99~Sumnu1	1	1	1	38730	35480		0
99~Varna1	1	1	1	38730	35480		0
125~Denizli01	1	1	1	38730	35480		0
125~Denizli02	1	1	1	38730	35480		0
125~Denizli03	1	1	1	38730	35480		0
125~Denizli04	1	1	1	38730	35480		0
125~Denizli05	1	1	1	38730	35480		0
125~Denizli06	1	1	1	38730	35480		0
241~DOT-300.01	1	1	1	38730	35480		0
241~DOT-300.02	1	1	1	38730	35480		0
65~Erzurum01	1	1	1	38730	35480		0
65~Erzurum02	1	1	1	38730	35480		0
65~Erzurum03	1	1	1	38730	35480		0
65~Erzurum04	1	1	1	38730	35480		0
65~Erzurum05	1	1	1	38730	35480		0
65~Erzurum06	1	1	1	38730	35480		0
65~Erzurum07	1	1	1	38730	35480		0
65~Erzurum08	1	1	1	38730	35480		0
65~Erzurum09	1	1	1	38730	35480		0
65~Erzurum10	1	1	1	38730	35480		0
53~Giresun01	1	1	1	38730	35480		0
53~Giresun02	1	1	1	38730	35480		0
53~Giresun03	1	1	1	38730	35480		0
53~Giresun04	1	1	1	38730	35480		0
53~Giresun05	1	1	1	38730	35480		0
53~Giresun06	1	1	1	38730	35480		0
53~Giresun07	1	1	1	38730	35480		0
53~Giresun08	1	1	1	38730	35480		0
53~Giresun09	1	1	1	38730	35480		0
53~Giresun10	1	1	1	38730	35480		0
53~Giresun11	1	1	1	38730	35480		0
16~GRC12118097	1	1	1	38730	35480		0
16~GRC12118122	1	1	1	38730	35480		0
16~GRC12118128	1	1	1	38730	35480		0
16~Istanbul01	1	1	1	38730	35480		0
16~Istanbul1	1	1	1	38730	35480		0
16~Istanbul2	1	1	1	38730	35480		0
16~Istanbul3	1	1	1	38730	35480		0
16~Istanbul4	1	1	1	38730	35480		0
16~Istanbul5	1	1	1	38730	35480		0
16~Istanbul6	1	1	1	38730	35480		0
244~Istanbul1	1	1	1	38730	35480		0
244~Istanbul2	1	1	1	38730	35480		0
16~Sabbatean1	1	1	1	38730	35480		0
16~Sabbatean2	1	1	1	38730	35480		0
16~SephardiJewTurkey4950	1	1	1	41020	28950		0
16~SephardiJewTurkey4953	1	1	1	41020	28950		0
16~SephardiJewTurkey4955	1	1	1	41020	28950		0
16~SephardiJewTurkey5033	1	1	1	41020	28950		0
16~SephardiJewTurkey5075	1	1	1	41020	28950		0
16~SephardiJewTurkey5832	1	1	1	41020	28950		0
16~SephardiJewTurkey5877	1	1	1	41020	28950		0
16~SephardiJewTurkey6077	1	1	1	41020	28950		0
Turkish_Jew_Tekirdag_Silivri	1	1	1	38730	35480		0
Turkish_Jew_Tekirdag_Silivri_Istanbul	1	1	1	38730	35480		0
66~Kayseri23271	1	1	1	38730	35480		0
66~Kayseri23549	1	1	1	38730	35480		0
66~Kayseri23892	1	1	1	38730	35480		0
66~Kayseri23967	1	1	1	38730	35480		0
66~Kayseri24032	1	1	1	38730	35480		0
66~Kayseri24075	1	1	1	38730	35480		0
66~Kayseri24266	1	1	1	38730	35480		0
66~Kayseri24276	1	1	1	38730	35480		0
66~Kayseri24392	1	1	1	38730	35480		0
66~Kayseri24402	1	1	1	38730	35480		0
167~Kayseri01	1	1	1	38730	35480		0
167~Kayseri02	1	1	1	38730	35480		0
167~Kayseri03	1	1	1	38730	35480		0
167~Kayseri04	1	1	1	38730	35480		0
67~Konya01	1	1	1	38730	35480		0
67~Konya02	1	1	1	38730	35480		0
67~Konya03	1	1	1	38730	35480		0
67~Konya04	1	1	1	38730	35480		0
67~Konya05	1	1	1	38730	35480		0
67~Konya06	1	1	1	38730	35480		0
67~Konya07	1	1	1	38730	35480		0
67~Konya08	1	1	1	38730	35480		0
67~Konya09	1	1	1	38730	35480		0
67~Konya10	1	1	1	38730	35480		0
Turkish_Lesbos_NAT-300.01	1	1	1	38730	35480		0
200~Nevsehir01	1	1	1	38730	35480		0
200~Nevsehir02	1	1	1	38730	35480		0
200~Nevsehir03	1	1	1	38730	35480		0
246~BTK-807.01	1	1	1	38730	35480		0
246~BTK-807.02	1	1	1	38730	35480		0
247~BTK-100.03	1	1	1	38730	35480		0
247~BTK-300.01	1	1	1	38730	35480		0
79~Gumulcine1	1	1	1	38730	35480		0
79~Gumulcine2	1	1	1	38730	35480		0
79~Gumulcine3	1	1	1	38730	35480		0
79~Kilkis1	1	1	1	38730	35480		0
79~Kircaali1	1	1	1	38730	35480		0
79~Kircaali2	1	1	1	38730	35480		0
79~Kircaali3	1	1	1	38730	35480		0
79~Kircaali4	1	1	1	38730	35480		0
79~Selanik1	1	1	1	38730	35480		0
149~Sivas01	1	1	1	38730	35480		0
149~Sivas02	1	1	1	38730	35480		0
149~Sivas03	1	1	1	38730	35480		0
149~Sivas04	1	1	1	38730	35480		0
149~Sivas05	1	1	1	38730	35480		0
201~BTK-300.02	1	1	1	38730	35480		0
201~BTK-300.03	1	1	1	38730	35480		0
201~BTK-300.05	1	1	1	38730	35480		0
26~Trabzon01	1	1	1	41000	39730		0
26~Trabzon02	1	1	1	41000	39730		0
26~Trabzon03	1	1	1	41000	39730		0
26~Trabzon04	1	1	1	41000	39730		0
26~Trabzon05	1	1	1	41000	39730		0
26~Trabzon06	1	1	1	41000	39730		0
26~Trabzon07	1	1	1	41000	39730		0
26~Trabzon08	1	1	1	41000	39730		0
26~Trabzon09	1	1	1	41000	39730		0
26~Trabzon10	1	1	1	41000	39730		0
26~Trabzon11	1	1	1	41000	39730		0
26~Trabzon12	1	1	1	41000	39730		0
26~Trabzon13	1	1	1	41000	39730		0
26~Trabzon14	1	1	1	41000	39730		0
26~Trabzon15	1	1	1	41000	39730		0
26~Trabzon16	1	1	1	41000	39730		0
26~Trabzon17	1	1	1	41000	39730		0
68~Trabzon21173	1	1	1	41000	39730		0
68~Trabzon21174	1	1	1	41000	39730		0
68~Trabzon21177	1	1	1	41000	39730		0
68~Trabzon21515	1	1	1	41000	39730		0
68~Trabzon21534	1	1	1	41000	39730		0
68~Trabzon21544	1	1	1	41000	39730		0
68~Trabzon21557	1	1	1	41000	39730		0
68~Trabzon21575	1	1	1	41000	39730		0
68~Trabzon21645	1	1	1	41000	39730		0
Turkish_West_Macedonia_BTK-300.04	1	1	1	38730	35480		0
126~Y070	8	2	3	13980	45570		7
126~Y086	8	2	3	13980	45570		7
126~Y089	8	2	3	13980	45570		7
126~Y092	8	2	3	13980	45570		7
126~Y097	8	2	3	13980	45570		7
126~Y100	8	2	3	13980	45570		7
168~Y217	8	2	3	16780	45520		7
168~Y221	8	2	3	16780	45520		7
168~Y223	8	2	3	16780	45520		7
168~Y225	8	2	3	16780	45520		7
36~Y504	8	2	3	15670	43950		7
36~Y506	8	2	3	15670	43950		7
36~Y517	8	2	3	15670	43950		7
36~Y518	8	2	3	15670	43950		7
36~Y519	8	2	3	15670	43950		7
36~Y522	8	2	3	15670	43950		7
36~Y524	8	2	3	15670	43950		7
36~Y528	8	2	3	15670	43950		7
36~Y529	8	2	3	15670	43950		7
36~Y536	8	2	3	15670	43950		7
36~Y540	8	2	3	15670	43950		7
36~Y542	8	2	3	15670	43950		7
36~Y544	8	2	3	15670	43950		7
36~Y546	8	2	3	15670	43950		7
80~Y006	8	2	3	14550	44400		7
80~Y018	8	2	3	14550	44400		7
80~Y025	8	2	3	14550	44400		7
80~Y031	8	2	3	14550	44400		7
80~Y036	8	2	3	14550	44400		7
80~Y037	8	2	3	14550	44400		7
80~Y038	8	2	3	14550	44400		7
80~Y382	8	2	3	14550	44400		7
80~Y392	8	2	3	14550	44400		7
100~YemeniteJew4667	8	2	3	15350	44200		0
100~YemeniteJew4684	8	2	3	15350	44200		0
100~YemeniteJew4695	8	2	3	15350	44200		0
100~YemeniteJew4937	8	2	3	15350	44200		0
100~YemeniteJew4938	8	2	3	15350	44200		0
100~YemeniteJew4960	8	2	3	15350	44200		0
100~YemeniteJew5433	8	2	3	15350	44200		0
150~Y219	8	2	3	15420	45350		7
150~Y236	8	2	3	15420	45350		7
150~Y237	8	2	3	15420	45350		7
150~Y239	8	2	3	15420	45350		7
150~Y241	8	2	3	15420	45350		7
81~Y311	8	2	3	16800	51730		7
81~Y312	8	2	3	16800	51730		7
81~Y313	8	2	3	16800	51730		7
81~Y325	8	2	3	16800	51730		7
81~Y326	8	2	3	16800	51730		7
81~Y330	8	2	3	16800	51730		7
81~Y341	8	2	3	16800	51730		7
81~Y345	8	2	3	16800	51730		7
81~Y349	8	2	3	16800	51730		7`;

const ANC_TSV = `Adygea_EBA_Maykop_Late_(n=3)	0	0	58	0	3	44600	40100	8	0	0		x
Adygea_EBA_Maykop_Novosvobodnaya_Klady_(n=4)	0	0	58	0	4	44627	40175	8	0	0		x
Adygea_EBA_Maykop_Novosvobodnaya_Tsarskaya_(n=1)	0	0	58	0		44673	40134	8	0	0		x
Adygea_Eneolithic_Darkveti-Meshoko_Unakozovskaya_(n=4)	0	0	58	0	4	44675	40073	8	0	0		x
Adygea_LBA_Dolmen_Shushuk_(n=4)	0	0	58	0	4	44634	40027	8	0	0		x
Armenia_Achaemenid_(Orontid)_Beniamin_(n=1)	1	1	13	1		40200	44800	8	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Karmir_Blur_(n=1)	1	1	13	1		40227	44875	8	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Keti_(n=1)	1	1	13	1		40273	44834	8	1	1		x
Armenia_Achaemenid-Hellenistic_(Orontid)_Noratus_(n=1)	1	1	13	1		40275	44773	8	1	1		x
Armenia_CA_Areni_(n=4)	0	2	13	0	4	40234	44727	8	0	0		x
Armenia_EBA_Kura-Araxes_Kalavan_(n=2)	0	2	13	0	2	40173	44725	8	0	0		x
Armenia_EBA_Kura-Araxes_Kaps_(n=2)	0	2	13	0	2	40127	44766	8	0	0		x
Armenia_EBA_Kura-Araxes_Karnut_(n=2)	0	2	13	0	2	40125	44827	8	0	0		x
Armenia_EBA_Kura-Araxes_Talin_(n=2)	0	2	13	0	2	40166	44873	8	0	0		x
Armenia_EIA_Lchashen-Metsamor_Beniamin_(n=1)	1	1	13	1		40281	44896	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Bover_(n=1)	1	1	13	1		40325	44811	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Bragdzor_(n=1)	1	1	13	1		40296	44719	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Kapan_(n=1)	1	1	13	1		40211	44675	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karashamb_(n=3)	1	1	13	1	3	40119	44704	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karmir_Blur_(n=2)	1	1	13	1	2	40075	44789	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Karnut_(n=1)	1	1	13	1		40104	44881	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Keti_(n=1)	1	1	13	1		40189	44925	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Norabak_(n=1)	1	1	13	1		40347	44885	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Noratus_(n=8)	1	1	13	1	8	40364	44756	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Pijut_(n=1)	1	1	13	1		40285	44653	8	1	1		x
Armenia_EIA_Lchashen-Metsamor_Sarukhan_(n=3)	1	1	13	1	3	40156	44636	8	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad-Arsacid)_Aghitu_(n=3)	1	1	13	1	3	40053	44715	8	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad)_Beniamin_(n=1)	1	1	13	1		40036	44844	8	1	1		x
Armenia_Hellenistic-Roman_Empire_(Artaxiad)_Sarukhan_(n=2)	1	1	13	1	2	40115	44947	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Bardzryal_(n=6)	1	1	13	1	6	40244	44964	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Beniamin_(n=1)	1	1	13	1		40412	44837	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Bover_(n=1)	1	1	13	1		40376	44676	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian_Karmir_Blur_(n=1)	1	1	13	1		40237	44588	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Bardzryal_(n=1)	1	1	13	1		40076	44624	8	1	1		x
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Bover_(n=1)	1	1	13	1		39988	44763	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_2
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Harjis_(n=6)	1	1	13	1	6	40024	44924	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_3
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Karmir_Blur_(n=1)	1	1	13	1		40163	45012	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_4
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Keti_(n=1)	1	1	13	1		40324	44976	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_5
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Lori_Berd_(n=1)	1	1	13	1		40416	44761	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_6
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Noratus_(n=1)	1	1	13	1		40325	44619	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_7
Armenia_IA_Lchashen-Metsamor/Urartian-Median/Achaemenid_Pijut_(n=6)	1	1	13	1	6	40161	44584	8	1	1		x_iro_armenia_ia_lchashen_metsamor_urartian_m_8
Armenia_Late_Antiquity_Sarukhan_(Arsacid)_(n=1)	2	3	13	2		40019	44675	8	2	2		x
Armenia_LBA_Keti_(n=1)	0	2	13	0		39984	44839	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Beniamin_(n=2)	0	2	13	0	2	40075	44981	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Black_Fortress_(n=4)	0	2	13	0	4	40239	45016	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Dzori_Gekh_(n=1)	0	2	13	0		40381	44925	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lchashen_(n=17)	0	2	13	0	17	40390	44689	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lernakert_(n=5)	0	2	13	0	5	40256	44587	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Lori_Berd_(n=2)	0	2	13	0	2	40089	44610	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Nerkin_Getashen_(n=9)	0	2	13	0	9	39987	44744	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Noratus_(n=10)	0	2	13	0	10	40010	44911	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Sarukhan_(n=2)	0	2	13	0	2	40144	45013	8	0	0		x
Armenia_LBA_Lchashen-Metsamor_Tekhut_(n=1)	0	2	13	0		40311	44990	8	0	0		x
Armenia_LN_Aratashen-Shulaveri-Shomutepe_(n=2)	0	2	13	0	2	40413	44856	8	0	0		x
Armenia_MBA_Trialeti_(n=1)	0	2	13	0		40340	44631	8	0	0		x
Armenia_MLBA_Katnaghhiur_(n=1)	0	2	13	0		40179	44581	8	0	0		x
Armenia_MLBA_Lchashen_(n=2)	0	2	13	0	2	40031	44660	8	0	0		x
Armenia_Roman_Republic-Empire_(Artaxiad)_Beniamin_(n=1)	1	1	13	1		39981	44821	8	1	1		x
Azerbaijan_LN_Mentesh_Tepe_(n=1)	0	2	16	0		40300	47600	8	0	0		x
Azerbaijan_LN_Polutepe_(n=1)	0	2	16	0		40327	47675	8	0	0		x
Bahrain_Early_Medieval_(n=1)	3	4	59	3		26070	50550	9	3	3		x
Canary_Islands_Early_Medieval_Guanche_(n=6)	4	5	60	3	6	28290	-16620	10	3	3		x
Canary_Islands_High-Late_Medieval_Guanche_(n=6)	4	5	60	3	6	28317	-16545	10	3	3		x
Canary_Islands_Late_Antiquity-Early_Medieval_Guanche_(n=1)	5	6	60	2		28363	-16586	10	2	2		x
Canary_Islands_Late_Medieval_Guanche_(n=5)	4	5	60	3	5	28365	-16647	10	3	3		x
Chechnya_MBA_Ginchi_(n=1)	0	0	21	0		43300	45700	8	0	0		x
Dagestan_EBA_Kura-Araxes_Velikent_(n=1)	0	2	10	0		42800	46900	8	0	0		x
Dagestan_MBA_Ginchi_(n=3)	0	0	10	0	3	42827	46975	8	0	0		x
Georgia_Achaemenid_Kamarakhevi_(n=1)	1	7	26	1		42100	43700	8	1	1		x
Georgia_Achaemenid_Samshvilde_(n=1)	1	7	26	1		42127	43775	8	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Bazaleti_(n=1)	1	7	26	1		42173	43734	8	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Grakliani_(n=1)	1	7	26	1		42175	43673	8	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Kamarakhevi_(n=1)	1	7	26	1		42134	43627	8	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Nokalakevi_(n=1)	1	7	26	1		42073	43625	8	1	1		x
Georgia_Achaemenid-Hellenistic_(Pharnavazid)_Skhalta_(n=1)	1	7	26	1		42027	43666	8	1	1		x
Georgia_Achaemenid-Roman_Empire_Nastakisi_(n=1)	1	7	26	1		42025	43727	8	1	1		x
Georgia_Early_Medieval_Khuntsi_(n=3)	2	3	26	2	3	42066	43773	8	2	2		x
Georgia_Early_Medieval_Klde_(n=1)	6	8	26	3		42181	43796	8	3	3		x
Georgia_Early_Medieval_Mtsketijvari_(West_Iranic_Profile)_(n=1)	6	8	26	3		42225	43711	8	3	3		x
Georgia_Early_Medieval_Zhinvali_(n=1)	6	8	26	3		42196	43619	8	3	3		x
Georgia_EBA_Kura-Araxes_Doghlauri_(n=1)	0	2	26	0		42111	43575	8	0	0		x
Georgia_EBA_Kura-Araxes_Dzedzvebi_(n=1)	0	2	26	0		42019	43604	8	0	0		x
Georgia_EBA_Kura-Araxes_Kiketi_(n=1)	0	2	26	0		41975	43689	8	0	0		x
Georgia_EBA_Kura-Araxes_Taribana_(n=3)	0	2	26	0	3	42004	43781	8	0	0		x
Georgia_EIA_Bazaleti_(n=1)	1	7	26	1		42089	43825	8	1	1		x
Georgia_EIA_Kistauri_(n=1)	1	7	26	1		42247	43785	8	1	1		x
Georgia_EIA_Telavi_(n=1)	1	7	26	1		42264	43656	8	1	1		x
Georgia_EIA_Treli_(n=5)	1	7	26	1	5	42185	43553	8	1	1		x
Georgia_EIA-Achaemenid_Kamarakhevi_(n=2)	1	7	26	1	2	42056	43536	8	1	1		x
Georgia_Hellenistic_(Artaxiad-Pharnavazid)-Roman_Empire_Natakhtari_(n=1)	1	7	26	1		41953	43615	8	1	1		x
Georgia_Hellenistic_(Pharnavazid-Artaxiad)_Samtavro_(n=1)	1	7	26	1		41936	43744	8	1	1		x
Georgia_Hellenistic_(Pharnavazid-Artaxiad)_Zhinvali_(n=1)	1	7	26	1		42015	43847	8	1	1		x
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Erkneti_(n=1)	1	7	26	1		42144	43864	8	1	1		x
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Natakhtari_(n=1)	1	7	26	1		42312	43737	8	1	1		x_iro_georgia_hellenistic_pharnavazid_roman_e_2
Georgia_Hellenistic_(Pharnavazid)-Roman_Empire_Samtavro_(n=1)	1	7	26	1		42276	43576	8	1	1		x_iro_georgia_hellenistic_pharnavazid_roman_e_3
Georgia_High_Medieval_Bodbe_(n=1)	6	8	26	3		42137	43488	8	3	3		x
Georgia_IAII_Nabagrebi_(n=2)	1	7	26	1	2	41976	43524	8	1	1		x
Georgia_IAII_Treligorebiis_(n=1)	1	7	26	1		41888	43663	8	1	1		x
Georgia_IAII-Achaemenid_Kamarakhevi_(n=1)	1	7	26	1		41924	43824	8	1	1		x
Georgia_IAII-Achaemenid_Skhalta_(n=1)	1	7	26	1		42063	43912	8	1	1		x
Georgia_IAII-Achaemenid_Varsimaantkari_(n=1)	1	7	26	1		42224	43876	8	1	1		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Aragvispiri_(n=2)	2	3	26	2	2	42316	43661	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Bulachauri_(n=1)	2	3	26	2		42225	43519	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Khimshiaant_(n=2)	2	3	26	2	2	42061	43484	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Nedzikhi_(n=7)	2	3	26	2	7	41919	43575	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Rustavi_(n=1)	2	3	26	2		41884	43739	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Samtavro_(n=1)	2	3	26	2		41975	43881	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Tserovani_(n=1)	2	3	26	2		42139	43916	8	2	2		x
Georgia_Late_Antiquity_(Arsacid-Chosroid)_Zhinvali_(n=2)	2	3	26	2	2	42281	43825	8	2	2		x
Georgia_Late_Antiquity_(Chosroid)_Fiqris_Gora_(n=1)	2	3	26	2		42290	43589	8	2	2		x
Georgia_Late_Antiquity_(Chosroid)_Zhinvali_(n=2)	2	3	26	2	2	42156	43487	8	2	2		x
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Fiqris_Gora_(n=1)	2	3	26	2		41989	43510	8	2	2		x
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Lafanaantkari_(n=1)	2	3	26	2		41887	43644	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_2
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Manavi_(n=1)	2	3	26	2		41910	43811	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_3
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Mukhatgverdi_(n=1)	2	3	26	2		42044	43913	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_4
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Nedzikhi_(n=1)	2	3	26	2		42211	43890	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_5
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Samshvilde_(n=5)	2	3	26	2	5	42313	43756	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_6
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Samtavro_(n=4)	2	3	26	2	4	42240	43531	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_7
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Tserovani_(n=1)	2	3	26	2		42079	43481	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_8
Georgia_Late_Antiquity_(Chosroid)-Early_Medieval_Zhinvali_(n=2)	2	3	26	2	2	41931	43560	8	2	2		x_mig_georgia_late_antiquity_chosroid_early_m_9
Georgia_Late_Antiquity_(Pharnavazid-Arsacid)_Samtavro_(n=1)	2	3	26	2		41881	43721	8	2	2		x
Georgia_Late_Antiquity_(Pharnavazid-Chosroid)_Khimshiaant_(n=1)	2	3	26	2		41960	43869	8	2	2		x_mig_georgia_late_antiquity_pharnavazid_chosroid_
Georgia_Late_Antiquity_(Pharnavazid-Chosroid)_Zhinvali_(n=1)	2	3	26	2		42121	43919	8	2	2		x_mig_georgia_late_antiquity_pharnavazid_chos_2
Georgia_Late_Antiquity_Tchiatura_(n=3)	2	3	26	2	3	42269	43840	8	2	2		x
Georgia_Late_Antiquity-Early_Medieval_Khuntsi_(n=1)	2	3	26	2		42319	43679	8	2	2		x
Georgia_LBA_Kamarakhevi_(n=1)	0	2	26	0		42174	43493	8	0	0		x
Georgia_LBA_Nazarlebi_(n=1)	0	2	26	0		42006	43501	8	0	0		x
Georgia_LBA_Saphar-Kharaba_(n=2)	0	2	26	0	2	41893	43626	8	0	0		x
Georgia_LBA_Tserovani_(n=1)	0	2	26	0		41901	43794	8	0	0		x
Georgia_LN_Shulaveri-Shomutepe_(n=3)	0	2	26	0	3	42026	43907	8	0	0		x
Georgia_MBA_Alaverdi_(n=1)	0	2	26	0		42194	43899	8	0	0		x
Georgia_MBA_Sagvarjile_(n=1)	0	2	26	0		42307	43774	8	0	0		x
Georgia_MBA_Trialeti_Atskuri_(n=5)	0	2	26	0	5	42299	43606	8	0	0		x
Georgia_MBA_Tsaghvli_(n=2)	0	2	26	0	2	42098	43480	8	0	0		x
Georgia_MLBA_Rustavi_(n=1)	0	2	26	0		41943	43546	8	0	0		x
Georgia_Roman_Empire_Nastakisi_(n=1)	1	7	26	1		41880	43702	8	1	1		x
Ingushetia_Late_Antiquity_Alan_Ekazhevo_(n=1)	2	9	29	2		43200	44800	8	2	2		x
Ingushetia_MBA_Arkhon-Kudakhurt_(n=1)	0	0	29	0		43227	44875	8	0	0		x
Iran_Achaemenid-Seleucid_Marsin-Chal_(n=3)	7	10	27	1	3	33500	51800	11	1	1		x
Iran_CA_Gol-Afshan_Tepe_Bakun_(n=1)	8	11	27	0		33527	51875	11	0	0		x
Iran_CA_Hajji_Firuz_(n=4)	8	11	27	0	4	33573	51834	4	0	0		x
Iran_CA_Tepe_Hissar_(n=2)	8	11	27	0	2	33575	51773	11	0	0		x
Iran_EBA_Ghal-e_Ben_(n=2)	8	11	27	0	2	33534	51727	11	0	0		x
Iran_EBA_Hajji_Firuz_(n=1)	8	11	27	0		33473	51725	4	0			x
Iran_IA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=4)	7	10	27	1	4	33427	51766	11	1	1		x
Iran_IA_Dinkha_Tepe_(Mesopotamian_BA_Profile)_(n=1)	7	12	27	1		33425	51827	11	1	1		x
Iran_IA_Dinkha_Tepe_(Mesopotamian/Armenian_Highland_Profile)_(n=1)	7	12	27	1		33466	51873	11	1	1		x
Iran_IA_Hajji_Firuz_(Iranian_Plateau_Profile)_(n=1)	7	10	27	1		33581	51896	4	1	1		x
Iran_IA_Hasanlu_(Irano-Mesopotamian_Profile)_(n=6)	7	12	27	1	6	33625	51811	11	1	1		x
Iran_IA_Hasanlu_(Mesopotamian/Armenian_Highland_Profile)_(n=4)	7	12	27	1	4	33596	51719	11	1	1		x
Iran_LBA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=2)	8	11	27	0	2	33511	51675	11	0	0		x
Iran_LBA_Hasanlu_(Iranian_Plateau_Profile)_(n=1)	8	11	27	0		33419	51704	11	0	0		x
Iran_LBA_Hasanlu_(Mesopotamian/Armenian_Highland_Profile)_(n=1)	8	13	27	0		33375	51789	11	0	0		x
Iran_LN_Seh_Gabi_(n=1)	8	11	27	0		33404	51881	4	0	0		x
Iran_MBA_Dinkha_Tepe_(Iranian_Plateau_Profile)_(n=1)	8	11	27	0		33489	51925	11	0	0		x
Iran_MBA_Dinkha_Tepe_(Mesopotamian_BA_Profile)_(n=4)	8	13	27	0	4	33647	51885	11	0	0		x
Iran_MBA_Hasanlu_(Irano-Mesopotamian_Profile)_(n=1)	8	13	27	0		33664	51756	11	0	0		x
Iran_MBA_Tepe_Hissar_(n=1)	8	11	27	0		33585	51653	11	0	0		x
Iran_Medieval_Ganj_Dareh_(n=1)	9	14	27	3		33456	51636	4	3	3		x
Iraq_Achaemenid_Bakr_Awa_(Mesopotamian_Profile)_(n=1)	7	12	30	1		33300	44400	9	1	1		x
Iraq_Achaemenid_Bakr_Awa_(Zagrosian_Profile)_(n=1)	7	12	30	1		33327	44475	9	1	1		x
Iraq_EBA-MBA_Bakr_Awa_(n=2)	8	13	30	0	2	33373	44434	9	0	0		x
Iraq_LBA_Middle_Assyrian_Nemrik_9_(n=1)	8	13	30	0		33375	44373	9	0	0		x
Iraq_MBA_Old_Babylonian_Bakr_Awa_(Levantine_Profile)_(n=1)	8	13	30	0		33334	44327	9	0			x
Israel_IA_Abel_Beth_Maacah_(n=1)	10	15	57	1		32100	35100	12	1	1		x
Israel_IA_Megiddo_(n=1)	10	15	57	1		32127	35175	12	1	1		x
Israel_IAI_Philistine_Ashkelon_(Anatolian_BA_Profile)_(n=1)	10	15	57	1		32173	35134	12	1	1		x_iro_israel_iai_philistine_ashkelon_anatolian_ba_
Israel_IAI_Philistine_Ashkelon_(Levantine_Profile)_(n=1)	10	15	57	1		32175	35073	12	1	1		x
Israel_IAI_Philistine_Ashkelon_(Mixed_East_Med/Near_East_Profile)_(n=1)	10	15	57	1		32134	35027	12	1	1		x
Israel_IAI_Philistine_Ashkelon_(Mycenaean_Profile)_(n=1)	10	15	57	1		32073	35025	13	1			x
Israel_IBA_Megiddo_(n=1)	11	16	57	0		32027	35066	14	0	0		x
Israel_LBA_Ashkelon_(n=3)	11	16	57	0	3	32025	35127	14	0	0		x
Israel_LBA_Hazor_(n=1)	11	16	57	0		32066	35173	14	0	0		x
Israel_LBA_Tel_Shaddud_(n=1)	11	16	57	0		32181	35196	14	0	0		x
Israel_MBA_Hazor_(n=2)	11	16	57	0	2	32225	35111	14	0	0		x
Israel_MBA_Yehud_(n=1)	11	16	57	0		32196	35019	14	0	0		x
Israel_MLBA_Megiddo_(n=6)	11	16	57	0	6	32111	34975	14	0	0		x
Italy_Sardinia_CA_(North_African_Profile)_(n=1)	12	17	31	0		40127	9175	15	0	0		x
Jordan_EBA_'Ain_Ghazal_(Levant_EBA_South)_(n=3)	11	16	32	0	3	31500	36200	14	0	0		x
Kabardino-Balkaria_EBA_Steppe_Maykop_(n=4)	0	0	17	0	4	43480	43600	8	0	0		x
Kabardino-Balkaria_Eneolithic_Kurganniy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	17	0		43507	43675	8	0	0		x
Kabardino-Balkaria_Eneolithic_Nalchik_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	17	0		43553	43634	8	0	0		x
Kabardino-Balkaria_IA_Sarmatian_Zolka_(n=1)	1	1	17	1		43555	43573	8	1	1		x
Kabardino-Balkaria_MBA_(n=2)	0	0	17	0	2	43514	43527	8	0	0		x
Karachay-Cherkessia_Late_Antiquity-Early_Medieval_Alan_(n=1)	2	9	0	2		43770	41920	8	2	2		x
Krasnodar_EBA_Yamnaya_(n=4)	0	0	61	0	4	45000	39000	8	0	0		x
Krasnodar_High_Medieval_Anapa_(n=1)	6	18	61	3		45027	39075	8	3	3		x
Krasnodar_IA-Hellenistic_Maeotian_Polyana_Topolya_(n=1)	1	1	61	1		45073	39034	8	1	1		x
Krasnodar_MBA_Catacomb_(n=1)	0	0	61	0		45075	38973	8	0	0		x
Krasnodar_MBA_Kubano-Tersk_Late_(n=1)	0	0	61	0		45034	38927	8	0	0		x
Krasnodar_MLBA_Srubnaya_Kravchenko_(n=1)	0	0	61	0		44973	38925	8	0	0		x
Lebanon_Early_Medieval_Chhim_(n=2)	3	19	37	3	2	33900	35800	12	3	3		x
Lebanon_Hellenistic_Beirut_(n=2)	10	20	37	1	2	33927	35875	12	1	1		x
Lebanon_High_Medieval_(Iberian_Profile)_(n=1)	3	19	37	3		33973	35834	12	3			x
Lebanon_High_Medieval_(Intermediate_Profile)_(n=2)	3	19	37	3	2	33975	35773	12	3			x
Lebanon_IAII_Beirut_(n=2)	10	15	37	1	2	33934	35727	12	1	1		x
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine-Rashidun)_Ej-Jaouze_(n=2)	13	21	37	2	2	33873	35725	12	2	2		x
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine)_Ej-Jaouze_(n=2)	13	21	37	2	2	33827	35766	12	2	2		x_mig_lebanon_late_antiquity_early_medieval_b_2
Lebanon_Late_Antiquity-Early_Medieval_(Byzantine)_Qornet_ed-Deir_(n=1)	13	21	37	2		33825	35827	12	2	2		x_mig_lebanon_late_antiquity_early_medieval_b_3
Lebanon_MBA_Sidon_Canaanite_(n=5)	11	16	37	0	5	33866	35873	14	0	0		x
Lebanon_Roman_Republic-Empire_Beirut_(n=2)	10	20	37	1	2	33981	35896	12	1	1		x
North_Ossetia_EBA_Maykop_Early_(n=1)	0	0	40	0		43020	44680	8	0	0		x
Spain_Andalusia_IA_Punic-Roman_Republic_Villaricos_(North_African_Profile)_(n=1)	14	22	62	1		37481	-4404	16	1	1		x_iro_spain_andalusia_ia_punic_roman_republic_2
Spain_Madrid_CA_(North_African_Profile)_(n=1)	12	17	62	0		40496	-3781	17	0	0		x
Stavropol_EBA_Maykop_Late_(n=4)	0	0	63	0	4	45000	42300	8	0	0		x
Stavropol_EBA_Yamnaya_(n=7)	0	0	63	0	7	45027	42375	8	0	0		x
Stavropol_EMBA_Kubano-Tersk_(n=6)	0	0	63	0	6	45073	42334	8	0	0		x
Stavropol_EMBA_Yamnaya/Catacomb_(n=2)	0	0	63	0	2	45075	42273	8	0	0		x
Stavropol_Eneolithic_Khutor_Belyy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		45034	42227	8	0	0		x
Stavropol_Eneolithic_Konstantinovskiy_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44973	42225	8	0	0		x
Stavropol_Eneolithic_Konstantinovskiy_(Late_Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44927	42266	8	0	0		x
Stavropol_Eneolithic_Nevinnomyskiy_(Late_Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		44925	42327	8	0	0		x
Stavropol_Eneolithic_Progress_(Eneolithic_Piedmont_Steppe)_(n=2)	0	0	63	0	2	44966	42373	8	0	0		x
Stavropol_Eneolithic_Sharakhalsun_(n=1)	0	0	63	0		45081	42396	8	0	0		x
Stavropol_Eneolithic_Vonyuchka_(Eneolithic_Piedmont_Steppe)_(n=1)	0	0	63	0		45125	42311	8	0	0		x
Stavropol_Eneolithic_Zolotarevka_(n=2)	0	0	63	0	2	45096	42219	8	0	0		x
Stavropol_IA_Sarmatian_Solnechnodolsk_(n=1)	1	1	63	1		45011	42175	8	1	1		x
Stavropol_MBA_Catacomb_(n=6)	0	0	63	0	6	44919	42204	8	0	0		x
Stavropol_MBA_Kubano-Tersk_Late_(n=2)	0	0	63	0	2	44875	42289	8	0	0		x
Stavropol_MBA_North_Caucasian_Culture_(n=11)	0	0	63	0	11	44904	42381	8	0	0		x
Syria_Early_Medieval_(Umayyad-Abbasid)_Tell_Masaikh_(Syrio-Mesopotamian_Arab_Profile)_(n=1)	3	4	11	3		35200	38400	9	3	3		x
Syria_EMBA_Ebla_(n=11)	11	16	11	0	11	35227	38475	9	0	0		x
Tunisia_IA_Phoenician/Punic_Kerkouane_(Colonial_Phoenician/Punic_Profile)_(n=3)	14	22	50	1	3	36500	9800	16	1	1		x
Tunisia_IA_Phoenician/Punic_Kerkouane_(Levantine+West_Med-Rich_Colonial_Phoenician/Punic_Profile)_(n=10)	14	22	50	1	10	36527	9875	16	1			x
Tunisia_IA_Punic_Carthage_(East_Med+North_African_Profile)_(n=1)	14	22	50	1		36573	9834	16	1	1		x
Tunisia_IA_Punic_Carthage_(Levantine+West_Med-Rich_Punic_Profile)_(n=8)	14	22	50	1	8	36575	9773	16	1			x
Tunisia_IA_Punic_Kerkouane_(Levantine+West_Med-Rich_Punic_Profile)_(n=2)	14	22	50	1	2	36534	9727	16	1			x
Turkey_Anatolia_Hellenistic-Roman_Republic_Samsun_(Transcaucasian_Profile)_(n=1)	1	1	1	1		41327	36375	12	1	1		x_iro_turkey_anatolia_hellenistic_roman_repub_2
Yemen_Socotra_Early_Medieval_(n=5)	3	23	8	3	5	15400	44500	9	3	3		x
Yemen_Socotra_High_Medieval_(n=4)	3	23	8	3	4	15427	44575	9	3	3		x
205~R10760	14	22	12	4		36190	5410	18	1		
205~R10766	14	22	12	5		36190	5410	18	1		0
173~I1630	6	8	13	6		38870	46200	12	3	3	
173~I1659	6	8	13	7		38870	46200	12	3	3	
173~I1660	6	8	13	6		38870	46200	12	3	3	
206~I1636	1	1	13	8		39550	45080	12	1	1	
206~I1639	1	1	13	5		39550	45080	12	1	1	
82~I14066	1	1	13	9		41140	44830	12	1	1	
82~I14588	1	1	13	10		41140	44830	12	1	1	1
82~I14601	1	1	13	10		41140	44830	12	1	1	1
82~I14602	1	1	13	10		41140	44830	12	1	1	
82~I14606	1	1	13	10		41140	44830	12	1	1	1
82~I14618	1	1	13	11		41140	44830	12	1	1	1
82~I14619	1	1	13	9		41140	44830	12	1	1	1
82~I14620	1	1	13	10		41140	44830	12	1	1	1
83~R11540	1	1	13	12		40690	43850	18	1	1	
83~R11541	1	1	13	8		40690	43850	18	1	1	1
83~R11546	1	1	13	13		40690	43850	18	1	1	1
83~R11651	1	1	13	4		40690	43850	18	1	1	2
83~R11653	1	1	13	4		40690	43850	18	1	1	3
83~R11678	1	1	13	4		40690	43850	18	1	1	
83~R11713	1	1	13	4		40690	43850	18	1	1	4
83~R11714	1	1	13	4		40690	43850	18	1	1	
Armenia_Beniamin_BA_IA_R11668	1	1	13	14		40690	43850	18	1	1	
151~R11538	2	3	13	15		40690	43850	18	2	2	
151~R11542	2	3	13	15		40690	43850	18	2	2	4
151~R11543	2	3	13	15		40690	43850	18	2	2	
151~R11544	2	3	13	15		40690	43850	18	2	2	
Armenia_Beniamin_EIA_R11536	1	1	13	16		40690	43850	18	1	1	
Armenia_Beniamin_IA_Urartian_R11535	1	1	13	17		40690	43850	18	1	1	1
207~R11545	0	2	13	18		40690	43850	18	0	0	
207~R11675	0	2	13	19		40690	43850	18	0	0	5
127~I18162	1	1	13	14		40780	43830	12	1	1	1
127~I18163	1	1	13	14		40780	43830	12	1	1	1
127~I18164	1	1	13	14		40780	43830	12	1	1	
127~I18165	1	1	13	14		40780	43830	12	1	1	4
127~I18248	1	1	13	14		40780	43830	12	1	1	
Armenia_BoverIICemetery_BA_IA_I16116	1	1	13	20		40920	44500	12	1	1	
Armenia_BoverIICemetery_IA_Urartian_I16117	1	1	13	21		40920	44500	12	1	1	1
84~I14051	1	1	13	22		40920	44500	12	1	1	
84~I14052	1	1	13	22		40920	44500	12	1	1	
84~I14053	1	1	13	22		40920	44500	12	1	1	1
84~I14054	1	1	13	23		40920	44500	12	1	1	1
84~I14055	1	1	13	22		40920	44500	12	1	1	1
84~I14056	1	1	13	22		40920	44500	12	1	1	6
84~I14057	1	1	13	21		40920	44500	12	1	1	1
84~I16536	1	1	13	24		40920	44500	12	1	1	4
128~I1407	0	2	13	25		39730	45200	4	0	0	3
128~I1409	0	2	13	26		39730	45200	4	0	0	
128~I1631	0	2	13	27		39730	45200	19	0	0	
128~I1632	0	2	13	27		39730	45200	19	0	0	3
128~I1634	0	2	13	28		39730	45200	4	0	0	3
152~I14339	0	2	13	29		41060	45140	12	0	0	2
152~I14341	0	2	13	29		41060	45140	12	0	0	2
152~I15132	0	2	13	30		41060	45140	19	0	0	
152~I16920	0	2	13	29		41060	45140	12	0	0	
Armenia_DzoriGekh_LBA_IA_I16120	0	2	13	19		41130	44840	12	0	0	2
110~I18159	1	1	13	31		39430	46230	12	1	1	
110~I18160	1	1	13	31		39430	46230	12	1	1	
110~I18161	1	1	13	31		39430	46230	12	1	1	
110~I18236	1	1	13	31		39430	46230	12	1	1	
110~I18237	1	1	13	31		39430	46230	12	1	1	
110~I18238	1	1	13	31		39430	46230	12	1	1	1
208~I1633	0	2	13	32		40650	45120	19	0	0	
208~I1635	0	2	13	30		40650	45120	4	0	0	7
Armenia_Kaps_EBA_ARM002	0	2	13	30		40870	43720	8	0	0	
Armenia_Kaps_EBA_KuraAraxes_ARM001	0	2	13	33		40870	43720	19	0	0	
209~I16217	1	1	13	20		40410	44580	12	1	1	
209~I19338	1	1	13	20		40410	44580	12	1	1	
Armenia_Karashamb_EIA_I19353	1	1	13	11		40410	44580	12	1	1	
11~I19331	1	1	13	14		40410	44580	12	1	1	1
11~I19332	1	1	13	14		40410	44580	12	1	1	1
11~I19333	1	1	13	14		40410	44580	12	1	1	
11~I19334	1	1	13	14		40410	44580	12	1	1	
11~I19335	1	1	13	14		40410	44580	12	1	1	1
11~I19336	1	1	13	14		40410	44580	12	1	1	1
11~I19337	1	1	13	14		40410	44580	12	1	1	
11~I19339	1	1	13	14		40410	44580	12	1	1	
11~I19340	1	1	13	14		40410	44580	12	1	1	1
11~I19341	1	1	13	14		40410	44580	12	1	1	
11~I19342	1	1	13	14		40410	44580	12	1	1	
11~I19343	1	1	13	14		40410	44580	12	1	1	1
11~I19344	1	1	13	14		40410	44580	12	1	1	
11~I19345	1	1	13	14		40410	44580	12	1	1	8
11~I19346	1	1	13	14		40410	44580	12	1	1	1
11~I19347	1	1	13	14		40410	44580	12	1	1	
11~I19348	1	1	13	14		40410	44580	12	1	1	
11~I19349	1	1	13	14		40410	44580	12	1	1	4
11~I19350	1	1	13	14		40410	44580	12	1	1	
11~I19351	1	1	13	14		40410	44580	12	1	1	
11~I19352	1	1	13	14		40410	44580	12	1	1	
210~I16220	0	2	13	34		40410	44580	12	0	0	
210~I19354	0	2	13	20		40410	44580	19	0	0	
Armenia_KarmirBlur_Antiquity_I16119	1	1	13	35		40150	44450	12	1	1	3
Armenia_KarmirBlur_EIA_Urartian_I3938	1	1	13	11		40150	44450	12	1	1	
174~I11853	1	1	13	24		40150	44450	12	1	1	
174~I11855	1	1	13	24		40150	44450	12	1	1	
174~I13031	1	1	13	17		40150	44450	12	1	1	2
Armenia_KarmirBlur_Urartian_I16118	1	1	13	21		40150	44450	12	1	1	
Armenia_Karnut_EBA_EIA_I16707	1	1	13	24		40780	43950	12	1	1	1
Armenia_Karnut_EBA_KuraAraxes_I13599	0	2	13	36		40780	43950	12	0	0	
Armenia_Karnut_IA_Urartian_I14812	1	1	13	31		40780	43950	12	1	1	
Armenia_Katnaghbiur1_MBA_I1656	0	2	13	37		40380	43940	4	0	0	
Armenia_Keti_Antiquity_I17308	1	1	13	38		40870	43840	12	1	1	
Armenia_Keti_EIA_I17182	1	1	13	16		40870	43840	12	1	1	
Armenia_Keti_IA_Urartian_I17184	1	1	13	21		40870	43840	12	1	1	0
Armenia_Keti_MBA_I17183	0	2	13	39		40870	43840	19	0	0	4
30~DA35	0	2	13	39		40520	44930	20	0	0	
Armenia_Lchashen_LBA_EIA_I18274	1	1	13	40		40520	44930	12	1	1	
30~I18166	0	2	13	18		40520	44930	12	0	0	
30~I18167	0	2	13	18		40520	44930	12	0	0	
30~I18168	0	2	13	18		40520	44930	12	0	0	
30~I18267	0	2	13	18		40520	44930	12	0	0	
30~I18269	0	2	13	18		40520	44930	12	0	0	
30~I18270	0	2	13	18		40520	44930	12	0	0	
30~I18271	0	2	13	18		40520	44930	12	0	0	
30~I18272	0	2	13	18		40520	44930	12	0	0	
30~I18275	0	2	13	18		40520	44930	12	0	0	
30~I18276	0	2	13	18		40520	44930	12	0	0	
30~I18277	0	2	13	18		40520	44930	12	0	0	
30~I18278	0	2	13	18		40520	44930	12	0	0	
30~I18279	0	2	13	18		40520	44930	12	0	0	
30~I18280	0	2	13	18		40520	44930	12	0	0	
129~LER001	0	2	13	18		40550	43950	21	0	0	
129~LER002	0	2	13	18		40550	43950	21	0	0	
129~LER003	0	2	13	18		40550	43950	21	0	0	
129~LER004	0	2	13	18		40550	43950	21	0	0	
129~LER005	0	2	13	18		40550	43950	21	0	0	1
Armenia_LoriBerd_IA_LateUrartian-1_I13947	1	1	13	21		41000	44430	12	1	1	2
Armenia_LoriBerd_LBA_EIA_I16196	1	1	13	14		41000	44430	12	1	1	
Armenia_LoriBerd_LBA_IA_I13948	1	1	13	40		41000	44430	12	1	1	1
211~I15729	1	1	13	40		40150	45260	12	1	1	
211~I15749	1	1	13	40		40150	45260	12	1	1	
111~I15732	0	2	13	18		40150	45260	12	0	0	5
111~I15733	0	2	13	18		40150	45260	12	0	0	5
111~I15734	0	2	13	18		40150	45260	12	0	0	
111~I15748	0	2	13	18		40150	45260	12	0	0	
111~I15750	0	2	13	18		40150	45260	12	0	0	
111~RISE423	0	2	13	39		40150	45260	22	0	0	5
Armenia_Norabak_BA_IA_RISE408	1	1	13	20		40150	45870	22	1	1	9
Armenia_Norabak_EIA_RISE407	1	1	13	16		40150	45870	22	1	1	
Armenia_Noratus_Antiquity_I19327	1	1	13	41		40370	45180	12	1	1	0
153~I18468	1	1	13	20		40370	45180	12	1	1	
153~I18470	0	2	13	19		40370	45180	12	0	0	
153~I18481	1	1	13	20		40370	45180	12	1	1	
153~I19321	1	1	13	20		40370	45180	12	1	1	
212~I18478	1	1	13	17		40370	45180	12	1	1	1
212~I19322	1	1	13	21		40370	45180	12	1	1	
213~I18479	1	1	13	40		40370	45180	12	1	1	
213~I19326	1	1	13	40		40370	45180	12	1	1	
43~I18467	0	2	13	18		40370	45180	12	0	0	
43~I18469	1	1	13	9		40370	45180	12	1	1	
43~I18472	0	2	13	18		40370	45180	12	0	0	
43~I18486	0	2	13	18		40370	45180	12	0	0	
43~I18487	0	2	13	19		40370	45180	12	0	0	
43~I19323	0	2	13	19		40370	45180	12	0	0	
43~I19324	1	1	13	9		40370	45180	12	1	1	
43~I19325	0	2	13	18		40370	45180	12	0	0	1
43~I19328	1	1	13	24		40370	45180	12	1	1	
43~I19329	0	2	13	34		40370	45180	12	0	0	
43~RISE412	1	1	13	11		40370	45180	22	1	1	
Armenia_Pidjut_EIA_I16537	1	1	13	11		41090	44850	12	1	1	
112~I16191	1	1	13	21		41090	44850	12	1	1	1
112~I16193	1	1	13	21		41090	44850	12	1	1	1
112~I16194	1	1	13	21		41090	44850	12	1	1	1
112~I16195	1	1	13	21		41090	44850	12	1	1	
112~I17180	1	1	13	31		41090	44850	12	1	1	1
112~I17181	1	1	13	21		41090	44850	12	1	1	
175~I20437	1	1	13	42		40290	45130	12	1	1	
175~I20438	1	1	13	42		40290	45130	12	1	1	
175~I20442	1	1	13	43		40290	45130	12	1	1	
Armenia_Sarukhan_BA_IA_I20436	1	1	13	11		40290	45130	12	1	1	
214~I20439	1	1	13	10		40290	45130	12	1	1	
214~I20443	1	1	13	10		40290	45130	12	1	1	
215~I20441	1	1	13	24		40290	45130	12	1	1	1
215~I20444	1	1	13	21		40290	45130	12	1	1	5
Armenia_Sarukhan_LBA_I20440	0	2	13	40		40290	45130	12	0	0	
Armenia_Talin_EBA_KuraAraxes_I1658	0	2	13	44		40380	43870	4	0	0	
Armenia_Tavshut_MBA_I14813	0	2	13	45		41080	43800	12	0	0	
Armenia_Tekhut_BA_IA_I16554	1	1	13	14		41120	44850	12	1	1	1
Armenia_Vardbakh_Antiquity_I10252	1	1	13	5		40160	44490	12	1	1	
Azerbaijan_Alkhantepe_LateC_ALX002	0	2	16	46		39360	48460	23	0	0	
Azerbaijan_Shamakhi_Antiquity_zrj003	1	1	16	47		40630	48620	24	1	1	2
Bahrain_EMTylos_AS_EMT	10	15	59	4		26220	50510	25	1	1	
Bahrain_LTylos_Sasanian_MH1_LT	13	24	59	15		26120	50500	25	2	2	4
Bahrain_LTylos_Sasanian_MH2_LT	13	24	59	15		26120	50500	25	2	2	
Bahrain_LTylos_Sasanian_MH3_LT	13	24	59	48		26120	50500	25	2	2	
178~gun005	4	5	60	49		27970	-15600	26	3	3	
178~gun008	4	5	60	49		27970	-15600	26	3	3	
178~gun011	4	5	60	50		28270	-16610	26	3	3	10
Egypt_Nuwayrat_EDynastic_NUE001	12	25	25	51		27930	30880	27	0	0	5
Georgia_Didnauri_LBA_geo029	0	2	26	14		41430	46200	24	0	0	1
Georgia_Doghlauri_EBA_KuraAraxes_geo015	0	2	26	52		42050	43860	24	0	0	4
Georgia_Nazarlebi_LBA_gur017	0	2	26	34		41310	46170	24	0	0	
218~BOE001	8	11	27	53		36380	52570	21	0	0	
218~BOE003	8	11	27	33		36380	52570	21	0	0	2
137~I3911	8	11	27	54		37010	45170	12	0	0	2
137~I3913	8	11	27	55		37010	45170	12	0	0	
137~I4237	7	10	27	10		37010	45170	12	1	1	
137~I4272	8	11	27	56		37010	45170	12	0	0	
137~I4341	8	11	27	56		37010	45170	12	0	0	
90~I3912	8	11	27	56		37010	45170	12	0	0	
90~I3914	7	10	27	20		37010	45170	12	1	1	
90~I3915	7	10	27	10		37010	45170	12	1	1	
90~I4236	8	11	27	54		37010	45170	12	0	0	
90~I4238	7	10	27	14		37010	45170	12	1	1	4
90~I4239	8	11	27	39		37010	45170	12	0	0	
90~I4273	7	10	27	16		37010	45170	12	1	1	
90~I4340	8	11	27	18		37010	45170	12	0	0	
Iran_GanjDareh_Historic_I1955	9	14	27	57		34450	48120	4	3	3	
Iran_HajjiFiruz_IA_I2327	7	10	27	20		36990	45470	12	1	1	1
21~F38	7	10	27	9		37000	45460	5	1	1	1
21~I4099	8	11	27	40		37000	45460	12	0	0	
21~I4100	7	10	27	10		37000	45460	12	1	1	
21~I4232	7	10	27	24		37000	45460	12	1	1	1
21~I4233	7	10	27	24		37000	45460	19	1	1	3
21~I4269	7	10	27	17		37000	45460	12	1	1	1
21~I4280	7	10	27	17		37000	45460	12	1	1	1
21~I4338	7	10	27	21		37000	45460	12	1	1	
21~I4353	7	10	27	10		37000	45460	12	1	1	4
21~I4355	7	10	27	10		37000	45460	12	1	1	1
21~I4356	7	10	27	16		37000	45460	12	1	1	1
21~I4357	7	10	27	24		37000	45460	12	1	1	
21~I6388	7	10	27	11		37000	45460	12	1	1	1
21~I6428	7	10	27	11		37000	45460	12	1	1	4
21~I6429	7	10	27	10		37000	45460	12	1	1	1
21~I6430	7	10	27	9		37000	45460	12	1	1	1
21~I6431	7	10	27	11		37000	45460	12	1	1	1
21~I6432	7	10	27	40		37000	45460	12	1	1	
Iran_Hasanlu_LBA_I6426	8	11	27	34		37000	45460	12	0	0	11
Iran_Hasanlu_LBA-2_I4098	8	11	27	37		37000	45460	12	0	0	
219~I1665	8	11	27	58		34500	47960	4	0	0	
219~I1674	8	11	27	25		34500	47960	28	0	0	
104~I11462	8	11	27	59		30650	61400	11	0	0	3
104~I11474	8	11	27	53		30650	61400	11	0	0	4
104~I11476	8	11	27	53		30650	61400	11	0	0	
104~I11478	8	11	27	30		30650	61400	11	0	0	4
104~I11479	8	11	27	60		30650	61400	11	0	0	
104~I8724	8	11	27	52		30650	61400	11	0	0	4
104~I8725	8	11	27	59		30650	61400	11	0	0	4
115~sha003	8	11	27	61		28330	56870	24	0	0	
115~sha006	8	11	27	61		28330	56870	24	0	0	
115~sha007	8	11	27	62		28330	56870	24	0	0	
115~sha008	8	11	27	61		28330	56870	24	0	0	
115~sha009	8	11	27	44		28330	56870	24	0	0	
115~sha010	8	11	27	61		28330	56870	24	0	0	
56~I2337	8	11	27	63		36150	54380	12	0	0	4
56~I2512	8	11	27	59		36150	54380	11	0	0	8
56~I2514	8	11	27	36		36150	54380	29	0	0	8
56~I2921	8	11	27	64		36150	54380	12	0	0	
56~I2922	8	11	27	65		36150	54380	28	0	0	
56~I2923	8	11	27	33		36150	54380	11	0	0	3
56~I2924	8	11	27	33		36150	54380	11	0	0	
56~I2925	8	11	27	33		36150	54380	11	0	0	
56~I2927	8	11	27	32		36150	54380	11	0	0	4
56~I2928	8	11	27	53		36150	54380	11	0	0	
Iran_Vestemin_MiddlePeriod_Sasanian_IRN02	15	26	27	66		36240	53530	30	2	2	
Iraq_LBA_I6441	8	13	30	18		36720	42850	19	0	0	2
Israel_C_I1187	11	16	57	67		32970	35330	31	0	0	8
Israel_IA_I4517	10	15	57	16		32580	35190	14	1	1	2
Israel_IA1_ASH067	11	16	57	34		31670	34570	32	0	0	7
183~ASH008	10	15	57	14		31670	34570	32	1	1	2
183~ASH087	10	15	57	14		31670	34570	32	1	1	3
183~ASH135	10	15	57	14		31670	34570	32	1	1	
Israel_IBA_I4521	11	16	57	68		32580	35190	14	0	0	
27~I0644	11	16	57	28		32970	35330	31	0	0	
27~I1152	11	16	57	28		32970	35330	31	0	0	
27~I1154	11	16	57	28		32970	35330	31	0	0	
27~I1155	11	16	57	28		32970	35330	31	0	0	8
27~I1160	11	16	57	28		32970	35330	31	0	0	8
27~I1164	11	16	57	69		32970	35330	31	0	0	
27~I1165	11	16	57	70		32970	35330	31	0	0	8
27~I1168	11	16	57	28		32970	35330	31	0	0	
27~I1169	11	16	57	28		32970	35330	31	0	0	
27~I1170	11	16	57	28		32970	35330	28	0	0	8
27~I1171	11	16	57	70		32970	35330	31	0	0	5
27~I1172	11	16	57	28		32970	35330	31	0	0	8
27~I1177	11	16	57	28		32970	35330	31	0	0	
27~I1178	11	16	57	28		32970	35330	31	0	0	8
27~I1182	11	16	57	28		32970	35330	31	0	0	
27~I1184	11	16	57	28		32970	35330	31	0	0	
158~ASH029	11	16	57	71		31670	34570	32	0	0	
158~ASH033	11	16	57	72		31670	34570	32	0	0	
158~ASH034	11	16	57	73		31670	34570	32	0	0	
158~I2198	11	16	57	37		32580	35190	14	0	0	2
8~I10092	11	16	57	56		32580	35190	14	0	0	
8~I10093	11	16	57	56		32580	35190	14	0	0	2
8~I10097	11	16	57	71		32580	35190	14	0	0	
8~I10099	11	16	57	71		32580	35190	14	0	0	
8~I10104	11	16	57	74		32580	35190	14	0	0	2
8~I10106	11	16	57	73		32580	35190	14	0	0	2
8~I10263	11	16	57	71		32580	35190	14	0	0	
8~I10264	11	16	57	56		32580	35190	14	0	0	2
8~I10266	11	16	57	54		32580	35190	14	0	0	4
8~I10268	11	16	57	55		32580	35190	14	0	0	2
8~I10359	11	16	57	71		32580	35190	14	0	0	4
8~I10768	11	16	57	71		32580	35190	14	0	0	7
8~I10770	11	16	57	54		32580	35190	14	0	0	5
8~I10771	11	16	57	73		32580	35190	14	0	0	
8~I2062	11	16	57	40		32660	35230	19	0	0	7
8~I3832	11	16	57	18		32700	35200	14	0	0	
8~I3965	11	16	57	72		32700	35200	14	0	0	2
8~I3966	11	16	57	72		32700	35200	14	0	0	5
8~I4518	11	16	57	19		32580	35190	14	0	0	8
8~I4519	11	16	57	37		32580	35190	14	0	0	4
8~I4525	11	16	57	71		32580	35190	14	0	0	2
8~I6923	11	16	57	75		32030	34890	14	0	0	
8~I7003	11	16	57	75		32030	34890	14	0	0	
48~I11788	10	15	57	21		33050	35100	16	1	1	5
48~I11794	10	15	57	31		33050	35100	16	1	1	5
48~I11804	10	15	57	21		33050	35100	16	1	1	
48~I11805	10	15	57	21		33050	35100	16	1	1	
48~I11806	10	15	57	17		33050	35100	16	1	1	
48~I22252	10	15	57	21		33050	35100	16	1	1	
48~I22253	10	15	57	21		33050	35100	16	1	1	5
48~I22254	10	15	57	21		33050	35100	16	1	1	2
48~I22256	10	15	57	21		33050	35100	16	1	1	
48~I22258	10	15	57	21		33050	35100	16	1	1	
48~I22260	10	15	57	21		33050	35100	16	1	1	5
184~I1705	11	16	32	65		31990	35980	19	0	0	2
184~I1706	11	16	32	36		31990	35980	19	0	0	
184~I1730	11	16	32	36		31990	35980	19	0	0	
17~I3703	11	16	32	18		32130	35560	14	0	0	2
17~I3705	11	16	32	19		32130	35560	19	0	0	2
17~I3706	11	16	32	18		32130	35560	19	0	0	2
17~I3707	11	16	32	18		32130	35560	19	0	0	
17~I3985	11	16	32	18		32130	35560	14	0	0	2
17~I3987	11	16	32	18		32130	35560	19	0	0	2
17~I6459	11	16	32	39		32130	35560	14	0	0	2
17~I6460	11	16	32	18		32130	35560	14	0	0	2
17~I6461	11	16	32	18		32130	35560	14	0	0	2
17~I6462	11	16	32	18		32130	35560	14	0	0	
17~I6464	11	16	32	18		32130	35560	14	0	0	2
17~I6564	11	16	32	18		32130	35560	14	0	0	
17~I6565	11	16	32	18		32130	35560	14	0	0	
17~I6566	11	16	32	18		32130	35560	14	0	0	2
17~I6567	11	16	32	18		32130	35560	14	0	0	
17~I6569	11	16	32	18		32130	35560	14	0	0	2
17~I6570	11	16	32	18		32130	35560	14	0	0	
17~I6571	11	16	32	37		32130	35560	14	0	0	
17~I6572	11	16	32	18		32130	35560	14	0	0	
223~SFI-12	10	20	37	76		33900	35510	33	1	1	5
223~SFI-20	10	20	37	13		33900	35510	33	1	1	
Lebanon_IA2_SFI-56	10	15	37	23		33900	35510	33	1	1	
118~SFI-34	10	15	37	12		33900	35510	33	1	1	2
118~SFI-35	10	15	37	12		33900	35510	33	1	1	12
118~SFI-36	10	15	37	12		33900	35510	33	1	1	
118~SFI-42	10	15	37	77		33900	35510	33	1	1	2
118~SFI-45	10	15	37	12		33900	35510	33	1	1	2
118~SFI-50	10	15	37	12		33900	35510	33	1	1	
188~SFI-15	10	20	37	13		33900	35510	33	1	1	0
188~SFI-24	10	20	37	8		33900	35510	33	1	1	
188~SFI-33	10	20	37	78		33900	35510	33	1	1	
224~QED-2	13	21	37	66		34050	35780	34	2	2	8
224~QED-7	13	21	37	43		34050	35780	34	2	2	
Lebanon_LateAntiquity_Roman_QED-12	13	21	37	79		34050	35780	34	2	2	
160~ERS1790729	11	16	37	56		33560	35370	35	0	0	
160~ERS1790730	11	16	37	72		33560	35370	35	0	0	
160~ERS1790731	11	16	37	56		33560	35370	35	0	0	
160~ERS1790733	11	16	37	56		33560	35370	35	0	0	2
142~R12229	13	21	37	15		33850	35830	18	2	2	8
142~R12233	13	21	37	15		33850	35830	18	2	2	
142~R12245	13	21	37	48		33850	35830	18	2	2	
142~R12246	13	21	37	48		33850	35830	18	2	2	
142~SI-42	3	19	37	80		33560	35400	34	3	3	8
Lebanon_Roman_QED-4	13	21	37	81		34050	35780	34	2	2	
Russia_Adygea_EN_ProtoMaikop_I1717	0	0	55	82		44250	40220	28	0	0	
Russia_Adygea_Eneolithic_I1722	0	0	55	83		44250	40220	8	0	0	
Russia_Adygea_Maikop_I4429	0	0	55	84		44390	40390	28	0	0	4
161~I6266	0	0	55	85		44390	40390	19	0	0	4
161~I6267	0	0	55	85		44390	40390	8	0	0	
161~I6268	0	0	55	64		44390	40390	19	0	0	4
161~I6272	0	0	55	86		44390	40390	19	0	0	0
162~SUS003	0	0	55	71		44280	40330	21	0	0	4
162~SUS009	0	0	55	71		44280	40330	21	0	0	4
162~SUS013	0	0	55	71		44280	40330	21	0	0	
162~SUS014	0	0	55	71		44280	40330	21	0	0	4
143~DA146	2	9	55	87		42860	44190	20	2	2	
143~DA160	2	9	55	87		42860	44190	20	2	2	
143~DA162	2	9	55	87		43220	44540	20	2	2	13
143~DA164	6	18	55	88		43330	44180	20	3	3	
143~DA243	6	18	55	89		43960	42590	20	3	3	14
189~MK3003	0	0	55	30		43930	43530	8	0	0	
189~RK4001	0	0	55	90		45540	41060	8	0	0	1
189~RK4002	0	0	55	30		45540	41060	8	0	0	7
Russia_Caucasus_EBA_GW1001	0	0	55	33		44030	43130	8	0	0	1
Russia_Caucasus_KuraAraxes_VEK007	0	0	55	59		42180	48070	8	0	0	2
Russia_Caucasus_Maikop_OSS001	0	0	55	91		43080	44630	8	0	0	
163~BU2001	0	0	55	51		44020	42820	8	0	0	7
163~KDC001	0	0	55	55		43350	43720	8	0	0	9
163~LYG001	0	0	55	51		44050	43210	8	0	0	1
163~MK5009	0	0	55	33		43910	43520	8	0	0	7
190~RK1001	0	0	55	33		45540	41120	8	0	0	7
190~RK1007	0	0	55	61		45540	41120	8	0	0	
190~ZO2002	0	0	55	59		45660	42610	8	0	0	
Russia_EBA_NorthCaucasus_PG2002	0	0	55	36		43820	43350	8	0	0	
230~KT6001	0	0	55	92		44050	43130	21	0	0	7
230~KUG007	0	0	55	92		44020	43890	21	0	0	7
95~AY2004	0	0	55	93		45690	43260	21	0	0	
Russia_Eneolithic_EBA_Caucasus_ESY001_ESY002	0	0	55	63		44070	42900	21	0	0	
Russia_Eneolithic_EBA_Caucasus_ESY003_ESY004	0	0	55	63		44070	42900	21	0	0	
95~ESY005	0	0	55	63		44070	42900	21	0	0	3
95~KMM008	0	0	55	44		43980	43520	21	0	0	
95~KMM023	0	0	55	44		43980	43520	21	0	0	
95~KST001	0	0	55	94		44080	43130	21	0	0	7
95~NV3003	0	0	55	46		44730	41940	21	0	0	7
95~VIN001	0	0	55	46		44060	42970	21	0	0	
95~VS5001	0	0	55	46		44060	42960	21	0	0	
78~I32866	0	0	55	52		45520	44620	28	0	0	
78~I32873	0	0	55	52		45550	44660	28	0	0	1
78~I32875	0	0	55	51		45550	44660	28	0	0	1
78~I32876	0	0	55	95		45550	44660	28	0	0	
78~I32996	0	0	55	60		45550	44660	28	0	0	13
78~I32999	0	0	55	33		45520	44620	28	0	0	1
78~I33309	0	0	55	59		45520	44620	28	0	0	
78~I33867	0	0	55	59		45520	44620	28	0	0	
78~I33868	0	0	55	59		45520	44620	28	0	0	
Russia_KrasnodarKrai_LBA_Dolmen_I2051	0	0	55	39		44580	38170	8	0	0	
Russia_LateMaikop_Caucasus_MK5004	0	0	55	44		43910	43520	8	0	0	3
Russia_LateMaikop_SA6002	0	0	55	44		45050	39910	19	0	0	
Russia_Maikop_Steppe_AY2003	0	0	55	93		45690	43260	8	0	0	
18~9NP003	0	0	55	95		45490	38950	21	0	0	
18~9NP004	0	0	55	95		45490	38950	21	0	0	7
18~BOK015	0	0	55	53		45380	38760	21	0	0	
18~BOK016	0	0	55	53		45380	38760	21	0	0	
18~KBD001	0	0	55	65		43830	42720	8	0	0	7
18~KDC002	0	0	55	56		43350	43720	8	0	0	
18~KMM001	0	0	55	95		43980	43520	21	0	0	
18~KMM002	0	0	55	33		43980	43520	21	0	0	1
18~KMM003	0	0	55	33		43980	43520	21	0	0	
18~KMM010	0	0	55	33		43980	43520	21	0	0	1
18~KMM030	0	0	55	95		43980	43520	21	0	0	1
18~KMM032	0	0	55	95		43980	43520	21	0	0	1
18~KMM033	0	0	55	33		43980	43520	21	0	0	
18~KMM036	0	0	55	95		43980	43520	21	0	0	
18~KUG006	0	0	55	30		44020	43890	21	0	0	7
18~MK5003	0	0	55	17		43910	43520	21	0	0	7
18~MK5014	0	0	55	96		43910	43520	21	0	0	
18~VS2001	0	0	55	51		44060	42970	21	0	0	1
18~ZIM001	0	0	55	65		44870	45310	21	0	0	7
191~Anapa-10	6	18	55	49		44970	37500	36	3	3	15
191~Anapa-11	6	18	55	49		44970	37500	36	3	3	15
191~Anapa-9	6	18	55	88		44970	37500	36	3	3	
33~BOK011	0	0	55	97		45380	38760	21	0	0	
33~ESY009	0	0	55	11		44070	42900	21	0	0	1
33~GIN002	0	0	55	56		42380	46610	21	0	0	2
33~GIN003	0	0	55	97		42380	46610	21	0	0	2
33~GIN006	0	0	55	97		42380	46610	21	0	0	2
33~GIN008	0	0	55	90		42380	46610	21	0	0	2
33~KLZ001	0	0	55	98		44850	42220	21	0	0	
33~KVO008	0	0	55	97		44920	38500	21	0	0	1
33~KVO013	0	0	55	71		44920	38500	21	0	0	14
Russia_MLBA_Caucasus_NV3001_NV3002	0	0	55	45		44730	41940	21	0	0	13
33~TIP001	0	0	55	45		45740	44080	21	0	0	
33~VS5002	0	0	55	99		44060	42960	21	0	0	
33~ZIM002	0	0	55	65		44870	45310	21	0	0	1
33~ZO1005	0	0	55	74		45660	42600	21	0	0	
33~ZO1006	0	0	55	97		45660	42600	21	0	0	1
Russia_StavropolKrai_BA_IV3008	0	0	55	30		45690	42920	21	0	0	12
Russia_StavropolKrai_BA_Steppe_Lola_NV3001	0	0	55	45		44730	41940	8	0	0	13
Russia_StavropolKrai_Caucasus_EBA_RK1003	0	0	55	95		45540	41120	8	0	0	
231~I6703	0	0	55	53		45350	44620	19	0	0	1
231~I6705	0	0	55	53		45350	44620	28	0	0	1
232~IV3005	0	0	55	93		45690	42920	21	0	0	13
232~IV3010	0	0	55	62		45690	42920	21	0	0	13
233~PG2004	0	0	55	27		43820	43350	8	0	0	7
233~VJ1001	0	0	55	100		44020	43160	8	0	0	
Russia_StavropolKrai_MLBA_ILL001	0	0	55	97		45560	41820	21	0	0	7
Russia_Steppe_Catacomb_SA6003	0	0	55	101		45430	43700	8	0	0	7
234~SA6001	0	0	55	85		45430	43700	8	0	0	
234~SA6004	0	0	55	44		45430	43700	8	0	0	13
Syria_EarlyMedieval_Byzantine_Byzantine_R3359	13	21	11	102		34970	40560	18	2	2	2
52~ETM001	11	16	11	74		35800	36800	23	0	0	2
52~ETM004	11	16	11	55		35800	36800	23	0	0	
52~ETM005	11	16	11	55		35800	36800	23	0	0	2
52~ETM006	11	16	11	55		35800	36800	23	0	0	
52~ETM010	11	16	11	96		35800	36800	23	0	0	5
52~ETM012	11	16	11	32		35800	36800	23	0	0	2
52~ETM014	11	16	11	55		35800	36800	23	0	0	
52~ETM016	11	16	11	103		35800	36800	23	0	0	
52~ETM018	11	16	11	99		35800	36800	23	0	0	6
52~ETM023	11	16	11	90		35800	36800	23	0	0	
52~ETM026	11	16	11	55		35800	36800	23	0	0	8
2~I24029	14	22	50	104		36950	11100	16	1		
2~I24032	14	22	50	12		36950	11100	16	1		9
2~I24047	14	22	50	104		36950	11100	16	1		4
2~I24187	14	22	50	104		36950	11100	16	1		2
2~I24189	14	22	50	104		36950	11100	16	1		
2~I24192	14	22	50	104		36950	11100	16	1		
2~I24193	14	22	50	104		36950	11100	16	1		
2~I24194	14	22	50	104		36950	11100	16	1		5
2~I24196	14	22	50	104		36950	11100	16	1		0
2~I24199	14	22	50	77		36950	11100	16	1		
2~I24208	14	22	50	77		36950	11100	16	1	1	0
2~I24213	14	22	50	77		36950	11100	16	1		
2~I28502	14	22	50	41		36870	10350	16	1		
2~I28504	14	22	50	12		36870	10350	16	1		7
2~I35285	14	22	50	38		36870	10350	19	1		7
2~I35286	14	22	50	38		36870	10350	19	1		8
2~I35287	14	22	50	38		36870	10350	19	1		5
2~I35325	14	22	50	35		36870	10350	16	1		
2~I35327	14	22	50	38		36870	10350	19	1		2
2~I35328	14	22	50	38		36870	10350	16	1	1	
2~I35336	14	22	50	38		36870	10350	16	1		5
2~I35338	14	22	50	38		36870	10350	16	1		
2~I35339	14	22	50	38		36870	10350	16	1		
2~I35344	14	22	50	38		36870	10350	19	1		0
2~R11749	14	22	50	104		36950	11100	37	1		
2~R11753	14	22	50	105		36950	11100	37	1		9
2~R11776	14	22	50	104		36950	11100	37	1		
2~R11780	14	22	50	31		36950	11100	37	1		
2~R11791	14	22	50	104		36950	11100	37	1		
25~I14635	16	27	1	104		37790	41010	12	1	1	
25~I14644	16	27	1	21		37790	41010	12	1	1	
25~I14734	16	27	1	104		37790	41010	12	1	1	3
25~I14735	16	27	1	104		37790	41010	12	1	1	
25~I20224	16	27	1	31		37340	28040	12	1	1	0
25~I20227	16	27	1	31		37340	28040	12	1	1	
25~I20228	16	27	1	31		37340	28040	12	1	1	
25~I20229	16	27	1	31		37340	28040	12	1	1	
25~I20230	16	27	1	31		37340	28040	12	1	1	0
25~I20231	16	27	1	31		37340	28040	12	1	1	2
25~I20232	16	27	1	31		37340	28040	12	1	1	
25~I20233	16	27	1	31		37340	28040	12	1	1	
25~I20257	16	27	1	31		37340	28040	12	1	1	
25~I20258	16	27	1	31		37340	28040	12	1	1	0
25~I3916	16	27	1	38		39650	32000	19	1	1	
25~I4030	16	27	1	106		39650	32000	12	1	1	4
25~I6573	16	27	1	106		39650	32000	12	1	1	
Turkey_Ancient_Persian_I3917	16	27	1	21		39650	32000	12	1	1	
195~I3310	16	27	1	106		37040	27440	12	1	1	
195~I3311	16	27	1	106		37040	27440	12	1	1	12
195~I4472	16	27	1	106		41310	36330	12	1	1	
Turkey_Ancient-2_I3303	16	27	1	41		37040	27440	12	1	1	4
196~MA2205	17	28	1	74		39350	33790	38	0	0	4
196~MA2206	17	28	1	74		39350	33790	38	0	0	
196~MA2208	17	28	1	74		39350	33790	38	0	0	0
97~I2495	17	28	1	36		37920	30710	12	0	0	2
97~I2499	17	28	1	30		37920	30710	12	0	0	
97~I2683	17	28	1	30		37920	30710	12	0	0	
97~I4478	17	28	1	33		37540	41870	12	0	0	4
97~I4481	17	28	1	33		37540	41870	12	0	0	
97~I4614	17	28	1	107		37540	41870	12	0	0	5
97~I4615	17	28	1	108		37540	41870	12	0	0	8
97~I4619	17	28	1	51		37540	41870	12	0	0	
1~ART004	17	28	1	46		38380	38360	23	0	0	
1~ART005	17	28	1	46		38380	38360	23	0	0	
1~ART012	17	28	1	44		38380	38360	23	0	0	
1~ART014	17	28	1	109		38380	38360	23	0	0	0
1~ART015	17	28	1	62		38380	38360	23	0	0	5
1~ART017	17	28	1	44		38380	38360	23	0	0	4
1~ART018	17	28	1	109		38380	38360	23	0	0	2
1~ART019	17	28	1	85		38380	38360	23	0	0	4
1~ART020	17	28	1	62		38380	38360	23	0	0	4
1~ART022	17	28	1	85		38380	38360	23	0	0	4
1~ART023	17	28	1	109		38380	38360	23	0	0	4
1~ART026	17	28	1	44		38380	38360	23	0	0	
1~ART027	17	28	1	62		38380	38360	23	0	0	0
1~ART032	17	28	1	109		38380	38360	23	0	0	
1~ART038	17	28	1	44		38380	38360	23	0	0	7
1~ART039	17	28	1	46		38380	38360	23	0	0	
1~ART042	17	28	1	94		38380	38360	23	0	0	
1~CBT001	17	28	1	93		40020	34590	23	0	0	
1~CBT003	17	28	1	93		40020	34590	23	0	0	
1~CBT004	17	28	1	64		40020	34590	23	0	0	
1~CBT005	17	28	1	85		40020	34590	23	0	0	0
1~CBT010	17	28	1	93		40020	34590	23	0	0	
1~CBT011	17	28	1	93		40020	34590	23	0	0	
1~CBT014	17	28	1	63		40020	34590	23	0	0	0
1~CBT015	17	28	1	63		40020	34590	23	0	0	0
1~CBT016	17	28	1	64		40020	34590	23	0	0	
1~I10542	17	28	1	93		40480	29300	28	0	0	4
1~I10545	17	28	1	82		40480	29300	28	0	0	
1~I10547	17	28	1	82		40480	29300	28	0	0	
1~I14627	17	28	1	64		37790	41010	12	0	0	
1~I14730	17	28	1	70		37790	41010	12	0	0	
1~I1584	17	28	1	94		40300	29610	12	0	0	
1~I4480	17	28	1	62		37540	41870	12	0	0	
1~IKI002	17	28	1	44		41610	35870	23	0	0	
1~IKI009	17	28	1	62		41610	35870	23	0	0	
1~IKI012	17	28	1	62		41610	35870	23	0	0	
1~IKI016	17	28	1	85		41610	35870	23	0	0	
1~IKI017	17	28	1	84		41610	35870	23	0	0	
1~IKI024	17	28	1	58		41610	35870	23	0	0	4
1~IKI034	17	28	1	85		41610	35870	23	0	0	
1~IKI036	17	28	1	85		41610	35870	23	0	0	
1~IKI037	17	28	1	63		41610	35870	23	0	0	0
122~I14760	18	29	1	50		36690	37170	12	3	3	
122~I14791	18	29	1	110		36690	37170	12	3	3	
122~I4475	19	30	1	111		37180	40950	12	2	2	14
122~I4532	19	30	1	102		37180	40950	29	2	2	4
122~I4533	18	29	1	112		37180	40950	19	3	3	2
122~I4534	19	30	1	102		37180	40950	12	2	2	
Turkey_EarlyMedieval_Byzantine-1_I14787	18	29	1	110		36690	37170	12	3	3	4
Turkey_EarlyMedieval_Byzantine-3_I10546	19	30	1	111		40480	29300	12	2	2	12
29~ART001	17	28	1	36		38380	38360	23	0	0	4
29~ART009	17	28	1	96		38380	38360	23	0	0	
29~ART010	17	28	1	53		38380	38360	23	0	0	
29~ART011	17	28	1	51		38380	38360	23	0	0	4
29~I5733	17	28	1	95		38420	27140	12	0	0	
29~I5735	17	28	1	52		38420	27140	12	0	0	
29~I5740	17	28	1	53		40690	35560	12	0	0	
29~I5741	17	28	1	44		40690	35560	12	0	0	
29~I5742	17	28	1	107		40690	35560	19	0	0	
29~I5743	17	28	1	52		40690	35560	19	0	0	
29~I5744	17	28	1	33		40690	35560	12	0	0	
29~MA2210	17	28	1	96		38630	34300	38	0	0	
29~MA2212	17	28	1	96		38630	34300	38	0	0	4
29~MA2213	17	28	1	96		38630	34300	38	0	0	
29~TIT021	17	28	1	68		37480	38680	23	0	0	
29~ulu117	17	28	1	93		38470	27350	24	0	0	
165~I14792	17	28	1	90		36690	37170	12	0	0	
165~I14794	17	28	1	32		36690	37170	12	0	0	
165~I14797	17	28	1	32		36690	37170	12	0	0	8
165~I14798	17	28	1	32		36690	37170	12	0	0	2
Turkey_I14767	17	28	1	39		38980	43750	12	0	0	
197~I4029	16	27	1	21		39650	32000	24	1	1	4
197~MA2197	16	27	1	106		39350	33790	38	1	1	
197~NEV030	16	27	1	21		37520	38610	39	1	1	5
236~I14845	16	27	1	4		40180	28690	12	1	1	
236~I6574	16	27	1	113		39650	32000	12	1	1	
145~BOG019	16	27	1	47		40020	34610	24	1	1	8
145~BOG020	16	27	1	78		40020	34610	24	1	1	6
145~BOG024	16	27	1	78		40020	34610	24	1	1	4
145~NEV020	16	27	1	78		37520	38610	39	1	1	
145~NEV021	16	27	1	113		37520	38610	39	1	1	
98~I20259	19	30	1	48		37340	28040	12	2	2	4
98~I20260	19	30	1	48		37340	28040	12	2	2	
98~I20261	19	30	1	48		37340	28040	12	2	2	
98~I20265	19	30	1	48		37340	28040	12	2	2	
98~I20266	19	30	1	48		37340	28040	12	2	2	7
98~I20320	19	30	1	48		37340	28040	12	2	2	4
98~I4474	19	30	1	87		37180	40950	12	2	2	4
98~I4613	19	30	1	48		37420	41370	12	2	2	
198~I20000	16	27	1	113		37300	28030	12	1	1	7
198~I20001	16	27	1	113		37300	28030	12	1	1	
198~I20139	16	27	1	113		37300	28030	12	1	1	2
Turkey_LateAntiquity_ImperialRoman-1_I4530	19	30	1	43		41310	36330	12	2	2	8
108~I14759	17	28	1	75		36690	37170	12	0	0	
108~I14761	17	28	1	75		36690	37170	12	0	0	
108~I14762	17	28	1	114		36690	37170	19	0	0	2
108~I14784	17	28	1	75		36690	37170	19	0	0	5
108~I14786	17	28	1	73		36690	37170	12	0	0	
108~I14788	17	28	1	32		36690	37170	12	0	0	8
108~I5737	17	28	1	45		38420	27140	12	0	0	12
5~I14645	18	29	1	6		36870	37540	12	3	3	2
5~I14648	18	29	1	88		36870	37540	12	3	3	
5~I14651	18	29	1	6		36870	37540	12	3	3	0
5~I14821	18	29	1	50		40390	27790	12	3	3	
5~I14822	18	29	1	50		40390	27790	12	3	3	
5~I14824	19	30	1	15		40390	27790	12	2	2	2
5~I14831	18	29	1	50		40390	27790	12	3	3	
5~I14832	18	29	1	50		40390	27790	12	3	3	16
5~I14833	19	30	1	81		40420	29710	12	2	2	4
5~I14839	19	30	1	15		40420	29710	12	2	2	
5~I14840	19	30	1	79		40420	29710	12	2	2	
5~I14842	19	30	1	81		40420	29710	12	2	2	
5~I14843	19	30	1	81		40420	29710	12	2	2	4
5~I20141	18	29	1	88		37300	28030	12	3	3	7
5~I20142	18	29	1	7		37310	28060	12	3	3	
5~I20143	18	29	1	7		37310	28060	12	3	3	8
5~I20144	18	29	1	7		37310	28060	12	3	3	4
5~I20145	18	29	1	7		37310	28060	12	3	3	
5~I20146	18	29	1	7		37310	28060	12	3	3	0
5~I20147	18	29	1	7		37310	28060	12	3	3	11
5~I20574	18	29	1	7		37310	28060	12	3	3	
5~I8366	19	30	1	48		40420	29710	19	2	2	17
5~I8368	19	30	1	48		40420	29710	12	2	2	
5~I8370	19	30	1	48		40420	29710	12	2	2	4
5~I8371	19	30	1	48		40420	29710	12	2	2	
5~I8373	19	30	1	48		40420	29710	12	2	2	
238~I14647	18	29	1	6		36870	37540	12	3	3	0
238~I14652	18	29	1	6		36870	37540	12	3	3	4
237~I19539	18	29	1	7		37310	28060	12	3	3	
237~I20187	18	29	1	7		37310	28060	12	3	3	4
3~ALA001	17	28	1	37		36240	36380	23	0	0	2
3~ALA004	17	28	1	56		36240	36380	23	0	0	4
3~ALA008	17	28	1	56		36240	36380	23	0	0	
3~ALA011	17	28	1	114		36240	36380	23	0	0	4
3~ALA013	17	28	1	56		36240	36380	23	0	0	
3~ALA014	17	28	1	72		36240	36380	23	0	0	
3~ALA016	17	28	1	71		36240	36380	23	0	0	
3~ALA017	17	28	1	71		36240	36380	23	0	0	
3~ALA018	17	28	1	37		36240	36380	23	0	0	2
3~ALA020	17	28	1	37		36240	36380	23	0	0	
3~ALA023	17	28	1	74		36240	36380	23	0	0	
3~ALA024	17	28	1	103		36240	36380	23	0	0	
3~ALA025	17	28	1	75		36240	36380	23	0	0	
3~ALA026	17	28	1	72		36240	36380	23	0	0	2
3~ALA028	17	28	1	75		36240	36380	23	0	0	
3~ALA029	17	28	1	56		36240	36380	23	0	0	
3~ALA030	17	28	1	54		36240	36380	23	0	0	
3~ALA034	17	28	1	75		36240	36380	23	0	0	
3~ALA035	17	28	1	74		36240	36380	23	0	0	2
3~ALA037	17	28	1	56		36240	36380	23	0	0	
3~ALA039	17	28	1	19		36240	36380	23	0	0	
3~ALA084	17	28	1	55		36240	36380	23	0	0	3
3~ALA095	17	28	1	74		36240	36380	23	0	0	
3~ALA110	17	28	1	55		36240	36380	40	0	0	8
3~ALA118	17	28	1	73		36240	36380	40	0	0	
3~ALA120	17	28	1	73		36240	36380	40	0	0	4
3~ALA123	17	28	1	114		36240	36380	40	0	0	4
3~ALA124	17	28	1	73		36240	36380	40	0	0	2
3~ALA128	17	28	1	73		36240	36380	40	0	0	3
239~MA2200	17	28	1	73		39350	33790	38	0	0	4
239~MA2203	17	28	1	73		39350	33790	38	0	0	
123~I20322	18	29	1	115		37340	28040	12	3	3	8
123~I20324	18	29	1	115		37340	28040	12	3	3	
123~I20326	18	29	1	115		37340	28040	12	3	3	4
123~I20327	18	29	1	57		37340	28040	12	3	3	12
123~I20572	18	29	1	116		37340	28040	12	3	3	4
123~I20573	18	29	1	116		37340	28040	12	3	3	18
146~I14820	18	29	1	57		40390	27790	12	3	3	
146~I14823	18	29	1	57		40390	27790	12	3	3	19
146~I14844	18	29	1	57		40420	29710	12	3	3	12
146~I4539	18	29	1	115		37420	41370	12	3	3	
146~I4540	18	29	1	57		37420	41370	12	3	3	5
Turkey_OttomanPeriod_Modern_BOG028	18	29	1	117		40020	34610	24	3	3	
Turkey_Roman_LateAntiquity_I14799	19	30	1	118		40420	29710	12	2	2	8
166~I14765	16	27	1	17		38340	43450	12	1	1	4
166~I19612	16	27	1	17		38340	43450	12	1	1	0
166~I19613	16	27	1	17		38340	43450	12	1	1	
166~I20577	16	27	1	17		38340	43450	12	1	1	
6~I20691	3	23	8	89		12510	54430	41	3	3	
6~I20692	13	24	8	111		12510	54430	41	2	2	
6~I20693	3	23	8	110		12510	54430	41	3	3	
6~I20694	3	23	8	110		12510	54430	41	3	3	
6~I20695	3	23	8	110		12510	54430	41	3	3	
6~I20696	3	23	8	89		12510	54430	41	3	3	
6~I20697	13	24	8	102		12510	54430	41	2	2	
6~I20698	3	23	8	110		12510	54430	41	3	3	
6~I20700	3	23	8	88		12510	54430	41	3	3	
6~I20701	3	23	8	88		12510	54430	41	3	3	
6~I20702	3	23	8	89		12510	54430	41	3	3	
6~I20703	13	24	8	111		12510	54430	41	2	2	
6~I20704	3	23	8	119		12510	54430	41	3	3	
6~I20705	3	23	8	119		12510	54430	41	3	3	
6~I20706	3	23	8	89		12510	54430	41	3	3	
6~I20707	3	23	8	89		12510	54430	41	3	3	
6~I20708	3	23	8	89		12510	54430	41	3	3	
6~I20709	3	23	8	112		12510	54430	41	3	3	
6~I20710	3	23	8	119		12510	54430	41	3	3	
6~I21107	3	23	8	88		12420	54120	41	3	3	
6~I21108	3	23	8	110		12510	54430	41	3	3	
6~I21114	3	23	8	112		12420	54120	41	3	3	
6~I21116	13	24	8	87		12650	53470	41	2	2	
6~I21117	3	23	8	120		12670	53440	41	3	3	
6~I21118	3	23	8	119		12670	53440	41	3	3	`;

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
  "modernCount": 1960,
  "ancientCount": 978,
  "totalCount": 2938,
  "totalIndividuals": 8793,
  "yDnaEnrichedAncientCount": 331,
  "uniqueCitationCount": 42,
  "byEpoch": {
    "copper_bronze": 491,
    "iron_age": 321,
    "migration": 81,
    "medieval": 85,
    "modern": 1960
  }
} as const;
