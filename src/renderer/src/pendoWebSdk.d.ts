// Minimal types for @pendo/web-sdk, which doesn't ship its own
declare module '@pendo/web-sdk' {
  type MetadataValue = string | number | boolean | string[] | null;

  export type PendoPlugin = object;

  export interface InitializeOptions {
    publicAppId: string;
    env: 'io' | 'eu' | 'jpn' | 'us1' | 'au' | 'gov';
    buildId?: string;
    visitor?: { id: string; [key: string]: MetadataValue };
    account?: { id: string; [key: string]: MetadataValue };
    location?: {
      setUrl?: () => string;
    };
    plugins?: PendoPlugin[];
  }

  export interface PendoAgent {
    track: (name: string, properties?: Record<string, unknown>) => void;
    identify: (options: Pick<InitializeOptions, 'visitor' | 'account'>) => void;
    updateOptions: (options: Pick<InitializeOptions, 'visitor' | 'account'>) => void;
  }

  export function initialize(options: InitializeOptions): Promise<PendoAgent>;

  export const Replay: PendoPlugin;
  export const TextCapture: PendoPlugin;
  export const Feedback: PendoPlugin;
  export const GuideMarkdown: PendoPlugin;
  export const VocPortal: PendoPlugin;
  export const ConsoleCapture: PendoPlugin;
  export const NetworkCapture: PendoPlugin;
}
