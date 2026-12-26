/* check.js - the page that reads a skin from the products someone has used.
   Four views share one 3D skin: products, skin, ingredients, alternatives. Answers stay in this browser. */
(function(){
  'use strict';
  var FN=window.FN,KEY='formulanote_dx',U,$,$$,esc,ico,DB=null,wait=null,byId={},F={};
  var CH=['R','B','D','G'],CN={R:'따가움',B:'트러블',D:'당김',G:'번들거림',N:'효과 없음'},CL={R:'따갑거나 붉었다',B:'트러블이 났다',D:'당겼다',G:'번들거렸다',N:'효과가 없었다'};

  /* ---- data: loaded the first time the tab is opened ---- */
  function loadDB(done){
    if(DB)return done();if(wait)return wait.push(done);wait=[done];
    var s=document.createElement('script');s.src='js/data/prod.js';s.onload=function(){unpack(FN.DBX);var w=wait;wait=null;w.forEach(function(f){f();});};
    s.onerror=function(){wait=null;var e=$('.dx-in');if(e)e.innerHTML='<p class="lead">제품 목록을 불러오지 못했습니다. 새로 고침해 주세요</p>';};document.head.appendChild(s);
  }
  function flat(s){return s.toLowerCase().replace(/[^0-9a-z가-힣]/g,'');}
  function unpack(X){
    var ing=X.ing.map(function(x){return {n:x[0],en:x[1],f:x[2]?x[2].split('.').map(function(k){return X.fam[parseInt(k,36)][0];}):[],job:X.job[x[3]],safe:!!x[4]};});
    var prod=X.prod.map(function(p){var b=X.brand[p[1]];return {id:p[0],b:b[0],be:b[1],n:p[2]||p[3],en:p[3],ko:!!p[2],c:X.cat[p[4]],aim:p[5].split('').map(function(a){return X.aim[parseInt(a,36)];}),pop:p[6],kr:p[7]===1,l:p[9].split(' ').map(function(k){return parseInt(k,36);}),line:p[8],q:flat(b[0]+b[1]+p[2]+p[3]+p[11])};});
    var gap=(X.gap||[]).map(function(g){return {b:g[0],n:g[1],c:X.cat[g[2]],q:flat(g[0]+g[1]+g[3]+g[4])};});
    DB={ing:ing,prod:prod,gap:gap,cat:X.cat,at:X.at};X.fam.forEach(function(f){F[f[0]]=f[1];});FNADV.load(DB);prod.forEach(function(p){byId[p.id]=p;});FN.DBX=null;
  }

  /* ---- answers ---- */
  var A=[],ask={};
  function keep(){try{localStorage.setItem(KEY,JSON.stringify({a:A,k:ask}));}catch(e){}}
  function recall(){try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.a){A=o.a;ask=o.k||{};}}catch(e){}}
  function prodOf(a){
    if(a.own){if(a._p)return a._p;var p={id:a.id,b:'직접 넣은 제품',be:'',n:a.own,ko:true,c:a.c||'크림',aim:[],pop:0,l:[],line:0,own:true,key:null};
      a.list.forEach(function(t){p.l.push(find(t));});Object.defineProperty(a,'_p',{value:p,enumerable:false,configurable:true});return p;}
    return byId[a.id];
  }
  var names=null;
  function find(t){ /* a name typed by hand -> ingredient number; unknown names become new entries */
    if(!names){names={};DB.ing.forEach(function(x,i){names[flat(x.n)]=i;names[flat(x.en)]=i;});names['정제수']=names['water'];names['aqua']=names['water'];names['향료']=names['향료']||names['fragrance'];names['parfum']=names['fragrance'];}
    var k=flat(t.replace(/\([^)]*%[^)]*\)|\d+(\.\d+)?\s*(%|ppm)/g,''));if(names[k]==null){DB.ing.push({n:t.trim(),en:'',f:[],job:'기타',safe:false});names[k]=DB.ing.length-1;}return names[k];
  }
  var S=null;
  function solve(){
    var L=A.map(function(a){return {p:prodOf(a),out:a.out||{},none:a.none,weeks:a.weeks,t:a.t,again:a.again,mix:a.mix};}).filter(function(a){return a.p;});
    S=L.length?FNADV.solve(L,ask):null;if(S)S.L=L;return S;
  }
  function used(){var u={};A.forEach(function(a){var p=prodOf(a);if(p&&p.key!=null)u[p.key]=1;});return u;}
  function hits(){return CH.filter(function(c){return A.some(function(a){return a.out&&a.out[c];});}).concat(A.some(function(a){return a.none;})?['N']:[]);}
  function has(w,batchim,none){var c=w.charCodeAt(w.length-1);return w+((c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28)?batchim:none);}

  /* ---- pictures ---- */
  var PORE=['pore',-2.2,5.6,-.05,.12];
  var ACT={R:{cam:[0,-3.6,9.6,.24,.16],red:1,damage:.55,tewl:.6},B:{cam:['pore',-2.2,6.6,-.05,.14],plug:1,red:.6},D:{cam:[0,-1.0,6.0,.24,.24],damage:.6,tewl:1,water:.1},G:{cam:['pore',-1.9,7.6,-.06,.16],plug:.5,film:.6,filmH:.24,filmC:'#f0e4c0'},ok:{cam:[0,-2.4,8.6,.22,.18],water:.7,damage:0,film:.25,filmH:.1,filmC:'#f6efe0'}};
  var MOLS={aha:'glycolic',bha:'salicylic',retinoid:'retinol',laa:'ascorbic',vcd:'ethyl_ascorbic',niacin:'niacinamide',aza:'azelaic',uvold:'octinoxate',uvnew:'bemotrizinol',vite:'tocopherol',urea:'urea',fragrance:'linalool',essoil:'limonene',menthol:'menthol',phenoxy:'phenoxyethanol',harsh:'sles',capb:'capb',richoil:'oleic',fattyacid:'stearic',pg:'pg'};
  function skinState(t){var b=t.b,o=t.o,a=t.a;return {cam:['pore',-1.5,8.6,.12,.20],damage:.65*b,tewl:.1+.9*b,plug:Math.max(.12,.25+.7*(a-.3)),film:Math.max(0,o-.35)*.75,filmH:.16,filmC:'#f0e4c0',red:t.raw>.45?1:Math.max(0,a-.3)*.7,water:1-b};}
  function withMol(s,u){var m=MOLS[u];return m&&FN.MOL&&FN.MOL[m]?Object.assign({mol:m,show:1,go:1,y0:.1,y1:-2.6},s):s;}

  /* ---- page ---- */
  var view='use',ch=null,cat=null,sc=null,see=null;
  var STEP=[['use','제품'],['skin','피부'],['ing','성분'],['alt','대안']];
  function page(ui){
    U=ui;$=U.$;$$=U.$$;esc=U.esc;ico=U.ico;view='use';
    U.main.innerHTML='<div class="finder dx"><div class="stage" style="background:'+FN.gcol('#e3d6cf')+'"><p class="see" aria-live="polite">써 본 제품으로 피부를 읽습니다</p></div><div class="panel"><div class="dxbar glass">'+U.seg('단계',STEP,'use')+'</div><div class="dx-in"></div>'+U.foot()+'</div></div>';
    sc=FN.makeScene($('.stage'),FN.gcol('#e3d6cf'));see=$('.see');sc.mount();sc.label(see);sc.set(skinState({b:.35,o:.4,a:.3,raw:0}));
    $('.dxbar').addEventListener('click',function(e){var b=e.target.closest('button');if(b)go(b.dataset.v);});
    $('.dx-in').addEventListener('click',tap);
    $('.dx-in').innerHTML='<h1>제품 진단</h1><p class="lead">제품 목록을 불러오는 중입니다</p>';
    loadDB(function(){recall();A=A.filter(function(a){return a.own||byId[a.id];});if(!$('.dx-in'))return;solve();draw();});
  }
  function go(v){view=v;U.press($('.dxbar .seg'),v);draw();var p=$('.dx-in'),st=$('.stage').getBoundingClientRect();if(innerWidth<900&&scrollY>0)scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});else p.parentNode.scrollTop=0;}
  function say(t,s){if(FN.morph)FN.morph(see,t);else see.textContent=t;if(s)sc.set(s);}
  var first=1;
  function draw(){
    if(!DB)return;
    ({use:vUse,skin:vSkin,ing:vIng,alt:vAlt})[view]();
    var box=$('.dx-in');
    if(FN.enter)FN.enter(box,!!first&&!scrollY);
    first=0;
    if(FN.markAll)FN.markAll(box);
  }

  function empty(t){return '<h1>'+t+'</h1><p class="lead">먼저 써 본 제품을 하나 이상 알려 주세요</p><div class="go"><button type="button" class="btn" data-go="use">제품 고르기</button></div>';}

  /* 1. products */
  function verdict(a){var o=CH.filter(function(c){return a.out&&a.out[c];}).map(function(c){return CN[c];});if(a.none)o.push(CN.N);return o.length?'<span class="vd bad">'+o.join(', ')+'</span>':'<span class="vd ok">잘 맞음</span>';}
  function nameOf(p){return '<b>'+esc(p.n)+'</b><em>'+esc(p.b)+(p.ko||p.own?'':' · 영문 이름')+'</em>';}
  function vUse(){
    var n=A.length,h='<h1>'+(n?'써 본 제품 '+n+'개':'써 본 제품을<br>알려 주세요')+'</h1>'+(n?'':'<p class="lead">두세 개만 있어도 피부가 보이기 시작합니다</p>')+'<button type="button" class="search ask" data-find>'+ico('find')+'<span>제품이나 브랜드 이름</span></button>';
    if(n){h+='<ul class="rows mine">'+A.map(function(a,i){var p=prodOf(a);return '<li><button type="button" data-edit="'+i+'"><span>'+nameOf(p)+'</span>'+verdict(a)+'</button></li>';}).join('')+'</ul>'+(n>=1?'<div class="go"><button type="button" class="btn" data-go="skin">피부 보기</button></div>':'')+'<p class="note">'+(n<3?'잘 맞은 제품도 넣어 주세요. 안 맞은 것만큼 큰 단서입니다':'이 브라우저에만 저장됩니다')+' <button type="button" class="link" data-wipe>모두 지우기</button></p>';}
    else h+='<h2 class="lab">많이 쓰는 제품</h2><ul class="rows mine">'+tops(6).map(function(p){return '<li><button type="button" data-add="'+p.id+'"><span>'+nameOf(p)+'</span>'+ico('plus')+'</button></li>';}).join('')+'</ul><p class="note">제품 '+DB.prod.length+'개, 성분 '+DB.ing.length.toLocaleString()+'종을 읽어 두었습니다. 고른 내용은 이 브라우저를 떠나지 않습니다</p><button type="button" class="link" data-how>어떻게 계산하나</button>';
    $('.dx-in').innerHTML=h;
    if(S)say(headline(S.res.traits,1),skinState(S.res.traits));else say('써 본 제품으로 피부를 읽습니다');
  }
  function tops(n){var b={},u=used();return DB.prod.filter(function(p){return !u[p.key]&&p.ko;}).sort(function(x,y){return (y.pop+(y.kr?.1:0))-(x.pop+(x.kr?.1:0));}).filter(function(p){return b[p.b]?0:b[p.b]=1;}).slice(0,n);}
  function finder(q0){
    U.open('제품 찾기','<label class="search in">'+ico('find')+'<span class="vh">제품이나 브랜드 이름</span><input type="search" placeholder="제품이나 브랜드 이름" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><ul class="rows mine hit" aria-live="polite"></ul><button type="button" class="link" data-own>목록에 없으면 성분표 붙여 넣기</button>','tall');
    var sh=U.sheet,i=$('input',sh),ul=$('.hit',sh),gapL=[];
    function q(){
      var t=i.value.trim().toLowerCase().split(/\s+/).map(flat).filter(Boolean),u=used(),L=DB.prod.filter(function(p){return !u[p.key]&&t.every(function(w){return p.q.indexOf(w)>=0;});});
      L.sort(function(a,b){return b.pop-a.pop;});
      var N=t.length?DB.gap.filter(function(g){return t.every(function(w){return g.q.indexOf(w)>=0;});}).slice(0,8):[];
      ul.innerHTML=(L.slice(0,24).map(function(p){return '<li><button type="button" data-add="'+p.id+'"><span>'+nameOf(p)+'</span><i class="ct">'+p.c+'</i></button></li>';}).join('')
        ||(N.length?'':'<li class="none">맞는 제품이 없습니다. 한글이나 영문 이름 일부만 넣어 보세요</li>'))
        +(N.length?'<li class="gaph">성분표를 아직 확보하지 못한 제품</li>'+N.map(function(g,i){return '<li class="gap"><button type="button" data-gap="'+i+'"><span><em>'+esc(g.b)+'</em> '+esc(g.n)+'</span><i class="ct">성분표 넣기</i></button></li>';}).join(''):'');
      gapL=N;gapNow=N;
      $('.sheet-b',sh).scrollTop=0;
    }
    if(q0)i.value=q0;
    i.addEventListener('input',q);q();i.focus();
  }

  var gapNow=[];
  /* one product: what happened */
  var ed=null;
  function editor(a,isNew,back){
    ed={a:JSON.parse(JSON.stringify(a)),isNew:isNew,src:a};if(a._p)Object.defineProperty(ed.a,'_p',{value:a._p,enumerable:false,configurable:true});
    U.open(esc(prodOf(a).n),'<p class="lead">'+esc(prodOf(a).b)+'</p><div class="how"></div>','ed',back);paint();
  }
  function paint(){
    var a=ed.a,o=a.out||{},bad=CH.some(function(c){return o[c];}),chosen=bad||a.none||a.ok;
    var B=[['ok','잘 맞았다',a.ok]].concat(CH.map(function(c){return [c,CL[c],o[c]];}),[['N',CL.N,a.none]]);
    $('.how',U.sheet).innerHTML='<div class="opts" role="group" aria-label="어땠나요">'+B.map(function(b){return '<button type="button" data-o="'+b[0]+'" aria-pressed="'+!!b[2]+'" class="'+(b[0]==='ok'?'ok':'')+'">'+b[1]+'</button>';}).join('')+'</div>'+
      (bad?'<h3>언제 나타났나요</h3>'+U.seg('나타난 때',[['now','바로'],['days','며칠 뒤'],['weeks','몇 주 뒤']],a.t||'')+'<div class="chips"><button type="button" class="chip" data-x="again" aria-pressed="'+!!a.again+'">다시 써도 같았다</button><button type="button" class="chip" data-x="mix" aria-pressed="'+!!a.mix+'">그때 다른 제품도 바꿨다</button></div>':'')+
      (a.none||a.ok?'<h3>얼마나 썼나요</h3>'+U.seg('쓴 기간',[['days','2주 이내'],['month','한 달쯤'],['long','두 달 이상']],a.weeks||''):'')+
      (o.R?'<p class="note">얼굴이 붓거나 숨이 차거나 물집, 진물이 있었다면 성분 찾기보다 진료가 먼저입니다</p>':'')+
      '<div class="go"><button type="button" class="btn" data-save'+(chosen?'':' disabled')+'>'+(ed.isNew?'넣기':'고치기')+'</button>'+(ed.isNew?'':'<button type="button" class="link" data-drop>이 제품 빼기</button>')+'</div>';
    $$('.seg',U.sheet).forEach(function(s,i){var v=(bad&&i===0)?a.t:a.weeks;U.press(s,v||'');});
  }
  function sheetTap(e){
    var t=e.target,b;
    if((b=t.closest('[data-add]'))){var qi=$('input[type=search]',U.sheet),q0=qi?qi.value:'';editor({id:b.dataset.add,out:{}},true,function(){finder(q0);});return;}
    if(t.closest('[data-own]')){var qo=$('input[type=search]',U.sheet),qv=qo?qo.value:'';own('',null,qo?function(){finder(qv);}:null);return;}
    if((b=t.closest('[data-gap]'))){var g=gapNow[+b.dataset.gap],qg=$('input[type=search]',U.sheet),qw=qg?qg.value:'';own(g&&(g.b+' '+g.n),g&&g.c,qg?function(){finder(qw);}:null);return;}
    if((b=t.closest('[data-preset]')))return;
    if(!ed)return;var a=ed.a;
    if((b=t.closest('[data-o]'))){var k=b.dataset.o;a.out=a.out||{};if(k==='ok'){a.ok=!a.ok;if(a.ok){a.out={};a.none=false;}}else{a.ok=false;if(k==='N')a.none=!a.none;else a.out[k]=a.out[k]?0:1;}paint();return;}
    if((b=t.closest('[data-x]'))){a[b.dataset.x]=!a[b.dataset.x];paint();return;}
    if((b=t.closest('.seg button'))){if(b.closest('.seg').getAttribute('aria-label')==='쓴 기간')a.weeks=b.dataset.v;else a.t=b.dataset.v;U.press(b.closest('.seg'),b.dataset.v);return;}
    if(t.closest('[data-save]')){if(ed.isNew)A.push(a);else A[A.indexOf(ed.src)]=a;done();return;}
    if(t.closest('[data-drop]')){A.splice(A.indexOf(ed.src),1);done();return;}
  }
  function done(){ed=null;keep();U.close();setTimeout(function(){solve();draw();},170);}
  function own(pre,pc,back){
    U.open('성분표 붙여 넣기','<label class="own"><span>제품 이름</span><input type="text" maxlength="40" autocomplete="off" value="'+esc(pre||'')+'"></label><label class="own"><span>종류</span><select>'+DB.cat.map(function(c){return '<option'+(c===(pc||'크림')?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label><label class="own"><span>전성분</span><textarea rows="6" spellcheck="false" placeholder="정제수, 글리세린, 부틸렌글라이콜"></textarea></label><p class="note">공식몰 상품 설명 아래 ‘화장품법에 따라 기재해야 하는 모든 성분’을 그대로 옮기세요</p><p class="v no" data-ownmsg hidden></p><div class="go"><button type="button" class="btn" data-ownok>다음</button></div>','tall',back);ed=null;
    $('[data-ownok]',U.sheet).addEventListener('click',function(){
      var raw=$('textarea',U.sheet).value.replace(/1\s*,\s*2-?\s*(헥산|hex)/gi,'1‚2-$1').replace(/(\d)\s*,\s*(\d)/g,'$1‚$2').split(/[,\n、]+/).map(function(s){return s.replace(/‚/g,',').trim();}).filter(function(s){return s&&s.length<80;}),nm=$('input',U.sheet).value.trim()||'이름 없는 제품';
      if(raw.length<3){var m=$('[data-ownmsg]',U.sheet);
        if(m){m.textContent='쉼표로 나뉜 성분이 세 가지 이상 있어야 읽을 수 있습니다. 전성분을 빠짐없이 붙여 넣어 주세요';m.hidden=false;}
        $('textarea',U.sheet).focus();return;}
      editor({id:'own'+raw.length+flat(nm),own:nm,c:$('select',U.sheet).value,list:raw,out:{}},true);
    });
  }

  /* 2. skin */
  var AX=[['b','장벽','튼튼','약함'],['o','유분','적음','많음'],['a','트러블','드묾','잦음']],PR={b:.42,o:.45,a:.35};
  function headline(t,short){
    if(t.raw>.45)return short?'많이 예민해진 피부':'지금은 무엇을 발라도<br>반응하는 피부';
    var w=[];if(t.o>=.6)w.push([t.o,'유분이 많고','유분이 많은']);else if(t.o<=.3)w.push([1-t.o,'유분이 적고','유분이 적은']);
    if(t.b>=.62)w.push([t.b,'장벽이 약하고','장벽이 약한']);else if(t.b<=.27)w.push([1-t.b,'장벽이 튼튼하고','장벽이 튼튼한']);
    if(t.a>=.55)w.push([t.a,'트러블이 잘 나고','트러블이 잘 나는']);else if(t.a<=.2)w.push([1-t.a-.05,'트러블이 드물고','트러블이 드문']);
    w.sort(function(a,b){return b[0]-a[0];});if(!w.length)return '아직 뚜렷하지 않은 피부';
    return w.length>1?w[0][1]+(short?' ':'<br>')+w[1][2]+' 피부':w[0][2]+' 피부';
  }
  function sure(t){var k=0;['b','o','a'].forEach(function(x){var p=Math.min(.999,Math.max(.001,t[x])),q=PR[x];k+=p*Math.log(p/q)+(1-p)*Math.log((1-p)/(1-q));});return k<.12?0:k<.5?1:2;}
  function vSkin(){
    if(!S){$('.dx-in').innerHTML=empty('피부');return;}
    var t=S.res.traits,k=sure(t),ok=FNADV.calm(S,4);
    $('.dx-in').innerHTML='<h1>'+headline(t)+'</h1><p class="lead">'+['단서가 적습니다. 제품을 더 넣으면 또렷해집니다','어느 정도 가닥이 잡혔습니다','여러 단서가 같은 쪽을 가리킵니다'][k]+'</p>'+
      '<ul class="axes">'+AX.map(function(x){var p=t[x[0]],d=p-.5;return '<li><button type="button" data-ax="'+x[0]+'" aria-pressed="false" aria-label="'+x[1]+' '+(p>=.5?x[3]:x[2])+' 쪽 '+Math.round(Math.max(p,1-p)*100)+'%"><span class="n">'+x[1]+'</span><span class="tr"><i class="fill" style="--l:'+Math.min(.5,p)+';--w:'+Math.abs(d)+'"></i><i class="dot'+(Math.abs(p-PR[x[0]])<.06?' dim':'')+'" style="--p:'+p+'"></i></span><span class="e">'+x[2]+'</span><span class="e r">'+x[3]+'</span></button></li>';}).join('')+'</ul>'+
      (t.raw>.45?'<p class="lead">새 제품을 모두 멈추고 순한 세안제와 크림만 2주 써 보세요. 그래도 따가우면 피부과로 가세요</p>':'')+
      (ok.length?'<h2 class="lab">써도 괜찮았던 성분</h2><ul class="tagl">'+ok.map(function(x){return '<li>'+F[x.u]+'</li>';}).join('')+'</ul>':'')+
      '<details class="fix"><summary>실제와 다르면 고치기</summary>'+AX.map(function(x){var v=ask[x[0]];return '<p>'+x[1]+'</p>'+U.seg('고치기 '+x[1],[['0',x[2]],['n','모름'],['1',x[3]]],v==null?'n':v>.5?'1':'0').replace('class="seg"','class="seg" data-fix="'+x[0]+'"');}).join('')+'</details>'+
      '<div class="go"><button type="button" class="btn" data-go="ing">안 맞는 성분 보기</button></div><p class="note">화장품 사용 경험으로 짐작한 경향입니다. 의학적 진단이 아닙니다 <button type="button" class="link" data-how>어떻게 계산하나</button></p>';
    say(headline(t,1),skinState(t));
  }

  /* 3. ingredients */
  function uName(u){return u.charAt(0)==='#'?DB.ing[+u.slice(1)].n:F[u];}
  function members(u){var m={};S.H.forEach(function(h){if(h.out[ch])h.p.l.forEach(function(k){var g=DB.ing[k];if(g.f.indexOf(u)>=0)m[g.n]=1;});});return Object.keys(m);}
  function word(p){return p>=.6?'가능성 높음':p>=.35?'유력':p>=.15?'의심':'약한 의심';}
  function dots(sig){var H=S.H.map(function(h,i){return [h.out[ch]?1:0,sig.charAt(i)==='1',i];}).sort(function(a,b){return b[0]-a[0];});return '<span class="dots2" role="img" aria-label="안 맞은 제품과 맞은 제품에 들어 있는지">'+H.map(function(x){return '<i class="'+(x[0]?'b':'g')+(x[1]?' on':'')+'"></i>';}).join('')+'</span>';}
  var G=[];
  function vIng(){
    if(!S){$('.dx-in').innerHTML=empty('성분');return;}
    var h=hits();if(!h.length){$('.dx-in').innerHTML='<h1>걸리는 성분이<br>아직 없습니다</h1><p class="lead">넣은 제품이 모두 잘 맞았습니다. 안 맞은 제품이 있다면 더 넣어 주세요</p>'+nextBox();say('편안한 피부',ACT.ok);return;}
    if(h.indexOf(ch)<0)ch=h[0];
    var top=h.length>1?U.seg('반응',h.map(function(c){return [c,CN[c]];}),ch).replace('class="seg"','class="seg" data-ch'):'',b='';
    if(ch==='N'){b='<h1>왜 효과가<br>없었을까</h1>'+top+'<ul class="why">'+S.L.filter(function(a){return a.none;}).map(function(a){return '<li><b>'+esc(a.p.n)+'</b>'+FN.noEffect(a,DB).map(function(w){return '<p><span>'+w[0]+'</span>'+w[1]+'</p>';}).join('')+'</li>';}).join('')+'</ul><p class="note">효과가 없었다고 성분이 안 맞는 것은 아닙니다. 그래서 의심 성분 계산에는 넣지 않습니다</p>';$('.dx-in').innerHTML=b;say('겉에서 멈춘 성분',{cam:[0,-1.0,6.0,.24,.24],damage:.1,water:.3,film:.4,filmH:.14,filmC:'#f3ead6'});return;}
    G=FNADV.suspects(S,ch,4).filter(function(g,i){return i<1||g.pl>=.03;});var none=S.res.ch[ch].none,lead=G[0];
    b='<h1>'+(!lead||none>.6?'성분 탓이<br>아닐 수 있습니다':esc(has(uName(lead.lead[0].u).replace(/\(.*\)/,''),'이','가'))+'<br>'+(lead.pl>=.35?'가장 의심됩니다':'먼저 떠오릅니다'))+'</h1>'+top+
      '<ul class="sus">'+G.map(function(g,i){var u=g.lead[0].u,n=g.lead.map(function(x){return uName(x.u);}),m=u.charAt(0)==='#'?[]:members(u);
        return '<li><button type="button" data-sus="'+i+'" aria-pressed="false"><span class="t"><b>'+esc(n.slice(0,3).join(', '))+'</b><u>'+word(g.pl)+'</u></span><span class="pb"><i style="--p:'+g.pl+'"></i></span>'+dots(g.sig)+'<em>'+(g.lead.length>1?'늘 같이 들어 있어 아직 가를 수 없습니다':m.length?esc(m.slice(0,3).join(', ')):'')+'</em></button><div class="more" hidden></div></li>';}).join('')+
      '<li class="other"><span class="t"><b>성분이 아닌 이유</b><u>'+Math.round(none*20)*5+'%</u></span><span class="pb"><i style="--p:'+none+'"></i></span><em>계절, 피로, 호르몬, 손상된 장벽</em></li></ul>'+
      '<p class="key2"><span><i class="b on"></i>안 맞은 제품에 있음</span><span><i class="g on"></i>맞은 제품에 있음</span><span><i class="g"></i>없음</span></p>'+nextBox()+
      '<div class="go"><button type="button" class="btn" data-go="alt">대안 보기</button></div><p class="note">확률은 계산값입니다. 확인은 피부에서 해야 합니다 <button type="button" class="link" data-test>집에서 확인하는 법</button></p>';
    $('.dx-in').innerHTML=b;say({R:'자극이 들어온 피부',B:'막혀 부은 모공',D:'물이 새는 각질층',G:'기름막이 남은 표면'}[ch],withMol(ACT[ch],lead&&lead.lead[0].u));
  }
  function nextBox(){
    var L=FNADV.next(S,used(),3);if(!L.length)return '';
    return '<h2 class="lab">써 봤다면 알려 주세요. 가장 큰 단서가 됩니다</h2><ul class="rows mine nx">'+L.map(function(x){return '<li><button type="button" data-add="'+x.p.id+'"><span>'+nameOf(x.p)+'</span>'+ico('plus')+'</button></li>';}).join('')+'</ul>';
  }

  /* 4. alternatives */
  function vAlt(){
    if(!S){$('.dx-in').innerHTML=empty('대안');return;}
    if(!cat){var b=S.L.filter(function(a){return a.none||CH.some(function(c){return a.out[c];});})[0]||S.L[0];cat=b.p.c;}
    var from=S.L.filter(function(a){return a.p.c===cat;})[0],W=FNADV.swap(S,cat,used(),from&&from.p.aim,4),sus={};
    CH.forEach(function(c){S.res.ch[c].list.forEach(function(x){if(x.p>=.12)sus[x.u]=c;});});var sn=Object.keys(sus),mx=Math.max(W.avg*1.35,.2);
    $('.dx-in').innerHTML='<h1>덜 걸리는<br>'+cat+'</h1><div class="chips scroll cats" role="group" aria-label="제품 종류">'+DB.cat.map(function(c){return '<button type="button" class="chip" data-cat="'+c+'" aria-pressed="'+(c===cat)+'">'+c+'</button>';}).join('')+'</div>'+
      '<ul class="alts">'+W.list.map(function(x){var bad=sn.filter(function(u){return FNADV.has(x.p,sus[u],u);});
        return '<li><button type="button" data-see="'+x.p.key+'"><span>'+nameOf(x.p)+'</span><span class="cmp" role="img" aria-label="예상 위험 '+Math.round(x.r.all*100)+'%, 평균 '+Math.round(W.avg*100)+'%"><i style="--p:'+Math.min(1,x.r.all/mx)+'"></i><u style="--p:'+Math.min(1,W.avg/mx)+'"></u></span><em>'+(bad.length?'의심 성분 '+bad.length+'가지는 남아 있음':sn.length?'의심 성분 없음':'걸릴 위험이 낮은 편')+(x.sim>.18?', 잘 맞은 제품과 '+Math.round(x.sim*100)+'% 닮음':'')+'</em></button></li>';}).join('')+'</ul>'+
      '<p class="key2"><span><i class="bar"></i>예상 위험</span><span><i class="tick"></i>'+cat+' '+W.n+'개 평균</span></p><p class="note">성분표로 고른 후보입니다. 광고나 제휴는 없습니다. 사기 전에 포장의 성분표를 다시 보세요'+(W.cut?'. 국내 화장품에 쓸 수 없는 원료가 든 제품 '+W.cut+'개는 빼고 골랐습니다':'')+'</p>';
    var c=$('.cats [aria-pressed=true]');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-20;
    say('자극 없이 쉬는 피부',ACT.ok);
  }
  function seeProd(p){
    var ban=FNADV.krBan&&FNADV.krBan(p);
    var sus={};CH.forEach(function(c){S.res.ch[c].list.forEach(function(x){if(x.p>=.12)sus[x.u]=1;});});
    U.open(esc(p.n),'<p class="lead">'+esc(p.b)+(p.en!==p.n?' · '+esc(p.en):'')+'</p>'+(ban?'<p class="v no">아젤라익애씨드는 국내 화장품에 쓸 수 없는 원료입니다. 아래는 해외 판매용 성분표이고, 국내판은 처방이 다릅니다</p>':'')+'<ol class="inci dxl">'+p.l.map(function(k,i){var g=DB.ing[k],b=sus['#'+k]||g.f.some(function(f){return sus[f];});return (p.line&&i===p.line?'<li class="line"><span>여기부터 1% 이하로 보입니다</span></li>':'')+'<li class="'+(p.line&&i>=p.line?'low':'')+'"><span>'+esc(g.n)+'</span>'+(b?'<em class="warn">의심</em>':'<em>'+g.job+'</em>')+'</li>';}).join('')+'</ol><p class="note">미국 판매처에 표시된 성분표입니다('+DB.at.replace(/-/g,'.')+' 확인). 한국에서 파는 제품과 다를 수 있습니다</p><ul class="src"><li><a href="https://www.ulta.com/p/'+esc(p.id)+'" target="_blank" rel="noopener"><span class="t">성분표를 확인한 페이지</span><span class="m">ulta.com</span></a></li></ul>');
  }

  /* ---- words ---- */
  function how(){U.open('어떻게 계산하나',FN.DXT.how);}
  function test(){U.open('집에서 확인하는 법',FN.DXT.test+(FN.DXT.refs.length?'<div class="acts"><button type="button" class="chip ref" data-refs="'+FN.DXT.refs.join(' ')+'" data-head="확인 방법의 근거">근거 '+FN.DXT.refs.length+'</button></div>':''));}
  function tap(e){
    var t=e.target,b;
    if((b=t.closest('[data-go]')))return go(b.dataset.go);
    if(t.closest('[data-find]'))return finder();
    if((b=t.closest('[data-add]')))return editor({id:b.dataset.add,out:{}},true);
    if((b=t.closest('[data-edit]')))return editor(A[+b.dataset.edit],false);
    if(t.closest('[data-wipe]')){A=[];ask={};S=null;cat=ch=null;try{localStorage.removeItem(KEY);}catch(x){}return draw();}
    if(t.closest('[data-how]'))return how();
    if(t.closest('[data-test]'))return test();
    if((b=t.closest('[data-fix] button'))){var s=b.closest('[data-fix]'),k=s.dataset.fix,v=b.dataset.v;if(v==='n')delete ask[k];else ask[k]=v==='1'?.92:.08;keep();solve();vSkin();$('.fix').open=true;return;}
    if((b=t.closest('[data-ch] button'))){ch=b.dataset.v;return vIng();}
    if((b=t.closest('[data-ax]'))){var on=b.getAttribute('aria-pressed')==='true',T=S.res.traits,x=b.dataset.ax,p=T[x];$$('[data-ax]').forEach(function(q){q.setAttribute('aria-pressed',false);});if(on)return say(headline(T,1),skinState(T));b.setAttribute('aria-pressed',true);
      return x==='b'?say(p>=.5?'틈이 벌어져 물이 새는 장벽':'빈틈없이 맞물린 장벽',{cam:[0,-1.0,6.0,.24,.24],damage:.7*p,tewl:p,water:1-p}):x==='o'?say(p>=.5?'피지가 덮은 표면':'피지가 적은 표면',{cam:['pore',-1.9,7.6,-.06,.16],plug:.3+.4*p,film:Math.max(0,p-.25)*.7,filmH:.18,filmC:'#f0e4c0'}):say(p>=.5?'쉽게 막히고 붓는 모공':'잘 트인 모공',{cam:PORE,plug:p,red:.7*p});}
    if((b=t.closest('[data-sus]'))){var g=G[+b.dataset.sus],u=g.lead[0].u,o=b.getAttribute('aria-pressed')==='true';$$('[data-sus]').forEach(function(q){q.setAttribute('aria-pressed',false);q.nextElementSibling.hidden=true;});if(o)return;b.setAttribute('aria-pressed',true);var d=b.nextElementSibling,x=FN.DXT.fam[u]||(u.charAt(0)==='#'?FN.DXT.one:0)||{};
      var w1='안 맞은 제품 '+g.nb+'개 가운데 <b>'+g.bad+'개</b>에 들어 있고, '+(g.no?'맞은 제품 '+g.no+'개 가운데 <b>'+g.ok+'개</b>에 들어 있습니다':'잘 맞은 제품은 아직 없습니다');
      d.innerHTML='<p>'+w1+'</p>'+(x.how?'<p>'+x.how+'</p>':'')+(x.look?'<p class="look"><span>성분표에서 찾을 이름</span>'+x.look+'</p>':'')+(x.refs?'<button type="button" class="chip ref" data-refs="'+x.refs.join(' ')+'" data-head="'+esc(uName(u))+'">근거 '+x.refs.length+'</button>':'');d.hidden=false;
      return say(uName(u).replace(/\(.*\)/,'')+', '+{R:'자극이 들어온 피부',B:'막혀 부은 모공',D:'물이 새는 각질층',G:'기름막이 남은 표면'}[ch],withMol(ACT[ch],u));}
    if((b=t.closest('[data-cat]'))){cat=b.dataset.cat;return vAlt();}
    if((b=t.closest('[data-see]')))return seeProd(DB.prod[+b.dataset.see]);
  }
  FN.check={page:page,sheet:sheetTap,theme:function(){if(!$)return;var st=$('.stage');if(!st)return;st.style.background=FN.gcol('#e3d6cf');if(sc){sc.data.ground=FN.gcol('#e3d6cf');if(sc.prep)sc.prep();if(sc.wake)sc.wake();}},_state:function(){return {A:A,S:S,DB:DB,solve:solve};}};
})();
