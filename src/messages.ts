/**
 * Message protocol for Flutter -> host (Vue / VitePress) communication.
 *
 * Flutter previews use `window.postMessage` to broadcast state changes
 * (typically option toggles that change the displayed code snippet).
 * Host components such as `FlutterExampleWithCode` listen on the window
 * and update their UI based on `previewId`.
 */

export const FLUTTER_PREVIEW_MESSAGE_SOURCE = 'el-preview' as const;

export type FlutterPreviewMessageSource = typeof FLUTTER_PREVIEW_MESSAGE_SOURCE;

/**
 * Sent by the Flutter side when the rendered code snippet for a preview
 * has changed (e.g. user toggled an option in the right-side panel).
 */
export interface FlutterPreviewCodeUpdateMessage {
  source: FlutterPreviewMessageSource;
  type: 'code-update';
  previewId: string;
  code: string;
  lang: string;
}

export type FlutterPreviewMessage = FlutterPreviewCodeUpdateMessage;

/**
 * Narrow an unknown message-event payload to a known FlutterPreviewMessage.
 */
export function isFlutterPreviewMessage(
  value: unknown,
): value is FlutterPreviewMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    candidate.source === FLUTTER_PREVIEW_MESSAGE_SOURCE &&
    typeof candidate.type === 'string' &&
    typeof candidate.previewId === 'string'
  );
}
