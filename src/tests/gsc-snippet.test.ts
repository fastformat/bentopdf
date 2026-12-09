import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import {
  GSC_ORIGINS,
  gscHeadSnippet,
  gscInlineHash,
} from '../../scripts/lib/gsc-snippet.mjs';

describe('GSC snippet and CSP hash', () => {
  it('hashes exactly the inline script the page ships', () => {
    const id = '12345';
    const inline = /<script>([^<]*)<\/script>/.exec(gscHeadSnippet(id))![1];
    const expected = createHash('sha256').update(inline).digest('base64');
    expect(gscInlineHash(id)).toBe(`'sha256-${expected}'`);
  });

  it('loads the widget script for the given account id', () => {
    expect(gscHeadSnippet('29571')).toContain(
      'https://widgets.getsitecontrol.com/29571/script.js'
    );
  });

  it('allows the getsitecontrol subdomains', () => {
    expect(GSC_ORIGINS).toContain('https://*.getsitecontrol.com');
  });
});
