/* Sharp's Portfolio — script. Projects are loaded from config.json. */
{
/* Portfolio items live in config.json next to this file. */
let USERNAME='judgementchain.';
let ITEMS=[];
const TABS=[{id:'picks',label:'Personal Picks',star:1},{id:'scripting',label:'Scripting'},{id:'building',label:'Building'}];

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.getElementById('yr').textContent=new Date().getFullYear();

/* generated square covers */
function rnd(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function hash(t){let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))%2147483646;return h+1}
function genCover(it){
  const r=rnd(hash(it.title));let g='';
  if(it.cat==='scripting'){
    let y=56;while(y<370){const ind=Math.floor(r()*4)*22,w=40+r()*200;g+=`<rect x="${40+ind}" y="${y}" width="${w}" height="9" fill="#fff" opacity="${(.25+r()*.75).toFixed(2)}"/>`;if(r()>.6)g+=`<rect x="${50+ind+w}" y="${y}" width="${20+r()*60}" height="9" fill="none" stroke="#fff" opacity=".6"/>`;y+=20+Math.floor(r()*2)*10}
    g+=`<text x="350" y="300" text-anchor="end" font-family="Arial Black,Arial" font-size="72" fill="none" stroke="#fff" stroke-width="2">{ }</text>`;
  }else{
    const W=44,H=25;
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){const k=Math.floor(r()*r()*5);for(let z=0;z<=k;z++){const x=200+(i-j)*W/2*1.0,y=120+(i+j)*H/2-z*H;g+=cubeP(x,y,W,H,.15+z*.12)}}
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#000"/><g stroke="#fff" stroke-opacity=".08">${Array.from({length:10},(_,i)=>`<path d="M${i*40} 0V400M0 ${i*40}H400"/>`).join('')}</g>${g}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function cubeP(x,y,W,H,o){const w=W/2,h=H/2;return `<g stroke="#fff" stroke-width="1"><path d="M${x} ${y}l${w} ${h}l-${w} ${h}l-${w} -${h}z" fill="#fff" fill-opacity="${o.toFixed(2)}"/><path d="M${x-w} ${y+h}l${w} ${h}v${H}l-${w} -${h}z" fill="#000"/><path d="M${x+w} ${y+h}l-${w} ${h}v${H}l${w} -${h}z" fill="#fff" fill-opacity="${(o*.4).toFixed(2)}"/></g>`}
const ytId=u=>{u=String(u||'').trim();if(/^[\w-]{11}$/.test(u))return u;const m=u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);return m?m[1]:''};
const coverHTML=it=>it.cover?`<img src="${esc(it.cover)}" alt="" loading="lazy" draggable="false">`
  :it.yt?`<img src="https://img.youtube.com/vi/${it.yt}/hqdefault.jpg" alt="" loading="lazy" draggable="false">`
  :it.video?`<video muted playsinline preload="metadata" src="${esc(it.video)}#t=1"></video>`
  :`<img src="${genCover(it)}" alt="" draggable="false">`;
const posterOf=it=>it.cover||(it.yt?`https://img.youtube.com/vi/${it.yt}/hqdefault.jpg`:'');

