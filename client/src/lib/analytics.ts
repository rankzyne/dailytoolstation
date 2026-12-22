declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackToolEvent(
  eventName: 'tool_open' | 'tool_process_success' | 'tool_download',
  toolId: string
) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    tool_id: toolId,
  });
}
