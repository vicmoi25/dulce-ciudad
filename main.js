/* Dulce Ciudad — main.js
   Patrón IIFE, sin módulos. Todo el contenido está en el HTML: este archivo solo añade
   interacción y movimiento. Cada init va envuelto en safe() para que un fallo no tumbe el resto. */
(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[" + name + "]", e); }
  }
  function escHTML(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- WhatsApp: mensaje pre-escrito según el botón ---------- */
  var WA_NUM = data.whatsapp || "51902250328";
  var waLink = function (text) { return "https://wa.me/" + WA_NUM + "?text=" + encodeURIComponent(text); };
  function initWhatsApp() {
    var greeting = data.waGreeting || "Hola Dulce Ciudad, quisiera hacer un pedido";
    $$("[data-wa]").forEach(function (a) {
      if (a.dataset.waBound) return;
      a.dataset.waBound = "1";
      var item = a.getAttribute("data-wa");
      var text;
      if (!item) {
        /* Botones generales: una plantilla corta para completar */
        text = [greeting + ".", "• Quiero: ", "• Recojo en Cantuarias o delivery: ", "• Para qué hora: "].join("\n");
      } else if (a.closest("#festejar") && /enter[ao]/i.test(item)) {
        /* Tortas enteras por encargo: fecha y personas para cotizar al toque */
        text = ["Hola Dulce Ciudad, quisiera encargar " + item + ".", "• Para el día: ", "• Número de personas: ", "• Recojo en Cantuarias o delivery: ", "¿Qué tamaños y precios tienen?"].join("\n");
      } else if (a.closest("#festejar")) {
        /* Bocaditos y packs para eventos */
        text = ["Hola Dulce Ciudad, quisiera cotizar " + item + ".", "• Fecha del evento: ", "• Número de invitados: ", "• Recojo o delivery (distrito): ", "¿Me pasan el precio y la disponibilidad?"].join("\n");
      } else {
        text = ["Hola Dulce Ciudad, quisiera pedir " + item + ".", "• Recojo en Cantuarias o delivery: ", "• Para qué hora: "].join("\n");
      }
      a.href = waLink(text);
    });
  }

  /* ---------- Pedido: + suma productos y WhatsApp recibe el pedido escrito ---------- */
  function initCart() {
    var drawer = $("[data-cart]");
    if (!drawer) return;
    var KEY = "dulce-ciudad-pedido-v1";
    var money = function (n) { return "S/ " + Number(n).toFixed(2); };
    var slug = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
    var price = function (s) { var m = /S\/\s*([\d.]+)/.exec(s || ""); return m ? parseFloat(m[1]) : null; };
    var ITEMS = {};
    var DRINK_GROUPS = /caf[eé]|refrescantes|bebidas/i;

    /* 1) La carta: cada fila con precio recibe su botón + */
    $$(".menu-list").forEach(function (ul) {
      /* El título de cada lista es el h4 que tiene justo antes (un bloque puede tener varias listas) */
      var h = ul.previousElementSibling;
      while (h && !h.classList.contains("menu-group-title")) h = h.previousElementSibling;
      var title = h ? h.textContent : "";
      var drink = DRINK_GROUPS.test(title);
      $$("li", ul).forEach(function (li) {
        var n = $(".mi-name", li), p = $(".mi-price", li);
        if (!n || !p || price(p.textContent) == null) return;
        var base = n.textContent.trim();
        var name = /por porci/i.test(title) ? base + " (porción)"
          : /cuchareable/i.test(title) ? "Cuchareable de " + base.charAt(0).toLowerCase() + base.slice(1)
          : base;
        var id = slug(name);
        ITEMS[id] = { id: id, name: name, price: price(p.textContent), drink: drink };
        li.classList.add("has-add");
        var b = document.createElement("button");
        b.type = "button"; b.className = "mi-add"; b.setAttribute("data-dc-add", id);
        b.setAttribute("aria-label", "Agregar " + name + " al pedido");
        b.textContent = "+";
        li.appendChild(b);
      });
    });

    /* 2) Los favoritos: «Pedir» suma al pedido y lo abre (para ofrecer el café) */
    $$("#favoritos .dish").forEach(function (card) {
      var a = $("a[data-wa]", card), pEl = $(".price", card), nEl = $(".dish-name", card);
      if (!a || !pEl || !nEl) return;
      var unitTxt = (($("small", pEl) || {}).textContent || "").trim();
      var base = nEl.textContent.trim();
      var name = unitTxt === "porción" ? base + " (porción)" : base;
      var id = slug(name);
      if (!ITEMS[id]) ITEMS[id] = { id: id, name: name, price: price(pEl.textContent), drink: false };
      a.setAttribute("data-dc-add", id);
      a.setAttribute("data-dc-open", "");
      a.setAttribute("aria-label", "Agregar " + name + " al pedido");
      a.innerHTML = '<span>Agregar</span><svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>';
    });

    var UPSELL_DRINK = ["americano", "cappuccino", "latte", "orange-coffee", "limonada-clasica"];
    var UPSELL_SWEET = ["alfajor", "tres-leches-porcion", "croissant", "cheesecake-de-frutos-rojos-porcion"];

    var cart = [];
    try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (l) { return ITEMS[l.id] && l.qty > 0; }); } catch (_) { cart = []; }
    var persist = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (_) {} };
    var count = function () { return cart.reduce(function (s, l) { return s + l.qty; }, 0); };
    var total = function () { return cart.reduce(function (s, l) { return s + ITEMS[l.id].price * l.qty; }, 0); };

    var fab = $("[data-cart-open]"), scrim = $(".cart-scrim");
    var listEl = $("[data-cart-list]", drawer), sendEl = $("[data-cart-send]", drawer);
    var totalEl = $("[data-cart-total]", drawer), totalFab = $("[data-cart-total-fab]"), countEl = $("[data-cart-count]");
    var upBox = $("[data-cart-upsell]", drawer), upList = $("[data-cart-upsell-list]", drawer), upTitle = $("[data-cart-upsell-title]", drawer);
    var dirEl = $("[data-cart-dir]", drawer), whenEl = $("[data-cart-when]", drawer), nameEl = $("[data-cart-name]", drawer);
    var toastEl = $("[data-cart-toast]"), toastT;
    var mode = function () { return (drawer.querySelector('input[name="dc-modo"]:checked') || {}).value || "recojo"; };

    function message() {
      var lines = ["Hola Dulce Ciudad, quisiera hacer este pedido:", ""];
      cart.forEach(function (l) { var it = ITEMS[l.id]; lines.push("• " + l.qty + " × " + it.name + " — " + money(it.price * l.qty)); });
      lines.push("", "Total: " + money(total()));
      var del = mode() === "delivery";
      if (del) {
        lines.push("Entrega: delivery");
        lines.push("Dirección: " + (dirEl.value.trim() || "les comparto mi ubicación por aquí"));
      } else {
        lines.push("Entrega: recojo en Calle Cantuarias 262, Miraflores");
      }
      if (whenEl.value.trim()) lines.push("Para: " + whenEl.value.trim());
      if (nameEl.value.trim()) lines.push("A nombre de: " + nameEl.value.trim());
      lines.push("", del ? "¿Me confirman el costo del delivery y la hora de llegada?" : "¿Me confirman que está disponible y a qué hora lo recojo?");
      return lines.join("\n");
    }

    function renderUpsell() {
      var inCart = {}; var hasDrink = false;
      cart.forEach(function (l) { inCart[l.id] = true; if (ITEMS[l.id].drink) hasDrink = true; });
      var pool = hasDrink ? UPSELL_SWEET : UPSELL_DRINK;
      upTitle.textContent = hasDrink ? "¿Y algo dulce para acompañar?" : "¿Con un cafecito?";
      var picks = pool.filter(function (id) { return ITEMS[id] && !inCart[id]; }).slice(0, 4);
      upBox.hidden = !cart.length || !picks.length;
      upList.innerHTML = picks.map(function (id) {
        return '<button type="button" class="upsell-chip" data-dc-add="' + id + '"><strong>+ ' + escHTML(ITEMS[id].name) + "</strong><small>" + money(ITEMS[id].price) + "</small></button>";
      }).join("");
    }

    function render() {
      var n = count();
      root.classList.toggle("has-cart", n > 0);
      if (fab) fab.hidden = n === 0;
      if (countEl) countEl.textContent = n;
      if (totalFab) totalFab.textContent = money(total());
      if (totalEl) totalEl.textContent = money(total());
      listEl.innerHTML = cart.map(function (l, i) {
        var it = ITEMS[l.id];
        return '<li class="cart-line"><p class="cart-line-name">' + escHTML(it.name) + '</p><p class="cart-line-price">' + money(it.price * l.qty) + "</p>" +
          '<div class="dc-qty" role="group" aria-label="Cantidad de ' + escHTML(it.name) + '"><button type="button" data-dc-qty="-1" data-line="' + i + '" aria-label="Quitar uno">−</button><output>' + l.qty + '</output><button type="button" data-dc-qty="1" data-line="' + i + '" aria-label="Agregar uno">+</button></div></li>';
      }).join("");
      renderUpsell();
      $$("[data-only-delivery]", drawer).forEach(function (el) { el.hidden = mode() !== "delivery"; });
      sendEl.href = waLink(message());
    }

    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg; toastEl.classList.add("is-on");
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1800);
    }
    function add(id) {
      var l = cart.filter(function (x) { return x.id === id; })[0];
      if (l) l.qty++; else cart.push({ id: id, qty: 1 });
      persist(); render();
      toast(ITEMS[id].name + " agregado");
      if (fab) { fab.classList.remove("is-bump"); void fab.offsetWidth; fab.classList.add("is-bump"); }
    }
    var lastFocus = null;
    function openCart() {
      lastFocus = document.activeElement;
      drawer.setAttribute("aria-hidden", "false"); if (scrim) scrim.hidden = false;
      root.classList.add("cart-open");
      var c = $(".cart-close", drawer); if (c) setTimeout(function () { c.focus(); }, 60);
    }
    function closeCart() {
      drawer.setAttribute("aria-hidden", "true"); if (scrim) scrim.hidden = true;
      root.classList.remove("cart-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dc-add]");
      if (b) {
        e.preventDefault();
        var id = b.getAttribute("data-dc-add");
        if (!ITEMS[id]) return;
        if (b.hasAttribute("data-dc-open")) {
          if (!cart.some(function (x) { return x.id === id; })) add(id);
          openCart(); return;
        }
        add(id);
        b.classList.add("is-added"); setTimeout(function () { b.classList.remove("is-added"); }, 900);
        return;
      }
      if (e.target.closest("[data-cart-open]")) { openCart(); return; }
      if (e.target.closest("[data-cart-close]")) { closeCart(); return; }
      var q = e.target.closest("[data-dc-qty]");
      if (q) {
        var l = cart[+q.getAttribute("data-line")]; if (!l) return;
        l.qty += +q.getAttribute("data-dc-qty");
        if (l.qty <= 0) cart.splice(+q.getAttribute("data-line"), 1);
        persist(); render(); if (!cart.length) closeCart();
        return;
      }
      if (e.target.closest("[data-cart-clear]")) { cart = []; persist(); render(); closeCart(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.getAttribute("aria-hidden") === "false") closeCart(); });
    drawer.addEventListener("change", render);
    drawer.addEventListener("input", function () { sendEl.href = waLink(message()); });
    render();
  }

  /* ---------- Navegación ---------- */
  function initNav() {
    var nav = $("[data-nav]");
    if (!nav) return;
    var fab = $(".wa-fab");
    var hero = $(".hero");
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      nav.classList.toggle("is-scrolled", y > 24);
      if (fab && hero) fab.classList.toggle("is-hidden", y < hero.offsetHeight * 0.55);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Sección activa en el menú
    var links = $$(".nav-links a");
    if ("IntersectionObserver" in window && links.length) {
      var map = {};
      links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var l = map[e.target.id];
          if (!l) return;
          if (e.isIntersecting) {
            links.forEach(function (x) { x.classList.remove("is-active"); });
            l.classList.add("is-active");
          }
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- Menú móvil ---------- */
  function initMobileMenu() {
    var menu = $("[data-menu]");
    var toggle = $("[data-menu-toggle]");
    var close = $("[data-menu-close]");
    if (!menu || !toggle) return;
    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add("is-open"); });
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      var first = $("nav a", menu);
      if (first) first.focus();
    }
    function shut() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      setTimeout(function () { menu.hidden = true; }, 380);
      if (lastFocus) lastFocus.focus();
    }
    toggle.addEventListener("click", open);
    if (close) close.addEventListener("click", shut);
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) shut(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) shut();
      if (e.key === "Tab" && menu.classList.contains("is-open")) {
        var f = $$("a, button", menu);
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }

  /* ---------- Anclas con desplazamiento suave ---------- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navH = ($("[data-nav]") || {}).offsetHeight || 80;
      var top = id === "#top" ? 0 : el.getBoundingClientRect().top + window.pageYOffset - navH - 8;
      window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  }

  /* ---------- Pestañas de la carta (ARIA tabs) ---------- */
  function initTabs() {
    var wrap = $("[data-tabs]");
    if (!wrap) return;
    var tabs = $$('[role="tab"]', wrap);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var ink = $(".tab-ink", wrap);

    function moveInk(tab) {
      if (!ink || !tab) return;
      ink.style.width = tab.offsetWidth + "px";
      ink.style.transform = "translateX(" + tab.offsetLeft + "px)";
    }
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) {
          panels[k].hidden = !on;
          if (on) {
            panels[k].classList.remove("is-entering");
            void panels[k].offsetWidth;
            panels[k].classList.add("is-entering");
          }
        }
      });
      moveInk(tabs[i]);
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, j = null;
        if (e.key === "ArrowRight") j = (i + 1) % n;
        if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
        if (e.key === "Home") j = 0;
        if (e.key === "End") j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
    root.classList.add("tabs-ready");
    select(0, false);
    window.addEventListener("resize", function () {
      var cur = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0];
      moveInk(cur);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      moveInk(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0]);
    });
  }

  /* ---------- ¿Abierto ahora? (hora de Lima, UTC-5) ---------- */
  function initOpenNow() {
    var hours = data.hours;
    if (!hours) return;
    var lima = new Date(Date.now() - 5 * 3600 * 1000);
    var day = lima.getUTCDay();
    var mins = lima.getUTCHours() * 60 + lima.getUTCMinutes();
    var h = hours[day];
    var isOpen = !!h && mins >= h[0] * 60 + h[1] && mins < h[2] * 60 + h[3];
    var short, long;
    if (isOpen) {
      short = "Abierto ahora · hasta las " + data.closeLabel;
      long = "Abierto ahora. Hoy atendemos hasta las " + data.closeLabel;
    } else {
      var when;
      if (h && mins < h[0] * 60 + h[1]) when = "hoy a las " + data.openLabel;
      else if (day === 6 || day === 0) when = "el lunes a las " + data.openLabel;
      else when = "mañana a las " + data.openLabel;
      short = "Cerrado · abrimos " + when;
      long = "Ahora estamos cerrados. Abrimos " + when;
    }
    $$("[data-open-status]").forEach(function (el) { el.textContent = short; });
    $$("[data-open-status-long]").forEach(function (el) { el.textContent = long; });
    $$("[data-open-dot]").forEach(function (el) { el.classList.toggle("is-closed", !isOpen); });
  }

  /* ---------- Título del hero palabra por palabra (conserva <em>) ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = "1";
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
    var i = 0;
    function wrap(text) {
      return text.split(/(\s+)/).map(function (w) {
        if (!w) return "";
        if (/^\s+$/.test(w)) return w;
        return '<span class="split-word" aria-hidden="true" style="--i:' + (i++) + '">' + escHTML(w) + "</span>";
      }).join("");
    }
    el.innerHTML = Array.prototype.map.call(el.childNodes, function (node) {
      if (node.nodeType === 3) return wrap(node.textContent);
      if (node.nodeName === "BR") return "<br>";
      if (node.nodeType === 1) {
        var tag = node.tagName.toLowerCase();
        return "<" + tag + ">" + wrap(node.textContent) + "</" + tag + ">";
      }
      return "";
    }).join("");
  }

  function initHero() {
    var title = $(".hero-title");
    var copy = $(".hero-copy");
    var art = $(".hero-art");
    if (title) splitWords(title);
    function go() {
      if (title) title.classList.add("is-in");
      if (copy) copy.classList.add("is-in");
      if (art) art.classList.add("is-in");
    }
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    setTimeout(go, 1800); // red de seguridad
  }

  /* ---------- Revelado al hacer scroll ---------- */
  function initReveals() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) return; // sin IO: todo visible
    // escalonado dentro de grillas
    $$(".dish-grid, .packs, .pillars, .cake-feature, .gallery, .trust-photos").forEach(function (g) {
      $$(".reveal", g).forEach(function (el, k) { el.style.setProperty("--d", (k * 0.08) + "s"); });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
    root.classList.add("rv");
    // Red de seguridad: a los 6 s, mostrar lo que esté en pantalla y siga oculto
    setTimeout(function () {
      $$(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
      });
    }, 6000);
  }

  /* ---------- Conteo de cifras (4.8, 202) ---------- */
  function initCountUp() {
    var els = $$("[data-count]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, target = parseFloat(el.getAttribute("data-count"));
        var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
        var t0 = null, dur = 1400;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          var v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = v.toFixed(dec);
          if (p < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(dec);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.01 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Firma: el mosaico gira con el scroll ---------- */
  function initMosaic() {
    if (!(window.gsap && window.ScrollTrigger)) return; // sin GSAP queda el giro lento en CSS
    $$("[data-spin]").forEach(function (svg, k) {
      var rosette = svg.closest(".rosette");
      if (rosette) rosette.classList.add("is-scrubbed");
      gsap.to(svg, {
        rotation: k % 2 ? -300 : 300,
        ease: "none",
        transformOrigin: "50% 50%",
        scrollTrigger: { trigger: document.body, start: 0, end: "max", scrub: 0.8 }
      });
    });
  }

  /* ---------- Parallax suave en las fotos del hero ---------- */
  function initParallax() {
    if (!(window.gsap && window.ScrollTrigger) || reduced) return;
    if (!matchMedia("(min-width: 960px)").matches) return;
    $$("[data-parallax]").forEach(function (el) {
      var amt = parseFloat(el.getAttribute("data-parallax")) || 0;
      gsap.to(el, {
        y: amt,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
      });
    });
  }

  /* ---------- Parallax de la foto de fondo del salón ---------- */
  function initBgParallax() {
    if (!(window.gsap && window.ScrollTrigger) || reduced) return;
    $("[data-bg-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: 0.5 }
      });
    });
  }

  function initYear() {
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function boot() {
    safe(initWhatsApp, "initWhatsApp");
    safe(initCart, "initCart");
    safe(initNav, "initNav");
    safe(initMobileMenu, "initMobileMenu");
    safe(initAnchors, "initAnchors");
    safe(initTabs, "initTabs");
    safe(initOpenNow, "initOpenNow");
    safe(initYear, "initYear");
    safe(initReveals, "initReveals");
    safe(initHero, "initHero");
    safe(initCountUp, "initCountUp");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
      safe(initMosaic, "initMosaic");
      safe(initParallax, "initParallax");
      safe(initBgParallax, "initBgParallax");
    }
    root.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
