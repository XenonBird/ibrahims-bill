import { Unbounded, Figtree } from 'next/font/google';
import './globals.css';

const display = Unbounded({ subsets: ['latin'], weight: ['500', '700'], variable: '--display' });
const text = Figtree({ subsets: ['latin'], variable: '--text' });

export const metadata = { title: 'Bill maker', description: 'Make, save, print and share an A5 bill.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
