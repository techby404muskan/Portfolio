// ===== MENU TOGGLE =====
const btn = document.querySelector('.menu-btn');
const menu = document.querySelector('.menu');
btn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => { if (e.target.tagName === 'A') menu.classList.remove('open'); });

// ===== WORD SEARCH (fills random letters around the section links) =====
const COLS = 12;
const rows = [
  null,
  ['SKILLS', 'skills'], null,
  ['PROJECTS', 'projects'], null,
  ['EXPERIENCE', 'experience'], null,
  ['EDUCATION', 'education'], null,
  ['CONTACT', 'contact'], null
];
const rand = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
const grid = document.getElementById('wordsearch');
rows.forEach(r => {
  const row = document.createElement('div');
  row.className = 'row';
  if (!r) {
    row.textContent = Array.from({ length: COLS }, rand).join('');
  } else {
    const [word, id] = r;
    const left = Math.floor(Math.random() * (COLS - word.length));
    const a = document.createElement('a');
    a.href = '#' + id; a.textContent = word;
    row.append(Array.from({ length: left }, rand).join(''), a,
               Array.from({ length: COLS - left - word.length }, rand).join(''));
  }
  grid.appendChild(row);
});

// ===== HANDWRITTEN TEXT REVEAL =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .3 });
document.querySelectorAll('.hand').forEach(el => io.observe(el));

// ===== MISSING PHOTO FALLBACK =====
document.querySelectorAll('img').forEach(img => {
  const flag = () => img.classList.add('missing');
  img.addEventListener('error', flag);
  if (img.complete && img.naturalWidth === 0) flag();
});

// ===== TWINKLING STARS in the hero =====
const twCard = document.querySelector('#home');
if (twCard) {
  // [left %, top %, size px]
  const spots = [
    [6,12,24],[16,70,14],[30,9,12],[42,22,28],[54,7,16],[60,40,12],[70,15,22],
    [80,52,14],[90,8,30],[92,34,12],[12,42,18],[48,58,10],[66,80,16],[26,86,12],
    [84,76,20],[36,46,10]
  ];
  spots.forEach(([x, y, s], i) => {
    const el = document.createElement('i');
    el.className = 'tw' + (i % 3 === 0 ? ' five' : '') + (i % 4 === 1 ? ' gold' : '');
    el.style.cssText =
      `left:${x}%;top:${y}%;width:${s}px;height:${s}px;` +
      `animation-duration:${(2.2 + Math.random() * 2.6).toFixed(1)}s;` +
      `animation-delay:${(Math.random() * 3).toFixed(1)}s`;
    twCard.appendChild(el);
  });
}

// ===== SKILL PILLS POP IN =====
const tags = document.querySelector('.tags');
tags.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i)); // number each pill
new IntersectionObserver((entries, obs) => {
  if (entries[0].isIntersecting) { tags.classList.add('show'); obs.disconnect(); }
}, { threshold: .4 }).observe(tags);

// ===== CERTIFICATES SLIDER =====
const certTrack = document.getElementById('certTrack');
if (certTrack) {
  const carousel = certTrack.parentElement;
  certTrack.querySelectorAll('.cert').forEach((c, i) => c.style.setProperty('--i', i));

  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { carousel.classList.add('show'); obs.disconnect(); }
  }, { threshold: .3 }).observe(carousel);

  const step = () => certTrack.querySelector('.cert').offsetWidth + 28;
  const go = dir => {
    const atEnd = certTrack.scrollLeft + certTrack.clientWidth >= certTrack.scrollWidth - 4;
    if (dir > 0 && atEnd) certTrack.scrollTo({ left: 0 });
    else certTrack.scrollBy({ left: dir * step() });
  };
  carousel.querySelector('.prev').addEventListener('click', () => go(-1));
  carousel.querySelector('.next').addEventListener('click', () => go(1));

  let timer = setInterval(() => go(1), 3000);
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', () => { timer = setInterval(() => go(1), 3000); });
}

// ===== CERTIFICATES: scrapbook carousel =====
const sbCerts = [
  { title: "Programming Certificate", issuer: "Issued by", date: "Month Year", img: "cert_programming.png" },
  { title: "Certificate 2", issuer: "Issued by", date: "Month Year", img: "casestudy_cer.png" },
  { title: "Certificate 3", issuer: "Issued by", date: "Month Year", img: "adventure_camp_cert.png" },
  { title: "Certificate 4", issuer: "Issued by", date: "Month Year", img: "maths_cert.jpeg" },
  { title: "Certificate 5", issuer: "Issued by", date: "Month Year", img: "efset_test_cert.png" }
];

