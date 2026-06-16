import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Одесса Транспорт — Карта',
  description: 'Расписание и карта общественного транспорта Одессы',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
