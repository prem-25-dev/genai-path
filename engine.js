/* Shared helpers and reusable demo builders. Each builder returns mount(element). */
const COURSE = [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const msg = (el, kind, text) => { el.className = 'msg ' + kind; el.textContent = text; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function pick(el, items, onPick, start = 0) {
  el.innerHTML += items.map((t, i) => `<button class="btn" data-i="${i}">${esc(t)}</button>`).join('');
  const bs = $$('button', el);
  const go = i => { bs.forEach((b, j) => b.classList.toggle('on', i === j)); onPick(i); };
  bs.forEach((b, i) => b.onclick = () => go(i));
  if (start !== null) go(start);
}

const D = {
  /* stages: [name, what happens, text] */
  steps: stages => el => {
    el.innerHTML = `<div class="steps">${stages.map((s, i) => `<button>${i + 1}. ${esc(s[0])}</button>`).join('')}</div><div class="out"></div>`;
    const bs = $$('.steps button', el), last = stages.length - 1;
    const show = n => {
      bs.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('seen', i <= n); });
      $('.out', el).innerHTML = `<p style="font-weight:700;margin-bottom:10px">${esc(stages[n][1])}</p>${stages[n][2] ? `<div class="paper">${esc(stages[n][2])}</div>` : ''}<div class="row" style="margin:0"><button class="btn primary">${n < last ? 'Next step →' : 'Start again ↺'}</button></div>`;
      $('.out button', el).onclick = () => show(n < last ? n + 1 : 0);
    };
    bs.forEach((b, i) => b.onclick = () => show(i));
    show(0);
  },
  /* sort: each item goes in one bucket. items: [name, bucketIndex, why] */
  sort: (buckets, items) => el => {
    el.innerHTML = `<div class="list"></div><div class="msg"></div>`;
    let right = 0;
    shuffle(items).forEach(([name, ans, why]) => {
      const row = make('div', 'item');
      row.innerHTML = `<b>${esc(name)}</b>${buckets.map(b => `<button class="btn">${esc(b)}</button>`).join('')}<p></p>`;
      const bs = $$('button', row);
      bs.forEach((b, i) => b.onclick = () => {
        if (i !== ans) { b.classList.add('wrong'); b.disabled = true; $('p', row).textContent = 'Not that one. Try again.'; return; }
        bs.forEach(x => x.disabled = true); b.classList.add('right'); b.disabled = false; b.onclick = null;
        $('p', row).textContent = why;
        if (++right === items.length) msg($('.msg', el), 'good', 'All sorted. Nice work.');
      });
      $('.list', el).append(row);
    });
  },
  /* cases: [button label, heading, text, 'good'|'warn'|'bad', verdict] */
  cases: cases => el => {
    el.innerHTML = `<div class="row c"></div><div class="out"></div>`;
    pick($('.c', el), cases.map(c => c[0]), i => {
      const [, head, body, kind, verdict] = cases[i];
      $('.out', el).innerHTML = `<h3>${esc(head)}</h3><div class="paper">${esc(body)}</div><div class="msg ${kind}">${esc(verdict)}</div>`;
    });
  },
  reveal: pairs => el => {
    pairs.forEach(([q, a]) => {
      const row = make('div', 'item');
      row.innerHTML = `<b>${esc(q)}</b><button class="btn">Reveal</button><p></p>`;
      const b = $('button', row), p = $('p', row);
      b.onclick = () => { p.textContent = p.textContent ? '' : a; b.textContent = p.textContent ? 'Hide' : 'Reveal'; };
      el.append(row);
    });
  },
  check: (intro, items, doneText) => el => {
    el.innerHTML = `<p class="sub">${esc(intro)}</p>${items.map(t => `<label class="check"><input type="checkbox">${esc(t)}</label>`).join('')}<div class="msg"></div>`;
    const boxes = $$('input', el);
    const draw = () => {
      const n = boxes.filter(b => b.checked).length, miss = items[boxes.findIndex(b => !b.checked)];
      msg($('.msg', el), n === items.length ? 'good' : 'warn', n === items.length ? doneText : `${n}/${items.length}. Still missing: ${miss}`);
    };
    boxes.forEach(b => b.onchange = draw);
    draw();
  },
  /* tap the right line. lines: [text, isAnswer, note] */
  spot: lines => el => {
    const need = lines.filter(l => l[1]).length;
    let got = 0;
    lines.forEach(([text, hit, note]) => {
      const b = make('button', 'line', text);
      b.onclick = () => {
        b.classList.add(hit ? 'right' : 'wrong'); b.disabled = true;
        if (hit) got++;
        msg($('.msg', el), hit ? 'good' : 'warn', note + (need > 1 ? `  (${got}/${need} found)` : ''));
      };
      el.append(b);
    });
    el.append(make('div', 'msg'));
  },
  /* tap pieces in order. pieces: [text, position or 0 if it does not belong, why] */
  build: pieces => el => {
    el.innerHTML = `<div class="paper empty"></div><div class="pool"></div><div class="row" style="margin:12px 0 0"><button class="btn primary go">Check</button><button class="btn clear">Clear ↺</button></div><div class="msg"></div>`;
    let chosen = [];
    const paper = $('.paper', el);
    const draw = () => {
      paper.textContent = chosen.length ? chosen.map((i, n) => `${n + 1}. ${pieces[i][0]}`).join('\n') : 'Tap the pieces below, in order.';
      paper.classList.toggle('empty', !chosen.length);
      $$('.line', el).forEach(b => b.disabled = chosen.includes(+b.dataset.i));
      msg($('.msg', el), '', '');
    };
    shuffle(pieces.map((p, i) => i)).forEach(i => {
      const b = make('button', 'line', pieces[i][0]); b.dataset.i = i;
      b.onclick = () => { chosen.push(i); draw(); };
      $('.pool', el).append(b);
    });
    $('.clear', el).onclick = () => { chosen = []; draw(); };
    $('.go', el).onclick = () => {
      const bad = chosen.find(i => !pieces[i][1]);
      const want = pieces.filter(p => p[1]).length;
      const box = $('.msg', el);
      if (bad != null) return msg(box, 'bad', `Leave this out: “${pieces[bad][0]}” ${pieces[bad][2]}`);
      if (chosen.length < want) return msg(box, 'warn', `${want - chosen.length} piece(s) still missing.`);
      const off = chosen.findIndex((i, n) => pieces[i][1] !== n + 1);
      if (off >= 0) return msg(box, 'warn', `Position ${off + 1} is wrong. ${pieces[chosen[off]][2]}`);
      msg(box, 'good', 'Correct order. That is the shape to use.');
    };
    draw();
  },
  /* prompt builder. parts: [label, words added to prompt, line added to draft] */
  prompt: (base, vague, parts) => el => {
    el.innerHTML = `<p class="sub">Tick what you tell the AI.</p>${parts.map(p => `<label class="check"><input type="checkbox">${esc(p[0])}</label>`).join('')}
    <h3 style="margin-top:14px">Your prompt</h3><div class="paper p"></div><h3>Likely draft</h3><div class="paper d"></div><div class="msg"></div>`;
    const boxes = $$('input', el);
    const draw = () => {
      const on = parts.filter((p, i) => boxes[i].checked);
      $('.p', el).textContent = [base, ...on.map(p => p[1])].join(' ');
      $('.d', el).textContent = on.length ? on.map(p => p[2]).join('\n') : vague;
      msg($('.msg', el), on.length === parts.length ? 'good' : 'warn', on.length === parts.length ? 'Specific in, specific out. You made the decisions, AI wrote the words.' : `AI is still guessing ${parts.length - on.length} thing(s).`);
    };
    boxes.forEach(b => b.onchange = draw);
    draw();
  },
  /* live checker. rules: [label, test(text)] ; samples: strings */
  live: (placeholder, rules, samples, good) => el => {
    el.innerHTML = `<input type="text" aria-label="${esc(placeholder)}" placeholder="${esc(placeholder)}" maxlength="220"><div class="row" style="margin:12px 0 0"></div><table></table><div class="msg"></div>`;
    const input = $('input', el);
    const check = () => {
      const s = input.value.trim();
      const res = rules.map(([label, test]) => [label, !!s && !!test(s)]);
      $('table', el).innerHTML = res.map(r => `<tr><td>${esc(r[0])}</td><td class="${r[1] ? 'ok' : 'no'}">${r[1] ? '✓' : '✗'}</td></tr>`).join('');
      const n = res.filter(r => r[1]).length;
      msg($('.msg', el), !s ? '' : n === rules.length ? 'good' : 'warn', !s ? '' : n === rules.length ? good : `${n}/${rules.length}. Fix the crosses.`);
    };
    samples.forEach(t => { const b = make('button', 'btn', t); b.onclick = () => { input.value = t; check(); }; $('.row', el).append(b); });
    input.oninput = check;
    check();
  },
  /* highlight risky words. groups: [label, regex source] */
  lint: (groups, samples) => el => {
    el.innerHTML = `<input type="text" aria-label="Sentence to check" placeholder="Type or pick a sentence…" maxlength="220"><div class="row" style="margin:12px 0"></div><div class="paper"></div><div class="msg"></div>`;
    const input = $('input', el);
    const re = new RegExp(`\\b(${groups.map(g => g[1]).join('|')})\\b`, 'gi');
    const check = () => {
      const s = input.value;
      const found = s.match(re) || [];
      $('.paper', el).innerHTML = s ? esc(s).replace(re, '<mark>$1</mark>') : 'Highlighted words appear here.';
      const why = groups.filter(g => new RegExp(`\\b(${g[1]})\\b`, 'i').test(s)).map(g => g[0]);
      msg($('.msg', el), !s ? '' : found.length ? 'warn' : 'good', !s ? '' : found.length ? why.join(' · ') : 'Nothing flagged. Still ask: can it be checked?');
    };
    samples.forEach(t => { const b = make('button', 'btn', t); b.onclick = () => { input.value = t; check(); }; $('.row', el).append(b); });
    input.oninput = check;
    check();
  },
  /* 30 second PREP practice. items: [question, sample answer] */
  timer: items => el => {
    el.innerHTML = `<h3 class="tq"></h3><div class="clock">30</div><div class="row" style="justify-content:center"><button class="btn primary start">Start 30 seconds</button><button class="btn next">New question</button><button class="btn show">Show sample</button></div>
    <textarea placeholder="Point:&#10;Reason:&#10;Example:&#10;Point again:" aria-label="Your PREP answer"></textarea><div class="paper s" hidden></div>`;
    let n = 0, t;
    const stop = () => { clearInterval(t); t = null; };
    const load = () => { stop(); $('.tq', el).textContent = items[n][0]; $('.clock', el).textContent = 30; $('.s', el).hidden = true; $('.s', el).textContent = items[n][1]; $('textarea', el).value = ''; };
    $('.start', el).onclick = () => {
      stop(); let left = 30; $('.clock', el).textContent = left;
      t = setInterval(() => {
        if (!el.isConnected) return stop();
        $('.clock', el).textContent = --left;
        if (!left) { stop(); $('.clock', el).textContent = 'Speak!'; }
      }, 1000);
    };
    $('.next', el).onclick = () => { n = (n + 1) % items.length; load(); };
    $('.show', el).onclick = () => { $('.s', el).hidden = !$('.s', el).hidden; };
    load();
  }
};

