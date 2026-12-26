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
  const productFolder = 'formulas';
  const articleFolder = 'blog';
  const mainPages = ['index','categories','brand','packaging','about','quote'];
  async function read(type,slug){
    const query = new URLSearchParams({site,type,slug});
    const response = await fetch('https://website-admin.ropureoem.workers.dev/api/content?'+query,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok) throw Error('Content unavailable');
    return (await response.json())[0];
  }
  function applySeo(item){
    if(item.seo_title) document.title=item.seo_title;
    const meta=document.querySelector('meta[name="description"]');
    if(meta && item.seo_desc) meta.content=item.seo_desc;
  }
  function setText(el,value){ if(el && value) el.textContent=value; }
  function applySite(item,pageOverridesHero){
    const fields={'home.hero_title':pageOverridesHero?'':item.hero_title,'home.hero_subtitle':pageOverridesHero?'':item.hero_subtitle,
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
  }
  function applyProduct(item){
    if(!item)return;
    setText(document.querySelector('main h1')||document.querySelector('h1'),item.title);
    const lead=document.querySelector('.lede,.lead');
    setText(lead,item.body);
    if(item.specs){
      let el=document.querySelector('[data-cms-field="specs"], dl.spec, table.specs');
      if(!el && lead){
        const next=lead.nextElementSibling;
        if(next && next.tagName==='P' && !next.querySelector('a,button')) el=next;
        else { el=document.createElement('p'); lead.after(el); }
      }
      if(el){ el.textContent=item.specs; el.style.whiteSpace='pre-wrap'; }
    }
    if(item.image_url && /^https?:\/\//i.test(item.image_url)){
      let img=document.querySelector('.product-img img, .detail img, [data-cms-field="image"]');
      if(!img){
        img=document.createElement('img');
        img.style.maxWidth='100%';
        const h=document.querySelector('h1');
        if(h) h.after(img);
      }
      if(img){ img.src=item.image_url; if(item.title) img.alt=item.title; }
    }
    applySeo(item);
  }
  function applyArticle(item){
    if(!item)return;
    setText(document.querySelector('main h1')||document.querySelector('h1'),item.title);
    setText(document.querySelector('.lede,.lead'),item.body);
    if(item.image_url && /^https?:\/\//i.test(item.image_url)){
      let img=document.querySelector('main img');
      if(!img){
        img=document.createElement('img');
        img.style.maxWidth='100%';
        const h=document.querySelector('h1');
        if(h) h.after(img);
      }
      if(img){ img.src=item.image_url; if(item.title) img.alt=item.title; }
    }
    applySeo(item);
  }
  async function init(){
    const path=location.pathname;
    const slugParam=new URLSearchParams(location.search).get('slug');
    const article=document.querySelector('[data-cms-article]');
    if(article){
      const title=article.querySelector('h1');
      if(!slugParam){title.textContent='Article not found';return;}
      try{
        const item=await read('article',slugParam);
        if(!item){title.textContent='Article not found';return;}
        document.title=title.textContent=item.title;
        applySeo(item);
        article.querySelector('[data-body]').textContent=item.body||'';
      }catch{title.textContent='Unable to load this article. Please try again.';}
      return;
    }
    const productPage=document.querySelector('[data-cms-product-page]');
    if(productPage){
      const title=productPage.querySelector('h1');
      if(!slugParam){title.textContent='Product not found';return;}
      try{
        const item=await read('product',slugParam);
        if(!item){title.textContent='Product not found';return;}
        document.title=title.textContent=item.title;
        applySeo(item);
        const img=productPage.querySelector('[data-img]');
        if(img && item.image_url){img.src=item.image_url;img.alt=item.title;img.hidden=false;}
        productPage.querySelector('[data-body]').textContent=item.body||'';
        productPage.querySelector('[data-specs]').textContent=item.specs||'';
      }catch{title.textContent='Unable to load this product. Please try again.';}
      return;
    }
    const pageMatch=/^\/([a-z-]+)\.html$/.exec(path) || (path==='/'?['','index']:null);
    const pageSlug=pageMatch && mainPages.includes(pageMatch[1]) ? pageMatch[1] : null;
    const prodMatch=new RegExp('^/'+productFolder+'/([^/]+)\\.html$').exec(path);
    const artMatch=new RegExp('^/'+articleFolder+'/([^/]+)\\.html$').exec(path);
    const articleSlug=artMatch?decodeURIComponent(artMatch[1]):(path==='/blog.html'?'blog':null);
    const [siteItem,pageItem,productItem,articleItem]=await Promise.all([
      document.querySelector('[data-cms]') ? read('page','site').catch(()=>null) : Promise.resolve(null),
      pageSlug ? read('page',pageSlug).catch(()=>null) : Promise.resolve(null),
      prodMatch ? read('product',decodeURIComponent(prodMatch[1])).catch(()=>null) : Promise.resolve(null),
      articleSlug ? read('article',articleSlug).catch(()=>null) : Promise.resolve(null)
    ]);
    if(siteItem) applySite(siteItem, !!(pageItem && (pageItem.title || pageItem.body)));
    if(pageItem){
      setText(document.querySelector('main h1')||document.querySelector('h1'),pageItem.title);
      setText(document.querySelector('.lede,.lead,.sub'),pageItem.body);
      applySeo(pageItem);
    }
    applyProduct(productItem);
    applyArticle(articleItem);
  }
  init().catch(()=>{});
})();

/* Need help floating button — parity with water site, injected site-wide */
(function () {
  if (document.querySelector('.help')) return;
  var labels = {en:'Need help?',zh:'需要帮助？',es:'¿Necesita ayuda?',pt:'Precisa de ajuda?',it:'Serve aiuto?',ru:'Нужна помощь?',ar:'تحتاج مساعدة؟',fr:"Besoin d'aide ?",id:'Butuh bantuan?',ja:'お手伝いします',de:'Brauchen Sie Hilfe?',th:'ต้องการความช่วยเหลือ?'};
  var lang = (document.documentElement.lang || 'en').slice(0,2);
  var a = document.createElement('a');
  a.className = 'help';
  a.href = 'https://wa.me/8618928823858';
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = labels[lang] || labels.en;
  document.body.appendChild(a);
})();
