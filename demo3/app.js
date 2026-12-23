/* FULL FLAME — Demo 3 (FULL PREMIUM) app logic.
   Cart + WhatsApp ordering, hero slideshow, scroll reveal, subtle 3D tilt,
   menu search. Vanilla JS, no dependencies.
   Pure cart helpers are exported for Node testing when available. */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '923459036450';
  var CART_KEY = 'ff_demo3_cart_v1';

  /* ---------- Pure helpers (testable) ---------- */
  function formatRs(n) {
    return 'Rs. ' + Number(n).toLocaleString('en-US');
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function cartTotal(cart) {
    return cart.reduce(function (sum, line) { return sum + line.price * line.qty; }, 0);
  }

  function lineLabel(line) {
    return line.variant ? line.name + ' (' + line.variant + ')' : line.name;
  }

  function buildOrderText(cart) {
    var lines = ['Assalam-o-Alaikum FULL FLAME! I would like to order:', ''];
    cart.forEach(function (line) {
      lines.push('- ' + lineLabel(line) + ' x ' + line.qty + ' = ' + formatRs(line.price * line.qty));
    });
    lines.push('');
    lines.push('Grand Total: ' + formatRs(cartTotal(cart)));
    lines.push('');
    lines.push('Name: ');
    lines.push('Address: ');
    lines.push('Phone: ');
    return lines.join('\n');
  }

  function orderUrl(cart) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(buildOrderText(cart));
  }

  function directOrderUrl(name, variant, price) {
    var label = variant ? name + ' (' + variant + ')' : name;
    var text = 'Assalam-o-Alaikum FULL FLAME! I would like to order: ' + label + ' - ' + formatRs(price) +
      '\n\nName: \nAddress: \nPhone: ';
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  /* addToCart returns a NEW cart array (does not mutate the input). */
  function addToCart(cart, item) {
    var key = item.name + '|' + (item.variant || '');
    var next = cart.map(function (line) {
      return { name: line.name, variant: line.variant, price: line.price, qty: line.qty };
    });
    for (var i = 0; i < next.length; i++) {
      if ((next[i].name + '|' + (next[i].variant || '')) === key) {
        next[i].qty += 1;
        return next;
      }
    }
    next.push({ name: item.name, variant: item.variant || '', price: Number(item.price), qty: 1 });
    return next;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      formatRs: formatRs, cartCount: cartCount, cartTotal: cartTotal,
      buildOrderText: buildOrderText, orderUrl: orderUrl,
      directOrderUrl: directOrderUrl, addToCart: addToCart,
      WHATSAPP_NUMBER: WHATSAPP_NUMBER
    };
  }

  if (typeof document === 'undefined') return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Cart state ---------- */
  var cart = [];
  try {
    var saved = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(saved)) {
      cart = saved.filter(function (l) {
        return l && typeof l.name === 'string' && isFinite(l.price) && isFinite(l.qty) && l.qty > 0;
      });
    }
  } catch (e) { cart = []; }

  function persist() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
  }

  var drawer = document.getElementById('cartDrawer');
  var overlay = document.getElementById('cartOverlay');
  var itemsEl = document.getElementById('cartItems');
  var totalEl = document.getElementById('cartTotal');
  var orderBtn = document.getElementById('cartOrderBtn');
  var floatCart = document.getElementById('floatCart');
  var badges = document.querySelectorAll('.cart-count');

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderCart() {
    var count = cartCount(cart);
    badges.forEach(function (b) { b.textContent = count; b.hidden = count === 0; });
    if (floatCart) {
      floatCart.hidden = count === 0;
      var label = floatCart.querySelector('.float-cart-label');
      if (label) label.textContent = 'Cart (' + count + ') · ' + formatRs(cartTotal(cart));
    }
    if (!itemsEl) return;
    if (cart.length === 0) {
      itemsEl.innerHTML =
        '<div class="cart-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>' +
        '<p>Your cart is empty.<br>Add something hot &amp; spicy from the menu.</p></div>';
    } else {
      itemsEl.innerHTML = cart.map(function (line, i) {
        return '<div class="cart-line">' +
          '<h4>' + escapeHtml(line.name) + '</h4>' +
          (line.variant ? '<div class="variant">' + escapeHtml(line.variant) + ' · ' + formatRs(line.price) + ' each</div>'
                        : '<div class="variant">' + formatRs(line.price) + ' each</div>') +
          '<div class="cart-line-foot">' +
            '<span class="qty">' +
              '<button type="button" data-dec="' + i + '" aria-label="Decrease quantity">&minus;</button>' +
              '<b>' + line.qty + '</b>' +
              '<button type="button" data-inc="' + i + '" aria-label="Increase quantity">+</button>' +
            '</span>' +
            '<span class="line-total">' + formatRs(line.price * line.qty) + '</span>' +
          '</div>' +
          '<button type="button" class="remove-btn" data-remove="' + i + '">Remove</button>' +
        '</div>';
      }).join('');
    }
    if (totalEl) totalEl.textContent = formatRs(cartTotal(cart));
    if (orderBtn) {
      orderBtn.href = cart.length ? orderUrl(cart) : '#';
      orderBtn.style.opacity = cart.length ? '1' : '.45';
      orderBtn.style.pointerEvents = cart.length ? 'auto' : 'none';
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function openCart() {
    if (!drawer) return;
    drawer.classList.add('open');
    overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-cart]').forEach(function (btn) {
    btn.addEventListener('click', openCart);
  });
  if (overlay) overlay.addEventListener('click', closeCart);
  var closeBtn = document.getElementById('cartClose');
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });

  var clearBtn = document.getElementById('clearCart');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    cart = []; persist(); renderCart(); toast('Cart cleared');
  });

  if (itemsEl) itemsEl.addEventListener('click', function (e) {
    var inc = e.target.closest('[data-inc]');
    var dec = e.target.closest('[data-dec]');
    var rem = e.target.closest('[data-remove]');
    if (inc) cart[Number(inc.dataset.inc)].qty += 1;
    else if (dec) {
      var i = Number(dec.dataset.dec);
      cart[i].qty -= 1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
    } else if (rem) cart.splice(Number(rem.dataset.remove), 1);
    else return;
    persist(); renderCart();
  });

  /* ---------- Add-to-cart buttons + variant handling ---------- */
  document.querySelectorAll('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('[data-item]');
      var select = card ? card.querySelector('.variant-select') : null;
      var name = btn.dataset.name;
      var variant = '';
      var price = Number(btn.dataset.price);
      if (select) {
        var opt = select.options[select.selectedIndex];
        variant = opt.dataset.variant || '';
        price = Number(opt.value);
      }
      cart = addToCart(cart, { name: name, variant: variant, price: price });
      persist(); renderCart();
      toast('Added: ' + name + (variant ? ' (' + variant + ')' : ''));
      if (floatCart) {
        floatCart.classList.remove('bump');
        void floatCart.offsetWidth; /* restart animation */
        floatCart.classList.add('bump');
      }
    });
  });

  /* Keep the per-item direct WhatsApp link in sync with the chosen variant. */
  document.querySelectorAll('[data-item]').forEach(function (card) {
    var select = card.querySelector('.variant-select');
    var direct = card.querySelector('.direct-wa');
    if (!select || !direct) return;
    select.addEventListener('change', function () {
      var opt = select.options[select.selectedIndex];
      direct.href = directOrderUrl(direct.dataset.name, opt.dataset.variant || '', Number(opt.value));
    });
  });

  renderCart();

  /* ---------- Hero slideshow (auto crossfade) ---------- */
  var slides = document.querySelectorAll('.hero-slide');
  var dots = document.querySelectorAll('.hero-dots button');
  if (slides.length > 1) {
    var current = 0;
    var timer = null;
    function show(idx) {
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('on', i === current); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === current); });
    }
    function auto() {
      window.clearInterval(timer);
      if (!reduceMotion) timer = window.setInterval(function () { show(current + 1); }, 5200);
    }
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { show(i); auto(); });
    });
    show(0); auto();
  }

  /* ---------- Parallax-lite (hero layers, rAF-throttled) ---------- */
  var parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !reduceMotion) {
    var ticking = false;
    function updateParallax() {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        parallaxEls.forEach(function (el) {
          var speed = parseFloat(el.dataset.parallax) || 0.15;
          el.style.transform = 'translateY(' + (y * speed) + 'px)';
        });
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Subtle 3D tilt (desktop pointer only, max 5deg) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * 5).toFixed(2) +
          'deg) rotateY(' + (px * 5).toFixed(2) + 'deg) translateY(-3px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Menu live search + category chips ---------- */
  var searchInput = document.getElementById('menuSearch');
  if (searchInput) {
    var items = document.querySelectorAll('.menu-item');
    var cats = document.querySelectorAll('.menu-cat');
    var noResults = document.getElementById('noResults');
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      var anyVisible = false;
      items.forEach(function (item) {
        var match = !q || item.dataset.search.indexOf(q) !== -1;
        item.classList.toggle('hidden-by-search', !match);
        if (match) anyVisible = true;
      });
      cats.forEach(function (cat) {
        var visible = cat.querySelector('.menu-item:not(.hidden-by-search)');
        cat.classList.toggle('hidden-by-search', !visible);
      });
      if (noResults) noResults.classList.toggle('show', !anyVisible);
    });
  }

  var chips = document.querySelectorAll('.chips a');
  if (chips.length && 'IntersectionObserver' in window) {
    var chipById = {};
    chips.forEach(function (chip) { chipById[chip.getAttribute('href').slice(1)] = chip; });
    var catIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          chips.forEach(function (c) { c.classList.remove('active'); });
          var chip = chipById[entry.target.id];
          if (chip) {
            chip.classList.add('active');
            chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
          }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.menu-cat').forEach(function (cat) { catIo.observe(cat); });
  }
})();
