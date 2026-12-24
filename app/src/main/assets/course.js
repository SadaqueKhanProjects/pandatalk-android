// The two hosts share the same syllabus, audio IDs, answers and scheduling.
const topics={
  greetings:['Introductions',4,'Greet a new neighbour. Ask where they live.'],
  daily_actions:['Daily routines',7,'Describe your morning. Change one detail for the weekend.'],
  transport:['Getting around',2,'Ask for directions. Explain where you need to arrive and when.'],
  food:['Food & drink',3,'Order something you like. Ask whether you can change one ingredient.'],
  shopping:['Shopping',6,'Ask about a price. Explain why you want a different item.'],
  family:['Family',4,'Introduce a relative. Describe something you do together.'],
  identity:['People',4,'Introduce yourself. Find out one thing you have in common.'],
  location:['Places',1,'Describe a place near you. Tell a friend how to find it.'],
  time:['Plans & time',2,'Suggest a time to meet. Your friend is busy, so suggest another.'],
  questions:['Asking questions',0,'Ask a follow-up question. Then answer it from another point of view.'],
  numbers:['Numbers',6,'Give a price or quantity. Ask the other person to confirm it.'],
  feelings:['Feelings',4,'Tell a friend how you feel today. Explain what happened.'],
  school_work:['Study & work',7,'Describe what you are working on. Ask a colleague for help.'],
  sports_leisure:['Sport & free time',4,'Invite a friend to an activity. Explain why you enjoy it.'],
  health_body:['Health',7,'Describe how you feel. Say when you first noticed it.'],
  weather_state:['Weather',1,'Say what the weather is like. Suggest a change of plan.'],
  nature:['Nature',1,'Describe a place outdoors. Compare it with where you live.'],
  society:['Society',1,'Describe a change in your neighbourhood. Who benefits from it?'],
  culture:['Culture',3,'Explain a local custom. Compare it with a tradition you know.'],
  science:['Science',7,'Explain a useful discovery to a friend. Give a practical example.'],
  economy:['Economy',6,'Describe a price change. Explain how it affects a family.'],
  objects_misc:['Everyday things',6,'Describe an object without naming it. Explain its use.'],
  misc:['Other situations',5,'Say the same thing in your own words. Ask what happens next.']
};
const bands=['','1','2','3','4','5','6','7–9'];
const bandName=n=>'HSK '+bands[n];
const tracks={auto:'Guided',read:'Read',listen:'Listen',gap:'Word gap',build:'Build',write:'Dictation',speak:'Speak'};
const skills=Object.keys(tracks).slice(1);
const help={
  auto:'Practise all six skills. Revisit mistakes, review older sentences and learn new ones.',
  read:'Read the Mandarin and choose its English meaning.',
  listen:'Listen without the text. Choose the closest English meaning.',
  gap:'Listen for the missing word, then choose the matching tile.',
  build:'Rebuild the Mandarin sentence from shuffled parts.',
  write:'Write what you hear in Chinese or pinyin. Tone numbers also work.',
  speak:'Say it from memory, compare with the recording, then try your own version.'
};
const skillBit=skill=>1<<skills.indexOf(skill);
const ready=q=>!!stat(q).n&&(stat(q).due<=Date.now()||!!stat(q).release&&stat(q).release<=p.n);
const isLesson=q=>q?.kind==='lesson';
const levelGroups={},topicGroups={},wordGroups={};
const course=lessonRows.map(([id,topic,zh,py,en,ids],index)=>{
  const lv=Number(id[3]),art=topics[topic][1];
  const q=put({id,kind:'lesson',lv,topic,art,zh,py,en,ids,index});
  (levelGroups[lv]??=[]).push(q);
  (topicGroups[lv+topic]??=[]).push(q);
  (wordGroups[lv]??=new Set());
  for(const i of ids)wordGroups[lv].add(i);
  return q;
});
for(const lv of Object.keys(wordGroups))wordGroups[lv]=[...wordGroups[lv]];
const cleanHan=s=>s.replace(/[^\u4e00-\u9fff]/g,'');
const safeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const term=i=>({zh:lexicon[i][0],py:lexicon[i][1],en:lexicon[i][2]});
const number=n=>n.toLocaleString('en-GB');
function lessonInit(){
  p.course=Object.assign({lv:1,topic:'all',mode:'auto',view:'practice'},p.course);
  if(!levelGroups[p.course.lv])p.course.lv=1;
  if(!topicGroups[p.course.lv+p.course.topic])p.course.topic='all';
  if(!Object.hasOwn(tracks,p.course.mode))p.course.mode='auto';
  // Rehydrate only course records. Keep v1 cards, goal, XP, stamps and bookmarks intact.
  for(const [id,v] of Object.entries(p.cards)){
    if(Array.isArray(v)){
      const [n,ok,box,due,release,time,passed,tried,failed,last]=v;
      p.cards[id]={n,ok,box,due,release,time,passed,tried,failed,last};
    }
  }
}
function progressJSON(){
  const cards={};
  for(const [id,s] of Object.entries(p.cards)){
    cards[id]=isLesson(bank[id])?[s.n,s.ok,s.box,s.due,s.release,s.time,s.passed,s.tried,s.failed,s.last]:s;
  }
  return JSON.stringify({...p,cards});
}
function lessonScore(t,s,ok){
  const bit=skillBit(t.skill);
  s.tried=(s.tried||0)|bit;
  s.passed=ok?(s.passed||0)|bit:(s.passed||0)&~bit;
  s.failed=ok?(s.failed||0)&~bit:(s.failed||0)|bit;
  s.last=t.skill;
  // A correct answer in a different skill must not hide a previous mistake.
  if(s.failed){s.box=0;s.due=Date.now()+600000;s.release=p.n+4}
  if(run?.kind==='course'&&p.course.queue){
    const remaining=p.course.queue.filter(([id])=>id!==t.q.id);
    p.course.queue=remaining.length?remaining:null;
  }
}
function pickSkill(q,preferred='auto',i=0){
  if(preferred!=='auto')return preferred;
  const s=stat(q);
  const missed=skills.find(k=>s.failed&skillBit(k));
  if(missed)return missed;
  // First exposure varies within a round. Each subsequent visit targets another skill.
  const start=s.n?(skills.indexOf(s.last)+1)%skills.length:i%skills.length;
  const order=[...skills.slice(start),...skills.slice(0,start)];
  return order.find(k=>!(s.passed&skillBit(k)))||order[0];
}
function planCourse(){
  const {lv,topic,mode}=p.course;
  const group=topic==='all'?levelGroups[lv]:topicGroups[lv+topic];
  const fresh=[],miss=[],review=[],more=[];
  for(const q of shuffle(group)){
    const s=stat(q);
    if(ready(q)&&s.failed&&(mode==='auto'||s.failed&skillBit(mode)))miss.push(q);
    else if(mode==='auto'?!s.n:!(s.tried&skillBit(mode)))fresh.push(q);
    else if(ready(q)&&mode==='auto')review.push(q);
    else more.push(q);
  }
  const oldest=(a,b)=>stat(a).due-stat(b).due;
  miss.sort(oldest);review.sort(oldest);more.sort((a,b)=>stat(a).time-stat(b).time);
  const list=miss.splice(0,4);
  // Reserve space for new material even when returning after a long break.
  list.push(...review.splice(0,3),...fresh.slice(0,10),...miss,...review,...more);
  return list.slice(0,10).map((q,i)=>[q.id,pickSkill(q,mode,i)]);
}
function startCourse(resume=false){
  const c=p.course;
  if(!resume||!c.queue?.length)c.queue=planCourse();
  const items=c.queue.map(([id,skill])=>({q:bank[id],skill})).filter(v=>v.q);
  if(!items.length){c.queue=null;save();return draw()}
  save();
  begin(bandName(items[0].q.lv)+' · '+(resume?'Resume':tracks[c.mode]),items,'course');
}
function chooseAlternatives(q){
  // Match topic and level first. Exclude homophones and identical English meanings.
  const out=[q.en], meanings=new Set([meaningKey(q.en)]), spoken=new Set([q.py]);
  function meaningKey(s){return s.toLowerCase().replace(/[^a-z0-9]/g,'')}
  function scan(list){
    const start=Math.floor(Math.random()*list.length);
    for(let i=0;i<list.length&&out.length<3;i++){
      const alt=list[(start+i)%list.length],key=meaningKey(alt.en);
      if(meanings.has(key)||spoken.has(alt.py)||alt.zh===q.zh)continue;
      meanings.add(key);spoken.add(alt.py);out.push(alt.en);
    }
  }
  scan(topicGroups[q.lv+q.topic]);if(out.length<3)scan(levelGroups[q.lv]);
  return shuffle(out);
}
function gapTask(q){
  const indices=shuffle(q.ids.map((_,i)=>i));
  const at=indices.find(i=>lexicon[q.ids[i]][0].length>1)??indices[0];
  const word=term(q.ids[at]), pool=wordGroups[q.lv], options=[word];
  const start=Math.floor(Math.random()*pool.length);
  for(let pass=0;pass<2&&options.length<3;pass++)for(let i=0;i<pool.length&&options.length<3;i++){
    const other=term(pool[(i+start)%pool.length]);
    if(!pass&&other.zh.length!==word.zh.length)continue;
    if(!q.zh.includes(other.zh)&&options.every(o=>o.zh!==other.zh&&o.py!==other.py))options.push(other);
  }
  let pos=0;
  for(let i=0;i<at;i++)pos=q.zh.indexOf(lexicon[q.ids[i]][0],pos)+lexicon[q.ids[i]][0].length;
  pos=q.zh.indexOf(word.zh,pos);
  return {answer:word.zh,options:shuffle(options),gap:q.zh.slice(0,pos)+' ＿ '+q.zh.slice(pos+word.zh.length),
    gapPy:q.ids.map((id,i)=>i===at?'___':lexicon[id][1]).join(' ')};
}
function lessonTurn(q,task){
  const skill=task||pickSkill(q);
  const t={q,skill,mode:skill,listen:['listen','gap','write'].includes(skill),done:false,reveal:false,chosen:[],draft:'',options:[]};
  if(['read','listen'].includes(skill)){t.options=chooseAlternatives(q);t.answer=q.en}
  if(skill==='gap')Object.assign(t,gapTask(q));
  if(skill==='build'){
    // Group long sentences into a maximum of nine movable chunks.
    const width=Math.ceil(q.ids.length/9);
    t.tiles=[];
    for(let i=0;i<q.ids.length;i+=width){
      const group=q.ids.slice(i,i+width).map(term);
      t.tiles.push({zh:group.map(o=>o.zh).join(''),py:group.map(o=>o.py).join(' ')});
    }
    t.chips=shuffle(t.tiles.map((_,i)=>i));
    if(t.chips.map(i=>t.tiles[i].zh).join('')===cleanHan(q.zh))t.chips.push(t.chips.shift());
  }
  return t;
}
// Accept pinyin written with accents, bare letters, or tone numbers. Retain the ü distinction.
function spelling(s){
  return s.toLowerCase().replaceAll('u:','v').normalize('NFD').replace(/u\u0308/g,'v').replace(/[^a-z]/g,'');
}
function toneKey(s){
  const marks=['','\u0304','\u0301','\u030c','\u0300'];
  return s.toLowerCase().normalize('NFD').replaceAll('u:','v').replace(/u\u0308/g,'v').replace(/[^a-z1-5\u0300\u0301\u0304\u030c]/g,'').replace(/[\u0300\u0301\u0304\u030c]/g,c=>String(marks.indexOf(c)));
}
function dictation(q,text){
  const value=text.trim();
  if(!value)return false;
  if(cleanHan(value))return !/[a-z0-9]/i.test(value)&&cleanHan(value)===cleanHan(q.zh);
  if(spelling(q.py)!==spelling(value))return false;
  const typed=toneKey(value);
  if(!/[1-5]/.test(typed))return true;
  const numbered=q.py.split(' ').map(w=>spelling(w)+(toneKey(w).match(/[1-4]/)?.[0]||'5')).join('');
  return typed===toneKey(q.py)||typed===numbered||typed===numbered.replaceAll('5','');
}

