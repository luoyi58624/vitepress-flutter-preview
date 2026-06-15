<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import {
  addFlutterView,
  type RemoveFlutterView,
} from './runtime';
import {
  defaultFlutterPreviewConfig,
  flutterPreviewConfigKey,
} from './config';

const props = withDefaults(
  defineProps<{
    id: string;
    height?: number | string;
    basePath?: string;
    loadingText?: string;
    ariaLabel?: string;
  }>(),
  {
    height: 280,
    basePath: undefined,
    loadingText: 'Loading Flutter preview...',
    ariaLabel: undefined,
  },
);

const config = inject(flutterPreviewConfigKey, defaultFlutterPreviewConfig);
const host = ref<HTMLElement | null>(null);
const state = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
const error = ref('');
let removeView: RemoveFlutterView | null = null;
let mountToken = 0;

const resolvedBasePath = computed(() => props.basePath ?? config.basePath);
const heightValue = computed(() =>
  typeof props.height === 'number' ? `${props.height}px` : props.height,
);
const resolvedAriaLabel = computed(
  () => props.ariaLabel ?? `Flutter preview: ${props.id}`,
);

function removeCurrentView() {
  if (removeView) {
    removeView();
    removeView = null;
  }
}

async function mountFlutterView() {
  if (!host.value) {
    return;
  }

  const token = ++mountToken;
  removeCurrentView();
  state.value = 'loading';
  error.value = '';

  try {
    const remove = await addFlutterView({
      hostElement: host.value,
      previewId: props.id,
      basePath: resolvedBasePath.value,
    });

    if (token !== mountToken) {
      remove();
      return;
    }

    removeView = remove;
    state.value = 'ready';
  } catch (cause) {
    if (token !== mountToken) {
      return;
    }

    state.value = 'error';
    error.value = cause instanceof Error ? cause.message : String(cause);
  }
}

onMounted(() => {
  void mountFlutterView();
});

watch([() => props.id, resolvedBasePath], () => {
  void mountFlutterView();
});

onBeforeUnmount(() => {
  mountToken++;
  removeCurrentView();
});
</script>

<template>
  <div class="flutter-example" :style="{ height: heightValue }">
    <div
      ref="host"
      class="flutter-example__host"
      role="application"
      :aria-label="resolvedAriaLabel"
      :data-preview-id="id"
      :data-state="state"
    />

    <div v-if="state === 'loading'" class="flutter-example__overlay">
      {{ loadingText }}
    </div>

    <div
      v-else-if="state === 'error'"
      class="flutter-example__overlay flutter-example__overlay--error"
    >
      {{ error }}
    </div>
  </div>
</template>

<style scoped>
.flutter-example {
  position: relative;
  overflow: hidden;
  min-height: 1px;
  background: #f8fafc;
}

.flutter-example__host {
  width: 100%;
  height: 100%;
  visibility: visible;
}

.flutter-example__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: #f8fafc;
  color: #647084;
  font-size: 13px;
}

.flutter-example__overlay--error {
  padding: 18px;
  color: #b91c1c;
  text-align: center;
}
</style>
