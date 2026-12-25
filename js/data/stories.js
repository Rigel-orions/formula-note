/* stories.js - the scroll films. One beat = one screen: a headline, one sentence, one picture.
   h: shape in the air ('text:','mol:','wet:','chain:'). s: numbers for the skin block (see skin.js ZERO). cam: [x, y, height shown, yaw, pitch].
   y: year on the time ruler. st / fn: what changed in the structure, what changed in the job it does. mark: group lit up on arrival.
   nm: absorption peaks shown on the light strip. reach: how deep, basis: what that claim rests on. refs: keys in refs.js */
(function(){
  'use strict';
  var FN=window.FN=window.FN||{};
  /* camera stops used again and again */
  var SURF=[0,-.15,4.8,.22,.26],SC=[0,-.75,4.2,.20,.18],GAP=[0,-.70,.50,.10,.04],EPI=[0,-3.3,6.4,.18,.08],BASAL=[.25,-4.2,5.0,.16,.06],DERM=[0,-7.9,8.2,-.16,.06],ALL=[0,-5.6,15.5,.30,.20],PORE=['pore',-1.7,6.4,-.06,.14];
  FN.CAMS={SURF:SURF,SC:SC,GAP:GAP,EPI:EPI,BASAL:BASAL,DERM:DERM,ALL:ALL,PORE:PORE};
  var LIPS=[['세라마이드',[-.055,-.655,.05]],['콜레스테롤',[.03,-.755,.05]]];

  FN.STORIES={
  home:{id:'home',title:'포뮬라 노트',ground:'#e3d6cf',hint:'아래로 내려 피부 속으로',
    hero:{wm:'포뮬라 노트',title:'화장품 전성분 마스터',sub:'논문과 규제 자료로 확인한 성분 정보'},beats:[
    {name:'포뮬라 노트',head:'바른 성분은 어디까지 갈까',body:'화장품이 닿는 층을 따라 피부 속으로 내려갑니다.',link:['#skin','내 피부에 맞는 성분']},
    {s:{cam:[0,-4.6,15.5,.34,.22]},name:'피부 단면',head:'세 겹의 벽',body:'각질층, 표피, 진피. 성분마다 멈추는 층이 다릅니다.',
      calls:[['각질층',[-1.5,-.8,.1]],['표피',[-1.5,-3.2,.1]],['진피',[-1.5,-8,.1]]],refs:['p14690333'],more:'팔·어깨·엉덩이 피부를 잰 연구에서 각질층은 평균 0.011–0.018 mm, 그 아래 살아 있는 표피는 0.057–0.082 mm였습니다. 화면의 두께 비율과 분자 크기는 알아보기 쉽게 키운 것입니다.'},
    {s:{cam:SURF,film:.75,filmH:.42,filmC:'#f6ecd4',filt:'bemotrizinol',filtS:1,uva:1,uvb:1,shield:1},name:'표면',head:'막으로 일하는 성분',body:'자외선차단제와 큰 히알루론산은 표면에 남아 일합니다.',reach:'top',link:['#sunscreen','자외선차단제 이야기'],refs:['p26431814']},
    {s:{cam:SC,water:1,mol:'glycerin',show:1,go:1,y0:-.3,y1:-1.3},name:'각질층',head:'물을 붙잡는 층',body:'글리세린과 요소 같은 작은 분자가 각질 사이에 스며 물을 잡습니다.',reach:'sc',link:['#i-glycerin','글리세린 보기'],refs:['p18510666','p24817485']},
    {s:{cam:GAP,lip:1,gap:.5,fill:.5},name:'세포 사이',head:'벽돌 사이의 시멘트',body:'세라마이드, 콜레스테롤, 지방산이 층층이 물길을 막습니다.',reach:'sc',link:['#ceramide','세라마이드 이야기'],calls:LIPS,refs:['p37666282','p8618046']},
    {s:{cam:BASAL,mel:1,xfer:.45,mol:'niacinamide',show:1,go:1,y0:-3.3,y1:-4.5},name:'표피',head:'색을 나르는 길',body:'나이아신아마이드는 색소 알갱이가 옮겨 가는 것을 줄입니다.',reach:'epi',basis:'사람 시험·배양 세포',link:['#i-niacinamide','나이아신아마이드 보기'],refs:['p12100180','p15946237']},
    {s:{cam:DERM,mol:'retinoic_acid',show:1,go:1,y0:-6.6,y1:-9.4,sig:1,thick:1.18},name:'진피',head:'탄력을 만드는 층',body:'바르는 성분 가운데 여기까지 신호를 보내는 것은 드뭅니다.',reach:'derm',basis:'사람 피부 조직검사',link:['#retinoid','레티노이드 이야기'],refs:['p7561157','p17515510','p11407971']},
    {s:{cam:[0,-1.7,9.4,.26,.24],colS:1,colP:1},name:'들어가지 못하는 것',head:'바르는 콜라겐은 여기서 멈춘다',body:'분자가 너무 커서 각질층 위에 남습니다.',reach:'top',link:['#collagen','콜라겐 이야기'],refs:['p10839713']}
  ]},

  history:{id:'history',title:'화장품 성분 백 년',nav:'성분 백 년',ground:'#ddd8cf',tilt:-.9,lead:'1933년부터 2026년까지, 한 줄로',beats:[
    {h:'text:성분\n백 년',name:'성분 백 년',head:'분자가 바뀌면 하는 일도 바뀐다',body:'연도를 따라 구조와 기능이 함께 달라지는 과정입니다.'},
    {h:'mol:pantothenic',y:1933,when:'1933',name:'판토텐산',mark:'acid',head:'모든 곳에 있던 비타민',body:'어디에나 있다는 뜻의 그리스어로 이름을 지었습니다.',st:'끝이 산인 작은 분자',fn:'비타민 B5',link:['#panthenol','판테놀 연대기'],refs:['wWilliams']},
    {h:'chain:long',y:1934,when:'1934',name:'히알루론산',head:'소의 눈에서 나온 보습',body:'이듬해 유리체에서 긴 당 사슬이 발견됩니다.',st:'두 당이 되풀이되는 긴 사슬',fn:'물을 품는 겔',link:['#hyaluronic','히알루론산 연대기'],refs:['p33099534']},
    {s:{cam:SURF,damage:.7,tewl:.8,film:.75,filmH:.34,filmC:'#f4ead2',mol:'panthenol',show:1,go:.55,y0:-.2,y1:-1.1},y:1944,when:'1944',name:'판테놀 연고',head:'비타민이 연고가 되다',body:'산을 알코올로 바꾼 판테놀이 상처 연고로 나옵니다.',st:'산 → 알코올',fn:'상처를 덮고 보호',reach:'sc',refs:['p28503966']},
    {h:'mol:retinoic_acid',y:1971,when:'1971',name:'레티노익애씨드',mark:'acid',head:'비타민 A가 약이 되다',body:'여드름약으로 허가되고, 15년 뒤 주름에서도 효과가 보고됩니다.',st:'수용체에 꼭 맞는 산',fn:'세포에 직접 신호',link:['#retinoid','레티노이드 연대기'],refs:['p3771853']},
    {h:'mol:octinoxate',y:1978,when:'1978',name:'SPF의 시작',mark:'conj',head:'차단에 숫자가 붙다',body:'미국이 SPF를 받아들입니다. 이 숫자는 UVB만 말합니다.',st:'빛을 받는 고리와 사슬',fn:'UVB를 막는다',nm:[311],link:['#sunscreen','유기자차 연대기'],refs:['p33583116']},
    {h:'chain:mid',y:1983,when:'1983',name:'발효 히알루론산',head:'닭 볏에서 발효 탱크로',body:'미생물이 만들기 시작하자 화장품에 넣을 만큼 많아졌습니다.',st:'같은 사슬, 다른 생산법',fn:'의료 재료에서 보습제로',refs:['wShiseido','wHAfer']},
    {s:{cam:SC,damage:.9,tewl:.9},y:1991,when:'1991',name:'세라마이드의 빈자리',head:'벽이 새는 이유를 찾다',body:'아토피 피부의 각질층에서 세라마이드가 줄어 있었습니다.',st:'지질층이 끊긴 각질층',fn:'물막이가 약해짐',link:['#ceramide','세라마이드 연대기'],refs:['p2007790']},
    {h:'mol:ascorbic',y:2001,when:'2001',name:'비타민C',mark:'oh',head:'들어가는 조건이 밝혀지다',body:'pH 3.5보다 낮아야 하고, 20%를 넘기면 더 늘지 않았습니다.',st:'전자를 내주는 두 손잡이',fn:'활성산소를 대신 맞는다',link:['#vitamin-c','비타민C 연대기'],refs:['p11207686']},
    {s:{cam:DERM,mol:'retinol',show:1,go:1,y0:-6.6,y1:-9.4,sig:1,thick:1.18},y:2007,when:'2007',name:'레티놀의 증명',head:'약이 아닌 레티놀도 진피를 바꾼다',body:'24주 뒤 새 콜라겐이 늘었습니다.',st:'산보다 두 단계 앞선 알코올',fn:'진피에 새 콜라겐',reach:'derm',basis:'사람 피부 조직검사',refs:['p17515510']},
    {s:{cam:[0,-1.0,5.4,-.2,.16],haL:1,haW:1,haS:1,haG:1,water:.8,swell:.6},y:2016,when:'2016',name:'크기를 나누다',head:'작은 것만 각질층을 지난다',body:'히알루론산도 크기에 따라 닿는 곳이 달랐습니다.',st:'긴 사슬 → 짧은 조각',fn:'표면 보습에서 각질층 속으로',reach:'epi',basis:'사람 피부 라만 측정',refs:['p25877232']},
    {h:'mol:mce',y:2023,when:'2023',name:'긴 자외선 필터',mark:'conj',head:'마지막 빈칸을 막다',body:'한국도 370–400 nm를 막는 필터 MCE를 허용합니다.',st:'긴 파장에 맞춘 사슬',fn:'긴 UVA까지 막는다',nm:[385],refs:['p37655436','wMCE']},
    {h:'chain:dna',y:2026,when:'2026',name:'PDRN',head:'다음 질문이 시작되다',body:'바르는 PDRN의 첫 비교 시험이 나왔습니다. 재현은 이제부터입니다.',st:'음전하를 띤 긴 DNA 조각',fn:'주사 근거, 도포는 초기',link:['#pdrn','PDRN 이야기'],refs:['p42430369','p41012473']}
  ]},

  panthenol:{id:'panthenol',title:'판테놀의 다섯 세대',nav:'판테놀',ground:'#e4d2c8',tilt:-.78,lead:'상처 연고에서 지질 장벽 크림까지',beats:[
    {h:'text:판테놀',name:'판테놀',head:'비타민에서 시작한 보습제',body:'공식 세대 구분은 없습니다. 연구 순서로 다섯 단계로 나눴습니다.',more:'‘판테놀 1세대, 2세대’라는 공식 분류는 찾지 못했습니다. 이 사이트가 발표된 연구의 순서와 내용을 보고 나눈 구분입니다.'},
    {h:'mol:pantothenic',y:1933,when:'1933',name:'판토텐산',mark:'acid',head:'어디에나 있던 비타민',body:'이름은 ‘모든 곳에서’라는 그리스어에서 왔습니다.',st:'한쪽 끝이 산',fn:'비타민 B5',groups:[['acid','산성 끝']],refs:['wWilliams']},
    {h:'mol:panthenol',y:1944,when:'1944',name:'덱스판테놀',mark:'oh',head:'산을 알코올로 바꾸다',body:'산보다 안정하고, 피부에 들어가면 다시 비타민 B5가 됩니다.',st:'산 → 알코올',fn:'연고에 넣을 수 있게 됨',groups:[['oh','물과 손잡는 곳'],['amide','가운데 이음매']],refs:['p12113650','p28503966']},
    {s:{cam:SURF,damage:.8,tewl:.9,film:.75,filmH:.34,filmC:'#f4ead2',mol:'panthenol',show:1,go:.55,y0:-.2,y1:-1.1},y:1944,when:'1944',name:'1세대 상처 연고',head:'갈라진 벽을 덮다',body:'첫 연고는 상처와 기저귀 발진에 썼습니다.',st:'연고 속 덱스판테놀',fn:'덮어서 보호',reach:'sc',basis:'문헌고찰',refs:['p28503966']},
    {h:'wet:panthenol',y:2000,when:'2000',name:'2세대 보습·장벽',mark:'oh',head:'손잡이 셋이 물을 잡는다',body:'작은 분자에 물과 손잡는 자리가 셋 있습니다.',st:'OH 세 개',fn:'물을 끌어당김',refs:['p10965426']},
    {s:{cam:SC,damage:.25,tewl:.35,water:.9,swell:.7,mol:'panthenol',show:1,go:1,y0:-.3,y1:-2.4},y:2000,when:'2000',name:'2세대 보습·장벽',head:'새는 물이 줄었다',body:'7일 동안 바르자 수분은 늘고 새어 나가는 물은 줄었습니다.',st:'각질층 사이에 스민 분자',fn:'보습과 장벽 회복',reach:'epi',basis:'사람 대상 시험',refs:['p10965426','p19753737']},
    {s:{cam:[0,-.9,5.2,-.18,.18],damage:.10,tewl:.18,water:1,swell:.9,mol:'panthenol',show:1,go:1,y0:-.3,y1:-2.8},y:2011,when:'2011',name:'3세대 농도의 답',head:'0.5%, 1%, 5% 중에서',body:'30일 뒤 수분 손실을 낮춘 것은 1%와 5%였습니다.',st:'분자는 그대로, 농도를 바꿈',fn:'1%부터 장벽 효과',reach:'epi',basis:'사람 대상 시험',refs:['p21982351','p14641355']},
    {h:'mol:panthenyl_triacetate',y:2012,when:'2012',name:'4세대 기름에 녹는 판테놀',mark:'ester',head:'손잡이에 뚜껑을 씌우다',body:'물 손잡이 셋을 아세틸기로 덮어 기름에 녹게 했습니다.',st:'OH 셋 → 아세틸 셋',fn:'기름에 녹음',groups:[['ester','새로 붙은 뚜껑']],refs:['p22487447','p28744121']},
    {s:{cam:[0,-1.3,5.6,.2,.16],mol:'panthenyl_triacetate',show:1,go:1,y0:-.2,y1:-1.1,mol2:'panthenol',show2:1,go2:1,y02:-2.0,y12:-3.2,water:.5},y:2012,when:'2012',name:'4세대 기름에 녹는 판테놀',head:'들어가면 뚜껑이 떨어진다',body:'피부 속에서 천천히 판테놀로 돌아옵니다.',st:'아세틸 셋 → OH 셋',fn:'천천히 풀리는 저장형',reach:'epi',basis:'제조사 연관 시험',refs:['p22487447']},
    {s:{cam:GAP,lip:1,gap:.45,fill:.45},y:2016,when:'2016',name:'5세대 지질 구조',head:'벽의 층을 다시 세우다',body:'22일 바른 피부의 지질층 길이는 약 121, 비교군은 36이었습니다.',st:'판테놀과 지질을 함께',fn:'지질층을 정돈',reach:'sc',basis:'제조사 연관 시험',refs:['p27425824','p27388135'],more:'단위는 1,000 nm²당 지질층 길이(nm)입니다. 이 시험은 판테놀 하나가 아니라 판테놀을 넣은 보습제 전체를 본 것이고, 제조사(바이엘)가 관여했습니다.'},
    {h:'mol:panthenol',y:2025,when:'2025',name:'지금의 판테놀',head:'혼자보다 함께',body:'병풀, 세라마이드와 섞은 크림이 나왔지만 비교군 없는 관찰 연구입니다.',st:'여러 성분의 조합',fn:'진정·장벽 복합',refs:['p40682399','p36177798','p28095635'],more:'미국 화장품 원료 안전성 검토(CIR)는 현재 사용 방식에서 안전하다고 봤습니다. 드물지만 판테놀 접촉 알레르기 사례도 보고돼 있습니다.'}
  ]},

  hyaluronic:{id:'hyaluronic',title:'히알루론산의 연대기',nav:'히알루론산',ground:'#ccd9dc',lead:'소의 눈에서 미생물 발효까지',beats:[
    {h:'text:히알루\n론산',name:'히알루론산',head:'눈에서 찾은 보습 성분',body:'의료용으로 먼저 쓰였고, 발효 생산이 화장품의 문을 열었습니다.'},
    {h:'mol:ha_unit',y:1934,when:'1934',name:'두 당의 짝',mark:'oh',head:'소의 눈에서 발견',body:'마이어와 파머가 유리체에서 찾아낸 사슬의 한 마디입니다.',st:'두 당이 짝을 이룬 마디',fn:'마디마다 물을 붙잡음',groups:[['oh','물과 손잡는 곳'],['acid','음전하를 띠는 곳']],refs:['p33099534']},
    {h:'chain:long',y:1979,when:'1979',name:'긴 사슬',head:'닭 볏에서 얻다',body:'정제한 히알루론산은 눈 수술용 재료로 먼저 자리 잡았습니다.',st:'수천 마디가 이어진 사슬',fn:'눈 수술용 점탄성 재료',refs:['wBalazs'],more:'허가 연도는 자료에 따라 1979년과 1980년으로 갈립니다.'},
    {h:'chain:mid',y:1983,when:'1983',name:'발효 생산',head:'닭 볏에서 발효 탱크로',body:'미생물이 만들기 시작하자 화장품에 넣을 만큼 많아졌습니다.',st:'사슬은 같고 만드는 법이 바뀜',fn:'화장품 보습제로',refs:['wShiseido','wHAfer'],more:'시세이도는 1983–84년 발효 생산을 회사 연혁에 적고 있습니다. 어떤 제품이 세계 최초였는지는 독립된 자료로 확인하지 못했습니다.'},
    {s:{cam:SURF,haL:1,haW:1},y:1983,when:'1983',name:'발효 생산',head:'피부 위의 물 그물',body:'큰 사슬은 피부에 들어가지 않고 표면에서 물을 품습니다.',st:'긴 사슬이 엉킨 막',fn:'표면 보습막',reach:'top',basis:'사람 피부 라만 측정',refs:['p25877232','p19636067']},
    {h:'mol:ha_acetyl',y:1994,when:'1994',name:'아세틸화 히알루론산',mark:'ester',head:'기름과도 친해지다',body:'물 손잡이 일부를 아세틸기로 바꿔 피부에 더 잘 붙게 했습니다.',st:'OH 일부 → 아세틸',fn:'피부에 달라붙음',groups:[['ester','새로 붙은 아세틸기'],['oh','남은 물 손잡이']],refs:['wAcHA'],more:'근거는 개발사 특허입니다. 독립된 비교 시험은 찾지 못했습니다.'},
    {h:'chain:short',y:2005,when:'2005',name:'작게 자른 사슬',head:'같은 이름, 다른 길이',body:'안전한 균주로 만드는 길이 열리고, 크기를 나눠 쓰게 됩니다.',st:'긴 사슬 → 짧은 조각',fn:'크기를 골라 쓰기',refs:['p16000785']},
    {s:{cam:SC,haL:.9,haW:1,haS:1,haG:1,water:.7,swell:.6},y:2011,when:'2011',name:'크기 비교 시험',head:'다섯 크기를 견주다',body:'모두 수분이 늘었고, 주름 깊이는 50과 130 kDa만 줄었습니다.',st:'50–2,000 kDa',fn:'작은 것은 주름 깊이까지',reach:'sc',basis:'사람 대상 시험',refs:['p22052267','p24688623'],more:'여성 76명이 0.1% 크림을 60일 썼습니다. 견준 크기는 50, 130, 300, 800, 2,000 kDa입니다.'},
    {s:{cam:[0,-1.0,5.4,-.2,.16],haL:1,haW:1,haS:1,haG:1,water:.8,swell:.6},y:2016,when:'2016',name:'어디까지 들어가나',head:'작은 것만 각질층을 지난다',body:'20–300 kDa는 지났고 1,000 kDa가 넘으면 지나지 못했습니다.',st:'20–300 kDa 조각',fn:'각질층 안쪽 보습',reach:'epi',basis:'사람 피부 라만 측정',refs:['p25877232','p10571728'],more:'1999년 연구는 바른 히알루론산이 피부 여러 층에서 발견됐다고 보고해 결과가 서로 다릅니다.'},
    {h:'chain:net',y:2020,when:'2020년대',name:'그물 히알루론산',head:'이어 묶어 오래 두다',body:'사슬끼리 묶은 유도체입니다. 독립된 비교 시험은 찾지 못했습니다.',st:'사슬 사이를 잇는 다리',fn:'표면에 오래 남는다는 설명',more:'가교 폴리머와 양이온 유도체의 장점은 대부분 원료사 설명에만 나옵니다. 처음 나온 해를 확인하지 못해 ‘2020년대’로만 적었습니다.'},
    {h:'wet:ha_unit',y:2024,when:'2024',name:'1,000배의 진실',head:'제 무게의 1,000배는 아니다',body:'단단히 붙는 물은 제 무게의 1배가 안 됐습니다.',st:'1 g에 물 0.36–0.86 g',fn:'글리세린은 1 g에 1.23 g',refs:['wBorchers'],more:'묽은 용액이 끈적하게 물을 품는 것과 분자에 붙는 물은 다른 이야기입니다. 이 논문은 1,000배라는 숫자의 출처를 추적했지만 근거를 찾지 못했습니다.'}
  ]},

  sunscreen:{id:'sunscreen',title:'유기자차의 진화',nav:'자외선차단제',ground:'#e4dcbc',tilt:-.95,lead:'햇볕 화상 막기에서 400 nm까지',strip:true,beats:[
    {h:'text:유기\n자차',name:'유기자차',head:'빛을 삼키는 분자',body:'자외선을 받아 열로 내보내는 탄소 화합물의 백 년입니다.'},
    {s:{cam:[0,-3.9,14.2,.22,.10],uva:1,uvb:1,brk:.8,thick:.75,red:.5,rad:.7},name:'두 가지 자외선',head:'깊이가 다르다',body:'UVB는 표피에서 화상을, UVA는 진피에서 노화를 일으킵니다.',calls:[['UVB',[-1.3,-2.6,.3]],['UVA',[-1.3,-8.2,.3]]],refs:['p7252245','p33583116','p23732711']},
    {h:'mol:paba',y:1976,when:'1976',name:'PABA',mark:'conj',head:'가장 많이 쓰인 첫 주자',body:'UVB를 막았지만 알레르기가 문제가 되어 밀려났습니다.',st:'고리 하나에 산과 아민',fn:'UVB만 막음',nm:[295],groups:[['conj','빛을 받는 곳']],refs:['p33583116']},
    {h:'mol:octinoxate',y:1978,when:'1978',name:'옥티녹세이트',mark:'ester',head:'SPF 숫자가 생기다',body:'기름 꼬리를 달아 물에 덜 씻깁니다. SPF는 UVB만 말합니다.',st:'기름에 녹는 꼬리',fn:'UVB, 물에 덜 씻김',nm:[311],groups:[['conj','빛을 받는 곳'],['ester','기름 꼬리를 잇는 곳']],refs:['p33583116']},
    {h:'mol:avobenzone',y:1980,when:'1980',name:'아보벤존',mark:'keto',head:'UVA를 막기 시작하다',body:'357 nm 근처를 막지만 햇빛에 스스로 무너집니다.',st:'고리 둘을 케톤 둘로 연결',fn:'긴 UVA, 대신 불안정',nm:[357],groups:[['conj','빛을 받는 곳'],['keto','모양이 바뀌는 곳']],refs:['p33583116','p25643262']},
    {h:'mol:ecamsule',y:1993,when:'1993',name:'멕소릴 SX',mark:'sulfonic',head:'빛에 버티는 UVA 필터',body:'물에 녹는 필터로 345 nm 근처를 막습니다.',st:'양 끝에 설폰산',fn:'안정한 UVA 차단',nm:[345],groups:[['sulfonic','물에 녹는 곳'],['conj','빛을 받는 곳']],refs:['p18717957','wEcam']},
    {h:'mol:bemotrizinol',y:2001,when:'2000년대',name:'베모트리지놀',mark:'ring',head:'한 분자로 UVA와 UVB를',body:'분자가 커서 피부에 덜 들어가고, 약한 필터를 지켜 줍니다.',st:'가운데 고리에 고리 셋',fn:'UVB와 UVA를 함께',nm:[310,340],groups:[['oh','빛을 열로 바꾸는 곳'],['ring','빛을 받는 고리']],refs:['p11594052','p27561611','p36738872'],more:'유럽 허용 연도는 자료에 따라 2000년과 2002년으로 갈려 ‘2000년대’로 적었습니다.'},
    {h:'mol:dhhb',y:2005,when:'2005',name:'DHHB',mark:'conj',head:'긴 UVA의 새 기준',body:'아보벤존이 막던 자리를 빛에 잘 버티며 막습니다.',st:'아민과 케톤을 가까이',fn:'긴 UVA, 안정',nm:[354],groups:[['conj','빛을 받는 곳']],refs:['wFilt']},
    {s:{cam:SURF,film:.85,filmH:.46,filmC:'#f4ecd8',filt:'bemotrizinol',filtS:1,uva:1,uvb:1,shield:1},y:2012,when:'2012',name:'막이 하는 일',head:'들어온 빛은 열이 되어 나간다',body:'양을 줄여 바르면 지수도 떨어집니다.',st:'고르게 펴진 막',fn:'표시된 SPF가 나옴',reach:'top',refs:['p22548392','p26431814'],more:'산화아연과 이산화티타늄도 자외선은 주로 흡수해서 막습니다. 반사는 작은 부분이라 ‘무기자차는 반사한다’는 설명은 정확하지 않습니다.'},
    {h:'mol:mce',y:2023,when:'2023',name:'MCE',mark:'cn',head:'마지막 빈칸, 370–400 nm',body:'보라색 바로 앞의 긴 UVA를 막는 필터가 한국에서도 허용됐습니다.',st:'고리에 시아노기',fn:'370–400 nm까지',nm:[385],groups:[['conj','빛을 받는 곳'],['cn','시아노기']],refs:['p37655436','p39673229','wMCE']},
    {h:'mol:bemotrizinol',y:2026,when:'2026',name:'미국의 첫 새 필터',head:'20여 년 만의 추가',body:'미국 FDA가 베모트리지놀을 6%까지 허용했습니다.',st:'2000년대의 그 분자',fn:'미국 제품에도',nm:[310,340],refs:['wFDA','p31058986','p31961417'],more:'FDA 연구는 옛 유기 필터 여러 종이 최대 사용 조건에서 혈액으로 들어온다고 보고했습니다. 해롭다는 증거가 아니라 추가 자료가 필요하다는 뜻이고, 연구진은 자외선차단제를 계속 쓰라고 권했습니다.'}
  ]},

  retinoid:{id:'retinoid',title:'레티노이드의 연대기',nav:'레티노이드',ground:'#e2cdb0',tilt:-.95,lead:'약에서 화장품으로, 다시 규제로',beats:[
    {h:'text:레티놀',name:'레티놀',head:'주름 연구가 가장 많은 성분',body:'끝부분 하나가 바뀔 때마다 세기와 순함이 달라집니다.'},
    {h:'mol:retinoic_acid',y:1971,when:'1971',name:'레티노익애씨드',mark:'acid',head:'시작은 여드름약',body:'세포핵의 수용체에 바로 맞는 형태입니다. 지금도 처방약입니다.',st:'끝이 산',fn:'곧바로 신호, 자극도 큼',groups:[['acid','수용체에 맞는 끝'],['conj','빛에 약한 사슬']],refs:['p7806506','wTret']},
    {s:{cam:DERM,mol:'retinoic_acid',show:1,go:1,y0:-6.6,y1:-9.4,sig:1,thick:1.2},y:1986,when:'1986',name:'레티노익애씨드',head:'햇볕에 늙은 피부가 달라지다',body:'0.05%를 바른 피부에서 새 콜라겐이 보고됐습니다.',st:'끝이 산',fn:'광노화 치료',reach:'derm',basis:'사람 피부 조직검사',refs:['p3771853']},
    {h:'mol:retinol',y:1995,when:'1995',name:'레티놀',mark:'oh',head:'산을 알코올로 낮추다',body:'피부 효소가 두 번 바꿔야 일하는 형태가 됩니다.',st:'산 → 알코올',fn:'두 단계 뒤에 신호',groups:[['oh','바뀌는 끝'],['conj','빛에 약한 사슬']],refs:['p7561157','p7806506']},
    {s:{cam:EPI,mol:'retinol',show:1,go:1,y0:-2.6,y1:-4.6},y:1995,when:'1995',name:'레티놀',head:'표피가 두꺼워지고 덜 붉었다',body:'레티노익애씨드와 비슷한 변화가 더 순하게 나타났습니다.',st:'알코올형',fn:'순해진 표피 재생',reach:'epi',basis:'사람 피부 조직검사',refs:['p7561157']},
    {h:'mol:retinyl_palmitate',y:1997,when:'1997',name:'레티닐팔미테이트',mark:'ester',head:'긴 꼬리를 단 저장형',body:'같은 조건에서 레티놀보다 덜 들어갔습니다.',st:'알코올에 지방산 꼬리',fn:'순하지만 약함',groups:[['ester','먼저 끊겨야 하는 곳']],refs:['p9284094']},
    {s:{cam:DERM,mol:'retinol',show:1,go:1,y0:-6.6,y1:-9.4,sig:1,thick:1.2},y:2007,when:'2007',name:'레티놀 0.4%',head:'잔주름 점수가 1.64점 낮아지다',body:'24주 동안 한쪽 팔에만 발라 반대쪽과 견줬습니다.',st:'알코올형 0.4%',fn:'새 콜라겐, 물 품는 당 사슬',reach:'derm',basis:'사람 피부 조직검사',refs:['p17515510'],more:'반대쪽 팔에 바른 대조 로션은 0.08점 낮아졌습니다. 평균 87세, 36명이 참여했습니다.'},
    {h:'mol:retinal',y:2018,when:'2018',name:'레티날',mark:'ald',head:'한 단계만 남기다',body:'한국 여성 40명 시험에서 0.05%와 0.1% 모두 나아졌습니다.',st:'알코올 → 알데하이드',fn:'한 단계 뒤에 신호',groups:[['ald','바뀌는 끝'],['conj','빛에 약한 사슬']],refs:['p29663701']},
    {h:'mol:hpr',y:2021,when:'2021',name:'HPR',mark:'ester',head:'안정한 새 에스터',body:'제품 속에서 덜 분해됐지만 주름 시험은 아직 적습니다.',st:'산에 새 꼬리',fn:'덜 분해됨',groups:[['ester','새로 붙은 곳']],refs:['p33206444']},
    {h:'mol:retinol',y:2027,when:'2027',name:'유럽의 상한선',head:'얼굴 0.3%, 몸 0.05%',body:'유럽은 레티놀 농도에 상한을 두고 2027년부터 판매도 제한합니다.',st:'분자는 그대로',fn:'농도에 울타리',refs:['wEU996'],more:'레티놀로 환산한 농도 기준입니다. 레티노이드는 임신 중에는 쓰지 않도록 안내되는 경우가 많으니 의료진과 상의하세요.'}
  ]},

  'vitamin-c':{id:'vitamin-c',title:'비타민C의 갑옷',nav:'비타민C',ground:'#dadcc0',lead:'가장 약한 분자를 지키는 방법',beats:[
    {h:'text:비타민\nC',name:'비타민C',head:'효과는 있고, 보관이 문제',body:'공기와 빛을 만나면 갈색으로 변하며 힘을 잃습니다.'},
    {h:'mol:ascorbic',y:2001,when:'2001',name:'아스코빅애씨드',mark:'oh',head:'pH 3.5 아래여야 들어간다',body:'흡수는 20%에서 가장 높았고, 그 이상은 늘지 않았습니다.',st:'전자를 내주는 손잡이 둘',fn:'활성산소를 대신 맞음',groups:[['oh','물·전자 손잡이']],refs:['p11207686'],more:'돼지 피부로 잰 흡수 실험입니다.'},
    {s:{cam:DERM,mol:'ascorbic',show:1,go:1,y0:-6.4,y1:-9.2,sig:.9,thick:1.12,rad:.8,quench:1},y:2001,when:'2001',name:'진피에서',head:'콜라겐 설계도를 더 읽는다',body:'5%를 바른 팔에서 콜라겐 유전자 신호가 늘었습니다.',st:'작은 원형 그대로',fn:'콜라겐 합성을 도움',reach:'derm',basis:'사람 피부 조직검사',refs:['p11407971']},
    {h:'mol:dehydroascorbic',y:2003,when:'갈변',name:'산화된 비타민C',mark:'keto',head:'손잡이 둘을 잃다',body:'활성산소를 대신 맞고 난 모습입니다. 갈변의 시작이기도 합니다.',st:'OH 둘 → 케톤 둘',fn:'항산화 힘을 잃음',groups:[['keto','산화된 자리']],refs:['p28805671']},
    {h:'mol:ferulic',y:2005,when:'2005',name:'페룰릭애씨드',mark:'conj',head:'셋이 모이면 두 배',body:'비타민C, E와 함께 쓰자 빛 보호가 4배에서 8배로 늘었습니다.',st:'함께 넣는 안정제',fn:'빛 보호 4배 → 8배',groups:[['conj','빛을 받는 곳']],refs:['p16185284'],more:'돼지 피부에 자외선을 쬔 실험입니다. 자외선차단제를 대신할 수는 없습니다.'},
    {h:'mol:ethyl_ascorbic',y:2019,when:'2019',name:'에틸 비타민C',mark:'oh',head:'약한 자리에 뚜껑을',body:'가장 먼저 산화되는 자리에 에틸기를 붙였습니다.',st:'3번 자리에 에틸기',fn:'산화를 늦춤',groups:[['oh','남은 손잡이']],refs:['p31517290']},
    {h:'mol:ascorbyl_glucoside',y:2022,when:'2022',name:'비타민C 글루코사이드',mark:'sugar',head:'당을 달아 지키다',body:'효소가 당을 떼면 비타민C가 되지만, 잘 스며들지 않습니다.',st:'2번 자리에 포도당',fn:'안정하지만 흡수가 숙제',groups:[['sugar','새로 붙은 포도당'],['oh','물과 손잡는 곳']],refs:['p35670051']},
    {h:'wet:ascorbic',y:2026,when:'2026',name:'그래서 지금은',head:'근거는 아직 원형이 앞선다',body:'2026년 문헌고찰은 순수 비타민C가 가장 많이 검증됐다고 봤습니다.',st:'다시 원형으로',fn:'근거가 가장 많음',refs:['p42761976','p34445461']}
  ]},

  ceramide:{id:'ceramide',title:'세라마이드의 자리',nav:'세라마이드',ground:'#e2d8c0',tilt:-1.1,lead:'벽돌 사이를 채우는 지질',beats:[
    {h:'text:세라\n마이드',name:'세라마이드',head:'피부가 직접 만드는 기름',body:'각질층 사이를 메우는 지질 가운데 대표 선수입니다.',refs:['p34283373']},
    {h:'mol:ceramide_np',name:'세라마이드 NP',mark:'oh',head:'두 갈래 긴 꼬리',body:'머리는 물 쪽, 꼬리는 서로를 향해 나란히 섭니다.',st:'물 좋아하는 머리, 기름 꼬리 둘',fn:'나란히 서서 물길을 막음',groups:[['oh','물 쪽을 보는 머리'],['amide','두 꼬리를 잇는 곳']],refs:['p37666282']},
    {s:{cam:SC,damage:1,tewl:1},y:1991,when:'1991',name:'벽이 헐거워지면',head:'세라마이드가 줄어 있었다',body:'아토피 피부의 각질층을 재서 알아냈습니다.',st:'지질이 빠진 각질층',fn:'물이 샌다',refs:['p2007790']},
    {s:{cam:GAP,lip:1,gap:.62,fill:0,mess:1},y:1991,when:'1991',name:'빈자리',head:'층이 끊어진 모습',body:'지질이 빠지면 가지런하던 줄이 흐트러집니다.',st:'끊긴 지질층',fn:'물길이 열림',refs:['p2007790','p37666282']},
    {s:{cam:GAP,lip:1,gap:.62,fill:.62,mess:0},y:1996,when:'1996',name:'셋이 함께',head:'세라마이드만으로는 부족하다',body:'콜레스테롤, 지방산과 함께여야 장벽 회복이 빨랐습니다.',st:'세 지질의 혼합층',fn:'장벽 회복이 빨라짐',reach:'sc',calls:LIPS,refs:['p8618046'],more:'장벽을 일부러 손상시킨 피부에 세 지질의 비율을 바꿔 바른 연구입니다.'},
    {s:{cam:SURF,damage:.05,tewl:.08,water:1,swell:.6},y:2023,when:'2023',name:'비교하면',head:'다른 보습제보다 월등할까',body:'효과는 있지만, 다른 보습제와의 차이는 뚜렷하지 않았습니다.',st:'회복된 각질층',fn:'보습제끼리는 비슷',reach:'sc',basis:'메타분석',refs:['p37151263','p33984185','p28166390'],more:'메타분석에 들어간 연구가 적어 결론은 바뀔 수 있습니다. 코크란 문헌고찰은 보습제를 쓰는 것 자체가 습진 관리에 도움이 된다고 봤습니다.'}
  ]},

  serum:{id:'serum',title:'세럼의 종류',nav:'세럼의 종류',ground:'#dcd8cc',tilt:-.9,lead:'하는 일로 나눈 여덟 가지',labels:['시험 농도','본 효과'],beats:[
    {h:'text:세럼',name:'세럼',head:'이름이 아니라 하는 일로 고르기',body:'세럼과 앰플은 법으로 정한 등급이 아닙니다. 든 성분을 보세요.'},
    {s:{cam:SURF,haL:1,haW:1,haS:.6,haG:.7,water:.6},name:'보습 세럼',head:'물을 붙잡아 두는 세럼',body:'건조한 날에는 위에 크림을 덧바르는 편이 낫습니다.',st:'히알루론산 0.1%, 60일',fn:'수분량이 늘었다',reach:'top',basis:'사람 대상 시험 76명',link:['#hyaluronic','히알루론산 연대기'],refs:['p22052267','p25877232']},
    {s:{cam:EPI,uva:1,rad:1,quench:1,mol:'ascorbic',show:1,go:1,y0:-2.2,y1:-4.6},name:'비타민C 세럼',head:'빛에 맞서는 세럼',body:'산성이라 따가울 수 있습니다. 갈색으로 변하면 새로 사세요.',st:'순수 비타민C 5%, 6개월',fn:'잔주름과 피부결',reach:'derm',basis:'사람 피부 조직검사',link:['#vitamin-c','비타민C 연대기'],refs:['p11407971','p42761976']},
    {s:{cam:BASAL,mel:1,xfer:.25,mol:'niacinamide',show:1,go:1,y0:-3.3,y1:-4.5},name:'나이아신아마이드 세럼',head:'색을 고르게 하는 세럼',body:'10%보다 2–5%에 시험이 몰려 있습니다. 주로 제조사 연구입니다.',st:'2–5%, 4–12주',fn:'잡티와 잔주름',reach:'epi',basis:'제조사 연관 시험',link:['#i-niacinamide','나이아신아마이드 보기'],refs:['p12100180','p15946237']},
    {s:{cam:DERM,mol:'retinol',show:1,go:1,y0:-6.6,y1:-9.4,sig:1,thick:1.18},name:'레티노이드 세럼',head:'진피에 신호를 보내는 세럼',body:'붉어짐과 각질이 흔합니다. 밤에, 이틀에 한 번부터 시작하세요.',st:'레티놀 0.1–0.4%, 24주~',fn:'잔주름과 색소',reach:'derm',basis:'사람 피부 조직검사',link:['#retinoid','레티노이드 연대기'],refs:['p17515510','p36220974']},
    {s:{cam:SURF,peel:.75,mol:'glycolic',show:1,go:1,y0:-.1,y1:-.45},name:'각질 세럼 AHA',head:'겉 각질을 떼어 내는 세럼',body:'4주 쓴 피부가 햇빛에 더 약해졌습니다. 낮에는 차단제가 필수입니다.',st:'AHA 8%, 22주',fn:'피부결이 좋아짐',reach:'sc',basis:'사람 대상 시험',link:['#i-glycolic-acid','글라이콜릭애씨드 보기'],refs:['p12713551','p8651713']},
    {s:{cam:PORE,plug:.35,loose:1,mol:'salicylic',show:1,go:1,y0:-.6,y1:-2.6,tx:0,tw:.5},name:'모공 세럼 BHA',head:'모공 안을 푸는 세럼',body:'기름에 녹아 모공으로 들어갑니다. 따갑고 건조할 수 있습니다.',st:'살리실릭애씨드 0.5–2%',fn:'막힌 모공을 풀어 줌',reach:'sc',basis:'피부 투과 실험',link:['#i-salicylic-acid','살리실릭애씨드 보기'],refs:['p15633967','p38300170']},
    {s:{cam:SC,water:.5,swell:.3,mol:'argireline',show:1,go:1,y0:-.1,y1:-.75},name:'펩타이드 세럼',head:'작은 변화를 보는 세럼',body:'‘바르는 보톡스’는 아닙니다. 주름 효과는 주로 먹는 시험에서 나왔습니다.',st:'종류마다 다름, 4–12주',fn:'눈가 잔주름이 조금',reach:'sc',basis:'분자량으로 본 추정',link:['#i-argireline','펩타이드 보기'],refs:['p23417317','p41924746']},
    {s:{cam:GAP,lip:1,gap:.62,fill:.62,mess:0},name:'세라마이드 세럼',head:'벽을 메우는 세럼',body:'시험은 대부분 크림입니다. 콜레스테롤과 지방산이 함께인지 보세요.',st:'농도 공개가 드묾, 4주',fn:'수분 손실이 줄었다',reach:'sc',basis:'사람 대상 시험',link:['#ceramide','세라마이드 연대기'],refs:['p37151263','p33984185']},
    {s:{cam:SURF,dnaS:1,dnaP:1,water:.2},name:'PDRN 세럼',head:'아직 지켜볼 세럼',body:'주사 결과를 옮겨 말할 수 없습니다. 바른 시험은 작고 이릅니다.',st:'0.1%, 28일, 31명',fn:'눈가 주름 지표',reach:'top',basis:'분자 크기로 본 추정',link:['#pdrn','PDRN 이야기'],refs:['p42430369','p41012473']}
  ]},

  collagen:{id:'collagen',title:'콜라겐, 발라도 될까',nav:'콜라겐',ground:'#e1cabf',lead:'큰 분자가 피부를 만났을 때',beats:[
    {h:'text:콜라겐',name:'콜라겐',head:'피부의 밧줄',body:'진피를 채우는 단백질입니다. 바르면 그 자리에 닿을까요?'},
    {h:'mol:collagen_tri',name:'작은 단위',mark:'amide',head:'아미노산 세 개의 되풀이',body:'글리신, 프롤린, 하이드록시프롤린이 끝없이 이어집니다.',st:'아미노산 셋이 한 마디',fn:'길게 이어져 사슬이 됨',groups:[['amide','아미노산을 잇는 곳'],['oh','서로 붙잡는 곳']]},
    {h:'chain:collagen',y:1988,when:'1988',name:'세 가닥 밧줄',head:'분자량 약 30만',body:'피부를 지나는 분자보다 수백 배 큽니다.',st:'사슬 셋이 꼬인 밧줄',fn:'잡아당겨도 버팀',refs:['wColl88']},
    {s:{cam:SURF,colS:1,colP:0},y:2000,when:'2000',name:'피부에 바르면',head:'각질층 위에 눕는다',body:'피부를 지나는 분자는 대체로 500 달톤보다 작습니다.',st:'30만 달톤 대 500 달톤',fn:'통과하지 못함',reach:'top',basis:'분자량으로 본 추정',refs:['p10839713']},
    {s:{cam:SC,colS:1,colP:1,water:.7,tewl:.12,swell:.4},y:2000,when:'2000',name:'그래도 하는 일',head:'채우지는 못해도 덮는다',body:'표면에 막을 만들어 물이 덜 마르게 합니다. 보습제로는 쓸모가 있습니다.',st:'표면에 펴진 단백질 막',fn:'보습막',reach:'top',refs:['wColl88']},
    {s:{cam:DERM,mol:'retinoic_acid',show:1,go:1,y0:-6.6,y1:-9.4,thick:1.18,brk:0,sig:1},y:2007,when:'2007',name:'늘리고 싶다면',head:'콜라겐보다 신호를 보낸다',body:'레티놀과 비타민C는 피부가 스스로 만들게 하는 쪽입니다.',st:'작은 신호 분자',fn:'피부가 직접 만듦',reach:'derm',basis:'사람 피부 조직검사',link:['#retinoid','레티노이드 연대기'],refs:['p17515510','p11407971']},
    {s:{cam:DERM,thick:.62,brk:.9,uva:1,rad:.8},y:2013,when:'2013',name:'지키고 싶다면',head:'줄어드는 까닭은 자외선',body:'차단제를 매일 바른 쪽이 4년 반 뒤 덜 늙었습니다.',st:'자외선에 끊긴 섬유',fn:'차단제가 지킴',refs:['p23732711'],more:'호주 성인 903명을 4년 반 동안 지켜본 무작위 시험입니다.'},
    {h:'chain:collagen',y:2025,when:'2025',name:'먹는 콜라겐',head:'돈을 댄 곳에 따라 갈린다',body:'회사 지원이 없는 시험만 모으면 효과가 보이지 않았습니다.',st:'잘게 자른 펩타이드',fn:'결론이 엇갈림',refs:['p40324552','p33742704','p43226024'],more:'2025년 메타분석은 23개 시험, 1,474명을 모았습니다. 전체로는 좋아졌지만 제약사 지원이 없는 시험과 질 높은 시험에서는 차이가 없었습니다. 다른 메타분석들은 수분과 탄력이 늘었다고 보고해 결론이 엇갈립니다.'}
  ]},

  pdrn:{id:'pdrn',title:'PDRN, 주사와 크림 사이',nav:'PDRN',ground:'#cbd8d2',lead:'연어 DNA가 화장품이 되기까지',beats:[
    {h:'text:PDRN',name:'PDRN',head:'연어 DNA 조각',body:'주사로 쌓은 이름값이 크림으로 옮겨 왔습니다.'},
    {h:'mol:damp',name:'한 마디',mark:'phosphate',head:'당, 염기, 그리고 인산',body:'인산마다 음전하가 있어 기름진 각질층이 밀어냅니다.',st:'마디마다 음전하',fn:'물에는 녹고 기름은 못 지남',groups:[['phosphate','음전하를 띠는 곳'],['ring','유전 정보를 담는 염기']],refs:['p41012473']},
    {h:'chain:dna',name:'긴 사슬',head:'크고, 전기를 띤다',body:'연구자들도 큰 크기와 음전하를 바르는 PDRN의 한계로 꼽습니다.',st:'두 가닥 DNA 조각',fn:'주사용으로 먼저 개발',refs:['p41012473']},
    {s:{cam:[0,-5.2,13.6,.18,.10],inj:1,sig:.8,thick:1.06},y:2025,when:'2025',name:'주사로 넣으면',head:'진피에 바로 놓인다',body:'사람 시험은 대부분 주사입니다. 참가자는 모두 합쳐도 수백 명입니다.',st:'바늘이 층을 건너뜀',fn:'진피에서 직접 작용',reach:'derm',basis:'주사 시험',refs:['p39645667','p42572627','p43195842'],more:'주름과 상처 회복이 나아졌다고 보고했지만 시험이 작고 방법이 제각각입니다. 2026년 메타분석에서 합친 주름 결과는 통계로 확실하지 않았습니다.'},
    {s:{cam:SURF,dnaS:1,dnaP:1},y:2025,when:'2025',name:'크림으로 바르면',head:'크기만 보면 표면에 남는다',body:'주사 결과를 크림에 그대로 옮겨 말할 수 없습니다.',st:'각질층 위의 DNA',fn:'주사와 같다고 볼 수 없음',reach:'top',basis:'분자 크기로 본 추정',refs:['p10839713','p41012473']},
    {s:{cam:[0,-1.0,5.2,-.18,.18],dnaS:.6,dnaP:1,water:.3},y:2026,when:'2026',name:'첫 비교 시험',head:'의미 없다고도 아직 못 한다',body:'0.1%를 28일 바른 눈가가 나아졌다는 시험이 하나 나왔습니다.',st:'850 kDa 조각 0.1%',fn:'초기 결과 한 건',refs:['p42430369','p43083151'],more:'31명이 얼굴 반쪽씩 0.1% 레티놀과 견준 이중맹검 시험입니다. 떼어 낸 피부 실험에서는 살아 있는 표피까지 신호가 보였다고도 보고했습니다. 성분을 뺀 크림과의 비교가 없고 한 건뿐이라 독립된 재현이 필요합니다.'},
    {h:'chain:dna',y:2026,when:'2026',name:'광고와 근거',head:'광고가 앞서간다',body:'허위·과장 광고 적발이 2023년 7건에서 2025년 39건으로 늘었습니다.',link:['#factcheck','팩트체크 보기'],refs:['wPDRNad']}
  ]}
  };
  FN.STORY_ORDER=['history','panthenol','hyaluronic','sunscreen','retinoid','vitamin-c','ceramide','collagen','pdrn','serum'];
})();
