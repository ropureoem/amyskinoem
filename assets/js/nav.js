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

// Published overrides are optional. Keep the static site usable offline.
(function renderCMS(){
  const site = 'amyskin';
  async function read(type,slug){
    const query = new URLSearchParams({site,type,slug});
    const response = await fetch('https://website-admin.ropureoem.workers.dev/api/content?'+query,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok) throw Error('Content unavailable');
    return (await response.json())[0];
  }
  function seo(item){
    if(item.seo_title) document.title=item.seo_title;
    const meta=document.querySelector('meta[name="description"]');
    if(meta && item.seo_desc) meta.content=item.seo_desc;
  }
  const article=document.querySelector('[data-cms-article]');
  if(article){
    const title=article.querySelector('h1');
    const slug=new URLSearchParams(location.search).get('slug');
    if(!slug){title.textContent='Article not found';return;}
    read('article',slug).then(item=>{
      if(!item){title.textContent='Article not found';return;}
      document.title=title.textContent=item.title;
      seo(item);
      article.querySelector('[data-body]').textContent=item.body;
    }).catch(()=>{title.textContent='Unable to load this article. Please try again.';});
  }
  if(document.querySelector('[data-cms]')) read('page','site').then(item=>{
    if(!item)return;
    const fields={'home.hero_title':item.hero_title,'home.hero_subtitle':item.hero_subtitle,
      'contact.email':item.email,'contact.phone':item.phone,'seo.title':item.seo_title,'seo.desc':item.seo_desc};
    document.querySelectorAll('[data-cms]').forEach(el=>{
      const key=el.dataset.cms,value=fields[key];
      if(!value)return;
      if(el.tagName==='META'){el.content=value;return;}
      if(el.tagName==='A'){
        const email=key==='contact.email';
        el.href=email?'mailto:'+value:'https://wa.me/'+value.replace(/\D/g,'');
        if(el.hasAttribute('data-link-only'))return;
        el.textContent=el.textContent.replace(email?/[^\s:]+@[^\s]+/:/\+[\d -]+/,()=>value);
      }else el.textContent=value;
    });
    if(item.phone) document.querySelectorAll('.wa-float').forEach(a=>a.href='https://wa.me/'+item.phone.replace(/\D/g,''));
    const form=document.querySelector('form[action^="mailto:"]');
    if(item.email && form)form.action='mailto:'+item.email;
  }).catch(()=>{});
  document.querySelectorAll('[data-cms-product]').forEach(card=>{
    read('product',card.dataset.cmsProduct).then(item=>{
      if(!item)return;
      const fields={name:item.title,specs:item.specs,image:item.image_url,desc:item.body};
      card.querySelectorAll('[data-cms-field]').forEach(el=>{
        const key=el.dataset.cmsField,value=fields[key];
        if(!value)return;
        if(key==='image'){
          if(/^https?:\/\//i.test(value)){el.src=value;el.alt=item.title;}
        }else el.textContent=value;
      });
      if(card.tagName==='MAIN')seo(item);
    }).catch(()=>{});
  });
})();
