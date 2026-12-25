/* skin.js - the virtual skin block and everything that happens inside it.
   Static parts are built once. Actors are pure functions of (params, time), so scroll position alone decides the picture.
   Sizes are exaggerated on purpose: a real molecule is roughly ten thousand times smaller than one skin cell. */
(function(){
  'use strict';
  var FN=window.FN,T=window.THREE;if(!T)return;
  var C=FN.col,PI=Math.PI,sin=Math.sin,cos=Math.cos;
  function rnd(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};}
  function sm(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
  function mix(a,b,t){return a+(b-a)*t;}
  function mixC(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];}

  var Y=FN.LAYER={top:0,sc:-1.62,dej:-5.05,derm:-11.4,fat:-13.6};
  var wave=FN.wave=function(x,z){return .40*sin(x*1.55+.3)+.10*sin(x*3.7+(z||0)*1.4);};
  var dej=function(x,z){return Y.dej+wave(x,z);};

  /* ---------- geometry: nothing here has a hard edge ---------- */
  /* flat cell of the horny layer: a rounded hexagon with a pillowed rim */
  function plate(nA,nR){
    var p=[],n=[],ix=[],i,j;
    function rad(a){var h=Math.cos(PI/6)/Math.cos(((a%(PI/3))+PI/3)%(PI/3)-PI/6);return Math.pow(Math.pow(h,-7)+Math.pow(1.03,-7),-1/7);}
    for(i=0;i<=nR;i++){var v=i/nR*PI-PI/2,cv=Math.pow(Math.abs(cos(v)),.42),sv=Math.sign(sin(v))*Math.pow(Math.abs(sin(v)),.80);
      for(j=0;j<=nA;j++){var a=j/nA*2*PI,R=rad(a)*cv;p.push(cos(a)*R,sv*.5,sin(a)*R);}}
    for(i=0;i<nR;i++)for(j=0;j<nA;j++){var k=i*(nA+1)+j,m=k+nA+1;ix.push(k,m,k+1,k+1,m,m+1);}
    /* smooth normals from faces, joined across the seam */
    n=p.map(function(){return 0;});
    for(i=0;i<ix.length;i+=3){var A=ix[i]*3,B=ix[i+1]*3,D=ix[i+2]*3,u=[p[B]-p[A],(p[B+1]-p[A+1])*.24,p[B+2]-p[A+2]],w=[p[D]-p[A],(p[D+1]-p[A+1])*.24,p[D+2]-p[A+2]],c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];[A,B,D].forEach(function(q){n[q]+=c[0];n[q+1]+=c[1];n[q+2]+=c[2];});}
    for(i=0;i<=nR;i++){var s=i*(nA+1)*3,e=s+nA*3;for(j=0;j<3;j++){var t=n[s+j]+n[e+j];n[s+j]=n[e+j]=t;}}
    for(i=0;i<n.length;i+=3){var l=Math.hypot(n[i],n[i+1],n[i+2])||1;if(l<1e-7){n[i]=0;n[i+1]=Math.sign(p[i+1]);n[i+2]=0;l=1;}n[i]/=l;n[i+1]/=l;n[i+2]/=l;n[i+1]*=.24;l=Math.hypot(n[i],n[i+1],n[i+2])||1;}
    return {p:p,n:n,i:ix};
  }
  /* soft box: a sphere pushed towards a cube, the way packed cells press on each other */
  function pillow(det,e){
    var g=FN.ico(det),P=g.p,N=[],i;
    for(i=0;i<P.length;i+=3){
      var x=P[i],y=P[i+1],z=P[i+2],l=Math.pow(Math.pow(Math.abs(x),e)+Math.pow(Math.abs(y),e)+Math.pow(Math.abs(z),e),1/e);
      x/=l;y/=l;z/=l;P[i]=x;P[i+1]=y;P[i+2]=z;
      var a=Math.sign(x)*Math.pow(Math.abs(x),e-1),b=Math.sign(y)*Math.pow(Math.abs(y),e-1),c=Math.sign(z)*Math.pow(Math.abs(z),e-1),m=Math.hypot(a,b,c)||1;
      N.push(a/m,b/m,c/m);
    }
    return {p:P,n:N,i:g.i};
  }
  /* tubes are merged into one mesh; aO = centre line point, so thickness can change in the shader */
  function Tubes(){this.p=[];this.n=[];this.o=[];this.c=[];this.k=[];this.i=[];}
  Tubes.prototype.add=function(pts,rad,col,sides,seed){
    var base=this.p.length/3,m=pts.length,up=[0,0,1],rs=[],i;
    for(i=0;i<m;i++)rs.push(typeof rad==='function'?rad(i/(m-1)):rad);
    for(i=0;i<m;i++){
      var a=pts[Math.max(0,i-1)],b=pts[Math.min(m-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(t[0],t[1],t[2])||1,sl=-(rs[Math.min(m-1,i+1)]-rs[Math.max(0,i-1)])/l;t=[t[0]/l,t[1]/l,t[2]/l];
      var x=[up[1]*t[2]-up[2]*t[1],up[2]*t[0]-up[0]*t[2],up[0]*t[1]-up[1]*t[0]];l=Math.hypot(x[0],x[1],x[2]);
      if(l<.05){x=[1,0,0];l=1;}x=[x[0]/l,x[1]/l,x[2]/l];
      var y=[t[1]*x[2]-t[2]*x[1],t[2]*x[0]-t[0]*x[2],t[0]*x[1]-t[1]*x[0]],u=i/(m-1),r=rs[i],cc=typeof col==='function'?col(u):col;
      for(var j=0;j<=sides;j++){
        var q=j/sides*2*PI,c=cos(q),s=sin(q),nx=x[0]*c+y[0]*s,ny=x[1]*c+y[1]*s,nz=x[2]*c+y[2]*s,h=Math.hypot(1,sl);
        this.p.push(pts[i][0]+nx*r,pts[i][1]+ny*r,pts[i][2]+nz*r);this.n.push((nx+t[0]*sl)/h,(ny+t[1]*sl)/h,(nz+t[2]*sl)/h);this.o.push(pts[i][0],pts[i][1],pts[i][2]);
        this.c.push(cc[0],cc[1],cc[2]);this.k.push(u,seed||0,j/sides);
        if(i<m-1&&j<sides){var A=base+i*(sides+1)+j,B=A+sides+1;this.i.push(A,A+1,B,B,A+1,B+1);}
      }
    }
  };
  Tubes.prototype.geo=function(){
    var g=new T.BufferGeometry(),F=function(a,n){return new T.Float32BufferAttribute(a,n);};
    g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('aO',F(this.o,3));g.setAttribute('aC',F(this.c,3));g.setAttribute('aK',F(this.k,3));g.setIndex(this.i);
    return g;
  };

  /* ---------- build ---------- */
  FN.createSkin=function(gl){
    var small=gl.small,W=small?4.8:7.8,ZD=small?2.6:3.2,r=rnd(77),root={visible:true},uni=Object.assign({
      uDamage:{value:0},uPeel:{value:0},uRed:{value:0},uThick:{value:1},uBreak:{value:0},uSwell:{value:0},uFlow:{value:0}},gl.uni);
    var U=FN.GLSL,PX=small?2.55:4.1,mine=[]; /* PX: where the pore is */
    var poreR=function(y){return y>-1.2?mix(.34,.60,sm(-1.2,.05,y)):.34;};
    var bend=function(x){var e=Math.abs(x)-(W-1.5);return e>0?e*e*.55:0;}; /* the block turns away at its ends instead of being cut */
    var NONE='void main(){gl_FragColor=vec4(1.);}';
    function put(mesh,shadowMat,o){gl.add(mesh,Object.assign({shadow:shadowMat},o||{}));mesh.item=gl.items[gl.items.length-1];mine.push(mesh.item);return mesh;}

    /* cells of every kind, drawn as instances */
    var vsInst=[
      'attribute vec3 iP;attribute vec3 iS;attribute vec3 iC;attribute vec4 iR;',
      'uniform float uDamage;uniform float uPeel;uniform float uRed;uniform float uSwell;varying vec3 vN;varying vec3 vW;varying vec3 vC;varying vec3 vO;varying vec3 vS;varying vec2 vK;',
      'void main(){',
      ' vec3 s=iS;vec3 o=iP;float sc=step(iR.w,20.);float top=step(iR.w,.5);',
      ' s.y*=1.+uSwell*sc*.28;',
      ' o+=(iR.xyz-.5)*vec3(.34,.10,.0)*uDamage*sc;s.xz*=1.-uDamage*sc*(.10+.14*iR.x);',
      ' float pl=clamp(uPeel*1.7-iR.x*.7,0.,1.)*top;o+=vec3((iR.y-.5)*1.4,.35+iR.z*1.7,.35)*pl;s*=1.-.75*pl;',
      ' float a=(iR.y-.5)*(.10+(.4*uDamage+3.)*pl);float ca=cos(a),sa=sin(a);',
      ' vec3 q=position*s;vec3 n=normalize(normal/iS);',
      /* horny cells are never quite flat */
      ' if(sc>.5){vec2 g=vec2(5.1,4.3)*(.8+iR.x*.5);float h=iR.z*6.3;q.y+=(sin(q.x*g.x+h)*.016+sin(q.z*g.y+h*1.7)*.018)*(1.+uDamage*1.6)+dot(q.xz,q.xz)*(iR.y-.35)*.10*(1.+uDamage*2.5);n=normalize(n-vec3(cos(q.x*g.x+h)*g.x*.016,0.,cos(q.z*g.y+h*1.7)*g.y*.018)*n.y);}',
      ' q=vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca,q.z);n=vec3(n.x*ca-n.y*sa,n.x*sa+n.y*ca,n.z);',
      ' vec3 w=q+o;vW=w;vN=n;vO=o;vS=s;vK=vec2(iR.w,iR.x);',
      ' vC=mix(iC,iC*vec3(1.03,.66,.60),uRed*(1.-sc)*step(iR.w,35.)*.8);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}'
    ].join('\n');
    var fsInst=[
      'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying vec3 vO;varying vec3 vS;varying vec2 vK;\n',U,
      'void main(){vec3 N=normalize(vN),I=normalize(vW-cameraPosition),V=-I,c;vec2 m=mask();float n=vnoise(vW*7.+vK.y*9.);',
      ' if(vK.x<20.){', /* horny cell: dense, matt, a little see-through at the rim */
      '  float e=pow(1.-sat(dot(N,V)),2.);vec3 b=vC*(.95+.08*n+.05*vnoise(vec3(vW.x*26.,vW.y*60.,vW.z*9.)));c=shade(mix(b,b*vec3(1.05,.97,.90),e),N,V,.52,.55,m);}',
      ' else if(vK.x<35.){', /* living cell: follow the bent ray inside, find the nucleus, measure how much jelly it crossed */
      '  vec3 P=vW-vO,r1=refract(I,N,1./1.16);vec3 q=P/vS,d=r1/vS;float a=dot(d,d),b=dot(q,d),k=dot(q,q)-1.,tx=(-b+sqrt(max(b*b-a*k,0.)))/a;',
      '  vec3 nr=vS*vec3(vK.x>30.5?.50:.36,vK.x>30.5?.36:.50,.46),nc=vec3((vK.y-.5)*.12,-.02*vS.y,vS.z*.30);vec3 pc=(P-nc)/nr,rd=r1/nr;float ra=dot(rd,rd),tb=-dot(pc,rd)/ra;vec3 cl=pc+rd*tb;float mi=length(cl);',
      '  float jl=1.-exp(-max(tx,0.)*2.1/ (vS.z*2.));vec3 body=mix(mix(vC,vec3(.93,.80,.74),.42),vC*vC*1.10+vC*.10,jl*.62);body*=.95+.09*n;',
      '  vec3 o=shade(body,N,V,.24,.70,m);o+=(vC*.5+.10)*pow(1.-sat(dot(N,V)),2.2)*.22*m.x*mix(.5,1.,m.y);',
      '  float hit=smoothstep(1.06,.84,mi);if(hit>0.){float th=tb-sqrt(max(1.-mi*mi,0.)/ra);vec3 sp=pc+rd*th,nn=normalize(sp/nr);vec3 nk=mix(vec3(.36,.19,.21),vC*.55,.28)*(.88+.22*vnoise(sp*3.4+vK.y*30.));',
      '   vec3 l=nk*(.42+.80*sat(dot(nn,LDIR)*.55+.45))*mix(.55,1.,m.y)*mix(.6,1.,m.x);o=mix(o,mix(l,o,sat(1.-exp(-max(th,0.)*3.2))*.62),hit*.80);}',
      '  c=o;}',
      ' else if(vK.x>45.){c=shade(vC*(.90+.18*n),N,V,.42,.35,m);}',
      ' else{', /* fat and sebum: waxy, lit from within */
      '  float e=sat(dot(N,V));vec3 b=mix(vC*vec3(1.03,.95,.80),vC,e)*(.97+.05*n);c=shade(b,N,V,.34,1.,m)+vC*vC*.10*(1.-e)*m.x;}',
      /* deeper means more tissue in between */
      ' c=mix(c,vC*(.30+.25*m.x),smoothstep(-.55,-2.4,vW.z)*.45);gl_FragColor=finish(c);}'
    ].join('\n');
    var matInst=new T.ShaderMaterial({uniforms:uni,vertexShader:vsInst,fragmentShader:fsInst}),shInst=new T.ShaderMaterial({uniforms:uni,vertexShader:vsInst,fragmentShader:NONE,colorWrite:false});
    function inst(geo,list){
      var g=new T.InstancedBufferGeometry(),n=list.length,p=new Float32Array(n*3),s=new Float32Array(n*3),c=new Float32Array(n*3),q=new Float32Array(n*4);
      g.setAttribute('position',new T.Float32BufferAttribute(geo.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(geo.n,3));g.setIndex(geo.i);
      var y0=1e9,y1=-1e9;
      list.sort(function(a,b){return b.p[2]-a.p[2];}); /* front first: hidden pixels are skipped */
      list.forEach(function(o,i){p.set([o.p[0],o.p[1],o.p[2]-bend(o.p[0])],i*3);s.set(o.s,i*3);c.set(o.c,i*3);q.set([r(),r(),r(),o.k],i*4);y0=Math.min(y0,o.p[1]);y1=Math.max(y1,o.p[1]);});
      g.setAttribute('iP',new T.InstancedBufferAttribute(p,3));g.setAttribute('iS',new T.InstancedBufferAttribute(s,3));
      g.setAttribute('iC',new T.InstancedBufferAttribute(c,3));g.setAttribute('iR',new T.InstancedBufferAttribute(q,4));
      g.instanceCount=n;g.boundingSphere=new T.Sphere(new T.Vector3(0,(y0+y1)/2,-1),Math.hypot(W+1,(y1-y0)/2+1.5,2.5));
      return put(new T.Mesh(g,matInst),shInst,{cull:true});
    }
    function shadeC(h,k){var c=C(h);return [c[0]*k,c[1]*k,c[2]*k];}

    /* stratum corneum: brick and mortar */
    var tiles=[],L,x,z,row;
    var SCN=9,PITCH=.18;FN.SCN=SCN;FN.SCP=PITCH;
    for(L=0;L<SCN;L++){
      var ty=-.07-L*PITCH,rows=L===0?(small?3:4):2;
      for(row=0;row<rows;row++)for(x=-W;x<=W;x+=1.0){
        var tx=x+((L+row)%2?.5:0),tz=-.55-row*.88+((L*37)%5-2)*.035;
        if(row<2&&Math.abs(tx-PX)<poreR(ty)+.44)continue;
        if(Math.abs(tx)>W)continue;
        var k=.93+r()*.10-L*.010;
        tiles.push({p:[tx,ty,tz],s:[.555,.128,.535],c:mixC(shadeC(L<2?'#e6dacb':'#dccab7',k),shadeC('#d3b7a5',k),L/16),k:L});
      }
    }
    inst(plate(small?20:30,small?7:10),tiles).item.yr=[-1.8,2.6];

    /* living epidermis */
    var cells=[],nuclei=[],rowsDef=[
      [-1.84,.47,.118,.05,'#d9c1b5'],[-2.12,.45,.168,.12,'#d6bbae'],[-2.50,.42,.222,.25,'#d1b3a6'],[-2.98,.40,.262,.42,'#ccab9e'],[-3.52,.38,.282,.62,'#c6a296'],[-4.08,.36,.292,.82,'#bf988c']];
    rowsDef.forEach(function(d,i){
      for(var q=0;q<2;q++)for(x=-W;x<=W;x+=d[1]*1.94){
        var tx=x+(i+q)%2*d[1]+(r()-.5)*.05,tz=-.46-q*.74-r()*.06,ty=d[0]+wave(tx,tz)*d[3]+(r()-.5)*.03;
        if(Math.abs(tx-PX)<.34+d[1]*.82||Math.abs(tx)>W)continue;
        cells.push({p:[tx,ty,tz],s:[d[1]*(.98+r()*.05),d[2]*(.98+r()*.06),.43],c:shadeC(d[4],.95+r()*.08),k:30});
        if(!q&&i>0)nuclei.push([tx,ty,-.03,Math.min(.15,d[2]*.62)]);
      }
    });
    var basal=[],mel=[];
    for(x=-W;x<=W;x+=.46){
      for(var q2=0;q2<2;q2++){
        var bx=x+q2*.23,bz=-.44-q2*.60;if(Math.abs(bx-PX)<.62||Math.abs(bx)>W)continue;
        var by=dej(bx,bz)+.38;
        var isM=!q2&&(Math.abs(bx+1.18)<.232||Math.abs(bx-1.40)<.232||(!small&&(Math.abs(bx+5.0)<.232||Math.abs(bx-6.2)<.232)));
        if(isM){mel.push([bx,by]);continue;}
        cells.push({p:[bx,by,bz],s:[.232,.345,.35],c:shadeC('#b18b81',.94+r()*.1),k:31});
        if(!q2){nuclei.push([bx,by-.04,-.02,.115]);basal.push([bx,by]);}
      }
    }
    inst(pillow(small?3:6,2.55),cells).item.yr=[-5.9,-1.6];

    /* fat and the oil gland */
    var fat=[];
    for(x=-W;x<=W;x+=1.08)for(row=0;row<2;row++)fat.push({p:[x+row*.54,Y.derm-.62-row*.86+(r()-.5)*.10,-.86-r()*.22-row*.10],s:[.58+r()*.06,.50+r()*.05,.56],c:shadeC('#d9cdb8',.96+r()*.07),k:40});
    [[-.42,-6.7,.42],[.36,-6.9,.45],[-.12,-7.4,.50],[.55,-7.6,.40],[-.62,-7.4,.38],[.02,-6.95,.34]].forEach(function(g,i){fat.push({p:[PX+g[0],g[1],-.72+(i===5?.22:0)],s:[g[2],g[2]*.96,g[2]],c:C('#dbd0ba'),k:41});});

    /* threads: collagen, vessels, pigment cells, fibroblasts, hair */
    var vsT=['attribute vec3 aO;attribute vec3 aC;attribute vec3 aK;uniform float uThick;uniform float uBreak;varying vec3 vN;varying vec3 vW;varying vec3 vC;varying vec3 vK;varying vec3 vT;',
      'void main(){vec3 d=position-aO;float f=1.;vec3 n=normal;',
      ' if(aK.y>0.){float k=2.+fract(aK.y*7.31)*2.,p=fract(aK.x*k+aK.y),g=abs(p-.5);f=uThick*mix(1.,smoothstep(.015,.20,g)*.90+.02,uBreak);}',
      ' vec3 w=aO+d*f;vW=w;vN=n;vC=aC;vK=aK;vT=normalize(cross(n,vec3(0.,0.,1.))+vec3(1e-4));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}'].join('\n');
    var fsT=['varying vec3 vN;varying vec3 vW;varying vec3 vC;varying vec3 vK;varying vec3 vT;uniform float uRed;uniform float uFlow;\n',U,
      'void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c;vec2 m=mask();',
      ' if(vK.y>0.){', /* collagen: a rope of fine fibrils */
      '  float a=vK.z*6.2832,p=a*5.+vK.x*95.+vK.y*20.,g=sin(p),fw=clamp(1.-fwidth(p)*.45,0.,1.);vec3 B=normalize(cross(N,vec3(1.,0.,0.)));N=normalize(N+B*cos(p)*.42*fw);',
      '  float q=sin(vK.x*620.);vec3 b=vC*(.93+.07*g*fw)*(.985+.015*q*clamp(1.-fwidth(vK.x*620.)*.5,0.,1.));c=shade(b,N,V,.46,.62,m);',
      '  c=mix(c,vec3(.60,.42,.36)*(.42+.40*m.x),smoothstep(-.30,-1.35,vW.z)*.62);}',
      ' else if(vK.y<-1.5){', /* vessel: clear wall, cells drifting inside */
      '  float nv=sat(dot(N,V)),e=1.-nv;float s=vK.x*46.-uFlow*2.2;float cell=smoothstep(.30,.62,vnoise(vec3(s,vK.z*7.,1.))*nv);',
      '  vec3 b=mix(vC*1.28+.05,vC*.72,cell*.75);b=mix(b,vec3(.80,.62,.57),pow(e,2.2)*.65);c=shade(b,N,V,.22,.65,m);}',
      ' else if(vK.y<-.5){c=shade(vC*(.92+.14*vnoise(vW*12.)),N,V,.40,.45,m);}', /* pigment cells, fibroblasts */
      ' else c=shade(vC*(.94+.10*vnoise(vW*8.)),N,V,.50,.70,m);',
      ' if(uRed>0.&&vK.y>-1.5)c*=mix(vec3(1.),vec3(1.03,.84,.80),uRed*.7);gl_FragColor=finish(c);}'].join('\n');
    var matT=new T.ShaderMaterial({uniforms:uni,vertexShader:vsT,fragmentShader:fsT}),shT=new T.ShaderMaterial({uniforms:uni,vertexShader:vsT,fragmentShader:NONE,colorWrite:false});
    function addTubes(t){return put(new T.Mesh(t.geo(),matT),shT);}

    var fib=new Tubes(),NF=small?24:42,seg=small?52:110;
    var cream=['#ece0d2','#e6d5c3','#f0e7db','#dfcab6'],i,j;
    for(i=0;i<NF;i++){
      var u=(i+.5)/NF,yy=mix(Y.dej-1.05,Y.derm+.40,u)+(r()-.5)*.26,zz=-.20-r()*1.05,amp=.12+r()*.20,ph=r()*7,fr=.55+r()*.6,sl=(r()-.5)*.10,rad=.085+r()*.095,pts=[];
      for(j=0;j<=seg;j++){var px=mix(-W-.5,W+.5,j/seg);pts.push([px,yy+sin(px*fr+ph)*amp+sin(px*fr*2.7+ph*2.)*.035+px*sl+(yy>Y.dej-1.7?wave(px,0)*.55:0),zz+cos(px*fr*.8+ph)*.16-bend(px)]);}
      fib.add(pts,rad,C(cream[i%4]),small?8:12,.11+r()*.8);
    }
    addTubes(fib).item.yr=[-11.8,-5.4];

    var misc=new Tubes(),art=C('#9c6058'),vein=C('#7b7982'),SD=small?12:18;
    /* capillary loops reaching up into the papillae */
    (small?[-.05,3.4]:[-.05,-4.2,3.0]).forEach(function(cx){
      var top=dej(cx,0)-.34,a=[],k,v;
      for(k=0;k<=34;k++){v=k/34;a.push([cx-.20+.045*sin(v*9),mix(Y.derm-.35,top,v),.02+.05*sin(v*7)-.75*sm(.16,0,v)]);}
      for(k=1;k<16;k++){v=k/16*PI;a.push([cx-.20*cos(v),top+.20*sin(v),.02]);}
      for(k=0;k<=34;k++){v=k/34;a.push([cx+.20+.045*sin(v*8),mix(top,Y.derm-.35,v),.02+.05*sin(v*6)-.75*sm(.84,1,v)]);}
      misc.add(a,function(u){return .082+.008*sin(u*60);},function(u){return mixC(art,vein,sm(.40,.62,u));},SD,-2);
    });
    /* melanocytes: a body with arms that grow out of it and slip between the neighbours */
    var arms=[],dk=C('#665850');
    mel.forEach(function(m){
      var cx=m[0],cy=m[1]-.10,k;
      fat.push({p:[cx,cy-.02,-.12],s:[.30,.17,.19],c:dk,k:50});
      [[-.95,1.05],[-.42,1.52],[.36,1.56],[.98,.98]].forEach(function(e,ai){
        var P=[];for(k=0;k<=26;k++){var v=k/26;P.push([cx+e[0]*Math.pow(v,1.25)+(ai-1.5)*.05+.085*sin(v*7+ai*2)*v,cy+.02+e[1]*v,-.16+.17*sm(0,.30,v)+.03*sin(v*5)]);}
        misc.add(P,function(u){return (.045*Math.exp(-u*7)+.040*(1-u)+.018)*Math.sqrt(sm(1.002,.95,u))+.001;},dk,SD,-1);
        var A=[];for(k=0;k<=10;k++){var f=k/10*26;A.push(P[Math.round(f)]);}arms.push(A);
      });
    });
    /* fibroblasts: long, thin, lying along the fibres */
    var FB=small?[[-1.05,-7.0],[1.15,-8.3],[-.7,-9.7]]:[[-1.6,-7.0],[1.7,-8.2],[-.9,-9.7],[4.9,-7.4],[-5.2,-8.6]],fbC=C('#8d8388');
    FB.forEach(function(f,i){
      var P=[],a=.25*sin(i*2),k;for(k=0;k<=40;k++){var v=(k/40-.5)*2;P.push([f[0]+v*.92*cos(a)-.06*sin(v*4)*sin(a),f[1]+v*.92*sin(a)+.07*sin(v*4),.10]);}
      misc.add(P,function(u){var q=Math.abs(u-.5)*2;return (.175*Math.exp(-q*q*9)+.036*(1-q)+.010)*Math.sqrt(sm(1.001,.93,q))+.001;},fbC,SD,-1);
    });
    /* rounded rims: the lower edge of the epidermis and the mouth of the pore */
    var rim=[],kk;for(kk=0;kk<=(small?90:150);kk++){var rx=mix(-W-.35,W+.35,kk/(small?90:150));rim.push([rx,dej(rx,0)-.05,-.06-bend(rx)]);}
    misc.add(rim,.058,C('#ad837a'),SD,0);
    [1,-1].forEach(function(s){var P=[];for(var k=0;k<=60;k++){var v=k/60,y=mix(.02,-6.6,v);P.push([PX+s*(poreR(y)+.045+.03*sin(v*21+s)),y,-.10-.10*sm(0,.05,v)]);}
      misc.add(P,function(u){return .066*sm(-.004,.02,u)+.012*sin(u*37);},function(u){return mixC(C('#e2cbb5'),C('#bf9f92'),sm(.12,.34,u));},SD,0);});
    var hair=[];for(kk=0;kk<=40;kk++){var hv=kk/40;hair.push([PX+.10-hv*hv*.55,mix(-6.4,2.3,hv),-.34+.10*hv]);}
    misc.add(hair,function(u){return .058*(1-u*.55)*Math.sqrt(sm(1.001,.93,u))+.001;},C('#75655b'),SD,-1);
    addTubes(misc);inst(pillow(small?4:8,2.25),fat);

    /* tissue behind the cells: soft walls, lit like everything else */
    var vsW='attribute vec3 aC;attribute float aR;varying vec3 vN;varying vec3 vW;varying vec3 vC;uniform float uRed;void main(){vW=position;vN=normal;vC=mix(aC,aC*vec3(1.03,.70,.64),uRed*aR);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
    var fsW='varying vec3 vN;varying vec3 vW;varying vec3 vC;\n'+U+'\nvoid main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;vec2 m=mask();float n=vnoise(vW*3.1)*.6+vnoise(vW*9.)*.4;gl_FragColor=finish(shade(vC*(.92+.16*n),N,V,.72,.75,m));}';
    var matW=new T.ShaderMaterial({uniforms:uni,vertexShader:vsW,fragmentShader:fsW,side:T.DoubleSide}),shW=new T.ShaderMaterial({uniforms:uni,vertexShader:vsW,fragmentShader:NONE,colorWrite:false,side:T.DoubleSide});
    var wp=[],wn=[],wc=[],wr=[],wi=[];
    function grid(nu,nv,f,col,red){
      var b=wp.length/3,a,c;
      for(a=0;a<=nu;a++)for(c=0;c<=nv;c++){
        var u=a/nu,v=c/nv,P=f(u,v),e=.004,Q=f(Math.min(1,u+e),v),R=f(u,Math.min(1,v+e)),Q0=f(Math.max(0,u-e),v),R0=f(u,Math.max(0,v-e));
        var s=[Q[0]-Q0[0],Q[1]-Q0[1],Q[2]-Q0[2]],t=[R[0]-R0[0],R[1]-R0[1],R[2]-R0[2]];
        var n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(n[0],n[1],n[2])||1;
        wp.push(P[0],P[1],P[2]);wn.push(n[0]/l,n[1]/l,n[2]/l);var k=typeof col==='function'?col(u,v):col;wc.push(k[0],k[1],k[2]);wr.push(red||0);
        if(a<nu&&c<nv){var A=b+a*(nv+1)+c,B=A+nv+1;wi.push(A,B,A+1,B,B+1,A+1);}
      }
    }
    var ZB=-ZD,X=function(u){return mix(-W-.35,W+.35,u);};
    var cSC=C('#bfa392'),cE1=C('#b9998c'),cE2=C('#a98175'),cD1=C('#c19f95'),cD2=C('#ae8a80'),mem=C('#a97e75');
    grid(small?48:80,16,function(u,v){var x=X(u);return [x,mix(-.16,dej(x,-.60),v),-.86-bend(x)];},function(u,v){var y=mix(-.16,Y.dej,v);return mixC(cSC,mixC(cE1,cE2,sm(Y.sc,Y.dej,y)),sm(Y.sc+.12,Y.sc-.12,y));},1);
    grid(small?64:110,12,function(u,v){var x=X(u);return [x,mix(dej(x,-1.35),Y.derm,v),-1.45-bend(x)+.05*sin(x*2.3+v*9)];},function(u,v){return mixC(cD1,cD2,v);},.7);
    grid(small?72:120,6,function(u,v){var x=X(u),z=mix(-.06,ZB,v);return [x,dej(x,z)-.05,z-bend(x)];},mem,0);
    grid(small?30:50,4,function(u,v){var x=X(u);return [x,mix(Y.derm,Y.fat+.3,v),-1.5-bend(x)];},C('#c2b093'),0);
    /* pore: the back half of a funnel, open towards the viewer */
    grid(24,40,function(u,v){var y=mix(.0,-7.1,v),a=2*PI-u*PI,R=poreR(y)*(1+.05*sin(v*30));return [PX+cos(a)*R,y,-.10+sin(a)*R*.95];},function(u,v){return mixC(C('#dcc2ab'),C('#b08d80'),sm(.12,.40,v));},.3);
    var wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wp,3));wg.setAttribute('normal',new T.Float32BufferAttribute(wn,3));
    wg.setAttribute('aC',new T.Float32BufferAttribute(wc,3));wg.setAttribute('aR',new T.Float32BufferAttribute(wr,1));wg.setIndex(wi);
    put(new T.Mesh(wg,matW),shW,{order:1});

    /* what is spread on top: a clear or milky layer that bends the picture under it */
    var fu=Object.assign({uC:{value:new T.Vector3(1,1,1)},uO:{value:0},uH:{value:.1}},gl.uni);
    var fg=new T.BufferGeometry(),fp=[],fnm=[],fi=[],FX=small?70:120,prof=[];
    (function(){
      var a,b,k;for(k=0;k<=9;k++){var q=k/9*PI*.5;prof.push([.30*Math.pow(sin(PI/2-q),.8),Math.pow(sin(q),.75)]);}
      for(k=1;k<=5;k++)prof.push([mix(0,ZB+.2,k/5),1]);
      for(a=0;a<=FX;a++)for(b=0;b<prof.length;b++){var x=X(a/FX);fp.push(x,prof[b][1],prof[b][0]);fnm.push(0,0,0);
        if(a<FX&&b<prof.length-1){var A=a*prof.length+b,B=A+prof.length;fi.push(A,B,A+1,B,B+1,A+1);}}
    })();
    fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setIndex(fi);
    var film=new T.Mesh(fg,new T.ShaderMaterial({uniforms:fu,transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:['uniform float uH;uniform float uTime;varying vec3 vW;varying float vE;varying vec3 vN;',
        'vec3 at(vec3 p){float end=smoothstep('+(W+.35).toFixed(2)+','+(W-.9).toFixed(2)+',abs(p.x));float h=uH*(1.+.13*sin(p.x*2.1+p.z*1.3)+.08*sin(p.x*4.3-p.z*2.))*end;float e=max(abs(p.x)-'+(W-1.5).toFixed(2)+',0.);return vec3(p.x,p.y*h-.02,(p.z>0.?p.z*min(1.,uH*2.6):p.z)-e*e*.55);}',
        'void main(){vec3 p=at(position);float a=position.y;vW=p;vE=a;',
        ' vec3 dx=at(position+vec3(.02,0.,0.))-p;float t=clamp(position.z/.30,0.,1.);vec3 nz=vec3(0.,1.-t*t*.94,t*1.3);nz.z*=1.;vec3 n=normalize(nz);n=normalize(n-vec3(1.,0.,0.)*(dx.y/.02)*n.y);if(position.z<=0.){vec3 dz=at(position+vec3(0.,0.,-.02))-p;n=normalize(cross(dx,dz));if(n.y<0.)n=-n;}vN=n;',
        ' gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}'].join('\n'),
      fragmentShader:'uniform vec3 uC;uniform float uO;uniform float uH;uniform mat4 uPV;varying vec3 vN;varying vec3 vW;varying float vE;\n'+U+['',
        'void main(){vec3 N=normalize(vN),I=normalize(vW-cameraPosition),V=-I;if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V));',
        ' vec3 r1=refract(I,N,1./1.38);float th=uH*(.35+1.1*(1.-nv));vec4 q=uPV*vec4(vW+r1*th,1.);vec2 u=clamp(q.xy/q.w*.5+.5,.002,.998);',
        ' vec3 bg=dec(texture2D(tSrc,u));float milk=uO*.40;vec3 c=bg*mix(vec3(1.),uC,.35)*exp(-(1.-uC)*th*1.4);',
        ' c=mix(c,shade(uC*.94,N,V,.30,.9,vec2(1.,1.)),milk);',
        ' float F=.03+.97*pow(1.-nv,5.);c+=env(reflect(I,N),.12)*F*.95+smoothstep(.94,.985,dot(reflect(I,N),LDIR))*.35;',
        ' vec4 o=finish(c);gl_FragColor=vec4(o.rgb,smoothstep(.0,.12,uO)*smoothstep(.0,.10,vE+.02));}'].join('\n')}));
    put(film,null,{glass:true,order:6});var filmItem=mine[mine.length-1];

    /* ---------- actors ---------- */
    var A=gl.atoms,B=gl.beads,R=gl.rods,D=gl.drops,G=gl.glows,Q=gl.beams;
    var EC=FN.ELC,ER=FN.ELR;
    var blue=C('#d3e6ee'),blueD=C('#c3dbe6'),cerC=C('#bd6a55'),chol=C('#efe8dc'),ffa=C('#8aa38d'),dark=C('#4b382f'),haC=C('#93aeb9'),haS=C('#6f8f9d');
    var tailC=C('#dfcba3');

    /* small molecule, drawn from its real coordinates */
    var cache={};
    function mini(key){
      if(cache[key])return cache[key];
      var m=FN.MOL[key],el=m.el.split(' '),idx=[],map={},i,o={x:[],e:[],b:[],n:0};
      for(i=0;i<el.length;i++)if(el[i]!=='H'){map[i]=idx.length;idx.push(i);o.x.push((m.p[i*3]-m.c[0])/100,(m.p[i*3+1]-m.c[1])/100,(m.p[i*3+2]-m.c[2])/100);o.e.push(el[i]);}
      for(i=0;i<m.b.length;i+=3)if(map[m.b[i]]!==undefined&&map[m.b[i+1]]!==undefined)o.b.push(map[m.b[i]],map[m.b[i+1]]);
      o.n=idx.length;o.s=.34/Math.max(2.2,Math.min(m.r/100,7));return cache[key]=o;
    }
    var mc=[0,0,0];function mixC2(a,b,k){mc[0]=mix(a[0],b[0],k);mc[1]=mix(a[1],b[1],k);mc[2]=mix(a[2],b[2],k);return mc;}
    var tmp=new Float32Array(3*80);
    function drawMini(key,x,y,z,sc,a,b,hot){
      var m=mini(key),s=m.s*sc,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),i;if(sc<.004)return;
      for(i=0;i<m.n;i++){
        var u=m.x[i*3]*s,v=m.x[i*3+1]*s,w=m.x[i*3+2]*s,u2=u*ca-w*sa,w2=u*sa+w*ca,v2=v*cb-u2*sb,u3=v*sb+u2*cb;
        tmp[i*3]=x+u3;tmp[i*3+1]=y+v2;tmp[i*3+2]=z+w2;
        B.ball(x+u3,y+v2,z+w2,(ER[m.e[i]]||.4)*s*1.18,hot||EC[m.e[i]],.8);
      }
      for(i=0;i<m.b.length;i+=2){var p=m.b[i]*3,q=m.b[i+1]*3;R.rod(tmp[p],tmp[p+1],tmp[p+2],tmp[q],tmp[q+1],tmp[q+2],.13*s,EC.bond,.4);}
    }
    var spots=[];(function(){var q=rnd(913);for(var i=0;i<16;i++)spots.push([q(),q(),q(),q()]);})();
    FN.drawMini=drawMini;

    /* a point on the winding road between bricks: x drifts sideways inside the SC */
    function descend(x,y,seed){
      if(y>0||y<Y.sc)return x;
      var L=(-y)/PITCH,k=Math.floor(L),f=L-k,s=(k+seed)%2?1:-1;
      return x+s*.20*sin(f*PI);
    }
    var spread=small?1.45:2.3;

    /* where the lipid zoom happens: the gap under brick row 3 at x=0 */
    var GAPY=-.07-3*PITCH-PITCH/2;FN.GAPY=GAPY;
    var act={
      /* molecules travelling down: go 0..1 of the way to `to` */
      sink:function(p,t){
        if(p.mol===undefined||!p.mol||p.show<.02)return;
        var n=Math.max(3,Math.min(small?8:11,Math.floor(150/mini(p.mol).n)));
        for(var i=0;i<n;i++){
          var s=spots[i],u=sm(s[3]*.45,s[3]*.45+.55,p.go),x0=((i+.5)/n-.5)*2*spread+(s[0]-.5)*.3,target=mix(p.y0,p.y1,s[1]),y=mix(.62+s[2]*.5,target,u);
          var x=descend(x0+(p.tx===undefined?0:PX),y,i),bob=.05*sin(t*1.1+i*2.1);
          if(p.tx!==undefined)x=mix(x,PX+p.tx+(s[0]-.5)*(p.tw||.6),u); /* tx counts from the middle of the pore */
          drawMini(p.mol,x,y+bob*(1-.7*sm(.10,-.12,y)*sm(Y.sc-.25,Y.sc,y)),.24+s[2]*.10,p.show*sm(0,.2,p.show*(1+s[0])-.1*s[0]),t*.35+i,.4+i*.7,null);
        }
      },
      /* water held in the horny layer, and water escaping upward (TEWL) */
      water:function(p,t){
        var i,s,n=small?46:70,q;
        if(p.water>.01)for(i=0;i<n;i++){
          s=spots[i%16];var f=(i*.618)%1,on=sm(f*.75,f*.75+.25,p.water);if(on<.02)continue;
          var L=1+i%(SCN-1),x=((i*.381966)%1-.5)*2*(small?2.1:4.4),y=-.07-L*PITCH+PITCH/2;
          if(Math.abs(x-PX)<.7)continue;
          D.ball(x+.02*sin(t+i),y,.06+.03*s[2],.070*on,blue);
        }
        if(p.tewl>.01){q=(small?22:40)*p.tewl;for(i=0;i<q;i++){var part=Math.min(1,q-i);
          s=spots[i%16];var v=((t*.11*(1+s[0]*.6)+i*.6180339)%1),xx=((i*.7548)%1-.5)*2*(small?1.9:4.2),yy=mix(-3.4,1.35,v);
          if(Math.abs(xx-PX)<.7)continue;
          var rr=.075*sm(0,.12,v)*(1-sm(.82,1,v));D.ball(descend(xx,yy,i),yy,.18,rr*1.15*part,blueD);
        }}
      },
      /* lipid layers in one gap, seen up close. lip: how full, cer/cho/ffa: what fills it */
      lamella:function(p,t){
        if(p.lip<.01)return;
        var hw=small?.34:.62,sp=.0275,nx=Math.round(hw*2/sp),nz=small?2:3,i,k,w,half=PITCH*.5-.059,HR=.0112;
        for(k=0;k<nz;k++)for(i=0;i<nx;i++)for(w=0;w<2;w++){
          var id=i*2+w+k*7,h=((id*.7548)%1),type=(i+w+k)%3; /* 0 ceramide 1 cholesterol 2 fatty acid */
          var x=-hw+(i+.5)*sp+(k%2?sp/2:0),dir=w?1:-1,yh=GAPY+dir*(half-HR),ye=GAPY+dir*half*.06,z=.050-k*.028;
          /* whether this kind is being refilled eases over between beats, and so does the hole itself */
          var miss=sm(h,h+.10,p.gap),ok=mix(!p.onlyA||type===p.onlyA-1?1:0,!p.onlyB||type===p.onlyB-1?1:0,p.onlyT||0),back=ok*sm(h*.9,h*.9+.35,p.fill/Math.max(.2,p.gap)*.9),fill=1-miss*(1-back),s=p.lip*fill;
          if(s<.02)continue;
          var off=miss*(1-back)*.16,wob=p.mess*(((id*.37)%1)-.5)*.034+.0012*sin(t*1.6+id);
          var c=type===0?cerC:type===1?chol:ffa;
          yh+=off;ye+=off;
          B.ball(x+wob*.3,yh,z,HR*s,c,1);
          if(type===1)R.rod(x+wob*.3,yh,z,x+wob,mix(yh,ye,.74),z,.0062*s,c,.6);
          else{R.rod(x-.0045+wob*.3,yh,z,x-.006+wob,ye,z,.0027*s,tailC,.4);if(type===0)R.rod(x+.0045+wob*.3,yh,z,x+.006+wob,ye,z,.0027*s,tailC,.4);}
        }
      },
      /* hyaluronic acid chains of different length */
      ha:function(p,t){
        var i,k,x,y,z,px,py,pz;
        if(p.haL>.01){ /* long: a loose coil lying on the surface */
          var N=small?74:110,wL=small?1.7:3.0;
          for(i=0;i<N;i++){var u=i/(N-1);x=(u*2-1)*wL+.34*sin(u*31);y=.30+.15*sin(u*23+1)+.08*sin(t*.7+u*9)+(1-p.haL)*1.2;z=.02+.24*cos(u*27)-.05;
            B.ball(x,y,z,.068*p.haL,i%2?haC:haS,.75);if(i)R.rod(px,py,pz,x,y,z,.028*p.haL,haS,.4);px=x;py=y;pz=z;
            if(p.haW>.01&&i%2===0)D.ball(x+.13*sin(i*2.4),y+.12*cos(i*1.7),z+.12,.070*p.haW*p.haL,blue);}
        }
        if(p.haS>.01)for(k=0;k<(small?7:12);k++){ /* short pieces slip into the horny layer */
          var s=spots[k],u2=sm(s[3]*.4,s[3]*.4+.6,p.haG),x0=((k+.5)/(small?7:12)-.5)*2*(small?1.5:3.2),Yk=mix(.45+s[2]*.3,-.16-s[1]*1.0,u2);
          for(i=0;i<6;i++){x=descend(x0,Yk,k)+(i-2.5)*.10;y=Yk+.035*sin(i*1.9+t+k);z=.17;
            B.ball(x,y,z,.056*p.haS,i%2?haC:haS,.75);if(i)R.rod(px,py,pz,x,y,z,.024*p.haS,haS,.4);px=x;py=y;pz=z;
            if(p.haW>.01&&i%2)D.ball(x,y+.10,z+.04,.060*p.haW*Math.min(1,p.haS*3),blue);}
        }
        if(p.net>.01){ /* cross-linked mesh lying on top */
          var nx=small?8:14,ny=3,g=function(a,b){return [(a/(nx-1)*2-1)*(small?1.7:3.1)+.06*sin(b*3+a),.16+b*.21+.05*sin(a*2.1+b),.10+.10*sin(a*1.3+b*2)];};
          for(i=0;i<nx;i++)for(k=0;k<ny;k++){var a=g(i,k),b;B.ball(a[0],a[1],a[2],.062*p.net,k%2?haC:haS,.75);
            if(i<nx-1){b=g(i+1,k);R.rod(a[0],a[1],a[2],b[0],b[1],b[2],.026*p.net,haS,.4);}
            if(k<ny-1){b=g(i,k+1);R.rod(a[0],a[1],a[2],b[0],b[1],b[2],.018*p.net,cerC,.4);}
            if(p.haW>.01)D.ball(a[0]+.13,a[1]+.09,a[2]+.06,.068*p.haW*p.net,blue);}
        }
      },
      /* light: dashes fall, stop at the filter or go as deep as their wavelength lets them */
      uv:function(p,t){
        function ray(n,I,depth,col,rad,ph){
          if(I<.01)return;
          for(var i=0;i<n;i++){
            var x=((i+.5)/n-.5)*2*(small?1.7:4.2)+.12*sin(i*5+ph),stop=mix(depth-.5*spots[i%16][0],.16,p.shield),top=5.2;
            for(var k=0;k<3;k++){
              var v=((t*.32+k/3+spots[(i+3)%16][1]+ph)%1),y=mix(top,stop-1.05,v),y2=y+1.05;
              var a=Math.max(y,stop),b=Math.min(y2,top);if(b-a<.03)continue;var th=Math.min(1,(b-a)/.45);
              Q.rod(x+(a-stop)*.12,a,.24,x+(b-stop)*.12,b,.24,rad*2.1*I*th,col,.85*I*th);
            }
            if(p.shield>.3){var hv=((t*.9+i*.37)%1),hs=(p.shield-.3)/.7*sm(0,.18,hv);G.ball(x+.10*sin(i*3+t*3),.18+hv*.45,.26,.16*(.4+hv)*p.shield*I,C('#d98f6d'),.55*(1-hv)*hs*I);}
          }
        }
        ray(small?5:9,p.uvb,-3.6,C('#8d7bbd'),.030,0);
        ray(small?4:8,p.uva,-9.2,C('#6f80bb'),.040,.43);
      },
      filters:function(p,t){ /* filter molecules sitting inside the film */
        if(!p.filt||p.filtS<.02)return;
        var n=Math.max(4,Math.min(small?7:12,Math.floor(170/mini(p.filt).n))),i;
        for(i=0;i<n;i++){var s=spots[i];drawMini(p.filt,((i+.5)/n-.5)*2*(small?1.7:3.9),.20+.05*s[1]+(1-p.filtS)*.9,.16,p.filtS*.92,.3*sin(t*(p.uva+p.uvb>.1?5:1)+i)+i,.2*sin(t*2+i),null);}
      },
      pigment:function(p,t){
        if(p.mel<.01)return;
        var per=small?6:9,i,k;
        for(i=0;i<arms.length;i++)for(k=0;k<per;k++){
          var h=((i*7+k*3)*.6180339)%1,on=sm(h*.88,h*.88+.12,p.mel);if(on<.02)continue;
          var v=((t*.05+k/per+h)%1),P=arms[i],lim=mix(.55,1,p.xfer);on*=sm(0,.07,v)*(1-sm(.93,1,v));v*=lim;
          var f=v*(P.length-1),j=Math.min(P.length-2,Math.floor(f)),g=f-j,a=P[j],b=P[j+1];
          B.ball(mix(a[0],b[0],g),mix(a[1],b[1],g),mix(a[2],b[2],g)+.055,.036*on,dark,.6);
        }
        /* melanin already handed over: small caps in the cells above */
        var caps=small?34:64;for(i=0;i<caps;i++){var c=nuclei[(i*13+5)%nuclei.length];if(!c||c[1]>-2.3||Math.abs(c[0])>(small?2.1:5))continue;var hh=((i*.618)%1),o=sm(hh,hh+.2,p.xfer*p.mel*1.15);if(o<.02)continue;
          for(k=0;k<3;k++)B.ball(c[0]+(k-1)*.07,c[1]+c[3]*.92+.02*(k===1),-.01,.040*o,dark,.6);}
      },
      fibro:function(p,t){ /* the signal fibroblasts answer: new fibre pieces leave the cell */
        FB.forEach(function(f,i){
          B.ball(f[0],f[1]+.03,.20,.080*(1+.05*sin(t*1.3+i)*p.sig),C('#566975'),.45);
          if(p.sig>.02)for(var k=0;k<7;k++){var v=((t*.22+k/7+i*.13)%1),q=k*.9+i;B.ball(f[0]+cos(q)*(.2+v*.95),f[1]+sin(q)*(.12+v*.60),.22,.052*(1-v)*sm(0,.12,v)*p.sig,C('#efe4d4'),.6);}
        });
      },
      radicals:function(p,t){
        if(p.rad<.01)return;
        var n=small?16:26,i;for(i=0;i<n;i++){var s=spots[i%16],h=(i*.618)%1,x=((i*.381966)%1-.5)*2*(small?1.8:4),y=mix(-2.2,-9.2,(i*.7548)%1),alive=1-sm(h*.88,h*.88+.12,p.quench);
          var j=.10*alive;B.ball(x+j*sin(t*7+i*3),y+j*cos(t*6+i*5),.24,.070*p.rad*mix(.7,1,alive),mixC2(chol,C('#c4624a'),sm(.25,.75,alive)),.7);if(alive>.3)G.ball(x+j*sin(t*7+i*3),y+j*cos(t*6+i*5),.24,.19*p.rad*alive,C('#d98a70'),.34*(alive-.3)/.7);}
      },
      helix:function(p,t){ /* collagen: three chains, far too wide to enter */
        if(p.colS<.01)return;
        var N=small?52:84,L=small?3.1:5.6,i,k,y0=.52+(1-p.colS)*1.6+.05*sin(t),press=p.colP*(.20+.05*sin(t*2.2)),cols=[C('#efe6da'),C('#dcc3ab'),C('#c9a08a')],px=[],py=[],pz=[];
        y0-=press;
        for(i=0;i<N;i++)for(k=0;k<3;k++){
          var u=i/(N-1),a=u*L*3.4+k*2.0944+t*.25,x=(u-.5)*L+.0,y=y0+.155*cos(a)+.06*sin(u*5+t*.6),z=.16+.155*sin(a);
          B.ball(x,y,z,.088*p.colS,cols[k],.62);if(i)R.rod(px[k],py[k],pz[k],x,y,z,.050*p.colS,cols[k],.5);px[k]=x;py[k]=y;pz[k]=z;
        }
      },
      dna:function(p,t){ /* PDRN: DNA pieces, every link carries a negative charge */
        function piece(cx,cy,cz,L,s,ph,tilt){
          var N=Math.max(6,Math.round(L*8)),i,k,a,qx=[],qy=[],qz=[],ct=cos(tilt),st=sin(tilt);
          for(i=0;i<N;i++){
            var u=i/(N-1)-.5,P=[];
            for(k=0;k<2;k++){a=u*L*4.6+k*2.45+ph;var lx=u*L,ly=.16*cos(a),x=cx+(lx*ct-ly*st)*s,y=cy+(lx*st+ly*ct)*s,z=cz+.16*sin(a)*s;P.push([x,y,z]);
              B.ball(x,y,z,.058*s,k?C('#7d95ad'):C('#6f9a92'),1);if(i)R.rod(qx[k],qy[k],qz[k],x,y,z,.034*s,k?C('#7d95ad'):C('#6f9a92'),.5);qx[k]=x;qy[k]=y;qz[k]=z;}
            if(i%2===0)R.rod(P[0][0],P[0][1],P[0][2],P[1][0],P[1][1],P[1][2],.022*s,chol,.4);
          }
        }
        if(p.dnaS>.01){var n=small?2:4;for(var i=0;i<n;i++)piece(((i+.5)/n-.5)*2*(small?1.35:3.2),.46+.30*(i%2)+(1-p.dnaS)*1.5-p.dnaP*(.16+.04*sin(t*2+i)),.16,small?1.5:1.75,p.dnaS,t*.3+i,.12*sin(i*3+t*.4));}
        if(p.inj>.01){ /* the same molecule placed in the dermis by a needle */
          var down=sm(0,.5,p.inj),yy=mix(4.2,-7.1,down),nr=sm(0,.10,p.inj),nx=small?-.55:-1.2;
          R.rod(nx,yy,.34,nx,yy+9.5,.34,.055*nr,C('#c9ccce'),3);R.rod(nx,yy,.34,nx-.02,yy-.26,.34,.028*nr,C('#c9ccce'),3);
          var o=sm(.45,1,p.inj);for(var j=0;j<(small?4:6);j++){var q=j*1.13;piece(nx+cos(q)*(.4+o*1.1),-7.7+sin(q)*(.2+o*.85),.30,1.0,o*1.15,t*.4+j,q);}
        }
      },
      plug:function(p,t){ /* sebum in the pore; oil-soluble acid loosens it */
        if(p.plug<.01)return;
        var n=small?46:70,i,loose=p.loose;
        for(i=0;i<n;i++){var h=(i*.618)%1,v=i/n,y=mix(.05,-4.6,v),a=i*2.4,rr=poreR(y)*.62*Math.sqrt((i*.381)%1),gone=sm(h*.7,h*.7+.3,loose);
          B.ball(PX+cos(a)*rr*(1+gone*.5),y+gone*(1.0+h*1.6)*(y>-1.6?1:.5),-.02+Math.abs(sin(a))*-.14+.10,.125*p.plug*(1-.75*gone),C('#e6d8b2'),.55);}
      }
    };

    /* every number the story data may set; anything left out is 0 (collagen thickness defaults to 1) */
    var ZERO={film:0,filmH:.12,water:0,tewl:0,lip:0,gap:0,fill:0,mess:0,only:0,damage:0,swell:0,peel:0,red:0,thick:1,brk:0,sig:0,haL:0,haS:0,haG:0,haW:0,net:0,uva:0,uvb:0,shield:0,filtS:0,mel:0,xfer:0,rad:0,quench:0,colS:0,colP:0,dnaS:0,dnaP:0,inj:0,plug:0,loose:0,
      show:0,go:0,y0:-1,y1:-1.4,cx:0,show2:0,go2:0,y02:-1,y12:-1.4};
    var filmC=[1,1,1];
    return {hide:function(){mine.forEach(function(o){o.vis=false;});},ZERO:ZERO,W:W,PX:PX,stats:{tiles:tiles.length,cells:cells.length,fibres:NF},
      draw:function(p,t){
        mine.forEach(function(o){o.vis=true;});
        uni.uDamage.value=p.damage;uni.uPeel.value=p.peel;uni.uRed.value=p.red;uni.uThick.value=p.thick;uni.uBreak.value=p.brk;uni.uSwell.value=p.swell;
        filmItem.vis=p.film>.01;uni.uFlow.value=t;fu.uO.value=p.film;fu.uH.value=p.filmH;fu.uC.value.set(p.filmC[0],p.filmC[1],p.filmC[2]);
        act.water(p,t);act.lamella(p,t);act.ha(p,t);act.uv(p,t);act.filters(p,t);act.pigment(p,t);act.fibro(p,t);act.radicals(p,t);act.helix(p,t);act.dna(p,t);act.plug(p,t);
        act.sink(p,t);
        if(p.mol2)act.sink({mol:p.mol2,show:p.show2,go:p.go2,y0:p.y02,y1:p.y12,cx:.35},t+3);
      }
    };
  };
})();
