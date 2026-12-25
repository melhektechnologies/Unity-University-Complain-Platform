import { ChevronDown } from 'lucide-react';

const FAQS: Array<{ question: string; answer: React.ReactNode }> = [
  {
    question: 'Is my complaint private?',
    answer:
      'Your complaint is sent to the Student Affairs officer (the Student Dean). Your name, student ID, phone number, and details are used to review and respond to your concern.',
  },
  {
    question: 'What information do I need to submit?',
    answer:
      'Your full name, student ID, phone number, and a category. Describe what happened, and attach photos or a voice note if they help. Email is optional.',
  },
  {
    question: 'How do I track my complaint?',
    answer:
      'After you submit, you will receive a tracking number and a passcode. Save both, then select Track my complaint to see your latest status and any messages from Student Affairs.',
  },
  {
    question: 'What do the statuses mean?',
    answer:
      'Submitted means Student Affairs has received your complaint. On Review means it is being reviewed. Solved means the issue has been addressed. Closed means the complaint is complete.',
  },
  {
    question: 'What if my concern is about Student Affairs?',
    answer: (
      <>
        This portal sends complaints to the Student Dean, so it cannot independently review a
        concern about that office. Contact Unity University directly through its{' '}
        <a
          href="https://uu.edu.et/FOE/index.php/contact-us/"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-primary underline underline-offset-4"
        >
          official contact page
        </a>{' '}
        and ask for an independent route.
      </>
    ),
  },
];

export function HomeFaq() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14"
    >
      <div className="max-w-md space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">FAQ</p>
        <h2
          id="faq-heading"
          className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
        >
          Common questions
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Short answers to what students ask most before they submit.
        </p>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {FAQS.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:-outline-offset-2 sm:px-6 [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown
                className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="px-5 pb-5 text-base leading-relaxed text-muted-foreground sm:px-6">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
