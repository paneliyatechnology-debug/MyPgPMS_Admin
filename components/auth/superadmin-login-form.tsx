'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormInput } from '@/components/ui/form-input';
import { FormPasswordInput } from '@/components/ui/password-input';
import { CheckboxField } from '@/components/ui/checkbox-field';
import { Button } from '@/components/ui/button';
import { AuthSupportFooter } from '@/components/auth/auth-support-footer';
import { authService } from '@/services/auth.service';
import { toast } from '@/lib/toast';

interface SuperAdminLoginFormProps {
  className?: string;
}

export const SuperAdminLoginForm: React.FC<SuperAdminLoginFormProps> = ({ className = '' }) => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string; rememberMe?: string }>({});

  const validate = (): boolean => {
    const errs: { email?: string; password?: string; rememberMe?: string } = {};
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (!password) {
      errs.password = 'Password is required';
    }
    if (!rememberMe) {
      errs.rememberMe = 'Please check Remember me to sign in';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const data = await authService.login(
        { email: email.trim(), password },
        rememberMe
      );
      toast.success(`Welcome back, ${data.user.name || 'Super Admin'}!`);
      router.replace('/dashboard');
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to sign in. Please check your credentials and try again.';
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`w-full h-full flex flex-col justify-between items-center px-6 sm:px-12 lg:px-16 py-8 bg-white ${className}`}>
      {/* Spacer for vertical centering */}
      <div className="hidden lg:block" />

      {/* Centered Login Form */}
      <div className="w-full max-w-[380px] mx-auto my-auto py-8">
        <div className="mb-7">
          <h2 className="text-2xl sm:text-[26px] font-bold text-gray-900 tracking-tight">
            Super Admin Login
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormInput
            id="superadmin-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (formError) setFormError(null);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="Enter your email address"
            error={errors.email}
            required
            autoComplete="email"
          />

          <FormPasswordInput
            id="superadmin-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (formError) setFormError(null);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="Enter your password"
            error={errors.password}
            required
            autoComplete="current-password"
          />

          <div className="flex items-center justify-between pt-0.5 pb-1">
            <CheckboxField
              id="keep-signed-in"
              label="Remember me"
              checked={rememberMe}
              onChange={(checked) => {
                setRememberMe(checked);
                if (checked && errors.rememberMe) {
                  setErrors((prev) => ({ ...prev, rememberMe: undefined }));
                }
              }}
              required
              error={errors.rememberMe}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            className="font-semibold"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <i className="pi pi-spin pi-spinner text-sm" />
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>
      </div>

      {/* Bottom Support Footer */}
      <AuthSupportFooter />
    </div>
  );
};
