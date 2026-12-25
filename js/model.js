/* model.js - the numbers behind engine.js. DATA.fam: families; every weight is commented in README and shown on the page.
   prior = share of people, among those who say a cosmetic did not suit them, in whom this family is a cause
   q     = chance that one product holding it then shows it
   mech  : A allergy (small amounts count), I irritation (amount counts), C clogging or purging, S stripping, H heaviness */
(function(root){
  'use strict';
  var FAM={
   R:{fragrance:['A',.060,.62],essoil:['A',.030,.60],menthol:['I',.030,.60],mi:['A',.025,.80],formal:['A',.012,.70],paraben:['A',.003,.45],phenoxy:['I',.008,.40],organicacid:['I',.008,.40],chlorphen:['A',.004,.50],diol:['A',.008,.45],pg:['I',.015,.45],glycol:['A',.004,.40],
      alcohol:['I',.050,.55],aha:['I',.090,.70],bha:['I',.050,.55],pha:['I',.015,.40],aza:['I',.090,.65],bpo:['I',.180,.75],sulfur:['I',.030,.50],retinoid:['I',.120,.70],laa:['I',.080,.65],vcd:['I',.008,.35],niacin:['I',.020,.45],
      harsh:['I',.070,.60],soap:['I',.060,.55],capb:['A',.012,.55],glucoside:['A',.012,.55],mildsurf:['I',.008,.35],bee:['A',.022,.65],lanolin:['A',.015,.60],snail:['A',.004,.50],uvold:['A',.030,.50],uvnew:['A',.008,.45],uvmin:['I',.001,.20],vite:['A',.006,.45],
      peptide:['A',.002,.40],growth:['A',.003,.40],spicule:['I',.250,.85],ferment:['A',.004,.40],compositae:['A',.010,.55],centella:['A',.003,.45],acrylate:['A',.003,.35],urea:['I',.030,.45]},
   B:{ester:['C',.040,.40],richoil:['C',.045,.42],lightoil:['C',.018,.35],occl:['C',.015,.32],fattyacid:['C',.025,.35],fattyalc:['C',.018,.32],silicone:['C',.015,.30],lanolin:['C',.020,.40],algae:['C',.012,.35],ferment:['C',.012,.32],
      retinoid:['C',.080,.45],aha:['C',.045,.38],bha:['C',.045,.38],bpo:['C',.030,.30],uvold:['C',.025,.38],uvnew:['C',.015,.35],niacin:['C',.010,.32],vite:['C',.008,.30],fragrance:['C',.010,.30],spicule:['C',.060,.45]},
   D:{harsh:['S',.250,.65],soap:['S',.250,.65],alcohol:['S',.120,.50],retinoid:['S',.200,.60],aha:['S',.100,.45],bha:['S',.090,.42],bpo:['S',.350,.70],clay:['S',.150,.50],aza:['S',.080,.40],laa:['S',.050,.35],mildsurf:['S',.045,.35],capb:['S',.030,.32],sulfur:['S',.150,.50],spicule:['S',.100,.45]},
   G:{richoil:['H',.260,.55],occl:['H',.260,.55],silicone:['H',.160,.42],ester:['H',.140,.40],fattyalc:['H',.140,.38],lightoil:['H',.160,.42],fattyacid:['H',.070,.35],uvold:['H',.130,.45],uvnew:['H',.080,.38],uvmin:['H',.090,.40],glycol:['H',.030,.25],acrylate:['H',.030,.25]}
  };
  var SINGLE={R:['A',.0012,.55],B:['C',.0010,.35]}; /* any other ingredient on its own */
  var RINSE={'클렌저':1,'클렌징오일·밤':1,'클렌징워터':.6,'마스크':.4};
  /* reaction time against mechanism: how much more or less likely than average that timing is */
  var TIME={now:{A:.55,I:1.35,C:.35,S:1.2,H:1.2},days:{A:1.5,I:.95,C:.8,S:1,H:1},weeks:{A:1.05,I:.7,C:1.4,S:.9,H:.9}};
  var DATA=null,cache={};
  function clamp(x,a,b){return x<a?a:x>b?b:x;}
  /* how much of ingredient number r there can be: first places hold percents, past the 1% line only traces */
  function dose(r,n,line){var l=line>0?line:Math.max(5,n*.45);return r<3?1:r<l?.85-.35*(r-3)/Math.max(1,l-3):.42-.12*Math.min(1,(r-l)/15);}
  function units(p,c){
    var key=p.key!=null?p.key+c:null;if(key&&cache[key])return cache[key];
    var U={},n=p.l.length,rin=RINSE[p.c]||0,F=FAM[c],S=SINGLE[c];
    p.l.forEach(function(i,r){
      var g=DATA.ing[i],fs=g.f||[],d=dose(r,n,p.line),hit=false;
      fs.forEach(function(f){var w=F[f];if(!w)return;hit=true;
        var q=w[2]*(w[0]==='A'?.86+.14*d:w[0]==='I'||w[0]==='S'?(g.pot||1)*(.35+.65*d):.35+.65*d);
        if(rin)q*=w[0]==='S'||(w[0]==='I'&&/harsh|soap|mildsurf/.test(f))?1:1-(w[0]==='A'?.45:w[0]==='I'?.45:.65)*rin;
        if(!U[f]||U[f][1]<q)U[f]=[f,q,w[0]];});
      /* the ingredient by itself: someone can be fine with every other perfume and still react to linalool */
      if(S&&!g.safe){var q=S[2]*(S[0]==='A'?.86+.14*d:.35+.65*d);if(rin)q*=1-(S[0]==='A'?.45:.65)*rin;U['#'+i]=['#'+i,q,S[0]];}
    });
    var o=Object.keys(U).map(function(k){return U[k];});if(key)cache[key]=o;return o;
  }
  var cfg={
    units:units,
    dep:{R:['b'],B:['a','o'],D:['b','o'],G:['o']},
    pz:function(z){var a=cfg.ask,b=a.b==null?.42:a.b,o=a.o==null?.45:a.o,k=a.a==null?.35:a.a;return(z.b?b*(z.b===2?.18:.82):1-b)*(z.o?o:1-o)*(z.a?k*(z.a===2?.15:.85):1-k);},
    prior:function(u,c,z){
      var p;if(u.charAt(0)==='#'){p=SINGLE[c][1]*(DATA.ing[+u.slice(1)].w||1);}else p=FAM[c][u][1];
      var m=u.charAt(0)==='#'?SINGLE[c][0]:FAM[c][u][0];
      var k=m==='I'?(z.b?1.55:.60):m==='S'?(z.b?1.4:.65)*(z.o?.8:1.15):m==='H'?(z.o?1.35:.7):m==='C'?(z.a?1.7:.55)*(z.o?1.1:.92):z.b?1.12:.92;
      return clamp(p*k,1e-5,.6);
    },
    q:function(u,c,z,h){
      var q=u[1],m=u[2],t=h.t&&TIME[h.t];if(m==='I')q*=z.b?1.12:.85;if(m==='C')q*=z.a?1.15:.75;if(m==='H')q*=z.o?1.15:.85;if(m==='S')q*=z.b?1.1:.85;
      if(t&&h.out&&h.out[c])q*=t[m];return clamp(q,0,.95);
    },
    leak:function(c,z,h){
      var l=c==='R'?[.05,.14,.60][z.b]:c==='B'?[.06,.18,.60][z.a]:c==='D'?[.06,.15,.35][z.b]*(z.o?.8:1.1):(z.o?.17:.06);
      if(h.mix)l=1-(1-l)*(1-.22);if(h.again)l*=.45;return l;
    },
    ask:{}
  };
  root.FNMODEL={cfg:cfg,FAM:FAM,SINGLE:SINGLE,dose:dose,load:function(d){DATA=d;cache={};},data:function(){return DATA;}};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.FNMODEL;
})(typeof window!=='undefined'?window:globalThis);
