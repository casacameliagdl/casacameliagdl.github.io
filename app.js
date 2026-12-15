/* Casa Camelia — interacciones */
(() => {
  const WA = '523332553164';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;

  /* Horario real: lunes a viernes 10–20, sábado 10–15, domingo cerrado */
  const HOURS = { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 15] };
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // Hora de Guadalajara, sin importar dónde esté quien visita la página
  function gdlNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).reduce((o, p) => (o[p.type] = p.value, o), {});
    return new Date(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  }
  const fmtH = h => `${h}:00`;

  /* Momento de carga del hero */
  const heroImg = $('.mirror-glass img');
  const reveal = () => requestAnimationFrame(() => root.classList.add('loaded'));
  if (heroImg && !heroImg.complete) { heroImg.addEventListener('load', reveal, { once: true }); heroImg.addEventListener('error', reveal, { once: true }); setTimeout(reveal, 1200); }
  else reveal();

  /* Navegación */
  const nav = $('.nav'), burger = $('.burger');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = '';
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) burger.click(); });

  /* Abierto ahora + tabla de horario */
  const now = gdlNow(), d = now.getDay(), hr = now.getHours() + now.getMinutes() / 60;
  const st = $('#status'), stT = $('#statusText');
  if (HOURS[d] && hr >= HOURS[d][0] && hr < HOURS[d][1]) {
    st.classList.add('open');
    stT.textContent = `Abierto ahora, hasta las ${fmtH(HOURS[d][1])}`;
  } else {
    let n = 1; while (!HOURS[(d + n) % 7]) n++;
    const nd = (d + n) % 7, opensToday = HOURS[d] && hr < HOURS[d][0];
    stT.textContent = opensToday ? `Cerrado por ahora. Abrimos hoy a las ${fmtH(HOURS[d][0])}`
      : `Cerrado por ahora. Abrimos ${n === 1 ? 'mañana' : 'el ' + DAYS[nd]} a las ${fmtH(HOURS[nd][0])}`;
  }
  const tb = $('#hours tbody');
  tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<tr${i === d ? ' class="today"' : ''}><td>${DAYS[i][0].toUpperCase() + DAYS[i].slice(1)}${i === d ? ' (hoy)' : ''}</td><td>${HOURS[i] ? `${fmtH(HOURS[i][0])} a ${fmtH(HOURS[i][1])}` : 'Cerrado'}</td></tr>`).join('');
  $('#yr').textContent = now.getFullYear();

  /* Pestañas de la carta */
  const tabs = $$('[role="tab"]');
  function openTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => openTab(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
      if (k === undefined) return;
      e.preventDefault(); openTab(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });
  function showRitual(id) {
    const el = document.getElementById(id); if (!el) return;
    const panel = el.closest('[role="tabpanel"]');
    openTab($(`[aria-controls="${panel.id}"]`));
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#r-"]');
    if (a) { e.preventDefault(); showRitual(a.getAttribute('href').slice(1)); }
  });

  /* ¿Qué le pide tu piel? — recomendaciones basadas en la descripción de cada ritual */
  const PICKS = {
    acne: [['Signature Camelia', 'Se diseña desde cero para tratar acné y lo que tu piel necesite.'], ['Celluma', 'Luz LED para calmar y revitalizar, ideal en acné.'], ['Carbon', 'Láser y carbón activado que limpia profundo, sin downtime.'], ['Luz Cutánea', 'Micropunciones que estimulan la regeneración: acné, poros y cicatrices.']],
    poros: [['Purify', 'Desobstruye poros y remueve puntos negros y células muertas.'], ['Carbon', 'Limpieza profunda con láser y carbón activado.'], ['Luz Cutánea', 'Regeneración que mejora la apariencia de los poros.']],
    brillo: [['Glow', 'Para recuperar la luminosidad de tu piel.'], ['Peel', 'Renueva, perfecciona la textura e ilumina.'], ['Carbon', 'Mejora e ilumina con efecto inmediato.']],
    manchas: [['Signature Camelia', 'Tratamiento personalizado para hiperpigmentación.'], ['Lumiere', 'Unifica el tono en axilas, codos, ingles o rodillas.']],
    sensible: [['Glow', 'Facial hidratante y/o desensibilizante.'], ['Celluma', 'Luz LED que calma la piel sensible.'], ['Signature Camelia', 'Personalizado para sensibilidad y deshidratación.']],
    lineas: [['Wrinkless', 'Suaviza arrugas y líneas de expresión.'], ['Luz Cutánea', 'Ideal para líneas y cicatrices.'], ['Carbon', 'También trabaja líneas y cicatrices.']],
    firmeza: [['Lift In', 'Mejora la apariencia de la flacidez y redefine el óvalo facial.'], ['Wrinkless', 'Devuelve elasticidad: piel más lisa y firme.']],
    estres: [['Relajante Cam', 'Masaje para liberar tensión y descansar de verdad.'], ['Signature Premium', 'Cosmética de lujo y masaje experto en un ritual sensorial.']]
  };
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const picks = $('#picks');
  $$('#concerns button').forEach(b => b.addEventListener('click', () => {
    $$('#concerns button').forEach(x => x.setAttribute('aria-pressed', x === b));
    picks.innerHTML = `<ul style="--n:${PICKS[b.dataset.c].length}">` + PICKS[b.dataset.c].map(([name, why]) => {
      const r = document.getElementById('r-' + slug(name));
      const price = r ? $('.r-price', r).textContent : '', dur = r ? $('.r-dur', r).textContent : '';
      return `<li><h3>${name}</h3><p class="why">${why}</p><div class="row"><span class="price">${price}</span><span>${dur}</span></div><a href="#r-${slug(name)}">Ver en la carta</a></li>`;
    }).join('') + '</ul>';
  }));

  /* Antes y después */
  const ba = $('#ba');
  if (ba) {
    const range = $('input', ba);
    const set = v => ba.style.setProperty('--pos', v + '%');
    range.addEventListener('input', () => set(range.value)); set(range.value);
  }

  /* Agenda por WhatsApp */
  const svc = $('#agSvc'), daysEl = $('#agDays'), timesEl = $('#agTimes'), first = $('#agFirst'), sum = $('#agSum'), btn = $('#agBtn');
  const open = [];
  for (let i = 0; open.length < 10 && i < 21; i++) {
    const x = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const h = HOURS[x.getDay()]; if (!h) continue;
    if (i === 0 && hr >= h[1] - 1) continue; // hoy ya no hay horarios
    open.push(x);
  }
  let day = 0, time = null;
  function slots() {
    const x = open[day], [a, b] = HOURS[x.getDay()], isToday = x.toDateString() === new Date(now.getFullYear(), now.getMonth(), now.getDate()).toDateString();
    const out = []; for (let t = a; t < b; t++) out.push({ t, past: isToday && t <= hr + .5 }); return out;
  }
  const dayLabel = x => `${DAYS[x.getDay()]} ${x.getDate()} de ${MONTHS[x.getMonth()]}`;
  function render() {
    daysEl.innerHTML = open.map((x, i) => `<button type="button" data-d="${i}" aria-pressed="${i === day}" aria-label="${dayLabel(x)}">${DAYS_SHORT[x.getDay()]}<b>${x.getDate()}</b></button>`).join('');
    const sl = slots();
    if (time !== null && !sl.some(s => s.t === time && !s.past)) time = null;
    timesEl.innerHTML = sl.map(s => `<button type="button" data-t="${s.t}" aria-pressed="${s.t === time}" ${s.past ? 'disabled' : ''}>${fmtH(s.t)}</button>`).join('');
    const x = open[day], name = svc.value;
    sum.innerHTML = `Vas a pedir <b>${name}</b> el <b>${dayLabel(x)}</b>${time !== null ? ` a las <b>${fmtH(time)}</b>` : ', elige una hora'}.`;
    const msg = `Hola, Casa Camelia 🌸 Me gustaría agendar ${name === 'Valoración de piel' ? 'una valoración de piel' : name} el ${dayLabel(x)}${time !== null ? ` a las ${fmtH(time)}` : ''}. ${first.checked ? 'Es mi primera vez con ustedes.' : 'Ya soy clienta.'} ¿Tienen espacio?`;
    btn.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }
  daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { day = +b.dataset.d; render(); } });
  timesEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { time = +b.dataset.t; render(); } });
  svc.addEventListener('change', render); first.addEventListener('change', render);
  document.addEventListener('click', e => {
    const b = e.target.closest('.r-book'); if (!b) return;
    const v = b.dataset.svc; if ([...svc.options].some(o => o.value === v)) svc.value = v;
    render(); $('#agenda').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => svc.focus({ preventScroll: true }), 600);
  });
  if (open.length) render();

  /* El botón flotante se oculta cuando ya estás en la agenda */
  const fl = $('.wa-float'), ag = $('#agenda');
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => fl.classList.toggle('hide', en.isIntersecting), { threshold: .25 }).observe(ag);
})();
