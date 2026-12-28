/* Versión estática: só interaccións de carta, zonas, reserva e cookies (sen animacións nin scroll) */
(() => {
  'use strict';
  const WA_NUMBER = '34618135887';

  /* Menú móbil */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    navToggle.setAttribute('aria-label', open ? 'Abrir menú' : 'Pechar menú');
    mobileMenu.hidden = open;
    document.body.style.overflow = open ? '' : 'hidden';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.hidden = true;
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }));

  /* Pestañas da carta */
  const tabs = [...document.querySelectorAll('.tab')];
  const panels = [...document.querySelectorAll('.menu__panel')];
  const activateTab = tab => {
    tabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => {
      const active = panel.dataset.panel === tab.dataset.tab;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        activateTab(next);
        next.focus();
      }
    });
  });

  /* Estado de apertura (hora de Galicia) */
  const status = document.getElementById('openStatus');
  if (status) {
    const text = status.querySelector('.status__text');
    const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hour12: false }).format(new Date()));
    if (hour >= 7 && hour < 23) text.textContent = 'Aberto agora · de luns a domingo, desde as 07:00';
    else if (hour < 7) { status.classList.add('is-closed'); text.textContent = 'Abre hoxe ás 07:00 · de luns a domingo'; }
    else text.textContent = 'Aberto de luns a domingo · desde as 07:00 (peche: consultar)';
  }

  /* Selector de zonas */
  const ZONES = {
    terraza: { label: 'Terraza / entrada', img: 'assets/eureka-entretenimiento-19-scaled.jpg', alt: 'Entrada e terraza da Cervexería Eureka con bancos e mesas', desc: 'Bancos e mesas á entrada, ao aire libre, baixo o letreiro da casa.' },
    barra: { label: 'Barra e café', img: 'assets/eureka-slider4.jpg', alt: 'Barra da cervexaría coa máquina de café e o letreiro Eureka', desc: 'Xunto á barra, con café recén feito e cervexa ben fría; ideal para tapas e conversa.' },
    salon: { label: 'Salón principal', img: 'assets/eureka-entretenimiento-16-scaled.jpg', alt: 'Salón principal con mesas de madeira e iluminación cálida', desc: 'Mesas amplas e luz cálida para comidas e cenas tranquilas (16 mesas, 100 comensais).' },
    familia: { label: 'Xunto a EurekaPark', img: 'assets/eureka-slider5.jpg', alt: 'Mesas familiares xunto ao mural de EurekaPark', desc: 'Ao lado do parque e do mural: os cativos entretidos mentres ti tomas o aperitivo.' }
  };
  const zoneButtons = [...document.querySelectorAll('.zone')];
  zoneButtons.forEach(btn => btn.addEventListener('click', () => {
    const zone = ZONES[btn.dataset.zone];
    if (!zone) return;
    zoneButtons.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    document.getElementById('zoneImg').src = zone.img;
    document.getElementById('zoneImg').alt = zone.alt;
    document.getElementById('zoneTitle').textContent = zone.label;
    document.getElementById('zoneDesc').textContent = zone.desc;
    document.getElementById('fZone').value = zone.label;
  }));

  /* Reserva por WhatsApp */
  const form = document.getElementById('reserveForm');
  const error = document.getElementById('formError');
  const topicSelect = document.getElementById('fTopic');
  const dateInput = document.getElementById('fDate');
  const today = new Date();
  dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.value = dateInput.min;
  document.querySelectorAll('[data-reserve-topic]').forEach(link => link.addEventListener('click', () => { topicSelect.value = link.dataset.reserveTopic; }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const date = String(data.get('date') || '').trim();
    const time = String(data.get('time') || '').trim();
    const people = String(data.get('people') || '').trim();
    const topic = String(data.get('topic') || 'mesa');
    const zone = String(data.get('zone') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    const topics = { mesa: 'mesa / comida', tapas: 'tapas e cervexas', festa: 'cumpreanos / EurekaPark', encargo: 'comida por encargo' };
    if (!name || !phone || !date || !time || !people) {
      error.hidden = false;
      error.textContent = 'Por favor, completa nome, teléfono, data, hora e número de persoas.';
      return;
    }
    error.hidden = true;
    const msg = [
      'Ola Cervexería Eureka! Quero facer unha reserva:',
      zone ? `• Zona: ${zone}` : '',
      `• Nome: ${name}`, `• Teléfono: ${phone}`, `• Data: ${date} ás ${time}`,
      `• Persoas: ${people}`, `• Motivo: ${topics[topic] || topic}`,
      notes ? `• Notas: ${notes}` : '', 'Grazas!'
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  /* Cookies */
  const cookies = document.getElementById('cookies');
  if (cookies && !localStorage.getItem('eureka-cookies')) {
    cookies.hidden = false;
    ['cookieAccept', 'cookieReject'].forEach(id => document.getElementById(id).addEventListener('click', () => {
      localStorage.setItem('eureka-cookies', id === 'cookieAccept' ? 'all' : 'essential');
      cookies.hidden = true;
    }));
  }
})();
