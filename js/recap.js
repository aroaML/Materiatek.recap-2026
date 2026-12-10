/* Materiatek · Recap 2026
   Navegación tipo reels: deslizar hacia arriba o tocar para avanzar, hacia abajo para volver.
   Cada pantalla se pinta desde su plantilla al entrar y reproduce sus beats con un reloj propio. */
(() => {
'use strict';

const Y = '#EBF658';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = n => `media/img/${n}.jpg`;
const VID = n => `media/vid/${n}.mp4`;
const range = (g, a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(`${g}_${String(i).padStart(2, '0')}`); return r; };
// cada vídeo lleva su primer fotograma como póster (media/vid/<nombre>.jpg): se ve mientras carga y evita el botón de play de iOS
const v = (n, cls = '') => `<video class="${cls}" src="${VID(n)}" poster="media/vid/${n}.jpg" muted playsinline loop autoplay preload="auto" disablepictureinpicture></video>`;
const im = (n, cls = '') => `<img class="${cls}" src="${IMG(n)}" alt="" draggable="false">`;
const W = s => s.split(' ').map(x => `<span class="w">${x}</span>`).join(' ');
const ic = (inner, d = '1.2em', cls = '') => `<span class="ic ${cls}" style="--d:${d}">${inner}</span>`;
const pos = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h ?? w}px`;
const circ = (cx, cy, d) => pos(cx - d / 2, cy - d / 2, d, d);
const LOGO_W = '<img class="logo-img" src="media/brand/logo-word.svg" alt="Materiatek" draggable="false">';
const LOGO_WW = '<img class="logo-img" src="media/brand/logo-word-white.svg" alt="Materiatek" draggable="false">';
const LOGO_FULL = '<img class="logo-img" src="media/brand/logo.svg" alt="Materiatek. Materials library, Cowork, Events" draggable="false">';
const DASH_URL = 'https://app.materiatek.eu/materiatek/dashboard/';

/* ---------- datos ---------- */
// Eventos de 2026 (brief, fase 1). tipo: spot, insp, labs, otro
const EVENTS = [
  ['January', 'Anton Maes', 'labs', 'ev_anton'],
  ['February', 'Mobles 114', 'spot', 'ev_mobles'],
  ['February', 'ORG', 'labs', 'ev_org'],
  ['March', 'Kvadrat', 'spot', 'th_16'],
  ['March', 'Mutina', 'spot', 'ev_mutina'],
  ['March', '&amp;Tradition', 'spot', 'ev_trad'],
  ['March', 'Hem', 'spot', 'ev_hem', 'Spotlight · Afterwork'],
  ['March', 'Frederic Kielemoes', 'insp', 'ev_kiel'],
  ['March', 'Maison Forton', 'spot', 'evx_02'],
  ['April', 'Gavra', 'spot', 'ev_gavra'],
  ['April', 'Beal x Unilin Panels', 'otro', 'th_17', 'Networking'],
  ['May', 'Architect@Work', 'otro', 'aw_01', 'Material Exhibition'],
  ['June', 'Marie Douel', 'insp', 'ev_douel'],
  ['June', 'Matter in Practice', 'otro', 'neb_01', 'NEB Festival'],
  ['June', 'Unilin Panels', 'spot', 'th_18'],
  ['June', 'Estiluz', 'spot', 'th_21'],
  ['June', 'Noël &amp; Marquet', 'spot', 'th_19'],
  ['August', 'INTI House of Light', 'spot', 'ev_inti'],
  ['September', 'HIER', 'insp', 'ev_hier'],
  ['September', 'Knauf', 'spot', 'ev_knauf'],
  ['September', 'iGuzzini', 'spot', 'ev_igu'],
  ['September', 'Off the Grid', 'otro', 'otg_01', 'Brussels Design Week'],
  ['November', 'Rond Carré Studio', 'insp', 'ev_rond'],
  ['November', 'Porcelanosa', 'spot', 'ev_porce'],
  ['December', 'Coust Acoustics', 'spot', 'ev_coust'],
];
const TYPE = { spot: ['Spotlight', '#BDDDFF'], insp: ['Inspire', '#E06AD4'], labs: ['Labs', Y], otro: ['', ''] };

const B_MANOS = range('manos', 1, 22);
const B_COMU = range('comu', 1, 26);
const B_SP = ['sp_porce', 'sp_igu', 'sp_coust', 'sp_knauf', 'sp_mutina', ...range('sp', 1, 16)];
const B_NEB = range('neb', 1, 12);
const B_AW = range('aw', 1, 9);
const B_OTG = ['otg_05', 'otg_06', 'otg_07', 'otg_09', 'otg_10', 'otg_11', 'otg_12', 'otg_13', 'otg_14', 'otg_15', 'otg_16', 'otg_01'];
const B_ST = range('st', 1, 20);
const FACES = ['comu_24', 'comu_22', 'comu_09', 'comu_25'];
const B_TH = range('th', 1, 25);

/* ---------- utilidades de animación ---------- */
// WARP: true mientras una pantalla se completa de golpe (primer toque); contadores y ráfagas saltan a su estado final
let WARP = false;
function burst(frame, list, fps = 9, ms = 2500, from = 0) {
  // iOS Safari se atasca si se cambia el src a 9 fps (carga y decodifica en cada cambio).
  // Por eso la ráfaga es una pila de <img> ya cargadas desde que la pantalla es vecina, y solo se alterna su visibilidad.
  const imgs = [...frame.querySelectorAll('img')];
  if (imgs.length < 2) { imgs[0].src = IMG(list[from % list.length]); return () => {}; }
  const show = n => imgs.forEach((im, j) => im.classList.toggle('off', j !== n));
  if (RM || WARP) { show(from % imgs.length); return () => {}; }
  let i = -1, alive = true; const step = 1000 / fps, t0 = performance.now();
  const tick = () => {
    if (!alive) return;
    const k = Math.floor((performance.now() - t0) / step);
    if (k * step >= ms) return;
    const n = (from + k) % imgs.length;
    if (n !== i) { i = n; show(n); frame.style.transform = `scale(${0.97 + ((n * 37) % 7) / 100})`; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return () => { alive = false; };
}
const stack = list => list.map((n, i) => `<img class="${i ? 'off' : ''}" src="${IMG(n)}" alt="" draggable="false" decoding="async">`).join('');
function cycle(img, list, every, start = 0) {
  let i = start; img.src = IMG(list[i % list.length]);
  if (RM) return 0;
  // la siguiente imagen se carga y decodifica antes de que toque mostrarla
  const ahead = () => { const nx = new Image(); nx.src = IMG(list[(i + 1) % list.length]); if (nx.decode) nx.decode().catch(() => {}); };
  ahead();
  return setInterval(() => { i++; img.src = IMG(list[i % list.length]); ahead(); }, every);
}
function count(el, to, ms = 800, fmt = n => n.toLocaleString('en-US')) {
  if (RM || WARP) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const f = () => { const p = Math.min(1, (performance.now() - t0) / ms); const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(f); };
  f();
}
const PRELOADED = new Set();
function preload(list) { list.forEach(n => { if (PRELOADED.has(n)) return; PRELOADED.add(n); const i = new Image(); i.src = IMG(n); }); }
const PRE = { opening: [...B_MANOS.slice(0, 4), ...B_TH.slice(0, 4), 'ideas'], events: EVENTS.map(e => e[3]), spotlight: [...B_SP, 'sp_knauf', 'sp_porce', 'sp_igu'], aw: B_AW, otg: B_OTG };

/* ---------- pantallas ---------- */
// Cada pantalla: theme (fondo inicial), html() plantilla, run(S) beats, opcional tap(S)
const SCREENS = [];
const add = o => SCREENS.push(o);

// 1 · Portada (Aroa, 10-12: un vídeo en el círculo y otro al abrirse; el círculo crece por encima del texto)
add({
  theme: '', name: 'cover',
  html: () => `
    <div class="stage">
      <div class="t tt center" data-k="tx" style="top:250px;font-size:44px;line-height:1.15">Look back ${ic(v('portada_circ'), '.62em', 'k1')}<br>at 2026</div>
      <div class="cue tt" data-k="cue" style="top:520px">Tap to unwrap</div>
      <div class="logo" data-k="lg" style="left:18px;top:640px;width:354px">${LOGO_W}</div>
    </div>
    <div class="layer bleed" data-k="bl" style="z-index:3">${v('portada2')}</div>`,
  run(S) {
    const c = S.q('.k1'); const vd = c.querySelector('video'); vd.style.opacity = 0;
    const bv = S.q('[data-k=bl] video'); bv.loop = false; bv.pause(); bv.currentTime = 0; // listo en el primer fotograma
    S.T(400, () => c.classList.add('on'));
    S.T(1500, () => { c.style.setProperty('--d', '1.6em'); vd.style.opacity = 1; });
  },
  tap(S) {
    if (S.expanded) return false; // segundo toque: pasa a la siguiente
    S.expanded = true;
    const c = S.q('.k1'); const vd = c.querySelector('video');
    if (!c.classList.contains('on')) { c.classList.add('on'); }
    c.style.setProperty('--d', '1.6em'); vd.style.opacity = 1;
    S.T(c.getBoundingClientRect().width < 40 ? 450 : 0, () => {
      const r = c.getBoundingClientRect(), fr = S.frame.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bl = S.q('[data-k=bl]'), bv = bl.querySelector('video');
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      bv.play().catch(() => {});
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bl.style.transition = 'clip-path 1s cubic-bezier(.65,0,.25,1)';
        bl.style.clipPath = `circle(${Math.hypot(fr.width, fr.height)}px at ${x}px ${y}px)`;
      }));
      S.T(500, () => S.bar('w'));
      S.T(1100, () => { vd.dataset.hold = 1; vd.pause(); });
    });
    return true;
  },
});

// 2 · Apertura (Aroa, 10-12: sin el vídeo de la fachada al principio; círculos más grandes;
//      people y materials con vídeos de 2026; círculos de 2,05em y materials con primer plano de muestras)
add({
  theme: '', name: 'opening',
  html: () => `
    <div class="stage">
      <div class="t tt" data-k="big" style="top:110px;font-size:33px;line-height:2.05">
        ${W('This year, a building near the canal')} ${ic(v('canal'), '2.05em', 'c1 soft flat')}
        ${W('filled up with people')} ${ic(v('gente'), '2.05em', 'c2 soft flat')}<span class="w">,</span> ${W('materials')} ${ic(v('materiales'), '2.05em', 'c3 soft flat')}
        ${W('and ideas')} ${ic(im('ideas'), '2.05em', 'c4 soft flat')}<span class="w">.</span>
      </div>
    </div>`,
  run(S) {
    preload(B_MANOS.slice(0, 4)); preload(B_TH.slice(0, 4));
    const ws = S.qa('.w'); let t = 200;
    ws.forEach((w, i) => {
      if (i === 7) t += 260; // pausa tras "canal" para abrir el círculo
      if (i === 12 || i === 13 || i === 15) t += 220;
      S.T(t, () => w.classList.add('on')); t += 90;
    });
    S.T(880, () => S.q('.c1').classList.add('on'));
    S.T(1450, () => S.q('.c2').classList.add('on'));
    S.T(1750, () => S.q('.c3').classList.add('on'));
    S.T(2150, () => { const c = S.q('.c4'); c.classList.add('on'); miniBurst(S, c.querySelector('img'), B_TH.slice(0, 4), 'ideas'); });
  },
});
function miniBurst(S, img, list, last) {
  if (RM) return;
  list.forEach((n, i) => S.T(i * 125, () => { img.src = IMG(n); }));
  S.T(list.length * 125, () => { img.src = IMG(last); });
}

// 3 · Partners
add({
  theme: '', name: 'partners',
  html: () => `
    <div class="layer bleed" data-k="bl">${v('manos1', 'drift')}</div>
    <div class="stage">
      <div class="burst" style="left:58px;top:150px;width:274px;height:380px">${stack(B_MANOS)}</div>
      <div class="frost" style="${circ(195, 290, 250)}"><div class="n">0</div><div class="u gone">brands</div></div>
      <div class="t wh rise" data-k="s1" style="top:470px;font-size:28px;line-height:1.12">share their materials with this community.</div>
      <div class="c" style="${circ(195, 175, 190)}">${v('manos6')}</div>
      <div class="t tt rise" data-k="s2" style="top:310px;font-size:26px;line-height:1.14">46 brands share their materials with this community.</div>
      <div class="t tt rise" data-k="s3" style="top:430px;font-size:46px;line-height:1.05"><span class="hl">Yours</span> is one of them.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_MANOS, 9, 2500)); });
    S.T(2700, () => {
      b.classList.add('hide'); S.q('[data-k=bl]').classList.add('on'); S.bar('w');
      const f = S.q('.frost'); f.classList.add('on'); S.T(250, () => count(f.querySelector('.n'), 46, 800));
    });
    S.T(3500, () => { S.q('.frost .u').classList.remove('gone'); S.q('[data-k=s1]').classList.add('on'); });
    S.T(6800, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('.frost').classList.add('hide'); S.q('[data-k=s1]').classList.add('hide');
      S.q('.c').classList.add('on'); S.q('[data-k=s2]').classList.add('on');
    });
    S.T(7300, () => S.q('[data-k=s3]').classList.add('on'));
  },
});

