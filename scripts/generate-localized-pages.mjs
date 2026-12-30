/**
 * Post-build step: writes the pages in other languages (dist/<lang>/) from the
 * built pages in Portuguese and the texts of i18n/<lang>.json.
 *
 * The texts of the pages in Portuguese do not change. Those of
 * i18n/messages/pt.json only get the script that translates the messages of the
 * tools. A text without translation stops the build, so that no page mixes two
 * languages.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import {
  linkPage,
  linkSitemap,
  versionGroups,
} from './lib/language-versions.mjs';
import { eachText } from './lib/page-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://www.bentopdf.com').replace(
  /\/+$/,
  ''
);
const BASE = (process.env.BASE_URL || '/').replace(/\/?$/, '/');
const RELATED = 8;

const missing = new Set();

function generate(data) {
  const { lang, pages } = data;
  const outDir = path.join(DIST, lang);
  const homeUrl = `${SITE_URL}/${lang}`;
  const link = (slug) => `${BASE}${lang}/${slug}`;
  const output = {};

  for (const [source, page] of Object.entries(pages)) {
    const dom = open(source);
    const { document } = dom.window;
    const url = `${homeUrl}/${page.slug}`;
    adaptShell(document, data, page.slug);
    head(document, lang, page.title, page.description, url);

    const others = related(document, source, pages);
    const list = document.querySelector(
      '[data-i18n="relatedTools.title"]'
    ).nextElementSibling;
    list.replaceChildren(
      ...others.map((key) => card(document, pages[key], link(pages[key].slug)))
    );
    translate(document, data, source);
    structuredData(document, [
      application(page, url),
      faq(document),
      breadcrumb([
        [data.hub.heading, homeUrl],
        [page.name, url],
      ]),
    ]);
    output[`${page.slug}.html`] = dom.serialize();
  }

  const dom = open(Object.keys(pages)[0]);
  hub(dom.window.document, data, homeUrl, link);
  output['index.html'] = dom.serialize();

  if (missing.size) {
    console.error(`❌ Texts without translation to "${lang}":`);
    missing.forEach((text) => console.error(`   ${text}`));
    process.exit(1);
  }

  // The drawing has the margins of ABNT.
  output['art.svg'] = Object.entries(data.promo.art).reduce(
    (svg, [text, value]) => svg.replace(`>${text}<`, `>${value}<`),
    fs.readFileSync(
      path.join(DIST, 'images/promos/fastformat-art.svg'),
      'utf-8'
    )
  );
  output['messages.js'] = messagesScript(data, link(''));
  output['sitemap.xml'] = sitemap([
    homeUrl,
    ...Object.values(pages).map((page) => `${homeUrl}/${page.slug}`),
  ]);
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, content] of Object.entries(output)) {
    fs.writeFileSync(path.join(outDir, name), content);
  }
  console.log(`✅ ${lang}: ${Object.keys(pages).length} tools and the hub`);
}

function open(source) {
  return new JSDOM(fs.readFileSync(path.join(DIST, `${source}.html`), 'utf-8'));
}

/** What is around the tool: menu, invitations and scripts. */
function adaptShell(document, data, slug) {
  const { lang, promo } = data;
  // Ads of services for Brazil, and the pop-ups, which are in Portuguese.
  document
    .querySelectorAll(
      '.promo:not([data-promo="fastformat"]), script[src*="fsc.fastformat.co"]'
    )
    .forEach((el) => el.remove());
  const banner = document.querySelector('.promo');
  if (banner) {
    banner.querySelector('a').href = promo.url.replace('{slug}', slug);
    banner.querySelector('.promo-title').textContent = promo.title;
    banner.querySelector('.promo-body').textContent = promo.body;
    banner.querySelector('.promo-cta').textContent = promo.cta;
    banner.querySelector('.promo-art').src = `${BASE}${lang}/art.svg`;
    banner.setAttribute('data-translated', '');
    // Without the slot the page does not change it for another one (promos.ts).
    banner.removeAttribute('data-promo-slot');
    banner.classList.add('promo-ready');
  }
  document
    .querySelectorAll(`a[href="${BASE}"]`)
    .forEach((a) => (a.href = `${BASE}${lang}`));
  addMessages(
    document,
    `${BASE}${lang}/messages.js`,
    messagesScript(data, `${BASE}${lang}/`)
  );
}

function addMessages(document, src, content) {
  const script = document.createElement('script');
  // Browsers and Cloudflare keep the file for a year.
  const version = createHash('sha256')
    .update(content)
    .digest('hex')
    .slice(0, 8);
  script.src = `${src}?v=${version}`;
  script.defer = true;
  document.head.append(script);
}

