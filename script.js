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

  /* Abre o WhatsApp com a mensagem pronta */
  const WHATSAPP = '5527992249680';
  // Vai no fim de toda mensagem: quem recebe sabe de qual site veio, e quem envia sabe com quem está falando.
  const WHATSAPP_ORIGIN = '\n\n(Enviado pelo site da Solare, criado pela ClickFocus)';
  function openDemo(message) {
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message + WHATSAPP_ORIGIN), '_blank', 'noopener');
  }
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
  const isWeekend = d => d === 0 || d === 6;
  const classesOf = d => isWeekend(d) ? WEEKEND : WEEK;
  const vacancies = (d, i) => Math.floor(seeded(d + 1, i + 3) * 4);
  const vacancyLabel = n => n + (n === 1 ? ' vaga' : ' vagas');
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
    const list = classesOf(d);
    slotsEl.innerHTML = '';
    list.forEach(([time, lvl, prof], i) => {
      const vagas = vacancies(d, i);
      const row = document.createElement('div');
      row.className = 'slot' + (vagas === 0 ? ' slot--full' : '');
      row.style.animationDelay = i * 50 + 'ms';
      row.innerHTML = `<span class="slot__time">${time}</span>
        <span class="slot__info"><b>${LEVELS[lvl][0]}<span class="slot__tag ${LEVELS[lvl][1]}">${vagas === 0 ? 'lotada' : vacancyLabel(vagas)}</span></b><small>${prof} · 1h de aula</small></span>`;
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

  /* Cartões do topo: a próxima turma com vaga sai da mesma grade mostrada em Horários */
  (() => {
    const now = new Date();
    const clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    $('#bar-hours').textContent = `Bar aberto até ${isWeekend(today) ? '20h' : '23h'}`;
    for (let i = 0; i < 7; i++) {
      const d = (today + i) % 7;
      const at = classesOf(d).findIndex(([time], k) => (i > 0 || time > clock) && vacancies(d, k) > 0);
      if (at < 0) continue;
      const [time, lvl] = classesOf(d)[at];
      const day = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : DAY_FULL[d];
      const hour = time.endsWith(':00') ? `${+time.slice(0, 2)}h` : `${+time.slice(0, 2)}h${time.slice(3)}`;
      $('#next-class').textContent = `Próxima turma · ${day}, ${hour}`;
      $('#next-class-info').textContent = `${LEVELS[lvl][0]} · ${vacancyLabel(vacancies(d, at))}`;
      return;
    }
  })();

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
  /* Regras do aluguel: a partida inteira precisa caber no funcionamento e nos horários livres */
  const FIRST_HOUR = 7;
  const LAST_HOUR = 21;
  const closingHour = d => isWeekend(d) ? 20 : 23;
  const DURATIONS = { 60: '1h', 90: '1h30', 120: '2h' };
  const hourLabel = min => `${String(Math.floor(min / 60)).padStart(2, '0')}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
  const dateOf = value => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); };
  // Ocupação simulada, a mesma de sempre: cada hora de saída vale um intervalo de 1h.
  const isTaken = (date, h) => h <= LAST_HOUR && seeded(date.split('-').reduce((a, n) => a + +n, 0), h) < 0.32;
  // Devolve o motivo que impede a partida, ou null quando ela cabe.
  function bookingProblem(date, h, dur) {
    const now = new Date();
    const day = dateOf(date).getDay();
    const start = h * 60, end = start + dur, close = closingHour(day);
    if (date < iso(now) || (date === iso(now) && h <= now.getHours())) return `O horário das ${hourLabel(start)} já passou.`;
    if (end > close * 60) return `${hourLabel(start)} por ${DURATIONS[dur]} passa do fechamento, às ${close}h.`;
    for (let k = h; k * 60 < end; k++) {
      if (isTaken(date, k)) return `A quadra não está livre das ${hourLabel(start)} às ${hourLabel(end)}.`;
    }
    return null;
  }

  /* A quadra na hora do jogo: a faixa acompanha a hora de início escolhida */
  const court = $('#court');
  const LIGHTS = [[9, 'morning', 'luz da manhã'], [15, 'day', 'sol alto'], [17, 'afternoon', 'fim de tarde'], [18, 'sunset', 'pôr do sol'], [19, 'dusk', 'anoitecer'], [LAST_HOUR, 'night', 'luzes acesas']];
  function paintCourt(time) {
    const light = time && LIGHTS.find(([until]) => +time <= until);
    $('#book-hour').textContent = light ? `${hourLabel(time * 60)} · ${light[2]}` : '';
    const next = light ? light[1] : 'none';
    if (court.dataset.light !== next) court.dataset.light = next;
  }

  for (let h = FIRST_HOUR; h <= LAST_HOUR; h++) {
    const l = document.createElement('label');
    l.className = 'chip';
    l.innerHTML = `<input name="time" type="radio" value="${h}"/><span>${hourLabel(h * 60)}</span>`;
    timesBox.append(l);
  }
  let warning = '';
  // Atualiza os horários sem recriar os controles, para não perder o foco. Uma hora que deixou de caber é limpa, nunca trocada por outra.
  function refreshTimes() {
    const fd = new FormData(book);
    const date = fd.get('date'), dur = +fd.get('dur');
    let anyFree = false;
    $$('input', timesBox).forEach(input => {
      const problem = bookingProblem(date, +input.value, dur);
      if (problem && input.checked) { input.checked = false; warning = problem; }
      input.disabled = !!problem;
      input.parentElement.title = problem || '';
      if (!problem) anyFree = true;
    });
    if (!anyFree) warning = `Nenhum horário livre para ${DURATIONS[dur]} nesse dia.`;
    return anyFree;
  }
  function summary() {
    const fd = new FormData(book);
    const date = fd.get('date'), time = fd.get('time'), dur = +fd.get('dur'), players = fd.get('players');
    const txt = $('#book-text'), price = $('#book-price');
    paintCourt(time);
    if (!time) {
      const ask = !timesBox.querySelector('input:not(:disabled)') ? (dur > 60 ? 'Escolha outro dia ou menos tempo de jogo' : 'Escolha outro dia') : 'Escolha um horário disponível';
      $('#court-note').innerHTML = `${warning}<b>${ask}</b>`;
      txt.textContent = warning ? `${warning} ${ask}.` : ask;
      price.textContent = '—';
      return null;
    }
    const dt = dateOf(date);
    const h = +time;
    const end = hourLabel(h * 60 + dur);
    const hourly = isWeekend(dt.getDay()) || h >= 17 ? 100 : 80;
    const total = Math.round((hourly * dur) / 60);
    const when = `${DAY_FULL[dt.getDay()]}, ${fmt.format(dt)}, das ${String(h).padStart(2, '0')}h às ${end}`;
    txt.textContent = `${when} · ${players} jogadores`;
    price.textContent = 'R$ ' + total;
    return `Olá! Quero reservar uma quadra:\n• Dia: ${when}\n• Jogadores: ${players}\n• Valor informado no site: R$ ${total}\nPodem confirmar?`;
  }
  book.addEventListener('change', e => {
    if (e.target.name !== 'players') warning = '';
    if (e.target.name === 'date' || e.target.name === 'dur') refreshTimes();
    summary();
  });
  book.addEventListener('submit', e => {
    e.preventDefault();
    // Confere de novo: a página pode ter ficado aberta e a hora escolhida ter passado.
    refreshTimes();
    const msg = summary();
    if (!msg) { (timesBox.querySelector('input:not(:disabled)') || $('input[name="date"]:checked', daysBox)).focus(); return; }
    openDemo(msg);
  });
  // Abre no primeiro dia que ainda tem horário livre (à noite, "hoje" já pode estar cheio).
  for (const dayInput of $$('input[name="date"]', daysBox)) {
    dayInput.checked = true;
    if (refreshTimes()) { timesBox.querySelector('input:not(:disabled)').checked = true; break; }
  }
  warning = '';
  summary();
  requestAnimationFrame(() => requestAnimationFrame(() => court.classList.add('is-live')));

  /* O primeiro saque: toca uma vez por sessão, quando saída e chegada da bola estão na tela */
  (() => {
    const root = document.documentElement;
    if (!root.classList.contains('saque')) return;
    window.solareSaque = true;
    const scene = $('.scene');
    const FROM = [161, 391], CTRL = [262, 132], TO = [386, 238], RADIUS = 14;
    const EASE = 'cubic-bezier(.22, 1, .36, 1)';
    const GESTURES = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'];
    let anims = [], started = false, over = false, seen = false, settle = 0;

    // Quadro de chegada: é o próprio desenho, sem nenhum efeito por cima.
    function finish() {
      if (over) return;
      over = true;
      clearTimeout(settle);
      root.classList.remove('saque');
      anims.forEach(a => a.cancel());
      GESTURES.forEach(g => window.removeEventListener(g, finish));
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      window.removeEventListener('hashchange', finish);
      try { sessionStorage.setItem('solare-saque', '1'); } catch (e) {}
    }

    function play() {
      if (over || started) return;
      started = true;
      try { sessionStorage.setItem('solare-saque', '1'); } catch (e) {}
      const go = (sel, frames, delay, duration, easing = 'linear') => $$(sel).forEach(el =>
        anims.push(el.animate(frames, { delay, duration, easing, fill: 'both' })));
      // Avanço constante na curva: a gravidade vem do próprio arco. O rastro usa a distância já percorrida.
      const N = 28, pts = [], len = [0];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        pts.push([0, 1].map(k => (1 - t) ** 2 * FROM[k] + 2 * t * (1 - t) * CTRL[k] + t * t * TO[k]));
        if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      go('.scene__sun', [{ transform: 'translateY(18px)' }, { transform: 'none' }], 0, 640, EASE);
      go('.scene__glint', [{ opacity: 0 }, { opacity: 1 }], 0, 640, EASE);
      go('.scene__racket', [{ transform: 'rotate(0deg)', easing: 'cubic-bezier(.4, 0, .2, 1)' }, { transform: 'rotate(-4deg)', offset: .6, easing: 'cubic-bezier(.4, 0, .2, 1)' }, { transform: 'rotate(0deg)' }], 160, 180);
      go('.scene__ball', pts.map(p => ({ transform: `translate(${p[0] - TO[0]}px, ${p[1] - TO[1]}px)` })), 340, 700);
      go('.scene__reveal', len.map(l => ({ strokeDashoffset: 1 - l / len[N] })), 340, 700);
      go('.float-card', [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], 1040, 320, EASE);
      root.classList.remove('saque');
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      GESTURES.forEach(g => window.addEventListener(g, finish, { passive: true }));
      Promise.all(anims.map(a => a.finished)).then(finish, () => {});
    }

    function check() {
      if (over || started) return;
      clearTimeout(settle);
      const box = scene.getBoundingClientRect();
      const y = v => box.top + (v / 560) * box.height;
      const top = header.getBoundingClientRect().bottom, bottom = window.innerHeight;
      const high = y(TO[1] - 60), low = y(FROM[1] + RADIUS); // -60: ponto mais alto do arco
      if (low - high > (bottom - top) * .8 || box.bottom < top) return finish();
      const visible = high >= top && low <= bottom;
      if (visible) { seen = true; settle = setTimeout(play, window.scrollY > 8 ? 140 : 0); }
      else if (seen) finish();
    }
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    window.addEventListener('hashchange', finish);
    requestAnimationFrame(check);
  })();
})();