// 4 · Comunidad (copy de Aroa, 10-12: visitas primero, después los 150 miembros con caras)
add({
  theme: 'dark', name: 'community',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:150px;width:274px;height:380px">${stack(B_COMU)}</div>
      <div class="c" data-k="c" style="${circ(195, 175, 200)}">${v('visita')}</div>
      <div class="t tt wh rise" data-k="n1" style="top:315px;font-size:96px;line-height:1">0</div>
      <div class="t tt wh rise" data-k="u1" style="top:420px;font-size:30px">visits this year.</div>
      <div class="t tt wh rise" data-k="a2" style="top:110px;font-size:30px;line-height:1.15">And a community that keeps growing:</div>
      <div class="t tt wh rise" data-k="n2" style="top:215px;font-size:120px;line-height:1">0</div>
      <div class="t tt wh rise" data-k="u2" style="top:345px;font-size:30px">members.</div>
      ${FACES.map((n, i) => `<div class="c f${i}" style="${circ(66 + i * 86, 470, 78)}">${im(n, 'drift')}</div>`).join('')}
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_COMU, 9, 2500)); });
    S.T(2700, () => {
      b.classList.add('hide'); const c = S.q('[data-k=c]'); const cv = c.querySelector('video'); cv.currentTime = 0; cv.play().catch(() => {}); c.classList.add('on');
      const n = S.q('[data-k=n1]'); n.classList.add('on'); count(n, 1500, 900, x => `${x.toLocaleString('en-US')}${x === 1500 ? '+' : ''}`);
      S.T(400, () => S.q('[data-k=u1]').classList.add('on'));
    });
    S.T(6300, () => {
      ['c', 'n1', 'u1'].forEach(k => S.q(`[data-k=${k}]`).classList.add('hide'));
      S.q('[data-k=a2]').classList.add('on');
      S.T(300, () => { const n = S.q('[data-k=n2]'); n.classList.add('on'); count(n, 150, 800); });
      S.T(700, () => S.q('[data-k=u2]').classList.add('on'));
      FACES.forEach((x, i) => S.T(1100 + i * 220, () => S.q(`.f${i}`).classList.add('on')));
    });
  },
});

