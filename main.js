/* Monta as seções a partir de dados.js e cuida das interações e animações. */

const ICON = {
  play:'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M5 11h10.2l-4.6-4.6L12 5l7 7-7 7-1.4-1.4 4.6-4.6H5z"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.07 3.3.15 4.8 1.7 4.95 4.95.06 1.2.07 1.6.07 4.78s0 3.6-.07 4.78c-.15 3.25-1.65 4.8-4.95 4.95-1.2.06-1.6.07-4.8.07s-3.6 0-4.8-.07c-3.3-.15-4.8-1.7-4.95-4.95C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.78C2.42 3.97 3.92 2.42 7.2 2.27 8.4 2.2 8.8 2.2 12 2.2zm0 3.2A6.6 6.6 0 1 0 18.6 12 6.6 6.6 0 0 0 12 5.4zm0 10.9A4.3 4.3 0 1 1 16.3 12 4.3 4.3 0 0 1 12 16.3zm6.85-11.1a1.54 1.54 0 1 0 1.54 1.54 1.54 1.54 0 0 0-1.54-1.54z"/></svg>',
  yt:'<svg viewBox="0 0 24 24"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 4.9 12 4.9 12 4.9s-7 0-8.9.5A3 3 0 0 0 1 7.5 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.5a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.5 31 31 0 0 0-.5-4.5zM9.8 15.3V8.7l5.7 3.3z"/></svg>',
};
const VIDEOS_VISIBLE = 6;
const SHORTS_VISIBLE = 4;
const ytWatch = id => `https://www.youtube.com/watch?v=${id}`;
const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover:hover)').matches;
const motion = !reduce && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
if (motion) gsap.registerPlugin(ScrollTrigger);

/* ---------- fotos da seção Sobre (vêm do dados.js) ---------- */
if (typeof fotosSobre !== 'undefined') document.querySelectorAll('#story .bp').forEach((fig, i) => {
  const f = fotosSobre[i];
  if (!f) return;
  if (f.foto) fig.querySelector('img').src = f.foto;
  if (f.data) fig.querySelector('figcaption').textContent = f.data;
});

/* ---------- som (sempre começa desligado; tudo sintetizado, sem arquivos) ---------- */
const sfx = (() => {
  let ctx = null, on = false, noiseBuf = null, glitchBuf = null, hoverBuf = null, clickBuf = null;
  const GLITCH_PARTS = [0, 1.79, 3.95, 5.78, 9.78]; // início de cada variação dentro de sons/glitch.mp3
  const ensure = () => {
    if (!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      const n = Math.floor(ctx.sampleRate * .4);
      noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // o som de falha é um arquivo, baixado só quando o som é ligado
      const load = (src, set) => fetch(src).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b, set, () => {})).catch(() => {});
      load('sons/glitch.mp3', buf => { glitchBuf = buf; });
      load('sons/hover.mp3', buf => { hoverBuf = buf; });
      load('sons/click.mp3', buf => { clickBuf = buf; });
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  };
  const tone = (f, dur, vol, type, f2) => {
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
  };
  const noise = (dur, vol, freq, q) => {
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); s.stop(t + dur + .02);
  };
  const sample = (buf, vol) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(ctx.destination); s.start(); };
  const sounds = {
    hover:  () => hoverBuf ? sample(hoverBuf, .55) : tone(2200, .035, .022, 'triangle'),
    click:  () => clickBuf ? sample(clickBuf, .32) : tone(520, .09, .06, 'sine', 180),
    // easter egg do crédito do desenvolvedor: quatro notas subindo
    egg:    () => [1047, 1319, 1568, 2093].forEach((f, k) => setTimeout(() => tone(f, k === 3 ? .32 : .12, .05, 'triangle'), k * 75)),
    // falha digital: um trecho curto e aleatório do arquivo de som
    glitch: () => {
      if (!glitchBuf) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), dur = .26 + Math.random() * .16;
      const start = Math.min(glitchBuf.duration - dur, GLITCH_PARTS[Math.floor(Math.random() * GLITCH_PARTS.length)] + Math.random() * .9);
      s.buffer = glitchBuf;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .012);
      g.gain.setValueAtTime(.09, t + dur - .06); g.gain.linearRampToValueAtTime(.0001, t + dur);
      s.connect(g); g.connect(ctx.destination); s.start(t, start, dur + .02);
    },
  };
  const play = name => { if (on && ensure() && sounds[name]) sounds[name](); };
  return {play, toggle(){ on = !on; if (on){ ensure(); play('click'); } return on; }};
})();
(() => {
  const btn = $('sndBtn');
  if (!btn) return;
  btn.addEventListener('click', () => { const on = sfx.toggle(); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Desligar som' : 'Ligar som'); });
  const hit = t => t && t.closest && t.closest('a,button');
  document.addEventListener('pointerover', e => { const a = hit(e.target); if (a && a !== hit(e.relatedTarget)) sfx.play('hover'); });
  document.addEventListener('click', e => { const a = hit(e.target); if (a && a !== btn) sfx.play(a.classList.contains('dev-credit') ? 'egg' : 'click'); });
})();

/* ---------- cursor próprio (só com mouse) ---------- */
(() => {
  if (!canHover || reduce || !matchMedia('(pointer:fine)').matches) return;
  const el = document.createElement('div'); el.className = 'cur'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>';
  document.body.append(el);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false, mode = '';
  const tick = () => {
    x += (tx - x) * .3; y += (ty - y) * .3;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .1 ? requestAnimationFrame(tick) : 0;
  };
  const VIDEO = '.vcard,.short-card,.feature a,.fcard';
  const state = t => {
    let next = '';
    if (t && t.closest){
      if (t.closest('iframe')) next = 'out';
      else {
        if (t.closest(VIDEO)) next = 'video';
        else if (t.closest('a,button,[role="button"],.gal-dots i,.wa-bubble')) next = 'link';
      }
    }
    if (next === mode) return;
    if (mode) el.classList.remove(mode);
    if (next) el.classList.add(next);
    mode = next;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!shown){ shown = true; x = tx; y = ty; document.documentElement.classList.add('has-cur'); }
    state(e.target);
    if (!raf) raf = requestAnimationFrame(tick);
  }, {passive:true});
  addEventListener('pointerover', e => { if (e.pointerType === 'mouse') state(e.target); }, {passive:true});
  addEventListener('pointerdown', () => el.classList.add('down'));
  addEventListener('pointerup', () => el.classList.remove('down'));
  document.documentElement.addEventListener('mouseleave', () => state({closest:s => s === 'iframe'}));
})();

/* ---------- templates ---------- */
const vcard = (v, i = 0) => `
  <a class="vcard${i >= VIDEOS_VISIBLE ? ' v-extra' : ''}" href="${ytWatch(v.id)}" target="_blank" rel="noopener" aria-label="Assistir ${v.title} no YouTube">
    <span class="vthumb"><span class="vthumb-in"><img data-yt="${v.id}" loading="lazy" alt=""><span class="play">${ICON.play}</span></span><span class="vtag label">${v.tag} ↗</span></span>
    <span class="vttl">${v.title}</span>
  </a>`;

// Favorito com "video" toca aqui mesmo (vídeo ainda não postado); os outros abrem o Instagram.
const favCard = (f, i, all) => {
  const local = !!f.video;
  const k = i - (all.length - 1) / 2;
  const attrs = local
    ? `href="${f.video}" data-video="${f.video}" data-poster="${f.thumb}" aria-label="Assistir ${f.title}"`
    : `href="${f.url}" target="_blank" rel="noopener" aria-label="Assistir ${f.title} no Instagram"`;
  return `
  <a class="fcard${local ? ' js-video' : ''}" style="--i:${k};--a:${Math.abs(k)};--n:${i}" ${attrs}>
    <img src="${f.thumb}" alt="" loading="lazy">
    <span class="fcard-src label">${local ? `${ICON.play} Vídeo` : `${ICON.ig} Instagram`}</span>
    <span class="fcard-meta"><b>${f.title}</b><span class="label">${f.sub}</span></span>
  </a>`;
};

