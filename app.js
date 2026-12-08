/* Tendro: společný skript pro všechny stránky. Každý modul si ověří, že jeho prvek na stránce je. */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const CONTACT = 'pilot@tendro.example'; // shortcut: smyšlená adresa (doména .example nic nedoručí), před spuštěním pilotu nahradit skutečnou
const fmt = (n, d = 0) => Number(n).toLocaleString('cs-CZ', {minimumFractionDigits: d, maximumFractionDigits: d});
const kc = n => fmt(Math.round(n)) + ' Kč';
const short = n => Math.abs(n) >= 1e6 ? fmt(n / 1e6, 1) + ' mil. Kč' : Math.abs(n) >= 1e4 ? fmt(n / 1e3) + ' tis. Kč' : kc(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// shortcut: chybějící prvek vrátí prázdný div, takže moduly jiných stránek tiše nic nedělají; při větším webu rozdělit app.js po stránkách
const $ = s => document.querySelector(s) || document.createElement('div');
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const has = id => !!document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function onVisible(el, cb, th = .3) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); cb(); } }, {threshold: th}); io.observe(el); }
function countUp(el, to, {dec = 0, dur = 1300, suf = ''} = {}) {
  if (RM) { el.textContent = fmt(to, dec) + suf; return; }
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(to * (1 - (1 - k) ** 3), dec) + suf; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
async function copyText(btn, text) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = '✓ Zkopírováno'; } catch { btn.textContent = 'Označte text a zkopírujte ručně'; }
  setTimeout(() => { btn.textContent = old; }, 1800);
}
$$('.contact').forEach(e => { e.textContent = CONTACT; });

/* ---------- úvod: čísla, pásky, psací stroj ---------- */
const STATS = [
  {v: '1 109 mld. Kč', t: 'veřejné zakázky v ČR za rok 2025 (MMR)'},
  {v: '15 674', t: 'zadaných zakázek v roce 2025 (MMR)'},
  {v: '5 minut', t: 'nastavení profilu vaší firmy'},
  {v: '14 dní', t: 'pilot zdarma pro prvních 20 firem'}
];
$('#stats').innerHTML = STATS.map(s => `<div class="stat reveal"><b class="num" data-shuffle>${s.v}</b><span>${s.t}</span></div>`).join('');
const MQ1 = ['lhůta končí za 9 dní', 'shoda 87 %', 'pojištění 5 mil. Kč · str. 31', 'reference splněny', 'jděte do toho'];
const MQ2 = ['Stavby', 'IT a software', 'Úklid', 'Zeleň', 'Věstník VZ', 'NEN', 'TED', 'registr smluv', 'profily zadavatelů'];
const mq = (id, arr) => { const h = arr.map(x => `<span>${x}</span><i>✦</i>`).join(''); $(id).innerHTML = h + h; };
if (has('mq1')) { mq('#mq1', MQ1); mq('#mq2', MQ2); }

/* ---------- kawai Blur In: nadpis po písmenkách (mezery mezi slovy zůstanou) ---------- */
$$('.split').forEach(el => {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  let i = 0;
  const wrap = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType !== 3) return wrap(ch);
    const frag = document.createDocumentFragment();
    ch.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(' '); return; }
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      [...part].forEach(c => { const s = document.createElement('span'); s.className = 'c'; s.style.setProperty('--i', i++); s.textContent = c; w.append(s); });
      frag.append(w);
    });
    ch.replaceWith(frag);
  });
  wrap(el);
});

/* ---------- kawai Typewriter: měnící se obory ---------- */
(function typer() {
  const el = $('#typed'); if (!el.isConnected) return;
  const WORDS = ['stavební firmy.', 'IT studia.', 'úklidové firmy.', 'údržbu zeleně.'];
  if (RM) { el.textContent = WORDS[0]; return; }
  let w = 0, n = 0, del = false;
  (function tick() {
    const word = WORDS[w];
    n += del ? -1 : 1; el.textContent = word.slice(0, n);
    let wait = del ? 35 : 70;
    if (!del && n === word.length) { del = true; wait = 1700; }
    else if (del && n === 0) { del = false; w = (w + 1) % WORDS.length; wait = 300; }
    setTimeout(tick, wait);
  })();
})();

/* ---------- kawai Binary Decode u čísel ---------- */
function shuffle(el) {
  const final = el.dataset.final ?? (el.dataset.final = el.textContent);
  if (RM) return;
  const t0 = performance.now(), dur = 1100;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur), keep = Math.floor(p * final.length);
    el.textContent = [...final].map((c, k) => k < keep || /[\s.,]/.test(c) ? c : '01'[Math.random() * 2 | 0]).join('');
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}

/* ---------- objevení při scrollu + počítadla ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = e.target;
  t.classList.add('in', 'go');
  t.querySelectorAll('[data-shuffle]').forEach(shuffle);
  if (t.dataset.count) countUp(t, +t.dataset.count, {suf: t.dataset.suf || ''});
  io.unobserve(t);
}), {threshold: .15});
$$('.reveal,.split,[data-count]').forEach(el => io.observe(el));
$$('[data-auto]').forEach(el => el.classList.add('go'));

/* ---------- progress čtení + parallax blobů (jeden scroll handler) ---------- */
const blobs = $$('.blob'), onScroll = [];
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!RM) blobs.forEach(b => { const r = b.parentElement.getBoundingClientRect(); b.style.transform = `translateY(${r.top * +b.dataset.speed}px)`; });
    onScroll.forEach(f => f());
    ticking = false;
  });
}, {passive: true});

