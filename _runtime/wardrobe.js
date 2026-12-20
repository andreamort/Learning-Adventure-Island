(async()=>{
'use strict';
const H=window.WhyoHero,T=window.THREE,K=window.LAIK,$=id=>document.getElementById(id);
const uk=K.uk(),tr=(a,b)=>uk?b:a;
document.documentElement.lang=uk?'uk':'en';
const pets=['pet_puppy','pet_kitten','pet_bunny','pet_dino','pet_owl','pet_robot'];
const icons={
 zoom:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6M7 10h6M10 7v6',
 out:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6M7 10h6',
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',
 left:'M18 5a8 8 0 1 1-12 2L9 4M3 4h6v6',right:'M6 5a8 8 0 1 0 12 2l-3-3m6 0h-6v6',
 undo:'M9 4 3 10l6 6M4 10h10a6 6 0 0 1 0 12',
 dice:'M7 2h10q5 0 5 5v10q0 5-5 5H7q-5 0-5-5V7q0-5 5-5M7 7h.1M12 12h.1M17 17h.1M7 17h.1M17 7h.1',
 face:'M12 2a10 10 0 1 0 .01 0M8 10v1m8-1v1m-7 4q3 3 6 0',
 hair:'M3 13Q0 2 12 2q12 0 9 13m-18 0q1 7 5 7l-1-5m14-4q-8-1-9-7-2 7-9 7m18 0q0 7-5 9l1-5',
 shirt:'M8 3Q12 10 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
 extra:'M2 13a5 5 0 1 0 10 0 5 5 0 1 0 10 0M2 13l1-7 3-1m16 8-1-7-3-1M2 13a5 5 0 0 1 10 0 5 5 0 0 1 10 0',
 buddy:'M5.5 17q6.5-12 13 0c3 7-4 3-6.5 3s-9.5 4-6.5-3M3.5 8a1.8 2.4 0 1 0 .1 0M9 3a1.8 2.5 0 1 0 .1 0m5.8 0a1.8 2.5 0 1 0 .1 0m5.5 5a1.8 2.4 0 1 0 .1 0',
 walk:'M14 3a1.8 1.8 0 1 0 .01 0M5 12l3-4 5-1 3 5 4 1m-7-6-2 7 5 3 1 5m-6-8-2 4-5 3',
 wave:'M5 14 3 9q0-3 2-1l3 5-2-8q0-3 2-1l3 7-1-8q1-3 2-1l2 9 1-6q2-2 2 1v8l3-3q3-1 2 2l-5 7q-7 6-12-6',
 check:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19 19 5'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
function label(el,k,text,show=true){
  el.title=text;el.setAttribute('aria-label',text);
  el.innerHTML=icon(k)+(show?'<span>'+text+'</span>':'');
}
if(uk)$('title').textContent='Створи героя';
else $('title').innerHTML='<img src="./assets/build-my-hero.png" alt="Build My Hero">';
label($('back'),'back',tr('All islands','Усі острови'));
label($('shuffle'),'dice',tr('Surprise me','Сюрприз'));
label($('undo'),'undo',tr('Undo','Скасувати'),false);
label($('left'),'left',tr('Turn left','Повернути ліворуч'),false);
label($('right'),'right',tr('Turn right','Повернути праворуч'),false);
label($('wave'),'wave',tr('Wave','Привіт'));
label($('walk'),'walk',tr('Walk','Крокуй'));
label($('close'),'back',tr('Edit hero','Змінити героя'));
label($('suggest'),'dice',tr('Suggest a name','Запропонувати ім’я'),false);
$('label').textContent=tr('Hero name','Ім’я героя');
$('done').innerHTML=tr('Save & explore','Зберегти')+icon('next');
const names=tr(['Sunny','Pip','Juniper','Milo','Kiki','Bo','Ziggy','Luna'],['Сонечко','Зірочка','Ромашка','Котик','Бджілка','Іскорка','Вітрик','Ясочка']);
const old=K.hero()||{},saved=old.model3d;
const softStart={...H.starterPlush(old),pet:Math.max(0,pets.indexOf(old.pet))};
let h=saved?H.asPlush(saved):H.normalize(softStart);
if(location.hash==='#quest')h=H.normalize({...H.starterPlush({h:'hero_b1'}),pet:pets.indexOf('pet_owl'),bring:1});
if(location.hash==='#plush')h=H.normalize(softStart);
if(location.hash==='#pilot')h=H.normalize({...h,style:2,look:8,shirt:0,pants:4,cap:2,extra:0,cut:0,hair:3,eye:3});
if(location.hash==='#trail')h=H.normalize({...h,style:2,look:1,shirt:5,pants:8,cap:0,extra:0});
if(location.hash==='#astronaut')h=H.normalize({...h,style:2,look:6,shirt:7,pants:1,cap:4,extra:0,pet:5,bring:1});
if(location.hash==='#teddy')h=H.normalize({...h,style:2,cut:12,hair:0,cap:3,extra:2});
const history=[],cv=$('doll'),stage=$('stage'),low=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('name').value=old.name||names[0];$('name').placeholder=names[0];
$('suggest').onclick=()=>{$('name').value=names.filter(n=>n!==$('name').value)[Math.floor(Math.random()*7)]};
cv.setAttribute('aria-label',tr('3D hero. Drag or use arrow keys to turn.','3D-герой. Перетягуй або натискай стрілки, щоб обертати.'));
$('status').textContent=tr('Getting your hero ready…','Готуємо героя…');
$('panel').inert=true;$('tools').inert=true;
try{await H.loadStudio();$('status').textContent=''}
catch(err){
 console.warn('Quest wardrobe',err);
 $('status').textContent=tr('Couldn’t load your hero. ','Не вдалося завантажити героя. ');
 const b=document.createElement('button');b.textContent=tr('Try again','Спробувати ще');b.onclick=()=>location.reload();$('status').append(b);return;
}
$('panel').inert=false;$('tools').inert=false;
let renderer;
try{renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}
catch(e){$('status').textContent=tr('This hero needs WebGL. Try another browser.','Для героя потрібен WebGL. Спробуй інший браузер.');return;}
renderer.outputEncoding=T.sRGBEncoding;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,80);
const set=H.group(scene),studio=H.group(scene),clouds=[],{oval,mesh,flower}=H;
// Give the center a level patch for both characters. The little sprigs
// use the same surface equation as the hill so none float off the edge.
const turfY=r=>.394*Math.sqrt(Math.max(0,1-r**6))-.394;
const hill=new T.SphereGeometry(1,96,56);
const pos=hill.attributes.position;
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
 pos.setXYZ(i,1.68*x,y>0?turfY(Math.hypot(x,z)):.394*(y-1),1.46*z);
}
hill.computeVertexNormals();
mesh(set,hill,'#92d97c',0,0,0,11);
const blade=new T.Object3D();
for(const [i,color] of ['#63b977','#9bde76','#bde978'].entries()){
 const grass=new T.InstancedMesh(new T.SphereGeometry(1,8,6),H.paint(color,11),54*3);
 for(let j=0;j<54;j++){
   const n=j*3+i,a=n*2.39996,r=.61+.325*((n*.75487766)%1);
   const x=1.68*r*Math.cos(a),z=1.46*r*Math.sin(a),h=.026+.037*((n*.8141)%1);
   for(let k=-1;k<=1;k++){
     blade.position.set(x+.013*k,turfY(r)+.18*h,z);
     blade.rotation.set(.14*Math.sin(n),.52*Math.cos(n),-.65*k+.14*Math.sin(a));
     blade.scale.set(.013,h*(1-.19*Math.abs(k)),.01);blade.updateMatrix();
     grass.setMatrixAt(j*3+k+1,blade.matrix);
   }
 }
 set.add(grass);
}
function contact(parent,x,y,z,w,d,strength=.32){
 const pad=document.createElement('canvas');pad.width=pad.height=96;
 const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'#273246');grad.addColorStop(.56,'#27324666');grad.addColorStop(1,'#27324600');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,opacity:strength,depthWrite:false}));
 o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);return o;
}
contact(set,0,.003,0,1.32,.82,.25);
for(const s of [-1,1])contact(studio,s*.177,.005,.054,.45,.58,.42);
const petShade=contact(set,.73,.003,.288,.69,.56,.38);
// Blend the puffs into a single surface with continuous lighting. Sample
// the same field for the normals on each side of the longitude seam.
function cloudShape(){
 const puffs=[[-.385,-.003,-.014,.221],[-.113,.122,0,.331],[.219,.061,-.02,.26],[.44,-.018,0,.172],[.008,-.018,.034,.284]];
 function field(x,y,z){
  let d=2;
  for(const [a,b,c,r] of puffs){
   const v=Math.sqrt((x-a)**2+(y-b)**2+(z-c)**2)-r;
   const blend=.078,k=Math.max(0,blend-Math.abs(d-v));
   d=Math.min(d,v)-k*k/(4*blend);
  }
  return d;
 }
 const geo=new T.SphereGeometry(1,80,48),{position:p,normal:n}=geo.attributes;
 const vec=new T.Vector3(),e=.001;
 for(let i=0;i<p.count;i++){
   const dx=p.getX(i)*1.7,dy=p.getY(i),dz=p.getZ(i);
   let lo=0,hi=.7;
   for(let j=0;j<14;j++){
     const m=(lo+hi)/2;
     if(field(m*dx,m*dy,m*dz)<0)lo=m;else hi=m;
   }
   const x=lo*dx,y=lo*dy,z=lo*dz;
   p.setXYZ(i,x,y*.77,z);
   vec.set(field(x+e,y,z)-field(x-e,y,z),(field(x,y+e,z)-field(x,y-e,z))/.77,field(x,y,z+e)-field(x,y,z-e)).normalize();
   n.setXYZ(i,vec.x,vec.y,vec.z);
 }
 return geo;
}
const puff=cloudShape();
for(const [x,y,s] of [[-1.86,1.68,.73],[1.41,2.09,.43],[2.15,1.07,.61]]){
 const cloud=mesh(set,puff,'#fffefe',x,y,-1.3,12);
 cloud.scale.setScalar(s);cloud.rotation.y=x>0?.32:-.46;clouds.push(cloud);
}
for(const s of [-1,1]){
 const a=H.group(set,s*1.025,-.03,-.63);a.scale.setScalar(.75);
 for(const [x,y,r,c] of [[.06,0,.354,'#339c79'],[.41,-.02,.55,'#78ce93'],[.74,-.1,.39,'#47a694'],[.56,-.17,.305,'#7ed18b']])
   oval(a,c,s*x,y,r>.5?-.21:.02,r,.96*r,r*.85,11);
 for(let i=0;i<3;i++){
   const x=s*(.04+i*.32),y=i===1?.455:.23;
   flower(a,x,y,.26,i===1?1.14:.73).rotation.z=i*.78;
 }
}
// Foreground and distant hills are separate from the character turntable.
for(const [x,y,r,c] of [[-2.5,-.42,1.12,'#e59ac4'],[2.3,-.64,1.4,'#f8b4cd'],[1.77,-.52,1.02,'#c59ada'],[-1.85,-.72,1.1,'#ffbdbe']]){
 oval(set,c,x,y,r>1.08?-2.46:-1.64,r,r*1.14,.33,11);
}
for(const [x,s,lean] of [[-1.12,1,.28],[-.81,.61,-.19],[1.23,.82,-.35]]){
 const stem=H.group(set,x,-.11,.4);stem.rotation.z=lean;stem.scale.setScalar(s);
 oval(stem,'#ffebcd',0,.18,0,.067,.21,.068,2);
 const hat=H.group(stem,0,.35,0);
 oval(hat,'#ff6257',0,0,0,.19,.143,.19,1);
 for(let j=0;j<9;j++){
  const a=j*2.4,b=.12+.135*j;
  oval(hat,'#fff2dd',.18*Math.cos(a)*Math.cos(b),.136*Math.sin(b),.18*Math.sin(a)*Math.cos(b),.023,.022,.023);
 }
}
const bee=H.group(set),wings=[];
oval(bee,'#ffb92d',0,0,0,.126,.105,.106,2);
for(const x of [.005,.063])oval(bee,'#462e49',x,0,0,.027,.107-x*.19,.108-x*.19);
for(const s of [-1,1]){
 const wing=H.group(bee,.018,.078,s*.028);wings.push(wing);
 oval(wing,'#eefbff',.056,.074,0,.053,.117,.024,1,-.62);
 oval(bee,'#fffefa',-.084,.022,s*.061,.046,.047,.039);
 oval(bee,'#372342',-.099,.024,s*.093,.021,.023,.012,1);
}
bee.rotation.y=.51;
function breeze(t){
 bee.position.set(Math.min(.98,ratio*1.02)+.07*Math.cos(.94*t),1.61+.09*Math.sin(1.8*t),-.21);
 bee.rotation.z=.11*Math.sin(t*2.6);
 wings.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.68+.5*Math.sin(21*t)));
}
let buddy,doll,turn=-.18,drag=null,walking=false,waveStart=low?-5:performance.now()/1000-.25,tab=({'#hat':3,'#teddy':3,'#buddy':4,'#hair':1})[location.hash]??2;
function dress(){
 h={...h,adrian:H.isAdrian($('name').value)};
 if(doll){studio.remove(doll.root);doll.dispose?.()}

 buddy?.root.removeFromParent();
 buddy=H.buddy(h.pet);set.add(buddy.root);buddy.root.position.set(.746,-.004,.26);buddy.root.rotation.y=-.28;
 doll=H.makePlayer(h,true);studio.add(doll.root);studio.rotation.y=turn;
}
let close=false,magnification=0,ratio=1;
function focusOnFace(on){
 close=on;
 label($('zoom'),on?'out':'zoom',on?tr('Full body','На весь зріст'):tr('Close up','Зблизька'),false);
}
$('zoom').onclick=()=>focusOnFace(!close);
focusOnFace(tab===3||tab===1);
if(close)magnification=1;
function resize(){
 const w=cv.clientWidth,ch=cv.clientHeight;
 if(!w||!ch)return;
 renderer.setSize(Math.round(w*Math.min(2,devicePixelRatio)),Math.round(ch*Math.min(2,devicePixelRatio)),false);
 ratio=w/ch;
}
function frameCamera(){
 magnification+=((close?1:0)-magnification)*(low?1:.17);
 const a=magnification,base=Math.max(1.56,1.17/ratio),size=base*(1-a)+Math.max(.94,.88/ratio)*a;
 const width=size*ratio,y=1.18+.67*a;
 camera.left=-width;camera.right=width;camera.top=size;camera.bottom=-size;
 camera.position.set(0,y+1.42-a*.98,10);camera.lookAt(0,y,0);camera.updateProjectionMatrix();
}
function syncSmile(){
 if(H.isAdrian($('name').value)!==h.adrian){dress();render()}
}
$('name').addEventListener('input',syncSmile);
$('suggest').addEventListener('click',syncSmile);
new ResizeObserver(resize).observe(stage);resize();dress();
let stride=0,pace=0,lastFrame=0;
function frame(ms){
 if(places.open){
   fly(ms/1000);requestAnimationFrame(frame);return;
 }
 if(party.open)skyFrame(low?0:ms/1000);else frameCamera();
 const t=ms/1000,elapsed=t-waveStart,w=(party.open&&!low?elapsed%6:elapsed)/(party.open?2.7:1.7);
 const wave=w>=0&&w<1?Math.min(1,w*5,(1-w)*5):0;
 studio.rotation.y+=(turn-studio.rotation.y)*(low?1:.23);
  const dt=Math.min(.075,Math.max(0,t-lastFrame));lastFrame=t;
 pace+=((walking?1:0)-pace)*(1-Math.exp(-dt*13));stride+=dt*pace*3.04*Math.PI/H.strideLength(.72);
 doll.animate(low&&!walking&&!wave?0:t,stride,pace,wave,.7*pace);
 petShade.visible=buddy.root.visible=!!h.bring||tab===4;bee.visible=!buddy.root.visible;
 breeze(low?0:t);
 buddy.animate(low?0:t,stride,pace);
 clouds.forEach((g,i)=>{g.position.y=([1.68,2.09,1.07][i])+(low?0:.047*Math.sin(t*.79+i))});
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
cv.onpointerdown=e=>{if(places.open)return;drag=[e.clientX,turn,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(drag)turn=drag[1]+(e.clientX-drag[0])*7/cv.clientWidth};
cv.onpointerup=e=>{
 if(party.open||!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[2])>7)return;
 const rect=cv.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},camera);
 const target=ray.intersectObject(doll.root,true).find(hit=>hit.object.visible);
 if(!target)return;
 let owner=target.object;
 while(owner.parent&&!/^(Cut|Beanie|Pilot|Bear hat|Space helmet|Fire helmet|Chef hat|Daisy)/.test(owner.name))owner=owner.parent;
 const name=owner.name||target.object.name;
 const i=(name.startsWith('Cut')||target.object.name==='Quest face'&&target.point.y>2.08)?1:/^(Beanie|Pilot|Bear hat|Space helmet|Fire helmet|Chef hat|Daisy)/.test(name)?3:target.point.y>1.5?0:2;
 $('tabs').children[i].click();
};
cv.onlostpointercapture=()=>drag=null;
cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){turn+=e.key==='ArrowLeft'?-.55:.55;e.preventDefault()}};
$('left').onclick=()=>turn-=Math.PI/3;$('right').onclick=()=>turn+=Math.PI/3;
$('wave').onclick=()=>{walking=false;$('walk').setAttribute('aria-pressed',false);focusOnFace(false);turn=Math.round(turn/(2*Math.PI))*Math.PI*2;waveStart=performance.now()/1000};
$('walk').onclick=()=>{waveStart=-5;walking=!walking;focusOnFace(false);turn=walking?-.67:-.18;$('walk').setAttribute('aria-pressed',walking)};
const target=H.photoTarget(renderer);
// Avoid re-rendering every thumbnail when the selected tile alone changed.
const gallery=new Map();
function photo(config,kind){
 const key=kind+JSON.stringify(config);
 if(gallery.has(key))return gallery.get(key);
 const url=H.plushPhoto(renderer,config,kind,target);
 if(gallery.size>=48)gallery.delete(gallery.keys().next().value);
 gallery.set(key,url);return url;
}
const tabs=tr(['Face','Hair','Outfits','Extras','Buddy'],['Обличчя','Волосся','Одяг','Деталі','Друг']);
const choices={
 skin:[tr('Skin tone','Тон шкіри'),H.tones],eye:[tr('Eye color','Колір очей'),H.eyes],
 hair:[tr('Hair color','Колір волосся'),H.hair],shirt:[tr('Top color','Колір верху'),H.dyes],
 pet:[tr('Choose a buddy','Обери друга'),tr(['Puppy','Kitten','Bunny','Dino','Owl','Robot'],['Цуценя','Кошеня','Кролик','Динозаврик','Совеня','Робот'])],
 cap:[tr('Headwear','Головні убори'),tr(['None','Knit hat','Pilot goggles','Teddy hat','Space helmet','Fire helmet','Chef hat'],['Без','В’язана шапка','Окуляри пілота','Ведмежа шапочка','Космічний шолом','Шолом пожежника','Ковпак кухаря'])],
 face:[tr('Cheeks','Щічки'),tr(['Natural','Freckles','Blush'],['Природні','Веснянки','Рум’янець'])],
 cut:[tr('Hairstyle','Зачіска'),tr(['Swoop','Puffs','Buns','Bob','Braids','Long waves','Bare','Buzz cut','Short curls','Side part','Afro','Cornrows','Locs','Textured crop','Curly fade'],['Чубчик','Пухнасті хвостики','Пучки','Каре','Коси','Хвилі','Без волосся','Їжачок','Короткі кучері','Бічний проділ','Афро','Косички','Дреди','Текстурований кроп','Кучерявий фейд'])],
 look:[tr('Outfit','Вбрання'),tr(['Everyday','Trail pack','Pajamas','Snow day','Daisy dress','Ballet dress','Astronaut','Doctor','Overalls','Varsity','Rugby','Field vest','Firefighter','Chef'],['На щодень','З рюкзаком','Піжама','Зимовий','Сукня з ромашками','Балетна сукня','Космонавт','Лікар','Комбінезон','Коледж','Регбі','Жилет','Пожежник','Кухар'])],
 pants:[tr('Bottoms','Штани'),H.dyes],
 extra:[tr('Accessories','Аксесуари'),tr(['None','Ink glasses','Cherry glasses','Purple headphones','Aqua headphones','Daisies'],['Без','Темні окуляри','Червоні окуляри','Фіолетові навушники','Бірюзові навушники','Ромашки'])]
};
const colors={
 skin:tr(['Ivory','Peach','Honey','Caramel','Chestnut','Mocha'],['Світла','Персикова','Медова','Карамельна','Каштанова','Мокко']),
 hair:tr(['Midnight','Chestnut','Copper','Gold','Sand','Rose','Violet','Ocean'],['Темний','Каштановий','Мідний','Золотий','Пісочний','Рожевий','Фіолетовий','Океан']),
 eye:tr(['Espresso','Amber','Green','Blue','Violet'],['Темні','Бурштинові','Зелені','Блакитні','Фіолетові']),
 dye:tr(['Mango','Coral','Pink','Lilac','Sky blue','Turquoise','Leaf','Cream','Indigo'],['Манго','Корал','Рожевий','Бузковий','Блакитний','Бірюзовий','Зелений','Кремовий','Індиго'])
};
const fields=[['skin','eye','face'],['cut','hair'],['look','shirt','pants'],['extra'],['pet']];
const hats={6:4,12:5,13:6};
function pairing(k,i){
 if(k==='extra'&&(i===5||i>=3&&h.cap>=4))return {cap:0};
 if(k==='cap'&&i&&(h.extra===5||i>=4&&h.extra>=3))return {extra:0};
 return {};
}
function outfit(i){
 if(i===h.look)return {};
 const [shirt,pants]=[[4,8],[5,8],[3,3],[1,8],[0,5],[2,3],[7,1],[7,5],[0,8],[1,8],[5,8],[6,8],[1,8],[7,5]][i];
 // Remove a matching uniform hat when changing jobs. Keep a child's
 // independently chosen hat if it still fits the next outfit.
 const cap=hats[i]??(hats[h.look]===h.cap?0:h.cap);
 return {shirt,pants,cap,...pairing('cap',cap)};
}
function update(next){
 history.push(h);if(history.length>50)history.shift();h=next;dress();render();
}
function render(){
 $('undo').disabled=!history.length;
 $('tabs').children[4].querySelector('img').src=photo({pet:h.pet},'pet');
 [...$('tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 const op=$('options'), offsets=new Map([...op.querySelectorAll('section')].map(s=>[s.dataset.field,s.lastElementChild.scrollLeft])),focus=document.activeElement?.dataset.control,scroll=op.scrollTop;
 op.dataset.tab=tab;op.dataset.style='1';op.dataset.model=2;op.replaceChildren();
 for(const k of (tab===3?['cap','extra']:fields[tab])){
  const [title,items]=choices[k],isColor=items[0][0]==='#';
  const sec=document.createElement('section'),grid=document.createElement('div'),heading=document.createElement('h3');
  sec.dataset.field=k;heading.textContent=k==='pants'&&[4,5].includes(h.look)?tr('Skirt','Спідниця'):k==='pants'&&h.look===6?tr('Suit trim','Оздоблення'):title;
  const caption=document.createElement('span');caption.textContent=isColor?(colors[k]||colors.dye)[h[k]]:items[h[k]];
  heading.append(caption);sec.append(heading,grid);grid.className=isColor?'swatches':'looks';op.append(sec);
  // Keep saved IDs stable while mixing everyday clothes and costumes.
  const order=k==='look'?[0,1,8,6,12,13,7,4,5,9,10,11,3,2]:k==='cut'?[0,9,13,14,7,8,11,12,10,1,2,3,4,5,6]:items.map((_,i)=>i);
  order.forEach(i=>{
   const item=items[i];
   const b=document.createElement('button'),on=h[k]===i;
   b.setAttribute('aria-pressed',on);b.dataset.control=k+i;
   b.title=isColor?title+' · '+(colors[k]||colors.dye)[i]:item;b.setAttribute('aria-label',b.title);
   if(isColor)b.style.setProperty('--c',item);
   else{
    const img=new Image();img.alt='';img.draggable=false;
    img.src=k==='pet'?photo({pet:i},'pet'):photo({...h,[k]:i,...pairing(k,i),...(k==='look'?outfit(i):{}),...(k==='cut'?{extra:0,cap:0}:{})},k);
    b.append(img);
    if(k==='look'){const tag=document.createElement('small');tag.textContent=item;b.append(tag)}
   }
   if(on)b.insertAdjacentHTML('beforeend',icon('check'));
   b.onclick=()=>{
    if(on&&!(h.cap&&k==='cut'))return;
    if(k==='look')focusOnFace(false);
    if(k==='cut'){focusOnFace(true);turn=-.12}
    update({...h,[k]:i,...pairing(k,i),...(k==='look'?outfit(i):{}),...(k==='cut'?{cap:0}:{}),...(k==='pet'?{bring:1}:{})});
   };grid.append(b);
   if(focus===b.dataset.control)b.focus({preventScroll:true});
  });
 }
 if(tab===4){
   const b=document.createElement('button');b.id='bring';
   b.setAttribute('aria-pressed',!!h.bring);
   b.innerHTML='<i aria-hidden="true"></i>'+tr('Bring my buddy along','Взяти друга з собою');
   b.onclick=()=>{update({...h,bring:1-h.bring});$('bring').focus({preventScroll:true})};
   op.append(b);
 }
 for(const s of op.querySelectorAll('section'))s.lastElementChild.scrollLeft=offsets.get(s.dataset.field)||0;
 op.scrollTop=scroll;
 const row=op.querySelector('[data-field="look"] .looks');
 if(row&&row.scrollWidth>row.clientWidth){
  const tile=row.querySelector('[aria-pressed="true"]');
  row.scrollLeft+=tile.getBoundingClientRect().left-row.getBoundingClientRect().left+(tile.clientWidth-row.clientWidth)/2;
 }
}
tabs.forEach((txt,i)=>{
 const b=document.createElement('button');label(b,['face','hair','shirt','extra','buddy'][i],txt);
 {
   const art=new Image();art.alt='';
   art.src=i===4?photo({pet:h.pet},'pet'):photo({...h,cap:0,cut:[7,1,9,8][i],extra:i===3?1:0,look:i===2?9:0,skin:[3,4,2,1][i],hair:[1,0,2,3][i],shirt:[4,5,1,0][i]},['face','cut','look','extra'][i]);
   b.querySelector('svg').replaceWith(art);
 }
 b.onclick=()=>{tab=i;focusOnFace(i===0||i===1||i===3);if(close){turn=-.06;walking=false;$('walk').setAttribute('aria-pressed',false)}render();$('options').scrollTop=0;if(i===4)K.say('h_buddy')};$('tabs').append(b);
});
$('shuffle').onclick=()=>{
 const next={...h};for(const k in H.limits)if(!['pet','style','bring'].includes(k))next[k]=Math.floor(Math.random()*H.limits[k]);
 if(hats[next.look])next.cap=hats[next.look];
 if(next.cap>=4&&next.extra>=3)next.extra=0;
 if(next.extra===5)next.cap=0;
 update(next);$('wave').click();
};
$('undo').onclick=()=>{if(history.length){h=history.pop();dress();render()}};
const places=$('places'),pilot=$('pilot'),heading=$('destination');
pilot.setAttribute('aria-label',tr('Wave','Привіт'));
$('islands').setAttribute('aria-label',tr('Pick an island','Обери острів'));
heading.firstElementChild.textContent=tr('Where to,','Куди летимо,');
// Single toy emblems, with separate movable faces.
const tokens={
 hometown:['#9ce5ba',51,64,1, `
 <rect x="65" y="17" width="11" height="29" rx="4" fill="url(#red)"/>
 <rect x="20" y="36" width="62" height="49" rx="13" fill="url(#butter)"/>
 <path d="M12 43Q10 39 17 33L41 13Q50 6 59 13L85 34Q96 45 84 51Q79 53 72 47L50 29L27 48Q16 57 12 43" fill="url(#red)"/>
 <path d="M19 38L40 20" class="shine"/>
 <circle cx="50" cy="42" r="8" fill="#fff4d8"/><circle cx="50" cy="42" r="6" fill="url(#sea)"/><path d="M50 36V48M44 42H56" stroke="#fff5df" stroke-width="2"/>`],
 stargazer:['#bcb0ff',51,41,.88,`
 <circle cx="50" cy="49" r="34" fill="url(#violet)"/>
 <path d="M26 32Q31 23 42 21" class="shine"/>
 <path d="M18 57C-28 105 133 42 82 39" stroke="url(#butter)" fill="none" stroke-width="9" stroke-linecap="round"/>
 <path d="M11 67Q17 78 76 49" class="shine"/>`],
 heartbeat:['#ffc2bb',50,47,1.14,`
 <path fill="url(#red)" d="M50 86C44 86 9 61 9 39C9 14 36 8 50 26C64 8 91 14 91 39C91 61 56 86 50 86"/>
 <path d="M19 35Q21 25 31 25" class="shine"/>`],
 brainworks:['#91e5ed',50,51,1,`
 <path fill="url(#pink)" d="M50 20C40 11 27 15 24 26Q10 28 12 45C0 56 13 77 27 75Q39 88 50 78Q64 87 74 75C91 76 99 55 88 45Q90 28 76 26Q69 9 50 20"/>
 <path d="M50 20V33M24 26Q36 27 35 35M76 26Q65 27 65 35M12 45L19 44M88 45L81 44M27 75L29 70M74 75L71 70M50 78V70" stroke="#d34682" stroke-opacity=".52" stroke-width="4" stroke-linecap="round" fill="none"/>
 <path d="M19 38Q20 33 25 33M33 23L37 21" class="shine"/>`],
 melody:['#ffdd8c',36,65,.81,`
 <path d="M40 60V20Q40 9 50 12C62 17 90 12 82 43Q66 31 54 34V66Z" fill="url(#sea)"/>
 <ellipse cx="35" cy="66" rx="25" ry="21" transform="rotate(-15 35 66)" fill="url(#sea)"/>
 <path d="M45 40V21M19 61Q22 55 29 54" class="shine"/>`]
};
function tokenArt(id,[tint,x,y,k,art]){
 const colors={butter:['#fff9ab','#ffc144','#eb7625'],red:['#ffb9a8','#ff5262','#c81b56'],violet:['#edd4ff','#a477ff','#5846c8'],pink:['#ffe1ef','#ff91be','#dc5089'],sea:['#affffe','#21c7dc','#207ac6']};
 const defs=Object.entries(colors).map(([key,[a,b,c]])=>`<radialGradient id="${key}" cx=".36" cy=".2" r=".84"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('');
 const eye=p=>`<g transform="translate(${p} 0)"><ellipse rx="4.1" ry="5.4" fill="#39204d"/><circle cx="-1" cy="-2" r="1.55" fill="white"/></g>`;
 const star=(u,v,s)=>`<path class="glint" transform="translate(${u} ${v}) scale(${s})" d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10" fill="#fffdf1"/>`;
 return `<svg viewBox="-8 -8 116 116" aria-hidden="true"><defs>${defs}</defs>
 <circle cx="50" cy="54" r="48" fill="${tint}"/><circle cx="50" cy="49" r="48" fill="${tint}"/><circle cx="50" cy="49" r="46" fill="#fff" fill-opacity=".39" stroke="#fff" stroke-opacity=".68" stroke-width="2"/>
 <ellipse cx="50" cy="85" rx="27" ry="5" fill="#672469" opacity=".13"/>
 <g class="toy">${art}
 <g transform="translate(${x} ${y}) scale(${k})">
 <g fill="#f84164" opacity=".56"><ellipse cx="-19" cy="5" rx="5" ry="3"/><ellipse cx="19" cy="5" rx="5" ry="3"/></g>
 <g class="peepers">${eye(-12)}${eye(12)}</g>
 <path d="M-5 3Q0 5 5 3C5 13 -5 13 -5 3" fill="#552040"/><path d="M-3 8Q0 5 3 8Q0 12 -3 8" fill="#ff8795"/>
 </g></g>${star(87,18,.95)}${star(12,77,.65)}${star(96,29,.36)}</svg>`.replaceAll('url(#','url(#'+id+'-').replaceAll('id="','id="'+id+'-');
}
$('close').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
$('mapHelp').textContent=tr('Pick an island','Обери острів');
let aircraft,headingTo=null,priorPose,journey=null;
function fitTitle(){
 if(!places.open)return;
 heading.style.removeProperty('font-size');
 // Read layout widths, which are independent of the entrance animation.
 const room=heading.clientWidth;
 heading.style.width='max-content';
 const length=heading.offsetWidth;
 heading.style.removeProperty('width');
 if(length>room)
   heading.style.fontSize=parseFloat(getComputedStyle(heading).fontSize)*room/length*.97+'px';
}
new ResizeObserver(()=>{if(places.open){resize();fitTitle()}}).observe($('airspace'));
document.fonts.ready.then(fitTitle);
places.onclose=()=>{
 journey?.cancel();journey=null;
 if(location.hash==='#islands')window.history.replaceState(null,'',location.pathname+location.search);
 stage.prepend(cv);cv.tabIndex=0;cv.removeAttribute('aria-hidden');
 set.visible=true;
 studio.position.set(0,0,0);turn=studio.rotation.y=priorPose.turn;walking=priorPose.walking;waveStart=-10;
 resize();
};
$('close').onclick=()=>places.close();
pilot.onclick=()=>{waveStart=performance.now()/1000;K.chime(false)};
function visit(e){
 // Keep normal link behaviour for new tabs and reduced motion.
 if(low||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||!pilot.animate)return;
 e.preventDefault();
 if(journey)return;
 e.currentTarget.classList.add('takingOff');
 const link=e.currentTarget,from=pilot.getBoundingClientRect(),to=link.getBoundingClientRect();
 const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height*.42-from.top-from.height/2;
 headingTo=Math.abs(x)<to.width*.25?0:Math.sign(x);
 K.chime(false);
 journey=pilot.animate([
   {transform:'none'},
   {transform:'translate('+x*.35+'px,'+(y*.35-from.height*.13)+'px) rotate('+headingTo*9+'deg) scale(.83)',offset:.42},
   {transform:'translate('+x+'px,'+y+'px) scale(.1)',opacity:0}
 ],{duration:520,easing:'ease-in',fill:'forwards'});
 journey.onfinish=()=>location.assign(link.href);
}
window.addEventListener('pageshow',()=>{document.querySelector('#islands .takingOff')?.classList.remove('takingOff');journey?.cancel();journey=null;headingTo=null});
for(const [id,token] of Object.entries(tokens)){
 const island=K.ISL.find(i=>i.id===id);
 if(!island?.town)continue;
 const a=document.createElement('a'),img=document.createElement('i'),tag=document.createElement('span');
 img.setAttribute('aria-hidden','true');
 img.innerHTML=tokenArt(id,token);
 a.style.setProperty('--pause',(-1.37*Object.keys(tokens).indexOf(id))+'s');
 a.style.setProperty('--tilt',id==='stargazer'||id==='melody'?'10deg':'-8deg');
 tag.textContent=uk?island.uk:island.en;
 a.href=island.town+'.dc.html?hero='+H.version;
 a.append(img,tag);$('islands').append(a);
 const point=()=>{if(!journey)headingTo=Math.sign(a.getBoundingClientRect().left+a.offsetWidth/2-innerWidth/2)*.7};
 const reset=()=>{if(!journey)headingTo=null};
 a.onpointerenter=a.onfocus=point;a.onpointerleave=a.onblur=reset;
 a.onclick=visit;
}
// Only the plane is new. Draw the live hero into the same depth buffer,
// cropping the legs below the seat regardless of costume or skin weights.
function fly(t){
 const {sky,plane,rotor}=aircraft;
 const drift=low?0:Math.sin(t*1.7),yaw=low?null:headingTo,bank=yaw??0;
 plane.rotation.y+=((yaw??.84)-plane.rotation.y)*.09;
 plane.rotation.z=.051*drift-.056*bank;
 rotor.rotation.z=low ? .64 : t*8.5;
 studio.rotation.y+=((bank*.46+.07)-studio.rotation.y)*.12;
 const elapsed=t-waveStart,w=(low?elapsed:elapsed%7)/2.2;
 doll.animate(low?0:t,0,0,w>=0&&w<1?Math.min(1,w*5,(1-w)*5):0);
 const height=Math.max(1.58,1.87/ratio),width=height*ratio,cy=1.425-.039*drift;
 camera.left=-width;camera.right=width;camera.top=height;camera.bottom=-height;
 camera.position.set(0,cy+1.68,10);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();
 renderer.render(sky,camera);
 renderer.autoClear=false;
 const cut=Math.round(cv.height*(.5+(1.327-cy)/(height*2)));
 renderer.setScissor(0,cut,cv.width,cv.height-cut);
 renderer.setScissorTest(true);
 renderer.render(scene,camera);
 renderer.setScissorTest(false);renderer.autoClear=true;
}
$('save').onsubmit=e=>{
 e.preventDefault();
 const name=$('name').value.trim()||names[0];$('name').value=name;syncSmile();
 const hero={...old,h:'hero_custom',name,preset:names.includes(name)?name:'',typed:names.includes(name)?'':name,pet:pets[h.pet],hat:null,portraitVersion:H.version,model3d:h};
 const writes={lai_hero_img:photo(h,'full'),lai_hero_face:photo(h,'badge'),lai_hero_meta:JSON.stringify([.625,.5,.75,.06]),lai_hero:JSON.stringify(hero)};
 const undo=[];
 try{
  for(const [key,val] of Object.entries(writes)){
   const prev=localStorage.getItem(key);localStorage.setItem(key,val);undo.push([key,prev]);
  }
 }catch(err){
  for(const [k,v] of undo.reverse()){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}
  $('status').textContent=tr('Could not save. Allow storage on this device and try again.','Не вдалося зберегти. Дозволь зберігання на пристрої.');return;
 }
 if(['#quest','#plush','#pilot','#astronaut','#teddy','#trail'].includes(location.hash))window.history.replaceState(null,'',location.pathname+location.search);
 $('status').textContent='';K.customHero();K.refresh();K.chime(true);
 celebrate(name);
};
// Keep the live rig mounted while moving its canvas into the modal top layer.
const party=$('party'),sky=H.group(scene),floaters=[];
sky.visible=false;
label($('editHero'),'back',tr('Edit hero','Змінити героя'));
$('explore').innerHTML=tr('Explore islands','До островів')+icon('next');
$('greeting').textContent=tr('Meet your hero','Знайомся');
const star=new T.SphereGeometry(1,64,40),points=star.attributes.position;
for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
 const f=1+.22*Math.sin(5*Math.atan2(y,x))*(x*x+y*y);
 points.setXYZ(i,x*f,y*f,z*.54);
}
star.computeVertexNormals();
function friend(x,y,r,color,shape){
 const g=H.group(sky);
 if(shape===0)mesh(g,star,color,0,0,0,1);
 else{
  oval(g,color,0,0,0,.86,.83,.65,5);
  for(let j=0;j<9;j++){
   const a=j*2*Math.PI/9;
   oval(g,color,.62*Math.cos(a),.62*Math.sin(a),0,.37,.37,.41,5);
  }
 }
 for(const s of [-1,1]){
  oval(g,'#302044',s*.272,.067,.61,.081,.119,.064,1);
  oval(g,'#fffefa',s*.272-.024,.105,.665,.026,.026,.023,3);
  oval(g,'#ff8e89',s*.42,-.12,.53,.105,.055,.042);
 }
 H.cord(g,'#502740',.029,[[-.123,-.09,.68],[0,-.16,.69],[.123,-.09,.68]]);
 floaters.push({g,x,y,r});
}
friend(-.79,.02,.173,'#ffca36',0);
friend(.81,.69,.14,'#69e6bd',1);
friend(.82,-.37,.157,'#ff91b4',0);
friend(-.76,-.41,.126,'#c5aeff',1);
friend(.83,.15,.115,'#ffd3aa',1);
friend(-.76,-.72,.115,'#7cdbb4',0);
for(let i=0;i<17;i++){
 const g=H.group(sky);
 mesh(g,star,['#fff8ce','#ffbdc7','#ffdf77'][i%3],0,0,0,1);
 floaters.push({g,x:(i%2?1:-1)*(.32+.64*(i*.618%1)),y:.93-1.73*(i*.432%1),r:.016+i%4*.008});
}
// Two layers of soft clouds leave a valley for the bib and drawstrings.
const bank=H.group(sky);
for(let i=-6;i<=6;i++){
 const r=.49+.14*Math.sin(i*3.7);
 oval(bank,'#d9ddff',i*.53,-.4+.058*Math.abs(i),.64,r,r,r*.55,12);
}
for(let i=-8;i<=8;i++){
 const r=.33+.09*Math.cos(i*4)+.16*Math.min(1,Math.abs(i)/3);
 oval(bank,'#fffcff',i*.365,-.21+.18*Math.abs(Math.sin(i*.73)),1.05+Math.cos(i)*.13,r,r*.82,r,12);
}
const landing=H.group(sky);
oval(landing,'#fffaff',0,-.38,0,.83,.386,.56,12);
for(const sign of [-1,1]){
 oval(landing,'#f8f3ff',sign*.68,-.44,.08,.46,.34,.44,12);
 oval(landing,'#fcfaff',sign*.41,-.55,.52,.64,.38,.46,12);
}
contact(landing,0,.012,0,.79,.43);
function skyFrame(t){
 landing.visible=ratio<.9;
 const size=Math.max(ratio<.9?1.77:1.07,1.18/ratio),width=size*ratio,y=ratio<.9?1.34:1.69;
 camera.left=-width;camera.right=width;camera.top=size;camera.bottom=-size;
 camera.position.set(0,y,10);camera.lookAt(0,y,0);camera.updateProjectionMatrix();
 bank.scale.set(Math.max(1,width/2.7),1,1);bank.position.y=ratio<.9?Math.min(-.43,y-size+.12):y-size+.056;
 floaters.forEach(({g,x,y:dy,r},i)=>{
  g.visible=ratio>=.9||i<4||i>5;
  if(ratio<1.56&&i===4)g.visible=false;
  if(ratio<1.45&&i===5)g.visible=false;
  if(ratio<.9&&i<4){
   x=[-.79,.78,.82,-.82][i];dy=[.44,.44,-.49,-.48][i];r*=.77;
  }
  if(i>=6&&x<-.36&&dy>.34)dy-=.67;
  g.position.set(x*width,y+dy*size+.04*Math.sin(t*1.7+i),-.8);
  g.scale.setScalar(r*Math.min(width,size,1.28));g.rotation.z=.21*Math.sin(t*1.3+i);
 });
}
function celebrate(name){
 $('heroTitle').textContent=name+'!';
 if(!uk&&!$('heroBadge').querySelector('img')){
  const sticker=document.createElement('span'),badge=new Image();
  sticker.className='sticker';badge.src='./assets/build-my-hero.png';badge.alt='Build My Hero';
  sticker.append(badge);$('heroBadge').prepend(sticker);
 }
 $('heroTitle').style.setProperty('--name-size',(39/(name.length+1))+'vw');
 turn=studio.rotation.y=0;walking=false;$('walk').setAttribute('aria-pressed',false);
 drag=null;sky.visible=true;set.visible=false;
 party.prepend(cv);party.showModal();resize();$('explore').focus();
 waveStart=low?-10:performance.now()/1000-.21;
}
$('editHero').onclick=()=>party.close();
$('explore').onclick=()=>party.close('explore');
party.onclose=()=>{
 stage.prepend(cv);sky.visible=false;set.visible=true;resize();
 const go=party.returnValue==='explore';party.returnValue='';
 if(go)openIslands($('name').value);
};
new ResizeObserver(resize).observe(party);
function openIslands(name,guest=false){
 if(document.querySelector('.lai-g')||places.open)return;
 heading.lastElementChild.textContent=name+'?';
 $('saveNote').textContent=guest?tr('Pick an island to explore.','Обери острів.'):tr('Hero saved on this device. Pick an island to explore.','Героя збережено на цьому пристрої. Обери острів.');
 priorPose={turn,walking};drag=null;headingTo=null;
 aircraft??=H.airplane();aircraft.plane.rotation.y=.84;studio.position.set(0,.16,-.069);
 studio.rotation.y=.07;set.visible=false;
 cv.tabIndex=-1;cv.setAttribute('aria-hidden','true');pilot.append(cv);
 places.showModal();heading.focus({preventScroll:true});resize();fitTitle();
 if(location.hash!=='#islands')window.history.replaceState(null,'',location.pathname+location.search+'#islands');
 waveStart=low?-10:performance.now()/1000-.17;
 fly(performance.now()/1000);
}
render();
new MutationObserver(()=>{if(places.open&&document.querySelector('.lai-g'))places.close()}).observe(document.body,{childList:true});
if(location.hash==='#portrait'){
 celebrate($('name').value);
 $('explore').innerHTML=tr('Customize','Змінити')+icon('next');
 $('explore').onclick=()=>party.close();
 $('editHero').hidden=true;
 party.addEventListener('close',()=>{
   $('editHero').hidden=false;
   $('explore').onclick=()=>party.close('explore');
   $('explore').innerHTML=tr('Explore islands','До островів')+icon('next');
   window.history.replaceState(null,'',location.pathname+location.search);
 },{once:true});
}
if(location.hash==="#islands")openIslands(old.name||names[0],!saved);
})();
