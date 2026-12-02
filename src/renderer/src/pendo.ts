import { initialize, Replay } from '@pendo/web-sdk';
import type { PendoAgent } from '@pendo/web-sdk';


declare global {
  interface Window {
    __pendoReady?: Promise<PendoAgent | undefined> | undefined;
  }
}

const { hasDisabledNetworking } = window.require('@electron/remote').require('./index.js');

// Written by `pendo build create` during `yarn build` (git-ignored). Missing in development, so it's optional.
const pendoBuildModules = import.meta.glob<{ buildId: string }>('./pendoBuild.js', { eager: true });
const buildId = pendoBuildModules['./pendoBuild.js']?.buildId;

// Report the same URL for the same screen, packaged (file://) or from the dev server, without the local install path
const STABLE_ORIGIN = 'https://lossless-cut.desktop';
// The main process loads out/renderer/index.html
const PAGE_ROOT = '/out/renderer/';

function stablePageUrl() {
  const { protocol, hostname, pathname, search, hash } = window.location;
  let path: string;
  if (protocol === 'file:') {
    // Drop the per-machine install path: keep what follows the page root
    const root = pathname.lastIndexOf(PAGE_ROOT);
    // Without the root, keep the page's directory and file, so windows stay apart
    path = root === -1 ? `/${pathname.split('/').slice(-2).join('/')}` : pathname.slice(root + PAGE_ROOT.length - 1);
  } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
    path = pathname; // the dev server serves the same output tree
  } else {
    return window.location.href;
  }
  if (path.endsWith('/')) path += 'index.html';
  return `${STABLE_ORIGIN}${path}${search}${hash}`;
}

// There is no signed-in user, so use a random anonymous id, persisted so that every session is the same visitor
const visitorIdKey = 'pendoVisitorId';

function getVisitorId() {
  try {
    const existing = window.localStorage.getItem(visitorIdKey);
    if (existing) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem(visitorIdKey, id);
    return id;
  } catch (err) {
    console.warn('Failed to persist Pendo visitor id', err);
    return crypto.randomUUID();
  }
}

function startPendo() {
  // Respect --disable-networking
  if (hasDisabledNetworking()) return Promise.resolve(undefined);

  return initialize({
    publicAppId: '4cb57924-160a-4f3a-b4f0-14adf6e805d3',
    env: 'io',
    visitor: {
      id: getVisitorId(),
    },
    location: { setUrl: stablePageUrl },
    plugins: [Replay],
    ...(buildId != null && { buildId }),
  });
}

/* eslint-disable no-underscore-dangle, unicorn-js/no-global-object-property-assignment, unicorn-js/no-top-level-side-effects, unicorn/prefer-top-level-await, logical-assignment-operators -- A second initialize() in the same page (e.g. a hot reload) would start a second agent, so the promise is kept on window and reused */
async function startPendoOnce() {
  try {
    return await startPendo();
  } catch (err) {
    // A failed start clears it, so a later load can try again
    window.__pendoReady = undefined;
    throw err;
  }
}

export const pendoReady = window.__pendoReady || (window.__pendoReady = startPendoOnce());
/* eslint-enable no-underscore-dangle, unicorn-js/no-global-object-property-assignment, unicorn-js/no-top-level-side-effects, unicorn/prefer-top-level-await, logical-assignment-operators */
