import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync(
  path.resolve(__dirname, '../../public/sw.js'),
  'utf-8'
);
const SITE = 'https://example.com/pdf';
const CDN =
  'https://cdn.jsdelivr.net/npm/@matbee/libreoffice-converter@1/wasm/soffice.js';

type FetchEvent = {
  request: { url: string };
  respondWith: (response: Promise<Response>) => void;
};

/** Runs the service worker with a cache and a network in memory. */
function start() {
  const stored = new Map<string, Response>();
  const key = (request: string | { url: string }) =>
    typeof request === 'string' ? request : request.url;
  const cache = {
    match: async (request: string | { url: string }) =>
      stored.get(key(request))?.clone(),
    keys: async () => [...stored.keys()].map((url) => ({ url })),
    put: async (request: string | { url: string }, response: Response) => {
      stored.set(key(request), response);
    },
    delete: async (request: string | { url: string }) =>
      stored.delete(key(request)),
  };
  const network = vi.fn(
    async (request: { url: string }) => new Response(`body of ${request.url}`)
  );
  const listeners: Record<string, (event: FetchEvent) => void> = {};
  const self = {
    addEventListener: (type: string, listener: (event: FetchEvent) => void) =>
      (listeners[type] = listener),
    registration: { scope: `${SITE}/` },
    location: new URL(`${SITE}/sw.js`),
  };
  new Function('self', 'caches', 'fetch', 'location', source)(
    self,
    { open: async () => cache },
    network,
    self.location
  );
  const get = async (url: string) => {
    let response: Promise<Response> | undefined;
    listeners.fetch({
      request: { url },
      respondWith: (value) => (response = value),
    });
    return (await response!).text();
  };
  return { get, network, stored };
}

describe('files kept by the service worker', () => {
  let sw: ReturnType<typeof start>;
  beforeEach(() => (sw = start()));

  it('downloads the new version of a file and drops the old one', async () => {
    await sw.get(`${SITE}/messages-pt.js?v=1`);
    expect(await sw.get(`${SITE}/messages-pt.js?v=2`)).toContain('?v=2');
    expect([...sw.stored.keys()]).toEqual([`${SITE}/messages-pt.js?v=2`]);
  });

  it('keeps files with the same name in different folders apart', async () => {
    await sw.get(`${SITE}/es/messages.js?v=1`);
    expect(await sw.get(`${SITE}/en/messages.js?v=1`)).toContain('/en/');
    expect(await sw.get(`${SITE}/es/messages.js?v=1`)).toContain('/es/');
    expect(sw.network).toHaveBeenCalledTimes(2);
  });

  it('downloads the same version only once', async () => {
    await sw.get(`${SITE}/messages-pt.js?v=1`);
    await sw.get(`${SITE}/messages-pt.js?v=1`);
    expect(sw.network).toHaveBeenCalledTimes(1);
  });

  it('uses the copy of the CDN for the file of the site', async () => {
    await sw.get(CDN);
    expect(await sw.get(`${SITE}/libreoffice-wasm/soffice.js`)).toContain(CDN);
    expect(sw.network).toHaveBeenCalledTimes(1);
  });
});
