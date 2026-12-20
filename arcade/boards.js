(()=>{
'use strict';
const {games,ink,white,gold,red,mint,blue,violet,dist,clamp,pick}=HB,pi=Math.PI;
const colors=[red,blue,gold,mint,violet];
function feel(a,yes,x,y){a.fx(yes?'hit':'miss');if(yes)a.burst(x,y,15)}
games.blink=a=>{
 const {c,path,oval,pad,rect,grad,ball,face,local,star,arrow}=a.p;
 a.theme('#b5e5ff','#decaff');a.controls(['main','blink','Blink']);a.tip('Tap to flip the eyelids');
 let x=240,y=389,vx=0,vy=0,flip=0,score=0,dust=[],round=0,closed=0;
 function rack(){
  dust=Array.from({length:6},(_,i)=>({x:106+i%3*134,y:107+122*Math.floor(i/3),s:i+round*3}));
  x=240;y=389;vx=vy=0
 }
 rack();a.progress(0,12);
 function blink(){
   if(flip>.2)return;flip=.36;closed=.21;a.fx('tap',1.3);
   if(!vy||y>335)kick();
 }
 function kick(){
   let aim=dust.slice().sort((u,v)=>Math.abs(u.x-x)-Math.abs(v.x-x))[0];
   if(!aim)return;
   vy=-570;vx=clamp((aim.x-x)*1.98+(Math.random()-.5)*65,-330,330);
   if(Math.abs(vx)<32)vx=pick([45,-45]);
   a.note(420,.16)
 }
 function step(dt){
  flip=Math.max(0,flip-dt);closed=Math.max(0,closed-dt);
  for(const b of dust)b.x=106+b.s%3*134+(round?32:13)*Math.sin(a.time*1.6+b.s);
  if(!vy&&!vx)return;
  for(let k=0;k<4;k++){
    x+=vx*dt/4;y+=vy*dt/4;vy+=380*dt/4;
    if(x<53||x>427){vx*=-1;x=clamp(x,53,427);a.fx('tap')}
    if(y<57){vy=Math.abs(vy);y=57}
    if(y>=401&&vy>0&&flip>0){kick();y=400}
    if(y>469){x=240;y=389;vx=vy=0;a.tip('Tap to bounce it back');break}
    for(let b of dust){
      if(dist(x,y,b.x,b.y)<45){
        dust=dust.filter(v=>v!==b);score++;a.progress(score,12);feel(a,true,b.x,b.y);vx=clamp(vx+pick([-65,65]),-410,410);
        if(vy>0)vy=-Math.max(vy*.92,328);
        a.tip('Clear the dust!');
        if(!dust.length){if(score===12){a.win();return}round++;rack();a.tip('The dust is moving!');return}
      }
    }
  }
 }
 return {step,action:blink,touch(t){if(t==='down')blink()},draw(){
   pad(14,11,452,489,100,'#9586d7','#7461b4',8);rect(28,26,424,460,90,grad(26,460,'#947ac1','#a0dcee','#58bcce'),white,7);
   for(let i=0;i<22;i++){let u=60+((i*151)%366),v=64+(i*49)%360;oval(u,v,5,5,'#ffffff35')}
   const f=1-.94*Math.sin(pi*closed/.21);
   local(240,170,0,()=>{
     c.scale(1,f);oval(0,5,171,109,'#3b5a8442');
     oval(0,0,169,107,grad(-107,214,'#c5bcd7','#fffcf7','#fffbec','#bfdaeb'),'#e7f1fe',6);
     local((x-240)*.077,Math.max(-6,Math.min(8,(y-170)*.043)),0,()=>{
      oval(0,0,87,87,grad(-87,174,'#245081','#278ead','#65e8d8'),'#36648e',5);
      for(let i=0;i<46;i++){
       let a=i*pi/23;path([[61*Math.sin(a),61*Math.cos(a)],[78*Math.sin(a),78*Math.cos(a)]],'#cbffff33',2.2)
      }
      oval(0,0,54,54,grad(-54,108,'#221a3b','#393059','#463d6d'));
      oval(-26,-33,18,17,'#ffffff');oval(27,14,8,8,'#fffafa');
      path([[-55,-46],[-21,-87,33,-64]],'#f6fdff88',6)
     });
     path([[-170,0],[-125,-151,125,-151,170,0]],'#65568e',13)
   });
   for(let b of dust)local(b.x,b.y,Math.sin(a.time+b.s)*.22,()=>{
     if(a.p.piece(16,0,0,79))return;
     star(0,3,31,'#975072',8);star(0,0,31,'#ed9a56',8);face(0,-1,22,true)
   });
   for(let s of [-1,1]){
    for(let i=0;i<4;i++)ball(39+(s+1)*201,159+i*56,7,i%2?gold:white);
    local(67+(s+1)*173,392,s*(Math.sin(pi*flip/.36)*.81-.29),()=>{
      let u=-s*139;path([[0,6],[u,6]],'#804574',37);path([[0,0],[u,0]],'#ff89a0',35);path([[0,-9],[u,-9]],'#ffcbbe',6);ball(0,0,15,gold)
    })
   }
   if(!vy)arrow(x,y-46-Math.sin(a.time*6)*5,14,-pi/2);
   if(!a.p.piece(13,x,y-2,57)){ball(x,y,21,'#56dbff');face(x,y,16)}
 }};
};

games.antibody=a=>{
 const {path,ball,mark,oval,pad,local,arrow,face,rect,grad,star}=a.p;
 a.theme('#f9c8dd','#cfc8fa');a.tip('Aim for the same shape');
 let score=0,foes=[],angle=-pi/2,shot=null,aim=false,kind=0,bank=0,hover=0;
 function rack(){
  for(let i=0;i<6;i++)foes.push({x:105+i%3*135,y:97+Math.floor(i/3)*116,k:(i+score/6)%3,i});
  kind=pick(foes).k
 }
 rack();a.progress(0,12);
 function antibody(x,y,ang,r=1){
  local(x,y,ang+pi/2,()=>{
    for(const [d,col] of [[13,'#7a5088'],[10,'#f4e6ff']]){
      path([[0,21],[0,-1],[-17,-17]],col,d);path([[0,-1],[17,-17]],col,d)
    }
    for(let s of [-1,1]){ball(s*17,-17,12,colors[kind]);mark(s*17,-17,6,kind,white)}
  },r)
 }
 function target(x,y){angle=clamp(Math.atan2(Math.min(-15,y-438),x-240),-pi+.21,-.21)}
 function fire(){if(shot)return;shot={x:240,y:438,dx:Math.cos(angle),dy:Math.sin(angle)};aim=false;bank=0;a.fx('tap');a.note(360)}
 function step(dt){
   if(!shot&&!aim){hover+=dt;angle=-pi/2+1.18*Math.sin(hover*.95)}
   if(!shot)return;
   for(let i=0;i<4;i++){
    let s=shot;s.x+=s.dx*dt*147;s.y+=s.dy*dt*147;
    if(s.x<45||s.x>435){s.x=clamp(s.x,45,435);s.dx*=-1;bank++;a.note(635,.1)}
    if(s.y<24){shot=null;a.tip('Try aiming a little lower');return}
    for(let f of foes){
      if(dist(s.x,s.y,f.x,f.y)>50)continue;
      if(f.k!==kind){if(!f.glow){a.fx('miss');f.glow=.38}continue}
      foes=foes.filter(b=>b!==f);shot=null;a.progress(++score,12);feel(a,true,f.x,f.y);
      a.tip(bank?'Bank shot!':'Find the next match');
      if(bank)a.fx('magic',1.5);
      if(score===12){a.win();return}if(!foes.length)rack();kind=pick(foes).k;return
    }
   }
 }
 return {step(dt){for(let f of foes)f.glow=Math.max(0,(f.glow||0)-dt);step(dt)},
 touch(t,x,y){if(shot)return;if(t==='cancel'){aim=false;return}if(t==='down')aim=true;if(aim&&y<410)target(x,y);if(t==='up'&&aim)fire()},
 action(k){if(k==='main')fire();else{aim=true;angle=clamp(angle+(k==='left'?-.1:.1),-pi+.21,-.21)}},
 draw(){
  pad(19,9,442,489,75,'#afa2da','#9070b7');rect(35,27,410,449,58,grad(25,451,'#7460a0','#967ad0','#d089bb'),'#fbeafa',5);
  for(let i=0;i<26;i++)star(63+i*87%359,58+i*121%389,3+i%4,'#ffefca66',4);
  for(let s of [38,442])for(let i=0;i<6;i++)ball(s,113+i*53,8,'#8ce8fc');
  if(!shot){
   let x=240,y=438,dx=Math.cos(angle)*16,dy=Math.sin(angle)*16;
   for(let i=0;i<80;i++){x+=dx;y+=dy;if(y<51)break;if(x<45||x>435){x=clamp(x,45,435);dx*=-1}oval(x,y,3,3,'#fff8daaa')}
  }
  for(let f of foes)local(f.x,f.y,0,()=>{
   let col=colors[f.k];if(f.glow)oval(0,0,53,53,null,white,3);
   if(!a.p.piece(10+f.k,0,0,115)){
    for(let i=0;i<8;i++)local(0,0,a.time*.22+i*pi/4,()=>{ball(0,35,10,col)});
    ball(0,0,36,col);face(0,-11,23)
   }
   mark(0,19,12,f.k,white)
  });
  ball(240,438,46,white);ball(240,438,36,'#44396a');
  if(shot)antibody(shot.x,shot.y,Math.atan2(shot.dy,shot.dx),.74);else antibody(240,438,angle,1.26);
 }};
};

games.bandit=a=>{
 const {path,pad,oval,rect,grad,ball,germ,face,local,arrow,text,star}=a.p;
 a.theme('#9be2eb','#e1f4fd');a.tip('Rub soap all over the hand');
 const spots=[[139,117],[207,65],[275,96],[343,151],[72,282],[172,193],[240,169],[308,201],[174,272],[257,284],[334,292],[155,357],[226,394],[300,360]];
 let stage=0,timer=0,beat=0,foams=[],wet=[],soap=[365,429],down=false,bad=0,hide=0,tagged=0,notes=[392,494,587,659,587,494,440,330],active=0;
 a.progress(0,20);
 function rub(x,y){
   let [u,v]=soap;soap=[x,y];
   if(stage===0&&dist(u,v,x,y)>1&&x>34&&x<398&&y>38&&y<447){
     active=.115;
     if(foams.length<145)foams.push([x+18*Math.random()-9,y+18*Math.random()-9,5+Math.random()*11]);
     spots.forEach(([cx,cy],i)=>{if(dist(x,y,cx,cy)<51){
      if(!wet[i]){wet[i]=true;a.fx('tap',1.25)}
      if(i===bad){tagged++;a.fx('hit');a.burst(cx,cy);bad=(bad+5)%spots.length;hide=1.75}
     }})
   }
 }
 function change(k){if(k==='main'&&stage===1){stage=2;a.controls(['main','wipe','Dry']);a.fx('magic');a.tip('Time to dry off!')}else if(k==='main'&&stage===2){stage=3;foams=[];a.win()}}
 return {action:change,touch(t,x,y){if(stage){if(t==='down')change('main');return}if(t==='down'){down=true;soap=[x,y]}if(t==='up'||t==='cancel'){down=false;active=0}if(down)rub(x,y)},
 step(dt){
  if(stage)return;
  if((hide-=dt)<=0){bad=pick(spots.map((_,i)=>i).filter(i=>!wet[i]))??Math.floor(Math.random()*spots.length);hide=2}
  if(active>0&&down){timer=Math.min(20,timer+Math.min(active,dt));active-=dt;
   if(timer>=beat*.4){a.note(notes[beat++%8],.26)}
   a.progress(Math.floor(timer),20)
  }
  if(timer>=20){
    if(wet.filter(Boolean).length!==spots.length){a.tip('Find every gold spot');return}
    if(!tagged){a.tip('Catch the blue germ!');return}
    stage=1;a.fx('hit');a.controls(['main','drop','Rinse']);a.tip('Wash off the bubbles')
  }
 },
 draw(){
  pad(15,15,450,484,125,'#a5e4ec','#6cb7cf');rect(32,30,416,450,111,grad(32,460,'#539dcb','#9be6ed'),'#d3fbff',6);
  for(let i=0;i<12;i++)oval(57+i*157%366,65+i*87%378,8+i%8,8+i%8,null,'#ffffff8c');
  const skin=grad(52,378,'#ffd4a5','#ffb487','#fa966e');
  const hand=[[168,440],[160,406,124,377],[76,343,45,292],[20,247,63,244],[80,241,112,283],[109,118],[107,78,137,80],[167,80,168,118],[171,194],[173,204,177,194],[177,66],[177,28,207,28],[238,28,237,66],[237,175],[240,186,244,174],[245,91],[246,56,274,57],[304,58,305,94],[305,202],[309,212,312,200],[313,149],[314,113,343,114],[373,115,373,153],[374,312],[377,361,331,404],[309,420,308,440]];
  a.p.c.save();a.p.shadow(19);path(hand,'#c87570',5,skin);a.p.c.restore();
  a.p.c.save();a.p.c.clip();
  for(let i=0;i<8;i++)path(hand,'#9a3e4112',31-i*4);
  a.p.c.translate(4,5);path(hand,'#fff5d954',5);a.p.c.restore();
  for(let i=0;i<4;i++){let [x,y]=spots[i];oval(x,y-4,18,22,'#ffe0c0');oval(x-5,y-16,7,3,'#fff2d5')}
  oval(69,273,14,17,'#ffdeb5');
  path([[160,301],[220,342,279,324]],'#d7816488',5);
  path([[194,245],[240,269,319,250]],'#d7816477',4);
  pad(147,418,181,50,19,'#b69aed','#7658ac');
  face(240,445,32);
  if(stage<2){
   for(let [x,y,r] of foams)oval(x,y,r,r,'#edffffc7','#ffffffbc',1.5);
   spots.forEach(([x,y],i)=>{if(wet[i]){for(let j=0;j<3;j++)ball(x+14*Math.sin(j*2),y+14*Math.cos(j*2),12,'#b7f0ff')}else star(x,y,13+3*Math.sin(a.time*5),gold,4)});
   germ(spots[bad][0],spots[bad][1]+3*Math.sin(a.time*5),24,'#3988ca',true);
   local(...soap,-.23,()=>{if(a.p.piece(14,0,0,98))return;pad(-38,-22,76,44,18,'#ff91ac','#db627a');face(0,0,19)});
   if(!down&&stage===0)arrow(334,378,16,-2.1);
  }else if(stage===2){
   for(let i=0;i<27;i++){let y=(a.time*350+i*87)%402+42;path([[75+i*143%320,y],[75+i*143%320,y+18]],'#d5ffffc9',5)}
   pad(274,343,151,103,18,white,'#d58482');for(let i=0;i<4;i++)rect(287+i*35,347,15,95,6,'#ff899b')
  }else for(let [x,y] of spots)star(x,y,10,white,4);
  ball(407,65,34,white);text(Math.max(0,20-Math.floor(timer)),407,65,27)
 }};
};

games.stack=a=>{
 const {path,pad,rect,grad,face,germ,ball,oval,arrow}=a.p;
 a.theme('#ffc9bb','#ffdce7');a.controls(['left','left','Slide'],['turn','turn','Turn'],['right','right','Slide'],['down','down','Drop']);
 a.tip('Fit the piece in the gap');
 const shapes=[[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]]];
 const rotate=m=>{let h=Math.max(...m.map(v=>v[1]));return m.map(([x,y])=>[h-y,x])};
 const width=m=>Math.max(...m.map(v=>v[0]))+1;
 let round=0,piece,hole,x,y,base,swipe,delay=0,hint=0,land=0,dx=0;
 a.progress(0,5);
 function reset(){
   piece=shapes[round];let target=piece;
   for(let i=0;i<[0,1,3,2,1][round];i++)target=rotate(target);
   base=7-Math.max(...target.map(v=>v[1]));
   const left=Math.floor(Math.random()*(8-width(target)));
   hole=target.map(([i,j])=>[left+i,base+j]);x=2;y=0;hint=0
 }
 reset();
 const wanted=(i,j)=>hole.some(([u,v])=>u===i&&v===j);
 function fits(){return piece.every(([u,v])=>wanted(x+u,base+v))}
 function drop(){
   if(fits()){delay=1.3;y=base;a.progress(round+1,5);a.burst(240,353,25);a.fx('hit');a.tip('Germs stay out!')}
   else {y=.1;hint++;a.fx('miss');a.tip(hint>1?'Match the blue outline':'Slide or turn and try again')}
 }
 function action(k){
  if(delay)return;
  if(k==='left')x--;if(k==='right')x++;if(k==='turn'||k==='main'){piece=rotate(piece);y=Math.min(y,base+1-Math.max(...piece.map(v=>v[1]+1)))}
  x=clamp(x,0,7-width(piece));
  if(k==='down')drop()
 }
 function cell(i,j,col,lit){
  let u=34+59*i,v=22+59*j;
  if(a.p.piece(col==='#65d5ef'?20:21+((i+j)%3),u+29,v+28,62))return;
  pad(u+2,v+1,55,50,15,col,'#af5a74',4);
  oval(u+17,v+14,8,3,'#ffffffaa');if(lit)face(u+30,v+26,19)
 }
 return {action,touch(t,u,v){
   if(delay)return;
   if(t==='down')swipe=[u,v,x];
   if(!swipe)return;
   if(t==='move')x=clamp(swipe[2]+Math.round((u-swipe[0])/59),0,7-width(piece));
   if(t==='up'){if(v-swipe[1]>50||v>22+base*59)action('down');else if(dist(u,v,...swipe)<16)action('turn');swipe=null}
   if(t==='cancel')swipe=null
 },step(dt){
  if(delay){delay-=dt;if(delay<=0){delay=0;if(++round>=5){a.win();return}reset();a.tip('Seal the next layer')}return}
  const limit=base+1-Math.max(...piece.map(v=>v[1]+1));y=Math.min(y+dt*(.59+round*.13),limit);
  if(y>=limit)drop()
 },draw(){
  pad(16,5,448,499,36,'#f5a8b2','#c45779');rect(30,17,420,478,26,grad(20,475,'#8d547d','#ec8f9b'));
  for(let i=1;i<7;i++)path([[34+59*i,24],[34+59*i,487]],'#ffffff23',2);
  for(let j=0;j<16;j++){
   let u=51+(j*113)%378,w=33+((a.time*25+j*69)%(base*58-31));
   oval(u,w,7+j%6,7+j%6,'#ffe3b11c','#fffad343',2)
  }
  if(delay>0||round>=5){for(let i=0;i<8;i++){let t=(1.3-delay)*1.7;germ(61+i*51,Math.min(base*59-30,base*59-30-Math.abs(t-.79)*390),19,blue,true)}}
  else germ(58+365*(.5+.5*Math.sin(a.time*1.4)),43,18,blue,true);
  for(let j=base;j<=7;j++)for(let i=0;i<7;i++){
    if(!wanted(i,j))cell(i,j,['#ffc099','#ff99a1','#ffc6ae'][(i+j)%3]);
    else rect(38+59*i,26+59*j,51,50,12,fits()?'#9cf4d8':'#c6e8fd5c','#aeefff')
  }
  if(!delay&&round<5){
   for(let [i,j] of piece)rect(40+59*(x+i),28+59*(base+j),47,42,11,'#fffaff1a',fits()?'#ffef9a':'#fff5ff8c',2)
  }
  for(let [i,j] of piece)cell(i+x,j+y,'#65d5ef',!i&&!j);
  if(!delay&&round<5&&fits())arrow(34+(x+width(piece)/2)*59,base*59-6,14,pi/2,white)
 }};
};

games.toot=a=>{
 const {path,pad,rect,grad,face,ball,oval,local,arrow,star}=a.p;
 a.theme('#ffd1b0','#f3b6be');a.tip('Swap neighbors to line up three');
 const n=6,idx=(i,j)=>i+j*n,xy=i=>[65+i%n*70,135+Math.floor(i/n)*63],all=Array.from({length:36},(_,i)=>i);
 const adjacent=(i,j)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1;
 let cells=[],sel=-1,drag=-1,delay=0,hits=[],tipPair=[],chain=0,count=0,wait=0,puff=0,bump=0;
 const random=()=>Math.floor(Math.random()*5);
 function groups(){
   let set=new Set();
   for(let i of all)for(let d of [1,n])if((d===1?i%n<4:i<24)&&cells[i]===cells[i+d]&&cells[i]===cells[i+2*d]){set.add(i);set.add(i+d);set.add(i+2*d)}
   return [...set]
 }
 function swap(i,j){[cells[i],cells[j]]=[cells[j],cells[i]]}
 function find(){
   for(let i of all)for(let j of [i+1,i+n])if(j<36&&adjacent(i,j)){
    swap(i,j);let ok=groups().length;swap(i,j);if(ok)return [i,j]
   }
 }
 function fresh(){do{cells=all.map(random);let bad;while((bad=groups()).length)for(const i of bad)cells[i]=random();tipPair=find()}while(!tipPair)}
 fresh();a.progress(0,30);
 function eat(){
   count+=hits.length;chain++;delay=.42;puff=.65;
   a.fx('toot',1+chain*.23);a.note(392+chain*60,.32,.2);
   for(let i of hits)a.burst(...xy(i),8);
   a.progress(Math.min(count,30),30);a.tip(chain>1?'The whole band is playing!':'A toot for the tummy!')
 }
 function play(i,j){
   if(i<0||j<0||!adjacent(i,j))return;
   swap(i,j);hits=groups();sel=-1;chain=0;
   if(!hits.length){swap(i,j);a.fx('miss');bump=.25;a.tip('Make a row of three');return}eat()
 }
 function touch(t,x,y){
   if(delay)return;
   let col=Math.floor((x-30)/70),row=Math.floor((y-103.5)/63),i=col>=0&&col<n&&row>=0&&row<n?idx(col,row):-1;
   if(t==='down'){drag=i;if(i>=0){if(sel>=0&&adjacent(sel,i)){play(sel,i);drag=-1}else{sel=i;a.fx('tap')}}}
   if(t==='up'){if(drag>=0&&drag!==i)play(drag,i);drag=-1}
   if(t==='cancel')drag=-1
 }
 function food(k){
   if(a.p.piece(k,0,0,64))return;
   if(k===0){ball(-6,3,16,red);ball(6,3,16,red);path([[0,-7],[1,-19]],'#744658',4);oval(7,-17,7,4,mint)}
   if(k===1){local(0,0,.65,()=>{path([[-11,-11],[0,25],[12,-11],[-11,-11]],'#f97a27',6,'#ffa033');for(let j=-1;j<2;j++)path([[0,-10],[j*10,-20]],'#44b98a',7);path([[-7,-5],[0,-5]],white,3)})}
   if(k===2){for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)ball(i*9,-15+j*10,6,gold);for(let s of [-1,1])path([[0,20],[s*16,15,s*19,0]],'#66b642',7)}
   if(k===3){path([[0,20],[0,0]],'#75b54d',12);for(let j=-1;j<2;j++)ball(j*11,-11+j*j*7,13,'#64c76b')}
   if(k===4){path([[0,0],[6,-19]],'#749b3b',5);for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)ball(i*13+j*6-13,-9+j*12,9,violet)}
 }
 return {touch,step(dt){
  wait+=dt;puff=Math.max(0,puff-dt);bump=Math.max(0,bump-dt);
  if(!delay)return;delay-=dt;if(delay>0)return;delay=0;
  if(count>=30){a.win();return}
  for(let col=0;col<6;col++){let kept=all.filter(i=>i%n===col&&!hits.includes(i)).map(i=>cells[i]);for(let j=5;j>=0;j--)cells[idx(col,j)]=kept.pop()??random()}
  hits=groups();if(hits.length)eat();else{tipPair=find();if(!tipPair)fresh();wait=0}
 },draw(){
   for(let i=0;i<3;i++)local(116+124*i,53+Math.sin(i+a.time*4)*(puff?9:3),Math.sin(i+a.time*4)*.1,()=>{
     if(!a.p.piece(17+i,0,-3,95)){ball(0,0,35,[mint,red,violet][i]);face(0,0,28,puff>0)}
     path([[14,10],[40,10]],'#b96728',9);path([[26,11],[45,-3],[45,24],[26,11]],gold,6,gold);oval(45,10,6,17,'#f69730');
     if(puff)star(64,0,11,white,4)
   });
   pad(16,88,448,411,40,'#c67786','#9a557a');rect(28,100,424,388,23,'#b67883');
   for(let i of all){let [x,y]=xy(i),hint=wait>4&&!delay&&tipPair.includes(i);if(bump)x+=Math.sin(bump*40)*3;
     rect(x-33,y-29,66,59,17,i===sel?'#fddd76':hint?'#fff1ad':(i+Math.floor(i/6))%2?'#ffe4ce':'#fff4e8',i===sel?white:null,4);
     local(x,y,hint?.12*Math.sin(a.time*6):0,()=>food(cells[i]),hits.includes(i)?Math.max(.1,delay/.42):hint?1.1:1)
   }
 }};
};

