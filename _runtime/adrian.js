// The Quest models share a skeleton and a painted atlas per outfit. Work in
// bind-pose coordinates so the fabric and facial details follow the skin.
(function(T,H){
'use strict';
const looks=['home','outdoor','pj','winter'],sources=[],pending=[];
const {group,oval,cord,hoop,flower}=H;
const mini=H.make;
// Short, surface-anchored fleece fibers only on the large studio preview.
const napCache=new WeakMap();
function flock(m){
 const geo=m.geometry;
 if(!napCache.has(geo)){
  const {position:p,normal:n}=geo.attributes,indices=geo.index.array;
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),q=a.clone(),v=a.clone(),normal=a.clone();
  const verts=[],normals=[];
  let seed=91;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<indices.length;i+=3){
   const ia=indices[i],ib=indices[i+1],ic=indices[i+2];
   a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib).sub(a);c.fromBufferAttribute(p,ic).sub(a);
   const count=Math.floor(q.crossVectors(b,c).length()*36000+random());
   for(let j=0;j<count;j++){
    let u=random(),w=random();if(u+w>1){u=1-u;w=1-w}
    q.copy(a).addScaledVector(b,u).addScaledVector(c,w);
    normal.fromBufferAttribute(n,ia).multiplyScalar(1-u-w)
     .addScaledVector(v.fromBufferAttribute(n,ib),u).addScaledVector(v.fromBufferAttribute(n,ic),w).normalize();
    v.set(random()-.5,random()-.5,random()-.5).cross(normal).normalize();
    q.addScaledVector(v,-.00056);verts.push(q.x,q.y,q.z);
    q.addScaledVector(v,.00112);verts.push(q.x,q.y,q.z);
    q.addScaledVector(normal,.0008+.0015*random()).addScaledVector(v,random()*.003-.002);
    verts.push(q.x,q.y,q.z);
    normal.addScaledVector(v,.44).normalize();
    for(let k=0;k<3;k++)normals.push(normal.x,normal.y,normal.z);
   }
  }
  const fuzz=new T.BufferGeometry();
  fuzz.setAttribute('position',new T.Float32BufferAttribute(verts,3));fuzz.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  napCache.set(geo,fuzz);
 }
 const fibers=new T.Mesh(napCache.get(geo),m.material);
 fibers.raycast=()=>{};m.add(fibers);
}
let library,wardrobe;
function suit(model,rig,h){
 const colors={Top:[H.dyes[h.shirt],5],Bottom:[H.dyes[h.pants],h.look===8?6:2],Skin:[H.tones[h.skin],4],
  Dark:['#293355',1],Gold:['#ffbb22',1],Cream:['#fffbea',2],Steel:['#8fa7cd',1],Red:['#ff4449',1],Aqua:['#58ffee',3]};
 for(const part of wardrobe.children){
  if(!part.name.startsWith('Look'+h.look))continue;
  const bone=part.name.slice(5),anchor=group(model);
  rig[bone].b.attach(anchor);
  const garment=part.clone(true);
  garment.traverse(m=>{if(m.isMesh)m.material=H.paint(...colors[m.name.split('_').pop()])});
  anchor.add(garment);
 }
}
// UV seams duplicate vertices on the imported rigs. Build the shading
// normals once on the joined surface, leaving UVs, indices and weights intact.
function joinNormals(geo){
 const {position:p,normal:n}=geo.attributes,keys=new Map(),weld=new Uint32Array(p.count);
 for(let i=0;i<p.count;i++){
   const key=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
   if(!keys.has(key))keys.set(key,i);
   weld[i]=keys.get(key);
 }
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',p);
 shell.setIndex(Array.from(geo.index.array,i=>weld[i]));
 shell.computeVertexNormals();
 const smooth=shell.attributes.normal,dir=new T.Vector3();
 for(let i=0;i<p.count;i++){
   dir.fromBufferAttribute(smooth,weld[i]);
   if(dir.lengthSq()>.5)n.setXYZ(i,dir.x,dir.y,dir.z);
 }
}
// Keep the original ankle, shoes and leg weights. Taper the cargo silhouette
// to a smooth pair of tights below the skirt, including the pocket bulge.
let tights,uniformPants;
function dressLegs(source,skirt){
 const cached=skirt?tights:uniformPants;
 if(cached)return cached;
 const g=source.clone(),{position:p}=g.attributes;
 const smooth=T.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // The drawcords on the everyday joggers are part of the geometry.
   // Tuck them below the outer layer on the uniforms.
   if(y>.29&&y<.36&&Math.abs(x)<.034&&z>.094){
     const tuck=(1-smooth(y,.34,.36))*smooth(z,.094,.099);
     p.setZ(i,z-.045*tuck);
   }
   if(!skirt||y<.069||y>.29||Math.abs(x)>.168)continue;
   const cx=Math.sign(x)*.074;
   const dx=x-cx,dz=z+.003,r=Math.hypot(dx,dz);
   const radius=.043+.008*smooth(y,.14,.24);
   const fit=smooth(y,.069,.104)*(1-smooth(y,.228,.29));
   const scale=1+fit*(radius/Math.max(r,.057)-1);
   p.setXYZ(i,cx+dx*scale,y,dz*scale-.003);
 }
 joinNormals(g);
 if(skirt)tights=g;else uniformPants=g;
 return g;
}
// Restrict the sleeve weights to the actual sleeve. The automatic rig
// also bound the ribs, backpack and even part of the hips to the elbow.
// Work once in the bind pose so identical UV seam vertices get the same fix.
function fitSleeves(mesh,look){
 const g=mesh.geometry,{position:p,skinIndex:si,skinWeight:sw}=g.attributes;
 const joints=mesh.skeleton.bones.map(b=>b.name);
 const ids=new T.Uint16BufferAttribute(new Uint16Array(p.count*4),4);
 const weights=new T.Float32BufferAttribute(new Float32Array(p.count*4),4);
 const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
 const pack=look===1;
 if(look===3)return;
 const elbow=[.192,.185,.192,.184][look],elbowY=[.510,.514,.531,.543][look];
 const armSlope=.61,drop=Math.sqrt(1-armSlope*armSlope);
 for(let i=0;i<p.count;i++){
   const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
   if(y<.275||y>.698||x<.049||(y<.382&&x<.156)){
     ids.setXYZW(i,si.getX(i),si.getY(i),si.getZ(i),si.getW(i));
     weights.setXYZW(i,sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i));
     continue;
   }
   const side=p.getX(i)>0?'Left':'Right';
   const high=smooth(y,elbowY-.04,elbowY+.102);
   const back=Math.abs(z+(pack?.008:.02));
   // The inner sleeve and side seam nearly touch below the armpit.
   // The gap narrows from 34 mm at the cuff to 9 mm at the elbow.
   const seam=.157-.026*smooth(y,.426,.484)-.021*smooth(y,.515,.63);
   const line=seam+(pack?.003:0)+.013*smooth(back,.052,.083)*high;
   const fall=.004+.037*smooth(y,.444,.534);
   let sleeve=smooth(x-line,-fall,fall);
   if(pack)sleeve*=1-smooth(-z,.076,.101);
   const along=armSlope*(x-elbow)-drop*(y-elbowY);
   const fore=smooth(along,-.042,.055);
   const palm=smooth(along,.061,.143);
   const rest=1-sleeve;
   const spine=smooth(y,.391,.547);
   const torso=y>.547?'Spine':'Hips';
   const blend=y>.547?smooth(y,.547,.63):1-spine;
   // Smoothly join the shoulder to the ribs. Keep four influences at most.
   ids.setXYZW(i,joints.indexOf(torso),joints.indexOf('Spine01'),
     joints.indexOf(side+(palm>0?'Hand':'Arm')),joints.indexOf(side+'ForeArm'));
   weights.setXYZW(i,rest*blend,rest*(1-blend),sleeve*(1-fore+palm),sleeve*(fore-palm));
 }
 g.setAttribute('skinIndex',ids);g.setAttribute('skinWeight',weights);
}
// Keep body triangles, retaining the original bind matrices.
function bodyOnly(scene,look){
 scene.traverse(o=>{
   if(!o.isSkinnedMesh)return;
   const geo=o.geometry,index=geo.index.array,pos=geo.attributes.position,kept=[];
   const neck=look===3?.694:.662;
   for(let i=0;i<index.length;i+=3){
     const a=index[i],b=index[i+1],c=index[i+2];
     const y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3;
     // The top of the Trail Pack is above the usual cut at the neck.
     const z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
     const x=Math.abs(pos.getX(a)+pos.getX(b)+pos.getX(c))/3;
     const strap=look===1&&z<.056&&x>.049;
     const cut=strap ? .676 : (look!==3&&z>.069 ? .649 : neck);
     if(y<cut)kept.push(a,b,c);
   }
   geo.setIndex(kept);
   fitSleeves(o,look);
 });
 return scene;
}
function asset(slot,file,ready){
 return pending[slot]??=new T.GLTFLoader().loadAsync('./assets/'+file).then(g=>ready(g.scene))
   .catch(error=>{pending[slot]=null;throw error});
}
const loadBody=i=>asset(i,'adrian_'+looks[i]+'.glb',scene=>{
 scene.traverse(m=>{if(m.isSkinnedMesh)joinNormals(m.geometry)});
 if(i===0)separateHead(scene);
 sources[i]=bodyOnly(scene,i);
});
const loadHeadwear=()=>asset(4,'whyo_head.glb?v=8',scene=>{library=scene});
const loadWardrobe=()=>asset(5,'whyo_wardrobe.glb?v=8',scene=>{wardrobe=scene});
H.loadStudio=()=>Promise.all([loadBody(0),loadBody(2),loadHeadwear()]);
H.load=async function(h){
 if(h?.style===0)return;
 if(h?.style===2)return loadHeadwear();
 const bodies=h?[h.look>=4?0:h.look]:[0,1,2,3];
 await Promise.all([loadHeadwear(),...bodies.map(loadBody),!h||h.look>=4?loadWardrobe():null]);
};
const tint=`
varying vec3 restP,vScalpBasis;
uniform vec3 skin,hair,iris,shirt,pants;
uniform float outfit,mark,nativeLocks,design,blink;
// Map the webbing and hardware to the rest pose. The archive outdoor rig
// also has the back pocket built into the atlas.
float insetBox(vec2 uv,vec2 halfSize,float radius){
 vec2 d=abs(uv)-halfSize+radius;
 return length(max(d,0.))+min(max(d.x,d.y),0.)-radius;
}
vec3 trailPack(vec3 p,vec3 clothColor,inout float knit){
 float x=abs(p.x),y=p.y,z=p.z;
 vec3 webbing=vec3(.19,.225,.34),edge=vec3(.134,.15,.245);
 vec3 padded=vec3(.694,.735,.818),metal=vec3(.734,.783,.829);
 // Back pocket. The raised flap is wider where it rolls over the top.
 if(outfit==1.&&z<-.082){
   float bag=smoothstep(.082,.105,-z);
   vec3 pack=shirt*(.88+.08*smoothstep(.352,.47,y));
   float flapWidth=.096+.023*smoothstep(.51,.64,y);
   float flap=insetBox(vec2(p.x,y-.591),vec2(flapWidth,.098),.013);
   float lid=1.-smoothstep(.0,.003,flap);
   float front=smoothstep(.117,.144,-z);
   pack=mix(pack,shirt*.69,(1.-smoothstep(.001,.015,flap))*front);
   pack=mix(pack,shirt*1.026,lid*front);
   float binding=1.-smoothstep(.001,.003,abs(flap+.001));
   pack=mix(pack,shirt*.61,binding*front);
   clothColor=mix(clothColor,pack,bag);
   knit=mix(knit,.48,bag);
 }
 // Chest strap, offset side-release buckle and slot.
 if(z>.072&&x<.104){
   float belt=abs(y-.568-.005*smoothstep(.01,.08,x));
   float strap=1.-smoothstep(.011,.013,belt);
   vec2 uv=p.xy-vec2(.025,.569);
   float buckle=insetBox(uv,vec2(.025,.0165),.0036);
   float slot=insetBox(uv+vec2(.015,0.),vec2(.005,.011),.0016);
   float clasp=1.-smoothstep(-.001,.001,buckle);
   vec3 hardware=mix(metal,edge,1.-smoothstep(-.001,.001,slot));
   hardware*=.82+.18*smoothstep(-.014,.014,uv.y);
   clothColor=mix(clothColor,webbing,strap);
   clothColor=mix(clothColor,hardware,clasp);
   knit*=1.-max(strap,clasp);
 }
 // Wide padded straps over the shoulders taper towards the waist.
 float low=1.-smoothstep(.445,.57,y);
 float offset=x-(.092+.038*low);
 float halfWidth=.025-.01*low;
 float distanceToEdge=abs(offset)-halfWidth;
 float shoulder=length(vec2((y-.551)/.096,z/.083));
 float wrap=max(smoothstep(.035,.051,z),smoothstep(.87,1.,shoulder)*smoothstep(.575,.623,y));
 float straps=wrap*smoothstep(.425,.455,y)*smoothstep(-.103,-.078,z)
             *(1.-smoothstep(-.001,.0015,distanceToEdge));
 float under=abs(y-.445-.024*smoothstep(.0,.063,z));
 float loop=(1.-smoothstep(.012,.016,under))*(1.-smoothstep(.014,.02,abs(x-.129)))
            *smoothstep(-.102,-.085,z)*(1.-smoothstep(.058,.074,z));
 straps=max(straps,loop);
 vec3 trim=mix(webbing,padded,1.-smoothstep(-.009,-.006,distanceToEdge));
 trim=mix(trim,webbing,loop*(1.-smoothstep(.035,.068,z)));
 knit*=1.-.79*straps;
 return mix(clothColor,trim,straps);
}
#ifdef QUEST_FACE
// Draw both eyes on their curved sockets in millimeters. The reference
// texture is compressed across several UV islands, including the iris.
vec3 questEyes(vec3 base, vec3 p){
  float side=sign(p.x);
  vec2 uv=vec2(abs(p.x)-.075,p.y-.811)*1000.;
  float aa=clamp(.55*length(fwidth(uv)),.36,3.3);
  if(p.z<.096 || abs(uv.x)>60. || uv.y< -42. || uv.y>50.)return base;
  // Scale a single ellipse to meet the closed eyelid. Signed distance
  // across both axes keeps the outer and inner corners antialiased.
  float u=uv.x/36.5,h=sqrt(max(0.,1.-u*u));
  float fold=3.*u-1.+5.*u*u;
  float mid=mix(1.25*u,fold,blink);
  float height=max(.01,1.-blink);
  float offset=uv.y-mid;
  float top=mid+31.*h*height;
  float ry=(offset>0.?31.:23.8)*height;
  float mask=(length(vec2(u,offset/ry))-1.)*ry;
  float thick=mix(1.55,3.,smoothstep(-.92,.75,u))*(1.-.66*smoothstep(.78,1.,abs(u))*(1.-blink));
  float rim=(length(vec2(u,max(0.,offset)/(31.*height)))-1.)*31.*height;
  float openLid=max(abs(rim-thick*.67)-thick,-offset);
  float closeLid=length(vec2(max(0.,abs(uv.x)-36.5),offset))-thick;
  float lid=mix(openLid,closeLid,smoothstep(.74,.99,blink));
  float visible=(1.-smoothstep(-aa,aa,mask))*(1.-smoothstep(.72,.98,blink));
  float shadow=exp(-max(0.,max(mask,abs(uv.x)-36.5))*.27);
  base*=1.-vec3(.075,.156,.172)*shadow;
  float upper=smoothstep(0.,16.,top-uv.y);
  vec3 white=mix(vec3(.71,.62,.666),vec3(1.,.983,.944),upper);
  white*=1.-.096*pow(min(1.,abs(u)),3.);
  vec2 e=(uv-vec2(-6.,1.))*vec2(side,1.);
  float radius=length(e);
  float depth=smoothstep(-21.,16.,-e.y);
  vec3 color=pow(iris,vec3(2.2));
  vec3 lens=color*(.35+1.27*depth)+vec3(.017,.009,.012);
  lens+=color*.23*exp(-pow(abs(radius-19.)/4.,2.))*depth;
  lens=mix(lens,color*.28+vec3(.012,.005,.012),smoothstep(21.3-aa,24.+aa,radius));
  lens=mix(lens,vec3(.012,.008,.016),1.-smoothstep(13.7-aa,13.7+aa,length(e-vec2(0.,.9))));
  lens*=.67+.33*upper;
  lens+=vec3(.064,.071,.10)*smoothstep(3.,19.,e.y);
  float gleam=length((e-vec2(-10.,10.8))*vec2(1.,.94));
  lens=mix(lens,vec3(1.),1.-smoothstep(4.35-aa,4.35+aa,gleam));
  lens+=vec3(.56,.64,.69)*(1.-smoothstep(1.85-aa,1.85+aa,length(e-vec2(11.,-9.8))));
  vec3 eye=mix(white,lens,1.-smoothstep(24.8-aa,24.8+aa,radius));
  base=mix(base,eye,visible);
  vec3 lash=vec3(.053,.019,.019)*(.88+.34*upper);
  return mix(base,lash,1.-smoothstep(-aa,aa,lid));
}
// The imported mesh shares a single surface between the hair and face.
// Follow its shape in rest space so UV seams can't pick up the hair dye.
float hairline(vec3 p){
  float x=abs(p.x),y=p.y,z=p.z;
  // Follow the sweep above the ear down to a tapered sideburn.
  float front=.050+.032*smoothstep(.813,.860,y)+.040*smoothstep(.858,.916,y);
  float tip=max(.0,.047-z);
  float side=min(front-z,y-.782-tip*(.335+9.2*tip));
  float nape=-z-.014-.010*(1.-smoothstep(.705,.725,y));
  // Behind each ear the head is narrower than the ear itself.
  float behind=.1665-.031*pow(clamp((.846-y)/.096,0.,1.),1.7)-x;
  float back=min(nape,max(behind,max(y-.839,-z-.059)));
  // The front locks lift away from the forehead above the brow.
  float rise=y-.884;
  float forehead=.170-3.24*x*x-.247*rise-2.6*rise*rise;
  float fringe=min(y-.890,z-forehead-.006);
  // On the outer tufts the tip drops below the center part.
  float sweep=length(vec2(1.07*x,z))-.177+.22*rise;
  fringe=max(fringe,min(y-.870,min(x-.121,sweep)));
  float root=y-.937+.036*smoothstep(.052,.132,x);
  float d=max(max(root,fringe),max(side,back));
  float aa=clamp(.65*fwidth(d),.0008,.0035);
  return smoothstep(-aa,aa,d);
}
#endif
float dotAt(vec2 p,vec2 uv,float r){return 1.-smoothstep(r*.74,r,distance(p,uv));}
float fillShape(float d){return 1.-smoothstep(-.0013,.0013,d);}
float threadLine(float d,float w){return fillShape(abs(d)-w);}
vec3 dye(vec3 c, vec3 base, float shade){
 return base*clamp(dot(c,vec3(.26,.62,.12))/shade,.18,1.6);
}
`;
const customize=`
vec3 p=restP;
vec3 c=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.45455));
vec2 q=vec2(abs(p.x),p.y-(outfit==3.?.029:0.));
float scalpMask=0.,locks=0.,knit=0.,browSurround=0.,browCoverage=0.;
float warm=smoothstep(.012,.075,c.r-c.g)*smoothstep(.26,.65,c.r);
#ifndef QUEST_FACE
float hat=step(.695,q.y)*smoothstep(.0,.1,c.g-c.r);
float neckSkin=step(.64,q.y)*(1.-hat)*(outfit==3.?smoothstep(.69,.717,p.y):1.)*(1.-smoothstep(.015,.075,c.b-c.r));
float hands=outfit==3.?0.:step(.19,abs(p.x))*step(p.y,.49)*warm;
float feet=outfit==2.?step(p.y,.14)*warm:0.;
float flesh=max(neckSkin,max(hands,feet));
float blue=smoothstep(.025,.10,c.b-c.r);
float cloth=blue*step(p.y,outfit==3.?.81:.685)*step(.1,p.y);
float top=cloth*step(outfit==2.?.36:.315,p.y);
if(outfit==1.)top*=smoothstep(.07,.25,c.b-c.r);
float bottoms=step(outfit==3.?.158:.102,p.y)*step(p.y,.366)*step(abs(p.x),.167)*(1.-feet);
if(outfit==2.)bottoms*=blue;
else bottoms*=1.-smoothstep(.21,.45,max(c.r,c.b));
vec3 col=mix(c,skin*mix(vec3(c.r),c/vec3(1.,.83,.76),.68),flesh);
col=mix(col,dye(c,shirt,.41),top);
col=mix(col,dye(c,pants,outfit==2.?.48:.17),bottoms);
// For Everyday and its variants the sleeve, cuff, hem and drawstrings
// follow the original bind pose, independent of bone rotations or UV cuts.
if(outfit==0.||outfit==1.){
  float arm=step(.17,q.x);
  float wrist=.72*q.x-.694*(p.y-.44);
  float hem=smoothstep(.357,.361,p.y);
  float band=1.-smoothstep(.381,.385,p.y);
  hands=arm*smoothstep(.207,.209,wrist);
  top=max(arm,hem)*(1.-hands);
  bottoms=0.;
  if(arm>.5)col=mix(col,skin*vec3(.97,.93,.921),hands);
  float trim=mix(band,smoothstep(.177,.18,wrist),arm);
  float shoulder=1.-.11*smoothstep(.578,.645,p.y);
  vec3 cotton=shirt*mix(.855,.69,trim)*shoulder;
  // Keep the small smile patch on the everyday pullover only.
  if(design<2.)cotton=mix(cotton,vec3(.39,.092,.236),band*(1.-arm));
  if(design==0.){
    vec2 pin=p.xy-vec2(.055,.569);
    float border=abs(length(pin)-.027);
    float eyes=length(vec2(abs(pin.x),pin.y)-vec2(.009,.007));
    float smile=max(abs(length(pin-vec2(0.,.002))-.015),pin.y+.003);
    float d=min(min(border,smile),eyes-.001);
    float thread=(1.-smoothstep(.00075,.00245,d))*step(.046,p.z);
    cotton=mix(cotton,vec3(1.,.959,.865),thread);
  }
  col=mix(col,cotton,top);
  float panel=smoothstep(.068,.071,p.y)*(1.-hem)*(1.-arm);
  float cord=smoothstep(.096,.101,p.z-(outfit==1.?.009:0.))*(1.-smoothstep(.03,.035,q.x))*step(.293,p.y);
  float cuff=1.-smoothstep(.103,.106,p.y);
  float shade=.723-.17*(1.-smoothstep(.0,.046,q.x))*(1.-smoothstep(.25,.32,p.y))
             -.14*smoothstep(.31,.358,p.y)-.08*(1.-smoothstep(.10,.129,p.y));
  vec3 canvas=mix(pants*shade,vec3(.088,.076,.124),cuff);
  bool drawstrings=design<3.||(design>=9.&&design<=11.);
  if(drawstrings)canvas=mix(canvas,mix(pants,vec3(1.,.935,.76),.25),cord);
  col=mix(col,canvas,panel);
  bottoms=panel*(drawstrings?1.-cord:1.);
}
if(design>=9.&&design<=11.&&p.y<.64&&p.y>.344){
 float x=abs(p.x),y=p.y;
 float sleeve=smoothstep(.121,.157,x);
 float front=step(.025,p.z)*(1.-sleeve);
 float lit=.86-.12*smoothstep(.585,.645,y);
 vec3 cream=vec3(1.,.967,.874),ink=vec3(.16,.20,.32),gold=vec3(1.,.70,.145);
 vec3 base=shirt;
 if(design==10.){
   float band=1.-smoothstep(.017,.020,abs(mod(y-.365,.098)-.049));
   base=mix(base,cream,max(band,step(.599,y)));
   base=mix(base,shirt,front*step(x,.01)*step(.549,y));
 }else{
   bool varsity=design==9.;
   vec3 trim=varsity?cream:ink;
   base=mix(base,cream,sleeve);
   float border=1.-smoothstep(.003,.005,x);
   base=mix(base,trim,front*border);
   if(varsity){
     float stripe=1.-smoothstep(.003,.005,abs(y-.376));
     base=mix(base,trim,stripe*(1.-sleeve));
     float pocket=1.-smoothstep(.004,.007,abs(y+.89*x-.527));
     base=mix(base,cream,front*pocket*step(.065,x)*step(x,.108));
     vec2 crest=(vec2(p.x,y)-vec2(.067,.534))*vec2(.92,1.);
     base=mix(base,cream,front*dotAt(crest,vec2(0.),.034));
     base=mix(base,ink,front*dotAt(crest,vec2(0.),.028));
     float w=abs(crest.y-1.45*abs(abs(crest.x)-.008)+.006);
     base=mix(base,gold,front*(1.-smoothstep(.0025,.004,w))*step(abs(crest.x),.017));
     base=mix(base,cream,front*dotAt(vec2(x,mod(y,.044)),vec2(.003,.023),.008));
   }else{
     vec2 uv=abs(vec2(x-.068,y-.447));
     float d=length(max(uv-vec2(.028,.026),0.));
     base=mix(base,shirt*.79,front*(1.-smoothstep(.010,.013,d)));
     base=mix(base,shirt*1.17,front*(1.-smoothstep(.007,.01,d)));
     base=mix(base,ink,front*step(uv.x,.039)*step(abs(y-.47),.006));
     base=mix(base,gold,front*dotAt(vec2(x,y),vec2(.068,.458),.0065));
     base=mix(base,cream,front*step(abs(p.x+.067),.027)*step(abs(y-.535),.01));
   }
 }
 col=mix(col,base*lit,top);
}
// Tailor the uniforms on the same rest surface as Everyday. Buttons,
// seams and cuffs deform with the sleeve instead of following two rigs.
if((design>=3.&&design<=8.||design>=12.)&&outfit==0.){
 float x=abs(p.x),y=p.y;
 float arm=smoothstep(.141,.154,x);
 float front=step(.023,p.z)*(1.-arm);
 float wrist=.72*x-.694*(y-.44);
 float zip=front*threadLine(p.x,.004);
 vec3 cream=vec3(1.,.977,.92),navy=vec3(.151,.198,.32),gold=vec3(1.,.735,.173),red=vec3(.94,.235,.207);
 vec3 base=shirt,legs=pants,boots=navy;
 float glove=0.;
 if(design==3.){
   // Padded, zip-front snowsuit.
   float baffle=mod(mix(y,wrist,arm)+.021,.069);
   base*=.81+.19*sin(3.14159*baffle/.069);
   base=mix(base,navy,max(zip,arm*smoothstep(.171,.176,wrist)));
   base=mix(base,cream,zip*threadLine(x,.0015));
   base=mix(base,cream,front*threadLine(y-.431+.72*(x-.083),.005)*threadLine(x-.083,.03));
   base=mix(base,gold,front*dotAt(p.xy,vec2(.0,.537),.012));
   boots=shirt;glove=1.;
 }else if(design==4.||design==5.){
   legs=cream;
   float cuff=arm*smoothstep(.167,.172,wrist);
   float collar=1.-smoothstep(.032,.035,length(vec2(x-.033,(y-.607)*1.54)));
   base=mix(base,cream,max(cuff,collar*front));
   if(design==5.){
     float dots=dotAt(vec2(x,mod(y,.036)),vec2(0.,.018),.008)*step(y,.577);
     base=mix(base,gold,front*dots);
   }else{
     base=mix(base,cream,front*threadLine(y-.47,.008));
   }
 }else if(design==6.){
   // Flight controls and pressure seals, with the second dye for piping.
   legs=shirt;glove=1.;boots=pants;
   float cuff=arm*smoothstep(.16,.164,wrist);
   float band=arm*threadLine(wrist-.14,.009);
   base=mix(base,navy,max(cuff,threadLine(y-.387,.018)*(1.-arm)));
   base=mix(base,pants,max(band,arm*threadLine(wrist-.181,.011)));
   legs=mix(legs,pants,threadLine(y-.132,.014));
   legs=mix(legs,navy,threadLine(y-.11,.005));
   vec2 uv=p.xy-vec2(.0,.519);
   float unit=insetBox(uv,vec2(.082,.057),.023);
   base=mix(base,vec3(.56,.68,.81),front*fillShape(unit-.005));
   base=mix(base,navy,front*fillShape(unit));
   base=mix(base,vec3(.43,1.,.95),front*fillShape(insetBox(uv-vec2(0.,.019),vec2(.051,.009),.007)));
   for(int j=0;j<3;j++){
     vec3 led=j==0?red:(j==1?gold:vec3(.28,.86,.99));
     base=mix(base,led,front*dotAt(uv,vec2((float(j)-1.)*.036,-.021),.011));
   }
 }else if(design==7.){
   // Scrubs, lapels, a cross badge and two patch pockets.
   float edge=x-.46*(y-.484);
   base=mix(base,shirt*.76,front*threadLine(edge-.019,.003)*smoothstep(.48,.5,y));
   base=mix(base,pants,front*fillShape(edge));
   base=mix(base,shirt*.68,zip*step(y,.487));
   float pocket=insetBox(vec2(x-.07,y-.424),vec2(.035,.03),.009);
   base=mix(base,shirt*.72,front*threadLine(pocket,.002));
   vec2 crossUV=abs(p.xy-vec2(.08,.538));
   base=mix(base,red,front*fillShape(max(min(crossUV.x,crossUV.y)-.007,max(crossUV.x,crossUV.y)-.021)));
   base=mix(base,pants,arm*threadLine(wrist-.193,.01));
 }else if(design==8.){
   // Denim bib, shoulder straps, contrast topstitch and brass snaps.
   float strap=threadLine(x-(p.z>0.?.079:abs(.077-(.619-y)*.54)),.018);
   float bib=fillShape(y-.558+1.7*max(0.,x-.084));
   float denim=max(strap,bib)*(1.-arm);
   base=mix(base,pants,denim);
   base=mix(base,gold,front*dotAt(vec2(x,y),vec2(.079,.548),.013));
   float pocket=insetBox(vec2(x,y-.47),vec2(.059,.039),.013);
   base=mix(base,cream,front*threadLine(pocket,.0016));
   base=mix(base,pants*1.23,front*fillShape(pocket+.003));
 }else if(design==12.){
   // Reflective stripes wrap both sleeves and boot cuffs.
   glove=1.;
   float bands=mix(abs(y-.413),abs(wrist-.148),arm);
   vec3 tape=vec3(1.,.917,.254);
   base=mix(base,tape,threadLine(bands,.022));
   base=mix(base,cream,threadLine(bands,.009));
   base=mix(base,navy,max(zip,arm*smoothstep(.182,.186,wrist)));
   legs=mix(legs,tape,threadLine(y-.151,.022));
   legs=mix(legs,cream,threadLine(y-.151,.009));
   vec2 tag=vec2(x-.066,y-.513);
   base=mix(base,shirt*.72,front*fillShape(insetBox(tag,vec2(.038,.032),.007)));
   base=mix(base,navy,front*threadLine(tag.y-.024,.008)*threadLine(tag.x,.038));
   base=mix(base,gold,front*dotAt(tag,vec2(0.,.005),.007));
   base=mix(base,navy,front*threadLine(x,.019)*threadLine(mod(y,.046)-.023,.006)*step(.46,y));
 }else{
   // Double-breasted jacket, rolled cuffs and a tied apron.
   float buttons=dotAt(vec2(x,mod(y-.44,.046)),vec2(.044,.023),.009)*step(.445,y)*step(y,.596);
   base=mix(base,navy,buttons*front);
   base=mix(base,pants,arm*smoothstep(.175,.179,wrist));
   base=mix(base,pants,(1.-arm)*(1.-smoothstep(.417,.42,y)));
   base=mix(base,navy,front*threadLine(x-.07,.001)*step(.42,y));
   base=mix(base,red,front*fillShape(x-.96*(y-.554)));
 }
 float lightness=.935-.085*smoothstep(.575,.655,y)-.09*arm*smoothstep(.171,.175,wrist);
 col=mix(col,base*lightness,top);
 col=mix(col,legs*(.82-.14*(1.-smoothstep(.013,.062,x))),bottoms);
 col=mix(col,navy,hands*glove);
 if(glove>.5&&y<.102){
   col=mix(boots,navy,1.-smoothstep(.012,.015,y));
   col=mix(col,cream,threadLine(y-.03,.004)*step(.037,p.z));
 }
}
// The neck join is a separate skin-colored piece under the chin.
if(outfit!=3.&&p.y>.608){
  float radius=length(p.xz);
  float neck=(1.-smoothstep(.049,.055,radius))*smoothstep(.636,.645,p.y);
  float rib=(1.-smoothstep(.067,.073,radius))*smoothstep(.617,.629,p.y);
  col=mix(col,shirt*.655,rib);
  col=mix(col,skin*vec3(.91,.838,.82),neck);
  top*=1.-neck;
}
knit=max(max(top,bottoms),hat);
// Only the archived outdoor body carries painted webbing.
if(outfit==1.&&p.y>.346)col=trailPack(p,col,knit);
if(hat>.5)col*=vec3(.82,.91,.91);
vec2 stitch=vec2(p.x+p.z*.63,p.y)*vec2(420.,670.);
float weave=sin(stitch.x+1.8*sin(stitch.y))*.064+cos(stitch.y)*.032;
// Lightweight uniform twill. Avoid the sweater weave across the instruments.
if(design==6.||design==7.||design>=12.)weave*=.24;
if(design==6.&&p.z>.04&&abs(p.x)<.089&&abs(p.y-.519)<.062)weave=0.;
col*=1.+knit*weave*(1.-smoothstep(1.,3.,length(fwidth(stitch))));

#else
// Build skin from continuous pigment. Only the eyes and lips need the
// original reference paint. Elsewhere the UV borders contain unrelated colors.
vec3 complexion=skin*vec3(.982,.927,.924);
float frontFace=smoothstep(.080,.116,p.z);
vec2 flush=(q-vec2(.106,.759))/vec2(.044,.037);
vec2 nose=(q-vec2(0.,.779))/vec2(.028,.027);
float rosy=max(exp(-dot(flush,flush)),.82*exp(-dot(nose,nose)))*frontFace;
float earTint=smoothstep(.147,.175,q.x)*(1.-smoothstep(.004,.049,p.z));
complexion*=mix(vec3(1.),vec3(.974,.829,.855),max(rosy,.76*earTint));
float smileArea=(1.-smoothstep(.054,.061,length((q-vec2(0.,.727))*vec2(1.,1.9))))
               *(1.-smoothstep(.741,.747,p.y-2.2*p.x*p.x))*frontFace;
vec3 feature=mix(c,skin*mix(vec3(c.r),c/vec3(1.,.83,.76),.68),1.-smoothstep(.015,.075,c.b-c.r));
feature=mix(feature,c*vec3(.96,.78,.82),smileArea*smoothstep(.34,.48,c.r-c.g)*.42);
vec3 col=mix(complexion,feature,smileArea);
locks=nativeLocks*hairline(p);
if(p.z>.065){
 float freckles=dotAt(q,vec2(.083,.765),.0037)+dotAt(q,vec2(.101,.771),.004)+dotAt(q,vec2(.117,.759),.003);
 if(mark==1.)col=mix(col,col*vec3(.74,.52,.43),freckles);
 if(mark==2.)col=mix(col,vec3(1.,.33,.4),.46*dotAt(q*vec2(1.,1.6),vec2(.107,1.216),.036));
}
if(nativeLocks<.5){
 // Suppress the painted fringe on the new scalp.
 scalpMask=max(smoothstep(.876,.889,p.y),1.-smoothstep(-.01,.086,p.z));
 scalpMask=max(scalpMask,smoothstep(.116,.148,q.x)*smoothstep(.754,.791,p.y));
}else{
 // Round forehead shading up to the roots, keeping the sculpted tufts.
 scalpMask=smoothstep(.866,.882,p.y)*smoothstep(.071,.105,p.z)*(1.-locks);
}
col=mix(col,complexion,scalpMask);
// The home atlas contains blonde brows with a pale baked edge. Fit the
// sculpt in bind space, independent of skin, texture filtering and hairstyle.
// Use the forehead color between the arch and the original painted edge.
float chin=(1.-smoothstep(.696,.714,p.y))*smoothstep(.082,.127,p.z);
col=mix(col,skin*vec3(.933,.85,.85),chin);
float browX=(q.x-.072)/.048;
float browY=p.y-(.8767-.0145*browX*browX);
browSurround=smoothstep(.026,.04,q.x)*(1.-smoothstep(.12,.132,q.x))
   *smoothstep(.098,.118,p.z)*(1.-smoothstep(.013,.023,abs(browY)))
   *smoothstep(.844,.856,p.y)*(1.-smoothstep(.889,.898,p.y));
float inner=max(0.,(.051-q.x)/.010);
float outer=max(0.,(q.x-.062)/.058);
float thickness=.0095*(1.-.42*min(1.,outer*outer));
float edgeDistance=length(vec2(browY,thickness*(inner+outer*outer)))-thickness;
float aa=clamp(.65*fwidth(edgeDistance),.00038,.0035);
browCoverage=1.-smoothstep(-aa,aa,edgeDistance);
if(browSurround>0.){
  float ridge=clamp(.5+browY/.019,0.,1.);
  float shadow=1.-.13*(1.-smoothstep(.0,.006,abs(edgeDistance)))*(1.-ridge);
  vec3 forehead=skin*vec3(.984,.927,.926)*shadow;
  vec3 browColor=hair*mix(vec3(.83,.79,.78),vec3(.78,.66,.54),smoothstep(.49,.83,hair.g));
  browColor*=.83+.19*ridge;
  col=mix(col,mix(forehead,browColor,browCoverage),browSurround);
}
// Keep the highlight on the locks separate from the edge color.
col=mix(col,hair*.886,locks);
locks=max(locks,.28*browCoverage*browSurround);
if(p.y<.697)col=mix(skin*vec3(.92,.84,.829),col,smoothstep(.681,.697,p.y));
#endif
diffuseColor.rgb=pow(max(col,vec3(0.)),vec3(2.2));
`;
const light=`
vec3 N=normalize(normal),V=normalize(vViewPosition),L=normalize(vec3(-.53,.73,.68));
#ifdef QUEST_FACE
// Use the fitted scalp normal at the hair roots and across folded faces.
if(scalpMask>0.||browSurround>0.){
  vec3 radial=normalize(vScalpBasis);
  float blend=max(smoothstep(.01,.7,scalpMask),browSurround*(1.-.23*browCoverage));
  N=normalize(mix(N,radial,blend));
}
#endif
float wrap=smoothstep(-.55,1.,dot(N,L));
float rim=pow(max(0.,dot(N,normalize(vec3(.9,.62,-.24)))),3.);
float shine=pow(max(0.,dot(N,normalize(V+L))),26.);
float fuzz=pow(1.-clamp(dot(N,V),0.,1.),3.);
vec3 outgoingLight=diffuseColor.rgb*mix(vec3(.57,.51,.66),vec3(1.25,1.16,1.11),wrap);
outgoingLight+=vec3(1.,.82,.68)*(rim*.26+shine*(.026+.13*locks));
outgoingLight+=vec3(.69,.84,1.)*fuzz*(.05+.09*knit);
#ifdef QUEST_FACE
outgoingLight=questEyes(outgoingLight,p);
// The old atlas includes painted teeth on the back wall of the mouth.
// Shade the cavity separately from skin and let the arch supply the enamel.
float mouthZ=p.z+6.9*p.x*p.x;
float lipZ=mix(.156,.169,smoothstep(.717,.733,p.y-6.*p.x*p.x));
float inside=smoothstep(.077,.092,p.z)*(1.-smoothstep(.049,.056,q.x))
  *smoothstep(.694,.702,p.y)*(1.-smoothstep(.752,.765,p.y))
  *(1.-smoothstep(lipZ-.007,lipZ+.002,mouthZ));
vec3 mouth=mix(vec3(.53,.161,.206),vec3(.305,.075,.12),smoothstep(.71,.739,p.y));
mouth*=1.-.31*smoothstep(.028,.051,q.x);
float tongue=1.-smoothstep(.720,.722,p.y+6.5*p.x*p.x);
mouth=mix(mouth,vec3(.915,.4,.41),tongue*.86);
outgoingLight=mix(outgoingLight,pow(mouth,vec3(2.2)),inside);
#endif
`;
function tailor(src,h,face=false,native=false,lid={value:0},useHome=false){
 const m=src.clone();m.metalness=0;m.roughness=.83;m.normalMap=null;
 if(face)m.defines={...m.defines,QUEST_FACE:1};
 m.customProgramCacheKey=()=>face?'whyo-quest-face-v4':'whyo-quest-body-v4';
 m.onBeforeCompile=s=>{
   for(const [name,value] of Object.entries({skin:H.tones[h.skin],hair:H.hair[h.hair],iris:H.eyes[h.eye],shirt:H.dyes[h.shirt],pants:H.dyes[h.pants]}))
     s.uniforms[name]={value:new T.Color(value)};
   s.uniforms.blink=lid;
   s.uniforms.nativeLocks={value:native?1:0};s.uniforms.design={value:face?0:h.look};
   s.uniforms.outfit={value:face||useHome||h.look>=4?0:h.look};s.uniforms.mark={value:h.face};
   s.vertexShader='varying vec3 restP,vScalpBasis;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestP=position;vScalpBasis=normalMatrix*vec3(position.x,(position.y-.846)*.757,1.09*(position.z-.003));');
   s.fragmentShader=tint+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+customize)
     .replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',light);
 };
 return m;
}
// Split the reference head at the collar BEFORE cropping the skinned body.
// Keep the actual atlas, mouth, ears and nose. For detachable cuts project
// only the crown and rear hair onto a smooth fitted scalp.
let originalHead,scalpHead,headPaint;
function separateHead(root){
 root.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  const geo=m.geometry,ix=geo.index.array,p=geo.attributes.position,tri=[];
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    // Keep the curved underside of the chin but leave the old shirt collar behind.
    const cut=z>.065 ? .648 : (z<.041 ? .668 : .662);
    if(y>=cut)tri.push(a,b,c);
  }
  headPaint=m.material;
  originalHead=new T.BufferGeometry();
  for(const k of ['position','normal','uv','tangent'])if(geo.attributes[k])originalHead.setAttribute(k,geo.attributes[k]);
  originalHead.setIndex(tri);
  scalpHead=originalHead.clone();
  const pos=scalpHead.attributes.position,n=scalpHead.attributes.normal;
  const radial=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3(),smooth=T.MathUtils.smoothstep;
  for(let i=0;i<pos.count;i++){
    const {x,y,z}=v.fromBufferAttribute(p,i);
    const side=smooth(Math.abs(x),.109,.151)*smooth(y,.795,.852);
    const weight=Math.max(smooth(y,.876,.906),side,(1-smooth(z,-.01,.086))*smooth(y,.681,.849));
    if(weight===0)continue;
    radial.set(x/.167,(y-.846)/.192,(z-.003)/.16).normalize();
    normal.fromBufferAttribute(n,i).lerp(radial,weight).normalize();
    radial.x*=.167;radial.y*=.192;radial.z*=.16;radial.y+=.846;radial.z+=.003;
    v.lerp(radial,weight);
    pos.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  // A continuous curved socket under each iris avoids ridges at the painted
  // lash seam. Blinking flattens the bulge slightly as the lids meet.
  const lid=new T.BufferAttribute(new Float32Array(p.count*3),3);
  lid.name='Blink';
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i))-.075,y=p.getY(i)-.814;
    const w=smooth(p.getZ(i),.087,.116)*(1-smooth(Math.hypot(x,y*1.18),.034,.054));
    if(!w)continue;
    const z=.146-.31*x-6.4*x*x-5.5*y*y;
    const at=p.getZ(i)*(1-w)+z*w;
    normal.set(Math.sign(p.getX(i))*(.31+12.8*x),11*y,1).normalize();
    v.fromBufferAttribute(geo.attributes.normal,i).lerp(normal,w).normalize();
    for(const head of [originalHead,scalpHead]){
      head.attributes.position.setZ(i,at);
      head.attributes.normal.setXYZ(i,v.x,v.y,v.z);
    }
    lid.setXYZ(i,0,0,-.0025*w);
  }
  for(const head of [originalHead,scalpHead]){
    head.morphTargetsRelative=true;head.morphAttributes.position=[lid];
  }
 });
}
H.loadPlayer=async h=>{
 // On islands only the pilot goggles need the large old headwear library.
 const loads=[loadBody(0)];
 if(h.look===2)loads.push(loadBody(h.look));
 if(h.cap===2)loads.push(loadHeadwear());
 await Promise.all(loads);
};
// The Quest head has an open mouth. One shallow, curved arch sits inside
// the upper lip so the lips hide it naturally when the player turns.
// Both smiles share the same profile. Only Adrian has a central gap.
const smileShapes=new Map();
const enamelPaint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function smileShape(gap){
 if(smileShapes.has(gap))return smileShapes.get(gap);
 const xyz=[],colors=[],indices=[];
 // Cross-section from the shaded roots around the rounded biting edge.
 // Coordinates are thousandths of a model unit.
 const profile=[[17,-3,.51],[10,-.6,.76],[6,0,.94],[2,0,1],[.6,-.4,.98],
                [0,-1.5,.9],[.5,-4,.77],[2.5,-6,.65],[17,-7,.48]];
 const count=profile.length;
 for(const [left,right] of gap?[[-47,-15],[15,47]]:[[-47,47]]){
   const steps=Math.ceil((right-left)/1.3);
   for(let i=0;i<=steps;i++){
     const x=left+(right-left)*i/steps,u=x/47;
     const end=Math.max(0,1-Math.min(x-left,right-x)/3);
     const groove=Math.pow(.5+.5*Math.cos(x*Math.PI/7.8),6);
     const y=727.8+10.5*u*u+1.9*end*end+.38*groove;
     const z=163-18*u*u-1.8*end*end-.21*groove;
     const offset=xyz.length/3;
     for(const [dy,dz,shade] of profile){
       xyz.push(x*.001,(y+dy)*.001,(z+dz)*.001);
       const light=shade*(1-.29*u*u-.045*groove-.1*end);
       colors.push(light,light*.945,light*.877);
     }
     for(let k=0;k<count;k++){
       const a=offset+k,b=offset+(k+1)%count;
       if(i)indices.push(a-count,b-count,b,a-count,b,a);
       if((!i||i===steps)&&k>0&&k<count-1)indices.push(offset,a,b);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);
 smileShapes.set(gap,geo);
 return geo;
}
function questHead(mount,h,materials,lid){
 const native=h.cut===0&&!h.cap;
 const paint=tailor(headPaint,h,true,native,lid);
 materials.push(paint);
 const mesh=new T.Mesh(native?originalHead:scalpHead,paint);
 mesh.name='Quest face';mount.add(mesh);
 const teeth=new T.Mesh(smileShape(h.adrian),enamelPaint);
 teeth.name=h.adrian?'Quest gap smile':'Quest full smile';
 mesh.add(teeth);
 const fit=group(mount,0,.842,.002);fit.scale.set(.974,.992,.98);
 return H.dressHead(fit,h,library,native);
}
function adorn(g,h,blinkUniform,eyelids){
 const ink='#352448',gold='#ffc94f';
 const skin=H.tones[h.skin],hc=H.hair[h.hair];
 const palette={Skin:[skin,4],Rose:[new T.Color(skin).lerp(new T.Color('#ed6064'),.27).getHex(),0],
   Eye:['#fff9ef',10],Frame:['#546fea',1],Band:['#343674',2],Brass:['#ffc239',1],Glass:['#244365',7],Glint:['#acf4ff',1],Iris:[H.eyes[h.eye],8],Ink:['#21182c',0],Light:['#ffffff',3],
   Hair:[hc,9],Brow:[new T.Color(hc).multiplyScalar(.72).getHex(),0],
   Lip:['#612332',0],Tongue:['#ed777b',0],Teeth:['#fff9ee',0],Tie:[gold,0],Cap:['#259474',5]};
 function add(name){
   const o=library.getObjectByName(name).clone(true);
   o.traverse(m=>{if(m.isMesh)m.material=H.paint(...palette[m.name.split('_').pop()])});
   if(name==='EyeL'||name==='EyeR')o.traverse(m=>{
     if(!m.isMesh)return;
     const mat=m.material=m.material.clone();
     eyelids.push(mat);
     mat.uniforms.lid=blinkUniform;
     mat.fragmentShader='uniform float lid;\n'+mat.fragmentShader.replace('gl_FragColor=vec4(col,1.);',`
       float dx=(abs(p.x)-.068)/.046;
       float lash=-.017+.013*dx*dx;
       float gap=.069*(1.-lid);
       if(abs(p.y-lash)>gap+.002)discard;
       if(lid>.12&&p.y-lash>gap-.002)col=vec3(.043,.019,.027);
       if(lid>.95)col=vec3(.043,.019,.027);
       gl_FragColor=vec4(col,1.);`);
   });
   g.add(o);return o;
 }
 g.scale.set(1.09,1.04,1.07);g.position.set(0,h.look===3?.884:.85,0);
 add('Face');add('Smile');add(h.adrian?'Gap':'Full');
 const eyes=[add('EyeL'),add('EyeR')];
 const fitted=h.cap===1&&[1,2,8,9,10].includes(h.cut);
 if(h.cut<13)add('Cut'+String(fitted?7:h.cut).padStart(2,'0'));
 else{
   const style=group(g);style.name='Cut'+h.cut;
   const hair=new T.Mesh(H.plushHair(h.cut,h.cap),[H.paint(hc,9),H.paint(gold,1)]);
   hair.name=style.name+'_Hair';style.add(hair);
 }
 if(h.cap===2){
   const pilot=add('Pilot');
   const puff=[8,9,10,12].includes(h.cut);
   const fit=h.cut===10?1.3:puff?1.13:1;
   pilot.scale.set(fit,fit,fit);
   pilot.position.z=[0,3,5,9,11].includes(h.cut)?.032:0;
   if([6,7].includes(h.cut)){pilot.position.y=-.028;pilot.position.z=-.013}
 }
 if(h.cap===1){
   const cap=add('Beanie');
   if(!fitted)cap.position.y=.022;
 }
 for(const s of [-1,1]){
   if(h.face===1)for(const [x,y] of [[.087,-.056],[.102,-.048],[.114,-.061],[.097,-.066]]){
     const z=.18*Math.sqrt(1-(x/.189)**2-(y/.199)**2);
     oval(g,'#995337',s*x,y,z,.003,.003,.003);
   }
   if(h.face===2)oval(g,'#ed8381',s*.105,-.061,.14,.025,.013,.009).rotation.y=s*.62;
   if(h.extra===1||h.extra===2){
     const c=h.extra===1?ink:'#d94b54',r=hoop(g,c,s*.071,-.01,.188,.055,.006);
     r.rotation.set(0,s*.24,0);
     cord(g,c,.005,[[s*.126,-.006,.193],[s*.162,.018,.095],[s*.17,.008,-.02]]);
   }
   if(h.extra===3||h.extra===4){
     const c=h.extra===3?'#8752d6':'#1aa5b8';
     oval(g,ink,s*.198,-.012,-.003,.046,.079,.067,2);
     oval(g,c,s*.224,-.012,-.003,.041,.072,.063,1);
     oval(g,gold,s*.26,-.012,-.003,.009,.029,.029,1);
   }
   if(h.extra===5)for(let i=0;i<2;i++){
     const f=flower(g,s*(.097+i*.049),.183-.037*i,.133-.024*i,.44-i*.064);
     f.rotation.y=s*.56;
   }
 }
 if(h.extra===1||h.extra===2)cord(g,h.extra===1?ink:'#d94b54',.006,[[-.021,-.002,.20],[0,.004,.204],[.021,-.002,.20]]);
 if(h.extra===3||h.extra===4)cord(g,h.extra===3?'#8752d6':'#1aa5b8',.016,[[-.221,0,0],[-.212,.153,-.01],[-.13,.256,-.03],[0,.291,-.04],[.13,.256,-.03],[.212,.153,-.01],[.221,0,0]]);
 return eyes;
}
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const rot=(a,b)=>new T.Quaternion().setFromAxisAngle(a,b);
// The studio, portraits and every island use one player rig. Keep the old
// constructors for reading archived assets and checking their geometry.
H.makePlayer=(config,portrait=false)=>makeQuest(H.asPlush(config),portrait,true);
H.make=function(config,portrait=false){
 const h=H.normalize(config);
 if(!h.style)return mini(h);
 if(h.style===2)return H.makePlush(h,library);
 return makeQuest(h,portrait,false);
};
function makeQuest(h,portrait,player){
 const useHome=player&&h.look!==2;
 const src=sources[h.look>=4||useHome?0:h.look],root=group(),model=src.clone(true);root.add(model);
 let mesh;model.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
 const original=mesh.skeleton;
 const bones=original.bones.map(b=>model.getObjectByName(b.name));
 mesh.bind(new T.Skeleton(bones,original.boneInverses),mesh.bindMatrix);
 if(player&&[3,4,5,6,7,8,12,13].includes(h.look))mesh.geometry=dressLegs(mesh.geometry,h.look===4||h.look===5);
 mesh.frustumCulled=false;mesh.material=tailor(mesh.material,h,false,false,undefined,useHome);
 model.updateMatrixWorld(true);
 const rig={};
 for(const b of bones){
   const p=b.parent.getWorldQuaternion(new T.Quaternion());
   rig[b.name]={b,p,inv:p.clone().invert(),q:b.quaternion.clone(),pos:b.getWorldPosition(new T.Vector3())};
 }
 function pose(name,d){
   const j=rig[name];j.b.quaternion.copy(j.inv).multiply(d).multiply(j.p).multiply(j.q);
 }
 const collar=group(model);
 rig.Spine01.b.attach(collar);
 if(player)oval(collar,H.tones[h.skin],0,.661,-.008,.052,.067,.052,0);
 if(h.look===1){
   // A narrow rib around the neckline covers the join as the head turns.
   const rib=hoop(collar,H.dyes[h.shirt],0,.648,-.007,.056,.009);
   rib.rotation.x+=.255;
 }
 let skirt;
 if(player){
   const hips=group(model);rig.Hips.b.attach(hips);
   skirt=H.fitUniform(h,collar,hips);
 }
 if(!player&&h.look>=4&&h.look<9){mesh.visible=false;suit(model,rig,h)}else if(h.look===2){
   const seam=hoop(collar,H.dyes[h.shirt],0,.639,0,.073,.012);
   seam.rotation.x=Math.PI/2;seam.scale.set(1.15,.96,1);
 }
 const mount=group(model);rig.Head.b.attach(mount);const eyelids=[],lid={value:0};
 const ears=player?questHead(mount,h,eyelids,lid):[];
 const face=player&&mount.getObjectByName('Quest face');
 if(!player)adorn(group(mount),h,lid,eyelids);
 const limbs=['Left','Right'].map((side,i)=>{
   const s=i?-1:1,arm=rig[side+'ForeArm'].pos.clone().sub(rig[side+'Arm'].pos).normalize();
   // Measure the actual legs in the bind pose. Winter boots and pajamas
   // have different proportions and ankle pivots from the everyday outfit.
   const limb=(from,to)=>{
     const v=rig[side+to].pos.clone().sub(rig[side+from].pos);
     return {length:2.3*Math.hypot(v.y,v.z),angle:Math.atan2(v.z,-v.y),height:-2.3*v.y};
   };
   const upper=limb('UpLeg','Leg'),lower=limb('Leg','Foot');
   return {side,s,upper,lower,rest:new T.Quaternion().setFromUnitVectors(arm,new T.Vector3(s*([4,5].includes(h.look)?.365:.235),-1,.045).normalize())};
 });
 if(portrait)model.traverse(o=>{
   if(o.isMesh&&!Array.isArray(o.material)&&(/_Cap$/.test(o.name)||([1,7,8,10].includes(h.cut)&&/_Hair$/.test(o.name))||/^Look8.*(_Top|Hand_Bottom)$/.test(o.name)))flock(o);
 });
 model.scale.setScalar(2.3);
 function animate(t,phase,walk,wave=0,run=0){
   for(const {base,s} of ears)base.rotation.z=-s*(.44+.083*walk*Math.sin(2*phase-.57)+.095*wave*Math.sin(8*t)+.022*Math.sin(2.48*t));
   const blink=Math.max(0,1-Math.abs(t%4.2-3.6)*11);
   lid.value=1-Math.pow(1-blink,3);
   if(face)face.morphTargetInfluences[0]=lid.value;
   const sway=Math.sin(phase)*walk;
   if(skirt)skirt.scale.z=1+.14*walk+.08*Math.abs(sway);
   pose('Hips',rot(Y,-sway*.078));
   pose('Spine01',rot(Y,sway*.155).multiply(rot(X,.018*Math.sin(2.1*t)+.045*walk+.095*run*walk)));
   pose('Head',rot(Y,.114*Math.sin(t*.92)-.046*sway).multiply(rot(X,-.044+.025*Math.sin(1.53*t))).multiply(rot(Z,.024*Math.sin(t*1.7)-wave*.105)));
   // Follow a fixed ground point throughout each support phase. As the
   // player moves faster, spend less of the cycle in contact with the path.
   const support=.5-.154*run,step=H.strideLength(run);
   const beat=Math.abs(Math.sin(phase)),progress=Math.min(1,Math.asin(beat)/(Math.PI*support));
   const dip=(step*support)**2/1.26;
   model.position.y=-walk*(.008+dip*progress*progress-.039*run*Math.max(0,beat-Math.sin(Math.PI*support))*7);
   for(const {side,s,rest,upper,lower} of limbs){
     const w=s>0?wave:0,swing=s*sway;
     const cycle=(phase/(2*Math.PI)+(s>0?.5:0)+support/2)%1;
     const down=cycle<support,u=down?cycle/support:(cycle-support)/(1-support);
     const off=down?0:Math.sin(Math.PI*u)**2;
     // Match fore/aft velocity at lift-off and touchdown.
     const reach=down?(.5-u)*2*support:2*support*(u*u*(3-2*u)-.5)-2*(1-support)*u*(1-u)*(1-2*u);
     const z=reach*step;
     const drop=upper.height+lower.height+model.position.y-(.133+.066*run)*off;
     const aLen=upper.length,bLen=lower.length;
     const bendAngle=Math.acos(T.MathUtils.clamp((drop*drop+z*z-aLen*aLen-bLen*bLen)/(2*aLen*bLen),-1,1));
     const pitch=Math.atan2(z,drop)+Math.atan2(bLen*Math.sin(bendAngle),aLen+bLen*Math.cos(bendAngle));
     const thigh=(upper.angle-pitch)*walk;
     const bend=(bendAngle+lower.angle-upper.angle)*walk;
     pose(side+'UpLeg',rot(X,thigh));pose(side+'Leg',rot(X,bend));
     pose(side+'Foot',rot(X,-thigh-bend+off*walk*(.36*Math.cos(Math.PI*u)-.03)));
     // Lead with the upper arm and bend at the elbow. Turn the palm
     // out by rolling the forearm around its long axis, away from the face.
     const lift=w*w*(3-2*w),beat=Math.sin(7*t);
     const a=rot(Z,s*(.023*Math.sin(t*2.3)+lift*1.31)).multiply(rot(X,swing*(.45+.17*run)*(1-lift)-lift*.115)).multiply(rest);
     pose(side+'Arm',a);
     const elbow=rot(Z,s*lift*((h.cap===4?.82:1.01)+.146*beat)).multiply(rot(X,-.13-(.21+.29*run)*walk));
     const armBend=a.clone().invert().multiply(elbow).multiply(a);
     if(lift){
       const axis=rig[side+'Hand'].pos.clone().sub(rig[side+'ForeArm'].pos).normalize();
       armBend.multiply(rot(axis,-.78*lift));
     }
     pose(side+'ForeArm',armBend);
     pose(side+'Hand',rot(new T.Vector3(.63*s,-.777,0),-.57*lift).multiply(rot(Z,lift*(.11+.14*Math.sin(7*t-.47)))));
   }
 }
 animate(0,0,0);
 return {root,animate,dispose(){eyelids.forEach(m=>m.dispose());mesh.skeleton.dispose();mesh.material.dispose()}};
};
})(window.THREE,window.WhyoHero);
