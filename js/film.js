/* film.js - turns a list of beats into one continuous camera move driven by the scroll position.
   A beat is either in the air (h: a shape) or in the skin (s: camera and numbers). Everything between two beats is interpolated. */
(function(){
  'use strict';
  var FN=window.FN,sm=FN.sm,mix=FN.mix,PI=Math.PI;
  var calm=matchMedia('(prefers-reduced-motion: reduce)');
  var S={gl:null,skin:null,canvas:null,failed:false};FN.stage=S;
  function boot(){
    if(S.gl||S.failed)return !!S.gl;
    if(!window.THREE){S.failed=true;return false;}
    var c=document.createElement('canvas');c.className='gl';c.setAttribute('aria-hidden','true');
    S.gl=FN.createGL(c);if(!S.gl){S.failed=true;document.documentElement.classList.add('no-gl');return false;}
    S.canvas=c;S.skin=FN.createSkin(S.gl);
    c.addEventListener('webglcontextlost',function(e){e.preventDefault();S.lost=true;document.documentElement.classList.add('no-gl'); /* the browser drops the context when it is short of memory; ask for it back once */
      if(!S.asked){S.asked=1;setTimeout(function(){try{S.gl.r.forceContextRestore();}catch(x){}},1200);}});
    c.addEventListener('webglcontextrestored',function(){S.lost=false;document.documentElement.classList.remove('no-gl');});
    return true;
  }
  FN.bootStage=boot;
  FN.gl=function(){return S.gl;};
  /* after the first picture is up, prepare the rest one piece per idle moment; the real picture is redrawn in the same task, so none of it shows */
  function warm(){
    if(S.warm||!S.gl)return;S.warm=1;
    var idle=window.requestIdleCallback?function(f){requestIdleCallback(f,{timeout:160});}:function(f){setTimeout(f,24);};
    function step(){idle(function(){
      if(!active||S.lost||!S.gl.w||document.hidden){setTimeout(step,300);return;}
      var more=S.gl.warm();active.frame(calm.matches?1.3:performance.now()/1000);if(more)step();else S.warm=2;
    });}
    S.gl.warm();setTimeout(step,200);
  }
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;}
  FN.el=el;
  var LAY=[['top','표면'],['sc','각질층'],['epi','표피'],['derm','진피']];
  /* depth gauge: how far down the evidence says this gets */
  FN.gauge=function(reach,basis,small){
    if(!reach)return '';
    var n=LAY.findIndex(function(l){return l[0]===reach;}),lab=LAY[n][1];
    return '<div class="gauge'+(small?' s':'')+'" role="img" aria-label="닿는 깊이: '+lab+(basis?', 근거 '+basis:'')+'">'+LAY.map(function(l,i){return '<span class="'+(i<=n?'on':'')+(i===n?' end':'')+'"><i></i>'+(small?'':'<b>'+l[1]+'</b>')+'</span>';}).join('')+(basis&&!small?'<em>'+basis+'</em>':'')+'</div>';
  };

  function Film(sec,data){
    this.sec=sec;this.data=data;this.N=data.beats.length;this.cur=0;this.k=-1;this.yaw=0;this.pit=0;this.vy=0;this.hl=0;this.hlOn=null;this.name='';this.when=null;
    this.dom();this.prep();
  }
  /* the ground follows the theme */
  Film.prototype.paint=function(){
    var g=FN.gcol(this.data.ground);
    this.sec.style.background=g;this.sec.style.setProperty('--g',g);
  };
  Film.prototype.dom=function(){
    var d=this.data,me=this,st=this.st=el('div','film-stage'),B=d.beats;
    this.sec.style.setProperty('--n',B.length);this.paint();
    var head=this.head=el('header','film-head');
    var ys=B.filter(function(b){return b.y;}).map(function(b){return b.y;}),sf=B.some(function(b){return b.st;}),LB=d.labels||['구조','기능'];
    var HT=d.hero?'h2':'h1';  /* with a hero the page's own heading is the one over the vanishing point */
    head.innerHTML='<p class="when" aria-hidden="true"></p><'+HT+' class="fh" aria-label="'+(d.title||'')+'"><span aria-hidden="true"></span></'+HT+'>'+(ys.length?'<div class="ruler" aria-hidden="true"><div class="tape"></div></div>':'')+(sf?'<dl class="sf" aria-hidden="true"><div><dt>'+LB[0]+'</dt><dd></dd></div><div><dt>'+LB[1]+'</dt><dd></dd></div></dl>':'');
    this.eWhen=head.firstChild;this.eName=head.querySelector('span');this.tape=head.querySelector('.tape');var dd=head.querySelectorAll('.sf dd');this.eSt=dd[0];this.eFn=dd[1];this.eSf=head.querySelector('.sf');this.sfT=['',''];
    if(ys.length){
      var y0=Math.min.apply(0,ys)-16,y1=Math.max.apply(0,ys)+8,PX=this.PX=8,s='',yy;
      for(yy=y0;yy<=y1;yy++)s+='<i class="'+(yy%10?'':'d')+'" style="left:'+(yy-y0)*PX+'px">'+(yy%10?'':'<b>'+yy+'</b>')+'</i>';
      ys.filter(function(v,i){return ys.indexOf(v)===i;}).forEach(function(v){s+='<u data-y="'+v+'" style="left:'+(v-y0)*PX+'px"></u>';});
      this.tape.innerHTML=s;this.tape.style.width=(y1-y0)*PX+'px';this.y0=y0;this.marks=[].slice.call(this.tape.querySelectorAll('u'));
      /* beats without a year borrow the nearest one, faded */
      var first=ys[0],lastY=first-4;this.Y=B.map(function(b){if(b.y)lastY=b.y;return b.y||lastY;});this.YO=B.map(function(b){return b.y?1:.35;});
    }
    var grab=this.grab=el('div','grab');grab.setAttribute('aria-hidden','true');
    var calls=this.calls=el('div','calls');calls.setAttribute('aria-hidden','true');
    this.pinSets=B.map(function(b){
      var out=[];function add(cls,txt,o){o.e=el('span',cls,txt);calls.appendChild(o.e);out.push(o);}
      if(b.mark&&!b.calls&&b.h){var lab=((b.groups||[]).filter(function(g){return g[0]===b.mark;})[0]||[])[1];if(lab)add('call atom',lab,{g:b.mark});}
      (b.calls||[]).forEach(function(c){add('call',c[0],{p:c[1]});});return out;
    });
    var card=el('div','card'),rail=el('div','rail');rail.setAttribute('role','group');rail.setAttribute('aria-label','장면 이동');
    B.forEach(function(b,i){var q=el('button','');q.type='button';q.setAttribute('aria-label',(i+1)+'번째 장면'+(b.when?' '+b.when:'')+' '+(b.head||b.name||''));q.innerHTML='<i></i>';q.addEventListener('click',function(){me.go(i);});rail.appendChild(q);});
    var caps=el('div','caps');this.rail=rail;
    B.forEach(function(b,i){
      var a=el('article','cap'+(i?'':' on'));
      a.innerHTML='<h2>'+(b.when?'<span class="vh">'+b.when+' </span>':'')+b.head+'</h2><p>'+b.body+'</p>'+FN.gauge(b.reach,b.basis)+'<div class="acts"></div>';
      var acts=a.querySelector('.acts');
      (b.groups||[]).forEach(function(g){var q=el('button','chip',g[1]);q.type='button';q.setAttribute('aria-pressed','false');q.addEventListener('click',function(){me.mark(g[0],q);});acts.appendChild(q);});
      if(b.link){var l=el('a','chip go',b.link[1]);l.href=b.link[0];acts.appendChild(l);}
      if(b.refs&&b.refs.length){var r=el('button','chip ref','근거 '+b.refs.length);r.type='button';r.addEventListener('click',function(){FN.openRefs(b.refs,b.head,b.more);});acts.appendChild(r);}
      if(!acts.children.length)acts.remove();
      if(b.st)a.insertAdjacentHTML('beforeend','<p class="vh">'+LB[0]+' '+b.st+', '+LB[1]+' '+(b.fn||'')+'</p>');caps.appendChild(a);
    });
    this.caps=[].slice.call(caps.children);this.dots=[].slice.call(rail.children);
    card.appendChild(rail);if(!d.strip)card.appendChild(caps);
    this.card=card;
    if(d.strip){ /* which ultraviolet each filter soaks up, 290 to 400 nm */
      var seen=[],sp='<div class="strip" role="img" aria-label="자외선 파장 290에서 400 나노미터"><span class="b">UVB</span><span class="a">UVA</span>';
      B.forEach(function(b,i){(b.nm||[]).forEach(function(n){if(seen.indexOf(n)<0){seen.push(n);sp+='<i data-i="'+i+'" data-n="'+n+'" style="left:'+((n-290)/110*100).toFixed(2)+'%"></i>';}});});
      sp+='<em style="left:0">290</em><em style="left:27.3%">320</em><em style="left:100%">400 nm</em></div>';rail.insertAdjacentHTML('afterend',sp);
      if(!card.contains(rail))card.insertBefore(rail,card.firstChild);
    }
    st.appendChild(grab);st.appendChild(calls);st.appendChild(head);st.appendChild(card);
    if(d.hint)st.appendChild(this.hint=el('p','hint',d.hint));
    if(d.hero){ /* the landing: a title standing at the vanishing point, which gives way to the ordinary head on the first scroll */
      st.classList.add('has-hero');
      var vh=this.vista=el('div','vista');
      vh.innerHTML='<p class="wm">'+d.hero.wm+'</p><h1>'+d.hero.title+'</h1><p class="sub">'+d.hero.sub+'</p>';
      if(this.hint)vh.appendChild(this.hint);   /* the cue belongs with the title, not over the shelf */
      st.insertBefore(vh,this.card);
    }
    if(d.strip)card.appendChild(caps);this.strip=card.querySelector('.strip');this.dotsNm=[].slice.call(card.querySelectorAll('.strip i'));this.sec.appendChild(st);
    /* horizontal drag turns the model; vertical drag stays a page scroll */
    var px=0,py=0,on=false;
    grab.addEventListener('pointerdown',function(e){on=true;px=e.clientX;py=e.clientY;grab.setPointerCapture(e.pointerId);st.classList.add('held');me.wake();});
    grab.addEventListener('pointermove',function(e){if(!on)return;var dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;me.vy=dx*.006;me.yaw+=dx*.006;if(e.pointerType==='mouse')me.pit=Math.max(-.7,Math.min(.7,me.pit+dy*.004));me.wake();});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){grab.addEventListener(n,function(){on=false;st.classList.remove('held');});});
    this.isHeld=function(){return on;};
  };
  Film.prototype.mark=function(g,btn){
    var off=this.hlOn===g;this.hlOn=off?null:g;this.hlKeep=this.hlOn||this.hlKeep;
    [].forEach.call(this.st.querySelectorAll('.chip[aria-pressed]'),function(b){b.setAttribute('aria-pressed',String(!off&&b===btn));});this.wake();
  };
  /* fill in what each beat leaves out so that any two neighbours can be mixed number by number */
  Film.prototype.prep=function(){
    var B=this.data.beats,Z=S.skin?S.skin.ZERO:null,air=FN.AIR,gl=S.gl,last=null,i;
    if(!Z)return;
    var g0=this.data.ground;
    this.P=B.map(function(b){
      var s=b.s||{},p=Object.assign({},Z);for(var k in s)if(k!=='cam')p[k]=s[k];
      p.filmC=s.filmC?FN.col(s.filmC):null;
      var c=s.cam||[0,air,0,0,0];p.cx=0;
      return {p:p,sk:!!b.s,cam:c,g:FN.col(FN.gcol(b.ground||g0)),hs:b.s?0:1,hy:b.s?.55:air};
    });
    /* Once the reader is inside the skin, a molecule beat no longer flies the camera back up into the
       air and down again. The reader keeps their place and their layer: the molecule is the thing that
       moves, drawn out of the tissue towards them, and put back when the next beat asks for the skin. */
    var sk=null;
    this.P.forEach(function(e){
      if(e.sk){sk=e;return;}
      if(!sk)return;
      e.pull=1;e.cam=sk.cam;e.p=Object.assign({},sk.p);e.hy=sk.cam[1];
    });
    for(i=0;i<B.length;i++){B[i]._h=B[i].h||last;if(B[i].h)last=B[i].h;}
    for(i=B.length-1;i>=0;i--){if(!B[i]._h)B[i]._h=B[i].nh||last||'';else last=B[i]._h;}
    this.links=[];this.built='';
  };
  Film.prototype.link=function(k){
    var gl=S.gl,key=gl.w+'x'+gl.h;if(this.built!==key){this.links=[];this.shapes={};this.built=key;}
    if(this.links[k])return this.links[k];
    var me=this,B=this.data.beats;function sh(i){var h=B[i]._h;return me.shapes[h]||(me.shapes[h]=FN.shape(gl,h,{tilt:gl.portrait?(me.data.tilt||0):0}));}
    return this.links[k]=new FN.Link(sh(k),sh(Math.min(k+1,B.length-1)));
  };
  Film.prototype.measure=function(){
    var r=this.sec.getBoundingClientRect();this.top=r.top+scrollY;this.len=Math.max(1,r.height-innerHeight);
    /* captions differ in length: the card is as tall as the longest and clipped down to the current one, so nothing is laid out while scrolling */
    var cs=this.caps;if(this.capW!==this.card.offsetWidth||this.fontsIn!==FN.fontsIn){this.capW=this.card.offsetWidth;this.fontsIn=FN.fontsIn;this.hs=cs.map(function(c){return c.offsetHeight;});this.H=Math.max.apply(0,this.hs);
      this.pinSets.forEach(function(l){l.forEach(function(o){o.w=o.e.offsetWidth;o.h=o.e.offsetHeight;});});this.dy=this.H-this.hs[Math.max(0,this.k)];this.lift();this.st.style.setProperty('--hint',(this.card.offsetHeight-this.H+this.hs[0])+'px');}
    var c=this.card;this.box=[c.offsetLeft,c.offsetTop,c.offsetWidth,c.offsetHeight];
    if(S.canvas&&S.canvas.parentNode===this.st){var g=S.gl,w=S.canvas.clientWidth,h=S.canvas.clientHeight;
      if(w&&h&&(w!==g.w||this.fitted!==w||Math.abs(h-g.h)>(g.touch?h*.2:0))){ /* the picture lives between the title and the card */
        var a=this.head.offsetTop+this.head.offsetHeight,b=this.card.offsetTop;this.headH=g.portrait||w<900?a:0;g.cy=Math.max(.3,Math.min(.6,(a+b)/2/h));g.fk=Math.max(.26,Math.min(.56,(b-a)/h));this.fitted=w;this.built='';g.resize(w,h);
        this.st.style.setProperty('--cy',(g.portrait?g.cy:.5).toFixed(3));}}
  };
  /* the card is as tall as its caption: the glass grows and shrinks, and only the bar on top moves with it */
  Film.prototype.lift=function(){
    var y=Math.round(this.dy*10)/10;if(y===this.dyWas)return;this.dyWas=y;var s='translate3d(0,'+y+'px,0)';
    this.rail.style.transform=s;if(this.strip)this.strip.style.transform=s;if(!S.gl||S.lost)this.card.style.clipPath='inset('+y+'px 0 0 0 round 24px)';
  };
  Film.prototype.target=function(){return Math.max(0,Math.min(1,(scrollY-this.top)/this.len))*(this.N-1);};
  Film.prototype.go=function(i){this.measure();scrollTo({top:this.top+this.len*i/(this.N-1),behavior:calm.matches?'auto':'smooth'});};
  Film.prototype.mount=function(){
    if(active&&active!==this)active.unmount();
    if(boot()&&!this.P)this.prep();
    active=this;if(S.canvas){this.st.insertBefore(S.canvas,this.st.firstChild);}
    this.measure();this.cur=this.target();this.caption(true);this.text(this.cur);this.awake=performance.now();loop();
    if(this.vista){var vh=this.vista;this.t0v=performance.now();
      if(FN.textIn)FN.textIn(vh.querySelector('h1'),{by:'word',duration:.34});
      requestAnimationFrame(function(){requestAnimationFrame(function(){vh.classList.add('in');});});}
    if(!this.scene&&S.gl)this.ahead(0);
  };
  /* put the coming morphs together in idle moments, one at a time, so that none is assembled during a scroll */
  Film.prototype.ahead=function(k){
    var me=this;if(k>=this.N)return;
    var idle=window.requestIdleCallback?function(f){requestIdleCallback(f,{timeout:400});}:function(f){setTimeout(f,40);};
    idle(function(){if(active!==me||!S.gl.w)return;var a=me.data.beats[k];if(a._h&&(!me.links[k]||me.built!==S.gl.w+'x'+S.gl.h))me.link(k);me.ahead(k+1);});
  };
  Film.prototype.unmount=function(){if(active===this)active=null;};
  Film.prototype.wake=function(){this.awake=performance.now();loop();};
  Film.prototype.caption=function(force){
    var k=Math.round(this.cur);if(k===this.k&&!force)return;this.k=k;
    this.caps.forEach(function(c,i){c.classList.toggle('on',i===k);c.inert=i!==k;});
    this.dots.forEach(function(d,i){d.classList.toggle('on',i<=k);if(i===k)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
    if(this.hint)this.hint.classList.toggle('off',k>0);
    var bk=this.data.beats[k];this.hlOn=bk.mark||null;if(this.hlOn)this.hlKeep=this.hlOn;
    [].forEach.call(this.st.querySelectorAll('.chip[aria-pressed]'),function(b){b.setAttribute('aria-pressed','false');});
    if(this.dotsNm)this.dotsNm.forEach(function(e){var n=+e.dataset.n,nm=bk.nm||[];e.className=nm.indexOf(n)>=0?'now':+e.dataset.i<=k?'past':'';});
    if(this.marks)this.marks.forEach(function(e){e.className=+e.dataset.y===bk.y?'now':+e.dataset.y<(bk.y||0)?'past':'';});
    /* callouts for this beat */
    if(this.pinSets){if(this.pins)this.pins.forEach(function(o){o.e.style.opacity=0;});this.pins=this.pinSets[k];}
  };
  Film.prototype.text=function(P,settled){
    var B=this.data.beats,k=Math.min(Math.floor(P),this.N-1),j=Math.min(k+1,this.N-1),f=P-k,t=(f-.28)/.44;t=t<0?0:t>1?1:t;if(calm.matches)t=t<.5?0:1;
    /* letters come apart on the way between two beats, and that is a step, never a resting state:
       once the scroll stops they finish assembling on the beat whose card is showing. */
    if(this.tx===undefined)this.tx=t;
    if(settled){var wt=f>=.5?1:0,td=wt-this.tx;this.tx=Math.abs(td)<.02?wt:this.tx+td*.42;}
    else this.tx=t;
    t=this.tx;
    var n=FN.morphText(B[k].name||'',B[j].name||'',t),w=FN.morphWhen(B[k].when,B[j].when,t);
    if(n!==this.name){this.name=n;this.eName.textContent=n;}
    if(this.tape){var tt=t*t*(3-2*t),yv=FN.mix(this.Y[k],this.Y[j],tt);this.tape.style.transform='translate3d('+(-(yv-this.y0)*this.PX).toFixed(1)+'px,0,0)';this.tape.style.opacity=FN.mix(this.YO[k],this.YO[j],t).toFixed(2);}
    if(this.eSt){var s1=FN.morphText(B[k].st||'',B[j].st||'',t).replace('\u00a0',''),s2=FN.morphText(B[k].fn||'',B[j].fn||'',t).replace('\u00a0','');
      if(s1!==this.sfT[0]){this.sfT[0]=s1;this.eSt.textContent=s1;}if(s2!==this.sfT[1]){this.sfT[1]=s2;this.eFn.textContent=s2;}
      var so=FN.mix(B[k].st?1:0,B[j].st?1:0,t).toFixed(2);if(so!==this.sfO){this.sfO=so;this.eSf.style.opacity=so;}}
    if(w!==this.when){this.when=w;this.eWhen.textContent=w;this.eWhen.style.visibility=w?'':'hidden';}
    if(this.vista){
      var o=1-sm(.02,.38,P);if(calm.matches)o=P<.2?1:0;o=Math.round(o*100)/100;
      if(o!==this.vo){this.vo=o;var v=this.vista.style;
        v.opacity=o;v.visibility=o<.01?'hidden':'';v.transform='translate3d(0,'+(-30*(1-o)).toFixed(1)+'px,0)';
        this.head.style.opacity=(calm.matches?1-o:sm(.34,.66,P)).toFixed(2);}
    }
  };
  /* the same stage without scrolling: the skin finder sets a state and the block eases into it */
  function Scene(box,ground){
    Film.call(this,box,{title:'',ground:ground,beats:[{s:{cam:FN.CAMS.ALL},name:'',head:'',body:''},{s:{cam:FN.CAMS.ALL},name:'',head:'',body:''}]});
    this.scene=true;this.t0=0;
  }
  Scene.prototype=Object.create(Film.prototype);
  Scene.prototype.dom=function(){var me=this;this.st=this.sec;this.caps=[];this.dots=[];this.isHeld=function(){return false;};this.eName={};this.eWhen={style:{}};this.calls=el('div','calls');this.sec.appendChild(this.calls);};
  /* the label at the foot of the stage is glass too; it changes size with its text */
  Scene.prototype.label=function(e){var me=this;function m(){me.tag=S.gl?[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight]:null;me.wake();}if(window.ResizeObserver)new ResizeObserver(m).observe(e);m();};
  Scene.prototype.measure=function(){var r=this.sec.getBoundingClientRect();this.top=r.top+scrollY;this.len=Math.max(1,r.height-innerHeight);if(S.canvas&&S.canvas.parentNode===this.st){var w=S.canvas.clientWidth,h=S.canvas.clientHeight;if(w&&h&&(w!==S.gl.w||h!==S.gl.h))S.gl.resize(w,h);}};
  Scene.prototype.target=function(){return Math.min(1,(performance.now()-this.t0)/1100);};
  Scene.prototype.set=function(s){var B=this.data.beats;B[0]={s:B[1].s,name:'',head:'',body:''};B[1]={s:s,name:'',head:'',body:''};this.t0=performance.now();this.cur=0;this.k=-1;if(S.skin)this.prep();this.wake();};
  FN.makeScene=function(box,ground){boot();return new Scene(box,ground);};
  var v3=window.THREE?new THREE.Vector3():null,out={},PULL=.46;
  Film.prototype.frame=function(time){
    var gl=S.gl;if(!gl||S.lost||!gl.w)return;
    var P=this.cur,k=Math.min(Math.floor(P),this.N-1),j=Math.min(k+1,this.N-1),f=P-k;
    var t=sm(.16,.84,f),tc=sm(.06,.94,f);if(calm.matches)t=tc=f<.5?0:1;
    var A=this.P[k],B=this.P[j],a=A.p,b=B.p,p=out,q;
    for(q in a)if(typeof a[q]==='number'&&typeof b[q]==='number')p[q]=mix(a[q],b[q],t);
    /* molecules swap instead of turning into averages */
    function swap(m,sh,go,ys){
      p[m]=a[m]||b[m];
      if(a[m]&&!b[m]){ys.concat([go]).forEach(function(y){if(y in a)p[y]=a[y];});}
      else if(b[m]&&!a[m]){ys.forEach(function(y){p[y]=b[y];});}
      else if(a[m]&&b[m]&&a[m]!==b[m]){var one=t<.5,c=one?a:b,w=one?1-t*2:t*2-1;p[m]=c[m];p[sh]=c[sh]*w;if(go)p[go]=c[go]*(one?1:w);ys.forEach(function(y){p[y]=c[y];});}
    }
    swap('mol','show','go',['y0','y1','tx','tw']);swap('mol2','show2','go2',['y02','y12']);swap('filt','filtS',null,[]);
    if(p.tx===undefined||(!(a.mol&&a.tx!==undefined)&&!(b.mol&&b.tx!==undefined)))p.tx=undefined;
    p.onlyA=a.only;p.onlyB=b.only;p.onlyT=t;
    var fa=a.filmC||b.filmC,fb=b.filmC||a.filmC;p.filmC=fa?[mix(fa[0],fb[0],t),mix(fa[1],fb[1],t),mix(fa[2],fb[2],t)]:[1,1,1];
    if(!a.film)p.filmH=b.filmH;if(!b.film)p.filmH=a.filmH;
    gl.ground([mix(A.g[0],B.g[0],t),mix(A.g[1],B.g[1],t),mix(A.g[2],B.g[2],t)]);
    /* camera: zoom is mixed on a log scale so close-ups do not rush */
    var ia=A.sk||A.pull,ib=B.sk||B.pull;
    var va=ia?A.cam[2]:FN.airV(gl),vb=ib?B.cam[2]:FN.airV(gl);if(!gl.portrait){if(ia)va*=.80;if(ib)vb*=.80;}else if(this.scene){va*=1.05;vb*=1.05;}
    var V=Math.exp(mix(Math.log(va),Math.log(vb),tc)),px=S.skin.PX,xa=A.cam[0]==='pore'?px:A.cam[0],xb=B.cam[0]==='pore'?px:B.cam[0];
    var skin=mix(ia?1:0,ib?1:0,tc),y=mix(ia?A.cam[1]:FN.AIR,ib?B.cam[1]:FN.AIR,tc),x=mix(xa,xb,tc);
    var yaw=mix(A.cam[3]||0,B.cam[3]||0,tc),pit=mix(A.cam[4]||0,B.cam[4]||0,tc);
    var lim=function(v,m){return m*Math.tanh(v/m);};
    gl.view(x,y,V,yaw-lim(this.yaw,.55)*skin,pit+lim(this.pit,.35)*skin,0);
    gl.begin();
    this.vistaDraw(gl,P,time);
    /* start drawing the block just before its highest part comes into view: rays reach far above the skin, chains and films a little */
    if(y-V*.62<(p.uva+p.uvb>.005?5.6:2.4))S.skin.draw(p,time);else S.skin.hide();
    var hs=mix(A.hs,B.hs,t),hy=mix(A.hy,B.hy,tc);
    /* the pull: the molecule comes up the line of sight towards the reader, and is made smaller by
       as much as that nearness enlarges it, so it ends up the size it always was on screen. The
       lens follows it out, which leaves the tissue it came from soft behind it. */
    var pu=mix(A.pull?1:0,B.pull?1:0,t),off=null,hk=1;
    if(A.pull||B.pull){
      var dd=gl.dist||V*2,oz=pu*dd*PULL,cp2=gl.cam.position,nx=(cp2.x-x)/dd,ny=(cp2.y-y)/dd,nz=cp2.z/dd;
      off=[x+nx*oz,ny*oz,nz*oz];hk=mix(1,V/FN.airV(gl)*(1-PULL),pu);hy=y; /* it grows where the reader is looking, not at the height a molecule beat would use in the air */
      gl.lensAdd-=oz*.92;gl.lensSoft*=1+pu*.55;
    }
    if(hs>.02){
      var L=this.link(k),h=null;if(this.hl>.01&&this.hlKeep){h={k:this.hl,a:idx(L.A.g,this.hlKeep),b:idx(L.B.g,this.hlKeep)};}
      var fold=A.sk!==B.sk;L.draw(gl,fold&&this.data.beats[k]._h===this.data.beats[j]._h?0:t,hy,Math.pow(hs,1.4)*hk,this.yaw+(calm.matches?0:.22*Math.sin(time*.35)),this.pit+.06,time,h,off);
      this.lastLink=L;
    }
    /* callouts */
    if(this.pins&&this.pins.length){
      var near=1-Math.min(1,Math.abs(P-this.k)/.16),w=gl.w,hh=gl.h;if(this.scene)near=1;
      for(var i=0;i<this.pins.length;i++){var pn=this.pins[i],pt=pn.g?this.groupAt(pn.g):pn.p;if(!pt){pn.e.style.opacity=0;continue;}
        v3.set(pt[0]==='pore'?px:pt[0],pt[1],pt[2]||0).project(gl.cam);var sx=(v3.x*.5+.5)*w,sy=(-v3.y*.5+.5)*hh;if(this.box&&!this.scene&&sx<this.box[0]+this.box[2]+8)sy=Math.min(sy,this.box[1]+(this.dy||0)-(pn.g?48:24)); /* labels stay clear of the card */if(this.headH)sy=Math.max(sy,this.headH+56);
        pn.e.style.transform='translate3d('+Math.round(Math.max(pn.g?70:8,Math.min(w-90,sx)))+'px,'+Math.round(sy)+'px,0)';pn.e.style.opacity=near;
        var lx=Math.round(Math.max(pn.g?70:8,Math.min(w-90,sx))),ly=Math.round(sy);if(near>.02)gl.pane(pn.g?lx-pn.w/2:lx+12,pn.g?ly+16:ly-14,pn.w,pn.h,pn.h/2,.62,near);}
    }
    if(this.box&&!this.scene)gl.pane(this.box[0],this.box[1]+this.dy,this.box[2],this.box[3]-this.dy,24,.60,1);
    if(this.tag)gl.pane(this.tag[0],this.tag[1],this.tag[2],this.tag[3],this.tag[3]/2>22?20:this.tag[3]/2,.62,1);
    gl.end(time);
  };
  /* the landing corridor: present at the first beat, rushing past the camera on the way to the second */
  Film.prototype.vistaDraw=function(gl,P,time){
    if(!this.data.hero||!FN.vista){if(gl.wallFar||gl.lensAdd){gl.wallFar=0;gl.lensAdd=0;gl.lensSoft=1;}return;}
    var u=calm.matches?(P<.5?1:0):1-sm(.05,.50,P);
    gl.wallFar=u;gl.lensAdd=u*5.2;gl.lensSoft=1+u*2.6;
    if(u<.004)return;
    var open=calm.matches?1:Math.min(1,(performance.now()-(this.t0v||0))/1500);
    FN.vista.draw(gl,{u:u,open:open,fly:sm(0,.56,P),time:calm.matches?0:time,yaw:this.yaw*.45});
  };

  /* where a lit group is on screen: its lowest atom, so the label hangs under it */
  Film.prototype.groupAt=function(name){
    var L=this.lastLink;if(!L)return null;var f=this.cur-Math.floor(this.cur),useA=this.k===Math.floor(this.cur),g=(useA?L.A:L.B).g,ix=g&&g[name];if(!ix)return null;
    var y=1e9,p=null;L.at.forEach(function(o,i){if(ix.indexOf(useA?o.ia:o.ib)<0||L.X[i*3+1]>=y)return;y=L.X[i*3+1];p=[L.X[i*3],y-.34,L.X[i*3+2]];});
    return p;
  };
  function idx(g,name){var o={};((g&&g[name])||[]).forEach(function(i){o[i]=1;});return o;}
  /* ---- loop: runs only while a film is on screen, 30 fps when nothing is being touched ---- */
  var active=null,raf=0,prev=0,shown=0;
  /* nothing is drawn under an open sheet: the sheet gets the whole frame to itself */
  FN.hold=function(on){S.hold=on;prev=0;if(!on)loop();};
  var scrolledAt=0;   /* when the page last moved under the reader's finger */
  function loop(){if(!raf&&active&&!S.hold&&!document.hidden)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;var f=active;if(!f||S.hold||document.hidden)return;
    var vis=f.scene?(f.st.getBoundingClientRect().bottom>0):scrollY<f.top+f.len+innerHeight&&scrollY+innerHeight>f.top;
    if(!vis){prev=0;return;}
    var dt=Math.min(.1,(now-(prev||now))/1000),tg=f.target(),d=tg-f.cur;
    if(f.scene){if(f.cur!==tg)f.awake=now;f.cur=tg;}else if(Math.abs(d)>.0006){f.cur+=calm.matches?d:d*(1-Math.exp(-dt*11));f.awake=now;}else f.cur=tg;
    if(!f.isHeld()&&Math.abs(f.vy)>.0004){f.yaw+=f.vy;f.vy*=.94;f.awake=now;}
    if(!f.isHeld()&&f.yaw){var k=Math.round(f.yaw/(2*PI))*2*PI;if(S.skin&&f.P&&f.P[f.k]&&f.P[f.k].sk)f.yaw+=(k-f.yaw)*Math.min(1,dt*1.2);}
    var ht=f.hlOn?1:0;if(Math.abs(ht-f.hl)>.004){f.hl+=(ht-f.hl)*Math.min(1,dt*9);f.awake=now;}else f.hl=ht;
    f.caption();f.text(f.cur,now-scrolledAt>160&&Math.abs(d)<=.02);
    if(f.H){var ty=f.H-f.hs[f.k],e=ty-f.dy;if(e){f.dy=calm.matches||Math.abs(e)<.3?ty:f.dy+e*(1-Math.exp(-dt*13));f.lift();f.awake=now;}}
    /* full speed while anything is being touched and for three seconds after; then every other frame, to spare the battery */
    var quiet=now-(f.awake||0),idle=quiet>260;
    if(!(idle&&calm.matches)&&!(quiet>3000&&now-shown<30)){
      if(S.gl&&prev&&!idle&&FN.PACE!==false)S.gl.pace(now-prev);
      f.frame(calm.matches?1.3:now/1000);shown=now;if(!S.warm)warm();
    }
    prev=now;loop();
  }
  addEventListener('scroll',function(){scrolledAt=performance.now();loop();},{passive:true});
  document.addEventListener('visibilitychange',function(){prev=0;loop();});
  var lw=innerWidth,rs=0;
  addEventListener('resize',function(){
    if(!active)return;
    if(S.gl&&S.gl.touch&&innerWidth===lw&&Math.abs(innerHeight-(S.gl.h||innerHeight))<innerHeight*.25){active.measure();return;} /* the address bar moved, nothing else */
    lw=innerWidth;clearTimeout(rs);rs=setTimeout(function(){if(active){active.measure();active.wake();}},80);
  });
  calm.addEventListener&&calm.addEventListener('change',function(){if(active)active.wake();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){FN.fontsIn=1;if(active&&!active.scene){active.measure();active.wake();}});
  var made=[];
  FN.makeFilm=function(sec,data){boot();var f=new Film(sec,data);made.push(f);return f;};
  FN.paintFilms=function(){made.forEach(function(f){if(f.sec&&f.sec.isConnected)f.paint();});};
  FN.activeFilm=function(){return active;};
})();
