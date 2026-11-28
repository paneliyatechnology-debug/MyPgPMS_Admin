'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { FormInput } from '@/components/ui/form-input';
import { FormPasswordInput } from '@/components/ui/password-input';
import { Button } from '@/components/ui/button';
import { PhotoUpload } from '@/components/ui/photo-upload';
import { authService } from '@/services/auth.service';
import { toast } from '@/lib/toast';

export default function ProfilePage() {
  // Profile Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    authService
      .getMe()
      .then((me) => {
        setName(me.name || '');
        setEmail(me.email || '');
        setPhone(me.phone || '');
        setPhotoPreviewUrl(me.profile_photo_url || null);
        setPhotoRemoved(false);
        setPhotoFile(null);
      })
      .catch((err) => {
        console.warn('Could not fetch user profile:', err);
      });
  }, []);

  const handleSelectPhoto = (file: File) => {
    setPhotoFile(file);
    setPhotoRemoved(false);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoRemoved(true);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Full name is required');
      return;
    }

    setProfileSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      if (photoFile) {
        formData.append('profile_photo', photoFile);
      } else if (photoRemoved) {
        formData.append('profile_photo', 'null');
      }

      const updated = await authService.updateProfile(formData);
      setPhotoFile(null);
      setPhotoRemoved(false);
      setPhotoPreviewUrl(updated.profile_photo_url || null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('superadmin:profile-updated'));
      }
    } catch {
      // error handled in apiClient
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Current password is required');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setPasswordSaving(true);
    try {
      const formData = new FormData();
      formData.append('current_password', currentPassword);
      formData.append('password', newPassword);

      await authService.updateProfile(formData);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      // error handled in apiClient
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Profile"
        subtitle="Manage your Super Admin account details and security credentials in one place."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Card: Super Admin Account Details */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-100/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-[#E8F8F0] text-[#175C46] flex items-center justify-center shrink-0">
              <i className="pi pi-user text-base" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Super Admin Account</h3>
              <p className="text-xs text-gray-500">
                Update your name, contact phone, and administrative identity.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <PhotoUpload
                label="Profile Photo"
                optional
                compact
                previewUrl={photoPreviewUrl}
                file={photoFile}
                shape="circle"
                onSelectFile={handleSelectPhoto}
                onRemove={handleRemovePhoto}
                onError={(msg) => toast.error(msg)}
                helperText="Upload JPG or PNG (max 5MB). Removing the photo clears it permanently on save."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  id="admin-name"
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />

                <FormInput
                  id="admin-phone"
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your mobile number"
                  required
                />
              </div>

              <div>
                <FormInput
                  id="admin-email"
                  label="Email Address"
                  type="email"
                  value={email}
                  disabled
                  placeholder="Enter your email address"
                />
                <p className="text-[11px] text-gray-400 mt-1.5">
                  Email address is pinned to the Super Admin primary identity.
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-gray-100">
              <Button type="submit" disabled={profileSaving} loading={profileSaving}>
                {profileSaving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Card: Security & Password */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100/90 p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-[#FEF7E6] text-[#B06000] flex items-center justify-center shrink-0">
              <i className="pi pi-lock text-base" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Security &amp; Password</h3>
              <p className="text-xs text-gray-500">
                Ensure your Super Admin credentials use a secure, unique password.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <FormPasswordInput
                id="current-password"
                label="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
              />

              <FormPasswordInput
                id="new-password"
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min. 6 characters)"
                required
              />

              <FormPasswordInput
                id="confirm-password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
              />
            </div>

            <div className="pt-4 flex justify-end border-t border-gray-100">
              <Button type="submit" disabled={passwordSaving} loading={passwordSaving}>
                {passwordSaving ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
