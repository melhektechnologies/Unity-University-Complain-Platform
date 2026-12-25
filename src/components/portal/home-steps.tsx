const STEPS = [
  {
    title: 'Submit a complaint',
    description:
      'Share your name, student ID, phone number, and what happened. Add photos or a voice note if they help.',
  },
  {
    title: 'Student Affairs reviews it',
    description:
      'The Student Dean reads your complaint and updates its status as it moves forward.',
  },
  {
    title: 'Track my complaint',
    description:
      'You receive a tracking number and passcode. Use them anytime to see your status and messages from Student Affairs.',
  },
] as const;

export function HomeSteps() {
  return (
    <section aria-labelledby="steps-heading" className="space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
          How it works
        </p>
        <h2
          id="steps-heading"
          className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          Three simple steps
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          From your first message to a final answer, you can see where your complaint stands.
        </p>
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <span
              className="inline-flex size-11 items-center justify-center rounded-full bg-accent font-display text-lg font-bold text-accent-foreground"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <h3 className="font-display text-xl font-bold tracking-tight text-foreground">
              {step.title}
            </h3>
            <p className="text-base leading-relaxed text-muted-foreground">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
