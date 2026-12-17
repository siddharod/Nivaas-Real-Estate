import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^(\+91[\-\s]?)?[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number',
    }),
  city: z.string().trim().optional(),
  bio: z.string().trim().max(500).optional(),
  agencyName: z.string().trim().optional(),
  reraId: z.string().trim().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least 1 uppercase letter')
    .regex(/[a-z]/, 'Include at least 1 lowercase letter')
    .regex(/[0-9]/, 'Include at least 1 number'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export function ProfileSettingsPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      city: user?.city ?? '',
      bio: user?.bio ?? '',
      agencyName: user?.agencyName ?? '',
      reraId: user?.reraId ?? '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onSaveProfile = async (values: ProfileFormValues) => {
    try {
      const response = await authApi.updateProfile(values);
      setUser(response.data.user);
      showToast('Profile settings saved.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const onChangePassword = async (values: PasswordFormValues) => {
    try {
      await authApi.changePassword(values);
      passwordForm.reset();
      showToast('Password updated successfully.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Profile Settings</h1>
          <p className="mt-1 text-sm text-muted">
            Manage your public contact details, RERA credentials, and account security.
          </p>
        </div>
        {user && (
          <Badge tone="forest" className="capitalize">
            {user.role} Account
          </Badge>
        )}
      </div>

      {/* Profile Form */}
      <form
        onSubmit={profileForm.handleSubmit(onSaveProfile)}
        className="space-y-5 rounded-2xl border border-sand bg-surface p-6 shadow-card sm:p-8"
      >
        <h2 className="font-serif text-xl font-semibold text-ink">Personal Information</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            error={profileForm.formState.errors.name?.message}
            {...profileForm.register('name')}
          />
          <Input label="Email Address" value={user?.email ?? ''} disabled />
          <Input
            label="Mobile Number"
            placeholder="9820112233"
            error={profileForm.formState.errors.phone?.message}
            {...profileForm.register('phone')}
          />
          <Input
            label="City"
            placeholder="Mumbai"
            error={profileForm.formState.errors.city?.message}
            {...profileForm.register('city')}
          />
        </div>

        {(user?.role === 'agent' || user?.role === 'seller') && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Agency / Firm Name"
              error={profileForm.formState.errors.agencyName?.message}
              {...profileForm.register('agencyName')}
            />
            <Input
              label="RERA ID"
              error={profileForm.formState.errors.reraId?.message}
              {...profileForm.register('reraId')}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Bio / Preferences
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-sand bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30"
            placeholder="Tell buyers or advisors a bit about what you are looking for..."
            {...profileForm.register('bio')}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" isLoading={profileForm.formState.isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>

      {/* Password Form */}
      <form
        onSubmit={passwordForm.handleSubmit(onChangePassword)}
        className="space-y-5 rounded-2xl border border-sand bg-surface p-6 shadow-card sm:p-8"
      >
        <h2 className="font-serif text-xl font-semibold text-ink">Security &amp; Password</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Current Password"
            type="password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register('currentPassword')}
          />
          <Input
            label="New Password"
            type="password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />
        </div>
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="secondary"
            isLoading={passwordForm.formState.isSubmitting}
          >
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}
