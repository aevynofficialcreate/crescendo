"use strict";
/* tutorial, background export + projects, feedback, Google sign-in */
(()=>{
const el=(tag,props,parent)=>{const n=Object.assign(document.createElement(tag),props);(parent||document.body).appendChild(n);return n};
el('style',{textContent:`body{padding-bottom:74px}#dock{position:fixed;left:0;right:0;bottom:0;z-index:15;display:flex;gap:8px;padding:8px 16px calc(8px + env(safe-area-inset-bottom));background:rgba(22,22,23,.92);backdrop-filter:blur(20px);border-top:1px solid #2c2c2e}#dock button{background:none;padding:10px}
.sheet{position:fixed;left:0;right:0;bottom:66px;z-index:16;max-height:72vh;overflow:auto;background:#161617;border-radius:24px 24px 0 0;padding:20px;display:none;flex-direction:column;gap:10px;box-shadow:0 -10px 40px #000}.sheet.on{display:flex;animation:up .35s cubic-bezier(.2,.7,.2,1)}@keyframes up{from{transform:translateY(40px);opacity:0}}
.sheet textarea{width:100%;min-height:80px;border:0;border-radius:12px;background:#2c2c2e;color:#fff;padding:12px;font:16px system-ui}
.meter{height:8px;border-radius:9px;background:#2c2c2e;overflow:hidden}.meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8a2a,#f45cf0,#3d9bff,#ff8a2a);background-size:200%;animation:flow 1.2s linear infinite;transition:width .3s}@keyframes flow{to{background-position:-200% 0}}
#cover{position:absolute;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0b0b0c;border-radius:28px;text-align:center;padding:16px}#cover b{font-size:40px;animation:spin 2s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
#tshade{position:fixed;z-index:30;border-radius:16px;box-shadow:0 0 0 200vmax rgba(0,0,0,.78),0 0 0 3px #0071e3;transition:all .45s;pointer-events:none}#tblock{position:fixed;inset:0;z-index:29}#tcard{position:fixed;left:16px;right:16px;z-index:32;background:#1c1c1e;border-radius:20px;padding:16px;max-width:440px;margin:auto}#tcard p{margin:6px 0 12px;color:#a1a1a6}
#finger{position:fixed;z-index:31;font-size:38px;transition:left .5s,top .5s,transform .2s;pointer-events:none}#fill{position:fixed;z-index:31;height:8px;background:#ffb43c;border-radius:9px;pointer-events:none;width:0}`},document.head);

/* ---------- projects (kept in this browser) ---------- */
let db=null;const open=indexedDB.open('crescendo',1);open.onupgradeneeded=()=>open.result.createObjectStore('v',{keyPath:'id'});open.onsuccess=()=>{db=open.result;list()};
const dock=el('div',{id:'dock'}),sheet=el('div',{className:'sheet'}),fb=el('div',{className:'sheet'});
const studioBtn=el('button',{textContent:'🎬 Studio'},dock),projBtn=el('button',{textContent:'🗂 Projects'},dock),helpBtn=el('button',{textContent:'❔ How to'},dock);
el('h3',{textContent:'Your projects',style:'margin:0'},sheet);const now=el('div',{},sheet),items=el('div',{},sheet);
studioBtn.onclick=()=>{sheet.classList.remove('on');fb.classList.remove('on');scrollTo({top:0,behavior:'smooth'})};
projBtn.onclick=()=>{fb.classList.remove('on');sheet.classList.toggle('on')};
function list(){if(!db)return;db.transaction('v').objectStore('v').getAll().onsuccess=e=>{items.textContent='';const all=e.target.result.reverse();if(!all.length)el('p',{textContent:'No videos yet.'},items);
 for(const v of all){const row=el('div',{style:'display:flex;gap:10px;align-items:center;padding:8px 0'},items);el('span',{textContent:v.name,style:'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},row);
  el('a',{textContent:'Download',href:URL.createObjectURL(v.blob),download:v.name,style:'color:#2997ff'},row);
  el('button',{textContent:'✕',style:'width:auto;padding:6px 10px',onclick:()=>{db.transaction('v','readwrite').objectStore('v').delete(v.id).onsuccess=list}},row)}}}

/* ---------- background export ---------- */
const cover=el('div',{id:'cover'});el('b',{textContent:'◎'},cover);el('div',{textContent:'Exporting in the background. Keep this page open.'},cover);const cm=el('div',{className:'meter',style:'width:80%'},cover),ci=el('i',{},cm);
const pm=el('div',{className:'meter'},now),pi=el('i',{},pm),pt=el('small',{},now);now.style.display='none';
const place=()=>{const r=cv.getBoundingClientRect();Object.assign(cover.style,{left:r.left+scrollX+'px',top:r.top+scrollY+'px',width:r.width+'px',height:r.height+'px'})};
new MutationObserver(()=>{const s=$('st').textContent,m=s.match(/(\d+)%/);if(m){ci.style.width=pi.style.width=m[1]+'%';pt.textContent=s}
 if(!busy&&cover.style.display==='flex'){cover.style.display=now.style.display='none';$('file').disabled=false;projBtn.textContent='🗂 Projects'}}).observe($('st'),{childList:true,characterData:true,subtree:true});
window.exportStarted=()=>{place();cover.style.display='flex';now.style.display='block';ci.style.width=pi.style.width='0';$('file').disabled=true;projBtn.textContent='⏳ Projects';sheet.classList.remove('on');fb.classList.add('on');
 try{Notification.permission==='default'&&Notification.requestPermission()}catch(e){}};
window.exportDone=(blob,name)=>{if(db){const tx=db.transaction('v','readwrite');tx.objectStore('v').put({id:Date.now(),name,blob});tx.oncomplete=list}
 projBtn.textContent='✅ Projects';try{new Notification('Your video is ready',{body:name})}catch(e){}record()};

/* ---------- feedback ---------- */
el('b',{textContent:'Your video is exporting. How was it?'},fb);const stars=el('div',{style:'display:flex;gap:6px'},fb);let rating=0;
for(let i=1;i<=5;i++)el('button',{textContent:'☆',style:'font-size:24px;padding:8px',onclick:()=>{rating=i;[...stars.children].forEach((b,j)=>b.textContent=j<i?'★':'☆')}},stars);
const text=el('textarea',{placeholder:'What should we improve? (optional)',maxLength:1000},fb);
const send=el('button',{textContent:'Send feedback',style:'background:#0071e3'},fb);el('button',{textContent:'Skip',style:'background:none;color:#86868b',onclick:()=>fb.classList.remove('on')},fb);
send.onclick=async()=>{if(!rating&&!text.value.trim())return;send.disabled=true;try{const r=await fetch('/api/feedback',{method:'POST',body:JSON.stringify({rating,text:text.value})});if(!r.ok)throw 0;send.textContent='Thank you ✓';setTimeout(()=>{fb.classList.remove('on');send.textContent='Send feedback';send.disabled=false;text.value=''},1200)}catch(e){send.textContent='Could not send. Try again';send.disabled=false}};

/* ---------- Google sign-in (switches on when the server has a client id) ---------- */
let cid='',token=null;
fetch('/api/config').then(r=>r.json()).then(c=>{if(!c.clientId)return;cid=c.clientId;window.hasAccounts=true;const box=el('div',{className:'group'});box.innerHTML='<h3>ACCOUNT</h3><div id="gbtn"></div>';$('save').parentNode.insertBefore(box,$('save'));
 el('script',{src:'https://accounts.google.com/gsi/client',onload:()=>{google.accounts.id.initialize({client_id:cid,auto_select:true,callback:r=>{token=r.credential;box.querySelector('h3').textContent='SIGNED IN ✓'}});google.accounts.id.renderButton($('gbtn'),{theme:'filled_black',shape:'pill',size:'large'})}})}).catch(()=>{});
const usage=commit=>fetch('/api/use',{method:'POST',body:JSON.stringify({token,commit})});
window.gateExport=async()=>{if(!cid)return true;if(!token){say('Sign in with Google first (above Export).');return false}
 try{const r=await usage(false);if(r.ok)return true;if(r.status===401)token=null;say(r.status===402?'Free limit: 3 videos a week. Pro is coming soon.':'Please sign in again.')}catch(e){say('No connection. Try again.')}return false};
function record(){if(cid&&token)usage(true).catch(()=>{})}

/* ---------- animated tutorial ---------- */
const STEPS=[['label[for=file]','Choose a song','Start here. Pick any song from your phone.'],['#drop','Hold to drop','Press on the beat and keep holding. The ball stays out until you let go.',1],['#bar','Time bar','Orange blocks are your drops, red is the finale. Tap or drag to jump.',2],['#final','Finale','Tap where the big ending should begin.'],['#undo','Undo','Made a mistake? Take it back.'],['#play','Play','Listen and check your timing.'],['#save','Export','Your video builds in the background. Find it in Projects.']];
let step=0,timers=[],nodes=null;
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function end(){timers.forEach(clearTimeout);timers=[];nodes?.forEach(n=>n.remove());nodes=null;try{localStorage.setItem('tut','1')}catch(e){}}
function show(){timers.forEach(clearTimeout);timers=[];const[sel,title,body,kind]=STEPS[step],t=document.querySelector(sel),[,shade,finger,card,fill]=nodes;
 t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();Object.assign(shade.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
 card.style.top=card.style.bottom='';card.style[r.top>innerHeight/2?'top':'bottom']='90px';
 card.innerHTML=`<b>${step+1}/${STEPS.length} · ${title}</b><p>${body}</p><div class="row"><button>Skip</button><button style="background:#0071e3">${step<STEPS.length-1?'Next':'Got it'}</button></div>`;
 const[skip,next]=card.querySelectorAll('button');skip.onclick=end;next.onclick=()=>++step<STEPS.length?show():end();
 const x=r.left+r.width/2-10,y=r.top+r.height/2;fill.style.transition='none';fill.style.width='0';
 const demo=()=>{finger.style.left=x+40+'px';finger.style.top=y+60+'px';finger.style.transform='none';
  later(()=>{finger.style.left=(kind===2?r.left+20:x)+'px';finger.style.top=y+'px'},300);
  later(()=>{finger.style.transform='scale(.75)';if(kind===1){Object.assign(fill.style,{left:r.left+'px',top:r.bottom+10+'px',transition:'width 1.6s linear',width:r.width+'px'})}if(kind===2)finger.style.left=r.right-40+'px'},900);
  later(()=>{finger.style.transform='none';fill.style.transition='none';fill.style.width='0'},2600);later(demo,3300)};demo()}
function tour(){end();sheet.classList.remove('on');step=0;nodes=[el('div',{id:'tblock'}),el('div',{id:'tshade'}),el('div',{id:'finger',textContent:'👆'}),el('div',{id:'tcard'}),el('div',{id:'fill'})];show()}
helpBtn.onclick=tour;try{if(!localStorage.getItem('tut'))setTimeout(tour,600)}catch(e){}
})();
