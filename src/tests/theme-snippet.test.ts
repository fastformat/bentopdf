import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createHash } from 'node:crypto';
import {
  injectTheme,
  themeInlineHash,
} from '../../scripts/lib/theme-snippet.mjs';

const PAGE = '<html lang="pt-BR"><head></head><body></body></html>';

function inlineScript(): string {
  return /<script>([^<]*)<\/script>/.exec(injectTheme(PAGE))![1];
}

function runWith(saved: string | null, deviceTheme?: 'light' | 'dark') {
  if (saved) localStorage.setItem('pdf-theme', saved);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === `(prefers-color-scheme: ${deviceTheme})`,
  }));
  new Function(inlineScript())();
  return document.documentElement.dataset.theme;
}

describe('theme bootstrap', () => {
  beforeEach(() => localStorage.clear());

  it('hashes exactly the inline script the page ships', () => {
    const expected = createHash('sha256')
      .update(inlineScript())
      .digest('base64');
    expect(themeInlineHash()).toBe(`'sha256-${expected}'`);
  });

  it('falls back to light without scripts', () => {
    expect(injectTheme(PAGE)).toContain('<html data-theme="light"');
  });

  it('follows the device until the user chooses', () => {
    expect(runWith(null, 'light')).toBe('light');
    expect(runWith(null, 'dark')).toBe('dark');
  });

  it('uses light when the device reports no theme', () => {
    expect(runWith(null)).toBe('light');
  });

  it('prefers the saved choice over the device', () => {
    expect(runWith('dark', 'light')).toBe('dark');
    expect(runWith('light', 'dark')).toBe('light');
  });
});
