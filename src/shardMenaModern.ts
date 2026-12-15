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
 * AADR v66.p1 (CC0-1.0), Poseidon 2023-2026 archives, Ajeje/ilabv G25-Ancients, Davidski G25, and preserved cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "mena";

const T_PREFIX: readonly string[] = ["Turkish","Lebanese_Sunni_Muslim_Beirut","Pashtun_Yusufzai","Pashtun_Uthmankhel","Pashtun_Tarkalani","Parsi_India","Tunisian_Douz_DOUZ","Lebanese_Shia_Muslim_Beirut","Kumyk","Iranian_Zoroastrian","Parsi_Pakistan","Saharawi","Algerian","Azerbaijani_Dagestan","Azerbaijani_Republic_Gabala_Gabala","Turkish_Jew","Bukharian_Jew","Mountain_Jew_Dagestan","Talysh_Azerbaijan","Armenian_Ararat","Hinukh","Hunzib","Moroccan_North","Syrian","Azerbaijani_Iran_Ardabil","Turkish_Trabzon_TDP","Libyan","Ratlub","Tat_Dagestan_Dzhalgan","Iranian_Jew","Karachay","Tajik_Yaghnobi","Tsez_A","Tunisia","Alevi_Dersim_Alevi","EmiratiC","Tat_Dagestan_Nyugdi","Tunisian_Berber_Zraoua_ZRA","Yemenite_Amran","Akhvakh","Bagvalin","EgyptianA","EgyptianB","Georgian_Laz","Iranian_Bandari","SaudiB","Tunisian_Berber_Matmata_MAT","Armenian_Syunik","Libyan_Jew","Alawite","Assyrian","Chamalin","Georgian_Jew","Georgian_West","Kurd_USSR","Lebanese_Muslim","Saudi","SaudiA","Tabasaran","Tajik_Tajikistan_Ayni","Turkish_Giresun_TDP","Yemenite_Jew","Andian_A","EmiratiA","Ingushian","Iranian_Lor_Khorramabad","Iranian_Mazandarani","Iraqi_Jew","Italian_Jew","Lebanese_Druze","Lebanese_Maronite_Christian_Zgharta_9236442092","Lebanese_Orthodox_Christian_Koura_9236445178","Lebanese_Orthodox_Christian_Koura_9236445226","Lebanese_Orthodox_Christian_Koura_9236445231","Lebanese_Orthodox_Christian_Koura_9238348109","Tunisian_Berber_Tamezret_TAM","Tunisian_Jew","Turkish_Antalya_TDP","Turkish_Erzurum_TDP","Turkish_Kayseri","Turkish_Konya_TDP","Turkish_Trabzon","Abazin","Algerian_Jew","Azerbaijani_Republic_Agjabedi","Circassian","EmiratiB","Gagauz","Iranian_Persian_Khorasan","Iranian_Persian_Shiraz","Iraqi_Arab_Central","Iraqi_Arab_South","Kaitag","Lebanese_Christian","Lebanese_Maronite_Christian_Zgharta_9236445201","Turkish_Rumeli_Turkish","Yemenite_Dhamar","Yemenite_Mahra","Armenian_Urfa","Azerbaijani_Republic_Shaki","Darginian","Georgian_Svaneti","Kabardin","Lebanese_Maronite_Christian_Zgharta_9238348033","Moroccan","Moroccan_Jew","Moroccan_South","Pamiri_Sarikoli","Romaniote_Jew","Tunisian","Turkish_Deliorman_Turkish","Armenian_Erzurum","Armenian_Hemsheni","Chechen","Iranian_Persian_Fars","Karata","Lebanese_Maronite_Christian_Zgharta_9236442156","Lebanese_Maronite_Christian_Zgharta_9238348012","Tajik_Tajikistan_Kulob","Turkish_Aydin","Andian_B","Georgian_Kart","Iranian_Central","Kubachinian","Kurdish_Jew","Ossetian","Samaritan","Saudi_Najd","Tat_Azerbaijan_Tat","Turkish_Balikesir","Turkish_Denizli_TDP","Yemenite_Al_Bayda","Armenian_Gesaria","Balkar","Egyptian_Copt","Georgian_Imer","Georgian_Kakh","Georgian_Megr","Georgian_Meskheti","Georgian_Tush","Lebanese_Orthodox_Christian_Koura_9236445147","Lebanese_Sunni_Muslim_Dinniyeh_9238348037","Lebanese_Sunni_Muslim_Dinniyeh_9238348049","Lebanese_Sunni_Muslim_Dinniyeh_9238348055","Lebanese_Sunni_Muslim_Dinniyeh_9238348067","Lebanese_Sunni_Muslim_Dinniyeh_9238348120","Pamiri_Badakhshan","Pashtun_Afghanistan","Turkish_Crete","Turkish_Deliorman","Turkish_Sivas_TDP","Yemenite_Ma'rib","Armenian_Aintab","Armenian_Artsakh","Azerbaijani_Iran_EastAz","Cherkes_730","Georgian_Khevs","Kabardin_303","Lebanese_Sunni_Muslim_Dinniyeh_9238348033","Lebanese_Sunni_Muslim_Dinniyeh_9238348152","Mandaean_Iraq","Pashtun_Afghanistan_North","Pashtun_Afghanistan_Northeast","Pashtun_Pakistan_Khattak_Nowshera_PKN","Tajik_Tajikistan_Hisor","Tunisian_Rbaya_Rba","Turkish_Kayseri_TDP","Yemenite_Al_Jawf","Abkhasian_460","Adygei_247","Adygei_261","Adygei_262","Armenian_Gurin","Armenian_Parspatunik","Azerbaijani_Turkey_Azerbaijani","Chechen_089","Chechen_203","Cherkes_759","Cherkes_773","Georgian_Ajar","Georgian_Guria","Jordanian","Kabardin_307","Kabardin_308","Lebanese_Maronite_Christian_Zgharta_9238348037","Lebanese_Orthodox_Christian_Koura_9238348095","Lebanese_Sunni_Muslim_Dinniyeh_9236442156","Lebanese_Sunni_Muslim_Dinniyeh_9236445206","Lebanese_Sunni_Muslim_Dinniyeh_9238348012","Lebanese_Sunni_Muslim_Dinniyeh_9238348074","Mountain_Jew_Azerbaijan","North_Ossetian","Syrian_Jew","Tunisian_Rbaya_Rba15","Turkish_Ahiska","Turkish_Nevsehir_TDP","Turkish_Thessaly","Yemenite_Ibb","Abkhasian_350","Abkhasian_462","Abkhasian_Gudauta","Assyrian_Mardin","Azerbaijani_Iran_WestAz_Maku","Bulgarian_Jew","Chaldean_Iraq","Georgian_NorthEast","Iranian_Arab_Khuzestan","Iranian_Lor_Bakhtiari","Iraqi_Arab_West","Karaite_Egypt","Lebanese_Maronite_Christian_Zgharta_9236445231","Lebanese_Sunni_Muslim_Dinniyeh_9238349138","Moroccan_Jew_Moroccan","Moroccan_Jew_Tafilalet","Moroccan_Jew_Tetouan","Palestinian_Beit_Sahour_Beit","Pashtun_Afghanistan_Northeast_Safi","Pashtun_Afghanistan_Paktia","Pashtun_Pakistan_Bettani","Pashtun_Pakistan_Khattak_Nowshera","Syrian_Aleppo","Turkish_Balkans","Turkish_Dodecanese","Turkish_East_Thrace","Turkish_Istanbul","Turkish_Jew_Izmir","Turkish_Meskhetian","Turkish_North_Macedonia","Turkish_Rumeli","Yemenite_Hadramaut"];
const T_COUNTRY: readonly string[] = ["Russia (Karachay-Cherkessia)","Turkey","Georgia (Abkhazia)","UAE","Kuwait","Yemen / Oman","Oman","Saudi Arabia","Yemen","Bahrain / Gulf","Russia (Dagestan)","Syria","Algeria","Armenia","Iran","Central & Eastern Europe","Iraq / Syria","Azerbaijan","Russia (Kabardino-Balkaria)","Pakistan","Arabia / Levant","Morocco / Algeria","Uzbekistan","Russia (Chechnya)","Russia (North Caucasus)","India (Kerala)","Cyprus","Levant","Egypt","Moldova","Georgia","Morocco","Russia (Ingushetia)","Iraq","Italy","Jordan","Crimea / Eastern Europe","Turkey / Armenia","Iraq / Turkey / Iran","Turkey / Georgia","Lebanon","Libya","Azerbaijan / Dagestan","India (Maharashtra)","Afghanistan","Russia (North Ossetia)","Palestine","Tajikistan (Pamir)","India / Iran","Afghanistan / Pakistan","Qatar","Greece","Greece / Turkey","Western Sahara","Mediterranean","Tunisia","Tajikistan","Azerbaijan / Iran","India (Andhra / Telangana)","Tajikistan / Afghanistan","Russia","Abkhazia","Israel","Bulgaria","North Macedonia","India"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Caucasian","Anatolian & Turkic","Arabian","Iranic & Pamir","Levantine & Mesopotamian","North African & Egyptian"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["North Caucasian","Anatolian Turkish","Arabian Peninsula","Western Iranic & Kurdish","Levantine","Maghrebi & Amazigh (Berber)","Jewish Diaspora","South Caucasian (Kartvelian & Armenian)","Mesopotamian & Assyrian","Azerbaijani & Caucasian Turkic","Eastern Iranic & Pamir","Egyptian & Coptic"];
const T_CIT: readonly string[] = ["lazaridis2014","mallick2016","bergstrom2020","byrska2022","aadr_jeong2019","pagani2016","lazaridis2016","aadr_broushaki2016","aadr_patterson2012","behar2010","almarri2021","olalde2023","aadr_yang2018","narasimhan2019","aadr_vyas2017"];
const T_ANC_PARENT: readonly string[] = [];
const T_ANC_SUB: readonly string[] = [];
const T_DATE: readonly string[] = [];
const T_PRESET: readonly string[] = [];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"J1":0.3333,"J2a":0.3334,"T":0.3333},{"L-M20":0.6667,"R1a-Z93":0.3333},{"E-Other":0.0571,"G2a":0.0857,"H-M69":0.0571,"J1":0.1143,"J2a":0.1429,"L-M20":0.0571,"Q":0.0286,"R1a-Z93":0.3144,"R1b-Z2103":0.0571,"R2-M479":0.0857},{"R1a-Z93":1},{"L-M20":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "";

const MOD_TSV = `82~(n=8)	0	0	0	44100	42000	8	0	xmod_abazin
Abdal_(n=2)	1	1	1	38500	34000	2	0	x
Abkhazian_(n=11)	2	0	0	43000	41000	11	1	x
Afro-Emirati_(n=7)	3	2	2	24500	54400	7	0	x
Afro-Kuwaiti_(n=3)	4	2	2	29300	47900	3	0	x
Afro-Mehri_(n=1)	5	2	2	16500	52000		0	x
Afro-Omani_(n=1)	6	2	2	22600	58000		0	x
Afro-Saudi_(n=61)	7	2	2	21500	39200	61	0	x
Afro-Yemeni_Hadramaut_(n=3)	8	2	2	14500	43300	3	0	x
Afro-Yemeni_Shabwah_(n=2)	8	2	2	14527	43375	2	0	x
Ajam_Bandari_Emirates_(n=10)	9	3	3	26000	50500	10	0	x
Ajam_Emirates_(n=8)	9	3	3	26027	50575	8	0	x
39~(n=29)	10	0	0	42600	46300	29	0	x
Alawite_Syria_(n=4)	11	4	4	35500	36000	4	0	x
Alawite_Turkey_(n=11)	11	4	4	35527	36075	11	0	x
Algerian_Arab_(n=32)	12	5	5	35500	3000	32	0	x
Algerian_Arab_Algiers_(n=24)	12	5	5	35527	3075	24	0	x
Algerian_Arab-Berber_(n=2)	12	5	5	35573	3034	2	0	x
83~(n=8)	12	4	6	35575	2973	8	0	x
Andi_(Ciscaucasian_Profile)_(n=7)	10	0	0	42700	46200	7	0	x
Andi_(Transcaucasian_Profile)_(n=10)	10	0	0	42727	46275	10	0	x
Armenian_Adana_(n=1)	13	0	7	37000	35300		0	x
152~(n=3)	1	0	7	37070	37380	3	0	x
Armenian_Alashkert_(n=4)	13	0	7	40227	44875	4	0	x
Armenian_Amasia_(n=1)	13	0	7	40273	44834		0	x
19~(n=17)	13	0	7	39830	44700	17	0	x
153~(n=22)	13	0	7	39820	46750	22	0	x
Armenian_Artvin_(n=1)	13	0	7	41200	41800		0	x
Armenian_Ashtarak_(n=1)	13	0	7	40173	44725		0	x
Armenian_Bayazet_(n=4)	13	0	7	40127	44766	4	0	x
111~(n=9)	1	0	7	39900	41270	9	0	x
Armenian_Gardman_(n=1)	13	0	7	40125	44827		0	x
Armenian_Gegharkunik_(n=1)	13	0	7	40166	44873		0	x
132~(n=4)	1	0	7	38730	35480	4	0	x
172~(n=2)	1	0	7	38720	37270	2	0	x
Armenian_Halep_(n=1)	13	0	7	40296	44719		0	x
Armenian_Hemshin_(n=8)	13	0	7	40211	44675	8	0	x
Armenian_Iran_(n=6)	13	0	7	40119	44704	6	0	x
Armenian_Istanbul_(n=1)	13	0	7	40075	44789		0	x
Armenian_Kars_(n=1)	13	0	7	40600	43100		0	x
Armenian_Kessab_(n=4)	13	0	7	40104	44881	4	0	x
Armenian_Kharberd_(n=1)	13	0	7	40189	44925		0	x
Armenian_Lebanon_(n=60)	13	0	7	40347	44885	60	0	x
Armenian_Lori_(n=5)	13	0	7	40364	44756	5	0	x
Armenian_Mush_(n=6)	13	0	7	40285	44653	6	0	x
173~(n=2)	14	0	7	38450	47070	2	0	x
Armenian_Peria_(n=1)	13	0	7	40053	44715		0	x
Armenian_Sasun_(n=5)	13	0	7	40036	44844	5	0	x
Armenian_Sebastia_(n=2)	13	0	7	40115	44947	2	0	x
Armenian_Shamakhi_(n=2)	13	0	7	40244	44964	2	0	x
47~(n=14)	13	0	7	39510	46330	14	0	x
Armenian_Tigranakert_(Diyarbakir)_(n=2)	13	0	7	40376	44676	2	0	x
98~(n=9)	1	0	7	37160	38800	9	0	x
Armenian_Van_(n=4)	13	0	7	38500	43400	4	0	x
Armenian_Yerevan_(n=13)	13	0	7	40076	44624	13	0	x
Ashkenazi_Jew_(n=1209)	15	4	6	51000	16000	1209	0	x
Ashkenazi_Jew_Austria_(n=2)	15	4	6	51027	16075	2	0	x
Ashkenazi_Jew_Belarus_(n=15)	15	4	6	51073	16034	15	0	x
Ashkenazi_Jew_France_(n=8)	15	4	6	51075	15973	8	0	x
Ashkenazi_Jew_Germany_(n=10)	15	4	6	51034	15927	10	0	x
Ashkenazi_Jew_Latvia_(n=2)	15	4	6	50973	15925	2	0	x
Ashkenazi_Jew_Lithuania_(n=11)	15	4	6	50927	15966	11	0	x
Ashkenazi_Jew_Romania_(n=2)	15	4	6	50925	16027	2	0	x
Ashkenazi_Jew_Russia_(n=10)	15	4	6	50966	16073	10	0	x
Ashkenazi_Jew_Ukraine_(n=24)	15	4	6	51081	16096	24	0	x
Assyrian_Armenia_(n=5)	16	4	8	36600	43200	5	0	x
Assyrian_Chaldean_Catholic_Iraq_(n=7)	16	4	8	36627	43275	7	0	x
Assyrian_Iran_Urmia_(n=2)	16	4	8	36673	43234	2	0	x
Assyrian_Iraq_(n=20)	16	4	8	36675	43173	20	0	x
Assyrian_Syriac_Orthodox_Syria_(n=3)	16	4	8	36634	43127	3	0	x
Assyrian_Syriac_Orthodox_Turkey_Tur_Abdin_(n=15)	16	4	8	36573	43125	15	0	x
Assyrian_Turkey_Hakkari_(n=14)	16	4	8	36527	43166	14	0	x
Avar_(n=43)	10	0	0	42500	46600	43	0	x
Azeri_Armenia_(n=2)	17	1	9	40300	47600	2	0	x
Azeri_Azerbaijan_(n=6)	17	1	9	40327	47675	6	0	x
Azeri_Azerbaijan_Aghjabadi_(n=9)	17	1	9	40373	47634	9	0	x
Azeri_Azerbaijan_Aghstafa_(n=3)	17	1	9	40375	47573	3	0	x
Azeri_Azerbaijan_Baku_(n=1)	17	1	9	40334	47527		0	x
Azeri_Azerbaijan_Balakan_(n=1)	17	1	9	40273	47525		0	x
Azeri_Azerbaijan_Dashkasan_(n=1)	17	1	9	40227	47566		0	x
Azeri_Azerbaijan_Gabala_(n=21)	17	1	9	40225	47627	21	0	x
Azeri_Azerbaijan_Jalilabad_(n=1)	17	1	9	40266	47673		0	x
Azeri_Azerbaijan_Karabakh_(n=6)	17	1	9	40381	47696	6	0	x
Azeri_Azerbaijan_Nakhchivan_(n=2)	17	1	9	39200	45400	2	0	x
Azeri_Azerbaijan_Qakh_(n=1)	17	1	9	40425	47611		0	x
Azeri_Azerbaijan_Qazax_(n=5)	17	1	9	40396	47519	5	0	x
Azeri_Azerbaijan_Sabirabad_(n=1)	17	1	9	40311	47475		0	x
Azeri_Azerbaijan_Shaki_(n=8)	17	1	9	40219	47504	8	0	x
Azeri_Azerbaijan_Shamkir_(n=4)	17	1	9	40175	47589	4	0	x
Azeri_Azerbaijan_Zagatala_(n=1)	17	1	9	40204	47681		0	x
Azeri_Dagestan_(n=27)	17	1	9	40289	47725	27	0	x
Azeri_Georgia_(n=8)	17	1	9	40447	47685	8	0	x
Azeri_Iran_(n=14)	17	1	9	40464	47556	14	0	x
Azeri_Iran_Ardabil_(n=18)	17	1	9	40385	47453	18	0	x
Azeri_Iran_East_Azerbaijan_Bostanabad_(n=1)	17	1	9	40256	47436		0	x
Azeri_Iran_East_Azerbaijan_Hashtrud_(n=1)	17	1	9	40153	47515		0	x
Azeri_Iran_East_Azerbaijan_Mianeh_(n=3)	17	1	9	40136	47644	3	0	x
Azeri_Iran_East_Azerbaijan_Tabriz_(n=6)	17	1	9	38100	46300	6	0	x
Azeri_Iran_Hamadan_(n=1)	17	1	9	40215	47747		0	x
Azeri_Iran_Tehran_(n=9)	17	1	9	35700	51400	9	0	x
Azeri_Iran_West_Azerbaijan_Maku_(n=2)	17	1	9	40344	47764	2	0	x
Azeri_Iran_West_Azerbaijan_Takab_(n=1)	17	1	9	40512	47637		0	x
Azeri_Iran_Zanjan_(n=5)	17	1	9	40476	47476	5	0	x
Azeri_Turkey_Igdir_(n=7)	17	1	9	40337	47388	7	0	x
Azeri_Turkey_Kars_(n=9)	17	1	9	40627	43175	9	0	x
Bagvalal_(n=16)	10	0	0	42500	46100	16	0	x
133~(n=34)	18	1	9	43400	43300	34	0	x
Balochi_Iran_(n=5)	19	3	10	28500	65100	5	2	x
Balochi_Pakistan_(n=17)	19	3	10	28527	65175	17	2	x
Balochi_Pakistan_(Siddi-Mixed)_(n=3)	19	3	10	28573	65134	3	2	x
Bedouin_Algeria_(n=3)	20	2	2	30500	36500	3	2	x
Bedouin_Jordan_(n=4)	20	2	2	30527	36575	4	2	x
Bedouin_Jordan_(African-Mixed)_(n=4)	20	2	2	30573	36534	4	2	x
Bedouin_Libya_(n=6)	20	2	2	30575	36473	6	2	x
Bedouin_Negev_(n=18)	20	2	2	30534	36427	18	2	x
Bedouin_Negev_(African-Mixed)_(n=9)	20	2	2	30473	36425	9	2	x
Bedouin_Sinai_(n=3)	20	2	2	30427	36466	3	2	x
Bedouin_Sudan_Rashaida_(n=20)	20	2	2	30425	36527	20	2	x
Bedouin_Syria_(n=14)	20	2	2	30466	36573	14	2	x
Bedouin_Syria_(African-Mixed)_(n=7)	20	2	2	30581	36596	7	2	x
Berber_Algeria_Gourara_Timimoun_(n=6)	21	5	5	32000	-4500	6	2	x
Berber_Algeria_Mozabite_(n=25)	21	5	5	32027	-4425	25	2	x
Berber_Algeria_Ouarsenis_Zenati_(n=1)	21	5	5	32073	-4466		2	x
Berber_Algeria_Shawiya_(n=8)	21	5	5	32075	-4527	8	2	x
Berber_Algeria_Tuareg_(n=1)	21	5	5	32034	-4573		2	x
Berber_Egypt_Hawwara_(n=3)	21	5	5	31973	-4575	3	2	x
Berber_Mali_Tuareg_(n=4)	21	5	5	31927	-4534	4	2	x
Berber_Morocco_Central_Atlas_Tamazight_(n=7)	21	5	5	31925	-4473	7	2	x
Berber_Morocco_Central_Atlas_Tamazight_Errachidia_(n=13)	21	5	5	31966	-4427	13	2	xmod_berber_morocco_central_atlas_tamazight_errac
Berber_Morocco_Central_Atlas_Tamazight_Fez-Meknes_(n=1)	21	5	5	32081	-4404		2	xmod_berber_morocco_central_atlas_tamazight_fez_m
Berber_Morocco_Central_Atlas_Tamazight_Ifrane_(n=5)	21	5	5	32125	-4489	5	2	xmod_berber_morocco_central_atlas_tamazight_ifran
Berber_Morocco_Eastern_Middle_Atlas_Tamazight_(n=3)	21	5	5	32096	-4581	3	2	xmod_berber_morocco_eastern_middle_atlas_tamazigh
Berber_Morocco_Riffian_(n=29)	21	5	5	32011	-4625	29	2	x
Berber_Morocco_Shilha_(n=21)	21	5	5	31919	-4596	21	2	x
Berber_Morocco_Shilha_Ait_Atta_(n=6)	21	5	5	31875	-4511	6	2	x
Berber_Morocco_Shilha_Ouarzazate_(n=6)	21	5	5	31904	-4419	6	2	x
Berber_Morocco_Shilha_Tiznit_(n=11)	21	5	5	31989	-4375	11	2	x
Berber_Morocco_Shilha_Tiznit_(Hartani/Gnawa-Mixed)_(n=1)	21	5	5	32147	-4415		2	xmod_berber_morocco_shilha_tiznit_hartani_gnawa_m
Berber_Tunisia_East_Zenati_Chenini_(n=18)	21	5	5	32164	-4544	18	2	x
Berber_Tunisia_East_Zenati_Djerba_(n=3)	21	5	5	32085	-4647	3	2	x
Berber_Tunisia_East_Zenati_Matmata_(n=13)	21	5	5	31956	-4664	13	2	x
Berber_Tunisia_East_Zenati_Sened_(n=17)	21	5	5	31853	-4585	17	2	x
Berber_Tunisia_East_Zenati_Tamezret_(n=10)	21	5	5	31836	-4456	10	2	x
Berber_Tunisia_East_Zenati_Zraoua_(n=15)	21	5	5	31915	-4353	15	2	x
Bezhta_(n=15)	10	0	0	42100	46100	15	0	x
Bitlisi_Arab_(n=2)	1	1	1	38400	42100	2	0	x
Botlikh_(n=15)	10	0	0	42773	46234	15	0	x
16~(n=31)	22	4	6	39800	64400	31	0	x
Chamalal_(n=11)	10	0	0	42500	46000	11	0	x
113~(n=16)	23	0	0	43300	45700	16	1	x
Circassian_Adyghe_(n=33)	24	0	0	44600	40100	33	2	x
Circassian_Kabardian_(n=39)	24	0	0	44627	40175	39	2	x
Cochin_Jew_(n=21)	25	4	6	9950	76260	21	0	x
Cochin_Jew_(Mizrahi-Mixed)_(n=2)	25	4	6	9977	76335	2	0	x
Cypriot_Arab_Maronite_(n=2)	26	4	4	35150	33350	2	0	x
Dargin_(n=11)	10	0	0	42400	47400	11	0	x
Druze_Israel_(n=42)	27	4	4	33000	35600	42	2	x
Druze_Lebanon_(n=26)	27	4	4	33027	35675	26	2	x
Egyptian_Arab_Muslim_(Afro-Arab-Mixed)_(n=2)	28	5	11	27000	31000	2	0	x
Egyptian_Arab_Muslim_(Nubian/Sudanese-Mixed)_(n=1)	28	5	11	27027	31075		0	x
Egyptian_Arab_Muslim_Alexandria_(n=5)	28	5	11	27073	31034	5	0	x
Egyptian_Arab_Muslim_Beheira_(n=2)	28	5	11	27075	30973	2	0	x
Egyptian_Arab_Muslim_Cairo_(n=4)	28	5	11	27034	30927	4	0	x
Egyptian_Arab_Muslim_Dakahlia_(n=12)	28	5	11	26973	30925	12	0	x
Egyptian_Arab_Muslim_Gharbia_(n=5)	28	5	11	26927	30966	5	0	x
Egyptian_Arab_Muslim_Giza_(n=2)	28	5	11	26925	31027	2	0	x
Egyptian_Arab_Muslim_Kafr_El_Sheikh_(n=1)	28	5	11	26966	31073		0	x
Egyptian_Arab_Muslim_Qalyubia_(n=2)	28	5	11	27081	31096	2	0	x
Egyptian_Arab_Muslim_Sharqia_(n=3)	28	5	11	27125	31011	3	0	x
Egyptian_Copt_Sudan_(n=11)	28	5	11	27096	30919	11	0	x
Emirati_Arab_(Afro-Arab-Mixed)_(n=26)	3	2	2	24400	54400	26	0	x
Emirati_Arab_(Ajam-Mixed)_(n=2)	3	2	2	24427	54475	2	0	x
Emirati_Arab_(Arabian_Profile)_(n=64)	3	2	2	24473	54434	64	0	x
Emirati_Arab_(Mesopotamian_Arab_Profile)_(n=14)	3	2	2	24475	54373	14	0	x
Emirati_Arab_(South_Asian-Mixed)_(n=7)	3	2	2	24434	54327	7	0	x
Emirati_Arab_(South_Asian+Afro-Arab-Mixed)_(n=12)	3	2	2	24373	54325	12	0	x
Gagauz	29	1	9	46300	28700	0	0	x
Georgian_Adjarian_(n=3)	30	0	7	42100	43700	3	0	x
Georgian_Gurian_(n=3)	30	0	7	41930	42010	3	0	x
Georgian_Javakhian_(n=1)	30	0	7	42173	43734		0	x
52~(n=14)	30	4	6	42175	43673	14	0	x
Georgian_Kakhetian_(n=5)	30	0	7	41650	45690	5	0	x
Georgian_Kartlian_(n=6)	30	0	7	41980	44110	6	0	x
Georgian_Khevsurian_(n=4)	30	0	7	42550	45000	4	0	x
Georgian_Lechkhumian_(n=1)	30	0	7	42025	43727		0	x
Georgian_Meskhian_(n=1)	30	0	7	42066	43773		0	x
Georgian_Meskhian_Catholic_(n=5)	30	0	7	42181	43796	5	0	x
Georgian_Mtiuletian_(n=1)	30	0	7	42225	43711		0	x
Georgian_Northeast_(n=2)	30	0	7	42196	43619	2	0	x
Georgian_Rachan_(n=1)	30	0	7	42111	43575		0	x
Georgian_Tbilisi_(n=9)	30	0	7	42019	43604	9	0	x
Georgian_Tushetian_(n=5)	30	0	7	42380	45630	5	0	x
53~(n=10)	30	0	7	42004	43781	10	0	x
Gilak_(n=6)	14	3	3	37300	49600	6	0	x
Godoberi_(n=18)	10	0	0	42600	46200	18	0	x
Hartani_Arab_Algeria_Algiers_(n=2)	31	5	5	30500	-6500	2	0	x
Hartani_Arab_Western_Sahara_(n=1)	31	5	5	30527	-6425		0	x
Hartani_Berber_(Gourara)_Algeria_Timimoun_(n=10)	31	5	5	30573	-6466	10	0	x
Hartani_Berber_(Mozabite)_Algeria_(n=3)	31	5	5	30575	-6527	3	0	x
Hartani/Gnawa_Arab_Morocco_Casablanca_(n=1)	31	5	5	31000	-7500		0	x
Hartani/Gnawa_Arab_Morocco_Errachidia_(n=2)	31	5	5	31027	-7425	2	0	x
Hartani/Gnawa_Berber_(Central_Atlas_Tamazight)_Morocco_Errachidia_(n=1)	31	5	5	31073	-7466		0	xmod_hartani_gnawa_berber_central_atlas_tamazight
Hartani/Gnawa_Berber_(Central_Atlas_Tamazight)_Morocco_Fez-Meknes_(n=2)	31	5	5	31075	-7527	2	0	xmod_hartani_gnawa_berber_central_atlas_tama_2
Hartani/Gnawa_Berber_(Shilha)_Morocco_Ouarzazate_(n=6)	31	5	5	31034	-7573	6	0	xmod_hartani_gnawa_berber_shilha_morocco_ouarzaza
Hartani/Gnawa_Berber_(Shilha)_Morocco_Tiznit_(n=2)	31	5	5	30973	-7575	2	0	x
Hatayan_Arab_Muslim_Sunni_(n=1)	1	1	1	36400	36200		0	x
20~(n=17)	10	0	0	42200	46000	17	0	x
21~(n=17)	10	0	0	42100	46200	17	0	x
Ingush_(n=10)	32	0	0	43200	44800	10	0	x
206~(n=8)	14	4	8	31300	48700	8	0	x
29~(n=15)	14	4	6	33500	51800	15	0	x
Iraqi_Arab_(Mesopotamian_Arab_Profile)_(n=22)	33	4	8	33300	44400	22	0	x
Iraqi_Arab_(South_Asian+Afro-Arab-Mixed)_(n=2)	33	4	8	33327	44475	2	0	x
Iraqi_Arab_(Syrio-Mesopotamian_Arab_Profile)_(n=15)	33	4	8	33373	44434	15	0	x
Iraqi_Arab_Anbar_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	33	4	8	33375	44373	2	0	xmod_iraqi_arab_anbar_syrio_mesopotamian_arab_pro
Iraqi_Arab_Babylon_(Syrio-Mesopotamian_Arab_Profile)_(n=1)	33	4	8	33334	44327		0	xmod_iraqi_arab_babylon_syrio_mesopotamian_arab_p
Iraqi_Arab_Baghdad_(Mesopotamian_Arab_Profile)_(n=3)	33	4	8	33273	44325	3	0	x
Iraqi_Arab_Basra_(Mesopotamian_Arab_Profile)_(n=3)	33	4	8	33227	44366	3	0	x
Iraqi_Arab_Dhi_Qar_(Mesopotamian_Arab_Profile)_(n=1)	33	4	8	33225	44427		0	x
Iraqi_Arab_Maysan_(Mesopotamian_Arab_Profile)_(n=1)	33	4	8	33266	44473		0	x
Iraqi_Arab_Najaf_(Irano-Mesopotamian_Profile)_(n=1)	33	4	8	33381	44496		0	x
Iraqi_Arab_Najaf_(Mesopotamian_Arab_Profile)_(n=1)	33	4	8	33425	44411		0	x
Iraqi_Arab_Nineveh_(Syrio-Mesopotamian_Arab_Profile)_(n=4)	33	4	8	33396	44319	4	0	xmod_iraqi_arab_nineveh_syrio_mesopotamian_arab_p
Iraqi_Arab_Saladin_(Irano-Mesopotamian_Profile)_(n=2)	33	4	8	33311	44275	2	0	xmod_iraqi_arab_saladin_irano_mesopotamian_profil
Iraqi_Arab_Saladin_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	33	4	8	33219	44304	2	0	xmod_iraqi_arab_saladin_syrio_mesopotamian_arab_p
Iraqi_Arab_South_(Afro-Arab-Mixed)_(n=1)	33	4	8	33175	44389		0	x
Iraqi_Arab_South_(Mesopotamian_Arab_Profile)_(n=4)	33	4	8	33204	44481	4	0	x
Iraqi_Arab_West_(Irano-Mesopotamian_Profile)_(n=1)	33	4	8	33289	44525		0	x
Iraqi_Arab_West_(Mesopotamian_Pre-Islamic_Profile)_(n=1)	33	4	8	33447	44485		0	xmod_iraqi_arab_west_mesopotamian_pre_islamic_pro
67~(n=11)	33	4	6	33464	44356	11	0	x
Italki_Jew_(n=9)	34	4	6	41900	12500	9	0	x
Jordanian_Arab_Christian_(n=18)	35	4	4	31500	36200	18	0	x	0
Jordanian_Arab_Muslim_(n=42)	35	4	4	31527	36275	42	0	x	0
92~(n=8)	10	0	0	42100	47800	8	0	x
30~(n=29)	0	1	9	43700	42000	29	0	x
Karaite_Jew_Egypt_(n=2)	36	4	6	45000	34000	2	0	x
Karaite_Jew_Iraq_(n=1)	36	4	6	45027	34075		0	x
Karapapakh_Turkey_Ardahan_(n=1)	37	1	9	40800	43800		0	x
Karapapakh_Turkey_Igdir_(n=1)	37	1	9	40827	43875		0	x
Karapapakh_Turkey_Kars_(n=3)	37	1	9	40673	43134	3	0	x
Karata_(Ciscaucasian_Profile)_(n=8)	10	0	0	42627	46375	8	0	x
Karata_(Transcaucasian_Profile)_(n=10)	10	0	0	42673	46334	10	0	x
Khorasani_Turk_(n=2)	14	1	9	36300	59600	2	0	x
Kubachi_(n=6)	10	0	0	42100	47600	6	0	x
8~(n=29)	10	1	9	43100	47300	29	0	x
Kurdish_Feyli_(n=8)	38	3	3	37000	43000	8	0	x
Kurdish_Iran_Kermanshah_(n=3)	38	3	3	34310	47060	3	0	x
Kurdish_Iraq_(n=7)	38	3	3	37027	43075	7	0	x
124~(n=8)	38	4	6	37073	43034	8	0	x
Kurdish_Kurmanji_Azerbaijan_(n=3)	38	3	3	37075	42973	3	0	x
Kurdish_Kurmanji_Iran_West_Azerbaijan_Urmia_(n=2)	38	3	3	37034	42927	2	0	x
Kurdish_Kurmanji_Iraq_Duhok_(n=6)	38	3	3	36973	42925	6	0	x
Kurdish_Kurmanji_Syria_(n=1)	38	3	3	36927	42966		0	x
Kurdish_Kurmanji_Syria_Afrin_(n=16)	38	3	3	36925	43027	16	0	x
Kurdish_Kurmanji_Syria_Al-Hasakah_(n=6)	38	3	3	36966	43073	6	0	x
Kurdish_Kurmanji_Syria_Qamishli_(n=9)	38	3	3	37081	43096	9	0	x
Kurdish_Kurmanji_Turkey_(n=21)	38	3	3	37125	43011	21	0	x
Kurdish_Kurmanji_Turkey_Adiyaman_(n=4)	38	3	3	37096	42919	4	0	x
Kurdish_Kurmanji_Turkey_Ankara_(n=4)	38	3	3	39900	32800	4	0	x
Kurdish_Kurmanji_Turkey_Ardahan_(n=2)	38	3	3	37011	42875	2	0	x
Kurdish_Kurmanji_Turkey_Bingol_(n=3)	38	3	3	36919	42904	3	0	x
Kurdish_Kurmanji_Turkey_Bitlis_(n=4)	38	3	3	36875	42989	4	0	x
Kurdish_Kurmanji_Turkey_Corum_(n=5)	38	3	3	40500	34900	5	0	x
Kurdish_Kurmanji_Turkey_Dersim_(n=9)	38	3	3	36904	43081	9	0	x
Kurdish_Kurmanji_Turkey_Diyarbakir_(n=9)	38	3	3	37900	40200	9	0	x
Kurdish_Kurmanji_Turkey_Elazig_(n=6)	38	3	3	38700	39200	6	0	x
Kurdish_Kurmanji_Turkey_Erzincan_(n=5)	38	3	3	36989	43125	5	0	x
Kurdish_Kurmanji_Turkey_Gumushane_(n=5)	38	3	3	37147	43085	5	0	x
Kurdish_Kurmanji_Turkey_Hakkari_(n=3)	38	3	3	37164	42956	3	0	x
Kurdish_Kurmanji_Turkey_Igdir_(n=3)	38	3	3	37085	42853	3	0	x
Kurdish_Kurmanji_Turkey_Kahramanmaras_(n=23)	38	3	3	36956	42836	23	0	x
Kurdish_Kurmanji_Turkey_Kars_(n=1)	38	3	3	40675	43073		0	x
Kurdish_Kurmanji_Turkey_Kayseri_(n=7)	38	3	3	38700	35500	7	0	x
Kurdish_Kurmanji_Turkey_Konya_(n=29)	38	3	3	37900	32500	29	0	x
Kurdish_Kurmanji_Turkey_Malatya_(n=24)	38	3	3	38400	38300	24	0	x
Kurdish_Kurmanji_Turkey_Mardin_(n=21)	38	3	3	37300	40700	21	0	x
Kurdish_Kurmanji_Turkey_Sanliurfa_(n=8)	38	3	3	37200	38800	8	0	x
Kurdish_Kurmanji_Turkey_Siirt_(n=2)	38	3	3	36853	42915	2	0	x
Kurdish_Kurmanji_Turkey_Sivas_(n=7)	38	3	3	39700	37000	7	0	x
Kurdish_Kurmanji_Turkey_Van_(n=3)	38	3	3	36836	43044	3	0	x
Kurdish_Sorani_Iran_Kermanshah_(n=2)	38	3	3	34337	47135	2	0	x
Kurdish_Sorani_Iran_Kordestan_(n=6)	38	3	3	36915	43147	6	0	x
Kurdish_Sorani_Iran_West_Azerbaijan_(n=8)	38	3	3	37044	43164	8	0	x
Kurdish_Sorani_Iraq_Erbil_(n=6)	38	3	3	37212	43037	6	0	x
Kurdish_Sorani_Iraq_Kirkuk_(n=2)	38	3	3	37176	42876	2	0	x
Kurdish_Sorani_Iraq_Sulaymaniyah_(n=13)	38	3	3	37037	42788	13	0	x
Kurdish_Turkey_(n=4)	38	3	3	36876	42824	4	0	x
Kurdish_Turkey_Dersim_(n=6)	38	3	3	36788	42963	6	0	x
Kurdish_Zaza_(n=10)	38	3	3	36824	43124	10	0	x
Kurdish_Zaza_Bingol_(n=5)	38	3	3	36963	43212	5	0	x
Kurdish_Zaza_Dersim_(n=21)	38	3	3	37124	43176	21	0	x
Kurdish_Zaza_Diyarbakir_(n=8)	38	3	3	37927	40275	8	0	x
Kurdish_Zaza_Elazig_(n=8)	38	3	3	38727	39275	8	0	x
Kurdish_Zaza_Erzincan_(n=9)	38	3	3	37216	42961	9	0	x
Kurdish_Zaza_Mardin_(n=2)	38	3	3	37327	40775	2	0	x
Kurdish_Zaza_Mus_(n=2)	38	3	3	37125	42819	2	0	x
Kurdish_Zaza_Sanliurfa_(n=3)	38	3	3	37227	38875	3	0	x
Kuwaiti_Arab_(n=2)	4	2	2	29327	47975	2	0	x
Kuwaiti_Arab_(Afro-Arab-Mixed)_(n=2)	4	2	2	29373	47934	2	0	x
Kuwaiti_Arab_Al-Awazem_(n=4)	4	2	2	29375	47873	4	0	x
Lak_(n=54)	10	0	0	42200	47100	54	0	x
Lak_Iran_(n=3)	10	0	0	42227	47175	3	0	x
Lak_Turkey_(n=3)	10	0	0	42273	47134	3	0	x
Laz_(n=23)	39	0	7	41200	41300	23	0	x
Lebanese_Arab_Christian_Dinniyeh_(n=52)	40	4	4	33900	35800	52	0	x
Lebanese_Arab_Christian_Greek_Orthodox_(n=2)	40	4	4	33927	35875	2	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Akkar_(n=2)	40	4	4	33973	35834	2	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Beirut_(n=43)	40	4	4	33975	35773	43	0	xmod_lebanese_arab_christian_greek_orthodox_beiru
Lebanese_Arab_Christian_Greek_Orthodox_Koura_(n=74)	40	4	4	33934	35727	74	0	x
Lebanese_Arab_Christian_Greek_Orthodox_Zgharta_(n=1)	40	4	4	33873	35725		0	xmod_lebanese_arab_christian_greek_orthodox_zghar
Lebanese_Arab_Christian_Maronite_(n=11)	40	4	4	33827	35766	11	0	x
Lebanese_Arab_Muslim_(n=12)	40	4	4	33825	35827	12	0	x
Lebanese_Arab_Muslim_Shia_(n=11)	40	4	4	33866	35873	11	0	x
Lebanese_Arab_Muslim_Shia_Baalbek_(n=1)	40	4	4	33981	35896		0	x
Lebanese_Arab_Muslim_Shia_Beirut_(n=29)	40	4	4	34025	35811	29	0	x
Lebanese_Arab_Muslim_Shia_Beirut_(Afro-Arab-Mixed)_(n=1)	40	4	4	33996	35719		0	xmod_lebanese_arab_muslim_shia_beirut_afro_arab_m
Lebanese_Arab_Muslim_Shia_Hermel_(n=1)	40	4	4	33911	35675		0	x
Lebanese_Arab_Muslim_Shia_Nabatieh_(n=2)	40	4	4	33819	35704	2	0	x
Lebanese_Arab_Muslim_Sunni_Baabda_(n=1)	40	4	4	33775	35789		0	x
Lebanese_Arab_Muslim_Sunni_Beirut_(n=33)	40	4	4	33804	35881	33	0	x
Lebanese_Arab_Muslim_Sunni_Beirut_(Afro-Arab-Mixed)_(n=5)	40	4	4	33889	35925	5	0	xmod_lebanese_arab_muslim_sunni_beirut_afro_arab_
Lebanese_Arab_Muslim_Sunni_Dinniyeh_(n=6)	40	4	4	34047	35885	6	0	x
Lebanese_Arab_Muslim_Sunni_Koura_(n=2)	40	4	4	34064	35756	2	0	x
Lebanese_Arab_Muslim_Sunni_Tripoli_(n=9)	40	4	4	33985	35653	9	0	x
Lebanese_Arab_Muslim_Sunni_Western_Bekaa_(n=1)	40	4	4	33856	35636		0	x
Lebanese_Arab_Muslim_Sunni_Zgharta_(n=2)	40	4	4	33753	35715	2	0	x
Lezgin_(n=5)	10	0	0	41600	48000	5	1	x
Libyan_Arab_(n=21)	41	5	5	31500	15500	21	0	x
Libyan_Arab_(Shwashin-Mixed)_(n=1)	41	5	5	31527	15575		0	x
Libyan_Arab_Misrata_(n=3)	41	5	5	31573	15534	3	0	x
Libyan_Arab_Tripoli_(n=4)	41	5	5	31575	15473	4	0	x
48~(n=13)	41	4	6	31534	15427	13	0	x
Lur_(n=17)	14	3	3	33500	48500	17	0	x
Makrani_(n=5)	19	3	10	26000	63500	5	2	x
Makrani_(Siddi-Mixed)_(n=4)	19	3	10	26027	63575	4	2	x
160~(n=4)	33	4	8	31500	47400	4	0	x
Mardini_Arab_(Mardelli)_(n=18)	1	1	1	37373	40734	18	0	x
Mazandarani_(n=13)	14	3	3	36500	52500	13	0	x
Mhallami_(n=12)	1	1	1	37400	41300	12	0	x
Mingrelian_(n=2)	30	0	7	42500	42000	2	0	x
Mingrelian_Abasha_(n=16)	30	0	7	42527	42075	16	0	x
Mingrelian_Akhalsopeli_(n=7)	30	0	7	42573	42034	7	0	x
Mingrelian_Chkhorotsqu_(n=29)	30	0	7	42575	41973	29	0	x
Mingrelian_Didi-Chqoni_(n=6)	30	0	7	42534	41927	6	0	x
Mingrelian_Jgali_(n=16)	30	0	7	42473	41925	16	0	x
Mingrelian_Jvari_(n=25)	30	0	7	42427	41966	25	0	x
Mingrelian_Khabume_(n=16)	30	0	7	42425	42027	16	0	x
Mingrelian_Kheta_(n=9)	30	0	7	42466	42073	9	0	x
Mingrelian_Khobi_(n=23)	30	0	7	42581	42096	23	0	x
Mingrelian_Kurzu_(n=7)	30	0	7	42625	42011	7	0	x
Mingrelian_Letsurtsume_(n=20)	30	0	7	42596	41919	20	0	x
Mingrelian_Lia_(n=6)	30	0	7	42511	41875	6	0	x
Mingrelian_Martvili_(n=28)	30	0	7	42419	41904	28	0	x
Mingrelian_Mukhuri_(n=12)	30	0	7	42375	41989	12	0	x
Mingrelian_Nojikhevi_(n=8)	30	0	7	42404	42081	8	0	x
Mingrelian_Nokalakevi_(n=9)	30	0	7	42489	42125	9	0	x
Mingrelian_Norio_(n=5)	30	0	7	42647	42085	5	0	x
Mingrelian_Nosiri_(n=16)	30	0	7	42664	41956	16	0	x
Mingrelian_Obuji_(n=16)	30	0	7	42585	41853	16	0	x
Mingrelian_Poti_(n=11)	30	0	7	42456	41836	11	0	x
Mingrelian_Potskhoetseri_(n=10)	30	0	7	42353	41915	10	0	x
Mingrelian_Salkhino_(n=6)	30	0	7	42336	42044	6	0	x
Mingrelian_Senaki_(n=19)	30	0	7	42415	42147	19	0	x
Mingrelian_Sujuna_(n=8)	30	0	7	42544	42164	8	0	x
Mingrelian_Taleri_(n=7)	30	0	7	42712	42037	7	0	x
Mingrelian_Tbilisi_(n=2)	30	0	7	42676	41876	2	0	x
Mingrelian_Teklati_(n=12)	30	0	7	42537	41788	12	0	x
Mingrelian_Tsalenjikha_(n=38)	30	0	7	42376	41824	38	0	x
Mingrelian_Zana_(n=6)	30	0	7	42288	41963	6	0	x
Mingrelian_Zugdidi_(n=58)	30	0	7	42324	42124	58	0	x
Moroccan_Arab_Casablanca_(n=9)	31	5	5	32500	-6000	9	0	x
Moroccan_Arab_Errachidia_(n=2)	31	5	5	32527	-5925	2	0	x
Moroccan_Arab_Fassi_(n=7)	31	5	5	32573	-5966	7	0	x
Moroccan_Arab_Jebala_(n=3)	31	5	5	32575	-6027	3	0	x
Moroccan_Arab_Jebala_Chefchaouen_(n=8)	31	5	5	32534	-6073	8	0	x
Moroccan_Arab_Morisco_Tetouan_(n=3)	31	5	5	32473	-6075	3	0	x
Moroccan_Arab_Oujda_(n=4)	31	5	5	32427	-6034	4	0	x
Moroccan_Arab_Zagora_(n=2)	31	5	5	32425	-5973	2	0	x
Moroccan_Arab-Berber_(n=3)	31	5	5	32466	-5927	3	0	x
105~(n=28)	31	4	6	32581	-5904	28	0	x
Moroccan_Jew_(Toshav-Shifted)_(n=1)	31	4	6	32625	-5989		0	x
190~(n=5)	42	4	6	42000	48200	5	0	x
Mountain_Jew_Chechnya_(n=1)	42	4	6	42027	48275		0	x
Mountain_Jew_Ciscaucasia_(n=2)	42	4	6	42073	48234	2	0	x
17~(n=16)	42	4	6	42075	48173	16	0	x
Mountain_Jew_Kabardino-Balkaria_(n=1)	42	4	6	42034	48127		0	x
Mumbai_Jew_(n=6)	43	4	6	19100	72900	6	0	x
Nuristani_(n=4)	44	3	10	35300	70900	4	0	x
Omani_Arab_(n=2)	6	2	2	22600	57500	2	0	x
Ossetian_North_Ossetia_(n=12)	45	3	10	43000	44700	12	1	x
Palestinian_Arab_Christian_(n=24)	46	4	4	31900	35200	24	2	x
Palestinian_Arab_Muslim_(African-Mixed)_(n=23)	46	4	4	31927	35275	23	2	x
Palestinian_Arab_Muslim_Gaza_(n=4)	46	4	4	31973	35234	4	2	x
Palestinian_Arab_Muslim_Gaza_(African-Mixed)_(n=4)	46	4	4	31975	35173	4	2	x
Pamiri_Ishkashim_(n=8)	47	3	10	37500	71800	8	0	x
Pamiri_Rushan_(n=8)	47	3	10	37527	71875	8	0	x
107~(n=50)	47	3	10	37573	71834	50	0	x
Pamiri_Shugnan_(n=8)	47	3	10	37575	71773	8	0	x
5~(n=30)	48	3	10	19127	72975	30	0	x
10~(n=23)	48	3	10	19173	72934	23	0	x
Pashayi_(n=2)	44	3	10	34900	70300	2	0	x
Pashtun_Afghanistan_Baghlan_(n=14)	49	3	10	33900	70500	14	2	x
Pashtun_Afghanistan_Kabul_(n=2)	49	3	10	33927	70575	2	2	x
Pashtun_Afghanistan_Kandahar_(n=2)	49	3	10	33973	70534	2	2	x
Pashtun_Afghanistan_Kunduz_(n=21)	49	3	10	33975	70473	21	2	x
161~(n=2)	49	3	10	33934	70427	2	2	x
Pashtun_Bettani_(n=7)	49	3	10	33873	70425	7	2	x
Pashtun_Durrani_(n=13)	49	3	10	33827	70466	13	2	x
Pashtun_Gandapur_(n=2)	49	3	10	33825	70527	2	2	x
Pashtun_Ghilji_(n=17)	49	3	10	33866	70573	17	2	x
Pashtun_Ghoryakhel_(n=5)	49	3	10	33981	70596	5	2	x
Pashtun_India_Madhya_Pradesh_(n=2)	49	3	10	34025	70511	2	2	x
Pashtun_India_Uttar_Pradesh_(n=5)	49	3	10	33996	70419	5	2	x
Pashtun_India_Uttarakhand_(n=1)	49	3	10	33911	70375		2	x
Pashtun_Jadun_(n=1)	49	3	10	33819	70404		2	x
Pashtun_Jafar_(n=1)	49	3	10	33775	70489		2	x
Pashtun_Kakakhel_(n=3)	49	3	10	33804	70581	3	2	x
Pashtun_Kakar_(n=1)	49	3	10	33889	70625		2	x
Pashtun_Karlani_(n=31)	49	3	10	34047	70585	31	2	x
Pashtun_Karlani_Uthmankhel_(n=31)	49	3	10	34064	70456	31	2	x
Pashtun_Kasabgar_Chamar_(n=1)	49	3	10	33985	70353		2	x
Pashtun_Kasabgar_Dum_(n=1)	49	3	10	33856	70336		2	x
Pashtun_Kasabgar_Ingar_(n=2)	49	3	10	33753	70415	2	2	x
Pashtun_Kasabgar_Julaha_(n=1)	49	3	10	33736	70544		2	x
Pashtun_Kasabgar_Kolal_(n=1)	49	3	10	33815	70647		2	x
Pashtun_Kasabgar_Nai_(n=1)	49	3	10	33944	70664		2	x
Pashtun_Kasabgar_Paracha_(n=1)	49	3	10	34112	70537		2	x
Pashtun_Kasabgar_Shah_Khel_(n=1)	49	3	10	34076	70376		2	x
Pashtun_Kasabgar_Teelyan_(n=1)	49	3	10	33937	70288		2	x
Pashtun_Kasabgar_Zargar_(n=2)	49	3	10	33776	70324	2	2	x
Pashtun_Kasi_(n=1)	49	3	10	33688	70463		2	x
Pashtun_Lodi_(n=12)	49	3	10	33724	70624	12	2	x
Pashtun_Mandokhel_(n=1)	49	3	10	33863	70712		2	x
Pashtun_Mashwani_(n=1)	49	3	10	34024	70676		2	x
Pashtun_Mohmand_(n=3)	49	3	10	34116	70461	3	2	x
Pashtun_Pakistan_Kurram_(n=8)	49	3	10	34025	70319	8	2	x
Pashtun_Rodhbari_(n=2)	49	3	10	33861	70284	2	2	x
Pashtun_Safi_(n=6)	49	3	10	33719	70375	6	2	x
Pashtun_Sakzai_(n=1)	49	3	10	33684	70539		2	x
Pashtun_Sherani_(n=1)	49	3	10	33775	70681		2	x
Pashtun_Shinwari_(n=2)	49	3	10	33939	70716	2	2	x
Pashtun_Syed_(n=2)	49	3	10	34081	70625	2	2	x
Pashtun_Tareen_(n=2)	49	3	10	34090	70389	2	2	x
4~(n=34)	49	3	10	33956	70287	34	2	x
2~(n=41)	49	3	10	33789	70310	41	2	x
Persian_Achomi_(n=1)	14	3	3	32700	51700		0	x
Persian_Bandari_(n=9)	14	3	3	32727	51775	9	0	x
Persian_Fars_Shiraz_(n=13)	14	3	3	29600	52500	13	0	x
Persian_India_Hyderabad_Muslim_Shia_(n=4)	14	3	3	32773	51734	4	0	x
Persian_India_Zoroastrian_(Irani)_(n=1)	14	3	3	32775	51673		0	x
Persian_Iran_Zoroastrian_(n=31)	14	3	3	32734	51627	31	0	x
Persian_Isfahan_(n=6)	14	3	3	32673	51625	6	0	x
Persian_Kerman_(n=18)	14	3	3	30300	57100	18	0	x
Persian_Khorasan_(n=12)	14	3	3	36327	59675	12	0	x
Persian_Khuzestan_(n=2)	14	3	3	31327	48775	2	0	x
Persian_Markazi_(n=1)	14	3	3	32627	51666		0	x
Persian_Qom_(n=1)	14	3	3	32625	51727		0	x
Persian_Semnan_(n=2)	14	3	3	32666	51773	2	0	x
Persian_Sistan_(n=1)	14	3	3	29500	60900		0	x
Persian_Tehran_(n=2)	14	3	3	35727	51475	2	0	x
Persian_Yazd_(n=19)	14	3	3	31900	54400	19	0	x
Qashqai_(n=1)	14	1	9	29800	52300		0	x
Qatari_Arab_(n=3)	50	2	2	25300	51200	3	0	x
Qizilbash_(n=1)	14	3	3	35000	50000		0	x
108~(n=7)	51	4	6	39700	20900	7	0	x
Sabbatean_(Donme)_(n=2)	52	4	6	40600	22900	2	0	x
11~(n=27)	53	5	5	25000	-13000	27	0	x
126~(n=7)	27	4	4	32200	35250	7	0	x
Saudi_Arab_(Afro-Arab-Mixed)_(n=250)	7	2	2	24700	46700	250	0	x
Saudi_Arab_Hejaz_(n=6)	7	2	2	24727	46775	6	0	x
Saudi_Arab_Hejaz_(Afro-Arab-Mixed)_(n=2)	7	2	2	24773	46734	2	0	x
Saudi_Arab_Jizan_(n=4)	7	2	2	24775	46673	4	0	x
Saudi_Arab_Najd_(n=16)	7	2	2	24734	46627	16	0	x
Saudi_Arab_Qatif_(Afro-Arab-Mixed)_(n=5)	7	2	2	24673	46625	5	0	x
Sephardic_Jew_Bulgaria_(n=3)	54	4	6	39500	22000	3	0	x
Sephardic_Jew_Greece_(n=1)	54	4	6	39527	22075		0	x
Sephardic_Jew_Portugal_(Belmonte_Crypto-Jew)_(n=1)	54	4	6	39573	22034		0	x
Shwashin_Arab_Libya_(n=2)	55	5	5	33500	9000	2	0	x
Shwashin_Arab_Tunisia_(n=3)	55	5	5	33527	9075	3	0	x
Shwashin_Arab_Tunisia_Douz_(n=2)	55	5	5	33573	9034	2	0	x
Shwashin_Berber_East_Zenati_Tunisia_Matmata_(n=1)	55	5	5	33575	8973		0	x
Siirti_Arab_(n=2)	1	1	1	37900	41900	2	0	x
Svan_(n=9)	30	0	7	43000	42700	9	0	x
Syrian_Arab_(Afro-Arab-Mixed)_(n=7)	11	4	4	35000	38200	7	0	x
Syrian_Arab_(Mesopotamian_Arab_Profile)_(n=9)	11	4	4	35027	38275	9	0	x
Syrian_Arab_(Syrio-Mesopotamian_Arab_Profile)_(n=27)	11	4	4	35073	38234	27	0	x
Syrian_Arab_Al-Hasakah_(Mesopotamian_Arab_Profile)_(n=6)	11	4	4	35075	38173	6	0	xmod_syrian_arab_al_hasakah_mesopotamian_arab_pro
Syrian_Arab_Al-Hasakah_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	11	4	4	35034	38127	2	0	xmod_syrian_arab_al_hasakah_syrio_mesopotamian_ar
Syrian_Arab_Aleppo_(Afro-Arab-Mixed)_(n=4)	11	4	4	34973	38125	4	0	x
Syrian_Arab_Aleppo_(Irano-Mesopotamian_Profile)_(n=2)	11	4	4	34927	38166	2	0	xmod_syrian_arab_aleppo_irano_mesopotamian_profil
Syrian_Arab_Aleppo_(Levantine_Profile)_(n=11)	11	4	4	34925	38227	11	0	x
Syrian_Arab_Aleppo_(Mesopotamian_Arab_Profile)_(n=2)	11	4	4	34966	38273	2	0	x
Syrian_Arab_Aleppo_(Syrio-Mesopotamian_Arab_Profile)_(n=57)	11	4	4	35081	38296	57	0	xmod_syrian_arab_aleppo_syrio_mesopotamian_arab_p
Syrian_Arab_Christian_Greek_Orthodox_(n=2)	11	4	4	35125	38211	2	0	x
Syrian_Arab_Christian_Maronite_(n=2)	11	4	4	35096	38119	2	0	x
Syrian_Arab_Christian_Melkite_Greek_Catholic_(n=4)	11	4	4	35011	38075	4	0	x
Syrian_Arab_Damascus_(Levantine_Profile)_(n=13)	11	4	4	34919	38104	13	0	x
Syrian_Arab_Damascus_(Syrio-Mesopotamian_Arab_Profile)_(n=7)	11	4	4	34875	38189	7	0	xmod_syrian_arab_damascus_syrio_mesopotamian_arab
Syrian_Arab_Daraa_(Levantine_Profile)_(n=5)	11	4	4	34904	38281	5	0	x
Syrian_Arab_Deir_ez-Zor_(Afro-Arab-Mixed)_(n=3)	11	4	4	34989	38325	3	0	x
Syrian_Arab_Deir_ez-Zor_(Mesopotamian_Arab_Profile)_(n=4)	11	4	4	35147	38285	4	0	xmod_syrian_arab_deir_ez_zor_mesopotamian_arab_pr
Syrian_Arab_Deir_ez-Zor_(Syrio-Mesopotamian_Arab_Profile)_(n=5)	11	4	4	35164	38156	5	0	xmod_syrian_arab_deir_ez_zor_syrio_mesopotamian_a
Syrian_Arab_Golan_(Afro-Arab-Mixed)_(n=2)	11	4	4	35085	38053	2	0	x
Syrian_Arab_Hama_(Levantine_Profile)_(n=6)	11	4	4	34956	38036	6	0	x
Syrian_Arab_Homs_(Levantine_Profile)_(n=7)	11	4	4	34853	38115	7	0	x
Syrian_Arab_Homs_(Syrio-Mesopotamian_Arab_Profile)_(n=5)	11	4	4	34836	38244	5	0	xmod_syrian_arab_homs_syrio_mesopotamian_arab_pro
Syrian_Arab_Idlib_(Levantine_Profile)_(n=16)	11	4	4	34915	38347	16	0	x
Syrian_Arab_Idlib_(Syrio-Mesopotamian_Arab_Profile)_(n=21)	11	4	4	35044	38364	21	0	xmod_syrian_arab_idlib_syrio_mesopotamian_arab_pr
Syrian_Arab_Latakia_(Syrio-Mesopotamian_Arab_Profile)_(n=2)	11	4	4	35212	38237	2	0	xmod_syrian_arab_latakia_syrio_mesopotamian_arab_
Syrian_Arab_Raqqa_(Mesopotamian_Arab_Profile)_(n=3)	11	4	4	35176	38076	3	0	x
192~(n=4)	11	4	6	35037	37988	4	0	x
58~(n=14)	10	0	0	41900	47900	14	0	x
Tajik_(n=16)	56	3	10	38600	69500	16	1	x	1
Tajik_Ayni_(n=12)	56	3	10	38627	69575	12	1	x	1
Tajik_Badakhshan_(n=22)	56	3	10	38673	69534	22	1	x	1
Tajik_Balkh_(n=6)	56	3	10	38675	69473	6	1	x	1
Tajik_Ghazni_(n=1)	56	3	10	38634	69427		1	x	1
Tajik_Gissar_(n=4)	56	3	10	38573	69425	4	1	x	1
Tajik_Herat_(n=3)	56	3	10	38527	69466	3	1	x	1
Tajik_Jowzjan_(n=1)	56	3	10	38525	69527		1	x	1
Tajik_Kabul_(n=2)	56	3	10	38566	69573	2	1	x	1
Tajik_Kapisa_(n=4)	56	3	10	38681	69596	4	1	x	1
Tajik_Khujand_(n=1)	56	3	10	38725	69511		1	x	1
Tajik_Kulob_(n=8)	56	3	10	38696	69419	8	1	x	1
Tajik_Laghman_(n=1)	56	3	10	38611	69375		1	x	1
Tajik_Panjshir_(n=3)	56	3	10	38519	69404	3	1	x	1
Tajik_Parwan_(n=2)	56	3	10	38475	69489	2	1	x	1
Tajik_Samangan_(n=1)	56	3	10	38504	69581		1	x	1
Tajik_Samarkand_(n=1)	56	3	10	38589	69625		1	x	1
Tajik_Takhar_(n=5)	56	3	10	38747	69585	5	1	x	1
Tajik_Tashkent_(n=1)	56	3	10	38764	69456		1	x	1
18~(n=24)	57	3	3	38700	48800	24	0	x
Tat_Azerbaijan_(n=5)	42	3	3	41100	48600	5	0	x
Tat_Azerbaijan_Ciscaucasia_(n=6)	42	3	3	41127	48675	6	0	x
28~(n=15)	42	3	3	41173	48634	15	0	x
36~(n=13)	42	3	3	41175	48573	13	0	x
Tat_Iran_(n=1)	42	3	3	41134	48527		0	x
Telugu_Jew_(Bene_Ephraim)_(n=4)	58	4	6	16425	79527	4	3	x
Tindi_(n=18)	10	0	0	42400	46100	18	0	x
Tsakhur_(n=1)	10	0	0	41600	47100		0	x
Tsez_(n=18)	10	0	0	42227	46075	18	0	x
Tunisian_Arab_Bizerte_(n=2)	55	5	5	36000	9800	2	0	x
Tunisian_Arab_Douz_(n=31)	55	5	5	36027	9875	31	0	x
Tunisian_Arab_Jendouba_(n=2)	55	5	5	36073	9834	2	0	x
Tunisian_Arab_Monastir_(n=6)	55	5	5	36075	9773	6	0	x
Tunisian_Arab_North_(n=5)	55	5	5	36034	9727	5	0	x
Tunisian_Arab_R'Baya_(n=7)	55	5	5	35973	9725	7	0	x
Tunisian_Arab_Sfax_(n=6)	55	5	5	35927	9766	6	0	x
Tunisian_Arab_Sousse_(n=2)	55	5	5	35925	9827	2	0	x
Tunisian_Arab_Tunis_(n=11)	55	5	5	35966	9873	11	0	x
76~(n=10)	55	4	6	36081	9896	10	0	x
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
129~Cepni	1	1	1	39673	27934	0	0	x
Turkish_Balikesir_Mixed_Balkan	1	1	1	39627	27975	0	0	x
221~Balkan	1	1	1	39134	34427	0	0	x
221~Mixed	1	1	1	39175	34473	0	0	x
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
223~Gelibolu	1	1	1	41273	25725	0	0	x
223~Kirklareli	1	1	1	41700	27200	0	0	x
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
224~Anatolian	1	1	1	41000	29000	0	0	x
224~Balkan	1	1	1	41073	29034	0	0	x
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
226~Ardahan	1	1	1	39144	34664	0	0	x
226~Georgia	1	1	1	39312	34537	0	0	x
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
81~Besikduzu	1	1	1	41000	39700	0	0	x
0~Tunceli	1	1	1	39063	34712	0	0	x
0~Usak	1	1	1	39224	34676	0	0	x
Turkish_West_Thrace	1	1	1	41225	25827	0	0	x
Turkish_Western_Macedonia	1	1	1	39316	34461	0	0	x
0~Yozgat	1	1	1	39225	34319	0	0	x
0~Zonguldak	1	1	1	41400	31800	0	0	x
Udi_(n=3)	17	0	7	40900	47700	3	0	x
Wakhi_(n=22)	59	3	10	37000	72800	22	0	x
Yaghnobi_(n=20)	56	3	10	39200	69200	20	0	x
Yarsani_Iran_(n=1)	14	3	3	34400	46800		0	x
Yarsani_Iraq_(n=1)	14	3	3	34427	46875		0	x
Yazidi_Armenia_(n=9)	33	3	3	36500	42600	9	0	x
Yazidi_Iraq_(n=4)	33	3	3	36527	42675	4	0	x
Yazidi_Syria_(n=1)	33	3	3	36573	42634		0	x
Yazidi_Turkey_(n=5)	33	3	3	36575	42573	5	0	x
Yemeni_Arab_(n=8)	8	2	2	15400	44500	8	0	x
Yemeni_Arab_(Afro-Arab-Mixed)_(n=1)	8	2	2	15427	44575		0	x
Yemeni_Arab_(South_Asian-Mixed)_(n=1)	8	2	2	15473	44534		0	x
Yemeni_Arab_Al_Bayda_(n=6)	8	2	2	15475	44473	6	0	x
Yemeni_Arab_Al_Bayda_(Afro-Arab-Mixed)_(n=1)	8	2	2	15434	44427		0	x
Yemeni_Arab_Al_Jawf_(n=4)	8	2	2	15373	44425	4	0	x
Yemeni_Arab_Amanat_Al_Asimah_(n=2)	8	2	2	15327	44466	2	0	x
Yemeni_Arab_Amanat_Al_Asimah_(Afro-Arab-Mixed)_(n=2)	8	2	2	15325	44527	2	0	x
Yemeni_Arab_Amran_(n=16)	8	2	2	15366	44573	16	0	x
Yemeni_Arab_Amran_(Afro-Arab-Mixed)_(n=2)	8	2	2	15481	44596	2	0	x
Yemeni_Arab_Dhale_(n=7)	8	2	2	15525	44511	7	0	x
Yemeni_Arab_Dhamar_(n=10)	8	2	2	15496	44419	10	0	x
Yemeni_Arab_Hadramaut_(n=5)	8	2	2	15411	44375	5	0	x
Yemeni_Arab_Hadramaut_(Afro-Arab-Mixed)_(n=8)	8	2	2	15319	44404	8	0	x
Yemeni_Arab_Ibb_(n=6)	8	2	2	15275	44489	6	0	x
Yemeni_Arab_Ibb_(Afro-Arab-Mixed)_(n=1)	8	2	2	15304	44581		0	x
Yemeni_Arab_Ma'rib_(n=6)	8	2	2	15389	44625	6	0	x
Yemeni_Arab_Ma'rib_(Afro-Arab-Mixed)_(n=1)	8	2	2	15547	44585		0	x
Yemeni_Arab_Raymah_(Afro-Arab-Mixed)_(n=1)	8	2	2	15564	44456		0	x
Yemeni_Arab_Shabwah_(n=1)	8	2	2	15485	44353		0	x
Yemeni_Arab_Shabwah_(Afro-Arab-Mixed)_(n=1)	8	2	2	15356	44336		0	x
Yemeni_Mehri_Mahra_(n=9)	8	2	2	15253	44415	9	0	x
Yemeni_Mehri_Mahra_(Afro-Mehri-Mixed)_(n=4)	8	2	2	15236	44544	4	0	x
61~(n=11)	8	4	6	15350	44200	11	0	x
82~KCHE-1032	60	0	0	44150	42200		4
82~KCHE-1283	60	0	0	44150	42200		4
82~KCHE-1294	60	0	0	44150	42200		4
82~KCHE-1330	60	0	0	44150	42200		4
82~KCHE-1333	60	0	0	44150	42200		4
82~KCHE-1552	60	0	0	44150	42200		4
82~KCHE-1559	60	0	0	44150	42200		4
82~KCHE-1560	60	0	0	44150	42200		4
Abkhasian_349_R02C02	61	0	0	43000	41020		0
198~R01C02	61	0	0	43000	41020		0
198~R02C02	61	0	0	43000	41020		0
168~R01C01	61	0	0	43000	41020		0
168~R02C01	61	0	0	43000	41020		0
168~R02C02	61	0	0	43000	41020		0
199~R01C01	61	0	0	43000	41020		0
199~R01C02	61	0	0	43000	41020		0
Abkhasian_ABKH1	61	0	0	43000	41020		0
200~ABKH2	61	0	0	43000	41020		0
200~ABKH3	61	0	0	43000	41020		0
169~R01C02	60	0	0	45000	40220		4
169~R02C01	60	0	0	45000	40220		4
169~R02C02	60	0	0	45000	40220		4
170~R01C01	60	0	0	45000	40220		4
170~R01C02	60	0	0	45000	40220		4
170~R02C01	60	0	0	45000	40220		4
171~R01C01	60	0	0	45000	40220		4
171~R01C02	60	0	0	45000	40220		4
171~R02C01	60	0	0	45000	40220		4
39~GRC10044892	60	0	0	42300	46300		5
39~GRC10044893	60	0	0	42300	46300		5
39~GRC10044895	60	0	0	42300	46300		5
39~GRC10044896	60	0	0	42300	46300		5
39~GRC10044897	60	0	0	42300	46300		5
39~GRC10044898	60	0	0	42300	46300		5
39~GRC10044900	60	0	0	42300	46300		5
39~GRC10044901	60	0	0	42300	46300		5
39~GRC10044902	60	0	0	42300	46300		5
39~GRC10044903	60	0	0	42300	46300		5
39~GRC10044904	60	0	0	42300	46300		5
39~GRC10047484	60	0	0	42300	46300		5
49~Adana23108	1	4	4	37000	35320		0
49~Adana23136	1	4	4	37000	35320		0
49~al001	11	4	4	35530	35790		5
49~al002	11	4	4	35530	35790		5
49~al003	11	4	4	35530	35790		5
49~al004	11	4	4	35530	35790		5
49~al005	11	4	4	35530	35790		5
49~al006	11	4	4	35530	35790		5
49~al007	11	4	4	35530	35790		5
49~SRS8752128	11	4	4	35530	35790		5
49~SRS8752678	11	4	4	35530	35790		5
34~Dersim01	1	3	3	39110	39550		5
34~Dersim02	1	3	3	39110	39550		5
34~Dersim03	1	3	3	39110	39550		5
34~Dersim04	1	3	3	39110	39550		5
34~Dersim05	1	3	3	39110	39550		5
34~Dersim06	1	3	3	39110	39550		5
34~Dersim07	1	3	3	39110	39550		5
34~Dersim08	1	3	3	39110	39550		5
34~Dersim09	1	3	3	39110	39550		5
34~Dersim10	1	3	3	39110	39550		5
34~Dersim11	1	3	3	39110	39550		5
34~Dersim12	1	3	3	39110	39550		5
34~Dersim13	1	3	3	39110	39550		5
34~Dersim14	1	3	3	39110	39550		5
12~ALG100	12	5	5	36750	3040		0
12~ALG140	12	5	5	36750	3040		0
12~ALG160	12	5	5	36750	3040		0
12~ALG200	12	5	5	36750	3040		0
12~ALG210	12	5	5	36750	3040		0
12~ALG220	12	5	5	36750	3040		0
12~ALG240	12	5	5	36750	3040		0
12~ALG270	12	5	5	36750	3040		0
12~ALG280	12	5	5	36750	3040		0
12~ALG400	12	5	5	36750	3040		0
12~ALG600	12	5	5	36750	3040		0
12~ALG700	12	5	5	36750	3040		0
12~ALG900	12	5	5	36750	3040		0
12~ALGE	12	5	5	36750	3040		0
12~Algerian43A13	12	5	5	36750	3040		0
12~Algerian43A21	12	5	5	36750	3040		0
12~Algerian43A22	12	5	5	36750	3040		0
12~Algerian43A23	12	5	5	36750	3040		0
12~Algerian43A34	12	5	5	36750	3040		0
12~ALGH	12	5	5	36750	3040		0
12~ALGJ	12	5	5	36750	3040		0
12~ALGK	12	5	5	36750	3040		0
83~01	12	4	6	36750	3040		0
83~02	12	4	6	36750	3040		0
83~03	12	4	6	36750	3040		0
83~AlgeriaJew1561	12	4	6	36750	3040		0
83~AlgeriaJew1855	12	4	6	36750	3040		0
83~AlgeriaJew4787	12	4	6	36750	3040		0
83~AlgeriaJew5183	12	4	6	36750	3040		0
83~AlgeriaJew5216	12	4	6	36750	3040		0
62~GRC10047468	60	0	0	42300	46300		5
62~GRC10047469	60	0	0	42300	46300		5
62~GRC10047470	60	0	0	42300	46300		5
62~GRC10047472	60	0	0	42300	46300		5
62~GRC10047473	60	0	0	42300	46300		5
62~GRC10047474	60	0	0	42300	46300		5
62~GRC10047478	60	0	0	42300	46300		5
62~GRC10047481	60	0	0	42300	46300		5
62~GRC10047482	60	0	0	42300	46300		5
62~GRC10047483	60	0	0	42300	46300		5
120~GRC10047467	60	0	0	42300	46300		5
120~GRC10047471	60	0	0	42300	46300		5
120~GRC10047475	60	0	0	42300	46300		5
120~GRC10047477	60	0	0	42300	46300		5
120~GRC10047479	60	0	0	42300	46300		5
120~GRC10047480	60	0	0	42300	46300		5
152~Aintab001	1	0	7	37070	37380		4
152~Aintab002	1	0	7	37070	37380		4
152~Aintab003	1	0	7	37070	37380		4
19~GRC11054316	13	0	7	39830	44700		4
19~GRC11054317	13	0	7	39830	44700		4
19~GRC11054318	13	0	7	39830	44700		4
19~GRC11054319	13	0	7	39830	44700		4
19~GRC11054320	13	0	7	39830	44700		4
19~GRC11054321	13	0	7	39830	44700		4
19~GRC11054322	13	0	7	39830	44700		4
19~GRC11054323	13	0	7	39830	44700		4
19~GRC11054325	13	0	7	39830	44700		4
19~GRC11054326	13	0	7	39830	44700		4
19~GRC11054327	13	0	7	39830	44700		4
19~GRC11054328	13	0	7	39830	44700		4
19~GRC11054329	13	0	7	39830	44700		4
19~GRC11054330	13	0	7	39830	44700		4
19~GRC11054331	13	0	7	39830	44700		4
19~GRC11054332	13	0	7	39830	44700		4
19~GRC11054333	13	0	7	39830	44700		4
153~Artsakh001	13	0	7	39820	46750		4
153~Artsakh002	13	0	7	39820	46750		4
153~Artsakh003	13	0	7	39820	46750		4
111~ARM1	1	0	7	39900	41270		4
111~ARM2	1	0	7	39900	41270		4
111~ARM3	1	0	7	39900	41270		4
111~ARM4	1	0	7	39900	41270		4
111~ARM5	1	0	7	39900	41270		4
111~ARM6	1	0	7	39900	41270		4
132~Evereg001	1	0	7	38730	35480		4
132~Evereg002	1	0	7	38730	35480		4
132~Evereg003	1	0	7	38730	35480		4
132~Gesi004	1	0	7	38730	35480		4
172~Gurin001	1	0	7	38720	37270		4
172~Gurin002	1	0	7	38720	37270		4
112~ARK-59	1	0	7	41050	40900		4
112~ARK-76	1	0	7	41050	40900		4
112~ARK-78	1	0	7	41050	40900		4
112~ARK-82	1	0	7	41050	40900		4
112~ARK-84	1	0	7	41050	40900		4
112~ARK-88	1	0	7	41050	40900		4
112~ARK-89	1	0	7	41050	40900		4
173~Parspatunik001	14	0	7	38450	47070		4
173~Parspatunik002	14	0	7	38450	47070		4
47~Artsvanik	13	0	7	39510	46330		4
47~Brnakot	13	0	7	39510	46330		4
47~Goris	13	0	7	39510	46330		4
47~Khndzoresk-Goris	13	0	7	39510	46330		4
47~Khndzoresk1	13	0	7	39510	46330		4
47~Khndzoresk2	13	0	7	39510	46330		4
47~Meghri	13	0	7	39510	46330		4
47~Shikaghoh	13	0	7	39510	46330		4
47~Shrvenants	13	0	7	39510	46330		4
47~Tegh	13	0	7	39510	46330		4
47~Vaghatin	13	0	7	39510	46330		4
98~Urfa002	1	0	7	37160	38800		4
98~Urfa004	1	0	7	37160	38800		4
98~Urfa005	1	0	7	37160	38800		4
98~Urfa006	1	0	7	37160	38800		4
98~Urfa008	1	0	7	37160	38800		4
98~Urfa010	1	0	7	37160	38800		4
98~Urfa011	1	0	7	37160	38800		4
50~Assyrian151	1	4	8	37470	43940		6
50~Assyrian152	1	4	8	37470	43940		6
50~Assyrian153	1	4	8	37470	43940		6
50~Assyrian155	33	4	8	36340	43130		6
50~Assyrian159	33	4	8	37100	43450		6
50~Assyrian161	14	4	8	37700	45180		6
50~Assyrian162	33	4	8	36400	44320		6
50~Assyrian163	1	4	8	37470	43940		6
50~Assyrian164	14	4	8	37510	45140		6
50~Assyrian165	1	4	8	37470	43940		6
Assyrian_ASYR_Hakkari01	13	4	8	40300	44600		0
201~Mardin01	1	4	8	37310	40740		0
201~Mardin02	1	4	8	37310	40740		0
50~NIRQCHR01	13	4	8	40300	44600		0
Avar	60	0	0	41220	48300	3	4
Avar_DAG-448	60	0	0	41220	48300		4
Avar_DAG-461	60	0	0	41220	48300		4
Avar_DAG-474	60	0	0	42410	46430		4
Avar_DAG-477	60	0	0	42410	46430		4
Avar_DAG-492	60	0	0	41220	48300		4
Avar_DAG-506	60	0	0	42410	46430		4
Avar_DAG-515	60	0	0	41220	48300		4
Avar_GRC10044946_Avar555	60	0	0	41220	48300		4
Avar_GRC10044947_Avar558	60	0	0	41220	48300		4
Avar_GRC10044954_Avar582	60	0	0	41220	48300		4
Avar_GRC10044955_Avar597	60	0	0	41220	48300		4
Avar_GRC10044957_Avar601	60	0	0	41220	48300		4
Avar_GRC10044958_Avar602	60	0	0	41220	48300		4
Avar_GRC10044959_Avar603	60	0	0	41220	48300		4
Avar_GRC10044960_Avar615	60	0	0	41220	48300		4
Avar_GRC10044961_Avar616	60	0	0	41220	48300		4
Avar_GRC10044962_Avar617	60	0	0	41220	48300		4
Avar_GRC10044964_Avar623	60	0	0	41220	48300		4
Avar_GRC10044965_Avar624	60	0	0	41220	48300		4
Avar_GRC10044966_Avar635	60	0	0	41220	48300		4
Avar_GRC10047499_Avar581	60	0	0	41220	48300		4
Avar_GRC10047502_Avar592	60	0	0	41220	48300		4
Avar_GRC10047515_Avar625	60	0	0	41220	48300		4
Avar_GRC10047516_Avar629	60	0	0	41220	48300		4
Avar_GRC10047517_Avar633	60	0	0	41220	48300		4
Avar_GRC10047518_Avar637	60	0	0	41220	48300		4
Avar_GRC10047519_Avar639	60	0	0	41220	48300		4
Avar_GRC10047520_Avar640	60	0	0	41220	48300		4
Avar_GRC10047521_Avar642	60	0	0	41220	48300		4
Avar_GRC10047522_Avar643	60	0	0	41220	48300		4
Avar_GRC10047523_Avar655	60	0	0	41220	48300		4
Avar_GRC10047524_Avar657	60	0	0	41220	48300		4
Avar_GRC10047525_Avar660	60	0	0	41220	48300		4
Avar_GRC10047526_Avar668	60	0	0	41220	48300		4
Avar_GRC10047527_Avar669	60	0	0	41220	48300		4
Avar_GRC10047528_Avar674	60	0	0	41220	48300		4
13~AZR-0853	60	1	9	42200	48230		4
13~AZR-0860	60	1	9	42200	48230		4
13~AZR-0864	60	1	9	42200	48230		4
13~AZR-0865	60	1	9	42200	48230		4
13~AZR-0866	60	1	9	42200	48230		4
13~AZR-0868	60	1	9	42200	48230		4
13~AZR-0869	60	1	9	42200	48230		4
13~AZR-0870	60	1	9	42200	48230		4
Azerbaijani_Dagestan_AZR2_azer_Dagestan	60	1	9	42060	48290		5
Azerbaijani_Dagestan_AZR4_azer_Dagestan	60	1	9	42060	48290		5
Azerbaijani_Dagestan_AZR535_azer_Dagestan	60	1	9	42060	48290		5
Azerbaijani_Dagestan_AZR8_azer_Dagestan	60	1	9	42060	48290		5
13~GRC11053435	60	1	9	42060	48290		5
13~GRC11053436	60	1	9	42060	48290		5
13~GRC11053437	60	1	9	42060	48290		5
13~GRC11053439	60	1	9	42060	48290		5
13~GRC11053440	60	1	9	42060	48290		5
13~GRC11053446	60	1	9	42060	48290		5
13~GRC11053447	60	1	9	42060	48290		5
13~GRC11053448	60	1	9	42060	48290		5
13~GRC11053449	60	1	9	42060	48290		5
13~GRC11053451	60	1	9	42060	48290		5
13~GRC11053454	60	1	9	42060	48290		5
13~GRC11053459	60	1	9	42060	48290		5
13~GRC11053460	60	1	9	42060	48290		5
13~GRC11053461	60	1	9	42060	48290		5
24~azerB38	14	1	9	38250	48300		5
24~azerB59	14	1	9	38250	48300		5
24~azerB61	14	1	9	38250	48300		5
24~azerB64	14	1	9	38250	48300		5
24~azerb72	14	1	9	38250	48300		5
24~azerB8	14	1	9	38250	48300		5
24~azerE1	14	1	9	38250	48300		5
24~azerE3	14	1	9	38250	48300		5
24~azerE6	14	1	9	38250	48300		5
24~azerE70	14	1	9	38250	48300		5
24~azerE82	14	1	9	38250	48300		5
24~azerE85	14	1	9	38250	48300		5
24~azerE89	14	1	9	38250	48300		5
24~azerE92	14	1	9	38250	48300		5
24~azerF111	14	1	9	38250	48300		5
24~azerF4	14	1	9	38250	48300		5
24~IGPAZAIRN009	14	1	9	38250	48300		5
154~IGPAZAIRN001	14	1	9	38250	48300		5
154~IGPAZAIRN003	14	1	9	38250	48300		5
154~IGPAZAIRN004	14	1	9	38250	48300		5
154~IGPAZAIRN005	14	1	9	38250	48300		5
202~IGPAZAIRN007	14	1	9	38250	48300		5
202~IREJ-T022	14	1	9	39290	44500		7
84~AZR-1010	17	1	9	40060	47190		4
84~AZR-1012	17	1	9	40060	47190		4
84~AZR-1013	17	1	9	40060	47190		4
84~AZR-1017	17	1	9	40060	47190		4
84~AZR-1018	17	1	9	40060	47190		4
84~AZR-1037	17	1	9	40060	47190		4
84~AZR-1039	17	1	9	40060	47190		4
84~AZR-1054	17	1	9	40060	47190		4
84~AZR-1058	17	1	9	40060	47190		4
14~N01	17	1	9	40980	47850		5
14~N02	17	1	9	40980	47850		5
14~N03	17	1	9	40980	47850		5
14~N04	17	1	9	40980	47850		5
14~NE01	17	1	9	40980	47850		5
14~NE02	17	1	9	40980	47850		5
14~NE03	17	1	9	40980	47850		5
14~NE04	17	1	9	40980	47850		5
14~NE05	17	1	9	40980	47850		5
14~NE06	17	1	9	40980	47850		5
14~NE07	17	1	9	40980	47850		5
14~NE08	17	1	9	40980	47850		5
14~NW01	17	1	9	40980	47850		5
14~NW02	17	1	9	40980	47850		5
14~NW03	17	1	9	40980	47850		5
14~NW04	17	1	9	40980	47850		5
14~NW05	17	1	9	40980	47850		5
14~NW06	17	1	9	40980	47850		5
14~NW07	17	1	9	40980	47850		5
14~NW08	17	1	9	40980	47850		5
14~SW01	17	1	9	40980	47850		5
99~IGPAZRROA004	17	1	9	41190	47170		5
99~IGPAZRROA007	17	1	9	41190	47170		5
99~Shaki01	17	1	9	41190	47170		5
99~Shaki02	17	1	9	41190	47170		5
99~Shaki03	17	1	9	41190	47170		5
99~Shaki04	17	1	9	41190	47170		5
99~Shaki05	17	1	9	41190	47170		5
99~Shaki06	17	1	9	41190	47170		5
174~Turkey1	1	1	9	40600	43100		5
174~Turkey2	1	1	9	40600	43100		5
174~Turkey3	1	1	9	40600	43100		5
40~GRC10047486	60	0	0	42300	46300		5
40~GRC10047487	60	0	0	42300	46300		5
40~GRC10047488	60	0	0	42300	46300		5
40~GRC10047489	60	0	0	42300	46300		5
40~GRC10047498	60	0	0	42300	46300		5
40~GRC10047503	60	0	0	42300	46300		5
40~GRC10047505	60	0	0	42300	46300		5
40~GRC10047506	60	0	0	42300	46300		5
40~GRC10047508	60	0	0	42300	46300		5
40~GRC10047509	60	0	0	42300	46300		5
40~GRC10047511	60	0	0	42300	46300		5
40~GRC10047513	60	0	0	42300	46300		5
40~GRC10047514	60	0	0	42300	46300		5
Balkar	60	1	9	43490	43610	3	0
133~BLK1	60	1	9	43490	43610		0
133~BLK2	60	1	9	43490	43610		0
133~BLK3	60	1	9	43490	43610		0
133~BLK4	60	1	9	43490	43610		0
Balochi_Pakistan	19	3	10	30500	66500	12	8
BedouinA	62	2	2	31000	35000	9	8
BedouinB	62	2	2	31000	35000	18	8
16~BukharianJew1	22	4	6	39770	64430		9
16~BukharianJew10	22	4	6	39770	64430		9
16~BukharianJew11	22	4	6	39770	64430		9
16~BukharianJew12	22	4	6	39770	64430		9
16~BukharianJew13	22	4	6	39770	64430		9
16~BukharianJew14	22	4	6	39770	64430		9
16~BukharianJew16	22	4	6	39770	64430		9
16~BukharianJew17	22	4	6	39770	64430		9
16~BukharianJew18	22	4	6	39770	64430		9
16~BukharianJew2	22	4	6	39770	64430		9
16~BukharianJew3	22	4	6	39770	64430		9
16~BukharianJew4	22	4	6	39770	64430		9
16~BukharianJew5	22	4	6	39770	64430		9
16~BukharianJew6	22	4	6	39770	64430		9
16~BukharianJew7	22	4	6	39770	64430		9
16~BukharianJew8	22	4	6	39770	64430		9
16~BukharianJew9	22	4	6	39770	64430		9
16~BukharianJewMargilan15	22	4	6	39770	64430		9
203~sephardic14bul	63	4	6	42160	24740		0
203~sephardic16bul	63	4	6	42160	24740		0
204~Chaldean01	33	4	8	33310	44360		5
204~Chaldean02	33	4	8	33310	44360		5
51~GRC10047490	60	0	0	42300	46300		5
51~GRC10047491	60	0	0	42300	46300		5
51~GRC10047493	60	0	0	42300	46300		5
51~GRC10047494	60	0	0	42300	46300		5
51~GRC10047495	60	0	0	42300	46300		5
51~GRC10047496	60	0	0	42300	46300		5
51~GRC10047504	60	0	0	42300	46300		5
51~GRC10047507	60	0	0	42300	46300		5
51~GRC10047510	60	0	0	42300	46300		5
51~GRC11053370	60	0	0	42300	46300		5
51~GRC11053371	60	0	0	42300	46300		5
Chechen_071_R02C02	60	0	0	43330	45650		0
175~R01C01	60	0	0	43330	45650		0
175~R01C02	60	0	0	43330	45650		0
175~R02C02	60	0	0	43330	45650		0
Chechen_202_R02C01	60	0	0	43330	45650		0
176~R01C01	60	0	0	43330	45650		0
176~R01C02	60	0	0	43330	45650		0
176~R02C01	60	0	0	43330	45650		0
Chechen_219_R01C01	60	0	0	43330	45650		0
113~CHCHN1	60	0	0	43330	45650		0
113~CHCHN2	60	0	0	43330	45650		0
113~CHCHN3	60	0	0	43330	45650		0
113~CHCHN4	60	0	0	43330	45650		0
113~CHCHN5	60	0	0	43330	45650		0
113~CHCHN6	60	0	0	43330	45650		0
155~R01C01	60	0	0	43480	43600		5
155~R01C02	60	0	0	43480	43600		5
155~R02C01	60	0	0	43480	43600		5
155~R02C02	60	0	0	43480	43600		5
177~R01C02	60	0	0	43480	43600		5
177~R02C01	60	0	0	43480	43600		5
177~R02C02	60	0	0	43480	43600		5
178~R01C01	60	0	0	43480	43600		5
178~R01C02	60	0	0	43480	43600		5
178~R02C01	60	0	0	43480	43600		5
85~CHRK-544	60	0	0	44200	41830		4
85~KCHE-1337	60	0	0	44200	41830		4
85~KCHE-1436	60	0	0	44200	41830		4
85~KCHE-1444	60	0	0	44200	41830		4
85~KCHE-1491	60	0	0	44200	41830		4
85~KCHE-1497	60	0	0	44200	41830		4
85~KCHE-1526	60	0	0	44200	41830		4
85~KCHE-1527	60	0	0	44200	41830		4
85~KCHE-1530	60	0	0	44200	41830		4
100~DAG-146	60	0	0	42180	47220		4
100~DAG-161	60	0	0	42180	47220		4
100~DAG-165	60	0	0	42180	47220		4
100~DAG-206	60	0	0	42180	47220		4
100~DAG-225	60	0	0	42180	47220		4
100~DAG-231	60	0	0	42180	47220		4
100~DAG-232	60	0	0	42180	47220		4
100~DAG-350	60	0	0	42180	47220		4
Druze	62	4	4	32000	35000	10	8
134~6AJ129	28	5	11	30170	31230		0
Egyptian_Copt_9236445178_R06C02	28	5	11	30170	31230		0
134~Copt001	28	5	11	30170	31230		0
134~Copt002	28	5	11	30170	31230		0
134~Copt003	28	5	11	30170	31230		0
134~Copt004	28	5	11	30170	31230		0
41~10AJ136	28	5	11	30040	31230		5
41~12AJ129	28	5	11	30040	31230		5
41~12AJ136	28	5	11	30040	31230		5
41~1AJ137	28	5	11	30040	31230		5
41~3AJ137	28	5	11	30040	31230		5
41~4AJ136	28	5	11	30040	31230		5
41~8AJ136	28	5	11	30040	31230		5
41~Egypt12AQ172	28	5	11	31040	31380		0
41~Egypt1AQ172	28	5	11	31040	31380		0
41~Egypt22TD21	28	5	11	31040	31380		0
41~Egypt3AQ172	28	5	11	30790	31000		0
41~Egypt5AQ172	28	5	11	31040	31380		0
41~Egypt7AQ172	28	5	11	31040	31380		0
EgyptianA_GRC10044035_Egyptian005	28	5	11	30040	31230		5
EgyptianA_GRC10044037_Egyptian010	28	5	11	30040	31230		5
42~10AJ137	28	5	11	30040	31230		5
42~15AJ137	28	5	11	30040	31230		5
42~16AJ137	28	5	11	30040	31230		5
42~2AJ137	28	5	11	30040	31230		5
42~4AJ137	28	5	11	30040	31230		5
42~5AJ136	28	5	11	30040	31230		5
42~7AJ136	28	5	11	30040	31230		5
42~8AJ129	28	5	11	30040	31230		5
42~9AJ129	28	5	11	30040	31230		5
42~Egypt15AQ172	28	5	11	31040	31380		0
42~Egypt8AT113	28	5	11	31040	31380		0
42~Egypt9AQ172	28	5	11	31040	31380		0
42~Egypt9AQ177	28	5	11	31040	31380		0
EgyptianB_GRC10044034_Egyptian109	28	5	11	30040	31230		5
EgyptianB_GRC10044038_Egyptian011	28	5	11	30040	31230		5
EgyptianB_GRC10044039_Egyptian013	28	5	11	30040	31230		5
EgyptianB_GRC10044040_Egyptian015	28	5	11	30040	31230		5
EgyptianB_GRC10044043_Egyptian026	28	5	11	30040	31230		5
63~UAE15	3	2	2	24450	54380		10
63~UAE17	3	2	2	24450	54380		10
63~UAE20	3	2	2	24450	54380		10
63~UAE21	3	2	2	24450	54380		10
63~UAE22	3	2	2	24450	54380		10
63~UAE23	3	2	2	24450	54380		10
63~UAE5	3	2	2	24450	54380		10
63~UAE50	3	2	2	24450	54380		10
63~UAE52	3	2	2	24450	54380		10
63~UAE9	3	2	2	24450	54380		10
86~APPG7555864	3	2	2	24450	54380		10
86~APPG7555874	3	2	2	24450	54380		10
86~APPG7555899	3	2	2	24450	54380		10
86~APPG7555901	3	2	2	24450	54380		10
86~APPG7555902	3	2	2	24450	54380		10
86~APPG7555910	3	2	2	24450	54380		10
86~APPG7555912	3	2	2	24450	54380		10
86~APPG7555913	3	2	2	24450	54380		10
86~APPG7555915	3	2	2	24450	54380		10
35~APPG7555867	3	2	2	24450	54380		10
35~APPG7555872	3	2	2	24450	54380		10
35~APPG7555884	3	2	2	24450	54380		10
35~APPG7555885	3	2	2	24450	54380		10
35~APPG7555889	3	2	2	24450	54380		10
35~APPG7555890	3	2	2	24450	54380		10
35~APPG7555893	3	2	2	24450	54380		10
35~APPG7555895	3	2	2	24450	54380		10
35~APPG7555896	3	2	2	24450	54380		10
35~APPG7555897	3	2	2	24450	54380		10
35~APPG7555900	3	2	2	24450	54380		10
35~APPG7555907	3	2	2	24450	54380		10
35~APPG7555908	3	2	2	24450	54380		10
35~APPG7555961	3	2	2	24450	54380		10
87~GAG-183	29	1	9	45540	28380		4
87~GAG-187	29	1	9	45540	28380		4
87~GAG-188	29	1	9	45540	28380		4
87~GAG-189	29	1	9	45540	28380		4
87~GAG-196	29	1	9	45540	28380		4
87~GAG-215	29	1	9	45540	28380		4
87~GAG-220	29	1	9	45540	28380		4
87~GAG-221	29	1	9	45540	28380		4
87~GAG-226	29	1	9	45540	28380		4
179~AJAR1	30	0	7	41640	41640		4
179~AJAR2	30	0	7	41640	41640		4
179~AJAR3	30	0	7	41640	41640		4
180~GUR2	30	0	7	41930	42010		4
180~GUR3	30	0	7	41930	42010		4
180~GUR4	30	0	7	41930	42010		4
Georgian_Imer_GEO38_georgian_imer	30	0	7	42270	42700		4
Georgian_Imer_GEO51_georgian_imer	30	0	7	42270	42700		4
Georgian_Imer_GEO71_georgian_imer	30	0	7	42270	42700		4
Georgian_Imer_GEO73_georgian_imer	30	0	7	42270	42700		4
Georgian_Imer_GEO75_georgia_imer	30	0	7	42270	42700		4
135~IMR1	30	0	7	42270	42700		4
135~IMR2	30	0	7	42270	42700		4
135~IMR3	30	0	7	42270	42700		4
135~IMR4	30	0	7	42270	42700		4
135~IMR5	30	0	7	42270	42700		4
52~GeorgianJew1577	30	4	6	41720	44780		0
52~GeorgianJew1594	30	4	6	41720	44780		0
52~GeorgianJew1607	30	4	6	41720	44780		0
52~GeorgianJew1654	30	4	6	41720	44780		0
52~GeorgianJew1671	30	4	6	41720	44780		0
52~GeorgianJew1883	30	4	6	41720	44780		0
52~GeorgianJew1971	30	4	6	41720	44780		0
52~GRC12118107	30	4	6	41720	44780		4
52~GRC12118108	30	4	6	41720	44780		4
52~GRC12118125	30	4	6	41720	44780		4
136~KAKH1	30	0	7	41650	45690		4
136~KAKH2	30	0	7	41650	45690		4
136~KAKH3	30	0	7	41650	45690		4
136~KAKH4	30	0	7	41650	45690		4
136~KAKH5	30	0	7	41650	45690		4
121~KRT1	30	0	7	41980	44110		4
121~KRT2	30	0	7	41980	44110		4
121~KRT3	30	0	7	41980	44110		4
121~KRT4	30	0	7	41980	44110		4
121~KRT5	30	0	7	41980	44110		4
121~KRT6	30	0	7	41980	44110		4
156~KHEVS1	30	0	7	42550	45000		4
156~KHEVS2	30	0	7	42550	45000		4
156~KHEVS3	30	0	7	42550	45000		4
156~KHEVS4	30	0	7	42550	45000		4
Georgian_Laz_GEO1_georgian_laz	30	0	7	41480	41580		4
Georgian_Laz_GEO10_georgian_laz	30	0	7	41480	41580		4
Georgian_Laz_GEO19_georgian_laz	30	0	7	41480	41580		4
Georgian_Laz_GEO28_georgian_laz	30	0	7	41480	41580		4
Georgian_Laz_GEO7_georgian_laz	30	0	7	41480	41580		4
43~LAZ1	30	0	7	41480	41580		4
43~LAZ10	30	0	7	41480	41580		4
43~LAZ11	30	0	7	41480	41580		4
43~LAZ12	30	0	7	41480	41580		4
43~LAZ13	30	0	7	41480	41580		4
43~LAZ2	30	0	7	41480	41580		4
43~LAZ3	30	0	7	41480	41580		4
43~LAZ4	30	0	7	41480	41580		4
43~LAZ5	30	0	7	41480	41580		4
43~LAZ6	30	0	7	41480	41580		4
43~LAZ7	30	0	7	41480	41580		4
43~LAZ8	30	0	7	41480	41580		4
43~LAZ9	30	0	7	41480	41580		4
137~SMG1	30	0	7	42510	41870		4
137~SMG2	30	0	7	42510	41870		4
137~SMG3	30	0	7	42510	41870		4
137~SMG4	30	0	7	42510	41870		4
137~SMG5	30	0	7	42510	41870		4
138~MSKH1	30	0	7	41640	42980		4
138~MSKH2	30	0	7	41640	42980		4
138~MSKH3	30	0	7	41640	42980		4
138~MSKH4	30	0	7	41640	42980		4
138~MSKH5	30	0	7	41640	42980		4
205~NE1	30	0	7	42200	43350		4
205~NE2	30	0	7	42200	43350		4
Georgian_Samtckhe_GEO-002	30	0	7	42200	43350		4
101~SVN1	30	0	7	43050	42730		4
101~SVN10	30	0	7	43050	42730		4
101~SVN2	30	0	7	43050	42730		4
101~SVN3	30	0	7	43050	42730		4
101~SVN4	30	0	7	43050	42730		4
101~SVN5	30	0	7	43050	42730		4
101~SVN8	30	0	7	43050	42730		4
101~SVN9	30	0	7	43050	42730		4
139~TUSH1	30	0	7	42380	45630		4
139~TUSH2	30	0	7	42380	45630		4
139~TUSH3	30	0	7	42380	45630		4
139~TUSH4	30	0	7	42380	45630		4
139~TUSH5	30	0	7	42380	45630		4
53~WG1	30	0	7	42200	43350		4
53~WG10	30	0	7	42200	43350		4
53~WG2	30	0	7	42200	43350		4
53~WG3	30	0	7	42200	43350		4
53~WG4	30	0	7	42200	43350		4
53~WG5	30	0	7	42200	43350		4
53~WG6	30	0	7	42200	43350		4
53~WG7	30	0	7	42200	43350		4
53~WG8	30	0	7	42200	43350		4
53~WG9	30	0	7	42200	43350		4
20~GRC11053384	60	0	0	42300	46300		5
20~GRC11053385	60	0	0	42300	46300		5
20~GRC11053386	60	0	0	42300	46300		5
20~GRC11053387	60	0	0	42300	46300		5
20~GRC11053388	60	0	0	42300	46300		5
20~GRC11053389	60	0	0	42300	46300		5
20~GRC11053390	60	0	0	42300	46300		5
20~GRC11053392	60	0	0	42300	46300		5
20~GRC11053393	60	0	0	42300	46300		5
20~GRC11053394	60	0	0	42300	46300		5
20~GRC11053395	60	0	0	42300	46300		5
20~GRC11053396	60	0	0	42300	46300		5
20~GRC11053397	60	0	0	42300	46300		5
20~GRC11053398	60	0	0	42300	46300		5
20~GRC11053399	60	0	0	42300	46300		5
20~GRC11053400	60	0	0	42300	46300		5
20~GRC11053401	60	0	0	42300	46300		5
21~GRC10044019	60	0	0	42300	46300		5
21~GRC10044020	60	0	0	42300	46300		5
21~GRC10044021	60	0	0	42300	46300		5
21~GRC10044022	60	0	0	42300	46300		5
21~GRC10044023	60	0	0	42300	46300		5
21~GRC10044024	60	0	0	42300	46300		5
21~GRC10044025	60	0	0	42300	46300		5
21~GRC10044026	60	0	0	42300	46300		5
21~GRC10044923	60	0	0	42300	46300		5
21~GRC10044924	60	0	0	42300	46300		5
21~GRC10044925	60	0	0	42300	46300		5
21~GRC10044926	60	0	0	42300	46300		5
21~GRC10044927	60	0	0	42300	46300		5
21~GRC10044928	60	0	0	42300	46300		5
21~GRC10044929	60	0	0	42300	46300		5
21~GRC10044930	60	0	0	42300	46300		5
21~GRC10044931	60	0	0	42300	46300		5
64~ING-1154	60	0	0	43520	44580		4
64~ING-1167	60	0	0	43520	44580		4
64~ING-1168	60	0	0	43520	44580		4
64~ING-1169	60	0	0	43520	44580		4
64~ING-1176	60	0	0	43520	44580		4
64~ING-1177	60	0	0	43520	44580		4
64~ING-1178	60	0	0	43520	44580		4
64~ING-1179	60	0	0	43520	44580		4
64~ING-1206	60	0	0	43520	44580		4
64~ING-1330	60	0	0	43520	44580		4
206~Ahwaz01	14	4	8	31900	54370		7
44~10AM187	14	3	3	27180	56270		6
44~11AM187	14	3	3	27180	56270		6
44~13AM185	14	3	3	27180	56270		6
44~16AM185	14	3	3	27180	56270		6
44~6AM187	14	3	3	27180	56270		6
Iranian_Bandari_9238348109_R05C01	14	3	3	27180	56270		6
44~9AM185	14	3	3	27180	56270		6
44~9AM187	14	3	3	27180	56270		6
44~BanII38	14	3	3	27180	56270		6
44~BanII4	14	3	3	27180	56270		6
44~BanII40	14	3	3	27180	56270		6
44~BanII47	14	3	3	27180	56270		6
44~BanII80	14	3	3	27180	56270		6
44~BanII90	14	3	3	27180	56270		6
122~IGPESFIRN001	14	3	3	31900	54370		7
122~IGPESFIRN002	14	3	3	31900	54370		7
122~IREJ-T009	14	3	3	32670	51670		7
122~IREJ-T027	14	3	3	33990	51430		7
122~IREJ-T040	14	3	3	33990	51430		7
122~IREJ-T101	14	3	3	33230	50320		7
Iranian_Cosmopolitan_Tehran_GRC10044969_Iranian01	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044970_Iranian07	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044971_Iranian08	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044972_Iranian12	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044973_Iranian14	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044974_Iranian24	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044975_Iranian26	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044976_Iranian27	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044977_Iranian31	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044978_Iranian39	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_GRC10044979_Iranian52	14	3	3	31900	54370		7
Iranian_Cosmopolitan_Tehran_IREJ-T023	14	3	3	35690	51390		7
29~GRC12118101	14	4	6	31900	54370		7
29~GRC12118121	14	4	6	31900	54370		7
29~IranianJew1132	14	4	6	35700	51420		0
29~IranianJew1143	14	4	6	35700	51420		0
29~IranianJew1159	14	4	6	35700	51420		0
29~IranianJew1409	14	4	6	35700	51420		0
29~IranianJew1513	14	4	6	35700	51420		0
29~IranianJew1556	14	4	6	35700	51420		0
29~IranianJew1832	14	4	6	35700	51420		0
29~IranianJew1845	14	4	6	35700	51420		0
29~IranJew1419	14	4	6	31900	54370		7
29~IranJew1425	14	4	6	31900	54370		7
29~IranJew4485	14	4	6	31900	54370		7
29~IranJew4685	14	4	6	31900	54370		7
207~IGPLBXIRN001	14	3	3	31900	54370		7
207~IGPLBXIRN004	14	3	3	31900	54370		7
65~PV009	14	3	3	33470	48340		6
65~PV010	14	3	3	33470	48340		6
65~PV011	14	3	3	33470	48340		6
65~PV012	14	3	3	33470	48340		6
65~PV013	14	3	3	33470	48340		6
65~PV014	14	3	3	33470	48340		6
65~PV015	14	3	3	33470	48340		6
65~PV016	14	3	3	33470	48340		6
65~PV017	14	3	3	33470	48340		6
65~PV018	14	3	3	33470	48340		6
66~PV019	14	3	3	36530	52670		6
66~PV020	14	3	3	36530	52670		6
66~PV021	14	3	3	36530	52670		6
66~PV022	14	3	3	36530	52670		6
66~PV023	14	3	3	36530	52670		6
66~PV024	14	3	3	36530	52670		6
66~PV025	14	3	3	36530	52670		6
66~PV026	14	3	3	36530	52670		6
66~PV027	14	3	3	36530	52670		6
66~PV028	14	3	3	36530	52670		6
114~IGPPRSIRN001	14	3	3	31900	54370		7
114~IGPPRSIRN002	14	3	3	31900	54370		7
114~IGPPRSIRN004	14	3	3	31900	54370		7
114~IGPPRSIRN005	14	3	3	31900	54370		7
114~IGPPRSIRN006	14	3	3	31900	54370		7
114~IREJ-T111	14	3	3	29620	52530		7
114~IREJ-T184	14	3	3	29620	52530		7
88~12AQ60	14	3	3	31900	54370		7
88~12AQ69	14	3	3	31900	54370		7
88~15AQ74	14	3	3	31900	54370		7
88~16AM111	14	3	3	31900	54370		7
88~3AQ101	14	3	3	31900	54370		7
88~5AM111	14	3	3	31900	54370		7
88~8AM100	14	3	3	31900	54370		7
88~8AQ101	14	3	3	31900	54370		7
88~9AM100	14	3	3	31900	54370		7
89~PV029	14	3	3	29590	52580		6
89~PV030	14	3	3	29590	52580		6
89~PV032	14	3	3	29590	52580		6
89~PV033	14	3	3	29590	52580		6
89~PV034	14	3	3	29590	52580		6
89~PV035	14	3	3	29590	52580		6
89~PV036	14	3	3	29590	52580		6
89~PV037	14	3	3	29590	52580		6
89~PV038	14	3	3	29590	52580		6
Iranian_Persian_Yazd_GRC11054358_Iranian004	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054359_Iranian007	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054360_Iranian015	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054361_Iranian017	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054362_Iranian018	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054363_Iranian045	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054364_Iranian046	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054366_Iranian052	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054367_Iranian059	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054368_Iranian061	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054369_Iranian062	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054374_Iranian080	14	3	3	31900	54370		7
Iranian_Persian_Yazd_GRC11054375_Iranian082	14	3	3	31900	54370		7
Iranian_Persian_Yazd_IREJ-T053	14	3	3	31900	54370		7
Iranian_Persian_Yazd_Yazd19_IGPYZDIRN001	14	3	3	31900	54370		7
9~SH001	14	3	3	29630	52500		7
9~SH003	14	3	3	29630	52500		7
9~SH004	14	3	3	29630	52500		7
9~SH005	14	3	3	29630	52500		7
9~SH007	14	3	3	29630	52500		7
9~SH008	14	3	3	29630	52500		7
9~T003	14	3	3	35690	51390		7
9~T006	14	3	3	35690	51390		7
9~T007	14	3	3	35690	51390		7
9~T010	14	3	3	35690	51390		7
9~T011	14	3	3	35690	51390		7
9~T012	14	3	3	35690	51390		7
9~T013	14	3	3	35690	51390		7
9~T015	14	3	3	35690	51390		7
9~T016	14	3	3	35690	51390		7
9~YZ019	14	3	3	31900	54370		7
9~YZ021	14	3	3	31900	54370		7
9~YZ022	14	3	3	31900	54370		7
9~YZ030	14	3	3	31900	54370		7
9~YZ033	14	3	3	31900	54370		7
9~YZ035	14	3	3	31900	54370		7
9~YZ037	14	3	3	31900	54370		7
9~YZ039	14	3	3	31900	54370		7
9~YZ041	14	3	3	31900	54370		7
90~Baghdad01	33	4	8	33310	44360		5
90~Baghdad02	33	4	8	33310	44360		5
90~Baghdad03	33	4	8	33310	44360		5
90~Baghdad04	33	4	8	33310	44360		5
90~Central01	33	4	8	33310	44360		5
90~Central02	33	4	8	33310	44360		5
90~Dhuluiya01	33	4	8	33310	44360		5
90~Samarra01	33	4	8	33310	44360		5
90~Tikrit01	33	4	8	33310	44360		5
Iraqi_Arab_South_Abu_Al-Khaseeb01	33	4	8	30510	47780		5
Iraqi_Arab_South_Az_Zubayr01	33	4	8	30510	47780		5
91~Basra01	33	4	8	30510	47780		5
91~Basra02	33	4	8	30510	47780		5
91~Basra03	33	4	8	30510	47780		5
91~Shatra01	33	4	8	30510	47780		5
91~SIRQMUS02	33	4	8	30510	47780		5
91~SIRQMUS04	33	4	8	30510	47780		5
91~SIRQMUS05	33	4	8	30510	47780		5
91~South01	33	4	8	30510	47780		5
91~South02	33	4	8	30510	47780		5
208~Anah01	33	4	8	33420	43300		5
208~Anbar01	33	4	8	33420	43300		5
67~GRC12118082	33	4	6	33310	44360		9
67~GRC12118102	33	4	6	33310	44360		9
67~GRC12118129	33	4	6	33310	44360		9
67~IraqiJew1417	33	4	6	33330	44420		0
67~IraqiJew1430	33	4	6	33330	44420		0
67~IraqiJew1771	33	4	6	33330	44420		0
67~IraqiJew4061	33	4	6	33330	44420		0
67~IraqiJew4241	33	4	6	33330	44420		0
67~IraqiJew4291	33	4	6	33330	44420		0
68~ItalyJew1	34	4	6	46000	10000		8
68~ItalyJew10	34	4	6	46000	10000		8
68~ItalyJew2	34	4	6	46000	10000		8
68~ItalyJew3	34	4	6	46000	10000		8
68~ItalyJew4	34	4	6	46000	10000		8
68~ItalyJew5	34	4	6	46000	10000		8
68~ItalyJew6	34	4	6	46000	10000		8
68~ItalyJew7	34	4	6	46000	10000		8
68~ItalyJew8	34	4	6	46000	10000		8
68~ItalyJew9	34	4	6	46000	10000		8
Jordanian	35	4	4	32050	35910	2	0		0
181~Jordan214	35	4	4	32050	35910		0		0
181~Jordan307	35	4	4	32050	35910		0		0
181~Jordan387	35	4	4	32050	35910		0		0
157~R01C01	60	0	0	43480	43600		5
157~R01C02	60	0	0	43480	43600		5
157~R02C01	60	0	0	43480	43600		5
157~R02C02	60	0	0	43480	43600		5
182~R01C01	60	0	0	43480	43600		5
182~R01C02	60	0	0	43480	43600		5
182~R02C01	60	0	0	43480	43600		5
183~R01C01	60	0	0	43480	43600		5
183~R01C02	60	0	0	43480	43600		5
183~R02C01	60	0	0	43480	43600		5
102~Kab-10	60	0	0	43410	43320		4
102~Kab-13	60	0	0	43410	43320		4
102~Kab-16	60	0	0	43410	43320		4
102~Kab-24	60	0	0	43410	43320		4
102~Kab-26	60	0	0	43410	43320		4
102~Kab-30	60	0	0	43410	43320		4
102~Kab-5	60	0	0	43410	43320		4
102~LPGH-139	60	0	0	43410	43320		4
92~DAG06-260	60	0	0	42150	47630		4
92~DAG06-261	60	0	0	42150	47630		4
92~DAG06-262	60	0	0	42150	47630		4
92~DAG06-578	60	0	0	42150	47630		4
92~DAG06-786	60	0	0	42150	47630		4
92~DAG06-824	60	0	0	42150	47630		4
92~DAG06-826	60	0	0	42150	47630		4
92~DAG06-830	60	0	0	42150	47630		4
Karachay_192_R01C01	60	1	9	43480	43600		5
Karachay_192_R02C02	60	1	9	43480	43600		5
Karachay_243_R01C01	60	1	9	43480	43600		5
Karachay_243_R01C02	60	1	9	43480	43600		5
Karachay_244_R01C01	60	1	9	43480	43600		5
Karachay_244_R02C02	60	1	9	43480	43600		5
Karachay_871_R02C01	60	1	9	43480	43600		5
Karachay_872_R01C01	60	1	9	43480	43600		5
Karachay_872_R01C02	60	1	9	43480	43600		5
30~ABA-035	60	1	9	43940	42520		4
30~ABA-048	60	1	9	43940	42520		4
30~ABA-052	60	1	9	43940	42520		4
30~ABA-056	60	1	9	43940	42520		4
30~ABA-065	60	1	9	43940	42520		4
30~ABA-069	60	1	9	43940	42520		4
30~ABA-078	60	1	9	43940	42520		4
30~ABA-085	60	1	9	43940	42520		4
30~ABA-091	60	1	9	43940	42520		4
30~ABA-099	60	1	9	43940	42520		4
30~ABA-100	60	1	9	43940	42520		4
30~KRCH1	60	1	9	43480	43600		5
30~KRCH2	60	1	9	43480	43600		5
30~KRCH3	60	1	9	43480	43600		5
209~Karaite1	28	4	6	30040	31230		9
209~Karaite2	28	4	6	30040	31230		9
115~GRC11053410	60	0	0	42300	46300		5
115~GRC11053411	60	0	0	42300	46300		5
115~GRC11053412	60	0	0	42300	46300		5
115~GRC11053413	60	0	0	42300	46300		5
115~GRC11053414	60	0	0	42300	46300		5
115~GRC11053415	60	0	0	42300	46300		5
115~GRC11053416	60	0	0	42300	46300		5
123~DAG-180	60	0	0	42080	47580		4
123~DAG-200	60	0	0	42080	47580		4
123~DAG-205	60	0	0	42080	47580		4
123~DAG-210	60	0	0	42080	47580		4
123~DAG-211	60	0	0	42080	47580		4
123~DAG-213	60	0	0	42080	47580		4
8~GRC11053341	60	1	9	43250	46580		0
8~GRC11053348	60	1	9	43250	46580		0
8~GRC11053349	60	1	9	43250	46580		0
8~GRC11053351	60	1	9	43250	46580		0
8~GRC11053352	60	1	9	43250	46580		0
8~GRC11053353	60	1	9	43250	46580		0
8~GRC11053354	60	1	9	43250	46580		0
8~GRC11053355	60	1	9	43250	46580		0
8~GRC11053356	60	1	9	43250	46580		0
8~GRC11053357	60	1	9	43250	46580		0
8~GRC11053358	60	1	9	43250	46580		0
8~GRC11053359	60	1	9	43250	46580		0
8~GRC11053360	60	1	9	43250	46580		0
8~GRC11053362	60	1	9	43250	46580		0
8~GRC11053363	60	1	9	43250	46580		0
8~GRC11053364	60	1	9	43250	46580		0
8~Kumyk22	60	1	9	43250	46580		0
8~kumyks1	60	1	9	43250	46580		0
8~kumyks4	60	1	9	43250	46580		0
8~kumyks41	60	1	9	43250	46580		0
8~kumyks44	60	1	9	43250	46580		0
8~kumyks90	60	1	9	43250	46580		0
8~kumyks93	60	1	9	43250	46580		0
8~kumyks94	60	1	9	43250	46580		0
8~kumyks97	60	1	9	43250	46580		0
8~kumyks98	60	1	9	43250	46580		0
54~KRD-14	13	3	3	40180	44510		4
54~KRD-31	13	3	3	40180	44510		4
54~KRD-40	13	3	3	40180	44510		4
54~KRD-43	13	3	3	40180	44510		4
54~KRD-45	13	3	3	40180	44510		4
54~KRD-49	13	3	3	40180	44510		4
54~KRD-5	13	3	3	40180	44510		4
54~KRD-8	13	3	3	40180	44510		4
54~kurd1101	13	3	3	40180	44510		4
54~kurd1156	13	3	3	40180	44510		4
54~kurd1159	13	3	3	40180	44510		4
124~KurdishJew1	33	4	6	36190	44010		9
124~KurdishJew2	33	4	6	36190	44010		9
124~KurdishJew3	33	4	6	36190	44010		9
124~KurdishJew4	33	4	6	36190	44010		9
124~KurdishJew5	33	4	6	36190	44010		9
Lak_DAG-325	60	0	0	42170	47120		4
Lak_DAG-335	60	0	0	42170	47120		4
Lak_DAG-336	60	0	0	42170	47120		4
Lak_DAG-344	60	0	0	42170	47120		4
Lak_DAG-371	60	0	0	42170	47120		4
Lak_DAG-372	60	0	0	42170	47120		4
Lak_DAG-376	60	0	0	42170	47120		4
Lak_DAG-388	60	0	0	42170	47120		4
Lak_DAG-390	60	0	0	42170	47120		4
Lak_DAG-400	60	0	0	42170	47120		4
Lak_DAG352_lak	60	0	0	42170	47120		4
Lak_DAG355_lak	60	0	0	42170	47120		4
Lak_DAG366_lak	60	0	0	42170	47120		4
Lak_DAG367_lak	60	0	0	42170	47120		4
Lak_DAG387_lak	60	0	0	42170	47120		4
Lak_DAG393_lak	60	0	0	42170	47120		4
Lak_DAG397_lak	60	0	0	42170	47120		4
Lak_GRC11053310	60	0	0	42170	47120		4
Lak_GRC11053311	60	0	0	42170	47120		4
Lak_GRC11053312	60	0	0	42170	47120		4
Lak_GRC11053313	60	0	0	42170	47120		4
Lak_GRC11053314	60	0	0	42170	47120		4
Lak_GRC11053315	60	0	0	42170	47120		4
Lak_GRC11053316	60	0	0	42170	47120		4
Lak_GRC11053317	60	0	0	42170	47120		4
Lak_GRC11053318	60	0	0	42170	47120		4
Lak_GRC11053319	60	0	0	42170	47120		4
Lak_GRC11053320	60	0	0	42170	47120		4
Lak_GRC11053321	60	0	0	42170	47120		4
Lak_GRC11053322	60	0	0	42170	47120		4
Lak_GRC11053323	60	0	0	42170	47120		4
Lak_GRC11053324	60	0	0	42170	47120		4
Lak_GRC11053325	60	0	0	42170	47120		4
Lak_GRC11053326	60	0	0	42170	47120		4
Lak_GRC11053327	60	0	0	42170	47120		4
Lak_GRC11053464	60	0	0	42170	47120		4
Lak_GRC11053465	60	0	0	42170	47120		4
Lak_GRC11053466	60	0	0	42170	47120		4
Lak_GRC11053467	60	0	0	42170	47120		4
Lak_GRC11053469	60	0	0	42170	47120		4
Lak_GRC11053470	60	0	0	42170	47120		4
Lak_GRC11053471	60	0	0	42170	47120		4
Lak_GRC11053472	60	0	0	42170	47120		4
Lak_GRC11053473	60	0	0	42170	47120		4
Lak_GRC11053474	60	0	0	42170	47120		4
Lak_GRC11053475	60	0	0	42170	47120		4
Lak_GRC11053476	60	0	0	42170	47120		4
Lak_GRC11053477	60	0	0	42170	47120		4
Lak_GRC11053478	60	0	0	42170	47120		4
Lak_GRC11053479	60	0	0	42170	47120		4
Lak_GRC11053480	60	0	0	42170	47120		4
Lak_GRC11053481	60	0	0	42170	47120		4
93~Lebanese10AR37	40	4	4	33900	35510		6
93~Lebanese15AR37	40	4	4	33900	35510		6
93~Lebanese1AQ127	40	4	4	33900	35510		6
93~Lebanese1AQ170	40	4	4	33900	35510		6
93~Lebanese22BA23	40	4	4	33900	35510		6
93~Lebanese4AQ115	40	4	4	33900	35510		6
93~Lebanese6AQ115	40	4	4	33900	35510		6
93~Lebanese6AQ170	40	4	4	33900	35510		6
93~Lebanese8AS15	40	4	4	33900	35510		6
69~1056	40	4	4	33820	35570		0
69~1153	40	4	4	33820	35570		0
69~1247	40	4	4	33820	35570		0
69~1271	40	4	4	33820	35570		0
69~252	40	4	4	33820	35570		0
69~555	40	4	4	33820	35570		0
69~799	40	4	4	33820	35570		0
69~927	40	4	4	33820	35570		0
69~971	40	4	4	33820	35570		0
69~981	40	4	4	33820	35570		0
70~R01C01	40	4	4	33820	35570		0
70~R01C02	40	4	4	33820	35570		0
70~R02C02	40	4	4	33820	35570		0
70~R03C01	40	4	4	33820	35570		0
70~R03C02	40	4	4	33820	35570		0
70~R04C01	40	4	4	33820	35570		0
70~R04C02	40	4	4	33820	35570		0
70~R05C01	40	4	4	33820	35570		0
70~R05C02	40	4	4	33820	35570		0
70~R06C01	40	4	4	33820	35570		0
116~R01C02	40	4	4	33820	35570		0
116~R03C01	40	4	4	33820	35570		0
116~R03C02	40	4	4	33820	35570		0
116~R04C02	40	4	4	33820	35570		0
116~R05C01	40	4	4	33820	35570		0
116~R05C02	40	4	4	33820	35570		0
116~R06C02	40	4	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9236445147_R04C01	40	4	4	33820	35570		0
94~R01C01	40	4	4	33820	35570		0
94~R01C02	40	4	4	33820	35570		0
94~R02C01	40	4	4	33820	35570		0
94~R03C01	40	4	4	33820	35570		0
94~R03C02	40	4	4	33820	35570		0
94~R04C02	40	4	4	33820	35570		0
94~R05C02	40	4	4	33820	35570		0
94~R06C01	40	4	4	33820	35570		0
94~R06C02	40	4	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9236445206_R04C02	40	4	4	33820	35570		0
210~R01C01	40	4	4	33820	35570		0
210~R05C02	40	4	4	33820	35570		0
117~R01C01	40	4	4	33820	35570		0
117~R01C02	40	4	4	33820	35570		0
117~R02C02	40	4	4	33820	35570		0
117~R03C02	40	4	4	33820	35570		0
117~R04C01	40	4	4	33820	35570		0
117~R04C02	40	4	4	33820	35570		0
117~R06C02	40	4	4	33820	35570		0
Lebanese_Maronite_Christian_Zgharta_9238348017_R06C02	40	4	4	33820	35570		0
103~R01C01	40	4	4	33820	35570		0
103~R01C02	40	4	4	33820	35570		0
103~R02C01	40	4	4	33820	35570		0
103~R02C02	40	4	4	33820	35570		0
103~R03C01	40	4	4	33820	35570		0
103~R03C02	40	4	4	33820	35570		0
103~R04C01	40	4	4	33820	35570		0
103~R05C02	40	4	4	33820	35570		0
184~R04C02	40	4	4	33820	35570		0
184~R05C01	40	4	4	33820	35570		0
184~R05C02	40	4	4	33820	35570		0
55~Lebanese10AQ127	40	4	4	33900	35510		6
55~Lebanese11AS14	40	4	4	33900	35510		6
55~Lebanese20AR21	40	4	4	33900	35510		6
55~Lebanese24AR27	40	4	4	33900	35510		6
55~Lebanese2AQ121	40	4	4	33900	35510		6
55~Lebanese2AQ127	40	4	4	33900	35510		6
55~Lebanese30AR21	40	4	4	33900	35510		6
55~Lebanese6AS15	40	4	4	33900	35510		6
55~Lebanese7AQ150	40	4	4	33900	35510		6
55~Lebanese7AR20	40	4	4	33900	35510		6
55~Lebanese7AR23	40	4	4	33900	35510		6
140~R01C02	40	4	4	33820	35570		0
140~R04C02	40	4	4	33820	35570		0
140~R05C02	40	4	4	33820	35570		0
140~R06C01	40	4	4	33820	35570		0
140~R06C02	40	4	4	33820	35570		0
71~R01C01	40	4	4	33820	35570		0
71~R01C02	40	4	4	33820	35570		0
71~R02C01	40	4	4	33820	35570		0
71~R02C02	40	4	4	33820	35570		0
71~R03C01	40	4	4	33820	35570		0
71~R03C02	40	4	4	33820	35570		0
71~R04C01	40	4	4	33820	35570		0
71~R04C02	40	4	4	33820	35570		0
71~R05C01	40	4	4	33820	35570		0
71~R05C02	40	4	4	33820	35570		0
72~R01C01	40	4	4	33820	35570		0
72~R02C01	40	4	4	33820	35570		0
72~R02C02	40	4	4	33820	35570		0
72~R03C01	40	4	4	33820	35570		0
72~R03C02	40	4	4	33820	35570		0
72~R04C02	40	4	4	33820	35570		0
72~R05C01	40	4	4	33820	35570		0
72~R05C02	40	4	4	33820	35570		0
72~R06C01	40	4	4	33820	35570		0
72~R06C02	40	4	4	33820	35570		0
73~R01C02	40	4	4	33820	35570		0
73~R02C01	40	4	4	33820	35570		0
73~R02C02	40	4	4	33820	35570		0
73~R03C01	40	4	4	33820	35570		0
73~R03C02	40	4	4	33820	35570		0
73~R04C01	40	4	4	33820	35570		0
73~R04C02	40	4	4	33820	35570		0
73~R05C01	40	4	4	33820	35570		0
73~R06C01	40	4	4	33820	35570		0
73~R06C02	40	4	4	33820	35570		0
Lebanese_Orthodox_Christian_Koura_9238348012_R05C02	40	4	4	33820	35570		0
Lebanese_Orthodox_Christian_Koura_9238348074_R02C02	40	4	4	33820	35570		0
185~R04C02	40	4	4	33820	35570		0
185~R05C02	40	4	4	33820	35570		0
185~R06C02	40	4	4	33820	35570		0
74~R01C01	40	4	4	33820	35570		0
74~R01C02	40	4	4	33820	35570		0
74~R02C01	40	4	4	33820	35570		0
74~R02C02	40	4	4	33820	35570		0
74~R03C01	40	4	4	33820	35570		0
74~R03C02	40	4	4	33820	35570		0
74~R04C01	40	4	4	33820	35570		0
74~R04C02	40	4	4	33820	35570		0
74~R05C02	40	4	4	33820	35570		0
74~R06C01	40	4	4	33820	35570		0
7~10AT105	40	4	4	33820	35570		0
7~10AT108	40	4	4	33820	35570		0
7~10AT110	40	4	4	33820	35570		0
7~10AT112	40	4	4	33820	35570		0
7~11AT108	40	4	4	33820	35570		0
7~12AT109	40	4	4	33820	35570		0
7~12AT114	40	4	4	33820	35570		0
7~13AT106	40	4	4	33820	35570		0
7~13AT114	40	4	4	33820	35570		0
7~15AT106	40	4	4	33820	35570		0
7~15AT107	40	4	4	33820	35570		0
7~15AT110	40	4	4	33820	35570		0
7~15AT112	40	4	4	33820	35570		0
7~1AT110	40	4	4	33820	35570		0
7~2AT112	40	4	4	33820	35570		0
7~3AT109	40	4	4	33820	35570		0
7~3AT115	40	4	4	33820	35570		0
7~4AT110	40	4	4	33820	35570		0
7~4AT114	40	4	4	33820	35570		0
7~5AT114	40	4	4	33820	35570		0
7~6AT112	40	4	4	33820	35570		0
7~6AT114	40	4	4	33820	35570		0
7~7AT107	40	4	4	33820	35570		0
7~7AT109	40	4	4	33820	35570		0
7~7AT112	40	4	4	33820	35570		0
7~7AT113	40	4	4	33820	35570		0
7~8AT108	40	4	4	33820	35570		0
7~8AT110	40	4	4	33820	35570		0
1~11AT111	40	4	4	33820	35570		0
1~11AT115	40	4	4	33820	35570		0
1~12AT108	40	4	4	33820	35570		0
1~12AT110	40	4	4	33820	35570		0
1~12AT113	40	4	4	33820	35570		0
1~13AT105	40	4	4	33820	35570		0
1~13AT111	40	4	4	33820	35570		0
1~13AT112	40	4	4	33820	35570		0
1~13AT115	40	4	4	33820	35570		0
1~14AT105	40	4	4	33820	35570		0
1~14AT110	40	4	4	33820	35570		0
1~15AT109	40	4	4	33820	35570		0
1~16AT107	40	4	4	33820	35570		0
1~16AT110	40	4	4	33820	35570		0
1~16AT113	40	4	4	33820	35570		0
1~2AT106	40	4	4	33820	35570		0
1~2AT113	40	4	4	33820	35570		0
1~2AT114	40	4	4	33820	35570		0
1~3AT106	40	4	4	33820	35570		0
1~3AT108	40	4	4	33820	35570		0
1~3AT110	40	4	4	33820	35570		0
1~3AT112	40	4	4	33820	35570		0
1~4AT106	40	4	4	33820	35570		0
1~4AT108	40	4	4	33820	35570		0
1~4AT109	40	4	4	33820	35570		0
1~4AT111	40	4	4	33820	35570		0
1~4AT112	40	4	4	33820	35570		0
1~4AT115	40	4	4	33820	35570		0
1~5AT106	40	4	4	33820	35570		0
1~5AT109	40	4	4	33820	35570		0
1~5AT110	40	4	4	33820	35570		0
1~5AT115	40	4	4	33820	35570		0
1~6AT115	40	4	4	33820	35570		0
1~7AT105	40	4	4	33820	35570		0
1~7AT111	40	4	4	33820	35570		0
1~7AT114	40	4	4	33820	35570		0
1~7AT115	40	4	4	33820	35570		0
1~8AT109	40	4	4	33820	35570		0
1~9AT107	40	4	4	33820	35570		0
1~9AT110	40	4	4	33820	35570		0
1~9AT111	40	4	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236442092_R02C01	40	4	4	33820	35570		0
186~R02C01	40	4	4	33820	35570		0
186~R02C02	40	4	4	33820	35570		0
186~R04C01	40	4	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9236445201_R04C01	40	4	4	33820	35570		0
187~R03C02	40	4	4	33820	35570		0
187~R05C02	40	4	4	33820	35570		0
187~R06C02	40	4	4	33820	35570		0
188~R03C01	40	4	4	33820	35570		0
188~R05C01	40	4	4	33820	35570		0
188~R06C01	40	4	4	33820	35570		0
158~R04C02	40	4	4	33820	35570		0
158~R05C01	40	4	4	33820	35570		0
158~R06C01	40	4	4	33820	35570		0
158~R06C02	40	4	4	33820	35570		0
141~R01C02	40	4	4	33820	35570		0
141~R02C02	40	4	4	33820	35570		0
141~R03C02	40	4	4	33820	35570		0
141~R06C01	40	4	4	33820	35570		0
141~R06C02	40	4	4	33820	35570		0
142~R03C02	40	4	4	33820	35570		0
142~R04C01	40	4	4	33820	35570		0
142~R04C02	40	4	4	33820	35570		0
142~R06C01	40	4	4	33820	35570		0
142~R06C02	40	4	4	33820	35570		0
143~R01C01	40	4	4	33820	35570		0
143~R02C01	40	4	4	33820	35570		0
143~R03C02	40	4	4	33820	35570		0
143~R06C01	40	4	4	33820	35570		0
143~R06C02	40	4	4	33820	35570		0
144~R01C01	40	4	4	33820	35570		0
144~R02C02	40	4	4	33820	35570		0
144~R04C01	40	4	4	33820	35570		0
144~R04C02	40	4	4	33820	35570		0
144~R06C01	40	4	4	33820	35570		0
189~R01C01	40	4	4	33820	35570		0
189~R01C02	40	4	4	33820	35570		0
189~R03C01	40	4	4	33820	35570		0
145~R01C01	40	4	4	33820	35570		0
145~R03C02	40	4	4	33820	35570		0
145~R04C01	40	4	4	33820	35570		0
145~R05C01	40	4	4	33820	35570		0
145~R05C02	40	4	4	33820	35570		0
Lebanese_Sunni_Muslim_Dinniyeh_9238348151_R04C01	40	4	4	33820	35570		0
159~R01C01	40	4	4	33820	35570		0
159~R01C02	40	4	4	33820	35570		0
159~R03C01	40	4	4	33820	35570		0
159~R05C02	40	4	4	33820	35570		0
211~R01C01	40	4	4	33820	35570		0
211~R01C02	40	4	4	33820	35570		0
Lezgin_GRC10047437	60	0	0	42120	48180		0
Lezgin_GRC10047438	60	0	0	42120	48180		0
Lezgin_GRC10047462	60	0	0	42120	48180		0
48~LibyaJew1405	41	4	6	32880	13190		6
48~LibyaJew1439	41	4	6	32880	13190		6
48~LibyaJew1465	41	4	6	32880	13190		6
48~LibyaJew1579	41	4	6	32880	13190		6
48~LibyaJew1605	41	4	6	32880	13190		6
48~LibyaJew1611	41	4	6	32880	13190		6
48~LibyanJew1104	41	4	6	32920	13180		0
48~LibyanJew1263	41	4	6	32920	13180		0
48~LibyanJew1438	41	4	6	32920	13180		0
48~LibyanJew1462	41	4	6	32920	13180		0
48~LibyanJew1601	41	4	6	32920	13180		0
26~LIB11	41	5	5	32880	13190		6
26~LIB12	41	5	5	32880	13190		6
26~LIB13	41	5	5	32880	13190		6
26~LIB173	41	5	5	32880	13190		6
26~LIB18	41	5	5	32880	13190		6
26~LIB19	41	5	5	32880	13190		6
26~LIB23	41	5	5	32880	13190		6
26~LIB27	41	5	5	32880	13190		6
26~LIB3	41	5	5	32880	13190		6
26~LIB30	41	5	5	32880	13190		6
26~LIB5	41	5	5	32880	13190		6
26~LIB50	41	5	5	32880	13190		6
26~LIB51	41	5	5	32880	13190		6
26~LIB7	41	5	5	32880	13190		6
26~LIB8	41	5	5	32880	13190		6
26~LIB9	41	5	5	32880	13190		6
Makrani	19	3	10	26000	64000	6	8
160~Mandaean01	33	4	8	33310	44360		5
160~Mandaean02	33	4	8	33310	44360		5
160~Sabian01	33	4	8	33310	44360		5
105~GRC12118098	31	4	6	33530	-7580		6
105~GRC12118103	31	4	6	33530	-7580		6
105~GRC12118104	31	4	6	33530	-7580		6
212~Jew01	31	4	6	33530	-7580		6
212~Jew02	31	4	6	33530	-7580		6
105~MoroccanJew4683	31	4	6	34020	-6840		0
105~MoroccanJew4789	31	4	6	34020	-6840		0
105~MoroccanJew5126	31	4	6	34020	-6840		0
105~MoroccanJew5168	31	4	6	34020	-6840		0
Moroccan_Jew_Morocco_South_Jew	31	4	6	33530	-7580		6
213~Jew1	31	4	6	33530	-7580		6
213~Jew2	31	4	6	33530	-7580		6
214~Jew1	31	4	6	33530	-7580		6
214~Jew2	31	4	6	33530	-7580		6
Moroccan_Jew_Tiznit_Jew	31	4	6	33530	-7580		6
104~MCA14	31	5	5	33530	-7580		6
104~MCA16	31	5	5	33530	-7580		6
104~MCA19	31	5	5	33530	-7580		6
104~MCA37	31	5	5	33530	-7580		6
104~MCA39	31	5	5	33530	-7580		6
104~MCA7	31	5	5	33530	-7580		6
104~MCA8	31	5	5	33530	-7580		6
104~MCA9	31	5	5	33530	-7580		6
22~MCH11	31	5	5	33530	-7580		6
22~MCH12	31	5	5	33530	-7580		6
22~MCH13	31	5	5	33530	-7580		6
22~MCH16	31	5	5	33530	-7580		6
22~MCH18	31	5	5	33530	-7580		6
22~MCH7	31	5	5	33530	-7580		6
22~MCH8	31	5	5	33530	-7580		6
22~MCH9	31	5	5	33530	-7580		6
22~MNA1	31	5	5	33530	-7580		6
22~MNA3	31	5	5	33530	-7580		6
22~MNA4	31	5	5	33530	-7580		6
22~MNA6	31	5	5	33530	-7580		6
22~MNA8	31	5	5	33530	-7580		6
22~MNA9	31	5	5	33530	-7580		6
22~MOJ2	31	5	5	33530	-7580		6
22~MOJ3	31	5	5	33530	-7580		6
22~MOJ6	31	5	5	33530	-7580		6
22~MOJ8	31	5	5	33530	-7580		6
106~ERR12	31	5	5	33530	-7580		6
106~ERR18	31	5	5	33530	-7580		6
106~MOU12	31	5	5	33530	-7580		6
106~MOU15	31	5	5	33530	-7580		6
106~MOU18	31	5	5	33530	-7580		6
106~MOU4	31	5	5	33530	-7580		6
106~MOU5	31	5	5	33530	-7580		6
106~MOU6	31	5	5	33530	-7580		6
190~GRC12118114	17	4	6	41370	48520		9
190~GRC12118116	17	4	6	41370	48520		9
17~GRC11053365	60	4	6	42300	46300		9
17~GRC11053366	60	4	6	42300	46300		9
17~GRC11053367	60	4	6	42300	46300		9
17~GRC11053368	60	4	6	42300	46300		9
17~GRC11053369	60	4	6	42300	46300		9
17~GRC11053373	60	4	6	42300	46300		9
17~GRC11053374	60	4	6	42300	46300		9
17~GRC11053375	60	4	6	42300	46300		9
17~GRC11053377	60	4	6	42300	46300		9
17~GRC11053378	60	4	6	42300	46300		9
17~GRC11053379	60	4	6	42300	46300		9
17~GRC11053380	60	4	6	42300	46300		9
17~GRC11053381	60	4	6	42300	46300		9
17~GRC11053382	60	4	6	42300	46300		9
17~GRC11053383	60	4	6	42300	46300		9
17~MJ001	60	4	6	42300	46300		9
17~MJ002	60	4	6	42300	46300		9
17~MountainJewMQ	60	4	6	42300	46300		9
Mozabite	12	5	5	32000	3000	19	8
Mozabite_HGDP01266	12	5	5	32000	3000		2
North_Ossetian_North_Ossetian1	64	3	10	41770	20840		11
191~NorthOssetia12	60	3	10	43020	44650		0
191~NorthOssetia17	60	3	10	43020	44650		0
191~NorthOssetia20	64	3	10	41770	20840		11
125~OCE-058	60	3	10	43120	43550		4
125~OCE-155	60	3	10	43120	43550		4
125~OCE-160	60	3	10	43120	43550		4
125~OCE-161	60	3	10	43120	43550		4
125~OCE-195	60	3	10	43120	43550		4
125~OCE-224	60	3	10	43120	43550		4
Palestinian	46	4	4	32000	35000	9	8
215~Sahour1	46	4	4	32000	35000		8
215~Sahour2	46	4	4	32000	35000		8
146~YPTPT038	19	3	10	31550	74350		12		2
146~YPTPT039	19	3	10	31550	74350		12		2
146~YPTPT059	19	3	10	31550	74350		12		2
146~YPTPT061	19	3	10	31550	74350		12		3
146~YPTPT097	19	3	10	31550	74350		12		4
Pamiri_Ishkashim_tdj252_ishkashim	56	3	10	36720	71600		0
Pamiri_Ishkashim_tdj255_ishkashim	56	3	10	36720	71600		0
Pamiri_Ishkashim_tdj258_ishkashim	56	3	10	37500	71500		13
Pamiri_Ishkashim_tdj269_ishkashim	56	3	10	36720	71600		0
Pamiri_Ishkashim_tdj291_ishkashim	56	3	10	37500	71500		13
Pamiri_Ishkashim_tdj447_ishkashim	56	3	10	37500	71500		13
Pamiri_Ishkashim_tdj775_ishkashim	56	3	10	37500	71500		13
Pamiri_Ishkashim_tdj938_ishkashim	56	3	10	37500	71500		13
Pamiri_Rushan_tdj12_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj261_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj277_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj508_rushan	56	3	10	37900	72170		0
Pamiri_Rushan_tdj521_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj529_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj54_rushan	56	3	10	37500	71500		13
Pamiri_Rushan_tdj868_rushan	56	3	10	37900	72170		0
Pamiri_Sarikoli_E06_000_5555_0022	56	3	10	37500	71500		13
Pamiri_Sarikoli_E07_000_5555_0023	56	3	10	37500	71500		13
Pamiri_Sarikoli_E08_000_5555_0024	56	3	10	37500	71500		13
Pamiri_Sarikoli_E09_000_5555_0025	56	3	10	37500	71500		13
Pamiri_Sarikoli_E10_000_5555_0026	56	3	10	37500	71500		13
Pamiri_Sarikoli_E11_000_5555_0027	56	3	10	37500	71500		13
Pamiri_Sarikoli_E12_000_5555_0028	56	3	10	37500	71500		13
Pamiri_Sarikoli_F01_000_5555_0029	56	3	10	37500	71500		13
Pamiri_Sarikoli_F02_000_5555_0030	56	3	10	37500	71500		13
Pamiri_Sarikoli_F03_000_5555_0031	56	3	10	37500	71500		13
Pamiri_Sarikoli_F04_000_5555_0032	56	3	10	37500	71500		13
Pamiri_Sarikoli_F05_000_5555_0033	56	3	10	37500	71500		13
Pamiri_Sarikoli_F06_000_5555_0034	56	3	10	37500	71500		13
Pamiri_Sarikoli_F07_000_5555_0035	56	3	10	37500	71500		13
Pamiri_Sarikoli_F08_000_5555_0036	56	3	10	37500	71500		13
Pamiri_Sarikoli_F09_000_5555_0037	56	3	10	37500	71500		13
Pamiri_Sarikoli_F10_000_5555_0038	56	3	10	37500	71500		13
Pamiri_Sarikoli_F11_000_5555_0039	56	3	10	37500	71500		13
Pamiri_Sarikoli_F12_000_5555_0040	56	3	10	37500	71500		13
Pamiri_Sarikoli_G01_000_5555_0041	56	3	10	37500	71500		13
Pamiri_Sarikoli_G02_000_5555_0042	56	3	10	37500	71500		13
Pamiri_Sarikoli_G03_000_5555_0043	56	3	10	37500	71500		13
Pamiri_Sarikoli_G04_000_5555_0044	56	3	10	37500	71500		13
Pamiri_Sarikoli_G05_000_5555_0045	56	3	10	37500	71500		13
Pamiri_Sarikoli_G06_000_5555_0046	56	3	10	37500	71500		13
Pamiri_Sarikoli_G07_000_5555_0047	56	3	10	37500	71500		13
Pamiri_Sarikoli_G08_000_5555_0048	56	3	10	37500	71500		13
Pamiri_Sarikoli_G09_000_5555_0049	56	3	10	37500	71500		13
Pamiri_Sarikoli_G10_000_5555_0050	56	3	10	37500	71500		13
Pamiri_Sarikoli_G11_000_5555_0051	56	3	10	37500	71500		13
Pamiri_Sarikoli_G12_000_5555_0052	56	3	10	37500	71500		13
Pamiri_Sarikoli_H01_000_5555_0053	56	3	10	37500	71500		13
Pamiri_Sarikoli_H02_000_5555_0054	56	3	10	37500	71500		13
Pamiri_Sarikoli_H03_000_5555_0055	56	3	10	37500	71500		13
Pamiri_Sarikoli_H04_000_5555_0056	56	3	10	37500	71500		13
Pamiri_Sarikoli_H05_000_5555_0057	56	3	10	37500	71500		13
Pamiri_Sarikoli_H06_000_5555_0058	56	3	10	37500	71500		13
Pamiri_Sarikoli_H07_000_5555_0059	56	3	10	37500	71500		13
Pamiri_Sarikoli_H08_000_5555_0060	56	3	10	37500	71500		13
Pamiri_Sarikoli_H09_000_5555_0061	56	3	10	37500	71500		13
Pamiri_Sarikoli_H10_000_5555_0062	56	3	10	37500	71500		13
Pamiri_Sarikoli_H11_000_5555_0063	56	3	10	37500	71500		13
Pamiri_Sarikoli_H12_000_5555_0064	56	3	10	37500	71500		13
107~WGC059846D	56	3	10	37500	71500		13
107~WGC059848D	56	3	10	37500	71500		13
107~WGC059855D	56	3	10	37500	71500		13
107~WGC059857D	56	3	10	37500	71500		13
107~WGC059909D	56	3	10	37500	71500		13
107~WGC061730D	56	3	10	37500	71500		13
107~WGC061731D	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj126_shugnan	56	3	10	37620	71450		0
Pamiri_Shugnan_tdj262_shugnan	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj275_shugnan	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj305_shugnan	56	3	10	37620	71450		0
Pamiri_Shugnan_tdj409_shugnan	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj412_shugnan	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj430_shugnan	56	3	10	37500	71500		13
Pamiri_Shugnan_tdj979_shugnan	56	3	10	37620	71450		0
Pamiri_Wakhi_G04_000_1000_7685	56	3	10	37500	71500		13
Pamiri_Wakhi_G05_000_1000_7692	56	3	10	37500	71500		13
Pamiri_Wakhi_G06_000_1000_7708	56	3	10	37500	71500		13
Pamiri_Wakhi_G07_000_1000_7715	56	3	10	37500	71500		13
Pamiri_Wakhi_G08_000_1000_7722	56	3	10	37500	71500		13
Pamiri_Wakhi_G09_000_1000_7739	56	3	10	37500	71500		13
Pamiri_Wakhi_G10_000_1000_7746	56	3	10	37500	71500		13
Pamiri_Wakhi_G11_000_1000_7753	56	3	10	37500	71500		13
Pamiri_Wakhi_G12_000_1000_7760	56	3	10	37500	71500		13
Pamiri_Wakhi_H01_000_1000_7777	56	3	10	37500	71500		13
Pamiri_Wakhi_H02_000_1000_7784	56	3	10	37500	71500		13
Pamiri_Wakhi_H03_000_1000_7791	56	3	10	37500	71500		13
Pamiri_Wakhi_H04_000_1000_7807	56	3	10	37500	71500		13
Pamiri_Wakhi_H05_000_1000_7814	56	3	10	37500	71500		13
Pamiri_Wakhi_H06_000_1000_7821	56	3	10	37500	71500		13
Pamiri_Wakhi_H07_000_1000_7838	56	3	10	37500	71500		13
Pamiri_Wakhi_H08_000_1000_7845	56	3	10	37500	71500		13
Pamiri_Wakhi_H09_000_1000_7852	56	3	10	37500	71500		13
Pamiri_Wakhi_H10_000_1000_7869	56	3	10	37500	71500		13
Pamiri_Wakhi_H11_000_1000_7876	56	3	10	37500	71500		13
Pamiri_Wakhi_H12_000_1000_7883	56	3	10	37500	71500		13
5~Parsi10	65	3	10	22300	72600		13
5~Parsi11	65	3	10	22300	72600		13
5~Parsi13	65	3	10	22300	72600		13
5~Parsi2	65	3	10	22300	72600		13
5~Parsi26	65	3	10	22300	72600		13
5~Parsi34	65	3	10	22300	72600		13
5~Parsi4	65	3	10	22300	72600		13
5~Parsi7	65	3	10	22300	72600		13
5~Parsi8	65	3	10	22300	72600		13
5~SSP107	65	3	10	22300	72600		13
5~SSP124	65	3	10	22300	72600		13
5~SSP142	65	3	10	22300	72600		13
5~SSP158	65	3	10	22300	72600		13
5~SSP160	65	3	10	22300	72600		13
5~SSP161	65	3	10	22300	72600		13
5~SSP176	65	3	10	22300	72600		13
5~SSP184	65	3	10	22300	72600		13
5~SSP72	65	3	10	22300	72600		13
5~SSP96	65	3	10	22300	72600		13
5~Z177	65	3	10	22300	72600		13
5~Z178	65	3	10	22300	72600		13
5~Z179	65	3	10	22300	72600		13
5~Z180	65	3	10	22300	72600		13
5~Z181	65	3	10	22300	72600		13
5~Z182	65	3	10	22300	72600		13
5~Z183	65	3	10	22300	72600		13
5~Z185	65	3	10	22300	72600		13
5~Z186	65	3	10	22300	72600		13
10~5544382	19	3	10	33680	73050		13
10~5544383	19	3	10	33680	73050		13
10~5544384	19	3	10	33680	73050		13
10~5544386	19	3	10	33680	73050		13
10~5544387	19	3	10	33680	73050		13
10~5544388	19	3	10	33680	73050		13
10~5544389	19	3	10	33680	73050		13
10~5544390	19	3	10	33680	73050		13
10~5544391	19	3	10	33680	73050		13
10~5544392	19	3	10	33680	73050		13
10~5544393	19	3	10	33680	73050		13
10~5544394	19	3	10	33680	73050		13
10~5544395	19	3	10	33680	73050		13
10~5544397	19	3	10	33680	73050		13
10~5544398	19	3	10	33680	73050		13
10~5544399	19	3	10	33680	73050		13
10~5544400	19	3	10	33680	73050		13
10~5544401	19	3	10	33680	73050		13
10~5544402	19	3	10	33680	73050		13
10~5544403	19	3	10	33680	73050		13
10~5544404	19	3	10	33680	73050		13
10~5544405	19	3	10	33680	73050		13
147~IGPPSTAFG001	44	3	10	34530	69170		13
147~IGPPSTAFG002	44	3	10	34530	69170		13
147~IGPPSTAFG003	44	3	10	34530	69170		13
147~IGPPSTAFG004	44	3	10	34530	69170		13
147~IGPPSTAFG005	44	3	10	34530	69170		13
161~20Af	44	3	10	34530	69170		13
161~22Af	44	3	10	34530	69170		13
161~8Af	44	3	10	34530	69170		13
162~Khost	44	3	10	34530	69170		13
216~Salarzai	44	3	10	34530	69170		13
216~Zazi	44	3	10	34530	69170		13
162~Salarzai	44	3	10	34530	69170		13
162~Shinwari01	44	3	10	34530	69170		13
162~Tarakhel	44	3	10	34530	69170		13
217~Paktia001	44	3	10	34530	69170		13
217~Paktia002	44	3	10	34530	69170		13
Pashtun_Northeast_Afghanistan_Kunar01	44	3	10	34530	69170		13
Pashtun_Pakistan	19	3	10	33490	70500	5	8
218~Bettani001	19	3	10	34010	71520		13
218~Bettani002	19	3	10	34010	71520		13
163~LZ	19	3	10	34010	71520		13
163~SH	19	3	10	34010	71520		13
163~ZA	19	3	10	34010	71520		13
163~ZG	19	3	10	34010	71520		13
219~PKN001	19	3	10	34010	71520		13
219~PKN002	19	3	10	34010	71520		13
4~T-11	19	3	10	34010	71520		13
4~T-120	19	3	10	34010	71520		13
4~T-121	19	3	10	34010	71520		13
4~T-124	19	3	10	34010	71520		13
4~T-127	19	3	10	34010	71520		13
4~T-144	19	3	10	34010	71520		13
4~T-159	19	3	10	34010	71520		13
4~T-167	19	3	10	34010	71520		13
4~T-172	19	3	10	34010	71520		13
4~T-173	19	3	10	34010	71520		13
4~T-174	19	3	10	34010	71520		13
4~T-175	19	3	10	34010	71520		13
4~T-179	19	3	10	34010	71520		13
4~T-183	19	3	10	34010	71520		13
4~T-19	19	3	10	34010	71520		13
4~T-192	19	3	10	34010	71520		13
4~T-214	19	3	10	34010	71520		13
4~T-215	19	3	10	34010	71520		13
4~T-216	19	3	10	34010	71520		13
4~T-218	19	3	10	34010	71520		13
4~T-224	19	3	10	34010	71520		13
4~T-239	19	3	10	34010	71520		13
4~T-247	19	3	10	34010	71520		13
4~T-26	19	3	10	34010	71520		13
4~T-55	19	3	10	34010	71520		13
4~T-74	19	3	10	34010	71520		13
4~T-78	19	3	10	34010	71520		13
4~T-79	19	3	10	34010	71520		13
4~T-81	19	3	10	34010	71520		13
3~U-302	19	3	10	34010	71520		13
3~U-304	19	3	10	34010	71520		13
3~U-306	19	3	10	34010	71520		13
3~U-310	19	3	10	34010	71520		13
3~U-311	19	3	10	34010	71520		13
3~U-315	19	3	10	34010	71520		13
3~U-316	19	3	10	34010	71520		13
3~U-317	19	3	10	34010	71520		13
3~U-319	19	3	10	34010	71520		13
3~U-320	19	3	10	34010	71520		13
3~U-321	19	3	10	34010	71520		13
3~U-325	19	3	10	34010	71520		13
3~U-326	19	3	10	34010	71520		13
3~U-328	19	3	10	34010	71520		13
3~U-330	19	3	10	34010	71520		13
3~U-332	19	3	10	34010	71520		13
3~U-333	19	3	10	34010	71520		13
3~U-334	19	3	10	34010	71520		13
3~U-336	19	3	10	34010	71520		13
3~U-338	19	3	10	34010	71520		13
3~U-339	19	3	10	34010	71520		13
3~U-342	19	3	10	34010	71520		13
3~U-343	19	3	10	34010	71520		13
3~U-344	19	3	10	34010	71520		13
3~U-348	19	3	10	34010	71520		13
3~U-349	19	3	10	34010	71520		13
3~U-355	19	3	10	34010	71520		13
3~U-360	19	3	10	34010	71520		13
3~U-362	19	3	10	34010	71520		13
3~U-370	19	3	10	34010	71520		13
3~U-372	19	3	10	34010	71520		13
2~Y-121	19	3	10	34010	71520		13
2~Y-122	19	3	10	34010	71520		13
2~Y-123	19	3	10	34010	71520		13
2~Y-126	19	3	10	34010	71520		13
2~Y-130	19	3	10	34010	71520		13
2~Y-131	19	3	10	34010	71520		13
2~Y-140	19	3	10	34010	71520		13
2~Y-162	19	3	10	34010	71520		13
2~Y-177	19	3	10	34010	71520		13
2~Y-185	19	3	10	34010	71520		13
2~Y-189	19	3	10	34010	71520		13
2~Y-195	19	3	10	34010	71520		13
2~Y-202	19	3	10	34010	71520		13
2~Y-203	19	3	10	34010	71520		13
2~Y-204	19	3	10	34010	71520		13
2~Y-210	19	3	10	34010	71520		13
2~Y-211	19	3	10	34010	71520		13
2~Y-216	19	3	10	34010	71520		13
2~Y-222	19	3	10	34010	71520		13
2~Y-225	19	3	10	34010	71520		13
2~Y-228	19	3	10	34010	71520		13
2~Y-258	19	3	10	34010	71520		13
2~Y-273	19	3	10	34010	71520		13
2~Y-278	19	3	10	34010	71520		13
2~Y-285	19	3	10	34010	71520		13
2~Y-288	19	3	10	34010	71520		13
2~Y-292	19	3	10	34010	71520		13
2~Y-311	19	3	10	34010	71520		13
2~Y-317	19	3	10	34010	71520		13
2~Y-319	19	3	10	34010	71520		13
2~Y-325	19	3	10	34010	71520		13
2~Y-401	19	3	10	34010	71520		13
Pathan_Bhopal_Bhopali001	19	3	10	33490	70500		8
27~GRC10044905	60	0	0	42400	46600		5
27~GRC10044906	60	0	0	42400	46600		5
27~GRC10044907	60	0	0	42400	46600		5
27~GRC10044908	60	0	0	42400	46600		5
27~GRC10044909	60	0	0	42400	46600		5
27~GRC10044910	60	0	0	42400	46600		5
27~GRC10044911	60	0	0	42400	46600		5
27~GRC10044912	60	0	0	42400	46600		5
27~GRC10044913	60	0	0	42400	46600		5
27~GRC10044914	60	0	0	42400	46600		5
27~GRC10044915	60	0	0	42400	46600		5
27~GRC10044916	60	0	0	42400	46600		5
27~GRC10044919	60	0	0	42400	46600		5
27~GRC10044920	60	0	0	42400	46600		5
27~GRC10044921	60	0	0	42400	46600		5
27~GRC10044922	60	0	0	42400	46600		5
108~Romaniote1	51	4	6	39660	20850		9
108~Romaniote2	51	4	6	39660	20850		9
108~Romaniote3	51	4	6	39660	20850		9
108~Romaniote4	51	4	6	39660	20850		9
108~Romaniote5	51	4	6	39660	20850		9
108~Romaniote6	51	4	6	39660	20850		9
108~Romaniote7	51	4	6	39660	20850		9
11~SAH10	31	5	5	27300	-8900		0
11~SAH12	31	5	5	27300	-8900		0
11~SAH13	31	5	5	27300	-8900		0
11~SAH14	31	5	5	27300	-8900		0
11~SAH18	31	5	5	27300	-8900		0
11~SAH2	31	5	5	27300	-8900		0
11~SAH21	31	5	5	27300	-8900		0
11~SAH22	31	5	5	27300	-8900		0
11~SAH24	31	5	5	27300	-8900		0
11~SAH27	31	5	5	27300	-8900		0
11~SAH31	31	5	5	27300	-8900		0
11~SAH34	31	5	5	27300	-8900		0
11~SAH40	31	5	5	27300	-8900		0
11~SAH41	31	5	5	27300	-8900		0
11~SAH44	31	5	5	27300	-8900		0
11~SAH48	31	5	5	27300	-8900		0
11~SAH49	31	5	5	27300	-8900		0
11~SAH58	31	5	5	27300	-8900		0
11~SAH59	31	5	5	27300	-8900		0
11~SAH6	31	5	5	27300	-8900		0
11~SAH7	31	5	5	27300	-8900		0
11~SAH9	31	5	5	27300	-8900		0
126~149532	62	4	4	32200	35270		1
126~149533	62	4	4	32200	35270		1
126~168723	62	4	4	32200	35270		1
126~GSM537032	62	4	4	32200	35270		1
126~GSM537033	62	4	4	32200	35270		1
56~GRC10044071	7	2	2	18490	42520		0
56~GRC10044072	7	2	2	18490	42520		0
Saudi_Jizan_Jizan01	7	2	2	18490	42520		0
Saudi_Jizan_Jizan02	7	2	2	18490	42520		0
Saudi_Mecca_Mecca01	7	2	2	18490	42520		0
Saudi_Mecca_Mecca02	7	2	2	18490	42520		0
127~Najd01	7	2	2	18490	42520		0
127~Najd02	7	2	2	18490	42520		0
127~Najd03	7	2	2	18490	42520		0
127~Najd04	7	2	2	18490	42520		0
127~Najd05	7	2	2	18490	42520		0
127~Najd06	7	2	2	18490	42520		0
56~saudi1403	7	2	2	18490	42520		0
56~saudi1413	7	2	2	18490	42520		0
56~saudi1424	7	2	2	18490	42520		0
56~saudi1432	7	2	2	18490	42520		0
56~saudi1434	7	2	2	18490	42520		0
56~SaudiA1	7	2	2	18490	42520		0
56~SaudiA10	7	2	2	18490	42520		0
56~SaudiA4	7	2	2	18490	42520		0
56~SaudiA8	7	2	2	18490	42520		0
57~APPG7555949	7	2	2	24710	46670		10
57~APPG7555950	7	2	2	24710	46670		10
57~APPG7555951	7	2	2	24710	46670		10
57~APPG7555952	7	2	2	24710	46670		10
57~APPG7555953	7	2	2	24710	46670		10
57~APPG7623350	7	2	2	24710	46670		10
57~APPG7623351	7	2	2	24710	46670		10
57~APPG7836393	7	2	2	24710	46670		10
57~APPG7836398	7	2	2	24710	46670		10
57~APPG7836403	7	2	2	24710	46670		10
57~APPG7836408	7	2	2	24710	46670		10
45~APPG7555954	7	2	2	24710	46670		10
45~APPG7555955	7	2	2	24710	46670		10
45~APPG7555956	7	2	2	24710	46670		10
45~APPG7836394	7	2	2	24710	46670		10
45~APPG7836395	7	2	2	24710	46670		10
45~APPG7836397	7	2	2	24710	46670		10
45~APPG7836399	7	2	2	24710	46670		10
45~APPG7836402	7	2	2	24710	46670		10
45~APPG7836405	7	2	2	24710	46670		10
45~APPG7836406	7	2	2	24710	46670		10
45~APPG7836407	7	2	2	24710	46670		10
45~APPG7850840	7	2	2	24710	46670		10
45~APPG7850841	7	2	2	24710	46670		10
220~Aleppo01	11	4	4	35130	36870		0
220~Aleppo02	11	4	4	35130	36870		0
23~Ber10AH252	11	4	4	35130	36870		0
23~Ber12AG184	11	4	4	35130	36870		0
23~Ber12AL16	11	4	4	35130	36870		0
23~Ber13R7	11	4	4	35130	36870		0
23~Ber16AG177	11	4	4	35130	36870		0
23~Ber16AG184	11	4	4	35130	36870		0
23~Ber17AG181	11	4	4	35130	36870		0
23~Ber17AG57	11	4	4	35130	36870		0
23~Ber1AH252	11	4	4	35130	36870		0
23~Ber1AM54	11	4	4	35130	36870		0
23~Ber3AG163	11	4	4	35130	36870		0
23~Ber4AG112	11	4	4	35130	36870		0
23~Ber5AL10	11	4	4	35130	36870		0
23~Ber5AL16	11	4	4	35130	36870		0
23~Ber5R35	11	4	4	35130	36870		0
23~Ber6AG118	11	4	4	35130	36870		0
23~Ber7R59	11	4	4	35130	36870		0
23~Ber9AG181	11	4	4	35130	36870		0
Syrian_Hama_Hama01	11	4	4	35130	36870		0
Syrian_Hama_Hama02	11	4	4	35130	36870		0
Syrian_Homs_Homs01	11	4	4	35130	36870		0
Syrian_Homs_Homs02	11	4	4	35130	36870		0
192~SyriaJewK6	11	4	6	35130	36870		0
192~SyriaJewSY06	11	4	6	35130	36870		0
Tabasaran	60	0	0	41960	47820	3	4
58~DAG-090	60	0	0	41960	47820		4
58~DAG-122	60	0	0	41960	47820		4
58~DAG-123	60	0	0	41960	47820		4
58~DAG-124	60	0	0	41960	47820		4
58~DAG-127	60	0	0	41960	47820		4
58~DAG-147	60	0	0	41960	47820		4
58~DAG-152	60	0	0	41960	47820		4
58~DAG-160	60	0	0	41960	47820		4
58~DAG-178	60	0	0	41960	47820		4
58~DAG-183	60	0	0	41960	47820		4
59~TJ-0086	56	3	10	39370	68520		4		1
59~TJ-0091	56	3	10	39370	68520		4		1
59~TJ-0495	56	3	10	39370	68520		4		1
59~TJ-0796	56	3	10	39370	68520		4		1
59~TJ-0798	56	3	10	39370	68520		4		1
59~TJ-0807	56	3	10	39370	68520		4		1
59~TJ-0982	56	3	10	39370	68520		4		1
59~TJ-0984	56	3	10	39370	68520		4		1
59~TJ-0986	56	3	10	39370	68520		4		1
59~TJ-1032	56	3	10	39370	68520		4		1
59~TJ-1041	56	3	10	39370	68520		4		1
164~TJ-0484	56	3	10	38520	68530		4		1
164~TJ-0486	56	3	10	38520	68530		4		1
164~TJ-0686	56	3	10	38520	68530		4		1
164~TJ-0688	56	3	10	38520	68530		4		1
118~TJ-0108	56	3	10	37900	69770		4		1
118~TJ-0155	56	3	10	37900	69770		4		1
118~TJ-0500	56	3	10	37900	69770		4		1
118~TJ-0517	56	3	10	37900	69770		4		1
118~TJ-0555	56	3	10	37900	69770		4		1
118~TJ-0573	56	3	10	37900	69770		4		1
118~TJ-0574	56	3	10	37900	69770		4		1
Tajik_Yaghnobi_TJ0197_tadjik_yag	56	3	10	39370	68520		4		1
Tajik_Yaghnobi_TJ1095_tadjik_yag	56	3	10	39370	68520		4		1
Tajik_Yaghnobi_TJ1101_tadjik_yag	56	3	10	39370	68520		4		1
Tajik_Yaghnobi_TJ1110_tadjik_yag	56	3	10	39370	68520		4		1
Tajik_Yaghnobi_TJ1176_tadjik_yag	56	3	10	39370	68520		4		1
31~yag12B	56	3	10	39370	68520		4		1
31~yag14B	56	3	10	39370	68520		4		1
31~yag15B	56	3	10	39370	68520		4		1
31~yag16B	56	3	10	39370	68520		4		1
31~yag20B	56	3	10	39370	68520		4		1
31~yag23B	56	3	10	39370	68520		4		1
31~yag27	56	3	10	39370	68520		4		1
31~yag29	56	3	10	39370	68520		4		1
31~yag3A	56	3	10	39370	68520		4		1
31~yag42	56	3	10	39370	68520		4		1
31~yag50	56	3	10	39370	68520		4		1
31~yag52	56	3	10	39370	68520		4		1
31~yag53	56	3	10	39370	68520		4		1
31~yag60	56	3	10	39370	68520		4		1
31~yag7B	56	3	10	39370	68520		4		1
18~Astara01	17	3	3	38750	48850		5
18~IGPTLSROA001	17	3	3	38750	48850		5
18~IGPTLSROA002	17	3	3	38750	48850		5
18~IGPTLSROA003	17	3	3	38750	48850		5
18~Lankaran01	17	3	3	38750	48850		5
18~Lankaran02	17	3	3	38750	48850		5
18~Lankaran03	17	3	3	38750	48850		5
18~Lankaran04	17	3	3	38750	48850		5
18~Lankaran05	17	3	3	38750	48850		5
18~Lankaran06	17	3	3	38750	48850		5
18~Lankaran07	17	3	3	38750	48850		5
18~Lerik01	17	3	3	38750	48850		5
18~Lerik02	17	3	3	38750	48850		5
18~Lerik03	17	3	3	38750	48850		5
18~Lerik04	17	3	3	38750	48850		5
18~Masally01	17	3	3	38750	48850		5
18~Masally02	17	3	3	38750	48850		5
18~Masally03	17	3	3	38750	48850		5
128~Balakhany01	17	3	3	41360	48510		5
128~Khizi01	17	3	3	41360	48510		5
128~Lahij01	17	3	3	41360	48510		5
128~Lahij02	17	3	3	41360	48510		5
128~Quba01	17	3	3	41360	48510		5
128~Surakhany01	17	3	3	41360	48510		5
28~GRC11053417	60	3	3	42300	46300		5
28~GRC11053419	60	3	3	42300	46300		5
28~GRC11053420	60	3	3	42300	46300		5
28~GRC11053421	60	3	3	42300	46300		5
28~GRC11053422	60	3	3	42300	46300		5
28~GRC11053423	60	3	3	42300	46300		5
28~GRC11053424	60	3	3	42300	46300		5
28~GRC11053425	60	3	3	42300	46300		5
28~GRC11053427	60	3	3	42300	46300		5
28~GRC11053428	60	3	3	42300	46300		5
28~GRC11053429	60	3	3	42300	46300		5
28~GRC11053430	60	3	3	42300	46300		5
28~GRC11053431	60	3	3	42300	46300		5
28~GRC11053432	60	3	3	42300	46300		5
28~GRC11053433	60	3	3	42300	46300		5
36~GRC11053438	60	3	3	42300	46300		5
36~GRC11053441	60	3	3	42300	46300		5
36~GRC11053443	60	3	3	42300	46300		5
36~GRC11053444	60	3	3	42300	46300		5
36~GRC11053445	60	3	3	42300	46300		5
36~GRC11053450	60	3	3	42300	46300		5
36~GRC11053452	60	3	3	42300	46300		5
36~GRC11053453	60	3	3	42300	46300		5
36~GRC11053456	60	3	3	42300	46300		5
36~GRC11053457	60	3	3	42300	46300		5
36~GRC11053458	60	3	3	42300	46300		5
36~GRC11053462	60	3	3	42300	46300		5
36~GRC11053463	60	3	3	42300	46300		5
32~GRC10044932	60	0	0	42300	46300		5
32~GRC10044933	60	0	0	42300	46300		5
32~GRC10044934	60	0	0	42300	46300		5
32~GRC10044935	60	0	0	42300	46300		5
32~GRC10044936	60	0	0	42300	46300		5
32~GRC10044937	60	0	0	42300	46300		5
32~GRC10044938	60	0	0	42300	46300		5
32~GRC10044939	60	0	0	42300	46300		5
32~GRC10044940	60	0	0	42300	46300		5
32~GRC10044941	60	0	0	42300	46300		5
32~GRC10044943	60	0	0	42300	46300		5
32~GRC10044944	60	0	0	42300	46300		5
32~GRC10044945	60	0	0	42300	46300		5
32~GRC10044948	60	0	0	42300	46300		5
32~GRC10044949	60	0	0	42300	46300		5
Tsez_B_GRC10044950	60	0	0	42300	46300		5
Tsez_B_GRC10044951	60	0	0	42300	46300		5
Tsez_B_GRC10044952	60	0	0	42300	46300		5
Tsez_B_GRC10044953	60	0	0	42300	46300		5
Tunisia_Akouda_Msaken	55	5	5	35800	9800		5
33~Beja	55	5	5	35800	9800		5
33~Jemmel1	55	5	5	35800	9800		5
33~Jemmel2	55	5	5	35800	9800		5
33~Jemmel3	55	5	5	35800	9800		5
33~Jemmel4	55	5	5	35800	9800		5
33~Jemmel5	55	5	5	35800	9800		5
Tunisia_Jendouba_Nabeul_Medenine	55	5	5	35800	9800		5
33~Kasserine	55	5	5	35800	9800		5
Tunisia_Kef_Nafta	55	5	5	35800	9800		5
Tunisia_Kef_Sousse	55	5	5	35800	9800		5
33~Mahres	55	5	5	35800	9800		5
33~Msaken	55	5	5	35800	9800		5
Tunisia_Nfida_Jemmel	55	5	5	35800	9800		5
33~RuralBizerte	55	5	5	35800	9800		5
33~Sfax1	55	5	5	35800	9800		5
33~Sfax2	55	5	5	35800	9800		5
33~Sfax3	55	5	5	35800	9800		5
33~Sfax4	55	5	5	35800	9800		5
Tunisia_Tunis_RuralSfax	55	5	5	35800	9800		5
Tunisia_Tunis_Sousse_Sfax_Bizerte	55	5	5	35800	9800		5
33~Tunisois	55	5	5	35800	9800		5
46~1	55	5	5	36820	10170		0
46~10	55	5	5	36820	10170		0
46~11	55	5	5	36820	10170		0
46~12	55	5	5	36820	10170		0
46~14	55	5	5	36820	10170		0
46~15	55	5	5	36820	10170		0
46~2	55	5	5	36820	10170		0
46~3	55	5	5	36820	10170		0
46~4	55	5	5	36820	10170		0
46~5	55	5	5	36820	10170		0
46~6	55	5	5	36820	10170		0
46~8	55	5	5	36820	10170		0
46~9	55	5	5	36820	10170		0
75~1	55	5	5	36820	10170		0
75~10	55	5	5	36820	10170		0
75~11	55	5	5	36820	10170		0
75~2	55	5	5	36820	10170		0
75~4	55	5	5	36820	10170		0
75~5	55	5	5	36820	10170		0
75~6	55	5	5	36820	10170		0
75~7	55	5	5	36820	10170		0
75~8	55	5	5	36820	10170		0
75~9	55	5	5	36820	10170		0
37~1	55	5	5	36820	10170		0
37~10	55	5	5	36820	10170		0
37~11	55	5	5	36820	10170		0
37~12	55	5	5	36820	10170		0
37~13	55	5	5	36820	10170		0
37~14	55	5	5	36820	10170		0
37~15	55	5	5	36820	10170		0
37~3	55	5	5	36820	10170		0
37~4	55	5	5	36820	10170		0
37~5	55	5	5	36820	10170		0
37~6	55	5	5	36820	10170		0
37~7	55	5	5	36820	10170		0
37~8	55	5	5	36820	10170		0
37~9	55	5	5	36820	10170		0
Tunisian_Berber_Zraoua_ZRA2	55	5	5	36820	10170		0
6~1	55	5	5	36820	10170		0
6~10	55	5	5	36820	10170		0
6~12	55	5	5	36820	10170		0
6~13	55	5	5	36820	10170		0
6~14	55	5	5	36820	10170		0
6~15	55	5	5	36820	10170		0
6~16	55	5	5	36820	10170		0
6~19	55	5	5	36820	10170		0
6~2	55	5	5	36820	10170		0
6~20	55	5	5	36820	10170		0
6~21	55	5	5	36820	10170		0
6~22	55	5	5	36820	10170		0
6~23	55	5	5	36820	10170		0
6~24	55	5	5	36820	10170		0
6~25	55	5	5	36820	10170		0
6~27	55	5	5	36820	10170		0
6~28	55	5	5	36820	10170		0
6~3	55	5	5	36820	10170		0
6~30	55	5	5	36820	10170		0
6~34	55	5	5	36820	10170		0
6~35	55	5	5	36820	10170		0
6~38	55	5	5	36820	10170		0
6~39	55	5	5	36820	10170		0
6~4	55	5	5	36820	10170		0
6~5	55	5	5	36820	10170		0
6~6	55	5	5	36820	10170		0
6~7	55	5	5	36820	10170		0
6~8	55	5	5	36820	10170		0
6~9	55	5	5	36820	10170		0
Tunisian_Douz_DOUZ31	55	5	5	36820	10170		0
76~TunisiaJew1118	55	4	6	36820	10170		0
76~TunisiaJew5200	55	4	6	36820	10170		0
Tunisian_Jew_Tunisian_Jew008	55	4	6	36820	10170		0
76~TunisianJew1170	55	4	6	36800	10180		0
76~TunisianJew1421	55	4	6	36800	10180		0
76~TunisianJew1507	55	4	6	36800	10180		0
76~TunisianJew1511	55	4	6	36800	10180		0
76~TunisianJew1531	55	4	6	36800	10180		0
76~TunisianJew1544	55	4	6	36800	10180		0
76~TunisianJew1763	55	4	6	36800	10180		0
165~1	55	5	5	36820	10170		0
165~2	55	5	5	36820	10170		0
165~3	55	5	5	36820	10170		0
165~4	55	5	5	36820	10170		0
193~1	55	5	5	36820	10170		0
193~2	55	5	5	36820	10170		0
193~3	55	5	5	36820	10170		0
109~Tunisian200000	55	5	5	36820	10170		0
109~Tunisian20A5	55	5	5	36820	10170		0
109~Tunisian20B4	55	5	5	36820	10170		0
109~Tunisian20C1	55	5	5	36820	10170		0
109~Tunisian20C4	55	5	5	36820	10170		0
109~Tunisian20D1	55	5	5	36820	10170		0
109~Tunisian20D4	55	5	5	36820	10170		0
109~Tunisian20F4	55	5	5	36820	10170		0
194~Ahiska1	1	1	1	38730	35480		0
194~Ahiska2	1	1	1	38730	35480		0
194~Ahiska3	1	1	1	38730	35480		0
77~Antalya01	1	1	1	38730	35480		0
77~Antalya02	1	1	1	38730	35480		0
77~Antalya03	1	1	1	38730	35480		0
77~Antalya04	1	1	1	38730	35480		0
77~Antalya05	1	1	1	38730	35480		0
77~Antalya06	1	1	1	38730	35480		0
77~Antalya07	1	1	1	38730	35480		0
77~Antalya08	1	1	1	38730	35480		0
77~Antalya09	1	1	1	38730	35480		0
77~Antalya10	1	1	1	38730	35480		0
119~Aydin18112	1	1	1	37850	27830		0
119~Aydin18419	1	1	1	37850	27830		0
119~Aydin18483	1	1	1	37850	27830		0
119~Aydin18596	1	1	1	37850	27830		0
119~Aydin18636	1	1	1	37850	27830		0
119~Aydin18784	1	1	1	37850	27830		0
119~Aydin18873	1	1	1	37850	27830		0
129~Balikesir16653	1	1	1	39390	27530		0
129~Balikesir16675	1	1	1	39390	27530		0
129~Balikesir16790	1	1	1	39390	27530		0
129~Balikesir16887	1	1	1	39390	27530		0
129~Balikesir17006	1	1	1	39390	27530		0
Turkish_Balikesir_TDP_Balikesir01	1	1	1	38730	35480		0
Turkish_Canakkale_Europe_BTK-792.01	1	1	1	38730	35480		0
Turkish_Chitak_CTK-300.01	1	1	1	38730	35480		0
148~CRT-300.01	1	1	1	38730	35480		0
148~CRT-300.02	1	1	1	38730	35480		0
148~CRT-300.03	1	1	1	38730	35480		0
148~CRT-300.04	1	1	1	38730	35480		0
148~CRT-300.05	1	1	1	38730	35480		0
149~BTK-100.01	1	1	1	38730	35480		0
149~BTK-100.02	1	1	1	38730	35480		0
149~BTK-100.05	1	1	1	38730	35480		0
149~BTK-100.06	1	1	1	38730	35480		0
149~BTK-100.07	1	1	1	38730	35480		0
110~Eskicuma1	1	1	1	38730	35480		0
110~Razgrad1	1	1	1	38730	35480		0
110~Razgrad2	1	1	1	38730	35480		0
110~Razgrad3	1	1	1	38730	35480		0
110~Silistre1	1	1	1	38730	35480		0
110~Silistre2	1	1	1	38730	35480		0
110~Sumnu1	1	1	1	38730	35480		0
110~Varna1	1	1	1	38730	35480		0
130~Denizli01	1	1	1	38730	35480		0
130~Denizli02	1	1	1	38730	35480		0
130~Denizli03	1	1	1	38730	35480		0
130~Denizli04	1	1	1	38730	35480		0
130~Denizli05	1	1	1	38730	35480		0
130~Denizli06	1	1	1	38730	35480		0
222~DOT-300.01	1	1	1	38730	35480		0
222~DOT-300.02	1	1	1	38730	35480		0
78~Erzurum01	1	1	1	38730	35480		0
78~Erzurum02	1	1	1	38730	35480		0
78~Erzurum03	1	1	1	38730	35480		0
78~Erzurum04	1	1	1	38730	35480		0
78~Erzurum05	1	1	1	38730	35480		0
78~Erzurum06	1	1	1	38730	35480		0
78~Erzurum07	1	1	1	38730	35480		0
78~Erzurum08	1	1	1	38730	35480		0
78~Erzurum09	1	1	1	38730	35480		0
78~Erzurum10	1	1	1	38730	35480		0
60~Giresun01	1	1	1	38730	35480		0
60~Giresun02	1	1	1	38730	35480		0
60~Giresun03	1	1	1	38730	35480		0
60~Giresun04	1	1	1	38730	35480		0
60~Giresun05	1	1	1	38730	35480		0
60~Giresun06	1	1	1	38730	35480		0
60~Giresun07	1	1	1	38730	35480		0
60~Giresun08	1	1	1	38730	35480		0
60~Giresun09	1	1	1	38730	35480		0
60~Giresun10	1	1	1	38730	35480		0
60~Giresun11	1	1	1	38730	35480		0
15~GRC12118097	1	4	6	38730	35480		0
15~GRC12118122	1	4	6	38730	35480		0
15~GRC12118128	1	4	6	38730	35480		0
15~Istanbul01	1	4	6	38730	35480		0
15~Istanbul1	1	4	6	38730	35480		0
15~Istanbul2	1	4	6	38730	35480		0
15~Istanbul3	1	4	6	38730	35480		0
15~Istanbul4	1	4	6	38730	35480		0
15~Istanbul5	1	4	6	38730	35480		0
15~Istanbul6	1	4	6	38730	35480		0
225~Istanbul1	1	4	6	38730	35480		0
225~Istanbul2	1	4	6	38730	35480		0
15~Sabbatean1	1	4	6	38730	35480		0
15~Sabbatean2	1	4	6	38730	35480		0
15~SephardiJewTurkey4950	1	4	6	41020	28950		0
15~SephardiJewTurkey4953	1	4	6	41020	28950		0
15~SephardiJewTurkey4955	1	4	6	41020	28950		0
15~SephardiJewTurkey5033	1	4	6	41020	28950		0
15~SephardiJewTurkey5075	1	4	6	41020	28950		0
15~SephardiJewTurkey5832	1	4	6	41020	28950		0
15~SephardiJewTurkey5877	1	4	6	41020	28950		0
15~SephardiJewTurkey6077	1	4	6	41020	28950		0
Turkish_Jew_Tekirdag_Silivri	1	4	6	38730	35480		0
Turkish_Jew_Tekirdag_Silivri_Istanbul	1	4	6	38730	35480		0
79~Kayseri23271	1	1	1	38730	35480		0
79~Kayseri23549	1	1	1	38730	35480		0
79~Kayseri23892	1	1	1	38730	35480		0
79~Kayseri23967	1	1	1	38730	35480		0
79~Kayseri24032	1	1	1	38730	35480		0
79~Kayseri24075	1	1	1	38730	35480		0
79~Kayseri24266	1	1	1	38730	35480		0
79~Kayseri24276	1	1	1	38730	35480		0
79~Kayseri24392	1	1	1	38730	35480		0
79~Kayseri24402	1	1	1	38730	35480		0
166~Kayseri01	1	1	1	38730	35480		0
166~Kayseri02	1	1	1	38730	35480		0
166~Kayseri03	1	1	1	38730	35480		0
166~Kayseri04	1	1	1	38730	35480		0
80~Konya01	1	1	1	38730	35480		0
80~Konya02	1	1	1	38730	35480		0
80~Konya03	1	1	1	38730	35480		0
80~Konya04	1	1	1	38730	35480		0
80~Konya05	1	1	1	38730	35480		0
80~Konya06	1	1	1	38730	35480		0
80~Konya07	1	1	1	38730	35480		0
80~Konya08	1	1	1	38730	35480		0
80~Konya09	1	1	1	38730	35480		0
80~Konya10	1	1	1	38730	35480		0
Turkish_Lesbos_NAT-300.01	1	1	1	38730	35480		0
195~Nevsehir01	1	1	1	38730	35480		0
195~Nevsehir02	1	1	1	38730	35480		0
195~Nevsehir03	1	1	1	38730	35480		0
227~BTK-807.01	1	1	1	38730	35480		0
227~BTK-807.02	1	1	1	38730	35480		0
228~BTK-100.03	1	1	1	38730	35480		0
228~BTK-300.01	1	1	1	38730	35480		0
95~Gumulcine1	1	1	1	38730	35480		0
95~Gumulcine2	1	1	1	38730	35480		0
95~Gumulcine3	1	1	1	38730	35480		0
95~Kilkis1	1	1	1	38730	35480		0
95~Kircaali1	1	1	1	38730	35480		0
95~Kircaali2	1	1	1	38730	35480		0
95~Kircaali3	1	1	1	38730	35480		0
95~Kircaali4	1	1	1	38730	35480		0
95~Selanik1	1	1	1	38730	35480		0
150~Sivas01	1	1	1	38730	35480		0
150~Sivas02	1	1	1	38730	35480		0
150~Sivas03	1	1	1	38730	35480		0
150~Sivas04	1	1	1	38730	35480		0
150~Sivas05	1	1	1	38730	35480		0
196~BTK-300.02	1	1	1	38730	35480		0
196~BTK-300.03	1	1	1	38730	35480		0
196~BTK-300.05	1	1	1	38730	35480		0
25~Trabzon01	1	1	1	41000	39730		0
25~Trabzon02	1	1	1	41000	39730		0
25~Trabzon03	1	1	1	41000	39730		0
25~Trabzon04	1	1	1	41000	39730		0
25~Trabzon05	1	1	1	41000	39730		0
25~Trabzon06	1	1	1	41000	39730		0
25~Trabzon07	1	1	1	41000	39730		0
25~Trabzon08	1	1	1	41000	39730		0
25~Trabzon09	1	1	1	41000	39730		0
25~Trabzon10	1	1	1	41000	39730		0
25~Trabzon11	1	1	1	41000	39730		0
25~Trabzon12	1	1	1	41000	39730		0
25~Trabzon13	1	1	1	41000	39730		0
25~Trabzon14	1	1	1	41000	39730		0
25~Trabzon15	1	1	1	41000	39730		0
25~Trabzon16	1	1	1	41000	39730		0
25~Trabzon17	1	1	1	41000	39730		0
81~Trabzon21173	1	1	1	41000	39730		0
81~Trabzon21174	1	1	1	41000	39730		0
81~Trabzon21177	1	1	1	41000	39730		0
81~Trabzon21515	1	1	1	41000	39730		0
81~Trabzon21534	1	1	1	41000	39730		0
81~Trabzon21544	1	1	1	41000	39730		0
81~Trabzon21557	1	1	1	41000	39730		0
81~Trabzon21575	1	1	1	41000	39730		0
81~Trabzon21645	1	1	1	41000	39730		0
Turkish_West_Macedonia_BTK-300.04	1	1	1	38730	35480		0
Udi_Udi1	17	0	7	40900	47650		5
Udi_Udi2	17	0	7	40900	47650		5
Udi_Udi3	17	0	7	40900	47650		5
131~Y070	8	2	2	13980	45570		14
131~Y086	8	2	2	13980	45570		14
131~Y089	8	2	2	13980	45570		14
131~Y092	8	2	2	13980	45570		14
131~Y097	8	2	2	13980	45570		14
131~Y100	8	2	2	13980	45570		14
167~Y217	8	2	2	16780	45520		14
167~Y221	8	2	2	16780	45520		14
167~Y223	8	2	2	16780	45520		14
167~Y225	8	2	2	16780	45520		14
38~Y504	8	2	2	15670	43950		14
38~Y506	8	2	2	15670	43950		14
38~Y517	8	2	2	15670	43950		14
38~Y518	8	2	2	15670	43950		14
38~Y519	8	2	2	15670	43950		14
38~Y522	8	2	2	15670	43950		14
38~Y524	8	2	2	15670	43950		14
38~Y528	8	2	2	15670	43950		14
38~Y529	8	2	2	15670	43950		14
38~Y536	8	2	2	15670	43950		14
38~Y540	8	2	2	15670	43950		14
38~Y542	8	2	2	15670	43950		14
38~Y544	8	2	2	15670	43950		14
38~Y546	8	2	2	15670	43950		14
96~Y006	8	2	2	14550	44400		14
96~Y018	8	2	2	14550	44400		14
96~Y025	8	2	2	14550	44400		14
96~Y031	8	2	2	14550	44400		14
96~Y036	8	2	2	14550	44400		14
96~Y037	8	2	2	14550	44400		14
96~Y038	8	2	2	14550	44400		14
96~Y382	8	2	2	14550	44400		14
96~Y392	8	2	2	14550	44400		14
229~Hadramaut01	8	2	2	15370	44190		5
229~Hadramaut02	8	2	2	15370	44190		5
Yemenite_Hajjah_Hajjah01	8	2	2	15370	44190		5
197~Ibb01	8	2	2	15370	44190		5
197~Ibb02	8	2	2	15370	44190		5
197~Ibb03	8	2	2	15370	44190		5
61~GRC12118086	8	4	6	15370	44190		9
61~GRC12118087	8	4	6	15370	44190		9
61~GRC12118095	8	4	6	15370	44190		9
61~YemeniteJew4667	8	4	6	15350	44200		0
61~YemeniteJew4684	8	4	6	15350	44200		0
61~YemeniteJew4695	8	4	6	15350	44200		0
61~YemeniteJew4937	8	4	6	15350	44200		0
61~YemeniteJew4938	8	4	6	15350	44200		0
61~YemeniteJew4960	8	4	6	15350	44200		0
61~YemeniteJew5433	8	4	6	15350	44200		0
151~Y219	8	2	2	15420	45350		14
151~Y236	8	2	2	15420	45350		14
151~Y237	8	2	2	15420	45350		14
151~Y239	8	2	2	15420	45350		14
151~Y241	8	2	2	15420	45350		14
97~Y311	8	2	2	16800	51730		14
97~Y312	8	2	2	16800	51730		14
97~Y313	8	2	2	16800	51730		14
97~Y325	8	2	2	16800	51730		14
97~Y326	8	2	2	16800	51730		14
97~Y330	8	2	2	16800	51730		14
97~Y341	8	2	2	16800	51730		14
97~Y345	8	2	2	16800	51730		14
97~Y349	8	2	2	16800	51730		14`;

const ANC_TSV = ``;

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = decodeModernShardTsv({
  scope: SHARD_SCOPE,
  tPrefix: T_PREFIX,
  tCountry: T_COUNTRY,
  tModParent: T_MOD_PARENT,
  tModSub: T_MOD_SUB,
  tCit: T_CIT,
  tYShare: T_YSHARE,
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
  "modernCount": 2869,
  "ancientCount": 0,
  "totalCount": 2869,
  "totalIndividuals": 8834,
  "yDnaEnrichedAncientCount": 0,
  "yDnaEnrichedModernCount": 72,
  "uniqueCitationCount": 15,
  "byEpoch": {
    "copper_bronze": 0,
    "iron_age": 0,
    "migration": 0,
    "medieval": 0,
    "modern": 2869
  }
} as const;
