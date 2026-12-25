/* ingredients.js - the dictionary. ev: 3 several human trials, 2 a few, 1 hardly any (lab or animal work), 0 not enough to say.
   act: which picture explains it (see FN.ACT below). mark: the group of atoms that does the work. */
(function(){
  'use strict';
  var FN=window.FN=window.FN||{},K=FN.CAMS;
  FN.EV=['근거 부족','사람 시험 적음','사람 시험 몇 건','사람 시험 여러 건'];
  FN.CATS=['보습·장벽','미백','주름·탄력','각질·모공','진정','항산화','자외선차단','화제 성분'];
  function I(a){return a;}
  FN.ING=[
  I({id:'glycerin',name:'글리세린',inci:'Glycerin',cat:'보습·장벽',mol:'glycerin',act:'humectant',mark:'oh',reach:'sc',basis:'문헌고찰',ev:3,one:'손잡이 셋으로 물을 잡는다',how:'작은 분자가 각질층에 스며 물을 붙잡고 지질을 부드럽게 둡니다.',st:'OH 세 개',fn:'각질층에 물을 붙잡음',tip:'전성분표 앞쪽에 있으면 보습제 역할이 큽니다.',std:'일반 보습 원료',refs:['p28166390','p18510666','p40231699','wBorchers']}),
  I({id:'sodium-hyaluronate',name:'소듐하이알루로네이트',inci:'Sodium Hyaluronate',cat:'보습·장벽',mol:'ha_unit',act:'polymer',mark:'oh',reach:'top',basis:'사람 피부 라만 측정',ev:3,one:'표면에 남는 물 그물',how:'큰 사슬은 표면에서 막을 만들고, 작은 조각만 각질층을 지납니다.',st:'두 당이 되풀이되는 사슬',fn:'표면 보습막',tip:'건조한 날에는 위에 크림을 덧발라 물이 날아가지 않게 하세요.',std:'일반 보습 원료',refs:['p25877232','p22052267','wBorchers'],story:'hyaluronic'}),
  I({id:'panthenol',name:'판테놀',inci:'Panthenol',cat:'보습·장벽',mol:'panthenol',act:'humectant',mark:'oh',reach:'epi',basis:'사람 대상 시험',ev:3,one:'피부에서 비타민 B5가 된다',how:'물을 끌어당기고, 약해진 장벽이 돌아오는 것을 돕습니다.',st:'산 → 알코올, OH 셋',fn:'보습과 장벽 회복',tip:'사람 시험에서는 1%와 5%에서 수분 손실이 줄었습니다.',std:'일반 보습 원료',refs:['p10965426','p19753737','p21982351','p36177798'],story:'panthenol'}),
  I({id:'ceramide-np',name:'세라마이드 NP',inci:'Ceramide NP',cat:'보습·장벽',mol:'ceramide_np',act:'lipid',mark:'oh',reach:'sc',basis:'사람 대상 시험',ev:3,one:'벽돌 사이를 메우는 지질',how:'콜레스테롤, 지방산과 함께 층을 이뤄 물길을 막습니다.',st:'머리 하나, 긴 꼬리 둘',fn:'물막이 층을 채움',tip:'콜레스테롤과 지방산이 함께 있는지 보세요. 보습제끼리의 차이는 크지 않았습니다.',std:'일반 보습 원료',refs:['p37666282','p8618046','p37151263','p33984185'],story:'ceramide'}),
  I({id:'cholesterol',name:'콜레스테롤',inci:'Cholesterol',cat:'보습·장벽',mol:'cholesterol',act:'lipid',mark:'oh',reach:'sc',basis:'동물·사람 피부 실험',ev:2,one:'세라마이드의 짝',how:'장벽 지질의 하나로, 셋이 함께일 때 회복이 빨랐습니다.',st:'단단한 고리 넷',fn:'지질층에 틈을 메움',tip:'세라마이드 크림에 같이 들어 있으면 좋은 신호입니다.',std:'일반 원료',refs:['p8618046','p37666282']}),
  I({id:'urea',name:'우레아',inci:'Urea',cat:'보습·장벽',mol:'urea',act:'humectant',mark:'amide',reach:'sc',basis:'문헌고찰',ev:3,one:'피부에 원래 있는 보습 성분',how:'천연보습인자의 하나로 각질층에 물을 잡고 묵은 각질을 무르게 합니다.',st:'아주 작은 분자',fn:'보습, 높은 농도에선 각질을 무르게',tip:'거친 팔꿈치와 발뒤꿈치에 알맞습니다. 상처에는 따가울 수 있습니다.',std:'화장품 10%까지',refs:['p28166390','p25594845','p34596890','p40231699']}),
  I({id:'pca',name:'소듐피씨에이',inci:'Sodium PCA',cat:'보습·장벽',mol:'pca',act:'humectant',mark:'acid',reach:'sc',basis:'각질층 실험',ev:1,one:'천연보습인자의 핵심',how:'각질층이 마를 때 단백질과 지질이 굳지 않게 돕습니다.',st:'고리 하나에 산 하나',fn:'각질층을 유연하게',tip:'글리세린과 함께 들어 있는 경우가 많습니다.',std:'일반 보습 원료',refs:['p34273783','p24817485','p38834224']}),
  I({id:'betaine',name:'베타인',inci:'Betaine',cat:'보습·장벽',mol:'betaine',act:'humectant',mark:'acid',reach:'sc',basis:'분자 성질로 본 추정',ev:1,one:'끈적임이 적은 보습',how:'한 분자에 양전하와 음전하가 함께 있어 물을 끌어당깁니다.',st:'양전하와 음전하를 함께',fn:'가벼운 보습',tip:'글리세린이 끈적하게 느껴질 때 볼 만한 성분입니다. 바르는 시험 자료는 적습니다.',std:'일반 보습 원료',refs:[]}),
  I({id:'squalane',name:'스쿠알란',inci:'Squalane',cat:'보습·장벽',mol:'squalane',act:'occlusive',mark:null,reach:'top',basis:'안전성 검토',ev:1,one:'산화되지 않는 피지의 사촌',how:'피지 성분 스쿠알렌에 수소를 채워 변질을 막은 가벼운 기름입니다.',st:'이중결합을 없앤 사슬',fn:'얇은 기름막',tip:'크림이 무거운 지성 피부가 보습막으로 쓰기 좋습니다.',std:'일반 원료',refs:['p37752766']}),
  I({id:'dimethicone',name:'다이메티콘',inci:'Dimethicone',cat:'보습·장벽',mol:'dimethicone4',act:'occlusive',mark:null,reach:'top',basis:'분자 크기로 본 추정',ev:1,one:'매끈하게 덮는 실리콘',how:'표면에 얇은 막을 펴 물이 날아가는 것을 늦춥니다.',st:'규소와 산소의 유연한 사슬',fn:'표면을 매끈하게',tip:'미국 피부과학회는 건조할 때 찾아볼 성분으로 꼽습니다.',std:'일반 원료',refs:['wAADdry']}),
  I({id:'petrolatum',name:'페트롤라툼(바세린)',short:'바세린',inci:'Petrolatum',cat:'보습·장벽',mol:'paraffin',act:'occlusive',mark:null,reach:'top',basis:'사람 대상 시험',ev:2,one:'물길을 덮는 가장 단순한 막',how:'물을 주지는 않습니다. 있던 물이 날아가지 않게 덮습니다.',st:'기름진 사슬의 혼합물',fn:'수분 손실을 줄이는 막',tip:'촉촉할 때 얇게 덮으세요. 여드름이 잘 나는 피부는 조심하세요.',std:'일반 원료',refs:['p31532576','p26431582','p8805732']}),

  I({id:'niacinamide',name:'나이아신아마이드',inci:'Niacinamide',cat:'미백',mol:'niacinamide',act:'transfer',mark:'amide',reach:'epi',basis:'사람 시험·배양 세포',ev:3,one:'색소의 배달을 줄인다',how:'색소 알갱이가 각질세포로 옮겨 가는 것을 줄입니다.',st:'비타민 B3의 아마이드형',fn:'색소 이동과 피지를 줄임',tip:'2–5%가 고시 범위입니다. 2%로 피지가 줄었다는 시험도 있습니다.',std:'미백 고시 2–5%',refs:['p12100180','p15946237','p16766489']}),
  I({id:'arbutin',name:'알부틴',inci:'Arbutin',cat:'미백',mol:'arbutin',act:'make',mark:'ring',reach:'epi',basis:'효소·세포 실험',ev:2,one:'색소 효소의 자리를 차지한다',how:'멜라닌을 만드는 효소에 먼저 붙어 일을 늦춥니다.',st:'하이드로퀴논에 당을 붙임',fn:'색소 생성을 늦춤',tip:'유럽은 얼굴 크림에서 7%까지만 허용합니다.',std:'미백 고시 2–5%',refs:['wEU996','p26682557']}),
  I({id:'ethyl-ascorbic',name:'에칠아스코빌에텔',inci:'3-O-Ethyl Ascorbic Acid',cat:'미백',mol:'ethyl_ascorbic',act:'make',mark:'oh',reach:'epi',basis:'실험실',ev:1,one:'뚜껑을 씌운 비타민C',how:'산화되는 자리를 에틸기로 막아 갈변을 늦췄습니다.',st:'3번 자리에 에틸기',fn:'덜 갈변하는 비타민C',tip:'산성 비타민C가 따가운 사람에게 대안이 됩니다.',std:'미백 고시 1–2%',refs:['p31517290'],story:'vitamin-c'}),
  I({id:'ascorbyl-glucoside',name:'아스코빌글루코사이드',inci:'Ascorbyl Glucoside',cat:'미백',mol:'ascorbyl_glucoside',act:'make',mark:'sugar',reach:'sc',basis:'피부 투과 실험',ev:1,one:'당을 단 비타민C',how:'효소가 당을 떼어 내면 비타민C가 됩니다. 스며드는 양은 적습니다.',st:'2번 자리에 포도당',fn:'안정한 저장형',tip:'순하지만 원형보다 근거와 흡수가 약합니다.',std:'미백 고시 2%',refs:['p35670051'],story:'vitamin-c'}),
  I({id:'bisabolol',name:'알파-비사보롤',inci:'Bisabolol',cat:'미백',mol:'bisabolol',act:'make',mark:'oh',reach:'epi',basis:'제조사 연관 시험',ev:2,one:'카모마일에서 온 기름 성분',how:'여성 28명 시험에서 색소가 있는 등 피부가 밝아졌습니다.',st:'작고 기름진 알코올',fn:'색소 완화와 진정',tip:'기름에 녹아 크림이나 오일 세럼에 들어갑니다.',std:'미백 고시 0.5%',refs:['p20642768']}),
  I({id:'tranexamic-acid',name:'트라넥사믹애씨드',inci:'Tranexamic Acid',cat:'미백',mol:'tranexamic',act:'make',mark:'acid',reach:'epi',basis:'사람 대상 시험',ev:2,one:'바르는 근거는 엇갈린다',how:'혼자 바르면 기제와 같았고, 나이아신아마이드와 섞은 크림은 약과 비슷했습니다.',st:'아미노산을 닮은 고리',fn:'함께 쓸 때 색소 완화',tip:'먹는 약과 바르는 화장품은 근거가 다릅니다. 기미는 진료가 먼저입니다.',std:'국내 미백 고시에는 없음',refs:['p22506692','p41315336','p38843906']}),
  I({id:'thiamidol',name:'티아미돌',inci:'Isobutylamido Thiazolyl Resorcinol',cat:'미백',mol:'thiamidol',act:'make',mark:'oh',reach:'epi',basis:'사람 대상 시험',ev:3,one:'사람 효소에 맞춰 고른 분자',how:'멜라닌을 만드는 사람 효소를 막습니다. 끊으면 차이가 사라졌습니다.',st:'고리 둘, OH 둘',fn:'색소 생성을 늦춤',tip:'시험은 대부분 제조사가 했습니다. 한 시험에서 8%가 접촉 알레르기를 겪었습니다.',std:'미백 고시 여부 미확인',refs:['p41566113','p33988887','p34676600','p30825454']}),
  I({id:'butylresorcinol',name:'4-부틸레조시놀',inci:'4-Butylresorcinol',cat:'미백',mol:'butylresorcinol',act:'make',mark:'oh',reach:'epi',basis:'사람 대상 시험',ev:2,one:'작지만 기제를 이긴 시험 둘',how:'색소 효소를 늦춥니다. 0.1%를 8주 바른 쪽의 멜라닌 수치가 낮았습니다.',st:'고리에 OH 둘, 짧은 꼬리',fn:'색소 생성을 늦춤',tip:'시험은 20명 안팎으로 작습니다. 팔 안쪽에 먼저 발라 보세요.',std:'미백 고시 여부 미확인',refs:['p20548876','p20507399','p23205541']}),
  I({id:'cysteamine',name:'시스테아민',inci:'Cysteamine HCl',cat:'미백',mol:'cysteamine',act:'make',mark:'thiol',reach:'epi',basis:'메타분석',ev:2,one:'황 하나로 색소를 막는 분자',how:'기미 점수가 위약보다 줄었지만, 다른 분석은 발표가 치우쳤다고 봅니다.',st:'짧은 사슬 끝에 황',fn:'색소 생성을 늦춤',tip:'15분 뒤 씻어 내는 제품입니다. 황 냄새와 자극이 있습니다.',std:'국내 분류 미확인',refs:['p39673630','p25251767','p28678558','p32864760']}),
  I({id:'kojic-acid',name:'코직애씨드',inci:'Kojic Acid',cat:'미백',mol:'kojic',act:'make',mark:'keto',reach:'epi',basis:'전문가 합의',ev:2,one:'누룩이 만드는 산',how:'색소 효소의 구리를 붙잡아 일을 늦춥니다.',st:'구리를 무는 고리',fn:'색소 생성을 늦춤',tip:'유럽은 얼굴과 손에 1%까지만 허용합니다.',std:'국내 미백 고시에는 없음',refs:['p40996222','wEU996']}),

  I({id:'retinol',name:'레티놀',inci:'Retinol',cat:'주름·탄력',mol:'retinol',act:'collagen',mark:'oh',reach:'derm',basis:'사람 피부 조직검사',ev:3,one:'두 번 바뀌어 신호가 된다',how:'피부에서 레티노익애씨드로 바뀌어 콜라겐을 만들라는 신호를 보냅니다.',st:'끝이 알코올',fn:'새 콜라겐, 고른 각질 교체',tip:'밤에, 낮은 농도부터, 이틀에 한 번. 임신 중에는 의료진과 상의하세요.',std:'주름 고시 2,500 IU/g',refs:['p17515510','p7561157','p36220974'],story:'retinoid'}),
  I({id:'retinal',name:'레티날',inci:'Retinal',cat:'주름·탄력',mol:'retinal',act:'collagen',mark:'ald',reach:'derm',basis:'사람 대상 시험',ev:2,one:'한 단계 앞선 비타민 A',how:'레티놀보다 한 단계 적게 바뀌면 활성형이 됩니다.',st:'끝이 알데하이드',fn:'한 단계 뒤에 신호',tip:'0.05%와 0.1% 시험이 있습니다. 레티놀과 같은 요령으로 쓰세요.',std:'일반 원료',refs:['p29663701'],story:'retinoid'}),
  I({id:'retinyl-palmitate',name:'레티닐팔미테이트',inci:'Retinyl Palmitate',cat:'주름·탄력',mol:'retinyl_palmitate',act:'collagen',mark:'ester',reach:'epi',basis:'사람 대상 시험',ev:1,one:'긴 꼬리를 단 저장형',how:'꼬리가 끊겨야 레티놀이 됩니다. 같은 조건에서 덜 들어갔습니다.',st:'알코올에 지방산 꼬리',fn:'순하지만 약함',tip:'처음 쓰는 사람에게 부담이 적지만 기대도 낮추세요.',std:'주름 고시 10,000 IU/g',refs:['p9284094'],story:'retinoid'}),
  I({id:'adenosine',name:'아데노신',inci:'Adenosine',cat:'주름·탄력',mol:'adenosine',act:'collagen',mark:'ring',reach:'epi',basis:'제조사 연관 시험',ev:2,one:'낮에도 쓰는 주름 성분',how:'여성 126명 시험에서 눈가 피부가 매끈해졌습니다.',st:'염기에 당을 붙인 분자',fn:'눈가 피부를 매끈하게',tip:'아주 적은 양이 기준이라 성분표 끝에 있어도 정상입니다.',std:'주름 고시 0.04%',refs:['p18489289']}),
  I({id:'ascorbic-acid',name:'아스코빅애씨드',inci:'Ascorbic Acid',cat:'주름·탄력',mol:'ascorbic',act:'antiox',mark:'oh',reach:'derm',basis:'사람 피부 조직검사',ev:3,one:'효과는 있고 보관이 문제',how:'활성산소를 대신 맞고, 콜라겐 설계도를 더 읽게 합니다.',st:'전자를 내주는 손잡이 둘',fn:'항산화, 콜라겐 신호',tip:'pH 3.5 아래, 10–20%. 갈색으로 변하면 새것으로 바꾸세요.',std:'일반 원료',refs:['p11207686','p11407971','p42761976'],story:'vitamin-c'}),
  I({id:'argireline',name:'아세틸헥사펩타이드-8',inci:'Acetyl Hexapeptide-8',cat:'주름·탄력',mol:'argireline',act:'surfacep',mark:'amide',reach:'sc',basis:'분자량으로 본 추정',ev:2,one:'주름 펩타이드의 대표',how:'작은 시험에서 눈가 주름이 줄었지만 깊이 들어가기엔 큽니다.',st:'아미노산 여섯 개',fn:'눈가 잔주름을 줄임',tip:'‘바르는 보톡스’는 과장입니다. 주사와 작용하는 깊이가 다릅니다.',std:'일반 원료',refs:['p23417317','p28150423','p41924746']}),
  I({id:'copper-peptide',name:'구리 펩타이드',inci:'Copper Tripeptide-1',cat:'주름·탄력',mol:'ghk',act:'surfacep',mark:'amine',reach:'sc',basis:'분자 성질로 본 추정',ev:1,one:'구리를 나르는 세 아미노산',how:'세포 실험은 많지만 바르는 사람 시험은 작고 적습니다.',st:'아미노산 셋이 구리를 문다',fn:'피부 재생 신호로 연구 중',tip:'직접 주사하는 유행은 화장품 근거와 무관하고 위험할 수 있습니다.',std:'일반 원료',refs:['p41924746']}),
  I({id:'bakuchiol',name:'바쿠치올',inci:'Bakuchiol',cat:'주름·탄력',mol:'bakuchiol',act:'collagen',mark:'oh',reach:'epi',basis:'사람 대상 시험',ev:2,one:'레티놀을 닮지 않은 대안',how:'44명 시험에서 레티놀과 비슷하게 주름과 색소가 줄고 덜 따가웠습니다.',st:'레티놀과 다른 식물 페놀',fn:'주름·색소 완화',tip:'하루 두 번 바른 시험입니다. 레티놀만큼 연구가 많지는 않습니다.',std:'일반 원료',refs:['p29947134']}),

  I({id:'salicylic-acid',name:'살리실릭애씨드',inci:'Salicylic Acid',cat:'각질·모공',mol:'salicylic',act:'pore',mark:'acid',reach:'sc',basis:'피부 투과 실험',ev:3,one:'기름을 타고 모공으로',how:'기름에 잘 녹아 모공 안의 묵은 각질을 헐겁게 합니다.',st:'고리에 붙은 산',fn:'모공 속 각질을 풀어 줌',tip:'AHA나 레티놀과 같은 날 겹치지 마세요.',std:'국내 씻어내지 않는 제품 0.5%',refs:['p15633967','p38590107','p38300170']}),
  I({id:'glycolic-acid',name:'글라이콜릭애씨드',inci:'Glycolic Acid',cat:'각질·모공',mol:'glycolic',act:'peel',mark:'acid',reach:'sc',basis:'사람 대상 시험',ev:3,one:'가장 작은 각질 산',how:'각질을 잇는 끈을 느슨하게 해 겉의 묵은 각질이 떨어집니다.',st:'탄소 둘짜리 산',fn:'겉 각질을 떼어 냄',tip:'4주 쓴 피부가 자외선에 더 예민해졌습니다. 낮에는 차단제가 필수입니다.',std:'일반 원료',refs:['p12713551']}),
  I({id:'lactic-acid',name:'락틱애씨드',inci:'Lactic Acid',cat:'각질·모공',mol:'lactic',act:'peel',mark:'acid',reach:'sc',basis:'문헌고찰',ev:2,one:'보습하며 떼는 산',how:'천연보습인자에도 들어 있어 각질을 풀면서 물도 잡습니다.',st:'손잡이가 하나 더 있는 산',fn:'각질을 풀고 보습',tip:'글라이콜릭애씨드가 따가운 건성 피부가 먼저 써 볼 만합니다.',std:'일반 원료',refs:['p40265493','wAADdry']}),
  I({id:'gluconolactone',name:'글루코노락톤',inci:'Gluconolactone',cat:'각질·모공',mol:'gluconolactone',act:'peel',mark:'oh',reach:'sc',basis:'문헌고찰',ev:2,one:'덜 따가운 각질 산',how:'손잡이가 많은 산이라 물을 끌어당기며 천천히 일합니다.',st:'OH가 많은 고리',fn:'순한 각질 관리와 보습',tip:'AHA가 따가웠다면 PHA라고 적힌 제품을 찾아보세요.',std:'일반 원료',refs:['p15002656','p19741713']}),
  I({id:'azelaic-acid',name:'아젤라익애씨드',inci:'Azelaic Acid',cat:'각질·모공',mol:'azelaic',act:'calm',mark:'acid',reach:'epi',basis:'메타분석',ev:3,one:'국내에서는 약으로만',how:'주사비, 여드름, 기미 시험 43건에서 기제보다 나았습니다.',st:'양 끝이 산인 사슬',fn:'붉은기와 색소를 함께',tip:'한국은 화장품에 넣지 못하게 합니다. 필요하면 진료로 처방받으세요.',std:'국내 화장품 사용 금지',rx:true,refs:['p37550898','p38300170','wAzeKR']}),

  I({id:'centella',name:'병풀 추출물',inci:'Centella Asiatica Extract',cat:'진정',mol:'asiaticoside_aglycone',act:'calm',mark:'oh',reach:'epi',basis:'사람 대상 시험',ev:2,one:'레이저 뒤 붉은기 시험',how:'30명이 얼굴 반쪽씩 견준 시험에서 붉은기가 덜했습니다.',st:'고리 다섯의 식물 분자',fn:'붉은기를 덜어 줌',tip:'추출물마다 들어 있는 양이 다릅니다. 시험은 표준화한 추출물이었습니다.',std:'일반 원료',refs:['p32310680']}),
  I({id:'licochalcone-a',name:'리코칼콘 A',inci:'Glycyrrhiza Inflata Root Extract',cat:'진정',mol:'licochalcone_a',act:'calm',mark:'conj',reach:'epi',basis:'사람 대상 시험',ev:2,one:'감초 한 종에만 있는 분자',how:'붉어지기 쉬운 피부에 쓴 시험이 여럿이지만 대부분 섞은 크림입니다.',st:'고리 둘을 잇는 이중결합',fn:'붉은기와 자극을 덜어 줌',tip:'성분표에서는 ‘창과감초뿌리추출물’을 찾으세요.',std:'일반 원료',refs:['p23731195','p26293170','p24163988','p29411520']}),
  I({id:'allantoin',name:'알란토인',inci:'Allantoin',cat:'진정',mol:'allantoin',act:'calm',mark:'amide',reach:'sc',basis:'동물 실험',ev:1,one:'오래 써 온 순한 성분',how:'동물 상처 실험에서 염증이 줄었습니다. 사람 시험은 적습니다.',st:'요소를 닮은 고리',fn:'자극 완화를 돕는 보조',tip:'주인공보다 조연입니다. 민감 피부 제품에 흔합니다.',std:'일반 원료',refs:['p20877959']}),
  I({id:'ectoin',name:'엑토인',inci:'Ectoin',cat:'진정',mol:'ectoin',act:'calm',mark:'acid',reach:'sc',basis:'사람 대상 시험',ev:3,one:'소금 호수 미생물의 방패',how:'미생물이 마르지 않으려고 만드는 분자로, 가려움과 염증 점수가 줄었습니다.',st:'물을 두르는 작은 고리',fn:'마름과 자극을 덜어 줌',tip:'아토피와 방사선 피부염 시험이 있습니다. 화장품은 의료기기 크림과 다릅니다.',std:'일반 원료',refs:['p23949258','p36038984','p37792331'],hidden:true}),

  I({id:'tocopherol',name:'토코페롤',inci:'Tocopherol',cat:'항산화',mol:'tocopherol',act:'antiox',mark:'oh',reach:'sc',basis:'돼지 피부 실험',ev:2,one:'기름 속의 항산화제',how:'지질이 산화되는 연쇄를 끊습니다. 비타민C와 함께일 때 더 잘합니다.',st:'고리 머리에 기름 꼬리',fn:'지질의 산화를 막음',tip:'소량이면 제품이 상하지 않게 하는 용도일 때가 많습니다.',std:'일반 원료',refs:['p16185284','p41690654']}),
  I({id:'ferulic-acid',name:'페룰릭애씨드',inci:'Ferulic Acid',cat:'항산화',mol:'ferulic',act:'antiox',mark:'conj',reach:'sc',basis:'돼지 피부 실험',ev:1,one:'비타민C를 지키는 짝',how:'비타민C, E에 0.5%를 더하자 빛 보호가 4배에서 8배가 됐습니다.',st:'빛을 흡수하는 식물 산',fn:'비타민C를 안정하게',tip:'비타민C 세럼을 고를 때 함께 들어 있는지 보세요.',std:'일반 원료',refs:['p16185284'],story:'vitamin-c'}),

  I({id:'bemotrizinol',name:'베모트리지놀',inci:'Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine',cat:'자외선차단',mol:'bemotrizinol',act:'uv',mark:'ring',reach:'top',basis:'제조사 연관 시험',ev:2,one:'UVA와 UVB를 함께',how:'빛을 삼켜 열로 내보내고, 약한 필터도 지켜 줍니다.',st:'고리 셋을 단 큰 분자',fn:'넓은 자외선 차단',tip:'손가락 두 마디 길이를 얼굴에 넉넉히 바르세요.',std:'국내 최대 10%',refs:['p11594052','p27561611','p22548392'],story:'sunscreen'}),
  I({id:'dhhb',name:'다이에틸아미노하이드록시벤조일헥실벤조에이트',short:'DHHB',inci:'Diethylamino Hydroxybenzoyl Hexyl Benzoate',cat:'자외선차단',mol:'dhhb',act:'uv',mark:'conj',reach:'top',basis:'문헌고찰',ev:2,one:'긴 UVA를 맡는다',how:'354 nm 근처의 UVA를 막으면서 빛에 잘 버팁니다.',st:'아민과 케톤이 가까운 고리',fn:'안정한 UVA 차단',tip:'이름이 길면 DHHB라고 기억하세요.',std:'국내 고시 원료',refs:['wFilt'],story:'sunscreen'}),
  I({id:'octinoxate',name:'에칠헥실메톡시신나메이트',inci:'Ethylhexyl Methoxycinnamate',cat:'자외선차단',mol:'octinoxate',act:'uv',mark:'conj',reach:'top',basis:'문헌고찰',ev:2,one:'오래된 UVB 필터',how:'311 nm 근처의 UVB를 막습니다. UVA는 다른 필터가 맡아야 합니다.',st:'고리와 기름 꼬리',fn:'UVB 차단',tip:'PA 표시가 함께 있는지 확인하세요.',std:'국내 고시 원료',refs:['p33583116'],story:'sunscreen'}),

  I({id:'collagen',name:'콜라겐',inci:'Soluble Collagen',cat:'화제 성분',mol:'collagen_tri',act:'collagentop',mark:'amide',reach:'top',basis:'분자량으로 본 추정',ev:0,one:'바르면 표면의 보습막',how:'분자량 약 30만이라 각질층을 지나기 어렵습니다.',st:'사슬 셋이 꼬인 밧줄',fn:'표면 보습막',tip:'보습제로 보면 괜찮고, 진피를 채운다는 말은 믿지 마세요.',std:'일반 원료',refs:['p10839713','wColl88'],story:'collagen'}),
  I({id:'pdrn',name:'PDRN',inci:'Sodium DNA / Hydrolyzed DNA',cat:'화제 성분',mol:'damp',act:'dnatop',mark:'phosphate',reach:'top',basis:'분자 크기로 본 추정',ev:1,one:'주사의 이름을 빌린 크림',how:'크고 음전하를 띠어 피부에 들어가기 어렵습니다. 바른 시험은 초기입니다.',st:'음전하를 띤 DNA 조각',fn:'도포 근거는 초기 단계',tip:'주사 결과로 크림을 광고하면 걸러 들으세요.',std:'일반 원료',refs:['p41012473','p42430369','p39645667'],story:'pdrn'})
  ];
  /* each job as two pictures: the skin before, and the skin with the molecule at work */
  var M=function(o,m,y0,y1){return Object.assign({mol:m,show:1,go:1,y0:y0,y1:y1},o);};
  FN.ACT={
    humectant:function(m){return [{cam:K.SC,damage:.25,tewl:.6,water:.1},M({cam:K.SC,damage:.10,tewl:.2,water:1,swell:.8},m,-.3,-1.5),'물이 빠져나가는 각질층','물이 붙들린 각질층'];},
    lipid:function(m){return [{cam:K.GAP,lip:1,gap:.62,fill:0,mess:1},{cam:K.GAP,lip:1,gap:.62,fill:.62,mess:0},'지질이 빠져 흐트러진 층','지질이 채워져 가지런한 층'];},
    occlusive:function(m){return [{cam:K.SURF,damage:.3,tewl:1},M({cam:K.SURF,damage:.2,tewl:.12,film:.65,filmH:.26,filmC:'#f3ead6'},m,.15,-.05),'물이 날아가는 표면','막이 덮인 표면'];},
    polymer:function(){return [{cam:K.SURF,damage:.2,tewl:.8},{cam:K.SURF,damage:.1,tewl:.2,haL:1,haW:1,haS:.6,haG:.7,water:.5},'물이 날아가는 표면','물 그물이 덮인 표면'];},
    transfer:function(m){return [{cam:K.BASAL,mel:1,xfer:1},M({cam:K.BASAL,mel:1,xfer:.2},m,-3.3,-4.5),'색소 알갱이가 옮겨 가는 표피','옮겨 가는 길이 좁아진 표피'];},
    make:function(m){return [{cam:K.BASAL,mel:1,xfer:.9},M({cam:K.BASAL,mel:.35,xfer:.35},m,-3.6,-5.0),'색소를 많이 만드는 세포','색소를 덜 만드는 세포'];},
    peel:function(m){return [{cam:K.SURF,damage:.35},M({cam:K.SURF,peel:.75},m,-.1,-.45),'묵은 각질이 쌓인 표면','겉 각질이 떨어지는 표면'];},
    pore:function(m){return [{cam:K.PORE,plug:1,red:.4},M({cam:K.PORE,plug:.35,loose:1,tx:0,tw:.5},m,-.6,-2.6),'각질과 피지로 막힌 모공','막힌 것이 풀리는 모공'];},
    collagen:function(m){return [{cam:K.DERM,thick:.72,brk:.6},M({cam:K.DERM,thick:1.18,sig:1},m,-6.6,-9.4),'성글어진 진피','신호를 받아 채워지는 진피'];},
    calm:function(m){return [{cam:[0,-4.0,7.4,.18,.08],red:1,damage:.5},M({cam:[0,-4.0,7.4,.18,.08],red:.15,damage:.15},m,-2.0,-4.6),'붉게 달아오른 피부','가라앉은 피부'];},
    antiox:function(m){return [{cam:K.EPI,uva:1,rad:1},M({cam:K.EPI,uva:1,rad:1,quench:1},m,-2.2,-4.6),'빛이 만든 활성산소','대신 맞아 꺼진 활성산소'];},
    uv:function(m){return [{cam:K.SURF,uva:1,uvb:1,rad:.6},{cam:K.SURF,film:.85,filmH:.46,filmC:'#f4ecd8',filt:m,filtS:1,uva:1,uvb:1,shield:1},'그대로 들어오는 자외선','막에서 열로 바뀌는 자외선'];},
    surfacep:function(m){return [{cam:K.SC,damage:.2,tewl:.4},M({cam:K.SC,water:.5,swell:.3},m,-.1,-.75),'바르기 전 각질층','각질층 위쪽에 머무는 펩타이드'];},
    collagentop:function(){return [{cam:K.SURF,damage:.25,tewl:.7},{cam:K.SURF,colS:1,colP:1,water:.6,tewl:.12},'물이 날아가는 표면','표면에 누운 콜라겐'];},
    dnatop:function(){return [{cam:K.SURF,damage:.2,tewl:.5},{cam:K.SURF,dnaS:1,dnaP:1,water:.2},'바르기 전 표면','표면에 남은 DNA'];}
  };
  var BG={'보습·장벽':'#d3dcdc','미백':'#dcdcc6','주름·탄력':'#e2cdb6','각질·모공':'#dcd6c8','진정':'#d2dbd0','항산화':'#dedcbf','자외선차단':'#e4dcbc','화제 성분':'#dfd0c8'};
  FN.ingById=function(id){return FN.ING.filter(function(i){return i.id===id;})[0];};
  /* five beats for any ingredient: whole molecule, the part that works, skin before, skin after, how to use it */
  /* what the marked part of each molecule is: [label or 0, one line, heading for molecules with no marked part] */
  var SEE={
    'glycerin':[0,'탄소 셋에 OH기가 하나씩, 모두 세 개 달려 있습니다.'],
    'sodium-hyaluronate':[0,'당 두 개가 한 마디이고, 이 마디가 길게 되풀이됩니다.'],
    'panthenol':[0,'끝의 OH기 하나가 산으로 바뀌면 비타민 B5가 됩니다.'],
    'ceramide-np':['물 쪽을 향하는 머리','머리는 물과 어울리고, 두 꼬리는 기름과 어울립니다.'],
    'cholesterol':['물 쪽을 향하는 끝','OH기 하나만 물 쪽을 보고, 고리는 기름 층에 박힙니다.'],
    'urea':['물과 손잡는 곳','질소 둘과 산소 하나가 모두 물과 결합합니다.'],
    'pca':[0,'산성 끝이 소듐과 짝을 지어 물에 잘 녹는 염이 됩니다.'],
    'betaine':['음전하를 띠는 끝','이쪽 끝은 음전하, 반대쪽 질소는 양전하를 띱니다.'],
    'squalane':[0,'탄소와 수소뿐이고 이중결합이 없어 산소와 잘 반응하지 않습니다.'],
    'dimethicone':[0,'뼈대는 규소와 산소, 겉은 메틸기라 물과 섞이지 않습니다.','규소와 산소가 번갈아 잇는다'],
    'petrolatum':[0,'길이가 다른 탄화수소가 섞인 원료입니다. 화면은 그중 한 사슬입니다.'],
    'niacinamide':[0,'질소가 든 고리에 아마이드가 붙어 있습니다.'],
    'arbutin':['효소 자리에 들어가는 고리','하이드로퀴논 고리에 포도당이 붙은 모양입니다.'],
    'ethyl-ascorbic':['남아 있는 OH기','비타민C의 3번 자리 하나만 에틸기로 덮었습니다.'],
    'ascorbyl-glucoside':[0,'비타민C의 2번 자리에 포도당이 붙어 공기와 빛에 잘 버팁니다.'],
    'bisabolol':['하나뿐인 OH기','나머지는 기름진 고리와 사슬이라 기름에 녹습니다.'],
    'tranexamic-acid':[0,'한쪽 끝은 산, 반대쪽 끝은 아민입니다. 아미노산 라이신과 닮았습니다.'],
    'thiamidol':['효소 자리에 들어가는 고리','OH기 둘이 붙은 레조시놀 고리에 황이 든 고리가 이어졌습니다.'],
    'butylresorcinol':['효소 자리에 들어가는 고리','레조시놀 고리에 탄소 넷짜리 사슬이 붙었습니다.'],
    'cysteamine':[0,'황 원자가 끝에 있습니다. 특유의 냄새도 여기서 납니다.'],
    'kojic-acid':[0,'나란히 놓인 산소 둘이 금속을 집게처럼 잡습니다.'],
    'retinol':['산으로 바뀌는 끝','끝의 OH기가 알데하이드를 거쳐 산으로 바뀝니다.'],
    'retinal':[0,'끝이 알데하이드입니다. 한 번 더 산화되면 산이 됩니다.'],
    'retinyl-palmitate':[0,'레티놀 끝에 탄소 열여섯 개짜리 지방산이 붙어 있습니다.'],
    'adenosine':['질소가 든 고리','고리에 당이 붙은 모양으로, 에너지 분자 ATP의 일부이기도 합니다.'],
    'ascorbic-acid':['전자를 내주는 곳','나란한 OH기 둘이 전자를 내주고 자신이 먼저 산화됩니다.'],
    'argireline':[0,'아미노산 여섯 개가 이 이음매로 이어졌습니다.'],
    'copper-peptide':['구리를 잡는 질소','아미노산 셋의 질소가 구리 하나를 감싸 쥡니다.'],
    'bakuchiol':['고리에 붙은 OH기','비타민A와 구조가 다릅니다. 페놀 고리에 기름진 사슬이 붙었습니다.'],
    'salicylic-acid':[0,'산이 벤젠 고리에 바로 붙어 있어 물보다 기름과 잘 섞입니다.'],
    'glycolic-acid':[0,'탄소가 둘뿐이라 AHA 가운데 가장 작습니다.'],
    'lactic-acid':[0,'글라이콜릭애씨드보다 탄소가 하나 더 많습니다.'],
    'gluconolactone':[0,'OH기가 네 개입니다. 고리가 물을 만나 열리면 산이 됩니다.'],
    'azelaic-acid':[0,'탄소 아홉 개짜리 사슬의 양 끝이 모두 산입니다.'],
    'centella':[0,'병풀의 대표 성분은 고리 다섯 개가 붙은 뼈대를 갖습니다.'],
    'licochalcone-a':['이어진 이중결합','두 고리를 잇는 이 다리가 칼콘 계열의 특징입니다.'],
    'allantoin':['질소와 산소가 모인 곳','작은 고리 안팎에 질소가 네 개 있습니다.'],
    'ectoin':['음전하를 띠는 끝','음전하 끝과 양전하 고리가 함께 물 분자를 둘레에 붙잡습니다.'],
    'tocopherol':['수소를 내주는 곳','고리의 OH기가 수소를 내주어 라디칼을 멈춥니다.'],
    'ferulic-acid':['이어진 이중결합','고리에서 산까지 결합이 이어져 라디칼을 넓게 나눠 가집니다.'],
    'bemotrizinol':['빛을 받는 고리','가운데 고리 둘레에 벤젠 고리 셋이 붙어 있습니다.'],
    'dhhb':[0,'고리와 C=O가 이어진 자리가 긴 파장의 빛을 받습니다.'],
    'octinoxate':[0,'고리에서 에스터까지 이중결합이 이어져 있습니다.'],
    'collagen':[0,'아미노산 천여 개가 이 이음매로 이어져 사슬 하나가 됩니다.'],
    'pdrn':[0,'DNA 조각입니다. 뼈대의 인산기마다 음전하가 하나씩 있습니다.']
  };
  FN.ingFilm=function(x){
    var a=FN.ACT[x.act](x.mol),nm=x.short||x.name,w=SEE[x.id]||[0,x.how],GN={oh:'물과 손잡는 곳',acid:'산성 끝',amide:'아미노산 이음매',amine:'질소 손잡이',ring:'단단한 고리',conj:'빛을 받는 곳',ester:'떨어져 나갈 꼬리',keto:'금속을 무는 곳',sugar:'붙어 있는 당',ald:'한 단계만 남은 끝',phosphate:'음전하를 띠는 곳',cn:'시아노기',thiol:'황 손잡이'};
    if(x.mol==='niacinamide')GN.amide='비타민 B3의 손잡이';
    return {id:'i-'+x.id,title:x.name,ground:BG[x.cat]||'#e3d6cf',tilt:-.85,ing:x,beats:[
      {h:'mol:'+x.mol,name:nm,head:x.one,body:x.inci.length>38?x.inci.slice(0,38)+'…':x.inci,st:x.st,fn:x.fn,refs:x.refs},
      {h:'mol:'+x.mol,name:nm,mark:x.mark,head:x.mark?'일하는 부분은 여기':w[2]||'기름진 사슬이 전부다',body:w[1],st:x.st,fn:x.fn,groups:x.mark?[[x.mark,w[0]||GN[x.mark]||'작용하는 곳']]:[],refs:x.refs},
      {s:a[0],name:'바르기 전',head:a[2],body:'아래로 내리면 '+nm+FN.josa(nm,'이','가')+' 들어갑니다.',st:x.st,fn:x.fn},
      {s:a[1],name:nm,head:a[3],body:x.how,st:x.st,fn:x.fn,reach:x.reach,basis:x.basis,refs:x.refs},
      {h:'mol:'+x.mol,name:nm,head:FN.EV[x.ev],body:x.tip,st:x.st,fn:x.fn,link:x.story?['#'+x.story,FN.STORIES[x.story].nav+' 연대기']:['#dictionary','사전으로'],refs:x.refs}
    ]};
  };
  FN.josa=function(w,a,b){var c=w.charCodeAt(w.length-1);if(c<0xac00||c>0xd7a3)return /[aeiouAEIOU]$/.test(w)?b:(/N$/.test(w)?a:b);return (c-0xac00)%28?a:b;};
})();
