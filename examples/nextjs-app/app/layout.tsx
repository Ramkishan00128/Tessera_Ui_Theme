import '@tessera-ui/themes/all.css';
import '@tessera-ui/components/styles.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Tessera UI — Next.js App Router Example',
  description: 'Verifies RSC-safe Card/Badge/Stack and client-boundary Button.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="minimal" data-color-scheme="light">
      <body>{children}</body>
    </html>
  );
}
