// @pendo/web-sdk ships no type declarations, so this declares the part of it the app uses.
declare module '@pendo/web-sdk' {
  export interface PendoLocationTransform {
    attr: 'search' | 'hash' | 'pathname' | 'hostname' | 'href' | 'protocol';
    action: 'AllowOnlyKeys' | 'ExcludeKeys' | 'AddTo' | 'Replace' | 'Clear' | 'ForceSecure';
    data?: unknown;
  }

  export interface PendoInitializeOptions {
    publicAppId: string;
    env: string;
    visitor?: { id: string } & Record<string, unknown>;
    account?: { id: string } & Record<string, unknown>;
    location?: {
      setUrl?: () => string;
      transforms?: PendoLocationTransform[];
    };
    plugins?: PendoPlugin[];
    buildId?: string;
  }

  export interface PendoAgent {
    identify: (options: Pick<PendoInitializeOptions, 'visitor' | 'account'>) => void;
    track: (name: string, properties?: Record<string, unknown>) => void;
  }

  // Plugins are opaque objects that are passed to initialize() as they are.
  export type PendoPlugin = object;

  export function initialize(options: PendoInitializeOptions): Promise<PendoAgent>;

  export const Replay: PendoPlugin;
  export const TextCapture: PendoPlugin;
  export const Feedback: PendoPlugin;
  export const GuideMarkdown: PendoPlugin;
  export const VocPortal: PendoPlugin;
  export const ConsoleCapture: PendoPlugin;
  export const NetworkCapture: PendoPlugin;
}
