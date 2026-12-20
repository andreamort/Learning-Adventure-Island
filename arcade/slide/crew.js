// Flight hardware and passengers.
(() => {
'use strict';
const {group,oval,grid,mesh,ring,tube,puff,makeStar,halo,PI,TAU,clamp}=Slide;
const {sin,cos,abs}=Math;
const ink=0x24224a,ivory=0xfffaf0,orange=0xff563c,teal=0x12c9ce,gold=0xffbc1b;
function eyes(p,x,y,z,r){
 const pair=group(p,0,y,z);
 for(let s of [-1,1]){
  oval(pair,0x28162e,x*s,0,0,r,r*1.22,r*.63,'glossDark');
  oval(pair,0xffffff,x*s-.28*r,.51*r,.56*r,r*.28,r*.28,r*.12,'glow');
 }
 return pair;
}
function smile(p,x,y,z,r){
 return tube(p,0x5d273e,[[-1,.36],[-.64,-.1],[0,-.29],[.64,-.1],[1,.36]].map(([a,b])=>[a*r+x,b*r+y,z+(1-a*a)*r*.11]),.148*r);
}
function pilot(p,h){
 const light=[0xffe0bf,0xffbd8b,0xe5986b,0xbb714d,0x8c4c34,0x593128][h?.skin]||0xffb37e;
 const hair=[0x2e1c2b,0x693223,0xba4f25,0xefac4a,0xf9dbae,0xf07e99,0x7957c4,0x237b91][h?.hair]||0x783420;
 const suit=[0xffb118,0xff6055,0xfa81ac,0x995be7,0x417bef,0x13b7b1,0x53b756,0xfff5dc,0x323767][h?.shirt]||teal;
 const iris=[0x452635,0x99512b,0x396d54,0x326eab,0x7549a7][h?.eye];
 const body=group(p,0,.644,-.015);
 oval(body,suit,0,-.24,0,.38,.35,.31,'cloth');
 const head=group(body,0,.095,0);
 oval(head,ivory,0,.059,-.019,.522,.507,.509,'gloss');
 oval(head,ink,0,.011,.073,.484,.46,.44,'gloss');
 oval(head,light,0,-.006,.143,.431,.397,.436,'skin');
 head.rotation.y=PI;
 oval(head,0xff9462,0,-.09,.573,.043,.031,.036);
 const gaze=eyes(head,.163,-.025,.538,.065);
 if(iris)for(const s of [-1,1])oval(gaze,iris,s*.163,-.004,-.012,.074,.089,.044,'glossDark');
 const mouth=smile(head,0,-.164,.549,.08);
 const tired=group(head);
 tube(tired,0x532839,[[-.061,-.209,.52],[0,-.178,.542],[.061,-.209,.52]],.012,'soft',false,18);
 for(const s of [-1,1]){
  tube(tired,0x3b2036,[[.089*s,-.02,.564],[.16*s,-.054,.551],[.232*s,-.024,.516]],.015,'soft',false,20,12);
  oval(tired,0xff7764,s*.217,-.115,.501,.063,.035,.021,'soft').rotation.y=s*.521;
 }
 oval(tired,0x6bf1ff,.328,.078,.419,.033,.059,.03,'water',.32);
 tired.visible=false;
 for(const s of [-1,1]){
  oval(head,0xff8173,s*.257,-.127,.454,.064,.034,.022,'soft').rotation.y=s*.64;
  oval(head,hair,s*.153,.1,.538,.071,.018,.018,'soft',s*-.16);
  oval(head,teal,s*.475,.038,-.02,.105,.206,.221,'gloss');
  oval(head,gold,s*.535,.04,-.012,.065,.124,.134,'gloss');
  oval(body,ivory,s*.295,-.211,-.339,.106,.105,.128,'gloss');
  tube(body,ink,[[s*.31,-.29,-.345],[s*.345,-.12,-.345]],.029);
 }
 // Match the saved fringe within the fixed flight helmet.
 if([1,2,8,10,14].includes(h?.cut)){
  for(let i=-2;i<=2;i++)oval(head,hair,i*.122,.231-.018*i*i,.421-.013*i*i,.112,.125,.108,'cloth',i*.31);
 }else if(h?.cut===11||h?.cut===12){
  for(let i=-2;i<=2;i++)oval(head,hair,i*.128,.242-.017*i*i,.429-.014*i*i,.059,.125,.079,'cloth',-.315);
 }else if(h?.cut!==6&&h?.cut!==7)for(const [x,y,z,a,r] of [[-.186,.24,.354,.66,.21],[.142,.262,.36,-.46,.219],[.002,.253,.421,.65,.135]]){
  oval(head,hair,x,y,z,r,.099,.105,'cloth',a)
 }
 for(let i=-1;i<=1;i++)ring(head,i?ink:teal,0,.03,-.414,.131-i*.009,.013,'gloss');
 makeStar(head,gold,0,.036,-.455,.112);
 return (t,peek,sick)=>{tired.visible=sick;gaze.visible=mouth.visible=!sick;
  head.rotation.x=sick?.147+.042*sin(t*3):0;
  gaze.scale.y=.09+.91*clamp(14*abs(sin(t*1.26+1.2)));head.rotation.z=.07*sin(t*3);
  head.rotation.y=PI+.078*sin(2*t)+-peek*1.46;body.position.y=(sick?.789:.64)+.019*sin(t*4)};
}
function capsule(){
 const root=group(),p=group(root),jets=[],vents=[];
 // The canopy and cowl ride on a continuous body of revolution with separate enamel bands.
 function panel(z0,z1,r0,r1,c,k='gloss',round=false){
  const g=grid(52,round?16:3,(u,v)=>{
   const t=u*TAU,z=z0+v*(z1-z0),r=r0+(r1-r0)*v+(round?.22*sin(v*PI):0);
   return [r*sin(t),r*.78*cos(t)-.069,z]
  },false,true);
  mesh(p,g,c,k);
 }
 oval(p,orange,0,-.069,-.684,.808,.636,.751,'gloss');
 panel(-.695,-.457,.81,.867,orange);
 panel(-.457,-.37,.87,.87,gold);
 panel(-.37,.64,.872,.812,ivory);
 panel(.64,.705,.817,.81,teal);
 panel(.705,1.02,.81,.69,orange);
 panel(1.02,1.109,.694,.566,ink);
 panel(1.1,1.18,.566,.51,0x8299ba,'steel');
 for(const [c,z,r,w] of [[ink,1.178,.48,.068],[0x12cce5,1.211,.383,.054],[0x324377,1.22,.29,.037],[0x9dfbff,1.25,.214,.05]]){
  const b=ring(p,c,0,-.069,z,r,w,c===ink?'gloss':'light');b.scale.y=.8;
 }
 oval(p,0x82fcff,0,-.069,1.22,.385,.31,.075,'glow');
 jets.push(oval(p,0xefffff,0,-.07,1.323,.193,.152,.18,'glow'));
 halo(p,0x29cdff,0,-.07,1.43,1.83,.72);
 for(let s of [-1,1]){
  const fin=group(p,s*.974,0,.22);
  const blade=puff(fin,orange,.02*s,.014,.07,.633,.108,.531,.71,'gloss');
  blade.rotation.y=-s*.62;
  puff(fin,orange,s*.434,.185,.4,.094,.309,.255,.6,'gloss',s*.089).rotation.x=.46;
  oval(fin,ivory,s*.413,.083,.286,.135,.111,.315,'gloss');
  oval(fin,teal,s*.413,.083,.074,.104,.086,.122,'light');
  oval(fin,ink,s*.187,-.021,.114,.207,.212,.481,'gloss');
  ring(fin,ivory,s*.187,-.021,.437,.167,.05,'gloss');
  oval(fin,0x8afaff,s*.187,-.021,.535,.149,.149,.062,'glow');
  jets.push(oval(fin,0x8ffbff,s*.187,-.021,.584,.091,.091,.15,'light'));
  halo(fin,0x4bcfff,s*.187,-.021,.61,.83,.65);
  oval(p,ink,s*.396,-.129,-1.262,.244,.119,.121,'gloss').rotation.y=-s*.48;
  oval(p,0x8cfdff,s*.4,-.11,-1.321,.174,.055,.086,'glow').rotation.y=-s*.48;
  for(let j=0;j<3;j++)vents.push(oval(p,ink,s*.785,.14,.24+j*.112,.046,.109,.03,'gloss',s*-.4));
 }
 const mount=ring(p,ink,0,.301,-.02,.696,.096,'gloss',true);mount.scale.y=1.09;
 ring(p,gold,0,.389,-.02,.664,.034,'gold',true).scale.y=1.09;
 oval(p,ink,0,.314,-.015,.675,.233,.716,'gloss');
 let h;try{h=JSON.parse(localStorage.getItem('lai_hero'))?.model3d}catch{}
 const bob=pilot(p,h);
 const canopy=group(p);
 oval(canopy,0xaffaff,0,.467,-.034,.708,.844,.765,'glass').renderOrder=2;
 // Thin glints follow the curvature of the visor.
 for(let s of [-1,1])tube(canopy,0xe9ffff,Array.from({length:15},(_,i)=>{
  const a=.42+i*.034;return [s*.682*cos(a)*.73,.467+.85*sin(a),-.034+s*.753*cos(a)*.69]
 }),.012,'glow');
 makeStar(p,0xffd741,0,-.04,-1.446,.245,5,'gold');
 return {root,update(t,boost,peek=0,sick=false){
  jets.forEach((j,i)=>{j.scale.z=(i?.15:.21)*(1+boost*1.52+.084*sin(31*t+i))});
  canopy.scale.y=sick?1.117:1;
  bob(t,peek,sick);
 }};
}
Object.assign(Slide,{eyes,smile,capsule});
})();