function coursePage(){
  const c=p.course,group=levelGroups[c.lv],pool=c.topic==='all'?group:topicGroups[c.lv+c.topic];
  const count=group.filter(q=>stat(q).n).length;
  const done=group.filter(q=>stat(q).passed===63).length;
  const waiting=pool.filter(ready).length;
  const seen=pool.filter(q=>c.mode==='auto'?stat(q).n:stat(q).tried&skillBit(c.mode)).length;
  const opts=Object.entries(topics).filter(([k])=>topicGroups[c.lv+k]).sort((a,b)=>a[1][0].localeCompare(b[1][0]));
  const sizes=[0,4,2,3,1,6,0,7],left=c.queue?.length;
  const available=pool.length-seen;
  return `<div class="feature courseBanner">${poster(sizes[c.lv])}<div><span class="overline">Offline course · ${number(course.length)} sentences</span>
    <h2>${bandName(c.lv)} · ${['','First steps','Daily life','Everyday stories','Longer exchanges','Express opinions','Ideas & detail','Advanced'][c.lv]}</h2>
    <p>${number(count)} of ${number(group.length)} studied · ${number(done)} passed all six skills</p>
    ${meter(count,group.length)}</div></div>
    ${left?btn('resumeCourse',icon('play',16)+'Resume · '+bandName(bank[c.queue[0][0]].lv)+' · '+left+' left','resumeCourse'):''}
    <div class="panel route">
      <div class="routeTop"><h3>Level</h3><small>Choose any band</small></div>
      <div class="levelRail">${bands.slice(1).map((v,i)=>btn('band:'+(i+1),v,c.lv===i+1?'activeBand':'','HSK '+v,'aria-pressed="'+(c.lv===i+1)+'"')).join('')}</div>
      <div class="routeTabs">${tabs({practice:'Practice',check:'Level check'},c.view,'route')}</div>
      ${c.view==='check'?checkPanel(c.lv):practicePanel()}
    </div>
    <p class="fine">HSK bands are approximate. Scores are for practice and do not predict an exam result. ${btn('credits','Course credits','inlineLink')}</p>`;

  function practicePanel(){
    return `<div class="routeTop"><h3>Topic</h3><label class="topicPick"><select id="courseTopic" aria-label="Topic">
      <option value="all">All topics (${number(group.length)})</option>${opts.map(([k,[name]])=>`<option value="${k}" ${c.topic===k?'selected':''}>${name} (${topicGroups[c.lv+k].length})</option>`).join('')}</select></label></div>
      <div class="skillGrid">${Object.entries(tracks).map(([key,title],i)=>btn('track:'+key,icon(['feed','hsk','listen','choose','build','keyboard','mic'][i],17)+title,c.mode===key?'activeTrack':'','','aria-pressed="'+(c.mode===key)+'"')).join('')}</div>
      <p class="guideNote">${help[c.mode]}</p>
      <div class="routeBottom">${btn('startCourse','Start '+Math.min(10,pool.length)+' '+(pool.length===1?'question':'questions')+icon('next',17),'primary')}
      <span>${available?number(available)+' unseen':'All seen · keep practising'}${waiting?' · '+number(waiting)+' due':''}</span></div>
    `;
  }
}
function lessonPrompt(t){
  const q=t.q,show=t.done||t.reveal;
  const hidden=!show&&['listen','write'].includes(t.skill);
  const content=show||t.skill==='read'?parts(q):hidden?
    '<div class="wave" aria-label="Listen first">'+[8,18,27,14,32,44,21,37,19,26,39,18,10,22,34,15,9].map(v=>'<b style="height:'+v+'px"></b>').join('')+'</div>':
    t.skill==='gap'?parts({zh:t.gap,py:t.gapPy}):'<strong class="cue">'+q.en+'</strong>';
  const audio=show||!['speak','build'].includes(t.skill);
  return `<article class="hero courseHero ${q.zh.length>15?'long':''}">${poster(q.art)}
    <div class="scenehead"><div class="sceneinfo">${icon(t.listen?'listen':'chat',17)} ${bandName(q.lv)} · ${topics[q.topic][0]}</div>${bookmark(q)}</div>
    <div class="speech">${content}</div>
    <div class="audio">${audio?btn('say',icon('volume',19)+'Play','say','Play Mandarin')+btn('slow',icon('slow',17)+'Slow','glass'):''}
    ${!show&&['listen','write','gap','build'].includes(t.skill)?btn('hint',icon('bulb',16)+'Hint','glass'):''}
    ${!show&&t.skill==='speak'?'<span class="speakBadge">Recall it in Mandarin</span>':''}</div></article>`;
}
function lessonBody(t){
  const q=t.q;
  if(t.skill==='write')return `<label class="dictation"><textarea rows="2" id="dictation" maxlength="350" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Your Mandarin answer" placeholder="Type Chinese characters or pinyin…">${safeText(t.draft)}</textarea></label>
    <p class="fine">Spaces and punctuation are optional. Use v for ü. Add tones with marks or numbers to check them.</p>
    <div class="buttonrow">${btn('giveUp','Show answer','link')}${btn('writeCheck','Check answer '+icon('check',17),'primary')}</div>`;
  if(t.skill==='build'){
    const chip=(i,op,off=false)=>btn(op+':'+i,parts(t.tiles[i]),'chip'+(off?' used':''),'',off?'disabled':'');
    return `<div class="tray">${t.chosen.map(i=>chip(i,'unchip')).join('')||'<span>Tap the parts in order</span>'}</div>
      <div class="tiles">${t.chips.map(i=>chip(i,'chip',t.chosen.includes(i))).join('')}</div>
      <div class="buttonrow">${btn('undo','Undo','link','',t.chosen.length?'':'disabled')}${btn('check','Check order '+icon('check',17),'primary','',t.chosen.length===t.tiles.length?'':'disabled')}</div>`;
  }
  if(t.skill==='speak')return `<div class="speakBox">
    <div class="flex">${recorder()}<span class="muted">${t.reveal?'Listen to the model and compare your reply.':'Speak first. Recording is optional.'}</span></div>
    ${t.reveal?`<p class="fine">${q.en}</p><div class="buttonrow">${btn('missed','Try again later','soft')}${btn('got','I got it '+icon('check',17),'primary')}</div>`:
    btn('reveal',icon('eye',18)+'Show model','primary')}</div>`;
  return `<div class="choices">${t.options.map((choice,i)=>`<div class="row">${btn('pick:'+i,'<kbd>'+(i+1)+'</kbd>'+(t.skill==='gap'?parts(choice):'<strong>'+choice+'</strong>'),'chooseRow')}${icon('right',18)}</div>`).join('')}</div>`;
}
function followup(q){
  if(q.zh.endsWith('？'))return 'Answer the question for yourself. Ask the other person the same question.';
  if(q.lv===1)return 'Say it again. Change the person or one object to make a new sentence.';
  if(q.lv===2)return 'Make it true for you. Then turn your version into a question.';
  if(q.lv===3)return 'Change the time or place. Add one sentence to explain why.';
  if(q.lv===4)return 'Retell it in your own words. Add what happened next.';
  if(q.lv===5)return 'Imagine a friend disagrees. Explain your point with an example.';
  if(q.lv===6)return 'Express the idea casually, then repeat it for a formal situation.';
  return 'Rephrase the idea without its key expression. Explain one limitation or another perspective.';
}
function lessonFeedback(t){
  const q=t.q,final=run&&run.index===run.list.length-1,chosen=t.options[t.pick];
  const own=t.skill==='write'?safeText(t.draft):t.skill==='build'?t.chosen.map(i=>t.tiles[i].zh).join(''):chosen?.zh||chosen||'';
  const tip=t.hinted?'You used a hint. Try it unaided on review.':t.ok?'':t.skill==='build'?'The order differs from the model. Other phrasings may work.':t.skill==='write'?'Compare your spelling and any tones you entered with the model.':'';
  const prompt=(stat(q).n%2===0&&q.lv>1)?topics[q.topic][2]:followup(q);
  return `<div class="feedback ${t.ok?'good':'again'}">
    <div class="outcome">${icon(t.ok?'check':'review',18)}${t.ok?(t.goalHit?'Daily goal reached!':'Nicely done!'):t.matched?'Correct with a hint':'Review this one'}<span>+${t.xp} XP</span></div>
    <p class="correctMeaning">${q.en}</p>
    ${!t.ok&&!t.matched&&own?'<div class="tip answerWas">Your answer · '+own+'</div>':''}
    ${tip?'<div class="tip">'+tip+'</div>':''}
    ${t.skill==='write'&&t.ok&&!cleanHan(t.draft)&&!/[1-5]/.test(toneKey(t.draft))?'<div class="tip">Spelling matched. You left out tones, so they were not checked.</div>':''}
    ${btn('breakdown','Word by word '+icon('right',14),'breaklink')}</div>
    <div class="buttonrow lessonNext"><div class="flex">${recorder()}</div>${btn('next',(final?'See results':'Continue')+icon('next',17),'primary')}</div>
    <div class="extension"><strong>${icon('mic',16)} Make it yours</strong><p>${prompt}</p></div>`;
}
function lessonActivity(t){
  const prompt={read:'What does this mean?',listen:'Which meaning did you hear?',gap:'Which word did you hear in the gap?',build:'Build the sentence in Mandarin.',write:'Write what you hear.',speak:t.reveal?'How close was your reply?':'How would you say it?'};
  return `${run?`<div class="runline"><span>${run.kind==='check'?'Check · ':''}${tracks[t.skill]}</span>${meter(run.index+(t.done?1:0),run.list.length)} <b>${run.index+1} / ${run.list.length}</b></div>`:''}
   ${lessonPrompt(t)}
   ${t.done?lessonFeedback(t):`<div class="task lessonTask"><div><span class="overline">${tracks[t.skill]}${t.hinted?' · Assisted':''}</span><h2>${prompt[t.skill]}</h2></div></div>${lessonBody(t)}`}
   ${page==='feed'?'<div class="foot">'+(stack.length?btn('prev',icon('back',16)+'Back','link'):'')+(t.done?'':btn('skip','Skip '+icon('next',16),'link'))+'</div>':''}`;
}
function wordSheet(q){
  const modal=$('#modal');
  modal.innerHTML=`<div class="modalheader"><h2>Word by word</h2>${ico('close','close','Close')}</div>
    <p class="fine">Short dictionary meanings. Use the full translation for context.</p>
    <div class="lex">${q.ids.map(i=>{const w=term(i);return '<div>'+parts(w)+'<span>'+w.en+'</span></div>'}).join('')}</div>
    <p class="fine">${q.en}</p><div class="flex">${btn('say',icon('volume',17)+'Full sentence','primary')}${btn('slow',icon('slow',17)+'Slow','soft')}</div>`;
  modal.showModal();
}
function credits(){
  const modal=$('#modal');
  modal.innerHTML=`<div class="modalheader"><h2>Course credits</h2>${ico('close','close','Close')}</div>
    <p class="fine">PandaTalk Offline 2.1 uses a deduplicated, adapted collection from no7z/hsk-sentences-audio and CC-CEDICT under CC BY-SA 4.0. The lesson data and 10,589 synthetic clips are included on this device.</p>
    <p class="fine">Audio from CosyVoice2 and Kokoro-82M. Pinyin, dictionary senses, translation and synthetic speech can contain errors. Bands are study guides, not exam certification.</p>
    <p class="fine">Source · github.com/no7z/hsk-sentences-audio<br>Licence · creativecommons.org/licenses/by-sa/4.0/</p>
    <p class="fine">Full attribution and licence details are bundled in CREDITS.txt and ATTRIBUTION.md.</p>`;
  modal.showModal();
}
function handleLesson(op,arg,t,i){
  if(!t||t.done)return false;
  if(op==='hint'||op==='reveal'){
    stopIfBusy();
    if(t.skill==='speak'){t.reveal=true;draw();say(t.q.zh);return true}
    if(op==='hint'){
      t.hinted=true;
      const modal=$('#modal');
      modal.innerHTML=`<div class="modalheader"><h2>Hint</h2>${ico('close','close','Close')}</div><div class="fine">${t.skill==='build'?parts(t.tiles[0]):t.skill==='listen'?parts(t.q):t.q.en}</div><p class="fine">This card will return for an unaided try.</p>`;
      modal.showModal();
    }
    return true;
  }
  if(op==='got'||op==='missed'){
    if(t.skill==='speak'&&t.reveal)score(op==='got');
    return true;
  }
  if(op==='pick'){
    if(t.options[i]!==undefined){t.matched=(t.options[i].zh||t.options[i])===t.answer;score(t.matched&&!t.hinted,i)}
    return true;
  }
  if(op==='giveUp'){score(false);return true}
  if(op==='writeCheck'&&t.skill==='write'){
    if(!t.draft.trim())notify('Enter your answer or choose Show answer.');
    else {t.matched=dictation(t.q,t.draft);score(t.matched&&!t.hinted)}
    return true;
  }
  if(t.skill==='build'&&['chip','unchip','undo','check'].includes(op)){
    if(op==='chip'&&!t.chosen.includes(i))t.chosen.push(i);
    if(op==='unchip')t.chosen=t.chosen.filter(n=>n!==i);
    if(op==='undo')t.chosen.pop();
    if(op==='check'&&t.chosen.length===t.tiles.length){
      t.matched=t.chosen.map(j=>t.tiles[j].zh).join('')===cleanHan(t.q.zh);score(t.matched&&!t.hinted);
    }else draw();
    return true;
  }
  return false;
}
document.addEventListener('input',e=>{if(e.target.id==='dictation'&&turn)turn.draft=e.target.value});
document.addEventListener('change',e=>{
  if(e.target.id==='courseTopic'){p.course.topic=e.target.value;save();draw()}
});

