(function () {
  'use strict';

  var baseurl = window.SITE_BASEURL || '';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu do cabeçalho em telas estreitas.
  function initNavToggle() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      nav.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // Elementos que entram em cascata ao aparecer na tela.
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  // Filtro de projetos da página inicial.
  function initProjectFilter() {
    var group = document.querySelector('[data-filters]');
    var grid = document.querySelector('[data-projects]');
    if (!group || !grid) return;

    var buttons = group.querySelectorAll('[data-filter]');
    var cards = grid.querySelectorAll('[data-cat]');

    group.addEventListener('click', function (event) {
      var button = event.target.closest('[data-filter]');
      if (!button) return;
      var filter = button.getAttribute('data-filter');

      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      cards.forEach(function (card) {
        var show = filter === 'todos' || card.getAttribute('data-cat') === filter;
        card.hidden = !show;
        card.classList.remove('is-entering');
        if (show && !reduceMotion) {
          card.classList.add('is-visible');
          void card.offsetWidth; // reinicia a animação de entrada
          card.classList.add('is-entering');
        }
      });
    });
  }

  // Busca em diálogo, alimentada por search.json.
  function initSearch() {
    var dialog = document.getElementById('search-dialog');
    var input = document.getElementById('search-input');
    var results = document.getElementById('search-results');
    if (!dialog || !input || !results || typeof dialog.showModal !== 'function') return;

    var index = null;

    function normalize(text) {
      return String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    }

    function load() {
      if (index) return Promise.resolve(index);
      return fetch(baseurl + '/search.json')
        .then(function (response) { return response.json(); })
        .then(function (data) {
          index = data.map(function (item) {
            item.haystack = normalize(item.title + ' ' + item.section);
            return item;
          });
          return index;
        })
        .catch(function () { index = []; return index; });
    }

    function render() {
      var query = normalize(input.value.trim());
      results.textContent = '';
      if (!index) return;

      var terms = query.split(/\s+/).filter(Boolean);
      var matches = index.filter(function (item) {
        return terms.every(function (term) { return item.haystack.indexOf(term) !== -1; });
      }).slice(0, 8);

      if (!matches.length) {
        var empty = document.createElement('li');
        empty.className = 'search-results__empty';
        empty.textContent = 'Nada encontrado para “' + input.value.trim() + '”.';
        results.appendChild(empty);
        return;
      }

      matches.forEach(function (item) {
        var li = document.createElement('li');
        var link = document.createElement('a');
        var title = document.createElement('span');
        var section = document.createElement('span');
        link.href = item.url;
        title.textContent = item.title;
        section.className = 'search-results__section';
        section.textContent = item.section;
        link.appendChild(title);
        link.appendChild(section);
        li.appendChild(link);
        results.appendChild(li);
      });
    }

    function open() {
      if (dialog.open) return;
      dialog.showModal();
      input.value = '';
      input.focus();
      load().then(render);
    }

    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-search-open]')) {
        event.preventDefault();
        open();
      }
    });

    document.addEventListener('keydown', function (event) {
      var target = event.target;
      var typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      var shortcut = (event.key === '/' && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k');
      if (shortcut) {
        event.preventDefault();
        open();
      }
    });

    input.addEventListener('input', render);
    input.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      var first = results.querySelector('a');
      if (first) {
        event.preventDefault();
        window.location.href = first.href;
      }
    });

    // Fecha ao clicar fora da caixa.
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  // Índice "Nesta página" gerado a partir dos títulos da nota.
  function initToc() {
    var toc = document.querySelector('[data-toc]');
    var source = document.querySelector('[data-toc-source]');
    if (!toc || !source) return;

    var headings = source.querySelectorAll('h2[id], h3[id]');
    if (headings.length < 2) return;

    var list = toc.querySelector('.toc__list');
    var links = [];
    headings.forEach(function (heading) {
      var link = document.createElement('a');
      link.href = '#' + heading.id;
      link.textContent = heading.textContent;
      link.className = 'toc__link' + (heading.tagName === 'H3' ? ' toc__link--sub' : '');
      list.appendChild(link);
      links.push(link);
    });
    toc.hidden = false;

    if (!('IntersectionObserver' in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '0px 0px -70% 0px' });
    headings.forEach(function (heading) { observer.observe(heading); });
  }

  // Em telas estreitas, o menu lateral das notas começa recolhido.
  function initDocsNav() {
    var nav = document.querySelector('[data-docs-nav]');
    if (!nav) return;
    var narrow = window.matchMedia('(max-width: 860px)');
    nav.open = !narrow.matches;
    narrow.addEventListener('change', function (event) { nav.open = !event.matches; });
  }

  initNavToggle();
  initReveal();
  initProjectFilter();
  initSearch();
  initToc();
  initDocsNav();
})();
