(function(){'use strict';
  /* A page opens with its title alone, large, in the middle of the first screen.
     A little scrolling shrinks the title back to its normal size and the blocks under it come in one after another.
     The header keeps the extra height in normal layout, so nothing but the title itself is ever transformed. */
  var FN=window.FN=window.FN||{};
  var box=null,head=null,ttl=null,kids=[],S=1,p=-1,job=0,cue=null,wrap=null;
  function calm(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function off(){
    if(job)cancelAnimationFrame(job);job=0;
    removeEventListener('scroll',ask);removeEventListener('resize',redo);
    if(box)box.classList.remove('lede','lede-on');
    if(head)head.classList.remove('lede-head');
    if(ttl){ttl.style.transform='';ttl.style.willChange='';}
    kids.forEach(function(k){k.classList.remove('rv');k.style.removeProperty('--i');});
    if(cue&&cue.parentNode)cue.parentNode.removeChild(cue);
    if(wrap&&wrap.parentNode&&ttl){wrap.parentNode.insertBefore(ttl,wrap);wrap.parentNode.removeChild(wrap);}
    box=head=ttl=cue=wrap=null;kids=[];p=-1;
  }
  FN.leave=off;
  function put(v){
    if(v===p||!box)return;p=v;
    if(ttl){
      ttl.style.transform=v>=1?'':'scale('+(1+(S-1)*(1-v)).toFixed(4)+')';
      ttl.style.willChange=v>=1?'':'transform';
    }
    box.classList.toggle('lede-on',v>.05);
    if(cue)cue.style.opacity=v>.04?'0':'1';
  }
  function now(){job=0;if(box)put(Math.max(0,Math.min(1,scrollY/Math.max(90,innerHeight*.22))));}
  function ask(){if(!job)job=requestAnimationFrame(now);}
  function redo(){if(!box)return;p=-1;measure();ask();}
  function measure(){
    if(!ttl){S=1;return;}
    var t=ttl.style.transform;ttl.style.transform='';
    var r=ttl.getBoundingClientRect();
    var room=innerWidth-r.left-16;
    S=Math.min(1.34,Math.max(1,room/Math.max(120,r.width)));
    ttl.style.transform=t;
  }
  /* root: the block that comes in. lede: open with the title alone. */
  FN.enter=function(root,lede){
    off();
    if(!root)return;
    head=root.querySelector(':scope>.ph');
    ttl=head?head.querySelector('h1'):root.querySelector(':scope>h1');
    var first=head||ttl;
    kids=[];
    var n=first?first.nextElementSibling:root.firstElementChild;
    while(n){if(n.nodeType===1)kids.push(n);n=n.nextElementSibling;}
    if(!kids.length&&!ttl){off();return;}
    box=root;
    kids.forEach(function(k,i){k.style.setProperty('--i',Math.min(i,7));k.classList.add('rv');});
    box.classList.add('lede');
    if(!lede||calm()||!ttl){S=1;p=1;requestAnimationFrame(function(){if(box)box.classList.add('lede-on');});return;}
    if(head)head.classList.add('lede-head');
    else{wrap=document.createElement('div');wrap.className='lede-head';ttl.parentNode.insertBefore(wrap,ttl);wrap.appendChild(ttl);}
    measure();
    if(!cue){cue=document.createElement('div');cue.className='lede-cue';cue.setAttribute('aria-hidden','true');cue.appendChild(document.createElement('i'));(head||wrap).appendChild(cue);}
    put(0);
    if(FN.textIn)FN.textIn(ttl,{by:'word',duration:.3});
    addEventListener('scroll',ask,{passive:true});addEventListener('resize',redo,{passive:true});
    ask();
  };
})();
