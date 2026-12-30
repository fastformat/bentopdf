import { describe, expect, it } from 'vitest';
import {
  linkPage,
  linkSitemap,
  versionGroups,
} from '../../scripts/lib/language-versions.mjs';

const SITE = 'https://example.com/pdf';
const groups = versionGroups(
  [
    {
      lang: 'en',
      pages: {
        'juntar-pdf': { slug: 'merge-pdf' },
        'girar-pdf': { slug: 'rotate-pdf' },
      },
    },
    { lang: 'es', pages: { 'juntar-pdf': { slug: 'unir-pdf' } } },
  ],
  SITE
);
const hrefs = (text: string) =>
  Object.fromEntries(
    [...text.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [
      m[1],
      m[2],
    ])
  );

describe('versions of a page in other languages', () => {
  it('groups the same tool, and the lists of tools', () => {
    expect(groups.map((group) => group.map(({ file }) => file))).toEqual([
      ['index.html', 'en/index.html', 'es/index.html'],
      ['juntar-pdf.html', 'en/merge-pdf.html', 'es/unir-pdf.html'],
      ['girar-pdf.html', 'en/rotate-pdf.html'],
    ]);
  });

  it('names every version in the page, and English for the others', () => {
    expect(hrefs(linkPage('<head></head>', groups[1]))).toEqual({
      pt: `${SITE}/juntar-pdf`,
      en: `${SITE}/en/merge-pdf`,
      es: `${SITE}/es/unir-pdf`,
      'x-default': `${SITE}/en/merge-pdf`,
    });
  });

  it('does not name a version that does not exist', () => {
    expect(hrefs(linkPage('<head></head>', groups[2]))).not.toHaveProperty(
      'es'
    );
  });

  it('links in the sitemap only the pages with versions', () => {
    const entry = (page: string) => `<url><loc>${SITE}/${page}</loc></url>`;
    expect(linkSitemap(entry('termos'), groups)).toBe(entry('termos'));
    expect(hrefs(linkSitemap(entry('es/unir-pdf'), groups)).pt).toBe(
      `${SITE}/juntar-pdf`
    );
  });
});
