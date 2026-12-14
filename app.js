'use strict';
const $=s=>document.querySelector(s),desk=$('#desk'),menu=$('#menu'),base='b85.1',wins={},dirs={},dec=new TextDecoder(),enc=new TextEncoder();
let state={},z=5,active,hidden=false,here=0,timer,sound=false,ac;
try{state=JSON.parse(localStorage.getItem(base))||{}}catch{}
state.read??={};state.keys??={};
function save(){try{localStorage.setItem(base,JSON.stringify(state))}catch{notice('Сохранение недоступно в этом режиме')}}
function el(tag,cl='',txt=''){let e=document.createElement(tag);e.className=cl;e.textContent=txt;return e}
function btn(txt,fn,cl=''){let e=el('button',cl,txt);e.onclick=fn;return e}
const paths={
 folder:'M1 4h8l2 2h10v13H1z M2 9h20l-2 11H1z',
 disk:'M2 3h18l2 2v16H2z M6 3h11v7H6z M6 21v-8h12v8z M9 16h6',
 terminal:'M1 3h22v16H1z M6 7l4 4-4 4 M12 15h6 M8 22h8',
 file:'M4 1h10l6 6v16H4z M14 1v7h6 M7 12h10 M7 15h10 M7 18h6',
 movie:'M1 4h22v16H1z M5 4v16 M19 4v16 M10 9l5 3-5 3z M1 9h4M1 15h4M19 9h4M19 15h4',
 lock:'M4 10h16v12H4z M7 10V6l3-4h4l3 4v4 M12 14v4',
 eye:'M1 12l6-6h10l6 6-6 6H7z M9 9h6v6H9z',
 help:'M3 2h18v20H3z M8 9V6h8v5l-4 2v2 M12 17v2'};
