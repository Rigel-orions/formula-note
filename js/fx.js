(function(){'use strict';
  /* Four effects, written in plain JS and CSS after the Magic UI components the brief points at.
     Numbers are theirs: text animate 0.3s with the stagger split over the words, blur 10px, y 20px;
     morphing text 1.5s with the 8/f-8 blur and the alpha threshold filter;
     highlighter 600ms, two passes, 1.5 stroke, 2px padding, drawn when it comes into view;
     theme toggler 400ms ease-in-out on a circle clip-path through a view transition. */
  var FN=window.FN=window.FN||{};
  function calm(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}

  /* ---- text animate: a line arrives word by word ---- */
  FN.textIn=function(el,o){
    if(!el||el.dataset.fxIn)return;o=o||{};
    if(!el.textContent.trim())return;
    var by=o.by||'word',dur=o.duration||.3,delay=o.delay||0;
    el.dataset.fxIn='1';
    if(calm())return;
    /* keep the line breaks the copy asks for, and the spaces between words */
    var parts=[];
    Array.prototype.forEach.call(el.childNodes,function(n){
      if(n.nodeType===3){
        var t=n.nodeValue;if(!t)return;
        (by==='char'?Array.prototype.slice.call(t):t.split(/(\s+)/)).forEach(function(s){if(s.length)parts.push(s);});
      }else if(n.nodeName==='BR')parts.push('\n');
      else if(n.nodeType===1)parts.push(n.textContent);
    });
    var n=parts.filter(function(s){return s!=='\n'&&!/^\s+$/.test(s);}).length;
    var step=dur/Math.max(1,n),i=0;
    el.textContent='';
    parts.forEach(function(s){
      if(s==='\n'){el.appendChild(document.createElement('br'));return;}
      if(/^\s+$/.test(s)){el.appendChild(document.createTextNode(s));return;}
      var w=document.createElement('span');w.className='fx-w';w.textContent=s;
      w.style.setProperty('--d',(delay+i*step).toFixed(3)+'s');i++;el.appendChild(w);
    });
    requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('fx-on');});});
  };

  /* ---- morphing text: one sentence blurs into the next ---- */
  var MORPH=1.5,FILTER=0;
  function filterOnce(){
    if(FILTER)return;FILTER=1;
    var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('class','fx-filters');s.setAttribute('aria-hidden','true');
    var NS='http://www.w3.org/2000/svg',defs=document.createElementNS(NS,'defs'),f=document.createElementNS(NS,'filter'),m=document.createElementNS(NS,'feColorMatrix');
    f.setAttribute('id','fx-threshold');m.setAttribute('in','SourceGraphic');m.setAttribute('type','matrix');
    m.setAttribute('values','1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140');
    f.appendChild(m);defs.appendChild(f);s.appendChild(defs);
    document.body.appendChild(s);
  }
  FN.morph=function(el,to){
    if(!el)return;
    var from=(el.dataset.fxText||el.textContent||'').trim();
    el.dataset.fxText=to;
    if(from===to)return;
    if(calm()||!from){el.textContent=to;return;}
    filterOnce();
    el.classList.add('fx-morph');
    var a=document.createElement('span'),b=document.createElement('span'),sr=document.createElement('span'),t0=0,job=0;
    a.className='fx-m1';b.className='fx-m2';sr.className='vh';
    a.setAttribute('aria-hidden','true');b.setAttribute('aria-hidden','true');
    a.textContent=from;b.textContent=to;sr.textContent=to;
    el.textContent='';el.appendChild(a);el.appendChild(b);el.appendChild(sr);
    function set(f){
      b.style.filter='blur('+Math.min(8/f-8,100).toFixed(2)+'px)';b.style.opacity=(Math.pow(f,.4)*100).toFixed(1)+'%';
      var inv=1-f;
      a.style.filter='blur('+Math.min(8/inv-8,100).toFixed(2)+'px)';a.style.opacity=(Math.pow(inv,.4)*100).toFixed(1)+'%';
    }
    set(0.001);
    function step(t){
      if(!t0)t0=t;
      var f=Math.min(1,(t-t0)/1000/MORPH);
      set(Math.max(.001,f));
      if(f<1)job=requestAnimationFrame(step);
      else{el.classList.remove('fx-morph');el.textContent=to;el.dataset.fxText=to;}
    }
    job=requestAnimationFrame(step);
  };

  /* ---- highlighter: a marker drawn over the words when they come into view ---- */
  var seen=null;
  function rnd(s){return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;};}
  function draw(el){
    if(el.dataset.fxHl)return;el.dataset.fxHl='1';
    var pad=2,rects=el.getClientRects(),box=el.offsetParent||document.body;
    if(!rects.length)return;
    var host=document.createElement('span');host.className='fx-hl-ink';host.setAttribute('aria-hidden','true');
    var er=el.getBoundingClientRect();
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    var W=er.width+pad*4,H=er.height+pad*4;
    svg.setAttribute('viewBox','0 0 '+W.toFixed(1)+' '+H.toFixed(1));svg.setAttribute('preserveAspectRatio','none');
    var R=rnd(Math.round(er.width*7+er.height*13)+el.textContent.length),len=0,paths=[];
    for(var i=0;i<rects.length;i++){
      var r=rects[i],y=r.top-er.top+pad*2+r.height/2,x0=r.left-er.left+pad,x1=x0+r.width+pad*2,w=x1-x0;
      for(var k=0;k<2;k++){ /* two passes, the way rough-notation sketches twice */
        var o=(R()-.5)*r.height*.12,o2=(R()-.5)*r.height*.12;
        var d='M'+x0.toFixed(1)+' '+(y+o).toFixed(1)+' Q'+(x0+w*.5).toFixed(1)+' '+(y+o2-r.height*.06).toFixed(1)+' '+x1.toFixed(1)+' '+(y+o2).toFixed(1);
        var p=document.createElementNS('http://www.w3.org/2000/svg','path');
        p.setAttribute('d',d);p.setAttribute('stroke-width',(r.height*(k?.78:.92)).toFixed(1));
        p.setAttribute('class','fx-hl-p');p.style.setProperty('--n',(w*1.06).toFixed(0));p.style.setProperty('--k',k);
        paths.push(p);len+=w;
      }
    }
    paths.forEach(function(p){svg.appendChild(p);});
    host.appendChild(svg);el.insertBefore(host,el.firstChild);
    requestAnimationFrame(function(){el.classList.add('fx-hl-on');});
  }
  FN.markAll=function(root){
    var l=(root||document).querySelectorAll('.hl:not([data-fx-hl])');
    if(!l.length)return;
    if(calm()){Array.prototype.forEach.call(l,function(e){e.dataset.fxHl='1';e.classList.add('fx-hl-flat');});return;}
    if(!seen)seen=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){seen.unobserve(e.target);draw(e.target);}});},{rootMargin:'-10% 0px'});
    Array.prototype.forEach.call(l,function(e){seen.observe(e);});
  };

  /* a ground colour for the 3D, dimmed for the dark screen */
  FN.gcol=function(c){
    if(!c)return c;
    if(FN.theme.now()!=='dark')return c;
    var m=/^#([0-9a-f]{6})$/i.exec(c.trim());if(!m)return c;
    var n=parseInt(m[1],16),r=n>>16&255,g=n>>8&255,b=n&255,y=(r*.3+g*.6+b*.1);
    function f(v){return Math.round(Math.max(0,Math.min(255,(v*.36+y*.06)*.72)));}
    return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1);
  };

  /* ---- theme: light or dark, revealed through a circle ---- */
  var KEY='formulanote_theme';
  function want(){try{var v=localStorage.getItem(KEY);if(v==='dark'||v==='light')return v;}catch(e){}
    return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
  function put(v){
    document.documentElement.dataset.theme=v;
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',v==='dark'?'#17161a':'#f3f1ee');
    document.querySelectorAll('[data-theme-btn]').forEach(function(b){
      b.setAttribute('aria-pressed',v==='dark');b.setAttribute('aria-label',v==='dark'?'밝은 화면으로':'어두운 화면으로');
      var t=b.querySelector('[data-theme-t]'),d=b.querySelector('[data-theme-d]');
      if(t)t.textContent=v==='dark'?'밝은 화면':'어두운 화면';
      if(d)d.textContent=v==='dark'?'낮에 보기 좋은 밝은 화면으로 돌아갑니다':'눈이 편한 밤 모드로 바꿉니다';
    });
    if(FN.onTheme)FN.onTheme(v);
  }
  FN.theme={
    now:function(){return document.documentElement.dataset.theme||'light';},
    start:function(){put(want());
      var q=matchMedia('(prefers-color-scheme: dark)'),h=function(){
        try{if(localStorage.getItem(KEY))return;}catch(e){}
        put(q.matches?'dark':'light');};
      if(q.addEventListener)q.addEventListener('change',h);else if(q.addListener)q.addListener(h);},
    set:function(v,btn){
      try{localStorage.setItem(KEY,v);}catch(e){}
      var w=innerWidth,h=innerHeight;
      if(calm()||!document.startViewTransition||!w||!h){put(v);return;}
      var x=w/2,y=40;
      if(btn){var r=btn.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2;}
      var far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)),ref=Math.hypot(w,h)/Math.SQRT2;
      var at=(x/w*100).toFixed(2)+'% '+(y/h*100).toFixed(2)+'%';
      var from='circle(0% at '+at+')',to='circle('+(far/ref*100).toFixed(2)+'% at '+at+')';
      var t=document.startViewTransition(function(){put(v);});
      document.documentElement.dataset.vt='on';
      t.finished.finally(function(){delete document.documentElement.dataset.vt;});
      t.ready.then(function(){
        document.documentElement.animate({clipPath:[from,to]},{duration:400,easing:'ease-in-out',fill:'forwards',pseudoElement:'::view-transition-new(root)'});
      }).catch(function(){});
    },
    flip:function(btn){FN.theme.set(FN.theme.now()==='dark'?'light':'dark',btn);}
  };
  FN.theme.start();
})();
