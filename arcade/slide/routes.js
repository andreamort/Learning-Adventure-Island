// The villus grove and the two destinations after the tunnels.
(() => {
'use strict';
const {T,V,group,rnd,mesh,oval,ring,tube,drum,box,puff,grid,inst,ballGeo,pebbleGeo,dotGeo,coat,halo,makeStar,
scene,camera,atmosphere,lens,clamp,ease,tween,mix,vMix,PI,TAU,sp,smile,eyes,poop,jewel,petal,drop}=Slide;
const {sin,cos,sqrt,abs,pow,max,min}=Math;
const white=0xfff5dc,gold=0xffb927,blue=0x253367,aqua=0x43f0ee,ruby=0xfd3048;
const cellGeo=grid(32,16,(u,v)=>{
 const a=TAU*u,b=(v-.5)*PI,r=cos(b),h=sin(b)*(.165+.579*r*r),k=.75+.25*r;
 return [r*sin(a),h,r*cos(a),k,k,k];
},false,true);
function cell(p,x=0,y=0,z=0,s=1){
 const m=mesh(p,cellGeo,0xff2943,'sweet',x,y,z);m.scale.setScalar(s);return m;
}
function grove(){
 const root=group(scene),portals=[],fronds=[],hills=[[],[],[]],motes=[];
 const wall=grid(80,50,(u,v)=>{
  let a=TAU*u,r=7.26+.51*sin(13*a+v*11)+.639*sin(22*v);
  return [r*sin(a),r*cos(a)+.304,10-46*v];
 },false,true);
 mesh(root,wall,0xff9866,'skin');
 // Rounded fingerlike projections in the lining of the small intestine.
 for(let i=0;i<160;i++){
  const a=rnd()*TAU,z=4-rnd()*31,h=.94+rnd()*1.7;if(z>-2.1&&Math.abs(cos(a))<.49)continue;
  hills[i%3].push([sin(a)*6.62,cos(a)*6.62,z,.74,h,.91,0,.17,-a]);
  if(i<60)motes.push([(rnd()-.5)*10,(rnd()-.5)*10,z,.027+rnd()*.06])
 }
 hills.forEach((ar,i)=>inst(root,pebbleGeo,[0xffad67,0xffb682,0xff8d5b][i],'skin',ar));
 inst(root,dotGeo,0xfffec9,'glow',motes);
 for(let i=0;i<27;i++){
  const x=(rnd()-.5)*14,y=-4.1,z=3-rnd()*24,h=1.15+rnd()*1.3,s=.35+rnd()*.45;
  const g=group(root,x,y,z);
  oval(g,i%2?0xffbd54:0xffaa54,0,0,0,s,h,s,'skin');
  oval(g,0xffd96a,-.157,h*.73,.275*s,.069,.171,.063,'light',-.23);
  fronds.push(g);
 }
 for(const s of [-1,1]){
  const a=group(root,3.16*s,.5,-1.8),ink=s<0?0xd82e55:0x1f939a,c=s<0?0xff7992:0x6cffe1;
  oval(a,ink,0,0,-.75,2.427,2.427,.351,'soft');
  for(let i=0;i<5;i++)ring(a,i===0?white:c,0,0,-i*.15,2.398-i*.311,i===0?.147:.056,'light');
  for(let i=0;i<10;i++){
   const u=i*TAU/10;oval(a,0xffe374,2.386*cos(u),2.386*sin(u),.165,.087,.087,.091,'glow')
  }
  const model=group(a);
  if(s<0){
    const m=cell(model,-.142,-.142,.365,1.442);m.rotation.set(.73,.01,.39);
    jewel(model,1.64).position.set(.483,.681,1.486);
    for(let i=0;i<3;i++)makeStar(model,0xffec75,cos(i*1.58)*1.395,sin(i*2.8)*1.396,1,.25,4,'light')
  }else {
    poop(model,1.43).position.z=.641;
    for(let i=0;i<4;i++)drop(model,0x6cfcfc,.152).position.set((i%2?1:-1)*1.32,.043+.65*cos(i*2.196),.6)
  }
  portals.push({a,model})
 }
 return {root,portals,update(t,narrow){
   fronds.forEach((g,i)=>g.rotation.z=.24*sin(t*1.4+i*2));
   portals.forEach(({a,model},i)=>{
    a.position.x=(i?1:-1)*(narrow?1.795:2.86);
    a.position.y=narrow?.36:.443;
    a.scale.setScalar(narrow?.633:.954);model.position.y=.105*sin(t*2+i);
    model.rotation.z=.091*cos(t*1.63+i);model.rotation.y=.15*sin(t*1.42+i);
   })
 }};
}
function kidney(p,s){
 const g=group(p,s*3.135,.71,-2.1);g.rotation.z=-s*.127;
 // A plump outer arc, a soft hilum on the inside and two round poles.
 const shape=y=>{
  const v=y/1.97,r=sqrt(max(0,1-v*v)),dip=Math.exp(-5.3*v*v);
  return [.44*dip+.066*v,(1.38-.247*dip+.049*v)*r,1.05*r];
 };
 const geo=grid(80,72,(u,v)=>{
  const a=u*TAU,y=1.97*sin((v-.5)*PI),[x,w,h]=shape(y);
  const shade=.94+.06*sin(a)+.046*y;
  return [s*(x+w*cos(a)),y,h*sin(a),shade,shade,shade]
 },s>0,true);
 mesh(g,geo,0xe63359,'sweet');
 const skin=(x,y)=>{
  const [m,w,h]=shape(y);
  return h*sqrt(max(.01,1-((x-m)/w)**2));
 };
 for(const sign of [-1,1]){
  const x=.398+sign*.365,y=.414,z=skin(x,y)+.027;
  oval(g,0x352038,s*x,y,z,.103,.137,.077,'glossDark');
  oval(g,white,s*x-.027,y+.049,z+.068,.033,.034,.017,'light');
  const cheek=.389+sign*.643;
  oval(g,0xff8792,s*cheek,.195,skin(cheek,.195)+.018,.154,.083,.06,'skin').rotation.y=s*sign*.46;
 }
 const grin=[];
 for(let i=0;i<=8;i++){
  const x=i/4-1,u=.406+.219*x,v=.077+.135*x*x;
  grin.push([s*u,v,skin(u,v)+.019]);
 }
 tube(g,0x64223b,grin,.031,'soft',false,32,12);
 for(const e of [grin[0],grin[8]])oval(g,0x64223b,...e,.031);
 // Explicit cubic handles give the short bends the same attention as the long trunks.
 const vessel=(c,r,path)=>{
  const curve=new T.CubicBezierCurve3(...path.map(([x,y,z])=>V(s*x,y,z)));
  mesh(g,new T.TubeGeometry(curve,144,r,24,false),c,'sweet');
 };
 vessel(0xca365a,.21,[[.06,.25,.06],[-3.27,.2,.063],[-2.02,2.18,.06],[-4.11,14,.06]]);
 vessel(0x5854b2,.188,[[.08,-.016,-.23],[-3.94,-.61,-.318],[-2.58,1.51,-.29],[-4.71,14,-.32]]);
 vessel(0xffce59,.145,[[.045,-.392,.248],[-1.966,-.395,.343],[-1.156,-2.31,.126],[-2.23,-3.856,.045]]);
 return g;
}
function waste(p,scale=1){
 const g=group(p);g.scale.setScalar(scale);
 for(const [x,y,z,r,c] of [[-.205,.049,0,.225,0x6840c9],[.124,.176,-.029,.235,0x9550d4],
   [.188,-.148,.026,.205,0x5b32ab],[-.089,-.16,.113,.211,0x934bcb],[-.038,.09,.214,.167,0xc981e5]]){
  const b=mesh(g,ballGeo,c,'gloss',x,y,z);b.scale.setScalar(r)
 }
 return g;
}
function filters(){
 const root=group(scene),kidneys=[kidney(root,-1),kidney(root,1)],motes=[],bubbles=[];
 for(let i=0;i<36;i++){
  const a=TAU*rnd(),r=5.38+rnd()*5.38;
  const c=cell(root,sin(a)*r,cos(a)*r,-4-rnd()*6,.41+rnd());
  c.rotation.set(a,.34,a*.57);motes.push(c)
 }
 halo(root,0xffbd6a,0,2.562,-8,16,.49);
 const bin=group(root,0,-2.31,-1.46);
 oval(bin,0xffbb3f,0,.077,0,1.75,.821,1.43,'sweet');
 ring(bin,0xffe586,0,.521,0,1.465,.129,'sweet',true);
 const filtered=drop(bin,0xfefe85,.34);filtered.position.set(0,.252,1.477);
 const packets=Array.from({length:3},()=>{
  const speck=waste(root,.75),golden=drop(root,0xffe359,.247);
  for(const g of [speck,golden]){g.visible=false;halo(g,0xffed93,0,0,0,1.75,.51)}
  return {speck,golden,start:-2}
 });
 for(let i=0;i<3;i++){
  const g=group(root);
  oval(g,0xe3fbff,0,0,0,.725,.725,.725,'glass');
  ring(g,0xffef9e,0,0,0,.731,.026,'glow');
  oval(g,0xfffffe,-.28,.356,.579,.152,.074,.096,'glow',.433);
  waste(g);
  bubbles.push(g)
 }
 return {root,bubbles,collect(index,t){
  const packet=packets[index];
  packet.start=t;packet.source=bubbles[index].position.clone();
  packet.kidney=kidneys[index===0?0:1];
 },update(t,narrow){
  const s=narrow?.654:1;
  kidneys.forEach((k,i)=>{k.position.x=(i?1:-1)*3.135*s;k.scale.setScalar(s);k.position.y=.889+.061*sin(t*2+i);k.rotation.z=(i?1:-1)*(-.127+.009*sin(2*t))});
  bin.scale.setScalar(narrow?.736:1);
  bin.position.y=narrow?-1.411:-2.31;
  for(const {speck,golden,start,source,kidney} of packets){
   const dt=t-start;
   speck.visible=dt>=0&&dt<.4;golden.visible=dt>=.4&&dt<1.01;
   if(speck.visible){
    const k=tween(0,.4,dt);
    speck.position.copy(source).lerp(kidney.position,k);speck.rotation.z=dt*7;
    speck.scale.setScalar(s*(1-.28*k))
   }
   if(golden.visible){
    const k=tween(.4,1.01,dt),side=Math.sign(kidney.position.x);
    golden.position.copy(kidney.position).lerp(bin.position,k);
    golden.position.x+=side*s*.35*sin(k*PI);golden.position.z+=.715;
    golden.scale.setScalar(.37*s*sin(k*PI));
   }
  }
  motes.forEach((c,i)=>c.rotation.x=t*.536+i);
  bubbles.forEach((g,i)=>{g.position.set((i-1)*2.18*s+.126*sin(t*1.77+i),i===1?.951:-.581+.143*sin(t*1.74+i),1.37+.235*cos(t*2+i));g.scale.setScalar(narrow?.737:1)});
 }};
}
Object.assign(Slide,{cell,grove,filters});
})();

