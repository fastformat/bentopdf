import { describe, it, expect } from 'vitest';
import { FSC_ORIGIN, fscHeadSnippet } from '../../scripts/lib/fsc-snippet.mjs';

describe('FastSiteControl snippet', () => {
  it('loads the site script without blocking, from the origin the CSP allows', () => {
    const tag = fscHeadSnippet('abc123').trim();
    expect(tag).toBe(`<script async src="${FSC_ORIGIN}/s/abc123.js"></script>`);
  });
});
