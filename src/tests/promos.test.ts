import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initPromos, nextOffset } from '../js/promos/promos.js';
import { PROMOS, promoHref } from '../js/promos/promo-banner.mjs';
import { DOWNLOAD_EVENT } from '../js/utils/helpers.js';
import { injectIntoToolPage } from '../../scripts/lib/inject-tool-links.mjs';

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

const gtag = vi.fn();
let observers: ObserverCallback[] = [];
let covered = false;

beforeEach(() => {
  sessionStorage.clear();
  gtag.mockClear();
  observers = [];
  covered = false;
  document.elementFromPoint = () =>
    covered ? document.body : document.querySelector('.promo');
  vi.stubGlobal('gtag', gtag);
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: ObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      disconnect() {}
    }
  );
});

const toast = () =>
  document.querySelector<HTMLElement>('.promo-after_download');

it('moves one step per page and wraps around', () => {
  const first = nextOffset();
  expect(nextOffset()).toBe((first + 1) % PROMOS.length);
  for (let page = 2; page < PROMOS.length; page++) nextOffset();
  expect(nextOffset()).toBe(first);
});

it('tags links with the product campaign, tool and slot', () => {
  const url = new URL(
    promoHref(PROMOS[1], 'after_download', 'juntar-pdf', PROMOS[1].creatives[1])
  );
  expect(url.origin + url.pathname).toBe('https://fastformat.co/concursos/');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    utm_source: 'pdf_tools',
    utm_medium: 'referral',
    utm_campaign: 'pdf_house_promo',
    utm_content: 'juntar-pdf',
    utm_term: 'after_download-vagas',
  });
});

describe.each(PROMOS)('$name texts', ({ creatives }) => {
  it('have unique ids, since GA4 and UTMs compare by them', () => {
    expect(new Set(creatives.map((c) => c.id)).size).toBe(creatives.length);
  });

  it.each(creatives)('$id fits the banners', ({ title, body }) => {
    expect(title.length).toBeLessThanOrEqual(50);
    expect(body.length).toBeLessThanOrEqual(100);
    expect(title + body).not.toMatch(/—|\bword\b|docx/i);
  });
});

describe('on a tool page', () => {
  beforeEach(() => {
    const tool = {
      slug: 'juntar-pdf',
      name: 'Juntar',
      subtitle: '',
      category: 'a',
    };
    const html = injectIntoToolPage(
      '<html><body><footer></footer></body></html>',
      tool,
      [tool],
      '/pdf/'
    );
    document.body.replaceChildren(
      ...new DOMParser().parseFromString(html, 'text/html').body.childNodes
    );
    sessionStorage.setItem('promo-rotation', '0');
    initPromos();
  });

  it('shows a different product in each slot', () => {
    const shown = [...document.querySelectorAll<HTMLElement>('.promo')].map(
      (el) => [el.dataset.promoSlot, el.dataset.promo]
    );
    expect(shown).toEqual([
      ['top', 'fastconcursos'],
      ['middle', 'quantovouganhar'],
      ['bottom', 'fastformat'],
    ]);
  });

  it('counts a view only after one second on screen', () => {
    vi.useFakeTimers();
    observers[0]([{ isIntersecting: true }]);
    vi.advanceTimersByTime(500);
    observers[0]([{ isIntersecting: false }]);
    vi.advanceTimersByTime(2000);
    expect(gtag).not.toHaveBeenCalled();

    observers[0]([{ isIntersecting: true }]);
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    expect(gtag).toHaveBeenCalledOnce();
    expect(gtag.mock.calls[0][1]).toBe('view_promotion');
    expect(gtag.mock.calls[0][2].items[0]).toMatchObject({
      promotion_id: 'fastconcursos',
      creative_slot: 'top',
    });
  });

  it('does not count a view while a dialog covers the ad', () => {
    vi.useFakeTimers();
    covered = true;
    observers[0]([{ isIntersecting: true }]);
    vi.advanceTimersByTime(5000);
    expect(gtag).not.toHaveBeenCalled();

    covered = false;
    vi.advanceTimersByTime(2000);
    vi.useRealTimers();
    expect(gtag).toHaveBeenCalledOnce();
  });

  it('shows a card after a download and tracks its click', () => {
    window.dispatchEvent(new Event(DOWNLOAD_EVENT));
    expect(toast()!.dataset.promo).toBe('fastconcursos');
    toast()!.querySelector('a')!.click();
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'select_promotion',
      expect.objectContaining({
        items: [
          expect.objectContaining({
            promotion_id: 'fastconcursos',
            creative_slot: 'after_download',
          }),
        ],
      })
    );
  });

  it('stays closed for the session once dismissed', () => {
    window.dispatchEvent(new Event(DOWNLOAD_EVENT));
    toast()!.querySelector('button')!.click();
    window.dispatchEvent(new Event(DOWNLOAD_EVENT));
    expect(toast()).toBeNull();
  });
});
