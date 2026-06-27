
document.addEventListener('DOMContentLoaded', function () {
  try {
    const variantData = window.variantData || {};

    /* ---------------- HELPERS ---------------- */

    const getForm = () =>
      document.querySelector('form[data-type="add-to-cart-form"]');

    const getVariantIdInput = () =>
      getForm()?.querySelector('input[name="id"]');

    const getAddToCartBtn = () =>
      document.querySelector(
        'add-to-cart-component button[name="add"], button[name="add"]'
      );

    const getQtyDropdown = () =>
      document.getElementById('quantityDropdown') ||
      document.querySelector('.qty-adjuster');

    function ensureMessageEl(btn) {
      let el = document.getElementById('exceeding-quantity-message');
      if (!el && btn) {
        el = document.createElement('div');
        el.id = 'exceeding-quantity-message';
        el.style.color = 'red';
        el.style.marginTop = '8px';
        el.style.fontSize = '14px';
        // el.style.textAlign = 'center';
        btn.after(el);
      }
      return el;
    }

    function setATC(disabled, message = '') {
      const btn = getAddToCartBtn();
      if (!btn) return;

      const msgEl = ensureMessageEl(btn);
      btn.disabled = disabled;
      btn.toggleAttribute('aria-disabled', disabled);
      if (msgEl) msgEl.textContent = message;
    }

    function clearShopifyErrors() {
      const selectors = [
        '.product-form__error-message',
        '.cart-notification__error',
        '.cart-item__error',
        '[role="alert"]'
      ];

      selectors.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => {
          if (
            el.textContent &&
            (
              el.textContent.includes('maximum quantity') ||
              el.textContent.includes('already in your cart') ||
              el.textContent.includes('availability') ||
              el.textContent.includes('Only')
            )
          ) {
            el.textContent = '';
            el.style.display = 'none';
          }
        });
      });
    }

    function getVariantId() {
      return getVariantIdInput()?.value || '';
    }

    function getQty() {
      const dd = getQtyDropdown();
      const v = dd ? Number(dd.value) : 0;
      return Number.isFinite(v) ? v : 0;
    }

    /* ---------------- CORE LOGIC ---------------- */

    function validateQuantity() {
      const variantId = getVariantId();
      const qty = getQty();

      if (!variantId || !variantData[variantId]) {
        setATC(false);
        return true;
      }

      const {
        inventory_quantity,
        inventory_policy,
        inventory_management,
        cart_quantity = 0
      } = variantData[variantId];

      // Inventory not tracked → unlimited
      if (!inventory_management) {
        setATC(false);
        return true;
      }

      // Continue selling → unlimited
      if (inventory_policy === 'continue') {
        setATC(false);
        return true;
      }

      // Tracked + deny
      if (cart_quantity + qty > inventory_quantity) {
        setATC(true, 'Quantity exceeding available stock');
        return false;
      }

      setATC(false);
      return true;
    }

    /* ---------------- EVENTS ---------------- */

    // Quantity change works normally
    getQtyDropdown()?.addEventListener('change', function () {
      clearShopifyErrors();
      validateQuantity();
    });

    // 🔥 FIX: Observe variant ID changes (theme does not fire change event)
    function observeVariantIdChange() {
      const variantInput = getVariantIdInput();
      if (!variantInput) return;

      let lastValue = variantInput.value;

      const observer = new MutationObserver(() => {
        if (variantInput.value !== lastValue) {
          lastValue = variantInput.value;
          clearShopifyErrors();
          validateQuantity();
        }
      });

      observer.observe(variantInput, {
        attributes: true,
        attributeFilter: ['value']
      });
    }

    // Block invalid submit
    document.addEventListener(
      'submit',
      function (e) {
        if (!validateQuantity()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return false;
        }
      },
      true
    );

    // Init
    clearShopifyErrors();
    validateQuantity();
    observeVariantIdChange();

  } catch (err) {
    console.error('Quantity validation error:', err);
  }
});
// 
  // collection filter
function initDropdowns(scope) {
  scope.querySelectorAll('.has-dropdown > a').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();

      const li = link.closest('.has-dropdown');
      const submenu = li.querySelector('.child-menu');
      if (!submenu) return;

      const isOpen = li.classList.contains('is-open');

      if (isOpen) {
        submenu.style.height = submenu.scrollHeight + 'px';
        requestAnimationFrame(() => submenu.style.height = '0px');
      } else {
        submenu.style.height = submenu.scrollHeight + 'px';
      }

      li.classList.toggle('is-open');
    });
  });
}

initDropdowns(document);

/* Mobile drawer */
const mobileWrapper = document.querySelector('.collection-header-mobile');
const openBtn = document.querySelector('.collection-mobile-toggle');
const closeBtn = document.querySelector('.mobile-drawer-close');

openBtn?.addEventListener('click', () => {
  mobileWrapper.classList.add('is-open');
});

closeBtn?.addEventListener('click', () => {
  mobileWrapper.classList.remove('is-open');
});

mobileWrapper?.addEventListener('click', e => {
  if (e.target === mobileWrapper) {
    mobileWrapper.classList.remove('is-open');
  }
});



// 

let searchActivated = false;

/* Activate search on click */
document.addEventListener('click', (e) => {
  const input = e.target.closest('.explicit-search .search-input');
  if (!input) return;

  const search = input.closest('.explicit-search');
  const submitBtn = search.querySelector('.search-submit');

  searchActivated = true;

  input.style.caretColor = 'auto';
  input.focus(); // 👈 force focus once, correctly

  if (submitBtn) {
    submitBtn.classList.add('is-active');
  }
});

/* Handle typing */
document.addEventListener('input', (e) => {
  const input = e.target.closest('.explicit-search .search-input');
  if (!input) return;

  if (!searchActivated) {
    input.value = '';
    return;
  }

  const search = input.closest('.explicit-search');
  const wrapper = search.querySelector('.predictive-search-form__content-wrapper');
  if (!wrapper) return;

  wrapper.style.display = input.value.trim().length ? 'block' : 'none';
});

/* Prevent ENTER submit */
document.addEventListener('keydown', (e) => {
  const input = e.target.closest('.explicit-search .search-input');
  if (!input) return;

  if (e.key === 'Enter') {
    e.preventDefault();
  }
});

/* Hide when clicking outside */
document.addEventListener('click', (e) => {
  document.querySelectorAll('.explicit-search').forEach(search => {
    if (search.contains(e.target)) return;

    const wrapper = search.querySelector('.predictive-search-form__content-wrapper');
    const input = search.querySelector('.search-input');
    const submitBtn = search.querySelector('.search-submit');

    if (!wrapper || !input) return;

    wrapper.style.display = 'none';
    input.style.caretColor = 'transparent';
    searchActivated = false;

    if (submitBtn) {
      submitBtn.classList.remove('is-active');
    }
  });
});

/* Hide & reset on ESC */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;

  document.querySelectorAll('.explicit-search').forEach(search => {
    const wrapper = search.querySelector('.predictive-search-form__content-wrapper');
    const input = search.querySelector('.search-input');
    const submitBtn = search.querySelector('.search-submit');

    if (!wrapper || !input) return;

    wrapper.style.display = 'none';
    input.style.caretColor = 'transparent';
    searchActivated = false;

    if (submitBtn) {
      submitBtn.classList.remove('is-active');
    }
  });
});
