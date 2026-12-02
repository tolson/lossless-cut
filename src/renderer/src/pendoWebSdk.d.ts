// Minimal types for @pendo/web-sdk, which ships without its own
declare module '@pendo/web-sdk' {
  export type PendoPlugin = object;

  export interface PendoAgent {
    identify: (options: { visitor?: Record<string, unknown>, account?: Record<string, unknown> }) => void;
    updateOptions: (options: { visitor?: Record<string, unknown>, account?: Record<string, unknown> }) => void;
    track: (name: string, properties?: Record<string, unknown>) => void;
  }

  export interface InitializeOptions {
    publicAppId: string;
    env: string;
    visitor?: { id: string } & Record<string, unknown>;
    account?: { id: string } & Record<string, unknown>;
    location?: { setUrl?: () => string };
    plugins?: PendoPlugin[];
    buildId?: string;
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