/* Discord profile card (live presence through Lanyard: https://github.com/Phineas/lanyard) */
let DISCORD_ID='1528400076857151710';
const dc={av:$('#dcAv'),img:$('#dcImg'),name:$('#dcName'),user:$('#dcUser'),status:$('#dcStatus'),custom:$('#dcCustom'),acts:$('#dcActs'),live:$('#dcLive'),link:$('#dcLink')};
dc.img.addEventListener('error',()=>{const f=defaultAvatar();if(dc.img.src!==f)dc.img.src=f;else dc.img.style.visibility='hidden'});
const SL={online:'Online',idle:'Idle',dnd:'Do not disturb',offline:'Offline'};
let dcData=null,dcTick=null;
const fmt=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
function assetUrl(a,img){if(!img)return'';if(img.startsWith('mp:'))return'https://media.discordapp.net/'+img.slice(3);if(img.startsWith('spotify:'))return'https://i.scdn.co/image/'+img.slice(8);return a.application_id?`https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png`:''}
const VERB={0:'Playing',1:'Streaming',2:'Listening to',3:'Watching',5:'Competing in'};
function defaultAvatar(){try{return`https://cdn.discordapp.com/embed/avatars/${Number((BigInt(DISCORD_ID)>>22n)%6n)}.png`}catch(_){return'https://cdn.discordapp.com/embed/avatars/0.png'}}
function renderDc(d){
  dcData=d;const u=d?.discord_user||{};const s=d?.discord_status||'offline';
  dc.av.dataset.s=s;dc.status.textContent=SL[s]||'Offline';
  dc.name.textContent=u.global_name||u.display_name||u.username||'Sharp';
  dc.user.textContent=u.username||USERNAME;
  const src=u.avatar?`https://cdn.discordapp.com/avatars/${DISCORD_ID}/${u.avatar}.${u.avatar.startsWith('a_')?'gif':'png'}?size=256`:defaultAvatar();
  if(dc.img.getAttribute('src')!==src){dc.img.style.visibility='';dc.img.src=src}
  const acts=d?.activities||[];const cs=acts.find(a=>a.type===4);
  dc.custom.innerHTML='';
  if(cs){if(cs.emoji){if(cs.emoji.id){const i=new Image();i.alt='';i.src=`https://cdn.discordapp.com/emojis/${cs.emoji.id}.${cs.emoji.animated?'gif':'png'}?size=32`;dc.custom.append(i)}else dc.custom.append(cs.emoji.name+' ')}if(cs.state)dc.custom.append(cs.state)}
  let html='';
  const sp=d?.listening_to_spotify&&d.spotify;
  if(sp)html+=`<div class="act">${sp.album_art_url?`<img class="ic" alt="" src="${esc(sp.album_art_url)}">`:'<span class="ic"></span>'}<div><div class="k">Listening to Spotify</div><b>${esc(sp.song)}</b><span>${esc(sp.artist)}</span><div class="pb"><i data-ps="${+sp.timestamps?.start||0}" data-pe="${+sp.timestamps?.end||0}"></i></div><div class="pt"><span data-pc></span><span>${sp.timestamps?fmt(sp.timestamps.end-sp.timestamps.start):''}</span></div></div></div>`;
  acts.filter(a=>a.type!==4&&a.name!=='Spotify').slice(0,2).forEach(a=>{
    const img=assetUrl(a,a.assets?.large_image);
    html+=`<div class="act">${img?`<img class="ic" alt="" src="${esc(img)}">`:`<span class="ic"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><rect x="2" y="7" width="20" height="11"/><path d="M7 10v5M4.5 12.5h5M15 11h.01M18 14h.01"/></svg></span>`}<div><div class="k">${VERB[a.type]||'Playing'}</div><b>${esc(a.name)}</b>${a.details?`<span>${esc(a.details)}</span>`:''}${a.state?`<span>${esc(a.state)}</span>`:''}${a.timestamps?.start?`<span data-el="${+a.timestamps.start}"></span>`:''}</div></div>`});
  dc.acts.innerHTML=html;tickDc();
}
function tickDc(){const now=Date.now();
  dc.acts.querySelectorAll('[data-el]').forEach(e=>e.textContent=fmt(now-e.dataset.el)+' elapsed');
  dc.acts.querySelectorAll('[data-ps]').forEach(e=>{const s=+e.dataset.ps,en=+e.dataset.pe;if(!s||!en)return;e.style.width=Math.min(100,(now-s)/(en-s)*100)+'%';const c=e.closest('.act').querySelector('[data-pc]');if(c)c.textContent=fmt(Math.min(now-s,en-s))})}
function startDiscord(){
  dc.link.href='https://discord.com/users/'+encodeURIComponent(DISCORD_ID);dc.user.textContent=USERNAME;dc.img.src=defaultAvatar();
  clearInterval(dcTick);dcTick=setInterval(tickDc,1000);
  const fail=()=>{dc.live.textContent='Offline';if(!dcData)console.warn('Discord status unavailable. Make sure your account has joined the Lanyard Discord server (discord.gg/lanyard).')};
  const poll=()=>fetch('https://api.lanyard.rest/v1/users/'+DISCORD_ID).then(r=>r.json()).then(j=>{if(j.success){renderDc(j.data);dc.live.textContent='Live'}else fail()}).catch(fail);
  poll();
  let hb=null,tries=0;
  const connect=()=>{let ws;try{ws=new WebSocket('wss://api.lanyard.rest/socket')}catch(_){setInterval(poll,30000);return}
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
      if(m.op===1){clearInterval(hb);hb=setInterval(()=>ws.readyState===1&&ws.send('{"op":3}'),m.d.heartbeat_interval);ws.send(JSON.stringify({op:2,d:{subscribe_to_id:DISCORD_ID}}))}
      else if(m.op===0&&(m.t==='INIT_STATE'||m.t==='PRESENCE_UPDATE')&&m.d){tries=0;renderDc(m.d);dc.live.textContent='Live'}};
    ws.onclose=()=>{clearInterval(hb);if(++tries>5){setInterval(poll,30000);return}setTimeout(connect,4000*tries)}};
  connect();
}

