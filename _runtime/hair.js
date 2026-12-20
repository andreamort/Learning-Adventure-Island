// Hair in Plush head coordinates. Each style is one reusable indexed surface
// mesh with a separate material slot for ties. +Z faces the player.
(function(T,H){
'use strict';
const {PI,cos,sin,sqrt,abs,exp,pow,max,min}=Math,TAU=PI*2,V=T.Vector3;
const cache=new Map(),smooth=T.MathUtils.smoothstep;
const mix=(a,b,t)=>a+(b-a)*t, gaussian=x=>exp(-x*x);
function build(cut,knit){
 const vertices=[],indices=[],ties=[];
 let seed=431+cut;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Join each ring to its neighbors and weld the poles. No coincident strips
 // at the back, no open edges and one normal at the top of the crown.
 function surface(n,m,at,fit=true,tie=false){
   let last;
   for(let j=0;j<=m;j++){
     const pole=j===0||j===m,ring=[];
     for(let i=0;i<(pole?1:n);i++){
       let [x,y,z]=at(TAU*i/n,j/m);
       if(knit&&fit){
         const r=Math.hypot(x,z),brim=.064+.050*z/max(r,.001);
         const t=smooth(y,brim-.089,brim-.026);
         const limit=.185*sqrt(max(.02,1-(max(0,y-.082)/.18)**2));
         const f=mix(1,min(1,limit/max(.001,r)),t);
         x*=f;z*=f;
         y-=t*max(0,y-.125)*.55;
       }
       ring.push(vertices.length/3);vertices.push(x,y,z);
     }
     if(last){
       const list=tie?ties:indices;
       for(let i=0;i<n;i++){
         const k=(i+1)%n,a=last[i]??last[0],b=last[k]??last[0],c=ring[i]??ring[0],d=ring[k]??ring[0];
         if(a!==b)list.push(a,b,c);
         if(c!==d)list.push(b,d,c);
       }
     }
     last=ring;
   }
 }
 function curl(x,y,z,w,h,d,phase,ruffle=0,fit=true,n=16,tie=false){
   surface(n,Math.ceil(n*.68),(a,t)=>{
     const b=(t-.5)*PI,r=cos(b),l=sin(b);
     const v=1+ruffle*(.56*cos(3*a+phase+2*l)*r*r+.3*sin(4*b+phase)+.17*cos(5*a-phase)*r);
     return [x+w*v*r*sin(a),y+h*v*l,z+d*v*r*cos(a)];
   },fit,tie);
 }
 // Parallel transport keeps the cross section from flipping over a bend.
 function lock(path,w,flat=1,tip=1,fit=true,twist=0,n=16,m=26){
   const spline=new T.CatmullRomCurve3(path.map(p=>new V(...p))),frames=spline.computeFrenetFrames(m,false);
   // Sample more densely at both ends for rounded tips, even on long locs.
   const points=spline.getSpacedPoints(m);
   const p=new V(),b=new V(),u=new V();
   const round=max(4,spline.getLength()/(w*1.12));
   surface(n,m,(a,t)=>{
     t=.5-.5*cos(t*PI);
     const j=Math.min(m-1,Math.floor(t*m)),f=t*m-j;
     p.lerpVectors(points[j],points[j+1],f);
     b.lerpVectors(frames.binormals[j],frames.binormals[j+1],f);
     u.lerpVectors(frames.normals[j],frames.normals[j+1],f);
     const width=w*min(1,sqrt(max(0,1-max(0,1-t*round)**2)),sqrt(max(0,1-max(0,1-(1-t)*round/tip)**2)))*mix(1,tip,t);
     const v=width*(1+.055*cos(2*a+twist*t)*Number(!!twist));
     const x=v*cos(a),y=v*flat*sin(a);
     return [p.x+u.x*x+b.x*y,p.y+u.y*x+b.y*y,p.z+u.z*x+b.z*y];
   },fit);
 }
 // A continuous scalp, rolled back inside the head at the hairline.
 // The part follows the sagittal plane, avoiding a pinched star at the pole.
 function scalp(){
   const gathered=[1,2,4].includes(cut),close=[7,9,11,13,14].includes(cut);
   surface(128,42,(a,v)=>{
     const k=cos(a),front=max(0,k);
     let line=-.082+.682*k-.104*gaussian((k-.32)/.146)+.065*gaussian(k/.17);
     if(gathered)line+=.071*pow(front,7)-.074*pow(front,42);
     if(cut===7)line-=.048+.02*cos(4*a);
     if(cut===11)line-=.076;
     if(cut===0)line-=.106;
     if(cut===9)line-=.092*front+.04*sin(a*2);
     if(cut===13)line-=.127*front;
     if(cut===14)line+=.085-.04*front;
     const t=smooth(v,0,.09),b=mix(line,PI/2,max(0,(v-.057)/.943));
     const X=sin(a)*cos(b),Y=sin(b),Z=k*cos(b),q=abs(X);
     let bulk=close?.0065:.014;
     if(gathered)bulk+=.004*sin(17*Math.atan2(Y-.47*q,Z+.27*q)+.5*Z)*q-.006*gaussian(q/.072);
     if(cut===0)bulk+=.011*Y*Y+.0024*sin(14*Y+4*Z+3*X)*q;
     if(cut===7)bulk+=.003*smooth(Y,-.27,.8);
     // A continuous side part. The part and its comb lines turn over the
     // crown together and feather into the short sides above the ears.
     if(cut===9){
       const top=smooth(Y,.12,.73),part=X-.394+.15*Z;
       const ridge=cos(19*(Y+.42*Z-.19*X)+3*X*X);
       bulk+=top*(.024+.024*max(0,Z)-.014*X-.016*gaussian(part/.081)+.0028*ridge);
     }
     if(cut===13)bulk+=smooth(Y,.27,.8)*(.023+.003*sin(14*X+5*Z));
     if(cut===14)bulk+=smooth(Y,.16,.82)*.014;
     const d=mix(-.09,bulk,1-(1-t)**3);
     return [(.178+.012*gaussian((.199*Y+.075)/.061)+d)*X,(.199+d)*Y,(.174+d)*Z];
   });
 }
 // The bob and waves share a continuous, double-sided sweep. Its outer
 // face runs from the crown to the turned-under hem, then back up inside.
 function curtain(long){
  surface(256,100,(a,v)=>{
   const s=2*v-1,t=abs(s)*(.29+.71*abs(s)),q=Math.acos(T.MathUtils.clamp(cos(a),-1,1));
   const side=smooth(q,.86,1.21),part=.16*max(0,cos(a))**3;
   const wave=10*a+1.06*sin(3*a)+.53*cos(5*a);
   const fringe=.118-.05*smooth(q,0,.72)-.034*smooth(q,.5,.96)-.009*sin(a*3)*max(0,cos(a));
   const hem=(long?-.276:-.155)+.011*cos(a)+(long?.012:.005)*cos(wave)+.004*sin(5*a);
   const y0=mix(fringe,hem,side);
   const offset=y0>0?Math.asin(y0/.231):y0/.231;
   const angle=mix(offset,PI*.5,t),below=max(0,-.231*angle);
   const rounding=sqrt(max(0,1-max(0,1-t*(12+side*(long?8:4)))**2));
   const k=(s<0?-1:1)*rounding;
   const y=.231*(angle>0?sin(angle):angle)-.031*(1-k)*.5*smooth(t,.43,.94);
   const b=cos(max(0,angle)),f=smooth(y,-.14,.12);
   const roll=smooth(below,.018,long?.30:.16);
   const sweep=long?.048*sin(26*below+.7*sin(3*a)):.032*sin(16*below);
   const u=a+part+sweep*side+.05*sin(2*a)*b;
   const ridges=wave+(.46+roll)*sin(27*below+.57*sin(2*a))+.9*sin(angle*2);
   const fold=.0038*cos(ridges)+.0016*cos(1.7*sin(2*a)+18*a+angle*2.7);
   const parting=.008*gaussian(sin(a)*b/.089)*smooth(angle,.05,.56);
   let w=.202+.026*k-.012*f-.014*roll*(!long)+.004*roll;
   if(long)w+=.011*roll+.012*sin(30*below+.84*sin(3*a))*side;
   w+=fold*b*b*(.48+side*.7)-parting;
   // A gently tucked inner lining at the temples hides the ear opening.
   w-=.014*(1-k)*(1-side);
   const arch=.005*sin(PI*t)*cos(a)*f;
   return [w*b*sin(u),y-.007*parting/.011+.005*b*fold/.004,(w-.007)*b*cos(u)-.024*roll+arch];
  },true);
 }
 if(cut===3||cut===5)curtain(cut===5);
 else if(cut!==6)scalp();

 // Swept styles lie against the forehead and emerge from the crown.
 if(cut===0){
   lock([[.084,.137,.078],[.036,.156,.12],[-.029,.126,.154],[-.093,.109,.148],[-.152,.108,.087]],.050,.83,.58);
   lock([[.071,.135,.093],[.052,.129,.147],[.016,.088,.175],[-.039,.067,.172]],.034,.88,.48);
   lock([[.051,.133,.104],[.099,.116,.126],[.134,.079,.114],[.165,.037,.066]],.035,.91,.5);
   lock([[-.036,.123,.132],[-.108,.093,.136],[-.155,.054,.105],[-.17,.039,.055]],.031,.96,.48);
 }
 if(cut===9&&!knit){
   // Asymmetric tapered fringe swept away from the part.
   lock([[.048,.151,.126],[-.01,.134,.163],[-.077,.102,.151],[-.146,.072,.095]],.027,.78,.24);
   lock([[.055,.140,.128],[.089,.113,.14],[.133,.076,.112],[.163,.039,.058]],.020,.86,.26);
 }
 if(cut===13&&!knit){
   for(let i=-4;i<=4;i++){
     const u=i/4,x=.13*u,z=.179*sqrt(1-.56*u*u);
     const y=.078-.021*u*u+.009*sin(4*i);
     lock([[x*.55,.184,.057],[x*.86-.008,.158,z*.68],[x,.117-.025*u*u,z*.897],
       [x+.016+.01*cos(i),y,z]],.028+.007*rand(),.8,.22+.19*rand(),true,2,18,25);
   }
 }
 if(cut===14&&!knit){
   // Short coils form a rounded top with a close taper above each ear.
   for(let j=0;j<105;j++){
     const a=j*2.399963+.13*rand(),k=cos(a);
     const start=.45+.157*k+.058*cos(2*a)+.045*sin(5*a);
     const y=mix(start,1,(j+.5)/105),u=sqrt(1-y*y),r=.021+.014*rand();
     curl(.183*u*sin(a),.218*y+.004*rand(),.186*u*k,r,r*1.15,r,rand()*TAU,.21,true,14);
   }
 }
 if(cut===1||cut===2||cut===4)for(const s of [-1,1]){
   if(cut===2)lock([[.007*s,.137,.115],[.066*s,.102,.157],[.121*s,.068,.128],[.16*s,.051,.079]],.027,.84,.6);
   if(cut===4){
     // Three crossing plaits, tied off behind the ears.
     for(let j=0;j<3;j++){
       const path=[];
       for(let i=0;i<=56;i++){
        const t=i/56,a=TAU*(2.95*t+j/3),w=.021-.007*t;
        path.push([s*(.128+.092*sin(min(1,t*2.8)*PI/2)-.037*t*t+w*sin(a)),
         .022-.251*t,-.103+.157*t+.018*sin(t*PI)+w*.57*sin(2*a)]);
       }
       lock(path,.016,.99,.72,true,0,10,105);
     }
     curl(.184*s,-.223,.056,.028,.014,.023,0,0,true,20,true);
     lock([[.182*s,-.222,.057],[.18*s,-.246,.064],[.191*s,-.266,.068]],.021,.9,.66);
   }else{
     const puff=cut===1,x=s*(knit?.189:.17),y=knit?(puff?-.104:-.085):puff?.136:.163,z=knit?-.10:-.071;
     const r=knit?.080:puff?.099:.080;
     curl(x*.88,y*.79,z*.76,.059,.041,.052,0,0,false,20,true);
     if(puff){
       curl(x,y,z,r,r*.985,r,0,.065,false,32);
       for(let j=0;j<57;j++){
         const a=j*2.39996,l=2*(j+.5)/57-1,f=sqrt(1-l*l),d=r*(.774+.095*rand()),w=r*(.29+.13*rand());
         curl(x+d*cos(a)*f,y+d*l,z+d*sin(a)*f,w,w,w,rand()*TAU,.17,false,12);
       }
     }else{
       surface(64,36,(a,t)=>{
         const b=(t-.5)*PI,f=cos(b),l=sin(b);
         const twirl=r*(1+.064*sin(7*a+4*l)*f*f+.06*sin(b*2));
         return [x+twirl*sin(a)*f,y+twirl*l,z+twirl*f*cos(a)];
       },false);
     }
   }
 }
 if(cut===8||cut===10){
   // Staggered, overlapping ringlets on a round silhouette with shorter
   // sides for the cropped cut. Use a seeded sequence so previews match.
   const afro=cut===10;
   const count=afro?292:211;
   for(let j=0;j<count;j++){
      const a=j*2.399963+.11*rand(),k=cos(a);
      const line=(afro?-.029:-.005)+.63*k+.037*sin(5*a);
      const l=mix(sin(line),1,(j+.5)/count),f=sqrt(1-l*l);
      const full=smooth(l,-.24,.64);
      const d=(afro?.198:.181)+(afro?.036:.008)*full+.009*rand();
      const r=(afro?.046:.032)*(.79+.36*rand())*(afro?.97:.78+.22*full);
      const spread=knit&&afro?.86:1;
      curl(sin(a)*f*d*spread,(d+.019)*l+(afro?.003:0),cos(a)*f*d*spread,
        r*spread,r*1.04,r*spread,rand()*TAU,.168,true,13);
   }
 }
 if(cut===11){
   // Fan the cornrows across the rounded forehead, following the scalp
   // over the crown and down behind the ear to the nape.
   for(let i=-6;i<=6;i++){
    const path=[],r=i/6,side=abs(r);
    for(let j=0;j<=50;j++){
     const t=j/50,k=mix(.548-.39*side**3,3.92-.34*side**3,t);
     const a=r*(1.193+.114*sin(PI*t)),d=cos(a);
     const x=sin(a),y=sin(k)*d,z=cos(k)*d;
     path.push([x*(.184+.012*gaussian((y*.199+.075)/.061)),y*.205,z*.18]);
    }
    lock(path,.014-.003*side,.94,.82,true,102,12,88);
   }
 }
 if(cut===12){
   // Individual locs originate along a part, lie against the head and
   // curve toward the neck. Ends are rounded even at thumbnail size.
   for(let i=0;i<21;i++){
     const a=(i+.52)*TAU/21,k=cos(a),s=sin(a),r=.205+.012*rand();
     const loose=-.143+.205*smooth(k,-.33,.91)+.037*(rand()-.45)+.016*sin(4*a);
     const y=knit&&k>.68?max(.045,min(.086,.061+.015*sin(5*a))):loose;
     const end=a-.24*max(0,k)**3+.114*sin(3*a)+.068*(rand()-.5),depth=k>0?.013:0;
     lock([[s*.025,.186,k*.041],[s*.078,.209,k*.093],[s*.16,.148,k*.163],
       [sin(mix(a,end,.45))*r*.926,.11,cos(mix(a,end,.45))*r*.942+depth*.26],
       [sin(end)*r,y,cos(end)*r+depth*.42]],.0295,.92,.8,true,9,14,44);
   }
   for(let i=-1;i<=1;i++){
     const d=i*.04;
     lock([[d,.198,-.044],[d+.013,.22,.024],[d+.093,.19,.103],[d+.135,.116,.105]],.028,.88,.83);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices.concat(ties));
 geo.addGroup(0,indices.length,0);if(ties.length)geo.addGroup(indices.length,ties.length,1);
 geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo;
}
H.plushHair=(cut,cap)=>{
 // Tuck every original style inside the helmet. A smooth falloff leaves
 // roots alone, keeps the lock ends round and preserves front detail.
 if(cap===4){
   const key='visor:'+cut;
   if(!cache.has(key)){
     const geo=H.plushHair(cut,0).clone(),p=geo.attributes.position;
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       const r=Math.hypot(x,y,z);
       if(r<=.199)continue;
       const f=(.199+.032*Math.tanh((r-.199)/.032))/r;
       p.setXYZ(i,x*f,y*f,z*f);
     }
     geo.computeVertexNormals();geo.computeBoundingSphere();cache.set(key,geo);
   }
   return cache.get(key);
 }
 const knit=cap===1||cap>=3,key=cut+':'+knit;
 if(!cache.has(key))cache.set(key,build(cut,knit));
 return cache.get(key);
};
})(window.THREE,window.WhyoHero);
