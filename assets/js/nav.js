/* Amy Skin mobile nav toggle — vanilla JS, no dependencies.
   Toggles the slide-down mobile menu in the site header. */
(function () {
  var btn = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;

  function close() {
    btn.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open menu');
    menu.classList.remove('is-open');
    document.removeEventListener('click', onDocClick);
  }

  function onDocClick(e) {
    if (!e.target.closest('header.site')) close();
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = !menu.classList.contains('is-open');
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    if (open) {
      document.addEventListener('click', onDocClick);
    } else {
      document.removeEventListener('click', onDocClick);
    }
  });

  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();

(function () {
  var src = 'https://website-admin.ropureoem.workers.dev/beacon.js';
  if (document.querySelector('script[src="' + src + '"]')) return;

  var script = document.createElement('script');
  script.src = src;
  script.defer = true;
  document.head.appendChild(script);
})();

(function () {
  var form = document.querySelector('form[action^="mailto:info@amyskinoem.com"]');
  if (!form) return;

  var fallback = false;
  var pending = false;

  form.addEventListener('submit', async function (event) {
    if (fallback) return;
    event.preventDefault();
    if (pending) return;

    var status = form.querySelector('p[role="status"]');
    if (status) status.textContent = '';

    // Some translated forms use localized field names with the same IDs.
    var fields = new FormData(form);
    function value(name, id) {
      return fields.get(name) || fields.get(form.querySelector(id)?.name) || '';
    }

    var inquiry = {
      site: 'amyskin',
      name: '',
      company: fields.get('Brand') || '',
      email: fields.get('Email') || '',
      whatsapp: '',
      country: value('Target market', '#market'),
      message: [
        'Product type: ' + value('Product type', '#product'),
        'Formula: ' + value('Formula', '#formula'),
        'Quantity per SKU: ' + (fields.get('Quantity per SKU') || ''),
        '',
        fields.get('Details') || ''
      ].join('\n'),
      website: ''
    };

    pending = true;
    try {
      var response = await fetch('https://website-admin.ropureoem.workers.dev/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiry)
      });
      if (!response.ok) throw new Error('Inquiry request failed');
    } catch (error) {
      fallback = true;
      form.submit();
      return;
    } finally {
      pending = false;
      fallback = false;
    }

    if (!status) {
      status = document.createElement('p');
      status.setAttribute('role', 'status');
      form.appendChild(status);
    }
    status.textContent = 'Thank you — your inquiry has been received. We will reply soon.';
    form.reset();
  });
})();
