// Pendo Track Events (renderer only)
// The bundled Pendo agent sets `window.pendo` once it has initialized.
// Until then (or if Pendo is not installed), events are silently skipped, so tracking never affects the app.

type TrackEventProperties = Record<string, string | number | boolean | undefined>;

interface PendoAgent {
  track: (eventName: string, properties?: TrackEventProperties) => void,
}

export default function trackEvent(eventName: string, properties?: TrackEventProperties) {
  try {
    (window as Window & { pendo?: PendoAgent }).pendo?.track(eventName, properties);
  } catch (err) {
    console.warn('Pendo track failed', eventName, err);
  }
}
