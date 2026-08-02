/* Neyvra theme — interactions: drawers, AJAX cart, hero carousel, product gallery, sticky product header. */
(function () {
  'use strict';

  /* ---------------------------------- Drawers ---------------------------------- */
  function openDrawer(type) {
    closeDrawers();
    document.body.classList.add('drawer-open', type + '-open');
    var el = document.getElementById(type === 'menu' ? 'MenuDrawer' : 'CartDrawer');
    if (el) el.setAttribute('aria-hidden', 'false');
  }

  function closeDrawers() {
    document.body.classList.remove('drawer-open', 'menu-open', 'cart-open');
    ['MenuDrawer', 'CartDrawer'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute('aria-hidden', 'true');
    });
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-drawer-open]');
    if (openBtn) {
      e.preventDefault();
      openDrawer(openBtn.getAttribute('data-drawer-open'));
      return;
    }
    var closeBtn = e.target.closest('[data-drawer-close]');
    if (closeBtn) {
      e.preventDefault();
      closeDrawers();
      return;
    }
    if (e.target.matches('[data-drawer-overlay]')) {
      closeDrawers();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawers();
  });

  /* ---------------------------------- AJAX cart ---------------------------------- */
  function updateCartBadges(count) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.hidden = Number(count) === 0;
    });
  }

  function refreshCartDrawer(sections) {
    if (!sections || !sections['cart-drawer']) return;
    var doc = new DOMParser().parseFromString(sections['cart-drawer'], 'text/html');
    var newDrawer = doc.getElementById('CartDrawer');
    var oldDrawer = document.getElementById('CartDrawer');
    if (!newDrawer || !oldDrawer) return;
    var wasOpen = document.body.classList.contains('cart-open');
    oldDrawer.replaceWith(newDrawer);
    if (wasOpen) newDrawer.setAttribute('aria-hidden', 'false');
    updateCartBadges(newDrawer.getAttribute('data-cart-count') || '0');
  }

  function refreshMainCart(sections) {
    if (!sections || !sections['main-cart']) return;
    var oldCart = document.getElementById('MainCart');
    if (!oldCart) return;
    var doc = new DOMParser().parseFromString(sections['main-cart'], 'text/html');
    var newCart = doc.getElementById('MainCart');
    if (newCart) oldCart.replaceWith(newCart);
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!(form.action && form.action.indexOf('/cart/add') !== -1)) return;
    e.preventDefault();

    var submitBtn = form.querySelector('[data-add-to-cart]');
    if (submitBtn) submitBtn.disabled = true;

    var formData = new FormData(form);
    formData.append('sections', 'cart-drawer');

    fetch('/cart/add.js', {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.status) {
          alert(data.description || 'That item could not be added to your cart.');
          return;
        }
        refreshCartDrawer(data.sections);
        openDrawer('cart');
      })
      .catch(function (err) { console.error(err); })
      .finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cart-qty-btn]');
    if (!btn) return;
    e.preventDefault();

    var key = btn.getAttribute('data-key');
    var quantity = Number(btn.getAttribute('data-quantity'));
    btn.disabled = true;

    var sectionIds = ['cart-drawer'];
    if (document.getElementById('MainCart')) sectionIds.push('main-cart');

    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity: quantity, sections: sectionIds })
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        refreshCartDrawer(data.sections);
        refreshMainCart(data.sections);
      })
      .catch(function (err) { console.error(err); });
  });

  /* ---------------------------------- Hero carousel ---------------------------------- */
  function initHeroCarousel(root) {
    var track = root.querySelector('[data-hero-track]');
    if (!track) return;
    var originals = Array.prototype.slice.call(track.children);
    var count = originals.length;
    if (count === 0) return;

    if (count > 1) {
      var firstClone = originals[0].cloneNode(true);
      var lastClone = originals[count - 1].cloneNode(true);
      track.insertBefore(lastClone, originals[0]);
      track.appendChild(firstClone);
    }

    var di = 1;
    var mq = window.matchMedia('(max-width: 768px)');

    function metrics() {
      var basis = mq.matches ? 92 : 88;
      var pitch = basis + 2;
      var offset = (100 - basis) / 2 - 1;
      return { pitch: pitch, offset: offset };
    }

    function setTransform(animate) {
      var m = metrics();
      track.style.transition = animate ? 'transform .55s cubic-bezier(.45,0,.15,1)' : 'none';
      track.style.transform = 'translateX(calc(' + m.offset + '% - ' + di * m.pitch + '%))';
    }

    function flash(el) {
      el.classList.add('is-active');
      setTimeout(function () { el.classList.remove('is-active'); }, 260);
    }

    var timer;
    function startTimer() {
      clearInterval(timer);
      if (count < 2) return;
      timer = setInterval(function () { advance(1); }, Number(root.getAttribute('data-autoplay')) || 5000);
    }

    function advance(dir) {
      startTimer();
      di += dir;
      setTransform(true);
      setTimeout(function () {
        if (di === count + 1) {
          di = 1;
          setTransform(false);
          void track.offsetWidth;
        } else if (di === 0) {
          di = count;
          setTransform(false);
          void track.offsetWidth;
        }
      }, 570);
    }

    var prevBtn = root.querySelector('[data-hero-prev]');
    var nextBtn = root.querySelector('[data-hero-next]');
    if (prevBtn) prevBtn.addEventListener('click', function () { flash(prevBtn); advance(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { flash(nextBtn); advance(1); });

    mq.addEventListener('change', function () { setTransform(false); });
    window.addEventListener('resize', function () { setTransform(false); });

    setTransform(false);
    startTimer();
  }

  document.querySelectorAll('[data-hero-carousel]').forEach(initHeroCarousel);

  /* ---------------------------------- Product gallery ---------------------------------- */
  function initProductGallery() {
    var col = document.querySelector('[data-sticky-col]');
    if (!col) return;
    var track = col.querySelector('[data-gallery-track]');
    var swipeEl = col.querySelector('[data-gallery-swipe]');
    var thumbsRail = col.querySelector('[data-gallery-thumbs]');
    var prevBtn = col.querySelector('[data-gallery-prev]');
    var nextBtn = col.querySelector('[data-gallery-next]');
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    var count = slides.length;
    var active = 0;

    function update() {
      track.style.transform = 'translateX(' + -active * 100 + '%)';
      var thumbs = col.querySelectorAll('[data-gallery-thumb]');
      thumbs.forEach(function (t, i) { t.classList.toggle('is-active', i === active); });
      if (prevBtn) prevBtn.hidden = active === 0;
      if (nextBtn) nextBtn.hidden = active === count - 1;

      var activeThumb = thumbs[active];
      if (activeThumb && thumbsRail) {
        var cLeft = thumbsRail.scrollLeft;
        var cRight = cLeft + thumbsRail.clientWidth;
        var tLeft = activeThumb.offsetLeft;
        var tRight = tLeft + activeThumb.offsetWidth;
        if (tLeft < cLeft) thumbsRail.scrollTo({ left: tLeft - 10, behavior: 'smooth' });
        else if (tRight > cRight) thumbsRail.scrollTo({ left: tRight - thumbsRail.clientWidth + 10, behavior: 'smooth' });
      }
    }

    function goTo(i) {
      active = Math.max(0, Math.min(count - 1, i));
      update();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(active - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(active + 1); });
    col.querySelectorAll('[data-gallery-thumb]').forEach(function (btn) {
      btn.addEventListener('click', function () { goTo(Number(btn.getAttribute('data-index'))); });
    });

    if (swipeEl && count > 1) {
      var startX = 0, dx = 0, dragging = false;
      var threshold = 40;

      var applyDrag = function (offsetPx) {
        track.style.transition = 'none';
        track.style.transform = 'translateX(calc(' + -active * 100 + '% + ' + offsetPx + 'px))';
      };
      var onDown = function (x) { dragging = true; startX = x; dx = 0; swipeEl.style.cursor = 'grabbing'; };
      var onMove = function (x) { if (dragging) { dx = x - startX; applyDrag(dx); } };
      var onUp = function () {
        if (!dragging) return;
        dragging = false;
        swipeEl.style.cursor = 'grab';
        track.style.transition = '';
        if (dx > threshold) goTo(active - 1);
        else if (dx < -threshold) goTo(active + 1);
        else update();
        dx = 0;
      };

      swipeEl.addEventListener('mousedown', function (e) { onDown(e.clientX); });
      window.addEventListener('mousemove', function (e) { onMove(e.clientX); });
      window.addEventListener('mouseup', onUp);
      swipeEl.addEventListener('touchstart', function (e) { onDown(e.touches[0].clientX); }, { passive: true });
      swipeEl.addEventListener('touchmove', function (e) { onMove(e.touches[0].clientX); }, { passive: true });
      swipeEl.addEventListener('touchend', onUp);
    }

    update();
  }

  initProductGallery();

  /* ---------------------------------- Sticky / collapsing product header ---------------------------------- */
  function initProductHeaderScroll() {
    if (document.body.getAttribute('data-template') !== 'product') return;
    var header = document.querySelector('[data-header]');
    var subbars = header ? header.querySelector('[data-header-subbars]') : null;
    var galleryCol = document.querySelector('[data-sticky-col]');
    var lastY = window.scrollY;

    function onScroll() {
      var y = window.scrollY;
      var atTop = y < 60;
      var goingDown = y > lastY;

      if (subbars) subbars.classList.toggle('is-collapsed', !atTop);
      if (header) {
        if (atTop || !goingDown) header.classList.remove('is-hidden');
        else if (goingDown && y > 140) header.classList.add('is-hidden');
      }
      if (galleryCol) galleryCol.style.top = (atTop || !goingDown) ? '88px' : '24px';

      lastY = y <= 0 ? 0 : y;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  initProductHeaderScroll();
})();
