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
    var giftsBox = qs('[data-lym-gifts]', root);
    var atcButtons = qsa('[data-lym-atc]', root);
    qsa('[data-lym-sticky] [data-lym-atc]').forEach(function (btn) {
      if (atcButtons.indexOf(btn) === -1) atcButtons.push(btn);
    });
    var finePrint = qs('[data-lym-fine]', root);
    var subscribeOnly = qsa('[data-lym-subscribe-only]', root);

    if (!hasPlans) {
      if (planRoot) planRoot.hidden = true;
      if (giftsBox) giftsBox.hidden = true;
      subscribeOnly.forEach(function (el) {
        el.hidden = true;
      });
    }

    function variantByOption(option1) {
      return (
        variants.find(function (v) {
          return v.option1 === option1 && v.available !== false;
        }) ||
        variants.find(function (v) {
          return v.option1 === option1;
        })
      );
    }

    function planPriceForVariant(variant) {
      var price = variant.price;
      if (!hasPlans || !sellingPlanGroups[0] || !sellingPlanGroups[0].selling_plans[0]) {
        return price;
      }
      var plans = sellingPlanGroups[0].selling_plans;
      var card = qs(
        '.lym-offer.is-selected, .ninja-offer__card.is-selected, .ninja-offer__card.is-active',
        root
      );
      var idx = card ? parseInt(card.getAttribute('data-index') || '0', 10) : 0;
      var plan = plans[Math.min(idx, plans.length - 1)] || plans[0];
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

    function sync() {
      var selectedCard =
        qs('.lym-offer.is-selected, .ninja-offer__card.is-selected, .ninja-offer__card.is-active', root);
      var optionName = selectedCard ? selectedCard.getAttribute('data-option') : null;
      var variant = optionName ? variantByOption(optionName) : variants[0];
      if (!variant) return;
      selectedVariantId = variant.id;

      if (hasPlans && planMode === 'subscribe') {
        var group = sellingPlanGroups[0];
        var plans = (group && group.selling_plans) || [];
        var idx = selectedCard ? parseInt(selectedCard.getAttribute('data-index') || '0', 10) : 0;
        var plan = plans[Math.min(idx, plans.length - 1)] || plans[0];
        selectedSellingPlanId = plan ? plan.id : null;
        if (giftsBox) giftsBox.classList.remove('is-locked');
      } else {
        selectedSellingPlanId = null;
        if (giftsBox) giftsBox.classList.add('is-locked');
      }

      qsa('[data-lym-plan-price]', root).forEach(function (el) {
        var mode = el.getAttribute('data-lym-plan-price');
        if (mode === 'onetime') el.textContent = money(variant.price);
        if (mode === 'subscribe') el.textContent = money(planPriceForVariant(variant));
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
          finePrint.innerHTML =
            onetime + ' · <a href="' + refundUrl + '">' + refund + '</a>';
        }
      }

      var stickyPrice = qs('[data-lym-sticky-price]');
      if (stickyPrice) {
        stickyPrice.textContent =
          planMode === 'subscribe' ? money(planPriceForVariant(variant)) : money(variant.price);
      }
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
          var wrap = qs('#ninja-offer-ninja_offer_main', root);
          if (wrap) wrap.setAttribute('data-selected', card.getAttribute('data-index') || '');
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

    if (planRoot && hasPlans) {
      qsa('.lym-plan', planRoot).forEach(function (card) {
        card.addEventListener('click', function () {
          qsa('.lym-plan', planRoot).forEach(function (c) {
            c.classList.remove('is-selected');
          });
          card.classList.add('is-selected');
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
            // Prefer host theme cart drawer if present; otherwise go to cart.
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
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          var ans = qs('[data-lym-faq-answer]', item);
          if (ans) ans.hidden = false;
        }
      });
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

  function initSticky() {
    var sticky = qs('[data-lym-sticky]');
    var buyBox = qs('[data-lym-buy]');
    if (!sticky || !buyBox || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          sticky.classList.toggle(
            'is-visible',
            !entry.isIntersecting && window.scrollY > 400
          );
        });
      },
      { threshold: 0.05 }
    );
    io.observe(buyBox);
  }

  function initCountdown(root) {
    var bar = qs('[data-lym-announce]', root);
    if (!bar) return;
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
  }

  function boot(scope) {
    var root = scope || document;
    qsa('[data-lym-root]', root).forEach(function (box) {
      initCountdown(box);
    });
    // Also allow announce outside buy when scoped to document
    if (!scope) initCountdown(document);
    qsa('[data-lym-buy]', root).forEach(function (box) {
      initGallery(box);
      initBuyBox(box);
    });
    qsa('[data-lym-faq]', root).forEach(initFaq);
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
