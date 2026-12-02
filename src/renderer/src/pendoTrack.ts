type PendoTrackPropertyValue = string | number | boolean | string[] | undefined;

export type PendoTrackProperties = Record<string, PendoTrackPropertyValue>;

interface PendoAgent {
  track: (eventName: string, properties?: PendoTrackProperties) => void,
}

// Sends a Pendo Track Event from the renderer.
// The Pendo agent assigns itself to `window.pendo` only after it has been initialized,
// so this is a no-op if Pendo is not (yet) loaded. Tracking must never break the app.
export default function pendoTrack(eventName: string, properties?: PendoTrackProperties) {
  try {
    const { pendo } = window as unknown as { pendo?: PendoAgent | undefined };
    pendo?.track(eventName, properties);
  } catch (err) {
    console.warn('Pendo track failed', eventName, err);
  }
}
