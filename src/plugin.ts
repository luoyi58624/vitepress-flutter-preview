import type { App, Plugin } from 'vue';

import FlutterExample from './FlutterExample.vue';
import FlutterExampleWithCode from './FlutterExampleWithCode.vue';
import {
  defaultFlutterPreviewConfig,
  flutterPreviewConfigKey,
  type FlutterPreviewConfig,
} from './config';

export interface FlutterPreviewPluginOptions {
  basePath?: string;
  componentName?: string;
  componentNameWithCode?: string;
}

export function createFlutterPreviewPlugin(
  options: FlutterPreviewPluginOptions = {},
): Plugin {
  return {
    install(app: App) {
      const config: FlutterPreviewConfig = {
        basePath: options.basePath ?? defaultFlutterPreviewConfig.basePath,
      };

      app.provide(flutterPreviewConfigKey, config);
      app.component(options.componentName ?? 'FlutterExample', FlutterExample);
      app.component(
        options.componentNameWithCode ?? 'FlutterExampleWithCode',
        FlutterExampleWithCode,
      );
    },
  };
}

export const FlutterPreviewPlugin: Plugin<[FlutterPreviewPluginOptions?]> = {
  install(app: App, options: FlutterPreviewPluginOptions = {}) {
    createFlutterPreviewPlugin(options).install?.(app);
  },
};