/* ===== GenAI demos: animated and interactive ===== */
const TCOL = ['#e8e8fd', '#d9f3ee', '#fdebd6', '#fadbea', '#dcecfa', '#ebe0fa'];
function splitTokens(text) {
  const out = [], parts = text.match(/\s*[A-Za-z]+|\s*\d+|\s*[^\sA-Za-z\d]|\s+/g) || [];
  const pre = ['un', 're', 'pre', 'dis', 'over'], suf = ['ation', 'able', 'ible', 'ing', 'ness', 'less', 'ment', 'ful', 'ly', 'ed', 'er', 's'];
  for (const p of parts) {
    const sp = p.match(/^\s*/)[0], w = p.slice(sp.length);
    if (!w || !/^[A-Za-z]+$/.test(w) || w.length <= 6) { out.push(p); continue; }
    let rest = w, tail = ''; const bits = [];
    const pr = pre.find(x => rest.toLowerCase().startsWith(x) && rest.length > x.length + 2);
    if (pr) { bits.push(rest.slice(0, pr.length)); rest = rest.slice(pr.length); }
    const su = suf.find(x => rest.toLowerCase().endsWith(x) && rest.length > x.length + 2);
    if (su) { tail = rest.slice(rest.length - su.length); rest = rest.slice(0, rest.length - su.length); }
    while (rest.length > 5) { bits.push(rest.slice(0, 4)); rest = rest.slice(4); }
    if (rest) bits.push(rest);
    if (tail) bits.push(tail);
    bits[0] = sp + bits[0]; out.push(...bits);
  }
  return out;
}
const fakeId = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 49000, 7) + 100;