const sb = document.getElementById('sb');
if (sb) {
  const stage = document.getElementById('sbStage');
  const dots = document.getElementById('sbDots');
  const count = document.getElementById('sbCount');
  const box = document.getElementById('sbLightbox');
  const n = sbCerts.length;
  let cur = 0, timer = null, inView = false, swiped = false, startX = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) build the cards and dots from the list
  stage.innerHTML = sbCerts.map((c, i) => `
    <article class="sb-card" data-i="${i}">
      ${c.img ? `<img class="sb-img" src="images/${c.img}" alt="${c.title}">` : `<div class="sb-ph">add certificate image</div>`}
      <h3 class="sb-title">${c.title}</h3>
      <p class="sb-meta">${c.issuer} · ${c.date}</p>
    </article>`).join('');
  dots.innerHTML = sbCerts.map((c, i) => `<button class="sb-dot" data-i="${i}" aria-label="Show ${c.title}"></button>`).join('');
  const cards = [...stage.children];
  const dotEls = [...dots.children];

  // 2) give every card its distance (o) from the middle one
  function render() {
    cards.forEach((card, i) => {
      let o = i - cur;
      if (o > n / 2) o -= n;
      if (o < -n / 2) o += n;
      const before = Number(card.dataset.o ?? o);
      card.classList.toggle('sb-jump', Math.abs(o - before) > 2);
      card.dataset.o = o;
      card.style.setProperty('--o', o);
      card.style.setProperty('--a', Math.abs(o));
      card.classList.toggle('on', o === 0);
      card.classList.toggle('sb-hide', Math.abs(o) > 2);
    });
    dotEls.forEach((d, i) => d.classList.toggle('on', i === cur));
    count.textContent = `sbCerts[${cur}]  // ${cur + 1} of ${n}`;
  }
  const show = i => { cur = i; render(); };
  const go = d => show((cur + d + n) % n);

  // 3) clicks: buttons, dots, cards
  sb.querySelector('.sb-prev').addEventListener('click', () => go(-1));
  sb.querySelector('.sb-next').addEventListener('click', () => go(1));
  dots.addEventListener('click', e => {
    const d = e.target.closest('.sb-dot');
    if (d) show(Number(d.dataset.i));
  });
  stage.addEventListener('click', e => {
    if (swiped) return;
    const card = e.target.closest('.sb-card');
    if (!card || card.classList.contains('sb-hide')) return;
    const i = Number(card.dataset.i);
    if (i === cur) openBox(i); else show(i);
  });

  // 4) swipe on phones
  stage.addEventListener('pointerdown', e => { startX = e.clientX; });
  stage.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) {
      go(dx < 0 ? 1 : -1);
      swiped = true;
      setTimeout(() => { swiped = false; }, 60);
    }
  });

  // 5) lightbox (big view)
  const lbImg = box.querySelector('img');
  const lbCap = box.querySelector('.sb-lb-cap');
  function openBox(i) {
    const c = sbCerts[i];
    if (!c.img) return;
    lbImg.src = 'images/' + c.img;
    lbImg.alt = c.title;
    lbCap.innerHTML = `${c.title}<small>${c.issuer} · ${c.date}</small>`;
    box.classList.add('open');
    stop();
  }
  function closeBox() { box.classList.remove('open'); start(); }
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('.sb-lb-close')) closeBox();
  });

  // 6) auto-play every 4 seconds
  function start() {
    if (reduce || timer || box.classList.contains('open')) return;
    timer = setInterval(() => { if (inView) go(1); }, 4000);
  }
  function stop() { clearInterval(timer); timer = null; }
  sb.addEventListener('mouseenter', stop);
  sb.addEventListener('mouseleave', start);

  // 7) keyboard
  document.addEventListener('keydown', e => {
    if (box.classList.contains('open')) {
      if (e.key === 'Escape') closeBox();
      return;
    }
    if (!inView) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'Enter' && document.activeElement === sb) openBox(cur);
  });

  // 8) cards fly in when the section appears
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView && !stage.classList.contains('in')) {
      stage.classList.add('in');
      setTimeout(() => stage.classList.add('ready'), 1500);
    }
  }, { threshold: .35 }).observe(sb);

  render();
  start();
}