/* tabs + cards */
const sb=$('#sb');let thumbW=40;
const tabsEl=$('#tabs'),ind=$('#ind'),track=$('#track'),pg=$('#pg');
let cur='picks',shown=[],emptyMsg='Loading projects…';
const listFor=id=>id==='picks'?ITEMS.filter(i=>i.pick):ITEMS.filter(i=>i.cat===id);
tabsEl.insertAdjacentHTML('beforeend',TABS.map(t=>`<button class="tab" role="tab" id="t-${t.id}" data-id="${t.id}" aria-selected="${t.id===cur}" tabindex="${t.id===cur?0:-1}"><span>${t.star?'<span class="st">★</span> ':''}${esc(t.label)}</span><span class="n"></span></button>`).join(''));
const tabBtns=[...tabsEl.querySelectorAll('.tab')];
const counts=()=>tabBtns.forEach(b=>b.querySelector('.n').textContent=listFor(b.dataset.id).length);
function render(){
  shown=listFor(cur);
  track.setAttribute('aria-labelledby','t-'+cur);
  track.innerHTML=shown.length?shown.map((it,n)=>`<button class="card" type="button" data-i="${n}" style="animation-delay:${n*.07}s">
    <div class="cov">${coverHTML(it)}<span class="tag">${it.cat==='scripting'?'Scripting':'Building'}</span><span class="play"><svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg></span></div>
    <div class="meta"><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p></div></button>`).join(''):`<div class="empty">${esc(emptyMsg)}</div>`;
  track.scrollLeft=0;upd();
}
function select(id,focus){
  if(id===cur&&track.children.length)return;cur=id;
  tabBtns.forEach((b,i)=>{const on=b.dataset.id===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on){ind.style.transform=`translateX(${i*100}%)`;if(focus)b.focus()}});
  render();
}
tabsEl.addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)select(b.dataset.id)});
tabsEl.addEventListener('keydown',e=>{const i=tabBtns.findIndex(b=>b.dataset.id===cur);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(tabBtns[(i+(e.key==='ArrowRight'?1:-1)+3)%3].dataset.id,true)}});
render();
fetch('config.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(cfg=>{
  if(cfg.discordUsername)USERNAME=String(cfg.discordUsername);
  if(/^\d{15,22}$/.test(String(cfg.discordUserId||'')))DISCORD_ID=String(cfg.discordUserId);
  document.querySelectorAll('.contact code').forEach(c=>c.textContent=USERNAME);
  ITEMS=(cfg.items||[]).filter(x=>x&&x.title).map(x=>{const v=String(x.video||'').trim();const cat=String(x.category||'').toLowerCase().startsWith('build')?'building':'scripting';
    const gl=String(x.gameLink||'').trim();
    return{title:String(x.title),desc:String(x.description||''),cat,pick:!!x.personalPick,game:/^https?:\/\//i.test(gl)?gl:'',cover:String(x.cover||'').trim(),yt:ytId(v),video:ytId(v)?'':v}});
  emptyMsg='Nothing here yet.';
}).catch(()=>{emptyMsg='Couldn\u2019t load config.json. Open the site from a web server (for example VS Code Live Server), not by double-clicking the file.'}).finally(()=>{counts();render();startDiscord()});

/* scroller */
const step=()=>{const c=track.querySelector('.card');return c?c.getBoundingClientRect().width+16:300};
function upd(){const max=track.scrollWidth-track.clientWidth,W=sb.clientWidth;
  thumbW=max<=0?W:Math.max(48,W*track.clientWidth/track.scrollWidth);
  const p=max<=0?0:Math.min(1,Math.max(0,track.scrollLeft/max));
  pg.style.width=thumbW+'px';pg.style.transform=`translateX(${(W-thumbW)*p}px)`;
  sb.classList.toggle('none',max<=0);sb.setAttribute('aria-valuenow',Math.round(p*100));
  $('#prev').disabled=track.scrollLeft<=2;$('#next').disabled=track.scrollLeft>=max-2}
/* draggable scrollbar */
let sbOff=null;
const sbTo=x=>{const r=sb.getBoundingClientRect(),max=track.scrollWidth-track.clientWidth,room=r.width-thumbW;if(room<=0)return;track.scrollLeft=Math.min(1,Math.max(0,(x-r.left-sbOff)/room))*max};
sb.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();const r=pg.getBoundingClientRect();
  sbOff=e.target===pg?e.clientX-r.left:thumbW/2;sb.setPointerCapture(e.pointerId);sb.classList.add('drag');track.classList.add('drag');sbTo(e.clientX)});
