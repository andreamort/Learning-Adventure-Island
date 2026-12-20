window.HB={games:{}};
(()=>{
const ink='#382956',white='#fff9ed',gold='#ffbc32',red='#f25271',mint='#3bcbb9',blue='#5094df',violet='#8d6adf';
function paint(c){
 // A single premultiplied sprite sheet, rendered with the town lighting.
 function piece(index,x,y,w,h=w){
   if(!HB.pieces)return false;
   c.save();c.shadowOffsetY=h*.046;c.shadowBlur=h*.076;c.shadowColor='#66264e46';
   c.drawImage(HB.pieces,(index%5)*256,Math.floor(index/5)*256,256,256,x-w/2,y-h/2,w,h);
   c.restore();return true
 }
 function shape(fill,stroke,width){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width||3;c.strokeStyle=stroke;c.stroke()}}
 function oval(x,y,w,h,color,line,l){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);shape(color,line,l)}
 function rect(x,y,w,h,r,color,line,l){c.beginPath();c.roundRect(x,y,w,h,r);shape(color,line,l)}
 function path(p,color,width=4,fill){c.beginPath();c.moveTo(...p[0]);for(const v of p.slice(1))c[v.length===2?'lineTo':v.length===4?'quadraticCurveTo':'bezierCurveTo'](...v);shape(fill,color,width)}
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function text(str,x,y,size=22,color=ink){c.font='600 '+size+'px Fredoka, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)}
 function local(x,y,a,fn,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 function shadow(z=8){c.shadowOffsetY=z*.55;c.shadowBlur=z;c.shadowColor='#762e584a'}
 function pad(x,y,w,h,r,color,deep='#9c539e',d=6){if(HB.boardReady&&w>420)return;c.save();shadow(10);rect(x,y+d,w,h,r,deep);c.restore();rect(x,y,w,h,r,grad(y,h,'#fff',color,color), '#ffffff77',2)}
 function ball(x,y,r,color,shine=true){
   let g=c.createRadialGradient(x-r*.38,y-r*.53,r*.04,x-r*.17,y-r*.25,r*1.32);
   g.addColorStop(0,color);g.addColorStop(.6,color);g.addColorStop(1,'#754662');
   oval(x,y,r,r,g);
   let light=c.createRadialGradient(x-r*.39,y-r*.48,0,x-r*.26,y-r*.37,r);
   light.addColorStop(0,'#fff9eaaa');light.addColorStop(.48,'#fffcf22e');light.addColorStop(1,'#ffeddb00');
   oval(x,y,r,r,light);if(shine)oval(x-r*.36,y-r*.49,r*.16,r*.096,'#ffffffb0')
 }
 function face(x,y,r,open=false){
   for(let s of [-1,1]){oval(x+s*r*.44,y,r*.11,r*.145,ink);oval(x+s*r*.42-r*.025,y-r*.05,r*.04,r*.045,'white');oval(x+s*r*.62,y+r*.22,r*.16,r*.09,'#ff7687a8')}
   if(open)oval(x,y+r*.2,r*.16,r*.14,ink);else path([[x-r*.15,y+r*.15],[x,y+r*.37,x+r*.15,y+r*.15]],ink,Math.max(2,r*.076))
 }
 function star(x,y,r,color=gold,n=5){if(color===gold&&n===5&&piece(15,x,y,r*2.44))return;let p=[];for(let i=0;i<=2*n;i++){let a=Math.PI*i/n,t=i%2?r*.56:r;p.push([x+t*Math.sin(a),y-t*Math.cos(a)])}path(p,color,r*.19,color)}
 function mark(x,y,r,k,color=ink){
   if(k===0)oval(x,y,r,r,color);
   if(k===1)rect(x-r*.89,y-r*.89,r*1.78,r*1.78,r*.23,color);
   if(k===2)path([[x,y-r],[x+r,y+r*.79],[x-r,y+r*.79],[x,y-r]],color,r*.23,color);
   if(k===3)star(x,y,r,color)
 }
 function arrow(x,y,r,a=0,col=white){local(x,y,a,()=>{path([[-r,0],[r,0]],col,r*.39);path([[r*.25,-r*.7],[r,0],[r*.25,r*.7]],col,r*.39)})}
 function germ(x,y,r,col=blue,evil=false){
   if(piece(col==='#79bb74'?9:8,x,y,r*3.076))return;
   for(let i=0;i<9;i++)local(x,y,i*.698,()=>{path([[0,r*.75],[0,r*1.19]],col,r*.21);ball(0,r*1.15,r*.18,col)});
   ball(x,y,r,col);face(x,y-r*.17,r*.91,evil);
   if(evil)for(let s of [-1,1])path([[x+s*r*.65,y-r*.55],[x+s*r*.21,y-r*.28]],ink,r*.11)
 }
 return {c,piece,oval,rect,path,grad,text,local,shadow,pad,ball,face,star,mark,arrow,germ}
}
Object.assign(HB,{ink,white,gold,red,mint,blue,violet,paint,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),pick:a=>a[Math.floor(Math.random()*a.length)],dist:(x,y,u,v)=>Math.hypot(x-u,y-v)});
})();
