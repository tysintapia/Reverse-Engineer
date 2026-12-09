(function () {
  'use strict';

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function money(cents) {
    try {
      return Shopify.formatMoney
        ? Shopify.formatMoney(cents, window.themeMoneyFormat || '${{amount}}')
        : '$' + (cents / 100).toFixed(2);
    } catch (e) {
      return '$' + (cents / 100).toFixed(2);
    }
  }

  function ordinalDate(d) {
    var day = d.getDate();
    var months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    var suf = 'th';
    if (day % 10 === 1 && day !== 11) suf = 'st';
    else if (day % 10 === 2 && day !== 12) suf = 'nd';
    else if (day % 10 === 3 && day !== 13) suf = 'rd';
    return months[d.getMonth()] + ' ' + day + suf;
  }

  function addToCart(payload) {
    return fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    }).then(function (r) {
      if (!r.ok) {
        return r.json().then(function (err) {
          throw err;
        });
      }
      return r.json();
    });
  }

  function initGallery(root) {
    var main = qs('[data-lym-gallery-main]', root);
    var thumbs = qsa('[data-lym-thumb]', root);
    if (!main || !thumbs.length) return;
    thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        thumbs.forEach(function (t) {
          t.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        var src = btn.getAttribute('data-src');
        var srcset = btn.getAttribute('data-srcset');
        var img = qs('img', main);
        if (img && src) {
          img.src = src;
          if (srcset) img.srcset = srcset;
        }
      });
    });
  }

  function initBuyBox(root) {
    var productJson = qs('[data-lym-product-json]', root);
    if (!productJson) return;
    var product = JSON.parse(productJson.textContent);
    var variants = product.variants || [];
    var sellingPlanGroups = product.selling_plan_groups || [];
    var hasPlans = sellingPlanGroups.length > 0;

    var selectedVariantId = null;
    var planMode = 'onetime';
    var selectedSellingPlanId = null;

    var offerRoot = qs('[data-lym-offers]', root);
    var planRoot = qs('[data-lym-plans]', root);
    var giftsBox = qs('[data-lym-tier-gifts]', root) || qs('[data-lym-gifts]', root);
    var atcButtons = qsa('[data-lym-atc]', root);
    qsa('[data-lym-sticky] [data-lym-atc]').forEach(function (btn) {
      if (atcButtons.indexOf(btn) === -1) atcButtons.push(btn);
    });
    var finePrint = qs('[data-lym-fine]', root);
    var subscribeOnly = qsa('[data-lym-subscribe-only]', root);
    var atcLabel = qs('[data-lym-atc-label]', root);
    var atcCompare = qs('[data-lym-atc-compare]', root);
    var buySection = qs('[data-lym-buy]') || root;

    function variantByOption(option1) {
      return (
        variants.find(function (v) {
          return v.option1 === option1 && v.available !== false;
        }) ||
        variants.find(function (v) {
          return v.option1 === option1;
        }) ||
        variants.find(function (v) {
          return String(v.id) === String(option1);
        })
      );
    }

    function selectedCard() {
      return qs(
        '.lym-offer.is-selected, .ninja-offer__card.is-selected, .ninja-offer__card.is-active',
        root
      );
    }

    function planPriceForVariant(variant) {
      var price = variant.price;
      if (!hasPlans || !sellingPlanGroups[0] || !sellingPlanGroups[0].selling_plans[0]) {
        return Math.round(variant.price * 0.85);
      }
      var plans = sellingPlanGroups[0].selling_plans;
      var card = selectedCard();
      var idx = card ? parseInt(card.getAttribute('data-index') || '0', 10) : 0;
      var plan = plans[Math.min(Math.max(idx - 1, 0), plans.length - 1)] || plans[0];
      var adj = plan.price_adjustments && plan.price_adjustments[0];
      if (adj && adj.value_type === 'percentage') {
        return Math.round(variant.price * (1 - adj.value / 100));
      }
      if (adj && adj.value_type === 'fixed_amount') {
        return Math.max(0, variant.price - adj.value);
      }
      if (adj && adj.value_type === 'price') {
        return adj.value;
      }
      return price;
    }

    function syncNudges(index) {
      qsa('[data-lym-nudges] [data-nudge]', root).forEach(function (el) {
        var n = parseInt(el.getAttribute('data-nudge') || '0', 10);
        el.hidden = n !== index;
      });
    }

    function syncTierGifts(index) {
      qsa('[data-lym-tier-gifts] .ninja-gift, [data-lym-tier-gifts] [data-unlock]', root).forEach(
        function (el) {
          var unlock = parseInt(el.getAttribute('data-unlock') || '1', 10);
          if (index >= unlock) el.classList.remove('is-locked');
          else el.classList.add('is-locked');
        }
      );
    }

    function syncAtcLabel(variant, displayPrice) {
      if (!atcLabel) return;
      var label = 'Add To Cart';
      var btn = qs('[data-lym-main-atc]', root);
      // keep leading text from settings if present in initial markup
      var raw = atcLabel.childNodes[0] && atcLabel.childNodes[0].textContent;
      if (raw && raw.trim()) {
        label = raw.replace(/\s*[–—-].*$/, '').trim() || label;
      }
      var html = label + '&nbsp;– ' + money(displayPrice);
      var compare = variant.compare_at_price || 0;
      if (compare > displayPrice) {
        html += ' <s data-lym-atc-compare>' + money(compare) + '</s>';
      } else {
        html += ' <s data-lym-atc-compare hidden></s>';
      }
      atcLabel.innerHTML = html;
      atcCompare = qs('[data-lym-atc-compare]', root);
      if (btn) btn.setAttribute('data-price', String(displayPrice));
    }

    function sync() {
      var card = selectedCard();
      var optionName = card ? card.getAttribute('data-option') : null;
      var variantId = card ? card.getAttribute('data-variant-id') : null;
      var variant =
        (variantId &&
          variants.find(function (v) {
            return String(v.id) === String(variantId);
          })) ||
        (optionName ? variantByOption(optionName) : null) ||
        variants[0];
      if (!variant) return;
      selectedVariantId = variant.id;
      var index = card ? parseInt(card.getAttribute('data-index') || '1', 10) : 1;

      if (offerRoot) {
        offerRoot.setAttribute('data-selected', String(index));
        offerRoot.setAttribute('data-mode', planMode === 'subscribe' ? 'sub' : 'one');
      }
      if (buySection) buySection.setAttribute('data-offer-state', String(index));

      if (hasPlans && planMode === 'subscribe') {
        var group = sellingPlanGroups[0];
        var plans = (group && group.selling_plans) || [];
        var plan = plans[Math.min(Math.max(index - 1, 0), plans.length - 1)] || plans[0];
        selectedSellingPlanId = plan ? plan.id : null;
        if (giftsBox) giftsBox.classList.remove('is-locked');
      } else {
        selectedSellingPlanId = null;
        if (giftsBox) giftsBox.classList.add('is-locked');
      }

      var displayPrice =
        planMode === 'subscribe' ? planPriceForVariant(variant) : variant.price;

      qsa('[data-lym-plan-price]', root).forEach(function (el) {
        var mode = el.getAttribute('data-lym-plan-price');
        if (mode === 'onetime') el.textContent = money(variant.price);
        if (mode === 'subscribe') el.textContent = money(planPriceForVariant(variant));
      });

      syncAtcLabel(variant, displayPrice);
      syncNudges(index);
      syncTierGifts(index);

      subscribeOnly.forEach(function (el) {
        el.hidden = planMode !== 'subscribe';
      });

      if (finePrint) {
        if (planMode === 'subscribe' && selectedSellingPlanId) {
          finePrint.textContent = finePrint.getAttribute('data-subscribe-copy') || 'Subscription · cancel anytime';
        } else if (planMode === 'subscribe' && !selectedSellingPlanId) {
          finePrint.textContent =
            finePrint.getAttribute('data-subscribe-fallback') ||
            'Subscribe coming soon — adding as one-time for now';
        } else {
          var refundUrl = finePrint.getAttribute('data-refund-url') || '/policies/refund-policy';
          var onetime = finePrint.getAttribute('data-onetime-copy') || 'One-time order, no subscription';
          var refund = finePrint.getAttribute('data-refund-label') || 'Refund Terms';
          finePrint.innerHTML = onetime + ' · <a href="' + refundUrl + '">' + refund + '</a>';
        }
      }

      var stickyPrice = qs('[data-lym-sticky-price]');
      if (stickyPrice) stickyPrice.textContent = money(displayPrice);
      var stickyTitle = qs('[data-lym-sticky-title]');
      if (stickyTitle) stickyTitle.textContent = product.title;
    }

    function offerCards() {
      return qsa('.lym-offer, .ninja-offer__card', offerRoot || root);
    }

    if (offerRoot || root) {
      offerCards().forEach(function (card) {
        function selectCard() {
          offerCards().forEach(function (c) {
            c.classList.remove('is-selected', 'is-active');
            c.setAttribute('aria-checked', 'false');
          });
          card.classList.add('is-selected', 'is-active');
          card.setAttribute('aria-checked', 'true');
          sync();
        }
        card.addEventListener('click', selectCard);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectCard();
          }
        });
      });
    }

    if (planRoot) {
      qsa('.lym-plan, .ninja-offer__purchase-opt', planRoot).forEach(function (card) {
        card.addEventListener('click', function () {
          qsa('.lym-plan, .ninja-offer__purchase-opt', planRoot).forEach(function (c) {
            c.classList.remove('is-selected', 'is-active');
          });
          card.classList.add('is-selected', 'is-active');
          planMode = card.getAttribute('data-plan') || 'onetime';
          sync();
        });
      });
    }

    atcButtons.forEach(function (atcBtn) {
      atcBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (!selectedVariantId) sync();
        if (!selectedVariantId) return;
        atcBtn.disabled = true;
        var payload = { items: [{ id: selectedVariantId, quantity: 1 }] };
        if (selectedSellingPlanId) {
          payload.items[0].selling_plan = selectedSellingPlanId;
        }
        addToCart(payload)
          .then(function () {
            document.dispatchEvent(new CustomEvent('lym:cart:added'));
            if (window.theme && typeof window.theme.openCart === 'function') {
              window.theme.openCart();
            } else {
              window.location.href = '/cart';
            }
          })
          .catch(function (err) {
            alert((err && err.description) || 'Could not add to cart');
          })
          .finally(function () {
            atcBtn.disabled = false;
          });
      });
    });

    var defaultCard =
      qs('.lym-offer[data-default="true"], .ninja-offer__card[data-default="true"]', root) ||
      qs('.lym-offer.is-selected, .ninja-offer__card.is-selected, .ninja-offer__card.is-active', root) ||
      qs('.lym-offer, .ninja-offer__card', root);
    if (defaultCard) {
      offerCards().forEach(function (c) {
        c.classList.remove('is-selected', 'is-active');
        c.setAttribute('aria-checked', 'false');
      });
      defaultCard.classList.add('is-selected', 'is-active');
      defaultCard.setAttribute('aria-checked', 'true');
    }
    sync();
  }

  function initDelivery(root) {
    qsa('[data-lym-delivery]', root).forEach(function (wrap) {
      var offset = parseInt(wrap.getAttribute('data-offset-days') || '3', 10);
      var dateEl = qs('[data-lym-delivery-date]', wrap);
      if (!dateEl) return;
      var d = new Date();
      d.setDate(d.getDate() + offset);
      dateEl.textContent = ordinalDate(d);
    });
  }

  function initFaq(root) {
    qsa('[data-lym-faq-item]', root).forEach(function (item) {
      var btn = qs('[data-lym-faq-toggle]', item);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var wasOpen = item.classList.contains('is-open');
        qsa('[data-lym-faq-item]', root).forEach(function (i) {
          i.classList.remove('is-open');
          var a = qs('[data-lym-faq-answer]', i);
          if (a) a.hidden = true;
          var span = qs('[data-lym-faq-toggle] span', i);
          if (span) span.textContent = '+';
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          var ans = qs('[data-lym-faq-answer]', item);
          if (ans) ans.hidden = false;
          var openSpan = qs('[data-lym-faq-toggle] span', item);
          if (openSpan) openSpan.textContent = '–';
        }
      });
    });
  }

  function initTabs(root) {
    qsa('[data-lym-tabs]', root).forEach(function (wrap) {
      var triggers = qsa('[data-tab-trigger]', wrap);
      var panels = qsa('[data-tab-panel]', wrap);
      triggers.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-tab-trigger');
          triggers.forEach(function (t) {
            t.setAttribute('aria-selected', t === btn ? 'true' : 'false');
          });
          panels.forEach(function (p) {
            var match = p.getAttribute('data-tab-panel') === id;
            p.hidden = !match;
            p.classList.toggle('is-active', match);
          });
        });
      });
    });
  }

  function initCarousel(root) {
    qsa('[data-lym-review-carousel]', root).forEach(function (wrap) {
      var slides = qsa('[data-lym-carousel-slide]', wrap);
      if (!slides.length) return;
      var idx = 0;
      function show(i) {
        idx = (i + slides.length) % slides.length;
        slides.forEach(function (s, n) {
          s.classList.toggle('is-hidden', n !== idx);
        });
      }
      var prev = qs('[data-lym-carousel-prev]', wrap);
      var next = qs('[data-lym-carousel-next]', wrap);
      if (prev)
        prev.addEventListener('click', function () {
          show(idx - 1);
        });
      if (next)
        next.addEventListener('click', function () {
          show(idx + 1);
        });
      show(0);
    });
  }

  function initReviews(root) {
    var btn = qs('[data-lym-reviews-more]', root);
    if (!btn) return;
    btn.addEventListener('click', function () {
      qsa('[data-lym-review-extra]', root).forEach(function (el) {
        el.hidden = false;
      });
      btn.hidden = true;
    });
  }

  function initFlips(root) {
    qsa('[data-lym-flip]', root).forEach(function (card) {
      card.addEventListener('click', function () {
        card.classList.toggle('is-flipped');
      });
    });
  }

  function setStickyVisible(sticky, visible) {
    if (!sticky) return;
    sticky.classList.toggle('is-visible', visible);
    sticky.setAttribute('aria-hidden', visible ? 'false' : 'true');
    if (visible) sticky.removeAttribute('hidden');
    else sticky.setAttribute('hidden', '');
  }

  function initSticky() {
    var sticky = qs('[data-lym-sticky]');
    if (!sticky) return;
    // Track the MAIN ATC only — not the whole buy box (which kept sticky mid-cards).
    var mainAtc =
      qs('[data-lym-main-atc]') ||
      qs('#ninja-atc-main') ||
      qs('[data-lym-atc-wrap]');
    setStickyVisible(sticky, false);
    if (!mainAtc) return;

    function updateSticky() {
      var rect = mainAtc.getBoundingClientRect();
      // Show only once the main ATC has fully scrolled above the viewport.
      // While it is still below the fold (or intersecting), keep sticky hidden
      // so it cannot overlay bundle cards mid buy-box.
      var scrolledPast = rect.bottom < 0;
      setStickyVisible(sticky, scrolledPast);
    }

    updateSticky();
    window.addEventListener('scroll', updateSticky, { passive: true });
    window.addEventListener('resize', updateSticky);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(updateSticky, { threshold: [0, 0.01, 1] });
      io.observe(mainAtc);
    }
  }

  function initCountdown(root) {
    qsa('[data-lym-announce], [data-lym-atc-countdown]', root).forEach(function (bar) {
      var hours = parseFloat(bar.getAttribute('data-lym-countdown-hours') || '0');
      if (!hours || hours <= 0) return;
      var end = Date.now() + hours * 3600 * 1000;
      var hEl = qs('[data-lym-cd="h"]', bar);
      var mEl = qs('[data-lym-cd="m"]', bar);
      var sEl = qs('[data-lym-cd="s"]', bar);
      if (!hEl || !mEl || !sEl) return;
      function tick() {
        var left = Math.max(0, end - Date.now());
        var total = Math.floor(left / 1000);
        var h = Math.floor(total / 3600);
        var m = Math.floor((total % 3600) / 60);
        var s = total % 60;
        hEl.textContent = String(h).padStart(2, '0');
        mEl.textContent = String(m).padStart(2, '0');
        sEl.textContent = String(s).padStart(2, '0');
      }
      tick();
      setInterval(tick, 1000);
    });
  }

  function boot(scope) {
    var root = scope || document;
    initCountdown(root);
    if (!scope) initCountdown(document);
    qsa('[data-lym-buy]', root).forEach(function (box) {
      initGallery(box);
      initBuyBox(box);
      initDelivery(box);
      initTabs(box);
      initCarousel(box);
      initFaq(box);
    });
    // FAQ / tabs may also live outside buy
    qsa('[data-lym-faq]', root).forEach(initFaq);
    qsa('[data-lym-tabs]', root).forEach(function (el) {
      if (!el.closest('[data-lym-buy]')) initTabs(el.parentNode || root);
    });
    qsa('[data-lym-reviews]', root).forEach(initReviews);
    initFlips(root);
    initSticky();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      boot();
    });
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', function (e) {
    boot(e.target);
  });

  window.LymphoriaProduct = { boot: boot, addToCart: addToCart };
})();
