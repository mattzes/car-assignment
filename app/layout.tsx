import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fahrzeug-Bedarfsberechnung',
  description: 'Berechnet die minimale Anzahl an Fahrzeugen und weist Betreuern Fahrzeuge zu',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}

