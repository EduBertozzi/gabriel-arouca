/* Monta as seções a partir de dados.js e cuida das interações. */

const ICON = {
  play:'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.07 3.3.15 4.8 1.7 4.95 4.95.06 1.2.07 1.6.07 4.78s0 3.6-.07 4.78c-.15 3.25-1.65 4.8-4.95 4.95-1.2.06-1.6.07-4.8.07s-3.6 0-4.8-.07c-3.3-.15-4.8-1.7-4.95-4.95C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.78C2.42 3.97 3.92 2.42 7.2 2.27 8.4 2.2 8.8 2.2 12 2.2zm0 3.2A6.6 6.6 0 1 0 18.6 12 6.6 6.6 0 0 0 12 5.4zm0 10.9A4.3 4.3 0 1 1 16.3 12 4.3 4.3 0 0 1 12 16.3zm6.85-11.1a1.54 1.54 0 1 0 1.54 1.54 1.54 1.54 0 0 0-1.54-1.54z"/></svg>',
  yt:'<svg viewBox="0 0 24 24"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 4.9 12 4.9 12 4.9s-7 0-8.9.5A3 3 0 0 0 1 7.5 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.5a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.5 31 31 0 0 0-.5-4.5zM9.8 15.3V8.7l5.7 3.3z"/></svg>',
};
const SHORTS_VISIBLE = 4;
const ytWatch = id => `https://www.youtube.com/watch?v=${id}`;
const $ = id => document.getElementById(id);

/* ---------- templates ---------- */
const vcard = v => `
  <a class="vcard" href="${ytWatch(v.id)}" target="_blank" rel="noopener" aria-label="Assistir ${v.title} no YouTube">
    <div class="vthumb"><img data-yt="${v.id}" loading="lazy" alt="${v.title}"><div class="play">${ICON.play}</div></div>
    <div class="vmeta"><div class="tag">${v.tag}</div><div class="ttl">${v.title}</div></div>
  </a>`;

// Favorito com "video" toca aqui mesmo (vídeo ainda não postado); os outros abrem o Instagram.
const favCard = f => {
  const local = !!f.video;
  const attrs = local
    ? `href="${f.video}" data-video="${f.video}" data-poster="${f.thumb}" aria-label="Assistir ${f.title}"`
    : `href="${f.url}" target="_blank" rel="noopener" aria-label="Assistir ${f.title} no Instagram"`;
  return `
  <div class="fav"><a class="reel${local ? ' js-video' : ''}" ${attrs}>
    <img class="reel-thumb" src="${f.thumb}" alt="" loading="lazy"><div class="reel-shade"></div>
    <div class="src">${local ? `${ICON.play} VÍDEO` : `${ICON.ig} INSTAGRAM`}</div>
    <div class="ply">${ICON.play}</div>
    <div><div class="rl-ttl">${f.title}</div><div class="rl-sub">${f.sub}</div></div>
  </a></div>`;
};

// Grandes participações: convidada abre o vídeo no YouTube; criador fixo leva ao bloco dele em Trabalhos.
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pCard = p => {
  const fixo = !p.id;
  const attrs = fixo
    ? `href="${p.link}" aria-label="Ver os trabalhos com ${p.name}"`
    : `href="${ytWatch(p.id)}" target="_blank" rel="noopener" aria-label="Assistir ao vídeo com ${p.name} no YouTube"`;
  return `
  <a class="pcard${fixo ? ' pcard-fixo' : ''}" ${attrs}>
    <img class="pcard-img" src="${p.photo}" alt="${p.name}" loading="lazy" width="450" height="600">
    <span class="pcard-shade"></span>
    ${fixo ? '' : `<span class="pcard-play">${ICON.play}</span>`}
    <span class="pcard-meta">
      <span class="pcard-kind">${fixo ? 'Cliente fixo' : 'Participação'}</span>
      <span class="pcard-name">${p.name}</span>
      <span class="pcard-info">${p.info}</span>
    </span>
  </a>`;
};

const influencerCard = p => `
  <a class="icard" href="${p.instagram}" target="_blank" rel="noopener">
    <div class="top">
      <div class="avatar">${p.photo ? `<img src="${p.photo}" alt="${p.name}" loading="lazy">` : `<span class="mono">${p.mono}</span>`}</div>
      <div><div class="name">${p.name}</div><div class="handle">${p.handle}</div></div>
    </div>
    <p class="desc">${p.desc}</p>
    <div class="stats">${p.stats.map(s => `<div class="stat"><div class="n">${s.n}</div><div class="l">${s.l}</div></div>`).join('')}</div>
  </a>`;

