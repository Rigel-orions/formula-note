/* engine.js - what a handful of products says about a skin.

   One model, three layers, counted exactly (no training, no sampling, same answers -> same result):
     1. skin traits Z   barrier sturdy / weak / raw right now, oily or not, breakouts rare / prone / active right now. 18 combinations.
     2. suspects S      a person fails to get on with few things, so every explanation is a set of 0-3 suspects.
                        A suspect is a family (fragrance, acids, retinoids ...) or one single ingredient.
     3. reports         each product used, each kind of reaction (channel) seen or not seen.
   P(reaction of product j in channel c | S, Z) = 1 - (1 - leak(c,Z,j)) * PROD over s in S that j contains of (1 - q(s,j,c,Z))
   leak is everything that is not an ingredient: weather, hormones, another product started the same week, a sore barrier.
   P(Z, S | reports) follows by Bayes. Traits and suspects are weighed together, so "everything stings" ends up as a weak
   barrier rather than ten guilty ingredients, and "only the perfumed ones" ends up as fragrance. */
(function(root){
  'use strict';
  var CH=['R','B','D','G']; /* R sting, redness, itch / B breakout / D tight, dry / G greasy, heavy */

  function channel(H,cfg,c,z){
    var n=H.length,at={},U=[],Q=[],i,j,k,leak=[],w=[],bad=[];
    H.forEach(function(h,j){
      leak[j]=Math.log(1-cfg.leak(c,z,h));w[j]=h.w[c];bad[j]=!!h.out[c];
      if(w[j]>0)cfg.units(h.p,c).forEach(function(u){var q=cfg.q(u,c,z,h);if(!(q>0))return;if(at[u[0]]==null){at[u[0]]=U.length;U.push(u[0]);Q.push(new Float64Array(n));}Q[at[u[0]]][j]+=Math.log(1-Math.min(q,.97));});
    });
    function ll(a,b,d){var s=0,x;for(var j=0;j<n;j++){if(!w[j])continue;x=leak[j]+(a?a[j]:0)+(b?b[j]:0)+(d?d[j]:0);s+=w[j]*(bad[j]?Math.log(Math.max(1e-7,1-Math.exp(x))):x);}return s;}
    var C=[];U.forEach(function(u,i){for(j=0;j<n;j++)if(bad[j]&&w[j]&&Q[i][j]<0){C.push(i);return;}});
    var base=ll(),one=[],pr=[];C.forEach(function(i,a){var p=cfg.prior(U[i],c,z);pr[a]=Math.log(p/(1-p));one[a]=pr[a]+ll(Q[i])-base;});
    var ord=C.map(function(_,a){return a;}).sort(function(a,b){return one[b]-one[a];}),P2=ord.slice(0,90),P3=ord.slice(0,26),post=new Float64Array(C.length),tot=1,S=[[1,[]]],v,a,b,d;
    for(a=0;a<C.length;a++){v=Math.exp(one[a]);tot+=v;post[a]+=v;S.push([v,[a]]);}
    for(i=0;i<P2.length;i++)for(j=i+1;j<P2.length;j++){a=P2[i];b=P2[j];v=Math.exp(pr[a]+pr[b]+ll(Q[C[a]],Q[C[b]])-base);tot+=v;post[a]+=v;post[b]+=v;S.push([v,[a,b]]);}
    for(i=0;i<P3.length;i++)for(j=i+1;j<P3.length;j++)for(k=j+1;k<P3.length;k++){a=P3[i];b=P3[j];d=P3[k];v=Math.exp(pr[a]+pr[b]+pr[d]+ll(Q[C[a]],Q[C[b]],Q[C[d]])-base);tot+=v;post[a]+=v;post[b]+=v;post[d]+=v;S.push([v,[a,b,d]]);}
    /* what products that went well say about everything else: its prior shrinks by the chance of having stayed quiet */
    var calm={};U.forEach(function(u,i){if(C.indexOf(i)>=0)return;var p=cfg.prior(u,c,z),s=0;for(j=0;j<n;j++)if(!bad[j])s+=w[j]*Q[i][j];var e=p*Math.exp(s);calm[u]=e/(e+1-p);});
    S.sort(function(x,y){return y[0]-x[0];});
    var p={};C.forEach(function(i,a){p[U[i]]=post[a]/tot;});for(k in calm)p[k]=calm[k];
    return{logZ:base+Math.log(tot),p:p,none:1/tot,sets:S.slice(0,140).map(function(s){return[s[0]/tot,s[1].map(function(a){return U[C[a]];})];}),sus:C.map(function(i){return U[i];})};
  }

  function run(H,cfg){
    var Z=[],memo={},out={z:[],ch:{},traits:{}},m=-Infinity;
    /* a channel only depends on some traits, so each distinct case is worked out once */
    function ch(c,z){var k=c+cfg.dep[c].map(function(t){return z[t];}).join('');return memo[k]||(memo[k]=channel(H,cfg,c,z));}
    [0,1,2].forEach(function(b){[0,1].forEach(function(o){[0,1,2].forEach(function(a){var z={b:b,o:o,a:a},r={z:z,ch:{},l:Math.log(cfg.pz(z))};CH.forEach(function(c){r.ch[c]=ch(c,z);r.l+=r.ch[c].logZ;});Z.push(r);m=Math.max(m,r.l);});});});
    var t=0;Z.forEach(function(r){r.w=Math.exp(r.l-m);t+=r.w;});Z.forEach(function(r){r.w/=t;});out.z=Z;
    ['b','o','a'].forEach(function(k){out.traits[k]=Z.reduce(function(s,r){return s+(r.z[k]?r.w:0);},0);});
    out.traits.raw=Z.reduce(function(s,r){return s+(r.z.b===2?r.w:0);},0);out.traits.act=Z.reduce(function(s,r){return s+(r.z.a===2?r.w:0);},0);
    CH.forEach(function(c){
      var p={},none=0,sus={};Z.forEach(function(r){var x=r.ch[c];none+=r.w*x.none;x.sus.forEach(function(u){sus[u]=1;});for(var u in x.p)p[u]=(p[u]||0)+r.w*x.p[u];});
      out.ch[c]={p:p,none:none,any:H.some(function(h){return h.out[c]&&h.w[c]>0;}),list:Object.keys(sus).map(function(u){var pr=0;Z.forEach(function(r){pr+=r.w*cfg.prior(u,c,r.z);});return{u:u,p:p[u],prior:pr};}).sort(function(a,b){return b.p-a.p;})};
    });
    return out;
  }

  /* chance that product p gives reaction c, averaged over everything still possible */
  function risk(res,cfg,p,c,particles){
    var h={p:p,out:{},w:{},leak0:1},un=cfg.units(p,c),s=0,out=particles?[]:null;
    res.z.forEach(function(r){if(r.w<.004)return;
      var lk=Math.log(1-cfg.leak(c,r.z,h)),x=r.ch[c],bg=lk,q={};
      un.forEach(function(u){var l=Math.log(1-Math.min(cfg.q(u,c,r.z,h),.97)),inS=x.sus.indexOf(u[0])>=0;if(inS)q[u[0]]=(q[u[0]]||0)+l;else{var pr=x.p[u[0]];if(pr==null)pr=cfg.prior(u[0],c,r.z);bg+=Math.log(1-pr*(1-Math.exp(l)));}});
      var cov=0;x.sets.forEach(function(t){cov+=t[0];});
      x.sets.forEach(function(t){var l=bg;for(var i=0;i<t[1].length;i++)l+=q[t[1][i]]||0;var pb=1-Math.exp(l),w=r.w*t[0]/cov;s+=w*pb;if(out)out.push([w,pb]);});
    });
    return out?{p:s,s:out}:s;
  }
  function Hb(p){return p<=0||p>=1?0:-(p*Math.log(p)+(1-p)*Math.log(1-p))/Math.LN2;}
  /* which product would tell us most: mutual information between "how did it go" and what is still possible */
  function gain(res,cfg,p,chs){var g=0;chs.forEach(function(c){var r=risk(res,cfg,p,c,true),e=0;r.s.forEach(function(x){e+=x[0]*Hb(x[1]);});g+=Hb(r.p)-e;});return g;}
  root.FNDX={run:run,risk:risk,gain:gain,CH:CH};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.FNDX;
})(typeof window!=='undefined'?window:globalThis);