// 5 · Préstamos (Aroa, 10-12: el círculo tras "borrowed" se abre en vídeo, pasa a sangre y vuelve con la frase completa)
add({
  theme: '', name: 'loans',
  html: () => `
    <div class="stage">
      <div class="t tt" data-k="txt" style="top:200px;font-size:44px;line-height:1.5">
        ${W('This year, members borrowed')} ${ic(v('caja'), '1.5em', 'c1 soft flat')}
        <span class="w"><span class="hl" data-k="n">0</span></span> ${W('samples.')}
      </div>
    </div>
    <div class="layer bleed" data-k="bl" style="z-index:3">
      <div class="layer bleed on" data-k="v0">${v('manos2', 'drift')}</div>
      <div class="layer bleed" data-k="v1">${v('manos3', 'drift')}</div>
      <div class="layer bleed" data-k="v2">${v('manos4', 'drift')}</div>
    </div>`,
  run(S) {
    const ws = S.qa('.w'); const c = S.q('.c1');
    ws.slice(0, 4).forEach((w, i) => S.T(100 + i * 110, () => w.classList.add('on')));
    S.T(650, () => c.classList.add('on'));
    S.T(2300, () => { // el círculo crece hasta sangre
      const r = c.getBoundingClientRect(), fr = S.frame.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bl = S.q('[data-k=bl]');
      bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`; bl.classList.add('on');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .7s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${Math.hypot(fr.width, fr.height)}px at ${x}px ${y}px)`; }));
      S.T(350, () => S.bar('w'));
      for (let i = 1; i < 3; i++) S.T(i * 900, () => { S.q(`[data-k=v${i - 1}]`).classList.remove('on'); S.q(`[data-k=v${i}]`).classList.add('on'); });
      S.T(2700, () => { // vuelve al círculo
        bl.style.transition = 'clip-path .6s cubic-bezier(.65,0,.25,1)'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`;
        S.T(600, () => { bl.classList.remove('on'); S.bar('k'); });
        S.T(800, () => { ws[4].classList.add('on'); count(S.q('[data-k=n]'), 500, 800, x => `${x}${x === 500 ? '+' : ''}`); });
        S.T(1100, () => ws[5].classList.add('on'));
      });
    });
  },
});

// 6-7 · Eventos (Aroa, 10-12: la foto va aparte, con aire, y no se cruza con los nombres)
add({
  theme: 'dark', name: 'events',
  html: () => `
    <div class="stage">
      <div class="t tt wh center lab" data-k="lab" style="top:350px;font-size:15px">Events</div>
      <div class="c stk" data-k="ph" style="${circ(195, 140, 180)};background:#fff">${stack(EVENTS.map(e => e[3]))}</div>
      <div class="t wh hide" data-k="mo" style="top:285px;font-size:44px;line-height:1.1">In January</div>
      <div class="t wh hide" data-k="nm" style="top:365px;font-size:38px;line-height:1.12"></div>
      <div class="t wh hide lab" data-k="ty" style="top:490px"></div>
      <div data-k="col"></div>
      <div class="t tt wh rise" data-k="fin" style="top:290px;left:28px;right:28px;font-size:32px;line-height:1.16">We hosted 25 events and welcomed 600+ people.</div>
    </div>`,
  run(S) {
    preload(EVENTS.map(e => e[3]));
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); S.q('[data-k=ph]').classList.add('on');
      ['mo', 'nm', 'ty'].forEach(k => S.q(`[data-k=${k}]`).classList.remove('hide'));
      let t = 0;
      EVENTS.forEach((e, i) => {
        const slow = i >= EVENTS.length - 2;
        S.T(t, () => {
          S.q('[data-k=mo]').textContent = `In ${e[0]}`;
          S.qa('[data-k=ph] img').forEach((im, j) => im.classList.toggle('off', j !== i));
          const [tn, col] = TYPE[e[2]];
          S.q('[data-k=nm]').innerHTML = `<span class="dot ${col ? '' : 'o'}" style="${col ? `background:${col}` : ''}"></span>${e[1]}`;
          S.q('[data-k=ty]').textContent = e[4] || tn;
        });
        t += RM ? 120 : (slow ? 650 : 380);
      });
      S.T(t + 300, () => explode(S));
    });
  },
});
function explode(S) {
  ['mo', 'nm', 'ty', 'ph'].forEach(k => S.q(`[data-k=${k}]`).classList.add('hide'));
  const spots = [[18, 50, 120, 160, 'ev_mutina'], [252, 40, 115, 150, 'ev_inti'], [150, 30, 85, 70, 'ev_igu'], [150, 130, 70, 95, 'ev_hem'],
    [292, 200, 80, 60, 'ev_gavra'], [16, 470, 140, 100, 'ev_knauf'], [238, 470, 135, 175, 'ev_hier'], [160, 560, 80, 105, 'ev_porce'], [30, 590, 90, 110, 'ev_trad'], [175, 470, 55, 70, 'ev_douel']];
  const box = S.q('[data-k=col]');
  spots.forEach(([x, y, w, h, n], i) => {
    const d = document.createElement('div'); d.className = 'col';
    Object.assign(d.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
      transform: `translate(${195 - x - w / 2}px,${360 - y - h / 2}px) scale(.05)` });
    d.innerHTML = im(n); box.appendChild(d);
    S.T(20 + i * 25, () => { d.style.transform = 'none'; });
    if (!RM) S.T(500, () => { d.style.transition = 'transform 9s linear'; d.style.transform = `translate(${(x + w / 2 - 195) * 0.06}px,${(y + h / 2 - 360) * 0.06}px)`; });
  });
  S.T(450, () => S.q('[data-k=fin]').classList.add('on'));
}

// 8 · Spotlight
add({
  theme: 'blue', name: 'spotlight',
  html: () => `
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="stage">
      <div class="t tt center lab" data-k="lab" style="top:350px;font-size:15px">Spotlight Session</div>
      <div class="c" style="${circ(270, 175, 170)}"><img alt=""></div>
      <div class="t tt rise" data-k="n" style="top:300px;font-size:120px;line-height:1">0</div>
      <div class="t tt rise" data-k="s" style="top:430px;font-size:28px;line-height:1.15">brands stepped into our Spotlight Sessions to share what’s new in their materials.</div>
    </div>`,
  run(S) {
    preload(B_SP);
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); const st = S.q('.strips'); st.classList.remove('hide'); S.bar('w');
      const imgs = st.querySelectorAll('img');
      [[700, B_SP.slice(0, 7)], [1100, B_SP.slice(7, 14)], [900, B_SP.slice(14)]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    S.T(4000, () => S.q('.strips').classList.add('collapse'));
    S.T(4450, () => {
      S.q('.strips').classList.add('hide'); S.bar('k');
      const c = S.q('.c'); c.classList.add('on'); S.int(cycle(c.querySelector('img'), ['sp_knauf', 'sp_porce', 'sp_igu'], 1000));
      const n = S.q('[data-k=n]'); n.classList.add('on'); count(n, 15, 700);
      S.T(350, () => S.q('[data-k=s]').classList.add('on'));
    });
  },
});

// 9 · Inspire
const SPEAKERS = [['in_kiel', 'Frederic Kielemoes', 1], ['in_douel', 'Marie Douel', 1], ['in_hier2', 'HIER · For the Love of Metal', 1], ['in_rond', 'Rond Carré Studio', 1]];
const SPK_MS = 1600; // tiempo de cada ponente a sangre
const INS_B2 = 4500; // fin del beat "4 (círculos) artists and designers" (Aroa, 10-12: más largo; antes 3000)
add({
  theme: 'mag', name: 'inspire',
  html: () => `
    <div class="layer bleed" data-k="bl">
      ${SPEAKERS.map((s, i) => `<div class="layer bleed" data-k="f${i}">${s[2] ? v(s[0], 'drift') : im(s[0], 'm drift')}</div>`).join('')}
      <div class="t wh" data-k="cap" style="left:22px;bottom:34px;font-size:18px"></div>
    </div>
    <div class="stage">
      <div class="t tt center lab" data-k="lab" style="top:350px;font-size:15px">Inspire Lecture</div>
      <div class="t tt hide" data-k="a" style="top:230px;font-size:44px;line-height:1.25">4 ${SPEAKERS.map((s, i) => ic(s[2] ? v(s[0], 'bw') : im(s[0], 'bw'), '1.45em', `a${i}`)).join('')}<br>artists and designers</div>
      <div class="t tt hide" data-k="b" style="top:150px;font-size:34px;line-height:1.2">4 ${SPEAKERS.map((s, i) => ic('', '1.6em', `b${i} on`)).join('')}<br>${W('artists and designers showed us other ways of looking at space in our Inspire Lectures.')}</div>
    </div>`,
  run(S) {
    S.T(1500, () => {
      S.q('[data-k=lab]').classList.add('hide'); S.q('[data-k=a]').classList.remove('hide');
      SPEAKERS.forEach((s, i) => S.T(i * 150, () => S.q(`.a${i}`).classList.add('on')));
    });
    S.T(INS_B2, () => {
      const bl = S.q('[data-k=bl]'); bl.classList.add('on'); S.bar('w'); S.q('[data-k=a]').classList.add('gone');
      SPEAKERS.forEach((s, i) => S.T(i * SPK_MS, () => {
        SPEAKERS.forEach((x, j) => S.q(`[data-k=f${j}]`).classList.toggle('on', i === j));
        const fv = S.q(`[data-k=f${i}] video`); if (fv) { fv.currentTime = 0; fv.play().catch(() => {}); }
        S.q('[data-k=cap]').textContent = s[1];
      }));
    });
    S.T(INS_B2 + SPEAKERS.length * SPK_MS, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('[data-k=a]').classList.add('hide'); const b = S.q('[data-k=b]'); b.classList.remove('hide');
      // los mismos clips pasan a los círculos de la frase completa
      SPEAKERS.forEach((s, i) => { const m = S.q(`.a${i}`).firstElementChild; if (m) S.q(`.b${i}`).appendChild(m); });
      b.querySelectorAll('.w').forEach((w, i) => S.T(i * 70, () => w.classList.add('on')));
      S.el.querySelectorAll('video').forEach(x => x.play().catch(() => {}));
    });
  },
});

// 10 · Architect@Work (Aroa, 10-12: más lento y sin texto sobre las fotos; la frase va en el blanco final.
//      B3: foto de fondo y el vídeo IMG_4048 entero, en tarjeta centrada)
add({
  theme: '', name: 'aw',
  html: () => `
    <div class="layer bleed on" data-k="v1">${v('aw1', 'drift')}</div>
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="layer bleed" data-k="v2">${im('aw_02', 'drift')}</div>
    <div class="stage">
      <div class="burst" data-k="v3" style="left:80px;top:156px;width:230px;height:409px">${v('aw4')}</div>
      <div class="c" style="${circ(105, 160, 150)}">${im('aw_08', 'drift')}</div>
      <div class="t tt rise" data-k="s" style="top:270px;font-size:30px;line-height:1.18">In May, we took the library to <span class="hl">Architect@Work</span> and built a Material Exhibition at Tour &amp; Taxis.</div>
    </div>`,
  run(S) {
    S.bar('w'); preload(B_AW);
    S.T(1600, () => {
      S.q('[data-k=v1]').classList.remove('on');
      const st = S.q('.strips'); st.classList.remove('hide'); const imgs = st.querySelectorAll('img');
      [[800, ['aw_01', 'aw_04', 'aw_07']], [1100, ['aw_02', 'aw_05', 'aw_09']], [950, ['aw_06', 'aw_03', 'aw_08']]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    const v3 = S.q('[data-k=v3] video'); v3.loop = false; v3.pause();
    S.T(4300, () => {
      S.q('.strips').classList.add('hide'); S.q('[data-k=v2]').classList.add('on');
      v3.currentTime = 0; v3.play().catch(() => {}); S.q('[data-k=v3]').classList.add('on');
    });
    S.T(8400, () => { S.q('[data-k=v2]').classList.remove('on'); S.q('[data-k=v3]').classList.remove('on'); S.bar('k'); S.q('.c').classList.add('on'); S.q('[data-k=s]').classList.add('on'); });
  },
});

// 11 · NEB Festival (copy provisional)
add({
  theme: '', name: 'neb',
  html: () => `
    <div class="stage">
      <div class="c on" data-k="c1" style="${circ(105, 150, 150)}">${im('neb_01', 'drift')}</div>
      <div class="t tt" data-k="h" style="top:260px;font-size:44px;transition:top .5s cubic-bezier(.2,.8,.2,1),font-size .5s cubic-bezier(.2,.8,.2,1)">In June,</div>
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_NEB)}</div>
      <div class="c" data-k="c2" style="${circ(270, 150, 170)}">${v('neb')}</div>
      <div class="t tt rise" data-k="s" style="top:270px;font-size:32px;line-height:1.18">In June, <span class="hl">Matter in Practice</span> brought the New European Bauhaus Festival to our space.</div>
    </div>`,
  run(S) {
    S.T(1000, () => {
      S.q('[data-k=c1]').classList.remove('on'); const h = S.q('[data-k=h]'); h.style.top = '70px'; h.style.fontSize = '22px';
      const b = S.q('.burst'); b.classList.add('on'); S.stop(burst(b, B_NEB, 9, 2500));
    });
    S.T(3500, () => { S.q('.burst').classList.add('hide'); S.q('[data-k=h]').classList.add('hide'); S.q('[data-k=c2]').classList.add('on'); S.q('[data-k=s]').classList.add('on'); });
  },
});

// 12 · Off the Grid
add({
  theme: '', name: 'otg',
  html: () => `
    <div class="layer bleed on" data-k="v1">${im('otg_04', 'm drift')}</div>
    <div class="layer"><div class="strips hide">${'<div><img alt=""></div>'.repeat(3)}</div></div>
    <div class="stage">
      <div class="t wh rise on" data-k="f1" style="top:610px;font-size:22px">For Brussels Design Week,</div>
      <div class="c" style="${circ(160, 250, 240)}">${im('people', 'drift')}</div>
      <div class="frost" style="${circ(240, 330, 200)}"><div class="n" style="font-size:64px">0</div></div>
      <div class="t wh rise" data-k="s" style="top:480px;font-size:30px;line-height:1.18">For Brussels Design Week, Off the Grid welcomed 191 visitors in four days.</div>
    </div>`,
  run(S) {
    S.bar('w'); preload(B_OTG);
    S.T(2600, () => {
      S.q('[data-k=v1]').classList.remove('on'); S.q('[data-k=f1]').classList.add('hide');
      const st = S.q('.strips'); st.classList.remove('hide'); const imgs = st.querySelectorAll('img');
      // tres grupos sin fotos parecidas entre sí (11, 13 y 15 repiten escena y quedan fuera)
      [[800, ['otg_05', 'otg_12', 'otg_14']], [1050, ['otg_06', 'otg_09', 'otg_16']], [900, ['otg_07', 'otg_10', 'otg_01']]].forEach(([ms, l], i) => S.int(cycle(imgs[i], l, ms)));
    });
    S.T(5300, () => {
      S.q('.strips').classList.add('hide'); S.dark(true);
      S.q('.c').classList.add('on'); const f = S.q('.frost'); f.classList.add('on'); S.T(250, () => count(f.querySelector('.n'), 191, 800));
    });
    S.T(6200, () => S.q('[data-k=s]').classList.add('on'));
  },
});

// 13 · Aniversario (copy de Aroa, 10-12: "In September, we celebrated our first year.", sin translúcido)
add({
  theme: '', name: 'anniversary',
  html: () => `
    <div class="layer bleed" data-k="bl" style="transition:clip-path .7s cubic-bezier(.5,0,.2,1)">${v('go_open', 'drift')}</div>
    <div class="stage">
      <div class="c" style="${circ(195, 190, 240)}">${v('doble_altura')}</div>
      <div class="t tt" data-k="txt" style="top:350px;font-size:46px;line-height:1.08">
        ${W('In September,')} ${ic('', '.6em', 'c1')} <span data-k="rest">${W('we celebrated our')} <span class="w"><span class="hl">first year</span>.</span></span>
      </div>
    </div>`,
  run(S) {
    const ws = S.qa('.w');
    ws.slice(0, 2).forEach((w, i) => S.T(150 + i * 130, () => w.classList.add('on')));
    S.T(550, () => S.q('.c1').classList.add('on'));
    S.T(1500, () => {
      // el círculo crece hasta sangre con los planos del grand opening
      const r = S.q('.c1').getBoundingClientRect(), fr = S.frame.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top + r.height / 2;
      const bl = S.q('[data-k=bl]'); bl.style.transition = 'none'; bl.style.clipPath = `circle(${r.width / 2}px at ${x}px ${y}px)`;
      bl.classList.add('on'); S.q('[data-k=txt]').classList.add('gone');
      requestAnimationFrame(() => requestAnimationFrame(() => { bl.style.transition = 'clip-path .6s cubic-bezier(.5,0,.2,1)'; bl.style.clipPath = `circle(${Math.hypot(fr.width, fr.height)}px at ${x}px ${y}px)`; }));
      S.bar('w');
    });
    S.T(4300, () => {
      S.q('[data-k=bl]').classList.remove('on'); S.bar('k');
      S.q('.c1').classList.add('hide'); S.q('[data-k=txt]').classList.remove('gone'); S.q('.c').classList.add('on');
      ws.slice(2).forEach((w, i) => S.T(200 + i * 140, () => w.classList.add('on')));
    });
  },
});

// 14 · Estudiantes
add({
  theme: '', name: 'students',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_ST)}</div>
      <div class="c" style="${circ(195, 185, 220)}">${v('estudiantes')}</div>
      <div class="t tt rise" data-k="n" style="top:320px;font-size:120px;line-height:1"><span class="hl">0</span></div>
      <div class="t tt rise" data-k="s" style="top:450px;font-size:30px;line-height:1.18">students from 15 schools got their hands on real materials.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(150, () => { b.classList.add('on'); S.stop(burst(b, B_ST, 9, 2300)); });
    S.T(2500, () => {
      b.classList.add('hide'); S.q('.c').classList.add('on');
      const n = S.q('[data-k=n]'); n.classList.add('on'); count(n.firstElementChild, 286, 800);
    });
    S.T(3300, () => S.q('[data-k=s]').classList.add('on'));
  },
});

// 15 · User Dashboard (Aroa, 10-12: madera en el círculo; vídeo centrado, sin sangre, y más largo; vídeo entero en 16:9, sin recorte)
const SLIDE = [['Explore,', 24, 180], ['save,', 96, 240], ['borrow', 56, 300], ['and compare', 110, 360]];
const DASH_MS = 23000; // duración del vídeo del dashboard (catálogo, favoritos y colecciones)
add({
  theme: '', name: 'dashboard',
  html: () => `
    <div class="stage">
      <div class="t tt" data-k="a" style="top:230px;font-size:46px;line-height:1.32">${W('The library now lives')} ${ic(im('wood', 'drift'), '1.3em', 'c1 soft flat')} ${W('online too.')}</div>
      <div class="burst" data-k="vid" style="left:0;top:250px;width:390px;height:219px;background:#fff">${v('dash_h')}</div>
      <div data-k="sl" class="hide">
        ${SLIDE.map(([w, x, y]) => `<div class="sl" style="top:${y + 44}px"></div><div class="slw" style="left:${x}px;top:${y}px"><span>${w}</span></div>`).join('')}
        <div class="t rise" data-k="m" style="top:430px;font-size:26px;line-height:1.18">materials from wherever you work.</div>
      </div>
      <div class="c" style="${circ(270, 130, 130)}">${im('wood', 'drift')}</div>
      <div class="t tt rise" data-k="b" style="top:240px;font-size:26px;line-height:1.18">Explore, save, borrow and compare materials from wherever you work.</div>
      <a class="btn" href="${DASH_URL}" target="_blank" rel="noopener" style="top:540px">Explore the dashboard</a>
    </div>`,
  run(S) {
    const ws = S.qa('[data-k=a] .w'); const vb = S.q('[data-k=vid]'); const vd = vb.querySelector('video');
    vd.loop = false; vd.pause();
    ws.forEach((w, i) => S.T(100 + i * 100 + (i > 3 ? 250 : 0), () => w.classList.add('on')));
    S.T(520, () => S.q('.c1').classList.add('on'));
    S.T(3800, () => { S.q('[data-k=a]').classList.add('hide'); vd.currentTime = 0; vd.play().catch(() => {}); vb.classList.add('on'); });
    const t2 = 3800 + DASH_MS;
    S.T(t2, () => {
      vb.classList.add('hide');
      const sl = S.q('[data-k=sl]'); sl.classList.remove('hide');
      sl.querySelectorAll('.slw').forEach((x, i) => S.T(i * 150, () => x.classList.add('on')));
      S.T(700, () => S.q('[data-k=m]').classList.add('on'));
    });
    S.T(t2 + 4000, () => {
      S.q('[data-k=sl]').classList.add('hide'); S.q('.c').classList.add('on'); S.q('[data-k=b]').classList.add('on');
      S.T(500, () => S.q('.btn').classList.add('on'));
    });
  },
});

// 16 · Agradecimiento (copy provisional)
add({
  theme: '', name: 'thanks',
  html: () => `
    <div class="stage">
      <div class="burst" style="left:58px;top:140px;width:274px;height:380px">${stack(B_TH)}</div>
      <div class="c" style="${circ(195, 190, 220)}">${v('estanteria_th')}<img alt="" style="position:absolute;inset:0;display:none"></div>
      <div class="t tt rise" data-k="s" style="top:350px;font-size:46px;line-height:1.08">Thank you for filling our <span class="hl" data-k="wd">shelves</span>.</div>
    </div>`,
  run(S) {
    const b = S.q('.burst');
    S.T(100, () => { b.classList.add('on'); S.stop(burst(b, B_TH, 9, 2000)); });
    S.T(2100, () => {
      b.classList.add('hide'); const c = S.q('.c'); const cv = c.querySelector('video'); cv.currentTime = 0; cv.play().catch(() => {}); c.classList.add('on');
      S.q('[data-k=s]').classList.add('on');
    });
    S.T(5500, () => {
      S.dark(true); const wd = S.q('[data-k=wd]'); wd.classList.remove('hl'); wd.textContent = 'calendar';
      const ci = S.q('.c img'); ci.src = IMG('ev_hier'); ci.style.display = 'block'; const cv2 = S.q('.c video'); cv2.dataset.hold = 1; cv2.pause();
      S.int(cycle(ci, ['ev_hier', 'ev_rond', 'ev_porce'], 1000));
    });
  },
});

// 17 · Cierre: el regalo (assets de Aroa, 10-12: papel kraft, cordel y lazo amarillos; lienzo 1170×2532 que cubre la pantalla)
add({
  theme: '', name: 'gift', last: true,
  html: () => `
    <div class="layer reveal">
      <div class="stage">
        <div class="t" data-k="m1" style="top:150px;font-size:56px;line-height:1.02">Happy Holidays.</div>
        <div class="t rise" data-k="m2" style="top:260px;font-size:56px;line-height:1.02">See you in 2027.</div>
        <div class="logo" data-k="lg" style="left:18px;top:520px;width:354px;transform:translateY(60px);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .3s">${LOGO_FULL}</div>
      </div>
    </div>
    <div class="gift" data-k="gift">
      <div class="gc" data-k="gc">
        <img class="gp full" data-k="pf" src="media/regalo/papel.jpg" alt="" draggable="false">
        <img class="gp pl" data-k="pl" src="media/regalo/papel_izq.webp" alt="" draggable="false">
        <img class="gp pr" data-k="pr" src="media/regalo/papel_der.webp" alt="" draggable="false">
        <div class="ribbon" data-k="rb">
          <img class="cordel-h" src="media/regalo/cordel_h.webp" alt="" draggable="false">
          <img class="cordel" src="media/regalo/cordel.webp" alt="" draggable="false">
          <img class="knot" data-k="knot" src="media/regalo/bow.webp" alt="" draggable="false">
        </div>
      </div>
    </div>`,
  run(S) {
    const g = { state: 0 }; S.gift = g;
    const knot = S.q('[data-k=knot]');
    // el lienzo del regalo mantiene la proporción de los assets y cubre el marco
    const gc = S.q('[data-k=gc]');
    const lay = () => {
      const W = frame.clientWidth, H = frame.clientHeight, ar = 1170 / 2532;
      const w = Math.max(W, H * ar), h = w / ar;
      Object.assign(gc.style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${(H - h) / 2}px` });
    };
    lay(); addEventListener('resize', lay); S.stop(() => removeEventListener('resize', lay));
    g.split = () => { if (!g.torn) { g.torn = true; S.q('[data-k=pf]').classList.add('gone'); } };
    const nudge = () => { if (g.state === 0 && !g.drag) { knot.classList.remove('nudge'); void knot.offsetWidth; knot.classList.add('nudge'); } };
    // con el lazo fuera, el papel se entreabre un poco para indicar que se rasga hacia los lados
    const tease = () => {
      if (g.state !== 1 || g.drag) return;
      g.split();
      const pl = S.q('[data-k=pl]'), pr = S.q('[data-k=pr]');
      [pl, pr].forEach(x => { x.style.transition = 'transform .35s cubic-bezier(.34,1.56,.64,1)'; });
      pl.style.transform = 'translateX(-10px) rotate(-.4deg)'; pr.style.transform = 'translateX(10px) rotate(.4deg)';
      S.T(450, () => { if (g.state === 1 && !g.drag) pl.style.transform = pr.style.transform = 'none'; });
    };
    S.int(setInterval(() => { nudge(); tease(); }, 4000));
    g.nudge = nudge; g.tease = tease;
  },
});

