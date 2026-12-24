// Level checks draw from the entire band. Keep their scores and retries separate
// from the resumable guided queue and the learner's choice of topic.
const checkedSkills = ['read', 'listen', 'gap', 'build', 'write'];
const checkLabels = {read:'Reading', listen:'Listening', gap:'Word gaps', build:'Word order', write:'Dictation'};

function checkItems(lv, focus) {
  const pool = shuffle(levelGroups[lv]);
  const pending = new Set((p.course.queue || []).map(([id]) => id));
  const candidates = pool.filter(q => !pending.has(q.id));
  const tasks = focus ? Array(5).fill(focus) : [...checkedSkills, ...checkedSkills];
  // Prefer less familiar material while keeping ties random.
  const prior = q => focus ? Number(Boolean(stat(q).passed & skillBit(focus))) : stat(q).n;
  candidates.sort((a, b) => prior(a) - prior(b));
  return tasks.map((skill, i) => ({q:candidates[i], skill}));
}

function startCheck(focus) {
  const lv = p.course.lv;
  const title = focus ? checkLabels[focus] + ' practice' : 'Level check';
  begin(bandName(lv) + ' · ' + title, checkItems(lv, focus), focus ? 'focus' : 'check');
}

function rememberCheck() {
  const lv = run.list[0].q.lv;
  const marks = checkedSkills.map(skill => run.list.filter(item =>
    item.skill === skill && !run.wrong.includes(item.q)).length);
  const previous = p.checks[lv];
  p.checks[lv] = {
    marks, hits:run.hits, best:Math.max(previous?.best || 0, run.hits),
    date:new Date().toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'})
  };
}

function checkBreakdown(result) {
  const lowest = Math.min(...result.marks);
  const focus = checkedSkills[result.marks.indexOf(lowest)];
  const rows = checkedSkills.map((skill, i) => {
    const score = result.marks[i];
    return `<div class="skillScore ${score === 2 ? 'fullScore' : ''}">
      <span>${checkLabels[skill]}</span>${meter(score, 2)}<b>${score} / 2</b></div>`;
  }).join('');
  return `<div class="checkScores">${rows}</div>
    ${lowest < 2 ? btn('focus:' + focus, 'Practise ' + checkLabels[focus].toLowerCase() + ' · 5 cards ' + icon('next',16), 'soft focusButton')
      : '<p class="checkPerfect">Full marks. Try a new set or challenge yourself to speak without a script.</p>'}`;
}

function checkPanel(lv) {
  const result = p.checks[lv];
  return `<section class="checkPanel">
    <div class="checkTitle">${icon('goal',20)}<h3>${bandName(lv)} level check</h3></div>
    <p>10 questions across all topics. Each skill has two questions. Hints count as a miss.</p>
    ${result ? `<div class="lastCheck"><strong>Last score · ${result.hits}/10</strong><span>Best ${result.best}/10 · ${result.date}</span></div>
      ${checkBreakdown(result)}`
      : `<div class="checkOverview">${checkedSkills.map((key,i) =>
        '<span>' + icon(['hsk','listen','choose','build','keyboard'][i],17) + checkLabels[key] + '</span>').join('')}</div>`}
    ${btn('checkLevel', (result ? 'New level check' : 'Start level check') + icon('next',17), 'primary')}
    <small>Finish in one sitting. Your regular practice stays saved. Speaking is a separate challenge after the score.</small>
  </section>`;
}

function checkResults() {
  const lv = run.list[0].q.lv;
  const result = p.checks[lv];
  return `<section class="panel checkPanel checkResult">
    <div class="checkTitle">${icon('goal',20)}<h2>${bandName(lv)} level check</h2></div>
    <div class="checkTotal"><strong>${result.hits}<small> / 10</small></strong>
      <span>Best ${result.best}/10 · +${run.xp} XP</span></div>
    ${checkBreakdown(result)}
    <div class="checkActions">
      ${run.wrong.length ? btn('retry', 'Retry missed (' + run.wrong.length + ')', 'primary') : ''}
      ${btn('exit', 'Course home', 'soft')}
    </div>
    <small>Practice score only. Retrying keeps your original result.</small>
  </section>
  ${freeReply()}
  ${run.wrong.length ? '<h3>To revisit</h3>' + cardList(run.wrong, false) : ''}`;
}
