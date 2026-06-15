# vitepress-flutter-preview

Vue/VitePress bridge for embedding Flutter Web multi-view previews without iframe.

## Install

```bash
npm install github:your-org/vitepress-flutter-preview#main
```

Or use a local path during development:

```bash
npm install ../vitepress-flutter-preview
```

## Vue Usage

```vue
<script setup>
import { FlutterExample } from 'vitepress-flutter-preview';
</script>

<template>
  <FlutterExample id="color-box" :height="240" />
</template>
```

## VitePress Usage

Register the component in `.vitepress/theme/index.ts`:

```ts
import DefaultTheme from 'vitepress/theme';
import { FlutterPreviewPlugin } from 'vitepress-flutter-preview';
import 'vitepress-flutter-preview/style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(FlutterPreviewPlugin, {
      basePath: '/previews',
    });
  },
};
```

Then use it in Markdown:

```md
<FlutterExample id="color-box" :height="240" />
```

If your VitePress site has a non-root `base`, pass the resolved preview path:

```ts
app.use(FlutterPreviewPlugin, {
  basePath: '/docs/previews',
});
```

## Flutter Side

The Flutter preview app still owns the real widgets. It should read `previewId`
from `initialData` and render the matching Widget from its registry.

Frontend code only decides where to mount the preview:

```ts
app.addView({
  hostElement,
  initialData: { previewId: 'color-box' },
});
```

## Build Flutter Preview Assets

Build your Flutter preview app to the docs public directory:

```bash
flutter build web --release --base-href /previews/
```

After copying the build output to `public/previews`, patch the generated
`flutter_bootstrap.js`:

```bash
npx flutter-preview-patch public/previews/flutter_bootstrap.js
```

The patch disables Flutter's default auto-start call so this package can start
the engine with `multiViewEnabled: true`.

## API

```ts
import {
  FlutterExample,
  addFlutterView,
  preloadFlutterPreview,
} from 'vitepress-flutter-preview';
```

- `FlutterExample`: Vue component, props: `id`, `height`, `basePath`.
- `preloadFlutterPreview(basePath)`: loads Flutter bootstrap and starts one engine.
- `addFlutterView({ hostElement, previewId, basePath })`: mounts one Flutter view.

## DOM Check

```js
document.querySelectorAll('iframe').length;
document.querySelectorAll('flutter-view').length;
```

Expected: `iframe` is `0`; `flutter-view` equals the preview count.
