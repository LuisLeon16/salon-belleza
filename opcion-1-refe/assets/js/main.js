/* ==========================================================================
   MAIN — Malva Studio
   Interacciones propias, sin dependencias.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURACIÓN — cambia aquí el número de WhatsApp (código de país
     + número, sin "+", espacios ni guiones). Ej.: 50370001234
     ------------------------------------------------------------------ */
  var WA_NUMBER = '503XXXXXXXX';

  /* Combo del cotizador: cualquier servicio de color + botox capilar */
  var COMBO = { name: 'Combo Brillo', discount: 10, partner: 'botox', group: 'color' };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function waLink(message) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message);
  }

  /* Reinicia una animación CSS añadiendo de nuevo la clase */
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* Contador numérico animado */
  function countTo(el, to, opts) {
    opts = opts || {};
    var from = opts.from || 0;
    var decimals = opts.decimals || 0;
    var prefix = opts.prefix || '';
    var suffix = opts.suffix || '';
    var duration = opts.duration || 1200;
    var format = function (v) { return prefix + v.toFixed(decimals) + suffix; };

    if (reduceMotion) { el.textContent = format(to); return; }

    // Cada conteo tiene un id: si empieza otro sobre el mismo elemento, el anterior se detiene
    var id = (el._countId || 0) + 1;
    el._countId = id;

    var start = null;
    function frame(ts) {
      if (el._countId !== id) return;
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Respaldo: garantiza el valor final aunque el navegador pause los frames
    setTimeout(function () {
      if (el._countId === id) el.textContent = format(to);
    }, duration + 150);
  }

  /* ------------------------------------------------------------------
     1. Enlaces de WhatsApp con mensaje predefinido (data-wa)
     ------------------------------------------------------------------ */
  $$('[data-wa]').forEach(function (el) {
    el.setAttribute('href', waLink(el.getAttribute('data-wa')));
  });

  /* ------------------------------------------------------------------
     2. Menú móvil
     ------------------------------------------------------------------ */
  var toggle = $('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 1200px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------
     3. Encabezado con sombra al hacer scroll
     ------------------------------------------------------------------ */
  var header = $('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      // Barra de progreso de lectura
      var max = document.documentElement.scrollHeight - window.innerHeight;
      header.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------
     4. HERO — contadores, probador de tono y parallax
     ------------------------------------------------------------------ */
  // 4a. Contadores: precios y estadísticas suben desde 0 al cargar
  $$('.hero [data-count]').forEach(function (el, i) {
    var to = parseFloat(el.getAttribute('data-count'));
    var opts = {
      decimals: parseInt(el.getAttribute('data-decimals') || '0', 10),
      prefix: el.getAttribute('data-prefix') || '',
      suffix: el.getAttribute('data-suffix') || '',
      duration: 1300
    };
    if (reduceMotion) return;
    el.textContent = opts.prefix + (0).toFixed(opts.decimals) + opts.suffix;
    setTimeout(function () { countTo(el, to, opts); }, 600 + i * 90);
  });

  // 4b. Probador de tono: el "tinte" baja por la foto al elegir un tono
  var mirror = $('[data-mirror]');
  var dye = $('[data-mirror-dye]');
  var toneLabel = $('[data-tone-label]');
  var toneButtons = $$('.tone-btn');
  var autoTone = null;
  var userPicked = false;
  var dyeing = false;

  function applyTone(btn) {
    if (!mirror || !btn || dyeing) return;
    var a = btn.getAttribute('data-a');
    var b = btn.getAttribute('data-b');
    var name = btn.getAttribute('data-tone');

    toneButtons.forEach(function (t) { t.setAttribute('aria-pressed', String(t === btn)); });
    if (toneLabel) toneLabel.textContent = 'Foto principal · Tono ' + name;
    mirror.setAttribute('aria-label', 'Cabello largo ondulado en tono ' + name);

    if (reduceMotion || !dye) {
      mirror.style.setProperty('--ph-a', a);
      mirror.style.setProperty('--ph-b', b);
      return;
    }

    dyeing = true;
    dye.style.setProperty('--ph-a', a);
    dye.style.setProperty('--ph-b', b);
    replay(dye, 'is-dyeing');
    dye.addEventListener('animationend', function done() {
      dye.removeEventListener('animationend', done);
      mirror.style.setProperty('--ph-a', a);
      mirror.style.setProperty('--ph-b', b);
      dye.classList.remove('is-dyeing');
      dyeing = false;
    });
  }

  toneButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      userPicked = true;                // la usuaria tomó el control
      clearInterval(autoTone);
      autoTone = null;
      dyeing = false;
      applyTone(btn);
    });
  });

  // Recorrido automático de tonos hasta que la usuaria interactúe
  if (!reduceMotion && toneButtons.length) {
    var toneIndex = toneButtons.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
    setTimeout(function () {
      if (userPicked) return;
      autoTone = setInterval(function () {
        if (document.hidden) return;
        toneIndex = (toneIndex + 1) % toneButtons.length;
        applyTone(toneButtons[toneIndex]);
      }, 3200);
    }, 2400);
  }

  // 4c. Parallax suave con el puntero (solo mouse, sin movimiento reducido)
  var visual = $('[data-parallax]');
  if (visual && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var heroEl = $('.hero');
    heroEl.addEventListener('pointermove', function (e) {
      var r = heroEl.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      visual.style.setProperty('--px', x.toFixed(3));
      visual.style.setProperty('--py', y.toFixed(3));
    });
    heroEl.addEventListener('pointerleave', function () {
      visual.style.setProperty('--px', 0);
      visual.style.setProperty('--py', 0);
    });
  }

  /* ------------------------------------------------------------------
     5. COTIZADOR "Arma tu cita"
     ------------------------------------------------------------------ */
  var builder = $('[data-builder]');

  if (builder) {
    var LENGTHS = ['Corto', 'Medio', 'Largo'];
    var lengthInputs = $$('input[name="largo"]', builder);
    var services = $$('input[name="svc"]', builder);
    var cards = $$('.svc', builder);
    var filterBtns = $$('.filter', builder);

    var itemsEl = $('[data-ticket-items]');
    var emptyEl = $('[data-ticket-empty]');
    var lengthEl = $('[data-ticket-length]');
    var timeEl = $('[data-ticket-time]');
    var totalEl = $('[data-ticket-total]');
    var statusEl = $('[data-ticket-status]');
    var comboEl = $('[data-ticket-combo]');
    var nudgeEl = $('[data-ticket-nudge]');
    var nudgeText = $('[data-ticket-nudge-text]');
    var nudgeBtn = $('[data-ticket-nudge-btn]');
    var ctaEl = $('[data-ticket-cta]');
    var ctaText = $('[data-ticket-cta-text]');
    var titleEl = $('#ticket-title');
    var dateEl = $('[data-ticket-date]');

    var quoteBar = $('[data-quote-bar]');
    var quoteCount = $('[data-quote-count]');
    var quoteTotal = $('[data-quote-total]');

    var lengthIdx = 0;
    var prevKeys = [];
    var prevTotal = 0;

    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('es-SV', { day: '2-digit', month: 'short' });
    }

    function priceOf(input) {
      return Number(input.getAttribute('data-prices').split(',')[lengthIdx]);
    }

    function formatTime(mins) {
      if (!mins) return '—';
      var h = Math.floor(mins / 60);
      var m = mins % 60;
      return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : '');
    }

    // Actualiza el precio de cada tarjeta según el largo elegido
    function updateCardPrices(animate) {
      services.forEach(function (input) {
        var amountEl = $('[data-amount]', input.closest('.svc'));
        var text = '$' + priceOf(input);
        if (amountEl.textContent !== text) {
          amountEl.textContent = text;
          if (animate && !reduceMotion) replay(amountEl, 'is-ticking');
        }
      });
    }

    function render() {
      var selected = services.filter(function (s) { return s.checked; });
      var keys = selected.map(function (s) { return s.value; });
      var subtotal = 0;
      var mins = 0;

      // Lista del ticket
      itemsEl.innerHTML = '';
      selected.forEach(function (s) {
        var price = priceOf(s);
        subtotal += price;
        mins += Number(s.getAttribute('data-mins'));

        var li = document.createElement('li');
        if (prevKeys.indexOf(s.value) === -1) li.className = 'is-new';
        li.innerHTML =
          '<span>' + s.getAttribute('data-name') + '</span>' +
          '<span class="ticket__price">$' + price + '</span>' +
          '<button type="button" class="ticket__remove" data-remove="' + s.value + '" aria-label="Quitar ' + s.getAttribute('data-name') + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>';
        itemsEl.appendChild(li);
      });

      // Combo
      var hasGroup = selected.some(function (s) { return s.getAttribute('data-group') === COMBO.group; });
      var hasPartner = keys.indexOf(COMBO.partner) !== -1;
      var comboOn = hasGroup && hasPartner;
      var total = subtotal - (comboOn ? COMBO.discount : 0);

      if (comboEl) {
        var wasHidden = comboEl.hidden;
        comboEl.hidden = !comboOn;
        if (comboOn && wasHidden && !reduceMotion) replay(comboEl, 'is-on');
      }

      // Sugerencia para activar el combo
      if (nudgeEl) {
        if (hasGroup && !hasPartner) {
          nudgeText.innerHTML = 'Agrega <strong>Botox capilar</strong> y activa el ' + COMBO.name + ': <strong>−$' + COMBO.discount + '</strong>';
          nudgeBtn.setAttribute('data-add', COMBO.partner);
          nudgeBtn.textContent = 'Agregar botox';
          nudgeEl.hidden = false;
        } else if (hasPartner && !hasGroup) {
          nudgeText.innerHTML = 'Súmale <strong>Color completo</strong> y activa el ' + COMBO.name + ': <strong>−$' + COMBO.discount + '</strong>';
          nudgeBtn.setAttribute('data-add', 'color');
          nudgeBtn.textContent = 'Agregar color';
          nudgeEl.hidden = false;
        } else {
          nudgeEl.hidden = true;
        }
      }

      emptyEl.hidden = selected.length > 0;
      lengthEl.textContent = LENGTHS[lengthIdx];
      timeEl.textContent = formatTime(mins);

      if (total !== prevTotal) {
        countTo(totalEl, total, { from: prevTotal, prefix: '$', duration: 500 });
        if (!reduceMotion) replay(totalEl, 'is-bump');
      } else {
        totalEl.textContent = '$' + total;
      }

      if (statusEl) {
        statusEl.textContent = selected.length
          ? selected.length + (selected.length === 1 ? ' servicio' : ' servicios') + ', total estimado $' + total + (comboOn ? ', combo aplicado' : '')
          : 'Sin servicios seleccionados';
      }

      // Mensaje de WhatsApp con la cotización exacta
      var msg;
      if (selected.length) {
        msg = 'Hola Malva Studio, armé mi cita en la web:\n';
        selected.forEach(function (s) { msg += '• ' + s.getAttribute('data-name') + ': $' + priceOf(s) + '\n'; });
        if (comboOn) msg += '• ' + COMBO.name + ': −$' + COMBO.discount + '\n';
        msg += 'Largo de cabello: ' + LENGTHS[lengthIdx] + '\n';
        msg += 'Total estimado: $' + total + ' (aprox. ' + formatTime(mins) + ')\n';
        msg += '¿Qué horarios tienen disponibles?';
        ctaText.textContent = 'Enviar mi cotización';
      } else {
        msg = 'Hola Malva Studio, quiero reservar una cita. ¿Me ayudan a elegir el servicio?';
        ctaText.textContent = 'Pregúntanos por WhatsApp';
      }
      ctaEl.setAttribute('href', waLink(msg));

      // Barra móvil
      if (quoteCount) quoteCount.textContent = selected.length + (selected.length === 1 ? ' servicio' : ' servicios');
      if (quoteTotal) quoteTotal.textContent = '$' + total;

      prevKeys = keys;
      prevTotal = total;
      updateQuoteBar();
    }

    // Largo
    lengthInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        lengthIdx = Number(input.value);
        updateCardPrices(true);
        render();
      });
    });

    // Servicios
    services.forEach(function (input) {
      input.addEventListener('change', render);
    });

    // Quitar desde el ticket
    itemsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-remove]');
      if (!btn) return;
      var input = services.filter(function (s) { return s.value === btn.getAttribute('data-remove'); })[0];
      if (input) { input.checked = false; render(); }
      if (titleEl) titleEl.focus();
    });

    // Agregar desde la sugerencia del combo
    if (nudgeBtn) {
      nudgeBtn.addEventListener('click', function () {
        var key = nudgeBtn.getAttribute('data-add');
        var input = services.filter(function (s) { return s.value === key; })[0];
        if (input) { input.checked = true; render(); }
        if (titleEl) titleEl.focus();
      });
    }

    // Filtros por categoría
    function setFilter(value) {
      filterBtns.forEach(function (b) {
        var active = b.getAttribute('data-filter') === value;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(function (card) {
        card.hidden = !(value === 'todos' || card.getAttribute('data-category') === value);
      });
    }
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { setFilter(btn.getAttribute('data-filter')); });
    });

    // Chips del hero: llevan al cotizador con el servicio ya marcado
    $$('[data-preselect]').forEach(function (link) {
      link.addEventListener('click', function () {
        var key = link.getAttribute('data-preselect');
        var input = services.filter(function (s) { return s.value === key; })[0];
        if (!input) return;
        setFilter('todos');
        if (!input.checked) { input.checked = true; render(); }
        var card = input.closest('.svc');
        card.classList.add('is-visible');
        setTimeout(function () { replay(card, 'is-flash'); }, 500);
      });
    });

    // Barra fija en móvil: visible si hay servicios, la sección está en pantalla y el ticket no
    var sectionInView = false;
    var ticketInView = false;

    function updateQuoteBar() {
      if (!quoteBar) return;
      var show = prevKeys.length > 0 && sectionInView && !ticketInView;
      quoteBar.classList.toggle('is-visible', show);
      document.body.classList.toggle('has-quote-bar', show);
      if (show) quoteBar.removeAttribute('inert');
      else quoteBar.setAttribute('inert', '');
    }

    if ('IntersectionObserver' in window && quoteBar) {
      new IntersectionObserver(function (entries) {
        sectionInView = entries[0].isIntersecting;
        updateQuoteBar();
      }).observe($('#precios'));

      new IntersectionObserver(function (entries) {
        ticketInView = entries[0].isIntersecting;
        updateQuoteBar();
      }, { threshold: 0.35 }).observe($('#ticket'));
    }

    // Estado inicial (respeta lo que el navegador haya recordado al recargar)
    var checkedLength = lengthInputs.filter(function (i) { return i.checked; })[0];
    lengthIdx = checkedLength ? Number(checkedLength.value) : 0;
    updateCardPrices(false);
    prevKeys = services.filter(function (s) { return s.checked; }).map(function (s) { return s.value; });
    render();
  }

  /* ------------------------------------------------------------------
     6. Comparador antes / después
     ------------------------------------------------------------------ */
  var compare = $('.compare');
  var range = document.getElementById('compare-range');

  var CASES = {
    balayage: { meta: 'Andrea M. · 3 h 30 min', price: '$95', name: 'Balayage miel' },
    cobre: { meta: 'Andrea M. · 2 h', price: '$35', name: 'Cobre intenso' },
    botox: { meta: 'Sofía H. · 2 h', price: '$65', name: 'Botox capilar' }
  };

  function setPosition(value) {
    value = Math.round(value);
    compare.style.setProperty('--pos', value + '%');
    range.setAttribute('aria-valuetext', value + '% antes, ' + (100 - value) + '% después');
  }

  if (compare && range) {
    var touched = false;
    var hintFrame = null;

    function markTouched() {
      if (touched) return;
      touched = true;
      compare.classList.add('is-touched');
      if (hintFrame) cancelAnimationFrame(hintFrame);
    }

    range.addEventListener('input', function () { markTouched(); setPosition(Number(range.value)); });
    range.addEventListener('pointerdown', markTouched);
    range.addEventListener('keydown', markTouched);
    setPosition(Number(range.value));

    // Pista: la barra se desliza sola una vez para enseñar que se puede arrastrar
    function playHint() {
      var stops = [50, 64, 38, 50];
      var segment = 750;
      var start = null;
      function frame(ts) {
        if (touched) return;
        if (start === null) start = ts;
        var elapsed = ts - start;
        var i = Math.min(Math.floor(elapsed / segment), stops.length - 2);
        var t = Math.min((elapsed - i * segment) / segment, 1);
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var value = stops[i] + (stops[i + 1] - stops[i]) * eased;
        setPosition(value);
        range.value = Math.round(value);
        if (elapsed < segment * (stops.length - 1)) hintFrame = requestAnimationFrame(frame);
      }
      hintFrame = requestAnimationFrame(frame);
    }

    if (!reduceMotion && 'IntersectionObserver' in window) {
      var hintObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          hintObserver.disconnect();
          setTimeout(function () { if (!touched) playHint(); }, 700);
        }
      }, { threshold: 0.6 });
      hintObserver.observe(compare);
    }

    var metaEl = $('[data-case-meta]');
    var amountEl = $('[data-case-amount]');
    var caseDetail = $('.case-detail');
    var caseCta = $('[data-case-cta]');
    var caseButtons = $$('.case');

    caseButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-case');
        var data = CASES[key];
        if (!data) return;

        caseButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        compare.setAttribute('data-case', key);
        range.value = 50;
        setPosition(50);

        if (!reduceMotion) {
          replay(compare, 'is-switching');
          if (caseDetail) replay(caseDetail, 'is-swap');
        }

        if (metaEl) metaEl.textContent = data.meta;
        if (amountEl) {
          var fromPrice = parseFloat(amountEl.textContent.replace('$', '')) || 0;
          countTo(amountEl, parseFloat(data.price.replace('$', '')), { from: fromPrice, prefix: '$', duration: 600 });
        }
        if (caseCta) caseCta.setAttribute('href', waLink('Hola Malva Studio, vi el antes y después de ' + data.name + ' y quiero algo similar.'));
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Animaciones al entrar en pantalla
     ------------------------------------------------------------------ */
  var reveals = $$('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    reveals.forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.classList.contains('reveal');
      });
      el.style.setProperty('--reveal-delay', Math.min(siblings.indexOf(el), 4) * 70 + 'ms');
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    reveals.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
     8. Año actual en el pie de página
     ------------------------------------------------------------------ */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     9. Secciones en pantalla: activa los bucles suaves solo cuando se ven
        y anima los contadores fuera del hero (calificación, promo)
     ------------------------------------------------------------------ */
  var animatedSections = $$('main > .section, main > .promo');

  if ('IntersectionObserver' in window) {
    var viewObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      });
    }, { threshold: 0.05 });
    animatedSections.forEach(function (s) { viewObserver.observe(s); });

    var counters = $$('[data-count]').filter(function (el) { return !el.closest('.hero'); });
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        var el = entry.target;
        countTo(el, parseFloat(el.getAttribute('data-count')), {
          decimals: parseInt(el.getAttribute('data-decimals') || '0', 10),
          prefix: el.getAttribute('data-prefix') || '',
          suffix: el.getAttribute('data-suffix') || '',
          duration: 1400
        });
      });
    }, { threshold: 0.6 });
    if (!reduceMotion) counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    animatedSections.forEach(function (s) { s.classList.add('in-view'); });
  }

  /* ------------------------------------------------------------------
     10. Promo: copiar el código con un toque
     ------------------------------------------------------------------ */
  var copyBtn = $('[data-copy]');
  var copyStatus = $('[data-copy-status]');

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var code = copyBtn.getAttribute('data-copy');
      var done = function () {
        copyBtn.classList.add('is-copied');
        if (copyStatus) copyStatus.textContent = '¡Copiado!';
        setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          if (copyStatus) copyStatus.textContent = '';
        }, 2200);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(done, done);
      } else {
        // Respaldo para file:// o navegadores antiguos
        var tmp = document.createElement('textarea');
        tmp.value = code;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand('copy'); } catch (err) { /* sin acción */ }
        document.body.removeChild(tmp);
        done();
      }
    });
  }

  /* ------------------------------------------------------------------
     11. FAQ: abrir y cerrar con altura animada
     ------------------------------------------------------------------ */
  $$('.faq__item').forEach(function (details) {
    var summary = $('summary', details);
    var anim = null;

    summary.addEventListener('click', function (e) {
      if (reduceMotion || !details.animate) return;   // comportamiento nativo
      e.preventDefault();

      // Si se toca mientras se está cerrando, simplemente se queda abierta
      if (anim) {
        var wasClosing = anim._closing;
        anim.cancel();
        anim = null;
        details.style.overflow = '';
        if (wasClosing) return;
      }

      var startH = details.offsetHeight;
      var endH;

      if (details.open) {
        details.open = false;
        endH = details.offsetHeight;
        details.open = true;
      } else {
        details.open = true;
        endH = details.offsetHeight;
      }

      var closing = endH < startH;
      details.style.overflow = 'hidden';
      var a = details.animate(
        { height: [startH + 'px', endH + 'px'] },
        { duration: 380, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
      );
      a._closing = closing;
      anim = a;
      a.onfinish = function () {
        if (anim !== a) return;
        if (closing) details.open = false;
        details.style.overflow = '';
        anim = null;
      };
    });
  });

  /* ------------------------------------------------------------------
     12. Visítanos: "Abierto ahora / Cerrado" según el horario local
     ------------------------------------------------------------------ */
  // Horario: [abre, cierra] en horas de 24 h · null = cerrado
  var HOURS = { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [8, 17] };
  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var TIMEZONE = 'America/El_Salvador';

  var statusEl = $('[data-open-status]');
  var statusText = $('[data-open-text]');

  function salonNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: TIMEZONE, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var get = function (type) { return parts.filter(function (p) { return p.type === type; })[0].value; };
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day: day, hour: Number(get('hour')) + Number(get('minute')) / 60 };
    } catch (err) {
      var d = new Date();
      return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 };
    }
  }

  function updateOpenStatus() {
    if (!statusEl || !statusText) return;
    var now = salonNow();
    var today = HOURS[now.day];
    var open = today && now.hour >= today[0] && now.hour < today[1];

    if (open) {
      statusText.textContent = 'Abierto ahora · hasta las ' + today[1] + ':00';
    } else {
      // Busca la próxima apertura
      for (var i = 0; i < 7; i++) {
        var d = (now.day + i) % 7;
        var h = HOURS[d];
        if (h && (i > 0 || now.hour < h[0])) {
          var when = i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + DAYS[d];
          statusText.textContent = 'Cerrado · abrimos ' + when + ', ' + h[0] + ':00';
          break;
        }
      }
    }
    statusEl.classList.toggle('is-closed', !open);
    statusEl.hidden = false;
  }

  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);
})();
