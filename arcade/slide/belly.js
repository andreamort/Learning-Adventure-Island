// Dr Fizz's cauldron, the villus grove, and two independent destinations.
(() => {
'use strict';
const {T,V,group,rnd,mesh,oval,ring,tube,drum,box,puff,grid,inst,ballGeo,pebbleGeo,dotGeo,coat,halo,makeStar,
scene,camera,atmosphere,lens,clamp,ease,tween,mix,vMix,PI,TAU,sp,sprout,smile,eyes}=Slide;
const {sin,cos,sqrt,abs,pow,max,min}=Math;
const white=0xfffaeb,gold=0xffb627,blue=0x2a2556,aqua=0x2ccfd5,ruby=0xff3749;
function scientist(p){
 const g=group(p),h=group(g,0,.92,0);
 const coat=puff(g,white,0,-.233,0,.794,.74,.546,.74,'cloth');
 for(const s of [-1,1]){
  oval(g,0xb7e1e0,s*.249,.095,.51,.177,.328,.087,'soft',-s*.613);
  oval(g,aqua,s*.18,-.118,.673,.21,.133,.096,'sweet',.36*s);
 }
 oval(g,0x176898,0,-.12,.695,.091);
 for(let i=0;i<3;i++)oval(g,0x524371,0,-.37-i*.175,.553,.051,.051,.061,'gloss');
 puff(g,0xc5f2f2,.467,-.512,.45,.188,.197,.105,.54,'cloth');
 for(let i=0;i<2;i++)tube(g,i?0xff5357:0x4371e7,[[.36+.063*i,-.423,.487],[.346+.115*i,-.185,.49]],.033);
 for(let i=0;i<11;i++){
   const a=PI*i/10;
   oval(h,i%3?0xe3f9ff:0xc0f6ff,1.04*cos(a),.94*sin(a)+.21,-.164,.516,.452,.556,'cloth',a)
 }
 for(let i=-1;i<2;i++)
  oval(h,0xf6fdff,.32*i,1.2-.07*i**2,-.077,.26,.71,.357,'cloth',-.69*i+.24);
 oval(h,0xffad20,0,0,0,1.051,.947,.916,'sweet');
 const gaze=[];
 for(const s of [-1,1]){
  oval(h,0xff7144,s*.67,-.257,.681,.211,.093,.09,'skin');
  const lens=group(h,s*.451,.071,.833);lens.rotation.y=s*.193;
  oval(lens,0xbffff5,0,0,0,.47,.47,.166,'light');
  oval(lens,white,0,0,.034,.381,.387,.171,'soft');
  ring(lens,blue,0,0,.07,.453,.073,'gloss');
  ring(lens,0x32d6e1,0,0,.133,.445,.026,'sweet');
  const eye=group(lens,-s*.047,0,.156);gaze.push(eye);
  oval(eye,blue,0,0,0,.201,.253,.103,'glossDark');
  oval(eye,0xffffff,-.074,.083,.095,.053,.057,.028,'glow');
  oval(lens,0xffffff,-.228,.284,.133,.099,.037,.027,'light',.56);
  oval(h,white,s*.479,.632,.714,.258,.092,.102,'cloth',-s*.194);
  tube(h,blue,[[s*.883,.158,.738],[s*1.034,.209,.321],[s*1.098,.11,0]],.053,'gloss');
 }
 oval(h,0xff711e,0,-.168,.954,.191,.155,.167,'sweet');
 const mouth=group(h,0,-.396,.812);
 oval(mouth,0x662136,0,0,0,.243,.163,.067,'soft');
 oval(mouth,0xff7073,0,-.069,.04,.166,.082,.038,'skin');
 oval(mouth,white,0,.067,.05,.146,.048,.035,'china');
 const arms=[];
 for(let s of [-1,1]){
  const arm=group(g,.673*s,-.277,0);arms.push(arm);
  tube(arm,white,[[0,0,0],[.36*s,-.075,.132],[s*.491,.25,.441]],.194);
  oval(arm,0x08547b,s*.496,.26,.451,.215,.128,.217,'sweet');
  oval(arm,0x1cbeb8,s*.52,.436,.472,.228,.247,.252,'gloss');
  oval(arm,0x3ae7d8,s*.362,.487,.611,.1,.144,.116,'gloss');
  if(s===-1){
   for(let j=0;j<3;j++)oval(arm,0x2adacc,-.52+(j-1)*.15,.64,.502,.082,.179,.098,'sweet',-(j-1)*.33);
  }else{
   const flask=group(arm,s*.652,.63,.69);
   oval(flask,0x8aff43,0,.159,0,.328,.318,.328,'sweet');
   drum(flask,0xbaff72,0,.366,0,.124,.253,.289,'sweet',true);
   oval(flask,0x94ceff,0,.206,0,.386,.383,.386,'glass');
   drum(flask,0x97f2f7,0,.604,0,.128,.128,.356,'glass',true);
   ring(flask,0xe1fffb,0,.778,0,.132,.034,'sweet',true);
   for(let i=0;i<6;i++)oval(flask,0xe1ff7a,.157*sin(i),.747+.119*i,.016,.051+.035*cos(i*4),.09,.065,'light');
   halo(flask,0xcaff40,0,.29,0,1.29,.46);
  }
 }
 const base=group(g,0,-1.023,0);
 oval(base,blue,0,-.036,0,1.34,.395,1.2,'gloss');
 ring(base,aqua,0,.071,0,1.193,.164,'gloss',true);
 ring(base,0x9ffffa,0,-.218,0,1.069,.049,'light',true);
 ring(base,gold,0,.109,0,1.015,.057,'gold',true);
 for(let i=-2;i<=2;i++)oval(base,white,.231*i,-.049,1.27-.028*i*i,.061,.046,.046,'glow');
 halo(base,0x00eeef,0,-.422,0,2,.75);
 return {g,animate(t,dance=0,talk=0){
  h.rotation.z=.103*sin(t*2.74)-.05;
  mouth.scale.y=talk?.45+.66*abs(sin(t*14)):.8;
  for(let i=0;i<2;i++){
   gaze[i].scale.y=.035+.965*clamp(9*abs(cos(1.14*t)));
   gaze[i].position.x=.034*sin(t*2)-.042;
   arms[i].rotation.z=i?.139*sin(t*2.12)+.15*dance:-.52+.367*sin(t*5)-dance*.32;
  }
 }};
}
function jewel(p,r=1){
 const g=group(p);g.scale.setScalar(r);
 const geo=new T.OctahedronGeometry(.525,0);
 geo.scale(.917,1.235,.868);
 mesh(g,geo,0xffca18,'gold');
 const cut=mesh(g,geo,0xffec55,'sweet');cut.scale.set(1.02,1.01,1.01);cut.rotation.y=PI/4;
 makeStar(g,0xffffdd,0,.045,.445,.357,4,'light');
 const crown=ring(g,0xffef84,0,0,0,.52,.022,'light');
 crown.rotation.x=1.236;crown.rotation.y=-.48;
 halo(g,0xffb200,0,0,0,2.31,.56);
 return g;
}
function poop(p,r=1){
 const g=group(p);
 for(let i=0;i<3;i++){
  const a=1-i*.212;oval(g,[0xa44c22,0xb95a23,0xcd702c][i],(i-1)*.035,i*.413-.444,0,.881*a,.438,.724*a,'sweet',(i-1)*.084);
 }
 oval(g,0xcf7229,.117,.62,0,.298,.386,.292,'sweet',-.591);
 eyes(g,.245,-.188,.596,.087);smile(g,0,-.346,.738,.136);
 for(let s of [-1,1])oval(g,0xf98961,.43*s,-.307,.631,.087,.04,.037);
 g.scale.setScalar(r);return g;
}
function drop(p,c=0x54dcff,r=.33){
 const g=group(p);
 mesh(g,grid(28,18,(u,v)=>{
  const a=TAU*u,d=(1.14-.942*v)*pow(sin(PI*v),.612);
  return [d*cos(a),2.23*v-.933,d*sin(a)]
 },false,true),c,'gloss');
 oval(g,0xeaffff,-.267,.187,.587,.116,.195,.044,'glow',-.28);
 g.scale.setScalar(r);return g;
}
function petal(p,c){
 const g=group(p);
 for(let i=0;i<5;i++){
  const a=i*TAU/5;oval(g,c,.23*cos(a),.23*sin(a),0,.265,.128,.174,'sweet',a);
 }
 oval(g,gold,0,0,.15,.169,.161,.128,'gloss');return g
}
function cauldron(){
 const root=group(scene);
 // Concentric muscle folds curl into a pouch high above the pool.
 const chamber=grid(100,82,(u,v)=>{
  const a=PI*(.798+1.414*u),k=.3*sin(9*a+v*7)+.39*sin(17*a+v*3),d=(10.83+k+3.55*sin(v*PI))*(1-.79*pow(v,5));
  const b=.81+.13*k+.069*sin(a*6);
  return [d*cos(a),v*14.4-4,d*sin(a)-1.795,b,.82*b,b]
 },false,true);
 mesh(root,chamber,0xf97884,'skin');
 for(let i=0;i<17;i++){
  const a=i*TAU/17;
  if(sin(a)>.482)continue; const q=group(root,10.84*cos(a),-.326,10.84*sin(a)-1.795);
  q.rotation.y=-a;
  oval(q,0xeb576f,0,.129,0,1.19,4+rnd()*3,1.79,'skin',-.3);
  for(let j=-1;j<=1;j++)oval(q,0xff8491,-1.11,-.714,j*1.066,.77,1.39+2*rnd(),.97,'skin',-.31)
 }
 oval(root,0x943352,0,11,0,9,1,9,'skin');
 const pool=group(root,0,-1.976,0);
 mesh(pool,grid(100,66,(u,v)=>{
  const a=u*TAU,d=.04+v*11.92,c=.88+.098*sin(v*28+a*2);
  return [d*cos(a),.137*sin(v*32+a*2)+.122*v,d*sin(a),1,c,.86]
 },false,true),0xffaa30,'water');
 const foam=[],ripples=[];
 for(let i=0;i<4;i++){
  const r=ring(pool,i%2?0xffdd5a:0xffcc45,0,.071,0,2.4+1.71*i,.052,'sweet',true);
  r.scale.set(1,.981,.78);
 }
 for(let i=0;i<130;i++){
  const a=TAU*rnd(),r=8.18+rnd()*2.03,n=.25+rnd()*.461;
  foam.push([r*sin(a),.143,r*cos(a),n,n*.8,n]);
 }
 inst(pool,pebbleGeo,0xffe09e,'sweet',foam);
 for(let i=0;i<74;i++){
  const r=.06+.21*rnd(),x=(rnd()-.5)*16,z=-9+14*rnd();
  const b=group(root,x,0,z);
  oval(b,i%4?0xffc240:0xf8ffaa,0,0,0,r,r,r,i%4?'glass':'sweet');
  oval(b,0xfff49b,-r*.38,r*.44,r*.659,r*.249,r*.168,r*.124,'light',.6);
  ripples.push([b,rnd()*.5+.23,rnd()]);
 }
 // The scientist's mixing bench sits on two floating pressure tanks.
 for(let s of [-1,1]){
  const unit=group(root,5.64*s,-.16,-4.4);unit.rotation.y=-s*.37;
  const liquid=s>0?0xa5e431:0x12d8dd;
  for(let i=0;i<2;i++){
   const vat=group(unit,s*i*1.805,0,-.528*i);vat.scale.setScalar(1-i*.29);
   drum(vat,liquid,0,.146,0,.873,.873,2.924,'sweet',true);
   drum(vat,0x65fdf2,0,.464,0,.956,.956,3.473,'glass',true);
   for(const h of [-1.204,1.997]){
    drum(vat,blue,0,h,0,1.063,1.063,.393,'gloss',true);
    ring(vat,0xfcf4d2,0,h+.193,0,1.036,.092,'sweet',true);
   }
   oval(vat,0xff7d3a,0,2.315,0,.57,.396,.57,'sweet');
   for(let j=0;j<5;j++)box(vat,white,-.096,.472*j-.749,.928,.3+j%2*.212,.074,.087,.028,'glow');
   tube(vat,blue,[[0,2.316,0],[0,3.384,0],[-s*1.098,4.316,-.456],[-s*1.68,4.622,-3.88],[-s*1.32,1.544,-4.45]],.192);
  }
  for(let i=0;i<5;i++)halo(root,0xffc358,s*(i+1.2),2.96+sin(i*4),-7.65,1.9,.65)
 }
 const doc=scientist(root);
 const chunks=[];
 for(let i=0;i<3;i++){
  const g=group(root);
  const b=group(g);
  for(let j=0;j<4;j++){
   const leaf=oval(b,[0x3c9f39,0x88ce1e,0xaff148,0xcaf67b][j],.126*j-.172,-.143+j*.068,0,.534-j*.054,.395,.48-j*.044,'sweet',.49-j*.22);
   leaf.rotation.x=.41*cos(i+j)
  }
  for(let j=-1;j<=1;j++)oval(b,0x97dd26,j*.203,-.18,.23,.138,.436,.19,'leafCore',-.46*j);
  b.rotation.z=i*.42-.31;
  const r=ring(g,0xfff391,0,-.633,0,.784,.045,'light',true);r.rotation.x=PI/2;
  chunks.push(g)
 }
 return {root,chunks,doc,update(t,active,portrait,swirl,talk){
  pool.rotation.y=t*.28+swirl*.19;
  doc.g.position.set(portrait?0:-2.78+.28*cos(t*1.1),1.23+.13*sin(t*2.61)+(portrait?.43:0),-2.21);
  doc.g.rotation.y=portrait?0:.351;doc.animate(t,swirl,talk);
  ripples.forEach(([b,s,offset])=>{
   const a=(t*s+offset)%1;b.position.y=-1.9+4.61*a;b.scale.setScalar(.1+1.22*sin(PI*a))
  });
  chunks.forEach((g,i)=>{
   const a=t*.51+i*TAU/3;
   const x=(i-1)*(portrait?1.61:2.864)+.29*sin(a)+(portrait?0:.28);
   g.position.set(x,(portrait?-.38:-.008)+.344*cos(a)+.133*sin(t*3+i)+(i===1?.496:0),.35+sin(a+.78)*.924);
   g.rotation.set(.058*sin(t+i),a,.079*cos(a*4));
  });
 }};
}
Object.assign(Slide,{scientist,cauldron,jewel,poop,drop,petal});
})();
