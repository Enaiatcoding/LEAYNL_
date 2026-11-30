const $ = s => document.querySelector(s);
const view = $('#view');
$('#year').textContent = new Date().getFullYear();

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attr = esc;

// ---------- storage (safe) ----------
let known = new Set();
try { known = new Set(JSON.parse(localStorage.getItem('leaynl_known') || '[]')); } catch (e) {}
const saveKnown = () => { try { localStorage.setItem('leaynl_known', JSON.stringify([...known])); } catch (e) {} };

// ---------- themes ----------
const THEMES = [['light','Light'],['dark','Dark'],['sepia','Sepia'],['ocean','Ocean'],['forest','Forest'],['neon','Neon'],['aurora','Aurora'],['sunset','Sunset'],['midnight','Midnight'],['rose','Rose'],['lavender','Lavender'],['matrix','Matrix'],['cyber','Cyber'],['candy','Candy'],['lava','Lava'],['af','Afghanistan'],['us','USA'],['au','Australia'],['gb','England'],['ir','Iran'],['tr','Turkey'],['de','Germany'],['ca','Canada'],['pk','Pakistan'],['in','India'],['fr','France']];
let theme = 'light';
try { theme = localStorage.getItem('leaynl_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
function renderThemes() {
  $('#themegrid').innerHTML = THEMES.map(([k, n]) => `<button class="themeopt ${k === theme ? 'on' : ''}" data-theme="${k}" aria-pressed="${k === theme}"><span class="sw sw-${k}"></span>${n}</button>`).join('');
}
function setTheme(t) {
  theme = t; document.documentElement.dataset.theme = t;
  try { localStorage.setItem('leaynl_theme', t); } catch (e) {}
  renderThemes();
}
document.documentElement.dataset.theme = theme; renderThemes();

// ---------- speech ----------
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const speakBtn = t => `<button class="icon" data-say="${attr(t)}" aria-label="Listen">🔊</button>`;

// ---------- views ----------
function home() {
  const total = PHRASES.reduce((n, g) => n + g.items.length, 0);
  const day = Math.floor(Date.now() / 864e5);
  const w = WORDS[day % WORDS.length];
  const allP = PHRASES.flatMap(g => g.items); const ph = allP[day % allP.length];
  const pct = Math.round(known.size / WORDS.length * 100);
  return `
  <section class="hero">
    <div class="hero-text">
      <h1>Learn English As Your Native Language</h1>
      <p class="fa">انگلیسی را مثل زبان مادری تان بیاموزید</p>
      <p>Practice vocabulary, grammar and real phrases, each with a clear Persian explanation.</p>
      <a class="btn" href="#vocab">Start learning</a>
      <div class="stats">
        <div><b>${WORDS.length}</b><br>words</div>
        <div><b>${GRAMMAR.length}</b><br>grammar lessons</div>
        <div><b>${total}</b><br>phrases</div>
      </div>
    </div>
    <img src="logo.png" alt="LEAYNL logo">
  </section>
  <section class="daily">
    <div class="wotd">
      <div class="cat">Word of the day <span class="fa">لغت امروز</span></div>
      <div class="en">${esc(w[0])} ${speakBtn(w[0])}</div>
      <div class="fa">${esc(w[1])}</div>
    </div>
    <div class="pod">
      <div class="cat">Phrase of the day <span class="fa">عبارت امروز</span></div>
      <div class="pe">${esc(ph[0])} ${speakBtn(ph[0])}</div>
      <div class="fa">${esc(ph[1])}</div>
    </div>
    <div class="prog">
      <div class="cat">Your progress <span class="fa">پیشرفت شما</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(pct, 2)}%"></i></div>
      <p>${known.size} of ${WORDS.length} words learned</p>
    </div>
  </section>
  <section class="tiles">
    <a class="tile" href="#vocab"><b>Vocabulary</b><span>${WORDS.length} words with sound and Persian meaning.</span></a>
    <a class="tile" href="#grammar"><b>Grammar</b><span>${GRAMMAR.length} lessons with common-mistake tips.</span></a>
    <a class="tile" href="#phrases"><b>Phrases</b><span>Sentences for travel, work and daily talk.</span></a>
    <a class="tile" href="#quiz"><b>Quiz</b><span>Test yourself: pick the right Persian meaning.</span></a>
  </section>`;
}

const PAGE = 20;
let vState = { q: '', cat: 'All', limit: PAGE };
function vocab() {
  const m = {}; WORDS.forEach(w => m[w[2]] = (m[w[2]] || 0) + 1);
  return `<h2>Vocabulary <span class="fa">لغات</span></h2>
  <div class="tools">
    <input type="search" id="q" placeholder="Search English or Persian…" value="${attr(vState.q)}" aria-label="Search words">
    <button class="btn alt" data-open="cat">Category: ${esc(vState.cat)} ▾</button>
  </div>
  <p class="count" id="wcount"></p>
  <div class="grid" id="wlist"></div>
  <div class="more" id="wmore"></div>
  <dialog id="catdlg" aria-label="Choose a category">
    <div class="dlg-head"><h3>Categories <span class="fa">دسته‌بندی</span></h3><button class="icon" data-close="cat" aria-label="Close">✕</button></div>
    <div class="catgrid">
      ${['All', ...Object.keys(m)].map(c => `<button class="chip ${c === vState.cat ? 'on' : ''}" data-cat="${attr(c)}"><span>${esc(c)}</span><small>${c === 'All' ? WORDS.length : m[c]}</small></button>`).join('')}
    </div>
  </dialog>`;
}
function renderWords() {
  const q = vState.q.trim().toLowerCase();
  const list = WORDS.filter(w => (vState.cat === 'All' || w[2] === vState.cat) &&
    (!q || w[0].includes(q) || w[1].includes(q)));
  const shown = list.slice(0, vState.limit);
  $('#wlist').innerHTML = shown.length ? shown.map(w => `
    <article class="word ${known.has(w[0]) ? 'done' : ''}">
      <div class="cat">${esc(w[2])}</div>
      <div class="en">${esc(w[0])}</div>
      <div class="fa">${esc(w[1])}</div>
      <div class="row">${speakBtn(w[0])}
        <button class="icon ${known.has(w[0]) ? 'on' : ''}" data-know="${attr(w[0])}">${known.has(w[0]) ? '✓ Learned' : 'Mark learned'}</button>
      </div>
    </article>`).join('') : `<p class="empty">No words match “${esc(vState.q)}”. Try another spelling or category.</p>`;
  $('#wcount').textContent = list.length ? `Showing ${shown.length} of ${list.length} words` : '';
  const left = list.length - shown.length;
  $('#wmore').innerHTML = left > 0 ? `<button class="btn" data-more>Show ${Math.min(PAGE, left)} more</button>` : '';
}

let gLimit = PAGE, pLimit = PAGE;
function grammar() {
  return `<h2>Grammar <span class="fa">گرامر</span></h2>
  <p class="count" id="gcount"></p>
  <div id="glist"></div>
  <div class="more" id="gmore"></div>`;
}
function renderGrammar() {
  const shown = GRAMMAR.slice(0, gLimit);
  $('#glist').innerHTML = shown.map(g => `
  <article class="lesson">
    <h3>${esc(g.title)} · <span class="fa">${esc(g.fa)}</span></h3>
    <p class="fa">${esc(g.note)}</p>
    <div class="rule">${esc(g.rule)}</div>
    ${g.tip ? `<p class="tip fa">⚠️ ${esc(g.tip)}</p>` : ''}
    ${g.ex.map(e => `<div class="ex"><span>${esc(e[0])} ${speakBtn(e[0])}</span><span class="fa">${esc(e[1])}</span></div>`).join('')}
  </article>`).join('');
  $('#gcount').textContent = `Showing ${shown.length} of ${GRAMMAR.length} lessons`;
  const left = GRAMMAR.length - shown.length;
  $('#gmore').innerHTML = left > 0 ? `<button class="btn" data-gmore>Show ${Math.min(PAGE, left)} more</button>` : '';
}

function phrases() {
  return `<h2>Phrases <span class="fa">عبارات کاربردی</span></h2>
  <p class="count" id="pcount"></p>
  <div id="plist"></div>
  <div class="more" id="pmore"></div>`;
}
function renderPhrases() {
  const flat = PHRASES.flatMap(g => g.items.map(i => [g.cat, i[0], i[1]]));
  const shown = flat.slice(0, pLimit);
  let html = '', last = '';
  shown.forEach(p => {
    if (p[0] !== last) { if (last) html += '</section>'; html += `<section class="group"><h3>${esc(p[0])}</h3>`; last = p[0]; }
    html += `<div class="ex"><span>${esc(p[1])} ${speakBtn(p[1])}</span><span class="fa">${esc(p[2])}</span></div>`;
  });
  if (last) html += '</section>';
  $('#plist').innerHTML = html;
  $('#pcount').textContent = `Showing ${shown.length} of ${flat.length} phrases`;
  const left = flat.length - shown.length;
  $('#pmore').innerHTML = left > 0 ? `<button class="btn" data-pmore>Show ${Math.min(PAGE, left)} more</button>` : '';
}

// ---------- quiz ----------
const QMODES = [['en-fa','English → Persian'], ['fa-en','Persian → English'], ['listen','Listening'], ['phrase','Phrases'], ['grammar','Grammar']];
let quiz = { mode: 'en-fa', score: 0, total: 0, cur: null, tok: 0, locked: false };
const shuffle = arr => arr.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function nextQ() {
  quiz.locked = false;
  if (quiz.mode === 'grammar') {
    const q = QUIZ[Math.floor(Math.random() * QUIZ.length)];
    quiz.cur = { prompt: q.q, small: true, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))), note: q.n };
    return;
  }
  if (quiz.mode === 'phrase') {
    const all = PHRASES.flatMap(g => g.items), p = all[Math.floor(Math.random() * all.length)];
    const others = shuffle(all.filter(x => x[0] !== p[0])).slice(0, 3);
    quiz.cur = { prompt: p[0], small: true, say: p[0], rtlOpts: true, opts: shuffle([...others, p]).map(x => ({ t: x[1], ok: x === p })) };
    return;
  }
  const w = WORDS[Math.floor(Math.random() * WORDS.length)];
  const pool = shuffle(WORDS.filter(x => x[0] !== w[0] && x[1] !== w[1])).slice(0, 3);
  const all = shuffle([...pool, w]);
  if (quiz.mode === 'fa-en') quiz.cur = { prompt: w[1], rtl: true, opts: all.map(x => ({ t: x[0], ok: x === w })) };
  else if (quiz.mode === 'listen') quiz.cur = { prompt: '🔊 Listen, then choose the word', small: true, say: w[0], opts: all.map(x => ({ t: x[0], ok: x === w })) };
  else quiz.cur = { prompt: w[0], say: w[0], rtlOpts: true, opts: all.map(x => ({ t: x[1], ok: x === w })) };
}
function quizView() {
  if (!quiz.cur) nextQ();
  const c = quiz.cur;
  return `<div class="quiz"><h2>Quiz <span class="fa">آزمون</span></h2>
    <div class="tools center">${QMODES.map(([k, n]) => `<button class="chip ${k === quiz.mode ? 'on' : ''}" data-qmode="${k}">${n}</button>`).join('')}</div>
    <p class="score">Score: ${quiz.score} / ${quiz.total}</p>
    <div class="q ${c.small ? 'sm' : ''} ${c.rtl ? 'fa' : ''}">${esc(c.prompt)}</div>
    ${c.say ? speakBtn(c.say) : ''}
    <div class="opts">${c.opts.map((o, i) => `<button class="opt" data-pick="${i}" ${c.rtlOpts ? 'dir="rtl"' : ''}>${esc(o.t)}</button>`).join('')}</div>
    <p class="why" id="qwhy"></p>
    <button class="btn alt" id="skip">Next question</button></div>`;
}

