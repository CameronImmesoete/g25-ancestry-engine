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
 * Regional Global25 corpus shard for world scope "south_asia" (compact TSV + Int16 Base64).
 * Generated deterministically by scripts/build-aadr-v17-corpus.mjs using Harvard Reich Lab
 * AADR v66.p1 (CC0-1.0), Ajeje/ilabv G25-Ancients, Davidski Official G25, and preserved v1.6.0 cohorts.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "south_asia";

const T_PREFIX: readonly string[] = ["Punjabi_Lahore","Pakistan_IA","Bengali_Bangladesh","Pashtun_Yusufzai","Kohistani","Pashtun_Uthmankhel","Pashtun_Tarkalani","Brahmin_Telugu_Vaidik_CCMB_PL_1","Thiyya_CCMB","Kumhar_Uttar_Pradesh_East_CCMB_PL_9","Parsi_India","Baniya_Agrawal_Box2","Kallar_CCMB_PL_9","Chakkiliyan_CCMB_PL_7","Parsi_Pakistan","Kalash","Juang_CCMB_PL_8","Kadar","Santhal","Brahmin_Tamil_Nadu_Iyer","Burusho","Gujarati","India_Roopkund-A","Nair_CCMB","Pallan","Brahmin_Gujarat","Brahui","Korwa","Tripuri","Bengali_Bangladesh_Sylhet","Brahmin_West_Bengal_BR2","Ho_HO_01","Irula","Jamatia_JAM","Panta_Kapu_CCMB_PL_4","Jarawa","Khatri","Paniya","Tamang_Simigaon","Turkmenistan_C","Ulladan_Box2","Gujjar_Rajasthan","Jat_Punjab_Sikh","Uzbekistan_BA","Gujjar_Swat","Nasrani","Ror_Ror","Yadav_Pondicherry_stockplate7","Arain","Gond_GD_01","Knanaya","Balochi_Pakistan","Brokpa_Minaro_Brokpa_JK_CCMB_PL_3","Bunt_CCMB","Onge","Tamang_Tashinam","Vishwabrahmin","Birhor_BIR","Kamboj_KJ","Lodhi_Uttar_Pradesh","Oraon_stockplate4","Tarkhan_Sikh/Hindu","Baniya_Agrawal_Box1","Brahmin_Mondal_mondal","Chaurasiya_Uttar_Pradesh_East_CCMB_PL_8","Kashmiri_Pandit_PAND","Mala_MALA","Rajput_Potohar","Riang_mondal","Turkmenistan_BA1-1","Vysya_VYSY","Kshatriya_Uttar_Pradesh_East_KSHA","Madiga_MADI","Nadar_CCMB_PL_11","Pakistan_Historic","Sinhala","Vellalar_mondal","Bhil_Gujarat_stockplate3","Brahmin_Catholic_Goa_CCMB_PL_1","Kusunda","Newar","Pakistan_Historic_H","Tamang","Asur_CCMB_PL_14","Bengali_Bangladesh_SouthEast","Brahmin_Uttar_Pradesh_East","India_Ladakh_OldLadySpiderCave_1500BP","Kanjar_Uttar_Pradesh_stockplate8","Magar_stockplate7","Makrani","Maratha","Ezhava_CCMB","Gujjar_Punjab_P","Gurung","Karnataka_Muslim_CCMB","Magar","Mizo_EastIndian","Newar_stockplate6","Oswal_Jain_Box7_KDO","Patidar_Gujarat_Patel_stockplate3","Rajput_Rajasthan","Uzbekistan_BA1-1","Ansari_Uttar_Pradesh_stockplate13","Baiswar_OBC_Uttar_Pradesh_stockplate13","Baniya_Uttar_Pradesh_stockplate13","Bhil_Gujarat_BHIL","Bhil_Madhya_Pradesh_BHIL","Bhumij_BHUM","Bhunjia_stockplate3","Brahmin_Catholic_Karnataka_Kumta_CCMB_PL_1","Brahmin_Catholic_Karnataka_Kumta_stockplate14","Brahmin_Catholic_Karnataka_Mangalore_stockplate14","Brahmin_Karnataka_Brahmin_Hoysala_CCMB","Brahmin_Uttar_Pradesh_East_stockplate9","Brahmin_Uttarakhand_Brahmin_Kumaon_stockplate9","Chakkiliyan_stockplate8","Changpa_Ladakh_CHAN","Coorghi_stockplate4","Garasia_stockplate11","Gujjar_Kashmir_K","Iran_ShahriSokhta_BA2-2","Jamot_Laasi_Baloch","Kongu_Vellalar_Gounder_KVGO","Konkani_Christian_B","Kshatriya_Uttar_Pradesh_East","Kuki_EastIndian","Kumhar_Uttar_Pradesh_stockplate14","Kurmi_Uttar_Pradesh_Central_stockplate9","Kuruba_stockplate16","Mahadeo_Koli_stockplate6","Manjhi_Jharkhand_stockplate12","Munda_MUND","Nadar_CCMB_PL_16","Nepal_LIA_EMiddleKingdoms","Nyishi_stockplate2","Pashtun_Afghanistan","Pashtun_Pakistan","Rajput_Jammu_Dogra_stockplate14","Rajput_Rajasthan_KSHA","Rathwa_stockplate11","Sahariya_Madhya_Pradesh_stockplate12","Shia_Uttar_Pradesh_East_CCMB_PL_16","Sindhi","Subba_SUBB","Ulladan_stockplate12","Vanniyar_Tamil_Nadu_Vanniyar_Kshatriya_Aquikula_stockplate11","Asur_stockplate12","Bhumihar","Bihar_Muslim_stockplate2","Brahmin_Kerala","Brokpa_Minaro_Brokpa_JK_stockplate9","Chamar_Haryana_stockplate14","Chenchu","Fakirani_Jath_Kutch_stockplate11","Gaud_Telangana_stockplate2","Gujjar_Kashmir_stockplate3","Hakkipikki","Jatav_Uttar_Pradesh_stockplate9","Kallar_stockplate16","Kashmiri_India_Muslim_stockplate14","Kashmiri_India_Muslim_stockplate4","Kshatriya_Uttar_Pradesh_East_stockplate13","Kunbi_stockplate12","Kurmi_Madhya_Pradesh_stockplate12","Lohana_stockplate11","Manjhi_Madhya_Pradesh_stockplate12","Maratha_stockplate16","Nepal_LIA","Pal_Gadaria_Uttar_Pradesh_stockplate13","Panika_Jharkhand_stockplate11","Pashtun_Afghanistan_North","Pashtun_Afghanistan_Northeast","Pashtun_Pakistan_Khattak_Nowshera_PKN","Poduval_Kerala_North","Pulliyar","Satnami_Chhattisgarh_stockplate3","Sonkar_Uttar_Pradesh_East_stockplate11","Sugali_CCMB_PL_4","Syed_Uttar_Pradesh_West_Syed","Tamang_Simigaon_Nepal","Ahir_Rajasthan_stockplate7","Bahun_Brahmin_Nepal_stockplate16","Baniya_Uttar_Pradesh_CCMB_PL_7","Bhilala_stockplate13","Brahmin_Catholic_Goa_CCMB_PL_7","Brahmin_Catholic_Goa_stockplate14","Brahmin_Karnataka_Brahmin_Hoysala","Brahmin_Maharashtra","Brahmin_Tamil_Nadu_B","Brahmin_Uttar_Pradesh_Central_BUPAwadh","Brahmin_Uttar_Pradesh_West","Chamar_Uttar_Pradesh_East","Cochin_Jew_B","Gamit_stockplate3","Gaud_Karnataka_stockplate15","Hmar_EastIndian","Jat_Punjab_Muslim_PJ","Juang_stockplate16","Kanjar_Uttar_Pradesh_evo","Kashmiri_India_Muslim","Kashmiri_Pandit","Khasi_Meghalaya_stockplate6","Koli_Gujarat_stockplate3","Korku_KORH","Lambadi_stockplate2","Lingayat_Karnataka_stockplate15","Mappila_Muslim","Naga_Chakhesang_Naga_stockplate6","Naga_Poumai_Naga_stockplate6","Nepal_IA","Nicobarese_stockplate15","Pakistan_Medieval","Panika_Madhya_Pradesh_CCMB_PL_16","Pasi_stockplate13","Piramalai_Kallar","Rajput_AJK","Rajput_Punjab_RPJ_EPB","Teli_Sah_Bihar_stockplate2","Uttar_Pradesh_Scheduled_Castes","Adiyan_CCMB_PL_14","Ahir_Rajasthan_stockplate16","Baniya_Haryana_stockplate3","Bhunjia_Chhattisgarh","Brahmin_Catholic_Karnataka_Mangalore_CCMB_PL_1","Brahmin_Gujarat_Nagar","Brahmin_Himachal_Pradesh","Brahmin_Manipuri","Brahmin_Tamil_Nadu","Brahmin_Telugu_BT","Brahmin_Telugu_S","Chamar_Uttar_Pradesh_East_evo","Chauhan_OBC_Chhattisgarh_stockplate3","Jat_Uttar_Pradesh_West_Jat","Juang_stockplate13","Kongu_Vellalar_Gounder_stockplate8","Konkani_Catholic","Kshatriya_Khas_Nepal_Khas_Kshatriya","Lingayat_Tamil_Nadu_stockplate16","Lingayat_Tamil_Nadu_stockplate8","Meo_Mewat_Meo_Mewat","Naga_Sumi_Naga_CCMB_PL_1","Nepal_Mustang_SamdzongTomb_MiddleKingdom","Nepali_Indo-Aryan_C_Nepal","Pashtun_Afghanistan_Northeast_Safi","Pashtun_Afghanistan_Paktia","Pashtun_Pakistan_Bettani","Pashtun_Pakistan_Khattak_Nowshera","Pathan_Bhopal","Rajput_Uttar_Pradesh_West_RWUP_Upper","Sahariya_Madhya_Pradesh_stockplate6","Shia_Uttar_Pradesh_East_stockplate16","Thiyya_Thiyya","Turkmenistan_BA","Turkmenistan_BA-1","Turkmenistan_LBA","Uzbekistan_BA2-2","Yadav_Telugu_S"];
const T_COUNTRY: readonly string[] = ["India (Kerala)","India (Tamil Nadu)","India (Assam)","India (Jharkhand)","India (Uttar Pradesh)","India (Madhya Pradesh)","Pakistan","India","India (Odisha)","India (Karnataka)","Bangladesh / India","India (MP / Gujarat)","India (Bihar / UP)","India (Bihar)","India (Ladakh)","Pakistan (Hunza)","India (Gujarat)","India (Telangana)","India (Chhattisgarh)","India (Jammu)","India (Uttarakhand)","India (Meghalaya)","Pakistan (Swat)","India (Central)","India / Pakistan","Nepal","India (Haryana)","India (Himachal)","India (Manipur)","Trinidad and Tobago","Andaman Islands","India (Kashmir)","India (Maharashtra)","Pakistan (Chitral)","India (MP / UP)","India (Gujarat / Maharashtra)","India (Andhra)","India (Goa / Karnataka)","India (Andhra / Telangana)","India (Rajasthan)","India (Mizoram)","India (Nagaland)","Afghanistan","India (Arunachal)","Pakistan / Afghanistan","Afghanistan / Pakistan","India (West Bengal)","Myanmar / Bangladesh","Sri Lanka","India (Tripura)","Bangladesh","Turkmenistan","Uzbekistan","Iran"];
const T_MOD_PARENT: readonly ModernParentGroup[] = ["Dravidian & Peninsular","Indo-Aryan & Dardic","Himalayan & Munda"];
const T_MOD_SUB: readonly ModernSubgroup[] = ["Dravidian (South Indian & Sri Lankan)","Gangetic & Eastern Indo-Aryan","Tibeto-Burman & Austroasiatic South Asia","Northwest Indo-Aryan & Dardic"];
const T_CIT: readonly string[] = ["lazaridis2014","bergstrom2020","byrska2022","mallick2016","narasimhan2019","wang2021eas","aadr_patterson2012","aadr_study2015","pagani2016","mallick2024aadr","aadr_bandyopadhyay2025","patterson2026_ladakh","aadr_harney2019","lazaridis2022","aadr_maier2023","aadr_liu2022_2","aadr_jeong2016","aadr_study2022_2","aadr_damgaard2018","aadr_v66"];
const T_ANC_PARENT: readonly string[] = ["Himalayan IA","Swat Valley IA","Medieval Gandhara & Ghaznavid","BMAC (Oxus Civilization)","Medieval North India","Indus Periphery (IVC)","Iranian Plateau BA"];
const T_ANC_SUB: readonly string[] = ["Himalayan Mustang IA (Mebrak / Samdzong)","Swat Historical (Saidu Sharif / Butkara)","Swat Protohistoric IA (Loebanr / Katelai)","Medieval Swat & Ghaznavid","BMAC (Gonur & Sappali)","Medieval Himalayan India (Roopkund / Himachal)","Indus Periphery (Shahr-i-Sokhta IVC)","Eastern Iranian Plateau BA"];
const T_DATE: readonly string[] = ["~800 BCE to 300 CE","~750 to 1450 CE","~3600 to 1200 BCE","~800 CE","~500 CE","~450 CE","~400 CE","~950 CE","~850 CE","~900 CE","~700 CE","~600 CE","~2550 BCE","~2750 BCE","~2250 BCE","~3050 BCE","~800 BCE","~1200 BCE","~700 BCE","~1400 BCE","~300 BCE","~150 BCE","~400 BCE","~50 BCE","~100 BCE","~1 CE","~1350 CE","~1100 CE","~600 BCE","~250 BCE","~350 BCE","~900 BCE","~950 BCE","~1100 BCE","~1000 BCE","~1050 BCE","~850 BCE","~750 BCE","~1150 CE","~1550 CE","~1200 CE","~2200 BCE","~2000 BCE","~1800 BCE","~1900 BCE","~2100 BCE","~2050 BCE","~1950 BCE","~2150 BCE","~3200 BCE","~3100 BCE","~3150 BCE","~2900 BCE","~3500 BCE","~2950 BCE","~3000 BCE","~2600 BCE","~1300 BCE","~1450 BCE","~1600 BCE","~1850 BCE","~1500 BCE","~1650 BCE","~1700 BCE"];
const T_PRESET: readonly string[] = ["south_asia_iron_age","south_asia_medieval","south_asia_bronze"];
const T_YSHARE: readonly Readonly<Record<string, number>>[] = [{"D1a-M174":1},{"H-M69":1},{"E-Other":1},{"R2-M479":1},{"J2a":1},{"O2-M122":1},{"J1":1},{"R1a-Z93":1},{"L-M20":1},{"Q":1},{"I2a2a-M223":1},{"C1-F3393":1},{"G2a":1},{"T":1}];

const MOD_VECTORS_B64 = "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";
const ANC_VECTORS_B64 = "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";

