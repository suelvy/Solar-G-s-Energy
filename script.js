(() => {
    'use strict';

    const STORAGE_KEY = 'solargas-lang';
    const DEFAULT_LANG = 'pt';

    /* ======================================================================
       1. IDIOMA
       Mostra os elementos .text-pt ou .text-en (a classe "hidden" esconde),
       troca as <option> que têm data-pt/data-en e guarda a escolha.
       ====================================================================== */
    const langButtons = [...document.querySelectorAll('.lang-btn')];
    let currentLang = DEFAULT_LANG;

    function readSavedLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved === 'pt' || saved === 'en' ? saved : DEFAULT_LANG;
        } catch (e) {
            return DEFAULT_LANG; // armazenamento bloqueado (modo privado, por exemplo)
        }
    }

    function saveLang(lang) {
        try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignora */ }
    }

    function setLanguage(lang, { save = true } = {}) {
        currentLang = lang === 'en' ? 'en' : 'pt';
        const other = currentLang === 'pt' ? 'en' : 'pt';

        document.querySelectorAll('.text-' + currentLang).forEach((el) => el.classList.remove('hidden'));
        document.querySelectorAll('.text-' + other).forEach((el) => el.classList.add('hidden'));

        // Texto de <option> (não aceita <span> lá dentro)
        document.querySelectorAll('[data-pt][data-en]').forEach((el) => {
            el.textContent = el.dataset[currentLang];
        });

        // Placeholders e aria-labels opcionais: data-placeholder-pt/-en, data-aria-pt/-en
        document.querySelectorAll('[data-placeholder-pt]').forEach((el) => {
            el.placeholder = el.dataset['placeholder' + (currentLang === 'pt' ? 'Pt' : 'En')] || el.placeholder;
        });
        document.querySelectorAll('[data-aria-pt]').forEach((el) => {
            el.setAttribute('aria-label', el.dataset['aria' + (currentLang === 'pt' ? 'Pt' : 'En')] || '');
        });

        document.documentElement.lang = currentLang;

        langButtons.forEach((btn) => {
            const active = btn.dataset.lang === currentLang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        if (save) saveLang(currentLang);
        document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: currentLang } }));
    }

    langButtons.forEach((btn) => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));

    // Aplica o idioma guardado logo ao abrir a página
    setLanguage(readSavedLang(), { save: false });

    // Escolhe a mensagem no idioma activo: msg({ pt: '...', en: '...' })
    const msg = (texts) => texts[currentLang];


    /* ======================================================================
       2. FILTROS DA PÁGINA PRODUTOS
       Botões .filter-btn[data-filter] mostram/escondem as secções
       com data-category (kits, fogoes, solares).
       ====================================================================== */
    const filterButtons = [...document.querySelectorAll('.filter-btn')];
    const categories = [...document.querySelectorAll('[data-category]')];

    function applyFilter(filter) {
        categories.forEach((section) => {
            section.hidden = filter !== 'all' && section.dataset.category !== filter;
        });
        filterButtons.forEach((btn) => {
            const active = btn.dataset.filter === filter;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    if (filterButtons.length && categories.length) {
        filterButtons.forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

        // Permite ligar de fora: produtos.html#fogoes abre já filtrado
        const fromHash = location.hash.replace('#', '');
        if (filterButtons.some((btn) => btn.dataset.filter === fromHash)) applyFilter(fromHash);
    }


    /* ======================================================================
       3. FORMULÁRIO DE CONTACTO
       Envia sem sair da página (FormSubmit em modo AJAX). Se o JavaScript
       falhar, o formulário continua a funcionar pelo "action" normal.
       ====================================================================== */
    const form = document.getElementById('contactForm');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('submitBtn');

    function showFeedback(type, text) {
        if (!feedback) return;
        feedback.className = 'form-feedback ' + type;
        feedback.textContent = text;
        feedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (form) {
        const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Campo-isca contra spam: se estiver preenchido, finge sucesso e não envia
            const honey = form.querySelector('[name="_honey"]');
            if (honey && honey.value) return;

            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-busy', 'true');
            if (feedback) { feedback.className = 'form-feedback'; feedback.textContent = ''; }

            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: new FormData(form)
                });
                const result = await response.json().catch(() => ({}));

                if (!response.ok || result.success === 'false' || result.success === false) {
                    throw new Error(result.message || 'Falha no envio');
                }

                form.reset();
                showFeedback('success', msg({
                    pt: 'Mensagem enviada com sucesso! Respondemos em até 24 horas.',
                    en: 'Message sent successfully! We reply within 24 hours.'
                }));
            } catch (error) {
                showFeedback('error', msg({
                    pt: 'Não foi possível enviar a mensagem. Tente novamente ou escreva para Info@solargas-e.com.',
                    en: 'We could not send your message. Please try again or write to Info@solargas-e.com.'
                }));
            } finally {
                submitBtn.disabled = false;
                submitBtn.removeAttribute('aria-busy');
            }
        });
    }
})();