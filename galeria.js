(() => {
    'use strict';

    const grid = document.querySelector('.gal-grid');
    if (!grid) return;

    const items = [...grid.querySelectorAll('.gal-item')];
    const filters = [...document.querySelectorAll('.gal-filter')];
    const dialog = document.getElementById('gal-lightbox');
    const lbImg = document.getElementById('gal-lb-img');
    const lbCaption = document.getElementById('gal-lb-caption');
    const lbCounter = document.getElementById('gal-lb-counter');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const categoriesOf = (item) => (item.dataset.category || '').split(/\s+/);
    const matches = (item, filter) => filter === 'all' || categoriesOf(item).includes(filter);

    /* ---------- Contagem em cada filtro ---------- */
    filters.forEach((btn) => {
        const count = items.filter((item) => matches(item, btn.dataset.filter)).length;
        const badge = document.createElement('span');
        badge.className = 'gal-count';
        badge.textContent = count;
        btn.appendChild(badge);
    });

    /* ---------- Entrada escalonada dos itens visíveis ---------- */
    function animateIn() {
        if (reduceMotion) return;
        items.filter((item) => !item.hidden).forEach((item, index) => {
            item.classList.remove('is-in');
            item.style.setProperty('--i', Math.min(index, 12));
            void item.offsetWidth; // reinicia a animação
            item.classList.add('is-in');
        });
    }

    /* ---------- Filtros ---------- */
    function applyFilter(filter) {
        items.forEach((item) => { item.hidden = !matches(item, filter); });
        filters.forEach((btn) => {
            const active = btn.dataset.filter === filter;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        animateIn();
    }

    filters.forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

    /* ---------- Visualizador ---------- */
    let list = [];
    let current = 0;

    function visibleCaption(item) {
        // Copia a legenda e remove o idioma que está escondido
        const clone = item.querySelector('.gal-caption').cloneNode(true);
        clone.querySelectorAll('.hidden, [style*="display: none"]').forEach((node) => node.remove());
        return clone.innerHTML;
    }

    function render() {
        const item = list[current];
        const img = item.querySelector('img');
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCaption.innerHTML = visibleCaption(item);
        lbCounter.textContent = `${current + 1} / ${list.length}`;
    }

    function openAt(item) {
        list = items.filter((i) => !i.hidden);
        current = Math.max(0, list.indexOf(item));
        render();
        document.documentElement.classList.add('gal-lock');
        if (!dialog.open) dialog.showModal();
    }

    function step(direction) {
        current = (current + direction + list.length) % list.length;
        render();
    }

    items.forEach((item) => {
        item.addEventListener('click', () => openAt(item));
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openAt(item);
            }
        });
    });

    dialog.querySelector('.gal-lb-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.gal-lb-prev').addEventListener('click', () => step(-1));
    dialog.querySelector('.gal-lb-next').addEventListener('click', () => step(1));

    dialog.addEventListener('close', () => document.documentElement.classList.remove('gal-lock'));

    // Clicar fora da imagem e dos botões fecha o visualizador
    dialog.addEventListener('click', (event) => {
        if (!event.target.closest('.gal-lb-img, .gal-lb-btn, .gal-lb-caption')) dialog.close();
    });

    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });

    // Deslizar com o dedo
    let startX = 0;
    dialog.addEventListener('touchstart', (event) => { startX = event.changedTouches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', (event) => {
        const dx = event.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    animateIn();
})();