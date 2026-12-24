/**
 * Light/dark theme bootstrap shared by the Vite HTML transform and the CSP
 * generator, so the inline script's hash always matches what the CSP allows.
 *
 * It is inline because it must run before the first paint. Order: the saved
 * choice, then the device theme, then light.
 */
import { createHash } from 'node:crypto';
import { THEME_STORAGE_KEY } from './theme-snippet-key.mjs';

const themeInlineScript = `(function(){var t;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t})();`;

export function injectTheme(html) {
  return html
    .replace('<html', '<html data-theme="light"')
    .replace('<head>', `<head>\n    <script>${themeInlineScript}</script>`)
    .replace(
      '</body>',
      '  <script type="module" src="/src/js/theme.ts"></script>\n  </body>'
    );
}

export function themeInlineHash() {
  const digest = createHash('sha256')
    .update(themeInlineScript)
    .digest('base64');
  return `'sha256-${digest}'`;
}