sb.addEventListener('pointermove',e=>{if(sbOff!==null)sbTo(e.clientX)});
const sbEnd=()=>{if(sbOff===null)return;sbOff=null;sb.classList.remove('drag');track.classList.remove('drag');const s=step(),max=track.scrollWidth-track.clientWidth;
  track.scrollTo({left:track.scrollLeft>=max-4?max:Math.round(track.scrollLeft/s)*s,behavior:'smooth'})};
sb.addEventListener('pointerup',sbEnd);sb.addEventListener('pointercancel',sbEnd);
sb.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1,PageDown:3,PageUp:-3}[e.key];if(k){e.preventDefault();track.scrollBy({left:k*step(),behavior:'smooth'})}
  if(e.key==='Home'){e.preventDefault();track.scrollTo({left:0,behavior:'smooth'})}if(e.key==='End'){e.preventDefault();track.scrollTo({left:track.scrollWidth,behavior:'smooth'})}});
track.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
$('#prev').onclick=()=>track.scrollBy({left:-step(),behavior:'smooth'});
$('#next').onclick=()=>track.scrollBy({left:step(),behavior:'smooth'});
track.addEventListener('keydown',e=>{if(e.target.closest('.card')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();track.scrollBy({left:e.key==='ArrowRight'?step():-step(),behavior:'smooth'})}});
let dn=null,moved=false;
track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;dn={x:e.clientX,s:track.scrollLeft};moved=false});
addEventListener('pointermove',e=>{if(!dn)return;const dx=e.clientX-dn.x;if(Math.abs(dx)>6){moved=true;track.classList.add('drag')}if(moved)track.scrollLeft=dn.s-dx});
addEventListener('pointerup',()=>{if(!dn)return;dn=null;if(moved){track.classList.remove('drag');const s=step();track.scrollTo({left:Math.round(track.scrollLeft/s)*s,behavior:'smooth'})}});
track.addEventListener('click',e=>{if(moved){moved=false;return}const c=e.target.closest('.card');if(c)openM(shown[+c.dataset.i],c)});