function about() {
  return `<h2 class="center">About <span class="fa">درباره</span></h2>
  <div class="about">
    <img src="logo.png" alt="LEAYNL logo">
    <div>
      <h3 class="name-en">Learn English As Your Native Language</h3>
      <p class="fa name-fa">انگلیسی را مثل زبان مادری تان بیاموزید</p>
      <p>This app helps Persian speakers practice English vocabulary, grammar and everyday phrases, with explanations in Persian.</p>
      <div class="fa-box" dir="rtl" lang="fa">
        <h3 class="fa">فارسی / دری</h3>
        <p class="fa">این برنامه به فارسی‌زبانان و دری‌زبانان کمک می‌کند تا لغات، گرامر و جمله‌های روزمره انگلیسی را همراه با توضیح به زبان فارسی و دری یاد بگیرند.</p>
        <p class="fa"><b>ساخته شده توسط عنایت</b></p>
        <p class="fa">لغاتی که «یاد گرفته‌اید» فقط در همین مرورگر ذخیره می‌شوند.</p>
      </div>
      <p><b>Created by Enaiat.</b></p>
      <p>Your “learned” words are saved in this browser only.</p>
    </div>
  </div>`;
}

// ---------- router ----------
const routes = { home, vocab, grammar, phrases, quiz: quizView, about };
function route() {
  const name = (location.hash.slice(1) in routes) ? location.hash.slice(1) : 'home';
  view.innerHTML = routes[name]();
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + name));
  if (name === 'vocab') renderWords();
  if (name === 'grammar') renderGrammar();
  if (name === 'phrases') renderPhrases();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();

