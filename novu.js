/* Novu scroll-scrub scene adapted for Tech Kadak */
(function(){
'use strict';
var VIDEO='https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261107_145142_a39216fc-13cf-4ce3-baf8-d9bdbfd5f955.mp4';
var $=function(s){return document.querySelector(s)};
function setVW(){document.documentElement.style.setProperty('--vw',document.documentElement.clientWidth+'px')}
setVW();addEventListener('resize',setVW);
/* wordmark chars */
document.querySelectorAll('.wordmark .w').forEach(function(w){var t=w.textContent;w.textContent='';t.split('').forEach(function(c,i){var s=document.createElement('span');s.className='ch';s.textContent=c;s.style.animationDelay=(i*0.045)+'s';w.appendChild(s)})});
/* menu */
var mb=$('#nMenuBtn');
function closeMenu(){document.body.classList.remove('menu-open');if(mb)mb.setAttribute('aria-expanded','false')}
if(mb)mb.addEventListener('click',function(){var o=document.body.classList.toggle('menu-open');mb.setAttribute('aria-expanded',o)});
document.querySelectorAll('.nmenu a').forEach(function(a){a.addEventListener('click',closeMenu)});
addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();
 if(e.code==='Space'&&!/INPUT|TEXTAREA|BUTTON|A|SELECT/.test(document.activeElement.tagName)){e.preventDefault();nextStop()}});
/* lenis */
var lenis=null;
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var phone=matchMedia('(max-width: 900px)').matches;
if(!reduced)loadScript('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js').then(function(){if(window.Lenis){lenis=new Lenis({lerp:.09});(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now())}}).catch(function(){});
function scrollToY(y){if(lenis)lenis.scrollTo(y,{duration:1.6});else scrollTo({top:y,behavior:'smooth'})}
var stopIdx=0;
function stops(){var st=$('#walk'),pa=$('#partners');return[0,st?st.offsetTop+innerHeight*.02:innerHeight,st?st.offsetTop+innerHeight*1.35:innerHeight*2,pa?pa.offsetTop:document.body.scrollHeight]}
function nextStop(){var s=stops();stopIdx=(stopIdx+1)%s.length;var kb=$('#kadakbar');if(kb){kb.classList.add('hit');setTimeout(function(){kb.classList.remove('hit')},140)}scrollToY(s[stopIdx])}
var kb=$('#kadakbar');if(kb)kb.addEventListener('click',nextStop);
/* scene state */
var stage=$('#stage'),story=$('#walk'),partners=$('#partners'),canvas=$('#sceneCanvas'),ctx=canvas?canvas.getContext('2d'):null;
var frames={},edges={},bitmaps=new Map(),total=241,cur=0,target=0,lastKey='';
function onScroll(){
 document.body.classList.toggle('scrolled',scrollY>innerHeight*.35);
 if(partners)document.body.classList.toggle('at-end',partners.getBoundingClientRect().top<innerHeight*.55);
 if(story)document.body.classList.toggle('in-story',story.getBoundingClientRect().top<innerHeight*.5);
 var wm=$('.wordmark');if(wm)wm.style.transform='translateY('+(-40*Math.min(1,scrollY/innerHeight))+'px)';
 /* panels */
 if(story){var r=story.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
  var cl=function(v){return Math.min(1,Math.max(0,v))};
  var o1=cl((p-.08)/.08)*(1-cl((p-.42)/.08)),o2=cl((p-.55)/.08)*(1-cl((p-.92)/.08));
  var p1=$('.panel01'),p2=$('.panel02');
  if(p1){p1.style.opacity=o1;p1.style.transform='translateY('+((1-o1)*30)+'px)'}
  if(p2){p2.style.opacity=o2;p2.style.transform='translateY('+((1-o2)*30)+'px)'}
  var d=document.querySelectorAll('.dashes i b');
  if(d[0])d[0].style.transform='scaleX('+cl(p/.5)+')';
  if(d[1])d[1].style.transform='scaleX('+cl((p-.5)/.5)+')';
 }
 if(stage){var sr=stage.getBoundingClientRect(),P=Math.min(1,Math.max(0,-sr.top/(sr.height-innerHeight)));target=Math.min(1,P/.85)*(total-1)}
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
function sizeCanvas(){if(!canvas)return;var d=Math.min(devicePixelRatio||1,1.5);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;lastKey=''}
addEventListener('resize',sizeCanvas);
var decoding=0;
function ensureBitmap(i){if(i<0||i>=total||bitmaps.has(i)||!frames[i]||decoding>=8)return;decoding++;
 createImageBitmap(frames[i]).then(function(b){bitmaps.set(i,b);
  if(bitmaps.size>56){var k=bitmaps.keys().next().value;var old=bitmaps.get(k);bitmaps.delete(k);if(old.close)old.close()}
 }).catch(function(){}).finally(function(){decoding--})}
function nearest(i){for(var d=0;d<=12;d++){if(bitmaps.has(i-d))return i-d;if(bitmaps.has(i+d))return i+d}return -1}
function draw(){
 requestAnimationFrame(draw);if(!ctx||!document.body.classList.contains('scene-on'))return;
 var k=lenis?.6:.25;cur+=(target-cur)*k;if(Math.abs(target-cur)<.02)cur=target;
 var i=Math.floor(cur),frac=cur-i;
 for(var j=i-4;j<=Math.max(i,target)+14;j++)ensureBitmap(j);
 var key=i+'|'+frac.toFixed(2)+'|'+canvas.width;
 if(key===lastKey)return;
 var a=nearest(i);if(a<0)return;lastKey=key;
 var W=canvas.width,H=canvas.height,bm=bitmaps.get(a);
 var t=Math.min(1,Math.max(0,(cur/(total-1)-.35)/.55));t=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function rect(b){var s0=Math.max(W/b.width,Math.max(W*900/1440,H)/b.height),s1=H/b.height,s=s0+(s1-s0)*t;
  return{w:b.width*s,h:b.height*s,x:(W-b.width*s)/2,y:0}}
 var e=edges[a]||['#e9e6e1','#e9e6e1'];
 ctx.fillStyle=e[0];ctx.fillRect(0,0,W/2,H);ctx.fillStyle=e[1];ctx.fillRect(W/2,0,W/2,H);
 var r=rect(bm);ctx.globalAlpha=1;ctx.drawImage(bm,r.x,r.y,r.w,r.h);
 var nb=bitmaps.get(Math.min(total-1,a+1));
 if(nb&&frac>0){var r2=rect(nb);ctx.globalAlpha=frac;ctx.drawImage(nb,r2.x,r2.y,r2.w,r2.h);ctx.globalAlpha=1}
}
function storeFrame(i,blob,edge){frames[i]=blob;edges[i]=edge||['#e9e6e1','#e9e6e1'];
 if(i===0&&!document.body.classList.contains('scene-on')){sizeCanvas();ensureBitmap(0);
  requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.add('scene-on');onScroll()})})}}
