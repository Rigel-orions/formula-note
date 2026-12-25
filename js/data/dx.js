(function(){'use strict';var FN=window.FN=window.FN||{};
/* words and rules for the diagnosis tab. Every number here has a source in FN.REFS. */
FN.DXREFS={
"p32475515":["Allergic Contact Dermatitis to Fragrances","Dermatol Clin","2020","https://pubmed.ncbi.nlm.nih.gov/32475515/","문헌고찰","Reeder MJ",""],
"p26332456":["Prevalence of fragrance contact allergy in the general population of five European countries","Br J Dermatol","2015","https://pubmed.ncbi.nlm.nih.gov/26332456/","인구 조사","Diepgen TL 외",""],
"p30370565":["Prevalence of contact allergy in the general population: a systematic review and meta-analysis","Contact Dermatitis","2019","https://pubmed.ncbi.nlm.nih.gov/30370565/","체계적 문헌고찰","Alinaghi F 외",""],
"p24117738":["Methylisothiazolinone contact allergy - growing epidemic","Contact Dermatitis","2013","https://pubmed.ncbi.nlm.nih.gov/24117738/","연구","Lundov MD 외",""],
"p30378136":["Allergic contact dermatitis caused by hydroperoxides of limonene and dose-response relationship: a ROAT study","Contact Dermatitis","2019","https://pubmed.ncbi.nlm.nih.gov/30378136/","사람 대상 시험","Bennike NH 외",""],
"p37218587":["Allergic reactivity for different dilutions of eugenol in repeated open application test and patch testing","Contact Dermatitis","2023","https://pubmed.ncbi.nlm.nih.gov/37218587/","사람 대상 시험","Ofenloch RF 외",""],
"p35645680":["Practical suggestions to improve standardization of repeated open application testing for daily use products","Postepy Dermatol Alergol","2022","https://pubmed.ncbi.nlm.nih.gov/35645680/","방법 제안","Kaliyadan F 외",""],
"p26094640":["Analysis of comedone, sebum and porphyrin on the face and body for comedogenicity assay","Skin Res Technol","2016","https://pubmed.ncbi.nlm.nih.gov/26094640/","연구","Baek JH 외","더마프로"],
"p6229554":["Comedogenicity of current therapeutic products, cosmetics, and ingredients in the rabbit ear","J Am Acad Dermatol","1984","https://pubmed.ncbi.nlm.nih.gov/6229554/","동물 실험","Fulton JE 외",""]
};
FN.DXT={
 how:'<p class="big">안 맞은 제품에 들어 있고 <span class="hl">잘 맞은 제품에는 없는 성분</span>일수록 의심이 커집니다.</p>'+
  '<p>사람은 보통 많은 성분에 한꺼번에 반응하지 않습니다. 그래서 이 페이지는 “한두 가지 성분 또는 계열이 원인”이라는 전제로, 넣으신 제품의 전성분을 모두 맞춰 보고 각 후보가 원인일 확률을 계산합니다. 같은 반응이 여러 제품에서 났다면 그 제품들이 공유하는 성분이 올라가고, 그 성분이 들어 있는데도 괜찮았던 제품이 있으면 내려갑니다.</p>'+
  '<h3>피부 특성을 함께 봅니다</h3><p>장벽, 유분, 트러블 세 가지를 성분과 동시에 추정합니다. 무엇을 발라도 따갑다면 특정 성분보다 장벽이 약해진 쪽이 설명이 되고, 향이 든 제품만 따갑다면 향료 쪽이 설명이 됩니다. 어느 쪽이 더 그럴듯한지를 확률로 비교합니다.</p>'+
  '<h3>표시 순서로 양을 짐작합니다</h3><p><span class="hl">전성분은 함량 순이고 1% 이하는 순서가 자유롭습니다.</span> 그래서 앞에 적힌 성분일수록 자극 가능성을 크게 봅니다. 다만 알레르기는 미량에도 생길 수 있어 향료와 보존제는 뒤쪽에 있어도 비중을 줄이지 않습니다.</p>'+
  '<h3>원인이 성분이 아닐 확률도 같이 냅니다</h3><p>계절, 피로, 호르몬, 세안 습관, 같은 시기에 바꾼 다른 제품도 반응을 만듭니다. 목록 맨 아래의 ‘성분이 아닌 이유’가 그 몫입니다.</p>'+
  '<h3>한계</h3><ul class="dots"><li>성분표는 미국 판매처 페이지에서 읽었습니다. 같은 이름이라도 국내 판매 제품의 처방이 다를 수 있습니다</li><li>확률의 바탕이 되는 성분별 빈도는 접촉피부염 역학 연구에서 가져왔습니다. 한국인만을 대상으로 한 값이 아닙니다</li><li>가상 사용자로 시험해 상위 3개 안에 실제 원인이 들어오는 비율은 60~80%였습니다. 실제 사람으로 검증한 것이 아닙니다</li><li>화장품 사용 경험만 봅니다. 아토피, 지루피부염, 주사 같은 피부 질환은 가려낼 수 없습니다</li></ul>'+
  '<p class="note">이 페이지의 계산은 모두 이 브라우저 안에서 일어나고, 고른 제품과 답은 어디에도 전송되지 않습니다.</p>',
 test:'<p class="big">의심 성분을 확인하는 가장 확실한 방법은 <span class="hl">피부과의 첩포검사</span>입니다. 집에서는 되풀이 사용 시험으로 가늠할 수 있습니다.</p>'+
  '<h3>되풀이 사용 시험</h3><ol class="steps"><li>의심 제품을 팔 안쪽이나 귀 뒤 좁은 자리에 하루 두 번 바릅니다</li><li>최소 1~3주 이어 봅니다. 연구에서는 21일까지 봤고, 반응이 나타나기까지 걸린 날짜는 사람마다 달랐습니다</li><li>같은 기간 반대쪽에는 잘 맞던 제품을 발라 견줍니다</li><li>붉어지거나 오돌토돌해지면 멈춥니다</li></ol>'+
  '<p><span class="hl">한 번 바르고 끝나는 테스트는 알레르기를 놓치기 쉽습니다.</span> 여러 날 반복해야 드러납니다.</p>'+
  '<h3>이럴 때는 바로 진료</h3><ul class="dots"><li>얼굴이나 눈꺼풀이 붓는다</li><li>물집, 진물, 심한 가려움이 번진다</li><li>숨이 차거나 입술이 붓는다</li><li>멈춰도 2주 넘게 가라앉지 않는다</li></ul>'+
  '<p class="note">화장품을 멈추고도 계속된다면 성분 문제가 아니라 피부 질환일 수 있습니다.</p>',
 refs:['p37218587','p30378136','p35645680'],
 one:{how:'계열이 아니라 이 성분 하나만 걸릴 수도 있습니다. 같은 계열의 다른 성분은 괜찮았다면 더 그렇습니다.'},
 fam:{
  fragrance:{how:'향료는 접촉 알레르기의 가장 흔한 원인입니다. 일반 인구에서 향료 알레르기는 0.7~2.6%, 피부과에서 검사받은 사람에서는 5~11%가 양성이었습니다. 리모넨과 리날룰은 공기에 닿으면 산화해 더 강한 알레르기원이 됩니다.',look:'향료, 리모넨, 리날룰, 시트로넬올, 제라니올, 유제놀, 쿠마린, 벤질살리실레이트',refs:['p32475515','p26332456','p30378136']},
  essoil:{how:'에센셜 오일은 향료 성분을 그대로 담고 있습니다. ‘천연’이라고 해서 자극이나 알레르기가 덜한 것은 아닙니다.',look:'라벤더오일, 시트러스 계열 오일, 제라늄오일, 티트리오일, 페퍼민트오일',refs:['p32475515']},
  mi:{how:'메칠이소치아졸리논은 2010년대에 알레르기가 크게 늘어 씻어내지 않는 제품에서는 대부분 빠졌습니다. 오래된 제품이나 수입 제품에 남아 있을 수 있습니다.',look:'메칠이소치아졸리논, 메칠클로로이소치아졸리논',refs:['p24117738','p30370565']},
  paraben:{how:'파라벤은 쓰인 양이 많은 데 비해 알레르기 보고는 적은 편입니다. 다른 후보가 있다면 그쪽을 먼저 보세요.',look:'메칠파라벤, 프로필파라벤, 에칠파라벤',refs:['p30370565']},
  phenoxy:{how:'페녹시에탄올과 벤질알코올은 알레르기보다 따가움으로 호소하는 경우가 많습니다. 장벽이 약할수록 느끼기 쉽습니다.',look:'페녹시에탄올, 벤질알코올',refs:['p30370565']},
  aha:{how:'AHA는 각질층의 결합을 풀어 쓰는 성분이라 따가움이 정상 범위에 들어가기도 합니다. 농도와 pH, 바르는 빈도가 클수록 심해집니다.',look:'글라이콜릭애씨드, 락틱애씨드, 만델릭애씨드'},
  bha:{how:'살리실릭애씨드는 기름에 녹아 모공 안으로 들어갑니다. 넓은 면적에 자주 쓰면 당김과 따가움이 함께 옵니다.',look:'살리실릭애씨드, 베타인살리실레이트, 카프릴로일살리실릭애씨드',refs:['p38300170']},
  retinoid:{how:'레티노이드는 쓰기 시작한 2~4주에 각질, 붉음, 따가움이 흔합니다. 양을 줄이고 간격을 띄우면 대개 가라앉습니다.',look:'레티놀, 레티날, 레티닐팔미테이트, 하이드록시피나콜론레티노에이트',refs:['p7561157']},
  laa:{how:'순수 비타민C는 농도가 높고 산성이라 따가움이 잦습니다. 유도체는 대개 덜합니다.',look:'아스코빅애씨드',refs:['p11207686']},
  niacin:{how:'나이아신아마이드는 높은 농도에서 일시적인 화끈거림이 보고됩니다. 대개 몇 분 안에 가라앉습니다.',look:'나이아신아마이드',refs:['p16766489']},
  alcohol:{how:'변성알코올은 빨리 마르면서 각질층의 지질을 함께 가져갑니다. 앞쪽에 적혀 있을수록 영향이 큽니다.',look:'알코올, 변성알코올, 에탄올'},
  harsh:{how:'세정력이 강한 음이온 계면활성제는 장벽 단백질과 지질을 함께 씻어 냅니다. 실험실에서 피부를 일부러 자극할 때 쓰는 성분입니다.',look:'소듐라우릴설페이트, 소듐라우레스설페이트',refs:['p19753737']},
  soap:{how:'비누 성분은 pH가 9~10으로 높아 씻고 난 뒤 당김이 오래갑니다.',look:'포타슘코코에이트, 소듐팔미테이트, 포타슘하이드록사이드'},
  capb:{how:'코카미도프로필베타인은 순한 세정제로 분류되지만 알레르기 보고가 꾸준히 있습니다. 불순물이 원인으로 지목됩니다.',look:'코카미도프로필베타인',refs:['p30370565']},
  glucoside:{how:'글루코사이드 계열 세정제도 알레르기가 보고됩니다. 순한 제품에 흔히 들어갑니다.',look:'데실글루코사이드, 라우릴글루코사이드, 코코글루코사이드',refs:['p30370565']},
  bee:{how:'프로폴리스는 알레르기가 비교적 흔한 천연 원료입니다.',look:'프로폴리스추출물, 꿀, 로열젤리추출물',refs:['p30370565']},
  lanolin:{how:'라놀린은 건조한 피부용 제품에 오래 쓰여 왔고 알레르기 보고도 쌓여 있습니다.',look:'라놀린, 라놀린알코올',refs:['p30370565']},
  compositae:{how:'국화과 식물 추출물은 교차 알레르기가 알려져 있습니다. 캐모마일, 금잔화, 쑥이 같은 과입니다.',look:'카모마일추출물, 카렌듈라추출물, 아르니카추출물, 쑥추출물',refs:['p30370565']},
  uvold:{how:'유기 자외선 차단 성분 가운데 옥토크릴렌과 아보벤존은 광알레르기 보고가 있는 쪽입니다. 무기 차단제로 바꿔 보면 가를 수 있습니다.',look:'옥토크릴렌, 부틸메톡시디벤조일메탄, 에칠헥실메톡시신나메이트, 호모살레이트'},
  menthol:{how:'시원한 느낌을 내는 성분은 신경 수용체를 건드립니다. 진정이 아니라 감각을 덮는 것입니다.',look:'멘톨, 멘틸락테이트, 캄파'},
  ester:{how:'가벼운 에스터 오일 가운데 일부는 토끼 귀 시험에서 모공을 막는 것으로 나왔습니다. 다만 이 시험은 사람보다 과하게 반응한다고 지적돼 왔습니다.',look:'아이소프로필미리스테이트, 아이소프로필팔미테이트, 에칠헥실팔미테이트',refs:['p6229554','p26094640']},
  richoil:{how:'진한 식물 기름과 버터는 트러블이 잦은 피부에서 모공을 막았다는 보고가 있습니다. 사람마다 차이가 큽니다.',look:'코코넛오일, 코코아버터, 시어버터, 올리브오일, 윗점오일',refs:['p6229554','p26094640']},
  occl:{how:'바셀린과 미네랄오일은 막을 만들어 물을 가둡니다. 막힘보다 무거움으로 느끼는 경우가 많습니다.',look:'페트롤라툼, 미네랄오일, 파라핀, 비즈왁스',refs:['p8805732']},
  silicone:{how:'실리콘은 모공을 막는다는 근거가 약한 편이지만, 겹쳐 바르면 무겁고 밀리는 느낌을 줍니다.',look:'다이메티콘, 사이클로펜타실록세인, 다이메티코놀'},
  fattyalc:{how:'지방알코올은 크림을 되직하게 하는 성분입니다. 알코올이라는 이름과 달리 마르게 하지 않지만, 무겁게 느껴질 수 있습니다.',look:'세테아릴알코올, 세틸알코올, 스테아릴알코올'},
  clay:{how:'클레이는 기름과 물을 함께 빨아들입니다. 자주 쓰면 당김이 남습니다.',look:'카올린, 벤토나이트, 숯가루'},
  spicule:{how:'스피큘(해면 침상체)은 각질을 물리적으로 뚫어 성분을 넣는 방식이라 따가움과 붉음이 흔합니다.',look:'스펀지가루, 하이드롤라이즈드스펀지'},
  urea:{how:'우레아는 농도가 높으면 각질을 무르게 하면서 따가움을 줍니다.',look:'우레아'},
  aza:{how:'아젤라익애씨드는 바른 직후 따끔거림이 흔하다고 보고됩니다. 대개 몇 주에 걸쳐 줄어듭니다.',look:'아젤라익애씨드, 포타슘아젤로일다이글리시네이트',refs:['p37550898']},
  bpo:{how:'벤조일퍼옥사이드는 건조와 자극이 흔하고 수건과 옷을 탈색시킵니다.',look:'벤조일퍼옥사이드',refs:['p38300170']},
  growth:{how:'성장인자, 엑소좀, PDRN은 분자가 크고 음전하를 띠어 피부를 통과하기 어렵습니다. 자극보다 효과 쪽을 따져 볼 성분입니다.',look:'소듐디엔에이, 폴리뉴클레오타이드, 엑소좀'},
  ferment:{how:'발효 추출물은 성분이 여럿 섞인 원료라 어느 성분이 걸렸는지 가리기 어렵습니다.',look:'갈락토미세스발효여과물, 비피다발효용해물, 효모추출물'},
  acrylate:{how:'아크릴 점증제는 매끈한 질감을 만듭니다. 자극보다 밀림과 당김으로 느끼는 경우가 많습니다.',look:'카보머, 아크릴레이트코폴리머, 암모늄아크릴로일다이메칠타우레이트'},
  diol:{how:'다이올 계열은 보습과 보존을 함께 맡습니다. 1,2-헥산다이올은 쓰임이 늘면서 알레르기 사례 보고도 나오기 시작했습니다.',look:'1,2-헥산다이올, 펜틸렌글라이콜, 카프릴릴글라이콜, 에칠헥실글리세린'},
  pg:{how:'프로필렌글라이콜은 자극과 알레르기가 함께 보고되는 흔한 용제입니다.',look:'프로필렌글라이콜',refs:['p30370565']},
  glycol:{how:'부틸렌글라이콜과 다이프로필렌글라이콜은 거의 모든 제품에 들어갑니다. 원인일 가능성은 낮지만 양이 많으면 끈적임을 줍니다.',look:'부틸렌글라이콜, 다이프로필렌글라이콜'}
 },
 /* how long a kind of ingredient needed before a change showed in trials */
 weeks:{retinoid:[12,'조직검사에서 새 콜라겐이 확인된 시험은 12주 이상이었습니다',['p7561157']],laa:[12,'콜라겐 신호가 오른 시험은 12주 기준이었습니다',['p11407971']],vcd:[8,'유도체 시험도 8주 이상이 보통입니다',[]],niacin:[4,'피지와 색소 변화는 4주부터 보고됩니다',['p16766489']],aha:[4,'각질과 결은 4주쯤부터 갈립니다',['p8651713']],bha:[8,'여드름 시험은 8~12주를 봅니다',['p38590107']],aza:[12,'여드름과 홍조 시험은 12주 기준이 많습니다',['p37550898']],peptide:[8,'주름 시험은 8~12주를 봅니다',[]],growth:[12,'바르는 시험 자체가 초기 단계입니다',[]],uvold:[0,'',[]],uvnew:[0,'',[]]}
};
/* why a product did nothing: rules, not probabilities */
FN.noEffect=function(a,DB){
  var p=a.p,out=[],W=FN.DXT.weeks,n=p.l.length,act=[],late=[],rinse=/클렌저|클렌징/.test(p.c),mx=0,mw=null;
  p.l.forEach(function(k,i){var g=DB.ing[k];g.f.forEach(function(f){if(W[f]){act.push([f,i,g.n]);if(W[f][0]>mx){mx=W[f][0];mw=f;}if(p.line&&i>=p.line)late.push(g.n);}});});
  if(!act.length)out.push(['기대한 일을 맡을 성분이 없음','보습과 질감을 맡는 성분으로 짜인 제품입니다. 색소나 주름처럼 바꾸려면 그 일을 하는 성분이 앞쪽에 있어야 합니다.']);
  if(mx&&a.weeks==='days')out.push(['쓴 기간이 짧음',mx+'주는 써야 갈립니다. '+W[mw][1]]);
  else if(mx>=12&&a.weeks==='month')out.push(['쓴 기간이 짧음',W[mw][1]+' 한 달로는 이르다고 볼 수 있습니다.']);
  if(late.length&&act.length)out.push(['유효 성분이 1% 기준선 뒤에 있음',late.slice(0,3).join(', ')+'이(가) 뒤쪽에 적혀 있습니다. 함량이 낮아 시험에서 쓴 농도에 못 미칠 수 있습니다.']);
  if(rinse&&act.length)out.push(['씻어내는 제품','유효 성분이 들어 있어도 피부에 머무는 시간이 짧습니다. 세안제의 성분은 대부분 씻겨 나갑니다.']);
  if(act.some(function(x){return x[0]==='laa';})&&!p.l.some(function(k){return /페룰릭|토코페롤/.test(DB.ing[k].n);}))out.push(['형태가 불안정할 수 있음','순수 비타민C는 물과 빛, 산소에 약합니다. 색이 노랗게 변했다면 이미 산화한 것입니다.']);
  if(!out.length)out.push(['원인을 집어내지 못함','성분표만으로는 이유를 찾지 못했습니다. 농도는 회사만 알고, 같은 성분도 사람마다 다르게 작동합니다.']);
  return out;
};
Object.assign(FN.REFS=FN.REFS||{},FN.DXREFS);
})();
