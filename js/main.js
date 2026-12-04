/* Pet Groomer Salon Franco City */
'use strict';

const WHATSAPP = '5511984806753'; // CONFIRMAR número com o cliente

const waUrl = (msg) => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Todos os botões de WhatsApp usam a constante acima ---------- */
$$('.js-wa').forEach((a) => { a.href = waUrl(a.dataset.msg || 'Olá! Vim pelo site e quero agendar um horário para o meu pet 🐾'); });

/* ---------- Topo e menu do celular ---------- */
(function () {
  const top = $('.top');
  const nav = $('#menu');
  const burger = $('.burger');
  const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); };

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); burger.focus(); } });
  document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('.top')) close(); });

  const bar = $('.progress');
  const onScroll = () => {
    top.classList.toggle('is-stuck', window.scrollY > 40);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* destaca no menu a seção que está na tela */
  if ('IntersectionObserver' in window) {
    const links = new Map($$('a', nav).map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-on'));
        const a = links.get(en.target.id);
        if (a) a.classList.add('is-on');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => io.observe(s));
  }
})();

/* ---------- Seções que aparecem ao rolar ---------- */
(function () {
  const els = $$('.reveal');
  if (calm || !('IntersectionObserver' in window)) return;
  const limit = window.innerHeight * 0.92;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.remove('wait');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => {
    if (el.getBoundingClientRect().top > limit) { el.classList.add('wait'); io.observe(el); }
  });
})();

/* ---------- Fotos e cartões que entram um a um ao rolar ---------- */
(function () {
  const els = $$('.pop, .curso, .pola');
  if (calm || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.remove('pop-wait');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.95) { el.classList.add('pop-wait'); io.observe(el); }
  });
  /* "Ver mais fotos" mostra as fotos escondidas já prontas */
  const more = $('#ver-mais');
  if (more) more.addEventListener('click', () => $$('.m-extra.pop-wait').forEach((el) => { el.classList.remove('pop-wait'); io.unobserve(el); }));
})();

/* ---------- Contadores (o HTML já traz o número final) ---------- */
(function () {
  const nums = $$('.count');
  if (calm || !('IntersectionObserver' in window) || !nums.length) return;
  const run = (el) => {
    const to = Number(el.dataset.to);
    const t0 = performance.now();
    const dur = 1500;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step); else el.textContent = String(to);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.6 });
  nums.forEach((n) => { if (n.getBoundingClientRect().top > window.innerHeight) io.observe(n); });
})();

/* ---------- Galeria: "Ver mais fotos" ---------- */
(function () {
  const grid = $('#mosaico');
  const btn = $('#ver-mais');
  if (!grid || !btn) return;
  grid.classList.add('is-short');
  btn.hidden = false;
  btn.addEventListener('click', () => {
    grid.classList.remove('is-short');
    btn.hidden = true;
    const first = $('.m-extra a', grid);
    if (first) first.focus({ preventScroll: true });
  });
})();

/* ---------- Lightbox ---------- */
(function () {
  let box, img, src, cap, items = [], idx = 0, opener = null, x0 = null;

  const build = () => {
    box = document.createElement('div');
    box.className = 'lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Foto ampliada');
    box.innerHTML =
      '<figure><picture><source type="image/webp"><img alt=""></picture></figure>' +
      '<p class="lb-cap" aria-live="polite"></p>' +
      '<button type="button" class="lb-x" aria-label="Fechar"><svg aria-hidden="true"><use href="#i-close"/></svg></button>' +
      '<button type="button" class="lb-prev" aria-label="Foto anterior"><svg aria-hidden="true"><use href="#i-chev"/></svg></button>' +
      '<button type="button" class="lb-next" aria-label="Próxima foto"><svg aria-hidden="true"><use href="#i-chev"/></svg></button>';
    img = $('img', box); src = $('source', box); cap = $('.lb-cap', box);
    $('.lb-x', box).addEventListener('click', shut);
    $('.lb-prev', box).addEventListener('click', () => go(-1));
    $('.lb-next', box).addEventListener('click', () => go(1));
    box.addEventListener('click', (e) => { if (!e.target.closest('img, button')) shut(); });
    box.addEventListener('touchstart', (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') shut();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab') {
        const f = $$('button', box);
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    document.body.appendChild(box);
  };

  const show = () => {
    const a = items[idx];
    const alt = $('img', a).alt;
    src.srcset = a.dataset.webp || '';
    img.width = Number(a.dataset.w) || 1200;
    img.height = Number(a.dataset.h) || 1600;
    img.src = a.href;
    img.alt = alt;
    cap.textContent = '';
    const n = document.createElement('span');
    n.textContent = 'Foto ' + (idx + 1) + ' de ' + items.length;
    cap.append(n, alt);
    const nx = items[(idx + 1) % items.length];
    if (nx && nx.dataset.webp) { const pre = new Image(); pre.src = nx.dataset.webp; }
  };
  const go = (d) => { idx = (idx + d + items.length) % items.length; show(); };
  const shut = () => {
    box.classList.remove('on');
    box.remove();
    document.body.classList.remove('lb-open');
    if (opener) opener.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-lb]');
    if (!a) return;
    e.preventDefault();
    if (!box) build(); else document.body.appendChild(box);
    items = $$('a[data-lb="' + a.dataset.lb + '"]').filter((el) => el.offsetParent !== null);
    idx = Math.max(0, items.indexOf(a));
    opener = a;
    show();
    document.body.classList.add('lb-open');
    requestAnimationFrame(() => box.classList.add('on'));
    $('.lb-x', box).focus();
  });
})();

