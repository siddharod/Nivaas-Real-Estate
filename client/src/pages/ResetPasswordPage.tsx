import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Minimum 8 characters')
      .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
      .regex(/[a-z]/, 'Include at least 1 lowercase letter')
      .regex(/[0-9]/, 'Include at least 1 number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      showToast('Missing password reset token.', 'error');
      return;
    }
    try {
      await authApi.resetPassword(token, values.password);
      showToast('Password updated. Please sign in with your new password.', 'success');
      navigate('/login');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Reset link is invalid or expired.'), 'error');
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-sand bg-surface p-8 shadow-card">
          <h1 className="font-serif text-2xl font-semibold text-ink">Invalid Reset Link</h1>
          <p className="mt-2 text-sm text-muted">
            This password reset link is missing a token or has expired.
          </p>
          <Link to="/forgot-password" className="mt-6 inline-block">
            <Button variant="primary">Request a New Link</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-sand bg-surface p-8 shadow-card">
        <h1 className="font-serif text-2xl font-semibold text-ink">Set a new password</h1>
        <p className="mt-1.5 text-sm text-muted">
          Choose a strong password for your Nivaas account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
          <div className="relative">
            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              error={errors.password?.message}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-8 text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" isLoading={isSubmitting} className="w-full">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