// Short unscripted role-play after a round. Keep self-assessment separate from quiz accuracy.
const starters=[
  null,
  {zh:'我喜欢……',py:'Wǒ xǐhuan…',en:'I like…'},
  {zh:'我想……，你呢？',py:'Wǒ xiǎng…, nǐ ne?',en:'I’d like to… How about you?'},
  {zh:'因为……，所以……',py:'Yīnwèi…, suǒyǐ…',en:'Because…, …'},
  {zh:'虽然……，但是……',py:'Suīrán…, dànshì…',en:'Although…, …'},
  {zh:'与其……，不如……',py:'Yǔqí…, bùrú…',en:'Rather than…, it would be better to…'},
  {zh:'之所以……，是因为……',py:'Zhī suǒyǐ…, shì yīnwèi…',en:'The reason… is that…'},
  {zh:'即使……，也未必……',py:'Jíshǐ…, yě wèibì…',en:'Even if…, it does not necessarily follow that…'}
];
function freeReply(){
  const q=run.list[run.talkIndex||0].q;
  if(!isLesson(q))return '';
  const starter=starters[q.lv];
  const goal=q.lv<3?'Use one short sentence, then ask a question.':q.lv<5?'Follow up with a reason and one extra detail.':'Explain your view, then respond to a possible objection.';
  return `<section class="panel freeReply"><span class="overline">Speaking challenge · ${topics[q.topic][0]}</span>
   <h2>Reply in your own words</h2><p>${q.zh.endsWith('？')?'Listen and answer the question as yourself.':topics[q.topic][2]} ${goal}</p>
   <div class="freeControls">${btn('exampleLine',icon('volume',17)+(q.zh.endsWith('？')?'Hear question':'Hear a line'),'soft')}${btn('lineText',run.lineShown?'Hide text':'Show text','link')}</div>
   ${run.lineShown?'<div class="exampleLine">'+parts(q)+'<p>'+q.en+'</p></div>':''}
   <details><summary>Optional sentence starter</summary>${parts(starter)}<p>${starter.en}</p></details>
   <div class="freeControls">${recorder()}${btn('moreTalk','Another prompt '+icon('next',16),'link')}</div>
   <small>Listen back. Did you keep going without translating each word? Try once more with a different detail.</small></section>`;
}
function replyAction(op){
  if(!run?.finished||page!=='course')return false;
  if(op==='exampleLine'){say(run.list[run.talkIndex||0].q.zh);return true}
  if(op==='record'){record();return true}
  if(op==='playclip'){playClip();return true}
  if(op==='lineText'||op==='moreTalk'){
    if(op==='moreTalk'){
      cleanMedia();run.lineShown=false;
      run.talkIndex=((run.talkIndex||0)+1)%run.list.length;
    }else run.lineShown=!run.lineShown;
    const panel=$('.freeReply');if(panel)panel.outerHTML=freeReply();
    return true;
  }
  return false;
}