// The finish line for the bloodstream run is a tiny repair site in the skin.
(() => {
const {group,scene,box,oval,ring,drum,halo,eyes,smile,makeStar,petal,puff,rnd,jewel,poop,PI,TAU,tube,cell}=Slide;
const {sin,cos}=Math;
function patch(){
 const root=group(scene),dock=group(root,0,.5,-1),lights=[],balls=[];
 const pinks=[0xff826d,0xffb587,0xff9c7d];
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
   let x=(j-5.5)*2.22+(i%2?1.1:0);
   const q=puff(root,pinks[(i+j)%3],x,4.3-i*1.88, -4.834+Math.abs(x)*.137,1.253,1.06,.933,.662,'skin');
   q.rotation.z=.09*sin(i+j);
 }
 const band=group(dock);
 band.rotation.z=-.184;
 puff(band,0xffc54d,0,0,0,3.43,1.267,.551,.463,'sweet');
 for(let s of [-1,1])for(let i=0;i<6;i++)oval(band,0xdb702d,s*(1.84+i%2*.465),.486*(Math.floor(i/2)-1),.547,.103,.103,.038);
 puff(band,0xfff7dd,0,0,.327,1.447,1.163,.452,.51,'cloth');
 const star=makeStar(band,0xff7448,0,0,.957,1.332);
 eyes(star,.142,.059,.202,.052);smile(star,0,-.071,.202,.08);
 halo(dock,0xffb128,0,0,-.512,10.44,.68);
 for(let j=0;j<5;j++){
  const g=jewel(dock,.831);balls.push(g)
 }
 for(let i=0;i<26;i++){
   const a=i*.871,r=5.46+rnd()*4.01;
   const c=cell(root,r*cos(a),r*sin(a),-1+2.2*cos(i),.6+.15*sin(i));c.rotation.set(i,0,a);lights.push(c);
 }
 return {root,update(t,n){
  dock.scale.setScalar(n?.693:1);band.rotation.z=-.152+.04*cos(t*3);
  balls.forEach((g,i)=>{
    const a=i*TAU/5+1+t*.736,r=3.11*(1-Slide.tween(.73+i*.181,1.39+i*.181,t));
    g.position.set(r*cos(a),.872*r*sin(a),1.74);g.rotation.z=a;g.visible=r>.23;
  });
  star.scale.setScalar(1+.39*Slide.tween(.77,2.09,t)+.066*sin(t*7));
 }};
}
function splash(){
 const root=group(scene),float=group(root,0,-.28,0),buddy=poop(float,1.196),drops=[],tub=group(root,0,-1.899,0);
 for(let j=0;j<7;j++){
  const k=ring(tub,j?0x76dded:0xfffefa,0,.091-j*.21,0,3.7-j*.284,j?.28:.551,'china',true);
  k.scale.y=.812;
 }
 oval(tub,0x43ccf8,0,.063,0,3.48,.396,2.74,'water');
 for(let j=0;j<3;j++)ring(tub,0xc4f7ff,0,.394-j*.063,0,1.13+j*.732,.065,'sweet',true);
 const tank=group(root,0,1.1,-3.186);
 puff(tank,0xb5f4ff,0,0,0,3.355,2.036,.68,.328,'china');
 puff(tank,0xfbfffa,0,1.986,0,3.5,.288,.84,.411,'china');
 const flush=drum(tank,0xec485d,0,2.325,0,.473,.551,.381,'sweet',true);
 for(let i=0;i<64;i++){
  const a=rnd()*TAU,d=3.326+7*rnd();
  const m=oval(root,0xffffff,d*cos(a),d*sin(a),-7+.126*i,.169+rnd()*.62,.576,.575,'glass');
  oval(m,0xfffceb,-.456,.561,.616,.168,.083,.114,'glow',.533);
 }
 for(let j=0;j<22;j++)drops.push(oval(root,j%2?0x3fc2ff:0x84e6ff,0,0,0,.127,.26,.127,'gloss'));
 return {root,update(t,n,flushTime){
  const f=Slide.tween(0,1.2,flushTime);
  flush.position.y=2.373-f*.264;
  buddy.position.y=(.687+.281*sin(t*3))*(1-f)-f*1.491;
  buddy.rotation.y=9*f;buddy.rotation.z=.148*sin(t*5);buddy.scale.setScalar(1.19*(1-f));
  drops.forEach((g,i)=>{
   const d=(t*.76+i*.271)%1,a=TAU*i*.421,r=(.68+1.813*d);
   g.position.set(r*cos(a),-1.54+Math.sin(d*PI)*(1.621+.615*sin(i*15)+f*2.7),r*sin(a));
   g.rotation.z=.59*cos(a)*(d-.51)*2;g.scale.setScalar(.036+.126*sin(PI*d));
  });
  tub.rotation.y=f*1.99;
 }};
}
Object.assign(Slide,{patch,splash});
})();
