(()=>{
let scores={};
try{scores=JSON.parse(localStorage.getItem('lai_knowledge'))?.games||{}}catch{}
document.body.innerHTML='<div id="collection"><a class="action" href="HeartbeatTown.dc.html">← Heartbeat Town</a><h1>Heartbeat Arcade</h1><div id="gallery"></div></div>';
const colors=['#c2eeff','#ddd9ff','#ffcdd3','#ffdac2','#e8cdfd','#acede9','#fff0aa','#ffbbd2','#ffddba','#fcc7bf','#b1ebdc','#e1cbff'];
const adventure={page:'GreatFoodSlide',name:'The Great Food Slide',area:'Digestion',cover:'arcade/slide/cover.jpg'};
document.querySelector('#gallery').innerHTML=[adventure,...heartbeatCatalog].map((g,i)=>'<a style="--t:'+(i===0?'#ffe29b':colors[i-1])+'" href="'+g.page+'.dc.html"><img alt="" src="'+(g.cover||'arcade/art/cover-'+g.id+'.jpg')+'" width="480" height="324"><strong>'+g.name+'</strong><small>'+g.area+'</small>'+(scores[g.page]?'<b aria-label="Completed">✓</b>':'')+'</a>').join('');
})();
