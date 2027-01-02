import Link from 'next/link';

interface ContentDirectoryProps {
  title: string;
  description: string;
  items: { href: string; title: string }[];
}

export function ContentDirectory({ title, description, items }: ContentDirectoryProps) {
  if (!items.length) return null;

  return (
    <section className="space-y-4 border-t border-brand-border pt-8">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-bold text-white">{title}</h2>
        <p className="text-sm text-brand-muted">{description}</p>
      </div>
      <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {items.map(item => (
          <li key={item.href}>
            <Link href={item.href} prefetch={false} className="text-sm text-brand-text underline decoration-brand-border underline-offset-4 transition-colors hover:text-brand-cyan hover:decoration-brand-cyan">
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