// Grandes participações: convidada abre o vídeo no YouTube; criador fixo leva ao bloco dele em Trabalhos.
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const P_H = [54, 40, 62, 44, 58, 38, 50], P_Y = [16, 40, 12, 36, 20, 44, 24]; // altura e deslocamento (em % da tela) de cada cartão
const pCard = (p, i) => {
  const fixo = !p.id;
  const attrs = fixo
    ? `href="${p.link}" aria-label="Ver os trabalhos com ${p.name}"`
    : `href="${ytWatch(p.id)}" target="_blank" rel="noopener" aria-label="Assistir ao vídeo com ${p.name} no YouTube"`;
  return `
  <a class="pcard" style="--h:${P_H[i % P_H.length]};--y:${P_Y[i % P_Y.length]}" ${attrs}>
    <span class="pcard-top label"><span>${fixo ? 'Cliente fixo' : 'Participação'}</span><span>${p.info}</span></span>
    <span class="pcard-ph"><img src="${p.photo}" alt="${p.name}" loading="lazy" width="450" height="600"><span class="pcard-go">${fixo ? ICON.arrow : ICON.play}</span></span>
    <span class="pcard-name d">${p.name}</span>
  </a>`;
};

const influencerRow = p => {
  const big = (participacoes.find(x => x.name === p.name) || {}).photo || p.photo;
  const [first, ...rest] = p.name.split(' ');
  return `
  <a class="irow" href="${p.instagram}" target="_blank" rel="noopener">
    <span class="i-ph">${big ? `<img src="${big}" alt="" loading="lazy">` : `<span class="d">${p.mono}</span>`}</span>
    <span class="i-name d"><span>${first}</span>${rest.length ? `<span>${rest.join(' ')}</span>` : ''}</span>
    <span class="i-desc">${p.desc}<span class="label">${p.handle}</span></span>
    <span class="i-stats">${p.stats.map(s => `<span><b>${s.n}</b><span class="label">${s.l}</span></span>`).join('')}</span>
  </a>`;
};

// Link e ícone de cada vídeo curto: YouTube ("id"), Instagram ("url") ou arquivo próprio ("video", toca no site).
function shortLink(s){
  if (s.video) return {attrs:`href="${s.video}" data-video="${s.video}" data-poster="${s.thumb}" aria-label="Assistir ${s.title}"`, cls:' js-video', icon:ICON.play};
  if (s.url)   return {attrs:`href="${s.url}" target="_blank" rel="noopener" aria-label="Assistir ${s.title} no Instagram"`, cls:'', icon:ICON.ig};
  return {attrs:`href="${ytWatch(s.id)}" target="_blank" rel="noopener" aria-label="Assistir ${s.title} no YouTube"`, cls:'', icon:ICON.yt};
}

const toggleBtn = (more, icon) => `<button class="btn-more js-toggle" type="button" aria-expanded="false" data-more="${more}">${icon} <span class="lbl">${more}</span></button>`;

function videosBlock(list){
  if (!list.length) return '';
  const row = list.length > VIDEOS_VISIBLE ? `<div class="more-row">${toggleBtn(`Ver todos os ${list.length} vídeos`, ICON.yt)}</div>` : '';
  return `<div class="tgl"><div class="vgrid">${list.map(vcard).join('')}</div>${row}</div>`;
}

function shortsBlock(list, channel){
  if (!list || !list.length) return '';
  const cards = list.map((s, i) => {
    const l = shortLink(s);
    const img = s.thumb ? `src="${s.thumb}"` : `data-yt="${s.id}"`;
    return `
    <a class="short-card${i >= SHORTS_VISIBLE ? ' short-extra' : ''}${l.cls}" ${l.attrs}>
      <img ${img} loading="lazy" alt="">
      <span class="short-tag label">${l.icon} Vertical</span><span class="play">${ICON.play}</span>
      <span class="short-t">${s.title}</span>
    </a>`;
  }).join('');
  const toggle = list.length > SHORTS_VISIBLE ? toggleBtn('Ver mais vídeos curtos', ICON.play) : '';
  const ig = channel && channel.includes('instagram.com');
  const channelBtn = channel ? `<a class="btn-more" href="${channel}" target="_blank" rel="noopener">${ig ? ICON.ig : ICON.yt} ${ig ? 'Ver no Instagram' : 'Ver no canal'}</a>` : '';
  const row = (toggle || channelBtn) ? `<div class="more-row">${toggle}${channelBtn}</div>` : '';
  return `<span class="sub-title label">Reels, TikTok e Shorts</span><div class="tgl"><div class="vstrip">${cards}</div>${row}</div>`;
}

// Ensaios de fotos: cada um vira um monte de fotos empilhadas que abre no visualizador.
const ENSAIOS = [];
function photosBlock(list){
  if (!list || !list.length) return '';
  const stacks = list.map(e => {
    const i = ENSAIOS.push(e) - 1;
    const layers = e.fotos.slice(0, 3).map((f, k) => `<img class="stk-l stk-${k}" src="${f.p}" alt="" loading="lazy" draggable="false">`).reverse().join('');
    const n = e.fotos.length;
    return `
    <button class="stack${n < 2 ? ' stk-one' : ''}" data-ensaio="${i}" aria-label="Abrir o ensaio ${e.title} (${n} ${n > 1 ? 'fotos' : 'foto'})">
      <span class="stk-pile">${layers}<span class="stk-glare"></span>
        <span class="stk-tag">${n > 1 ? `${n} FOTOS` : 'ENSAIO'}</span></span>
      <span class="stk-meta"><span class="t">${e.title}</span><span class="s">${e.sub || ''}</span></span>
    </button>`;
  }).join('');
  return `<span class="sub-title label">Fotografia</span><div class="stacks">${stacks}</div>`;
}

const clientBlock = (c, i, all) => {
  const total = c.videos.length || (c.shorts || []).length; // vídeos longos; sem eles, conta os curtos
  const nFotos = (c.fotos || []).length;
  const count = `${pad2(total)} vídeos${nFotos ? ` · ${pad2(nFotos)} ${nFotos > 1 ? 'ensaios' : 'ensaio'}` : ''}`;
  const [first, ...rest] = c.name.split(' ');
  return `
  <div class="client" id="cliente-${slug(c.name)}">
    <div class="c-side">
      <span class="label">${pad2(i + 1)} / ${pad2(all.length)}</span>
      <h3 class="d"><span>${first}</span>${rest.length ? `<span>${rest.join(' ')}</span>` : ''}</h3>
      <span class="label">${c.role} · ${count}</span>
    </div>
    <div class="c-main">${videosBlock(c.videos)}${shortsBlock(c.shorts, c.shortsChannel)}${photosBlock(c.fotos)}</div>
  </div>`;
};

/* ---------- render ---------- */
$('pGrid').insertAdjacentHTML('beforeend', participacoes.map(pCard).join('') + `
  <div class="ht-end"><span class="label mute">E tem mais</span><span class="d">Todos os<br>trabalhos</span>
    <a class="btn roll" href="#trabalhos"><span data-t="Ver trabalhos">Ver trabalhos</span></a></div>`);
// Crédito das fotos de licença livre (exigido pela licença).
const creditos = participacoes.filter(p => p.credito);
$('pCredits').innerHTML = creditos.length ? 'Fotos: ' + creditos.map(p =>
  `${p.name} por <a href="${p.credito.url}" target="_blank" rel="noopener">${p.credito.autor}</a> (${p.credito.licenca})`).join(' · ') + ', via Wikimedia Commons, recortadas.' : '';
$('favs').innerHTML = favoritos.map(favCard).join('');
$('infl').innerHTML = influencers.map(influencerRow).join('');
$('clients').innerHTML = clients.map(clientBlock).join('');
$('feature').innerHTML = `
  <a href="${ytWatch(feature.id)}" target="_blank" rel="noopener" aria-label="Assistir ${feature.title} no YouTube">
    <img data-yt="${feature.id}" alt=""><span class="play">${ICON.play}</span>
  </a>
  <div class="feature-cap"><span class="d">${feature.title}</span><span class="label">${feature.sub}</span></div>`;
$('autorais-grid').innerHTML = autorais.map(v => vcard(v)).join('');
if (favoritos[0]){ $('tagTitle').textContent = favoritos[0].title; $('tagSub').textContent = favoritos[0].sub; }

// Botões "roll": cada letra vira uma coluna que sobe e é trocada pela cópia de baixo.
document.querySelectorAll('.roll [data-t]').forEach(el => {
  const t = el.dataset.t;
  el.classList.add('roll-t');
  el.closest('.roll').setAttribute('aria-label', t);
  el.innerHTML = [...t].map((ch, i) => `<span class="c" style="--k:${i}" data-c="${ch}" aria-hidden="true">${ch}</span>`).join('');
});

