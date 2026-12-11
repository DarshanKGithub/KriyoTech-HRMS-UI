'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { StatusChip } from '@/components/common/StatusChip';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminInput,
  TailAdminModal,
  TailAdminAlert,
  TailAdminAvatar,
  TailAdminIcon,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();
const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_AVATAR_DIMENSION = 512;
const ALLOWED_AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  role: string;
  avatar_url?: string | null;
}

async function resizeAvatarFile(file: File, maxDimension = MAX_AVATAR_DIMENSION): Promise<File> {
  const imageBitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(imageBitmap.width, imageBitmap.height));
  const width = Math.max(1, Math.round(imageBitmap.width * scale));
  const height = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Unable to process image');
  }

  context.drawImage(imageBitmap, 0, 0, width, height);
  imageBitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.9);
  });

  if (!blob) {
    throw new Error('Unable to export image');
  }

  const normalizedName = file.name.replace(/\.[^/.]+$/, '') || 'avatar';
  return new File([blob], `${normalizedName}.jpg`, { type: 'image/jpeg' });
}

function toInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function resolveAvatarUrl(avatarUrl?: string | null): string | undefined {
  if (!avatarUrl) return undefined;
  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://') || avatarUrl.startsWith('data:')) {
    return avatarUrl;
  }
  return `${API_BASE.replace(/\/$/, '')}/${avatarUrl.replace(/^\//, '')}`;
}

