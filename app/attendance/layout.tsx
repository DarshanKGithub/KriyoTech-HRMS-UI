'use client';

import { ProtectedShell } from '@/components/shell/ProtectedShell';

interface AttendanceLayoutProps {
  children: React.ReactNode;
}

export default function AttendanceLayout({ children }: AttendanceLayoutProps) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
