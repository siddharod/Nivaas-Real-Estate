import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { publicApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Valid email required'),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

type ContactValues = z.infer<typeof schema>;

export function ContactPage() {
  useSEO({
    title: 'Contact Nivaas',
    description: 'Reach out to the Nivaas property advisory and support team.',
  });

  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: ContactValues) => {
    try {
      await publicApi.submitContact(values);
      setSubmitted(true);
      reset();
      showToast('Inquiry received! Our team will reply shortly.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Advisory Desk
          </p>
          <h1 className="font-serif text-4xl font-semibold text-ink">
            Speak with Nivaas
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Questions about listing verification, RERA credentials, or private viewings? Write to us directly.
          </p>
          <div className="space-y-4 pt-2 text-sm text-ink">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-terracotta" />
              <span>concierge@nivaas.in</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-terracotta" />
              <span>+91 22 4890 2100</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-terracotta" />
              <span>Bandra Kurla Complex, Mumbai 400051</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-sand bg-surface p-8 shadow-card lg:col-span-7">
          {submitted ? (
            <div className="space-y-4 py-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-forest" />
              <h2 className="font-serif text-2xl font-semibold text-ink">
                Message received
              </h2>
              <p className="text-sm text-muted">
                Thank you for contacting Nivaas. A member of our team will respond soon.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label="Email Address"
                  type="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Phone (Optional)" {...register('phone')} />
                <Input
                  label="Subject"
                  error={errors.subject?.message}
                  {...register('subject')}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Message
                </label>
                <textarea
                  rows={4}
                  className="w-full rounded-lg border border-sand bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.message.message}
                  </p>
                )}
              </div>
              <Button type="submit" size="lg" isLoading={isSubmitting}>
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
