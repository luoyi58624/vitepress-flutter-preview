export interface FlutterLoaderConfig {
  entrypointBaseUrl?: string;
  assetBase?: string;
  canvasKitBaseUrl?: string;
  renderer?: string;
  multiViewEnabled?: boolean;
  [key: string]: unknown;
}

export interface FlutterEngineInitializer {
  initializeEngine(options?: FlutterLoaderConfig): Promise<FlutterEngine>;
}

export interface FlutterEngine {
  runApp(): Promise<FlutterViewApp>;
}

export interface FlutterViewApp {
  addView(options: {
    hostElement: HTMLElement;
    initialData?: Record<string, unknown>;
  }): number | Promise<number>;
  removeView(viewId: number): void;
}

export interface FlutterLoader {
  load(options: {
    config?: FlutterLoaderConfig;
    nonce?: string;
    onEntrypointLoaded: (engineInitializer: FlutterEngineInitializer) => void;
    serviceWorkerSettings?: unknown;
  }): void | Promise<void>;
}

export interface AddFlutterViewOptions {
  hostElement: HTMLElement;
  previewId: string;
  basePath?: string;
  initialData?: Record<string, unknown>;
}

export type RemoveFlutterView = () => void;

declare global {
  interface Window {
    _flutter?: {
      loader?: FlutterLoader;
    };
    __FLUTTER_MULTI_VIEW_ENABLED__?: boolean;
    FLUTTER_MULTI_VIEW_MODE?: boolean;
    flutterApp?: FlutterViewApp;
  }
}

let scriptPromise: Promise<void> | null = null;
let enginePromise: Promise<FlutterViewApp> | null = null;
let flutterApp: FlutterViewApp | null = null;

export function normalizeFlutterBasePath(basePath = '/previews'): string {
  const normalized = basePath.replace(/\/+$/, '');
  return normalized.length > 0 ? normalized : '';
}

function browserWindow(): Window {
  if (typeof window === 'undefined') {
    throw new Error('Flutter previews can only be loaded in a browser.');
  }

  return window;
}

function ensureFlutterScript(basePath: string): Promise<void> {
  const targetWindow = browserWindow();
  if (targetWindow._flutter?.loader) {
    return Promise.resolve();
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  const normalizedBasePath = normalizeFlutterBasePath(basePath);
  scriptPromise = new Promise((resolveLoad, rejectLoad) => {
    const script = document.createElement('script');
    script.src = `${normalizedBasePath}/flutter_bootstrap.js`;
    script.async = true;
    script.onload = () => {
      if (targetWindow._flutter?.loader) {
        resolveLoad();
      } else {
        scriptPromise = null;
        rejectLoad(new Error('Flutter bootstrap loaded without window._flutter.loader.'));
      }
    };
    script.onerror = () => {
      scriptPromise = null;
      rejectLoad(new Error(`Failed to load Flutter bootstrap from ${script.src}.`));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export async function preloadFlutterPreview(basePath = '/previews'): Promise<FlutterViewApp> {
  if (flutterApp) {
    return flutterApp;
  }

  if (enginePromise) {
    return enginePromise;
  }

  const targetWindow = browserWindow();
  const normalizedBasePath = normalizeFlutterBasePath(basePath);

  enginePromise = (async () => {
    await ensureFlutterScript(normalizedBasePath);

    targetWindow.__FLUTTER_MULTI_VIEW_ENABLED__ = true;
    targetWindow.FLUTTER_MULTI_VIEW_MODE = true;

    return new Promise<FlutterViewApp>((resolveApp, rejectApp) => {
      const loader = targetWindow._flutter?.loader;
      if (!loader) {
        rejectApp(new Error('window._flutter.loader is not available.'));
        return;
      }

      loader.load({
        config: {
          entrypointBaseUrl: `${normalizedBasePath}/`,
        },
        onEntrypointLoaded: async (engineInitializer) => {
          try {
            const engine = await engineInitializer.initializeEngine({
              multiViewEnabled: true,
              assetBase: `${normalizedBasePath}/`,
            });
            const app = await engine.runApp();
            flutterApp = app;
            targetWindow.flutterApp = app;
            resolveApp(app);
          } catch (cause) {
            enginePromise = null;
            rejectApp(cause);
          }
        },
      });
    });
  })();

  return enginePromise;
}

export async function addFlutterView({
  hostElement,
  previewId,
  basePath = '/previews',
  initialData = {},
}: AddFlutterViewOptions): Promise<RemoveFlutterView> {
  if (!hostElement) {
    throw new Error('hostElement is required.');
  }
  if (!previewId) {
    throw new Error('previewId is required.');
  }

  const app = await preloadFlutterPreview(basePath);
  const viewId = await app.addView({
    hostElement,
    initialData: {
      ...initialData,
      previewId,
    },
  });

  return () => {
    try {
      app.removeView(viewId);
    } catch (cause) {
      console.warn('[vitepress-flutter-preview] Failed to remove Flutter view.', cause);
    }
  };
}
