/* GenAI Path: a guided course. Lessons are lists of steps.
   Step kinds: ['r', emoji, title, body, example?, warning?]  read
               ['q', question, [correct, ...wrong], why]       check (must answer right)
               ['d', title, instruction, demoFn]               try it
*/
const app = $('#app');
const COLORS = ['#ff7a59', '#12b886', '#4c6ef5', '#f59f00', '#be4bdb'];
const DARK = ['#d9532f', '#0b8c66', '#3a56d4', '#c77f00', '#9a35b5'];
const TINT = ['#fff0eb', '#e0f8f0', '#e7ecff', '#fff3d6', '#f8e8fd'];
const store = (key, fb) => ({ get: () => { try { return JSON.parse(localStorage.getItem(key)) || fb; } catch { return fb; } }, set: v => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} } });
const doneS = store('path-done', []), posS = store('path-pos', {}), draftS = store('path-drafts', {});
let done = doneS.get(); const pos = posS.get(), drafts = draftS.get();
const MODS = [...COURSE].sort((a, b) => a.n - b.n);
MODS.forEach(m => { Object.assign(m, EXTRAS.find(e => e.n === m.n)); m.lessons.forEach(l => { l.mod = m; }); });
const ALL = MODS.flatMap(m => m.lessons);
const party = () => window.confetti && !matchMedia('(prefers-reduced-motion: reduce)').matches && confetti({ particleCount: 110, spread: 80, origin: { y: .7 } });
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const theme = m => { const i = m ? m.n - 1 : 2, r = document.documentElement.style; r.setProperty('--accent', COLORS[i]); r.setProperty('--dark', DARK[i]); r.setProperty('--tint', TINT[i]); };
const nextLesson = l => ALL[ALL.indexOf(l) + 1];
const currentLesson = () => ALL.find(l => !done.includes(l.id)) || ALL[0];

function home() {
  theme(null);
  const cur = currentLesson(), pct = done.length / ALL.length * 100, started = done.length || Object.keys(pos).length;
  app.innerHTML = `<div class="home-top"><div class="brandmark"><i>✦</i>GenAI Path</div><span class="pill">${done.length}/${ALL.length} lessons</span></div>
  <div class="hero2"><h1>Learn how AI makes things.</h1><p>One small idea at a time. Read a little, try a toy, answer one question, move on.</p>
  <a class="cta" href="#/${cur.id}${pos[cur.id] ? '/' + pos[cur.id] : ''}">${started ? 'Continue' : 'Start'} · ${cur.id} ${cur.title}</a><div class="ringbar"><i style="width:${pct}%"></i></div></div>`;
  MODS.forEach(m => {
    const i = m.n - 1;
    app.insertAdjacentHTML('beforeend', `<div class="modbanner" style="background:${COLORS[i]}"><span>${m.icon}</span><div><b>Module ${m.n}</b><h2>${m.name}</h2></div></div>
    <div class="pathcol" style="--accent:${COLORS[i]};--dark:${DARK[i]}">${m.lessons.map((l, k) => `<a class="node ${done.includes(l.id) ? 'done' : l === cur ? 'current' : ''}" href="#/${l.id}" style="--o:${Math.round(Math.sin(k * 1.2) * 62)}px">
      <div class="dot">${done.includes(l.id) ? '✓' : l.emoji}</div><small>${l.id}</small><span class="t">${l.title}</span></a>`).join('')}</div>`);
  });
  app.insertAdjacentHTML('beforeend', `<div class="extras"><a href="#/test">📝 Full practice test<small>30 mixed questions</small></a><a href="#/written">✍️ Written answers<small>Practice and compare</small></a><a href="#/sheet">📄 Cheat sheet<small>Search every idea</small></a>
  ${MODS.map(m => `<a href="#/test/${m.n}">${m.icon} Module ${m.n} test<small>${m.name}</small></a>`).join('')}</div>`);
}

