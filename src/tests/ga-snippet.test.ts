import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import {
  GA_CONNECT_ORIGINS,
  gaHeadSnippet,
  gaInlineHash,
} from '../../scripts/lib/ga-snippet.mjs';

describe('GA snippet and CSP hash', () => {
  it('hashes exactly the inline script the page ships', () => {
    const id = 'G-TEST123';
    const inline = /<script>([^<]*)<\/script>/.exec(gaHeadSnippet(id))![1];
    const expected = createHash('sha256').update(inline).digest('base64');
    expect(gaInlineHash(id)).toBe(`'sha256-${expected}'`);
  });
});

describe('ad personalization', () => {
  it('is turned off before the property is configured', () => {
    const html = gaHeadSnippet('G-TEST123');
    const off = html.indexOf(
      "gtag('set','allow_ad_personalization_signals',false)"
    );
    expect(off).toBeGreaterThan(-1);
    expect(off).toBeLessThan(html.indexOf("gtag('config'"));
  });
});

describe('GA connect origins', () => {
  it('allows the bare analytics host, which a *. wildcard does not cover', () => {
    expect(GA_CONNECT_ORIGINS).toContain('https://analytics.google.com');
  });

  it('allows the Google Ads hosts that gtag calls', () => {
    for (const origin of [
      'https://*.g.doubleclick.net',
      'https://ad.doubleclick.net',
      'https://www.google.com',
    ]) {
      expect(GA_CONNECT_ORIGINS).toContain(origin);
    }
  });
});
