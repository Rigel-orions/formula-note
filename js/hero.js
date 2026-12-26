/* hero.js - the large molecule in the air. Each beat names a shape (name in beads, molecule, chain, helix) and
   the shapes morph into one another: atoms shared by two molecules keep their place, the rest find the nearest partner. */
(function(){
  'use strict';
  var FN=window.FN,C=FN.col,PI=Math.PI,sin=Math.sin,cos=Math.cos;
  FN.ELC={C:C('#4a4c50'),O:C('#b3604e'),N:C('#667a9a'),H:C('#ece5d9'),S:C('#cdae62'),Si:C('#b7a184'),P:C('#c88d57'),bond:C('#cfc7ba')};
  FN.ELR={C:.44,O:.42,N:.42,H:.27,S:.52,Si:.55,P:.52};
  function sm(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
  function mix(a,b,t){return a+(b-a)*t;}
  FN.sm=sm;FN.mix=mix;
  var AIR=FN.AIR=9;

  /* ---- shapes ---- every shape returns {atoms:[{x,y,z,r,c,e}],bonds:[[i,j,order]],beads:[{x,y,z,r,c}],links:[[i,j,r,c]]} in world units around 0,0,0 */
  function molShape(gl,key,opt){
    var m=FN.MOL[key],el=m.el.split(' '),n=el.length,i,ex=0,ey=0,P=[],V=FN.airV(gl),asp=gl.w/gl.h;
    for(i=0;i<n;i++)P.push([(m.p[i*3]-m.c[0])/100,(m.p[i*3+1]-m.c[1])/100,(m.p[i*3+2]-m.c[2])/100]);
    var th=opt.tilt||0,c=cos(th),s=sin(th);
    P.forEach(function(p){var x=Math.hypot(p[0],p[2]*.35)*Math.sign(p[0]||1),y=p[1],u=x*c-y*s,v=x*s+y*c;ex=Math.max(ex,Math.abs(u));ey=Math.max(ey,Math.abs(v));});
    var rw=(gl.portrait?.84*asp:.40*asp)*V/2,rh=(gl.portrait?gl.fk*.90:.66)*V/2,sc=Math.min(rw/(ex+.35),rh/(ey+.35),1.9/3.0)*(opt.k||1);
    var out={atoms:[],bonds:[],beads:[],links:[],s:sc,g:m.g};
    P.forEach(function(p,i){out.atoms.push({x:(p[0]*c-p[1]*s)*sc,y:(p[0]*s+p[1]*c)*sc,z:p[2]*sc,r:(FN.ELR[el[i]]||.42)*sc,c:FN.ELC[el[i]],e:el[i]});});
    for(i=0;i<m.b.length;i+=3)out.bonds.push([m.b[i],m.b[i+1],m.b[i+2]]);
    if(opt.water){ /* water gathering at the polar atoms */
      var blue=C('#d3e6ee'),pol=out.atoms.filter(function(a){return a.e==='O'||a.e==='N';}),W=opt.water,j,o=C('#c6dee8');
      for(i=0;i<W;i++){var a=pol[i%pol.length],k=Math.floor(i/pol.length),q=i*2.399,rr=(1.15+.55*k)*sc*1.7,l=Math.hypot(a.x,a.y)||1,ux=a.x/l,uy=a.y/l,sp=.9;
        out.beads.push({x:a.x+(ux+sp*cos(q))*rr*.62,y:a.y+(uy+sp*sin(q))*rr*.62,z:a.z+sin(q*1.7)*rr*.7,r:.12+.035*(i%3),c:i%2?blue:o,w:1});}
    }
    return out;
  }
  function sampleText(txt,want){
    var cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),fs=120,lines=txt.split('\n');
    x.font='800 '+fs+'px "FN Pretendard","FN Pretendard Full",sans-serif';
    var w=0;lines.forEach(function(l){w=Math.max(w,x.measureText(l).width);});
    cv.width=Math.ceil(w)+8;cv.height=fs*1.16*lines.length+8;
    x.font='800 '+fs+'px "FN Pretendard","FN Pretendard Full",sans-serif';x.textBaseline='top';
    lines.forEach(function(l,i){x.fillText(l,4+(w-x.measureText(l).width)/2,4+i*fs*1.16+fs*.06);});
    var d=x.getImageData(0,0,cv.width,cv.height).data,on=0,i;for(i=3;i<d.length;i+=16)if(d[i]>128)on+=4;
    var step=Math.max(3,Math.sqrt(on/want)),pts=[],r=0;
    for(var py=step/2;py<cv.height;py+=step*.866,r++)for(var px=(r%2?step/2:0);px<cv.width;px+=step){if(d[(Math.floor(py)*cv.width+Math.floor(px))*4+3]>110)pts.push([px,py]);}
    return {p:pts,w:cv.width,h:cv.height,s:step};
  }
  function textShape(gl,txt){
    var q=sampleText(txt,gl.small?430:760),V=FN.airV(gl),asp=gl.w/gl.h,rw=(gl.portrait?.88*asp:.46*asp)*V,rh=(gl.portrait?Math.min(.42,gl.fk*.92):.52)*V,sc=Math.min(rw/q.w,rh/q.h);
    var cs=[FN.ELC.C,FN.ELC.C,FN.ELC.C,FN.ELC.C,FN.ELC.C,FN.ELC.C,FN.ELC.C,FN.ELC.O,FN.ELC.C,FN.ELC.C],out={atoms:[],bonds:[],beads:[],links:[],s:1};
    q.p.forEach(function(p,i){out.beads.push({x:(p[0]-q.w/2)*sc,y:-(p[1]-q.h/2)*sc,z:.10*sin(i*12.9),r:q.s*sc*.56,c:cs[(i*7919)%10]});});
    return out;
  }
  function chain(gl,kind){
    var out={atoms:[],bonds:[],beads:[],links:[],s:1},i,a=C('#93aeb9'),b=C('#6f8f9d'),V=FN.airV(gl),asp=gl.w/gl.h,H=(gl.portrait?gl.fk*.88:.62)*V/2,W=Math.min((gl.portrait?.80:.40)*asp*V/2,H*1.25),w=C('#cfe3ec');
    function run(n,f,r){var s=out.beads.length;for(i=0;i<n;i++){var p=f(i/(n-1));out.beads.push({x:p[0],y:p[1],z:p[2],r:r,c:i%2?a:b});if(i)out.links.push([s+i-1,s+i,r*.42,b]);}}
    if(kind==='long')run(gl.small?190:260,function(u){var q=u*PI*2;return [W*.92*sin(q*3.1+.4)*cos(q*1.3),H*.9*cos(q*4.2)*cos(q*.7+.3),.8*sin(q*5.3)];},.085);
    if(kind==='mid')for(var k=0;k<4;k++)(function(k){run(gl.small?40:56,function(u){var q=u*PI*2;return [((k%2)*2-1)*W*.48+W*.40*sin(q*1.4+k),(k<2?1:-1)*H*.46+H*.34*cos(q*1.9+k*2),.5*sin(q*2.3+k)];},.085);})(k);
    if(kind==='short')for(k=0;k<18;k++)(function(k){var an=k*2.399,R=Math.sqrt((k+.5)/18);run(7,function(u){return [W*.9*R*cos(an)+(u-.5)*.9*cos(k*1.7),H*.9*R*sin(an)+(u-.5)*.9*sin(k*1.7)+.08*sin(u*9),.5*sin(k*2.2)];},.085);})(k);
    if(kind==='net'){var nx=gl.portrait?6:8,ny=gl.portrait?7:6,j,id=function(i,j){return i*ny+j;};
      for(i=0;i<nx;i++)for(j=0;j<ny;j++)out.beads.push({x:W*.92*(i/(nx-1)*2-1)+.10*sin(j*2+i),y:H*.9*(j/(ny-1)*2-1)+.10*cos(i*2.4+j),z:.45*sin(i*1.3+j*.9),r:.12,c:j%2?a:b});
      for(i=0;i<nx;i++)for(j=0;j<ny;j++){if(i<nx-1)out.links.push([id(i,j),id(i+1,j),.045,b]);if(j<ny-1&&(i+j)%2===0)out.links.push([id(i,j),id(i,j+1),.036,C('#bd6a55')]);}
      for(i=0;i<(gl.small?90:150);i++)out.beads.push({x:W*.95*sin(i*2.399)*Math.sqrt((i%50)/50),y:H*.92*cos(i*2.399)*Math.sqrt((i%50)/50),z:.6*sin(i*1.1),r:.085+.03*(i%3)*.5,c:w,w:1});}
    if(kind==='collagen'){ /* three chains in a rope */
      var N=gl.small?58:84,L=gl.portrait?H*2.1:W*2,vert=gl.portrait,col=[C('#efe6da'),C('#dcc3ab'),C('#c9a08a')];
      for(k=0;k<3;k++)for(i=0;i<N;i++){var u=i/(N-1),q=u*L*2.1+k*2.0944,l=(u-.5)*L,y=.36*cos(q),z=.36*sin(q);
        out.beads.push({x:vert?y+l*.28:l,y:vert?l:y+l*.10,z:z,r:.165,c:col[k]});if(i)out.links.push([k*N+i-1,k*N+i,.09,col[k]]);}}
    if(kind==='dna'){
      N=gl.small?34:46;L=gl.portrait?H*2.05:W*2;vert=gl.portrait;var c1=C('#7d95ad'),c2=C('#6f9a92'),bp=[C('#d6bd83'),C('#bd6a55'),C('#efe8dc'),C('#8aa38d')];
      for(k=0;k<2;k++)for(i=0;i<N;i++){u=i/(N-1);q=u*L*1.55+k*2.45;l=(u-.5)*L;y=.72*cos(q);z=.72*sin(q);
        out.beads.push({x:vert?y+l*.22:l,y:vert?l:y+l*.10,z:z,r:.15,c:k?c1:c2});if(i)out.links.push([k*N+i-1,k*N+i,.085,k?c1:c2]);}
      for(i=0;i<N;i++){out.links.push([i,N+i,.052,bp[(i*3+(i%5))%4]]);}
    }
    return out;
  }
  FN.airV=function(gl){var a=gl.w/gl.h;return gl.portrait?Math.max(8.4,2*1.9/(.84*a)):7.6;};

  /* ---- morph between two shapes ---- */
  function pair(A,B,colour){
    /* returns slots [{a:index|-1,b:index|-1}] ; same element first, nearest first */
    var used=new Uint8Array(B.length),slots=[],i,j,left=[];
    function near(p,test){var best=-1,d=1e9;for(j=0;j<B.length;j++){if(used[j]||!test(B[j]))continue;var q=B[j],e=(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y)+(p.z-q.z)*(p.z-q.z);if(e<d){d=e;best=j;}}return [best,d];}
    /* first pass keeps atoms that already coincide */
    for(i=0;i<A.length;i++){var r=near(A[i],function(q){return !colour||q.e===A[i].e;});if(r[0]>=0&&r[1]<.09){used[r[0]]=1;slots.push([i,r[0]]);}else left.push(i);}
    left.forEach(function(i){var r=near(A[i],function(q){return !colour||q.e===A[i].e;});if(r[0]<0)r=near(A[i],function(){return true;});if(r[0]>=0){used[r[0]]=1;slots.push([i,r[0]]);}else slots.push([i,-1]);});
    for(j=0;j<B.length;j++)if(!used[j])slots.push([-1,j]);
    return slots;
  }
  function closest(p,L,seed){if(!L.length)return {x:p.x*1.5,y:p.y*1.5+.6,z:p.z};var b=L[0],d=1e9;for(var i=0;i<L.length;i++){var q=L[i],e=(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y)+(p.z-q.z)*(p.z-q.z);if(e<d){d=e;b=q;}}return b;}
  function Link(A,B){
    this.A=A;this.B=B;
    /* atoms */
    var s=this.at=[],ma={},mb={};
    pair(A.atoms,B.atoms,true).forEach(function(q,k){
      var a=q[0]>=0?A.atoms[q[0]]:null,b=q[1]>=0?B.atoms[q[1]]:null,pa=a||closest(b,A.atoms.length?A.atoms:A.beads),pb=b||closest(a,B.atoms.length?B.atoms:B.beads);
      if(q[0]>=0)ma[q[0]]=k;if(q[1]>=0)mb[q[1]]=k;
      s.push({ax:pa.x,ay:pa.y,az:pa.z,ar:a?a.r:0,ac:a?a.c:b.c,bx:pb.x,by:pb.y,bz:pb.z,br:b?b.r:0,bc:b?b.c:a.c,ia:q[0],ib:q[1],d:((k*.618)%1)});
    });
    /* bonds */
    var set={},bo=this.bo=[];
    A.bonds.forEach(function(b){var i=ma[b[0]],j=ma[b[1]],k=Math.min(i,j)+'_'+Math.max(i,j);set[k]={i:i,j:j,a:b[2],b:0};});
    B.bonds.forEach(function(b){var i=mb[b[0]],j=mb[b[1]],k=Math.min(i,j)+'_'+Math.max(i,j);if(set[k])set[k].b=b[2];else set[k]={i:i,j:j,a:0,b:b[2]};});
    for(var k in set)bo.push(set[k]);
    /* beads: matched in order of angle so words fold into molecules without crossing everywhere */
    var ba=this.be=[],na=A.beads.length,nb=B.beads.length,n=Math.max(na,nb),i;
    function order(L){var o=L.map(function(_,i){return i;});if(L.links_)return o;return o.sort(function(p,q){return L[p].x-L[q].x||L[p].y-L[q].y;});}
    var oa=order(A.beads),ob=order(B.beads);this.ra=[];this.rb=[];
    for(i=0;i<n;i++){
      var qa=i<na?oa[i]:-1,qb=i<nb?ob[i]:-1;
      if(na>nb&&nb){qb=(Math.floor(i*nb/na)!==Math.floor((i-1)*nb/na)||i===0)?ob[Math.floor(i*nb/na)]:-1;qa=oa[i];}
      if(nb>na&&na){qa=(Math.floor(i*na/nb)!==Math.floor((i-1)*na/nb)||i===0)?oa[Math.floor(i*na/nb)]:-1;qb=ob[i];}
      var a=qa>=0?A.beads[qa]:null,b=qb>=0?B.beads[qb]:null;
      var ta=a||closest(b,A.atoms.length?A.atoms:A.beads),tb=b||closest(a,B.atoms.length?B.atoms:B.beads);
      if(qa>=0)this.ra[qa]=i;if(qb>=0)this.rb[qb]=i;
      ba.push({ax:ta.x,ay:ta.y,az:ta.z,ar:a?a.r:(A.atoms.length||!na?0:0),ac:a?a.c:b.c,bx:tb.x,by:tb.y,bz:tb.z,br:b?b.r:0,bc:b?b.c:a.c,d:((i*.618)%1),wa:a?!!a.w:!!b.w,wb:b?!!b.w:!!a.w});
    }
    this.X=new Float32Array(Math.max(s.length,n)*3);this.Xb=new Float32Array(n*3);
  }
  var ZER=[0,0,0];
  /* draw link at morph t, centred at (0,cy,0), overall scale k, yaw/pitch, highlight set */
  Link.prototype.draw=function(gl,t,cy,k,yaw,pitch,time,hl,off){
    var A=gl.atoms,B=gl.beads,R=gl.rods,i,ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch),X=this.X,Xb=this.Xb,o,u,x,y,z,x2,z2,y2,z3,c=[0,0,0];
    var ox=off?off[0]:0,oy=off?off[1]:0,oz=off?off[2]:0;
    if(k<.02)return;
    function put(X,i,x,y,z){x2=x*ca+z*sa;z2=-x*sa+z*ca;y2=y*cb-z2*sb;z3=y*sb+z2*cb;X[i*3]=x2*k+ox;X[i*3+1]=y2*k+cy+oy;X[i*3+2]=z3*k+oz;}
    var hot=hl&&hl.k>.01;
    for(i=0;i<this.at.length;i++){
      o=this.at[i];u=sm(o.d*.28,o.d*.28+.72,t);var arc=sin(u*PI)*.35*(o.d-.5),g=.8;
      put(X,i,mix(o.ax,o.bx,u)+arc*.4,mix(o.ay,o.by,u)+arc,mix(o.az,o.bz,u)+arc);
      var r=mix(o.ar,o.br,u);
      c[0]=mix(o.ac[0],o.bc[0],u);c[1]=mix(o.ac[1],o.bc[1],u);c[2]=mix(o.ac[2],o.bc[2],u);
      if(hot){var on=t<.5?hl.a[o.ia]:hl.b[o.ib];if(on)r*=1+.16*hl.k;else{var G=gl.uni.uGround.value,q=.68*hl.k;c[0]=mix(c[0],G.x*.86,q);c[1]=mix(c[1],G.y*.86,q);c[2]=mix(c[2],G.z*.86,q);g=.8-.5*hl.k;}}
      A.ball(X[i*3],X[i*3+1],X[i*3+2],r*k,c,g);
    }
    var s=mix(this.A.s,this.B.s,t)*k;
    for(i=0;i<this.bo.length;i++){
      o=this.bo[i];var a=o.a,b=o.b,w=a&&b?1:a?1-sm(.05,.42,t):sm(.58,.95,t);if(w<.02)continue;
      var ea=a||b,eb=b||a,mv=sm(.34,.66,t),two=mix(ea>1?1:0,eb>1?1:0,mv),tri=mix(ea===3?1:0,eb===3?1:0,mv),p=o.i*3,q2=o.j*3,rr=.115*s*w*mix(1,.66,two),col=FN.ELC.bond;
      if(two>.01){ /* a second line grows out of the first, in the plane facing the camera */
        var dx=X[q2]-X[p],dy=X[q2+1]-X[p+1],l=Math.hypot(dx,dy)||1,ox=-dy/l*.135*s*two,oy=dx/l*.135*s*two;
        R.rod(X[p]+ox,X[p+1]+oy,X[p+2],X[q2]+ox,X[q2+1]+oy,X[q2+2],rr,col,.5);R.rod(X[p]-ox,X[p+1]-oy,X[p+2],X[q2]-ox,X[q2+1]-oy,X[q2+2],rr,col,.5);
        if(tri>.01)R.rod(X[p],X[p+1],X[p+2],X[q2],X[q2+1],X[q2+2],rr*tri,col,.5);
      }else R.rod(X[p],X[p+1],X[p+2],X[q2],X[q2+1],X[q2+2],rr,col,.5);
    }
    for(i=0;i<this.be.length;i++){
      o=this.be[i];u=sm(o.d*.30,o.d*.30+.70,t);var e=sin(u*PI),sw=e*.75;
      x=mix(o.ax,o.bx,u)+sw*sin(o.d*40);y=mix(o.ay,o.by,u)+sw*cos(o.d*40)*.8;z=mix(o.az,o.bz,u)+e*sin(o.d*23)*.9;
      put(Xb,i,x,y+.015*sin(time*1.2+i),z);
      c[0]=mix(o.ac[0],o.bc[0],u);c[1]=mix(o.ac[1],o.bc[1],u);c[2]=mix(o.ac[2],o.bc[2],u);
      ((u<.5?o.wa:o.wb)?gl.drops:B).ball(Xb[i*3],Xb[i*3+1],Xb[i*3+2],mix(o.ar,o.br,u)*k*(o.wa!==o.wb?Math.max(.15,Math.abs(u*2-1)):1),c,.68);
    }
    var self=this;
    function links(L,map,w){if(w<.02)return;for(var i=0;i<L.length;i++){var p=map[L[i][0]]*3,q=map[L[i][1]]*3;if(p!==p||q!==q)continue;R.rod(Xb[p],Xb[p+1],Xb[p+2],Xb[q],Xb[q+1],Xb[q+2],L[i][2]*w*k,L[i][3],.5);}}
    links(self.A.links,self.ra,1-sm(.04,.34,t));links(self.B.links,self.rb,sm(.70,.97,t));
  };
  FN.Link=Link;
  /* 'text:이름' | 'mol:key' | 'wet:key' | 'chain:long' | '' */
  FN.shape=function(gl,name,opt){
    var i=name.indexOf(':'),k=name.slice(0,i),v=name.slice(i+1);opt=opt||{};
    if(k==='text')return textShape(gl,v);
    if(k==='mol')return molShape(gl,v,opt);
    if(k==='wet')return molShape(gl,v,{tilt:opt.tilt,water:gl.small?34:52,k:.86});
    if(k==='chain')return chain(gl,v);
    return {atoms:[],bonds:[],beads:[],links:[],s:1};
  };
})();