/* ---------- motor ---------- */
const frame = document.getElementById('frame');
const track = document.getElementById('track');
const bar = document.querySelector('#bar i');
const N = SCREENS.length;
let cur = 0, busy = false;

function fit() {
  const r = frame.getBoundingClientRect();
  frame.style.setProperty('--k', Math.min(r.width / 390, r.height / 720));
}
addEventListener('resize', fit); fit();

SCREENS.forEach((s, i) => {
  const el = document.createElement('section');
  el.className = `s ${s.theme}`; el.dataset.i = i; el.setAttribute('aria-label', `${i + 1} / ${N}`);
  track.appendChild(el); s.el = el; s.fresh = false;
});

function render(i) {
  const s = SCREENS[i]; if (!s) return;
  stopCtx(s);
  s.el.className = `s ${s.theme}`; s.el.style.removeProperty('--open');
  s.el.innerHTML = s.html(); s.fresh = true; s.barColor = s.theme === 'dark' ? 'w' : 'k';
  // la pantalla vecina arranca y para sus vídeos para que el móvil los cargue antes de entrar (iOS no carga un vídeo parado)
  s.el.querySelectorAll('video').forEach(vd => {
    const p = vd.play();
    if (p) p.then(() => { if (!vd.dataset.live) { vd.pause(); vd.currentTime = 0; } }).catch(() => {}); else vd.pause();
  });
  s.el.querySelectorAll('.burst img, .stk img').forEach(im => { if (im.decode) im.decode().catch(() => {}); });
}
function unrender(i) { const s = SCREENS[i]; if (!s) return; stopCtx(s); s.el.innerHTML = ''; s.fresh = false; }
function stopCtx(s) {
  if (!s.ctx) return;
  s.ctx.timers.forEach(clearTimeout); s.ctx.ints.forEach(clearInterval); s.ctx.stops.forEach(f => f()); s.ctx = null;
}
function ctx(s) {
  const c = {
    el: s.el, frame, timers: [], ints: [], stops: [], leaving: false,
    q: sel => s.el.querySelector(sel), qa: sel => [...s.el.querySelectorAll(sel)],
    // cada temporizador guarda su momento (ms desde que empezó la pantalla) para poder completarla de golpe
    t0: performance.now(), pend: new Set(), warping: false, wq: [], vnow: 0, hz: 0,
    T(ms, fn) {
      ms = RM ? Math.min(ms, 30) : ms;
      if (c.warping) { c.wq.push({ at: c.vnow + ms, fn }); c.hz = Math.max(c.hz, c.vnow + ms); return; }
      const r = { at: performance.now() - c.t0 + ms, fn };
      r.id = setTimeout(() => { c.pend.delete(r); fn(); }, ms);
      c.pend.add(r); c.timers.push(r.id);
    },
    // primer toque: ejecuta en orden todo lo que quedaba de la pantalla, sin esperar. Devuelve false si ya había terminado
    finish() {
      if (!c.pend.size) return false;
      const rq = window.requestAnimationFrame;
      c.warping = true; WARP = true; c.vnow = performance.now() - c.t0;
      c.wq = [...c.pend]; c.pend.forEach(r => clearTimeout(r.id)); c.pend.clear();
      c.hz = Math.max(...c.wq.map(r => r.at));
      // los requestAnimationFrame de la secuencia (círculos que crecen) se ordenan como un temporizador de 16 ms
      window.requestAnimationFrame = f => { c.wq.push({ at: c.vnow + 16, fn: f, raf: true }); return 0; };
      let n = 0;
      try {
        while (c.wq.length && n++ < 5000) {
          c.wq.sort((a, b) => a.at - b.at);
          const r = c.wq.shift(); c.vnow = r.at;
          if (r.raf && r.at > c.hz + 100) continue;
          try { r.fn(performance.now()); } catch (err) { console.error(err); }
        }
      } finally { window.requestAnimationFrame = rq; c.warping = false; WARP = false; c.wq = []; }
      return true;
    },
    int(id) { if (id) c.ints.push(id); }, stop(f) { c.stops.push(f); },
    bar(col) { s.barColor = col; if (SCREENS[cur] === s) paintBar(); },
    dark(on) { s.el.classList.toggle('dark', on); c.bar(on ? 'w' : 'k'); },
    go,
  };
  return c;
}
function paintBar() {
  frame.classList.toggle('dark', SCREENS[cur].barColor === 'w');
  bar.style.width = `${(cur / (N - 1)) * 100}%`;
}
function setPos(i, y, anim) {
  const s = SCREENS[i]; if (!s) return;
  s.el.style.transition = anim ? 'transform .5s cubic-bezier(.2,.8,.2,1)' : 'none';
  s.el.style.transform = `translate3d(0,${y}px,0)`;
}
function layout(dy = 0, anim = false) {
  const H = frame.clientHeight;
  SCREENS.forEach((s, i) => {
    const near = Math.abs(i - cur) <= 1, was = s.el.classList.contains('vis');
    s.el.classList.toggle('vis', near);
    // una pantalla que acaba de entrar en el trío se coloca sin animar; si no, cruza la vista desde su última posición
    if (near) setPos(i, (i - cur) * H + dy, anim && was);
  });
}
function enter(i) {
  const s = SCREENS[i];
  if (!s.fresh) render(i);
  s.fresh = false;
  s.ctx = ctx(s);
  s.el.style.setProperty('--open', 0);
  s.el.querySelectorAll('video').forEach(vd => { vd.dataset.live = 1; vd.currentTime = 0; vd.play().catch(() => {}); });
  paintBar();
  [i + 1, i + 2].forEach(j => { const n = SCREENS[j]; if (n && PRE[n.name]) preload(PRE[n.name]); });
  s.run(s.ctx);
}
function go(n) {
  if (n < 0 || n >= N || n === cur || busy) { layout(0, true); return; }
  busy = true;
  const prev = cur; const ps = SCREENS[prev];
  // el texto que sale abre su espaciado y el que entra lo cierra
  ps.el.classList.add('opening'); ps.el.style.setProperty('--open', 1);
  if (!SCREENS[n].fresh && !SCREENS[n].el.innerHTML) render(n);
  const ns = SCREENS[n]; ns.el.classList.add('opening'); ns.el.style.setProperty('--open', 1);
  cur = n;
  [n - 1, n, n + 1].forEach(i => { if (i >= 0 && i < N && i !== prev && i !== n && !SCREENS[i].fresh) render(i); });
  layout(0, true);
  requestAnimationFrame(() => { ns.el.style.setProperty('--open', 0); });
  enter(n);
  setTimeout(() => {
    stopCtx(ps); ps.el.querySelectorAll('video').forEach(vd => { delete vd.dataset.live; vd.pause(); });
    SCREENS.forEach((s, i) => { if (Math.abs(i - cur) > 1 && s.el.innerHTML) unrender(i); });
    if (Math.abs(prev - cur) === 1) render(prev); // queda lista para volver
    layout(0, false);
    ps.el.classList.remove('opening'); ns.el.classList.remove('opening');
    busy = false;
  }, 520);
}
const next = () => go(cur + 1);
const prevS = () => go(cur - 1);