const MOD_TSV = `Adiyan_Kerala_(n=3)	0	0	0	10800	76300	3	0	xmod_adiyan_kerala
Arunthathiyar_(n=18)	1	0	0	11200	77500	18	0	x
Assamese_(n=1)	2	1	1	26200	92900		0	x
Assamese_Brahmin_(n=1)	2	1	1	26227	92975		0	x
Asur_(n=12)	3	2	2	23500	84300	12	0	x
Awadhi_Chitraguptavanshi_Kayastha_Srivastava_(n=5)	4	1	1	26800	81500	5	0	x
Awadhi_Dharkhar_(n=3)	4	1	1	26827	81575	3	0	x
Awadhi_Dusadh_(n=5)	4	1	1	26873	81534	5	0	x
Awadhi_Muslim_(n=2)	4	1	1	26875	81473	2	0	x
Awadhi_Pasi_(n=3)	4	1	1	26834	81427	3	0	x
Awadhi_Rajput_Baiswar_(n=5)	4	1	1	26773	81425	5	0	x
Bagheli_Chaurasia_(n=10)	5	1	1	24500	81300	10	0	x
Bagheli_Ghasiya_Uttar_Pradesh_(n=3)	5	1	1	27100	80900	3	0	x
Baiga_Madhya_Pradesh_(n=3)	5	0	0	23500	78400	3	0	x
Balochi_Iran_(n=5)	6	1	3	28500	65100	5	1	x
51~(n=17)	6	1	3	28527	65175	17	1	x
Balochi_Pakistan_(Siddi-Mixed)_(n=3)	6	1	3	28573	65134	3	1	x
Banjara_(Lambada)_Telangana_(n=5)	7	1	1	17800	79100	5	0	x
Banjara_(Lambada/Sugali)_Andhra_Pradesh_(n=4)	7	1	1	15900	79700	4	0	x
Bathudi_(n=7)	8	0	0	21800	86200	7	0	x
Beary_Mangalore_(n=6)	9	0	0	12900	74900	6	0	x
2~(n=90)	10	1	1	23700	89500	90	2	x
Bengali_Bangladesh_Brahmanbaria_(n=4)	10	1	1	23727	89575	4	2	x
Bengali_Bangladesh_Southeast_(n=7)	10	1	1	23773	89534	7	2	x
29~(n=23)	10	1	1	23775	89473	23	2	x
Bengali_Brahmin_West_Bengal_(n=21)	10	1	1	23500	88400	21	2	x
Bengali_India_(n=1)	10	1	1	23734	89427		2	x
Bharia_(n=9)	5	0	0	22400	78800	9	0	x
Bhil_Barela_Madhya_Pradesh_(n=3)	11	0	0	23527	78475	3	0	x
Bhil_Dungri_Garasia_(n=5)	11	0	0	22800	74300	5	0	x
Bhil_Gamit_(n=3)	11	0	0	22827	74375	3	0	x
Bhil_Gujarat_(n=8)	11	0	0	22800	71600	8	0	x
Bhil_Koli_Rathwa_(n=5)	11	0	0	22873	74334	5	0	x
Bhil_Tadvi_Bhil_Gujarat_(n=3)	11	0	0	22827	71675	3	0	x
Bhilala_Madhya_Pradesh_(n=3)	5	0	0	23573	78434	3	0	x
Bhojpuri_Bania_Gupta_(n=1)	12	1	1	25600	84000		0	x
Bhojpuri_Brahmin_(n=13)	12	1	1	25627	84075	13	0	x
Bhojpuri_Brahmin_Bhatt_(n=4)	12	1	1	25673	84034	4	0	x
Bhojpuri_Brahmin_Bhumihar_(n=8)	12	1	1	25675	83973	8	0	x
Bhojpuri_Brahmin_Saryupareen_(n=2)	12	1	1	25634	83927	2	0	x
Bhojpuri_Chamar_(n=8)	12	1	1	25573	83925	8	0	x
Bhojpuri_Dalit_(n=3)	12	1	1	25527	83966	3	0	x
Bhojpuri_Dharkar_(n=4)	12	1	1	25525	84027	4	0	x
Bhojpuri_Dhobi_(n=8)	12	1	1	25566	84073	8	0	x
Bhojpuri_Dusadh_(n=5)	12	1	1	25681	84096	5	0	x
Bhojpuri_Kshatriya_(n=5)	12	1	1	25725	84011	5	0	x
Bhojpuri_Kshatriya_Rajput_Durgvanshi_(n=4)	12	1	1	25696	83919	4	0	x
Bhojpuri_Kumhar_Uttar_Pradesh_(n=5)	12	1	1	27127	80975	5	0	x
Bhojpuri_Lohar_(n=3)	12	1	1	25611	83875	3	0	x
Bhojpuri_Muslim_Shia_(n=10)	12	1	1	25519	83904	10	0	x
Bhojpuri_Muslim_Sunni_Ansari_(n=5)	12	1	1	25475	83989	5	0	x
Bhojpuri_Nai_(n=4)	12	1	1	25504	84081	4	0	x
Bhojpuri_Teli_(n=1)	12	1	1	25589	84125		0	x
Bhojpuri_Yadav_Gwalvanshi_(n=3)	12	1	1	25747	84085	3	0	x
Bhumij_Jharkhand_(n=3)	3	2	2	22800	86400	3	0	x
Bhumij_Odisha_(n=11)	3	2	2	20500	84400	11	0	x
222~(n=6)	8	0	0	20500	82400	6	0	x
Bihari_Brahmin_Bhumihar_(n=13)	13	1	1	25600	85500	13	0	x
Bihari_Muslim_(n=4)	13	1	1	25627	85575	4	0	x
Bihari_Nishad_Sahni_(n=3)	13	1	1	25673	85534	3	0	x
Bihari_Teli_Sahu_(n=3)	13	1	1	25675	85473	3	0	x
Birhor_(n=23)	3	2	2	23800	85400	23	0	x
Birhor_Jharkhand_(n=4)	3	2	2	23827	85475	4	0	x
Bonda_(n=5)	8	2	2	18400	82200	5	0	x
26~(n=23)	6	1	3	29100	66600	23	1	x
Brahui_(Siddi-Mixed)_(n=2)	6	1	3	29127	66675	2	1	x
Braj_Jatav_(n=5)	4	1	1	27500	77700	5	0	x
Braj_Kurmi_(n=6)	4	1	1	27527	77775	6	0	x
Braj_Rajput_Madhya_Pradesh_(n=1)	4	1	1	23575	78373		0	x
Brokpa_(Minaro)_(n=5)	14	1	3	34600	76500	5	0	x
Bundeli_Lodhi_(n=11)	5	1	1	25400	78600	11	0	x
Bundeli_Manjhi_Madhya_Pradesh_(n=4)	5	1	1	23534	78327	4	0	x
Bundeli_Sonkar_(n=5)	5	1	1	25427	78675	5	0	x
Bundeli/Bagheli_Kurmi_Madhya_Pradesh_(n=4)	5	1	1	23473	78325	4	0	x
20~(n=20)	15	1	3	36300	74600	20	1	x
Chakkiliyan_(n=31)	1	0	0	11000	77600	31	0	x
Chanangi/Chaluvadi_Handigodu_(n=18)	9	0	0	13500	76500	18	0	x
Chaudhari_Gujarat_(n=4)	16	0	0	22873	71634	4	0	x
152~(n=3)	17	0	0	16100	78900	3	0	x
Chhattisgarhi_Brahmin_Tiwari_(n=16)	18	1	1	21300	81600	16	0	x
Chhattisgarhi_Rajput_Chauhan_(n=3)	18	1	1	21327	81675	3	0	x
Chhattisgarhi_Satnami_(n=6)	18	1	1	21373	81634	6	0	x
Cochin_Jew_(n=21)	0	1	1	9950	76260	21	0	x
Cochin_Jew_(Mizrahi-Mixed)_(n=2)	0	1	1	9977	76335	2	0	x
Dakhni_Muslim_Hyderabad_(n=3)	17	1	1	17400	78500	3	0	x
Dhurwa_Odisha_(n=1)	18	0	0	20527	84475		0	x
Didayi_Odisha_(n=3)	8	2	2	20573	84434	3	0	x
Dogra_Kashmir_(n=5)	19	1	3	34100	74800	5	0	x
Gadaba_Andhra_Pradesh_(n=1)	8	2	2	15927	79775		0	x
Garhwali_Brahmin_(n=2)	20	1	3	30300	78800	2	0	x
Garhwali_Rajput_(n=7)	20	1	3	30327	78875	7	0	x
Garo_(n=2)	21	2	2	25500	90500	2	0	x
Gawri_(n=1)	22	1	3	35500	72600		0	x
Gond_Chhattisgarh_(n=9)	23	0	0	21500	80500	9	0	x
Gond_Madhya_Pradesh_(n=36)	23	0	0	23427	78366	36	0	x
Gorait_Jharkhand_(n=9)	3	0	0	23000	85100	9	0	x
Gujar_Kashmir_(n=13)	24	1	3	34127	74875	13	0	x
Gujar_Khyber_Pakhtunkhwa_(n=16)	24	1	3	30500	76500	16	0	x
Gujar_Punjab_(n=9)	24	1	3	31100	74300	9	0	x
Gujar_Rajasthan_(n=16)	24	1	3	26900	73800	16	0	x
Gujarati_Bania_(n=1)	16	1	3	22875	71573		2	x
Gujarati_Brahmin_(n=18)	16	1	3	22834	71527	18	2	x
Gujarati_Brahmin_Audichya_(n=1)	16	1	3	22773	71525		2	x
Gujarati_Brahmin_Bardai_(n=2)	16	1	3	22727	71566	2	2	x
Gujarati_Brahmin_Nagar_(n=2)	16	1	3	22725	71627	2	2	x
Gujarati_Jat_(n=3)	16	1	3	22766	71673	3	2	x
Gujarati_Kanbi_(Patidar)_Patel_(n=1)	16	1	3	22881	71696		2	x
Gujarati_Koli_(n=1)	16	1	3	22925	71611		2	x
Gujarati_Koli_Patel_(n=8)	16	1	3	22896	71519	8	2	x
Gujarati_Lohana_(n=5)	16	1	3	22811	71475	5	2	x
Gujarati_Muslim_Ismaili_(n=1)	16	1	3	22719	71504		2	x
Gujarati_Muslim_Ismaili_Dawoodi_Bohra_(n=2)	16	1	3	22675	71589	2	2	x
Gujarati_Muslim_Nagori_(n=1)	16	1	3	22704	71681		2	x
Gujarati_Muslim_Sunni_Bharuchi_(n=4)	16	1	3	22789	71725	4	2	x
93~(n=5)	25	2	2	28300	84200	5	0	x
156~(n=17)	9	0	0	12600	76400	17	0	x
Halakki_Vokkaliga_(n=8)	9	0	0	14600	74400	8	0	x
Halba_Chhattisgarh_(n=5)	18	0	0	20500	81500	5	0	x
Haryanvi_Backward_Class_Kurukshetra_(n=3)	26	1	3	29100	76100	3	0	x
Haryanvi_Bania_(n=2)	26	1	3	29127	76175	2	0	x
Haryanvi_Bania_Agarwal_(n=36)	26	1	3	29173	76134	36	0	x
Haryanvi_Brahmin_(n=3)	26	1	3	29175	76073	3	0	x
Haryanvi_Chamar_(n=4)	26	1	3	29134	76027	4	0	x
Haryanvi_Jat_(n=16)	26	1	3	29073	76025	16	0	x
Haryanvi_Kamboj_(n=41)	26	1	3	29027	76066	41	0	x
Haryanvi_Rajput_(n=4)	26	1	3	29025	76127	4	0	x
Haryanvi_Scheduled_Caste_(n=4)	26	1	3	29066	76173	4	0	x
Himachali_Brahmin_Kangra_(n=2)	27	1	3	31800	77200	2	0	x
Himachali_Rajput_Mandi_(n=1)	27	1	3	31827	77275		0	x
Hindustani_Muslim_(n=1)	7	1	1	27500	79000		0	x
Hmar_(n=4)	28	2	2	24300	93200	4	0	x
Ho_Bihar_(n=3)	3	2	2	25600	85100	3	0	x
Ho_Jharkhand_(n=5)	3	2	2	22500	85800	5	0	x
Ho_Madhya_Pradesh_(n=18)	3	2	2	23425	78427	18	0	x
Ho_Odisha_(n=22)	3	2	2	20575	84373	22	0	x
Indian_South_(n=27)	7	1	1	22000	79000	27	0	x
Indo-Trinidadian_(n=3)	29	1	1	10500	-61300	3	0	x
32~(n=61)	1	0	0	11400	76900	61	0	x
35~(n=19)	30	2	2	12100	92700	19	3	x
Juang_(n=25)	8	2	2	21500	85500	25	0	x
17~(n=20)	0	0	0	10400	76700	20	0	x
15~(n=23)	6	1	3	35700	71700	23	1	x
Kanjar_Uttar_Pradesh_(n=13)	7	1	1	27173	80934	13	0	x
Kannadiga_Brahmin_Havyaka_(n=5)	9	0	0	14500	75800	5	0	x
Kannadiga_Brahmin_Karnataka_(n=1)	9	0	0	14600	75700		0	x
Kannadiga_Korama_(n=5)	9	0	0	14527	75875	5	0	x
Kannadiga_Kuruba_Karnataka_(n=5)	9	0	0	14627	75775	5	0	x
Kannadiga_Lingayat_Karnataka_(n=3)	9	0	0	14673	75734	3	0	x
Kannadiga_Lingayat_Tamil_Nadu_(n=5)	9	0	0	11100	78700	5	0	x
Kannadiga_North_Karnataka_(n=8)	9	0	0	14675	75673	8	0	x
Kannadiga_Scheduled_Caste_(n=5)	9	0	0	14573	75834	5	0	x
Kannauji_Brahmin_Kanyakubja_(n=4)	4	1	1	27100	79900	4	0	x
Kanwar_Chhattisgarh_(n=5)	18	0	0	22500	82800	5	0	x
Kashmiri_Muslim_(n=28)	31	1	3	34173	74834	28	0	x
Kashmiri_Muslim_Srinagar_(n=15)	31	1	3	34175	74773	15	0	x
200~(n=7)	31	1	3	34134	74727	7	0	x
Katkari_Gujarat_(n=5)	32	0	0	22947	71685	5	0	x
Kauravi_Bania_(n=6)	4	1	1	29000	77700	6	0	x
Kauravi_Chhipi_(n=2)	4	1	1	29027	77775	2	0	x
Kauravi_Gadaria_Pal_(n=4)	4	1	1	29073	77734	4	0	x
Kauravi_Jogi_(n=8)	4	1	1	29075	77673	8	0	x
Kauravi_Rajput_(n=2)	4	1	1	29034	77627	2	0	x
Kauravi_Syed_(n=4)	4	1	1	28973	77625	4	0	x
Kauravi_Tyagi_(n=1)	4	1	1	28927	77666		0	x
Kharia_Chhattisgarh_(n=13)	3	2	2	22600	84500	13	0	x
Kharwar_Chhattisgarh_(n=7)	3	0	0	24200	83800	7	0	x
Khas_Brahmin_(Bahun)_Nepal_(n=35)	25	1	3	28300	83000	35	0	x
Khas_Dalit_Damai_Nepal_(n=2)	25	1	3	28327	83075	2	0	x
Khas_Dalit_Nepal_(n=3)	25	1	3	28373	83034	3	0	x
Khas_Kshatriya_Chhetri_Nepal_(n=7)	25	1	3	28375	82973	7	0	x
Khasi_(n=3)	21	2	2	25500	91800	3	0	x
Khetran_(n=2)	6	1	3	30000	69500	2	0	x
Kho_(n=3)	33	1	3	35900	71800	3	0	x
Khoja_Sindh_(n=1)	16	1	3	25900	68500		0	x
Khond_(n=14)	8	0	0	20100	84000	14	0	x
Kisan_Odisha_(n=1)	8	0	0	20534	84327		0	x
Kodava_(Adivasi_Profile)_(n=16)	9	0	0	12400	75700	16	0	x
Kodava_(Forward_Caste_Profile)_(n=35)	9	0	0	12427	75775	35	0	x
Kodava_(Highly-Drifted_Forward_Caste_Profile)_(n=47)	9	0	0	12473	75734	47	0	x
4~(n=30)	6	1	3	35300	73200	30	0	x
Kol_Madhya_Pradesh_(n=5)	34	0	0	23466	78473	5	0	x
Kol_Uttar_Pradesh_(n=4)	34	0	0	27175	80873	4	0	x
Kolgha_(n=5)	16	0	0	20500	73200	5	0	x
Koli_Gujarat_(n=4)	35	1	1	22964	71556	4	0	x
Kom_(n=2)	28	2	2	24700	93800	2	0	x
Konda_Dora_(n=1)	36	0	0	18300	82800		0	x
Konda_Kummari_(n=19)	36	0	0	18327	82875	19	0	x
Konkani_Brahmin_Gaud_Saraswat_(n=2)	37	1	1	15400	74000	2	0	x
Konkani_Brahmin_Gaud_Saraswat_Karnataka_(n=3)	37	1	1	14634	75627	3	0	x
Konkani_Brahmin_Gaud_Saraswat_Telangana_(n=5)	37	1	1	17827	79175	5	0	x
Konkani_Christian_Catholic_(n=5)	37	1	1	15427	74075	5	0	x
Konkani_Christian_Catholic_Brahmin_(n=5)	37	1	1	15473	74034	5	0	x
Konkani_Christian_Catholic_Brahmin_Goa_(n=15)	37	1	1	15475	73973	15	0	x
Konkani_Christian_Catholic_Brahmin_Kumta_(n=10)	37	1	1	15434	73927	10	0	x
Konkani_Christian_Catholic_Brahmin_Mangalore_(n=7)	37	1	1	15373	73925	7	0	x
Konkani_Kunbi_Karnataka_(n=3)	37	1	1	14573	75625	3	0	x
Korku_Madhya_Pradesh_(n=2)	5	0	0	23581	78496	2	0	x
Korku_Mawasi_Chhattisgarh_(n=1)	5	0	0	21600	77300		0	x
Korku_Mawasi_Madhya_Pradesh_(n=5)	5	0	0	23625	78411	5	0	x
27~(n=18)	18	2	2	23200	83600	18	0	x
Kotwalia_Gujarat_(n=5)	16	0	0	22885	71453	5	0	x
Koya_Andhra_Pradesh_(n=9)	38	0	0	15973	79734	9	0	x
Kuki_(n=6)	28	2	2	24500	93700	6	0	x
Kumaoni_Brahmin_(n=8)	20	1	3	29600	79700	8	0	x
Kumaoni_Rajput_Thakur_(n=18)	20	1	3	29627	79775	18	0	x
Kumaoni_Scheduled_Caste_(n=2)	20	1	3	29673	79734	2	0	x
Kumaoni_Shilpkar_Tamta_(n=1)	20	1	3	29675	79673		0	x
Kurichiya_(n=5)	0	0	0	11700	76100	5	0	x
Kurichiya_Brahmin_(n=1)	0	0	0	11727	76175		0	x
Kurukh_(Oraon)_Bangladesh_(n=7)	3	0	0	23300	85000	7	0	x
Kurukh_(Oraon)_Jharkhand_(n=12)	3	0	0	23327	85075	12	0	x
Kurumba_Kerala_(n=5)	1	0	0	10827	76375	5	0	x
Kurumba_Tamil_Nadu_(n=2)	1	0	0	11127	78775	2	0	x
79~(n=10)	25	2	2	28100	82600	10	0	x
Kutchi_Jat_Muslim_(n=4)	16	1	3	23400	69800	4	0	x
Lohra_(n=5)	3	0	0	23100	85200	5	0	x
Madhesi_Brahmin_(n=1)	25	1	1	26700	85900		0	x
95~(n=17)	25	2	2	28100	83500	17	0	x
Mahali_Jharkhand_(n=5)	3	2	2	23500	86200	5	0	x
Mahali_Odisha_(n=19)	3	2	2	20473	84325	19	0	x
89~(n=5)	6	1	3	26000	63500	5	1	x
Makrani_(Siddi-Mixed)_(n=4)	6	1	3	26027	63575	4	1	x
Malayali_Brahmin_Nambudiri_(n=5)	0	0	0	10873	76334	5	0	x
Malayali_Christian_(n=2)	0	0	0	10875	76273	2	0	x
Malayali_Christian_Knanaya_(n=17)	0	0	0	10834	76227	17	0	x
Malayali_Christian_Nasrani_(n=18)	0	0	0	10773	76225	18	0	x
Malayali_Ezhava_(n=2)	0	0	0	10727	76266	2	0	x
Malayali_Muslim_Mappila_(n=4)	0	0	0	10725	76327	4	0	x
Malayali_Nair_(n=11)	0	0	0	10766	76373	11	0	x
Malayali_Nair_Maniyani_(n=2)	0	0	0	10881	76396	2	0	x
Malayali_Poduval_(n=4)	0	0	0	10925	76311	4	0	x
Malayali_Pulaya_Kerala_(n=2)	0	0	0	10896	76219	2	0	x
Malayali_Saliya_Kerala_(n=1)	0	0	0	10811	76175		0	x
Malayali_Thiyya_(n=4)	0	0	0	10719	76204	4	0	x
Malayali_Vishwakarma_(n=1)	0	0	0	10675	76289		0	x
Malayan_(n=6)	0	0	0	10600	76600	6	0	x
Manipuri_Brahmin_(n=20)	28	2	2	24800	93900	20	0	x
Manjhi_Jharkhand_(n=5)	3	0	0	24000	85500	5	0	x
Marathi_(n=7)	32	1	1	19500	75500	7	0	x
Marathi_Brahmin_Chitpavan_(n=1)	32	1	1	19527	75575		0	x
Marathi_Mahadev_Koli_(n=5)	32	1	1	19573	75534	5	0	x
Marathi_Maratha_Karnataka_(n=4)	32	1	1	14527	75666	4	0	x
Marathi_Sunar_(n=1)	32	1	1	19575	75473		0	x
Marathi_Yadav_Gawli_(n=1)	32	1	1	19534	75427		0	x
Meena_Rajasthan_(n=3)	39	1	1	26927	73875	3	0	x
Mizo_(n=112)	40	2	2	23700	92700	112	0	x
Mumbai_Jew_(n=6)	32	1	1	19100	72900	6	0	x
Munda_(n=5)	3	2	2	22900	85400	5	0	x
Naga_Chakhesang_(n=5)	41	2	2	26100	94500	5	0	x
Naga_India_(n=5)	41	2	2	26127	94575	5	0	x
Naga_Myanmar_(n=28)	41	2	2	26173	94534	28	0	x
Nagpuri_Tanti_Jharkhand_(n=2)	3	0	0	23300	85300	2	0	x
Narikuravar_(n=9)	1	1	1	12000	79200	9	0	x
80~(n=21)	25	2	2	27700	85300	21	0	x
Nihali_(n=1)	32	0	0	21500	76600		0	x
Nuristani_(n=4)	42	1	3	35300	70900	4	0	x
Nyishi_(n=7)	43	2	2	27400	93600	7	0	x
Odia_Khandayat_(n=1)	8	1	1	20500	85000		0	x
54~(n=40)	30	2	2	10700	92500	40	3	x
Ormur_(n=2)	44	1	3	32600	69800	2	0	x
Pahari_Jat_Muslim_(n=8)	24	1	3	32200	76000	8	0	x
Pahari_Mirpur_(n=2)	24	1	3	32227	76075	2	0	x
Pahari_Rajput_Muslim_Jammu_(n=3)	24	1	3	32273	76034	3	0	x
Paliyan_Tamil_Nadu_(n=95)	1	0	0	11173	78734	95	0	x
Panika_Jharkhand_(n=4)	5	0	0	23300	81500	4	0	x
Panika_Madhya_Pradesh_(n=6)	5	0	0	23596	78319	6	0	x
37~(n=16)	0	0	0	11600	76100	16	0	x
Parhaiya_Jharkhand_(n=5)	3	0	0	24000	84100	5	0	x
Pashayi_(n=2)	42	1	3	34900	70300	2	0	x
Pashtun_Afghanistan_Baghlan_(n=14)	45	1	3	33900	70500	14	1	x
Pashtun_Afghanistan_Kabul_(n=2)	45	1	3	33927	70575	2	1	x
Pashtun_Afghanistan_Kandahar_(n=2)	45	1	3	33973	70534	2	1	x
Pashtun_Afghanistan_Kunduz_(n=21)	45	1	3	33975	70473	21	1	x
170~(n=2)	45	1	3	33934	70427	2	1	x
Pashtun_Bettani_(n=7)	45	1	3	33873	70425	7	1	x
Pashtun_Durrani_(n=13)	45	1	3	33827	70466	13	1	x
Pashtun_Gandapur_(n=2)	45	1	3	33825	70527	2	1	x
Pashtun_Ghilji_(n=17)	45	1	3	33866	70573	17	1	x
Pashtun_Ghoryakhel_(n=5)	45	1	3	33981	70596	5	1	x
Pashtun_India_Madhya_Pradesh_(n=2)	45	1	3	34025	70511	2	1	x
Pashtun_India_Uttar_Pradesh_(n=5)	45	1	3	33996	70419	5	1	x
Pashtun_India_Uttarakhand_(n=1)	45	1	3	33911	70375		1	x
Pashtun_Jadun_(n=1)	45	1	3	33819	70404		1	x
Pashtun_Jafar_(n=1)	45	1	3	33775	70489		1	x
Pashtun_Kakakhel_(n=3)	45	1	3	33804	70581	3	1	x
Pashtun_Kakar_(n=1)	45	1	3	33889	70625		1	x
Pashtun_Karlani_(n=31)	45	1	3	34047	70585	31	1	x
Pashtun_Karlani_Uthmankhel_(n=31)	45	1	3	34064	70456	31	1	x
Pashtun_Kasabgar_Chamar_(n=1)	45	1	3	33985	70353		1	x
Pashtun_Kasabgar_Dum_(n=1)	45	1	3	33856	70336		1	x
Pashtun_Kasabgar_Ingar_(n=2)	45	1	3	33753	70415	2	1	x
Pashtun_Kasabgar_Julaha_(n=1)	45	1	3	33736	70544		1	x
Pashtun_Kasabgar_Kolal_(n=1)	45	1	3	33815	70647		1	x
Pashtun_Kasabgar_Nai_(n=1)	45	1	3	33944	70664		1	x
Pashtun_Kasabgar_Paracha_(n=1)	45	1	3	34112	70537		1	x
Pashtun_Kasabgar_Shah_Khel_(n=1)	45	1	3	34076	70376		1	x
Pashtun_Kasabgar_Teelyan_(n=1)	45	1	3	33937	70288		1	x
Pashtun_Kasabgar_Zargar_(n=2)	45	1	3	33776	70324	2	1	x
Pashtun_Kasi_(n=1)	45	1	3	33688	70463		1	x
Pashtun_Lodi_(n=12)	45	1	3	33724	70624	12	1	x
Pashtun_Mandokhel_(n=1)	45	1	3	33863	70712		1	x
Pashtun_Mashwani_(n=1)	45	1	3	34024	70676		1	x
Pashtun_Mohmand_(n=3)	45	1	3	34116	70461	3	1	x
Pashtun_Pakistan_Kurram_(n=8)	45	1	3	34025	70319	8	1	x
Pashtun_Rodhbari_(n=2)	45	1	3	33861	70284	2	1	x
Pashtun_Safi_(n=6)	45	1	3	33719	70375	6	1	x
Pashtun_Sakzai_(n=1)	45	1	3	33684	70539		1	x
Pashtun_Sherani_(n=1)	45	1	3	33775	70681		1	x
Pashtun_Shinwari_(n=2)	45	1	3	33939	70716	2	1	x
Pashtun_Syed_(n=2)	45	1	3	34081	70625	2	1	x
Pashtun_Tareen_(n=2)	45	1	3	34090	70389	2	1	x
6~(n=34)	45	1	3	33956	70287	34	1	x
3~(n=41)	45	1	3	33789	70310	41	1	x
Pattapu_Kapu_(n=5)	36	0	0	14400	80100	5	0	x
Porja_(n=3)	8	0	0	18600	82600	3	0	x
Poumai_Naga_Manipur_(n=3)	28	2	2	25400	94200	3	0	x
Punjabi_Arora_(n=5)	24	1	3	31300	74500	5	2	x
Punjabi_Awan_(n=8)	24	1	3	31327	74575	8	2	x
Punjabi_Bania_Gupta_(n=1)	24	1	3	31373	74534		2	x
Punjabi_Brahmin_(n=3)	24	1	3	31375	74473	3	2	x
Punjabi_Brahmin_Doaba_(n=1)	24	1	3	31334	74427		2	x
Punjabi_Brahmin_Malwa_(n=1)	24	1	3	31273	74425		2	x
Punjabi_Brahmin_Potohar_(n=1)	24	1	3	31227	74466		2	x
Punjabi_Chuhra_Christian_India_(n=2)	24	1	3	31225	74527	2	2	x
Punjabi_Dalit_Sikh_(n=14)	24	1	3	31266	74573	14	2	x
Punjabi_Hindu_India_(n=26)	24	1	3	31381	74596	26	2	x
Punjabi_Jat_Muslim_(n=12)	24	1	3	31425	74511	12	2	x
Punjabi_Jat_Sikh_(n=60)	24	1	3	31396	74419	60	2	x
Punjabi_Kamboj_Punjab_(n=6)	24	1	3	31127	74375	6	2	x
Punjabi_Kamboj_Rajasthan_(n=11)	24	1	3	26973	73834	11	2	x
Punjabi_Khatri_(n=22)	24	1	3	31311	74375	22	2	x
0~(n=39)	24	1	3	31219	74404	39	2	x
Punjabi_Lahore_(Dalit_Profile)_(n=42)	24	1	3	31175	74489	42	2	x
Punjabi_Lohar_Muslim_India_(n=1)	24	1	3	31204	74581		2	x
Punjabi_Lubana_Sikh_(n=3)	24	1	3	31289	74625	3	2	x
Punjabi_Maliar_(n=1)	24	1	3	31447	74585		2	x
Punjabi_Mughal_(n=2)	24	1	3	31464	74456	2	2	x
Punjabi_Muslim_India_(n=3)	24	1	3	31385	74353	3	2	x
Punjabi_Muslim_Pakistan_(n=2)	24	1	3	31256	74336	2	2	x
Punjabi_Nai_(n=1)	24	1	3	31153	74415		2	x
Punjabi_Rajput_(n=9)	24	1	3	31136	74544	9	2	x
Punjabi_Rajput_Potohar_(n=16)	24	1	3	31215	74647	16	2	x
Punjabi_Ramgarhia_Tarkhan_Sikh_(n=13)	24	1	3	31344	74664	13	2	x
Punjabi_Sikh_India_(n=47)	24	1	3	31512	74537	47	2	x
Punjabi_Syed_(n=3)	24	1	3	31476	74376	3	2	x
Punjabi_Tarkhan_Muslim_(n=1)	24	1	3	31337	74288		2	x
Rai_(n=5)	25	2	2	27200	86900	5	0	x
Rajasthani_Brahmin_(n=4)	39	1	3	26975	73773	4	0	x
Rajasthani_Brahmin_Pareek_(n=1)	39	1	3	26934	73727		0	x
Rajasthani_Jain_Bhilwara_(n=4)	39	1	3	26873	73725	4	0	x
Rajasthani_Jat_(n=5)	39	1	3	26827	73766	5	0	x
Rajasthani_Marwari_Silawat_Madhya_Pradesh_(n=3)	39	1	3	23511	78275	3	0	x
Rajasthani_Meghwal_(n=1)	39	1	3	26825	73827		0	x
Rajasthani_Oswal_Jain_Gujarat_(n=6)	39	1	3	22756	71436	6	0	x
Rajasthani_Rajput_(n=6)	39	1	3	26866	73873	6	0	x
Rajasthani_Yadav_(n=5)	39	1	3	26981	73896	5	0	x
Rajbanshi_West_Bengal_(n=15)	46	1	1	23527	88475	15	0	x
Relli_Andhra_Pradesh_(n=3)	36	0	0	15975	79673	3	0	x
Rohingya_(n=1)	47	1	1	21100	92300		0	x
Ror_(n=16)	26	1	3	29700	76900	16	0	x
Sahariya_Madhya_Pradesh_(n=8)	5	0	0	23419	78304	8	0	x
Sahariya_Uttar_Pradesh_(n=2)	5	0	0	27134	80827	2	0	x
Santhal_Bangladesh_(n=8)	3	2	2	24200	87200	8	0	x
Santhal_Jharkhand_(n=9)	3	2	2	24227	87275	9	0	x
Saraiki_Arain_(n=1)	6	1	3	30200	71500		0	x
Saraiki_Awan_(n=1)	6	1	3	30227	71575		0	x
Saraiki_Jat_(n=4)	6	1	3	30273	71534	4	0	x
Savara_(n=1)	8	2	2	19100	83900		0	x
142~(n=9)	6	1	3	25927	68575	9	1	x
Sindhi_(Siddi-Mixed)_(n=2)	6	1	3	25973	68534	2	1	x
Sindhi_Hindu_(n=1)	6	1	3	25975	68473		1	x
Sindhi_Lasi_(n=4)	6	1	3	25934	68427	4	1	x
Sinhalese_(n=16)	48	1	1	7500	80700	16	0	x
Sri_Lankan_(n=21)	48	1	1	7800	80700	21	2	x
Sumi_Naga_(n=3)	41	2	2	26000	94500	3	0	x
82~(n=8)	25	2	2	27900	85400	8	0	x
38~(n=20)	25	2	2	27927	85475	20	0	x
55~(n=11)	25	2	2	27973	85434	11	0	x
Tamil_Brahmin_Iyengar_(n=2)	1	0	0	11175	78673	2	2	x
Tamil_Brahmin_Iyer_Tamil_Nadu_(n=24)	1	0	0	11134	78627	24	2	x
Tamil_Brahmin_Tamil_Nadu_(n=17)	1	0	0	11073	78625	17	2	x
Tamil_Dalit_Tamil_Nadu_(n=13)	1	0	0	11027	78666	13	2	x
Tamil_Devendrakulathan_(n=4)	1	0	0	11025	78727	4	2	x
Tamil_Gounder_(n=2)	1	0	0	11066	78773	2	2	x
Tamil_Kuga_Vellalar_(n=4)	1	0	0	11181	78796	4	2	x
Tamil_Malai_Kuravar_(n=9)	1	0	0	11225	78711	9	2	x
Tamil_Malaiyali_(n=5)	1	0	0	11196	78619	5	2	x
Tamil_Mudaliar_Tamil_Nadu_(n=6)	1	0	0	11111	78575	6	2	x
Tamil_Mukkulathor_Agamudayar_(n=1)	1	0	0	11019	78604		2	x
Tamil_Mukkulathor_Kallar_(n=33)	1	0	0	10975	78689	33	2	x
Tamil_Mukkulathor_Kallar_Piramalai_(n=3)	1	0	0	11004	78781	3	2	x
Tamil_Muthuraja_(n=4)	1	0	0	11089	78825	4	2	x
Tamil_Nadu_Scheduled_Caste_(n=5)	1	0	0	11247	78785	5	2	x
Tamil_Pallan_(n=20)	1	0	0	11264	78656	20	2	x
Tamil_Paraiyar_(Adi_Dravida)_(n=10)	1	0	0	11185	78553	10	2	x
Tamil_Paravar_Tamil_Nadu_(n=6)	1	0	0	11056	78536	6	2	x
Tamil_Pillai_(n=1)	1	0	0	10953	78615		2	x
Tamil_Sri_Lanka_(n=101)	1	0	0	10936	78744	101	2	x
Tamil_Vanniyar_Tamil_Nadu_(n=1)	1	0	0	11015	78847		2	x
Tamil_Vellalar_(n=9)	1	0	0	11144	78864	9	2	x
Tamil_Yadav_Pondicherry_(n=15)	1	0	0	11312	78737	15	2	x
Tanoli_(n=3)	6	1	3	34300	73000	3	0	x
Telugu_Balija_(n=2)	38	0	0	16500	79500	2	2	x
Telugu_Bestha_(n=5)	38	0	0	16527	79575	5	2	x
Telugu_Brahmin_(n=2)	38	0	0	16573	79534	2	2	x
Telugu_Brahmin_Andhra_Pradesh_(n=27)	38	0	0	15934	79627	27	2	x
Telugu_Brahmin_Niyogi_(n=1)	38	0	0	16575	79473		2	x
Telugu_Brahmin_Vaidiki_(n=32)	38	0	0	16534	79427	32	2	x
Telugu_Budaga_Jangam_(n=4)	38	0	0	16473	79425	4	2	x
Telugu_Ediga_(n=3)	38	0	0	16427	79466	3	2	x
Telugu_Jew_(Bene_Ephraim)_(n=4)	38	0	0	16425	79527	4	2	x
Telugu_Kalinga_(n=5)	38	0	0	16466	79573	5	2	x
Telugu_Kamma_(n=5)	38	0	0	16581	79596	5	2	x
Telugu_Kapu_Andhra_Pradesh_(n=2)	38	0	0	15873	79625	2	2	x
Telugu_Kshatriya_Agnikula_(n=5)	38	0	0	16625	79511	5	2	x
Telugu_Madiga_Andhra_Pradesh_(n=17)	38	0	0	15827	79666	17	2	x
Telugu_Madiga_Dakkali_Andhra_Pradesh_(n=2)	38	0	0	15825	79727	2	2	x
Telugu_Mala_Andhra_Pradesh_(n=30)	38	0	0	15866	79773	30	2	x
Telugu_Medari_Andhra_Pradesh_(n=4)	38	0	0	15981	79796	4	2	x
Telugu_Muslim_Dudekula_(n=4)	38	0	0	16596	79419	4	2	x
Telugu_Naidu_Andhra_Pradesh_(n=10)	38	0	0	16025	79711	10	2	x
Telugu_Padmashali_Telangana_(n=5)	38	0	0	17873	79134	5	2	x
Telugu_Panta_Kapu_(n=18)	38	0	0	16511	79375	18	2	x
Telugu_Reddy_Andhra_Pradesh_(n=3)	38	0	0	15996	79619	3	2	x
Telugu_Reddy_Telangana_(n=9)	38	0	0	17875	79073	9	2	x
Telugu_Syed_(n=1)	38	0	0	16419	79404		2	x
Telugu_Velama_(n=4)	38	0	0	16375	79489	4	2	x
Telugu_Vishwakarma_Achary_(n=2)	38	0	0	16404	79581	2	2	x
Telugu_Vysya_Andhra_Pradesh_(n=43)	38	0	0	15911	79575	43	2	x
Telugu_Waddar_Andhra_Pradesh_(n=3)	38	0	0	15819	79604	3	2	x
Telugu_Waddar_Telangana_(n=4)	38	0	0	17834	79027	4	2	x
Telugu_Yadav_(n=2)	38	0	0	16489	79625	2	2	x
Toda_(n=2)	1	0	0	11400	76700	2	0	x
Torwali_(n=1)	22	1	3	35200	72600		0	x
28~(n=19)	49	2	2	23800	91500	19	0	x
Tripuri_Jamatia_(n=18)	49	2	2	23827	91575	18	0	x
Tripuri_Reang_(n=10)	49	2	2	23873	91534	10	0	x
Tulu_Brahmin_Karnataka_(n=5)	9	0	0	14525	75727	5	0	x
Tulu_Bunt_(n=2)	9	0	0	13000	75000	2	0	x
Ulladan_(n=22)	0	0	0	9600	76800	22	0	x
Uttar_Pradeshi_Jat_(n=2)	4	1	1	27000	80900	2	0	x
Uttar_Pradeshi_Jat_Hindu_(n=4)	4	1	1	27027	80975	4	0	x
Uttar_Pradeshi_Jat_Sikh_(n=1)	4	1	1	27073	80934		0	x
Warli_Maharashtra_(n=3)	32	0	0	19700	75700	3	0	x
Yanadi_(n=4)	36	0	0	14500	79900	4	0	x
Yerukala_(n=10)	36	0	0	15500	79300	10	0	x
Adiyan_CCMB_PL_12_d11	7	0	0	10850	76270		4
219~e3	7	0	0	10850	76270		4
219~e4	7	0	0	10850	76270		4
220~B7	7	1	3	26910	75790		4
220~B8	7	1	3	26910	75790		4
180~H2	7	1	3	26910	75790		4
180~H3	7	1	3	26910	75790		4
180~H6	7	1	3	26910	75790		4
102~D5	7	1	1	26850	80950		4
102~D6	7	1	1	26850	80950		4
102~D7	7	1	1	26850	80950		4
102~D8	7	1	1	26850	80950		4
102~D9	7	1	1	26850	80950		4
Aonaga_Aonaga_61_R2	7	2	2	25570	91890		4
Aonaga_Aonaga_66_R2	7	2	2	25570	91890		4
Aonaga_Aonaga_69_R2	7	2	2	25570	91890		4
Aonaga_Aonaga_70_R2	7	2	2	25570	91890		4
48~ARN001	6	1	3	33680	73050		4
48~ARN002	6	1	3	33680	73050		4
48~ARN003	6	1	3	33680	73050		4
48~ARN004	6	1	3	33680	73050		4
48~ARN005	6	1	3	33680	73050		4
48~ARN006	6	1	3	33680	73050		4
48~ARN007	6	1	3	33680	73050		4
48~ARN008	6	1	3	33680	73050		4
48~ARN009	6	1	3	33680	73050		4
48~ARN010	6	1	3	33680	73050		4
48~ARN011	6	1	3	33680	73050		4
48~ARN012	6	1	3	33680	73050		4
48~ARN013	6	1	3	33680	73050		4
48~ARN014	6	1	3	33680	73050		4
Arora_ARA001	7	1	3	30900	75850		4
Arora_ARA002	7	1	3	30900	75850		4
Arora_ARA003	7	1	3	30900	75850		4
Arora_ARA004	7	1	3	30900	75850		4
Asur_ASUR350	7	2	2	22570	86200		4
83~e5	7	2	2	22570	86200		4
83~e7	7	2	2	22570	86200		4
83~e9	7	2	2	22570	86200		4
83~f1	7	2	2	22570	86200		4
83~g2	7	2	2	22570	86200		4
83~g3	7	2	2	22570	86200		4
83~g4	7	2	2	22570	86200		4
146~A12	7	2	2	22570	86200		4
146~B1	7	2	2	22570	86200		4
146~B2	7	2	2	22570	86200		4
146~B3	7	2	2	22570	86200		4
Awan_Awan1	6	1	3	33680	73050		4
Awan_Awan2	6	1	3	33680	73050		4
Awan_Awan3	6	1	3	33680	73050		4
Awan_Awan4	6	1	3	33680	73050		4
Bahun_Ba48	25	2	2	27400	85300		5
Bahun_Bahun1	25	2	2	27400	85300		5
181~A5	25	2	2	27400	85300		5
181~A6	25	2	2	27400	85300		5
181~A7	25	2	2	27400	85300		5
Bahun_Brahmin_Nepal_stockplate6_H8	25	2	2	27400	85300		5
Baidya_West_Bengal_Baidya1	7	1	1	22570	86200		4
103~D10	7	1	1	26850	80950		4
103~D11	7	1	1	26850	80950		4
103~D12	7	1	1	26850	80950		4
103~E1	7	1	1	26850	80950		4
103~E2	7	1	1	26850	80950		4
Balija_BLJ001	7	0	0	16510	79500		4
51~HGDP00054	6	1	3	30500	66500		6
51~HGDP00062	6	1	3	30500	66500		6
51~HGDP00066	6	1	3	30500	66500		6
51~HGDP00072	6	1	3	30500	66500		6
51~HGDP00074	6	1	3	30500	66500		6
51~HGDP00078	6	1	3	30500	66500		6
51~HGDP00080	6	1	3	30500	66500		6
51~HGDP00086	6	1	3	30500	66500		6
51~HGDP00088	6	1	3	30500	66500		6
51~HGDP00090	6	1	3	30500	66500		6
51~HGDP00096	6	1	3	30500	66500		6
51~HGDP00098	6	1	3	30500	66500		6
62~B1	7	1	1	26850	80950		4
62~B10	7	1	1	26850	80950		4
62~B2	7	1	1	26850	80950		4
62~B3	7	1	1	26850	80950		4
62~B4	7	1	1	26850	80950		4
62~B5	7	1	1	26850	80950		4
62~B6	7	1	1	26850	80950		4
62~B7	7	1	1	26850	80950		4
62~B8	7	1	1	26850	80950		4
62~B9	7	1	1	26850	80950		4
11~B11	7	1	1	26850	80950		4
11~B12	7	1	1	26850	80950		4
11~B13	7	1	1	26850	80950		4
11~B15	7	1	1	26850	80950		4
11~B16	7	1	1	26850	80950		4
11~B17	7	1	1	26850	80950		4
11~B18	7	1	1	26850	80950		4
11~B19	7	1	1	26850	80950		4
11~B20	7	1	1	26850	80950		4
11~B21	7	1	1	26850	80950		4
11~B22	7	1	1	26850	80950		4
11~B23	7	1	1	26850	80950		4
11~B24	7	1	1	26850	80950		4
11~B26	7	1	1	26850	80950		4
11~B27	7	1	1	26850	80950		4
11~B28	7	1	1	26850	80950		4
11~B29	7	1	1	26850	80950		4
11~B30	7	1	1	26850	80950		4
11~B31	7	1	1	26850	80950		4
11~B32	7	1	1	26850	80950		4
11~B33	7	1	1	26850	80950		4
11~B34	7	1	1	26850	80950		4
11~B36	7	1	1	26850	80950		4
11~B38	7	1	1	26850	80950		4
11~B39	7	1	1	26850	80950		4
11~B40	7	1	1	26850	80950		4
221~G1	7	1	1	26910	75790		4
221~G5	7	1	1	26910	75790		4
182~23	7	1	1	26850	80950		4
182~24	7	1	1	26850	80950		4
182~25	7	1	1	26850	80950		4
104~F10	7	1	1	26850	80950		4
104~F11	7	1	1	26850	80950		4
104~F12	7	1	1	26850	80950		4
104~F9	7	1	1	26850	80950		4
104~G1	7	1	1	26850	80950		4
2~HG03007	50	1	1	23760	90390		7
2~HG03009	50	1	1	23760	90390		7
2~HG03012	50	1	1	23760	90390		7
2~HG03585	50	1	1	23760	90390		7
2~HG03589	50	1	1	23760	90390		7
2~HG03594	50	1	1	23760	90390		7
2~HG03595	50	1	1	23760	90390		7
2~HG03598	50	1	1	23760	90390		7
2~HG03603	50	1	1	23760	90390		7
2~HG03604	50	1	1	23760	90390		7
2~HG03793	50	1	1	23760	90390		7
2~HG03802	50	1	1	23760	90390		7
2~HG03805	50	1	1	23760	90390		7
2~HG03814	50	1	1	23760	90390		7
2~HG03817	50	1	1	23760	90390		7
2~HG03821	50	1	1	23760	90390		7
2~HG03908	50	1	1	23760	90390		7
2~HG03916	50	1	1	23760	90390		7
2~HG03922	50	1	1	23760	90390		7
2~HG03925	50	1	1	23760	90390		7
2~HG03926	50	1	1	23760	90390		7
2~HG03931	50	1	1	23760	90390		7
2~HG03937	50	1	1	23760	90390		7
2~HG04140	50	1	1	23760	90390		7
2~HG04153	50	1	1	23760	90390		7
2~HG04155	50	1	1	23760	90390		7
2~HG04158	50	1	1	23760	90390		7
2~HG04159	50	1	1	23760	90390		7
2~HG04162	50	1	1	23760	90390		7
2~HG04177	50	1	1	23760	90390		7
2~HG04180	50	1	1	23760	90390		7
2~HG04189	50	1	1	23760	90390		7
2~HG04194	50	1	1	23760	90390		7
84~ID019	50	1	1	23810	90410		4
84~ID020	50	1	1	23810	90410		4
84~ID028	50	1	1	23810	90410		4
84~ID029	50	1	1	23810	90410		4
84~ID030	50	1	1	23810	90410		4
84~ID031	50	1	1	23810	90410		4
84~ID038	50	1	1	23810	90410		4
29~ID001	50	1	1	23810	90410		4
29~ID002	50	1	1	23810	90410		4
29~ID003	50	1	1	23810	90410		4
29~ID004	50	1	1	23810	90410		4
29~ID005	50	1	1	23810	90410		4
29~ID006	50	1	1	23810	90410		4
29~ID007	50	1	1	23810	90410		4
29~ID008	50	1	1	23810	90410		4
29~ID009	50	1	1	23810	90410		4
29~ID010	50	1	1	23810	90410		4
29~ID011	50	1	1	23810	90410		4
29~ID012	50	1	1	23810	90410		4
29~ID013	50	1	1	23810	90410		4
29~ID014	50	1	1	23810	90410		4
29~ID015	50	1	1	23810	90410		4
29~ID016	50	1	1	23810	90410		4
29~ID017	50	1	1	23810	90410		4
Bhil_Gujarat_Bhil_100_R2	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_92_R1	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_94_R1	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_95_R1	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_97_R1	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_98_R1	7	1	1	22300	72600		4
Bhil_Gujarat_Bhil_99_R2	7	1	1	22300	72600		4
105~GU01	7	1	1	22300	72600		4
105~GU02	7	1	1	22300	72600		4
105~GU03	7	1	1	22300	72600		4
105~GU04	7	1	1	22300	72600		4
105~GU05	7	1	1	22300	72600		4
77~C10	7	1	1	22300	72600		4
77~C11	7	1	1	22300	72600		4
77~C9	7	1	1	22300	72600		4
77~D10	7	1	1	22300	72600		4
77~D11	7	1	1	22300	72600		4
77~D7	7	1	1	22300	72600		4
77~D8	7	1	1	22300	72600		4
77~D9	7	1	1	22300	72600		4
106~MP01	7	1	1	22720	78660		4
106~MP02	7	1	1	22720	78660		4
106~MP03	7	1	1	22720	78660		4
106~MP04	7	1	1	22720	78660		4
106~MP05	7	1	1	22720	78660		4
183~A10	7	1	1	22720	78660		4
183~A7	7	1	1	22720	78660		4
183~A8	7	1	1	22720	78660		4
147~BB001	7	1	1	26850	80950		4
147~BB002	7	1	1	26850	80950		4
147~BB003	7	1	1	26850	80950		4
147~BEUP001	7	1	1	26850	80950		4
107~JH01	7	2	2	22570	86200		4
107~JH02	7	2	2	22570	86200		4
107~JH03	7	2	2	22570	86200		4
107~JH04	7	2	2	22570	86200		4
107~JH05	7	2	2	22570	86200		4
Bhumij_Bhumij1	7	2	2	22570	86200		4
Bhumij_Bhumij2	7	2	2	22570	86200		4
222~D201	7	2	2	22570	86200		4
108~B10	7	2	2	22570	86200		4
108~B11	7	2	2	22570	86200		4
108~B7	7	2	2	22570	86200		4
108~B8	7	2	2	22570	86200		4
108~B9	7	2	2	22570	86200		4
148~F10	7	1	1	26850	80950		4
148~F11	7	1	1	26850	80950		4
148~F7	7	1	1	26850	80950		4
148~F8	7	1	1	26850	80950		4
57~19	7	2	2	22570	86200		4
57~21	7	2	2	22570	86200		4
57~23	7	2	2	22570	86200		4
57~24	7	2	2	22570	86200		4
57~25	7	2	2	22570	86200		4
57~27	7	2	2	22570	86200		4
57~28	7	2	2	22570	86200		4
57~30	7	2	2	22570	86200		4
57~31	7	2	2	22570	86200		4
57~33	7	2	2	22570	86200		4
57~34	7	2	2	22570	86200		4
Birhor_Birhor1	7	2	2	22570	86200		4
Birhor_Birhor2	7	2	2	22570	86200		4
Bonda_ORI34	7	2	2	22570	86200		4
Bonda_ORI35	7	2	2	22570	86200		4
Bonda_ORI36	7	2	2	22570	86200		4
78~c10	7	1	1	17680	83220		3
78~d10	7	1	1	17680	83220		3
78~d11	7	1	1	17680	83220		3
78~d7	7	1	1	17680	83220		3
78~d8	7	1	1	17680	83220		3
78~d9	7	1	1	17680	83220		3
78~e5	7	1	1	17680	83220		3
78~e6	7	1	1	17680	83220		3
184~100	7	1	1	17680	83220		3
184~101	7	1	1	17680	83220		3
184~96	7	1	1	17680	83220		3
Brahmin_Catholic_Goa_Konkani_Goan1	7	1	1	17680	83220		3
185~G4	7	1	1	17680	83220		3
185~G5	7	1	1	17680	83220		3
185~G6	7	1	1	17680	83220		3
109~c1	7	1	1	17680	83220		3
109~c9	7	1	1	17680	83220		3
109~d12	7	1	1	17680	83220		3
109~e2	7	1	1	17680	83220		3
109~e4	7	1	1	17680	83220		3
110~F5	7	1	1	17680	83220		3
110~F6	7	1	1	17680	83220		3
110~F7	7	1	1	17680	83220		3
110~F8	7	1	1	17680	83220		3
110~F9	7	1	1	17680	83220		3
223~c7	7	1	1	17680	83220		3
223~e1	7	1	1	17680	83220		3
111~F10	7	1	1	17680	83220		3
111~F11	7	1	1	17680	83220		3
111~G1	7	1	1	17680	83220		3
111~G2	7	1	1	17680	83220		3
111~G3	7	1	1	17680	83220		3
25~BGBardai001	7	1	1	17680	83220		3
25~BGBardai002	7	1	1	17680	83220		3
25~GBR-1	7	1	1	17680	83220		3
25~GBR-10	7	1	1	17680	83220		3
25~GBR-11	7	1	1	17680	83220		3
25~GBR-12	7	1	1	17680	83220		3
25~GBR-14	7	1	1	17680	83220		3
25~GBR-16	7	1	1	17680	83220		3
25~GBR-17	7	1	1	17680	83220		3
25~GBR-18	7	1	1	17680	83220		3
25~GBR-19	7	1	1	17680	83220		3
25~GBR-2	7	1	1	17680	83220		3
25~GBR-21	7	1	1	17680	83220		3
25~GBR-3	7	1	1	17680	83220		3
25~GBR-4	7	1	1	17680	83220		3
25~GBR-5	7	1	1	17680	83220		3
25~GBR-6	7	1	1	17680	83220		3
25~GBR-8	7	1	1	17680	83220		3
25~GBR-9	7	1	1	17680	83220		3
224~BGN001	7	1	1	17680	83220		3
224~BGN002	7	1	1	17680	83220		3
Brahmin_Haryana_stockplate3_E11	7	1	1	17680	83220		3
225~BHP001	7	1	1	17680	83220		3
225~BHP002	7	1	1	17680	83220		3
Brahmin_Jammu_Dogra_BJDogra001	7	1	1	17680	83220		3
Brahmin_Karnataka_BKTulu001	7	1	1	17680	83220		3
112~A12	7	1	1	17680	83220		3
112~B12	7	1	1	17680	83220		3
112~C12	7	1	1	17680	83220		3
112~D12	7	1	1	17680	83220		3
112~E12	7	1	1	17680	83220		3
186~CCMBX1	7	1	1	17680	83220		3
186~CCMBX2	7	1	1	17680	83220		3
186~CCMBX3	7	1	1	17680	83220		3
149~BKNambudiri001	7	1	1	17680	83220		3
149~BKNambudiri002	7	1	1	17680	83220		3
149~BKNambudiri003	7	1	1	17680	83220		3
149~BKNambudiri004	7	1	1	17680	83220		3
187~BMChitpavan02	7	1	1	17680	83220		3
187~BMDeshastha001	7	1	1	17680	83220		3
187~BMGaudSaraswat001	7	1	1	17680	83220		3
226~MP-1-1	7	1	1	17680	83220		3
226~MP-1-15	7	1	1	17680	83220		3
63~BR1-1	7	1	1	17680	83220		3
63~BR1-10	7	1	1	17680	83220		3
63~BR1-12	7	1	1	17680	83220		3
63~BR1-13	7	1	1	17680	83220		3
63~BR1-16	7	1	1	17680	83220		3
63~BR1-18	7	1	1	17680	83220		3
63~BR1-3	7	1	1	17680	83220		3
63~BR1-4	7	1	1	17680	83220		3
63~BR1-5	7	1	1	17680	83220		3
63~BR1-6	7	1	1	17680	83220		3
Brahmin_Punjab_PB016	7	1	1	17680	83220		3
Brahmin_Rajasthan_BR001	7	1	1	17680	83220		3
188~Iyengar001	7	1	1	17680	83220		3
188~Iyengar002	7	1	1	17680	83220		3
188~Iyengar003	7	1	1	17680	83220		3
19~IR-1-1	7	1	1	17680	83220		3
19~IR-1-10	7	1	1	17680	83220		3
19~IR-1-11	7	1	1	17680	83220		3
19~IR-1-12	7	1	1	17680	83220		3
19~IR-1-13	7	1	1	17680	83220		3
19~IR-1-14	7	1	1	17680	83220		3
19~IR-1-15	7	1	1	17680	83220		3
19~IR-1-17	7	1	1	17680	83220		3
19~IR-1-18	7	1	1	17680	83220		3
19~IR-1-19	7	1	1	17680	83220		3
19~IR-1-2	7	1	1	17680	83220		3
19~IR-1-20	7	1	1	17680	83220		3
19~IR-1-21	7	1	1	17680	83220		3
19~IR-1-22	7	1	1	17680	83220		3
19~IR-1-4	7	1	1	17680	83220		3
19~IR-1-5	7	1	1	17680	83220		3
19~IR-1-6	7	1	1	17680	83220		3
19~IR-1-7	7	1	1	17680	83220		3
19~IR-1-8	7	1	1	17680	83220		3
19~IR-1-9	7	1	1	17680	83220		3
227~SB001	7	1	1	17680	83220		3
227~SB003	7	1	1	17680	83220		3
228~Vaidik001	7	1	1	17680	83220		3
228~Vaidik002	7	1	1	17680	83220		3
229~Brahmin-1	7	1	1	17680	83220		3
229~Brahmin-2	7	1	1	17680	83220		3
7~e10	7	1	1	17680	83220		3
7~e11	7	1	1	17680	83220		3
7~e12	7	1	1	17680	83220		3
7~e7	7	1	1	17680	83220		3
7~e8	7	1	1	17680	83220		3
7~e9	7	1	1	17680	83220		3
7~f1	7	1	1	17680	83220		3
7~f10	7	1	1	17680	83220		3
7~f11	7	1	1	17680	83220		3
7~f12	7	1	1	17680	83220		3
7~f2	7	1	1	17680	83220		3
7~f3	7	1	1	17680	83220		3
7~f4	7	1	1	17680	83220		3
7~f5	7	1	1	17680	83220		3
7~f6	7	1	1	17680	83220		3
7~f7	7	1	1	17680	83220		3
7~f8	7	1	1	17680	83220		3
7~f9	7	1	1	17680	83220		3
7~g1	7	1	1	17680	83220		3
7~g10	7	1	1	17680	83220		3
7~g11	7	1	1	17680	83220		3
7~g12	7	1	1	17680	83220		3
7~g2	7	1	1	17680	83220		3
7~g3	7	1	1	17680	83220		3
7~g4	7	1	1	17680	83220		3
7~g5	7	1	1	17680	83220		3
7~g6	7	1	1	17680	83220		3
7~g7	7	1	1	17680	83220		3
7~g8	7	1	1	17680	83220		3
189~Saryupareen001	7	1	1	17680	83220		3
189~Saryupareen002	7	1	1	17680	83220		3
189~Saryupareen003	7	1	1	17680	83220		3
85~177e	7	1	1	17680	83220		3
85~BR008	7	1	1	17680	83220		3
85~BR052	7	1	1	17680	83220		3
85~BR084	7	1	1	17680	83220		3
85~BRG001	7	1	1	17680	83220		3
85~D238	7	1	1	17680	83220		3
Brahmin_Uttar_Pradesh_East_evo_9	7	1	1	17680	83220		3
85~Kanyakubj002	7	1	1	17680	83220		3
Brahmin_Uttar_Pradesh_East_stockplate16_C12	7	1	1	17680	83220		3
Brahmin_Uttar_Pradesh_East_stockplate8_H12	7	1	1	17680	83220		3
113~A1	7	1	1	17680	83220		3
113~A2	7	1	1	17680	83220		3
113~A3	7	1	1	17680	83220		3
113~A5	7	1	1	17680	83220		3
113~A7	7	1	1	17680	83220		3
190~BWUPGoswami001	7	1	1	17680	83220		3
190~BWUPKanyakubj001	7	1	1	17680	83220		3
190~BWUPKanyakubj002	7	1	1	17680	83220		3
Brahmin_Uttarakhand_Brahmin_Garhwal_H1	7	1	1	17680	83220		3
Brahmin_Uttarakhand_Brahmin_Kumaon_stockplate16_E5	7	1	1	17680	83220		3
114~F10	7	1	1	17680	83220		3
114~F12	7	1	1	17680	83220		3
114~G2	7	1	1	17680	83220		3
114~G3	7	1	1	17680	83220		3
114~G4	7	1	1	17680	83220		3
Brahmin_Uttarakhand_Brahmin_Kumaon001	7	1	1	17680	83220		3
30~1	7	1	1	17680	83220		3
30~10	7	1	1	17680	83220		3
30~11	7	1	1	17680	83220		3
30~12	7	1	1	17680	83220		3
30~13	7	1	1	17680	83220		3
30~14	7	1	1	17680	83220		3
30~15	7	1	1	17680	83220		3
30~16	7	1	1	17680	83220		3
30~18	7	1	1	17680	83220		3
30~19	7	1	1	17680	83220		3
30~2	7	1	1	17680	83220		3
30~20	7	1	1	17680	83220		3
30~3	7	1	1	17680	83220		3
30~4	7	1	1	17680	83220		3
30~6	7	1	1	17680	83220		3
30~7	7	1	1	17680	83220		3
30~8	7	1	1	17680	83220		3
30~9	7	1	1	17680	83220		3
26~HGDP00001	6	1	3	30500	66500		6
26~HGDP00003	6	1	3	30500	66500		6
26~HGDP00005	6	1	3	30500	66500		6
26~HGDP00007	6	1	3	30500	66500		6
26~HGDP00009	6	1	3	30500	66500		1
26~HGDP00011	6	1	3	30500	66500		6
26~HGDP00015	6	1	3	30500	66500		6
26~HGDP00017	6	1	3	30500	66500		6
26~HGDP00021	6	1	3	30500	66500		6
26~HGDP00023	6	1	3	30500	66500		6
26~HGDP00025	6	1	3	30500	66500		6
26~HGDP00031	6	1	3	30500	66500		6
26~HGDP00033	6	1	3	30500	66500		6
26~HGDP00035	6	1	3	30500	66500		6
26~HGDP00037	6	1	3	30500	66500		6
26~HGDP00039	6	1	3	30500	66500		6
26~HGDP00045	6	1	3	30500	66500		6
26~HGDP00049	6	1	3	30500	66500		6
52~a1	7	1	3	34150	77580		4
52~a10	7	1	3	34150	77580		4
52~a12	7	1	3	34150	77580		4
52~a2	7	1	3	34150	77580		4
52~a4	7	1	3	34150	77580		4
52~a5	7	1	3	34150	77580		4
52~a6	7	1	3	34150	77580		4
52~a7	7	1	3	34150	77580		4
52~a9	7	1	3	34150	77580		4
52~b3	7	1	3	34150	77580		4
52~b4	7	1	3	34150	77580		4
52~b5	7	1	3	34150	77580		4
52~b6	7	1	3	34150	77580		4
Brokpa_Minaro_Brokpa_JK_stockplate10_A1	7	1	3	34150	77580		4
150~H10	7	1	3	34150	77580		4
150~H11	7	1	3	34150	77580		4
150~H12	7	1	3	34150	77580		4
150~H9	7	1	3	34150	77580		4
53~A10	7	0	0	13340	75770		4
53~A11	7	0	0	13340	75770		4
53~B10	7	0	0	13340	75770		4
53~B11	7	0	0	13340	75770		4
53~D10	7	0	0	13340	75770		4
53~D9	7	0	0	13340	75770		4
53~E9	7	0	0	13340	75770		4
53~F10	7	0	0	13340	75770		4
53~F9	7	0	0	13340	75770		4
53~G10	7	0	0	13340	75770		4
53~G9	7	0	0	13340	75770		4
53~H10	7	0	0	13340	75770		4
53~H9	7	0	0	13340	75770		4
Bunt_KA001	7	0	0	13340	75770		4
Bunt_KA002	7	0	0	13340	75770		4
20~HGDP00336	6	1	3	36500	74000		6
20~HGDP00341	6	1	3	36500	74000		6
20~HGDP00346	6	1	3	36500	74000		6
20~HGDP00351	6	1	3	36500	74000		6
20~HGDP00356	6	1	3	36500	74000		6
20~HGDP00359	6	1	3	36500	74000		6
20~HGDP00371	6	1	3	36500	74000		6
20~HGDP00372	6	1	3	36500	74000		6
20~HGDP00388	6	1	3	36500	74000		6
20~HGDP00392	6	1	3	36500	74000		6
20~HGDP00402	6	1	3	36500	74000		6
20~HGDP00407	6	1	3	36500	74000		6
20~HGDP00417	6	1	3	36500	74000		6
20~HGDP00423	6	1	3	36500	74000		6
20~HGDP00428	6	1	3	36500	74000		6
20~HGDP00433	6	1	3	36500	74000		6
20~HGDP00438	6	1	3	36500	74000		6
20~HGDP00444	6	1	3	36500	74000		6
20~HGDP00445	6	1	3	36500	74000		6
13~55	7	0	0	10790	78700		4
13~56	7	0	0	10790	78700		4
13~58	7	0	0	10790	78700		4
13~59	7	0	0	10790	78700		4
13~60	7	0	0	10790	78700		4
13~61	7	0	0	10790	78700		4
13~62	7	0	0	10790	78700		4
13~63	7	0	0	10790	78700		4
13~65	7	0	0	10790	78700		4
13~66	7	0	0	10790	78700		4
13~67	7	0	0	10790	78700		4
13~68	7	0	0	10790	78700		4
13~70	7	0	0	10790	78700		4
13~71	7	0	0	10790	78700		4
13~72	7	0	0	10790	78700		4
13~73	7	0	0	10790	78700		4
13~74	7	0	0	10790	78700		4
13~76	7	0	0	10790	78700		4
13~77	7	0	0	10790	78700		4
13~78	7	0	0	10790	78700		4
13~79	7	0	0	10790	78700		4
13~80	7	0	0	10790	78700		4
13~81	7	0	0	10790	78700		4
115~C1	7	0	0	10790	78700		4
115~C2	7	0	0	10790	78700		4
115~C3	7	0	0	10790	78700		4
115~C4	7	0	0	10790	78700		4
115~C5	7	0	0	10790	78700		4
151~D6	7	1	1	26910	75790		4
151~D7	7	1	1	26910	75790		4
151~D8	7	1	1	26910	75790		4
151~D9	7	1	1	26910	75790		4
191~A259	7	1	1	26850	80950		4
191~A260	7	1	1	26850	80950		4
191~A261	7	1	1	26850	80950		4
230~41	7	1	1	26850	80950		4
230~42	7	1	1	26850	80950		4
116~JK01	7	2	2	34150	77580		4
116~JK02	7	2	2	34150	77580		4
116~JK03	7	2	2	34150	77580		4
116~JK04	7	2	2	34150	77580		4
116~JK05	7	2	2	34150	77580		4
Chauhan_OBC_Chhattisgarh_stockplate15_D5	7	1	1	22720	78660		4
231~B2	7	1	1	22720	78660		4
231~B3	7	1	1	22720	78660		4
64~114	7	1	1	26850	80950		4
64~115	7	1	1	26850	80950		4
64~116	7	1	1	26850	80950		4
64~117	7	1	1	26850	80950		4
64~118	7	1	1	26850	80950		4
64~119	7	1	1	26850	80950		4
64~120	7	1	1	26850	80950		4
64~121	7	1	1	26850	80950		4
64~122	7	1	1	26850	80950		4
64~123	7	1	1	26850	80950		4
Chenchu_Chenchu_31_R1	7	0	0	16510	79500		4
Chenchu_Chenchu_32_R1	7	0	0	16510	79500		4
Chenchu_Chenchu_33_R1	7	0	0	16510	79500		4
Chenchu_Chenchu_35_R1	7	0	0	16510	79500		4
Chenchu_Chenchu_37_R1	7	0	0	16510	79500		4
Chenchu_Chenchu_38_R1	7	0	0	16510	79500		4
152~CHEND85	7	0	0	16510	79500		4
152~CHEND90	7	0	0	16510	79500		4
152~CHEND95	7	0	0	16510	79500		4
Cochin_Jew_A_KuchinJew20551	7	1	1	9970	76280		0
Cochin_Jew_A_KuchinJew20622	7	1	1	9970	76280		0
192~KuchinJew20320	7	1	1	9970	76280		0
192~KuchinJew20851	7	1	1	9970	76280		0
192~KuchinJew30052	7	1	1	9970	76280		0
117~G4	7	0	0	13340	75770		4
117~G5	7	0	0	13340	75770		4
117~G6	7	0	0	13340	75770		4
117~G7	7	0	0	13340	75770		4
117~G8	7	0	0	13340	75770		4
Damai_Damai1	25	1	1	27710	85320		4
Damai_Damai2	25	1	1	27710	85320		4
Dharkar_DH001	7	1	1	26850	80950		4
Dharkar_HA029	7	1	1	26850	80950		4
Dharkar_HA037	7	1	1	26850	80950		4
Dusadh_A386	7	1	1	26850	80950		4
Dusadh_A388	7	1	1	26850	80950		4
Dusadh_A394	7	1	1	26850	80950		4
91~C11	7	0	0	10850	76270		4
91~D11	7	0	0	10850	76270		4
91~E11	7	0	0	10850	76270		4
91~F11	7	0	0	10850	76270		4
91~G11	7	0	0	10850	76270		4
91~H11	7	0	0	10850	76270		4
Ezhava_Ezhava1	7	0	0	10850	76270		4
Ezhava_Ezhava2	7	0	0	10850	76270		4
153~E10	7	1	3	22300	72600		4
153~E12	7	1	3	22300	72600		4
153~E8	7	1	3	22300	72600		4
153~E9	7	1	3	22300	72600		4
193~E5	7	1	1	22300	72600		4
193~E6	7	1	1	22300	72600		4
193~E7	7	1	1	22300	72600		4
118~F11	7	1	3	26910	75790		4
118~F12	7	1	3	26910	75790		4
118~G1	7	1	3	26910	75790		4
118~G2	7	1	3	26910	75790		4
118~G3	7	1	3	26910	75790		4
Garo_GA23	7	2	2	25570	91890		4
Garo_GA24	7	2	2	25570	91890		4
194~F10	7	0	0	13340	75770		4
194~F11	7	0	0	13340	75770		4
194~F9	7	0	0	13340	75770		4
154~A2	7	0	0	16510	79500		4
154~A3	7	0	0	16510	79500		4
154~A4	7	0	0	16510	79500		4
154~A5	7	0	0	16510	79500		4
49~02	7	0	0	22720	78660		4
49~03	7	0	0	22720	78660		4
49~05	7	0	0	22720	78660		4
49~07	7	0	0	22720	78660		4
49~08	7	0	0	22720	78660		4
49~09	7	0	0	22720	78660		4
49~20	7	0	0	22720	78660		4
49~23	7	0	0	22720	78660		4
49~24	7	0	0	22720	78660		4
49~26	7	0	0	22720	78660		4
49~27	7	0	0	22720	78660		4
49~29	7	0	0	22720	78660		4
49~30	7	0	0	22720	78660		4
49~31	7	0	0	22720	78660		4
Great_Andamanese_Great_Andamanese_11_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_12_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_13_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_14_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_15_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_17_R1	30	2	2	11740	92660		4
Great_Andamanese_Great_Andamanese_19_R1	30	2	2	11740	92660		4
Gujarati_Bharuch_Muslim_GBM001	7	1	3	22300	72600		4
21~NA20847	7	1	3	22300	72600		4
21~NA20849	7	1	3	22300	72600		4
21~NA20851	7	1	3	22300	72600		4
21~NA20853	7	1	3	22300	72600		4
21~NA20856	7	1	3	22300	72600		4
21~NA20861	7	1	3	22300	72600		4
21~NA20869	7	1	3	22300	72600		4
21~NA20871	7	1	3	22300	72600		4
21~NA20875	7	1	3	22300	72600		4
21~NA20876	7	1	3	22300	72600		4
21~NA20877	7	1	3	22300	72600		4
21~NA20888	7	1	3	22300	72600		4
21~NA20892	7	1	3	22300	72600		4
21~NA20896	7	1	3	22300	72600		4
21~NA20899	7	1	3	22300	72600		4
21~NA20909	7	1	3	22300	72600		4
21~NA20911	7	1	3	22300	72600		4
21~NA21086	7	1	3	22300	72600		4
21~NA21088	7	1	3	22300	72600		4
21~NA21089	7	1	3	22300	72600		4
Gujjar_Kashmir_CCMB_PL_2_h12	7	1	3	34080	74800		4
119~Gujjar1	7	1	3	34080	74800		4
119~Gujjar2	7	1	3	34080	74800		4
119~Gujjar3	7	1	3	34080	74800		4
119~Gujjar4	7	1	3	34080	74800		4
119~Gujjar5	7	1	3	34080	74800		4
155~H10	7	1	3	34080	74800		4
155~H11	7	1	3	34080	74800		4
155~H12	7	1	3	34080	74800		4
155~H9	7	1	3	34080	74800		4
Gujjar_Madhya_Pradesh_GMP_Gujjar1	7	1	3	22720	78660		4
92~Gujjar1	7	1	3	30900	75850		4
92~Gujjar2	7	1	3	30900	75850		4
92~Gujjar3	7	1	3	30900	75850		4
92~Gujjar4	7	1	3	30900	75850		4
92~Gujjar5	7	1	3	30900	75850		4
92~Gujjar6	7	1	3	30900	75850		4
41~G-117	7	1	3	26910	75790		4
41~GJ16	7	1	3	26910	75790		4
41~GJ17	7	1	3	26910	75790		4
41~GJ2	7	1	3	26910	75790		4
41~GJ20	7	1	3	26910	75790		4
41~GJ21	7	1	3	26910	75790		4
41~GJ24	7	1	3	26910	75790		4
41~GJ27	7	1	3	26910	75790		4
41~GJ30	7	1	3	26910	75790		4
41~GJ32	7	1	3	26910	75790		4
41~GJ33	7	1	3	26910	75790		4
41~GJ36	7	1	3	26910	75790		4
41~GJ37	7	1	3	26910	75790		4
41~GJ40	7	1	3	26910	75790		4
41~GJ42	7	1	3	26910	75790		4
41~GJ43	7	1	3	26910	75790		4
44~G-113	6	1	3	33680	73050		4
44~G-140	6	1	3	33680	73050		4
44~G-157	6	1	3	33680	73050		4
44~G-168	6	1	3	33680	73050		4
44~G-182	6	1	3	33680	73050		4
44~G-185	6	1	3	33680	73050		4
44~G-60	6	1	3	33680	73050		4
44~G-72	6	1	3	33680	73050		4
44~G-81	6	1	3	33680	73050		4
44~G-82	6	1	3	33680	73050		4
44~G-83	6	1	3	33680	73050		4
44~G-84	6	1	3	33680	73050		4
44~G-89	6	1	3	33680	73050		4
44~G-95	6	1	3	33680	73050		4
44~G-97	6	1	3	33680	73050		4
93~Gu18	25	2	2	27400	85300		5
93~Gu22	25	2	2	27400	85300		5
93~Gu24	25	2	2	27400	85300		5
93~Gu26	25	2	2	27400	85300		5
93~Gu27	25	2	2	27400	85300		5
156~HLKP241	7	0	0	16510	79500		4
156~HLKP243	7	0	0	16510	79500		4
156~HLKP245	7	0	0	16510	79500		4
195~a06	7	2	2	25570	91890		4
195~H02	7	2	2	25570	91890		4
195~H12	7	2	2	25570	91890		4
31~01	7	2	2	22570	86200		4
31~06	7	2	2	22570	86200		4
31~08	7	2	2	22570	86200		4
31~17	7	2	2	22570	86200		4
31~18	7	2	2	22570	86200		4
31~21	7	2	2	22570	86200		4
31~34	7	2	2	22570	86200		4
31~35	7	2	2	22570	86200		4
31~36	7	2	2	22570	86200		4
31~38	7	2	2	22570	86200		4
31~39	7	2	2	22570	86200		4
31~42	7	2	2	22570	86200		4
31~44	7	2	2	22570	86200		4
31~45	7	2	2	22570	86200		4
31~47	7	2	2	22570	86200		4
31~48	7	2	2	22570	86200		4
31~54	7	2	2	22570	86200		4
31~55	7	2	2	22570	86200		4
Ho_HO446	7	2	2	22570	86200		4
Ho_HO470	7	2	2	22570	86200		4
Ho_HO480	7	2	2	22570	86200		4
32~IL-1	7	0	0	13500	80000		3
32~IL-18	7	0	0	13500	80000		3
32~IL-22	7	0	0	13500	80000		3
32~IL-24	7	0	0	13500	80000		3
32~IL-25	7	0	0	13500	80000		3
32~IL-26	7	0	0	13500	80000		3
32~IL-27	7	0	0	13500	80000		3
32~IL-29	7	0	0	13500	80000		3
32~IL-3	7	0	0	13500	80000		3
32~IL-30	7	0	0	13500	80000		3
32~IL-31	7	0	0	13500	80000		3
32~IL-33	7	0	0	13500	80000		3
32~IL-34	7	0	0	13500	80000		3
32~IL-35	7	0	0	13500	80000		3
32~IL-7	7	0	0	13500	80000		3
32~IL-8	7	0	0	13500	80000		3
32~IL-9	7	0	0	13500	80000		3
33~01	7	2	2	25570	91890		4
33~03	7	2	2	25570	91890		4
33~05	7	2	2	25570	91890		4
33~06	7	2	2	25570	91890		4
33~07	7	2	2	25570	91890		4
33~09	7	2	2	25570	91890		4
33~10	7	2	2	25570	91890		4
33~11	7	2	2	25570	91890		4
33~12	7	2	2	25570	91890		4
33~13	7	2	2	25570	91890		4
33~15	7	2	2	25570	91890		4
33~16	7	2	2	25570	91890		4
33~17	7	2	2	25570	91890		4
33~19	7	2	2	25570	91890		4
33~20	7	2	2	25570	91890		4
33~21	7	2	2	25570	91890		4
33~23	7	2	2	25570	91890		4
33~24	7	2	2	25570	91890		4
121~JLB001	6	1	3	33680	73050		4
121~JLB002	6	1	3	33680	73050		4
121~JLB003	6	1	3	33680	73050		4
121~JLB004	6	1	3	33680	73050		4
121~JLB005	6	1	3	33680	73050		4
35~JW-10	30	2	2	11740	92660		4
35~JW-14	30	2	2	11740	92660		4
35~JW-2	30	2	2	11740	92660		4
35~JW-23	30	2	2	11740	92660		4
35~JW-24	30	2	2	11740	92660		4
35~JW-26	30	2	2	11740	92660		4
35~JW-27	30	2	2	11740	92660		4
35~JW-32	30	2	2	11740	92660		4
35~JW-39	30	2	2	11740	92660		4
35~JW-5	30	2	2	11740	92660		4
35~JW-53	30	2	2	11740	92660		4
35~JW-54	30	2	2	11740	92660		4
35~JW-60	30	2	2	11740	92660		4
35~JW-61	30	2	2	11740	92660		4
35~JW-7	30	2	2	11740	92660		4
35~JW-9	30	2	2	11740	92660		4
Jat_Haryana_Jatt_Jt2	7	1	3	26910	75790		4
Jat_Haryana_JH001	7	1	3	26910	75790		4
196~JatPak1	6	1	3	33680	73050		4
196~JatPak2	6	1	3	33680	73050		4
196~JatPak3	6	1	3	33680	73050		4
42~PJ001	7	1	3	30900	75850		4
42~PJ002	7	1	3	30900	75850		4
42~PJ003	7	1	3	30900	75850		4
42~PJ004	7	1	3	30900	75850		4
42~PJ005	7	1	3	30900	75850		4
42~PJ006	7	1	3	30900	75850		4
42~PJ007	7	1	3	30900	75850		4
42~PJ008	7	1	3	30900	75850		4
42~PJ009	7	1	3	30900	75850		4
42~PJ010	7	1	3	30900	75850		4
42~PJ011	7	1	3	30900	75850		4
42~PJ012	7	1	3	30900	75850		4
42~PJ013	7	1	3	30900	75850		4
42~PJ014	7	1	3	30900	75850		4
42~PJ015	7	1	3	30900	75850		4
42~PJ016	7	1	3	30900	75850		4
Jat_Uttar_Pradesh_West_Braj_Jat001	7	1	3	26850	80950		4
232~WUP1	7	1	3	26850	80950		4
232~WUP2	7	1	3	26850	80950		4
Jatav_Uttar_Pradesh_stockplate16_C11	7	1	1	26850	80950		4
157~C4	7	1	1	26850	80950		4
157~C5	7	1	1	26850	80950		4
157~C7	7	1	1	26850	80950		4
157~C8	7	1	1	26850	80950		4
16~182	7	2	2	22570	86200		4
16~184	7	2	2	22570	86200		4
16~185	7	2	2	22570	86200		4
16~186	7	2	2	22570	86200		4
16~188	7	2	2	22570	86200		4
16~189	7	2	2	22570	86200		4
16~190	7	2	2	22570	86200		4
16~192	7	2	2	22570	86200		4
16~193	7	2	2	22570	86200		4
16~194	7	2	2	22570	86200		4
16~195	7	2	2	22570	86200		4
16~196	7	2	2	22570	86200		4
16~197	7	2	2	22570	86200		4
16~198	7	2	2	22570	86200		4
16~199	7	2	2	22570	86200		4
16~200	7	2	2	22570	86200		4
16~201	7	2	2	22570	86200		4
16~203	7	2	2	22570	86200		4
16~204	7	2	2	22570	86200		4
16~208	7	2	2	22570	86200		4
16~210	7	2	2	22570	86200		4
Juang_JUANA48	7	2	2	22570	86200		4
233~C4	7	2	2	22570	86200		4
233~C5	7	2	2	22570	86200		4
197~B4	7	2	2	22570	86200		4
197~B5	7	2	2	22570	86200		4
197~B6	7	2	2	22570	86200		4
17~KA-10	7	0	0	10850	76270		4
17~KA-12	7	0	0	10850	76270		4
17~KA-15	7	0	0	10850	76270		4
17~KA-17	7	0	0	10850	76270		4
17~KA-18	7	0	0	10850	76270		4
17~KA-23	7	0	0	10850	76270		4
17~KA-24	7	0	0	10850	76270		4
17~KA-25	7	0	0	10850	76270		4
17~KA-26	7	0	0	10850	76270		4
17~KA-27	7	0	0	10850	76270		4
17~KA-28	7	0	0	10850	76270		4
17~KA-3	7	0	0	10850	76270		4
17~KA-32	7	0	0	10850	76270		4
17~KA-34	7	0	0	10850	76270		4
17~KA-38	7	0	0	10850	76270		4
17~KA-39	7	0	0	10850	76270		4
17~KA-4	7	0	0	10850	76270		4
17~KA-5	7	0	0	10850	76270		4
17~KA-8	7	0	0	10850	76270		4
17~KA-9	7	0	0	10850	76270		4
15~HGDP00274	6	1	3	35990	71500		1
15~HGDP00277	6	1	3	35990	71500		6
15~HGDP00281	6	1	3	35990	71500		6
15~HGDP00285	6	1	3	35990	71500		6
15~HGDP00286	6	1	3	35990	71500		6
15~HGDP00288	6	1	3	35990	71500		6
15~HGDP00290	6	1	3	35990	71500		6
15~HGDP00298	6	1	3	35990	71500		6
15~HGDP00302	6	1	3	35990	71500		6
15~HGDP00304	6	1	3	35990	71500		1
15~HGDP00307	6	1	3	35990	71500		6
15~HGDP00309	6	1	3	35990	71500		1
15~HGDP00311	6	1	3	35990	71500		6
15~HGDP00313	6	1	3	35990	71500		6
15~HGDP00315	6	1	3	35990	71500		6
15~HGDP00319	6	1	3	35990	71500		6
15~HGDP00323	6	1	3	35990	71500		6
15~HGDP00326	6	1	3	35990	71500		1
15~HGDP00328	6	1	3	35990	71500		6
15~HGDP00330	6	1	3	35990	71500		6
15~Kalash1	6	1	3	35990	71500		6
12~215	7	0	0	10790	78700		4
12~217	7	0	0	10790	78700		4
12~222	7	0	0	10790	78700		4
12~223	7	0	0	10790	78700		4
12~224	7	0	0	10790	78700		4
12~225	7	0	0	10790	78700		4
12~226	7	0	0	10790	78700		4
12~227	7	0	0	10790	78700		4
12~228	7	0	0	10790	78700		4
12~229	7	0	0	10790	78700		4
12~230	7	0	0	10790	78700		4
12~231	7	0	0	10790	78700		4
12~232	7	0	0	10790	78700		4
12~233	7	0	0	10790	78700		4
12~234	7	0	0	10790	78700		4
12~235	7	0	0	10790	78700		4
12~236	7	0	0	10790	78700		4
12~237	7	0	0	10790	78700		4
12~238	7	0	0	10790	78700		4
12~239	7	0	0	10790	78700		4
12~240	7	0	0	10790	78700		4
12~242	7	0	0	10790	78700		4
12~243	7	0	0	10790	78700		4
12~245	7	0	0	10790	78700		4
12~246	7	0	0	10790	78700		4
12~247	7	0	0	10790	78700		4
158~C1	7	0	0	10790	78700		4
158~C2	7	0	0	10790	78700		4
158~C3	7	0	0	10790	78700		4
158~C4	7	0	0	10790	78700		4
Kallar_stockplate8_F2	7	0	0	10790	78700		4
58~02	7	1	3	30900	75850		4
58~03	7	1	3	30900	75850		4
58~05	7	1	3	30900	75850		4
58~06	7	1	3	30900	75850		4
58~09	7	1	3	30900	75850		4
58~12	7	1	3	30900	75850		4
58~27	7	1	3	30900	75850		4
58~28	7	1	3	30900	75850		4
58~29	7	1	3	30900	75850		4
58~31	7	1	3	30900	75850		4
58~32	7	1	3	30900	75850		4
Kamma_KM001	7	0	0	16510	79500		4
Kamma_KM002	7	0	0	16510	79500		4
198~33	7	1	1	26850	80950		4
198~34	7	1	1	26850	80950		4
198~35	7	1	1	26850	80950		4
Kanjar_Uttar_Pradesh_stockplate16_D3	7	1	1	26850	80950		4
87~H10	7	1	1	26850	80950		4
87~H2	7	1	1	26850	80950		4
87~H3	7	1	1	26850	80950		4
87~H6	7	1	1	26850	80950		4
87~H7	7	1	1	26850	80950		4
87~H8	7	1	1	26850	80950		4
87~H9	7	1	1	26850	80950		4
94~T114	7	0	0	13340	75770		4
94~T156	7	0	0	13340	75770		4
94~T165	7	0	0	13340	75770		4
94~T169	7	0	0	13340	75770		4
94~T178	7	0	0	13340	75770		4
94~T223	7	0	0	13340	75770		4
199~KIM001	7	1	3	34080	74800		4
199~KIM002	7	1	3	34080	74800		4
199~KIM003	7	1	3	34080	74800		4
159~E3	7	1	3	34080	74800		4
159~E4	7	1	3	34080	74800		4
159~E5	7	1	3	34080	74800		4
159~E6	7	1	3	34080	74800		4
160~A10	7	1	3	34080	74800		4
160~A11	7	1	3	34080	74800		4
160~A7	7	1	3	34080	74800		4
160~A8	7	1	3	34080	74800		4
Kashmiri_Pandit_BR_Kashmiri_Pandit-1	7	1	3	34080	74800		4
200~KP001	7	1	3	34080	74800		4
200~KP002	7	1	3	34080	74800		4
65~JK1F	7	1	3	34080	74800		4
65~JK1M	7	1	3	34080	74800		4
65~JK2F	7	1	3	34080	74800		4
65~JK2M	7	1	3	34080	74800		4
65~JK3F	7	1	3	34080	74800		4
65~JK3M	7	1	3	34080	74800		4
65~JK4F	7	1	3	34080	74800		4
65~JK4M	7	1	3	34080	74800		4
65~JK5F	7	1	3	34080	74800		4
65~JK5M	7	1	3	34080	74800		4
Kayastha_East_UP/Bihar_Bihar_Kayastha001	7	1	1	26850	80950		4
Kayastha_East_UP/Bihar_Srivastava_EastUP_198_R2	7	1	1	26850	80950		4
Kayastha_East_UP/Bihar_Srivastava_EastUP_stockplate13_E11	7	1	1	26850	80950		4
Kayastha_East_UP/Bihar_Srivastava_EastUP_stockplate16_D6	7	1	1	26850	80950		4
Kharia_Kharia_81_R1	7	2	2	22570	86200		4
Kharia_Kharia_82_R1	7	2	2	22570	86200		4
Kharia_Kharia_83_R1	7	2	2	22570	86200		4
Kharia_Kharia_88_R1	7	2	2	22570	86200		4
Kharia_Kharia_89_R2	7	2	2	22570	86200		4
Kharia_Kharia_90_R2	7	2	2	22570	86200		4
201~D11	7	2	2	25570	91890		4
201~D12	7	2	2	25570	91890		4
201~E1	7	2	2	25570	91890		4
36~K-107	7	1	3	30900	75850		4
36~K-126	7	1	3	30900	75850		4
36~K-3	7	1	3	30900	75850		4
36~K-34	7	1	3	30900	75850		4
36~K-36	7	1	3	30900	75850		4
36~K-42	7	1	3	30900	75850		4
36~K-45	7	1	3	30900	75850		4
36~K-48	7	1	3	30900	75850		4
36~K-50	7	1	3	30900	75850		4
36~K-56	7	1	3	30900	75850		4
36~K-57	7	1	3	30900	75850		4
36~K-69	7	1	3	30900	75850		4
36~K-71	7	1	3	30900	75850		4
36~K-72	7	1	3	30900	75850		4
36~K-78	7	1	3	30900	75850		4
36~K-84	7	1	3	30900	75850		4
36~K-86	7	1	3	30900	75850		4
50~Knanaya1	7	0	0	10850	76270		4
50~Knanaya10	7	0	0	10850	76270		4
50~Knanaya11	7	0	0	10850	76270		4
50~Knanaya12	7	0	0	10850	76270		4
50~Knanaya13	7	0	0	10850	76270		4
50~Knanaya14	7	0	0	10850	76270		4
50~Knanaya2	7	0	0	10850	76270		4
50~Knanaya3	7	0	0	10850	76270		4
50~Knanaya4	7	0	0	10850	76270		4
50~Knanaya5	7	0	0	10850	76270		4
50~Knanaya6	7	0	0	10850	76270		4
50~Knanaya7	7	0	0	10850	76270		4
50~Knanaya8	7	0	0	10850	76270		4
50~Knanaya9	7	0	0	10850	76270		4
4~K-122	6	1	3	33680	73050		4
4~K-124	6	1	3	33680	73050		4
4~K-126	6	1	3	33680	73050		4
4~K-128	6	1	3	33680	73050		4
4~K-130	6	1	3	33680	73050		4
4~K-134	6	1	3	33680	73050		4
4~K-141	6	1	3	33680	73050		4
4~K-144	6	1	3	33680	73050		4
4~K-146	6	1	3	33680	73050		4
4~K-152	6	1	3	33680	73050		4
4~K-162	6	1	3	33680	73050		4
4~K-175	6	1	3	33680	73050		4
4~K-20	6	1	3	33680	73050		4
4~K-208	6	1	3	33680	73050		4
4~K-222	6	1	3	33680	73050		4
4~K-230	6	1	3	33680	73050		4
4~K-242	6	1	3	33680	73050		4
4~K-245	6	1	3	33680	73050		4
4~K-264	6	1	3	33680	73050		4
4~K-274	6	1	3	33680	73050		4
4~K-275	6	1	3	33680	73050		4
4~K-284	6	1	3	33680	73050		4
4~K-286	6	1	3	33680	73050		4
4~K-288	6	1	3	33680	73050		4
4~K-290	6	1	3	33680	73050		4
4~K-291	6	1	3	33680	73050		4
4~K-293	6	1	3	33680	73050		4
4~K-295	6	1	3	33680	73050		4
4~K-296	6	1	3	33680	73050		4
4~K-310	6	1	3	33680	73050		4
Kol_288	7	1	1	26850	80950		4
Kol_296e	7	1	1	26850	80950		4
Kol_298k	7	1	1	26850	80950		4
Koli_Gujarat_stockplate15_E3	7	1	1	22300	72600		4
202~D2	7	1	1	22300	72600		4
202~D4	7	1	1	22300	72600		4
202~D5	7	1	1	22300	72600		4
122~TN01	7	0	0	10790	78700		4
122~TN02	7	0	0	10790	78700		4
122~TN03	7	0	0	10790	78700		4
122~TN04	7	0	0	10790	78700		4
122~TN05	7	0	0	10790	78700		4
234~D10	7	0	0	10790	78700		4
234~D12	7	0	0	10790	78700		4
235~KC001	7	1	1	19080	73850		4
235~KC002	7	1	1	19080	73850		4
Konkani_Christian_A_29720	7	1	1	19080	73850		4
123~12701	7	1	1	19080	73850		4
123~8740	7	1	1	19080	73850		4
123~9217	7	1	1	19080	73850		4
123~9364	7	1	1	19080	73850		4
123~9615	7	1	1	19080	73850		4
203~MH01	7	2	2	22720	78660		4
203~MH02	7	2	2	22720	78660		4
203~MH05	7	2	2	22720	78660		4
Korku_KORK_MH03	7	2	2	22720	78660		4
27~KO-01	7	2	2	22570	86200		4
27~KO-03	7	2	2	22570	86200		4
27~KO-07	7	2	2	22570	86200		4
27~KO-08	7	2	2	22570	86200		4
27~KO-11	7	2	2	22570	86200		4
27~KO-12	7	2	2	22570	86200		4
27~KO-13	7	2	2	22570	86200		4
27~KO-14	7	2	2	22570	86200		4
27~KO-18	7	2	2	22570	86200		4
27~KO-20	7	2	2	22570	86200		4
27~KO-21	7	2	2	22570	86200		4
27~KO-24	7	2	2	22570	86200		4
27~KO-25	7	2	2	22570	86200		4
27~KO-26	7	2	2	22570	86200		4
27~KO-27	7	2	2	22570	86200		4
27~KO-29	7	2	2	22570	86200		4
27~KO-31	7	2	2	22570	86200		4
27~KO-33	7	2	2	22570	86200		4
236~Nepal001	25	1	1	27710	85320		4
236~Nepal002	25	1	1	27710	85320		4
124~198	7	1	1	26850	80950		4
124~199e	7	1	1	26850	80950		4
124~KEUP001	7	1	1	26850	80950		4
124~KEUP002	7	1	1	26850	80950		4
124~KEUP003	7	1	1	26850	80950		4
71~UP1M	7	1	1	26850	80950		4
71~UP2F	7	1	1	26850	80950		4
71~UP2M	7	1	1	26850	80950		4
71~UP3F	7	1	1	26850	80950		4
71~UP3M	7	1	1	26850	80950		4
71~UP4F	7	1	1	26850	80950		4
71~UP4M	7	1	1	26850	80950		4
71~UP5F	7	1	1	26850	80950		4
71~UP5M	7	1	1	26850	80950		4
161~G2	7	1	1	26850	80950		4
161~G3	7	1	1	26850	80950		4
161~G4	7	1	1	26850	80950		4
161~G6	7	1	1	26850	80950		4
Kuki_EastIndia_C01	7	2	2	25570	91890		4
125~1	7	2	2	25570	91890		4
125~C04	7	2	2	25570	91890		4
125~L01	7	2	2	25570	91890		4
125~L33	7	2	2	25570	91890		4
125~LT12	7	2	2	25570	91890		4
9~278	7	1	1	26850	80950		4
9~279	7	1	1	26850	80950		4
9~280	7	1	1	26850	80950		4
9~281	7	1	1	26850	80950		4
9~282	7	1	1	26850	80950		4
9~283	7	1	1	26850	80950		4
9~284	7	1	1	26850	80950		4
9~285	7	1	1	26850	80950		4
9~286	7	1	1	26850	80950		4
9~287	7	1	1	26850	80950		4
9~289	7	1	1	26850	80950		4
9~290	7	1	1	26850	80950		4
9~291	7	1	1	26850	80950		4
9~292	7	1	1	26850	80950		4
9~293	7	1	1	26850	80950		4
9~294	7	1	1	26850	80950		4
9~295	7	1	1	26850	80950		4
9~296	7	1	1	26850	80950		4
9~297	7	1	1	26850	80950		4
9~298	7	1	1	26850	80950		4
9~300	7	1	1	26850	80950		4
9~301	7	1	1	26850	80950		4
9~302	7	1	1	26850	80950		4
9~303	7	1	1	26850	80950		4
9~304	7	1	1	26850	80950		4
9~305	7	1	1	26850	80950		4
9~307	7	1	1	26850	80950		4
9~308	7	1	1	26850	80950		4
126~C2	7	1	1	26850	80950		4
126~C3	7	1	1	26850	80950		4
126~C4	7	1	1	26850	80950		4
126~C5	7	1	1	26850	80950		4
126~C6	7	1	1	26850	80950		4
162~C2	7	1	1	19080	73850		4
162~C3	7	1	1	19080	73850		4
162~C5	7	1	1	19080	73850		4
162~C6	7	1	1	19080	73850		4
Kunbi_stockplate15_F8	7	1	1	19080	73850		4
163~H1	7	1	1	22720	78660		4
163~H2	7	1	1	22720	78660		4
163~H3	7	1	1	22720	78660		4
163~H5	7	1	1	22720	78660		4
127~B11	7	1	1	26850	80950		4
127~B12	7	1	1	26850	80950		4
127~C1	7	1	1	26850	80950		4
127~C2	7	1	1	26850	80950		4
127~C3	7	1	1	26850	80950		4
128~G10	7	0	0	13340	75770		4
128~G11	7	0	0	13340	75770		4
128~G12	7	0	0	13340	75770		4
128~G8	7	0	0	13340	75770		4
128~G9	7	0	0	13340	75770		4
Kurumba_Kurumba1	7	0	0	10850	76270		4
79~Kusunda01	25	2	2	28070	82540		0
79~Kusunda02	25	2	2	28070	82540		0
79~Kusunda03	25	2	2	28070	82540		0
79~Kusunda05	25	2	2	28070	82540		0
79~Kusunda10	25	2	2	28070	82540		0
79~Kusunda12	25	2	2	28070	82540		0
79~Kusunda15	25	2	2	28070	82540		0
Lambadi_stockplate15_B2	7	1	1	16510	79500		4
204~B10	7	1	1	16510	79500		4
204~B11	7	1	1	16510	79500		4
204~C2	7	1	1	16510	79500		4
205~G1	7	0	0	13340	75770		4
205~G2	7	0	0	13340	75770		4
205~G3	7	0	0	13340	75770		4
237~B11	7	0	0	10790	78700		4
237~B12	7	0	0	10790	78700		4
238~E10	7	0	0	10790	78700		4
238~E8	7	0	0	10790	78700		4
59~Lodhi10	7	1	1	26850	80950		4
59~Lodhi11	7	1	1	26850	80950		4
59~Lodhi13	7	1	1	26850	80950		4
59~Lodhi14	7	1	1	26850	80950		4
59~Lodhi15	7	1	1	26850	80950		4
59~Lodhi2	7	1	1	26850	80950		4
59~Lodhi4	7	1	1	26850	80950		4
59~Lodhi5	7	1	1	26850	80950		4
59~Lodhi7	7	1	1	26850	80950		4
59~Lodhi8	7	1	1	26850	80950		4
59~Lodhi9	7	1	1	26850	80950		4
Lodhi_Uttar_Pradesh_Lodi_201_R2	7	1	1	26850	80950		4
Lodhi_Uttar_Pradesh_Lodi_202_R2	7	1	1	26850	80950		4
Lodhi_Uttar_Pradesh_Lodi_203_R2	7	1	1	26850	80950		4
Lodhi_Uttar_Pradesh_Lodi_204_R2	7	1	1	26850	80950		4
Lodhi_Uttar_Pradesh_Lodi_205_R2	7	1	1	26850	80950		4
164~C12	7	1	3	22300	72600		4
164~D1	7	1	3	22300	72600		4
164~D2	7	1	3	22300	72600		4
164~D3	7	1	3	22300	72600		4
Lubana_Lubana1	7	1	3	30900	75850		4
72~AP1F	7	0	0	17680	83220		3
72~AP1M	7	0	0	17680	83220		3
72~AP2F	7	0	0	17680	83220		3
72~AP2M	7	0	0	17680	83220		3
72~AP3F	7	0	0	17680	83220		3
72~AP4F	7	0	0	17680	83220		3
72~AP4M	7	0	0	17680	83220		3
72~AP5F	7	0	0	17680	83220		3
72~AP5M	7	0	0	17680	83220		3
Madiga_Madiga_156_R2	7	0	0	17680	83220		3
Madiga_Madiga_157_R2	7	0	0	17680	83220		3
Madiga_Madiga_162_R2	7	0	0	17680	83220		3
Madiga_Madiga_164_R2	7	0	0	17680	83220		3
Madiga_S_Madiga-1	7	0	0	17680	83220		3
Madiga_S_Madiga-2	7	0	0	17680	83220		3
95~Ma07	25	2	2	27400	86200		5
95~Ma11	25	2	2	27400	86200		5
95~Ma28	25	2	2	27400	86200		5
95~Ma30	25	2	2	27400	86200		5
95~Ma41	25	2	2	27400	86200		5
Magar_stockplate16_A10	25	2	2	27400	86200		5
88~A10	25	2	2	27400	86200		5
88~A9	25	2	2	27400	86200		5
88~B1	25	2	2	27400	86200		5
88~B3	25	2	2	27400	86200		5
88~B4	25	2	2	27400	86200		5
88~B5	25	2	2	27400	86200		5
88~B6	25	2	2	27400	86200		5
129~C10	7	1	1	19080	73850		4
129~C11	7	1	1	19080	73850		4
129~C12	7	1	1	19080	73850		4
129~C8	7	1	1	19080	73850		4
129~C9	7	1	1	19080	73850		4
89~HGDP00137	6	1	3	26000	64000		6
89~HGDP00145	6	1	3	26000	64000		6
89~HGDP00153	6	1	3	26000	64000		6
89~HGDP00154	6	1	3	26000	64000		6
89~HGDP00155	6	1	3	26000	64000		6
89~HGDP00157	6	1	3	26000	64000		6
Mala_BR_Mala-1	7	0	0	17680	83220		3
Mala_Mala_187_R2	7	0	0	17680	83220		3
Mala_Mala_188_R2	7	0	0	17680	83220		3
Mala_Mala_190_R2	7	0	0	17680	83220		3
66~AP1F	7	0	0	17680	83220		3
66~AP1M	7	0	0	17680	83220		3
66~AP2F	7	0	0	17680	83220		3
66~AP2M	7	0	0	17680	83220		3
66~AP3F	7	0	0	17680	83220		3
66~AP3M	7	0	0	17680	83220		3
66~AP4F	7	0	0	17680	83220		3
66~AP4M	7	0	0	17680	83220		3
66~AP5F	7	0	0	17680	83220		3
66~AP5M	7	0	0	17680	83220		3
Mala_S_Mala-2	7	0	0	17680	83220		3
Mala_S_Mala-3	7	0	0	17680	83220		3
Malayan_MLYA382	7	0	0	10850	76270		4
Maniyani_KL008	7	0	0	10850	76270		4
Maniyani_Maniyani1	7	0	0	10850	76270		4
130~A1	7	2	2	22570	86200		4
130~A2	7	2	2	22570	86200		4
130~A3	7	2	2	22570	86200		4
130~A4	7	2	2	22570	86200		4
130~A5	7	2	2	22570	86200		4
165~E3	7	2	2	22570	86200		4
165~E4	7	2	2	22570	86200		4
165~E5	7	2	2	22570	86200		4
165~E6	7	2	2	22570	86200		4
206~KL070	7	0	0	10850	76270		4
206~KL071	7	0	0	10850	76270		4
206~KL072	7	0	0	10850	76270		4
90~MT-02	7	1	1	19080	73850		4
90~MT-05	7	1	1	19080	73850		4
90~MT-08	7	1	1	19080	73850		4
90~MT-10	7	1	1	19080	73850		4
90~MT-17	7	1	1	19080	73850		4
90~MT-23	7	1	1	19080	73850		4
90~MT-34	7	1	1	19080	73850		4
166~H1	7	1	1	19080	73850		4
166~H2	7	1	1	19080	73850		4
166~H3	7	1	1	19080	73850		4
166~H5	7	1	1	19080	73850		4
239~Muslim001	7	1	3	26910	75790		4
239~Muslim002	7	1	3	26910	75790		4
Mer_Gujarat_Mer_West_Saurashtra001	7	1	3	22300	72600		4
Mirpuri_Pakistan_MIR001	6	1	3	33680	73050		4
96~a04	7	2	2	25570	91890		4
96~EI04	7	2	2	25570	91890		4
96~EI08	7	2	2	25570	91890		4
96~Hu01	7	2	2	25570	91890		4
96~Miz70	7	2	2	25570	91890		4
96~Miz71	7	2	2	25570	91890		4
131~MP01	7	2	2	22570	86200		4
131~MP02	7	2	2	22570	86200		4
131~MP03	7	2	2	22570	86200		4
131~MP04	7	2	2	22570	86200		4
131~MP05	7	2	2	22570	86200		4
73~g10	7	0	0	10790	78700		4
73~g11	7	0	0	10790	78700		4
73~g5	7	0	0	10790	78700		4
73~g6	7	0	0	10790	78700		4
73~g7	7	0	0	10790	78700		4
73~g9	7	0	0	10790	78700		4
73~h5	7	0	0	10790	78700		4
73~h6	7	0	0	10790	78700		4
73~h9	7	0	0	10790	78700		4
Nadar_CCMB_PL_12_a6	7	0	0	10790	78700		4
132~c12	7	0	0	10790	78700		4
132~c2	7	0	0	10790	78700		4
132~c6	7	0	0	10790	78700		4
132~c7	7	0	0	10790	78700		4
132~c9	7	0	0	10790	78700		4
Nadar_NDR01	7	0	0	10790	78700		4
207~F2	7	2	2	25570	91890		4
207~F3	7	2	2	25570	91890		4
207~F4	7	2	2	25570	91890		4
Naga_East_India_Naga146	7	2	2	25570	91890		4
Naga_NAG129	7	2	2	25570	91890		4
Naga_NAG131	7	2	2	25570	91890		4
Naga_NAG133	7	2	2	25570	91890		4
Naga_NAG134	7	2	2	25570	91890		4
208~D10	7	2	2	25570	91890		4
208~D8	7	2	2	25570	91890		4
208~D9	7	2	2	25570	91890		4
240~h6	7	2	2	25570	91890		4
240~h8	7	2	2	25570	91890		4
Naga_Sumi_Naga_stockplate16_A1	7	2	2	25570	91890		4
23~A5	7	0	0	10850	76270		4
23~A6	7	0	0	10850	76270		4
23~B5	7	0	0	10850	76270		4
23~B6	7	0	0	10850	76270		4
23~C3	7	0	0	10850	76270		4
23~C5	7	0	0	10850	76270		4
23~C6	7	0	0	10850	76270		4
23~D3	7	0	0	10850	76270		4
23~D5	7	0	0	10850	76270		4
23~E3	7	0	0	10850	76270		4
23~E4	7	0	0	10850	76270		4
23~E5	7	0	0	10850	76270		4
23~F3	7	0	0	10850	76270		4
23~F4	7	0	0	10850	76270		4
23~F5	7	0	0	10850	76270		4
23~G4	7	0	0	10850	76270		4
23~G5	7	0	0	10850	76270		4
23~H3	7	0	0	10850	76270		4
23~H4	7	0	0	10850	76270		4
23~H5	7	0	0	10850	76270		4
Nair_Nair1	7	0	0	10850	76270		4
Nair_Nair2	7	0	0	10850	76270		4
Nair_Nair3	7	0	0	10850	76270		4
Nair_Nair4	7	0	0	10850	76270		4
Nair_Nair5	7	0	0	10850	76270		4
Nair_Nair6	7	0	0	10850	76270		4
Nair_Nair7	7	0	0	10850	76270		4
45~Nasrani1	7	0	0	10850	76270		4
45~Nasrani10	7	0	0	10850	76270		4
45~Nasrani11	7	0	0	10850	76270		4
45~Nasrani12	7	0	0	10850	76270		4
45~Nasrani13	7	0	0	10850	76270		4
45~Nasrani14	7	0	0	10850	76270		4
45~Nasrani15	7	0	0	10850	76270		4
45~Nasrani2	7	0	0	10850	76270		4
45~Nasrani3	7	0	0	10850	76270		4
45~Nasrani4	7	0	0	10850	76270		4
45~Nasrani5	7	0	0	10850	76270		4
45~Nasrani6	7	0	0	10850	76270		4
45~Nasrani7	7	0	0	10850	76270		4
45~Nasrani8	7	0	0	10850	76270		4
45~Nasrani9	7	0	0	10850	76270		4
Nepali_Indo-Aryan_A_LG382	25	1	1	27710	85320		4
Nepali_Indo-Aryan_B_LG372	25	1	1	27710	85320		4
242~20	25	1	1	27710	85320		4
242~21	25	1	1	27710	85320		4
Nepali_Indo-Aryan_D_LG602	25	1	1	27710	85320		4
Nepali_Indo-Aryan_D_Nepal_15	25	1	1	27710	85320		4
80~Ne08	25	2	2	27700	85330		5
80~Ne30	25	2	2	27700	85330		5
80~Ne35	25	2	2	27700	85330		5
80~Ne41	25	2	2	27700	85330		5
80~Ne61	25	2	2	27700	85330		5
80~Ne66	25	2	2	27700	85330		5
80~Ne72	25	2	2	27700	85330		5
97~G1	25	2	2	27700	85330		5
97~G2	25	2	2	27700	85330		5
97~G3	25	2	2	27700	85330		5
97~G4	25	2	2	27700	85330		5
97~G5	25	2	2	27700	85330		5
97~G9	25	2	2	27700	85330		5
210~A3	30	2	2	11740	92660		4
210~A4	30	2	2	11740	92660		4
210~A5	30	2	2	11740	92660		4
Nyishi_EastIndiaNyshiD397	7	2	2	25570	91890		4
Nyishi_EastIndiaNyshiD399	7	2	2	25570	91890		4
134~F2	7	2	2	25570	91890		4
134~F3	7	2	2	25570	91890		4
134~F4	7	2	2	25570	91890		4
134~F5	7	2	2	25570	91890		4
134~F6	7	2	2	25570	91890		4
Onge_BR_Onge-1	30	2	2	11740	92660		4
Onge_BR_Onge-2	30	2	2	11740	92660		4
54~ONG-02	30	2	2	11740	92660		4
54~ONG-10	30	2	2	11740	92660		4
54~ONG-11	30	2	2	11740	92660		4
54~ONG-13	30	2	2	11740	92660		4
54~ONG-16	30	2	2	11740	92660		4
54~ONG-17	30	2	2	11740	92660		4
54~ONG-19	30	2	2	11740	92660		4
54~ONG-20	30	2	2	11740	92660		4
54~ONG-21	30	2	2	11740	92660		4
54~ONG-22	30	2	2	11740	92660		4
54~ONG-24	30	2	2	11740	92660		4
54~ONG-27	30	2	2	11740	92660		4
60~B10	7	2	2	22570	86200		4
60~B11	7	2	2	22570	86200		4
60~B12	7	2	2	22570	86200		4
60~B5	7	2	2	22570	86200		4
60~B6	7	2	2	22570	86200		4
60~B8	7	2	2	22570	86200		4
60~B9	7	2	2	22570	86200		4
60~C1	7	2	2	22570	86200		4
60~C2	7	2	2	22570	86200		4
60~C3	7	2	2	22570	86200		4
60~C5	7	2	2	22570	86200		4
98~285	7	1	3	26910	75790		4
98~542	7	1	3	26910	75790		4
98~551	7	1	3	26910	75790		4
98~573	7	1	3	26910	75790		4
98~582	7	1	3	26910	75790		4
98~593	7	1	3	26910	75790		4
168~E10	7	1	1	26850	80950		4
168~E6	7	1	1	26850	80950		4
168~E7	7	1	1	26850	80950		4
168~E9	7	1	1	26850	80950		4
24~PL1-01	7	0	0	10790	78700		4
24~PL1-04	7	0	0	10790	78700		4
24~PL1-08	7	0	0	10790	78700		4
24~PL1-09	7	0	0	10790	78700		4
24~PL1-10	7	0	0	10790	78700		4
24~PL1-15	7	0	0	10790	78700		4
24~PL1-17	7	0	0	10790	78700		4
24~PL1-20	7	0	0	10790	78700		4
24~PL1-24	7	0	0	10790	78700		4
24~PL1-29	7	0	0	10790	78700		4
24~PL1-31	7	0	0	10790	78700		4
24~PL1-33	7	0	0	10790	78700		4
24~PL1-38	7	0	0	10790	78700		4
24~PL1-42	7	0	0	10790	78700		4
24~PL1-43	7	0	0	10790	78700		4
24~PL1-46	7	0	0	10790	78700		4
24~PL1-47	7	0	0	10790	78700		4
24~PL1-48	7	0	0	10790	78700		4
24~PL1-49	7	0	0	10790	78700		4
24~PL1-50	7	0	0	10790	78700		4
169~G11	7	1	1	22570	86200		4
169~G12	7	1	1	22570	86200		4
169~G9	7	1	1	22570	86200		4
169~H1	7	1	1	22570	86200		4
Panika_Madhya_Pradesh_CCMB_PL_13_d7	7	1	1	22720	78660		4
212~d11	7	1	1	22720	78660		4
212~d12	7	1	1	22720	78660		4
212~e1	7	1	1	22720	78660		4
Panika_Madhya_Pradesh_stockplate12_G2	7	1	1	22720	78660		4
37~PNYD3	7	0	0	10850	76270		4
37~PNYD9	7	0	0	10850	76270		4
37~PY-1	7	0	0	10850	76270		4
37~PY-12	7	0	0	10850	76270		4
37~PY-14	7	0	0	10850	76270		4
37~PY-15	7	0	0	10850	76270		4
37~PY-17	7	0	0	10850	76270		4
37~PY-18	7	0	0	10850	76270		4
37~PY-19	7	0	0	10850	76270		4
37~PY-20	7	0	0	10850	76270		4
37~PY-21	7	0	0	10850	76270		4
37~PY-22	7	0	0	10850	76270		4
37~PY-23	7	0	0	10850	76270		4
37~PY-5	7	0	0	10850	76270		4
37~PY-6	7	0	0	10850	76270		4
37~PY-9	7	0	0	10850	76270		4
34~c10	7	0	0	16510	79500		4
34~c11	7	0	0	16510	79500		4
34~c8	7	0	0	16510	79500		4
34~d1	7	0	0	16510	79500		4
34~d10	7	0	0	16510	79500		4
34~d11	7	0	0	16510	79500		4
34~d2	7	0	0	16510	79500		4
34~d5	7	0	0	16510	79500		4
34~d6	7	0	0	16510	79500		4
34~d8	7	0	0	16510	79500		4
34~d9	7	0	0	16510	79500		4
34~e1	7	0	0	16510	79500		4
34~e12	7	0	0	16510	79500		4
34~e2	7	0	0	16510	79500		4
34~e3	7	0	0	16510	79500		4
34~e5	7	0	0	16510	79500		4
34~e6	7	0	0	16510	79500		4
34~e9	7	0	0	16510	79500		4
10~Parsi10	7	1	3	22300	72600		4
10~Parsi11	7	1	3	22300	72600		4
10~Parsi13	7	1	3	22300	72600		4
10~Parsi2	7	1	3	22300	72600		4
10~Parsi26	7	1	3	22300	72600		4
10~Parsi34	7	1	3	22300	72600		4
10~Parsi4	7	1	3	22300	72600		4
10~Parsi7	7	1	3	22300	72600		4
10~Parsi8	7	1	3	22300	72600		4
10~SSP107	7	1	3	22300	72600		4
10~SSP124	7	1	3	22300	72600		4
10~SSP142	7	1	3	22300	72600		4
10~SSP158	7	1	3	22300	72600		4
10~SSP160	7	1	3	22300	72600		4
10~SSP161	7	1	3	22300	72600		4
10~SSP176	7	1	3	22300	72600		4
10~SSP184	7	1	3	22300	72600		4
10~SSP72	7	1	3	22300	72600		4
10~SSP96	7	1	3	22300	72600		4
10~Z177	7	1	3	22300	72600		4
10~Z178	7	1	3	22300	72600		4
10~Z179	7	1	3	22300	72600		4
10~Z180	7	1	3	22300	72600		4
10~Z181	7	1	3	22300	72600		4
10~Z182	7	1	3	22300	72600		4
10~Z183	7	1	3	22300	72600		4
10~Z185	7	1	3	22300	72600		4
10~Z186	7	1	3	22300	72600		4
14~5544382	6	1	3	33680	73050		4
14~5544383	6	1	3	33680	73050		4
14~5544384	6	1	3	33680	73050		4
14~5544385	6	1	3	33680	73050		4
14~5544386	6	1	3	33680	73050		4
14~5544387	6	1	3	33680	73050		4
14~5544388	6	1	3	33680	73050		4
14~5544389	6	1	3	33680	73050		4
14~5544390	6	1	3	33680	73050		4
14~5544391	6	1	3	33680	73050		4
14~5544392	6	1	3	33680	73050		4
14~5544393	6	1	3	33680	73050		4
14~5544394	6	1	3	33680	73050		4
14~5544395	6	1	3	33680	73050		4
14~5544397	6	1	3	33680	73050		4
14~5544398	6	1	3	33680	73050		4
14~5544399	6	1	3	33680	73050		4
14~5544400	6	1	3	33680	73050		4
14~5544401	6	1	3	33680	73050		4
14~5544402	6	1	3	33680	73050		4
14~5544403	6	1	3	33680	73050		4
14~5544404	6	1	3	33680	73050		4
14~5544405	6	1	3	33680	73050		4
135~IGPPSTAFG001	42	1	3	34530	69170		4
135~IGPPSTAFG002	42	1	3	34530	69170		4
135~IGPPSTAFG003	42	1	3	34530	69170		4
135~IGPPSTAFG004	42	1	3	34530	69170		4
135~IGPPSTAFG005	42	1	3	34530	69170		4
170~20Af	42	1	3	34530	69170		4
170~22Af	42	1	3	34530	69170		4
170~8Af	42	1	3	34530	69170		4
171~Khost	42	1	3	34530	69170		4
243~Salarzai	42	1	3	34530	69170		4
243~Zazi	42	1	3	34530	69170		4
171~Salarzai	42	1	3	34530	69170		4
171~Shinwari01	42	1	3	34530	69170		4
171~Tarakhel	42	1	3	34530	69170		4
244~Paktia001	42	1	3	34530	69170		4
244~Paktia002	42	1	3	34530	69170		4
Pashtun_Northeast_Afghanistan_Kunar01	42	1	3	34530	69170		4
245~Bettani001	6	1	3	34010	71520		4
245~Bettani002	6	1	3	34010	71520		4
136~HGDP00222	6	1	3	33490	70500		6
136~HGDP00228	6	1	3	33490	70500		6
136~HGDP00248	6	1	3	33490	70500		6
136~HGDP00259	6	1	3	33490	70500		6
136~HGDP00264	6	1	3	33490	70500		6
172~LZ	6	1	3	34010	71520		4
172~SH	6	1	3	34010	71520		4
172~ZA	6	1	3	34010	71520		4
172~ZG	6	1	3	34010	71520		4
246~PKN001	6	1	3	34010	71520		4
246~PKN002	6	1	3	34010	71520		4
6~T-11	6	1	3	34010	71520		4
6~T-120	6	1	3	34010	71520		4
6~T-121	6	1	3	34010	71520		4
6~T-124	6	1	3	34010	71520		4
6~T-127	6	1	3	34010	71520		4
6~T-144	6	1	3	34010	71520		4
6~T-159	6	1	3	34010	71520		4
6~T-167	6	1	3	34010	71520		4
6~T-172	6	1	3	34010	71520		4
6~T-173	6	1	3	34010	71520		4
6~T-174	6	1	3	34010	71520		4
6~T-175	6	1	3	34010	71520		4
6~T-179	6	1	3	34010	71520		4
6~T-183	6	1	3	34010	71520		4
6~T-19	6	1	3	34010	71520		4
6~T-192	6	1	3	34010	71520		4
6~T-214	6	1	3	34010	71520		4
6~T-215	6	1	3	34010	71520		4
6~T-216	6	1	3	34010	71520		4
6~T-218	6	1	3	34010	71520		4
6~T-224	6	1	3	34010	71520		4
6~T-239	6	1	3	34010	71520		4
6~T-247	6	1	3	34010	71520		4
6~T-26	6	1	3	34010	71520		4
6~T-55	6	1	3	34010	71520		4
6~T-74	6	1	3	34010	71520		4
6~T-78	6	1	3	34010	71520		4
6~T-79	6	1	3	34010	71520		4
6~T-81	6	1	3	34010	71520		4
5~U-302	6	1	3	34010	71520		4
5~U-304	6	1	3	34010	71520		4
5~U-306	6	1	3	34010	71520		4
5~U-310	6	1	3	34010	71520		4
5~U-311	6	1	3	34010	71520		4
5~U-315	6	1	3	34010	71520		4
5~U-316	6	1	3	34010	71520		4
5~U-317	6	1	3	34010	71520		4
5~U-319	6	1	3	34010	71520		4
5~U-320	6	1	3	34010	71520		4
5~U-321	6	1	3	34010	71520		4
5~U-325	6	1	3	34010	71520		4
5~U-326	6	1	3	34010	71520		4
5~U-328	6	1	3	34010	71520		4
5~U-330	6	1	3	34010	71520		4
5~U-332	6	1	3	34010	71520		4
5~U-333	6	1	3	34010	71520		4
5~U-334	6	1	3	34010	71520		4
5~U-336	6	1	3	34010	71520		4
5~U-338	6	1	3	34010	71520		4
5~U-339	6	1	3	34010	71520		4
5~U-342	6	1	3	34010	71520		4
5~U-343	6	1	3	34010	71520		4
5~U-344	6	1	3	34010	71520		4
5~U-348	6	1	3	34010	71520		4
5~U-349	6	1	3	34010	71520		4
5~U-355	6	1	3	34010	71520		4
5~U-360	6	1	3	34010	71520		4
5~U-362	6	1	3	34010	71520		4
5~U-370	6	1	3	34010	71520		4
5~U-372	6	1	3	34010	71520		4
3~Y-121	6	1	3	34010	71520		4
3~Y-122	6	1	3	34010	71520		4
3~Y-123	6	1	3	34010	71520		4
3~Y-126	6	1	3	34010	71520		4
3~Y-130	6	1	3	34010	71520		4
3~Y-131	6	1	3	34010	71520		4
3~Y-140	6	1	3	34010	71520		4
3~Y-162	6	1	3	34010	71520		4
3~Y-177	6	1	3	34010	71520		4
3~Y-185	6	1	3	34010	71520		4
3~Y-189	6	1	3	34010	71520		4
3~Y-195	6	1	3	34010	71520		4
3~Y-202	6	1	3	34010	71520		4
3~Y-203	6	1	3	34010	71520		4
3~Y-204	6	1	3	34010	71520		4
3~Y-210	6	1	3	34010	71520		4
3~Y-211	6	1	3	34010	71520		4
3~Y-216	6	1	3	34010	71520		4
3~Y-222	6	1	3	34010	71520		4
3~Y-225	6	1	3	34010	71520		4
3~Y-228	6	1	3	34010	71520		4
3~Y-258	6	1	3	34010	71520		4
3~Y-273	6	1	3	34010	71520		4
3~Y-278	6	1	3	34010	71520		4
3~Y-285	6	1	3	34010	71520		4
3~Y-288	6	1	3	34010	71520		4
3~Y-292	6	1	3	34010	71520		4
3~Y-311	6	1	3	34010	71520		4
3~Y-317	6	1	3	34010	71520		4
3~Y-319	6	1	3	34010	71520		4
3~Y-325	6	1	3	34010	71520		4
3~Y-401	6	1	3	34010	71520		4
Pasi_Pasi_Awadh	7	1	1	26850	80950		4
213~E3	7	1	1	26850	80950		4
213~E4	7	1	1	26850	80950		4
213~E5	7	1	1	26850	80950		4
247~Bhopali001	6	1	3	33490	70500		6
247~Bhopali002	6	1	3	33490	70500		6
Patidar_Gujarat_Patel_stockplate15_E1	7	1	3	22300	72600		4
99~C1	7	1	3	22300	72600		4
99~C2	7	1	3	22300	72600		4
99~C4	7	1	3	22300	72600		4
99~C5	7	1	3	22300	72600		4
99~C7	7	1	3	22300	72600		4
99~C8	7	1	3	22300	72600		4
214~PK6415	7	0	0	10790	78700		4
214~PK6422	7	0	0	10790	78700		4
214~PK6442	7	0	0	10790	78700		4
173~KL020	7	0	0	10850	76270		4
173~KL032	7	0	0	10850	76270		4
173~KL035	7	0	0	10850	76270		4
173~KL041	7	0	0	10850	76270		4
Pulaya_Kerala_KL010	7	0	0	10850	76270		4
174~PULD151	7	0	0	10850	76270		4
174~PULD160	7	0	0	10850	76270		4
174~PULD162	7	0	0	10850	76270		4
174~PULD172	7	0	0	10850	76270		4
0~HG01583	6	1	3	31550	74340		7
0~HG01586	6	1	3	31550	74340		7
0~HG01589	6	1	3	31550	74340		7
0~HG01593	6	1	3	31550	74340		7
0~HG02490	6	1	3	31550	74340		7
0~HG02491	6	1	3	31550	74340		7
0~HG02493	6	1	3	31550	74340		7
0~HG02597	6	1	3	31550	74340		7
0~HG02600	6	1	3	31550	74340		7
0~HG02601	6	1	3	31550	74340		7
0~HG02603	6	1	3	31550	74340		7
0~HG02604	6	1	3	31550	74340		7
0~HG02648	6	1	3	31550	74340		7
0~HG02649	6	1	3	31550	74340		7
0~HG02651	6	1	3	31550	74340		7
0~HG02652	6	1	3	31550	74340		7
0~HG02654	6	1	3	31550	74340		7
0~HG02655	6	1	3	31550	74340		7
0~HG02657	6	1	3	31550	74340		7
0~HG02658	6	1	3	31550	74340		7
0~HG02660	6	1	3	31550	74340		7
0~HG02661	6	1	3	31550	74340		7
0~HG02681	6	1	3	31550	74340		7
0~HG02682	6	1	3	31550	74340		7
0~HG02684	6	1	3	31550	74340		7
0~HG02685	6	1	3	31550	74340		7
0~HG02687	6	1	3	31550	74340		7
0~HG02688	6	1	3	31550	74340		7
0~HG02690	6	1	3	31550	74340		7
0~HG02691	6	1	3	31550	74340		7
0~HG02694	6	1	3	31550	74340		7
0~HG02696	6	1	3	31550	74340		7
0~HG02697	6	1	3	31550	74340		7
0~HG02699	6	1	3	31550	74340		7
0~HG02700	6	1	3	31550	74340		7
0~HG02724	6	1	3	31550	74340		7
0~HG02725	6	1	3	31550	74340		7
0~HG02727	6	1	3	31550	74340		7
0~HG02728	6	1	3	31550	74340		7
0~HG02731	6	1	3	31550	74340		7
0~HG02733	6	1	3	31550	74340		7
0~HG02734	6	1	3	31550	74340		7
0~HG02736	6	1	3	31550	74340		7
0~HG02737	6	1	3	31550	74340		7
0~HG02774	6	1	3	31550	74340		7
0~HG02775	6	1	3	31550	74340		7
0~HG02778	6	1	3	31550	74340		7
0~HG02780	6	1	3	31550	74340		7
0~HG02783	6	1	3	31550	74340		7
0~HG02784	6	1	3	31550	74340		7
0~HG02786	6	1	3	31550	74340		7
0~HG02787	6	1	3	31550	74340		7
0~HG02789	6	1	3	31550	74340		7
0~HG02790	6	1	3	31550	74340		7
0~HG02792	6	1	3	31550	74340		7
0~HG02793	6	1	3	31550	74340		7
0~HG03015	6	1	3	31550	74340		7
0~HG03016	6	1	3	31550	74340		7
0~HG03018	6	1	3	31550	74340		7
0~HG03019	6	1	3	31550	74340		7
0~HG03021	6	1	3	31550	74340		7
0~HG03022	6	1	3	31550	74340		7
0~HG03228	6	1	3	31550	74340		7
0~HG03229	6	1	3	31550	74340		7
0~HG03234	6	1	3	31550	74340		7
0~HG03235	6	1	3	31550	74340		7
0~HG03237	6	1	3	31550	74340		7
0~HG03238	6	1	3	31550	74340		7
0~HG03488	6	1	3	31550	74340		7
0~HG03490	6	1	3	31550	74340		7
0~HG03491	6	1	3	31550	74340		7
0~HG03619	6	1	3	31550	74340		7
0~HG03624	6	1	3	31550	74340		7
0~HG03625	6	1	3	31550	74340		7
0~HG03629	6	1	3	31550	74340		7
0~HG03631	6	1	3	31550	74340		7
0~HG03634	6	1	3	31550	74340		7
0~HG03636	6	1	3	31550	74340		7
0~HG03640	6	1	3	31550	74340		7
0~HG03649	6	1	3	31550	74340		7
0~HG03652	6	1	3	31550	74340		7
0~HG03653	6	1	3	31550	74340		7
0~HG03660	6	1	3	31550	74340		7
0~HG03663	6	1	3	31550	74340		7
0~HG03667	6	1	3	31550	74340		7
0~HG03668	6	1	3	31550	74340		7
0~HG03702	6	1	3	31550	74340		7
0~HG03703	6	1	3	31550	74340		7
0~HG03705	6	1	3	31550	74340		7
0~HG03706	6	1	3	31550	74340		7
0~HG03708	6	1	3	31550	74340		7
0~HG03709	6	1	3	31550	74340		7
0~HG03762	6	1	3	31550	74340		7
0~HG03765	6	1	3	31550	74340		7
0~HG03767	6	1	3	31550	74340		7
Rai_Rai04	25	2	2	27400	85300		5
Rai_Rai09	25	2	2	27400	85300		5
Rai_Rai12	25	2	2	27400	85300		5
Rai_Rai14	25	2	2	27400	85300		5
Rai_Rai16	25	2	2	27400	85300		5
215~RAJK001	6	1	3	33680	73050		4
215~RAJK002	6	1	3	33680	73050		4
215~RAJK003	6	1	3	33680	73050		4
Rajput_Gujarat_RG_East_Saurashtra001	7	1	3	22300	72600		4
137~E10	7	1	3	34080	74800		4
137~E11	7	1	3	34080	74800		4
137~E12	7	1	3	34080	74800		4
137~E8	7	1	3	34080	74800		4
137~E9	7	1	3	34080	74800		4
67~RP001	6	1	3	33680	73050		4
67~RP002	6	1	3	33680	73050		4
67~RP003	6	1	3	33680	73050		4
67~RP004	6	1	3	33680	73050		4
67~RP005	6	1	3	33680	73050		4
67~RP006	6	1	3	33680	73050		4
67~RP007	6	1	3	33680	73050		4
67~RP008	6	1	3	33680	73050		4
67~RP009	6	1	3	33680	73050		4
67~RP010	6	1	3	33680	73050		4
216~PK001	7	1	3	30900	75850		4
216~PK002	7	1	3	30900	75850		4
216~PK003	7	1	3	30900	75850		4
138~RJ01	7	1	3	26910	75790		4
138~RJ02	7	1	3	26910	75790		4
138~RJ03	7	1	3	26910	75790		4
138~RJ04	7	1	3	26910	75790		4
138~RJ05	7	1	3	26910	75790		4
100~RRJMarwar001	7	1	3	26910	75790		4
100~RRJMarwar002	7	1	3	26910	75790		4
100~RRJMarwar003	7	1	3	26910	75790		4
100~RRJMewar001	7	1	3	26910	75790		4
100~RRJShekhawati001	7	1	3	26910	75790		4
100~RRJShekhawati002	7	1	3	26910	75790		4
248~Doab001	7	1	3	26850	80950		4
248~Doab002	7	1	3	26850	80950		4
Rajput_Uttarakhand_RGarhwal1	7	1	3	26850	80950		4
139~C2	7	1	1	22300	72600		4
139~C3	7	1	1	22300	72600		4
139~C4	7	1	1	22300	72600		4
139~C5	7	1	1	22300	72600		4
139~C6	7	1	1	22300	72600		4
Reddy_Reddy1	7	0	0	16510	79500		4
Reddy_Reddy2	7	0	0	16510	79500		4
Reddy_Reddy3	7	0	0	16510	79500		4
Reddy_Telangana_stockplate1_G3	7	0	0	16510	79500		4
Relli_S_Relli-1	7	1	1	17680	83220		3
Relli_S_Relli-2	7	1	1	17680	83220		3
Relli_stockplate2_D7	7	1	1	17680	83220		3
68~RIA-12	7	2	2	25570	91890		4
68~RIA-14	7	2	2	25570	91890		4
68~RIA-19	7	2	2	25570	91890		4
68~RIA-20	7	2	2	25570	91890		4
68~RIA-23	7	2	2	25570	91890		4
68~RIA-24	7	2	2	25570	91890		4
68~RIA-41	7	2	2	25570	91890		4
68~RIA-42	7	2	2	25570	91890		4
68~RIA-45	7	2	2	25570	91890		4
68~RIA-63	7	2	2	25570	91890		4
46~10	7	1	3	30900	75850		4
46~11	7	1	3	30900	75850		4
46~12	7	1	3	30900	75850		4
46~17	7	1	3	30900	75850		4
46~20	7	1	3	30900	75850		4
46~25	7	1	3	30900	75850		4
46~29	7	1	3	30900	75850		4
46~37	7	1	3	30900	75850		4
46~44	7	1	3	30900	75850		4
46~45	7	1	3	30900	75850		4
46~49	7	1	3	30900	75850		4
46~52	7	1	3	30900	75850		4
46~55	7	1	3	30900	75850		4
46~56	7	1	3	30900	75850		4
46~83	7	1	3	30900	75850		4
Sahariya_Madhya_Pradesh_Sahariya_166_R2	7	1	1	22720	78660		4
Sahariya_Madhya_Pradesh_Sahariya_167_R2	7	1	1	22720	78660		4
Sahariya_Madhya_Pradesh_Sahariya_169_R2	7	1	1	22720	78660		4
Sahariya_Madhya_Pradesh_Sahariya_172_R2	7	1	1	22720	78660		4
140~F5	7	1	1	22720	78660		4
140~F6	7	1	1	22720	78660		4
140~F7	7	1	1	22720	78660		4
140~F8	7	1	1	22720	78660		4
140~F9	7	1	1	22720	78660		4
Sahariya_Madhya_Pradesh_stockplate15_G10	7	1	1	22720	78660		4
249~B6	7	1	1	22720	78660		4
249~B7	7	1	1	22720	78660		4
Sahariya_Uttar_Pradesh_stockplate13_H5	7	1	1	22720	78660		4
Sahariya_Uttar_Pradesh_stockplate16_D10	7	1	1	22720	78660		4
Sakilli_SAKD60	7	0	0	10790	78700		4
Sakilli_SAKD64	7	0	0	10790	78700		4
Sakilli_SAKD72	7	0	0	10790	78700		4
18~G22	7	2	2	22570	86200		4
18~SA-1-1	7	2	2	22570	86200		4
18~SA-1-10	7	2	2	22570	86200		4
18~SA-1-11	7	2	2	22570	86200		4
18~SA-1-12	7	2	2	22570	86200		4
18~SA-1-13	7	2	2	22570	86200		4
18~SA-1-14	7	2	2	22570	86200		4
18~SA-1-15	7	2	2	22570	86200		4
18~SA-1-16	7	2	2	22570	86200		4
18~SA-1-17	7	2	2	22570	86200		4
18~SA-1-18	7	2	2	22570	86200		4
18~SA-1-19	7	2	2	22570	86200		4
18~SA-1-2	7	2	2	22570	86200		4
18~SA-1-20	7	2	2	22570	86200		4
18~SA-1-3	7	2	2	22570	86200		4
18~SA-1-4	7	2	2	22570	86200		4
18~SA-1-5	7	2	2	22570	86200		4
18~SA-1-6	7	2	2	22570	86200		4
18~SA-1-7	7	2	2	22570	86200		4
18~SA-1-8	7	2	2	22570	86200		4
18~SA-1-9	7	2	2	22570	86200		4
Satnami_Chhattisgarh_Satnami_208_R2	7	1	1	22720	78660		4
Satnami_Chhattisgarh_Satnami_209_R2	7	1	1	22720	78660		4
Satnami_Chhattisgarh_SCHG001	7	1	1	22720	78660		4
Satnami_Chhattisgarh_stockplate2_H5	7	1	1	22720	78660		4
175~A5	7	1	1	22720	78660		4
175~A6	7	1	1	22720	78660		4
175~A7	7	1	1	22720	78660		4
175~A8	7	1	1	22720	78660		4
Shia_Uttar_Pradesh_East_CCMB_PL_12_g7	7	1	1	26850	80950		4
141~f12	7	1	1	26850	80950		4
141~g1	7	1	1	26850	80950		4
141~g2	7	1	1	26850	80950		4
141~g4	7	1	1	26850	80950		4
141~g6	7	1	1	26850	80950		4
Shia_Uttar_Pradesh_East_stockplate13_F5	7	1	1	26850	80950		4
250~D8	7	1	1	26850	80950		4
250~D9	7	1	1	26850	80950		4
Shia_Uttar_Pradesh_ShiaUP1	7	1	1	26850	80950		4
142~HGDP00169	6	1	3	25490	69000		6
142~HGDP00195	6	1	3	25490	69000		6
142~HGDP00197	6	1	3	25490	69000		6
142~HGDP00210	6	1	3	25490	69000		6
75~R01C01	48	1	1	7870	80770		4
75~R03C01	48	1	1	7870	80770		4
75~R04C01	48	1	1	7870	80770		4
75~R05C01	48	1	1	7870	80770		4
75~R06C01	48	1	1	7870	80770		4
75~R07C01	48	1	1	7870	80770		4
75~R07C02	48	1	1	7870	80770		4
75~R08C01	48	1	1	7870	80770		4
75~R08C02	48	1	1	7870	80770		4
176~B10	7	1	1	26850	80950		4
176~B11	7	1	1	26850	80950		4
176~B12	7	1	1	26850	80950		4
176~B9	7	1	1	26850	80950		4
Sonkar_Uttar_Pradesh_East_stockplate15_D2	7	1	1	26850	80950		4
Sri_Lankan_GRC10041281_Sri_Lankan013	48	0	0	7870	80770		8
Sri_Lankan_GRC10041282_Sri_Lankan019	48	0	0	7870	80770		8
Sri_Lankan_GRC10041283_Sri_Lankan026	48	0	0	7870	80770		8
Sri_Lankan_GRC10041284_Sri_Lankan028	48	0	0	7870	80770		8
Sri_Lankan_GRC10041285_Sri_Lankan029	48	0	0	7870	80770		8
Sri_Lankan_GRC10041286_Sri_Lankan030	48	0	0	7870	80770		8
Sri_Lankan_GRC10041288_Sri_Lankan038	48	0	0	7870	80770		8
Sri_Lankan_GRC10041289_Sri_Lankan039	48	0	0	7870	80770		8
Sri_Lankan_GRC10041293_Sri_Lankan049	48	0	0	7870	80770		8
Sri_Lankan_GRC10041294_Sri_Lankan050	48	0	0	7870	80770		8
Sri_Lankan_GRC10041295_Sri_Lankan056	48	0	0	7870	80770		8
Sri_Lankan_GRC10041297_Sri_Lankan011	48	0	0	7870	80770		8
Sri_Lankan_GRC10041298_Sri_Lankan014	48	0	0	7870	80770		8
Sri_Lankan_GRC10041299_Sri_Lankan021	48	0	0	7870	80770		8
Sri_Lankan_GRC10041300_Sri_Lankan023	48	0	0	7870	80770		8
Sri_Lankan_GRC10041301_Sri_Lankan024	48	0	0	7870	80770		8
Sri_Lankan_GRC10041302_Sri_Lankan054	48	0	0	7870	80770		8
Sri_Lankan_GRC10041303_Sri_Lankan061	48	0	0	7870	80770		8
Sri_Lankan_GRC10041304_Sri_Lankan062	48	0	0	7870	80770		8
Sri_Lankan_GRC10041305_Sri_Lankan064	48	0	0	7870	80770		8
143~WB01	7	2	2	25570	91890		4
143~WB02	7	2	2	25570	91890		4
143~WB03	7	2	2	25570	91890		4
143~WB04	7	2	2	25570	91890		4
143~WB05	7	2	2	25570	91890		4
177~a12	7	1	1	16510	79500		4
177~a3	7	1	1	16510	79500		4
177~a4	7	1	1	16510	79500		4
177~a7	7	1	1	16510	79500		4
178~WUP1	7	1	1	26850	80950		4
178~WUP2	7	1	1	26850	80950		4
178~WUP3	7	1	1	26850	80950		4
178~WUP4	7	1	1	26850	80950		4
38~LG373	25	2	2	27400	85300		5
38~LG380	25	2	2	27400	85300		5
38~LG388	25	2	2	27400	85300		5
38~LG394	25	2	2	27400	85300		5
38~LG397	25	2	2	27400	85300		5
38~LG398	25	2	2	27400	85300		5
38~LG605	25	2	2	27400	85300		5
38~LG606	25	2	2	27400	85300		5
38~LG607	25	2	2	27400	85300		5
38~LG608	25	2	2	27400	85300		5
38~LG609	25	2	2	27400	85300		5
38~LG611	25	2	2	27400	85300		5
38~LG626	25	2	2	27400	85300		5
38~LG627	25	2	2	27400	85300		5
38~LG629	25	2	2	27400	85300		5
38~LG630	25	2	2	27400	85300		5
179~1	25	2	2	27400	85300		5
179~12	25	2	2	27400	85300		5
179~18	25	2	2	27400	85300		5
179~5	25	2	2	27400	85300		5
82~Ta05	25	2	2	27400	85300		5
82~Ta24	25	2	2	27400	85300		5
82~Ta39	25	2	2	27400	85300		5
82~Ta43	25	2	2	27400	85300		5
82~Ta52	25	2	2	27400	85300		5
82~Ta64	25	2	2	27400	85300		5
82~Ta80	25	2	2	27400	85300		5
55~LG371	25	2	2	27400	85300		5
55~LG376	25	2	2	27400	85300		5
55~LG378	25	2	2	27400	85300		5
55~LG385	25	2	2	27400	85300		5
55~LG598	25	2	2	27400	85300		5
55~LG600	25	2	2	27400	85300		5
55~LG601	25	2	2	27400	85300		5
55~LG603	25	2	2	27400	85300		5
55~LG604	25	2	2	27400	85300		5
55~LG612	25	2	2	27400	85300		5
55~LG614	25	2	2	27400	85300		5
Tarkhan_Muslim_TRM003	7	1	3	30900	75850		4
61~Tarkhan1	7	1	3	30900	75850		4
61~Tarkhan10	7	1	3	30900	75850		4
61~Tarkhan11	7	1	3	30900	75850		4
61~Tarkhan2	7	1	3	30900	75850		4
61~Tarkhan3	7	1	3	30900	75850		4
61~Tarkhan4	7	1	3	30900	75850		4
61~Tarkhan5	7	1	3	30900	75850		4
61~Tarkhan6	7	1	3	30900	75850		4
61~Tarkhan7	7	1	3	30900	75850		4
61~Tarkhan8	7	1	3	30900	75850		4
61~Tarkhan9	7	1	3	30900	75850		4
217~G2	7	1	1	26850	80950		4
217~G3	7	1	1	26850	80950		4
217~G4	7	1	1	26850	80950		4
8~A4	7	0	0	10850	76270		4
8~A7	7	0	0	10850	76270		4
8~A8	7	0	0	10850	76270		4
8~A9	7	0	0	10850	76270		4
8~B4	7	0	0	10850	76270		4
8~B7	7	0	0	10850	76270		4
8~B8	7	0	0	10850	76270		4
8~B9	7	0	0	10850	76270		4
8~C4	7	0	0	10850	76270		4
8~C7	7	0	0	10850	76270		4
8~C8	7	0	0	10850	76270		4
8~C9	7	0	0	10850	76270		4
8~D4	7	0	0	10850	76270		4
8~D6	7	0	0	10850	76270		4
8~D7	7	0	0	10850	76270		4
8~D8	7	0	0	10850	76270		4
8~E6	7	0	0	10850	76270		4
8~E7	7	0	0	10850	76270		4
8~E8	7	0	0	10850	76270		4
8~F6	7	0	0	10850	76270		4
8~F7	7	0	0	10850	76270		4
8~F8	7	0	0	10850	76270		4
8~G3	7	0	0	10850	76270		4
8~G6	7	0	0	10850	76270		4
8~G7	7	0	0	10850	76270		4
8~G8	7	0	0	10850	76270		4
8~H6	7	0	0	10850	76270		4
8~H7	7	0	0	10850	76270		4
8~H8	7	0	0	10850	76270		4
251~Thrissur1	7	0	0	10850	76270		4
251~Thrissur2	7	0	0	10850	76270		4
Thiyya_Thiyya1	7	0	0	10850	76270		4
Thiyya_Thiyya2	7	0	0	10850	76270		4
Toda_TOD001	7	0	0	10790	78700		4
Toda_TOD002	7	0	0	10790	78700		4
28~TRI-05	7	2	2	25570	91890		4
28~TRI-06	7	2	2	25570	91890		4
28~TRI-07	7	2	2	25570	91890		4
28~TRI-09	7	2	2	25570	91890		4
28~TRI-10	7	2	2	25570	91890		4
28~TRI-11	7	2	2	25570	91890		4
28~TRI-13	7	2	2	25570	91890		4
28~TRI-15	7	2	2	25570	91890		4
28~TRI-16	7	2	2	25570	91890		4
28~TRI-18	7	2	2	25570	91890		4
28~TRI-19	7	2	2	25570	91890		4
28~TRI-20	7	2	2	25570	91890		4
28~TRI-22	7	2	2	25570	91890		4
28~TRI-25	7	2	2	25570	91890		4
28~TRI-26	7	2	2	25570	91890		4
28~TRI-27	7	2	2	25570	91890		4
28~TRI-28	7	2	2	25570	91890		4
28~TRI-29	7	2	2	25570	91890		4
40~U1	7	0	0	10850	76270		4
40~U10	7	0	0	10850	76270		4
40~U11	7	0	0	10850	76270		4
40~U14	7	0	0	10850	76270		4
40~U15	7	0	0	10850	76270		4
40~U16	7	0	0	10850	76270		4
40~U18	7	0	0	10850	76270		4
40~U19	7	0	0	10850	76270		4
40~U2	7	0	0	10850	76270		4
40~U20	7	0	0	10850	76270		4
40~U3	7	0	0	10850	76270		4
40~U4	7	0	0	10850	76270		4
40~U5	7	0	0	10850	76270		4
40~U6	7	0	0	10850	76270		4
40~U7	7	0	0	10850	76270		4
40~U8	7	0	0	10850	76270		4
40~U9	7	0	0	10850	76270		4
144~D10	7	0	0	10850	76270		4
144~D11	7	0	0	10850	76270		4
144~D12	7	0	0	10850	76270		4
144~E1	7	0	0	10850	76270		4
144~E2	7	0	0	10850	76270		4
218~Z217	7	1	1	26850	80950		4
218~Z218	7	1	1	26850	80950		4
218~Z220	7	1	1	26850	80950		4
145~A1	7	0	0	10790	78700		4
145~A2	7	0	0	10790	78700		4
145~A3	7	0	0	10790	78700		4
145~A4	7	0	0	10790	78700		4
145~A5	7	0	0	10790	78700		4
Velama_Velama_181_R2	7	0	0	16510	79500		4
Velama_Velama_183_R2	7	0	0	16510	79500		4
Velama_Velama_184_R2	7	0	0	16510	79500		4
Velama_Velama_185_R2	7	0	0	16510	79500		4
Velama_VELZ260	7	0	0	16510	79500		4
Velama_VELZ264	7	0	0	16510	79500		4
Velama_VELZ267	7	0	0	16510	79500		4
76~VV1-01	7	0	0	10790	78700		4
76~VV1-03	7	0	0	10790	78700		4
76~VV1-04	7	0	0	10790	78700		4
76~VV1-05	7	0	0	10790	78700		4
76~VV1-06	7	0	0	10790	78700		4
76~VV1-07	7	0	0	10790	78700		4
76~VV1-14	7	0	0	10790	78700		4
76~VV1-16	7	0	0	10790	78700		4
76~VV1-20	7	0	0	10790	78700		4
56~Vishwabrahmin1	7	0	0	16510	79500		4
56~Vishwabrahmin10	7	0	0	16510	79500		4
56~Vishwabrahmin11	7	0	0	16510	79500		4
56~Vishwabrahmin12	7	0	0	16510	79500		4
56~Vishwabrahmin14	7	0	0	16510	79500		4
56~Vishwabrahmin15	7	0	0	16510	79500		4
56~Vishwabrahmin3	7	0	0	16510	79500		4
56~Vishwabrahmin4	7	0	0	16510	79500		4
56~Vishwabrahmin5	7	0	0	16510	79500		4
56~Vishwabrahmin6	7	0	0	16510	79500		4
56~Vishwabrahmin8	7	0	0	16510	79500		4
56~Vishwabrahmin9	7	0	0	16510	79500		4
70~AP1F	7	0	0	16510	79500		4
70~AP1M	7	0	0	16510	79500		4
70~AP2F	7	0	0	16510	79500		4
70~AP2M	7	0	0	16510	79500		4
70~AP3F	7	0	0	16510	79500		4
70~AP3M	7	0	0	16510	79500		4
70~AP4F	7	0	0	16510	79500		4
70~AP4M	7	0	0	16510	79500		4
70~AP5F	7	0	0	16510	79500		4
70~AP5M	7	0	0	16510	79500		4
Vysya_Vysya_146_R2	7	0	0	16510	79500		4
Vysya_Vysya_148_R2	7	0	0	16510	79500		4
Vysya_Vysya_152_R2	7	0	0	16510	79500		4
Vysya_Vysya_153_R2	7	0	0	16510	79500		4
Vysya_Vysya_155_R2	7	0	0	16510	79500		4
47~F1	7	0	0	10790	78700		4
47~F10	7	0	0	10790	78700		4
47~F11	7	0	0	10790	78700		4
47~F12	7	0	0	10790	78700		4
47~F2	7	0	0	10790	78700		4
47~F3	7	0	0	10790	78700		4
47~F4	7	0	0	10790	78700		4
47~F5	7	0	0	10790	78700		4
47~F6	7	0	0	10790	78700		4
47~F7	7	0	0	10790	78700		4
47~F8	7	0	0	10790	78700		4
47~F9	7	0	0	10790	78700		4
47~G1	7	0	0	10790	78700		4
47~G2	7	0	0	10790	78700		4
47~G3	7	0	0	10790	78700		4
256~Yadava-1	7	0	0	17680	83220		3
256~Yadava-2	7	0	0	17680	83220		3`;

