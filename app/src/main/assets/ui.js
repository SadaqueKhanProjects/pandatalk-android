// Small, local stroke icons stay crisp on Retina screens.
const paths={
 course:'M5 19v-8M12 19V5m7 14V9M2 21h20',
 feed:'M10 3 7.7 9.7 1 12l6.7 2.3L10 21l2.3-6.7L19 12l-6.7-2.3L10 3ZM19 2v5m-2.5-2.5h5M20 17v4m-2-2h4',
 chat:'M20 10c0 4.4-4.1 8-9 8-1.2 0-2.4-.2-3.5-.6L2 20l1.6-5.3A7.4 7.4 0 0 1 2 10c0-4.4 4-8 9-8s9 3.6 9 8ZM7 10h.1m3.9 0h.1m3.9 0h.1',
 hsk:'M12 6C9.5 3.5 5 3.8 2 4v15c4-.5 7-.2 10 2 3-2.2 6-2.5 10-2V4c-4-.2-7.5-.5-10 2Zm0 0v15',
 review:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
 saved:'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z',
 progress:'M4 20v-7h3v7zM10.5 20V4h3v16zM17 20V9h3v11z',
 settings:'M9 5l1-3h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2L2 9l2-3.5L7 6z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 volume:'M3 9h4l5-4v14l-5-4H3zM16 8c2.2 2.5 2.2 5.5 0 8m3-11c4.4 4 4.4 10 0 14',
 slow:'M3 16v-2a7 7 0 0 1 14 0v2zm14-1c5 0 6-8 2-8-1 0-2 .5-2 2M5 16v3m9-3v3m-6-6c0-3 4-3 4 0',
 translate:'M2 6h12M8 3v3m4 0c-1 5-5 9-10 11M5 9c1 3 3.5 5.5 6 6.5M12.5 21l4.7-12 4.8 12m-8-4h6.5',
 mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3',
 down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',next:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',
 right:'M9 6l6 6-6 6', close:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',
 choose:'M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12',
 build:'M3 4h7v6H3zm11 0h7v6h-7zM3 14h11v6H3zm15 0h3v6h-3z',
 fire:'M12 1C13 7 7 7.5 8 12c-1-1-2-2-2-4-7 9 0 15 6 15 8 0 12-9 5-16 0 3-1 3-1 3 .5-3-1-7-4-9Z',
 bolt:'M14.5 1 3 14h7l-1 9 12-14h-8z',goal:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 8-8m-3 3V3l3-2v3h3l-2 3z',
 skip:'M5 5l10 7-10 7V5zm14 0v14',play:'M6 4l13 8-13 8z',stop:'M6 6h12v12H6z',
 listen:'M3 16v-4a9 9 0 0 1 18 0v4M3 13h4v8H5q-2 0-2-2zm18 0h-4v8h2q2 0 2-2z',
 eye:'M2 12c5-10 15-10 20 0-5 10-15 10-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 bulb:'M9 18v-1c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8v1zm1 3h4',
 keyboard:'M2 5h20v14H2zM6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M9 15.5h6',
 trophy:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 5 1 7 5 7m9-7h4c0 5-1 7-5 7m-4 2v6m-5 1h10',
};
function icon(name,size=20,fill=false){
  return `<svg class="i ${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${fill?1:1.85}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/>${name==='fire'?'<path d="M12 12Q6 22 12 22Q18 22 12 12" stroke="none" fill="#ffce56"/>':''}</svg>`;
}
const $=s=>document.querySelector(s);
const btn=(action,body,cls='',label='',attr='')=>`<button type="button" class="${cls}" data-do="${action}" ${label?`title="${label}" aria-label="${label}"`:''} ${attr}>${body}</button>`;
const ico=(action,name,label,cls='',size=19,filled=false)=>btn(action,icon(name,size,filled),'icon '+cls,label);
const nav={feed:'For you',course:'Course',chat:'Conversations',hsk:'Basics',review:'Review',saved:'Saved',progress:'Progress'};
const artNames=['Café','Beijing','On the move','Eating out','Friends','Hotel','Shopping','Daily life'];
const modes={choose:'Choose',build:'Build',mic:'Speak'};
const spark=()=>icon('bolt',17,true);
const poster=art=>`<div class="photo sheet${Math.floor(art/4)}" style="--pos:${(art%4)*100/3}%"></div>`;
const panda='<img class="mascot" src="panda.svg" alt="">';
const labelOf=q=>q.kind==='lesson'?topics[q.topic][0]:q.kind==='chat'?scenes[q.scene].title:q.kind==='word'?'Vocabulary':'Comprehension';
const fmtDay=(d)=>d.toLocaleDateString('en-GB',{weekday:'short'});
const levelName=['HSK 1–2','HSK 1','HSK 2'];
let tipTimer;
function notify(msg){
  const t=$('#toast'); t.textContent=msg;t.classList.add('show');
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>t.classList.remove('show'),2900);
}
function tabs(options,selected,action){
  return `<div class="tabs">${Object.entries(options).map(([k,label])=>btn(action+':'+k,(action==='mode'?icon(k,16):'')+label,k==selected?'on':'','',`aria-pressed="${k==selected}"`)).join('')}</div>`;
}
const meter=(n,total)=>`<div class="meter"><b style="width:${Math.min(100,100*n/total)}%"></b></div>`;
const pill=(t,extra='')=>`<span class="pill ${extra}">${t}</span>`;
const parts=(v,show=true)=>`<span class="bilingual"><span class="zh" lang="zh-Hans">${v.zh}</span>${show&&p.py?`<span class="py">${v.py}</span>`:''}</span>`;
function heading(title,desc){return `<div class="heading"><h2>${title}</h2><p>${desc}</p></div>`;}
