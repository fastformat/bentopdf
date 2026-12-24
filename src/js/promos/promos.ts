/**
 * Rotates the house ads and reports them to GA4.
 *
 * The page slots are served as static HTML and replaced here; the post-download
 * card only exists in the browser. Views and clicks are GA4 promotion events,
 * which feed the built-in Promotions report without custom dimensions.
 */
import { DOWNLOAD_EVENT } from '../utils/helpers.js';
import { PROMOS, renderPromo } from './promo-banner.mjs';
import type { Promo, PromoCreative, PromoSlot } from '@/types';

const ROTATION_KEY = 'promo-rotation';
const DISMISSED_KEY = 'promo-dismissed';
const VISIBLE_RATIO = 0.5;
const VISIBLE_MS = 1000;

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null; // storage blocked: rotation falls back to random
  }
}

function writeSession(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch (error) {
    console.debug('Promo state not saved:', error);
  }
}

/**
 * Offset of this page in the rotation: random on the first page of the session,
 * then one step per page, so every slot shows a different product each time.
 */
export function nextOffset(): number {
  const last = Number.parseInt(readSession(ROTATION_KEY) ?? '', 10);
  const offset = Number.isNaN(last)
    ? Math.floor(Math.random() * PROMOS.length)
    : (last + 1) % PROMOS.length;
  writeSession(ROTATION_KEY, String(offset));
  return offset;
}

function currentToolSlug(): string {
  const path = window.location.pathname;
  if (path === import.meta.env.BASE_URL) return 'home';
  const last = path.split('/').filter(Boolean).pop();
  return last?.replace(/\.html$/, '') || 'home';
}

export function trackPromo(
  event: 'view_promotion' | 'select_promotion',
  promo: Promo,
  slot: PromoSlot,
  creative: PromoCreative
): void {
  const { gtag } = window as Window & {
    gtag?: (...args: unknown[]) => void;
  };
  gtag?.('event', event, {
    items: [
      {
        item_id: promo.id,
        item_name: promo.name,
        promotion_id: promo.id,
        promotion_name: promo.name,
        creative_name: creative.id,
        creative_slot: slot,
      },
    ],
  });
}

/** False while a dialog or another overlay covers the middle of the ad. */
function isUncovered(element: Element): boolean {
  const { left, top, width, height } = element.getBoundingClientRect();
  return element.contains(
    document.elementFromPoint(left + width / 2, top + height / 2)
  );
}

/** Counts a view once half of the ad has been on screen for one second. */
function trackView(
  element: Element,
  promo: Promo,
  slot: PromoSlot,
  creative: PromoCreative
): void {
  let timer: number | undefined;
  let wasUncovered = false;
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      window.clearInterval(timer);
      if (!visible) return;
      wasUncovered = isUncovered(element);
      timer = window.setInterval(() => {
        const uncovered = isUncovered(element);
        if (uncovered && wasUncovered) {
          window.clearInterval(timer);
          observer.disconnect();
          trackPromo('view_promotion', promo, slot, creative);
        }
        wasUncovered = uncovered;
      }, VISIBLE_MS);
    },
    { threshold: VISIBLE_RATIO }
  );
  observer.observe(element);
}

/** Picks one of the product's texts at random and starts tracking on `mount`. */
function createPromo(
  promo: Promo,
  slot: PromoSlot,
  mount: (banner: HTMLElement) => void
): HTMLElement {
  const creative =
    promo.creatives[Math.floor(Math.random() * promo.creatives.length)];
  const html = renderPromo(
    promo,
    slot,
    currentToolSlug(),
    import.meta.env.BASE_URL,
    creative
  );
  const banner = new DOMParser().parseFromString(html, 'text/html').body
    .firstElementChild as HTMLElement;
  banner
    .querySelector('a')
    ?.addEventListener('click', () =>
      trackPromo('select_promotion', promo, slot, creative)
    );
  mount(banner);
  trackView(banner, promo, slot, creative);
  return banner;
}

function showDownloadPromo(promo: Promo): void {
  if (readSession(DISMISSED_KEY)) return;
  if (document.querySelector('.promo-after_download')) return;

  const banner = createPromo(promo, 'after_download', (node) =>
    document.body.append(node)
  );
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'promo-close';
  close.setAttribute('aria-label', 'Fechar');
  close.textContent = '×';
  close.addEventListener('click', () => {
    writeSession(DISMISSED_KEY, '1');
    banner.remove();
  });
  banner.append(close);
}

export function initPromos(): void {
  const offset = nextOffset();
  const slots = document.querySelectorAll<HTMLElement>('[data-promo-slot]');
  slots.forEach((placeholder, position) => {
    const promo = PROMOS[(offset + position) % PROMOS.length];
    const slot = placeholder.dataset.promoSlot as PromoSlot;
    createPromo(promo, slot, (banner) => {
      banner.classList.add('promo-ready');
      placeholder.replaceWith(banner);
    });
  });
  window.addEventListener(DOWNLOAD_EVENT, () =>
    showDownloadPromo(PROMOS[offset])
  );
}
