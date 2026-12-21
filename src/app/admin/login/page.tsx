'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, AlertCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const LoginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type LoginForm = z.infer<typeof LoginSchema>;

function SealMark({ size }: { size: number }) {
  return <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-university-gold bg-white p-0.5" style={{ width: size, height: size }}><Image src="/images/unity-seal.jpg" alt="Unity University seal" width={size} height={size} className="size-full rounded-full object-contain" priority /></span>;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginForm>({ resolver: zodResolver(LoginSchema), defaultValues: { email: '', password: '' } });

  async function onSubmit(data: LoginForm) {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/signin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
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

  return (
    <main className="grid min-h-screen bg-background md:grid-cols-[0.94fr_1.06fr] lg:grid-cols-[1.02fr_0.98fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-primary text-primary-foreground md:flex md:flex-col md:justify-between">
        <Image src="/images/student-support-campus.png" alt="Unity University campus" fill priority sizes="(min-width: 1024px) 52vw, 0vw" className="object-cover" />
        <div className="absolute inset-0 bg-primary/85" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-4 px-10 py-10 xl:px-16">
          <SealMark size={60} />
          <div><p className="text-lg font-semibold tracking-tight">Unity University</p><p className="mt-1 text-sm text-primary-foreground/70">Office of Student Affairs</p></div>
        </div>
        <div className="relative z-10 max-w-2xl px-8 pb-10 md:px-9 xl:px-16 xl:pb-16">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/75"><span className="size-2 rounded-full bg-university-gold" />Staff workspace</p>
          <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-balance xl:text-5xl">A thoughtful process for every student concern.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-primary-foreground/75">Sign in with your Unity University staff account to review cases and support students with care.</p>
          <div className="mt-8 flex items-center gap-3 border-t border-primary-foreground/20 pt-5 text-sm text-primary-foreground/80"><ShieldCheck className="size-5 text-university-gold" aria-hidden="true" />Protected staff access</div>
          <p className="mt-10 text-xs text-primary-foreground/60">© {new Date().getFullYear()} Unity University · Ethiopia</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 md:px-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 md:hidden"><SealMark size={48} /><div><p className="text-sm font-semibold text-primary">Unity University</p><p className="text-xs text-muted-foreground">Office of Student Affairs</p></div></div>
          <div className="mb-7"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary/75">Student Affairs · Staff access</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Student Dean sign in</h1><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Sign in with your university account to review and manage student concerns.</p></div>
          <Card className="border-border bg-card shadow-lg shadow-primary/5">
            <CardHeader className="pb-5"><CardTitle className="flex items-center gap-2 text-base"><LockKeyhole className="size-4 text-primary" aria-hidden="true" />Sign in to your account</CardTitle><CardDescription>Use your Unity University staff credentials.</CardDescription></CardHeader>
            <CardContent><form className="flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" placeholder="you@unity.edu.et" autoComplete="username" aria-invalid={!!form.formState.errors.email} {...form.register('email')} />{form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}</div>
              <div className="flex flex-col gap-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" aria-invalid={!!form.formState.errors.password} {...form.register('password')} />{form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}</div>
              {error && <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{error}</div>}
              <Button type="submit" disabled={isLoading} className="min-h-11 w-full">{isLoading ? 'Signing in…' : <>Sign in<ArrowRight data-icon="inline-end" /></>}</Button>
            </form></CardContent>
          </Card>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" aria-hidden="true" />Secure staff sign-in</p>
          <p className="mt-5 text-center text-sm text-muted-foreground">Not staff? <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">Go to student support</Link></p>
        </div>
      </section>
    </main>
  );
}