// Link e ícone de cada vídeo curto: YouTube ("id"), Instagram ("url") ou arquivo próprio ("video", toca no site).
function shortLink(s){
  if (s.video) return {attrs:`href="${s.video}" data-video="${s.video}" data-poster="${s.thumb}" aria-label="Assistir ${s.title}"`, cls:' js-video', icon:ICON.play};
  if (s.url)   return {attrs:`href="${s.url}" target="_blank" rel="noopener" aria-label="Assistir ${s.title} no Instagram"`, cls:'', icon:ICON.ig};
  return {attrs:`href="${ytWatch(s.id)}" target="_blank" rel="noopener" aria-label="Assistir ${s.title} no YouTube"`, cls:'', icon:ICON.yt};
}

function shortsBlock(list, channel){
  if (!list || !list.length) return '';
  const cards = list.map((s, i) => {
    const l = shortLink(s);
    const img = s.thumb ? `src="${s.thumb}"` : `data-yt="${s.id}"`;
    return `
    <a class="short-card${i >= SHORTS_VISIBLE ? ' short-extra' : ''}${l.cls}" ${l.attrs}>
      <img class="short-thumb" ${img} loading="lazy" alt="${s.title}">
      <div class="short-tag">${l.icon} VERTICAL</div><div class="short-play">${ICON.play}</div>
      <div class="short-meta"><div class="t">${s.title}</div></div>
    </a>`;
  }).join('');
  const toggle = list.length > SHORTS_VISIBLE
    ? `<button class="btn-more js-toggle-shorts" aria-expanded="false">${ICON.yt} <span class="lbl">Ver mais vídeos curtos</span></button>` : '';
  const ig = channel && channel.includes('instagram.com');
  const channelBtn = channel ? `<a class="btn-more" href="${channel}" target="_blank" rel="noopener">${ig ? ICON.ig : ICON.yt} ${ig ? 'Ver no Instagram' : 'Ver no canal'}</a>` : '';
  const row = (toggle || channelBtn) ? `<div class="more-row">${toggle}${channelBtn}</div>` : '';
  return `<div class="shorts-block"><div class="shorts-title">Reels, TikTok e Shorts</div><div class="vstrip">${cards}</div>${row}</div>`;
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
  return `<div class="shorts-block"><div class="shorts-title">Fotografia</div><div class="stacks">${stacks}</div></div>`;
}

const clientBlock = c => {
  const total = c.videos.length || (c.shorts || []).length; // vídeos longos; sem eles, conta os curtos
  const nFotos = (c.fotos || []).length;
  const count = `${String(total).padStart(2,'0')} vídeos${nFotos ? ` · ${String(nFotos).padStart(2,'0')} ${nFotos > 1 ? 'ensaios' : 'ensaio'}` : ''}`;
  return `
  <div class="client reveal" id="cliente-${slug(c.name)}">
    <div class="client-bar"><h3>${c.name}<span>${c.role}</span></h3><div class="count">${count}</div></div>
    ${c.videos.length ? `<div class="grid">${c.videos.map(vcard).join('')}</div>` : ''}
    ${shortsBlock(c.shorts, c.shortsChannel)}
    ${photosBlock(c.fotos)}
  </div>`;
};

/* ---------- render ---------- */
$('pGrid').innerHTML = participacoes.map(pCard).join('');
// Crédito das fotos de licença livre (exigido pela licença).
const creditos = participacoes.filter(p => p.credito);
$('pCredits').innerHTML = creditos.length ? 'Fotos: ' + creditos.map(p =>
  `${p.name} por <a href="${p.credito.url}" target="_blank" rel="noopener">${p.credito.autor}</a> (${p.credito.licenca})`).join(' · ') + ', via Wikimedia Commons, recortadas.' : '';
$('favs').innerHTML = favoritos.map(favCard).join('');
$('infl').innerHTML = influencers.map(influencerCard).join('');
$('clients').innerHTML = clients.map(clientBlock).join('');
$('feature').innerHTML = `
  <a class="vthumb" href="${ytWatch(feature.id)}" target="_blank" rel="noopener" aria-label="Assistir ${feature.title} no YouTube">
    <img data-yt="${feature.id}" alt="${feature.title}"><div class="play">${ICON.play}</div>
  </a>
  <div class="feature-cap"><div class="t">${feature.title}</div><div class="s">${feature.sub}</div></div>`;
