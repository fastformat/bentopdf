/**
 * GetSiteControl snippet shared by the Vite HTML transform and the CSP generator.
 *
 * Same approach as ga-snippet.mjs: the CSP has no 'unsafe-inline', so the inline
 * loader is allowed by hash, and both sides derive from this single source.
 * Which widgets show on which page is decided by the rules in the GSC dashboard.
 */
import { createHash } from 'node:crypto';

// Widget script, API calls and assets (images/fonts) are served from subdomains.
export const GSC_ORIGINS = [
  'https://*.getsitecontrol.com',
  'https://getsitecontrol.com',
];

export function gscInlineScript(id) {
  return `(function(w,i,d,g,e,t,s){w[d]=w[d]||[];t=i.createElement(g);t.async=1;t.src=e;s=i.getElementsByTagName(g)[0];s.parentNode.insertBefore(t,s);})(window,document,'_gscq','script','https://widgets.getsitecontrol.com/${id}/script.js');`;
}

export function gscHeadSnippet(id) {
  return `\n    <script>${gscInlineScript(id)}</script>\n`;
}

export function gscInlineHash(id) {
  const digest = createHash('sha256')
    .update(gscInlineScript(id))
    .digest('base64');
  return `'sha256-${digest}'`;
}
