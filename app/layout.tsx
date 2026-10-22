import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './globals.css';
import { ThemeRegistry } from '@/components/ThemeRegistry';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { ReactQueryProvider } from '@/components/providers/ReactQueryProvider';
import Script from 'next/script';
import { brand } from '@/lib/brand';

export const metadata: Metadata = {
  title: `${brand.name} | ${brand.company}`,
  description: `${brand.name} by ${brand.company}. Manage your workforce, attendance, leave, payroll, and employee experiences in one place.`,
  applicationName: brand.name,
  authors: [{ name: brand.company }],
  icons: { icon: '/kriyohr-mark.svg', apple: '/kriyohr-mark.svg' },
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        <ReactQueryProvider>
          <ThemeRegistry>
            <ToastProvider>
              {children}
            </ToastProvider>
          </ThemeRegistry>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