// Capas do YouTube: os cartões usam a capa média (640px), só o destaque usa a grande.
// Se o tamanho pedido não existir (o YouTube devolve um cinza de 120px), cai para a "hq", que sempre existe.
document.querySelectorAll('img[data-yt]').forEach(img => {
  const id = img.dataset.yt, big = !!img.closest('.feature');
  const fallback = () => { img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
  img.addEventListener('error', fallback, {once:true});
  img.addEventListener('load', () => { if (img.naturalWidth <= 120) fallback(); });
  img.src = `https://i.ytimg.com/vi/${id}/${big ? 'maxresdefault' : 'sddefault'}.jpg`;
});

/* ---------- Ver mais / menos ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('.js-toggle');
  if (!btn) return;
  const block = btn.closest('.tgl');
  const open = block.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('.lbl').textContent = open ? 'Ver menos' : btn.dataset.more;
  if (!open) block.scrollIntoView({behavior:'auto', block:'nearest'});
  if (motion) ScrollTrigger.refresh();
});

/* ---------- prévia ao passar o mouse: o vídeo começa a tocar mudo dentro da capa ---------- */
if (canHover && !reduce){
  const SEL = '.vcard, .short-card, .fcard, .feature a';
  let timer = 0, live = null;
  const stop = () => {
    clearTimeout(timer);
    if (!live) return;
    live.card.classList.remove('pv-live');
    live.els.forEach(el => el.remove());
    live = null;
  };
  const start = card => {
    const host = card.querySelector('.vthumb-in') || card;
    const yt = card.querySelector('img[data-yt]'), file = card.dataset.video;
    let media;
    if (file){
      media = document.createElement('video');
      // arquivo leve só para a prévia (mesmo nome + "-previa"); se não existir, usa o vídeo inteiro
      media.addEventListener('error', () => { if (media.src.includes('-previa')) media.src = file; }, {once:true});
      Object.assign(media, {src:file.replace(/(-web)?\.mp4$/, '-previa.mp4'), muted:true, loop:true, playsInline:true, autoplay:true});
      media.addEventListener('playing', () => media.classList.add('on'), {once:true});
    } else if (yt){
      media = document.createElement('iframe');
      media.allow = 'autoplay; encrypted-media';
      media.tabIndex = -1;
      media.title = '';
      media.src = `https://www.youtube-nocookie.com/embed/${yt.dataset.yt}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&start=12`;
      media.addEventListener('load', () => setTimeout(() => media.classList.add('on'), 900), {once:true});
    } else return;
    media.className = 'pv';
    media.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('i'); bar.className = 'pv-bar';
    host.append(media, bar);
    live = {card, els:[media, bar]};
    requestAnimationFrame(() => card.classList.add('pv-live'));
  };
  document.addEventListener('pointerover', e => {
    const card = e.target.closest && e.target.closest(SEL);
    if (!card || (live && live.card === card) || card.contains(e.relatedTarget)) return;
    stop();
    timer = setTimeout(() => start(card), 420);
  });
  document.addEventListener('pointerout', e => {
    const card = e.target.closest && e.target.closest(SEL);
    if (card && !card.contains(e.relatedTarget)) stop();
  });
  addEventListener('scroll', () => { if (live) stop(); }, {passive:true});
}

/* ---------- player de vídeo próprio ---------- */
const vbox = document.createElement('div');
vbox.className = 'vbox';
vbox.innerHTML = '<button class="vbox-close" aria-label="Fechar vídeo">×</button><video controls playsinline preload="none"></video>';
document.body.appendChild(vbox);
const vboxVideo = vbox.querySelector('video');
const closeVideo = () => { vboxVideo.pause(); vboxVideo.removeAttribute('src'); vboxVideo.load(); vbox.classList.remove('open'); document.body.classList.remove('menu-open'); };
document.addEventListener('click', e => {
  const card = e.target.closest('.js-video');
  if (!card) return;
  e.preventDefault();
  vboxVideo.poster = card.dataset.poster;
  vboxVideo.src = card.dataset.video;
  vbox.classList.add('open');
  document.body.classList.add('menu-open');
  vboxVideo.play().catch(() => {});
});
vbox.addEventListener('click', e => { if (e.target === vbox || e.target.closest('.vbox-close')) closeVideo(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && vbox.classList.contains('open')) closeVideo(); });

/* ---------- ensaios: monte de fotos + visualizador ---------- */
(() => {
  const EASE = 'cubic-bezier(.2,.8,.2,1)';

  // PC: o monte se abre em leque (CSS) e inclina seguindo o mouse.
  if (canHover && !reduce){
    document.addEventListener('pointermove', e => {
      const st = e.target.closest && e.target.closest('.stack');
      if (!st) return;
      const r = st.querySelector('.stk-pile').getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      st.style.setProperty('--ry', (px * 16).toFixed(2) + 'deg');
      st.style.setProperty('--rx', (-py * 16).toFixed(2) + 'deg');
      st.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%');
      st.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
    });
    document.addEventListener('pointerout', e => {
      const st = e.target.closest && e.target.closest('.stack');
      if (st && !st.contains(e.relatedTarget)){ st.style.setProperty('--ry', '0deg'); st.style.setProperty('--rx', '0deg'); }
    });
  }

  // Visualizador
  const box = document.createElement('div');
  box.className = 'gal';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <div class="gal-bg"></div>
    <div class="gal-top"><div class="gal-ttl"><b></b><span></span></div><div class="gal-count"></div>
      <a class="gal-ig btn-more" target="_blank" rel="noopener">${ICON.ig} Ver no Instagram</a>
      <button class="gal-close" aria-label="Fechar">×</button></div>
    <div class="gal-track" data-lenis-prevent></div>
    <button class="gal-nav gal-prev" aria-label="Foto anterior">‹</button>
    <button class="gal-nav gal-next" aria-label="Próxima foto">›</button>
    <div class="gal-dots"></div>`;
  document.body.appendChild(box);
  const track = box.querySelector('.gal-track'), dots = box.querySelector('.gal-dots');
  let cur = null, idx = 0, fromStack = null;

  const slideImg = i => track.children[i] && track.children[i].querySelector('img');
  const load = i => { const im = slideImg(i); if (im && !im.getAttribute('src')) im.src = im.dataset.src; };
  const setIdx = i => {
    idx = Math.max(0, Math.min(cur.fotos.length - 1, i));
    [idx - 1, idx, idx + 1].forEach(load);
    box.querySelector('.gal-count').textContent = cur.fotos.length > 1 ? `${idx + 1} / ${cur.fotos.length}` : '';
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === idx));
    box.classList.toggle('first', idx === 0);
    box.classList.toggle('last', idx === cur.fotos.length - 1);
  };
  const goTo = (i, smooth = true) => {
    i = Math.max(0, Math.min(cur.fotos.length - 1, i));
    track.scrollTo({left: i * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto'});
    setIdx(i);
  };

  // Uma cópia da foto "voa" entre o monte e o visualizador (técnica FLIP).
  function ghost(src, at){
    const g = document.createElement('img');
    g.className = 'gal-ghost'; g.src = src; g.alt = '';
    Object.assign(g.style, {left: at.left + 'px', top: at.top + 'px', width: at.width + 'px', height: at.height + 'px'});
    document.body.appendChild(g);
    return g;
  }
  const delta = (a, b) => `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;
  const fitRect = (w, h) => { // onde a foto fica no visualizador (contain)
    const r = track.getBoundingClientRect();
    const k = Math.min(r.width * .92 / w, r.height * .9 / h);
    const W = w * k, H = h * k;
    return {left: r.left + (r.width - W) / 2, top: r.top + (r.height - H) / 2, width: W, height: H};
  };

  function open(i, stack){
    cur = ENSAIOS[i]; fromStack = stack;
    box.querySelector('.gal-ttl b').textContent = cur.title;
    box.querySelector('.gal-ttl span').textContent = cur.sub || '';
    const ig = box.querySelector('.gal-ig');
    ig.style.display = cur.url ? '' : 'none'; if (cur.url) ig.href = cur.url;
    track.innerHTML = cur.fotos.map((f, k) => `<div class="gal-slide"><img data-src="${f.g}" alt="${cur.title}, foto ${k + 1}" draggable="false"></div>`).join('');
    dots.innerHTML = cur.fotos.length > 1 ? cur.fotos.map(() => '<i></i>').join('') : '';
    box.classList.toggle('single', cur.fotos.length < 2);
    document.body.classList.add('menu-open');
    box.style.setProperty('--drag', '0px');
    box.classList.add('open');
    track.scrollLeft = 0; setIdx(0);
    if (reduce) return;
    const top = stack.querySelector('.stk-0');
    const from = top.getBoundingClientRect();
    const to = fitRect(top.naturalWidth || 2, top.naturalHeight || 3);
    box.classList.add('entering');
    stack.classList.add('opening');
    const g = ghost(top.src, to);
    g.animate([{transform: delta(from, to)}, {transform: 'none'}],
      {duration: 640, easing: EASE}).onfinish = () => {
        box.classList.remove('entering');
        requestAnimationFrame(() => g.remove());
      };
  }

  function close(){
    if (!cur) return;
    const im = slideImg(idx);
    const done = () => {
      box.classList.remove('open', 'leaving');
      document.body.classList.remove('menu-open');
      fromStack && fromStack.classList.remove('opening');
      cur = null;
    };
    if (reduce || !im || !im.complete || !im.naturalWidth || !fromStack){ done(); return; }
    const from = im.getBoundingClientRect();
    const to = fromStack.querySelector('.stk-0').getBoundingClientRect();
    const g = ghost(im.src, from);
    box.classList.add('leaving');
    g.animate([{transform: 'none'}, {transform: delta(to, from)}],
      {duration: 520, easing: EASE}).onfinish = () => { done(); requestAnimationFrame(() => g.remove()); };
  }

  document.addEventListener('click', e => {
    const st = e.target.closest('.stack');
    if (st){ e.preventDefault(); open(+st.dataset.ensaio, st); }
  });
  box.querySelector('.gal-close').onclick = close;
  box.querySelector('.gal-bg').onclick = close;
  box.querySelector('.gal-prev').onclick = () => goTo(idx - 1);
  box.querySelector('.gal-next').onclick = () => goTo(idx + 1);
  dots.addEventListener('click', e => { const k = [...dots.children].indexOf(e.target); if (k >= 0) goTo(k); });
  track.addEventListener('click', e => { if (e.target.classList.contains('gal-slide')) close(); });
  let scrollT;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollT);
    scrollT = setTimeout(() => cur && setIdx(Math.round(track.scrollLeft / track.clientWidth)), 70);
  }, {passive:true});
  document.addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') goTo(idx + 1);
    if (e.key === 'ArrowLeft') goTo(idx - 1);
  });
  addEventListener('resize', () => { if (cur) goTo(idx, false); });

  // Celular: arrastar para baixo fecha; para os lados, passa as fotos (rolagem nativa).
  let y0 = null, x0 = 0, dragging = false;
  track.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dragging = false; }, {passive:true});
  track.addEventListener('touchmove', e => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
    if (!dragging && dy > 12 && dy > Math.abs(dx) * 1.3){ dragging = true; box.classList.add('dragging'); }
    if (dragging){ box.style.setProperty('--drag', Math.max(0, dy) + 'px'); box.style.setProperty('--dragk', Math.min(1, Math.max(0, dy) / 500).toFixed(3)); }
  }, {passive:true});
  track.addEventListener('touchend', () => {
    if (dragging){
      box.classList.remove('dragging');
      const d = parseFloat(box.style.getPropertyValue('--drag')) || 0;
      if (d > 110) close();
      box.style.setProperty('--drag', '0px'); box.style.setProperty('--dragk', '0');
    }
    y0 = null; dragging = false;
  });

  // Celular: toque no monte espalha as fotos antes de abrir.
  document.addEventListener('touchstart', e => {
    const st = e.target.closest && e.target.closest('.stack');
    if (st) st.classList.add('touched');
  }, {passive:true});
  document.addEventListener('touchend', () => {
    setTimeout(() => document.querySelectorAll('.stack.touched').forEach(s => s.classList.remove('touched')), 350);
  }, {passive:true});
})();

