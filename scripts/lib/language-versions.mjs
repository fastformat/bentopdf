/**
 * The versions of a page in other languages, as <link rel="alternate">, in the
 * pages and in the sitemaps. Each version names all of them, itself included:
 * a link without its return is ignored.
 */

/**
 * @param languages the contents of i18n/<lang>.json
 * @returns one group for each page with more than one language:
 *   [{ lang, file, url }], Portuguese first
 */
export function versionGroups(languages, siteUrl) {
  const sources = new Set(languages.flatMap(({ pages }) => Object.keys(pages)));
  const hub = [
    { lang: 'pt', file: 'index.html', url: `${siteUrl}/` },
    ...languages.map(({ lang }) => ({
      lang,
      file: `${lang}/index.html`,
      url: `${siteUrl}/${lang}`,
    })),
  ];
  const tools = [...sources].map((source) => [
    { lang: 'pt', file: `${source}.html`, url: `${siteUrl}/${source}` },
    ...languages
      .filter(({ pages }) => source in pages)
      .map(({ lang, pages }) => ({
        lang,
        file: `${lang}/${pages[source].slug}.html`,
        url: `${siteUrl}/${lang}/${pages[source].slug}`,
      })),
  ]);
  return [hub, ...tools];
}

/** [hreflang, url]. Who reads none of the languages gets the page in English. */
function alternates(group) {
  const fallback = group.find(({ lang }) => lang === 'en') ?? group[0];
  return [
    ...group.map(({ lang, url }) => [lang, url]),
    ['x-default', fallback.url],
  ];
}

export function linkPage(html, group) {
  const links = alternates(group)
    .map(
      ([lang, url]) => `<link rel="alternate" hreflang="${lang}" href="${url}">`
    )
    .join('\n');
  return html.replace('</head>', () => `${links}\n</head>`);
}

export function linkSitemap(xml, groups) {
  const byUrl = new Map(
    groups.flatMap((group) => group.map(({ url }) => [url, group]))
  );
  return xml.replace(/<url>[\s\S]*?<\/url>/g, (entry) => {
    const group = byUrl.get(entry.match(/<loc>(.*?)<\/loc>/)[1]);
    if (!group) return entry;
    const links = alternates(group).map(
      ([lang, url]) =>
        `<xhtml:link rel="alternate" hreflang="${lang}" href="${url}"/>`
    );
    return entry.replace('</url>', () => `${links.join('')}</url>`);
  });
}
