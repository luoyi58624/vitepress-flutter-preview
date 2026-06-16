<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import hljs from 'highlight.js/lib/core';
import dartLang from 'highlight.js/lib/languages/dart';
import 'highlight.js/styles/atom-one-dark.css';

import FlutterExample from './FlutterExample.vue';
import { isFlutterPreviewMessage } from './messages';

hljs.registerLanguage('dart', dartLang);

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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const highlighted = computed(() => {
  if (!currentCode.value) {
    return '';
  }
  try {
    if (hljs.getLanguage(currentLang.value)) {
      return hljs.highlight(currentCode.value, {
        language: currentLang.value,
      }).value;
    }
  } catch {
    // fall through to escaped plain text
  }
  return escapeHtml(currentCode.value);
});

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
    ><code class="hljs" v-html="highlighted" /></pre>
  </div>
</template>

<style scoped>
.flutter-example-with-code {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.flutter-example-with-code__code {
  margin: 0;
  padding: 18px 22px;
  border-radius: 8px;
  background: #282c34;
  font-family: ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, Consolas,
    monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
}

.flutter-example-with-code__code :deep(code.hljs) {
  display: block;
  padding: 0;
  background: transparent;
  font-family: inherit;
  color: #abb2bf;
  white-space: pre;
}
</style>
