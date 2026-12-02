import { initialize, Replay } from '@pendo/web-sdk';
import type { PendoAgent } from '@pendo/web-sdk';
import { nanoid } from 'nanoid';


declare global {
  interface Window {
    __pendoReady?: Promise<PendoAgent> | undefined;
  }
}

// The build ID is written by `pendo build create` (see the `build` script) just before each fresh production build,
// and bundled into this entry. The file is git-ignored, so it is optional here: development runs and type checks work without it.
const buildModules = import.meta.glob<{ buildId: string }>('./pendoBuild.js', { eager: true });
const buildId = import.meta.env.PROD ? Object.values(buildModules)[0]?.buildId : undefined;

// The app's package name as a hostname, so the packaged app and the dev server report the same URL for the same screen.
const STABLE_ORIGIN = 'https://lossless-cut.desktop';
// The directory the main process loads pages from (`loadFile('out/renderer/index.html')`).
const PAGE_ROOT = '/out/renderer/';

// Reports the page's path inside the build output instead of the per-machine install path (which usually contains the OS username).
function stablePageUrl() {
  const { protocol, hostname, pathname, search, hash } = window.location;
  let path: string;
  if (protocol === 'file:') {
    // Drop the per-machine install path: keep what follows the page root.
    const root = pathname.lastIndexOf(PAGE_ROOT);
    // Without the root, keep the page's directory and file, so windows stay apart.
    path = root === -1 ? `/${pathname.split('/').slice(-2).join('/')}` : pathname.slice(root + PAGE_ROOT.length - 1);
  } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
    path = pathname; // the dev server serves the same output tree
  } else {
    return window.location.href;
  }
  if (path.endsWith('/')) path += 'index.html';
  return `${STABLE_ORIGIN}${path}${search}${hash}`;
}

const ANONYMOUS_ID_KEY = 'pendoAnonymousVisitorId';

// The app has no signed-in user, so each installation gets a random anonymous ID, persisted so every session and window shares it.
function getAnonymousVisitorId() {
  try {
    const existing = window.localStorage.getItem(ANONYMOUS_ID_KEY);
    if (existing) return existing;
    const id = nanoid();
    window.localStorage.setItem(ANONYMOUS_ID_KEY, id);
    return id;
  } catch (err) {
    console.warn('Unable to persist Pendo visitor ID', err);
    return nanoid();
  }
}

function startPendo() {
  return initialize({
    publicAppId: '4cb57924-160a-4f3a-b4f0-14adf6e805d3',
    env: 'io',
    visitor: {
      id: getAnonymousVisitorId(),
    },
    location: { setUrl: stablePageUrl },
    plugins: [Replay],
    ...(buildId != null && { buildId }),
  }).catch((err: unknown) => {
    // A failed start clears the shared promise, so a later load can try again.
    // eslint-disable-next-line no-underscore-dangle, unicorn-js/no-global-object-property-assignment -- see pendoReady
    window.__pendoReady = undefined;
    throw err;
  });
}

// A second initialize() in the same page (a hot reload, a second import path) would start a second agent,
// so the promise is kept on window and reused. Pendo must start when the page loads without holding up rendering, hence no top-level await.
/* eslint-disable no-underscore-dangle, logical-assignment-operators, unicorn-js/no-top-level-side-effects, unicorn-js/no-global-object-property-assignment, unicorn/prefer-top-level-await -- see the comment above */
export const pendoReady = window.__pendoReady || (window.__pendoReady = startPendo());

// The app is often used offline, where initialize() rejects. That must not become an unhandled rejection.
pendoReady.catch((err: unknown) => console.warn('Pendo failed to start', err));
/* eslint-enable no-underscore-dangle, logical-assignment-operators, unicorn-js/no-top-level-side-effects, unicorn-js/no-global-object-property-assignment, unicorn/prefer-top-level-await */