function icon(k){let s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.innerHTML='<path fill="'+(k=='folder'?'#477e63':'#15362e')+'" stroke="currentColor" stroke-width="1.5" d="'+paths[k]+'"/>';return s}
function beep(freq=520){if(!sound)return;ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.type='square';g.gain.value=.025;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.1);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.12)}
function notice(msg,err=false){let t=$('#toast');t.hidden=false;t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200);if(err){beep(92);desk.classList.add('err');setTimeout(()=>desk.classList.remove('err'),470)}}
function focusW(w){if(!w)return;active=w;for(let s of Object.values(wins)){s.classList.toggle('active',s==w);s.task.classList.toggle('sel',s==w)}w.hidden=false;w.style.zIndex=++z}
function closeW(w,replace=false){if(!w)return;let reboot=w.reboot&&!replace&&!state.finished;w.querySelectorAll('audio,video').forEach(m=>m.pause());w.clean?.();w.remove();w.task.remove();delete wins[w.id];focusW(Object.values(wins).filter(x=>!x.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]);if(reboot)finish()}
function win(id,title,width,height,x=.23,y=.16){
 if(wins[id])closeW(wins[id],true);
 let w=wins[id]=el('section','window'),bar=el('div','bar'),body=el('div','body');w.id=id;w.body=body;
 Object.assign(w.style,{width:width+'px',height:height+'px',left:Math.max(4,Math.min(innerWidth*x,innerWidth-width-6))+'px',top:Math.max(4,Math.min(innerHeight*y,innerHeight-height-54))+'px'});
 w.task=btn(title,()=>active==w&&!w.hidden?w.hidden=true:focusW(w));$('#tasks').append(w.task);
 let max=()=>w.classList.toggle('max');bar.append(el('span','',title),btn('−',()=>w.hidden=true),btn('□',max),btn('×',()=>closeW(w)));bar.ondblclick=e=>{if(e.target.tagName!='BUTTON')max()};
 w.onpointerdown=()=>focusW(w);bar.onpointerdown=e=>{if(e.target.tagName=='BUTTON'||w.classList.contains('max'))return;let dx=e.clientX-w.offsetLeft,dy=e.clientY-w.offsetTop;bar.setPointerCapture(e.pointerId);bar.onpointermove=a=>{w.style.left=Math.max(0,Math.min(innerWidth-w.offsetWidth,a.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-95,a.clientY-dy))+'px'};bar.onlostpointercapture=()=>bar.onpointermove=null};
 w.append(bar,body);desk.append(w);focusW(w);return w
}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),pack=window.archive||{};
const chunks={"data/mos.mp4": 3, "data/14ec115527fad74d6f624ecb0d113651cad6.bin": 3, "data/lb2.mp4": 4};
async function getAsset(path,type){
 const files=chunks[path]?Array.from({length:chunks[path]},(_,i)=>path+'.'+i):[path];
 return new Blob(await Promise.all(files.map(async file=>{
  const response=await fetch(file);
  if(!response.ok)throw Error('Файл недоступен');
  return response.arrayBuffer()
 })),{type})
}
async function load(id,key,restore=false){
 if(dirs[id])return;
 let link=dirs[id-1]?.next,token=(id===0||id===6)?String(id):link[1],path='data/'+token+'.bin',raw;
 if(pack[path])raw=bytes(pack[path]);else{let res=await getAsset(path,'application/octet-stream');raw=new Uint8Array(await res.arrayBuffer())}
 if(link?.[2]&&id!==6){
 if(!crypto.subtle)throw Error('Для открытия нужен HTTPS или localhost');
 let api=crypto.subtle,material=restore?bytes(state.keys[id]):new Uint8Array(await api.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:raw.slice(0,16),iterations:175000},await api.importKey('raw',enc.encode(key),'PBKDF2',false,['deriveBits']),256));
 let aes=await api.importKey('raw',material,'AES-GCM',false,['decrypt']);
 try{raw=await api.decrypt({name:'AES-GCM',iv:raw.slice(16,28)},aes,raw.slice(28))}catch{throw Error('Неверный пароль')}
 state.keys[id]=btoa(String.fromCharCode(...material));save()
 }
 dirs[id]=JSON.parse(dec.decode(raw));if(id===5&&state.end)reveal()
}
const has=(i,n)=>state.read[i+'/'+n],visible=i=>dirs[i].files.filter(f=>hidden||(!f.hidden&&!f.n.startsWith('.')));
function ready(i){let a=dirs[i].files;return i!==3||has(i,a.at(-1).n)}
function goNext(i){
 if(!ready(i))return notice('Откройте I_AM_WHO_I_AM.txt');
 if(dirs[i+1])return browse(i+1);
 let [title,,locked]=dirs[i].next;
 async function enter(key){await load(i+1,key);if(i===2){notice('Сбой синхронизации часов  /  M-04',true);shift=7200000;setTimeout(()=>shift=0,7200)}beep();browse(i+1)}
 if(locked&&state.keys[i+1])return load(i+1,null,true).then(()=>browse(i+1)).catch(()=>{delete state.keys[i+1];save();goNext(i)});
 if(!locked)return enter('').catch(e=>notice(e.message,true));
 let w=win('auth','Доступ ограничен',400,260,.34,.29),form=el('form','form'),input=el('input'),error=el('div','alert'),submit=btn('Открыть');
 input.type='password';input.placeholder='Пароль архива';input.autocomplete='off';input.required=true;
 form.append('▣  '+title+'.zip',input,submit,error);w.body.append(form);input.focus();
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;error.textContent='Проверка…';try{await enter(input.value.trim());closeW(w)}catch(e){error.textContent=e.message;input.select();beep(94)}finally{submit.disabled=false}}
}
const labels={'GOOD_TIMES.png':'16.12.26','CALL_003.mp4':'00:29','47911.mp4':'The Lost Burger I','47913.mp4':'The Lost Burger II','47947.mp4':'The Lost Burger III','47898.mp4':'MOS MANIAK','47940.mp4':'CAMERA 01','LAST_RECORDING.mp4':'00:19'};
function browse(i){
 if(i===0&&missing)return notice('83_RECOVERY не найдена');
 if(!dirs[i])return;
 here=i;if(i<6){state.last=i;save()}
 let d=dirs[i],w=wins.explorer||win('explorer','Проводник',Math.min(525,innerWidth*.53),425,.145,.215);
 focusW(w);let body=w.body,path=el('div','path'),list=el('div','scroll'),status=el('div','status'),files=visible(i);
 let prev=btn('←',()=>i===8?main():browse(i-1));prev.disabled=i==0||i==6;
 if(i===0)path.append(btn('Удалить',eraseRecovery,'alert'));
 path.append(prev,el('code','','C:＼'+d.title),btn(hidden?'◉ Скрыть':'◎ Скрытые',toggle));
 let head=el('div','title');head.append('ИМЯ',el('span','','ТИП'));list.append(head);
 for(let f of files){
 let n=f.n,type=n.split('.').pop().toUpperCase(),row=btn('',()=>view(i,f),'row');
 row.append(icon(type=='MP4'?'movie':'file'),el('span',has(i,n)?'opened':'',n),el('small','',labels[n]||type));list.append(row)
 }
 if(d.next&&ready(i)){let lock=d.next[2]&&!dirs[i+1],row=btn('',()=>goNext(i),'row'+(lock?' lock':''));row.append(icon(lock?'lock':'folder'),el('span','',d.next[0]+'.zip'),el('small','',lock?'ПАРОЛЬ':'ОТКРЫТЬ'));list.append(row)}
 status.append(i>=6?'СПРАВОЧНЫЙ АРХИВ':'ЛОКАЛЬНЫЙ ДИСК  /  C:',el('span','',files.filter(f=>has(i,f.n)).length+' / '+files.length+' просмотрено'));
 body.replaceChildren(path,list,status)
}
function toggle(){hidden=!hidden;browse(here)}
function view(i,f){
 if(f.n==='POSTMORTEM.pdf'&&!has(5,'RECONSTRUCTION.pdf'))return notice('Сначала откройте RECONSTRUCTION.pdf');

 const n=f.n,t=n.split('.').pop(),first=!has(i,n);state.read[i+'/'+n]=1;save();let old=$('#explorer .scroll')?.scrollTop||0;browse(i);$('#explorer .scroll').scrollTop=old;
 if(n=='UNKNOWN.txt'&&first)notice('Конфликт версий  /  Файл восстановлен',true);
 let w=win('reader',n,Math.min(770,innerWidth*.83),Math.min(720,innerHeight*.79),.27,.09),actions=el('div','actions'),content=el('div','scroll'),data=f.b?bytes(f.b):null;
 let split=chunks[f.url];let url=split?'':pack[f.url]?URL.createObjectURL(new Blob([bytes(pack[f.url])],{type:'video/mp4'})):f.url||URL.createObjectURL(new Blob([data],{type:({txt:'text/plain',pdf:'application/pdf',mp4:'video/mp4',png:'image/png',mp3:'audio/mpeg'})[t]}));
 w.reboot=n==="POSTMORTEM.pdf";w.clean=()=>URL.revokeObjectURL(url);
 actions.append(btn('← Назад',()=>closeW(w),'box'));
 if(t=='txt'){
 let p=el('article','read'+(i===0||i>=6?' paper':''),dec.decode(data));content.append(p);
 if(n=='I_AM_WHO_I_AM.txt'){let link=el('a','box','Google Drive ↗');link.href=p.textContent.match(/https:\/\/\S+/)[0];link.target='_blank';link.rel='noreferrer';content.append(link,btn('Открыть IDENTITY.zip',()=>{closeW(w);goNext(i)},'box'))}
 }else if(t=='pdf'||t=='png'){
 actions.append(btn('Масштаб ±',()=>content.classList.toggle('zoom'),'box'));
 for(let src of f.pages||[null]){let pic=el('img','page');pic.src=src?'data:image/jpeg;base64,'+src:url;pic.alt=n;content.append(pic)}
 }else{
 content.className='media';let m=el(t=='mp3'?'audio':'video');m.controls=true;m.playsInline=true;if(!split)m.src=url;m.onerror=()=>notice('Ошибка воспроизведения. Скачайте файл.');
 content.append(m);if(i===5)m.onended=async()=>{
 if(state.end)return;
 state.end=true;save();reveal();
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
 if(wins.reader===w)closeW(w);
 blackout(2850,()=>browse(5))
};
 }
 let download=el('a','box','Скачать ↓');download.href=url;download.download=n;actions.append(download);w.body.append(actions,content);
 if(split){
  download.hidden=true;let msg=el('span','','Загрузка видео…');actions.append(msg);
  getAsset(f.url,'video/mp4').then(blob=>{
   if(!w.isConnected)return;
   url=URL.createObjectURL(blob);content.querySelector('video').src=url;download.href=url;download.hidden=false;msg.remove()
  }).catch(()=>msg.textContent='Ошибка загрузки. Откройте файл ещё раз.')
 }
 if(n==='MEMORIAL.png')memorial(w);
 if(labels[n])w.body.append(el('div','status',labels[n]));
}
async function archive(){try{await load(6);browse(6);if(state.keys[7])await load(7,null,true);if(here==6)browse(6)}catch(e){notice(e.message,true)}}
function main(){browse(state.last||0)}
function help(){let w=win('manual','Справка',525,410);w.body.append(el('div','scroll read',`Начните с 83_RECOVERY. Читайте сверху вниз. В конце списка находится следующий архив. Если окно маленькое, прокрутите список.

Пароли чувствительны к регистру. Подсказки лежат перед соответствующими архивами. Нажмите ← для возврата. Значок ✓ отмечает открытые файлы.

LOST_MEDIA — отдельная подборка из первого ARG. В ней есть спойлеры к первой истории.

«Скрытые» показывает дополнительные файлы. В терминале введите help. Прогресс хранится на этом устройстве. Сброс доступен в меню «Пуск».`))}
function terminal(){
 let w=win('terminal','Терминал',575,385,.24,.25),log=el('div','scroll term'),out=el('div'),form=el('form'),cmd=el('input');cmd.id='cmd';cmd.autocomplete='off';cmd.spellcheck=false;
 function print(s){out.textContent+=s+'\n';log.scrollTop=log.scrollHeight}
 print('СИСТЕМА 85   /   HELP — список команд\n');form.append('C:>',cmd);log.append(out,form);w.body.append(log);cmd.focus();log.onclick=()=>cmd.focus();
 let history=[],idx=0;cmd.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();idx=Math.min(history.length,Math.max(0,idx+(e.key=='ArrowUp'?-1:1)));cmd.value=history[idx]||''}};
 form.onsubmit=async e=>{e.preventDefault();let line=cmd.value.trim();cmd.value='';history.push(line);idx=history.length;print('> '+line);let [c,...args]=line.toLowerCase().split(/\s+/),a=args.join(' '),i=here,d=dirs[i],f=d?.files.find(x=>x.n.toLowerCase()==a);
 if(!d)return;
 if(i===0&&missing&&!['help','exit','cls','time'].includes(c))return print('83_RECOVERY не найдена');
 if(c.length===7 && crypto.subtle && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(c))),v=>v.toString(16).padStart(2,'0')).join('')==='74b31e9dd1979f33902bc2a42e3d4c66bead086e70101f7e407b1f70aa3dca3f')c='\0';
 switch(c){
 case 'del':case 'rm':case 'rmdir':if(a.replace(/\.zip$/,'')==='83_recovery')eraseRecovery();else print('Доступ запрещён');break;
 case '151':await redScreen(cmd,out,log);break;
 case '\0':print('Единственный и его собственность.\n\nА кому принадлежат твои воспоминания?');break;
 case 'time':if(!a)timeWindow();else if(!setTime(a))print('Формат ЧЧ:ММ');break;
 case 'help':print('dir [-a]    список файлов\ncd <архив>  открыть архив\ncd ..       назад\nopen <имя>  просмотр файла\ncat <имя>   текстовый файл\ndel <папка> удалить архив\ntime ЧЧ:ММ  игровые часы\npwd / date / whoami / cls / exit');break;
 case 'ls':case 'dir':print((a=='-a'?d.files:visible(i)).map(x=>x.n).concat(d.next&&ready(i)?[d.next[0]+'.zip']:[]).join('\n'));break;
 case 'pwd':print('C:/'+d.title);break;
 case 'date':print(new Date(Date.now()+shift+offset).toLocaleString('ru'));break;
 case 'whoami':print('БЕГЕМОТ 85');break;
 case 'cat':case 'type':if(f?.n.endsWith('.txt')){print(dec.decode(bytes(f.b)));state.read[i+'/'+f.n]=1;save();browse(i);focusW(w);cmd.focus()}else print('Текстовый файл не найден');break;
 case 'cd':case 'open':if(f)view(i,f);else if(a==='recycle'&&dirs[8])recycle();else if(a==='..'&&i===8)main();else if(a=='..'&&i!=0&&i!=6)browse(i-1);else if(a=='83_recovery')browse(0);else if(a=='lost_media')await archive();else if(d.next&&a.replace(/\.zip$/,'')==d.next[0].toLowerCase())goNext(i);else print('Путь не найден');break;
 case 'cls':case 'clear':out.textContent='';break;
 case 'exit':closeW(w);break;
 default:print('Неизвестная команда. Введите help.')
 }}
}
let missing=false,offset=0;
function eraseRecovery(){
 if(missing||!dirs[0])return;
 missing=true;state.deletions=(state.deletions||0)+1;save();
 if(here===0)closeW(wins.explorer);
 notice('83_RECOVERY удалена');
 setTimeout(()=>{
  missing=false;
  if(!wins.explorer||here===0)browse(0);
  notice(state.deletions>1?'пожалуйста перестань':'83_RECOVERY восстановлена',true)
 },5100)
}
function delay(ms){return new Promise(done=>setTimeout(done,ms))}
async function redScreen(cmd,out,log){
 if($('#signal'))return;
 const s=el('div');s.id='signal';document.body.append(s);cmd.disabled=true;
 await delay(1050);s.remove();
 for(const ch of 'ты уже помог мне достаточно\n'){
  if(!log.isConnected)return;
  out.textContent+=ch;log.scrollTop=log.scrollHeight;await delay(65)
 }
 cmd.disabled=false;cmd.focus()
}
let preload=new Image();preload.src='signal.jpg';
function recycle(){
 if(!dirs[8])return;
 browse(8)
}
function setTime(value){
 if(value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return false;
 let d=new Date();if(value)d.setHours(...value.split(':').map(Number),0,0);
 offset=value?d.getTime()-Date.now():0;shift=0;clock();
 if(value==='03:33'){
  if(!dirs[8]){
   let note=(n,t)=>({n,b:btoa(String.fromCharCode(...enc.encode(t)))});
   dirs[8]={title:'RECYCLE',files:[note('DELETE_LOG.txt',('85 удалил файл\n83 восстановил файл\n').repeat(3).trim()),note('PLEASE.txt','я не понимаю почему ты так сильно хочешь меня забыть')]};
   let r=btn('RECYCLE',recycle);r.prepend(icon('folder'));r.id='bin';$('.icons').append(r);
   menu.append(btn('RECYCLE',recycle))
  }
  recycle()
 }
 return true
}
function timeWindow(){
 const w=win('timewin','Игровые часы',365,260,.56,.4),form=el('form','form'),input=el('input');
 input.type='time';input.required=true;input.value=$('#clock').textContent;
 let reset=btn('Сбросить',()=>{setTime('');closeW(w)},'box');reset.type='button';
 form.append('Установить время',input,btn('Применить',null,'box'),' ',reset);
 form.onsubmit=e=>{e.preventDefault();closeW(w);setTime(input.value)};w.body.append(form)
}
function memorial(w){
 let ctx;
 try{ctx=ac??=new AudioContext();ctx.resume()}catch{return}
 let timeout,stopped=false,beats=[];
 function arm(){
  clearTimeout(timeout);
  if(stopped||document.hidden||active!==w||w.hidden)return;
  timeout=setTimeout(()=>{
   if(document.hidden||active!==w||w.hidden)return;
   stopped=true;
   for(let j=0;j<6;j++){
    const start=ctx.currentTime+j*1.05,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.frequency.setValueAtTime(165,start);osc.frequency.exponentialRampToValueAtTime(58,start+.25);
    gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.105,start+.022);gain.gain.exponentialRampToValueAtTime(.0001,start+.39);
    osc.connect(gain).connect(ctx.destination);osc.start(start);osc.stop(start+.4);beats.push(osc)
   }
  },27000)
 }
 const events=['pointerup','keydown','wheel','visibilitychange','touchend'];
 events.forEach(e=>document.addEventListener(e,arm,true));arm();
 const clean=w.clean;w.clean=()=>{clearTimeout(timeout);events.forEach(e=>document.removeEventListener(e,arm,true));beats.forEach(o=>o.stop());clean()}
}
if(state.finished){
 const p=$('#portrait');p.classList.add('returned');
 const photo=el('div','photo');photo.append(el('i'),el('i'));p.append(photo)
}

