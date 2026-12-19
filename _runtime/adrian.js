// The Quest models share a skeleton and a painted atlas per outfit. Work in
// bind-pose coordinates so the fabric and facial details follow the skin.
(function(T,H){
'use strict';
const looks=['home','outdoor','pj','winter'],sources=[],pending=[];
const {group,oval,cord,hoop,flower}=H;
const mini=H.make;
H.load=async function(h){
 const indices=h?(h.style===1?[h.look]:[]):[0,1,2,3];
 await Promise.all(indices.map(i=>pending[i]??=new T.GLTFLoader().loadAsync('./assets/adrian_'+looks[i]+'.glb').then(g=>{
   sources[i]=g.scene;
 }).catch(err=>{pending[i]=null;throw err})));
};
const tint=`
varying vec3 restP;
uniform vec3 skin,hair,iris,shirt,pants;
uniform float outfit,mark,originalSmile;
float dotAt(vec2 p,vec2 uv,float r){return 1.-smoothstep(r*.74,r,distance(p,uv));}
vec3 dye(vec3 c, vec3 base, float shade){
 return base*clamp(dot(c,vec3(.26,.62,.12))/shade,.18,1.6);
}
`;
const customize=`
vec3 p=restP;
vec3 c=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.45455));
vec2 q=vec2(abs(p.x),p.y-(outfit==3.?.029:0.));
float head=step(.64,q.y);
float fringe=max(smoothstep(.879,.898,q.y),smoothstep(.112,.154,q.x));
float brow=dotAt((q-vec2(.076,.872))*vec2(1.,2.3),vec2(0.),.062);
float hairZone=max(max(fringe,brow),1.-smoothstep(-.09,.008,p.z))*smoothstep(.682,.724,q.y);
float gold=smoothstep(.135,.225,(c.g-c.b)/max(.26,c.g))*smoothstep(.03,.13,c.r-c.g);
float hat=step(.695,q.y)*smoothstep(.0,.1,c.g-c.r);
float locks=head*hairZone*gold;
float eyeZone=dotAt((q-vec2(.069,.815))*vec2(1.,1.17),vec2(0.),.061)*step(.063,p.z);
float grin=dotAt((q-vec2(.0,.735))*vec2(1.,2.),vec2(0.),.078)*step(.066,p.z);
float neutral=1.-smoothstep(.044,.138,c.r-c.g);
float teeth=grin*neutral*smoothstep(.66,.8,c.r);
float warm=smoothstep(.012,.075,c.r-c.g)*smoothstep(.26,.65,c.r);
float cheeks=head*(1.-hat)*(outfit==3.?smoothstep(.69,.717,p.y):1.)*(1.-max(eyeZone*neutral,teeth))*(1.-smoothstep(.015,.075,c.b-c.r));
float hands=outfit==3.?0.:step(.19,abs(p.x))*step(p.y,.49)*warm;
float feet=outfit==2.?step(p.y,.14)*warm:0.;
float flesh=max(cheeks,max(hands,feet));
float blue=smoothstep(.025,.10,c.b-c.r);
float cloth=blue*step(p.y,outfit==3.?.81:.685)*step(.1,p.y);
float top=cloth*step(outfit==2.?.36:.315,p.y);
if(outfit==1.)top*=smoothstep(.07,.25,c.b-c.r);
float bottoms=step(outfit==3.?.158:.102,p.y)*step(p.y,.366)*step(abs(p.x),.167)*(1.-feet);
if(outfit==2.)bottoms*=blue;
else bottoms*=1.-smoothstep(.21,.45,max(c.r,c.b));
vec3 col=c;
col=mix(col,skin*mix(vec3(c.r),c/vec3(1.,.83,.76),.68),flesh);
col=mix(col,c*vec3(.96,.78,.82),grin*smoothstep(.34,.48,c.r-c.g)*.42);
col=mix(col,c,teeth);
// Each atlas has its own lip line. Fit the enamel to that curve in bind
// space, preserving the corners, tongue and the original sculpted lips.
if(originalSmile<.5 && p.z>.064 && abs(p.x)<.061){
 float lip=outfit==0.?.7355:outfit==1.?.7415:outfit==2.?.7385:.7725;
 float x=(p.x+(outfit==3.?.005:outfit==1.?.003:0.))/.047;
 float depth=lip+.0056*x*x-p.y;
 float edge=clamp(fwidth(depth)*.62,.00045,.0023);
 float end=1.-smoothstep(.89,1.04,abs(x));
 float tooth=.0109-.0037*x*x-.00065*pow(abs(cos(x*12.566)),12.);
 float enamel=end*smoothstep(-edge,edge,depth)*(1.-smoothstep(tooth-edge,tooth+edge,depth));
 float under=end*smoothstep(.005,.011,depth)*(1.-smoothstep(.014,.020,depth));
 col=mix(col,vec3(.71,.32,.33),under*.86);
 vec3 ivory=mix(vec3(.75,.64,.63),vec3(1.,.985,.934),smoothstep(-.001,.0038,depth));
 col=mix(col,ivory*(1.-.115*x*x),enamel);
}
col=mix(col,dye(c,hair,.74),locks);
col=mix(col,dye(c,shirt,.41),top);
col=mix(col,dye(c,pants,outfit==2.?.48:.17),bottoms);
if(p.z>.065 && head>.5){
 float eye=dotAt(q,vec2(.068,.816),.043)*(1.-smoothstep(.46,.79,c.r))*(1.-warm);
 col=mix(col,iris*(.24+1.68*c.g),eye*smoothstep(.09,.32,c.g));
 float freckles=dotAt(q,vec2(.083,.765),.0037)+dotAt(q,vec2(.101,.771),.004)+dotAt(q,vec2(.117,.759),.003);
 if(mark==1.)col=mix(col,col*vec3(.74,.52,.43),freckles);
 if(mark==2.)col=mix(col,vec3(1.,.33,.4),.46*dotAt(q*vec2(1.,1.6),vec2(.107,1.216),.036));
}
float knit=max(max(top,bottoms),hat);
if(hat>.5)col*=vec3(.82,.91,.91);
vec2 sparkle=q-vec2(.069,.815);
if(p.z>.08 && eyeZone>.5)col=mix(col,vec3(1.,.989,.97),dotAt(sparkle,vec2(-sign(p.x)*.009,.009),.0054)*.96);
vec2 stitch=vec2(p.x+p.z*.63,p.y)*vec2(420.,670.);
float weave=sin(stitch.x+1.8*sin(stitch.y))*.064+cos(stitch.y)*.032;
col*=1.+knit*weave*(1.-smoothstep(1.,3.,length(fwidth(stitch))));
diffuseColor.rgb=pow(max(col,vec3(0.)),vec3(2.2));
`;
const light=`
vec3 N=normalize(normal),V=normalize(vViewPosition),L=normalize(vec3(-.53,.73,.68));
float wrap=smoothstep(-.55,1.,dot(N,L));
float rim=pow(max(0.,dot(N,normalize(vec3(.9,.62,-.24)))),3.);
float shine=pow(max(0.,dot(N,normalize(V+L))),26.);
float fuzz=pow(1.-clamp(dot(N,V),0.,1.),3.);
vec3 outgoingLight=diffuseColor.rgb*mix(vec3(.57,.51,.66),vec3(1.25,1.16,1.11),wrap);
outgoingLight+=vec3(1.,.82,.68)*(rim*.26+shine*(.026+.13*locks));
outgoingLight+=vec3(.69,.84,1.)*fuzz*(.05+.09*knit);
`;
function tailor(src,h){
 const m=src.clone();m.metalness=0;m.roughness=.83;m.normalScale.setScalar(.44);
 m.customProgramCacheKey=()=> 'whyo-quest-v1';
 m.onBeforeCompile=s=>{
   for(const [name,value] of Object.entries({skin:H.tones[h.skin],hair:H.hair[h.hair],iris:H.eyes[h.eye],shirt:H.dyes[h.shirt],pants:H.dyes[h.pants]}))
     s.uniforms[name]={value:new T.Color(value)};
   s.uniforms.originalSmile={value:h.adrian?1:0};s.uniforms.outfit={value:h.look};s.uniforms.mark={value:h.face};
   s.vertexShader='varying vec3 restP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestP=position;');
   s.fragmentShader=tint+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+customize)
     .replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',light);
 };
 return m;
}
function adorn(g,h){
 const hc=H.hair[h.hair],band=H.dyes[h.shirt],gold='#ffc94f',ink='#352448';
 const beanie=h.look===1||h.look===3;
 const z=[0,.01,0,.012][h.look];
 g.position.set(0,h.look===3?.842:.815,z*.42);
 for(const s of [-1,1]){
   const strand=(x,y,z,r,l,d,a=0)=>oval(g,hc,x*s,y,z,r,l,d,2,s*a);
   if(h.cut===1){
     for(let j=0;j<6;j++)strand(.182+.041*Math.sin(j*2),-.032-.022*j,-.072+.04*Math.cos(j*2),.057,.062,.061);
     oval(g,band,.18*s,.004,-.067,.054,.022,.054,2);
   }
   if(h.cut===2){
     strand(.163,.193,-.116,.096,.1,.094);
     for(let j=-1;j<=1;j++)strand(.161+.026*j,.203-.011*j,-.087,.057,.088,.067,.42);
     oval(g,band,.147*s,.156,-.089,.093,.017,.093,2,-s*.65);
   }
   if(h.cut===3||h.cut===5){
     strand(.126,-.013,-.105,.073,.168,.105,-.16);
     for(let j=0;j<3;j++)strand(.16+.009*j,.011-.023*j,-.082+.049*j,.039,.149-.013*j,.062,.13);
     if(h.cut===5)for(let j=0;j<3;j++)strand(.115+j*.027,-.15,-.13+.036*j,.057,.15-j*.015,.083,.14);
   }
   if(h.cut===4){
     for(let i=0;i<7;i++)strand(.166+.014*(i%2),-.045-.032*i,-.05+.022*i,.043-.002*i,.039,.042,.42*(i%2?1:-1));
     oval(g,band,.17*s,-.258,.093,.031,.014,.027);
     strand(.17,-.284,.099,.024,.027,.025);
   }
   if(h.extra===1||h.extra===2){
     const c=h.extra===1?ink:'#d94b54',r=hoop(g,c,s*.074,0,.167,.055,.006);
     r.rotation.set(0,s*.24,0);
     cord(g,c,.005,[[s*.127,.006,.151],[s*.162,.018,.095],[s*.17,.008,-.02]]);
   }
   if(h.extra===3||h.extra===4){
     const c=h.extra===3?'#8752d6':'#1aa5b8';
     oval(g,ink,s*.198,-.012,-.003,.046,.079,.067,2);
     oval(g,c,s*.224,-.012,-.003,.041,.072,.063,1);
     oval(g,gold,s*.26,-.012,-.003,.009,.029,.029,1);
   }
   if(h.extra===5)for(let i=0;i<2;i++){
     const f=flower(g,s*(.097+i*.049),.183-.037*i,beanie?.131-.025*i:.133-.024*i,.44-i*.064);
     f.rotation.y=s*.56;
   }
 }
 if(h.extra===1||h.extra===2)cord(g,h.extra===1?ink:'#d94b54',.006,[[-.021,.008,.182],[0,.014,.186],[.021,.008,.182]]);
 if(h.extra===3||h.extra===4)cord(g,h.extra===3?'#8752d6':'#1aa5b8',.016,[[-.221,0,0],[-.212,.153,-.01],[-.13,.256,-.03],[0,.291,-.04],[.13,.256,-.03],[.212,.153,-.01],[.221,0,0]]);
}
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const rot=(a,b)=>new T.Quaternion().setFromAxisAngle(a,b);
H.make=function(config){
 const h=H.normalize(config);
 if(!h.style)return mini(h);
 const src=sources[h.look],root=group(),model=src.clone(true);root.add(model);
 let mesh;model.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
 const original=mesh.skeleton;
 const bones=original.bones.map(b=>model.getObjectByName(b.name));
 mesh.bind(new T.Skeleton(bones,original.boneInverses),mesh.bindMatrix);
 mesh.frustumCulled=false;mesh.material=tailor(mesh.material,h);
 model.updateMatrixWorld(true);
 const rig={};
 for(const b of bones){
   const p=b.parent.getWorldQuaternion(new T.Quaternion());
   rig[b.name]={b,p,inv:p.clone().invert(),q:b.quaternion.clone(),pos:b.getWorldPosition(new T.Vector3())};
 }
 function pose(name,d){
   const j=rig[name];j.b.quaternion.copy(j.inv).multiply(d).multiply(j.p).multiply(j.q);
 }
 const mount=group(model);rig.Head.b.attach(mount);adorn(group(mount),h);
 const limbs=['Left','Right'].map((side,i)=>{
   const s=i?-1:1,arm=rig[side+'ForeArm'].pos.clone().sub(rig[side+'Arm'].pos).normalize();
   return {side,s,rest:new T.Quaternion().setFromUnitVectors(arm,new T.Vector3(s*.235,-1,.045).normalize())};
 });
 model.scale.setScalar(2.3);
 function animate(t,phase,walk,wave=0){
   const sway=Math.sin(phase)*walk;
   pose('Hips',rot(Y,-sway*.078));
   pose('Spine01',rot(Y,sway*.155).multiply(rot(X,.018*Math.sin(2.1*t)+.045*walk)));
   pose('Head',rot(Y,.114*Math.sin(t*.92)-.046*sway).multiply(rot(X,-.044+.025*Math.sin(1.53*t))).multiply(rot(Z,.024*Math.sin(t*1.7)-wave*.105)));
   model.position.y=walk*(.047*Math.abs(Math.cos(phase))-.05);
   for(const {side,s,rest} of limbs){
     const w=s<0?wave:0;
     const swing=s*sway,lift=Math.max(0,s*Math.cos(phase))*walk;
     const thigh=-.43*swing-.35*lift,bend=.68*lift;
     pose(side+'UpLeg',rot(X,thigh));pose(side+'Leg',rot(X,bend));pose(side+'Foot',rot(X,-.84*(thigh+bend)+.14*lift));
     const a=rot(Z,s*(.023*Math.sin(t*2.3)+w*1.86)).multiply(rot(X,swing*.45-w*.34)).multiply(rest);
     pose(side+'Arm',a);
     const elbow=rot(Z,-w*(.72+.41*Math.sin(t*11))).multiply(rot(X,-.13-.21*walk));
     pose(side+'ForeArm',a.clone().invert().multiply(elbow).multiply(a));
   }
 }
 animate(0,0,0);
 return {root,animate,dispose(){mesh.skeleton.dispose();mesh.material.dispose()}};
};
})(window.THREE,window.WhyoHero);
