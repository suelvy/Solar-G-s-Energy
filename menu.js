(() => {
    'use strict';

    const menu = document.getElementById('menu-principal');
    const burger = document.querySelector('.hamburger');
    const toggles = [...document.querySelectorAll('.dropdown-toggle')];
    if (!menu) return;

    const label = (open) => {
        const en = document.documentElement.lang === 'en';
        return open ? (en ? 'Close menu' : 'Fechar menu') : (en ? 'Open menu' : 'Abrir menu');
    };

    function setDropdown(toggle, open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.parentElement.classList.toggle('open', open);
    }

    function closeDropdowns(except) {
        toggles.forEach((t) => { if (t !== except) setDropdown(t, false); });
    }

    function setMenu(open) {
        menu.classList.toggle('open', open);
        if (burger) {
            burger.setAttribute('aria-expanded', String(open));
            burger.setAttribute('aria-label', label(open));
        }
        if (!open) closeDropdowns();
    }

    // Fase de captura: se já existir outro código a tratar estes botões,
    // este corre primeiro e evita que o menu abra e feche logo a seguir.
    document.addEventListener('click', (event) => {
        const toggle = event.target.closest('.dropdown-toggle');
        const hamburger = event.target.closest('.hamburger');

        if (toggle) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const open = toggle.getAttribute('aria-expanded') !== 'true';
            closeDropdowns(toggle);
            setDropdown(toggle, open);
            return;
        }

        if (hamburger) {
            event.preventDefault();
            event.stopImmediatePropagation();
            setMenu(!menu.classList.contains('open'));
            return;
        }

        // Clicar numa ligação do menu fecha-o (útil no telemóvel)
        if (event.target.closest('#menu-principal a')) setMenu(false);
        // Clicar fora fecha os dropdowns
        else if (!event.target.closest('.dropdown')) closeDropdowns();
    }, true);

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const aberto = toggles.find((t) => t.getAttribute('aria-expanded') === 'true');
        closeDropdowns();
        if (aberto) aberto.focus();
        else if (menu.classList.contains('open')) { setMenu(false); if (burger) burger.focus(); }
    });

    // Ao voltar a um ecrã grande, fecha o menu do telemóvel
    window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
})();