/* vista.js - the landing: a shelf of cosmetics and the molecules inside them, opening out toward a vanishing point.
   Each piece is placed in screen terms first (an angle, and a radius in half-screen heights) and then pushed out to its
   depth, so one set of numbers frames a phone, a folded screen and a desktop alike. The slow drift is what gives the
   corridor its depth; it stops where the reader has asked for less motion, because the film then holds the clock still. */
(function(){
  'use strict';
  var FN=window.FN,C=FN.col,PI=Math.PI,sin=Math.sin,cos=Math.cos,pow=Math.pow;
  var TAN=Math.tan(14*PI/180);                       /* half of the 28° field the camera sees */
  var DMIN=8.5,DMAX=52,SPAN=DMAX-DMIN,DREF=24,SPD=.034,FLY=34;

  /* ---- what each container is made of: local units, y up, about 1.2 tall. 0 is the body colour, 1 the cap ---- */
  var KIND={
    bot:[['r',0,-.22,0,0,.26,0,.26,0,.80],['r',0,.48,0,0,.54,0,.09,1,.70],['r',0,.54,0,0,.63,0,.15,1,.62]],
    jar:[['r',0,-.09,0,0,.01,0,.34,0,.76],['r',0,.05,0,0,.12,0,.345,1,.66]],
    tube:[['r',0,-.42,0,0,.34,0,.17,0,.74],['r',0,.50,0,0,.60,0,.11,1,.62]],
    pump:[['r',0,-.26,0,0,.22,0,.25,0,.80],['r',0,.44,0,0,.50,0,.10,1,.66],['r',0,.50,0,0,.70,0,.045,1,.70],['r',0,.70,0,.17,.70,0,.055,1,.70]],
    drp:[['r',0,-.20,0,0,.14,0,.20,0,.86],['r',0,.32,0,0,.40,0,.11,1,.60],['b',0,.53,0,.12,1,.58]],
    cmp:[['r',0,-.04,0,0,.00,0,.38,0,.74],['r',0,.05,0,0,.08,0,.36,1,.70]]
  },KEYS=['bot','jar','tube','pump','drp','cmp','bot','tube','jar','pump'];
  var BODY=['#efe6da','#e3d7c7','#d8c7b4','#cfc7ba','#c9a08a','#9b8e7e','#e8ddd0','#b8a692','#aab0ae','#d5c0ae',
            '#7d736a','#b3604e','#f2ece2','#c6b8a4','#a98e78','#8d8b84'],
      CAPS=['#4a4c50','#6b6258','#b3604e','#3f4347','#8a7f72','#cdae62','#5a5f63','#a3442b','#ece5d9'];
  /* which molecules ride along. Hydrogen is left out: at this size it only softens the shape */
  var MOLS=['glycerin','niacinamide','salicylic','panthenol','urea','ascorbic','adenosine','allantoin',
            'ha_unit','retinol','azelaic','lactic','arbutin','bisabolol','ectoin','kojic','betaine','bakuchiol'];

  var items=null,mol={};
  function rnd(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
  function sm(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}

  /* one molecule, centred and scaled so that it is about one world unit across */
  function prep(key){
    if(mol[key]!==undefined)return mol[key];
    var m=FN.MOL&&FN.MOL[key];if(!m)return mol[key]=null;
    var el=m.el.split(' '),n=el.length,i,keep=[],ix=new Int16Array(n),P=[];
    for(i=0;i<n;i++){ix[i]=-1;if(el[i]==='H')continue;ix[i]=keep.length;keep.push(i);
      P.push([(m.p[i*3]-m.c[0])/100,(m.p[i*3+1]-m.c[1])/100,(m.p[i*3+2]-m.c[2])/100]);}
    var e=0;P.forEach(function(p){e=Math.max(e,Math.hypot(p[0],p[1],p[2]));});
    var sc=.62/Math.max(e,.6),at=[],bo=[];
    P.forEach(function(p,j){at.push([p[0]*sc,p[1]*sc,p[2]*sc,(FN.ELR[el[keep[j]]]||.42)*sc,FN.ELC[el[keep[j]]]||FN.ELC.C]);});
    for(i=0;i<m.b.length;i+=3){var a=ix[m.b[i]],b=ix[m.b[i+1]];if(a<0||b<0)continue;bo.push([a,b]);}
    return mol[key]={at:at,bo:bo,r:.105*sc};
  }

  var ARMS=14,PER=10;
  function build(){
    var r=rnd(20261225),out=[],i,N=ARMS*PER;
    for(i=0;i<N;i++){
      /* ten arms running back to the vanishing point: everything on one arm keeps its bearing, so the
         perspective has lines to follow. Depth is staggered between arms so no ring ever forms. */
      var arm=i%ARMS,step=(i-arm)/ARMS,isMol=i%3===2;
      var q=((step+(arm*.6180339887)%1)/PER)%1,base=.52+.60*((arm*.4142135624)%1);
      var o={q:q,ang:arm*(2*PI/ARMS)+(r()-.5)*.13,s:base*(.92+r()*.16),k:.56+r()*.44,
        ry:r()*PI*2,tz:(r()-.5)*(isMol?2.8:.30),spin:(r()-.5)*(isMol?.5:.26),
        del:.42*q+.20*(arm/ARMS),m:null};
      if(isMol)o.m=MOLS[i%MOLS.length];
      else{o.kind=KEYS[i%KEYS.length];o.c=[C(BODY[(i*7)%BODY.length]),C(CAPS[(i*5)%CAPS.length])];o.metal=i%19===5;}
      out.push(o);
    }
    items=out;   /* the fan opens arm by arm, from the near rows back toward the vanishing point */
  }
  FN.vistaCount=function(){return items?items.length:0;};

  /* the one piece of state the inner loop writes to, so no frame allocates */
  var A=[0,0,0],B=[0,0,0],K=[0,0,0],px=0,py=0,pz=0,kk=1,cr=1,sr=0,ct=1,st=0,gx=1,gy=1,gz=1,hz=0;
  function put(lx,ly,lz,out){
    var x=(lx*ct-ly*st)*kk,y=(lx*st+ly*ct)*kk,z=lz*kk;
    out[0]=px+x*cr+z*sr;out[1]=py+y;out[2]=pz-x*sr+z*cr;
  }
  function tint(c){K[0]=c[0]+(gx-c[0])*hz;K[1]=c[1]+(gy-c[1])*hz;K[2]=c[2]+(gz-c[2])*hz;return K;}

  FN.vista={
    /* o: u how present the corridor is, open how far the fan has opened, fly how far it has rushed past, time, yaw */
    draw:function(gl,o){
      if(!items)build();
      var asp=gl.w/gl.h,V=FN.airV(gl),d0=V/(2*TAN),camY=FN.AIR,G=gl.uni.uGround.value,T=o.time||0;
      /* how far the frame reaches from the camera axis, in half-screen heights, on each of the four sides:
         the ring is an ellipse of those four radii, so s=1 means "touching the edge" wherever the title sits */
      var cyf=gl.portrait?gl.cy:.5,up=2*cyf,dn=2-2*cyf,rt=(gl.portrait?1:.66)*asp,lf=(gl.portrait?1:1.34)*asp;
      var yw=o.yaw+.03*sin(T*.21),cy=cos(yw),sy=sin(yw);
      var ks=Math.min(1,.42+.62*asp);   /* a narrow screen takes smaller pieces, or the shelf crowds the title */
      var beads=gl.beads,rods=gl.rods,n=items.length,i,j;
      gx=G.x;gy=G.y;gz=G.z;
      for(i=0;i<n;i++){
        /* the slow drift wraps around; the rush past the camera does not, so the corridor empties as it goes */
        var it=items[i],ph=(it.q-T*SPD)%1;if(ph<0)ph+=1;
        ph-=o.fly*(FLY/SPAN);if(ph<0)continue;
        var D=DMIN+SPAN*ph;
        var p=o.open>=1?1:(o.open-it.del)/.42;p=p<0?0:p>1?1:p;p=1-pow(1-p,3);
        var vis=p*sm(DMIN,DMIN+7,D)*(1-sm(DMAX-11,DMAX,D));
        if(vis*o.u<.025)continue;
        var s=(.05+(it.s-.05)*p)*pow(DREF/D,.80),an=it.ang+T*.012+.22*(D/DMAX),ca=cos(an),sa=sin(an);
        var ox=ca*s*(ca>0?rt:lf),oy=sa*s*(sa>0?up:dn);
        var wx=ox*TAN*D,rz=-D;
        px=wx*cy+rz*sy;py=camY+oy*TAN*D;pz=d0-wx*sy+rz*cy;
        /* colour settles into the background with distance and while a piece is arriving: that haze is the depth */
        hz=Math.min(.96,sm(15,DMAX,D)*.88+(1-o.u*vis)*.70);
        kk=it.k*ks*(.60+.40*vis);
        var ry=it.ry+T*it.spin;cr=cos(ry);sr=sin(ry);ct=cos(it.tz);st=sin(it.tz);
        if(it.m){
          var M=prep(it.m);if(!M)continue;
          for(j=0;j<M.at.length;j++){var a=M.at[j];put(a[0],a[1],a[2],A);beads.ball(A[0],A[1],A[2],a[3]*kk,tint(a[4]),.66);}
          for(j=0;j<M.bo.length;j++){var b=M.bo[j],u1=M.at[b[0]],u2=M.at[b[1]];
            put(u1[0],u1[1],u1[2],A);put(u2[0],u2[1],u2[2],B);
            rods.rod(A[0],A[1],A[2],B[0],B[1],B[2],M.r*kk,tint(FN.ELC.bond),.5);}
        }else{
          var R=KIND[it.kind];
          for(j=0;j<R.length;j++){
            var e=R[j];
            if(e[0]==='r'){put(e[1],e[2],e[3],A);put(e[4],e[5],e[6],B);
              rods.rod(A[0],A[1],A[2],B[0],B[1],B[2],e[7]*kk,tint(it.c[e[8]]),it.metal&&j?3:e[9]);}
            else{put(e[1],e[2],e[3],A);beads.ball(A[0],A[1],A[2],e[4]*kk,tint(it.c[e[5]]),e[6]);}
          }
        }
      }
    }
  };
})();
