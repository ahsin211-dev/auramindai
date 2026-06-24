import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AuraMind API',
  description: 'AI wellness companion backend',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#0f1419', color: '#e8eaed' }}>
        {children}
      </body>
    </html>
  );
}
