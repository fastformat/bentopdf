import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import {
  GA_CONNECT_ORIGINS,
  GA_SCRIPT_ORIGINS,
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

describe('GA connect origins', () => {
  it('allows the bare analytics host, which a *. wildcard does not cover', () => {
    expect(GA_CONNECT_ORIGINS).toContain('https://analytics.google.com');
  });

  it('allows the Google Ads hosts that gtag calls', () => {
    expect(GA_SCRIPT_ORIGINS).toContain('https://googleads.g.doubleclick.net');
    for (const origin of [
      'https://*.g.doubleclick.net',
      'https://ad.doubleclick.net',
      'https://www.google.com',
    ]) {
      expect(GA_CONNECT_ORIGINS).toContain(origin);
    }
  });
});
