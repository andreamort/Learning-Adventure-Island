// The island picker borrows the live character and the studio renderer.
// Keep the aircraft separate so the pilot can sit in it in any outfit.
(function(T,H){
'use strict';
const {group,oval,mesh,cord}=H;
const red='#f83535',gold='#ffbb19',vanilla='#fff5da',navy='#29345a';
function airplane(){
 const sky=new T.Scene(),plane=group(sky,0,.91,0);
 const rotor=group(plane,0,0,1.104);
 // Turn the hull and its paint bands around the longitudinal axis.
 function shell(c,profile){
   const geometry=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),64);
   const part=mesh(plane,geometry,c,0,0,0,1);
   part.rotation.x=Math.PI/2;
   part.scale.z=.91;
   return part;
 }
 shell(gold,[[-1.43,0],[-1.42,.06],[-1.37,.115],[-1.27,.15],[-1.14,.16],[-.85,.215],[-.6,.315],
   [-.34,.426],[-.16,.486],[0,.522],[.18,.542],[.39,.534],[.61,.507],[.78,.461],[.89,.4],[.9,0]]);
 shell(vanilla,[[.474,.526],[.49,.53],[.654,.508],[.672,.493]]);
 shell(red,[[.617,.49],[.64,.51],[.67,.516],[.71,.515],[.825,.485],[.897,.451],[.948,.4],[.974,.332],[.973,.302],[.967,.292],[.95,0]]);
 shell(navy,[[.968,0],[.97,.303],[.986,.279],[.995,.25],[1,0]]);
 shell('#e9b17b',[[.99,.079],[1.102,.079],[1.108,0]]);
 // Leather coaming and a little raised seat behind the pilot.
 oval(plane,navy,0,.393,-.085,.498,.096,.52);
 oval(plane,'#9b4736',0,.426,-.082,.474,.088,.506);
 oval(plane,'#492e41',0,.456,-.08,.429,.069,.464);
 oval(plane,red,0,.392,-.48,.325,.217,.103);
 // Tapered airfoils with rounded tips and two painted racing stripes.
 const profiles=[[.21,.345],[.55,.367],[1.046,.338],[1.173,.322],[1.23,.313],[1.322,.294],[1.426,.264],[1.51,.214],[1.575,.137],[1.606,.078],[1.617,.025],[1.618,0]];
 for(const sign of [-1,1]){
   const wing=group(plane,0,-.086,.285);
   wing.rotation.z=sign*.091;
   const positions=[],index=[],sides=32;
   profiles.forEach(([r,width],row)=>{
     for(let i=0;i<sides;i++){
       const a=i*2*Math.PI/sides;
       positions.push(sign*r,width*.303*Math.sin(a),width*Math.cos(a)-.154*(r-.21));
       if(!row)continue;
       const u=(row-1)*sides+i,v=(row-1)*sides+(i+1)%sides;
       if(sign>0)index.push(u,u+sides,v,v,u+sides,v+sides);
       else index.push(u,v,u+sides,v,v+sides,u+sides);
     }
   });
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setIndex(index);geo.computeVertexNormals();
   const band=6*sides;
   for(const [a,b,c] of [[0,2,0],[2,3,1],[3,4,0],[4,5,1],[5,profiles.length-1,0]])
     geo.addGroup(a*band,(b-a)*band,c);
   wing.add(new T.Mesh(geo,[H.paint(red,1),H.paint(vanilla,1)]));
   oval(plane,red,sign*.37,.029,-1.17,.431,.052,.214,1).rotation.y=sign*.21;
   // Undercarriage, tyre, hubcap and axle pin.
   cord(plane,navy,.045,[[sign*.265,-.288,.427],[sign*.377,-.567,.4],[sign*.429,-.625,.4]]);
   oval(plane,navy,sign*.433,-.637,.398,.104,.182,.182);
   oval(plane,vanilla,sign*.513,-.637,.398,.037,.103,.103);
   oval(plane,gold,sign*.549,-.637,.398,.021,.056,.056,1);
   // Three small engine vents just behind the cowl.
   for(let j=0;j<3;j++)
     oval(plane,'#833d29',sign*(.515-.004*j),.144,.24+j*.082,.017,.07,.021,0).rotation.x=-.24;
   const blade=group(rotor);blade.rotation.z=sign*Math.PI/2;
   oval(blade,navy,0,.332,0,.108,.393,.048,1).rotation.y=.26;
   oval(blade,vanilla,0,.66,0,.061,.071,.03,1).rotation.y=.26;
 }
 oval(plane,red,0,.246,-1.182,.079,.379,.223,1).rotation.x=-.47;
 for(const s of [-1,1]){
   const badge=new T.Shape();
   for(let j=0;j<10;j++){
     const r=j%2 ? .054 : .116,a=j*Math.PI/5;
     badge[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
   }
   badge.closePath();
   mesh(plane,new T.ExtrudeGeometry(badge,{depth:.006,bevelThickness:.005,bevelSize:.008,bevelSegments:3}),
     vanilla,s*.073,.378,-1.226,0).rotation.y=s*Math.PI/2;
 }
 oval(rotor,gold,0,0,.046,.163,.163,.172,1);
 oval(rotor,'#ffc731',0,0,.196,.065,.065,.047,1);
 return {sky,plane,rotor};
}
H.airplane=airplane;
})(window.THREE,window.WhyoHero);
