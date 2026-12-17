import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await authApi.forgotPassword(values.email);
      setSubmitted(true);
      showToast('If an account exists, a reset link has been sent.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-sand bg-surface p-8 shadow-card">
        {submitted ? (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-forest" />
            <h1 className="font-serif text-2xl font-semibold text-ink">Check your inbox</h1>
            <p className="text-sm leading-relaxed text-muted">
              If an account matches that email address, we have sent a password reset link that expires in 30 minutes.
            </p>
            <Link to="/login" className="inline-block pt-2">
              <Button variant="outline">Back to Sign In</Button>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-serif text-2xl font-semibold text-ink">Reset your password</h1>
            <p className="mt-1.5 text-sm text-muted">
              Enter your registered email and we will send you a secure reset link.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
              <Input
                label="Email Address"
                type="email"
                placeholder="aarav@example.in"
                error={errors.email?.message}
                {...register('email')}
              />
              <Button type="submit" isLoading={isSubmitting} className="w-full">
                Send Reset Link
              </Button>
            </form>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
