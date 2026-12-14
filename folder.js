(()=>{
if(location.hash!=='#intro')try{if(sessionStorage.folder85)return}catch{}
const host=document.createElement('div'),root=host.attachShadow({mode:'closed'}),desktop=document.getElementById('desk');
const files=[['83_RECOVERY.zip','21:58','27,2 МБ'],['I_AM_WHO_I_AM.txt','22:41','253 байта'],['KEY.txt','22:19','72 байта'],['REC_006.zip','22:19','2,1 МБ'],['SESSION_KEY.txt','22:35','139 байт'],['SESSION.zip','22:36','157 КБ']];
const svg=(d,color='currentColor')=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="'+color+'"><path fill-rule="evenodd" d="'+d+'"/></svg>';
const group=svg('M8 5a4 4 0 1 0 .01 0M0 20v-2q0-4 8-4t8 4v2zm15-14a4 4 0 1 1 0 6q3-3 0-6m1 8q8 0 8 5v1h-6q1-4-2-6');
const doc=z=>svg('M5 2h10l5 5v13q0 2-2 2H5q-2 0-2-2V4q0-2 2-2M14 3v5h5z'+(z?'M8 3h3v3h3v3h-3v3h3v3h-3v4H8v-4h3v-3H8V9h3V6H8z':'M7 11h10v1H7zm0 3h10v1H7zm0 3h7v1H7z'),z?'#5f6368':'#4285f4');
root.innerHTML=`<style>
:host{position:fixed;inset:0;z-index:2147483647;background:#000;overflow:hidden;font:14px Arial,sans-serif;color:#202124}
*{box-sizing:border-box}
section{height:100%;background:#f8fafd;overflow:auto}
.top,.bar,.row,.views{display:flex;align-items:center}
.top{height:64px;padding:0 24px;gap:10px;font-size:22px;color:#444746}
.top svg{width:32px;height:32px;color:#5379a9}
main{background:white;border-radius:20px 20px 0 0;padding:0 20px;min-height:calc(100% - 64px)}
.bar{height:64px;font-size:24px}
.views{margin-left:auto;border:1px solid #747775;border-radius:24px;overflow:hidden}
.views svg{padding:6px 15px;width:50px;height:32px}
.views svg:first-child{background:#c2e7ff;border-right:1px solid #747775}
.row{height:48px;display:grid;grid-template-columns:44% 23% 19% 14%;border-bottom:1px solid #c4c7c5;padding-left:20px}
.row span{display:flex;align-items:center;gap:8px;white-space:nowrap;color:#444746}
.row span:first-child{color:#202124}
.row span:first-child svg:first-child{margin-right:10px}
.row span:first-child svg:last-child{width:15px}
.row b{font-weight:400}
.head{padding-left:7px;font-weight:500}
i{border-radius:50%;background:#c2e7ff;color:#004a77;font:20px/26px Arial;width:26px;text-align:center}
@media(max-width:940px){.row{grid-template-columns:54% 26% 20%}.row span:nth-child(2){display:none}}
@media(max-width:610px){main{padding:0 14px}.row{grid-template-columns:1fr auto;padding:0 4px;font-size:13px}.row span:nth-child(3){display:none}.row span:first-child svg:first-child{margin-right:1px}.top{padding:0 16px}.row{height:52px}}
.fault{color:#8e1515;text-shadow:2px 0 #72edd9}
.break .row:not(.head){animation:erase .38s steps(5) var(--delay) forwards}
.break{animation:drift .2s steps(3) 4}
.break:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 3px,#002b241a 3px 4px)}
@keyframes erase{40%{transform:translateX(-4%);text-shadow:6px 0 #e88686,-5px 0 cyan}75%{transform:translateX(12%) scaleY(.4)}100%{opacity:0}}
@keyframes drift{50%{transform:translateX(4px);clip-path:polygon(0 0,100% 0,100% 35%,0 35%,0 36%,100% 36%,100% 100%,0 100%)}}
@media(prefers-reduced-motion:reduce){.break,.break .row:not(.head){animation:none}.break .row{opacity:.3}}
</style><section>
<div class="top">${svg('M2 4h8l2 2h10v14H2zm2 6v8h16v-8z')}Архив</div>
<main><div class="bar"><div>8#</div><div class="views">${svg('M2 5h4v3H2zm6 0h14v3H8zM2 11h4v3H2zm6 0h14v3H8zM2 17h4v3H2zm6 0h14v3H8z')}${svg('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z')}</div></div>
<div class="row head"><span>Название <i>↑</i></span><span>Владелец</span><span>Изменено</span><span>Размер</span></div>
${files.map(([name,time,size],j)=>`<div class="row" style="--delay:${(5-j)*78}ms"><span>${doc(name.endsWith('zip'))}<b>${name}</b>${group}</span><span>${svg('M12 2a10 10 0 1 0 .01 0M12 4a8 8 0 1 0 .01 0M12 6a3 3 0 1 0 .01 0M6 17q6-8 12 0l-1 1q-5-6-10 0z')}Владелец скрыт</span><span>${time}</span><span>${size}</span></div>`).join('')}</main></section>`;
document.body.append(host);desktop.inert=true;
const title=document.title;document.title='8# — Архив';
const get=s=>root.querySelector(s);
const timers=[],at=(t,f)=>timers.push(setTimeout(f,t));
function skip(e){if(e.key==='Escape'){e.stopImmediatePropagation();finish()}}
function finish(){timers.forEach(clearTimeout);window.removeEventListener('keydown',skip,true);host.remove();desktop.inert=false;document.title=title;try{sessionStorage.folder85='1'}catch{}}
window.addEventListener('keydown',skip,true);
at(4700,()=>{get('.bar div').textContent='85';document.title='85 — Архив'});
at(5650,()=>{get('b').textContent='85_RECOVERY.zip';get('b').className='fault'});
at(6500,()=>get('section').className='break');
at(7320,()=>get('section').remove());
at(8000,finish);
})();
