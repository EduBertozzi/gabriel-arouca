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

const favCard = f => `
  <div class="fav"><a class="reel" href="${f.url}" target="_blank" rel="noopener" aria-label="Assistir ${f.title} no Instagram">
    <img class="reel-thumb" src="${f.thumb}" alt="" loading="lazy"><div class="reel-shade"></div>
    <div class="src">${ICON.ig} REEL · INSTAGRAM</div>
    <div class="ply">${ICON.play}</div>
    <div><div class="rl-ttl">${f.title}</div><div class="rl-sub">${f.sub}</div></div>
  </a></div>`;

const influencerCard = p => `
  <a class="icard" href="${p.instagram}" target="_blank" rel="noopener">
    <div class="top">
      <div class="avatar">${p.photo ? `<img src="${p.photo}" alt="${p.name}" loading="lazy">` : `<span class="mono">${p.mono}</span>`}</div>
      <div><div class="name">${p.name}</div><div class="handle">${p.handle}</div></div>
    </div>
    <p class="desc">${p.desc}</p>
    <div class="stats">${p.stats.map(s => `<div class="stat"><div class="n">${s.n}</div><div class="l">${s.l}</div></div>`).join('')}</div>
  </a>`;

function shortsBlock(list, channel){
  if (!list || !list.length) return '';
  const cards = list.map((s, i) => `
    <a class="short-card${i >= SHORTS_VISIBLE ? ' short-extra' : ''}" href="${ytWatch(s.id)}" target="_blank" rel="noopener" aria-label="Assistir ${s.title} no YouTube">
      <img class="short-thumb" data-yt="${s.id}" loading="lazy" alt="${s.title}">
      <div class="short-tag">${ICON.yt} SHORT</div><div class="short-play">${ICON.play}</div>
      <div class="short-meta"><div class="t">${s.title}</div></div>
    </a>`).join('');
  const toggle = list.length > SHORTS_VISIBLE
    ? `<button class="btn-more js-toggle-shorts" aria-expanded="false">${ICON.yt} <span class="lbl">Ver mais Shorts</span></button>` : '';
  const channelBtn = channel ? `<a class="btn-more" href="${channel}" target="_blank" rel="noopener">${ICON.yt} Ver no canal</a>` : '';
  const row = (toggle || channelBtn) ? `<div class="more-row">${toggle}${channelBtn}</div>` : '';
  return `<div class="shorts-block"><div class="shorts-title">Shorts</div><div class="vstrip">${cards}</div>${row}</div>`;
}

const clientBlock = c => `
  <div class="client reveal">
    <div class="client-bar"><h3>${c.name}<span>${c.role}</span></h3><div class="count">${String(c.videos.length).padStart(2,'0')} vídeos</div></div>
    <div class="grid">${c.videos.map(vcard).join('')}</div>
    ${shortsBlock(c.shorts, c.shortsChannel)}
  </div>`;

/* ---------- render ---------- */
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

/* ---------- Ver mais / menos Shorts ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('.js-toggle-shorts');
  if (!btn) return;
  const block = btn.closest('.shorts-block');
  const open = block.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('.lbl').textContent = open ? 'Ver menos' : 'Ver mais Shorts';
  if (!open) block.scrollIntoView({behavior:'smooth', block:'nearest'});
});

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
