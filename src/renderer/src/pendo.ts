type PendoTrackPropertyValue = string | number | boolean | string[] | undefined;

export type PendoTrackProperties = Record<string, PendoTrackPropertyValue>;

interface PendoAgent {
  track: (eventName: string, properties?: PendoTrackProperties) => void,
}

// The Pendo agent assigns itself to `window.pendo` after it has initialized.
// Until then (or if it isn't installed), tracking is a no-op.
export function trackPendoEvent(eventName: string, properties?: PendoTrackProperties) {
  try {
    (window as Window & { pendo?: PendoAgent }).pendo?.track(eventName, properties);
  } catch (err) {
    console.warn('Pendo track event failed', eventName, err);
  }
}

// Keep string property values short, because Pendo limits the size of track event properties
export const truncatePendoString = (value: string | undefined, maxLength = 100) => value?.slice(0, maxLength);