function player(l, start) {
  const m = l.mod; theme(m);
  const steps = [...l.steps, ['end']]; let i = Math.min(Math.max(+start || 0, 0), steps.length - 1), ready = false;
  app.innerHTML = `<div class="pl"><div class="plbar"><a class="x" href="#/" aria-label="Close lesson">✕</a><div class="seg">${steps.map(() => '<i></i>').join('')}</div><span class="lid">${l.id}</span></div>
  <div class="stage"></div><div class="dock"><button class="back" aria-label="Back">←</button><button class="go">Continue</button></div></div>`;
  const stage = $('.stage'), go = $('.go'), back = $('.back'), segs = $$('.seg i');
  const setReady = (v = true) => { ready = v; go.disabled = !v; if (v && !go.dataset.last) go.classList.add('ready'); };
  const show = n => {
    i = n; pos[l.id] = i; posS.set(pos); history.replaceState(null, '', `#/${l.id}/${i}`);
    segs.forEach((s, k) => { s.className = k < i ? 'on' : k === i ? 'cur' : ''; });
    back.style.visibility = i ? 'visible' : 'hidden';
    const s = steps[i]; stage.innerHTML = '<div class="scr"></div>'; const el = stage.firstChild;
    go.textContent = i === steps.length - 1 ? 'Finish lesson' : 'Continue'; go.dataset.last = i === steps.length - 1 ? 1 : '';
    scrollTo({ top: 0, behavior: 'instant' });
    if (s[0] === 'r') {
      const [, em, title, body, ex, warn] = s;
      el.innerHTML = `<div class="em">${em}</div><h2>${esc(title)}</h2><div class="body">${rich(body)}</div>${ex ? `<div class="exbox"><b class="l">Example</b>${rich(ex)}</div>` : ''}${warn ? `<div class="exbox warnbox"><b class="l">Watch out</b>${rich(warn)}</div>` : ''}`;
      setReady();
    } else if (s[0] === 'q') {
      const [, q, opts, why] = s; setReady(false);
      el.innerHTML = `<span class="tag">Quick check</span><h2>${esc(q)}</h2><div class="qopts"></div><div class="qfb"></div>`;
      shuffle(opts.map((t, k) => ({ t, ok: k === 0 }))).forEach(o => {
        const b = make('button', '', o.t);
        b.onclick = () => {
          if (o.ok) { $$('.qopts button', el).forEach(x => x.disabled = true); b.classList.add('right'); $('.qfb', el).innerHTML = '✅ ' + esc(why); $('.qfb', el).style.color = 'var(--good)'; setReady(); }
          else { b.classList.add('wrong'); b.disabled = true; $('.qfb', el).textContent = 'Not quite. Try another one.'; $('.qfb', el).style.color = 'var(--bad)'; }
        };
        $('.qopts', el).append(b);
      });
    } else if (s[0] === 'd') {
      const [, title, how, demo] = s; setReady(false);
      el.innerHTML = `<span class="tag">Try it</span><h2>${title}</h2><p class="body">${rich(how)}</p><div class="demo"></div><p class="hintline">Tap something to unlock Continue.</p>`;
      demo($('.demo', el));
      const unlock = () => { setReady(); $('.hintline', el).textContent = '✓ Nice. Play as long as you like.'; };
      $('.demo', el).addEventListener('click', unlock, { once: true });
      $('.demo', el).addEventListener('input', unlock, { once: true });
    } else {
      el.innerHTML = `<div class="em">🎉</div><h2>Lesson done!</h2><p class="body">What you can now say:</p><ul class="recap">${l.recap.map((t, k) => `<li style="animation-delay:${k * .12}s">${rich(t)}</li>`).join('')}</ul>${nextLesson(l) ? `<p class="hintline">Up next: ${nextLesson(l).id} ${nextLesson(l).title}</p>` : '<p class="hintline">That was the last lesson. Try a practice test!</p>'}`;
      setReady(); party();
    }
  };
  go.onclick = () => {
    if (!ready) return;
    if (i < steps.length - 1) return show(i + 1);
    if (!done.includes(l.id)) { done = [...done, l.id]; doneS.set(done); }
    delete pos[l.id]; posS.set(pos);
    const n = nextLesson(l); location.hash = n ? `#/${n.id}` : '#/test';
  };
  back.onclick = () => i && show(i - 1);
  show(i);
}

