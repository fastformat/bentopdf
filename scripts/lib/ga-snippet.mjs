/**
 * GA4 snippet shared by the Vite HTML transform and the CSP generator.
 *
 * The CSP had no Google origins and no 'unsafe-inline', so browsers blocked
 * gtag on every /pdf page: GA saw 20 sessions in 28 days while Search Console
 * reported ~8k clicks. Both sides now derive from one source, so the inline
 * script's hash always matches what the CSP allows.
 */
import { createHash } from 'node:crypto';

// The Analytics property is linked to Google Ads, so gtag also calls the Ads
// hosts to measure campaigns. The list follows
// https://developers.google.com/tag-platform/security/guides/csp.
export const GA_SCRIPT_ORIGINS = [
  'https://*.googletagmanager.com',
  'https://www.googleadservices.com',
];
export const GA_FRAME_ORIGINS = ['https://www.googletagmanager.com'];
// A `*.` host-source never matches the bare host, and this property sends
// hits to https://analytics.google.com/g/collect, so it is listed explicitly.
export const GA_CONNECT_ORIGINS = [
  'https://analytics.google.com',
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
  'https://*.g.doubleclick.net',
  'https://ad.doubleclick.net',
  'https://pagead2.googlesyndication.com',
  'https://www.google.com',
  'https://www.google.com.br',
  'https://www.googleadservices.com',
];

// We measure ads but do not run remarketing, and the privacy policy only
// describes measurement.
export function gaInlineScript(id) {
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('set','allow_ad_personalization_signals',false);gtag('config','${id}');`;
}

export function gaHeadSnippet(id) {
  return (
    `\n    <script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>` +
    `\n    <script>${gaInlineScript(id)}</script>\n`
  );
}

export function gaInlineHash(id) {
  const digest = createHash('sha256')
    .update(gaInlineScript(id))
    .digest('base64');
  return `'sha256-${digest}'`;
}
