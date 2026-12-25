'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowRight, Inbox, Loader2, LockKeyhole, MessageSquare, Workflow } from 'lucide-react';
import { UniversitySeal } from '@/components/admin/university-seal';
import { cmsSans } from '../fonts';

const LoginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof LoginSchema>;

const WORKSPACE_POINTS = [
  { icon: Inbox, text: 'Review every student complaint in one inbox' },
  { icon: Workflow, text: 'Move cases from New to Closed with a clear history' },
  { icon: MessageSquare, text: 'Send updates students see on their tracking page' },
];

const inputClass =
  'h-12 w-full rounded-lg border border-cms-line bg-cms-surface px-3 text-base text-cms-ink placeholder:text-cms-muted transition-colors hover:border-cms-indigo/30 focus-visible:border-cms-indigo focus-visible:ring-cms-indigo/25 focus-visible:ring-offset-0 aria-[invalid=true]:border-red-400';

export default function AdminLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginForm>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(data: LoginForm) {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.error ?? 'Sign-in failed. Check your credentials and try again.');
        setIsLoading(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
      setIsLoading(false);
    }
  }

  const emailError = form.formState.errors.email;
  const passwordError = form.formState.errors.password;

  return (
    <div className={`${cmsSans.variable} grid min-h-screen bg-cms-canvas font-sans text-cms-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]`}>
      <section className="hidden flex-col justify-between bg-cms-deep px-10 py-10 text-cms-surface lg:flex xl:px-14">
        <Link href="/" className="inline-flex w-fit items-center gap-3 rounded-md" aria-label="Unity University Student Support home">
          <UniversitySeal size={44} priority decorative />
          <span>
            <span className="block text-sm font-semibold">Unity University</span>
            <span className="block text-sm text-cms-surface/75">Office of Student Affairs</span>
          </span>
        </Link>

        <div className="flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-cms-gold">
              Student Affairs CMS
            </p>
            <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
              Every student concern, handled with care and on record.
            </h1>
          </div>
          <ul className="flex flex-col gap-4 border-t border-cms-surface/10 pt-6">
            {WORKSPACE_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-[15px] leading-relaxed text-cms-surface/85">
                <Icon className="mt-0.5 size-4 shrink-0 text-cms-gold" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-cms-surface/70">© {new Date().getFullYear()} Unity University · Ethiopia</p>
      </section>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex items-center gap-3 lg:hidden">
            <UniversitySeal size={44} priority />
            <div>
              <p className="text-sm font-semibold text-cms-ink">Unity University</p>
              <p className="text-xs text-cms-muted">Office of Student Affairs</p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight text-cms-ink">Student Dean sign-in</h2>
            <p className="text-[15px] leading-relaxed text-cms-muted">
              Use your Unity University staff credentials to open the complaint inbox.
            </p>
          </div>

          <form className="flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-cms-ink">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@unity.edu.et"
                autoComplete="username"
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'email-error' : undefined}
                className={inputClass}
                {...form.register('email')}
              />
              {emailError && (
                <p id="email-error" className="text-xs text-red-600">
                  {emailError.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium text-cms-ink">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? 'password-error' : undefined}
                className={inputClass}
                {...form.register('password')}
              />
              {passwordError && (
                <p id="password-error" className="text-xs text-red-600">
                  {passwordError.message}
                </p>
              )}
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-cms-indigo px-4 text-base font-semibold text-cms-surface transition-colors hover:bg-cms-indigo-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="flex flex-col gap-3 border-t border-cms-line pt-6 text-sm text-cms-muted">
            <p className="flex items-center gap-2 text-sm">
              <LockKeyhole className="size-4" aria-hidden="true" />
              Access is limited to Student Affairs staff.
            </p>
            <p>
              Not staff?{' '}
              <Link href="/" className="font-medium text-cms-indigo underline-offset-4 hover:underline">
                Go to student support
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