/* ---------- WhatsApp: botão flutuante, balão e link em Contato ---------- */
(() => {
  const btn = $('waBtn'), bubble = $('waBubble');
  if (!btn || !bubble) return;
  const cfg = typeof whatsapp !== 'undefined' ? whatsapp : {};
  const num = String(cfg.numero || '').replace(/\D/g, '');
  if (num) {
    const url = `https://wa.me/${num}?text=${encodeURIComponent(cfg.mensagem || '')}`;
    [btn, $('waLink')].forEach(a => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; });
    $('waLink').hidden = false;
  }
  $('waTitle').textContent = (cfg.balao && cfg.balao.titulo) || 'Oi! Tudo bem?';
  $('waText').textContent = (cfg.balao && cfg.balao.texto) || 'Me chama no WhatsApp.';

  // O balão aparece uma vez por visita: depois de alguns segundos E depois que a pessoa começa a rolar.
  const KEY = 'waBalaoVisto';
  let seen = sessionStorage.getItem(KEY) === '1', timeOk = false, scrollOk = false, contactVisible = false;
  const hide = () => bubble.classList.remove('show');
  const maybeShow = () => {
    if (seen || !timeOk || !scrollOk || contactVisible) return;
    seen = true; sessionStorage.setItem(KEY, '1');
    bubble.classList.add('show'); btn.classList.add('badge-on');
    setTimeout(hide, innerWidth < 820 ? 5000 : 9000); // no celular o balão cobre mais conteúdo, então sai antes
  };
  setTimeout(() => { timeOk = true; maybeShow(); }, 5000);
  const onScroll = () => {
    if (scrollY > innerHeight * 1.1) { scrollOk = true; maybeShow(); removeEventListener('scroll', onScroll); }
  };
  addEventListener('scroll', onScroll, {passive:true});

  // No hero e na seção de Contato o botão e o balão saem (o WhatsApp já está na tela, em tamanho grande).
  const contato = $('contato');
  if (contato && 'IntersectionObserver' in window) {
    let heroVisible = true;
    const fab = $('fabWa'), sync = () => fab.classList.toggle('off', contactVisible || heroVisible);
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; if (contactVisible) hide(); sync(); }, {threshold:.25}).observe(contato);
    // no hero o botão não aparece: só entra depois que o retrato sai da tela
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; sync(); document.body.classList.toggle('past-hero', !heroVisible); }, {threshold:.12}).observe($('inicio'));
  }

  $('waClose').addEventListener('click', e => { e.stopPropagation(); hide(); });
  bubble.addEventListener('click', () => btn.click());
  btn.addEventListener('click', () => { hide(); btn.classList.remove('badge-on'); });
})();

/* =========================================================
   MOVIMENTO
   ========================================================= */

/* ---------- rolagem suave ---------- */
// a abertura sempre começa do topo: sem isso o navegador devolve a rolagem antiga depois dela
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let lenis = null;
if (motion && typeof Lenis !== 'undefined'){
  lenis = new Lenis({lerp:.1});
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // janelas abertas (menu, vídeo, fotos) travam a rolagem
  new MutationObserver(() => document.body.classList.contains('menu-open') ? lenis.stop() : lenis.start())
    .observe(document.body, {attributes:true, attributeFilter:['class']});
}
// recarregar sempre volta para o hero: tira a âncora do endereço e força o topo depois que tudo carrega
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
if (motion && ScrollTrigger.clearScrollMemory) ScrollTrigger.clearScrollMemory('manual'); // o ScrollTrigger também guarda a rolagem antiga
{
  const toTop = () => { scrollTo(0, 0); if (lenis) lenis.scrollTo(0, {immediate:true, force:true}); };
  toTop();
  addEventListener('load', toTop);
  addEventListener('pageshow', e => { if (e.persisted) toTop(); });
}
const scrollToEl = el => lenis ? lenis.scrollTo(el, {duration:1.4}) : el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});

