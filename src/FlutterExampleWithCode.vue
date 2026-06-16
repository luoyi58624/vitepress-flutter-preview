<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

import FlutterExample from './FlutterExample.vue';
import { isFlutterPreviewMessage } from './messages';

const props = withDefaults(
  defineProps<{
    id: string;
    height?: number | string;
    basePath?: string;
    loadingText?: string;
    ariaLabel?: string;
    lang?: string;
    initialCode?: string;
  }>(),
  {
    height: 280,
    basePath: undefined,
    loadingText: 'Loading Flutter preview...',
    ariaLabel: undefined,
    lang: 'dart',
    initialCode: '',
  },
);

const currentCode = ref(props.initialCode);
const currentLang = ref(props.lang);

function handleMessage(event: MessageEvent) {
  const data = event.data;
  if (!isFlutterPreviewMessage(data)) {
    return;
  }
  if (data.type !== 'code-update') {
    return;
  }
  if (data.previewId !== props.id) {
    return;
  }
  currentCode.value = data.code;
  if (data.lang) {
    currentLang.value = data.lang;
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage);
});

onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage);
});
</script>

<template>
  <div class="flutter-example-with-code">
    <FlutterExample
      :id="id"
      :height="height"
      :base-path="basePath"
      :loading-text="loadingText"
      :aria-label="ariaLabel"
    />
    <pre
      v-if="currentCode"
      class="flutter-example-with-code__code"
      :data-lang="currentLang"
    ><code>{{ currentCode }}</code></pre>
  </div>
</template>

<style scoped>
.flutter-example-with-code {
  display: flex;
  flex-direction: column;
}

.flutter-example-with-code__code {
  margin: 0;
  padding: 16px 20px;
  background: #0f172a;
  color: #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, Consolas,
    monospace;
  font-size: 13px;
  line-height: 1.6;
  border-radius: 0 0 8px 8px;
  overflow-x: auto;
  white-space: pre;
}

.flutter-example-with-code__code code {
  font-family: inherit;
  color: inherit;
  background: transparent;
}
</style>
