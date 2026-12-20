// Soft toy rig for the creator, thumbnails and islands. Local forward is +Z.
// Shared meshes stay immutable. Each doll owns just its pivots and expression.
(function(T,H){
'use strict';
const PI=Math.PI,TAU=2*PI,{cos,sin,pow,sqrt,abs,exp}=Math;
const white='#fff9e7',brass='#ffc245',ink='#312442',pink='#ff827a',blue='#5363d8';
const vectors=pts=>pts.map(v=>new T.Vector3(...v));
const library=new Map(),paints=new Map();
function cached(key,build){if(!library.has(key))library.set(key,build());return library.get(key)}
function joint(parent,id,x=0,y=0,z=0){
 const o=H.group(parent,x,y,z);o.name=id;return o;
}
// Parameterized sewn panels. Use one vertex for both ends of every closed seam.
function patch(key,nu,nv,at,wrap=true){
 return cached(key,()=>{
  const p=[],ix=[],row=nu+(wrap?0:1),geo=new T.BufferGeometry();
  for(let j=0;j<=nv;j++)for(let i=0;i<row;i++){
   p.push(...at(i/nu,j/nv));
   if(i<nu&&j<nv){
    const a=j*row+i,b=j*row+(i+1)%row;
    ix.push(a,b,a+row,b,b+row,a+row);
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();
  return geo;
 });
}
function lathe(key,rings,n=48,flute=0){
 return patch(key,n,rings.length-1,(u,v)=>{
  const [y,w,d,z=0]=rings[Math.round(v*(rings.length-1))],a=TAU*u;
  const r=1+flute*(1-v)*cos(a*12);
  return [r*w*sin(a),y,r*d*cos(a)+z];
 });
}
const vertex=`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 N,P,V;
void main(){
  P=position;N=normalMatrix*normal;
  vec4 mv=modelViewMatrix*vec4(position,1.0);V=-mv.xyz;gl_Position=projectionMatrix*mv;
  #include <logdepthbuf_vertex>
}`;
const fragment=`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 N,P,V;
uniform vec3 dye;uniform float surface,cheeks,hairShadow;
float spot(vec2 v,vec2 center,vec2 size){vec2 a=(v-center)/size;return exp(-dot(a,a));}
float grain(vec3 p){vec3 q=fract(p*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 #include <logdepthbuf_fragment>
 vec3 n=normalize(N),v=normalize(V);
 vec3 key=normalize(vec3(-.58,.84,.76));
 float soft=smoothstep(-.73,1.08,dot(n,key)),sky=.5+.5*n.y;
 float fres=pow(1.-clamp(dot(v,n),0.,1.),2.6);
 float rim=pow(max(dot(n,normalize(vec3(.86,.51,-.21))),0.),3.);
 float lit=max(dot(normalize(key+v),n),0.);
 vec3 col=dye*mix(vec3(.32,.221,.328),vec3(1.12,1.06,1.04),soft);
 col+=dye*(.077*sky+.046)+vec3(.8,.9,1.)*.035*fres;
 col+=vec3(1.,.81,.68)*rim*.26;
 if(surface==1.){ // velvet, with a warm bounce at the lower edge
  col+=dye*.18*fres+vec3(1.,.8,.68)*pow(lit,20.)*.019;
  col*=.95+.105*grain(floor(P*425.));
 }else if(surface==2.||surface==3.||surface==4.||surface==8.||surface==10.){
  float base=surface==4.?780.:surface==10.?263.:surface==3.?294.:205.;
  float grainy=grain(floor(P*base))-.5;
  float thread=surface==3.?sin(474.*(P.x+P.y+.38*P.z)):sin(325.*P.x+2.6*sin(P.y*286.+.33*P.z)+P.z*168.);
  if(surface==4.)thread=0.;
  float fade=1.-smoothstep(.65,2.4,length(fwidth(P))*base);
  float pile=grain(floor(P*base*.45))-.5;
  col*=1.+(surface==4.?.126:.28)*grainy*fade+.069*thread*fade+(surface==4.?.072:.124)*pile*(1.-smoothstep(.48,3.35,length(fwidth(P))*base*.45));
  if(surface==10.)col*=1.-.44*smoothstep(.342,.571,P.y)*(1.-smoothstep(.08,.33,abs(P.x)));
  if(surface==3.)col+=vec3(.016,.019,.026)*soft;
  if(surface==8.)col*=.93+.07*cos(86.*atan(P.x,P.z));
  if(surface==4.){
    col*=.66+.34*smoothstep(-.15,.16,P.y);
    col+=dye*.12*pow(lit,9.);
  }
  col+=vec3(.99,.91,1.)*fres*.072+pow(lit,12.)*.048*dye;
 }else if(surface==5.){
  col+=pow(lit,42.)*vec3(.53,.46,.37)+.076*pow(lit,9.);
 }else if(surface==6.){
  vec2 q=vec2(abs(P.x),P.y);
  float front=smoothstep(.02,.105,P.z);
  float rose=spot(q,vec2(.109,-.064),vec2(.044,.026))*front;
  float under=spot(q,vec2(.074,-.027),vec2(.042,.047))*front;
  float shade=spot(q,vec2(.0,-.077),vec2(.042,.015))*front;
  float edge=.089-.062*pow(clamp(q.x/.16,0.,1.),2.);
  float roots=smoothstep(edge-.048,edge+.038,q.y);
  col*=mix(vec3(1.),vec3(.93,.859,.834),front);
  col*=1.-front*(.46*hairShadow*roots+.063*(1.-sky));
  col+=vec3(.059,.023,.010)*(1.-smoothstep(.01,.34,abs(q.y+.11)))*(1.-soft)*front;
  float socket=spot(q,vec2(.073,-.027),vec2(.026,.031))*front;
  float lip=spot(q,vec2(0.,-.092),vec2(.043,.016))*front;
  col*=1.-.40*socket-.33*lip;
  col+=vec3(.049,.023,.021)*spot(q,vec2(0.,-.112),vec2(.025,.009))*front;
  col*=vec3(1.)-vec3(.19,.30,.3)*under-.14*shade;
  col=mix(col,col*vec3(1.06,.46,.49)+vec3(.135,.012,.022),rose*(cheeks==2.?1.:.74));
  col+=vec3(1.,.75,.61)*.019*pow(lit,15.);
  if(cheeks==1.){
    float speck=max(spot(q,vec2(.091,-.062),vec2(.0032)),max(spot(q,vec2(.105,-.053),vec2(.0034)),spot(q,vec2(.116,-.066),vec2(.003))));
    col=mix(col,col*vec3(.39,.24,.22),front*smoothstep(.2,.55,speck)*.81);
  }
 }else if(surface==7.){
  vec2 uv=P.xy;
  float r=length(uv);
  vec3 iris=dye*(.42+1.83*smoothstep(-.24,.85,-uv.y));
  iris+=vec3(.033,.026,.026)*smoothstep(.2,.71,-uv.y);
  col=mix(iris,vec3(.025,.012,.027),smoothstep(.72,.96,r));
  col=mix(vec3(.016,.009,.021),col,smoothstep(.54,.61,length(uv-vec2(0.,.07))));
  col+=.083*smoothstep(.19,.8,uv.y)*vec3(.84,.85,1.);
  col+=vec3(1.)*(1.-smoothstep(.133,.171,length(uv-vec2(-.29,.40))));
  col+=vec3(.90,.96,1.)*(1.-smoothstep(.05,.083,length(uv-vec2(.31,-.27))));
 }else if(surface==9.){
  col=dye*(.61+.45*smoothstep(-.109,-.077,P.y));
 }
 gl_FragColor=vec4(col,1.);
 #include <encodings_fragment>
}`;
function cloth(c,f=0,cheeks=0,hairShadow=1){
 const key=[c,f,cheeks,hairShadow].join(':');
 if(!paints.has(key))paints.set(key,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
  uniforms:{dye:{value:new T.Color(c).convertSRGBToLinear()},surface:{value:f},cheeks:{value:cheeks},hairShadow:{value:hairShadow}}}));
 return paints.get(key);
}
function put(parent,geo,color,f=0,x=0,y=0,z=0){
 const m=new T.Mesh(geo,cloth(color,f));m.position.set(x,y,z);parent.add(m);return m;
}
const sphere=new T.SphereGeometry(1,36,24),small=new T.SphereGeometry(1,18,12);
function soft(g,color,x,y,z,w,h,d,finish=1,angle=0){
 const m=put(g,Math.max(w,h,d)>.067?sphere:small,color,finish,x,y,z);
 m.scale.set(w,h,d);m.rotation.z=angle;return m;
}
function piping(g,color,r,points,f=1){
 const geo=cached('edge'+r+points,()=>new T.TubeGeometry(new T.CatmullRomCurve3(vectors(points)),Math.max(10,points.length*3),r,9,false));
 return put(g,geo,color,f);
}
function trim(g,color,x,y,z,w,d,t,f=1){
 const geo=cached('loop'+t+w+d,()=>new T.TorusGeometry(1,t/w,10,64));
 const m=put(g,geo,color,f,x,y,z);m.scale.set(w,d,w);m.rotation.x=PI/2;return m;
}
function flower(g,x,y,z,r){
 const o=joint(g,'Daisy',x,y,z);
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  soft(o,white,sin(a)*r*.53,cos(a)*r*.53,0,r*.26,r*.47,r*.19,1,-a);
 }
 soft(o,brass,0,0,r*.135,r*.36,r*.36,r*.24,5);
 return o;
}
const profile=y=>.178+.012*exp(-pow((y+.075)/.061,2));
function front(x,y){
 const v=(x/profile(y))**2+(y/.199)**2;
 return .173*sqrt(Math.max(.0001,1-v))+.010*exp(-((abs(x)-.098)**2/.0019+(y+.064)**2/.0017));
}
function face(g,h){
 const color=H.tones[h.skin],hc=H.hair[h.hair],brow=new T.Color(hc).multiplyScalar(.55).getHex();
 const head=patch('cheeks',112,76,(u,t)=>{
  const a=u*TAU,b=(t-.5)*PI,y=.199*sin(b),x=profile(y)*sin(a)*cos(b);
  const z=cos(a)>0?front(x,y):.173*cos(a)*cos(b);
  return [x,y,z];
 });
 const m=put(g,head,color,6);m.material=cloth(color,6,h.face,h.cut===6&&!h.cap?0:1);m.name='Face';
 const eyes=[],brows=[];
 for(const s of [-1,1]){
  if(h.cut!==3&&h.cut!==5){
   soft(g,color,s*.175,-.047,-.002,.035,.041,.031);
   const blush=new T.Color(color).lerp(new T.Color('#db676b'),.47).getHex();
   soft(g,blush,s*.185,-.048,.021,.016,.023,.008).rotation.y=s*.41;
  }
  const x=s*.073,y=-.024;
  const pivot=joint(g,'Eye',x,y,front(x,y)+.0017);pivot.rotation.order='YXZ';pivot.rotation.y=s*.35;pivot.rotation.x=.10;
  const lens=soft(pivot,H.eyes[h.eye],0,0,.001,.024,.029,.0094,7);lens.geometry=sphere;
  const closed=piping(pivot,ink,.0022,[[-.019,0,.005],[0,.006,.007],[.019,0,.005]]);
  eyes.push({pivot,lens,closed});
  const arch=joint(g,'Brow',x,.025,front(x,.025)+.0005);
  arch.rotation.y=s*.402;brows.push(arch);
  const line=patch('brow'+s,14,24,(u,v)=>{
   const a=u*TAU,w=.0052*pow(sin(v*PI),.44),dx=(v-.5)*.044;
   return [dx,.005*cos(dx*63)-s*dx*.09+-w*sin(a),w*cos(a)-dx*dx*2.9];
  });
  put(arch,line,brow,1);
 }
 const nose=new T.Color(color).lerp(new T.Color('#e76a5e'),.53).getHex();
 soft(g,nose,0,-.052,.167,.014,.01,.009,1);
 // All layers follow the same curved smile on the cheek surface.
 const smile=joint(g,'Smile');
 function mouth(name,c,layer,depth,f=0){
  const geo=patch(name,72,14,(u,v)=>{
   const q=2*u-1,x=.041*q,r=sqrt(1-q*q);
   const mid=-.093+.011*q*q,top=mid+.012*r,bottom=mid-.018*r;
   let a=bottom,b=top;
   if(layer===1){a=top-.0073*Math.min(1,r*1.45);if(h.adrian&&q>-.28&&q<.012)a=top}
   if(layer===2)b=bottom+.009*Math.max(0,1-q*q*1.48);
   const y=a+(b-a)*v;
   return [x,y,front(x,y)+depth];
  },false);
  const panel=put(smile,geo,c,f);panel.name=name;
 }
 mouth('Mouth','#612234',0,.00092,9);
 mouth(h.adrian?'Gap':'Full',white,1,.00141);
 mouth('Tongue','#fc888b',2,.00149);
 return {eyes,brows};
}


// Helmet and uniform hats share the same head-local origin as the hair.
// The visor has a transparent center and a soft reflection at the edge.
let visor;
function spaceHelmet(g){
 const hat=joint(g,'Space helmet',0,.004,0);
 const shell=patch('helmet shell',96,48,(u,v)=>{
  const a=u*TAU,b=1.064+v*(PI-1.064);
  return [.252*sin(b)*cos(a),.258*sin(b)*sin(a),.253*cos(b)];
 });
 put(hat,shell,'#f6fbff',5);
 // The shell sweeps from the open face towards the nape.
 if(!shell.userData.outward){
   const ix=shell.index.array;
   for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];
   shell.computeVertexNormals();shell.userData.outward=true;
 }
 const lining=put(hat,shell,'#304568',3);lining.scale.setScalar(.995);
 lining.material=cached('visor lining',()=>{
   const inner=cloth('#304568',3).clone();inner.side=T.BackSide;return inner;
 });
 const gasket=trim(hat,'#253651',0,-.005,.123,.211,.218,.017,1);
 gasket.rotation.x=0;
 const lip=trim(hat,'#fcfcf5',0,-.003,.119,.224,.23,.011,5);
 lip.rotation.x=0;
 const glass=patch('space glass',96,36,(u,v)=>{
   const a=u*TAU,b=(1-v)*1.072;
   return [.241*sin(b)*cos(a),.247*sin(b)*sin(a)-.005,.251*cos(b)+.009];
 });
 if(!visor)visor=new T.ShaderMaterial({vertexShader:vertex,transparent:true,depthWrite:false,
   fragmentShader:`#include <common>
   #include <logdepthbuf_pars_fragment>
   varying vec3 N,P,V;
   void main(){
    #include <logdepthbuf_fragment>
    vec3 n=normalize(N);
    float rim=pow(1.-clamp(dot(normalize(V),n),0.,1.),2.);
    float arc=length((n.xy-vec2(-.43,.59))*vec2(.55,1.4)+vec2(0.,-.46*(n.x+.43)));
    float shine=(1.-smoothstep(.043,.061,arc))*.72;
    shine+=.67*(1.-smoothstep(.018,.033,length(n.xy-vec2(-.59,.5))));
    gl_FragColor=vec4(mix(vec3(.23,.71,1.),vec3(.97,1.,1.),max(shine,smoothstep(.60,.91,rim))),min(.94,.036+.84*rim+shine));
    #include <encodings_fragment>
   }`});
 const dome=new T.Mesh(glass,visor);dome.name='Clear visor';hat.add(dome);
 for(const s of [-1,1]){
   soft(hat,'#293961',s*.242,-.007,0,.028,.087,.087,1);
   soft(hat,'#e9f3ff',s*.26,-.007,0,.027,.074,.074,5);
   soft(hat,'#ff6851',s*.28,-.007,0,.014,.049,.049,5);
   soft(hat,'#ffe77c',s*.291,-.007,0,.007,.021,.021,5);
   soft(hat,'#71efff',s*.109,.204,.133,.028,.009,.009,5,s*-.48);
 }
 trim(hat,'#324565',0,-.217,0,.127,.125,.02,1);
 trim(hat,'#e6f7ff',0,-.231,0,.121,.119,.016,5);
}
function workHat(g,cap){
 const fire=cap===5,hat=joint(g,fire?'Fire helmet':'Chef hat');
 if(fire){
   const red='#db3939',lemon='#ffd944';
   hat.rotation.x=-.11;
   put(hat,lathe('rescue helmet',[[.037,.05,.05],[.043,.207,.21],[.06,.218,.223],[.12,.213,.209],[.176,.195,.191],[.215,.156,.153],[.243,.096,.09],[.251,.001,.001]],80),red,5);
   const brim=patch('rescue brim',100,20,(u,v)=>{
     const a=u*TAU,b=v*TAU,r=.226+.043*cos(b);
     return [r*sin(a),.066+.012*sin(b)+.029*cos(a)-.036*sin(a)**2,r*cos(a)-.014];
   });
   put(hat,brim,red,5);
   trim(hat,'#482c41',0,.092,0,.212,.218,.012);
   piping(hat,red,.019,[[0,.163,-.181],[0,.237,-.101],[0,.251,0],[0,.229,.126],[0,.157,.204]],5);
   soft(hat,lemon,0,.137,.211,.057,.059,.009,5);
   soft(hat,'#932639',0,.138,.22,.045,.047,.009,1);
   for(const s of [-1,1])soft(hat,lemon,s*.012,.136,.23,.008,.028,.005,5,-s*.71);
 }else{
   put(hat,patch('chef band',96,18,(u,v)=>{
     const a=u*TAU,r=.194+.023*Math.min(1,v*9)+.002*sin(v*PI);
     return [r*sin(a),.03+.052*cos(a)+v*(.159-.052*cos(a)),r*cos(a)];
   }),white,1);
   soft(hat,'#fffcf2',0,.218,-.025,.214,.091,.216,1);
   for(let j=0;j<9;j++){
     const a=j*TAU/9;
     soft(hat,'#fffdf7',.145*sin(a),.204+.012*cos(3*a),.139*cos(a)-.018,.103,.106,.103,1);
   }
   const band=patch('toque welt',100,12,(u,v)=>{
     const a=u*TAU,b=TAU*v,r=.205+.011*cos(b);
     return [r*sin(a),.039+.052*cos(a)+.01*sin(b),r*cos(a)];
   });
   put(hat,band,'#f0e4d4',1);
   put(hat,patch('toque lining',96,4,(u,v)=>{
     const a=u*TAU,r=.128+v*.067;
     return [r*sin(a),.03+.052*cos(a)+.018*(1-v),r*cos(a)];
   }),white,1);
 }
}
// Hair is fitted directly to the Plush scalp. The pilot goggles are a separate accessory.
function dressHead(g,h,parts,native=false){
 const ears=[],hair=H.hair[h.hair];
 const cut='Cut'+String(h.cut).padStart(2,'0');
 function attach(name){
  const node=parts.getObjectByName(name).clone(true);g.add(node);return node;
 }
 const locks=joint(g,cut);
 if(h.cut!==6&&!native){
  const style=new T.Mesh(H.plushHair(h.cut,h.cap),[cloth(hair,4),cloth(brass,5)]);
  style.name=cut+'_Hair';locks.add(style);
 }
 if(h.cap===4)spaceHelmet(g);
 if(h.cap===5||h.cap===6)workHat(g,h.cap);
 if(h.cap===2){
  const pilot=attach('Pilot');
  const palette={Light:[white,3],Frame:['#5266cf',1],Band:['#262f60',2],Brass:[brass,5],Glass:['#244365',7],Glint:['#abeaff',3]};
  pilot.traverse(o=>{if(o.isMesh)o.material=H.paint(...palette[o.name.split('_').pop()])});
  pilot.scale.setScalar(h.cut===10?1.26:[8,9,12].includes(h.cut)?1.11:1);
  pilot.position.z=[0,3,5,9,11].includes(h.cut)?.027:0;
  if([6,7].includes(h.cut)){pilot.position.y=-.022;pilot.position.z=-.01}
 }
 if(h.cap===3||h.cap===1){
  const bear=h.cap===3,hat=joint(g,bear?'Bear hat':'Beanie'),wool=bear?blue:'#23b58c';
  // Follow exactly the same curve as the folded brim. The previous
  // tilted dome extended below it, slicing across the tips of the fringe.
  const rows=[[.11,.062,1],[.178,.058,1],[.2,.061,1],[.207,.084,1],[.204,.11,.93],
    [.197,.142,.75],[.18,.175,.61],[.153,.205,.44],[.117,.227,.28],[.079,.241,.18],[.037,.249,.08],[.0001,.251,0]];
  const crown=patch('bonnet',100,rows.length-1,(u,v)=>{
    const [r,y,k]=rows[Math.round(v*(rows.length-1))],a=TAU*u;
    return [r*sin(a),y+.05*cos(a)*k,r*cos(a)-.038*(1-k)];
  });
  put(hat,crown,wool,2);
  const band=patch('ribbed',208,20,(u,v)=>{
   const a=TAU*u,b=(v-.5)*TAU,r=.192+.025*cos(b)+.00075*cos(a*86);
   return [r*sin(a),.064+.05*cos(a)+.033*sin(b),r*cos(a)];
  });
  put(hat,band,wool,8);
  if(bear){
   for(const s of [-1,1]){
    const base=joint(hat,'Round ear',s*.147,.183,-.036);ears.push({base,s});
    soft(base,wool,0,.031,0,.061,.067,.043,2);
    soft(base,'#303c9e',0,.036,.029,.043,.044,.019,1);
    soft(base,'#ffae9d',0,.035,.041,.035,.036,.012,2);
   }
   const badge=flower(hat,-.116,.123,.186,.038);badge.rotation.y=-.59;
  }else soft(hat,white,0,.247,-.054,.052,.055,.052,2);
 }
 for(const s of [-1,1]){
  if(h.extra===1||h.extra===2){
   const c=h.extra===1?ink:'#dc3b55';
   const r=trim(g,c,s*.072,-.021,.183,.051,.048,.0058,5);
   r.rotation.set(0,.28*s,0);
   piping(g,c,.004,[[s*.121,-.01,.168],[s*.165,.001,.091],[s*.183,-.012,-.02]],5);
  }
  if(h.extra===3||h.extra===4){
   const c=h.extra===3?'#9d65dc':'#20bcb3';
   soft(g,ink,s*.203,-.028,0,.041,.068,.067,2);
   soft(g,c,s*.23,-.028,0,.037,.06,.056,5);
   soft(g,brass,s*.262,-.028,0,.008,.031,.03,5);
  }
  if(h.extra===5)for(let i=0;i<2;i++){
   // Anchor each clip to the outer surface, including bulky curls. Both
   // meshes are still in head-local coordinates while the doll is dressed.
   const direction=new T.Vector3(s*(.085+i*.066),.157-.03*i,.155-.031*i).normalize();
   const at=cached('clip:'+cut+':'+h.cap+':'+native+':'+s+':'+i,()=>{
     const ray=new T.Raycaster(direction.clone().multiplyScalar(.45),direction.clone().negate());
     const surface=locks.children[0]||g.getObjectByName('Face');
     const hit=surface&&ray.intersectObject(surface,false)[0];
     return direction.clone().multiplyScalar((hit?hit.point.length():native?.256:.194)+.012);
   });
   const f=flower(g,at.x,at.y,at.z,.041-i*.006);
   f.rotation.set(-.45,.56*s,0,'YXZ');
  }
 }
 if(h.extra===1||h.extra===2)piping(g,h.extra===1?ink:'#dc3b55',.005,[[-.022,-.016,.195],[0,-.009,.197],[.022,-.016,.195]],5);
 if(h.extra===3||h.extra===4){
  const height=native?.284:h.cap===3?.274:h.cap===1?.305:h.cut===10?.308:
     h.cut===12||h.cut===9?.259:[3,5,8].includes(h.cut)?.239:h.cut===6?.207:.222;
  piping(g,h.extra===3?'#9d65dc':'#20bcb3',.013,[[-.227,-.02,0],[-.214,.143,-.015],[-.132,height-.031,-.043],[0,height,-.046],[.132,height-.031,-.043],[.214,.143,-.015],[.227,-.02,0]],2);
 }
 return ears;
}
const torsoRings=[[-.062,.02,.02],[-.038,.198,.16],[.01,.283,.204],[.071,.321,.235],[.158,.33,.245],[.265,.316,.244],[.378,.303,.23],[.461,.294,.197],[.512,.248,.174],[.564,.142,.119],[.57,.063,.061]];
// Sew the front panels to an interpolated cross section of the sweater.
function garmentFront(x,y,rise=.01){
 const i=torsoRings.findIndex(r=>r[0]>=y),a=torsoRings[i-1],b=torsoRings[i];
 const t=(y-a[0])/(b[0]-a[0]),w=a[1]+(b[1]-a[1])*t,d=a[2]+(b[2]-a[2])*t;
 return [x,y,d*sqrt(Math.max(0,1-(x/w)**2))+rise];
}
function pocket(chest,key,c,x,y,w,h,slant){
 const size=v=>w*(1-slant*Math.max(0,v-.25));
 put(chest,patch(key+x,20,12,(u,v)=>garmentFront(x+(u-.5)*size(v),y+h*v,.011+.009*sin(u*PI)*sin(v*PI)),false),c,3);
 for(const s of [-1,1])piping(chest,c,.008,[.2,.45,.8,1].map(v=>garmentFront(x+s*.49*size(v),y+h*v,.018)),8);
 piping(chest,c,.007,[-.5,0,.5].map(u=>garmentFront(x+w*u,y,.014)),8);
}
function sportswear(chest,style,top,bottom){
 const snap=(x,y,c=white)=>soft(chest,c,...garmentFront(x,y,.019),.017,.017,.009,5);
 if(style===10){
  for(const y of [.12,.314]){
   const band=Array.from({length:9},(_,i)=>{
    const a=y+i*.011,[,,d]=garmentFront(0,a,.005),[,,e]=garmentFront(.20,a,.005);
    return [a,.201/sqrt(1-((e-.005)/(d-.005))**2)+.005,d];
   });
   put(chest,lathe('rugby'+y,band),white,8);
  }
  for(const s of [-1,1])soft(chest,white,s*.085,.469,.182,.112,.052,.038,8,.51*s);
  piping(chest,top,.022,[[0,.388,.224],[0,.439,.217],[0,.488,.19]],8);
  snap(0,.419,bottom);
 }else{
  const varsity=style===9,edge=varsity?white:'#334158';
  trim(chest,top,0,.502,0,.207,.168,.049,8);
  trim(chest,edge,0,.513,0,.249,.209,.009,8);
  trim(chest,top,0,.051,0,.302,.223,.028,8);
  trim(chest,edge,0,.049,0,.328,.244,.009,8);
  piping(chest,edge,varsity?.01:.014,[.055,.16,.26,.378,.46,.50].map(y=>garmentFront(0,y,.011)),8);
  if(varsity){
   for(let i=0;i<5;i++)snap(0,.098+i*.085);
   for(const s of [-1,1])piping(chest,white,.012,[0,.5,1].map(t=>garmentFront(s*(.157+t*.073),.216-.102*t,.009)));
   const patch=joint(chest,'Team patch',...garmentFront(.145,.338,.011));patch.rotation.y=.36;
   soft(patch,white,0,0,0,.066,.068,.012,8);
   soft(patch,bottom,0,0,.01,.053,.055,.009,3);
   piping(patch,brass,.008,[[-.032,.019,.021],[-.017,-.021,.021],[0,.008,.021],[.017,-.021,.021],[.032,.019,.021]]);
  }else{
   for(const s of [-1,1]){
    pocket(chest,'cargo',top,s*.144,.098,.167,.156,.07);
    piping(chest,edge,.015,[.068,.15,.222].map(x=>garmentFront(s*x,.244,.019)),3);
    snap(.143*s,.219,brass);
    piping(chest,edge,.019,[[s*.19,.514,.119],[s*.241,.421,.142],[s*.28,.285,.123],[s*.306,.19,.083]],8);
   }
   piping(chest,brass,.015,[garmentFront(0,.404,.031),garmentFront(.019,.35,.039)]);
   soft(chest,white,...garmentFront(-.142,.344,.008),.063,.026,.013,3).rotation.y=-.43;
  }
 }
}
// A bib wraps over the same chest surface as the sweatshirt.
function garment(chest,h,top,bottom){
 const style=h.look,dress=style===4||style===5,space=style===6,medic=style===7;
 put(chest,lathe('sweater',torsoRings),top,10);
 if([0,1,3,8].includes(style)){
  soft(chest,top,0,.515,-.112,.324,.141,.256,2);
  trim(chest,top,0,.514,-.019,.233,.197,.062,8);
 }else if(style>=9)sportswear(chest,style,top,bottom);
 else trim(chest,space?ink:white,0,.522,0,.193,.151,space?.05:.025,2);
 if(style===8){
  const bib=patch('bib',40,18,(u,t)=>{
   const y=.098+.326*t,x=(u-.5)*(.493-.108*t);
   const z=.254-.026*t**3;
   return [x,y,z*sqrt(1-(x/(.339-.031*t))**2)];
  },false);
  put(chest,bib,bottom,3);
  put(chest,lathe('waist',[[.003,.242,.194],[.048,.317,.238],[.113,.338,.252],[.155,.338,.25],[.161,.329,.245]]),bottom,3);
  trim(chest,bottom,0,.153,0,.331,.245,.009);
  for(const s of [-1,1]){
   const strap=patch('strap'+s,10,30,(u,t)=>{
    const a=t*2.89-.22,x=.159*s+(u-.5)*.074;
    return [x,.422+.137*sin(a)+.008*sin(u*PI),(.225-.003*cos(a))*cos(a)-.30*(x*x-.025)*cos(a)];
   },false);
   // The inner face of the folded shoulder strap is visible in profile.
   const belt=put(chest,strap,bottom,3);
   belt.material=cached('strapMaterial'+bottom,()=>{
    const m=cloth(bottom,3).clone();m.side=T.DoubleSide;return m;
   });
   const stud=soft(chest,brass,s*.156,.397,.216,.035,.035,.017,5);stud.rotation.y=s*.3;
   soft(chest,'#ffdf7b',s*.158,.399,.23,.021,.021,.008,5);
  }
  const pocket=patch('pocket',34,20,(u,t)=>{
   const x=(u-.5)*.248;return [x,.214+.107*t+.035*(x/.124)**4*(1-t),.264-.98*x*x];
  },false);
  put(chest,pocket,bottom,3);
  piping(chest,white,.0032,[[-.122,.323,.25],[0,.322,.265],[.122,.323,.25]]);
  const thread=new T.Color(bottom).lerp(new T.Color(white),.51).getHex();
  piping(chest,thread,.003,[[-.119,.32,.252],[-.117,.254,.252],[-.08,.224,.26],[0,.218,.265],[.08,.224,.26],[.117,.254,.252],[.119,.32,.252]]);
  for(const s of [-1,1]){
   piping(chest,thread,.0026,[[s*.126,.437,.221],[s*.126,.49,.19],[s*.126,.535,.129]]);
   piping(chest,white,.008,[[s*.058,.493,.191],[s*.053,.44,.228],[s*.063,.37,.254]]);
   soft(chest,white,s*.063,.368,.255,.014,.018,.014);
  }
 }else if(style>=9)return;
 else if(dress){
  put(chest,lathe('skirt'+style,[[-.183,.407,.292],[-.174,.45,.325],[-.146,.46,.336],[-.109,.445,.324],[.033,.385,.281],[.141,.336,.248],[.201,.33,.243]],96,style===4?.035:.082),bottom,2);
  trim(chest,white,0,.19,0,.33,.244,.016);
  if(style===4){
   for(let j=-2;j<=2;j++){
    const a=j*.55;const f=flower(chest,.44*sin(a),-.082,.327*cos(a),.049);
    f.rotation.y=a;f.rotation.x=-.27;
   }
   flower(chest,0,.383,.23,.065);
  }else{
   for(const s of [-1,1])soft(chest,white,.06*s,.203,.263,.08,.047,.028,2,.3*s);
   soft(chest,pink,0,.204,.285,.032,.034,.021,1);
   trim(chest,white,0,-.111,0,.443,.323,.008);
  }
 }else if(space){
  trim(chest,bottom,0,.08,0,.322,.236,.032);
  soft(chest,ink,0,.323,.238,.177,.111,.035,1);
  soft(chest,'#93ecfa',0,.346,.262,.113,.045,.014,5);
  for(const s of [-1,0,1])soft(chest,s?brass:pink,.054*s,.27,.267,.014,.014,.01,5);
  soft(chest,bottom,0,.31,-.235,.266,.252,.15,1);
 }else if(medic){
  piping(chest,ink,.014,[[-.18,.517,.116],[-.184,.309,.201],[-.07,.253,.247],[.043,.306,.24],[.13,.517,.145]]);
  soft(chest,bottom,.042,.304,.257,.048,.048,.016,5);
  soft(chest,white,.179,.364,.195,.072,.074,.018);
  soft(chest,'#f54e64',.18,.365,.213,.042,.013,.007);soft(chest,'#f54e64',.18,.365,.213,.014,.043,.007);
 }else if(style===2){
  for(const s of [-1,1]){
   soft(chest,white,s*.076,.461,.182,.106,.052,.025,2,s*.38);
   for(const y of [.32,.21,.10])soft(chest,white,s*.158,y,.215,.019,.019,.014);
  }
  for(const y of [.36,.25,.14])soft(chest,brass,0,y,.251,.018,.018,.013,5);
 }else{
  if(style===3){
   for(let i=0;i<4;i++)trim(chest,top,0,.096+i*.101,0,.315-i*.006,.233,.031,2);
   piping(chest,white,.012,[[0,0,.215],[0,.215,.266],[0,.42,.239],[0,.52,.216]]);
   trim(chest,bottom,0,.515,0,.277,.208,.068,8);
  }else{
   trim(chest,top,0,.037,0,.296,.222,.023,8);
   pocket(chest,'kangaroo',top,0,.079,.419,.156,.48);
   for(const s of [-1,1])soft(chest,white,s*.069,.363,.247,.012,.019,.012);
   for(const s of [-1,1])piping(chest,white,.011,[[s*.068,.499,.201],[s*.058,.41,.241],[s*.069,.368,.246]]);
  }
  if(style===1){
   soft(chest,bottom,0,.27,-.215,.304,.288,.161,3);
   soft(chest,top,0,.209,-.363,.21,.121,.049,2);
   for(const s of [-1,1])piping(chest,bottom,.041,[[s*.196,.14,.199],[s*.198,.382,.184],[s*.2,.538,.081],[s*.205,.489,-.168]],3);
  }
 }
}


