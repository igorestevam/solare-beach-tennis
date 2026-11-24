(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  document.documentElement.classList.add('js');

  /* Cabeçalho e menu */
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Revelar ao rolar */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else $$('.reveal').forEach(el => el.classList.add('is-in'));

  /* Modal de demonstração (nenhuma mensagem é enviada) */
  const modal = $('#demo-modal');
  const msgEl = $('#demo-msg');
  let lastFocus = null;
  function openDemo(message) {
    lastFocus = document.activeElement;
    msgEl.textContent = message;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    $('.demo-modal__x', modal).focus();
  }
  function closeDemo() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    lastFocus?.focus();
  }
  $$('.demo-modal__x, .demo-modal__close', modal).forEach(b => b.addEventListener('click', closeDemo));
  modal.addEventListener('click', e => { if (e.target === modal) closeDemo(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeDemo();
    if (e.key === 'Tab' && modal.classList.contains('is-open')) {
      const f = $$('a[href], button', modal);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-wa]');
    if (t) openDemo(t.dataset.wa);
  });

  /* Grade de horários */
  const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const DAY_FULL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const LEVELS = {
    ini: ['Iniciante', 'tag--ini'], int: ['Intermediário', 'tag--int'],
    ava: ['Avançado', 'tag--ava'], kid: ['Kids', 'tag--kid']
  };
  const WEEK = [
    ['06:30', 'int', 'Prof. Caio'], ['07:30', 'ini', 'Prof.ª Lia'], ['17:00', 'kid', 'Prof.ª Bia'],
    ['18:00', 'ini', 'Prof.ª Lia'], ['19:00', 'int', 'Prof. Caio'], ['20:00', 'ava', 'Prof. Rafa'], ['21:00', 'ini', 'Prof. Rafa']
  ];
  const WEEKEND = [['08:00', 'ini', 'Prof.ª Lia'], ['09:00', 'int', 'Prof. Caio'], ['10:00', 'kid', 'Prof.ª Bia'], ['16:00', 'ava', 'Prof. Rafa']];
  const seeded = (a, b) => ((a * 9301 + b * 49297) % 233280) / 233280;
  const daysEl = $('#days');
  const slotsEl = $('#slots');
  const today = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day';
    b.setAttribute('role', 'tab');
    b.dataset.day = d;
    b.innerHTML = `${DAY_NAMES[d]}<small>${d === today ? 'hoje' : (d === 0 || d === 6 ? 'fim de semana' : '&nbsp;')}</small>`;
    b.addEventListener('click', () => selectDay(d));
    daysEl.append(b);
  });
  function selectDay(d) {
    $$('.day', daysEl).forEach(b => {
      const on = +b.dataset.day === d;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    const list = d === 0 || d === 6 ? WEEKEND : WEEK;
    slotsEl.innerHTML = '';
    list.forEach(([time, lvl, prof], i) => {
      const vagas = Math.floor(seeded(d + 1, i + 3) * 4);
      const row = document.createElement('div');
      row.className = 'slot' + (vagas === 0 ? ' slot--full' : '');
      row.style.animationDelay = i * 50 + 'ms';
      row.innerHTML = `<span class="slot__time">${time}</span>
        <span class="slot__info"><b>${LEVELS[lvl][0]}<span class="slot__tag ${LEVELS[lvl][1]}">${vagas === 0 ? 'lotada' : vagas + (vagas === 1 ? ' vaga' : ' vagas')}</span></b><small>${prof} · 1h de aula</small></span>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--ghost';
      btn.textContent = vagas === 0 ? 'Sem vagas' : 'Quero essa turma';
      if (vagas === 0) btn.disabled = true;
      else btn.dataset.wa = `Olá! Quero participar da turma ${LEVELS[lvl][0].toLowerCase()} de ${DAY_FULL[d]} às ${time} (${prof}).`;
      row.append(btn);
      slotsEl.append(row);
    });
  }
  daysEl.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const tabs = $$('.day', daysEl);
    const i = tabs.indexOf(document.activeElement);
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    next.focus(); next.click();
  });
  selectDay(today);

  /* Reserva de quadra */
  const book = $('#book');
  const daysBox = $('#book-days');
  const timesBox = $('#book-times');
  const fmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
  const base = new Date();
  const iso = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  for (let i = 0; i < 7; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const label = i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : DAY_NAMES[dt.getDay()];
    const l = document.createElement('label');
    l.className = 'chip';
    l.innerHTML = `<input name="date" type="radio" value="${iso(dt)}" ${i === 0 ? 'checked' : ''}/><span>${label}<small>${fmt.format(dt)}</small></span>`;
    daysBox.append(l);
  }
  function renderTimes() {
    const date = new FormData(book).get('date');
    const prev = new FormData(book).get('time');
    const seed = date.split('-').reduce((a, n) => a + +n, 0);
    const nowH = new Date().getHours();
    const isToday = date === iso(base);
    timesBox.innerHTML = '';
    for (let h = 7; h <= 21; h++) {
      const busy = seeded(seed, h) < 0.32 || (isToday && h <= nowH);
      const l = document.createElement('label');
      l.className = 'chip';
      l.innerHTML = `<input name="time" type="radio" value="${h}" ${busy ? 'disabled' : ''} ${!busy && String(h) === prev ? 'checked' : ''}/><span>${String(h).padStart(2, '0')}h</span>`;
      timesBox.append(l);
    }
  }
  function summary() {
    const fd = new FormData(book);
    const date = fd.get('date'), time = fd.get('time'), dur = +fd.get('dur'), players = fd.get('players');
    const txt = $('#book-text'), price = $('#book-price');
    if (!time) { txt.textContent = 'Escolha um horário disponível'; price.textContent = '—'; return null; }
    const [y, m, d] = date.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const h = +time;
    const endMin = h * 60 + dur;
    const end = `${String(Math.floor(endMin / 60)).padStart(2, '0')}h${endMin % 60 ? String(endMin % 60).padStart(2, '0') : ''}`;
    const weekend = dt.getDay() === 0 || dt.getDay() === 6;
    const hourly = weekend || h >= 17 ? 100 : 80;
    const total = Math.round((hourly * dur) / 60);
    const when = `${DAY_FULL[dt.getDay()]}, ${fmt.format(dt)}, das ${String(h).padStart(2, '0')}h às ${end}`;
    txt.textContent = `${when} · ${players} jogadores`;
    price.textContent = 'R$ ' + total;
    return `Olá! Quero reservar uma quadra:\n• Dia: ${when}\n• Jogadores: ${players}\n• Valor informado no site: R$ ${total}\nPodem confirmar?`;
  }
  book.addEventListener('change', e => { if (e.target.name === 'date') renderTimes(); summary(); });
  book.addEventListener('submit', e => {
    e.preventDefault();
    const msg = summary();
    if (!msg) { timesBox.querySelector('input:not(:disabled)')?.focus(); return; }
    openDemo(msg);
  });
  // Abre no primeiro dia que ainda tem horário livre (à noite, "hoje" já pode estar cheio).
  for (const dayInput of $$('input[name="date"]', daysBox)) {
    dayInput.checked = true;
    renderTimes();
    const firstFree = timesBox.querySelector('input:not(:disabled)');
    if (firstFree) { firstFree.checked = true; break; }
  }
  summary();
})();