$('autorais-grid').innerHTML = autorais.map(vcard).join('');

// Capas do YouTube: tenta maxres e cai para hq quando não existe (o YouTube devolve um cinza de 120px).
document.querySelectorAll('img[data-yt]').forEach(img => {
  const id = img.dataset.yt;
  const fallback = () => { img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
  img.addEventListener('error', fallback, {once:true});
  img.addEventListener('load', () => { if (img.naturalWidth <= 120) fallback(); });
  img.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
});

/* ---------- Ver mais / menos vídeos curtos ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('.js-toggle-shorts');
  if (!btn) return;
  const block = btn.closest('.shorts-block');
  const open = block.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('.lbl').textContent = open ? 'Ver menos' : 'Ver mais vídeos curtos';
  if (!open) block.scrollIntoView({behavior:'smooth', block:'nearest'});
});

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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover:hover)').matches;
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
    <div class="gal-track"></div>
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
    g.animate([{transform: delta(from, to), borderRadius: '14px'}, {transform: 'none', borderRadius: '10px'}],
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
    g.animate([{transform: 'none', borderRadius: '10px'}, {transform: delta(to, from), borderRadius: '14px'}],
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

/* ---------- nav ao rolar + revelar seções ---------- */
const nav = $('nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), {passive:true});

const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
}), {threshold:.03, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));

/* ---------- neve ---------- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const snow = $('snow'), flakes = '❄✦·';
  for (let i = 0; i < 24; i++){
    const s = document.createElement('span');
    const d = Math.random() * 12 + 10;
    s.textContent = flakes[Math.floor(Math.random() * flakes.length)];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = (Math.random() * 10 + 6) + 'px';
    s.style.opacity = Math.random() * .5 + .15;
    s.style.animationDuration = d + 's';
    s.style.animationDelay = -Math.random() * d + 's';
    snow.appendChild(s);
  }
}

/* ---------- menu do celular ---------- */
const menuBtn = $('menuBtn');
const navLinks = document.querySelector('.nav-links');
const setMenu = open => {
  navLinks.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  menuBtn.textContent = open ? '×' : '☰';
};
menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => {
  if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});

/* ---------- foto do hero: inclinação 3D + brilho ---------- */
(() => {
  const stage = $('heroStage');
  if (!stage || !matchMedia('(hover:hover)').matches) return;
  const frame = stage.querySelector('.hero-frame'), sheen = stage.querySelector('.sheen');
  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    frame.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg');
    frame.style.setProperty('--rx', (-py * 9).toFixed(2) + 'deg');
    sheen.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%');
    sheen.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
  });
  stage.addEventListener('mouseleave', () => {
    frame.style.setProperty('--ry', '0deg');
    frame.style.setProperty('--rx', '0deg');
  });
})();

/* ---------- botão flutuante do WhatsApp: link + balão de conversa ---------- */
(() => {
  const btn = $('waBtn'), bubble = $('waBubble');
  if (!btn || !bubble) return;
  const cfg = typeof whatsapp !== 'undefined' ? whatsapp : {};
  const num = String(cfg.numero || '').replace(/\D/g, '');
  if (num) {
    btn.href = `https://wa.me/${num}?text=${encodeURIComponent(cfg.mensagem || '')}`;
    btn.target = '_blank'; btn.rel = 'noopener';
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
  };
  setTimeout(() => { timeOk = true; maybeShow(); }, 5000);
  const onScroll = () => {
    if (scrollY > innerHeight * .4) { scrollOk = true; maybeShow(); removeEventListener('scroll', onScroll); }
  };
  addEventListener('scroll', onScroll, {passive:true});

  // Na seção de Contato o balão sai (o contato já está na tela).
  const contato = $('contato');
  if (contato && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; if (contactVisible) hide(); }, {threshold:.25}).observe(contato);
  }

  $('waClose').addEventListener('click', e => { e.stopPropagation(); hide(); });
  bubble.addEventListener('click', () => btn.click());
  btn.addEventListener('click', () => { hide(); btn.classList.remove('badge-on'); });
})();