let shift=0;function clock(){$('#clock').textContent=new Date(Date.now()+shift+offset).toTimeString().slice(0,5)}clock();setInterval(clock,1000);
for(let [k,n,fn] of [['folder','Мои файлы',main],['disk','LOST_MEDIA',archive],['terminal','Терминал',terminal],['help','Справка',help]]){
 let b=btn('',fn);b.append(icon(k),n);$('.icons').append(b);menu.append(btn(n,fn))
}
menu.append(btn('Перейти в 83_RECOVERY',()=>browse(0)),btn('Эффект ЭЛТ  ☼',()=>desk.classList.toggle('crt')),btn('Сброс прогресса',()=>{if(confirm('Удалить прогресс на этом устройстве?')){try{localStorage.removeItem(base)}catch{}location.reload()}}));
$('#clock').onclick=timeWindow;$('#clock').title='Изменить время';
$('#start').onclick=()=>menu.hidden=!menu.hidden;document.addEventListener('click',e=>{if(!e.target.closest('#start'))menu.hidden=true});
$('#sound').onclick=e=>{sound=!sound;e.target.textContent=sound?'♪ +':'♪ ×';beep()};
document.onkeydown=e=>{if(desk.inert)return;if(e.key=='Escape'){if(!menu.hidden)menu.hidden=true;else if(active&&!active.hidden)closeW(active)}};
window.onresize=()=>{for(let w of Object.values(wins)){w.style.left=Math.max(0,Math.min(w.offsetLeft,innerWidth-w.offsetWidth))+'px';w.style.top=Math.max(0,Math.min(w.offsetTop,innerHeight-100))+'px'}};
function reveal(){
 let d=dirs[5];if(d.after){d.files.push(...d.after);delete d.after}
}
function blackout(ms,done,boot=false){
 let curtain=el('div','curtain');desk.inert=true;document.body.append(curtain);
 if(boot)setTimeout(()=>curtain.textContent='▥  СИСТЕМА 85   /   ПЕРЕЗАГРУЗКА…',1300);
 setTimeout(()=>{done();curtain.remove();desk.inert=false},ms)
}
function finish(){
 state.finished=true;save();
 blackout(3400,()=>{
  for(let w of Object.values(wins))closeW(w,true);
  menu.hidden=true;$('#toast').hidden=true;
  let end=el('div','ending'),note=btn('',()=>{
   let w=win('note','83.txt',475,240,.29,.26);
   w.body.append(el('article','read',dec.decode(bytes(dirs[5].note.b))));
   let back=btn('Вернуться в FINAL',()=>{closeW(w);end.remove();browse(5)},'box');
   w.body.append(back)
  });
  note.append(icon('file'),'83.txt');end.append(note);desk.append(end)
 },true)
}
(async()=>{try{await load(0);let last=state.last||0;for(let i=1;i<=last;i++)await load(i,null,true);main()}catch(e){state.last=0;state.keys={};save();main();notice('Не удалось загрузить данные. Используйте HTTPS или локальный сервер.')}})()