const ANC_TSV = `Nepal_IA_Chokhopani_(n=2)	0	0	25	0	2	28400	84100	9	1	0		x
Nepal_IA_Kyang_(n=7)	0	0	25	0	7	28427	84175	9	1	0		x
Nepal_IA_Lubrak_(n=2)	0	0	25	0	2	28473	84134	9	1	0		x
Nepal_IA_Rhirhi_(n=4)	0	0	25	0	4	28475	84073	9	1	0		x
Nepal_IA_Suila_(n=2)	0	0	25	0	2	28434	84027	9	1	0		x
Pakistan_HP_Aligrama_(n=3)	1	1	6	0	3	34200	72300	4	1	0		x
Pakistan_HP_Barikot_(n=1)	1	1	6	0		34227	72375	4	1	0		x
Pakistan_HP_Butkara_(n=5)	1	1	6	0	5	34273	72334	4	1	0		x
Pakistan_IA_Aligrama_(n=3)	1	2	6	0	3	34275	72273	4	1	0		x
Pakistan_IA_Arkotkila_(n=1)	1	2	6	0		34234	72227	4	1	0		x
Pakistan_IA_Barikot_(n=3)	1	2	6	0	3	34173	72225	4	1	0		x
Pakistan_IA_Butkara_(n=5)	1	1	6	0	5	34127	72266	4	1	0		x
Pakistan_IA_Gogdara_(n=2)	1	2	6	0	2	34125	72327	4	1	0		x
Pakistan_Late_Medieval_Barikot_(n=1)	2	3	6	1		34166	72373	4	3	1		x
Turkmenistan_EBA_Parkhai_(n=1)	3	4	51	2		38900	59500	4	0	2		x
Turkmenistan_Eneolithic_Anau_Monjukli-Depe_(n=1)	3	4	51	2		38927	59575	4	0	2		x
Turkmenistan_Eneolithic_Geoksyur_(n=18)	3	4	51	2	18	38973	59534	4	0	2		x
Turkmenistan_Eneolithic_Namazga_Tepe_(n=2)	3	4	51	2	2	38975	59473	4	0	2		x
Turkmenistan_Eneolithic_Parkhai_(n=4)	3	4	51	2	4	38934	59427	4	0	2		x
Turkmenistan_Eneolithic_Tepe_Anau_(n=3)	3	4	51	2	3	38873	59425	4	0	2		x
Turkmenistan_LBA_Parkhai_(n=1)	3	4	51	2		38825	59527	4	0	2		x
Turkmenistan_LBA_Sumbar_(n=1)	3	4	51	2		38866	59573	4	0	2		x
Turkmenistan_MBA_Parkhai_(n=1)	3	4	51	2		38981	59596	4	0	2		x
Uzbekistan_BA_Bustan_(n=6)	3	4	52	2	6	40500	65500	4	0	2		x
Uzbekistan_BA_Kokcha_(n=3)	3	4	52	2	3	40527	65575	4	0			x
Uzbekistan_CA_Bustan_(n=1)	3	4	52	2		40573	65534	4	0	2		x
India_Kibber_Modern_Kibber	0	0	7	3		32330	78010	10	2	0	0
86~I36565	0	0	7	4		34150	77580	11	2		
86~I36566	0	0	7	4		34150	77580	11	2	0	
86~I36567	0	0	7	5		34150	77580	11	2		
86~I36568	0	0	7	4		34150	77580	11	2	0	
86~I36570	0	0	7	6		34150	77580	11	2	0	
86~I36571	0	0	7	4		34150	77580	11	2	0	
86~I36572	0	0	7	4		34150	77580	11	2	0	
22~I2868	4	5	7	7		30250	79740	12	3	1	1
22~I2871	4	5	7	8		30250	79740	12	3		
22~I3342	4	5	7	8		30250	79740	12	3	1	1
22~I3343	0	0	7	8		30250	79740	12	2		
22~I3344	0	0	7	8		30250	79740	12	2		
22~I3346	0	0	7	3		30250	79740	12	2		2
22~I3349	0	0	7	8		30250	79740	12	2		
22~I3352	0	0	7	3		30250	79740	12	2		3
22~I3402	0	0	7	8		30250	79740	12	2		
22~I3406	4	5	7	7		30250	79740	12	3		4
22~I3407	4	5	7	9		30250	79740	12	3	1	1
22~I6934	0	0	7	8		30250	79740	12	2		
22~I6938	0	0	7	3		30250	79740	12	2		
22~I6941	4	5	7	7		30250	79740	12	3	1	3
22~I6942	0	0	7	8		30250	79740	12	2		
22~I6943	0	0	7	10		30250	79740	12	2		
22~I6944	0	0	7	8		30250	79740	12	2		
22~I6946	0	0	7	8		30250	79740	12	2		
22~I7035	4	5	7	7		30250	79740	12	3	1	
22~I7036	4	5	7	7		30250	79740	12	3	1	3
India_Sanglung_EarlyMiddleAges_Sanglung	0	0	7	11		32300	78010	10	2	0	
India_Tashigang_EarlyMiddleAges_Tashigang	0	0	7	3		32300	78010	10	2	0	
120~I11456	5	6	53	12		30650	61400	13	0	2	
120~I11459	5	6	53	13		30650	61400	13	0	2	1
120~I11466	5	6	53	14		30650	61400	13	0	2	
120~I8726	5	6	53	15		30650	61400	14	0	2	4
120~I8728	5	6	53	12		30650	61400	13	0	2	4
Nepal_1500BP_S10_S13	0	0	25	10		29280	84030	15	2	0	5
Nepal_1500BP_S35	0	0	25	5		29280	84030	16	2	0	5
Nepal_1500BP_S40	0	0	25	5		29280	84030	16	2	0	
Nepal_2800BP_C1	6	7	25	16		28720	83670	16	0		5
Nepal_EIA_L1	0	0	25	17		28800	83750	15	1	0	
Nepal_EIA_L2	0	0	25	17		28800	83750	15	1	0	
209~CNE1	0	0	25	18		28720	83670	15	1	0	5
209~R1	0	0	25	18		28970	83830	15	1	0	
Nepal_IA_R2_R7	0	0	25	18		28970	83830	15	1	0	
209~R8	0	0	25	18		28970	83830	15	1	0	
Nepal_LateC_U1	6	7	25	19		29040	83930	15	0		
133~M2113	0	0	25	20		28860	83920	15	1	0	
133~M295	0	0	25	20		28860	83920	15	1	0	
133~M3490	0	0	25	20		28860	83920	15	1	0	
133~M368	0	0	25	20		28860	83920	15	1	0	
133~M4580	0	0	25	20		28860	83920	15	1	0	
Nepal_LIA_EMiddleKingdoms_M63_M339_M359	0	0	25	21		28860	83920	15	1	0	5
167~KM4	0	0	25	22		28730	84270	15	1	0	5
Nepal_LIA_KS20_KS25	0	0	25	22		28730	84270	15	1	0	5
Nepal_LIA_KS21_KS23_KS4	0	0	25	22		28730	84270	15	1	0	
167~KS26	0	0	25	22		28730	84270	15	1	0	
167~KS5	0	0	25	22		28730	84270	15	1	0	
167~KS9	0	0	25	22		28730	84270	15	1	0	5
Nepal_Mustang_SamdzongTomb_MiddleKingdom_S143_S173	0	0	25	10		29280	84030	15	2	0	5
Nepal_Mustang_SamdzongTomb_MiddleKingdom_S153_S183	0	0	25	10		29280	84030	15	2	0	5
241~S163	0	0	25	10		29280	84030	15	2	0	5
Nepal_Mustang_SamdzongTomb_MiddleKingdom_S18_S20_S21_S22	0	0	25	10		29280	84030	15	2	0	
241~S8	0	0	25	10		29280	84030	15	2	0	
Nepal_Suila_Suila	6	7	25	19		29040	83930	10	0		
Pakistan_EarlyHistoric_H_I6551	1	1	6	23		34770	72370	4	1	0	
81~I6549	1	1	6	24		34770	72370	4	1	0	6
81~I6550	1	1	6	25		34770	72370	4	1	0	6
81~I6889	2	3	6	26		34760	72360	4	3	1	7
81~I6890	2	3	6	27		34760	72360	4	3	1	
81~I7714	1	2	6	25		34760	72360	4	1	0	
81~I8218	1	1	6	25		34800	72320	4	1	0	
81~I8220	1	1	6	28		34800	72320	4	1	0	8
81~I8245	1	1	6	29		34800	72320	4	1	0	3
74~I6891	1	1	6	20		34760	72360	4	1	0	7
74~I6894	1	1	6	20		34760	72360	4	1	0	
74~I6896	1	1	6	20		34760	72360	4	1	0	
74~I7717	1	1	6	30		34760	72360	4	1	0	
74~I7718	1	1	6	20		34760	72360	4	1	0	9
74~I7719	1	1	6	20		34760	72360	4	1	0	
74~I7720	1	1	6	20		34760	72360	4	1	0	
74~I7721	1	1	6	20		34760	72360	4	1	0	8
74~I7723	1	1	6	20		34760	72360	4	1	0	
1~I10001	1	2	6	31		34750	72400	4	1	0	8
1~I10523	1	2	6	31		34770	72350	4	1	0	8
1~I10974	1	2	6	32		34750	72400	4	1	0	8
1~I12134	1	2	6	31		34750	72400	4	1	0	9
1~I12137	1	2	6	31		34750	72400	4	1	0	
1~I12142	1	2	6	31		34770	72350	4	1	0	
1~I12143	1	2	6	31		34770	72350	4	1	0	1
1~I12146	1	2	6	31		34770	72350	4	1	0	
1~I12147	1	2	6	33		34770	72350	4	1	0	3
1~I12149	1	2	6	31		34770	72350	4	1	0	10
1~I12445	1	2	6	31		34770	72350	4	1	0	8
1~I12446	1	2	6	31		34770	72350	4	1	0	
1~I12447	1	2	6	31		34770	72350	4	1	0	1
1~I12450	1	1	6	16		34770	72350	4	1	0	
1~I12451	1	1	6	31		34770	72350	4	1	0	4
1~I12454	1	2	6	31		34770	72350	4	1	0	
1~I12455	1	2	6	31		34750	72400	4	1	0	
1~I12456	1	2	6	31		34750	72400	4	1	0	
1~I12457	1	2	6	34		34750	72400	4	1	0	
1~I12458	1	2	6	31		34750	72400	4	1	0	
1~I12459	1	2	6	31		34750	72400	4	1	0	8
1~I12460	1	2	6	31		34770	72350	4	1	0	
1~I12461	1	2	6	31		34770	72350	4	1	0	
1~I12462	1	2	6	31		34770	72350	4	1	0	3
1~I12464	1	2	6	31		34770	72350	4	1	0	
1~I12470	1	2	6	31		34770	72350	4	1	0	3
1~I12471	1	2	6	31		34770	72350	4	1	0	10
1~I12477	1	2	6	31		34770	72350	4	1	0	
1~I12968	1	1	6	31		34770	72350	4	1	0	3
1~I12979	1	2	6	31		34750	72400	4	1	0	
1~I12981	1	2	6	31		34750	72400	4	1	0	
1~I12982	1	2	6	31		34750	72400	4	1	0	
1~I12983	1	2	6	31		34750	72400	4	1	0	
1~I12984	1	2	6	31		34750	72400	4	1	0	
1~I12987	1	2	6	31		34750	72400	4	1	0	
1~I12988	1	2	6	31		34750	72400	4	1	0	8
1~I13219	1	1	6	31		34770	72350	4	1	0	
1~I13220	1	2	6	31		34750	72400	4	1	0	
1~I13221	1	2	6	31		34750	72400	4	1	0	3
1~I13222	1	2	6	31		34750	72400	4	1	0	8
1~I13224	1	2	6	31		34750	72400	4	1	0	
1~I13226	1	2	6	32		34750	72400	4	1	0	
1~I13227	1	2	6	31		34750	72400	4	1	0	
1~I13228	1	2	6	31		34750	72400	4	1	0	9
1~I1799	1	2	6	35		34740	72310	4	1	0	2
1~I1985	1	2	6	34		34740	72310	4	1	0	2
1~I1994	1	2	6	32		34740	72310	4	1	0	
1~I5396	1	2	6	36		34770	72350	4	1	0	4
1~I5397	1	2	6	31		34770	72350	4	1	0	
1~I5398	1	2	6	31		34770	72350	4	1	0	
1~I5400	1	2	6	36		34750	72400	4	1	0	9
1~I6194	1	2	6	34		34740	72310	4	1	0	2
1~I6197	1	2	6	34		34740	72310	4	1	0	2
1~I6198	1	2	6	34		34740	72310	4	1	0	
1~I6292	1	2	6	36		34750	72400	4	1	0	
1~I6545	1	2	6	36		34760	72360	4	1	0	
1~I6546	1	2	6	31		34760	72360	4	1	0	
1~I6553	1	2	6	31		34750	72400	4	1	0	11
1~I6555	1	2	6	36		34750	72400	4	1	0	8
1~I6556	1	2	6	36		34750	72400	4	1	0	
1~I6557	1	2	6	31		34860	72240	4	1	0	
1~I6888	1	1	6	16		34800	72320	4	1	0	
1~I6897	1	2	6	34		34740	72310	4	1	0	
1~I6899	1	2	6	36		34740	72310	4	1	0	2
1~I6901	1	2	6	34		34740	72310	4	1	0	
1~I8193	1	2	6	17		34750	72310	4	1	0	
1~I8194	1	2	6	34		34750	72310	4	1	0	1
1~I8219	1	1	6	31		34800	72320	4	1	0	
1~I8246	1	1	6	37		34800	72320	4	1	0	12
1~I8998	1	2	6	31		34750	72400	4	1	0	3
1~I8999	1	2	6	36		34750	72400	4	1	0	
Pakistan_Medieval_Ghaznavid_I2959	2	3	6	38		34740	72310	4	3	1	7
211~I1805	2	3	6	39		35900	71790	4	3	1	7
211~I1808	1	2	6	8		36280	72410	4	2	0	
211~I7716	2	3	6	40		34760	72360	4	3	1	4
Pakistan_Medieval-2_I7715	2	3	6	26		34760	72360	4	3	1	6
252~I6674	3	4	51	41		38350	56250	4	0	2	
252~ULG75	3	4	51	42		37160	60030	17	0	2	
253~I10411	3	4	51	14		38210	62030	4	0	2	4
253~I1782	3	4	51	41		38210	62030	4	0	2	
Turkmenistan_BA-4_I11039	3	4	51	14		38210	62030	4	0	2	
69~I10410	3	4	51	43		38210	62030	4	0	2	
69~I1781	3	4	51	44		38210	62030	4	0	2	13
69~I1784	3	4	51	45		38210	62030	4	0	2	6
69~I1788	3	4	51	42		38210	62030	4	0	2	
69~I1790	3	4	51	46		38210	62030	4	0	2	
69~I1793	3	4	51	45		38210	62030	4	0	2	
69~I2085	3	4	51	47		38210	62030	4	0	2	2
69~I2116	3	4	51	47		38210	62030	4	0	2	
69~I2121	3	4	51	48		38210	62030	4	0	2	
69~I3374	3	4	51	42		38210	62030	4	0	2	
Turkmenistan_BA3-3_I6124	3	4	51	45		38210	62030	4	0	2	
39~DA380	3	4	51	49		37600	59330	18	0	2	
39~DA381	3	4	51	49		37190	61030	18	0	2	4
39~I12480	3	4	51	50		37190	61030	4	0	2	
39~I12481	3	4	51	49		37190	61030	4	0	2	6
39~I12482	3	4	51	50		37190	61030	4	0	2	4
39~I12483	3	4	51	15		37190	61030	4	0	2	
39~I12484	3	4	51	51		37190	61030	4	0	2	
39~I12485	3	4	51	50		37190	61030	4	0	2	
39~I12486	3	4	51	52		37190	61030	4	0	2	
39~I12487	3	4	51	50		37190	61030	4	0	2	6
39~I4086	3	4	51	53		37870	58230	4	0	2	
39~I4087	3	4	51	53		37870	58230	4	0	2	3
39~I4259	3	4	51	15		38350	56250	4	0	2	
39~I4634	3	4	51	15		38350	56250	19	0	2	
39~I4635	3	4	51	53		38350	56250	19	0	2	
39~I6669	3	4	51	54		38350	56250	4	0	2	
39~I8504	3	4	51	55		37190	61030	4	0	2	6
Turkmenistan_EBA_I6671	3	4	51	56		38350	56250	4	0	2	
254~I6668	3	4	51	57		38350	56250	4	0	2	
254~I6675	3	4	51	57		37930	58430	4	0	2	3
43~I11026	3	4	52	58		37670	67000	4	0	2	
43~I11027	3	4	52	59		37670	67000	4	0	2	4
43~I11519	3	4	52	43		37670	67000	4	0	2	
43~I4157	3	4	52	58		37670	67000	4	0	2	
43~I4286	3	4	52	43		37420	66830	4	0	2	
43~I4288	3	4	52	43		37420	66830	4	0	2	
43~I4289	3	4	52	60		37420	66830	4	0	2	
43~I5604	3	4	52	43		37670	67000	4	0	2	8
43~I5605	3	4	52	58		37670	67000	4	0	2	
43~I7414	3	4	52	47		37420	66830	19	0	2	
43~I7416	3	4	52	60		37420	66830	4	0	2	
43~I7419	3	4	52	43		37420	66830	4	0	2	3
43~I7420	3	4	52	43		37420	66830	19	0	2	12
43~I7421	3	4	52	60		37420	66830	19	0	2	4
43~I7492	3	4	52	44		37420	66830	19	0	2	3
43~I7542	3	4	52	43		37420	66830	4	0	2	
101~I4161	3	4	52	47		37750	67000	4	0	2	
101~I4163	3	4	52	61		37750	67000	4	0	2	
101~I4312	3	4	52	62		37750	67000	4	0	2	
101~I4313	3	4	52	58		37750	67000	4	0	2	
101~I4315	3	4	52	61		37750	67000	19	0	2	
101~I7411	3	4	52	59		37750	67000	4	0	2	
255~I7494	3	4	52	44		37420	66830	4	0	2	4
255~I7495	3	4	52	44		37420	66830	4	0	2	
Uzbekistan_BA3-3_I7412	3	4	52	63		37750	67000	4	0	2	
Uzbekistan_Eneolithic_I11028	3	4	52	51		37670	67000	19	0	2	4`;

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
  "scope": "south_asia",
  "modernCount": 2628,
  "ancientCount": 246,
  "totalCount": 2874,
  "totalIndividuals": 6384,
  "yDnaEnrichedAncientCount": 85,
  "uniqueCitationCount": 20,
  "byEpoch": {
    "copper_bronze": 82,
    "iron_age": 118,
    "migration": 31,
    "medieval": 15,
    "modern": 2628
  }
} as const;
