'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * TailAdmin Avatar component - replaces MUI Avatar
 * Supports image, initials fallback, status indicator, and multiple sizes
 */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
  '2xl': 'size-24 text-xl',
};

const statusSizeClasses: Record<AvatarSize, string> = {
  xs: 'size-1.5',
  sm: 'size-2',
  md: 'size-2.5',
  lg: 'size-3',
  xl: 'size-4',
  '2xl': 'size-5',
};

const statusColorClasses: Record<AvatarStatus, string> = {
  online: 'bg-success',
  offline: 'bg-gray-400',
  busy: 'bg-error',
  away: 'bg-warning',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function getColorFromName(name: string): string {
  const colors = [
    'bg-brand-500',
    'bg-success',
    'bg-warning',
    'bg-error',
    'bg-info',
    'bg-purple-500',
    'bg-pink-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-indigo-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

interface TailAdminAvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  initials?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  statusPosition?: 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
  className?: string;
  shape?: 'circle' | 'square';
}

export function TailAdminAvatar({
  src,
  alt,
  name,
  initials,
  size = 'md',
  status,
  statusPosition = 'bottom-right',
  className,
  shape = 'circle',
}: TailAdminAvatarProps) {
  const displayInitials = initials ?? (name ? getInitials(name) : '?');
  const bgColor = name ? getColorFromName(name) : 'bg-brand-500';
  const imageSrc = src?.startsWith('http') ? src : src ? `/uploads/avatars/${src}` : undefined;

  const positionClasses = {
    'bottom-right': 'bottom-0 right-0',
    'top-right': 'top-0 right-0',
    'bottom-left': 'bottom-0 left-0',
    'top-left': 'top-0 left-0',
  };

  return (
    <span
      className={clsx(
        'inline-flex shrink-0 relative overflow-hidden',
        sizeClasses[size],
        shape === 'circle' ? 'rounded-full' : 'rounded-xl',
        className,
      )}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={alt ?? name ?? 'Avatar'}
          fill
          className="object-cover"
          sizes={`${parseInt(sizeClasses[size]) * 4}px`}
        />
      ) : (
        <span
          className={clsx(
            'flex h-full w-full items-center justify-center font-semibold text-white select-none',
            bgColor,
          )}
          aria-hidden="true"
        >
          {displayInitials}
        </span>
      )}

      {status && (
        <span
          className={clsx(
            'absolute rounded-full border-2 border-white dark:border-gray-900',
            statusSizeClasses[size],
            statusColorClasses[status],
            positionClasses[statusPosition],
          )}
          aria-label={`Status: ${status}`}
        />
      )}
    </span>
  );
}

/**
 * AvatarGroup - for stacked avatars with overlap
 */
interface TailAdminAvatarGroupProps {
  avatars: Array<{
    src?: string;
    alt?: string;
    name?: string;
    initials?: string;
    size?: AvatarSize;
  }>;
  max?: number;
  size?: AvatarSize;
  className?: string;
}

export function TailAdminAvatarGroup({
  avatars,
  max = 5,
  size = 'md',
  className,
}: TailAdminAvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const remaining = avatars.length - max;
  const overlap = -8;

  return (
    <div className={clsx('flex -space-x-2', className)} aria-label={`${avatars.length} people`}>
      {visible.map((avatar, index) => (
        <TailAdminAvatar
          key={index}
          {...avatar}
          size={size}
          className={clsx('ring-2 ring-white dark:ring-gray-900', index === 0 && 'z-10')}
        />
      ))}
      {remaining > 0 && (
        <span
          className={clsx(
            'inline-flex shrink-0 items-center justify-center font-medium text-white bg-gray-500',
            sizeClasses[size],
            'rounded-full ring-2 ring-white dark:ring-gray-900',
          )}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
}