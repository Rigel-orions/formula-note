/* app.js - pages, menus and sheets. Films are in film.js; everything here is plain HTML around them. */
(function(){
  'use strict';
  var FN=window.FN,main=document.getElementById('main'),sheet=document.querySelector('.sheet'),el=FN.el;
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s));}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var P={home:'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',skin:'M12 21a8 8 0 0 0 8-8V9a8 8 0 0 0-16 0v4a8 8 0 0 0 8 8zM9 11h.01M15 11h.01M9.5 15.5c1.5 1 3.500 1 5 0',mol:'M9.500 8.500l5 7M7 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9.500 6.300L15 6',check:'M4 5h16v11H9l-5 4zM9 10.500l2 2 4-4',scan:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h2.500l1.500-3 2 6 1.500-3H17',plus:'M12 6v12M6 12h12',menu:'M4 7h16M4 12h16M4 17h16',x:'M6 6l12 12M18 6L6 18',go:'M5 12h14M13 6l6 6-6 6',back:'M19 12H5M11 6l-6 6 6 6',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',mark:'M6 4h12v16l-6-4-6 4z',out:'M8 5H5v14h14v-3M13 5h6v6M19 5l-9 9',sun:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',moon:'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'};
  function ico(n,fill){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"'+(fill?' style="fill:currentColor"':'')+'><path d="'+P[n]+'"/></svg>';}

  /* long names may break after the salt or the vitamin, never in the middle of a word */
  function wb(n){return n.length>8?n.replace(/^(소듐|레티닐|아스코빌|에칠|살리실릭|글라이콜릭|트라넥사믹|아젤라익)(?=.)/,'$1<wbr>'):n;}

  /* flat drawing of a molecule from the same coordinates the 3D view uses */
  var HEX={C:'#4a4c50',O:'#b3604e',N:'#667a9a',S:'#cdae62',Si:'#b7a184',P:'#c88d57'};
  FN.molSvg=function(key){
    var m=FN.MOL[key];if(!m)return '';var e=m.el.split(' '),i,q=[],a=[1e9,1e9,-1e9,-1e9],s='',n=0;
    for(i=0;i<e.length;i++){var x=m.p[i*3]*.94+m.p[i*3+2]*.34,y=-m.p[i*3+1],z=m.p[i*3+2]*.94-m.p[i*3]*.34;q.push([x,y,z]);if(e[i]!=='H'){n++;a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y);}}
    var W=a[2]-a[0],H=a[3]-a[1],turn=H>W*1.2,pad=60,sz=Math.max(W,H*1.0,420)+pad*2,cx=(a[0]+a[2])/2,cy=(a[1]+a[3])/2;
    for(i=0;i<m.b.length;i+=3){if(e[m.b[i]]==='H'||e[m.b[i+1]]==='H')continue;var u=q[m.b[i]],v=q[m.b[i+1]];s+='<path d="M'+(u[0]|0)+' '+(u[1]|0)+'L'+(v[0]|0)+' '+(v[1]|0)+'" stroke-width="'+(m.b[i+2]===2?26:15)+'"/>';}
    var ord=q.map(function(_,i){return i;}).filter(function(i){return e[i]!=='H';}).sort(function(a,b){return q[a][2]-q[b][2];});
    s='<g stroke="#b9b0a6" fill="none">'+s+'</g>';ord.forEach(function(i){s+='<circle cx="'+(q[i][0]|0)+'" cy="'+(q[i][1]|0)+'" r="'+(e[i]==='C'?36:42)+'" fill="'+(HEX[e[i]]||HEX.C)+'"/>';});
    var h=Math.max(H+pad*2,sz*.62);return '<svg class="mol" viewBox="'+[cx-sz/2,cy-h/2,sz,h].map(Math.round).join(' ')+'" aria-hidden="true">'+s+'</svg>';
  };

  /* ---- saved things. Same keys as the first version so nothing is lost ---- */
  function load(k){try{return JSON.parse(localStorage.getItem(k))||[];}catch(e){return [];}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  var bm=load('formulanote_bm'),memo=load('formulanote_q');
  function toggleBm(id){var i=bm.indexOf(id);if(i<0)bm.push(id);else bm.splice(i,1);save('formulanote_bm',bm);$$('[data-bm="'+id+'"]').forEach(function(b){paintBm(b,id);});}
  function paintBm(b,id){var on=bm.indexOf(id)>=0;b.setAttribute('aria-pressed',on);b.innerHTML=ico('mark',on)+(b.dataset.lab?'<span>'+(on?'저장됨':'저장')+'</span>':'');b.setAttribute('aria-label',(FN.ingById(id)||{}).name+(on?' 저장 취소':' 저장'));}
  function bmBtn(id,lab){var on=bm.indexOf(id)>=0;return '<button type="button" class="'+(lab?'chip':'ib')+'" data-bm="'+id+'"'+(lab?' data-lab="1"':'')+' aria-pressed="'+on+'" aria-label="'+esc(FN.ingById(id).name)+(on?' 저장 취소':' 저장')+'">'+ico('mark',on)+(lab?'<span>'+(on?'저장됨':'저장')+'</span>':'')+'</button>';}

  /* ---- sheet ---- */
  var back=null;
  var goBack=null;
  function open(title,html,cls,onBack){
    back=document.activeElement;goBack=onBack||null;sheet.className='sheet '+(cls||'');
    sheet.innerHTML='<div class="sheet-in"><header>'+(onBack?'<button type="button" class="ib" data-sback aria-label="뒤로">'+ico('back')+'</button>':'')+'<h2 id="sheet-title">'+title+'</h2><button type="button" class="ib" data-close aria-label="닫기">'+ico('x')+'</button></header><div class="sheet-b" tabindex="-1">'+html+'</div></div>';
    if(FN.markAll)FN.markAll(sheet);
    /* an open sheet gets a history entry of its own, so the phone's back gesture closes the sheet
       instead of leaving the page */
    FN.hold(true);if(!sheet.open){if(!shPushed){try{history.pushState({fn:cur,sh:1},'');shPushed=true;}catch(e){}}sheet.showModal();}
    $('.sheet-b',sheet).scrollTop=0;
  }
  var shPushed=false,afterSheet=null;
  function close(fromPop){
    if(!sheet.open||sheet.classList.contains('bye'))return;
    var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;sheet.classList.add('bye');
    setTimeout(function(){sheet.classList.remove('bye');if(sheet.open)sheet.close();
      if(afterSheet){var f=afterSheet;afterSheet=null;f();}},calm?0:160);
    if(fromPop)shPushed=false;else if(shPushed){shPushed=false;try{history.back();}catch(e){}}
  }
  addEventListener('popstate',function(){if(sheet.open)close(true);});
  sheet.addEventListener('click',function(e){
    if(e.target===sheet||e.target.closest('[data-close]'))return close();
    if(e.target.closest('[data-sback]')){var g=goBack;goBack=null;if(g){g();}else close();return;}
    var a=e.target.closest('a[href^="#"]');
    /* follow the link only once the sheet's own history entry is spent, so back goes where the reader expects */
    if(a){e.preventDefault();var to=a.getAttribute('href');afterSheet=function(){location.hash=to.slice(1);};close();}
  });
  sheet.addEventListener('cancel',function(e){e.preventDefault();close();});
  sheet.addEventListener('close',function(){FN.hold(false);if(back&&document.contains(back))back.focus({preventScroll:true});});

  function srcLi(t,where,y,url,kind,who,maker){return '<li><a href="'+esc(url)+'" target="_blank" rel="noopener"><span class="t">'+esc(t)+'</span><span class="m">'+[who,where,y].filter(Boolean).map(esc).join(' · ')+'</span></a><p class="tags"><span class="tag">'+esc(kind)+'</span>'+(maker?'<span class="tag warn">제조사 연관 '+esc(maker)+'</span>':'')+'</p></li>';}
  function refList(keys){return '<ul class="src">'+keys.map(function(k){var r=FN.REFS[k];return r?srcLi(r[0],r[1],r[2],r[3],r[4],r[5],r[6]):'';}).join('')+'</ul>';}
  function rawSrc(l){return '<ul class="src">'+l.map(function(r){return srcLi(r[0],r[1],r[2],r[3],r[4],'',r[4]==='제조사 연관 연구'?'':'').replace('<span class="tag">제조사 연관 연구','<span class="tag warn">제조사 연관 연구');}).join('')+'</ul>';}
  FN.openRefs=function(refs,head,more){open(esc(head||'근거'),(more?'<p class="lead">'+esc(more)+'</p>':'')+refList(refs));};

  /* ---- shared bits ---- */
  var foot=function(){return '<footer class="foot"><p>교육용 정보입니다. 진단이나 치료를 대신하지 않습니다. 증상이 있으면 피부과 진료를 받으세요.</p><p><a href="#sources">근거와 한계</a></p></footer>';};
  function seg(name,items,cur){var at=0;items.forEach(function(i,k){if(i[0]===cur)at=k;});return '<div class="seg" style="--n:'+items.length+';--at:'+at+'" role="group" aria-label="'+name+'">'+items.map(function(i){return '<button type="button" data-v="'+i[0]+'" aria-pressed="'+(i[0]===cur)+'">'+i[1]+'</button>';}).join('')+'</div>';}
  function press(box,v){var at=-1;$$('button',box).forEach(function(b,i){var on=b.dataset.v===v;if(on)at=i;b.setAttribute('aria-pressed',on);});box.classList.toggle('none',at<0);if(at>=0)box.style.setProperty('--at',at);}
  function evDots(n){return '<span class="ev" role="img" aria-label="'+FN.EV[n]+'">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'"></i>';}).join('')+'<b>'+FN.EV[n]+'</b></span>';}
  function page(cls,html){main.innerHTML='<div class="page '+cls+'">'+html+foot()+'</div>';if(FN.enter)FN.enter($('.page'),true);if(FN.markAll)FN.markAll(main);}
  function story(id){var s=FN.STORIES[id];return '<a class="story" href="#'+id+'" data-g="'+s.ground+'" style="--g:'+FN.gcol(s.ground)+'"><img src="assets/t-'+id+'.webp" alt="" width="480" height="600" loading="lazy" decoding="async"><span><b>'+s.title+'</b><em>'+s.lead+'</em></span></a>';}
  function row(h,t,d){return '<li><a href="#'+h+'"><span><b>'+t+'</b><em>'+d+'</em></span>'+ico('go')+'</a></li>';}

  /* ---- films ---- */
  function film(data,after){
    main.innerHTML='<section class="film"></section>'+(after?'<div class="after">'+after+'</div>':'');
    var f=FN.makeFilm($('.film'),data);f.mount();
    if(document.fonts&&document.fonts.load)document.fonts.load('800 40px "FN Pretendard"','가').then(function(){if(FN.activeFilm()===f&&/^text:/.test(data.beats[0].h||'')){f.built='';f.wake();}});
    return f;
  }
  var TOOLS=[['skin','내 피부','다섯 타입과 고민별로 성분 고르기'],['check','제품 진단','써 본 제품으로 피부와 의심 성분 읽기'],['dictionary','성분 사전','분자 구조와 피부 속 작용'],['label','전성분표 읽기','붙여 넣으면 1% 기준선을 찾아 줍니다'],['factcheck','팩트체크','광고 문구를 논문과 견주기'],['trends','트렌드','지금 뜨는 성분, 2027년, 기업, 제품'],['lab','제형 실험실','유화, pH, 토너와 크림의 차이']];
  function home(){
    film(FN.STORIES.home,'<section><h2>연대기</h2><div class="stories">'+FN.STORY_ORDER.map(story).join('')+'</div></section><section><h2>찾고 고르기</h2><ul class="rows">'+TOOLS.map(function(t){return row(t[0],t[1],t[2]);}).join('')+'</ul></section>'+foot());
  }
  function storyPage(id){
    var o=FN.STORY_ORDER,i=o.indexOf(id),n=[1,2].map(function(k){return o[(i+k)%o.length];});
    film(FN.STORIES[id],'<section><h2>다음 이야기</h2><div class="stories two">'+n.map(story).join('')+'</div></section>'+foot());
  }
  function dl(l){return '<dl class="facts">'+l.filter(function(x){return x[1];}).map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>';}).join('')+'</dl>';}
  function ingPage(id){
    var x=FN.ingById(id);if(!x)return dictionary();
    var prod=(FN.PROD||[]).filter(function(p){return p.inci.toLowerCase().split(',').some(function(s){s=s.trim();return s&&(x.inci.toLowerCase().indexOf(s)>=0);});});
    film(FN.ingFilm(x),'<section class="narrow"><h2>'+esc(x.name)+'</h2>'+dl([['영문명',esc(x.inci)],['국내 기준',esc(x.std)],['닿는 깊이',FN.gauge(x.reach,x.basis)],['근거',evDots(x.ev)],['쓰는 법',esc(x.tip)],['더 알아 둘 점',x.more?esc(x.more):'']])+'<div class="acts">'+(FN.ingById(id)?bmBtn(id,1):'')+(x.refs&&x.refs.length?'<button type="button" class="chip ref" data-refs="'+x.refs.join(' ')+'" data-head="'+esc(x.name)+'">근거 '+x.refs.length+'</button>':'')+'</div>'+(prod.length?'<h3>이 성분을 담은 제품</h3><ul class="rows">'+prod.map(prodRow).join('')+'</ul>':'')+'</section>'+foot());
  }

  /* ---- skin finder ---- */
  function skin(){
    var cur=null,isW=false;
    
    main.innerHTML='<div class="finder"><div class="stage" style="background:'+FN.gcol('#e3d6cf')+'"><p class="see" aria-live="polite"></p></div><div class="panel"><h1>내 피부</h1><h2 class="lab">타입</h2>'+seg('피부 타입',FN.SKIN.map(function(s){return [s.id,s.n];}),'dry')+'<button type="button" class="link" data-quiz>타입을 모르겠다면</button><h2 class="lab">고민</h2><div class="chips" role="group" aria-label="피부 고민">'+FN.WORRY.map(function(s){return '<button type="button" class="chip" data-w="'+s.id+'" aria-pressed="false">'+s.n+'</button>';}).join('')+'</div><div class="result"></div>'+foot()+'</div></div>';
    var sc=FN.makeScene($('.stage'),'#e3d6cf'),see=$('.see'),res=$('.result');sc.mount();sc.label(see);
    function show(s,w){
      cur=s;isW=w;sc.set(s.s);see.textContent=s.see||s.n+' 상태의 피부';
      press($('.seg'),w?'':s.id);$$('[data-w]').forEach(function(b){b.setAttribute('aria-pressed',w&&b.dataset.w===s.id);});
      res.innerHTML='<p class="lead">'+(s.sign||s.n+'에 근거가 있는 성분입니다')+'</p><ul class="picks">'+s.pick.map(function(p){var x=FN.ingById(p[0]);return '<li><button type="button" class="pick" data-i="'+p[0]+'" aria-pressed="false">'+FN.molSvg(x.mol)+'<span><b>'+(x.short||x.name)+'</b><em>'+p[1]+'</em></span>'+FN.gauge(x.reach,'',1)+'</button><a class="ib" href="#i-'+p[0]+'" aria-label="'+x.name+' 자세히">'+ico('go')+'</a></li>';}).join('')+'</ul><p class="note">누르면 위 피부에서 어떻게 일하는지 볼 수 있습니다</p>'+(s.form?dl([['제형',s.form],['습관',s.care],['피할 것',s.avoid]]):'')+'<div class="acts"><button type="button" class="chip ref" data-refs="'+s.refs.join(' ')+'" data-head="'+s.n+' 추천의 근거">근거 '+s.refs.length+'</button></div>';
    }
    main.firstChild.addEventListener('click',function(e){
      var b=e.target.closest('.seg button');if(b)return show(FN.SKIN.filter(function(s){return s.id===b.dataset.v;})[0]);
      b=e.target.closest('[data-w]');if(b)return show(FN.WORRY.filter(function(s){return s.id===b.dataset.w;})[0],true);
      b=e.target.closest('[data-i]');if(b){var on=b.getAttribute('aria-pressed')==='true';$$('.pick').forEach(function(p){p.setAttribute('aria-pressed',false);});if(on){sc.set(cur.s);see.textContent=cur.see||cur.n+' 상태의 피부';}else{b.setAttribute('aria-pressed',true);var x=FN.ingById(b.dataset.i),a=FN.ACT[x.act](x.mol);sc.set(a[1]);see.textContent=(x.short||x.name)+', '+a[3];}return;}
      if(e.target.closest('[data-quiz]'))open('한 시간 테스트','<ol class="steps">'+FN.QUIZ.map(function(q){return '<li>'+q+'</li>';}).join('')+'</ol><ul class="rows">'+FN.SKIN.map(function(s){return '<li><button type="button" data-pick="'+s.id+'"><span><b>'+s.n+'</b><em>'+s.sign+'</em></span>'+ico('go')+'</button></li>';}).join('')+'</ul><div class="acts"><button type="button" class="chip ref" data-refs="wCCtype" data-head="한 시간 테스트">근거 1</button></div>');
    });
    pickType=function(id){show(FN.SKIN.filter(function(s){return s.id===id;})[0]);close();};
    show(FN.SKIN[0]);
  }
  var pickType=null;

  /* ---- dictionary ---- */
  var dq='',dc='전체',ds=false;
  function dictionary(){
    page('dict','<header class="ph"><h1>성분 사전</h1></header><label class="search">'+ico('find')+'<span class="vh">성분 검색</span><input type="search" placeholder="성분 이름이나 영문명" value="'+esc(dq)+'" autocomplete="off" enterkeyhint="search"></label><div class="chips scroll" role="group" aria-label="분류">'+['전체'].concat(FN.CATS).map(function(c){return '<button type="button" class="chip" data-c="'+c+'">'+c+'</button>';}).join('')+'<button type="button" class="chip" data-saved>저장한 성분</button></div><p class="count" aria-live="polite"></p><ul class="ings"></ul>'+'<p class="more"><a class="chip" href="#trends-hidden">덜 알려진 좋은 성분 보기</a></p>');
    var ul=$('.ings'),cnt=$('.count');
    function card(x){return '<li><a class="ing" href="#i-'+x.id+'">'+FN.molSvg(x.mol)+'<b>'+wb(x.short||x.name)+'</b><em>'+x.one+'</em>'+FN.gauge(x.reach,'',1)+'</a>'+(FN.ingById(x.id)?bmBtn(x.id):'')+'</li>';}
    function rank(x){var q=dq.trim().toLowerCase();return [x.name,x.short||'',x.inci].some(function(n){return n.toLowerCase().indexOf(q)===0;})?0:1;}
    function draw(){
      var q=dq.trim().toLowerCase().replace(/\s/g,''),l=FN.ING.filter(function(x){return (dc==='전체'||x.cat===dc)&&(!ds||bm.indexOf(x.id)>=0)&&(!q||(x.name+x.inci+x.one+x.fn+(x.short||'')).toLowerCase().replace(/\s/g,'').indexOf(q)>=0);});
      if(q)l.sort(function(a,b){return rank(a)-rank(b);});
      ul.innerHTML=l.map(card).join('');cnt.textContent=l.length?l.length+'개':ds&&!bm.length?'아직 저장한 성분이 없습니다. 카드의 책갈피를 눌러 저장하세요':'맞는 성분이 없습니다. 다른 이름이나 영문명으로 찾아보세요';
      $$('[data-c]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===dc);});$('[data-saved]').setAttribute('aria-pressed',ds);
    }
    $('.search input').addEventListener('input',function(e){dq=e.target.value;draw();});
    $('.chips').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if('saved' in b.dataset)ds=!ds;else dc=b.dataset.c;draw();});
    draw();
  }

  /* ---- fact check ---- */
  var VC={'사실':'yes','일부만 사실':'half','근거 부족':'thin','사실 아님':'no'};
  function facts(){
    var L=(FN.FACTS||[]).concat(FN.FACTS_KEEP),cur='전체',keys=['사실','일부만 사실','근거 부족','사실 아님'],n={};L.forEach(function(f){n[f.v]=(n[f.v]||0)+1;});
    page('fact','<header class="ph"><h1>팩트체크</h1><p class="lead">광고에서 자주 보는 말 '+L.length+'가지를 논문과 견줬습니다</p></header><div class="tally" role="group" aria-label="판정으로 거르기">'+keys.map(function(k){return '<button type="button" data-k="'+k+'" class="'+VC[k]+'" aria-pressed="false" style="flex:'+n[k]+'"><i></i><b>'+n[k]+'</b><span>'+k+'</span></button>';}).join('')+'</div><ul class="claims">'+L.map(function(f,i){return '<li data-v="'+f.v+'"><button type="button" class="claim" data-f="'+i+'"><span class="v '+VC[f.v]+'">'+f.v+'</span><b>'+esc(f.q)+'</b><em>'+esc(f.a)+'</em></button></li>';}).join('')+'</ul><p class="note">‘근거 부족’은 거짓이라는 뜻이 아닙니다. 아직 믿을 만한 사람 시험이 모자란다는 뜻입니다</p>');
    main.firstChild.addEventListener('click',function(e){
      var b=e.target.closest('[data-k]');if(b){cur=cur===b.dataset.k?'전체':b.dataset.k;$$('[data-k]').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.k===cur);});$$('.claims li').forEach(function(l){l.hidden=cur!=='전체'&&l.dataset.v!==cur;});return;}
      b=e.target.closest('[data-f]');if(b){var f=L[+b.dataset.f];open(esc(f.q),'<p class="v '+VC[f.v]+'">'+f.v+'</p><p class="big"><span class="hl">'+esc(f.a)+'</span></p><p>'+esc(f.d)+'</p>'+(f.o?'<h3>반대쪽 근거</h3><p>'+esc(f.o)+'</p>':'')+(f.s?'<h3>그래서</h3><p>'+esc(f.s)+'</p>':'')+'<h3>근거</h3><p class="note">'+esc(f.e)+(f.c?' · 판정 확신 '+f.c:'')+'</p>'+rawSrc(f.r));}
    });
  }

  /* ---- trends ---- */
  var ST={'사람 시험 여러 건':3,'사람 시험 소수':2,'세포·동물':1,'근거 없음':0};
  function prodRow(p){return '<li><button type="button" data-p="'+p.id+'"><span><b>'+esc(p.n)+'</b><em>'+esc(p.m)+'</em></span>'+ico('go')+'</button></li>';}
  var TABS=[['now','지금'],['2027','2027'],['companies','기업'],['hidden','숨은 성분']];
  function trends(tab){
    tab=tab||'now';var h='';
    if(tab==='now'){
      h='<section><h2>영상 속 비중은 PDRN이 엑소좀의 8배</h2>'+bars([['PDRN',8.1,'8.1%'],['엑소좀',1,'약 1%']],10)+'<p class="note">뷰티 짧은 영상 가운데 이름이 나온 비율, 2026년 11월, Syncly</p></section><section><h2>PDRN 광고 적발은 해마다 늘었다</h2>'+bars([['2023',7,'7건'],['2024',19,'19건'],['2025',39,'39건'],['2026 상반기',41,'41건']],45)+'<p class="note">식약처 집계, 언론 보도로 확인. 2026년은 6월까지입니다</p></section><section><h2>관심이 모인 성분</h2><ul class="tr">'+(FN.NOW||[]).map(function(t,i){return '<li><button type="button" data-n="'+i+'"><b>'+esc(t.n)+'</b><strong>'+esc(t.sig[0]?fig(t.sig[0][1]):'')+'</strong><em>'+esc(t.sig[0]?t.sig[0][0]:'')+'</em></button></li>';}).join('')+'</ul></section><section><h2>관심은 이렇게 만들어진다</h2><ul class="att">'+(FN.ATT||[]).map(function(a,i){return '<li><button type="button" data-a="'+i+'">'+esc(a.p.split('니다. ')[0].replace(/니다\.?$/,'')+'니다')+'</button></li>';}).join('')+'</ul></section>';
    }else if(tab==='2027'){
      h='<section><h2>날짜가 정해진 변화</h2><ol class="sched">'+(FN.SCHED||[]).slice().sort(function(a,b){return a.d<b.d?-1:1;}).map(function(s){var d=/^(\d{4})-(\d\d)-(\d\d)/.exec(s.d);return '<li><button type="button" data-s="'+s.id+'"><time>'+(d?d[1]+'.'+(+d[2])+'.'+(+d[3]):esc(s.d.split(' ')[0]))+'</time><span><b>'+esc(s.n)+'</b><em>'+esc(s.g)+'</em></span></button></li>';}).join('')+'</ol></section><section><h2>예측과 근거</h2><p class="lead">예측은 근거가 아닙니다. 점은 사람 피부에 바른 시험이 얼마나 있는지입니다</p><ul class="fore">'+(FN.FORE||[]).map(function(f){return '<li><button type="button" data-o="'+f.id+'"><b>'+esc(f.n)+'</b>'+stage(f.e)+'</button></li>';}).join('')+'</ul></section>';
    }else if(tab==='companies'){
      var all=[],c={};(FN.CO||[]).forEach(function(k){k.b.forEach(function(b,i){all.push([k,b,i]);c[b.o]=(c[b.o]||0)+1;});});
      h='<section><h2>'+all.length+'개 성분 가운데 회사 밖에서 확인된 것은 '+(c['독립 연구 있음']||0)+'개</h2><div class="stack">'+['독립 연구 있음','제조사 연구만','사람 시험 못 찾음'].map(function(k,i){return '<span class="s'+i+'" style="flex:'+(c[k]||0)+'"><i></i><b>'+(c[k]||0)+'</b>'+k+'</span>';}).join('')+'</div><p class="note">2026년 12월 PubMed 검색 기준입니다. 미공개 시험은 셀 수 없었습니다</p></section><section><h2>어디에 걸고 있나</h2><ul class="co">'+(FN.CO||[]).map(function(k){return '<li><h3>'+esc(k.n)+'<em>'+esc(k.g)+'</em></h3>'+k.b.map(function(b,i){return '<button type="button" data-co="'+k.id+'" data-ci="'+i+'"><b>'+esc(b.i)+'</b><span class="o o'+({'독립 연구 있음':0,'제조사 연구만':1}[b.o]===undefined?2:{'독립 연구 있음':0,'제조사 연구만':1}[b.o])+'">'+esc(b.o)+'</span></button>';}).join('')+'</li>';}).join('')+'</ul></section><section><h2>읽어 낸 흐름</h2><ul class="att plain">'+(FN.COPAT||[]).slice(1).map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ul></section>';
    }else{
      var mx=Math.max.apply(0,(FN.HIDC||[[0,1]]).map(function(x){return x[1];}));
      h='<section><h2>유명한 성분과 시험이 많은 성분은 다르다</h2>'+bars((FN.HIDC||[]).map(function(x){return [x[0].replace(/\(바르는 것\)|\(기미\)/,''),x[1],x[1]+'건',/엑소좀|콜라겐|PDRN/.test(x[0])];}),mx)+'<p class="note">펍메드에서 무작위 시험으로 분류된 논문 수, 2026년 12월. 검색어에 걸린 수라 관련 없는 논문도 섞여 있습니다. PDRN은 분류 표시가 없는 시험이 한 편 있습니다</p></section><section><h2>근거가 광고보다 앞선 성분</h2><ol class="hidl">'+(FN.HID||[]).map(function(x,i){var g=x.i&&FN.ingById(x.i);return '<li><button type="button" data-h="'+i+'"><span class="n">'+(i+1)+'</span>'+(g?FN.molSvg(g.mol):swatch(x.id==='iron-oxides'?['#c39a4e','#9c4f3b','#3b3735']:['#c98a92']))+'<span><b>'+esc(x.n)+'</b><em>'+esc(x.o)+'</em></span></button></li>';}).join('')+'</ol><p class="note">순서는 사람 시험의 세기입니다. 유명세는 넣지 않았습니다</p><button type="button" class="link" data-hx>빼놓은 성분과 이유</button></section>'+'<section><h2>덜 알려진 성분을 담은 제품</h2><p class="lead">추천 순위가 아닙니다. 농도, 자리, 시험 여부를 같은 기준으로 적었습니다</p><ul class="prod">'+(FN.PROD||[]).map(function(p){return '<li><button type="button" data-p="'+p.id+'"><em>'+esc(p.m)+' · '+esc(p.g)+'</em><b>'+esc(p.n)+'</b><dl><div><dt>핵심</dt><dd>'+esc(p.i.split(' (')[0])+'</dd></div><div><dt>농도</dt><dd>'+esc(/미공개/.test(p.cc)&&!/^\d/.test(p.cc)?'미공개':/출처마다/.test(p.cc)?'출처마다 다름':(p.cc.match(/^[^(.,]*?\d+(?:\.\d+)?%[^(.,]*/)||[p.cc.split('.')[0]])[0].trim())+'</dd></div><div><dt>시험</dt><dd>'+esc(p.t)+'</dd></div></dl>'+(p.id==='cosdebaha-azelaic-10'?'<p class="v no">국내 화장품 금지 원료, 2023년 회수</p>':'')+'</button></li>';}).join('')+'</ul><p class="note">전성분은 2026년 12월 25일 검색으로 확인했습니다. 처방은 바뀔 수 있으니 용기 표시를 보세요</p><button type="button" class="link" data-px>싣지 않은 제품과 이유</button></section>';
    }
    page('trend','<header class="ph"><h1>트렌드</h1></header><nav class="tabs" aria-label="트렌드 분류">'+TABS.map(function(t){return '<a href="#trends-'+t[0]+'"'+(t[0]===tab?' aria-current="page"':'')+'>'+t[1]+'</a>';}).join('')+'</nav>'+h);
  }
  function fig(s){var m=/(약 )?\+?\d[\d,.]*(?:[만억] ?[\d,]*)?\s?(?:%|배|명|원|건|대 이상|년 연속 수상)/.exec(s);return m?m[0]:s.split(' (')[0];}
  function stage(e){var n=ST[e];if(n===undefined)n=/여러/.test(e)?3:/소수/.test(e)?2:/세포|동물/.test(e)?1:0;return '<span class="ev" role="img" aria-label="'+esc(e)+'">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'"></i>';}).join('')+'<b>'+esc(e)+'</b></span>';}
  function swatch(c){return '<svg class="mol" viewBox="0 0 72 48" aria-hidden="true">'+c.map(function(k,i){return '<circle cx="'+(36+(i-(c.length-1)/2)*20)+'" cy="24" r="'+(c.length>1?11:15)+'" fill="'+k+'"/>';}).join('')+'</svg>';}
  function bars(l,max){return '<ul class="bars">'+l.map(function(b,i){return '<li><span>'+b[0]+'</span><i style="--w:'+(b[1]/max*100).toFixed(1)+'%"'+((b.length>3?b[3]:i===l.length-1&&l.length>2||(l.length===2&&!i))?' class="hot"':'')+'></i><b>'+b[2]+'</b></li>';}).join('')+'</ul>';}
  var by=function(l,id){return (l||[]).filter(function(x){return x.id===id;})[0];};
  function detail(t){
    var b=t.closest('[data-n],[data-a],[data-s],[data-o],[data-co],[data-p],[data-px],[data-h],[data-hx]');if(!b)return false;var d=b.dataset,x;
    if(d.n!==undefined){x=FN.NOW[+d.n];open(esc(x.n),'<p class="big">'+esc(x.w)+'</p><h3>신호</h3>'+dl(x.sig.map(function(s){return [esc(s[0]),esc(s[1])+'<small>'+esc(s[2])+'</small>'];}))+'<h3>관심과 근거의 거리</h3><p>'+esc(x.gap)+'</p><p class="note">누가 찾나: '+esc(x.who)+'</p>'+rawSrc(x.r));}
    else if(d.a!==undefined){x=FN.ATT[+d.a];open('관심은 이렇게 만들어진다','<p class="big">'+esc(x.p)+'</p><p class="note">'+esc(x.y)+'</p>'+rawSrc(x.r));}
    else if(d.s){x=by(FN.SCHED,d.s);open(esc(x.n),'<p class="big">'+esc(x.s)+'</p><p class="note">'+esc(x.g)+' · '+esc(x.d)+'</p><h3>무엇이 바뀌나</h3><p>'+esc(x.w)+'</p>'+rawSrc(x.r));}
    else if(d.o){x=by(FN.FORE,d.o);open(esc(x.n),'<p class="big">'+esc(x.p)+'</p>'+stage(x.e)+(x.id==='azelaic-acid'?'<p>한국에서는 화장품에 넣을 수 없는 의약품 성분입니다.</p>':'')+'<h3>사람 피부에 바른 근거</h3><p>'+esc(x.h)+'</p><h3>누가 말하나</h3><p>'+esc(x.who)+'</p><h3>말하는 쪽의 이해관계</h3><p>'+esc(x.i)+'</p>'+rawSrc(x.r));}
    else if(d.co){var k=by(FN.CO,d.co);x=k.b[+d.ci];open(esc(x.i),'<p class="note">'+esc(k.n)+' · '+esc(k.t)+(x.y?' · '+x.y:'')+'</p><p class="big">'+esc(x.b)+'</p><h3>회사가 내놓은 것</h3><p>'+esc(x.pd)+'</p><h3>회사 밖의 근거</h3><p>'+esc(x.od)+'</p>'+rawSrc(x.r));}
    else if(d.p){x=by(FN.PROD,d.p);open(esc(x.n),'<p class="note">'+esc(x.m)+' · '+esc(x.g)+' · '+(x.k==='미확인'?'국내 판매 미확인':esc(x.k))+'</p>'+dl([['핵심 성분',esc(x.i)],['농도',esc(x.cc)],['성분표 자리',esc(x.ps)],['함께 든 것',esc(x.su)],['가격',esc(x.pr)]])+'<h3>시험</h3><p>'+esc(x.td)+'</p><h3>좋은 점</h3><p>'+esc(x.st)+'</p><h3>한계</h3><p>'+esc(x.li)+'</p><h3>주의</h3><p>'+esc(x.wa)+'</p><p class="note">'+esc(x.ck)+'</p>'+rawSrc(x.r));}
    else if(d.h!==undefined){x=FN.HID[+d.h];open(esc(x.n),'<p class="big">'+esc(x.o)+'</p>'+dl([['성분표 이름',esc(x.lab||x.inci)],['좋은 곳',esc(x.g)],['시험 농도',esc(x.ds)],['국내 지위',esc(x.kr||x.fl)]])+(x.i&&FN.ingById(x.i)?'<div class="acts"><a class="chip go" href="#i-'+x.i+'">3D로 보기</a></div>':'')+'<h3>사람 시험</h3><ul class="left">'+x.t.map(function(q){return '<li><b>'+esc(q[3])+'</b><p>'+esc(q[0])+' · '+esc(q[1])+' · '+esc(q[2])+'</p><p class="note">연구비: '+esc(q[4])+'</p></li>';}).join('')+'</ul><h3>반대쪽 근거</h3><p>'+esc(x.ct)+'</p><h3>주의</h3><p>'+esc(x.dn)+'</p><h3>왜 덜 알려졌나</h3><p>'+esc(x.y)+'</p>'+rawSrc(x.r));}
    else if('hx' in d)open('빼놓은 성분과 이유','<ul class="left">'+FN.HIDX.map(function(p){return '<li><b>'+esc(p[0])+'</b><p>'+esc(p[1])+'</p></li>';}).join('')+'</ul>');
    else open('싣지 않은 제품과 이유','<ul class="left">'+FN.PRODX.map(function(p){return '<li><b>'+esc(p.n)+'</b><p>'+esc(p.y)+'</p></li>';}).join('')+'</ul>');
    return true;
  }

  /* ---- label reader ---- */
  function label(){
    var LB=FN.LABEL;
    page('label','<header class="ph"><h1>전성분표 읽기</h1><p class="lead">쉼표로 나눈 성분표를 붙여 넣으세요</p></header><div class="two-col"><div><label class="vh" for="inci">전성분</label><textarea id="inci" rows="7" spellcheck="false">'+LB.sample+'</textarea><p class="note">글은 이 기기 안에서만 읽고 보내지 않습니다</p></div><div class="read" aria-live="polite"></div></div><section><h2>순서 읽는 법</h2><ol class="zones">'+LB.zones.map(function(z){return '<li><b>'+z[0]+'</b><p>'+z[1]+'</p></li>';}).join('')+'</ol></section>');
    var out=$('.read'),ta=$('#inci');
    function read(){
      var raw=ta.value.replace(/1\s*,\s*2-?\s*헥산/g,'1‚2-헥산').replace(/(\d)\s*,\s*(\d)/g,'$1‚$2').split(/[,\n、]+/).map(function(s){return s.replace(/‚/g,',').trim();}).filter(Boolean);
      if(!raw.length){out.innerHTML='<p class="note">성분표를 붙여 넣으면 여기에 풀이가 나옵니다</p>';return;}
      var nz=function(s){return s.replace(/\s/g,'').replace(/\(.*?\)/g,'');},line=raw.findIndex(function(s){var k=nz(s);return LB.mark.some(function(m){return k===m||(/아크릴레이트|검$/.test(m)&&k.indexOf(m)>=0);});});if(line<1)line=-1;
      var job=function(s){for(var i=0;i<LB.job.length;i++)if(LB.job[i][1].test(nz(s)))return LB.job[i][0];return '';};
      var al=raw.filter(function(s){return LB.allergen.indexOf(nz(s))>=0;}),known=0;
      var li=raw.map(function(s,i){var id=LB.alias[nz(s)],j=job(s),a=LB.allergen.indexOf(nz(s))>=0;if(id)known++;return (i===line?'<li class="line"><span>여기부터 1% 이하로 보입니다</span></li>':'')+'<li class="'+(line>=0&&i>=line?'low':'')+'">'+(id?'<a href="#i-'+id+'">'+esc(s)+'</a>':'<span>'+esc(s)+'</span>')+(a?'<em class="warn">알레르기 표시 대상</em>':j?'<em>'+j+'</em>':'')+'</li>';}).join('');
      out.innerHTML='<p class="sum"><b>'+raw.length+'</b>개 성분, '+(line>0?'<b>'+line+'</b>번째까지 1%가 넘는 것으로 보입니다':'1% 기준선을 찾지 못했습니다')+'</p><ol class="inci">'+li+'</ol>'+(al.length?'<p class="note">향 알레르기가 있다면 '+esc(al.join(', '))+' 표시를 확인하세요</p>':'')+'<p class="note">흔한 사용 농도로 짐작한 선입니다. 실제 함량은 회사만 압니다</p>';
    }
    ta.addEventListener('input',read);read();
  }

  /* ---- lab ---- */
  function drops(m){ /* oil and water, drawn flat */
    var s='',i,o='#d9bf83',w='#a9c2cb',bg=m==='wo'||m==='antifoam'?o:w,fg=m==='wo'?w:o,n={antifoam:7,wo:26,wetting:16,ow:26,solubilizer:90}[m],r0={antifoam:15,wo:11,wetting:9,ow:11,solubilizer:3}[m];
    /* a jittered grid, so droplets never merge */
    var cols=Math.ceil(Math.sqrt(n*320/140)),rows=Math.ceil(n/cols),cw=320/cols,ch=(m==='antifoam'?90:140)/rows,rnd=function(k){k=Math.sin(k*127.1)*43758.5;return k-Math.floor(k);};
    for(i=0;i<n;i++){var r=Math.min(r0*(.7+.6*rnd(i+3)),Math.min(cw,ch)*.42),x=((i%cols)+.5)*cw+(rnd(i+1)-.5)*Math.max(0,cw-2*r-6),y=(Math.floor(i/cols)+.5)*ch+(rnd(i+2)-.5)*Math.max(0,ch-2*r-6);x=+x.toFixed(1);y=+y.toFixed(1);r=+r.toFixed(1);
      if(m==='antifoam')s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="#fbfaf8" stroke-width="2"/>';
      else if(m==='wetting')s+='<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" rx="3" fill="#6e665f" stroke="'+o+'" stroke-width="4"/>';
      else s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fg+'"/>'+(r0>8?'<circle cx="'+x+'" cy="'+y+'" r="'+(r+2)+'" fill="none" stroke="#211e1c" stroke-opacity=".45" stroke-dasharray="2 4" stroke-width="2"/>':'');}
    return '<svg class="drops" viewBox="0 0 320 140" role="img" aria-label="물과 기름이 섞인 모양"><rect width="320" height="140" fill="'+bg+'"/>'+s+'</svg><p class="key"><span><i style="background:'+w+'"></i>물</span><span><i style="background:'+o+'"></i>기름</span>'+(m==='wo'||m==='ow'?'<span><i class="ring"></i>유화제</span>':'')+'</p>';
  }
  function lab(){
    var L=FN.LAB,PC=['#a9c2cb','#c3d2d2','#d9bf83','#a3442b'];
    page('labp','<header class="ph"><h1>제형 실험실</h1></header><section><h2>무엇이 얼마나 들었나</h2>'+seg('제형',L.form.map(function(f){return [f.id,f.n];}),'toner')+'<div class="form"></div></section><section><h2>유화제가 정하는 모양</h2><div class="hlb"></div><label class="rng"><span class="vh">HLB 값</span><input type="range" id="hlb" min="1" max="18" step="1" value="12"></label><p class="ends"><span>기름과 친함</span><span>물과 친함</span></p></section><section><h2>피부와 pH</h2><div class="phx"></div><label class="rng"><span class="vh">pH 값</span><input type="range" id="ph" min="3" max="9" step="0.1" value="5.2"></label><p class="ends"><span>3 산성</span><span>9 알칼리성</span></p></section><section><h2>세럼의 종류</h2><div class="stories one">'+story('serum')+'</div></section><section><h2>메모</h2><p class="note">이 브라우저에만 저장됩니다. 어디에도 보내지 않습니다</p><form class="memo"><label><span>제목</span><input name="n" maxlength="40" required></label><label><span>내용</span><textarea name="b" rows="3" maxlength="400" required></textarea></label><button class="btn">메모 저장</button></form><ul class="memos"></ul></section>');
    var fb=$('.form'),mx={};
    function form(id){var f=L.form.filter(function(x){return x.id===id;})[0];press($('.seg'),id);
      if(!mx.b){fb.innerHTML='<div class="jar" role="img" aria-label="구성 비율">'+PC.map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</div><ul class="key col">'+L.parts.map(function(p,i){return '<li><i style="background:'+PC[i]+'"></i>'+p+'<b></b></li>';}).join('')+'</ul><div class="fx"></div>';mx.b=1;}
      var a=0;$$('.jar i').forEach(function(e,i){e.style.transform='translateY('+(-a)+'%) scaleY('+f.mix[i]/100+')';a+=f.mix[i];});
      $$('.key.col b').forEach(function(e,i){e.textContent=f.mix[i]+'%';});
      $('.fx').innerHTML='<h3>'+f.t+'</h3><p>'+f.d+'</p><ul class="dots">'+f.p.map(function(p){return '<li>'+p+'</li>';}).join('')+'</ul><p class="note">비율은 이해를 돕기 위한 예시입니다. 제품마다 다릅니다</p>'+(f.refs?'<div class="acts"><button type="button" class="chip ref" data-refs="'+f.refs.join(' ')+'" data-head="'+f.n+'">근거 '+f.refs.length+'</button></div>':'');}
    $('.seg').addEventListener('click',function(e){var b=e.target.closest('button');if(b)form(b.dataset.v);});form('toner');
    var zh=-1,zp=-1;
    function zone(l,v){for(var i=0;i<l.length;i++)if(v<=l[i].to)return i;return l.length-1;}
    function hlb(v){v=+v;var i=zone(L.hlb,v);if(i!==zh){zh=i;var z=L.hlb[i];$('.hlb').innerHTML='<p class="read1"><b></b><span>'+z.b+'</span></p>'+drops(z.m)+'<h3>'+z.t+'</h3><p>'+z.d+'</p><p class="note">'+z.e+'</p>';}$('.hlb .read1 b').textContent='HLB '+v;}
    function ph(v){v=+v;var i=zone(L.ph,v);if(i!==zp){zp=i;var z=L.ph[i];$('.phx').innerHTML='<p class="read1"><b></b><span>'+z.t+'</span></p><div class="phbar"><i></i><u></u></div><p>'+z.d+'</p><p class="note">'+z.e+'</p>';}$('.phx .read1 b').textContent='pH '+v.toFixed(1);$('.phbar u').style.transform='translateX('+((v-3)/6*100)+'%)';}
    $('#hlb').addEventListener('input',function(e){hlb(e.target.value);});$('#ph').addEventListener('input',function(e){ph(e.target.value);});hlb(12);ph(5.2);
    function memos(){$('.memos').innerHTML=memo.map(function(m,i){return '<li><b>'+esc(m.name)+'</b>'+(m.topic?'<em>'+esc(m.topic)+'</em>':'')+'<p>'+esc(m.body)+'</p><button type="button" class="link" data-del="'+i+'">지우기</button></li>';}).join('');}
    $('.memo').addEventListener('submit',function(e){e.preventDefault();var f=e.target;memo.unshift({name:f.n.value.trim(),topic:'',body:f.b.value.trim()});save('formulanote_q',memo);f.reset();memos();});
    $('.memos').addEventListener('click',function(e){var b=e.target.closest('[data-del]');if(b){memo.splice(+b.dataset.del,1);save('formulanote_q',memo);memos();}});memos();
  }

  /* ---- sources ---- */
  function sources(){
    var R=FN.REFS,k=Object.keys(R),g={};k.forEach(function(x){(g[R[x][4]]=g[R[x][4]]||[]).push(x);});
    var mk=k.filter(function(x){return R[x][6];}).length;
    page('srcs','<header class="ph"><h1>근거와 한계</h1><p class="lead">이야기와 사전에 쓴 자료 '+k.length+'건, 그 가운데 제조사 연관이 드러난 것 '+mk+'건</p></header><section class="narrow"><h2>읽는 기준</h2><ul class="dots"><li>사람 피부에 바른 시험을 가장 무겁게 봅니다</li><li>세포, 동물, 주사 시험은 바르는 효과로 옮기지 않습니다</li><li>제조사가 관여한 연구에는 회사 이름을 붙입니다</li><li>결과가 엇갈리면 양쪽을 함께 적습니다</li></ul><h2>알아 둘 한계</h2><ul class="dots"><li>논문은 대부분 초록으로 확인했습니다. 본문 전체를 읽은 것이 아닙니다</li><li>식약처, FDA, 유럽 규정의 숫자는 원문을 열지 못해 검색 요약으로 확인했습니다. 쓰기 전에 원문을 보세요</li><li>주름 고시 함량(레티놀 2,500 IU/g, 레티닐팔미테이트 10,000 IU/g, 아데노신 0.04%)은 이전 판의 값을 그대로 옮겼습니다</li><li>판테놀의 다섯 세대는 공식 분류가 아니라 이 사이트가 연구 순서로 나눈 것입니다</li><li>3D 화면의 분자 크기와 층 두께는 보기 쉽게 과장했습니다</li><li>자료 확인일은 2026년 12월 25일입니다</li></ul><h2>직접 찾아보기</h2><ul class="rows">'+FN.ORGS.map(function(o){return '<li><a href="'+o[1]+'" target="_blank" rel="noopener"><span><b>'+o[0]+'</b><em>'+o[2]+'</em></span>'+ico('out')+'</a></li>';}).join('')+'</ul></section>'+Object.keys(g).sort(function(a,b){return g[b].length-g[a].length;}).map(function(x){return '<details class="grp"><summary>'+x+' <span>'+g[x].length+'</span></summary>'+refList(g[x].sort(function(a,b){return (R[b][2]||'0')-(R[a][2]||'0');}))+'</details>';}).join('')+(FN.FACTS_OPEN?'<details class="grp"><summary>확인하지 못한 것 <span>'+FN.FACTS_OPEN.length+'</span></summary><ul class="dots">'+FN.FACTS_OPEN.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></details>':'')+'<section class="narrow"><h2>만든 도구</h2><p class="note">3D는 three.js(MIT)로 그렸고 글꼴은 Pretendard(SIL OFL 1.1)입니다</p></section>');
  }

  /* ---- menus and routes ---- */
  function menu(){open('메뉴','<ul class="rows">'+TOOLS.filter(function(t){return ['trends','label','lab'].indexOf(t[0])>=0;}).map(function(t){return row(t[0],t[1],t[2]);}).join('')+'</ul><h3>연대기</h3><ul class="names">'+FN.STORY_ORDER.map(function(i){return '<li><a href="#'+i+'">'+FN.STORIES[i].nav+'</a></li>';}).join('')+'</ul><ul class="rows"><li><a href="#sources"><span><b>근거와 한계</b></span>'+ico('go')+'</a></li><li><button type="button" data-theme-btn aria-pressed="false"><span><b data-theme-t>어두운 화면</b><em data-theme-d>눈이 편한 밤 모드로 바꿉니다</em></span><span class="theme-b"><span class="sun">'+ico('sun')+'</span><span class="moon">'+ico('moon')+'</span></span></button></li></ul>');}
  $('.dock').innerHTML='<a href="#home" data-r="home">'+ico('home')+'홈</a><a href="#skin" data-r="skin">'+ico('skin')+'내 피부</a><a href="#check" data-r="check">'+ico('scan')+'진단</a><a href="#dictionary" data-r="dictionary">'+ico('mol')+'성분</a><a href="#factcheck" data-r="factcheck">'+ico('check')+'팩트체크</a><button type="button" data-menu data-r="more">'+ico('menu')+'메뉴</button>';
  $('.top').innerHTML='<a class="brand" href="#home">포뮬라 노트</a><button type="button" data-stories data-r="story">연대기</button>'+[['skin','내 피부'],['check','진단'],['dictionary','성분'],['factcheck','팩트체크'],['trends','트렌드'],['label','전성분표'],['lab','제형']].map(function(t){return '<a href="#'+t[0]+'" data-r="'+t[0]+'">'+t[1]+'</a>';}).join('')+'<button type="button" class="ib theme-b" data-theme-btn aria-pressed="false" aria-label="어두운 화면으로"><span class="sun">'+ico('sun')+'</span><span class="moon">'+ico('moon')+'</span></button>';
  /* a soft highlight that follows the pointer along the glass bars */
  ['.dock','.top'].forEach(function(q){
    var bar=$(q);bar.insertAdjacentHTML('afterbegin','<span class="shine" aria-hidden="true"></span>');var sh=bar.firstChild;
    function at(e){sh.style.setProperty('--px',(e.clientX-bar.getBoundingClientRect().left)+'px');bar.classList.add('lit');}
    bar.addEventListener('pointerdown',at,{passive:true});bar.addEventListener('pointermove',at,{passive:true});
    ['pointerleave','pointerup','pointercancel'].forEach(function(n){bar.addEventListener(n,function(){bar.classList.remove('lit');},{passive:true});});
  });
  document.addEventListener('click',function(e){
    var t=e.target,b;
    if(location.hash==='#check'&&sheet.contains(t)&&!t.closest('[data-refs]')){FN.check.sheet(e);return;}
    if((b=t.closest('[data-theme-btn]'))){FN.theme.flip(b);return;}
    if((b=t.closest('[data-bm]'))){toggleBm(b.dataset.bm);return;}
    if((b=t.closest('[data-refs]'))){var rk=b.dataset.refs.split(' '),rh=b.dataset.head;if(!FN.REFS){more(function(){FN.openRefs(rk,rh);});return;}FN.openRefs(rk,rh);return;}
    if((b=t.closest('[data-pick]'))&&pickType){pickType(b.dataset.pick);return;}
    if(t.closest('[data-menu]')){menu();return;}
    if(t.closest('[data-stories]')){open('연대기','<ul class="names big">'+FN.STORY_ORDER.map(function(i){return '<li><a href="#'+i+'">'+FN.STORIES[i].nav+'<em>'+FN.STORIES[i].lead+'</em></a></li>';}).join('')+'</ul>');return;}
    detail(t);
  });
  FN.onTheme=function(){
    var dark=FN.theme&&FN.theme.now()==='dark',g=FN.gl&&FN.gl();
    if(g&&g.tint)dark?g.tint(.145,.138,.158):g.tint(.955,.942,.918);
    if(FN.paintFilms)FN.paintFilms();
    var f=FN.activeFilm&&FN.activeFilm();
    if(f&&f.prep){f.prep();f.measure&&f.measure();f.wake&&f.wake();}
    var st=$('.stage');if(st)st.style.background=FN.gcol('#e3d6cf');
    /* the chronology cards carry their own ground colour: dim it with the rest */
    [].forEach.call(document.querySelectorAll('[data-g]'),function(e){e.style.setProperty('--g',FN.gcol(e.dataset.g));});
    if(FN.check&&FN.check.theme)FN.check.theme();
  };
  /* what check.js borrows */
  var UI={$:$,$$:$$,esc:esc,ico:ico,main:main,sheet:sheet,open:open,close:close,seg:seg,press:press,foot:foot};
  var pos={},cur=null;
  /* The first screen needs the renderer and the stories, nothing else. The tables behind the other
     tabs (ingredients, products, trends, the diagnosis engine) come down after it is up, so a slow
     line shows the page instead of a blank screen. A tab opened before they land waits here. */
  var LAZY=['data/refs','data/ingredients','data/factcheck','data/trends','data/products','data/tools',
            'data/dx','engine','model','advise','check'],rest=0,waiting=[];
  function more(cb){
    if(rest===2){if(cb)cb();return;}
    if(cb)waiting.push(cb);
    if(rest)return;rest=1;
    (function next(i){
      if(i>=LAZY.length){rest=2;var w=waiting.slice();waiting.length=0;w.forEach(function(f){f();});return;}
      var e=document.createElement('script');e.src='js/'+LAZY[i]+'.js';e.async=false;
      e.onload=e.onerror=function(){next(i+1);};document.head.appendChild(e);
    })(0);
  }
  FN.more=more;
  function route(){
    var h=decodeURIComponent(location.hash.slice(1))||'home',a=FN.activeFilm();if(h==='main'){main.focus();return;}
    if(h!=='home'&&rest!==2){main.innerHTML='<div class="boot"><p class="boot-t">'+esc(h==='check'?'제품 진단':h==='dictionary'?'성분 사전':h==='skin'?'내 피부':'포뮬라 노트')+'</p><p class="boot-s">자료를 불러오는 중입니다</p></div>';more(route);return;}
    if(sheet.open){shPushed=false;sheet.close();}sheet.classList.remove('bye');
    /* a history entry that already carries a key was visited before: back or forward. A new one starts at the top. */
    var key=history.state&&history.state.fn,back=!!key;if(!key){key=h+'|'+Date.now();try{history.replaceState({fn:key},'');}catch(e){}}
    if(a)a.unmount();if(cur)pos[cur]=scrollY;var had=cur;cur=key;
    var tab='more',ttl='포뮬라 노트';scrollTo(0,0);
    if(h==='home'){home();tab='home';}
    else if(FN.STORIES[h]){storyPage(h);tab='story';ttl=FN.STORIES[h].title;}
    else if(h.slice(0,2)==='i-'){ingPage(h.slice(2));tab='dictionary';ttl=(FN.ingById(h.slice(2))||{name:'성분 사전'}).name;}
    else if(h==='skin'){skin();tab='skin';ttl='내 피부';}
    else if(h==='check'){FN.check.page(UI);tab='check';ttl='제품 진단';}
    else if(h==='dictionary'){dictionary();tab='dictionary';ttl='성분 사전';}
    else if(h==='factcheck'){facts();tab='factcheck';ttl='팩트체크';}
    else if(h.indexOf('trends')===0){trends(h.slice(7));tab='trends';ttl='트렌드';}
    else if(h==='label'){label();tab='label';ttl='전성분표 읽기';}
    else if(h==='lab'){lab();tab='lab';ttl='제형 실험실';}
    else if(h==='sources'){sources();ttl='근거와 한계';}
    else{location.replace('#home');return;}
    document.title=ttl==='포뮬라 노트'?ttl:ttl+' · 포뮬라 노트';
    $$('[data-r]').forEach(function(n){var on=n.dataset.r===tab||(n.dataset.r==='more'&&['story','trends','label','lab','more'].indexOf(tab)>=0);if(on)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
    $('.dock').style.setProperty('--at',{home:0,skin:1,check:2,dictionary:3,factcheck:4}[tab]===undefined?5:{home:0,skin:1,check:2,dictionary:3,factcheck:4}[tab]);
    if(back&&pos[key])scrollTo(0,pos[key]);
    if(had)main.focus({preventScroll:true});
  }
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  addEventListener('hashchange',route);
  route();
  /* the rest, once the first screen has had its frame */
  requestAnimationFrame(function(){setTimeout(more,60);});
})();
