/**
 * Makes the /pdf tool network crawlable.
 *
 * Before this, the hub linked 7 of 114 tools (the rest existed only inside the
 * JS-rendered grid) and tool pages linked back with a <button>, so most pages
 * were orphans in the served HTML. The few real links that did exist pointed at
 * `<slug>.html`, which is not the canonical URL — so link equity flowed to
 * duplicates.
 *
 * All injections are marked and idempotent, so the build can re-run safely.
 */

import { JSDOM } from 'jsdom';
import { PROMOS, renderPromo } from '../../src/js/promos/promo-banner.mjs';
import { extraRelated } from './related-map.mjs';
import { relatedTools } from './tool-index.mjs';

const DIRECTORY_MARKER = 'data-tool-directory';
const RELATED_MARKER = 'data-related-tools';
const HUB_LINK_MARKER = 'data-hub-link';
const EXTRA_MARKER = 'data-extra-related';

/** Static ad for one slot. The browser rotates it; crawlers get this one. */
function promoNode(document, id, slot, slug, base) {
  const promo = PROMOS.find((candidate) => candidate.id === id);
  const container = document.createElement('div');
  container.innerHTML = renderPromo(promo, slot, slug, base);
  return container.firstElementChild;
}

/** Ads under the navbar, before `middleAnchor` and right above the footer. */
function insertPromos(document, slug, base, middleAnchor) {
  if (document.querySelector('[data-promo-slot]')) return;
  const node = (id, slot) => promoNode(document, id, slot, slug, base);
  const footer = document.querySelector('footer');

  const nav = document.querySelector('nav');
  if (nav) nav.after(node('fastconcursos', 'top'));
  else document.body.prepend(node('fastconcursos', 'top'));

  const middle = node('fastformat', 'middle');
  if (middleAnchor) middleAnchor.before(middle);
  else if (footer) footer.before(middle);
  else document.body.append(middle);

  const bottom = node('quantovouganhar', 'bottom');
  if (footer) footer.before(bottom);
  else document.body.append(bottom);
}

/**
 * The source pages lay related tools on a 6-column grid, but most pages
 * render 5 cards, which leaves the row hanging to the left. A wrapping flex
 * row centers any count.
 */
function centerRelatedGrid(document) {
  const title = document.querySelector('[data-i18n="relatedTools.title"]');
  const grid = title?.nextElementSibling;
  if (!grid || !grid.className.includes('grid')) return;
  grid.className = 'flex flex-wrap justify-center gap-4';
  for (const card of grid.querySelectorAll(':scope > a')) {
    card.classList.add('w-[calc(50%-0.5rem)]', 'md:w-44');
  }
}

/** Puts the tools of the same subject before the cards of the page. */
function addExtraRelated(document, tool, index, base) {
  const title = document.querySelector('[data-i18n="relatedTools.title"]');
  const grid = title?.nextElementSibling;
  const sample = grid?.querySelector(':scope > a');
  if (!sample || grid.hasAttribute(EXTRA_MARKER)) return;
  grid.setAttribute(EXTRA_MARKER, '');

  const linked = new Set(
    [...grid.querySelectorAll('a[href]')].map((a) =>
      a.getAttribute('href').replace(base, '')
    )
  );
  const cards = extraRelated(tool.slug, linked, index).map((related) => {
    const card = document.createElement('a');
    card.setAttribute('href', `${base}${related.slug}`);
    card.className = sample.className;
    const name = document.createElement('h3');
    name.className = 'text-white font-semibold mb-1';
    name.textContent = related.name;
    const subtitle = document.createElement('p');
    subtitle.className = 'text-gray-400 text-sm';
    subtitle.textContent = related.subtitle;
    card.append(name, subtitle);
    return card;
  });
  grid.prepend(...cards);
}

const CARD_CLASS =
  'rounded-lg border border-gray-700 bg-gray-900 p-4 text-left transition-colors hover:border-indigo-500 hover:bg-gray-800';

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function groupByCategory(index) {
  const groups = new Map();
  for (const tool of index) {
    if (!groups.has(tool.category)) groups.set(tool.category, []);
    groups.get(tool.category).push(tool);
  }
  return groups;
}

/** Inserts `html` before the page footer, or at the end of body as a fallback. */
function insertBeforeFooter(document, html) {
  const container = document.createElement('div');
  container.innerHTML = html;
  const node = container.firstElementChild;
  const footer = document.querySelector('footer');
  if (footer) footer.parentNode.insertBefore(node, footer);
  else document.body.appendChild(node);
}

