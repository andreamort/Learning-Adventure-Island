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
$('title').textContent=tr('My hero','Мій герой');
label($('back'),'back',tr('All islands','Усі острови'));
label($('shuffle'),'dice',tr('Surprise me','Сюрприз'));
label($('undo'),'undo',tr('Undo','Скасувати'),false);
label($('left'),'left',tr('Turn left','Повернути ліворуч'),false);
label($('right'),'right',tr('Turn right','Повернути праворуч'),false);
label($('wave'),'wave',tr('Wave','Привіт'));
label($('walk'),'walk',tr('Walk','Крокуй'));
label($('close'),'close',tr('Edit hero','Змінити героя'),false);
label($('suggest'),'dice',tr('Suggest a name','Запропонувати ім’я'),false);
$('label').textContent=tr('Hero name','Ім’я героя');
$('done').innerHTML=tr('Save & explore','Зберегти')+icon('next');
const names=tr(['Sunny','Pip','Juniper','Milo','Kiki','Bo','Ziggy','Luna'],['Сонечко','Зірочка','Ромашка','Котик','Бджілка','Іскорка','Вітрик','Ясочка']);
const old=K.hero()||{},saved=old.model3d;
let h=H.normalize(saved?{style:0,...saved}:{pet:pets.indexOf(old.pet),skin:Number(old.h?.slice(-1)||0),look:1,cut:old.h?.startsWith('hero_g')?2:0});
const history=[],cv=$('doll'),stage=$('stage'),low=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('name').value=old.name||names[0];$('name').placeholder=names[0];
$('suggest').onclick=()=>{$('name').value=names.filter(n=>n!==$('name').value)[Math.floor(Math.random()*7)]};
cv.setAttribute('aria-label',tr('3D hero. Drag or use arrow keys to turn.','3D-герой. Перетягуй або натискай стрілки, щоб обертати.'));
$('quest').textContent=tr('Quest','Квест');$('mini').textContent=tr('Mini','Міні');
$('status').textContent=tr('Getting your hero ready…','Готуємо героя…');
$('panel').inert=true;$('tools').inert=true;
try{await H.load();$('status').textContent=''}
catch(err){
 console.warn('Quest wardrobe',err);
 h={...h,style:0};$('quest').disabled=true;
 $('status').textContent=tr('Quest couldn’t load. Mini is ready.','Квест не завантажено. Міні готовий.');
}
$('panel').inert=false;$('tools').inert=false;
let renderer;
try{renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}
catch(e){$('status').textContent=tr('This hero needs WebGL. Try another browser.','Для героя потрібен WebGL. Спробуй інший браузер.');return;}
renderer.outputEncoding=T.sRGBEncoding;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,80);
const set=H.group(scene),studio=H.group(scene),clouds=[],{oval,mesh,flower}=H;
const pedestal=(r,y,d,c)=>mesh(set,new T.CylinderGeometry(r,r,d,96),c,0,y,0);
pedestal(1.19,-.107,.182,'#6397db');pedestal(1.203,-.066,.111,'#fff6db');pedestal(1.135,-.038,.088,'#87d7cf');
mesh(set,new T.TorusGeometry(1.164,.042,10,100),'#fffcde',0,-.024,0).rotation.x=Math.PI/2;
function contact(parent,x,y,z,w,d){
 const pad=document.createElement('canvas');pad.width=pad.height=96;
 const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'#33214399');grad.addColorStop(1,'#33214300');ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false}));
 o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);
}
contact(set,0,.011,0,1.68,1.06);contact(set,0,.015,.04,.8,.55);
for(const [x,y,s] of [[-1.86,1.68,.73],[1.41,2.09,.43],[2.15,1.07,.61]]){
 const g=H.group(set,x,y,-1.3);g.scale.setScalar(s);clouds.push(g);
 for(const [cx,cy,r] of [[-.41,0,.22],[-.11,.12,.36],[.26,.05,.26],[.45,-.03,.16],[0,-.05,.34]])oval(g,'#fffcfa',cx,cy,0,r,r*.8,r,2);
}
for(const s of [-1,1]){
 const a=H.group(set,s*1.12,-.07,-.63);
 for(const [x,y,r,c] of [[.06,0,.354,'#289b88'],[.41,-.02,.55,'#59c7a6'],[.86,-.1,.52,'#47a694'],[.56,-.17,.305,'#7ed18b']])
   oval(a,c,s*x,y,0,r,.96*r,r*.85,2);
 for(let i=0;i<3;i++){
   const x=s*(.04+i*.32),y=i===1?.455:.23;
   flower(a,x,y,.26,i===1?1.14:.73).rotation.z=i*.78;
 }
}
let buddy,doll,turn=-.18,drag=null,walking=false,waveStart=low?-5:performance.now()/1000-.25,tab=['#hat','#buddy'].includes(location.hash)?(location.hash==='#hat'?3:4):2;
function dress(){
 h={...h,adrian:H.isAdrian($('name').value)};
 if(doll){studio.remove(doll.root);doll.dispose?.()}
 $('quest').setAttribute('aria-pressed',!!h.style);$('mini').setAttribute('aria-pressed',!h.style);

 buddy?.root.removeFromParent();
 buddy=H.buddy(h.pet);set.add(buddy.root);buddy.root.position.set(.746,.018,.26);buddy.root.rotation.y=-.28;
 doll=H.make(h);studio.add(doll.root);studio.rotation.y=turn;
}
let close=false,magnification=0,ratio=1;
function focusOnFace(on){
 close=on;
 label($('zoom'),on?'out':'zoom',on?tr('Full body','На весь зріст'):tr('Close up','Зблизька'),false);
}
$('zoom').onclick=()=>focusOnFace(!close);
focusOnFace(tab===3);
function resize(){
 const w=stage.clientWidth,ch=stage.clientHeight;
 renderer.setSize(Math.round(w*Math.min(2,devicePixelRatio)),Math.round(ch*Math.min(2,devicePixelRatio)),false);
 ratio=w/ch;
}
function frameCamera(){
 magnification+=((close?1:0)-magnification)*(low?1:.17);
 const a=magnification,base=Math.max(1.83,1.13/ratio),size=base*(1-a)+Math.max(.89,.84/ratio)*a;
 const width=size*ratio,y=1.15+(h.style?.76:.71)*a;
 camera.left=-width;camera.right=width;camera.top=size;camera.bottom=-size;
 camera.position.set(0,y+1.42-a*.98,10);camera.lookAt(0,y,0);camera.updateProjectionMatrix();
}
function syncSmile(){
 if(H.isAdrian($('name').value)!==h.adrian){dress();render()}
}
$('name').addEventListener('input',syncSmile);
$('suggest').addEventListener('click',syncSmile);
new ResizeObserver(resize).observe(stage);resize();dress();
function frame(ms){
 frameCamera();
 const t=ms/1000,w=(t-waveStart)/1.7;
 const wave=w>=0&&w<1?Math.min(1,w*5,(1-w)*5):0;
 studio.rotation.y+=(turn-studio.rotation.y)*(low?1:.23);
 doll.animate(low&&!walking&&!wave?0:t,t*8,walking?1:0,wave);
 buddy.root.visible=!!h.bring||tab===4;
 buddy.animate(low?0:t,t*8,walking?1:0);
 clouds.forEach((g,i)=>{g.position.y=([1.68,2.09,1.07][i])+(low?0:.047*Math.sin(t*.79+i))});
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
cv.onpointerdown=e=>{drag=[e.clientX,turn];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(drag)turn=drag[1]+(e.clientX-drag[0])*7/cv.clientWidth};
cv.onlostpointercapture=()=>drag=null;
cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){turn+=e.key==='ArrowLeft'?-.55:.55;e.preventDefault()}};
$('left').onclick=()=>turn-=Math.PI/3;$('right').onclick=()=>turn+=Math.PI/3;
$('wave').onclick=()=>{focusOnFace(false);turn=Math.round(turn/(2*Math.PI))*Math.PI*2;waveStart=performance.now()/1000};
$('walk').onclick=()=>{walking=!walking;focusOnFace(false);turn=walking?-.67:-.18;$('walk').setAttribute('aria-pressed',walking)};
const photos=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,25);
const target=new T.WebGLRenderTarget(256,384,{encoding:T.sRGBEncoding,samples:renderer.capabilities.isWebGL2?4:0});
// Avoid re-rendering every thumbnail when the selected tile alone changed.
const gallery=new Map();
function photo(config,kind){
 const key=kind+JSON.stringify(config);
 if(gallery.has(key))return gallery.get(key);
 const [y,span,w,height]=config.style?({look:[1.31,1.43,144,144],face:[1.93,.54,144,144],cut:[1.96,.73,144,144],extra:[1.94,.69,144,144],badge:[1.94,.74,220,220],full:[1.32,1.4,240,384]})[kind]:({look:[.91,.59,144,144],face:[1.836,.68,144,144],cut:[1.91,.84,144,144],extra:[1.91,.85,144,144],badge:[1.88,.83,220,220],full:[1.32,1.4,240,384]})[kind];
 const tmp=H.make(config);tmp.root.rotation.y=kind==='look'?-.21:-.09;photos.add(tmp.root);
 cam.left=-span*w/height;cam.right=-cam.left;cam.top=span;cam.bottom=-span;
 cam.position.set(0,y+.65,9);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
 const bytes=new Uint8Array(w*height*4),c=document.createElement('canvas');c.width=w;c.height=height;
 const ctx=c.getContext('2d'),img=ctx.createImageData(w,height);
 target.setSize(w,height);renderer.setRenderTarget(target);renderer.render(photos,cam);
 renderer.readRenderTargetPixels(target,0,0,w,height,bytes);renderer.setRenderTarget(null);photos.remove(tmp.root);tmp.dispose?.();
 for(let j=0;j<height;j++)img.data.set(bytes.subarray(j*w*4,(j+1)*w*4),(height-1-j)*w*4);
 ctx.putImageData(img,0,0);
 const url=c.toDataURL('image/png');
 if(gallery.size>=48)gallery.delete(gallery.keys().next().value);
 gallery.set(key,url);return url;
}
const tabs=tr(['Face','Hair','Outfits','Extras','Buddy'],['Обличчя','Волосся','Одяг','Деталі','Друг']);
const choices={
 skin:[tr('Skin tone','Тон шкіри'),H.tones],eye:[tr('Eye color','Колір очей'),H.eyes],
 face:[tr('Smile','Усмішка'),tr(['Smile','Freckles','Big smile'],['Усмішка','Веснянки','Щира усмішка'])],
 cut:[tr('Hairstyle','Зачіска'),tr(['Swoop','Curls','Buns','Bob','Braids','Bare'],['Чубчик','Кучері','Пучки','Каре','Коси','Без волосся'])],
 hair:[tr('Hair color','Колір волосся'),H.hair],
 look:[tr('Outfit','Вбрання'),tr(['Hoodie','Stripes','Overalls','Dress','Daisy tee','Jacket'],['Худі','Смужки','Комбінезон','Сукня','Футболка','Куртка'])],
 shirt:[tr('Top color','Колір верху'),H.dyes],pants:[tr('Bottoms & backpack','Штани й рюкзак'),H.dyes],
 extra:[tr('Accessories','Аксесуари'),tr(['None','Glasses','Cap','Beanie','Headphones','Flowers'],['Без','Окуляри','Кепка','Шапка','Навушники','Віночок'])],
 pet:[tr('Choose a buddy','Обери друга'),tr(['Puppy','Kitten','Bunny','Dino','Owl','Robot'],['Цуценя','Кошеня','Зайчик','Динозаврик','Совеня','Робот'])]
};
const quest={
 face:[tr('Cheeks','Щічки'),tr(['Natural','Freckles','Blush'],['Природні','Веснянки','Рум’янець'])],
 cut:[tr('Hairstyle','Зачіска'),tr(['Swoop','Puffs','Buns','Bob','Braids','Long waves'],['Чубчик','Пухнасті хвостики','Пучки','Каре','Коси','Хвилі'])],
 look:[tr('Outfit','Вбрання'),tr(['Everyday','Trail pack','Pajamas','Snow day'],['На щодень','З рюкзаком','Піжама','Зимовий'])],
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
function update(next){
 history.push(h);if(history.length>50)history.shift();h=next;dress();render();
}
function render(){
 $('undo').disabled=!history.length;
 [...$('tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 const op=$('options'),focus=document.activeElement?.dataset.control,scroll=op.scrollTop;
 op.dataset.tab=tab;op.dataset.style=h.style;op.replaceChildren();
 for(const k of fields[tab]){
  const [title,items]=(h.style&&quest[k])||choices[k],isColor=items[0][0]==='#';
  const sec=document.createElement('section'),grid=document.createElement('div'),heading=document.createElement('h3');
  heading.textContent=title;
  const caption=document.createElement('span');caption.textContent=isColor?(colors[k]||colors.dye)[h[k]]:items[h[k]];
  heading.append(caption);sec.append(heading,grid);grid.className=isColor?'swatches':'looks';op.append(sec);
  items.forEach((item,i)=>{
   const b=document.createElement('button'),on=h[k]===i;
   b.setAttribute('aria-pressed',on);b.dataset.control=k+i;
   b.title=isColor?title+' · '+(colors[k]||colors.dye)[i]:item;b.setAttribute('aria-label',b.title);
   if(isColor)b.style.setProperty('--c',item);
   else{
    const img=new Image();img.alt='';img.draggable=false;
    img.src=k==='pet'?K.asset(pets[i]):photo({...h,[k]:i,...(k==='cut'?{extra:0}:{})},k);
    b.append(img);
   }
   if(on)b.insertAdjacentHTML('beforeend',icon('check'));
   b.onclick=()=>{
    if(on)return;
    if(k==='look')focusOnFace(false);
    update({...h,[k]:i,...(k==='pet'?{bring:1}:{})});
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
 op.scrollTop=scroll;
}
tabs.forEach((txt,i)=>{
 const b=document.createElement('button');label(b,['face','hair','shirt','extra','buddy'][i],txt);
 b.onclick=()=>{tab=i;focusOnFace(i===0||i===1||i===3);if(close){turn=-.06;walking=false;$('walk').setAttribute('aria-pressed',false)}render();$('options').scrollTop=0;if(i===4)K.say('h_buddy')};$('tabs').append(b);
});
for(const [id,style] of [['quest',1],['mini',0]])$(id).onclick=()=>{
 if(style!==h.style)update(H.normalize({...h,style}));
};
$('shuffle').onclick=()=>{
 const next={...h};for(const k in H.limits)if(!['pet','style','bring'].includes(k))next[k]=Math.floor(Math.random()*(h.style&&k==='look'?4:H.limits[k]));
 update(next);$('wave').click();
};
$('undo').onclick=()=>{if(history.length){h=history.pop();dress();render()}};
const places=$('places');
places.onclose=()=>{
 if(location.hash==='#islands')window.history.replaceState(null,'',location.pathname+location.search);
};
$('close').onclick=()=>places.close();
for(const island of K.ISL.filter(i=>i.town)){
 const a=document.createElement('a'),img=new Image();img.alt='';img.src=K.asset('isl_'+island.id);
 a.href=island.town+'.dc.html?walk=1&hero='+H.version;a.append(img,uk?island.uk:island.en);$('islands').append(a);
}
$('save').onsubmit=e=>{
 e.preventDefault();
 const name=$('name').value.trim()||names[0];$('name').value=name;syncSmile();
 const hero={...old,h:'hero_custom',name,preset:names.includes(name)?name:'',typed:names.includes(name)?'':name,pet:pets[h.pet],hat:null,model3d:h};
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
 $('status').textContent='';K.customHero();K.refresh();K.chime(true);
 openIslands(name);
};
function openIslands(name){
 if(document.querySelector('.lai-g'))return;
 places.querySelector('h2').textContent=tr('Let’s go, ','Вирушаймо, ')+name+'!';
 places.querySelector('p').textContent=tr('Hero saved on this device. Pick an island to explore.','Героя збережено на цьому пристрої. Обери острів.');
 places.showModal();
}
render();
new MutationObserver(()=>{if(places.open&&document.querySelector('.lai-g'))places.close()}).observe(document.body,{childList:true});
if(saved&&location.hash==="#islands")openIslands(old.name);
})();
