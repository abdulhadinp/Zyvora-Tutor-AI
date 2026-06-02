const footerLinks = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'How it Works', href: '#how-it-works' }
  ],
  Company: [
    { label: 'About Zyvora', href: '#' },
    { label: 'Contact', href: 'mailto:codebyhadi5@gmail.com' },
    { label: 'Careers', href: '#' }
  ],
  Resources: [
    { label: 'NEB Curriculum', href: '#' },
    { label: 'Help Center', href: '#' },
    { label: 'Privacy Policy', href: '#' }
  ],
  Social: [
    { label: 'YouTube @CodeByHadi', href: 'https://youtube.com/@CodeByHadi' },
    { label: 'Instagram @CodeByHadi', href: 'https://instagram.com/CodeByHadi' },
    { label: 'Facebook @CodeByHadi', href: 'https://facebook.com/CodeByHadi' }
  ]
};

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-2xl font-bold text-brand-500">Zyvora</span>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-500">Tutor</span>
            </div>
            <p className="text-sm leading-7 text-slate-600">The smartest AI study partner for SEE and +2 students in Nepal.</p>
          </div>
          {Object.entries(footerLinks).map(([group, items]) => (
            <div key={group}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-900">{group}</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                {items.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="hover:text-slate-900">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-500">
          &copy; 2025 Zyvora Tutor &middot; Built by Zyvora Technologies &middot; Abdul Hadi, Kathmandu, Nepal
        </div>
      </div>
    </footer>
  );
}
