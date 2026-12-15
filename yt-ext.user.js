// ==UserScript==
// @name         yT-EXT
// @namespace    https://github.com/galacticmice/yT-EXT
// @author       galacticmice
// @version      0.4.8
// @description  Extract only necessary details for YouTube browsing experience. No thumbnails, minimal clickbait titles thanks to DeArrow.
// @homepageURL  https://github.com/galacticmice/yT-EXT
// @supportURL   https://github.com/galacticmice/yT-EXT/issues
// @updateURL    https://raw.githubusercontent.com/galacticmice/yT-EXT/main/yt-ext.user.js
// @downloadURL  https://raw.githubusercontent.com/galacticmice/yT-EXT/main/yt-ext.user.js
// @match        https://www.youtube.com/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @connect      sponsor.ajay.app
// ==/UserScript==

// Community title data by DeArrow contributors, CC BY-NC-SA 4.0.
// https://dearrow.ajay.app/

(() => {
    'use strict';

    const cardSelector = [
        'ytd-rich-grid-media', 'ytd-video-renderer', 'ytd-compact-video-renderer',
        'ytd-grid-video-renderer', 'ytd-playlist-video-renderer', 'ytd-playlist-panel-video-renderer',
        'ytd-reel-item-renderer', 'ytd-rich-grid-slim-media', 'yt-lockup-view-model',
        'ytm-shorts-lockup-view-model', 'ytm-shorts-lockup-view-model-v2'
    ].join(', ');
    const titleSelector = [
        '#video-title', '#video-title-link', '[class*="yt-lockup-metadata-view-model"][class$="__title"]',
        '.ytLockupMetadataViewModelTitle', '.ytLockupMetadataViewModelTitleLink',
        '[class*="shortsLockupViewModelHostMetadataTitle"]'
    ].join(', ');
    const videoLinkSelector = [
        'a[href^="/watch?"]', 'a[href^="/shorts/"]', 'a[href^="/live/"]',
        'a[href^="https://www.youtube.com/watch?"]', 'a[href^="https://www.youtube.com/shorts/"]',
        'a[href^="https://www.youtube.com/live/"]'
    ].join(', ');
    const watchMetadataSelector = 'ytd-watch-metadata, #watch-metadata';
    const thumbnailSelector = [
        'ytd-thumbnail', 'ytd-playlist-thumbnail', 'ytd-moving-thumbnail-renderer',
        'yt-thumbnail-view-model', 'yt-collection-thumbnail-view-model',
        '.ytLockupViewModelContentImage', '[class*="yt-lockup-view-model"][class$="__content-image"]',
        '.shortsLockupViewModelHostEndpoint', '[class*="shortsLockupViewModelHostThumbnail"]',
        'ytd-reel-item-renderer #thumbnail', 'ytd-reel-item-renderer #thumbnail-container'
    ].join(', ');
    const gridCardSelector = `:is(${cardSelector}, ytd-rich-item-renderer:has(:is(${cardSelector})))`;
    const searchGrid = `ytd-search #primary ytd-item-section-renderer > #contents:has(> :is(${cardSelector}))`;
    const youPage = 'ytd-browse[page-subtype="you"]';
    const youGrid = `${youPage} ytd-rich-shelf-renderer :is(#contents, #items):has(> :is(ytd-rich-item-renderer, ${cardSelector}))`;
    const feedGrid = `:is(ytd-rich-grid-renderer > #contents, ${searchGrid}, ${youGrid})`;

    GM_addStyle(`
        :is(${thumbnailSelector}):not([data-yt-dear-link], :has([data-yt-dear-link])),
        :is(ytd-video-preview, #inline-preview-player) { display: none !important; }
        :is(${thumbnailSelector}):has([data-yt-dear-link]) { display: contents !important; }

        :is(ytd-rich-grid-row, ytd-rich-grid-row > #contents) { display: contents !important; }
        :is(ytd-grid-renderer, ytd-expanded-shelf-contents-renderer) > #items,
        ytd-reel-shelf-renderer :is(#items, .ytHorizontalListRendererItems),
        ytd-rich-shelf-renderer :is(#contents, #items) {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
        }
        ${feedGrid} {
            display: grid !important;
            /* Allow two columns only when both cards have at least 360px. */
            grid-template-columns: repeat(auto-fill, minmax(min(100%, max(360px, calc((100% - var(--ytd-rich-grid-item-margin, 16px)) / 2))), 1fr)) !important;
            column-gap: var(--ytd-rich-grid-item-margin, 16px) !important;
            max-width: none !important;
            box-sizing: border-box !important;
            margin-inline: auto !important;
        }
        ytd-rich-grid-renderer > #contents {
            width: calc(100% - 2 * var(--ytd-rich-grid-gutter-margin, 16px) - var(--ytd-rich-grid-item-margin, 16px)) !important;
        }
        :is(${feedGrid}, ytd-rich-grid-row > #contents) > :not(ytd-rich-grid-row, ${gridCardSelector}) {
            grid-column: 1 / -1;
        }

        ytd-search > #container,
        ytd-search ytd-two-column-search-results-renderer {
            width: 100% !important;
            max-width: none !important;
            box-sizing: border-box !important;
        }
        ytd-search ytd-two-column-search-results-renderer > #primary {
            flex: 1 1 0 !important;
            min-width: 0 !important;
            max-width: none !important;
        }
        ${searchGrid}, ${youGrid} { width: 100% !important; }

        ${youPage} :is(ytd-rich-section-renderer, ytd-rich-section-renderer > #content,
                       ytd-rich-shelf-renderer, ytd-rich-shelf-renderer > #dismissible) {
            width: 100% !important;
            min-width: 0 !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            margin-inline: 0 !important;
        }
        ytd-rich-grid-renderer ytd-rich-item-renderer:has(:is(${cardSelector})),
        :is(${cardSelector}):not([hidden]) {
            width: 100% !important;
            max-width: none !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            margin-inline: 0 !important;
        }
        :is(ytd-reel-shelf-renderer, ytd-rich-shelf-renderer) #items > :has(:is(${cardSelector})) {
            width: 100% !important;
            max-width: none !important;
        }
        :is(${cardSelector}) :is(
            .ytLockupViewModelMetadata, [class*="yt-lockup-view-model"][class$="__metadata"],
            .shortsLockupViewModelHostOutsideMetadata, #details, .text-wrapper
        ) {
            min-width: 0 !important;
            flex: 1 1 auto !important;
        }

        [data-yt-dear-row] { position: relative !important; isolation: isolate; }
        [data-yt-dear-row] :is(:has([data-yt-dear-link]), [data-yt-dear-link]) {
            position: static !important;
        }
        [data-yt-dear-link]::after {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 1;
        }
        [data-yt-dear-row] [data-yt-dear-link="thumbnail"] {
            position: absolute !important;
            inset: 0 !important;
            width: auto !important;
            height: auto !important;
            padding: 0 !important;
            z-index: 1;
        }
        [data-yt-dear-link="thumbnail"] > * { display: none !important; }
        [data-yt-dear-link]:focus-visible::after { outline: 2px solid currentColor; outline-offset: -2px; }
        [data-yt-dear-row] :is(a[href]:not([data-yt-dear-link]), button, [role="button"],
                               ytd-menu-renderer, yt-icon-button, #avatar-link, #channel-thumbnail) {
            position: relative;
            z-index: 2;
        }
    `);

    const cards = new Map();
    const pendingCards = new Set();
    const pendingTitles = new Map();
    const titleCache = new Map();
    let watch;
    let scanAll = true;
    let scanWatch = true;
    let frame = 0;

    function getTitle(id) {
        if (titleCache.has(id)) return Promise.resolve(titleCache.get(id));
        if (pendingTitles.has(id)) return pendingTitles.get(id);

        const url = new URL('https://sponsor.ajay.app/api/branding');
        url.searchParams.set('videoID', id);
        const request = new Promise(resolve => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: url.href,
                anonymous: true,
                responseType: 'json',
                timeout: 8000,
                onload({ status, response }) {
                    if (status === 404) return resolve('');
                    if (status !== 200 || !response) return resolve(null);
                    const entry = response.titles?.[0];
                    const trusted = entry && entry.original !== true &&
                        (entry.locked === true || (Number.isFinite(entry.votes) && entry.votes >= 0));
                    resolve(trusted && typeof entry.title === 'string'
                        ? entry.title.replace(/(^|\s)>(?=\S)/g, '$1').replaceAll('‹', '<').trim()
                        : '');
                },
                onerror: () => resolve(null),
                ontimeout: () => resolve(null),
                onabort: () => resolve(null)
            });
        }).catch(() => null).then(title => {
            pendingTitles.delete(id);
            if (title !== null) {
                titleCache.set(id, title);
                if (titleCache.size > 200) titleCache.delete(titleCache.keys().next().value);
            }
            return title;
        });
        pendingTitles.set(id, request);
        return request;
    }

    function videoId(value) {
        return /^[\w-]{11}$/.test(value ?? '') ? value : null;
    }

    function videoTarget(card) {
        if (!card.isConnected || card.closest('ytd-page-manager > [hidden]')) return null;
        const title = card.querySelector(titleSelector) ?? card.querySelector('h3');
        if (!title || title.closest(cardSelector) !== card) return null;
        const titleLink = title.closest('a[href]') ?? title.querySelector('a[href]');
        if (titleLink && !titleLink.matches(videoLinkSelector)) return null;
        const link = titleLink ?? card.querySelector(videoLinkSelector);
        if (!link || !card.contains(link)) return null;
        const url = new URL(link.href);
        const list = url.searchParams.get('list');
        if (list && card.querySelector('.content-id-' + CSS.escape(list))) return null;
        const id = videoId(url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.split('/')[2]);
        return id ? { id, title, link, thumbnailLink: !titleLink && Boolean(link.closest(thumbnailSelector)) } : null;
    }

    function updateAttribute(element, name, value) {
        if (element.getAttribute(name) === value) return;
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
    }

    function restoreTitle(state) {
        for (const [node, { original, applied }] of state.textNodes) {
            if (node.data === applied && node.data !== original) node.data = original;
        }
        state.textNodes.clear();
        for (const [element, { original, applied }] of state.labels) {
            if (element.getAttribute('aria-label') === applied) updateAttribute(element, 'aria-label', original);
        }
        state.labels.clear();
    }

    function renderTitle(state) {
        if (!state.replacement || state.hover.matches(':hover')) {
            restoreTitle(state);
            return;
        }

        // Keep YouTube's text nodes so a renderer can still update and reuse them.
        const nodes = document.createTreeWalker(state.title, NodeFilter.SHOW_TEXT);
        const current = new Map();
        let originalTitle = '';
        for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
            const saved = state.textNodes.get(node);
            const original = node.data === saved?.applied ? saved.original : node.data;
            originalTitle += original;
            if (!original.trim()) continue;
            const applied = current.size === 0 ? state.replacement : '';
            if (node.data !== applied) node.data = applied;
            current.set(node, { original, applied });
        }
        for (const [node, { original, applied }] of state.textNodes) {
            if (!current.has(node) && node.data === applied && node.data !== original) node.data = original;
        }
        state.textNodes = current;

        originalTitle = originalTitle.trim();
        if (!originalTitle) return;
        for (const element of new Set([state.title, state.link])) {
            if (!element) continue;
            const value = element.getAttribute('aria-label');
            const saved = state.labels.get(element);
            const original = value === saved?.applied ? saved.original : value;
            const suffix = original?.slice(originalTitle.length);
            const matches = original?.startsWith(originalTitle) && (!suffix || /^[\s.,:;–—]/.test(suffix));
            const applied = matches ? state.replacement + suffix : original;
            if (applied === original) state.labels.delete(element);
            else state.labels.set(element, { original, applied });
            updateAttribute(element, 'aria-label', applied);
        }
    }

    function createState(id) {
        return { id, textNodes: new Map(), labels: new Map() };
    }

    function hoverTitle(event) {
        const target = event.currentTarget;
        const state = cards.get(target) ?? watch;
        if (!state?.replacement || state.hover !== target) return;
        if (event.type === 'pointerenter') restoreTitle(state);
        else if (cards.has(target) ? videoTarget(target)?.id === state.id : watchId() === state.id) renderTitle(state);
    }

    function setTitleTarget(state, title, hover, link) {
        if (state.title === title && state.hover === hover && state.link === link) return;
        restoreTitle(state);
        state.hover?.removeEventListener('pointerenter', hoverTitle);
        state.hover?.removeEventListener('pointerleave', hoverTitle);
        state.title = title;
        state.hover = hover;
        state.link = link;
        hover?.addEventListener('pointerenter', hoverTitle);
        hover?.addEventListener('pointerleave', hoverTitle);
    }

    function clearRow(card, state) {
        viewport.unobserve(card);
        state.link?.removeAttribute('data-yt-dear-link');
        card.removeAttribute('data-yt-dear-row');
        setTitleTarget(state);
        cards.delete(card);
    }

    function scanCard(card, target = videoTarget(card)) {
        let state = cards.get(card);
        if (state && state.id !== target?.id) {
            clearRow(card, state);
            state = null;
        }
        if (!target) return;
        if (!state) {
            state = createState(target.id);
            cards.set(card, state);
            viewport.observe(card);
        }
        if (target.link !== state.link) state.link?.removeAttribute('data-yt-dear-link');
        setTitleTarget(state, target.title, card, target.link);
        let linkMarker = null;
        if (target.thumbnailLink) linkMarker = 'thumbnail';
        else if (target.title.contains(target.link) || target.link.contains(target.title)) linkMarker = '';
        updateAttribute(card, 'data-yt-dear-row', linkMarker === null ? null : '');
        updateAttribute(target.link, 'data-yt-dear-link', linkMarker);
        renderTitle(state);
    }

    const viewport = new IntersectionObserver(entries => {
        for (const { target: card, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            viewport.unobserve(card);
            const state = cards.get(card);
            if (!state) continue;
            void getTitle(state.id).then(title => {
                if (cards.get(card) !== state) return;
                const target = videoTarget(card);
                if (target?.id !== state.id) return;
                state.replacement = title;
                scanCard(card, target);
            });
        }
    }, { rootMargin: '240px 0px' });

    function watchId() {
        return location.pathname === '/watch' ? videoId(new URLSearchParams(location.search).get('v')) : null;
    }

    function syncWatchTitle() {
        const id = watchId();
        if (watch?.id !== id) {
            if (watch) setTitleTarget(watch);
            watch = id ? createState(id) : null;
            if (watch) {
                const state = watch;
                void getTitle(id).then(title => {
                    if (watch !== state || watchId() !== id) return;
                    state.replacement = title;
                    scanWatch = true;
                    scheduleScan();
                });
            }
        }
        if (!watch) return;
        const heading = document.querySelector('ytd-watch-flexy:not([hidden]) :is(ytd-watch-metadata, #watch-metadata) h1');
        const renderedId = heading?.closest('ytd-watch-flexy').getAttribute('video-id');
        const current = heading && (!renderedId || renderedId === id) ? heading : null;
        setTitleTarget(watch, current?.querySelector('yt-formatted-string') ?? current, current);
        if (current) renderTitle(watch);
    }

    function scheduleScan() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            if (scanAll) {
                for (const card of cards.keys()) pendingCards.add(card);
                for (const card of document.querySelectorAll(cardSelector)) pendingCards.add(card);
            }
            if (scanAll || scanWatch) syncWatchTitle();
            scanAll = scanWatch = false;
            for (const card of pendingCards) scanCard(card);
            pendingCards.clear();
        });
    }

    function scanPage() {
        scanAll = true;
        scheduleScan();
    }

    new MutationObserver(records => {
        for (const record of records) {
            const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
            const card = target?.closest(cardSelector);
            if (record.attributeName === 'aria-label') {
                const state = cards.get(card);
                if (state && (target === state.title || target === state.link)) pendingCards.add(card);
                if (target === watch?.title) scanWatch = true;
                continue;
            }
            if (record.attributeName === 'hidden' && target?.parentElement?.matches('ytd-page-manager')) scanAll = true;
            if (card) pendingCards.add(card);
            if (target?.closest(watchMetadataSelector) || record.attributeName === 'video-id') scanWatch = true;
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
                if (node.nodeType !== Node.ELEMENT_NODE) continue;
                if (node.matches(cardSelector)) pendingCards.add(node);
                for (const nested of node.querySelectorAll(cardSelector)) pendingCards.add(nested);
                if (node.matches(watchMetadataSelector) || node.querySelector(watchMetadataSelector)) scanWatch = true;
            }
        }
        if (scanAll || scanWatch || pendingCards.size) scheduleScan();
    }).observe(document, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['href', 'video-id', 'aria-label', 'hidden']
    });
    document.addEventListener('yt-navigate-finish', scanPage);
    window.addEventListener('popstate', scanPage);
    scheduleScan();
})();