/* fallback: hidden video + rVFC */
function fallback(){
 var v=document.createElement('video');v.src=VIDEO;v.muted=true;v.playsInline=true;v.playbackRate=.5;
 v.style.cssText='position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none';document.body.appendChild(v);
 var c=document.createElement('canvas');
 function cap(now,meta){var i=Math.round(meta.mediaTime*24);c.width=v.videoWidth;c.height=v.videoHeight;
  c.getContext('2d').drawImage(v,0,0);c.toBlob(function(b){if(b)storeFrame(i,b)},'image/jpeg',.88);
  if(!v.ended)v.requestVideoFrameCallback(cap)}
 if(v.requestVideoFrameCallback){v.requestVideoFrameCallback(cap);v.play().catch(function(){document.body.classList.add('still-mode')})}
 else document.body.classList.add('still-mode');
}
/* WebCodecs pipeline */
function pipeline(){
 loadScript('https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js').then(function(){
  var file=MP4Box.createFile(),chunks=[],fed=0,ended=false,decoder=null,waiting=0;
  var N=Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1)),workers=[];
  var wsrc='onmessage=async e=>{const{index,time,frame}=e.data;const c=new OffscreenCanvas(frame.displayWidth,frame.displayHeight);const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(frame,0,0);frame.close();const d=x.getImageData(0,0,c.width,1).data;const avg=o=>{let r=0,g=0,b=0;for(let i=0;i<4;i++){r+=d[o+i*4];g+=d[o+i*4+1];b+=d[o+i*4+2]}return`rgb(${r/4|0},${g/4|0},${b/4|0})`};const blob=await c.convertToBlob({type:"image/jpeg",quality:.88});postMessage({index,time,blob,edge:[avg(0),avg((c.width-4)*4)]})}';
  for(var w=0;w<N;w++){var wk=new Worker(URL.createObjectURL(new Blob([wsrc],{type:'text/javascript'})));
   wk.onmessage=function(e){waiting--;storeFrame(e.data.index,e.data.blob,e.data.edge);feed()};workers.push(wk)}
  var frameIdx=0;
  function feed(){if(!decoder)return;
   while(fed<chunks.length&&decoder.decodeQueueSize<4&&waiting<3){decoder.decode(chunks[fed++])}
   if(ended&&fed>=chunks.length&&!feed.flushed){feed.flushed=true;decoder.flush().catch(function(){})}}
  file.onError=function(){fallback()};
  file.onReady=function(info){var tr=info.videoTracks[0];total=tr.nb_samples;
   var trak=file.getTrackById(tr.id),desc;
   for(var i=0;i<trak.mdia.minf.stbl.stsd.entries.length;i++){var en=trak.mdia.minf.stbl.stsd.entries[i];
    if(en.avcC){var ds=new MP4Box.DataStream(undefined,0,MP4Box.DataStream.BIG_ENDIAN);en.avcC.write(ds);desc=new Uint8Array(ds.buffer,8)}}
   decoder=new VideoDecoder({output:function(f){waiting++;var idx=frameIdx++;workers[idx%N].postMessage({index:idx,time:f.timestamp,frame:f},[f])},
    error:function(){fallback()}});
   decoder.configure({codec:tr.codec,codedWidth:tr.video.width,codedHeight:tr.video.height,description:desc,hardwareAcceleration:'prefer-software'});
   decoder.addEventListener('dequeue',feed);
   file.setExtractionOptions(tr.id,null,{nbSamples:12});file.start()};
  file.onSamples=function(id,user,samples){samples.forEach(function(s){chunks.push(new EncodedVideoChunk({type:s.is_sync?'key':'delta',timestamp:s.cts*1e6/s.timescale,duration:s.duration*1e6/s.timescale,data:s.data}))});feed()};
  fetch(VIDEO).then(function(r){var reader=r.body.getReader(),off=0;
   (function pump(){reader.read().then(function(res){if(res.done){ended=true;file.flush();feed();return}
    var buf=res.value.buffer.slice(res.value.byteOffset,res.value.byteOffset+res.value.byteLength);
    buf.fileStart=off;off+=buf.byteLength;file.appendBuffer(buf);pump()}).catch(function(){fallback()})})()
  }).catch(function(){fallback()});
 }).catch(function(){fallback()});
}
if(phone||reduced){document.body.classList.add('still-mode')}
else if(window.VideoDecoder&&window.Worker&&window.OffscreenCanvas&&window.ReadableStream){pipeline();requestAnimationFrame(draw)}
else{fallback();requestAnimationFrame(draw)}
})();
