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

const T_PREFIX: readonly string[] = ["Manchu_Liaoning_15ManX","Mongol_IMAR","Dongxiang","Salar","Bashkir","Baoan","Korean","Yuku","China_Shaanxi_Jiangxian_Taosi_4000BP_Zhoujiazhuang","Manchu_Jinsha_Manchu","Kazakhstan_MLBA","Manchu_Bijie","SouthKorea_Gyeongsan_ThreeKingdoms","China_Shandong_Guangrao_Fujia_South_Cemetery_Late_Dawenkou","Mongol_Bijie_Mongolian","Mongol","Russia_Chelyabinsk_MLBA_Sintashta","Sherpa_Rolwaling","Altaian","China_InnerMongolia_Ordos_NaobaoWan_TangDynasty","China_LN_Xiaoheyan","Nganasan","Tibetan_Gangcha","China_Qingdao_BeiQian_Dawenkou","Russia_Irkutsk_EBA","Tatar_Siberian","Kazakh","Khakass","Korean_Antu","Nogai","Yugur","China_Guizhou_Songshan_Fenbading_Ming_FBD","Manchu_Jinzhou","Maonan","Mulam","Russia_Chelyabinsk_BA","Russia_Irkutsk_Angara_UstIda_Isakovo_LN","Turkmen","China_Qinghai_Zongri","Karakalpak","Kyrgyzstan_TianShan_Kenkol","Pumi","Russia_BA_Okunevo","Selkup","China_Gansu_Huoshaogou_Siba","China_Jinan_LiuJiaZhuang_Shang","Dungan","Hazara","Kazakhstan_IA","China_Tibet_Longsangquduo","China_Tibet_Sangdalongguo_IA","Kazakhstan_EIA_Tasmola","Kirghiz_China","Mongol_Inner_Mongolia","Tibetan_Chamdo","Uzbek","Hui_Guizhou_6096","Russia_Altai_Afanasievo","Russia_AltaiKrai_Eneolithic","Bonan","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HJGD","Hui_Guizhou_6093","Hui_Guizhou_6095","Kazakh_Xinjiang","Kazakhstan_Berel_Hunnic","Khamnegan","Nanai","Russia_KrasnoyarskKrai_MLBA","Tibetan_Shigatse","Tubalar","Ulchi","China_Tibet_Gebusailu_IA","Mongolia_Sukhbaatar_LateMedieval","Nenets","Nivkh","Tibetan_Lhasa","Tibetan_Shannan","Tibetan_Xinlong","Tibetan_Yajiang","Yukagir_Tundra_Yuk","China_Roman","China_Tibet_Shigatse_MabuCo_N","Han_Shandong","Kazakhstan_KumsayKyrykOba_EBA_Yamnaya","Kirghiz","Mongolia_EIA_Sagly-4","Tatar_Kazan","Tibetan_Nagqu","Uzbekistan_Antiquity","China_IA","China_MLBA","China_Shaanxi_Jingbian_preShimao_5000BP_Wuzhuangguoliang","China_Xinjiang_JierzankaleJirzankal_IA","Eskimo_Naukan","Gelao","Han_Guangdong","Han_Shanxi","Hui_Guizhou_6094","Kazakh_China","Kazakhstan_IA_Sarmatian","Kazakhstan_MLBA_Alakul","Khakass_Kachins","Kyrgyzstan_TianShan_Saka","Mansi","Qiang_Danba","Qiang_Daofu","Russia_Chelyabinsk_Karayakupovo_Kushnarenkovo","Russia_Khakassia_Afanasievo","Russia_Tagar","Shor_Mountain","China_Guizhou_Huishui_XianrenqiaoCave_Yuan-Ming","China_Qinghai_DulanWayanReservoirSite_Classical","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HCT","China_Tibet_Pulanduowa_IA","China_Tibet_Qulongsazha_IA","China_Xinjiang_ZhagunlukeZaghunluq_IA","Han_Jiangsu","Han_Sichuan","Itelmen","Mongol_Xinjiang","Mongolia_Dornod_LateMedieval","RepublicofKorea_ThreeKingdoms_AKG","Russia_Omsk_Eneolithic_Chernoozersky","Russia_Omsk_HanMan","China_Baligang_LN_Longshan","China_Guizhou_Dasongshan_MingDynasty","China_Shaanxi_Fugu_Shimao_4000BP_Zhaishan","China_Shaanxi_Jingbian_preShimao_5000BP","China_Shaanxi_Shenmu_Shimao_4000BP_Xinhua","China_Xinjiang_Hetian_Antiquity","China_Zibo_TongLin_Jin","Chukchi","Dolgan","Japan_Chiba_Kikumatenaga_Shell_Midden_Late_Jomon","Japanese","Kalmyk","Kazakhstan_LBA","Koryak","Kyrgyzstan_BozBarmak_IA_Saka","Mongolia_Khovsgol_LBA-6","Mongolia_Omnogovi_LateMedieval","Russia_Altai_Eneolithic_Afanasievo","Russia_Irkutsk_N_Angara","Shor_Khakassia","Tatar_Lipka_Tatar","Tatar_Siberian_Zabolotniye","Tibetan_Gannan","China_Gansu_Zhanqi_Siwa","China_Guangxi_HuatuyanCave_MingDynasty","China_Guizhou_Anshun_Songshan_MingDynasty_XJZ","China_NorthernChina_Xingfulindai","China_Shandong_Dinggong_LN","China_Shandong_Fujia_N_LateDawenkou_N","China_Weifang_XinZhi_Zhou","China_Xinjiang_Caishichang_IA","China_Xinjiang_Songshugou_EIA","China_Xinjiang_Wutulan_IA","Han_Fujian","Han_Henan","Han_Hubei","Han_Zhejiang","Hezhen","Japan_Chiba_HG_Jomon","Japan_Chiba_Saihiro_Shell_Midden_Late_Jomon","Kazakhstan_Kangju","Kazakhstan_Medieval_Nomad","Kyrgyzstan_Osh_IA","Mongolia_Khentii_LateMedieval","Mongolia_Khovsgol_XiongnuPeriod-1","Mongolia_Selenge_LateMedieval","Mongolian","Russia_AltaiKrai_Afanasievo","Russia_Aymyrlyg_IA_Saka_CGG_2","Russia_Omsk_Eneolithic","Sherpa_Rolwaling_Nepal","Tibetan_Yunnan","Yakut_Sakha","Yukagir_Forest","China_Baligang_BA_EasternZhou","China_Gansu_Wuba_Banshan-Qijia_or_Xichengyi","China_Guizhou_Guiyang_Huaxi_GanzhangCave_MingDynasty","China_Henan_Jiaozuoniecunsite_LBA_IA","China_IA_Hellenistic_GaozhaiM4","China_NorthwestXinjiang_Shirenzigou_IA","China_Qinghai_Pukagongma","China_Xinjiang_Abusanteer_IA","China_Xinjiang_Heigouliang_IronAge","Eskimo_Chaplin","Eskimo_Naukan_Nesk","Eskimo_Sireniki","Han_Chongqing","Han_Guizhou_3243","Kazakhstan_IA_Saka","Kazakhstan_MBA","Kazakhstan_Saka","Kyrgyzstan_IA_Saka","Mongolia_Arkhangai_XiongnuPeriod_EarlyMedieval-3","Mongolia_Bulgan_EarlyMedieval_LateMedieval","Mongolia_Tov_LateMedieval","Negidal","Russia_AltaiKrai_N_Bolshemys","Russia_EIA_IA_Sargatka","Russia_Irkutsk_N","Russia_Omsk_Eneolithic_Okunevsky","Sherpa_SHER","Taiwan_IA","Tibetan_Xunhua","Uzbek_495","Uzbek_506","Yukagir_Tundra","China_Baligang_LN_Shijiahe","China_Gansu_Mogou_Qijia","China_Guangxi_CenxunCave","China_Henan_Pingliangtaisite_LN","China_Henan_Wanggousite_MN","China_Henan_Xisima_LShang","China_Jining_YinJiaCheng_Longshan","China_Qinghai_Dacaozisite_IA","China_Shandong_Chengziya_Longshan","China_Sichuan_Gaoshan_LN","China_Tibet_Latuotanggu","China_Tibet_Piyangjiweng","China_Xinjiang_Haiziyan_IronAge","China_Xinjiang_Jirentaigoukou_EIA","China_Xinjiang_Wulanbuluke_IA","China_Xinjiang_Wuzan_IA","China_Zibo_YiXi","Han_Guizhou_3240","Han_Guizhou_3242","Han_Shanghai","Japan_KofunPeriod","Kazakhstan_Botai_Eneolithic","Kazakhstan_LIA","Kazakhstan_MLBA_Fedorovo","Kazakhstan_Sarmatian","Kyrgyzstan_Medieval_Nomad","Mongolia_Arkhangai_EarlyMedieval","Mongolia_Arkhangai_LateMedieval","Mongolia_Arkhangai_XiongnuPeriod","Mongolia_DarkhanUul_LateMedieval","Mongolia_Khovd_LateMedieval","Mongolia_Khovd_MLBA","Mongolia_Khovsgol_LateMedieval","Mongolia_MongunTaiga_LBA-3","Russia_Altai_IA-3","Russia_Andronovo","Russia_Khakassia_Eneolithic_Afanasievo","Russia_KrasnoyarskKrai_MLBA_Andronovo","Russia_Kurgan_EIA_IA","Russia_Rostovka_EMBA_Irtysh_SeimaTurbino","Tuvinian_839","Tuvinian_840","Tuvinian_841","China_Baligang_LN_Qujialing","China_Guangxi_BalongCave_NorthernAndSouthernDynasties","China_Guizhou_Songshan_Fenbading_Song_FBD","China_Henan_Haojiatai_LN","China_Henan_Wadiansite_LN","China_InnerMongolia_Erdaojingzi_LN","China_InnerMongolia_LongtouMountain_BA","China_InnerMongolia_Miaozigousite_MN","China_Qinghai_Lajiasite_LN","China_Shaanxi_Jingbian_preShimao_5000BP_Miaoliang","China_Shandong_Chengziya_Yueshi","China_Shandong_GangShang_Dawenkou","China_Tibet_Agangrong","China_Tibet_Jiesang","China_Tibet_Nudagang","China_Tibet_Ounie","China_Tibet_Redilong_IA","China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM19","China_Tibet_Xiaoenda_IA","China_Tibet_Zhangcun","China_Xinjiang_Dongmaili_IA","China_Xinjiang_Junmachanyilian_IA","China_Xinjiang_Kalatasi_IA","China_Xinjiang_Kuokesuxi_EIA","China_Xinjiang_Simutasi_IA","China_Xinjiang_Yaer_IronAge","China_Yunnan_Haimenkou_BA","Han_Guizhou_3241","Hazara_Hazara6","Henan_Wangchenggang","Hui_Guizhou_6092","Japan_Chiba_Kikumatenaga_Shell_Midden_Late-Final_Jomon","Japan_Honshu_MidLateJomon","Kazakhstan_EarlyMedieval_KudyrgeCulture","Kazakhstan_EBA","Kazakhstan_EIA","Kazakhstan_EMBA_Steppe","Kazakhstan_IA_Tasmola_Saka","Kazakhstan_MLBA_Alakul_Lisakovskiy","Kazakhstan_MLBA1-1","Kazakhstan_Nomad","Kazakhstan_Pazyryk","Mongolia_Arkhangai_XiongnuPeriod-2","Mongolia_Bulgan_EarlyMedieval","Mongolia_CenterWest_LBA-4","Mongolia_EBA_Chemurchek-2","Mongolia_Khentii_EarlyMedieval_FirstTurkicKhaganatePeriod","Mongolia_Khentii_EarlyMedieval_ZubuPeriod","Mongolia_Khovsgol_XiongnuPeriod-2","Mongolia_Ovorkhangai_LateMedieval","Mongolia_Selenge_XiongnuPeriod_Medieval","Mongolia_Sukhbaatar_XiongnuPeriod_LateMedieval","Mongolia_Uvs_EIA_XiongnuPeriod_LateMedieval","Russia_Aymyrlyg_IA_Hun_CGG_2","Russia_EBA_Irkutsk","Russia_Irkutsk_BA","Russia_Irkutsk_BA_Irkutsk","Russia_Irkutsk_Glazkovo","Russia_KamchatkaKrai_IA","Russia_KhantyMansiyskAutonomousOkrugUgra_HanMan","Russia_KrasnoyarskKrai_EMBA_Samuskaya","Russia_Omsk_EIA_Irtysh_Sargatka","Russia_Omsk_EMBA_Irtysh_SeimaTurbino","Russia_Omsk_Eneolithic-2","Russia_Sakha_LN","Russia_shoreofOkhotskSea_BA","Russia_Tuva_IA_AldyBel","Tajikistan_BA","Tajikistan_Khatlon_KushanPeriod","Tatar_Crimean_steppe_Crimean","Yakut_Sakha_358","Yakut_Sakha_455","Yakut_Sakha_457","Yakut_Sakha_785"];
const T_COUNTRY: readonly string[] = ["Russia (Altai)","China (Yunnan)","Russia (Bashkortostan)","China (Gansu)","Russia (Buryatia)","Russia (Chukotka)","Crimea","China (Inner Mongolia)","Russia (Taymyr)","Mongolia","Kyrgyzstan","Russia (Krasnoyarsk)","Russia (Sakha)","Russia (Siberia)","China (Sichuan)","China","Afghanistan","China (Heilongjiang)","China (Ningxia / Gansu)","Russia (Kamchatka)","Brazil","Russia (Kalmykia)","Uzbekistan","Kazakhstan","Russia (Khakassia)","Russia (Zabaykalsky)","Russia (Khanty-Mansia)","South Korea","China (Liaoning)","Russia (Khabarovsk)","Russia (Yamalo-Nenets)","Russia (Sakhalin)","Russia (North Caucasus)","China (Qinghai)","Russia (Tomsk)","China (Fujian)","Nepal","Russia (Kemerovo)","Russia (Tatarstan)","Tibet","Russia (Tuva)","Russia (Irkutsk)","China (Hunan / Hubei)","Turkmenistan","Xinjiang","China (Xinjiang / Liaoning)","China (Sichuan / Yunnan)","Russia","Pakistan","Japan","India","Russia (Amur)","Korea","Russia (Magadan)","Russia (Novosibirsk)","Russia (Omsk)","Russia (Primorye)","Russia (Tyumen)","Taiwan","Tajikistan"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Steppe Mongolic & Turkic","Sinitic","Siberian & Arctic","Tibetic & Highland","Japonic & Koreanic"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["Central Asian Turkic","Northern Sinitic","Mongolic & Tungusic","Siberian & Paleo-Siberian","Tibetic & Qiangic","Southern Sinitic","Japonic","Koreanic"];
const T_CIT: readonly string[] = ["mallick2016","lazaridis2014","bergstrom2020","byrska2022","aadr_jeong2019","wang2021eas","aadr_patterson2012","aadr_zeng2025","pagani2016","aadr_damgaard2018","mallick2024aadr","yang2020ea","cooke2021","damgaard2018","allentoft2015","jeong2020","narasimhan2019","aadr_wang2025","aadr_yang2025","shi2026_mogou","aadr_wang2021","wan2025_guizhou","aadr_zhang2024","aadr_ning2020","aadr_fang2025","aadr_tang2025","wang2026_ordos","aadr_liu2025","aadr_zhang2025","aadr_lv2024","aadr_ning2019","aadr_zhu2022","aadr_wang2023_2","fu2025","wang2025_fujia","aadr_tao2023","aadr_bai2024","aadr_kumar2022","ning2026_tianshan","mccoll2018sea","aadr_robbeets2021","aadr_study2025_3","aadr_study2021_2","allentoft2024a","aadr_unterlander2017","aadr_lazaridis2025","aadr_v66","aadr_rymbekova2025","aadr_lee2024","aadr_jeong2018","aadr_gelabert2022","mccoll2026","aadr_blocher2023","aadr_gyuris2025","aadr_sikora2019","aadr_yu2020","macleod2026","aadr_study2021_3","aadr_flegontov2019","aadr_wang2023_4","aadr_wohns2022","aadr_nedoluzhko2022","aadr_gerber2024_2","aadr_childebayeva2024","moon2026_korea","aadr_kumar2021"];
const T_ANC_PARENT: readonly string[] = ["Medieval Siberia","Siberian & Baikal BA","Han & Warring States","Southern China & Taiwan LN","Sixteen Kingdoms & Northern Wei","Tang & Song China","Yellow River LN-BA","Medieval Tibetan Empire","Siberian IA","Yayoi & Taiwan IA","Medieval Mongol & Uygur Steppe","Rouran, Turkic & Kushan Steppe","Eastern Steppe BA","Xiongnu & Eastern Steppe IA","Three Kingdoms Korea & Kofun Japan","Tibetan Plateau IA","Late Antique Siberia"];
const T_ANC_SUB: readonly string[] = ["Medieval Forest Siberia","Altai & Okunevo BA","Central & Shandong Han Dynasty","Fujian & Southern Coastal LN","Northern Wei & Hexi Corridor","Tang Dynasty North China","Hexi Corridor & Gansu Han","Upper Yellow River (Qijia / Majiayao)","Jin-Southern Dynasties (South China)","Southern Tang & Song China","Central Plains Longshan & Erlitou","Lower Xiajiadian & Northeast China","Medieval Tibet & Tubo","Sargat & Tashtyk Siberia IA","Baikal Glazkovo & Isakovo","Yayoi & Okhotsk Japan","Medieval Kipchak & Karluk","Late Antique Tian Shan & Kushan","Medieval Uygur & Silk Road","Afanasievo & Chemurchek","Tarim & Tian Shan IA","Three Kingdoms Korea","Rouran & Gokturk Steppe","Mongol Empire Steppe","Mongolian Deer Stone & Ulaanzuukh","Chandman & Pazyryk Steppe IA","Xiongnu Confederation","Tibetan Highland IA","Ryukyu & Jomon Horizon","Kofun Period Japan","Late Antique Siberia & Northeast Asia","Taiwan Hanben IA"];
const T_DATE: readonly string[] = ["~750 to 1450 CE","~3600 to 1200 BCE","~800 BCE to 300 CE","~300 to 750 CE","~900 BCE","~1000 BCE","~950 BCE","~550 BCE","~2000 BCE","~1900 BCE","~2050 BCE","~1850 BCE","~2700 BCE","~2550 BCE","~2150 BCE","~2300 BCE","~3500 BCE","~800 BCE","~1550 BCE","~1800 BCE","~1450 BCE","~1650 BCE","~1700 BCE","~1500 BCE","~1400 BCE","~2400 BCE","~2100 BCE","~2200 BCE","~2250 BCE","~1950 BCE","~1050 BCE","~400 CE","~450 CE","~550 CE","~600 CE","~1500 CE","~1550 CE","~500 CE","~650 CE","~1100 CE","~1400 CE","~1350 CE","~1200 CE","~1050 CE","~250 BCE","~1300 BCE","~150 BCE","~300 BCE","~2350 BCE","~2600 BCE","~3300 BCE","~1100 BCE","~1150 BCE","~100 BCE","~350 BCE","~600 BCE","~700 BCE","~850 BCE","~750 CE","~700 CE","~1 CE","~2900 BCE","~1200 BCE","~1350 BCE","~1750 BCE","~3350 BCE","~3600 BCE","~3550 BCE","~3450 BCE","~100 CE","~200 CE","~800 CE","~2800 BCE","~2650 BCE","~3050 BCE","~2450 BCE","~50 BCE","~50 CE","~250 CE","~2750 BCE","~500 BCE","~850 CE","~1000 CE","~300 CE","~1150 CE","~1250 CE","~200 BCE","~350 CE","~650 BCE","~150 CE","~1450 CE","~400 BCE","~450 BCE","~950 CE","~1250 BCE","~3150 BCE","~3400 BCE","~3200 BCE","~750 BCE","~3000 BCE","~2950 BCE","~900 CE","~1600 BCE","~3100 BCE","~2500 BCE","~3850 BCE","~4000 BCE","~3900 BCE","~3950 BCE","~2850 BCE","~4150 BCE","~3750 BCE","~3250 BCE","~4100 BCE"];
const T_PRESET: readonly string[] = ["east_asia_medieval","east_asia_bronze","east_asia_iron_age","east_asia_migration"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"O2-M122":1},{"O1b-M268":1},{"C1-F3393":1},{"C2-M217":1},{"D1a-M174":1},{"N1c-Tat":1},{"Q":1},{"Other":1},{"L-M20":1},{"R1a-Z93":1},{"E-Other":1},{"R1b-Other":1},{"J2a":1},{"R1a-Z280":1},{"T":1},{"E-V13":1},{"I2a2a-M223":1},{"J1":1},{"R1b-Z2103":1},{"G2a":1},{"R1a-Z284":1},{"R2-M479":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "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";

const MOD_TSV = `Altai-Kizhi_(n=36)	0	0	0	50900	86200	36	0	xmod_altai_kizhi
Bai_(n=15)	1	1	1	25800	100200	15	1	x
Bai_Guizhou_Bijie_(n=50)	1	1	1	26800	106900	50	1	x
4~(n=13)	2	0	0	54400	56500	13	1	x
Bashkir_Arkhangelsk_(n=7)	2	0	0	54427	56575	7	1	x
Bashkir_Baimaksky_(n=8)	2	0	0	54473	56534	8	1	x
Bashkir_Davlekanovo_(n=2)	2	0	0	54475	56473	2	1	x
Bashkir_Ianaul_(n=8)	2	0	0	54434	56427	8	1	x
Bashkir_Ilishevsky_(n=6)	2	0	0	54373	56425	6	1	x
Bashkir_Ishimbai_(n=4)	2	0	0	54327	56466	4	1	x
Bashkir_Karaidelsky_(n=4)	2	0	0	54325	56527	4	1	x
Bashkir_Kugarchinsky_(n=7)	2	0	0	54366	56573	7	1	x
Bashkir_Miyakinsky_(n=6)	2	0	0	54481	56596	6	1	x
59~(n=40)	3	0	2	35700	102900	40	0	x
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
131~(n=29)	5	2	3	66500	171000	29	0	x
Chukchi_(European-Mixed)_(n=5)	5	2	3	66527	171075	5	0	x
Crimean_Tatar_Steppe_(n=4)	6	0	0	45200	34200	4	1	x
Crimean_Tatar_Steppe_Dobruja_(n=1)	6	0	0	45227	34275		1	x
Daur_(n=3)	7	0	2	48500	124000	3	2	x
132~(n=15)	8	2	3	71000	102000	15	0	x
2~(n=38)	3	0	2	35700	103400	38	0	x
Dukha_(n=5)	9	0	0	51300	99000	5	0	x
46~(n=15)	10	1	1	42800	75000	15	1	x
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
190~(n=3)	15	1	5	29600	106500	3	3	x
Han_Fujian_Fuzhou_(n=5)	15	1	5	26100	118300	5	3	x
Han_Fujian_Quanzhou_(n=1)	15	1	5	26127	118375		3	x
Han_Gansu_Lanzhou_(n=2)	15	1	1	36100	103800	2	3	x
95~(n=16)	15	1	5	23400	113400	16	3	x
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
229~(n=3)	15	1	5	31200	121500	3	3	x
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
161~(n=5)	17	0	2	47800	133500	5	2	x
Hui_Anhui_(n=1)	18	1	1	31800	117200		1	x
Hui_Gansu_(n=21)	18	1	1	36127	103875	21	1	x
Hui_Guizhou_(n=45)	18	1	1	26896	106819	45	1	x
Hui_Heilongjiang_(n=2)	18	1	1	47527	127875	2	1	x
Hui_Shaanxi_(n=1)	18	1	1	34327	108975		1	x
Hui_Shandong_(n=1)	18	1	1	36334	118027		1	x
118~(n=7)	19	2	3	57000	157000	7	0	x
Japanese-Brazilian_(n=4)	20	4	6	-23473	-46525	4	1	x
135~(n=13)	21	0	2	46300	45200	13	2	x
Kalmyk_Buzava_(n=10)	21	0	2	46327	45275	10	2	x
Kalmyk_Dorbet_(n=7)	21	0	2	46373	45234	7	2	x
Kalmyk_Khoshut_(n=5)	21	0	2	46375	45173	5	2	x
Kalmyk_Torgut_(n=8)	21	0	2	46334	45127	8	2	x
Kalmyk_Xinjiang_(n=4)	21	0	2	46273	45125	4	2	x
39~(n=22)	22	0	0	43500	59000	22	1	x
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
63~(n=12)	23	0	0	48036	68544	12	1	x
Ket_(n=48)	11	2	3	62000	89000	48	0	x
27~(n=3)	24	0	0	53700	90800	3	0	x
101~(n=8)	24	0	0	53727	90875	8	0	x
Khakass_Koibals_(n=5)	24	0	0	53773	90834	5	0	x
Khakass_Koibals_(European-Mixed)_(n=2)	24	0	0	53775	90773	2	0	x
Khakass_Kyzils_(n=3)	24	0	0	53734	90727	3	0	x
Khakass_Kyzils_(European-Mixed)_(n=1)	24	0	0	53673	90725		0	x
Khakass_Sagai_(n=7)	24	0	0	53627	90766	7	0	x
65~(n=8)	25	0	2	50800	113500	8	0	x
Khanty_(n=34)	26	2	3	61000	69000	34	0	x
Khanty_(European-Mixed)_(n=1)	26	2	3	61027	69075		0	x
Khanty_Obdorsk_(n=12)	26	2	3	61073	69034	12	0	x
Korean_Jeju_Island_(n=47)	27	4	7	36500	127800	47	0	x
Korean_Seoul_(n=26)	27	4	7	36527	127875	26	0	x
Korean_Yanbian_Antu_(n=18)	27	4	7	36573	127834	18	0	x
137~(n=24)	19	2	3	60500	165000	24	0	x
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
103~(n=12)	26	2	3	61500	65500	12	0	x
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
66~(n=10)	29	0	2	49300	136500	10	0	x
Naxi_(n=5)	1	3	4	26900	100200	5	0	x
199~(n=3)	29	0	2	52500	138000	3	0	x
Negidal_(European-Mixed)_(n=1)	29	0	2	52527	138075		0	x
Nenets_Forest_(n=30)	30	2	3	67000	66000	30	0	x
Nenets_Tundra_(n=18)	30	2	3	67027	66075	18	0	x
Nenets_Tundra_(European-Mixed)_(n=2)	30	2	3	67073	66034	2	0	x
21~(n=62)	8	2	3	71500	95000	62	0	x
Nganasan_(European-Mixed)_(n=1)	8	2	3	71527	95075		0	x
74~(n=10)	31	2	3	53200	141500	10	0	x
Nogai_Astrakhan_(n=6)	32	0	0	44200	45200	6	1	x
Nogai_Dagestan_(n=3)	32	0	0	44227	45275	3	1	x
Nogai_Dobruja_(n=1)	32	0	0	44273	45234		1	x
Nogai_Stavropol_(n=7)	32	0	0	45000	42300	7	1	x
Oroqen_(n=3)	7	0	2	50500	123500	3	2	x
41~(n=13)	1	3	4	27200	99600	13	1	x
Qiang_Guizou_Tongren_Jiangkou_(n=11)	14	3	4	31700	103500	11	1	x
Qiang_Sichuan_Garze_Danba_(n=8)	14	3	4	30573	102625	8	1	x
Qiang_Sichuan_Garze_Daofu_(n=8)	14	3	4	30527	102666	8	1	x
3~(n=34)	33	0	2	35800	102500	34	0	x
Sart_Kalmyk_(n=5)	10	0	0	42000	77000	5	1	x
Selkup_Taz_(n=88)	34	2	3	63500	82000	88	0	x
Selkup_Taz_(European-Mixed)_(n=4)	34	2	3	63527	82075	4	0	x
She_Fujian_Ningde_(n=3)	35	1	5	26173	118334	3	2	x
She_Guizhou_Qiandongnan_Majiang_(n=32)	35	1	5	26756	106736	32	2	x
Sherpa_Khumbu_(n=173)	36	3	4	27800	86700	173	0	x
Sherpa_Rolwaling_Himal_(n=30)	36	3	4	27827	86775	30	0	x
Sherpa_West_Bengal_(n=6)	36	3	4	23573	88434	6	0	x
Shor_(n=3)	37	0	0	53000	87800	3	0	x
143~(n=6)	37	0	0	53027	87875	6	0	x
109~(n=7)	37	0	0	53073	87834	7	0	x
Tatar_(n=17)	38	0	0	55800	49100	17	1	x
Tatar_Astrakhan_(n=6)	38	0	0	55827	49175	6	1	x
Tatar_Astrakhan_(Volga_Tatar-Mixed)_(n=2)	38	0	0	55873	49134	2	1	x
Tatar_Lipka_(n=6)	38	0	0	55875	49073	6	1	x
Tatar_Mishar_(n=10)	38	0	0	55834	49027	10	1	x
Tatar_Siberian_Buhar_(n=3)	38	0	0	55773	49025	3	1	x
Tatar_Siberian_Irtysh_Barabinsk_(n=2)	38	0	0	55727	49066	2	1	x
Tatar_Siberian_Ishtyak_Toguz_(n=5)	38	0	0	55725	49127	5	1	x
Tatar_Siberian_Iskero-Tobolsk_(n=5)	38	0	0	55766	49173	5	1	x
Tatar_Siberian_Tomsk_(n=2)	38	0	0	55881	49196	2	1	x
Tatar_Siberian_Yalutorovsky_(n=6)	38	0	0	55925	49111	6	1	x
145~(n=5)	38	0	0	55896	49019	5	1	x
Tatar_Ufa_(n=1)	38	0	0	55811	48975		1	x
Telengit_(n=6)	0	0	0	50300	88200	6	0	x
Teles_(n=4)	0	0	0	51300	87600	4	0	x
Teleut_(n=13)	37	0	0	54300	86200	13	0	x
54~(n=12)	39	3	4	30200	90500	12	0	x
22~(n=19)	39	3	4	30227	90575	19	0	x
146~(n=5)	39	3	4	30273	90534	5	0	x
75~(n=9)	39	3	4	30275	90473	9	0	x
Tibetan_McLeod_Ganj_(n=16)	39	3	4	30234	90427	16	0	x
Tibetan_Muslim_Srinagar_(n=15)	39	3	4	30173	90425	15	0	x
87~(n=8)	39	3	4	30127	90466	8	0	x
Tibetan_Nepal_(n=1000)	39	3	4	30125	90527	1000	0	x
76~(n=9)	39	3	4	30166	90573	9	0	x
68~(n=10)	39	3	4	30281	90596	10	0	x
77~(n=10)	39	3	4	30325	90511	10	0	x
206~(n=3)	39	3	4	30296	90419	3	0	x
78~(n=10)	39	3	4	30211	90375	10	0	x
175~(n=5)	39	3	4	30119	90404	5	0	x
Todzhin_(n=7)	40	0	0	52500	96500	7	0	x
Todzhin_(European-Mixed)_(n=2)	40	0	0	52527	96575	2	0	x
Tofalar_(n=21)	41	0	0	53600	98200	21	0	x
Tofalar_(European-Mixed)_(n=4)	41	0	0	53627	98275	4	0	x
Tu_(n=5)	33	3	4	36800	102000	5	2	x
69~(n=31)	0	0	0	51900	86800	31	0	x
Tujia_Chongqing_Youyang_(n=4)	42	1	1	29627	106575	4	2	x
Tujia_Guizou_Tongren_Jiangkou_(n=51)	42	1	1	29100	109500	51	2	x
Tujia_Hunan_Xiangxi_(n=1)	42	1	1	27673	111734		2	x
37~(n=55)	43	0	0	38900	59500	55	1	x
Turkmen_Uzbekistan_(n=7)	43	0	0	38927	59575	7	1	x
Tuvinian_(n=55)	40	0	0	51700	94400	55	0	x
70~(n=23)	29	0	2	52200	140400	23	0	x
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
30~(n=30)	3	0	2	38800	99600	30	0	x
Yugur_Western_(n=16)	3	0	2	38827	99675	16	0	x
Yukaghir_Forest_(European-Mixed)_(n=6)	12	2	3	66000	151000	6	0	x
Yukaghir_Tundra_(n=25)	12	2	3	66027	151075	25	0	x
18~ALT-741	47	0	0	50700	86380		4
18~ALT-743	47	0	0	50700	86380		4
18~ALT-744	47	0	0	50700	86380		4
18~ALT-746	47	0	0	50700	86380		4
18~ALT-753	47	0	0	50700	86380		4
18~ALT-756	47	0	0	50700	86380		4
18~ALT-760	47	0	0	50700	86380		4
18~ALT-771	47	0	0	50700	86380		4
18~ALT-774	47	0	0	50700	86380		4
18~ALT-775	47	0	0	50700	86380		4
18~ALT-776	47	0	0	50700	86380		4
18~ALT-875	47	0	0	50030	88500		4
18~ALT-876	47	0	0	50030	88500		4
18~ALT-900	47	0	0	50030	88500		4
18~ALT-916	47	0	0	50030	88500		4
18~ALT-918	47	0	0	50030	88500		4
18~ALT-935	47	0	0	50030	88500		4
18~altai280p	47	0	0	51900	85950		1
18~altai283p	47	0	0	51900	85950		1
18~altai363p	47	0	0	51900	85950		1
18~altai419A	47	0	0	51900	85950		1
18~altai431k	47	0	0	51900	85950		1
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
Bai_11621808190049	15	1	1	25600	100230		5
Bai_12111808160083	15	1	1	25600	100230		5
Bai_23811709228995	15	1	1	25600	100230		5
Bai_24761808198132	15	1	1	25600	100230		5
Bai_45871808198054	15	1	1	25600	100230		5
Bai_47161808197987	15	1	1	25600	100230		5
Bai_48121808165387	15	1	1	25600	100230		5
Bai_57821808196514	15	1	1	25600	100230		5
Bai_61451808160032	15	1	1	25600	100230		5
Bai_63191808160145	15	1	1	25600	100230		5
Bai_63301808190197	15	1	1	25600	100230		5
Bai_65281808198052	15	1	1	25600	100230		5
Bai_67661808190064	15	1	1	25600	100230		5
Bai_69391808190054	15	1	1	25600	100230		5
Bai_96871808160336	15	1	1	25600	100230		5
5~1A2BT200605061	15	0	2	36060	103830		5
5~1A2BT200605062	15	0	2	36060	103830		5
5~1A2BT200605063	15	0	2	36060	103830		5
5~1A2BT200605064	15	0	2	36060	103830		5
5~1A2BT200605065	15	0	2	36060	103830		5
5~1A2BT200605066	15	0	2	36060	103830		5
5~1A2BT200605067	15	0	2	36060	103830		5
5~1A2BT200605068	15	0	2	36060	103830		5
5~1A2BT200605069	15	0	2	36060	103830		5
5~1A2BT200605070	15	0	2	36060	103830		5
5~1A2BT200605071	15	0	2	36060	103830		5
5~1A2BT200605072	15	0	2	36060	103830		5
5~1A2BT200605073	15	0	2	36060	103830		5
5~1A2BT200605074	15	0	2	36060	103830		5
5~1A2BT200605075	15	0	2	36060	103830		5
5~1A2BT200605076	15	0	2	36060	103830		5
5~1A2BT200605077	15	0	2	36060	103830		5
5~1A2BT200605078	15	0	2	36060	103830		5
5~1A2BT200605079	15	0	2	36060	103830		5
5~1A2BT200605080	15	0	2	36060	103830		5
5~1A2BT200605081	15	0	2	36060	103830		5
5~1A2BT200605082	15	0	2	36060	103830		5
5~1A2BT200605083	15	0	2	36060	103830		5
5~1A2BT200605084	15	0	2	36060	103830		5
5~1A2BT200605085	15	0	2	36060	103830		5
5~1A2BT200605086	15	0	2	36060	103830		5
5~1A2BT200605087	15	0	2	36060	103830		5
5~1A2BT200605088	15	0	2	36060	103830		5
5~1A2BT200605089	15	0	2	36060	103830		5
5~1A2BT200605090	15	0	2	36060	103830		5
4~BAS-005	47	0	0	52580	58320		4
4~BAS-006	47	0	0	52580	58320		4
4~BAS-008	47	0	0	52580	58320		4
4~BAS-014	47	0	0	52670	56550		4
4~BAS-017	47	0	0	52670	56550		4
4~BAS-021	47	0	0	52580	58320		4
4~BAS-029	47	0	0	52580	58320		4
4~BAS-031	47	0	0	52580	58320		4
4~BAS-033	47	0	0	52580	58320		4
4~BAS-034	47	0	0	52580	58320		4
4~BAS-042	47	0	0	52670	56550		4
4~BAS-045	47	0	0	52670	56550		4
4~BAS-046	47	0	0	52670	56550		4
4~BAS-060	47	0	0	52670	56550		4
4~BAS-062	47	0	0	52670	56550		4
4~BAS-091	47	0	0	54900	55030		4
4~BAS-094	47	0	0	54900	55030		4
4~BAS-096	47	0	0	54900	55030		4
4~BAS-111	47	0	0	54900	55030		4
4~BAS-120	47	0	0	54900	55030		4
4~BAS-121	47	0	0	54900	55030		4
4~bashkir1	47	0	0	52580	58320		4
4~bashkir10	47	0	0	52580	58320		4
4~bashkir2	47	0	0	52580	58320		4
4~bashkir3	47	0	0	52580	58320		4
4~bashkir4	47	0	0	52580	58320		4
4~bashkir5	47	0	0	52580	58320		4
4~bashkir6	47	0	0	52580	58320		4
4~bashkir7	47	0	0	52580	58320		4
4~bashkir8	47	0	0	52580	58320		4
4~bashkir9	47	0	0	52580	58320		4
59~BAO03	15	0	2	35700	102800		5
59~BAO11	15	0	2	35700	102800		5
59~BAO12	15	0	2	35700	102800		5
59~BAO15	15	0	2	35700	102800		5
59~BAO22	15	0	2	35700	102800		5
59~BAO26	15	0	2	35700	102800		5
59~BAO47	15	0	2	35700	102800		5
59~BAO53	15	0	2	35700	102800		5
59~BAO54	15	0	2	35700	102800		5
59~BAO60	15	0	2	35700	102800		5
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
131~chukchi116	47	2	3	69900	170500		1
131~chukchi117	47	2	3	69900	170500		1
131~chukchi119	47	2	3	69900	170500		1
131~chukchi123	47	2	3	69900	170500		1
131~chukchi125	47	2	3	69900	170500		1
Daur_HGDP01213	15	0	2	48500	124000		6
Daur_HGDP01214	15	0	2	48500	124000		6
Daur_HGDP01215	15	0	2	48500	124000		6
132~Dolgan2	47	2	3	72970	115440		1
132~Dolgan3	47	2	3	72970	115440		1
132~Dolgan5	47	2	3	72970	115440		1
132~Dolgan6	47	2	3	72970	115440		1
132~Dolgan7	47	2	3	72970	115440		1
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
2~1A2BT200605001	15	0	2	35600	103200		5
2~1A2BT200605002	15	0	2	35600	103200		5
2~1A2BT200605003	15	0	2	35600	103200		5
2~1A2BT200605004	15	0	2	35600	103200		5
2~1A2BT200605005	15	0	2	35600	103200		5
2~1A2BT200605006	15	0	2	35600	103200		5
2~1A2BT200605007	15	0	2	35600	103200		5
2~1A2BT200605008	15	0	2	35600	103200		5
2~1A2BT200605009	15	0	2	35600	103200		5
2~1A2BT200605010	15	0	2	35600	103200		5
2~1A2BT200605011	15	0	2	35600	103200		5
2~1A2BT200605012	15	0	2	35600	103200		5
2~1A2BT200605013	15	0	2	35600	103200		5
2~1A2BT200605014	15	0	2	35600	103200		5
2~1A2BT200605015	15	0	2	35600	103200		5
2~1A2BT200605016	15	0	2	35600	103200		5
2~1A2BT200605017	15	0	2	35600	103200		5
2~1A2BT200605018	15	0	2	35600	103200		5
2~1A2BT200605019	15	0	2	35600	103200		5
2~1A2BT200605020	15	0	2	35600	103200		5
2~1A2BT200605021	15	0	2	35600	103200		5
2~1A2BT200605022	15	0	2	35600	103200		5
2~1A2BT200605023	15	0	2	35600	103200		5
2~1A2BT200605024	15	0	2	35600	103200		5
2~1A2BT200605025	15	0	2	35600	103200		5
2~1A2BT200605026	15	0	2	35600	103200		5
2~1A2BT200605027	15	0	2	35600	103200		5
2~1A2BT200605028	15	0	2	35600	103200		5
2~1A2BT200605029	15	0	2	35600	103200		5
2~1A2BT200605030	15	0	2	35600	103200		5
2~DX1047	15	0	2	35600	103200		5
2~DX1058	15	0	2	35600	103200		5
2~DX1131	15	0	2	35600	103200		5
2~DX1146	15	0	2	35600	103200		5
2~DX1170	15	0	2	35600	103200		5
2~DX1175	15	0	2	35600	103200		5
46~UZB-400	22	1	1	41300	69270		4
46~UZB-401	22	1	1	41300	69270		4
46~UZB-410	22	1	1	41300	69270		4
46~UZB-411	22	1	1	41300	69270		4
46~UZB-412	22	1	1	41300	69270		4
46~UZB-416	22	1	1	41300	69270		4
46~UZB-417	22	1	1	41300	69270		4
46~UZB-420	22	1	1	41300	69270		4
46~UZB-421	22	1	1	41300	69270		4
46~UZB-422	22	1	1	41300	69270		4
46~UZB-425	22	1	1	41300	69270		4
46~UZB-427	22	1	1	41300	69270		4
46~UZB-431	22	1	1	41300	69270		4
187~Esk20	47	2	3	64480	172860		1
187~Esk22	47	2	3	64480	172860		1
187~Esk29	47	2	3	64480	172860		1
187~Esk38	47	2	3	64480	172860		1
Eskimo_GS000019998	47	2	3	66020	169710		1
Eskimo_GS000019999	47	2	3	66020	169710		1
Eskimo_GS000020000	47	2	3	66020	169710		1
93~ADR00089	47	2	3	66020	169710		1
93~ADR00090	47	2	3	66020	169710		1
93~ADR00092	47	2	3	66020	169710		1
93~ADR00093	47	2	3	66020	169710		1
93~ADR00096	47	2	3	66020	169710		1
93~ADR00098	47	2	3	66020	169710		1
93~ADR00102	47	2	3	66020	169710		1
188~15	47	2	3	66020	169710		1
188~22	47	2	3	66020	169710		1
188~23	47	2	3	66020	169710		1
188~25	47	2	3	66020	169710		1
93~Nesk8	47	2	3	66020	169710		1
189~Sir14	47	2	3	64400	173900		1
189~Sir26	47	2	3	64400	173900		1
189~Sir43	47	2	3	64400	173900		1
189~Sir77	47	2	3	64400	173900		1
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
94~GL01	15	1	1	24800	105300		5
94~GL02	15	1	1	24800	105300		5
94~GL07	15	1	1	24800	105300		5
94~GL09	15	1	1	24800	105300		5
94~GL10	15	1	1	24800	105300		5
94~GL16	15	1	1	24800	105300		5
94~GL20	15	1	1	24800	105300		5
94~GL24	15	1	1	24800	105300		5
190~Han1968	15	1	5	29300	106300		5
190~Han2150	15	1	5	29300	106300		5
190~Han516	15	1	5	29300	106300		5
157~Han1467	15	1	5	26100	119300		5
157~Han1619	15	1	5	26100	119300		5
157~Han1900	15	1	5	26100	119300		5
157~Han1934	15	1	5	26100	119300		5
157~Han1994	15	1	5	26100	119300		5
95~Han1207	15	1	5	23200	113200		5
95~Han1235	15	1	5	23200	113200		5
95~Han1415	15	1	5	23200	113200		5
95~Han1432	15	1	5	23200	113200		5
95~Han1434	15	1	5	23200	113200		5
95~Han2087	15	1	5	23200	113200		5
95~Han2088	15	1	5	23200	113200		5
227~32731808175485.ped	15	1	1	32270	114000		6
227~39771808186953.ped	15	1	1	32270	114000		6
227~58781808175701.ped	15	1	1	32270	114000		6
280~34671808175734.ped	15	1	1	32270	114000		6
280~64451808176615.ped	15	1	1	32270	114000		6
228~25461808178912.ped	15	1	1	32270	114000		6
228~42311808189234.ped	15	1	1	32270	114000		6
228~69791808179035.ped	15	1	1	32270	114000		6
191~32481808175474.ped	15	1	1	32270	114000		6
191~45551808189658.ped	15	1	1	32270	114000		6
191~64351808176770.ped	15	1	1	32270	114000		6
191~73321808176737.ped	15	1	1	32270	114000		6
Han_Guizhou_3247_73661808176785.ped	15	1	1	32270	114000		6
Han_Guizhou_3324_40321808178750.ped	15	1	1	32270	114000		6
158~Han1226	15	1	1	34800	113600		5
158~Han1243	15	1	1	34800	113600		5
158~Han1713	15	1	1	34800	113600		5
158~Han1714	15	1	1	34800	113600		5
158~Han894	15	1	1	34800	113600		5
159~Han2161	15	1	1	30500	114300		5
159~Han2162	15	1	1	30500	114300		5
159~Han788	15	1	1	30500	114300		5
159~Han789	15	1	1	30500	114300		5
159~Han874	15	1	1	30500	114300		5
116~Han1452	15	1	1	32100	118800		5
116~Han1962	15	1	1	32100	118800		5
116~Han2054	15	1	1	32100	118800		5
116~Han2057	15	1	1	32100	118800		5
116~Han2058	15	1	1	32100	118800		5
116~Han2076	15	1	1	32100	118800		5
116~Han2090	15	1	1	32100	118800		5
82~Han1329	15	1	1	36600	117000		5
82~Han1616	15	1	1	36600	117000		5
82~Han1840	15	1	1	36600	117000		5
82~Han1916	15	1	1	36600	117000		5
82~Han1978	15	1	1	36600	117000		5
82~Han220	15	1	1	36600	117000		5
82~Han25	15	1	1	36600	117000		5
82~Han4	15	1	1	36600	117000		5
82~Han853	15	1	1	36600	117000		5
229~Han24	15	1	5	31200	121500		5
229~Han496	15	1	5	31200	121500		5
96~Han115	15	1	1	37900	112500		5
96~Han1603	15	1	1	37900	112500		5
96~Han1843	15	1	1	37900	112500		5
96~Han1897	15	1	1	37900	112500		5
96~Han1899	15	1	1	37900	112500		5
96~Han1970	15	1	1	37900	112500		5
96~Han790	15	1	1	37900	112500		5
96~Han855	15	1	1	37900	112500		5
117~Han1709	15	1	1	30700	104100		5
117~Han1917	15	1	1	30700	104100		5
117~Han2044	15	1	1	30700	104100		5
117~Han2145	15	1	1	30700	104100		5
117~Han2147	15	1	1	30700	104100		5
117~Han2151	15	1	1	30700	104100		5
117~Han2155	15	1	1	30700	104100		5
160~Han192	15	1	5	30300	120200		5
160~Han278	15	1	5	30300	120200		5
160~Han53	15	1	5	30300	120200		5
160~Han605	15	1	5	30300	120200		5
160~Han993	15	1	5	30300	120200		5
281~2Af	48	0	0	33500	70000		6
281~6Af	48	0	0	33500	70000		6
47~HGDP00099	48	0	0	33500	70000		6
47~HGDP00102	48	0	0	33500	70000		6
47~HGDP00103	48	0	0	33500	70000		6
47~HGDP00106	48	0	0	33500	70000		6
47~HGDP00109	48	0	0	33500	70000		6
47~HGDP00115	48	0	0	33500	70000		6
47~HGDP00116	48	0	0	33500	70000		6
47~HGDP00118	48	0	0	33500	70000		6
47~HGDP00120	48	0	0	33500	70000		6
47~HGDP00121	48	0	0	33500	70000		6
47~HGDP00122	48	0	0	33500	70000		6
47~HGDP00124	48	0	0	33500	70000		6
47~HGDP00125	48	0	0	33500	70000		6
47~HGDP00127	48	0	0	33500	70000		6
161~HGDP01233	15	0	2	47500	133500		6
161~HGDP01234	15	0	2	47500	133500		6
161~HGDP01237	15	0	2	47500	133500		6
161~HGDP01238	15	0	2	47500	133500		6
Hui_1A2BT200605091	15	1	1	38470	106270		5
Hui_1A2BT200605092	15	1	1	38470	106270		5
Hui_1A2BT200605093	15	1	1	38470	106270		5
Hui_1A2BT200605094	15	1	1	38470	106270		5
Hui_1A2BT200605095	15	1	1	38470	106270		5
Hui_1A2BT200605096	15	1	1	38470	106270		5
Hui_1A2BT200605097	15	1	1	38470	106270		5
Hui_1A2BT200605098	15	1	1	38470	106270		5
Hui_1A2BT200605099	15	1	1	38470	106270		5
Hui_1A2BT200605100	15	1	1	38470	106270		5
Hui_1A2BT200605101	15	1	1	38470	106270		5
Hui_1A2BT200605102	15	1	1	38470	106270		5
Hui_1A2BT200605103	15	1	1	38470	106270		5
Hui_1A2BT200605104	15	1	1	38470	106270		5
Hui_1A2BT200605105	15	1	1	38470	106270		5
Hui_1A2BT200605106	15	1	1	38470	106270		5
Hui_1A2BT200605107	15	1	1	38470	106270		5
Hui_1A2BT200605108	15	1	1	38470	106270		5
Hui_1A2BT200605109	15	1	1	38470	106270		5
Hui_1A2BT200605110	15	1	1	38470	106270		5
Hui_1A2BT200605111	15	1	1	38470	106270		5
Hui_1A2BT200605112	15	1	1	38470	106270		5
Hui_1A2BT200605113	15	1	1	38470	106270		5
Hui_1A2BT200605114	15	1	1	38470	106270		5
Hui_Guizhou_6091_19721808171477.ped	15	1	1	27300	105300		5
283~15001702300209.ped	15	1	1	27300	105300		5
283~60631808171422.ped	15	1	1	27300	105300		5
61~14591808171232.ped	15	1	1	27300	105300		5
61~15001702300023.ped	15	1	1	27300	105300		5
61~15001702300045.ped	15	1	1	27300	105300		5
61~15001702300082.ped	15	1	1	27300	105300		5
61~15001702300138.ped	15	1	1	27300	105300		5
61~37141808171482.ped	15	1	1	27300	105300		5
61~41111808174639.ped	15	1	1	27300	105300		5
61~41141808209765.ped	15	1	1	27300	105300		5
61~46251808171470.ped	15	1	1	27300	105300		5
61~67241808191313.ped	15	1	1	27300	105300		5
61~69701808171455.ped	15	1	1	27300	105300		5
97~10091808171506.ped	15	1	1	27300	105300		5
97~15001702300008.ped	15	1	1	27300	105300		5
97~15001702300202.ped	15	1	1	27300	105300		5
97~15001702300230.ped	15	1	1	27300	105300		5
97~19181808171501.ped	15	1	1	27300	105300		5
97~24941808171400.ped	15	1	1	27300	105300		5
97~30951808171514.ped	15	1	1	27300	105300		5
97~64931808191345.ped	15	1	1	27300	105300		5
62~15001702300084.ped	15	1	1	27300	105300		5
62~15001702300112.ped	15	1	1	27300	105300		5
62~15001702300203.ped	15	1	1	27300	105300		5
62~15001702300205.ped	15	1	1	27300	105300		5
62~15001702300217.ped	15	1	1	27300	105300		5
62~16341808209803.ped	15	1	1	27300	105300		5
62~28831808191334.ped	15	1	1	27300	105300		5
62~30291808191346.ped	15	1	1	27300	105300		5
62~51931808209774.ped	15	1	1	27300	105300		5
62~55081808209759.ped	15	1	1	27300	105300		5
62~60401808171499.ped	15	1	1	27300	105300		5
56~11601808171276.ped	15	1	1	27300	105300		5
56~15001702300028.ped	15	1	1	27300	105300		5
56~15001702300077.ped	15	1	1	27300	105300		5
56~15001702300173.ped	15	1	1	27300	105300		5
56~15001702300176.ped	15	1	1	27300	105300		5
56~15001702300206.ped	15	1	1	27300	105300		5
56~27301808171395.ped	15	1	1	27300	105300		5
56~35981808171434.ped	15	1	1	27300	105300		5
56~43581808174601.ped	15	1	1	27300	105300		5
56~44121808191322.ped	15	1	1	27300	105300		5
56~66801808209822.ped	15	1	1	27300	105300		5
56~73001808171427.ped	15	1	1	27300	105300		5
118~Kor57	47	2	3	57200	156900		1
118~Kor60	47	2	3	57200	156900		1
118~Kor62	47	2	3	57200	156900		1
118~Kor72	47	2	3	57200	156900		1
118~Kor76	47	2	3	57200	156900		1
118~Kor78	47	2	3	57200	156900		1
134~HGDP00747	49	4	6	38000	138000		6
134~HGDP00748	49	4	6	38000	138000		6
134~HGDP00749	49	4	6	38000	138000		6
134~HGDP00750	49	4	6	38000	138000		6
134~HGDP00751	49	4	6	38000	138000		6
134~HGDP00754	49	4	6	38000	138000		6
135~kalmyk11	47	0	2	46060	45100		1
135~kalmyk13	47	0	2	46060	45100		1
135~kalmyk14	47	0	2	46060	45100		1
135~kalmyk22	47	0	2	46060	45100		1
135~kalmyk9	47	0	2	46060	45100		1
39~KKA-004	22	0	0	43000	59000		4
39~KKA-007	22	0	0	43000	59000		4
39~KKA-009	22	0	0	43000	59000		4
39~KKA-011	22	0	0	43000	59000		4
39~KKA-012	22	0	0	43000	59000		4
39~KKA-014	22	0	0	43000	59000		4
39~KKA-016	22	0	0	43000	59000		4
39~KKA-019	22	0	0	43000	59000		4
39~KKA-023	22	0	0	43000	59000		4
39~KKA-027	22	0	0	43000	59000		4
39~KKA-040	22	0	0	43000	59000		4
39~KKA-042	22	0	0	43000	59000		4
39~KKA-046	22	0	0	43000	59000		4
39~KKA-051	22	0	0	43000	59000		4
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
98~HK03	15	0	0	38500	94300		5
98~HK14	15	0	0	38500	94300		5
98~HK15	15	0	0	38500	94300		5
98~HK4	15	0	0	38500	94300		5
98~HKC109	15	0	0	38500	94300		5
98~HKC140	15	0	0	38500	94300		5
98~HKC29	15	0	0	38500	94300		5
98~HKC90	15	0	0	38500	94300		5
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
26~KZH-1593	23	0	0	50170	57100		4
26~KZH-1611	47	0	0	53460	73520		4
26~KZH-1614	23	0	0	50170	57100		4
26~KZH-1629	23	0	0	52000	69000		4
26~KZH-1633	47	0	0	53460	73520		4
26~KZH-1650	23	0	0	49570	82370		4
26~KZH-1680	23	0	0	49570	82370		4
26~KZH-1689	23	0	0	52000	69000		4
26~KZH-1696	23	0	0	49570	82370		4
26~KZH-1708	23	0	0	49570	82370		4
26~KZH-1718	23	0	0	49570	82370		4
26~KZH-1722	23	0	0	52000	69000		4
26~KZH-1724	23	0	0	51140	51220		4
26~KZH-1725	47	0	0	53460	73520		4
26~KZH-1730	23	0	0	49570	82370		4
26~KZH-1735	47	0	0	53460	73520		4
26~KZH-1750	47	0	0	53460	73520		4
26~KZH-1752	47	0	0	53460	73520		4
63~11481809290385	23	0	0	45000	77560		7
63~15721809290381	23	0	0	45000	77560		7
63~18191809290450	23	0	0	45000	77560		7
63~24861809199807	23	0	0	45000	77560		7
63~31001809197922	23	0	0	45000	77560		7
63~34831809290383	23	0	0	45000	77560		7
63~38301809290286	23	0	0	45000	77560		7
63~49461809196522	23	0	0	45000	77560		7
63~50811809199872	23	0	0	45000	77560		7
63~70141809290363	23	0	0	45000	77560		7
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
101~Khs-402	47	0	0	55000	89000		4
101~Khs-403	47	0	0	55000	89000		4
101~Khs-421	47	0	0	55000	89000		4
101~Khs-424	47	0	0	55000	89000		4
101~Khs-491	47	0	0	55000	89000		4
101~Khs-493	47	0	0	55000	89000		4
101~Khs-527	47	0	0	55000	89000		4
27~Khakass2	47	0	0	55000	89000		4
27~Khakass4	47	0	0	55000	89000		4
27~Khakass6	47	0	0	55000	89000		4
27~Khs-005	47	0	0	55000	89000		4
27~Khs-006	47	0	0	55000	89000		4
27~Khs-010	47	0	0	55000	89000		4
27~Khs-011	47	0	0	55000	89000		4
27~Khs-119	47	0	0	55000	89000		4
27~Khs-168	47	0	0	55000	89000		4
27~Khs-190	47	0	0	55000	89000		4
27~Khs-301	47	0	0	55000	89000		4
27~Khs-302	47	0	0	53000	90000		4
27~Khs-303	47	0	0	53000	90000		4
27~Khs-306	47	0	0	53000	90000		4
27~Khs-308	47	0	0	53000	90000		4
27~Khs-309	47	0	0	53000	90000		4
27~Khs-422	47	0	0	55000	89000		4
65~BUR-101	47	0	2	50680	114600		4
65~BUR-103	47	0	2	50680	114600		4
65~BUR-155	47	0	2	50680	114600		4
65~BUR-238	47	0	2	50680	114600		4
65~BUR-500	47	0	2	50680	114600		4
65~EV-114	47	0	2	50680	114600		4
65~EV-132	47	0	2	50680	114600		4
65~EV-139	47	0	2	50680	114600		4
65~EV-148	47	0	2	50680	114600		4
65~EV-175	47	0	2	50680	114600		4
84~Bishkek28442	10	0	0	42870	74620		1
84~Bishkek28443	10	0	0	42870	74620		1
84~Bishkek28445	10	0	0	42870	74620		1
84~Bishkek28446	10	0	0	42870	74620		1
84~Bishkek28449	10	0	0	42870	74620		1
84~Bishkek28451	10	0	0	42870	74620		1
84~Bishkek28452	10	0	0	42870	74620		1
84~Bishkek28454	10	0	0	42870	74620		1
84~Bishkek28456	10	0	0	42870	74620		1
52~KZ12	15	0	0	43800	87700		5
52~KZ15	15	0	0	43800	87700		5
52~KZ22	15	0	0	43800	87700		5
52~KZ35	15	0	0	43800	87700		5
52~KZ46	15	0	0	43800	87700		5
52~KZ52	15	0	0	43800	87700		5
52~KZ65	15	0	0	43800	87700		5
52~KZ73	15	0	0	43800	87700		5
52~KZ77	15	0	0	43800	87700		5
52~KZ78	15	0	0	43800	87700		5
52~KZ81	15	0	0	43800	87700		5
52~KZ83	15	0	0	43800	87700		5
52~KZ87	15	0	0	43800	87700		5
28~10071809291189	27	4	7	37600	127000		1
28~10721809199017	27	4	7	37600	127000		1
28~11551809198588	27	4	7	37600	127000		1
28~13381809195639	27	4	7	37600	127000		1
28~21151810065306	27	4	7	37600	127000		1
28~25601809198913	27	4	7	37600	127000		1
28~28781809199604	27	4	7	37600	127000		1
28~29571809199769	27	4	7	37600	127000		1
28~30371809199788	27	4	7	37600	127000		1
28~31371809195294	27	4	7	37600	127000		1
28~31811809198615	27	4	7	37600	127000		1
28~33321809195706	27	4	7	37600	127000		1
28~35791809198887	27	4	7	37600	127000		1
28~40161809198883	27	4	7	37600	127000		1
28~52571809198637	27	4	7	37600	127000		1
28~66091809195711	27	4	7	37600	127000		1
28~66921809195296	27	4	7	37600	127000		1
28~96821809190425	27	4	7	37600	127000		1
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
6~Korean1	27	4	7	37600	127000		1
6~Korean10	27	4	7	37600	127000		1
6~Korean11	27	4	7	37600	127000		1
6~Korean12	27	4	7	37600	127000		1
6~Korean13	27	4	7	37600	127000		1
6~Korean14	27	4	7	37600	127000		1
6~Korean15	27	4	7	37600	127000		1
6~Korean16	27	4	7	37600	127000		1
6~Korean17	27	4	7	37600	127000		1
6~Korean18	27	4	7	37600	127000		1
6~Korean19	27	4	7	37600	127000		1
6~Korean2	27	4	7	37600	127000		1
6~Korean20	27	4	7	37600	127000		1
6~Korean21	27	4	7	37600	127000		1
6~Korean22	27	4	7	37600	127000		1
6~Korean23	27	4	7	37600	127000		1
6~Korean24	27	4	7	37600	127000		1
6~Korean25	27	4	7	37600	127000		1
6~Korean26	27	4	7	37600	127000		1
6~Korean27	27	4	7	37600	127000		1
6~Korean28	27	4	7	37600	127000		1
6~Korean29	27	4	7	37600	127000		1
6~Korean3	27	4	7	37600	127000		1
6~Korean30	27	4	7	37600	127000		1
6~Korean4	27	4	7	37600	127000		1
6~Korean5	27	4	7	37600	127000		1
6~Korean6	27	4	7	37600	127000		1
6~Korean7	27	4	7	37600	127000		1
6~Korean8	27	4	7	37600	127000		1
6~Korean9	27	4	7	37600	127000		1
Koryak_GRC11052240_Koryak20	47	2	3	57200	156900		1
Koryak_GRC11052241_Koryak25	47	2	3	57200	156900		1
Koryak_GRC11052242_Koryak28	47	2	3	57200	156900		1
Koryak_GRC11052243_Koryak30	47	2	3	57200	156900		1
Koryak_GRC11052244_Koryak37	47	2	3	57200	156900		1
Koryak_GRC11052245_Koryak38	47	2	3	57200	156900		1
Koryak_GRC11052248_Koryak42	47	2	3	57200	156900		1
Koryak_GRC11052249_Koryak43	47	2	3	57200	156900		1
137~GS000016169	47	2	3	57200	156900		1
137~GS000019992	47	2	3	57200	156900		1
137~GS000019993	47	2	3	57200	156900		1
137~GS000019994	47	2	3	57200	156900		1
137~GS000019995	47	2	3	57200	156900		1
11~BijieManchu01	15	0	2	27300	105300		5
11~BijieManchu02	15	0	2	27300	105300		5
11~BijieManchu03	15	0	2	27300	105300		5
11~BijieManchu04	15	0	2	27300	105300		5
11~BijieManchu05	15	0	2	27300	105300		5
11~BijieManchu06	15	0	2	27300	105300		5
11~BijieManchu07	15	0	2	27300	105300		5
11~BijieManchu08	15	0	2	27300	105300		5
11~BijieManchu09	15	0	2	27300	105300		5
11~BijieManchu10	15	0	2	27300	105300		5
11~BijieManchu11	15	0	2	27300	105300		5
11~BijieManchu12	15	0	2	27300	105300		5
11~BijieManchu13	15	0	2	27300	105300		5
11~BijieManchu14	15	0	2	27300	105300		5
11~BijieManchu15	15	0	2	27300	105300		5
11~BijieManchu16	15	0	2	27300	105300		5
11~BijieManchu17	15	0	2	27300	105300		5
11~BijieManchu18	15	0	2	27300	105300		5
11~BijieManchu19	15	0	2	27300	105300		5
11~BijieManchu20	15	0	2	27300	105300		5
11~BijieManchu21	15	0	2	27300	105300		5
11~BijieManchu22	15	0	2	27300	105300		5
11~BijieManchu23	15	0	2	27300	105300		5
11~BijieManchu24	15	0	2	27300	105300		5
11~BijieManchu25	15	0	2	27300	105300		5
11~BijieManchu26	15	0	2	27300	105300		5
11~BijieManchu27	15	0	2	27300	105300		5
Manchu_GRC11054405_Manchu02	15	0	2	41800	123430		5
Manchu_GRC11054406_Manchu06	15	0	2	41800	123430		5
Manchu_GRC11054407_Manchu27	15	0	2	41800	123430		5
Manchu_GRC11054408_Manchu28	15	0	2	41800	123430		5
Manchu_GRC11054409_Manchu36	15	0	2	41800	123430		5
Manchu_GRC11054410_Manchu43	15	0	2	41800	123430		5
Manchu_GRC11054411_Manchu44	15	0	2	41800	123430		5
Manchu_GRC11054412_Manchu52	15	0	2	41800	123430		5
Manchu_GRC11054413_Manchu53	15	0	2	41800	123430		5
Manchu_GRC11054414_Manchu58	15	0	2	41800	123430		5
Manchu_GRC11054415_Manchu60	15	0	2	41800	123430		5
Manchu_GRC11054416_Manchu63	15	0	2	41800	123430		5
Manchu_GRC11054417_Manchu72	15	0	2	41800	123430		5
Manchu_GRC11054418_Manchu83	15	0	2	41800	123430		5
9~Jinsha01	15	0	2	27300	105300		5
9~Jinsha02	15	0	2	27300	105300		5
9~Jinsha03	15	0	2	27300	105300		5
9~Jinsha04	15	0	2	27300	105300		5
9~Jinsha05	15	0	2	27300	105300		5
9~Jinsha06	15	0	2	27300	105300		5
9~Jinsha07	15	0	2	27300	105300		5
9~Jinsha08	15	0	2	27300	105300		5
9~Jinsha09	15	0	2	27300	105300		5
9~Jinsha10	15	0	2	27300	105300		5
9~Jinsha11	15	0	2	27300	105300		5
9~Jinsha12	15	0	2	27300	105300		5
9~Jinsha13	15	0	2	27300	105300		5
9~Jinsha14	15	0	2	27300	105300		5
9~Jinsha15	15	0	2	27300	105300		5
9~Jinsha16	15	0	2	27300	105300		5
9~Jinsha17	15	0	2	27300	105300		5
9~Jinsha18	15	0	2	27300	105300		5
9~Jinsha19	15	0	2	27300	105300		5
9~Jinsha20	15	0	2	27300	105300		5
9~Jinsha21	15	0	2	27300	105300		5
9~Jinsha22	15	0	2	27300	105300		5
9~Jinsha23	15	0	2	27300	105300		5
9~Jinsha24	15	0	2	27300	105300		5
9~Jinsha25	15	0	2	27300	105300		5
9~Jinsha26	15	0	2	27300	105300		5
9~Jinsha27	15	0	2	27300	105300		5
9~Jinsha28	15	0	2	27300	105300		5
32~11991809195240	15	0	2	41800	123430		5
32~18921809291233	15	0	2	41800	123430		5
32~29901809198592	15	0	2	41800	123430		5
32~30661809199374	15	0	2	41800	123430		5
32~31581809198549	15	0	2	41800	123430		5
32~36721809291211	15	0	2	41800	123430		5
32~43611809199117	15	0	2	41800	123430		5
32~45631809199781	15	0	2	41800	123430		5
32~50951809198918	15	0	2	41800	123430		5
32~51701809195219	15	0	2	41800	123430		5
32~53801809198882	15	0	2	41800	123430		5
32~64661809199738	15	0	2	41800	123430		5
32~66791809198770	15	0	2	41800	123430		5
32~68771809198886	15	0	2	41800	123430		5
32~72091809195303	15	0	2	41800	123430		5
32~97381809190420	15	0	2	41800	123430		5
0~B0002	15	0	2	41800	123430		5
0~B0003	15	0	2	41800	123430		5
0~B0005	15	0	2	41800	123430		5
0~B0006	15	0	2	41800	123430		5
0~B0011	15	0	2	41800	123430		5
0~B0016	15	0	2	41800	123430		5
0~B0017	15	0	2	41800	123430		5
0~B0019	15	0	2	41800	123430		5
0~B0020	15	0	2	41800	123430		5
0~B0023	15	0	2	41800	123430		5
0~B0024	15	0	2	41800	123430		5
0~B0025	15	0	2	41800	123430		5
Manchu_Liaoning_15ManX_B0025_2	15	0	2	41800	123430		5
0~B0026	15	0	2	41800	123430		5
0~B0027	15	0	2	41800	123430		5
0~B0029	15	0	2	41800	123430		5
0~B0030	15	0	2	41800	123430		5
0~B0031	15	0	2	41800	123430		5
0~B0034	15	0	2	41800	123430		5
0~B0036	15	0	2	41800	123430		5
0~B0037	15	0	2	41800	123430		5
0~B0040	15	0	2	41800	123430		5
0~B0042	15	0	2	41800	123430		5
0~B0045	15	0	2	41800	123430		5
0~B0046	15	0	2	41800	123430		5
0~B0047	15	0	2	41800	123430		5
0~B0049	15	0	2	41800	123430		5
0~B0054	15	0	2	41800	123430		5
0~B0056	15	0	2	41800	123430		5
0~B0059	15	0	2	41800	123430		5
0~B0061	15	0	2	41800	123430		5
0~B0064	15	0	2	41800	123430		5
0~B0065	15	0	2	41800	123430		5
0~B0069	15	0	2	41800	123430		5
0~B0071	15	0	2	41800	123430		5
0~B0076	15	0	2	41800	123430		5
0~B0077	15	0	2	41800	123430		5
0~B0079	15	0	2	41800	123430		5
0~B0083	15	0	2	41800	123430		5
0~B0084	15	0	2	41800	123430		5
0~B0085	15	0	2	41800	123430		5
0~B0087	15	0	2	41800	123430		5
0~B0088	15	0	2	41800	123430		5
0~B0104	15	0	2	41800	123430		5
0~B0108	15	0	2	41800	123430		5
0~B0118	15	0	2	41800	123430		5
0~B0138	15	0	2	41800	123430		5
0~B0140	15	0	2	41800	123430		5
Manchu_Liaoning_15ManX_B0140_2	15	0	2	41800	123430		5
0~B0141	15	0	2	41800	123430		5
103~Mansi43	47	2	3	60200	66470		1
103~Mansi48	47	2	3	60200	66470		1
103~Mansi56	47	2	3	60200	66470		1
103~Mansi76	47	2	3	63800	61450		1
103~Mansi79	47	2	3	63800	61450		1
103~Mansi91	47	2	3	63800	61450		1
103~Mansi94	47	2	3	63800	61450		1
33~J17	15	1	1	24800	108300		5
33~J29	15	1	1	24800	108300		5
33~J32	15	1	1	24800	108300		5
33~J33	15	1	1	24800	108300		5
33~J36	15	1	1	24800	108300		5
33~J6	15	1	1	24800	108300		5
33~J9	15	1	1	24800	108300		5
33~W10	15	1	1	24800	108300		5
33~W11	15	1	1	24800	108300		5
33~W13	15	1	1	24800	108300		5
33~W14	15	1	1	24800	108300		5
33~W15	15	1	1	24800	108300		5
33~W26	15	1	1	24800	108300		5
33~W29	15	1	1	24800	108300		5
33~W3	15	1	1	24800	108300		5
33~W41	15	1	1	24800	108300		5
14~Bijie1	9	0	2	48000	96000		4
14~Bijie10	9	0	2	48000	96000		4
14~Bijie11	9	0	2	48000	96000		4
14~Bijie12	9	0	2	48000	96000		4
14~Bijie13	9	0	2	48000	96000		4
14~Bijie14	9	0	2	48000	96000		4
14~Bijie15	9	0	2	48000	96000		4
14~Bijie16	9	0	2	48000	96000		4
14~Bijie17	9	0	2	48000	96000		4
14~Bijie18	9	0	2	48000	96000		4
14~Bijie19	9	0	2	48000	96000		4
14~Bijie2	9	0	2	48000	96000		4
14~Bijie20	9	0	2	48000	96000		4
14~Bijie21	9	0	2	48000	96000		4
14~Bijie22	9	0	2	48000	96000		4
14~Bijie23	9	0	2	48000	96000		4
14~Bijie24	9	0	2	48000	96000		4
14~Bijie25	9	0	2	48000	96000		4
14~Bijie26	9	0	2	48000	96000		4
14~Bijie3	9	0	2	48000	96000		4
14~Bijie4	9	0	2	48000	96000		4
14~Bijie5	9	0	2	48000	96000		4
14~Bijie6	9	0	2	48000	96000		4
14~Bijie7	9	0	2	48000	96000		4
14~Bijie8	9	0	2	48000	96000		4
14~Bijie9	9	0	2	48000	96000		4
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
1~10501809288926	9	0	2	48000	96000		4
1~11911809296061	9	0	2	48000	96000		4
1~12031809296839	9	0	2	48000	96000		4
1~12501809306197	9	0	2	48000	96000		4
1~13721809217907	9	0	2	48000	96000		4
1~17371809288951	9	0	2	48000	96000		4
1~18891809210920	9	0	2	48000	96000		4
1~22551809210977	9	0	2	48000	96000		4
1~22641808164944	9	0	2	48000	96000		4
1~22711809298037	9	0	2	48000	96000		4
1~23051809288846	9	0	2	48000	96000		4
1~29951809218380	9	0	2	48000	96000		4
1~30601809288887	9	0	2	48000	96000		4
1~31661809211106	9	0	2	48000	96000		4
1~32351809296156	9	0	2	48000	96000		4
1~34171809211056	9	0	2	48000	96000		4
1~39441809211045	9	0	2	48000	96000		4
1~43141809210924	9	0	2	48000	96000		4
1~44421809289007	9	0	2	48000	96000		4
1~46181809296161	9	0	2	48000	96000		4
1~46201809218379	9	0	2	48000	96000		4
1~50951809306243	9	0	2	48000	96000		4
1~52661809219373	9	0	2	48000	96000		4
1~53381809296101	9	0	2	48000	96000		4
1~55381809296824	9	0	2	48000	96000		4
1~56611809289031	9	0	2	48000	96000		4
1~57051809211097	9	0	2	48000	96000		4
1~57601809287969	9	0	2	48000	96000		4
1~60101809187336	9	0	2	48000	96000		4
1~60191809218096	9	0	2	48000	96000		4
1~61021809289026	9	0	2	48000	96000		4
1~64001809288852	9	0	2	48000	96000		4
1~67441809296932	9	0	2	48000	96000		4
1~70111809297093	9	0	2	48000	96000		4
1~72021809289030	9	0	2	48000	96000		4
1~73541809217962	9	0	2	48000	96000		4
1~73711809187856	9	0	2	48000	96000		4
1~74671809219121	9	0	2	48000	96000		4
1~78031809280160	9	0	2	48000	96000		4
53~26441810066177	9	0	2	48000	96000		4
53~27821809195803	9	0	2	48000	96000		4
53~28901809290406	9	0	2	48000	96000		4
53~29751809199839	9	0	2	48000	96000		4
53~31921809195847	9	0	2	48000	96000		4
53~49571809290306	9	0	2	48000	96000		4
53~50821810066264	9	0	2	48000	96000		4
53~59821809290376	9	0	2	48000	96000		4
53~60521809199875	9	0	2	48000	96000		4
53~60821809197137	9	0	2	48000	96000		4
53~66361809290390	9	0	2	48000	96000		4
53~75121809190078	9	0	2	48000	96000		4
53~88581809190248	9	0	2	48000	96000		4
15~MON-0006	9	0	2	48000	96000		4
15~MON-0023	9	0	2	48000	96000		4
15~MON-0045	9	0	2	47000	101000		4
15~MON-0078	9	0	2	48000	96000		4
15~MON-0089	9	0	2	47000	101000		4
15~MON-0165	9	0	2	47000	101000		4
15~MON-0209	9	0	2	48000	96000		4
15~MON-0263	9	0	2	48950	91160		4
15~MON-0281	9	0	2	47000	101000		4
15~MON-0292	9	0	2	48950	91160		4
15~MON-0299	9	0	2	48950	91160		4
15~MON-0309	9	0	2	48000	96000		4
15~MON-0312	9	0	2	48000	96000		4
15~MON-0328	9	0	2	48000	96000		4
15~MON-0344	9	0	2	47000	101000		4
15~MON-0348	9	0	2	47000	101000		4
15~MON-0352	9	0	2	47000	101000		4
15~MON-0423	9	0	2	48950	91160		4
15~MON-0425	9	0	2	48950	91160		4
15~MON-0441	9	0	2	48950	91160		4
15~MON-0453	9	0	2	48950	91160		4
15~MON-0465	9	0	2	47000	101000		4
15~MON-232	9	0	2	48950	91160		4
15~MON-558	9	0	2	48950	91160		4
15~MON-611	9	0	2	48950	91160		4
119~15851809198524	9	0	2	48000	96000		4
119~27381809290384	9	0	2	48000	96000		4
119~40641809196687	9	0	2	48000	96000		4
119~51161810065863	9	0	2	48000	96000		4
119~59721809197163	9	0	2	48000	96000		4
119~68111809196761	9	0	2	48000	96000		4
119~94741809190301	9	0	2	48000	96000		4
Mongola_HGDP01223	15	0	2	45000	111000		6
Mongola_HGDP01224	15	0	2	45000	111000		6
Mongola_HGDP01225	15	0	2	45000	111000		6
170~mongol107	9	0	2	47920	106920		8
170~mongol114	9	0	2	47920	106920		8
170~mongol115	9	0	2	47920	106920		8
170~mongol119	9	0	2	47920	106920		8
170~mongol120	9	0	2	47920	106920		8
34~A005	15	1	1	24800	108300		5
34~A015	15	1	1	24800	108300		5
34~A016	15	1	1	24800	108300		5
34~A019	15	1	1	24800	108300		5
34~A114	15	1	1	24800	108300		5
34~A123	15	1	1	24800	108300		5
34~B14	15	1	1	24800	108300		5
34~B18	15	1	1	24800	108300		5
34~B26	15	1	1	24800	108300		5
34~B3	15	1	1	24800	108300		5
34~B32	15	1	1	24800	108300		5
34~B43	15	1	1	24800	108300		5
34~B48	15	1	1	24800	108300		5
34~B49	15	1	1	24800	108300		5
34~B81	15	1	1	24800	108300		5
34~B87	15	1	1	24800	108300		5
66~AMU-547	47	0	2	52850	141250		4
66~AMU-549	47	0	2	52850	141250		4
66~AMU-555	47	0	2	52850	141250		4
66~AMU-559	47	0	2	52850	141250		4
66~AMU-561	47	0	2	52850	141250		4
66~AMU-601	47	0	2	52850	141250		4
66~AMU-610	47	0	2	52850	141250		4
66~AMU-628	47	0	2	52850	141250		4
66~AMU-631	47	0	2	52850	141250		4
66~AMU-636	47	0	2	52850	141250		4
Naxi_HGDP01337	15	3	4	26000	100000		6
Naxi_HGDP01338	15	3	4	26000	100000		6
Naxi_HGDP01339	15	3	4	26000	100000		6
Naxi_HGDP01342	15	3	4	26000	100000		6
Naxi_HGDP01344	15	3	4	26000	100000		6
199~AMU-156	47	0	2	52470	136590		4
199~AMU-160	47	0	2	52470	136590		4
199~AMU-696	47	0	2	52470	136590		4
Nenets_Forest_GRC11049662_Forest_Nentsi002	47	2	3	67500	76000		8
Nenets_Forest_GRC11049663_Forest_Nentsi009	47	2	3	67500	76000		8
Nenets_Forest_GRC11049664_Forest_Nentsi011	47	2	3	67500	76000		8
Nenets_Forest_GRC11049665_Forest_Nentsi017	47	2	3	67500	76000		8
Nenets_Forest_GRC11049666_Forest_Nentsi024	47	2	3	67500	76000		8
Nenets_Forest_GRC11049667_Forest_Nentsi028	47	2	3	67500	76000		8
Nenets_Forest_GRC11049668_Forest_Nentsi032	47	2	3	67500	76000		8
Nenets_Forest_GRC11049669_Forest_Nentsi047	47	2	3	67500	76000		8
Nenets_Forest_GRC11049671_Forest_Nentsi051	47	2	3	67500	76000		8
Nenets_Forest_GRC11049672_Forest_Nentsi053	47	2	3	67500	76000		8
Nenets_Forest_GRC11049675_Forest_Nentsi082	47	2	3	67500	76000		8
Nenets_Forest_GRC11049676_Forest_Nentsi092	47	2	3	67500	76000		8
Nenets_Forest_GRC11052199_Forest_Nentsi014	47	2	3	67500	76000		8
Nenets_Forest_GRC11052201_Forest_Nentsi037	47	2	3	67500	76000		8
Nenets_Forest_GRC11052202_Forest_Nentsi052	47	2	3	67500	76000		8
Nenets_Forest_GRC11052203_Forest_Nentsi058	47	2	3	67500	76000		8
Nenets_Forest_GRC11052204_Forest_Nentsi060	47	2	3	67500	76000		8
Nenets_Forest_GRC11052205_Forest_Nentsi063	47	2	3	67500	76000		8
Nenets_Forest_GRC11052206_Forest_Nentsi068	47	2	3	67500	76000		8
Nenets_Forest_GRC11052207_Forest_Nentsi075	47	2	3	67500	76000		8
Nenets_Forest_GRC11052208_Forest_Nentsi078	47	2	3	67500	76000		8
Nenets_Forest_GRC11052209_Forest_Nentsi079	47	2	3	67500	76000		8
Nenets_Forest_GRC11052210_Forest_Nentsi099	47	2	3	67500	76000		8
Nenets_Forest_GRC11052211_Forest_Nentsi100	47	2	3	67500	76000		8
Nenets_Forest_GRC11052212_Forest_Nentsi115	47	2	3	67500	76000		8
Nenets_Forest_GRC11052213_Forest_Nentsi117	47	2	3	67500	76000		8
Nenets_Forest_GRC11052214_Forest_Nentsi118	47	2	3	67500	76000		8
Nenets_Forest_GRC11052215_Forest_Nentsi127	47	2	3	67500	76000		8
73~nenets1	47	2	3	67500	76000		8
73~nenets10	47	2	3	67500	76000		8
73~nenets11	47	2	3	67500	76000		8
73~nenets13	47	2	3	67500	76000		8
73~nenets14	47	2	3	67500	76000		8
73~nenets15	47	2	3	67500	76000		8
73~nenets2	47	2	3	67500	76000		8
73~nenets4	47	2	3	67500	76000		8
73~nenets5	47	2	3	67500	76000		8
73~nenets9	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049731_Tundra_Nentsi002	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049732_Tundra_Nentsi005	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049733_Tundra_Nentsi008	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049735_Tundra_Nentsi035	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049736_Tundra_Nentsi045	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049737_Tundra_Nentsi059	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049738_Tundra_Nentsi072	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049739_Tundra_Nentsi105	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049740_Tundra_Nentsi114	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049741_Tundra_Nentsi115	47	2	3	67500	76000		8
Nenets_Tundra_GRC11049742_Tundra_Nentsi116	47	2	3	67500	76000		8
21~ADR00504	47	2	3	71000	95000		1
21~ADR00507	47	2	3	71000	95000		1
21~ADR00508	47	2	3	71000	95000		1
21~ADR00509	47	2	3	71000	95000		1
21~ADR00510	47	2	3	71000	95000		1
21~ADR00511	47	2	3	71000	95000		1
21~ADR00512	47	2	3	71000	95000		1
21~ADR00513	47	2	3	71000	95000		1
21~ADR00514	47	2	3	71000	95000		1
21~ADR00515	47	2	3	71000	95000		1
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
21~Nganassan1	47	2	3	71900	102500		1
21~Nganassan10	47	2	3	71900	102500		1
21~Nganassan12	47	2	3	71900	102500		1
21~Nganassan14	47	2	3	71900	102500		1
21~Nganassan15	47	2	3	71900	102500		1
21~Nganassan2	47	2	3	71900	102500		1
21~Nganassan3	47	2	3	71900	102500		1
21~Nganassan7	47	2	3	71900	102500		1
21~Nganassan8	47	2	3	71900	102500		1
Nganasan_nganassanVo32_1m	47	2	3	71900	102500		1
Nganasan_Nov_005	47	2	3	71900	102500		1
74~AMU-031	47	2	3	52850	141250		4
74~AMU-039	47	2	3	52850	141250		4
74~AMU-042	47	2	3	52850	141250		4
74~AMU-052	47	2	3	52850	141250		4
74~AMU-064	47	2	3	52850	141250		4
74~AMU-066	47	2	3	52850	141250		4
74~AMU-072	47	2	3	52850	141250		4
74~AMU-596	47	2	3	52850	141250		4
74~Nivkh120	47	2	3	53000	142500		8
29~GRC10047439	47	0	0	46200	48010		4
29~GRC10047441	47	0	0	46200	48010		4
29~GRC11053241	47	0	0	46200	48010		4
29~NOG-127	47	0	0	44400	41500		4
29~NOG-130	47	0	0	44400	41500		4
29~NOG-133	47	0	0	44400	41500		4
29~NOG-15	47	0	0	46200	48010		4
29~NOG-17	47	0	0	46200	48010		4
29~NOG-18	47	0	0	46200	48010		4
29~NOG-19	47	0	0	46200	48010		4
29~NOG-21	47	0	0	46200	48010		4
29~NOG-217	47	0	0	44400	41500		4
29~NOG-220	47	0	0	44400	41500		4
29~NOG-224	47	0	0	44400	41500		4
29~NOG-263	47	0	0	44400	41500		4
29~NOG-357	47	0	0	44400	41500		4
29~NOG-42	47	0	0	46200	48010		4
Oroqen_HGDP01203	15	0	2	50430	126500		6
Oroqen_HGDP01204	15	0	2	50430	126500		6
Oroqen_HGDP01205	15	0	2	50430	126500		6
41~14951808198103	15	3	4	25600	100230		5
41~25601808195980	15	3	4	25600	100230		5
41~26821808198142	15	3	4	25600	100230		5
41~27351808160131	15	3	4	25600	100230		5
41~29861808212711	15	3	4	25600	100230		5
41~31811808198136	15	3	4	25600	100230		5
41~32121808190198	15	3	4	25600	100230		5
41~33941808211805	15	3	4	25600	100230		5
41~37541808211818	15	3	4	25600	100230		5
41~56241808160133	15	3	4	25600	100230		5
41~59111808212730	15	3	4	25600	100230		5
41~73601808160154	15	3	4	25600	100230		5
41~74311808197463	15	3	4	25600	100230		5
41~84031808160321	15	3	4	25600	100230		5
104~DBA01	15	3	4	30800	101900		5
104~DBA017	15	3	4	30800	101900		5
104~DBA018	15	3	4	30800	101900		5
104~DBA19	15	3	4	30800	101900		5
104~DBB001	15	3	4	30800	101900		5
104~DBB002	15	3	4	30800	101900		5
104~DBB006	15	3	4	30800	101900		5
104~DBB007	15	3	4	30800	101900		5
105~BM02	15	3	4	30900	101100		5
105~BM10	15	3	4	30900	101100		5
105~BM18	15	3	4	30900	101100		5
105~BM24	15	3	4	30900	101100		5
105~BM26	15	3	4	30900	101100		5
105~BM28	15	3	4	30900	101100		5
105~BM32	15	3	4	30900	101100		5
105~BM37	15	3	4	30900	101100		5
3~1A2BT200605115	15	0	2	35800	102500		5
3~1A2BT200605116	15	0	2	35800	102500		5
3~1A2BT200605117	15	0	2	35800	102500		5
3~1A2BT200605118	15	0	2	35800	102500		5
3~1A2BT200605119	15	0	2	35800	102500		5
3~1A2BT200605120	15	0	2	35800	102500		5
3~1A2BT200605121	15	0	2	35800	102500		5
3~1A2BT200605122	15	0	2	35800	102500		5
3~1A2BT200605123	15	0	2	35800	102500		5
3~1A2BT200605124	15	0	2	35800	102500		5
3~1A2BT200605125	15	0	2	35800	102500		5
3~1A2BT200605126	15	0	2	35800	102500		5
3~1A2BT200605127	15	0	2	35800	102500		5
3~1A2BT200605128	15	0	2	35800	102500		5
3~1A2BT200605129	15	0	2	35800	102500		5
3~1A2BT200605130	15	0	2	35800	102500		5
3~1A2BT200605131	15	0	2	35800	102500		5
3~1A2BT200605132	15	0	2	35800	102500		5
3~1A2BT200605133	15	0	2	35800	102500		5
3~1A2BT200605134	15	0	2	35800	102500		5
3~1A2BT200605135	15	0	2	35800	102500		5
3~1A2BT200605136	15	0	2	35800	102500		5
3~1A2BT200605137	15	0	2	35800	102500		5
3~1A2BT200605138	15	0	2	35800	102500		5
3~1A2BT200605139	15	0	2	35800	102500		5
3~1A2BT200605140	15	0	2	35800	102500		5
3~SL1	15	0	2	35800	102500		5
3~SL10	15	0	2	35800	102500		5
3~SL15	15	0	2	35800	102500		5
3~SL2	15	0	2	35800	102500		5
3~SL3	15	0	2	35800	102500		5
3~SL6	15	0	2	35800	102500		5
3~SL7	15	0	2	35800	102500		5
3~SL9	15	0	2	35800	102500		5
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
43~Selkup121	47	2	3	65530	82300		1
43~Selkup15a	47	2	3	65530	82300		1
43~selkup2	47	2	3	65530	82300		1
43~Selkup21	47	2	3	65530	82300		1
43~Selkup220	47	2	3	65530	82300		1
43~Selkup3a	47	2	3	65530	82300		1
43~Selkup4	47	2	3	65530	82300		1
43~Selkup4a	47	2	3	65530	82300		1
43~selkup5	47	2	3	65530	82300		1
43~selkup7	47	2	3	65530	82300		1
43~selkup8	47	2	3	65530	82300		1
43~Selkup82	47	2	3	65530	82300		1
43~Selkup83	47	2	3	65530	82300		1
43~Selkup87	47	2	3	65530	82300		1
43~selkup9	47	2	3	65530	82300		1
She_HGDP01327	15	1	5	27000	119000		6
She_HGDP01328	15	1	5	27000	119000		6
She_HGDP01329	15	1	5	27000	119000		6
17~LG384	50	3	4	27200	88150		5
17~LG386	50	3	4	27200	88150		5
17~LG387	50	3	4	27200	88150		5
17~LG389	50	3	4	27200	88150		5
17~LG390	50	3	4	27200	88150		5
17~LG391	50	3	4	27200	88150		5
17~LG392	50	3	4	27200	88150		5
17~LG393	50	3	4	27200	88150		5
17~LG395	50	3	4	27200	88150		5
17~LG396	50	3	4	27200	88150		5
17~LG592	50	3	4	27200	88150		5
17~LG599	50	3	4	27200	88150		5
17~LG613	50	3	4	27200	88150		5
17~LG615	50	3	4	27200	88150		5
17~LG616	50	3	4	27200	88150		5
17~LG617	50	3	4	27200	88150		5
17~LG618	50	3	4	27200	88150		5
17~LG619	50	3	4	27200	88150		5
17~LG621	50	3	4	27200	88150		5
17~LG622	50	3	4	27200	88150		5
17~LG624	50	3	4	27200	88150		5
17~LG625	50	3	4	27200	88150		5
17~LG631	50	3	4	27200	88150		5
17~LG632	50	3	4	27200	88150		5
17~LG633	50	3	4	27200	88150		5
174~14	50	3	4	27200	88150		5
174~17	50	3	4	27200	88150		5
174~31	50	3	4	27200	88150		5
174~32	50	3	4	27200	88150		5
174~34	50	3	4	27200	88150		5
204~WB02	50	3	4	27200	88150		5
204~WB03	50	3	4	27200	88150		5
204~WB04	50	3	4	27200	88150		5
204~WB05	50	3	4	27200	88150		5
Sherpa_Sherpa04	50	3	4	27200	88150		5
Sherpa_Sherpa08	50	3	4	27200	88150		5
Sherpa_Sherpa09	50	3	4	27200	88150		5
Sherpa_Sherpa13	50	3	4	27200	88150		5
Sherpa_T_Sherpa-1	50	3	4	27200	88150		5
Sherpa_T_Sherpa-2	50	3	4	27200	88150		5
143~KHS-001	47	0	0	53300	90000		4
143~KHS-012	47	0	0	53300	90000		4
143~KHS-034	47	0	0	53300	90000		4
143~KHS-035	47	0	0	53300	90000		4
143~KHS-049	47	0	0	53300	90000		4
109~Shor-202	47	0	0	52750	88000		4
109~Shor-204	47	0	0	52750	88000		4
109~Shor-209	47	0	0	52750	88000		4
109~Shor-262	47	0	0	52750	88000		4
109~Shor-263	47	0	0	52750	88000		4
109~Shor-292	47	0	0	52750	88000		4
109~Shor-293	47	0	0	52750	88000		4
Shor_shor122	47	0	0	53300	90000		4
Shor_shor123	47	0	0	53300	90000		4
Shor_shor125	47	0	0	53300	90000		4
322~steppe2	47	0	0	46150	47590		7
322~steppe3	47	0	0	46150	47590		7
86~TTR-094	47	0	0	55230	52580		4
86~TTR-201	47	0	0	55230	52580		4
86~TTR-244	47	0	0	55230	52580		4
86~TTR-245	47	0	0	55230	52580		4
86~TTR-249	47	0	0	55230	52580		4
86~TTR-330	47	0	0	55230	52580		4
86~TTR-493	47	0	0	55230	52580		4
86~TTR-501	47	0	0	55230	52580		4
86~TTR-514	47	0	0	55230	52580		4
144~Lipka1	47	0	0	46150	47590		7
144~Lipka2	47	0	0	46150	47590		7
144~Lipka3	47	0	0	46150	47590		7
144~Lipka4	47	0	0	46150	47590		7
144~Lipka5	47	0	0	46150	47590		7
144~Lipka6	47	0	0	46150	47590		7
25~STA-003	47	0	0	57150	65770		4
25~STA-004	47	0	0	57150	65770		4
25~STA-006	47	0	0	57150	65770		4
25~STA-112	47	0	0	56890	66520		4
25~STA-116	47	0	0	56890	66520		4
25~STA-120	47	0	0	56890	66520		4
25~STA-122	47	0	0	56890	66520		4
25~STA-126	47	0	0	56890	66520		4
25~STA-128	47	0	0	56890	66520		4
25~STA-205	47	0	0	58100	68720		4
25~STA-211	47	0	0	58100	68720		4
25~STA-212	47	0	0	58100	68720		4
25~STA-237	47	0	0	58100	68720		4
25~STA-265	47	0	0	57930	69010		4
25~STA-297	47	0	0	58100	68720		4
25~STA-300	47	0	0	57930	69010		4
25~STA-304	47	0	0	57930	69010		4
25~STA-306	47	0	0	57930	69010		4
25~STA-309	47	0	0	57930	69010		4
145~STA-357	47	0	0	58100	68720		4
145~STA-362	47	0	0	58100	68720		4
145~STA-366	47	0	0	58100	68720		4
145~STA-434	47	0	0	58100	68720		4
145~STA-435	47	0	0	58100	68720		4
Teleut_GRC11052325_Teleut02	47	0	0	55370	86070		9
Teleut_GRC11052328_Teleut05	47	0	0	55370	86070		9
Teleut_GRC11052332_Teleut12	47	0	0	55370	86070		9
Teleut_GRC11052333_Teleut13	47	0	0	55370	86070		9
Teleut_GRC11052334_Teleut14	47	0	0	55370	86070		9
Teleut_GRC11052335_Teleut15	47	0	0	55370	86070		9
Teleut_GRC11052336_Teleut16	47	0	0	55370	86070		9
Teleut_GRC11056591_Teleut25	47	0	0	55370	86070		9
Teleut_GRC11056592_Teleut54	47	0	0	55370	86070		9
54~T141	15	3	4	31100	97200		5
54~T144	15	3	4	31100	97200		5
54~T173	15	3	4	31100	97200		5
54~T194	15	3	4	31100	97200		5
54~T196	15	3	4	31100	97200		5
54~T247	15	3	4	31100	97200		5
54~T273	15	3	4	31100	97200		5
54~T274	15	3	4	31100	97200		5
54~T282	15	3	4	31100	97200		5
54~T283	15	3	4	31100	97200		5
54~T363	15	3	4	31100	97200		5
54~T74	15	3	4	31100	97200		5
22~QH1	15	3	4	37300	100200		5
22~QH10	15	3	4	37300	100200		5
22~QH11	15	3	4	37300	100200		5
22~QH12	15	3	4	37300	100200		5
22~QH14	15	3	4	37300	100200		5
22~QH15	15	3	4	37300	100200		5
22~QH16	15	3	4	37300	100200		5
22~QH17	15	3	4	37300	100200		5
22~QH18	15	3	4	37300	100200		5
22~QH19	15	3	4	37300	100200		5
22~QH2	15	3	4	37300	100200		5
22~QH20	15	3	4	37300	100200		5
22~QH3	15	3	4	37300	100200		5
22~QH4	15	3	4	37300	100200		5
22~QH5	15	3	4	37300	100200		5
22~QH6	15	3	4	37300	100200		5
22~QH7	15	3	4	37300	100200		5
22~QH8	15	3	4	37300	100200		5
22~QH9	15	3	4	37300	100200		5
146~GN01	15	3	4	35000	102900		5
146~GN03	15	3	4	35000	102900		5
146~GN10	15	3	4	35000	102900		5
146~GN17	15	3	4	35000	102900		5
146~GN19	15	3	4	35000	102900		5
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
75~T125	15	3	4	30000	91100		5
75~T165	15	3	4	30000	91100		5
75~T170	15	3	4	30000	91100		5
75~T18	15	3	4	30000	91100		5
75~T181	15	3	4	30000	91100		5
75~T183	15	3	4	30000	91100		5
75~T185	15	3	4	30000	91100		5
75~T21	15	3	4	30000	91100		5
75~T76	15	3	4	30000	91100		5
87~T121	15	3	4	31500	92100		5
87~T187	15	3	4	31500	92100		5
87~T238	15	3	4	31500	92100		5
87~T278	15	3	4	31500	92100		5
87~T312	15	3	4	31500	92100		5
87~T320	15	3	4	31500	92100		5
87~T67	15	3	4	31500	92100		5
87~T91	15	3	4	31500	92100		5
76~T126	15	3	4	29200	91800		5
76~T127	15	3	4	29200	91800		5
76~T188	15	3	4	29200	91800		5
76~T190	15	3	4	29200	91800		5
76~T199	15	3	4	29200	91800		5
76~T200	15	3	4	29200	91800		5
76~T242	15	3	4	29200	91800		5
76~T248	15	3	4	29200	91800		5
76~T289	15	3	4	29200	91800		5
68~T189	15	3	4	29300	88900		5
68~T192	15	3	4	29300	88900		5
68~T215	15	3	4	29300	88900		5
68~T22	15	3	4	29300	88900		5
68~T291	15	3	4	29300	88900		5
68~T297	15	3	4	29300	88900		5
68~T41	15	3	4	29300	88900		5
68~T77	15	3	4	29300	88900		5
68~T78	15	3	4	29300	88900		5
68~T80	15	3	4	29300	88900		5
77~XL05	15	3	4	31000	100300		5
77~XL120	15	3	4	31000	100300		5
77~XL22	15	3	4	31000	100300		5
77~XL37	15	3	4	31000	100300		5
77~XL47	15	3	4	31000	100300		5
77~XL60	15	3	4	31000	100300		5
77~XL61	15	3	4	31000	100300		5
77~XL76	15	3	4	31000	100300		5
77~XL92	15	3	4	31000	100300		5
206~XHTB20	15	3	4	35800	102500		5
206~XHTB5	15	3	4	35800	102500		5
206~XHTB7	15	3	4	35800	102500		5
78~YJ01	15	3	4	30000	101000		5
78~YJ104	15	3	4	30000	101000		5
78~YJ111	15	3	4	30000	101000		5
78~YJ12	15	3	4	30000	101000		5
78~YJ14	15	3	4	30000	101000		5
78~YJ140	15	3	4	30000	101000		5
78~YJ25	15	3	4	30000	101000		5
78~YJ37	15	3	4	30000	101000		5
78~YJ39	15	3	4	30000	101000		5
175~Tibetan870	15	3	4	27800	99700		5
175~Tibetan871	15	3	4	27800	99700		5
175~Tibetan872	15	3	4	27800	99700		5
175~Tibetan937	15	3	4	27800	99700		5
Todzin_TUV-121	47	2	3	51000	94950		4
Todzin_TUV-195	47	2	3	51000	94950		4
Todzin_TUV-199	47	2	3	51000	94950		4
Tu_HGDP01347	15	3	4	36000	101000		6
Tu_HGDP01348	15	3	4	36000	101000		6
Tu_HGDP01349	15	3	4	36000	101000		6
Tu_HGDP01350	15	3	4	36000	101000		6
Tu_HGDP01355	15	3	4	36000	101000		6
69~Tuba1	47	0	0	51130	87000		1
69~Tuba10	47	0	0	51130	87000		1
69~Tuba11	47	0	0	51130	87000		1
69~Tuba12	47	0	0	51130	87000		1
69~Tuba13	47	0	0	51130	87000		1
69~Tuba15	47	0	0	51130	87000		1
69~Tuba16	47	0	0	51130	87000		1
69~Tuba2	47	0	0	51130	87000		1
69~Tuba6	47	0	0	51130	87000		1
69~Tuba9	47	0	0	51130	87000		1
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
Turkmen_GRC10046918_Turkmen124	22	0	0	42460	59610		1
Turkmen_GRC10046921_Turkmen320	22	0	0	42460	59610		1
Turkmen_GRC10046923_Turkmen325	22	0	0	42460	59610		1
Turkmen_GRC10046925_Turkmen340	22	0	0	42460	59610		1
Turkmen_GRC10046927_Turkmen352	22	0	0	42460	59610		1
37~TUR001	22	0	0	42460	59610		1
37~TUR007	22	0	0	42460	59610		1
37~TUR012	22	0	0	42460	59610		1
37~TUR016	22	0	0	42460	59610		1
37~TUR018	22	0	0	42460	59610		1
37~TUR025	22	0	0	42460	59610		1
37~TUR027	22	0	0	42460	59610		1
37~TUR028	22	0	0	42460	59610		1
37~TUR029	22	0	0	42460	59610		1
37~TUR032	22	0	0	42460	59610		1
37~TUR035	22	0	0	42460	59610		1
37~TUR036	22	0	0	42460	59610		1
37~TUR040	22	0	0	42460	59610		1
37~TUR046	22	0	0	42460	59610		1
37~TUR050	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB102_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB105_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB150_turkmen	22	0	0	42460	59610		1
Turkmen_Uzbekistan_UZB180_turkmen	22	0	0	42460	59610		1
Tuvinian_838_R02C02	47	0	0	51160	94470		4
250~R01C01	47	0	0	51160	94470		4
250~R02C01	47	0	0	51160	94470		4
250~R02C02	47	0	0	51160	94470		4
251~R01C01	47	0	0	51160	94470		4
251~R02C01	47	0	0	51160	94470		4
251~R02C02	47	0	0	51160	94470		4
252~R01C01	47	0	0	51160	94470		4
252~R01C02	47	0	0	51160	94470		4
252~R02C01	47	0	0	51160	94470		4
70~Ul1	47	0	2	52370	140450		1
70~Ul10	47	0	2	52370	140450		1
70~Ul16	47	0	2	52370	140450		1
70~Ul19	47	0	2	52370	140450		1
70~Ul24	47	0	2	52370	140450		1
70~Ul25	47	0	2	52370	140450		1
70~Ul31	47	0	2	52430	140420		1
70~Ul33	47	0	2	52430	140420		1
70~Ul5	47	0	2	52370	140450		1
70~Ul6	47	0	2	52370	140450		1
Uygur_GRC10041341_Uygur06	15	0	0	41770	86150		8
Uygur_GRC10041342_Uygur12	15	0	0	41770	86150		8
Uygur_GRC10045054_Uygur13	15	0	0	41770	86150		8
Uygur_GRC10045055_Uygur14	15	0	0	41770	86150		8
Uygur_GRC10045056_Uygur16	15	0	0	41770	86150		8
Uygur_GRC10045057_Uygur18	15	0	0	41770	86150		8
Uygur_GRC10045058_Uygur31	15	0	0	41770	86150		8
Uygur_GRC10045060_Uygur33	15	0	0	41770	86150		8
Uygur_GRC10045061_Uygur41	15	0	0	41770	86150		8
Uygur_GRC10045064_Uygur49	15	0	0	41770	86150		8
Uygur_GRC10045065_Uygur53	15	0	0	41770	86150		8
Uygur_GRC10045066_Uygur55	15	0	0	41770	86150		8
Uygur_HGDP01297	15	0	0	44000	81000		6
Uygur_HGDP01298	15	0	0	44000	81000		6
Uygur_HGDP01299	15	0	0	44000	81000		6
Uygur_HGDP01300	15	0	0	44000	81000		6
Uygur_HGDP01301	15	0	0	44000	81000		6
207~R01C01	22	0	0	41300	69270		4
207~R01C02	22	0	0	41300	69270		4
207~R02C01	22	0	0	41300	69270		4
207~R02C02	22	0	0	41300	69270		4
208~R01C01	22	0	0	41300	69270		4
208~R01C02	22	0	0	41300	69270		4
208~R02C01	22	0	0	41300	69270		4
208~R02C02	22	0	0	41300	69270		4
Uzbek_507_R01C01	22	0	0	41300	69270		4
Uzbek_507_R01C02	22	0	0	41300	69270		4
55~GRC10041331	22	0	0	41300	69270		4
55~GRC10041332	22	0	0	41300	69270		4
55~GRC10041333	22	0	0	41300	69270		4
55~GRC10041335	22	0	0	41300	69270		4
55~UZB-229	22	0	0	41300	69270		4
55~UZB-232	22	0	0	41300	69270		4
55~UZB-234	22	0	0	41300	69270		4
55~UZB-235	22	0	0	41300	69270		4
55~UZB-236	22	0	0	41300	69270		4
55~UZB-237	22	0	0	41300	69270		4
55~UZB-238	22	0	0	41300	69270		4
55~UZB-244	22	0	0	41300	69270		4
55~UZB-246	22	0	0	41300	69270		4
Xibo_HGDP01244	15	0	2	43500	81500		6
Xibo_HGDP01245	15	0	2	43500	81500		6
Xibo_HGDP01246	15	0	2	43500	81500		6
323~A	47	2	3	62980	129500		6
323~B	47	2	3	62980	129500		6
324~A	47	2	3	62980	129500		6
324~B	47	2	3	62980	129500		6
Yakut_Sakha_456_A	47	2	3	62980	129500		6
325~A	47	2	3	62980	129500		6
325~B	47	2	3	62980	129500		6
326~A	47	2	3	62980	129500		6
326~B	47	2	3	62980	129500		6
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
Yakut_Sakha_GRC11052392_Yakut094	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052393_Yakut114	47	2	3	62980	129500		6
Yakut_Sakha_GRC11052394_Yakut115	47	2	3	62980	129500		6
176~GS000013709	47	2	3	62980	129500		6
176~GS000014333	47	2	3	62980	129500		6
176~GS000014402	47	2	3	62980	129500		6
176~HGDP00950	47	2	3	62980	129500		6
176~HGDP00958	47	2	3	62980	129500		6
Yi_HGDP01179	15	3	4	28000	103000		6
Yi_HGDP01180	15	3	4	28000	103000		6
Yi_HGDP01181	15	3	4	28000	103000		6
30~EYG04	15	0	2	38900	99600		5
30~EYG06	15	0	2	38900	99600		5
30~EYG13	15	0	2	38900	99600		5
30~EYG18	15	0	2	38900	99600		5
30~EYG24	15	0	2	38900	99600		5
30~EYG25	15	0	2	38900	99600		5
30~EYG28	15	0	2	38900	99600		5
30~EYG31	15	0	2	38900	99600		5
30~EYG40	15	0	2	38900	99600		5
30~EYG42	15	0	2	38900	99600		5
30~EYG44	15	0	2	38900	99600		5
30~EYG45	15	0	2	38900	99600		5
30~EYG46	15	0	2	38900	99600		5
30~EYG48	15	0	2	38900	99600		5
30~EYG8	15	0	2	38900	99600		5
30~XYG19	15	0	2	38900	99600		5
177~Nel13	47	2	3	65480	151000		1
177~Nel15	47	2	3	65480	151000		1
177~Nel16	47	2	3	65480	151000		1
177~Nel17	47	2	3	65480	151000		1
177~Nel19	47	2	3	65480	151000		1
Yukagir_GRC11054463_Yukagir01	47	2	3	65480	151000		1
Yukagir_GRC11054464_Yukagir02	47	2	3	65480	151000		1
Yukagir_GRC11054465_Yukagir03	47	2	3	65480	151000		1
Yukagir_GRC11054466_Yukagir04	47	2	3	65480	151000		1
Yukagir_GRC11054467_Yukagir05	47	2	3	65480	151000		1
Yukagir_GRC11054468_Yukagir06	47	2	3	65480	151000		1
Yukagir_GRC11054469_Yukagir08	47	2	3	65480	151000		1
Yukagir_GRC11054470_Yukagir09	47	2	3	65480	151000		1
Yukagir_GRC11054471_Yukagir10	47	2	3	65480	151000		1
209~Ckrd13	47	2	3	70600	147900		1
209~Ckrd18	47	2	3	70600	147900		1
209~Ckrd8	47	2	3	70600	147900		1
209~Ckrd9	47	2	3	70600	147900		1
79~004	47	2	3	65480	151000		1
79~009	47	2	3	65480	151000		1
79~011	47	2	3	65480	151000		1
79~019	47	2	3	68700	158700		1
79~020	47	2	3	68700	158700		1
79~021	47	2	3	68700	158700		1
79~022	47	2	3	68700	158700		1
79~023	47	2	3	68700	158700		1
79~024	47	2	3	68700	158700		1
79~025	47	2	3	68700	158700		1
7~1A2BT200605031	15	0	2	36060	103830		5
7~1A2BT200605032	15	0	2	36060	103830		5
7~1A2BT200605033	15	0	2	36060	103830		5
7~1A2BT200605034	15	0	2	36060	103830		5
7~1A2BT200605035	15	0	2	36060	103830		5
7~1A2BT200605036	15	0	2	36060	103830		5
7~1A2BT200605037	15	0	2	36060	103830		5
7~1A2BT200605038	15	0	2	36060	103830		5
7~1A2BT200605039	15	0	2	36060	103830		5
7~1A2BT200605040	15	0	2	36060	103830		5
7~1A2BT200605041	15	0	2	36060	103830		5
7~1A2BT200605042	15	0	2	36060	103830		5
7~1A2BT200605043	15	0	2	36060	103830		5
7~1A2BT200605044	15	0	2	36060	103830		5
7~1A2BT200605045	15	0	2	36060	103830		5
7~1A2BT200605046	15	0	2	36060	103830		5
7~1A2BT200605047	15	0	2	36060	103830		5
7~1A2BT200605048	15	0	2	36060	103830		5
7~1A2BT200605049	15	0	2	36060	103830		5
7~1A2BT200605050	15	0	2	36060	103830		5
7~1A2BT200605051	15	0	2	36060	103830		5
7~1A2BT200605052	15	0	2	36060	103830		5
7~1A2BT200605053	15	0	2	36060	103830		5
7~1A2BT200605054	15	0	2	36060	103830		5
7~1A2BT200605055	15	0	2	36060	103830		5
7~1A2BT200605056	15	0	2	36060	103830		5
7~1A2BT200605057	15	0	2	36060	103830		5
7~1A2BT200605058	15	0	2	36060	103830		5
7~1A2BT200605059	15	0	2	36060	103830		5
7~1A2BT200605060	15	0	2	36060	103830		5`;

const ANC_TSV = `Altai_Early_Medieval_Kytmanovo_(n=1)	0	0	0	0		51500	85500	10	3	0		x
Altai_Early_Medieval_Zhana-Aul_(n=1)	0	0	0	0		51527	85575	10	3			x
Altai_Eneolithic_Bol'shoy_Mys_Itkul_(n=5)	1	1	0	1	5	51573	85534	10	0	1		x
Altai_Eneolithic_Razdum'ye_(n=1)	1	1	0	1		51575	85473	10	0	1		x
Altai_Eneolithic_Tuzovskie_Bugry_(n=16)	1	1	0	1	16	51534	85427	10	0	1		x
Altai_LN_Kuznetsk-Altai_Solontsy_(n=2)	1	1	0	1	2	51473	85425	10	0	1		x
Altai_LN_Kuznetsk-Altai_Ust-Isha_(n=4)	1	1	0	1	4	51427	85466	10	0	1		x
Amur_IA_Oktyabr'skoe_(n=1)	2	2	51	2		51500	128000	10	1	2		x
China_Fujian_LN_Tanshishan_(n=1)	3	3	15	1		26100	118300	11	0	1		x
China_Gansu_HP_Sui_Dynasty_Foyemiaowan_(n=1)	4	4	15	3		36100	103800	5	2	3		x
China_Gansu_HP_Tang_Dynasty_Foyemiaowan_(n=1)	5	5	15	0		36127	103875	5	3	0		x
China_Gansu_HP_Wei_Dynasty_Foyemiaowan_(n=2)	4	4	15	3	2	36173	103834	5	2	3		x
China_Gansu_IA_Western_Han_Dynasty_Heishuiguo_(n=2)	2	6	15	2	2	36175	103773	5	1	2		x
China_Gansu_LN_Majiayao_Shannashuzha_(n=2)	6	7	15	1	2	36134	103727	5	0	1		x
China_Guangxi_HP_Jin-Southern_Dynasties_Layi_(n=2)	4	8	15	3	2	23800	108800	11	2	3		x
China_Guangxi_HP_Jin-Southern_Dynasties_Qinchang_(n=2)	4	8	15	3	2	23827	108875	11	2	3		x
China_Guangxi_HP_Southern_Tang_Dynasty_Banda_(n=2)	5	9	15	0	2	23873	108834	11	3	0		x
China_Guangxi_HP_Southern_Tang_Dynasty_Lada_(n=2)	5	9	15	0	2	23875	108773	11	3	0		x
China_Guangxi_HP_Southern-Tang_Dynasty_Yiyang_(n=1)	5	9	15	0		23834	108727	11	3	0		x
China_Guangxi_LBA_Hanging_Coffin_Hua_Cun_(n=1)	3	3	15	1		23773	108725	11	0	1		x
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
China_Shandong_EBA_Yueshi_Chengziya_(n=1)	6	10	15	1		36300	118100	11	0	1		x
China_Shandong_HP_Northern_Qi-Sui_Dynasty_Xisanjia_(n=1)	4	4	15	3		36327	118175	11	2	3		x
China_Shandong_HP_Song_Dynasty_Dongguandongnan_(n=1)	5	9	15	0		36373	118134	11	3	0		x
China_Shandong_HP_Wei-Jin_Dynasty_Xisanjia_(n=1)	5	5	15	0		36375	118073	11	3	0		x
China_Shandong_HP_Western_Jin_Dynasty_Xiyanchi_(n=2)	5	5	15	0	2	36334	118027	11	3	0		x
China_Shandong_HP_Yuan_Dynasty_Dongguandongnan_(n=2)	5	5	15	0	2	36273	118025	11	3	0		x
China_Shandong_IA_Han_Dynasty_Dinggong_(n=1)	2	2	15	2		36227	118066	11	1	2		x
China_Shandong_IA_Han_Dynasty_Dongxiaogong_(n=2)	2	2	15	2	2	36225	118127	11	1	2		x
China_Shandong_IA_Han_Dynasty_Fengshan_(n=1)	2	2	15	2		36266	118173	11	1	2		x
China_Shandong_IA_Han_Dynasty_Liujiazhuang_(n=1)	2	2	15	2		36381	118196	11	1	2		x
China_Shandong_IA_Han_Dynasty_Xisanjia_(n=1)	2	2	15	2		36425	118111	11	1	2		x
China_Shandong_IA_Warring_States_Xisanjia_(n=1)	2	2	15	2		36396	118019	11	1	2		x
China_Shandong_IA_Warring_States-Eastern_Han_Dynasty_Yixi_(n=4)	2	2	15	2	4	36311	117975	11	1	2		x
China_Shandong_IA_Western_Han_Dynasty_Xujiaying_(n=3)	2	2	15	2	3	36219	118004	11	1	2		x
China_Shandong_LBA_Erligang_Chengziya_(n=2)	6	10	15	1	2	36175	118089	11	0	1		x
China_Shandong_LBA_Shang_Dynasty_Xichen_(n=2)	6	10	15	1	2	36204	118181	11	0	1		x
China_Shanxi_LN_Longshan_Taosi_(n=2)	6	10	15	1	2	37600	112300	5	0	1		x
China_Yunnan_HP_Yuan_Dynasty_Dou-Sha-Guan_(n=2)	5	5	15	0	2	25000	101500	5	3	0		x
Gorno-Altai_IA_Sary-Bel_(n=1)	8	13	0	2		50800	86900	10	1	2		x
Gorno-Altai_IA_Verh-Uimon_(n=2)	8	13	0	2	2	50827	86975	10	1	2		x
Irkutsk_BA_Anosovo_(n=1)	1	14	41	1		54200	105000	10	0	1		x
Irkutsk_BA_Podostrozhnoe_(n=1)	1	14	41	1		54227	105075	10	0	1		x
Irkutsk_BA_Shishkino_(n=1)	1	14	41	1		54273	105034	10	0	1		x
Irkutsk_BA_Silinskij_(n=1)	1	14	41	1		54275	104973	10	0	1		x
Irkutsk_BA_Ust-Dolgoe_(n=1)	1	14	41	1		54234	104927	10	0	1		x
Irkutsk_BA_Zvjozdochka_(n=1)	1	14	41	1		54173	104925	10	0	1		x
Irkutsk_EBA_Glazkovo_Glazkovo_(n=1)	1	14	41	1		54127	104966	10	0	1		x
Irkutsk_EBA_Glazkovo_Khuzhir_(n=1)	1	14	41	1		54125	105027	10	0	1		x
Irkutsk_EBA_Glazkovo_Kurma_(n=3)	1	14	41	1	3	54166	105073	10	0	1		x
Irkutsk_EBA_Glazkovo_Obkhoy_(n=2)	1	14	41	1	2	54281	105096	10	0	1		x
Irkutsk_EBA_Glazkovo_Shumilikha_(n=8)	1	14	41	1	8	54325	105011	10	0	1		x
Irkutsk_EBA_Glazkovo_Sosnovyi_Mys_(n=1)	1	14	41	1		54296	104919	10	0	1		x
Irkutsk_EBA_Glazkovo_Sukhaja_Pad'_Buret'_(n=1)	1	14	41	1		54211	104875	10	0	1		x
Irkutsk_EBA_Glazkovo_Ulyarba_(n=2)	1	14	41	1	2	54119	104904	10	0	1		x
Irkutsk_EBA_Glazkovo_Ust-Ida_(n=4)	1	14	41	1	4	54075	104989	10	0	1		x
Irkutsk_Late_Medieval_Ust-Belaya_(n=1)	0	0	41	0		54104	105081	10	3	0		x
Irkutsk_LN_Isakovo_Shumilikha_(n=1)	1	14	41	1		54189	105125	10	0	1		x
Irkutsk_LN_Isakovo_Ust-Ida_(n=20)	1	14	41	1	20	54347	105085	10	0	1		x
Irkutsk_LN_Isakovo-Serovo_Shumilikha_(n=2)	1	14	41	1	2	54364	104956	10	0	1		x
Irkutsk_LN_Isakovo-Serovo_Sosnovyi_Mys_(n=2)	1	14	41	1	2	54285	104853	10	0	1		x
Irkutsk_LN_Isakovo-Serovo_Ust-Ida_(n=4)	1	14	41	1	4	54156	104836	10	0	1		x
Irkutsk_LN_Serovo_Bratskii_Kamen_(n=2)	1	14	41	1	2	54053	104915	10	0	1		x
Irkutsk_LN_Serovo_Serovo_(n=2)	1	14	41	1	2	54036	105044	10	0	1		x
Irkutsk_LNBA_Glazkovo_(n=2)	1	14	41	1	2	54115	105147	10	0	1		x
Japan_IA_Early_Okhotsk_Hamanaka_(n=1)	9	15	49	2		36200	138200	12	1	2		x
Japan_IA_Late_Okhotsk_Hamanaka_(n=1)	9	15	49	2		36227	138275	12	1	2		x
Kazakhstan_Early_Medieval_Karluk_Butakty_(n=1)	10	16	23	0		48200	68500	10	3	0		x
Kazakhstan_Early_Medieval_Kimak_Grigorjevka_(n=1)	10	16	23	0		48227	68575	10	3			x
Kazakhstan_Early_Medieval_Nomad_Almaly_(n=1)	10	16	23	0		48273	68534	10	3	0		x
Kazakhstan_Early_Medieval_Nomad_Issyk_(n=1)	10	16	23	0		48275	68473	10	3	0		x
Kazakhstan_Early_Medieval_Nomad_Spartak_(n=1)	10	16	23	0		48234	68427	10	3			x
Kazakhstan_Early_Medieval_Turk_(n=2)	11	17	23	3	2	48173	68425	13	2	3		x
Kazakhstan_Early_Medieval_Uygur_Period_Karakaba_(n=2)	10	18	23	0	2	48127	68466	10	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Butakty_(n=1)	10	16	23	0		48125	68527	10	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Period_Kayalyk_(n=1)	10	16	23	0		48166	68573	10	3	0		x
Kazakhstan_Early-High_Medieval_Nomad_Spartak_(n=1)	10	16	23	0		48281	68596	10	3			x
Kazakhstan_EMBA_Gregorievka_(n=1)	12	19	23	1		48325	68511	10	0	1		x
Kazakhstan_EMBA_Sjolpan_(n=1)	12	19	23	1		48296	68419	10	0	1		x
Kazakhstan_High_Medieval_Kipchak_Lisakovsk_(n=1)	10	16	23	0		48211	68375	10	3	0		x
Kazakhstan_High_Medieval_Nomad_Janaturmus_(n=1)	10	16	23	0		48119	68404	10	3	0		x
Kazakhstan_IA_Chanchar_(n=1)	13	20	23	2		48075	68489	10	1	2		x
Kazakhstan_IA_Georgievsky_(n=1)	13	20	23	2		48104	68581	10	1	2		x
Kazakhstan_IA_Kangju_Kaynarbulak_(n=1)	13	20	23	2		48189	68625	13	1	2		x
Kazakhstan_IA_Kangju_Kok-Mardan_(n=1)	13	20	23	2		48347	68585	13	1	2		x
Kazakhstan_IA_Kangju_Konyr_Tobe_(n=2)	13	20	23	2	2	48364	68456	13	1	2		x
Kazakhstan_IA_Kargaly_(n=1)	13	20	23	2		48285	68353	10	1	2		x
Kazakhstan_IA_Kenjekol_(n=1)	13	20	23	2		48156	68336	10	1	2		x
Kazakhstan_IA_Kyzylasker_(n=1)	13	20	23	2		48053	68415	10	1	2		x
Kazakhstan_IA_Mayemer_(n=1)	13	20	23	2		48036	68544	10	1	2		x
Kazakhstan_IA_Pazyryk_Berel_(n=9)	13	20	23	2	9	48115	68647	10	1	2		x
Kazakhstan_IA_Saka_Caspan_(n=3)	13	20	23	2	3	48244	68664	13	1	2		x
Kazakhstan_IA_Sargat_Borovye_(n=1)	13	20	23	2		48412	68537	10	1	2		x
Kazakhstan_IA_Sarmatian_Aigyrly_(n=3)	13	20	23	2	3	48376	68376	10	1	2		x
Kazakhstan_IA_Sarmatian_Bestamak_(n=1)	13	20	23	2		48237	68288	10	1	2		x
Kazakhstan_IA_Sarmatian_Bisoba_(n=3)	13	20	23	2	3	48076	68324	10	1	2		x
Kazakhstan_IA_Sarmatian_Chelkar_(n=1)	13	20	23	2		47988	68463	10	1	2		x
Kazakhstan_IA_Sarmatian_Kaynbulak_(n=3)	13	20	23	2	3	48024	68624	10	1	2		x
Kazakhstan_IA_Sarmatian_Krasnoselsky_(n=1)	13	20	23	2		48163	68712	10	1	2		x
Kazakhstan_IA_Sarmatian_Naurzum_(n=1)	13	20	23	2		48324	68676	10	1	2		x
Kazakhstan_IA_Sarmatian_Sapibulak_(n=1)	13	20	23	2		48416	68461	10	1	2		x
Kazakhstan_IA_Sarmatian_Segizsay_(n=2)	13	20	23	2	2	48325	68319	10	1	2		x
Kazakhstan_IA_Sarmatian_Tengyz_(n=1)	13	20	23	2		48161	68284	10	1	2		x
Kazakhstan_IA_Sjauke_(n=1)	13	20	23	2		48019	68375	10	1	2		x
Kazakhstan_IA_Tasbas_(n=1)	13	20	23	2		47984	68539	10	1	2		x
Kazakhstan_IA_Tasmola_37_Warriors_(n=1)	13	20	23	2		48075	68681	13	1	2		x
Kazakhstan_IA_Tasmola_Akbeit_(n=1)	13	20	23	2		48239	68716	13	1	2		x
Kazakhstan_IA_Tasmola_Bektauta_(n=1)	13	20	23	2		48381	68625	13	1	2		x
Kazakhstan_IA_Tasmola_Borli_(n=1)	13	20	23	2		48390	68389	13	1	2		x
Kazakhstan_IA_Tasmola_Eleke_Sazy_(n=2)	13	20	23	2	2	48256	68287	13	1	2		x
Kazakhstan_IA_Tasmola_Karakemer_(n=1)	13	20	23	2		48089	68310	13	1	2		x
Kazakhstan_IA_Tasmola_Karashoky_(n=6)	13	20	23	2	6	47987	68444	13	1	2		x
Kazakhstan_IA_Tasmola_Karaterekh_(n=1)	13	20	23	2		48010	68611	13	1	2		x
Kazakhstan_IA_Tasmola_Kyzyl_(n=1)	13	20	23	2		48144	68713	13	1	2		x
Kazakhstan_IA_Tasmola_Kyzylshilik_(n=2)	13	20	23	2	2	48311	68690	13	1	2		x
Kazakhstan_IA_Tasmola_Nazar_(n=1)	13	20	23	2		48413	68556	13	1	2		x
Kazakhstan_IA_Tasmola_Nurken_(n=1)	13	20	23	2		48340	68331	13	1	2		x
Kazakhstan_IA_Tasmola_Serekty_(n=1)	13	20	23	2		48179	68281	13	1	2		x
Kazakhstan_IA_Tasmola_Shiderti_(n=1)	13	20	23	2		48031	68360	13	1	2		x
Kazakhstan_IA_Tasmola_Taldy_(n=3)	13	20	23	2	3	47981	68521	13	1	2		x
Kazakhstan_IA_Tasmola_Zhartas_(n=1)	13	20	23	2		48060	68669	13	1	2		x
Kazakhstan_IA_Turgen_(n=4)	13	20	23	2	4	48221	68719	10	1	2		x
Kazakhstan_IA_Zevakino-Chilikta_Ismailovo_(n=1)	13	20	23	2		48369	68640	10	1	2		x
Kazakhstan_IA_Zevakino-Chilikta_Zevakino_(n=1)	13	20	23	2		48419	68479	10	1	2		x
Kazakhstan_Late_Antiquity_Aktas_(n=1)	11	17	23	3		48274	68293	10	2	3		x
Kazakhstan_Late_Antiquity_Hun_Elite_Kurayly_(n=1)	11	17	23	3		48106	68301	10	2	3		x
Kazakhstan_Late_Antiquity_Hun-Sarmatian-Early_Medieval_Kostanay_(n=1)	11	17	23	3		47993	68426	10	2			x
Kazakhstan_Late_Antiquity_Xianbei-Hun_Berel_(n=2)	11	17	23	3	2	48001	68594	10	2	3		x
Kazakhstan_Late_Antiquity-Early_Medieval_Xianbei-Hun_Gregorievka_(n=1)	11	17	23	3		48126	68707	10	2	3		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Ayakkamir_(n=1)	10	16	23	0		48294	68699	10	3	0		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Bolghan_Ana_(n=1)	10	16	23	0		48407	68574	10	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_2
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Jochi_Khan_(n=1)	10	16	23	0		48399	68406	10	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_3
Kazakhstan_MBA_Kanai_(n=1)	12	19	23	1		48198	68280	10	0	1		x
Kazakhstan_MLBA_Yelunin_Gregorievka_(n=1)	12	19	23	1		48043	68346	10	0	1		x
Kazakhstan_MLBA_Yelunin_Sjauke_(n=1)	12	19	23	1		47980	68502	10	0	1		x
Kemerovo_LN_Kuznetsk-Altai_Lebedi_(n=1)	1	1	37	1		55300	86100	10	0	1		x
Khakassia_IA_Sabinka_(n=1)	8	13	24	2		53700	90800	10	1	2		x
Khakassia_IA_Tashtyk_Oglakhty_(n=2)	8	13	24	2	2	53727	90875	10	1	2		x
Khanty-Mansia_BA_Seima-Turbino_Satyga_(n=1)	1	1	26	1		61000	69000	10	0	1		x
Khanty-Mansia_Early_Medieval_Nizhneobskaya_Barsov-Gorodok_(n=2)	0	0	26	0	2	61027	69075	10	3	0		x
Korea_Three_Kingdoms_Yuha-ri_(n=1)	14	21	52	3		36500	127800	5	2	3		x
Krasnoyarsk_BA_Okunevo_(n=2)	1	1	11	1	2	56500	92900	14	0	1		x
Krasnoyarsk_EBA_Bazaikha_(n=1)	1	1	11	1		56527	92975	10	0	1		x
Krasnoyarsk_EBA_Dolgoe_Ozero_(n=1)	1	1	11	1		56573	92934	10	0	1		x
Krasnoyarsk_EBA_Glazkovo_Sergushkin_(n=2)	1	14	11	1	2	56575	92873	10	0	1		x
Krasnoyarsk_LBA_Afontova_Gora_(n=1)	1	1	11	1		56534	92827	10	0	1		x
Krasnoyarsk_LBA_Bazaikha_(n=1)	1	1	11	1		56473	92825	10	0	1		x
Krasnoyarsk_LN_Afontova_Gora_(n=1)	1	1	11	1		56427	92866	10	0	1		x
Krasnoyarsk_LN_Serovo_Kamenka_(n=1)	1	14	11	1		56425	92927	10	0	1		x
Kyrgyzstan_Early_Medieval_Turk_(n=1)	11	17	10	3		41500	74800	13	2	3		x
Kyrgyzstan_Early_Medieval_Uygur_Period_Chilpek_(n=1)	10	18	10	0		41527	74875	10	3			x
Kyrgyzstan_High_Medieval_Nomad_(n=4)	10	16	10	0	4	41573	74834	10	3	0		x
Kyrgyzstan_IA_Baskya_(n=2)	13	20	10	2	2	41575	74773	10	1	2		x
Kyrgyzstan_IA_Japyryk_(n=3)	13	20	10	2	3	41534	74727	10	1	2		x
Kyrgyzstan_IA_Korgantas_Bidayk_(n=2)	13	20	10	2	2	41473	74725	10	1	2		x
Kyrgyzstan_IA_Saka_Alai_Nura_(n=1)	13	20	10	2		41427	74766	13	1	2		x
Kyrgyzstan_IA_Saka_Baskiya_(n=2)	13	20	10	2	2	41425	74827	13	1	2		x
Kyrgyzstan_IA_Saka_Chilpek_(n=2)	13	20	10	2	2	41466	74873	13	1	2		x
Kyrgyzstan_IA_Saka_Keden_(n=6)	13	20	10	2	6	41581	74896	13	1	2		x
Kyrgyzstan_IA_Saka_Ken-Su_(n=3)	13	20	10	2	3	41625	74811	13	1	2		x
Kyrgyzstan_IA_Uch-Kurbu_(n=2)	13	20	10	2	2	41596	74719	10	1	2		x
Kyrgyzstan_Late_Antiquity_Alai_Nura_(n=4)	11	17	10	3	4	41511	74675	10	2	3		x
Kyrgyzstan_Late_Antiquity_Baskya_(n=9)	11	17	10	3	9	41419	74704	10	2	3		x
Kyrgyzstan_Late_Antiquity_Keden_(n=2)	11	17	10	3	2	41375	74789	10	2	3		x
Kyrgyzstan_Late_Antiquity_Uch-Kurbu_(n=4)	11	17	10	3	4	41404	74881	10	2	3		x
Magadan_BA_Ol'skaia_(n=2)	1	1	53	1	2	61500	151000	10	0	1		x
Mongolia_Early_Medieval_Turkic_Period_(South_Central_Asian_Profile)_(n=2)	11	22	9	3	2	46800	103800	15	2	3		x_mig_mongolia_early_medieval_turkic_period_south_
Mongolia_Early_Medieval_Uygur_Period_(Slab_Grave_Profile)_(n=1)	10	23	9	0		46827	103875	15	3	0		x
Mongolia_EBA_Ulgii_(n=3)	12	24	9	1	3	46873	103834	15	0	1		x
Mongolia_EIA_Biluut_(n=1)	13	25	9	2		46875	103773	15	1	2		x
Mongolia_EIA_Khovd_(Altai_MLBA_Profile)_(n=1)	13	25	9	2		46834	103727	15	1	2		x
Mongolia_EIA_Pazyryk_Ulgii_(n=1)	13	25	9	2		46773	103725	15	1	2		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_Intermediate_Profile)_(n=11)	13	26	9	2	11	46727	103766	15	1	2		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_West_Eurasian_Profile)_(n=1)	13	26	9	2		46725	103827	15	1	2		x
Mongolia_IA_Xiongnu_Late_(Iranian_Plateau_Profile)_(n=1)	13	26	9	2		46766	103873	15	1	2		x
Mongolia_IA_Xiongnu_Late_(Scytho-Siberian_West_Eurasian_Profile)_(n=9)	13	26	9	2	9	46881	103896	15	1	2		x
Mongolia_Late_Medieval_Mongol_Period_(North_China_Profile)_(n=2)	10	23	9	0	2	46925	103811	15	3			x
Mongolia_Late_Medieval_Mongol_Period_(Tibetan_Profile)_(n=3)	7	12	9	0	3	46896	103719	15	3	0		x
Mongolia_Late_Medieval_Mongol_Period_(Yellow_Sea_Profile)_(n=1)	10	23	9	0		46811	103675	15	3			x_med_mongolia_late_medieval_mongol_period_yellow_
Mongolia_LBA_Baitag_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46719	103704	15	0	1		x
Mongolia_LBA_Bayan_Ulgii_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46675	103789	15	0	1		x
Mongolia_LBA_DSKC_Arkhangai_(n=2)	12	24	9	1	2	46704	103881	15	0	1		x
Mongolia_LBA_DSKC_Bayankhongor_(n=5)	12	24	9	1	5	46789	103925	15	0	1		x
Mongolia_LBA_DSKC_Bulgan_(n=1)	12	24	9	1		46947	103885	15	0	1		x
Mongolia_LBA_DSKC_Khovd_(n=2)	12	24	9	1	2	46964	103756	15	0	1		x
Mongolia_LBA_DSKC_Khovd_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46885	103653	15	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46756	103636	15	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA-Turan_Profile)_(n=1)	12	24	9	1		46653	103715	15	0	1		x_cop_mongolia_lba_dskc_khovsgol_altai_mlba_turan_
Mongolia_LBA_DSKC_Ovorkhangai_(n=7)	12	24	9	1	7	46636	103844	15	0	1		x
Mongolia_LBA_DSKC_Uvs_(n=2)	12	24	9	1	2	46715	103947	15	0	1		x
Mongolia_LBA_Figure-Shaped_Burial_Maikhan_Tolgoi_(n=2)	12	24	9	1	2	46844	103964	15	0	1		x
Mongolia_LBA_Khovd_(Altai_MLBA-Turan_Profile)_(n=2)	12	24	9	1	2	47012	103837	15	0	1		x
Mongolia_LBA_Mongun-Taiga_(Altai_MLBA_Profile)_(n=3)	12	24	9	1	3	46976	103676	15	0	1		x
Mongolia_LBA_Mongun-Taiga_(East_Asian_Profile)_(n=1)	12	24	9	1		46837	103588	15	0	1		x
Mongolia_LBA_Zavkhan_(n=1)	12	24	9	1		46676	103624	15	0	1		x
Mongolia_LN_Erdenemandal_(n=1)	12	24	9	1		46588	103763	15	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Bulgan_MBA)_(n=1)	12	24	9	1		46624	103924	15	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Khovd_MBA)_(Altai_MLBA_Profile)_(n=1)	12	24	9	1		46763	104012	15	0	1		x_cop_mongolia_mba_monkhkhairkhan_khovd_mba_altai_
Mongolia_MBA_Monkhkhairkhan_(Zavkhan_MBA)_(n=1)	12	24	9	1		46924	103976	15	0	1		x
Mongolia_MLBA_Monkhkhairkhan_(Khovd_MLBA)_(Altai_MLBA-Turan_Profile)_(n=1)	12	24	9	1		47016	103761	15	0	1		x
Novosibirsk_BA_Vengerovo_(n=1)	1	1	54	1		55000	82900	10	0	1		x
Novosibirsk_Eneolithic_Kiprino_Ordynskoye_(n=1)	1	1	54	1		55027	82975	10	0	1		x
Novosibirsk_Eneolithic_Vengerovo_(n=1)	1	1	54	1		55073	82934	10	0	1		x
Novosibirsk_LN_Korchugan_(n=1)	1	1	54	1		55075	82873	10	0	1		x
Omsk_BA_Chernozerye_Borovyanka_(n=1)	1	1	55	1		55000	73400	10	0	1		x
Omsk_BA_Seima-Turbino_Chernozerye_(Intermediate_West_Siberia_BA_Profile)_(n=1)	1	1	55	1		55027	73475	10	0	1		x
Omsk_BA_Seima-Turbino_Rostovka_(Intermediate_West_Siberia_BA_Profile)_(n=2)	1	1	55	1	2	55073	73434	10	0	1		x_cop_omsk_ba_seima_turbino_rostovka_intermediate_
Omsk_Early_Medieval_Nizhneobskaya-Karym_Ust-Tara_(n=1)	0	0	55	0		55075	73373	10	3	0		x_med_omsk_early_medieval_nizhneobskaya_karym_ust_
Omsk_Eneolithic_Comb-Pit_Ware_Borovyanka_(n=11)	1	1	55	1	11	55034	73327	10	0	1		x
Omsk_Eneolithic_Comb-Pit_Ware_Okunevo_(n=9)	1	1	55	1	9	54973	73325	14	0	1		x
Omsk_High_Medieval_Ust-Ishim_Ivanov-Mys_(n=2)	0	0	55	0	2	54927	73366	10	3	0		x
Omsk_IA_Sargat_Bogdanovka_(n=1)	8	13	55	2		54925	73427	10	1	2		x
Omsk_IA_Sargat_Bogdanovo_(n=2)	8	13	55	2	2	54966	73473	10	1	2		x
Omsk_IA_Sargat_Borovyanka_(n=3)	8	13	55	2	3	55081	73496	10	1	2		x
Omsk_LN_Omskaya_Stoyanka_(n=2)	1	1	55	1	2	55125	73411	10	0	1		x
Primorye_Early_Medieval_Heishui_Mohe_(n=2)	5	5	56	0	2	44200	134500	10	3	0		x
Primorye_IA_Pospelovo_(n=1)	2	2	56	2		44227	134575	10	1	2		x
Sakha_LN_Ymyyakhtakh_Kyordyughen_(n=2)	1	1	12	1	2	62500	129500	10	0	1		x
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
Turkmenistan_IA_Takhirbai_(n=1)	13	20	43	2		38827	59466	16	1	2		x
Tuva_EIA_Uyuk_Arzhan_(n=1)	8	13	40	2		51700	94400	10	1	2		x
Tuva_EIA_Uyuk_Aymyrlyg_(n=5)	8	13	40	2	5	51727	94475	10	1	2		x
Tuva_IA_Xiongnu_Early_Aymyrlyg_(Scytho-Siberian_Intermediate_Profile)_(n=2)	8	13	40	2	2	51773	94434	10	1	2		x
Tyumen_Early_Medieval_Potschevash_Vikulovo_(n=1)	0	0	57	0		57200	65500	10	3	0		x
Tyumen_IA_Sargat-Bakalda_Ipkul'_(n=1)	8	13	57	2		57227	65575	10	1	2		x
Tyumen_IA_Sargat-Bakalda_Starolybaevo_(n=1)	8	13	57	2		57273	65534	10	1	2		x
Tyumen_Late_Medieval_Tobol_Tatar_Putilovo_(n=1)	0	0	57	0		57275	65473	10	3	0		x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Mongolic_Profile)_(n=1)	10	18	44	0		42500	86500	10	3	0		x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(North_China_Profile)_(n=4)	10	18	44	0	4	42527	86575	10	3			x_med_xinjiang_hp_tang_dynasty_uygur_period_l_2
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Sino-Tibetan_Profile)_(n=2)	7	12	44	0	2	42573	86534	10	3	0		x_med_xinjiang_hp_tang_dynasty_uygur_period_l_3
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Upper_Yellow_River_Profile)_(n=1)	10	18	44	0		42575	86473	10	3	0		x_med_xinjiang_hp_tang_dynasty_uygur_period_l_4
Xinjiang_IA_Abusanteer_(n=5)	13	20	44	2	5	42534	86427	10	1	2		x
Xinjiang_IA_Axile_(n=2)	13	20	44	2	2	42473	86425	10	1	2		x
Xinjiang_IA_Ayousaigoukou_(n=3)	13	20	44	2	3	42427	86466	10	1	2		x
Xinjiang_IA_Baiyanghe_(n=2)	13	20	44	2	2	42425	86527	10	1	2		x
Xinjiang_IA_Bolati_(n=1)	13	20	44	2		42466	86573	10	1	2		x
Xinjiang_IA_Caishichang_(n=6)	13	20	44	2	6	42581	86596	10	1	2		x
Xinjiang_IA_Chaganguole_(n=1)	13	20	44	2		42625	86511	10	1	2		x
Xinjiang_IA_Dongmaili_(n=3)	13	20	44	2	3	42596	86419	10	1	2		x
Xinjiang_IA_Dongtalede_(n=2)	13	20	44	2	2	42511	86375	10	1	2		x
Xinjiang_IA_Eminhuojierte_(n=1)	13	20	44	2		42419	86404	10	1	2		x
Xinjiang_IA_Gongnaisi_(n=5)	13	20	44	2	5	42375	86489	10	1	2		x
Xinjiang_IA_Guanjingtai_(n=1)	13	20	44	2		42404	86581	10	1	2		x
Xinjiang_IA_Jirentaigoukou_(n=7)	13	20	44	2	7	42489	86625	10	1	2		x
Xinjiang_IA_Junmachanyilian_(n=2)	13	20	44	2	2	42647	86585	10	1	2		x
Xinjiang_IA_Kalatasi_(n=2)	13	20	44	2	2	42664	86456	10	1	2		x
Xinjiang_IA_Kuokesuxi_(n=5)	13	20	44	2	5	42585	86353	10	1	2		x
Xinjiang_IA_Liushui_(n=2)	13	20	44	2	2	42456	86336	10	1	2		x
Xinjiang_IA_Qiafuqihaishuiku_(n=1)	13	20	44	2		42353	86415	10	1	2		x
Xinjiang_IA_Sahaxibei_(n=1)	13	20	44	2		42336	86544	10	1	2		x
Xinjiang_IA_Shirenzigou_(n=8)	13	20	44	2	8	42415	86647	10	1	2		x
Xinjiang_IA_Simutasi_(n=2)	13	20	44	2	2	42544	86664	10	1	2		x
Xinjiang_IA_Songshugou_(n=4)	13	20	44	2	4	42712	86537	10	1	2		x
Xinjiang_IA_Tangbalesayi_(n=5)	13	20	44	2	5	42676	86376	10	1	2		x
Xinjiang_IA_Tielieketesai_(n=2)	13	20	44	2	2	42537	86288	10	1	2		x
Xinjiang_IA_Wulanbuluke_(n=3)	13	20	44	2	3	42376	86324	10	1	2		x
Xinjiang_IA_Wutulan_(n=11)	13	20	44	2	11	42288	86463	10	1	2		x
Xinjiang_IA_Wuzan_(n=3)	13	20	44	2	3	42324	86624	10	1	2		x
Xinjiang_IA_Zeketai_(n=2)	13	20	44	2	2	42463	86712	10	1	2		x
China_BA_Roman_DuiziM79	6	10	15	4		26170	100580	17	0	1	0
China_BA_Roman_DuiziM91_2	6	10	15	4		26170	100580	17	0	1	
China_BA_Roman_DuiziM94_1_1	6	10	15	4		26170	100580	17	0	1	
China_BA_Roman_DuiziM98_1	6	10	15	4		26170	100580	17	0	1	
178~BLG-M191	6	10	15	5		32690	112130	18	0	1	
178~BLG-M194	6	10	15	5		32690	112130	18	0	1	
178~BLG-M195	6	10	15	6		32690	112130	18	0	1	0
178~BLG-M204	2	2	15	7		32690	112130	18	1	2	
124~BLG-H1664	6	10	15	8		32690	112130	18	0	1	
124~BLG-H388	6	10	15	9		32690	112130	18	0	1	
124~BLG-H616	6	10	15	10		32690	112130	18	0	1	0
124~BLG-H932	6	10	15	9		32690	112130	18	0	1	
124~BLG-M203	6	10	15	10		32690	112130	18	0	1	0
124~BLG-M209	6	10	15	11		32690	112130	18	0	1	
253~BLG-H1284	6	10	15	12		32690	112130	18	0	1	0
253~BLG-H1416	6	10	15	13		32690	112130	18	0	1	
210~BLG-H197	6	10	15	14		32690	112130	18	0	1	0
210~BLG-H292	6	10	15	14		32690	112130	18	0	1	
210~BLG-M208	6	10	15	15		32690	112130	18	0	1	
China_Baligang_N_Yangshao_BLG-M224-3	6	10	15	16		32690	112130	18	0	1	0
China_EIA_DadunziM27	2	2	15	17		25710	101910	17	1	2	
44~HuoshaogouM103	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM109	6	7	15	19		40120	97520	19	0	1	
44~HuoshaogouM117	6	7	15	20		40120	97520	19	0	1	
China_Gansu_Huoshaogou_Siba_HuoshaogouM117_2	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM125	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM154	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM173	6	7	15	21		40120	97520	19	0	1	
44~HuoshaogouM178	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM197	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM207	6	7	15	22		40120	97520	19	0	1	
44~HuoshaogouM214	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM216	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM231	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM242	6	7	15	18		40120	97520	19	0	1	
44~HuoshaogouM253	6	7	15	18		40120	97520	19	0	1	
China_Gansu_Huoshaogou_Siba_HuoshaogouM62_10	6	7	15	18		40120	97520	19	0	1	
China_Gansu_Mogou_Bronze_Age_MogouM403_4_1	6	7	15	18		34910	103650	19	0	1	
China_Gansu_Mogou_Bronze_Age_MogouM403_R8_2	6	7	15	18		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM1073_3	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM1133_1	6	7	15	20		34910	103650	19	0	1	
211~MogouM116	6	7	15	23		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM1171_2	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM120_2	6	7	15	23		34910	103650	19	0	1	
211~MogouM1311	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM135_1	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM1377_3	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM187_6	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM204_7	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM239_1	6	7	15	20		34910	103650	19	0	1	
211~MogouM27	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM288_2	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM296_1	6	7	15	23		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM304_3	6	7	15	24		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM320_2	6	7	15	23		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM328_R1	6	7	15	21		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM506_1	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM562_1	6	7	15	23		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM959_R2	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia_MogouM995_2	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM443_R3	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM484_R1	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM604_5	6	7	15	23		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM612_6	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM944_2	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM954_4	6	7	15	20		34910	103650	19	0	1	
China_Gansu_Wuba_Banshan_WubaM44	6	7	15	25		35600	103200	19	0	1	
179~WubaM31	6	7	15	14		35600	103200	19	0	1	
179~WubaM35	6	7	15	26		35600	103200	19	0	1	
179~WubaM43	6	7	15	26		35600	103200	19	0	1	
179~WubaM8	6	7	15	27		35600	103200	19	0	1	
China_Gansu_Wuba_Banshan-Qijia_or_Xichengyi_WubaTG3_1	6	7	15	26		35600	103200	19	0	1	
China_Gansu_Wuba_Late_Machang_WubaM25	6	7	15	28		35600	103200	19	0	1	
China_Gansu_Wuba_Machang_WubaM6	6	7	15	14		35600	103200	19	0	1	
China_Gansu_Wuba_Qijia_WubaM36	6	7	15	29		35600	103200	19	0	1	
China_Gansu_Wuba_WubaM40	6	7	15	26		35600	103200	19	0	1	
China_Gansu_Wuba_Xichengyi_WubaM26_1	6	7	15	9		35600	103200	19	0	1	
147~ZhanqiM26	6	7	15	5		35100	103600	19	0	1	
147~ZhanqiM49	6	7	15	6		35100	103600	19	0	1	
147~ZhanqiM52	6	7	15	30		35100	103600	19	0	1	
147~ZhanqiM60	6	7	15	30		35100	103600	19	0	1	
147~ZhanqiM65	6	7	15	30		35100	103600	19	0	1	
254~BalongKD07	4	8	15	31		24150	107510	20	2	3	1
254~BalongKD10	4	8	15	32		24150	107510	20	2	3	1
China_Guangxi_BandaCave_NorthernAndSouthernDynasties_BandaKD11	4	8	15	33		24050	107500	20	2	3	2
212~CenxunKP05	4	8	15	33		23400	107400	20	2	3	
212~CenxunKP07	4	8	15	34		23400	107400	20	2	3	1
212~CenxunKP13	4	8	15	33		23400	107400	20	2	3	
China_Guangxi_HuaqiaoCaves_MingDynasty_HuaqiaoNL26	5	9	15	35		25110	107660	20	3	0	
148~HuatuyanNL02	5	9	15	36		25110	107660	20	3	0	0
148~HuatuyanNL06	5	9	15	36		25110	107660	20	3	0	2
148~HuatuyanNL18	5	9	15	36		25110	107660	20	3	0	0
148~HuatuyanNL19	5	9	15	36		25110	107660	20	3	0	
148~HuatuyanNL21	5	9	15	36		25110	107660	20	3	0	2
China_Guangxi_LadaCave_NorthernAndSouthernDynasties_LadaKH01	4	8	15	33		24000	107600	20	2	3	
China_Guangxi_LayiCave_NorthernAndSouthernDynasties_LayiKD01	4	8	15	37		24080	107620	20	2	3	
China_Guangxi_QinchangCave_NorthernAndSouthernDynasties_QinchangKD14	4	8	15	32		24100	107510	20	2	3	1
China_Guangxi_ShenxianCave_ShenxianKP09	4	8	15	38		23310	107590	20	2	3	
China_Guangxi_YiyangCave_NorthernAndSouthernDynasties_YiyangKP17	4	8	15	33		23330	107500	20	2	3	
149~M44	5	9	15	35		26250	105930	21	3	0	
149~M51	5	9	15	35		26250	105930	21	3	0	
149~M63	5	9	15	35		26250	105930	21	3	0	
149~M92	5	9	15	35		26250	105930	21	3	0	
149~M93	5	9	15	35		26250	105930	21	3	0	
China_Guizhou_Anshun_Songshan_SongDynasty_XJZ_M52	5	9	15	39		26250	105930	21	3	0	
125~M167	5	9	15	35		26630	106640	22	3	0	3
125~M174	5	9	15	35		26630	106640	22	3	0	
125~M35	5	9	15	35		26630	106640	22	3	0	
125~M40	5	9	15	35		26630	106640	22	3	0	3
125~M49	5	9	15	35		26630	106640	22	3	0	
125~M51	5	9	15	35		26630	106640	22	3	0	
180~GZ1	5	9	15	40		26410	106670	21	3	0	
180~GZ2	5	9	15	36		26410	106670	21	3	0	
180~GZ3	5	9	15	36		26410	106670	21	3	0	
180~GZ5	5	9	15	36		26410	106670	21	3	0	
110~XRQ10	5	9	15	41		26130	106660	21	3	0	
110~XRQ12	5	9	15	41		26130	106660	21	3	0	
110~XRQ13	5	9	15	41		26130	106660	21	3	0	
110~XRQ4	5	9	15	41		26130	106660	21	3	0	
110~XRQ6	5	9	15	41		26130	106660	21	3	0	
110~XRQ8	5	9	15	41		26130	106660	21	3	0	
110~XRQ9	5	9	15	41		26130	106660	21	3	0	
China_Guizhou_Songshan_Datoulin_Ming_cont_DTL_M5	5	9	15	36		26250	105930	21	3	0	
China_Guizhou_Songshan_Fenbading_Ming_cont_FBD_M265	5	9	15	36		26250	105930	21	3	0	
31~M12	5	9	15	36		26250	105930	21	3	0	
31~M136	5	9	15	36		26250	105930	21	3	0	
31~M155	5	9	15	36		26250	105930	21	3	0	
31~M264	5	9	15	36		26250	105930	21	3	0	
31~M271	5	9	15	36		26250	105930	21	3	0	
31~M282	5	9	15	36		26250	105930	21	3	0	
31~M284	5	9	15	36		26250	105930	21	3	0	
31~M295	5	9	15	36		26250	105930	21	3	0	
31~M296	5	9	15	36		26250	105930	21	3	0	
31~M304	5	9	15	36		26250	105930	21	3	0	
31~M579	5	9	15	36		26250	105930	21	3	0	
31~M69	5	9	15	36		26250	105930	21	3	0	
31~M84	5	9	15	36		26250	105930	21	3	0	
31~M85	5	9	15	36		26250	105930	21	3	0	
31~M88	5	9	15	36		26250	105930	21	3	0	
31~M95	5	9	15	36		26250	105930	21	3	0	
China_Guizhou_Songshan_Fenbading_Ming_kin_FBD_M157	5	9	15	36		26250	105930	21	3	0	
255~M537	5	9	15	42		26250	105930	21	3	0	
255~M546	5	9	15	43		26250	105930	21	3	0	
China_Guizhou_Songshan_Fenbading_Yuan_FBD_M508	5	9	15	41		26250	105930	21	3	0	
China_Henan_Haojiatai_IA_HJTM115	2	2	15	44		33590	114020	23	1	2	
256~HJTM107	6	10	15	8		33590	114020	23	0	1	
256~HJTM109	6	10	15	29		33590	114020	23	0	1	
181~JXNTM2	6	10	15	45		33870	113920	23	0	1	
181~JXNTM23	6	10	15	24		33870	113920	23	0	1	
181~LGM41	2	2	15	46		33870	113920	23	1	2	
181~LGM79	2	2	15	47		33870	113920	23	1	2	
213~PLTM310	6	10	15	14		33710	114920	23	0	1	
213~PLTM311	6	10	15	26		33710	114920	23	0	1	
213~PLTM313	6	10	15	8		33710	114920	23	0	1	
China_Henan_Wadian_LN_H6	6	10	15	48		34170	113470	24	0	1	0
257~WD-WT1H16	6	10	15	49		34180	113370	23	0	1	
257~WD-WT5M2	6	10	15	29		34180	113370	23	0	1	
214~WGM70	6	10	15	50		34820	113400	23	0	1	
214~WGM76S	6	10	15	50		34820	113400	23	0	1	
214~WGM94	6	10	15	50		34820	113400	23	0	1	
China_Henan_Xisima_LShang_05XGS-M20_merged	6	10	15	51		34870	113350	25	0	1	
China_Henan_Xisima_LShang_05XGS-M52_merged	6	10	15	52		34870	113350	25	0	1	0
215~XSM-M114-1	6	10	15	52		34870	113350	25	0	1	
215~XSM-M128-1	2	2	15	47		34870	113350	25	1	2	4
215~XSM-M17-2	6	10	15	52		34870	113350	25	0	1	3
China_Henan_Xisima_LShang_XSM-M87_merged	6	10	15	51		34870	113350	25	0	1	0
China_IA_Hellenistic_DadunziM24_1	2	2	15	47		25710	101910	17	1	2	
China_IA_Hellenistic_DadunziM26	2	2	15	53		25710	101910	17	1	2	0
China_IA_Hellenistic_GaozhaiM1_2_5	2	2	15	54		27270	100250	17	1	2	
182~11	2	2	15	54		27270	100250	17	1	2	0
182~2	2	2	15	44		27270	100250	17	1	2	
182~7	2	2	15	54		27270	100250	17	1	2	3
182~8	2	2	15	54		27270	100250	17	1	2	4
89~JiangxifenM65	2	2	15	55		25700	102200	17	1	2	
89~JichaM1	2	2	15	7		27340	99100	17	1	2	
89~JichaM11	2	2	15	7		27340	99100	17	1	2	0
89~JichaM31	2	2	15	7		27340	99100	17	1	2	
89~JichaM37	2	2	15	7		27340	99100	17	1	2	0
89~JichaM5	2	2	15	7		27340	99100	17	1	2	
89~JichaM6	2	2	15	7		27340	99100	17	1	2	
89~JichaM8	2	2	15	7		27340	99100	17	1	2	
China_IA_JinlianshanM75_2_1	2	2	15	55		24700	103000	17	1	2	1
258~EDM139	6	11	15	19		42100	118950	23	0	1	
258~EDM176	6	11	15	19		42100	118950	23	0	1	
259~91KLH11	2	6	15	56		42500	125410	23	1	2	
259~91KLH18	6	11	15	57		42500	125410	23	0	1	
260~MZGM10-1	6	11	15	50		46860	119660	23	0	1	
260~MZGM16	6	11	15	50		46860	119660	23	0	1	
19~M10a	4	4	15	58		39860	111230	26	2	3	
19~M11a	4	4	15	58		39860	111230	26	2	3	
19~M12a	4	4	15	58		39860	111230	26	2	3	
19~M12b	4	4	15	58		39860	111230	26	2	3	
19~M12c	4	4	15	58		39860	111230	26	2	3	
19~M13a	4	4	15	58		39860	111230	26	2		
19~M14a	4	4	15	58		39860	111230	26	2		
19~M14c	4	4	15	58		39860	111230	26	2		
19~M14d	4	4	15	58		39860	111230	26	2	3	
19~M15	4	4	15	58		39860	111230	26	2	3	
19~M16a	4	4	15	58		39860	111230	26	2	3	
19~M16b	4	4	15	58		39860	111230	26	2	3	
19~M16d	4	4	15	58		39860	111230	26	2	3	
19~M17	4	4	15	58		39860	111230	26	2	3	
19~M19a	4	4	15	58		39860	111230	26	2	3	
19~M20a	4	4	15	58		39860	111230	26	2	3	
19~M20b	4	4	15	58		39860	111230	26	2	3	
19~M5b	4	4	15	58		39860	111230	26	2	3	
19~M6a	4	4	15	59		39860	111230	26	2	3	
19~M6b	4	4	15	58		39860	111230	26	2		
19~M7b	4	4	15	59		39860	111230	26	2	3	
45~LJZ4592	2	2	15	7		36400	116590	27	1	2	
45~LJZ4593	2	2	15	7		36400	116590	27	1	2	
45~LJZ4594	2	2	15	7		36400	116590	27	1	2	
45~LJZ4595	2	2	15	7		36400	116590	27	1	2	
45~LJZ4596	2	2	15	60		36400	116590	27	1	2	
45~LJZ4597	2	2	15	7		36400	116590	27	1	2	
45~LJZ4598	2	2	15	7		36400	116590	27	1	2	
45~LJZ4599	2	2	15	7		36400	116590	27	1	2	
45~LJZ4601	2	2	15	7		36400	116590	27	1	2	
45~LJZ4602	2	2	15	7		36400	116590	27	1	2	
45~LJZ4605	2	2	15	7		36400	116590	27	1	2	
45~LJZ4606	2	2	15	7		36400	116590	27	1	2	
45~LJZ4607	6	10	15	30		36400	116590	27	0	1	
45~LJZ4608	2	2	15	7		36400	116590	27	1	2	
China_Jining_XiChen_EBA_XC1715	6	10	15	61		35550	116980	27	0	1	
China_Jining_XiChen_Shang_XC1711	6	10	15	62		35550	116980	27	0	1	
216~YJC4339	6	10	15	48		35640	117190	27	0	1	
216~YJC4341	6	10	15	48		35640	117190	27	0	1	
216~YJC4659	6	10	15	48		35640	117190	27	0	1	
China_LBA_BaiyangcunM1_E	6	10	15	20		25840	100590	17	0	1	
China_LBA_BaiyangcunW1	6	10	15	20		25840	100590	17	0	1	0
China_LBA_EIA_LadianM101	6	10	15	63		25940	101880	17	0	1	
China_Liaoning_Banlamountain_MN_BLSM27S	6	11	15	50		41410	120270	23	0	1	
20~95JJLM03	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM04	6	11	15	49		40160	114490	28	0	1	
20~95JJLM06	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM09	6	11	15	49		40160	114490	28	0	1	
20~95JJLM10	6	11	15	49		40160	114490	28	0	1	
20~95JJLM11	6	11	15	49		40160	114490	28	0	1	
20~95JJLM15	6	11	15	49		40160	114490	28	0	1	
20~95JJLM20-3	6	11	15	49		40160	114490	28	0	1	3
20~95JJLM25	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM26	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM27	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM29-1	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM35	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM37	6	11	15	49		40160	114490	28	0	1	3
20~95JJLM38	6	11	15	49		40160	114490	28	0	1	6
20~95JJLM51	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM59	6	11	15	49		40160	114490	28	0	1	7
20~95JJLM62	6	11	15	49		40160	114490	28	0	1	
20~95JJLM67	6	11	15	49		40160	114490	28	0	1	5
20~95JJLM74	6	11	15	49		40160	114490	28	0	1	
China_MBA_DadunziT20_3_B	6	10	15	64		25710	101910	17	0	1	
China_MBA_MopanshanM3	6	10	15	19		25700	102000	17	0	1	
China_MLBA_BaiyangcunM1_W	6	10	15	63		25840	100590	17	0	1	
90~BaiyangcunM10	6	10	15	63		25840	100590	17	0	1	0
90~BaiyangcunM13	6	10	15	63		25840	100590	17	0	1	0
90~BaiyangcunM14	6	10	15	63		25840	100590	17	0	1	
90~BaiyangcunM4	6	10	15	18		25840	100590	17	0	1	4
90~BaiyangcunM6	6	10	15	63		25840	100590	17	0	1	
90~BaiyangcunM8	6	10	15	63		25840	100590	17	0	1	0
90~BaiyangcunM9	6	10	15	63		25840	100590	17	0	1	0
90~BaiyangcunW5	6	10	15	63		25840	100590	17	0	1	
150~XFLDM114	5	5	15	39		34260	108950	29	3	0	
150~XFLDM19	5	5	15	39		34260	108950	29	3	0	3
150~XFLDM635	5	5	15	39		34260	108950	29	3	0	
150~XFLDM682	5	5	15	39		34260	108950	29	3	0	
150~XFLDM764	5	5	15	39		34260	108950	29	3	0	0
183~F004	13	20	15	44		43610	93170	30	1	2	
183~M010	13	20	15	54		43610	93170	30	1	2	
183~M819	13	20	15	47		43610	93170	30	1	2	
183~M827	13	20	15	54		43610	93170	30	1	2	
China_NorthwestXinjiang_Shirenzigou_IA-1_M15-2	13	20	15	47		43610	93170	30	1	2	6
23~BQ4580	6	10	15	65		36360	120440	27	0	1	
23~BQ4584	6	10	15	65		36360	120440	27	0	1	
23~BQ4585	6	10	15	65		36360	120440	27	0	1	
23~BQ4587	6	10	15	65		36360	120440	27	0	1	
23~BQ4588	6	10	15	65		36360	120440	27	0	1	
23~BQ4589	6	10	15	65		36360	120440	27	0	1	
23~BQ4609	6	10	15	16		36360	120440	27	0	1	
23~BQ4610	6	10	15	66		36360	120440	27	0	1	
23~BQ4613	6	10	15	65		36360	120440	27	0	1	
23~BQ4614	6	10	15	65		36360	120440	27	0	1	
23~BQ4615	6	10	15	65		36360	120440	27	0	1	
23~BQ4618	6	10	15	65		36360	120440	27	0	1	
23~BQ4619	6	10	15	67		36360	120440	27	0	1	
23~BQ4620	6	10	15	68		36360	120440	27	0	1	
23~BQ4623	6	10	15	65		36360	120440	27	0	1	
23~BQ4624	6	10	15	65		36360	120440	27	0	1	
23~BQ4626	6	10	15	65		36360	120440	27	0	1	
23~BQ4627	6	10	15	65		36360	120440	27	0	1	
23~BQ4648	6	10	15	65		36360	120440	27	0	1	
217~DCZ-M17IV	2	6	15	69		36530	101960	23	1	2	
217~DCZ-M21II	2	6	15	70		36530	101960	23	1	2	
217~DCZ-M22IV	2	6	15	69		36530	101960	23	1	2	
111~BB2005	4	4	15	59		36220	98170	31	2	3	0
111~BB2006	4	4	15	71		36220	98170	31	2	3	
111~BB2007	4	4	15	58		36220	98170	31	2	3	
111~BB2008	4	4	15	58		36220	98170	31	2	3	
111~BB2009	4	4	15	59		36220	98170	31	2	3	0
111~BB2010	4	4	15	59		36220	98170	31	2	3	
111~BB2011	4	4	15	38		36220	98170	31	2	3	
China_Qinghai_Jinchankousite_LN_JCKM1-1	6	7	15	48		36920	102530	23	0	1	
261~LJM2	6	7	15	29		36510	101800	23	0	1	
261~LJM3	6	7	15	13		36510	101800	23	0	1	
184~CSP133	6	7	15	57		33500	95400	32	0	1	4
184~CSP135	6	7	15	57		33500	95400	32	0	1	
184~CSP136	6	7	15	6		33500	95400	32	0	1	
184~CSP137	6	7	15	4		33500	95400	32	0	1	4
38~C050	6	7	15	72		35300	100400	32	0	1	0
38~C051	6	7	15	27		35300	100400	32	0	1	
38~C056	6	7	15	72		35300	100400	32	0	1	
38~C4774	6	7	15	73		35300	100400	32	0	1	0
38~C4775	6	7	15	10		35300	100400	32	0	1	
38~C4776	6	7	15	25		35300	100400	32	0	1	7
38~C4778	6	7	15	73		35300	100400	32	0	1	
38~C4780	6	7	15	73		35300	100400	32	0	1	
38~C4781	6	7	15	25		35300	100400	32	0	1	0
38~C4782	6	7	15	73		35300	100400	32	0	1	
China_Qinghai_Zongri_C4783_C202	6	7	15	74		35300	100400	32	0	1	
38~CSP046	6	7	15	75		35300	100400	32	0	1	
38~CSP047	6	7	15	48		35300	100400	32	0	1	
38~CSP048	6	7	15	12		35300	100400	32	0	1	
38~CSP054	6	7	15	28		35300	100400	32	0	1	7
38~CSP057	6	7	15	48		35300	100400	32	0	1	
80~DadunziM23	2	2	15	76		25710	101910	17	1	2	1
80~DuiziM91	2	2	15	70		26170	100580	17	1	2	
China_Roman_DuiziM98_2	2	2	15	70		26170	100580	17	1	2	
80~HongtupoM1	2	2	15	77		25600	100360	17	1	2	
80~HongtupoM2	2	2	15	77		25600	100360	17	1	2	0
80~JiangxifenM382	2	2	15	69		25700	102200	17	1	2	
80~JiangxifenM405	2	2	15	69		25700	102200	17	1	2	
80~JiangxifenM437	2	2	15	69		25700	102200	17	1	2	
80~JiangxifenM489	2	2	15	77		25700	102200	17	1	2	0
80~JiangxifenM492	2	2	15	69		25700	102200	17	1	2	
China_Roman_LateAntiquity_JinlianshanM15_4_7	4	8	15	78		24700	103000	17	2	3	
China_Roman_LateAntiquity_JinlianshanM29_4_5	4	8	15	78		24700	103000	17	2	3	1
China_Roman_LateAntiquity_JinlianshanM32_2_1	4	8	15	78		24700	103000	17	2	3	7
China_Roman_LateAntiquity_JinlianshanM63	4	8	15	78		24700	103000	17	2	3	1
China_Roman_LateAntiquity_JinlianshanM67_2	4	8	15	78		24700	103000	17	2	3	
China_Roman_LateAntiquity_JinlianshanM73_1_d	4	8	15	78		24700	103000	17	2	3	
126~1	6	10	15	10		39030	111070	33	0	1	
126~2	6	10	15	10		39030	111070	33	0	1	
126~3	6	10	15	10		39030	111070	33	0	1	
126~4	6	10	15	10		39030	111070	33	0	1	
126~6	6	10	15	10		39030	111070	33	0	1	
126~8	6	10	15	10		39030	111070	33	0	1	
China_Shaanxi_Fugu_Shimao_4000BP_Zhaishan9	6	10	15	10		39030	111070	33	0	1	
8~1	6	10	15	29		35880	111490	33	0	1	
8~10	6	10	15	29		35880	111490	33	0	1	
8~11	6	10	15	29		35880	111490	33	0	1	
8~12	6	10	15	29		35880	111490	33	0	1	
8~13	6	10	15	29		35880	111490	33	0	1	
8~14	6	10	15	29		35880	111490	33	0	1	
8~16	6	10	15	11		35880	111490	33	0	1	
8~19	6	10	15	10		35880	111490	33	0	1	
8~2	6	10	15	29		35880	111490	33	0	1	
8~20	6	10	15	29		35880	111490	33	0	1	
8~22	6	10	15	29		35880	111490	33	0	1	
8~23	6	10	15	29		35880	111490	33	0	1	
8~24	6	10	15	29		35880	111490	33	0	1	
8~26	6	10	15	29		35880	111490	33	0	1	
8~27	6	10	15	29		35880	111490	33	0	1	
8~28	6	10	15	29		35880	111490	33	0	1	
8~29	6	10	15	29		35880	111490	33	0	1	
8~3	6	10	15	29		35880	111490	33	0	1	
8~30	6	10	15	29		35880	111490	33	0	1	
8~31	6	10	15	29		35880	111490	33	0	1	
8~32	6	10	15	29		35880	111490	33	0	1	
8~33	6	10	15	29		35880	111490	33	0	1	
8~34	6	10	15	29		35880	111490	33	0	1	
8~35	6	10	15	29		35880	111490	33	0	1	
8~4	6	10	15	29		35880	111490	33	0	1	
8~5	6	10	15	29		35880	111490	33	0	1	
8~6	6	10	15	29		35880	111490	33	0	1	
8~7	6	10	15	29		35880	111490	33	0	1	
8~8	6	10	15	29		35880	111490	33	0	1	
China_Shaanxi_Jiangxian_Taosi_4000BP_Zhoujiazhuang36	6	10	15	29		35880	111490	33	0	1	
262~1	6	10	15	72		37600	108800	33	0	1	
262~2	6	10	15	72		37600	108800	33	0	1	
127~Miaoliang3	6	10	15	72		37600	108800	33	0	1	
127~ML-1	6	10	15	72		37600	108800	33	0	1	
127~ML-2	6	10	15	72		37600	108800	33	0	1	
91~1	6	10	15	79		37600	108800	33	0	1	
91~10	6	10	15	12		37600	108800	33	0	1	
91~11	6	10	15	79		37600	108800	33	0	1	
91~12	6	10	15	79		37600	108800	33	0	1	
91~3	6	10	15	79		37600	108800	33	0	1	
91~6	6	10	15	79		37600	108800	33	0	1	
91~7	6	10	15	79		37600	108800	33	0	1	
91~9	6	10	15	72		37600	108800	33	0	1	
127~Wuzhuangguoliang13	6	10	15	79		37600	108800	33	0	1	
127~WZGL-2	6	10	15	72		37600	108800	33	0	1	
127~WZGL-3	6	10	15	12		37600	108800	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Muzhuzhuliang_4	6	10	15	10		38940	110300	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_MZZL-2	6	10	15	10		38940	110300	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Shengedaliang_8	6	10	15	29		38940	110300	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_DM_10	6	10	15	26		38940	110300	33	0	1	
112~12	6	10	15	29		38940	110300	33	0	1	
112~19	6	10	15	29		38940	110300	33	0	1	
112~21	6	10	15	11		38940	110300	33	0	1	
112~22	6	10	15	29		38940	110300	33	0	1	
112~23	6	10	15	29		38940	110300	33	0	1	
112~24	6	10	15	29		38940	110300	33	0	1	
112~3	6	10	15	10		38940	110300	33	0	1	
60~10	6	10	15	11		38940	110300	33	0	1	
60~12	6	10	15	11		38940	110300	33	0	1	
60~13	6	10	15	11		38940	110300	33	0	1	
60~14	6	10	15	11		38940	110300	33	0	1	
60~15	6	10	15	11		38940	110300	33	0	1	
60~18	6	10	15	19		38940	110300	33	0	1	
60~19	6	10	15	11		38940	110300	33	0	1	
60~20	6	10	15	29		38940	110300	33	0	1	
60~23	6	10	15	11		38940	110300	33	0	1	
60~24	6	10	15	11		38940	110300	33	0	1	
60~5	6	10	15	11		38940	110300	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HJGD31	6	10	15	11		38940	110300	33	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HYW_3	6	10	15	9		38940	110300	33	0	1	
128~2	6	10	15	19		38940	110300	33	0	1	
128~3	6	10	15	8		38940	110300	33	0	1	
128~4	6	10	15	8		38940	110300	33	0	1	
128~5	6	10	15	8		38940	110300	33	0	1	
128~6	6	10	15	11		38940	110300	33	0	1	
128~8	6	10	15	8		38940	110300	33	0	1	
China_Shandong_Chengziya_LN_M3	2	2	15	17		36680	117600	24	1	2	
218~CZY4652	6	10	15	25		36680	117600	27	0	1	
218~CZY4653	6	10	15	48		36680	117600	27	0	1	
218~CZY4654	6	10	15	48		36680	117600	27	0	1	
263~CZY4656	6	10	15	20		36680	117600	27	0	1	
263~CZY4657	6	10	15	20		36680	117600	27	0	1	
151~M10	6	10	15	48		36790	117820	24	0	1	
151~M110	6	10	15	48		36790	117820	24	0	1	1
China_Shandong_Dinggong_LN_M13_DG	6	10	15	48		36790	117820	24	0	1	
151~M5	6	10	15	48		36790	117820	24	0	1	
151~M61-11	6	10	15	48		36790	117820	24	0	1	
China_Shandong_Dinggong_LN_M63_DG	6	10	15	48		36790	117820	24	0	1	
151~M67	6	10	15	48		36790	117820	24	0	1	
China_Shandong_Dinggong_LN_M8_DG	6	10	15	48		36790	117820	24	0	1	
152~C40601	6	10	15	79		37060	118410	34	0	1	
152~C40602	6	10	15	79		37060	118410	34	0	1	
152~C40603	6	10	15	79		37060	118410	34	0	1	
152~C40604	6	10	15	79		37060	118410	34	0	1	
152~F90709	6	10	15	79		37060	118410	34	0	1	
264~GS1691	6	10	15	61		35090	117260	27	0	1	
264~GS1693	6	10	15	61		35090	117260	27	0	1	
13~HRR1829664	6	10	15	49		37050	118410	34	0	1	
13~HRR1829666	6	10	15	49		37050	118410	34	0	1	
13~HRR1829668	6	10	15	49		37050	118410	34	0	1	
13~HRR1829670	6	10	15	49		37050	118410	34	0	1	
13~HRR1829671	6	10	15	49		37050	118410	34	0	1	
13~HRR1829673	6	10	15	49		37050	118410	34	0	1	
13~HRR1829674	6	10	15	79		37050	118410	34	0	1	
13~HRR1829676	6	10	15	49		37050	118410	34	0	1	
13~HRR1829678	6	10	15	13		37050	118410	34	0	1	
13~HRR1829680	6	10	15	49		37050	118410	34	0	1	
13~HRR1829682	6	10	15	49		37050	118410	34	0	1	
13~HRR1829683	6	10	15	49		37050	118410	34	0	1	
13~HRR1829687	6	10	15	49		37050	118410	34	0	1	
13~HRR1829688	6	10	15	12		37050	118410	34	0	1	
13~HRR1829689	6	10	15	12		37050	118410	34	0	1	
13~HRR1829692	6	10	15	49		37050	118410	34	0	1	
13~HRR1829694	6	10	15	79		37050	118410	34	0	1	
13~HRR1829696	6	10	15	49		37050	118410	34	0	1	
13~HRR1829697	6	10	15	49		37050	118410	34	0	1	
13~HRR1829698	6	10	15	79		37050	118410	34	0	1	
13~HRR1829703	6	10	15	79		37050	118410	34	0	1	
13~HRR1829707	6	10	15	49		37050	118410	34	0	1	
13~HRR1829708	6	10	15	12		37050	118410	34	0	1	
13~HRR1829709	6	10	15	12		37050	118410	34	0	1	
13~HRR1829711	6	10	15	12		37050	118410	34	0	1	
13~HRR1829714	6	10	15	49		37050	118410	34	0	1	
219~CDG60	6	10	15	28		30680	104010	35	0	1	
219~CDG71	6	10	15	14		30680	104010	35	0	1	
219~CDG86-1	6	10	15	25		30680	104010	35	0	1	
265~C3444	15	27	15	77		30100	95600	32	1	2	0
265~C3445	15	27	15	60		30100	95600	32	1	2	
China_Tibet_Agangrong_C3447_C5186	15	27	15	76		30100	95600	32	1	2	0
China_Tibet_Butaxiongqu_CSP144	15	27	15	80		32000	90900	32	1	2	0
China_Tibet_Chaxiutang_CSP132	7	12	15	81		31500	92100	32	3	0	0
China_Tibet_Dama_C5189	11	17	15	59		29000	91000	32	2		
China_Tibet_Gachong_C5144	7	12	15	82		29400	90700	32	3	0	1
China_Tibet_Gangre_C5085	11	17	15	83		31500	92000	32	2		0
71~GBSL1	15	27	15	55		31590	80100	36	1	2	4
71~GBSL11	15	27	15	55		31590	80100	36	1	2	
71~GBSL12	15	27	15	55		31590	80100	36	1	2	0
71~GBSL13	15	27	15	55		31590	80100	36	1	2	
71~GBSL2	15	27	15	55		31590	80100	36	1	2	4
71~GBSL3	15	27	15	55		31590	80100	36	1	2	4
71~GBSL5	15	27	15	55		31590	80100	36	1	2	4
71~GBSL6	15	27	15	55		31590	80100	36	1	2	4
71~GBSL8	15	27	15	55		31590	80100	36	1	2	
71~GBSL9	15	27	15	7		31590	80100	36	1	2	
266~C3455	15	27	15	44		29200	91800	32	1	2	0
266~C3456	15	27	15	47		29200	91800	32	1	2	0
China_Tibet_Kangyu_C5190	7	12	15	84		29900	95800	32	3	0	4
China_Tibet_Lajue_C1357	7	12	15	81		29400	90700	32	3	0	4
220~C3425	7	12	15	41		28900	88600	32	3	0	0
220~C3427	7	12	15	39		28900	88600	32	3	0	
220~C5171	7	12	15	85		28900	88600	32	3	0	0
49~C5152	7	12	15	43		29700	89100	32	3	0	
49~C5153	7	12	15	43		29700	89100	32	3	0	4
49~C5154	7	12	15	43		29700	89100	32	3	0	
49~C5155	7	12	15	43		29700	89100	32	3	0	0
49~C5156	7	12	15	43		29700	89100	32	3	0	0
49~C5157	7	12	15	43		29700	89100	32	3	0	0
49~C5158	7	12	15	43		29700	89100	32	3	0	
49~C5159	7	12	15	39		29700	89100	32	3	0	4
49~C5160	7	12	15	43		29700	89100	32	3	0	0
49~C5161	7	12	15	43		29700	89100	32	3	0	
49~C5162	7	12	15	43		29700	89100	32	3	0	
49~C5164	7	12	15	43		29700	89100	32	3	0	
49~C5165	7	12	15	43		29700	89100	32	3	0	
267~C5146	15	27	15	86		29200	89800	32	1	2	0
267~C5149	15	27	15	47		29200	89800	32	1	2	0
268~C3993	11	17	15	38		31400	90000	32	2		
China_Tibet_Ounie_C5172_C3992	11	17	15	37		31400	90000	32	2		
268~C5173	11	17	15	38		31400	90000	32	2		4
221~C4564	15	27	15	47		31600	79600	32	1	2	
221~C4567	15	27	15	47		31600	79600	32	1	2	
221~C4569	15	27	15	47		31600	79600	32	1	2	
113~PLDW1	15	27	15	70		33380	79740	36	1	2	0
113~PLDW10	15	27	15	70		33380	79740	36	1	2	0
113~PLDW11	15	27	15	70		33380	79740	36	1	2	0
113~PLDW12	15	27	15	70		33380	79740	36	1	2	0
113~PLDW2	15	27	15	70		33380	79740	36	1	2	0
113~PLDW3	15	27	15	70		33380	79740	36	1	2	0
113~PLDW9	15	27	15	70		33380	79740	36	1	2	
114~QLSZ1	11	17	15	87		32300	80030	36	2		
114~QLSZ10	11	17	15	87		32300	80030	36	2		
114~QLSZ13	15	27	15	47		32300	80030	36	1	2	
114~QLSZ2	15	27	15	47		32300	80030	36	1	2	0
114~QLSZ4	11	17	15	87		32300	80030	36	2		
114~QLSZ8	15	27	15	47		32300	80030	36	1	2	
114~QLSZ9	15	27	15	47		32300	80030	36	1	2	4
China_Tibet_Rangjun_C5150	11	17	15	59		29300	89800	32	2		
269~CSP141	15	27	15	57		31100	97200	32	1	2	
269~CSP142	15	27	15	57		31100	97200	32	1	2	
50~SDLG1	15	27	15	86		32390	80030	36	1	2	
50~SDLG11	15	27	15	86		32390	80030	36	1	2	
50~SDLG12	15	27	15	86		32390	80030	36	1	2	
50~SDLG13	15	27	15	86		32390	80030	36	1	2	
50~SDLG15	15	27	15	86		32390	80030	36	1	2	
50~SDLG16	15	27	15	86		32390	80030	36	1	2	4
50~SDLG17	15	27	15	86		32390	80030	36	1	2	
50~SDLG18	15	27	15	86		32390	80030	36	1	2	
50~SDLG19	15	27	15	86		32390	80030	36	1	2	
50~SDLG3	15	27	15	86		32390	80030	36	1	2	
50~SDLG5	15	27	15	86		32390	80030	36	1	2	
50~SDLG6	15	27	15	86		32390	80030	36	1	2	4
50~SDLG8	15	27	15	86		32390	80030	36	1	2	
China_Tibet_SdingChung_C5417	15	27	15	69		30000	83000	32	1	2	0
China_Tibet_Shigatse_MabuCo_3500BP_MabucoNM12	6	7	15	18		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoNM23	6	7	15	10		29270	88880	36	0	1	
270~33	6	7	15	10		29270	88880	36	0	1	
270~34	6	7	15	10		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM2_N	6	7	15	10		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM23_1	6	7	15	10		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM24_S	6	7	15	10		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM26_2	6	7	15	10		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoNM14_S	6	7	15	75		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoSM21_14	6	7	15	75		29270	88880	36	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoSM8	6	7	15	75		29270	88880	36	0	1	
81~MBC1	6	7	15	28		29270	88880	36	0	1	
81~MBC2	6	7	15	28		29270	88880	36	0	1	
81~MBC3	6	7	15	28		29270	88880	36	0	1	
81~MBC4	6	7	15	28		29270	88880	36	0	1	
81~MBC5	6	7	15	28		29270	88880	36	0	1	
81~MBC6	6	7	15	28		29270	88880	36	0	1	
81~MBC7	6	7	15	28		29270	88880	36	0	1	
81~MBC8	6	7	15	28		29270	88880	36	0	1	
81~MBC9	6	7	15	28		29270	88880	36	0	1	
China_Tibet_Shigou_CSP130	7	12	15	41		29600	91000	32	3	0	3
China_Tibet_Sila_C403	15	27	15	56		28900	85300	32	1	2	
China_Tibet_Tingcun_C3430	6	7	15	5		28400	90700	32	0	1	0
271~C1036	15	27	15	17		31600	97100	32	1	2	0
271~C1037	15	27	15	88		31600	97100	32	1	2	
China_Tibet_Yusa_C5145	15	27	15	47		29200	91800	32	1	2	7
272~C5184	11	17	15	37		28800	85000	32	2		7
272~C5185	11	17	15	37		28800	85000	32	2		3
153~XZ3467	2	2	15	7		36840	119390	27	1	2	
153~XZ3468	2	2	15	17		36840	119390	27	1	2	
153~XZ3469	2	2	15	47		36840	119390	27	1	2	
153~XZ3471	2	2	15	7		36840	119390	27	1	2	
153~XZ5197	2	2	15	7		36840	119390	27	1	2	
China_Xinjiang_Abusanteer_Antiquity_C4140	13	20	15	89		43810	80810	37	1	2	6
185~C4127	13	20	15	47		43810	80810	37	1	2	
185~C4132	13	20	15	80		43810	80810	37	1	2	
185~C4272	13	20	15	80		43810	80810	37	1	2	6
185~C4273	13	20	15	80		43810	80810	37	1	2	8
China_Xinjiang_Axile_IA_C3362	13	20	15	47		43540	83280	37	1	2	
China_Xinjiang_Ayousaigoukou_Historical_C1661	10	18	15	90		43540	83270	37	3	0	9
China_Xinjiang_Baiyanghe_Historical_C3619	10	18	15	81		43760	89260	37	3	0	
China_Xinjiang_Baiyanghe_IA-1_C3616	13	20	15	76		43760	89260	37	1	2	
China_Xinjiang_Baiyanghe_IA-2_C3617	13	20	15	47		43760	89260	37	1	2	0
China_Xinjiang_Bolati_IA_C1708	13	20	15	91		47700	86870	37	1	2	
154~C3312	13	20	15	46		43800	82510	37	1	2	10
154~C3314	13	20	15	47		43800	82510	37	1	2	
154~C3315	13	20	15	53		43800	82510	37	1	2	
154~C3317	13	20	15	46		43800	82510	37	1	2	
154~C3318	13	20	15	86		43800	82510	37	1	2	
China_Xinjiang_ChaganguoleChagangole_IA_C2042	13	20	15	44		46480	90750	37	1	2	
273~C790	13	20	15	7		43600	82460	37	1	2	9
273~C791	13	20	15	7		43600	82460	37	1	2	
China_Xinjiang_Eminhuojierte_IA_C4255	13	20	15	7		46390	83830	37	1	2	9
China_Xinjiang_G218_Historic_C3326	10	18	15	41		43800	82510	37	3	0	
222~T5732	11	17	15	87		43600	92800	38	2		
China_Xinjiang_Haiziyan_IronAge_T6237K3_1	13	20	15	55		43600	92800	38	1	2	
222~T6732	13	20	15	47		43600	92800	38	1		
222~T6737DM4	13	20	15	88		43600	92800	38	1	2	
186~94BYJHIM37C	13	20	15	47		43550	93030	38	1	2	
186~L4821	13	20	15	47		43550	93030	38	1	2	
186~L4825	13	20	15	47		43550	93030	38	1	2	
186~L4827	13	20	15	47		43550	93030	38	1	2	
129~C387	11	17	15	83		36970	79940	37	2	3	0
129~C388	11	17	15	83		36970	79940	37	2	3	7
129~C389	11	17	15	83		36970	79940	37	2	3	
129~C390	11	17	15	83		36970	79940	37	2	3	0
129~C392	11	17	15	83		36970	79940	37	2	3	7
129~C393	11	17	15	83		36970	79940	37	2	3	
92~C1192	13	20	15	7		37770	75220	37	1	2	6
92~C1197	13	20	15	7		37770	75220	37	1	2	
92~C1203	13	20	15	7		37770	75220	37	1	2	
92~C1207	13	20	15	7		37770	75220	37	1	2	
92~C1212	13	20	15	7		37770	75220	37	1	2	5
92~C1220	13	20	15	7		37770	75220	37	1	2	6
92~C1227	13	20	15	7		37770	75220	37	1	2	
92~C1230	13	20	15	7		37770	75220	37	1	2	
China_Xinjiang_Jirentaigoukou_Antiquity_C1370	13	20	15	89		43790	82640	37	1	2	
223~C1358	13	20	15	44		43790	82640	37	1	2	
223~C1359	13	20	15	47		43790	82640	37	1	2	
223~C1369	13	20	15	47		43790	82640	37	1	2	
China_Xinjiang_Jirentaigoukou_IA_C1362	13	20	15	47		43790	82640	37	1	2	9
274~C1650	13	20	15	92		43220	81840	37	1	2	
274~C1655	13	20	15	91		43220	81840	37	1	2	
China_Xinjiang_Kafulang_Historical_C4149	10	18	15	93		43910	82080	37	3	0	
275~C1705	13	20	15	44		47700	86870	37	1	2	
275~C1706	13	20	15	44		47700	86870	37	1	2	3
China_Xinjiang_Keqikesubutai_Historical_C4150	11	17	15	31		43910	82080	37	2	3	
276~C1670	13	20	15	92		43080	81520	37	1	2	
276~C1673	13	20	15	47		43080	81520	37	1	2	
China_Xinjiang_Liushui_IA_C1235	13	20	15	17		36460	81950	37	1	2	6
China_Xinjiang_Sahaxibei_IA_C3365	13	20	15	55		43540	83280	37	1	2	11
277~C1678	13	20	15	47		42450	81500	37	1	2	9
277~C1679	13	20	15	47		42450	81500	37	1	2	9
155~C3345	13	20	15	55		47440	85870	37	1	2	
155~C3350	13	20	15	55		47440	85870	37	1	2	
155~C3351	13	20	15	55		47440	85870	37	1	2	
155~C3352	13	20	15	55		47440	85870	37	1	2	
155~C3353	13	20	15	55		47440	85870	37	1	2	
China_Xinjiang_Tielieketesai_IA-1_C3354	13	20	15	47		43430	83260	37	1	2	12
China_Xinjiang_Tielieketesai_IA-2_C3356	13	20	15	53		43430	83260	37	1	2	13
224~C4278	13	20	15	44		43830	82800	37	1	2	
224~C4279	13	20	15	44		43830	82800	37	1	2	
224~C4280	13	20	15	44		43830	82800	37	1	2	
156~C1633	13	20	15	44		43830	82720	37	1	2	4
156~C1635	13	20	15	44		43830	82720	37	1	2	
156~C1636	13	20	15	44		43830	82720	37	1	2	
156~C1640	13	20	15	44		43830	82720	37	1	2	
156~C4283	13	20	15	44		43830	82720	37	1	2	6
225~C846	13	20	15	7		43220	81840	37	1	2	
225~C847	13	20	15	7		43220	81840	37	1	2	
225~C851	13	20	15	7		43220	81840	37	1	2	
China_Xinjiang_Xianshuiquangucheng_Antiquity_C2032	13	20	15	89		41340	86260	37	1	2	11
China_Xinjiang_Xikakandasayi_Historical_C795	11	17	15	87		41760	86150	37	2	3	3
278~2012HWYM194	13	20	15	88		42950	89090	38	1	2	
278~2013HWYM388B	13	20	15	88		42950	89090	38	1	2	
China_Xinjiang_Zeketai_IA_C3361	13	20	15	76		43540	83280	37	1	2	9
115~C3652	13	20	15	77		38270	85330	37	1	2	11
115~C3671	13	20	15	86		38270	85330	37	1	2	11
115~C812	13	20	15	44		38270	85330	37	1	2	
115~C814	13	20	15	86		38270	85330	37	1	2	
115~C830	13	20	15	86		38270	85330	37	1	2	11
115~C833	13	20	15	86		38270	85330	37	1	2	11
115~C837	13	20	15	92		38270	85330	37	1	2	11
279~JHC20	6	10	15	52		26470	99920	35	0	1	
279~JHC28	6	10	15	14		26470	99920	35	0	1	0
China_Yunnan_Jicha_BA_JichaM52	2	2	15	7		27340	99100	17	1	2	
China_Zibo_HouLi_Shang_HL4786	6	10	15	45		36830	118390	27	0	1	
130~TL4770	2	2	15	7		36900	118250	27	1	2	
130~TL4772	2	2	15	7		36900	118250	27	1	2	
130~TL4775	4	4	15	87		36900	118250	27	2	3	
130~TL4776	2	2	15	7		36900	118250	27	1	2	
130~TL5192	2	2	15	7		36900	118250	27	1	2	
130~TL5193	2	2	15	7		36900	118250	27	1	2	
226~YX4793	2	2	15	7		36860	117880	27	1	2	
226~YX5194	2	2	15	7		36860	117880	27	1	2	
226~YX5196	2	2	15	47		36860	117880	27	1	2	
Henan_Wadian_G11-1	6	10	15	48		34170	113470	24	0	1	
Henan_Wadian_M13_WD	6	10	15	48		34170	113470	24	0	1	0
Henan_Wadian_M21_Wd	6	10	15	48		34170	113470	24	0	1	3
Henan_Wadian_M8_WD	6	10	15	48		34170	113470	24	0	1	
282~M1	6	10	15	64		34460	113030	24	0	1	
Henan_Wangchenggang_M63_WCG	6	10	15	64		34460	113030	24	0	1	0
282~M67-1	6	10	15	64		34460	113030	24	0	1	
Henan_Wangchenggang_M71_wcg	6	10	15	9		34460	113030	24	0	1	
Henan_Wangchenggang_M77_wcg	6	10	15	64		34460	113030	24	0	1	0
Henan_Yuzhuang_M31_Yz	6	10	15	48		33990	113310	24	0	1	
Henan_Yuzhuang_M64XR_merge	6	10	15	61		33990	113310	24	0	1	
Henan_Yuzhuang_M91_Yz	6	10	15	48		33990	113310	24	0	1	
162~I13882	3	28	49	45		35550	140160	5	0	1	
162~I13883	3	28	49	4		35550	140160	5	0	1	4
162~I13884	3	28	49	25		35550	140160	5	0	1	
162~I13885	3	28	49	94		35550	140160	5	0	1	
162~I13886	3	28	49	10		35550	140160	5	0	1	4
Japan_Chiba_Kikumatenaga_Shell_Midden_Jomon_KT-1-1	3	28	49	95		35510	140150	12	0	1	
133~KT-2	3	28	49	21		35510	140150	12	0	1	
133~KT-52-2	3	28	49	14		35510	140150	12	0	1	
133~KT-60-2	3	28	49	8		35510	140150	12	0	1	
133~KT-64	3	28	49	11		35510	140150	12	0	1	
133~KT-68	3	28	49	29		35510	140150	12	0	1	
133~KT-69	3	28	49	19		35510	140150	12	0	1	
284~KT-14A	3	28	49	24		35510	140150	12	0	1	
284~KT-78A	3	28	49	24		35510	140150	12	0	1	
163~SH-7-12	3	28	49	27		35500	140120	12	0	1	
163~SH-7-2	3	28	49	27		35500	140120	12	0	1	
163~SH-7-3	3	28	49	14		35500	140120	12	0	1	
163~SH-7-6	3	28	49	29		35500	140120	12	0	1	
163~SH-7-7	3	28	49	48		35500	140120	12	0	1	
Japan_Honshu_EarlyJomon_JpFu1	3	28	49	66		34590	133770	12	0	1	
285~JpKo13	3	28	49	29		35720	139960	12	0	1	
285~JpKo2	3	28	49	75		35720	139960	12	0	1	
Japan_Ikawazu_Jomon_IK002	3	28	49	57		35020	137290	39	0	1	
230~JpIw31	14	29	49	34		36620	136700	12	2	3	
230~JpIw32	14	29	49	33		36620	136700	12	2	3	0
230~JpIw33	14	29	49	38		36620	136700	12	2	3	
Japan_Nagabaka_2800BP_NAG038	3	28	49	17		24890	125280	40	0	1	
Japan_Shikoku_LateJoman_JpHi01	3	28	49	19		32960	132560	12	0	1	
Japan_SoyaSub_HG_Jomon_I6341	3	28	49	94		45370	141030	5	0	1	4
Kazakhstan_Andronovo_DA231	12	19	23	23		52490	76840	13	0	1	
Kazakhstan_BA_I3770	12	19	23	8		50220	81840	16	0	1	9
64~BRE017	11	17	23	83		49340	86350	41	2	3	
64~BRE018	11	17	23	83		49340	86350	41	2	3	
64~BRE019	11	17	23	83		49340	86350	41	2	3	
64~BRE020	11	17	23	83		49340	86350	41	2	3	
64~BRE022	11	17	23	83		49340	86350	41	2	3	
64~BRE023	11	17	23	83		49340	86350	41	2	3	
64~BRE024	11	17	23	83		49340	86350	41	2	3	
64~BRE025	11	17	23	83		49340	86350	41	2	3	
64~BRE026	11	17	23	83		49340	86350	41	2	3	
64~BRE030	11	17	23	83		49340	86350	41	2	3	
64~BRE031	11	17	23	83		49340	86350	41	2	3	
231~BOT14	12	19	23	96		53300	67650	9	0	1	11
231~BOT15	12	19	23	97		53300	67650	9	0	1	
231~BOT2016	12	19	23	68		53300	67650	9	0	1	
Kazakhstan_EarlyMedieval_Karluk-1_DA222	10	16	23	93		43070	68250	13	3	0	12
286~KKB001	11	17	23	81		49210	84510	42	2	3	12
286~KKB002	11	17	23	59		49210	84510	42	2	3	9
Kazakhstan_EarlySarmatian_I11537	13	20	23	55		50670	57720	16	1	2	9
287~I3447	12	19	23	73		45130	79360	16	0	1	
287~NEO57	12	19	23	61		52170	64530	43	0	1	
288~NEO902	13	20	23	54		52430	76840	43	1	2	6
Kazakhstan_EIA_Saka_NUL001	13	20	23	88		44490	78280	42	1	2	
288~SRK001	13	20	23	88		49210	75170	42	1	2	
51~AKB001	13	20	23	98		48940	74760	42	1	2	9
51~BIR010	13	20	23	47		51140	75720	42	1	2	6
51~BIR013	13	20	23	55		51140	75720	42	1		
51~BKT001	13	20	23	88		47410	74770	42	1	2	9
51~DA14	13	20	23	55		49120	75190	42	1	2	
51~DA15	13	20	23	55		48480	74420	42	1	2	9
51~KKM001	13	20	23	55		48940	79270	42	1	2	9
51~KSH001	13	20	23	88		49120	75190	42	1	2	
51~KYZ001	13	20	23	80		50420	75910	42	1	2	9
51~KYZ002	13	20	23	88		50420	75910	42	1	2	
51~KZL001	13	20	23	55		48280	75360	42	1	2	
51~TAL005	13	20	23	88		49100	75840	42	1	2	3
51~WAR001	13	20	23	55		48430	74460	42	1	2	6
289~EBA1	12	19	23	14		51630	74660	9	0	1	
289~EBA2	12	19	23	13		52630	76730	9	0	1	
Kazakhstan_GoldenHorde_DA28	10	16	23	40		43070	68250	13	3	0	3
Kazakhstan_Hun_Nomad_Sarmatian_DA27	11	17	23	32		52840	62890	13	2		
48~BRE003	13	20	23	77		49340	86350	42	1	2	
48~BRE004	11	17	23	83		49340	86350	42	2	3	6
48~BRE005	13	20	23	77		49340	86350	42	1	2	6
48~BRE006	11	17	23	83		49340	86350	42	2	3	
48~BRE009	13	20	23	77		49340	86350	42	1	2	
48~BRE010	13	20	23	46		49340	86350	42	1	2	
48~BRE011	11	17	23	87		49340	86350	42	2	3	6
48~BRE012	13	20	23	77		49340	86350	42	1	2	
48~BRE013	13	20	23	78		49340	86350	42	1	2	6
48~BRV001	13	20	23	76		53050	70180	42	1	2	
48~I3451	13	20	23	57		45130	79370	16	1	2	
48~IS2	13	20	23	88		50280	81420	44	1	2	6
Kazakhstan_IA_Korgantas-1_BDY001	13	20	23	44		49330	75120	42	1	2	
Kazakhstan_IA_Korgantas-2_BDY002	13	20	23	47		49330	75120	42	1		
Kazakhstan_IA_Korgantas-3_BDY003	13	20	23	46		49330	75120	42	1	2	9
Kazakhstan_IA_Nomad_DA129	13	20	23	91		43140	76230	13	1	2	9
192~CSP002	13	20	23	17		44490	78270	42	1	2	
192~CSP003	13	20	23	56		44490	78270	42	1	2	
192~CSP004	13	20	23	91		44490	78270	42	1	2	9
192~DA221	13	20	23	55		43180	76410	13	1	2	6
99~AIG002	13	20	23	91		44360	51340	42	1	2	9
99~AIG003	13	20	23	47		44360	51340	42	1	2	
99~AIG006	13	20	23	91		44360	51340	42	1	2	
99~BSB001	13	20	23	88		50650	57170	42	1	2	
99~BSB002	13	20	23	54		50650	57170	42	1	2	
99~KBU001	13	20	23	54		50540	57450	42	1	2	
99~KBU002	13	20	23	54		50540	57450	42	1	2	
99~KBU003	13	20	23	54		50540	57450	42	1	2	13
48~SGZ001	13	20	23	47		49240	54450	42	1	2	
48~SGZ002	13	20	23	91		49240	54450	42	1	2	
290~ESZ001	13	20	23	88		49520	77820	42	1	2	9
290~ESZ002	13	20	23	88		49520	77820	42	1	2	
Kazakhstan_IA_ZevakinoChilikta-2_Ze6b	13	20	23	98		50220	81840	44	1	2	
164~DA121	11	17	23	87		42790	68310	13	2	3	
164~DA123	11	17	23	78		42790	68310	13	2	3	
164~DA125	11	17	23	78		42790	68310	13	2	3	14
164~DA206	11	17	23	78		41420	68800	13	2	3	9
164~DA226	11	17	23	78		41420	68800	13	2	3	
Kazakhstan_Kangju-1_DA229	13	20	23	70		42460	69700	13	1	2	9
Kazakhstan_Karluk-2_DA230	10	16	23	43		43070	68250	13	3	0	12
Kazakhstan_Kimak_DA87	11	17	23	59		52640	76710	13	2	3	11
Kazakhstan_KipchakPeriod-2_DA23	10	16	23	39		52690	62650	13	3	0	3
83~I11501	12	19	23	97		49490	58510	16	0	1	
83~I11531	12	19	23	99		49490	58510	16	0	1	
83~I11732	12	19	23	100		49490	58510	16	0	1	
83~I11734	12	19	23	100		49490	58510	16	0	1	6
83~I26227	12	19	23	100		49490	58510	45	0	1	
83~I26230	12	19	23	100		49490	58510	45	0	1	11
83~I26231	12	19	23	100		49490	58510	45	0	1	6
83~I26235	12	19	23	100		49490	58510	45	0	1	
83~I26302	12	19	23	100		49490	58510	45	0	1	6
Kazakhstan_LateSaka_Wusun_DA201	13	20	23	53		43220	77850	13	1	2	
Kazakhstan_LateSarmatian_I11540	13	20	23	78		50450	57040	16	1	2	9
136~I3753	12	19	23	30		50220	81840	16	0	1	
136~I3769	12	19	23	62		43370	76580	16	0	1	
136~I3772	12	19	23	6		50220	81840	16	0	1	
136~I3977	12	19	23	30		50220	81840	16	0	1	11
136~I4267	12	19	23	51		50220	81840	16	0	1	9
136~I4295	12	19	23	52		50220	81840	16	0	1	9
Kazakhstan_LBA_Tasmola_KZL004	12	19	23	63		48280	75360	42	0	1	
Kazakhstan_LIA_Elite_Hun_KRY001	11	17	23	31		50470	57060	42	2	3	9
232~KNT001	11	17	23	83		41420	68800	42	2	3	15
232~KNT002	11	17	23	83		41420	68800	42	2	3	
232~KNT003	11	17	23	83		41420	68800	42	2	3	12
193~I11538	12	19	23	21		50670	57720	16	0	1	
193~I11735	12	19	23	25		50770	49340	16	0	1	
193~I11737	12	19	23	26		50770	49340	16	0	1	
193~I6708	12	19	23	26		48830	83910	16	0	1	3
Kazakhstan_Medieval_KLK002	10	16	23	101		45650	80240	42	3	0	3
165~DA124	11	17	23	59		43370	77440	13	2	3	12
165~DA128	10	16	23	85		43520	77760	13	3	0	
165~DA93	11	17	23	71		43070	68250	13	2	3	11
165~DA94	10	16	23	93		43070	68250	13	3		
165~NEO901	11	17	23	71		52430	76840	43	2	3	
100~I6789	12	19	23	19		50090	74440	16	0	1	9
100~I6790	12	19	23	64		50090	74440	16	0	1	
100~I6791	12	19	23	22		50090	74440	16	0	1	
100~I6793	12	19	23	22		50090	74440	16	0	1	9
100~I6794	12	19	23	64		50090	74440	16	0	1	9
100~I6796	12	19	23	19		50090	74440	16	0	1	
100~I6797	12	19	23	64		50090	74440	16	0	1	
100~I6799	12	19	23	64		49120	75810	16	0	1	9
291~I6788	12	19	23	22		52610	62690	16	0	1	
291~I6800	12	19	23	22		52610	62690	16	0	1	
Kazakhstan_MLBA_Bylkyldak_I6707	12	19	23	23		49710	73880	16	0	1	
233~I10110	12	19	23	52		50820	75600	16	0	1	
233~I10111	12	19	23	20		50820	75600	16	0	1	9
233~I10112	12	19	23	18		50820	75600	16	0	1	9
10~I0507	12	19	23	22		45130	79360	16	0	1	
10~I10140	12	19	23	102		46970	80030	16	0	1	
10~I1931	12	19	23	24		45130	79360	16	0	1	
10~I3448	12	19	23	64		45130	79360	16	0	1	
10~I3763	12	19	23	23		50220	81840	16	0	1	9
10~I3788	12	19	23	102		42690	73120	16	0	1	
10~I3861	12	19	23	64		42690	73120	16	0	1	
10~I3864	12	19	23	102		49630	50760	16	0	1	
10~I4262	12	19	23	19		48780	76450	16	0	1	9
10~I4263	12	19	23	22		48780	76450	16	0	1	9
10~I4264	12	19	23	102		46970	80030	16	0	1	
10~I4265	12	19	23	18		46970	80030	16	0	1	9
10~I4318	12	19	23	22		48740	77000	16	0	1	
10~I4321	12	19	23	18		46950	79990	16	0	1	
10~I4322	12	19	23	18		46950	79990	16	0	1	
10~I4773	12	19	23	18		46970	80030	46	0	1	
10~I4774	12	19	23	18		46970	80030	16	0	1	9
10~I4776	12	19	23	22		48740	77000	16	0	1	
10~I4779	12	19	23	22		48740	77000	16	0	1	
10~I4782	12	19	23	21		46950	79990	16	0	1	
10~I4783	12	19	23	23		46950	79990	16	0	1	9
10~I4789	12	19	23	18		42690	73120	16	0	1	
10~I4790	12	19	23	20		42690	73120	16	0	1	9
10~I7060	12	19	23	23		42690	73120	16	0	1	
10~NEO899	12	19	23	10		52630	76730	43	0	1	
10~NEO900	12	19	23	28		52430	76840	43	0	1	
10~NEO904	12	19	23	26		51650	74650	43	0	1	
Kazakhstan_MLBA1_I4323	12	19	23	21		43250	77810	16	0	1	
292~I3767	12	19	23	64		47780	72010	16	0	1	9
292~I4787	12	19	23	94		50210	55960	16	0	1	9
Kazakhstan_MLBA2-2_I4794	12	19	23	23		50210	55960	16	0	1	12
293~DA177	11	17	23	87		52020	77190	13	2		
293~DA95	11	17	23	87		52620	76750	13	2	3	5
294~I0562	13	20	23	54		49340	86350	44	1	2	
294~I0563	13	20	23	54		49340	86350	44	1	2	9
194~DA11	13	20	23	88		50890	73880	13	1	2	
194~DA13	13	20	23	55		49100	75840	13	1	2	9
194~DA130	13	20	23	44		43370	77430	13	1	2	
194~DA16	13	20	23	55		48490	74430	13	1	2	9
234~DA202	13	20	23	7		46040	53440	46	1	2	
234~DA26	13	20	23	54		52180	64540	13	1	2	
234~DA30	13	20	23	60		51560	64710	13	1	2	16
Kazakhstan_Turkic_DA89	11	17	23	59		43070	68250	13	2	3	
Kazakhstan_TurkicPeriod_DA228	11	17	23	34		43070	68250	13	2	3	1
Kazakhstan_Wusun_DA220	13	20	23	44		43220	77850	13	1	2	
138~BB.K.1	13	20	10	44		42430	76220	47	1	2	
138~BB.K.10.1	13	20	10	44		42430	76220	47	1	2	
138~BB.K.11	13	20	10	44		42430	76220	47	1	2	
138~BB.K.14	13	20	10	44		42430	76220	47	1	2	
138~BB.K.15	13	20	10	44		42430	76220	47	1	2	
138~BB.K.9	13	20	10	44		42430	76220	47	1	2	
Kyrgyzstan_EBA_MLBA_Andronovo_I11526	12	19	10	14		41430	75890	16	0	1	6
195~CHK003	13	20	10	55		42490	78380	42	1	2	
195~CHK005	13	20	10	53		42490	78380	42	1	2	
195~KEN001	13	20	10	44		42200	75520	42	1	2	12
195~KEN002	13	20	10	92		42200	75520	42	1	2	
235~DA116	10	16	10	42		42070	76970	13	3	0	
235~DA118	10	16	10	39		42070	76970	13	3	0	
235~DA99	10	16	10	42		42070	76970	13	3	0	
Kyrgyzstan_MLBA_Andronovo_I11527	12	19	10	8		41430	75890	16	0	1	12
166~ALN003	11	17	10	78		41410	71500	42	2	3	6
166~ALN005	11	17	10	87		41410	71500	42	2	3	
166~ALN006	13	20	10	7		41410	71500	42	1	2	
166~ALN008	11	17	10	78		41410	71500	42	2	3	10
166~ALN009	11	17	10	78		41410	71500	42	2	3	
40~DA100	11	17	10	87		42160	77410	13	2	3	9
40~DA101	11	17	10	83		42160	77410	13	2	3	9
40~DA104	13	20	10	70		42160	77410	13	1	2	
40~DA385	11	17	10	37		41500	75790	13	2	3	9
40~DA52	11	17	10	37		41430	75330	13	2	3	9
40~DA65	11	17	10	32		41500	75790	13	2	3	10
40~DA66	11	17	10	37		41500	75790	13	2	3	
40~DA68	11	17	10	34		41500	75790	13	2	3	
40~DA69	11	17	10	32		41500	75790	13	2	3	
40~DA72	11	17	10	31		41500	75790	13	2	3	
40~DA73	11	17	10	87		41500	75790	13	2	3	6
40~DA74	11	17	10	32		41500	75790	13	2	3	6
40~DA80	11	17	10	87		41500	75790	13	2	3	
40~DA82	13	20	10	89		41620	74990	13	1	2	
40~DA96	11	17	10	87		42160	77410	13	2	3	6
102~DA47	13	20	10	53		41430	75330	13	1	2	6
102~DA48	13	20	10	44		41430	75330	13	1	2	9
102~DA49	13	20	10	44		41430	75330	13	1	2	
102~DA50	13	20	10	54		41430	75330	13	1	2	
102~DA51	13	20	10	47		41430	75330	13	1	2	
102~DA55	13	20	10	76		41430	75330	13	1	2	
102~DA57	13	20	10	53		41500	75800	13	1	2	12
102~DA58	13	20	10	53		41500	75800	13	1	2	12
Kyrgyzstan_Turkic_DA86	11	17	10	37		42070	76970	13	2	3	6
236~NOM001	11	22	9	59		47450	103150	15	2	3	9
236~OLN012	10	23	9	101		47110	102080	15	3		
236~TSB001	11	22	9	59		47110	102080	15	2	3	12
237~DEE001	10	23	9	40		48600	101940	15	3	0	
237~KGK001	10	23	9	85		47550	102640	15	3	0	
237~KNU001	10	23	9	85		48090	100540	15	3	0	
Mongolia_Arkhangai_XiongnuPeriod_EarlyMedieval-2_BUR002	13	26	9	89		47800	102360	15	1	2	10
196~TUH002	13	26	9	89		47800	102360	15	1		12
196~TUK001	11	22	9	87		47800	102360	15	2	3	
196~TUK002	13	26	9	89		47800	102360	15	1		0
196~TUK003	13	26	9	89		47800	102360	15	1	2	
238~HUD001	13	26	9	76		47830	101710	15	1	2	
238~NAI001	13	26	9	76		48590	101860	15	1	2	12
238~SOL001	13	26	9	76		47740	101770	15	1	2	
Mongolia_Arkhangai_XiongnuPeriod-1_BUR003	13	26	9	77		47800	102360	15	1	2	9
295~BUR001	13	26	9	76		47800	102360	15	1	2	
295~BUR004	13	26	9	77		47800	102360	15	1	2	
Mongolia_Bayankhongor_EBA_SHT001	12	24	9	103		46310	100760	15	0	1	11
197~ZAA001	10	23	9	101		47850	104050	15	3	0	
197~ZAA003	10	23	9	39		47850	104050	15	3		
197~ZAA004	10	23	9	101		47850	104050	15	3	0	3
197~ZAA005	10	23	9	39		47850	104050	15	3	0	12
296~ZAA002	11	22	9	38		47850	104050	15	2		3
296~ZAA007	11	22	9	59		47850	104050	15	2	3	
Mongolia_Bulgan_LateMedieval_ULA001	10	23	9	39		47930	104520	15	3	0	12
Mongolia_Bulgan_XiongnuPeriod_BTO001	13	26	9	76		49480	103370	15	1		6
Mongolia_C_Afanasievo2-1_SHT002	12	24	9	74		46310	100760	5	0	1	17
Mongolia_CenterWest_LBA_I13768	12	24	9	51		48110	102550	5	0	1	
297~I6264	12	24	9	45		45920	100830	5	0	1	
297~I6347	12	24	9	63		49310	95450	5	0	1	
Mongolia_CenterWest_LBA-5_I6367	12	24	9	52		48680	88380	5	0	1	0
239~BAU001	10	23	9	41		49310	105910	15	3	0	
239~BRL001	10	23	9	41		49310	105910	15	3	0	
239~BRL002	10	23	9	41		49310	105910	15	3	0	
120~TSA001	10	23	9	85		49140	114880	15	3	0	3
120~TSA002	10	23	9	85		49140	114880	15	3	0	3
120~TSA003	10	23	9	85		49140	114880	15	3	0	3
120~TSA005	10	23	9	85		49140	114880	15	3	0	5
120~TSA006	10	23	9	85		49140	114880	15	3	0	
120~TSA007	10	23	9	85		49140	114880	15	3	0	
120~UGO001	10	23	9	85		47900	112940	15	3	0	
Mongolia_Dundgovi_LateMedieval_ZAM002	10	23	9	85		45530	104070	15	3	0	4
298~I12978	12	24	9	104		46120	91570	5	0	1	11
298~YAG001	12	24	9	104		46120	91570	5	0	1	18
Mongolia_EIA_Pazyryk-6_I6263	13	25	9	44		48680	88380	5	1	2	
85~CHN001	13	25	9	54		50000	92030	5	1	2	9
85~CHN008	13	25	9	44		50000	92030	5	1	2	9
85~CHN012	13	25	9	44		50000	92030	5	1	2	9
85~I6232	13	25	9	47		50000	92030	5	1	2	6
85~I6356	13	25	9	47		50000	92030	5	1	2	6
85~I7022	13	25	9	47		50000	92030	5	1	2	6
85~I7023	13	25	9	47		50000	92030	5	1	2	
85~I7024	13	25	9	47		50000	92030	5	1	2	
85~I7030	13	25	9	47		50000	92030	5	1	2	9
Mongolia_EIA_SlabGrave-1_I6359	13	25	9	98		50120	100050	5	1		6
Mongolia_EIA-2_I6364	13	25	9	5		45390	90800	5	1	2	
Mongolia_EIA-5_I13965	13	25	9	47		48680	88380	5	1	2	
Mongolia_IA_Xianbei_I13175	11	22	9	32		45390	90800	5	2		11
299~GD1-1	11	22	9	34		47020	109060	48	2		
299~GD2-4	11	22	9	34		47020	109060	48	2		4
300~GD1-3	10	23	9	81		47020	109060	48	3	0	12
300~GD2-2	10	23	9	93		47020	109060	48	3	0	
167~CHD001	10	23	9	85		47270	110530	15	3	0	
167~RAH001	10	23	9	85		47220	108970	15	3	0	
167~TK4-2	10	23	9	41		47170	109020	48	3	0	3
167~TK4-5	10	23	9	41		47170	109020	48	3	0	3
167~TK5-2	10	23	9	40		47170	109020	48	3	0	3
Mongolia_Khentii_XiongnuPeriod_DUU001	13	26	9	60		47400	109810	15	1	2	
Mongolia_Khovd_EarlyMedieval_ULI002	11	22	9	59		45860	91930	15	2	3	12
240~KHL001	10	23	9	85		46690	92790	15	3	0	
240~KHO001	10	23	9	42		47350	91960	15	3	0	12
240~TAH002	10	23	9	85		47060	91840	15	3	0	4
241~BER002	12	24	9	62		47060	91840	15	0	1	5
241~SBG001	12	24	9	63		47060	91840	15	0	1	6
241~ULI003	12	24	9	51		45860	91930	15	0	1	
Mongolia_Khovd_XiongnuPeriod_TAK001	13	26	9	76		47400	92100	15	1		
242~KHV002	10	23	9	85		51460	100700	15	3	0	5
242~MRI001	10	23	9	85		49440	101460	15	3	0	3
242~UUS002	10	23	9	41		49660	99930	15	3	0	6
139~ARS002	12	24	9	51		49660	99730	49	0	1	
139~ARS009	12	24	9	6		49660	99730	49	0	1	
139~ARS015	12	24	9	45		49660	99730	49	0	1	6
139~ARS016	12	24	9	20		49660	99730	49	0	1	6
139~ARS024	12	24	9	62		49700	99780	49	0	1	
139~ARS026	12	24	9	5		49690	99780	49	0	1	9
Mongolia_Khovsgol_XiongnuPeriod_AST001	13	26	9	53		49270	101500	15	1	2	
Mongolia_Khovsgol_XiongnuPeriod_LateMedieval-2_SKT002	13	26	9	46		49160	101420	15	1		11
168~SKT001	13	26	9	53		49160	101420	15	1	2	
168~SKT003	13	26	9	53		49160	101420	15	1	2	
168~SKT008	13	26	9	53		49160	101420	15	1	2	6
168~SKT009	13	26	9	53		49160	101420	15	1	2	9
168~SKT010	13	26	9	44		49160	101420	15	1	2	
301~SKT005	13	26	9	53		49160	101420	15	1	2	11
301~SKT007	13	26	9	53		49160	101420	15	1		6
Mongolia_MLBA_BIL001	12	24	9	63		49350	96400	15	0	1	
Mongolia_MongunTaiga_LBA-1_I13174	12	24	9	20		47070	91830	5	0	1	6
243~I12976	12	24	9	24		49360	88710	5	0	1	
243~I7033	12	24	9	51		50000	92030	5	0	1	9
243~ULI001	12	24	9	52		45350	90850	5	0	1	9
Mongolia_Munkhkhairkhan_MBA-1_I6348	12	24	9	22		49530	103280	5	0	1	6
Mongolia_Munkhkhairkhan_MBA-3_I12958	12	24	9	18		47050	91840	5	0	1	
140~BAZ001	10	23	9	85		43200	101040	15	3	0	
140~ERD001	10	23	9	85		43200	101040	15	3	0	
140~GAN002	10	23	9	85		43150	102130	15	3		
140~GUN002	10	23	9	85		42910	105520	15	3		
140~IKU001	10	23	9	85		43000	105490	15	3	0	
140~SHA001	10	23	9	85		44080	103610	15	3	0	3
302~NRC001	10	23	9	85		47200	102810	15	3	0	
302~SHU002	10	23	9	42		46910	102770	15	3	0	9
Mongolia_Selenge_EarlyMedieval_UGU001	11	22	9	58		49250	105380	15	2	3	12
169~BRG001	10	23	9	85		49220	104880	15	3	0	
169~BRG002	10	23	9	85		49220	104880	15	3	0	
169~BRG005	10	23	9	85		49220	104880	15	3	0	
169~KRN001	10	23	9	85		49740	106670	15	3	0	3
169~KRN002	10	23	9	85		49740	106670	15	3		
303~UGU006	11	22	9	31		49250	105380	15	2	3	17
303~UGU011	11	22	9	31		49250	105380	15	2	3	
72~DAS001	10	23	9	85		45350	113860	15	3	0	3
72~GTO001	10	23	9	85		45220	114020	15	3		
72~KHN001	10	23	9	85		46950	112060	15	3	0	3
72~KNN001	10	23	9	85		46950	112060	15	3		0
72~SHG001	10	23	9	85		46370	113490	15	3	0	3
72~SHG002	10	23	9	85		46370	113490	15	3	0	5
72~SHG003	10	23	9	85		46370	113490	15	3	0	3
72~SHR001	10	23	9	85		46970	112050	15	3	0	0
72~ULN011	10	23	9	85		46770	111600	15	3		0
72~ZAY001	10	23	9	85		46950	112060	15	3		0
Mongolia_Sukhbaatar_XiongnuPeriod_BRU001	13	26	9	76		45910	115370	15	1		17
304~TAV005	11	22	9	38		45360	113140	15	2		11
304~TAV011	11	22	9	38		45360	113140	15	2	3	9
Mongolia_Tov_EarlyMedieval_TUM001	11	22	9	59		47960	104640	15	2		
198~ARG001	10	23	9	85		47870	105250	15	3	0	9
198~ARG002	10	23	9	85		47870	105250	15	3	0	
198~ARG003	10	23	9	85		47870	105250	15	3	0	3
198~BAY001	10	23	9	85		47720	106410	15	3	0	3
Mongolia_Ulaangom_EIA_Sagly-4_CHN016	13	25	9	54		50000	92030	15	1	2	6
Mongolia_Uvs_EIA_Sagly-4_CHN003	13	25	9	44		50000	92030	5	1	2	6
305~CHN006	11	22	9	33		50000	92030	15	2	3	
305~CHN015	11	22	9	33		50000	92030	15	2	3	
121~10203	14	21	27	31		35240	128880	50	2	3	4
121~10204	14	21	27	31		35240	128880	50	2	3	1
121~10207	14	21	27	31		35240	128880	50	2	3	
121~10209	14	21	27	31		35240	128880	50	2	3	
121~10210	14	21	27	31		35240	128880	50	2	3	
121~3420	14	21	27	31		35220	128810	50	2	3	
121~3421	14	21	27	31		35240	128880	50	2	3	
Russia_Afanasievo_RISE510	1	1	47	49		54360	90920	14	0	1	
57~I1829	1	1	47	100		50550	86590	16	0	1	
57~I2071	1	1	47	99		51500	85970	16	0	1	18
57~I25159	1	1	47	12		51170	86110	45	0	1	
57~I26089	1	1	47	95		50810	85930	45	0	1	18
57~I5269	1	1	47	100		50760	85560	46	0	1	18
57~I5270	1	1	47	103		50760	85560	16	0	1	18
57~I5271	1	1	47	100		50760	85560	16	0	1	
57~I5272	1	1	47	61		50760	85560	16	0	1	
57~I5273	1	1	47	61		50750	85560	46	0	1	18
57~I5277	1	1	47	99		50760	85560	46	0	1	18
57~I5278	1	1	47	99		50750	85560	16	0	1	18
57~I5279	1	1	47	100		50750	85560	46	0	1	18
Russia_Altai_EIA_Afanasievo_I2069	1	1	47	103		50910	84810	46	0	1	
141~I32502	1	1	47	74		51170	86110	45	0	1	
141~I32619	1	1	47	74		51230	85890	45	0	1	18
141~I32819	1	1	47	99		50760	85560	45	0	1	11
141~I32821	1	1	47	99		50750	85560	45	0	1	
141~I32822	1	1	47	99		50780	85540	45	0	1	
141~I33646	1	1	47	99		51000	86240	45	0	1	11
244~RISE600	8	13	47	80		50210	85730	14	1	2	6
244~RISE601	8	13	47	80		50210	85730	14	1	2	6
244~RISE602	8	13	47	80		50620	86460	14	1	2	12
171~I11752	1	1	47	12		51310	83060	16	0	1	
171~I13812	1	1	47	61		51330	83050	45	0	1	18
171~I13813	1	1	47	61		51310	83060	45	0	1	18
171~I25160	1	1	47	12		51310	83060	45	0	1	
171~I25161	1	1	47	12		51310	83060	45	0	1	
58~I0994	1	1	47	105		53150	83820	7	0	1	3
58~I0995	1	1	47	106		53150	83820	7	0	1	3
58~I10965	1	1	47	107		53150	83820	7	0	1	
58~I11405	1	1	47	107		53150	83820	7	0	1	
58~I11748	1	1	47	107		53150	83820	7	0	1	
58~I11751	1	1	47	107		53150	83820	7	0	1	
58~I12323	1	1	47	108		53150	83820	7	0	1	6
58~I12627	1	1	47	108		53150	83820	7	0	1	
58~I12628	1	1	47	105		53150	83820	7	0	1	3
58~I13099	1	1	47	108		53150	83820	7	0	1	
58~I13260	1	1	47	108		53150	83820	7	0	1	
58~I13811	1	1	47	105		53150	83820	7	0	1	3
Russia_AltaiKrai_Medieval-2_RISE504	16	30	47	71		53460	85450	14	2		12
Russia_AltaiKrai_MLBA_I11214	1	1	47	18		53820	84610	16	0	1	
200~I11003	1	1	47	16		52720	84650	7	0	1	6
200~I12873	1	1	47	16		52720	84650	7	0	1	6
200~I12874	1	1	47	16		52720	84650	7	0	1	6
200~I13676	1	1	47	16		52720	84650	7	0	1	6
245~RISE500	1	1	47	102		53460	85450	14	0	1	
245~RISE503	1	1	47	102		53460	85450	14	0	1	
245~RISE505	1	1	47	22		53460	85450	14	0	1	
306~021500	8	13	47	44		51530	94270	51	1	2	9
306~021502	8	13	47	44		51530	94270	51	1	2	
172~021493	8	13	47	44		51530	94270	51	1	2	
172~021494	8	13	47	44		51530	94270	51	1	2	
172~021495	8	13	47	44		51530	94270	51	1	2	11
172~021496	8	13	47	44		51530	94270	51	1	2	9
172~021497	8	13	47	44		51530	94270	51	1	2	
42~RISE515	1	1	47	28		53160	90210	9	0	1	
42~RISE662	1	1	47	26		53550	91030	9	0	1	6
42~RISE667	1	1	47	48		53160	90210	9	0	1	
42~RISE670	1	1	47	8		53160	90210	9	0	1	6
42~RISE671	1	1	47	48		53160	90210	9	0	1	
42~RISE672	1	1	47	26		53160	90210	9	0	1	6
42~RISE674	1	1	47	26		53160	90210	9	0	1	6
42~RISE675	1	1	47	13		53710	90360	9	0	1	18
42~RISE677	1	1	47	75		53720	90360	9	0	1	
42~RISE680	1	1	47	48		53710	90360	9	0	1	
42~RISE681	1	1	47	48		53710	90360	9	0	1	
42~RISE683	1	1	47	8		53710	90360	9	0	1	6
42~RISE684	1	1	47	15		53710	90360	9	0	1	
42~RISE685	1	1	47	48		53710	90360	9	0	1	
42~RISE719	1	1	47	48		54370	91510	9	0	1	6
35~b13-1	1	1	47	19		52900	60130	52	0	1	6
35~b22-1	1	1	47	19		52900	60130	52	0	1	6
35~b24-1	1	1	47	19		52900	60130	52	0	1	
35~b26-1	1	1	47	64		52900	60130	52	0	1	
35~b2a-2	1	1	47	11		52900	60130	52	0	1	
35~b30-1	1	1	47	19		52900	60130	52	0	1	6
35~b31-1	1	1	47	19		52900	60130	52	0	1	6
35~b32-1	1	1	47	64		52900	60130	52	0	1	6
35~b33-1	1	1	47	64		52900	60130	52	0	1	
35~b6-1	1	1	47	64		52900	60130	52	0	1	6
35~b8-1	1	1	47	64		52900	60130	52	0	1	
35~b8-2	1	1	47	64		52900	60130	52	0	1	
35~j15-1	1	1	47	64		52900	60130	52	0	1	
35~j3-1	1	1	47	64		52900	60130	52	0	1	6
35~j6-1	1	1	47	19		52900	60130	52	0	1	6
35~j9-1	1	1	47	19		52900	60130	52	0	1	
106~I19114	0	0	47	82		55850	61550	53	3	0	
106~I19115	0	0	47	101		55850	61550	53	3	0	5
106~I19116	0	0	47	101		55850	61550	53	3	0	5
106~I19117	0	0	47	81		55850	61550	53	3	0	5
106~I19118	0	0	47	82		55850	61550	53	3	0	19
106~I19119	0	0	47	82		55850	61550	53	3	0	5
106~I19120	0	0	47	82		55850	61550	53	3	0	5
106~I19121	0	0	47	101		55850	61550	53	3	0	5
16~I0938	1	1	47	11		52820	60470	16	0	1	
16~I0939	1	1	47	11		52820	60470	16	0	1	
16~I0942	1	1	47	11		52820	60470	16	0	1	
16~I0943	1	1	47	11		52820	60470	16	0	1	
16~I0984	1	1	47	9		52820	60470	16	0	1	9
16~I0986	1	1	47	11		52820	60470	16	0	1	
16~I0989	1	1	47	11		52820	60470	16	0	1	9
16~I1008	1	1	47	11		52820	60470	16	0	1	
16~I1011	1	1	47	11		52820	60470	16	0	1	9
16~I1012	1	1	47	11		52820	60470	16	0	1	
16~I1018	1	1	47	11		52820	60470	16	0	1	20
16~I1022	1	1	47	11		52820	60470	16	0	1	
16~I1024	1	1	47	11		52820	60470	16	0	1	
16~I1027	1	1	47	9		52820	60470	16	0	1	9
16~I1029	1	1	47	9		52820	60470	16	0	1	
16~I1053	1	1	47	11		52820	60470	46	0	1	9
16~I1060	1	1	47	11		52820	60470	16	0	1	
16~I1061	1	1	47	11		52820	60470	16	0	1	
16~I1062	1	1	47	11		52820	60470	16	0	1	
16~I1063	1	1	47	11		52820	60470	16	0	1	
16~I1064	1	1	47	19		52820	60470	16	0	1	9
16~I1088	1	1	47	11		52820	60470	16	0	1	
16~I1089	1	1	47	11		52820	60470	16	0	1	
16~I1090	1	1	47	11		52820	60470	16	0	1	
16~I7480	1	1	47	11		52820	60470	16	0	1	
Russia_Chukotka_LN_EBA_NEO230	1	14	47	61		65490	173290	54	0	1	
Russia_EBA_Glazkovo_WestBaikal_BA_n	1	14	47	75		52900	103660	28	0	1	
307~GLZ002	1	14	47	104		52290	104250	55	0	1	3
307~GLZ003	1	14	47	13		52290	104250	55	0	1	6
201~BIY002	8	13	47	86		55500	73340	42	1	2	6
201~BIY007	8	13	47	86		55500	73340	42	1	2	5
201~BIY008	8	13	47	86		55500	73340	42	1	2	5
201~BIY009	8	13	47	86		55500	73340	42	1	2	5
36~CGG024335	1	14	47	68		53170	103380	56	0	1	
36~CGG024336	1	14	47	50		53170	103380	56	0	1	
36~CGG024350	1	14	47	96		53170	103380	56	0	1	
36~CGG024351	1	14	47	16		53170	103380	56	0	1	
36~CGG024494	1	14	47	68		53170	103380	56	0	1	
36~CGG024498	1	14	47	16		53170	103380	56	0	1	
36~CGG024502	1	14	47	16		53170	103380	56	0	1	
36~CGG024504	1	14	47	96		53170	103380	56	0	1	
36~CGG024506	1	14	47	16		53170	103380	56	0	1	
36~CGG024508	1	14	47	16		53170	103380	56	0	1	
36~CGG024509	1	14	47	65		53170	103380	56	0	1	
36~CGG024510	1	14	47	16		53170	103380	56	0	1	
36~CGG024511	1	14	47	66		53170	103380	56	0	1	
36~CGG024512	1	14	47	96		53170	103380	56	0	1	
36~CGG024514	1	14	47	16		53170	103380	56	0	1	
36~CGG024588	1	14	47	16		53170	103380	56	0	1	
308~I2143	1	14	47	49		58770	102590	7	0	1	6
308~irk008	1	14	47	11		54000	105710	57	0	1	
309~I2133	1	14	47	104		53090	106790	7	0	1	3
309~I2135	1	14	47	73		53090	106790	7	0	1	3
24~DA334	1	14	47	27		51700	103700	9	0	1	6
24~DA335	1	14	47	14		51700	103700	9	0	1	6
24~DA336	1	14	47	28		51700	103700	9	0	1	6
24~DA337	1	14	47	25		51700	103700	9	0	1	6
24~DA339	1	14	47	26		51700	103700	9	0	1	6
24~DA353	1	14	47	48		53190	103370	13	0	1	
24~DA356	1	14	47	48		53190	103370	13	0	1	
24~DA358	1	14	47	79		53180	106960	9	0	1	
24~DA360	1	14	47	79		53180	106960	9	0	1	
24~DA361	1	14	47	27		53190	103370	13	0	1	
24~irk050	1	14	47	25		54670	103230	57	0	1	
24~KAG002	1	14	47	19		53950	105890	55	0	1	6
24~KPT001	1	14	47	19		53040	105510	55	0	1	
24~KPT002	1	14	47	8		53040	105510	55	0	1	3
24~KPT003	1	14	47	8		53040	105510	55	0	1	6
24~KPT004	1	14	47	19		53040	105510	55	0	1	6
24~KPT006	1	14	47	21		53040	105510	55	0	1	
24~STB001	1	14	47	73		54800	105130	55	0	1	6
24~ZPL001	1	14	47	8		54390	105170	55	0	1	
Russia_Irkutsk_Eneolithic_I7781	1	14	47	105		52920	103660	58	0	1	
310~I1000	1	14	47	12		54020	105470	7	0	1	6
310~I1001	1	14	47	99		54020	105470	7	0	1	6
142~I1526	1	14	47	109		52920	103660	58	0	1	6
142~I7335	1	14	47	104		52920	103660	58	0	1	6
142~I7779	1	14	47	72		52920	103660	58	0	1	6
142~I7780	1	14	47	73		52920	103660	58	0	1	6
142~I7782	1	14	47	12		52920	103660	54	0	1	
142~I8296	1	14	47	12		52920	103660	7	0	1	
202~DA343	1	14	47	109		53190	103370	13	0	1	
202~DA355	1	14	47	16		53190	103370	9	0	1	6
202~irk017	1	14	47	97		54000	105790	57	0	1	
202~mak026	1	14	47	72		53880	106270	57	0	1	
311~KMT001	16	30	47	31		55460	159680	59	2	3	
311~KMT002	16	30	47	37		55460	159680	59	2	3	3
107~I10564	1	1	47	61		54360	90920	16	0	1	
107~I10565	1	1	47	72		54360	90920	16	0	1	
107~I3387	1	1	47	79		54360	90920	46	0	1	18
107~I3952	1	1	47	12		54620	90800	46	0	1	18
107~I3954	1	1	47	79		54620	90800	46	0	1	
107~I6713	1	1	47	104		54360	90920	16	0	1	
107~I6714	1	1	47	13		54620	90800	60	0	1	6
107~I6715	1	1	47	79		54620	90800	16	0	1	
Russia_Khakassia_Afanasievo_Yenisei_I20559	1	1	47	99		54360	90920	45	0	1	11
Russia_Khakassia_EIA_TagarPeriod_I32500	8	13	47	91		53280	90740	45	1	2	
246~I32497	1	1	47	72		53560	90390	45	0	1	
246~I32499	1	1	47	72		53280	90740	45	0	1	
246~I32501	1	1	47	72		53280	90740	45	0	1	18
312~I19095	16	30	47	71		61250	73190	53	2	3	5
312~I19096	16	30	47	71		61250	73190	53	2	3	
Russia_KrasnoyarskKrai_Afanasievo_I11112	1	1	47	61		53870	91470	16	0	1	11
Russia_KrasnoyarskKrai_EBA_BZK002	1	1	47	79		55990	92850	55	0	1	6
Russia_KrasnoyarskKrai_EBA_Glazkovo_I5280	1	14	47	109		58840	102400	7	0	1	6
313~I20305	1	1	47	27		56020	92790	7	0	1	5
313~I20547	1	1	47	8		56020	92790	7	0	1	
247~I1828	1	1	47	18		54180	91580	16	0	1	
247~I1851	1	1	47	23		54180	91580	16	0	1	9
247~I1852	1	1	47	18		54180	91580	46	0	1	
67~I1821	1	1	47	18		53870	91460	16	0	1	9
67~I1856	1	1	47	102		53870	91460	16	0	1	9
67~I3389	1	1	47	21		55190	89310	46	0	1	9
67~I3390	1	1	47	21		55190	89310	46	0	1	
67~I3391	1	1	47	21		55190	89310	16	0	1	9
67~I3392	1	1	47	21		55190	89310	46	0	1	9
67~I3394	1	1	47	21		55190	89310	46	0	1	9
67~I3395	1	1	47	21		55190	89310	46	0	1	
67~I3396	1	1	47	21		55190	89310	46	0	1	9
67~I6716	1	1	47	102		55190	89310	46	0	1	
67~I6718	1	1	47	18		55190	89310	46	0	1	9
248~SHD001	8	13	47	54		56500	63380	42	1	2	6
248~SMV001	8	13	47	54		55190	64860	42	1	2	5
248~SMV002	8	13	47	47		55190	64860	42	1	2	9
Russia_Kurgan_Eneolithic_CombWare_I6305	1	1	47	72		55950	65820	7	0	1	
Russia_LBA_Karasuk_Yenisei-2_RISE554	1	1	47	5		56050	92870	43	0	1	
Russia_LIA_Tashtyk_lc8544	16	30	47	78		54100	91510	61	2		
Russia_Medieval_Kusnarenkovo_Karajakupovo_MS20	0	0	47	81		55850	61550	62	3	0	
Russia_Novosibirsk_BA_NEO910	1	1	47	15		55710	76780	43	0	1	
Russia_Novosibirsk_Eneolithic_NEO921	1	1	47	79		55710	76780	43	0	1	
Russia_Novosibirsk_LBA_I6047	1	1	47	45		55510	77050	16	0	1	9
Russia_Omsk_EBA_Okunevsky_I6846	1	1	47	11		56460	74880	7	0	1	6
314~I30386	8	13	47	76		55700	73960	53	1	2	
314~I30387	8	13	47	76		55700	73960	53	1	2	
315~I25558	1	1	47	8		55030	73570	7	0	1	
315~I32816	1	1	47	8		55030	73570	7	0	1	3
122~I6829	1	1	47	104		55760	74310	7	0	1	
122~I6830	1	1	47	61		55760	74310	7	0	1	6
122~I6831	1	1	47	107		55760	74310	7	0	1	11
122~I6951	1	1	47	104		55760	74310	7	0	1	11
122~I6959	1	1	47	104		55760	74310	7	0	1	
122~I6962	1	1	47	108		55760	74310	7	0	1	
122~I6999	1	1	47	68		55760	74310	7	0	1	6
Russia_Omsk_Eneolithic_Chernoozersky-2_I6963	1	1	47	110		55760	74310	7	0	1	11
173~I6827	1	1	47	111		55760	74310	7	0	1	6
173~I6847	1	1	47	99		56460	74880	7	0	1	
173~NEO77	1	1	47	68		56460	74880	43	0	1	
173~NEO79	1	1	47	112		56460	74880	43	0	1	
173~NEO81	1	1	47	9		55760	74310	43	0	1	
203~I6833	1	1	47	99		56460	74880	7	0	1	6
203~I6834	1	1	47	61		56460	74880	7	0	1	3
203~I6839	1	1	47	100		56460	74880	7	0	1	
203~I6964	1	1	47	100		56460	74880	7	0	1	6
316~I6828	1	1	47	106		55760	74310	7	0	1	11
316~I6848	1	1	47	113		56460	74880	7	0	1	6
123~I19087	0	0	47	82		57530	72530	53	3	0	6
123~I19088	0	0	47	82		57530	72530	53	3	0	6
123~I19089	0	0	47	82		57530	72530	53	3	0	
123~I19091	0	0	47	82		57530	72530	53	3	0	6
123~I19092	0	0	47	39		57800	70800	53	3	0	
123~I19093	0	0	47	39		57800	70800	53	3	0	6
123~I19097	0	0	47	39		57800	70800	53	3	0	
Russia_Omsk_IA_Irmenskaya_I10118	8	13	47	47		55760	74310	53	1	2	
Russia_Omsk_LateAntiquity_Chernoozersky_I6826	16	30	47	87		55760	74310	53	2		6
249~ROT004	1	1	47	26		55030	73570	63	0	1	
249~ROT016	1	1	47	8		55030	73570	63	0	1	
249~ROT017	1	1	47	8		55030	73570	63	0	1	
Russia_Sakha_BA_Yakutia_I20528	1	14	47	19		61720	130370	7	0	1	
Russia_Sakha_Belkachi_I23448	1	14	47	99		61970	129670	7	0	1	6
317~yak022	1	14	47	11		66800	152630	57	0	1	
317~yak024	1	14	47	19		66800	152630	57	0	1	
318~M0831	1	14	47	51		59600	151000	54	0	1	
318~M9984	1	14	47	51		59600	151000	54	0	1	
108~DA2	1	1	47	57		54680	90850	13	0	1	9
108~DA3	1	1	47	4		54680	90850	13	0	1	
108~DA4	1	1	47	4		54680	90850	13	0	1	6
108~DA5	1	1	47	4		54680	90850	13	0	1	
108~DA6	1	1	47	4		54680	90850	13	0	1	
108~DA7	1	1	47	4		54680	90850	13	0	1	
108~DA8	1	1	47	4		54680	90850	13	0	1	
108~DA9	1	1	47	4		54680	90850	13	0	1	
319~I0576	8	13	47	17		52100	93710	44	1	2	
319~I0577	8	13	47	17		52100	93710	44	1	2	9
Russia_Tyumen_Medieval_Alakul_I10116	0	0	47	41		56410	65940	53	3	0	5
SouthKorea_Gyeongsan_ThreeKingdoms_IMD002_003	14	21	27	32		35830	128740	64	2	3	
12~IMD003	14	21	27	32		35830	128740	64	2	3	
12~IMD004	14	21	27	32		35830	128740	64	2	3	
12~IMD006	14	21	27	32		35830	128740	64	2	3	
12~IMD007	14	21	27	32		35830	128740	64	2	3	
12~IMD009	14	21	27	32		35830	128740	64	2	3	
12~IMD010	14	21	27	32		35830	128740	64	2	3	
12~IMD011	14	21	27	32		35830	128740	64	2	3	
12~IMD016	14	21	27	32		35830	128740	64	2	3	
12~JOY002	14	21	27	32		35830	128740	64	2	3	
12~JOY003	14	21	27	32		35830	128740	64	2	3	
12~JOY004	14	21	27	32		35830	128740	64	2	3	
12~JOY005	14	21	27	32		35830	128740	64	2	3	
12~JOY006	14	21	27	32		35830	128740	64	2	3	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY006_029	14	21	27	32		35830	128740	64	2	3	
12~JOY007	14	21	27	32		35830	128740	64	2	3	
12~JOY010	14	21	27	32		35830	128740	64	2	3	
12~JOY011	14	21	27	32		35830	128740	64	2	3	
12~JOY013	14	21	27	32		35830	128740	64	2	3	
12~JOY015	14	21	27	32		35830	128740	64	2	3	
12~JOY016	14	21	27	32		35830	128740	64	2	3	
12~JOY018	14	21	27	32		35830	128740	64	2	3	
12~JOY020	14	21	27	32		35830	128740	64	2	3	
12~JOY022	14	21	27	32		35830	128740	64	2	3	
12~JOY023	14	21	27	32		35830	128740	64	2	3	
12~JOY024	14	21	27	32		35830	128740	64	2	3	
12~JOY025	14	21	27	32		35830	128740	64	2	3	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY026_046	14	21	27	32		35830	128740	64	2	3	
12~JOY049	14	21	27	32		35830	128740	64	2	3	
12~JOY053	14	21	27	32		35830	128740	64	2	3	
205~I3611	9	31	58	78		24330	121770	5	1	2	
205~I3612	9	31	58	89		24330	121770	5	1	2	0
205~I3615	9	31	58	69		24330	121770	5	1	2	
205~I3620	9	31	58	69		24330	121770	5	1	2	
320~I4160	12	19	59	23		39450	68030	16	0	1	
320~I4258	12	19	59	18		39450	68030	16	0	1	
Tajikistan_C_I4290	12	19	59	16		39510	67460	16	0	1	
Tajikistan_C_I4910	12	19	59	66		39510	67460	16	0	1	
321~I12292	13	20	59	53		37420	68170	16	1	2	21
321~I12294	13	20	59	60		37420	68170	16	1	2	
Turkmenistan_IA_DA382	13	20	43	57		38720	61690	9	1	2	
Uzbekistan_Antiquity_HephthalitePeriod_I5608	13	20	22	70		37750	67000	16	1	2	
88~I4901	13	20	22	70		37750	67000	16	1	2	
88~L5139	13	20	22	76		38100	67280	65	1	2	7
88~L5140	13	20	22	76		38100	67280	65	1	2	
88~L7999	13	20	22	76		38100	67280	65	1	2	
88~L8001	13	20	22	76		38100	67280	65	1	2	
88~L8002	13	20	22	76		38100	67280	65	1	2	
88~L8619	13	20	22	77		38100	67280	65	1	2	
88~L8621	13	20	22	76		38100	67280	65	1	2	
88~L8630	13	20	22	76		38100	67280	65	1	2	
Uzbekistan_HephthalitePeriod_L8671	11	17	22	33		38260	68060	65	2	3	
Uzbekistan_KushanPeriod_L8006	13	20	22	89		38100	67280	65	1	2	2`;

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
  "modernCount": 1985,
  "ancientCount": 1735,
  "totalCount": 3720,
  "totalIndividuals": 8290,
  "yDnaEnrichedAncientCount": 458,
  "uniqueCitationCount": 66,
  "byEpoch": {
    "copper_bronze": 815,
    "iron_age": 489,
    "migration": 202,
    "medieval": 229,
    "modern": 1985
  }
} as const;
