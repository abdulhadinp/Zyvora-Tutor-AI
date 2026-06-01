const steps = [
  { number: '01', title: 'Create Account', description: 'Signup गरेर आफ्नो class र stream select गर्नुहोस्.' },
  { number: '02', title: 'Select Subject', description: 'Curriculum navigator बाट सही chapter छान्नुहोस्.' },
  { number: '03', title: 'Ask and Learn', description: 'English, Romanized Nepali, वा spoken Nepali मा question ask गर्नुहोस्.' }
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">How it works</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">तिनै step मा सुरु गर्नुहोस्</h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-5 text-4xl font-extrabold text-brand-100">{step.number}</div>
              <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}