function makeLimbs(root,chest,s,h,top,bottom){
 const side=s===1?'Left':'Right',suit=h.look===6,party=h.look===4||h.look===5;
 const shoulder=joint(chest,side+'Arm',s*.281,.431,0);
 const elbow=joint(shoulder,side+'ForeArm',0,-.226,0);
 const hand=joint(elbow,side+'Hand',0,-.208,.007);
 const thigh=joint(root,side+'UpLeg',s*.156,.682,0);
 const shin=joint(thigh,side+'Leg',0,-.277,0);
 const shoe=joint(shin,side+'Foot',0,-.277,0);
 const sock=party?white:suit?top:bottom,sleeve=[9,11].includes(h.look)?white:top;
 put(shoulder,lathe('upperSleeve',[[-.302,.025,.02],[-.277,.087,.091],[-.228,.106,.112],[-.154,.111,.119],[-.05,.124,.128],[.019,.123,.12],[.072,.104,.104],[.106,.061,.063],[.12,.002,.002]]),sleeve,2);
 put(elbow,lathe('lowerSleeve',[[-.204,.08,.075],[-.171,.112,.111],[-.136,.12,.122],[-.097,.113,.108],[-.026,.108,.112],[.038,.097,.099],[.073,.073,.07],[.094,.003,.003]]),sleeve,2);
 if(h.look===10)put(shoulder,lathe('rugbySleeve',[[-.16,.114,.123],[-.12,.122,.128],[-.074,.127,.131]]),white,8);
 if(party)soft(shoulder,top,0,-.028,0,.142,.146,.135,2);
 const cuff=suit||h.look===3?bottom:top;
 put(elbow,lathe('ribCuff',[[-.229,.071,.068],[-.221,.094,.094],[-.191,.099,.101],[-.161,.096,.094],[-.153,.072,.072]]),cuff,8);
 if(h.look===9)for(const y of [-.205,-.181])trim(elbow,white,0,y,0,.097,.099,.007,8);
 const mitt=[3,6,8].includes(h.look);
 const glove=mitt?bottom:H.tones[h.skin];
 soft(hand,glove,0,-.083,.01,.10,.124,.091,mitt?2:1);
 soft(hand,glove,-s*.065,-.067,.063,.046,.067,.05,mitt?2:1,-s*.43);
 if(mitt)trim(hand,glove,0,-.024,0,.092,.081,.012,2);
 put(thigh,lathe('trouser',[[-.382,.002,.002],[-.359,.09,.092],[-.317,.124,.127],[-.268,.133,.141],[-.19,.142,.144],[-.055,.161,.163],[.044,.152,.146],[.104,.115,.116],[.13,.004,.004]]),sock,3);
 put(shin,lathe('shin',[[-.275,.105,.103],[-.24,.133,.14],[-.196,.141,.141],[-.116,.13,.132],[0,.134,.141],[.064,.108,.11],[.11,.061,.05],[.122,.004,.004]]),sock,3);
 trim(shin,suit?bottom:sock,0,-.19,0,.124,.128,.022,8);
 const shoeColor=h.look===11?'#a86842':h.look===9?top:h.look===8?blue:party?bottom:h.look===2?top:suit?bottom:'#48548c';
 const sole=put(shoe,lathe('sole',[[-.166,.102,.159,.037],[-.161,.14,.208,.044],[-.14,.151,.22,.045],[-.105,.153,.222,.046],[-.093,.144,.213,.046],[-.089,.126,.175,.046]]),white);
 sole.name=side+'Sole';
 put(shoe,lathe('boot',[[-.112,.144,.208,.047],[-.095,.15,.221,.045],[-.043,.149,.211,.042],[.001,.138,.171,.02],[.026,.13,.136,-.005],[.055,.136,.136,-.004],[.066,.105,.1]]),shoeColor,2);
 for(let j=0;j<2;j++){
  const z=.153+j*.033,y=.023-j*.026;
  piping(shoe,white,.011,[[-.074,y-.018,z-.009],[0,y+.006,z],[.074,y-.018,z-.009]]);
 }
 soft(shoe,white,s*.139,-.046,.023,.009,.031,.031,1);
 return {s,shoulder,elbow,hand,thigh,shin,shoe};
}
const smooth=x=>x*x*(3-2*x);
const bell=(x,center,width)=>exp(-(((x-center)/width)**2));
// Older Mini indices named different pieces. Preserve the closest equivalent
// without changing the saved profile until the player chooses Save.
// Fitted pieces are built in the GLB's rest space. The hips carry the
// dress, and the pack, stethoscope and winter collar follow the spine.
function cushion(g,c,x,y,z,w,h,d,r,f=3){
 const geo=cached('pad'+[w,h,d,r].join('/'),()=>{
  const b=new T.BoxGeometry(2*w,2*h,2*d,10,10,8),{position:p,normal:n}=b.attributes;
  const v=new T.Vector3(),inside=v.clone(),size=new T.Vector3(w-r,h-r,d-r),lo=size.clone().negate();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);inside.copy(v).clamp(lo,size);v.sub(inside).normalize();
   n.setXYZ(i,v.x,v.y,v.z);inside.addScaledVector(v,r);p.setXYZ(i,inside.x,inside.y,inside.z);
  }
  return b;
 });
 return put(g,geo,c,f,x,y,z);
}
// Padded webbing follows the torso, not the sleeve weights. Each station
// gives the two edges of the band in millimetres in the GLB's rest pose.
// The closed cross-section has a rolled navy edge and an inset fabric face.
function webbing(chest,name,rows,side=1,padded=false){
 const key=name+side;
 const geo=cached(key,()=>{
   const rail=offset=>new T.CatmullRomCurve3(rows.map(row=>{
     const [x,y,z]=row.slice(offset,offset+3);
     return new T.Vector3(side*x,y,z).multiplyScalar(.001);
   }));
   const left=rail(side>0?0:3),right=rail(side>0?3:0);
   const section=padded?
    [[1,-5],[1,1],[.96,4],[.89,5.4],[.73,5.5],[.67,6.5],[.55,7.6],[.3,8.6],[0,9],
     [-.3,8.6],[-.55,7.6],[-.67,6.5],[-.73,5.5],[-.89,5.4],[-.96,4],[-1,1],[-1,-5],[-.9,-9],[0,-10],[.9,-9]]:
    [[1,-3],[1,1],[.91,3],[.76,3.4],[0,3.8],[-.76,3.4],[-.91,3],[-1,1],[-1,-3],[-.82,-5],[.82,-5]];
   const steps=4*(rows.length-1),size=section.length;
   const positions=[],index=[],face=[];
   for(let i=0;i<=steps;i++){
     const t=i/steps,a=left.getPoint(t),b=right.getPoint(t);
     const along=left.getTangent(t).add(right.getTangent(t));
     const out=b.clone().sub(a).cross(along).normalize();
     for(let j=0;j<size;j++){
       const [u,d]=section[j];
       positions.push(...a.clone().lerp(b,.5+.5*u).addScaledVector(out,d*.001).toArray());
       if(i===steps)continue;
       const start=i*size+j,next=i*size+(j+1)%size;
       const triangles=padded&&i>0&&j>=4&&j<12?face:index;
       triangles.push(start,start+size,next,next,start+size,next+size);
     }
   }
   // Close both ends with the same navy binding as the sides.
   for(const end of [0,1]){
     const center=positions.length/3;
     positions.push(...left.getPoint(end).lerp(right.getPoint(end),.5).toArray());
     const start=end*steps*size;
     for(let j=0;j<size;j++){
       const a=start+j,b=start+(j+1)%size;
       if(end)index.push(center,b,a);else index.push(center,a,b);
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setIndex(index.concat(face));
   g.addGroup(0,index.length,0);
   if(face.length)g.addGroup(index.length,face.length,1);
   g.computeVertexNormals();return g;
 });
 const trim=cloth('#364668',3);
 const band=new T.Mesh(geo,padded?[trim,cloth('#b4c2da',3)]:trim);
 band.name=name;chest.add(band);
}
function harness(chest){
 const shoulder=[
   [123,437,51,141,449,38],
   [111,459,83,136,473,51],
   [92,488,102,125,501,65],
   [72,528,97,113,534,61],
   [63,569,82,106,571,59],
   [62,598,71,105,598,49],
   [60,629,50,105,619,37],
   [59,650,23,104,638,14],
   [59,659,-12,104,646,-14],
   [60,656,-45,103,642,-44],
   [60,644,-72,102,630,-70],
   [60,621,-104,100,603,-107]
 ];
 for(const side of [-1,1]){
   webbing(chest,'Shoulder strap',shoulder,side,true);
   webbing(chest,'Side strap',[
     [96,433,-114,96,457,-114],[125,431,-75,124,455,-75],
     [140,429,-35,140,453,-35],[143,428,4,142,452,4],
     [135,429,45,139,453,43],[124,438,62,130,460,57]
   ],side);
 }
 webbing(chest,'Chest strap',[
   [86,561,73,86,584,65],[56,559,85,56,582,77],
   [0,556,97,0,579,88],[-56,559,85,-56,582,77],[-86,561,73,-86,584,65]
 ]);
 const latch=joint(chest,'Trail buckle',.023,.568,.098);
 latch.rotation.set(-.33,.125,0);
 cushion(latch,'#b8c8da',0,0,0,.024,.015,.007,.005,5);
 cushion(latch,'#27375b',-.013,0,.006,.005,.01,.002,.002);
}
function satchel(chest,body,accent,flight){
 const bag=joint(chest,flight?'Oxygen pack':'Trail pack',0,.505,-.136);
 const trimColor=flight?'#27365e':'#364668';
 const pad=(c,y,z,w,h,d,r)=>cushion(bag,c,0,y,z,w,h,d,r);
 pad(trimColor,0,.014,.113,.14,.05,.039);
 pad(body,0,-.014,.119,.139,.052,.043);
 if(flight){
   pad(trimColor,.029,-.066,.091,.062,.015,.013);
   pad(white,.03,-.073,.083,.055,.014,.013);
   for(let i=0;i<3;i++)pad(trimColor,.05-.019*i,-.087,.055,.004,.003,.002);
   pad(accent,-.071,-.064,.086,.017,.01,.008);
 }else{
   harness(chest);
   piping(bag,trimColor,.011,[[-.04,.12,0],[-.036,.16,0],[0,.166,0],[.036,.16,0],[.04,.12,0]],3);
   pad(trimColor,-.042,-.059,.091,.068,.023,.021);
   pad(body,-.045,-.067,.087,.061,.023,.022);
   pad(accent,-.015,-.084,.088,.029,.013,.012);
   pad(trimColor,-.041,-.095,.014,.022,.007,.006);
   pad(brass,-.04,-.10,.013,.01,.005,.004);
 }
}
function skirt(hips,ballet,color,accent){
 const g=joint(hips,'Skirt',0,.445,.008);
 const length=ballet?.184:.205;
 // A single hem shared by each band prevents open seams at the pleats.
 const profile=(a,t)=>{
   const fold=(ballet?.011:.006)*t*t*cos(12*a);
   const spread=(ballet?.091:.065)*pow(t,1.21);
   return [(.157+spread+fold)*sin(a),-length*t+fold*.26,(.135+spread+fold)*cos(a)];
 };
 const band=(start,end,c)=>put(g,patch('skirt'+[ballet,start,end],144,8,(u,v)=>profile(TAU*u,end+(start-end)*v)),c,3);
 band(0,.10,white);band(.10,.82,color);band(.82,.885,white);band(.885,1,color);
 trim(g,white,0,0,0,.154,.135,.008);
 put(g,patch('skirt underside'+ballet,144,5,(u,v)=>{
   const [x,y,z]=profile(u*TAU,1),s=.05+.95*v;
   return [s*x,y+.031*(1-v),s*z];
 }),color,3);
 if(ballet){
   for(const s of [-1,1])soft(g,accent,.029*s,-.01,.14,.034,.019,.014,3,.28*s);
   soft(g,brass,0,-.011,.146,.014,.014,.012,5);
 }else{
   for(let i=0;i<9;i++){
     const a=i*TAU/9,[x,y,z]=profile(a,.666);
     const petal=flower(g,x,y,z,.023);petal.rotation.y=a;petal.rotation.x=-.35;
   }
 }
 return g;
}
H.fitUniform=(h,chest,hips)=>{
 const top=H.dyes[h.shirt],bottom=H.dyes[h.pants];
 if(h.look===1)satchel(chest,top,bottom,false);
 if(h.look===6)satchel(chest,top,bottom,true);
 if(h.look===3||h.look===13){
   const c=h.look===3?'#f23849':'#ec3e39',thick=h.look===3;
   trim(chest,c,0,.627,-.006,.086,.084,thick?.031:.013);
   if(thick){
     trim(chest,'#df344e',0,.597,-.002,.092,.088,.019);
     cushion(chest,c,.047,.546,.101,.027,.067,.014,.013).rotation.z=.19;
     cushion(chest,white,.058,.502,.115,.027,.006,.004,.004).rotation.z=.19;
   }else{
     soft(chest,c,0,.587,.084,.021,.021,.016,3);
     for(const s of [-1,1])soft(chest,c,s*.013,.564,.097,.011,.027,.008,3,s*.52);
   }
 }
 if(h.look===7){
   const rubber='#243956',steel='#a8bdd5';
   for(const s of [-1,1])piping(chest,rubber,.005,[[s*.061,.626,.008],[s*.071,.592,.076],[s*.062,.544,.099],[s*.044,.502,.119],[0,.487,.129]]);
   piping(chest,rubber,.005,[[0,.489,.129],[.004,.461,.142],[.033,.455,.14],[.049,.478,.13]]);
   soft(chest,steel,.049,.478,.13,.02,.02,.008,5);
   soft(chest,rubber,.049,.478,.137,.014,.014,.005,5);
 }
 if(h.look===4||h.look===5)return skirt(hips,h.look===5,bottom,top);
};
H.dressHead=dressHead;
H.strideLength=run=>.46+.37*run;
H.asPlush=function(source){
 const h=H.normalize({style:0,...source});
 if(h.style===0){
  h.cut=[0,8,2,3,4,6][h.cut];
  h.look=[0,2,8,4,0,3][h.look];
  h.cap=h.extra===2||h.extra===3?1:0;
  h.extra=[0,1,0,0,3,5][h.extra];
 }
 return {...h,style:2};
};
// Share the framing and rig between the creator, saved portraits and first visit.
H.starterPlush=(old={})=>H.normalize({style:2,skin:Number(old.h?.slice(-1)||0),look:0,shirt:2,pants:0,hair:4,eye:1,face:0,cap:0,cut:0,extra:4});
H.photoTarget=renderer=>new T.WebGLRenderTarget(1,1,{encoding:T.sRGBEncoding,samples:renderer.capabilities.isWebGL2?4:0});
H.plushPhoto=function(renderer,config,kind,sharedTarget){
 const photos=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,25);
 const target=sharedTarget||H.photoTarget(renderer);
 const before=renderer.getRenderTarget(),bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 const [y,span,w,height]=({pet:config.pet===2?[.426,.474,196,196]:[.359,.414,196,196],look:[1.28,1.44,184,184],face:[1.81,.75,160,160],cut:[1.88,.96,196,196],cap:[1.91,.94,184,184],extra:[1.84,.87,160,160],badge:[1.86,.9,220,220],full:[1.32,1.44,240,384]})[kind];
 const tmp=kind==='pet'?H.buddy(config.pet):H.makePlayer(config);
 tmp.root.rotation.y=kind==='look'?-.21:kind==='pet'?-.24:-.09;photos.add(tmp.root);
 cam.left=-span*w/height;cam.right=-cam.left;cam.top=span;cam.bottom=-span;
 cam.position.set(0,y+.65,9);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
 const bytes=new Uint8Array(w*height*4),c=document.createElement('canvas');c.width=w;c.height=height;
 const ctx=c.getContext('2d'),img=ctx.createImageData(w,height);
 try{
   target.setSize(w,height);renderer.setRenderTarget(target);
   renderer.setClearColor(0,0);renderer.clear();renderer.render(photos,cam);
   renderer.readRenderTargetPixels(target,0,0,w,height,bytes);
 }finally{
   renderer.setRenderTarget(before);renderer.setClearColor(bg,alpha);
   if(!sharedTarget)target.dispose();
   tmp.dispose?.();
 }
 for(let j=0;j<height;j++)img.data.set(bytes.subarray(j*w*4,(j+1)*w*4),(height-1-j)*w*4);
 ctx.putImageData(img,0,0);
 return c.toDataURL('image/png');
};
H.makePlush=function(config,parts){
 const h=H.normalize(config),root=joint(null,'Plush'),hips=joint(root,'Hips',0,.68,0);
 const chest=joint(hips,'Spine01'),neck=joint(chest,'Neck',0,.572,0);
 const head=joint(neck,'Head',0,.54,0);
 head.scale.set(3.29,2.80,2.97);
 const top=H.dyes[h.shirt],bottom=H.dyes[h.pants];
 soft(hips,[4,5,7].includes(h.look)?top:h.look===6?top:bottom,0,.025,0,.316,.17,.224,3);
 soft(chest,H.tones[h.skin],0,.58,0,.139,.138,.13);
 garment(chest,h,top,bottom);
 const expression=face(head,h),ears=dressHead(head,h,parts);
 const limbs=[-1,1].map(s=>makeLimbs(root,chest,s,h,top,bottom));
 function animate(t,phase,walk=0,wave=0,run=0){
  // In a jog the foot leaves the ground sooner. Its planted travel must
  // still equal the map distance covered during that part of the cycle.
  const supportTime=.5-.154*run;
  const step=2*supportTime*H.strideLength(run);
  const sway=sin(phase)*walk,beat=cos(phase),breath=sin(2.48*t),idle=1-walk;
  const lift=wave*wave,lean=(.038*sin(1.43*t)-.05)*idle+.04*sway-.075*wave;
  const shift=(.032*sin(1.43*t)-.018)*idle+.035*sway;
  const y=.684+.005*breath*idle+walk*(.012-.048*beat*beat+run*(.023-.049*cos(2*phase+.95)))+.016*wave;
  hips.position.set(shift,y,0);
  hips.rotation.set(.03*walk,-.082*walk*beat,-lean*.43);
  chest.rotation.set(.024*breath+(.068+.092*run)*walk-.057*wave,.163*beat*walk-.14*wave,lean+.041*wave);
  chest.scale.y=1+.012*idle*breath+.009*sway*sway;
  neck.rotation.set(-.064-.046*walk+.022*sin(t*1.66)-.038*wave,.119*sin(t*.98)*idle-.064*beat*walk+.115*wave,(.058*sin(t*1.67)+.053)*idle-.21*wave-.04*sway);
  const blink=Math.max(bell(t%4.9,2.44,.067),bell(t%7.2,4.78,.063));
  const joy=lift*Math.max(0,sin(7.5*t-.6))**4;
  for(let i=0;i<2;i++){
   const {lens,closed,pivot}=expression.eyes[i],b=expression.brows[i];
   const squash=Math.max(blink,joy*.98);closed.visible=squash>.72;lens.visible=!closed.visible;
   lens.scale.y=.029*(1-.89*squash);lens.position.x=.0014*sin(1.6*t)+wave*.001;
   pivot.position.y=-.024+.003*wave;b.position.y=.026+.003*breath+.008*wave+(i===1?.006*bell(t%6,3.5,.56):0);
   b.rotation.z=(i?1:-1)*(-.10+.16*wave);
  }
  for(const {base,s} of ears)base.rotation.z=-s*(.44+.083*walk*sin(2*phase-.57)+.095*wave*sin(8*t)+.022*breath);
  for(const {s,shoulder,elbow,hand,thigh,shin,shoe} of limbs){
   const w=s>0?wave:0,Q=(phase/TAU+(s>0?0:.5))%1;
   const support=Q<supportTime,u=support?Q/supportTime:(Q-supportTime)/(1-supportTime);
   const stride=step*(support?.5-u:smooth(u)-.5)*walk+.041*s*idle;
   const rise=support?0:sin(PI*u)**2*walk;
   const footPitch=rise*(.25*cos(PI*u)-.02);
   // Two equal links meet the planted foot. Only the returning shoe lifts.
   const drop=y-.166-(.126+.067*run)*rise,dx=shift*.4,lateral=dx-s*.024*idle,dist=Math.hypot(drop,stride,lateral);
   const flex=Math.acos(Math.min(1,dist/.554)),angle=Math.atan2(stride,drop);
   const roll=Math.atan2(-lateral,drop);
   thigh.position.set(s*.156+dx,y,0);
   thigh.rotation.set(-angle-flex,0,roll,'ZXY');
   shin.rotation.x=2*flex;shoe.rotation.set(angle-flex+footPitch,.091*s,-roll,'XZY');
   const swing=s*beat*walk;
   const spread=([4,5].includes(h.look)?.47:.34)+idle*(s>0?.14:.035);
   shoulder.rotation.set((.46+.19*run)*swing-.043+.043*sin(2.3*t+s)-.24*w,-.11*s,
    s*(spread+.056*sin(1.8*t+s*.66)+1.23*w+.076*walk+.1*wave),'ZXY');
   elbow.rotation.set(-.235-.11*idle*(1+sin(2.15*t+.7))-(.29+.34*run)*walk-.15*w,0,
    s*(-.1+w*(.82+.31*sin(t*9.4))),'ZXY');
   hand.rotation.set(-.06-.19*w,0,s*(.063*sin(t*2.8)+w*(.36*sin(t*9.4-.67)+.17)));
  }
 }
 animate(0,0,0,0);return {root,animate,dispose(){}};
};
})(window.THREE,window.WhyoHero);