/* ---------- světlo za kurzorem, magnetická tlačítka, 3D tilt se spotlightem ---------- */
if (FINE && !RM) {
  const glow = $('#glow');
  addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, {passive: true});
  $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px,${(e.clientY - r.top - r.height / 2) * .4}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px');
      c.style.transform = `rotateX(${(y / r.height - .5) * -9}deg) rotateY(${(x / r.width - .5) * 11}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- částice: konfety, zlaté mince, jiskry po kliknutí (originkit gold confetti, clickeffects) ---------- */
const FX = [], COLS = ['#d9ff3f', '#18d29b', '#2d5bff', '#ff6a3d', '#8b7cff'], GOLD = ['#ffd23f', '#ffb800', '#fff1a8', '#e0a100'];
let fxRun = false;
function fxLoop() {
  const c = $('#confetti'); if (!c.getContext) return;
  const ctx = c.getContext('2d');
  if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
  ctx.clearRect(0, 0, c.width, c.height);
  for (let i = FX.length - 1; i >= 0; i--) {
    const p = FX[i];
    p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.life -= p.decay; p.r += p.vr;
    if (p.life <= 0 || p.y > c.height + 30) { FX.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
    else if (p.kind === 'coin') { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(Math.cos(p.r) || .05, 1); ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,80,0,.45)'; ctx.font = `700 ${p.s}px Satoshi,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Kč', 0, 1); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * p.life, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  if (FX.length) requestAnimationFrame(fxLoop); else fxRun = false;
}
function emit(list) { if (RM) return; FX.push(...list); if (FX.length > 900) FX.splice(0, FX.length - 900); if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); } }
const part = o => ({vx: 0, vy: 0, g: 0, drag: 1, life: 1, decay: .02, r: 0, vr: 0, s: 3, kind: 'dot', c: COLS[Math.random() * 5 | 0], ...o});
function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  emit(Array.from({length: 140}, () => part({x, y, kind: 'conf', vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, g: .45, drag: .99, decay: .006, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 6})));
}
function coins(x, y, n = 26) {
  emit(Array.from({length: n}, () => part({x, y, kind: 'coin', vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 5, g: .5, drag: .99, decay: .008, r: Math.random() * 6, vr: .15 + Math.random() * .2, s: 7 + Math.random() * 4, c: GOLD[Math.random() * 4 | 0]})));
}
function burst(x, y, n = 12, speed = 4.5) {
  emit(Array.from({length: n}, (_, i) => { const a = i / n * 6.283 + Math.random() * .3, v = speed * (.6 + Math.random() * .6); return part({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: .92, decay: .035, s: 2.6, c: COLS[i % 5]}); }));
}
addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || e.isPrimary) burst(e.clientX, e.clientY); }, {passive: true});
$$('.hero .btn.primary,.s-final .btn.lime').forEach(b => b.addEventListener('click', e => confetti(e.clientX, e.clientY)));
$('#share').addEventListener('click', async e => {
  confetti(e.clientX, e.clientY);
  const url = location.href.split('#')[0], out = $('#shared');
  try {
    if (navigator.share) { await navigator.share({title: document.title, url}); out.textContent = '🎉 Díky za sdílení!'; }
    else { await navigator.clipboard.writeText(url); out.textContent = '✓ Odkaz zkopírován, pošlete ho dál.'; }
  } catch { out.textContent = url; }
});

