// Playable mouth, from the incisors to the throat.
(() => {
'use strict';
const {group,rnd,mesh,oval,tube,puff,grid,inst,dotGeo,halo,scene,tween,PI,TAU,smile,eyes}=Slide;
const {sin,cos,pow,max,min}=Math;
function throat(u,v){
 const a=TAU*u,w=3.8+tween(0,.32,v)*2.4-tween(.64,1,v)*4.14+.147*sin(20*v+sin(a*4));
 const round=1+.036*cos(a*7+v*12),shade=.59+.32*pow(v,.72)+.092*cos(a*6);
 return [w*round*cos(a),w*round*sin(a)*.753+.43*v,-2.85-20.25*v,shade,shade*.95,shade];
}
function breakfast(){
 const world=group(scene);
 const inside=group(world);
 const wall=grid(112,72,throat,false,true);
 mesh(inside,wall,0xf0667a,'skin');
 const jaws=[group(inside),group(inside)];
 for(const s of [-1,1])for(const up of [0,1]){
  const side=up?1:-1,q=jaws[up],pts=[];
  for(let i=0;i<8;i++){
   const z=-3.57-i*2.146,x=s*(2.94+1.43*min(i/2.6,1)-.11*max(0,i-5)**2),y=side*(1.66+.38*min(i/3,1)+.051*sin(i*3));
   pts.push([x,y+side*.896,z]);
   const tooth=group(q,x,y,z);tooth.rotation.z=side*s*.31;tooth.rotation.y=-s*.11*cos(i*.51);
   puff(tooth,0xfff4df,0,0,0,.932,1.123,1.031,.436,'china');
   for(let l of [-1,1])for(let k of [-1,1])
    oval(tooth,0xfff4df,l*.417,-side*.875,k*.528,.492,.393,.489,'china');
  }
  tube(q,0xf88a8d,pts,1.385,'skin',false,36,18);
 }
 const tongue=group(inside);
 const ridge=(x,v)=>-1.433+.49*sin(PI*v)+.184*cos(x*2.01)-.047*x*x-.73*pow(1-v,7);
 const lingual=grid(72,87,(u,v)=>{
  const x=(u-.5)*7.05*(.64+.36*tween(0,.19,v));
  const r=.903+.121*cos(x*1.75);
  return [x,ridge(x,v),-1.53-v*19.3,r,.859+.141*r,r]
 });
 mesh(tongue,lingual,0xff7886,'skin');
 const dots=[[],[],[]];
 for(let i=0;i<960;i++){
  const v=rnd()*.91+.03,x=(rnd()-.5)*6.3*(.64+.36*tween(0,.19,v)),r=.033+rnd()*.089;
  dots[i%3].push([x,ridge(x,v),-1.53-v*19.3,r,r*1.07,r]);
 }
 dots.forEach((arr,i)=>inst(tongue,dotGeo,[0xff9491,0xff6e80,0xff8996][i],'sweet',arr));
 oval(inside,0x601739,0,.147,-23.64,4.36,3.61,.58,'soft');
 // Blend the dangling uvula into the paired arches of the soft palate.
 const palate=grid(40,38,(u,v)=>{
  const a=u*TAU,r=.51+.20*cos(2*PI*(v-.194))+3.12*pow(v,4);
  return [r*cos(a),1.862+3.1*v-.18*r*r*cos(a)**2,r*.76*sin(a)-17.26-.21*v];
 },true,true);
 mesh(inside,palate,0xf7788b,'skin');
 oval(inside,0xfa7d8d,0,2.108,-17.26,.651,.817,.526,'skin');
 const buds=[],motes=[];
 for(const [i,x,z] of [[0,-2.1,-9.84],[1,1.899,-11.22],[2,-.064,-14.333]]){
  const b=group(inside,x,ridge(x,(-z-1.53)/19.3),z);
  oval(b,0xe65677,0,.082,0,.734,.24,.767,'sweet');
  for(let i=0;i<7;i++){
   const u=TAU*i/7;oval(b,0xff99a1,.43*cos(u),.185,.46*sin(u),.208,.414,.172,'skin',-.23*cos(u));
  }
  const core=group(b,0,.637,0);
  oval(core,0xffb52d,0,.124,0,.46,.478,.489,'sweet');
  eyes(core,.157,.163,.478,.055);smile(core,0,.036,.481,.096);
  for(let i=-1;i<2;i++)oval(core,0xffea70,i*.149,.578,.127,.043,.158,.061,'sweet',-i*.39);
  halo(core,0xffc83d,0,.4,0,2,.37);
  buds.push(b)
 }
 for(let i=0;i<47;i++){
  const b=group(inside,(rnd()-.5)*8,rnd()*5-1,-2-rnd()*18),r=.047+rnd()**2*.166;
  oval(b,0xffffff,0,0,0,r,r,r,'glass');oval(b,0xffecd8,-r*.32,r*.58,.54*r,.23*r,.123*r,.08*r,'glow',.32);
  motes.push([b,b.position.y]);
 }
 return {world,buds,inside,update(t,bite=0){
  jaws[0].position.y=.59*bite;jaws[1].position.y=-.82*bite;
  tongue.position.y=.03*sin(t*2.44)+.16*bite;
  motes.forEach(([b,y],i)=>{b.position.y=y+.39*sin(t*1.12+i*4.5);b.rotation.z=.44*sin(t*2.72+i)});
 }};
}
Object.assign(Slide,{breakfast});
})();
