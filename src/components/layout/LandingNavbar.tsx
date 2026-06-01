import Link from 'next/link';

const links = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it Works' },
  { href: '#pricing', label: 'Pricing' }
];

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-brand-500">Zyvora</span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-500">Tutor</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-medium text-slate-600 hover:text-slate-900">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            लगइन
          </Link>
          <Link href="/signup" className="hidden rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white sm:inline-flex">
            सुरु गर्नुहोस्
          </Link>
          <Link href="/signup" className="inline-flex rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white sm:hidden">
            सुरु गर्नुहोस्
          </Link>
        </div>
      </div>
    </header>
  );
}