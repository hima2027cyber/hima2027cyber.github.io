// splash screen + settings shared by the Shilla games
(()=>{
const load=k=>{try{return localStorage.getItem(k)!=="0"}catch(e){return true}},save=(k,v)=>{try{localStorage.setItem(k,v?"1":"0")}catch(e){}};
const name=location.pathname.split("/").pop().replace(".html",""),opt={sound:load("g_sound"),vib:load("g_vib")};
const how={bricks:"حرّك المضرب بصباعك وخلي الكورة تكسر كل الطوب. لو الكورة وقعت بتخسر روح.",
 stack:"حرّك القطع ولفّها بالزراير، وكمّل صفوف كاملة عشان تتمسح وتاخد نقط.",
 domino:"نزّل حجر رقمه زي طرف السلسلة. أول واحد يخلّص حجارته يكسب. للعب أونلاين اعمل أوضة وابعت الكود."}[name];
// sound goes through one gain node so it can be muted
let gains=[];const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(to,...a){if(to instanceof AudioDestinationNode){let m=this.context._m;if(!m){m=this.context._m=this.context.createGain();m.gain.value=opt.sound?1:0;connect.call(m,to);gains.push(m)}to=m}return connect.call(this,to,...a)};
if(navigator.vibrate){const v=navigator.vibrate.bind(navigator);navigator.vibrate=p=>opt.vib&&v(p)}
// single-player games freeze while the settings are open
let paused=false,held=[];const raf=window.requestAnimationFrame.bind(window);
if(name!=="domino")window.requestAnimationFrame=f=>paused?(held.push(f),0):raf(f);
const icon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I={play:"M7 5l12 7-12 7z",gear:"M12 9a3 3 0 100 6 3 3 0 000-6M10 3h4l.5 2.6 1.6.9 2.5-.9 2 3.4-2 1.800v2.400l2 1.800-2 3.4-2.500-.9-1.600.9-.5 2.600h-4l-.5-2.600-1.600-.9-2.500.9-2-3.400 2-1.800v-2.400L3.400 9l2-3.400 2.500.9 1.600-.9z",
 sound:"M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M19 6a8 8 0 010 12",vib:"M8 4h8v16H8zM4 9v6M20 9v6",help:"M9.500 9a2.500 2.500 0 115 0c0 2-2.500 2-2.500 4M12 17h.01",again:"M20 12a8 8 0 11-2.500-5.800M19 3v4h-4",exit:"M10 5H5v14h5M14 8l4 4-4 4M9 12h9"};
const css=document.createElement("style");css.textContent=`
header{padding-inline-end:52px!important}
#sg-gear{position:fixed;top:6px;left:8px;z-index:60;width:40px;height:40px;border-radius:50%;border:2px solid transparent;background:linear-gradient(#4a1d80,#2d0f57) padding-box,linear-gradient(135deg,#ffe08a,#c04fd6,#ffe08a) border-box;color:#ffe9b0;padding:7px;box-shadow:0 4px 12px #0008;transition:transform .35s}#sg-gear:active{transform:rotate(90deg)}
#sg-veil{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#0b0320b3;opacity:0;visibility:hidden;transition:.25s;direction:rtl;font-family:sans-serif}#sg-veil.on{opacity:1;visibility:visible}
#sg-box{width:min(86vw,320px);max-height:90vh;overflow:auto;border-radius:28px;padding:18px;color:#fff;background:linear-gradient(#3d146f,#1a0835) padding-box,linear-gradient(135deg,#ffe08a,#c04fd6,#ffe08a) border-box;border:2px solid transparent;transform:scale(.7) translateY(30px);transition:transform .3s cubic-bezier(.2,1.400,.4,1)}#sg-veil.on #sg-box{transform:none}
#sg-box h2{margin:0 0 12px;display:flex;justify-content:center;align-items:center;gap:8px;color:#ffe9b0;font-size:1.200rem}#sg-box button{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:11px;border:0;border-radius:16px;background:#ffffff17;color:#fff;font:700 1rem sans-serif}#sg-box svg{width:22px;height:22px;flex:none}#sg-box span{flex:1;text-align:start}#sg-box em{font-style:normal;font-size:.8rem;border-radius:20px;padding:2px 12px;background:#6b6385}#sg-box em.on{background:#1683ff}
#sg-box p{margin:8px 4px;line-height:1.700;font-size:.9rem}#sg-box button.main{background:linear-gradient(90deg,#8e1f9e,#d29a3a);justify-content:center}
#sg-splash{position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(#f6edff,#fff7ec);color:#4c0d8f;font-family:sans-serif;transition:opacity .4s}#sg-splash img{width:170px;animation:sg-in .7s ease-out}#sg-splash b{font-size:1.400rem}#sg-splash i{width:160px;height:6px;border-radius:9px;background:#e6d6fb;overflow:hidden}#sg-splash i:after{content:"";display:block;height:100%;background:linear-gradient(90deg,#4c0d8f,#d29a3a);animation:sg-load 1.400s ease forwards}
@keyframes sg-in{from{transform:scale(.7);opacity:0}}@keyframes sg-load{from{width:0}to{width:100%}}`;
if(name==="domino")css.textContent+="#sg-gear{left:auto;right:8px}";
document.head.append(css);
document.addEventListener("DOMContentLoaded",()=>{
  const el=(tag,id,html)=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;document.body.append(e);return e};
  const splash=el("div","sg-splash",`<img src="logo.webp" alt="شلة"><b>${document.title}</b><i></i>`);
  setTimeout(()=>{splash.style.opacity=0;setTimeout(()=>splash.remove(),450)},1500);
  const gear=el("button","sg-gear",icon(I.gear)),veil=el("div","sg-veil",'<div id="sg-box" role="dialog" aria-modal="true"></div>'),box=veil.firstChild;
  gear.setAttribute("aria-label","الإعدادات");
  const row=(i,t,fn,extra="",cls="")=>{const b=document.createElement("button");b.className=cls;b.innerHTML=icon(I[i])+`<span>${t}</span>`+extra;b.onclick=fn;box.append(b)};
  const sw=v=>`<em class="${v?"on":""}">${v?"شغال":"مقفول"}</em>`;
  const close=()=>{veil.classList.remove("on");paused=false;held.splice(0).forEach(raf)};
  const draw=help=>{box.innerHTML=`<h2>${icon(I.gear)} ${help?"طريقة اللعب":"الإعدادات"}</h2>`;
    if(help){box.insertAdjacentHTML("beforeend",`<p>${how||""}</p>`);return row("exit","رجوع",()=>draw(false))}
    row("sound","الصوت",()=>{save("g_sound",opt.sound=!opt.sound);gains.forEach(g=>g.gain.value=opt.sound?1:0);draw()},sw(opt.sound));
    row("vib","الاهتزاز",()=>{save("g_vib",opt.vib=!opt.vib);draw()},sw(opt.vib));
    row("help","طريقة اللعب",()=>draw(true));
    row("again",name==="domino"?"رجوع للقايمة":"ابدأ من جديد",()=>confirm("هتسيب اللعبة الحالية، متأكد؟")&&location.reload());
    row("exit","خروج من اللعبة",()=>parent.ShillaExit?.());
    row("play","كمّل اللعب",close,"","main")};
  gear.onclick=()=>{paused=true;draw();veil.classList.add("on")};
  veil.onclick=e=>e.target===veil&&close();
});
})();
