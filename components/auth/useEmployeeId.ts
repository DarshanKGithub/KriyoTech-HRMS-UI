'use client';
import { useAuth } from '@/components/auth/AuthContext';

/** Only use the employee ID explicitly resolved by the server. Platform users may have none. */
export function useEmployeeId(): string {
  return useAuth().user?.employee_id ?? '';
}