/* ---------- vlna po kliknutí na tlačítko (21st waterripple) ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn'); if (!b || RM) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
  s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.append(s); setTimeout(() => s.remove(), 700);
});

/* ---------- lišta: pilulka jede za myší a vrací se na aktuální stránku (21st morphing pill) ---------- */
(function navPill() {
  const nav = document.getElementById('nav'), pill = nav && nav.querySelector('.pill');
  if (!pill) return;
  const cur = nav.querySelector('[aria-current=page]');
  const to = a => { if (!a) { pill.style.opacity = 0; return; } pill.style.opacity = 1; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`; };
  $$('a', nav).forEach(a => a.addEventListener('pointerenter', () => to(a)));
  nav.addEventListener('pointerleave', () => to(cur));
  addEventListener('resize', () => to(cur));
  document.fonts && document.fonts.ready.then(() => to(cur));
  to(cur);
})();

/* ---------- menu ☰, šipky ← → mezi stránkami, tichý view transition ---------- */
(function menu() {
  const b = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (!b) return;
  b.addEventListener('click', () => { const o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? '✕' : '☰'; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) b.click(); });
})();
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
  const a = document.querySelector(e.key === 'ArrowRight' ? '[data-key=next]' : e.key === 'ArrowLeft' ? '[data-key=prev]' : null);
  if (a) location.href = a.href;
});
const quiet = vt => vt && [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
addEventListener('pageswap', e => quiet(e.viewTransition));
addEventListener('pagereveal', e => quiet(e.viewTransition));

/* ---------- intro: logo se nakreslí (21st arc-preloader), jen při první návštěvě v relaci ---------- */
(function intro() {
  const el = document.getElementById('intro');
  if (!el || !document.documentElement.classList.contains('intro')) { el && el.remove(); return; }
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    el.classList.add('out');
    setTimeout(() => { el.remove(); document.documentElement.classList.remove('intro'); }, 700);
  };
  setTimeout(finish, 1100);
  el.addEventListener('click', finish);
  addEventListener('keydown', finish, {once: true});
})();

/* ---------- pásky zrychlí podle rychlosti scrollu (21st scroll-velocity-text) ---------- */
(function velocity() {
  const tracks = $$('.velo .track');
  if (!tracks.length || RM) return;
  const st = tracks.map((t, i) => ({t, x: 0, dir: i % 2 ? -1 : 1}));
  let lastY = scrollY, v = 0, vis = true;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(tracks[0].closest('.tape') || tracks[0]);
  tracks.forEach(t => { t.style.animation = 'none'; });
  (function f() {
    const dy = scrollY - lastY; lastY = scrollY;
    v += (clamp(dy, -60, 60) - v) * .1;
    if (vis) for (const o of st) {
      const half = o.t.scrollWidth / 2;
      o.x += o.dir * (1 + Math.abs(v) * .5);
      if (o.x < -half) o.x += half; if (o.x > 0) o.x -= half;
      o.t.style.transform = `translateX(${o.x}px) skewX(${v * -.3}deg)`;
    }
    requestAnimationFrame(f);
  })();
})();

/* ---------- bolest: odstavec se rozsvěcí slovo po slovu (originkit scroll text highlight) ---------- */
(function highlight() {
  const el = document.getElementById('sh'); if (!el) return;
  const KEY = /\d|stovky|přehlédne|prohraje|Tendro|najde/;
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = el.textContent.split(' ').map(w => `<span aria-hidden="true"${KEY.test(w) ? ' class="k"' : ''}>${esc(w)}</span>`).join(' ');
  const words = $$('span', el);
  const f = () => {
    const r = el.getBoundingClientRect(), p = RM ? 1 : clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .25), 0, 1), n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
  onScroll.push(f); f();
})();

/* pomocník: canvas s ohledem na DPR, běží jen když je vidět */
function loop(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, vis = false, raf = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    if (RM || !vis) draw(ctx, w, h, 0);
  };
  const frame = t => { draw(ctx, w, h, t); if (vis && !RM) raf = requestAnimationFrame(frame); };
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis && !RM) raf = requestAnimationFrame(frame); }).observe(canvas);
}

/* ---------- úvod: tisíce zakázek se sbíhají do tří (originkit data strings) ---------- */
(function strings() {
  const c = document.getElementById('strings'); if (!c) return;
  const L = Array.from({length: 150}, (_, i) => ({y: .1 + Math.random() * .8, o: Math.random(), s: .00006 + Math.random() * .00008, k: i < 3 ? i : -1}));
  const bez = (a, b, cc, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * cc + u * u * u * d; };
  loop(c, (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const fx = w * .66, cy = h * .5, ends = [cy - 46, cy, cy + 46];
    for (const l of L) {
      const y0 = l.y * h, win = l.k >= 0;
      ctx.strokeStyle = win ? 'rgba(217,255,63,.75)' : 'rgba(170,179,217,.12)'; ctx.lineWidth = win ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.bezierCurveTo(w * .4, y0, w * .5, cy, fx, cy);
      if (win) ctx.quadraticCurveTo(w * .78, ends[l.k], w * .88, ends[l.k]);
      ctx.stroke();
      const u = (l.o + t * l.s) % 1;
      const x = bez(0, w * .4, w * .5, fx, u), y = bez(y0, y0, cy, cy, u);
      ctx.fillStyle = win ? '#d9ff3f' : `rgba(56,189,248,${.9 * (1 - u)})`;
      ctx.beginPath(); ctx.arc(x, y, win ? 3.5 : 2, 0, 7); ctx.fill();
    }
    const pulse = RM ? .5 : .5 + .5 * Math.sin(t / 400);
    ctx.fillStyle = `rgba(56,189,248,${.25 + pulse * .3})`; ctx.beginPath(); ctx.arc(fx, cy, 10 + pulse * 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9ff3f'; ctx.shadowColor = '#d9ff3f'; ctx.shadowBlur = 16;
    ends.forEach(y => { ctx.beginPath(); ctx.arc(w * .88, y, 9, 0, 7); ctx.fill(); });
    ctx.shadowBlur = 0;
  });
})();

/* ---------- hero: pohyblivý mesh gradient se zrnem (21st mesh gradient + Stripe pás) ---------- */
(function mesh() {
  const c = document.getElementById('mesh');
  const gl = c && c.getContext('webgl', {antialias: false, alpha: false});
  if (!gl) return; // zůstane CSS gradient
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float s=t*.06;
    float d=uv.y-(1.25-uv.x*.95)-.07*sin(uv.x*5.+t*.35)-.06*(n(p*2.2+s)-.5)+m.y*.05-m.x*.04;
    float band=smoothstep(.34,.04,abs(d));
    float k=n(p*1.5+vec2(s,-s)+m*.4)*.65+n(p*3.3-s)*.35+uv.x*.35;
    vec3 c=mix(vec3(.545,.486,1.),vec3(.176,.357,1.),smoothstep(.15,.45,k));
    c=mix(c,vec3(.094,.824,.608),smoothstep(.45,.7,k));
    c=mix(c,vec3(.851,1.,.247),smoothstep(.68,.88,k));
    c=mix(c,vec3(1.,.416,.239),smoothstep(.86,1.05,k));
    vec3 o=mix(vec3(1.,.969,.918),c,band*.95);
    o+=(h(gl_FragCoord.xy+fract(t))-.5)*.05;
    gl_FragColor=vec4(o,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
  const mouse = {x: 0, y: 0, tx: 0, ty: 0};
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = .5 - e.clientY / innerHeight; }, {passive: true});
  let vis = true;
  const fit = () => { c.width = c.clientWidth * .5; c.height = c.clientHeight * .5; gl.viewport(0, 0, c.width, c.height); };
  function f(now) {
    mouse.x += (mouse.tx - mouse.x) * .04; mouse.y += (mouse.ty - mouse.y) * .04;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, RM ? 6 : now / 1000); gl.uniform2f(uM, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (vis && !RM) requestAnimationFrame(f);
  }
  new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was && !RM) requestAnimationFrame(f); }).observe(c);
  new ResizeObserver(() => { fit(); f(performance.now()); }).observe(c);
})();

/* ---------- patička: wordmark se rozsvítí pod myší (21st wordmark footer) ---------- */
$$('.wordmark').forEach(w => w.parentElement.addEventListener('pointermove', e => {
  const r = w.getBoundingClientRect();
  w.style.setProperty('--x', e.clientX - r.left + 'px'); w.style.setProperty('--y', e.clientY - r.top + 'px');
}));

/* ---------- pixelový robot (fin-agent): mrká, sleduje kurzor, po kliknutí zamává ---------- */
const ROBOT_MAP = ['.......BB.......', '.......BB.......', '.......SS.......', '...HHHHHHHHHH...', '..HHHHHHHHHHHh..',
  '.KHVVVVVVVVVVhK.', '.KHVVVVVVVVVVhK.', '.KHVVVVVVVVVVhK.', '..HVVVVVVVVVVh..', '..HHHHHHHHHHHh..',
  '..HHHMmMmMmHHh..', '...HHHHHHHHhh...', '......NNNN......', '...TTTTTTTTTt...', '..TTTTTTTTTTTt..',
  '..TTCCCCTTGTTt..', '..TTCCCCTTrTTt..', '..TTTTTTTTTTTt..', '...TTTTTTTTTt...', '....LL....LL....', '...FFF....FFF...'];
const ROBOT_COL = {B: '#ff6a3d', S: '#9aa3ad', H: '#2d5bff', h: '#1c3fc4', K: '#9aa3ad', V: '#0a1640', M: '#0b1a55', m: '#4f74ff', N: '#9aa3ad',
  T: '#2d5bff', t: '#1c3fc4', C: '#d9ff3f', G: '#18d29b', r: '#ff6a3d', L: '#9aa3ad', F: '#5d636b', A: '#1c3fc4'};
function robotSVG() {
  const px = (x, y, c) => `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`;
  let body = '', bulb = '';
  ROBOT_MAP.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; if (ch === 'B') bulb += px(x, y, ROBOT_COL.B); else body += px(x, y, ROBOT_COL[ch]); }));
  const arm = pts => pts.map(([x, y], i) => px(x, y, i === pts.length - 1 ? '#5d636b' : ROBOT_COL.A)).join('');
  const eyesO = [[4, 6], [5, 6], [4, 7], [5, 7], [10, 6], [11, 6], [10, 7], [11, 7]].map(([x, y]) => px(x, y, '#d9ff3f')).join('') + px(4, 6, '#f7ffd0') + px(10, 6, '#f7ffd0');
  const eyesC = [[4, 7], [5, 7], [10, 7], [11, 7]].map(([x, y]) => px(x, y, '#d9ff3f')).join('');
  return `<svg class="robot" viewBox="-0.5 -0.5 17 22" shape-rendering="crispEdges" role="img" aria-label="Pixelový robot Tendra, kliknutím zamává"><g class="bob"><g class="bulb">${bulb}</g>${body}` +
    `<g class="arm-l">${arm([[1, 14], [0, 15], [0, 16], [0, 17]])}</g><g class="arm-r">${arm([[14, 14], [15, 15], [15, 16], [15, 17]])}</g>` +
    `<g class="arm-w" style="display:none">${arm([[14, 14], [15, 13], [15, 12], [15, 11]])}</g>` +
    `<g class="eyes"><g class="eo">${eyesO}</g><g class="ec" style="display:none">${eyesC}</g></g></g></svg>`;
}
function wakeRobots() {
  const bots = $$('svg.robot');
  bots.forEach(svg => {
    const q = s => svg.querySelector(s), eo = q('.eo'), ec = q('.ec'), aw = q('.arm-w'), ar = q('.arm-r');
    const blink = () => { eo.style.display = 'none'; ec.style.display = ''; setTimeout(() => { eo.style.display = ''; ec.style.display = 'none'; }, 140); setTimeout(blink, 2600 + Math.random() * 3200); };
    if (!RM) setTimeout(blink, 1200 + Math.random() * 2000);
    svg.wave = () => { if (svg.waving) return; svg.waving = 1; let n = 0; const f = () => { const up = n % 2 === 0; aw.style.display = up ? '' : 'none'; ar.style.display = up ? 'none' : ''; if (++n < 6) setTimeout(f, 220); else svg.waving = 0; }; f(); };
    svg.addEventListener('click', () => svg.wave());
  });
  addEventListener('pointermove', e => {
    for (const svg of bots) {
      const r = svg.getBoundingClientRect(); if (!r.width) continue;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .33), d = Math.hypot(dx, dy) || 1;
      const mx = d < r.width * .4 ? 0 : Math.round(dx / d * 1.4), my = d < r.width * .4 ? 0 : Math.round(dy / d * 1.2);
      svg.querySelector('.eyes').setAttribute('transform', `translate(${clamp(mx, -1, 1)} ${clamp(my, -1, 1)})`);
    }
  }, {passive: true});
}

/* ---------- Jak to funguje: agent v terminálu rozebere zakázku (fin-agent agentRun) ---------- */
(function agent() {
  const el = document.getElementById('agentRun'); if (!el) return;
  const act = [['dnes', '3 nové zakázky v e-mailu'], ['včera', 'rozbor: Oprava komunikací'], ['pondělí', 'lhůta: Úklid MÚ za 5 dní']];
  el.innerHTML = `<div class="welcome"><span class="lbl">tendro agent v0.9</span>
    <div class="l"><b>Vítejte zpět!</b>${robotSVG()}<small>Novák stavby s.r.o. (smyšlená firma)<br>~/zakazky/telocvicna-zs</small></div>
    <div class="r"><h4>Nedávná aktivita</h4><div>${act.map(([a, b]) => `<div class="row"><span>${a}</span><span>${b}</span></div>`).join('')}<div class="dim">… /historie pro víc</div></div>
    <h4>Sleduju</h4><div><div>Stavby · Středočeský kraj</div><div>CPV 45000000 · do 10 mil. Kč</div></div></div></div>
    <div class="tline"><span class="p">&gt;</span> <span class="typed"></span><span class="cursor"></span></div><div class="tsteps"></div>
    <button class="replay" type="button">↻ Přehrát znovu</button>`;
  wakeRobots();
  const STEPS = [
    {t: 'Čtu zadávací dokumentaci', bar: ['186 / 186 stran', '12,4 s']},
    {t: 'Reference: 2 zakázky nad 3 mil. Kč → <em>splňujete</em>', sub: 'str. 14 · máte 3 reference (2023, 2024, 2025)'},
    {t: 'Pojištění odpovědnosti 5 mil. Kč → <span class="bad">máte 3 mil.</span>', sub: 'str. 31 · navyšte ho před podpisem smlouvy'},
    {t: 'Hodnocení: cena 80 %, záruka 20 %', sub: 'str. 42 · záruka pod 60 měsíců = vyřazení'},
    {t: 'Cenová data z registru smluv', bar: ['14 podobných zakázek', 'Středočeský kraj'], sub: 'vyhrály za 91–97 % předpokládané hodnoty'},
    {t: 'Verdikt: <em>Jděte do toho. Shoda 87 %.</em>', sub: 'checklist: 9 dokladů · lhůta 21 dní'}
  ];
  const typed = el.querySelector('.typed'), steps = el.querySelector('.tsteps'), cur = el.querySelector('.cursor'), bot = el.querySelector('.robot');
  const txt = 'tendro rozbor ZD_telocvicna_ZS.pdf --profil novak-stavby';
  let run = 0;
  const play = () => {
    const id = ++run; typed.textContent = ''; steps.innerHTML = ''; cur.style.display = '';
    let i = 0;
    const type = () => { if (id !== run) return; i = Math.min(txt.length, i + (RM ? txt.length : 2)); typed.textContent = txt.slice(0, i); if (i < txt.length) setTimeout(type, 22); else { cur.style.display = 'none'; setTimeout(() => next(0), 400); } };
    const next = k => {
      if (id !== run) return;
      if (k >= STEPS.length) { bot.wave && bot.wave(); return; }
      const s = STEPS[k], d = document.createElement('div'); d.className = 'step';
      d.innerHTML = `<div>${s.t}${s.bar ? `<div class="pbar"><span class="tr"><i></i></span><em>${s.bar[0]}</em><span style="color:#8e8e92">${s.bar[1]}</span></div>` : ''}${s.sub ? `<span class="sub">└ ${s.sub}</span>` : ''}</div>`;
      steps.appendChild(d);
      requestAnimationFrame(() => { d.classList.add('on'); const b = d.querySelector('.tr i'); if (b) setTimeout(() => { b.style.width = '100%'; }, 60); });
      setTimeout(() => { d.classList.add('done'); next(k + 1); }, RM ? 0 : (s.bar ? 1300 : 750));
    };
    type();
  };
  el.querySelector('.replay').addEventListener('click', play);
  onVisible(el, play, .35);
})();
$('#copyPrompt').addEventListener('click', e => copyText(e.currentTarget, $('#promptTxt').textContent));

/* ---------- Jak to funguje: posuvník před / po ---------- */
(function beforeAfter() {
  const box = document.getElementById('ba'), inp = document.getElementById('baIn'); if (!box || !inp) return;
  const set = () => box.style.setProperty('--p', inp.value + '%');
  inp.addEventListener('input', set); set();
  // jednou sám ukáže, že se dá táhnout
  onVisible(box, () => { if (RM) return; const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1600); inp.value = 50 + Math.sin(k * Math.PI * 2) * 22; set(); if (k < 1) requestAnimationFrame(f); else { inp.value = 50; set(); } })(t0); }, .5);
})();

/* ---------- Jak to funguje: obálka s ranním e-mailem (originkit wax envelope) ---------- */
(function envelope() {
  const env = document.getElementById('env'); if (!env) return;
  const toggle = () => {
    const o = env.classList.toggle('open');
    env.setAttribute('aria-pressed', o);
    $('#envHint').textContent = o ? 'klikněte znovu a obálku zavřete' : 'klikněte na obálku';
    if (o) { const r = env.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .6, 22, 6); }
  };
  env.addEventListener('click', toggle);
  env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
})();

/* ---------- Ukázka: ranní výběr (smyšlená data) ---------- */
const DEMO = {
  'Stavby': [
    {t: 'Rekonstrukce tělocvičny ZŠ', z: 'Obec Příkladov', typ: 'Podlimitní · stavební práce', ph: 4200000, days: 21, s: 87, v: 'go', vt: 'Jděte do toho', price: '91–97 % PH',
      c: [['ok', '2 reference nad 3 mil. Kč za 5 let', 'str. 14'], ['warn', 'Pojištění odpovědnosti 5 mil. Kč, máte 3 mil.', 'str. 31'], ['ok', 'Záruka min. 60 měsíců', 'str. 42'], ['ok', 'Hodnocení: cena 80 %, záruka 20 %', 'str. 42']]},
    {t: 'Oprava místních komunikací 2027', z: 'Město Vzorovice', typ: 'VZMR · stavební práce', ph: 1800000, days: 9, s: 72, v: 'maybe', vt: 'Jděte do toho, pokud stihnete harmonogram', price: '85–94 % PH',
      c: [['ok', 'Reference silniční práce 1× nad 1 mil. Kč', 'str. 6'], ['warn', 'Krátká lhůta: 9 dní na nabídku', 'str. 2'], ['warn', 'Smluvní pokuta 0,5 % denně z ceny', 'str. 11'], ['ok', 'Hodnocení: 100 % cena', 'str. 9']]},
    {t: 'Zateplení obecního úřadu', z: 'Krajský úřad', typ: 'Nadlimitní · stavební práce', ph: 27500000, days: 34, s: 38, v: 'no', vt: 'Nejděte do toho', price: '93–99 % PH',
      c: [['bad', 'Obrat min. 50 mil. Kč ročně, máte 18 mil.', 'str. 19'], ['bad', '3 reference nad 15 mil. Kč', 'str. 20'], ['ok', 'Certifikát ISO 9001', 'str. 21'], ['warn', 'Možnost podat společně s partnerem', 'str. 23']]}
  ],
  'IT': [
    {t: 'Nový web a správa obsahu města', z: 'Město Vzorovice', typ: 'VZMR · služby', ph: 650000, days: 14, s: 91, v: 'go', vt: 'Jděte do toho', price: '70–88 % PH',
      c: [['ok', '2 reference: weby veřejné správy', 'str. 4'], ['ok', 'Přístupnost dle WCAG 2.1 AA', 'str. 7'], ['warn', 'Hosting v EU, doložit smlouvou', 'str. 8'], ['ok', 'Hodnocení: cena 60 %, kvalita 40 %', 'str. 10']]},
    {t: 'Správa IT infrastruktury ZŠ na 3 roky', z: 'Obec Příkladov', typ: 'Podlimitní · služby', ph: 1450000, days: 18, s: 76, v: 'maybe', vt: 'Jděte do toho, pokud doložíte certifikaci', price: '80–95 % PH',
      c: [['ok', 'Reference správa sítí 2× za 3 roky', 'str. 12'], ['warn', 'Technik s certifikací Microsoft', 'str. 13'], ['ok', 'Doba odezvy do 4 hodin', 'str. 18'], ['ok', 'Hodnocení: 100 % cena', 'str. 20']]},
    {t: 'Krajský informační systém sociálních služeb', z: 'Krajský úřad', typ: 'Nadlimitní · dodávky a služby', ph: 42000000, days: 40, s: 22, v: 'no', vt: 'Nejděte do toho', price: 'nelze odhadnout',
      c: [['bad', 'Obrat min. 80 mil. Kč', 'str. 25'], ['bad', 'Realizační tým 12 osob', 'str. 27'], ['warn', 'Subdodávka možná do 30 %', 'str. 30']]}
  ],
  'Úklid': [
    {t: 'Úklid budov městského úřadu', z: 'Město Vzorovice', typ: 'Podlimitní · služby', ph: 2900000, days: 16, s: 84, v: 'go', vt: 'Jděte do toho', price: '88–96 % PH',
      c: [['ok', 'Reference úklid kanceláří nad 1 mil. Kč ročně', 'str. 9'], ['ok', 'Ekologické čisticí prostředky', 'str. 12'], ['warn', 'Prohlídka místa je povinná', 'str. 3'], ['ok', 'Hodnocení: 100 % cena', 'str. 15']]},
    {t: 'Úklid a dezinfekce nemocnice', z: 'Krajská nemocnice', typ: 'Nadlimitní · služby', ph: 18000000, days: 30, s: 41, v: 'no', vt: 'Zatím nejděte', price: '92–98 % PH',
      c: [['bad', 'Reference ve zdravotnictví 2×', 'str. 21'], ['warn', 'Nepřetržitý provoz 24/7', 'str. 22'], ['ok', 'Pojištění 10 mil. Kč', 'str. 24']]}
  ],
  'Zeleň': [
    {t: 'Údržba veřejné zeleně 2027–2028', z: 'Obec Příkladov', typ: 'VZMR · služby', ph: 1200000, days: 12, s: 89, v: 'go', vt: 'Jděte do toho', price: '82–93 % PH',
      c: [['ok', 'Reference údržba zeleně pro obec', 'str. 3'], ['ok', 'Vlastní technika: sekačka, štěpkovač', 'str. 5'], ['ok', 'Hodnocení: 100 % cena', 'str. 7']]},
    {t: 'Kácení a výsadba alejí', z: 'Správa silnic kraje', typ: 'Podlimitní · služby', ph: 3400000, days: 22, s: 63, v: 'maybe', vt: 'Jděte do toho s certifikovaným arboristou', price: '86–95 % PH',
      c: [['warn', 'Certifikovaný arborista v týmu', 'str. 8'], ['ok', 'Reference výsadby nad 1 mil. Kč', 'str. 9'], ['warn', 'Práce jen v období vegetačního klidu', 'str. 14']]}
  ]
};
(function demo() {
  const seg = document.getElementById('seg'); if (!seg) return;
  const NAMES = {Stavby: '🏗️ Stavby', IT: '💻 IT a software', 'Úklid': '🧽 Úklid', 'Zeleň': '🌳 Zeleň'};
  const V = {go: ['#0b8f63', 'Jděte<br>do toho'], maybe: ['#c98a00', 'Jít,<br>pokud…'], no: ['#c4320a', 'Nejít']};
  const ICON = {ok: ['✓', 's-good'], warn: ['!', 's-mid'], bad: ['✕', 's-bad']};
  const sc = s => s >= 80 ? 's-good' : s >= 55 ? 's-mid' : 's-bad';
  let cur = 'Stavby', sel = 0;
  seg.innerHTML = Object.keys(DEMO).map(o => `<button type="button" data-o="${o}" aria-pressed="${o === cur}">${NAMES[o]}</button>`).join('');
  const pick = o => { cur = o; sel = 0; $$('button', seg).forEach(b => b.setAttribute('aria-pressed', b.dataset.o === o)); render(); };
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.o); });
  $$('[data-obor]').forEach(b => b.addEventListener('click', () => { pick(b.dataset.obor); document.getElementById('obory').scrollIntoView({behavior: RM ? 'auto' : 'smooth'}); }));
  $('#kraj').addEventListener('change', render);
  function render() {
    const arr = DEMO[cur].slice().sort((a, b) => b.s - a.s), L = $('#list');
    L.innerHTML = arr.map((z, i) => `<button type="button" class="item" role="option" aria-selected="${i === sel}" data-i="${i}"><span class="t">${esc(z.t)}</span><span class="score ${sc(z.s)}">${z.s} %</span><span class="m">${esc(z.z)} · ${short(z.ph)} · lhůta ${z.days} dní</span></button>`).join('');
    $$('.item', L).forEach(b => b.addEventListener('click', () => { sel = +b.dataset.i; render(); }));
    const z = arr[sel], [col, word] = V[z.v], dd = String(z.days).padStart(2, '0');
    $('#detail').innerHTML = `<div class="seal2" style="--sc:${col}" aria-label="Verdikt: ${esc(z.vt)}">${word}</div>
      <div class="kicker">${esc($('#kraj').value.toUpperCase())} KRAJ · ${esc(z.typ.toUpperCase())}</div>
      <h3>${esc(z.t)}</h3>
      <div class="meter2" style="--v:${z.s}%" role="img" aria-label="Shoda s profilem ${z.s} %"><div class="zones"><i></i><i></i><i></i></div><span class="dot"></span><div class="ticks"><span>nesedí</span><span>možná</span><span>sedí</span></div></div>
      <p style="font-weight:700;margin-top:12px">${esc(z.vt)}</p>
      <div class="kv"><span>Zadavatel</span><span>${esc(z.z)}</span><span>Předpokládaná hodnota</span><span>${kc(z.ph)}</span>
        <span>Do konce lhůty</span><span><span class="flip" aria-label="${z.days} dní">${[...dd].map((d, i) => `<span class="f" style="--i:${i}" aria-hidden="true">${d}</span>`).join('')}</span> dní</span>
        <span>Podobné zakázky vyhrály za</span><span>${esc(z.price)}</span></div>
      <ul class="checks">${z.c.map(c => `<li><span class="i ${ICON[c[0]][1]}">${ICON[c[0]][0]}</span><span>${esc(c[1])} <small>· ${esc(c[2])}</small></span></li>`).join('')}</ul>`;
    const dot = $('#detail .dot'); if (!RM) { dot.style.left = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { dot.style.left = ''; })); }
  }
  render();
})();

/* ---------- Ukázka: živý radar nových zakázek (fin-agent pushFeed, smyšlená data) ---------- */
(function feed() {
  const f = document.getElementById('feed'); if (!f) return;
  const F = [['st', 'Oprava chodníku ul. Lipová', 1200000, 78], ['it', 'Licence kancelářského SW pro úřad', 480000, 64], ['uk', 'Úklid mateřské školy', 390000, 81],
    ['ze', 'Zimní údržba místních komunikací', 860000, 73], ['st', 'Výměna oken v knihovně', 2300000, 84], ['it', 'Kybernetická bezpečnost nemocnice', 5400000, 31],
    ['uk', 'Mytí oken městských budov', 210000, 69], ['st', 'Dětské hřiště u sokolovny', 950000, 88], ['ze', 'Výsadba stromů v parku', 640000, 77],
    ['it', 'Webové stránky mikroregionu', 320000, 90], ['st', 'Oprava mostu přes potok', 7800000, 42], ['uk', 'Správa a úklid sportovní haly', 1100000, 58]];
  const T = {st: 'STAVBY', it: 'IT', uk: 'ÚKLID', ze: 'ZELEŇ'};
  let fi = 0, min = 7 * 60 + 2;
  const push = () => {
    const x = F[fi++ % F.length], d = document.createElement('div');
    min += 3 + (fi * 7) % 11; const hh = Math.floor(min / 60) % 24, mm = String(min % 60).padStart(2, '0');
    d.className = 'fl';
    d.innerHTML = `<span class="d">${hh}:${mm}</span><span class="ty ${x[0]}">${T[x[0]]}</span><span>${esc(x[1])}</span><span class="a">${short(x[2])}</span><span class="sc" style="color:${x[3] >= 80 ? '#3ddc84' : x[3] >= 55 ? '#ffd166' : '#ff8a6a'}">${x[3]} %</span>`;
    f.prepend(d); while (f.children.length > 10) f.lastChild.remove();
  };
  for (let k = 0; k < 8; k++) push();
  let vis = false;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(f);
  if (!RM) setInterval(() => { if (vis && !document.hidden) push(); }, 2400);
})();

/* ---------- Kalkulačka: návratnost + graf 12 měsíců ---------- */
const PROFI = 2990;
function roiModel(val, bids, h, rate, mg) {
  const time = bids * h * .4 * rate, win = 3 / 6 * val * mg, months = [];
  // přínos: ušetřený čas rovnoměrně, marže ze 3 navíc podaných nabídek v měsících 4, 8 a 12 (každá s šancí 1 : 6)
  let b = 0;
  for (let m = 0; m <= 12; m++) { if (m) b += time / 12 + (m % 4 === 0 ? val * mg / 6 : 0); months.push({m, b, c: PROFI * m}); }
  const be = months.find(x => x.m && x.b >= x.c);
  return {time, win, cost: PROFI * 12, net: time + win - PROFI * 12, months, be: be ? be.m : 0};
}
// self-check: 10 nabídek × 24 h × 40 % × 700 Kč = 67 200 Kč; ½ × 2,5 mil. × 10 % = 125 000 Kč; součet měsíců = roční přínos
(() => { const r = roiModel(2500000, 10, 24, 700, .1); console.assert(Math.round(r.time) === 67200 && Math.round(r.win) === 125000 && Math.abs(r.months[12].b - r.time - r.win) < 1, 'výpočet návratnosti nesedí'); })();
(function calc() {
  if (!has('rVal')) return;
  const inp = ['rVal', 'rBids', 'rHours', 'rRate', 'rMargin'].map(i => document.getElementById(i));
  const big = $('#roiBig'), chart = $('#chart');
  let slotT = 0, last = '', R, geo = null;
  const slot = txt => { big.setAttribute('aria-label', txt); big.innerHTML = [...txt].map((c, i) => `<span class="slot" style="--i:${i}" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); };
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), tip = document.createElement('div');
  tip.className = 'tip'; chart.append(svg, tip);
  function update() {
    const [val, bids, h, rate, mg] = inp.map(x => +x.value);
    $('#oVal').textContent = short(val); $('#oBids').textContent = bids; $('#oHours').textContent = h + ' h'; $('#oRate').textContent = kc(rate); $('#oMargin').textContent = mg + ' %';
    R = roiModel(val, bids, h, rate, mg / 100);
    $('#roiTime').textContent = kc(R.time); $('#roiWin').textContent = kc(R.win); $('#roiCost').textContent = kc(R.cost);
    $('#roiBreak').textContent = R.be ? R.be + '. měsíc' : 'v 1. roce ne';
    const txt = (R.net >= 0 ? '+' : '−') + kc(Math.abs(R.net));
    big.classList.toggle('neg', R.net < 0);
    if (txt !== last) { last = txt; clearTimeout(slotT); slotT = setTimeout(() => slot(txt), RM ? 0 : 120); }
    draw();
  }
  function draw() {
    const W = chart.clientWidth, H = chart.clientHeight; if (!W || !R) return;
    const pad = {l: 64, r: 14, t: 12, b: 26}, top = Math.max(R.months[12].b, R.months[12].c) || 1, max = top * 1.1;
    const X = m => pad.l + m / 12 * (W - pad.l - pad.r), Y = v => H - pad.b - v / max * (H - pad.t - pad.b);
    const pts = k => R.months.map(x => `${X(x.m).toFixed(1)},${Y(x[k]).toFixed(1)}`).join(' ');
    const lab = 'fill="#8e97c4" font-size="11" font-family="JetBrains Mono,monospace"';
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = top * i / 4, y = Y(v); g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.08)"/><text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" ${lab}>${short(v).replace(' Kč', '')}</text>`; }
    for (let m = 0; m <= 12; m += 3) g += `<text x="${X(m)}" y="${H - 6}" text-anchor="middle" ${lab}>${m ? m + '. m.' : 'start'}</text>`;
    const be = R.be ? `<line x1="${X(R.be)}" x2="${X(R.be)}" y1="${pad.t}" y2="${H - pad.b}" stroke="#d9ff3f" stroke-dasharray="4 4" opacity=".6"/><text x="${X(R.be) + 6}" y="${pad.t + 12}" fill="#d9ff3f" font-size="11" font-family="JetBrains Mono,monospace">vráceno</text>` : '';
    const L = R.months[12];
    svg.innerHTML = `<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9ff3f" stop-opacity=".35"/><stop offset="1" stop-color="#d9ff3f" stop-opacity="0"/></linearGradient></defs>${g}${be}
      <polygon points="${X(0)},${Y(0)} ${pts('b')} ${X(12)},${Y(0)}" fill="url(#ga)"/>
      <polyline points="${pts('c')}" fill="none" stroke="#ff6a3d" stroke-width="2.5"/>
      <polyline points="${pts('b')}" fill="none" stroke="#d9ff3f" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="${X(12)}" cy="${Y(L.b)}" r="5" fill="#d9ff3f"/><circle cx="${X(12)}" cy="${Y(L.c)}" r="5" fill="#ff6a3d"/>
      <line id="hov" y1="${pad.t}" y2="${H - pad.b}" stroke="#fff" opacity="0"/>`;
    geo = {X, W, pad};
  }
  chart.addEventListener('pointermove', e => {
    if (!geo) return;
    const r = chart.getBoundingClientRect(), m = clamp(Math.round((e.clientX - r.left - geo.pad.l) / (geo.W - geo.pad.l - geo.pad.r) * 12), 0, 12), x = R.months[m];
    const hv = svg.querySelector('#hov'); hv.setAttribute('x1', geo.X(m)); hv.setAttribute('x2', geo.X(m)); hv.setAttribute('opacity', .4);
    tip.innerHTML = `<b>${m ? m + '. měsíc' : 'start'}</b><br>přínos ${kc(x.b)}<br>předplatné ${kc(x.c)}`;
    tip.style.opacity = 1; tip.style.left = clamp(geo.X(m) + 12, 0, geo.W - 190) + 'px'; tip.style.top = '10px';
  });
  chart.addEventListener('pointerleave', () => { tip.style.opacity = 0; const hv = svg.querySelector('#hov'); hv && hv.setAttribute('opacity', 0); });
  new ResizeObserver(draw).observe(chart);
  inp.forEach(x => x.addEventListener('input', () => { $$('#presets button').forEach(b => b.setAttribute('aria-pressed', 'false')); update(); }));
  $$('#presets button').forEach(b => b.addEventListener('click', e => {
    b.dataset.p.split(',').forEach((v, i) => { inp[i].value = v; });
    update();
    $$('#presets button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (R.net > 0) coins(e.clientX, e.clientY);
  }));
  update();
})();

/* ---------- Ceník: fakturace, nálepka, výběr tarifu ---------- */
(function pricing() {
  const bill = document.getElementById('billing'); if (!bill) return;
  bill.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const y = b.dataset.y === '1';
    $$('button', bill).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.plan .p').forEach(p => {
      const txt = fmt(+p.dataset.m * (y ? 10 : 1)) + ' Kč';
      p.setAttribute('aria-label', txt + (y ? ' za rok' : ' za měsíc'));
      p.innerHTML = [...txt].map((c, i) => `<span class="slot" style="--i:${i}" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('') + `<small aria-hidden="true"> / ${y ? 'rok' : 'měsíc'}</small>`;
    });
  });
  const st = $('#sticker');
  st.addEventListener('click', e => { st.classList.toggle('peeled'); coins(e.clientX, e.clientY, 18); });
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => { $('#fPlan').value = a.dataset.plan; }));
})();

