// ==UserScript==
// @name         OnlyFollowing
// @namespace    https://github.com/JordiLakland/OnlyFollowing
// @version      0.2.0
// @description  Instagram, only the people you follow. Opens the Following feed and hides Reels, Explore and suggested content. Stories, DMs, profiles and posting keep working.
// @match        https://www.instagram.com/*
// @match        https://instagram.com/*
// @run-at       document-start
// @grant        none
// @homepageURL  https://github.com/JordiLakland/OnlyFollowing
// @downloadURL  https://raw.githubusercontent.com/JordiLakland/OnlyFollowing/main/userscript/onlyfollowing.user.js
// @updateURL    https://raw.githubusercontent.com/JordiLakland/OnlyFollowing/main/userscript/onlyfollowing.user.js
// ==/UserScript==

(function () {
  'use strict';

  const FOLLOWING = '/?variant=following';
  const SEARCH = '/explore/search/';

  // Labels that mark suggested content (English, Spanish and Catalan).
  const SUGGESTED = [
    'suggested for you', 'suggested posts', 'suggested reels', 'suggested',
    'sugerencias para ti', 'publicaciones sugeridas', 'reels sugeridos', 'sugerido para ti', 'sugerido',
    'suggeriments per a tu', 'publicacions suggerides', 'reels suggerits', 'suggerit',
  ];

  // Where to redirect a page to, or null if the page is allowed.
  function target(pathname, search) {
    const variant = new URLSearchParams(search).get('variant');
    if (pathname === '/' && variant !== 'following') return FOLLOWING;
    if (pathname.startsWith('/reels')) return FOLLOWING;          // the Reels tab (single reels at /reel/ID stay allowed)
    if (pathname.startsWith('/explore/search')) return null;      // searching for people is allowed
    if (pathname.startsWith('/explore')) return SEARCH;           // Explore grid, hashtags, places
    return null;
  }

  // Lets the rules be tested outside a browser.
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { target, SUGGESTED };
    return;
  }

  // The app injects this several times per page: run only once.
  if (window.__onlyFollowing) return;
  window.__onlyFollowing = true;

  function enforce() {
    const to = target(location.pathname, location.search);
    if (to) location.replace(to);
  }

  enforce();

  const css = `
    /* Hide the Reels entries in the navigation bar. */
    a[href="/reels/"], a[href^="/reels/"], .of-hidden { display: none !important; }

    /* The Following header has a back arrow to the algorithmic feed: hide the arrow, keep the title. */
    a[href="/?variant=home"] { pointer-events: none !important; }
    a[href="/?variant=home"] svg { display: none !important; }

    /* Bottom navigation as a floating, rounded bar, like the native app. */
    .of-nav {
      left: 12px !important; right: 12px !important; bottom: 12px !important;
      width: auto !important; border-radius: 26px !important; overflow: hidden !important;
      background: rgba(255, 255, 255, 0.9) !important;
      -webkit-backdrop-filter: blur(18px) saturate(1.6); backdrop-filter: blur(18px) saturate(1.6);
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), 0 0 0 0.5px rgba(0, 0, 0, 0.08) !important;
    }
    @media (prefers-color-scheme: dark) {
      .of-nav {
        background: rgba(38, 38, 38, 0.9) !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.5), 0 0 0 0.5px rgba(255, 255, 255, 0.1) !important;
      }
    }
    /* Room so the last post isn't hidden behind the raised bar. */
    body { padding-bottom: 16px !important; }
  `;
  function addStyle() {
    if (document.getElementById('only-following-css')) return;
    const s = document.createElement('style');
    s.id = 'only-following-css';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  // "Home" goes to the Following feed; "Explore" goes to search.
  function fixLinks() {
    for (const a of document.querySelectorAll('a[href="/"]')) a.setAttribute('href', FOLLOWING);
    for (const a of document.querySelectorAll('a[href="/explore/"]')) a.setAttribute('href', SEARCH);
  }

  // Finds the bottom navigation bar, marks it for the floating style, and removes the
  // whole Reels slot so the remaining buttons spread evenly.
  function styleNav() {
    const dm = document.querySelector('a[href^="/direct/"]');
    if (!dm) return;
    let nav = dm;
    while (nav && nav !== document.body && getComputedStyle(nav).position !== 'fixed') nav = nav.parentElement;
    if (!nav || nav === document.body || nav.getBoundingClientRect().top < innerHeight / 2) return;
    nav.classList.add('of-nav');

    // The row that holds one slot per button: the closest common ancestor of the links.
    const links = [...nav.querySelectorAll('a[href]')];
    if (links.length < 2) return;
    let row = links[0].parentElement;
    while (row && row !== nav && !links.every(a => row.contains(a))) row = row.parentElement;
    if (!row) return;
    for (const slot of row.children) {
      if (slot.querySelector('a[href^="/reels"]')) slot.classList.add('of-hidden');
    }
    row.style.justifyContent = 'space-around';

    // Let the bar's own background and shadow show: clear the inner layers.
    for (let e = row; e && e !== nav; e = e.parentElement) {
      e.style.background = 'transparent';
      e.style.borderTop = '0';
    }
  }

  function isSuggestedLabel(text) {
    const t = text.trim().toLowerCase();
    return t.length > 0 && t.length < 40 && SUGGESTED.includes(t);
  }

  // In the feed, hide suggested posts and "Suggested for you" carousels.
  function hideSuggested() {
    if (location.pathname !== '/') return;
    const main = document.querySelector('main') || document.body;
    if (!main) return;
    for (const el of main.querySelectorAll('span, div, h2, h3')) {
      if (el.childElementCount > 0 || el.dataset.onlyFollowing) continue;
      if (!isSuggestedLabel(el.textContent || '')) continue;
      el.dataset.onlyFollowing = '1';

      // Inside a post: hide the whole post.
      const article = el.closest('article');
      if (article) { article.style.display = 'none'; continue; }

      // Standalone block (carousel): climb up to just below the level that holds posts.
      let block = el;
      while (block.parentElement && block.parentElement !== main &&
             !block.parentElement.querySelector('article') &&
             block.parentElement.tagName !== 'BODY') {
        block = block.parentElement;
      }
      if (block !== main && !block.querySelector('article')) block.style.display = 'none';
    }
  }

  let lastHref = location.href;
  function tick() {
    if (location.href !== lastHref) {
      lastHref = location.href;
      enforce();
    }
    addStyle();
    fixLinks();
    styleNav();
    hideSuggested();
  }

  // Instagram is a single-page app: watch the URL and DOM changes.
  let pending = null;
  const schedule = () => { if (!pending) pending = setTimeout(() => { pending = null; tick(); }, 150); };
  setInterval(tick, 500);
  const start = () => {
    tick();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
