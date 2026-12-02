// Minimal types for @pendo/web-sdk, which doesn't ship its own
declare module '@pendo/web-sdk' {
  type PendoMetadataValue = string | number | boolean | string[] | null | undefined;

  export interface PendoMetadata {
    id: string;
    [key: string]: PendoMetadataValue;
  }

  export type PendoPlugin = () => unknown;

  export interface PendoLocationOptions {
    setUrl?: () => string;
    transforms?: unknown[];
  }

  export interface PendoInitializeOptions {
    publicAppId: string;
    env: string;
    visitor?: PendoMetadata;
    account?: PendoMetadata;
    location?: PendoLocationOptions;
    plugins?: PendoPlugin[];
    buildId?: string | undefined;
  }

  export interface PendoAgent {
    track: (name: string, properties?: Record<string, PendoMetadataValue>) => void;
    identify: (options: { visitor?: PendoMetadata; account?: PendoMetadata }) => void;
    updateOptions: (options: { visitor?: PendoMetadata; account?: PendoMetadata }) => void;
  }

  export function initialize(options: PendoInitializeOptions): Promise<PendoAgent>;

  export const Replay: PendoPlugin;
  export const TextCapture: PendoPlugin;
  export const Feedback: PendoPlugin;
  export const GuideMarkdown: PendoPlugin;
  export const VocPortal: PendoPlugin;
  export const ConsoleCapture: PendoPlugin;
  export const NetworkCapture: PendoPlugin;
}