games.factory=a=>{
 const {local,oval,path,grad,rect,ball,face,text,arrow,germ,star,pad}=a.p;
 a.theme('#bde9de','#b1dce6');a.tip('Tap a switch to change tracks');
 let kinds=[0,1,2,0,2,1,0,1,2],state=[0,0],score=0,t=0,travel=false,track=0,flash=0;
 const xs=[88,240,392],endpoints=[[240,84],[240,194],[318,299]];
 a.controls(['left','switch','Top'],['right','switch','Bottom'],['main','send','Send']);a.progress(0,9);
 function cell(x,y,k,r){
  if(a.p.piece(5+k,x,y,2.79*r))return;
  if(k===0){ball(x,y,r,red);oval(x,y,r*.54,r*.43,'#be375a','#ff9a9e',3)}
  if(k===1){for(let i=0;i<7;i++)ball(x+r*.65*Math.cos(i*.898),y+r*.65*Math.sin(i*.898),r*.54,white);ball(x,y,r*.85,white);for(let j=-1;j<2;j++)oval(x+j*.35*r,y-(j===0?.15:0)*r,.2*r,.26*r,'#a78ad0')}
  if(k===2){star(x,y,r,'#f9a033',7);ball(x,y,r*.65,gold)}
 }
 function route(k){return [...endpoints.slice(0,k?3:2),[xs[k],k?370:300],[xs[k],420]]}
 function action(k){
   if(travel||flash)return;
   if(k==='main'||k==='down'){track=state[0]?state[1]+1:0;travel=true;t=0;return}
   let i=k==='left'?0:1;state[i]^=1;a.fx('tap')
 }
 function target(x,k){
  if(k===0){ball(x,400,27,'#80d6fa');text('O₂',x,401,22,ink)}
  if(k===1)germ(x,401,22,'#79bb74',true);
  if(k===2){path([[x-27,397],[x+27,397]],red,29);path([[x-3,381],[x+8,391],[x-5,399],[x,414]],'#823353',6);oval(x-4,373,5,7,red)}
 }
 return {action,touch(e,x,y){if(e!=='down')return;if(y<142||y>357)action('main');else action(y<247?'left':'right')},
 step(dt){
  if(flash){flash=Math.max(0,flash-dt);if(!flash&&score===9)a.win();return}
  if(!travel)return;t+=dt*2.9;if(t<route(track).length-1)return;
  travel=false;flash=.72;let ok=kinds[score]===track;
  feel(a,ok,xs[track],420);
  if(ok){a.tip(['Red cells carry oxygen','White cells fight germs','Platelets plug leaks'][track]);a.progress(++score,9)}else a.tip(['Find the oxygen bubble','Find the germ','Find the leak'][kinds[score]])
 },draw(){
  pad(17,8,446,489,90,'#ffccc2','#ba7481');
  rect(35,25,410,452,76,grad(25,452,'#da876e','#f0a594','#ffddbe'),white,4);
  for(let i=0;i<3;i++){let p=route(i);path(p,'#ad6668',39);path(p,'#754961',33)}
  for(let i=0;i<3;i++){let p=route(i);path(p,'#ffebdf',23);path(p,'#9f777f',13)}
  path(route(state[0]?state[1]+1:0),'#46dcc2',12);
  for(let j=0;j<2;j++){
   let [x,y]=endpoints[j+1];ball(x,y,37,'#4f456b');ball(x,y,32,gold);
   arrow(x,y,17,state[j]?(j?.78:.93):2.4,ink)
  }
  for(let i=0;i<3;i++){
   const x=xs[i];pad(x-57,355,114,122,29,white,'#bd8391');target(x,i);
   text(['Oxygen','Germs','Leak'][i],x,454,19);
   if(flash&&track===i&&kinds[score-1]===i)cell(x,402,i,30);
   cell(x+39,368,i,14)
  }
  ball(240,84,54,'#fff8e9');oval(240,84,44,44,'#674567');
  for(let i=0;i<2;i++){let k=kinds[score+1+i];if(k!==undefined)cell(148-i*41,85,k,16)}
  if(score<9){let x=240,y=84;if(travel){let p=route(track),i=Math.floor(t);[x,y]=p[i].map((v,j)=>v+(p[i+1][j]-v)*(t-i))}
    cell(x,y,kinds[score],30)}
 }};
};
})();