function head(document, lang, title, description, url) {
  document.documentElement.lang = lang;
  document.title = title;
  const values = {
    'meta[name="title"]': title,
    'meta[property="og:title"]': title,
    'meta[name="twitter:title"]': title,
    'meta[name="description"]': description,
    'meta[property="og:description"]': description,
    'meta[name="twitter:description"]': description,
    'meta[property="og:url"]': url,
    'meta[name="twitter:url"]': url,
  };
  for (const [selector, value] of Object.entries(values)) {
    document.querySelector(selector)?.setAttribute('content', value);
  }
  document.querySelector('meta[name="keywords"]')?.remove();
  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((el) => el.remove());
  document.querySelector('link[rel="canonical"]').href = url;
}

/** The related tools of the page that exist in the language, then the others. */
function related(document, source, pages) {
  const linked = [...document.querySelectorAll('section a[href]')]
    .map((a) => a.getAttribute('href').replace(BASE, ''))
    .filter((slug) => slug in pages);
  return [...new Set([...linked, ...Object.keys(pages)])]
    .filter((key) => key !== source)
    .slice(0, RELATED);
}

function card(document, page, href, heading = 'h3') {
  const a = document.createElement('a');
  a.href = href;
  a.className =
    'block bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700 w-[calc(50%-0.5rem)] md:w-44';
  a.setAttribute('data-translated', '');
  const title = document.createElement(heading);
  title.className = 'text-white font-semibold mb-1';
  title.textContent = page.name;
  const summary = document.createElement('p');
  summary.className = 'text-gray-400 text-sm';
  summary.textContent = page.summary;
  a.append(title, summary);
  return a;
}

function translate(document, data, source) {
  eachText(document, (text, write) => {
    if (text in data.texts) write(data.texts[text]);
    else missing.add(`${source}: ${text}`);
  });
  // Without the data-i18n*, or the scripts of the page would put the texts of
  // public/locales over these.
  for (const name of [
    'data-i18n',
    'data-i18n-placeholder',
    'data-i18n-title',
    'data-translated',
  ]) {
    document
      .querySelectorAll(`[${name}]`)
      .forEach((el) => el.removeAttribute(name));
  }
}

function structuredData(document, items) {
  document
    .querySelectorAll('script[type="application/ld+json"]')
    .forEach((el) => el.remove());
  for (const item of items) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      ...item,
    });
    document.body.append(script);
  }
}

const application = (page, url) => ({
  '@type': 'WebApplication',
  name: `${page.name} | FastFormat`,
  url,
  description: page.description,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any - Web Browser',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

const clean = (el) => el.textContent.replace(/\s+/g, ' ').trim();

const faq = (document) => ({
  '@type': 'FAQPage',
  mainEntity: [...document.querySelectorAll('details')].map((el) => ({
    '@type': 'Question',
    name: clean(el.querySelector('summary')),
    acceptedAnswer: { '@type': 'Answer', text: clean(el.querySelector('p')) },
  })),
});

const breadcrumb = (steps) => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, item], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item,
  })),
});

/** The list of tools, in the frame of a tool page. */
function hub(document, data, url, link) {
  const { lang, pages } = data;
  adaptShell(document, data, 'hub');
  head(document, lang, data.hub.title, data.hub.description, url);
  const banner = document.querySelector('.promo');
  const nav = document.querySelector('nav');
  const footer = document.querySelector('footer');
  const main = document.createElement('main');
  main.className = 'max-w-6xl mx-auto px-4 py-12';
  main.setAttribute('data-translated', '');
  const title = document.createElement('h1');
  title.className =
    'text-3xl md:text-4xl font-bold text-white mb-3 text-center';
  title.textContent = data.hub.heading;
  const intro = document.createElement('p');
  intro.className = 'text-gray-400 text-lg mb-8 text-center';
  intro.textContent = data.hub.intro;
  const list = document.createElement('div');
  list.className = 'flex flex-wrap justify-center gap-4';
  list.append(
    ...Object.values(pages).map((page) =>
      card(document, page, link(page.slug), 'h2')
    )
  );
  main.append(title, intro, list);
  document.body.replaceChildren(nav, main, ...(banner ? [banner] : []), footer);
  // Only the theme of the page: the hub has no tool to run.
  document
    .querySelectorAll('head script[type="module"], link[rel="modulepreload"]')
    .forEach((el) => {
      const file = el.getAttribute('src') || el.getAttribute('href') || '';
      if (!/\/theme-/.test(file)) el.remove();
      else if (el.tagName === 'LINK') {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = file;
        el.replaceWith(script);
      }
    });
  translate(document, data, 'hub');
  structuredData(document, [
    {
      '@type': 'CollectionPage',
      name: data.hub.heading,
      url,
      description: data.hub.description,
      inLanguage: lang,
    },
  ]);
}