/* tests, written answers, cheat sheet */
function quizList(el, qs, onEnd) {
  let answered = 0, score = 0;
  qs.forEach(([q, opts, why, tag], n) => {
    const card = make('div', 'card q'); card.style.marginTop = '14px';
    card.innerHTML = `<h3>${n + 1}. ${esc(q)} <span class="chip">${tag}</span></h3><div class="opts"></div><p class="why"></p>`;
    shuffle(opts.map((t, k) => ({ t, ok: k === 0 }))).forEach(o => {
      const b = make('button', '', o.t);
      b.onclick = () => {
        $$('button', card).forEach((x, k) => { x.disabled = true; });
        b.classList.add(o.ok ? 'right' : 'wrong');
        if (!o.ok) { const r = $$('button', card).find(x => x.textContent === opts[0]); r && r.classList.add('right'); } else score++;
        $('.why', card).textContent = (o.ok ? '✅ ' : '❌ ') + why;
        if (++answered === qs.length) onEnd(score, qs.length);
      };
      $('.opts', card).append(b);
    });
    el.append(card);
  });
}
const pool = lessons => lessons.flatMap(l => l.steps.filter(s => s[0] === 'q').map(s => [s[1], s[2], s[3], l.id]));
function test(n) {
  const m = MODS.find(x => x.n === +n), lessons = m ? m.lessons : ALL; theme(m);
  app.innerHTML = `<div class="page"><a class="backlink" href="#/">← Back to path</a><h1>${m ? m.icon + ' Module ' + m.n + ' test' : '📝 Full practice test'}</h1><p class="sub">${m ? 15 : 30} random questions from the lessons. Answers show instantly.</p><div class="area"></div></div>`;
  const qs = shuffle(pool(lessons)).slice(0, m ? 15 : 30), area = $('.area');
  quizList(area, qs, (s, t) => {
    const wrong = [...new Set($$('.card.q', area).filter(c => $('.wrong', c)).map(c => $('.chip', c).textContent))];
    area.insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:16px"><h2>Score: ${s}/${t}</h2><p class="sub">${wrong.length ? 'Revise: ' + wrong.map(w => `<a href="#/${w}">${w}</a>`).join(', ') : 'Full marks!'}</p><a class="cta" style="background:var(--accent);color:#fff;border-color:var(--dark)" href="#/">Back to path</a></div>`);
    if (s / t >= .8) party();
  });
}
function written() {
  theme(null);
  app.innerHTML = `<div class="page"><a class="backlink" href="#/">← Back to path</a><h1>✍️ Written answers</h1><p class="sub">Type your answer first, tick what it covers, then open the model answer.</p></div>`;
  MODS.forEach(m => m.mocks.forEach(k => {
    const el = make('div', 'card'); el.style.marginTop = '18px';
    el.innerHTML = `<h3>${m.icon} ${esc(k.title)}</h3><p><b>${esc(k.task)}</b></p><div class="paper">${esc(k.code)}</div><textarea placeholder="Write your answer here…" aria-label="Answer" style="margin-top:12px;min-height:110px"></textarea><h3 style="margin-top:14px">Did your answer include…</h3>${k.list.map(t => `<label class="check"><input type="checkbox">${esc(t)}</label>`).join('')}<div class="msg"></div><div class="row"><button class="btn">Show model answer</button></div><div class="paper ans" hidden>${esc(k.answer)}</div>`;
    const ta = $('textarea', el); ta.value = drafts[k.title] || ''; ta.oninput = () => { drafts[k.title] = ta.value; draftS.set(drafts); };
    const bx = $$('input', el); bx.forEach(b => b.onchange = () => { const c = bx.filter(x => x.checked).length; msg($('.msg', el), c === bx.length ? 'good' : 'warn', `${c}/${bx.length} covered`); });
    const btn = $('.btn', el), ans = $('.ans', el); btn.onclick = () => { ans.hidden = !ans.hidden; btn.textContent = ans.hidden ? 'Show model answer' : 'Hide model answer'; };
    $('.page').append(el);
  }));
}
function sheet() {
  theme(null);
  app.innerHTML = `<div class="page"><a class="backlink" href="#/">← Back to path</a><h1>📄 Cheat sheet</h1><p class="sub">Every lesson's takeaways. Search any word.</p><input type="text" id="find" placeholder="Search: token, attention, JSON…" aria-label="Search"><div class="out"></div></div>`;
  const draw = (q = '') => {
    const has = s => s.toLowerCase().includes(q.trim().toLowerCase());
    $('.out').innerHTML = MODS.map(m => {
      const rows = [...m.rules.filter(r => has(r.join(' '))).map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`), ...m.lessons.flatMap(l => l.recap.filter(has).map(t => `<tr><td><a href="#/${l.id}">${l.id}</a></td><td>${rich(t)}</td></tr>`))];
      return rows.length ? `<section><h2>${m.icon} ${m.name}</h2><div class="card scroll"><table>${rows.join('')}</table></div></section>` : '';
    }).join('') || '<p>No match.</p>';
  };
  $('#find').oninput = e => draw(e.target.value); draw();
}

function route() {
  const [a = '', b = ''] = location.hash.replace(/^#\/?/, '').split('/');
  scrollTo({ top: 0, behavior: 'instant' });
  const l = ALL.find(x => x.id === a);
  document.title = l ? `${l.id} ${l.title} · GenAI Path` : 'GenAI Path';
  if (l) player(l, b !== '' ? b : pos[l.id] || 0);
  else if (a === 'test') test(b);
  else if (a === 'written') written();
  else if (a === 'sheet') sheet();
  else home();
}
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key === 'Enter' && !/INPUT|TEXTAREA|BUTTON|A/.test(document.activeElement.tagName)) { const g = $('.go'); g && !g.disabled && g.click(); } });
route();