/* ---------- Mapa: só carrega o Google Maps depois do clique ---------- */
(function () {
  const btn = $('.js-map');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const src = btn.dataset.src;
    if (!/^https:\/\/www\.google\.com\/maps\?/.test(src)) return;
    const f = document.createElement('iframe');
    f.title = btn.dataset.title || 'Mapa';
    f.src = src;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    const gate = btn.closest('.map-gate');
    gate.replaceWith(f);
    f.focus();
  });
})();

/* ---------- Agendamento ---------- */
(function () {
  const form = $('#form-agendar');
  if (!form) return;
  const f = form.elements;
  const addrBox = $('#campo-endereco');
  const alertBox = $('#form-alert');
  const okBox = $('#form-ok');
  const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();

  /* "Agendar este serviço" já escolhe o serviço no formulário */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-servico]');
    if (!a) return;
    f.servico.value = a.dataset.servico;
    clearErr('servico', f.servico);
    setTimeout(() => f.pet.focus({ preventScroll: true }), calm ? 0 : 650);
  });

  /* Campo de endereço só aparece (e vira obrigatório) com Táxi Dog = Sim */
  const syncTaxi = () => {
    const yes = f.taxi.value === 'Sim';
    addrBox.hidden = !yes;
    f.endereco.required = yes;
    if (!yes) clearErr('endereco', f.endereco);
  };
  $$('input[name="taxi"]', form).forEach((r) => r.addEventListener('change', syncTaxi));
  syncTaxi();

  function setErr(key, el, msg) {
    const p = $('#e-' + key);
    p.textContent = msg; p.hidden = false;
    const target = el instanceof RadioNodeList ? $('#fs-' + key) : el;
    target.setAttribute('aria-invalid', 'true');
    if (!(el instanceof RadioNodeList)) el.setAttribute('aria-describedby', 'e-' + key);
  }
  function clearErr(key, el) {
    const p = $('#e-' + key);
    if (!p) return;
    p.hidden = true; p.textContent = '';
    const target = el instanceof RadioNodeList ? $('#fs-' + key) : el;
    target.removeAttribute('aria-invalid');
  }

  const rules = [
    ['servico', () => f.servico, (v) => v ? '' : 'Escolha o serviço que você quer agendar.'],
    ['pet', () => f.pet, (v) => v ? '' : 'Conte para a gente o nome do seu pet.'],
    ['porte', () => f.porte, (v) => v ? '' : 'Escolha o porte do seu pet.'],
    ['taxi', () => f.taxi, (v) => v ? '' : 'Diga se você precisa do Táxi Dog.'],
    ['endereco', () => f.endereco, (v) => (f.taxi.value !== 'Sim' || v) ? '' : 'Informe o bairro ou o endereço para o Táxi Dog buscar o seu pet.'],
    ['tutor', () => f.tutor, (v) => v ? '' : 'Informe o seu nome.'],
  ];

  rules.forEach(([key, get]) => {
    const el = get();
    const list = el instanceof RadioNodeList ? Array.from(el) : [el];
    list.forEach((i) => i.addEventListener(i.type === 'radio' || i.tagName === 'SELECT' ? 'change' : 'input', () => { clearErr(key, el); alertBox.hidden = true; }));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    okBox.hidden = true;
    let first = null;
    rules.forEach(([key, get, test]) => {
      const el = get();
      const msg = test(clean(el.value));
      if (msg) { setErr(key, el, msg); if (!first) first = el instanceof RadioNodeList ? el[0] : el; }
      else clearErr(key, el);
    });
    if (first) {
      alertBox.textContent = 'Faltou preencher alguns campos. Confira os avisos em rosa.';
      alertBox.hidden = false;
      first.focus();
      return;
    }
    alertBox.hidden = true;

    const raca = clean(f.raca.value);
    const porte = f.porte.value;
    const taxi = f.taxi.value;
    const dia = clean(f.dia.value);
    const msg = [
      'Olá! Vim pelo site e quero agendar 🐾',
      '',
      '*Serviço:* ' + f.servico.value,
      '*Pet:* ' + clean(f.pet.value) + ' (' + (raca ? raca + ', ' : '') + 'porte ' + porte.toLowerCase() + ')',
      '*Táxi Dog:* ' + (taxi === 'Sim' ? 'sim, buscar em ' + clean(f.endereco.value) : 'não, eu levo o pet'),
      '*Tutor:* ' + clean(f.tutor.value),
      '*Melhor dia/período:* ' + (dia || 'a combinar'),
      '',
      'Aguardo a confirmação do horário e do valor. Obrigado!',
    ].join('\n');

    const url = waUrl(msg);
    $('#form-ok-link').href = url;
    okBox.hidden = false;
    const win = window.open(url, '_blank', 'noopener');
    if (win) win.opener = null;
  });
})();
