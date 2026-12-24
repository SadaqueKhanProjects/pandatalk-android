'use strict';
// The native edition stores progress in app-private preferences. The portable copy uses browser storage.
const android=window.PandaAndroid,mac=window.webkit?.messageHandlers?.panda,host=android||mac;
const mobileLayout=matchMedia('(max-width:859px)');
const onPhone=()=>!!android||mobileLayout.matches;
if(android)document.querySelector('link[href="phone.css"]').media='all';
const post=(op,text='',slow=false)=>{
  if(android)android.post(op,text,slow);
  else if(mac)mac.postMessage({op,text,slow});
};
let p, page='feed', turn=null, run=null, stack=[], feedResume=null, correctRun=0, lastGoal=false, quizLevel=0, quizType='mixed',filterLevel=0;
const stamp=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const today=()=>p.days[stamp()]||{n:0,ok:0,xp:0};
const stat=q=>p.cards[q.id]||{n:0,ok:0,box:0,release:0,due:0};
const all=()=>Object.keys(p.cards).map(id=>bank[id]).filter(Boolean);
const due=()=>all().filter(q=>stat(q).due<=Date.now()||(isLesson(q)&&ready(q))).sort((a,b)=>stat(a).due-stat(b).due);
const inLevel=q=>!p.level||p.level===q.lv;
function streak(){
  let k=today().n?0:1,n=0;
  while(p.days[stamp(-k)]?.n){n++;k++}
  return n;
}
let storageWarn=false;
function save(){
  const data=progressJSON();
  if(host)post('save',data);
  try{localStorage.setItem('pandaTalk.v1',data)}
  catch(e){if(!host&&!storageWarn){notify('Progress could not be saved. Allow browser storage.');storageWarn=true}}
}
function boot(data){
  if(p)return;
  p=Object.assign({xp:0,n:0,days:{},cards:{},saved:[],recent:[],skipped:{},affinity:{},last:null,
    py:true,goal:5,level:0,mode:'choose',auto:false,effects:true,quiz:[],checks:{},feedCount:0},data);
  lessonInit();quizLevel=p.level; filterLevel=p.level;
  if(p.lastScreen==='course'){page='course';draw();return}
  let q=bank[p.last]; if(!q||!inLevel(q))q=nextFeed();
  openCard(q);
}
function restoreNative(data){
  try{boot(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data),x=>x.charCodeAt(0)))))}
  catch(e){boot({})}
}
function localBoot(){let data={};try{data=JSON.parse(localStorage.getItem('pandaTalk.v1')||'{}')}catch{}boot(data)}

