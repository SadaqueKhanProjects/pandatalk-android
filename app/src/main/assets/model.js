// Use stable card IDs so bookmarks, confidence and due dates survive a restart.
const scenes=[], words=[], readings=[], bank={};
const rows = raw=>raw.trim().split('\n');
const put = card=>(bank[card.id]=card);
for (let row of rows(dialogueData)) {
  if (row.startsWith('#')) {
    const [art,lv,title,task]=row.slice(1).split('|');
    scenes.push({id:scenes.length,art:+art,lv:+lv,title,task,cards:[]});
    continue;
  }
  const scene=scenes.at(-1), turn=scene.cards.length;
  const [zh,py,en,goal,a,b,meaning,tip]=row.split('|');
  scene.cards.push(put({id:'c'+scene.id+'-'+turn,kind:'chat',scene:scene.id,turn,lv:scene.lv,
    art:scene.art,zh,py,en,goal,reply:{zh:a.replaceAll('/',''),py:b.replaceAll('/',' '),en:meaning},
    chunks:a.split('/'),sounds:b.split('/'),tip}));
}
for (let row of rows(vocabularyData)){
  const [lv,topic,...terms]=row.split(' ');
  for(let term of terms){
    const [zh,py,en]=term.replaceAll('_',' ').split('/');
    if (!bank['w'+zh]) words.push(put({id:'w'+zh,kind:'word',lv:+lv,topic,zh,py,en,art:7}));
  }
}
for (let row of rows(readingData)){
  const [lv,zh,py,en,goal,...choices]=row.split('|');
  readings.push(put({id:'r'+readings.length,kind:'read',art:[7,2,1,4][readings.length%4],lv:+lv,zh,py,en,goal,choices}));
}
const dialogues=scenes.flatMap(s=>s.cards);
const shuffle = list=>{
  const a=[...list];
  for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];}
  return a;
};
const keyOf = q=>q.kind==='chat'?q.reply:q.kind==='word'?q.en:q.choices[0];
function optionsFor(q){
  let pool;
  if(q.kind==='chat'){
    // Other turns in the scene generally share the vocabulary, but fulfil different goals.
    pool=[q.contrast,shuffle(scenes[q.scene].cards.filter(c=>c!==q))[0].reply];
  } else if(q.kind==='word'){
    const near=words.filter(c=>c.topic===q.topic&&c.en!==q.en&&c.py.toLowerCase()!==q.py.toLowerCase());
    // Different words can share a meaning. Draw distinct English answers.
    pool=shuffle([...new Set(near.map(c=>c.en))]).slice(0,2);
  } else pool=q.choices.slice(1);
  return shuffle([keyOf(q),...pool]);
}
rows(coachingData).forEach((row,index)=>{
  const [glosses,zh,py,en]=row.split('|');
  dialogues[index].glosses=glosses.split('/');
  dialogues[index].contrast={zh,py,en};
});
