/* MagnificationDock vanilla: spring magnification, transform-only, rAF */
(function(){var dock=document.querySelector('.tk-dock');if(!dock)return;
var items=[].slice.call(dock.querySelectorAll('a')),mouseX=Infinity,cur=items.map(function(){return 1}),vel=items.map(function(){return 0}),raf=0,centers=[];function measure(){centers=items.map(function(el){var r=el.getBoundingClientRect();return r.left+r.width/2;});}measure();addEventListener('resize',measure);
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(){var moving=false;
 items.forEach(function(el,i){var cx=centers[i];
  var d=Math.abs(mouseX-cx),t=reduced?1:1+0.6*Math.max(0,1-d/200);
  /* spring: stiffness 150 damping 12 mass .1 approx */
  vel[i]+=(t-cur[i])*0.18;vel[i]*=0.72;cur[i]+=vel[i];
  if(Math.abs(t-cur[i])>0.001||Math.abs(vel[i])>0.001)moving=true;
  el.style.transform='scale('+cur[i].toFixed(3)+') translateY('+(-(cur[i]-1)*14).toFixed(1)+'px)';});
 raf=moving?requestAnimationFrame(tick):0;}
function kick(){if(!raf)raf=requestAnimationFrame(tick);}
dock.addEventListener('pointermove',function(e){mouseX=e.clientX;kick();});
dock.addEventListener('pointerleave',function(){mouseX=Infinity;kick();});
dock.addEventListener('touchstart',function(e){mouseX=e.touches[0].clientX;kick();},{passive:true});
dock.addEventListener('touchend',function(){mouseX=Infinity;kick();});
})();
