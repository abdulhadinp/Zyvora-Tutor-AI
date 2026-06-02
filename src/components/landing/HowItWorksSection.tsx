const steps = [
  { number: '01', title: 'Create Account', description: 'Sign up with email. Select your class (SEE or +2) and faculty during onboarding.' },
  { number: '02', title: 'Pick Your Chapter', description: 'Navigate the full NEB/HSEB curriculum. Choose exactly which subject and chapter you want to study.' },
  { number: '03', title: 'Ask & Learn', description: 'Chat with AI, take quizzes, track weak areas, and get personalized study plans — all within your syllabus.' }
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">How it works</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">Get started in 3 simple steps</h2>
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
