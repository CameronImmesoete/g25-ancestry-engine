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
 * Regional Global25 corpus shard for world scope "east_asia" (compact TSV + Int16 Base64).
 * Generated deterministically by scripts/build-aadr-v17-corpus.mjs using Harvard Reich Lab
 * AADR v66.p1 (CC0-1.0), Ajeje/ilabv G25-Ancients, Davidski Official G25, and preserved v1.6.0 cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "east_asia";

const T_PREFIX: readonly string[] = ["Dongxiang","Salar","Bashkir","Korean","Kazakhstan_MLBA","Mongol","Russia_Chelyabinsk_MLBA_Sintashta","China_Qingdao_BeiQian_Dawenkou","Altaian","Mongol_Bijie_Mongolian","Mongol_IMAR","Nganasan","Sherpa_Rolwaling","Tibetan_Gangcha","Russia_Chelyabinsk_BA","Tatar_Siberian","Kazakh","Khakass","Korean_Antu","China_LN_Xiaoheyan","Nogai","Turkmen","Yugur","Maonan","Mulam","China_Qinghai_Zongri","Karakalpak","Kyrgyzstan_TianShan_Kenkol","Russia_BA_Okunevo","Selkup","China_Jinan_LiuJiaZhuang_Shang","Dungan","Hazara","Kazakhstan_IA","China_Tibet_Longsangquduo","China_Tibet_Sangdalongguo_IA","Kazakhstan_EIA_Tasmola","Kirghiz_China","Mongol_Inner_Mongolia","Russia_AltaiKrai_Eneolithic","Russia_Khakassia_Afanasievo","Tatar_Kazan","Tibetan_Chamdo","Uzbek","China_Tibet_Gebusailu_IA","Russia_Altai_Afanasievo","Bonan","Kazakh_Xinjiang","Kazakhstan_Berel_Hunnic","Khamnegan","Nanai","Russia_KrasnoyarskKrai_MLBA","Tatar_Mishar","Tibetan_Shigatse","Tubalar","Ulchi","China_Tibet_Qulongsazha_IA","Mongolia_EIA_Sagly-4","Mongolia_Sukhbaatar_LateMedieval","Tibetan_Lhasa","Tibetan_Shannan","Tibetan_Xinlong","Tibetan_Yajiang","Yukagir_Tundra_Yuk","China_Roman","Han_Shandong","Kazakhstan_KumsayKyrykOba_EBA_Yamnaya","Kirghiz","Nivkh","Tibetan_Nagqu","Uzbekistan_Antiquity","China_IA","China_MLBA","China_Xinjiang_JierzankaleJirzankal_IA","Eskimo_Naukan","Gelao","Han_Guangdong","Han_Shanxi","Kazakh_China","Kazakhstan_IA_Sarmatian","Kazakhstan_MLBA_Alakul","Khakass_Kachins","Kyrgyzstan_TianShan_Saka","Mansi","Qiang_Danba","Qiang_Daofu","Russia_Chelyabinsk_Karayakupovo_Kushnarenkovo","Russia_Omsk_HanMan","Russia_Tagar","Shor_Mountain","China_Qinghai_DulanWayanReservoirSite_Classical","China_Tibet_Pulanduowa_IA","China_Xinjiang_ZhagunlukeZaghunluq_IA","Han_Jiangsu","Han_Sichuan","Itelmen","Mongol_Xinjiang","Mongolia_Dornod_LateMedieval","RepublicofKorea_ThreeKingdoms_AKG","Russia_Omsk_Eneolithic_Chernoozersky","China_Baligang_LN_Longshan","China_Guizhou_Dasongshan_MingDynasty","China_NorthernChina_Xingfulindai","China_Shandong_Dinggong_LN","China_Xinjiang_Hetian_Antiquity","China_Zibo_TongLin_Jin","Chukchi","Dolgan","Japanese","Kalmyk","Kazakhstan_LBA","Koryak","Mongolia_Khentii_LateMedieval","Mongolia_Omnogovi_LateMedieval","Russia_Altai_Eneolithic_Afanasievo","Shor_Khakassia","Tatar_Lipka_Tatar","Tatar_Siberian_Zabolotniye","Tibetan_Gannan","China_Guangxi_HuatuyanCave_MingDynasty","China_NorthwestXinjiang_Shirenzigou_IA","China_Weifang_XinZhi_Zhou","China_Xinjiang_Caishichang_IA","China_Xinjiang_Songshugou_EIA","China_Xinjiang_Wutulan_IA","Han_Fujian","Han_Henan","Han_Hubei","Han_Zhejiang","Hezhen","Japan_Chiba_HG_Jomon","Kazakhstan_Kangju","Kazakhstan_Medieval_Nomad","Kyrgyzstan_BozBarmak_IA_Saka","Kyrgyzstan_Osh_IA","Mongolia_Khovsgol_XiongnuPeriod-1","Mongolia_Selenge_LateMedieval","Russia_AltaiKrai_Afanasievo","Russia_Omsk_Eneolithic","Tibetan_Yunnan","Yukagir_Forest","China_Baligang_BA_EasternZhou","China_Henan_Jiaozuoniecunsite_LBA_IA","China_IA_Hellenistic_GaozhaiM4","China_Qinghai_Pukagongma","China_Tibet_Latuotanggu","China_Xinjiang_Abusanteer_IA","Eskimo_Chaplin","Eskimo_Naukan_Nesk","Eskimo_Sireniki","Han_Chongqing","Han_Guizhou_3243","Kazakhstan_IA_Saka","Kazakhstan_MBA","Kazakhstan_Saka","Kyrgyzstan_IA_Saka","Mongolia_Arkhangai_XiongnuPeriod_EarlyMedieval-3","Mongolia_Bulgan_EarlyMedieval_LateMedieval","Mongolia_Tov_LateMedieval","Negidal","Russia_AltaiKrai_N_Bolshemys","Russia_EIA_IA_Sargatka","Russia_Omsk_Eneolithic_Okunevsky","Sherpa_SHER","Taiwan_IA","Tibetan_Xunhua","Uzbek_495","Uzbek_506","Yukagir_Tundra","China_Baligang_LN_Shijiahe","China_Guangxi_CenxunCave","China_Henan_Pingliangtaisite_LN","China_Henan_Wanggousite_MN","China_Jining_YinJiaCheng_Longshan","China_Qinghai_Dacaozisite_IA","China_Shandong_Chengziya_Longshan","China_Shandong_GangShang_Dawenkou","China_Sichuan_Gaoshan_LN","China_Tibet_Piyangjiweng","China_Xinjiang_Jirentaigoukou_EIA","China_Xinjiang_Wulanbuluke_IA","China_Xinjiang_Wuzan_IA","China_Zibo_YiXi","Han_Guizhou_3240","Han_Guizhou_3242","Han_Shanghai","Japan_KofunPeriod","Kazakhstan_Botai_Eneolithic","Kazakhstan_LIA","Kazakhstan_MLBA_Fedorovo","Kazakhstan_Sarmatian","Kyrgyzstan_Medieval_Nomad","Mongolia_Arkhangai_EarlyMedieval","Mongolia_Arkhangai_LateMedieval","Mongolia_Arkhangai_XiongnuPeriod","Mongolia_DarkhanUul_LateMedieval","Mongolia_Khovd_LateMedieval","Mongolia_Khovd_MLBA","Mongolia_Khovsgol_LateMedieval","Mongolia_MongunTaiga_LBA-3","Russia_Altai_IA-3","Russia_Andronovo","Russia_Khakassia_Eneolithic_Afanasievo","Russia_KrasnoyarskKrai_MLBA_Andronovo","Russia_Kurgan_EIA_IA","Russia_Rostovka_EMBA_Irtysh_SeimaTurbino","Tuvinian_839","Tuvinian_840","Tuvinian_841","China_Baligang_LN_Qujialing","China_Guangxi_BalongCave_NorthernAndSouthernDynasties","China_Henan_Haojiatai_LN","China_Henan_Wadiansite_LN","China_Henan_Xisima_LShang","China_InnerMongolia_Erdaojingzi_LN","China_InnerMongolia_LongtouMountain_BA","China_InnerMongolia_Miaozigousite_MN","China_Qinghai_Lajiasite_LN","China_Shandong_Chengziya_Yueshi","China_Tibet_Agangrong","China_Tibet_Jiesang","China_Tibet_Nudagang","China_Tibet_Ounie","China_Tibet_Redilong_IA","China_Tibet_Xiaoenda_IA","China_Tibet_Zhangcun","China_Xinjiang_Dongmaili_IA","China_Xinjiang_Junmachanyilian_IA","China_Xinjiang_Kalatasi_IA","China_Xinjiang_Kuokesuxi_EIA","China_Xinjiang_Simutasi_IA","China_Yunnan_Haimenkou_BA","Han_Guizhou_3241","Hazara_Hazara6","Henan_Wangchenggang","Japan_Honshu_MidLateJomon","Japan_Nagabaka_2800BP","Kazakhstan_EarlyMedieval_KudyrgeCulture","Kazakhstan_EBA","Kazakhstan_EIA","Kazakhstan_EMBA_Steppe","Kazakhstan_IA_Tasmola_Saka","Kazakhstan_MLBA_Alakul_Lisakovskiy","Kazakhstan_MLBA1-1","Kazakhstan_Nomad","Kazakhstan_Pazyryk","Mongolia_Arkhangai_XiongnuPeriod-2","Mongolia_Bulgan_EarlyMedieval","Mongolia_EBA_Chemurchek-2","Mongolia_Khentii_EarlyMedieval_FirstTurkicKhaganatePeriod","Mongolia_Khentii_EarlyMedieval_ZubuPeriod","Mongolia_Khovsgol_XiongnuPeriod-2","Mongolia_Ovorkhangai_LateMedieval","Mongolia_Selenge_XiongnuPeriod_Medieval","Mongolia_Sukhbaatar_XiongnuPeriod_LateMedieval","Mongolia_Uvs_EIA_XiongnuPeriod_LateMedieval","Russia_KamchatkaKrai_IA","Russia_KhantyMansiyskAutonomousOkrugUgra_HanMan","Russia_Omsk_EIA_Irtysh_Sargatka","Russia_Omsk_EMBA_Irtysh_SeimaTurbino","Russia_Omsk_Eneolithic-2","Russia_Tuva_IA_AldyBel","Tajikistan_BA","Tajikistan_Khatlon_KushanPeriod","Tatar_Crimean_steppe_Crimean","Yakut_Sakha_358","Yakut_Sakha_455","Yakut_Sakha_457","Yakut_Sakha_785"];
const T_COUNTRY: readonly string[] = ["Russia (Altai)","China (Yunnan)","Russia (Bashkortostan)","China (Gansu)","Russia (Buryatia)","Russia (Chukotka)","Crimea","China (Inner Mongolia)","Russia (Taymyr)","Mongolia","Kyrgyzstan","Russia (Krasnoyarsk)","Russia (Sakha)","Russia (Siberia)","China (Sichuan)","China","Afghanistan","China (Heilongjiang)","China (Ningxia / Gansu)","Russia (Kamchatka)","Brazil","Russia (Kalmykia)","Uzbekistan","Kazakhstan","Russia (Khakassia)","Russia (Zabaykalsky)","Russia (Khanty-Mansia)","South Korea","China (Liaoning)","Russia (Khabarovsk)","Russia (Yamalo-Nenets)","Russia (Sakhalin)","Russia (North Caucasus)","China (Qinghai)","Russia (Tomsk)","China (Fujian)","Nepal","Russia (Kemerovo)","Russia (Tatarstan)","Tibet","Russia (Tuva)","Russia (Irkutsk)","China (Hunan / Hubei)","Turkmenistan","Xinjiang","China (Xinjiang / Liaoning)","China (Sichuan / Yunnan)","Russia","Pakistan","Japan","India","Russia (Amur)","Korea","Russia (Magadan)","Russia (Novosibirsk)","Russia (Omsk)","Russia (Primorye)","Russia (Tyumen)","Taiwan","Tajikistan"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Steppe Mongolic & Turkic","Sinitic","Siberian & Arctic","Tibetic & Highland","Japonic & Koreanic"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["Central Asian Turkic","Northern Sinitic","Mongolic & Tungusic","Siberian & Paleo-Siberian","Tibetic & Qiangic","Southern Sinitic","Japonic","Koreanic"];
const T_CIT: readonly string[] = ["mallick2016","lazaridis2014","bergstrom2020","byrska2022","aadr_jeong2019","wang2021eas","aadr_patterson2012","aadr_zeng2025","aadr_damgaard2018","mallick2024aadr","yang2020ea","cooke2021","damgaard2018","allentoft2015","jeong2020","narasimhan2019","aadr_wang2025","aadr_yang2025","aadr_wang2021","aadr_zhang2024","aadr_ning2020","aadr_fang2025","aadr_tang2025","aadr_liu2025","aadr_zhang2025","aadr_lv2024","aadr_ning2019","aadr_zhu2022","aadr_wang2023_2","aadr_tao2023","aadr_bai2024","aadr_kumar2022","mccoll2018sea","aadr_robbeets2021","aadr_study2025_3","aadr_study2021_2","allentoft2024a","aadr_unterlander2017","aadr_lazaridis2025","aadr_v66","aadr_rymbekova2025","aadr_lee2024","aadr_gelabert2022","aadr_blocher2023","aadr_gyuris2025","aadr_flegontov2019","aadr_wang2023_4","aadr_wohns2022","aadr_yu2020","aadr_nedoluzhko2022","aadr_gerber2024_2","aadr_childebayeva2024","aadr_sikora2019","aadr_kumar2021"];
const T_ANC_PARENT: readonly string[] = ["Medieval Siberia","Siberian & Baikal BA","Han & Warring States","Southern China & Taiwan LN","Sixteen Kingdoms & Northern Wei","Tang & Song China","Yellow River LN-BA","Medieval Tibetan Empire","Siberian IA","Yayoi & Taiwan IA","Medieval Mongol & Uygur Steppe","Rouran, Turkic & Kushan Steppe","Eastern Steppe BA","Xiongnu & Eastern Steppe IA","Three Kingdoms Korea & Kofun Japan","Tibetan Plateau IA","Late Antique Siberia"];
const T_ANC_SUB: readonly string[] = ["Medieval Forest Siberia","Altai & Okunevo BA","Central & Shandong Han Dynasty","Fujian & Southern Coastal LN","Northern Wei & Hexi Corridor","Tang Dynasty North China","Hexi Corridor & Gansu Han","Upper Yellow River (Qijia / Majiayao)","Jin-Southern Dynasties (South China)","Southern Tang & Song China","Central Plains Longshan & Erlitou","Lower Xiajiadian & Northeast China","Medieval Tibet & Tubo","Sargat & Tashtyk Siberia IA","Baikal Glazkovo & Isakovo","Yayoi & Okhotsk Japan","Medieval Kipchak & Karluk","Late Antique Tian Shan & Kushan","Medieval Uygur & Silk Road","Afanasievo & Chemurchek","Tarim & Tian Shan IA","Three Kingdoms Korea","Rouran & Gokturk Steppe","Mongol Empire Steppe","Mongolian Deer Stone & Ulaanzuukh","Chandman & Pazyryk Steppe IA","Xiongnu Confederation","Tibetan Highland IA","Ryukyu & Jomon Horizon","Kofun Period Japan","Late Antique Siberia & Northeast Asia","Taiwan Hanben IA"];
const T_DATE: readonly string[] = ["~750 to 1450 CE","~3600 to 1200 BCE","~800 BCE to 300 CE","~300 to 750 CE","~900 BCE","~1000 BCE","~950 BCE","~550 BCE","~2000 BCE","~1900 BCE","~2050 BCE","~1850 BCE","~2700 BCE","~2550 BCE","~2150 BCE","~2300 BCE","~3500 BCE","~800 BCE","~400 CE","~450 CE","~550 CE","~600 CE","~1500 CE","~1550 CE","~500 CE","~650 CE","~250 BCE","~1950 BCE","~1300 BCE","~1400 BCE","~150 BCE","~300 BCE","~2100 BCE","~2350 BCE","~2600 BCE","~3300 BCE","~1100 BCE","~1150 BCE","~100 BCE","~350 BCE","~600 BCE","~1800 BCE","~700 BCE","~850 BCE","~1 CE","~1050 BCE","~2900 BCE","~1200 BCE","~1450 BCE","~1350 BCE","~1750 BCE","~1550 BCE","~1100 CE","~3350 BCE","~3450 BCE","~3600 BCE","~3550 BCE","~100 CE","~200 CE","~700 CE","~800 CE","~750 CE","~1400 CE","~2800 BCE","~2200 BCE","~2650 BCE","~2400 BCE","~3050 BCE","~2450 BCE","~2250 BCE","~50 BCE","~50 CE","~500 BCE","~850 CE","~1000 CE","~300 CE","~1150 CE","~1350 CE","~1300 CE","~1250 CE","~1050 CE","~200 BCE","~350 CE","~650 BCE","~150 CE","~1450 CE","~400 BCE","~450 BCE","~950 CE","~1250 BCE","~1500 BCE","~3400 BCE","~3200 BCE","~750 BCE","~250 CE","~3000 BCE","~2950 BCE","~1650 BCE","~900 CE","~1700 BCE","~1600 BCE","~1200 CE","~3100 BCE","~2500 BCE","~3150 BCE","~3850 BCE","~4000 BCE","~3900 BCE","~3950 BCE","~2750 BCE","~4150 BCE","~3750 BCE","~3250 BCE","~4100 BCE"];
const T_PRESET: readonly string[] = ["east_asia_medieval","east_asia_bronze","east_asia_iron_age","east_asia_migration"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"O2-M122":1},{"O1b-M268":1},{"C1-F3393":1},{"C2-M217":1},{"D1a-M174":1},{"N1c-Tat":1},{"Q":1},{"Other":1},{"E-Other":1},{"R1b-Other":1},{"L-M20":1},{"R1a-Z93":1},{"J2a":1},{"R1a-Z280":1},{"T":1},{"E-V13":1},{"I2a2a-M223":1},{"J1":1},{"R1b-Z2103":1},{"G2a":1},{"R1a-Z284":1},{"R2-M479":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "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";

const MOD_TSV = `Altai-Kizhi_(n=36)	0	0	0	50900	86200	36	0	xmod_altai_kizhi
Bai_(n=15)	1	1	1	25800	100200	15	1	x
Bai_Guizhou_Bijie_(n=50)	1	1	1	26800	106900	50	1	x
2~(n=13)	2	0	0	54400	56500	13	1	x
Bashkir_Arkhangelsk_(n=7)	2	0	0	54427	56575	7	1	x
Bashkir_Baimaksky_(n=8)	2	0	0	54473	56534	8	1	x
Bashkir_Davlekanovo_(n=2)	2	0	0	54475	56473	2	1	x
Bashkir_Ianaul_(n=8)	2	0	0	54434	56427	8	1	x
Bashkir_Ilishevsky_(n=6)	2	0	0	54373	56425	6	1	x
Bashkir_Ishimbai_(n=4)	2	0	0	54327	56466	4	1	x
Bashkir_Karaidelsky_(n=4)	2	0	0	54325	56527	4	1	x
Bashkir_Kugarchinsky_(n=7)	2	0	0	54366	56573	7	1	x
Bashkir_Miyakinsky_(n=6)	2	0	0	54481	56596	6	1	x
46~(n=40)	3	0	2	35700	102900	40	0	x
Buryat_(n=27)	4	0	2	52500	108500	27	0	x
Buryat_(European-Mixed)_(n=2)	4	0	2	52527	108575	2	0	x
Buryat_Aginsky_(n=11)	4	0	2	52573	108534	11	0	x
Buryat_Aginsky_(European-Mixed)_(n=1)	4	0	2	52575	108473		0	x
Buryat_Duldurginsky_(n=4)	4	0	2	52534	108427	4	0	x
Buryat_Irkutsk_(n=11)	4	0	2	52473	108425	11	0	x
Buryat_Khorinsky_(n=5)	4	0	2	52427	108466	5	0	x
Buryat_Mongolia_(n=2)	4	0	2	52425	108527	2	0	x
Buryat_Zakamensky_(n=6)	4	0	2	52466	108573	6	0	x
Chelkan_(n=8)	0	0	0	52200	87300	8	0	x
106~(n=29)	5	2	3	66500	171000	29	0	x
Chukchi_(European-Mixed)_(n=5)	5	2	3	66527	171075	5	0	x
Crimean_Tatar_Steppe_(n=4)	6	0	0	45200	34200	4	1	x
Crimean_Tatar_Steppe_Dobruja_(n=1)	6	0	0	45227	34275		1	x
Daur_(n=3)	7	0	2	48500	124000	3	2	x
107~(n=15)	8	2	3	71000	102000	15	0	x
0~(n=38)	3	0	2	35700	103400	38	0	x
Dukha_(n=5)	9	0	0	51300	99000	5	0	x
31~(n=15)	10	1	1	42800	75000	15	1	x
Dungan_(European-Mixed)_(n=1)	10	1	1	42827	75075		1	x
Enets_(n=2)	11	2	3	69000	86000	2	0	x
Even_(n=8)	12	0	2	63500	143000	8	0	x
Even_(European-Mixed)_(n=6)	12	0	2	63527	143075	6	0	x
Evenk_(n=19)	13	0	2	61000	105000	19	0	x
Evenk_(European-Mixed)_(n=1)	13	0	2	61027	105075		0	x
Evenk_Khabarovsk_(n=2)	13	0	2	61073	105034	2	0	x
Evenk_Khabarovsk_(European-Mixed)_(n=3)	13	0	2	61075	104973	3	0	x
Evenk_Zabaykalsky_(n=8)	13	0	2	61034	104927	8	0	x
Evenk_Zabaykalsky_(European-Mixed)_(n=3)	13	0	2	60973	104925	3	0	x
Gyalrong_(n=3)	14	3	4	31500	102200	3	1	x
Han_Beijing_(Central/Southern_China_Profile)_(n=27)	15	1	1	39900	116400	27	3	x
Han_Beijing_(Southern_China_Profile)_(n=15)	15	1	1	39927	116475	15	3	x
150~(n=3)	15	1	5	29600	106500	3	3	x
Han_Fujian_Fuzhou_(n=5)	15	1	5	26100	118300	5	3	x
Han_Fujian_Quanzhou_(n=1)	15	1	5	26127	118375		3	x
Han_Gansu_Lanzhou_(n=2)	15	1	1	36100	103800	2	3	x
76~(n=16)	15	1	5	23400	113400	16	3	x
Han_Guangdong_Guangzhou_(n=8)	15	1	5	23427	113475	8	3	x
Han_Guangdong_Maoming_(n=1)	15	1	5	23473	113434		3	x
Han_Guangdong_Shantou_(n=1)	15	1	5	23475	113373		3	x
Han_Guangdong_Yunfu_(n=1)	15	1	5	23434	113327		3	x
Han_Guangxi_Chongzuo_(n=3)	15	1	5	23827	108875	3	3	x
Han_Guangxi_Fusui_(n=1)	15	1	5	23873	108834		3	x
Han_Guangxi_Guigang_(n=4)	15	1	5	23875	108773	4	3	x
Han_Guangxi_Hechi_(n=3)	15	1	5	23834	108727	3	3	x
Han_Guangxi_Jingxi_(n=3)	15	1	5	23773	108725	3	3	x
Han_Guangxi_Laibin_(n=4)	15	1	5	23727	108766	4	3	x
Han_Guangxi_Tianlin_(n=3)	15	1	5	23725	108827	3	3	x
Han_Guangxi_Tianyang_(n=3)	15	1	5	23766	108873	3	3	x
Han_Guizhou_Guiyang_(n=14)	15	1	5	26925	106911	14	3	x
Han_Hainan_Haikou_(n=5)	15	1	5	19200	109700	5	3	x
Han_Hebei_(n=1)	15	1	1	38000	114500		3	x
Han_Hebei_Baoding_(n=1)	15	1	1	38027	114575		3	x
Han_Hebei_Handan_(n=1)	15	1	1	38073	114534		3	x
Han_Hebei_Tangshan_(n=1)	15	1	1	38075	114473		3	x
Han_Heilongjiang_Qiqihar_(n=1)	15	1	1	47500	127800		3	x
Han_Henan_Pingqiao_(n=10)	15	1	1	34000	113600	10	3	x
Han_Henan_Shangqiu_(n=1)	15	1	1	34027	113675		3	x
Han_Henan_Zhengzhou_(n=5)	15	1	1	34073	113634	5	3	x
Han_Hubei_Shiyan_(n=122)	15	1	1	31000	112300	122	3	x
Han_Hubei_Wuhan_(n=5)	15	1	1	31027	112375	5	3	x
Han_Hunan_(n=71)	15	1	5	27627	111775	71	3	x
Han_Jiangsu_Lianyungang_(n=1)	15	1	1	32900	119500		3	x
Han_Jiangsu_Nanjing_(n=7)	15	1	1	32927	119575	7	3	x
Han_Jiangsu_Nantong_(n=1)	15	1	1	32973	119534		3	x
Han_Jiangsu_Wuxi_(n=1)	15	1	1	32975	119473		3	x
Han_Jiangsu_Xuzhou_(n=1)	15	1	1	32934	119427		3	x
Han_Jiangxi_Fuzhou_(n=1)	15	1	5	27600	115700		3	x
Han_Jilin_Changchun_(n=1)	15	1	1	43700	126200		3	x
Han_Liaoning_Dalian_(n=1)	15	1	1	41300	122600		3	x
Han_Liaoning_Panjin_(n=1)	15	1	1	41327	122675		3	x
Han_Qinghai_(n=1)	15	1	1	35700	96400		3	x
Han_Shaanxi_Yulin_(n=2)	15	1	1	34300	108900	2	3	x
Han_Shandong_Binzhou_(n=1)	15	1	1	36300	118100		3	x
Han_Shandong_Jinan_(n=10)	15	1	1	36327	118175	10	3	x
Han_Shandong_Jining_(n=1)	15	1	1	36373	118134		3	x
Han_Shandong_Weifang_(n=1)	15	1	1	36375	118073		3	x
185~(n=3)	15	1	5	31200	121500	3	3	x
Han_Shanxi_Jinzhong_(n=1)	15	1	1	37600	112300		3	x
Han_Shanxi_Linfen_(n=3)	15	1	1	37627	112375	3	3	x
Han_Shanxi_Shuozhou_(n=1)	15	1	1	37673	112334		3	x
Han_Shanxi_Taiyuan_(n=8)	15	1	1	37675	112273	8	3	x
Han_Shanxi_Xinzhou_(n=1)	15	1	1	37634	112227		3	x
Han_Sichuan_Chengdu_(n=8)	15	1	1	30600	102700	8	3	x
Han_Sichuan_Guang'an_(n=1)	15	1	1	30627	102775		3	x
Han_Sichuan_Guangyuan_(n=3)	15	1	1	30673	102734	3	3	x
Han_Sichuan_Nanchong_(n=1)	15	1	1	30675	102673		3	x
Han_Sichuan_Ziyang_(n=1)	15	1	1	30634	102627		3	x
Han_Yunnan_Guangnan_(n=3)	15	1	5	25027	101575	3	3	x
Han_Yunnan_Qiubei_(n=6)	15	1	5	25073	101534	6	3	x
Han_Yunnan_Wenshan_(n=5)	15	1	5	25075	101473	5	3	x
Han_Zhejiang_Hangzhou_(n=6)	15	1	5	29200	120200	6	3	x
Han_Zhejiang_Shaoxing_(n=1)	15	1	5	29227	120275		3	x
Han_Zhejiang_Taizhou_(n=1)	15	1	5	29273	120234		3	x
Hazara_Afghanistan_(n=8)	16	0	0	34800	67500	8	2	x
Hazara_Pakistan_(n=24)	16	0	0	34827	67575	24	2	x
129~(n=5)	17	0	2	47800	133500	5	2	x
Hui_Anhui_(n=1)	18	1	1	31800	117200		1	x
Hui_Gansu_(n=21)	18	1	1	36127	103875	21	1	x
Hui_Guizhou_(n=45)	18	1	1	26896	106819	45	1	x
Hui_Heilongjiang_(n=2)	18	1	1	47527	127875	2	1	x
Hui_Shaanxi_(n=1)	18	1	1	34327	108975		1	x
Hui_Shandong_(n=1)	18	1	1	36334	118027		1	x
95~(n=7)	19	2	3	57000	157000	7	0	x
Japanese-Brazilian_(n=4)	20	4	6	-23473	-46525	4	1	x
109~(n=13)	21	0	2	46300	45200	13	2	x
Kalmyk_Buzava_(n=10)	21	0	2	46327	45275	10	2	x
Kalmyk_Dorbet_(n=7)	21	0	2	46373	45234	7	2	x
Kalmyk_Khoshut_(n=5)	21	0	2	46375	45173	5	2	x
Kalmyk_Torgut_(n=8)	21	0	2	46334	45127	8	2	x
Kalmyk_Xinjiang_(n=4)	21	0	2	46273	45125	4	2	x
26~(n=22)	22	0	0	43500	59000	22	1	x
Kazakh_Gansu_(n=8)	23	0	0	48200	68500	8	1	x
Kazakh_Kazakhstan_(n=3)	23	0	0	48227	68575	3	1	x
Kazakh_Kazakhstan_(Eastern_European-Mixed)_(n=10)	23	0	0	48273	68534	10	1	x
Kazakh_Kazakhstan_Abai_(n=3)	23	0	0	48275	68473	3	1	x
Kazakh_Kazakhstan_Akmola_(n=25)	23	0	0	48234	68427	25	1	x
Kazakh_Kazakhstan_Aktobe_(n=4)	23	0	0	48173	68425	4	1	x
Kazakh_Kazakhstan_Almaty_(n=44)	23	0	0	48127	68466	44	1	x
Kazakh_Kazakhstan_Atyrau_(n=3)	23	0	0	48125	68527	3	1	x
Kazakh_Kazakhstan_East_(n=7)	23	0	0	48166	68573	7	1	x
Kazakh_Kazakhstan_Jambyl_(n=12)	23	0	0	48281	68596	12	1	x
Kazakh_Kazakhstan_Jetisu_(n=1)	23	0	0	48325	68511		1	x
Kazakh_Kazakhstan_Karaganda_(n=52)	23	0	0	48296	68419	52	1	x
Kazakh_Kazakhstan_Kostanay_(n=24)	23	0	0	48211	68375	24	1	x
Kazakh_Kazakhstan_Kyzylorda_(n=27)	23	0	0	48119	68404	27	1	x
Kazakh_Kazakhstan_Mangystau_(n=2)	23	0	0	48075	68489	2	1	x
Kazakh_Kazakhstan_North_(n=3)	23	0	0	48104	68581	3	1	x
Kazakh_Kazakhstan_Pavlodar_(n=6)	23	0	0	48189	68625	6	1	x
Kazakh_Kazakhstan_Turkistan_(n=10)	23	0	0	48347	68585	10	1	x
Kazakh_Kazakhstan_West_(n=10)	23	0	0	48364	68456	10	1	x
Kazakh_Mongolia_(n=3)	23	0	0	48285	68353	3	1	x
Kazakh_Russia_Omsk_(n=6)	23	0	0	48156	68336	6	1	x
Kazakh_Uzbekistan_(n=1)	23	0	0	48053	68415		1	x
47~(n=12)	23	0	0	48036	68544	12	1	x
Ket_(n=48)	11	2	3	62000	89000	48	0	x
17~(n=3)	24	0	0	53700	90800	3	0	x
81~(n=8)	24	0	0	53727	90875	8	0	x
Khakass_Koibals_(n=5)	24	0	0	53773	90834	5	0	x
Khakass_Koibals_(European-Mixed)_(n=2)	24	0	0	53775	90773	2	0	x
Khakass_Kyzils_(n=3)	24	0	0	53734	90727	3	0	x
Khakass_Kyzils_(European-Mixed)_(n=1)	24	0	0	53673	90725		0	x
Khakass_Sagai_(n=7)	24	0	0	53627	90766	7	0	x
49~(n=8)	25	0	2	50800	113500	8	0	x
Khanty_(n=34)	26	2	3	61000	69000	34	0	x
Khanty_(European-Mixed)_(n=1)	26	2	3	61027	69075		0	x
Khanty_Obdorsk_(n=12)	26	2	3	61073	69034	12	0	x
Korean_Jeju_Island_(n=47)	27	4	7	36500	127800	47	0	x
Korean_Seoul_(n=26)	27	4	7	36527	127875	26	0	x
Korean_Yanbian_Antu_(n=18)	27	4	7	36573	127834	18	0	x
111~(n=24)	19	2	3	60500	165000	24	0	x
Koryak_(European-Mixed)_(n=5)	19	2	3	60527	165075	5	0	x
Kumandin_(n=3)	0	0	0	52600	86500	3	0	x
Kyrgyz_(n=2)	10	0	0	41500	74800	2	0	x
Kyrgyz_Bishkek_(n=22)	10	0	0	41527	74875	22	0	x
Kyrgyz_China_(n=93)	10	0	0	41573	74834	93	0	x
Kyrgyz_Tajikistan_(n=4)	10	0	0	41575	74773	4	0	x
Manchu_(n=14)	28	0	2	42000	124500	14	2	x
Manchu_Aisin-Gioro_(n=38)	28	0	2	42027	124575	38	2	x
Manchu_Gejile_(n=3)	28	0	2	42073	124534	3	2	x
Manchu_Guaerjia_(n=1)	28	0	2	42075	124473		2	x
Manchu_Guizhou_Bijie_(n=27)	28	0	2	26811	106775	27	2	x
Manchu_Guizhou_Jinsha_(n=28)	28	0	2	26719	106804	28	2	x
Manchu_Hesheli_(n=1)	28	0	2	42034	124427		2	x
Manchu_Jueercha_(n=2)	28	0	2	41973	124425	2	2	x
Manchu_Liaoning_(n=96)	28	0	2	41373	122634	96	2	x
Manchu_Liaoning_Jinzhou_(n=17)	28	0	2	41375	122573	17	2	x
Manchu_Tongjia_(n=4)	28	0	2	41927	124466	4	2	x
Manchu_Wusu_(n=1)	28	0	2	41925	124527		2	x
Manchu_Xinbin_(n=1)	28	0	2	41966	124573		2	x
Manchu_Yhyegjl_(n=2)	28	0	2	42081	124596	2	2	x
83~(n=12)	26	2	3	61500	65500	12	0	x
Mongol_Baarin_Inner_Mongolia_(n=1)	9	0	2	43500	114000		2	x
Mongol_Chakhar_Inner_Mongolia_(n=3)	9	0	2	43527	114075	3	2	x
Mongol_Chakhar_Xinjiang_(n=1)	9	0	2	46800	103800		2	x
Mongol_Inner_Mongolia_Baotu_(Inner_Mongolia_Profile)_(n=19)	9	0	2	43573	114034	19	2	xmod_mongol_inner_mongolia_baotu_inner_mongolia_p
Mongol_Inner_Mongolia_Baotu_(Outer_Mongolia_Profile)_(n=19)	9	0	2	43575	113973	19	2	xmod_mongol_inner_mongolia_baotu_outer_mongolia_p
Mongol_Khalkha_Sartuul_Mongolia_(n=7)	9	0	2	46827	103875	7	2	x
Mongol_Khorchin_Inner_Mongolia_(n=6)	9	0	2	43534	113927	6	2	x
Mongol_Mongolia_(n=56)	9	0	2	46873	103834	56	2	x
Mongol_Naiman_Inner_Mongolia_(n=2)	9	0	2	43473	113925	2	2	x
Mongol_Oirat_Bayad_Mongolia_(n=8)	9	0	2	46875	103773	8	2	x
Mongol_Oirat_Dorbet_Mongolia_(n=8)	9	0	2	46834	103727	8	2	x
Mongol_Oirat_Khoton_Mongolia_(n=9)	9	0	2	46773	103725	9	2	x
Mongol_Oirat_Olot_Inner_Mongolia_(n=5)	9	0	2	43427	113966	5	2	x
Mongol_Oirat_Olot_Mongolia_(n=10)	9	0	2	46727	103766	10	2	x
Mongol_Oirat_Olot_Xinjiang_(n=7)	9	0	2	46725	103827	7	2	x
Mongol_Oirat_Torgut_Mongolia_(n=7)	9	0	2	46766	103873	7	2	x
Mongol_Ordos_Inner_Mongolia_(n=1)	9	0	2	43425	114027		2	x
50~(n=10)	29	0	2	49300	136500	10	0	x
Naxi_(n=5)	1	3	4	26900	100200	5	0	x
159~(n=3)	29	0	2	52500	138000	3	0	x
Negidal_(European-Mixed)_(n=1)	29	0	2	52527	138075		0	x
Nenets_Forest_(n=30)	30	2	3	67000	66000	30	0	x
Nenets_Tundra_(n=18)	30	2	3	67027	66075	18	0	x
Nenets_Tundra_(European-Mixed)_(n=2)	30	2	3	67073	66034	2	0	x
11~(n=62)	8	2	3	71500	95000	62	0	x
Nganasan_(European-Mixed)_(n=1)	8	2	3	71527	95075		0	x
68~(n=10)	31	2	3	53200	141500	10	0	x
Nogai_Astrakhan_(n=6)	32	0	0	44200	45200	6	1	x
Nogai_Dagestan_(n=3)	32	0	0	44227	45275	3	1	x
Nogai_Dobruja_(n=1)	32	0	0	44273	45234		1	x
Nogai_Stavropol_(n=7)	32	0	0	45000	42300	7	1	x
Oroqen_(n=3)	7	0	2	50500	123500	3	2	x
Pumi_(n=13)	1	3	4	27200	99600	13	1	x
Qiang_Guizou_Tongren_Jiangkou_(n=11)	14	3	4	31700	103500	11	1	x
Qiang_Sichuan_Garze_Danba_(n=8)	14	3	4	30573	102625	8	1	x
Qiang_Sichuan_Garze_Daofu_(n=8)	14	3	4	30527	102666	8	1	x
1~(n=34)	33	0	2	35800	102500	34	0	x
Sart_Kalmyk_(n=5)	10	0	0	42000	77000	5	1	x
Selkup_Taz_(n=88)	34	2	3	63500	82000	88	0	x
Selkup_Taz_(European-Mixed)_(n=4)	34	2	3	63527	82075	4	0	x
She_Fujian_Ningde_(n=3)	35	1	5	26173	118334	3	2	x
She_Guizhou_Qiandongnan_Majiang_(n=32)	35	1	5	26756	106736	32	2	x
Sherpa_Khumbu_(n=173)	36	3	4	27800	86700	173	0	x
Sherpa_Rolwaling_Himal_(n=30)	36	3	4	27827	86775	30	0	x
Sherpa_West_Bengal_(n=6)	36	3	4	23573	88434	6	0	x
Shor_(n=3)	37	0	0	53000	87800	3	0	x
115~(n=6)	37	0	0	53027	87875	6	0	x
89~(n=7)	37	0	0	53073	87834	7	0	x
Tatar_(n=17)	38	0	0	55800	49100	17	1	x
Tatar_Astrakhan_(n=6)	38	0	0	55827	49175	6	1	x
Tatar_Astrakhan_(Volga_Tatar-Mixed)_(n=2)	38	0	0	55873	49134	2	1	x
Tatar_Lipka_(n=6)	38	0	0	55875	49073	6	1	x
52~(n=10)	38	0	0	55834	49027	10	1	x
Tatar_Siberian_Buhar_(n=3)	38	0	0	55773	49025	3	1	x
Tatar_Siberian_Irtysh_Barabinsk_(n=2)	38	0	0	55727	49066	2	1	x
Tatar_Siberian_Ishtyak_Toguz_(n=5)	38	0	0	55725	49127	5	1	x
Tatar_Siberian_Iskero-Tobolsk_(n=5)	38	0	0	55766	49173	5	1	x
Tatar_Siberian_Tomsk_(n=2)	38	0	0	55881	49196	2	1	x
Tatar_Siberian_Yalutorovsky_(n=6)	38	0	0	55925	49111	6	1	x
117~(n=5)	38	0	0	55896	49019	5	1	x
Tatar_Ufa_(n=1)	38	0	0	55811	48975		1	x
Telengit_(n=6)	0	0	0	50300	88200	6	0	x
Teles_(n=4)	0	0	0	51300	87600	4	0	x
Teleut_(n=13)	37	0	0	54300	86200	13	0	x
42~(n=12)	39	3	4	30200	90500	12	0	x
13~(n=19)	39	3	4	30227	90575	19	0	x
118~(n=5)	39	3	4	30273	90534	5	0	x
59~(n=9)	39	3	4	30275	90473	9	0	x
Tibetan_McLeod_Ganj_(n=16)	39	3	4	30234	90427	16	0	x
Tibetan_Muslim_Srinagar_(n=15)	39	3	4	30173	90425	15	0	x
69~(n=8)	39	3	4	30127	90466	8	0	x
Tibetan_Nepal_(n=1000)	39	3	4	30125	90527	1000	0	x
60~(n=9)	39	3	4	30166	90573	9	0	x
53~(n=10)	39	3	4	30281	90596	10	0	x
61~(n=10)	39	3	4	30325	90511	10	0	x
165~(n=3)	39	3	4	30296	90419	3	0	x
62~(n=10)	39	3	4	30211	90375	10	0	x
139~(n=5)	39	3	4	30119	90404	5	0	x
Todzhin_(n=7)	40	0	0	52500	96500	7	0	x
Todzhin_(European-Mixed)_(n=2)	40	0	0	52527	96575	2	0	x
Tofalar_(n=21)	41	0	0	53600	98200	21	0	x
Tofalar_(European-Mixed)_(n=4)	41	0	0	53627	98275	4	0	x
Tu_(n=5)	33	3	4	36800	102000	5	2	x
54~(n=31)	0	0	0	51900	86800	31	0	x
Tujia_Chongqing_Youyang_(n=4)	42	1	1	29627	106575	4	2	x
Tujia_Guizou_Tongren_Jiangkou_(n=51)	42	1	1	29100	109500	51	2	x
Tujia_Hunan_Xiangxi_(n=1)	42	1	1	27673	111734		2	x
21~(n=55)	43	0	0	38900	59500	55	1	x
Turkmen_Uzbekistan_(n=7)	43	0	0	38927	59575	7	1	x
Tuvinian_(n=55)	40	0	0	51700	94400	55	0	x
55~(n=23)	29	0	2	52200	140400	23	0	x
Ulchi_(European-Mixed)_(n=3)	29	0	2	52227	140475	3	0	x
Uyghur_(n=22)	44	0	0	41500	84500	22	2	x
Uzbek_Afghanistan_(n=14)	22	0	0	41300	64600	14	1	x
Uzbek_Khorezm_(n=6)	22	0	0	41327	64675	6	1	x
Uzbek_Tashkent_(n=9)	22	0	0	41373	64634	9	1	x
Xibo_(n=3)	45	0	2	43900	81200	3	2	x
Yakut_(n=29)	12	2	3	62500	129500	29	2	x
Yakut_(European-Mixed)_(n=3)	12	2	3	62527	129575	3	2	x
Yi_Guizhou_Bijie_Weining_(n=41)	46	3	4	26588	106863	41	0	x
Yi_Sichuan_Liangshan_Yi_Zhaojue_(n=3)	46	3	4	30525	102727	3	0	x
22~(n=30)	3	0	2	38800	99600	30	0	x
Yugur_Western_(n=16)	3	0	2	38827	99675	16	0	x
Yukaghir_Forest_(European-Mixed)_(n=6)	12	2	3	66000	151000	6	0	x
Yukaghir_Tundra_(n=25)	12	2	3	66027	151075	25	0	x
8~ALT-741	47	0	0	50700	86380		4
8~ALT-743	47	0	0	50700	86380		4
8~ALT-744	47	0	0	50700	86380		4
8~ALT-746	47	0	0	50700	86380		4
8~ALT-753	47	0	0	50700	86380		4
8~ALT-756	47	0	0	50700	86380		4
8~ALT-760	47	0	0	50700	86380		4
8~ALT-771	47	0	0	50700	86380		4
8~ALT-774	47	0	0	50700	86380		4
8~ALT-775	47	0	0	50700	86380		4
8~ALT-776	47	0	0	50700	86380		4
8~ALT-875	47	0	0	50030	88500		4
8~ALT-876	47	0	0	50030	88500		4
8~ALT-900	47	0	0	50030	88500		4
8~ALT-916	47	0	0	50030	88500		4
8~ALT-918	47	0	0	50030	88500		4
8~ALT-935	47	0	0	50030	88500		4
8~altai280p	47	0	0	51900	85950		1
8~altai283p	47	0	0	51900	85950		1
8~altai363p	47	0	0	51900	85950		1
8~altai419A	47	0	0	51900	85950		1
8~altai431k	47	0	0	51900	85950		1
Altaian_Kizhi_GRC10047554_Altai_Kizhi120	47	0	0	52330	86970		4
Altaian_Kizhi_GRC10047555_Altai_Kizhi128	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049651_Altai_Kizhi01	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049652_Altai_Kizhi02	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049653_Altai_Kizhi04	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049654_Altai_Kizhi05	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049655_Altai_Kizhi06	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049656_Altai_Kizhi07	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049657_Altai_Kizhi09	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049658_Altai_Kizhi127	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049659_Altai_Kizhi130	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049660_Altai_Kizhi137	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11049661_Altai_Kizhi140	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11051345_Altai_Kizhi143	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11051347_Altai_Kizhi149	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11051348_Altai_Kizhi156	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11051349_Altai_Kizhi158	47	0	0	52330	86970		4
Altaian_Kizhi_GRC11051350_Altai_Kizhi204	47	0	0	52330	86970		4
2~BAS-005	47	0	0	52580	58320		4
2~BAS-006	47	0	0	52580	58320		4
2~BAS-008	47	0	0	52580	58320		4
2~BAS-014	47	0	0	52670	56550		4
2~BAS-017	47	0	0	52670	56550		4
2~BAS-021	47	0	0	52580	58320		4
2~BAS-029	47	0	0	52580	58320		4
2~BAS-031	47	0	0	52580	58320		4
2~BAS-033	47	0	0	52580	58320		4
2~BAS-034	47	0	0	52580	58320		4
2~BAS-042	47	0	0	52670	56550		4
2~BAS-045	47	0	0	52670	56550		4
2~BAS-046	47	0	0	52670	56550		4
2~BAS-060	47	0	0	52670	56550		4
2~BAS-062	47	0	0	52670	56550		4
2~BAS-091	47	0	0	54900	55030		4
2~BAS-094	47	0	0	54900	55030		4
2~BAS-096	47	0	0	54900	55030		4
2~BAS-111	47	0	0	54900	55030		4
2~BAS-120	47	0	0	54900	55030		4
2~BAS-121	47	0	0	54900	55030		4
2~bashkir1	47	0	0	52580	58320		4
2~bashkir10	47	0	0	52580	58320		4
2~bashkir2	47	0	0	52580	58320		4
2~bashkir3	47	0	0	52580	58320		4
2~bashkir4	47	0	0	52580	58320		4
2~bashkir5	47	0	0	52580	58320		4
2~bashkir6	47	0	0	52580	58320		4
2~bashkir7	47	0	0	52580	58320		4
2~bashkir8	47	0	0	52580	58320		4
2~bashkir9	47	0	0	52580	58320		4
46~BAO03	15	0	2	35700	102800		5
46~BAO11	15	0	2	35700	102800		5
46~BAO12	15	0	2	35700	102800		5
46~BAO15	15	0	2	35700	102800		5
46~BAO22	15	0	2	35700	102800		5
46~BAO26	15	0	2	35700	102800		5
46~BAO47	15	0	2	35700	102800		5
46~BAO53	15	0	2	35700	102800		5
46~BAO54	15	0	2	35700	102800		5
46~BAO60	15	0	2	35700	102800		5
Buryat_229_A	47	0	2	51110	114540		4
Buryat_230_A	47	0	2	51110	114540		4
Buryat_231_A	47	0	2	51110	114540		4
Buryat_231_B	47	0	2	51110	114540		4
Buryat_262_A	47	0	2	51110	114540		4
Buryat_262_B	47	0	2	51110	114540		4
Buryat_264_B	47	0	2	51110	114540		4
Buryat_582_B	47	0	2	51110	114540		4
Buryat_GRC11052141_Buryat04	47	0	2	51110	114540		4
Buryat_GRC11052142_Buryat06	47	0	2	51110	114540		4
Buryat_GRC11052143_Buryat08	47	0	2	51110	114540		4
Buryat_GRC11052145_Buryat15	47	0	2	51110	114540		4
Buryat_GRC11052146_Buryat19	47	0	2	51110	114540		4
Buryat_GRC11052147_Buryat23	47	0	2	51110	114540		4
Buryat_GRC11052148_Buryat27	47	0	2	51110	114540		4
Buryat_GRC11052149_Buryat28	47	0	2	51110	114540		4
Buryat_GRC11052150_Buryat34	47	0	2	51110	114540		4
Buryat_GRC11052151_Buryat39	47	0	2	51110	114540		4
Buryat_GRC11052152_Buryat40	47	0	2	51110	114540		4
Buryat_GRC11052153_Buryat44	47	0	2	51110	114540		4
Buryat_GRC11052155_Buryat49	47	0	2	51110	114540		4
Buryat_GRC11052156_Buryat51	47	0	2	51110	114540		4
106~chukchi116	47	2	3	69900	170500		1
106~chukchi117	47	2	3	69900	170500		1
106~chukchi119	47	2	3	69900	170500		1
106~chukchi123	47	2	3	69900	170500		1
106~chukchi125	47	2	3	69900	170500		1
Daur_HGDP01213	15	0	2	48500	124000		6
Daur_HGDP01214	15	0	2	48500	124000		6
Daur_HGDP01215	15	0	2	48500	124000		6
107~Dolgan2	47	2	3	72970	115440		1
107~Dolgan3	47	2	3	72970	115440		1
107~Dolgan5	47	2	3	72970	115440		1
107~Dolgan6	47	2	3	72970	115440		1
107~Dolgan7	47	2	3	72970	115440		1
Dolgan_GRC11056537_Dolgan025	47	2	3	72970	115440		1
Dolgan_GRC11056538_Dolgan029	47	2	3	72970	115440		1
Dolgan_GRC11056539_Dolgan033	47	2	3	72970	115440		1
Dolgan_GRC11056540_Dolgan042	47	2	3	72970	115440		1
Dolgan_GRC11056541_Dolgan055	47	2	3	72970	115440		1
Dolgan_GRC11056542_Dolgan067	47	2	3	72970	115440		1
Dolgan_GRC11056543_Dolgan068	47	2	3	72970	115440		1
Dolgan_GRC11056544_Dolgan090	47	2	3	72970	115440		1
Dolgan_GRC11056545_Dolgan096	47	2	3	72970	115440		1
Dolgan_GRC11056546_Dolgan118	47	2	3	72970	115440		1
0~1A2BT200605001	15	0	2	35600	103200		5
0~1A2BT200605002	15	0	2	35600	103200		5
0~1A2BT200605003	15	0	2	35600	103200		5
0~1A2BT200605004	15	0	2	35600	103200		5
0~1A2BT200605005	15	0	2	35600	103200		5
0~1A2BT200605006	15	0	2	35600	103200		5
0~1A2BT200605007	15	0	2	35600	103200		5
0~1A2BT200605008	15	0	2	35600	103200		5
0~1A2BT200605009	15	0	2	35600	103200		5
0~1A2BT200605010	15	0	2	35600	103200		5
0~1A2BT200605011	15	0	2	35600	103200		5
0~1A2BT200605012	15	0	2	35600	103200		5
0~1A2BT200605013	15	0	2	35600	103200		5
0~1A2BT200605014	15	0	2	35600	103200		5
0~1A2BT200605015	15	0	2	35600	103200		5
0~1A2BT200605016	15	0	2	35600	103200		5
0~1A2BT200605017	15	0	2	35600	103200		5
0~1A2BT200605018	15	0	2	35600	103200		5
0~1A2BT200605019	15	0	2	35600	103200		5
0~1A2BT200605020	15	0	2	35600	103200		5
0~1A2BT200605021	15	0	2	35600	103200		5
0~1A2BT200605022	15	0	2	35600	103200		5
0~1A2BT200605023	15	0	2	35600	103200		5
0~1A2BT200605024	15	0	2	35600	103200		5
0~1A2BT200605025	15	0	2	35600	103200		5
0~1A2BT200605026	15	0	2	35600	103200		5
0~1A2BT200605027	15	0	2	35600	103200		5
0~1A2BT200605028	15	0	2	35600	103200		5
0~1A2BT200605029	15	0	2	35600	103200		5
0~1A2BT200605030	15	0	2	35600	103200		5
0~DX1047	15	0	2	35600	103200		5
0~DX1058	15	0	2	35600	103200		5
0~DX1131	15	0	2	35600	103200		5
0~DX1146	15	0	2	35600	103200		5
0~DX1170	15	0	2	35600	103200		5
0~DX1175	15	0	2	35600	103200		5
31~UZB-400	22	1	1	41300	69270		4
31~UZB-401	22	1	1	41300	69270		4
31~UZB-410	22	1	1	41300	69270		4
31~UZB-411	22	1	1	41300	69270		4
31~UZB-412	22	1	1	41300	69270		4
31~UZB-416	22	1	1	41300	69270		4
31~UZB-417	22	1	1	41300	69270		4
31~UZB-420	22	1	1	41300	69270		4
31~UZB-421	22	1	1	41300	69270		4
31~UZB-422	22	1	1	41300	69270		4
31~UZB-425	22	1	1	41300	69270		4
31~UZB-427	22	1	1	41300	69270		4
31~UZB-431	22	1	1	41300	69270		4
147~Esk20	47	2	3	64480	172860		1
147~Esk22	47	2	3	64480	172860		1
147~Esk29	47	2	3	64480	172860		1
147~Esk38	47	2	3	64480	172860		1
Eskimo_GS000019998	47	2	3	66020	169710		1
Eskimo_GS000019999	47	2	3	66020	169710		1
Eskimo_GS000020000	47	2	3	66020	169710		1
74~ADR00089	47	2	3	66020	169710		1
74~ADR00090	47	2	3	66020	169710		1
74~ADR00092	47	2	3	66020	169710		1
74~ADR00093	47	2	3	66020	169710		1
74~ADR00096	47	2	3	66020	169710		1
74~ADR00098	47	2	3	66020	169710		1
74~ADR00102	47	2	3	66020	169710		1
148~15	47	2	3	66020	169710		1
148~22	47	2	3	66020	169710		1
148~23	47	2	3	66020	169710		1
148~25	47	2	3	66020	169710		1
74~Nesk8	47	2	3	66020	169710		1
149~Sir14	47	2	3	64400	173900		1
149~Sir26	47	2	3	64400	173900		1
149~Sir43	47	2	3	64400	173900		1
149~Sir77	47	2	3	64400	173900		1
Even_even1574	47	0	2	57530	135880		1
Even_even2682	47	0	2	57530	135880		1
Even_even838	47	0	2	57530	135880		1
Even_GRC11052193_Even021	47	0	2	57530	135880		1
Even_GRC11052197_Even034	47	0	2	57530	135880		1
Evenk_GRC11052174_Evenk02	47	0	2	54700	135300		4
Evenk_GRC11052175_Evenk04	47	0	2	54700	135300		4
Evenk_GRC11052176_Evenk10	47	0	2	54700	135300		4
Evenk_GRC11052178_Evenk16	47	0	2	54700	135300		4
Evenk_GRC11052179_Evenk19	47	0	2	54700	135300		4
Evenk_GRC11052181_Evenk25	47	0	2	54700	135300		4
Evenk_GRC11052182_Evenk29	47	0	2	54700	135300		4
Evenk_GRC11052183_Evenk30	47	0	2	54700	135300		4
Evenk_GRC11052184_Evenk32	47	0	2	54700	135300		4
Evenk_GRC11052185_Evenk44	47	0	2	54700	135300		4
Evenk_GRC11052186_Evenk45	47	0	2	54700	135300		4
Evenk_GRC11052187_Evenk46	47	0	2	54700	135300		4
Evenk_GRC11052188_Evenk53	47	0	2	54700	135300		4
Evenk_GRC11052189_Evenk58	47	0	2	54700	135300		4
Evenk_GRC11052190_Evenk64	47	0	2	54700	135300		4
Evenk_GS000014334	47	0	2	54700	135300		4
Evenk_GS000014335	47	0	2	54700	135300		4
Evenk_GS000014336	47	0	2	54700	135300		4
75~GL01	15	1	1	24800	105300		5
75~GL02	15	1	1	24800	105300		5
75~GL07	15	1	1	24800	105300		5
75~GL09	15	1	1	24800	105300		5
75~GL10	15	1	1	24800	105300		5
75~GL16	15	1	1	24800	105300		5
75~GL20	15	1	1	24800	105300		5
75~GL24	15	1	1	24800	105300		5
150~Han1968	15	1	5	29300	106300		5
150~Han2150	15	1	5	29300	106300		5
150~Han516	15	1	5	29300	106300		5
125~Han1467	15	1	5	26100	119300		5
125~Han1619	15	1	5	26100	119300		5
125~Han1900	15	1	5	26100	119300		5
125~Han1934	15	1	5	26100	119300		5
125~Han1994	15	1	5	26100	119300		5
76~Han1207	15	1	5	23200	113200		5
76~Han1235	15	1	5	23200	113200		5
76~Han1415	15	1	5	23200	113200		5
76~Han1432	15	1	5	23200	113200		5
76~Han1434	15	1	5	23200	113200		5
76~Han2087	15	1	5	23200	113200		5
76~Han2088	15	1	5	23200	113200		5
183~32731808175485.ped	15	1	1	32270	114000		6
183~39771808186953.ped	15	1	1	32270	114000		6
183~58781808175701.ped	15	1	1	32270	114000		6
232~34671808175734.ped	15	1	1	32270	114000		6
232~64451808176615.ped	15	1	1	32270	114000		6
184~25461808178912.ped	15	1	1	32270	114000		6
184~42311808189234.ped	15	1	1	32270	114000		6
184~69791808179035.ped	15	1	1	32270	114000		6
151~32481808175474.ped	15	1	1	32270	114000		6
151~45551808189658.ped	15	1	1	32270	114000		6
151~64351808176770.ped	15	1	1	32270	114000		6
151~73321808176737.ped	15	1	1	32270	114000		6
Han_Guizhou_3247_73661808176785.ped	15	1	1	32270	114000		6
Han_Guizhou_3324_40321808178750.ped	15	1	1	32270	114000		6
126~Han1226	15	1	1	34800	113600		5
126~Han1243	15	1	1	34800	113600		5
126~Han1713	15	1	1	34800	113600		5
126~Han1714	15	1	1	34800	113600		5
126~Han894	15	1	1	34800	113600		5
127~Han2161	15	1	1	30500	114300		5
127~Han2162	15	1	1	30500	114300		5
127~Han788	15	1	1	30500	114300		5
127~Han789	15	1	1	30500	114300		5
127~Han874	15	1	1	30500	114300		5
93~Han1452	15	1	1	32100	118800		5
93~Han1962	15	1	1	32100	118800		5
93~Han2054	15	1	1	32100	118800		5
93~Han2057	15	1	1	32100	118800		5
93~Han2058	15	1	1	32100	118800		5
93~Han2076	15	1	1	32100	118800		5
93~Han2090	15	1	1	32100	118800		5
65~Han1329	15	1	1	36600	117000		5
65~Han1616	15	1	1	36600	117000		5
65~Han1840	15	1	1	36600	117000		5
65~Han1916	15	1	1	36600	117000		5
65~Han1978	15	1	1	36600	117000		5
65~Han220	15	1	1	36600	117000		5
65~Han25	15	1	1	36600	117000		5
65~Han4	15	1	1	36600	117000		5
65~Han853	15	1	1	36600	117000		5
185~Han24	15	1	5	31200	121500		5
185~Han496	15	1	5	31200	121500		5
77~Han115	15	1	1	37900	112500		5
77~Han1603	15	1	1	37900	112500		5
77~Han1843	15	1	1	37900	112500		5
77~Han1897	15	1	1	37900	112500		5
77~Han1899	15	1	1	37900	112500		5
77~Han1970	15	1	1	37900	112500		5
77~Han790	15	1	1	37900	112500		5
77~Han855	15	1	1	37900	112500		5
94~Han1709	15	1	1	30700	104100		5
94~Han1917	15	1	1	30700	104100		5
94~Han2044	15	1	1	30700	104100		5
94~Han2145	15	1	1	30700	104100		5
94~Han2147	15	1	1	30700	104100		5
94~Han2151	15	1	1	30700	104100		5
94~Han2155	15	1	1	30700	104100		5
128~Han192	15	1	5	30300	120200		5
128~Han278	15	1	5	30300	120200		5
128~Han53	15	1	5	30300	120200		5
128~Han605	15	1	5	30300	120200		5
128~Han993	15	1	5	30300	120200		5
233~2Af	48	0	0	33500	70000		6
233~6Af	48	0	0	33500	70000		6
32~HGDP00099	48	0	0	33500	70000		6
32~HGDP00102	48	0	0	33500	70000		6
32~HGDP00103	48	0	0	33500	70000		6
32~HGDP00106	48	0	0	33500	70000		6
32~HGDP00109	48	0	0	33500	70000		6
32~HGDP00115	48	0	0	33500	70000		6
32~HGDP00116	48	0	0	33500	70000		6
32~HGDP00118	48	0	0	33500	70000		6
32~HGDP00120	48	0	0	33500	70000		6
32~HGDP00121	48	0	0	33500	70000		6
32~HGDP00122	48	0	0	33500	70000		6
32~HGDP00124	48	0	0	33500	70000		6
32~HGDP00125	48	0	0	33500	70000		6
32~HGDP00127	48	0	0	33500	70000		6
129~HGDP01233	15	0	2	47500	133500		6
129~HGDP01234	15	0	2	47500	133500		6
129~HGDP01237	15	0	2	47500	133500		6
129~HGDP01238	15	0	2	47500	133500		6
95~Kor57	47	2	3	57200	156900		1
95~Kor60	47	2	3	57200	156900		1
95~Kor62	47	2	3	57200	156900		1
95~Kor72	47	2	3	57200	156900		1
95~Kor76	47	2	3	57200	156900		1
95~Kor78	47	2	3	57200	156900		1
108~HGDP00747	49	4	6	38000	138000		6
108~HGDP00748	49	4	6	38000	138000		6
108~HGDP00749	49	4	6	38000	138000		6
108~HGDP00750	49	4	6	38000	138000		6
108~HGDP00751	49	4	6	38000	138000		6
108~HGDP00754	49	4	6	38000	138000		6
109~kalmyk11	47	0	2	46060	45100		1
109~kalmyk13	47	0	2	46060	45100		1
109~kalmyk14	47	0	2	46060	45100		1
109~kalmyk22	47	0	2	46060	45100		1
109~kalmyk9	47	0	2	46060	45100		1
26~KKA-004	22	0	0	43000	59000		4
26~KKA-007	22	0	0	43000	59000		4
26~KKA-009	22	0	0	43000	59000		4
26~KKA-011	22	0	0	43000	59000		4
26~KKA-012	22	0	0	43000	59000		4
26~KKA-014	22	0	0	43000	59000		4
26~KKA-016	22	0	0	43000	59000		4
26~KKA-019	22	0	0	43000	59000		4
26~KKA-023	22	0	0	43000	59000		4
26~KKA-027	22	0	0	43000	59000		4
26~KKA-040	22	0	0	43000	59000		4
26~KKA-042	22	0	0	43000	59000		4
26~KKA-046	22	0	0	43000	59000		4
26~KKA-051	22	0	0	43000	59000		4
Karakalpak_KKA001_karakalpak	22	0	0	43000	59000		4
Karakalpak_KKA044_karakalpak	22	0	0	43000	59000		4
Karakalpak_KKA048_karakalpak	22	0	0	43000	59000		4
Karakalpak_KKA051_karakalpak	22	0	0	43000	59000		4
Karakalpak_KKA052_karakalpak	22	0	0	43000	59000		4
Kazakh_597_B	23	0	0	45000	77560		7
Kazakh_607_A	23	0	0	45000	77560		7
Kazakh_608_A	23	0	0	45000	77560		7
Kazakh_608_B	23	0	0	45000	77560		7
Kazakh_688_B	23	0	0	45000	77560		7
Kazakh_689_A	23	0	0	45000	77560		7
Kazakh_689_B	23	0	0	45000	77560		7
Kazakh_690_A	23	0	0	45000	77560		7
Kazakh_690_B	23	0	0	45000	77560		7
Kazakh_734_A	23	0	0	45000	77560		7
78~HK03	15	0	0	38500	94300		5
78~HK14	15	0	0	38500	94300		5
78~HK15	15	0	0	38500	94300		5
78~HK4	15	0	0	38500	94300		5
78~HKC109	15	0	0	38500	94300		5
78~HKC140	15	0	0	38500	94300		5
78~HKC29	15	0	0	38500	94300		5
78~HKC90	15	0	0	38500	94300		5
Kazakh_GRC10041336_Kazakh158	23	0	0	45000	77560		7
Kazakh_GRC10041337_Kazakh159	23	0	0	45000	77560		7
Kazakh_GRC10041338_Kazakh164	23	0	0	45000	77560		7
Kazakh_GRC10041339_Kazakh165	23	0	0	45000	77560		7
Kazakh_GRC10041340_Kazakh167	23	0	0	45000	77560		7
Kazakh_GRC10044997_Kazakh14	23	0	0	45000	77560		7
Kazakh_GRC10044998_Kazakh16	23	0	0	45000	77560		7
Kazakh_GRC10044999_Kazakh27	23	0	0	45000	77560		7
Kazakh_GRC10045033_Kazakh166	23	0	0	45000	77560		7
Kazakh_GRC10045034_Kazakh168	23	0	0	45000	77560		7
16~KZH-1593	23	0	0	50170	57100		4
16~KZH-1611	47	0	0	53460	73520		4
16~KZH-1614	23	0	0	50170	57100		4
16~KZH-1629	23	0	0	52000	69000		4
16~KZH-1633	47	0	0	53460	73520		4
16~KZH-1650	23	0	0	49570	82370		4
16~KZH-1680	23	0	0	49570	82370		4
16~KZH-1689	23	0	0	52000	69000		4
16~KZH-1696	23	0	0	49570	82370		4
16~KZH-1708	23	0	0	49570	82370		4
16~KZH-1718	23	0	0	49570	82370		4
16~KZH-1722	23	0	0	52000	69000		4
16~KZH-1724	23	0	0	51140	51220		4
16~KZH-1725	47	0	0	53460	73520		4
16~KZH-1730	23	0	0	49570	82370		4
16~KZH-1735	47	0	0	53460	73520		4
16~KZH-1750	47	0	0	53460	73520		4
16~KZH-1752	47	0	0	53460	73520		4
47~11481809290385	23	0	0	45000	77560		7
47~15721809290381	23	0	0	45000	77560		7
47~18191809290450	23	0	0	45000	77560		7
47~24861809199807	23	0	0	45000	77560		7
47~31001809197922	23	0	0	45000	77560		7
47~34831809290383	23	0	0	45000	77560		7
47~38301809290286	23	0	0	45000	77560		7
47~49461809196522	23	0	0	45000	77560		7
47~50811809199872	23	0	0	45000	77560		7
47~70141809290363	23	0	0	45000	77560		7
Ket_584_R01C01	47	2	3	62490	86280		7
Ket_584_R02C01	47	2	3	62490	86280		7
Ket_587_R01C02	47	2	3	62490	86280		7
Ket_GRC11052218_Ket69	47	2	3	62490	86280		7
Ket_GRC11052220_Ket71	47	2	3	62490	86280		7
Ket_GRC11052222_Ket73	47	2	3	62490	86280		7
Ket_GRC11052223_Ket74	47	2	3	62490	86280		7
Ket_GRC11052224_Ket75	47	2	3	62490	86280		7
Ket_GRC11052225_Ket76	47	2	3	62490	86280		7
Ket_GRC11052226_Ket77	47	2	3	62490	86280		7
Ket_GRC11052229_Ket82	47	2	3	62490	86280		7
Ket_GRC11052230_Ket86	47	2	3	62490	86280		7
Ket_GRC11052231_Ket87	47	2	3	62490	86280		7
Ket_GRC11052232_Ket88	47	2	3	62490	86280		7
81~Khs-402	47	0	0	55000	89000		4
81~Khs-403	47	0	0	55000	89000		4
81~Khs-421	47	0	0	55000	89000		4
81~Khs-424	47	0	0	55000	89000		4
81~Khs-491	47	0	0	55000	89000		4
81~Khs-493	47	0	0	55000	89000		4
81~Khs-527	47	0	0	55000	89000		4
17~Khakass2	47	0	0	55000	89000		4
17~Khakass4	47	0	0	55000	89000		4
17~Khakass6	47	0	0	55000	89000		4
17~Khs-005	47	0	0	55000	89000		4
17~Khs-006	47	0	0	55000	89000		4
17~Khs-010	47	0	0	55000	89000		4
17~Khs-011	47	0	0	55000	89000		4
17~Khs-119	47	0	0	55000	89000		4
17~Khs-168	47	0	0	55000	89000		4
17~Khs-190	47	0	0	55000	89000		4
17~Khs-301	47	0	0	55000	89000		4
17~Khs-302	47	0	0	53000	90000		4
17~Khs-303	47	0	0	53000	90000		4
17~Khs-306	47	0	0	53000	90000		4
17~Khs-308	47	0	0	53000	90000		4
17~Khs-309	47	0	0	53000	90000		4
17~Khs-422	47	0	0	55000	89000		4
49~BUR-101	47	0	2	50680	114600		4
49~BUR-103	47	0	2	50680	114600		4
49~BUR-155	47	0	2	50680	114600		4
49~BUR-238	47	0	2	50680	114600		4
49~BUR-500	47	0	2	50680	114600		4
49~EV-114	47	0	2	50680	114600		4
49~EV-132	47	0	2	50680	114600		4
49~EV-139	47	0	2	50680	114600		4
49~EV-148	47	0	2	50680	114600		4
49~EV-175	47	0	2	50680	114600		4
67~Bishkek28442	10	0	0	42870	74620		1
67~Bishkek28443	10	0	0	42870	74620		1
67~Bishkek28445	10	0	0	42870	74620		1
67~Bishkek28446	10	0	0	42870	74620		1
67~Bishkek28449	10	0	0	42870	74620		1
67~Bishkek28451	10	0	0	42870	74620		1
67~Bishkek28452	10	0	0	42870	74620		1
67~Bishkek28454	10	0	0	42870	74620		1
67~Bishkek28456	10	0	0	42870	74620		1
37~KZ12	15	0	0	43800	87700		5
37~KZ15	15	0	0	43800	87700		5
37~KZ22	15	0	0	43800	87700		5
37~KZ35	15	0	0	43800	87700		5
37~KZ46	15	0	0	43800	87700		5
37~KZ52	15	0	0	43800	87700		5
37~KZ65	15	0	0	43800	87700		5
37~KZ73	15	0	0	43800	87700		5
37~KZ77	15	0	0	43800	87700		5
37~KZ78	15	0	0	43800	87700		5
37~KZ81	15	0	0	43800	87700		5
37~KZ83	15	0	0	43800	87700		5
37~KZ87	15	0	0	43800	87700		5
18~10071809291189	27	4	7	37600	127000		1
18~10721809199017	27	4	7	37600	127000		1
18~11551809198588	27	4	7	37600	127000		1
18~13381809195639	27	4	7	37600	127000		1
18~21151810065306	27	4	7	37600	127000		1
18~25601809198913	27	4	7	37600	127000		1
18~28781809199604	27	4	7	37600	127000		1
18~29571809199769	27	4	7	37600	127000		1
18~30371809199788	27	4	7	37600	127000		1
18~31371809195294	27	4	7	37600	127000		1
18~31811809198615	27	4	7	37600	127000		1
18~33321809195706	27	4	7	37600	127000		1
18~35791809198887	27	4	7	37600	127000		1
18~40161809198883	27	4	7	37600	127000		1
18~52571809198637	27	4	7	37600	127000		1
18~66091809195711	27	4	7	37600	127000		1
18~66921809195296	27	4	7	37600	127000		1
18~96821809190425	27	4	7	37600	127000		1
Korean_GRC11052363_Korean059	27	4	7	37600	127000		1
Korean_GRC11052364_Korean064	27	4	7	37600	127000		1
Korean_GRC11052365_Korean065	27	4	7	37600	127000		1
Korean_GRC11052366_Korean066	27	4	7	37600	127000		1
Korean_GRC11052367_Korean073	27	4	7	37600	127000		1
Korean_GRC11052368_Korean078	27	4	7	37600	127000		1
Korean_GRC11052369_Korean079	27	4	7	37600	127000		1
Korean_GRC11052370_Korean080	27	4	7	37600	127000		1
Korean_GRC11052371_Korean081	27	4	7	37600	127000		1
Korean_GRC11052372_Korean082	27	4	7	37600	127000		1
Korean_GRC11052373_Korean085	27	4	7	37600	127000		1
Korean_GRC11052374_Korean086	27	4	7	37600	127000		1
Korean_GRC11052375_Korean088	27	4	7	37600	127000		1
Korean_GRC11052376_Korean089	27	4	7	37600	127000		1
Korean_GRC11052377_Korean090	27	4	7	37600	127000		1
Korean_GRC11052378_Korean094	27	4	7	37600	127000		1
Korean_GRC11052379_Korean099	27	4	7	37600	127000		1
Korean_GRC11052381_Korean107	27	4	7	37600	127000		1
3~Korean1	27	4	7	37600	127000		1
3~Korean10	27	4	7	37600	127000		1
3~Korean11	27	4	7	37600	127000		1
3~Korean12	27	4	7	37600	127000		1
3~Korean13	27	4	7	37600	127000		1
3~Korean14	27	4	7	37600	127000		1
3~Korean15	27	4	7	37600	127000		1
3~Korean16	27	4	7	37600	127000		1
3~Korean17	27	4	7	37600	127000		1
3~Korean18	27	4	7	37600	127000		1
3~Korean19	27	4	7	37600	127000		1
3~Korean2	27	4	7	37600	127000		1
3~Korean20	27	4	7	37600	127000		1
3~Korean21	27	4	7	37600	127000		1
3~Korean22	27	4	7	37600	127000		1
3~Korean23	27	4	7	37600	127000		1
3~Korean24	27	4	7	37600	127000		1
3~Korean25	27	4	7	37600	127000		1
3~Korean26	27	4	7	37600	127000		1
3~Korean27	27	4	7	37600	127000		1
3~Korean28	27	4	7	37600	127000		1
3~Korean29	27	4	7	37600	127000		1
3~Korean3	27	4	7	37600	127000		1
3~Korean30	27	4	7	37600	127000		1
3~Korean4	27	4	7	37600	127000		1
3~Korean5	27	4	7	37600	127000		1
3~Korean6	27	4	7	37600	127000		1
3~Korean7	27	4	7	37600	127000		1
3~Korean8	27	4	7	37600	127000		1
3~Korean9	27	4	7	37600	127000		1
Koryak_GRC11052240_Koryak20	47	2	3	57200	156900		1
Koryak_GRC11052241_Koryak25	47	2	3	57200	156900		1
Koryak_GRC11052242_Koryak28	47	2	3	57200	156900		1
Koryak_GRC11052243_Koryak30	47	2	3	57200	156900		1
Koryak_GRC11052244_Koryak37	47	2	3	57200	156900		1
Koryak_GRC11052245_Koryak38	47	2	3	57200	156900		1
Koryak_GRC11052248_Koryak42	47	2	3	57200	156900		1
Koryak_GRC11052249_Koryak43	47	2	3	57200	156900		1
111~GS000016169	47	2	3	57200	156900		1
111~GS000019992	47	2	3	57200	156900		1
111~GS000019993	47	2	3	57200	156900		1
111~GS000019994	47	2	3	57200	156900		1
111~GS000019995	47	2	3	57200	156900		1
83~Mansi43	47	2	3	60200	66470		1
83~Mansi48	47	2	3	60200	66470		1
83~Mansi56	47	2	3	60200	66470		1
83~Mansi76	47	2	3	63800	61450		1
83~Mansi79	47	2	3	63800	61450		1
83~Mansi91	47	2	3	63800	61450		1
83~Mansi94	47	2	3	63800	61450		1
23~J17	15	1	1	24800	108300		5
23~J29	15	1	1	24800	108300		5
23~J32	15	1	1	24800	108300		5
23~J33	15	1	1	24800	108300		5
23~J36	15	1	1	24800	108300		5
23~J6	15	1	1	24800	108300		5
23~J9	15	1	1	24800	108300		5
23~W10	15	1	1	24800	108300		5
23~W11	15	1	1	24800	108300		5
23~W13	15	1	1	24800	108300		5
23~W14	15	1	1	24800	108300		5
23~W15	15	1	1	24800	108300		5
23~W26	15	1	1	24800	108300		5
23~W29	15	1	1	24800	108300		5
23~W3	15	1	1	24800	108300		5
23~W41	15	1	1	24800	108300		5
9~Bijie1	9	0	2	48000	96000		4
9~Bijie10	9	0	2	48000	96000		4
9~Bijie11	9	0	2	48000	96000		4
9~Bijie12	9	0	2	48000	96000		4
9~Bijie13	9	0	2	48000	96000		4
9~Bijie14	9	0	2	48000	96000		4
9~Bijie15	9	0	2	48000	96000		4
9~Bijie16	9	0	2	48000	96000		4
9~Bijie17	9	0	2	48000	96000		4
9~Bijie18	9	0	2	48000	96000		4
9~Bijie19	9	0	2	48000	96000		4
9~Bijie2	9	0	2	48000	96000		4
9~Bijie20	9	0	2	48000	96000		4
9~Bijie21	9	0	2	48000	96000		4
9~Bijie22	9	0	2	48000	96000		4
9~Bijie23	9	0	2	48000	96000		4
9~Bijie24	9	0	2	48000	96000		4
9~Bijie25	9	0	2	48000	96000		4
9~Bijie26	9	0	2	48000	96000		4
9~Bijie3	9	0	2	48000	96000		4
Mongol_GRC10045003_Mongol268	9	0	2	48000	96000		4
Mongol_GRC10045004_Mongol269	9	0	2	48000	96000		4
Mongol_GRC10045005_Mongol272	9	0	2	48000	96000		4
Mongol_GRC10045006_Mongol273	9	0	2	48000	96000		4
Mongol_GRC10045008_Mongol277	9	0	2	48000	96000		4
Mongol_GRC10045009_Mongol281	9	0	2	48000	96000		4
Mongol_GRC10045010_Mongol282	9	0	2	48000	96000		4
Mongol_GRC10045011_Mongol284	9	0	2	48000	96000		4
Mongol_GRC10045012_Mongol285	9	0	2	48000	96000		4
Mongol_GRC10046890_Mongol519	9	0	2	48000	96000		4
10~10501809288926	9	0	2	48000	96000		4
10~11911809296061	9	0	2	48000	96000		4
10~12031809296839	9	0	2	48000	96000		4
10~12501809306197	9	0	2	48000	96000		4
10~13721809217907	9	0	2	48000	96000		4
10~17371809288951	9	0	2	48000	96000		4
10~18891809210920	9	0	2	48000	96000		4
10~22551809210977	9	0	2	48000	96000		4
10~22641808164944	9	0	2	48000	96000		4
10~22711809298037	9	0	2	48000	96000		4
10~23051809288846	9	0	2	48000	96000		4
10~29951809218380	9	0	2	48000	96000		4
10~30601809288887	9	0	2	48000	96000		4
10~31661809211106	9	0	2	48000	96000		4
10~32351809296156	9	0	2	48000	96000		4
10~34171809211056	9	0	2	48000	96000		4
10~39441809211045	9	0	2	48000	96000		4
10~43141809210924	9	0	2	48000	96000		4
10~44421809289007	9	0	2	48000	96000		4
10~46181809296161	9	0	2	48000	96000		4
38~26441810066177	9	0	2	48000	96000		4
38~27821809195803	9	0	2	48000	96000		4
38~28901809290406	9	0	2	48000	96000		4
38~29751809199839	9	0	2	48000	96000		4
38~31921809195847	9	0	2	48000	96000		4
38~49571809290306	9	0	2	48000	96000		4
38~50821810066264	9	0	2	48000	96000		4
38~59821809290376	9	0	2	48000	96000		4
38~60521809199875	9	0	2	48000	96000		4
38~60821809197137	9	0	2	48000	96000		4
38~66361809290390	9	0	2	48000	96000		4
38~75121809190078	9	0	2	48000	96000		4
38~88581809190248	9	0	2	48000	96000		4
5~MON-0006	9	0	2	48000	96000		4
5~MON-0023	9	0	2	48000	96000		4
5~MON-0045	9	0	2	47000	101000		4
5~MON-0078	9	0	2	48000	96000		4
5~MON-0089	9	0	2	47000	101000		4
5~MON-0165	9	0	2	47000	101000		4
5~MON-0209	9	0	2	48000	96000		4
5~MON-0263	9	0	2	48950	91160		4
5~MON-0281	9	0	2	47000	101000		4
5~MON-0292	9	0	2	48950	91160		4
5~MON-0299	9	0	2	48950	91160		4
5~MON-0309	9	0	2	48000	96000		4
5~MON-0312	9	0	2	48000	96000		4
5~MON-0328	9	0	2	48000	96000		4
5~MON-0344	9	0	2	47000	101000		4
5~MON-0348	9	0	2	47000	101000		4
5~MON-0352	9	0	2	47000	101000		4
5~MON-0423	9	0	2	48950	91160		4
5~MON-0425	9	0	2	48950	91160		4
5~MON-0441	9	0	2	48950	91160		4
5~MON-0453	9	0	2	48950	91160		4
5~MON-0465	9	0	2	47000	101000		4
5~MON-232	9	0	2	48950	91160		4
5~MON-558	9	0	2	48950	91160		4
5~MON-611	9	0	2	48950	91160		4
96~15851809198524	9	0	2	48000	96000		4
96~27381809290384	9	0	2	48000	96000		4
96~40641809196687	9	0	2	48000	96000		4
96~51161810065863	9	0	2	48000	96000		4
96~59721809197163	9	0	2	48000	96000		4
96~68111809196761	9	0	2	48000	96000		4
96~94741809190301	9	0	2	48000	96000		4
Mongola_HGDP01223	15	0	2	45000	111000		6
Mongola_HGDP01224	15	0	2	45000	111000		6
Mongola_HGDP01225	15	0	2	45000	111000		6
24~A005	15	1	1	24800	108300		5
24~A015	15	1	1	24800	108300		5
24~A016	15	1	1	24800	108300		5
24~A019	15	1	1	24800	108300		5
24~A114	15	1	1	24800	108300		5
24~A123	15	1	1	24800	108300		5
24~B14	15	1	1	24800	108300		5
24~B18	15	1	1	24800	108300		5
24~B26	15	1	1	24800	108300		5
24~B3	15	1	1	24800	108300		5
24~B32	15	1	1	24800	108300		5
24~B43	15	1	1	24800	108300		5
24~B48	15	1	1	24800	108300		5
24~B49	15	1	1	24800	108300		5
24~B81	15	1	1	24800	108300		5
24~B87	15	1	1	24800	108300		5
50~AMU-547	47	0	2	52850	141250		4
50~AMU-549	47	0	2	52850	141250		4
50~AMU-555	47	0	2	52850	141250		4
50~AMU-559	47	0	2	52850	141250		4
50~AMU-561	47	0	2	52850	141250		4
50~AMU-601	47	0	2	52850	141250		4
50~AMU-610	47	0	2	52850	141250		4
50~AMU-628	47	0	2	52850	141250		4
50~AMU-631	47	0	2	52850	141250		4
50~AMU-636	47	0	2	52850	141250		4
Naxi_HGDP01337	15	3	4	26000	100000		6
Naxi_HGDP01338	15	3	4	26000	100000		6
Naxi_HGDP01339	15	3	4	26000	100000		6
Naxi_HGDP01342	15	3	4	26000	100000		6
Naxi_HGDP01344	15	3	4	26000	100000		6
159~AMU-156	47	0	2	52470	136590		4
159~AMU-160	47	0	2	52470	136590		4
159~AMU-696	47	0	2	52470	136590		4
11~ADR00504	47	2	3	71000	95000		1
11~ADR00507	47	2	3	71000	95000		1
11~ADR00508	47	2	3	71000	95000		1
11~ADR00509	47	2	3	71000	95000		1
11~ADR00510	47	2	3	71000	95000		1
11~ADR00511	47	2	3	71000	95000		1
11~ADR00512	47	2	3	71000	95000		1
11~ADR00513	47	2	3	71000	95000		1
11~ADR00514	47	2	3	71000	95000		1
11~ADR00515	47	2	3	71000	95000		1
Nganasan_GRC11049702_Nganasan009	47	2	3	71900	102500		1
Nganasan_GRC11049703_Nganasan010	47	2	3	71900	102500		1
Nganasan_GRC11049705_Nganasan020	47	2	3	71900	102500		1
Nganasan_GRC11049706_Nganasan025	47	2	3	71900	102500		1
Nganasan_GRC11049708_Nganasan079	47	2	3	71900	102500		1
Nganasan_GRC11049709_Nganasan083	47	2	3	71900	102500		1
Nganasan_GRC11049710_Nganasan094	47	2	3	71900	102500		1
Nganasan_GRC11049711_Nganasan100	47	2	3	71900	102500		1
Nganasan_GRC11049712_Nganasan105	47	2	3	71900	102500		1
Nganasan_GRC11049713_Nganasan106	47	2	3	71900	102500		1
Nganasan_GRC11049714_Nganasan136	47	2	3	71900	102500		1
Nganasan_GRC11052320_Nganasan034	47	2	3	71900	102500		1
Nganasan_GRC11052321_Nganasan059	47	2	3	71900	102500		1
Nganasan_GRC11052322_Nganasan068	47	2	3	71900	102500		1
Nganasan_GRC11052323_Nganasan075	47	2	3	71900	102500		1
11~Nganassan1	47	2	3	71900	102500		1
11~Nganassan10	47	2	3	71900	102500		1
11~Nganassan12	47	2	3	71900	102500		1
11~Nganassan14	47	2	3	71900	102500		1
11~Nganassan15	47	2	3	71900	102500		1
11~Nganassan2	47	2	3	71900	102500		1
11~Nganassan3	47	2	3	71900	102500		1
11~Nganassan7	47	2	3	71900	102500		1
11~Nganassan8	47	2	3	71900	102500		1
Nganasan_nganassanVo32_1m	47	2	3	71900	102500		1
Nganasan_Nov_005	47	2	3	71900	102500		1
68~AMU-031	47	2	3	52850	141250		4
68~AMU-039	47	2	3	52850	141250		4
68~AMU-042	47	2	3	52850	141250		4
68~AMU-052	47	2	3	52850	141250		4
68~AMU-064	47	2	3	52850	141250		4
68~AMU-066	47	2	3	52850	141250		4
68~AMU-072	47	2	3	52850	141250		4
68~AMU-596	47	2	3	52850	141250		4
20~GRC10047439	47	0	0	46200	48010		4
20~GRC10047441	47	0	0	46200	48010		4
20~GRC11053241	47	0	0	46200	48010		4
20~NOG-127	47	0	0	44400	41500		4
20~NOG-130	47	0	0	44400	41500		4
20~NOG-133	47	0	0	44400	41500		4
20~NOG-15	47	0	0	46200	48010		4
20~NOG-17	47	0	0	46200	48010		4
20~NOG-18	47	0	0	46200	48010		4
20~NOG-19	47	0	0	46200	48010		4
20~NOG-21	47	0	0	46200	48010		4
20~NOG-217	47	0	0	44400	41500		4
20~NOG-220	47	0	0	44400	41500		4
20~NOG-224	47	0	0	44400	41500		4
20~NOG-263	47	0	0	44400	41500		4
20~NOG-357	47	0	0	44400	41500		4
20~NOG-42	47	0	0	46200	48010		4
Oroqen_HGDP01203	15	0	2	50430	126500		6
Oroqen_HGDP01204	15	0	2	50430	126500		6
Oroqen_HGDP01205	15	0	2	50430	126500		6
84~DBA01	15	3	4	30800	101900		5
84~DBA017	15	3	4	30800	101900		5
84~DBA018	15	3	4	30800	101900		5
84~DBA19	15	3	4	30800	101900		5
84~DBB001	15	3	4	30800	101900		5
84~DBB002	15	3	4	30800	101900		5
84~DBB006	15	3	4	30800	101900		5
84~DBB007	15	3	4	30800	101900		5
85~BM02	15	3	4	30900	101100		5
85~BM10	15	3	4	30900	101100		5
85~BM18	15	3	4	30900	101100		5
85~BM24	15	3	4	30900	101100		5
85~BM26	15	3	4	30900	101100		5
85~BM28	15	3	4	30900	101100		5
85~BM32	15	3	4	30900	101100		5
85~BM37	15	3	4	30900	101100		5
1~1A2BT200605115	15	0	2	35800	102500		5
1~1A2BT200605116	15	0	2	35800	102500		5
1~1A2BT200605117	15	0	2	35800	102500		5
1~1A2BT200605118	15	0	2	35800	102500		5
1~1A2BT200605119	15	0	2	35800	102500		5
1~1A2BT200605120	15	0	2	35800	102500		5
1~1A2BT200605121	15	0	2	35800	102500		5
1~1A2BT200605122	15	0	2	35800	102500		5
1~1A2BT200605123	15	0	2	35800	102500		5
1~1A2BT200605124	15	0	2	35800	102500		5
1~1A2BT200605125	15	0	2	35800	102500		5
1~1A2BT200605126	15	0	2	35800	102500		5
1~1A2BT200605127	15	0	2	35800	102500		5
1~1A2BT200605128	15	0	2	35800	102500		5
1~1A2BT200605129	15	0	2	35800	102500		5
1~1A2BT200605130	15	0	2	35800	102500		5
1~1A2BT200605131	15	0	2	35800	102500		5
1~1A2BT200605132	15	0	2	35800	102500		5
1~1A2BT200605133	15	0	2	35800	102500		5
1~1A2BT200605134	15	0	2	35800	102500		5
1~1A2BT200605135	15	0	2	35800	102500		5
1~1A2BT200605136	15	0	2	35800	102500		5
1~1A2BT200605137	15	0	2	35800	102500		5
1~1A2BT200605138	15	0	2	35800	102500		5
1~1A2BT200605139	15	0	2	35800	102500		5
1~1A2BT200605140	15	0	2	35800	102500		5
1~SL1	15	0	2	35800	102500		5
1~SL10	15	0	2	35800	102500		5
1~SL15	15	0	2	35800	102500		5
1~SL2	15	0	2	35800	102500		5
1~SL3	15	0	2	35800	102500		5
1~SL6	15	0	2	35800	102500		5
1~SL7	15	0	2	35800	102500		5
1~SL9	15	0	2	35800	102500		5
Selkup_GRC11049715_Selkup002	47	2	3	65530	82300		1
Selkup_GRC11049716_Selkup005	47	2	3	65530	82300		1
Selkup_GRC11049717_Selkup009	47	2	3	65530	82300		1
Selkup_GRC11049718_Selkup022	47	2	3	65530	82300		1
Selkup_GRC11049720_Selkup031	47	2	3	65530	82300		1
Selkup_GRC11049721_Selkup033	47	2	3	65530	82300		1
Selkup_GRC11049722_Selkup036	47	2	3	65530	82300		1
Selkup_GRC11049723_Selkup070	47	2	3	65530	82300		1
Selkup_GRC11049724_Selkup077	47	2	3	65530	82300		1
Selkup_GRC11049725_Selkup099	47	2	3	65530	82300		1
Selkup_GRC11049726_Selkup109	47	2	3	65530	82300		1
Selkup_GRC11049727_Selkup115	47	2	3	65530	82300		1
Selkup_GRC11049728_Selkup118	47	2	3	65530	82300		1
Selkup_GRC11049729_Selkup145	47	2	3	65530	82300		1
Selkup_GRC11049730_Selkup149	47	2	3	65530	82300		1
Selkup_GRC11056548_Selkup001	47	2	3	65530	82300		1
Selkup_GRC11056549_Selkup007	47	2	3	65530	82300		1
Selkup_GRC11056550_Selkup010	47	2	3	65530	82300		1
Selkup_GRC11056551_Selkup012	47	2	3	65530	82300		1
Selkup_GRC11056552_Selkup014	47	2	3	65530	82300		1
Selkup_GRC11056553_Selkup018	47	2	3	65530	82300		1
Selkup_GRC11056554_Selkup019	47	2	3	65530	82300		1
Selkup_GRC11056555_Selkup020	47	2	3	65530	82300		1
Selkup_GRC11056556_Selkup021	47	2	3	65530	82300		1
Selkup_GRC11056557_Selkup023	47	2	3	65530	82300		1
Selkup_GRC11056558_Selkup027	47	2	3	65530	82300		1
Selkup_GRC11056559_Selkup029	47	2	3	65530	82300		1
Selkup_GRC11056560_Selkup030	47	2	3	65530	82300		1
Selkup_GRC11056561_Selkup038	47	2	3	65530	82300		1
Selkup_GRC11056562_Selkup041	47	2	3	65530	82300		1
Selkup_GRC11056563_Selkup042	47	2	3	65530	82300		1
Selkup_GRC11056564_Selkup043	47	2	3	65530	82300		1
Selkup_GRC11056565_Selkup044	47	2	3	65530	82300		1
Selkup_GRC11056566_Selkup045	47	2	3	65530	82300		1
Selkup_GRC11056567_Selkup048	47	2	3	65530	82300		1
Selkup_GRC11056568_Selkup071	47	2	3	65530	82300		1
Selkup_GRC11056569_Selkup074	47	2	3	65530	82300		1
Selkup_GRC11056570_Selkup078	47	2	3	65530	82300		1
Selkup_GRC11056571_Selkup081	47	2	3	65530	82300		1
Selkup_GRC11056572_Selkup082	47	2	3	65530	82300		1
Selkup_GRC11056573_Selkup085	47	2	3	65530	82300		1
Selkup_GRC11056574_Selkup094	47	2	3	65530	82300		1
Selkup_GRC11056575_Selkup095	47	2	3	65530	82300		1
Selkup_GRC11056576_Selkup097	47	2	3	65530	82300		1
Selkup_GRC11056577_Selkup101	47	2	3	65530	82300		1
Selkup_GRC11056578_Selkup103	47	2	3	65530	82300		1
Selkup_GRC11056579_Selkup104	47	2	3	65530	82300		1
Selkup_GRC11056580_Selkup105	47	2	3	65530	82300		1
Selkup_GRC11056581_Selkup111	47	2	3	65530	82300		1
Selkup_GRC11056582_Selkup141	47	2	3	65530	82300		1
Selkup_GRC11056583_Selkup143	47	2	3	65530	82300		1
Selkup_GRC11056584_Selkup146	47	2	3	65530	82300		1
Selkup_GRC11056585_Selkup147	47	2	3	65530	82300		1
Selkup_GRC11056586_Selkup148	47	2	3	65530	82300		1
Selkup_GRC11056587_Selkup150	47	2	3	65530	82300		1
Selkup_GRC11056588_Selkup158	47	2	3	65530	82300		1
Selkup_GRC11056589_Selkup164	47	2	3	65530	82300		1
29~Selkup121	47	2	3	65530	82300		1
29~Selkup15a	47	2	3	65530	82300		1
29~selkup2	47	2	3	65530	82300		1
29~Selkup21	47	2	3	65530	82300		1
29~Selkup220	47	2	3	65530	82300		1
29~Selkup3a	47	2	3	65530	82300		1
29~Selkup4	47	2	3	65530	82300		1
29~Selkup4a	47	2	3	65530	82300		1
29~selkup5	47	2	3	65530	82300		1
29~selkup7	47	2	3	65530	82300		1
29~selkup8	47	2	3	65530	82300		1
29~Selkup82	47	2	3	65530	82300		1
29~Selkup83	47	2	3	65530	82300		1
29~Selkup87	47	2	3	65530	82300		1
29~selkup9	47	2	3	65530	82300		1
She_HGDP01327	15	1	5	27000	119000		6
She_HGDP01328	15	1	5	27000	119000		6
She_HGDP01329	15	1	5	27000	119000		6
12~LG384	50	3	4	27200	88150		5
12~LG386	50	3	4	27200	88150		5
12~LG387	50	3	4	27200	88150		5
12~LG389	50	3	4	27200	88150		5
12~LG390	50	3	4	27200	88150		5
12~LG391	50	3	4	27200	88150		5
12~LG392	50	3	4	27200	88150		5
12~LG393	50	3	4	27200	88150		5
12~LG395	50	3	4	27200	88150		5
12~LG396	50	3	4	27200	88150		5
12~LG592	50	3	4	27200	88150		5
12~LG599	50	3	4	27200	88150		5
12~LG613	50	3	4	27200	88150		5
12~LG615	50	3	4	27200	88150		5
12~LG616	50	3	4	27200	88150		5
12~LG617	50	3	4	27200	88150		5
12~LG618	50	3	4	27200	88150		5
12~LG619	50	3	4	27200	88150		5
12~LG621	50	3	4	27200	88150		5
12~LG622	50	3	4	27200	88150		5
163~WB02	50	3	4	27200	88150		5
163~WB03	50	3	4	27200	88150		5
163~WB04	50	3	4	27200	88150		5
163~WB05	50	3	4	27200	88150		5
Sherpa_Sherpa04	50	3	4	27200	88150		5
Sherpa_Sherpa08	50	3	4	27200	88150		5
Sherpa_Sherpa09	50	3	4	27200	88150		5
Sherpa_Sherpa13	50	3	4	27200	88150		5
Sherpa_T_Sherpa-1	50	3	4	27200	88150		5
Sherpa_T_Sherpa-2	50	3	4	27200	88150		5
115~KHS-001	47	0	0	53300	90000		4
115~KHS-012	47	0	0	53300	90000		4
115~KHS-034	47	0	0	53300	90000		4
115~KHS-035	47	0	0	53300	90000		4
115~KHS-049	47	0	0	53300	90000		4
89~Shor-202	47	0	0	52750	88000		4
89~Shor-204	47	0	0	52750	88000		4
89~Shor-209	47	0	0	52750	88000		4
89~Shor-262	47	0	0	52750	88000		4
89~Shor-263	47	0	0	52750	88000		4
89~Shor-292	47	0	0	52750	88000		4
89~Shor-293	47	0	0	52750	88000		4
Shor_shor122	47	0	0	53300	90000		4
Shor_shor123	47	0	0	53300	90000		4
Shor_shor125	47	0	0	53300	90000		4
264~steppe2	47	0	0	46150	47590		7
264~steppe3	47	0	0	46150	47590		7
41~TTR-086	47	0	0	55230	52580		4
41~TTR-094	47	0	0	55230	52580		4
41~TTR-097	47	0	0	55230	52580		4
41~TTR-201	47	0	0	55230	52580		4
41~TTR-217	47	0	0	55230	52580		4
41~TTR-244	47	0	0	55230	52580		4
41~TTR-245	47	0	0	55230	52580		4
41~TTR-249	47	0	0	55230	52580		4
41~TTR-250	47	0	0	55230	52580		4
41~TTR-330	47	0	0	55230	52580		4
41~TTR-493	47	0	0	55230	52580		4
41~TTR-501	47	0	0	55230	52580		4
41~TTR-514	47	0	0	55230	52580		4
116~Lipka1	47	0	0	46150	47590		7
116~Lipka2	47	0	0	46150	47590		7
116~Lipka3	47	0	0	46150	47590		7
116~Lipka4	47	0	0	46150	47590		7
116~Lipka5	47	0	0	46150	47590		7
116~Lipka6	47	0	0	46150	47590		7
52~TTR-241	47	0	0	55000	48500		4
52~TTR-271	47	0	0	55000	48500		4
52~TTR-272	47	0	0	55000	48500		4
52~TTR-356	47	0	0	55000	48500		4
52~TTR-359	47	0	0	55000	48500		4
52~TTR-362	47	0	0	55000	48500		4
52~TTR-436	47	0	0	55000	48500		4
52~TTR-460	47	0	0	55000	48500		4
52~TTR-462	47	0	0	55000	48500		4
52~TTR-464	47	0	0	55000	48500		4
15~STA-003	47	0	0	57150	65770		4
15~STA-004	47	0	0	57150	65770		4
15~STA-006	47	0	0	57150	65770		4
15~STA-112	47	0	0	56890	66520		4
15~STA-116	47	0	0	56890	66520		4
15~STA-120	47	0	0	56890	66520		4
15~STA-122	47	0	0	56890	66520		4
15~STA-126	47	0	0	56890	66520		4
15~STA-128	47	0	0	56890	66520		4
15~STA-205	47	0	0	58100	68720		4
15~STA-211	47	0	0	58100	68720		4
15~STA-212	47	0	0	58100	68720		4
15~STA-237	47	0	0	58100	68720		4
15~STA-265	47	0	0	57930	69010		4
15~STA-297	47	0	0	58100	68720		4
15~STA-300	47	0	0	57930	69010		4
15~STA-304	47	0	0	57930	69010		4
15~STA-306	47	0	0	57930	69010		4
15~STA-309	47	0	0	57930	69010		4
117~STA-357	47	0	0	58100	68720		4
117~STA-362	47	0	0	58100	68720		4
117~STA-366	47	0	0	58100	68720		4
117~STA-434	47	0	0	58100	68720		4
117~STA-435	47	0	0	58100	68720		4
Teleut_GRC11052325_Teleut02	47	0	0	55370	86070		8
Teleut_GRC11052328_Teleut05	47	0	0	55370	86070		8
Teleut_GRC11052332_Teleut12	47	0	0	55370	86070		8
Teleut_GRC11052333_Teleut13	47	0	0	55370	86070		8
Teleut_GRC11052334_Teleut14	47	0	0	55370	86070		8
Teleut_GRC11052335_Teleut15	47	0	0	55370	86070		8
Teleut_GRC11052336_Teleut16	47	0	0	55370	86070		8
Teleut_GRC11056591_Teleut25	47	0	0	55370	86070		8
Teleut_GRC11056592_Teleut54	47	0	0	55370	86070		8
42~T141	15	3	4	31100	97200		5
42~T144	15	3	4	31100	97200		5
42~T173	15	3	4	31100	97200		5
42~T194	15	3	4	31100	97200		5
42~T196	15	3	4	31100	97200		5
42~T247	15	3	4	31100	97200		5
42~T273	15	3	4	31100	97200		5
42~T274	15	3	4	31100	97200		5
42~T282	15	3	4	31100	97200		5
42~T283	15	3	4	31100	97200		5
42~T363	15	3	4	31100	97200		5
42~T74	15	3	4	31100	97200		5
13~QH1	15	3	4	37300	100200		5
13~QH10	15	3	4	37300	100200		5
13~QH11	15	3	4	37300	100200		5
13~QH12	15	3	4	37300	100200		5
13~QH14	15	3	4	37300	100200		5
13~QH15	15	3	4	37300	100200		5
13~QH16	15	3	4	37300	100200		5
13~QH17	15	3	4	37300	100200		5
13~QH18	15	3	4	37300	100200		5
13~QH19	15	3	4	37300	100200		5
13~QH2	15	3	4	37300	100200		5
13~QH20	15	3	4	37300	100200		5
13~QH3	15	3	4	37300	100200		5
13~QH4	15	3	4	37300	100200		5
13~QH5	15	3	4	37300	100200		5
13~QH6	15	3	4	37300	100200		5
13~QH7	15	3	4	37300	100200		5
13~QH8	15	3	4	37300	100200		5
13~QH9	15	3	4	37300	100200		5
118~GN01	15	3	4	35000	102900		5
118~GN03	15	3	4	35000	102900		5
118~GN10	15	3	4	35000	102900		5
118~GN17	15	3	4	35000	102900		5
118~GN19	15	3	4	35000	102900		5
Tibetan_GRC11051405_Tibetan47	15	3	4	35000	102900		5
Tibetan_GRC11051406_Tibetan56	15	3	4	35000	102900		5
Tibetan_GRC11051407_Tibetan64	15	3	4	35000	102900		5
Tibetan_GRC11051408_Tibetan65	15	3	4	35000	102900		5
Tibetan_GRC11051409_Tibetan72	15	3	4	35000	102900		5
Tibetan_GRC11051410_Tibetan77	15	3	4	35000	102900		5
Tibetan_GRC11051411_Tibetan051	15	3	4	35000	102900		5
Tibetan_GRC11051412_Tibetan065	15	3	4	35000	102900		5
Tibetan_GRC11051413_Tibetan087	15	3	4	35000	102900		5
Tibetan_GRC11051414_Tibetan094	15	3	4	35000	102900		5
Tibetan_GRC11051415_Tibetan095	15	3	4	35000	102900		5
Tibetan_GRC11051416_Tibetan109	15	3	4	35000	102900		5
Tibetan_GRC11051417_Tibetan111	15	3	4	35000	102900		5
Tibetan_GRC11051418_Tibetan117	15	3	4	35000	102900		5
Tibetan_GRC11051419_Tibetan126	15	3	4	35000	102900		5
Tibetan_GRC11051420_Tibetan132	15	3	4	35000	102900		5
Tibetan_GRC11051421_Tibetan133	15	3	4	35000	102900		5
Tibetan_GRC11051422_Tibetan139	15	3	4	35000	102900		5
59~T125	15	3	4	30000	91100		5
59~T165	15	3	4	30000	91100		5
59~T170	15	3	4	30000	91100		5
59~T18	15	3	4	30000	91100		5
59~T181	15	3	4	30000	91100		5
59~T183	15	3	4	30000	91100		5
59~T185	15	3	4	30000	91100		5
59~T21	15	3	4	30000	91100		5
59~T76	15	3	4	30000	91100		5
69~T121	15	3	4	31500	92100		5
69~T187	15	3	4	31500	92100		5
69~T238	15	3	4	31500	92100		5
69~T278	15	3	4	31500	92100		5
69~T312	15	3	4	31500	92100		5
69~T320	15	3	4	31500	92100		5
69~T67	15	3	4	31500	92100		5
69~T91	15	3	4	31500	92100		5
60~T126	15	3	4	29200	91800		5
60~T127	15	3	4	29200	91800		5
60~T188	15	3	4	29200	91800		5
60~T190	15	3	4	29200	91800		5
60~T199	15	3	4	29200	91800		5
60~T200	15	3	4	29200	91800		5
60~T242	15	3	4	29200	91800		5
60~T248	15	3	4	29200	91800		5
60~T289	15	3	4	29200	91800		5
53~T189	15	3	4	29300	88900		5
53~T192	15	3	4	29300	88900		5
53~T215	15	3	4	29300	88900		5
53~T22	15	3	4	29300	88900		5
53~T291	15	3	4	29300	88900		5
53~T297	15	3	4	29300	88900		5
53~T41	15	3	4	29300	88900		5
53~T77	15	3	4	29300	88900		5
53~T78	15	3	4	29300	88900		5
53~T80	15	3	4	29300	88900		5
61~XL05	15	3	4	31000	100300		5
61~XL120	15	3	4	31000	100300		5
61~XL22	15	3	4	31000	100300		5
61~XL37	15	3	4	31000	100300		5
61~XL47	15	3	4	31000	100300		5
61~XL60	15	3	4	31000	100300		5
61~XL61	15	3	4	31000	100300		5
61~XL76	15	3	4	31000	100300		5
61~XL92	15	3	4	31000	100300		5
165~XHTB20	15	3	4	35800	102500		5
165~XHTB5	15	3	4	35800	102500		5
165~XHTB7	15	3	4	35800	102500		5
62~YJ01	15	3	4	30000	101000		5
62~YJ104	15	3	4	30000	101000		5
62~YJ111	15	3	4	30000	101000		5
62~YJ12	15	3	4	30000	101000		5
62~YJ14	15	3	4	30000	101000		5
62~YJ140	15	3	4	30000	101000		5
62~YJ25	15	3	4	30000	101000		5
62~YJ37	15	3	4	30000	101000		5
62~YJ39	15	3	4	30000	101000		5
139~Tibetan870	15	3	4	27800	99700		5
139~Tibetan871	15	3	4	27800	99700		5
139~Tibetan872	15	3	4	27800	99700		5
139~Tibetan937	15	3	4	27800	99700		5
Todzin_TUV-121	47	2	3	51000	94950		4
Todzin_TUV-195	47	2	3	51000	94950		4
Todzin_TUV-199	47	2	3	51000	94950		4
Tu_HGDP01347	15	3	4	36000	101000		6
Tu_HGDP01348	15	3	4	36000	101000		6
Tu_HGDP01349	15	3	4	36000	101000		6
Tu_HGDP01350	15	3	4	36000	101000		6
Tu_HGDP01355	15	3	4	36000	101000		6
54~Tuba1	47	0	0	51130	87000		1
54~Tuba10	47	0	0	51130	87000		1
54~Tuba11	47	0	0	51130	87000		1
54~Tuba12	47	0	0	51130	87000		1
54~Tuba13	47	0	0	51130	87000		1
54~Tuba15	47	0	0	51130	87000		1
54~Tuba16	47	0	0	51130	87000		1
54~Tuba2	47	0	0	51130	87000		1
54~Tuba6	47	0	0	51130	87000		1
54~Tuba9	47	0	0	51130	87000		1
Tujia_HGDP01095	15	1	1	29000	109000		6
Tujia_HGDP01096	15	1	1	29000	109000		6
Tujia_HGDP01097	15	1	1	29000	109000		6
Turkmen_GRC10045025_Turkmen122	22	0	0	42460	59610		1
Turkmen_GRC10045026_Turkmen125	22	0	0	42460	59610		1
Turkmen_GRC10045027_Turkmen126	22	0	0	42460	59610		1
Turkmen_GRC10045028_Turkmen127	22	0	0	42460	59610		1
Turkmen_GRC10045029_Turkmen128	22	0	0	42460	59610		1
Turkmen_GRC10045030_Turkmen129	22	0	0	42460	59610		1
Turkmen_GRC10045031_Turkmen130	22	0	0	42460	59610		1
Turkmen_GRC10045051_Turkmen339	22	0	0	42460	59610		1
Turkmen_GRC10046918_Turkmen124	22	0	0	42460	59610		1
Turkmen_GRC10046921_Turkmen320	22	0	0	42460	59610		1
Turkmen_GRC10046923_Turkmen325	22	0	0	42460	59610		1
Turkmen_GRC10046925_Turkmen340	22	0	0	42460	59610		1
Turkmen_GRC10046927_Turkmen352	22	0	0	42460	59610		1
21~TUR001	22	0	0	42460	59610		1
21~TUR007	22	0	0	42460	59610		1
21~TUR012	22	0	0	42460	59610		1
21~TUR016	22	0	0	42460	59610		1
21~TUR018	22	0	0	42460	59610		1
21~TUR025	22	0	0	42460	59610		1
21~TUR027	22	0	0	42460	59610		1
21~TUR028	22	0	0	42460	59610		1
21~TUR029	22	0	0	42460	59610		1
21~TUR032	22	0	0	42460	59610		1
21~TUR033	22	0	0	42460	59610		1
21~TUR035	22	0	0	42460	59610		1
21~TUR036	22	0	0	42460	59610		1
21~TUR040	22	0	0	42460	59610		1
21~TUR046	22	0	0	42460	59610		1
21~TUR050	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB102_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB105_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB150_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB180_turkmen	22	0	0	42460	59610		1
Tuvinian_838_R02C02	47	0	0	51160	94470		4
206~R01C01	47	0	0	51160	94470		4
206~R02C01	47	0	0	51160	94470		4
206~R02C02	47	0	0	51160	94470		4
207~R01C01	47	0	0	51160	94470		4
207~R02C01	47	0	0	51160	94470		4
207~R02C02	47	0	0	51160	94470		4
208~R01C01	47	0	0	51160	94470		4
208~R01C02	47	0	0	51160	94470		4
208~R02C01	47	0	0	51160	94470		4
55~Ul1	47	0	2	52370	140450		1
55~Ul10	47	0	2	52370	140450		1
55~Ul16	47	0	2	52370	140450		1
55~Ul19	47	0	2	52370	140450		1
55~Ul24	47	0	2	52370	140450		1
55~Ul25	47	0	2	52370	140450		1
55~Ul31	47	0	2	52430	140420		1
55~Ul33	47	0	2	52430	140420		1
55~Ul5	47	0	2	52370	140450		1
55~Ul6	47	0	2	52370	140450		1
Uygur_HGDP01297	15	0	0	44000	81000		6
Uygur_HGDP01298	15	0	0	44000	81000		6
Uygur_HGDP01299	15	0	0	44000	81000		6
Uygur_HGDP01300	15	0	0	44000	81000		6
Uygur_HGDP01301	15	0	0	44000	81000		6
166~R01C01	22	0	0	41300	69270		4
166~R01C02	22	0	0	41300	69270		4
166~R02C01	22	0	0	41300	69270		4
166~R02C02	22	0	0	41300	69270		4
167~R01C01	22	0	0	41300	69270		4
167~R01C02	22	0	0	41300	69270		4
167~R02C01	22	0	0	41300	69270		4
167~R02C02	22	0	0	41300	69270		4
Uzbek_507_R01C01	22	0	0	41300	69270		4
Uzbek_507_R01C02	22	0	0	41300	69270		4
43~GRC10041331	22	0	0	41300	69270		4
43~GRC10041332	22	0	0	41300	69270		4
43~GRC10041333	22	0	0	41300	69270		4
43~GRC10041335	22	0	0	41300	69270		4
43~UZB-229	22	0	0	41300	69270		4
43~UZB-232	22	0	0	41300	69270		4
43~UZB-234	22	0	0	41300	69270		4
43~UZB-235	22	0	0	41300	69270		4
43~UZB-236	22	0	0	41300	69270		4
43~UZB-237	22	0	0	41300	69270		4
43~UZB-238	22	0	0	41300	69270		4
43~UZB-244	22	0	0	41300	69270		4
43~UZB-246	22	0	0	41300	69270		4
Xibo_HGDP01244	15	0	2	43500	81500		6
Xibo_HGDP01245	15	0	2	43500	81500		6
Xibo_HGDP01246	15	0	2	43500	81500		6
265~A	47	2	3	62980	129500		6
265~B	47	2	3	62980	129500		6
266~A	47	2	3	62980	129500		6
266~B	47	2	3	62980	129500		6
Yakut_Sakha_456_A	47	2	3	62980	129500		6
267~A	47	2	3	62980	129500		6
267~B	47	2	3	62980	129500		6
268~A	47	2	3	62980	129500		6
268~B	47	2	3	62980	129500		6
Yakut_Sakha_878_B	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052382_Yakut030	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052383_Yakut031	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052384_Yakut035	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052385_Yakut036	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052386_Yakut037	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052387_Yakut041	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052388_Yakut049	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052389_Yakut060	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052390_Yakut062	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052391_Yakut089	47	2	3	62980	129500		6
Yakut_Sakha_HGDP00950	47	2	3	62980	129500		6
Yakut_Sakha_HGDP00958	47	2	3	62980	129500		6
Yi_HGDP01179	15	3	4	28000	103000		6
Yi_HGDP01180	15	3	4	28000	103000		6
Yi_HGDP01181	15	3	4	28000	103000		6
22~EYG04	15	0	2	38900	99600		5
22~EYG06	15	0	2	38900	99600		5
22~EYG13	15	0	2	38900	99600		5
22~EYG18	15	0	2	38900	99600		5
22~EYG24	15	0	2	38900	99600		5
22~EYG25	15	0	2	38900	99600		5
22~EYG28	15	0	2	38900	99600		5
22~EYG31	15	0	2	38900	99600		5
22~EYG40	15	0	2	38900	99600		5
22~EYG42	15	0	2	38900	99600		5
22~EYG44	15	0	2	38900	99600		5
22~EYG45	15	0	2	38900	99600		5
22~EYG46	15	0	2	38900	99600		5
22~EYG48	15	0	2	38900	99600		5
22~EYG8	15	0	2	38900	99600		5
22~XYG19	15	0	2	38900	99600		5
140~Nel13	47	2	3	65480	151000		1
140~Nel15	47	2	3	65480	151000		1
140~Nel16	47	2	3	65480	151000		1
140~Nel17	47	2	3	65480	151000		1
140~Nel19	47	2	3	65480	151000		1
Yukagir_GRC11054463_Yukagir01	47	2	3	65480	151000		1
Yukagir_GRC11054464_Yukagir02	47	2	3	65480	151000		1
Yukagir_GRC11054465_Yukagir03	47	2	3	65480	151000		1
Yukagir_GRC11054466_Yukagir04	47	2	3	65480	151000		1
Yukagir_GRC11054467_Yukagir05	47	2	3	65480	151000		1
Yukagir_GRC11054468_Yukagir06	47	2	3	65480	151000		1
Yukagir_GRC11054469_Yukagir08	47	2	3	65480	151000		1
Yukagir_GRC11054470_Yukagir09	47	2	3	65480	151000		1
Yukagir_GRC11054471_Yukagir10	47	2	3	65480	151000		1
168~Ckrd13	47	2	3	70600	147900		1
168~Ckrd18	47	2	3	70600	147900		1
168~Ckrd8	47	2	3	70600	147900		1
168~Ckrd9	47	2	3	70600	147900		1
63~004	47	2	3	65480	151000		1
63~009	47	2	3	65480	151000		1
63~011	47	2	3	65480	151000		1
63~019	47	2	3	68700	158700		1
63~020	47	2	3	68700	158700		1
63~021	47	2	3	68700	158700		1
63~022	47	2	3	68700	158700		1
63~023	47	2	3	68700	158700		1
63~024	47	2	3	68700	158700		1
63~025	47	2	3	68700	158700		1`;

const ANC_TSV = `Altai_Early_Medieval_Kytmanovo_(n=1)	0	0	0	0		51500	85500	9	3	0		x
Altai_Early_Medieval_Zhana-Aul_(n=1)	0	0	0	0		51527	85575	9	3			x
Altai_Eneolithic_Bol'shoy_Mys_Itkul_(n=5)	1	1	0	1	5	51573	85534	9	0	1		x
Altai_Eneolithic_Razdum'ye_(n=1)	1	1	0	1		51575	85473	9	0	1		x
Altai_Eneolithic_Tuzovskie_Bugry_(n=16)	1	1	0	1	16	51534	85427	9	0	1		x
Altai_LN_Kuznetsk-Altai_Solontsy_(n=2)	1	1	0	1	2	51473	85425	9	0	1		x
Altai_LN_Kuznetsk-Altai_Ust-Isha_(n=4)	1	1	0	1	4	51427	85466	9	0	1		x
Amur_IA_Oktyabr'skoe_(n=1)	2	2	51	2		51500	128000	9	1	2		x
China_Fujian_LN_Tanshishan_(n=1)	3	3	15	1		26100	118300	10	0	1		x
China_Gansu_HP_Sui_Dynasty_Foyemiaowan_(n=1)	4	4	15	3		36100	103800	5	2	3		x
China_Gansu_HP_Tang_Dynasty_Foyemiaowan_(n=1)	5	5	15	0		36127	103875	5	3	0		x
China_Gansu_HP_Wei_Dynasty_Foyemiaowan_(n=2)	4	4	15	3	2	36173	103834	5	2	3		x
China_Gansu_IA_Western_Han_Dynasty_Heishuiguo_(n=2)	2	6	15	2	2	36175	103773	5	1	2		x
China_Gansu_LN_Majiayao_Shannashuzha_(n=2)	6	7	15	1	2	36134	103727	5	0	1		x
China_Guangxi_HP_Jin-Southern_Dynasties_Layi_(n=2)	4	8	15	3	2	23800	108800	10	2	3		x
China_Guangxi_HP_Jin-Southern_Dynasties_Qinchang_(n=2)	4	8	15	3	2	23827	108875	10	2	3		x
China_Guangxi_HP_Southern_Tang_Dynasty_Banda_(n=2)	5	9	15	0	2	23873	108834	10	3	0		x
China_Guangxi_HP_Southern_Tang_Dynasty_Lada_(n=2)	5	9	15	0	2	23875	108773	10	3	0		x
China_Guangxi_HP_Southern-Tang_Dynasty_Yiyang_(n=1)	5	9	15	0		23834	108727	10	3	0		x
China_Guangxi_LBA_Hanging_Coffin_Hua_Cun_(n=1)	3	3	15	1		23773	108725	10	0	1		x
China_Guizhou_HP_Song_Dynasty_Songshan_(n=3)	5	9	15	0	3	26800	106900	5	3	0		x
China_Hebei_LN_Xiaoheyan_Jiangjialiang_(n=15)	6	10	15	1	15	38000	114500	5	0	1		x
China_Henan_HP_Tang_Dynasty_Lusixi_(n=3)	5	5	15	0	3	34000	113600	5	3	0		x
China_Henan_IA_Warring_States_Haojiatai_(n=1)	2	2	15	2		34027	113675	5	1	2		x
China_Henan_IA_Warring_States-Early_Imperial_Luoheguxiang_(n=2)	2	2	15	2	2	34073	113634	5	1	2		x
China_Henan_LBA_Shang_Dynasty_Jiaozuoniecun_(n=2)	6	10	15	1	2	34075	113573	5	0	1		x
China_Henan_LN_Longshan_Baligang_(n=5)	6	10	15	1	5	34034	113527	5	0	1		x
China_Henan_LN_Longshan_Haojiatai_(n=2)	6	10	15	1	2	33973	113525	5	0	1		x
China_Henan_LN_Longshan_Pingliangtai_(n=4)	6	10	15	1	4	33927	113566	5	0	1		x
China_Henan_LN_Longshan_Yuzhuang_(n=3)	6	10	15	1	3	33925	113627	5	0	1		x
China_Henan_LN_Qujialing_Baligang_(n=2)	6	10	15	1	2	33966	113673	5	0	1		x
China_Henan_LN_Shijiahe_Baligang_(n=4)	6	10	15	1	4	34081	113696	5	0	1		x
China_Henan_LN_Yangchao_Baligang_(n=24)	6	10	15	1	24	34125	113611	5	0	1		x
China_Inner_Mongolia_BA_Longtoushan_(n=2)	6	11	15	1	2	43500	114000	5	0	1		x
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Inner_Mongolia_Profile)_(n=3)	5	5	15	0	3	43527	114075	5	3	0		x
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(North_China_Profile)_(n=12)	5	5	15	0	12	43573	114034	5	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_2
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Upper_Yellow_River_Profile)_(n=14)	5	5	15	0	14	43575	113973	5	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_3
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Yellow_Sea_Profile)_(n=1)	5	5	15	0		43534	113927	5	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_4
China_Inner_Mongolia_HP_Wei_Dynasty_Qilangshan_(n=1)	4	4	15	3		43473	113925	5	2	3		x
China_Jiangsu_HP_Song_Dynasty_(n=1)	5	9	15	0		32900	119500	5	3	0		x
China_Jiangsu_HP_Western_Jin_Dynasty_Jianyaomiao_(n=1)	5	5	15	0		32927	119575	5	3	0		x
China_Liaoning_LBA_Upper_Xiajiadian_Majiazishan_(n=1)	6	11	15	1		41300	122600	5	0	1		x
China_Qinghai_Early_Medieval_Tubo_Dulan_(n=7)	7	12	15	0	7	35700	96400	5	3	0		x
China_Qinghai_IA_Eastern_Han_Dynasty_Dacaozi_(n=3)	2	6	15	2	3	35727	96475	5	1	2		x
China_Qinghai_LN_Qijia_Jinchankou_(n=1)	6	7	15	1		35773	96434	5	0	1		x
China_Shaanxi_HP_Northern_Zhou_Dynasty_Xi'an_(n=1)	2	2	15	2		34300	108900	5	1	2		x
China_Shaanxi_HP_Northern_Zhou_Dynasty_Xianyang_(n=2)	2	2	15	2	2	34327	108975	5	1	2		x
China_Shaanxi_HP_Song-Yuan_Dynasty_Yangjiacheng_(n=2)	5	5	15	0	2	34373	108934	5	3	0		x
China_Shaanxi_LBA_Shang_Dynasty_Shimao_Dongmen_(n=1)	6	10	15	1		34375	108873	5	0	1		x
China_Shaanxi_LN_Longshan_Xinhua_(n=1)	6	10	15	1		34334	108827	5	0	1		x
China_Shandong_EBA_Yueshi_Chengziya_(n=1)	6	10	15	1		36300	118100	10	0	1		x
China_Shandong_HP_Northern_Qi-Sui_Dynasty_Xisanjia_(n=1)	4	4	15	3		36327	118175	10	2	3		x
China_Shandong_HP_Song_Dynasty_Dongguandongnan_(n=1)	5	9	15	0		36373	118134	10	3	0		x
China_Shandong_HP_Wei-Jin_Dynasty_Xisanjia_(n=1)	5	5	15	0		36375	118073	10	3	0		x
China_Shandong_HP_Western_Jin_Dynasty_Xiyanchi_(n=2)	5	5	15	0	2	36334	118027	10	3	0		x
China_Shandong_HP_Yuan_Dynasty_Dongguandongnan_(n=2)	5	5	15	0	2	36273	118025	10	3	0		x
China_Shandong_IA_Han_Dynasty_Dinggong_(n=1)	2	2	15	2		36227	118066	10	1	2		x
China_Shandong_IA_Han_Dynasty_Dongxiaogong_(n=2)	2	2	15	2	2	36225	118127	10	1	2		x
China_Shandong_IA_Han_Dynasty_Fengshan_(n=1)	2	2	15	2		36266	118173	10	1	2		x
China_Shandong_IA_Han_Dynasty_Liujiazhuang_(n=1)	2	2	15	2		36381	118196	10	1	2		x
China_Shandong_IA_Han_Dynasty_Xisanjia_(n=1)	2	2	15	2		36425	118111	10	1	2		x
China_Shandong_IA_Warring_States_Xisanjia_(n=1)	2	2	15	2		36396	118019	10	1	2		x
China_Shandong_IA_Warring_States-Eastern_Han_Dynasty_Yixi_(n=4)	2	2	15	2	4	36311	117975	10	1	2		x
China_Shandong_IA_Western_Han_Dynasty_Xujiaying_(n=3)	2	2	15	2	3	36219	118004	10	1	2		x
China_Shandong_LBA_Erligang_Chengziya_(n=2)	6	10	15	1	2	36175	118089	10	0	1		x
China_Shandong_LBA_Shang_Dynasty_Xichen_(n=2)	6	10	15	1	2	36204	118181	10	0	1		x
China_Shanxi_LN_Longshan_Taosi_(n=2)	6	10	15	1	2	37600	112300	5	0	1		x
China_Yunnan_HP_Yuan_Dynasty_Dou-Sha-Guan_(n=2)	5	5	15	0	2	25000	101500	5	3	0		x
Gorno-Altai_IA_Sary-Bel_(n=1)	8	13	0	2		50800	86900	9	1	2		x
Gorno-Altai_IA_Verh-Uimon_(n=2)	8	13	0	2	2	50827	86975	9	1	2		x
Irkutsk_BA_Anosovo_(n=1)	1	14	41	1		54200	105000	9	0	1		x
Irkutsk_BA_Podostrozhnoe_(n=1)	1	14	41	1		54227	105075	9	0	1		x
Irkutsk_BA_Shishkino_(n=1)	1	14	41	1		54273	105034	9	0	1		x
Irkutsk_BA_Silinskij_(n=1)	1	14	41	1		54275	104973	9	0	1		x
Irkutsk_BA_Ust-Dolgoe_(n=1)	1	14	41	1		54234	104927	9	0	1		x
Irkutsk_BA_Zvjozdochka_(n=1)	1	14	41	1		54173	104925	9	0	1		x
Irkutsk_EBA_Glazkovo_Glazkovo_(n=1)	1	14	41	1		54127	104966	9	0	1		x
Irkutsk_EBA_Glazkovo_Khuzhir_(n=1)	1	14	41	1		54125	105027	9	0	1		x
Irkutsk_EBA_Glazkovo_Kurma_(n=3)	1	14	41	1	3	54166	105073	9	0	1		x
Irkutsk_EBA_Glazkovo_Obkhoy_(n=2)	1	14	41	1	2	54281	105096	9	0	1		x
Irkutsk_EBA_Glazkovo_Shumilikha_(n=8)	1	14	41	1	8	54325	105011	9	0	1		x
Irkutsk_EBA_Glazkovo_Sosnovyi_Mys_(n=1)	1	14	41	1		54296	104919	9	0	1		x
Irkutsk_EBA_Glazkovo_Sukhaja_Pad'_Buret'_(n=1)	1	14	41	1		54211	104875	9	0	1		x
Irkutsk_EBA_Glazkovo_Ulyarba_(n=2)	1	14	41	1	2	54119	104904	9	0	1		x
Irkutsk_EBA_Glazkovo_Ust-Ida_(n=4)	1	14	41	1	4	54075	104989	9	0	1		x
Irkutsk_Late_Medieval_Ust-Belaya_(n=1)	0	0	41	0		54104	105081	9	3	0		x
Irkutsk_LN_Isakovo_Shumilikha_(n=1)	1	14	41	1		54189	105125	9	0	1		x
Irkutsk_LN_Isakovo_Ust-Ida_(n=20)	1	14	41	1	20	54347	105085	9	0	1		x
Irkutsk_LN_Isakovo-Serovo_Shumilikha_(n=2)	1	14	41	1	2	54364	104956	9	0	1		x
Irkutsk_LN_Isakovo-Serovo_Sosnovyi_Mys_(n=2)	1	14	41	1	2	54285	104853	9	0	1		x
Irkutsk_LN_Isakovo-Serovo_Ust-Ida_(n=4)	1	14	41	1	4	54156	104836	9	0	1		x
Irkutsk_LN_Serovo_Bratskii_Kamen_(n=2)	1	14	41	1	2	54053	104915	9	0	1		x
Irkutsk_LN_Serovo_Serovo_(n=2)	1	14	41	1	2	54036	105044	9	0	1		x
Irkutsk_LNBA_Glazkovo_(n=2)	1	14	41	1	2	54115	105147	9	0	1		x
Japan_IA_Early_Okhotsk_Hamanaka_(n=1)	9	15	49	2		36200	138200	11	1	2		x
Japan_IA_Late_Okhotsk_Hamanaka_(n=1)	9	15	49	2		36227	138275	11	1	2		x
Kazakhstan_Early_Medieval_Karluk_Butakty_(n=1)	10	16	23	0		48200	68500	9	3	0		x
Kazakhstan_Early_Medieval_Kimak_Grigorjevka_(n=1)	10	16	23	0		48227	68575	9	3			x
Kazakhstan_Early_Medieval_Nomad_Almaly_(n=1)	10	16	23	0		48273	68534	9	3	0		x
Kazakhstan_Early_Medieval_Nomad_Issyk_(n=1)	10	16	23	0		48275	68473	9	3	0		x
Kazakhstan_Early_Medieval_Nomad_Spartak_(n=1)	10	16	23	0		48234	68427	9	3			x
Kazakhstan_Early_Medieval_Turk_(n=2)	11	17	23	3	2	48173	68425	12	2	3		x
Kazakhstan_Early_Medieval_Uygur_Period_Karakaba_(n=2)	10	18	23	0	2	48127	68466	9	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Butakty_(n=1)	10	16	23	0		48125	68527	9	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Period_Kayalyk_(n=1)	10	16	23	0		48166	68573	9	3	0		x
Kazakhstan_Early-High_Medieval_Nomad_Spartak_(n=1)	10	16	23	0		48281	68596	9	3			x
Kazakhstan_EMBA_Gregorievka_(n=1)	12	19	23	1		48325	68511	9	0	1		x
Kazakhstan_EMBA_Sjolpan_(n=1)	12	19	23	1		48296	68419	9	0	1		x
Kazakhstan_High_Medieval_Kipchak_Lisakovsk_(n=1)	10	16	23	0		48211	68375	9	3	0		x
Kazakhstan_High_Medieval_Nomad_Janaturmus_(n=1)	10	16	23	0		48119	68404	9	3	0		x
Kazakhstan_IA_Chanchar_(n=1)	13	20	23	2		48075	68489	9	1	2		x
Kazakhstan_IA_Georgievsky_(n=1)	13	20	23	2		48104	68581	9	1	2		x
Kazakhstan_IA_Kangju_Kaynarbulak_(n=1)	13	20	23	2		48189	68625	12	1	2		x
Kazakhstan_IA_Kangju_Kok-Mardan_(n=1)	13	20	23	2		48347	68585	12	1	2		x
Kazakhstan_IA_Kangju_Konyr_Tobe_(n=2)	13	20	23	2	2	48364	68456	12	1	2		x
Kazakhstan_IA_Kargaly_(n=1)	13	20	23	2		48285	68353	9	1	2		x
Kazakhstan_IA_Kenjekol_(n=1)	13	20	23	2		48156	68336	9	1	2		x
Kazakhstan_IA_Kyzylasker_(n=1)	13	20	23	2		48053	68415	9	1	2		x
Kazakhstan_IA_Mayemer_(n=1)	13	20	23	2		48036	68544	9	1	2		x
Kazakhstan_IA_Pazyryk_Berel_(n=9)	13	20	23	2	9	48115	68647	9	1	2		x
Kazakhstan_IA_Saka_Caspan_(n=3)	13	20	23	2	3	48244	68664	12	1	2		x
Kazakhstan_IA_Sargat_Borovye_(n=1)	13	20	23	2		48412	68537	9	1	2		x
Kazakhstan_IA_Sarmatian_Aigyrly_(n=3)	13	20	23	2	3	48376	68376	9	1	2		x
Kazakhstan_IA_Sarmatian_Bestamak_(n=1)	13	20	23	2		48237	68288	9	1	2		x
Kazakhstan_IA_Sarmatian_Bisoba_(n=3)	13	20	23	2	3	48076	68324	9	1	2		x
Kazakhstan_IA_Sarmatian_Chelkar_(n=1)	13	20	23	2		47988	68463	9	1	2		x
Kazakhstan_IA_Sarmatian_Kaynbulak_(n=3)	13	20	23	2	3	48024	68624	9	1	2		x
Kazakhstan_IA_Sarmatian_Krasnoselsky_(n=1)	13	20	23	2		48163	68712	9	1	2		x
Kazakhstan_IA_Sarmatian_Naurzum_(n=1)	13	20	23	2		48324	68676	9	1	2		x
Kazakhstan_IA_Sarmatian_Sapibulak_(n=1)	13	20	23	2		48416	68461	9	1	2		x
Kazakhstan_IA_Sarmatian_Segizsay_(n=2)	13	20	23	2	2	48325	68319	9	1	2		x
Kazakhstan_IA_Sarmatian_Tengyz_(n=1)	13	20	23	2		48161	68284	9	1	2		x
Kazakhstan_IA_Sjauke_(n=1)	13	20	23	2		48019	68375	9	1	2		x
Kazakhstan_IA_Tasbas_(n=1)	13	20	23	2		47984	68539	9	1	2		x
Kazakhstan_IA_Tasmola_37_Warriors_(n=1)	13	20	23	2		48075	68681	12	1	2		x
Kazakhstan_IA_Tasmola_Akbeit_(n=1)	13	20	23	2		48239	68716	12	1	2		x
Kazakhstan_IA_Tasmola_Bektauta_(n=1)	13	20	23	2		48381	68625	12	1	2		x
Kazakhstan_IA_Tasmola_Borli_(n=1)	13	20	23	2		48390	68389	12	1	2		x
Kazakhstan_IA_Tasmola_Eleke_Sazy_(n=2)	13	20	23	2	2	48256	68287	12	1	2		x
Kazakhstan_IA_Tasmola_Karakemer_(n=1)	13	20	23	2		48089	68310	12	1	2		x
Kazakhstan_IA_Tasmola_Karashoky_(n=6)	13	20	23	2	6	47987	68444	12	1	2		x
Kazakhstan_IA_Tasmola_Karaterekh_(n=1)	13	20	23	2		48010	68611	12	1	2		x
Kazakhstan_IA_Tasmola_Kyzyl_(n=1)	13	20	23	2		48144	68713	12	1	2		x
Kazakhstan_IA_Tasmola_Kyzylshilik_(n=2)	13	20	23	2	2	48311	68690	12	1	2		x
Kazakhstan_IA_Tasmola_Nazar_(n=1)	13	20	23	2		48413	68556	12	1	2		x
Kazakhstan_IA_Tasmola_Nurken_(n=1)	13	20	23	2		48340	68331	12	1	2		x
Kazakhstan_IA_Tasmola_Serekty_(n=1)	13	20	23	2		48179	68281	12	1	2		x
Kazakhstan_IA_Tasmola_Shiderti_(n=1)	13	20	23	2		48031	68360	12	1	2		x
Kazakhstan_IA_Tasmola_Taldy_(n=3)	13	20	23	2	3	47981	68521	12	1	2		x
Kazakhstan_IA_Tasmola_Zhartas_(n=1)	13	20	23	2		48060	68669	12	1	2		x
Kazakhstan_IA_Turgen_(n=4)	13	20	23	2	4	48221	68719	9	1	2		x
Kazakhstan_IA_Zevakino-Chilikta_Ismailovo_(n=1)	13	20	23	2		48369	68640	9	1	2		x
Kazakhstan_IA_Zevakino-Chilikta_Zevakino_(n=1)	13	20	23	2		48419	68479	9	1	2		x
Kazakhstan_Late_Antiquity_Aktas_(n=1)	11	17	23	3		48274	68293	9	2	3		x
Kazakhstan_Late_Antiquity_Hun_Elite_Kurayly_(n=1)	11	17	23	3		48106	68301	9	2	3		x
Kazakhstan_Late_Antiquity_Hun-Sarmatian-Early_Medieval_Kostanay_(n=1)	11	17	23	3		47993	68426	9	2			x
Kazakhstan_Late_Antiquity_Xianbei-Hun_Berel_(n=2)	11	17	23	3	2	48001	68594	9	2	3		x
Kazakhstan_Late_Antiquity-Early_Medieval_Xianbei-Hun_Gregorievka_(n=1)	11	17	23	3		48126	68707	9	2	3		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Ayakkamir_(n=1)	10	16	23	0		48294	68699	9	3	0		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Bolghan_Ana_(n=1)	10	16	23	0		48407	68574	9	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_2
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Jochi_Khan_(n=1)	10	16	23	0		48399	68406	9	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_3
Kazakhstan_MBA_Kanai_(n=1)	12	19	23	1		48198	68280	9	0	1		x
Kazakhstan_MLBA_Yelunin_Gregorievka_(n=1)	12	19	23	1		48043	68346	9	0	1		x
Kazakhstan_MLBA_Yelunin_Sjauke_(n=1)	12	19	23	1		47980	68502	9	0	1		x
Kemerovo_LN_Kuznetsk-Altai_Lebedi_(n=1)	1	1	37	1		55300	86100	9	0	1		x
Khakassia_IA_Sabinka_(n=1)	8	13	24	2		53700	90800	9	1	2		x
Khakassia_IA_Tashtyk_Oglakhty_(n=2)	8	13	24	2	2	53727	90875	9	1	2		x
Khanty-Mansia_BA_Seima-Turbino_Satyga_(n=1)	1	1	26	1		61000	69000	9	0	1		x
Khanty-Mansia_Early_Medieval_Nizhneobskaya_Barsov-Gorodok_(n=2)	0	0	26	0	2	61027	69075	9	3	0		x
Korea_Three_Kingdoms_Yuha-ri_(n=1)	14	21	52	3		36500	127800	5	2	3		x
Krasnoyarsk_BA_Okunevo_(n=2)	1	1	11	1	2	56500	92900	13	0	1		x
Krasnoyarsk_EBA_Bazaikha_(n=1)	1	1	11	1		56527	92975	9	0	1		x
Krasnoyarsk_EBA_Dolgoe_Ozero_(n=1)	1	1	11	1		56573	92934	9	0	1		x
Krasnoyarsk_EBA_Glazkovo_Sergushkin_(n=2)	1	14	11	1	2	56575	92873	9	0	1		x
Krasnoyarsk_LBA_Afontova_Gora_(n=1)	1	1	11	1		56534	92827	9	0	1		x
Krasnoyarsk_LBA_Bazaikha_(n=1)	1	1	11	1		56473	92825	9	0	1		x
Krasnoyarsk_LN_Afontova_Gora_(n=1)	1	1	11	1		56427	92866	9	0	1		x
Krasnoyarsk_LN_Serovo_Kamenka_(n=1)	1	14	11	1		56425	92927	9	0	1		x
Kyrgyzstan_Early_Medieval_Turk_(n=1)	11	17	10	3		41500	74800	12	2	3		x
Kyrgyzstan_Early_Medieval_Uygur_Period_Chilpek_(n=1)	10	18	10	0		41527	74875	9	3			x
Kyrgyzstan_High_Medieval_Nomad_(n=4)	10	16	10	0	4	41573	74834	9	3	0		x
Kyrgyzstan_IA_Baskya_(n=2)	13	20	10	2	2	41575	74773	9	1	2		x
Kyrgyzstan_IA_Japyryk_(n=3)	13	20	10	2	3	41534	74727	9	1	2		x
Kyrgyzstan_IA_Korgantas_Bidayk_(n=2)	13	20	10	2	2	41473	74725	9	1	2		x
Kyrgyzstan_IA_Saka_Alai_Nura_(n=1)	13	20	10	2		41427	74766	12	1	2		x
Kyrgyzstan_IA_Saka_Baskiya_(n=2)	13	20	10	2	2	41425	74827	12	1	2		x
Kyrgyzstan_IA_Saka_Chilpek_(n=2)	13	20	10	2	2	41466	74873	12	1	2		x
Kyrgyzstan_IA_Saka_Keden_(n=6)	13	20	10	2	6	41581	74896	12	1	2		x
Kyrgyzstan_IA_Saka_Ken-Su_(n=3)	13	20	10	2	3	41625	74811	12	1	2		x
Kyrgyzstan_IA_Uch-Kurbu_(n=2)	13	20	10	2	2	41596	74719	9	1	2		x
Kyrgyzstan_Late_Antiquity_Alai_Nura_(n=4)	11	17	10	3	4	41511	74675	9	2	3		x
Kyrgyzstan_Late_Antiquity_Baskya_(n=9)	11	17	10	3	9	41419	74704	9	2	3		x
Kyrgyzstan_Late_Antiquity_Keden_(n=2)	11	17	10	3	2	41375	74789	9	2	3		x
Kyrgyzstan_Late_Antiquity_Uch-Kurbu_(n=4)	11	17	10	3	4	41404	74881	9	2	3		x
Magadan_BA_Ol'skaia_(n=2)	1	1	53	1	2	61500	151000	9	0	1		x
Mongolia_Early_Medieval_Turkic_Period_(South_Central_Asian_Profile)_(n=2)	11	22	9	3	2	46800	103800	14	2	3		x_mig_mongolia_early_medieval_turkic_period_south_
Mongolia_Early_Medieval_Uygur_Period_(Slab_Grave_Profile)_(n=1)	10	23	9	0		46827	103875	14	3	0		x
Mongolia_EBA_Ulgii_(n=3)	12	24	9	1	3	46873	103834	14	0	1		x
Mongolia_EIA_Biluut_(n=1)	13	25	9	2		46875	103773	14	1	2		x
Mongolia_EIA_Khovd_(Altai_MLBA_Profile)_(n=1)	13	25	9	2		46834	103727	14	1	2		x
Mongolia_EIA_Pazyryk_Ulgii_(n=1)	13	25	9	2		46773	103725	14	1	2		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_Intermediate_Profile)_(n=11)	13	26	9	2	11	46727	103766	14	1	2		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_West_Eurasian_Profile)_(n=1)	13	26	9	2		46725	103827	14	1	2		x
Mongolia_IA_Xiongnu_Late_(Iranian_Plateau_Profile)_(n=1)	13	26	9	2		46766	103873	14	1	2		x
Mongolia_IA_Xiongnu_Late_(Scytho-Siberian_West_Eurasian_Profile)_(n=9)	13	26	9	2	9	46881	103896	14	1	2		x
Mongolia_Late_Medieval_Mongol_Period_(North_China_Profile)_(n=2)	10	23	9	0	2	46925	103811	14	3			x
Mongolia_Late_Medieval_Mongol_Period_(Tibetan_Profile)_(n=3)	7	12	9	0	3	46896	103719	14	3	0		x
Mongolia_Late_Medieval_Mongol_Period_(Yellow_Sea_Profile)_(n=1)	10	23	9	0		46811	103675	14	3			x_med_mongolia_late_medieval_mongol_period_yellow_
Mongolia_LBA_Baitag_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46719	103704	14	0	1		x
Mongolia_LBA_Bayan_Ulgii_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46675	103789	14	0	1		x
Mongolia_LBA_DSKC_Arkhangai_(n=2)	12	24	9	1	2	46704	103881	14	0	1		x
Mongolia_LBA_DSKC_Bayankhongor_(n=5)	12	24	9	1	5	46789	103925	14	0	1		x
Mongolia_LBA_DSKC_Bulgan_(n=1)	12	24	9	1		46947	103885	14	0	1		x
Mongolia_LBA_DSKC_Khovd_(n=2)	12	24	9	1	2	46964	103756	14	0	1		x
Mongolia_LBA_DSKC_Khovd_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46885	103653	14	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46756	103636	14	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA-Turan_Profile)_(n=1)	12	24	9	1		46653	103715	14	0	1		x_cop_mongolia_lba_dskc_khovsgol_altai_mlba_turan_
Mongolia_LBA_DSKC_Ovorkhangai_(n=7)	12	24	9	1	7	46636	103844	14	0	1		x
Mongolia_LBA_DSKC_Uvs_(n=2)	12	24	9	1	2	46715	103947	14	0	1		x
Mongolia_LBA_Figure-Shaped_Burial_Maikhan_Tolgoi_(n=2)	12	24	9	1	2	46844	103964	14	0	1		x
Mongolia_LBA_Khovd_(Altai_MLBA-Turan_Profile)_(n=2)	12	24	9	1	2	47012	103837	14	0	1		x
Mongolia_LBA_Mongun-Taiga_(Altai_MLBA_Profile)_(n=3)	12	24	9	1	3	46976	103676	14	0	1		x
Mongolia_LBA_Mongun-Taiga_(East_Asian_Profile)_(n=1)	12	24	9	1		46837	103588	14	0	1		x
Mongolia_LBA_Zavkhan_(n=1)	12	24	9	1		46676	103624	14	0	1		x
Mongolia_LN_Erdenemandal_(n=1)	12	24	9	1		46588	103763	14	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Bulgan_MBA)_(n=1)	12	24	9	1		46624	103924	14	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Khovd_MBA)_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46763	104012	14	0	1		x_cop_mongolia_mba_monkhkhairkhan_khovd_mba_altai_
Mongolia_MBA_Monkhkhairkhan_(Zavkhan_MBA)_(n=1)	12	24	9	1		46924	103976	14	0	1		x
Mongolia_MLBA_Monkhkhairkhan_(Khovd_MLBA)_(Altai_MLBA-Turan_Profile)_(n=1)	12	24	9	1		47016	103761	14	0	1		x
Novosibirsk_BA_Vengerovo_(n=1)	1	1	54	1		55000	82900	9	0	1		x
Novosibirsk_Eneolithic_Kiprino_Ordynskoye_(n=1)	1	1	54	1		55027	82975	9	0	1		x
Novosibirsk_Eneolithic_Vengerovo_(n=1)	1	1	54	1		55073	82934	9	0	1		x
Novosibirsk_LN_Korchugan_(n=1)	1	1	54	1		55075	82873	9	0	1		x
Omsk_BA_Chernozerye_Borovyanka_(n=1)	1	1	55	1		55000	73400	9	0	1		x
Omsk_BA_Seima-Turbino_Chernozerye_(Intermediate_West_Siberia_BA_Profile)_(n=1)	1	1	55	1		55027	73475	9	0	1		x
Omsk_BA_Seima-Turbino_Rostovka_(Intermediate_West_Siberia_BA_Profile)_(n=2)	1	1	55	1	2	55073	73434	9	0	1		x_cop_omsk_ba_seima_turbino_rostovka_intermediate_
Omsk_Early_Medieval_Nizhneobskaya-Karym_Ust-Tara_(n=1)	0	0	55	0		55075	73373	9	3	0		x_med_omsk_early_medieval_nizhneobskaya_karym_ust_
Omsk_Eneolithic_Comb-Pit_Ware_Borovyanka_(n=11)	1	1	55	1	11	55034	73327	9	0	1		x
Omsk_Eneolithic_Comb-Pit_Ware_Okunevo_(n=9)	1	1	55	1	9	54973	73325	13	0	1		x
Omsk_High_Medieval_Ust-Ishim_Ivanov-Mys_(n=2)	0	0	55	0	2	54927	73366	9	3	0		x
Omsk_IA_Sargat_Bogdanovka_(n=1)	8	13	55	2		54925	73427	9	1	2		x
Omsk_IA_Sargat_Bogdanovo_(n=2)	8	13	55	2	2	54966	73473	9	1	2		x
Omsk_IA_Sargat_Borovyanka_(n=3)	8	13	55	2	3	55081	73496	9	1	2		x
Omsk_LN_Omskaya_Stoyanka_(n=2)	1	1	55	1	2	55125	73411	9	0	1		x
Primorye_Early_Medieval_Heishui_Mohe_(n=2)	5	5	56	0	2	44200	134500	9	3	0		x
Primorye_IA_Pospelovo_(n=1)	2	2	56	2		44227	134575	9	1	2		x
Sakha_LN_Ymyyakhtakh_Kyordyughen_(n=2)	1	1	12	1	2	62500	129500	9	0	1		x
Tibet_IA_Agangrong_(n=2)	15	27	39	2	2	30200	90500	5	1	2		x
Tibet_IA_Butaxiongqu_(n=1)	15	27	39	2		30227	90575	5	1	2		x
Tibet_IA_Gebusailu_(n=7)	15	27	39	2	7	30273	90534	5	1	2		x
Tibet_IA_Jiesang_(n=2)	15	27	39	2	2	30275	90473	5	1	2		x
Tibet_IA_Laga_(n=1)	15	27	39	2		30234	90427	5	1	2		x
Tibet_IA_Nudagang_(n=3)	15	27	39	2	3	30173	90425	5	1	2		x
Tibet_IA_Ounie_(n=3)	15	27	39	2	3	30127	90466	5	1	2		x
Tibet_IA_Piyangjiweng_(n=5)	15	27	39	2	5	30125	90527	5	1	2		x
Tibet_IA_Pre-Tubo/Tubo_Gangre_(n=1)	15	27	39	2		30166	90573	5	1	2		x
Tibet_IA_Pulanduowa_(n=12)	15	27	39	2	12	30281	90596	5	1	2		x
Tibet_IA_Qulongsazha_(n=13)	15	27	39	2	13	30325	90511	5	1	2		x
Tibet_IA_Yusa_(n=1)	15	27	39	2		30296	90419	5	1	2		x
Tibet_IA_Zhangcun_(n=1)	15	27	39	2		30211	90375	5	1	2		x
Tibet_LN_Xiaoenda_(n=2)	6	10	39	1	2	30119	90404	5	0	1		x
Tibet_Medieval_Chaxiutang_(n=1)	7	12	39	0		30075	90489	5	3	0		x
Tibet_Medieval_Dama_(n=1)	7	12	39	0		30104	90581	5	3	0		x
Tibet_Medieval_Gachong_(n=1)	7	12	39	0		30189	90625	5	3	0		x
Tibet_Medieval_Kangyu_(n=1)	7	12	39	0		30347	90585	5	3	0		x
Tibet_Medieval_Latuotanggu_(n=5)	7	12	39	0	5	30364	90456	5	3	0		x
Tibet_Medieval_Rangjun_(n=1)	7	12	39	0		30285	90353	5	3	0		x
Tibet_Medieval_Shigou_(n=1)	7	12	39	0		30156	90336	5	3	0		x
Tibet_Medieval_Tubo_Lajue_(n=1)	7	12	39	0		30053	90415	5	3	0		x
Tibet_Medieval_Yushu_(n=1)	7	12	39	0		30036	90544	5	3	0		x
Turkmenistan_IA_Takhirbai_(n=1)	13	20	43	2		38827	59466	15	1	2		x
Tuva_EIA_Uyuk_Arzhan_(n=1)	8	13	40	2		51700	94400	9	1	2		x
Tuva_EIA_Uyuk_Aymyrlyg_(n=5)	8	13	40	2	5	51727	94475	9	1	2		x
Tuva_IA_Xiongnu_Early_Aymyrlyg_(Scytho-Siberian_Intermediate_Profile)_(n=2)	8	13	40	2	2	51773	94434	9	1	2		x
Tyumen_Early_Medieval_Potschevash_Vikulovo_(n=1)	0	0	57	0		57200	65500	9	3	0		x
Tyumen_IA_Sargat-Bakalda_Ipkul'_(n=1)	8	13	57	2		57227	65575	9	1	2		x
Tyumen_IA_Sargat-Bakalda_Starolybaevo_(n=1)	8	13	57	2		57273	65534	9	1	2		x
Tyumen_Late_Medieval_Tobol_Tatar_Putilovo_(n=1)	0	0	57	0		57275	65473	9	3	0		x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Mongolic_Profile)_(n=1)	10	18	44	0		42500	86500	9	3	0		x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(North_China_Profile)_(n=4)	10	18	44	0	4	42527	86575	9	3			x_med_xinjiang_hp_tang_dynasty_uygur_period_l_2
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Sino-Tibetan_Profile)_(n=2)	7	12	44	0	2	42573	86534	9	3	0		x_med_xinjiang_hp_tang_dynasty_uygur_period_l_3
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Upper_Yellow_River_Profile)_(n=1)	10	18	44	0		42575	86473	9	3	0		x_med_xinjiang_hp_tang_dynasty_uygur_period_l_4
Xinjiang_IA_Abusanteer_(n=5)	13	20	44	2	5	42534	86427	9	1	2		x
Xinjiang_IA_Axile_(n=2)	13	20	44	2	2	42473	86425	9	1	2		x
Xinjiang_IA_Ayousaigoukou_(n=3)	13	20	44	2	3	42427	86466	9	1	2		x
Xinjiang_IA_Baiyanghe_(n=2)	13	20	44	2	2	42425	86527	9	1	2		x
Xinjiang_IA_Bolati_(n=1)	13	20	44	2		42466	86573	9	1	2		x
Xinjiang_IA_Caishichang_(n=6)	13	20	44	2	6	42581	86596	9	1	2		x
Xinjiang_IA_Chaganguole_(n=1)	13	20	44	2		42625	86511	9	1	2		x
Xinjiang_IA_Dongmaili_(n=3)	13	20	44	2	3	42596	86419	9	1	2		x
Xinjiang_IA_Dongtalede_(n=2)	13	20	44	2	2	42511	86375	9	1	2		x
Xinjiang_IA_Eminhuojierte_(n=1)	13	20	44	2		42419	86404	9	1	2		x
Xinjiang_IA_Gongnaisi_(n=5)	13	20	44	2	5	42375	86489	9	1	2		x
Xinjiang_IA_Guanjingtai_(n=1)	13	20	44	2		42404	86581	9	1	2		x
Xinjiang_IA_Jirentaigoukou_(n=7)	13	20	44	2	7	42489	86625	9	1	2		x
Xinjiang_IA_Junmachanyilian_(n=2)	13	20	44	2	2	42647	86585	9	1	2		x
Xinjiang_IA_Kalatasi_(n=2)	13	20	44	2	2	42664	86456	9	1	2		x
Xinjiang_IA_Kuokesuxi_(n=5)	13	20	44	2	5	42585	86353	9	1	2		x
Xinjiang_IA_Liushui_(n=2)	13	20	44	2	2	42456	86336	9	1	2		x
Xinjiang_IA_Qiafuqihaishuiku_(n=1)	13	20	44	2		42353	86415	9	1	2		x
Xinjiang_IA_Sahaxibei_(n=1)	13	20	44	2		42336	86544	9	1	2		x
Xinjiang_IA_Shirenzigou_(n=8)	13	20	44	2	8	42415	86647	9	1	2		x
Xinjiang_IA_Simutasi_(n=2)	13	20	44	2	2	42544	86664	9	1	2		x
Xinjiang_IA_Songshugou_(n=4)	13	20	44	2	4	42712	86537	9	1	2		x
Xinjiang_IA_Tangbalesayi_(n=5)	13	20	44	2	5	42676	86376	9	1	2		x
Xinjiang_IA_Tielieketesai_(n=2)	13	20	44	2	2	42537	86288	9	1	2		x
Xinjiang_IA_Wulanbuluke_(n=3)	13	20	44	2	3	42376	86324	9	1	2		x
Xinjiang_IA_Wutulan_(n=11)	13	20	44	2	11	42288	86463	9	1	2		x
Xinjiang_IA_Wuzan_(n=3)	13	20	44	2	3	42324	86624	9	1	2		x
Xinjiang_IA_Zeketai_(n=2)	13	20	44	2	2	42463	86712	9	1	2		x
China_BA_Roman_DuiziM91_2	6	10	15	4		26170	100580	16	0	1	
China_BA_Roman_DuiziM94_1_1	6	10	15	4		26170	100580	16	0	1	
China_BA_Roman_DuiziM98_1	6	10	15	4		26170	100580	16	0	1	
141~BLG-M191	6	10	15	5		32690	112130	17	0	1	
141~BLG-M194	6	10	15	5		32690	112130	17	0	1	
141~BLG-M195	6	10	15	6		32690	112130	17	0	1	0
141~BLG-M204	2	2	15	7		32690	112130	17	1	2	
100~BLG-H1664	6	10	15	8		32690	112130	17	0	1	
100~BLG-H388	6	10	15	9		32690	112130	17	0	1	
100~BLG-H616	6	10	15	10		32690	112130	17	0	1	0
100~BLG-H932	6	10	15	9		32690	112130	17	0	1	
100~BLG-M203	6	10	15	10		32690	112130	17	0	1	0
100~BLG-M209	6	10	15	11		32690	112130	17	0	1	
209~BLG-H1284	6	10	15	12		32690	112130	17	0	1	0
209~BLG-H1416	6	10	15	13		32690	112130	17	0	1	
169~BLG-H197	6	10	15	14		32690	112130	17	0	1	0
169~BLG-H292	6	10	15	14		32690	112130	17	0	1	
169~BLG-M208	6	10	15	15		32690	112130	17	0	1	
China_Baligang_N_Yangshao_BLG-M224-3	6	10	15	16		32690	112130	17	0	1	0
China_EIA_DadunziM27	2	2	15	17		25710	101910	16	1	2	
210~BalongKD07	4	8	15	18		24150	107510	18	2	3	1
210~BalongKD10	4	8	15	19		24150	107510	18	2	3	1
China_Guangxi_BandaCave_NorthernAndSouthernDynasties_BandaKD11	4	8	15	20		24050	107500	18	2	3	2
170~CenxunKP05	4	8	15	20		23400	107400	18	2	3	
170~CenxunKP07	4	8	15	21		23400	107400	18	2	3	1
170~CenxunKP13	4	8	15	20		23400	107400	18	2	3	
China_Guangxi_HuaqiaoCaves_MingDynasty_HuaqiaoNL26	5	9	15	22		25110	107660	18	3	0	
119~HuatuyanNL02	5	9	15	23		25110	107660	18	3	0	0
119~HuatuyanNL06	5	9	15	23		25110	107660	18	3	0	2
119~HuatuyanNL18	5	9	15	23		25110	107660	18	3	0	0
119~HuatuyanNL19	5	9	15	23		25110	107660	18	3	0	
119~HuatuyanNL21	5	9	15	23		25110	107660	18	3	0	2
China_Guangxi_LadaCave_NorthernAndSouthernDynasties_LadaKH01	4	8	15	20		24000	107600	18	2	3	
China_Guangxi_LayiCave_NorthernAndSouthernDynasties_LayiKD01	4	8	15	24		24080	107620	18	2	3	
China_Guangxi_QinchangCave_NorthernAndSouthernDynasties_QinchangKD14	4	8	15	19		24100	107510	18	2	3	1
China_Guangxi_ShenxianCave_ShenxianKP09	4	8	15	25		23310	107590	18	2	3	
China_Guangxi_YiyangCave_NorthernAndSouthernDynasties_YiyangKP17	4	8	15	20		23330	107500	18	2	3	
101~M167	5	9	15	22		26630	106640	19	3	0	3
101~M174	5	9	15	22		26630	106640	19	3	0	
101~M35	5	9	15	22		26630	106640	19	3	0	
101~M40	5	9	15	22		26630	106640	19	3	0	3
101~M49	5	9	15	22		26630	106640	19	3	0	
101~M51	5	9	15	22		26630	106640	19	3	0	
China_Henan_Haojiatai_IA_HJTM115	2	2	15	26		33590	114020	20	1	2	
211~HJTM107	6	10	15	8		33590	114020	20	0	1	
211~HJTM109	6	10	15	27		33590	114020	20	0	1	
142~JXNTM2	6	10	15	28		33870	113920	20	0	1	
142~JXNTM23	6	10	15	29		33870	113920	20	0	1	
142~LGM41	2	2	15	30		33870	113920	20	1	2	
142~LGM79	2	2	15	31		33870	113920	20	1	2	
171~PLTM310	6	10	15	14		33710	114920	20	0	1	
171~PLTM311	6	10	15	32		33710	114920	20	0	1	
171~PLTM313	6	10	15	8		33710	114920	20	0	1	
China_Henan_Wadian_LN_H6	6	10	15	33		34170	113470	21	0	1	0
212~WD-WT1H16	6	10	15	34		34180	113370	20	0	1	
212~WD-WT5M2	6	10	15	27		34180	113370	20	0	1	
172~WGM70	6	10	15	35		34820	113400	20	0	1	
172~WGM76S	6	10	15	35		34820	113400	20	0	1	
172~WGM94	6	10	15	35		34820	113400	20	0	1	
China_Henan_Xisima_LShang_05XGS-M20_merged	2	2	15	36		34870	113350	22	1	2	
China_Henan_Xisima_LShang_05XGS-M52_merged	2	2	15	37		34870	113350	22	1	2	0
213~XSM-M114-1	2	2	15	37		34870	113350	22	1	2	
213~XSM-M17-2	2	2	15	37		34870	113350	22	1	2	3
China_Henan_Xisima_LShang_XSM-M87_merged	2	2	15	36		34870	113350	22	1	2	0
China_IA_Hellenistic_DadunziM24_1	2	2	15	31		25710	101910	16	1	2	
China_IA_Hellenistic_DadunziM26	2	2	15	38		25710	101910	16	1	2	0
China_IA_Hellenistic_GaozhaiM1_2_5	2	2	15	39		27270	100250	16	1	2	
143~11	2	2	15	39		27270	100250	16	1	2	0
143~2	2	2	15	26		27270	100250	16	1	2	
143~7	2	2	15	39		27270	100250	16	1	2	3
143~8	2	2	15	39		27270	100250	16	1	2	4
71~JiangxifenM65	2	2	15	40		25700	102200	16	1	2	
71~JichaM1	2	2	15	7		27340	99100	16	1	2	
71~JichaM11	2	2	15	7		27340	99100	16	1	2	0
71~JichaM31	2	2	15	7		27340	99100	16	1	2	
71~JichaM37	2	2	15	7		27340	99100	16	1	2	0
71~JichaM5	2	2	15	7		27340	99100	16	1	2	
71~JichaM6	2	2	15	7		27340	99100	16	1	2	
71~JichaM8	2	2	15	7		27340	99100	16	1	2	
China_IA_JinlianshanM75_2_1	2	2	15	40		24700	103000	16	1	2	1
214~EDM139	6	11	15	41		42100	118950	20	0	1	
214~EDM176	6	11	15	41		42100	118950	20	0	1	
215~91KLH11	2	6	15	42		42500	125410	20	1	2	
215~91KLH18	6	11	15	43		42500	125410	20	0	1	
216~MZGM10-1	6	11	15	35		46860	119660	20	0	1	
216~MZGM16	6	11	15	35		46860	119660	20	0	1	
30~LJZ4592	2	2	15	7		36400	116590	23	1	2	
30~LJZ4593	2	2	15	7		36400	116590	23	1	2	
30~LJZ4594	2	2	15	7		36400	116590	23	1	2	
30~LJZ4595	2	2	15	7		36400	116590	23	1	2	
30~LJZ4596	2	2	15	44		36400	116590	23	1	2	
30~LJZ4597	2	2	15	7		36400	116590	23	1	2	
30~LJZ4598	2	2	15	7		36400	116590	23	1	2	
30~LJZ4599	2	2	15	7		36400	116590	23	1	2	
30~LJZ4601	2	2	15	7		36400	116590	23	1	2	
30~LJZ4602	2	2	15	7		36400	116590	23	1	2	
30~LJZ4605	2	2	15	7		36400	116590	23	1	2	
30~LJZ4606	2	2	15	7		36400	116590	23	1	2	
30~LJZ4607	6	10	15	45		36400	116590	23	0	1	
30~LJZ4608	2	2	15	7		36400	116590	23	1	2	
China_Jining_XiChen_EBA_XC1715	6	10	15	46		35550	116980	23	0	1	
China_Jining_XiChen_Shang_XC1711	6	10	15	47		35550	116980	23	0	1	
173~YJC4339	6	10	15	33		35640	117190	23	0	1	
173~YJC4341	6	10	15	33		35640	117190	23	0	1	
173~YJC4659	6	10	15	33		35640	117190	23	0	1	
China_LBA_BaiyangcunM1_E	6	10	15	48		25840	100590	16	0	1	
China_LBA_BaiyangcunW1	6	10	15	48		25840	100590	16	0	1	0
China_LBA_EIA_LadianM101	6	10	15	49		25940	101880	16	0	1	
China_Liaoning_Banlamountain_MN_BLSM27S	6	11	15	35		41410	120270	20	0	1	
19~95JJLM03	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM04	6	11	15	34		40160	114490	24	0	1	
19~95JJLM06	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM09	6	11	15	34		40160	114490	24	0	1	
19~95JJLM10	6	11	15	34		40160	114490	24	0	1	
19~95JJLM11	6	11	15	34		40160	114490	24	0	1	
19~95JJLM15	6	11	15	34		40160	114490	24	0	1	
19~95JJLM25	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM26	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM27	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM35	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM37	6	11	15	34		40160	114490	24	0	1	3
19~95JJLM38	6	11	15	34		40160	114490	24	0	1	6
19~95JJLM59	6	11	15	34		40160	114490	24	0	1	7
19~95JJLM62	6	11	15	34		40160	114490	24	0	1	
19~95JJLM67	6	11	15	34		40160	114490	24	0	1	5
19~95JJLM74	6	11	15	34		40160	114490	24	0	1	
China_MBA_DadunziT20_3_B	6	10	15	50		25710	101910	16	0	1	
China_MBA_MopanshanM3	6	10	15	41		25700	102000	16	0	1	
China_MLBA_BaiyangcunM1_W	6	10	15	49		25840	100590	16	0	1	
72~BaiyangcunM10	6	10	15	49		25840	100590	16	0	1	0
72~BaiyangcunM13	6	10	15	49		25840	100590	16	0	1	0
72~BaiyangcunM14	6	10	15	49		25840	100590	16	0	1	
72~BaiyangcunM4	6	10	15	51		25840	100590	16	0	1	4
72~BaiyangcunM6	6	10	15	49		25840	100590	16	0	1	
72~BaiyangcunM8	6	10	15	49		25840	100590	16	0	1	0
72~BaiyangcunM9	6	10	15	49		25840	100590	16	0	1	0
72~BaiyangcunW5	6	10	15	49		25840	100590	16	0	1	
102~XFLDM114	5	5	15	52		34260	108950	25	3	0	
102~XFLDM19	5	5	15	52		34260	108950	25	3	0	3
102~XFLDM635	5	5	15	52		34260	108950	25	3	0	
102~XFLDM682	5	5	15	52		34260	108950	25	3	0	
102~XFLDM764	5	5	15	52		34260	108950	25	3	0	0
102~XFLDM850	5	5	15	52		34260	108950	25	3	0	8
120~F004	13	20	15	26		43610	93170	26	1	2	
120~M010	13	20	15	39		43610	93170	26	1	2	
120~M012	13	20	15	26		43610	93170	26	1	2	9
120~M819	13	20	15	31		43610	93170	26	1	2	
120~M827	13	20	15	39		43610	93170	26	1	2	
China_NorthwestXinjiang_Shirenzigou_IA-1_M15-2	13	20	15	31		43610	93170	26	1	2	6
7~BQ4579	6	10	15	53		36360	120440	23	0	1	
7~BQ4580	6	10	15	53		36360	120440	23	0	1	
7~BQ4582	6	10	15	54		36360	120440	23	0	1	
7~BQ4583	6	10	15	53		36360	120440	23	0	1	
7~BQ4584	6	10	15	53		36360	120440	23	0	1	
7~BQ4585	6	10	15	53		36360	120440	23	0	1	
7~BQ4587	6	10	15	53		36360	120440	23	0	1	
7~BQ4588	6	10	15	53		36360	120440	23	0	1	
7~BQ4589	6	10	15	53		36360	120440	23	0	1	
7~BQ4609	6	10	15	16		36360	120440	23	0	1	
7~BQ4610	6	10	15	55		36360	120440	23	0	1	
7~BQ4612	6	10	15	53		36360	120440	23	0	1	
7~BQ4613	6	10	15	53		36360	120440	23	0	1	
7~BQ4614	6	10	15	53		36360	120440	23	0	1	
7~BQ4615	6	10	15	53		36360	120440	23	0	1	
7~BQ4618	6	10	15	53		36360	120440	23	0	1	
7~BQ4619	6	10	15	56		36360	120440	23	0	1	
7~BQ4620	6	10	15	54		36360	120440	23	0	1	
7~BQ4623	6	10	15	53		36360	120440	23	0	1	
7~BQ4624	6	10	15	53		36360	120440	23	0	1	
7~BQ4626	6	10	15	53		36360	120440	23	0	1	
7~BQ4627	6	10	15	53		36360	120440	23	0	1	
7~BQ4648	6	10	15	53		36360	120440	23	0	1	
174~DCZ-M17IV	2	6	15	57		36530	101960	20	1	2	
174~DCZ-M21II	2	6	15	58		36530	101960	20	1	2	
174~DCZ-M22IV	2	6	15	57		36530	101960	20	1	2	
90~BB2005	4	4	15	59		36220	98170	27	2	3	0
90~BB2006	5	5	15	60		36220	98170	27	3	0	
90~BB2007	4	4	15	61		36220	98170	27	2	3	
90~BB2008	4	4	15	61		36220	98170	27	2	3	
90~BB2009	4	4	15	59		36220	98170	27	2	3	0
90~BB2010	4	4	15	59		36220	98170	27	2	3	
90~BB2011	4	4	15	25		36220	98170	27	2	3	
China_Qinghai_Jinchankousite_LN_JCKM1-1	6	7	15	33		36920	102530	20	0	1	
217~LJM2	6	7	15	27		36510	101800	20	0	1	
217~LJM3	6	7	15	13		36510	101800	20	0	1	
144~CSP133	2	6	15	43		33500	95400	28	1	2	4
144~CSP135	2	6	15	43		33500	95400	28	1		
144~CSP136	2	6	15	6		33500	95400	28	1		
144~CSP137	2	6	15	4		33500	95400	28	1	2	4
China_Qinghai_Yushu_C514	5	5	15	62		34300	95500	28	3		
25~C050	6	7	15	63		35300	100400	28	0	1	0
25~C051	6	7	15	64		35300	100400	28	0	1	
25~C056	6	7	15	63		35300	100400	28	0	1	
25~C4774	6	7	15	65		35300	100400	28	0	1	0
25~C4775	6	7	15	10		35300	100400	28	0	1	
25~C4776	6	7	15	66		35300	100400	28	0	1	7
25~C4778	6	7	15	65		35300	100400	28	0	1	
25~C4780	6	7	15	65		35300	100400	28	0	1	
25~C4781	6	7	15	66		35300	100400	28	0	1	0
25~C4782	6	7	15	65		35300	100400	28	0	1	
China_Qinghai_Zongri_C4783_C202	6	7	15	67		35300	100400	28	0	1	
25~CSP046	6	7	15	68		35300	100400	28	0	1	
25~CSP047	6	7	15	33		35300	100400	28	0	1	
25~CSP048	6	7	15	12		35300	100400	28	0	1	
25~CSP054	6	7	15	69		35300	100400	28	0	1	7
25~CSP057	6	7	15	33		35300	100400	28	0	1	
64~DadunziM23	2	2	15	70		25710	101910	16	1	2	1
64~DuiziM91	2	2	15	58		26170	100580	16	1	2	
China_Roman_DuiziM98_2	2	2	15	58		26170	100580	16	1	2	
64~HongtupoM1	2	2	15	71		25600	100360	16	1	2	
64~HongtupoM2	2	2	15	71		25600	100360	16	1	2	0
64~JiangxifenM382	2	2	15	57		25700	102200	16	1	2	
64~JiangxifenM405	2	2	15	57		25700	102200	16	1	2	
64~JiangxifenM437	2	2	15	57		25700	102200	16	1	2	
64~JiangxifenM489	2	2	15	71		25700	102200	16	1	2	0
64~JiangxifenM492	2	2	15	57		25700	102200	16	1	2	
China_Shandong_Chengziya_LN_M3	2	2	15	17		36680	117600	21	1	2	
175~CZY4652	6	10	15	66		36680	117600	23	0	1	
175~CZY4653	6	10	15	33		36680	117600	23	0	1	
175~CZY4654	6	10	15	33		36680	117600	23	0	1	
218~CZY4656	6	10	15	48		36680	117600	23	0	1	
218~CZY4657	6	10	15	48		36680	117600	23	0	1	
103~M10	6	10	15	33		36790	117820	21	0	1	
103~M110	6	10	15	33		36790	117820	21	0	1	1
China_Shandong_Dinggong_LN_M13_DG	6	10	15	33		36790	117820	21	0	1	
103~M31	6	10	15	33		36790	117820	21	0	1	7
103~M5	6	10	15	33		36790	117820	21	0	1	
103~M61-11	6	10	15	33		36790	117820	21	0	1	
China_Shandong_Dinggong_LN_M63_DG	6	10	15	33		36790	117820	21	0	1	
103~M67	6	10	15	33		36790	117820	21	0	1	
China_Shandong_Dinggong_LN_M8_DG	6	10	15	33		36790	117820	21	0	1	
176~GS1689	6	10	15	46		35090	117260	23	0	1	
176~GS1691	6	10	15	46		35090	117260	23	0	1	
176~GS1693	6	10	15	46		35090	117260	23	0	1	
177~CDG60	6	10	15	69		30680	104010	29	0	1	
177~CDG71	6	10	15	14		30680	104010	29	0	1	
177~CDG86-1	6	10	15	66		30680	104010	29	0	1	
219~C3444	15	27	15	71		30100	95600	28	1	2	0
219~C3445	15	27	15	44		30100	95600	28	1	2	
China_Tibet_Agangrong_C3447_C5186	15	27	15	70		30100	95600	28	1	2	0
China_Tibet_Butaxiongqu_CSP144	15	27	15	72		32000	90900	28	1	2	0
China_Tibet_Chaxiutang_CSP132	7	12	15	73		31500	92100	28	3	0	0
China_Tibet_Dama_C5189	11	17	15	59		29000	91000	28	2		
China_Tibet_Gachong_C5144	7	12	15	74		29400	90700	28	3	0	1
China_Tibet_Gangre_C5085	15	27	15	75		31500	92000	28	1	2	0
44~GBSL1	15	27	15	40		31590	80100	30	1	2	4
44~GBSL11	15	27	15	40		31590	80100	30	1	2	
44~GBSL12	15	27	15	40		31590	80100	30	1	2	0
44~GBSL13	15	27	15	40		31590	80100	30	1	2	
44~GBSL18	15	27	15	40		31590	80100	30	1	2	4
44~GBSL2	15	27	15	40		31590	80100	30	1	2	4
44~GBSL3	15	27	15	40		31590	80100	30	1	2	4
44~GBSL5	15	27	15	40		31590	80100	30	1	2	4
44~GBSL6	15	27	15	40		31590	80100	30	1	2	4
44~GBSL7	15	27	15	40		31590	80100	30	1	2	4
44~GBSL8	15	27	15	40		31590	80100	30	1	2	
44~GBSL9	15	27	15	7		31590	80100	30	1	2	
220~C3455	15	27	15	26		29200	91800	28	1	2	0
220~C3456	15	27	15	31		29200	91800	28	1	2	0
China_Tibet_Kangyu_C5190	7	12	15	76		29900	95800	28	3	0	4
China_Tibet_Lajue_C1357	7	12	15	73		29400	90700	28	3	0	4
145~C3425	7	12	15	77		28900	88600	28	3	0	0
145~C3427	7	12	15	52		28900	88600	28	3	0	
145~C3428	7	12	15	78		28900	88600	28	3	0	0
145~C5171	7	12	15	79		28900	88600	28	3	0	0
34~C5152	7	12	15	80		29700	89100	28	3	0	
34~C5153	7	12	15	80		29700	89100	28	3	0	4
34~C5154	7	12	15	80		29700	89100	28	3	0	
34~C5155	7	12	15	80		29700	89100	28	3	0	0
34~C5156	7	12	15	80		29700	89100	28	3	0	0
34~C5157	7	12	15	80		29700	89100	28	3	0	0
34~C5158	7	12	15	80		29700	89100	28	3	0	
34~C5159	7	12	15	52		29700	89100	28	3	0	4
34~C5160	7	12	15	80		29700	89100	28	3	0	0
34~C5161	7	12	15	80		29700	89100	28	3	0	
34~C5162	7	12	15	80		29700	89100	28	3	0	
34~C5164	7	12	15	80		29700	89100	28	3	0	
34~C5165	7	12	15	80		29700	89100	28	3	0	
221~C5146	15	27	15	81		29200	89800	28	1	2	0
221~C5149	15	27	15	31		29200	89800	28	1	2	0
222~C3993	11	17	15	25		31400	90000	28	2		
China_Tibet_Ounie_C5172_C3992	11	17	15	24		31400	90000	28	2		
222~C5173	11	17	15	25		31400	90000	28	2		4
178~C4564	15	27	15	31		31600	79600	28	1	2	
178~C4567	15	27	15	31		31600	79600	28	1	2	
178~C4569	15	27	15	31		31600	79600	28	1	2	
91~PLDW1	15	27	15	58		33380	79740	30	1	2	0
91~PLDW10	15	27	15	58		33380	79740	30	1	2	0
91~PLDW11	15	27	15	58		33380	79740	30	1	2	0
91~PLDW12	15	27	15	58		33380	79740	30	1	2	0
91~PLDW2	15	27	15	58		33380	79740	30	1	2	0
91~PLDW3	15	27	15	58		33380	79740	30	1	2	0
91~PLDW9	15	27	15	58		33380	79740	30	1	2	
56~QLSZ1	11	17	15	82		32300	80030	30	2		
56~QLSZ10	11	17	15	82		32300	80030	30	2		
56~QLSZ12	15	27	15	31		32300	80030	30	1	2	0
56~QLSZ13	15	27	15	31		32300	80030	30	1	2	
56~QLSZ2	15	27	15	31		32300	80030	30	1	2	0
56~QLSZ3	15	27	15	31		32300	80030	30	1	2	0
56~QLSZ4	11	17	15	82		32300	80030	30	2		
56~QLSZ7	15	27	15	31		32300	80030	30	1	2	0
56~QLSZ8	15	27	15	31		32300	80030	30	1	2	
56~QLSZ9	15	27	15	31		32300	80030	30	1	2	4
China_Tibet_Rangjun_C5150	11	17	15	59		29300	89800	28	2		
223~CSP141	15	27	15	43		31100	97200	28	1	2	
223~CSP142	15	27	15	43		31100	97200	28	1	2	
35~SDLG1	15	27	15	81		32390	80030	30	1	2	
35~SDLG11	15	27	15	81		32390	80030	30	1	2	
35~SDLG12	15	27	15	81		32390	80030	30	1	2	
35~SDLG13	15	27	15	81		32390	80030	30	1	2	
35~SDLG15	15	27	15	81		32390	80030	30	1	2	
35~SDLG16	15	27	15	81		32390	80030	30	1	2	4
35~SDLG17	15	27	15	81		32390	80030	30	1	2	
35~SDLG18	15	27	15	81		32390	80030	30	1	2	
35~SDLG19	15	27	15	81		32390	80030	30	1	2	
35~SDLG3	15	27	15	81		32390	80030	30	1	2	
35~SDLG5	15	27	15	81		32390	80030	30	1	2	
35~SDLG6	15	27	15	81		32390	80030	30	1	2	4
35~SDLG8	15	27	15	81		32390	80030	30	1	2	
China_Tibet_SdingChung_C5417	15	27	15	57		30000	83000	28	1	2	0
China_Tibet_Shigou_CSP130	7	12	15	77		29600	91000	28	3	0	3
China_Tibet_Sila_C403	15	27	15	42		28900	85300	28	1	2	
China_Tibet_Tingcun_C3430	15	27	15	5		28400	90700	28	1	2	0
224~C1036	15	27	15	17		31600	97100	28	1	2	0
224~C1037	15	27	15	83		31600	97100	28	1	2	
China_Tibet_Yusa_C5145	15	27	15	31		29200	91800	28	1	2	7
225~C5184	11	17	15	24		28800	85000	28	2		7
225~C5185	11	17	15	24		28800	85000	28	2		3
121~XZ3467	2	2	15	7		36840	119390	23	1	2	
121~XZ3468	2	2	15	17		36840	119390	23	1	2	
121~XZ3469	2	2	15	31		36840	119390	23	1	2	
121~XZ3471	2	2	15	7		36840	119390	23	1	2	
121~XZ5197	2	2	15	7		36840	119390	23	1	2	
China_Xinjiang_Abusanteer_Antiquity_C4140	13	20	15	84		43810	80810	31	1	2	6
146~C4127	13	20	15	31		43810	80810	31	1	2	
146~C4132	13	20	15	72		43810	80810	31	1	2	
146~C4272	13	20	15	72		43810	80810	31	1	2	6
146~C4273	13	20	15	72		43810	80810	31	1	2	10
China_Xinjiang_Axile_IA_C3362	13	20	15	31		43540	83280	31	1	2	
China_Xinjiang_Ayousaigoukou_Historical_C1661	10	18	15	85		43540	83270	31	3	0	11
China_Xinjiang_Baiyanghe_Historical_C3619	10	18	15	73		43760	89260	31	3	0	
China_Xinjiang_Baiyanghe_IA-1_C3616	13	20	15	70		43760	89260	31	1	2	
China_Xinjiang_Baiyanghe_IA-2_C3617	13	20	15	31		43760	89260	31	1	2	0
China_Xinjiang_Bolati_IA_C1708	13	20	15	86		47700	86870	31	1	2	
122~C3312	13	20	15	30		43800	82510	31	1	2	8
122~C3314	13	20	15	31		43800	82510	31	1	2	
122~C3315	13	20	15	38		43800	82510	31	1	2	
122~C3317	13	20	15	30		43800	82510	31	1	2	
122~C3318	13	20	15	81		43800	82510	31	1	2	
China_Xinjiang_ChaganguoleChagangole_IA_C2042	13	20	15	26		46480	90750	31	1	2	
226~C790	13	20	15	7		43600	82460	31	1	2	11
226~C791	13	20	15	7		43600	82460	31	1	2	
China_Xinjiang_Eminhuojierte_IA_C4255	13	20	15	7		46390	83830	31	1	2	11
China_Xinjiang_G218_Historic_C3326	10	18	15	77		43800	82510	31	3	0	
104~C387	11	17	15	75		36970	79940	31	2	3	0
104~C388	11	17	15	75		36970	79940	31	2	3	7
104~C389	11	17	15	75		36970	79940	31	2	3	
104~C390	11	17	15	75		36970	79940	31	2	3	0
104~C392	11	17	15	75		36970	79940	31	2	3	7
104~C393	11	17	15	75		36970	79940	31	2	3	
73~C1192	13	20	15	7		37770	75220	31	1	2	6
73~C1197	13	20	15	7		37770	75220	31	1	2	
73~C1203	13	20	15	7		37770	75220	31	1	2	
73~C1207	13	20	15	7		37770	75220	31	1	2	
73~C1212	13	20	15	7		37770	75220	31	1	2	5
73~C1220	13	20	15	7		37770	75220	31	1	2	6
73~C1227	13	20	15	7		37770	75220	31	1	2	
73~C1230	13	20	15	7		37770	75220	31	1	2	
China_Xinjiang_Jirentaigoukou_Antiquity_C1370	13	20	15	84		43790	82640	31	1	2	
179~C1358	13	20	15	26		43790	82640	31	1	2	
179~C1359	13	20	15	31		43790	82640	31	1	2	
179~C1369	13	20	15	31		43790	82640	31	1	2	
China_Xinjiang_Jirentaigoukou_IA_C1362	13	20	15	31		43790	82640	31	1	2	11
227~C1650	13	20	15	87		43220	81840	31	1	2	
227~C1655	13	20	15	86		43220	81840	31	1	2	
China_Xinjiang_Kafulang_Historical_C4149	10	18	15	88		43910	82080	31	3	0	
228~C1705	13	20	15	26		47700	86870	31	1	2	
228~C1706	13	20	15	26		47700	86870	31	1	2	3
China_Xinjiang_Keqikesubutai_Historical_C4150	11	17	15	18		43910	82080	31	2	3	
229~C1670	13	20	15	87		43080	81520	31	1	2	
229~C1673	13	20	15	31		43080	81520	31	1	2	
China_Xinjiang_Liushui_IA_C1235	13	20	15	17		36460	81950	31	1	2	6
China_Xinjiang_Sahaxibei_IA_C3365	13	20	15	40		43540	83280	31	1	2	9
230~C1678	13	20	15	31		42450	81500	31	1	2	11
230~C1679	13	20	15	31		42450	81500	31	1	2	11
123~C3345	13	20	15	40		47440	85870	31	1	2	
123~C3350	13	20	15	40		47440	85870	31	1	2	
123~C3351	13	20	15	40		47440	85870	31	1	2	
123~C3352	13	20	15	40		47440	85870	31	1	2	
123~C3353	13	20	15	40		47440	85870	31	1	2	
China_Xinjiang_Tielieketesai_IA-1_C3354	13	20	15	31		43430	83260	31	1	2	12
China_Xinjiang_Tielieketesai_IA-2_C3356	13	20	15	38		43430	83260	31	1	2	13
180~C4278	13	20	15	26		43830	82800	31	1	2	
180~C4279	13	20	15	26		43830	82800	31	1	2	
180~C4280	13	20	15	26		43830	82800	31	1	2	
124~C1633	13	20	15	26		43830	82720	31	1	2	4
124~C1635	13	20	15	26		43830	82720	31	1	2	
124~C1636	13	20	15	26		43830	82720	31	1	2	
124~C1640	13	20	15	26		43830	82720	31	1	2	
124~C4283	13	20	15	26		43830	82720	31	1	2	6
181~C846	13	20	15	7		43220	81840	31	1	2	
181~C847	13	20	15	7		43220	81840	31	1	2	
181~C851	13	20	15	7		43220	81840	31	1	2	
China_Xinjiang_Xianshuiquangucheng_Antiquity_C2032	13	20	15	84		41340	86260	31	1	2	9
China_Xinjiang_Xikakandasayi_Historical_C795	11	17	15	82		41760	86150	31	2	3	3
China_Xinjiang_Zeketai_IA_C3361	13	20	15	70		43540	83280	31	1	2	11
92~C3652	13	20	15	71		38270	85330	31	1	2	9
92~C3671	13	20	15	81		38270	85330	31	1	2	9
92~C812	13	20	15	26		38270	85330	31	1	2	
92~C814	13	20	15	81		38270	85330	31	1	2	
92~C830	13	20	15	81		38270	85330	31	1	2	9
92~C833	13	20	15	81		38270	85330	31	1	2	9
92~C837	13	20	15	87		38270	85330	31	1	2	9
231~JHC20	6	10	15	37		26470	99920	29	0	1	
231~JHC28	6	10	15	14		26470	99920	29	0	1	0
China_Yunnan_Jicha_BA_JichaM52	2	2	15	7		27340	99100	16	1	2	
China_Zibo_HouLi_Shang_HL4786	6	10	15	28		36830	118390	23	0	1	
105~TL4770	2	2	15	7		36900	118250	23	1	2	
105~TL4772	2	2	15	7		36900	118250	23	1	2	
105~TL4775	4	4	15	82		36900	118250	23	2	3	
105~TL4776	2	2	15	7		36900	118250	23	1	2	
105~TL5192	2	2	15	7		36900	118250	23	1	2	
105~TL5193	2	2	15	7		36900	118250	23	1	2	
182~YX4793	2	2	15	7		36860	117880	23	1	2	
182~YX5194	2	2	15	7		36860	117880	23	1	2	
182~YX5196	2	2	15	31		36860	117880	23	1	2	
Henan_Wadian_G11-1	6	10	15	33		34170	113470	21	0	1	
Henan_Wadian_M13_WD	6	10	15	33		34170	113470	21	0	1	0
Henan_Wadian_M21_Wd	6	10	15	33		34170	113470	21	0	1	3
Henan_Wadian_M8_WD	6	10	15	33		34170	113470	21	0	1	
234~M1	6	10	15	50		34460	113030	21	0	1	
Henan_Wangchenggang_M63_WCG	6	10	15	50		34460	113030	21	0	1	0
234~M67-1	6	10	15	50		34460	113030	21	0	1	
Henan_Wangchenggang_M71_wcg	6	10	15	9		34460	113030	21	0	1	
Henan_Wangchenggang_M77_wcg	6	10	15	50		34460	113030	21	0	1	0
Henan_Yuzhuang_M31_Yz	6	10	15	33		33990	113310	21	0	1	
Henan_Yuzhuang_M64XR_merge	6	10	15	46		33990	113310	21	0	1	
Henan_Yuzhuang_M91_Yz	6	10	15	33		33990	113310	21	0	1	
130~I13882	3	28	49	28		35550	140160	5	0	1	
130~I13883	9	15	49	4		35550	140160	5	1	2	4
130~I13884	3	28	49	66		35550	140160	5	0	1	
130~I13885	3	28	49	89		35550	140160	5	0	1	
130~I13886	3	28	49	10		35550	140160	5	0	1	4
Japan_Honshu_EarlyJomon_JpFu1	3	28	49	55		34590	133770	11	0	1	
235~JpKo13	3	28	49	27		35720	139960	11	0	1	
235~JpKo2	3	28	49	68		35720	139960	11	0	1	
Japan_Ikawazu_Jomon_IK002	9	15	49	43		35020	137290	32	1	2	
186~JpIw31	14	29	49	21		36620	136700	11	2	3	
186~JpIw32	14	29	49	20		36620	136700	11	2	3	0
186~JpIw33	14	29	49	25		36620	136700	11	2	3	
236~NAG019	9	15	49	42		24890	125280	33	1	2	
236~NAG038	9	15	49	17		24890	125280	33	1	2	
Japan_Shikoku_LateJoman_JpHi01	3	28	49	41		32960	132560	11	0	1	
Japan_SoyaSub_HG_Jomon_I6341	3	28	49	89		45370	141030	5	0	1	4
Kazakhstan_Andronovo_DA231	12	19	23	90		52490	76840	12	0	1	
Kazakhstan_BA_I3770	12	19	23	8		50220	81840	15	0	1	11
48~BRE017	11	17	23	75		49340	86350	34	2	3	
48~BRE018	11	17	23	75		49340	86350	34	2	3	
48~BRE019	11	17	23	75		49340	86350	34	2	3	
48~BRE020	11	17	23	75		49340	86350	34	2	3	
48~BRE022	11	17	23	75		49340	86350	34	2	3	
48~BRE023	11	17	23	75		49340	86350	34	2	3	
48~BRE024	11	17	23	75		49340	86350	34	2	3	
48~BRE025	11	17	23	75		49340	86350	34	2	3	
48~BRE026	11	17	23	75		49340	86350	34	2	3	
48~BRE030	11	17	23	75		49340	86350	34	2	3	
48~BRE031	11	17	23	75		49340	86350	34	2	3	
187~BOT14	12	19	23	91		53300	67650	8	0	1	9
187~BOT15	12	19	23	92		53300	67650	8	0	1	
187~BOT2016	12	19	23	54		53300	67650	8	0	1	
Kazakhstan_EarlyMedieval_Karluk-1_DA222	10	16	23	88		43070	68250	12	3	0	12
237~KKB001	10	16	23	73		49210	84510	35	3	0	12
237~KKB002	11	17	23	59		49210	84510	35	2	3	11
Kazakhstan_EarlySarmatian_I11537	13	20	23	40		50670	57720	15	1	2	11
238~I3447	12	19	23	65		45130	79360	15	0	1	
238~NEO57	12	19	23	46		52170	64530	36	0	1	
239~NEO902	13	20	23	39		52430	76840	36	1	2	6
Kazakhstan_EIA_Saka_NUL001	13	20	23	83		44490	78280	35	1	2	
239~SRK001	13	20	23	83		49210	75170	35	1	2	
36~AKB001	13	20	23	93		48940	74760	35	1	2	11
36~BIR010	13	20	23	31		51140	75720	35	1	2	6
36~BKT001	13	20	23	83		47410	74770	35	1	2	11
36~DA14	13	20	23	40		49120	75190	35	1	2	
36~DA15	13	20	23	40		48480	74420	35	1	2	11
36~KKM001	13	20	23	40		48940	79270	35	1	2	11
36~KSH001	13	20	23	83		49120	75190	35	1	2	
36~KYZ001	13	20	23	72		50420	75910	35	1	2	11
36~KYZ002	13	20	23	83		50420	75910	35	1	2	
36~KZL001	13	20	23	40		48280	75360	35	1	2	
36~TAL003	13	20	23	40		49100	75840	35	1	2	11
36~TAL005	13	20	23	83		49100	75840	35	1	2	3
36~WAR001	13	20	23	40		48430	74460	35	1	2	6
240~EBA1	12	19	23	14		51630	74660	8	0	1	
240~EBA2	12	19	23	13		52630	76730	8	0	1	
Kazakhstan_GoldenHorde_DA28	10	16	23	62		43070	68250	12	3	0	3
Kazakhstan_Hun_Nomad_Sarmatian_DA27	11	17	23	19		52840	62890	12	2		
33~BRE003	13	20	23	71		49340	86350	35	1	2	
33~BRE004	11	17	23	75		49340	86350	35	2	3	6
33~BRE005	13	20	23	71		49340	86350	35	1	2	6
33~BRE006	11	17	23	75		49340	86350	35	2	3	
33~BRE009	13	20	23	71		49340	86350	35	1	2	
33~BRE010	13	20	23	30		49340	86350	35	1	2	
33~BRE011	11	17	23	82		49340	86350	35	2	3	6
33~BRE012	13	20	23	71		49340	86350	35	1	2	
33~BRE013	13	20	23	94		49340	86350	35	1	2	6
33~BRV001	13	20	23	70		53050	70180	35	1	2	
33~I3451	13	20	23	43		45130	79370	15	1	2	
33~IS2	13	20	23	83		50280	81420	37	1	2	6
Kazakhstan_IA_Korgantas-1_BDY001	13	20	23	26		49330	75120	35	1	2	
Kazakhstan_IA_Korgantas-3_BDY003	13	20	23	30		49330	75120	35	1	2	11
Kazakhstan_IA_Nomad_DA129	13	20	23	86		43140	76230	12	1	2	11
152~CSP002	13	20	23	17		44490	78270	35	1	2	
152~CSP003	13	20	23	42		44490	78270	35	1	2	
152~CSP004	13	20	23	86		44490	78270	35	1	2	11
152~DA221	13	20	23	40		43180	76410	12	1	2	6
79~AIG002	13	20	23	86		44360	51340	35	1	2	11
79~AIG003	13	20	23	31		44360	51340	35	1	2	
79~AIG006	13	20	23	86		44360	51340	35	1	2	
79~BSB001	13	20	23	83		50650	57170	35	1	2	
79~BSB002	13	20	23	39		50650	57170	35	1	2	
79~KBU001	13	20	23	39		50540	57450	35	1	2	
79~KBU002	13	20	23	39		50540	57450	35	1	2	
79~KBU003	13	20	23	39		50540	57450	35	1	2	13
33~SGZ001	13	20	23	31		49240	54450	35	1	2	
33~SGZ002	13	20	23	86		49240	54450	35	1	2	
241~ESZ001	13	20	23	83		49520	77820	35	1	2	11
241~ESZ002	13	20	23	83		49520	77820	35	1	2	
Kazakhstan_IA_ZevakinoChilikta-2_Ze6b	13	20	23	93		50220	81840	37	1	2	
131~DA121	11	17	23	82		42790	68310	12	2	3	
131~DA123	13	20	23	94		42790	68310	12	1	2	
131~DA125	13	20	23	94		42790	68310	12	1	2	14
131~DA206	13	20	23	94		41420	68800	12	1	2	11
131~DA226	13	20	23	94		41420	68800	12	1	2	
Kazakhstan_Kangju-1_DA229	13	20	23	58		42460	69700	12	1	2	11
Kazakhstan_Karluk-2_DA230	10	16	23	80		43070	68250	12	3	0	12
Kazakhstan_Kimak_DA87	11	17	23	59		52640	76710	12	2	3	9
Kazakhstan_KipchakPeriod-2_DA23	10	16	23	52		52690	62650	12	3	0	3
66~I11501	12	19	23	92		49490	58510	15	0	1	
66~I11531	12	19	23	95		49490	58510	15	0	1	
66~I11732	12	19	23	96		49490	58510	15	0	1	
66~I11734	12	19	23	96		49490	58510	15	0	1	6
66~I26227	12	19	23	96		49490	58510	38	0	1	
66~I26230	12	19	23	96		49490	58510	38	0	1	9
66~I26231	12	19	23	96		49490	58510	38	0	1	6
66~I26235	12	19	23	96		49490	58510	38	0	1	
66~I26302	12	19	23	96		49490	58510	38	0	1	6
Kazakhstan_LateSaka_Wusun_DA201	13	20	23	38		43220	77850	12	1	2	
Kazakhstan_LateSarmatian_I11540	13	20	23	94		50450	57040	15	1	2	11
110~I3753	12	19	23	45		50220	81840	15	0	1	
110~I3769	12	19	23	47		43370	76580	15	0	1	
110~I3772	12	19	23	6		50220	81840	15	0	1	
110~I3977	12	19	23	45		50220	81840	15	0	1	9
110~I4267	12	19	23	36		50220	81840	15	0	1	11
110~I4295	12	19	23	37		50220	81840	15	0	1	11
Kazakhstan_LBA_Tasmola_KZL004	12	19	23	49		48280	75360	35	0	1	
Kazakhstan_LIA_Elite_Hun_KRY001	11	17	23	18		50470	57060	35	2	3	11
188~KNT001	11	17	23	75		41420	68800	35	2	3	15
188~KNT002	11	17	23	75		41420	68800	35	2	3	
188~KNT003	11	17	23	75		41420	68800	35	2	3	12
153~I11538	12	19	23	97		50670	57720	15	0	1	
153~I11735	12	19	23	66		50770	49340	15	0	1	
153~I11737	12	19	23	32		50770	49340	15	0	1	
153~I6708	12	19	23	32		48830	83910	15	0	1	3
Kazakhstan_Medieval_KLK002	10	16	23	98		45650	80240	35	3	0	3
132~DA124	11	17	23	59		43370	77440	12	2	3	12
132~DA128	10	16	23	79		43520	77760	12	3	0	
132~DA93	10	16	23	60		43070	68250	12	3		9
132~DA94	10	16	23	88		43070	68250	12	3		
132~NEO901	11	17	23	60		52430	76840	36	2	3	
80~I6789	12	19	23	41		50090	74440	15	0	1	11
80~I6790	12	19	23	50		50090	74440	15	0	1	
80~I6791	12	19	23	99		50090	74440	15	0	1	
80~I6793	12	19	23	99		50090	74440	15	0	1	11
80~I6794	12	19	23	50		50090	74440	15	0	1	11
80~I6796	12	19	23	41		50090	74440	15	0	1	
80~I6797	12	19	23	50		50090	74440	15	0	1	
80~I6799	12	19	23	50		49120	75810	15	0	1	11
242~I6788	12	19	23	99		52610	62690	15	0	1	
242~I6800	12	19	23	99		52610	62690	15	0	1	
Kazakhstan_MLBA_Bylkyldak_I6707	12	19	23	90		49710	73880	15	0	1	
189~I10110	12	19	23	37		50820	75600	15	0	1	
189~I10111	12	19	23	48		50820	75600	15	0	1	11
189~I10112	12	19	23	51		50820	75600	15	0	1	11
4~I0507	12	19	23	99		45130	79360	15	0	1	
4~I10140	12	19	23	100		46970	80030	15	0	1	
4~I1931	12	19	23	29		45130	79360	15	0	1	
4~I3448	12	19	23	50		45130	79360	15	0	1	
4~I3763	12	19	23	90		50220	81840	15	0	1	11
4~I3788	12	19	23	100		42690	73120	15	0	1	
4~I3861	12	19	23	50		42690	73120	15	0	1	
4~I3864	12	19	23	100		49630	50760	15	0	1	
4~I4262	12	19	23	41		48780	76450	15	0	1	11
4~I4263	12	19	23	99		48780	76450	15	0	1	11
4~I4264	12	19	23	100		46970	80030	15	0	1	
4~I4265	12	19	23	51		46970	80030	15	0	1	11
4~I4318	12	19	23	99		48740	77000	15	0	1	
4~I4321	12	19	23	51		46950	79990	15	0	1	
4~I4322	12	19	23	51		46950	79990	15	0	1	
4~I4773	12	19	23	51		46970	80030	39	0	1	
4~I4774	12	19	23	51		46970	80030	15	0	1	11
4~I4776	12	19	23	99		48740	77000	15	0	1	
4~I4779	12	19	23	99		48740	77000	15	0	1	
4~I4782	12	19	23	97		46950	79990	15	0	1	
4~I4783	12	19	23	90		46950	79990	15	0	1	11
4~I4789	12	19	23	51		42690	73120	15	0	1	
4~I4790	12	19	23	48		42690	73120	15	0	1	11
4~I7060	12	19	23	90		42690	73120	15	0	1	
4~NEO899	12	19	23	10		52630	76730	36	0	1	
4~NEO900	12	19	23	69		52430	76840	36	0	1	
4~NEO904	12	19	23	32		51650	74650	36	0	1	
Kazakhstan_MLBA1_I4323	12	19	23	97		43250	77810	15	0	1	
243~I3767	12	19	23	50		47780	72010	15	0	1	11
243~I4787	12	19	23	89		50210	55960	15	0	1	11
Kazakhstan_MLBA2-2_I4794	12	19	23	90		50210	55960	15	0	1	12
244~DA177	11	17	23	82		52020	77190	12	2		
244~DA95	11	17	23	82		52620	76750	12	2	3	5
245~I0562	13	20	23	39		49340	86350	37	1	2	
245~I0563	13	20	23	39		49340	86350	37	1	2	11
154~DA11	13	20	23	83		50890	73880	12	1	2	
154~DA13	13	20	23	40		49100	75840	12	1	2	11
154~DA130	13	20	23	26		43370	77430	12	1	2	
154~DA16	13	20	23	40		48490	74430	12	1	2	11
190~DA202	13	20	23	7		46040	53440	39	1	2	
190~DA26	13	20	23	39		52180	64540	12	1	2	
190~DA30	13	20	23	44		51560	64710	12	1	2	16
Kazakhstan_Turkic_DA89	11	17	23	59		43070	68250	12	2	3	
Kazakhstan_TurkicPeriod_DA228	11	17	23	21		43070	68250	12	2	3	1
Kazakhstan_Wusun_DA220	13	20	23	26		43220	77850	12	1	2	
133~BB.K.1	13	20	10	26		42430	76220	40	1	2	
133~BB.K.10.1	13	20	10	26		42430	76220	40	1	2	
133~BB.K.11	13	20	10	26		42430	76220	40	1	2	
133~BB.K.14	13	20	10	26		42430	76220	40	1	2	
133~BB.K.15	13	20	10	26		42430	76220	40	1	2	
Kyrgyzstan_EBA_MLBA_Andronovo_I11526	12	19	10	14		41430	75890	15	0	1	6
155~CHK003	13	20	10	40		42490	78380	35	1	2	
155~CHK005	13	20	10	38		42490	78380	35	1	2	
155~KEN001	13	20	10	26		42200	75520	35	1	2	12
155~KEN002	13	20	10	87		42200	75520	35	1	2	
191~DA116	10	16	10	101		42070	76970	12	3	0	
191~DA118	10	16	10	52		42070	76970	12	3	0	
191~DA99	10	16	10	101		42070	76970	12	3	0	
Kyrgyzstan_MLBA_Andronovo_I11527	12	19	10	8		41430	75890	15	0	1	12
134~ALN003	13	20	10	94		41410	71500	35	1	2	6
134~ALN005	11	17	10	82		41410	71500	35	2	3	
134~ALN006	13	20	10	7		41410	71500	35	1	2	
134~ALN008	13	20	10	94		41410	71500	35	1	2	8
134~ALN009	13	20	10	94		41410	71500	35	1	2	
27~DA100	11	17	10	82		42160	77410	12	2	3	11
27~DA101	13	20	10	75		42160	77410	12	1	2	11
27~DA104	13	20	10	58		42160	77410	12	1	2	
27~DA385	11	17	10	24		41500	75790	12	2	3	11
27~DA52	11	17	10	24		41430	75330	12	2	3	11
27~DA65	11	17	10	19		41500	75790	12	2	3	8
27~DA66	11	17	10	24		41500	75790	12	2	3	
27~DA68	11	17	10	21		41500	75790	12	2	3	
27~DA69	11	17	10	19		41500	75790	12	2	3	
27~DA72	11	17	10	18		41500	75790	12	2	3	
27~DA73	11	17	10	82		41500	75790	12	2	3	6
27~DA74	11	17	10	19		41500	75790	12	2	3	6
27~DA80	11	17	10	82		41500	75790	12	2	3	
27~DA82	13	20	10	84		41620	74990	12	1	2	
27~DA96	11	17	10	82		42160	77410	12	2	3	6
82~DA47	13	20	10	38		41430	75330	12	1	2	6
82~DA48	13	20	10	26		41430	75330	12	1	2	11
82~DA49	13	20	10	26		41430	75330	12	1	2	
82~DA50	13	20	10	39		41430	75330	12	1	2	
82~DA51	13	20	10	31		41430	75330	12	1	2	
82~DA55	13	20	10	70		41430	75330	12	1	2	
82~DA57	13	20	10	38		41500	75800	12	1	2	12
82~DA58	13	20	10	38		41500	75800	12	1	2	12
Kyrgyzstan_Turkic_DA86	11	17	10	24		42070	76970	12	2	3	6
192~NOM001	11	22	9	59		47450	103150	14	2	3	11
192~OLN012	10	23	9	98		47110	102080	14	3		
192~TSB001	11	22	9	59		47110	102080	14	2	3	12
193~DEE001	10	23	9	62		48600	101940	14	3	0	
193~KGK001	10	23	9	79		47550	102640	14	3	0	
193~KNU001	10	23	9	79		48090	100540	14	3	0	
Mongolia_Arkhangai_XiongnuPeriod_EarlyMedieval-2_BUR002	13	26	9	84		47800	102360	14	1	2	8
156~TUH002	13	26	9	84		47800	102360	14	1		12
156~TUK001	11	22	9	82		47800	102360	14	2	3	
156~TUK002	13	26	9	84		47800	102360	14	1		0
156~TUK003	13	26	9	84		47800	102360	14	1	2	
194~HUD001	13	26	9	70		47830	101710	14	1	2	
194~NAI001	13	26	9	70		48590	101860	14	1	2	12
194~SOL001	13	26	9	70		47740	101770	14	1	2	
Mongolia_Arkhangai_XiongnuPeriod-1_BUR003	13	26	9	71		47800	102360	14	1	2	11
246~BUR001	13	26	9	70		47800	102360	14	1	2	
246~BUR004	13	26	9	71		47800	102360	14	1	2	
Mongolia_Bayankhongor_EBA_SHT001	12	24	9	102		46310	100760	14	0	1	9
157~ZAA001	10	23	9	98		47850	104050	14	3	0	
157~ZAA003	10	23	9	52		47850	104050	14	3		
157~ZAA004	10	23	9	98		47850	104050	14	3	0	3
157~ZAA005	10	23	9	52		47850	104050	14	3	0	12
247~ZAA002	11	22	9	25		47850	104050	14	2		3
247~ZAA007	11	22	9	59		47850	104050	14	2	3	
Mongolia_Bulgan_LateMedieval_ULA001	10	23	9	52		47930	104520	14	3	0	12
Mongolia_C_Afanasievo2-1_SHT002	12	24	9	67		46310	100760	5	0	1	17
Mongolia_CenterWest_LBA-5_I6367	12	24	9	37		48680	88380	5	0	1	0
195~BAU001	10	23	9	77		49310	105910	14	3	0	
195~BRL001	10	23	9	77		49310	105910	14	3	0	
195~BRL002	10	23	9	77		49310	105910	14	3	0	
97~TSA001	10	23	9	79		49140	114880	14	3	0	3
97~TSA002	10	23	9	79		49140	114880	14	3	0	3
97~TSA003	10	23	9	79		49140	114880	14	3	0	3
97~TSA005	10	23	9	79		49140	114880	14	3	0	5
97~TSA006	10	23	9	79		49140	114880	14	3	0	
97~TSA007	10	23	9	79		49140	114880	14	3	0	
97~UGO001	10	23	9	79		47900	112940	14	3	0	
Mongolia_Dundgovi_LateMedieval_ZAM002	10	23	9	79		45530	104070	14	3	0	4
248~I12978	12	24	9	103		46120	91570	5	0	1	9
248~YAG001	12	24	9	103		46120	91570	5	0	1	18
Mongolia_EIA_Pazyryk-6_I6263	13	25	9	26		48680	88380	5	1	2	
57~CHN001	13	25	9	39		50000	92030	5	1	2	11
57~CHN008	13	25	9	26		50000	92030	5	1	2	11
57~CHN012	13	25	9	26		50000	92030	5	1	2	11
57~I6230	13	25	9	81		50000	92030	5	1	2	6
57~I6232	13	25	9	31		50000	92030	5	1	2	6
57~I6356	13	25	9	31		50000	92030	5	1	2	6
57~I7022	13	25	9	31		50000	92030	5	1	2	6
57~I7023	13	25	9	31		50000	92030	5	1	2	
57~I7024	13	25	9	31		50000	92030	5	1	2	
57~I7030	13	25	9	31		50000	92030	5	1	2	11
Mongolia_EIA-2_I6364	13	25	9	5		45390	90800	5	1	2	
Mongolia_EIA-5_I13965	13	25	9	31		48680	88380	5	1	2	
Mongolia_IA_Xianbei_I13175	11	22	9	19		45390	90800	5	2		9
249~GD1-1	11	22	9	21		47020	109060	41	2		
249~GD2-4	11	22	9	21		47020	109060	41	2		4
250~GD1-3	10	23	9	73		47020	109060	41	3	0	12
250~GD2-2	10	23	9	88		47020	109060	41	3	0	
112~CHD001	10	23	9	79		47270	110530	14	3	0	
112~RAH001	10	23	9	79		47220	108970	14	3	0	
112~TK4-2	10	23	9	77		47170	109020	41	3	0	3
112~TK4-5	10	23	9	77		47170	109020	41	3	0	3
112~TK5-2	10	23	9	62		47170	109020	41	3	0	3
112~TK5-8	10	23	9	77		47170	109020	41	3	0	
Mongolia_Khentii_XiongnuPeriod_DUU001	13	26	9	44		47400	109810	14	1	2	
Mongolia_Khovd_EarlyMedieval_ULI002	11	22	9	59		45860	91930	14	2	3	12
196~KHL001	10	23	9	79		46690	92790	14	3	0	
196~KHO001	10	23	9	101		47350	91960	14	3	0	12
196~TAH002	10	23	9	79		47060	91840	14	3	0	4
197~BER002	12	24	9	47		47060	91840	14	0	1	5
197~SBG001	12	24	9	49		47060	91840	14	0	1	6
197~ULI003	12	24	9	36		45860	91930	14	0	1	
Mongolia_Khovd_XiongnuPeriod_TAK001	13	26	9	70		47400	92100	14	1		
198~KHV002	10	23	9	79		51460	100700	14	3	0	5
198~MRI001	10	23	9	79		49440	101460	14	3	0	3
198~UUS002	10	23	9	77		49660	99930	14	3	0	6
Mongolia_Khovsgol_XiongnuPeriod_AST001	13	26	9	38		49270	101500	14	1	2	
Mongolia_Khovsgol_XiongnuPeriod_LateMedieval-2_SKT002	13	26	9	30		49160	101420	14	1		9
135~SKT001	13	26	9	38		49160	101420	14	1	2	
135~SKT003	13	26	9	38		49160	101420	14	1	2	
135~SKT008	13	26	9	38		49160	101420	14	1	2	6
135~SKT009	13	26	9	38		49160	101420	14	1	2	11
135~SKT010	13	26	9	26		49160	101420	14	1	2	
251~SKT005	13	26	9	38		49160	101420	14	1	2	9
251~SKT007	13	26	9	38		49160	101420	14	1		6
199~I12976	12	24	9	29		49360	88710	5	0	1	
199~I7033	12	24	9	36		50000	92030	5	0	1	11
199~ULI001	13	25	9	37		45350	90850	5	1	2	11
113~BAZ001	10	23	9	79		43200	101040	14	3	0	
113~ERD001	10	23	9	79		43200	101040	14	3	0	
113~GAN002	10	23	9	79		43150	102130	14	3		
113~GUN002	10	23	9	79		42910	105520	14	3		
113~IKU001	10	23	9	79		43000	105490	14	3	0	
113~SHA001	10	23	9	79		44080	103610	14	3	0	3
252~NRC001	10	23	9	79		47200	102810	14	3	0	
252~SHU002	10	23	9	101		46910	102770	14	3	0	11
Mongolia_Selenge_EarlyMedieval_UGU001	11	22	9	61		49250	105380	14	2	3	12
136~BRG001	10	23	9	79		49220	104880	14	3	0	
136~BRG002	10	23	9	79		49220	104880	14	3	0	
136~BRG005	10	23	9	79		49220	104880	14	3	0	
136~KRN001	10	23	9	79		49740	106670	14	3	0	3
136~KRN002	10	23	9	79		49740	106670	14	3		
253~UGU006	11	22	9	18		49250	105380	14	2	3	17
253~UGU011	11	22	9	18		49250	105380	14	2	3	
58~DAS001	10	23	9	79		45350	113860	14	3	0	3
58~GTO001	10	23	9	79		45220	114020	14	3		
58~KHN001	10	23	9	79		46950	112060	14	3	0	3
58~KNN001	10	23	9	79		46950	112060	14	3		0
58~SHG001	10	23	9	79		46370	113490	14	3	0	3
58~SHG002	10	23	9	79		46370	113490	14	3	0	5
58~SHG003	10	23	9	79		46370	113490	14	3	0	3
58~SHR001	10	23	9	79		46970	112050	14	3	0	0
58~ULN011	10	23	9	79		46770	111600	14	3		0
58~ZAY001	10	23	9	79		46950	112060	14	3		0
Mongolia_Sukhbaatar_XiongnuPeriod_BRU001	13	26	9	70		45910	115370	14	1		17
254~TAV005	11	22	9	25		45360	113140	14	2		9
254~TAV011	11	22	9	25		45360	113140	14	2	3	11
Mongolia_Tov_EarlyMedieval_TUM001	11	22	9	59		47960	104640	14	2		
158~ARG001	10	23	9	79		47870	105250	14	3	0	11
158~ARG002	10	23	9	79		47870	105250	14	3	0	
158~ARG003	10	23	9	79		47870	105250	14	3	0	3
158~BAY001	10	23	9	79		47720	106410	14	3	0	3
Mongolia_Ulaangom_EIA_Sagly-4_CHN016	13	25	9	39		50000	92030	14	1	2	6
Mongolia_Uvs_EIA_Sagly-4_CHN003	13	25	9	26		50000	92030	5	1	2	6
255~CHN006	11	22	9	20		50000	92030	14	2	3	
255~CHN015	11	22	9	20		50000	92030	14	2	3	
98~10203	14	21	27	18		35240	128880	42	2	3	4
98~10204	14	21	27	18		35240	128880	42	2	3	1
98~10207	14	21	27	18		35240	128880	42	2	3	
98~10209	14	21	27	18		35240	128880	42	2	3	
98~10210	14	21	27	18		35240	128880	42	2	3	
98~3420	14	21	27	18		35220	128810	42	2	3	
98~3421	14	21	27	18		35240	128880	42	2	3	
Russia_Afanasievo_RISE510	1	1	47	34		54360	90920	13	0	1	
45~I1829	1	1	47	96		50550	86590	15	0	1	
45~I2071	1	1	47	95		51500	85970	15	0	1	18
45~I25159	1	1	47	12		51170	86110	38	0	1	
45~I26089	1	1	47	104		50810	85930	38	0	1	18
45~I5269	1	1	47	96		50760	85560	39	0	1	18
45~I5270	1	1	47	102		50760	85560	15	0	1	18
45~I5271	1	1	47	96		50760	85560	15	0	1	
45~I5272	1	1	47	46		50760	85560	15	0	1	
45~I5273	1	1	47	46		50750	85560	39	0	1	18
45~I5277	1	1	47	95		50760	85560	39	0	1	18
45~I5278	1	1	47	95		50750	85560	15	0	1	18
45~I5279	1	1	47	96		50750	85560	39	0	1	18
Russia_Altai_EIA_Afanasievo_I2069	1	1	47	102		50910	84810	39	0	1	
114~I32502	1	1	47	67		51170	86110	38	0	1	
114~I32619	1	1	47	67		51230	85890	38	0	1	18
114~I32819	1	1	47	95		50760	85560	38	0	1	9
114~I32821	1	1	47	95		50750	85560	38	0	1	
114~I32822	1	1	47	95		50780	85540	38	0	1	
114~I33646	1	1	47	95		51000	86240	38	0	1	9
200~RISE600	8	13	47	72		50210	85730	13	1	2	6
200~RISE601	8	13	47	72		50210	85730	13	1	2	6
200~RISE602	8	13	47	72		50620	86460	13	1	2	12
137~I11752	1	1	47	12		51310	83060	15	0	1	
137~I13812	1	1	47	46		51330	83050	38	0	1	18
137~I13813	1	1	47	46		51310	83060	38	0	1	18
137~I25160	1	1	47	12		51310	83060	38	0	1	
137~I25161	1	1	47	12		51310	83060	38	0	1	
39~I0994	1	1	47	105		53150	83820	7	0	1	3
39~I0995	1	1	47	106		53150	83820	7	0	1	3
39~I10965	1	1	47	107		53150	83820	7	0	1	
39~I11405	1	1	47	107		53150	83820	7	0	1	
39~I11748	1	1	47	107		53150	83820	7	0	1	
39~I11750	1	1	47	107		53150	83820	7	0	1	3
39~I11751	1	1	47	107		53150	83820	7	0	1	
39~I12323	1	1	47	108		53150	83820	7	0	1	6
39~I12627	1	1	47	108		53150	83820	7	0	1	
39~I12628	1	1	47	105		53150	83820	7	0	1	3
39~I13099	1	1	47	108		53150	83820	7	0	1	
39~I13260	1	1	47	108		53150	83820	7	0	1	
39~I13811	1	1	47	105		53150	83820	7	0	1	3
Russia_AltaiKrai_Medieval-2_RISE504	0	0	47	60		53460	85450	13	3	0	12
Russia_AltaiKrai_MLBA_I11214	1	1	47	51		53820	84610	15	0	1	
160~I11003	1	1	47	16		52720	84650	7	0	1	6
160~I12873	1	1	47	16		52720	84650	7	0	1	6
160~I12874	1	1	47	16		52720	84650	7	0	1	6
160~I13676	1	1	47	16		52720	84650	7	0	1	6
201~RISE500	1	1	47	100		53460	85450	13	0	1	
201~RISE503	1	1	47	100		53460	85450	13	0	1	
201~RISE505	1	1	47	99		53460	85450	13	0	1	
28~RISE515	1	1	47	69		53160	90210	8	0	1	
28~RISE662	1	1	47	32		53550	91030	8	0	1	6
28~RISE667	1	1	47	33		53160	90210	8	0	1	
28~RISE670	1	1	47	8		53160	90210	8	0	1	6
28~RISE671	1	1	47	33		53160	90210	8	0	1	
28~RISE672	1	1	47	32		53160	90210	8	0	1	6
28~RISE674	1	1	47	32		53160	90210	8	0	1	6
28~RISE675	1	1	47	13		53710	90360	8	0	1	18
28~RISE677	1	1	47	68		53720	90360	8	0	1	
28~RISE680	1	1	47	33		53710	90360	8	0	1	
28~RISE681	1	1	47	33		53710	90360	8	0	1	
28~RISE683	1	1	47	8		53710	90360	8	0	1	6
28~RISE684	1	1	47	15		53710	90360	8	0	1	
28~RISE685	1	1	47	33		53710	90360	8	0	1	
28~RISE719	1	1	47	33		54370	91510	8	0	1	6
Russia_Buryatia_XiongnuPeriod_IMA003	8	13	47	38		50500	106410	14	1		
14~b13-1	1	1	47	41		52900	60130	43	0	1	6
14~b22-1	1	1	47	41		52900	60130	43	0	1	6
14~b24-1	1	1	47	41		52900	60130	43	0	1	
14~b25-1	1	1	47	50		52900	60130	43	0	1	
14~b26-1	1	1	47	50		52900	60130	43	0	1	
14~b28-2	1	1	47	50		52900	60130	43	0	1	
14~b2a-2	1	1	47	11		52900	60130	43	0	1	
14~b30-1	1	1	47	41		52900	60130	43	0	1	6
14~b31-1	1	1	47	41		52900	60130	43	0	1	6
14~b32-1	1	1	47	50		52900	60130	43	0	1	6
14~b32-2	1	1	47	41		52900	60130	43	0	1	
14~b33-1	1	1	47	50		52900	60130	43	0	1	
14~b6-1	1	1	47	50		52900	60130	43	0	1	6
14~b8-1	1	1	47	50		52900	60130	43	0	1	
14~b8-2	1	1	47	50		52900	60130	43	0	1	
14~j15-1	1	1	47	50		52900	60130	43	0	1	
14~j3-1	1	1	47	50		52900	60130	43	0	1	6
14~j6-1	1	1	47	41		52900	60130	43	0	1	6
14~j9-1	1	1	47	41		52900	60130	43	0	1	
86~I19114	0	0	47	74		55850	61550	44	3	0	
86~I19115	0	0	47	98		55850	61550	44	3	0	5
86~I19116	0	0	47	98		55850	61550	44	3	0	5
86~I19117	0	0	47	73		55850	61550	44	3	0	5
86~I19118	0	0	47	74		55850	61550	44	3	0	19
86~I19119	0	0	47	74		55850	61550	44	3	0	5
86~I19120	0	0	47	74		55850	61550	44	3	0	5
86~I19121	0	0	47	98		55850	61550	44	3	0	5
6~I0938	1	1	47	11		52820	60470	15	0	1	
6~I0939	1	1	47	11		52820	60470	15	0	1	
6~I0942	1	1	47	11		52820	60470	15	0	1	
6~I0943	1	1	47	11		52820	60470	15	0	1	
6~I0984	1	1	47	9		52820	60470	15	0	1	11
6~I0986	1	1	47	11		52820	60470	15	0	1	
6~I0989	1	1	47	11		52820	60470	15	0	1	11
6~I1008	1	1	47	11		52820	60470	15	0	1	
6~I1011	1	1	47	11		52820	60470	15	0	1	11
6~I1012	1	1	47	11		52820	60470	15	0	1	
6~I1018	1	1	47	11		52820	60470	15	0	1	20
6~I1022	1	1	47	11		52820	60470	15	0	1	
6~I1024	1	1	47	11		52820	60470	15	0	1	
6~I1027	1	1	47	9		52820	60470	15	0	1	11
6~I1029	1	1	47	9		52820	60470	15	0	1	
6~I1053	1	1	47	11		52820	60470	39	0	1	11
6~I1060	1	1	47	11		52820	60470	15	0	1	
6~I1061	1	1	47	11		52820	60470	15	0	1	
6~I1062	1	1	47	11		52820	60470	15	0	1	
6~I1063	1	1	47	11		52820	60470	15	0	1	
6~I1064	1	1	47	41		52820	60470	15	0	1	11
6~I1088	1	1	47	11		52820	60470	15	0	1	
6~I1089	1	1	47	11		52820	60470	15	0	1	
6~I1090	1	1	47	11		52820	60470	15	0	1	
6~I7480	1	1	47	11		52820	60470	15	0	1	
161~BIY002	8	13	47	81		55500	73340	35	1	2	6
161~BIY007	8	13	47	81		55500	73340	35	1	2	5
161~BIY008	8	13	47	81		55500	73340	35	1	2	5
161~BIY009	8	13	47	81		55500	73340	35	1	2	5
Russia_Irkutsk_Eneolithic_I7781	1	14	47	105		52920	103660	45	0	1	
Russia_Irkutsk_N_DA355	1	14	47	16		53190	103370	8	0	1	6
256~KMT001	16	30	47	18		55460	159680	46	2	3	
256~KMT002	16	30	47	24		55460	159680	46	2	3	3
40~I10564	1	1	47	46		54360	90920	15	0	1	
40~I10565	1	1	47	63		54360	90920	15	0	1	
40~I3387	1	1	47	109		54360	90920	39	0	1	18
40~I3388	1	1	47	12		54620	90800	47	0	1	
40~I3949	1	1	47	34		54620	90800	47	0	1	6
40~I3950	1	1	47	109		54620	90800	47	0	1	6
40~I3951	1	1	47	109		54620	90800	39	0	1	
40~I3952	1	1	47	12		54620	90800	39	0	1	18
40~I3954	1	1	47	109		54620	90800	39	0	1	
40~I6711	1	1	47	63		54360	90920	15	0	1	9
40~I6713	1	1	47	103		54360	90920	15	0	1	
40~I6714	1	1	47	13		54620	90800	47	0	1	6
40~I6715	1	1	47	109		54620	90800	15	0	1	
Russia_Khakassia_Afanasievo_Yenisei_I20559	1	1	47	95		54360	90920	38	0	1	9
Russia_Khakassia_EIA_TagarPeriod_I32500	8	13	47	86		53280	90740	38	1	2	
202~I32497	1	1	47	63		53560	90390	38	0	1	
202~I32499	1	1	47	63		53280	90740	38	0	1	
202~I32501	1	1	47	63		53280	90740	38	0	1	18
257~I19095	0	0	47	60		61250	73190	44	3	0	5
257~I19096	0	0	47	60		61250	73190	44	3	0	
Russia_KrasnoyarskKrai_Afanasievo_I11112	1	1	47	46		53870	91470	15	0	1	9
Russia_KrasnoyarskKrai_EBA_BZK002	1	1	47	109		55990	92850	48	0	1	6
203~I1828	1	1	47	51		54180	91580	15	0	1	
203~I1851	1	1	47	90		54180	91580	15	0	1	11
203~I1852	1	1	47	51		54180	91580	39	0	1	
51~I1821	1	1	47	51		53870	91460	15	0	1	11
51~I1856	1	1	47	100		53870	91460	15	0	1	11
51~I3389	1	1	47	97		55190	89310	39	0	1	11
51~I3390	1	1	47	97		55190	89310	39	0	1	
51~I3391	1	1	47	97		55190	89310	15	0	1	11
51~I3392	1	1	47	97		55190	89310	39	0	1	11
51~I3394	1	1	47	97		55190	89310	39	0	1	11
51~I3395	1	1	47	97		55190	89310	39	0	1	
51~I3396	1	1	47	97		55190	89310	39	0	1	11
51~I6716	1	1	47	100		55190	89310	39	0	1	
51~I6718	1	1	47	51		55190	89310	39	0	1	11
204~SHD001	8	13	47	39		56500	63380	35	1	2	6
204~SMV001	8	13	47	39		55190	64860	35	1	2	5
204~SMV002	8	13	47	31		55190	64860	35	1	2	11
Russia_Kurgan_Eneolithic_CombWare_I6305	1	1	47	63		55950	65820	7	0	1	
Russia_LBA_Karasuk_Yenisei-2_RISE554	1	1	47	5		56050	92870	36	0	1	
Russia_LIA_Tashtyk_lc8544	8	13	47	94		54100	91510	49	1	2	
Russia_Medieval_Kusnarenkovo_Karajakupovo_MS20	0	0	47	73		55850	61550	50	3	0	
Russia_Novosibirsk_BA_NEO910	1	1	47	15		55710	76780	36	0	1	
Russia_Novosibirsk_Eneolithic_NEO921	1	1	47	109		55710	76780	36	0	1	
Russia_Novosibirsk_LBA_I6047	1	1	47	28		55510	77050	15	0	1	11
Russia_Omsk_EBA_Okunevsky_I6846	1	1	47	11		56460	74880	7	0	1	6
258~I30386	8	13	47	70		55700	73960	44	1	2	
258~I30387	8	13	47	70		55700	73960	44	1	2	
259~I25558	1	1	47	8		55030	73570	7	0	1	
259~I32816	1	1	47	8		55030	73570	7	0	1	3
99~I6829	1	1	47	103		55760	74310	7	0	1	
99~I6830	1	1	47	46		55760	74310	7	0	1	6
99~I6831	1	1	47	107		55760	74310	7	0	1	9
99~I6951	1	1	47	103		55760	74310	7	0	1	9
99~I6959	1	1	47	103		55760	74310	7	0	1	
99~I6962	1	1	47	108		55760	74310	7	0	1	
99~I6999	1	1	47	54		55760	74310	7	0	1	6
Russia_Omsk_Eneolithic_Chernoozersky-2_I6963	1	1	47	110		55760	74310	7	0	1	9
138~I6827	1	1	47	111		55760	74310	7	0	1	6
138~I6847	1	1	47	95		56460	74880	7	0	1	
138~NEO77	1	1	47	54		56460	74880	36	0	1	
138~NEO79	1	1	47	112		56460	74880	36	0	1	
138~NEO81	1	1	47	9		55760	74310	36	0	1	
162~I6833	1	1	47	95		56460	74880	7	0	1	6
162~I6834	1	1	47	46		56460	74880	7	0	1	3
162~I6839	1	1	47	96		56460	74880	7	0	1	
162~I6964	1	1	47	96		56460	74880	7	0	1	6
260~I6828	1	1	47	106		55760	74310	7	0	1	9
260~I6848	1	1	47	113		56460	74880	7	0	1	6
87~I19087	0	0	47	74		57530	72530	44	3	0	6
87~I19088	0	0	47	74		57530	72530	44	3	0	6
87~I19089	0	0	47	74		57530	72530	44	3	0	
87~I19090	0	0	47	74		57530	72530	44	3	0	
87~I19091	0	0	47	74		57530	72530	44	3	0	6
87~I19092	0	0	47	52		57800	70800	44	3	0	
87~I19093	0	0	47	52		57800	70800	44	3	0	6
87~I19097	0	0	47	52		57800	70800	44	3	0	
Russia_Omsk_IA_Irmenskaya_I10118	8	13	47	31		55760	74310	44	1	2	
Russia_Omsk_LateAntiquity_Chernoozersky_I6826	16	30	47	82		55760	74310	44	2		6
205~ROT004	1	1	47	32		55030	73570	51	0	1	
205~ROT016	1	1	47	8		55030	73570	51	0	1	
205~ROT017	1	1	47	8		55030	73570	51	0	1	
Russia_shoreofOkhotskSea_BA_M9984	1	14	47	36		59600	151000	52	0	1	
88~DA2	8	13	47	43		54680	90850	12	1	2	11
88~DA3	8	13	47	4		54680	90850	12	1	2	
88~DA4	8	13	47	4		54680	90850	12	1	2	6
88~DA5	8	13	47	4		54680	90850	12	1	2	
88~DA6	8	13	47	4		54680	90850	12	1	2	
88~DA7	8	13	47	4		54680	90850	12	1	2	
88~DA8	8	13	47	4		54680	90850	12	1	2	
88~DA9	8	13	47	4		54680	90850	12	1	2	
261~I0576	8	13	47	17		52100	93710	37	1	2	
261~I0577	8	13	47	17		52100	93710	37	1	2	11
Russia_Tyumen_Medieval_Alakul_I10116	0	0	47	77		56410	65940	44	3	0	5
164~I3611	9	31	58	94		24330	121770	5	1	2	
164~I3612	9	31	58	84		24330	121770	5	1	2	0
164~I3615	9	31	58	57		24330	121770	5	1	2	
164~I3620	9	31	58	57		24330	121770	5	1	2	
262~I4160	12	19	59	90		39450	68030	15	0	1	
262~I4258	12	19	59	51		39450	68030	15	0	1	
Tajikistan_C_I4290	12	19	59	16		39510	67460	15	0	1	
Tajikistan_C_I4910	12	19	59	55		39510	67460	15	0	1	
263~I12292	13	20	59	38		37420	68170	15	1	2	21
263~I12294	13	20	59	44		37420	68170	15	1	2	
Turkmenistan_IA_DA382	13	20	43	43		38720	61690	8	1	2	
Uzbekistan_Antiquity_HephthalitePeriod_I5608	13	20	22	58		37750	67000	15	1	2	
70~I4901	13	20	22	58		37750	67000	15	1	2	
70~L5139	13	20	22	70		38100	67280	53	1	2	7
70~L5140	13	20	22	70		38100	67280	53	1	2	
70~L7999	13	20	22	70		38100	67280	53	1	2	
70~L8001	13	20	22	70		38100	67280	53	1	2	
70~L8002	13	20	22	70		38100	67280	53	1	2	
70~L8619	13	20	22	71		38100	67280	53	1	2	
70~L8621	13	20	22	70		38100	67280	53	1	2	
70~L8630	13	20	22	70		38100	67280	53	1	2	
Uzbekistan_HephthalitePeriod_L8671	11	17	22	20		38260	68060	53	2	3	
Uzbekistan_KushanPeriod_L8006	13	20	22	84		38100	67280	53	1	2	2`;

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
  "scope": "east_asia",
  "modernCount": 1600,
  "ancientCount": 1358,
  "totalCount": 2958,
  "totalIndividuals": 7528,
  "yDnaEnrichedAncientCount": 431,
  "uniqueCitationCount": 54,
  "byEpoch": {
    "copper_bronze": 520,
    "iron_age": 509,
    "migration": 128,
    "medieval": 201,
    "modern": 1600
  }
} as const;