/**
 * Points every relative `<slug>.html` link at the canonical extensionless URL.
 * Absolute and external links are left alone.
 */
function normalizeToolLinks(document, base, slugs) {
  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href');
    const match = /^(?:\.\/)?([a-z0-9-]+)\.html$/.exec(href);
    if (!match) continue;
    if (match[1] === 'index') anchor.setAttribute('href', base);
    else if (slugs.has(match[1])) {
      anchor.setAttribute('href', `${base}${match[1]}`);
    }
  }
}

function serialize(dom) {
  return dom.serialize();
}

/** Full categorized directory of every tool, appended to the hub page. */
export function injectIntoHub(html, index, base) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const slugs = new Set(index.map((t) => t.slug));

  normalizeToolLinks(document, base, slugs);

  if (document.querySelector(`[${DIRECTORY_MARKER}]`)) return serialize(dom);

  let sections = '';
  for (const [category, tools] of groupByCategory(index)) {
    const cards = tools
      .map(
        (tool) => `
        <a href="${base}${tool.slug}" class="${CARD_CLASS}">
          <h3 class="font-semibold text-white">${escapeHtml(tool.name)}</h3>
          <p class="mt-1 text-sm text-gray-400">${escapeHtml(tool.subtitle)}</p>
        </a>`
      )
      .join('');
    sections += `
    <section class="mb-10">
      <h2 class="text-xl font-bold text-white mb-4">${escapeHtml(category)}</h2>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">${cards}
      </div>
    </section>`;
  }

  insertBeforeFooter(
    document,
    `<div ${DIRECTORY_MARKER} class="max-w-6xl mx-auto px-4 py-10">
    <h2 class="text-2xl font-bold text-white mb-6">Todas as ferramentas de PDF</h2>${sections}
  </div>`
  );

  insertPromos(
    document,
    'home',
    base,
    document.querySelector(`[${DIRECTORY_MARKER}]`)
  );

  return serialize(dom);
}

/** Crawlable hub link + same-category related tools, appended to a tool page. */
export function injectIntoToolPage(html, tool, index, base) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const slugs = new Set(index.map((t) => t.slug));

  normalizeToolLinks(document, base, slugs);
  addExtraRelated(document, tool, index, base);
  centerRelatedGrid(document);

  // The "back to tools" control is a <button>, invisible to crawlers.
  const backButton = document.querySelector('#back-to-tools');
  if (backButton && !document.querySelector(`[${HUB_LINK_MARKER}]`)) {
    const link = document.createElement('a');
    link.setAttribute(HUB_LINK_MARKER, '');
    link.setAttribute('href', base);
    link.className = 'text-indigo-400 hover:text-indigo-300 text-sm';
    link.textContent = 'Ferramentas de PDF';
    backButton.parentNode.insertBefore(link, backButton);
  }

  // Most pages ship their own related-tools section, already crawlable once
  // normalizeToolLinks rewrote its hrefs. Adding ours too showed two
  // "related" blocks on the same page, so ours is only the fallback.
  const hasSourceRelated = document.querySelector(
    '[data-i18n="relatedTools.title"]'
  );
  const related = relatedTools(tool, index);
  if (
    related.length &&
    !hasSourceRelated &&
    !document.querySelector(`[${RELATED_MARKER}]`)
  ) {
    const links = related
      .map(
        (t) => `
        <a href="${base}${t.slug}" class="${CARD_CLASS}">
          <h3 class="font-semibold text-white">${escapeHtml(t.name)}</h3>
          <p class="mt-1 text-sm text-gray-400">${escapeHtml(t.subtitle)}</p>
        </a>`
      )
      .join('');
    insertBeforeFooter(
      document,
      `<nav ${RELATED_MARKER} aria-label="Ferramentas relacionadas" class="max-w-2xl mx-auto px-4 pb-12 w-full">
      <h2 class="text-lg font-bold text-white mb-4">Ferramentas relacionadas</h2>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">${links}
      </div>
      <p class="mt-4 text-sm text-gray-400">
        Veja <a href="${base}" class="text-indigo-400 hover:text-indigo-300">todas as ferramentas de PDF</a>.
      </p>
    </nav>`
    );
  }

  insertPromos(
    document,
    tool.slug,
    base,
    hasSourceRelated?.closest('section') ??
      document.querySelector(`[${RELATED_MARKER}]`)
  );

  return serialize(dom);
}