/**
 * The tools write their messages in English, inside the scripts shared with the
 * pages in Portuguese. This one, only in the pages of the language, translates
 * them as they appear and keeps "back to the tools" in the language. Without
 * `home`, as in the pages in Portuguese, it only translates.
 */
function messagesScript(data, home) {
  const exact = {};
  const patterns = [];
  for (const [text, translation] of Object.entries({
    ...data.texts,
    ...data.messages,
  })) {
    if (text.includes('{}')) patterns.push([text, translation]);
    else if (text !== translation) exact[text] = translation;
  }
  // The most specific first: "Converting {}/{}: {}..." before "Converting {}...".
  const fixed = (text) => text.replaceAll('{}', '').length;
  patterns.sort((a, b) => fixed(b[0]) - fixed(a[0]));
  return `(${runtime})(${JSON.stringify({
    home: home?.replace(/\/$/, ''),
    exact,
    patterns,
  })});\n`;
}

/* global document, MutationObserver, window */
function runtime(data) {
  const patterns = data.patterns.map(([text, translation]) => [
    new RegExp(
      '^' +
        text
          .split('{}')
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('([\\s\\S]+?)') +
        '$'
    ),
    translation,
  ]);
  const ATTRIBUTES = ['title', 'placeholder', 'aria-label'];

  function translated(raw) {
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text) return null;
    if (Object.hasOwn(data.exact, text)) return data.exact[text];
    for (const [pattern, translation] of patterns) {
      const match = pattern.exec(text);
      if (match) {
        let next = 0;
        return translation.replace(/\{(\d*)\}/g, (_, n) => {
          const value = match[1 + (n === '' ? next++ : Number(n))];
          return Object.hasOwn(data.exact, value) ? data.exact[value] : value;
        });
      }
    }
    return null;
  }

  function visit(node) {
    if (node.nodeType === 3) {
      const value = translated(node.data);
      if (value !== null && value !== node.data.trim()) {
        const [, before, after] = node.data.match(/^(\s*)[\s\S]*?(\s*)$/);
        node.data = before + value + after;
      }
    } else if (node.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(node.tagName)) {
      ATTRIBUTES.forEach((name) => attribute(node, name));
      node.childNodes.forEach(visit);
    }
  }

  function attribute(el, name) {
    const current = el.getAttribute(name);
    const value = current && translated(current);
    if (value && value !== current) el.setAttribute(name, value);
  }

  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'attributes') {
        attribute(change.target, change.attributeName);
      } else if (change.type === 'characterData') {
        visit(change.target);
      } else {
        change.addedNodes.forEach((node) => {
          // The ad after a download is in Portuguese.
          if (data.home && node.classList?.contains('promo')) node.remove();
          else visit(node);
        });
      }
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTES,
  });

  if (!data.home) return;
  document.addEventListener(
    'click',
    (event) => {
      if (event.target.closest && event.target.closest('#back-to-tools')) {
        event.preventDefault();
        event.stopImmediatePropagation();
        window.location.href = data.home;
      }
    },
    true
  );
}

function sitemap(urls) {
  const day = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map((url) => `  <url><loc>${url}</loc><lastmod>${day}</lastmod></url>`)
  .join('\n')}
</urlset>
`;
}

const languages = fs
  .readdirSync(path.join(ROOT, 'i18n'))
  .filter((file) => file.endsWith('.json'))
  .map((file) =>
    JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n', file), 'utf-8'))
  );
languages.forEach(generate);

// After the other languages, which start from the pages without this script.
const portuguese = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'i18n/messages/pt.json'), 'utf-8')
);
const content = messagesScript(portuguese);
fs.writeFileSync(path.join(DIST, 'messages-pt.js'), content);
for (const source of portuguese.pages) {
  const dom = open(source);
  addMessages(dom.window.document, `${BASE}messages-pt.js`, content);
  fs.writeFileSync(path.join(DIST, `${source}.html`), dom.serialize());
}
console.log(`✅ pt: messages of ${portuguese.pages.length} tools`);

// Last, when every page is written.
const rewrite = (file, change) => {
  const target = path.join(DIST, file);
  fs.writeFileSync(target, change(fs.readFileSync(target, 'utf-8')));
};
const groups = versionGroups(languages, SITE_URL);
for (const group of groups) {
  group.forEach(({ file }) => rewrite(file, (html) => linkPage(html, group)));
}
for (const folder of ['', ...languages.map(({ lang }) => lang)]) {
  rewrite(path.join(folder, 'sitemap.xml'), (xml) => linkSitemap(xml, groups));
}
console.log(`✅ ${groups.length} pages linked to their other languages`);
