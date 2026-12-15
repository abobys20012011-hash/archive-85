'use strict';
const $=s=>document.querySelector(s),desk=$('#desk'),menu=$('#menu'),base='b85.1',wins={},dirs={},dec=new TextDecoder(),enc=new TextEncoder();
let state={},z=5,active,hidden=false,here=0,timer,sound=false,ac;
try{state=JSON.parse(localStorage.getItem(base))||{}}catch{}
state.read??={};state.keys??={};
function save(){try{localStorage.setItem(base,JSON.stringify(state))}catch{notice('Сохранение недоступно в этом режиме')}}
function el(tag,cl='',txt=''){let e=document.createElement(tag);e.className=cl;e.textContent=txt;return e}
function btn(txt,fn,cl=''){let e=el('button',cl,txt);e.onclick=fn;return e}
const paths={
 notes:'M4 4h17v18H4z M8 1v6 M12 1v6 M16 1v6 M7 11h11 M7 15h11 M7 19h7',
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
function closeW(w,replace=false){if(!w)return;let reboot=w.reboot&&!replace&&!state.finished;w.querySelectorAll('audio,video').forEach(m=>m.pause());w.clean?.();w.remove();w.task.remove();delete wins[w.id];focusW(Object.values(wins).filter(x=>!x.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]);if(!replace)w.afterClose?.();if(reboot)finish()}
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
const chunks={"data/211226.mp4":2,"data/instruction.bin":2,"data/mos.mp4": 3, "data/14ec115527fad74d6f624ecb0d113651cad6.bin": 3, "data/lb2.mp4": 4};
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
 let link=id===attachment?attachmentLink:dirs[id-1]?.next,token=(id===0||id===6)?String(id):link[1],path='data/'+token+'.bin',raw;
 if(pack[path])raw=bytes(pack[path]);else if(chunks[path])raw=new Uint8Array(await (await getAsset(path,"application/octet-stream")).arrayBuffer());else{let res=await fetch(path);if(!res.ok)throw Error('Файл недоступен');raw=new Uint8Array(await res.arrayBuffer())}
 if(link?.[2]&&id!==6){
 if(!crypto.subtle)throw Error('Для открытия нужен HTTPS или localhost');
 let api=crypto.subtle,material=restore?bytes(state.keys[id]):new Uint8Array(await api.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:raw.slice(0,16),iterations:175000},await api.importKey('raw',enc.encode(key),'PBKDF2',false,['deriveBits']),256));
 let aes=await api.importKey('raw',material,'AES-GCM',false,['decrypt']);
 try{raw=await api.decrypt({name:'AES-GCM',iv:raw.slice(16,28)},aes,raw.slice(28))}catch{throw Error('Неверный пароль')}
 state.keys[id]=btoa(String.fromCharCode(...material));save()
 }
 dirs[id]=JSON.parse(dec.decode(raw));if(id===5&&state.end)reveal();
 if(id===instruction&&state.instructionEnded)revealJournal();
 if(id===attachment&&state.warningDetails)revealRules()
}
const has=(i,n)=>state.read[(i===10?6:i)+'/'+n],visible=i=>dirs[i].files.filter(f=>hidden||(!f.hidden&&!f.n.startsWith('.')));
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
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;error.textContent='Проверка…';try{await enter(input.value.trim());closeW(w)}catch(e){error.textContent=i===unsent&&input.value.trim()==='00130029'?'Он появился раньше.':e.message;input.select();beep(94)}finally{submit.disabled=false}}
}
const labels={'Call_Max.mp4':'00:35','GOOD_TIMES.png':'16.12.26','CALL_003.mp4':'00:29','47911.mp4':'The Lost Burger I','47913.mp4':'The Lost Burger II','47947.mp4':'The Lost Burger III','47898.mp4':'MOS MANIAK','47940.mp4':'CAMERA 01','LAST_RECORDING.mp4':'00:19'};
const root=9, media=10, third=11;
const entries=[['Lost Media',media],['1',6],['2',0],['3',third]];
dirs[root]={title:'Мои файлы',files:[]};
const memories=12, recovered=13, owner83='бегемот_83';
function note(n,body,created,digit){
 return {n,b:btoa(String.fromCharCode(...enc.encode(body))),owner:owner83,created,modified:created,digit}
}
dirs[third]={title:'3',files:[note('прочитайте.txt',`я не умер

я пересмотрел запись несколько раз

я помню это место
помню как он вошел
помню о чем я думал в тот момент

я помню даже то чего нет на записи

но я здесь

я пытался найти этому объяснение
и кажется кое что нашел

мне нужна ваша помощь

в заключении написано что меня не было 72 часа

я нашел несколько файлов которые появились за это время

посмотрите когда они были созданы`,'21.12.2026 00:08')]};
dirs[memories]={title:'воспоминания',files:[
 note('01.txt',`я помню как собирал архив

каждый раз когда я находил что то новое
часть файлов исчезала

тогда я думал что мне кто то мешает

теперь я знаю кто это был`,'19.12.2026 02:16',7),
 note('02.txt',`я помню 006

раньше мне казалось что я никогда его не видел

теперь я помню даже его голос

лучше бы я его не помнил`,'18.12.2026 04:12',4),
 note('03.txt',`я помню как лежал на полу

я слышал собственное сердце

потом перестал

это последнее что я помню`,'18.12.2026 19:37',2),
 note('04.txt',`следующее что я помню
я сидел перед компьютером

на экране была открыта папка

в ней находились мои воспоминания

эти самые файлы

я их не писал`,'20.12.2026 23:39',9)
]};
const damira='DamirBotik2204';
const mediaInfo={folder:true,n:'Lost Media',owner:'Абобус',editor:damira,history:[
 damira+' создал папку.',
 damira+' предоставил доступ пользователю Абобус.',
 damira+' передал права владельца пользователю Абобус.'
]};
dirs[recovered]={title:'восстановлено',files:[
 note('23-39.txt',`я проверил время

первый вход в мою учетную запись был в 23:41

последний файл создан в 23:39

за две минуты до этого

в нем написано как я сижу перед компьютером и читаю эти файлы

я действительно сидел перед компьютером и читал их

но когда я сел за него
это уже было написано`,'21.12.2026 00:03'),
 {...note('без названия.txt',`если вы это читаете значит он перестал удалять мои файлы

я не знаю почему

я пытался связаться с вами еще тогда
когда вы искали макса

вы кое что пропустили

посмотрите кому раньше принадлежала папка с моими видео`,'21.12.2026 00:06'),owner:damira}
]};
function unlockRecovered(){
 if(state.recovered83)return browse(recovered);
 const w=win('auth','восстановлено',445,355),form=el('form','form scroll'),input=el('input'),error=el('div','alert');
 input.type='password';input.inputMode='numeric';input.maxLength=4;input.required=true;input.placeholder='Пароль из 4 цифр';
 error.setAttribute('role','alert');
 form.append('Откройте свойства (⋯) файлов в папке «воспоминания». Введите номера восстановления по времени создания файлов, от самого раннего к последнему.',input,btn('Открыть',null,'box'),error);
 form.onsubmit=e=>{
  e.preventDefault();
  const code=[...dirs[memories].files].sort((a,b)=>a.created.localeCompare(b.created,'ru')).map(f=>f.digit).join('');
  if(input.value!==code){error.textContent='Неверный пароль';input.select();return}
  state.recovered83=true;save();closeW(w);browse(recovered)
 };
 w.body.append(form);input.focus()
}
const deletedMedia=14,sourceMedia=15,unsent=16,instruction=17,attachment=18,personal=19,dialogue=20;
const sourceClues=['47912_001.jpg','47912_002.jpg','47912_003.png','47912_004.png','не использовано.txt'];
const canSeeUnsent=()=>canSeeBin()&&sourceClues.every(name=>has(sourceMedia,name));
dirs[unsent]={title:'не отправлено',files:[
 {...note('объяснение.txt',`я знаю что вы мне не верите

я бы тоже не поверил

вы вчера с ним разговаривали
играли с ним
он даже вспомнил как мы познакомились

я знаю

я тоже сначала проверил

я задал ему вопрос на который мог ответить только макс

он ответил правильно

поэтому я и ушел с ним

поэтому я и закрыл дверь`),owner:damira},
 {n:'Screenshot_20261215_2219_Telegram.png',url:'data/b84dc229.png',owner:damira,created:'15.12.2026 22:19',modified:'15.12.2026 22:19'},
 {n:'Call_Max.mp4',url:'data/Call_Max.mp4',owner:damira,created:'14.12.2026 23:49',modified:'14.12.2026 23:49'}
]};
const lastAttempt={...note('последняя попытка.txt',`я вернулся туда

он был прав
мне не стоило открывать дверь

я записал это для вас

если однажды вы окажетесь на моем месте
пожалуйста

не повторяйте мою ошибку


[ОШИБКА ВОССТАНОВЛЕНИЯ]

Часть данных повреждена.
Автоматическое восстановление невозможно.

Используйте терминал для ручного восстановления.

Код операции: 47912`),owner:damira};
function revealAttempt(){
 const dir=dirs[unsent];
 if(dir.next)return;
 dir.files.push(lastAttempt);
 dir.next=['инструкция','instruction',true]
}
if(state.callEnded)revealAttempt();
const recoveredComment=`СИСТЕМА ВОССТАНОВЛЕНИЯ ДАННЫХ

Идентификатор: 47912
Владелец: DamirBotik2204

Обнаружены связанные материалы: 2
[01] ВИДЕОЗАПИСЬ
[02] ТЕЛЕФОННЫЙ ВЫЗОВ

Восстановление комментария автора...

я не сразу его заметил

сначала я его увидел
потом я его услышал

в обоих случаях он уже был рядом

Фрагмент ключа восстановлен:
[ -- : -- ] [ -- : -- ]`;
dirs[deletedMedia]={title:'Корзина',next:['исходники','lost-source',true],files:[
 {...note('черновик.txt',`вторую часть пришлось переснять

первую версию я удалил сам

тогда мне показалось что я случайно записал то чего не должен был видеть

оригинал сохранился

я всегда нумеровал записи подряд

она была между первой и второй`),owner:damira}
]};
const canSeeBin=()=>state.mediaHistory&&has(recovered,'без названия.txt');
const attachmentLink=['вложение','attachment',true];
function revealJournal(){
 const dir=dirs[instruction];
 if(dir.next)return;
 dir.files.push({...note('SYSTEM_LOG.txt',`ЖУРНАЛ СИСТЕМНЫХ СОБЫТИЙ
Частичное восстановление данных

Обнаружено записей: 8
Порядок записей нарушен.


[0041]
Входящий файл перемещён в корзину.
Источник: DamirBotik2204
Выполнено автоматически.

[0037]
Файл удалён вручную.
Источник: DamirBotik2204

[0045]
Восстановлено файлов: 17.

[0039]
Создано правило обработки входящих файлов.
Идентификатор правила: 04

[0043]
Получено подтверждение биологической
смерти пользователя бегемот_83.

[0038]
Файл удалён вручную.
Источник: DamirBotik2204

[0044]
Правило 04 отключено.

[0042]
Входящий файл перемещён в корзину.
Источник: DamirBotik2204
Имя файла: 83.txt
Количество просмотров: 0


Для восстановления вложения укажите
номер последнего события перед
подтверждением смерти пользователя.`),owner:'Система'});
 dir.next=attachmentLink
}
function route(i){
 if(i===dialogue)return 'USR-0151 / переписка.zip';
 if(i===personal)return 'Файлы пользователя / USR-0151';
 if(i===attachment)return 'инструкция.zip / вложение.zip';
 if(i===instruction)return 'не отправлено / инструкция.zip';
 if(i===deletedMedia)return 'Lost Media / Корзина';
 if(i===sourceMedia||i===unsent)return 'Корзина / '+dirs[i].title;
 if(i===root)return 'Мои файлы';if(i>=memories)return '3 / '+dirs[i].title;
 if(i===0)return '2 / 83_RECOVERY';
 if(i<6)return '2 / '+dirs[i].title;
 if(i===7)return '1 / 83';
 return dirs[i].title
}
function parent(i){if(i===dialogue)return personal;if(i===personal)return media;if(i===attachment)return instruction;if(i===instruction)return unsent;if(i===sourceMedia||i===unsent)return deletedMedia;if(i===deletedMedia)return media;if(i>=memories)return third;return i>0&&i<6||i===7?i-1:root}
function splitArchive(){
 const d=dirs[6];
 if(!dirs[media]){
  dirs[media]={title:'Lost Media',files:d.files.filter(f=>f.n.endsWith('.mp4'))};
  d.files=d.files.filter(f=>!f.n.endsWith('.mp4'));d.title='1';
 }
}
async function jump(i){
 try{
 if(i===6||i===media){await load(6);splitArchive()}
 if(i===0)await load(0);
 browse(i)
 }catch(e){notice(e.message,true)}
}
function revealRules(){
 const dir=dirs[attachment];
 if(!dir.rules)return;
 dir.files.push(dir.rules);
 delete dir.rules;
 revealRegistration()
}
function revealRegistration(){
 const dir=dirs[attachment];
 if(!dir.registration||!has(attachment,'RULES.dat'))return;
 dir.files.push(dir.registration);
 delete dir.registration
}
const waitNote=note('подождите.txt',`подождите

я тоже прочитал это

откройте список объектов еще раз
посмотрите на дату


16 декабря


я помню этот день

я сидел за компьютером
собирал материалы для архива
пытался понять что произошло с максом

в этот момент он уже работал надо мной


я думал что он вернул меня
потому что я умер


тогда зачем ему понадобился второй я
когда первый был еще жив`);
const personalReading=['FINAL_REPORT — примечание.txt','ОБЪЕКТЫ.pdf','наблюдение_01.txt'];
let waitTimer,waitAlert;
function deliverNote(file,headline=file.owner+' добавил новый файл'){
  if(!dirs[third].files.includes(file))dirs[third].files.push(file);
  if(here===third&&wins.explorer){
   const previous=active;browse(third);
   if(previous&&previous!==wins.explorer&&!previous.hidden)focusW(previous)
  }
  const alertButton=btn('',()=>{
   if(!wins.explorer)browse(third);
   view(third,file)
  },'archiveNotice');
  alertButton.append(el('strong','',headline),el('span','','3 / '+file.n));
  alertButton.setAttribute('aria-live','polite');
  desk.append(alertButton)
  return alertButton
}
const question=note('я не понимаю.txt',`подождите

если он хотел чтобы я встретился с собой

зачем он меня убил`);
let questionTimer,questionAlert;
function revealPlan(){
 const a=dirs[attachment];
 if(!a?.plan||!has(third,waitNote.n))return;
 a.personal.files.push(a.plan);
 delete a.plan
}
function revealDialogue(){
 const a=dirs[attachment];
 if(!a?.dialogue||!has(third,question.n))return;
 dirs[dialogue]=a.dialogue;
 a.personal.next=['переписка',null,false];
 revealReproduction();
 revealConversation17();
 revealGoal()
}
let observationTimer;
function revealGoal(){
 const a=dirs[attachment];
 if(!state.ending17||!a?.personal)return;
 if(a.goal){a.personal.files.push(a.goal);delete a.goal}
 if(!has(personal,'ЦЕЛЬ.pdf')||!a.observation03)return;
 if(!state.observationDue){state.observationDue=Date.now()+5000;save()}
 const delay=state.observationDue-Date.now();
 if(delay>0){
  if(!observationTimer)observationTimer=setTimeout(()=>{observationTimer=null;revealGoal()},delay);
  return
 }
 const note=a.observation03;
 a.personal.files.push(note);delete a.observation03;revealAftermath();
 if(wins.reader?.openFile?.n==='ЦЕЛЬ.pdf')wins.reader.showObservation?.();
 else if(here===personal&&wins.explorer&&!wins.explorer.hidden&&active===wins.explorer)browse(personal);
 if(!state.observationNotified){state.observationNotified=true;save();notice('USR-0151 / '+note.n)}
}
function revealConversation17(){
 const a=dirs[attachment];
 if(!a?.conversation17||!dirs[dialogue]||!has(personal,'ВОСПРОИЗВЕДЕНИЕ.pdf'))return;
 dirs[dialogue].files.push(a.conversation17);
 delete a.conversation17
}
function revealReproduction(){
 const a=dirs[attachment];
 if(!state.dialogueEnded||!a?.reproduction||!has(third,question.n))return;
 a.personal.files.push(a.reproduction);
 delete a.reproduction
}
function revealAftermath(){
 const a=dirs[attachment],part=a?.aftermath;
 if(!part||!has(personal,'наблюдение_03.txt'))return;
 const add=f=>{if(!a.personal.files.includes(f))a.personal.files.push(f)};
 add(part.intro);
 if(!part.comments.every((_,j)=>state.views45?.[j]))return;
 add(part.next);
 if(has(personal,part.next.n))add(part.last)
}
function history45(panel,w,part){
 const count=el('h4'),list=el('div','views45'),next=btn('Открыть '+part.next.n,()=>{closeW(w);if(wins.sourceReport)closeW(wins.sourceReport);view(personal,part.next)},'box');
 panel.append(count,list,next);
 state.views45??={};
 function refresh(){
  const n=part.comments.filter((_,j)=>state.views45[j]).length;
  count.textContent='Примечания USR-0151 · '+n+' / 6';
  next.hidden=n!==6
 }
 part.comments.forEach(({time,body},j)=>{
  const row=el('div'),msg=el('div','view45',body);
  const title=()=>time+(state.views45[j]?'  ✓':'');
  msg.hidden=true;
  const toggle=btn(title(),()=>{
   msg.hidden=!msg.hidden;toggle.setAttribute('aria-expanded',String(!msg.hidden));
   if(!msg.hidden){
    state.views45[j]=true;save();toggle.textContent=title();refresh();revealAftermath();
    row.scrollIntoView({block:'nearest'})
   }
  },'box');
  toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Просмотр '+(j+1)+' · '+time);
  row.append(toggle,msg);list.append(row)
 });
 if(state.finished56){
  // The six required comments stay separate from the post-credits history.
  list.append(el('div','localView','07   /   Локальный просмотр · вы'));
  const row=el('div'),msg=el('div','view45','Пользователь: USR-0151\\nДата: 21.12.2026\\nВремя: 21:51\\n\\nя тоже научился пользоваться его компьютером');
  msg.hidden=true;
  const toggle=btn('08   /   21.12.2026 21:51',()=>{
   msg.hidden=!msg.hidden;
   toggle.setAttribute('aria-expanded',String(!msg.hidden));
   if(!msg.hidden)row.scrollIntoView({block:'nearest'})
  },'box');
  toggle.setAttribute('aria-label','Просмотр 8 · 21.12.2026 21:51');
  toggle.setAttribute('aria-expanded','false');
  row.append(toggle,msg);list.append(row)
 }
 refresh()
}
function scheduleQuestion(){
 if(questionTimer||state.questionDelivered||!has(personal,'ПЛАН.pdf'))return;
 if(!state.questionDue){state.questionDue=Date.now()+5000;save()}
 questionTimer=setTimeout(()=>{
  state.questionDelivered=true;delete state.questionDue;save();
  questionAlert=deliverNote(question)
 },Math.max(0,state.questionDue-Date.now()))
}
function checkPersonalReading(){
 if(state.waitDelivered||waitTimer||!personalReading.every(name=>has(personal,name)))return;
 if(!state.waitDue){state.waitDue=Date.now()+5000;save()}
 waitTimer=setTimeout(()=>{
  state.waitDelivered=true;delete state.waitDue;save();
  waitAlert=deliverNote(waitNote)
 },Math.max(0,state.waitDue-Date.now()))
}
if(state.waitDelivered)dirs[third].files.push(waitNote);
else checkPersonalReading();
if(state.questionDelivered)dirs[third].files.push(question);
else scheduleQuestion();
const lure46={...note('83.txt',`я нашел способ остановить его

мне нужна твоя помощь

пожалуйста быстрее`,'21.12.2026 21:26'),owner:damira};
const reply46=note('помогите.txt',`я боюсь

я помню как это было


но он ведь тогда пытался меня спасти


помогите мне понять куда идти`,'21.12.2026 21:27');
const place51={n:'место.zip',owner:damira,created:'21.12.2026 21:28',modified:'21.12.2026 21:28'};
let notice51,timer51;
const recording53={n:'21.12.2026.mp4',owner:'Неизвестно',created:'21.12.2026',modified:'21.12.2026',url:'data/211226.mp4'};
let notice53,timer53;
let timer54;
function schedule54(){
 if(!state.watched53||state.unlocked54||timer54)return;
 if(!state.due54){state.due54=Date.now()+5000;save()}
 timer54=setTimeout(()=>{
  timer54=null;
  state.unlocked54=true;save();
  if(wins.reader?.openFile===recording53)closeW(wins.reader);
  if(here===third&&wins.explorer)browse(third);
  open54()
 },Math.max(0,state.due54-Date.now()))
}
function open54(){
 if(!state.unlocked54)return;
 const width=Math.min(584,innerWidth*.95),height=Math.min(734,innerHeight-106);
 const w=win('ledger54','История операций',width,height,(1-width/innerWidth)/2,(1-height/innerHeight)/2);
 const panel=w.body;
 let timer,seen=false;
 w.clean=()=>clearTimeout(timer);
 w.afterClose=deliver55;
 function ledger(i=7){
 clearTimeout(timer);
 const old=i===6,tx='TX-00'+i,rec='REC-00'+i;
 const doc=el('div','record'),actions=el('div','jump54')
 doc.innerHTML='<div class="loghead"><span>ARCHIVE / PAYMENT LOG</span><span>151-85</span></div><div class="id54"><div><small>ИСТОРИЯ ОПЕРАЦИЙ</small><b>'+rec+'</b></div><b class="no54">'+tx+'</b></div><div class="paid54"><div><small>ЗАЧИСЛЕНО</small><b>27 000 ₽</b></div><div><small>СТАТУС</small><strong>ПРОДАНО</strong></div></div>'
 const rows=old?[['Оператор','Бегемот 85'],['Объект','Бегемот 006']]:[['Дата','21.12.2026'],['Оператор','Бегемот 85'],['Объект','Бегемот 83'],['Исполнитель','Жирный'],['Состояние объекта','Мёртв']]
 for(const [k,v] of rows){
 const line=el('div','cell54');line.append(el('span','',k),el('b','',v));doc.append(line)
 }
 const ref=el('div','ref54');ref.setAttribute('aria-live','polite')
 const compare=btn(old?'К REC-007 →':'← Открыть REC-006',()=>ledger(old?7:6),'compare54')
 const reveal=()=>{seen=true;ref.classList.remove('pending54');ref.textContent='ЗАПРОС НА ВОЗВРАТ СРЕДСТВ НЕ ПОСТУПАЛ';compare.hidden=false}
 if(old){
 ref.append(el('small','','REFUND.txt   /   ПРИЧИНА ЗАПРОСА'),el('p','',"\u042f \u0437\u043d\u0430\u043b \u0442\u043e\u0433\u043e, \u043a\u0442\u043e \u0431\u044b\u043b \u043d\u0430 \u0437\u0430\u043f\u0438\u0441\u0438.\n\u041e\u043d \u0431\u044b\u043b \u043c\u043e\u0438\u043c \u043b\u0443\u0447\u0448\u0438\u043c \u0434\u0440\u0443\u0433\u043e\u043c.\n\u042f \u043d\u0435 \u0445\u043e\u0447\u0443 \u043f\u043e\u043b\u0443\u0447\u0430\u0442\u044c \u0437\u0430 \u044d\u0442\u043e \u0434\u0435\u043d\u044c\u0433\u0438.\n\u041f\u0440\u043e\u0448\u0443 \u0441\u043d\u044f\u0442\u044c \u0437\u0430\u043f\u0438\u0441\u044c \u0441 \u043f\u0440\u043e\u0434\u0430\u0436\u0438."),'ВОЗВРАТ ОТКЛОНЁН')
 }else if(seen)reveal()
 else{compare.hidden=true;ref.classList.add('pending54');ref.textContent='▌';timer=setTimeout(reveal,2600)}
 const foot=el('div','foot54');foot.append(el('span','','RECORD: 151/85'),el('span','','COPY 01 / 01'))
 doc.append(ref,foot);actions.append(compare,btn('Закрыть',()=>closeW(w)))
 panel.replaceChildren(doc,actions)
}
 ledger()
}
schedule54();
const observation55={
 n:'ПОСЛЕДНЕЕ НАБЛЮДЕНИЕ.pdf',owner:'USR-0151',
 created:'21.12.2026 21:30',modified:'21.12.2026 21:30',
 url:'data/observation55.pdf',
 pageUrls:['data/observation55-1.png','data/observation55-2.png']
};
let alert55;
function deliver55(){
 if(!state.unlocked54||dirs[third].files.includes(observation55))return;
 state.delivered55=true;save();
 if(has(third,observation55.n))dirs[third].files.push(observation55);
 else alert55=deliverNote(observation55)
}
let delay56=null,screen56=null,armed56=false,film56=null;
function prepare56(){
 if(film56||state.finished56)return;
 film56=el('video');
 film56.playsInline=true;
 film56.preload='auto';
 film56.src='data/local151.mp4?v=40';
}
function readObservation55(w,content){
 if(!state.watched53||!state.delivered55||state.finished56)return;
 const page=content.lastElementChild;
 const previous=w.clean;
 function check(){
  if(!w.isConnected||w.hidden||active!==w||document.hidden||!page.naturalWidth||!content.clientHeight)return;
  const last=page.getBoundingClientRect(),area=content.getBoundingClientRect();
  if(last.top>=area.bottom||last.bottom>area.bottom+Math.max(3,last.height*.06))return;
  armed56=true;
  prepare56();
  detach()
 }
 const size=new ResizeObserver(check);
 function detach(){
  size.disconnect();
  page.removeEventListener('load',check);
  content.removeEventListener('scroll',check);
  w.removeEventListener('pointerup',check);
  document.removeEventListener('visibilitychange',check)
 }
 size.observe(content);size.observe(page);
 page.addEventListener('load',check);
 content.addEventListener('scroll',check,{passive:true});
 w.addEventListener('pointerup',check);
 document.addEventListener('visibilitychange',check);
 w.clean=()=>{check();detach();previous?.()}
}
function desktop56(){
 return armed56&&!state.finished56&&!screen56&&!document.hidden&&!desk.inert&&menu.hidden&&
 !Object.values(wins).some(w=>!w.hidden)&&!desk.querySelector('.archiveNotice,.ending,.curtain')
}
function wait56(){
 if(!desktop56()){
  clearTimeout(delay56);delay56=null;return
 }
 if(delay56===null)delay56=setTimeout(()=>{
  delay56=null;
  if(desktop56())start56()
 },3000)
}
function start56(){
 prepare56();
 const layer=screen56=el('section','playback56'),movie=film56;
 const resume=btn('▶  Воспроизвести',play,'box');
 const leave=btn('×',exit,'exit56');
 leave.setAttribute('aria-label','Вернуться на рабочий стол');
 resume.hidden=true;
 layer.append(movie,resume,leave);
 desk.inert=true;
 document.body.append(layer);
 for(const w of Object.values(wins))closeW(w,true);
 let controls;
 function showControls(){
  layer.classList.add('controls56');
  clearTimeout(controls);
  if(!movie.ended)controls=setTimeout(()=>layer.classList.remove('controls56'),1700)
 }
 function exit(){
  clearTimeout(controls);
  document.removeEventListener('keydown',keys);
  movie.onpause=movie.onerror=movie.onended=null;
  movie.pause();layer.remove();desk.inert=false;
  film56=screen56=null;armed56=false
 }
 function play(){
  resume.hidden=true;
  if(movie.error)movie.load();
  movie.play().catch(()=>{resume.hidden=false;showControls()})
 }
 function keys(e){
  if(e.key==='Escape'){e.preventDefault();exit()}
  else if(e.code==='Space'){e.preventDefault();if(movie.ended)exit();else if(movie.paused)play();else movie.pause()}
 }
 document.addEventListener('keydown',keys);
 layer.onpointermove=showControls;
 movie.onclick=()=>{if(movie.ended)exit();else showControls()};
 movie.onpause=()=>{if(!movie.ended)resume.hidden=false};
 movie.onerror=()=>{resume.textContent='↻ Повторить загрузку';resume.hidden=false;showControls()};
 movie.onended=()=>{
  state.finished56=true;save();resume.hidden=true;clearTimeout(controls);
  layer.classList.remove('controls56')
 };
 play()
}
const observeDesktop56=new MutationObserver(wait56);
observeDesktop56.observe(desk,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','inert']});
document.addEventListener('visibilitychange',wait56);

const journal52={n:'ЖУРНАЛ.pdf',owner:'USR-0151',created:'21.12.2026 21:30',modified:'21.12.2026 21:30',url:'data/journal52.pdf',pageUrls:['data/journal52.png']};
let timer52,alert52,draft52='';
function advance52(){
 if(!state.sent51||timer52||dirs[third].files.includes(journal52))return;
 const passed=has(third,recording53.n)||state.watched53||state.unlocked54;
 if(passed||state.warn52||has(third,journal52.n)){
  dirs[third].files.push(journal52);
  advance53();return
 }
 timer52=setTimeout(()=>{
  timer52=null;alert52=deliverNote(journal52)
 },Math.max(0,state.sent51+21800-Date.now()))
}
function message52(){
 const w=win('warning52','Сообщение',Math.min(560,innerWidth*.94),Math.min(588,innerHeight*.82),.28,.12);
 function draw(failed){
  const meta=el('div','meta46'),chat=el('div','message52'),status=el('div','status');
  meta.append(el('span','','Кому  /  бегемот_83'),el('span','','● Не в сети'));
  w.body.replaceChildren(meta,chat,status);
  status.append(btn('← Журнал',()=>{closeW(w);view(third,journal52)},'box'));
  if(failed){
   const err=el('div','fail52','Получатель не в сети.\nСообщение не доставлено.');
   err.setAttribute('role','alert');
   chat.append(el('div','out52',draft52),err);
   status.append(btn('Повторить',()=>draw(false),'box'))
  }else{
   const box=el('textarea');box.placeholder='Введите сообщение…';box.value=draft52;
   const send=btn('Отправить',()=>{
    if(!draft52.trim())return;
    if(!state.warn52){state.warn52=Date.now();save();advance53()}
    draw(true)
   },'box primary52');
   box.oninput=()=>{draft52=box.value;send.disabled=!draft52.trim()};box.oninput();
   box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send.click()}};
   chat.append(box);status.append(send);box.focus()
  }
 }
 draw(false)
}
function advance53(){
 if(!state.sent51||timer53||dirs[third].files.includes(recording53))return;
 if(has(third,recording53.n)||state.watched53||state.unlocked54){
  dirs[third].files.push(recording53);
  return
 }
 if(!state.warn52)return;
 timer53=setTimeout(()=>{
  timer53=null;
  notice53=deliverNote(recording53,'Новый файл')
 },Math.max(0,state.warn52+10000-Date.now()))
}
function advance51(){
 if(!has(third,reply46.n))return;
 const files=dirs[third].files;
 if(has(third,place51.n)){
  if(!files.includes(place51))files.push(place51);
  return
 }
 if(timer51||notice51)return;
 if(!state.due51){state.due51=Date.now()+4500;save()}
 timer51=setTimeout(()=>{timer51=null;notice51=deliverNote(place51)},Math.max(0,state.due51-Date.now()))
}
function location51(){
 notice51?.remove();notice51=null;
 const frames=[0,1,2].map(i=>'data/view51-'+i+'.jpg'),times=['03.10','06.40','07.46'];
 let frame=2,sent=!!state.sent51,room=sent?6:0;
 function presence(){
  const p=$('#reader .online');
  if(!p)return;
  const offline=Date.now()>=state.sent51+4800;
  p.textContent='● бегемот_83 · '+(offline?'Не в сети':'В сети');
  p.style.color=offline?'#889c94':'#9bffc3'
 }
 function show(n){
 const title=['прочитай.txt','место.zip','спасибо.txt'][n];
 const width=Math.min(n===1?1020:560,innerWidth*.96),height=Math.min(n===1?605:635,innerHeight*.86);
 const w=win('reader',title,width,height,(1-width/innerWidth)/2,(1-height/innerHeight)/2),panel=w.body;
 w.classList.add('place51');w.classList.toggle('wide',n===1);
 if(n===2){const timeout=setTimeout(presence,Math.max(0,state.sent51+4800-Date.now()));w.clean=()=>clearTimeout(timeout)}
 let foot=el('div','status')
 if(n!==1){
 let meta=el('div','meta46')
 meta.append(el('span','',n?'бегемот_83':'DamirBotik2204'),el('span','','21.12.2026 '+(n?'21:29':'21:28')))
 panel.append(meta,el('article','scroll read paper',n?'понял\n\nя знаю где это\n\n\nспасибо что помогли мне\n\nя напишу когда вернусь':'я не могу сказать напрямую\n\nон тоже видит эти файлы\n\n\nвы уже видели это место\n\nвспомните последнюю запись\n\nмне нужна комната откуда он снимал\n\n\nнайдите меня'))
 if(n)foot.append(el('span','online',''),btn('К схеме',()=>show(1),'box'))
 else foot.append('3 / место.zip',btn('Открыть схему →',()=>show(1),'box'))
 }else{
 let grid=el('div','grid51 scroll'),film=el('div','film'),map=el('div','plan')
 film.innerHTML='<div class="cap">LAST_RECORDING.mp4 <span id="stamp"></span></div><button id="zoom" aria-label="Увеличить кадр"><img alt="Кадр записи"><b>⤢</b></button><div class="strip"></div><div class="line51">Отметьте комнату, из которой велась съёмка.</div>'
 map.innerHTML='<div class="cap">ОТКУДА ВЕЛАСЬ СЪЁМКА? <button id="hint">Подсказка</button></div><div class="blue"></div><div class="legend"><span><s></s>койки</span><span><u></u>стол с лампой</span><span><span class="screen"></span>экран</span></div>'
 grid.append(film,map);panel.append(grid)
 function pick(i){frame=i;$('#stamp').textContent='00:'+times[i];$('#zoom img').src=frames[i];film.querySelectorAll('.strip button').forEach((x,j)=>x.classList.toggle('mark',i===j))}
 frames.forEach((src,i)=>{let b=btn('',()=>pick(i));b.innerHTML='<img src="'+src+'" alt="">00:'+times[i];$('.strip').append(b)});pick(frame)
 $('#zoom').onclick=()=>{let d=el('dialog');d.innerHTML='<img src="'+frames[frame]+'"><button>Закрыть ×</button>';panel.append(d);d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
 let msg=el('div','msg'),send=btn('Отправить местоположение бегемот_83',submit,'box submit')
 function select(r){room=r;map.querySelectorAll('.unit').forEach((b,i)=>b.classList.toggle('chosen',i+1===room));msg.textContent=room?'Комната 0'+r:'Точка не выбрана';send.disabled=!room}
 for(let i=0;i<4;i++){
 let block=el('div','block'+(i>1?' rev':'')),right=i===1||i===2,far=i===0||i===2
 let ward=btn('',()=>select(i*2+1),'unit ward'),ante=btn('0'+(i*2+2),()=>select(i*2+2),'unit ante')
 ward.innerHTML='<div class="screen '+(far?'far':right?'left':'right')+'"></div><div class="furn">'+(right?'<u></u>':'')+'<b>0'+(i*2+1)+'</b><div class="beds"><s></s><s></s><s></s></div>'+(!right?'<u></u>':'')+'</div>'
 if(!right)ward.querySelector('.beds').style.order=-1
 block.append(ward,ante);$('.blue').append(block)
 }
 $('#hint').onclick=()=>{msg.textContent='Встаньте мысленно в проёме. С какой стороны койки? На какой стене экран?'}
 function submit(){
 if(room!==6){msg.textContent=room===5?'Камера осталась по другую сторону проёма.':'Сверьте расположение коек, стола и экрана с кадром 00:07.46.';return}
 sent=true;state.sent51=Date.now();save();show(2);advance52()
 }
 select(room)
 if(sent){send.textContent='Открыть спасибо.txt';send.onclick=()=>show(2);map.querySelectorAll('.unit').forEach(b=>b.disabled=true)}
 foot.append(btn('← Текст',()=>show(0),'box'),msg,send)
 }
 panel.append(foot);presence()
}
 show(sent?2:0)
}
let timer46,alert46;
function receipt46(){
 if(!state.receipt46){alert46?.remove();alert46=null}
 const w=win('receipt46','Доставка сообщения',495,415,.32,.2);
 const panel=el('div','scroll details');
 panel.append(el('strong','','Сведения о сообщении'));
 for(const [key,value] of [['Отправитель',damira],['Получатель','Абобус'],['Отправлено','21.12.2026 21:14'],['Статус','ПРОЧИТАНО'],['Прочитано','21.12.2026 21:14']]){
  const row=el('div','prop');row.append(el('small','',key),el('span','',value));panel.append(row)
 }
 panel.append(el('div','locked46','СОДЕРЖИМОЕ НЕДОСТУПНО'));
 w.body.append(panel,btn('← Назад',()=>closeW(w),'box'));
 state.receipt46=true;save();advance46()
}
function advance46(){
 if(!has(personal,'21.12.2026.txt'))return;
 const step=has(third,reply46.n)?3:has(third,lure46.n)?2:state.receipt46?1:0;
 const files=dirs[third].files;
 for(const f of [lure46,reply46]){
  if((has(third,f.n)||state.delivered46===f.n)&&!files.includes(f))files.push(f)
 }
 if(step===3){advance51();return}
 if(timer46||alert46)return;
 if(state.pending46!==step){
  state.pending46=step;state.due46=Date.now()+[4200,5000,4500][step];save()
 }
 timer46=setTimeout(()=>{
  timer46=null;
  if(step===0){
   alert46=btn('',receipt46,'archiveNotice');
   alert46.append(el('strong','','USR-0151 · Сообщение прочитано'),el('span','','Открыть сведения о доставке'));
   alert46.setAttribute('aria-live','polite');desk.append(alert46);
   wins.reader?.showReceipt46?.()
  }else{
   const file=step===1?lure46:reply46;
   state.delivered46=file.n;save();alert46=deliverNote(file)
  }
 },Math.max(0,state.due46-Date.now()))
}
advance46();
advance52();
if(state.delivered55)deliver55();
function markRead(i,n){
 state.read[(i===10?6:i)+'/'+n]=1;save();
 if(i===personal){checkPersonalReading();scheduleQuestion();revealConversation17();revealGoal();revealAftermath()}
 if(i===personal&&n==='21.12.2026.txt')advance46();
 if(i===third&&(n===lure46.n||n===reply46.n)){
  if(n===state.delivered46){alert46?.remove();alert46=null}
  if(wins.receipt46)closeW(wins.receipt46);
  advance46()
 }
 if(i===third&&n===waitNote.n)revealPlan();
 if(i===third&&n===question.n)revealDialogue();
 if(i===third&&n===question.n&&questionAlert){questionAlert.remove();questionAlert=null}
 if(i===third&&n===waitNote.n&&waitAlert){waitAlert.remove();waitAlert=null}
 if(i===attachment&&n==='RULES.dat')revealRegistration();
 if(i===attachment&&n==='REGISTRATION.pdf')wins.details?.refreshOwner?.()
}
function ownerProfile(){
 if(!has(attachment,'REGISTRATION.pdf'))return;
 const w=win('ownerProfile','Сведения о пользователе',450,410,.38,.28);
 const panel=el('div','scroll details');
 for(const [k,v] of [['Имя',mediaInfo.owner],['Идентификатор','USR-0151'],['Тип учётной записи','Системная'],['Уровень доступа','Полный'],['Статус','В сети']]){
  const row=el('div','prop');
  row.append(el('small','',k),el('span','',v));panel.append(row)
 }
 panel.append(personalButton(w,'Файлы пользователя'));
 w.body.append(panel,btn('Закрыть',()=>closeW(w),'box'))
}
function personalButton(w,label){
 const files=btn(label,async()=>{
  files.disabled=true;
  try{
   if(!dirs[attachment])await load(attachment,null,true);
   if(!dirs[media]){await load(6);splitArchive()}
   if(wins[w.id]!==w)return;
   revealPlan();revealDialogue();
   dirs[personal]=dirs[attachment].personal;
   closeW(w);
   if(wins.details?.refreshOwner)closeW(wins.details);
   browse(personal)
  }catch{notice('Не удалось открыть файлы пользователя',true)}
  finally{files.disabled=false}
 },'box');
 return files
}
function details(i,f){
 if(i===attachment&&f.n==='83.txt'&&!state.warningDetails){
  state.warningDetails=true;save();revealRules();
  if(here===attachment&&wins.explorer)browse(attachment)
 }
 const w=win('details','Свойства',435,385,.33,.23),panel=el('div','scroll details');
 panel.append(el('strong','',f.n));
 const fields=[['Папка',route(i)],['Владелец',f.owner||'Абобус']];
 if(f.editor)fields.push(['Редактор',f.editor]);
 else if(f.folder&&i===third)fields.push(['Период отсутствия','72 часа'],['Начало','17.12.2026 23:41'],['Конец','20.12.2026 23:41']);
 else if(!f.folder){
 if(i<third)fields.push(['Добавил',f.addedBy||f.owner||'Абобус']);
 fields.push(['Создан',f.created||'Нет данных']);
 if(i===attachment&&f.events)fields.push(...f.events);
 if(f.digit!=null)fields.push(['Номер восстановления',String(f.digit)]);
 fields.push(['Изменён',f.modified||'Нет данных'],['Тип',f.n.split('.').pop().toUpperCase()])
 }
 for(const [k,v] of fields){
 const line=el('div','prop'),label=el('small','',k);
 if(f===mediaInfo&&k==='Владелец'){
  w.refreshOwner=()=>{
   const value=has(attachment,'REGISTRATION.pdf')?btn(v,ownerProfile,'ownerLink'):el('span','',v);
   line.replaceChildren(label,value)
  };
  w.refreshOwner()
 }else line.append(label,el('span','',v));
 panel.append(line)
 }
 const act=dirs[attachment]?.aftermath;
 if(act&&i===personal&&f===act.intro){
  const original=dirs[attachment].files.find(x=>x.n==='83.txt');
  const link=el('div','prop');
  link.append(el('small','','Связанный файл'),btn('83.txt',()=>{closeW(w);view(attachment,original,true)},'ownerLink'));panel.append(link)
 }
 if(act&&i===attachment&&f.n==='83.txt'&&has(personal,act.intro.n))history45(panel,w,act);
 if(i===personal&&f.source){
  const line=el('div','prop');
  line.append(el('small','','Исходный документ'),btn(f.source.n,()=>{
   closeW(w);
   if(!wins.reader||wins.reader.openFile!==f)view(i,f);
   view(7,f.source,true)
  },'ownerLink'));
  panel.append(line)
 }
 if(i<third){panel.append(el('h4','','История изменений'));
 for(const item of f.history||['Сведения отсутствуют'])panel.append(el('p','',item))}
 if(f===mediaInfo){
  state.mediaHistory=true;save();
  if(canSeeBin()){
   if(here===media)browse(media);
   const openBin=btn('Корзина · '+damira,async()=>{
    try{await load(6);splitArchive();closeW(w);browse(deletedMedia)}catch(e){notice(e.message,true)}
   },'box');
   w.body.append(panel,openBin,btn('Закрыть',()=>closeW(w),'box'));return
  }
 }
 w.body.append(panel,btn('Закрыть',()=>closeW(w),'box'))
}
function browse(i){
 if(i===personal&&!has(attachment,'REGISTRATION.pdf'))return;
 if(i===unsent&&!canSeeUnsent())return;
 if(i===0&&missing)return notice('83_RECOVERY не найдена');
 if(!dirs[i])return;
 here=i;if(i<6){state.last=i;save()}
 let d=dirs[i],w=wins.explorer||win('explorer','Проводник',Math.min(690,innerWidth*.76),435,.145,.19);
 focusW(w);let body=w.body,path=el('div','path'),list=el('div','scroll catalog'),status=el('div','status'),files=visible(i);
 if(i===root){
 path.append(el('code','','C: / Мои файлы'));
 if(state.last&&dirs[state.last])path.append(btn('Продолжить · '+dirs[state.last].title,()=>browse(state.last)))
 }else{
 let back=btn('←',()=>browse(parent(i)));back.title='Назад';
 path.append(back,btn('Мои файлы',main),el('code','',' / '+route(i)));
 if(i===media)path.append(btn('Свойства',()=>details(root,mediaInfo)));
 if(i===0)path.append(btn('Удалить',eraseRecovery,'alert'));
 if(i<9)path.append(btn(hidden?'◉ Скрыть':'◎ Скрытые',toggle))
 }
 function addEntry(row,f){
 let info=btn('⋯',()=>details(f===mediaInfo?root:i,f),'info');info.title='Свойства · '+f.n;info.setAttribute('aria-label',info.title);
 let line=el('div','entry');line.oncontextmenu=e=>{e.preventDefault();details(f===mediaInfo?root:i,f)};
 line.append(row,info);list.append(line)
 }
 function folder(name,action,desc,lock=false,info=null){
 let row=btn('',action,'row directory'+(lock?' lock':''));
 row.append(icon(lock?'lock':'folder'),el('span','',name),el('small','',desc),el('b','','›'));if(info)addEntry(row,info);else list.append(row)
 }
 if(i===root){
 for(const [name,target] of entries)folder(name,()=>jump(target),'ПАПКА',false,target===media?mediaInfo:{folder:true,n:name,owner:'Абобус'})
 }else{
 if(i===deletedMedia&&canSeeUnsent())folder(dirs[unsent].title,()=>browse(unsent),damira);
 if(i===media&&canSeeBin())folder('Корзина',()=>browse(deletedMedia),damira);
 if(i===6)folder('Lost Media',()=>jump(media),'К ИСТОЧНИКАМ ↗',false,mediaInfo);
 let head=el('div','columns');for(const t of ['ИМЯ','ВЛАДЕЛЕЦ','ИЗМЕНЁН',''])head.append(el('span','',t));list.append(head);
 if(i===third){
 const row=btn('',()=>browse(memories),'filebtn');
 row.append(icon('folder'),el('span','',dirs[memories].title),el('small','owner',owner83),el('small','date','20.12.2026 23:39'));
 addEntry(row,{folder:true,n:dirs[memories].title,owner:owner83})
 }
 if((i===recovered||i===instruction)&&!files.length)list.append(el('div','empty','Папка пуста'));
 for(let f of files){
 const n=f.n,type=n.split('.').pop().toUpperCase(),row=btn('',()=>view(i,f),'filebtn');
 let name=el('span',has(i,n)?'opened':'',n);
 if(labels[n])name.append(el('small','',labels[n]));
 row.append(icon(f===place51?'folder':type==='MP4'?'movie':'file'),name,el('small','owner',f.owner||'Абобус'),el('small','date',f.modified||'—'));
 addEntry(row,f)
 }
 if(i===third&&state.unlocked54)folder('История операций',open54,'151-85');
 if(i===third)folder('восстановлено',unlockRecovered,state.recovered83?'ОТКРЫТЬ':'ПАРОЛЬ',!state.recovered83);
 if(i===media)folder('1',()=>jump(6),'К РАССЛЕДОВАНИЮ ↗');
 if(d.next&&ready(i)){let lock=d.next[2]&&!dirs[i+1]&&!state.keys[i+1];folder(d.next[0]+'.zip',()=>goNext(i),lock?'ПАРОЛЬ':'ОТКРЫТЬ',lock)}
 }
 status.append((i===personal||i===dialogue)?'USR-0151':i===root?'ЛОКАЛЬНЫЙ ДИСК  /  C:':(i===media||i===deletedMedia||i===sourceMedia||i===unsent||i===instruction||i===attachment)?'LOST MEDIA':i===8?'RECYCLE':'АРХИВ  /  '+(i<6?2:i>=third?3:1),el('span','',i===root?'4 папки':files.length?files.filter(f=>has(i,f.n)).length+' / '+files.length+' просмотрено':'0 файлов'));
 body.replaceChildren(path,list,status)
}
function toggle(){hidden=!hidden;browse(here)}
function view(i,f,linked=false){
 if(f.n==='POSTMORTEM.pdf'&&!has(5,'RECONSTRUCTION.pdf'))return notice('Сначала откройте RECONSTRUCTION.pdf');


 const n=f.n,t=n.split('.').pop(),first=!has(i,n);markRead(i,n);if(!linked){let old=$('#explorer .scroll')?.scrollTop||0;browse(i);$('#explorer .scroll').scrollTop=old;}
 if(f===observation55){alert55?.remove();alert55=null}
 if(f===place51)return location51();
 if(f===journal52){alert52?.remove();alert52=null}
 if(f===recording53){if(wins.warning52)closeW(wins.warning52);notice53?.remove();notice53=null}
 if(n=='UNKNOWN.txt'&&first)notice('Конфликт версий  /  Файл восстановлен',true);
 let w=win(linked?'sourceReport':'reader',n,Math.min(770,innerWidth*.83),Math.min(720,innerHeight*.79),.27,.09),actions=el('div','actions'),content=el('div','scroll'),data=f.b?bytes(f.b):null;
 let split=chunks[f.url];let url=split?'':pack[f.url]?URL.createObjectURL(new Blob([bytes(pack[f.url])],{type:'video/mp4'})):f.url||URL.createObjectURL(new Blob([data],{type:({txt:'text/plain',pdf:'application/pdf',mp4:'video/mp4',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg'})[t]}));
 w.openFile=f;
 w.reboot=n==="POSTMORTEM.pdf";w.clean=()=>URL.revokeObjectURL(url);
 actions.append(btn('← Назад',()=>closeW(w),'box'),btn('Свойства',()=>details(i,f),'box'));
 if(i===personal&&n==='ВОСПРОИЗВЕДЕНИЕ.pdf'&&dirs[dialogue]){
  actions.append(btn('Открыть переписка.zip',()=>{closeW(w);browse(dialogue)},'box'))
 }
 const act=dirs[attachment]?.aftermath;
 if(act&&i===personal){
  const following=n==='наблюдение_03.txt'?act.intro:f===act.next?act.last:null;
  if(following)actions.append(btn('Открыть '+following.n,()=>view(personal,following),'box'));
  if(f===act.last){
   w.showReceipt46=()=>{if(!actions.querySelector('.receiptLink'))actions.append(btn('Доставка сообщения',receipt46,'box receiptLink'))};
   if(state.receipt46||alert46)w.showReceipt46()
  }
  if(f===act.intro&&wins.sourceReport)closeW(wins.sourceReport);
 }
 if(act&&i===attachment&&n==='83.txt'&&has(personal,act.intro.n)){
  actions.append(btn('История просмотров',()=>{
   details(i,f);
   wins.details.querySelector('.views45')?.previousElementSibling.scrollIntoView({block:'start'})
  },'box'))
 }
 if(i===personal&&n==='ЦЕЛЬ.pdf'){
  w.showObservation=()=>{
   const note=dirs[personal].files.find(item=>item.n==='наблюдение_03.txt');
   if(note&&!actions.querySelector('.observationLink'))actions.append(btn('Открыть '+note.n,()=>view(personal,note),'box observationLink'))
  };
  w.showObservation()
 }
 if(i===third&&(f===lure46||f===reply46)){
  const meta=el('div','meta46');meta.append(el('span','',f.owner),el('span','',f.created));w.body.append(meta)
 }
 if(i===dialogue&&f.preview){
  content=el('iframe','scroll');
  content.title=n;
  content.style.cssText='width:100%;min-height:0;border:0;background:#0d0f11';
  content.setAttribute('sandbox','allow-scripts');
  if(n==='17.12.2026.txt'){
   function showGoal(){
    const goal=dirs[personal].files.find(item=>item.n==='ЦЕЛЬ.pdf');
    if(goal&&!actions.querySelector('.goalLink'))actions.append(btn('Открыть '+goal.n,()=>view(personal,goal),'box goalLink'))
   }
   function onRestored(event){
    if(event.source!==content.contentWindow)return;
    if(event.data==='restored-17'){state.restored17=true;save()}
    if(event.data==='ending-17'&&state.restored17){
     state.ending17=true;save();revealGoal();showGoal()
    }
   }
   if(state.ending17)showGoal();
   window.addEventListener('message',onRestored);
   const cleanup=w.clean;
   w.clean=()=>{window.removeEventListener('message',onRestored);cleanup()};
   content.srcdoc=f.preview.replace('show(chat(true)',"parent.postMessage('restored-17','*');show(chat(true)")
    .replace('function ending(){show(', "function ending(){parent.postMessage('ending-17','*');show(")
    .replace('\nstart()\n',state.restored17?'\npicks=[0,1,2,3];check()\n':'\nstart()\n')
  }else{
  function showDocumentLink(){
   if(!actions.querySelector('.reproductionLink')){
    actions.append(btn('Открыть ВОСПРОИЗВЕДЕНИЕ.pdf',()=>{
     const file=dirs[personal].files.find(item=>item.n==='ВОСПРОИЗВЕДЕНИЕ.pdf');
     if(file)view(personal,file)
    },'box reproductionLink'))
   }
  }
  function onEnding(event){
   if(event.source!==content.contentWindow||event.data!=='dialogue-ended')return;
   state.dialogueEnded=true;save();revealReproduction();showDocumentLink()
  }
  window.addEventListener('message',onEnding);
  const cleanup=w.clean;
  w.clean=()=>{window.removeEventListener('message',onEnding);cleanup()};
  if(state.dialogueEnded)showDocumentLink();
  content.srcdoc=f.preview.replace('</script>',"log.addEventListener('toggle',()=>{if(log.open)parent.postMessage('dialogue-ended','*')});</script>")
  }
 }else if(t=='txt'||t==='dat'){
 let p=el('article','read'+(t!=='dat'&&(i===0||i>=6)?' paper':''),dec.decode(data));content.append(p);

 if(i===third&&(f===waitNote||f===question))content.append(personalButton(w,'Открыть USR-0151'));
 if(n=='I_AM_WHO_I_AM.txt'){let link=el('a','box','Google Drive ↗');link.href=p.textContent.match(/https:\/\/\S+/)[0];link.target='_blank';link.rel='noreferrer';content.append(link,btn('Открыть IDENTITY.zip',()=>{closeW(w);goNext(i)},'box'))}
 }else if(f.tc){
  const frame=el('div','tapeFrame'),pic=el('img'),stamp=el('span','tapeTime',f.tc);
  pic.src=url;pic.alt=n;
  frame.append(pic,stamp);content.classList.add('tapeScreen');content.append(frame);
  const frames=dirs[sourceMedia].files.filter(file=>file.tc),pos=frames.indexOf(f);
  function step(delta){if(wins.reader===w&&frames[pos+delta])view(i,frames[pos+delta])}
  const prev=btn('‹',()=>step(-1),'box'),next=btn('›',()=>step(1),'box');
  prev.title='Предыдущий кадр';next.title='Следующий кадр';prev.disabled=!pos;next.disabled=pos===frames.length-1;
  actions.append(prev,el('span','',(pos+1)+' / '+frames.length),next,btn('Масштаб ±',()=>content.classList.toggle('enlarged'),'box'));
  function keys(e){if(active!==w||w.hidden)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
  document.addEventListener('keydown',keys);
  w.clean=()=>{document.removeEventListener('keydown',keys);URL.revokeObjectURL(url)};
 }else if(t=='pdf'||t=='png'){
 actions.append(btn('Масштаб ±',()=>content.classList.toggle('zoom'),'box'));
 const pages=f.pageUrls||f.pages||[null];
 pages.forEach((src,index)=>{
  const pic=el('img','page');
  pic.src=f.pageUrls?src:src?'data:image/jpeg;base64,'+src:url;
  pic.alt=n+' · '+(index+1)+' / '+pages.length;content.append(pic)
 })
 }else{
 content.className='media';let m=el(t=='mp3'?'audio':'video');m.controls=true;m.playsInline=true;if(!split)m.src=url;m.onerror=()=>notice('Ошибка воспроизведения. Скачайте файл.');
 if(f===recording53){
  m.preload='metadata';
  if(state.unlocked54)actions.append(btn('История операций',open54,'box'));
  m.onended=()=>{
   if(state.unlocked54)return;
   state.watched53=true;save();
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else if(m.webkitDisplayingFullscreen)m.webkitExitFullscreen?.();
   schedule54()
  }
 }
 if(i===instruction&&n==='INSTRUCTION_47912.mp4')m.onended=()=>{
  if(state.instructionEnded)return;
  state.instructionEnded=true;save();revealJournal();
  if(here===instruction&&wins.explorer){
   browse(instruction);
   if(wins.reader===w)focusW(w)
  }
 };
 if(i===unsent&&n==='Call_Max.mp4')m.onended=()=>{
  if(state.callEnded)return;
  state.callEnded=true;save();revealAttempt();
  if(here===unsent&&wins.explorer){
   browse(unsent);
   const list=wins.explorer.querySelector('.catalog');list.scrollTop=list.scrollHeight;
   focusW(w)
  }
 };
 content.append(m);if(i===5)m.onended=async()=>{
 if(state.end)return;
 state.end=true;save();reveal();
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
 if(wins.reader===w)closeW(w);
 blackout(2850,()=>browse(5))
};
 }
 let download=el('a','box','Скачать ↓');download.href=url;download.download=n;actions.append(download);w.body.append(actions,content);
 if(i===sourceMedia&&canSeeUnsent())actions.append(btn('В корзину Дамиры',()=>{closeW(w);browse(deletedMedia)},'box'));
 if(f===journal52){
  actions.remove();
  const links=el('div','status');
  links.append(btn('← Назад',()=>closeW(w),'box'),btn('Написать бегемот_83',()=>{closeW(w);message52()},'box primary52'));
  actions.firstChild.remove();w.body.prepend(actions);w.body.append(links)
 }
 if(f===observation55)readObservation55(w,content);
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
function main(){browse(root)}
function openNotes(){
 if(wins.notes){focusW(wins.notes);wins.notes.querySelector('textarea').focus();return}
 const w=win('notes','Заметки',415,435,.68,.17),field=el('textarea','notePad'),status=el('div','status'),key=base+'.notes';
 field.setAttribute('aria-label','Заметки');field.placeholder='Запиши сюда пароли, время или свои версии…';
 const warn=()=>{status.textContent='Не удалось сохранить. Скопируй текст до закрытия окна.'};
 try{field.value=localStorage.getItem(key)||'';status.textContent='Автосохранение в этом браузере'}catch{warn()}
 field.oninput=()=>{try{localStorage.setItem(key,field.value);status.textContent='Сохранено в этом браузере'}catch{warn()}};
 const pad=el('div','noteArea'),echo=el('div','notePad noteEcho');
 echo.hidden=true;echo.setAttribute('aria-hidden','true');
 pad.append(field,echo);w.body.append(pad,status);field.focus();
 // Never write the apparition to the editable field or localStorage.
 let idle,typing;
 const events=['keydown','beforeinput','input','compositionstart','pointerdown','wheel'];
 function visible(){return !w.hidden&&!document.hidden&&active===w&&w.isConnected}
 function reset(){
  clearTimeout(idle);clearTimeout(typing);echo.hidden=true;echo.textContent='';
  if(visible())idle=setTimeout(whisper,151000)
 }
 function whisper(){
  if(!visible())return;
  const words='вы еще здесь?';
  let i=0;
  echo.textContent=field.value+(field.value&&!field.value.endsWith('\\n')?'\\n':'');
  const line=el('span');echo.append(line);echo.hidden=false;
  function type(){
   line.textContent=words.slice(0,++i);echo.scrollTop=echo.scrollHeight;
   if(i<words.length)typing=setTimeout(type,190)
  }
  type()
 }
 const observer=new MutationObserver(reset);
 observer.observe(w,{attributes:true,attributeFilter:['hidden','class']});
 for(const event of events)document.addEventListener(event,reset,true);
 document.addEventListener('visibilitychange',reset);
 w.clean=()=>{
  observer.disconnect();clearTimeout(idle);clearTimeout(typing);
  for(const event of events)document.removeEventListener(event,reset,true);
  document.removeEventListener('visibilitychange',reset)
 };
 reset()
}
function help(){let w=win('manual','Справка',525,410);w.body.append(el('div','scroll read',`В «Моих файлах» четыре папки. Начните с Lost Media, затем откройте 1. Вторая часть начинается с 83_RECOVERY в папке 2. В папке 3 начните с прочитайте.txt.

Нажмите ⋯ для просмотра свойств и истории файла. Прочерк означает, что дата неизвестна. Кнопка «Мои файлы» возвращает к четырём папкам.

`+`Пароли чувствительны к регистру. Подсказки лежат перед соответствующими архивами. Нажмите ← для возврата. Значок ✓ отмечает открытые файлы.

«Скрытые» показывает дополнительные файлы. В терминале введите help. Прогресс хранится на этом устройстве. Сброс доступен в меню «Пуск».`))}
function terminal(){
 let w=win('terminal','Терминал',575,385,.24,.25),log=el('div','scroll term'),out=el('div'),form=el('form'),cmd=el('input');cmd.id='cmd';cmd.autocomplete='off';cmd.spellcheck=false;
 function print(s){out.textContent+=s+'\n';log.scrollTop=log.scrollHeight}
 print('СИСТЕМА 85\nВведите help для просмотра доступных команд.\n');form.append('C:>',cmd);log.append(out,form);w.body.append(log);cmd.focus();log.onclick=()=>cmd.focus();
 let history=[],idx=0;cmd.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();idx=Math.min(history.length,Math.max(0,idx+(e.key=='ArrowUp'?-1:1)));cmd.value=history[idx]||''}};
 form.onsubmit=async e=>{e.preventDefault();let line=cmd.value.trim();cmd.value='';history.push(line);idx=history.length;print('> '+line);let [c,...args]=line.toLowerCase().split(/\s+/),a=args.join(' '),i=here,d=dirs[i],f=d?.files.find(x=>x.n.toLowerCase()==a);
 if(!a&&(c==='67'||c==='otchim151'||c==='отчим151')){
  cmd.disabled=true;
  try{
   if(c==='67'){
    print('ПОИСК ЗАПИСИ...\\nREC-006 — ОБНАРУЖЕНА\\nREC-007 — ОБНАРУЖЕНА\\n\\n67 — ЭТО НЕ СМЕШНО.');
    await delay(3500);
    if(w.isConnected)print('\\n83 БЫ ПОСМЕЯЛСЯ.')
   }else{
    print('ПРОВЕРКА ПОЛНОМОЧИЙ...');
    await delay(900);
    if(w.isConnected)print('\\nАДМИНИСТРАТОР: НЕТ\\nСОЗДАТЕЛЬ: НЕТ\\n\\nСТАТУС: ВЫШЕ СОЗДАТЕЛЯ\\n\\nДОСТУП ЗАПРЕЩЁН.')
   }
  }finally{cmd.disabled=false;if(w.isConnected&&active===w&&!w.hidden)cmd.focus()}
  return
 }
 if(!d)return;
 if(i===0&&missing&&!['help','exit','cls','time','restore'].includes(c))return print('83_RECOVERY не найдена');
 switch(c){
 case 'del':case 'rm':case 'rmdir':if(a.replace(/\.zip$/,'')==='83_recovery')eraseRecovery();else print('Доступ запрещён');break;
 case '151':await redScreen(cmd,out,log);break;
 case 'stirner':print('Единственный и его собственность.\n\nА кому принадлежат твои воспоминания?');break;
 case 'time':if(!a)timeWindow();else if(!setTime(a))print('Формат ЧЧ:ММ');break;
 case 'restore':
  if(!a)print('Использование: restore <ID>');
  else if(a!=='47912'||!state.callEnded)print('Операция не найдена.');
  else print(recoveredComment);
  break;
 case 'help':print('dir [-a]    список файлов\ncd <архив>  открыть архив\ncd ..       назад\nopen <имя>  просмотр файла\ncat <имя>   текстовый файл\ndel <папка> удалить архив\ntime ЧЧ:ММ  игровые часы\nrestore <ID>  восстановить повреждённые данные\npwd / date / whoami / cls / exit');break;
 case 'ls':case 'dir':print(i===root?entries.map(e=>e[0]).join('\n'):(a=='-a'?d.files:visible(i)).map(x=>x.n).concat(i===deletedMedia&&canSeeUnsent()?[dirs[unsent].title]:[]).concat(i===media&&canSeeBin()?['Корзина']:[]).concat(i===third?[dirs[memories].title,dirs[recovered].title]:[]).concat(d.next&&ready(i)?[d.next[0]+'.zip']:[]).join('\n'));break;
 case 'pwd':print('C:/'+route(i));break;
 case 'date':print(new Date(Date.now()+shift+offset).toLocaleString('ru'));break;
 case 'whoami':print('БЕГЕМОТ 85');break;
 case 'cat':case 'type':if(f?.n.endsWith('.txt')||f?.n==='RULES.dat'){print(dec.decode(bytes(f.b)));markRead(i,f.n);browse(i);focusW(w);cmd.focus()}else print('Текстовый файл не найден');break;
 case 'cd':case 'open':if(a==='..')browse(parent(i));else if(entries.some(([n])=>n.toLowerCase()===a.replace('_',' ')))await jump(entries.find(([n])=>n.toLowerCase()===a.replace('_',' '))[1]);else if(i===deletedMedia&&canSeeUnsent()&&a===dirs[unsent].title)browse(unsent);else if(i===media&&canSeeBin()&&a==='корзина')browse(deletedMedia);else if(i===third&&a==='воспоминания')browse(memories);else if(i===third&&a==='восстановлено')unlockRecovered();else if(f)view(i,f);else if(a==='recycle'&&dirs[8])recycle();else if(a=='83_recovery')browse(0);else if(d.next&&a.replace(/\.zip$/,'')==d.next[0].toLowerCase())goNext(i);else print('Путь не найден');break;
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
for(let [k,n,fn] of [['folder','Мои файлы',main],['terminal','Терминал',terminal],['notes','Заметки',openNotes],['help','Справка',help]]){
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
(async()=>{try{main();await load(0);let last=state.last||0;for(let i=1;i<=last;i++)await load(i,null,true);if(here===root&&wins.explorer)main()}catch(e){state.last=0;state.keys={};save();main();notice('Не удалось загрузить данные. Используйте HTTPS или локальный сервер.')}})()
