'use client';

import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { apiRequest } from '@/lib/api';
import { hasFeature } from '@/lib/entitlements';

type PermissionPayload = { role: string; permissions: string[] };
export function usePermissions() {
  const { token, isAuthenticated, user } = useAuth();
  const query = useQuery({
    queryKey: ['permissions', user?.id, user?.tenant_id, user?.role],
    queryFn: ({ signal }) => apiRequest<PermissionPayload>('/auth/me/permissions', token, { signal }),
    enabled: isAuthenticated && Boolean(token),
    retry: false,
    staleTime: 60_000,
  });
  // An empty/error response means no access. Never grant privileges from local role fallbacks.
  const permissionSet = useMemo(() => new Set(query.data?.permissions ?? []), [query.data]);
  const hasPermission = useCallback((permission: string) => permissionSet.has('*') || permissionSet.has(permission), [permissionSet]);
  const hasAnyPermission = useCallback((permissions: string[]) => permissions.length === 0 || permissions.some(hasPermission), [hasPermission]);
  const hasEntitlement = useCallback((feature: string) => hasFeature(user?.entitlements ?? [], feature), [user?.entitlements]);
  return {
    status: !isAuthenticated ? 'idle' : query.isPending ? 'loading' : query.isError ? 'error' : 'ready',
    role: query.data?.role ?? user?.role ?? null,
    permissions: query.data?.permissions ?? [], permissionSet, hasPermission, hasAnyPermission, hasEntitlement,
    error: query.error, refetch: query.refetch,
  };
}
