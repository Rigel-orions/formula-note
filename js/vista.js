/* vista.js - the landing: a shelf of cosmetics and the molecules inside them, opening out toward a vanishing point.
   Each piece is placed in screen terms first (an angle, and a radius in half-screen heights) and then pushed out to its
   depth, so one set of numbers frames a phone, a folded screen and a desktop alike. The slow drift is what gives the
   corridor its depth; it stops where the reader has asked for less motion, because the film then holds the clock still. */
(function(){
  'use strict';
  var FN=window.FN,C=FN.col,PI=Math.PI,sin=Math.sin,cos=Math.cos,pow=Math.pow;
  var TAN=Math.tan(14*PI/180);                       /* half of the 28° field the camera sees */
  var DMIN=8.5,DMAX=52,SPAN=DMAX-DMIN,DREF=24,SPD=.034,FLY=34;

  /* ---- what each container is made of ----
     A piece is turned on the axis: ['t', shape, bottom y, top y, radius, colour, gloss]. Colour 0 is the body,
     1 the cap, 2 the trim. Angled parts (a pump's spout) are capsules, ['r', from, to, radius, colour, gloss],
     and a ball is ['b', centre, radius, colour, gloss]. Local units: y up, the whole piece about 1.2 tall.
     Each turned shape is drawn at about the proportion its normals were turned for, so the light sits right. */
  var KIND={
    /* 스포이트 세럼병: 몸통 절반 굵기의 가는 캡 위에 고무 벌브가 하나 */
    drop:[['t','shld',-.52,.31,.195,0,.88],['t','cyl',.31,.355,.112,2,.55],['t','cyl',.355,.56,.107,1,.38],
          ['b',0,.62,0,.078,1,.50]],
    /* 에어리스 펌프: 뚜껑이 몸통과 같은 지름이라 이음선 한 줄만 보인다 */
    air:[['t','cyl',-.55,.12,.185,0,.52],['t','cyl',.12,.155,.172,2,.60],['t','cyl',.155,.56,.185,1,.42]],
    /* 로션 펌프: 축 밖으로 꺾여 나온 스파우트 */
    pump:[['t','shld',-.55,.22,.16,0,.72],['t','cyl',.22,.27,.096,2,.60],['t','cyl',.27,.44,.055,1,.40],
          ['t','cyl',.44,.53,.105,1,.40],['r',.082,.502,0,.196,.470,0,.030,1,.40]],
    /* 원뿔 몸통의 클렌저 펌프: 수직 벽이 없다 */
    cpump:[['t','cone',-.55,.15,.175,0,.50],['t','cyl',.15,.19,.100,2,.60],['t','cyl',.19,.38,.052,1,.40],
           ['t','cyl',.38,.47,.100,1,.40],['r',.078,.442,0,.188,.410,0,.029,1,.40]],
    /* 미스트: 어깨 없는 긴 원통 위에 얇은 칼라와 더 얇은 버튼 */
    mist:[['t','cyl',-.55,.26,.142,0,.86],['t','cyl',.26,.30,.104,2,.62],['t','cyl',.30,.40,.046,1,.40],
          ['t','cyl',.40,.465,.098,1,.40],['r',.052,.436,0,.118,.436,0,.019,1,.40]],
    /* 에센스 플라콘: 어깨와 캡 사이에 맨 유리 목이 드러나는 유일한 병 */
    flacon:[['t','shld',-.44,.26,.21,0,.90],['t','cyl',.26,.40,.075,0,.90],['t','cyl',.40,.49,.125,1,.36]],
    /* 크림 단지: 지름보다 낮은 몸통, 허리에 분할선 한 줄 */
    jar:[['t','tub',-.36,.02,.335,0,.60],['t','cyl',.02,.20,.345,1,.40]],
    /* 더블월 자: 바닥이 가장 넓고 끝까지 좁아진다 */
    dwjar:[['t','drum',-.29,.04,.345,0,.55],['t','drum',.04,.22,.315,1,.42]],
    /* 쿠션 콤팩트: 지름의 3분의 1 두께, 위에서 3분의 1 자리에 머리카락 같은 홈 */
    cushion:[['t','cyl',-.22,-.09,.40,0,.45],['t','cyl',-.09,-.055,.385,2,.60],['t','cyl',-.055,.07,.40,1,.40]],
    /* 파우더 콤팩트: 더 넓고 더 얇고, 분할선이 정확히 가운데 */
    compact:[['t','cyl',-.14,-.045,.47,0,.42],['t','cyl',-.045,.055,.47,1,.38],['t','cyl',.055,.07,.18,2,.70]],
    /* 스퀴즈 튜브: 눌린 바닥 실, 위로 갈수록 급히 가늘어진다 */
    tube:[['t','cyl',-.54,-.49,.128,0,.40],['t','cyl',-.49,.10,.125,0,.44],['t','shoulder',.10,.26,.125,0,.44],
          ['t','cyl',.26,.44,.080,1,.38]],
    /* 플립캡 튜브: 처음부터 끝까지 지름이 하나인 민짜 기둥 */
    fliptube:[['t','cyl',-.52,-.47,.158,0,.40],['t','cyl',-.47,.16,.155,0,.44],['t','cyl',.16,.185,.160,2,.50],
              ['t','cyl',.185,.38,.155,1,.38]],
    /* 선스틱: 캡만 몸통보다 굵어 계단이 바깥으로 튀어나온다 */
    stick:[['t','cyl',-.52,.04,.118,0,.44],['t','cyl',.04,.07,.108,2,.55],['t','cyl',.07,.50,.132,1,.38]],
    /* 앰플: 둥근 어깨에서 가늘어진 목이 맨살로 드러난 뒤 캡이 얹힌다 */
    amp:[['t','dome',-.40,.14,.17,0,.90],['t','cyl',.10,.24,.066,0,.90],['t','cyl',.24,.33,.080,2,.60]],
    /* 롤온: 홀더 테두리가 한 번 넓어졌다가 구슬이 솟는다 */
    rollon:[['t','shld',-.50,.22,.135,0,.88],['t','cyl',.22,.265,.085,2,.62],['b',0,.295,0,.062,2,.90]],
    /* 작은 밤 단지: 높이가 지름과 비슷하고 천장이 조약돌처럼 둥글다 */
    pot:[['t','tub',-.24,0,.21,0,.50],['t','crown',0,.19,.21,1,.44]]
  },KEYS=['drop','jar','tube','air','cushion','pump','flacon','stick','dwjar','mist','fliptube','pot','amp','compact','rollon','cpump'];
  var BODY=['#efe6da','#e3d7c7','#d8c7b4','#cfc7ba','#c9a08a','#9b8e7e','#e8ddd0','#b8a692','#aab0ae','#d5c0ae',
            '#7d736a','#b3604e','#f2ece2','#c6b8a4','#a98e78','#8d8b84'],
      CAPS=['#4a4c50','#6b6258','#b3604e','#3f4347','#8a7f72','#cdae62','#5a5f63','#a3442b','#ece5d9'],
      TRIM=['#b9b2a6','#8d8578','#cdae62','#a9a39a','#6f6a63','#d8d2c7'];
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

  var ARMS=16,PER=11;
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
      else{o.kind=KEYS[i%KEYS.length];o.c=[C(BODY[(i*7)%BODY.length]),C(CAPS[(i*5)%CAPS.length]),C(TRIM[(i*3)%TRIM.length])];o.metal=i%5===2;}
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

  /* one container, from the state the caller has already set: where it stands, how big, how turned */
  function parts(gl,R,c,metal){
    for(var j=0;j<R.length;j++){
      var e=R[j],ci,gs;
      if(e[0]==='t'){ci=e[5];gs=metal&&ci===2?3:e[6];
        put(0,e[2],0,A);put(0,e[3],0,B);
        gl.turn[e[1]].rod(A[0],A[1],A[2],B[0],B[1],B[2],e[4]*kk,tint(c[ci]),gs);}
      else if(e[0]==='r'){ci=e[8];gs=metal&&ci===2?3:e[9];
        put(e[1],e[2],e[3],A);put(e[4],e[5],e[6],B);
        gl.rods.rod(A[0],A[1],A[2],B[0],B[1],B[2],e[7]*kk,tint(c[ci]),gs);}
      else{ci=e[5];gs=metal&&ci===2?3:e[6];
        put(e[1],e[2],e[3],A);gl.beads.ball(A[0],A[1],A[2],e[4]*kk,tint(c[ci]),gs);}
    }
  }

  FN.vista={
    kinds:KIND,
    /* one container on its own, for looking at the shapes */
    one:function(gl,kind,x,y,z,k,c,metal,ry){
      var G=gl.uni.uGround.value;gx=G.x;gy=G.y;gz=G.z;hz=0;
      px=x;py=y;pz=z;kk=k;cr=Math.cos(ry||0);sr=Math.sin(ry||0);ct=1;st=0;
      parts(gl,KIND[kind]||KIND.drop,c,metal);
    },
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
          parts(gl,KIND[it.kind],it.c,it.metal);
        }
      }
    }
  };
})();