/* modal */
const modal=$('#modal'),mv=$('#mv');let last=null,tmr;
function openM(it,from){
  last=from;clearTimeout(tmr);
  $('#mt').textContent=it.title;$('#md').textContent=it.desc;$('#mk').textContent=(it.pick?'★ Personal pick · ':'')+(it.cat==='scripting'?'Scripting':'Building');
  if(it.yt)mv.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${it.yt}?autoplay=1&rel=0" title="${esc(it.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  else if(it.video){mv.innerHTML=`<video controls playsinline autoplay src="${esc(it.video)}" ${posterOf(it)?` poster="${esc(posterOf(it))}"`:''}></video>`}
  else mv.innerHTML=`<div class="nov" style="background-image:url('${(it.cover||genCover(it)).replace(/["'()\\\s]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0'))}')"><span>Video coming soon</span></div>`;
  const g=$('#mg');if(it.game){g.href=it.game;g.hidden=false}else{g.hidden=true;g.removeAttribute('href')}
  modal.classList.add('open');document.body.style.overflow='hidden';
  setTimeout(()=>modal.querySelector('.x').focus({preventScroll:true}),50);
}
function closeM(){if(!modal.classList.contains('open'))return;modal.classList.remove('open');document.body.style.overflow='';tmr=setTimeout(()=>mv.innerHTML='',600);last&&last.focus({preventScroll:true})}
modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeM()});
addEventListener('keydown',e=>{if(!modal.classList.contains('open'))return;if(e.key==='Escape')closeM();if(e.key==='Tab'){const f=[...modal.querySelectorAll('a[href]:not([hidden]),button,iframe,video')];const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});

/* copy + toast */
const toast=$('#toast'),tt=$('#tt');let th;
function showToast(msg){tt.textContent=msg;toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show');clearTimeout(th);th=setTimeout(()=>toast.classList.remove('show'),2800)}
function fallback(){const t=document.createElement('textarea');t.value=USERNAME;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}t.remove();return ok}
async function copy(){let ok=false;try{await navigator.clipboard.writeText(USERNAME);ok=true}catch(_){ok=fallback()}showToast(ok?'Discord username copied to clipboard':'Couldn’t copy. Username: '+USERNAME)}
document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',copy));

/* nav + reveal */
const nav=$('#nav');addEventListener('scroll',()=>nav.classList.toggle('sc',scrollY>10),{passive:true});
const io=new IntersectionObserver(es=>es.forEach((e,n)=>{if(e.isIntersecting){e.target.style.transitionDelay=(n*.08)+'s';e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
}

/* ===== Mouse interaction + extra motion ===== */
(()=>{
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement,lerp=(a,b,t)=>a+(b-a)*t;

/* scroll progress line */
const sp=document.getElementById('sp');
const onScroll=()=>{const m=root.scrollHeight-innerHeight;sp.style.scale=`${m>0?scrollY/m:0} 1`};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* heading text scramble when revealed */
const GL='ABCDEFGHJKLMNPQRSTUVWXYZ#%&*+/<>=';
const scramble=el=>{if(calm)return;const t=el.dataset.txt||(el.dataset.txt=el.textContent);let f=0;const total=t.length*2+10;
  const run=()=>{el.textContent=[...t].map((c,i)=>c===' '||f>i*2+8?c:GL[Math.random()*GL.length|0]).join('');if(++f<=total)requestAnimationFrame(run);else el.textContent=t};run()};
const sio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){scramble(e.target);sio.unobserve(e.target)}}),{threshold:.6});
document.querySelectorAll('[data-scr]').forEach(el=>sio.observe(el));

/* hero title: letters you can nudge */
document.querySelectorAll('.hero h1 b').forEach(b=>{const t=b.textContent;b.setAttribute('aria-label',t);b.innerHTML=[...t].map(c=>`<span class="ch" aria-hidden="true">${c}</span>`).join('')});

/* let entrance animations hand transform back to the tilt */
const dcEl=document.getElementById('dc');
dcEl.addEventListener('animationend',e=>{if(e.target===dcEl)dcEl.style.animation='none'});
document.getElementById('track').addEventListener('animationend',e=>{if(e.target.classList.contains('card'))e.target.style.animation='none'});

if(!fine||calm)return;

const cur=document.getElementById('cur'),curd=document.getElementById('curd');
const par=[[document.querySelector('.hero>div'),14],[dcEl,-22],[document.querySelector('.work .head'),8],[document.querySelector('.contact h2'),10]].filter(p=>p[0]);
par.forEach(([el])=>el.classList.add('par'));
let mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my,shown=false,raf=0;
const loop=()=>{cx=lerp(cx,mx,.18);cy=lerp(cy,my,.18);
  cur.style.transform=`translate3d(${cx}px,${cy}px,0)`;curd.style.transform=`translate3d(${mx}px,${my}px,0)`;
  raf=Math.abs(cx-mx)+Math.abs(cy-my)>.3?requestAnimationFrame(loop):0};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;
  if(!shown){shown=true;cx=mx;cy=my;document.body.classList.add('mouse')}
  root.style.setProperty('--mx',mx+'px');root.style.setProperty('--my',my+'px');
  const nx=mx/innerWidth-.5,ny=my/innerHeight-.5;
  root.style.setProperty('--gx',(-nx*18).toFixed(1)+'px');root.style.setProperty('--gy',(-ny*18).toFixed(1)+'px');
  par.forEach(([el,d])=>el.style.translate=`${(nx*d).toFixed(1)}px ${(ny*d).toFixed(1)}px`);
  if(!raf)raf=requestAnimationFrame(loop);
  const hot=e.target.closest('a,button,[role=tab],[role=scrollbar]');cur.classList.toggle('big',!!hot&&!e.target.closest('.card'));
},{passive:true});
document.addEventListener('mouseleave',()=>{shown=false;document.body.classList.remove('mouse')});
addEventListener('pointerdown',()=>cur.classList.add('down'));addEventListener('pointerup',()=>cur.classList.remove('down'));

/* tilt + spotlight */
const tilt=(el,max)=>{el.style.setProperty('--ry','0deg');
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty('--cx',x*100+'%');el.style.setProperty('--cy',y*100+'%');
    el.style.setProperty('--ry',((x-.5)*max).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*max).toFixed(2)+'deg')});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')})};
tilt(dcEl,6);
new MutationObserver(()=>document.querySelectorAll('.card:not([data-t])').forEach(c=>{c.dataset.t=1;tilt(c,12)})).observe(document.getElementById('track'),{childList:true});
document.querySelectorAll('.card').forEach(c=>{c.dataset.t=1;tilt(c,12)});

/* magnetic buttons */
const mag=el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.translate=`${((e.clientX-r.left)/r.width-.5)*r.width*.22}px ${((e.clientY-r.top)/r.height-.5)*r.height*.35}px`});
  el.addEventListener('pointerleave',()=>el.style.translate='')};
document.querySelectorAll('.blk,.arr,.brand,.x').forEach(mag);
})();
