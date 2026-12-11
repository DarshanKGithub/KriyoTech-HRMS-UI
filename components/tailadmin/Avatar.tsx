'use client';

import Image from 'next/image';
import clsx from 'clsx';
import type { ReactNode } from 'react';

export interface TailAdminAvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusPosition?: 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
  shape?: 'circle' | 'square';
  className?: string;
  onClick?: () => void;
  // Backward compatibility
  name?: string;
}

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
  '2xl': 'h-24 w-24 text-xl',
};

const statusSizes = {
  xs: 'h-1.5 w-1.5',
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-3.5 w-3.5',
  '2xl': 'h-4 w-4',
};

const statusPositions = {
  'bottom-right': 'bottom-0 right-0',
  'top-right': 'top-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'top-left': 'top-0 left-0',
};

const statusColors = {
  online: 'bg-success border-white dark:border-gray-900',
  offline: 'bg-gray-400 border-white dark:border-gray-900',
  busy: 'bg-error border-white dark:border-gray-900',
  away: 'bg-warning border-white dark:border-gray-900',
};

function getInitialsFromName(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function TailAdminAvatar({
  src,
  alt,
  initials,
  size = 'md',
  status,
  statusPosition = 'bottom-right',
  shape = 'circle',
  className,
  onClick,
  // Backward compatibility
  name,
}: TailAdminAvatarProps) {
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';
  const hasImage = src && src.length > 0;

  // Backward compatibility: use name for alt/initials if not provided
  const effectiveAlt = alt || name || 'Avatar';
  const effectiveInitials = initials || (name ? getInitialsFromName(name) : undefined);

  const avatarContent = hasImage ? (
    <Image
      src={src}
      alt={effectiveAlt}
      fill
      className={clsx('object-cover', shapeClass)}
      sizes={`${sizeClasses[size].split(' ')[0].replace('h-', '')}px`}
    />
  ) : effectiveInitials ? (
    <span className={clsx('flex h-full w-full items-center justify-center font-medium text-white', sizeClasses[size])}>
      {effectiveInitials}
    </span>
  ) : (
    <span className={clsx('flex h-full w-full items-center justify-center text-muted', sizeClasses[size])}>
      <svg className="h-1/2 w-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 10c0 3.866-3.134 7-7 7s-7-3.134-7-7 3.134-7 7-7 7 3.134 7 7z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2 20c0-3.866 3.134-7 7-7h10c3.866 0 7 3.134 7 7" />
      </svg>
    </span>
  );

  const statusIndicator = status ? (
    <span
      className={clsx(
        'absolute rounded-full border-2',
        statusSizes[size],
        statusColors[status],
        statusPositions[statusPosition]
      )}
      aria-label={`Status: ${status}`}
    />
  ) : null;

  return (
    <div
      className={clsx('relative inline-flex shrink-0', shapeClass, className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }} : undefined}
    >
      <div className={clsx('relative bg-canvas overflow-hidden', sizeClasses[size], shapeClass)}>
        {avatarContent}
        {statusIndicator}
      </div>
    </div>
  );
}

export function TailAdminAvatarGroup({
  avatars,
  max = 5,
  size = 'md',
  className,
}: {
  avatars: Array<{ src?: string; alt?: string; initials?: string; name?: string }>;
  max?: number;
  size?: TailAdminAvatarProps['size'];
  className?: string;
}) {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <div className={clsx('flex -space-x-2', className)} aria-label={`${avatars.length} people`}>
      {visibleAvatars.map((avatar, index) => (
        <TailAdminAvatar
          key={index}
          src={avatar.src}
          alt={avatar.alt}
          initials={avatar.initials}
          name={avatar.name}
          size={size}
          className="ring-2 ring-white dark:ring-gray-900"
        />
      ))}
      {remainingCount > 0 && (
        <TailAdminAvatar
          size={size}
          initials={`+${remainingCount}`}
          className="ring-2 ring-white dark:ring-gray-900 bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400"
        />
      )}
    </div>
  );
}