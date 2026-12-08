/* ==========================================================================
   MAIN — Glow Club
   Interacciones propias, sin dependencias.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------- Configuración ---------------- */
  var WA_NUMBER = '503XXXXXXXX';   // código de país + número, sin "+" ni espacios

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* 1. WhatsApp con mensaje */
  $$('[data-wa]').forEach(function (el) {
    el.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(el.getAttribute('data-wa'));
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
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
  }

  /* 3. Encabezado con borde al hacer scroll */
  var header = $('.header');
  window.addEventListener('scroll', function () { header.classList.toggle('is-scrolled', window.scrollY > 8); }, { passive: true });

  /* 3b. Fotos: si el archivo no existe, se muestra el marcador con su descripción */
  $$('.photo img, .flip__face img, .card__img img').forEach(function (img) {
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

  /* 3c. Hero animado: palabra que cambia + pila de polaroids, con botón de pausa */
  var hero = $('.hero');
  var paused = false;
  var pauseBtn = $('[data-pause]');
  if (pauseBtn) {
    if (reduceMotion) pauseBtn.hidden = true;
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      hero.classList.toggle('is-paused', paused);
      pauseBtn.setAttribute('aria-pressed', String(paused));
      $('[data-pause-label]', pauseBtn).textContent = paused ? 'Reanudar animación' : 'Pausar animación';
    });
  }

  var rot = $('[data-rotator]');
  if (rot && !reduceMotion) {
    var words = $$('.rot', rot);
    var wi = 0;
    setInterval(function () {
      if (paused || document.hidden) return;
      var cur = words[wi];
      cur.classList.remove('is-active');
      cur.classList.add('is-leaving');
      wi = (wi + 1) % words.length;
      words[wi].classList.remove('is-leaving');
      words[wi].classList.add('is-active');
      rot.setAttribute('data-tone', String(wi));
      setTimeout(function () { cur.classList.remove('is-leaving'); }, 650);
    }, 2800);
  }

  var stack = $('[data-stack]');
  if (stack) {
    var order = $$('.polaroid', stack);
    var place = function () { order.forEach(function (p, i) { p.setAttribute('data-pos', String(i)); }); };
    var nextCard = function () {
      var front = order.shift();
      order.push(front);
      if (!reduceMotion) {
        front.classList.remove('is-tossing');
        void front.offsetWidth;
        front.classList.add('is-tossing');
      }
      place();
    };
    order.forEach(function (p) { p.addEventListener('animationend', function () { p.classList.remove('is-tossing'); }); });
    place();
    var timer = null;
    var startTimer = function () {
      if (reduceMotion) return;
      clearInterval(timer);
      timer = setInterval(function () { if (!paused && !document.hidden) nextCard(); }, 3800);
    };
    $('[data-stack-next]').addEventListener('click', function () { nextCard(); startTimer(); });
    startTimer();
  }

  /* 4. Stickers arrastrables (decorativos, con límites de la zona) */
  var zone = $('[data-sticker-zone]');
  $$('[data-sticker]').forEach(function (st) {
    var startX = 0, startY = 0, baseX = 0, baseY = 0, dx = 0, dy = 0, id = null;
    st.addEventListener('animationend', function (e) {
      if (e.animationName === 'sticker-in' && !reduceMotion) st.classList.add('is-idle');
    });
    st.addEventListener('pointerdown', function (e) {
      id = e.pointerId;
      st.setPointerCapture(id);
      startX = e.clientX; startY = e.clientY;
      baseX = dx; baseY = dy;
      st.classList.add('is-dragging');
    });
    st.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) return;
      var z = zone.getBoundingClientRect();
      var nx = baseX + e.clientX - startX;
      var ny = baseY + e.clientY - startY;
      // Mantener el sticker dentro de la zona
      var left = st.offsetLeft, top = st.offsetTop;
      nx = Math.max(-left, Math.min(z.width - left - st.offsetWidth, nx));
      ny = Math.max(-top, Math.min(z.height - top - st.offsetHeight, ny));
      dx = nx; dy = ny;
      st.style.setProperty('--dx', dx + 'px');
      st.style.setProperty('--dy', dy + 'px');
    });
    function end(e) {
      if (id !== e.pointerId) return;
      id = null;
      st.classList.remove('is-dragging');
    }
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);
  });

  /* 5. Glow-ups: voltear la tarjeta (botón con aria-pressed o clic en la foto) */
  $$('.flip').forEach(function (item) {
    var card = $('.flip__card', item);
    var btn = $('.flip__btn', item);
    var label = $('span', btn);
    function flip() {
      var toBefore = card.getAttribute('data-side') === 'after';
      card.setAttribute('data-side', toBefore ? 'before' : 'after');
      btn.setAttribute('aria-pressed', String(toBefore));
      label.textContent = toBefore ? 'Ver después' : 'Ver antes';
    }
    btn.addEventListener('click', flip);
    card.addEventListener('click', flip);
  });

  /* 6. Chat: los mensajes aparecen uno a uno al entrar en pantalla */
  var chat = $('[data-chat]');
  if (chat) {
    var msgs = $$('.msg', chat);
    var play = function () {
      msgs.forEach(function (m, i) {
        setTimeout(function () { m.classList.add('is-in'); }, reduceMotion ? 0 : 350 + i * 650);
      });
    };
    if (reduceMotion || !('IntersectionObserver' in window)) {
      play();
    } else {
      var chatIO = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { play(); chatIO.disconnect(); }
      }, { threshold: 0.35 });
      chatIO.observe(chat);
    }
  }

  /* 7. FAQ con altura animada */
  $$('.faq__item').forEach(function (d) {
    var summary = $('summary', d);
    var anim = null;
    summary.addEventListener('click', function (e) {
      if (reduceMotion || !d.animate) return;
      e.preventDefault();
      if (anim) { var wasClosing = anim._closing; anim.cancel(); anim = null; if (wasClosing) return; }
      var start = d.offsetHeight, end;
      if (d.open) { d.open = false; end = d.offsetHeight; d.open = true; } else { d.open = true; end = d.offsetHeight; }
      var closing = end < start;
      var a = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 420, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)' });
      a._closing = closing;
      anim = a;
      a.onfinish = function () { if (anim !== a) return; if (closing) d.open = false; anim = null; };
    });
  });

  /* 8. Aparición al hacer scroll */
  var reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    reveals.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      el.style.setProperty('--reveal-delay', Math.min(sibs.indexOf(el), 5) * 90 + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* 9. Año */
  var y = $('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
