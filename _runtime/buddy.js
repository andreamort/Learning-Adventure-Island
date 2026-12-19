// Small soft toys based on the six existing passport pets. All geometry and
// paints are shared, including across changes of costume.
(function(H){
const {group,oval,cord,hoop}=H;
const milk='#fff3df',pink='#ef9895',ink='#302137',gold='#ffb62e';
H.buddy=function(i){
 const root=group(),body=group(root),head=group(body,0,.455,0);
 const fur=['#efa754','#9992a4','#fff5ef','#91cf44','#a5684b','#e1e6f0'][i];
 const light=[milk,milk,'#fffbff','#ffe397','#ffe4b5','#56bfd0'][i];
 const [dog,cat,rabbit,dino,owl,bot]=Array.from({length:6},(_,k)=>i===k);
 const dot=(g,c,x,y,z,w,h=w,d=w,f=2,rz=0)=>oval(g,c,x,y,z,w,h,d,f,rz);
 dot(body,fur,0,.203,0,.182,.185,.145,bot?1:2);
 dot(body,light,0,.187,.074,.131,.135,.088);
 dot(head,fur,0,0,0,.241,.219,.206,bot?1:2);
 if(bot){
   dot(head,'#24415f',0,0,.073,.215,.17,.16,1);
   cord(head,'#3898b8',.014,[[0,.19,0],[0,.225,0],[0,.26,0]]);
   dot(head,light,0,.275,0,.042,.042,.042,1);dot(body,light,0,.206,.158,.052,.052,.018,1);
 }else if(dino){
   for(let j=0;j<5;j++)dot(head,gold,0,.2*Math.cos(j*.61),-.199*Math.sin(j*.61),.047,.065,.067);
   dot(head,fur,0,-.036,.162,.148,.077,.089);
 }else if(dog||cat){
   const collar=hoop(body,dog?'#e44047':'#3a8add',0,.297,0,.154,.025,.97);
   dot(body,gold,0,.272,.167,.043,.043,.022,1);
   cord(body,fur,.046,[[0,.13,-.11],[-.19,.166,-.12],[-.257,.261,-.056],[-.245,.314,-.014]]);
   dot(body,fur,-.245,.314,-.014,.046);
   if(cat)for(const x of [-1,0,1])dot(head,'#66607b',.056*x,.169,.118,.015,.052,.023,2,x*.18);
   else dot(head,'#e59644',-.02,.194,.054,.083,.048,.067,2,.38);
 }
 for(const s of [-1,1]){
   dot(body,fur,s*.139,.18,.047,.064,.119,.082,2,s*.2);
   dot(body,light,s*.116,.071,.103,.087,.069,.106);
   if(dog)dot(head,'#cd7a35',s*.207,.032,0,.082,.165,.098,2,s*.31);
   if(cat||rabbit||owl){
     const x=rabbit?.095:.148,y=rabbit?.242:.154;
     dot(head,fur,x*s,y,-.035,.067,rabbit?.17:.097,.063,2,s*-.32);
     if(!owl)dot(head,pink,x*s,y,.002,.039,rabbit?.135:.073,.034,2,-s*.32);
   }
   if(owl)dot(head,light,.09*s,.009,.13,.121,.127,.08);
   if(bot){
     dot(head,light,s*.229,.007,0,.043,.095,.099,1);
     cord(head,'#acefff',.012,[[s*.119,0,.207],[s*.085,.034,.223],[s*.053,0,.228]],3);
   }else{
     const y=dino?.055:.02;
     dot(head,ink,.087*s,y,.188,.044,.052,.031,1);
     dot(head,'#fffefa',.087*s-.011,y+.017,.217,.012,.012,.009,3);
     if(dino)dot(head,'#568b3b',.044*s,-.019,.247,.009,.012,.006);
     else if(!owl)dot(head,pink,.144*s,-.049,.16,.033,.018,.014);
     if(cat||dog)dot(head,milk,.037*s,-.041,.186,.057,.042,.037);
   }
 }
 if(dog||cat||rabbit)dot(head,dog?'#63342b':pink,0,-.026,.221,.026,.019,.013,1);
 if(owl)dot(head,gold,0,-.026,.212,.034,.03,.023);
 else{
   const z=dino?.211:bot?.231:.201,y=dino?-.107:-.072;
   cord(head,bot?'#89edff':ink,.008,[[-.034,y,z],[0,y-.019,z],[.034,y,z]],bot?3:0);
 }
 function animate(t,phase,amount){
   head.rotation.z=.084*Math.sin(t*1.83);head.rotation.y=.14*Math.sin(t*1.24);
   body.position.y=(bot?.07+.047*Math.sin(t*2.8):0)+amount*.105*Math.abs(Math.sin(phase));
   body.rotation.x=amount*.105*Math.sin(phase*2);body.scale.y=1+.018*Math.sin(t*3);
 }
 return {root,animate};
};
})(window.WhyoHero);
