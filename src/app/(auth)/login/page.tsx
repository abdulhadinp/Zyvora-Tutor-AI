'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const loginSchema = z.object({
  email: z.string().email('सही email लेख्नुहोस्'),
  password: z.string().min(6, 'Password कम्तीमा 6 characters हुनुपर्छ')
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('स्वागत छ');
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-brand-500">Zyvora</span>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-500">Tutor</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">लगइन गर्नुहोस्</h1>
          <p className="mt-2 text-sm text-slate-500">आफ्नो account खोल्नुहोस् र पढाइ सुरु गर्नुहोस्।</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <Input type="email" placeholder="student@example.com" {...register('email')} />
            {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email.message}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <Input type="password" placeholder="••••••••" {...register('password')} />
            {errors.password ? <p className="mt-1 text-xs text-red-600">{errors.password.message}</p> : null}
          </div>
          <Button type="submit" fullWidth disabled={isSubmitting}>
            लगइन
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Account छैन?{' '}
          <Link href="/signup" className="font-medium text-brand-500 hover:text-brand-600">
            signup गर्नुहोस्
          </Link>
        </p>
      </Card>
    </main>
  );
}