/* gestos */
let P = null;
frame.addEventListener('pointerdown', e => {
  // con ahorro de energía iOS no reproduce solo: el primer toque arranca los vídeos de la pantalla actual
  SCREENS[cur].el.querySelectorAll('video').forEach(vd => { if (vd.paused && vd.loop && !vd.dataset.hold && vd.dataset.live) vd.play().catch(() => {}); });
  if (busy) return;
  if (e.target.closest('a,.btn')) return;
  const s = SCREENS[cur];
  P = { x: e.clientX, y: e.clientY, t: performance.now(), axis: null, id: e.pointerId,
    knot: !!(s.name === 'gift' && s.ctx && s.ctx.gift && s.ctx.gift.state === 0 && e.target.closest('[data-k=knot]')) };
  frame.setPointerCapture(e.pointerId);
});
frame.addEventListener('pointermove', e => {
  if (!P || e.pointerId !== P.id) return;
  const dx = e.clientX - P.x, dy = e.clientY - P.y;
  if (!P.axis && Math.hypot(dx, dy) > 8) P.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
  const s = SCREENS[cur];
  if (s.name === 'gift' && s.ctx && s.ctx.gift) { if (giftMove(s, P, dx, dy)) return; }
  if (P.axis !== 'y') return;
  let d = dy; if ((cur === 0 && d > 0) || (cur === N - 1 && d < 0)) d *= 0.25;
  const H = frame.clientHeight; layout(d, false);
  const o = Math.min(1, Math.abs(d) / (H * 0.5));
  s.el.style.setProperty('--open', o);
  const ni = d < 0 ? cur + 1 : cur - 1; if (SCREENS[ni]) SCREENS[ni].el.style.setProperty('--open', 1 - o);
});
const endP = e => {
  if (!P || e.pointerId !== P.id) return;
  const p = P; P = null;
  const dx = e.clientX - p.x, dy = e.clientY - p.y, dt = performance.now() - p.t;
  const s = SCREENS[cur];
  // toque en el tercio izquierdo: vuelve a la pantalla anterior, como en las stories
  if (!p.axis && dt < 400 && cur > 0 && !p.knot) {
    const fr = frame.getBoundingClientRect();
    if (p.x - fr.left < fr.width * 0.3) { prevS(); return; }
  }
  if (s.name === 'gift' && s.ctx && s.ctx.gift && giftEnd(s, p, dx, dy, dt)) return;
  const H = frame.clientHeight;
  if (!p.axis && dt < 400) { // toque
    if (s.tap && s.ctx && s.tap(s.ctx)) return;
    if (cur > 0 && !s.last && s.ctx && s.ctx.finish()) return; // primer toque: completa la pantalla
    if (!s.last) next();
    return;
  }
  if (p.axis === 'y') {
    const fast = Math.abs(dy) / dt > 0.5;
    s.el.classList.add('opening');
    if ((dy < -H * 0.18 || (fast && dy < -30)) && cur < N - 1) next();
    else if ((dy > H * 0.18 || (fast && dy > 30)) && cur > 0) prevS();
    else { layout(0, true); s.el.style.setProperty('--open', 0); setTimeout(() => s.el.classList.remove('opening'), 500); }
  }
};
frame.addEventListener('pointerup', endP);
frame.addEventListener('pointercancel', endP);

