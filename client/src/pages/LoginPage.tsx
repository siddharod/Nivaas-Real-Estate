import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../api/client';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const searchParams = new URLSearchParams(window.location.search);
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await login(values);
      showToast(`Welcome back, ${user.name}.`, 'success');
      navigate(user.role === 'admin' && redirectTo === '/dashboard' ? '/admin' : redirectTo);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Invalid email or password.'), 'error');
    }
  };

  return (
    <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid w-full overflow-hidden rounded-2xl border border-sand bg-surface shadow-card lg:grid-cols-2">
        {/* Editorial Left Panel */}
        <div className="hidden flex-col justify-between bg-forest p-10 text-white lg:flex">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
              Nivaas Member Access
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-tight">
              Thoughtful spaces, verified credentials.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Sign in to manage your saved residences, compare floorplans, book private site visits, or list properties directly with buyers across India.
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-5 text-xs leading-relaxed text-white/85">
            &ldquo;Nivaas made shortlisting RERA-verified homes across Bandra and Thane effortless — from carpet area comparisons to direct viewing slots.&rdquo;
            <span className="mt-2 block font-semibold text-white">
              — Ananya Deshmukh, Mumbai Homebuyer
            </span>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 sm:p-10">
          <div className="mb-8">
            <h2 className="font-serif text-3xl font-semibold text-ink">Sign in to Nivaas</h2>
            <p className="mt-1.5 text-sm text-muted">
              Enter your account credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Email Address"
              type="email"
              placeholder="aarav@example.in"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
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

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-terracotta hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            New to Nivaas?{' '}
            <Link to="/register" className="font-semibold text-terracotta hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
