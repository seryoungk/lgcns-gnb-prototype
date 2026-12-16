/**
 * LG CNS GNB 프로토타입
 *
 * 1. Render   : JSON → 마크업. AEM에서는 HTL이 대신하므로 통째로 버려도 된다.
 * 2. Behavior : data-gnb-* 속성만 보고 동작한다. 마크업을 누가 만들었는지 모른다.
 * 3. Bootstrap: 프로토타입용 로딩(?lang=xx).
 */
(function () {
  'use strict';

  /* ======================================================================
     1. Render
     ====================================================================== */
  const ICON_PATHS = {
    chevron: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="M5 5l14 14M19 5 5 19"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
  };

  const icon = (name) =>
    `<svg class="gnb-icon gnb-icon--${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`;

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
  const each = (list, render) => list.map(render).join('');

  function renderCategories(categories) {
    return `<div class="gnb-panel__categories">${each(categories, (category) => `
      <div class="gnb-panel__col">
        <h3 class="gnb-panel__title">${esc(category.title)}</h3>
        <ul class="gnb-panel__items">${each(category.items, (item) => `
          <li><a class="gnb-panel__item" href="${esc(item.href)}">${esc(item.label)}</a></li>`)}
        </ul>
      </div>`)}
    </div>`;
  }

  function renderCards(cards) {
    return `<ul class="gnb-panel__cards">${each(cards, (card) => `
      <li>
        <a class="gnb-card" href="${esc(card.href)}">
          <h3 class="gnb-card__title">${esc(card.title)}${icon('next')}</h3>
          <ul class="gnb-card__tags">${each(card.tags, (tag) => `
            <li class="gnb-card__tag"># ${esc(tag)}</li>`)}
          </ul>
        </a>
      </li>`)}
    </ul>`;
  }

  function renderPanel(id, panel, ui) {
    const { label, to, dir } = panel.switch;
    const text = `<span>${esc(label)}</span>`;
    return `
      <div class="gnb-panel gnb-panel--${esc(id)}" id="gnb-panel-${esc(id)}" role="region" aria-label="${esc(panel.label)}" data-gnb-panel="${esc(id)}">
        <div class="gnb-panel__scroll">
          <div class="gnb-panel__inner">
            ${panel.categories ? renderCategories(panel.categories) : renderCards(panel.cards)}
            <div class="gnb-panel__guide">
              <p class="gnb-panel__guide-text">${esc(panel.guide)}</p>
              <button type="button" class="gnb-panel__switch" data-gnb-switch="${esc(to)}">
                ${dir === 'prev' ? icon('prev') + text : text + icon('next')}
              </button>
            </div>
          </div>
        </div>
        <button type="button" class="gnb-panel__close" aria-label="${esc(ui.closePanel)}" data-gnb-close>${icon('close')}</button>
      </div>`;
  }

  // 패널을 트리거 바로 뒤에 둬야 Tab이 트리거 → 패널로 자연스럽게 이어진다.
  function renderTop(item, data) {
    const label = `<span class="gnb__label" data-label="${esc(item.label)}">${esc(item.label)}</span>`;
    if (item.type !== 'mega') {
      return `<li><a class="gnb__link" href="${esc(item.href)}" data-gnb-link>${label}</a></li>`;
    }
    return `
      <li>
        <button type="button" class="gnb__trigger" aria-expanded="false" aria-controls="gnb-panel-${esc(item.panel)}" data-gnb-trigger="${esc(item.panel)}">${label}${icon('chevron')}</button>
        ${renderPanel(item.panel, data.panels[item.panel], data.ui)}
      </li>`;
  }

  function renderAccordion(id, buttonClass, label, content) {
    return `
      <li>
        <button type="button" class="${buttonClass}" aria-expanded="false" aria-controls="${esc(id)}" data-gnb-accordion><span>${esc(label)}</span>${icon('chevron')}</button>
        <ul class="gnb-drawer__sub" id="${esc(id)}" hidden>${content}</ul>
      </li>`;
  }

  function renderDrawerTop(item, data) {
    if (item.type !== 'mega') {
      return `<li><a class="gnb-drawer__row" href="${esc(item.href)}">${esc(item.label)}</a></li>`;
    }
    const link = (label, href) => `<li><a class="gnb-drawer__link" href="${esc(href)}">${esc(label)}</a></li>`;
    const panel = data.panels[item.panel];
    const id = `gnb-drawer-${item.panel}`;
    const content = panel.categories
      ? each(panel.categories, (category, index) =>
        renderAccordion(`${id}-${index}`, 'gnb-drawer__category', category.title,
          each(category.items, (entry) => link(entry.label, entry.href))))
      : each(panel.cards, (card) => link(card.title, card.href));
    return renderAccordion(id, 'gnb-drawer__row', item.label, content);
  }

  function renderDrawer(data) {
    const { ui, language, cta } = data;
    return `
      <div class="gnb-drawer" id="gnb-drawer" data-gnb-drawer>
        <div class="gnb-drawer__scroll">
          <nav aria-label="${esc(ui.nav)}">
            <ul>${each(data.top, (item) => renderDrawerTop(item, data))}</ul>
          </nav>
          <ul class="gnb-drawer__util">
            ${each(data.utility, (item) => `<li><a class="gnb-drawer__util-link" href="${esc(item.href)}">${esc(item.label)}</a></li>`)}
            <li><a class="gnb-drawer__util-link" href="${esc(language.href)}" aria-label="${esc(language.ariaLabel)}">${icon('globe')}${esc(language.label)}</a></li>
          </ul>
        </div>
        <div class="gnb-drawer__footer"><a class="gnb-drawer__cta" href="${esc(cta.href)}">${esc(cta.label)}</a></div>
      </div>`;
  }

  function renderGnb(data) {
    const { ui, language, cta } = data;
    return `
      <div class="gnb__inner">
        <a class="gnb__logo" href="./" aria-label="${esc(ui.home)}">LG CNS</a>
        <nav class="gnb__nav" aria-label="${esc(ui.nav)}">
          <ul class="gnb__list">${each(data.top, (item) => renderTop(item, data))}</ul>
        </nav>
        <div class="gnb__util">
          <ul class="gnb__util-list">${each(data.utility, (item) => `
            <li><a class="gnb__util-link" href="${esc(item.href)}">${esc(item.label)}</a></li>`)}
          </ul>
          <a class="gnb__cta" href="${esc(cta.href)}">${esc(cta.label)}</a>
          <div class="gnb__icons">
            <a class="gnb__icon-button gnb__icon-button--language" href="${esc(language.href)}" aria-label="${esc(language.ariaLabel)}">${icon('globe')}</a>
            <button type="button" class="gnb__icon-button gnb__icon-button--search" aria-label="${esc(ui.search)}">${icon('search')}</button>
          </div>
          <button type="button" class="gnb__icon-button gnb__icon-button--menu" aria-expanded="false" aria-controls="gnb-drawer" aria-label="${esc(ui.openDrawer)}" data-gnb-drawer-toggle data-label-open="${esc(ui.openDrawer)}" data-label-close="${esc(ui.closeDrawer)}">${icon('menu')}${icon('close')}</button>
        </div>
      </div>
      <div class="gnb__sheet" data-gnb-sheet></div>
      ${renderDrawer(data)}`;
  }

  /* ======================================================================
     2. Behavior
     ====================================================================== */
  const OPEN_DELAY = 150;
  const LINK_CLOSE_DELAY = 150;
  const LEAVE_CLOSE_DELAY = 300;

  const pcQuery = window.matchMedia('(min-width: 1280px)');
  const noHoverQuery = window.matchMedia('(hover: none)');

  function initMegaMenu(root, dim) {
    const triggers = new Map();
    const panels = new Map();
    root.querySelectorAll('[data-gnb-trigger]').forEach((el) => triggers.set(el.dataset.gnbTrigger, el));
    root.querySelectorAll('[data-gnb-panel]').forEach((el) => panels.set(el.dataset.gnbPanel, el));

    let openId = null;
    let openTimer = 0;
    let closeTimer = 0;
    let suppressHover = false; // X로 닫은 뒤 영역을 벗어날 때까지 hover 열기 잠금
    let lastInput = 'mouse'; // 'keyboard' 또는 PointerEvent.pointerType

    const clearTimers = () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
    };
    const syncSheet = () => {
      if (openId !== null) root.style.setProperty('--gnb-sheet-height', `${panels.get(openId).offsetHeight}px`);
    };
    const paint = () => {
      triggers.forEach((el, id) => el.setAttribute('aria-expanded', String(id === openId)));
      panels.forEach((el, id) => el.classList.toggle('gnb-panel--active', id === openId));
      root.classList.toggle('gnb--open', openId !== null);
      dim.classList.toggle('gnb-dim--visible', openId !== null);
      syncSheet();
    };
    const open = (id) => {
      clearTimers();
      if (openId === id) return;
      root.classList.toggle('gnb--switching', openId !== null);
      openId = id;
      paint();
    };
    const close = () => {
      clearTimers();
      if (openId === null) return;
      root.classList.remove('gnb--switching');
      openId = null;
      paint();
    };
    const closeAfter = (delay) => {
      clearTimers();
      closeTimer = setTimeout(close, delay);
    };

    // 터치가 만들어 내는 pointerenter는 hover로 치지 않는다.
    const onHover = (el, type, handler) => {
      el.addEventListener(type, (event) => {
        if (event.pointerType !== 'touch' && pcQuery.matches && !noHoverQuery.matches) handler();
      });
    };

    // 패널은 root의 자손이라 root 하나로 "헤더 + 패널" 영역을 판정할 수 있다.
    onHover(root, 'pointerenter', () => clearTimeout(closeTimer));
    onHover(root, 'pointerleave', () => {
      suppressHover = false;
      closeAfter(LEAVE_CLOSE_DELAY);
    });

    triggers.forEach((trigger, id) => {
      onHover(trigger, 'pointerenter', () => {
        if (suppressHover) return;
        if (openId !== null) {
          open(id);
        } else {
          clearTimers();
          openTimer = setTimeout(() => open(id), OPEN_DELAY);
        }
      });
      onHover(trigger, 'pointerleave', () => clearTimeout(openTimer));

      trigger.addEventListener('click', (event) => {
        const isMouseClick = event.detail > 0 && lastInput === 'mouse' && !noHoverQuery.matches;
        // 마우스는 hover로 이미 열려 있으므로, 클릭이 토글이면 열자마자 닫힌다. 열기만 한다.
        if (openId === id && !isMouseClick) {
          close();
        } else {
          suppressHover = false;
          open(id);
        }
      });
    });

    panels.forEach((panel) => onHover(panel, 'pointerenter', () => clearTimeout(closeTimer)));

    root.querySelectorAll('[data-gnb-link]').forEach((link) => {
      onHover(link, 'pointerenter', () => {
        if (openId !== null) closeAfter(LINK_CLOSE_DELAY);
      });
    });

    root.querySelectorAll('[data-gnb-close]').forEach((button) => {
      button.addEventListener('click', () => {
        const trigger = triggers.get(openId);
        suppressHover = root.matches(':hover');
        close();
        if (trigger) trigger.focus({ preventScroll: true });
      });
    });

    root.querySelectorAll('[data-gnb-switch]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.gnbSwitch;
        open(id);
        // 누른 버튼이 숨겨지므로 새 패널의 같은 자리로 포커스를 옮긴다.
        panels.get(id).querySelector('[data-gnb-switch]').focus({ preventScroll: true });
      });
    });

    document.addEventListener('pointerdown', (event) => { lastInput = event.pointerType || 'mouse'; }, true);
    document.addEventListener('keydown', () => { lastInput = 'keyboard'; }, true);

    // 딤을 포함해 패널·트리거 바깥을 누르면 닫는다.
    document.addEventListener('click', (event) => {
      if (openId !== null && !event.target.closest('[data-gnb-panel], [data-gnb-trigger]')) close();
    });

    root.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (openId === null || !next) return; // null: 빈 곳 클릭 또는 창 전환
      const inOpenMenu = panels.get(openId).contains(next) || next === triggers.get(openId);
      if (!root.contains(next) || (lastInput === 'keyboard' && !inOpenMenu)) close();
    });

    window.addEventListener('resize', syncSheet);
    pcQuery.addEventListener('change', close);
  }

  function initDrawer(root) {
    const drawer = root.querySelector('[data-gnb-drawer]');
    const toggle = root.querySelector('[data-gnb-drawer-toggle]');

    const setOpen = (isOpen) => {
      drawer.classList.toggle('gnb-drawer--open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
      document.documentElement.classList.toggle('gnb-scroll-lock', isOpen);
      // 드로어에 가려진 본문으로 포커스가 나가지 않게 한다.
      document.querySelectorAll('[data-gnb-inert]').forEach((el) => { el.inert = isOpen; });
    };
    const setExpanded = (button, isExpanded) => {
      button.setAttribute('aria-expanded', String(isExpanded));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !isExpanded;
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    pcQuery.addEventListener('change', () => setOpen(false));

    drawer.addEventListener('click', (event) => {
      const button = event.target.closest('[data-gnb-accordion]');
      if (!button) return;
      const willExpand = button.getAttribute('aria-expanded') !== 'true';
      // 같은 레벨에서는 하나만 펼친다.
      button.closest('ul').querySelectorAll(':scope > li > [data-gnb-accordion]')
        .forEach((sibling) => setExpanded(sibling, sibling === button && willExpand));
    });
  }

  function initGnb(root, dim) {
    initMegaMenu(root, dim);
    initDrawer(root);
  }

  /* ======================================================================
     3. Bootstrap (프로토타입 전용)
     ====================================================================== */
  async function bootstrap() {
    const root = document.querySelector('[data-gnb]');
    const dim = document.querySelector('[data-gnb-dim]');
    if (!root || !dim) return;

    const requested = new URLSearchParams(window.location.search).get('lang') || '';
    const lang = /^[a-z]{2}$/.test(requested) ? requested : 'ko';

    try {
      const response = await fetch(`data/gnb.${lang}.json`);
      if (!response.ok) throw new Error(`gnb.${lang}.json: HTTP ${response.status}`);
      const data = await response.json();
      document.documentElement.lang = data.lang;
      root.innerHTML = renderGnb(data);
      initGnb(root, dim);
    } catch (error) {
      console.error('[GNB]', error);
      root.innerHTML = '<p class="gnb__error">메뉴 데이터를 불러오지 못했습니다. 파일을 직접 열지 말고 로컬 서버로 실행해 주세요. (README 참고)</p>';
    }
  }

  bootstrap();
})();