let wheelLock = 0;
addEventListener('wheel', e => {
  const now = performance.now(); if (now < wheelLock || Math.abs(e.deltaY) < 25) return;
  wheelLock = now + 800; e.deltaY > 0 ? (SCREENS[cur].last ? 0 : next()) : prevS();
}, { passive: true });
addEventListener('keydown', e => {
  if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); const s = SCREENS[cur]; if (s.tap && s.ctx && s.tap(s.ctx)) return; if (s.last) giftOpenNow(s); else if (!(cur > 0 && s.ctx && s.ctx.finish())) next(); }
  if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); prevS(); }
});

/* regalo */
function giftMove(s, p, dx, dy) {
  const g = s.ctx.gift;
  if (g.state === 0 && p.knot) {
    g.drag = true; s.ctx.q('[data-k=rb]').style.transition = 'none';
    s.ctx.q('[data-k=rb]').style.transform = `translate(${dx}px,${Math.max(0, dy)}px) rotate(${dx / 30}deg)`; return true;
  }
  if (g.state === 1 && p.axis === 'x') {
    g.split(); g.drag = true; const a = Math.abs(dx); const pl = s.ctx.q('[data-k=pl]'), pr = s.ctx.q('[data-k=pr]');
    [pl, pr].forEach(x => { x.style.transition = 'none'; });
    pl.style.transform = `translateX(${-a}px) rotate(${-a / 40}deg)`; pr.style.transform = `translateX(${a}px) rotate(${a / 40}deg)`;
    return true;
  }
  if (g.state === 0 && p.axis === 'y' && !p.knot) return false;
  return g.state === 1 && p.axis === 'x';
}
function giftEnd(s, p, dx, dy, dt) {
  const g = s.ctx.gift; const H = frame.clientHeight, Wd = frame.clientWidth;
  if (RM && g.state < 2 && !p.axis) { giftOpenNow(s); return true; }
  if (g.state === 0 && p.knot) {
    g.drag = false; const rb = s.ctx.q('[data-k=rb]'); rb.style.transition = 'transform .5s cubic-bezier(.34,1.3,.64,1)';
    if (!p.axis) { g.nudge(); return true; }
    const far = Math.hypot(dx, Math.max(0, dy));
    if (far > H * 0.2) {
      const k = (H * 1.3) / far; rb.style.transition = 'transform .6s cubic-bezier(.4,0,.6,1)';
      rb.style.transform = `translate(${dx * k}px,${Math.max(0, dy) * k}px) rotate(${dx / 10}deg)`; g.state = 1; s.ctx.T(900, () => g.tease());
    } else rb.style.transform = 'none';
    return true;
  }
  if (g.state === 1 && p.axis === 'x') {
    g.drag = false; const pl = s.ctx.q('[data-k=pl]'), pr = s.ctx.q('[data-k=pr]');
    [pl, pr].forEach(x => { x.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; });
    if (Math.abs(dx) > Wd * 0.2) openReveal(s); else { pl.style.transform = pr.style.transform = 'none'; }
    return true;
  }
  if (g.state < 2 && !p.axis) { if (g.state === 0) g.nudge(); return true; }
  return false;
}
function giftOpenNow(s) {
  if (!s.ctx || !s.ctx.gift || s.ctx.gift.state === 2) return;
  s.ctx.q('[data-k=rb]').style.transform = `translateY(${frame.clientHeight * 1.2}px)`;
  openReveal(s);
}
function openReveal(s) {
  const g = s.ctx.gift; g.split(); g.state = 2; const Wd = frame.clientWidth;
  s.ctx.q('[data-k=pl]').style.transform = `translateX(${-Wd}px) rotate(-8deg)`;
  s.ctx.q('[data-k=pr]').style.transform = `translateX(${Wd}px) rotate(8deg)`;
  s.ctx.bar('k');
  s.ctx.T(600, () => { s.ctx.q('[data-k=gift]').classList.add('hide'); });
  s.ctx.T(1500, () => s.ctx.q('[data-k=m2]').classList.add('on'));
  s.ctx.T(2000, () => { const lg = s.ctx.q('[data-k=lg]'); lg.style.transform = 'none'; lg.style.opacity = 1; });
}

/* arranque */
render(0); render(1);
layout(0, false);
enter(0);
document.fonts && document.fonts.ready.then(fit);
})();
