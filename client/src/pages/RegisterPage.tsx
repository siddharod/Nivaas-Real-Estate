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
import { Select } from '../components/ui/Select';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^(\+91[\-\s]?)?[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number',
    }),
  role: z.enum(['buyer', 'seller', 'agent']),
  city: z.string().trim().optional(),
  agencyName: z.string().trim().optional(),
  reraId: z.string().trim().optional(),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
    .regex(/[a-z]/, 'Include at least 1 lowercase letter')
    .regex(/[0-9]/, 'Include at least 1 number'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'buyer',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const user = await registerUser(values);
      showToast(`Welcome to Nivaas, ${user.name}!`, 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Registration failed.'), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="rounded-2xl border border-sand bg-surface p-8 shadow-card sm:p-10">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Join Nivaas
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
            Create your Nivaas account
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Choose how you plan to use Nivaas — you can update your profile anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Aarav Mehta"
              error={errors.name?.message}
              {...register('name')}
            />
            <Select
              label="Account Role"
              error={errors.role?.message}
              {...register('role')}
            >
              <option value="buyer">Buyer / Tenant</option>
              <option value="seller">Property Owner / Seller</option>
              <option value="agent">Real Estate Agent / Broker</option>
            </Select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="aarav@example.in"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Mobile Number (Optional)"
              placeholder="9820112233"
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <Input
            label="Primary City (Optional)"
            placeholder="Mumbai, Bengaluru, Pune..."
            error={errors.city?.message}
            {...register('city')}
          />

          {selectedRole === 'agent' && (
            <div className="grid gap-5 rounded-xl border border-sand bg-canvas p-4 sm:grid-cols-2">
              <Input
                label="Agency / Brokerage Name"
                placeholder="Deccan Horizon Realty"
                error={errors.agencyName?.message}
                {...register('agencyName')}
              />
              <Input
                label="RERA Registration ID"
                placeholder="A51800012345"
                error={errors.reraId?.message}
                {...register('reraId')}
              />
            </div>
          )}

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 8 characters with upper, lower & number"
              helperText="Use 8+ characters including uppercase, lowercase, and a number."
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

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Create Account
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-terracotta hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