// Feed selection favours fresh scenes, interests and spaced retrieval. Skipping signals less interest.
// Keep related turns together. Insert short independent checks after a dialogue.
function nextFeed(){
  const eligible=q=>inLevel(q)&&!p.recent.slice(-5).includes(q.id);
  const waiting=all().filter(q=>!isLesson(q)&&inLevel(q)&&(stat(q).due<=Date.now()||stat(q).release&&p.n>=stat(q).release)&&!p.recent.slice(-1).includes(q.id));
  if(waiting.length && (Math.random()<.58 || waiting.some(q=>!stat(q).box)))
    return waiting.sort((a,b)=>stat(a).box-stat(b).box||stat(a).due-stat(b).due)[0];
  if(p.feedCount>=3){
    // Blend the chosen course into the classic feed, respecting a specific beginner filter.
    if(Math.random()<.5){
      const group=levelGroups[p.level||p.course.lv];
      const candidates=shuffle(group.filter(q=>!p.recent.slice(-5).includes(q.id)));
      return candidates.find(q=>ready(q))||candidates.find(q=>!stat(q).n)||candidates[0];
    }
    const pool=(Math.random()<.55?readings:words).filter(eligible);
    return shuffle(pool).sort((a,b)=>stat(a).n-stat(b).n)[0];
  }
  if(!p.n&&!p.recent.length)return scenes.find(s=>inLevel(s)).cards[0];
  const score=s=>{
    const n=s.cards.reduce((t,c)=>t+stat(c).n,0);
    const seen=p.recent.slice(-11).some(id=>bank[id]?.scene===s.id);
    return Math.random()*3 + Math.min(1.25,(p.affinity[s.art]||0)*.1) + (n?0:3)
      -Math.min(n,6)*.35-(seen?8:0)-Math.min(3,p.skipped[s.id]||0)*.6;
  };
  return scenes.filter(inLevel).map(s=>({s,x:score(s)})).sort((a,b)=>b.x-a.x)[0].s.cards[0];
}
function nextAfter(t){
  const q=t.q;
  if(q.kind==='chat'&&q.turn<2&&!t.review)return scenes[q.scene].cards[q.turn+1];
  return nextFeed();
}
function makeTurn(q,listen=false){
  if(isLesson(q))return lessonTurn(q,run?.list[run.index]?.skill||(page==='feed'?'read':pickSkill(q)));
  let chips=q.chunks?shuffle(q.chunks.map((_,i)=>i)):[];
  if(chips.length&&chips.every((v,i)=>v===i))chips.push(chips.shift());
  return {q,listen,mode:p.mode,chosen:[],chips,options:optionsFor(q),done:false,reveal:false,translate:false,review:false};
}
function openCard(q,listen=false,review=false){
  cleanMedia();
  turn=makeTurn(q,listen);turn.review=review;
  if(page==='feed'){
    p.last=q.id;p.recent.push(q.id);p.recent=p.recent.slice(-24);save();
  }
  draw();
  if(isLesson(q)?turn.listen||(turn.skill==='read'&&p.auto):p.auto||listen)say(q.zh);
}
function advance(skip=false){
  const t=turn;if(!t)return;
  if(!skip&&!t.done)return;
  if(page==='feed'){
    if(!t.done&&t.q.kind!=='chat')p.feedCount=0;
    if(!t.done&&t.q.kind==='chat'){p.skipped[t.q.scene]=(p.skipped[t.q.scene]||0)+1;p.feedCount=0}
    stack.push(t);stack=stack.slice(-20);
    const q=t.done?nextAfter(t):nextFeed();
    const review=!!stat(q).n&&(stat(q).due<=Date.now()||!!stat(q).release&&stat(q).release<=p.n);
    openCard(q,q.kind!=='chat'&&p.auto&&Math.random()<.33,review);return;
  }
  if(!run||!t.done)return;
  run.index++;
  if(run.index>=run.list.length){
    if((page==='hsk'||page==='course')&&run.name!=='Try again'){
      if(run.kind==='check')rememberCheck();
      p.quiz.unshift({ok:run.hits,n:run.list.length,name:run.name,date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'})});
      p.quiz=p.quiz.slice(0,30);save();
    }
    cleanMedia();turn=null;run.finished=true;draw();return;
  }
  const item=run.list[run.index];openCard(item.q,item.listen,page==='review');
}
function go(dest){
  if(page==='feed'&&turn)feedResume=turn;
  cleanMedia();page=dest;turn=null;run=null;
  p.lastScreen=dest==='course'?'course':'feed';save();
  if(dest==='feed'){
    if(feedResume&&inLevel(feedResume.q)){
      turn=feedResume;draw();
    }else openCard(nextFeed());
  }else draw();
}
function begin(name,items,kind='standard'){
  if(!items.length){notify('No cards in this selection.');return}
  run={name,kind,list:items,index:0,hits:0,xp:0,wrong:[],finished:false};
  openCard(items[0].q,items[0].listen,page==='review');
}
function study(name,list){begin(name,list.map(q=>({q,listen:false,skill:isLesson(q)?pickSkill(q):undefined})))}
function quiz(){
  const pool=list=>shuffle(list.filter(q=>!quizLevel||q.lv===quizLevel)).sort((a,b)=>stat(a).n-stat(b).n);
  const r=pool(readings),w=pool(words).filter(q=>!['还','着','得','了','过','长','行','几','呢','吗','吧','的'].includes(q.zh)||quizType==='words');
  const items=quizType==='words'?w.slice(0,10):quizType==='reading'?r.slice(0,10):[...r.slice(0,6),...w.slice(0,4)];
  begin(levelName[quizLevel]+' · '+quizNames[quizType],shuffle(items).map((q,i)=>({q,listen:quizType==='listening'||(quizType==='mixed'&&i%2===0)})));
}
// Correct answers move to longer intervals. Misses return in three other cards or ten minutes.
function earned(art){
  return scenes.some(s=>s.art===art&&s.cards.every(c=>stat(c).ok>0));
}
function score(ok,pick=-1){
  if(!turn||turn.done)return;
  stopIfBusy();
  const q=turn.q,s=stat(q),day=today(),now=Date.now(),before=day.n;
  const hadStamp=q.kind==='chat'&&earned(q.art);
  const bonus=ok&&q.kind==='chat'&&turn.mode!=='choose';
  const xp=ok?(bonus?15:10):2;
  s.n++;s.ok+=+ok;s.box=ok?Math.min(6,s.box+1):0;
  s.due=now+[600000,86400000,259200000,604800000,1209600000,2592000000,5184000000][s.box];
  s.release=ok?0:p.n+4;s.time=now;
  if(isLesson(q))lessonScore(turn,s,ok);
  p.cards[q.id]=s;p.n++;p.xp+=xp;day.n++;day.ok+=+ok;day.xp+=xp;p.days[stamp()]=day;
  if(q.kind==='chat'){
    for(const key of Object.keys(p.affinity))p.affinity[key]*=.96;
    p.affinity[q.art]=(p.affinity[q.art]||0)+1;
  }
  if(page==='feed'){
    p.feedCount=q.kind==='chat'?p.feedCount+1:0;
    if(q.kind==='chat'&&!turn.review&&q.turn<2)p.last=scenes[q.scene].cards[q.turn+1].id;
    else p.last=null;
  }
  if(run){run.hits+=+ok;run.xp+=xp;if(!ok)run.wrong.push(q)}
  correctRun=ok?correctRun+1:0;
  lastGoal=before<p.goal&&day.n>=p.goal;
  const stampWon=q.kind==='chat'&&!hadStamp&&earned(q.art);
  Object.assign(turn,{done:true,ok,pick,xp,goalHit:lastGoal,combo:correctRun,stampWon});
  save();draw();
  if(ok&&p.effects)celebrate(lastGoal||stampWon?30:8);
  if(p.auto)say(q.reply?.zh||q.zh);
}
function celebrate(n){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const base=$('.feedback')?.getBoundingClientRect();
  if(!base)return;
  for(let i=0;i<n;i++){
    const bit=document.createElement('i');bit.className='confetti';
    bit.style.cssText=`left:${base.x+base.width*.5}px;top:${base.top+18}px;--x:${(Math.random()-.5)*610}px;--y:-${Math.random()*170+55}px;background:${['#fb6b37','#edbc3d','#3acf9c','#ff9c80'][i%4]}`;
    document.body.append(bit);setTimeout(()=>bit.remove(),1100);
  }
}
function marked(q){return p.saved.includes(q.id)}
function mark(q){
  let had=marked(q);
  p.saved=had?p.saved.filter(id=>id!==q.id):[q.id,...p.saved];
  if(!had&&q.kind==='chat')p.affinity[q.art]=(p.affinity[q.art]||0)+2;
  save();if(page==='saved'&&!turn)draw();else{chromeUI();const el=$('.bookmark');if(el)el.outerHTML=bookmark(q)}
  notify(had?'Removed from Saved':'Added to Saved');
}

// Audio is opt-in outside listening drills. Only the Record action can ask for a microphone.
const lessonVoices=new Map(course.map(q=>[q.zh,q.id]));
let mic='off',timer,mediaStream,mediaRecorder,url,player,sequence=0;
function noVoice(){notify('Audio unavailable. You can still read the prompt.');}
function say(text,slow=false){
  if(mic==='live'||mic==='pending')return notify('Stop recording before playing audio.');
  const id=voices[text]||lessonVoices.get(text);
  if(!id)return noVoice();
  if(host){post('say',id,slow);return}
  // Only local recordings. Never fall through to a cloud-backed speech synthesiser.
  player?.pause();
  player=new Audio(window.offlineVoice?.[id]||'audio/'+id+'.mp3');
  player.playbackRate=slow?.72:1;
  player.play().catch(err=>{if(err.name!=='AbortError')noVoice()});
}
function cleanMedia(){
  sequence++;clearTimeout(timer);
  if(host)post('clear');
  if(mediaRecorder?.state==='recording')mediaRecorder.stop();
  mediaStream?.getTracks().forEach(t=>t.stop());mediaStream=null;
  if(url)URL.revokeObjectURL(url);
  player?.pause();player=null;url=null;mic='off';
}
function stopIfBusy(){if(mic==='live')stopRecording();else if(mic==='pending')cleanMedia()}
function micStatus(status){
  clearTimeout(timer);mic=status;
  if(mic==='live')timer=setTimeout(stopRecording,14800);
  if(['denied','error'].includes(mic)){
    notify(mic==='denied'?'To record, allow microphone access in the app permissions.':'Microphone unavailable. You can still practise out loud.');
    mic='off';
  }
  if($('#recorder'))$('#recorder').innerHTML=micButtons();
}
async function record(){
  if(mic==='live')return stopRecording();
  if(mic==='pending')return;
  cleanMedia();micStatus('pending');
  if(host){post('record');return}
  const seq=sequence;
  try{
    let stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(seq!==sequence){stream.getTracks().forEach(t=>t.stop());return}
    const rec=new MediaRecorder(stream),chunks=[];
    mediaStream=stream;mediaRecorder=rec;
    rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());if(seq!==sequence)return;
      url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));micStatus('ready');
    };
    rec.start();micStatus('live');
  }catch(e){if(seq===sequence){cleanMedia();micStatus(e.name==='NotAllowedError'?'denied':'error')}}
}
function stopRecording(){
  if(mic!=='live')return;
  clearTimeout(timer);if(host)post('end');else if(mediaRecorder?.state==='recording')mediaRecorder.stop();
}
function playClip(){
  if(host)return post('play');
  player?.pause();player=new Audio(url);player.play().catch(()=>micStatus('error'));
}
function micButtons(){
  return btn('record',icon(mic==='live'?'stop':'mic',17)+(mic==='pending'?'Waiting…':mic==='live'?'Stop':mic==='ready'?'Try again':'Record'),mic==='live'?'soft live':'soft')+
    (mic==='ready'?btn('playclip',icon('play',15)+'Play mine','soft'):'');
}
const recorder=()=>`<span id="recorder">${micButtons()}</span>`;

