// The Great Food Slide · shared sculpture and lighting tools
// All distances in pod lengths. The camera travels along -Z.
(() => {
'use strict';
const T=THREE,PI=Math.PI,TAU=2*PI, {sin,cos,pow,abs,min,max,sqrt}=Math;
const V=(...p)=>new T.Vector3(...p),clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a*(1-t)+b*t;
const ease=t=>(t=clamp(t),t*t*(3-2*t)), tween=(a,b,t)=>ease((t-a)/(b-a));
const vMix=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
let seed=996124239; // Preserve the tongue and bubble layout after retiring the 3D table.
const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
function group(p,x=0,y=0,z=0){
 const g=new T.Group(); if(p)p.add(g);g.position.set(x,y,z);return g;
}
function settings(c){
 const x=new T.Color(c);return x;
}
const vertexShader=`
 varying vec3 N,W,M;
 varying float Z;
 varying vec2 tex;
 #ifdef USE_COLOR
 varying vec3 tint;
 #endif
 void main(){
 vec4 pos=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 pos=instanceMatrix*pos;
 mat3 a=mat3(instanceMatrix);
 n=a*(n/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2])));
 #endif
 vec4 world=modelMatrix*pos;
 vec4 eye=viewMatrix*world;
 W=world.xyz; M=position; Z=-eye.z; N=normalize(normalMatrix*n);
 tex=uv;
 #ifdef USE_COLOR
 tint=color;
 #endif
 gl_Position=projectionMatrix*eye;
 }`;
const fragmentShader=`
 varying vec3 N,W,M;
 varying float Z;
 varying vec2 tex;
 uniform vec3 dye,haze,fill;
 uniform float shadeMouth;uniform float shine,metal,emit,time,nearMist,farMist,velvet,alpha;
 #ifdef USE_COLOR
 varying vec3 tint;
 #endif
 #ifdef DECAL
 uniform sampler2D ink;
 #endif
 float sat(float a){return clamp(a,0.,1.);}
 float sq(float a){return a*a;}
 float noise(vec3 x){x=fract(x*.1031); x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
 void main(){
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(mat3(viewMatrix)*(cameraPosition-W)),r=reflect(-v,n);
 vec3 l=normalize(vec3(-.6,.8,.54)), kicker=normalize(vec3(.77,.5,-.6));
 float rim=pow(1.-sat(dot(n,v)),3.);
 float soft=smoothstep(-.9,1.,dot(n,l));
 float key=smoothstep(-.55,1.,dot(n,l));
 float back=sat(dot(n,kicker)),bounce=sat(dot(n,vec3(-.3,-.9,.1)));
 vec3 c=dye;
 #ifdef USE_COLOR
 c*=tint;
 #endif
 float opacity=alpha;
 #ifdef DECAL
 vec4 d=texture2D(ink,tex); c*=d.rgb; opacity*=d.a;
 #endif
 #ifdef LEAF
 float f=abs(tex.x-.5), stripe=sin((tex.y-f*.47)*43.);
 float rib=1.-smoothstep(.004,.018,f);
 c*=.87+.16*tex.y+.11*pow(.5+.5*stripe,7.)*sat(.55-f);
 c+=vec3(.21,.19,.095)*rib*sat(1.-tex.y*tex.y);
 #endif
 #ifdef RIPPLE
 c+=.055*sin(M.x*4.+time*1.4+1.3*cos(M.z*3.-time))*.7+.04*cos(M.z*5.+M.x-time);
 #endif
 #ifdef LINING
 // A broad traveling band of reflected light and much finer folds in the lining.
 float a=tex.x*6.2831853;
 float softFold=sin(8.*a+W.z*.74+.65*sin(3.*a-W.z*.31));
 float sheenBand=.5+.5*cos(.73*W.z+1.75*time+.73*softFold);
 c*=.97+.03*softFold+.075*sheenBand;
 c+=vec3(.104,.073,.044)*pow(sheenBand,6.)*smoothstep(.3,.9,sin(4.*a+W.z*.43));
 #endif
 #ifdef CLOTH
 c*=.98+.019*cos(315.*M.y)*cos(M.x*146.)+.017*noise(floor(M*480.));
 #endif
 vec3 ambient=mix(vec3(.64,.43,.52),vec3(.64,.701,.814),n.y*.5+.5);
 vec3 diff=c*(ambient*fill*.79+vec3(.445,.42,.343)*soft+vec3(.065,.049,.032)*key);
 diff+=c*vec3(.23,.155,.11)*bounce+vec3(1.,.52,.32)*(.035+.08*velvet)*(1.-soft);
 diff+=vec3(1.,.78,.61)*pow(back,4.)*(.224+.16*velvet);
 diff+=rim*(vec3(.17,.19,.27)+vec3(.35,.25,.17)*velvet)*(.4+.6*n.y+.75*back);
 float sheen=pow(sat(dot(normalize(l+v),n)),mix(12.,84.,shine));
 float window1=smoothstep(.955,.981,dot(r,normalize(vec3(-.53,.7,.6))));
 float window2=smoothstep(.91,.985,dot(r,normalize(vec3(.82,.7,.33))));
 float strip=(1.-smoothstep(.01,.11,abs(r.y-.53+.13*r.x)))*sat(r.z+.4);
 float spec=.63*sheen+.33*window1+.33*window2+.14*strip;
 vec3 env=mix(vec3(.21,.14,.26),vec3(.94,.88,.96),smoothstep(-.45,.46,r.y));
 env=mix(env,vec3(.32,.36,.58),smoothstep(.24,.42,r.y)*.73);
 env+=vec3(1.,.93,.86)*(.62*strip+.75*window1+.54*window2+.49*smoothstep(.85,1.,abs(r.x)));
 env+=vec3(.37,.26,.14)*smoothstep(-.97,-.72,-abs(r.y+.63)*3.);
 vec3 col=mix(diff+vec3(1.,.96,.92)*spec*shine,c*env,metal);
 col=mix(col,c,emit);
 #ifdef JELLY
 // A deep blue core, lit from within at the edges of the gel.
 float edge=1.-sat(dot(n,v));
 float pores=noise(floor(82.*M));
 col=mix(diff,c,.20)*(.985+.028*pores);
 col+=vec3(.027,.36,.48)*pow(edge,1.75)*(.50+.5*soft);
 col+=vec3(.175,.275,.46)*pow(edge,4.)+vec3(.55,.93,1.)*(.15*spec+.18*sheen+.23*window1);
 col+=vec3(.085,.042,.16)*sat(-n.y);
 #endif
 #ifdef GLASS
 col=mix(vec3(.32,.85,1.),vec3(.87,.98,1.),sat(spec*3.+rim));
 opacity=alpha*(.045+.68*rim+.86*spec);
 #endif
 col=mix(col,vec3(.29,.043,.115),shadeMouth*smoothstep(1.25,6.,-W.z)*(1.-smoothstep(3.25,4.8,abs(W.x)))*(1.-smoothstep(1.4,2.45,abs(W.y))));
 float mist=smoothstep(nearMist,farMist,Z);
 col=mix(col,haze,mist);
 gl_FragColor=vec4(col,opacity);
 }`;
// The scene is shaded directly in display colours. Keep all passes in that space.
const sky={shadeMouth:{value:1},haze:{value:settings(0xffebbf)},fill:{value:settings(0xffffff)},nearMist:{value:7},farMist:{value:44},time:{value:0}};
function atmosphere(color,near,far,fill=0xffffff){
 sky.haze.value.set(color);sky.fill.value.set(fill);sky.nearMist.value=near;sky.farMist.value=far;
 scene.background=sky.haze.value;
}
const mats=new Map();
function coat(col,kind='soft',vc=false,ink){
 if(col?.isMaterial)return col;
 const key=col+kind+vc;
 if(!ink&&mats.has(key))return mats.get(key);
 const [shine=0,metal=0,emit=0,velvet=0]=({
  jelly:[.48,0,0,.1],lining:[.143,0,0,.53],soft:[.075,0,0,.38],skin:[.063,0,0,.38],cloth:[.04,0,0,.81],sweet:[.27],gloss:[.51],
  glossDark:[.24],china:[.38],leaf:[.14,0,0,.31],water:[.7],steel:[1,.86],gold:[.68,.72],
  glow:[0,0,.91],light:[.4,0,.58],glass:[1]
 })[kind]||[];
 const mat=new T.ShaderMaterial({uniforms:{...sky,dye:{value:settings(col)},metal:{value:metal},shine:{value:shine},
  emit:{value:emit},velvet:{value:velvet},alpha:{value:1},ink:{value:ink||null}},
  vertexColors:vc,side:kind==='glass'?T.FrontSide:T.DoubleSide,transparent:kind==='glass'||!!ink,
  depthWrite:kind!=='glass'&&!ink,defines:kind==='jelly'?{JELLY:1}:kind==='lining'?{LINING:1}:kind==='leaf'?{LEAF:1}:kind==='glass'?{GLASS:1}:kind==='water'?{RIPPLE:1}:kind==='cloth'?{CLOTH:1}:ink?{DECAL:1}:{},
  vertexShader,fragmentShader});
 if(!ink)mats.set(key,mat);return mat;
}
const ballGeo=new T.SphereGeometry(1,40,26), midGeo=new T.SphereGeometry(1,24,16), pebbleGeo=new T.SphereGeometry(1,16,12), dotGeo=new T.SphereGeometry(1,10,7);
function mesh(parent,geo,col,kind,x=0,y=0,z=0){
 const m=new T.Mesh(geo,coat(col,kind,!!geo.attributes.color));m.position.set(x,y,z);parent?.add(m);return m;
}
function oval(p,c,x,y,z,a,b=a,d=a,k,spin=0){
 const m=mesh(p,max(a,b,d)>.55?ballGeo:max(a,b,d)>.22?midGeo:max(a,b,d)>.07?pebbleGeo:dotGeo,c,k,x,y,z);
 m.scale.set(a,b,d);m.rotation.z=spin;return m;
}
function tube(p,c,path,r,k,closed=false,segments=0,sides=10){
 const curve=new T.CatmullRomCurve3(path.map(q=>V(...q)),closed);
 return mesh(p,new T.TubeGeometry(curve,segments||max(10,path.length*3),r,sides,closed),c,k);
}
function ring(p,c,x,y,z,r,w,k='soft',flat=false){
 const m=mesh(p,new T.TorusGeometry(r,w,12,60),c,k,x,y,z);if(flat)m.rotation.x=PI/2;return m;
}
function drum(p,c,x,y,z,a,b,h,k='soft',flat=false){
 const m=mesh(p,new T.CylinderGeometry(a,b,h,40),c,k,x,y,z);if(!flat)m.rotation.x=PI/2;return m;
}
function grid(nx,ny,fn,flip=false,wrap=false){
 const coords=[],indices=[],uv=[],colors=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const [x,y,z,r,g,b]=fn(i/nx,j/ny);coords.push(x,y,z);uv.push(i/nx,j/ny);
  if(r!==undefined)colors.push(r,g,b);
  if(i<nx&&j<ny){
    const a=j*(nx+1)+i,b=a+nx+1;
    if(flip)indices.push(a,b,a+1,b,b+1,a+1);else indices.push(a,a+1,b,b,a+1,b+1);
  }
 }
 const geo=new T.BufferGeometry();
 for(const [k,a,s] of [['position',coords,3],['uv',uv,2],['color',colors,3]])if(a.length)geo.setAttribute(k,new T.Float32BufferAttribute(a,s));
 geo.setIndex(indices);geo.computeVertexNormals();if(wrap)close(geo,nx,ny);
 return geo;
}
function close(g,n,m){
 const N=g.attributes.normal;
 for(let j=0;j<=m;j++){
  const i=j*(n+1),v=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,i+n)).normalize();
  N.setXYZ(i,...v);N.setXYZ(i+n,...v);
 }
}
const boxes=new Map();
function box(p,c,x,y,z,w,h,d,r,k){
 const key=[w,h,d,r].join();
 if(!boxes.has(key)){
  const s=new T.Shape(),x=w/2,y=h/2;
  r=min(r||.001,x*.96,y*.96,d*.47);
  s.moveTo(-x+r,-y+r);s.lineTo(x-r,-y+r);s.lineTo(x-r,y-r);s.lineTo(-x+r,y-r);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:6,steps:1,bevelSize:r,bevelThickness:r});
  g.center(); boxes.set(key,g);
 }
 return mesh(p,boxes.get(key),c,k,x,y,z);
}
function sp(x,n){return Math.sign(x)*pow(abs(x),n)}
function puff(p,c,x,y,z,a,b,d,n=.55,k='soft',bend=0){
 const geo=grid(36,24,(u,v)=>{
  const t=TAU*u,l=(v-.5)*PI,s=sp(cos(l),n);
  return [a*sp(sin(t),n)*s+bend*sin(l),b*sp(sin(l),n),d*sp(cos(t),n)*s];
 },false,true);
 return mesh(p,geo,c,k,x,y,z);
}
function inst(p,g,col,kind,items){
 if(!items.length)return;
 const m=new T.InstancedMesh(g,coat(col,kind),items.length),o=new T.Object3D();
 items.forEach(([x,y,z,w,h=w,d=w,a=0,b=0,c=0],i)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix)
 });
 m.frustumCulled=false;p.add(m);return m;
}
function texture(draw,n=256){
 const el=document.createElement('canvas');el.width=el.height=n;draw(el.getContext('2d'),n);
 const t=new T.CanvasTexture(el);t.anisotropy=4;return t
}
const bloom=texture((ctx,w)=>{
 let g=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
 for(const [k,v] of [[0,1],[.17,.53],[.49,.18],[.8,.047],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,w)
},128);
function halo(p,c,x,y,z,s,a=.6){
 const m=new T.Sprite(new T.SpriteMaterial({map:bloom,color:c,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false}));
 p.add(m);m.position.set(x,y,z);m.scale.set(s,s,1);m.renderOrder=3;return m;
}
function makeStar(p,c,x,y,z,r,points=5,k='gloss'){
 const shape=new T.Shape();let xy=[];
 for(let i=0;i<points*2;i++){let t=i*PI/points,d=i%2?.48:.85;xy.push([sin(t)*d,cos(t)*d])}
 for(let i=0;i<xy.length;i++){
  const a=xy[i],b=xy[(i+1)%xy.length],d=xy[(i+2)%xy.length];
  if(!i)shape.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);
  shape.quadraticCurveTo(...b,(b[0]+d[0])/2,(b[1]+d[1])/2);
 }
 const geo=new T.ExtrudeGeometry(shape,{depth:.13,bevelSegments:4,bevelSize:.105,bevelThickness:.13,curveSegments:5});
 geo.center();const m=mesh(p,geo,c,k,x,y,z);m.scale.setScalar(r);return m
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.075,110);
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,powerPreference:'high-performance'});
const rt=new T.WebGLRenderTarget(1,1);
rt.depthTexture=new T.DepthTexture(1,1);
const post=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
const uniforms={art:{value:rt.texture},depth:{value:rt.depthTexture},px:{value:new T.Vector2()},focal:{value:29},strength:{value:1},range:{value:5},fogLight:{value:1},occlusion:{value:1}};
const shader=new T.ShaderMaterial({
 uniforms,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
  varying vec2 p;
  uniform sampler2D art,depth;
  uniform vec2 px;
  uniform float focal,strength,range,fogLight,occlusion;
  float z(vec2 st){return 8.25/(110.-texture2D(depth,st).x*109.925);}
  float grain(vec2 s){return fract(52.982*fract(dot(s,vec2(.06711056,.00583715))));}
  void main(){
    float here=z(p),ratio=px.x/px.y;
    float blur=smoothstep(focal,focal+range,here)*strength;
    vec2 stepSize=vec2(ratio,1.)*.0038;
    vec3 c=texture2D(art,p).rgb,other=vec3(0.),glow=vec3(0.);
    float shadow=0.,weight=.01;
    float angle=grain(gl_FragCoord.xy)*6.283185;
    vec2 ray=vec2(sin(angle),cos(angle));
    const mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    for(int i=0;i<12;i++){
      ray=turn*ray;
      float f=(float(i)+.6)/12.;
      vec2 off=ray*stepSize*(.55+4.9*f);
      vec3 sampleC=texture2D(art,p+off).rgb;
      glow+=max(sampleC-vec3(.862,.82,.77),0.);
      if(occlusion>.0){
       float a=(here-z(p+off))/here,b=(here-z(p-off))/here;
       float span=.00155+.012*f;
       shadow+=clamp((a+b)/span-.32,0.,1.)*(1.-smoothstep(.024,.078,max(abs(a),abs(b))));
      }
      if(blur>.01){
       vec2 q=p+off*.85*blur;
       float w=smoothstep(focal-1.,focal+.25,z(q));
       other+=w*texture2D(art,q).rgb;weight+=w;
      }
    }
    c=mix(c,other/weight,min(1.,weight*.2)*smoothstep(.01,.28,blur));
    c*=1.-vec3(.024,.032,.036)*shadow*(1.-blur);
    c+=glow*.025*fogLight;
    c*=1.045-.238*dot(p-.5,p-.5);
    c=(c-.48)*1.035+.48;
    c+=.008*(grain(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(c,1.);
  }`
});
const postOK=renderer.capabilities.isWebGL2;
if(postOK)rt.samples=2;
post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
let scale=1.6;
function resize(){
 const w=innerWidth,h=innerHeight;
 const d=min(scale,window.devicePixelRatio||1,sqrt(2180000/(w*h)));
 renderer.setSize(w*d|0,h*d|0,false);rt.setSize(w*d|0,h*d|0);uniforms.px.value.set(1/rt.width,1/rt.height);
 camera.aspect=w/h;camera.updateProjectionMatrix();
}
function render(t){
 sky.time.value=t;
 renderer.setRenderTarget(postOK?rt:null);renderer.render(scene,camera);
 if(postOK){renderer.setRenderTarget(null);renderer.render(post,flat)}
}
function lens(focus,blur=.85,range=8,occlusion=1){uniforms.occlusion.value=occlusion;uniforms.focal.value=focus;uniforms.strength.value=blur;uniforms.range.value=range}
function quality(s){scale=s;resize()}
resize();
window.Slide={sky,T,V,group,rnd,mesh,oval,ring,tube,drum,box,puff,grid,close,inst,ballGeo,pebbleGeo,dotGeo,coat,texture,halo,makeStar,
 scene,camera,renderer,atmosphere,lens,resize,quality,render,clamp,ease,tween,mix,vMix,sp,PI,TAU};
})();
