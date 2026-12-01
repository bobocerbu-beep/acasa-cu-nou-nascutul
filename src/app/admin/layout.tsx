import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Administrare', robots: { index: false, follow: false } };

export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">{children}</div>;
}
