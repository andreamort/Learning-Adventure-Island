// Shared articulated miniature. Coordinates are in doll units, +Z is forward.
(function(T){
'use strict';
const pi=Math.PI, V=T.Vector3;
const tones=['#ffe0bf','#ffbd8b','#e5986b','#bb714d','#8c4c34','#593128'];
const hair=['#2e1c2b','#693223','#ba4f25','#efac4a','#f9dbae','#f07e99','#7957c4','#237b91'];
const dyes=['#ffb118','#ff6055','#fa81ac','#995be7','#417bef','#13b7b1','#53b756','#fff5dc','#323767'];
const eyes=['#452635','#99512b','#396d54','#326eab','#7549a7'];
const defaults={bring:0,style:1,skin:0,hair:3,cut:0,eye:0,face:0,shirt:4,pants:8,look:0,extra:0,cap:0,pet:0};
const limits={bring:2,style:3,skin:tones.length,hair:hair.length,cut:15,eye:eyes.length,face:3,shirt:dyes.length,pants:dyes.length,look:14,extra:6,cap:7,pet:6};
function isAdrian(name){
  return /^(adrian|адріан|адріян)$/iu.test(String(name||'').trim());
}
function normalize(saved){
  const h={...defaults};
  for(const k in limits)if(Number.isInteger(saved?.[k])&&saved[k]>=0&&saved[k]<limits[k])h[k]=saved[k];
  if(h.style!==2&&h.cap>=3)h.cap=0;
  if(h.style===2&&h.cap>=4&&h.extra>=3)h.extra=0;
  if(!h.style&&h.cut>5)h.cut=0;
  if(h.style===1&&h.look>=9)h.look=0;
  if(!h.style&&h.look>5)h.look=0;
  h.adrian=saved?.adrian===true;
  return h;
}
const globe=new T.SphereGeometry(1,32,22),bead=new T.SphereGeometry(1,16,12);
const geom=new Map(),paints=new Map();
function cached(key,make){if(!geom.has(key))geom.set(key,make());return geom.get(key)}
function paint(hex,finish=0){
  const key=hex+'_'+finish;
  if(!paints.has(key)){
    // Keep the same softbox lighting on sunlit islands and in outer space.
    const m=new T.ShaderMaterial({
      uniforms:{dye:{value:new T.Color(hex).convertSRGBToLinear()},finish:{value:finish}},
      vertexShader:`#include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 n,p,v;
      void main(){n=normalMatrix*normal;p=position;
        #ifdef USE_INSTANCING
          p=(instanceMatrix*vec4(position,1.)).xyz;
          n=normalMatrix*mat3(instanceMatrix)*normal;
        #endif
        vec4 a=modelViewMatrix*vec4(p,1.);v=-a.xyz;gl_Position=projectionMatrix*a;
        #include <logdepthbuf_vertex>
      }`,
      fragmentShader:`#include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 n,p,v;uniform vec3 dye;uniform float finish;
      void main(){
        #include <logdepthbuf_fragment>
        vec3 N=normalize(n),V=normalize(v),L=normalize(vec3(-.59,.82,.63));
        float a=smoothstep(-.84,1.,dot(N,L));
        float edge=pow(1.-max(0.,dot(N,V)),3.);
        float rim=pow(max(dot(N,normalize(vec3(.84,.6,-.23))),0.),4.);
        float spec=pow(max(0.,dot(normalize(V+L),N)),finish==1.?38.:12.);
        vec3 col=dye*mix(vec3(.32,.26,.43),vec3(1.22,1.13,1.07),a);
        col+=vec3(.99,.81,.74)*spec*(finish==1.?.36:.023);
        col+=vec3(1.,.78,.59)*rim*.26+vec3(.6,.76,1.)*edge*.092;
        if(finish==6.){
          float weave=sin(1270.*(p.x+p.y))*cos(900.*(p.y-p.x));
          float grain=fract(sin(dot(floor(p*970.),vec3(12.79,78.23,37.71)))*43758.32);
          col=col*(.76+.29*grain+.115*weave)+vec3(.055,.066,.085)*edge;
        }
        if(finish==7.){
          col*=.42+.64*smoothstep(-.1,.8,N.y);
          col+=vec3(.36,.65,.98)*smoothstep(.5,.58,N.y)*.32;
          col+=vec3(.9,.96,1.)*pow(max(0.,dot(normalize(vec3(-.4,.46,1.)),N)),60.);
        }
        if(finish==10.||finish==8.){
          float lid=length(vec2((abs(p.x)-.068)/.044,(p.y+.005)/.042));
          col*=1.-vec3(.18,.24,.26)*smoothstep(.64,1.04,lid);
          col*=1.-.18*smoothstep(.005,.04,p.y);
        }
        if(finish==8.){
          col*=.38+1.22*smoothstep(-.015,.026,-p.y);
          col+=vec3(.06,.15,.16)*smoothstep(.006,.032,-p.y);
        }
        if(finish==2.){
          float grain=fract(sin(dot(floor(p*265.),vec3(12.79,78.23,37.71)))*43758.32);
          col*=.955+.09*grain;
        }
        if(finish==4.){
          float blush=1.-smoothstep(.0,.063,length((abs(p.xy)-vec2(.106,.056))*vec2(1.,1.4)));
          col=mix(col,col*vec3(1.12,.57,.59),blush*step(.08,p.z)*step(p.y,0.)*.72);
          col+=dye*vec3(.16,.06,.025)*(1.-a);
          float front=smoothstep(.055,.12,p.z);
          col*=1.-.28*smoothstep(.044,.132,p.y)*front;
          float nose=1.-smoothstep(.004,.027,length(vec2(p.x,(p.y+.049)*1.42)));
          col=mix(col,col*vec3(1.18,.48,.48),nose*front*.88);
          col+=vec3(.07,.032,.02)*nose*front*spec;
          float k=p.x/.061;
          float mouth=length(vec2(k,(p.y+.105-.016*k*k)/.029));
          col*=1.-vec3(.25,.42,.38)*(1.-smoothstep(.88,1.26,mouth))*front;
          vec2 uv=vec2(abs(p.x),p.y);
          float eyeShade=1.-smoothstep(.042,.061,length((uv-vec2(.068,-.003))*vec2(.9,1.)));
          float noseShade=1.-smoothstep(.004,.034,length((uv-vec2(0.,-.06))*vec2(.85,1.5)));
          col*=1.-vec3(.22,.29,.27)*max(eyeShade,noseShade)*step(.07,p.z);
          col+=vec3(.083,.022,.01)*blush*step(.08,p.z)*step(p.y,0.);
          col+=vec3(.1,.046,.027)*pow(max(0.,dot(N,normalize(vec3(.77,.4,-.3)))),3.);
        }
        if(finish==9.){
          float grain=fract(sin(dot(floor(p*940.),vec3(12.79,78.23,37.71)))*43758.32);
          col*=.94+.12*grain;
          col*=.72+.28*smoothstep(-.12,.16,p.y);
          col+=vec3(.095,.064,.042)*spec+vec3(.14,.10,.08)*rim;
        }
        if(finish==5.){
          float grain=fract(sin(dot(floor(p*1250.),vec3(12.79,78.23,37.71)))*43758.32);
          float fibers=sin(2130.*p.x+21.*sin(113.*p.y+16.*p.z)+7.*sin(137.*p.z));
          col*=.8+.38*grain+.077*fibers;
          col+=dye*.16*edge;
        }
        // Broad light on the garden and a cool sky bounce under clouds.
        // Omit the high-frequency fleece used for small toy accessories.
        if(finish==11.){
          col=dye*mix(vec3(.48,.65,.87),vec3(1.18,1.05,.95),a);
          col+=vec3(.72,.85,1.)*(.021*edge+.016*rim);
        }
        if(finish==12.){
          float sky=smoothstep(-.92,.71,.64*N.y+.36*dot(N,L));
          col=dye*mix(vec3(.706,.798,.974),vec3(1.,.996,.983),sky);
        }
        if(finish==3.)col=dye;
        gl_FragColor=vec4(col,1.);
        #include <encodings_fragment>
      }`
    });paints.set(key,m);
  }
  return paints.get(key);
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g;
}
function mesh(g,geo,c,x,y,z,finish){
  const o=new T.Mesh(geo,paint(c,finish));o.position.set(x,y,z);g.add(o);return o;
}
function oval(g,c,x,y,z,w,h,d,f=0,rz=0){
  const o=mesh(g,Math.max(w,h,d)<.105?bead:globe,c,x,y,z,f);o.scale.set(w,h,d);o.rotation.z=rz;return o;
}
function lathe(g,c,profile,depth=1,f=2){
  const geo=cached('l'+profile,()=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40));
  const o=mesh(g,geo,c,0,0,0,f);o.scale.z=depth;return o;
}
function cord(g,c,r,points,f=0){
  const geo=cached('t'+r+','+points,()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),20,r,9,false));
  return mesh(g,geo,c,0,0,0,f);
}
function hoop(g,c,x,y,z,r,t,depth=1){
  const o=mesh(g,cached('r'+r+','+t,()=>new T.TorusGeometry(r,t,10,40)),c,x,y,z,0);
  o.rotation.x=pi/2;o.scale.y=depth;return o;
}
const milk='#fff6e6',ink='#302035',gold='#ffb525',denim='#334570',coral='#ff514e';
function flower(g,x,y,z,s){
  const a=group(g,x,y,z);a.scale.setScalar(s);
  for(let i=0;i<5;i++){
    const t=i*2*pi/5;oval(a,milk,Math.sin(t)*.056,Math.cos(t)*.056,0,.033,.052,.024,2,-t);
  }
  oval(a,gold,0,0,.023,.043,.043,.024,1);return a;
}
function head(parent,h){
  const skin=tones[h.skin],hc=hair[h.hair],g=group(parent,0,1.86,0);
  const shape=cached('cheeks',()=>{
    const geo=new T.SphereGeometry(1,56,42),a=geo.attributes.position;
    for(let i=0;i<a.count;i++){
      const y=a.getY(i),w=1+.078*Math.exp(-((y+.37)**2)/.092);
      a.setXYZ(i,a.getX(i)*w,y,a.getZ(i)*w);
    }geo.computeVertexNormals();return geo;
  });
  mesh(g,shape,skin,0,0,0,0).scale.set(.565,.548,.531);
  const lids=[];
  for(const s of [-1,1]){
    oval(g,skin,s*.549,-.068,-.01,.099,.131,.087);
    oval(g,'#c36a58',s*.59,-.069,.064,.045,.071,.021);
    const e=group(g,s*.205,-.089,.512);e.rotation.y=s*.31;lids.push(e);
    oval(e,'#321b2d',0,0,0,.073,.095,.036);
    oval(e,eyes[h.eye],0,-.007,.014,.064,.079,.032,1);
    oval(e,'#261629',0,.008,.036,.047,.062,.019);
    oval(e,'#fff9ec',-.019,.042,.055,.019,.021,.01,3);
    oval(e,'#ffe2bd',.027,-.033,.052,.009,.009,.005,3);
    cord(g,hc,.018,[[s*.137,.065,.512],[s*.209,.093,.493],[s*.274,.073,.456]]);
    const cheek=group(g,s*.332,-.199,.422);cheek.rotation.y=s*.59;cheek.rotation.x=.29;
    oval(cheek,['#ff9d89','#ff8970','#e87458','#c55d4e','#ae4d45','#914039'][h.skin],0,0,0,.086,.046,.018);
    if(h.face===1)for(const [x,y] of [[-.036,0],[.002,.022],[.034,-.007]])oval(cheek,'#994b39',x,y,.019,.0105,.011,.006);
  }
  oval(g,['#ffa98a','#ff9171','#e77e5e','#c86246','#9e4c35','#743831'][h.skin],0,-.18,.537,.055,.044,.046);
  if(h.face===2){
    oval(g,'#622539',0,-.287,.48,.093,.061,.022);
    oval(g,'#ff8780',0,-.315,.494,.058,.024,.008);
  }else cord(g,'#732f35',.0135,[[-.078,-.257,.497],[-.04,-.282,.494],[0,-.289,.49],[.04,-.282,.494],[.078,-.257,.497]]);
  if(h.cut!==5){
    oval(g,hc,0,.118,-.128,.605,.515,.536,2);
    for(const s of [-1,1])oval(g,hc,s*.514,.134,.118,.083,.221,.179,2,s*.12);
    if(h.cut===1){
      for(let i=0;i<15;i++){
        const a=i*2*pi/15;
        oval(g,hc,.49*Math.cos(a),.24+.056*Math.sin(a*4),.415*Math.sin(a),.166,.163,.15,2);
      }
      for(let i=0;i<9;i++)oval(g,hc,.32*Math.cos(i*.699),.491,.29*Math.sin(i*.699),.19,.175,.176,2);
    }else{
      for(const s of [-1,1]){
        const parted=h.cut===2||h.cut===4;
        oval(g,hc,s*(parted?.28:.27),.334,.295,.327,.218,.211,2,-s*.56);
      }
      if(h.cut===0||h.cut===3){
        oval(g,hc,-.1,.353,.413,.369,.157,.149,2,.34);
        oval(g,hc,.062,.48,.261,.37,.18,.235,2,.28);
      }
      if(h.cut===2){
        for(const s of [-1,1]){
          oval(g,hc,s*.503,.457,-.184,.253,.259,.249,2);
          oval(g,dyes[h.shirt],s*.445,.405,-.113,.196,.073,.183,2,-s*.75);
        }
      }
      if(h.cut===3){
        oval(g,hc,0,-.119,-.248,.631,.479,.407,2);
        for(const s of [-1,1])oval(g,hc,s*.501,-.034,.002,.111,.357,.258,2,s*.093);
      }
      if(h.cut===4)for(const s of [-1,1]){
        for(let i=0;i<5;i++)oval(g,hc,s*(.527-.022*i+.025*(i%2)),-.184-i*.126,-.08+i*.061,.127-.01*i,.12,.125-.009*i,2);
        oval(g,dyes[h.shirt],s*.441,-.722,.167,.084,.042,.079);
        oval(g,hc,s*.44,-.789,.173,.068,.071,.074,2);
      }
    }
  }
  if(h.extra===1){
    for(const s of [-1,1]){
      const frame=hoop(g,ink,s*.207,-.089,.567,.142,.018);frame.rotation.set(0,s*.24,0);
      cord(g,ink,.015,[[s*.34,-.071,.54],[s*.507,-.05,.32],[s*.59,.015,.01]]);
    }
    cord(g,ink,.018,[[-.07,-.083,.604],[0,-.062,.611],[.07,-.083,.604]]);
  }
  if(h.extra===2||h.extra===3){
    const cap=group(g,0,h.cut===5?-.104:.018,-.039);
    if(h.cut===1)cap.scale.set(1.075,1.04,1.06);cap.rotation.x=-.105;
    const c=h.extra===2?coral:dyes[h.shirt];
    lathe(cap,c,[[0,.24],[.598,.24],[.64,.28],[.634,.398],[.595,.51],[.489,.626],[.308,.72],[0,.754]],.964);
    if(h.extra===2){
      oval(cap,c,0,.268,.486,.472,.041,.376,0);
      oval(cap,milk,0,.754,0,.065,.038,.065);
      flower(cap,0,.447,.59,.99);
    }else{
      hoop(cap,c,0,.313,0,.596,.072,.966);
      oval(cap,milk,0,.812,0,.144,.138,.142,2);
    }
  }
  if(h.extra===4){
    hoop(g,denim,0,.088,-.028,.618,.047).rotation.set(0,0,0);
    for(const s of [-1,1]){
      oval(g,denim,s*.616,-.044,0,.094,.193,.173);
      oval(g,'#36c9bf',s*.675,-.044,0,.083,.172,.152,1);
      oval(g,milk,s*.743,-.044,0,.024,.081,.079);
    }
  }
  if(h.extra===5)for(let i=-3;i<=3;i++){
    const t=i*.327;flower(g,.544*Math.sin(t),.298+.046*Math.cos(t*2),.521*Math.cos(t),1.02).rotation.y=t;
  }
  return {g,lids};
}
function make(raw){
  const h=normalize(raw),root=group(null),body=group(root),skin=tones[h.skin],cloth=dyes[h.shirt],pant=dyes[h.pants];
  const {g:face,lids}=head(body,h);
  const limbs=[];
  oval(body,pant,0,.655,0,.283,.12,.191,2);
  oval(body,skin,0,1.316,0,.133,.157,.124);
  const knitted=h.look===0||h.look===3,long=h.look===0||h.look===3||h.look===5;
  lathe(body,cloth,[[0,.66],[.266,.66],[.318,.69],[.337,.766],[.312,1.13],[.298,1.182],[.235,1.242],[.13,1.29],[0,1.29]],.78);
  hoop(body,cloth,0,1.263,0,.151,.037,.86);
  hoop(body,cloth,0,.728,0,.312,.026,.78);
  if(h.look===0){
    oval(body,cloth,0,1.208,-.178,.382,.166,.203,2);
    for(const s of [-1,1])cord(body,milk,.013,[[s*.1,1.246,.138],[s*.085,1.15,.236],[s*.096,1.06,.24]]);
    oval(body,cloth,0,.841,.224,.188,.091,.039,2);
    flower(body,.174,1.071,.207,.655).rotation.y=.39;
  }else if(h.look===1){
    for(let i=0;i<4;i++)hoop(body,milk,0,.799+i*.105,0,.325-.007*i,.023,.78);
  }else if(h.look===2){
    lathe(body,pant,[[0,.59],[.289,.59],[.345,.696],[.343,.808],[.337,.833],[0,.833]],.79);
    oval(body,pant,0,.898,.236,.234,.173,.043,2);
    for(const s of [-1,1]){
      cord(body,pant,.045,[[s*.158,.955,.23],[s*.18,1.19,.17],[s*.18,1.251,0],[s*.177,1.18,-.195],[s*.178,.78,-.2]],2);
      oval(body,gold,s*.158,.99,.275,.03,.03,.018,1);
    }
    flower(body,0,.898,.281,.65);
  }else if(h.look===3){
    lathe(body,cloth,[[0,.457],[.409,.457],[.447,.49],[.433,.551],[.311,.935],[0,.94]],.87);
    hoop(body,milk,0,.533,0,.435,.026,.87);
    flower(body,0,1.069,.249,.92);
  }else if(h.look===4){
    flower(body,0,.995,.25,1.39);
  }else{
    cord(body,milk,.019,[[0,.699,.263],[0,1.05,.256],[0,1.26,.143]]);
    for(const s of [-1,1])oval(body,milk,s*.19,.864,.209,.092,.068,.029,2,s*.13);
    hoop(body,pant,0,.702,0,.32,.036,.78);
  }
  const pack=group(body,0,1.002,-.241);
  oval(pack,pant,0,0,-.041,.271,.301,.155,2);
  oval(pack,cloth,0,-.085,-.159,.203,.132,.069,2);
  flower(pack,0,-.071,-.229,.73).rotation.y=pi;
  for(const s of [-1,1]){
    const hip=group(root,s*.145,.674,0),knee=group(hip,0,-.286,0),shoe=group(knee,0,-.285,0);
    oval(hip,pant,0,-.117,0,.139,.216,.145,2);
    oval(knee,long?pant:skin,0,-.099,0,.108,.183,.11,2);
    hoop(knee,long?pant:milk,0,-.17,0,.096,.023);
    oval(shoe,milk,0,-.04,.046,.131,.07,.206);
    oval(shoe,h.look===5?cloth:coral,0,.009,.041,.125,.093,.196,2);
    oval(shoe,milk,0,-.012,.149,.12,.071,.107);
    for(const z of [.059,.107])oval(shoe,milk,0,.092-(z-.05)*.44,z,.08,.012,.013);
    const shoulder=group(body,s*.3,1.146,0),elbow=group(shoulder,0,-.264,0);
    oval(shoulder,cloth,0,-.105,0,.121,.202,.134,2);
    oval(elbow,long?cloth:skin,0,-.052,0,.095,.179,.101,2);
    if(long)hoop(elbow,h.look===5?pant:cloth,0,-.164,0,.082,.022);
    oval(elbow,skin,0,-.248,.008,.091,.123,.096);
    oval(elbow,skin,-s*.061,-.232,.066,.042,.066,.044);
    limbs.push({s,hip,knee,shoe,shoulder,elbow});
  }
  const animate=(t,phase,walk,wave=0)=>{
    const bob=walk*.033*Math.sin(phase)**2,breath=.008*Math.sin(2.34*t)*(1-walk);
    body.position.y=bob+breath;body.rotation.y=-.103*Math.cos(phase)*walk;
    body.rotation.z=.014*Math.sin(t*1.58)+.026*walk*Math.sin(phase);
    face.rotation.y=.092*Math.sin(t*1.13)*(1-walk);face.rotation.z=.038*Math.sin(t*1.44)+wave*.104;
    face.rotation.x=-.035+.022*Math.sin(t*1.77);
    const blink=Math.max(.06,1-1.14*Math.pow(Math.max(0,Math.cos(1.67*t+2.57)),130));
    for(const e of lids)e.scale.y=blink;
    for(const {s,hip,knee,shoe,shoulder,elbow} of limbs){
      const a=(phase+(s===1?pi:0))%(pi*2),u=(a%pi)/pi;
      const swing=(a<pi?1-2*u:-Math.cos(u*pi))*walk,lift=Math.max(0,-Math.sin(a))*walk;
      // Solve the two joint leg to keep the stance foot on the floor.
      const z=.222*swing,dy=.55+bob-.118*lift-.041*walk;
      hip.position.y=.66+bob-.041*walk;
      const bend=Math.acos(Math.min(1,Math.hypot(dy,z)/.571));
      hip.rotation.x=-Math.atan2(z,dy)-bend;knee.rotation.x=2*bend;
      shoe.rotation.x=-hip.rotation.x-knee.rotation.x+.18*lift;
      shoulder.rotation.x=.57*swing-.085;shoulder.rotation.z=s*(.222+.037*Math.sin(t*2.21)+.055*walk);
      elbow.rotation.x=-.14-.24*walk;elbow.rotation.z=0;
      if(s===1){shoulder.rotation.z+=wave*1.82;elbow.rotation.z=wave*(.82+.43*Math.sin(t*11));}
    }
    body.position.y-=.041*walk;
  };
  animate(0,0,0);return {root,animate,face};
}
window.WhyoHero={version:typeof document==='undefined'?'test':new URL(document.currentScript.src).searchParams.get('v')||'quest',make,normalize,isAdrian,defaults,tones,hair,dyes,eyes,limits,group,oval,flower,paint,mesh,cord,hoop};
})(window.THREE);
