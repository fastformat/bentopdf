import { describe, it, expect } from 'vitest';
import { buildToolIndex } from '../../scripts/lib/tool-index.mjs';
import {
  EXTRA_LINKS,
  RELATED_TARGETS,
  extraRelated,
} from '../../scripts/lib/related-map.mjs';
import { injectIntoToolPage } from '../../scripts/lib/inject-tool-links.mjs';

const index = buildToolIndex();

describe('related tools by subject', () => {
  it('only points to pages that exist', () => {
    const slugs = new Set(index.map((tool) => tool.slug));
    expect(RELATED_TARGETS.filter((slug) => !slugs.has(slug))).toEqual([]);
  });

  it.each(index.map((tool) => tool.slug))('%s gets other tools', (slug) => {
    const extra = extraRelated(slug, new Set(), index).map((t) => t.slug);
    expect(extra.length).toBe(EXTRA_LINKS);
    expect(extra).not.toContain(slug);
  });

  it('adds them once, before the cards of the page, without repeating', () => {
    const page = `<html><body><h2 data-i18n="relatedTools.title">R</h2>
      <div class="grid"><a href="girar-pdf.html" class="block">Girar</a></div>
      <footer>f</footer></body></html>`;
    const tool = index.find((t) => t.slug === 'cortar-pdf')!;
    const out = injectIntoToolPage(page, tool, index, '/pdf/');
    expect(out.match(/href="\/pdf\/girar-pdf"/g)).toHaveLength(1);
    expect(out.indexOf('/pdf/organizar-pdf')).toBeLessThan(
      out.indexOf('/pdf/girar-pdf')
    );
    expect(injectIntoToolPage(out, tool, index, '/pdf/')).toBe(out);
  });
});