// ---------- events ----------
document.addEventListener('click', e => {
  if (e.target.tagName === 'DIALOG') { e.target.close(); return; }
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.say) speak(t.dataset.say);
  else if (t.dataset.cat) { vState.cat = t.dataset.cat; vState.limit = PAGE; route(); }
  else if (t.dataset.open) { $('#' + t.dataset.open + 'dlg').showModal(); }
  else if (t.dataset.close) { $('#' + t.dataset.close + 'dlg').close(); }
  else if (t.dataset.more !== undefined) { vState.limit += PAGE; renderWords(); }
  else if (t.dataset.gmore !== undefined) { gLimit += PAGE; renderGrammar(); }
  else if (t.dataset.pmore !== undefined) { pLimit += PAGE; renderPhrases(); }
  else if (t.dataset.theme) { setTheme(t.dataset.theme); }
  else if (t.dataset.know) {
    known.has(t.dataset.know) ? known.delete(t.dataset.know) : known.add(t.dataset.know);
    saveKnown(); renderWords();
  } else if (t.dataset.pick !== undefined) {
    if (quiz.locked) return;
    quiz.locked = true;
    const c = quiz.cur, o = c.opts[+t.dataset.pick], tok = ++quiz.tok;
    quiz.total++; if (o.ok) quiz.score++;
    document.querySelectorAll('.opt').forEach((b, i) => {
      b.disabled = true;
      if (c.opts[i].ok) b.classList.add('right'); else if (b === t) b.classList.add('wrong');
    });
    if (c.note) $('#qwhy').textContent = c.note;
    setTimeout(() => { if (location.hash === '#quiz' && quiz.tok === tok) { nextQ(); route(); } }, c.note ? 2800 : 1300);
  } else if (t.dataset.qmode) {
    quiz.mode = t.dataset.qmode; quiz.score = 0; quiz.total = 0; quiz.tok++; nextQ(); route();
  } else if (t.id === 'skip') { quiz.tok++; nextQ(); route(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { vState.q = e.target.value; vState.limit = PAGE; renderWords(); }
});
