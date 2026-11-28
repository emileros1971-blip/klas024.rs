(() => {
  const language = document.documentElement.lang.split('-')[0];
  const pages = { sr: 'index.html', hu: 'hu.html', en: 'en.html' };
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  if (Object.hasOwn(pages, requested) && requested !== language) {
    location.replace(pages[requested] + url.hash);
    return;
  }

  const languageLinks = document.querySelectorAll('.langs a, [hreflang], a[data-lang]');
  function updateLanguageLinks() {
    for (const link of languageLinks) {
      if (!(link instanceof HTMLAnchorElement)) continue;
      const target = new URL(link.href);
      target.hash = location.hash;
      link.href = target.href;
    }
  }
  updateLanguageLinks();
  window.addEventListener('hashchange', updateLanguageLinks);

  const nav = document.getElementById('navLinks');
  nav?.addEventListener('click', event => {
    if (event.target.closest('a')) nav.classList.remove('open');
  });

  const menu = document.getElementById('meni');
  if (!menu) return;
  const grid = menu.querySelector('.menu');
  const more = menu.querySelector('.more');
  const search = menu.querySelector('.search');
  const count = menu.querySelector('#count');
  if (!grid || !search || !count) return;

  async function loadCatalog() {
    const embedded = document.getElementById('catalog-data');
    if (embedded) {
      try {
        const entries = JSON.parse(embedded.textContent);
        if (Array.isArray(entries) && entries.length) return entries;
      } catch { /* Use the external catalog when the page data cannot be read. */ }
    }
    const response = await fetch('catalog.json');
    if (!response.ok) throw Error('Catalog request failed');
    return response.json();
  }

  const normalize = text => text.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'dj');
  const nameOf = product => product[language] || product.name;
  function priceOf(product) {
    if (language === 'hu') return product.price.replace('parče', 'szelet').replace('cela', 'egészben');
    if (language === 'en') return product.price.replace('parče', 'slice').replace('cela', 'whole cake');
    return product.price;
  }

  function enableMenu(products) {
    if (!Array.isArray(products) || !products.length) return;
    const categories = [...new Set(products.map(product => product.category))];
    const filters = menu.querySelectorAll('.filter[data-index]');
    let selected = -1;
    let limit = more ? 18 : products.length;
    let selectedProduct = null;

    function render() {
      const term = normalize(search.value.trim());
      const matches = products.filter(product => {
        if (selectedProduct !== null) return selectedProduct === product.id;
        return (selected < 0 || product.category === categories[selected])
          && normalize([product.name,product.hu,product.en].join(' ')).includes(term);
      });
      const rows = document.createDocumentFragment();
      for (const product of matches.slice(0, limit)) {
        const row = document.createElement('article');
        row.className = 'item';
        const image = new Image();
        image.loading = 'lazy';
        image.alt = '';
        image.src = product.src;
        const detail = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = nameOf(product);
        const price = document.createElement('span');
        price.className = 'price';
        price.textContent = priceOf(product);
        detail.append(title, price);
        row.append(image, detail);
        rows.append(row);
      }
      grid.replaceChildren(rows);
      count.textContent = language === 'hu' ? matches.length + ' termék'
        : language === 'en' ? matches.length + (matches.length === 1 ? ' product' : ' products')
        : 'Broj proizvoda: ' + matches.length;
      if (more) more.hidden = matches.length <= limit;
      for (const filter of filters) {
        const active = Number(filter.dataset.index) === selected;
        filter.classList.toggle('active', active);
        filter.setAttribute('aria-pressed', String(active));
      }
    }
    function resetLimit() { limit = more ? 18 : products.length; }

    document.addEventListener('click', event => {
      const button = event.target.closest('a[href="#meni"][data-index], #meni .filter[data-index]');
      if (button) {
        selected = Number(button.dataset.index);
        selectedProduct = null;
        if (button.matches('a')) search.value = '';
        resetLimit();
        render();
        return;
      }
      const link = event.target.closest('a[href="#meni"][data-find]');
      if (link) {
        const product = products.find(item => item.id === Number(link.dataset.find));
        if (!product) return;
        selected = -1;
        selectedProduct = product.id;
        search.value = nameOf(product);
        resetLimit();
        render();
      }
    });
    search.addEventListener('input', () => { selectedProduct = null; resetLimit(); render(); });
    more?.addEventListener('click', () => { limit += 24; render(); });
    render();
  }
  loadCatalog().then(enableMenu).catch(() => {
    // Keep the complete server-rendered menu visible if the catalog cannot load.
    if (more) more.hidden = true;
  });
})();
