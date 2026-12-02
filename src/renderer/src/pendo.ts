import { initialize, Replay } from '@pendo/web-sdk';
import type { PendoAgent } from '@pendo/web-sdk';


declare global {
  interface Window {
    __pendoReady?: Promise<PendoAgent> | undefined;
  }
}

// `pendo build create` (run by the `build` script) generates this git-ignored module before each production build.
// It's optional here, so dev, tests and type checks work without it, and dev never reports a previous build's ID.
const pendoBuildModules = import.meta.glob<{ buildId: string }>('./pendo-build.js', { eager: true });
const buildId = import.meta.env.DEV ? undefined : pendoBuildModules['./pendo-build.js']?.buildId;

// Report the same URL for a screen in the packaged app (file://) and in dev (the vite dev server),
// and never the local install path, which differs per machine and usually contains the OS username.
const STABLE_ORIGIN = 'https://lossless-cut.desktop';
// The directory the main process loads the page from (`loadFile('out/renderer/index.html')`)
const PAGE_ROOT = '/out/renderer/';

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

// The app has no signed-in user, so use a random ID that is persisted, so that a person stays the same visitor across launches
const visitorIdKey = 'pendoVisitorId';

function getVisitorId() {
  try {
    const existing = window.localStorage.getItem(visitorIdKey);
    if (existing) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem(visitorIdKey, id);
    return id;
  } catch (err) {
    console.warn('Failed to persist Pendo visitor ID', err);
    return crypto.randomUUID();
  }
}

/* eslint-disable no-underscore-dangle, unicorn-js/no-global-object-property-assignment -- the promise must outlive this module, see below */
function startPendo() {
  // A second initialize() in the same page (e.g. a hot reload) would start a second agent, so the promise is kept on window and reused.
  // A failed start clears it, so a later load can try again.
  const existing = window.__pendoReady;
  if (existing != null) return existing;

  const started = initialize({
    publicAppId: '4cb57924-160a-4f3a-b4f0-14adf6e805d3',
    env: 'io',
    visitor: {
      id: getVisitorId(),
    },
    location: { setUrl: stablePageUrl },
    plugins: [Replay],
    buildId,
  }).catch((err: unknown) => {
    window.__pendoReady = undefined;
    throw err;
  });
  window.__pendoReady = started;
  return started;
}
/* eslint-enable no-underscore-dangle, unicorn-js/no-global-object-property-assignment */

const { hasDisabledNetworking } = window.require('@electron/remote').require('./index.js');

// `--disable-networking` makes the app completely offline, so Pendo doesn't start then.
export const pendoReady: Promise<PendoAgent | undefined> = hasDisabledNetworking() ? Promise.resolve(undefined) : startPendo();