export default function SettingsPage() {
  const router = useRouter();
  const authContext = useAuth();
  const { hasPermission } = usePermissions();

  // Profile State
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarSourceFile, setAvatarSourceFile] = useState<File | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Password State
  const [changing, setChanging] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const canEditProfile = hasPermission('edit_profile');
  const isAdmin = hasPermission('manage_settings');

  const initials = useMemo(() => toInitials(profile?.full_name ?? ''), [profile?.full_name]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  useEffect(() => {
    const checkAuth = async () => {
      if (authContext?.status === 'loading') {
        return;
      }

      if (!authContext?.isAuthenticated) {
        router.push('/login');
        return;
      }

      try {
        const token = authContext?.token;
        if (!token) return;

        const response = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error('Failed to fetch profile');

        const data = await response.json();
        setProfile(data);
        setFullName(data.full_name);
        try {
          authContext.updateUser({ full_name: data.full_name, avatar_url: data.avatar_url });
        } catch {}
      } catch {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [authContext?.isAuthenticated, authContext?.status, authContext?.token, router]);

  const handleUpdateProfile = async () => {
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const token = authContext?.token;
      if (!token) return;

      const response = await fetch(`${API_BASE}/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ full_name: fullName }),
      });

      if (!response.ok) throw new Error('Failed to update profile');

      const data = await response.json();
      setProfile(data);
      setSuccess('Profile updated successfully');
      try {
        authContext.updateUser({ full_name: data.full_name });
        await authContext.refreshUser();
      } catch {}
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handlePickAvatarFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;

    setError('');
    setSuccess('');

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please use PNG, JPG, or WEBP.');
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setError('Image is too large. Max size is 5MB.');
      return;
    }

    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);

    setAvatarSourceFile(file);
    setAvatarPreviewUrl(URL.createObjectURL(file));
    setAvatarDialogOpen(true);
  };

  const handleUploadAvatar = async () => {
    if (!avatarSourceFile) return;

    const token = authContext?.token;
    if (!token) return;

    setAvatarUploading(true);
    setError('');
    setSuccess('');

    try {
      const resizedFile = await resizeAvatarFile(avatarSourceFile);
      const formData = new FormData();
      formData.append('avatar', resizedFile);

      const response = await fetch(`${API_BASE}/auth/me/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.avatar_url) {
        throw new Error(payload?.detail || 'Failed to upload avatar');
      }

      setProfile((prev) => (prev ? { ...prev, avatar_url: payload.avatar_url } : prev));
      authContext.updateUser({ avatar_url: payload.avatar_url });
      setSuccess('Profile picture updated successfully');
      setAvatarDialogOpen(false);
      setAvatarSourceFile(null);
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      setAvatarPreviewUrl(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    const token = authContext?.token;
    if (!token) return;

    setAvatarUploading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_BASE}/auth/me/avatar`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.detail || 'Failed to remove avatar');

      setProfile((prev) => (prev ? { ...prev, avatar_url: null } : prev));
      authContext.updateUser({ avatar_url: null });
      setSuccess('Profile picture removed successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  const validatePasswords = () => {
    setPasswordError('');
    if (!oldPassword) { setPasswordError('Current password is required'); return false; }
    if (!newPassword) { setPasswordError('New password is required'); return false; }
    if (!confirmPassword) { setPasswordError('Password confirmation is required'); return false; }
    if (newPassword.length < 8) { setPasswordError('New password must be at least 8 characters'); return false; }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match'); return false; }
    if (oldPassword === newPassword) { setPasswordError('New password must be different from current password'); return false; }
    return true;
  };

  const handleChangePassword = async () => {
    if (!canEditProfile) {
      setPasswordError('You do not have permission to change password');
      return;
    }
    if (!validatePasswords()) return;

    setChanging(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const token = authContext?.token;
      if (!token) return;

      const response = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Failed to change password');
      }

      setPasswordSuccess('Password changed. Please sign in again.');
      authContext?.logout();
      router.push('/login');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setChanging(false);
    }
  };

  if (authContext?.status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <LoadingState label="Loading settings…" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <TailAdminAlert variant="error">Failed to load profile. Please try again.</TailAdminAlert>
      </div>
    );
  }

  const avatarUrl = resolveAvatarUrl(profile.avatar_url);

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader 
          title="Make it yours" 
          eyebrow="Account settings" 
          description="Your profile, account details and personal preferences." 
        />

        {/* Profile Section */}
        <TailAdminCard className="mb-6">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-lg font-semibold text-secondary">Profile Information</h2>
          </div>
          <div className="p-5">
            {error && <TailAdminAlert variant="error" onClose={() => setError('')}>{error}</TailAdminAlert>}
            {success && <TailAdminAlert variant="success" onClose={() => setSuccess('')}>{success}</TailAdminAlert>}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
              <div className="md:col-span-4 lg:col-span-3">
                <div className="flex flex-col items-center gap-4 text-center md:flex-row md:items-start md:justify-start md:text-left">
                  <TailAdminAvatar 
                    src={avatarUrl} 
                    alt={profile.full_name} 
                    initials={toInitials(profile.full_name)} 
                    size="2xl" 
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold text-secondary">{profile.full_name}</h3>
                    <p className="mt-1 text-sm text-muted">{profile.role}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label htmlFor="avatar-upload" className="cursor-pointer">
                      <input
                        accept="image/*"
                        id="avatar-upload"
                        type="file"
                        className="sr-only"
                        onChange={handlePickAvatarFile}
                      />
                      <TailAdminButton 
                        variant="outline" 
                        startIcon={<TailAdminIcon name="upload" className="size-4" />}
                      >
                        Upload
                      </TailAdminButton>
                    </label>
                    <TailAdminButton
                      variant="outline"
                      color="error"
                      onClick={handleRemoveAvatar}
                      disabled={avatarUploading || !profile.avatar_url}
                      startIcon={<TailAdminIcon name="x" className="size-4" />}
                    >
                      Remove
                    </TailAdminButton>
                  </div>
                  {avatarUploading && <div className="flex justify-center"><LoadingState label="Uploading…" /></div>}
                </div>
              </div>

              <div className="md:col-span-4 lg:col-span-9">
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-muted">Full Name</label>
                      {!isEditing && canEditProfile && (
                        <TailAdminButton variant="ghost" size="sm" onClick={() => setIsEditing(true)}>Edit</TailAdminButton>
                      )}
                    </div>
                    {isEditing ? (
                      <TailAdminInput
                        label="Full Name"
                        required
                        value={fullName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
                        placeholder="Full Name"
                      />
                    ) : (
                      <p className="font-medium text-secondary">{profile.full_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm text-muted mb-1 block">Email</label>
                    <p className="font-medium text-secondary">{profile.email}</p>
                  </div>

                  <div>
                    <label className="text-sm text-muted mb-1 block">Role</label>
                    <TailAdminBadge color="primary" variant="light">{profile.role}</TailAdminBadge>
                  </div>

                  <div>
                    <label className="text-sm text-muted mb-1 block">User ID</label>
                    <p className="font-mono text-sm text-muted">{profile.id}</p>
                  </div>

                  {isEditing && (
                    <div className="flex flex-wrap gap-3 pt-4 border-t border-line">
                      <TailAdminButton onClick={handleUpdateProfile} disabled={updating}>
                        {updating ? 'Saving…' : 'Save'}
                      </TailAdminButton>
                      <TailAdminButton variant="outline" onClick={() => { setFullName(profile.full_name); setIsEditing(false); setError(''); }} disabled={updating}>
                        Cancel
                      </TailAdminButton>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TailAdminCard>

        {/* Change Password Section */}
        <TailAdminCard className="mb-6">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-lg font-semibold text-secondary">Change Password</h2>
          </div>
          <div className="p-5">
            {passwordError && <TailAdminAlert variant="error" onClose={() => setPasswordError('')}>{passwordError}</TailAdminAlert>}
            {passwordSuccess && <TailAdminAlert variant="success" onClose={() => setPasswordSuccess('')}>{passwordSuccess}</TailAdminAlert>}
            {!canEditProfile && <TailAdminAlert variant="warning">You do not have permission to update profile credentials.</TailAdminAlert>}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-xl">
              <div className="space-y-4">
                <TailAdminInput
                  label="Current Password"
                  type="password"
                  placeholder="Enter your current password"
                  value={oldPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOldPassword(e.target.value)}
                  disabled={changing || !canEditProfile}
                />
                <TailAdminInput
                  label="New Password"
                  type="password"
                  placeholder="Enter your new password"
                  value={newPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                  disabled={changing || !canEditProfile}
                  hint="Minimum 8 characters"
                />
                <TailAdminInput
                  label="Confirm New Password"
                  type="password"
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                  disabled={changing || !canEditProfile}
                />
                <TailAdminButton 
                  variant="primary" 
                  onClick={handleChangePassword} 
                  disabled={changing || !canEditProfile}
                  className="mt-4 w-fit"
                >
                  {changing ? 'Changing…' : 'Update Password'}
                </TailAdminButton>
              </div>
            </div>
          </div>
        </TailAdminCard>

        {/* Avatar Dialog */}
        <TailAdminModal 
          open={avatarDialogOpen} 
          onClose={() => { 
            setAvatarDialogOpen(false); 
            setAvatarSourceFile(null); 
            if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl); 
            setAvatarPreviewUrl(null); 
          }} 
          title="Update Profile Picture" 
          size="sm"
          footer={
            <>
              <TailAdminButton variant="outline" disabled={avatarUploading} onClick={() => { 
                setAvatarDialogOpen(false); 
                setAvatarSourceFile(null); 
                if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl); 
                setAvatarPreviewUrl(null); 
              }}>
                Cancel
              </TailAdminButton>
              <TailAdminButton onClick={handleUploadAvatar} disabled={avatarUploading || !avatarSourceFile}>
                {avatarUploading ? 'Uploading…' : 'Upload'}
              </TailAdminButton>
            </>
          }
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <TailAdminAvatar 
              src={avatarPreviewUrl ?? avatarUrl} 
              alt={profile.full_name} 
              initials={toInitials(profile.full_name)} 
              size="2xl" 
            />
            <p className="text-sm text-muted">
              Image will be validated and resized to max {MAX_AVATAR_DIMENSION}px before upload.
            </p>
          </div>
        </TailAdminModal>
      </div>
    </div>
  );
}