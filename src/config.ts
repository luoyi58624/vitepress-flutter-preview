import type { InjectionKey } from 'vue';

export interface FlutterPreviewConfig {
  basePath: string;
}

export const defaultFlutterPreviewConfig: FlutterPreviewConfig = {
  basePath: '/previews',
};

export const flutterPreviewConfigKey: InjectionKey<FlutterPreviewConfig> = Symbol(
  'flutterPreviewConfig',
);
