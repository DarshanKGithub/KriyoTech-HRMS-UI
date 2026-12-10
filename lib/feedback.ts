export type FeedbackSeverity = 'success' | 'info' | 'warning' | 'error';

export type ConfirmationRequest = { description: string; resolve: (confirmed: boolean) => void };
export function notify(message: string, severity: FeedbackSeverity = 'error') {
  window.dispatchEvent(new CustomEvent('kriyohr:toast', { detail: { message, severity } }));
}
export function confirmAction(description: string): Promise<boolean> {
  return new Promise(resolve => window.dispatchEvent(new CustomEvent<ConfirmationRequest>('kriyohr:confirm', { detail: { description, resolve } })));
}