/* ---------- fundo: retícula de pontos que pulsa ---------- */
const topo = (() => {
  const c = $('topo'), ctx = c.getContext('2d');
  const SMALL = innerWidth < 821; // no celular a malha é mais aberta e redesenha menos vezes
  const GAP = SMALL ? 30 : 22, FREQ = .0021, RMAX = SMALL ? 5 : 4.2;
  let W = 0, H = 0, dpr = 1, color = 'rgba(236,232,223,.085)';

  // ruído de Perlin 3D
  const p = new Uint8Array(512);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  const noise = (x, y, z) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return lerp(
      lerp(lerp(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u), lerp(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u), lerp(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
  };

  // retícula: uma malha de pontos que engordam e somem conforme uma mancha de ruído passa por eles
  const draw = time => {
    const z = time * .00017, drift = time * .024, oy = scrollY * .22, first = Math.floor(oy / GAP), shift = oy - first * GAP;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let r = -1, n = Math.ceil(H / GAP) + 1; r <= n; r++){
      const wy = (r + first) * GAP, y = r * GAP - shift, off = ((r + first) & 1) * GAP * .5;
      for (let x = off; x <= W + GAP; x += GAP){
        const v = noise((x + drift) * FREQ, wy * FREQ, z) + noise((x - drift * .6) * FREQ * 2.7 + 40, wy * FREQ * 2.7, z * 1.6) * .35;
        const rad = Math.min(RMAX, Math.max(.55, (v + .08) * 7));
        ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, 6.2832);
      }
    }
    ctx.fill();
  };

  resize();
  addEventListener('resize', () => { resize(); draw(performance.now()); });
  if (reduce){ draw(0); addEventListener('scroll', () => draw(0), {passive:true}); }
  else {
    let frame = 0;
    const every = SMALL ? 3 : 2;
    const loop = t => { if (!document.hidden && (frame++ % every) === 0) draw(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  return {setColor: v => { color = v; if (reduce) draw(0); }};
})();

/* ---------- o fundo troca de cor conforme a seção ---------- */
(() => {
  const setTheme = t => {
    if (document.body.dataset.theme === t) return;
    document.body.dataset.theme = t;
    topo.setColor(getComputedStyle(document.body).getPropertyValue('--topo').trim());
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.body).getPropertyValue('--bg').trim();
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setTheme(e.target.dataset.theme); }),
    {rootMargin:'-50% 0px -50% 0px'});
  document.querySelectorAll('section[data-theme]').forEach(s => io.observe(s));
})();

/* ---------- divisão de texto em palavras e letras ---------- */
function splitWords(el){
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3){
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)){ frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('i'); i.textContent = part;
        w.append(i); frag.append(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el);
  return [...el.querySelectorAll('.w > i')];
}
function splitChars(el){
  const text = el.textContent; el.textContent = '';
  [...text].forEach(ch => {
    if (ch === ' '){ el.append(' '); return; }
    const s = document.createElement('span'); s.className = 'ch';
    const i = document.createElement('i'); i.textContent = ch;
    s.append(i); el.append(s);
  });
  return [...el.querySelectorAll('.ch > i')];
}

/* ---------- menu ---------- */
(() => {
  const btn = $('menuBtn'), menu = $('menu');
  const links = [...menu.querySelectorAll('.menu-links a, .menu-side > *')], photos = menu.querySelectorAll('.menu-ph img');
  let open = false;
  const set = on => {
    if (on === open) return;
    open = on;
    document.body.classList.toggle('menu-on', on);
    document.body.classList.toggle('menu-open', on);
    btn.setAttribute('aria-expanded', String(on));
    btn.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    menu.setAttribute('aria-hidden', String(!on));
    if (!motion){
      menu.style.visibility = on ? 'visible' : 'hidden';
      menu.style.clipPath = on ? 'none' : '';
      return;
    }
    gsap.killTweensOf([menu, links, photos]);
    if (on){
      gsap.set(menu, {visibility:'visible'});
      gsap.to(menu, {clipPath:'inset(0% 0% 0% 0%)', duration:.9, ease:'expo.inOut'});
      gsap.fromTo(links, {y:70, autoAlpha:0}, {y:0, autoAlpha:1, duration:.9, ease:'power4.out', stagger:.045, delay:.35});
      gsap.fromTo(photos, {clipPath:'inset(100% 0% 0% 0%)', scale:1.12}, {clipPath:'inset(0% 0% 0% 0%)', scale:1, duration:1.1, ease:'expo.out', stagger:.09, delay:.3});
    } else {
      gsap.to(menu, {clipPath:'inset(0% 0% 100% 0%)', duration:.7, ease:'expo.inOut', onComplete:() => gsap.set(menu, {visibility:'hidden'})});
    }
  };
  btn.addEventListener('click', () => set(!open));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });

  // fecha o menu na hora, sem animação (usado atrás da cortina)
  const closeNow = () => {
    if (!open) return;
    open = false;
    document.body.classList.remove('menu-on', 'menu-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menu');
    menu.setAttribute('aria-hidden', 'true');
    gsap.killTweensOf([menu, links, photos]);
    gsap.set(menu, {clipPath:'inset(0% 0% 100% 0%)', visibility:'hidden'});
  };

  // links internos: uma cortina cobre a tela, a página pula para a seção e a cortina sai
  const curtain = $('curtain');
  let busy = false;
  const jump = target => {
    if (lenis) lenis.scrollTo(target, {immediate:true, force:true});
    else target.scrollIntoView();
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (!motion){ set(false); target.scrollIntoView(); return; }
    if (busy) return;
    busy = true;
    gsap.timeline({onComplete:() => { busy = false; }})
      .set(curtain, {visibility:'visible', yPercent:100})
      .fromTo(curtain.firstElementChild, {scale:.7, autoAlpha:0}, {scale:1, autoAlpha:1, duration:.5, ease:'expo.out'}, .25)
      .to(curtain, {yPercent:0, duration:.6, ease:'expo.inOut'}, 0)
      .add(() => { closeNow(); jump(target); ScrollTrigger.update(); })
      .to(curtain, {yPercent:-100, duration:.7, ease:'expo.inOut'}, '+=.2')
      .set(curtain, {visibility:'hidden'});
  });
})();

/* ---------- hero: retrato com profundidade + camada cyberpunk ----------
   Com WebGL: o rosto se desloca com o cursor (mapa de profundidade gerado a partir do recorte),
   o cursor revela a versão cyberpunk e, sem cursor, uma faixa de varredura desce pelo retrato.
   Sem WebGL (ou com movimento reduzido): as camadas em CSS fazem a revelação. */
