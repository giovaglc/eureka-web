/* Cervexería Eureka — interaccións e scroll dinámico */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA_NUMBER = '34618135887'; // 618 13 58 87

  /* ---------- Navegación ---------- */
  const nav = document.getElementById('nav');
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

  /* ---------- Reveal ao facer scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Parallax + progreso ---------- */
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  const progress = document.getElementById('scrollProgress');
  const hero = document.querySelector('.hero');
  const signature = document.querySelector('.signature');
  const sigCards = [...document.querySelectorAll('.sig-card')];
  const sigMeter = document.getElementById('signatureMeter');

  // Viaxes a pantalla completa: cámara en movemento + cortes secos
  const journeys = [...document.querySelectorAll('[data-journey]')].map(section => {
    const frames = [...section.querySelectorAll('.journey__frame')];
    const word = section.querySelector('[data-journey-word]');
    const title = section.querySelector('[data-journey-title]');
    const copy = section.querySelector('[data-journey-copy]');
    const counter = section.querySelector('[data-journey-count]');
    const progressBar = section.querySelector('[data-journey-progress]');
    const dotsWrap = section.querySelector('[data-journey-dots]');
    const dots = frames.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'journey__dot';
      b.setAttribute('aria-label', `Ir á escena ${i + 1} de ${frames.length}`);
      b.addEventListener('click', () => {
        const total = section.offsetHeight - innerHeight;
        const top = section.offsetTop + ((i + .5) / frames.length) * total;
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      });
      dotsWrap.appendChild(b);
      return b;
    });
    return { section, frames, word, title, copy, counter, progressBar, dots, active: -1 };
  });

  const setJourneyStop = (j, idx) => {
    j.active = idx;
    j.frames.forEach((f, i) => f.classList.toggle('is-active', i === idx));
    const frame = j.frames[idx];
    j.word.textContent = frame.dataset.word || '';
    j.title.textContent = frame.dataset.title || '';
    j.copy.textContent = frame.dataset.copy || '';
    j.counter.textContent = String(idx + 1).padStart(2, '0');
    j.dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      if (i === idx) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
  };
  journeys.forEach(j => setJourneyStop(j, 0));

  let ticking = false;

  const onFrame = () => {
    const y = window.scrollY;
    document.documentElement.style.setProperty('--scrollY', y);

    nav.classList.toggle('is-scrolled', y > 40);

    if (hero && progress) {
      progress.style.width = Math.min(100, (y / Math.max(hero.offsetHeight, 1)) * 100) + '%';
    }

    if (!reduced && innerWidth > 980) {
      parallaxEls.forEach(el => {
        const rect = el.parentElement.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > innerHeight + 200) return;
        const speed = parseFloat(el.dataset.parallax) || .2;
        const shift = Math.max(-140, Math.min(140, (-rect.top + innerHeight * .3) * speed * .35));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    } else {
      parallaxEls.forEach(el => el.style.transform = '');
    }

    // Viaxes: corte seco de escena + movemento de cámara ligado ao scroll
    journeys.forEach(j => {
      const rect = j.section.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > innerHeight + 100) return;
      const total = j.section.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(.9999, -rect.top / Math.max(total, 1)));
      const scaled = p * j.frames.length;
      const idx = Math.min(j.frames.length - 1, Math.floor(scaled));
      const t = Math.max(0, Math.min(1, scaled - idx));
      if (idx !== j.active) setJourneyStop(j, idx);
      j.progressBar.style.width = (p * 100).toFixed(2) + '%';
      if (!reduced) {
        const frame = j.frames[idx];
        const img = frame.querySelector('img');
        const nat = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.5;
        const vw = innerWidth, vh = innerHeight;
        // Tamaño natural segundo a relación de aspecto: nunca se amplía durante o scroll (cero zoom)
        const w = nat > vw / vh ? Math.round(vh * nat) : vw;
        const h = nat > vw / vh ? vh : Math.round(vw / nat);
        if (img.style.width !== w + 'px') { img.style.width = w + 'px'; img.style.height = h + 'px'; }
        const maxX = Math.max(0, w - vw);
        const maxY = Math.max(0, h - vh);
        const [ax, bx, ay, by] = (frame.dataset.pan || '0,1,0.5,0.5').split(',').map(Number);
        const tx = -maxX * (ax + (bx - ax) * t);
        const ty = -maxY * (ay + (by - ay) * t);
        img.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        j.word.style.transform = `translate3d(${(vw * .04 + vw * .22 * t).toFixed(1)}px, 0, 0)`;
      }
    });

    // Sección "Os nosos clásicos": cambia de prato segundo o avance do scroll
    if (signature && sigCards.length && innerWidth > 980 && !reduced) {
      const rect = signature.getBoundingClientRect();
      const total = signature.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(1, -rect.top / Math.max(total, 1)));
      const idx = Math.min(sigCards.length - 1, Math.floor(p * sigCards.length));
      sigCards.forEach((card, i) => card.classList.toggle('is-active', i === idx));
      if (sigMeter) sigMeter.style.width = (p * 100) + '%';
    }

    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
  }, { passive: true });
  addEventListener('resize', onFrame);
  onFrame();
  document.querySelectorAll('.journey__frame img').forEach(img => img.addEventListener('load', () => requestAnimationFrame(onFrame)));

  /* ---------- Pestañas da carta ---------- */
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

  /* ---------- Estado de apertura (hora de Galicia) ---------- */
  const status = document.getElementById('openStatus');
  if (status) {
    const text = status.querySelector('.status__text');
    const hour = Number(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid', hour: '2-digit', hour12: false
    }).format(new Date()));
    if (hour >= 7 && hour < 23) {
      text.textContent = 'Aberto agora · de luns a domingo, desde as 07:00';
    } else if (hour < 7) {
      status.classList.add('is-closed');
      text.textContent = 'Abre hoxe ás 07:00 · de luns a domingo';
    } else {
      text.textContent = 'Aberto de luns a domingo · desde as 07:00 (peche: consultar)';
    }
  }

  /* ---------- Selector de zonas (foto real + mensaxe) ---------- */
  const ZONES = {
    terraza: {
      label: 'Terraza / entrada',
      img: 'assets/eureka-entretenimiento-19-scaled.jpg',
      alt: 'Entrada e terraza da Cervexería Eureka con bancos e mesas',
      desc: 'Bancos e mesas á entrada, ao aire libre, baixo o letreiro da casa.'
    },
    barra: {
      label: 'Barra e café',
      img: 'assets/eureka-slider4.jpg',
      alt: 'Barra da cervexaría coa máquina de café e o letreiro Eureka',
      desc: 'Xunto á barra, con café recén feito e cervexa ben fría; ideal para tapas e conversa.'
    },
    salon: {
      label: 'Salón principal',
      img: 'assets/eureka-entretenimiento-16-scaled.jpg',
      alt: 'Salón principal con mesas de madeira e iluminación cálida',
      desc: 'Mesas amplas e luz cálida para comidas e cenas tranquilas (16 mesas, 100 comensais).'
    },
    familia: {
      label: 'Xunto a EurekaPark',
      img: 'assets/eureka-slider5.jpg',
      alt: 'Mesas familiares xunto ao mural de EurekaPark',
      desc: 'Ao lado do parque e do mural: os cativos entretidos mentres ti tomas o aperitivo.'
    }
  };
  const zoneButtons = [...document.querySelectorAll('.zone')];
  const zoneImg = document.getElementById('zoneImg');
  const zoneTitle = document.getElementById('zoneTitle');
  const zoneDesc = document.getElementById('zoneDesc');
  const zoneInput = document.getElementById('fZone');
  zoneButtons.forEach(btn => btn.addEventListener('click', () => {
    const zone = ZONES[btn.dataset.zone];
    if (!zone) return;
    zoneButtons.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    zoneImg.src = zone.img;
    zoneImg.alt = zone.alt;
    zoneTitle.textContent = zone.label;
    zoneDesc.textContent = zone.desc;
    zoneInput.value = zone.label;
  }));

  /* ---------- Reservas por WhatsApp ---------- */
  const form = document.getElementById('reserveForm');
  const error = document.getElementById('formError');
  const topicSelect = document.getElementById('fTopic');
  const dateInput = document.getElementById('fDate');

  if (dateInput) {
    const today = new Date();
    const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
    dateInput.value = iso;
  }

  document.querySelectorAll('[data-reserve-topic]').forEach(link => {
    link.addEventListener('click', () => {
      if (topicSelect) topicSelect.value = link.dataset.reserveTopic;
    });
  });

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const date = String(data.get('date') || '').trim();
      const time = String(data.get('time') || '').trim();
      const people = String(data.get('people') || '').trim();
      const topic = String(data.get('topic') || 'mesa');
      const notes = String(data.get('notes') || '').trim();
      const zone = String(data.get('zone') || '').trim();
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
        `• Nome: ${name}`,
        `• Teléfono: ${phone}`,
        `• Data: ${date} ás ${time}`,
        `• Persoas: ${people}`,
        `• Motivo: ${topics[topic] || topic}`,
        notes ? `• Notas: ${notes}` : '',
        'Grazas!'
      ].filter(Boolean).join('\n');
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }

  /* ---------- Cookies (aviso discreto) ---------- */
  const cookies = document.getElementById('cookies');
  if (cookies && !localStorage.getItem('eureka-cookies')) {
    cookies.hidden = false;
    ['cookieAccept', 'cookieReject'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => {
        localStorage.setItem('eureka-cookies', id === 'cookieAccept' ? 'all' : 'essential');
        cookies.hidden = true;
      });
    });
  }
})();