Object.assign(D, {
  /* live tokeniser (a simplified one, for feeling the idea) */
  tokens: samples => el => {
    el.innerHTML = `<input type="text" maxlength="120" aria-label="Text to split" placeholder="Type anything…"><div class="row" style="margin:12px 0 0"></div><div class="toks"></div><div class="msg"></div>`;
    const input = $('input', el);
    const draw = () => {
      const s = input.value, t = s ? splitTokens(s) : [], words = s.trim() ? s.trim().split(/\s+/).length : 0;
      $('.toks', el).innerHTML = t.length ? t.map((x, i) => `<span class="tok" style="background:${TCOL[i % 6]};animation-delay:${Math.min(i, 24) * 25}ms">${esc(x).replace(/^ /, '·')}<i>#${fakeId(x)}</i></span>`).join('') : '<span class="sub">Tokens appear here.</span>';
      msg($('.msg', el), !s ? '' : t.length > words ? 'warn' : 'good', !s ? '' : `${words} word(s) → ${t.length} tokens. A “·” means the token starts with a space.`);
    };
    samples.forEach(t => { const b = make('button', 'btn', t); b.onclick = () => { input.value = t; draw(); }; $('.row', el).append(b); });
    input.oninput = draw;
    input.value = samples[0]; draw();
  },
  /* next-word bars with temperature and top-k. chain: {start, steps:[[[word, percent],...] ...]} */
  nextword: chain => el => {
    el.innerHTML = `<div class="ctxline"></div><div class="bars"></div>
    <div class="row"><label>Temperature <b class="tv"></b><br><input type="range" class="temp" min="2" max="25" value="10" aria-label="Temperature"></label>
    <label>Top-k <b class="kv"></b><br><input type="range" class="topk" min="1" max="6" value="6" aria-label="Top-k"></label></div>
    <div class="row"><button class="btn primary go">Pick a word 🎲</button><button class="btn rs">Start over ↺</button></div><div class="msg"></div>`;
    let step = 0, words = [], kept = [];
    const T = () => +$('.temp', el).value / 10, K = () => +$('.topk', el).value;
    const probs = () => {
      const opts = chain.steps[Math.min(step, chain.steps.length - 1)], t = T(), k = K();
      const raw = opts.map(o => Math.pow(o[1] / 100, 1 / t)), top = raw.map((v, i) => i < k ? v : 0), sum = top.reduce((a, b) => a + b, 0);
      return opts.map((o, i) => [o[0], top[i] / sum, i < k]);
    };
    const draw = () => {
      const p = probs(), t = T();
      $('.tv', el).textContent = t.toFixed(1); $('.kv', el).textContent = K();
      $('.ctxline', el).innerHTML = `${esc(chain.start)} ${words.map(w => `<em>${esc(w)}</em>`).join(' ')} ${step < chain.steps.length ? '___' : '.'}`;
      $('.bars', el).innerHTML = step < chain.steps.length ? p.map(([w, v, on]) => `<div class="barrow ${on ? '' : 'off'}"><span>${esc(w)}</span><div class="track"><i style="width:${(v * 100).toFixed(0)}%"></i></div><b>${on ? (v * 100).toFixed(0) + '%' : '✂'}</b></div>`).join('') : '';
      $('.go', el).disabled = step >= chain.steps.length;
      msg($('.msg', el), step >= chain.steps.length ? 'good' : '', step >= chain.steps.length ? 'Sentence finished. Start over and try a very high temperature.' : t < .6 ? 'Low temperature: the top word dominates. Safe and repeatable.' : t > 1.6 ? 'High temperature: bars flatten. Surprising words can win.' : 'Balanced: likely words win most of the time, not always.');
    };
    const set = () => { draw(); };
    $('.temp', el).oninput = $('.topk', el).oninput = set;
    $('.go', el).onclick = () => {
      const p = probs().filter(x => x[2]); let r = Math.random(), pick = p[p.length - 1];
      for (const x of p) { if ((r -= x[1]) <= 0) { pick = x; break; } }
      words.push(pick[0]); step++; draw();
    };
    $('.rs', el).onclick = () => { step = 0; words = []; draw(); };
    draw();
  },
  /* embedding map. points: [label, x, y] on 0..100 */
  map: points => el => {
    el.innerHTML = `<div class="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div><div class="msg"></div><div class="rank"></div>`;
    const map = $('.map', el), svg = $('svg', el);
    const btns = points.map(([l, x, y], i) => { const b = make('button', 'pt', l); b.style.left = x + '%'; b.style.top = y + '%'; b.onclick = () => sel(i); map.append(b); return b; });
    const dist = (a, b) => Math.hypot(points[a][1] - points[b][1], points[a][2] - points[b][2]) / 100;
    function sel(i) {
      const order = points.map((p, j) => j).filter(j => j !== i).sort((a, b) => dist(i, a) - dist(i, b));
      btns.forEach((b, j) => { b.classList.toggle('sel', j === i); b.classList.toggle('near', j === order[0] || j === order[1]); });
      svg.innerHTML = order.slice(0, 2).map(j => `<line x1="${points[i][1]}" y1="${points[i][2]}" x2="${points[j][1]}" y2="${points[j][2]}" vector-effect="non-scaling-stroke" style="stroke-width:2"/>`).join('');
      $('.rank', el).innerHTML = order.map(j => `<div class="barrow ${order.indexOf(j) < 2 ? 'hit' : ''}"><span>${esc(points[j][0])}</span><div class="track"><i style="width:${Math.max(4, 100 - dist(i, j) * 130)}%"></i></div><b>${dist(i, j).toFixed(2)}</b></div>`).join('');
      msg($('.msg', el), 'good', `Closest to “${points[i][0]}”: ${points[order[0]][0]} and ${points[order[1]][0]}. Smaller number = more similar.`);
    }
    sel(0);
  },
  /* image to patches. 8x8 pixel picture */
  patches: () => el => {
    const art = ['...rr...', '..rrrr..', '.rrrrrr.', 'rrrrrrrr', '.wwwwww.', '.wwbbww.', '.wwbbww.', '.wwbbww.'], col = {'.': [191, 227, 255], r: [229, 72, 77], w: [246, 231, 193], b: [122, 75, 42]};
    el.innerHTML = `<div class="row"></div><div class="pgrid"></div><div class="paper"></div><div class="msg"></div>`;
    let p = 4;
    const draw = (hov = 0) => {
      const cells = [];
      art.forEach((row, y) => [...row].forEach((c, x) => cells.push(`<i data-x="${x}" data-y="${y}" class="${x % p === 0 ? 'l' : ''} ${y % p === 0 ? 't' : ''} ${Math.floor(x / p) + Math.floor(y / p) * (8 / p) === hov ? 'hov' : ''}" style="background:rgb(${col[c]})"></i>`)));
      $('.pgrid', el).innerHTML = cells.join('');
      const n = (8 / p) ** 2, hx = (hov % (8 / p)) * p, hy = Math.floor(hov / (8 / p)) * p, first = col[art[hy][hx]];
      $('.paper', el).textContent = `Patch #${hov + 1} → [${first.join(', ')}, …] (${p * p * 3} numbers)`;
      msg($('.msg', el), p === 1 ? 'warn' : 'good', `${n} patches. Each is ${p}×${p} pixels × 3 colours = ${p * p * 3} numbers. ${p === 1 ? 'Finest detail, but a very long sequence.' : p === 8 ? 'One giant patch: it cannot see detail at all.' : 'The model reads these patches as a sequence, like words.'}`);
      $$('.pgrid i', el).forEach(i => i.onmouseenter = i.onclick = () => draw(Math.floor(+i.dataset.x / p) + Math.floor(+i.dataset.y / p) * (8 / p)));
    };
    pick($('.row', el), ['1×1', '2×2', '4×4', '8×8'], i => { p = [1, 2, 4, 8][i]; draw(0); }, 2);
  },
  /* animated pipeline. blocks: [icon, name, what happens, example data] */
  flow: blocks => el => {
    el.innerHTML = `<div class="flowrow">${blocks.map((b, i) => `${i ? '<span class="arrow">→</span>' : ''}<button class="blk"><span>${b[0]}</span>${esc(b[1])}</button>`).join('')}</div><div class="out"></div><div class="row"><button class="btn primary play">▶ Play the journey</button></div>`;
    const bs = $$('.blk', el); let t;
    const show = n => {
      bs.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('past', i < n); });
      $('.out', el).innerHTML = `<p style="font-weight:700;margin-bottom:8px">${esc(blocks[n][2])}</p>${blocks[n][3] ? `<div class="paper">${esc(blocks[n][3])}</div>` : ''}`;
    };
    bs.forEach((b, i) => b.onclick = () => { clearInterval(t); show(i); });
    $('.play', el).onclick = () => {
      clearInterval(t); let n = 0; show(0);
      t = setInterval(() => { if (!el.isConnected || ++n >= blocks.length) return clearInterval(t); show(n); }, 1400);
    };
    show(0);
  },
  /* attention. words, W: {index: weights[]}, tips: {index: sentence} */
  attn: (words, W, tips) => el => {
    el.innerHTML = `<p class="sub">Tap a word with a dot to see where it looks.</p><div class="atw"></div><div class="msg"></div>`;
    const bs = words.map((w, i) => { const b = make('button', '', W[i] ? w + ' •' : w); b.insertAdjacentHTML('beforeend', '<small></small>'); b.onclick = () => W[i] && sel(i); $('.atw', el).append(b); return b; });
    function sel(f) {
      bs.forEach((b, i) => {
        b.classList.toggle('focus', i === f);
        const w = W[f][i];
        b.style.background = i === f ? '' : `color-mix(in srgb, var(--accent) ${Math.round(w * 100)}%, #fff)`;
        $('small', b).textContent = i === f ? 'looking' : Math.round(w * 100) + '%';
      });
      msg($('.msg', el), 'good', tips[f]);
    }
    sel(+Object.keys(W)[0]);
  },
  /* messages arriving one by one. turns: [role, text] */
  convo: turns => el => {
    el.innerHTML = `<div class="chat"></div><div class="row"><button class="btn primary nx">Next message →</button><button class="btn rs">Reset ↺</button></div><div class="msg"></div>`;
    let n = 0;
    const draw = () => {
      $('.chat', el).innerHTML = turns.slice(0, n).map(([r, t]) => `<div class="bub ${r}"><small>${r.toUpperCase()}</small>${esc(t)}</div>`).join('') || '<p class="sub">No messages yet.</p>';
      $('.nx', el).disabled = n >= turns.length;
      msg($('.msg', el), n ? 'good' : '', n ? `This request carries ${n} message(s). The whole list is sent again every turn.` : '');
    };
    $('.nx', el).onclick = () => { n++; draw(); };
    $('.rs', el).onclick = () => { n = 0; draw(); };
    draw();
  },
  /* context budget. items: [label, tokens] */
  budget: (size, items) => el => {
    el.innerHTML = `<p class="sub">The window holds <b>${size}</b> tokens. Tap to add messages.</p><div class="row"></div><div class="meterbar"><i></i></div><div class="list"></div><div class="msg"></div>`;
    let list = [];
    const draw = () => {
      let used = list.reduce((a, x) => a + x[1], 0), drop = [];
      const keep = [...list];
      while (keep.reduce((a, x) => a + x[1], 0) > size && keep.length > 1) drop.push(keep.shift());
      used = keep.reduce((a, x) => a + x[1], 0);
      $('.meterbar i', el).style.width = Math.min(100, used / size * 100) + '%';
      $('.meterbar', el).classList.toggle('full', drop.length > 0);
      $('.list', el).innerHTML = [...drop.map(x => `<div class="logl bad">✂ forgotten: ${esc(x[0])} (${x[1]})</div>`), ...keep.map(x => `<div class="logl good">${esc(x[0])} (${x[1]})</div>`)].join('');
      msg($('.msg', el), drop.length ? 'bad' : '', drop.length ? 'Over budget. The oldest content was silently dropped. No warning.' : `${used}/${size} tokens used.`);
    };
    items.forEach(it => { const b = make('button', 'btn', `+ ${it[0]} (${it[1]})`); b.onclick = () => { list.push(it); draw(); }; $('.row', el).append(b); });
    const c = make('button', 'btn', 'Clear ↺'); c.onclick = () => { list = []; draw(); }; $('.row', el).append(c);
    draw();
  },
  /* animated log. steps: [text, kind(good|bad|wait|''), delay ms] */
  log: (label, steps) => el => {
    el.innerHTML = `<div class="row"><button class="btn primary run">${esc(label)}</button></div><div class="out"></div>`;
    let run = 0;
    $('.run', el).onclick = () => {
      const id = ++run, out = $('.out', el); out.innerHTML = '';
      steps.reduce((p, [text, kind, d]) => p.then(() => new Promise(r => setTimeout(r, d))).then(() => { if (id === run && el.isConnected) out.insertAdjacentHTML('beforeend', `<div class="logl ${kind}">${esc(text)}</div>`); }), Promise.resolve());
    };
  },
  /* JSON validator. fields: [key, type, allowed] ; samples: [label, text] */
  validate: (fields, samples) => el => {
    el.innerHTML = `<div class="row"></div><textarea spellcheck="false" aria-label="Model reply" style="font-family:'JetBrains Mono',monospace;font-size:13px;min-height:120px"></textarea><table></table><div class="msg"></div>`;
    const ta = $('textarea', el), box = $('.msg', el);
    const run = () => {
      let o; $('table', el).innerHTML = '';
      try { o = JSON.parse(ta.value.trim()); } catch { return msg(box, 'bad', '❌ Not valid JSON. json.loads would crash here (extra text, quotes or a missing bracket).'); }
      if (!o || typeof o !== 'object' || Array.isArray(o)) return msg(box, 'bad', '❌ Valid JSON, but not an object with keys.');
      const rows = fields.map(([k, t, allowed]) => {
        if (!(k in o)) return [k, false, 'missing'];
        const v = o[k];
        if (typeof v !== t) return [k, false, `should be ${t}, got ${typeof v}`];
        if (allowed && t === 'number' && (!Number.isInteger(v) || v < allowed[0] || v > allowed[1])) return [k, false, `must be a whole number ${allowed[0]} to ${allowed[1]}`];
        if (allowed && t === 'string' && !allowed.includes(v)) return [k, false, `must be one of: ${allowed.join(', ')}`];
        return [k, true, 'ok'];
      });
      $('table', el).innerHTML = rows.map(r => `<tr><td>${esc(r[0])}</td><td class="${r[1] ? 'ok' : 'no'}">${r[1] ? '✓' : '✗'}</td><td>${esc(r[2])}</td></tr>`).join('');
      const bad = rows.filter(r => !r[1]).length;
      msg(box, bad ? 'warn' : 'good', bad ? `${bad} problem(s). Do not use this reply: retry or fall back.` : 'Parsed and validated. Safe to use.');
    };
    samples.forEach(([l, t]) => { const b = make('button', 'btn', l); b.onclick = () => { ta.value = t; run(); }; $('.row', el).append(b); });
    ta.oninput = run; ta.value = samples[0][1]; run();
  }
});