(() => {
  const hero = $('inicio'), portrait = $('portrait'), cyber = $('cyber'), tc = $('tc'), canvas = $('gl');
  const cur = {x:0, y:0, r:0, mx:0, my:0, scan:0}, to = {x:0, y:0, r:0, mx:0, my:0, scan:0};
  let lastMove = -1e9, visible = true, raf = 0, started = false, glitchUntil = 0, nextGlitch = 2500, glitching = false;
  let gl = null, U = null;
  const t0 = performance.now();

  const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision mediump float;
    varying vec2 v;
    uniform sampler2D uTex, uMask, uDepth;
    uniform vec2 uMouse; uniform vec3 uReveal;
    uniform float uAspect, uTime, uScan, uBand, uGlitch;
    vec3 hue(vec3 c, float a){ const vec3 k = vec3(.57735); float ca = cos(a), sa = sin(a); return c*ca + cross(k, c)*sa + k*dot(k, c)*(1. - ca); }
    float rnd(float x){ return fract(sin(x*12.9898)*43758.5453); }
    void main(){
      float d = texture2D(uDepth, v).r;
      vec2 uv = v + uMouse*vec2(-.022, .016)*(d - .3);
      // falha geral: por um instante algumas faixas do retrato inteiro escorregam e as cores se separam
      float gb = step(.5, uGlitch);
      float brow = floor(v.y*22.);
      float bs = gb*step(.72, rnd(brow + floor(uTime*16.)))*(rnd(brow*1.7 + floor(uTime*16.)) - .5)*.07;
      vec2 bu = uv + vec2(bs, 0.);
      float a = texture2D(uMask, bu).a;
      vec2 sp = vec2(.006*gb, 0.);
      vec3 base = vec3(texture2D(uTex, bu + sp).r, texture2D(uTex, bu).g, texture2D(uTex, bu - sp).b);
      // onde a camada cyberpunk aparece: círculo do cursor + faixa de varredura
      float dist = distance(vec2(v.x*uAspect, v.y), vec2(uReveal.x*uAspect, uReveal.y));
      float m = 1. - smoothstep(uReveal.z*.6, uReveal.z, dist);
      float band = uScan*(1. - smoothstep(.0, .085, abs(v.y - uBand)));
      m = max(m, band);
      m = max(m, gb*step(.86, rnd(floor(v.y*11.) + floor(uTime*12.))));
      // falha: algumas linhas escorregam para o lado
      float row = floor(v.y*46.);
      float slip = step(.9, rnd(row + floor(uTime*9.)))*(rnd(row*3.1) - .5)*.16*uGlitch;
      vec2 g = uv + vec2(slip, 0.);
      vec3 c = vec3(texture2D(uTex, g + vec2(.008, 0.)).r, texture2D(uTex, g).g, texture2D(uTex, g - vec2(.008, 0.)).b);
      c = hue(c, 5.24);
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(vec3(l), c, 1.7);
      c = (c - .5)*1.28 + .5;
      c *= .74 + .26*step(.5, fract(gl_FragCoord.y*.25));
      vec3 col = mix(base, c, m);
      // varredura com detalhe: linha principal com brilho, filete vermelho à frente, tracejado atrás e dados piscando dentro da faixa
      vec3 cy = vec3(.1, .9, 1.);
      float lead = v.y - (uBand - .085), trail = v.y - (uBand + .085);
      col += cy*uScan*(1. - smoothstep(.0, .0032, abs(lead)));
      col += cy*uScan*exp(-abs(lead)*75.)*.3;
      col += vec3(1., .18, .27)*uScan*(1. - smoothstep(.0, .0016, abs(lead + .013)))*.85;
      col += cy*uScan*(1. - smoothstep(.0, .002, abs(trail)))*step(.5, fract(v.x*34. + uTime*1.6))*.7;
      float cell = rnd(floor(v.x*64.)*1.37 + floor(v.y*128.)*7.13 + floor(uTime*12.)*3.7);
      col += mix(cy, vec3(1.), .4)*band*step(.95, cell)*.75;
      gl_FragColor = vec4(clamp(col, 0., 1.)*a, a);
    }`;

  function initGL(){
    if (reduce || !canvas) return;
    const g = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:false});
    if (!g) return;
    const load = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
    Promise.all([load('img/gabriel-hero-largo.webp'), load('img/gabriel-hero-largo-mask.webp')]).then(([photo, mask]) => {
      const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
      const prog = g.createProgram();
      g.attachShader(prog, sh(g.VERTEX_SHADER, VERT)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG));
      g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error('link');
      g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(prog, 'p');
      g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);

      // profundidade aproximada: o recorte bem borrado (centro perto, bordas longe) + um realce no rosto
      const tiny = document.createElement('canvas'); tiny.width = 14; tiny.height = 14;
      const tx = tiny.getContext('2d'); tx.fillStyle = '#000'; tx.fillRect(0, 0, 14, 14); tx.drawImage(mask, 0, 0, 14, 14);
      const depth = document.createElement('canvas'); depth.width = 80; depth.height = 80;
      const dx = depth.getContext('2d'); dx.imageSmoothingEnabled = true; dx.imageSmoothingQuality = 'high';
      dx.drawImage(tiny, 0, 0, 80, 80);
      const rg = dx.createRadialGradient(38.6, 27, 0, 38.6, 27, 17);
      rg.addColorStop(0, 'rgba(255,255,255,.8)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      dx.globalCompositeOperation = 'lighter'; dx.fillStyle = rg; dx.fillRect(0, 0, 80, 80);

      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      [photo, mask, depth].forEach((src, i) => {
        g.activeTexture(g.TEXTURE0 + i);
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      });
      U = {};
      ['uTex', 'uMask', 'uDepth', 'uMouse', 'uReveal', 'uAspect', 'uTime', 'uScan', 'uBand', 'uGlitch'].forEach(n => U[n] = g.getUniformLocation(prog, n));
      g.uniform1i(U.uTex, 0); g.uniform1i(U.uMask, 1); g.uniform1i(U.uDepth, 2);
      g.clearColor(0, 0, 0, 0);
      gl = g;
      portrait.classList.add('gl-on');
      kick();
    }).catch(() => {});
  }

  const frame = now => {
    raf = 0;
    const b = portrait.getBoundingClientRect();
    const t = (now - t0) / 1000;
    const idle = !reduce && now - lastMove > 2600;
    if (idle){
      // sem cursor: a cabeça oscila devagar e a varredura desce pelo retrato
      to.mx = .6 * Math.sin(t * .55); to.my = .4 * Math.sin(t * .4 + 1);
      // no celular não há cursor: a lente cyberpunk passeia sozinha pelo rosto
      to.r = gl ? (canHover || !started ? 0 : Math.max(64, b.height * .095)) : (started ? Math.max(120, b.height * .17) : 0);
      to.x = b.width * (.483 + .09 * Math.sin(t * .7)); to.y = b.height * (.33 + .07 * Math.sin(t * 1.1 + 1));
      to.scan = started ? 1 : 0;
    } else to.scan = 0;
    cur.x += (to.x - cur.x) * .12; cur.y += (to.y - cur.y) * .12; cur.r += (to.r - cur.r) * .09;
    cur.mx += (to.mx - cur.mx) * .06; cur.my += (to.my - cur.my) * .06; cur.scan += (to.scan - cur.scan) * .05;
    cyber.style.setProperty('--mx', cur.x.toFixed(1) + 'px');
    cyber.style.setProperty('--my', cur.y.toFixed(1) + 'px');
    cyber.style.setProperty('--r', cur.r.toFixed(1) + 'px');
    // timecode a 24 quadros
    const f = Math.floor(t * 24);
    tc.textContent = `${pad2(Math.floor(f / 86400) % 24)}:${pad2(Math.floor(f / 1440) % 60)}:${pad2(Math.floor(f / 24) % 60)}:${pad2(f % 24)}`;

    if (gl && b.width > 0){
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(b.width * dpr), h = Math.round(b.height * dpr);
      if (canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      if (started && now > nextGlitch){ glitchUntil = now + 140 + Math.random() * 200; nextGlitch = now + (Math.random() < .25 ? 420 : 2400 + Math.random() * 3600); }
      const gOn = now < glitchUntil;
      if (gOn !== glitching){ glitching = gOn; hero.classList.toggle('glitching', gOn); if (gOn && scrollY < innerHeight * .6) sfx.play('glitch'); }
      gl.uniform2f(U.uMouse, cur.mx, cur.my);
      gl.uniform3f(U.uReveal, cur.x / b.width, 1 - cur.y / b.height, cur.r / b.height);
      gl.uniform1f(U.uAspect, b.width / b.height);
      gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uScan, cur.scan);
      gl.uniform1f(U.uBand, 1.12 - ((t * .22) % 1.3));
      gl.uniform1f(U.uGlitch, gOn ? 1 : .22);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (visible && (!reduce || Math.abs(to.r - cur.r) > .5)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  let lx = -1, ly = -1;
  hero.addEventListener('pointermove', e => {
    // o navegador dispara movimentos falsos quando algo passa sob o cursor parado: ignora
    if (e.clientX === lx && e.clientY === ly) return;
    lx = e.clientX; ly = e.clientY;
    const b = portrait.getBoundingClientRect();
    to.x = e.clientX - b.left; to.y = e.clientY - b.top; to.r = Math.max(84, b.height * .135);
    to.mx = (e.clientX / innerWidth - .5) * 2; to.my = (e.clientY / innerHeight - .5) * 2;
    lastMove = performance.now();
    kick();
  });
  hero.addEventListener('pointerleave', () => { if (reduce){ to.r = 0; kick(); } else lastMove = performance.now() - 1800; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(hero);
  window.heroCyberStart = () => { started = true; kick(); };
  initGL();
  if (!motion) window.heroCyberStart();
})();

/* ---------- leque de favoritos ---------- */
(() => {
  const fan = $('favs');
  new IntersectionObserver(([e], io) => { if (e.isIntersecting){ fan.classList.add('open'); io.disconnect(); } },
    {threshold:.35}).observe(fan);
})();

/* ---------- animações de entrada e de rolagem ---------- */
(() => {
  const loader = $('loader');
  if (!motion){ loader.classList.add('gone'); return; }
  const failSafe = setTimeout(() => loader.classList.add('gone'), 6000);

  // abertura: contador, cortina sobe, nome entra letra por letra
  const heroChars = [...document.querySelectorAll('.hero [data-chars]')].map(splitChars);
  gsap.set(heroChars.flat(), {yPercent:125});
  gsap.set('.portrait', {scale:1.14, autoAlpha:0, transformOrigin:'50% 70%'});
  gsap.set(['.bar', '.tag', '.hero-role', '.hero-mark'], {autoAlpha:0});
  lenis && lenis.stop();
  scrollTo(0, 0);
  // a logo fica num grupo que cresce a partir do centro do play
  const G = $('loaderG'), tri = $('loaderTri'), zoom = {k:1};
  const s0 = Math.min(innerWidth * .5, 270) / 446.6;
  const TX = innerWidth / 2 + (286.15 - 223.3) * s0, TY = innerHeight / 2 + (139.5 - 117) * s0;
  const K = Math.hypot(Math.max(TX, innerWidth - TX), Math.max(TY, innerHeight - TY)) / (15.15 * s0) * 1.15;
  const place = () => G.setAttribute('transform', `translate(${TX} ${TY}) scale(${s0 * zoom.k}) translate(-286.15 -139.5)`);
  place(); G.style.visibility = 'visible';
  const markPaths = [...document.querySelectorAll('#loaderMark .lm')];
  markPaths.forEach(p => { const l = p.getTotalLength(); gsap.set(p, {strokeDasharray:l, strokeDashoffset:l, fillOpacity:0}); });
  gsap.timeline({defaults:{ease:'power4.out'}})
    // a logo se desenha pelo contorno e preenche; depois o play vira um furo que cresce e abre a tela
    .to(markPaths, {strokeDashoffset:0, duration:.75, ease:'power2.inOut'})
    .to(markPaths, {fillOpacity:1, duration:.3, ease:'power2.out'}, '-=.15')
    .to('#loaderBar', {scaleX:1, duration:1.15, ease:'power2.inOut'}, 0)
    .to(zoom, {k:.88, duration:.26, ease:'power2.inOut', onUpdate:place}, '+=.05')
    .add(() => { tri.style.display = 'none'; loader.style.background = 'transparent'; $('loaderBar').style.display = 'none'; })
    .to(zoom, {k:K, duration:.8, ease:'expo.in', onUpdate:place, onComplete:() => { loader.classList.add('gone'); clearTimeout(failSafe); lenis && lenis.start(); }})
    .to('.portrait', {scale:1, autoAlpha:1, duration:1.6, ease:'expo.out'}, '-=.4')
    .to([heroChars[0], heroChars[2]], {yPercent:0, duration:1.1, stagger:.04}, '<.1')
    .to([heroChars[1], heroChars[3]], {yPercent:0, duration:1.1, stagger:.04}, '<.12')
    .to(['.bar', '.hero-mark', '.tag', '.hero-role'], {autoAlpha:1, duration:.8, stagger:.08}, '<.5')
    .add(() => window.heroCyberStart(), '<.2');

  // hero ao rolar: o nome abre para os lados e o retrato desce mais devagar
  const heroST = {trigger:'.hero', start:'top top', end:'bottom top', scrub:true};
  gsap.to('.name.l1', {xPercent:-22, ease:'none', scrollTrigger:heroST});
  gsap.to('.name.l2', {xPercent:22, ease:'none', scrollTrigger:heroST});
  gsap.to('.portrait', {yPercent:14, ease:'none', scrollTrigger:heroST});
  // profundidade: retrato e nome se deslocam em sentidos opostos com o cursor
  if (canHover){
    const px = gsap.quickTo('.portrait', 'x', {duration:.9, ease:'power3'});
    const nx = gsap.quickTo('.hero .name', 'x', {duration:1.1, ease:'power3'});
    $('inicio').addEventListener('pointermove', e => { const k = e.clientX / innerWidth - .5; px(k * 26); nx(k * -18); });
  }

  // letreiro: corre sozinho e acelera com a rolagem
  const rows = [...document.querySelectorAll('.mq-row')].map(row => {
    const span = row.firstElementChild;
    const n = Math.ceil(innerWidth * 2.2 / span.offsetWidth) + 1;
    for (let i = 0; i < n; i++) row.append(span.cloneNode(true));
    return {row, span, dir:+row.dataset.mq, x:0};
  });
  let flow = 1;
  gsap.ticker.add((t, dt) => {
    const vel = lenis ? lenis.velocity : 0;
    if (Math.abs(vel) > .2) flow = vel < 0 ? -1 : 1;
    const speed = (1.1 + Math.abs(vel) * .32) * (dt / 16.7);
    rows.forEach(r => {
      const w = r.span.offsetWidth;
      r.x = (((r.x - r.dir * flow * speed) % w) - w) % w;
      r.row.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0)`;
    });
  });
  // assinatura: o nome se escreve da esquerda para a direita e o traço fecha por baixo
  const scr = $('scribble'), len = scr.getTotalLength();
  gsap.set(scr, {strokeDasharray:len, strokeDashoffset:len});
  gsap.timeline({defaults:{ease:'none'}, scrollTrigger:{trigger:'.marq', start:'top 50%', end:'center 42%', scrub:.6}})
    .fromTo('#sig', {clipPath:'inset(0% 100% 0% 0%)'}, {clipPath:'inset(0% 0% 0% 0%)', duration:.7})
    .to(scr, {strokeDashoffset:0, duration:.35}, .6);
  gsap.fromTo('#mqPhoto', {scale:.62, rotate:-5}, {scale:1, rotate:0, ease:'none', scrollTrigger:{trigger:'.marq', start:'top bottom', end:'center center', scrub:true}});

  // manifesto: as palavras acendem conforme a rolagem
  const mw = splitWords($('manifesto'));
  mw.forEach(i => i.parentNode.classList.add('mw'));
  gsap.to('.manifesto .mw', {opacity:1, ease:'none', stagger:.08, scrollTrigger:{trigger:'#manifesto', start:'top 88%', end:'bottom 78%', scrub:true}});

  // sobre em três atos: no computador a cena fica fixa e a rolagem "arrasta o playhead" de uma linha do tempo
  const story = $('story'), beats = [...story.querySelectorAll('.beat')];
  const beatWords = beats.map(b => splitWords(b.querySelector('.bt p')));
  const mmStory = gsap.matchMedia();
  // celular: sem fixar a tela; cada bloco revela as fotos, acende o texto e as duas fotos andam em velocidades diferentes
  mmStory.add('(max-width: 820px)', () => {
    gsap.set(beatWords.flat(), {opacity:.26});
    beats.forEach((b, i) => {
      const bt = b.querySelector('.bt'), a = b.querySelector('.bp-a'), bb = b.querySelector('.bp-b');
      gsap.to(beatWords[i], {opacity:1, ease:'none', stagger:.06, scrollTrigger:{trigger:bt, start:'top 82%', end:'bottom 45%', scrub:true}});
      gsap.fromTo(b.querySelectorAll('.ph'), {clipPath:'inset(100% 0% 0% 0%)'}, {clipPath:'inset(0% 0% 0% 0%)', duration:1.1, ease:'expo.out', stagger:.14, scrollTrigger:{trigger:a, start:'top 86%', once:true}});
      gsap.fromTo(b.querySelectorAll('.ph img'), {yPercent:-7}, {yPercent:7, ease:'none', scrollTrigger:{trigger:a, start:'top bottom', end:'bottom top', scrub:true}});
      gsap.fromTo(bb, {y:70}, {y:-50, ease:'none', scrollTrigger:{trigger:a, start:'top bottom', end:'bottom top', scrub:true}});
      gsap.fromTo(a, {y:20}, {y:-14, ease:'none', scrollTrigger:{trigger:a, start:'top bottom', end:'bottom top', scrub:true}});
    });
    return () => gsap.set(story.querySelectorAll('.bt .w > i, .bp, .ph, .ph img'), {clearProps:'all'});
  });
  mmStory.add('(min-width: 821px)', () => {
    story.classList.add('is-pinned');
    const txt = b => b.querySelector('.bt'), phs = b => b.querySelectorAll('.bp'), big = b => b.querySelector('.beat-word');
    const head = $('tlHead'), tc = $('tlTc'), clips = [...story.querySelectorAll('.tl-clip')];
    beats.slice(1).forEach(b => { gsap.set(txt(b), {autoAlpha:0, y:70}); gsap.set(phs(b), {clipPath:'inset(100% 0% 0% 0%)'}); gsap.set(big(b), {autoAlpha:0}); });
    gsap.set(beatWords.flat(), {opacity:.26});
    const N = beats.length;
    let active = 0;
    const tl = gsap.timeline({defaults:{ease:'power2.inOut'},
      scrollTrigger:{trigger:story, pin:true, scrub:.6, start:'top top', end:'+=300%',
        onUpdate:self => {
          // cursor de reprodução, timecode (24 quadros) e clipe ativo
          const p = self.progress, f = Math.round(p * 288);
          head.style.left = (p * 100).toFixed(2) + '%';
          tc.textContent = `00:00:${pad2(Math.floor(f / 24))}:${pad2(f % 24)}`;
          const i = Math.min(N - 1, Math.floor(p * N));
          if (i !== active){ active = i; clips.forEach((c, k) => c.classList.toggle('on', k === i)); }
        }}});
    tl.fromTo(story.querySelectorAll('.ph img'), {yPercent:-6}, {yPercent:6, ease:'none', duration:N}, 0);
    beats.forEach((b, i) => {
      // cada ato ocupa 1 unidade de tempo: o título desliza ao fundo e o texto acende palavra por palavra
      tl.fromTo(big(b), {x:'6vw'}, {x:'-26vw', ease:'none', duration:1.2}, i - .1);
      tl.to(beatWords[i], {opacity:1, ease:'none', duration:.08, stagger:.5 / beatWords[i].length}, i + .12);
      if (!i) return;
      const prev = beats[i - 1], at = i - .2;
      tl.to(txt(prev), {autoAlpha:0, y:-70, duration:.18}, at)
        .to(big(prev), {autoAlpha:0, duration:.18}, at)
        .to(phs(prev), {clipPath:'inset(0% 0% 100% 0%)', duration:.2, stagger:.04}, at)
        .to(txt(b), {autoAlpha:1, y:0, duration:.2}, at + .14)
        .to(big(b), {autoAlpha:1, duration:.2}, at + .14)
        .to(phs(b), {clipPath:'inset(0% 0% 0% 0%)', duration:.24, stagger:.05}, at + .12);
    });
    tl.to({}, {duration:.05}, N - .05);
    // entrada do primeiro ato: em elementos internos, para não disputar com a troca de atos acima
    gsap.from(beats[0].querySelectorAll('.ph'), {clipPath:'inset(100% 0% 0% 0%)', duration:1.2, ease:'expo.out', stagger:.12, scrollTrigger:{trigger:story, start:'top 70%', once:true}});
    gsap.from(beats[0].querySelectorAll('.bt > *'), {opacity:0, y:60, duration:1, ease:'power3.out', stagger:.08, scrollTrigger:{trigger:story, start:'top 70%', once:true}});
    gsap.from('.tl', {autoAlpha:0, y:30, duration:1, ease:'power3.out', scrollTrigger:{trigger:story, start:'top 60%', once:true}});
    // profundidade: as duas fotos se deslocam em sentidos opostos com o cursor
    let onMove = null;
    if (canHover){
      const a = story.querySelectorAll('.bp-a .ph'), bb = story.querySelectorAll('.bp-b .ph');
      const ax = gsap.quickTo(a, 'x', {duration:.9, ease:'power3'}), ay = gsap.quickTo(a, 'y', {duration:.9, ease:'power3'});
      const bx = gsap.quickTo(bb, 'x', {duration:1.2, ease:'power3'}), by = gsap.quickTo(bb, 'y', {duration:1.2, ease:'power3'});
      onMove = e => { const kx = e.clientX / innerWidth - .5, ky = e.clientY / innerHeight - .5; ax(kx * -22); ay(ky * -16); bx(kx * 30); by(ky * 22); };
      story.addEventListener('pointermove', onMove);
    }
    return () => {
      story.classList.remove('is-pinned');
      if (onMove) story.removeEventListener('pointermove', onMove);
      gsap.set(story.querySelectorAll('.bt, .bt > *, .bt .w > i, .bp, .ph, .ph img, .beat-word, .tl'), {clearProps:'all'});
    };
  });
  mmStory.add('(max-width: 820px)', () => {
    beats.forEach(b => gsap.from(b.querySelector('.bt'), {autoAlpha:0, y:44, duration:1, ease:'power3.out', scrollTrigger:{trigger:b, start:'top 88%', once:true}}));
  });

  // títulos: palavras sobem de dentro da máscara
  document.querySelectorAll('[data-words]').forEach(el => {
    gsap.from(splitWords(el), {yPercent:125, duration:1.1, ease:'power4.out', stagger:.07, scrollTrigger:{trigger:el, start:'top 90%', once:true}});
  });
  document.querySelectorAll('.contact [data-chars]').forEach(el => {
    const chars = splitChars(el);
    gsap.from(chars, {yPercent:125, duration:1, ease:'power4.out', stagger:.03, scrollTrigger:{trigger:el, start:'top 96%', once:true}});
    if (!el.classList.contains('foot-name')) return;
    // nome do rodapé: de tempos em tempos uma onda troca cada letra pela cópia que vem de baixo
    chars.forEach(i => i.dataset.c = i.textContent);
    const wave = gsap.timeline({paused:true, repeat:-1, repeatDelay:2.4, delay:2})
      .fromTo(chars, {yPercent:0}, {yPercent:-140, duration:.9, ease:'expo.inOut', stagger:.045, immediateRender:false});
    ScrollTrigger.create({trigger:el, start:'top 96%', onToggle:s => s.isActive ? wave.play() : wave.pause()});
  });
  document.querySelectorAll('[data-rise]').forEach(el => {
    gsap.from(el, {y:44, autoAlpha:0, duration:1, ease:'power3.out', scrollTrigger:{trigger:el, start:'top 94%', once:true}});
  });

  // cartões e linhas entram em sequência
  const batch = (sel, vars) => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    gsap.set(els, {autoAlpha:0, ...vars});
    ScrollTrigger.batch(els, {start:'top 94%', once:true,
      onEnter:b => gsap.to(b, {autoAlpha:1, x:0, y:0, duration:1, ease:'power3.out', stagger:.07, overwrite:true})});
  };
  batch('.vcard:not(.v-extra), .short-card:not(.short-extra), .stack', {y:70});
  batch('.irow', {y:50});
  batch('.c-side', {x:-50});

  // participações: a rolagem vertical vira horizontal
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const track = $('pGrid'), sec = $('participacoes');
    sec.classList.add('ht-on');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tw = gsap.to(track, {x:() => -dist(), ease:'none',
      scrollTrigger:{trigger:'.ht-pin', pin:true, scrub:true, start:'top top', end:() => '+=' + dist(), invalidateOnRefresh:true, anticipatePin:1}});
    track.querySelectorAll('.pcard').forEach(card => {
      gsap.fromTo(card.querySelector('img'), {xPercent:-7}, {xPercent:7, ease:'none',
        scrollTrigger:{trigger:card, containerAnimation:tw, start:'left right', end:'right left', scrub:true}});
    });
    return () => sec.classList.remove('ht-on');
  });
  // celular: a tela fica presa por CSS (position:sticky), que o próprio navegador resolve sem engasgar;
  // o script só desliza o trilho. Sem efeitos extras por cartão, para ficar leve no toque.
  mm.add('(max-width: 820px)', () => {
    const track = $('pGrid'), sec = $('participacoes'), pin = sec.querySelector('.ht-pin');
    sec.classList.add('ht-on', 'ht-sticky');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const size = () => { sec.style.height = (pin.offsetHeight + dist()) + 'px'; };
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    gsap.to(track, {x:() => -dist(), ease:'none', force3D:true,
      scrollTrigger:{trigger:sec, start:'top top', end:() => '+=' + dist(), scrub:true, invalidateOnRefresh:true}});
    return () => { ScrollTrigger.removeEventListener('refreshInit', size); sec.style.height = ''; sec.classList.remove('ht-on', 'ht-sticky'); };
  });

  // a foto de cada participação ganha cor enquanto passa pela faixa central da tela
  const litIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('lit', e.isIntersecting)), {rootMargin:'0px -38% 0px -38%'});
  document.querySelectorAll('#pGrid .pcard').forEach(c => litIO.observe(c));

  // clipe em destaque: abre até ocupar a tela
  gsap.fromTo('.feature a', {clipPath:'inset(14% 24% 14% 24%)'}, {clipPath:'inset(0% 0% 0% 0%)', ease:'none',
    scrollTrigger:{trigger:'.feature', start:'top 92%', end:'top 12%', scrub:true}});
  gsap.fromTo('.feature img', {scale:1.3}, {scale:1, ease:'none', scrollTrigger:{trigger:'.feature', start:'top bottom', end:'bottom top', scrub:true}});

  // medidas mudam quando fontes e capas terminam de carregar
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  // os gatilhos são criados fora da ordem da página; ordenar antes de medir faz os de baixo contarem as seções fixadas
  ScrollTrigger.sort();
  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
