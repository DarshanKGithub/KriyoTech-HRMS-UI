export type RazorpayPaymentResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
export type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description?: string; order_id: string;
  handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
  theme?: { color: string }; prefill?: { name?: string; email?: string; contact?: string };
};
declare global {
  interface Window { Razorpay?: new (options: RazorpayOptions) => { open: () => void }; }
}
export function createRazorpay(options: RazorpayOptions) {
  if (!window.Razorpay) throw new Error('Payment checkout is not available. Refresh the page and try again.');
  return new window.Razorpay(options);
}
