// Three flight courses. Distances are measured along the same path as the camera.
(() => {
'use strict';
const {T,group,mesh,oval,ring,tube,grid,inst,dotGeo,halo,makeStar,
 scene,clamp,tween,mix,PI,TAU,poop,jewel,drop,cell}=Slide;
const {sin,cos,pow,max,min,abs}=Math;
const white=0xfff9e0,mint=0x63fff1,ink=0x202045;

// The same troublemaker who hides behind the heart in town.
function trouble(parent){
 const root=group(parent),g=group(root),arms=[],pupils=[],stalks=[],shoes=[],brows=[];
 const jelly=0x148bec,mask=0x262067,navy=0x191038;
 // Pear-shaped, with a little shadow under the bandit's mask and scalloped crown.
 mesh(g,grid(72,48,(u,v)=>{
  const a=u*TAU,b=(v-.5)*PI,h=sin(b),r=cos(b)*(1-.103*h+.015*cos(7*a)*cos(b));
  const x=1.01*r*sin(a),y=.958*h,z=.899*r*cos(a);
  const shade=1-.32*Math.exp(-((abs(x)-.37)**2+(y-.049)**2)*5)*max(0,z);
  return [x,y,z,.57+.38*h,(.83+.26*h)*shade,(.91+.104*h)*shade]
 },false,true),jelly,'jelly');
 for(let i=0;i<11;i++){
  const a=(i+.5)*TAU/11,side=sin(a),h=cos(a);
  if(h<-.72||abs(h)<.24)continue;
  const stem=group(g,.83*side,.83*h,-.094);
  stem.rotation.z=-a;stalks.push([stem,a]);
  const tall=h>.7;
  const d=tall?.588:.424;
  mesh(stem,grid(20,12,(u,v)=>{
   const r=.083+.116*(1-v)**3+.073*v**4;
   return [r*sin(u*TAU),v*d,r*cos(u*TAU),.54+.43*v,.68+v*.32,.88+.12*v]
  },false,true),0x16aafe,'jelly');
  oval(stem,0x27dbf6,0,d,0,tall?.186:.148,tall?.167:.139,.164,'jelly');
  oval(stem,0xc5fff7,-.039,d+.062,.125,.052,.029,.021,'light',.35);
 }
 for(const s of [-1,1]){
  const arm=group(g,s*.779,-.18,.126);arms.push([arm,s]);
  tube(arm,0x176fe4,[[0,0,0],[s*.269,-.058,.105],[s*.408,.046,.213]],.142,'jelly',false,20,16);
  const fist=group(arm,s*.46,.107,.25);
  oval(fist,0x5141a1,0,0,0,.25,.221,.228,'glossDark');
  for(let j=-1;j<=1;j++)oval(fist,0x6750b8,s*j*.108,.073,.151,.099,.124,.083,'sweet',s*-.15);
  oval(fist,0x8570de,s*-.14,-.047,.169,.113,.083,.084,'sweet',s*.4);
  shoes.push(oval(g,0x343277,s*.353,-.88,.159,.245,.199,.336,'gloss',s*.31));
  // The raised indigo eye mask follows the round front of his head.
  const eye=group(g,s*.357,.144,.748);
  eye.rotation.y=s*.353;eye.rotation.x=-.1;
  oval(eye,0x164599,0,-.044,-.062,.492,.414,.159,'soft',s*.27);
  oval(eye,mask,0,0,0,.476,.401,.168,'glossDark',s*.27);
  oval(eye,white,-s*.018,-.004,.104,.343,.319,.16,'china');
  const pupil=group(eye,0,-.013,.23);pupils.push([pupil,s]);
  oval(pupil,0x115096,0,0,0,.191,.226,.077,'glossDark');
  oval(pupil,0x2fefdb,0,-.034,.021,.17,.186,.064,'sweet');
  oval(pupil,0x17102e,0,.018,.056,.149,.185,.067,'glossDark');
  oval(pupil,0xffffff,-.046,.094,.114,.053,.059,.021,'glow');
  oval(pupil,0xc1fffc,.076,-.054,.114,.023,.022,.01,'light');
  const brow=group(eye,-s*.02,.208,.224);brows.push([brow,s]);
  tube(brow,navy,[[-s*.306,-.082,0],[-s*.18,-.045,.039],[s*.057,.052,.05],[s*.278,.08,-.017],[s*.347,.071,-.064]],.08,'soft',false,24,14);
  oval(brow,navy,-s*.306,-.082,0,.08,.08,.08);
  oval(brow,navy,s*.347,.071,-.064,.08,.08,.08);
  const cheek=group(g,s*.622,-.262,.68);cheek.rotation.y=s*.61;
  for(const [x,y,r] of [[0,0,.052],[.104,.073,.037],[.132,-.034,.027],[-.074,-.086,.023]])
   oval(cheek,0x51edff,s*x,y,-.014,r,r,r*.46,'sweet');
  for(const [x,y,r] of [[.221,.687,.058],[.108,.763,.032],[.602,.594,.049],[.81,-.426,.066]]){
   const z=.902*Math.sqrt(max(0,1-x*x/(1-.094*y)**2-(y/.958)**2));
   oval(g,0x28bcf8,x*s,y,z,r,r,r*.94,'jelly');
  }
 }
 const grin=group(g,.02,-.337,.832);grin.rotation.z=.13;grin.rotation.x=.31;
 oval(grin,0x1056aa,0,-.021,-.032,.36,.199,.068,'soft');
 oval(grin,navy,0,0,0,.339,.179,.066,'soft');
 oval(grin,0xff5b8f,.019,-.086,.046,.176,.074,.042,'sweet');
 for(const s of [-1,1])oval(grin,white,s*.187,.09,.052,.062,.094,.036,'china',-.152*s);
 function animate(t,aim,calm,charge=0,steal=false){
  const wobble=sin(t*5.1)*calm;
  for(const [p,s] of pupils)p.position.x=-s*.056+aim*.058;
  for(const [m,s] of brows)m.rotation.z=s*(.173+.191*charge+.074*wobble);
  for(const [m,a] of stalks)m.rotation.z=-a+.16*sin(6*t+a*3)*calm;
  for(const [m,s] of arms){
   m.rotation.z=s*(.244+.494*sin(t*6+s)*calm+charge*.4);
   m.rotation.y=-s*(.11+.65*charge);
  }
  for(const [i,m] of shoes.entries())m.position.z=.21+.175*sin(t*8+i*PI)*calm;
  g.rotation.z=.106*wobble+(steal?-.22:.046);g.rotation.y=.227*aim;
  const squash=.036*sin(t*6)*calm;g.scale.set(1-squash,1+squash,1+.094*charge);
  grin.scale.y=.749+.149*wobble+.28*charge;
 }
 return {root,animate};
}
function magnet(parent){
 const orb=group(parent),m=group(orb);
 oval(orb,white,0,0,0,.975,.975,.975,'glass');
 const handle=[];
 for(let i=0;i<=20;i++){
  const a=i*PI/20;
  handle.push([.395*cos(a),-.091-.397*sin(a),.026])
 }
 handle.unshift([.395,.254,.026]);handle.push([-.395,.254,.026]);
 tube(m,0xfb246a,handle,.178,'gloss',false,56,18);
 for(const s of [-1,1]){
  oval(m,white,s*.395,.324,.023,.18,.209,.178,'china');
  ring(m,0xffc435,s*.395,.233,.023,.166,.022,'gold',true);
  makeStar(m,0xffed77,s*.52,.727,.014,.209,4,'light');
 }
 ring(orb,mint,0,0,0,.964,.052,'light');
 halo(orb,mint,0,.01,-.15,3.1,.46);
 m.rotation.z=-.314;
 return orb;
}
function guide(parent){
 const g=group(parent);
 for(const s of [-1,1]){
  const pts=[[s*.179-.151,.262,0],[s*.179+.083,0,0],[s*.179-.151,-.262,0]];
  tube(g,mint,pts,.089,'light',false,20,14);
  for(const p of [pts[0],pts[2]])oval(g,white,...p,.089,.089,.089,'light')
 }
 halo(g,0x00ffe6,0,.01,0,2.31,.56);
 return g;
}
function powers(root){
 const g=group(root),shell=group(g),orbit=group(g),wake=[];
 const dome=oval(shell,0xedfdff,0,0,0,1.019,.996,1.03,'glass');
 dome.renderOrder=4;
 ring(shell,0x3bfff2,0,0,-.14,1.012,.024,'light');
 for(let j=0;j<3;j++){
  const a=j*TAU/3;
  oval(shell,white,cos(a)*.98,sin(a)*.98,.21,.042,.077,.037,'glow',a);
 }
 for(let i=0;i<2;i++){
  const c=i?0xff5bae:0x74ffff;
  const loop=ring(orbit,c,0,0,0,1.14,.022,'light');
  loop.rotation.x=1.31;loop.rotation.y=i?-.534:.534;
  for(let s of [-1,1])oval(loop,c,s*1.14,0,0,.061,.061,.061,'glow');
 }
 for(let i=0;i<10;i++)wake.push(oval(g,i%2?0x84feff:white,0,0,0,.017,.017,.076,'glow'));
 return (t,ship,run,boost,calm)=>{
  g.position.copy(ship.position);g.scale.setScalar(ship.scale.x/.476);
  shell.visible=run.guarded;shell.rotation.z=t*.817*calm;
  orbit.visible=run.pulls>0;orbit.rotation.z=-t*1.954*calm;
  wake.forEach((b,i)=>{
   const k=(t*1.61+i*.319)%1;
   b.visible=calm>.2&&(boost>.21||run.pulls>0);
   b.position.set(.64*sin(i*4)*(1+.52*k),cos(i*4)*.303-.061,.32+1.86*k);
   b.scale.setScalar(.029*sin(k*PI));b.scale.z*=3.91;
  });
 }
}


// Adjacent stretches share a boundary. Render only nearby walls and props.
function lineWall(root,kind,path,length,rnd){
 const parts=[],blood=kind==='blood',gut=kind==='gut';
 const tint=blood?0xce3556:gut?0xff9b66:0xff7086;
 const size=24;
 for(let p=-8;p<length+12;p+=size){
  const part=group(root),floaters=[],lights=[],beads=[];
  const wall=grid(76,90,(u,v)=>{
   const d=p+v*size,a=TAU*u,[x,y,z]=path(d);
   const h=d/length;
   const wave=sin(d*.175+sin(.114*d)*.72),curl=sin(3*a+.301*d);
   const pleat=sin((gut?9:7)*a+d*.43+.73*sin(.47*d)+.653*wave);
   const crease=pow(.5+.5*cos((gut?1.37:1.138)*d+.46*curl+.542*wave),2);
   const bulge=pow(.5+.5*pleat,2);
   const ridge=blood?.12*crease:crease*(gut?.53:.89);
   const r=5.614+.274*wave+.182*curl-ridge-(gut?.486:blood?.156:.226)*bulge;
   const shade=.85+.133*crease+.086*bulge+.12*sin(d*.497+.66*curl)+.088*sin(2*a+d*.17);
   const gleam=.5+.5*cos(h*PI*6+.71*curl);
   return [x+sin(a)*r,y+cos(a)*r,z,shade*(.94+.069*gleam),
     shade*(.81+.311*gleam),shade*(.765+.44*(1-gleam))]
  },true,true);
  mesh(part,wall,tint,'lining');
  for(let i=0;i<76;i++){
   const d=p+rnd()*size,[x,y,z]=path(d),a=rnd()*TAU,r=4.36+rnd()*.976,s=.024+rnd()*.074;
   beads.push([x+sin(a)*r,y+cos(a)*r,z,s,s,s]);
   if(i<36){
    const fr=2.2+rnd()*2.4;
    lights.push([x+sin(a)*fr,y+cos(a)*fr,z,.017+rnd()*.031]);
   }
   if(i<(blood?24:gut?13:16)){
    const b=group(part),k=.45+rnd()*.61;
    if(blood){
     const m=cell(b,0,0,0,.686*k);m.rotation.set(rnd()*PI,rnd(),rnd()*PI);
    }else if(gut){
     drop(b,0x32c4fb,.314*k);halo(b,mint,0,0,0,1.15*k,.328);
    }else{
     oval(b,white,0,0,0,.333*k,.323*k,.344*k,'glass');
     oval(b,white,-.103*k,.16*k,.246*k,.074*k,.049*k,.043*k,'light',.37);
    }
    floaters.push([b,d,a]);
   }
  }
  inst(part,dotGeo,blood?0xfe5366:0xffbc98,'sweet',beads);
  inst(part,dotGeo,0xfff0ba,'glow',lights);
  parts.push({part,p,floaters});
 }
 const end=group(root,...path(length+8));
 oval(end,gut?0xbbfcff:0xffe1ac,0,0,0,7.5,7.5,.45,'glow');halo(end,0xffedf3,0,0,2,14,1);
 return (t,d,calm)=>{
  for(const {part,p,floaters} of parts){
   part.visible=p+size>d-9&&p<d+35;
   if(!part.visible)continue;
   for(const [g,s,a] of floaters){
    g.visible=s>d-7&&s<d+29;
    if(!g.visible)continue;
    const b=path(s),r=gut?3.31+1.953*((.381*t*calm+s*.078)%1):3.91+.43*sin(.98*t*calm+a);
    const angle=a+.177*cos(t*calm);
    g.position.set(b[0]+r*sin(angle),b[1]+r*cos(angle),-s+1.26*sin(t*calm+s));
    g.rotation.x=t*calm*(blood?.96:.32)+a;g.rotation.z=t*calm*(blood?.37:.07);
   }
  }
 }
}

// Each row is one leg. Z is a dodge, M is an optional magnet.
// The left / right and vertical patterns deliberately differ on the two routes.
const plans={
 gulp:['1 6 2 3 4 5 Z 8 Z 7','7 M 3 5 Z 2 Z 8 6 1 Z 4','6 Z 1 M 4 Z 7 3 Z 5 2 Z 8'],
 blood:['7 3 5 Z 4 M 2 8 Z 4 6 1 Z 5','2 Z 5 1 Z 6 M 7 8 3 Z 4 5 7','8 6 Z 1 7 Z 4 M 5 Z 2 3 Z 6 4'],
 gut:['6 4 1 Z 7 M 3 Z 8 5 1 Z 4 2','3 M 2 Z 5 6 8 Z 1 4 Z 7 2 3','1 Z 8 6 Z 4 M 2 1 Z 7 3 Z 4 8']
};
const lanes=[[0,0],[-1.73,.18],[1.63,.027],[-.31,-1.349],[-1.29,1.22],[1.35,-1.062],[.734,1.246],[-1.745,-.9],[1.84,.87]];
function course(kind){
 const root=group(scene),items=[],blood=kind==='blood',gut=kind==='gut',gulp=kind==='gulp';
 const legSize=gulp?8:10;
 let seed=blood?439:gut?561:135;
 const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 function path(d){
  const k=blood?1.5:gut?3.5:.02;
  return [3.32*sin(d*.060+k)+.98*cos(d*.106+k)+.66*sin(d*.049),
   1.93*sin(d*(gut?.075:.086)+k)+.53*sin(d*.144+k*.4)-d*.031,-d];
 }
 const zig=trouble(root),arrow=guide(root),bonus=magnet(root),buffs=powers(root);
 const train=gut?poop(root,.65):null;
 let last=0,index=0;
 plans[kind].forEach((row,leg)=>{
  for(const symbol of row.split(' ')){
   const special=symbol==='Z'||symbol==='M';
   const prev=items[items.length-1];
   const gap=symbol==='Z'?(gulp&&index===6?63:34+2*leg):prev?.kind==='zig'?24:19+leg;
   const d=last+gap;last=d;
   if(special){
    const side=prev.x>0?-1:1;
    items.push({kind:symbol==='Z'?'zig':'magnet',d,gap,leg,side,x:side*1.53,y:leg===1?-1.04:.831,
     a:symbol==='Z'?zig.root:bonus});
    continue
   }
   const [x,y]=lanes[Number(symbol)],a=group(root);
   const c=blood?0xffcc19:gut?0x4bffff:0xffd33e;
   const loop=ring(a,c,0,0,0,1.223,.083,'light');
   ring(a,0xfffdea,0,0,.017,1.231,.033,'glow');
   for(let j=0;j<8;j++){
    const b=j*PI/4;
    oval(a,white,1.232*cos(b),1.232*sin(b),0,.082,.082,.081,'light');
   }
   const reward=blood?jewel(a,1.055):gut?drop(a,0x51d9ff,.549):makeStar(a,0xffba0e,0,0,0,.899,5,'gloss');
   halo(a,c,0,0,.016,3.6,.322);
   items.push({kind:'ring',d,leg,x,y,a,loop,reward,k:index++});
  }
 });
 const length=last+14;
 const walls=lineWall(root,kind,path,length,rnd);
 // Soft banks of running lights separate the three stretches.
 const arches=items.filter(it=>it.kind==='ring'&&(it.k+1)%legSize===0).map(it=>{
  const d=it.d+6.5,g=group(root,...path(d));
  const lamp=blood?0xffdc5a:gut?0x5afff4:0xff95cd;
  const lights=[];
  for(let i=0;i<32;i++){
   const a=TAU*i/32;
   for(let j=0;j<3;j++){
    const r=3.97+j*.126;
    lights.push([r*sin(a),r*cos(a),-j*.452,.066,.066,.156]);
   }
   if(i%4===0)halo(g,lamp,3.94*sin(a),3.94*cos(a),-.52,1.55,.506);
  }
  inst(g,dotGeo,lamp,'light',lights);
  ring(g,lamp,0,0,-1.615,4.04,.056,'light');
  return {d,g};
 });
 // Zig casts a segmented warning ring. Its centre is the collision point.
 const danger=group(root),loot=Array.from({length:6},()=>{
  const a=blood?jewel(root,.4):gut?drop(root,0x50faff,.25):makeStar(root,0xffc833,0,0,0,.31,5,'light');
  a.visible=false;return a
 });
 for(let i=0;i<4;i++){
  const a=i*PI/2+.28;
  const arc=mesh(danger,new T.TorusGeometry(1.47,.041,10,24,.97),0xffdf93,'light');
  arc.rotation.z=a;
  const band=mesh(danger,new T.TorusGeometry(1.55,.047,10,24,.97),0xff4427,'gloss');
  band.rotation.z=a;
 }
 const rush=group(root);
 // Tangential streaks follow the centre line, away from the playable lanes.
 const streams=Array.from({length:32},(_,i)=>{
  const g=oval(rush,i%3?0xffeaaf:mint,0,0,0,.014,.014,.32,'light');
  return {g,theta:TAU*i*.382,r:3.07+1.33*rnd(),offset:rnd(),size:.6+rnd()*.64};
 });
 let tumble=null;
 const onPath=(a,d,x,y)=>{
   const b=path(d);a.position.set(b[0]+x,b[1]+y,-d);
 };
 function reset(){
  tumble=null;
  for(const it of items){
   it.a.visible=false;it.escape=null;it.aim=null;it.warned=false;it.a.rotation.z=0;it.a.scale.setScalar(1);
   onPath(it.a,it.d,it.x,it.y);
  }
  for(const piece of loot)piece.visible=false;
  arrow.visible=danger.visible=false;
 }
 reset();
 return {root,path,items,arrow,reset,length,legSize,count:index,buffs,
  encounter(t,item,stolen=null){
   tumble={start:t,x:item.u,y:item.v,dir:item.u<0?1:-1,stolen};
   arrow.visible=danger.visible=false
  },
  update(t,d,gate,pos,calm,speed){
  walls(t,d,calm);
  const force=clamp((speed-8)/19);
  rush.visible=calm>.2&&force>.05;
  if(rush.visible)for(const {g,theta,r,offset,size} of streams){
   const left=17*((offset+d/17)%1),z=d+14-left;
   const p=path(z),q=path(z+1);
   g.position.set(p[0]+r*cos(theta),p[1]+r*sin(theta),p[2]);
   g.rotation.y=p[0]-q[0];g.rotation.x=q[1]-p[1];
   const fade=sin(left*PI/17);
   g.scale.set(.016*fade,.016*fade,(.12+force*.92)*size*fade);
  }
  for(const portal of arches){
   const left=portal.d-d;
   portal.g.visible=left>-6&&left<30;
   if(portal.g.visible)portal.g.rotation.z=.42*t*calm;
  }
  if(train){
   const x=2.04*sin(t*1.17*calm);
   onPath(train,d+3.68,x,-1.948+.22*abs(sin(t*3.6*calm)));
   train.rotation.z=-.245*cos(t*1.22*calm);train.scale.setScalar(.39+.147*d/length);
  }
  const item=items[gate];
  zig.root.visible=false;bonus.visible=false;arrow.visible=danger.visible=false;
  if(tumble){
   const {start,x,y,dir,stolen}=tumble;
   const bounced=stolen===null;
   const f=clamp((t-start)/(bounced?.68:.99));
   zig.root.visible=f<1;
   if(bounced){
    onPath(zig.root,d+.83+5*f,x+dir*3.63*f,y+2.4*sin(f*PI*.8));
    zig.root.rotation.z=dir*f*TAU*calm;
   }else{
    // Snatch the cargo and swing away from the next target.
    const bank=tween(0,.4,f),escape=tween(.6,1,f);
    onPath(zig.root,d+.81+2*bank+5*escape,mix(x,-dir*(1.78+1.75*escape),bank),mix(y,.88,bank)+escape*1.4);
    zig.animate(t,dir,calm,1,true);
    for(let j=0;j<loot.length;j++){
     const piece=loot[j],p=clamp((f-j*.063)/.423);
     piece.visible=p>0&&p<1&&j<stolen;
     if(piece.visible){
      onPath(piece,d+.3,pos.x,pos.y+.117);
      piece.position.lerp(zig.root.position,p);
      piece.position.y+=.59*sin(p*PI);
      piece.rotation.z=dir*TAU*p;
     }
    }
   }
   zig.root.scale.setScalar(bounced?1-f*f:1-.75*tween(.58,1,f));
   if(f===1){tumble=null;zig.root.rotation.z=0}
  }
  for(let i=0;i<items.length;i++){
   const it=items[i],left=it.d-d;
   if(it.kind!=='ring')continue;
   if(it.escape){
    const f=clamp((t-it.escape.t)*1.53);
    it.a.visible=f<1;
    it.a.position.y=it.escape.y+f*4.46;it.a.scale.setScalar(1-f);
    if(f===1)it.escape=null;
    continue;
   }
   it.a.visible=i>=gate&&left<30;
   if(!it.a.visible)continue;
   const sway=it.leg===0?0:it.leg===1?.374:.526;
   const amp=sway*calm*tween(3,10,left);
   it.u=it.x+amp*sin(t*1.65+i);it.v=it.y+amp*cos(t*1.46+i)*.831;
   onPath(it.a,it.d,it.u,it.v);
   it.reward.rotation.y=.663*sin(2.13*t+i);
   it.loop.scale.setScalar(1+.034*cos(5*t+i));
  }
  if(!item||item.kind==='ring')return;
  const left=item.d-d;
  item.a.visible=true;
  if(item.kind==='zig'){
   // Commit to the starting lane, feint in from the side, then lunge.
   // We move Zig along the curve as the pilot closes on a fixed hit plane.
   if(!item.aim)item.aim={x:pos.x*.91,y:pos.y*.91};
   const x=item.aim.x,y=item.aim.y;
   const f=clamp(1-(left-.77)/(item.gap+.33));
   const arrive=tween(0,.32,f),charge=tween(.43,.99,f);
   const range=.77+9.77*(1-f*f*f);
   item.u=mix(item.side*3.78,x,arrive);
   item.v=mix(1.73,y,arrive)+(.25*calm*sin(7*t)+.5*sin(f*TAU))*(1-charge);
   onPath(zig.root,d+range,item.u,item.v);
   zig.root.scale.setScalar(mix(1.31,1.01,charge)+.075*sin(PI*arrive));
   zig.animate(t,clamp((pos.x-item.u)*.727,-1,1),calm,charge);
   danger.visible=true;danger.rotation.z=.86*t*calm;
   danger.scale.setScalar(1.04+.102*calm*sin(11*t));
   onPath(danger,d+range+.21,x,y);
   const s=x>0?-1:1,up=y>0?-1:1;
   item.safe=item.leg===1?0:s*2.14;
   item.safeY=item.leg===0?-.107:up*(item.leg===1?1.74:1.27);
   arrow.visible=f>.06;
   onPath(arrow,d+range-.15,item.safe,item.safeY);
   arrow.rotation.z=Math.atan2(item.safeY,item.safe);
   arrow.scale.setScalar(1.58+calm*.135*sin(t*7.3));
  }else{
   item.u=item.x;item.v=item.y+calm*.155*sin(t*3.3);
   onPath(bonus,item.d,item.u,item.v);
   bonus.rotation.z=calm*.198*sin(4*t);
  }
 }};
}
// The same pilot and capsule appear in the recovery shot.
function recovery(){
 const root=group(scene),band=group(root),flares=[],lights=[];
 const zig=trouble(root);
 halo(root,0x726fff,0,.86,-4,18,.98);
 halo(root,0xeb8bff,2.3,.2,-3.5,12,.57);
 halo(root,0x04abe8,-3.73,.74,-2,9,.65);
 for(let i=0;i<48;i++){
  const a=i*2.4,r=2.9+3.61*(.5+.5*cos(i*.77));
  const x=r*sin(a),y=r*cos(a)*.71,z=-1.5-(i%5)*.48,s=.061+(i%6)*.052;
  const o=i%4?oval(root,white,x,y,z,s,s,s,'glass'):makeStar(root,0xe8dcff,x,y,z,s*.72,4,'light');
  lights.push([o,x,y]);
 }
 for(let i=0;i<5;i++){
  const a=group(band);
  makeStar(a,0xffcc37,0,0,0,.151,5,'gloss');
  halo(a,0xffb327,0,0,0,.57,.52);flares.push(a);
 }
 const loop=ring(band,0xffeba4,0,0,0,.787,.01,'light',true);
 loop.rotation.x+=.16;
 return {root,update(t,scale,calm,ship){
  lights.forEach(([o,x,y],i)=>{o.position.y=y+.18*cos(t*.85+i)*calm;o.rotation.z=t*.35*calm+i});
  const x=scale*1.73;
  zig.root.position.set(x,scale*.735+.067*sin(4*t)*calm,-.47);
  zig.root.scale.setScalar(.368*scale);zig.root.rotation.z=-.25;
  zig.animate(t,-1,calm,.2);
  band.scale.setScalar(scale);
  band.position.copy(ship.position);band.position.y+=1.688*scale;
  band.rotation.z=.115*sin(2.72*t)*calm;
  flares.forEach((o,i)=>{
   const a=i*TAU/5+t*2.046*calm;
   o.position.set(.79*sin(a),.125*cos(a),-.79*cos(a));o.rotation.z=.43*sin(t*4+i);
  })
 }}
}
Object.assign(Slide,{course,recovery});
})();