// Keep the feed controls close to the thumb. Stats open the full progress report.
function desktopChrome(){
  const day=today(),nDue=all().filter(q=>stat(q).due<=Date.now()||(isLesson(q)&&ready(q))).length,st=streak(),done=day.n>=p.goal;
  $('#sidebar').innerHTML=`<div class="brand">${panda}PandaTalk</div>
    <nav>${Object.entries(nav).map(([id,title],i)=> (i===4?'<hr>':'')+btn('nav:'+id,icon(id,21)+title+
    (id==='review'&&nDue?`<b>${nDue}</b>`:''),page===id?'selected':'')).join('')}</nav>
    <div class="bottomside">
      ${btn('settings',`<div class="goalcap">${icon(done?'trophy':'goal',19)}Daily goal</div><div class="goalscore"><strong>${day.n}</strong> / ${p.goal} cards</div>${meter(day.n,p.goal)}<div class="mountain"></div>${panda}`,'goaltile','Change daily goal')}
      ${btn('settings',icon('settings')+'Settings','settingsbtn')}
    </div>`;
  $('#top').innerHTML=`<div class="topname">${(turn||run)&&page!=='feed'?ico('exit','back','Back','soft',17):''}<h1>${nav[page]}</h1>
    ${page==='feed'?btn('settings',(p.level?levelName[p.level]:'Mixed feed')+icon('down',15),'filter','Change level'):''}</div>
    <div class="metrics">
    ${btn('nav:progress',icon('fire',22,true)+st+' day'+(st===1?'':'s'),'stat',st+' day streak')}
    ${btn('nav:progress',spark()+p.xp.toLocaleString()+' XP','stat','View experience')}
    <i></i>${btn('py','Pinyin <span class="toggle '+(p.py?'checked':'')+'"></span>','pybtn','Toggle pinyin',`aria-pressed="${p.py}"`)}</div>`;
}
function chromeUI(){
  if(!onPhone())return desktopChrome();
  const day=today(),nDue=all().filter(q=>stat(q).due<=Date.now()||(isLesson(q)&&ready(q))).length,st=streak(),done=day.n>=p.goal;
  const tabs={feed:'For you',course:'Course',chat:'Scenes',hsk:'Basics',review:'Review',saved:'Saved'};
  $('#sidebar').innerHTML=`<nav aria-label="Main navigation">${Object.entries(tabs).map(([key,title])=>
    btn('nav:'+key,icon(key,22)+'<span>'+title+'</span>'+(key==='review'&&nDue?'<b>'+nDue+'</b>':''),
    page===key?'selected':'',nav[key],page===key?'aria-current="page"':'')).join('')}</nav>`;
  const head=page==='feed'?panda+'<h1>PandaTalk</h1>':
    ((turn||run||page==='progress')?ico(page==='progress'?'nav:feed':'exit','back','Back','soft',18):'')+
    '<h1>'+({chat:'Scenes',hsk:'Basics'}[page]||nav[page])+'</h1>';
  $('#top').innerHTML=`<div class="phoneHead"><div class="topname">${head}</div>
    <div class="metrics">
    ${btn('nav:progress',icon('fire',20,true)+st,'stat',st+' day streak')}
    ${btn('nav:progress',spark()+p.xp.toLocaleString()+' XP','stat','Progress and XP')}
    ${ico('settings','settings','Settings','cog',20)}</div></div>
    ${turn?`<div class="daily">
    ${btn('settings',icon(done?'trophy':'goal',16)+'<span>Daily goal</span>'+meter(day.n,p.goal)+'<strong>'+day.n+'/'+p.goal+'</strong>','dayBtn','Daily goal and level')}
    ${btn('py','Pinyin <span class="toggle '+(p.py?'checked':'')+'"></span>','pybtn','Toggle pinyin',`aria-pressed="${p.py}"`)}</div>`:''}`;
}
function bookmark(q){return ico('mark','saved',marked(q)?'Remove bookmark':'Save card','bookmark '+(marked(q)?'marked':''),20,marked(q))}
function hero(t){
  const q=t.q,isChat=q.kind==='chat',hidden=t.listen&&!t.done&&!t.reveal;
  const title=t.review?'Review':t.listen?'Listening':labelOf(q);
  const count=isChat&&!t.review?`<span class="dots">·</span> ${q.turn+1} / 3`:'';
  const prompt=hidden?`<div class="wave">${[8,18,27,14,32,44,21,37,19,26,39,18,10,22,34,15,9].map(v=>`<b style="height:${v}px"></b>`).join('')}</div>`:parts(q);
  const trans=t.translate&&!hidden?`<div class="translation">${q.en}</div>`:'';
  return `<article class="hero ${q.zh.length>11?'long':''}">${poster(q.art)}
  <div class="scenehead"><div class="sceneinfo">${icon(isChat?'chat':t.listen?'listen':'hsk',17)} ${title} ${count}</div>${bookmark(q)}</div>
  <div class="speech">${prompt}${trans}</div>
  <div class="audio">${btn('say',icon('volume',20)+(hidden?'Play':''),'say','Play Mandarin')}${btn('slow',icon('slow',18)+'Slow','glass','Play slowly')}
  ${isChat||t.done?btn('translate',icon('translate',17)+(t.translate?'Hide meaning':'Translate'),'glass'):hidden?btn('reveal','Show text','glass'):''}</div></article>`;
}
function choices(t){
  const chat=t.q.kind==='chat';
  return `<div class="choices">${t.options.map((choice,i)=>`<div class="row">
    ${btn('pick:'+i,`<kbd>${i+1}</kbd>${chat?parts(choice):`<strong>${choice}</strong>`}`,'chooseRow')}
    ${chat?ico('hear:'+i,'volume','Listen to option '+(i+1),'speaker',18):icon('right',18)}</div>`).join('')}</div>`;
}
function builder(t){
  const q=t.q;
  const chip=(i,action,off=false)=>btn(action+':'+i,parts({zh:q.chunks[i],py:q.sounds[i]}),'chip'+(off?' used':''),'',off?'disabled':'');
  return `<div class="tray">${t.chosen.map(i=>chip(i,'unchip')).join('')||'<span>Choose the words in order</span>'}</div>
   <div class="tiles">${t.chips.map(i=>chip(i,'chip',t.chosen.includes(i))).join('')}</div>
   <div class="buttonrow">${btn('undo','Undo','link','',''+(t.chosen.length?'':'disabled'))}${btn('check','Check order '+icon('check',17),'primary','',t.chosen.length===q.chunks.length?'':'disabled')}</div>`;
}
function speaking(t){
  const q=t.q;
  return `<div class="speakBox"><div class="flex">${recorder()}<span class="muted">Say it aloud. Compare your reply with the model.</span></div>
    ${t.reveal?`<div class="model">${parts(q.reply)}${ico('model','volume','Listen to the model','soft')}<span>${q.reply.en}</span></div>
     <div class="buttonrow"><small>How did you do?</small>${btn('missed','Try again later','soft')}${btn('got','I got it '+icon('check',17),'primary')}</div>`:
     btn('reveal',icon('eye',18)+'Show model reply','primary')}</div>`;
}
function feedback(t){
  const q=t.q,chat=q.kind==='chat',miss=t.pick>=0?t.options[t.pick]:null;
  const outcome=t.stampWon?'New stamp · '+artNames[q.art]:t.goalHit&&t.ok?'Daily goal reached!':t.ok?(t.combo>=3?t.combo+' in a row!':'Nicely done!'):'Let’s practise that again';
  const line=chat?q.reply:q;
  const meaning=q.kind==='read'?q.choices[0]+' · '+q.en:line.en;
  const desc=chat?(!t.ok&&miss?'Your choice meant “'+miss.en+'” ':!t.ok&&t.mode==='build'?'Your order was different from the model. ':'')+q.tip:
    (!t.ok&&miss?'You chose “'+miss+'”. ':'')+(t.ok?'Next review in '+[0,1,3,7,14,30,60][stat(q).box]+' day'+(stat(q).box>1?'s.':'.'):'This card will come back for review.');
  const final=run&&run.index===run.list.length-1;
  return `<div class="feedback ${t.ok?'good':'again'}"><div class="outcome">${icon(t.ok?'check':'review',18)}${outcome}<span>+${t.xp} XP</span></div>
    <div class="model">${parts(line)}${ico('model','volume','Play model reply','soft',18)}${ico('modelslow','slow','Play model slowly','soft',18)}
    <span class="meaning">${meaning}</span></div><div class="tip">${desc}</div>${chat?btn('breakdown','Word by word '+icon('right',14),'breaklink'):''}
    </div><div class="buttonrow"><div class="flex">${recorder()}<span class="muted practiceNote">Compare your voice</span></div>
    ${btn('next',(final?'See results':chat&&q.turn<2&&!t.review?'Continue':'Next card')+icon('next',18),'primary')}</div>`;
}
function activity(t){
  if(isLesson(t.q))return lessonActivity(t);
  const q=t.q,chat=q.kind==='chat';
  const goal=q.goal||'What does this word mean?';
  return `${run?`<div class="runline"><span>${run.name}</span>${meter(run.index+(t.done?1:0),run.list.length)} <b>${run.index+1} / ${run.list.length}</b></div>`:''}
    ${hero(t)}
    ${t.done?feedback(t):`<div class="task"><div><span class="overline">${chat?'Your turn':'HSK '+q.lv+' · '+(t.listen?'Listening':q.kind==='word'?'Vocabulary':'Reading')}</span><h2>${goal}</h2></div>
    ${chat?tabs(modes,t.mode,'mode'):''}</div>
    ${!chat||t.mode==='choose'?choices(t):t.mode==='build'?builder(t):speaking(t)}`}
    ${onPhone()?(page==='feed'?`<div class="foot">
      ${stack.length?btn('prev',icon('back',16)+'Back','link'):btn('settings',(p.level?levelName[p.level]:'Mixed feed')+icon('down',14),'link')}
      <span class="swipeHint">Swipe the scene</span>
      ${t.done?'':btn('skip','Skip '+icon('next',16),'link')}
    </div>`:''):`<div class="foot"><div class="hints">${btn('keys',icon('keyboard',17),'icon','Keyboard shortcuts')}
    <span>${t.done?'<kbd>↵</kbd> Continue':!chat||t.mode==='choose'?'<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Answer':'<kbd>R</kbd> Record'}</span><span><kbd>Space</kbd> Listen</span></div>
    ${page==='feed'?`<div class="flex">${stack.length?btn('prev',icon('up',16)+'Back','link'):''}${t.done?'':btn('skip','Skip '+icon('down',16),'link')}</div>`:''}</div>`}`;
}
const quizNames={mixed:'Mixed',listening:'Listening',reading:'Reading',words:'Vocabulary'};
function conversations(){
  return heading('Pick a conversation','Follow a three-turn exchange. Choose a reply, build it from words or say it yourself.')+
    tabs(levelName,filterLevel,'filter')+`<div class="grid">${scenes.filter(s=>!filterLevel||s.lv===filterLevel).map(s=>{
    let n=s.cards.filter(c=>stat(c).ok>0).length;
    return btn('scene:'+s.id,`<div class="cover">${poster(s.art)}${pill('HSK '+s.lv)}</div><div class="caption"><strong>${s.title}</strong>${n===3?icon('check',17):'<small>'+n+' / 3</small>'}</div><p>${s.task}</p>`,'sceneCard')
  }).join('')}</div>`;
}
function practice(){
  return `<div class="feature">${poster(2)}<div><span class="overline">Quick practice</span><h2>Ten questions</h2><p>Reading, listening and vocabulary</p></div></div>
  <div class="panel quizpanel"><h3>Choose your level</h3>${tabs(levelName,quizLevel,'qlevel')}<h3>What would you like to practise?</h3>${tabs(quizNames,quizType,'qtype')}
  <p>${{mixed:'Five listening questions and five questions with text.',listening:'Listen first. Replay slowly or reveal the text when you need it.',reading:'Read a short sentence and answer a question about its meaning.',words:'Match ten Mandarin words with their English meanings.'}[quizType]}</p>
  ${btn('quiz','Start practice '+icon('next',18),'primary')}</div>
  <p class="fine">Beginner sets for HSK 1 and 2. For six skills across all bands, ${btn('nav:course','open Course','inlineLink')}.</p>
  ${p.quiz.length?'<h3>Recent results</h3>'+resultsTable():''}`;
}
function resultsTable(){
  return p.quiz.slice(0,5).map(v=>`<div class="history"><b>${v.name}</b><span>${v.date}</span><strong>${v.ok} / ${v.n}</strong></div>`).join('');
}
let collectionLimit=50;
function collection(saved){
  const list=saved?p.saved.map(id=>bank[id]).filter(Boolean):due();
  const listed=new Set(list);
  const trouble=all().filter(q=>!stat(q).box&&!listed.has(q));
  const after=all().filter(q=>stat(q).due>Date.now()).sort((a,b)=>stat(a).due-stat(b).due);
  const next=after[0]?new Date(stat(after[0]).due).toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'}):'';
  return heading(saved?'Your saved cards':list.length?list.length+' due for review':'You’re all caught up',
    saved?'Bookmark a prompt to keep it here for extra practice.':'Correct answers come back at longer intervals. Misses return sooner.')+
    (list.length?`${btn('study',saved?'Practise saved '+icon('next',17):'Review '+Math.min(20,list.length)+' '+icon('next',17),'primary')}${cardList(list,saved)}${list.length>collectionLimit?btn('loadMore','Show more','soft'):''}`:
      `<div class="empty">${panda}<h3>${saved?'No bookmarks yet':next?'Next review · '+next:'Start with a conversation'}</h3>${btn('nav:feed','Go to feed '+icon('next',16),'soft')}</div>`)+
    (trouble.length&&!saved?'<h3>Missed recently</h3>'+cardList(trouble,false)+(trouble.length>collectionLimit?btn('loadMore','Show more','soft'):''):'')+
    (!saved&&after.length?'<h3>Review ahead</h3>'+cardList(after.filter(q=>stat(q).box>0).slice(0,15),false):'');
}
function cardList(list,saved){
  return `<div class="cardList">${list.slice(0,collectionLimit).map(q=>`<div class="listRow">${btn('card:'+q.id,`${parts(q)}<span class="desc">${labelOf(q)} · ${bandName(q.lv)}</span>`,'item')}${ico('listen:'+q.id,'volume','Play Mandarin','soft')}${saved?ico('unmark:'+q.id,'saved','Remove bookmark','ink',18,true):''}</div>`).join('')}</div>`;
}
function progress(){
  const ok=all().reduce((sum,q)=>sum+stat(q).ok,0);
  const n=scenes.filter(s=>s.cards.every(c=>stat(c).ok>0)).length;
  const ds=Array.from({length:7},(_,i)=>p.days[stamp(i-6)]?.n||0),max=Math.max(...ds,p.goal);
  const badges=[['First words',p.n,1,'Answer a card'],['On a roll',streak(),3,'Practise 3 days in a row'],['Chatterbox',n,5,'Complete 5 conversations'],['Wordsmith',words.filter(q=>stat(q).ok>0).length,50,'Learn 50 words']];
  return heading('Your week','Every answer counts towards your daily goal, including the ones you learn from.')+
   `<div class="stats">${[['Cards answered',p.n],['Accuracy',p.n?Math.round(100*ok/p.n)+'%':'—'],['Conversations',n+' / '+scenes.length],['Day streak',streak()]].map(([k,v])=>`<div class="panel"><strong>${v}</strong><p>${k}</p></div>`).join('')}</div>
   <div class="panel chart">${ds.map((v,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);return `<div><b>${v}</b><i style="height:${4+100*v/max}px" class="${v>=p.goal?'hit':''}"></i><small>${i===6?'Today':fmtDay(d)}</small></div>`}).join('')}</div>
   <h3>Course progress</h3>
   <div class="progressBands">${bands.slice(1).map((v,i)=>{const group=levelGroups[i+1],count=group.filter(q=>stat(q).n).length;
     return btn('visitBand:'+(i+1),'<b>HSK '+v+'</b>'+meter(count,group.length)+'<span>'+number(count)+' / '+number(group.length)+'</span>'+icon('right',14),'bandProgress')}).join('')}</div>
   <h3>Conversation passport · ${artNames.filter((_,i)=>earned(i)).length} / 8</h3>
   <p class="fine">Get all three replies right in a conversation to collect its stamp. Choose a place to practise.</p>
   <div class="passport">${artNames.map((name,i)=>btn('place:'+i,poster(i)+'<span>'+(earned(i)?icon('check',16):'')+name+'</span>',earned(i)?'stamp earned':'stamp')).join('')}</div>
   <h3>Badges</h3><div class="badges">${badges.map(([name,count,total,goal])=>`<div class="panel ${count>=total?'won':''}">${icon('trophy',22)}<div><strong>${name}</strong><p>${goal}</p>${meter(count,total)}</div></div>`).join('')}</div>
   ${p.quiz.length?'<h3>HSK practice</h3>'+resultsTable():''}`;
}
function summary(){
  if(run.kind==='check')return checkResults();
  const drill=run.kind==='focus';
  const chat=page==='chat';
  const courseRun=page==='course';
  return `<div class="end panel">${panda}<h2>${chat?'Conversation complete':run.name+' complete'}</h2>
    <p>${run.hits} of ${run.list.length} correct · +${run.xp} XP</p>
    <div class="flex">${run.wrong.length?btn('retry','Retry missed ('+run.wrong.length+')','primary'):drill?'':courseRun?btn('startCourse','Next round '+icon('next',17),'primary'):btn('nav:feed','Back to feed '+icon('next',17),'primary')}
    ${btn('exit',chat?'More conversations':courseRun?'Course home':page==='hsk'?'More practice':'Back to list','soft')}</div></div>
    ${courseRun?freeReply():''}
    ${chat?'<h3>Your conversation</h3>'+run.list.map(({q})=>`<div class="panel transcript">${[q,q.reply].map((s,i)=>`<div>${ico((i?'reply:':'listen:')+q.id,'volume','Play line','soft')}${parts(s)}<span class="desc">${s.en}</span></div>`).join('')}</div>`).join(''):run.wrong.length?'<h3>To revisit</h3>'+cardList(run.wrong,false):''}`;
}
function draw(){
  document.querySelectorAll('.confetti').forEach(bit=>bit.remove());
  chromeUI();
  const content=$('#content');
  content.className=turn?(isLesson(turn.q)?'active isCourse':'active'):'';
  content.innerHTML=turn?activity(turn):run?.finished?summary():({course:coursePage,chat:conversations,hsk:practice,review:()=>collection(false),saved:()=>collection(true),progress})[page]();
  $('#main').scrollTop=0;
  if(turn?.done && !isLesson(turn.q) && $('#main').scrollHeight>$('#main').clientHeight+60){
    const delta=$('.buttonrow')?.getBoundingClientRect().bottom-$('#main').clientHeight;
    if(delta>0)$('#main').scrollTop=Math.min(delta+15,$('.feedback').offsetTop-16);
  }
}

