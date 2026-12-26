/* gl.js - the renderer: one studio light, soft contact-hardening shadows, ambient occlusion, refraction and a shallow focus.
   Heavy work happens once per frame at half resolution, so the full-size pass stays cheap enough for phones:
     1 depth from the light  2 half-size colour + depth  3 occlusion + shadow mask, smoothed  4 a blurred copy for focus
     5 the picture itself, straight to the canvas, reading 2-4.
   Moving things are plain arrays filled every frame, so any scroll position can be drawn directly and in reverse. */
(function(){
  'use strict';
  var FN=window.FN=window.FN||{};
  var T=window.THREE;
  if(!T)return;
  var LD=[-.47,.70,.54],ll=Math.hypot(LD[0],LD[1],LD[2]);LD=LD.map(function(v){return v/ll;});

  var HEAD=[
    'uniform vec3 uTint;uniform vec3 uGround;uniform sampler2D tMask;uniform sampler2D tSrc;uniform sampler2D tBlur;uniform vec2 uRes;uniform vec2 uMRes;uniform vec4 uLens;uniform float uPass;uniform float uWall;uniform float uTime;',
    'const vec3 LDIR=vec3('+LD.map(function(v){return v.toFixed(5);}).join(',')+');',
    'float sat(float x){return clamp(x,0.,1.);}',
    'float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}',
    'float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'vec3 dec(vec4 t){return t.rgb*t.rgb*2.;}',
    /* the room: a large soft box up left, a narrow one on the right, walls in the colour of the page */
    'vec3 env(vec3 d,float r){',
    '  float s=.05+r*.85;',
    '  vec3 c=mix(uGround*.42,mix(uGround,vec3(.96),.55)*.80,smoothstep(-.75,.85,d.y));',
    '  vec3 S=normalize(vec3(-.50,.70,.60)),X=normalize(cross(vec3(0.,1.,0.),S)),Y=cross(S,X);',
    '  float k=dot(d,S);vec2 q=abs(vec2(dot(d,X),dot(d,Y))/max(k,.08))/vec2(.50,.38);q*=q;q*=q;float e=sqrt(sqrt(q.x+q.y));',
    '  c+=vec3(1.,.975,.94)*(1.-smoothstep(1.-s*.7,1.+s*1.5,e))*smoothstep(0.,.25,k)*(2.6/(1.+r*r*9.));',
    '  vec3 S2=normalize(vec3(.92,.12,.30)),X2=normalize(cross(vec3(0.,1.,0.),S2));k=dot(d,S2);',
    '  c+=vec3(.90,.95,1.)*(1.-smoothstep(.10,.10+s,abs(dot(d,X2))/max(k,.08)))*smoothstep(.05,.5,k)*(1.-smoothstep(.45,1.,abs(d.y)))*(.75/(1.+r*r*5.));',
    '  return c;}',
    /* occlusion (x) and shadow (y), brought up from half size without bleeding across depth steps */
    'vec2 mask(){',
    '  vec2 p=gl_FragCoord.xy/uRes*uMRes-.5,f=fract(p);ivec2 i=ivec2(floor(p)),m=ivec2(uMRes)-1;float d=1./gl_FragCoord.w,w=0.;vec2 s=vec2(0.);',
    '  for(int a=0;a<4;a++){ivec2 o=ivec2(a&1,a>>1);vec4 t=texelFetch(tMask,clamp(i+o,ivec2(0),m),0);float z=(t.z+t.w/255.)*uLens.w;',
    '    vec2 b=mix(1.-f,f,vec2(o));float q=b.x*b.y/(1.+pow(abs(z-d)*uLens.z,2.))+1e-5;s+=t.xy*q;w+=q;}',
    '  return s/w;}',
    /* surface light. sss: how far light creeps under the surface, gloss 0..1 */
    'vec3 shade(vec3 c,vec3 N,vec3 V,float rough,float sss,vec2 m){',
    '  float nl=dot(N,LDIR),nv=sat(dot(N,V));',
    '  vec3 w=vec3(.06)+vec3(.46,.31,.26)*sss;vec3 dif=clamp((nl+w)/((1.+w)*(1.+w)),0.,1.);',
    '  vec3 sh=mix(vec3(m.y),pow(vec3(m.y),vec3(.62,.84,.92)),sat(sss*1.4));',
    '  vec3 sky=mix(vec3(.965,.965,.975),uGround,.30),low=uGround*uGround*.55+uGround*.16;',
    '  vec3 amb=mix(low,sky,N.y*.5+.5)*.47+vec3(.075,.073,.07)*sat(N.z);',
    '  vec3 ab=max(vec3(m.x),((m.x*(2.0404*c-.3324)+(-4.7951*c+.6417))*m.x+(2.7552*c+.6903))*m.x);',
    '  float thru=pow(sat(dot(-V,normalize(LDIR+N*.45))*.5+.5),4.)*sss*.35;',
    '  vec3 o=c*(dif*sh*1.86*vec3(1.,.98,.955)+amb*ab+thru*c);',
    '  float F=.04+(1.-rough*.75)*.72*pow(1.-nv,5.);',
    '  o=mix(vec3(dot(o,vec3(.2126,.7152,.0722))),o,.80);',
    '  o+=env(reflect(-V,N),rough)*F*mix(.25,1.,m.x*m.x)*mix(.45,1.,m.y);',
    '  return o;}',
    /* highlights roll off to white instead of clipping */
    'vec3 disp(vec3 c){float p=max(c.r,max(c.g,c.b));if(p>.74){float n=1.-.0676/(p-.74+.26);c*=n/p;c=mix(c,vec3(n),1.-1./(.16*(p-n)+1.));}return pow(clamp(c,0.,1.),vec3(1./2.2));}',
    'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}',
    'vec4 finish(vec3 c){',
    '  if(uPass<.5)return vec4(sqrt(clamp(c*.5,0.,1.)),1.);',
    '  float k=sat((1./gl_FragCoord.w-uLens.x)*uLens.y);',
    '  if(k>.02){vec2 u=gl_FragCoord.xy/uRes;c=mix(c,dec(texture2D(tBlur,u)),smoothstep(.02,.62,k));}',
    '  return vec4(disp(c)+(ign(gl_FragCoord.xy)-.5)/255.,1.);}'
  ].join('\n');
  FN.GLSL=HEAD;

  var lin={};
  /* '#rrggbb' -> [r,g,b] in linear light, cached */
  FN.col=function(h){
    if(lin[h])return lin[h];
    var n=parseInt(h.slice(1),16),f=function(v){return Math.pow(v/255,2.2);};
    return lin[h]=[f(n>>16&255),f(n>>8&255),f(n&255)];
  };

  /* icosphere with shared vertices */
  FN.ico=function(det){
    var g=new T.IcosahedronGeometry(1,det),a=g.attributes.position.array,map={},p=[],ix=[],i,k;
    for(i=0;i<a.length;i+=3){k=Math.round(a[i]*2e3)+'_'+Math.round(a[i+1]*2e3)+'_'+Math.round(a[i+2]*2e3);if(map[k]===undefined){map[k]=p.length/3;p.push(a[i],a[i+1],a[i+2]);}ix.push(map[k]);}
    return {p:p,n:p.slice(),i:ix};
  };
  /* rounded rod: |y|>.5 means "this many radii past the end" */
  function capsule(sides,rings){
    var p=[],n=[],ix=[],row=[],i,j,a,k;
    for(i=0;i<=rings;i++){a=-Math.PI/2+i/rings*Math.PI/2;row.push([Math.cos(a),-(.5-Math.sin(a)*10),Math.sin(a)]);}
    for(i=0;i<=rings;i++){a=i/rings*Math.PI/2;row.push([Math.cos(a),.5+Math.sin(a)*10,Math.sin(a)]);}
    for(i=0;i<row.length;i++)for(j=0;j<=sides;j++){a=j/sides*Math.PI*2;p.push(Math.cos(a)*row[i][0],row[i][1],Math.sin(a)*row[i][0]);n.push(Math.cos(a)*row[i][0],row[i][2],Math.sin(a)*row[i][0]);
      if(i<row.length-1&&j<sides){k=i*(sides+1)+j;ix.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2);}}
    return {p:p,n:n,i:ix};
  }

  /* a turned shape, drawn like a rod: the profile runs from the first point to the second, radius by radius.
     prof is [radius, how far along the axis 0..1, hard]. Radii are in the instance's radius and the axis in its
     length, so one profile serves every size. A hard point splits the normal, and that split is what gives a rim
     its edge; the points around it stay smooth. asp is the length over radius the normals are drawn for, so a
     piece should be used near the proportion it was turned at. */
  function lathe(prof,sides,asp){
    var p=[],n=[],ix=[],bands=prof.length-1,bn=[],i,j,e,k,a;
    for(i=0;i<bands;i++){
      var dr=prof[i+1][0]-prof[i][0],dy=(prof[i+1][1]-prof[i][1])*asp,l=Math.hypot(dy,dr)||1;
      bn.push([dy/l,-dr/l]);
    }
    for(i=0;i<bands;i++){
      for(e=0;e<2;e++){
        var pt=prof[i+e],nn=[bn[i][0],bn[i][1]],o=null;
        if(e===0){if(i>0&&!prof[i][2])o=bn[i-1];}else{if(i<bands-1&&!prof[i+1][2])o=bn[i+1];}
        if(o){nn[0]+=o[0];nn[1]+=o[1];var m=Math.hypot(nn[0],nn[1])||1;nn[0]/=m;nn[1]/=m;}
        for(j=0;j<=sides;j++){a=j/sides*Math.PI*2;
          p.push(Math.cos(a)*pt[0],pt[1]-.5,Math.sin(a)*pt[0]);
          n.push(Math.cos(a)*nn[0],nn[1],Math.sin(a)*nn[0]);}
      }
      k=i*2*(sides+1);
      for(j=0;j<sides;j++)ix.push(k+j,k+j+sides+1,k+j+1,k+j+1,k+j+sides+1,k+j+sides+2);
    }
    return {p:p,n:n,i:ix};
  }
  /* the five turned pieces every container here is built from. h marks the points that stay sharp. */
  var h=1;
  FN.TURN={
    /* a plain cylinder: flat faces, a chamfer so the rim catches light instead of going white */
    cyl:[[0,0,h],[.93,0,h],[1,.028,h],[1,.972,h],[.93,1,h],[0,1,h]],
    /* a bottle: straight wall, a shoulder that rolls over, a neck */
    shld:[[0,0,h],[.93,0,h],[1,.03,h],[1,.50],[.97,.60],[.80,.70],[.56,.775],[.44,.83,h],[.44,.97,h],[.37,1,h],[0,1,h]],
    /* a truncated cone: pump bodies, tapered jars, cone caps */
    cone:[[0,0,h],[.93,0,h],[1,.03,h],[.60,.97,h],[.55,1,h],[0,1,h]],
    /* a wall that closes in a dome: roll-on heads, ampoule tops, soft caps */
    dome:[[0,0,h],[.93,0,h],[1,.03,h],[1,.46],[.95,.62],[.82,.76],[.60,.89],[.33,.97],[0,1]],
    /* a low jar: the bottom edge is turned round, the top rim stays sharp */
    tub:[[0,0,h],[.74,0,h],[.90,.035],[.98,.085],[1,.16,h],[1,.93,h],[.95,.985,h],[.80,1,h],[0,1,h]],
    /* a drum that closes in by a tenth over its height: a double-wall jar has no straight wall at all */
    drum:[[0,0,h],[.86,0,h],[1,.035,h],[.90,.965,h],[.84,1,h],[0,1,h]],
    /* a cap whose top is turned round, like a pebble */
    crown:[[0,0,h],[.93,0,h],[1,.05,h],[1,.52],[.96,.70],[.86,.84],[.64,.94],[.34,.99],[0,1]]
  };

  var VB='attribute vec4 iA;attribute vec4 iB;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec4 vS;\n',
    VBALL=VB+'void main(){vec3 w=position*iA.w+iA.xyz;vW=w;vN=normal;vC=iB;vS=iA;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    VROD=VB.replace('attribute vec4 iB;','attribute vec4 iB;attribute vec3 iC;')+[
      'void main(){',
      ' vec3 d=iC-iA.xyz;float l=max(length(d),1e-5);vec3 y=d/l;',
      ' vec3 x=normalize(abs(y.y)<.95?cross(vec3(0.,1.,0.),y):cross(vec3(1.,0.,0.),y));vec3 z=cross(x,y);',
      ' float e=clamp(position.y,-.5,.5),k=(position.y-e)/10.;',
      ' vec3 w=iA.xyz+x*position.x*iA.w+y*((e+.5)*l+k*iA.w)+z*position.z*iA.w;',
      ' vW=w;vN=x*normal.x+y*normal.y+z*normal.z;vC=iB;vS=vec4(e+.5,l,iA.w,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}'].join('\n'),
    VARY='varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec4 vS;\n',
    /* gloss in vC.a: 0 chalk, 1 polished; 3 = metal */
    FSOLID=VARY+HEAD+[
      '\nvoid main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec2 m=mask();vec3 c;',
      ' if(vC.a>2.5){c=env(reflect(-V,N),.22)*vC.rgb*mix(.4,1.,m.x)*mix(.6,1.,m.y);}',
      ' else c=shade(vC.rgb,N,V,mix(.78,.26,sat(vC.a)),.16,m);',
      ' gl_FragColor=finish(c);}'].join('\n'),
    /* a clear drop: the ray bends going in, bends again going out, and picks up whatever it then points at */
    FDROP=VARY+HEAD+[
      '\nuniform mat4 projectionMatrix;uniform float uDrop;',
      'vec3 look(vec3 p){vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);vec2 u=q.xy/q.w*.5+.5;return mix(dec(texture2D(tSrc,clamp(u,.002,.998))),dec(texture2D(tBlur,clamp(u,.002,.998))),.55);}',
      'void main(){vec3 N=normalize(vN),I=normalize(vW-cameraPosition);float R=vS.w,nv=sat(-dot(N,I));',
      ' vec3 r1=refract(I,N,1./1.33);float ch=-2.*dot(r1,N)*R;vec3 p2=vW+r1*ch,n2=(p2-vS.xyz)/R;vec3 r2=refract(r1,-n2,1.33);if(dot(r2,r2)<.1)r2=reflect(r1,-n2);',
      ' vec3 bg=mix(look(p2+r2*(R*2.2+uDrop)),env(r2,.30)*.92,smoothstep(.02,.42,1.-dot(r2,I))*.80);',
      ' vec3 ab=exp(-(vec3(1.)-vC.rgb)*(ch/R)*.13);',
      ' float F=.02+.98*pow(1.-nv,5.);',
      /* light focused on the far side of the drop */
      ' float ca=pow(sat(dot(n2,-LDIR)),3.)*nv;',
      ' vec3 c=bg*ab*(1.-F)*mix(.80,1.06,nv)+ca*vec3(1.,.98,.95)*.42+env(reflect(I,N),.05)*F*.9;',
      ' vec3 S=reflect(I,N);c+=smoothstep(.955,.985,dot(S,LDIR))*.85;',
      ' gl_FragColor=finish(c);}'].join('\n'),
    /* a beam of light: brightest through its middle, no edge */
    FBEAM=VARY+HEAD+[
      '\nvoid main(){vec3 V=normalize(cameraPosition-vW);float a=pow(sat(abs(dot(normalize(vN),V))),2.4);',
      ' if(vS.w<.0001)a*=smoothstep(0.,.55,vS.x)*smoothstep(1.02,.80,vS.x);gl_FragColor=vec4(disp(vC.rgb),a*vC.a);}'].join('\n'),
    FNONE='void main(){gl_FragColor=vec4(1.);}',
    /* a clear ball lets light through its middle: only the rim leaves a shadow */
    FRING=VARY+'void main(){if(dot(normalize(vN),vec3('+LD.map(function(v){return v.toFixed(4);}).join(',')+'))>.62)discard;gl_FragColor=vec4(1.);}';

  function Pool(gl,geo,max,kind){
    var rods=kind==='rod'||kind==='beam',g=this.geo=new T.InstancedBufferGeometry(),F=function(a,n){return new T.Float32BufferAttribute(a,n);};
    g.setIndex(geo.i);g.setAttribute('position',F(geo.p,3));g.setAttribute('normal',F(geo.n,3));
    this.max=max;this.n=0;
    this.a=new Float32Array(max*4);this.b=new Float32Array(max*4);
    this.A=new T.InstancedBufferAttribute(this.a,4).setUsage(T.DynamicDrawUsage);
    this.B=new T.InstancedBufferAttribute(this.b,4).setUsage(T.DynamicDrawUsage);
    g.setAttribute('iA',this.A);g.setAttribute('iB',this.B);
    if(rods){this.c=new Float32Array(max*3);this.C=new T.InstancedBufferAttribute(this.c,3).setUsage(T.DynamicDrawUsage);g.setAttribute('iC',this.C);}
    g.instanceCount=0;
    var vs=rods?VROD:VBALL,soft=kind==='beam'||kind==='glow';
    var mat=new T.ShaderMaterial({uniforms:gl.uni,vertexShader:vs,fragmentShader:kind==='drop'?FDROP.replace('uniform mat4 projectionMatrix;','uniform mat4 uPV;').replace('projectionMatrix*viewMatrix*vec4(p,1.)','uPV*vec4(p,1.)'):soft?FBEAM:FSOLID,transparent:soft,depthWrite:!soft});
    this.mesh=new T.Mesh(g,mat);
    gl.add(this.mesh,{glass:kind==='drop'||soft,shadow:soft?null:new T.ShaderMaterial({uniforms:{},vertexShader:vs,fragmentShader:kind==='drop'?FRING:FNONE,colorWrite:false}),order:soft?9:kind==='drop'?4:0});
  }
  Pool.prototype.reset=function(){this.n=0;};
  /* sphere: centre, radius, linear colour, gloss */
  Pool.prototype.ball=function(x,y,z,r,c,g,k){
    if(r<.0003||this.n>=this.max)return;
    var i=this.n++*4,a=this.a,b=this.b;k=k===undefined?1:k;
    a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=r;b[i]=c[0]*k;b[i+1]=c[1]*k;b[i+2]=c[2]*k;b[i+3]=g===undefined?.7:g;
  };
  Pool.prototype.rod=function(x,y,z,x2,y2,z2,r,c,g){
    if(r<.0002||this.n>=this.max)return;
    var n=this.n++,i=n*4,j=n*3,a=this.a,b=this.b,e=this.c;
    a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=r;b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2];b[i+3]=g===undefined?.5:g;e[j]=x2;e[j+1]=y2;e[j+2]=z2;
  };
  Pool.prototype.flush=function(){
    var n=this.n;this.geo.instanceCount=n;this.on=n>0;if(!n)return;
    [[this.A,4],[this.B,4],[this.C,3]].forEach(function(p){
      if(!p[0])return;p[0].clearUpdateRanges();p[0].addUpdateRange(0,n*p[1]);p[0].needsUpdate=true;
    });
  };

  var VFS='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  /* occlusion + shadow at half size */
  var FMASK=['varying vec2 vU;uniform sampler2D tDepth;uniform sampler2D tShadow;uniform mat4 uIP;uniform mat4 uCW;uniform mat4 uLVP;uniform vec2 uMRes;uniform vec4 uA;uniform vec4 uS;',
    'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}',
    'vec3 vp(vec2 u){vec4 p=uIP*vec4(u*2.-1.,texture2D(tDepth,u).r*2.-1.,1.);return p.xyz/p.w;}',
    'void main(){vec2 px=1./uMRes;vec3 P=vp(vU);',
    ' vec3 l=vp(vU-vec2(px.x,0.)),r=vp(vU+vec2(px.x,0.)),d=vp(vU-vec2(0.,px.y)),u=vp(vU+vec2(0.,px.y));',
    ' vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(d.z-P.z)<abs(u.z-P.z)?P-d:u-P;vec3 N=normalize(cross(dx,dy));',
    ' float ph=ign(gl_FragCoord.xy)*6.2832,R=uA.x,rs=R*uA.y/(-P.z),occ=0.;',
    ' for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float a=float(i)*2.39996+ph,q=mix(.08,1.,f*f)*rs;vec2 o=vec2(cos(a),sin(a))*q;o.x*=px.x/px.y;',
    '  vec3 v=vp(vU+o)-P;float vv=dot(v,v),vn=dot(v,N)-uA.z;occ+=max(vn,0.)/(vv+uA.z*uA.z*6.+R*R*.004)*sqrt(vv)*smoothstep(1.,.25,sqrt(vv)/(R*1.5));}',
    ' float ao=pow(clamp(1.-occ*uA.w/10.,0.,1.),1.35);',
    /* contact-hardening shadow: look for what blocks the light, then widen with its distance */
    ' vec4 w=uCW*vec4(P+N*uS.x,1.);vec4 s=uLVP*w;vec3 q3=s.xyz/s.w*.5+.5;float sh=1.;',
    ' if(q3.x>.0&&q3.x<1.&&q3.y>.0&&q3.y<1.&&q3.z<1.){',
    '  float zb=0.,nb=0.;for(int i=0;i<9;i++){float a=float(i)*2.39996+ph,q=sqrt((float(i)+.5)/9.);float z=texture2D(tShadow,q3.xy+vec2(cos(a),sin(a)*uS.w)*q*uS.y*7.).r;if(z<q3.z-uS.z){zb+=z;nb+=1.;}}',
    '  if(nb>.5){zb/=nb;float pen=clamp((q3.z-zb)*9.,.55,7.)*uS.y;sh=0.;',
    '   for(int i=0;i<18;i++){float a=float(i)*2.39996+ph*1.7,q=sqrt((float(i)+.5)/18.);float z=texture2D(tShadow,q3.xy+vec2(cos(a),sin(a)*uS.w)*q*pen).r;sh+=step(q3.z-uS.z*(1.+q*pen/uS.y),z);}sh/=18.;}}',
    ' float dz=clamp(-P.z/uCWfar,0.,.999);float b=floor(dz*255.);gl_FragColor=vec4(ao,sh,b/255.,dz*255.-b);}'].join('\n').replace('uniform vec4 uS;','uniform vec4 uS;uniform float uCWfar;');
  var FSMOOTH=['varying vec2 vU;uniform sampler2D tIn;uniform vec2 uStep;uniform float uK;',
    'void main(){vec4 c=texture2D(tIn,vU);float z=c.z+c.w/255.,w=.22;vec2 s=c.xy*w;',
    ' for(int i=1;i<4;i++){float g=i==1?.19:i==2?.12:.06;for(int j=0;j<2;j++){vec4 t=texture2D(tIn,vU+uStep*(j==0?float(i):-float(i))*1.0);float q=g/(1.+pow(abs(t.z+t.w/255.-z)*uK,2.));s+=t.xy*q;w+=q;}}',
    ' gl_FragColor=vec4(s/w,c.zw);}'].join('\n');
  var FBLUR=['varying vec2 vU;uniform sampler2D tIn;uniform vec2 uStep;',
    'void main(){vec4 s=texture2D(tIn,vU)*.1964;s+=(texture2D(tIn,vU+uStep*1.41)+texture2D(tIn,vU-uStep*1.41))*.2969;s+=(texture2D(tIn,vU+uStep*3.29)+texture2D(tIn,vU-uStep*3.29))*.0945;s+=(texture2D(tIn,vU+uStep*5.18)+texture2D(tIn,vU-uStep*5.18))*.0104;gl_FragColor=s;}'].join('\n');

  FN.createGL=function(canvas){
    var r;
    try{r=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false});}
    catch(e){return null;}
    var gl={},touch=matchMedia('(pointer:coarse)').matches,V3=T.Vector3,V4=T.Vector4,V2=T.Vector2;
    r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=true;r.info.autoReset=false;
    gl.small=Math.min(innerWidth,innerHeight)<700;gl.r=r;gl.touch=touch;
    var uni=gl.uni={uTint:{value:new V3(.955,.942,.918)},uGround:{value:new V3(1,1,1)},tMask:{value:null},tSrc:{value:null},tBlur:{value:null},uRes:{value:new V2(1,1)},uMRes:{value:new V2(1,1)},uLens:{value:new V4(1,0,1,90)},uPass:{value:1},uTime:{value:0},uDrop:{value:.3},uPV:{value:new T.Matrix4()}};
    gl.scene=new T.Scene();gl.cam=new T.PerspectiveCamera(28,1,.08,90);
    var FAR=90,items=[];
    /* every drawable knows how it is drawn, how it blocks light, and whether it is clear (left out of what clear things see) */
    gl.add=function(mesh,o){mesh.frustumCulled=!!o.cull;mesh.renderOrder=o.order||0;items.push({m:mesh,main:mesh.material,shadow:o.shadow,glass:!!o.glass,pool:null});if(!o.child)gl.scene.add(mesh);return mesh;};
    function pool(geo,max,kind){var p=new Pool(gl,geo,max,kind);items[items.length-1].pool=p;return p;}
    gl.atoms=pool(FN.ico(gl.small?5:6),300,'ball');
    gl.beads=pool(FN.ico(gl.small?2:3),1600,'ball');
    gl.rods=pool(capsule(gl.small?8:12,3),1400,'rod');
    gl.drops=pool(FN.ico(gl.small?4:5),260,'drop');
    gl.beams=pool(capsule(12,2),120,'beam');
    gl.glows=pool(FN.ico(3),120,'glow');
    /* turned pieces: the containers on the landing are built from these, so their rims stay sharp */
    var TS=gl.small?16:24,TU=FN.TURN;gl.turn={};
    gl.turn.cyl=pool(lathe(TU.cyl,TS,3),820,'rod');
    gl.turn.shld=pool(lathe(TU.shld,TS,4.8),220,'rod');
    gl.turn.cone=pool(lathe(TU.cone,TS,3.4),200,'rod');
    /* the same taper turned for a squat piece: a tube's shoulder is wide and short */
    gl.turn.shoulder=pool(lathe(TU.cone,TS,1.2),200,'rod');
    gl.turn.dome=pool(lathe(TU.dome,TS,3.2),180,'rod');
    gl.turn.tub=pool(lathe(TU.tub,TS,1.3),200,'rod');
    gl.turn.drum=pool(lathe(TU.drum,TS,1.1),200,'rod');
    gl.turn.crown=pool(lathe(TU.crown,TS,1.0),180,'rod');
    var pools=[gl.atoms,gl.beads,gl.rods,gl.drops,gl.beams,gl.glows,gl.turn.cyl,gl.turn.shld,
      gl.turn.cone,gl.turn.shoulder,gl.turn.dome,gl.turn.tub,gl.turn.drum,gl.turn.crown];

    /* the wall behind everything: catches the shadow of what floats in front of it */
    var wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute([-60,-60,0,60,-60,0,60,60,0,-60,60,0],3));wg.setIndex([0,1,2,0,2,3]);
    uni.uWall={value:-4.6};
    gl.add(new T.Mesh(wg,new T.ShaderMaterial({uniforms:uni,vertexShader:'uniform float uWall;varying vec3 vW;void main(){vW=position+vec3(0.,0.,uWall);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
      fragmentShader:'varying vec3 vW;\n'+HEAD+'\nvoid main(){vec2 m=mask();vec2 u=gl_FragCoord.xy/uRes;float f=1.035-.11*length(u-vec2(.34,.74));vec3 s=mix(uGround*uGround*.80+uGround*.10,uGround,mix(.50,1.,m.y));vec3 c=s*f*mix(.90,1.,m.x);gl_FragColor=uPass<.5?finish(c):vec4(disp(c)+(ign(gl_FragCoord.xy)+ign(gl_FragCoord.yx+17.)-1.)/255.,1.);}'})),{shadow:null,order:2});

    /* glass panes: the caption card and the labels are slabs of clear glass lying on the picture. A pane is a rounded box with a curved
       bevel; the view ray is refracted at that surface and picks up the picture where it lands, sharp at the rim and frosted behind text.
       Whatever a pane covers is masked out first, so the scene under it costs nothing. */
    var PN=8,pb=new T.InstancedBufferGeometry(),pA=new T.InstancedBufferAttribute(new Float32Array(PN*4),4).setUsage(T.DynamicDrawUsage),pB=new T.InstancedBufferAttribute(new Float32Array(PN*4),4).setUsage(T.DynamicDrawUsage),panes=0;
    pb.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));pb.setIndex([0,1,2,0,2,3]);pb.setAttribute('iA',pA);pb.setAttribute('iB',pB);pb.instanceCount=0;
    var VP='attribute vec4 iA;attribute vec4 iB;uniform vec2 uRes;varying vec2 vP;varying vec4 vA;varying vec4 vB;void main(){vec2 p=position.xy*(iA.zw+PAD*iB.w);vP=p;vA=iA;vB=iB;gl_Position=vec4((iA.xy+p)/uRes*2.-1.,-.999,1.);}',
      SDF='varying vec2 vP;varying vec4 vA;varying vec4 vB;float box(vec2 p){vec2 q=abs(p)-vA.zw+vB.x;return length(max(q,0.))+min(max(q.x,q.y),0.)-vB.x;}\n';
    var pMask=gl.add(new T.Mesh(pb,new T.ShaderMaterial({uniforms:uni,vertexShader:VP.replace('PAD','0.'),fragmentShader:SDF+'void main(){if(vB.z<.99||box(vP)>-1.5)discard;gl_FragColor=vec4(1.);}',colorWrite:false})),{shadow:null,glass:true,order:-10}),
      pGlass=gl.add(new T.Mesh(pb,new T.ShaderMaterial({uniforms:uni,vertexShader:VP.replace('PAD','40.'),transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,fragmentShader:SDF+HEAD+[
      '\nvoid main(){float d=box(vP),k=vB.w,cov=clamp(.5-d,0.,1.)*vB.z,sh=.17*smoothstep(26.*k,-6.*k,box(vP+vec2(0.,9.*k)))*vB.z*(1.-cov);',
      ' if(cov<.004){gl_FragColor=vec4(vec3(.13,.11,.10)*sh,sh);return;}',
      ' float R=vB.x,bev=min(R,16.*k),x=clamp(-d/bev,0.,1.),i=1.-x,z=sqrt(max(1.-i*i,0.));vec2 q=abs(vP)-vA.zw+R,n=(q.x>0.&&q.y>0.?normalize(q):q.x>q.y?vec2(1.,0.):vec2(0.,1.))*sign(vP);',
      ' vec3 N=normalize(vec3(n*i/max(z,.12),1.)),r=refract(vec3(0.,0.,-1.),N,1./1.5);vec2 p=gl_FragCoord.xy+r.xy/max(-r.z,.2)*(z*bev+bev*.9),u=p/uRes;',
      ' vec3 f=dec(texture2D(tBlur,u));for(int j=0;j<7;j++){float a=float(j)*2.39996,s=sqrt((float(j)+.6)/7.)*15.*k;f+=dec(texture2D(tBlur,(p+vec2(cos(a),sin(a))*s)/uRes));}f/=8.;',
      ' vec3 c=mix(dec(texture2D(tSrc,u)),f,smoothstep(.10,.85,x));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.18);',
      ' c=mix(c,uTint,vB.y*mix(.42,1.,smoothstep(.0,.9,x)));',
      ' vec2 L=normalize(LDIR.xy);float e=dot(n,L),rim=smoothstep(2.4*k,.4*k,-d);',
      ' c+=rim*(.10+.75*pow(max(e,0.),1.6)+.34*pow(max(-e,0.),2.4));c*=1.-.10*(1.-rim)*pow(i,3.)*max(-e,0.);',
      ' gl_FragColor=vec4((disp(c)+(ign(gl_FragCoord.xy)-.5)/255.)*cov+vec3(.13,.11,.10)*sh,cov+sh);}'].join('\n')})),{shadow:null,glass:true,order:100});
    var pI=items.slice(-2);pI.forEach(function(o){o.vis=false;});
    /* css pixels from the top left of the canvas; tint 0 clear .. 1 paper */
    gl.tint=function(r,g,b){uni.uTint.value.set(r,g,b);};
    /* a page opened straight into dark mode never passes through the toggle, so take the night tint here */
    if(FN.theme&&FN.theme.now()==='dark')gl.tint(.145,.138,.158);
    gl.pane=function(x,y,w,h,r,tint,a){
      if(panes>=PN||a<.02||w<2)return;var i=panes++*4,k=gl.dpr,A=pA.array,B=pB.array;
      A[i]=(x+w/2)*k;A[i+1]=(gl.h-y-h/2)*k;A[i+2]=w/2*k;A[i+3]=h/2*k;B[i]=Math.min(r,h/2,w/2)*k;B[i+1]=tint;B[i+2]=a;B[i+3]=k;
    };

    /* passes */
    var quad=new T.Mesh(new T.BufferGeometry(),null),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
    quad.geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));quad.frustumCulled=false;qs.add(quad);
    function fs(f,u){return new T.ShaderMaterial({uniforms:u,vertexShader:VFS,fragmentShader:f,depthTest:false,depthWrite:false});}
    var N=T.NearestFilter,LN=T.LinearFilter,SM=gl.small?1024:2048,lcam=new T.OrthographicCamera(-1,1,1,-1,.1,60),LV=new V3(LD[0],LD[1],LD[2]);
    function target(w,h,f,depth){var t=new T.WebGLRenderTarget(w,h,{minFilter:f,magFilter:f,depthBuffer:!!depth,generateMipmaps:false});if(depth){t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);t.depthTexture.minFilter=t.depthTexture.magFilter=N;}return t;}
    var sRT=target(SM,SM,N,true),src=null,ma=null,mb=null,ba=null,bb=null;
    var uM={tDepth:{value:null},tShadow:{value:sRT.depthTexture},uIP:{value:new T.Matrix4()},uCW:{value:new T.Matrix4()},uLVP:{value:new T.Matrix4()},uMRes:{value:new V2(1,1)},uA:{value:new V4()},uS:{value:new V4()},uCWfar:{value:FAR}},
      uSm={tIn:{value:null},uStep:{value:new V2()},uK:{value:100}},uB={tIn:{value:null},uStep:{value:new V2()}},mMask=fs(FMASK,uM),mSm=fs(FSMOOTH,uSm),mBl=fs(FBLUR,uB);
    function pass(mat,to){quad.material=mat;r.setRenderTarget(to);r.render(qs,qc);}

    gl.dpr=Math.min(devicePixelRatio||1,gl.small?1.6:1.75);gl.w=0;gl.h=0;gl.cy=.40;gl.fk=.46;gl.lensAdd=0;gl.lensSoft=1;gl.wallFar=0; /* centre and height of the free area between title and card, as shares of the canvas */
    gl.resize=function(w,h){
      gl.w=w;gl.h=h;r.setPixelRatio(gl.dpr);r.setSize(w,h,false);gl.portrait=w/h<.9||w<900;gl.cam.aspect=w/h;
      /* subject sits above the caption card on phones and right of it on wide screens */
      if(gl.portrait)gl.cam.setViewOffset(w,h,0,h*(.5-gl.cy),w,h);else gl.cam.setViewOffset(w,h,-w*.17,h*.0,w,h);
      gl.cam.updateProjectionMatrix();
      var W=Math.floor(w*gl.dpr),H=Math.floor(h*gl.dpr),w2=Math.ceil(W*.5),h2=Math.ceil(H*.5),w4=Math.ceil(W*.25),h4=Math.ceil(H*.25);
      uni.uRes.value.set(W,H);uni.uMRes.value.set(w2,h2);uM.uMRes.value.set(w2,h2);
      [src,ma,mb,ba,bb].forEach(function(t){if(t){if(t.depthTexture)t.depthTexture.dispose();t.dispose();}});
      src=target(w2,h2,LN,true);ma=target(w2,h2,N);mb=target(w2,h2,N);ba=target(w4,h4,LN);bb=target(w4,h4,LN);
      uni.tMask.value=ma.texture;uni.tSrc.value=src.texture;uni.tBlur.value=bb.texture;uM.tDepth.value=src.depthTexture;gl.fresh=2;
    };
    var clear=new T.Color();
    gl.ground=function(c){uni.uGround.value.set(c[0],c[1],c[2]);clear.setRGB(Math.pow(c[0],1/2.2),Math.pow(c[1],1/2.2),Math.pow(c[2],1/2.2),T.LinearSRGBColorSpace);r.setClearColor(clear,1);};
    gl.begin=function(){panes=0;pools.forEach(function(p){p.reset();});};
    var tan=Math.tan(14*Math.PI/180),cur={x:0,y:0,V:9,d:18},vx=new V3(),vy=new V3(),ctr=new V3();
    /* camera: look at (x,y,0) so that V world units fill the height */
    gl.view=function(x,y,V,yaw,pitch,z){
      var d=V/(2*tan),cp=Math.cos(pitch);cur.x=x;cur.y=y;cur.V=V;cur.d=d;gl.dist=d;
      gl.cam.position.set(x+Math.sin(yaw)*cp*d,y+Math.sin(pitch)*d,(z||0)+Math.cos(yaw)*cp*d);
      gl.cam.near=Math.max(.05,d*.25);gl.cam.far=FAR;gl.cam.updateProjectionMatrix();
      gl.cam.lookAt(x,y,z||0);gl.cam.updateMatrixWorld();
    };
    /* is a skin layer completely outside what this matrix sees? Its box is projected corner by corner, so a layer goes only once no part of it shows */
    var LX=[-9.5,9.5],LZ=[-4.6,.8],pvm=new T.Matrix4();
    function outside(m,yr,g){
      var e=m.elements,c=[0,0,0,0],i,j,k;
      for(i=0;i<2;i++)for(j=0;j<2;j++)for(k=0;k<2;k++){
        var X=LX[i],Y=yr[j],Z=LZ[k],x=e[0]*X+e[4]*Y+e[8]*Z+e[12],y=e[1]*X+e[5]*Y+e[9]*Z+e[13],w=(e[3]*X+e[7]*Y+e[11]*Z+e[15])*g;
        if(x<-w)c[0]++;if(x>w)c[1]++;if(y<-w)c[2]++;if(y>w)c[3]++;
      }
      return c[0]===8||c[1]===8||c[2]===8||c[3]===8;
    }
    function sortLayers(){
      items.forEach(function(o){if(!o.yr)return;
        o.off=outside(uni.uPV.value,o.yr,1.16); /* a little more than the frame: the soft-focus copy reads past its edge */
        o.offL=(o.off&&o.yr[1]<cur.y)||outside(pvm.multiplyMatrices(lcam.projectionMatrix,lcam.matrixWorldInverse),o.yr,1.02); /* what lies below the view cannot shade it */
      });
    }
    function setPass(k){ /* 0 shadow, 1 half-size, 2 picture */
      items.forEach(function(o){
        var on=o.pool?o.pool.on:o.vis!==false;if(on&&o.yr&&(k?o.off:o.offL))on=false;
        if(k===0){o.m.visible=on&&!!o.shadow;if(o.shadow)o.m.material=o.shadow;}
        else{o.m.visible=on&&(k===2||!o.glass);o.m.material=o.main;}
      });uni.uPass.value=k===2?1:0;uni.tSrc.value=(k===2?src:ba).texture;
    }
    gl.items=items;
    gl.end=function(time){
      pools.forEach(function(p){p.flush();});r.info.reset();
      pb.instanceCount=panes;pI[0].vis=pI[1].vis=panes>0;if(panes)pA.needsUpdate=pB.needsUpdate=true;
      var V=cur.V,asp=gl.w/gl.h,cam=gl.cam;uni.uTime.value=time||0;
      uni.uLens.value.set(cur.d+V*.13+.25+gl.lensAdd,1/((V*.70+1.)*gl.lensSoft),7/V,FAR);var wz=-4.6+2.5*Math.min(1,Math.max(0,(cur.y-2)/5));uni.uWall.value=gl.wallFar?wz+(-46-wz)*gl.wallFar:wz;uni.uDrop.value=V*.03;
      uni.uPV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      /* light frustum follows the view, snapped to whole texels so shadows do not crawl */
      var hw=V*Math.max(asp,.55)*.62+V*.16,hh=V*.72;ctr.set(cur.x+(gl.portrait?0:V*asp*.12),cur.y-(gl.portrait?V*.02:0),-.6);
      lcam.left=-hw;lcam.right=hw;lcam.top=hh;lcam.bottom=-hh;lcam.near=.1;lcam.far=30;lcam.position.copy(ctr).addScaledVector(LV,15);lcam.up.set(0,1,0);lcam.lookAt(ctr);lcam.updateMatrixWorld();
      vx.setFromMatrixColumn(lcam.matrixWorld,0);vy.setFromMatrixColumn(lcam.matrixWorld,1);
      var tx=2*hw/SM,ty=2*hh/SM,ax=ctr.dot(vx),ay=ctr.dot(vy);lcam.position.addScaledVector(vx,Math.round(ax/tx)*tx-ax).addScaledVector(vy,Math.round(ay/ty)*ty-ay);
      lcam.updateMatrixWorld();lcam.updateProjectionMatrix();
      sortLayers();
      for(var n=gl.fresh?2:1;n--;){
        setPass(0);r.setRenderTarget(sRT);r.render(gl.scene,lcam);
        setPass(1);r.setRenderTarget(src);r.render(gl.scene,cam);
        uM.uIP.value.copy(cam.projectionMatrixInverse);uM.uCW.value.copy(cam.matrixWorld);uM.uLVP.value.multiplyMatrices(lcam.projectionMatrix,lcam.matrixWorldInverse);
        uM.uA.value.set(V*.050+.02,cam.projectionMatrix.elements[5]*.5,V*.0011,1.15);
        uM.uS.value.set(V*.0035,(V*.0042+.004)/hw,.0011*V/9+.0004,hw/hh);
        pass(mMask,ma);
        uSm.uK.value=FAR*18/V;for(var it=0;it<2;it++){var st=it?2.6:1;uSm.tIn.value=ma.texture;uSm.uStep.value.set(st/ma.width,0);pass(mSm,mb);uSm.tIn.value=mb.texture;uSm.uStep.value.set(0,st/ma.height);pass(mSm,ma);}
        uB.tIn.value=src.texture;uB.uStep.value.set(1/ba.width,0);pass(mBl,ba);uB.tIn.value=ba.texture;uB.uStep.value.set(0,1/ba.height);pass(mBl,bb);
      }
      gl.fresh=0;
      setPass(2);r.setRenderTarget(null);r.render(gl.scene,cam);
    };
    /* Get every material ready before it is needed. First ask the driver to build all programs in the background,
       then draw one thing at a time, unseen, so nothing has to be built in the middle of a scroll. */
    var wi=-1;
    gl.warm=function(){
      if(wi<0){
        items.forEach(function(o){o.m.material=o.main;});r.compile(gl.scene,gl.cam);
        items.forEach(function(o){if(o.shadow)o.m.material=o.shadow;});r.compile(gl.scene,lcam);wi=0;return true;
      }
      var o=items[wi++];if(!o)return false;
      var c=o.m.frustumCulled,n=o.pool&&o.pool.geo.instanceCount,q;
      items.forEach(function(e){e.m.visible=false;});for(q=o.m;q;q=q.parent)q.visible=true;
      o.m.frustumCulled=false;if(o.pool&&!n)o.pool.geo.instanceCount=1;
      if(o.shadow){o.m.material=o.shadow;r.setRenderTarget(sRT);r.render(gl.scene,lcam);}
      o.m.material=o.main;uni.uPass.value=0;uni.tSrc.value=ba.texture;
      if(!o.glass){r.setRenderTarget(src);r.render(gl.scene,gl.cam);}
      uni.uPass.value=1;uni.tSrc.value=src.texture;r.setRenderTarget(null);r.render(gl.scene,gl.cam);
      o.m.frustumCulled=c;if(o.pool)o.pool.geo.instanceCount=n;return true;
    };

    /* step the resolution down if this phone cannot keep up */
    var slow=0,seen=0;
    gl.pace=function(ms){
      if(ms>120)return;seen++;slow=slow*.94+ms*.06;
      if(seen>50&&slow>24&&gl.dpr>1){gl.dpr=Math.max(1,gl.dpr-.2);seen=0;slow=16;gl.resize(gl.w,gl.h);}
    };
    gl.info=function(){return {calls:r.info.render.calls,tris:r.info.render.triangles,dpr:gl.dpr};};
    return gl;
  };
})();