/* ---------- Ceník: formulář pilotu (nic neodesílá, připraví zprávu) ---------- */
(function pilotForm() {
  const form = document.getElementById('form'); if (!form) return;
  const g = id => document.getElementById(id).value.trim(), err = $('#fErr');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!g('fName') || !g('fFirm')) { err.textContent = 'Vyplňte prosím jméno a firmu.'; return; }
    if (!/^\S+@\S+\.\S+$/.test(g('fMail'))) { err.textContent = 'Zkontrolujte prosím e-mail, chybí v něm zavináč nebo doména.'; return; }
    if (g('fIco') && !/^\d{8}$/.test(g('fIco'))) { err.textContent = 'IČO má 8 číslic.'; return; }
    if (!document.getElementById('fOk').checked) { err.textContent = 'Bez souhlasu se zpracováním údajů vás do pilotu přihlásit nemůžeme.'; return; }
    err.textContent = '';
    const body = `Dobrý den,\n\nmám zájem o pilotní program Tendro.\n\nJméno: ${g('fName')}\nFirma: ${g('fFirm')}${g('fIco') ? '\nIČO: ' + g('fIco') : ''}\nE-mail: ${g('fMail')}\nObor: ${g('fObor')}\nTarif: ${g('fPlan')}${g('fNote') ? '\nCílíme na: ' + g('fNote') : ''}\n\nDěkuji.`;
    $('#msg').textContent = body;
    $('#mailLink').href = 'mailto:' + encodeURIComponent(CONTACT) + '?subject=' + encodeURIComponent('Pilot Tendro: ' + g('fFirm')) + '&body=' + encodeURIComponent(body);
    $('#formFields').hidden = true; $('#done').hidden = false;
    const r = form.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 80);
  });
  $('#copyMsg').addEventListener('click', e => copyText(e.currentTarget, $('#msg').textContent));
  $('#editMsg').addEventListener('click', () => { $('#formFields').hidden = false; $('#done').hidden = true; });
})();