function breakdown(q){
  if(isLesson(q))return wordSheet(q);
  const modal=$('#modal');
  modal.innerHTML=`<div class="modalheader"><h2>Word by word</h2>${ico('close','close','Close')}</div>
    <div class="segments">${q.chunks.map((zh,i)=>btn('chunk:'+i,parts({zh,py:q.sounds[i]})+'<span>'+q.glosses[i]+'</span>'+icon('volume',17),'segment')).join('')}</div>
    <p class="fine">${q.tip}</p>
    <div class="flex">${btn('model',icon('volume',17)+'Full reply','primary')}${btn('modelslow',icon('slow',17)+'Slow','soft')}</div>`;
  modal.showModal();
}
function settings(keys=false){
  const modal=$('#modal');
  const toggle=(name,label)=>btn('toggle:'+name,label+'<span class="toggle '+(p[name]?'checked':'')+'"></span>','setting','',`aria-pressed="${p[name]}"`);
  const shortcuts=[['1 / 2 / 3','Choose an answer'],['Space','Play Mandarin'],['Shift + Space','Play slowly'],['T','Toggle translation'],['B','Bookmark'],['R','Record or stop'],['Enter','Check or continue'],['↓ / ↑','Skip or go back in the feed'],['Esc','Close this window'],['?','Keyboard shortcuts']];
  modal.innerHTML=`<div class="modalheader"><h2>${keys?'Keyboard shortcuts':'Settings'}</h2>${ico('close','close','Close')}</div>`+
   (keys?shortcuts.map(([k,v])=>`<div class="setting"><span>${v}</span><kbd>${k}</kbd></div>`).join(''):
    `<h3>Feed level</h3>${tabs(['Mixed','HSK 1','HSK 2'],p.level,'level')}<h3>Daily goal</h3>${tabs({3:'3 cards',5:'5 cards',10:'10 cards',20:'20 cards'},p.goal,'goal')}
    ${toggle('py','Show pinyin')}${toggle('auto','Play each new prompt aloud')}${toggle('effects','Celebrate correct answers')}
    ${btn('nav:progress','Progress and badges'+icon('right',16),'setting')}
    ${onPhone()?'<p class="fine">Swipe a scene to move through the feed. Tap XP for progress.</p>':btn('keys','Keyboard shortcuts'+icon('right',16),'setting')}
    ${btn('nav:course','Course · HSK 1 to 7–9'+icon('right',16),'setting')}
    <p class="fine">PandaTalk Offline 2.1 · Mandarin audio is synthesised. Progress stays on this device. Speak mode is self-assessed. Your last clip is discarded when you change cards. Listening drills always try to play audio.</p>`);
  if(!modal.open)modal.showModal();
}
function act(action){
  if(!p)return;
  const [op,arg]=action.split(':'),t=turn,q=t?.q,i=+arg;
  if(op==='nav'){collectionLimit=50;if($('#modal').open)$('#modal').close();return go(arg)}
  if(op==='band'||op==='visitBand'){p.course.lv=i;p.course.topic='all';save();return op==='band'?draw():go('course')}
  if(op==='route'){p.course.view=arg;save();return draw()}
  if(op==='checkLevel')return startCheck();
  if(op==='focus'&&checkedSkills.includes(arg))return startCheck(arg);
  if(op==='track'){p.course.mode=arg;save();return draw()}
  if(op==='startCourse'||op==='resumeCourse')return startCourse(op==='resumeCourse');
  if(op==='credits')return credits();
  if(op==='loadMore'){const y=$('#main').scrollTop;collectionLimit+=50;draw();$('#main').scrollTop=y;return}
  if(op==='exit')return go(page);
  if(op==='settings'||op==='keys')return settings(op==='keys');
  if(op==='close')return $('#modal').close();
  if(op==='toggle'||op==='goal'||op==='level'||op==='py'){
    if(op==='toggle')p[arg]=!p[arg];else if(op==='py')p.py=!p.py;else p[op]=i;
    if(op==='level'){
      filterLevel=i;quizLevel=i;stack=[];feedResume=null;
      if(page==='feed'&&!inLevel(q)){p.feedCount=0;openCard(nextFeed())}
    }
    save();const pos=$('#main').scrollTop;draw();$('#main').scrollTop=pos;
    if($('#modal').open)settings();return;
  }
  if(op==='filter'){filterLevel=i;return draw()}
  if(op==='qlevel'){quizLevel=i;return draw()}
  if(op==='qtype'){quizType=arg;return draw()}
  if(op==='quiz')return quiz();
  if(op==='study')return study(page==='saved'?'Saved':'Review',page==='saved'?p.saved.map(id=>bank[id]).filter(Boolean):due().slice(0,20));
  if(op==='retry'){
    const items=run.list.filter(item=>run.wrong.includes(item.q));
    if(run.kind==='course'){p.course.queue=items.map(({q,skill})=>[q.id,skill]);save()}
    return begin('Try again',items,run.kind==='check'?'focus':run.kind);
  }
  if(op==='place'){
    const group=scenes.filter(s=>s.art===i);
    const s=group.find(s=>inLevel(s)&&s.cards.some(c=>!stat(c).ok))||group.find(inLevel)||group[0];
    go('chat');return study(s.title,s.cards);
  }
  if(op==='scene')return study(scenes[i].title,scenes[i].cards);
  if(op==='card')return study(labelOf(bank[arg]),[bank[arg]]);
  if(op==='listen')return say(bank[arg].zh);
  if(op==='reply')return say(bank[arg].reply.zh);
  if(op==='unmark')return mark(bank[arg]);
  if(!t&&replyAction(op))return;
  if(!t)return;
  if(isLesson(q)&&handleLesson(op,arg,t,i))return;
  if(op==='skip'&&page==='feed')return advance(true);
  if(op==='prev'&&page==='feed'&&stack.length){
    cleanMedia();turn=stack.pop();p.last=turn.done?null:turn.q.id;save();return draw();
  }
  if(op==='next')return advance();
  if(op==='mark')return mark(q);
  if(isLesson(q)&&!t.reveal&&!t.done&&['build','speak'].includes(t.skill)&&['say','slow'].includes(op))return;
  if(op==='say'||op==='slow')return say(q.zh,op==='slow');
  if(op==='hear')return say(t.options[i].zh);
  if(op==='model'||op==='modelslow')return say(q.reply?.zh||q.zh,op==='modelslow');
  if(op==='record'&&$('#recorder'))return record();
  if(op==='playclip')return playClip();
  if(op==='translate'&&(q.kind==='chat'||t.done)){t.translate=!t.translate;return draw()}
  if(op==='breakdown')return breakdown(q);
  if(op==='chunk'){
    const chunk=q.chunks[i].replace(/[，。！？]/g,'');
    // Preserve the contextual pronunciation of ambiguous short particles.
    if(['得','还','了','着','过'].includes(chunk)){notify('Listen for this part in the full sentence.');return say(q.reply.zh,true)}
    return say(chunk,true);
  }
  if(t.done)return;
  if(op==='mode'){cleanMedia();p.mode=t.mode=arg;t.reveal=false;save();return draw()}
  if(op==='pick'&&(q.kind!=='chat'||t.mode==='choose'))return score(t.options[i]===keyOf(q),i);
  if(op==='reveal'){stopIfBusy();t.reveal=true;return draw()}
  if(op==='got'||op==='missed')return score(op==='got');
  if(t.mode==='build'&&q.chunks){
    if(op==='chip'&&!t.chosen.includes(i))t.chosen.push(i);
    if(op==='unchip')t.chosen=t.chosen.filter(j=>j!==i);
    if(op==='undo')t.chosen.pop();
    if(op==='check'&&t.chosen.length===q.chunks.length){
      const plain=s=>s.replace(/[，。！？、 ]/g,'');
      const output=plain(t.chosen.map(j=>q.chunks[j]).join(''));
      const exact=output===plain(q.reply.zh);
      return score(exact);
    }
    draw();
  }
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button[data-do]');
  if(target&&!target.disabled){target.blur();act(target.dataset.do)}

});
document.addEventListener('keydown',event=>{
  if(event.target.id==='dictation'){
    if(event.key==='Enter'&&!event.isComposing){event.preventDefault();act('writeCheck')}
    return;
  }
  if(event.target.closest('select,textarea,input'))return;
  if(event.metaKey||event.ctrlKey||event.altKey||event.isComposing||$('#modal').open)return;
  if(event.target.closest('button')&&['Enter',' '].includes(event.key))return;
  const k=event.key.toLowerCase();
  const a={'1':'pick:0','2':'pick:1','3':'pick:2',' ':event.shiftKey?'slow':'say',
    enter:turn?.done?'next':turn?.mode==='build'?'check':'',arrowdown:'skip',arrowup:'prev',
    t:'translate',r:'record',b:'mark','?':'keys',escape:page==='feed'?'':'exit'}[k];
  if(a&&(turn||k==='?')){event.preventDefault();if(!event.repeat)act(a)}
});
window.addEventListener('pagehide',cleanMedia);
// System Back closes an overlay or exits a drill before leaving the feed.
function phoneBack(){
  if($('#modal').open){$('#modal').close();return true}
  if(mic==='live'||mic==='pending'){stopIfBusy();return true}
  if(page!=='feed'){go(turn||run?page:'feed');return true}
  return false;
}
let gesture=null;
document.addEventListener('touchstart',event=>{
  gesture=null;
  if(page!=='feed'||!turn||event.touches.length!==1||!event.target.closest('.hero')||event.target.closest('button'))return;
  const t=event.touches[0];gesture={x:t.clientX,y:t.clientY,time:Date.now()};
},{passive:true});
document.addEventListener('touchcancel',()=>{gesture=null},{passive:true});
document.addEventListener('touchend',e=>{
  if(!gesture)return;
  const start=gesture;gesture=null;
  const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;
  if(Math.abs(dx)<52 || Math.abs(dx)<Math.abs(dy)*1.5 || Date.now()-start.time>900)return;
  if(dx>0&&!stack.length){notify('This is the first card.');return}
  act(dx<0?'skip':'prev');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('#content').animate([{transform:'translateX('+(dx<0?32:-32)+'px)',opacity:.5},{transform:'translateX(0)',opacity:1}],{duration:195,easing:'ease-out'});
},{passive:true});
window.addEventListener('pageshow',()=>{if(p)chromeUI()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&p)chromeUI();else if(!host){cleanMedia();micStatus('off')}});
mobileLayout.addEventListener('change',()=>{if(p)draw()});
if(host){post('load');setTimeout(localBoot,2000)}else localBoot();
