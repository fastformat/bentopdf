import { THEME_STORAGE_KEY } from '../../scripts/lib/theme-snippet-key.mjs';

type Theme = 'light' | 'dark';

const root = document.documentElement;
const deviceDark = window.matchMedia('(prefers-color-scheme: dark)');

/** Viewer rules already taken over; their media text no longer says so. */
const darkRules = new WeakSet<CSSRule>();

function savedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null; // storage blocked: the page follows the device theme
  }
}

/**
 * The bundled PDF.js viewers style themselves with prefers-color-scheme, which
 * reads the device and not the choice made here. Forces those rules on or off.
 */
function themeViewer(frame: HTMLIFrameElement): void {
  const doc = frame.contentDocument;
  if (!doc || !frame.src.includes('/pdfjs-')) return;

  const force = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (!('cssRules' in rule)) continue;
      if ('media' in rule) {
        const { media } = rule as CSSMediaRule;
        if (media.mediaText.includes('prefers-color-scheme: dark')) {
          darkRules.add(rule);
        }
        if (darkRules.has(rule)) {
          media.mediaText = root.dataset.theme === 'dark' ? 'all' : 'not all';
        }
      }
      force((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of doc.styleSheets) force(sheet.cssRules);
  doc.documentElement.style.colorScheme = root.dataset.theme ?? '';
}

/** Elements have different color transitions; without this they switch out of step. */
function applyTheme(theme: Theme): void {
  root.classList.add('theme-switching');
  root.dataset.theme = theme;
  void root.offsetHeight; // applies the new colors while transitions are off
  root.classList.remove('theme-switching');
  document.querySelectorAll('iframe').forEach(themeViewer);
  window.dispatchEvent(new CustomEvent('site-theme-change', { detail: theme }));
}

function toggleTheme(): void {
  const theme: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.debug('Theme not saved:', error);
  }
}

document
  .querySelectorAll('.theme-switch')
  .forEach((button) => button.addEventListener('click', toggleTheme));

deviceDark.addEventListener('change', (event) => {
  if (!savedTheme()) applyTheme(event.matches ? 'dark' : 'light');
});

// `load` does not bubble, so frames added later are caught on the way down.
document.addEventListener(
  'load',
  ({ target }) => {
    if (target instanceof HTMLIFrameElement) themeViewer(target);
  },
  true
);
