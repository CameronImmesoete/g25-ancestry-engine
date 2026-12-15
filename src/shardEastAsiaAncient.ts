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
 * AADR v66.p1 (CC0-1.0), Poseidon 2023-2026 archives, Ajeje/ilabv G25-Ancients, Davidski G25, and preserved cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "east_asia";

const T_PREFIX: readonly string[] = ["SouthKorea_Gyeongsan_ThreeKingdoms","China_Shaanxi_Jiangxian_Taosi_4000BP_Zhoujiazhuang","China_Shandong_Guangrao_Fujia_South_Cemetery_Late_Dawenkou","Russia_Chelyabinsk_MLBA_Sintashta","China_InnerMongolia_Ordos_NaobaoWan_TangDynasty","Kazakhstan_MLBA","China_Xinjiang_Hami_Lafuqueke_TangDynasty_Gaochang-Uyghur","China_LN_Xiaoheyan","Russia_Irkutsk_Angara_UstIda_Isakovo_LN","China_Qingdao_BeiQian_Dawenkou","Russia_Irkutsk_EBA","China_Xinjiang_Quanergou_BronzeAge","Mongolia_Khovsgol_LBA-6","China_Shandong_Linzi_IA_Warring_States-HP_MingDynasty","China_Xinjiang_Tianshanbeilu_BronzeAge","China_Xinjiang_Yaer_BronzeAge","China_Hebei_Xiong'an_New_Area_Dongxiaoli-Bailong_HanDynasty","Russia_Chelyabinsk_BA","China_Qinghai_Zongri","Kyrgyzstan_TianShan_Kenkol","China_Gansu_Huoshaogou_Siba","China_Jinan_LiuJiaZhuang_Shang","Kazakhstan_IA","China_Shandong_Guangrao_Fujia_North_Cemetery_Late_Dawenkou","China_Tibet_Longsangquduo","China_Tibet_Sangdalongguo_IA","Kazakhstan_EIA_Tasmola","Mongolia_EIA_SlabGrave-1","China_Hebei_Zhangjiakou_Hongshan","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HJGD","Russia_Altai_Afanasievo","Russia_Altai_ForestSteppe_Gorny10_Odintsovo","China_Guizhou_Huishui_XianrenqiaoCave_Yuan-Ming","Kazakhstan_Berel_Hunnic","Mongolia_Late_Xiongnu","Russia_KrasnoyarskKrai_MLBA","China_Shaanxi_Jingbian_preShimao_5000BP_Wuzhuangguoliang","China_Tibet_Gebusailu_IA","China_Xinjiang_Xiaohe_BA","Mongolia_Sukhbaatar_LateMedieval","China_Gansu_Heishuiguo_Eastern_Han","China_Roman","China_Tibet_Shigatse_MabuCo_N","Kazakhstan_Abai_Koken_MLBA","Mongolia_Central_LBA_DSKC","Mongolia_EIA_Sagly-4","Uzbekistan_Antiquity","China_IA","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HCT","China_Xinjiang_ChaganguoleChagangole_BA_Chemurcheck","China_Xinjiang_JierzankaleJirzankal_IA","Kazakhstan_IA_Sarmatian","Kazakhstan_MLBA_Alakul","Kyrgyzstan_TianShan_Saka","Mongolia_CenterWest_LBA-4","Russia_Chelyabinsk_Karayakupovo_Kushnarenkovo","Russia_Tagar","China_Baligang_N_Yangshao","China_MLBA","China_Qinghai_DulanWayanReservoirSite_Classical","China_Shaanxi_Shenmu_Shimao_4000BP_Xinhua","China_Tibet_Pulanduowa_IA","China_Tibet_Qulongsazha_IA","China_Xinjiang_ZhagunlukeZaghunluq_IA","Mongolia_Dornod_LateMedieval","RepublicofKorea_ThreeKingdoms_AKG","Russia_Khakassia_Afanasievo","Russia_Omsk_HanMan","China_Baligang_LN_Longshan","China_Gansu_Mogou_Qijia","China_Guizhou_Anshun_Songshan_MingDynasty_XJZ","China_NorthernChina_Xingfulindai","China_Shaanxi_Fugu_Shimao_4000BP_Zhaishan","China_Shaanxi_Jingbian_preShimao_5000BP","China_Shaanxi_Shenmu_Shimao_4000BP_Shengedaliang","China_Shandong_Fujia_N_LateDawenkou_N","China_Shandong_Linzi_WesternHan","China_Xinjiang_Hetian_Antiquity","China_Zibo_TongLin_Jin","Japan_Chiba_Kikumatenaga_Shell_Midden_Late_Jomon","Japan_Chiba_Saihiro_Shell_Midden_Late_Jomon","Kyrgyzstan_BozBarmak_IA_Saka","Mongolia_Omnogovi_LateMedieval","Russia_Altai_Eneolithic_Afanasievo","Russia_Altai_ForestSteppe_ChumyshPerekat_Odintsovo","Russia_Irkutsk_N_Angara","China_Gansu_Wuba_Banshan-Qijia_or_Xichengyi","China_Gansu_Zhanqi_Siwa","China_Guizhou_Dasongshan_MingDynasty","China_Shandong_Dinggong_LN","China_Weifang_XinZhi_Zhou","China_Xinjiang_Caishichang_IA","China_Xinjiang_Songshugou_EIA","China_Xinjiang_Wutulan_IA","Japan_Chiba_HG_Jomon","Kazakhstan_ElekeSazy_Saka_IA_nonElite","Kazakhstan_Kangju","Kazakhstan_LBA","Kazakhstan_Medieval_Nomad","Mongolia_Arkhangai_XiongnuPeriod_EarlyMedieval-3","Mongolia_EIA_Sagly_4","Mongolia_Khentii_LateMedieval","Mongolia_Khovsgol_XiongnuPeriod-1","Mongolia_Selenge_LateMedieval","Russia_Altai_ForestSteppe_SrostkiI_Srostki","Russia_AltaiKrai_Afanasievo","Russia_Aymyrlyg_IA_Saka_CGG_2","China_Baligang_BA_EasternZhou","China_Guizhou_Guiyang_Huaxi_GanzhangCave_MingDynasty","China_Henan_Jiaozuoniecunsite_LBA_IA","China_IA_Hellenistic_GaozhaiM4","China_NorthwestXinjiang_Shirenzigou_IA","China_Qinghai_Pukagongma","China_Shaanxi_Shenmu_Shimao_4000BP","China_Xinjiang_Abusanteer_IA","Kazakhstan_IA_Saka","Kazakhstan_Saka","Kyrgyzstan_IA_Saka","Kyrgyzstan_Osh_IA","Mongolia_Bulgan_EarlyMedieval_LateMedieval","Mongolia_Tov_LateMedieval","Russia_Afanasievo","Russia_Altai_ForestSteppe_ShchepchihaI_Srostki","Russia_EIA_IA_Sargatka","Russia_Irkutsk_Angara_BratskiiKamen_Serovo_LN","Russia_Irkutsk_N","Taiwan_IA","China_Guangxi_CenxunCave","China_Guangxi_HuatuyanCave_MingDynasty","China_Henan_Pingliangtaisite_LN","China_Henan_Wanggousite_MN","China_Henan_Xisima_LShang","China_Jining_YinJiaCheng_Longshan","China_Qinghai_Dacaozisite_IA","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao","China_Shandong_Chengziya_Longshan","China_Sichuan_Gaoshan_LN","China_Tibet_Latuotanggu","China_Tibet_Piyangjiweng","China_Xinjiang_Jirentaigoukou_EIA","China_Xinjiang_Songshugou_BA","China_Xinjiang_Wulanbuluke_IA","China_Xinjiang_Wuzan_IA","China_Xinjiang_Yaer_IronAge","China_Zibo_YiXi","Japan_KofunPeriod","Kazakhstan_Birlik_Korgantas_IA_nonElite","Kazakhstan_Birlik_Tasmola_EIA_nonElite","Kazakhstan_LIA","Kazakhstan_MBA","Kazakhstan_MLBA_Fedorovo","Kazakhstan_Sarmatian","Kyrgyzstan_Medieval_BlackDeath","Kyrgyzstan_Medieval_Nomad","Mongolia_Arkhangai_LateMedieval","Mongolia_Bulgan_XiongnuPeriod","Mongolia_DarkhanUul_LateMedieval","Mongolia_Khovd_LateMedieval","Mongolia_Khovsgol_LateMedieval","Mongolia_Khovsgol_XiongnuPeriod-2","Mongolia_Sukhbaatar_MLBA_XiongnuPeriod_LateMedieval","Russia_Altai_ForestSteppe_PopovskayaDacha_Srostki","Russia_Altai_ForestSteppe_UspenovkaII_Srostki","Russia_Altai_IA-3","Russia_Andronovo","Russia_Khakassia_Eneolithic_Afanasievo","Russia_KrasnoyarskKrai_MLBA_Andronovo","Russia_Kurgan_EIA_IA","China_Baligang_LN_Qujialing","China_Baligang_LN_Shijiahe","China_Gansu_Heishuiguo_Western_Han","China_Gansu_Mogou_Bronze_Age_MogouM403_4","China_Guangxi_BalongCave_NorthernAndSouthernDynasties","China_Guizhou_Songshan_Fenbading_Song_FBD","China_Henan_Haojiatai_LN","China_Henan_Wadiansite_LN","China_InnerMongolia_Erdaojingzi_LN","China_InnerMongolia_LongtouMountain_BA","China_InnerMongolia_Miaozigousite_MN","China_Qinghai_Lajiasite_LN","China_Shaanxi_Jingbian_preShimao_5000BP_Miaoliang","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_DM","China_Shaanxi_Shenmu_Shimao_4000BP_Shimao_HYW","China_Shandong_Chengziya_Yueshi","China_Shandong_GangShang_Dawenkou","China_Tibet_Agangrong","China_Tibet_Jiesang","China_Tibet_Nudagang","China_Tibet_Ounie","China_Tibet_Redilong_IA","China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM19","China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM2","China_Tibet_Xiaoenda_IA","China_Tibet_Zhangcun","China_Xinjiang_Dongmaili_IA","China_Xinjiang_Haiziyan_IronAge","China_Xinjiang_Heigouliang_IronAge","China_Xinjiang_Junmachanyilian_IA","China_Xinjiang_Kuokesuxi_EIA","China_Xinjiang_Simutasi_IA","China_Xinjiang_Tuoganbai_BA_Chemurcheck","China_Xinjiang_Yaer_BronzeAge_2012HWYM272","China_Yunnan_Haimenkou_BA","Henan_Wangchenggang","Japan_Chiba_Kikumatenaga_Shell_Midden_Late-Final_Jomon","Japan_Honshu_MidLateJomon","Kazakhstan_Akbeit_Tasmola_EIA_Elite","Kazakhstan_EarlyMedieval_KudyrgeCulture","Kazakhstan_EIA","Kazakhstan_IA_Tasmola_Saka","Kazakhstan_Koktubek_Saka_IA_nonElite","Kazakhstan_KumsayKyrykOba_EBA_Yamnaya","Kazakhstan_MLBA_Alakul_Lisakovskiy","Kazakhstan_MLBA1-1","Kazakhstan_Pazyryk","Kazakhstan_Wusun","Mongolia_Arkhangai_EarlyMedieval","Mongolia_Arkhangai_XiongnuPeriod-2","Mongolia_Bulgan_EarlyMedieval","Mongolia_Central_LBA_FigureBurial","Mongolia_EBA_Ulgii_1","Mongolia_EBA_Ulgii-1","Mongolia_Khentii_EarlyMedieval_FirstTurkicKhaganatePeriod","Mongolia_Khentii_EarlyMedieval_ZubuPeriod","Mongolia_LBA_Ulaanzukh_2","Mongolia_LBA_Ulaanzuukh-2","Mongolia_MLBA","Mongolia_Mongol","Mongolia_Munkhkhairkhan_MBA-1","Mongolia_Omnogovi_XiongnuPeriod","Mongolia_Ovorkhangai_LateMedieval","Mongolia_Selenge_XiongnuPeriod_Medieval","Mongolia_Sukhbaatar_MLBA","Mongolia_Sukhbaatar_XiongnuPeriod","Mongolia_Sukhbaatar_XiongnuPeriod_LateMedieval","Mongolia_Uvs_EIA_XiongnuPeriod_LateMedieval","Mongolia_XiongnuPeriod","Russia_Altai_ForestSteppe_BelyiKamen_Srostki","Russia_Altai_ForestSteppe_BorovikovoIV_Srostki","Russia_Altai_ForestSteppe_Ekaterinovka3_Srostki","Russia_Altai_ForestSteppe_Inya1_Srostki","Russia_Altai_ForestSteppe_Prudskoi_Srostki","Russia_Altai_ForestSteppe_YarovskoeIII_Srostki","Russia_Altai_ForestSteppe_YarovskoeV_Srostki","Russia_Altai_Mountains_KatandaI3_Turkic","Russia_Aymyrlyg_IA_Hun_CGG_2","Russia_Irkutsk_Angara_Serovo_LN","Russia_Irkutsk_Angara_Shumilikha_LN","Russia_Irkutsk_BA","Russia_Irkutsk_BA_Irkutsk","Russia_Irkutsk_Glazkovo","Russia_KhantyMansiyskAutonomousOkrugUgra_HanMan","Russia_Omsk_EIA_Irtysh_Sargatka","Russia_Rostovka_EMBA_Irtysh_SeimaTurbino","Russia_Tuva_IA_AldyBel","Tajikistan_BA","Tajikistan_Khatlon_KushanPeriod"];
const T_COUNTRY: readonly string[] = ["Russia (Altai)","Russia (Amur)","China","Russia (Irkutsk)","Japan","Kazakhstan","Russia (Kemerovo)","Russia (Khakassia)","Russia (Khanty-Mansia)","Korea","Russia (Krasnoyarsk)","Kyrgyzstan","Russia (Magadan)","Mongolia","Russia (Novosibirsk)","Russia (Omsk)","Russia (Primorye)","Russia (Sakha)","Tibet","Turkmenistan","Russia (Tuva)","Russia (Tyumen)","Xinjiang","South Korea","Russia","Taiwan","Tajikistan","Uzbekistan"];
const T_MOD_PARENT: readonly ModernParentGroup[] = [];
const T_MOD_SUB: readonly ModernSubgroup[] = [];
const T_CIT: readonly string[] = ["mallick2024aadr","yang2020ea","wang2021eas","cooke2021","damgaard2018","allentoft2015","jeong2020","narasimhan2019","aadr_wang2025","aadr_yang2025","shi2026_mogou","aadr_wang2021","wan2025_guizhou","aadr_zhang2024","aadr_ning2020","aadr_fang2025","aadr_tang2025","wang2026_ordos","aadr_liu2025","aadr_zhang2025","aadr_lv2024","aadr_ning2019","aadr_zhu2022","aadr_wang2023_2","fu2025","wang2025_fujia","jgg2024_linzi","aadr_tao2023","aadr_bai2024","aadr_kumar2022","aadr_zhang2021","ning2026_tianshan","mccoll2018sea","aadr_robbeets2021","ghalichi2026_nomads","aadr_study2025_3","aadr_study2021_2","allentoft2024a","aadr_unterlander2017","aadr_lazaridis2025","akbari2026","aadr_rymbekova2025","aadr_spyrou2022","aadr_lee2024","aadr_jeong2018","aadr_mathieson2018","aadr_gelabert2022","aadr_jeong2019","mccoll2026","aadr_blocher2023","aadr_gyuris2025","aadr_sikora2019","aadr_yu2020","macleod2026","aadr_zeng2025","aadr_study2021_3","aadr_damgaard2018","aadr_flegontov2019","aadr_wohns2022","aadr_nedoluzhko2022","aadr_gerber2024_2","aadr_childebayeva2024","moon2026_korea","aadr_kumar2021"];
const T_ANC_PARENT: readonly string[] = ["Medieval Siberia","Siberian & Baikal BA","Siberian IA","Southern China & Taiwan LN","Sixteen Kingdoms & Northern Wei","Tang & Song China","Han & Warring States","Yellow River LN-BA","Medieval Tibetan Empire","Yayoi Japan","Medieval Mongol & Uygur Steppe","Rouran, Turkic & Kushan Steppe","Eastern Steppe BA","Xiongnu & Eastern Steppe IA","Tibetan Plateau IA","Jomon & Japanese Archipelago","Three Kingdoms Korea & Kofun Japan","Late Antique Siberia","Taiwan & Southern Coastal IA"];
const T_ANC_SUB: readonly string[] = ["Medieval Forest Siberia","Altai & Okunevo BA","Sargat & Tashtyk Siberia IA","Fujian & Southern Coastal LN","Northern Wei & Hexi Corridor","Tang Dynasty North China","Hexi Corridor & Gansu Han","Upper Yellow River (Qijia / Majiayao)","Jin-Southern Dynasties (South China)","Southern Tang & Song China","Central Plains Longshan & Erlitou","Central & Shandong Han Dynasty","Lower Xiajiadian & Northeast China","Medieval Tibet & Tubo","Baikal Glazkovo & Isakovo","Okhotsk & Northern Japan","Medieval Kipchak & Karluk","Late Antique Tian Shan & Kushan","Afanasievo & Chemurchek","Tarim & Tian Shan IA","Rouran & Gokturk Steppe","Mongol Empire Steppe","Mongolian Deer Stone & Ulaanzuukh","Chandman & Pazyryk Steppe IA","Xiongnu Confederation","Tibetan Highland IA","Medieval Uygur & Silk Road","Ryukyu & Jomon Horizon","Kofun Period Japan","Three Kingdoms Korea","Late Antique Siberia & Northeast Asia","Taiwan Hanben IA"];
const T_DATE: readonly string[] = ["~750 to 1450 CE","~3600 to 1200 BCE","~800 BCE to 300 CE","~300 to 750 CE","~900 BCE","~1000 BCE","~950 BCE","~550 BCE","~2000 BCE","~1900 BCE","~2050 BCE","~1850 BCE","~2700 BCE","~2550 BCE","~2150 BCE","~4000 BCE","~4100 BCE","~3900 BCE","~3500 BCE","~3950 BCE","~3850 BCE","~800 BCE","~1 CE","~50 CE","~100 BCE","~50 BCE","~1550 BCE","~1800 BCE","~1450 BCE","~1650 BCE","~1700 BCE","~1500 BCE","~1400 BCE","~1250 BCE","~2400 BCE","~2100 BCE","~2200 BCE","~2250 BCE","~1950 BCE","~1050 BCE","~400 CE","~450 CE","~550 CE","~600 CE","~1500 CE","~1550 CE","~500 CE","~650 CE","~1100 CE","~1400 CE","~1350 CE","~1200 CE","~1050 CE","~3150 BCE","~3200 BCE","~3100 BCE","~250 BCE","~1300 BCE","~150 BCE","~300 BCE","~2350 BCE","~2600 BCE","~3300 BCE","~1100 BCE","~1150 BCE","~350 BCE","~600 BCE","~700 BCE","~850 BCE","~750 CE","~700 CE","~2900 BCE","~1200 BCE","~1350 BCE","~1750 BCE","~3350 BCE","~3600 BCE","~3550 BCE","~3450 BCE","~100 CE","~200 CE","~800 CE","~2800 BCE","~2650 BCE","~3050 BCE","~2450 BCE","~250 CE","~2750 BCE","~200 BCE","~500 BCE","~850 CE","~1000 CE","~300 CE","~1150 CE","~1250 CE","~350 CE","~650 BCE","~150 CE","~1450 CE","~400 BCE","~450 BCE","~950 CE","~3000 BCE","~1600 BCE","~750 BCE","~2950 BCE","~900 CE","~1300 CE","~2850 BCE","~3250 BCE","~3400 BCE","~2500 BCE"];
const T_PRESET: readonly string[] = ["east_asia_medieval","east_asia_bronze","east_asia_migration","east_asia_iron_age"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"O2-M122":1},{"O1b-M268":1},{"C1-F3393":1},{"C2-M217":1},{"Other":1},{"D1a-M174":1},{"N1c-Tat":1},{"Q":1},{"E-Other":1},{"L-M20":1},{"R1a-Z93":1},{"R1b-Z2103":1},{"R1b-Other":1},{"J2a":1},{"R1a-Z280":1},{"R1b-U152":1},{"R1b-U106":1},{"T":1},{"E-V13":1},{"I2a2a-M223":1},{"E-M81":1},{"J1":1},{"G2a":1},{"R1a-Z284":1},{"R2-M479":1}];

const MOD_VECTORS_B64 = "";
const ANC_VECTORS_B64 = "rApM3E8JrQKT9tP+bwGNAXr9uf05/lD+rAAR/CsB3QFp/4v/X/9PAcn4AgId/+781vxACT3QIwsNAPP1/vsrAscCVP/x/xX9EP+P/2b/JQF6AIcBOv9vAB0BjfwFAJT/V//y/wcL39pVDh8QTPKNAOD5Uvj7/Yz47gG2/gUCqvdZAf8AvP4rADUB9wB1+10BjQJ1ALL+BwsX3VENaRGs8XAAtvqV+RX+HPneAv7+lAJu+K4A3QEB/hf/ZQAxAZn6swFQAoP/Pv7DCq/baQ0HEHLxkQA4+v34eP14+LEBv/4tAmP4ggEmAYH++v+ZAK8AWPqVAc4BNQDU/vYJPdXgDe4Nk/Gc///7n/tC/tb5jwAAAJQBkvoVAfQADf93/xwAGAEx+rMBqgB7ANX/oAoO2DcN5w0C8iQA4fpi+nr9SPnk/x//7gFC+WYB4wDf/gQAYgDXAAv7DwF4AZ3/F/7qA2S5qwwr9wz2bPmuAiwDwgHnA0D5gv+J/8kBggAqAFMAiQAaAqcDDf5n+437cwFd/eQAMr12+d32SBO3CK7+J/3e/D78ewUMADz/jwD1/0cCSQAzAHkAFv7rAIj+dgDH/sj6RQQvuqcC9fWWBjgBngG2/2f+XQKc9BD/UwKa/ij+gv4QAHIBff8p/z8BBgFKAZoATwFhA2S5PQLE9jYHfAKBAQkAPv5mACf0ev7uAXn+N/9h/1MAbf/m/r//BwJn/48BPwDJAKUD8rmmAXb2ogh3AwMBPADo/XL/7/My/gYB+/0QAKL+AwBvAGL/JP8zARUBSgHf/nYBYQPJuZ4AzvXDCcUDzwCW/8P9OQH99BH+ZQHk/xH/ggA8/zP/uf6B/tUBUwHIAh3/+/99Avq6pwNH+EQFiwAHAV0ClwDPAb7xVv7kA6D/0/74/ckAsQD4/VAAH/8fAwgCugB+BN4BhL3Y+Zb2oRR6Caf/9v08/Vb+gAMyAT4Aw//zAUsBbv9j/ygAkP60A4z/5gE3AUMAwgKEvfb5h/UxFnsKM/6k/2X9i/v4AkgA4gADAYwBQgC2AQ8AS/8J/kgA/wA9BH0BDwIMAke9BPl186EULAmP//b9Sfun/XwB3gC2/gMAvP+v/tYAQv/V/zoA6AAMAroDHQA+AGwBkLz2+df2iBT0CEn/QP7G/Nb9UgK7/xUANP9w/+X/FwDL//3/T/5AArwAvAKCAF0ABgOQvMH5AvaSEygLj/98/rD7hP/LAvYADACt/woBzwBE/1kBiAFH/38CXgBtATAAowBsAQ7AhfmV+B4REAhZ/vf/q/1D/qkAUQJHANT/jQCb/xAA+/+6/zP/xP8uAQAAQwEBAhUDIrvS/sj2ugzpBcT/CQAS/pX/QvnI/m0BV/+1/jIAEwBK/3j/Sf8FAuECBwLJ/9oCggNSuiQHhPiy/Qj9uwF7AYoAHgK49Ob+HQEE//n+ev9MAPP/3P9yAYz/twB5/5//eQHYAgm8UQFp9oAHPQOD/wMA1P7RAHX04v5tAbH/X/+d/4EAagCB//T+8AH+AJkB0/8HAY8D+rp5AVz2SAlnBNgAPv9y/ToAD/Ok/jsC9f0M/wUAWAGTAPb+1f0kAykBwADC/jAAHQMGukQBCPZFCB4DOwGKAC7+BgHv8lz+hQFu/7f/uP/4/4YAAP9P/mUBnwHyAcn+VACrAvK5zAFj9mIHjQO8AMYA2P2rAITz1/4XAV7+kv5z/+7/EgD2/wH/fwLCASMCoP81AP0CBroDALz2agtSAwkBwf9D/pYAAfVu/ncBbv5G/yIAEwCI/yn/n/5MAsIBLgM4AC4BwgJPufEAVvZdCi8E0wCGABn+0ACx8iP+6AE//tz9cf94AAgAzf7M/mgCnwGXAtIAwgGrAui51wEj9T8IfwNZAMn/Qv6VANvyUP6XAYr/kv4DAAMAAQCJ/7f+zQI9AKMBeP+4AOYBP7xHAvP2/wV8AooAeAAz/9oB/vGS/kcB/P30/nEAiQCD/7b+NAB9AjwC3QG+/wwCwgKhuSYBg/aKBrQCUgFcAKj+VADO8h3+gAF8/mH+nv9eAFb/aP01/7wB8gIIArj+8gJyAr+5vP/R9SIL5gPtABAAG/4JAMX2mv6dARH+Af+n/xYAQwCO//n9+gLmAAwC7/9jAJoCwrrjAHP2aAi5Au8AKgC3/s4Au/JF/vcBAv9t/vv/IgAoAPD+hf/PAZcC6AG7/8wC0wMGujcET/a+ApD/BQCkAX3/KwGz9eL/qQHX/5L+2/9uAMP/3f+I/2UBAAAlAI//a/8mBOS+TQTG98YChgChAVkBOf8OAXD1CP97Aer/gP+i/5cAsf8MAAH/iABMABEBb//F/8sDBLsKAnP2kwYXAsUAwADg/pMAqfQl/lwBUf/l/hMAt//q/5n/OP+iAQ0BoAH4/zkAOQUKxrMBHvnIA34CrABTANP+sv829tT+OgEQ/+j/iACq/0kAtf84/xYBQwCmASIAy/80A+q4xQOO9bYEZgImAKYA4v5XAYX1qv41Aj0A/P2qAMz/ogBf//f+BwKBAPsAkQD2/2ED0bp4/8nzrws7BtH/ZgDB/oX+Afa2/h0BL/9I/pb/YwBRAKD/Ef5zA7QC9wInAD4AfQKAuvEANvZ3CIcCHADEAU7+2wAq9f7+CwLq/zEAXwBdAV7/0v4z/00CnALUAIj/cwDHAZy7agHE9lIIkwMmAKH+kP7q/+zzef18AlD9r/89/n0AM/4UAFH/8gKyAFQBHf95/asC9rc9Anb20gWzAQkAlgGbAKgACvUr/YgBNP8+/Tj+NAFMAgX/tABQAF4A7QHt/5T+JwPxvk4B2vrwATgAKwHkAS8BsQHn86T+OAE0/4b+ef9oAGH/Jv8/Aff/EwQDAVIA+QQIBFe6nAFH9pIG+gLCAN7/8v59AXzzlP4lAib/Bf7S/80Aw/+2/9f++wChASQBCgAsAQYDtbkBA5/3eQRC/9YBBQIr/2QCPPHq/X0BP//3/eX/cwC5/zz/VQArAfACVQLnAD8EvAMGuogB9fW7Bi4C2v9R/2/+QQHj9Ob+UwHD/4n+Qf/BAFEAh//K/j4CSwHeAQr/cwAuBA7AFAt3+T37hPxXAQcDpv/+AV35tv67AKD/AADfANT/wf8SAG8CzP2e/kn9Uv9IAC4E+cTrAi34AwYpA5sAbwDQ/dMA6/eM/k0BNwAO/3j+T//s/9D/LP4oAngBbwEK/zMBNAOputYG/PgP/KX84gAHA+f/9wH+9uD++QFxAa//kv4KACkAw/7SAE7+kgIO/8H/lAC8A+q4xP8Z9UEL7QReABn/V/4PALP1CP41Aoz/wP6d/tv/AACg/kj+WgNBARoDMABlAI8DO7mJA7f27weoAlACtv+M/FH/ePVc/tYAgf85/WH/af+xAPD+gfwaA3//GQH/ANX/tgD2t+MB1vN0B8oC2v8s/+L+/wC89Gr/TQI0/4X9pAC8AEwABQDg/LgEWwJeAbwAB/99Avq6HwLO9QUHWgKUAeAB5P3iAFT0tv6OAXT+bf/kAIP/YwEFAN7+8wFpAdADGf99ADQDBrqXAU31HgeSAmr/gQCQ/nsB3/N6/iMB3P6U/mUABQDGAOf/4/7AAgUA6ALQ/yj/qwJTvJgCKfaMCWsCmQE3AGX/xAHs857+lwHi/hH/1/4vAAgAS/92/zICWQL0AQcAKQEdA7262wEI9v8G8AG3AOIALP0vAXH0uf6XAbP+mf8gAJX/TADr/qf+MAGbAZoCJf+SADQD6rhLAFf0dwhQBC0BWv8V/r0BUPNK/vMB8v73/fL+9v44AFX/k/73AuUBkAI//5T+2AKAugABf/deCHwDwQAjAR//zwG48yb+iAGg/T3/RP9R/1H/j/+G/pYAbAH3Ai4AAv/1AbW5xADz9OgJIwLk/xwAaf1Y/+bztv6DAUL+Kf2aAHP/5//r/kj+9QMgAqMCtwBA/6sCmLhqAbT1RQiIAyYAAACu/20AmPNw/5QB6v3x/m4B9v8CAd3/of+GBOz/tgD/AAUAjwNXumoCKfZoB5MEqQDCAMn+BwCL88f94gHZ/9r/lQC9/vb/N//u/acCGgG8Ab3/cwAiAtG60wCq9vII1QJCAPT+iP6L/270vP5kApr+Hf60AMsAm/9Q/2r/sQIRAtQBAAAy/+QCObrXAK71+whrAhUA9P8L/ucAsPPU/tMBjv///mEAeADn/4L/Sv7AAuYARALK/7z/1gHCuasBpfYaB/4CCgGHAJj+QQFJ9LT/LwF1//H+AADBAPv/vv7p/fwCFQGZAan/fQAGA/K58gEP9i0IrgKQAXb/rP62ADT0OP4dAkX/4P5+/1sAtP/Q/8X+kAIWAlkC6v/OADQD2bvMASX3IAh2AlIBFwDM/U0AV/MB/4gBNP7F/loAiAA1AHb/k/4CAlgBBgOkAGT/lAKQvC8DQvYfBVkAIQDrAED/WgF38hr+tQGM/uz9dv9MAL7/SP+w/6gBmwGBAUb/iwI/AaS8X/pp9kITlglq/zz+NP3o/RcBEgCk/yQABv8gAPoA8f9BAKT+yQG1ANoCzwCvAeoLZ/FtCO8IifcAAPn+HADv/FX75v+s/1kAYPtlA7MB2/9qAEH/rgHe+2gAO/9cABgAhA1P7vUIhQcm+c7/EwDE/2z8sPtN/5YAGgFu+1ICRQJmAPb/yQC9AQ/7+gA5AMH/CgCJCBnJcRCIA5rvbfvt/zL+SgAOAfz+BgCaAer3owBG/3MAQgJqAHwBGvwzATYAdP+D//AGn8irDAcDEO66+tX9V/4F/pv+UAQT/eIAfPsM/5UAFv7NAX3/MAJV+csAaAIU/nf+8AaPxtoQpQQH71X47f+WAbcC6/5WAoQAxAAk+3j/vwD7/+z/GgGeAi35egNPAVj+KP8MBiLF+A/4ASnumPlVAJ8BtwIl//AAzv64AEj6sQPw/z//hAB5AXsCGPoRAqgCCv/D/MIG0MQ0ECEDOvAd+NH/8AAIAFj/FwHW/48AQvr/AF8AT/+q/wECdgLE+BIDowEj/Sv+SwcVxnISZAT47c/3LwB2/3YCuP6GAe7/xACC+Y0AZQA1/9L/3QAhAij54gMoAiP+Wv5LB/3HvBAMBb/vd/l8/1H/aAHO/tECjv/W/wP7nv88/6j+bf+EAsYC3fhwA3cB0P7v/ksHc8X4D1cEs+8p+Qz/9/+vAjT/fwGO/xcBHPwAAKH/3P7d/0cB5AIx+uECIwBc/0X9AQglyBYQ/QOr70P5hwCEADwBO/9xAJIAmwCq+4f/0/4l/7/+FgHcAiP5gwH6AHL+Xv0dB8DHrQ/DAw/wufjO/vD+KwFK/z4BWP+eAO36AADt/xj/SQBTAWICVvrIAo0Bd/7L/vUGv8UeEIIDNu87+df+r/9XAdj/ZAHo/8EAdvrZ//j/Yv/7/6sBzgLh+bkBZgFG/vz+HQcRw3IUtwE97OP0XAFPApcCFQElCGwAof/P+Yn+ov6sAFEAJAI1AjH9PgJpAzb+jf8dB4vDNBDgAkTvrvii//AApABK/9oByv8XAVX7UQAc/6P+hv/OAEgDffniAygBkv4dAGEHe8aPEOcCDe/x+BD/9/9yAgsA4wBOAG4Aq/sDALb/9v+q/xIBKAM9+vQBowHu/bj/qwa0yHQPTgOk73/50f7r/wIB5P5UAsj+QQGp+q4A0//z/5L/nwGrAuv5iQKCAdH9vv5+Cq7eugtvA1H0YvsO/tv/xADMAGUBCAHKAK75yQC3/s39BQBvAQwDB/saAe0Bm/5IAAEIn8ieEK8DhPCC+Z398v1qAGn93gIkAIMBsPohAHkBL/9bAPv/sgKe+pEBgABn/Sv+GQcFywMPcAWW8DX7z/3O/agAFf7gAOH/uQAL+z4A6/8A/2oAKwHMATb7igDPACr/lP/wBhXLQw/OBaXxifz0/PL9xAAoAIIBvP79AOr7HgCR/0L/4v+oAAcBc/sVAUoBtv05/0UI8MgtEKsE9+8v+xf+Hv8OAd39uQD0/ykBJPumADoAi//9/7MAAwLf+pIAmQDw/l3/fgZ6y7AO/wS58Jv6lv4p/tsA7/4BAYoAAAF2+y8AEwAV/9UAFgHSAbL7XQHtAMT/Mf8jBpvKDg/yBFPwffqu/sT9RwEl/zEBSwDEALv6HP9BARj/Zf+1ARoCLvoVAWoArP5P/zQHf8mWD14El/B8+bf+1P7+AOD+1wEGAM0BSvrm/gsA+P91/3cBJgJ5+tcC0gBV/k//RQSMviQO//zX8bP49wFBAroBEQIl/KD/bgDX/qH/Sf+FAPv/lwHpAqz7k/8L/WH/o//YAlbEbAZ///H5pfz7/XP+tADwAaP7BP+t/24A7vu3/n7+agKTAswBfQcP+HEAwAE4+nIEd771CZ78U/UT+hMATAGhAe8Cb/tyAPT/l/9f/dP99QCvAf0DEQPXA9n3zv3sAGj8Iwo/55gDJwBA99P+BwFYAqv9S/4o/UIAAABV/zAB2//7/toAsAE8AJX9cf97/0n/7wChDBrq1gZKBB34N/6WABIA3vwn/c/+gv8G/63/YQEpAfL82gCC/8f7C/xh/sX/Yf41ADQLGuqZBDYBe/txApICJwE4/av8jfw2AFT/MvwJAuD/UwAFAMkA+/97/rIAuwCHAIH+Bwtw4yAES/92+SH/wwExAQ3++f8w//wABv9r/xYA2/9+/rn/2P9v/6v8jwAs/g4AUf5+CpnjyQrLBGX33v44AG8A/f3l/B/+PABlABn9RgG/AAv/pf8UAJYAM/w9AeL/7f/7/xgMW/L6A1kCAvxkAMEANQFN/Yn+8fyL/4b/U/4eAOcA+/86AIUAEgAz/+0AIP/o/3MApgsv5YQIFAOe+Kb+WQCiAJL99v6k/RIAzf8R/VkB7QEAAVQAKACJAQz9wwB4/kEAUf+bCU/p1AGZ/yL6QwCEAHoBUf2F/pP8fP8AANT/LwLs/rj8dQCXACn/TP/i/w8AGABWAFYFBcQVDmv8s/Ta+KwDkgNKAMMC8fs2AAYACAGXASAAnf7d//wBEARC/Ef9Q/o1AAoAoQzy6fQHpwWT9rz9lAFqAvr+8v4z/tL96AAA/DUBbgEV/7n/2AB4AK/8NgA1/ewBJgDqC7Xk2Q12EVrzhgEU+4P5U/we9zwC2v6OAlP4GQLoAS//VP+NADsBSvopARQCEgJD/ikNkOdBC2wSWvNmA8n6l/re/Hb2nQJA/9UC1/imAwUADPwPAB4AZf/V+ksBywI5Abr+jwvW3owKXwKT9v/9gQH1AoX/WP+k/QYAfQBC/jEAtABuAHUA3QB8AfD8yv/d/iP+SAB4BynL5wsT/an1E/q1A+wC1QCRAYL7+v+t/pL/UQB5AR8Bkf9gAUkC9P3H/eH8ggDS/m4RjgXzBEELDPuIBC8AtP4i/Ij6kv/K/9wARf0eAzUAmP++/9j/3AAf/3wAIwB+/6X/ExHGB6gEMgrd+/cDLwC//7X82fmIAEIAuADf+1oDoANDAsP/8f87AUf/mP88ASsBEwCVDo4F8wQgCLj7ygJ1/sQBbPz2+tz+oP/WAfj85wMhAxD/3f8e/5sAgP4AAMUAnwHL/y8QrgkBA74Jp/l8A14AQQBs/JD6u/5w/63/gf3HAugBt/9vADH+Yv1U/bgB7P6MANX/GBD3CK4BYgbX+64CpACD/8z7hPu8/2f/tv9F/L8CSwO3AEr/0P97/yf/if+bAPn/Ef9oDhH4MAaHCKf5RAE4AEEAQP1j+8b/uP+bAK770gIrAzQAd//xAF4BJv7GAMD/xgA5AAIQFvF8B0QM4PdZAKAAUf/3/Az70//U/soBhPprAgsA2Pxt/3QALv++/GMAmQEU/wT+lQ7H/REEFglC+BcCqQDi/oT8GvtHAPj+mwDP+y8CWQEw/VT/h//J/yv+If+x/4cAAQIHC6XiAgUCAeL4Wf+8APwBV/41/rr8pv8kAAP/JQGB/wv+i/8KADIA5f0jALYAef+n/hUNKeskCRUHGPhhAEsAeAD5/Ub8jP7N/xEALfz9Aa8A5/7O/1QA8AAD/HAArf8cAGz/Gg2n7jEJBgjU+YoBAAD6/0b+fP3r/qwAWwAJ/OYC+wCn/0v/vf8pAZX9MP/U/4z/5v86Dgj8qgnkCWr5LQB6ADX/af32+kEAEgDo/4H77wALAH7+bwAeAAL+Af+GAGwAzwAM/7gQaQgDBjIKQPy5BK//i/8S/Fn7B/9a/4H/xvzmAjsC7f9fAcL/of9C/3UALP/PAIf/yRGuCfQGHQyZ/b8DlgD3/8L64vib/uj/gwB2+7EDQQPLAG8Aq/+5AAb/6ACs/94Ajf+6ESQH7wUuClj8NgSWABwAoPwO+2EAlACD/zv89AKAAj8AGABKAYoAUgDn/y4A3wCT/0wPkgjkBfYLb/suA7wATv5W++L47gHSADYAdPwwAbsDK/6E/n4B3v70/bD+Iv6yAf3+uBAWBxsFnAsG/P4CdADP/0j83vmvADL/0ADy/LQDwQKn/6L+Gv+z/8L+xADcABsB1f/lEJULMAZZCmr+XAS8AAwBdPyP+6j+xgCDAIf9SAVeAZr6BQIaAUf/Ov4pAWgArv8TAHkPGAjUAYUHtvoYA2UByf8n+gT7ZP/0/5X/2v10BBsAcPszADf/Uf8a/+L/qABr/5n+/AyI63wI6gZs+k8BXAFTAKv95vvl/XIAiQCw/HsC+QDH/y0CugBOAvr80/9n/y8D1f9AEfsGxgQ4Cj37CATD/30AcPzh+bj+ZgCn/wP9qAN7ARX/HgDQ/5n/wP0GAVEAxwHt/9QPdQcwBgEL4v1FBHz/6QHD/XL7NACiALn/+/vXAxkB9v5HAIgBq/8x/dsBOwBRAhgAlQ4F+QULZgoF+HsAlP1F/pX8rvmMAVL/pgBN+tgBFgNJAEr/d/ykAXT8KgKKAMz94f7wDqf5TgVcBoD49wKR/hIA+fs4+r//jv+DAGv76QHg/+f9Wf/X/mkAdPyO/14AAf+S/7INIvDHB64IvfhDABEBkf93/k37LP5k/+IA0fwjBN8Aaf6b//v+W/+L/bcAigCyAE//Vw2U6hQK0AYA+8kAVQBcAG/+A/1w/YL/DABQ/WsCfwDb/3z/Mv9BAL780ADE/tD/6v7fDXv2mgjsB0f6yQETAN4AD/0v/OL+tAASACT93wDkAKP9TAD7/mkAbf0GAfv++wDV/1cNzexACEQH5/oXAWcAywBv/pX86Pzc/1kAU/yxAhkBaABP/zMCdwGL/doAQABSAAoADQ5P7qIJYQhL+doB9/9//4L9L/zy/UP/Kv8n/GwB8AEaAMb/AAAYAYv9yAAx/28A7wChDDrufQmsB5P76v9E/0oA6v6q/dH9ZgApASH8ewJEAUT/kwBG/7kArf6PALEA+wDH/4IMfOxKCXEGZflzAIsADgCf/sH83/0g//gAtPzjAfAAWwCl/yX/DAHE/J8ARv+DAO3/LxAYCIkDFgkP/MoCZwDLAMD7kfmiAKb/EgBb/YYC/AKcAMsACv/d/+r9ngCi/qD+9P7DDo/xjAmXCYX64AIaAQf/Wf32+qz/DAD6/3H97AMbAAH+5/83AGkA6v28ACcAMAAiAC8MqOpmCXIH0vmy/yoATgDH/Qr9D/55/8QAC/1DAcoASf8F/8j+ggAS/CQBAv90AOj/Vw1v7TEJkgfY+VoBAv8eAYj+J/3R/fT/DAGP/GAC2AFZAE//gwCfAW39zAGU/3QAKP8pDdXoyQprB6r6IgEmABD/Z/5//HT+dv+hAL79GQJm/9L9w/9B/3MAzfw2AHb/lv9p/r0LuecECRkFePqm/s8AFQGx/jz+DP4i/+L/oPzuATQBfv/s/2oA6wBJ/nr/FABc/2AAHg/fBREFGAqR+qgBtf/XAe/8I/keARD/VP/J+6UEIAAB/qcA9v5g/yn/fv7i/icAWwDfDd7vlgmJB2j6WgGo/6H/Yf2y/Gv+ZP/wAB38aQIbAlAAPQCd/yQB4fyTAOL/dQDt/4QNEu7WBhsG3ftkAAz/iP+Q/gP98v3GAB7/GfvTAWYDYwCl/6D/GAHZ+4EASv+VAKEBVw9NAoUCNwjT+EUDLwAw/5X7/fqG/53//gBc/VsCKAJt/+r/RAD///79iADiAC4AY//UDz37AwZuCFP6DAKi/7T+Bf4Y/Xr+UAEqAK77pwFHAub/uf+r/yIBZf+E/1P/SADx/SMK3uRsBjYBtvos/+b+XAAw/Wr8P/wQ/18AlfzDAcgBAAAzAJIBMgDk/m4BHf7Q/0gALgj4zm4KC/8K+rv8wwG5APUAYP/T+mYAygAO/2cAlQAKAMsA0/9BAOv85/+T/rIAVP/kCLfQyQqJ/g73u/xCADcAwgEP/y77zv7K/9n/YQEs/6P+i/8UABIC3vs2AH/+wQDhAN4FPsabCez8Cvof+3YCZAODAMwAz/n0/x4Aa//l/68Awv5P/6X/RgDl/bIAbP50/44BLwz+6JsJVQby9//+cQCKAJL9jvwc/k//UwDX/C8ClQBH/oYAZwCPAN/8igCE/r3/FgA6Bg3K2Azs/Dj0uvrKAmQDgwCoAGn9ogCyAGv/v/8AALwAWwBvASADjfzw/lz8Yf/L/3gHd8jYDB38p/TE+K4CHwUWARsCFf1OABIAMgL7/63+nf7s/9gAkAFh+0f9ZfpJ/9f+HQcdzI0Lh/1W9q/6ugEjA7QAVwG6/Pr/lQBjABsAq/9P/rn/bwDuAtb9cgD1/Lj/l/8uCCnLYA0V/vH0B/llAdAC1QAbAl/8DABO//gAzQHc/iH9hv8QAT4DJfs0/uv8DgCi/joOJ+n1CE0QlvKcADH7tvtC+QH32AKY/kcBWPr5AboAAP+2AM4A+AKA+iv/UAIqAgoAHg8/5wUMVBN68dQAOvuJ+OP6SfeXAmr/rAKN+ekBjAJf/kkBff/t/l76ZQKzA4cAB/9zDBPkfg0REjrwcQLC+R35nfw5+TEB+/xTAur3OQMSAkX+Sv+W/1kBQPqpAfwCOgAa/RgMddz3DfgRn/FaAZP55vhO/qD4YAOU/+cCnfeyAWMBiP6B/wAB3f82+mkBtwJ0/7P/mxEI/NgK/gnv/U8BPf5KAJL99fvdAKr+s/5I+hUBM/5IAhz/2ADe/u/9sP5GAgkBiP+FEfj+ZwswDBD/MwL5APn+Tf2I+8j+FQBR/03+lQQfBGMAUQEH/1kBJf35//39AQK0AKEMfOJiEnwO3fHd/UT/QQCDAHr6GAjU/moCmvZY/xz/wf+dAAD/VQBkAOoBngBNAQ4A1At53y4SUAmf8X36rgATAhkAY/voCG3/ggLU8938Tfzn/CkADwDL/TP/RQQkA2P/5f4GAz+8agFp9sUFZgJ8//AAiP7hAST1mP7hAlX/4f0h/woA0v83AOP+tgIb/kAB3v9a/GIL5uW6DIsPVPNaAb77C/un/b73KwH4/q8A0fk9AscAhv1b/y0ALwGf+wUCtADvADL/Iwr32FIP7g148Lz+M/qV+dz9I/mpABz/rALM+DsB3wCd/qD/tQEdAcv6igBUAeMAyf4uCCTSFQ7nCgzx8/wS/Ev5Av+d+5MBXv/zARb6EABJAcL+Wf+//wMCUvsbAg8Bs/4a/zQHq8cmEcUEgu9m+Wf+Av8OAXv9YwKF/2UBPfo3/wAAgP/SADUBVwEC++IB/gAg/vn+twii1VMROghJ8dz6yv6R/3f+CP8OAiICyv86+XwBEf9P/1kBQf8gA6f7vAReASP+EwDkCADVBxA6CP/w5/oe/0EAzQDs/YcDbAB9AH/6UQFfAK3/0v/OABwCEfshA6gBdf13/kAJDNTKDgMM6fEg/RT7t/iY/j78AgS2/uIBSvk8AEkBWv7D/1sC5QGi+wsBYwKv/mAAAQjIyMsQ9wbp8a75qfzf/YX/S/7QAKb/KQHX+t//VQDH/+z/ygHgAaf7UAE3ASz/bgAjCsrfyAl+BBv3K/5lAQIBPv7H/mn9bACmAMH82QD0AFgBsv5lAEUBkvxvAs//fv70/sgJzeyIAfUAE/lv/54BJwGd/Bj9Jv5k/74AGf1wAt0BzP8ZABT/8f8k/6H+uwAnAB0A6gf+y9QLovzF9a/69wK5AyEAxQBF/O7/Q/+4AMwA1P46/83/LAFgAnf8h/6m/AsAOf9MD0n/PgPVCKf5lwGWANv/Pful+yD/PADC/wj81wKUAssB9gBd/4P/xf3/AFQAPwCU/8MO3/q8BJQIm/njAeUA9gBL/QL7Wf86/9z/Jv02A4EBgf9xAM//EgA9/rwAZv+2ALj/eQs/588IcQQB+RD/FQGWAW3/+v7B/Ij/fQDc/CIBcgAA/3L/oP+UAJL8EwGH/+UAkABdEHEE4wKXCQr6vwKpAFwAJ/ob+rX+BgApAYH7HgM9AhAADwC6/3gAb/96/xQA0P/e/2IPGf5rA9MHdvk/AjQAJQDv+jD77/7c/9r+tvvdAsQC2f9eAO7/ef9y/bv/1P9NABP/sg12+AIFfwfi+IYB4gBTAE/8Sfzb/bL/IQDi/NYBnwKVAMgAoQBi/8X9bwDtAHMBkv8rDl35kgXQB+H5lAI6AAkAofxu+53+OwBEAL78KQJmAXQAWP9rAKYALv1JAFkACADG/9IOqvsRBIwI0PlhAcT/9/9W/Pv6Cf+m/84AD/5KBD4BPv4UAKT/CABK/uH/FQD1/yYAbQ2P9mQEkgfu+M8B8AD3/+/8L/wp/oX/KgAA/PEBjv/Z/9L/m/+r/6n9twBd/5gAJAA1DTLyPwZ2Bq352gAoAbQAHv3O/NL+AABDAAz9FAI1AQ0AV/97/20Ahf1UALX/kQA9AEINGPOkBqkGm/mwAHcAvACF/ZT8df6O/2QAjfxuAm8BCf9tAN3/bACQ/R4A9v+DAAIAmw0q8TgH8wdL+fsApABvANT93/u4/g4B5f+H/JIB9QFJAGUATgBtAbv9wf6C/1QA9wCyDTrzDga9BuL5OAFzAGMAB/1O/Mr+z/9BAGn8dQFTAa//YgBdAEwA5/32/5f/jQAXAEsHvMkeEEQE0fFQ+tn5Z/kxAA//YANY/1AAOv1o/D3+PP8hAp4FoQKNBMX3jQGdA58Dmw0YA4b9OwPo+OsB3QCiAC78IfwD/+v/BgA9/hwCugDk/kL/YgGt/7n+cf8FAAcAgf/NBD+82Au2++7z5viBARoDnAO8At/49P81AaL/xP+R/7wAgf/J/38D2vqeANf8agB/AdEGHMv2C74C+/N0+0UAHwCm/2f/3/xW//4ArP3iADUAIQBV/9n/kwKV++UA3f4+/7wAcwxT7CEG6gYp+JwA5P9mAOn7Ef1s/DT/VP/R/JEC5wKnAGUA8f/Y/8f9KADs/+3/fQCVDvHzuQgWCYX64AHI/xwAsf4n/Ur/nABlAGv9qwMs/4798f+XAGQA9P1oAFP/DgHQ/0wP5fQyCv4JMftaAe/+Wv+S/bP7Z/6y/7n/6vtwAioASv6q//D+VAEN/oEA2f8dAE//hwtz5+IGEAa+92gA4QCsAEr9pfxg/V7/5//C/ZACiQAs/lIAJwAcAIz9JgDx/4kASACnD2L4xgReB475AQIo/zz+6fv9+lH/Cv8kADL8PwNr/778BQBlAJL/ufzGAPb/HAEWAcMOsgwp9kEAkfXrAWUB5P+v+Df7Hf++/00AFv5wApIC1/6dADgBHfzT/2X+AAAZ/+j/Rg+MBLQBTAdZ+sUCbwAgADj8yvtu/yoAAQDh/AUD+AGN/xEAWgDX/8b+OgD5/10Ayv9hA5y7egP19WUGDAJlARIAd/7tAAb00f50AcH+Kv8yAAUAsf8+//z+NAI1AXkBggCe/5EEeb89Ag358wK6AE8BIQHt/+4A9PTK/poBV/9j/sL/7/90/0j/jf8JASwCOAFAAJkDjwOAuhADjvVgBBcBBwHnAEb+igC89Jr//wE0/yH/egCSAG8A9v/t/kQBFACF/9n/yf5+CsHjyQr3Blv4WP6Z/5H/6v6y/WP9lP8eAAj9sgEkAZwAmP77/2gBLP3i/07+wQDy/ykNoPNtCB4H1v0uAnz/UwAF/n/8x/wi/wz/UP0CBDj+mfvI/0v/v/9s/lUB4v6CAJf/eAdSyxwNfgQn8mf7Gv9D/6b/l/7v/XD/pAB2/CgBCwAQ/+z+hf91AW36kgAbAIAApf9mB4PLDw2VA8TzBPxr/77/IgAY/0H9FP8TAUv8sgCbAFD/8v9dAFMCMvvDACf/4v9y/6YHNcqsDS4Dn/EU/Nr/1ACF/+r/h/6I/7gAqPs7AQQB5v+W/4z/SgFU+j4Ce/8x/3//cwj0y+gMpgIR8y/7/f7b/7L/2f5J/Vj/uAAk/KgAdQAl/x7/4v/qAZL6oQBH/wr/sf5oDmfxmwphCCX7IgFE/6kBwf5x/FH/WP8wAAv8NQJuAUMBZQAK/2MBkP3HATwB2f/t/4QNKuxACbsIFvqnADH/V/4N/p38lP7o/2UASPy9AZgBNAA6/yQBmQJP/dAAhf9pASsAEglc3k0DAftC+N38UgE6AWX/igAN+34A3P8OAWwBwv4V/5gAnAFeAYv93P7m/A4AAv9/B3XKSQ3sAp/zaft6/+//5v83/9T8Pv+hAJv8lQBHAET/m/9LAIAC6foNATH+Yv9RAHgHYs2kDEwCfPQq+3MBPAL0/+D+ff1P/z4AKf61AQgAXv9r/1sAQgKn+/n///02/5cAKAVTvDMO6fvc8yj4ugE/A9oBFwMq+kD/dP+4/6H/i//J/93+uv+cAvb6/wBc/Lj+7QBXDfrqIgkRB7X3rQA4AA4A6P0v/GD+Iv/i/5X8RQJtAgb/4v8tAGcASP3fAN3+twFUAHUNf+9eCKUGlP2DAlUAnQDc/jH9Ov3S/qYAkfy4AQQBNv+P/9T/sgBH/jYAKv9LAVf/EgkI0Z0NkAZJ8Zr8gf2G/jb+lP3dAAT/XwF0/MMB7QEG/8v+4gD0AYf5lgGAAGAAm/+3CCTSnQ3yBOLz/vsC//v9KQDW/fL9tv4jAsH8NQGr/0//fP8pASIB8vuGACf/Ov/y//sEAcGqCj7/DPZg+Jn/XAAhAMQB7fr+/nf/If5o/4b/FQC7AJH/KgMW+8EAov2v/tEBiQgEztkNKwep8Cr8uf3+/kEA1v36/6b/rAD7+d8AAAAg//7+TAH0AXv6bQAA/wX/9v/qCzruBAriCID4WQATAEEA1/8J/pT+igCV/vX7dwEYAhoAWf8e/3cBE/0pAQoAIgC//sIGr8p/DtsFKfOk+rf++/3P/8D9m/7m/qwA8PsFARkBiP9e/7n+nwFK+ooAYv+M/3X/NAu63dYGXgdp9GQADv60/gf90fpF/Mj+NQGP/HcBIAAq/z//ugAeANn7nwHT/rIA8v9XDWTkUg9SEv/wZQHA+kn8zvzj9nEEIP4jAiz4RgFzAWD8r/14/kz/EPzoAHgEb/+eAI8L/96dDagQbvF7AWn7S/k2/ov3kwEW/yMD3/eWAtMBAf7+/uL/GQDr+XIAygDKALX+UQqZ444OXxKJ8lsDIPrj9+/8JfcFA5r/mgJp+KcCy/+4/Oz/ugCN/+n6QwI3A5oAp/7ODCviFQ0/FdrwOQLC+VL4GP139RYEyP6yAgD2rQH4AYP+pf9GALQAT/pgAmQDIQGU/kwPBu+OD7EUlvKIAzj8Lvy//0D5mAQH/asFSvnSAggC0AEw/2n/Af9GAKYC6AKg/+j/aA5s6voTyxQ4+dQA9PwH/67/B/gsA0r+nwQI+XIA6//i/YkARv/hAGQALwKF/+X8y/15C4HgcA8zDXrx+v6U/TX9Jv7s+fkDWP9cAoT49ACsALX+Gf8jAI8AhfxOAZwCaP+K/vwMQvR8B7sIx/cMAYEBdv+g/u776f7g/mUA1PtFAm8ASv4S/8QAggDv/QEBcgHe/zUARw7Z6yMOSxhp8msEEPmj+Pb7f/RlA6P+6gJf9s0CCAIO/s3/QABXADP67wFsA9UAkP4zDaDlKA5WFT/y6wKz+Tv45Pvd9cwC3v7AAnP29QH6AGP+x//yAJoAefoIAnsD1AB2/vAKqtviEO8InfDi+/L/EAFg/1/7Owa4/+4Blfht/4X+bP2EAMkArQD9/GQDUgMK/+r+pw+S/l4JFgmn+eAB1gGKAIL9iPsvAs4BNQHD/ZECgv6K+vH/5//U/kn+3wDd/sYATQCVDn/0OQo2CVX4TwH7/1wAxvwm+sMAef/iAPL5eQEZAe0Acv/2/gIBBf7oAK0BmgAFAO4N3/CSCwkL6Pe2AOH/ewBn/Xz6RgI6/2kBQ/mYAFP/Fv5CAKv/mv+j/swAzwDF/0D/Vw0e7QYNQhn18dcFkPja9zH7ivR0BBb/iAMv9wwCtwLI/fgAeQCyAPL5FgINAgUAdf+DBSrGNwZ3+e8CXwAhAukB2/9sASL4yP7uAFX/j/7M/mT/3f8IAFgAPACC/zQAGwAm/2EDwbjYCtX45/p4+4sB/AFgAdoBbffs/jAA+ACD/3v/FQAcAVEC5QHn/wH9tf2CAGT+5ARLwM0Tsv9D7ML0wQLOBV0CKwFcB0EBTQCd+7z8SP7U/7kBxQLSAOQBjP27/1wAegBKA+m9EAHc+BAEdQBsAOIAKQDhAdLyHP93AfX+Gv5U/z4B9v6M/q0ASwAqBOMA2f9YBfUBsMDiAMv5gAIBAXEAJQC8ACsBjfIC/oMBRf9O/ob/iACg/2T/TwHn/6IDWP8JAdYFhAJ7wqn+3/wmAkcBAAEFAfEBswLw88f+1QFr/9L+7v7K/1P/ev5dAZoAZAQDAYAALgUMAg7ANQBS+soCDAE7AaIAlwDVAsLzIP70AQP//v7I/87/ev+H/vgAnQAIBU0BPAC6BeoDi8MO/d379gC0Aj0C8AA0AlUDNPQMAI8Adv3L/U3+DwL2/QX/hgF4APYDcf7a/pMFUAKVwCP/FvuxAs0BRP/dARYBeAI49Pr+KQHD/5/+M//t/3z/bP3aACYAwQRRAbD/pwXoAq+/RgB7+i4Csv/MAPIBfgGsARTztv79ATb/Jf/x/ff/RQBp/wcBe/+vBAwBfQA8BRACCcW6/fP9fgDtAWkAQgADAdMCmfSd/iQC3P5W/qz/EQBz/+r+HgKAAAgD/gDU/xEFBgMRwy3/PP7RAOn+9ACk/7oBlwIA9Bz/FwLl/cb9cf9EAFsAI/9PAUf/mQQtAn0ASQa6AkXB8/4s/AMCkQAsAQwBXAFqAr3zgP6UAfL+s/6J/9wAJP/j/iQBcwD3A4gAkv9FBeoCtMM+/9v8aQGvAJsA4wAzAUwCQPQZ/nkBVP96/oz/zgCB/wf/jAG+/+4DBQHN/zkFqwJjw0v+RPxlAesB2AA6Ad0AVgJX8wL+rAEGAIn/OP4h/aD/pf3rAOz/5wMZAR0AkQR9AiLFs/zs/BECOgM2AY0B0ALYA0v1/v7oAST/8f5G/3j/zf+0/ggCDwCsA4oAowHdBGcCT75yATv7qANJACgBXAAzAVEDm/OF/50CSP/g/q3+FwGO//v+KwJcArEDwwA6/2EFxwE2wGoBG/u0A4YAQAGEAXsAVwGE8+z+6AGr/m3/XP/W/23/Bf+qAKb/qwKFAIz/hwRQAry/iAEl+jkDswGpAB4BNwFBAbvy7P6yAQP/xP8s/9sA4v9f/+ABv/+YA60AggDzBccBa7/jAcj4mQLq/zYBVgGLAF0CSvMa/nACov+T/4UAggCY/nj+9QBzABQEgAC4/xwHFwRDvz0CV/lbAr4AngGvABAApwFt8jL+RwIy/qr+wP8kAcP/Vf9eAR//jwTyACf/4gQhAzbAmgD3+cwCVQDlANQAqgBjAsXyy/7mAbb+Xf6t/4EAvf9Y/nMAYAAvBFcBW//tBdgCQ78fAR38JwHJAKUCAgE0AgQErvL2/e0CsP5bAaP90QAm/xT/tABH/zADJwD5+60EUAJTwdQBsfmlAgsASQE6AfUABgLx8fD9HQLR/gH/AAAKABL/kf4tAFAAlATtAA4AzQVsARHDTAI1+xEC9P6gAAIB3QB0AVfzVv7/AfX9Svyy/goBvv/N/jsBCQEiBMoAzwDiBKsCT76XAL757AEWAJ4BywD4/4oBh/KM/jsBL//8/Z8AFQCl/zL/SwBg/38DlAAU/1oFLxCZDiz9nQaF+g0EjQB2/xH5n/lG/u7/GAAZ/cYDtwLi/d3/PAA5/jIAKABKAGkBTQDUD0b35gljCcz5IwPR/1H/3P3u+k4AcP8pAZ39ogHn/kr95ABvAIT+bf0zAQAAGAB1/1YOIvL7CHAI2PkoAPX/DwBS/Q/8XP7F/w4ATfxOAj0BXP8GACAAeABb/KkAfP/S/7T/OgoG5YwJdgYp+BYAhv/nAKD+CP/P/rn+1v+i/SQCjQCFACgBIwB2AIT7VQG7/1L/Av+EDUvm6A7CC0zyFv/5/nb/iv33+akFcgBMAxz2XACm/zkAlv8Z/9cAJPwbAmgCzP5s//wMW+i7DeQJ4vP+/BwABQKu/9j7CgbI/pQCtvQe/YH/1gBWAMn/W/+c/0YBdwFNAIP9DQ4O6xUOuwjR9rH+xQAqAiv/VfvIAwr/8wMG+JD9BQBp/goARv+Z/f79FwMKAbj/Rf80C6nlyAhVA+z3FgDdAkoAoP7l/RcBdv+P/539eP8B/8L+LgCr/6v/qf0pASz/Sf9W/igFi8NCDdD7R/WN+XgBwANuAtoBaPvc/2v/qP/q/xsAXv9vAPYAQwPg/bf8Ifze/9r/bAM5uq4B+/WDB1sDtQDSADT+bwAD9Jj+CAL4/pL+lv+i//H/rP8w/gACEQHnAcP/jwDvAvq6iABc9p4JfQQmALQApP5NAKP20f7HAZX/af6z/2MApf+e//f+cQFYAZ4BoP92At4Fk8k9ArH5zAOdAVIB3gCj/W7/Rvfg/pQCh/1N/yAASQCnAFAAW/+MAK4BaAFNAEgAsQ6//UoDfQkn+cYCAgCe/6b7ffo8/77//P9+/PsCuAE//8P/of/h/9/9bgCwAAkBrv+sDqv8RgUlClf5LgON/kP/ofxf+2T/RQASALb7agNKAgP/5/9qALz/S/7K/+z/fQCZAHkPx/1DBOYGAPtaAqL/2gC4+4f8Ev9SAP7/h/3fAs8AAP8+/7b+3f+0/CcBXAEVAGUA5Qz97RkFtQgR+E8CZwBH/yb8w/of/bL/hgDX/FcDlQBS/jUAeQDf/zn9/v8WAHYAZwDODP7o1wndBnb5FgBVAGP/b/7Q/KT9/v65/7v8CQJ6ACX/GQAU/ycBx/2J/3b+LP/q/uEOff2YAy8IYfmWAo8ARP/I+0f7IP90/6QAs/ybAkECOQAfAIn/0v/A/bn/WgCgADEAOg6P8SIJYQgs+ZEAAABj//f8PvwtABD/HgDt/AgDegBU/n/+5//6ABX8rgF3AQ4AOQA6DsX7vARYCB76RAIfAMz+fPyu+6H/yP/2/0j8ogF1AiEAIgC3AD4AdP2iAIv/hQA+AG0NCu0iCAoHB/mSARr/igDV/g78xP0c/+4AP/0uAyMDov+xAPP/gABU/UgA4P+8AKP/6gvp7RQK6ga2+mQA9//u/1/+0Pw5/rL/yv+a/OICywO3AIkAZQEdAbz+mP9eAKT/eADwDsD5BgZuCP35sQFcAL7/Wvyg+63+mf8lAND7dgK/AiMA8f+O//3/xf0+AMX/DgGB/zoOxPogBewHs/k4ARwANwAy/JD68/98/30AEfz9AhEDTgApALD/q/+f/cj+7P9HArsAww7a+24ErQl7+VsD+/8cAHf7z/si/icAFACN/MYDeAD+/ef/GwD7/4r+FgCsALH/2P+yDcTw5Qf9Bnj6dgHR/6IAt/1q/FP+3/9QACH95QKrAYD/ZQBBAK8A8PwxAGf/3gCsAFEKotrlB3z+U/os//4AAgFBADcATPyJ/jAAlQDl/67/fv6v//kA2gCY/av+nf0MAEP/cQ4E/TIEKgid+MwBLQBC/0D8ivtY/24A1P9N/SwDtADr/Q4ArgCn/3/+PwATAFQAFwBADQn3xAA7C5f1xAKN/m7+1/pz+TP/SAC7AGv7/QKWAywAgQA6AAoAufzL/jH/rv9nAMMOIfqpBuwH5fkXAuT/dv8F/v36Fv/o/18Ah/s0A3cCKgBCAC0AoABi/nb/xf8wAOYATA/LAPMEwAoY+2YC0f/P/l777vpt/ioAGP9g/YADigB1/D0ALQC//5/9CgDA/wH/XgE6C1PlfwVFBbz4egGO/6H/YP05/Bn8EADnAKb9wwFFADn/Zf9IAOoAt/1AAacAAgC0APAONf8BAwAIXfm+Abr/Ff/h+0L7cf+X/30BCPykAsABov8ZANr/3f9z/mUAWwBQ/wcANQ0L8ccG8wc4+T4BXACyAIj9WfxY/rT/jACL/O0CuwB8/5L/DQBaAHj9CwE8AHsARABWDvz6ogRuB4L6LgIEAKb/RPyI+7r+HwA+/zH86gLoAV3/w/98AKkAo/3fAD8AQwB2AEwPr//VA78HEPqHAiYApP94/CL72P6U/8L/U/0xA4gBV/+G/7//rwAi/+L/x//E/87/0g7O+AgGvwjt+XgCSwDi/sj8CPyB/qz/RQAo/OUBwALnAFn/jP9uAOz9TAD5/5QA1AAZDkz7bQRcCFr55gJoAIn/ofug+6f+0f/c/0/88wK+As//Yf8fAJv/Df7v/+b/1gDkAC0Pkv5SAxEJHvouA+r/MQCc+xv6Qf9eAFkAD/wiA3kCIP99AJkAZf/d/cj/vv+rAVsA1A9S+7cESQl8+agCav8JAKn8X/tG/qP/hgDE+2UDZwAW/jX/Q/97/1P+nf8nACEBJgCaAaC+agC8+E0GqAHR/zEBIQBlAWL2x/01AYQA0P6b/8EAa/7N/ocAFAAeBO0AEwAJBdgC1b3EAKz3OQhQA28BrwCLAMb/pvVJ/QsCXv7G/bD/1gC5/xj9ggCAAY4DLQLsALMGfQIyvaYBpPkbBt8ALQEJAPr+cwJM8nT+sgHi/on+CwBTACMA5v5v/xMBNgT7AL3/KAZhAzu5egKn9S0IUARCAEEAzP1WAuP0pP4AALD+ef4IAoIA7gBLAI7+3gLyALYAuP4iAscBZLm1ADb2ngkCBKL/QQBO/kEB3/Mu/+4B0f43/xkBPwBMAPEADwCKAVoBNwI6AAcBBgPduXkAWvXZCHwDgQHu/0T/qAAN9Cz+XwHl/U/9bwCcAL7/vv74/WkDzQJBA2AAjgEGA4C6xAD19eAG1gPrAFH/b/7TAFX2sP4kAG7+If9qAH0Ai/9f/1f+rQFkAe0B6P62AI8DgLot/1z2LQ1FA3gBR/9p/an/B/aS/gwBWP4hANMBLwC+/+v+5P1nAQsBNwOVAZf/qwJXuksAkPb0CZICswD5ANz9kgC19JL+0ACw/vb+Qf+n/+z/WwBl/xsCRgE8AocAggLYAle6LQCq9vcKRQNJAVH/mP4VAUH0aP6mASf+dP6aAGT/CP/D/nb9UgI5AjgECgCvAQYDBroQAR73wwl+BbX/nwG5/gUDQfQu/yMBYAGv/qMB9v+g/3QAlfzgBEYBxwT7/6EDUAKMuS4BxvcPC6gC6wA1/0T/DgHM87X9OwL9/hz/XP/GAE//AP+X/yUC5gKpA4j+rwGPA2S5PP9P9u0L1gTPAAAALv6SADv25v6UAfv9uf+h/14Aqv/D/sX+ggNaAZUCagBuAH0C6rhMAej1aAf3As8Avf6Q/oMALPJc/poCef6f/tv/YwApAOv9sf4+AvYDrQK4/kEDBgNXugABHvetBXEC1gH8AcH+JABx8979ZQB//iL+Yf9ZAIT+5vy6/zoB7wFjAbj+owLYAi+68QDb9TwJ1QJcAYoAZ/5C/+n0wv7iAaj9tf62/wAAOAD2/lf+LgP9AXICIgCJAVACV7oeADb2ngnVAf4AEgDR/ooBdvYg/msBwf4R/1AAvAAzALUAYf7VAc//4wHPAIYA2AK1uQ8AM/XyCAIDGgGa/9n+BwCe86n9IwPZ/938tv9J/7n/Wv7P/m4DEQKjAIP/IAP1AS+6iAAg+MAIkgKgAG8APv4VARbzkf0LApL/4P4eAYgAkwDm/S7/GwKRAd8CXP8PAgYDgLqmALf2LQieBKkArwAd/nQB3PQu/7gBYP9z/8L+1/6+/zIAXwBhAioCkAP7/4kDjwMvuhACgfXjBw0DEQEy/j7+xQB387v9RwGH/8D+Qf94ATgAqv6Y/gIC0gJ8Avz+/APYAoC64gAC9mAJRAImAOv+qP5PAX7zyv/WAFD/9f8wALz/kwCM/o7+iQJiA/wBggBzAmwB0bqH/pD2GQr3A8MBAgFX/mf/c/KY/i8CGf+6/sb/nACJAL794/7DAy8CdwOI/oAD2AJnvKX+KfaqCXECNgHS/y7+6v/48Vb+KQIO/Tj+0/0KAEIAm//E/44CcwGFAZf+HQIuAMm+Wv9H+M8EZwQTAOv+rv/TABD1UP5TAdn/qv6W/53/IwCC/gAAUAArA0UBIgALBuoDH7gQAd32YAnVAtgAY/8+/rwCdfSm/9YBVf+q/lAArf96AIz+Ev2iAmz/hgLM/S39NAM7uVsBKfbNCE8C4gAcALH+FgC/8/D9ygGw/i3+8v5U/lEAh//F/j4C5ACaAvL/2v99AmS51AJF91QJ9wJ4AQwBzP0WACf02v5xAcH+R/91ADkAT//d/2v+wQGbAXcCXABBAVAC6rjyAvf2rQXgAZYAEgDP//EAkfPe/XADq/49/mb/Ov8N/+b+CgA5AlUBTwCyAZv/BgOpulsA2/V3CBcCeAF6AX/+tQGh8mT/cQH7/UwAXP8vAAgBI/8G/6ICXgBjAWoA6P+rAi+6PQFP9ncILwT0AGz/kP50ARv26v0jARH+8P8FADQBdQD7/gL+lgNPAJQBiP5K//UBZLmIAZ/3wwlbAyECIv/i/tT/6PIC/v8BUP8R/6v/YwDVANL+RP3GAXIAmQHV/7YAqwLdubUAt/aUCuABHv8hAqj+NP/29Gj+lAEp/6T/If8FAaX/kf74/TMD9v8BAsb/3AB9AoC6PQFc9o0H6wKwAQwBZf+nAaXzuP8dAQj/+/5lAG0Buf+l/k3+3wGpAcoBVwCxANgCV7pqAPX1eQnsAzYBof79/aAAuPPk/TUBxv4B/58Ajf/X/xn/f/6TAscBaAKD/3gA6gM7udMAp/UNCp4DZwCKAIr90wFC9j7+lAEDASH/ZQDs/o7+Wv6E/hgB3wApA7j+f//YAtW9ewXp+4D9Qf1JAfIBNAJOAqr2pv8AAQj/y/4gAGgA4v/EADQDWP5nA/b/g/8SBRcEP7zjAqb6JQDH/W8BjQHEAOACXfN5/Y4BCP+2/cb/eACY/vD+9QA3AOsC8gBr/nkExwFbvWsDcPkAABYA3wFPAtoBTgLb8lb+LwIG/vX/fwDM/7z+ZP8JAXT/kwNZAOj/6wIGA5C88wQj+UoAN/6UARUBFgGnAVDzQP/WAV7+Y/41AJL/Xv9u/kUBef+rAlkAqQCcAwYDJr4+BIr55/9C/kABKgKRAegCVPSM/mUBUwAn/2v/xgAZAG7+xwGj/mUCzwAwAM4CfQJLuxIG5fnn//78xQBKAMQA/QL58zL++QGB/+z94P8lAKD/ff8iAWf+oQJi/2v+tANyBMW71gYw+ZH6H/ueAScBFgHvAkv1XP53AF4AtP+kAK3/HP/D/rQA0f1fAQn+xv/kAY8DkLw/BWH4YP///m8BXwGRATgDmPNK/lkB3/+J/uD/nf8pAM3+OgJq/5gDDwCW/5oEfQLxvrgG2vr4/Ff8wwFIA3gBEwOM9eD+ygBb/1L/xv+y/w8APP9JAnf91gGT/Un/YQQGAz+8twSK+Q8BAABQAh4BmwANArTyFv/KAdf+ef5JAaIAYABQ/jIAFf9SAnH/7f9+BNgCT77VA436SgAL/4QAJwGsABQCd/O8/gwAOv8z/sb/wQG0/wX/wgFGALEDLACk/9IFYQOcu5kEr/glALL/1gGWASkAtQFu9Pb9QQGz/zEAUACNAKX/AP9zADj/5gL7/sL+SQTYAgq9egT/+aAAWP5lAZ8BkQGBA9z0ev5HAfL+pf7H/rEA6f48/6UArf5IAuL+HAFQAwYDkLzGBO/4Xf68/rMARgKsAO8C1fIg/qwB7/89/kz/ogD2/4f/nwHd//0BYwC8AGEE2AKUv9UDW/vA/pz/zwD5AIYC4AL58w7+oAEyABH/5f8fASkA3P7vATj/QAQnAO3/1ARQAlu9TgXi+CUAQf1lAY0BiwBXAdvyWP/5AWn+Y/6G/woAQgDdAGgBRgB9AUX/XP/IBdgCZ7xqAcj4RQOnACMBgQCbALwCWfJ0/kcBTQB//lb/GgFU/2n/R//mADEElAE6AN0EBgPRuh8DdvYvBC0BVQDnAIMA/gHx8aP91QK+/1n+Nv94AKcABQAUANcAMAMUAQr/ewMiAtG6XANF9+gEDAK8ALkA5//xAOjyhv7oAYT+r/7Q/4IBFAC//7r/av8NA14CXP8xBAYDxbt6AyD44wLf/xEBZgAZAL4At/GL/e4BL/90/gAAfv+B/6X+4v+//28C/AGLAT8E6gP6uvICRfdtBC0BGgF2/8n+kAJt8p7+KQGV/lP+kf+8AK//Hv8ZAG4ASAI3Ad/+VQOPA+67egLd9oMDQwBxAHb/K//aAbrwuP9HAn/+Lf62/1MAF/8Y/vv/3ABrA7YA6P9LAyICMr3jAXv4OQN7AS8AOgGe/6YCxPHC/tUCkv/x/iH/6wCsAEv+HQFVAHsE+wBDAGEGvAOAuuMCIPg5A8kANgEzAoMAVwAS8oX9NQJu/sH9y/+IAKIA8P3t/nACawPUAd7/BgQ0A3S7AQIJ+QoEsgDYAOcA1/+YAULxH/1fAkL+7P01AA8BIwA7/r//ZAAUBMoBGADRA9gC7rt6AxT49ASQ/zYBhAFc/0EBc/J6/soBSP7c/UoA2wAP/uv+AADDAHQCIwLV/2MDjwPRutQCefc5A4YB2ADwADP/xAGK8Qj+ggIh/ub+Mf9dAZv/m//rAJYAjgPeASIARgNhA4C65ANH+PQEcAEvAIEAAv9PAfHx1P5lAV7+Af9m/z8ALgCr//v/9v/IAncCLP/pA6sCyb7jAVf5XgMXAZ4BIQIpABsCZPOS/hcCJAF+/63+k/58/zv+UwLSAA0D8gDZ/wsGUAKQvMUCuffbBLMBxQBvADEA0wFw8cH9oAFQ/1n+Nv9eAAP/ZP+6/+YAwwJUAXn/8wNhA5y78gEg+P4DyQBcATEB5/8GAsTxpP5BArb+M/5/AMEAFAAj/zcAmwDYAxQCdAA/BLwDCr1qAgT3hQRaAd8B8AAAAL0Bt/EO/jsBW//L/s8AtgFo/27+AABJAZ4EQQLo/kYD9QGpupgCxvdtBC0BEQFfAWIAiQK38Sj/sgGr/kf/pv9eAIkAGf/7/4cA+gJPAVf/EgNhAyK7IASD9qgDpwDDAbIBTP/vAiLxrP9BAVD/Pf8s/6j+A/8j/xgBZwG2AygBxv8UBH0CS7vyAVf5VAQtAQcBeABaAPEAmvKA/tYBjP/b/soAPwBK/6/+7f7O/3oDPAGuAIwE9QGQvMUCovi0A4YAegAnAc//bAGQ8dr+NQKl/vH+HP/B/0IAUP9+/5f/hAPUASsBwQTYAku7TALR9vEDvgDiAAIBEACYAcjyjP7QATIA1f/L/5IACgAZ/0z/BQDvAYAAQwB7A7wDnLsQA532hQS+ALMAiP/y/hQCzfDw/bIBgf10/p8ALwBj/+H+0/81AXADgAA6AAgDxwEmvkwB2PnHAdP/6QFoAUoAggGZ8Hr+uAED//f90v6n/0r/D/9ZAdD+zgMZAAoARQYiApy7tQEt+CADAAC+/1MAff8jAtnzAv4jA8b+f/7S/j8ADwDI/ZEA5gDnA9kACgDzAz8BkLxbAq/4SASGAIsBHgEQANMBkPGq/tUC8v6U/koAsQAUAKr+BQA5AkkDygG8ANkENAPFu+MCOvhqA5z/ugH8AXX/4QFZ8oD++gAWANH9IAB9AKD/Dv5BALQAuQJjAGAA6wKPA5y7AQMP9hYEhgHiABcCI//aAVnyPv4RAjT/R/+C/ngAyP8j/93/8f9yBKMB+//wAvUBMr1qAqz3OQNkAKAAywBqAF0CE/S2/k0BYwAFAOL+nf/7/6D/pQDhAIgCtgBvAFADNAMGuk0DbPcZBWYC6wASAPr+MgGd8bX9uAJN/n/+KgCxAEwA5//hACgA7wFPAHT/OAPqA925IAQt+DsEIgH+AMQBff9OAv7xJv64AQYAFgCB/woA4v8o/2X/3AArA94AGABxAwYDIrsBAlL32wQAAEABnQCN/9MARvJi/twBfP89/0AAEADS/1D+FADs/6wDPAHo/wQFBgOQvJgCxvcKBPUAswAJAGgBFAL78LX9rAE6/wb/zP46/6r/O/6D/xMBCQOxADABmgTaAgC8BAMd+HYDUADuAAcBx//jAXbydf7DAf/+n/6w/2wAtf/8/hsAywAIAxgBLgC7A5oBL7qmAar24AYjArX/mv8C/zMAgvSA/l8Ba/89/0b/T//aAM7/yf8mAR8BWQKb/2oC2AKQvD0CT/bDBHr//gDCAJb/HAF28QT/jwDk/4n/XP9p/goAGf8u/2IBtAKVAmAAoQN9Au67HwEC9i8ERAEJANQAz//aAarx9fwFAnz/yv/fAJj/egCC/2D/cQH1AgYCNQC3BAYDIrsBArz45QMXAWcAzgFaAMoCWfIc/6wBPf7Q/ob/SQH4/pH9SwBEAdMDuwAFAH4EYQN0u5oGP/qs+xT89ADXAXgB0gLt9ZwAxf/k/8T/vwDr/woAIwBUAdH92wHi/icAowKPAwa6mAL39gMGZgKUAYj/TP/FAJX0wf3uAPj+Hf7PAI0A3f/c/vL+jwHwAk8B2f/tATQDxbtNA6z3/gNkABEBlAAj/9MBivGG/u4BKf+p/xf/jv53/9z+Lv8/ASEDVQI/AN0ENAP6ul0GcPnb/7H+wwG7AQAA/wCc9HD/4gBK//H9hv/VAfP+Wv8JAYD+8gBi/zAAkwNQAj+8WwK39soCyQDrAFYBhf9dAgHxjP64AXb/Bv92/5wAQgDm/vv/9QBdA/sAZv95BI8DIrs+A0X3TwIiAWcAWv+m/3MCD/Ok/qACWP5//Tb/xgBlAEv/dP+qADoDuwCg/sEE2ALuuy8DxvcNBXsBzwD5ABAA/gHB8jj+fAL4/sX+AAAUARQAr/48AOEAQASoAJEAzwQ0A1u91QR9+fH+8/yWAAUCxADaATr0gP7WABP/Uv+X/sf/DQE8/0UBzv8JAwr/ef9eA1AC1b2oBVv7Avzo/DQCUQOkAK0CIPT2AJsASv9p/uv/qP7p/jb+AgN8/UkDyv/Q/8wD5ABbvV0FAfs5/lj91gFoARwCOQFD89r+uACE/if/FQDQAZj+Wv7E/9wAkwO7/vL/vwU0A2u/LwSA+gr/hP2WAOcA1QCJAqXzmP6UAQ7/ZwB7/0kAOv9k/zEBEP/hAqf/Ov/3A6sCJr56A6b6gv4g/kkBagLNANMBV/P0/4MAqP/r/sz+2/9R/lr+rgH5/W0ESgAOAMwD6gO8vwIETvvs/GP92v8MAScBBQP09dr+uAF0/j3+wv45AbT/QQDzAhj9jQL6/Wb/2wO8A5C8PgQy+nb+bv3+AFYB8P8bA2H0LP7QAE0AQv+FAPUBwQCl/o8CMP4zAXEA6P5JBFACoL6KBNr6yv3G/Mj/ywA3ASoCe/Qc/6wA3ACf/rD/GgA//33+4QAUAHoDAP9c//MDUAIavz4E9PrW/Zr9/AEaAwMC6AG89Jj+oQA//9z9lv8KAEr/Hv/HAV3+YALT/mAATgSrApC8XASm+gr/K/28AB4BWgDhAdnzaP6VAEL+Q/5aAJ3/+/+6/wQBvP5WAh3/iP+HBDQDT77VBLH5j/71/7wAJwGBARsCrPWe/l8Biv73/Zv/rAAuAM7/UwJj/RwDSf4n/0sDBgMyvbcEY/ls/03+qQB9AnABKQPv8hb/pgHi/g3+9/5zAGAAKP+aAZsA6gEF//L+vAR9AoS9igRC+9n+0/5cAcIA0gE4A1T0Iv9fAe//M/7g/0//UQAoADYBpP1YA+L/g/+HBOoDdLvFAsb3bQQtAUIAAADq/jECvvF0/u4AKf/L/aH/BQGg/3j+of/VAfUCwQE1AEkEqwKsvUwBVPjFBU4A1gGyAfj/GwMj85L+7gAsAE3/igAAAEX/uf2MAJYARAOeAGv/bwSrAnS7PQJH+CMEFgBHAiECQQC9AWPxAv7EAlD/9/3L/zQA1/+H/kz/pQA2BJkBvf//BOoDFrwvA+33kQTq/5n/z/6F/8MC4vJK/l8B1/6a/hz/6wAKAOv+tABJAU4DAQLt/hQEjwPFu1wDYfggAy0BbwFWAa7/bAFc8WL+ggIv/5X9m/9oAT//oP61//oAcgToAfb/TAW2ANG6/vpx9BIWGwj0/On9OP2E/10EyQJg/eoB2v8c/1/+Vv6dA677BATA/2kDmgAWATQDP7z9+AT3YxStCkT/R/9A/d39ZARIAB4Ah/9XADUAKQGv/wUAZ/0CAgcC8gGb/xgAqwJLu2b42fTcE7gJov+9/p/7sf66Ae7/Qv/6/3IAKgBZ/5H/pgDz/TABWgFZAuP/ngAuAMW7GvbG998UBwz5/kL9svrs/ZwF5AAw/nH9LwL7/x8BH/wx/b//EwHqAfwBkAKGACICZ7yj+qz3YxRhDT3+rf8y/GH+agSI/4kAHAAZA/kATgAI/1UAdP9UBN8ApANv/0EBiQBbvYX5bPftFRAJswB8/ib+Wf6LBED/s/+7/p0A9f8uAwD+v/9y/LkALQBLAjkBfQJ9AnS77/t09TIPGgcTAKr+KP3z/Rj8qv6VAEL+fv9W/0kAhv9Q/gP9AQM4AbwCrgCmAVACP7zg+vX1KxHYB0sALP+a/ez9kP3MAB0BN/4PAUAAkgAm/4f/Jv3IAPwAxgFgAXoB9QGEvQ37EffeD10HFf8Z//f85P6k/cT/rADM/lj/HgHX/m8AagAl/tEEhgDGAn0AFAJsAcW7K/vo9QYR+Qd6ANn+C/+i/sH8/v6sAaX+Qv8x/5IAi/9f/un98gJBATIDNQAnAj8Bxbv9+Or2sBWWCCYAF/7v/FP92wPo/4P/s//l//v/0f/N/xoBZ/2nAsYA3gEYADkA2AKEvYX5Hvd8FJYJhAB3/Mb85P4BAl0Cof/Z/x8CYwEG/3L/VQDf/fAD+/88AfYALgHkAIjA4PpA9X8V+wq3/iUA2f6k/PsBPACt/xn/sgGG/+UAbf/r/n7/twE7AMYCkQDL/5oB/r3Q+G74AxV1CYj+1v2+/FL+kAI+ATAASv+oAPQArf+O/mn/1f2OApYBEANc/1sAfQK5vAz66vZIE4ELmf9q/lv86/7EAioAd/+X/84AbgFP/28AnACI/1cCmQA3Aan/JgB9Au67WfwC9mULUQXI//T+sf63/2H5c/3QAZ3/af5KADQBqv9bAB4ABgNOA/cBAf8UAtgClL87/mn2TwzABDv/2//D/SQAePoi/xIBY/7f/7v/JQDp/sj+Uf97AUMC8gId/x0CjwOQvGn+Z/WXCw8GyP8+/6v9/wCB+Z7+1gF5/rD9xABJAHf/GQCD/0MC9AEAAScAXgE0A8W7h/529hIMiQUTAEf/Tv52/5j61v81Afr/Tf/kAE4A/v6R/+f/vgA9ATICNAE6AvsE7rul/RH3sgx0CEIAhv7U/W0AJ/sQ/9YBq/6b/db/2//S/+H+IwBNAioCdwH6ASADIgKpurP7T/brD0cHEwA+/6P9i/8Y/Hr+9ACr/nj/fwB+/1EAh/+7/oIApAE3Aqn/cQFQApy7d/3g9+8MqgV8/wAAf/5C//n4Gv7KACT/OP4qAPAAlv8KAGr/PgJ5AiQDoP97AwYDMr3D/l/3IQ22BgkAEP9O/pkAmPpG/9wASv/S/AH/CgK7AG7+tABVAwwCsQATACICIgL6uof/nfZoDHMGcQDb/7v9k/+O+TT/6AAv/3j/5f8fAG0Bbv+1//UATQKFAd4AYwM0AyK7hvyn9agN7QVnAL3+IP3N/8v4pv9ZAQD+EAB7/wUAuwAA//oA+gPSAsYBjf4FApoBqbor/B73Ug06BHEAfP4+/iQA1vnw/dwATf5yAM8ArACnAEv+vP1xAXoDTwErAKgCBgPuu//9K/eZDFEFxQAAAF/+BwAk+oL/AAFK/23/LgHM/6X/ZP8FAK0BpwNtAm8A/gJsAbm8HPz39n4QMQdnADX/rfzd/VP+nv7iAPL+XABjAdYAnQDX/UD8dgHhAl8Dvf7aASICFrzC+w/2iA9GBnP/mv+r/R/+GPwu/wYBnf2p/3UApwCYAHP/Xf1rAooAxgLu/a8BIgLRumf6nfYeEQ8HHv8cAAf9WP9M/Ar/rAB0/uX/kv4qAEr/8P4I/YkClgEkA6QAYgHHAYC64PrZ9DcRdAge/5/9IP2U/Un9bv6z/3n+FgAEAdH/BQAJ/p79NAJvAhoDXAAuAY8D7rvf+Sn2vhEEByj/9P64+x/+1Pya//oAov+dABICggA9/oL+Nf2jAZ4A4wGCAB0C9QHVvbP8AvawEBoHfP9h/lv8mv9J/UgABgCP/skAi/9p/3f/tQDa/Y8BbgH3Auj+HQJQAt25Svz/9H4QaAf3/wf/D/3O/vj9+P5qAjr/+/5h//D/kwCg/3v9qAHoAPcCMf+hAdgCxbuy+hz2LRLCB0sAPv9s/GH+Iv1IAF8A3P5tABAAkgCG/1r/e/3UAmoCUAOD/yICmgH6urL6zvWNEV4IBP6//8z9Lf5z/HT+gwAI/SsARAG8//v/UP7W/E0ChgCtArcBmQDNBMW7lPpp9s8OXgjA/iD+o/23/7H9hv6sAeL+jv/YAQABwf4K/wz+JQIqAiMCuP/cAOQAxbsO/h73+RAwBu3/z/4Y/QYB1/vU/oP/6v14/yz/PwBeARQAhf1JAc0CfALeAE8BYQPRukj59/bLETIJmf8Q/2f+aP7y/cr/iAHB/iYAIACn/+n+BP63/Y8BqQH3Ae3/AwFQAqm6DfuO9XURRwcTANn+iv0C/jf/2v6mAEX/5v5h/0n/rADD/gP9YQLaALcBjADhANgCS7tJ+hH3NxExCMj//v4V/jv/5Ptu/pv/BgCJ/rQAeABMAIf/2v0OAe8B2QHV/lQB2AJ0u3b5i/SBEcwGCQCq/oL9S/4o/bj/if8yABf/xv/C/mUAD/9O/SsBRQD3AnT/sQC8A9G6lv8R9yENzAVCAKYAs/1CAHv5Lv/zAWb/Bv96AHP/Df8F/1v/JQJbApQBBQCLAjQD+rpp/2f1HgxGBo//dv8F/jv/VPkQ/4gBfP/g/vD/1v86/1r/Ff+tAc4DXgG4/4cCfQIvusP93fbhC5MEEwDb/w3+4/+4+F7/sgAe/17+Hf7b/8P/Qf8u/80A+QEyAeP/JwIGA7W5eQB29rIHvwItARwA/f2CAdr15P1fAA7/g/81ALEAEv9p/97+2P+MAXIBBf+2ADQDL7oAAFL3yge0Ay8AlADi/ooAUPOk/h0CjP1u/qf+9v/fAPv/iv0rATMBtwFJ/6wA6gM7ufEA2/VtCVAEngHCAKv98f+C9Fj/pgH1/1n+0v54AKUBYADA/rIBwQAkA+MA7wAoBWS5AAEc9pkHIwMjAVMAOP1fAJfxjP7cAOX9Xf/Q/wb/r//YAPv/uQDT/1QBQwB6/wYDZLmXAdv1tAi0AtgAeABt/zoA7/KM/lkBFv7R/dz+RAC3/rD/rP6oAS0AFAF0/7sAEQFPvtQCdvbeBYgDDgIxAcH+OQGs9Z7+QQJ8/yz/wP+N/1kBMf7l/HAC3wD2ACsA7wDYAga6PQIZ9UUInQIC/0oAw/1QAPjxqv4LAj3+Df5y/rwAjgC1/y7/LwJaAZ4BIgCZAPUBErkfAZr1UgipAyYAEgBG/g4BhPNo/i8Bvv+P/q8ABQBoATf/JP/wAx4AMgPt/ur+cgSMuWoAjvXNCBgD5v6a/wX+QAId9cL+rALi/EP+ygCI/4v/HgA//ZYDxgCoAqMBg/+PA4y5tQHM9OoFfAITANv/mP5sAaXzi/1qAnH/Ef+B/5L/oP8U/1j9ywG//p4Aev5NALwDwbgvA3H04weeAwcB1ACK/ZkAavNc/soAMv5j/vv/eADs/7X/8f/QAeL/owBDAF3/6gO1udQBgfWAB3IEtf8s/6D+O//C9Lz+OwJeANz9ZQCIAKX/S/6d/pQBKQF2/6H9xwGPA5i41AGs97QIAgQTAAkAqP6L/5z0jP4dAQYA8f2m/9v/XgHD/vf+SALn/5oC2v5bAKsCZLmXADb2FAiIA+T/9/+x/hUBNPQo/xcC7f45/UH/cwAXASMAp/5NAtAAKAF0/yj/6gMvuhACHPZDB4cCQgDXARX+rwAt9Kr+XwF2/xf/i/8VAD//tf/Z/pEA6ADKAZb/Av8GAy+6WwGd9ncIfALR/8sA1P2KAJ/1XP7oAXH/AAA5AdL+7v6w/1L+BgMfAcoBmgAkAccBrL1eB6r2m/55/c8AagK0ANkCpvWe/uIAIf5//koAvP++/4gAYwFiAZP/QADt/0r/UAKcu04G7/hn/WP96wCNAeUA4AJE9Xb/NQHZ/4n+F/9YAWoAjP8yANABtv+2/mUAx//YAtG6BAg/+jT8bfxxAPwBLwHc/8/0hf0LBL7/5/yZ/Z3/t/7x/wkBewHfAM7+ygGQAmwBP7xOBtP38f7z+xEBogIhAKUDqPQc/wwAsAB+/+D/rf65/+MBuQCJAlj/YwCz/8AAvAPhvNYHe/hn/YT8EQHLALIB6AKW9lb+IwHk/9v+F//h/6cAQf/RAfoABP/i/vb/7f80A5C8Pwdj+af+x/2gAAwBIQD3AfD0bv5xAIH/j/5m/wAA9v9qABgBwwAkATv/PwCI/+QAL7ohB3n3z//z/GUBOgG0AFUDr/Qu/6EALwEH/lH/FQBj/4MAnwHmAPQBNv86/83+mgE/vF4HOvhx/G38GgH6BFT/6AEy9/L+sgCi/yz/of/rALn9oP4dAXMA3f9d/h0AiP8iAqm6BAn69xT+Qf2G/+T/NwG1AWX1+v/0AMz+xP9R/1MAr/8UACYCNwC6/rb/a/8J/jQDV7o/B5X43ftM/eT/ZgD+ADEC9vTO/uj/6v+l/Wb/bgBHAIMAfAH6APD+YwA/AKEBvAMiu4sHVPi9/R/8SQGWASkAFAJc9pL+mwDM/ub+t/55/qD/jQAjAO4BsgDF/4cAWwDYAiK71gfV+E/9YvzPAIQBeAHgAqj0+P4SAbAApf4R/8sAd/+IAA4BfQDx/8//3gCvAbwD0bqXAZ32LwnLBKAAiP8g/W0AKfOe/nYCnf3V/vD/aAHQAMT/Tv2CAxoBaAHf/gAAUALBuAABX/cvCaoEoACWAf39zADO8lb+1gHy/oT+lv+SAIH/4f5X/pMCcwE8AwUAAQK8Ay+6PQEm9UELDQTrAJH/Tv5IAXryu/2OAfX9lvyN/pcAmACl/gH/zwKfAXwCfQGOAQYDjLnxAEL2vgcjA9gAJQBG/jIB8/Pa/rIBU/6l/mb/ywC7AMn/tv5/AogCMgJSAJIBqwIvunoCkPbtBlADxQB6AaP9ZgAc80b/XwF5/q/+kf/7/nf/BQBM/+MC7QDPATr/+/9hAwa6EAIc9kMHZgM2Adv/iP4sAK7y/P0vAlv/Xf9B/4P/ywBu/2H+vAE0Au0C/P6qAX0CjLnxAE/2mwhQA/QAAgEm/l4B0vOw/gwBgf/V/28ANACq/1r+/f1dAfcA8gAx/5f/IgLduT0BZ/VeCJ4DlgAVAcH+SQAA9P7+OwFu/oP/CwBEAKX/ZP8G/y8C9wCyAT//g/8iAt25pgH/9BcJUAPk/1r//f1PAUH0qf2yAB7/Af9AAH0ApwCb/6z+bgMeAN4BSf8BAlACL7pqAZr1owa0A0IA2//D/aAA9fJu/lkCdP50/sb/KgDN/5v/lP3QAS4B/AKz/9wAbAEiux8B0fbXBzkCVQCI/67/nwFH9Iv9CwIL/iz/pACSAIv/KQG7/rwB8gC7AOcBVAHYAsG4xQEC9uMHcQMvABIAjf8kAZ7z4P7/Ao/+Uv/l/7L/FAB0AJL/awLqAcsCKwBP//UBV7pqAgL2cgaSAc0BhAH6/qgAT/G2/o4CNP9H/zoAwQBU/83+dP/jAiIEigFXAB4E5ABkueMCXPbACL8CXAF2/3YCmQBZ8vX8iAKV/gf+ZQDqAVv+3P6kAXEBagKoAAX/AQJ9AiK74wG39rQDZQEHAfAAb/7MAMnvgP70ACn/Lv02/6IAcv+W/xX/9wJWAsAA2v4zA7wDV7qYAoH1NAYtAQUCLgCY/lcBUPNq/2oC+P6E/mUAaADi/6/+g//UAqECVQKW/z8CqwLquAABkPbjB3wCV/+a/5L9rwC/84X9HQJY/jL/KQGNAK//GQAp/94CAADjAR0AXf9QAi+64gDo9UUIvwJJAbkAI/8xAlv07P7QAjT/1v1aAFkA9v8y/9j/8gJ9AdkBVwCZADQD3bkeAF/35QhxAxMA5wBX/pkAQ/MC/lkBU/6f/gkBYwD7/9L+mP7AAmoC3wLBAJACqwI/vC0A0faFCeEEMgNcAC37FQGZ9cj+RwHX/F/90P8UAhf///2J/tIAsAI8A2H/cP/1ARa8pgAe940HWwMjAYoADf5PAQD0r/1ZAWABLP/YAS4BDQHh/lL+egKxA3cCUQEYAFACFrxbAN32ngm0A6kAbP+t/Pn//fSk/qYAsP6v/78A9QCxAqv/Bv/QAbwASwKN/swBd/97wWn+cPm5Ci4DwwGBAKj+fABa+RACrf9p/hsAIf8KAdL/KP8wAtD+EgNoAAX/jwVbAEO/4gCs9w0FcQIV/xIA+P9sAZn1kv7tAtf+hP5h/1kAoP9z/xgBC/9BBVUC4//BBvUBrL0tALn3YwW9/y0B3gC2/6AAFvN8//kBEf6K/RH/+gFU/1X+LAETAU4DqAD7/w0FUAJbvWoCCfn+A98AXAHCAFT/SQDR8d79lAGX/fz9y/+mAUcApf6c//0B7AMPAZH/ZAX1Af69WwHI+GMFWQDPAMIAMQCRAafy8v59AbD+R/8s/1n/fwBV/20BlgD6Ap4B4wCABSICkLy1AC34kQT2AeIA5wDf/9MAuPME/6wC8v5e/tz+QwGs/iL+jABzAAoE2QC3AAYGIgKsvS4Br/joBPUAjQDS/1IA/gH88ib+cAJF/3X91v+sAdL/9v4jAHYB0wOUAJEAjwVbALDA//17+LcJtQRg/6YAnv/xAFr5lP+VAOr/+/+X/sf/hv83/7D/WgANA60AwQDUBmwByb7TAHv43gU4AeIA5wCW/3QBwfLa/ugANP91/aH/LwAc/1r/1wAu/48EIwIYAM0Fd/+8vx8C1fg7BDgASwBhArwA6AGU8qP9pgGP/gf+pv/w/17/zf5GAP0B/wIjAQ//dwWJAHe+AQJu+AAFLQGG/5YB+P8UAvzyRv98AsH+f/1lAMEADf9a/wQB8AByBMAArv+bBscBW70QASv38QPJAFwBlAAC/9sA6PLy/o4BfP89/5H/HwEzAGT+uQBsASEDRQGfAOcE5ACEvZgCovhWBd8AjQACAfD/nwF384j/7gEcAKX+PP99APj+FP9H/0EA5wNeAX0AKgUiAia+HwFj+YgFLQBAATEBtACfAXDxvP5fAST/bv7G/7EAuf+C/v8AvgAiBBAC1f/sBLYADsCJAgv6mwPVARMAXADP/9ICKfOG/hcC0f4AALb/NAEr/4z/GAFOAQsFgQEYABIFPwF0uwABHPZPB9UCVQDCAJX84QH48dj9IwHU/4P/LgFOAZgAv/+//zgDcwGjAU0BQQEGAy+6mAI29uoFewFxAFwAM/+KATbzHP//AR7/9/06AKIAfwBbAO3+8gL8AFUCDgHH/xcE+rqJA7f2LAPp/l4AfQK2/4MA9PVk/8oBfP/m/uX/8P/4/n3/QQD2/1QAmP8//xz+jwMSuSAFufcsA5wA5P+2/0z/XgGS9QAAiAGX/2P+Zv+mAZgAq//U/nYBCgCKAej/qAA0A+q4xgT19YoBswEtAdv/w/2XAiD0bf35Aur9Uv8OARQBgf+4/Pb/6v0xBF4CagAUBI8D9rdqAQ/24AFv/40Atv8j/x0Aj+/H/f8Bov/8/RH/BQBK/+gCkAG+ANAE7QF5/0YBRQSQvC4BqvZvBZIBBwHLALP9i//G9cj+LwERAOb+y//w/4kAtf8V/y8CxgAZAgoAuwCDBajEiAFM+ugEqQMC/63/TP8e/7D2Pv6//4oAVwBlAAABqv8UAD3/g/9FANkBhwBP//sECr1bAQT30gU6BBMArwB3/pr/8PQi/5sAhP5H/78AJf9K/zz/7f5nAXIAAAErAVr+9QESuRAC2fQSByMDmf+dABv//wDV8oz+iAHMAND+DP8///j+oP6d/l0BWwK8AVf/MAAdB/TL0wD2+5YBtAKpALb/4v5u/4P2RP4pAbP/QQDb/yr/DwCSAMX+vgB3ANACxv9eAc0EQ7+JA9P3EQKnAIEBDAExAGwBvPQc/2UB1wBd/28AQwGYAA8APf81AWMAFAJ+/2AARQRTwfMErPdPAkMAGAKNARP/8QAU9nr+UwF5/l3/m/8vADr/agDE/3T/dwBZALj+Mv9WBVbO8gEL+nsAswE0At4AWgCE/6332v7EABwAswCzAUkBhgGDABr/FgJPAJ4AbgFDAI8DBrofAZD21wcjApQBbwCQ/vgAzvLS/fMBq/7x/rQA5v84AKX/BQBEAeoBBQFDAXgADAbwyAABMPm2BOAChAC5AJr93P5r9ar+1gFI/lcApv+N/+f/D/+w/w4Bxf+2AIj/WP9hA3S7HwEp9hQIZQEcAM/+sf7U/+P0Jv59AAYA1f5qAFr+TADd/03+ewHoAB4Clv8t/ygF9cEAAaz37QYCAyYA7v/9/TT/CvWM/gYBE/8n/3H/ef0/AQD/yv6bAEAA3gGW/2z/cgSpupgC6vYSB1oBjQDJ/5b/vAJX81z+FwK+/1P+2/+y/3L/eQCWAEEA7P8jAbj//gCrAqm6LwMC9lYF6wERAf4Cz//N/4z1sP53AMH+Pf/X/vb+PQCM/uj+sgE4AQUB2f+4/+oDgLo9AsT2TQZ8A9gAUwCLAMUA3PQT/WoCFgBd/+D/jAHBAAoAM/+nAtAA9gAOAHYBFwSMuZcBqvb5BrQCoAASADP/tgAx9VX9dwET/3/+BQB4APH/kgBb/1gBxwFoApoADAG8A1e6pwIC9pYGyQFSAbIB+v7MADDzSv6mAGb/F/92/xAATADJ/0z/FgIRAhkCxgCjACgFis3yAcD6rwHVAgAA8AC2/9z+U/ecANACtv5yADQBOv+vAS3/nwEQ///+vAFDAAz/+wSEvWoCg/bbBPYBLQEeAaD++ABp9kr+KQG+/cD+xABZAIb/WwDd/3AC4AEtAYP/4//qA/nEiAEH+C8EhwI4AJr/uf6L/5X0Mv6bAOf+9f+fAGn/iQAFAfb/ZgI9ATcBfQAmAGEDFrxrBNP38QOnAEkBcQFn/swAf/WC/7gBbgDE/9z+UwA//6v/Av7wAAoAxQAYAL3/RQQBwcUDlfgPBvYBoAASANH+zf839Y7/ggQWAK//tAAAAPP+sP/4/Z0C6AAUAfb/bP9yBP69egKF9wMGFwKgABUB8v7bAAH2/P1ZABP/Ev52//v+MwBQAJj+XQF8AJ4BTv/OAI8D0bryAkX3jQdv/0kBqQE4/SwAKPZD/VMC8v61/lkB8f58/1r+f/5nAYj+twK0/QUA9QEvuogARfdFCC4CNgH3/07+XgEw8zT//wH7/dD+PP+NALT/af83AGsCOAHfAoj/7wDYAoC6agHb9bsG9QBJAa8A7P2+/zT0r/18Anz/pP9qAH7/qv+5/k3+BwJ8AE8B8QBGAY8DO7m1ARz24Ab4BJYAQQBX/ooA7/Ia/rgCRf9T/kUANf9JAQ8ADP4WAm4BSwKCAPb/IgIGupcB6PWgBZIBPQLLALn+bQCh8s7+rACH/wH/VQAl/hcBbv9h/oUBQQFLAn0ANwHYAva3TAEz9agIfAMvAHb/M/9QAHfzkv7oAM796/5OAa3/hABGACT/yAPm/l4BpACS/9gC6rhLAHn3vgcNA1UAAACg/toB1fLy/mUBsP7h/RUAJf/d/zL/u/6EAncAzwHB/yYAxwE7uWoC6PWoCMsDOACq/kP8+ABu9Hb//wEZ/3X9sP+cAA0BKP9X/oUBAgJFAf8AsQB9AoC6tQFC9kAGqAGeAcIAyf6RAQ30Fv87AaX+Lf52/w8B4v8P//39TQLVADcDJwCZAAYDtblqAVr1TwfKAsUAZgAF/n3/3/Nr/FMB8P1t//X/Wf8uAOH+f/6HA53/NwPV/4YANAOAutMAOPfXB5MDfP8SAAL/zAAa9ML+UwJx/wz/UAAlABQAD//f/bcBVAByAqD/MAB9AmS5TAKq9k8HAgPYAFMAC/9sAfb0fP9lAA7//P1c//D/3f+l/gb/AQPBAOgBrgBiAX0CxbvFAU/2ZQaTA0ABf/9v/iQBLfSA/lkBa/0n/zb/vP8UAPb/kv8gAi0AigEB/w4A5ACMuXkAdPVICZMD4gCk/xv/DwDS8wj+XwJp/p/+Qf+S/6cAkf8C/hMEVgL8ApEAGv8/AdG6EAJp9u0GyQGLAWYABf7/AGDyZP9xAdEAif62/8sBdQD2/7r/JQK+AhQBNv8bAQYD0bpqAcH1SAkNA7oBnQD9/SwAAvOs/1kBNP1p/hUAsv8KAEv/ov5/AgEBVQRIAD7+vAOpurYClfijBmYCQgAH/3L94gBt8hr++gCo/xH/wwHrAKwAS/9D/oUBcwEoAvYAgQDYAoC6tQDb9TkILgLI/3//RP/G/wP1tf18Avr/0P4VAJcA2gAA/4T+TQJGAYEBXf7s/dgCL7ryAd32HgfKAqkA5wBl//EAF/VJ/TsC6v2J/vL+P/84AOf/b/8CApYBNwJcAB0CYQNkucUCAvYbBjkChACk/8n+DgEw8yb+8wLn/vv+Uf/1AFYASwAz/5kBKgKeAq/+lABbAE++8gG8+HkETwG8AJYBUgAxAp7z5P13AWb/if/i/jQAMP+v/ksA6wD6AiMBygC6BS4A/r0uAtP39ASGAXP/TAHP/yoCh/I4/jUBlf7m/t8AEAC0/yj/FADIAJ0DBQEAACMGWwBPvkwBuffgBjkCYP+WAR4BbQDK9lL/OwHM/vb+Mf8uATMA5v6vABwBgARtAbcB7gVhA8W7MAfT9/3+Cv70AM4BUgBdAp7zgP5HAaL/Iv7g/1MAiQC1AF4BdgF2/7H/qf8FAM0E3bk/B274YvtM/HgBcQFzAPgAzfUE/yMBgf9Y/9r8vf51AKEAXQJv/5kAuv0/AAwBYQOpuuUHPfk9+8b8wwGyAXYC4AJC9j7+gwFb/+D+5ABjAGAA0/9dAl3+hgAn/9n/xwHqA925bQiI+LT+6PzDAZQA3/8VAYTzev5BAMz+EACkAH0AmABa/loAkv89AcD/Tv4nAgYD3blOBl/3m/6a/ekBhAHzAWUB6PJS/7IBzP6E/l79iP84AG7/fv+5ANj/cQDB/4j/YQOMufQH+vcbAbH9HwPEAVoARgNh9Nj9CwPw/V3/JQCCAYQAMwEnAbkA9v8nABgBKP9hAzu5LgG/9M0IngN4AZ0Ab/5g/070tv5HAWv/wP4gAPUA2gCl/t7+WAHyAGMBrgDV/wYD7rv0Baz30QAV/pYAegFiAAwDevLU/tAA+v/V/lz/aABM/tz+0/94AB4AlP8nADoCFwSYuMYFFPhvAP/9PQIAACEAbAL49jYAKgDq/wP9zv0fAQUCm/1QAC7/4AEQAucAegE0Ay+61QWX+UL96PzyAcsAff/wAZ7zQP/WAN//mf9W/4P/AAAZAAMCb/+PAF3/RP/HAWED6rghBoX3dv7d/IEBsgFE/10CwvSY/ugAgf/F/vf+Wf+nAOf/MQEz/xUBSv8P/+8AUAL6un0Kl/ni/Xr+LQH8AQ4BBgKS9Vb+XwFTAE3/aP5dAoQAPACQAZz/RAPw/Zz8oQOgBN25Twhc9nH80ftsAkYCtv/TAZjzLP4SANH+aP9t/vUAMAFf/pEAsv6Y/4X/3/1SAgYDxbt8B+X51Pxi/IEBVgFKAOIAsvOy/1MAU/4n/7b/NAFP//X9VwRq/30BwP+b/kEBEQFXuvQFbvgMANP+6QFKAEEAxAGu8ib+NQGH/Qj9y/8kAQ0BWwBGAFH/DAJUALP/8ALqAxa85glZ+mD6sPshAhoDeAHZAgf21v+PAGb/nv9c/8f/Xv9vAMsC7/18AIn+Yf/fAQAAH7h8B6r25f4J/UkBlgGW/zADCPG+/18BaQA5/VL+sQAmAX3/YP8KABQE1/zk/i4BjwMSueQDafbKAm//2ACUAAL/BwDm8839mgEO/+f9y//LAOz/oP+lALIBdwABAkgAFAJFBEu7bgmK+Y75ePzpAU8CvACfAvn49P+mAGD/jv8gABQB5/9qAD8C1v2BAGb9J/+LAnIEBrptB2P5J/w0+ngBKgLSAQQEk/cE/5sAJ/5S/6H/YwBo/40BDgEp/x4Af/4nADUARQRkuU8HX/cb/Fj9IQJ6AUoApgI09HD/iAGt/6r+NQAvADD/Qf+VAfH/rgEjAFL/nwJsATbAS/6i+CMJGAPFAKYAK//bAIT4BgDKAIr+Tf/g/8sBOv+v/rkA9v/dA7cBxgCTBXf/Q7+1/5L3OQidAQAArf/w/14BZvcW/0EC7/8M/zz/rAAk/jL/kQDBAY8EjwCaAGsG5ABDv6YAYfgoBtQAugHOAer+0wFm8i7/1gFN/qr+tv+cAE//Rv9eAdwAHgSBAWH/gAVbAKC+EAH8+IUEnP/I/yUAkwAOAYDyyP7zAdT/Af8wANEA0P4Y/nMAeABEA0YCmgC4BokAW70+Awn5FgRZADQCaAE5ANsAH/Iu/00Czv/c/QsA1QFM/pIA9/65AFYCQQIOAMYGxwHhvD0BEfeRBNQA0f8OAnMAIwLm80T+jgGi/1/9HP/BAdr+eP5PAdj/YgNAAU7/TgY/AV/AlwA9+SMEcACZ/1wAcwCfAY/0VACgAvr/DP88/9b/oP8y/8wBowF/A3wBnwAQBmwBdLtbAiv3YwUBAjYB3gBn/hQCcfPS/R0Cw//V/soAFAE6/4L/+QGRAM4DigF0AFAFbAFfwNQBB/gWBJICLwCvACkAdQBG8uD+7gBr/4P/F/85AQ3/h/4eAAAAkwMyAZ8AkwW2AKC+HwKz+oMDFgCEABUBrAAbAhbzTP99AJ3/7P2L/zQBm/8yADsBq/9FBOf/3gCFAyICd74uAkL2KgdaAWD/wgC//9kCR/Qa/msBov1nAAj+tgGnADIA4/5hAj0BhQFSAO3/RQR3vjwA+vcjBKgBbwGmAOz9aP4G9Pz9uAE0ARf+t/72/wj/eQDK/l8AKgJZAqD/EQE0A0u74wGd9kMHIwK8AO7/6v4kAf30qv64ATr/xf7l/4j/TADh/tX9lgAgAq0B7f+XATQDS7u1AYX3lAV8AhwAZgBn/mf/CfNn/Y4Bl/0o/ioAt/4//6/+Ef4JAWMA3gHM/k0AFwRkufIBwfW0CAIDegDCACb+JAGA8gL+sgGg/nT+Qf9e/zMAnAAV/zIAwQDeAfb/yQC8AxXGxACI+A8GTwJcAYj/XP9XAIP2tf0dAdH+eP8H/2gAfP9qAEf/GQBkAc8Arv87/SMKzuI/BXMFcfeSAWcA9/+l/Av8cfrC/u7/NP01Aq3+zvsI/xQATwGB/bIA8gBNAMwBfgp84qgEywTP+vYBQAEZ/9T9sv1i+4z+uACK/IcB7wDR/wIBxP+HAMf9ngDZ/0MAJgCPCwroigUEB0X5nQI7/1H///zm+yv8ZgDi/9/9zQJ1AI0Am/9qAf8A7/2HAa0A3QG6/jQLfOIxCAcDZfcjAyH+EP/Y+zf79fwAAKACNP36AO8ARvxo/3QAfv/I/K0AGQGq/ej/ww5RAPH/CQlR+UQB9wPZ/tL3tfmB/s39JADM+o0ARgOY/gUCeP/+AXv6UAHE/oIApf9hA5i4mAIE96oE4AFJAToBLv5tALfx2v7KAn/+y/2r//b+AABlARb+RwMoAF4CBQDN/AYD3bkgBFL3tAMiAZn/JQCK/ToAdfTC/gsCTf4N/gz/YwENAcQA8f8GA2MAGQGD/tb8BgPduXoDNvYbBqgBav/u/+L+2gFD8+D+dwHn/kL/RQDb/zMAJAGWAFUDCgAyAp8AI/1QAnC4iQPB9UoFnQGzAO7/rv+fATbzgv9xAB7/Df57/0T/T/9qAJ3+7QLx/7wB9/5//yICqbrjArf2VgWcABwANwCx/l4B3vG2/tABSv+k/zoA1v+q/6YAIf1/AjX/lAC4/7z7jwOMuVwD9/aIBVkASwAJAEz/4QG89Lb+/wFr/ZX9Yf8lAPMApgDA/lICev/jAcz+Tv31AS+6xgRN9W8FcABSAZQAEACYAXfzwv6+ATf+KP52/+UAUQDs/1v/JANd/9QBlv+i/vUBIru2A6L4VARv/zv/rf+m/0gBZPOY/n0B8v4R/5H/8P8pADMBM/8+Alz+HgKuAGT82ALduagEdvaUBbMBUgElAJD+GwKH8mj+UwLc/qD9bwDh/7QB5wDx/08E+v7tAG//sf7YAoy5IAQP9t4Fsv+NACL/9P3EAW70av9lAcH+U/6n/j8ACAFu/3D+DgSGAMYBm/8E/poBcLhcA8b3VgWGANr/OgHc/V4BVPRaALgBNP9t/8z+kv8cAVAAZf/ZAqf/cgIKAPb9YQPquJgDxPY+BQEChADUAMf/tQFD8yD+7gGz/13/jgGD/2AAKABS/sACBgEjAaD/tf6rAoy5TAJf95YGvgHYANL/w/0yAfPzOP4MAWn+DP/b/xoBjgC1/6H/DgT1/sAA+//s+6sCmLjzA6r2PgX2AUABHgFl/w4B6PL4/ugBBv4C/vX/8P/s/2oAG/4bAs//SgBIAPj82AKMuVwD9/aeBBcB9AAAAEz/8AHe8bb+QQIRAPf9LP/2/1sAHgAV/7QD5/+Y/jb/rP5QAt25EQTB9f4DQv+EAAAApv9PATH1Av6DAJr+hP6PAKL/PQA3AHn/nQIO/0ECwQDU/dgCBrqYAw/2hQT2AQkA9/9//mUB7PMSAFMB7QBt/4b/c/+xAM7/EP9RA/X+SgHH/l/+BgMvuj4EkPYjBAsA4gAlABP/2gGe83n9sgGKAJr+0P+i/y4AkgB//rgE6/4jAGv/cP3qA7W5AQO39vYFAQF1/n//G/+uAa7yQP87Acz+y/4VAHIBVgDs/wv/fQNZAPwBs/6z/eoD6rgPAIH1zwnsA7wAHAAm/tMAEPW2/h0CHP66/tD/wQFHANgAG/7IAK4B6ABcAKoBzQQGuvIBKfZ7BXwDUgFj/2X/pwGa8gT/4QJx/yj+gf80AG8AVf9w/joB0QFZAcv/yQC8A8W7TQM494MDyQEvAFwA3/8qAg/zXP6+Aav+q/2L/7cA7P/r/nn/GAHLANkAUgBgAjQDT77x/xv7LwRO/zYBFQEsAv8Au/LK/6YAJP9Y/yoA1v8jAOH8JwF+/7kClAG9/+4FqwKQvMQApPkKBDgBHwM4BPsBJf+l8xgAlQDc/tv+CQEqADX/EAErAhsCSgTBAUn/nQU0A+G8xQNw+aAAnP+WAEwBFgG1AVv0WP/oANr9iv0X/2T+fP/dAFQBMf3QBPb+EwByBaAEzMG0/q793gD1AC0BlgEeAYIBVPQm/nEBw/+8/Iv/jAKJ/iP/HQFEARAFtwFbAdEDYQMOwIgAKPuvARYA9ADZAoMA0gK19Ob+WQF0/vv+q//GANf/6/6qAPoAwwJAAXT/2wN9AtW9iAGF/N4AcAE4AMcCpwKmAuP06v2aAnkAif/Y/bcAaP9G/x0Buv+DAqMAHAGMBGwBhL3VAz35GwGnABEBBwNVAl0CrPUU/vT/Sv/V/yUAGgDkAPD++gBJ/lkE9wF4AMoEBgMGuj4D7fdgBBYAGAIqAvD/TgLr8Sv9iAEe/2n+B/9JAPH/jP9BAJkBvgJoAWABGQQ0A4C6mAMe94MD9P7NAbkAx/8cAafy5v7EAe3+mv4qAET/HP9V/rX/RP70AVP/twDuA9gCBrqJAp/3ygLq/2UBpgAL/3QBwPCM/ogB3/8G/6v/c/93/1//nP9aANYBlAF0/7QDNAPZwFsBP/pU/8kAegC7Ad0AtANX84z+EQJ5/rX+5f/wAK//gwANAr//NQOi/9X+UANsAbDATALQ+8z+C//yAaYANwHCAyD0TP9TAGD/HP88/5L/8f0F/9oCPf/tBEoAoP68BscBRsLiAIf98f7e/vQAuQDxAj8DqPTO/gYBh//r/hsAvP8PADH96gF5/0AEcgGN/jsGUALJvi8DNftvALv8NgGNAawADQIN9NT+XwERAJT+4P+MAeT+PP9eAXT/9QLE/vf+UgRQAk++LQD/+WcCQwDpAYoAMQC9AR/yQP/iAef+Iv4qAMYA3f8Z/w8Aav8PBGMABf+FBQYDJr62Apr6HgKm/i0BTAEsAsMCKfMU/iMB7/9D/vX/cwAw/27+EgJzAJ4E9v/3/sEEjwOsvS8Dr/jRAP/+QgDb/00C9wFX89j9CwLv/6n/dQDBAPb/kf6vAG//8QMZAY3+eQRQAgXElv/I/RT+bfvR/wUC2ALSAtf20P+yACEApf15/dACpf+//3YCrv2yBHb+2v5JBn0CJr7FAn35TwK9/4EBywBzAHMC/vFK/jsCGf/A/pH/fv+q/5H++QGy/gQDe/+E/U4EcgQmvsUCV/lDAhb/6QG5AMoB/gFx8zH9IwH6/4n+Pf7WAJb/Qf6vADABUgIKAfz+ugX1AU++egJM+jQBev5CAK8AiwCCAfzySv7/AWb/Sf1c//UBgf88/3wBGAGmApkBs/8lBX0Cyb5qAn35IAPI/p4BigDjAU8B/PKd/ZoB7f6l/hsAiAD7//H/6wCy/qgEyv+z/pEE2AJ3vqcCfflvAIX/9/+mAJEB/QJH9D7+agL6/xH/e//H/zD/IwBZAb4ANQPK/6D+ygQ0A6y9tgKa+pQAFv8JAHgAkQGtAjT0o/1qAgsAlP7g/8L+lv8t/zIACgCoBPb/kf/UBNgCrL1cAyP59gD//XEAlAB4AV0CDfSS/qABaf7R/fD/CgJbAAr/IgEyAAYFIwCD/nQE2AIewsUB0vyP/rz9ugHEASQCegLG9bD+WQGi//f94P8aAaX/Gf9yAfz++wO2/pH/UAWPA/69HwIy+lkBN//FAFYBeAHKAofypP52Ao/+f/3C/tEAzf8A/20BRgCxA1kAoP/MA5oBoL7yASP5AwEK/sUArwAxADADnvNc/vkB+P5Z/sD/twCsAH3/iP+ZASIEygBE//0FYQOUvz0B2vpMAfT+5P8lAO0AvALk8eD+WQFb/+D+lQBuAMv+lv7NAHMAHgQjALj+2QQ0Aya+egKi+DEApwC8ACUApABHAiD0dP5BAb79Wf3g/17/2gCW/3wBBP3dA/IBWP2nBX0Cyb4vA/L5dAJi/HoAFwKGAsMCh/KA/qADHv+r/Sz/JALB/kv/hwDmAKYCFABP/cMFEQFrvwABFvkoBp0B2v9MAXMAkQFh9Iz+6AAc/iz/5ACI/8v+c/5ZAUEAdwSFATAATgaJAFu9pf57+PkGOQLa/4j/JwHiAN/zPADu/yf+F//Y/csA3/5p/l8A9QBZBOf+fv4gBeQA8b7S/mH4wwkZBPf/CQC///n/tfmM/jYAL/9H/wsAwQCl/5v/TwHT/2ACYwHUAXwHIgJPvqX95fkeB6cAAv+2/+r+BQPC9Oj/6AET/0cAXP+NAOz/eP6w/4AB/wIoAWH/3QTHAdW9eQC8+AUHWgI2AUoAtv8dAMD1l/1fAnz/5v4gAFMACAFG/vz+HgAqBsYCVwC/BT8B5b/D/gf4hQnWAxwA/v7m/E8Buvco/1MBEf43/63+7P6R/1D+WgC3AQUEu/55/3sFtgABwfD9kveSCUQCq/83APD/b/6N95r/FwE9/tv+kf8v/xQA4f6X/8n/OgP7/9n/ywal/5S/eQDl+S0IywMmAIoAff9sAXn3BP+mAO//bf88/7wACgCb/mX/MgBjBPYAYABYBrYA1b1a/0f4JQrLA4//bP+N/4v/BfdA/y8B8v4M/1H/P/86/8P+jACoATADFADo/kIFbAF3vvD9cPm+B3EDXgA+//4AkgAf99D/KQFTABsAXf6cAHr+BQBKAQUA+wOtAZoApwW2ANW9V/nT9+0Q+AUvAHb/Lv5u/4IAGAAkAGb/vgCfAB8BTABV/+L/vgDLAAoA+//VAaX/T75Y+/z4Mg8DBVUAIv+e/6n+tf6y/3cACAEM/3v/GgFo/+z/7P9dAQEBYwDL/8wDiQCkwXb6DvvSD1IGPf6o/Zb/lP7z/+AB9P7cAjsBhQBzAH8Akf/E/5MCCgB7AMYAbgARAaC+hfog+HwPXQYC/1H/sf7V/m4ArP+n/4z/NgC/AE4A3f+C/woAeABLASL/4/8xBKX/U8HB+pX4ixBTCO3/Pv8C/wL+WwB8/ykBVf9HAMv/KgA9AKsA0gDmAFABdgDB/xwFlP5/xO75UfwUDfkHmf/b/yb+DwDG/2IB1/3c/tX/uAHB/5j+uf76ABsCowBZAEMA9wN9AoC6LwQe954EswF4ATcAEADoAXnwdP6IAhEApP/G/+UBnf4F/0f/YgEEA8YBhwC0A+oDZLmnAk/2PgVOAKAANwB//u8Ct/GY/nEBW/8i/nUAaADi/yP/kv/mAEMCKAGu/6kEYQMvurUBbviqBAwBgQHk/4X/JAHe8dL9XgN0/nT+nwBuABQAxP9g/9UBQwKBApH/ygI0Azu5iAH19YAHygL0ALb/lv/bABr0Vv75AYr++/7r/4j/KQBf/lf+ZgL9Ad4B6P8WAQYDO7l6Amn2bwXVAeT/ZgAm/ooAT/Gq/vMCcf+Q/bb/DwGTANj/yf+oAQICowE1AC4BBgPduS8D9fUlBTgBOAAeATP/LAD+8bz+OwLc/nT+FQAaAGP/jP5q/1ICVgKPATAAkwPqAwa6TgUc9jsEDAKP/3oBff96ApXv2P1fAXb/tf7g/4P/CgAs/psAQwL3AMECPwCoAgYDIrtNA871ngSdApQBuQCF//ABEfBW/n0BHv89/3v/HwGl/3j+Qv99AEMCGQHV/3EDIgI7uS8DUvcKBIYA4gAJACkAVwEy8jr/OwEZ/zP+NQD7/0cAPP9l/ysBGwIKAScAiwIiAoC6mALE9sUFIwLrALkARP8UAiXyXP5TAef+Av4ZAfoAr/+W/gv/awIqAjsASACcA7wDgLrjAhH3ewUtAREBDAEz/08Bx/D2/QYBE/8c/7oArAAuABn/kv/DAAcC2QF5/2UC2AIGulwDdvblA1oB2ACUAAv/ZAIE8Gf9iAI3/tD++/+Y/+L/8f+w/xYC6wL3AYwAsAMGAwa6xQOF9+UD3wD+AOcAK/85ArPwnf35Aj3+VP3l/5IA4v+b/owAYgEqAgoBD/9GA48DqbprA5D2uQVwATYBuQCe/8UAT/HN/aACMv4C/hz/BQBy/6X+of/fAWIDsgH2/yoDmgEiu1sCUvcNBYYAj/83ABAADQIr8NT+UwHR/kf/HP9eAMj/w/4eABQAwgEjAm//vQHYAga6AQOQ9rkFcAEaAZQA0f6KASLxGv53AfD99/3A//AALgCl/tj/xQIfAeMAV/+aAmEDnLvUAp/3zwSyALMApP+kAG0AKPEE/30BWP6K/ZH/PwBj/8n/3v4gAo0CYwIrAHgCmgGMueMCX/cvBMkAXgBxAfD/dAGg8Fz+WQIk/6v9y/9eAJMAHv8tAKMBDQMUAVcA/gKgBCK71AJp9iUFcACwAdL/x/+CAS/xbv4pAin/F/7Q/z//nQCR/1b/SQHbAeMC4wDgA+oDqbrVA9P32wRaASMBOgFv/gYBWPC2/qACNP+P/gQBeP+7AGT+q/8gAqIDzwG8APMDNAMvuqcCUveqBBcBHABTABv/BgJP8T7+fQEGAFL/8P/GAK//5v3J/wcClwLZAXQAZQJhA925HwOD9p4EnAAAAB4BZf8UAkLxaP7WAXn+wP7Q/2MBIwC0/hQArAImA48BBf+tAgYDS7vzA/z4CAMMAbMAQwFn/iQBCfPy/ncBP/8rAI8A2/9t/x7/VQBxAawDgQEi/wQFYQNkuWsDK/cWBKcAVQDLAKD+SQA88Tr/dwGK/mP+2/+3AG8AUACn/tr+awMoAcv/DQMGA4y5egP19RkFtALPALkAhf/hAarxsP7WAQj/5v4qACUA8wDc/hX/cQEWAgECsgAbA6sCtbnzA7f2OwR7AI0ALgCW/+gB9PCL/fkBNP9j/qoAPwDn/+v+mwC8AakB+wDj/7ADRQRLu7YC0/cWBOsBlAFKABP/DQK876T+XwKB/3T+EABYAf7+9f10/+L/uAGBAd7/hwKPAwa6pwLq9jEFIgHDAfkAlv+ZACLxyP7KARP/KP7W/yoAd/8AAKoA8gL5AR4BhwBvAuoDjLmXAVz2NgcMAlwB5wBG/pEBUPOS/vkBXgCO/4H/wf+W/4L/Lv8RArgBRgKCAE0C2AK1uXoDxPbxA+oAzwAMAZj+IwLu8En9jgII/27+tv+sAGoAlv8jAGECWgF8At7/qAIGAy+6tgMe920EvgBSAfkANv6nAUnxu/2mAZr+0P4gAF4ApwC+/usAwQE/A9kAiP+0A6sCjLnkA932YAQMAVwBFQEIAOEBC/KM/i8Cxv50/uv/CgHn//D+dP+8ARIDdwHjAHYDYQOpusUC6PVIBBcBIwHLALn+nwIr8A7+6AF0/uz9J/+o/sj/UP/IAA4B4AFUAVz/CwTYAi+6xQMP9swDkQDa/5r/C/+BAjHwo/0FAhP/xf63/iD/HgDx/7X/BAEWAigCm/86AtgC3bkvA4P2IwQLABwAXwE8/60CzfC2/gUCov83/xAA0f9e/5b+8f8YASACowAwAIADBgOAutUDxPZUBC0B2ADUAG3/GwI18aP94QIk/23/9f9OAGj/6/5BAGIBfgIeAXT/jgNQAmS5EQT/9EgE1QFLAGz/RP+KAQXyfP99AST/Ef9m/10B0v+W/rv+PgKdAy0BwQDaAdgCL7pMAkX3kQQtAXoAv/+S/ZAC4+8C/qACOv8Y/dD/HwCL/wn+PACHAIgC8gHy/2MDqwKAuqgEefcjBHAAoACWAZj+vQFJ8Yb+vgG4/xf+5AAFAaX/Rv/A/kgC2wFAARgA5gKPA4y5D/8r99kILgI2AWYAJv4dAFDzXv9rAcz+hP5KAAABnQDYAGb+xgHQAOgBvf8DAasCgLprA3n3tgTJAe3/lgGN/5EBofJY/7gCNP8B/9kA8P89/jv+NwA/AesCOwDe/+AD2AKMuYkDnfZtBDgBEQEJACkAcwL08CD+HQGV/nn+fgFoAMb+Nv7o/j8BwwKAAAAAxQLYAqm61AKf94MDWQDiAGYAtv+YAW3yYv6DAWD/F/5x/ykBHgCR/h4AKwGhAlQBwv5cBLwDL7rjAdH25QNOAHoADAFt/4IB2vB6/qYA5/5T/tv/+/8c/+f/7P9BAJcCMQA2/zYENAPduYkCFPgUA5D/XgCt//r+kQHk8WL+EgE//9z96/81/1T/r/4tAG4ATQIZAHT/UAM0AyK7agJC9tYC9f8vACcBgwBdAh/y5v7iALv+u/30AOAAzf+DACgArQGNAvYAef9mBGEDBrpNA4P2dgPUAIEBpgDP/yMCmfBQ/gwB7f7W/RsATgAX/34A3ADwAEgCTwAK/xYDqwKsvREET/Z2A2UBGgEMAbH+kQG78vL+1gBY/qn/lv/bANL/jP+lACACVgKtALP+BQKrAvq6EQUE914DLQDPAIEA1/8OASzyr/2OAdz+wP4c/9H/uf9k/1UAyAAwAwoBYf/1Ao8DjLmYA0/2IwQXAWUB8ADn/7UB4fBW/ugBq/4R/0b/rABj/+H+Vv8JAWACvAFc/44DIgK1uT0C4Pe2BIYBvABcAHX/QQEL8nT+CwJe/if/egAlAL7/w/5C/2IB5gKeAlIAdgPYAga6iQJu+GoDnP8tASECRP+fAXryNP+aAtn/J/92/7sBOACl/0sAQQAXAwUAfv9QA9gCS7unA3T1agPq/3oAdv8L/58BxPHw/QsCFgCg/a8ArADfAA7+KABwAkUE7QCR/8UCNAPuu00DbviRBJv+UgEqAgX+IgOX8XP90P8//7f8kf8PApUBjP8sAWIB8AKoAD//YQQ0A4y5AQNn9fED6gCwAcQBEAB0AZfxo/3uAcH+ef77/5cAaP8F/w4BlAEqAo//U/6YA2EDtbk+Azr4agMXAUsAAgG2/9kCT/GM/gsCs/8X/p8A+//s/5v+SwCeAdICbACM//cDYQOAumsD3fZIBE8B6QGBAH3/MQJ98W7+KQKV/i79DP8aAGAAZP+X/+YAUwOjAT//UgS8Ay+6tgO39r4CcAAJANv/SgDoAp3xdP7KAsP/Lf6VAI0AfP+v/o3/dgGSAgUBvf/+AvUB/r1cA0X3zwSyAP4AywB7ACID5PHs/u0Ckv/V/rb/NAC5/0EAjAARAqYCowAU/+ADiQBPviAFbPc7BEMA9ADb/xAAqACa8hT+9AB//r4ACwBOAOf/agCVATcAzgMnABT+nAHqA3C4LwOn9aMGTwL0AAIB8v4GAY3yYf0dAsH+pf6L/9YA5P6g/2D/vAHlAXcB+/9bADQDErkBAyn2tgRaAZ4BbwDH/+IAL/H2/Y4Bmv6l/sf+AACiAJb++/+8AT4C8f9NAaYDNAPduREEt/bMA3sAQgCfAfr+TwGQ8Vz+NQFg/yj+Vv8KAHoA5/9b/8EB0ADKAYP/QQHYAt251ALq9qUCRAJ2AnEBMQDSAiLxBP/KArb+Y/57/wUBfP8KAFv/WAG0AvIBJwCLAmEDqbo9AkL2igaHAs8AywAT/5EBqvHB/U0CAP49/lUA4f/aAKr+yf99APkBCwJNAEQCRQQSudQBkPaKBg0DegDwAOr+LAAN9Ob+FwKE/tv+AAB+/zMA3P5c/rwByAIjAsoAzgIGA0e4LgGn9VII4AJSAZQAu/3xAFT04P4XAWb/Pf/W/2n/tP8eAA8A3gIfAeMBb/9RACICV7ovA9P3VAT1AEkBMQFc/8sBl/Ey/vkBPQAy/9kAp/+TACP/sP/4AcsABQGz/+8AYQOMuVsCrPeFBJEAbALEAcf/xAFY8LD+IwI6/yz/HP8QAOf/uv+N/xgB7wF8AvL/QQMGAwa6xQIR9wAFewAtAQIBoP57AWDybv4RAkj+J/+kAOH/MP+g/kz/+gCIAs8BAf8wAgYDV7oBA1z2UQP1AP4AAgHi/g0CG/Ec/3cBVf+q/uv/sQDB/vH/nP/XALED4wB9ADsEfQK1uVsC6vbPBEMAjQCUAAv/0wGk8c39cQHn/tD+ZQApAWP/tP7F/lcCVgLeATUADwQGA4C61QOq9qgDRAFSAV8BPP+YAS/x/v4FAv3+ef6R/9v/Ev+q/in/rwBbAjcCvAB7A9gC0boBA8T2FgSQ/osBFQE8/8sBt/Fc/iMCP/+q/tL+sv9Z/9f+W//fAZYBigBlALQBjwMSuQED0fZvBS0BZQHgAUT/mAH48YD+6AHn/h794P9OAG8Akf95/3oC/ABAAHgAIgIGA9G6TAKQ9jYHtAI4ALkAv/+SAP30NP+IARz+6/54/m7+7P9QAMD+1AI9AdkB1f+q/7wDqbqYAnb2JQVZAGUB5P+sAOEBS/Am/sQCSP5e/rD/nACnAA//M/9wAnoDfAI//xQEjwMiu+QDg/YgA0QBSQGKAFT/8AFL8Jr/sgBb/4/+EABtAV7/O/7SAFAApwPeAGH/6QPYAnS7pwI49ywDpwARAWYAqP7hAbfxRv87Arj/J/9h//UA8f/r/usAVQBYA2gBZv8bA5oBjLnUAmn2QAbJAGUBAgH6/isBlPJW/l8Biv6U/lz/kgAKAMP+Qv/kAbgB+wCpAJcBRQSputUDK/fWAjgAhADu/+f/iQJ28Xr+FwNj/nT+GwBZALn/FP8p/yMA/wIGAvv/HAUGA1e64wG39iwDnAAjAa8AAADhAVjwzv5HAoQAsP3s/ogA+P60/tP/cQElAt4AIgBxA9gCjLl6A1z2cgZmAjYBHABzADkBMPPQ/0EBHv9O/nv/SQCv/3P/TP9EAYgCLQH/AB0C2AKMudQCqvb+AxcBZwAqAgL/kQG68Nj9oAGPAJT+WgAV/6//r/4oAOEAsAIeAWoAVwQ0A7W5xQLd9rkF1QFxALkAnv+fAQHxtv4XAcb+g/8gAMH/MwDh/oP/UADqAWgBYf+YA48DmLjUAdv1GwZwAff/9//Z/kIA2/Kk/kEBOv8h/0z/g//i/3j/Zf/zAW4BAQLy/5IBYQM7uUwBwfWoCDoDSQGKALb/igF+8/j+LwK2/on+FQBOANAAkf/t/gYDOAGBAaD/AwG8A+q41AJN9bkFIwI2AWP/bf/4ACzyVv6mAbP/n/6m/17/Y/9V/tn+BwIwAzIC6P7YAjQDZLnjAtH2qgTJAJ4BnwF9/6cBAfE4/qwB1/4n/8v/Nf89AJH/2f4hAeYCmQGp/+kDqwKpuk0DxPbDBEMAIwFMAVz/MgHe8eD+vgCi/zj+Yf8KAAoAaf6x/gICNALFAB0APQO8Ay+6egNc9mAEyQAJAN4A4v4OAQLzQ/2aAQP/Y/7kAJj/1/9G/wv/EwFaAbwCfv/VAX0CV7prAyn28QPqALoBOgGg/k8BEvJ0/jsCNP+r/dv/JQBj/7n+IwDwANcCHgF0/7ICYQOAuh8CK/c+BQwCoAACAdn+QAKk8UT+awFQ/2r9bwD2/6//HgDSAGIB9AGtAA4AcQPHAYy58gK39tsEIgHiAEoA+P+1AdHxsP5fAnz/Ev5c/7cAGQBk/nn/xgHNAlkCdP/tAasCErnyAl/3wwTI/0ABXwHy/jkC8fEc/xIBj/72/h4BNf8r/zf/FAB6AlYC2QF0/xQC2AI7uS4BtPWAB4YBtf9j/yP/GwLz82L+mwB//iH/If8lAGoA4v8a/3oCYwDtAbP+8v8GAwa6awTb9W0EFgBJAUwBVP8OAbzvCP7QAR7/aP+3/nP/Nf9a/z3/SQH0AR4Bg//RAd0C07rZAuv2rwTvAOUAswBP/3kBEfJy/uYB4v6R/r3/iADW/2T/zf9aAUkCegHJ/5wCBgOAukwCkvc5A7L/lAHu/7//iQI88T7+KQL9AKD99/63ABf///0AACsBWwJKAMEA4gJ9ArW58gIr97YETwFVAH//df/LAXbxbv5rAdH+1f6/AJwA8/60/Zf/TgErA4sCpP9EArwD0bprA6f1OwSzARwA8AAIAEACs/DO/tYBGf8n/9v/8P89AG7/QQBJAbACcgEd/5AC6gPduZgCUvdUBMkAGgGBAG/+0wCU8vD99AAT/9v+If+8/3f/pf2D/9cAwANUAe3+CAN9AmS5tgKF9wAFWQDpAUwBb/5sAbfxGv5qAlD/8f4LAHP/Wf8T/kL/HgCiA/IAGf9jAzQDV7p6Azj3jwMLAHEA5wBM/xUBU/I6/00CSv8o/qL+ywAAAAn+0gAFANMDxQAFAOIE2AK1uWn/TfUDC5MESwB//8n+SQDA9Q7+EQI6/4T+WP6I/1sAh/5D/kwD7wH8Aoj/hgCrAhK5awNc9gMGLgLFAOcAG///ADHwjP7KAY/+HP/b/x8BXv8s/u3+vAEwAyMBPwCJAz8BxbtdBV/30gX2AREBgQBO/v4BwfIa/k0Bl/2l/kAAggFJAUb+aAF6Anb/mgLB/zUABgPduYgBTfWqCQIEov+//7v90wCr89j9IwIG/k3/+QCNAFYAKABE/SkDE//FAMEAq/z1Aam6WwF5994FIwJnAKYAJv5tANXytv7W/yT/ef77/8YBTADE/53+AgIoALwBQwDAAFACnLsQAmf1dwgkBHEAigDy/iwAV/OR/VkCov9j/18AGgAFAF//lP34Ae0A2QGb/4YA2ALduRAB8/TNCE8C4gB//6j+qACl86T+agK+/wb/AACY/+z/PADJ/4oBdAJtAgoADAHYAi+6mAKD9soHcQLyAdL/qP7FAB31/P2IAeL+Xv6X/kkB4v/7/u79wAJ4AR4CIgBGAeQAdLsCBIX3KAZ7ANQC1wET/+EB+PHg/jsBfwCJ/6v/5v+G//b+9v/eAhwDWQEn/+kBBgNXusUBZ/UNCuEDzwA3ACb+VwBR9eD+/wHt/lL/fwAqACkA8f+i/iUCWgEBApv/5f59Ake4agHz9JIJUANVALb/ev34AAP1BP/KAI/+N//Q/1MBTgHd/9D9SAIeAJ4CUgDe/30CcLiIARn1IwlxA3oAWv/i/qAAaPTy/lMBFv6P/mb/nf+sAHkA2f5/AikBGQIiADT+mgEGuj0BafbjB78COACt/wX+FgB19C7/NQLO/5r+SgDlAP0AVQCd/ioCIwDPAcEAKP80A2S5xQLz9EgJkwMAAIj/Z/5fAJn19v2gAi//qf+PAHj/1QCIAHr+zwLI/pUCkf/J/qsCErkuAjb21we0AzgArwDU/bD/lfRE/poCmv7f/1oARABqAIz/Ff/KAm0AaAHC/rr+FwSsvfH/xvdWBQwCoAC5ADkAbQC59Zr/1gBm/7MA+QAfAA8A+/4+/twAif/GAqr+y/9QAiK7PwVP9q0FnACUASUAV/5sAQLztf0XAQP/xf67/2MA5/8A/+L/BwL2//IBJ/9a/jQD0bogBCn2rQVaAQcB7v+u/8sB2/LC/n0BDv/9/K3+KgDs//YA5/80ArcA7QDt/xf+xwG1ufICNvY+BacAXAEs/yb+zAC/85j+OwJK/9v+hQAVAPb/+/7t/rECtv+x/iL/BPy8A2S5TQOS9xYEhf/PAMsArv/LAb7x8P0AAXb/2/52/zkAm//TACgAygIpAeL/AAD9/qAEL7o+BKf1mwNwAAAALP8V/oIBzPMU/tAAvv32/m8AdP4mAWT/FABuA3gB4wJ6/oj9YQMSuRAD4PcABVoB2AD+/p7/4QEs8sL+4gE9/o/+IACS/04BdAF0/0gCngDPAIP/Uf4XBMW7SwDd9hcJyQHk/wwBd/5PARP0lfyz/+r9LP/fAFkAkf9B/lH/KQP1/k8BNv8uAVACW73jArf2YwUYA4//Wv+N/58BmPMC/tAC+/3V/jb/jQAZAJH/wP4WAowBLQLnANwABgOYuGoCg/ZWBUQBfP8cANT9egJT8uT9fAI//6X9tv8fAUwAaf8ZAHEBVABUATr/ZP5hA3S7iQPR9kgEhgC8AJQAiv2nAVnyOv8pAbv+J/9/AMf+8f/J/9n+hAJPAOMA3v+I/TQDR7hcAw/2GQW+Aff/JQCW/5kAEvLN/Y4Bq/6v/if/rAA6AboAmf2fBHIAlAF0/z7+UAJwuNUEdvYZBZz/pwG5AHL9vgAc80/9uAEv/0L/RQDn/dAAKAB5/7ECTwBZAXn/3v3qAwa6tgLO9SUFLQC6AdQA3P10AT/ymP6hAFv/SP52//b/uwBu/0z/BwLn/3YAEP6p/RcEjLkvA0/2CgSGABEB5P8F/jkBgPLI/rgAE/+f/t8AaACg/7oA7f6AAQAAbQHt/k//jwMSudQBX/fPBKf/zwC5AAX+XQL+8eb+fQGt/yj+7P7m/38Am/+qAG4DQADeAKkACf40Azu5iQNP9jEFFgCzAPIBFf7iAB/y9v2DAVP+if4QAI0AIwBQAFH/wwNAAB4CMAAt/eoDErk+A1L3zwSRAOsAHAApAOkAmPOq/tYBBgAG/43+Wv7x/+f/W/9SAj0BQAFIADL/YQOYuPMDafZyBloCEQHCAFn9ggGa8uD+XwG7AOb+FQD7/wIBlv/8/p0C2gDZAfb/Gv1QAle61AI6+HsF3//rAMsAM/+w/+bzUv+bAKL/Lf7Q/7cAPQAZAOEA5AGBAEABFP/s/bwDtbnzA/r3ewXqAPQAFQFZ/cQBpPEs/k0C3P4rAJb/aAD7/7UAvgAGA9P/7P9qAB0AUAKMuT4DbPclBUMAXAGI/8//ZQFm8rX9cQBm/x79hv9oAMsAagCbAIQCxgCyAUX+wf0GAwa6IAT39uUDev6Z/18Bff/LAUbymP7uAaD+5/3y/gUBr//xABQA6QEeAKgAYABp/tgCErlcAxz20gXfAI0ANwC5/ukA6/E9/fkBpf6Q/QAAaAD7AUv/Kf+lA8D/TwCD//H9RQSpumsDqvY+Bd///gCKAMP9rgEn9BP9awDi/nj/pv/LACMAugDJ/0MCQADtAGb/iP/qA925PgO09QAFnP+1/xIANv4UAnPyAv4vAvj+U/7G/4gAbQGrAeEA3gKUABkBlv9R/qsCcLinA3b2zwRO/5n/wgDB/sQBEvJP/QUCW//7/m8A9QAPABkApv9VA7b/QQIx/x//2AI7uQIE0faeBL4A1gF2/2X/mAHR8T7+OwE//4r91/7gAOwB4v8L/8MD8gCPAPb/hv4GAxK5EQSB9cUF6v84ADEBPv6fAXbxIv+IATr/n/7Q/+v/AABGAFL+uwK7/6MAdP9D/gYDZLkRBFz2OwQMAc8ADgIu/vgAwfKA/vMCq/4X/vD/8ABlAFD/dP84A4YABQFlAdn9YQO1uT4EwfXDBKf/EQHCAGH98AGH8ur9AAFr/9v+m/8pAbz+jP/i/5MCMQCK/73+qv9FBN25xgSF90oFN/9SAVMA4v62ACzygP6aATT/FgCb/27/QgC6/6UAjAP6/rsAuP69/6sCR7jVBEL2kQRwAVwB2//i/ooBXfNc/qwBov+v/roAzP96ADIAKAB/Arb/1P/V/wL/NAOYuOMC3fZvBRb/2v92/9z9SAHi8hr+iAFIAE7+5f/w/0IAZQD7/xUDov9ZAJv+Pv5hAxK51QNP9vQE1AAvAGYAwf7EAc7yzv6mARn/pf1W/04AIwAUABD/hAIh//IBAACB/lACO7kRBN32DwZlAdH/LgC5/vcBGPIC/h0Cxv5H/9f+QwEKAEv/lgB/AvIArQGk/7/+NAM7ubYD0fa0A7IAQgAxAR3+QAIJ85j+1gEhAK/+IADR/5v/4gA8AMAC5ACZAMf+oP0XBGS5pwOQ9vQEev7iAMb+Tv4HADzxCP5HAc79f/56AGgARAEKACT/1QFkAfH/Bf/j/zQDV7pNBJ32ngQ4AGUBLgCY/iQBUPMC/l8BA/9H/+v/fQAPAGABnP+MAyv/hQAj/kr/NANwuE0EQPWRBMj/SwAuALH+pgL586P9KQKP/hL+NQAPAb4BKAAeAHUCFABFAAUAEwC8Azu55APB9TsEFv8o/7b/b/4OAT/yDv6aAV7+SP4X/yQBLgDr/nn/uQMUANn/zwDc/jQDcLi2A9H2AAWyAC0B8ABt/10CU/I+/gwBNP8i/kQBFQDuAHP/yv6MAw8A7QAx/7P9NAMSubYDEffMAy0AOACI/1/+nwIA9D7++QFI/tX+FQAAAP0AjQAPAJgC9v8jAR0APv7qA1e6mQRf948D1QLyAZ0AHf6YAWH0kv7/AS//iv3KAHT+kf+IAQUA3wG6/s8BuP8r/rwDtbm2A5D2LwSGAUABbP/q/iQBSvPg/mUBU/7h/SH/ogByAbX/ggAuAwYBdwFIAML/qwLBuKgEafZ5BEQBNgHCAF/+oADB8m7+RwIAAFn+Ef8qALEA3f8z/2kDBP/eAewAj/6rAt25mQSQ9sMEQwDPANv/mP6nAavz7P59AQ7/Q/5W/0MB+/+NAEsA4wJeAMoAa//E/qsCO7lbAoP2tgTJAXoAbwAd/m0A1fIa/ogBaf6l/qv/fQAZALD/+/91At3/iv8rAIb+fQKYuLYCnfaUBUMASQFBACP/FQGy86r+EQI//9X+FQDRAGoAkf99ABgEMQBKACcAPv68A5i4tgMe95EEZP9xAJYBmP6QAsTxVv4GAbj/uf+VAAoAwQD7/97+TQKn/8UAYf/o/fUB3bkBAvX1OQgCBGcA0v8F/sUA8PRK/ikCiv5q/Tb/g/9RAJv/OP8EAa0AGQL3/ob+YQPFuy0AtPW7BnEDQAG5AF/+Z/9O9NT+XwF5/gAA0P8A//gAKP89/zoBmwGQArwAbgDHAQa64gBC9hQIFwJxAIQB2f7FAGrz+P5NAqL/Tf+m/xoA5/8x/kP+nQLaALH/0f3YAKsCV7rTACn2gwhbA6AAXAC5/isBe/Q+/sQBCP/h/ab/6//x/0H/G/7oAm4BJAOu/yT/2AJ8twABmvUtCMoC6wB0Auz9pwEj80D/AABm/2cAqgA/AKX/S/+1/xYCywDyAQAAqABQAle6PQIc9igGtAMHAW8ARv4yAb/zjP47AZL/+//l/5j/CgAoACH9igGCAcECiP9A/+QAZ7zFAfP0qAipA2cAeACo/m0AzPO7/egAJwBt/zH/AAAKAC0AYP80AkUABgKg/5QAIgLduR8BzPQgCFADQgDZ/pb/xQBO9NT+vgFTAGj/HQJtAfMATAH3/vICawNoAQQBGwEGA/q6WwEc9kMHIwOZ/6YAmP75/9b0Av47Auf+6v8LAKf/VgBp/+P+1QGuAcECuP+eAKsC0bryAWz3aAeSAs8ALgBv/uIA+fNQ/rIBzP4y/wUA8ABo/yP/hP7pAccBlQKD/24A2AJLu5cAgfVFCA0DlgASAJMAvv8G9G39WQJm/40A0P/m/r7/Rv9g/3sBOAFxAK/+vQHYAnS70wAr968GfAMaAZ0AHf5eAZn1/v4vAZL/tf4FALz/r/8K/7b+jgLkAHIC0P7e/xcEtbmXAMH1RQiIA7wAFQF3/uIAR/R8/4gC3P7s/TAA5v/s/1D/yv6YAl4AxgETAFj/FwR0u0wCTfWlB9UCvv8SAFf+HAGP9ED/EQJV/3/+1v/h/1YADwAM/lICFQHtAZEAjf/qA4y58QCB9aUHDALFAIEAV/6vAJ7zbv4AAY/+Wf6t/vD/nQAZALv+0gOHAfIBSf8wAKsCBrpbAIP2agg6BNr/bwDy/nsBE/Ro/soBQv4d/gf/XgAUAJb+a/4HAkEBAAGHAE//6gMvurYCPvSDCA0Dq/+UAET//wC78jj+6AAI/zL/q/9oADgADwCJ/lgBVQFsAGUAVgB9At250wDz9F4IUAO+/xD/kP4cAcXzRP6+AU3+1f4wADQA5ADm/mj8wAIRAosCjACBAH0CtbkfAUL2VAmeA1UAEgAF/isB0vPm/u4BOv9tAAQBaAF/ADH+C/9DAocBwQEn/6MAvAPuuy4CufeWBg0D7f/3/yb+DgHv8t38AAGP/hz/WgDBANUC0fwM/n0DFQFFAZEAZQDqA0u7iAGa9fkG7APR/28A2f4GAYvz9v1NAiz+F/+w/+AARf8n/p79cwPvASgCTQHo/1AC3blbAEL2jwh8AoQAY/8r/0kAR/T2/awBgf/g/lUAsQCTAFX/xf79AR8BrQEFALYAfQJ0u9MAp/WqCRcCLwAAANT93P+e80b/ggLn/rD92/8pAZgAyf+F/SIEjwAQAzQBAADHAdW9AAFh+LQDAQFcARcCkwD2AiLxav8jAYH9pf7i/kMBgQHm/QH/IAI1AwECCQGFBeQArL3EAMb32wR7AGcALgCm/+IAI/Ni/uIAov1e/kUAwf9qANj/BAEeAFkEtwFDAT0FNAP+vUwCivljBU8BvABcAMUDkQGd9tL9RwIvAV3/kPynAMP/8P0FAOL/xANyAQ4AjgN9Ahq/lwHA+jYCyQA9Ag4CaAFHAhP0vP6yAef+5/0R/+UA7P9L/osBdP8FBIoAKwBkBbwDMr3xAPz4jwP1AGcAeADdAGQCYPJe/+gA2f/L/Uz/NAHG/qD+WQGlAHUDjwCM/6IFYQOsveIAvPiRBFkAvv8nAef/ewFX88j+dwE3/hf+B/9JAbz++/6//7QAHgSKAYwADQX1AQHBlwCA+nQCvgC1/9QAzQCYAaHyvP6CAoH/Df54/lMBuf8j/58Btf9dAzsABAE0BX0CNsB5Adr6mwMLAG8BAgFzACMCzvKe/rgBl/+Z/3v/fv/+/hT/AADf/g0DcQBXAG8EqwLlvx8BJfqlAmUBbwGpAe0AQQHb8pj+cQHf/+r/HP80Aa//Wv8SAkz/kwNxAEgAUAU/AWu/4wHV+IwCFgBlAZQATwHKAlnyu/1qAtn/Y/8qAOb/rP5k/vAAQQBjBE8Awf+bBjQDEcOW/of90QDq/0kBlABoAU4CW/T+/iMCJ/4i/pb/6wDn/9z+qQH2/5QELQJ0ADsG2AKkwUr9KvzgAYYAxQDCAOsB6AKr82f9EgHD/xf+5/6mAen+jP7IAM0AbQStAfv/nQWrApjCHv+R/EAB9wKwAToB6wG9AU70qv5BAor+U/4LAAAAm/9G/tsBFACEA20BHAEgBccBEcMA/5786gCdAQcBywCpARsC8PSq/kcBIQB5/hD8jf8AANj/rwAHAm0EQAFgAPoE9QGDx2j9sP4xAIcCQgAxAeACKgLW9J7+iQCi/3T+of8fAVT/Dv7n/y7/dwSUAQkBigWrAnvBWv43/IwCqAFAAVMApAANAr/z+P5fAlX/wf2G/1MAIwBt/aUALQDLBG0BKwALBmEDHsLD/ZH8HgIBAngBDAGTANMBLfQO/v8Bov9//kj+HwF1/jL/4AFuAIUEHgCuAPgFvAPMwS3/EPxFA+sBSwCvALIBngNk81D+DAEZ/XIA9f9+/9X+Hv/DAOf/NgTUAQUA4gTHASrBHv/s/E8CDAE2AakBdgLCA2Tzwv6IATT/j/74/bf/A/9p/sIByAAQBXsAZQDBBFACpMH//YX8+wIBAWUBywD7AWMD7fXy/soAFgAz/nH/vP+JAHj/CgDn/zADowAhARkEYQNGwmn+Bv3qAEQBhv9DAboB6AJ381j/lAHn/tz9p/4kAWb+m/2VAVj+BQRn/9D/IwZQAtnAxP/0+lsC1QFxALkAHgF6AjT0qf2+AW7+n/73/rz/GQCg/1kBhwBPBLsAm//IBQYDQ7+mAP/5CAOyAAcBOgGu/0YDYPKe/ikDVf+//+v/zP/a/nj+9QCRAJoFgQEYAaIFFwTxvkwBPfkRAnAALQF4AM0ArgEL8iz+XwLO/a/+a/+8AFn/Gf/HAaH/ywTtAJb/8QQXBLDA1AIl+sUA6f6bAsn/6wEGAhbzPv7zAin/p/s8/5wAIwC0/v0CGv+UBAoB2f/BBMcBX8AuAZr6+wLUAKcBbwCJAeACmvJM/x0Ckv2h/Lz+ywC0/2j9/wDwANAEJwDk/tQGNANrv6X/2PkUA3r/OADpAboBVgLZ86r+6AF8/zf/J/8AAIv/Dv5kAFv/FAQAAR0APgcGAwHBagBM+uMCvgAtASUAIQB0AVDzo/3KAfv9qv5vABUAegB9/93/DwAUBC0C3/7/BGEDiMDE/3X7ygJaAXgBqQG6AYkCzvL+/n0BRf8t/t8A5QA1/wD/2P9JAXADRQBgAA0FRQQBwR4ApvrWAkMA5P/LALwAXgGU8kr+IwK+/9v+PP/w/6D/3P4NAhMB7QQxAN7/ugWPA9nAPABo++MCIgE2AaYAkQHLAVfzmP4XArj98f5G/30Agf8i/m0BMgDZBLsAHQAaBlACpMHFAUz6pQL1/wkAuQC0ANoBi/MQ/5UArf9z/5L+1/0jAIz+hwB5/7YDsQDQ/yoFNAOIwLUApPnUAdQAQgDk//UAFALb8pj+KQK7AI/+Rv+mAWAAw/2aAUsA4gOx/37/jAQGA9nALQAb+3QCsgCUAbkArACuAfzybv5rAfX/OP4AAGgALgBB/9P/OgGsAxQBoP8VBiICAcFLACj77AH1/0kBjwKkAPcBYfQQ/0EBdP66/hz/cwCW/3j/cwDE/90DFALZ/0IFfQKUv7X/gPogAwwB/gD3/4MASAEw84D+WQKz/zj+0P9jAVn/bv/wAIwAkwMxAJH/jAYGA0O/0wCa+oMDIf8mAGECxAAGAnv0EP+OAer9y/6b/7sBLgBp/+sAyABPBHYA5P7/BGEDb8IfAWj74wIBAQ4CYQKTAJIAzPMeAGsB/f54/xH/kgCL/0v/CQEEAVgDDwBh/3kEjwPAwi4BePyMAi4C8gHpAaQAegKe80r+vgID/8X+y//1ANUAyP54AMn/6ASx/lL/xQSrAjbAxQFo+8oCp//PAGgBagD3Ae/y8P2+Aer/Bv8VAMf/d/+5/koB8v4nBIoBO/4TBxcEY8NMATX7lgF7AKAAsgG8AHsBW/SF/ZoDJP8s/y3+JQB1/gn+6gHT/8kDHgCpAGgFmgF3vh4AzfoUA2UBcQBWAdUAcwLF8xT+IwFx/+z9J//7/4v/Iv5UAdIAEAWKAKX+eQZhAzrD0v4O++ABOQIX/tcBgQFHAoX1GABBAer/If/S/hAAHgAJ/hMBrwDGBJUCtwAXBSICNsAA//b7VATI/wkAIwNgAQ4Bh/IE/+ECa/2J/rX8LgKaAX4ABAE4/zsE7QGaAC8FjwNDvw8Ar/iKAer/oAAMAYkBDQIJ86P9lAHf/3T+8v7C/j//tP3RAav/eAWU/woAFQYiApS/0wCk+a8BIQD0AJ8BoQGtAmTzqv4XAqAAN/+C/gb/vv8y/5sAy/7dA8oAEwBMBVACf8RZ/PP/Iv+dAdr/igCsAEACovRi/gABhP4+/Vb/AP89AFAA9v/s//YD7P/y/0wFBgMFxJb+if4PAZICyv4+/yv/9gJB9D7+mgLa/eD+tv85AJv/7P+UApYA0wNeARMA0gV9AqjEpf6h/VsCDAItAcIAYAFHAsL0Iv8RAicA6/5x/y8AA/8j//4BSwASA1ACef9kBasCe8HT//b70QBaAesAaAH7AWQCE/TI/sQBZv/q/xAAt/9r/kb+bgB0/w8EWQCu/3QE2ALAwlr+RPxxAQAAlAFfASEAnwFk89r+xAAZ/3/+F/+XAcb+Nv4YAUYA9gNPAWH/nwTYAm/CS/7I/dQB3wCpAN4A1QBlAa/0Mv7zAQj/mv5lAIcBaP8T/vAA8AA/AwAA7f9yBQYDHsI8/937+QGnAN8B6QGJAZAC8/Pk/dwBCwDL/rD/UwCy/m396wDrAO0ENgBvAJoE2AJDv1r/j/ssA73/2ACBAKkBEwMj8979pgLJ/br+vP7RAJH/ZQAdAbQAjQIjASz+yAM0A1/AAP9b+4wC9QBcAdv/xAC0Ap7z4P6mAKX+Y/5R/+AARf/T/9YBNwAFBOz/iP44BTQDwMLw/fn8cQGyAIEBXwHNAHoCiPRM/1MAf/54/3v/twBe/7//+QGw/48EtgD7/wIGNANjwwAAnvxZAZ0BswBoAX4CXAOE8+D+fQE//4P/7P6xAbf+lv5yAVH/IgQUAd7/xQSrAu3FWv5J/m8ATv/I/9v/gQF5A2j0Sf2n/zIAdP5FAG0BpwBk/+UBUf9FBAAB7f9CBTQD4MYP/3r9tv/T//QAsgG8AF4BAfap/UEBIQBj//kAHwHk/i3/+QGS/74C+wDy/wQFBgNGwh4A7PxxAS4CSwBvAAMCpgKe827+xAEW/m7+HP8PAdX+Cv9PAd3/ZwNZAW//kwUXBN3D//1r/McBWQCEALkAMQANAo/0jP59AdT/Bv/Q/9b/5P54/3IB1f7TA8YBzwDKBDQDqMSl/yL+wP7JAIQAZgChAdoBdfTk/Y4Ch/+U/rb/9QDs/yj/ZwIUAFgDBQBE/0wFYQM2wGn/KvwIAwEBeAExATcBlwJq85H9FwJe/gf+5f+HAQoAeP8dAW4AjwQAAX7/5AOrAvG+TAEB+1kBAADdAlYBeAEpA+/yhv6+Amv/MAFZ/Y0Ap/6+/rkAR//YA2MAH/2aBEUEa79MAnD51AF6/hEBeAC0AAwDc/Lo/5oCq/6D/1z/4AGJANz8cwBSAncELQJ1/VgGBgO8v6X/ZvrHAXr/GgFfAYMAiQKL86T+uAEh/rX+LP+xAIH/Wv6VASH+IQNFAJoAlgZhA6jEDv6h/YoBkgHPAG8AbgIUAqL0XP4pAYf/9/12/4wBcv/7/p8B/QF7BN4BUgA7BAYD0MRo/dT9KgIXAY0AOgHaAcUA8PTAAHEBzP4o/gz/XQG+/0H/eACD/yIEcgJqAFAFKAVuzP/8NACM/SMCEwBmAHsAkQFc9u7/DAFr/0f/wv6S//b/lwCm/2//fwP7ABgAewPNBI/Gw/5J/pQAhgHFAB4BkwAUAkf0Gv41AZoAy/6G/+b/Qv60/kUBYP+cArYAm/+ABWEDwMKl/Z78HgI4AYEBaAG3Ak4CxfMu/xcB0f7L/WL+x/5e/6D/KAA/ARUFbQFw/r8FqwIewlr+HfxnAoYBXAFMAakBEwPS84b+dwET/1n+4v5uABkAv/+9AY8BJwQPAecAogVQAojAPP/Q+08C1ABAAYQBhgK0A8n0Cv8MAPX9Xv4AAJIAUQAU/5UBav/yBGMACQEEBSICKsGl/QP8fgFEAcUAFQEMAlwDPfPC/pQBOv/h/Sf/hwG0//v+1wC5ADMF9wEi/5oENAOLww//U/3RANQAc/8MATQC9gKE8xP9UwLM/kABjf5U/n8A3P7J//gBagKZATr/VwSgBC7E//yc+4oBFwETADoBPQKtAqb16P+sATf+uv7IAe8B5/1z/ygAJgGMBZ4CIQHIA30C6cKl/cX8igHUAMUATAEcAtgDi/Op/fMBOv/W/TUAHgI9AFD/hwDSAFkEWQHo/60ENAO0w4f+q/zqAIYBiwGNAWABRwLf8zT/sgFuAJr+zP4+Afb/D//O/1oA3AKFAKQAqQSPAy7EDv4I/uoAZQGnAR4BzQCtAq/0hv7c/wsAHP8z/rP9fwB9/woAl/9KBE8BZv8xBn0CX8CW/178EQLUAOT/ZgCvAtkCV/OY/tYA1/7R/UH/bQFt//v+RQF+/7IEowGv/jgFPwFrvzwATvv5AYX/ov+2/80AywGl87L/dwEO/ff9Af/GAXoAtP6LAfAALgUUAlj+QgUGA1/ALQDa+uUDTwKEABUBpABWAm70Mv7uAdz+2/7g/1MAIwAn/ssCVQDiAxkB+/8XBdgCoL4PAOL4XgMMAnEAQwHw/zkCiPQ9/eIBtv49/kQBJAGTAFn9oADBAawDHgHBAG8EEQGEvR8BR/hRAy4DXAE6AZb/mAEy8gr/mgG7/hf/E/6i/3oAlv+bAL//HAPeALwAfgR9AuG8mAIw+Y8DcAHWAR4BgwDvAnry+P53ASH+f/6vAFMAXv/6/U8B7P+IAnIB1f8eBjQDd761/zD52QMhAN0CQwGF/04C8fEC/qEA9f13AHoA8ACl/5H+vQG3AS4F3gCpADYEfQJPvvEAyPheA74ASQGWARkAGgS/8wr/0AGV/tX+WP6I/tf/I/8oAAoA2wVeAGv/JgeaARq/egLi+JEETwGBAY0BWAFzAubzvP7oAVD/y/6j/W7/a/5z/zoC3ACUBBQBfQCDBiIC2cCH/4D6gAItAFUAfQK6AUcCdfSF/eIB4v4M/8QAkgES/wX/q/+UAcsEYwK4/4oFqwLVvcUBZvrxA1oBJgBoAd//FALs8wT/3ACM/xf+HP8FAFEAbv8yANcAFAT8AYcAtwR9AqC+LgHy+WcCnABg/9QArACXAnHzaP7bAkX/3P2PAFMAhAAU/zIAxgGABB4B+wBMBfUBhL0fA274qAO+APQAigBYAQUDkfPm/moC5f0s/xUAWAHn/6D+3f+qANAE7QA1AAkFqwJ3vtMAWfr7AlkAOACt/+sBXAO78lb+XwIZ/1P+Uf+NADj+jP5PAXn/hQQ2AJH/ggQiAj+8PQL8+AgDvgE2AYEAYAHKAj/yqv5BAjL+sP1R/5IAWwAZ/9cAjwFwA2MBmgA4BVAC8b4fAQv6dgO+AUABAAC//1YCgvRi/gYB+v/W/RQBXQH+/lX+OwFfAAAEowE2/xcFqwLFuz0C0/d5BCIBBwH3/7QAmAH18v7+6AFN/kP+kf9dAcP/Hf5uABgBbQRoATr/4gRQArm80wBw+YMDyQAtAakB3/+QAqrxEP+4AWv/M/6J/Z3/Xv/h/gUAaQBnA6MC4/91BjQDZ7zjAdj5RQOGAZYA3gBqACkD8/OA/kcCN/55/loAywAN/zv+MQEEAeYC1ABqAJMFWwBDv6YAJfpRA5EAeAEOAtIBBgJQ85L+mgLX/vf9FQDbAHr+c/7XACsBPAVFAQ4APQUiAtG64wFF90UDqAEjAbIBKQDvAgXyDv4dAiT/6/41AMsA3/6q/pL/Vv8LBRkCRP9QBVACU8FLAOf6jwO+ADYBXwGTAPcBUPMQ/+IBov9nAJb/jAHi/3j/hwBpACQFLQH8/pMF2AJDv0wCpPkgA4YAngE6AU8BmAFG8q/9WQGl/nT+pAAlAJv///0UAIIAYwR2AJ8AWgWrAl/A4v9O+4MDC/8cAJkCugGIA0rzoP8SAdf+WP/J/bL+BQCg/zEBrQHXAiwAsgCKBdgCsMB5AcD6YAQs/4EBegE5ADkC/PJi/gsCh/8X/yoABQHn/0b+0gA6AQAEGQGW/3cFBgMKvfH/6fuAAmQAlAE6AQYBRQTb8kD/vQMkAQL+VfzBAIb/KAA5Ay8CwAOPADr/QgX1AU++4wEB+7QDhf9AAdL/4wHSAjT05v4LAin9GwBFAFgBWf9F/foA8wHxAywAkf8JBX0Cb8KW/vb7uQBaAc8A3gDdADkChPO2/kEBqP9d/7f+Rf1t/2n+9QC//ycEVAEAAEQEUAIixf/8h/0RApMDNgEFAlMDwgN49c7+7gFF/xH//P4Q/2AApf6UAigATgOFAEgBkQQGAyrBiABu+PkB9P7+AIEAAv//AF3zNgBTAeL8jPt8AtL++//h/bQAzQDOBzcCtwAaCLwDBrp5AY71tAiTAzgA2/9M/+kAv/Py/rgAvv/A/ob/ogD2/xn/Af/IA2gAfALo/4j/vAMGui4Bg/a0CKgC9AAVAfT9zAA09Ar/XwG4/9D+y//H/6D/qv4R/hADZAFQAucAr/9hAwa6agFa9ZkHAgS1/8n/hf9eAT3zUP6aAav+R//Q/14Avv9k/2H+LgOuAbcC9v/7/2EDtblMAtv1zwmIA0kB7v82/hwBOvTC/qYBDv+e/38ADwH2/4L/2f4LA9oA7QH7/4sAFwQ7ueIAKfa5Ci4DUgEuAPL+4gAN9N796ADc/kEA3P6i/ykAsP9S/kwDaAAjAfP9uv4YDAro1wiaBXP43v7YAGYAZf8D/WD+hABZAcb86QByAsEByP+q/qUAXPtAAI7+GAAH/x4Pu/49AowKsfgvBGcAiP/u+Sv4fv/K/zsABvwdBDkBqfyR/9P/jf/0/az/AQJgASIA8A5q/h8DIwkg+S4CO//G/qf7vPmL/34AXwCP/KsDIQM5ASb/af8z/3b+hgDd/zABev9MD5/9LwWzCl354AE4ALb/lfys+wP/xP8AAJr8lQNTAUr+WwAaAbX/2/3oAOgBGf/N/qcPUQAuAsoJwPmSAqL/tv++/Df7kv96/tb/7fwPAV8Ajv4AADb+4QCe/g8AmQAmAVEA8A4x/LcF1wn9+bQC0/4s/9j7E/tx/zT/RwA9/GUDHgGZ/c3/MgDj/qT9wQDKAAUAQwBuEXEEiwfWE7v3EAiw/XH95fku9QoBev64ADL6uwSAA27/7P9B/0oBe/5PAIAAQgOg/1wIPdBuCSz9OPkr/rABdAKLABQCF/q+//oAzgF3Adb/1/6b/90AxgId/Qn/xPyM/0z+ihCKAkAIiBPK+M0H0/6D/ZH6YfV7AGr/QQGl/AEF4wE//wIBnACD/xP9KAA3ASEBFgEBCKLVHwMq/HT9hgCnAXEBD/0PALH4pv8XAZr+pP8UAeAAZQA8AG//zv+PAGL/xv8PAg0O8fMgBDIKsfidAV4Arf+6+iP5//1w/7IAP/11A+kAk/5HAFsASwBA/Un/yv+fAFsARgwK6LcFhQdY9zoDEwAQ/778gPtZ/ND/oQCw/FoDRQD2/R4AiABq/9z8FADA/7cA+/9uEbMCIQegEkz3cwbA/s/+T/cg9PAA4v+mAHT6AQU1BLEA7v5bAJsA4fxUALIBIAMYAEYMT+n1CdAG/fmy/+3/dv/J/i79pP1A/wwAlfxrAtkAef6v//D+bQGa/VP/WP4s/+X+Vw2n+eQDDgbl+VoCuAKD/ST7/PvM/xr+JACV/l8Dov6NAIEBIwBv/zj8dwBn/tgBjf+4ENT8mAL+CTj5kgJz/zoBL/rE+Xj/rP98Apf9vQE3AsL+1//I/Q4BWf1x/3EAcwGeAIoQ5P6YAzwJyvj2ARMAdv+H+9L5cf8MAJUAq/xQArADPwBP/27/MgA9/GMAWQGR/2AATA/H/R8DEQdd+Z4DEwAVAaX8Rfzp/rb+WQAv+94BSQFjAKcAff/9/dIAzP1eAZoAev/DDhX7twQvCaf5ZgIJAEf/Wf0T++X9mv8YAAb8RAMmA8YAJv/sAEYAEP99ATH/y/9uAJUOs/heCMYSR/VcBUb+ev0/+mn0UgG8/lkB3/sBBUkByP25/9z+5gAf/MX/mQDYAYP9Og4AAMYEBBJJ9lwF1f2q+jz4AvU9/87+awDl98UFrALC/k4BugD7/2D8Z//jAvUB4/2EDUb3TwfMD2L2ngPO/E7+c/mA837/Cv/5AST5pwFx/1T+k/6C/zj/p/voAAEEVgLJAIoQEfhsBcoOpfhmAyH++fy0+cX3AAD+/qf/qPn5ARf/Ef1K/xn/Gv9U/cEAgAANA+8AAhAZ/nwHUBHR9kYFiv1C/UL5svTDAHr+/wJx+9cDAQOP/DX/jQCN/7H7IAK8AZQCBwGyDdj1EwgwFHj1AwUM/w/7r/gf9d0ASv7oARb6ZQOkABD/gf+hALgBiPyPALEAxQK8/XkPvwHyAh4SjPPtBR7/g/0T+Obzcf9k/y8BIfonBV8Ejf9M/jwAOP+Q/ef/YwE0AaX/1A9y+owJrxNM9xoGt/5Z+1L5WvU1AoL/AP/a+UME0wHh/lYANvwEAcf9fACx/xIDGADDDuHxjAktCPv4FgC1/xwA1vyy/LL/TP9BAPL8hgKaAEr+7v7Y/xgBLvzfAGgBpADL/w0OZvsDBsgIzPkjA4QAv/9T/FT8xv9IAEj+jP2iASgCAP+b/5cBJwHP+7gB5/7B/yYAww74+U0E+QdR+coCq//Z/oL9wvu//9z/4gBF+70BsQLgAAoA4v9zAOj+QAC7/m8APgC9C5jt9grQBqr6cAATAC4ABf6V/KT9PACV/8H8RANrA7cAVgBCAesAQv8KAKL/Iv+UAMgJCugfAYz/gvlOACYA3gDy/gH/af1q/6wA1P9XAEH/Nf/B/r//pQBH/wYBRf8d/8f/8A6KAqcCawdF+ZMEKP8JAFj6Xfrv/qb/3P/P+6wCKwONAPb/3f/DAD3/u/87APb/fQA6DgnymwluCNj5hgFX/yL///w3/P/9+P70ALD8SgJCAvv/9v+W/7MBufwLARkA1ABs/0wPywAfAy8JavnhAwcBrf9Q+uH5Fv8IASr/1/xTBB0Cfv4D/x8DnP+3/ioCzwC7Afn+ZwZx2ZcA2vpqA0QC5P/UACL8t//6+pL+0AAn/lwAfgE5AJ3+bwAa//H/AQHPAOMA2ADeBQjRPAAH+MwDwAS1/xwAZ/6RAYT43gA7AKj9WP/4AQ8Chv9qAM/+uQAZAHv/zP4YALcIbODxAHr9LP57AUsAAAD0/WH+i/ru/wABgf9HAAH/b/0PAAX/Pf9fAPIAVAAOAEQCfgql4jAHrQL29tP+swD5ABX+7fyB/nIAUwDG/AUBPgFDAcj/3QAAALz+MQCA/8b/PP+PC1UDDv5kBHb5iQXYAIj/FPsa+9P/wAAe/yn9rALYAXT+3/5CAUL/EP/P/xj/EwCD//wMUQDh/WIDNvjWBE3/uQDz+tn6iABoAbn/JP1KAkQB/P1CANgAOf7a/kT/Xf6pACIALgh533j/ev1WAGYCHABoAZL94/94+l7/HQET/47/owF9AQUAQf9m/nT/xgDPAFz/bgAdBxTQWwEb+8cBZgLrAKYA8v7c//n4BP/6ALv+FgBTAfb/agBp/7r/1QFPAGgBKwBDAEwPeQre9woEjvmdAl4AXAAc+1P97f/K/0cA3P5bAmkBjv6q/0EA4/6I//v/sQA6ANgAUQou78UBkQGq+k8ClgBj/9j72Ptp/ez++gAc/sMBTwTX/goAUACO/nv+ZAE2ABgB/f6VBhTQHwEb+34BnQJLALkAsf6p/1b4TP/cAPj+dwC0AOv/DwA8AFoA6wD3AAUBYf/e/0sHttrEAEb9O//2AY0AbwB3/pr/UPhG/5QBzv0QAHkBNAC0/y3/4/6gAIT/WP+u/3MApgem2LUAxfwU/gEC7f+dAH/+mv9j+Aj+oQC2/nIAjgGCABQAoP8V/24A0/9sADb/NQA0CwPipwMcAYf71ABeAF8BlfwY/TT72AApAT/9uAFrAyQBagBa/8T/Iv2x/7IBuP8YAAYDL7qIAdv1UghxA4sB8ADR/kIAr/Tw/dwBZv9+/2H/x/+TAPD+rf1/AqQBaAGb/w4AfQLuu/EAUvelB1AD4gBfAcn+xQAB9kb/rAFx/8v9kf/b/7n/lv9M/5QBcwFeAaD/EgPYAle6iAFp9k0GZgNxAPAAs/3FACPzTP99Acn/U/4N/sL+LgDx/3v90AHaAPcCzP6oAGEDBroeAGf1lwuqBWr/CQB//tT/Rvdc/uIBuP8G/9b/6wCR/6X/ov5OAT0B3gGg/9oBSwee0jwAkfxiAKgCZwDCAP39m/7r9lL/6ADn/iEAvgHr/w3/PACHAPL+SwFZAK7/bAFyBAa6EALo9V4ItAOZ/2P/af0sAML0HP++Ajf+j/6qAMH/cv/E/2b+YQJjAGMBDgEYAB0HptgeAAP8JwE4AZYA+QCS/RD+BfeA/i8BuP2p/1UAAP+0/0sAav/QAR4AgADPAZcBUQof43j+/v4s/i4C4gCKACL8Wf7P+bL/RwHl/X0APgHM//v/tP7T/1v/GQC7AAAAowDqCyPmtwQzBWz6qAI4AGYA0/p4/BX9rP8LA2n8WwJNAl4Alv99/4wAuv9QATb/uP+vAeoLWOUvBc4FgPhEAbwAnQDj+nn7FPvK/+gAl/uyATQB2wBqAEYAlgB2/vwATwD2AB8B8A6/AQAAswob96oErv6M/dv6QPqs/5T/GP80+ygE6QAh/WAAvwAR/g3+Pv7oAA4ByQBXDT378P5XBNT8cQPI/2z/0/ow+wz+/v6mAMP9GgFfAJn9If8ZAC7/C/9UABP/7f83AZUODP88AOgFnfpcBOIAEgAt+576/P4aASQAdv3CAr8AZfz4AAX/f/6k/Xr/+wA0AZcB1A+mA6X/7wji+OsC9/9//zH5rvmh/t4Ap/+g/pECaQGz/Zv/fgD3/mX/MwGFAPsAbP+9C9D5eP6pBi76DAKEABwAh/ti/I38nACt/6D8rAIxA+sAfwAuAbr/of99Ad4AWwHy/48LywDD/jIKjPgNA9X9Nf8v+uH5af3U/ikBXvrKBSYD0f/N/83+IP7T/5P/6AAU/4QB8A6KApb+WQpY9+EE/gCmACL8cvvv/rj/pgCl/JsDSgRzAN3/fgBW/7z+Zf5P/2//DP+VDj37EAFOC3j1OgO7/AL9qvrL+QQBwACt/kr77QLwA8H/rP6SAFz+Df77/53/1AF6/1cNYvi1AD8KE/QvBK7+of55+lX6ZP+k/gwAWPyBArv/5v7i/zz/TP9o/aL/+wDL/2wBDQ6j9lsCGgtC87QCdf4U/QT7mPmF/1L/UwBr/c0CowHY/Pb/JAGqAJr92P9AAfUBAABGDMz24wL2Cwn1IwI//UL9l/v/+Ff/9P9HAfv7SQO4AQf94v/J/7QA9P3x/1j/KwB//98NxPrxAFMN8/UjAnz/qv4k+w35Sv8MAEj/7fqnApYDDwEw/87/9v8i/egA8f8EAaD/DQ7E+uIAqwwf9EQCm/4Z/y37r/gS/rL/Wv8y/LUEigAw/tP99v/E/x/8wP8xACz/x/+EDej3lv+ZCiz0FwJz//7+NftI+YX/1v99ALD8mwM+AXn9LgDnADwAefwAAGgAhgF1/5UOZvuKBH8KLvqIA40ANwCP++76U/5UAI8AxPurAyUA8f1Z/7X/BQB2/lQAngDZ/9D/AhAI/NQCWQoO97QDdf7UAIf7yPxC/V7/if+2/DkD9AC9/UkBUP+X/57+Jv/P/yP+mQDfDcT6LwQTCMD5UAOZ/9v/bPzh+d79DADKAEL8PwM+AZ78ogC0/lv/x/3BAK0A+//J/h4PTf0+BNoK4vg6BDYBFQEv+rv77vzaATz/E/sGBjQBXgBWANP/JP/J/5QAPAJh/0D/UhKpEKgF0gxq/u0EYP/b/0n9BPv3AHz/s/0T/SMDGAKS/6cABQGS/2f+ov+PAK4AMv/8DPsG2u65Byz0cgXYABUBgv0P/7//WgD0AG7+nAIiAjX+0ACNAHL7rf7//iwASf8MAfwMU+z1CLQFtvpDACYAXACK/dD8Ff1sABIANP2nAiAAIP6nAI0AswGr/FkANv9uAbYAww429TAG+Qd4+r4Bmf/u/7P9VPzT/8T/gwAk/RkDBgONAPb/af+5ACf9rP/U/+3/lAAjCsbcqgksAt32//7NAekBuf7c/yj9lgAw/2P+ggAx/1/+CgCNAHIBr/xPAJP+Af91/9QPvPT0BtMHZ/idAdr/FQHm/J38KP14AHH/xvwvAmYD8f6l/ygARQEG/xABmP/t/g7+DQ63+04Gbgg4+ZD//gCNAVP8ePyIAMr/of90/lQDp/6k+38APQHZ/uj+FAAUAOMAr/8NDuT+8gKQBkX5qALI/zz+Rftq++/+5ABl/zT9oQJjAdv/WwAPAMT/+f0PAM8AYADC/2MTtQ9PCIcN2/9QBIQAHABs/OD6jwCU/7P+PfxZBBEDfQFMAPH/tACF/lkA3f/t/yYAjwvl6j0C8QkJ9d8A6P24/Bz7+PhK/zYAWQCH+1UClgPH/8P/BQD1AM/7WP8x/1z/ngBACWXaXQU7A1v4TwEC/6r+Evx4/On5Rv87AeL8ogHdAbwA2v5G/6H/i/23AIAAYf8RAW0JddzFA3YG4vj1AFf/dv8S/ND84/mU/30ASvuoAKMBT//L/jIA/wAh/lUBLQGMAOQBBwvr2agE2wVT+oYBJgAJAIz8C/xk+u7/ZAID+/kB3wCCAN/+m//1ANf8WgEsAHQAqgFcCH3YtwTHAqf5sgCZ/9QAW/x4/Ef5IAE2AEX7VgENAp3/+P5L/8n/1/wEA0oASAAFAC4IwtnVBLwDyvhwAHP/JQCC/Vv8dPnO/hcBgf13ABQB2/98/4L/zv8S/pwClAA0ARMAQAmN2k4FMATW+GQAuf2R/1n9nfxO+5L+awE//XcA9AAFAMj/m/++AKT9if9PAcUB9wHICRfdmANvAyX7OAAV/+v+OP3e/AP65v41AV786QAYAj8A8/5a/6v/If7lAagAg/78AQcL89+YA08Gm/myAMj/Pv/5+9H6MvyS/okAkvvTAcgB1/6sAPr9CQHR/WkBWQH2AGACQAkU2gIFcwXY+b4B+f41/4r9Vft++o7/DAE0/ekATgHlAFT/2P9JAv79jAEjACL/qABRCmndPwaLBMz5RAEaAdL/p/vn+v77o/1TAtH8YQH5ALf/4v9gAH0AVP3oAJkBtwCvAfYJZdqZBHMF+PeoAmr/2/84/Z37i/rU/gYBY/y9AcQAVP8KADf/rgGv/CgA+/9IAR8B5Ai22iAFywTs9yMCEwBBANb87vrC+Vb+WQDD/YwBcf95/s3/agBpAOb8OwDtAFwAqgH2CVnbigSNBZj4TwF6ACz/+ftq/F/8Mv5NAgb8NQFqAOv/m/9k/24Avvx9ATcBggFsAZsJwtmZBSgG4PdEAYb/tP4d/ob9J/s8ABcCbvynARQBJQBMADwAAwLM/YoAuwC3ACcCtwim2GwFSAMs+SIBNgElACj95fwx+sL+KQHl/XcBcgKt/93/FADn/3v+6gFAAYwA/gBRCsrfxgWQBpj4DAGr/xD/Uf31+9P6av9BAdz8pwEQAE/+Xv8FAc0AnPxNAlkAnwHHAX4KPNoCBeMD8fk4Ad3+AADp+xL8IfuC/3YCh/1WAWv/FQA/AasA3AAL/5sBJwCD/qgC5Ah13BEFvgQF+N8Ahv9H/1P8KPwa+77/rf/k//4BbgFk/pgA5v2lAB/8FQEeAiIACgIuCFnbtwWABVv4yP8M/1H/OP1G+7T8Lv+gAU38BAJOAaL/HgD7/+EACf3s/+gACQKQAJsJrt5OBtgEWPfJAJH+Pv9A/YD7n/o0/7gBwf5VAnb/ef4w/2T/tv64/ZsBlAAYAKoB0weB26gEtAWn+fUAKP94ABL8RfzS+D7+uf9p/pIBFgNJ/3f/m//y/pD96gEAAPL/TQASCa7eAwZzBQf5kgEOAh4BKP16+lX7gP6b//L8nALpAPb+VgBbAEUB4fzoAKf+4wCEARIJrt4gBHMFu/cBApv+z/6j/dj71/tu/h7/gf1GAeMBhwECAcP+BAGu/fwAlACz/0YBbQlM3KgEYgMg+esBEwCY/kP87fyy+ub+xADU/UsBFQAA/ykAlv51/hf+hwHyAZv/GAASCXXc1QVKBJ36DAGP/+cAD/15+wb5HP99ALb8bAEUAQv/pf83APUAgP40AuMAKwFF/+QIad1sBcsEQvj1AGr/f/9b/J37+vou/7IAHv30AOgBKgAm/3P/JwF0/H4CTwEZ/yIA5Aji3S8FLgMH+QwBzwCP/mT8wfxe+nT+DAEe+6cBWQHw/+L/xP/2/+H81QAT/9gBFgEuCFXYigTHAoD4C/+i/28ASf1//GT6cgAAACH+fQDDAS4BFAC6AOz/Af9lAiMBUQEUAm0JddyoBKcFBfghANH/ywAo/WL8DftA/8oAefqTAMoAJf/+/hQADwCF/h8BNv/t/14BXAiB2xADiwTT97MBMf/S/z7+Nv3++9z/j/9Q+xoBqAEl/woAkgC+AET+igCZABcCmgJ+Cq7exgSABXj6kQC+//IBtfyl+7b7f/0vAaD8dgK4AeH/2v4AALkA1PupAVQBhgG2AEsHgdvFA0AFHfjJATYBNwCH+0f64Pq7/U0B8vw1AWICZP6OACkBowKS/LQC4wHj/+QB5Aj32PMEYgNd+SIBYP9BAIz8VPyI+bb+WQDc/FEBvwAG/5H/gv9aABL+WgGxAKn/kgECEMsAigV/Chj7fAIAAGz/0Put+k3+BgB3/879OQNFANj85//E/2r/i/13AF4AV/8pAfAOvwEfAsYHdvnJATv/2/+n+0b77/7I/k0CKf0/A6MBzP6TALUAR//Q/mMA9v/f/m4Apw9a/E0Eewgi+hcCc/8Q/xL8VfuF/wYAWQHa+70ByAGcADgAAABaAFT9z/8AADr/JP94B0LJbw2yBBHzTP0z/k7+ewAt/qr9+P64AZL7DwH5ABD/MP+DAAgCTfvVAEX/P//OAC8Qq/yLB24TuPZ/B9P+IP7g+Kv0hgGg/9YBwfqlBDcCzP+JAOIAWQH5/bv/3gFMAvn+yREEA6kGjRWg9nIFYP9C/WX4wvOKAmT/7gDR+tsEewNp/xL/c/5eAQn9MQBBAroDAADaEiAEBAhMFYD4MAYV/3r9mPfJ85kByv8vAd/5vgasAvH9fP8K/7QAbf2PAMEB5gNi/84Mb+2aB/kHc/gWAF4AAAAV/hL86f6g/2UA/fwEAsz+3P20/1sBNwDN/BkAmQBDARMAsg1H7dYHYQhO+KcAcQCmAPT9lvtK/1oAWQAT/RkD9AAqAEX/3f/SABf+UgIPAG//6wCyDQ31ewZHCML6hgHPAGYAGP0u/WD+vv9O/wD8PwOlA5cB5P7h/pYAZfxFAPIAnwBWAOoLg/IwBgYIpfjq/xwAIv8g/bv7//2m/7gA1P0jBLwCC/7hAWn/mP5q/60AU/1m/5kAsg1384oFBAdH+qgBHADgAeH7ePyH/loAKgBV/dIC5f9P/pgAAAAoAGz+mQCF/8H/pf9dEDAG8wP0CjH7ZwR8/7b/S/xH+l7/fgBI/2n8KQNaANL8kf8ZAFv/v/93APb/m/6jALINi/hsBW4ItvouAy8AmP4a/CL76/1e/8X/L/2BAmkB9v20/yMAdP8m/qgAdv/o/pIBrRLGEZoIOQ3b/78D/gB4AFn9ZPpr/47/PP8p+5sDhgONABQAoQAYATD+1QCAAKMBMv9tCSTcAQPdBsr4nQKG/1r/dPzu+0f5vP47ATr9BALDAU//sQB0AMMAIv3oAAUAeABuANMHYdfkA3EE7PdPAqv/f//U/RH9vPnGAFMArf2iAa8AZP8I/xT/HALg/QICiv/7/9EBAQg415oG+gLP+loB0f+t/0b+RP28+VL/mgGH/XEBGAIL/kX/oP9PAbL+hwHF/0n/AwP2CYXeagKNBU74nQHA/jX/4fsT+4/7Lv8MAWb93gGjAYgAd//7/g8AfP04ATEA1AHHAZsJed8CBIAFKfj1//f/iP+H+5D6v/o6/wAA7foJAvMBsQAr//D+pQCX/FABwQFSAO8A5Ajb17cEMAQH+fUAov/UAFn9N/wl9+z+3AFY/p0AzwB9AdoA4v99ACgAlwJd/zkCnAFMD9j1XAQ+D9PytQTh/MH8IfkR9dP/iP8AAU362wTHAngAMP8oALD/QvwO/0sChgGBAJsJSNlsBegFePqHAsr+av4K/Gn9gPyY/i8BxPuzAC0CSv77/5IBof+j/vv/fALa/gECEgmm2OQDAQaA+OsBFf+2/538wfxL+v7+awA0+/QA2AEg/x4AUQHE/5n+pAFFAIYBZQISCbLX1AI7A4z4sgDA/noBs/3N/w72GADcAdH8iADEACr/Kf6+/oP/xv77/0oB9v/FAngH89XFA6IDE/moAVn+0v/D/U377fqk/vkBCP+YAEb/4vz4/r8AuQCe/iACCgDZ/zgDiQgY004FagGs+wECQgAcANb8pPzk9ob+XwER/s0BswGxAPH/xP/P/mkAyAI8AR3/oQFtCabY5AVzBYX6yQH3/3z+7/y6/Nz5WP9ZAcn7XABuAQoA4v/UAUEA//zGAA8AjAB6AfYJZdrGBTMFavmdAa7+XwHe/Br79vku/5QBC/5RAeQAIP9F//v+ggCe/loBxf9O/zUCmwll2gIEOAfW+JIBJgCUAMD75vvw+XT+3ADM/P8AzwDM/1v+PP9sAhP9EAFZAvb/YACbCZ3cmQT1BWL23/91/sn/lfxV+6n7qv5GA0j8FgDDATr/dQDx/4IAcv3d/7IBOgCSASMKad0gBCYFB/kYA+3/Pv///Fz70/pG/2sBDvvJAP0BTgB8/x7/EP8x/S4B/AFlALIC9glY5eQDWgUi+k4ASwBs/5L9gPvZ+iL/QQAk+7MAVwKIAMb+0v5yAYj/CwF7/2AAcQGnD2UFTAERB6X41QKgAAAAVvvK+rX+pv9xAM79wQPKAEr+P//Y/2r/5//m/o//3v/C/8MOSvqKBvwIrPsMAh7/9P61/GL8QP5S/3f/zPzeAU0CsQC0/9j/VAGU/mgALQG3AFEAuBCmAxIHbBI4+cEGO/9x/W34NfXZ/5T/DAC7+qsDowGj/bz+0/+fAe/9NgBUAKgCuP32ESAEmgfWE3b5Ggc9/k7+e/la9eD/8v4GALP7BwWoATv9IwBa/zYBO/1AAC0CWgJF/8MOf/kCBW4IB/kCA/f/hv6d/KX7gf4qAPr/IfzTATEDnADn/6v/q/9T/hQAsQAwAUgA8A6z+McHLwm2+jkCegDk/wf9sv27/nb/UwB0/IYC8QJEAPH/X/+0AGf+6AB2/9QAVAGnD0b3igauCCz5hwItARf+zvxy+7X+rP+yAIz78wFyApcB6f4o/3MADf5tAKf/CgDJAOoLRvdbAkQHffcuAxoBz/6n+3n70PuiAE0BufvCAq8E4f/p/Kv/L/7S/D//gABv/xsBsg2n+cYE7wjM+esCm/7P/kv8rPu7/hz/UwD4+g4DdwIQAPv/5/91/l798P7O/j4BLgEeD+z6qAW7CJb8JAT0AD7/Evwg/WEA0gAH/oH7XwMmA7L/vv8FAPf+UADF/0//ygAC/wIQ8P3GBJIHjvmGAZQBrwAk+xP7Kv/i/9D/HP4qAlz/SQD2/2UAaQCA/hYCU/8+ATACTA+7/gEDIwl4+vYBxQC//0379ftP/ej/KgDa/ZECzgSN/7T/CgH3/sr7fQFY/6gBs/+QExcSMQhoCzYCUAOWADEBkv0Z/EEAYADp/uX7IwOrA+8BegC1/2H+A/52/48A9QIOAJUO+PkQA1EHbPq+AXoAmv9g+qb6Uf8aAQwAY/qRAhED1/6JAEcBVv/P+93/dgAEAjUAXRC/AVwDfwol+6kDyP9j/5389/ms/2AA9P8G/GUDiwNZ/6//ugAFAOD9FACd//sAAACnD4b/xQJwCeX5GQQC/40BJPvS+RD/rP+bALD8twI5ASD+pwB0AF39FAAZAIX/gQKxAEYMqO/kA3sIM/eSAdr/mP6E/Br7Rv52/yoARfs/AncCPwA6/0sAEwGN/AsBxgEOAREBXRBL8F8LzB+u7dgH//cx9jH5ivDMBK/9KAV59IQEKgSt/XL/nAB5/xb4EQIfBVoDdf/UD/nvXws+H0LuJghT+Ln1NPh08EoELP5eA0j00ATaA9z9zf9vAD7+PvgpAZUCIQJs/7gQj/H2C6IeXe+fBUr4G/jl+UbyjQN6/vMC6vVPA/ADqP2OAJIA5/+j93b/NwMvAnD/XRBL8NgLMR/47asHNfnX9vD4DfH8A4X9fAOa9OcDtwL8/fH/MgAW/sv3/AAtAw0CMv0eD/nvqwtnIMTsXQck+Or2H/pA8R0Gzf3tA3n0/QM3AjH71/9u/xH+DPimAt8DFgMM/0wPc/CMClogTu4bCFP4K/f8+jHyUATw/REE3Pa1BAYD9v1MAKsAQ/7Q95YBqQT1Ahf+ihB/724LmiBn7okG8/jn9YH6ku+YBPb90AL49MYDywNA/eL/c//4/WD4EQI3A5QCiP/lEGfxjAokH5ju+Qbj91L4Gfnp8G0Dqf3hAsz0DAXFA5783f9GAHMAxvcaATwD5wGB/rgQS/AjCxQeWO0QCIL4s/bH+PfwOgV5/bcDQvZPA/EC3fyy/tj/xP8q+MYAswNaAp7+bhE+8bkKpyB97YoH6vjV9cL6kfAJBIz+XgTl8xIEWwPo+2AAm/+I/w/5HAMaBZ4CJv7ZCv7oHwJzBTH7hgF8/63/1P2H/IL7hv4MAWv9OgJEAX0Akf/c/v8AeAAfAUUAuP+UABIJB9vzBP8E4viGAVD+9P6E/J37iPns/kEBu/xWAVkBFQC0/wD/bgDC/RUBXgCb/zACSwdA3SAESgQu+r8CXgA1/2z8J/1r+mT/oQAc/ocBZv/s/Ur/eQA8AID+zQLA/4wAAwFtCRTaAgUUA+X5hgA2AYEA//wL/Pb5Vv6yANf+kQJeAV7/m/9k/1AA1v2CAW0CmgAFAkAJqtsgBRkFFvotASYA9P56/SD98Pmw/hIBVf3pAWcCLwC7AOL/H/+k/Y8A7P/GAJcBXAg41+QD1gOi92YCAv/b/+r+q/yi+f7+TQB//OMBmAEL/9f/MgAFAE7+gQBjAmUBuQFtCffYEQVkBCD5TwEV//T+OP15+2H5cgARAsb8hwGPAD//F/+W/5EA3Py9AV4AQwDaAS4Istd6BBQDgPicAKL/bP9y/av8zPqWADsAPf7+AboASf9t/4gArwAN/rwA7QBSADUCLghx2SAE1gPW+OoAc/9j/y7+L/zL+JT/ZQGV/qIBngGY/ib/I//NAHH+IAKKAdkAYgEuCAfbxQPBBVj3IgEC/7T+Bf55+7D7Yv6DAcP9QQAOASoAFAAK/0UB0f0pAWz/sgHYAkAJMNu3BLQFHfg5AiYA2/9J/aX79vlk/3EAIfzpAd8AG/9H/of/4QDw/CkB+/9lAKgAbQm+4F0FAQYK+uoA6P3P/iL8yfs6+Wr/vgBI/vkBm/8EAt/+Iv6MAOb8QQEsANQAGwEuCFnbigWNBYL5LgItAQAAE//2+lr5dP4pAtf+j/6PAE0CD/43/37/T/0uATYAFwLo/4kIB9vkBCgGzPnVAYj+Gf9D/ND7tfl2/9wAwfyTAL8A+/84AG8ABQB3/csANwJbAeYAAQg82msEfgRF+TkC0f/u/zL8gPuI+QT/if8Z/WwBAAB0/TD/8f/1AOb8OwDZAD//cQFACSTc8wPlBMD5yQB//kf/Sf2s+wr6yv+mAHH9LwKPAL3+vv90AMwBDv0BAdn/xgD7/20JgdsvBVcEwPkMAQAA3/1k/Df8tfmq/qYAz/uSAb8A4f5qAGT/NgGy/oIBQAFSACkBbQnC2cYEDgaR+rQC3f7k/9z99Pw0+5r/jgFK/ekBJAGN/4H/ff/NAIv9XwGPACcA8v/kCIHbPgMwBLP5cAG8AAAA8fvB/Cf7DABrACz8vQGjAbL+K/+//43/Iv3yAPb/qAEbAQEIz9hdBfADoPs5Apn/hv4T/8n7vvi0AIMA6v2cAh4BbgDN/+IA9/4s/bwA1P8/AKf+pw8QArYCqwxM9wMFlgDr/n77bfi7/gT/UwA//cICagAC+4H/WwBq/5D9BwJs/30BQwAYDFvo1QNpBoz44AFxAI/+zvyX+sH8pv9rAZL7SQPfAGn/vv83AKAAY/2UAG0B/wH2/6EMMvLFA/cGpfjgAuT/bwCn+1X7T/1OAIMAuP2cAh4Bwv4c/7//Pf81/h8BE/96/vL/LxDg+xEF8QlH+ogDRP+dAAz7avuq/SQAawDy/HsCVQCO/gj/jP9b/yf9hgCx/88AgQDZCqTsPwX3BiL6TwG+/z7/NftO+sf83P+VAJX87QJ1AKj9hACNAL4ALP0uASwAjP9iASkNTvMvBLMKKfiqBMr+qv75+6D4+P1q/9AAQvwDA2MBRf0pAJb/FABt/UEBLADe/24Amwkb4BADQgYH+ZD/ZwAAAL78Ifzk+wr/BgE9/JIBLQJZ/5H/gwDi/9b9GgGK//sAUgLfDfnvPQEnCyz5LgPPAH//U/zE+Yb8NP8AAKX6egPKAJP9DwLd/0j+dPwKAMD/iP+sAA0O5fQvBPQKlve/Aob/hv64+5n4tf5G/9YBxvrNAk0CmP6s/n3+LQAT/Z4AwQGfAB//hA0+8YkDWwvW+KoEhADr/gH8tPqD/V7/oQAh/P4BsQI5AHz/v/+X/xP9SgC8AewAEQFMD+D78gIdDGL2JQYo/yn+mfob+n7/uP8AAZX6OAROAcz+gf+6/639n/1FAB4AeADOABEBW72IAXP6eQR7ATH/Gf/f/0cCLfQl/TsBBgDc/dv/EAAhAYz/QAHXAIQDqAAiAP0FxwEWvGoC/PjqBfUAdgJoAVIAcgN79Or9awGB/Zv8MgJ4AEr/FADCARsCjv/GAQ0CdQY/ASa+eQEU+M8EewEmABcC3/+nAUbydP6aAVv/fv/W//oAuf9z/pEAmwD7A/H/HQBTBn0CtbkAAZ/3XgiTA0IAbP+r/UgB/PKI/wABf/7x/hUA0QAUAOv+8f8+AhoB0AKW/xsBUALquIgBPvTtBqkDvAB0Aqj+DAOr8yL/oAGEAB3+GwCS/xwBLf8G/wICu/8oAdD+OQBFBLW5LgIc9oAH1AAaAS4AXP8yAUv1i/3F/4f/9f8M/woAkAHdAOn9OAPK/+0C3v+Z/gYDL7oBApL3dwguAxEBLgAN/r4Ar/RM//kBxv7b/hH/PwCsAAr/L/4WAtEBYwCpAJ4AqwLduUwCdvYqB5IBtf+dAFf+bAEY8iL/+QEZ/+D+lv+n/+L/eP/s/wwCfQH8ASf/KQHYAsG4AQKa9WgH6wEjAYEADf6gAMn0/v41AoH/tP+vAHgAd/8Z/xr/dQICAmMBSAARAdgCErlqAU316gqoAqv/eACg/kgB/fRo/pQBvv8y/9v/iP/fAPv/xf7DA1QAsgKaAOP/UAJXuogB5vQjCZICqQBs/+z9JAFO9L7/TQL6/6/+OgCsAMEAX/9R/wEDXgDyAkgAEwBhA7W5iADO9VQJAQEAAMn/Z/7MAMzznv5rAYz/y/5qAIIAMwBG/yX+kwKeAOMAvf83/yICBrofAQz15QiIA5n/igCS/XwAyPKe/l8Ccf8xAE4BKv+v/1X/HP3yAgICXgKD/xgAxwHBuNMA2/UNCkUD9/+//8z9HQCe83z/IwHi/lL/FAE5AC4APACY/j0Dcf9BApoA0P0iAuG8LQDE9hQIGQReAIoA1P0rASD0Cv/zAcz8hP46AOAA3f+C/sr+8AP/AgYDpP86AlYFgLrFAe33GwbVAlUADgIz/w4BkfP2/Y//5/5RAHUA1gD4AMT/OP+gAMkDGQBcAMUCxwHdudMAEfdFCDoEcQBvAFT/KwGW9tT+LwKw/kEA/P6I/1n/9v5x/RMBXwE8A7j/RALqA2e8EAIe934G1ABq/xn/Nv69AXv0zf2t/of9+/4eAXIB+/2b/3MAWgA0/gYCxv+x/lAC7ruIAIP21wcCAwkAc/6Y/iQBR/QE/wYBJP+v/7oAAAG0/+L/G/6jAUMCVQJ0AJ4AIgL6ukwBAvbvBw0ESwASALv9OgB19MH9awH1/zEAzP72/mUAoP9h/sEBQwJtAQr/r/9hAzK9EAIR920JTwKZ/xIATv5QAObzNgA7Apf/af57/53/uwA3AMr+WAHoAPIB4/8dADQDZ7ziAPX1agjABNYBzgFO/ukASvMy/gsCUP3x/TH/pwCb/2n/Zf/kASoCAQJIANwAbAHhvD0BK/cjCesBVQBBALH+8AEj85j+vgAh/uD+5f8lAHf/+/4l/nUC5gL8AVwACgIiArm8agER99QGhwJLACUAff/wAczzHP8AAST/k//7/8EAhv+r/5z/FgIlAuMB5wCXAbYAubxbAjj3ZQZEAi0B7v8xAMQB1/EQ/30BW/3x/q8AKv8w/1/+PACsAuYCqACS/vACUAKQvNQCBPetBbMBoAAMAXr96QAV8Zf9mgEc/sv9ZQDgAa//lv0KAE0CpAGGAqT/uQF9AtjKhPfrAU0G6wFX/2P/WwMFAyH2jv9NAU3+Wf1J/SQB6QALAjj/rwoQ+fcB/wGq75oBaskp9x8CVgVaATH/B//2A9ICavhi/rIBJP+9+1T9cgE6ATMBq/+dCT35PAE+AYvwPwG8ycD3HAH2BQEBc/+5AFAEZAJj+Dr/4gDt/qb8mf3M//sBlwBl/zkJ8/jjAZUBavA/AZPJOfg7AxkFcgXa/y4AogTJAwb5Pf12Aqj/2frv/JcAfAEd/hv+LQpp+VQAVQPk8ccBDcrt9zYB7QYuAgAAEgC9A9IC2PgW/8QA/f4J/In9NAG+AR8Bzv83CuP3sQBzAZrwxwGjyxv4QQD2BXwDfP+UAEsD2QIY9wT/dwGr/pH7T/1ZAHcBUAC7/n8J2vgyAt0Bo/ARAUXMR/c4AgMG1QIo/0oA3gOBAvL4Fv+VADr/VfzJ/acAuwBlAdr9Cgqs91kB8QAu8dL/zMsq+BwB+QbJAUIAtv9VApACCPhG/+4ADv/i/C/9cgGVAVsBXP4UCr354wE0AoXxiQCTyYT3agHUBskBfP/k/8ACKgJq+O7/1gBg/937/v3rALQBUQGd/gAKR/lyAYsB/O8iAgHL/PeRAdQGvwL5/pr/1gPTAbH4QP/QAHH/m/wt/tYAYALn/+j+PApe+AABqQA18C4Ao8uE92cArQWSAdr/lADWA5YEpPiY/qEAHABE/RP+2wDIARABjADFCQD4IwIi//zxxwEpy1f3RQLqBUQBj/8VAWsDMAND+BIAxAF0/pD9l/6IAKABMwHt/uMJqvmtAqT/AfDkAJPJDPgPAZYGqAK8AFwAFQUEBMn56P/WAfL+e/xu/fb/MAHsAPb/Igsz+bcBuwG975oBNcpX9w8BNAZaAmD/9/+UAw0CZvc0/7gAqP8O/PP9twByAW8Aev51CdD4jwESAkbx5ABeymb3XQF+BgwCZwASAGEEpgK4+Hb/LwHX/ov8x/7rAF4BdABD/sUJn/i7AFEBePDkAK/K7fadAcgGhgHa/1MAigSsA9j4xP8pATT/h/uT/U4BTAIUAOj+rAna+MAAxgC78Hf/esui+CkBNgeoAXoA1AC1A6wDpPji/1MBE/+c+xP+bgA1ARUC1f14Cpb5aAGMAIbu2AKTyc/3QwENBQwCav+vAPECcwKr+Oz+rAD9/v77Af8uAWgBAADU/t4J5fn8AQkBf++2AB3Mz/bEAS0IyQHk/68AawPgAp742v6+AYH/t/vD/T8AfAEzAdT+rAlk+RkBsgD18AAAKct19+sBGwaoAqAA0v+EA2sD//hM/3EBGf86/Ej+6//hAW8Bhf3/Cv34/AH2AB3wd/8By+32twHIBkQCrv73/6cCGwOt9wT/3ACa/rf8qf0/AEkBVQDt/rQKoPlFAagBce/kAIfKg/ZsAsgGnQHt/1r/SAQTA7j45v5lAW4AvPxN/usA5AAFAWH+Uglp+UoB5wDf7y4ANcp19zYB3gWGAaAAJQBTAz8DXfiY/poBBgAJ/M79WQAwAWoBz/4yCrf4AQKpAArwxwEpywz4RQJNBnABDP+//zoDtAK6977/cQFe/lr8CP6xAKUBHwHa/TYLafleAq0Bn/A0A1e6WwKq9lYF9gFnAOcAI/+vAH/1+P7uAVD/Df7g/8H/uwDd/zIAwgTX/iwAbwD6+asCV7rxAPf20gW/AkT/eACx/mUB8PSS/qABrf9H/9f+SQCTALX/k/7SA1/9OwCMAID82AJLu7UB7fdUBAwCcQB//xkAzABl9Xb/6AHR/hf/gv5u/jMA+wBx/QMFXvzeAGUA6fiaAVLLKvi3ATQG1QFN/5H/awP9AmP4+P53AWb90vwT/pIA8QH8ArL98glP+IoBTQGe7qsCr8qE+MQB4wctAR7/dv8RAzADjfde/yMB+/1w/EL+SQCEAtgAV/6xCfb3bQFpAv7ubAE1ymb5zwCFBMj/m/4lAKwAywHp+W8C7v9x/Z75x/4FAcgBS/+m/1wJ4PmBAZoB2/OtEgMNuQj9DiD+AwWP/5QA4fu7+skArP/K/z38lQNeAa3/TP4UAHn/bgBeALH/9QErAJATTBHmCFsLPgC1Bcj/tP5D/HL7bf4SALIApfzLBNUDJAF3/0b/4QCK/m4Bov8+AWUA6xOND+YJeg22/8wF2v/CAFf+TfsJ/zYAp/5I/F8DPgHs/ar/yf8jAM7/7QAjAOIBKwD2ESwNIwqrDBkALwT0AIj/hPyY+XACvv/uACf8HQSnAmgA8f+q/sIBsv4LAYn+LwIKAJATwg5PCakLrwF+BuIAmv88/yj8Cf/c/1T/qPtvAxICT/6vAaYAPABM/7IAmQDL//L/oRQnFKoJ6Qt+ARgDSQF6AQr89fvL/SoA7v5j/BkDYwFp/hkAlv49//L+RP+2AEcCBQDPFEwR1wmxCfsCAwURAdkC8v43+17/WP/K/+X9iwNGA7P9vP5lAlb/pP1J/93+wQDe/yoV7hFeB4cNxwGqBBoBjQFf/rP7JwC4/0L/a/3bBHb/eP/i/5b/MQGj/rb/8f9WAWAAvhMXEvUIUAwWBJ0CngG//4L9KPzV/vT/j/+w/BgEogJ4APP+KP/n/3T/DwBsAOcBDgAdB/DIMw2y/2z1HvqeAUYCYgAVATX9sv9BAAj/JQEeAdv/w/8e/+UBsfstACz+fv/cAOoLX+u5CnYGxfuGAJYArwCx/s/9k/yiAJsA8P29ASUANf3x/xn/ZADI/In/BQAcAZkAmxGZDgQK2goi/4gEPQL5AFH9efuTAX4As/6g/GUDWQHC/gIBN/9g/93/GgGFAIYC3v9GFLIMQAldDMD+wAQmAFMA1P0/+2v/vv9xAbb6ZQLUAEX+r/+cALb+Nf72/8oAwAE8/5sRxgeKBA0LJfvLA+IANf9x+lX7z/4wAE0Ayf0kAvX/LwAX/zf/CgBH/y0AIwGyAV/+ww41/8UD4Ad7+78DegBs/xT7pvoz/r7/GAD1/ToCRv8M/Of/m/9q/239owBxAAAABQBXDQbvEwktCLv3FwGi/6YA5vwU+pv+8v4vAQ77zQLtAaP+OADnAIcAKvuyAMD/2f+S/6EMW+h9CqkGx/d6/i8Amv+M/Cj8af30/00AW/sOA8b/qP1e/33/3f/m/H0BSgCpAF/+Ygsz6G4KgwZb+KgBEQGyAVv8jf2g/LL/HgDl+6wCAgKnAHf/lwAcAmX8BgFJ/TAAfwG9C2jnqwuNBRH4Fv9AAcsAwf7e/M/+dv+VAJr88wGoAQH+y/6l/24AsvpT/w7+QwEKAN8Ne/YwBuIIgPi+Acj/iP9T/GP71f5Y/+gAAPxJA+gBrAAZAPb/vQE7/YcBSv/jAMQAGAwO608JTQUp+N7+owOKADj99fut/CD+TQC++9MBWQGj/RwBWwByAY38nAIFAa/+qgFXDRLuBAiSB9P3fAIV/5H/jPxN+6r9RP5BAIz73gHPAML+vv+g//UAO/1BAXv/DgE3AQcLfOIjCuMDJ/fT/rMA9/8z/9f8h/5Y/7IAef53AcgBg/+q/xkA4QBK/TYAE/6I/zkAoQwS7jEI+Qeb+Zz/EQGvAJ7/lfxw/agARwH1/e0CXP9A/dL/VQDWAWf+jwCU/6X+fP5cCDXUxwa///35Tf6pAFMAPP92/0j7BP9xAIH/5AA1AAUA+//i/8cB7f7vAbb+5wAYAvYJc/CpB2EI9vYAAGD/RgIP/VT86f48AHcB3/n5AVcCwf/u/lD/g/+p/bv/8f6pAA4AKQ2M7l4JEwhq+Z0BTf8Q/w3+KPwW/+L/j/7U/YEBpABz/50ALgE/ArT8CwGx/tD/cP8pDQLsyAlRB0X5vf8V/9L/yf5M/aX/uP/W/1D7CAMUAdEAuf/n/9wAMf2x/8//GAFlAC8QAADGBWMJlvzKAs8AV/5T/N/7Xv/4/gz/5/yLApICrf0AAHP/QQBC/6gAwADG/zwBAhBRAJkE4ghq+Z4DHACR/8D7YvxX/9gAcf/q+9cCZwIFAMP/Bf/SAGf+0//tAFIAbP8eD17/xgXACiL6LgLPAD7/GP1O+kcAlgCb/8H8ZQJ2/3v6rAAtAGD/H/9pAdT/QP5P/3kP+ANMAdUIB/nWA6kAz/4E+5f6bf76/93+5f0ZAt0BP/8eAPv/av9g/+f/zwCoATz/bhHvB7UB8Qms++EDzwCY/sj7VvkTAAgBcQB0/BQCQQNOARQALQAhAor+z/8PAfv/T/86Djb1IgmkCTj5FwLPAPf/vvx4/EL9av8e/3b9+QGKACv+DwC6ALkA4fxAAJkATQBIAMgJaOfVA7UA3fam/jYBlgEV/t39uvz0/0cAdv81AVUAqP6JAH4Btf9j/c//GP+R//4AUQqp5bgHewOl+On+2ADnAMn+dv6q/S7/BgB8/ZIB6AHRAGAAlwDrAOD90/+7/j8AOQBzDI3kbgkSAh34Qv4cAKYABf40//L97v+D/0X9OwGjARoBZQBLAJoBefxzAZP+lQEt/5sRtgU/BdoKVvsZBDgAPv8K/E76mP8YAAwACP05A9b/L/93/xkArwBR//cAtgAn/9D/ww6L+F8KjApx9wEBiv1X/kP8KvrnAXb/1gC7+i8CIQPGACv/d/zbAeb8agKKAPf9v/4TESQHTAJ/Cmr5fgVsAmr+wPsp+6kATP+z/0r7lgKAA04BywAU/8T/iv50/tP9fAOg/xgM4ufICGYFbPrT/v4AVgGI/rj+3v1k/4n/wfwUAnkBHwB8/5IAqgCf/XIA+/9m/4EARgzl6hQKtgYl+74Avv/b/1/+0PyD/f7+HgA6/VsCagBz//b/Hv9fAEz8QQGs/mb/iP8uCNPR5wrcAKf0H/uJAiMD8P8I/5P89P99AOr9uQAh/wv+UQAfAeABSv18AGf+Uv+S/1YFxMVBCl78QPce+qUCEQORAekAVftq/zYAHv+D/2v/nABWAB4AWAJ5/I3+f/06ADAA3w1S9qkILQjx+SMCegC5AOb8C/x0/mYARwA//WYBVQA//toA9v5pAIH9aACx/tQAx//8DH/vBAmSB5v5DAFeAPkARP/C+5D9HP87AO38JQEx/7z/8/5p/jsB4fzGANP+2QDTAAcLeOkFC34ER/pu/vwB5P8d/nj8D/00/5QCQvxlAiQBfQA9AB3+6wCO+14Anf3BAAL/KQ067gQJrAe2+r3/tf+BAAv/H/4z/sYAfQEL/D8CqAH2/vMApf/IADD+bQAsAE0A8v+hDEftfQk4B8r4TgBLAL3+w/31+zP+pv9TAEL8ewLzAbEAnQCC/74AKfyoALYAbwCS/3MMHu0TCWsHbPqQ/xMAbwDU/fT8hf9w/wAACP0vAsMBggAD/xT/6wCv/O0A3f4rAfb/6gsz6LkJqQan+bL/jQCdAGf+lP3h/I7/RwFV/bkAm/9//U//uf6WAJL8jAFd/4P/4/+VDmfxQAmHCI75ygJLACz/OP0i+yP/yv9r/wP94QOr/2T9PQAKAEYANf7yAKf/TQDe/zoOLu/XCBEHNPxxApn/nQBJ/eX95f0GAEEBz/vTAZ8AEAAh/6X/wwDr/N8AngBm/1YAsg0i8KkHIAil+JD/GgF2/y7+Ivtg/oL/QQAZ/XUDgwF+/nz/ZP9v/1n9ywCKAIcAVP9MD2b7ewb+Cb34nQIx/8b+af1z+lz9+v+n/w79LQQQAHT++P48/wH///wxAJT/nwCv/x4P0e+LB/cGs/lOAOT/UwAL/478//3c/wAAP/3IASYDsQCv/wUA6wAT/aMAMQCHACj/ExGP+y8E8Qn49/cCSwAVAev65/pk/1ABygAn/McCPwRtAYv/5wAeAOX9OwA3AUMANQCVDnPwfAjICC76AQIRATX/Lv7I/Pj93P/i/7v8KQNEAQb/7gAtAPz+u/vF/6L/CQG2AKcPf/ltB2EIsfjqAEIAJQB8/PX7ZP92/+IAMvwIA8ECFQBlAA//uQA7/SQBTwDUAYj/5RAM/+QEdwzu+GcE5P+a/7D7n/kAAND/y/6++RIEcAPWAP7+TAH+AQT9eAFJ/rIAbgCyDQbvBAjiCI75sgBLAMIA2f5D/qr9NgCJ/xH8cQFSAlkAOAAo/08Bd/2RAQD/SAEYAGcG5b80DzX7BPO49/kCQQT7AXIDRfzYADD/SAL/AHb/fQHI/5IAawPt+339XPvZ/3D/OgaPxm4JuPwW+nj7/AEaA0oA2wAk+jAAAAAe/ysAvwDx/j//CgCHAEn+xgBn/lf/XgHfDX/vbgogCE74IwL+AOT/o/3Y+17/4v8AAGD7BAJ3AgoAuwAFAPoAg/w7AHYAIQHS/lcN9eybCakGBfjI/3EAof7G/If84v6y//r/a/3TAYgBfQB6ACMAmgGD/K0AHf/2/zf/KQ0J8k8HhwjW+DkCvv/r/qP9j/uh/iQA4gCu++kB3QFeAEX/S/9AAff7fQGK/zAAH/9GDIjr5QbqBqL3FwGpAPIBhPwZ/Hr+lP9C/yT7OgIh/yr/OABGAFoAL/uRAcD/DgAy/4QNnPAjCrsIjvnq/6L/HAB6/Tf8U/6U/1MAtvqRAjUAX/7V/sQA/wAg+wAAFAFSAJv/ww7B7dYHkAZn+Cz/bwH5AKv9Wv3P/tD/7v6V/PMBcwHs/TMARgDIAIH9DwAs/ysA8v8jCt7k1wkzBeD3pv7PAAUCX/7Q/Hb9EgA1AUX9SgI2/1X91/+NAMT/T/18AA7+7f8kAbINMvJuCaEIifcXAXz/Y//D/Z76tf4eAHcAvvtGAW8A5/2W/wUB/wBD+8r/igDV/h//Vw2Y7V4I+Qe79y0AlgBcAGn9DPuS/7j/gwH7+3YCUwFjAN8A+/8sATb9IwCU/zH/PgA6Drf7XglMCoL5cAATABn/o/0i+6IAKP+z//D7GgEqAI7+BQD7/2H+EP+KADsA5wB3/mgOIfoDBrYGTvg6Az3+7v+V/Pb6eP+4/1MAOvv+AXoAEf4pAL7+GQB5/Bj/4wDa/qD/bhGb+hEFFgl4+skBDv5z/qX8Cv0q/7QA7gCd+2EBDQJp/1T/ff+lAHv+0v67/mkBrv3CBovD2Q2h/e7zjPgjAUEEkQH4AA/9JAAA/yEA9f9aAE//bf88ANEBnPw7ALD9Zv8mAPYJleAxCesB0fY2/SMBBQJU/87+h/6I/18AU/6tAev/yP2nADcAqgAE/dUACv/3/tr/sQXkydgM8f7s8tD6NgFyBdf/xQBZ/IL/3P+X/+r/9f9TAYz97P80A6/8if+1/Mf9hv78DDru5ggEBxj7OAAtAa8Awf52/vH7pv/KAEX7+gCjAZwAF/8U/18AzfxkATsAKgJeAZUOn/2nA3sINvhEAuIA6/6E/Cn7TgD+/okA8Pv+AfMBQP2W/6D/8f/q/Rj/yv90AOkBzgyc8EAJFglT+skAav/b/0b+6/7Y/SYB7v9e/C4DWQHwAAX+zv+4AXz9Jv8sAAH/y/9MD/D9AwZhCOf6vwO8AEEAIP1G+5L/zv53Aef8rAIJAcj9hv/EAEsA1v3QADv/6P+l/3MM5eq5CWkG4vj2AbMANwAb/2L8DQDo/wABz/skAlAAVP67AEEAUACz/Zj/u/5XAHD/aA6X94oGCQku+loBHAD3/xj9Gvs9/9b/dwAp+7wC9gLBAM3/AAFZAYD+6AA7AJ8AhgDUD2kIfAduCN37lAXK/q3/bvso/On+TgAkAA79ewJNApwBlQMyAGgBFf9IAlQACgDq/m4RaQiKBcoJGPvLA4QAPv9T/FX7n/8SAFr+J/ysAoYDRACTABkAZf8m/gAAQP/BAH//uBDjCLcEKgwq/Z4EyP/S/1P8Kfsd/3P9xf+i/egCrwBF/ikAh/9s/aH/f//1/cYA3ADaEk0HtwUNC1v9LwTPAGP/dPx5+48AZgCD/yn9zAO+AcL+NQHUAef/of8J/7YATQHV/wIQ4whdBtcJ6vsOBTgAHADO/Gv6+v+KABIAs/s5A2ICfQAZAKsAEwHJ/9j/iv/xAKr/eQ8YCLgGTgsC/J0C6QFKAH77/fqMAVAB0P9F+x8CaQFu/w8AX/6i/r//CwEUAq4A2f1uEZ4HPgSPCwz7ygKpACz/Kvxt+DQAIP6OAmn8nwTOBKwAk/woAEABFf9tAGgA/wFUARMRgQYvBI8LNPy/A/n+LgD//Nn6TgD+/ioAwf6fBJ4Brf4I/1X/Uf/l/bIA+//KAI3/9hEkB3sF/gkP/C4DCQBTAEv8Dfod/3gAg/+X+x0EAQOMAZH/7P9LAGL+7QB7AEsDWv64EHUHtwQaC+f6fQRCACUAIvzv+SP/fgDW/yT/AgT7/0D8kwAKAIj/HP7tAHYAOgBpAGgOV+/1CcgIs/mdATgAUf+S/Tf8qv2a/4n/afwJAg4BvP8ZAKD/uAF8/dEB9v6LAUsBlQ6C/MYErghF+agCqQDb/xj9yvrc/nz/1v9//MEDUgIA/2oAZQBQAMz9bQCKAOcAYv9+CjvkMAZqAXj6Wf9E/28Aiv1U/O78pv9NAJr8GgFTAeH/dQDJAOYABv8BATr++/+S/y8Q5wvxAEIGePrgAsMBeABI+l36v//+/gYAC/4PApMB/P1qAIMAKv44/7b/XgBNAQUAlQ4QAnoC3Qan+Z0CBwEAAM782fp6/u7/j/8v++IC3ALWAEcAtQA2AWz+rQDZ/37/QwAvEK4JTQO+CUX5IwMTAO7/dPzn+tz+yv+t/4H98wL4AZj/IwBV/kn9bf3qARj/rgCBAKcP/wlp/r4Ewvq0AhEBQQAS/Ij6QQAeAKH/U/xlAosDCgBt/4gA2f6X/wAAmQH2/9r/AhAkB3sF4Adn/XEDQgDr/rj7TPxE/0D/HgBC/P0CtwIuATX/8f90/7f+av5d/+P/nv7DDo4FegQgCFb7vwLK/o0BIvww+7v+vv/QAbv8sQMRA+z+uf8j/1UAe/7d/zYAxQHQ/20J/ugQAsz/ePoAAIb/cQF6/Zv+uvzQ/9D/1P9KAgf/Wvzi/7oAUf+I/93/3f/j/5kAGAxs6scGmARz+E3+2ABTAJX8+/wj/4L/y/7q/xUBjgEW/QgBh/8T/HT8XP5d/2H+OQCPC1DfFApfAg73vP2LAbQCZf/N/0L9+v9TADL+YgDEAPD/UQCwACcB5vzi/9j+Sf54AIQNwe0xCUQHYPqdAo//gQCC/VX7sf2k/kj/LPxrAjkBCgCg/w//cgFh+ygAtv5NAe8A/Ay48bkI1Qiq+nsBmf8uAK38tPqd/RD/7gC++90CEgIvADX/UP8sAUD9fACn/9kAjf9XDcHtAwbbBdb4WQDWAVYBzvxc+67+GABBAav8ZgHUAKf/hv88AJsACP6r/kX/Yf8AALgQlgEiCFEXp/RHB5T9GftH9zjy5AK2/gYBAPhvA0sDqP5m/qX/GAHo+0sBAQOVAdMA5RAcAfQGnxdE9HMGVPxO+pj3C/PYAvj+HQKP+NwDywMl/yMAHv8FAKL7PQEfA4YBZ/9oDiX91gaFB135AQJ8/4/+p/s/++b/kAAMAVP8twJaBNYA+//7AFQB3PxKAHcCDgDN/rgQxgdrBIoJovzsA6kAPv+l/Ej5RP/Q/xIBEfwOA9oDlwFe/2T/pAFH/zr/RQH/Ab3/LxB6APUJlg7x+TAFt/5a/1v8DfnaAQwATQBN+koCPQLr/98AugB9AK3+bgGFARwCfP7fDRn+tgIGCMD5cQK1//7+uPtH+hD/ogAA/7j9DgPNASr/5/+C/w8AU/4PAHEAAf+2AFISAABPCFAMIvpPAgL/uv1k/Lv6XwFk/9AAGfvcA9oDTgCq/zIAXgEG/JQA6AH2AOr+5RAUBbkIhw3R+54DRP9j/1n9n/k6AMT/QQED/XUDCQFf/fb/4gAV/+/9+/+jAKkAIf7lEAAAiwegDcL6GAMX/iD+ev2f+ZwA3P+bADT7twIwAPb9zf95AFb/9P1gAvYA9v/5/toSgRDICR8NAAAPBgcBJQDc/Yj67f8YAOj/efwDA0cCvf4//yj/VQBfAMX/bADV/8v/5AgU0OcKPP7R9gn99/9BAP4AJf8U+6T+d/8sAEYBTP+t/oH/4v8/AoT7LQC7/mUAyQAeD/8J8P0MBVP6kgJnAGP/wvpV+xb/HP/KAWP84gK7A8EAm//E/w8AbgCs/13/rQFzABMRhQmIAYUHh/ueA88Az/4a/Br7FwFk/4//3/34AmICbv65/28AJP9K/az/7P9SAD4Apw9dCQD/AQZ4+vcC7f+x/Tf6gPvZ/7L/7gAh/DkDdgP2/9r+Rv+c/wv/K/+i/+j+rAAIE6kQmgi6DWIAXAQjAToBIP2W+xMAZgBNAJX8sQKGAwoA+/8ZAPH/BAFyAFQB5wCq/74TjQ+pCPMP8f4kBRMAgQCP++n4ggDc/18A4vrQBGMBif32/0b/BQCZ/rcAzwAlAp4A5RDnAV4IthaE9VMIpv2/+1/30fJCAjT/dgLJ+YkFdwJV/D//ZQAZAFH8ZQK8AuwBv/6DBbTDJA4T/Qf0HfiGA20DWgC0AlX7igDi/9cAyAFAAG7+8f8LAlcEW/w9/b76NQCl/wcLcONNBDH/avn//mUBuQCj/SwACf/wAGX/qP/E/yoAbv6+/yMAVv8L/LcArP7j/yv+SwdSy9gLxfzO9Uv60gMHA7wAigHx+4oAxf6d/zEASQFTATr/OAH5Ae/9lv0T/WUAyf7ZCkjj5wrLBFj3yP4TAEEALv7X/Cz+vv9BAPL8bAFQACX/cv+w/6UAUfx9AaL/3v8iAM4MQ+oxCDUG6fZN/p4BTwIT/+v+Tf6v/aEAWPwFAfMBrf/X/78ANwAO/RkAif3PAUgAuBCX97sNjAoK+jgAcQC7ASj9yft7BVwB4QJm9/H+If/lAGMBoP+O/j3/5v7J/q0Bef3rE9IQ5QbPC5YBWwOgAK8Asf6y/B3/qADj/jf8DQT/AAD/9v84Abb+Iv3oAOL+EwHl/usTPxL0B6sMBQIZBKkAmv8+/pf6RwCO/7//zPo4BKUDEAAS/0H/VQCo/s//lAAdAFEAkBM/EhMIdQseAvgENgH5AN78E/vI/qz/v/7P+4QE+gNoAX8AGgF4AGQALQBP/zkByf41E4QTbQieDEMCqgTYAAkAmv1j++3/ZgB9/3H/WgPc/u37VgDO/1H/C/+yALb/CgAFAOsTMxNeCPEJbQTWA5YAaAF3/kz9GgC4/4//bvzzAs0B9QCW/6/+pQD8/oEAVAEOAWz/rRJ4FBMIgguWAYgEvADnACj9q/wW/wYADf7J/YsC1ABOAL7/zv+r/93/mP8E/kn/PP++E/oQiwhQDJH/GgZLAIEA1vzY+5//yv+n/vL8EgR+AQH9fP9u/hkA0/8PAMr/VgJ1/doSSA4FDHwO5f5oBhwAbP+7/Xv5NAC+/y8BoPwuAzH/ivvi/2T/lgBn/gUADwAYAIj//BR0EYwJ4w4sA9YEXgD3/2f+XPs9/wf9X/+7/CMDpwKmAT//agC5ALr/1QAY/z8AtgAZFCMRyAgnC+MC+AT+AMIA3P1V+9P/av9a/8793APL/4X60ACM//H/3/6yAPH+eAEwAH8SaBLWB10MGwEkBYb/UwCg/sL7WwBmAIP/SvsjBMsDPgHLAPv+/wDT/3//8f+g/yT/zxQHEKkIbQ0FAn0EKP9DAbv9Ivs3//AAJP/f+6ADBQTwAAAApf+WAB//GgFs/lEBgQCQE3EO1wkQDEwB1gQvABIAYf1s+Ur/9P+DAFD9kANBA1kAbwBk/6AATv5jAI8BVgFa/n8SVA25CBoLO/+oAi8Aav7c/U37rP8qAA3+gfsMBaoA7P09AKEAwP47/XIAGQAJAuP/CBO6CEAJSw9l/IgE3f75AE376PmCAKz/JAAk/f0DQf9G+ysBkf+1//f+2gBjACEBMADrE3EO9AfsDBkALgOgAHgAhPxG+2EAFv8pAWn8hQMkARX/5/9QAHn/Af/7/1QAiwI8/zUTlQsSBvgM+/2TA+b+CQA7/In5WAFM/+7/yf1OBF4B0v6+/xABcwCy/uf/XgHPAED/CBOND8cHYg4MAOIFyP9cALX8QPmS/7oABv+l+moDZwLbAHcBjQC+ALr/JAHKARwBH/+4EIoCqQieDGD64QPv/iL/KvyI+qABEP+VADL6DgO4AVT/i/+0/pz/0P75AfYACQGn/kYUygqqCnYRW/3tBXz/jP39/fj4TwIYADYAcfvhAy4BEf6xAAUBPf8m/ikBcgEAAGT+GRR9DaoJjwu5AFsD1gFfAZr9IfxX/9r+1gBm+5ECiQQpAt/+af+MAL//TwCn//8B/f6+E1wTfAi6DeABUASeAcsADf6e+tn/GgH1/d/7yAG0ABb+pQG6/4IAkv9LASL/bgF6/5ATdBF9CpEMrwHMBXEA8gEo/RP7MP+4/4n/h/s/A3cCkgHfAPv/WQFR/4EACv/KAP3+oRTSEJsJxw3UAcEFfwI6Acb89/ktAKb/rf8c/IsDAQPm/6D/eP/IAPv/3wAeAGUAd/6QE7kSuQn4DCMEngPfAYoAw/3Q/Lv+cgDK/+L8qwMOAUn/r//Y/2kA8v4uAXv/YACl/0YU+hB9CTkNcQE7BXEAJwFG/mr7OgDi/7P/Zvs4BHADjQBF/yj/VQDi/2QBLAA0ASYAfxJIDjIKkQxAAQIEYP+vAGn9Tfs3/3D/EgCM+80CZgPLAD//h/+h/4r+5/9i/2UBVP/JEX0NBAmcCxT+iATk/63/ZPyI+vr/3gBm/tr7wAQyAm7+P/+r/1v/g/8zAXcBsQIo/60S9w0TCR8NrACIA5YAUf/c/RT6n//i/1kBOvuPBOgBrf5e/3P/Pf8p/07/wAAYAHX/JBL6EHwHqQsZAFAEEQH3//T9VPxbAIj/Qv83/s0CYwGI/uf/AAAZAJL/RQCF/2ABGADaEkwR1wgaC0wBGQURARwAo/1V+iP/0gB9/2P8SQN+ATr+kwCW/30Awf7yAHsA3gCBANoSxhF8CCcLWwJnBIEBuQBf/kb7jv6m//r/yf2AA5L+j/wAAJwANwD2/+L/2f8OAGcBYxOdEX0JdwyMAnIFZQGdAKv9Gfy7/kD/if/i/MAEzwBU/m8Av/8tAG//YwDAAL3/ev/aEjwPmgilD8UAZwSgANQAD/1d+icAtv6//w791wIOAa39d//nACgAOP/3AOz/xgAy/zUT6g7lB3oNqv+qBSYA8ACX+zH6Cf8qAI//yfvNArgBeP+R/8P+wwBW/5P/2QA0AfL/UhJMEakI+Ax7AOEEJgCfAWn9MPuY/7QAGABp/J8EhgMAAb7/AP9oARQA1QCFABwCvf9jE/cNfQmeDAAAywTk/9cBdf+W+xoA7P6mAOL8OgJeAY7+hv9L/6oABv8pAWgBnwBNAJAT6g6aB1MNlAAZBREBJQC+/O76dQD2AND/Rfv3A3YD1/5RAB4AUf9i/vv/+wB9AZQAkBMHEG0IxQxKAMAEtf/b/5L9XPs4ASL/HgCE/PIDJAH7/qr/yf9pAGkA7QDKAHMBev8ZFBcSIghBCwgDwQVLABwAoP5b/Ff/KP+mALD+gANQAEv88wCR/xX/7P8GATsAtwC2ADUTwg7mCDsOVP8DBgAAeAAw/QX6RwBw/yoAu/zhBAgCmP7V/g8A9v+h/14AdgD2/9f+uBAYCPICCwpT+pMDngElAPP6rPuL/6IALwFu/KYDlAT7/wUAWwCbAND+2gDZ/yECbP+VBq/K6Azf/OLzS/qSAuICewCSAIP99gCbAOT/qf/l/6IAPQD3AbcCavxE/878pP/o//sEZ8bJCl78NviZ+4sB8gHEAA0CaPsE/8r/3P4bABUAov9vAOz/QAGf/ZP/RP33/n//GAza4QQKGQXH97z9V/94ABv/A/3t//T/m//7/VEBaQHm/4v/Rv9tAdf8qADY/aT/Av8jCuvZugtsAgL33v7yAQIBnv+b/rH9KP87AZ396QG2/zD9PQB5AZAB5vyeAB3+ef8iAPwMHu1PCDgHAPstAesAnQBv/jf87vzW/xgACP2nAmMBFQCv/xoCuAFZ/YoAj/8wAGkAhA3d7n0J4Ac4+YYAfP+k/2H99fsq//7+fQBN/E8DkgK3/2oAv/9PASf9igCs/3QAHQAvEDH8ewUtCHP4DAFeAD7/b/4w+wn/QgBHAsb6KwE1BFgBagBbABr/gP49Aa0CvABP/7INR+0ECWsH/fkBAd3+lACI/p38Bf6g/18Befw1AvgBUwCv/4gA/gGa/dEB3f90AHr/AhB1Bz8GswqM/YgE9/+yAZL9avt1AJAAp//l+4sD2QB+/noAJAHd//X84AEnAOwBuP/JEV0JEgfPC6X9iANnAO7/gfoy+R3/VAAYADr7PwNGA2gAMwCW/5EAGv/fAMD/GAFU/6cPQAgQArkH5/pbA0kBAAAn+sr6sv8wAJX/9f0dBDUAmfseABT/Vv/f/uL/qAC4/+/+UQpM3KkHf/9g+hb/wwEXArn+rwBr+rL/AAGKAEf/qgB4AY7+lwAnAeT+BgH2/gQB4f7ZCqHfUAsUA6z23f2BAU8C+v7d/QL9vv9BAfD9ZQIIAqcA/v6l/jEBg/zLAOz9dP+oAPAOwe1eCJIHz/pDANr/XACI/hH9RwD6/3cAJPvDAdcClwGdAEv/MQGL/Y8AWQFlAQwBVw0q7BMJXAbA+WP+VQDu/1f+af34/UIAuf4v/VACqgCNAAoALgG5AGf+gQBT/1cAs/+nD/z8qQY6CCf8UANeAEX+3vxV+wz+mv+mAPL8oQKwA0kBaP8jAC7/v/9tAPYAFP+xAPwMY+4TCVEHCvrJAUkBDAFG/rr8Ev4u/9wAyf0gAYoA0f9j/27/3ABZ/bcADwBgAOsAihCSCA8A0AYY+3wCvv9TADf6Evww/4oApgBp/IYC5QO2AWj/eP6X/yH+VABoADAAQQFzDGv0WwI7A+D3WQDYAMIAEvzz/Wn91v+//3T+AAA+ASr/TABWARkA3/5FAMn9qv6QAM4MnPBsBQ8BJQCRAOIA4AFX/gj/Hvy2/kL/W/9BAG8AWQDX/8T/PAAp/xsC+//xAHMAXRD7Bi3/+Qfi+L8CkgK9/j37BPtE/zwAlAGX/QoB1v+o/mj/pgDE/9z8vQEs/67/Av+nD1UDLgITCAX41gPYAFH/bvsx+mT/gv/6AAD+8wJZARb+QgC1/7H+lf3c/vYAkf9NALIN6PddBkkJLvrKAqv/iP+P+3n7Pf8qAIkAP/1lAhf/UPxMANgACgCS/AICrQErAX0AlQ6z+GwFyAhF+Z0Ctf+//8v6Ivv//UIANgCH+4ECUQNOAMP/Gf/i/9L88gAA/2//+QA6Dvz88gIGCI75GAMtAaT//PrZ+kD+cP9xAAv8vALMAsYA4v9u//v/Jv5FAPb/SAGGAGgOi/ioBIcICvqHAs8AUwAK/FX7Wv6+/w3+vv2nAUkBAP/d/+L/AACy/sEA2P4n/0sBlQ7o9+QFuwhq+RcCc/8X/n77jvw5/tD/cv5K/VsC4wF4ANoAkf8mAgT9GQDK/z8AQwCEDWL4IAWFBzH79QDR/84BO/wi+1H/+P6PAE36zQH1/6f/oP+C/1UAQP3QANT/g/+9/4QNwwTP94kO//D4Bdr/jP0w9uP2dQB4AKf/j/oyBXADX/6GAX4BL/7b/ab+PAFNAK//sg0d9/MEqQZq+S0BswC//1b7hv2o/hgAAAC7/MMBBgMkAeQAvwEKAHL99wBFAbcBYAA6Dvj59AVhCNb4OQIvAG8AGP2d+x/+JADu/wj9ewLzAZwA0ADx/+3+A/4xAIUAaQFp/vAOgvyJA9MHgvk5AhMAgQBT/I/7tf4SAAAB7fybA34B1/4//xn/AADf/vb/4v+CAHMAhA1K+k0EFgmz+cj/0/7UAJ38pvqf/wYATQDR/rsDmAGt/qcAkgDn/9X+aABsAPv/8v86DsYHwvspAW/7vgC8ALkAN/qd/Jj/5P0MAVP+sgFVABv/3/7Y/8b9BAHa/B4A5P5WAPAOPAUs/ikByvhwAXP/k/wF/rD/yP42AIgB8P3HAiIGkgF8AecA2/vB/pICSgDy/7kBeQ8wBtH8NgEH+UQBWf52/8D72fnI/g7+0P9F/XEBaQHGAPP+KAAa/w798f/A/hwBrwFLB8zLYAwq/PP1VvsyA8kDYgDj/x78fgBC/+//9f99/hD/zf/oAa0CM/wc/9z8GAD2/wEIc8UkDbb71vMS+WEDSgQxAPABQft2/0j/5P8gAQf/9QAS/+L/cAPH/Qz+a/vy/2z/wgZax34Ndfvu80r5RwLlAykAKgLb/H4A6f7OAa4A4v7W/zX/2AAcAhb7BP9h/KkA1f9MD44FV/jUDfPwGgdVALH9YvYJ9p//rP/cAE38NANvBC8AP/+//xH+Ev4D/hQBoP8RAUYMEu4wBxEHvfhOAHoAnQD5+9/75v/W/xgAefxlAnH/Wf9o/1sABQA//j//xf/L/x0AOg6P8fQGEQeC+d8A1gGKAEv8Ef0D/wwA1v/R/NgB7AKCARkANwBFASH+nwGP/64A2v9dEPgDpwKXCWD66wKzAGYAP/q8+QX+3P+mANT7WgPHAgAA5/9p/7kALv/w/iwAZv/C/98NJvOZBegFXfmnAI0A3gC7/br8v/88AAwAzPxrAnkBFAHs/9P/fQDl/QAAGQDL/84A/Azh8ZoG6gb9+XsAxQBmAOT9avuy/3gAKgAn/P8AjwCD/h4A9v8z/6n9wP8KADUAuP+yDdz4xQO2BuL4AgM4ABwAjPyH/Ir9KP8YAAj9vQFtAjkA7P+/AF8ATP93AOL/KwFLAVcNc/AwBzUGHfj1/14Av/9f/pb78v0eAGv/l/v+AW4BUwFMAL//uQAJ/fcAWP/FAd7/3w0i8DAHXAZC+CIBEQFWAVH9GP3R/QwARwDy/BkCWgAR/vb/tQAZACL9gQCoAJb/uwCVDsjzqAUTCMD5IQAHAQwBmv3Y+xD/VAA2/+X7DwEiAiUAfwDTAFMCnv4+/ooATv+jAKEMW/L0Bv8EJ/wMAbf+v/8r/4b99v5i/kEAIf6FAysDp//pAr//mgFj+goA8f8nAHX/GAyc8DAHoQjA+er/XAFfAT7+Nv2K/bL/RwIn/KcCQABU/noAlv+Y/u/9LQCF/5oAYv+PC8jzMAczBer7ewFz/2EC7/yz+1r+1AFZALn7XwNlAHX7sQAo/20BLP0QAd39TQDj//AOi/iYA3YGmPgiAUABDAFs/C79Bf62/u4AVf2nAcADfv8UAGT/TwGQ/Xr/ov/sAPb/oQyj9nsG9wbM+QEBOADk/3f+N/xhAPr/fQAh/PkB4QJjAJv/CgDXADX+WQC2/zQBQwBzDNTyXQZpBqf5ZP8HAXQCtfzm+9H9yv9ZAK776QFeASoAP/+1/1UATP/CAUAAXABf/mgOIvBtB4MGjvnT/2cAAgH3/J380f3s/lT/JP3eAZMBpwBt/5b/kAFK/eL/GP+fAX//cwzl9JoHuQel+EMATf/b/1v8XPuo/u7/0f6w+qcCPQKCAAUAagAZAE/9MQDAABMAl/8eD9TyAwYvCSL6cACnAQUCd/4q+l7/W/1rAGb9PwNTAQABRAEe/7QAW/9fAWf/AACI/ykN7fBsBpAGnfqnAGcAEgAV/rL9of7K//T/dPz+AUoAwv74AFsABQBZ/SMAe/8nALP/DQ6r/CAE/Aji+A0DCQDS/zL82fqF/wwAawC+/SQCAACd/goApf+6/5D95/+eAEn/UQB5D7MCh//LBML6fAPrAC4AsvqW+67+hACsALb8YAJQAKP+RwCNAGv+Hf0AALv+jP9BASkN7Po+BAQHs/l8ArwAUwDx+/f5M/5Y/7/+Kf3oAlUA7wGG/y4BtABb/DEAnf/M/jf/Vw2P8ZoGnwfi+AEBQgAcAGT8N/ta/mAApgCd/Q8BqAGnAP7+Vf81Arn8RQAF/7cAXf8CEJYBXANUCJH69wMcAMIABPu7+hn+eAB9Aaj7/gE9AtH/RwAAAPAAAf/GAOz/jP8mAMMOl/epBxMIYvsuApn/CQDJ/vT8EP/GAPoAq/wDA6MBaAC3/jgBkv/e+2gASgFpAQUATA8I/HoE4AcT+Z0C7f9H/xz77vpa/gYAj/8p+8cCRwIKAP0A2P+w/zH9ef7A/x0AWv5MD8sAxQIgCF354AHiANv/mfo3+5j/WP/7/Wn8oQJ3AvD/uf/i/3T/F/4GAbH/IgAo/1cNq/yH/uUEQvjgAnoAqQFy/Tf8qP7i/2X/AP4vArv/nf7i/1YBpv9j/cD/MQDG/0gAsg2FCbP7agF2+XABNgEuAOP6PvzT/8T/dwCw/mACIgKd/zP+CgFW/yT/cf/K/xMAH//kCGDhAQO2+4X/WQDyAXgAnfyw/9371v9f/6X+jQC6AGgB+/+NARkAH/9PAC0BYf+2AJsJotV+C/v9h/aO+8EC4gJqAJP/Qv0wACQAuwAvAgH/VP8PAC4C7wHc/C0AsPwZ/4cClQabxfUJEPwT+Y77bALHAmIAMgGf+i7/TQAWAr4AvwDbAIb/VQAwAsf9SgDY/cz+lwHqA9W91QXv+AwAp/+uAvkAf/6oACz3wv6UAlD/lP7i/o3/sQBLAKH//wCO/5j/Tv8bAWcGIc/zBC/+Of7UAGcA3gAN/hf/sfjs/kcArf2J/90BjAHx/y3/CgD7/58BdgB+/ysAww6yDIP2zwCp9XECiwGk/9L3Tfvp/hgA7v/7/XYCwQIA/4QA2QHl/Oz/pv6x/7j+r/8MBm7MxgSx+b39vP2NADoB2f5XAf/41v/o/1D/N//8/vb/3wDE/9YB4v/c/nb+vf8wABIJcdmKBTgCjvkW/3gBywBn/gr9vPlA/zsAGf/0ADAANf9P/wr/tf98/e8Bxf/nAMAAzgwe7U8H6AWR+pIBxQCa/zj9h/wM/pAAFwE//b4AGQHLAIkA0/+vAMz9z/+s/poAHQBoDlb5LwWFB4z4TwEx/ycBf/5E/ZP8egHoAIr8sQIgAOL9F/1RAicBwv0w/x4AnwB8/rINk/QgBCEDB/l7AOkB5P8u/qT8z/7E/5X/zPwKAcgBXgAZAHQBiP9t/XT+lAAJAYsA0wfkyTMNLgMY8bv7vv+KAIX/5P7E/bL/XwBI/GwBFQAAAFn/gwBJApT6xwFi/1L/pf+DBX/Ebwye/ML1KflsAiwDSgCCAcf8WP9a/9T/iABFAFkAw/8AASECVvx6/yf+Gf54ALwDP7zVBV/3ewAh//AC1wFM/2UBQfSC/+L/vv8s/9v/cwD5/EEAkAGD//b/U/+3AYQBDAYmvsoNY/mb9PD3fQPiAsQAGwI++jwAxf4pAd8Am//1AJb/yQA+BCT8cvzD+owACf5WBZjCmwmk+Uf6pv38Ab4CFgHFAE35SADF/8EAYgCr/zX/xgCcALgBwf70/dz80P+n/uoDrL32Cr75WPcS+TQCGgOJAQ0CQPk6/4///QBcACAAUwDLAFsBQwTN/Ar8TfufAEX/eAchz/YLRv3s8rr5ygL+AtIBOQG3/RQBlf5g//D/owGSACkAgwBFAY77QADi/a/+DgByBNW9qgmX+cL6pPuUAb4CxAA5ARj3uP/uAMP/c/+G/7z/yP90AfkB5f1I/mL9D/+l/1YFxbuLCL75J/xu/dgAhgKsABsCAvg8ALIATQA2AGMBp/8AAOv+SwD8/qf/Mf46/14BwgbUx7kJBv2W91j9swDyAScBKwEq+s7+ZQAO/8MAdQBoAOz/h/8EAUr9qACr/Sf/uwBhAy7E5glG/QX4pPo9Ak8C6AKIA5/6Cv9lAD//U/5y/sz/fwAVAlID4P3m/hP9x/1//80EHsIVDXL/s/TF+jv/pgADAiX/TPzI/sX/a/0AAH8AogBK/5cAkwN+/PkBHf5r/wcBeAc5zZwMUgLi88b8JgD3/zP/Lf95/DAAgwHn/EYB4wGSAI4APAANAl76FgJm/d/+j/7eBULJnQ3RARHz5/pCACUAiwBC/2f+AAAYAPL8JQEn/yoAw/83AEgDtPmoABj/kf/t/0sHJchRDd4Bc/O7+6L/mv8xAA8Auvyq/uL/6vsmAKoAsv9j/zIADQKy+goAU//Q/gUALgheygYNvANn81j9EwAcALwA+v5t/v7+1gHP+/8Au/94/wgBCgBoAeP7QQHyABgAQP8dBwHL2Q71BazxH/zV/X//XP8t/tH9vv/cADr99AD4AQUAVP9BAF0CYfvoAF3/TQCg/0sHbsycC2YF8fS7+0T/bwBaAHb+ff0m/i8BC/zfANQAnf6OAHkAXQIG/Hr/yf7V/0MALgj4zo0MpQRR9KT7vv/CAJ7/GP4v/cL+uAFF/eMBB/95/uT+WwAXAlf7qACY/jv+SAAdBynLbwxy/8nzg/tHAhEDUgBCALT87v+b/xn/FQFOAVkA0v9LANYB1PuY/6f9NQAKAAEIn8j3DPUAM/Jt+77/kf+W/2f/3ftk/zUBA/2CAMD/Wf/i/0sAJgJo+jMBRP5r/+X+sQXgxn4M3gHM9Mb7V/+R/zkAJABW/Xb/iQDc/N//QABp/1n/bwBJAnf6rQC//QAAeAAuCL/M+A66ArHz3Pva/6T/agBg/6f8gv9BAT/9yQBZAXn+fP+IAJQCVPpQAQn+Sf4MAaYHg8fJDN4BvfNW+wz/XAB1/68AqftS/zYAxvxAAcv/BQBlAMT/mQJS++QAGP3Q/0MAQAkEziQNWgUO8v77lP3G/t//wP03/3D/ygDl+zEAWgBk/8P/QQBcA5j7aAAY/sv/y//CBszLyQx7A73zpPugAOT/3//H/mP9pP76/9z8lwEQALf+6f77/hgB5PrlAVP+iP+z/3gHEc0jDBcEf/Mq++T/3gCe/7L97fr+/ugAY/zE/7oAPwAFAGUBWAL4+vwADv9v/2AAeAcyx6wODwHW8x76AABvANf/FgCg/Fj/vgA3/J0Aa/+Y/lT/tQA+A9D6MwH7/tD+kAB4BzXK2At7A0zyjvsmAEoAK/8t//j9yP4kALD8TAC2/xD/Ev9B/wgCbfpFAEr/Hf+UAHgHbsxhDoAFAvJA+w7+PP4hAAL+5f0YACMBPfwEAl8AEP/G/sn/4QBt+t8A7QDiAbX+zQS5vAYOtvvJ84H4lAFtA+sBEwPc+Rb/lf8hAH7/egDr/8v+PP9xAsH6igAr/Zf+eACDBe67YQ4d/O7zz/ffAREDygEbA3j6av9U/1D/xP+d/qf/7v43AMYCKvtzAY372v5iAR0H3M17Bkb9u/ym/f4A8gFaAMb/Z/kSADsCKf3E/9b/C/+q/2AATwEFAPX+BQAFAM3+Swdyz+QDs/r9/nsAwwGEAcH+QQH5+F7/QQCP/nIAEABZADMAoQB8AfUAYwB7AD//gQABCMbcfAcT/UX5Y/5sAjgEZf/FABz9gAGJ//r/cAK2/+H+PwG6AY4D2v7r/jX9qf9K/6YHp85QC578U/XF+h8DLwR1/1cBJv5gAI//fAE7ARP+nf6xAJcB/gHh/PP8EvsTAGz/VgV3vm4KMPnW+Nr41AITBA4BTgIZ+Zr/jwDRAIn/q//m/8P/+wARA3f9CvyS+x0A3v9nBiXI1QWR/FH5sf09AskD+P+9AW75nACsAWD/ZwDEAC8ArP5RAb0BJv70/VP9xQGBACgFZ7xiEB38JPHk9d0CggQJA6gA0/pG/xL/YwAFATH/lwDuAI0ACAJS+w8AMP0K/3MCDAaLwyQOvvm29fz4rgIaA+UAvQFZ/DwA+v5xATsBfwDs/pv/JAElA/r8EP2r+37/KwBLBxq/YQ4w+dHxEvhhA6kFkQHZAvb5jP5g/KIDjAEEATkAcv/O/88E4/vu/Jf6Hv79/nIE5Ml7BVb+1vgU/DsDBwOTAHIDGvuF/af/PwFo/9QAKgDd/ZwAAABv/8z9P/5O/xMAvAO5vLsNC/o79fv3bAIBBE0C0QNV+8YAxf6wAIIACwAkAb7/JAKYA576+f1X+2v/QwA6BrDAAwfi+KX9If9HAhUBlv/iAKr25v6VAHz/xP/l/3gAegCw/0sAOv6oAI7+vf/AAC4Is81QC9YDp/Qf/IQAv//n//r+9fwAAGUBefzkAEAAvP/x/Xj/ngKU+ncA9f3o/4EA3gVax28M3gGJ8h76q/8lAPD/dQDr/aT+jwAZ/SEAIADH/xQARgDLAsb6BgEO/3X+RgGVBinLIwwFAoL0CPsAAPAARP8HANf7Yv6+ACT/YgCvAD4Bw/8UALMBYPy9AXb+AABzAGcG/ceNDEMB+PLb+R7/Wv9iACwAY/1Q/lkB1/xyALoAKv9e/zcAngL9+owBnf9m/s4AVgXuuxUN3fsT9BL5gQERA7oBTgId+lj/Wv8LABAAJQBZ/x4AIwABBCf6wQBX+4j/KQEeD5P0FAqZCsX7kgFq/1r/ev3C+wX+MACP/7v8SgJVANL90v/E/yIB1f6KALv/XP/l/t8NPvGbCi0IOPlaASYA2//c/Sj86/2g/2v/XvzeAfgBUwApAN3/xwH6/LIAcf/ZAML/3w1/79cIhwgg+bIAegBa/1f+nftx/xD/LwFF++4B+AHbAAoA8f+uAfP6bQDU/97/3P46DhLuyAmuCL34AQEe/8n/1vzR+pv+uP8jAQv8OgINAh8BHgBL/5f/T/1PAHb/IQFR/kwPwPfmCH8KoPu0AhMACQBh/RL8Qv2+/8r/j/ymA5L+tPqG/8n/gQFe/VABgP/L/1/+Rgwq7OcKdga9+AsA6wCfATz/9fvr/bj/cQAZ/VQDov6U/CMAyf9kANz8fAB2/+j/wgFzDNnrmwrQBl350//t/68AV/7B/IH+hAAwAC/94gLy/nr8uf9bAA8AJ/1ZAJT//wAWAR4PwPd9Cf4J8/pFA14ApP+o/ij8Ev6k/rn/P/1PAxj+UPtP/0b/fAHr/B8BQP9v/1/+/AzE8PQH+Qfi+HAA9//3/wX+C/yy/9D/HQEp+yABNgP1AIH/m/9KAT77YwCF/zAAgf4NDrjxXgmDBgr6sgAmABUB6v4o/An/SAAMAJr8PwIc/8L+LgDdABICJfsBATYAtwA5AJsJ4t19CeMDifch/4QAIQLX/xf/KP2m/2sASvsPAmkB9v+5/7r/aQBY/lUBU/8KAFsArAqV4PYKPQT49yv+SwBTAKj+uP4v/VL/QQBV/ZcBaQF+/6X/Hv9oAQH8HgDs/88AkgF5D6jvbgnICGf4kQDa/6T/Tv5U/KX/uP9HAOf6sgG3AmgAT/+XACcBi/09AcUAIv8TAC8QCPzXCbEJVvtmAsr+wgBs/N/7hf+a/wYBu/xEA9v/QP25/yf+q/+r/BUBLQFgAMv/Vw0S7hQKkgei9yz/EwDi/u/8avuU/pT/0P/f/dcCHgEb/gAA8P5oAR39Dv88AbcAx//NBAq9Qg3p+1H0o/mUASwD8wGnAVf61v8YANf+Tf8AAEQAkf+IAGYDO/oPAH/8s/7cAAYDIrsGDXX7zPTk9s0BvgL7ARUBvviO/7gA7/+TAAUAqP4UAHQBnQOO+8r/zvwL/l4BzQRLu50Ntvss9FX4KwJvBEUCiQJ8+1j/7gAAAK//FAEKAIb/qwBJAn789f7X+w4AWP/qA+67nQ2c+3j1E/rKAhEDugGfAor4yv9xAHz/GwAt/sL+5P5QAOABr/waAcT9Cv+cAXIEV7rYCjL6HfM/+pADbQPeAzAEAPt4ADz/a/8hACH/LwB1ACgAnQOI/D7+q/xE/+EAzQQWvGEPnPtk8gb3mwJBBAMCygLb/OQAd/83ADL/0v5J/+f/YAB7Ar78jv+h/HT/oP8XBBa8fguc+4T1P/kRARwEYAH9Air6HgCJ/n8AzgBFAPD/1/9k/yUDIv0ZALX7fv7o/0UEP7zKDfT6nfV2+AMDrQOyAcMCyflgAPT/bgCZ/1AA0QBe//v/zAFm+7H/cPwP/+YA6gPhvOcLTvsi9c/4lAHQAnYCTgKb+fr/d/9x/40Awv5jAFn/uv/pAnn8kgJJ/cL+AQLwBk7InAuTAl30KfpE/8n/tv9u/yX8qAA7AKv8CwB6ACD/hv+IACYC5PpkAcn+7ACS/6AEMr1/DmD9FfAc9kUDsgXYAg0CWwBIAAYBA//Q/ob/XgCB/8kAcgFZ/cX/SfyHAM4ADAaoxAYNPP7788/43wG0AkUCIwL//X4Alf+H/9r/pAAlADMAKQFYAtb9aAAO/YP+WQEoBZC8FQ3p+4zz+/b8AckDmQE/A4/7rP9U/yn/N/+R/9v/m/90AGcCnPx2/0T9jAAOAHIEkLwkDen78fRK+ZQBLAM9AokCovkE/zYAJ/7q/3b/WQDI/xQA+AKU+tAAXPxJ/2UADAa0w18KXvxM98X6IQLiAu0A0wDT+l7/s//f/5n/GwAv/woAff9BAND+rP8s/vb/2gENDnfzIgmKCfP6qAEmABwA/f3m+9X+KgCmAAP9RANx//z9r/8aAb4Ad/3GAGL/7ADV/94FmMIkDmD9h/Hx+N8BbQOyAXQBx/ys/zsAVf/Q/vv/fv9o/zwA7gJ/+wAAGP0KACj/oQwq7D8GTwYd+IYAEwBTAMD7A/2N/Bb/Zf/B/DUCEQNzAJ0AeP/T/3H+2P97/0MAngDeBQXE2AtE/N322/khAnEBCAAjAsX4WgBx/87/CgGTAT8AmADxAJgDZfwQ/eb7Gf9lAKAEd74WEBv7+u4G9/cDlATzAYECNAAYAF//igAc/7v/FAEUAGUCEgJg/A7/ov3y/zz/IgLuu3sFMPks/jf+9ACGAgwC4QEn9JL+4gCd/6n/dv8vAEIAN/9jAff+dAJoAFL/8wMdB9THYAyF/OT0mPnUAvoETwFPATj8SACh/0IAhwE6AMEA3f90ALIC2/0W/gT9mgEFADoGqMQFC7b7k/Yp+b8DPwPX/5cCJ/veAB4AogGT/4UAjQDk/hABPwI2/Zf+Tfz8/iYARQS5vPYKy/lx99v5gQGPAkoAawNH+Y7/QQB2/7X+DP9JALT98P6JA636Af31/Kn/GAB4B7TDXwsd/If20PrwAgEEIQDwAQD7mv9x/xkBmAB5ARUANf+cAFkBqf36/kT88v8bAfAGVsRgDF78APaC+sEC4gJBAL0BAPuy/9z/cf8rANQAKQEwATgBJQOp/RX9+fqu/73/sQWwwDMNePzf8lX4xgQxBdIBiAO0/HIA1/52AVsBlQAKAYb/KQJgBen6y/wX+2//ngBWBZS/rA6A+pPxrfcWA+4DXQJcA+36aAEq/7MBKwHA/2MA7P9RAVIEKvuQ/K/6Iv85/joGQ79/D3P69fHw91oCHwXEABMDrfxw/7P+zgHkAMv/5v8UABoC3gRy+tv9/viI/6X/vAMvuvgQcPmf8dr31AJ5BHYCtQHx+yoAof9KAXIAof/R/1YAgwDVAgn9gv2X+qD/ZQDeBQjRMgsi/uD3Ff0RAb//cwAVAQ37ZgAw/tz+c//dAdsAfP88/2ICvP6ZAE7+lv+OAR0HOc0UDBQDNvPd/Kv/vf6e/87+mvz8/VkAfP3OACAABQD4/rr/MQFb/FUBcf/PAQAAlQZPvlIOHvfs9+b4uALJAwYBtALS+JAAWAN/AND+5wJa/n/+ZgQ/Ain8LfzT/EMAdf06BhXGIgmC+8z5ePshAs4BcwBeAYH5VACb/xwAmf8kAdv/TP4KAUoBJP/T/+f9D/+jAKYHEc0zDK8DKfMU/Ff/XACDADT/6vuy/wwBnfuoAD4BOv9JAR8BEQOr/JQAyf3t/yYAOgabxUIMIP0k9q33aAQcBFoAbAFO+2YAUwAZAQ8BegDRAC4ALgEbAyf9of4S/HgAjf/eBbTDJA2z+nb0HfljAhcCPwF6Atf7lP9f/1UB0wGqAIj/F/+DAOUB9fwb/nX7MABU/0sH4t3Q+Mr+lACUBUsANwBE//EAmPoeAJX/sP5BAJUAggEjABn/sP8rAR4A2f8YAQwBeAfwyLsNbAK68nf69/8AAHX/vv/Y/Xz/TQHR/tQALP86/mgBeQCfAbL6QACi/bP/ngABCLPNFAyIA2TypPt8/zL+TP/0/MT9pP4GAGP8JQGb/6f/tP+IAMIBoPlUALEAQwCB/ngHMsdCDQcDvfNi/LoBFQFdAr7/QP4eAKwBz/vb/vL+NACqAXkAJQOv+dv9Xf8K/wcBwga4xjMMeQJO8x76wwExAaQAXwCt/L7/1gC+/SsAqgBz/wP/GQB7AkP75AC6/cb/r/8BCLzJnQ1iA07zu/v3/4j/1QBu/7T8Cv9HAYT8VwBqAAUA1/90ABICnfsgAnH/ZQCv/6YHvMnnCzsDKfOD+2D/iP85AG/+Uvys/7gA4vy+AKoA6/8jAM4ACALz+vwA5/2g/h0A0wc1yiQN7QLi82L8HAC2/8f/x/61/ij/of9Y/NkACwB+/23/v/+AAv/5jAGs/8H/wABLB3bS9gsPARH4pPt6AIoAygFdAob8oP8Y/uX9rgCG/9UBzf9LAF0Ca/taAcn+qv4pAbEFZ8ZQC8cCrvLP93P/XADNAAP9Bf5xA4MAVf+U/o79Qfpc/MkABwO+/CgArQAi/2L/XAjwyJwMrwNk8iv9Mf8s/xv/uP5w/ab/4gD7/WUD/wDX/qcAUP+CAO76rgHE/UD+7f9LB8jIyg0jBN3x2viEAGYAsf4n/e/+HP//Anb7JQGE/TX9IwCrAe0Dy/pfAd3+zP0k/94FTsidDeACM/Iq+zv/kf/SAX3/Nf00/1MASPwaAWMBAAFlAOIAMALc+U8Anf8//+YApgdB09gMQAX99GL8Wf6t/5b/H/5S/Pz9XwA9/Pv/Tf6j/bL+jQFVAC/7FgJx/pv+gQAuCGLNqwxcBhHzYvvK/in+pv8P/5f9jv+bANH67wBJAfb/tgCl/4ACGPquATb/2v7C/80EX8AFDIX8kfVh+gUCUQOJAQ0CE/lK/ogBs/+0/xsAfv/n/1sAYQPt+zYA4v1E/6EB3gUNyvgOxwLd8bv77/4AAJMAdv/Y/TL+yv/E+acBGwAAAD0AEAFSA5j7QAAw/KX+FAJ4B5fMFQ2VAxP0S/sH/dn+mwDc/rT8BgCgAWP83gGaANL+KQAZALgBDPu4ARP+7f9//6YHQslhDiwCH/SZ+5YAagIZAET9cf9mAI//Sv2jAO8ArAC8/jb9+QFL+ZQAyf5w/fb9DQ4W8SEGhwj7+NUCUgEuAM78GvsZ/pj+a/+P/KECjf5m+sj/bwEKABj90ABn/+cAqv/TB+DQyQo0ANj0H/wrAioCZf+p/hj8Uv+5/38AGgG6AL3+tgCIAEUBT/1O/53+eADhADoO2PXVAxgKM/dQA6AAf/95+jH6U/4c/+L/j/yrA5wCpwDI/+H+iP8I/mgA5/9RAi3/DQ5e9SEGIAhb+AIDegDJ/zj9kPoS/lj/7v8R/uICQv7E+uQApgBl/07+bQCUABMAZ/8pDY/xxwfsB673CwCzAL//Sf1q+/z+cP82ACz8LwJnArEAvv+wABcCmv0KAEAAMAFi/3MMj/EDBpQIXflaArX/kf9++7v7dv30/1r/hPwZA58A1/3kAEsAPf/N/IYAz/9DAKX/eQ+L+IoEXgfx+U8C+f5q/iT7R/oj/87+awDX/N0Cu/8M/QAAkgC6/778GgEeANkAJAGxBRq/2Q1o+ynz5ffdApsDWAGfAUX8cgD6/qAA5AAFAGgA6QBMAd8CQvzq/af93/5bAH4KaOdcBJAGB/kjAkIA9//e/N780Ptw/x0BjP1bApb/S/sUAPb/pv/n/wUA7QBh//4AwgZqyTMNbALJ8237cQBs/8//lP5T/kIAoQCX/UsBJ/8QAAoAeP9dAk/6owAT/gr/JgAHC67eXwvPAKL3pv2eAQcDnv9D/sf8xP+5/7j9OwFjATkAd//Y/1QB+f01/8n9kQDC/6YHd75uCwH7FvU99mEDlAQ6A8wA1PxEAegAA/9XAOMBJf8///H/4AFj/Rj/MPs//2AAyAks2CIJcv8d+Kb+GgFvADz/MgHh/IABOwHD/VsBkv5+/nf/BQAeAF3+BgHO/nn/VAGxBaTByg0d/Ef1/PgYAhgGNwFPASH7pv9lAC//ef62/8z+T/9f/3ECl/xKAFf79/41AN4FX8DoDPT6vfO6+fACAQR2AikDv/oYAJX/hACT/1oAeAD7/x8BzwOD/An/Dfyb/nX/eAdOyH0K5P6E9Qn8XAFWARP/SAHG+vr/s/89/vX/WQFP/zr/4v+9AVT9ov9E/kMApgEjChvgMQkcAX33j/2LAUYCjf/q/2j7KP/i/xP9BQDPAHj/PQDdAP4B/v3c/p3+XP/Q/1YFCr0TCAv6G/wV/QcB/AG//0ACIviA/kEBkv8s/2H/C/8UANj/8f8a/0EB7P6R/1kBgwXduRYP7/gz8q325wLHAsoBpAQx+vwAQv9CArn/+/9yAfP+gwH9Ai789/z++ej/1/6VDpzwbAYTCOD3ngMe/zL+0Pt//IH+cP82AAb81wJ+AcYA5/+1AIwA+f0LAfsAMAHv/vwMwe0/BZ8HHfhlAUT/8ABL/I/7gf7K/yQAmvxlA2cCKgDz/rAB2P9e/VQAVACyAGAARQQWvCMM3ftE9HX3zQF9Aq8CVgIk+vT/yv8hAND+FQC8/1n/RgCEBAz7OwCh+4j+mf68A9G6QQvY+RH4uvqwASwD1QD+AXn3PACyAWb/QQDG/8z/nQD7/xwCH/zWATX8b/8bAeoDnLvYCuX5jPjn+osBPwOLANoBx/c8AKwBRf9BAIv/9v/2/+f/EgLP++UBofzt/+QBvANLu4sIY/kW+v77BwFDASQCBQOg9xb/3ADi/r//8P80ACkAlwDRARb7vQGs/j//0wJ4BzXK9goL/7/0jvrWAZIDNwFkAnb9fP8SAOcA+QG7/7f+MwDiAB0BrPvw/qb7V/8TAFEKC95dBkQHm/RaAVn+hv73/J76X/wc/6YA/fzuAUAAOv/N/93/kv/N/LgBbP+fACYAXAhN0kINJgWx80z9Mf8g/mIAjf1P/cL+OwK5+2YBXP9J/8j/agGLAdT7rQAY/7P/TQAdB7TDcA5sAr3zKvuEABn/rv/y/ib+KP+n/7j9WwEx/0//yP/OAK0CJ/ptADH/pv1GARIJ4NCLB239bPr0/kcC/AEC/4v/PvoYAPT/+P4FAEAA4AAKAFsAuAFv/Fj/8P3ZAOsA0wcx0YoF3ft4+m//IQI8Asn+zf8m+Zj+7v8DAcMA5f9P/zD/4v9kAGj9JAGd//z+6P/2CbfQMw2dBqzxKvz9/PT+V/5w/WgAjP4SAWn8DwJ5AQD/R/4FASsCjPkLAWwATQB1/x0Hh8qsDdsFWPIp+kT/qP0AAMf9/P5G/+4Al/sFARkBFf9F/zv+kAFt+tAACgDt/7/+iQgtzsoNHge18Ff8gf2h/ikAaf3G/+j/vgBN+skAbwDX/mj/TAFeAWP6aAAO/37+CgCJCJvPJA0jBBP0CPsM/yUAZf88/rf9Xv/cAL773//PADr//v7d/xwCKvsFAKz/Yf5f/okIfs59Cof9U/W6+ukBLAMeAbUBzvxaAE7/1P/vAIH/WAEjAC0A0QGQ/WL/K/3a/or+ZwZCyTIL0vwC9wj7FgOGAij9fABr+vT/jwDZ/wUBYwElAHoAWwBOAin85f2X/Jv/H//NBPG+PQKI+HQCZAD0AJ8BQQBQAKL0UP52AhwAlP5i/o7+AABa/wH/jwGwAjICkQDgA1AC1b0PAJX4pQd8ArgCEgDe/NX+Kvq4/7//bv6v/9L+HwCg/5b/XwCWADP94wATAA8CVgUmvugO5fni8yj4HwObA5EBYwNL+vwArf/GArkA/P68/5b/GgH8A9n7gPtR+dD/m/+gBCa+UQw/+jH2/flHAmQDrABVA/D5NgAe/yQBPAAVAMz/GQAaAQcDDv0H/kT8Zv9K/ygFwMLFAvX1pQeGAXoALP8g/ToAT/YK/ykCJ/7JAK8ASQD7/+H9u/54AKkBiwLQ/3z+BgMqwQECt/Z3CC4DLwBTAKj+HAFv9sj+OwGi/2n+NQDr/2AAaf/4/UgCeAFPASf/s/9nBnLPEANb++oAAABX/6YAK//j/2n2zv5NAc79c//jAcEAegDEAJn9Tv6d/4T9KP7l/tMHh8pcBNr6wP5wASMB5wDB/tX+Vvh2/9YBBv6v/9v/5v+B/+cA6wC+AA7/tv9lAJf/EgnX1KsLUAE99lj9ngG7AfD/8f/r/VQAXwCr/kYBXgEAAMEAFQEIAiz96/7J/R3/cP9nBgTOiQKv+Of/IgGnAdQADf4HAM738v59/7YAN/+PAHn9VAHX/mD/TP8KAE7+EwGBAMIGd8hPCQP8z/og/QcBXwGTAHsB0vju/00AjP9GAQsA4f9gANP/TgI1/sX/zv3y/5f/wgaC0XsFUfzZ/hX+eAE6AVf+4/+4+Kz/NQHt/kL/mgCCAYb/+/+//4P/IwBoAGb/zgABCMzLBQzs/CT2r/pHAs4Bhf9tAHn8/v6z/k0AqADfAOv/w/9bAP4B9fyz/VP9m/9a/jQDkLyJA7f2yAaoARoB9/9G/nsBKfPa/jsBwf6T/wsAnADx/1D/Zf/VAUsBhQFuAXr/GAzB7REF6wEx+9P/lAE6Aa38uvzR/cT/7gBY/pMANAHn/WoAxADDAHz92P/x/vf+mQAYDLXkqgl7A6L3TP12AnQC2f6ZAIr9JgEGAXz/dwFuARb9lv+rAM7/0vxkAU//hgEbAY8DjLnyASn2IAjgAV4ArwDB/rYANvMy/oIC5P8X/1L+RP+b/x7/hP51AuQAqAAZ/0r/eAd3yOYIy/mn+Zn7UALsAvD/SAHG+vYAHv/U/1cAGP69/Xf/sP/6AHv+tv9r/U0AJgC8A4C6TQNN9QoE9QDDAZ0ABf7pAPPzXv+sAQj/yv+vAIgAiQAoAEz/+gBKAIX/KwDN/rEFb8IyC4r5wvVs+soC3AMxACoCA/rQ/4//AABBANv/YwFP/xABNAPm/Nb9q/u4/+j/YQP6ulwDzvXeBYcCiwFKAMH+gwCE88f9mgGr/lj/wP8AANf/oP+i/oQC3wB8AeP/SADeBQ7AcA70+lrzPviZA7cDwgG0Awv8lgB9/skBbQDKABD/T/8fAd8Cjvva/DD7rv9ZAc0ET740EET80fHO9mgE6gXjAXkDh/66AJX+LwH6ACkBiP8pAIz/MQE2/br+pvxr/xEB+wTJvvcMP/qE9Qf5uAI/A4YCIgNX+gwAMP+MAUoCWQHs/sj/4wGJBFv8UP0I/KT/df8dBwHL9Aec+3j6IP7pAdACKQB8AJL61v+J/7P/fv/s/l4Akf9+AKUAt/7T/zr+0P9lAOoDyb6YArz4/gOyAIsBTAHR/k4Cs/V0/h0Bdv/b/lUAAACv/5v/IwATAfkBngEwAFkBVgVfwKcCP/oUA+oAZQF6ASkAigBQ8zr/lAGg/gb/MAD1AND+Nv5uAEsAdQPK//v/twSrAha8QQtb+6L3E/rFAAEERQJzAlH6KgBBAAYAnv/M/o79Rf+w/9YBefwtAOv8LP8HAfsE4bxfC8P75PQS+aUC0ALgAkcCEPr6/0EAJwBBAHoAKQEUANj/4wNt+v0Bf/3M/rEAvAOsvdgLgvtR9Jb2BQKiAvsB3wN0+RD/JP++/4gASgBTAKcAIwBDAxr84v91/PL+xABFBMW7ugva+lb2S/qBAU8C8P9kAkP4fP87AB4Br/+7/0//MP95AEkCGP3K/1f8dP/5AOoDkLwjC/T62/VW+lACZAP5ArQDivjK/30Arf/0AAAAWQDB/pcAhAPA+xkA+v33/k0AwgZuzE8H6ft4+kL+zQFWAYsAzAAM+aIAuADt/o/+hQDRAKIAiAHSANr+MwHn/kMAkv9nBoPHUQwG/QX4VvpFA9ACagB0Aen5wv4GAE0AEACfAH0Alv/sADUCzfwW/tj9ev5DAFwI89+bCacFDvdX/JH+uQB1/9z/QfsGAMX/nQELABH/Jf60AcoBggB0/AH9Iv/BAC/+KAU6w9gMSf5R9I355wIHAxwCkQGa/MAAVP/yAL4Acf/C/vv/oQBEAtH96/5m/U7/kABWBVrH4wEj+ZsD1AARARUBq/1o/sT2dP7uAJX+2v8FAI0Agf/S/k3+CgA4AU8ApP8OABcEMr0lD0z6Z/Ng+EcCMQUGAfcBO/vW/zsAUwC//5v/eP8PADcAuwPZ+3wAsP1+/r3/gwUVxuQDffl5BMkA0f8uAHf+oACK+GAAiAIy/JT+tAAG/x4AHv+X/7kARgFUADr/xACgBEXMXQUO+wwA9P4z/koAh/s5Aa33GgFBAT3+5f+oAeAAyP8KALkAFACd/6MAr/1NAM0EvL8FC2P5+/jn+psCDgKTACoCM/l6/iQAZv/E/38AfQGdAKsB1gGp/Un/Ov55/3r/oAT2t60PVPjR8VP2xgR7BbIBGgQt+U4Aff50AiEAjwCiAD0AAQIMA4P8hftW+Y3+vf+DBe67jAmX+Z365/vDAWoCUgDbAP/4gv8qABYATADL/woAr/8eAAkB9P3VAE7+Zv/e//sEyb5RDDX7DPbQ+vwBQwGTAOEBlvvu//T/E/8bAHH/zP/X/2oAJgLv/ev+//2X/gUA2AL6ugQIxvfU/I77ZQHiAsn+ZAIP+Jj+gwCK/pP/sv6NAIb/EAHlAaP+6ACY/Z8ATQDfDT7xqgqsB9j5IgHa/yz/1P3e/OX9NgBlACf8HwLTAdv/CgDx/9sBq/xKAGL/ygAdAIMFEcNuClH80/fQ+gUCWAKRAZIAhfrO/h4ANP/l/9D/c/+W//H/RgAS/lj/f/1NAD8CRQTFu6wN3fsp8z74sAHHAgkD6AIh+0D/RwAyAAUAAAAq/+QAgwBmBE37ywB1+9X+zgAXBD+8UQ2F/LHzYPh4AewCwgEUApj6TP+n/7AAmv67/zQBNf9QAAYESPti/8j79/6l/xgMpOx9CSsHjPiQ/8j/2/+g/hj+tf7u/3cAKf1rAqcCCgEuAOf/gQHo+yACyv8KAO3/cwyk7AQJrAdH+lj+OADb/x3+dv6B/pr/gwEc/O0CtABJAWoAMv+zATb9ZQIx/uwAWP8eDxn0yQqSB7P56v+P/73+vvxb/Jz7sP7EARH8wwEdAtH/Jv99/uoB/PsGAXH/kf9//y8Qd/O4BgkJhfpEAsUAEP/W/Cj8kv8wADsAf/yzAB4B1v96/pH+mgFi/tUAp/7jAIsAKAXJvp0NaPtC8/H41gGPAk8BgQIY/JAAp/+H/6T/LP/b/2P/lwDRAXH+pv5Y/Zf+TQCgBMm+yQq2++X5YvuLAWQDzQCYAVr5yv+hAFv/lP5lAC4BwQAt/08Biv4jAIT8a/6cAfsEMr2sDhD8lvIz+IkCHASnAu8Cff2SAdf+RQFRAIL+o/6B/xABTwGS/HT+9fsrAPkA2AKgvtMA2PnvArIAmf8lAGABMQJB9Kn9IwJm/5X9yf3m//MAfgFR/yYFyvvs/5v/UferAt25tgJp9h4HDQOeARIALv5XAaj0hv5NAWb/v/9Y/rL+qv8uAbX/zwLq/YUAlQC5+iICkLxqAmH42QOcADgAEgAIAMQByfR2/9YBYwC3/Oj9zP86AXQAb/+LBKj8zwBNAEv4IgIyvYgBafZZBjgBCQDCAFT/rgH69eb+XwGM/9D+sP85AIb/c/56/qUDIP5KAQUAZPzYAi+6WwJ590AG9wIJADcAnv8kAdz0aP59AaD+tv3X/uAADwCmAMH9KQPp/CMAMAGY/DQDdLu1AQL2GwZmAgkA3gAL/1cBf/We/h0CqP8M/4H/8P/N/ygAtv6EApH9ygAKAJP89QGQvFsCkvdyBr4A/AEnAT7+RwIK9dT+agIWACf/GwCiANoAnADJ/3IEpf1jAB0AC/sGAynLHPxfAsME6wIo/yUAzgPSAoT4hf3KAGD/x/xq/IIBJgHKAZABsQkK+N3/3QEP8iQSjQ/WB0MRcfwxCHP/2f7k9pz0Xv9Y/yQATf7wBfADEAA4AN0AvQHa/hUBwQIkBXD/YxPODZoG6xE9+zEHoACk/7H3Y/OvADYAxf/9+nMF8AMg/1T/kf3WAQUAaAB2AGQDrAD2Ea4JTgaYDyf8lAV6ABn/wfc+86X/6gDR/gD85gQj/vv+EPy+/tIAZf/w/nsAhQS1/n8S2gxACUcTR/qLCGcAJQDc9nXv8/9G//T/zPqKCjcC3P5Z/0H+AQUr/kAECwNvCA38RhTCDgMGnRH2+6EI6wB//wv45/JK/3z/TQDq/fsFZgNa/pb/X/9FAQQBlACQAsACxP5GFGQPigZ2Eaz7EAg2Ac/+gPcS9Ff/8AAdAdT7jgYyAgH+9v9gAJABrf4O/y0BUAMfAdoSOAzWBh4SSvsmCEIAtP459kX02f/K/8oAxPvfBgwD9QBe/4L+0gCU/sYAzwFGBKf+CBNUDSEHwRD2+yYHiwGUAAv4WvXv/k4A9AA3/mMFXP+K+ykA5wCQAcb+KABVAi8Cx/81Ex8OXQWBEN37aAfR/z7/q/Zb9An/fgAk/zL8bQaoATX/lv/Y/zYBH//7/ygCVQTq/nQUiQypBikRBf3CCBwAmP5E+Db02f/8ALn/U/zABNcCeAEf/mUBcwDO/yMAswM5AoEAoRRgDCAECRS2+u0FoACR/2L2lvPDAHIAJf0s+gYGFgM0ADr/UP9zAB4AeAFeAtsFqv+tEsIO5AXoEFb7JAVAAQkA5PbP9O3/dv9r/7j9ugUB/27+vv/E/+YAl/9I/iMBKQRs/38SfQ1tBwIRcfwOBTYBmv+Q9x/1EwDo/8oA7fykBZ4BBv6W/+f/OgJs/iv/hgLdAmL/CBOyDLgHHhI7+l0HVQDb/8T2YvRoAPAANv+B/VEH5/6u+z//oP8oAKv/9v+eAbYDy//JEaUN1gavEzv6fweI/q8AfPWs89n/Sv4GASn9tAUGA5YC5//7/gQBjwEpASgBaASLAH8S6g6aBsQRbPp0Byj/Y/909aXyrP9q/30AJP/rBY3++Pp8/2n/gQHo/tAANwJLA3//RhSyDE8H6xHb+jwHVQB//3D3pPMQ/x4AxABI/IMGCAJU/n8AD//J/wj+p/9AAY4E+/2QE3EOigXBEJH6aAagANL/5PbJ85kBZgDQAUL8HAVgA5wA3/6SAIYBXwCzAQABAwPt/wgTHw4wB50RG/z4BZYA2//k9lTzqQBY/wwAEf5dBkcC0vyb/1UAuAGlAG0A1AGdBN7/CBPCDjAGHBGH+zEHVQDi/vX23/P3ANb/HgD9+jIFZwK7AU//c//aApL/lgFVAsUC9v/aEgMN9Aa3Eaf5BAe8AKr+iPek9AoBeAA7AbP7JwWUBLwAuwCr/xICav9eACwAAwT7/5ATmQ4wBx4SrPsaB8UAB/9X9/zz1gCa/9wA8PsbBrECQwGnAPv/6QIw/kUAygAgA3D/NRPeD5oHQxEY+6AGZwB2/9z2TPQ6AA4BBgDa/YgGzwDD/JH/+//6ACv+cgAUAf4Ddf+sCurjPwZ8/q738/ywAaQDC//V/kn9KgAeAA79iADIAeUAiQBqAYsBs/0J/4D/Nv58/tkKD+GKBkEAMfti/HoASAPH/5T+wv4c/7IAlf53AZIC9v+EADwA4QCe/scB4wDZ/6r/2Qr24hQMEQc99sj+Mf9WAVf+3/sz/gYAjgEh/KECiAGxAK//CgFVAIT7FQGY/rP/uv4HC8bcqgr4Ae74Ff6gAAwBZ/6b/jn+gv+V/z//2QC+/an8A/+wAJL/7vp3AFP+CgDAACkN9eyLCGEIwvp7APn+UwCj/XH8wv7Q/zAAVfsaAbgBjv5jAQ8AswHB/ngB8gB9AXL+KQ146UELLQhA9/X/XgDG/vf8TfuS/7oABgEZ+4ECwv5V/S4AoQA8AH/7FQGoAOwACgBoDgbvyQxVDnj13wBI/VX9KP1Q+IADIv81AU34yAFTAYT95ADiABICY/qhAuMALP/o/x4PCfIFDJMNSfaGAZH+f/9k/JD6/P4qAKABCPlrAjICzP7D/5wAHgDK+2cDUAO9/qz+8A4J8hUNhw099hcBpv1R/1P8Vfq2ABD/4QIp93ACLQIlAE4BVQDIAB/8nwH2AD//owDDDozu6AxGDUn2yQAV//T+//wc+VQAkABxAHz3vQE6AL39rAAjAIcAtPn0AS0C8v/N/pUOOu4VDWUP5/WSAZb83/3v/FD4eQEi/xgAkvnuASAAEf2W/wYCMQGY+z8DgABd/mf/KQ296roLlg7i+C0Avvs1/0z/c/psAUb/KQK++SMDOQFz/77/fgD0ASD7HgSBARgA/f7ZCjfhIwulBAD2b/8mAPkAVP+V/Kj+Lv8kAAP9SwEAAPz9BQBgATcAjvtFAKz+HQCX/8gJ0ttQC+gFQvi8/UsA8ABU/6v8jfxIAAwBUPujAKQATgCy/sUBeADl/U8A4v7sAMkAVw0z6IwKKAbW+IYAqQDEAVf+VPy1/lL/pgAe+/kB7AKnAI4APACvAKb89v+i/k7/oP/qC67eIwpXBOz3vf/yASwD+v5Y/wX+VADo/yH+uQBVADX/7P9lAdsBPvvY/w7+8v8wACkNkOcUCxEHTPctALwANwAH/UT9WwBoAX0BDv2TABAAbv9j/zIAGAH//FoB9v+9/2L/Og4J8qoKTgtF+U8BfP/CANH+nvr2/pL+ZQFe/GUDOgAvACsBEAGWAPD8pAHx/8b/Z//8DO3wqgpwCR34kP8JAC4Ao/3u+ogAxP9rAKj7hgIX/zv9agCDAAAAmPvBALIBO/7Q/d8NfOxCDPkHuPbI/tr/lACd/EX8RP+y/2UAP/mMAb8Ag/49AM4A6wDA+5cCqADZ/yj/hA0e7eYJLQjd9nr/HAB4AJ7/Ef06ADwAsgBe/AoBswH7/ob/pgCkAU37WQBA/+T9/f69C5njMgvOBTP3//4TAOcAq/3l/IX/SADi/wb8+QEZATr+MP8KASYCw/w2ACL/9v+X/9kKpeIyCqIDQviF/jgAjQFM/9X+7vzK/74AbvxEAxkBOQAUALD/XAO5/IcB3f/Q/xX/jwsK6F4JkAbK+PUALQFmAJj+kPrv/qD/WQC2+s0CsQLM/0r/LgEnAbn8dv9d/x0AQ/4pDfrlIwrsBzP3hf6Z/5H/V/6d+3H/7P47AcP9kQL+/d76Ov/ZASECyvtzAfv/8v8wAEwPLu+NDNwLuPazARf+Yf5G/q75ugHK/+IBhPitAacCg/+g/40AcwDr/PwA4wBIANr/Iwrz3/UJGQWs9kz9XgBWAer+wP1J/R4ADP8W/GwB8P/x/uf/DwA7Adr6WQBx/4z/UQCyDQ7rnQ2TDZ31ewDA/qT/mv1t+F8BiP9lAD/5zAMlADX/If+cAPAAKvsaAdkBjP+k/ToOV+/1CWANrvezATP+IP5G/jn5nACU/74BHPp2AvX/2PsKAI0AlgBb/CQBdgC4/27+vQsr4gQKQgbH95D/j/+h/sz9Wv1e/wYAJAA3/FYBsP9EABL/KQHi/3L90//7AH0AVgC9CxPk2ApeB2z1pwDFAC4A5P32+u3/PABfAa75/gF+AUQAiQDn/4P/g/yWAd3/7f8o/84M2uH3DA4Gk/b0/W8BagL0/S/8bf58/y8CpfwrAToAjv5qAEcBMgBv/B8Bp//nAFT/GAxY5SML9QUO997+xQB2/3/+9PxE/9z/pgAc/CUB3wDx/S4A4v8FAGb7z/9d/6n/iv5zDAblMgvOBcr4m/5LAF8Bwf7e/Dn+rP9rAXn8lwGC/tv/uwCq/oYBb/w9AXYAD//e/8gJPNr0BzQAh/Zu/rMAogK2/+r/2/x4AIn//f4FAbsDCgCg/9P/owI4/PIAyf1X/+r+NAvm4H4LFwQO95v+pwFYAsn+F//r/TYAZf90/IgAxACo/mj/0v2qAOb5nP6BAtQBbP9+CkDdQAmRAb343v5eAIoAwf75/+n+hAAkANr9rAJTATX/ZQB0AZEA2/1n/539IQGSAcgJz9htB73+zPkr/oEB/AHJ/jT/xP1yAL//l/2zAFz/qP3S/woBLQCI/D0Bu/4+AcL/6guN5F4J+Qd997z+av8SAIj+A/0j/yL/RwGr/FYB6/8//ln/0wA3AFf7xgAY/yz/Rf/ICdvXIwpQAen2xvs9AqsC7/wHAKH+AgFa/gP/ZgHZABAA7P8o/xr/Jv6fATr+bgH7/0YMgOXXCVoFu/dv/5n/OgEd/tH6NADa/uIAaf4aAVMBKgBo/1r/vQEh/tj/Hf/y/57+zgxf630KLQgb9+sB0f+5ADb+w/oNAEIAOwHi+oYCUAAB/af+ff+4AfL7mwG7AFP+Wv5iCxrq9QlEB1/1N//R/x4Bcv2I+4f+Uv8dAfD7+QFzAaj+3/7c/vUAfvz/Apj+Ov/9/hgMQ+rYCnsIHfg4ACr+mv9D/J37A/8YAHEB5fvzAVUA0v3fADcAIgFe/Z4ACgCRAH0A3w2U6hQKLQiJ973/cQBa/3r9IvtBAEz/IwLM+lYBRwLW/1T/Rv+WAHz90ADAAH7/mQBMD8HtJRCdETj0ZQEj/YP9lfy399sDav8LAhP37gE+ASD+r/83ANP/a/vqAcECGAA+/nkP+e9+DL0ODvfUAEv8zf0o/a/4xwEu/8QCQPc7AZ4Bkv/z/jwAqQHk+voCbQIZ/3r/jwvz36kGsP52+cj+/AHgAdn+Av4N+4L/BgBu/rsDzQFOAB4AeP/6AL78eAH2/vL/ZP69C3Tmmgj6Ahb6N/+8AGYAnv+7+lQAmv/0/4r8hgKu/Yn9aP++/kYAIf6CAXb+BQDH/34Kut3HBpn/u/ea/VIBFwIj//L+M/58/+7/tvwgASoAjv7X/2UBXwA9/LcA7P5O/97/GAz24owKRAe79+n+lgDEAR3+jvxk//YAXwEk+9QA5f81/t/+AAGlAIb9YwC7AK4AQP+hDC/lnAwrBzP3Fv9lAZ0AJv5T/RMASABNAdf42v+kAMYAsQDnANEBmv37/3H/Zv/9/vYJxtwTCAUCRfmm/jgAhAGx/pT9sf1gAE0Abv41AaICTgC0AYf/aQDY/8//QABSAMwBrApU4uYIeQIF+BX+ZQFWASj9m/5a/mr/7gDR/BYAswEqAMsARv+MALj9wQDx/ngAqv8NDrTuTwleB5j46gBCAJH/AfyI+37/zABNAfv7iwJNAocBAACXARgBGvw5ApkArgCN//wM6e2pCJ8HOPks/+T/7v/v/Hn76f6EAAwBBvqxAsgBP/8KAG7/OgIT+rb/lP9X/3//vQtn8UAJ/Ajg9wsA5v7u/2T82fpr/7j/1gAk+wMDEgIQANoApf+4AdT7aACF/8YAvf+PC+bg9QnJA0z3//44AGgB/f02/Yb8Sv5lAFD9QAHPAE4AjgAoAA4BTPzLAKL/lv/j/1wI59YFC8IAJPaw/F4AyQO5/mD/ZP8u//r/Tf5iALb/VP4zAFD/QQCE+xoBXf+I/5f/aA4t+S8FhQdg+loCzwCKACL8KftHAE4AGABm/aECXwBZAIv/KADbAa79Tf5Y/1wAN//aEn0NEgfTEsL6zQcaAQkADfco9E4ADACJ/wv+AAYkAQf9dQDd/68AlP7A/zIBWgMmAJATYAxeB50RNPyrBvf/Wv+59zfzlQCm/zAAN/wWBmsDKQHi/8T/UwK1/woAPAESA+/+UhL3DTAGqhE9+6sHXAEcAE/3L/QgAJT/mwA//aoEygCY/vP+Iv4jAKv/HwFtAV8D+f5SEqUNEgbZD3j6JgdCAIj/vPa78tYAIv9C/yT9tAVh/3X7vv95AKH/ef8KABkBowKI/5ATcQ5sBt4RhfrMBuT/LP8W9+z0KwG+/3cAP/9TBJoAC/6b/0v/XgH3/sD/CgGGAn0AUQok3CIJ1AKg9v/+XAGWAUD91v0s/jj+fQCd+1YBWQFZ/83/sP+aAYP49AGP/yj9tfxSElAKMQl1C4/+qgTm/h4BJv7p+ED+mQIe/6X+LwLYAW7+2P04AgkBLv8NAwUA4wAm/jUTjQ98CMUM3gDBBfQAuQBZ/TH62f92//v9xPm0BSkB+/8h/4L/ZADc/MsATv7hArX8YxOdEbgHUAy7AZMEq/+a/538avsQ/3z/xACM/ZUEQgLM/i4AZQAKAEf/gQCi/t0B2v8IE+oOTwhgDVYAOwVSAcn/Hf4M+2T/mv+4AMz8SQOh/zv8CgAeAAH/wf63AB3/+wAt/xgMR+1uCp8HW/gMATH/7v9p/Sb+MP+Y/pv/cf39A9MBOv6TAOIAGQCN/IIBHf8B/43/XAjG3KkITQX49yH/2v/gAdf/6v9t/tr+EgDU/UwARv/QAr4BZP/SAHv6KQFZAKT/d/6nD273qgmzCqz7CwAo/0EAw/3Y+//9cP+J/y/76QEOAZIAoP/T/4YBsv5jAKf/+/+D/xgMf+/lBtMHQvhkAGD/0v///KT88v12/wAAY/qcAkIC9QB3AbAADwCJ+/IAO//B/4sA3w1S9m0Iewig+wwBmf/b/4L9s/u5/3IA+v8h/LcCJAEl/lsALQAnAUr9lAAeAJv/ev+nDyLwMgquCPj3AQHPAAkAzvyl+/L9Iv+PAC/9zQFlAHP/QgAt//L+lPq2/0//XAAYAGgOR+25CYMGs/lN/tgAUwCK/Xj8M/5gADYAoP57AlkBrf1r/sQAqgCs+64BHf9m/+X+9hGJDMYFeg0n/HIFTf9R/835bPkrAYoAd/+a/MYD8wE0AN3/sAD7/9r+Jv87AE0B6v41E7UP1wibEDEAcgSWAC4Abvvi+CcAQgCh/3/8fgVgA/AAHP/r/uoBb/+pAQ8AaQEC/2MTIxGbCb0OFv8DBXoAQQBb/Bz5v/+U/zsAdPz3A+ECXv8PAGn/ZAAz/8YAdwEbAwAA2hLuEZoH3wxKAH4F/gAAABj9pvkgAED/9P/B/LAE3AIb/kkB1/1zAH0AOv/x/7IBSv+QEz8S1wgSDewBMAUaAaYAgv0U+uD/PADo/yT9MwRCAl4Auf/s/wkBIwB8AB4AzwGe/r4TPxL1CHcMHgJbA80BQwE8/4/7nAAwAB7/hPz9A4sDFAE6/8QALQA4/4oATwAwAeX+2hJkD7gHMxDl/vgFSwAAAEL5LfbG/34AX//4/BsGfwT6AI4Ac/7IAEz/WQC7ABsDkv++E94PMQn9DnsAZwU2ASUAuPtd+hMAGACt/539XgTtARD/UQBk/ycBvAEuAQAAKwH2/2MTuRKMCTcM9gC1BdgA5wAS/Eb7zP9aAND/Zv1vA0AA5/ydAOf/v/+r/7IAjwA0AcL/kBOND7gGmA87/+EEBwEMAeP6//h0/qz/g/+2/LEDqgDs/acAbv+WAG//FACUAHgAuv41EyMREwkVDuoAOwVAAecAj/vw+DoArP/F/zL+FwXS/rj8HgDi/3wBgP4GARQA9gBU/zUTnRFtCLULuwHLBFUA5wAg/Yj7Hf+4/zYAmv6xAzoAIf3d/x4A6P73/ikBgAAJAawAYxNoEm4Jhw02Ar8DqQAcAFf+svzG/wYAEv+l/B4DmwP1AMb+agHrAKj+3f8jAM8AHQB/EiMRmgi4DM//ywR6AMIARftH+joA9gBU/nb7qQUBA3MAKQB4/4IAef/lAWMAHAJp/pATnRGLByoMZQHLA4//XADI+xr7DQBsADz/PfxTBMcC5v/s/w//hgH+/d8AmQAJAqz+kBOdEU8IEAzsAX0Eov9vAGH9wvupAJr/Bv9Y/PcDKAIlAAoAuv/wAGX/WgH2/7sCrP4pDcnpfw+MChj2yP4HAekBDf73+foGhACyAcz2OP6r/8f/NQHd/6397P8hA5T/AAAk/ykN5eolDxMIFvW8/c0BHgGo/gT7ngTc/1MBBvYN/jb/xgBCAIL+mP7k/iACWQAnADT+KQ0e7dgLSQls9en+ZQH5ADj9lvs9BGT/ggKY9zP+xv9TAHUAq/8Q/9r+ggGtALwAlP6yDf7ojg7vCJH19P6UAfkAdf9H+kEFdv+yAQj3xf4s/4gA8f/2/oj/EP8lAnICqf/Q/VcNOu66C8gInfWx/tgAHgGj/cv5/AOY/msBvvkFAJoAJAFF/2AAzv9v//cAz/81AAAAVw0O6yQNRwiC9LH+6QEMATz/XPtqBJT/4QLG+OD+a//m//H/m//g/JT+WgFxAA4AVgApDbDrjg1JCUf19P1CAEwB5P0q+g0Fmv+OAhH4Wf6m/wUA4v8F/3D+5/9oAJ3/XABa/kYM5epgDfEJB/RZ/1wB4AGN/4j7qwRq/1kCoPYG/6P9SQBHAKD/Uv6t/kMC4v8AAMf/6xO5Em0IkQzvAk8B/gAxAbwAqv0NAKsC0f7U/YMFqAFf/Uz+2AC0ANwAMwGZAKn/vf+hFBcSBAnfDMoClAUaAS4AKvyf+T3/RAFm/h79SQR5AWT/7P+DAAQBe/4eACcAuwKv/60S1hMUC5EMQAG0AzIDaAGK/Qr9Tf7E/wD/s/nNAtQE7wFbAL8AL/7T/2QBaAFlAE79NRO5ErkKaAujARkEXAEnAYj++/z6/0oBuADi/mQEdv8R/GUAWv9H/5f/7P/x/n0AIgBjE5ESMQlEDBQD4QRLACUAzvwE+0cAAAAA/zL+3gGvAPb+iQBf/1oAGv8xAPIA+wBK/88UIxFACSIOJwG0A4sB3gB6/Sn7v/9vAr/9cf1aA8EClwEeAB7/eACQ/dAA7P9CA6D96xNoEuYI7AxMAcsD0f/CAIf7u/qCAGL+ff/f/ZECYAOD/6IAbv9FAaUAp/+UATb/6P+zFeISXgmTDVYA+ATNAQwBQ/yI+pv+TgAY/zL8pQSe/RL7LgBf/0L/Zf/A/1kAWgJiAWMTPxJeCOkLCAMNBKkA8ABp/Tf86f4GAEL/EfwTA2YDrAFqAJv/4v9R/zYAngCLAeH+2hKREqkIBQ3sATsGEQGvAPr+5fwNAL7/rAHO/VACKQGE/JgAUQFfAMYB7QC2AAAAg/81E3QRuQmEDCcBRQPrAPkAkP43/ML+cP/WAcn9iwMyAiD+rAB0AHX+KABAABkB+wAO/pATxhFuCQ0LrACJBv4ALgCd/MP6sv/qAAb/Sv2lBJwCqP58/5cAwwBBACD+aACaAN7/zxSdEQQKaAuMAhkF9AAqAiP/lfxE/zgBAP9C/GsCuAE+AXf/QQBGAID+CwE7//b/bP81E6EUmghqDLkAGQVVAG8AX/7m+5//SACJ/+38ZQPUAI7+HAHY/7D/3f9ZAC0BpAC1/mMTnRGbCboNZwJRBf4AlAB0/DD7v/8W/48Anfv9A4YDfQDd/6D/7f6e/t8ARQD6AtD//BS5EsgIpgr7AhkEjQDnAKv9XPvt//YAKv+E/JYCvAKsASv/KABW/5f/YwB7AMb/sf6tEu4RIwpvDioCTwJHArIB/f03/E/9jv/W/wP/igREARv+Rf8oAK8AOP9E/y0C1f96/3QUkRITCGoMAwF+BrX/LgBs/Ij6yQCw/lkAE/u2A0sDc//k/ksAJP84/yv/hQEJAf3+kBMLExMIJwv5AX0EHv+mAIT8MPvm/zT/X/9K+xcFrwT5Anz/UQIJATv9YwAPAdgB4/0IExMPxwZJCYoBcgRxAPkA//zl/K8AGADK/2b/hgKvAEv8sQAyAAb/sP98ALsANQAH/5AT0hC5CvgM7wJnBTv/iP/k/e77pf9CALP/efzrBN0Bs/0FAAD/QQAz//wARf8mAQUA2hKpENYHFQ6WAQMFVQBMAdT9pvk4AVb+KQK5+28DIQPw/9UAc/8p/+D9YwAO/+wBr/+QEz8SBAgfDQUCcgT+ABUBs/3g+k4AlgAAAEL8lQPVA7wAlv/2/zwAPf9UACcArgB1/xkU1hNeCAMMrwHhBGUBywAP/Sj8MQHW/33/sPwtBFz/K/3X/4gADwBs/jYAuwC3ADAAYxNoEnwIhw0bASQFIwGdAGH9Tfvt/5AAgwD7+4sDXwCu/N3/MwHo/h4AhgCUAPEAl/86BiLFnQ84AtXud/kX/mz/BgE6AH7/sv/WAJX6fv/7/6L/rACYA5kCJ/qzAU8B5P5s//AGj8aeECwCFfDQ+YQA5P8GATv/hf/u/zsBW/uBAcb/jf8pAFYCQwRL+V8BSgBS/4/+3gW4xkMPOwNQ74L57f/nAJEBAf/jAGYAGABI/DL/x/6o/qX/ugC8At/66gGs/w//Z//DDsjzjQvvCFH5m/5X/8sA5P1V+wsDmv+IAhH67gGzAfUAfwBG/7X/MgAFAF4A2f/v/rINl/fmCBMIjvmx/nEABQI4/eD6dgL4/soAtvrw/2UA8f1w/i0A4/7b/dj/GQH1AXMAlQ4J8l8LzwvT9zgA7f+UAPT9j/s1Ajj+vgH9+Mr//wDh/nwBWv8KABf+WgHPACIApf/fDf3yFArXCez3sv+WAAkAu/2e+n0CUv+yAT36uQCB/y//KQAyAEoBEv72/ycAmgBU/x0HDcphDzMFhPDF+Ub+uv1YAaH/cgFaANAAs/nE/yQB5v7I/xUB9AGt+owBBQGz/hgADAa8yfcNjQX18TX76vxC/W3/3P6pAAAA0P8e+yz/SP4w/jICrAIcAgf7PQEeADr/7f8oBSnLuw6yBCLwNfsV/839NwGp/vAAPAC4AMT7dP5eAUn/A/9WAj8Cr/meAM//pf6G/ksHl8ydD/8EMfEp+mX9Yf62/wH/lwK8AR0CDvsM/9gBx/9bAHQAjwLL+m/+ewBgAc4AeAduzLsOwwbY71b7KP/u/+MB8/1SAfAAof+5+ZgAqgAg/mUA+/8qA//5cwH7/gUAx/94B2rJJQ8wBD3xjfnT/jz+agC//jEBuP+yAU36ef5lAF7/TADKAeoBEfsSAwoBiP7Q//AGk8kHEIsE8O9s+Zv+bP+RAQH/fQJUAOgBSPpS/7D/kgCd/iQBYgLh+ZwCmQAj/s3+AQiXzLsOZgVs8Ez8u/xz/uUAUf9ZA/j+XwDt/Kn/agAg/2oAFQLbAXz9FADyAZv+cwA6BgTOfw5+BIfx/vuu/vT++wG5/f4Cav8LAhz64f3Y/RUA+/+XADwANPtEAzsAagBU/4kIis2ODrIEBPOZ+4r9Mv59/4b9iAC4/5v+IfxH/7f+yP0uAJwBXgEn/WACIwCMALP/Zwa8yVIPaQZs8D/6zP0O/i8BCf5wArL/GAAZ++8AQADr/1EAZQHDAMH67P9KAQv+xP4dB1LLFhCaBfrupPuK/c39GQAQ/qYBXv/WAMb6BQGVAFT/cgEpAZYAq/xKAFACpP8KAEsHXsr4D/UFbPD9+hf+Tv5KAOv+n/88ANz/NPsxAO8AkgCq/zwAnwFo+uf/aACS/af+sQXwyJ0OfgQ98Vb6M/6M/eUAUv4NAHb/pgBb+8MA9ADb/3oA+/9GAKj6MQAF/9D/gQBWBYvDQw+w/kzy2vds/rkA6wFfAMb/EgBBAWD9If8lADQBNQH2ACEC+vzC/Rj+J/+N/7cIAcu9EaUE2O8e+iX8Mv5wAR7/WAEAAMr/efqdAFAAef4uAG8BdgI0+1ICLADV/o3/bQluzGANzgUp82376P3P/oMApPwAAED/6ACE+o0A2/+E/EIAPgPRAbT8hP9A/z//qf3CBvTLuw6yBMzvH/zh/Gf9eAEJ/nj/3P/F/2v7jAFR/2/8LgAtAHMAR/xKAAAAiP99AHgHo8usDigGbPAf+5v+MP2kAD39dgIeAAsCtvoy/6v/k/5gACkB+AI7+iACcgJm/wUAiQhizUMOkAYC8v78/fyW/a7/3f3M/0z/BgGV/D3/gf/H/hIBtQCFAmH7RgGjAXn/7f8dBynLcA+LBLjx5/vm/jX/5/9o/owB0gAvAcz6if+w/woAWwApAiYCKvvtAB4A9v+z/5UGasnaDzAE5O/9+sP9uv2LAAn+rwDU/voAq/oFAAsAsv+YAFsBwQJI+yMAVAEU/0P+lQbozPcN2ASE8KT7Ff/N/WoAb/6iAED/iQDa+ZgA+//M/xQABQH4AnL6yv9xACf/uv5nBq/KJQ/OBSTx8vp3/Sf9gQH6/Z//cgCsABn5GwDg/5L/rAAkAdYBrfouAcAAV/+GAMIG5MkHD4sEhPAq+9X9/v5HAfP9SwHQ/18ByftMAML+jv6TANgAgALw+SkBQADy/wL/eAeHymEPpwUY8aP5m/6Y/ggAJ/28ACj/UwF2+yYA6/9A/Jv/VQBJAmr8Dv9eAAAALf9LB4fKJA60BanwQPsh/r//5QB3/R4BuP/WAHb7fv86ACD/3f9gAWMBOfu7/ycA8v4HAUsHXsqODdAGGPGw+3r8uPw5ANz+OgCuAO7/DvvE/3v/g/8cASkBWQFD+5kA3gBw/QL/eAe8ya0PPQRf8GL7M/6D/TEA8/0xAZIBEgB8+6MA4P/I/dAAZgPbAXX7BgG3AXD+4/9nBujM9w3OBZDwQPvY/Av9UgA2/ckAAgFNAEX7UQFFABoAuwBgAiYCnftJ/+0AlQAmAIMF/cfLD/0DXe9K+X/+Pv9KAPr9ugEi/wwBufl9ACf/jv6y/r8AngIt+cgCFAEs/ob+Zwa0w/gOzwB97bn4hAD1AvUADwCgAZr/s/9V+Q8CIf8g/4b/q//fArn5OQLjAiP+lvumB+3FjxAUA+7uVfge/yUAZgJmAPP/WgAeACn7uf81ANb/zf8KATQD4fklAjIB5P0YAB0HCcePELoCLO+N+QL/yf9+ArD/1AFCAL4ALPxMADb/FQCG/xoBGwOZ+sIBFAL3/Vj/8AbtxQgRyQN178L1V/9TACwCNP81Ahz/UwBK+5cBmgAr/uf/AQK8Ag76kgKZAQv9Uf6mB4/Gyw/EAT3xHfmi/wkAcAFCAA0Aav8MAC/78f7g/7L/fwD2AIUCfvgzAd4Buf2G/sIGZ8adD+AC7u7a+MP9dv8MAnwAoAHQ/5X/efo8AGoAnf41/3kA7QP6+TsE4wDH/gAAgwWbxUMQ1AKd8BL4YP+a/z8Bk/+y/0IAxf+r+skANQAg/pP+iQLVAk/6gwKjAKD/R/7wBiLFrRAmBaTurffv/lYBDgHO/kUBAAAe/5j5zQGVAIP/R/7tAp4CffkgAhkBvf4dAAEIGcliELoC5/B3+U3/4AH6/nb+BQNQ/kcCufvDAIv/FQAA/ucA+AIT+mgA3gHc++z93gWrx8sP1ALV7qL32v8uAJkBZgC7Ayj/if8c+voANv8VAC4AlwHvAfr5MQT3Au79l/+mByXIgBCiA5DwSfgx/+7/5QAzAHsA3gB3ABz8BQB/ABD/oP+NAXoDtPmwAsEBtP3E/vAGWsdEEZUDsO4T+osBzgEWAev+eP9sAGQCMvzV/63+AADf/kYARAIT+uL/SgAKAJj8gwXUx2EO4AI68PH5BP5BAKEBYf6IADr/1gDw+XcAPP8uAar/vwECA/D5WwLGAe79Z/8BCHfI+A+iA+TvpPtE/yD+IQDiAKj+bABxAbb4SwFR/yUAIwI9ATEBW/xaAdT/l/69//AGn8gXEe0CLO/P+MD+kf94AYz+zP98/30BzPpXAAsASv0AAMUCaAHp924BMgPG/538Swcyx3EQ4wP67rj37/4s/2IAsP95ATgB1v8G+gsAdQAl/1sAOAGEAxT5qQF7AN/98f3wBo/GjxAHA8zvKPhN/5r/cAFo/gEC4v9BACf8nQFqAOz9oP/eAYUCoPnQAMoA5P0E/joGuMatEEgDMfHl96L/7v8nAZP/XwEc/+IAU/pcAJH/VP6G/5gCgAJl+IMCowFK/Tf/ZwYJx9sRfgS/7633UP70/uMB5P7+Alj/vgDi+rIBx/46/0IAsAEbAxn5EgNjAt/+ZP77BO3FrRG8AyzvzvWJAucA/gCM/tECGADcAKj5jQAB/0kAUQAzAmMBpPb0AdACFP5Y/2cGJcgXEYsEye7F+Zv+z/4eAYz+3QAo/2UBUPsmAAkBvP8X/2UBrwCK+pEB9wEj/o3/Ogb9xyYRFwS97jP4vv8s/9UAb/5cAi7/7gDl+VYBtv81/kwA2QLLAnT49gMPART+wf1LB7zJrQ8zBenxjvsu/Pv91QDx/5kBtAD6/2D7HP/u/Rv/bwBlAaMCwPv3AEABSf6n/vAGWsdwD2IDePCu+Fn+dv/lAH3/7gGU/1MAVfshAFAAzP6v/y4B0AKZ+s0CLQE2/h//SwclyOkPIwSn78T4RP9q/nABF/+PABz/6ACE+t//i/9k/+QAeQH0ARP6wwLtAbj+d/54Bz7GFhD9A3/uxfke/5r/sgEt/48AcP8pAX/6Tf8QAAD/MP+R/7wCZPkWAg8BTv/o/0sHCcdDEBkF4u6N+b7/HAB4AZv+pAJUAFMAXvrUALQANf+YAD0BTgIK+YkDkAOS/ZH9DAZzxTQQbwPY7/H4yv4AAIkBQv9SASj/KQLU+Rz/4P9z/6X/TAE+A4L5TwCUAHX90P14ByLFCBE7A+7u0PkJAIEAkQEHAAgC6P++AAj7n/7W/9H/0v/3AYoCvPovAigBvv21/ngHd8i7DmYFp+9K+e/+Uf/VALD/PgEc/1MAEfpz/4v/0v62AIQCcQLP+4wBtwIn/1T/AQiLw/gPUgJs8Hf5c/9cAA4BmQD9ANgATQBI/J0Aq/8KAGv+OAF1AyL6kgI2AAr/PP/TBw3K2g9KBATurvkO/p/97QDO/t4Cnv6OAVj6TABVAML+GQDKAcEC4fkJA1QAIgBD/rEFis3LD9gEbvGv+q7+EP8eATz+EwDO/iMBZvsxAO0Bov+gARoC+AL1/HMBhQCp/4/+lQZ3yMsPpQSz7/H5Pf60/k8B6/55AQYAxABb+9//2QC3//v/AAEqA9f5uAFPAWb+bv4dB4PHJQ9+BCzvKfoC/0X+NwGy/RUCHP/cAAv6IQCVAPb/hADKAt4Dhfq5Ah4Bdf7mANoSAw1sBaoRE/k7BkIAHABZ9if1JAEQ/7n+xvx0BCICtgED/9P/kQBR/Bj/1QJaAqD/GRTODT8HgxGH+yYHqQCa/8n3uvNhAB4AfQBY+o4F6gPs/pH/bv6kAZEAwQDPAZ0DJgDrE3EOPwdNEAr6RwcAAHb/gPcS9FH/xP+5/gb8fQaaAOH+Jv8FAPkBiP/x/8YBGwRbAPYR9w3VBVARMfs8CBwA2f7x9Hryuf94AIn/a/1uBRsAdP4N/zz/ZwLL/qL/RgL1AgUAGRSNDz4EJhB4+jwH9ABa/9/13vRhACwBB/6B+/cD0wFuAMv+5v4DArf+yv83Au8DAADaEhMPIQe1EM/61wbYAKYA1PZT9CcAQP/0/7v81gQeASr/FACR/xMBWP6yAJkBtwEAAL4TiQzVBfUQPftHByj/fP7f9RL0Uf94AFT+8vxSBhsAef1t/4L/rgH8/jgBUAJHArP/9hHODeUGexPl+ZQGhv9cAJD31/PqAPr/EgAI/dUFOgAx/D0AyP7hAG//cwGVAncCcP9AEbv+fQlMCuz8cQImAAkAlfy7+wP/0P8SALD8DgNjAY7+qv/EABgB5vzGAOgAHAGD/74TEw+aBrUQqvrXBs8AEP/E9rPzlQAi/4kAkv1SBigC4v25/4f/rwCU/p3/sgFyAyH+2hLqDk4G9RAx+zEHZwAQ/xb3z/RhAO7/3P9T/vEE2QCD/nz/2P+VATP/VAAUAZQD1f++E/cNigZ0EKz7AwZVABn/wfc99XUAVACD/3b7pAX2AmMA5//7/kEA3f9J/4sC/gMO/joOYvisDm8O7vgjAmcAOgHf/3z4zgNCAAAB0fqSARf/3P5vAKv/TwFaACkBSgGfAYj96gsL3mISbghV8f35SwAOAp7/IvtWCXb/sgJN9OL87/zx/d8Akf/+/NX+QAR3Avz+Lf+9C+bg+REyCunx/foRARcCkwCl+3oIZP9TAlvz1/ys+937cv+NAJj+kv9KBNADy/+e/mMTHw4wBrIP3fviBUkBtv949zb0lQDW/9z/pf4XBTz/LPxF/zL/VQC8/jYAmQGZAuj/ZwaDx70RWgUu8K747/5z/rwAo/3HAYz+TQFb++v+nwDW//0A7AAUADn75QHyAML9TP72EakQ5QcQDK8BcgQHAecASf3C+wAAYv7c/wYAWwL//NL9m//UAav/C/93AEr/kALb/OsT6g5PCSwNTAH3AwAAVgF6/Vz7A/+m/63/HPwYBKQAP/6L/wX/B/78/mkBTwGuAE0A9hEjERQKjwvC/30EeAEqAiL8u/vP/mYATQD7+5ADvwBk/nf/UQJq/57+qAB3AUMB3P4IEx8OfQptDSL/DQS+/63/hPwT+9n/1v9O/+f6oAODAfUA3f+//6oAnv7aAGwAygGU/pATgRBQCjcM9P8OBbX/JQBR/ff5dQAAAFr+LPz4Avf+S/vs//v/FAAx/fH/DwEOAXD/oRRIDsgJJA9vAO0F9//k/xL8MfqF/1j/9P58+2kECgS7ARf/lv5v/+L/+/+7AMUBWwBSEm0LjAk3DBkAtQRLALkANv4L/BoA7v+JAF7+pwI1ACH8xgAPAAv/MgAVAUUAlQB//+sTZA8ECDkN3gDtBcUACQCS/XP6JwA2ACoApfyqBIQEWQB6AA8AQQCA/vv/8gDUAH//zxS5EiIIggvFAOEEUgF4ALH+nfte/7L/lQCz+2sCiwP6AYv/Hv83AO/9lAAjALIBl/+QE8IOyAigDQMBwASBAUoAFf4w+wAArP9l/wD8AwOlA2gBCgCb/7QA8v5LAWf/DgDv/jUTBxB8CKANkf9nBBMAAgGC/QP8a//E//r/q/ywBG0CHwFHAAAA9QAp/yMAowCR/y3/6xMvEDEJKgzFAJMEEQE3ABX+0fotAJT/a//P+yQClQBa/lsAkf/XAPz+/AC2/6MC7wBSEuoO9Qg3DM//1gM4AO7/cv0w+wAAVADF/q39UwRTAZP+Ev+IAH0A2v4AAOMAUQFP//wUaBLICB0MWQGIA5YA3gDk/Yj7IADAAMX+5/yrA7z+7fsAAH4ABv/M/ZYBNgAqAur+8A6H9aoKLwmY+Jz/UgGdAGf+nfv7AfL+dwEZ+zUBhv8G/rn/Mv+6/9H9pAHK/yf/0QGyDfnvbgu7CDP3hf6+/6T/KP1V+vgC7P4AAHf59f/EABoAhAB4/43/Vv8RAhQBsgEt/5UOXvW5CFYJlveGALMAFQGz/bv7hgEwAGUB3Pr7/64BCgApAG7/u/6D/4IBrQC3AN7/QBGv/7kIhAwU/rMBNAJn/f39Ivs6ANr+RwCr/G8DIgKt/8gB0v6LAcf9ZAHE/VoCm/86DvLp2AwvCSL16f2NAOkBqP5z+tsDiP//AWz3n/5R/5wAf/7S/sr+F/6fAScAeACx/l0QYQIECikR1Py1BFv9iP9J/Yn59AEGAMQAzPrRA3UAAP8X//H/HQEf/yQB2f/Z/13/aA4B9vUJMgpd+VoC2v+KAM78Vvl1AML+ZQA9+rwC/wAPAaL+I/87AVP+wQDyATAAJgDDDv3yfQo6CEz3QwAcAC4Avvz2+hEBMABfAaj5NgA0AcsAQgDI/sgAuP0QAWgBBAHj//YJYOF/Dt0GYval/BEBrwB9/9/7NgQkAEcB+/nx/qn9eP/fAL8Ajv47/cgCHgH7/zz/oQyg6X8Pagx49acAAv+KAIr9D/ffBO7/0AL99nIAUAAR/Ln/EAOT/qf7NAJLAnv8Dv40CwfbCBEJCfDvV/xLAB4BiP4T+z4GEgBTAvX3Y/9G//z9OACrANIAmv2rAjIDAf8k/6wKTNy8ENUISfFt+5n/AgE5AKz7NwZe/4gBNPl4/8P93fzQAOcAhwBg/B4EcgMU/7H+YguF3lIPfQka8uj8vABGAq7/EvzaBr7/mgML+Kr+zv0b/tf/X/+m/8z9BAPKAGH+R/69CwPi+A8YCozzCfzNAfIBI/95++sHQP8LAwj1Bv9m/1X9IQGXAFf+5/8CAsEB2/2Z/tkKF93LEHAJtfDz/E3/DAHP/537vAVq/5oBbPcR/wH/bv/7/2AAUACk/RECSwN+/yYAsg2g8wULcgp2+Sz/ZwB4AIL9evosA3z/IwH4+m3/Lf6e/C4A3P7U/t/+8gAnAHD+3v+VDm/t2Az2Cwz2AQGR/pr/QP3v+WMCJv4jAuX36QH3/r39AABlAOL/Rf1GAYAAjAAO/usT4hK5CdwLQAEkBIQAqv6Y/s/9BgC+/+j/yfvuASgCFAH2/x7/zAHQ/kAA0/5gADkA5RCC/EIN5xXA+ZQFAvtX/sD7Q/adAgYAXgOE+D0FMgLo+uL/m/9yAfz7bgFKAWv/0P/DDof19w2CC3331ABN/8n/5P2I+mADYAC+AOr5qABJAV4Ad/8U/xb+HP7gAWf/qAJZASgFi8NxEe0Cx+1q9tP+Mv6yASb+yQUQ/zsBAPy8/DP+JQDNAawCDgEhAQv9lAE5AQUAbhHnAaoJ1wmx/fcC9/9q/g/92PuPANz/TQCu+7ECwwHm//MA0wBb/2X8OwDZ/64Al/8TEVUDbgnCC2L7RQPR/4b+4fuB+tP/6P+t/5L78wLdAUD9fP+R//UANv38AID/uwLH/y8QAABuCbMK7PynAI0ACQAa/FX6I//Q/7//XvygA74Bt/63/vv/MgAX/vkBLABgAML/1A+P+wQJGguT+50CLwAnAWn9lvuL/2AAGP+H/UUC1/4W/gP/3f99AIv96ACs/2QCBQBAEQQDTwnACmf91gNcATX/iv0p+yr/HgB3AEr9VQJXAtb/uwDT/6AAx/1QAdkAnwH5/gIQ5wETCUELR/p8A6v/yf/W/ED5dQCI/3f/ov2FA28AIf0/AQABdP/r/GL/sf4rAF3/XRA5AqoJswqW/BgD7f8s/4L9u/o6ADT/rAAv/TgEQf/y+7sABf90/8z9sf/tAHT/+f6KEMsAFApqDGf9iAN//qT/zP2m+hD/yv9x/2b7gAO4AX7/zf+1/w0CAfzY/2gBtwHQ/34KcOMjC6wH+Pec/6v/sgHy/kP+1f7Q/3EAW/sFAS3+Bv7f/r7+vgAE/WUCWP5+/8f/eQ/M9tcJlwku+tUCfP/b/+z9VfsnAHb/cQGB/WYBgv5A/UcAsAAu/yz9JAGP/5UAf/9iC6nluQhIA+D30/+JAsIAiP7W/YwBEP/0/6L9+/8B/+b+yP+g/zIASf73AEX/D/+1/qsCH7gQA2f1dAedAksAuQB//vcBvPQK/6YB7f66/ob/jQAKAOcAav+CAzr/BQDo/1/8IgI7uZgCT/bXB4cC5P8CAez9XgHJ9M7+sgCX/6T/Zv9eALn/ugAC/r4Dzf67AB3/xfuPA4y5TQQc9k0GOQL+AJH/mv06AG70Sv6OATf+1v2h/z8AWwB4/y7/TQLr/h4Axv80/hcEO7mJAqf1+QbUAHEAlABf/iQAdfS7/UEAE/+6/hz/+/9RAEH/9/7FAm/+wACHANL8YQOYuLYDgfWIBZIBxQDCALH+lwL584b+FwJp/iL+EADb/0cAFAAu/xME9f7UAHn/dvoiAt25egOa9bIHhwJCAKYAuf6KAA728v6IAR7/n/73/vv+xgAAAfn87gGJ/wEC3/7S/KsCErl6A+j1sgdaAfQAQQBt/2wB4/SA/sQBW//7/sf+o/72/zz/W/9aA7r+HgETAE79qwKAulsBzvWjBoYBAAC9/hP/ZgCC9Cj/dwGd/3T+bwCI/zUB9gCA/ekBWQDZAD//1vwGA9G6PgS39sMEvgA4AC4A1P1IARP0+P6sAZf/f/1M/yQB3f9lABf9dwQl/gECxgAx+6sCK7dcBD70MQXLBPn+CQB1/10CH/K8/gsDDv/DABH/w/uG/x4AQPwQA2z/LQGz/r/8KAU/vBADHvcbBiIB6wDUAIsAdQAW8zH9lQC7/hYAJQAL/6IA1/6D/5MCrP8BAuT+Mv1hA2S5XAR29vYFvgBlAUMB9P2uAfD0LP6DAb7/UQCO/YgAzf9u/08B0AFJ//r8ZQBf/mED+ro8AP/03gX2AdgA8AAWAfEAiPTc/y8C/f5Z/hf/c//9AKX/7v2lA2L/MgH2AAT8qwKMudQC//SeBL8CXgBWAVz/VgK19JT/TQCg/mn+Lf7H/pv/7P9E/cMDiP5sAGUANPwGA4y5WwJA9UAGfAKP/0EABf5fAF3z4P47AkX/KP4VALEAVP8PAAz+ygLi/2MCEwBJ/TQDErmnAg/2MQWnAIsB1AAL/3QB6fRk/0ECsP4d/iz/IP+q/wABef94A2L/BQH2AOf7jwM7uWsDnfYbBtQA2ACvAH/+0wFR9Wr/+gBV/3/+TP86/wUAGgFh/mkDTf7eAR0AFvoGAx+4PQJ09U0GyQHyAQkAdf9XAS30u/0pAgAApf6i/iUArABvANT+LwIY/14AJgE9/I8DjLmYAzb23gUuAgcBXAAV/vgA0vOk/nACxgCw/YoACgH2/9j/Q/6EAl3/hQGM/7X82AKMuYkDKfYbBkQCQgCdAMz9MgFH9Nb/IwKEAHT+IAD1AGoAFACY/iQDsf/3AZH///urApi4pwIC9vkG6wJCAFMAb/4kAbjztv4AAVX/4P6W/7EBUQDd/87/VQPI/gUB6P87/asCZLm1AUL2vgdmAjH/EgDP/zgD4/TSAKwCxgCw/QUAcwBbAEv/Nf1CA0AAGQHo/4/8UALduT4EWvX+Ay0BIwElAF/+JAF/9WH9QQL9/qv9SgCt/4b/2AA+/mkDk/+jAKMBqfthA925pwM29t4FkgHyAZ0A6v6nAZb2lP+4AXH/Y/9M/2n/HgBLAHT/WgOO/08BD//W/GEDErlNAxH3QAY4AcUAeACF/yQBf/VM/2sAJwD8/a3+BQDBAG8A1P5pAxP/igAiAEz8RQQfuOQD6PV+BqgBUgFKAMH+rgEX9d4A6AHi/ub+LP8fAAj/9gDJ//MBz/+7ALP+GfsGA5i4TQRc9jEFOAHYAJQAlv9BAW70Iv8MAST/tP9vAHMApwAAAPz+0gM+/uMADgCc+qsC3bkQAyn2JQVaAf4AJwFl/2UBr/S+/wwBw/+1/nL+EAAUANgAFf/tAr/+IwHj/+P9FwQ7ubYCOPdgBL8Cov9KAIX//wBH9Nb/cQE0/wb/6/8Q/0cAFACs/hcFUP2jADUAJfxhA2S5HwMe9zEF6wFN/z7/hf/iAEf06P/oAJX+OP6n/hoAWf9k/yX++QSN/oUBAADB+7wD6rguAoP29gWoAS0BlgHD/RwBpfPC/qwBl//r/iH/CgECAZIBZv6dAnT+VAETAEX9NAPduU0DmvUqB3wCswDUAFz/kQEK9Qr/+gDD/23/FQByAVEA0/8u/zQCNgBjARMA4vsGA2S5EAOd9qoE3wB6AKYAx/+uAbP1FP4AAa3/5v7C/k4A3f8y/xX/uwKY/1QBhwCT/DQDZLl6Ajb2rwZ8AhoBHAB9/4IBbvSm/1MB7/8z/jUAAABZAQ8A2v0QAxz/CwJc/5j82AI7uS4CZ/V+BnECoABoARP/TwET9NT+LwFg/wH/OgAg/gUALf9m/h8DGP+FAG8AnfxhA/q68gIM9VYFZgKNAK3/PP8dAJX0mP5lAZf/0P68/iD+1/8o//P9ogIm/3cBDgD//SICcLjFAtv1AAU5Ar7/z/5E/+r/CvU+/ncBkv8h/8L+ggAZAkwBo/2EAoz9qAAiAOD62AKAunoCkPZABnAB9AD5AAL/MgFu9Af9sgGz/5r+WgAl/zABoQCZ/bcBf/8UAdX/Av1yBN25PQJ29mAEcAFJAYj/ff9HAsn0UP6JAMH++/6L/+AArACW/2H+yAM//8D/g/9S+SgFErmnAg/2KgdxAqL/pP8V/pEBnPTs/rgCSv/g/jb/XgCdANgAf/7UAhP/gQFm/+X+YQPdubYDnfbMA+ABov81/xv/DwB/9Sv9ZQFb/0f/J//LAGgB4v+9/HgDUP28AYP+OvkGA0e4WwJN9WMF9QDa/63/w/2vANnzOv8pAYH/hP4FAI0ACgDi/xX/jgIw/zcBpACW/UUEBrqJArn3WQYBArMA1AAw/agAe/TN/XcBov+J/yf/XgBHAFsAL/5rAmgALQIrASH+cgSAutQCDPWUBQwBvAAeAcP9FQGV9Gj+QQKg/j3+egAFAHoAQf84//UD0v7jAOcAUf4XBGS54wKQ9vQEWgJ6AFr/VP8bAmH0EP+gARYA9f8ZAbL/KQA8AC/+ZgLw/mgBRP+6/O8CwbjFAfn0awYHAioAf/+j/RgC5vQbAAAB2f+f/q/+dv+YAG8ADAA5AmT/YwF7AHv7PwE7ubL6v/REFsMKkf48/p/7efvRB+7/TQGt/2YBmAH7/m0BCwJs/doBuvpAAAH+Z/ZQAku7hPiD9hwVJwrA/hD/Jv7l/OkF0P9r/xH+NQGaAJL/fwDKAUn9fQB8/OL/uP5x+PUB0bob+c71aBa4Crf+6/75+z39tQXSAGb+dP6dAQkBeP/aANkBy/0OAc/7FACq/hT5vANLu2b5gfUoFcMK5v5M/Z/77fzTBhQBKv9r/+QA/wBeAKD/YACy/esAsvz2/8z+Z/gRATu50PmO9XUWXgge/5b9sPs+/BcGegHQ/1v/rQFOASUA3wBQABL9SQHm+o//D/8F+VIScQ5cAywNXf59BKkAyf/A+0/5xv8GAHH/afxOBJADAAG+//b/xP/L/vr+2P59AY3/fxIjEakHOQ2gAOEEIwFvAGT89vp+/5YAKgA//d0CyAGo/rT/DwAyADP/k/+2/00Al/9XDcoKY/ARB6vstQXFAJj+7vJg9pwAHAJC/639fgVSAtz9LgDh/q78DwDr/jcBbP2EAc4MaQg07pAGie2UBqAAxv4d9Bf20/94AB7+5f3XA/gBs/xHAGUAd/vV/uX9BQEL/WcBpw+NDzn4gQA2+OsBzwAQ/935svzjAB4As/+l/u4BIgJJ/+YBpwJr/goAOv9PAKn/iwAeD4oC//3DBq73nAC+/7b//Pql+yr/QgAkAPv9zgBOATkAZQA3AO3+vf1oAIX/4//e/wIQwg53/eoG8/ovBBMAR/8p+Xv5Jv6O/00AtvyAA3cCT/6b/9P/df5QANj/CgCfASYAbhF0EcH4E/3A+UL/HADZ/kP1nvqCACICqPutATUBEPx4Afj+Xv0+A8UCTwDUAOT9KP/UD/MKWPqe/Dv6AABSAW8APPiV/PL9UAEw/lX/kwCb/w4DRf++/lID6wBaAdT/9v+z/wIQHw7f+S4DIPlxA1wBLP8A+bP7Cf9+AO7/rf3JACoEtwA4AN3/Kv6I/xz/qACtAZAATA9ZBhz6HAFH+oYABwGR/6L60PuiAHgAGABb/e4BuwNjAQ0BRwJC/+j+v/5jALj/Z/+nD3EOSPjeAUf61QF6ADcAbvvu+/AAkv5NAKUAewKeAbj9wf5p/4D9xP86/9f8JwBpAI8LpgOz+y4Du/ctAQ4CVgFR/Sj8VAAi/74CSP4fApICJQDIASkB3/0X/q79GQAKAMAAww4TDwz46QDs98kB/gC2/zb3VPyy/5L+1gHX/g4DDQJv/FEAZQBE/W//Yv9F/8EAQP8eDwsTpgGZ/8L/AABeAJH/qP6E/xoA7v9TANT/+gDkAG7+egCXAND9WAFZAEUBNv8mAEwPmQ52+c8AgvkLAM8Azf26+qz7ogCQADAAJwAOA1ICDPwIAeL/7v1s/rb/DwDy/xsBAhC+C2f6vAMK+p0C/gBR/9j7C/waABIAUwB0/nwBkwEB/VsAqwDO/7r/f/+UAE7/4f7UD84N0frjA475AQLR/wAAJ/oh/Hj/IAFZAP3+PwKnAnMAyP9LACn/Kf+1/vIASADe/0wPygqW/b4EBfh7AM0BR/+Z+vX7bf54ANH+Pf7fADED4AH7/wYCif5VAPwAHgG8AIH+";

const MOD_TSV = ``;

const ANC_TSV = `Altai_Early_Medieval_Kytmanovo_(n=1)	0	0	0	0		51500	85500	0	3	0		x
Altai_Early_Medieval_Zhana-Aul_(n=1)	0	0	0	0		51527	85575	0	3			x
Altai_Eneolithic_Bol'shoy_Mys_Itkul_(n=5)	1	1	0	1	5	51573	85534	0	0	1		x
Altai_Eneolithic_Razdum'ye_(n=1)	1	1	0	1		51575	85473	0	0	1		x
Altai_Eneolithic_Tuzovskie_Bugry_(n=16)	1	1	0	1	16	51534	85427	0	0	1		x
Altai_LN_Kuznetsk-Altai_Solontsy_(n=2)	1	1	0	1	2	51473	85425	0	0	1		x
Altai_LN_Kuznetsk-Altai_Ust-Isha_(n=4)	1	1	0	1	4	51427	85466	0	0	1		x
Amur_IA_Oktyabr'skoe_(n=1)	2	2	1	2		51500	128000	0	1			x
China_Fujian_LN_Tanshishan_(n=1)	3	3	2	1		26100	118300	1	0	1		x
China_Gansu_HP_Sui_Dynasty_Foyemiaowan_(n=1)	4	4	2	3		36100	103800	2	2	2		x
China_Gansu_HP_Tang_Dynasty_Foyemiaowan_(n=1)	5	5	2	0		36127	103875	2	3	0		x
China_Gansu_HP_Wei_Dynasty_Foyemiaowan_(n=2)	4	4	2	3	2	36173	103834	2	2	2		x
China_Gansu_IA_Western_Han_Dynasty_Heishuiguo_(n=2)	6	6	2	2	2	36175	103773	2	1	3		x
China_Gansu_LN_Majiayao_Shannashuzha_(n=2)	7	7	2	1	2	36134	103727	2	0	1		x
China_Guangxi_HP_Jin-Southern_Dynasties_Layi_(n=2)	4	8	2	3	2	23800	108800	1	2	2		x
China_Guangxi_HP_Jin-Southern_Dynasties_Qinchang_(n=2)	4	8	2	3	2	23827	108875	1	2	2		x
China_Guangxi_HP_Southern_Tang_Dynasty_Banda_(n=2)	5	9	2	0	2	23873	108834	1	3	0		x
China_Guangxi_HP_Southern_Tang_Dynasty_Lada_(n=2)	5	9	2	0	2	23875	108773	1	3	0		x
China_Guangxi_HP_Southern-Tang_Dynasty_Yiyang_(n=1)	5	9	2	0		23834	108727	1	3	0		x
China_Guangxi_LBA_Hanging_Coffin_Hua_Cun_(n=1)	3	3	2	1		23773	108725	1	0	1		x
China_Guizhou_HP_Song_Dynasty_Songshan_(n=3)	5	9	2	0	3	26800	106900	2	3	0		x
China_Hebei_LN_Xiaoheyan_Jiangjialiang_(n=15)	7	10	2	1	15	38000	114500	2	0	1		x
China_Henan_HP_Tang_Dynasty_Lusixi_(n=3)	5	5	2	0	3	34000	113600	2	3	0		x
China_Henan_IA_Warring_States_Haojiatai_(n=1)	6	11	2	2		34027	113675	2	1	3		x
China_Henan_IA_Warring_States-Early_Imperial_Luoheguxiang_(n=2)	6	11	2	2	2	34073	113634	2	1	3		x
China_Henan_LBA_Shang_Dynasty_Jiaozuoniecun_(n=2)	7	10	2	1	2	34075	113573	2	0	1		x
China_Henan_LN_Longshan_Baligang_(n=5)	7	10	2	1	5	34034	113527	2	0	1		x
China_Henan_LN_Longshan_Haojiatai_(n=2)	7	10	2	1	2	33973	113525	2	0	1		x
China_Henan_LN_Longshan_Pingliangtai_(n=4)	7	10	2	1	4	33927	113566	2	0	1		x
China_Henan_LN_Longshan_Yuzhuang_(n=3)	7	10	2	1	3	33925	113627	2	0	1		x
China_Henan_LN_Qujialing_Baligang_(n=2)	7	10	2	1	2	33966	113673	2	0	1		x
China_Henan_LN_Shijiahe_Baligang_(n=4)	7	10	2	1	4	34081	113696	2	0	1		x
China_Henan_LN_Yangchao_Baligang_(n=24)	7	10	2	1	24	34125	113611	2	0	1		x
China_Inner_Mongolia_BA_Longtoushan_(n=2)	7	12	2	1	2	43500	114000	2	0	1		x
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Inner_Mongolia_Profile)_(n=3)	5	5	2	0	3	43527	114075	2	3	0		x
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(North_China_Profile)_(n=12)	5	5	2	0	12	43573	114034	2	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_2
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Upper_Yellow_River_Profile)_(n=14)	5	5	2	0	14	43575	113973	2	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_3
China_Inner_Mongolia_HP_Tang_Dynasty_Naobaowan_(Yellow_Sea_Profile)_(n=1)	5	5	2	0		43534	113927	2	3	0		x_med_china_inner_mongolia_hp_tang_dynasty_na_4
China_Inner_Mongolia_HP_Wei_Dynasty_Qilangshan_(n=1)	4	4	2	3		43473	113925	2	2	2		x
China_Jiangsu_HP_Song_Dynasty_(n=1)	5	9	2	0		32900	119500	2	3	0		x
China_Jiangsu_HP_Western_Jin_Dynasty_Jianyaomiao_(n=1)	5	5	2	0		32927	119575	2	3	0		x
China_Liaoning_LBA_Upper_Xiajiadian_Majiazishan_(n=1)	7	12	2	1		41300	122600	2	0	1		x
China_Qinghai_Early_Medieval_Tubo_Dulan_(n=7)	8	13	2	0	7	35700	96400	2	3	0		x
China_Qinghai_IA_Eastern_Han_Dynasty_Dacaozi_(n=3)	6	6	2	2	3	35727	96475	2	1	3		x
China_Qinghai_LN_Qijia_Jinchankou_(n=1)	7	7	2	1		35773	96434	2	0	1		x
China_Shaanxi_HP_Northern_Zhou_Dynasty_Xi'an_(n=1)	6	11	2	2		34300	108900	2	1	3		x
China_Shaanxi_HP_Northern_Zhou_Dynasty_Xianyang_(n=2)	6	11	2	2	2	34327	108975	2	1	3		x
China_Shaanxi_HP_Song-Yuan_Dynasty_Yangjiacheng_(n=2)	5	9	2	0	2	34373	108934	2	3	0		x
China_Shaanxi_LBA_Shang_Dynasty_Shimao_Dongmen_(n=1)	7	10	2	1		34375	108873	2	0	1		x
China_Shaanxi_LN_Longshan_Xinhua_(n=1)	7	10	2	1		34334	108827	2	0	1		x
China_Shandong_EBA_Yueshi_Chengziya_(n=1)	7	10	2	1		36300	118100	1	0	1		x
China_Shandong_HP_Northern_Qi-Sui_Dynasty_Xisanjia_(n=1)	4	4	2	3		36327	118175	1	2	2		x
China_Shandong_HP_Song_Dynasty_Dongguandongnan_(n=1)	5	9	2	0		36373	118134	1	3	0		x
China_Shandong_HP_Wei-Jin_Dynasty_Xisanjia_(n=1)	5	5	2	0		36375	118073	1	3	0		x
China_Shandong_HP_Western_Jin_Dynasty_Xiyanchi_(n=2)	5	5	2	0	2	36334	118027	1	3	0		x
China_Shandong_HP_Yuan_Dynasty_Dongguandongnan_(n=2)	5	5	2	0	2	36273	118025	1	3	0		x
China_Shandong_IA_Han_Dynasty_Dinggong_(n=1)	6	11	2	2		36227	118066	1	1	3		x
China_Shandong_IA_Han_Dynasty_Dongxiaogong_(n=2)	6	11	2	2	2	36225	118127	1	1	3		x
China_Shandong_IA_Han_Dynasty_Fengshan_(n=1)	6	11	2	2		36266	118173	1	1	3		x
China_Shandong_IA_Han_Dynasty_Liujiazhuang_(n=1)	6	11	2	2		36381	118196	1	1	3		x
China_Shandong_IA_Han_Dynasty_Xisanjia_(n=1)	6	11	2	2		36425	118111	1	1	3		x
China_Shandong_IA_Warring_States_Xisanjia_(n=1)	6	11	2	2		36396	118019	1	1	3		x
China_Shandong_IA_Warring_States-Eastern_Han_Dynasty_Yixi_(n=4)	6	11	2	2	4	36311	117975	1	1	3		x
China_Shandong_IA_Western_Han_Dynasty_Xujiaying_(n=3)	6	11	2	2	3	36219	118004	1	1	3		x
China_Shandong_LBA_Erligang_Chengziya_(n=2)	7	10	2	1	2	36175	118089	1	0	1		x
China_Shandong_LBA_Shang_Dynasty_Xichen_(n=2)	7	10	2	1	2	36204	118181	1	0	1		x
China_Shanxi_LN_Longshan_Taosi_(n=2)	7	10	2	1	2	37600	112300	2	0	1		x
China_Yunnan_HP_Yuan_Dynasty_Dou-Sha-Guan_(n=2)	5	9	2	0	2	25000	101500	2	3	0		x
Gorno-Altai_IA_Sary-Bel_(n=1)	2	2	0	2		50800	86900	0	1	3		x
Gorno-Altai_IA_Verh-Uimon_(n=2)	2	2	0	2	2	50827	86975	0	1	3		x
Irkutsk_BA_Anosovo_(n=1)	1	14	3	1		54200	105000	0	0	1		x
Irkutsk_BA_Podostrozhnoe_(n=1)	1	14	3	1		54227	105075	0	0	1		x
Irkutsk_BA_Shishkino_(n=1)	1	14	3	1		54273	105034	0	0	1		x
Irkutsk_BA_Silinskij_(n=1)	1	14	3	1		54275	104973	0	0	1		x
Irkutsk_BA_Ust-Dolgoe_(n=1)	1	14	3	1		54234	104927	0	0	1		x
Irkutsk_BA_Zvjozdochka_(n=1)	1	14	3	1		54173	104925	0	0	1		x
Irkutsk_EBA_Glazkovo_Glazkovo_(n=1)	1	14	3	1		54127	104966	0	0	1		x
Irkutsk_EBA_Glazkovo_Khuzhir_(n=1)	1	14	3	1		54125	105027	0	0	1		x
Irkutsk_EBA_Glazkovo_Kurma_(n=3)	1	14	3	1	3	54166	105073	0	0	1		x
Irkutsk_EBA_Glazkovo_Obkhoy_(n=2)	1	14	3	1	2	54281	105096	0	0	1		x
Irkutsk_EBA_Glazkovo_Shumilikha_(n=8)	1	14	3	1	8	54325	105011	0	0	1		x
Irkutsk_EBA_Glazkovo_Sosnovyi_Mys_(n=1)	1	14	3	1		54296	104919	0	0	1		x
Irkutsk_EBA_Glazkovo_Sukhaja_Pad'_Buret'_(n=1)	1	14	3	1		54211	104875	0	0	1		x
Irkutsk_EBA_Glazkovo_Ulyarba_(n=2)	1	14	3	1	2	54119	104904	0	0	1		x
Irkutsk_EBA_Glazkovo_Ust-Ida_(n=4)	1	14	3	1	4	54075	104989	0	0	1		x
Irkutsk_Late_Medieval_Ust-Belaya_(n=1)	0	0	3	0		54104	105081	0	3	0		x
Irkutsk_LN_Isakovo_Shumilikha_(n=1)	1	14	3	1		54189	105125	0	0	1		x
Irkutsk_LN_Isakovo_Ust-Ida_(n=20)	1	14	3	1	20	54347	105085	0	0	1		x
Irkutsk_LN_Isakovo-Serovo_Shumilikha_(n=2)	1	14	3	1	2	54364	104956	0	0	1		x
Irkutsk_LN_Isakovo-Serovo_Sosnovyi_Mys_(n=2)	1	14	3	1	2	54285	104853	0	0	1		x
Irkutsk_LN_Isakovo-Serovo_Ust-Ida_(n=4)	1	14	3	1	4	54156	104836	0	0	1		x
Irkutsk_LN_Serovo_Bratskii_Kamen_(n=2)	1	14	3	1	2	54053	104915	0	0	1		x
Irkutsk_LN_Serovo_Serovo_(n=2)	1	14	3	1	2	54036	105044	0	0	1		x
Irkutsk_LNBA_Glazkovo_(n=2)	1	14	3	1	2	54115	105147	0	0	1		x
Japan_IA_Early_Okhotsk_Hamanaka_(n=1)	9	15	4	2		36200	138200	3	1	3		x
Japan_IA_Late_Okhotsk_Hamanaka_(n=1)	9	15	4	2		36227	138275	3	1	3		x
Kazakhstan_Early_Medieval_Karluk_Butakty_(n=1)	10	16	5	0		48200	68500	0	3	0		x
Kazakhstan_Early_Medieval_Kimak_Grigorjevka_(n=1)	10	16	5	0		48227	68575	0	3			x
Kazakhstan_Early_Medieval_Nomad_Almaly_(n=1)	10	16	5	0		48273	68534	0	3	0		x
Kazakhstan_Early_Medieval_Nomad_Issyk_(n=1)	10	16	5	0		48275	68473	0	3	0		x
Kazakhstan_Early_Medieval_Nomad_Spartak_(n=1)	10	16	5	0		48234	68427	0	3			x
Kazakhstan_Early_Medieval_Turk_(n=2)	11	17	5	3	2	48173	68425	4	2	2		x
Kazakhstan_Early_Medieval_Uygur_Period_Karakaba_(n=2)	10	16	5	0	2	48127	68466	0	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Butakty_(n=1)	10	16	5	0		48125	68527	0	3	0		x
Kazakhstan_Early-High_Medieval_Karluk_Period_Kayalyk_(n=1)	10	16	5	0		48166	68573	0	3	0		x
Kazakhstan_Early-High_Medieval_Nomad_Spartak_(n=1)	10	16	5	0		48281	68596	0	3			x
Kazakhstan_EMBA_Gregorievka_(n=1)	12	18	5	1		48325	68511	0	0	1		x
Kazakhstan_EMBA_Sjolpan_(n=1)	12	18	5	1		48296	68419	0	0	1		x
Kazakhstan_High_Medieval_Kipchak_Lisakovsk_(n=1)	10	16	5	0		48211	68375	0	3	0		x
Kazakhstan_High_Medieval_Nomad_Janaturmus_(n=1)	10	16	5	0		48119	68404	0	3	0		x
Kazakhstan_IA_Chanchar_(n=1)	13	19	5	2		48075	68489	0	1	3		x
Kazakhstan_IA_Georgievsky_(n=1)	13	19	5	2		48104	68581	0	1	3		x
Kazakhstan_IA_Kangju_Kaynarbulak_(n=1)	13	19	5	2		48189	68625	4	1	3		x
Kazakhstan_IA_Kangju_Kok-Mardan_(n=1)	13	19	5	2		48347	68585	4	1	3		x
Kazakhstan_IA_Kangju_Konyr_Tobe_(n=2)	13	19	5	2	2	48364	68456	4	1	3		x
Kazakhstan_IA_Kargaly_(n=1)	13	19	5	2		48285	68353	0	1	3		x
Kazakhstan_IA_Kenjekol_(n=1)	13	19	5	2		48156	68336	0	1	3		x
Kazakhstan_IA_Kyzylasker_(n=1)	13	19	5	2		48053	68415	0	1	3		x
Kazakhstan_IA_Mayemer_(n=1)	13	19	5	2		48036	68544	0	1	3		x
Kazakhstan_IA_Pazyryk_Berel_(n=9)	13	19	5	2	9	48115	68647	0	1	3		x
Kazakhstan_IA_Saka_Caspan_(n=3)	13	19	5	2	3	48244	68664	4	1	3		x
Kazakhstan_IA_Sargat_Borovye_(n=1)	13	19	5	2		48412	68537	0	1	3		x
Kazakhstan_IA_Sarmatian_Aigyrly_(n=3)	13	19	5	2	3	48376	68376	0	1	3		x
Kazakhstan_IA_Sarmatian_Bestamak_(n=1)	13	19	5	2		48237	68288	0	1	3		x
Kazakhstan_IA_Sarmatian_Bisoba_(n=3)	13	19	5	2	3	48076	68324	0	1	3		x
Kazakhstan_IA_Sarmatian_Chelkar_(n=1)	13	19	5	2		47988	68463	0	1	3		x
Kazakhstan_IA_Sarmatian_Kaynbulak_(n=3)	13	19	5	2	3	48024	68624	0	1	3		x
Kazakhstan_IA_Sarmatian_Krasnoselsky_(n=1)	13	19	5	2		48163	68712	0	1	3		x
Kazakhstan_IA_Sarmatian_Naurzum_(n=1)	13	19	5	2		48324	68676	0	1	3		x
Kazakhstan_IA_Sarmatian_Sapibulak_(n=1)	13	19	5	2		48416	68461	0	1	3		x
Kazakhstan_IA_Sarmatian_Segizsay_(n=2)	13	19	5	2	2	48325	68319	0	1	3		x
Kazakhstan_IA_Sarmatian_Tengyz_(n=1)	13	19	5	2		48161	68284	0	1	3		x
Kazakhstan_IA_Sjauke_(n=1)	13	19	5	2		48019	68375	0	1	3		x
Kazakhstan_IA_Tasbas_(n=1)	13	19	5	2		47984	68539	0	1	3		x
Kazakhstan_IA_Tasmola_37_Warriors_(n=1)	13	19	5	2		48075	68681	4	1	3		x
Kazakhstan_IA_Tasmola_Akbeit_(n=1)	13	19	5	2		48239	68716	4	1	3		x
Kazakhstan_IA_Tasmola_Bektauta_(n=1)	13	19	5	2		48381	68625	4	1	3		x
Kazakhstan_IA_Tasmola_Borli_(n=1)	13	19	5	2		48390	68389	4	1	3		x
Kazakhstan_IA_Tasmola_Eleke_Sazy_(n=2)	13	19	5	2	2	48256	68287	4	1	3		x
Kazakhstan_IA_Tasmola_Karakemer_(n=1)	13	19	5	2		48089	68310	4	1	3		x
Kazakhstan_IA_Tasmola_Karashoky_(n=6)	13	19	5	2	6	47987	68444	4	1	3		x
Kazakhstan_IA_Tasmola_Karaterekh_(n=1)	13	19	5	2		48010	68611	4	1	3		x
Kazakhstan_IA_Tasmola_Kyzyl_(n=1)	13	19	5	2		48144	68713	4	1	3		x
Kazakhstan_IA_Tasmola_Kyzylshilik_(n=2)	13	19	5	2	2	48311	68690	4	1	3		x
Kazakhstan_IA_Tasmola_Nazar_(n=1)	13	19	5	2		48413	68556	4	1	3		x
Kazakhstan_IA_Tasmola_Nurken_(n=1)	13	19	5	2		48340	68331	4	1	3		x
Kazakhstan_IA_Tasmola_Serekty_(n=1)	13	19	5	2		48179	68281	4	1	3		x
Kazakhstan_IA_Tasmola_Shiderti_(n=1)	13	19	5	2		48031	68360	4	1	3		x
Kazakhstan_IA_Tasmola_Taldy_(n=3)	13	19	5	2	3	47981	68521	4	1	3		x
Kazakhstan_IA_Tasmola_Zhartas_(n=1)	13	19	5	2		48060	68669	4	1	3		x
Kazakhstan_IA_Turgen_(n=4)	13	19	5	2	4	48221	68719	0	1	3		x
Kazakhstan_IA_Zevakino-Chilikta_Ismailovo_(n=1)	13	19	5	2		48369	68640	0	1	3		x
Kazakhstan_IA_Zevakino-Chilikta_Zevakino_(n=1)	13	19	5	2		48419	68479	0	1	3		x
Kazakhstan_Late_Antiquity_Aktas_(n=1)	11	17	5	3		48274	68293	0	2	2		x
Kazakhstan_Late_Antiquity_Hun_Elite_Kurayly_(n=1)	11	17	5	3		48106	68301	0	2	2		x
Kazakhstan_Late_Antiquity_Hun-Sarmatian-Early_Medieval_Kostanay_(n=1)	11	17	5	3		47993	68426	0	2			x
Kazakhstan_Late_Antiquity_Xianbei-Hun_Berel_(n=2)	11	17	5	3	2	48001	68594	0	2	2		x
Kazakhstan_Late_Antiquity-Early_Medieval_Xianbei-Hun_Gregorievka_(n=1)	11	17	5	3		48126	68707	0	2	2		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Ayakkamir_(n=1)	10	16	5	0		48294	68699	0	3	0		x
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Bolghan_Ana_(n=1)	10	16	5	0		48407	68574	0	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_2
Kazakhstan_Late_Medieval_Golden_Horde_Mausoleum_of_Jochi_Khan_(n=1)	10	16	5	0		48399	68406	0	3	0		x_med_kazakhstan_late_medieval_golden_horde_m_3
Kazakhstan_MBA_Kanai_(n=1)	12	18	5	1		48198	68280	0	0	1		x
Kazakhstan_MLBA_Yelunin_Gregorievka_(n=1)	12	18	5	1		48043	68346	0	0	1		x
Kazakhstan_MLBA_Yelunin_Sjauke_(n=1)	12	18	5	1		47980	68502	0	0	1		x
Kemerovo_LN_Kuznetsk-Altai_Lebedi_(n=1)	1	1	6	1		55300	86100	0	0	1		x
Khakassia_IA_Sabinka_(n=1)	2	2	7	2		53700	90800	0	1	3		x
Khakassia_IA_Tashtyk_Oglakhty_(n=2)	2	2	7	2	2	53727	90875	0	1	3		x
Khanty-Mansia_BA_Seima-Turbino_Satyga_(n=1)	1	1	8	1		61000	69000	0	0	1		x
Khanty-Mansia_Early_Medieval_Nizhneobskaya_Barsov-Gorodok_(n=2)	0	0	8	0	2	61027	69075	0	3	0		x
Korea_Three_Kingdoms_Yuha-ri_(n=1)	11	17	9	3		36500	127800	2	2			x
Krasnoyarsk_BA_Okunevo_(n=2)	1	1	10	1	2	56500	92900	5	0	1		x
Krasnoyarsk_EBA_Bazaikha_(n=1)	1	1	10	1		56527	92975	0	0	1		x
Krasnoyarsk_EBA_Dolgoe_Ozero_(n=1)	1	1	10	1		56573	92934	0	0	1		x
Krasnoyarsk_EBA_Glazkovo_Sergushkin_(n=2)	1	14	10	1	2	56575	92873	0	0	1		x
Krasnoyarsk_LBA_Afontova_Gora_(n=1)	1	1	10	1		56534	92827	0	0	1		x
Krasnoyarsk_LBA_Bazaikha_(n=1)	1	1	10	1		56473	92825	0	0	1		x
Krasnoyarsk_LN_Afontova_Gora_(n=1)	1	1	10	1		56427	92866	0	0	1		x
Krasnoyarsk_LN_Serovo_Kamenka_(n=1)	1	14	10	1		56425	92927	0	0	1		x
Kyrgyzstan_Early_Medieval_Turk_(n=1)	11	17	11	3		41500	74800	4	2	2		x
Kyrgyzstan_Early_Medieval_Uygur_Period_Chilpek_(n=1)	10	16	11	0		41527	74875	0	3			x
Kyrgyzstan_High_Medieval_Nomad_(n=4)	10	16	11	0	4	41573	74834	0	3	0		x
Kyrgyzstan_IA_Baskya_(n=2)	13	19	11	2	2	41575	74773	0	1	3		x
Kyrgyzstan_IA_Japyryk_(n=3)	13	19	11	2	3	41534	74727	0	1	3		x
Kyrgyzstan_IA_Korgantas_Bidayk_(n=2)	13	19	11	2	2	41473	74725	0	1	3		x
Kyrgyzstan_IA_Saka_Alai_Nura_(n=1)	13	19	11	2		41427	74766	4	1	3		x
Kyrgyzstan_IA_Saka_Baskiya_(n=2)	13	19	11	2	2	41425	74827	4	1	3		x
Kyrgyzstan_IA_Saka_Chilpek_(n=2)	13	19	11	2	2	41466	74873	4	1	3		x
Kyrgyzstan_IA_Saka_Keden_(n=6)	13	19	11	2	6	41581	74896	4	1	3		x
Kyrgyzstan_IA_Saka_Ken-Su_(n=3)	13	19	11	2	3	41625	74811	4	1	3		x
Kyrgyzstan_IA_Uch-Kurbu_(n=2)	13	19	11	2	2	41596	74719	0	1	3		x
Kyrgyzstan_Late_Antiquity_Alai_Nura_(n=4)	11	17	11	3	4	41511	74675	0	2	2		x
Kyrgyzstan_Late_Antiquity_Baskya_(n=9)	11	17	11	3	9	41419	74704	0	2	2		x
Kyrgyzstan_Late_Antiquity_Keden_(n=2)	11	17	11	3	2	41375	74789	0	2	2		x
Kyrgyzstan_Late_Antiquity_Uch-Kurbu_(n=4)	11	17	11	3	4	41404	74881	0	2	2		x
Magadan_BA_Ol'skaia_(n=2)	1	14	12	1	2	61500	151000	0	0	1		x
Mongolia_Early_Medieval_Turkic_Period_(South_Central_Asian_Profile)_(n=2)	11	20	13	3	2	46800	103800	6	2	2		x_mig_mongolia_early_medieval_turkic_period_south_
Mongolia_Early_Medieval_Uygur_Period_(Slab_Grave_Profile)_(n=1)	10	21	13	0		46827	103875	6	3	0		x
Mongolia_EBA_Ulgii_(n=3)	12	22	13	1	3	46873	103834	6	0	1		x
Mongolia_EIA_Biluut_(n=1)	13	23	13	2		46875	103773	6	1	3		x
Mongolia_EIA_Khovd_(Altai_MLBA_Profile)_(n=1)	13	23	13	2		46834	103727	6	1	3		x
Mongolia_EIA_Pazyryk_Ulgii_(n=1)	13	23	13	2		46773	103725	6	1	3		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_Intermediate_Profile)_(n=11)	13	24	13	2	11	46727	103766	6	1	3		x
Mongolia_IA_Xiongnu_Early_(Scytho-Siberian_West_Eurasian_Profile)_(n=1)	13	24	13	2		46725	103827	6	1	3		x
Mongolia_IA_Xiongnu_Late_(Iranian_Plateau_Profile)_(n=1)	13	24	13	2		46766	103873	6	1	3		x
Mongolia_IA_Xiongnu_Late_(Scytho-Siberian_West_Eurasian_Profile)_(n=9)	13	24	13	2	9	46881	103896	6	1	3		x
Mongolia_Late_Medieval_Mongol_Period_(North_China_Profile)_(n=2)	10	21	13	0	2	46925	103811	6	3			x
Mongolia_Late_Medieval_Mongol_Period_(Tibetan_Profile)_(n=3)	8	13	13	0	3	46896	103719	6	3	0		x
Mongolia_Late_Medieval_Mongol_Period_(Yellow_Sea_Profile)_(n=1)	10	21	13	0		46811	103675	6	3			x_med_mongolia_late_medieval_mongol_period_yellow_
Mongolia_LBA_Baitag_(Altai_MLBA_Profile)_(n=1)	12	22	13	1		46719	103704	6	0	1		x
Mongolia_LBA_Bayan_Ulgii_(Altai_MLBA_Profile)_(n=1)	12	22	13	1		46675	103789	6	0	1		x
Mongolia_LBA_DSKC_Arkhangai_(n=2)	12	22	13	1	2	46704	103881	6	0	1		x
Mongolia_LBA_DSKC_Bayankhongor_(n=5)	12	22	13	1	5	46789	103925	6	0	1		x
Mongolia_LBA_DSKC_Bulgan_(n=1)	12	22	13	1		46947	103885	6	0	1		x
Mongolia_LBA_DSKC_Khovd_(n=2)	12	22	13	1	2	46964	103756	6	0	1		x
Mongolia_LBA_DSKC_Khovd_(Altai_MLBA_Profile)_(n=1)	12	22	13	1		46885	103653	6	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA_Profile)_(n=1)	12	22	13	1		46756	103636	6	0	1		x
Mongolia_LBA_DSKC_Khovsgol_(Altai_MLBA-Turan_Profile)_(n=1)	12	22	13	1		46653	103715	6	0	1		x_cop_mongolia_lba_dskc_khovsgol_altai_mlba_turan_
Mongolia_LBA_DSKC_Ovorkhangai_(n=7)	12	22	13	1	7	46636	103844	6	0	1		x
Mongolia_LBA_DSKC_Uvs_(n=2)	12	22	13	1	2	46715	103947	6	0	1		x
Mongolia_LBA_Figure-Shaped_Burial_Maikhan_Tolgoi_(n=2)	12	22	13	1	2	46844	103964	6	0	1		x
Mongolia_LBA_Khovd_(Altai_MLBA-Turan_Profile)_(n=2)	12	22	13	1	2	47012	103837	6	0	1		x
Mongolia_LBA_Mongun-Taiga_(Altai_MLBA_Profile)_(n=3)	12	22	13	1	3	46976	103676	6	0	1		x
Mongolia_LBA_Mongun-Taiga_(East_Asian_Profile)_(n=1)	12	22	13	1		46837	103588	6	0	1		x
Mongolia_LBA_Zavkhan_(n=1)	12	22	13	1		46676	103624	6	0	1		x
Mongolia_LN_Erdenemandal_(n=1)	12	22	13	1		46588	103763	6	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Bulgan_MBA)_(n=1)	12	22	13	1		46624	103924	6	0	1		x
Mongolia_MBA_Monkhkhairkhan_(Khovd_MBA)_(Altai_MLBA_Profile)_(n=1)	12	22	13	1		46763	104012	6	0	1		x_cop_mongolia_mba_monkhkhairkhan_khovd_mba_altai_
Mongolia_MBA_Monkhkhairkhan_(Zavkhan_MBA)_(n=1)	12	22	13	1		46924	103976	6	0	1		x
Mongolia_MLBA_Monkhkhairkhan_(Khovd_MLBA)_(Altai_MLBA-Turan_Profile)_(n=1)	12	22	13	1		47016	103761	6	0	1		x
Novosibirsk_BA_Vengerovo_(n=1)	1	1	14	1		55000	82900	0	0	1		x
Novosibirsk_Eneolithic_Kiprino_Ordynskoye_(n=1)	1	1	14	1		55027	82975	0	0	1		x
Novosibirsk_Eneolithic_Vengerovo_(n=1)	1	1	14	1		55073	82934	0	0	1		x
Novosibirsk_LN_Korchugan_(n=1)	1	1	14	1		55075	82873	0	0	1		x
Omsk_BA_Chernozerye_Borovyanka_(n=1)	1	1	15	1		55000	73400	0	0	1		x
Omsk_BA_Seima-Turbino_Chernozerye_(Intermediate_West_Siberia_BA_Profile)_(n=1)	1	1	15	1		55027	73475	0	0	1		x
Omsk_BA_Seima-Turbino_Rostovka_(Intermediate_West_Siberia_BA_Profile)_(n=2)	1	1	15	1	2	55073	73434	0	0	1		x_cop_omsk_ba_seima_turbino_rostovka_intermediate_
Omsk_Early_Medieval_Nizhneobskaya-Karym_Ust-Tara_(n=1)	0	0	15	0		55075	73373	0	3	0		x_med_omsk_early_medieval_nizhneobskaya_karym_ust_
Omsk_Eneolithic_Comb-Pit_Ware_Borovyanka_(n=11)	1	1	15	1	11	55034	73327	0	0	1		x
Omsk_Eneolithic_Comb-Pit_Ware_Okunevo_(n=9)	1	1	15	1	9	54973	73325	5	0	1		x
Omsk_High_Medieval_Ust-Ishim_Ivanov-Mys_(n=2)	0	0	15	0	2	54927	73366	0	3	0		x
Omsk_IA_Sargat_Bogdanovka_(n=1)	2	2	15	2		54925	73427	0	1	3		x
Omsk_IA_Sargat_Bogdanovo_(n=2)	2	2	15	2	2	54966	73473	0	1	3		x
Omsk_IA_Sargat_Borovyanka_(n=3)	2	2	15	2	3	55081	73496	0	1	3		x
Omsk_LN_Omskaya_Stoyanka_(n=2)	1	1	15	1	2	55125	73411	0	0	1		x
Primorye_Early_Medieval_Heishui_Mohe_(n=2)	0	0	16	0	2	44200	134500	0	3			x
Primorye_IA_Pospelovo_(n=1)	2	2	16	2		44227	134575	0	1			x
Sakha_LN_Ymyyakhtakh_Kyordyughen_(n=2)	1	14	17	1	2	62500	129500	0	0	1		x
Tibet_IA_Agangrong_(n=2)	14	25	18	2	2	30200	90500	2	1	3		x
Tibet_IA_Butaxiongqu_(n=1)	14	25	18	2		30227	90575	2	1	3		x
Tibet_IA_Gebusailu_(n=7)	14	25	18	2	7	30273	90534	2	1	3		x
Tibet_IA_Jiesang_(n=2)	14	25	18	2	2	30275	90473	2	1	3		x
Tibet_IA_Laga_(n=1)	14	25	18	2		30234	90427	2	1	3		x
Tibet_IA_Nudagang_(n=3)	14	25	18	2	3	30173	90425	2	1	3		x
Tibet_IA_Ounie_(n=3)	14	25	18	2	3	30127	90466	2	1	3		x
Tibet_IA_Piyangjiweng_(n=5)	14	25	18	2	5	30125	90527	2	1	3		x
Tibet_IA_Pre-Tubo/Tubo_Gangre_(n=1)	14	25	18	2		30166	90573	2	1	3		x
Tibet_IA_Pulanduowa_(n=12)	14	25	18	2	12	30281	90596	2	1	3		x
Tibet_IA_Qulongsazha_(n=13)	14	25	18	2	13	30325	90511	2	1	3		x
Tibet_IA_Yusa_(n=1)	14	25	18	2		30296	90419	2	1	3		x
Tibet_IA_Zhangcun_(n=1)	14	25	18	2		30211	90375	2	1	3		x
Tibet_LN_Xiaoenda_(n=2)	1	1	18	1	2	30119	90404	2	0			x
Tibet_Medieval_Chaxiutang_(n=1)	8	13	18	0		30075	90489	2	3	0		x
Tibet_Medieval_Dama_(n=1)	8	13	18	0		30104	90581	2	3	0		x
Tibet_Medieval_Gachong_(n=1)	8	13	18	0		30189	90625	2	3	0		x
Tibet_Medieval_Kangyu_(n=1)	8	13	18	0		30347	90585	2	3	0		x
Tibet_Medieval_Latuotanggu_(n=5)	8	13	18	0	5	30364	90456	2	3	0		x
Tibet_Medieval_Rangjun_(n=1)	8	13	18	0		30285	90353	2	3	0		x
Tibet_Medieval_Shigou_(n=1)	8	13	18	0		30156	90336	2	3	0		x
Tibet_Medieval_Tubo_Lajue_(n=1)	8	13	18	0		30053	90415	2	3	0		x
Tibet_Medieval_Yushu_(n=1)	8	13	18	0		30036	90544	2	3	0		x
Turkmenistan_IA_Takhirbai_(n=1)	13	19	19	2		38827	59466	7	1	3		x
Tuva_EIA_Uyuk_Arzhan_(n=1)	2	2	20	2		51700	94400	0	1	3		x
Tuva_EIA_Uyuk_Aymyrlyg_(n=5)	2	2	20	2	5	51727	94475	0	1	3		x
Tuva_IA_Xiongnu_Early_Aymyrlyg_(Scytho-Siberian_Intermediate_Profile)_(n=2)	2	2	20	2	2	51773	94434	0	1	3		x
Tyumen_Early_Medieval_Potschevash_Vikulovo_(n=1)	0	0	21	0		57200	65500	0	3	0		x
Tyumen_IA_Sargat-Bakalda_Ipkul'_(n=1)	2	2	21	2		57227	65575	0	1	3		x
Tyumen_IA_Sargat-Bakalda_Starolybaevo_(n=1)	2	2	21	2		57273	65534	0	1	3		x
Tyumen_Late_Medieval_Tobol_Tatar_Putilovo_(n=1)	0	0	21	0		57275	65473	0	3	0		x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Mongolic_Profile)_(n=1)	0	0	22	0		42500	86500	0	3			x
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(North_China_Profile)_(n=4)	0	0	22	0	4	42527	86575	0	3			x_med_xinjiang_hp_tang_dynasty_uygur_period_l_2
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Sino-Tibetan_Profile)_(n=2)	8	13	22	0	2	42573	86534	0	3	0		x_med_xinjiang_hp_tang_dynasty_uygur_period_l_3
Xinjiang_HP_Tang_Dynasty-Uygur_Period_Lafuqueke_(Upper_Yellow_River_Profile)_(n=1)	0	0	22	0		42575	86473	0	3			x_med_xinjiang_hp_tang_dynasty_uygur_period_l_4
Xinjiang_IA_Abusanteer_(n=5)	2	2	22	2	5	42534	86427	0	1	3		x
Xinjiang_IA_Axile_(n=2)	2	2	22	2	2	42473	86425	0	1	3		x
Xinjiang_IA_Ayousaigoukou_(n=3)	2	2	22	2	3	42427	86466	0	1	3		x
Xinjiang_IA_Baiyanghe_(n=2)	2	2	22	2	2	42425	86527	0	1	3		x
Xinjiang_IA_Bolati_(n=1)	2	2	22	2		42466	86573	0	1	3		x
Xinjiang_IA_Caishichang_(n=6)	2	2	22	2	6	42581	86596	0	1	3		x
Xinjiang_IA_Chaganguole_(n=1)	2	2	22	2		42625	86511	0	1	3		x
Xinjiang_IA_Dongmaili_(n=3)	2	2	22	2	3	42596	86419	0	1	3		x
Xinjiang_IA_Dongtalede_(n=2)	2	2	22	2	2	42511	86375	0	1	3		x
Xinjiang_IA_Eminhuojierte_(n=1)	2	2	22	2		42419	86404	0	1	3		x
Xinjiang_IA_Gongnaisi_(n=5)	2	2	22	2	5	42375	86489	0	1	3		x
Xinjiang_IA_Guanjingtai_(n=1)	2	2	22	2		42404	86581	0	1	3		x
Xinjiang_IA_Jirentaigoukou_(n=7)	2	2	22	2	7	42489	86625	0	1	3		x
Xinjiang_IA_Junmachanyilian_(n=2)	2	2	22	2	2	42647	86585	0	1	3		x
Xinjiang_IA_Kalatasi_(n=2)	2	2	22	2	2	42664	86456	0	1	3		x
Xinjiang_IA_Kuokesuxi_(n=5)	2	2	22	2	5	42585	86353	0	1	3		x
Xinjiang_IA_Liushui_(n=2)	2	2	22	2	2	42456	86336	0	1	3		x
Xinjiang_IA_Qiafuqihaishuiku_(n=1)	2	2	22	2		42353	86415	0	1	3		x
Xinjiang_IA_Sahaxibei_(n=1)	2	2	22	2		42336	86544	0	1	3		x
Xinjiang_IA_Shirenzigou_(n=8)	2	2	22	2	8	42415	86647	0	1	3		x
Xinjiang_IA_Simutasi_(n=2)	2	2	22	2	2	42544	86664	0	1	3		x
Xinjiang_IA_Songshugou_(n=4)	2	2	22	2	4	42712	86537	0	1	3		x
Xinjiang_IA_Tangbalesayi_(n=5)	2	2	22	2	5	42676	86376	0	1	3		x
Xinjiang_IA_Tielieketesai_(n=2)	2	2	22	2	2	42537	86288	0	1	3		x
Xinjiang_IA_Wulanbuluke_(n=3)	2	2	22	2	3	42376	86324	0	1	3		x
Xinjiang_IA_Wutulan_(n=11)	2	2	22	2	11	42288	86463	0	1	3		x
Xinjiang_IA_Wuzan_(n=3)	2	2	22	2	3	42324	86624	0	1	3		x
Xinjiang_IA_Zeketai_(n=2)	2	2	22	2	2	42463	86712	0	1	3		x
China_BA_Roman_DuiziM91_2	7	10	2	4		26170	100580	8	0	1	
China_BA_Roman_DuiziM94_1_1	7	10	2	4		26170	100580	8	0	1	
China_BA_Roman_DuiziM98_1	7	10	2	4		26170	100580	8	0	1	
107~BLG-M191	7	10	2	5		32690	112130	9	0	1	
107~BLG-M194	7	10	2	5		32690	112130	9	0	1	
107~BLG-M195	7	10	2	6		32690	112130	9	0	1	0
107~BLG-M204	6	11	2	7		32690	112130	9	1	3	
68~BLG-H1664	7	10	2	8		32690	112130	9	0	1	
68~BLG-H388	7	10	2	9		32690	112130	9	0	1	
68~BLG-H616	7	10	2	10		32690	112130	9	0	1	0
68~BLG-H932	7	10	2	9		32690	112130	9	0	1	
68~BLG-M203	7	10	2	10		32690	112130	9	0	1	0
68~BLG-M209	7	10	2	11		32690	112130	9	0	1	
168~BLG-H1284	7	10	2	12		32690	112130	9	0	1	0
168~BLG-H1416	7	10	2	13		32690	112130	9	0	1	
169~BLG-H197	7	10	2	14		32690	112130	9	0	1	0
169~BLG-H292	7	10	2	14		32690	112130	9	0	1	
57~BLG-M167	7	10	2	15		32690	112130	9	0	1	0
57~BLG-M174	7	10	2	16		32690	112130	9	0	1	0
57~BLG-M179-1	7	10	2	17		32690	112130	9	0	1	
57~BLG-M224-3	7	10	2	18		32690	112130	9	0	1	0
57~BLG-M231	7	10	2	19		32690	112130	9	0	1	0
57~BLG-M261	7	10	2	17		32690	112130	9	0	1	0
57~BLG-M76-2	7	10	2	20		32690	112130	9	0	1	0
China_EIA_DadunziM27	6	11	2	21		25710	101910	8	1	3	
40~FA0201	6	6	2	22		39020	100450	2	1	3	
40~FA0206	6	6	2	23		39020	100450	2	1	3	
40~FA0210	6	6	2	22		39020	100450	2	1	3	
40~FA0214	6	6	2	24		39020	100450	2	1	3	
40~FA0215	6	6	2	22		39020	100450	2	1	3	
40~G30701	6	6	2	22		39020	100450	2	1	3	
40~G30703	6	6	2	22		39020	100450	2	1	3	
40~G30704	6	6	2	22		39020	100450	2	1	3	
40~G30705	6	6	2	22		39020	100450	2	1	3	
170~FA0205	6	6	2	25		39020	100450	2	1	3	
170~FA0209	6	6	2	25		39020	100450	2	1	3	
20~HuoshaogouM103	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM109	7	7	2	27		40120	97520	10	0	1	
20~HuoshaogouM117	7	7	2	28		40120	97520	10	0	1	
China_Gansu_Huoshaogou_Siba_HuoshaogouM117_2	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM125	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM154	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM173	7	7	2	29		40120	97520	10	0	1	
20~HuoshaogouM178	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM197	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM207	7	7	2	30		40120	97520	10	0	1	
20~HuoshaogouM214	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM216	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM231	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM242	7	7	2	26		40120	97520	10	0	1	
20~HuoshaogouM253	7	7	2	26		40120	97520	10	0	1	
China_Gansu_Huoshaogou_Siba_HuoshaogouM62_10	7	7	2	26		40120	97520	10	0	1	
171~1	7	7	2	26		34910	103650	10	0	1	
171~2	7	7	2	29		34910	103650	10	0	1	
China_Gansu_Mogou_Bronze_Age_MogouM403_R8_2	7	7	2	26		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1073_3	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1108_1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1133_1	7	7	2	28		34910	103650	10	0	1	
69~MogouM116	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1171_2	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM120_2	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM121_1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM126_2_1	7	7	2	28		34910	103650	10	0	1	
69~MogouM1311	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM132_6	7	7	2	26		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM135_1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1377_3	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM1615_1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM187_6	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM204_7	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM210_3	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM214_3	7	7	2	28		34910	103650	10	0	1	
69~MogouM27	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM288_2	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM296_1	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM304_3	7	7	2	32		34910	103650	10	0	1	
69~MogouM310	7	7	2	26		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM320_2	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM328_R1	7	7	2	29		34910	103650	10	0	1	
69~MogouM35	7	7	2	26		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM506_1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM562_1	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM959_R2	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia_MogouM995_2	7	7	2	28		34910	103650	10	0	1	
69~SiteMean	7	7	2	28	42	34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM379_R2_2	7	7	2	32		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM419	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM443_R3	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM448_1	7	7	2	32		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM471_R2	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM484_R1	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM604_5	7	7	2	31		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM612_6	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM944_2	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Qijia-Siwa_Transition_MogouM954_4	7	7	2	28		34910	103650	10	0	1	
China_Gansu_Mogou_Siwa_MogouM573_1	7	7	2	33		34910	103650	10	0	1	
China_Gansu_Wuba_Banshan_WubaM44	7	7	2	34		35600	103200	10	0	1	
China_Gansu_Wuba_Banshan-Qijia_or_Xichengyi_Wuba3_6	7	7	2	35		35600	103200	10	0	1	
86~WubaM21	7	7	2	35		35600	103200	10	0	1	
86~WubaM31	7	7	2	14		35600	103200	10	0	1	
86~WubaM35	7	7	2	35		35600	103200	10	0	1	
86~WubaM43	7	7	2	35		35600	103200	10	0	1	
86~WubaM8	7	7	2	36		35600	103200	10	0	1	
China_Gansu_Wuba_Banshan-Qijia_or_Xichengyi_WubaTG3_1	7	7	2	35		35600	103200	10	0	1	
China_Gansu_Wuba_Late_Machang_WubaM25	7	7	2	37		35600	103200	10	0	1	
China_Gansu_Wuba_Machang_WubaM6	7	7	2	14		35600	103200	10	0	1	
China_Gansu_Wuba_Qijia_WubaM36	7	7	2	38		35600	103200	10	0	1	
China_Gansu_Wuba_WubaM40	7	7	2	35		35600	103200	10	0	1	
China_Gansu_Wuba_Xichengyi_WubaM26_1	7	7	2	9		35600	103200	10	0	1	
87~ZhanqiM26	7	7	2	5		35100	103600	10	0	1	
87~ZhanqiM49	7	7	2	6		35100	103600	10	0	1	
87~ZhanqiM52	7	7	2	39		35100	103600	10	0	1	
87~ZhanqiM60	7	7	2	39		35100	103600	10	0	1	
87~ZhanqiM65	7	7	2	39		35100	103600	10	0	1	
172~BalongKD07	4	8	2	40		24150	107510	11	2	2	1
172~BalongKD10	4	8	2	41		24150	107510	11	2	2	1
China_Guangxi_BandaCave_NorthernAndSouthernDynasties_BandaKD11	4	8	2	42		24050	107500	11	2	2	2
127~CenxunKP05	4	8	2	42		23400	107400	11	2	2	
127~CenxunKP07	4	8	2	43		23400	107400	11	2	2	1
127~CenxunKP13	4	8	2	42		23400	107400	11	2	2	
China_Guangxi_HuaqiaoCaves_MingDynasty_HuaqiaoNL26	5	9	2	44		25110	107660	11	3	0	
128~HuatuyanNL06	5	9	2	45		25110	107660	11	3	0	2
128~HuatuyanNL18	5	9	2	45		25110	107660	11	3	0	0
128~HuatuyanNL21	5	9	2	45		25110	107660	11	3	0	2
China_Guangxi_LadaCave_NorthernAndSouthernDynasties_LadaKH01	4	8	2	42		24000	107600	11	2	2	
China_Guangxi_LayiCave_NorthernAndSouthernDynasties_LayiKD01	4	8	2	46		24080	107620	11	2	2	
China_Guangxi_QinchangCave_NorthernAndSouthernDynasties_QinchangKD14	4	8	2	41		24100	107510	11	2	2	1
China_Guangxi_ShenxianCave_ShenxianKP09	4	8	2	47		23310	107590	11	2	2	
China_Guangxi_YiyangCave_NorthernAndSouthernDynasties_YiyangKP17	4	8	2	42		23330	107500	11	2	2	
70~M21	5	9	2	44		26250	105930	12	3	0	
70~M44	5	9	2	44		26250	105930	12	3	0	
70~M51	5	9	2	44		26250	105930	12	3	0	
70~M63	5	9	2	44		26250	105930	12	3	0	
70~M92	5	9	2	44		26250	105930	12	3	0	
70~M93	5	9	2	44		26250	105930	12	3	0	
China_Guizhou_Anshun_Songshan_SongDynasty_XJZ_M52	5	9	2	48		26250	105930	12	3	0	
88~M167	5	9	2	44		26630	106640	13	3	0	3
88~M174	5	9	2	44		26630	106640	13	3	0	
88~M35	5	9	2	44		26630	106640	13	3	0	
88~M40	5	9	2	44		26630	106640	13	3	0	3
88~M49	5	9	2	44		26630	106640	13	3	0	
108~GZ1	5	9	2	49		26410	106670	12	3	0	
108~GZ2	5	9	2	45		26410	106670	12	3	0	
108~GZ3	5	9	2	45		26410	106670	12	3	0	
108~GZ5	5	9	2	45		26410	106670	12	3	0	
32~XRQ1	5	9	2	50		26130	106660	12	3	0	
32~XRQ10	5	9	2	50		26130	106660	12	3	0	
32~XRQ12	5	9	2	50		26130	106660	12	3	0	
32~XRQ13	5	9	2	50		26130	106660	12	3	0	
32~XRQ2	5	9	2	50		26130	106660	12	3	0	
32~XRQ3	5	9	2	50		26130	106660	12	3	0	
32~XRQ4	5	9	2	50		26130	106660	12	3	0	
32~XRQ5	5	9	2	50		26130	106660	12	3	0	
32~XRQ6	5	9	2	50		26130	106660	12	3	0	
32~XRQ8	5	9	2	50		26130	106660	12	3	0	
32~XRQ9	5	9	2	50		26130	106660	12	3	0	
173~M537	5	9	2	51		26250	105930	12	3	0	
173~M546	5	9	2	52		26250	105930	12	3	0	
China_Guizhou_Songshan_Fenbading_Yuan_FBD_M508	5	9	2	50		26250	105930	12	3	0	
16~DXL-M1	6	11	2	22		39050	115980	2	1	3	
16~DXL-M14nan	6	11	2	22		39050	115980	2	1	3	
16~DXL-M21	6	11	2	22		39050	115980	2	1	3	
16~DXL-M22	6	11	2	22		39050	115980	2	1	3	
16~DXL-M23	6	11	2	22		39050	115980	2	1	3	
16~DXL-M26	6	11	2	22		39050	115980	2	1	3	
16~DXL-M26dong	6	11	2	22		39050	115980	2	1	3	
16~DXL-M40	6	11	2	22		39050	115980	2	1	3	
16~DXL-M44zhong	6	11	2	22		39050	115980	2	1	3	
16~DXL-M60	6	11	2	22		39050	115980	2	1	3	
16~DXLM10bei	6	11	2	22		39050	115980	2	1	3	
16~DXLM14bei	6	11	2	22		39050	115980	2	1	3	
16~DXLM20xi	6	11	2	22		39050	115980	2	1	3	
16~DXLM29	6	11	2	22		39050	115980	2	1	3	
16~DXLM34	6	11	2	22		39050	115980	2	1	3	
16~DXLM46	6	11	2	22		39050	115980	2	1	3	
28~JZ24089572-C14-39	7	12	2	53		40820	114880	2	0	1	
28~JZ24089576-C18-44	7	12	2	53		40820	114880	2	0	1	
28~JZ24089580-C22-15	7	12	2	53		40820	114880	2	0	1	
28~JZ24089585-C28-14	7	12	2	53		40820	114880	2	0	1	
28~ZJG1	7	12	2	53		40820	114880	2	0	1	
28~ZJG2	7	12	2	54		40820	114880	2	0	1	
28~ZJG3	7	12	2	53		40820	114880	2	0	1	
28~ZJG4	7	12	2	53		40820	114880	2	0	1	
28~ZJG5	7	12	2	53		40820	114880	2	0	1	
28~ZJG6	7	12	2	53		40820	114880	2	0	1	
28~ZJG7	7	12	2	55		40820	114880	2	0	1	
28~ZJG9	7	12	2	53		40820	114880	2	0	1	
China_Henan_Haojiatai_IA_HJTM115	6	11	2	56		33590	114020	14	1	3	
174~HJTM107	7	10	2	8		33590	114020	14	0	1	3
174~HJTM109	7	10	2	38		33590	114020	14	0	1	0
109~JXNTM2	7	10	2	57		33870	113920	14	0	1	0
109~JXNTM23	7	10	2	32		33870	113920	14	0	1	
109~LGM41	6	11	2	58		33870	113920	14	1	3	0
109~LGM79	6	11	2	59		33870	113920	14	1	3	
129~PLTM310	7	10	2	14		33710	114920	14	0	1	
129~PLTM311	7	10	2	35		33710	114920	14	0	1	4
129~PLTM313	7	10	2	8		33710	114920	14	0	1	
China_Henan_Wadian_LN_H6	7	10	2	60		34170	113470	15	0	1	0
175~WD-WT1H16	7	10	2	61		34180	113370	14	0	1	0
175~WD-WT5M2	7	10	2	38		34180	113370	14	0	1	
130~WGM70	7	10	2	62		34820	113400	14	0	1	
130~WGM76S	7	10	2	62		34820	113400	14	0	1	
130~WGM94	7	10	2	62		34820	113400	14	0	1	1
China_Henan_Xisima_LShang_05XGS-M20_merged	7	10	2	63		34870	113350	16	0	1	
China_Henan_Xisima_LShang_05XGS-M52_merged	7	10	2	64		34870	113350	16	0	1	0
131~XSM-M114-1	7	10	2	64		34870	113350	16	0	1	
131~XSM-M128-1	6	11	2	59		34870	113350	16	1	3	5
131~XSM-M17-2	7	10	2	64		34870	113350	16	0	1	3
China_Henan_Xisima_LShang_XSM-M87_merged	7	10	2	63		34870	113350	16	0	1	0
China_IA_Hellenistic_DadunziM24_1	6	11	2	59		25710	101910	8	1	3	
China_IA_Hellenistic_DadunziM26	6	11	2	24		25710	101910	8	1	3	0
China_IA_Hellenistic_GaozhaiM1_2_5	6	11	2	65		27270	100250	8	1	3	
110~11	6	11	2	65		27270	100250	8	1	3	0
110~2	6	11	2	56		27270	100250	8	1	3	
110~7	6	11	2	65		27270	100250	8	1	3	3
110~8	6	11	2	65		27270	100250	8	1	3	5
47~JiangxifenM65	6	11	2	66		25700	102200	8	1	3	
47~JichaM1	6	11	2	7		27340	99100	8	1	3	
47~JichaM11	6	11	2	7		27340	99100	8	1	3	0
47~JichaM31	6	11	2	7		27340	99100	8	1	3	
47~JichaM37	6	11	2	7		27340	99100	8	1	3	0
47~JichaM5	6	11	2	7		27340	99100	8	1	3	
47~JichaM6	6	11	2	7		27340	99100	8	1	3	
47~JichaM8	6	11	2	7		27340	99100	8	1	3	
176~EDM139	7	12	2	27		42100	118950	14	0	1	
176~EDM176	7	12	2	27		42100	118950	14	0	1	4
177~91KLH11	6	6	2	67		42500	125410	14	1	3	
177~91KLH18	7	12	2	68		42500	125410	14	0	1	4
178~MZGM10-1	7	12	2	62		46860	119660	14	0	1	3
178~MZGM16	7	12	2	62		46860	119660	14	0	1	3
4~M10a	4	4	2	69		39860	111230	17	2	2	
4~M11a	4	4	2	69		39860	111230	17	2	2	
4~M12a	4	4	2	69		39860	111230	17	2	2	
4~M12b	4	4	2	69		39860	111230	17	2	2	
4~M12c	4	4	2	69		39860	111230	17	2	2	
4~M13a	4	4	2	69		39860	111230	17	2		
4~M14c	4	4	2	69		39860	111230	17	2		
4~M14d	4	4	2	69		39860	111230	17	2	2	
4~M15	4	4	2	69		39860	111230	17	2	2	
4~M16a	4	4	2	69		39860	111230	17	2	2	
4~M16b	4	4	2	69		39860	111230	17	2	2	
4~M16d	4	4	2	69		39860	111230	17	2	2	
4~M17	4	4	2	69		39860	111230	17	2	2	
4~M19a	4	4	2	69		39860	111230	17	2	2	
4~M19b	4	4	2	69		39860	111230	17	2	2	
4~M20a	4	4	2	69		39860	111230	17	2	2	
4~M20b	4	4	2	69		39860	111230	17	2	2	
4~M4a	4	4	2	69		39860	111230	17	2	2	
4~M5b	4	4	2	69		39860	111230	17	2	2	
4~M6a	4	4	2	70		39860	111230	17	2	2	
4~M6b	4	4	2	69		39860	111230	17	2		
4~M7a	4	4	2	69		39860	111230	17	2		
4~M7b	4	4	2	70		39860	111230	17	2	2	
4~M9a	4	4	2	70		39860	111230	17	2	2	
21~LJZ4592	6	11	2	7		36400	116590	18	1	3	
21~LJZ4593	6	11	2	7		36400	116590	18	1	3	
21~LJZ4594	6	11	2	7		36400	116590	18	1	3	
21~LJZ4595	6	11	2	7		36400	116590	18	1	3	
21~LJZ4596	6	11	2	22		36400	116590	18	1	3	
21~LJZ4597	6	11	2	7		36400	116590	18	1	3	
21~LJZ4598	6	11	2	7		36400	116590	18	1	3	
21~LJZ4599	6	11	2	7		36400	116590	18	1	3	
21~LJZ4601	6	11	2	7		36400	116590	18	1	3	
21~LJZ4602	6	11	2	7		36400	116590	18	1	3	
21~LJZ4605	6	11	2	7		36400	116590	18	1	3	
21~LJZ4606	6	11	2	7		36400	116590	18	1	3	
21~LJZ4607	7	10	2	39		36400	116590	18	0	1	
21~LJZ4608	6	11	2	7		36400	116590	18	1	3	
China_Jining_XiChen_EBA_XC1715	7	10	2	71		35550	116980	18	0	1	
China_Jining_XiChen_Shang_XC1711	7	10	2	72		35550	116980	18	0	1	
132~YJC4339	7	10	2	60		35640	117190	18	0	1	
132~YJC4341	7	10	2	60		35640	117190	18	0	1	
132~YJC4659	7	10	2	60		35640	117190	18	0	1	
China_LBA_BaiyangcunM1_E	7	10	2	28		25840	100590	8	0	1	
China_LBA_BaiyangcunW1	7	10	2	28		25840	100590	8	0	1	0
China_LBA_EIA_LadianM101	7	10	2	73		25940	101880	8	0	1	
China_Liaoning_Banlamountain_MN_BLSM27S	7	12	2	62		41410	120270	14	0	1	
7~95JJLM03	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM04	7	12	2	61		40160	114490	19	0	1	
7~95JJLM06	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM09	7	12	2	61		40160	114490	19	0	1	
7~95JJLM10	7	12	2	61		40160	114490	19	0	1	
7~95JJLM11	7	12	2	61		40160	114490	19	0	1	
7~95JJLM15	7	12	2	61		40160	114490	19	0	1	
7~95JJLM20-3	7	12	2	61		40160	114490	19	0	1	3
7~95JJLM25	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM26	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM27	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM29-1	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM35	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM37	7	12	2	61		40160	114490	19	0	1	3
7~95JJLM38	7	12	2	61		40160	114490	19	0	1	7
7~95JJLM51	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM59	7	12	2	61		40160	114490	19	0	1	4
7~95JJLM62	7	12	2	61		40160	114490	19	0	1	
7~95JJLM67	7	12	2	61		40160	114490	19	0	1	6
7~95JJLM74	7	12	2	61		40160	114490	19	0	1	
China_MBA_DadunziT20_3_B	7	10	2	74		25710	101910	8	0	1	
China_MBA_MopanshanM3	7	10	2	27		25700	102000	8	0	1	
China_MLBA_BaiyangcunM1_W	7	10	2	73		25840	100590	8	0	1	
58~BaiyangcunM10	7	10	2	73		25840	100590	8	0	1	0
58~BaiyangcunM14	7	10	2	73		25840	100590	8	0	1	
58~BaiyangcunM4	7	10	2	26		25840	100590	8	0	1	5
58~BaiyangcunM6	7	10	2	73		25840	100590	8	0	1	
58~BaiyangcunM8	7	10	2	73		25840	100590	8	0	1	0
58~BaiyangcunM9	7	10	2	73		25840	100590	8	0	1	0
58~BaiyangcunW5	7	10	2	73		25840	100590	8	0	1	
71~XFLDM114	5	5	2	48		34260	108950	20	3	0	
71~XFLDM19	5	5	2	48		34260	108950	20	3	0	3
71~XFLDM635	5	5	2	48		34260	108950	20	3	0	
71~XFLDM682	5	5	2	48		34260	108950	20	3	0	
71~XFLDM764	5	5	2	48		34260	108950	20	3	0	0
71~XFLDM850	5	5	2	48		34260	108950	20	3	0	8
111~F004	13	19	2	56		43610	93170	21	1	3	
111~M010	13	19	2	65		43610	93170	21	1	3	
111~M819	13	19	2	59		43610	93170	21	1	3	
111~M827	13	19	2	65		43610	93170	21	1	3	
China_NorthwestXinjiang_Shirenzigou_IA-1_M15-2	13	19	2	59		43610	93170	21	1	3	7
9~BQ4580	7	10	2	75		36360	120440	18	0	1	
9~BQ4584	7	10	2	75		36360	120440	18	0	1	
9~BQ4585	7	10	2	75		36360	120440	18	0	1	
9~BQ4587	7	10	2	75		36360	120440	18	0	1	
9~BQ4588	7	10	2	75		36360	120440	18	0	1	
9~BQ4589	7	10	2	75		36360	120440	18	0	1	
9~BQ4609	7	10	2	18		36360	120440	18	0	1	
9~BQ4610	7	10	2	76		36360	120440	18	0	1	
9~BQ4613	7	10	2	75		36360	120440	18	0	1	
9~BQ4614	7	10	2	75		36360	120440	18	0	1	
9~BQ4615	7	10	2	75		36360	120440	18	0	1	
9~BQ4618	7	10	2	75		36360	120440	18	0	1	
9~BQ4619	7	10	2	77		36360	120440	18	0	1	
9~BQ4620	7	10	2	78		36360	120440	18	0	1	
9~BQ4623	7	10	2	75		36360	120440	18	0	1	
9~BQ4624	7	10	2	75		36360	120440	18	0	1	
9~BQ4626	7	10	2	75		36360	120440	18	0	1	
9~BQ4627	7	10	2	75		36360	120440	18	0	1	
9~BQ4648	7	10	2	75		36360	120440	18	0	1	
133~DCZ-M17IV	6	6	2	79		36530	101960	14	1	3	
133~DCZ-M21II	6	6	2	80		36530	101960	14	1	3	
133~DCZ-M22IV	6	6	2	79		36530	101960	14	1	3	0
59~BB2005	4	4	2	70		36220	98170	22	2	2	0
59~BB2006	4	4	2	81		36220	98170	22	2	2	
59~BB2007	4	4	2	69		36220	98170	22	2	2	
59~BB2008	4	4	2	69		36220	98170	22	2	2	
59~BB2009	4	4	2	70		36220	98170	22	2	2	0
59~BB2010	4	4	2	70		36220	98170	22	2	2	
59~BB2011	4	4	2	47		36220	98170	22	2	2	
China_Qinghai_Jinchankousite_LN_JCKM1-1	7	7	2	60		36920	102530	14	0	1	0
179~LJM2	7	7	2	38		36510	101800	14	0	1	
179~LJM3	7	7	2	13		36510	101800	14	0	1	0
112~CSP133	7	7	2	68		33500	95400	23	0	1	5
112~CSP135	7	7	2	68		33500	95400	23	0	1	
112~CSP136	7	7	2	6		33500	95400	23	0	1	
112~CSP137	7	7	2	4		33500	95400	23	0	1	5
China_Qinghai_Yushu_C514	5	5	2	49		34300	95500	23	3		
18~C050	7	7	2	82		35300	100400	23	0	1	0
18~C051	7	7	2	36		35300	100400	23	0	1	
18~C056	7	7	2	82		35300	100400	23	0	1	
18~C4774	7	7	2	83		35300	100400	23	0	1	0
18~C4775	7	7	2	10		35300	100400	23	0	1	
18~C4776	7	7	2	34		35300	100400	23	0	1	4
18~C4778	7	7	2	83		35300	100400	23	0	1	
18~C4780	7	7	2	83		35300	100400	23	0	1	
18~C4781	7	7	2	34		35300	100400	23	0	1	0
18~C4782	7	7	2	83		35300	100400	23	0	1	
China_Qinghai_Zongri_C4783_C202	7	7	2	84		35300	100400	23	0	1	
18~CSP046	7	7	2	85		35300	100400	23	0	1	
18~CSP047	7	7	2	60		35300	100400	23	0	1	
18~CSP048	7	7	2	12		35300	100400	23	0	1	
18~CSP054	7	7	2	37		35300	100400	23	0	1	4
18~CSP057	7	7	2	60		35300	100400	23	0	1	
41~DadunziM23	6	11	2	25		25710	101910	8	1	3	1
41~DuiziM91	6	11	2	80		26170	100580	8	1	3	
China_Roman_DuiziM98_2	6	11	2	80		26170	100580	8	1	3	
41~HongtupoM1	6	11	2	23		25600	100360	8	1	3	
41~HongtupoM2	6	11	2	23		25600	100360	8	1	3	0
41~JiangxifenM382	6	11	2	79		25700	102200	8	1	3	
41~JiangxifenM405	6	11	2	79		25700	102200	8	1	3	
41~JiangxifenM437	6	11	2	79		25700	102200	8	1	3	
41~JiangxifenM489	6	11	2	23		25700	102200	8	1	3	0
41~JiangxifenM492	6	11	2	79		25700	102200	8	1	3	
China_Roman_LateAntiquity_JinlianshanM15_4_7	4	8	2	86		24700	103000	8	2	2	
China_Roman_LateAntiquity_JinlianshanM29_4_5	4	8	2	86		24700	103000	8	2	2	1
China_Roman_LateAntiquity_JinlianshanM32_2_1	4	8	2	86		24700	103000	8	2	2	4
China_Roman_LateAntiquity_JinlianshanM63	4	8	2	86		24700	103000	8	2	2	1
China_Roman_LateAntiquity_JinlianshanM67_2	4	8	2	86		24700	103000	8	2	2	
China_Roman_LateAntiquity_JinlianshanM73_1_d	4	8	2	86		24700	103000	8	2	2	
72~1	7	10	2	10		39030	111070	24	0	1	
72~2	7	10	2	10		39030	111070	24	0	1	
72~3	7	10	2	10		39030	111070	24	0	1	
72~4	7	10	2	10		39030	111070	24	0	1	
72~6	7	10	2	10		39030	111070	24	0	1	
72~8	7	10	2	10		39030	111070	24	0	1	
China_Shaanxi_Fugu_Shimao_4000BP_Zhaishan10_1st	7	10	2	10		39030	111070	24	0	1	
China_Shaanxi_Fugu_Shimao_4000BP_Zhaishan9	7	10	2	10		39030	111070	24	0	1	
1~1	7	10	2	38		35880	111490	24	0	1	
1~10	7	10	2	38		35880	111490	24	0	1	
1~11	7	10	2	38		35880	111490	24	0	1	
1~12	7	10	2	38		35880	111490	24	0	1	
1~13	7	10	2	38		35880	111490	24	0	1	
1~14	7	10	2	38		35880	111490	24	0	1	
1~15	7	10	2	38		35880	111490	24	0	1	
1~16	7	10	2	11		35880	111490	24	0	1	
1~17	7	10	2	38		35880	111490	24	0	1	
1~19	7	10	2	10		35880	111490	24	0	1	
1~2	7	10	2	38		35880	111490	24	0	1	
1~20	7	10	2	38		35880	111490	24	0	1	
1~22	7	10	2	38		35880	111490	24	0	1	
1~23	7	10	2	38		35880	111490	24	0	1	
1~24	7	10	2	38		35880	111490	24	0	1	
1~25	7	10	2	38		35880	111490	24	0	1	
1~26	7	10	2	38		35880	111490	24	0	1	
1~27	7	10	2	38		35880	111490	24	0	1	
1~28	7	10	2	38		35880	111490	24	0	1	
1~29	7	10	2	38		35880	111490	24	0	1	
1~3	7	10	2	38		35880	111490	24	0	1	
1~30	7	10	2	38		35880	111490	24	0	1	
1~31	7	10	2	38		35880	111490	24	0	1	
1~32	7	10	2	38		35880	111490	24	0	1	
1~33	7	10	2	38		35880	111490	24	0	1	
1~34	7	10	2	38		35880	111490	24	0	1	
1~35	7	10	2	38		35880	111490	24	0	1	
1~4	7	10	2	38		35880	111490	24	0	1	
1~5	7	10	2	38		35880	111490	24	0	1	
1~6	7	10	2	38		35880	111490	24	0	1	
1~7	7	10	2	38		35880	111490	24	0	1	
1~8	7	10	2	38		35880	111490	24	0	1	
1~9	7	10	2	38		35880	111490	24	0	1	
China_Shaanxi_Jiangxian_Taosi_4000BP_Zhoujiazhuang36	7	10	2	38		35880	111490	24	0	1	
180~1	7	10	2	82		37600	108800	24	0	1	
180~2	7	10	2	82		37600	108800	24	0	1	
73~Miaoliang3	7	10	2	82		37600	108800	24	0	1	
73~ML-1	7	10	2	82		37600	108800	24	0	1	
73~ML-2	7	10	2	82		37600	108800	24	0	1	
36~1	7	10	2	87		37600	108800	24	0	1	
36~10	7	10	2	12		37600	108800	24	0	1	
36~11	7	10	2	87		37600	108800	24	0	1	
36~12	7	10	2	87		37600	108800	24	0	1	
36~3	7	10	2	87		37600	108800	24	0	1	
36~4	7	10	2	87		37600	108800	24	0	1	
36~5	7	10	2	87		37600	108800	24	0	1	
36~6	7	10	2	87		37600	108800	24	0	1	
36~7	7	10	2	87		37600	108800	24	0	1	
36~9	7	10	2	82		37600	108800	24	0	1	
73~Wuzhuangguoliang13	7	10	2	87		37600	108800	24	0	1	
73~WZGL-2	7	10	2	82		37600	108800	24	0	1	
73~WZGL-3	7	10	2	12		37600	108800	24	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_Muzhuzhuliang_4	7	10	2	10		38940	110300	24	0	1	
113~MZZL-2	7	10	2	10		38940	110300	24	0	1	
113~SGDL-9	7	10	2	11		38940	110300	24	0	1	
74~2	7	10	2	11		38940	110300	24	0	1	
74~3	7	10	2	11		38940	110300	24	0	1	
74~4	7	10	2	11		38940	110300	24	0	1	
74~6	7	10	2	9		38940	110300	24	0	1	
74~7	7	10	2	11		38940	110300	24	0	1	
74~8	7	10	2	38		38940	110300	24	0	1	
113~Shengedaliang10	7	10	2	11		38940	110300	24	0	1	
181~10	7	10	2	35		38940	110300	24	0	1	
181~3	7	10	2	35		38940	110300	24	0	1	
48~10	7	10	2	38		38940	110300	24	0	1	
48~12	7	10	2	38		38940	110300	24	0	1	
48~19	7	10	2	38		38940	110300	24	0	1	
48~21	7	10	2	11		38940	110300	24	0	1	
48~22	7	10	2	38		38940	110300	24	0	1	
48~23	7	10	2	38		38940	110300	24	0	1	
48~24	7	10	2	38		38940	110300	24	0	1	
48~3	7	10	2	10		38940	110300	24	0	1	
134~HCT28	7	10	2	38		38940	110300	24	0	1	
29~10	7	10	2	11		38940	110300	24	0	1	
29~12	7	10	2	11		38940	110300	24	0	1	
29~13	7	10	2	11		38940	110300	24	0	1	
29~14	7	10	2	11		38940	110300	24	0	1	
29~15	7	10	2	11		38940	110300	24	0	1	
29~18	7	10	2	27		38940	110300	24	0	1	
29~19	7	10	2	11		38940	110300	24	0	1	
29~20	7	10	2	38		38940	110300	24	0	1	
29~23	7	10	2	11		38940	110300	24	0	1	
29~24	7	10	2	11		38940	110300	24	0	1	
29~5	7	10	2	11		38940	110300	24	0	1	
29~9	7	10	2	11		38940	110300	24	0	1	
134~HJGD31	7	10	2	11		38940	110300	24	0	1	
182~2	7	10	2	38		38940	110300	24	0	1	
182~3	7	10	2	9		38940	110300	24	0	1	
134~MHL	7	10	2	11		38940	110300	24	0	1	
113~SiteMean	7	10	2	11	47	38940	110300	24	0	1	
China_Shaanxi_Shenmu_Shimao_4000BP_SM_HJGD-3	7	10	2	11		38940	110300	24	0	1	
60~2	7	10	2	27		38940	110300	24	0	1	
60~3	7	10	2	8		38940	110300	24	0	1	
60~4	7	10	2	8		38940	110300	24	0	1	
60~5	7	10	2	8		38940	110300	24	0	1	
60~6	7	10	2	11		38940	110300	24	0	1	
60~7	7	10	2	14		38940	110300	24	0	1	
60~8	7	10	2	8		38940	110300	24	0	1	
China_Shandong_Chengziya_LN_M3	6	11	2	21		36680	117600	15	1	3	
135~CZY4652	7	10	2	34		36680	117600	18	0	1	
135~CZY4653	7	10	2	60		36680	117600	18	0	1	
135~CZY4654	7	10	2	60		36680	117600	18	0	1	
183~CZY4656	7	10	2	28		36680	117600	18	0	1	
183~CZY4657	7	10	2	28		36680	117600	18	0	1	
89~M10	7	10	2	60		36790	117820	15	0	1	
89~M110	7	10	2	60		36790	117820	15	0	1	1
China_Shandong_Dinggong_LN_M13_DG	7	10	2	60		36790	117820	15	0	1	
89~M5	7	10	2	60		36790	117820	15	0	1	
89~M61-11	7	10	2	60		36790	117820	15	0	1	
China_Shandong_Dinggong_LN_M63_DG	7	10	2	60		36790	117820	15	0	1	0
89~M67	7	10	2	60		36790	117820	15	0	1	
China_Shandong_Dinggong_LN_M8_DG	7	10	2	60		36790	117820	15	0	1	
75~C40601	7	10	2	87		37060	118410	25	0	1	
75~C40602	7	10	2	87		37060	118410	25	0	1	
75~C40603	7	10	2	87		37060	118410	25	0	1	
75~C40604	7	10	2	87		37060	118410	25	0	1	
75~F90701	7	10	2	87		37060	118410	25	0	1	
75~F90709	7	10	2	87		37060	118410	25	0	1	
184~GS1691	7	10	2	71		35090	117260	18	0	1	
184~GS1693	7	10	2	71		35090	117260	18	0	1	
23~HRR1829649	3	3	2	12		37070	118420	25	0		
23~HRR1829650	3	3	2	61		37070	118420	25	0		
23~HRR1829651	3	3	2	61		37070	118420	25	0		
23~HRR1829653	3	3	2	61		37070	118420	25	0		
23~HRR1829654	3	3	2	61		37070	118420	25	0		
23~HRR1829655	3	3	2	85		37070	118420	25	0		
23~HRR1829657	3	3	2	61		37070	118420	25	0		
23~HRR1829658	3	3	2	61		37070	118420	25	0		
23~HRR1829659	3	3	2	83		37070	118420	25	0		
23~HRR1829660	3	3	2	87		37070	118420	25	0		
23~HRR1829661	3	3	2	61		37070	118420	25	0		
23~HRR1829662	3	3	2	61		37070	118420	25	0		
23~HRR1829663	3	3	2	61		37070	118420	25	0		
2~HRR1829664	7	10	2	61		37050	118410	25	0	1	
2~HRR1829666	7	10	2	61		37050	118410	25	0	1	
2~HRR1829668	7	10	2	61		37050	118410	25	0	1	
2~HRR1829670	7	10	2	61		37050	118410	25	0	1	
2~HRR1829671	7	10	2	61		37050	118410	25	0	1	
2~HRR1829673	7	10	2	61		37050	118410	25	0	1	
2~HRR1829674	7	10	2	87		37050	118410	25	0	1	
2~HRR1829676	7	10	2	61		37050	118410	25	0	1	
2~HRR1829678	7	10	2	13		37050	118410	25	0	1	
2~HRR1829679	7	10	2	61		37050	118410	25	0	1	
2~HRR1829680	7	10	2	61		37050	118410	25	0	1	
2~HRR1829682	7	10	2	61		37050	118410	25	0	1	
2~HRR1829683	7	10	2	61		37050	118410	25	0	1	
2~HRR1829687	7	10	2	61		37050	118410	25	0	1	
2~HRR1829688	7	10	2	12		37050	118410	25	0	1	
2~HRR1829689	7	10	2	12		37050	118410	25	0	1	
2~HRR1829692	7	10	2	61		37050	118410	25	0	1	
2~HRR1829694	7	10	2	87		37050	118410	25	0	1	
2~HRR1829696	7	10	2	61		37050	118410	25	0	1	
2~HRR1829697	7	10	2	61		37050	118410	25	0	1	
2~HRR1829698	7	10	2	87		37050	118410	25	0	1	
2~HRR1829702	7	10	2	13		37050	118410	25	0	1	
2~HRR1829703	7	10	2	87		37050	118410	25	0	1	
2~HRR1829707	7	10	2	61		37050	118410	25	0	1	
2~HRR1829708	7	10	2	12		37050	118410	25	0	1	
2~HRR1829709	7	10	2	12		37050	118410	25	0	1	
2~HRR1829711	7	10	2	12		37050	118410	25	0	1	
2~HRR1829714	7	10	2	61		37050	118410	25	0	1	
13~M294	6	11	2	80		36820	118300	26	1	3	
13~M299	6	11	2	80		36820	118300	26	1	3	
13~M441	6	11	2	80		36820	118300	26	1	3	
13~M503	6	11	2	80		36820	118300	26	1	3	
13~M531E	6	11	2	80		36820	118300	26	1	3	
13~M659	6	11	2	80		36820	118300	26	1	3	
13~M66	6	11	2	80		36820	118300	26	1	3	
13~M667	6	11	2	80		36820	118300	26	1	3	
13~M70	6	11	2	80		36820	118300	26	1	3	
13~SD5-M668	6	11	2	80		36820	118300	26	1	3	
13~SD5-M688	6	11	2	80		36820	118300	26	1	3	
13~SD5-M705	6	11	2	80		36820	118300	26	1	3	
13~SD5-M833	6	11	2	80		36820	118300	26	1	3	
13~SD6-M1106	6	11	2	80		36820	118300	26	1	3	
13~SD6-M1123	6	11	2	80		36820	118300	26	1	3	
13~SD6-M1169	6	11	2	80		36820	118300	26	1	3	
13~SD6-M860	6	11	2	80		36820	118300	26	1	3	
76~M28	6	11	2	88		36820	118300	26	1	3	
76~M39	6	11	2	88		36820	118300	26	1	3	
76~M62	6	11	2	88		36820	118300	26	1	3	
76~M7	6	11	2	88		36820	118300	26	1	3	
76~M78	6	11	2	88		36820	118300	26	1	3	
76~M80	6	11	2	88		36820	118300	26	1	3	
136~CDG60	7	10	2	37		30680	104010	27	0	1	
136~CDG71	7	10	2	14		30680	104010	27	0	1	
136~CDG86-1	7	10	2	34		30680	104010	27	0	1	
185~C3444	14	25	2	23		30100	95600	23	1	3	0
185~C3445	14	25	2	22		30100	95600	23	1	3	
China_Tibet_Agangrong_C3447_C5186	14	25	2	25		30100	95600	23	1	3	0
China_Tibet_Butaxiongqu_CSP144	14	25	2	89		32000	90900	23	1	3	0
China_Tibet_Chaxiutang_CSP132	8	13	2	90		31500	92100	23	3	0	0
China_Tibet_Dama_C5189	11	17	2	70		29000	91000	23	2		
China_Tibet_Gachong_C5144	8	13	2	91		29400	90700	23	3	0	1
China_Tibet_Gangre_C5085	11	17	2	92		31500	92000	23	2		0
37~GBSL1	14	25	2	66		31590	80100	28	1	3	5
37~GBSL11	14	25	2	66		31590	80100	28	1	3	
37~GBSL12	14	25	2	66		31590	80100	28	1	3	0
37~GBSL13	14	25	2	66		31590	80100	28	1	3	
37~GBSL2	14	25	2	66		31590	80100	28	1	3	5
37~GBSL3	14	25	2	66		31590	80100	28	1	3	5
37~GBSL5	14	25	2	66		31590	80100	28	1	3	5
37~GBSL6	14	25	2	66		31590	80100	28	1	3	5
37~GBSL8	14	25	2	66		31590	80100	28	1	3	
37~GBSL9	14	25	2	7		31590	80100	28	1	3	
186~C3455	14	25	2	56		29200	91800	23	1	3	0
186~C3456	14	25	2	59		29200	91800	23	1	3	0
China_Tibet_Kangyu_C5190	8	13	2	93		29900	95800	23	3	0	5
China_Tibet_Lajue_C1357	8	13	2	90		29400	90700	23	3	0	5
137~C3425	8	13	2	50		28900	88600	23	3	0	0
137~C3427	8	13	2	48		28900	88600	23	3	0	
137~C5171	8	13	2	94		28900	88600	23	3	0	0
24~C5152	8	13	2	52		29700	89100	23	3	0	
24~C5153	8	13	2	52		29700	89100	23	3	0	5
24~C5154	8	13	2	52		29700	89100	23	3	0	
24~C5155	8	13	2	52		29700	89100	23	3	0	0
24~C5156	8	13	2	52		29700	89100	23	3	0	0
24~C5157	8	13	2	52		29700	89100	23	3	0	0
24~C5158	8	13	2	52		29700	89100	23	3	0	
24~C5159	8	13	2	48		29700	89100	23	3	0	5
24~C5160	8	13	2	52		29700	89100	23	3	0	0
24~C5161	8	13	2	52		29700	89100	23	3	0	
24~C5162	8	13	2	52		29700	89100	23	3	0	
24~C5164	8	13	2	52		29700	89100	23	3	0	
24~C5165	8	13	2	52		29700	89100	23	3	0	
187~C5146	14	25	2	88		29200	89800	23	1	3	0
187~C5149	14	25	2	59		29200	89800	23	1	3	0
188~C3993	11	17	2	47		31400	90000	23	2		
China_Tibet_Ounie_C5172_C3992	11	17	2	46		31400	90000	23	2		
188~C5173	11	17	2	47		31400	90000	23	2		5
138~C4564	14	25	2	59		31600	79600	23	1	3	
138~C4567	14	25	2	59		31600	79600	23	1	3	
138~C4569	14	25	2	59		31600	79600	23	1	3	
61~PLDW1	14	25	2	80		33380	79740	28	1	3	0
61~PLDW10	14	25	2	80		33380	79740	28	1	3	0
61~PLDW11	14	25	2	80		33380	79740	28	1	3	0
61~PLDW12	14	25	2	80		33380	79740	28	1	3	0
61~PLDW2	14	25	2	80		33380	79740	28	1	3	0
61~PLDW3	14	25	2	80		33380	79740	28	1	3	0
61~PLDW9	14	25	2	80		33380	79740	28	1	3	
62~QLSZ1	11	17	2	95		32300	80030	28	2		
62~QLSZ10	11	17	2	95		32300	80030	28	2		
62~QLSZ13	14	25	2	59		32300	80030	28	1	3	
62~QLSZ2	14	25	2	59		32300	80030	28	1	3	0
62~QLSZ4	11	17	2	95		32300	80030	28	2		
62~QLSZ8	14	25	2	59		32300	80030	28	1	3	
62~QLSZ9	14	25	2	59		32300	80030	28	1	3	5
China_Tibet_Rangjun_C5150	11	17	2	70		29300	89800	23	2		
189~CSP141	14	25	2	68		31100	97200	23	1	3	
189~CSP142	14	25	2	68		31100	97200	23	1	3	
25~SDLG1	14	25	2	88		32390	80030	28	1	3	
25~SDLG11	14	25	2	88		32390	80030	28	1	3	
25~SDLG12	14	25	2	88		32390	80030	28	1	3	
25~SDLG13	14	25	2	88		32390	80030	28	1	3	
25~SDLG15	14	25	2	88		32390	80030	28	1	3	
25~SDLG16	14	25	2	88		32390	80030	28	1	3	5
25~SDLG17	14	25	2	88		32390	80030	28	1	3	
25~SDLG18	14	25	2	88		32390	80030	28	1	3	
25~SDLG19	14	25	2	88		32390	80030	28	1	3	
25~SDLG3	14	25	2	88		32390	80030	28	1	3	
25~SDLG5	14	25	2	88		32390	80030	28	1	3	
25~SDLG6	14	25	2	88		32390	80030	28	1	3	5
25~SDLG8	14	25	2	88		32390	80030	28	1	3	
China_Tibet_SdingChung_C5417	14	25	2	79		30000	83000	23	1	3	0
China_Tibet_Shigatse_MabuCo_3500BP_MabucoNM12	7	7	2	26		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoNM23	7	7	2	10		29270	88880	28	0	1	
190~33	7	7	2	10		29270	88880	28	0	1	
190~34	7	7	2	10		29270	88880	28	0	1	
191~N	7	7	2	10		29270	88880	28	0	1	
191~S	7	7	2	10		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM23_1	7	7	2	10		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM24_S	7	7	2	10		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4000BP_MabucoSM26_2	7	7	2	10		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoNM14_S	7	7	2	85		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoSM21_14	7	7	2	85		29270	88880	28	0	1	
China_Tibet_Shigatse_MabuCo_4400BP_MabucoSM8	7	7	2	85		29270	88880	28	0	1	
42~MBC1	7	7	2	37		29270	88880	28	0	1	
42~MBC2	7	7	2	37		29270	88880	28	0	1	
42~MBC3	7	7	2	37		29270	88880	28	0	1	
42~MBC4	7	7	2	37		29270	88880	28	0	1	
42~MBC5	7	7	2	37		29270	88880	28	0	1	
42~MBC6	7	7	2	37		29270	88880	28	0	1	
42~MBC7	7	7	2	37		29270	88880	28	0	1	
42~MBC8	7	7	2	37		29270	88880	28	0	1	
42~MBC9	7	7	2	37		29270	88880	28	0	1	
China_Tibet_Shigou_CSP130	8	13	2	50		29600	91000	23	3	0	3
China_Tibet_Sila_C403	14	25	2	67		28900	85300	23	1	3	
China_Tibet_Tingcun_C3430	7	7	2	5		28400	90700	23	0	1	0
192~C1036	14	25	2	21		31600	97100	23	1	3	0
192~C1037	14	25	2	96		31600	97100	23	1	3	
China_Tibet_Yusa_C5145	14	25	2	59		29200	91800	23	1	3	4
193~C5184	11	17	2	46		28800	85000	23	2		4
193~C5185	11	17	2	46		28800	85000	23	2		3
90~XZ3467	6	11	2	7		36840	119390	18	1	3	
90~XZ3468	6	11	2	21		36840	119390	18	1	3	
90~XZ3469	6	11	2	59		36840	119390	18	1	3	
90~XZ3471	6	11	2	7		36840	119390	18	1	3	
90~XZ5197	6	11	2	7		36840	119390	18	1	3	
China_Xinjiang_Abusanteer_Antiquity_C4140	13	19	2	97		43810	80810	29	1	3	7
114~C4127	13	19	2	59		43810	80810	29	1	3	
114~C4132	13	19	2	89		43810	80810	29	1	3	
114~C4272	13	19	2	89		43810	80810	29	1	3	7
114~C4273	13	19	2	89		43810	80810	29	1	3	9
China_Xinjiang_Axile_IA_C3362	13	19	2	59		43540	83280	29	1	3	
China_Xinjiang_Ayituohan_BA_Afanasievo_AYIM22BN	7	12	2	87		48290	86270	30	0		
China_Xinjiang_Ayousaigoukou_Historical_C1661	10	26	2	98		43540	83270	29	3	0	10
China_Xinjiang_BA_Afanasievo_C3340	7	12	2	82		43800	82510	29	0		11
China_Xinjiang_Baiyanghe_Historical_C3619	10	26	2	90		43760	89260	29	3	0	
China_Xinjiang_Baiyanghe_IA-1_C3616	13	19	2	25		43760	89260	29	1	3	
China_Xinjiang_Baiyanghe_IA-2_C3617	13	19	2	59		43760	89260	29	1	3	0
China_Xinjiang_Bolati_BA_Chemurcheck_C1707	7	12	2	12		47700	86870	29	0		11
China_Xinjiang_Bolati_IA_C1708	13	19	2	99		47700	86870	29	1	3	
91~C3312	13	19	2	58		43800	82510	29	1	3	8
91~C3314	13	19	2	59		43800	82510	29	1	3	
91~C3315	13	19	2	24		43800	82510	29	1	3	
91~C3317	13	19	2	58		43800	82510	29	1	3	
91~C3318	13	19	2	88		43800	82510	29	1	3	
49~C2037	7	12	2	37		46480	90750	29	0		11
49~C2040	7	12	2	37		46480	90750	29	0		
49~C2041	7	12	2	37		46480	90750	29	0		
49~C2043	7	12	2	37		46480	90750	29	0		3
49~C2045	7	12	2	85		46480	90750	29	0		
49~C2047	7	12	2	37		46480	90750	29	0		
49~C2048	7	12	2	37		46480	90750	29	0		11
49~C2049	7	12	2	37		46480	90750	29	0		
China_Xinjiang_ChaganguoleChagangole_IA_C2042	13	19	2	56		46480	90750	29	1	3	
194~C790	13	19	2	7		43600	82460	29	1	3	10
194~C791	13	19	2	7		43600	82460	29	1	3	
China_Xinjiang_Eminhuojierte_IA_C4255	13	19	2	7		46390	83830	29	1	3	10
China_Xinjiang_G218_Historic_C3326	10	26	2	50		43800	82510	29	3	0	
China_Xinjiang_Haiziyan_IronAge_T6237K3_1	13	19	2	66		43600	92800	31	1	3	
195~T6737DM4	13	19	2	96		43600	92800	31	1	3	
195~T8742M1	7	12	2	68		43600	92800	31	0		
6~M1-3	11	17	2	69		42820	93510	2	2	2	
6~M10-1	11	17	2	69		42820	93510	2	2	2	
6~M101-1	11	17	2	69		42820	93510	2	2	2	
6~M21-1M1	11	17	2	69		42820	93510	2	2	2	
6~M21-2	11	17	2	69		42820	93510	2	2	2	
6~M21-7	11	17	2	69		42820	93510	2	2	2	
6~M30	11	17	2	69		42820	93510	2	2	2	
6~M35-1	11	17	2	69		42820	93510	2	2	2	
6~M36	11	17	2	69		42820	93510	2	2	2	
6~M37-1M2	11	17	2	69		42820	93510	2	2	2	
6~M42-1	11	17	2	69		42820	93510	2	2	2	
6~M46-1	11	17	2	69		42820	93510	2	2	2	
6~M46-2	11	17	2	69		42820	93510	2	2	2	
6~M48-1M1	11	17	2	69		42820	93510	2	2	2	
6~M5-7	11	17	2	69		42820	93510	2	2		
6~M52	11	17	2	69		42820	93510	2	2		
6~M54	11	17	2	69		42820	93510	2	2		
6~M55I1	11	17	2	69		42820	93510	2	2		
6~M61-2	11	17	2	69		42820	93510	2	2	2	
6~M61-M3	11	17	2	69		42820	93510	2	2		
6~M72-1	11	17	2	69		42820	93510	2	2	2	
6~M79	11	17	2	69		42820	93510	2	2	2	
196~L4821	13	19	2	59		43550	93030	31	1	3	
196~L4827	13	19	2	59		43550	93030	31	1	3	
77~C387	11	17	2	92		36970	79940	29	2	2	0
77~C388	11	17	2	92		36970	79940	29	2	2	4
77~C389	11	17	2	92		36970	79940	29	2	2	
77~C390	11	17	2	92		36970	79940	29	2	2	0
77~C392	11	17	2	92		36970	79940	29	2	2	4
77~C393	11	17	2	92		36970	79940	29	2	2	
50~C1192	13	19	2	7		37770	75220	29	1	3	7
50~C1197	13	19	2	7		37770	75220	29	1	3	
50~C1203	13	19	2	7		37770	75220	29	1	3	
50~C1207	13	19	2	7		37770	75220	29	1	3	
50~C1212	13	19	2	7		37770	75220	29	1	3	6
50~C1220	13	19	2	7		37770	75220	29	1	3	7
50~C1227	13	19	2	7		37770	75220	29	1	3	
50~C1230	13	19	2	7		37770	75220	29	1	3	
139~C1358	13	19	2	56		43790	82640	29	1	3	
139~C1359	13	19	2	59		43790	82640	29	1	3	
139~C1369	13	19	2	59		43790	82640	29	1	3	
China_Xinjiang_Jirentaigoukou_IA_C1362	13	19	2	59		43790	82640	29	1	3	10
China_Xinjiang_Jirentaigoukou_LBA_C1365	7	12	2	57		43790	82640	29	0		
China_Xinjiang_Junmachanyilian_Historical_C1654	10	26	2	51		43220	81840	29	3		9
197~C1650	13	19	2	100		43220	81840	29	1	3	
197~C1655	13	19	2	99		43220	81840	29	1	3	
China_Xinjiang_Kafulang_Historical_C4149	10	26	2	101		43910	82080	29	3	0	
China_Xinjiang_Keqikesubutai_Historical_C4150	11	17	2	40		43910	82080	29	2	2	
198~C1670	13	19	2	100		43080	81520	29	1	3	
198~C1673	13	19	2	59		43080	81520	29	1	3	
China_Xinjiang_Kuokesuxi_LBA_Andronovo_C1662	7	12	2	32		43080	81520	29	0		
China_Xinjiang_Liushui_IA_C1235	13	19	2	21		36460	81950	29	1	3	7
China_Xinjiang_Quanergou_BronzeAge_15XBQM10JM5_1	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_15XBQM6JM5_15	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_15XBQM7JM5_10	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_15XBQM8JM5_6	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_15XBQM9JM5_1	7	12	2	63		43470	93360	31	0		
11~2016XBQ-M30-JM7-10	7	12	2	63		43470	93360	31	0		
11~2016XBQ-M33-JM5-3	7	12	2	63		43470	93360	31	0		
11~2016XBQ-M47-JM7-7	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_K07_1st_layer_3_PM2	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M122JM4_1	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M128JM8_2	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M25JM7_6	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M52JM7_1	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M70JM6_1	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_M70JM9_8	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_Sex_Metadata_Conflict_2016XBQ-M121-JM7-8	7	12	2	63		43470	93360	31	0		
11~XBQK65M125	7	12	2	63		43470	93360	31	0		
11~XBQM108JM6-1	7	12	2	63		43470	93360	31	0		
11~XBQM112JM4-9	7	12	2	63		43470	93360	31	0		
11~XBQM12	7	12	2	63		43470	93360	31	0		
11~XBQM123JM5-2	7	12	2	63		43470	93360	31	0		
11~XBQM14	7	12	2	64		43470	93360	31	0		
11~XBQM20	7	12	2	63		43470	93360	31	0		
11~XBQM22	7	12	2	63		43470	93360	31	0		
11~XBQM23JM6-4	7	12	2	63		43470	93360	31	0		
11~XBQM36JM8-8	7	12	2	63		43470	93360	31	0		
11~XBQM46	7	12	2	63		43470	93360	31	0		
11~XBQM67	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_XBQM745_2	7	12	2	63		43470	93360	31	0		
11~XBQM77JM8-1	7	12	2	63		43470	93360	31	0		
11~XBQM88JM5-1	7	12	2	63		43470	93360	31	0		
11~XBQM90	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Quanergou_BronzeAge_XBQM9JM6_1	7	12	2	63		43470	93360	31	0		
China_Xinjiang_Sahaxibei_IA_C3365	13	19	2	66		43540	83280	29	1	3	12
199~C1678	13	19	2	59		42450	81500	29	1	3	10
199~C1679	13	19	2	59		42450	81500	29	1	3	10
China_Xinjiang_Songshugou_BA_Afanasievo_C3343	7	12	2	102		47440	85870	29	0		3
140~C3344	7	12	2	36		47440	85870	29	0		
140~C3349	7	12	2	61		47440	85870	29	0		
140~SSGM16	7	12	2	12		47440	85870	30	0		
92~C3345	13	19	2	66		47440	85870	29	1	3	
92~C3350	13	19	2	66		47440	85870	29	1	3	
92~C3351	13	19	2	66		47440	85870	29	1	3	
92~C3352	13	19	2	66		47440	85870	29	1	3	
92~C3353	13	19	2	66		47440	85870	29	1	3	
China_Xinjiang_Songshugou_LBA_C3348	7	12	2	33		47440	85870	29	0		
China_Xinjiang_Tangbalesayi_Historical_Nomad_C4265	10	26	2	91		43600	82620	29	3		
China_Xinjiang_Tangbalesayi_LBA_Andronovo_C1714	7	12	2	26		43600	82620	29	0		10
14~HMM230	7	12	2	73		42830	93520	31	0		
14~HTBM84	7	12	2	57		42830	93520	31	0		
14~M11	7	12	2	57		42830	93520	31	0		
14~M126	7	12	2	57		42830	93520	31	0		
14~M197	7	12	2	57		42830	93520	31	0		
14~M217	7	12	2	57		42830	93520	31	0		
14~M220	7	12	2	57		42830	93520	31	0		
14~M223	7	12	2	57		42830	93520	31	0		
14~M230B	7	12	2	57		42830	93520	31	0		
14~M266	7	12	2	57		42830	93520	31	0		
14~M274	7	12	2	57		42830	93520	31	0		
14~M303	7	12	2	57		42830	93520	31	0		
14~M373	7	12	2	57		42830	93520	31	0		
14~M379	7	12	2	57		42830	93520	31	0		
14~M387	7	12	2	57		42830	93520	31	0		
14~M397	7	12	2	57		42830	93520	31	0		
14~T31M4M253	7	12	2	57		42830	93520	31	0		
China_Xinjiang_Tianshanbeilu_IronAge_94HTBBIM11A	13	19	2	59		42830	93520	31	1	3	
China_Xinjiang_Tielieketesai_IA-1_C3354	13	19	2	59		43430	83260	29	1	3	13
China_Xinjiang_Tielieketesai_IA-2_C3356	13	19	2	24		43430	83260	29	1	3	14
200~C1701	7	12	2	37		48060	86420	29	0		15
200~C1703	7	12	2	37		48060	86420	29	0		
141~C4278	13	19	2	56		43830	82800	29	1	3	
141~C4279	13	19	2	56		43830	82800	29	1	3	
141~C4280	13	19	2	56		43830	82800	29	1	3	
93~C1633	13	19	2	56		43830	82720	29	1	3	5
93~C1635	13	19	2	56		43830	82720	29	1	3	
93~C1636	13	19	2	56		43830	82720	29	1	3	
93~C1640	13	19	2	56		43830	82720	29	1	3	
93~C4283	13	19	2	56		43830	82720	29	1	3	7
China_Xinjiang_Wutulan_LBA_Andronovo_C4282	7	12	2	28		43830	82720	29	0		10
142~C846	13	19	2	7		43220	81840	29	1	3	
142~C847	13	19	2	7		43220	81840	29	1	3	
142~C851	13	19	2	7		43220	81840	29	1	3	
China_Xinjiang_Xianshuiquangucheng_Antiquity_C2032	13	19	2	97		41340	86260	29	1	3	12
38~L5209	7	12	2	38		40340	88670	30	0		
38~L5213	7	12	2	38		40340	88670	30	0		12
38~L6101	7	12	2	30		40340	88670	30	0		
38~L6103	7	12	2	30		40340	88670	30	0		
38~L6105	7	12	2	38		40340	88670	30	0		
38~L6106	7	12	2	38		40340	88670	30	0		
38~XHM100	7	12	2	27		40340	88670	30	0		
38~XHM110	7	12	2	38		40340	88670	30	0		
38~XHM135	7	12	2	11		40340	88670	30	0		
38~XHM75	7	12	2	38		40340	88670	30	0		
China_Xinjiang_Xikakandasayi_Historical_C795	11	17	2	95		41760	86150	29	2	2	3
15~2012HWYM132	7	12	2	4		42950	89090	31	0		
15~2012HWYM176	7	12	2	4		42950	89090	31	0		
15~2012HWYM195	7	12	2	4		42950	89090	31	0		
15~2012HWYM239	7	12	2	4		42950	89090	31	0		
201~1	7	12	2	4		42950	89090	31	0		
201~2	7	12	2	4		42950	89090	31	0		
15~2012HWYM291	7	12	2	4		42950	89090	31	0		
15~2012HWYM303upper	7	12	2	4		42950	89090	31	0		
15~2012HWYM317E	7	12	2	4		42950	89090	31	0		
15~2012HWYM354	7	12	2	4		42950	89090	31	0		
15~2012HWYM60	7	12	2	4		42950	89090	31	0		
15~2012HWYM70	7	12	2	4		42950	89090	31	0		
15~2012HWYM75	7	12	2	4		42950	89090	31	0		
15~2013HWYM369	7	12	2	4		42950	89090	31	0		
15~2013HWYM389	7	12	2	4		42950	89090	31	0		
15~2013HWYM424	7	12	2	4		42950	89090	31	0		
15~2013HWYM441	7	12	2	4		42950	89090	31	0		
15~YEM232	7	12	2	4		42950	89090	31	0		
15~YEM448	7	12	2	39		42950	89090	31	0		
143~2012HWYM182	7	12	2	68		42950	89090	31	0		
143~2012HWYM194	13	19	2	96		42950	89090	31	1	3	
143~2013HWYM388B	13	19	2	96		42950	89090	31	1	3	
China_Xinjiang_Zeketai_IA_C3361	13	19	2	25		43540	83280	29	1	3	10
63~C3652	13	19	2	23		38270	85330	29	1	3	12
63~C3671	13	19	2	88		38270	85330	29	1	3	12
63~C812	13	19	2	56		38270	85330	29	1	3	
63~C814	13	19	2	88		38270	85330	29	1	3	16
63~C830	13	19	2	88		38270	85330	29	1	3	12
63~C833	13	19	2	88		38270	85330	29	1	3	12
63~C837	13	19	2	100		38270	85330	29	1	3	12
202~JHC20	7	10	2	64		26470	99920	27	0	1	
202~JHC28	7	10	2	14		26470	99920	27	0	1	0
China_Yunnan_Jicha_BA_JichaM52	6	11	2	7		27340	99100	8	1	3	
China_Zibo_HouLi_Shang_HL4786	7	10	2	57		36830	118390	18	0	1	
78~TL4770	6	11	2	7		36900	118250	18	1	3	
78~TL4772	6	11	2	7		36900	118250	18	1	3	
78~TL4775	4	4	2	95		36900	118250	18	2	2	
78~TL4776	6	11	2	7		36900	118250	18	1	3	
78~TL5192	6	11	2	7		36900	118250	18	1	3	
78~TL5193	6	11	2	7		36900	118250	18	1	3	
144~YX4793	6	11	2	7		36860	117880	18	1	3	
144~YX5194	6	11	2	7		36860	117880	18	1	3	
144~YX5196	6	11	2	59		36860	117880	18	1	3	
Henan_Wadian_G11-1	7	10	2	60		34170	113470	15	0	1	
Henan_Wadian_M13_WD	7	10	2	60		34170	113470	15	0	1	0
Henan_Wadian_M21	7	10	2	60		34170	113470	15	0	1	0
Henan_Wadian_M21_Wd	7	10	2	60		34170	113470	15	0	1	3
Henan_Wadian_M8_WD	7	10	2	60		34170	113470	15	0	1	
203~M1	7	10	2	74		34460	113030	15	0	1	
Henan_Wangchenggang_M63_WCG	7	10	2	74		34460	113030	15	0	1	0
203~M67-1	7	10	2	74		34460	113030	15	0	1	
Henan_Wangchenggang_M71_wcg	7	10	2	9		34460	113030	15	0	1	
Henan_Wangchenggang_M77_wcg	7	10	2	74		34460	113030	15	0	1	0
Henan_Yuzhuang_M31_Yz	7	10	2	60		33990	113310	15	0	1	
Henan_Yuzhuang_M64XR_merge	7	10	2	71		33990	113310	15	0	1	
Henan_Yuzhuang_M91_Yz	7	10	2	60		33990	113310	15	0	1	
94~I13882	15	27	4	57		35550	140160	2	0	1	
94~I13883	15	27	4	4		35550	140160	2	0	1	5
94~I13884	15	27	4	34		35550	140160	2	0	1	
94~I13885	15	27	4	33		35550	140160	2	0	1	
94~I13886	15	27	4	10		35550	140160	2	0	1	5
Japan_Chiba_Kikumatenaga_Shell_Midden_Jomon_KT-1-1	15	27	4	53		35510	140150	3	0	1	
79~KT-2	15	27	4	29		35510	140150	3	0	1	
79~KT-52-2	15	27	4	14		35510	140150	3	0	1	
79~KT-60-2	15	27	4	8		35510	140150	3	0	1	
79~KT-64	15	27	4	11		35510	140150	3	0	1	
79~KT-68	15	27	4	38		35510	140150	3	0	1	
79~KT-69	15	27	4	27		35510	140150	3	0	1	
204~KT-14A	15	27	4	32		35510	140150	3	0	1	
204~KT-78A	15	27	4	32		35510	140150	3	0	1	
80~SH-7-12	15	27	4	36		35500	140120	3	0	1	
80~SH-7-2	15	27	4	36		35500	140120	3	0	1	
80~SH-7-3	15	27	4	14		35500	140120	3	0	1	
80~SH-7-4	15	27	4	35		35500	140120	3	0	1	
80~SH-7-6	15	27	4	38		35500	140120	3	0	1	
80~SH-7-7	15	27	4	60		35500	140120	3	0	1	
Japan_Honshu_EarlyJomon_JpFu1	15	27	4	76		34590	133770	3	0	1	
205~JpKo13	15	27	4	38		35720	139960	3	0	1	
205~JpKo2	15	27	4	85		35720	139960	3	0	1	
Japan_Ikawazu_Jomon_IK002	15	27	4	68		35020	137290	32	0	1	
145~JpIw31	16	28	4	43		36620	136700	3	2	2	
145~JpIw32	16	28	4	42		36620	136700	3	2	2	0
145~JpIw33	16	28	4	47		36620	136700	3	2	2	
Japan_Nagabaka_2800BP_NAG038	15	27	4	21		24890	125280	33	0	1	
Japan_Shikoku_LateJoman_JpHi01	15	27	4	27		32960	132560	3	0	1	
Japan_SoyaSub_HG_Jomon_I6341	15	27	4	33		45370	141030	2	0	1	5
43~KKN084	12	18	5	28		50400	80250	6	0	1	
43~KKN085	12	18	5	103		50400	80250	6	0	1	
43~KKN086	12	18	5	30		50400	80250	6	0	1	
43~KKN090	12	18	5	26		50400	80250	6	0	1	
43~KKN091	12	18	5	103		50400	80250	6	0	1	
43~KKN095	12	18	5	103		50400	80250	6	0	1	
43~KKN096	12	18	5	103		50400	80250	6	0	1	
43~KKN100	12	18	5	103		50400	80250	6	0	1	
43~KKN101	12	18	5	103		50400	80250	6	0	1	
206~AKB002	13	19	5	96		48560	74460	34	1		
206~AKB003	13	19	5	21		48560	74460	34	1	3	
Kazakhstan_Andronovo_DA231	12	18	5	31		52490	76840	4	0	1	
Kazakhstan_BA_I3770	12	18	5	8		50220	81840	7	0	1	10
Kazakhstan_Bakybulak_Tasmola_EIA_Elite_BKB003	13	19	5	96		49250	75110	34	1	3	
Kazakhstan_Bakybulak_Tasmola_EIA_nonElite_BKB002	13	19	5	89		49250	75110	34	1	3	10
33~BRE017	11	17	5	92		49340	86350	35	2	2	
33~BRE018	11	17	5	92		49340	86350	35	2	2	7
33~BRE019	11	17	5	92		49340	86350	35	2	2	
33~BRE020	11	17	5	92		49340	86350	35	2	2	7
33~BRE022	11	17	5	92		49340	86350	35	2	2	
33~BRE023	11	17	5	92		49340	86350	35	2	2	
33~BRE024	11	17	5	92		49340	86350	35	2	2	
33~BRE025	11	17	5	92		49340	86350	35	2	2	
33~BRE026	11	17	5	92		49340	86350	35	2	2	
33~BRE030	11	17	5	92		49340	86350	35	2	2	
33~BRE031	11	17	5	92		49340	86350	35	2	2	1
Kazakhstan_Berel_Pazyryk_Elite_BRE028	13	19	5	59		49200	85470	34	1	3	
Kazakhstan_Berel_Pazyryk_nonElite_BRE027	13	19	5	59		49200	85470	34	1	3	7
146~BIR001	13	19	5	56		50280	75500	34	1	3	
146~BIR003	13	19	5	56		50280	75500	34	1	3	
146~BIR004	13	19	5	56		50280	75500	34	1	3	
147~BIR006	13	19	5	4		50280	75500	34	1	3	
147~BIR007	13	19	5	21		50280	75500	34	1	3	10
147~BIR008	13	19	5	104		50280	75500	34	1	3	
Kazakhstan_EarlyMedieval_Karluk-1_DA222	10	16	5	101		43070	68250	4	3	0	13
207~KKB001	11	17	5	90		49210	84510	36	2	2	13
207~KKB002	11	17	5	70		49210	84510	36	2	2	10
Kazakhstan_EarlySarmatian_I11537	13	19	5	66		50670	57720	7	1	3	10
208~NEO902	13	19	5	65		52430	76840	37	1	3	7
Kazakhstan_EIA_Saka_NUL001	13	19	5	96		44490	78280	36	1	3	
208~SRK001	13	19	5	96		49210	75170	36	1	3	
26~AKB001	13	19	5	104		48940	74760	36	1	3	10
26~BIR010	13	19	5	59		51140	75720	36	1	3	7
26~BIR013	13	19	5	66		51140	75720	36	1		
26~BKT001	13	19	5	96		47410	74770	36	1	3	10
26~DA14	13	19	5	66		49120	75190	36	1	3	
26~DA15	13	19	5	66		48480	74420	36	1	3	10
26~KKM001	13	19	5	66		48940	79270	36	1	3	10
26~KSH001	13	19	5	96		49120	75190	36	1	3	10
26~KYZ001	13	19	5	89		50420	75910	36	1	3	10
26~KYZ002	13	19	5	96		50420	75910	36	1	3	
26~KZL001	13	19	5	66		48280	75360	36	1	3	
26~TAL005	13	19	5	96		49100	75840	36	1	3	3
26~WAR001	13	19	5	66		48430	74460	36	1	3	7
Kazakhstan_ElekeSazy_Saka_IA_Elite_ESZ004	13	19	5	7		47430	82580	34	1	3	
95~ESZ006	13	19	5	7		47430	82580	34	1	3	
95~ESZ007	13	19	5	7		47430	82580	34	1	3	7
95~ESZ008	13	19	5	7		47430	82580	34	1	3	10
95~ESZ010	13	19	5	56		47430	82580	34	1	3	10
95~ESZ014	13	19	5	7		47430	82580	34	1	3	7
Kazakhstan_ElekeSazy_Tasmola_EIA_nonElite_ESZ015	13	19	5	6		47430	82580	34	1	3	
Kazakhstan_GoldenHorde_DA28	10	16	5	49		43070	68250	4	3	0	3
Kazakhstan_Hun_Nomad_Sarmatian_DA27	11	17	5	41		52840	62890	4	2		10
22~BRE003	13	19	5	23		49340	86350	36	1	3	
22~BRE004	11	17	5	92		49340	86350	36	2	2	7
22~BRE005	13	19	5	23		49340	86350	36	1	3	7
22~BRE006	11	17	5	92		49340	86350	36	2	2	
22~BRE009	13	19	5	23		49340	86350	36	1	3	
22~BRE010	13	19	5	58		49340	86350	36	1	3	
22~BRE011	11	17	5	95		49340	86350	36	2	2	7
22~BRE012	13	19	5	23		49340	86350	36	1	3	
22~BRE013	13	19	5	86		49340	86350	36	1	3	7
22~BRV001	13	19	5	25		53050	70180	36	1	3	
22~I3451	13	19	5	68		45130	79370	7	1	3	
22~IS2	13	19	5	96		50280	81420	38	1	3	7
Kazakhstan_IA_Korgantas_KBO001	13	19	5	65		51140	78160	36	1		7
Kazakhstan_IA_Korgantas-1_BDY001	13	19	5	56		49330	75120	36	1	3	
Kazakhstan_IA_Korgantas-2_BDY002	13	19	5	59		49330	75120	36	1		
Kazakhstan_IA_Korgantas-3_BDY003	13	19	5	58		49330	75120	36	1	3	10
Kazakhstan_IA_Nomad_DA129	13	19	5	99		43140	76230	4	1	3	10
115~CSP002	13	19	5	21		44490	78270	36	1	3	
115~CSP003	13	19	5	67		44490	78270	36	1	3	9
115~CSP004	13	19	5	99		44490	78270	36	1	3	10
115~DA221	13	19	5	66		43180	76410	4	1	3	7
51~AIG002	13	19	5	99		44360	51340	36	1	3	10
51~AIG003	13	19	5	59		44360	51340	36	1	3	
51~AIG006	13	19	5	99		44360	51340	36	1	3	
51~BSB001	13	19	5	96		50650	57170	36	1	3	
51~BSB002	13	19	5	65		50650	57170	36	1	3	
51~KBU001	13	19	5	65		50540	57450	36	1	3	
51~KBU002	13	19	5	65		50540	57450	36	1	3	
51~KBU003	13	19	5	65		50540	57450	36	1	3	14
22~SGZ001	13	19	5	59		49240	54450	36	1	3	
22~SGZ002	13	19	5	99		49240	54450	36	1	3	
209~ESZ001	13	19	5	96		49520	77820	36	1	3	10
209~ESZ002	13	19	5	96		49520	77820	36	1	3	
Kazakhstan_IA_ZevakinoChilikta-2_Ze6b	13	19	5	104		50220	81840	38	1	3	
96~DA121	11	17	5	95		42790	68310	4	2	2	
96~DA123	11	17	5	86		42790	68310	4	2	2	
96~DA125	11	17	5	86		42790	68310	4	2	2	17
96~DA206	11	17	5	86		41420	68800	4	2	2	10
96~DA226	11	17	5	86		41420	68800	4	2	2	
Kazakhstan_Kangju-1_DA229	13	19	5	80		42460	69700	4	1	3	10
Kazakhstan_Karluk-2_DA230	10	16	5	52		43070	68250	4	3	0	13
Kazakhstan_Kimak_DA87	11	17	5	70		52640	76710	4	2	2	12
Kazakhstan_KipchakPeriod-2_DA23	10	16	5	48		52690	62650	4	3	0	3
Kazakhstan_Koktubek_Saka_IA_Elite_KOT002	13	19	5	96		49550	75950	34	1	3	
210~KOT001	13	19	5	96		49550	75950	34	1	3	10
210~KOT003	13	19	5	96		49550	75950	34	1	3	10
211~I26227	12	18	5	105		49490	58510	39	0	1	
211~I26235	12	18	5	105		49490	58510	39	0	1	
Kazakhstan_LateSaka_Wusun_DA201	13	19	5	24		43220	77850	4	1	3	
Kazakhstan_LateSarmatian_I11540	13	19	5	86		50450	57040	7	1	3	10
97~I3753	12	18	5	39		50220	81840	7	0	1	
97~I3769	12	18	5	72		43370	76580	7	0	1	
97~I3977	12	18	5	39		50220	81840	7	0	1	12
97~I4267	12	18	5	63		50220	81840	7	0	1	10
97~I4295	12	18	5	64		50220	81840	7	0	1	10
Kazakhstan_LBA_Tasmola_KZL004	12	18	5	73		48280	75360	36	0	1	
Kazakhstan_LIA_Elite_Hun_KRY001	11	17	5	40		50470	57060	36	2	2	10
148~KNT001	11	17	5	92		41420	68800	36	2	2	18
148~KNT002	11	17	5	92		41420	68800	36	2	2	
148~KNT003	11	17	5	92		41420	68800	36	2	2	13
149~I11538	12	18	5	29		50670	57720	7	0	1	
149~I11541	12	18	5	74		50450	57040	7	0	1	10
149~I11735	12	18	5	34		50770	49340	7	0	1	
Kazakhstan_Medieval_KLK002	10	16	5	106		45650	80240	36	3	0	3
98~DA124	11	17	5	70		43370	77440	4	2	2	13
98~DA128	10	16	5	94		43520	77760	4	3	0	
98~DA93	11	17	5	81		43070	68250	4	2	2	12
98~DA94	10	16	5	101		43070	68250	4	3		
98~NEO901	11	17	5	81		52430	76840	37	2	2	
52~I6789	12	18	5	27		50090	74440	7	0	1	10
52~I6790	12	18	5	74		50090	74440	7	0	1	
52~I6791	12	18	5	30		50090	74440	7	0	1	
52~I6793	12	18	5	30		50090	74440	7	0	1	10
52~I6794	12	18	5	74		50090	74440	7	0	1	10
52~I6796	12	18	5	27		50090	74440	7	0	1	
52~I6797	12	18	5	74		50090	74440	7	0	1	
52~I6799	12	18	5	74		49120	75810	7	0	1	10
212~I6788	12	18	5	30		52610	62690	7	0	1	
212~I6800	12	18	5	30		52610	62690	7	0	1	
Kazakhstan_MLBA_Bylkyldak_I6707	12	18	5	31		49710	73880	7	0	1	
150~I10110	12	18	5	64		50820	75600	7	0	1	
150~I10111	12	18	5	28		50820	75600	7	0	1	10
150~I10112	12	18	5	26		50820	75600	7	0	1	10
5~I0507	12	18	5	30		45130	79360	7	0	1	10
5~I10140	12	18	5	103		46970	80030	7	0	1	
5~I1931	12	18	5	32		45130	79360	7	0	1	
5~I3448	12	18	5	74		45130	79360	7	0	1	
5~I3763	12	18	5	31		50220	81840	7	0	1	10
5~I3788	12	18	5	103		42690	73120	7	0	1	10
5~I3861	12	18	5	74		42690	73120	7	0	1	
5~I3864	12	18	5	103		49630	50760	7	0	1	
5~I4262	12	18	5	27		48780	76450	7	0	1	10
5~I4263	12	18	5	30		48780	76450	7	0	1	10
5~I4264	12	18	5	103		46970	80030	7	0	1	
5~I4265	12	18	5	26		46970	80030	7	0	1	10
5~I4318	12	18	5	30		48740	77000	7	0	1	
5~I4321	12	18	5	26		46950	79990	7	0	1	
5~I4322	12	18	5	26		46950	79990	7	0	1	
5~I4773	12	18	5	26		46970	80030	40	0	1	
5~I4774	12	18	5	26		46970	80030	7	0	1	10
5~I4776	12	18	5	30		48740	77000	7	0	1	
5~I4779	12	18	5	30		48740	77000	7	0	1	
5~I4782	12	18	5	29		46950	79990	7	0	1	
5~I4783	12	18	5	31		46950	79990	7	0	1	10
5~I4789	12	18	5	26		42690	73120	7	0	1	
5~I4790	12	18	5	28		42690	73120	7	0	1	10
5~I7060	12	18	5	31		42690	73120	7	0	1	
Kazakhstan_MLBA1_I4323	12	18	5	29		43250	77810	7	0	1	
213~I3767	12	18	5	74		47780	72010	7	0	1	10
213~I4787	12	18	5	33		50210	55960	7	0	1	10
Kazakhstan_MLBA2-2_I4794	12	18	5	31		50210	55960	7	0	1	13
Kazakhstan_Nomad_DA95	11	17	5	95		52620	76750	4	2	2	6
Kazakhstan_Nurken_Tasmola_EIA_nonElite_NUR005	13	19	5	96		48060	74330	34	1		
214~I0562	13	19	5	65		49340	86350	38	1	3	
214~I0563	13	19	5	65		49340	86350	38	1	3	10
116~DA11	13	19	5	96		50890	73880	4	1	3	
116~DA13	13	19	5	66		49100	75840	4	1	3	10
116~DA130	13	19	5	56		43370	77430	4	1	3	4
116~DA16	13	19	5	66		48490	74430	4	1	3	10
151~DA202	13	19	5	7		46040	53440	40	1	3	
151~DA26	13	19	5	65		52180	64540	4	1	3	
151~DA30	13	19	5	22		51560	64710	4	1	3	19
Kazakhstan_Serekty_Tasmola_EIA_Elite_SRK002	13	19	5	67		49120	75100	34	1	3	
Kazakhstan_Serekty_Tasmola_EIA_nonElite_SRK003	13	19	5	67		49120	75100	34	1	3	7
Kazakhstan_Shilikty_Saka_IA_Elite_SHI008	13	19	5	104		47100	84320	34	1	3	
Kazakhstan_Shilikty_Saka_IA_nonElite_SHI005_006_007	13	19	5	96		47100	84320	34	1	3	7
Kazakhstan_Shilikty_Tasmola_EIA_nonElite_SHI009	13	19	5	96		47100	84320	34	1	3	10
Kazakhstan_Tasmola_EIA_KSH002	13	19	5	68		48800	74710	36	1	3	
Kazakhstan_Turk_Kangju_possibe_DA224	11	17	5	92		42830	68330	4	2	2	10
Kazakhstan_Turkic_DA89	11	17	5	70		43070	68250	4	2	2	
Kazakhstan_TurkicPeriod_DA228	11	17	5	43		43070	68250	4	2	2	1
215~DA220	13	19	5	56		43220	77850	4	1	3	
215~DA223	13	19	5	65		43220	77850	4	1	3	
81~BB.K.1	13	19	11	56		42430	76220	41	1	3	
81~BB.K.10.1	13	19	11	56		42430	76220	41	1	3	
81~BB.K.11	13	19	11	56		42430	76220	41	1	3	
81~BB.K.14	13	19	11	56		42430	76220	41	1	3	
81~BB.K.15	13	19	11	56		42430	76220	41	1	3	
81~BB.K.9	13	19	11	56		42430	76220	41	1	3	
Kyrgyzstan_EBA_MLBA_Andronovo_I11526	12	18	11	14		41430	75890	7	0	1	7
117~CHK003	13	19	11	66		42490	78380	36	1	3	
117~CHK005	13	19	11	24		42490	78380	36	1	3	
117~KEN001	13	19	11	56		42200	75520	36	1	3	13
117~KEN002	13	19	11	100		42200	75520	36	1	3	
152~BSK001	10	16	11	50		42810	74690	42	3		
152~BSK003	10	16	11	107		42810	74690	42	3		
152~BSK005	10	16	11	107		42720	75240	42	3		
153~DA116	10	16	11	51		42070	76970	4	3	0	
153~DA118	10	16	11	48		42070	76970	4	3	0	
153~DA99	10	16	11	51		42070	76970	4	3	0	
Kyrgyzstan_MLBA_Andronovo_I11527	12	18	11	8		41430	75890	7	0	1	13
118~ALN003	11	17	11	86		41410	71500	36	2	2	7
118~ALN005	11	17	11	95		41410	71500	36	2	2	10
118~ALN006	13	19	11	7		41410	71500	36	1	3	
118~ALN008	11	17	11	86		41410	71500	36	2	2	8
19~DA100	11	17	11	95		42160	77410	4	2	2	10
19~DA101	11	17	11	92		42160	77410	4	2	2	10
19~DA104	13	19	11	80		42160	77410	4	1	3	
19~DA385	11	17	11	46		41500	75790	4	2	2	10
19~DA52	11	17	11	46		41430	75330	4	2	2	10
19~DA65	11	17	11	41		41500	75790	4	2	2	8
19~DA66	11	17	11	46		41500	75790	4	2	2	
19~DA68	11	17	11	43		41500	75790	4	2	2	
19~DA69	11	17	11	41		41500	75790	4	2	2	
19~DA72	11	17	11	40		41500	75790	4	2	2	
19~DA73	11	17	11	95		41500	75790	4	2	2	7
19~DA74	11	17	11	41		41500	75790	4	2	2	7
19~DA80	11	17	11	95		41500	75790	4	2	2	
19~DA82	13	19	11	97		41620	74990	4	1	3	
19~DA96	11	17	11	95		42160	77410	4	2	2	7
53~DA47	13	19	11	24		41430	75330	4	1	3	7
53~DA48	13	19	11	56		41430	75330	4	1	3	10
53~DA49	13	19	11	56		41430	75330	4	1	3	
53~DA50	13	19	11	65		41430	75330	4	1	3	
53~DA51	13	19	11	59		41430	75330	4	1	3	
53~DA55	13	19	11	25		41430	75330	4	1	3	
53~DA57	13	19	11	24		41500	75800	4	1	3	13
53~DA58	13	19	11	24		41500	75800	4	1	3	13
216~NOM001	11	20	13	70		47450	103150	6	2	2	10
216~TSB001	11	20	13	70		47110	102080	6	2	2	13
154~DEE001	10	21	13	49		48600	101940	6	3	0	
154~KGK001	10	21	13	94		47550	102640	6	3	0	
154~KNU001	10	21	13	94		48090	100540	6	3	0	
99~TUH001	13	24	13	97		47800	102360	6	1		3
99~TUH002	13	24	13	97		47800	102360	6	1		13
99~TUK001	11	20	13	95		47800	102360	6	2	2	
99~TUK002	13	24	13	97		47800	102360	6	1		0
99~TUK003	13	24	13	97		47800	102360	6	1	3	
Mongolia_Arkhangai_XiongnuPeriod_SOL001	13	24	13	25		47740	101770	6	1	3	
217~BUR001	13	24	13	25		47800	102360	6	1	3	
217~BUR004	13	24	13	23		47800	102360	6	1	3	
Mongolia_BA-1_I12973	12	22	13	57		49270	102720	2	0	1	7
119~ZAA001	10	21	13	106		47850	104050	6	3	0	
119~ZAA003	10	21	13	48		47850	104050	6	3		
119~ZAA004	10	21	13	106		47850	104050	6	3	0	3
119~ZAA005	10	21	13	48		47850	104050	6	3	0	13
218~ZAA002	11	20	13	47		47850	104050	6	2		3
218~ZAA007	11	20	13	70		47850	104050	6	2	2	
Mongolia_Bulgan_LateMedieval_ULA001	10	21	13	48		47930	104520	6	3	0	13
155~BAM001	13	24	13	25		48600	102830	6	1		
155~BTO001	13	24	13	25		49480	103370	6	1		7
155~UVG001	13	24	13	25		48090	104160	6	1		
Mongolia_C_Afanasievo2-2_I13957	12	22	13	83		49340	88710	2	0	1	3
Mongolia_CenterWest_LBA_I13768	12	22	13	63		48110	102550	2	0	1	
54~I12975	12	22	13	64		51460	100700	2	0	1	3
54~I13766	12	22	13	33		46310	100760	2	0	1	7
54~I13767	12	22	13	33		48110	102550	2	0	1	7
54~I6262	12	22	13	57		45920	100830	2	0	1	
54~I6264	12	22	13	57		45920	100830	2	0	1	
54~I6347	12	22	13	73		49310	95450	2	0	1	
54~I6351	12	22	13	6		49700	93800	2	0	1	
54~I7039	12	22	13	63		47420	92230	2	0	1	7
44~MKT001	12	22	13	39		47500	103000	6	0	1	
44~MKT002	12	22	13	33		47500	103000	6	0	1	
44~MKT003	12	22	13	64		47500	103000	6	0	1	
44~MKT005	12	22	13	57		47500	103000	6	0	1	
44~MKT007	12	22	13	39		47500	103000	6	0	1	
44~MKT008	12	22	13	64		47500	103000	6	0	1	
44~MKT010	12	22	13	32		47500	103000	6	0	1	
44~TST003	12	22	13	33		47500	103000	6	0	1	
44~TST004	12	22	13	33		47500	103000	6	0	1	
219~MKT004	12	22	13	57		47500	103000	6	0	1	
219~MKT014	12	22	13	33		47500	103000	6	0	1	
156~BAU001	10	21	13	50		49310	105910	6	3	0	
156~BRL001	10	21	13	50		49310	105910	6	3	0	
156~BRL002	10	21	13	50		49310	105910	6	3	0	
64~TSA001	10	21	13	94		49140	114880	6	3	0	3
64~TSA002	10	21	13	94		49140	114880	6	3	0	3
64~TSA003	10	21	13	94		49140	114880	6	3	0	3
64~TSA005	10	21	13	94		49140	114880	6	3	0	6
64~TSA006	10	21	13	94		49140	114880	6	3	0	
64~TSA007	10	21	13	94		49140	114880	6	3	0	
64~UGO001	10	21	13	94		47900	112940	6	3	0	
Mongolia_Dornod_XiongnuPeriod_SAN001	13	24	13	23		47920	112970	6	1		
Mongolia_Dundgovi_LateMedieval_ZAM002	10	21	13	94		45530	104070	6	3	0	5
220~I13180	12	22	13	71		49300	88830	2	0	1	
220~I6361	12	22	13	13		49340	88710	2	0	1	
221~I12977	12	22	13	108		49360	88710	2	0	1	3
221~KUR001	12	22	13	35		49340	88710	2	0	1	
Mongolia_EIA_8_I14194	13	23	13	4		46770	111600	2	1		
Mongolia_EIA_Pazyryk-6_I6263	13	23	13	56		48680	88380	2	1	3	
100~I12970	13	23	13	99		50250	91500	6	1	3	7
100~I6224	13	23	13	56		49960	92050	2	1	3	
100~I6226	13	23	13	56		49960	92050	2	1	3	
100~I6233	13	23	13	99		50250	91500	6	1	3	10
100~I7027	13	23	13	65		49960	92050	2	1	3	
45~CHN001	13	23	13	65		50000	92030	2	1	3	10
45~CHN008	13	23	13	56		50000	92030	2	1	3	10
45~CHN012	13	23	13	56		50000	92030	2	1	3	10
45~I6232	13	23	13	59		50000	92030	2	1	3	7
45~I6356	13	23	13	59		50000	92030	2	1	3	7
45~I7022	13	23	13	59		50000	92030	2	1	3	7
45~I7023	13	23	13	59		50000	92030	2	1	3	
45~I7024	13	23	13	59		50000	92030	2	1	3	10
45~I7030	13	23	13	59		50000	92030	2	1	3	10
Mongolia_EIA_SlabGrave_1_I6353	13	23	13	6		46900	102770	2	1		7
27~I12960	12	22	13	32		46910	102770	2	0	1	7
27~I12969	13	23	13	39		47220	108970	2	1		7
27~I12971	13	23	13	4		49150	114870	2	1		
27~I13178	13	23	13	6		48570	111080	2	1		
27~I13963	13	23	13	4		47220	108970	2	1		
27~I6349	13	23	13	68		45300	113850	2	1		7
27~I6352	13	23	13	5		46910	102770	2	1		7
27~I6357	13	23	13	104		47700	106400	2	1		
27~I6359	13	23	13	104		50120	100050	2	1		7
27~I6365	13	23	13	21		49660	99930	2	1		6
27~I6369	13	23	13	66		47380	110320	2	1		
27~I7032	13	23	13	4		48690	110190	2	1		
27~SHU001	13	23	13	6		46910	102770	2	1		7
Mongolia_EIA_Xiongnu_7_I6228	13	24	13	23		49960	92050	2	1		3
Mongolia_EIA-2_I6364	13	23	13	5		45390	90800	2	1	3	
Mongolia_EIA-3_I13504	13	23	13	99		50700	99200	2	1		7
Mongolia_EIA-5_I13965	13	23	13	59		48680	88380	2	1	3	
Mongolia_IA_Xianbei_I13175	11	20	13	41		45390	90800	2	2		12
222~GD1-1	11	20	13	43		47020	109060	43	2		
222~GD2-4	11	20	13	43		47020	109060	43	2		5
223~GD1-3	10	21	13	90		47020	109060	43	3	0	13
223~GD2-2	10	21	13	101		47020	109060	43	3	0	
Mongolia_Khentii_EIA_SlabGrave_BOR001	13	23	13	4		48620	110620	6	1		
101~CHD001	10	21	13	94		47270	110530	6	3	0	
101~RAH001	10	21	13	94		47220	108970	6	3	0	
101~TK4-2	10	21	13	50		47170	109020	43	3	0	3
101~TK4-5	10	21	13	50		47170	109020	43	3	0	3
101~TK5-2	10	21	13	49		47170	109020	43	3	0	3
Mongolia_Khentii_XiongnuPeriod_JAG001	13	24	13	58		47810	108530	6	1		3
Mongolia_Khovd_EarlyMedieval_ULI002	11	20	13	70		45860	91930	6	2	2	13
157~KHL001	10	21	13	94		46690	92790	6	3	0	
157~KHO001	10	21	13	51		47350	91960	6	3	0	13
157~TAH002	10	21	13	94		47060	91840	6	3	0	5
Mongolia_Khovd_XiongnuPeriod_TAK001	13	24	13	25		47400	92100	6	1		
158~KHV002	10	21	13	94		51460	100700	6	3	0	6
158~MRI001	10	21	13	94		49440	101460	6	3	0	3
158~UUS002	10	21	13	50		49660	99930	6	3	0	7
12~ARS001	12	22	13	6		49660	99730	44	0	1	7
12~ARS002	12	22	13	63		49660	99730	44	0	1	
12~ARS003	12	22	13	57		49510	99690	44	0	1	6
12~ARS005	12	22	13	63		49690	99770	44	0	1	7
12~ARS006	12	22	13	39		49690	99760	44	0	1	
12~ARS007	12	22	13	72		49690	99770	44	0	1	7
12~ARS008	12	22	13	72		49690	99770	44	0	1	7
12~ARS009	12	22	13	6		49660	99730	44	0	1	
12~ARS011	12	22	13	64		49660	99730	44	0	1	7
12~ARS012	12	22	13	57		49660	99730	44	0	1	
12~ARS013	12	22	13	73		49660	99730	44	0	1	
12~ARS014	12	22	13	57		49660	99720	44	0	1	
12~ARS015	12	22	13	57		49660	99730	44	0	1	7
12~ARS016	12	22	13	28		49660	99730	44	0	1	7
12~ARS017	12	22	13	57		49660	99730	44	0	1	
12~ARS018	12	22	13	5		49660	99730	44	0	1	7
12~ARS024	12	22	13	72		49700	99780	44	0	1	
12~ARS025	12	22	13	57		49680	99810	44	0	1	7
Mongolia_Khovsgol_XiongnuPeriod_AST001	13	24	13	24		49270	101500	6	1	3	
Mongolia_Khovsgol_XiongnuPeriod_LateMedieval-2_SKT002	13	24	13	58		49160	101420	6	1		12
102~SKT001	13	24	13	24		49160	101420	6	1	3	
102~SKT003	13	24	13	24		49160	101420	6	1	3	
102~SKT008	13	24	13	24		49160	101420	6	1	3	7
102~SKT009	13	24	13	24		49160	101420	6	1	3	10
102~SKT010	13	24	13	56		49160	101420	6	1	3	
159~SKT004	13	24	13	24		49160	101420	6	1		
159~SKT005	13	24	13	24		49160	101420	6	1	3	12
159~SKT007	13	24	13	24		49160	101420	6	1		7
34~SBB001	13	24	13	79		47900	106900	6	1	3	
34~SBB002	13	24	13	79		47900	106900	6	1		
34~SBB003	13	24	13	79		47900	106900	6	1	3	
34~SBB005	13	24	13	79		47900	106900	6	1		
34~SBB007	13	24	13	97		47900	106900	6	1		
34~SBB008	13	24	13	79		47900	106900	6	1		
34~SBB010	13	24	13	79		47900	106900	6	1	3	
34~TAK002	13	24	13	22		47900	106900	6	1		
34~TAK006	13	24	13	22		47900	106900	6	1		
34~TAK008	13	24	13	24		47900	106900	6	1	3	
34~TAK009	13	24	13	22		47900	106900	6	1	3	
224~I13964	12	22	13	64		46770	111600	2	0	1	
224~I14037	12	22	13	73		46770	111600	2	0		7
225~BUL001	12	22	13	73		46280	111770	45	0		7
225~I12972	12	22	13	32		46590	111820	2	0		7
Mongolia_MA_I13176	10	21	13	101		45350	90850	2	3	0	12
Mongolia_MBA_Munkhkhairkhan_2_I13173	12	22	13	74		47070	91830	2	0	1	
226~BIL001	12	22	13	73		49350	96400	6	0	1	
226~KHU001	12	22	13	73		49700	96360	6	0	1	7
227~I12974	10	21	13	94		47380	110320	2	3	0	
227~I13961	10	21	13	50		46150	114870	2	3	0	
Mongolia_MongunTaiga_LBA-1_I13174	12	22	13	28		47070	91830	2	0	1	7
228~I12955	12	22	13	11		49700	96360	2	0	1	6
228~I6348	12	22	13	30		49530	103280	2	0	1	7
Mongolia_Munkhkhairkhan_MBA-3_I12958	12	22	13	26		47050	91840	2	0	1	
82~BAZ001	10	21	13	94		43200	101040	6	3	0	
82~ERD001	10	21	13	94		43200	101040	6	3	0	
82~GAN002	10	21	13	94		43150	102130	6	3		
82~GUN002	10	21	13	94		42910	105520	6	3		20
82~IKU001	10	21	13	94		43000	105490	6	3	0	
82~SHA001	10	21	13	94		44080	103610	6	3	0	3
229~DA43	13	24	13	58		42530	105180	4	1		0
229~DA45	13	24	13	24		42530	105180	4	1		0
230~NRC001	10	21	13	94		47200	102810	6	3	0	
230~SHU002	10	21	13	51		46910	102770	6	3	0	10
Mongolia_Selenge_EarlyMedieval_UGU001	11	20	13	69		49250	105380	6	2	2	13
103~BRG001	10	21	13	94		49220	104880	6	3	0	
103~BRG002	10	21	13	94		49220	104880	6	3	0	
103~BRG005	10	21	13	94		49220	104880	6	3	0	
103~KRN001	10	21	13	94		49740	106670	6	3	0	3
103~KRN002	10	21	13	94		49740	106670	6	3		
231~UGU006	11	20	13	40		49250	105380	6	2	2	21
231~UGU011	11	20	13	40		49250	105380	6	2	2	
Mongolia_Selenge_XiongnuPeriod_YUR001	13	24	13	22		49740	106670	6	1		
39~DAS001	10	21	13	94		45350	113860	6	3	0	3
39~GTO001	10	21	13	94		45220	114020	6	3		
39~KHN001	10	21	13	94		46950	112060	6	3	0	3
39~KNN001	10	21	13	94		46950	112060	6	3		0
39~SHG001	10	21	13	94		46370	113490	6	3	0	3
39~SHG002	10	21	13	94		46370	113490	6	3	0	6
39~SHG003	10	21	13	94		46370	113490	6	3	0	3
39~SHR001	10	21	13	94		46970	112050	6	3	0	0
39~ULN011	10	21	13	94		46770	111600	6	3		0
39~ZAY001	10	21	13	94		46950	112060	6	3		0
232~ULN001	12	22	13	57		46770	111600	6	0		7
232~ULN003	12	22	13	73		46770	111600	6	0	1	
160~ULN006	13	24	13	58		46770	111600	6	1		
160~ULN007	13	24	13	58		46770	111600	6	1		7
160~ULN010	13	24	13	58		46770	111600	6	1		
233~BRU001	13	24	13	25		45910	115370	6	1		21
234~TAV005	11	20	13	47		45360	113140	6	2		12
234~TAV011	11	20	13	47		45360	113140	6	2	2	10
233~ULN004	13	24	13	22		46770	111600	6	1		
Mongolia_Tov_EarlyMedieval_TUM001	11	20	13	70		47960	104640	6	2		
Mongolia_Tov_EIA_MIT001	13	23	13	39		47330	105670	6	1		7
120~ARG001	10	21	13	94		47870	105250	6	3	0	10
120~ARG002	10	21	13	94		47870	105250	6	3	0	
120~ARG003	10	21	13	94		47870	105250	6	3	0	3
120~BAY001	10	21	13	94		47720	106410	6	3	0	3
Mongolia_Tov_XiongnuPeriod_ATS001	13	24	13	23		48870	105900	6	1		
Mongolia_Ulaanbaatar_EIA_DAR002	13	23	13	7		47910	106750	6	1		
Mongolia_Ulaanbaatar_XiongnuPeriod_SON001	13	24	13	25		47790	106610	6	1		
Mongolia_Ulaangom_EIA_Sagly-4_CHN016	13	23	13	65		50000	92030	6	1	3	7
Mongolia_Ulaangom_EIA_XiongnuPeriod-7_CHN010	13	24	13	23		50000	92030	6	1		3
Mongolia_Ulaanzuukh_EIA-8_ULN002	12	22	13	4		46770	111600	6	0	1	
Mongolia_Ulaanzuukh_LBA_Ulaanzuukh-2_ULN009	12	22	13	32		46770	111600	6	0	1	
Mongolia_Uvs_Chandman_EIA_Sagly_I7029	13	23	13	56		49960	92050	2	1	3	7
Mongolia_Uvs_EIA_Sagly-4_CHN003	13	23	13	56		50000	92030	2	1	3	7
235~CHN006	11	20	13	42		50000	92030	6	2	2	
235~CHN015	11	20	13	42		50000	92030	6	2	2	
236~TEV002	13	24	13	22		44650	102060	6	1		
236~TEV003	13	24	13	22		44650	102060	6	1		3
Mongolia_XiongnuPeriod_XianbeiPeriod_GD1-4	13	24	13	97		47020	109060	43	1		
65~10203	16	29	23	40		35240	128880	46	2	2	5
65~10204	16	29	23	40		35240	128880	46	2	2	1
65~10207	16	29	23	40		35240	128880	46	2	2	
65~10209	16	29	23	40		35240	128880	46	2	2	
65~10210	16	29	23	40		35240	128880	46	2	2	
65~3420	16	29	23	40		35220	128810	46	2	2	
65~3421	16	29	23	40		35240	128880	46	2	2	
RepublicofKorea_Yokchido_TYJ001	7	10	23	8		34640	128250	33	0		
121~RISE507.508.merge	1	1	24	53		51500	85970	5	0	1	
121~RISE509	1	1	24	82		54360	90920	5	0	1	
121~RISE510	1	1	24	61		54360	90920	5	0	1	
121~RISE511	1	1	24	82		54360	90920	5	0	1	
30~I1829	1	1	24	105		50550	86590	7	0	1	
30~I2071	1	1	24	102		51500	85970	7	0	1	11
30~I25159	1	1	24	12		51170	86110	39	0	1	
30~I26089	1	1	24	53		50810	85930	39	0	1	11
30~I5269	1	1	24	105		50760	85560	40	0	1	11
30~I5270	1	1	24	55		50760	85560	7	0	1	11
30~I5271	1	1	24	105		50760	85560	7	0	1	
30~I5272	1	1	24	71		50760	85560	7	0	1	
30~I5273	1	1	24	71		50750	85560	40	0	1	11
30~I5277	1	1	24	102		50760	85560	40	0	1	11
30~I5278	1	1	24	102		50750	85560	7	0	1	11
30~I5279	1	1	24	105		50750	85560	40	0	1	11
Russia_Altai_EIA_Afanasievo_I2069	1	1	24	55		50910	84810	40	0	1	
83~I32502	1	1	24	84		51170	86110	39	0	1	
83~I32619	1	1	24	84		51230	85890	39	0	1	11
83~I32819	1	1	24	102		50760	85560	39	0	1	12
83~I32821	1	1	24	102		50750	85560	39	0	1	
83~I32822	1	1	24	102		50780	85540	39	0	1	
83~I33646	1	1	24	102		51000	86240	39	0	1	12
237~ALT136	0	0	24	106		52850	84500	6	3	0	
237~ALT137	0	0	24	106		52850	84500	6	3	0	
238~ALT128	0	0	24	93		52850	84500	6	3	0	
238~ALT129	0	0	24	93		52850	84500	6	3	0	
Russia_Altai_ForestSteppe_ChernyiKamenI_Srostki_ALT132	0	0	24	106		52850	84500	6	3	0	
Russia_Altai_ForestSteppe_ChinetaII_Srostki_ALT135	0	0	24	106		52850	84500	6	3	0	
84~ALT036	17	30	24	47		52850	84500	6	2		
84~ALT037	17	30	24	47		52850	84500	6	2		
84~ALT040	17	30	24	47		52850	84500	6	2		
84~ALT042	17	30	24	47		52850	84500	6	2		
84~ALT043	17	30	24	47		52850	84500	6	2		
84~ALT045	17	30	24	47		52850	84500	6	2		
239~ALT118	0	0	24	106		52850	84500	6	3	0	
239~ALT119	0	0	24	101		52850	84500	6	3	0	
31~ALT001	17	30	24	47		52850	84500	6	2		
31~ALT002	17	30	24	47		52850	84500	6	2		
31~ALT003	17	30	24	47		52850	84500	6	2		
31~ALT007	17	30	24	47		52850	84500	6	2		
31~ALT009	17	30	24	47		52850	84500	6	2		
31~ALT011	17	30	24	47		52850	84500	6	2		
31~ALT014	17	30	24	47		52850	84500	6	2		
31~ALT018	17	30	24	47		52850	84500	6	2		
31~ALT029	17	30	24	47		52850	84500	6	2		
31~ALT030	17	30	24	47		52850	84500	6	2		
31~ALT031	17	30	24	47		52850	84500	6	2		
31~ALT033	17	30	24	47		52850	84500	6	2		
Russia_Altai_ForestSteppe_Gran_Srostki_ALT140	0	0	24	91		52850	84500	6	3	0	
240~ALT109	17	30	24	81		52850	84500	6	2		
240~ALT114	17	30	24	81		52850	84500	6	2		
Russia_Altai_ForestSteppe_Karmatsky_Karmatsky_ALT177	0	0	24	107		52850	84500	6	3	0	
Russia_Altai_ForestSteppe_MyshinyiLog_Srostki_ALT139	17	30	24	90		52850	84500	6	2		
161~ALT165	0	0	24	91		52850	84500	6	3	0	
161~ALT166	0	0	24	91		52850	84500	6	3	0	
161~ALT168	0	0	24	91		52850	84500	6	3	0	
241~ALT143	0	0	24	91		52850	84500	6	3	0	
241~ALT144	0	0	24	91		52850	84500	6	3	0	
122~ALT120	0	0	24	91		52850	84500	6	3	0	
122~ALT121	0	0	24	91		52850	84500	6	3		
122~ALT123	0	0	24	91		52850	84500	6	3	0	
122~ALT124	0	0	24	91		52850	84500	6	3	0	
104~ALT146	0	0	24	106		52850	84500	6	3	0	
104~ALT147	0	0	24	106		52850	84500	6	3	0	
104~ALT149	0	0	24	106		52850	84500	6	3	0	
104~ALT150	0	0	24	106		52850	84500	6	3	0	
104~ALT151	0	0	24	106		52850	84500	6	3	0	
Russia_Altai_ForestSteppe_StepnoiChumysh1_Odintsovo_ALT052	17	30	24	40		52850	84500	6	2		
Russia_Altai_ForestSteppe_StrashnyiYar1_Odintsovo_ALT048	17	30	24	43		52850	84500	6	2		
162~ALT162	0	0	24	106		52850	84500	6	3	0	
162~ALT163	0	0	24	106		52850	84500	6	3	0	
162~ALT164	0	0	24	106		52850	84500	6	3	0	
242~ALT153	0	0	24	106		52850	84500	6	3	0	
242~ALT154	0	0	24	106		52850	84500	6	3	0	
243~ALT156	0	0	24	91		52850	84500	6	3	0	
243~ALT157	0	0	24	91		52850	84500	6	3	0	
163~RISE600	2	2	24	89		50210	85730	5	1	3	7
163~RISE601	2	2	24	89		50210	85730	5	1	3	7
163~RISE602	2	2	24	89		50620	86460	5	1	3	13
244~ALT090	17	30	24	70		52330	86970	47	2		
244~ALT092	17	30	24	70		52330	86970	47	2		
Russia_Altai_Mountains_TalduraI_Pazyryk_ALT078	2	2	24	100		50080	88030	6	1	3	
105~I11752	1	1	24	12		51310	83060	7	0	1	
105~I13812	1	1	24	71		51330	83050	39	0	1	11
105~I13813	1	1	24	71		51310	83060	39	0	1	11
105~I25160	1	1	24	12		51310	83060	39	0	1	
105~I25161	1	1	24	12		51310	83060	39	0	1	
Russia_AltaiKrai_Medieval-2_RISE504	17	30	24	81		53460	85450	5	2		13
Russia_AltaiKrai_MLBA_I11214	1	1	24	26		53820	84610	7	0	1	
164~RISE500	1	1	24	103		53460	85450	5	0	1	
164~RISE503	1	1	24	103		53460	85450	5	0	1	
164~RISE505	1	1	24	30		53460	85450	5	0	1	
245~021500	2	2	24	56		51530	94270	48	1	3	10
245~021502	2	2	24	56		51530	94270	48	1	3	
106~021493	2	2	24	56		51530	94270	48	1	3	
106~021494	2	2	24	56		51530	94270	48	1	3	
106~021495	2	2	24	56		51530	94270	48	1	3	12
106~021496	2	2	24	56		51530	94270	48	1	3	10
106~021497	2	2	24	56		51530	94270	48	1	3	
17~b10-2	1	1	24	74		52900	60130	49	0	1	7
17~b13-1	1	1	24	27		52900	60130	49	0	1	7
17~b22-1	1	1	24	27		52900	60130	49	0	1	7
17~b24-1	1	1	24	27		52900	60130	49	0	1	
17~b26-1	1	1	24	74		52900	60130	49	0	1	
17~b2a-2	1	1	24	11		52900	60130	49	0	1	
17~b30-1	1	1	24	27		52900	60130	49	0	1	7
17~b31-1	1	1	24	27		52900	60130	49	0	1	7
17~b33-1	1	1	24	74		52900	60130	49	0	1	
17~b6-1	1	1	24	74		52900	60130	49	0	1	7
17~b8-1	1	1	24	74		52900	60130	49	0	1	
17~b8-2	1	1	24	74		52900	60130	49	0	1	
17~j15-1	1	1	24	74		52900	60130	49	0	1	
17~j3-1	1	1	24	74		52900	60130	49	0	1	7
17~j6-1	1	1	24	27		52900	60130	49	0	1	7
17~j9-1	1	1	24	27		52900	60130	49	0	1	
55~I19114	0	0	24	91		55850	61550	50	3	0	
55~I19115	0	0	24	106		55850	61550	50	3	0	6
55~I19116	0	0	24	106		55850	61550	50	3	0	6
55~I19117	0	0	24	90		55850	61550	50	3	0	6
55~I19118	0	0	24	91		55850	61550	50	3	0	22
55~I19119	0	0	24	91		55850	61550	50	3	0	6
55~I19120	0	0	24	91		55850	61550	50	3	0	6
55~I19121	0	0	24	106		55850	61550	50	3	0	6
3~I0938	1	1	24	11		52820	60470	7	0	1	
3~I0939	1	1	24	11		52820	60470	7	0	1	
3~I0942	1	1	24	11		52820	60470	7	0	1	
3~I0943	1	1	24	11		52820	60470	7	0	1	
3~I0984	1	1	24	9		52820	60470	7	0	1	10
3~I0986	1	1	24	11		52820	60470	7	0	1	
3~I0989	1	1	24	11		52820	60470	7	0	1	10
3~I1008	1	1	24	11		52820	60470	7	0	1	
3~I1011	1	1	24	11		52820	60470	7	0	1	10
3~I1012	1	1	24	11		52820	60470	7	0	1	
3~I1018	1	1	24	11		52820	60470	7	0	1	23
3~I1022	1	1	24	11		52820	60470	7	0	1	
3~I1024	1	1	24	11		52820	60470	7	0	1	
3~I1027	1	1	24	9		52820	60470	7	0	1	10
3~I1029	1	1	24	9		52820	60470	7	0	1	
3~I1053	1	1	24	11		52820	60470	40	0	1	10
3~I1060	1	1	24	11		52820	60470	7	0	1	
3~I1061	1	1	24	11		52820	60470	7	0	1	
3~I1062	1	1	24	11		52820	60470	7	0	1	
3~I1063	1	1	24	11		52820	60470	7	0	1	
3~I1064	1	1	24	27		52820	60470	7	0	1	10
3~I1088	1	1	24	11		52820	60470	7	0	1	
3~I1089	1	1	24	11		52820	60470	7	0	1	
3~I1090	1	1	24	11		52820	60470	7	0	1	
3~I7480	1	1	24	11		52820	60470	7	0	1	
Russia_Chukotka_LN_EBA_NEO230	1	14	24	71		65490	173290	51	0	1	
Russia_EBA_Glazkovo_WestBaikal_BA_n	1	14	24	85		52900	103660	19	0	1	
Russia_EBA_Irkutsk_GLZ003	1	14	24	13		52290	104250	52	0	1	7
123~BIY002	2	2	24	88		55500	73340	36	1	3	7
123~BIY007	2	2	24	88		55500	73340	36	1	3	6
123~BIY008	2	2	24	88		55500	73340	36	1	3	6
123~BIY009	2	2	24	88		55500	73340	36	1	3	6
Russia_Irkutsk_Angara_BratskiiKamen_Isakovo_LN_CGG024574	1	14	24	84		53000	103500	37	0	1	
124~CGG024565	1	14	24	54		53000	103500	37	0	1	
124~CGG024569	1	14	24	62		53000	103500	37	0	1	
124~CGG024571	1	14	24	62		53000	103500	37	0	1	
124~CGG024573	1	14	24	109		53000	103500	37	0	1	
246~CGG024576	1	14	24	108		53000	103500	37	0	1	
246~CGG024577	1	14	24	53		53000	103500	37	0	1	
Russia_Irkutsk_Angara_Shumilikha_Isakovo_LN_CGG024606	1	14	24	18		53000	103500	37	0	1	
247~CGG024591	1	14	24	62		53000	103500	37	0	1	
247~CGG024592	1	14	24	62		53000	103500	37	0	1	
8~CGG024335	1	14	24	78		53170	103380	53	0	1	
8~CGG024336	1	14	24	62		53170	103380	53	0	1	
8~CGG024350	1	14	24	110		53170	103380	53	0	1	
8~CGG024351	1	14	24	18		53170	103380	53	0	1	
8~CGG024356	1	14	24	75		53170	103380	53	0	1	
8~CGG024494	1	14	24	78		53170	103380	53	0	1	
8~CGG024495	1	14	24	78		53170	103380	53	0	1	
8~CGG024496	1	14	24	62		53170	103380	53	0	1	
8~CGG024498	1	14	24	18		53170	103380	53	0	1	
8~CGG024502	1	14	24	18		53170	103380	53	0	1	
8~CGG024504	1	14	24	110		53170	103380	53	0	1	
8~CGG024506	1	14	24	18		53170	103380	53	0	1	
8~CGG024508	1	14	24	18		53170	103380	53	0	1	
8~CGG024509	1	14	24	75		53170	103380	53	0	1	
8~CGG024510	1	14	24	18		53170	103380	53	0	1	
8~CGG024511	1	14	24	76		53170	103380	53	0	1	
8~CGG024512	1	14	24	110		53170	103380	53	0	1	
8~CGG024514	1	14	24	18		53170	103380	53	0	1	
8~CGG024588	1	14	24	18		53170	103380	53	0	1	
8~CGG024589	1	14	24	78		53170	103380	53	0	1	
248~I2143	1	14	24	61		58770	102590	54	0	1	7
248~irk008	1	14	24	11		54000	105710	55	0	1	
249~I2133	1	14	24	111		53090	106790	54	0	1	3
249~I2135	1	14	24	83		53090	106790	54	0	1	3
10~DA334	1	14	24	36		51700	103700	56	0	1	7
10~DA335	1	14	24	14		51700	103700	56	0	1	7
10~DA336	1	14	24	37		51700	103700	56	0	1	7
10~DA337	1	14	24	34		51700	103700	56	0	1	7
10~DA339	1	14	24	35		51700	103700	56	0	1	7
10~DA353	1	14	24	60		53190	103370	4	0	1	7
10~DA356	1	14	24	60		53190	103370	4	0	1	7
10~DA358	1	14	24	87		53180	106960	56	0	1	
10~DA360	1	14	24	87		53180	106960	56	0	1	
10~DA361	1	14	24	36		53190	103370	4	0	1	7
10~irk050	1	14	24	34		54670	103230	55	0	1	
10~KAG002	1	14	24	27		53950	105890	52	0	1	7
10~KPT001	1	14	24	27		53040	105510	52	0	1	
10~KPT002	1	14	24	8		53040	105510	52	0	1	3
10~KPT003	1	14	24	8		53040	105510	52	0	1	7
10~KPT004	1	14	24	27		53040	105510	52	0	1	7
10~KPT006	1	14	24	29		53040	105510	52	0	1	
10~STB001	1	14	24	83		54800	105130	52	0	1	7
10~ZPL001	1	14	24	8		54390	105170	52	0	1	
Russia_Irkutsk_Eneolithic_I7781	1	14	24	20		52920	103660	57	0	1	
250~I1000	1	14	24	12		54020	105470	54	0	1	7
250~I1001	1	14	24	102		54020	105470	54	0	1	7
85~I1526	1	14	24	108		52920	103660	57	0	1	7
85~I7335	1	14	24	111		52920	103660	57	0	1	7
85~I7779	1	14	24	82		52920	103660	57	0	1	7
85~I7780	1	14	24	83		52920	103660	57	0	1	7
85~I7782	1	14	24	12		52920	103660	51	0	1	
85~I8296	1	14	24	12		52920	103660	54	0	1	
125~DA343	1	14	24	108		53190	103370	4	0	1	7
125~DA355	1	14	24	18		53190	103370	56	0	1	7
125~irk017	1	14	24	54		54000	105790	55	0	1	
125~mak026	1	14	24	82		53880	106270	55	0	1	
66~I10564	1	1	24	71		54360	90920	7	0	1	
66~I10565	1	1	24	82		54360	90920	7	0	1	
66~I3952	1	1	24	12		54620	90800	40	0	1	11
66~I3954	1	1	24	87		54620	90800	40	0	1	
66~I6713	1	1	24	111		54360	90920	7	0	1	
66~I6714	1	1	24	13		54620	90800	58	0	1	7
66~I6715	1	1	24	87		54620	90800	7	0	1	
Russia_Khakassia_Afanasievo_Yenisei_I20559	1	1	24	102		54360	90920	39	0	1	12
Russia_Khakassia_EIA_TagarPeriod_I32500	2	2	24	99		53280	90740	39	1	3	
165~I32497	1	1	24	82		53560	90390	39	0	1	
165~I32499	1	1	24	82		53280	90740	39	0	1	
165~I32501	1	1	24	82		53280	90740	39	0	1	11
Russia_Khanty-Mansi_SeymoTurbinoCulture_I32551	1	1	24	36		59890	64800	54	0	1	
251~I19095	17	30	24	81		61250	73190	50	2	2	6
251~I19096	17	30	24	81		61250	73190	50	2	2	
Russia_KrasnoyarskKrai_Afanasievo_I11112	1	1	24	71		53870	91470	7	0	1	12
Russia_KrasnoyarskKrai_EBA_Glazkovo_I5280	1	14	24	108		58840	102400	54	0	1	7
166~I1828	1	1	24	26		54180	91580	7	0	1	
166~I1851	1	1	24	31		54180	91580	7	0	1	10
166~I1852	1	1	24	26		54180	91580	40	0	1	
35~I1821	1	1	24	26		53870	91460	7	0	1	10
35~I1856	1	1	24	103		53870	91460	7	0	1	10
35~I3389	1	1	24	29		55190	89310	40	0	1	10
35~I3390	1	1	24	29		55190	89310	40	0	1	
35~I3391	1	1	24	29		55190	89310	7	0	1	10
35~I3392	1	1	24	29		55190	89310	40	0	1	10
35~I3394	1	1	24	29		55190	89310	40	0	1	10
35~I3395	1	1	24	29		55190	89310	40	0	1	
35~I3396	1	1	24	29		55190	89310	40	0	1	10
35~I6716	1	1	24	103		55190	89310	40	0	1	
35~I6718	1	1	24	26		55190	89310	40	0	1	10
167~SHD001	2	2	24	65		56500	63380	36	1	3	7
167~SMV001	2	2	24	65		55190	64860	36	1	3	6
167~SMV002	2	2	24	59		55190	64860	36	1	3	10
Russia_LIA_Tashtyk_lc8544	17	30	24	86		54100	91510	59	2		
Russia_Medieval_Kusnarenkovo_Karajakupovo_MS20	0	0	24	90		55850	61550	60	3	0	
Russia_Novosibirsk_LBA_I6047	1	1	24	57		55510	77050	7	0	1	10
252~I30386	2	2	24	25		55700	73960	50	1	3	
252~I30387	2	2	24	25		55700	73960	50	1	3	
67~I19087	0	0	24	91		57530	72530	50	3	0	7
67~I19088	0	0	24	91		57530	72530	50	3	0	7
67~I19089	0	0	24	91		57530	72530	50	3	0	
67~I19091	0	0	24	91		57530	72530	50	3	0	7
67~I19092	0	0	24	48		57800	70800	50	3	0	
67~I19093	0	0	24	48		57800	70800	50	3	0	7
67~I19097	0	0	24	48		57800	70800	50	3	0	
Russia_Omsk_IA_Irmenskaya_I10118	2	2	24	59		55760	74310	50	1	3	
Russia_Omsk_LateAntiquity_Chernoozersky_I6826	17	30	24	95		55760	74310	50	2		7
Russia_Omsk_Rostovka_SeimaTurbino_EarlyBronzeAge_I33398	1	1	24	11		55030	73570	54	0	1	
253~ROT004	1	1	24	35		55030	73570	61	0	1	
253~ROT016	1	1	24	8		55030	73570	61	0	1	
Russia_Sakha_Belkachi_I23448	1	14	24	102		61970	129670	54	0	1	7
56~DA2	1	1	24	68		54680	90850	4	0	1	10
56~DA3	1	1	24	4		54680	90850	4	0	1	
56~DA4	1	1	24	4		54680	90850	4	0	1	7
56~DA5	1	1	24	4		54680	90850	4	0	1	10
56~DA6	1	1	24	4		54680	90850	4	0	1	
56~DA7	1	1	24	4		54680	90850	4	0	1	
56~DA8	1	1	24	4		54680	90850	4	0	1	
56~DA9	1	1	24	4		54680	90850	4	0	1	
254~I0576	2	2	24	21		52100	93710	38	1	3	
254~I0577	2	2	24	21		52100	93710	38	1	3	10
Russia_Tyumen_Medieval_Alakul_I10116	0	0	24	50		56410	65940	50	3	0	6
SouthKorea_Gyeongsan_ThreeKingdoms_IMD002_003	16	29	23	41		35830	128740	62	2	2	
0~IMD003	16	29	23	41		35830	128740	62	2	2	
0~IMD004	16	29	23	41		35830	128740	62	2	2	
0~IMD006	16	29	23	41		35830	128740	62	2	2	
0~IMD007	16	29	23	41		35830	128740	62	2	2	
0~IMD009	16	29	23	41		35830	128740	62	2	2	
0~IMD010	16	29	23	41		35830	128740	62	2	2	
0~IMD011	16	29	23	41		35830	128740	62	2	2	
0~IMD016	16	29	23	41		35830	128740	62	2	2	
0~IMD018	16	29	23	41		35830	128740	62	2	2	
0~IMD019	16	29	23	41		35830	128740	62	2	2	
0~IMD028	16	29	23	41		35830	128740	62	2	2	
0~IMD039	16	29	23	41		35830	128740	62	2	2	
0~JOY001	16	29	23	41		35830	128740	62	2	2	
0~JOY002	16	29	23	41		35830	128740	62	2	2	
0~JOY003	16	29	23	41		35830	128740	62	2	2	
0~JOY004	16	29	23	41		35830	128740	62	2	2	
0~JOY005	16	29	23	41		35830	128740	62	2	2	
0~JOY006	16	29	23	41		35830	128740	62	2	2	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY006_029	16	29	23	41		35830	128740	62	2	2	
0~JOY007	16	29	23	41		35830	128740	62	2	2	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY008_033	16	29	23	41		35830	128740	62	2	2	
0~JOY009	16	29	23	41		35830	128740	62	2	2	
0~JOY010	16	29	23	41		35830	128740	62	2	2	
0~JOY011	16	29	23	41		35830	128740	62	2	2	
0~JOY012	16	29	23	41		35830	128740	62	2	2	
0~JOY013	16	29	23	41		35830	128740	62	2	2	
0~JOY015	16	29	23	41		35830	128740	62	2	2	
0~JOY016	16	29	23	41		35830	128740	62	2	2	
0~JOY018	16	29	23	41		35830	128740	62	2	2	
0~JOY019	16	29	23	41		35830	128740	62	2	2	
0~JOY020	16	29	23	41		35830	128740	62	2	2	
0~JOY022	16	29	23	41		35830	128740	62	2	2	
0~JOY023	16	29	23	41		35830	128740	62	2	2	
0~JOY024	16	29	23	41		35830	128740	62	2	2	
0~JOY025	16	29	23	41		35830	128740	62	2	2	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY026_046	16	29	23	41		35830	128740	62	2	2	
0~JOY028	16	29	23	41		35830	128740	62	2	2	
0~JOY030	16	29	23	41		35830	128740	62	2	2	
0~JOY032	16	29	23	41		35830	128740	62	2	2	
0~JOY046	16	29	23	41		35830	128740	62	2	2	
0~JOY049	16	29	23	41		35830	128740	62	2	2	
0~JOY053	16	29	23	41		35830	128740	62	2	2	
0~JOY076	16	29	23	41		35830	128740	62	2	2	
SouthKorea_Gyeongsan_ThreeKingdoms_JOY119_120	16	29	23	41		35830	128740	62	2	2	
0~SiteMean	16	29	23	41	2	35830	128740	62	2	2	
Taiwan_Gongguan_I13721	3	3	25	72		22680	121490	2	0	1	
126~I3611	18	31	25	86		24330	121770	2	1	3	
126~I3612	18	31	25	97		24330	121770	2	1	3	0
126~I3615	18	31	25	79		24330	121770	2	1	3	
126~I3620	18	31	25	79		24330	121770	2	1	3	
255~I4160	12	18	26	31		39450	68030	7	0	1	
255~I4258	12	18	26	26		39450	68030	7	0	1	
Tajikistan_C_I4290	12	18	26	18		39510	67460	7	0	1	
Tajikistan_C_I4910	12	18	26	76		39510	67460	7	0	1	
256~I12292	13	19	26	24		37420	68170	7	1	3	24
256~I12294	13	19	26	22		37420	68170	7	1	3	10
Turkmenistan_IA_DA382	13	19	19	68		38720	61690	56	1	3	
Uzbekistan_Antiquity_HephthalitePeriod_I5608	13	19	27	80		37750	67000	7	1	3	
46~I4901	13	19	27	80		37750	67000	7	1	3	
46~L5139	13	19	27	25		38100	67280	63	1	3	4
46~L5140	13	19	27	25		38100	67280	63	1	3	
46~L7999	13	19	27	25		38100	67280	63	1	3	
46~L8001	13	19	27	25		38100	67280	63	1	3	
46~L8002	13	19	27	25		38100	67280	63	1	3	
46~L8619	13	19	27	23		38100	67280	63	1	3	
46~L8621	13	19	27	25		38100	67280	63	1	3	
46~L8630	13	19	27	25		38100	67280	63	1	3	
Uzbekistan_HephthalitePeriod_L8671	11	17	27	42		38260	68060	63	2	2	
Uzbekistan_KushanPeriod_L8006	13	19	27	97		38100	67280	63	1	3	2`;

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
  "scope": "east_asia",
  "modernCount": 0,
  "ancientCount": 2100,
  "totalCount": 2100,
  "totalIndividuals": 2620,
  "yDnaEnrichedAncientCount": 508,
  "yDnaEnrichedModernCount": 0,
  "uniqueCitationCount": 64,
  "byEpoch": {
    "copper_bronze": 971,
    "iron_age": 614,
    "migration": 263,
    "medieval": 252,
    "modern": 0
  }
} as const;
