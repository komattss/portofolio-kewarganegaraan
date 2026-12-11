(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Mobile menu
  const menuToggle = $('#menuToggle');
  const nav = $('#mainNav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Light / dark theme
  const themeToggle = $('#themeToggle');
  let saved = null;
  try { saved = localStorage.getItem('citizenship-journal-theme'); } catch { /* Storage may be unavailable. */ }
  if (saved === 'dark') document.documentElement.dataset.theme = 'dark';
  const updateTheme = () => {
    if (!themeToggle) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    themeToggle.textContent = dark ? '☼' : '◐';
    themeToggle.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  };
  updateTheme();
  themeToggle?.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    if (dark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('citizenship-journal-theme', dark ? 'dark' : 'light'); } catch { /* Ignore storage errors. */ }
    updateTheme();
  });

  // Reading progress
  const progress = $('#readingProgress');
  const updateProgress = () => {
    if (!progress) return;
    const root = document.documentElement;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) * 100 : 0}%`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  // Topic search and filters
  const search = $('#moduleSearch');
  const cards = $$('.chapter');
  const filterButtons = $$('[data-filter]');
  const emptyState = $('#noResults');
  let activeFilter = 'all';
  const applyFilters = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('id');
    let shown = 0;
    cards.forEach(card => {
      const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
      const textMatch = !query || (card.dataset.search || '').includes(query) || card.textContent.toLocaleLowerCase('id').includes(query);
      const visible = categoryMatch && textMatch;
      card.hidden = !visible;
      if (visible) shown++;
    });
    if (emptyState) emptyState.hidden = shown > 0;
  };
  search?.addEventListener('input', applyFilters);
  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all';
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    applyFilters();
  }));

  // Disclosure symbol state
  $$('details').forEach(details => {
    const symbol = $('summary b', details);
    details.addEventListener('toggle', () => {
      if (symbol) symbol.textContent = details.open ? '−' : '＋';
    });
  });

  // Active navigation section
  const navLinks = $$('nav a[href^="#"]');
  const sections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    }), { rootMargin: '-28% 0px -62% 0px' });
    sections.forEach(section => observer.observe(section));
  }
})();