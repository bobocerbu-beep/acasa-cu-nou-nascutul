import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { slugify } from '@/lib/continut-parser';

function text(n: ReactNode): string {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(text).join('');
  if (n && typeof n === 'object' && 'props' in n) return text((n as { props: { children?: ReactNode } }).props.children);
  return '';
}

const componente = {
  h3: ({ children }: { children?: ReactNode }) => <h3 id={slugify(text(children))}>{children}</h3>,
  table: ({ children }: { children?: ReactNode }) => (
    <div className="tabel" role="region" aria-label="Tabel" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  a: ({ href = '', children }: { href?: string; children?: ReactNode }) =>
    href.startsWith('/') ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
};

/** Randează un fragment de Markdown/MDX din conținutul aprobat. */
export function Markdown({ sursa }: { sursa: string }) {
  return (
    <div className="prose-medical">
      <MDXRemote source={sursa} components={componente} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
    </div>
  );
}
