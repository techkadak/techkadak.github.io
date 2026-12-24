/* Liquid Glass theme picker — persist choice */
(function(){
var THEMES=[["aurora","Aurora","linear-gradient(135deg,#7b2ff7,#00c6ff)"],
["sunset","Sunset","linear-gradient(135deg,#ff5a1f,#ff2e88)"],
["ocean","Ocean","linear-gradient(135deg,#0066ff,#00ffa3)"],
["emerald","Emerald","linear-gradient(135deg,#00b36b,#a6ff00)"],
["rose","Rose","linear-gradient(135deg,#ff2e88,#b06bff)"],
["midnight","Midnight","linear-gradient(135deg,#3a3f5c,#e8eaf2)"]];
var cur="aurora";try{cur=localStorage.getItem("tk-glass")||"aurora"}catch(e){}
if(!THEMES.some(function(t){return t[0]===cur}))cur="aurora";
function apply(name){cur=name;document.documentElement.setAttribute("data-glass",name);
try{localStorage.setItem("tk-glass",name)}catch(e){}
document.querySelectorAll(".gpicker button").forEach(function(b){
b.setAttribute("aria-pressed",b.dataset.glass===name?"true":"false")});
var l=document.querySelector(".glabel");if(l)l.textContent="🎨 "+name.charAt(0).toUpperCase()+name.slice(1)+" Glass";}
var aur=document.createElement("div");aur.className="aurora";aur.setAttribute("aria-hidden","true");
aur.innerHTML="<i></i><i></i><i></i>";document.body.prepend(aur);
var box=document.createElement("div");box.className="gpicker";box.setAttribute("role","group");
box.setAttribute("aria-label","Liquid glass theme chuno");
box.innerHTML='<span class="glabel"></span>'+THEMES.map(function(t){
return '<button type="button" data-glass="'+t[0]+'" title="'+t[1]+' Glass" aria-label="'+t[1]+' glass theme" style="background:'+t[2]+'"></button>'}).join("");
document.body.appendChild(box);
box.addEventListener("click",function(e){var b=e.target.closest("button[data-glass]");if(b)apply(b.dataset.glass)});
apply(cur);
})();
document.addEventListener("visibilitychange",function(){document.querySelectorAll(".aurora i").forEach(function(i){i.style.animationPlayState=document.hidden?"paused":""})});
