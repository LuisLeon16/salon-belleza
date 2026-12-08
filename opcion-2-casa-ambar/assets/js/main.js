/* ==========================================================================
   MAIN — Casa Ámbar
   Interacciones propias, sin dependencias. Todo lento y opcional.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------- Configuración ---------------- */
  var WA_NUMBER = '503XXXXXXXX';                 // código de país + número
  var TIMEZONE = 'America/El_Salvador';
  // Horario: [abre, cierra] en horas 24 h · null = cerrado (0 = domingo)
  var HOURS = { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [8, 17] };
  var VOICES = [
    { quote: '“Por primera vez un salón me pareció un descanso y no un trámite. Salí con el color que quería y con la cabeza ligera.”', who: 'Gabriela L. · Balayage miel' },
    { quote: '“Me dijeron el precio antes de empezar y no cambió ni un dólar. El peinado de boda duró toda la noche.”', who: 'Mariela R. · Peinado de novia' },
    { quote: '“El masaje mientras actuaba el tratamiento… no quería irme. Mi cabello no había brillado así en años.”', who: 'Daniela C. · Botox capilar' }
  ];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function waLink(msg) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg); }

  /* Hora local del salón */
  function salonNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
      return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), hour: Number(get('hour')) + Number(get('minute')) / 60 };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  }

  /* 1. WhatsApp con mensaje */
  $$('[data-wa]').forEach(function (el) { el.href = waLink(el.getAttribute('data-wa')); });

  /* 1b. Fotos: si el archivo aún no existe en assets/img, queda el marcador cálido */
  $$('.ph img, .result__img img, .hand__portrait img, .breath__photo').forEach(function (img) {
    function fallback() {
      var box = img.parentElement;
      if (img.alt && !box.hasAttribute('role')) {
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', 'Espacio para foto: ' + img.alt);
      }
      img.remove();
    }
    if (img.complete && img.naturalWidth === 0) fallback();
    else img.addEventListener('error', fallback);
  });

  /* 2. Menú móvil */
  var toggle = $('.nav-toggle');
  var nav = $('#nav');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
  }

  /* 3. Encabezado con filete al hacer scroll */
  var header = $('.header');
  window.addEventListener('scroll', function () { header.classList.toggle('is-scrolled', window.scrollY > 10); }, { passive: true });

  /* 4. Saludo según la hora del salón */
  var greet = $('[data-greeting]');
  if (greet) {
    var h = salonNow().hour;
    greet.textContent = h >= 5 && h < 12 ? 'Buenos días.' : h >= 12 && h < 19 ? 'Buenas tardes.' : 'Buenas noches.';
  }

  /* 5. Halo de vela que sigue al puntero (suavizado) */
  var glow = $('.hero .hero__glow');
  if (glow && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var hero = $('.hero');
    var tx = 72, ty = 34, cx = 72, cy = 34, raf = null;
    function step() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      glow.style.setProperty('--gx', cx.toFixed(2) + '%');
      glow.style.setProperty('--gy', cy.toFixed(2) + '%');
      raf = Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1 ? requestAnimationFrame(step) : null;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 100;
      ty = ((e.clientY - r.top) / r.height) * 100;
      if (!raf) raf = requestAnimationFrame(step);
    });
  }

  /* 6. Círculo de respiración: alterna "Inhala" / "Exhala" cada 4 s */
  var word = $('[data-breath-word]');
  if (word) {
    if (reduceMotion) {
      word.textContent = 'Respira';
    } else {
      var inhale = true;
      setInterval(function () {
        if (document.hidden) return;
        word.classList.add('is-fading');
        setTimeout(function () {
          inhale = !inhale;
          word.textContent = inhale ? 'Inhala' : 'Exhala';
          word.classList.remove('is-fading');
        }, 600);
      }, 4000);
    }
  }

  /* 7. Línea de tiempo: se ilumina con el scroll */
  var timeline = $('[data-timeline]');
  if (timeline) {
    var moments = $$('.moment', timeline);
    var ticking = false;
    function updateTimeline() {
      ticking = false;
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.75 - r.top) / (r.height + vh * 0.25);
      p = Math.max(0, Math.min(1, p));
      if (reduceMotion) p = p > 0 ? 1 : 0;
      timeline.style.setProperty('--p', p.toFixed(3));
      moments.forEach(function (m, i) {
        m.classList.toggle('is-lit', p >= (i + 0.5) / moments.length || p === 1);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateTimeline); }
    }, { passive: true });
    updateTimeline();
  }

  /* 8. Resultados: alternar antes / después */
  $$('.result').forEach(function (card) {
    var frame = $('.result__frame', card);
    var btn = $('.toggle', card);
    var label = $('.result__state', card);
    function flip() {
      var showBefore = frame.getAttribute('data-state') === 'after';
      frame.setAttribute('data-state', showBefore ? 'before' : 'after');
      btn.setAttribute('aria-pressed', String(showBefore));
      btn.textContent = showBefore ? 'Ver después' : 'Ver antes';
      label.textContent = showBefore ? 'Antes' : 'Después';
    }
    btn.addEventListener('click', flip);
    frame.addEventListener('click', flip);
  });

  /* 9. Voces: una opinión a la vez, solo con los botones (sin autoplay) */
  var voice = $('.voice');
  if (voice) {
    var vi = 0;
    var qEl = $('[data-voice-quote]');
    var wEl = $('[data-voice-who]');
    var cEl = $('[data-voice-count]');
    function show(i) {
      vi = (i + VOICES.length) % VOICES.length;
      var apply = function () {
        qEl.textContent = VOICES[vi].quote;
        wEl.textContent = VOICES[vi].who;
        cEl.textContent = (vi + 1) + ' / ' + VOICES.length;
        voice.classList.remove('is-changing');
      };
      if (reduceMotion) { apply(); return; }
      voice.classList.add('is-changing');
      setTimeout(apply, 450);
    }
    $('[data-voice-prev]').addEventListener('click', function () { show(vi - 1); });
    $('[data-voice-next]').addEventListener('click', function () { show(vi + 1); });
  }

  /* 10. FAQ con altura animada */
  $$('.faq__item').forEach(function (d) {
    var summary = $('summary', d);
    var anim = null;
    summary.addEventListener('click', function (e) {
      if (reduceMotion || !d.animate) return;
      e.preventDefault();
      if (anim) { var wasClosing = anim._closing; anim.cancel(); anim = null; d.style.overflow = ''; if (wasClosing) return; }
      var start = d.offsetHeight, end;
      if (d.open) { d.open = false; end = d.offsetHeight; d.open = true; } else { d.open = true; end = d.offsetHeight; }
      var closing = end < start;
      d.style.overflow = 'hidden';
      var a = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 520, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
      a._closing = closing;
      anim = a;
      a.onfinish = function () { if (anim !== a) return; if (closing) d.open = false; d.style.overflow = ''; anim = null; };
    });
  });

  /* 11. Horario: resalta hoy y muestra si está abierto */
  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function updateStatus() {
    var now = salonNow();
    $$('[data-hours] li').forEach(function (li) {
      li.classList.toggle('is-today', Number(li.getAttribute('data-day')) === now.day);
    });
    var line = $('[data-open-status]');
    var text = $('[data-open-text]');
    if (!line || !text) return;
    var today = HOURS[now.day];
    var open = today && now.hour >= today[0] && now.hour < today[1];
    if (open) {
      text.textContent = 'Abierto ahora · hasta las ' + today[1] + ':00';
    } else {
      for (var i = 0; i < 7; i++) {
        var d = (now.day + i) % 7;
        var hrs = HOURS[d];
        if (hrs && (i > 0 || now.hour < hrs[0])) {
          text.textContent = 'Descansando · abrimos ' + (i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + DAYS[d]) + ' a las ' + hrs[0] + ':00';
          break;
        }
      }
    }
    line.classList.toggle('is-closed', !open);
    line.hidden = false;
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* 12. Aparición al hacer scroll */
  var reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    reveals.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      el.style.setProperty('--reveal-delay', Math.min(sibs.indexOf(el), 5) * 110 + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* 13. Año */
  var y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
